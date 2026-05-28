//! Length-prefixed JSON-RPC client for the Node Playwright sidecar (charter Part G).

use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::process::{Child, ChildStdin, ChildStdout, Command};
use tokio::sync::Mutex;

use crate::error::{CoreError, CoreResult};

static REQUEST_ID: AtomicU64 = AtomicU64::new(1);

#[derive(Debug, Serialize)]
struct JsonRpcRequest<'a> {
    jsonrpc: &'a str,
    id: u64,
    method: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    params: Option<Value>,
}

#[derive(Debug, Deserialize)]
struct JsonRpcResponse {
    id: u64,
    #[serde(default)]
    result: Option<Value>,
    #[serde(default)]
    error: Option<JsonRpcError>,
}

#[derive(Debug, Deserialize)]
struct JsonRpcError {
    code: i64,
    message: String,
}

/// Locate `node` when the app is launched from a `.app` / shortcut (minimal PATH).
pub fn resolve_node_executable() -> CoreResult<PathBuf> {
    if let Ok(path) = std::env::var("OLVIDO_NODE") {
        let p = PathBuf::from(&path);
        if p.is_file() {
            return Ok(p);
        }
        return Err(CoreError::BrowserSidecar(format!(
            "OLVIDO_NODE is not a file: {}",
            p.display()
        )));
    }

    if let Some(path) = node_from_login_shell() {
        return Ok(path);
    }

    let mut candidates: Vec<PathBuf> = Vec::new();
    if let Ok(home) = std::env::var("HOME") {
        let home = PathBuf::from(home);
        candidates.extend([
            home.join(".fnm/aliases/default/bin/node"),
            home.join(".volta/bin/node"),
            home.join(".local/bin/node"),
        ]);
    }

    #[cfg(target_os = "macos")]
    candidates.extend([
        PathBuf::from("/opt/homebrew/bin/node"),
        PathBuf::from("/usr/local/bin/node"),
    ]);

    #[cfg(target_os = "windows")]
    {
        if let Ok(pf) = std::env::var("ProgramFiles") {
            candidates.push(PathBuf::from(pf).join("nodejs/node.exe"));
        }
    }

    #[cfg(not(target_os = "windows"))]
    candidates.extend([
        PathBuf::from("/usr/bin/node"),
        PathBuf::from("/usr/local/bin/node"),
    ]);

    for path in candidates {
        if path.is_file() {
            return Ok(path);
        }
    }

    // Last resort: bare `node` on PATH (works in dev terminals).
    Ok(PathBuf::from("node"))
}

fn node_from_login_shell() -> Option<PathBuf> {
    #[cfg(windows)]
    let output = std::process::Command::new("cmd")
        .args(["/C", "where node"])
        .output()
        .ok()?;

    #[cfg(not(windows))]
    let output = std::process::Command::new("/bin/sh")
        .args(["-lc", "command -v node"])
        .output()
        .ok()?;

    if !output.status.success() {
        return None;
    }

    let line = String::from_utf8_lossy(&output.stdout)
        .lines()
        .next()?
        .trim()
        .to_string();
    if line.is_empty() {
        return None;
    }
    let path = PathBuf::from(line);
    path.is_file().then_some(path)
}

/// Resolved path to the sidecar entry script (`dist/index.js`).
pub fn sidecar_entry_path() -> CoreResult<PathBuf> {
    if let Ok(path) = std::env::var("OLVIDO_BROWSER_SIDECAR") {
        let p = PathBuf::from(path);
        if p.is_file() {
            return Ok(p);
        }
        return Err(CoreError::BrowserSidecar(format!(
            "OLVIDO_BROWSER_SIDECAR points to missing file: {}",
            p.display()
        )));
    }

    // Monorepo dev: paths relative to olvido-core crate at compile time.
    let manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let candidates = [
        manifest.join("../../sidecars/browser/dist/index.js"),
        manifest.join("../../../sidecars/browser/dist/index.js"),
    ];
    for path in candidates {
        if path.is_file() {
            return Ok(path.canonicalize().unwrap_or(path));
        }
    }

    Err(CoreError::BrowserSidecar(
        "sidecar not found; run `tauri build` after building sidecars/browser, or set OLVIDO_BROWSER_SIDECAR"
            .into(),
    ))
}

/// Package root for `node` module resolution (`package.json` + `node_modules`).
fn sidecar_working_dir(entry: &Path) -> PathBuf {
    if let Some(dist) = entry.parent() {
        if let Some(root) = dist.parent() {
            if root.join("package.json").is_file() {
                return root.to_path_buf();
            }
        }
        if dist.join("package.json").is_file() {
            return dist.to_path_buf();
        }
    }
    entry
        .parent()
        .map(Path::to_path_buf)
        .unwrap_or_else(|| PathBuf::from("."))
}

pub struct BrowserSidecarClient {
    child: Arc<Mutex<Child>>,
    stdin: Arc<Mutex<ChildStdin>>,
    stdout: Arc<Mutex<ChildStdout>>,
}

impl BrowserSidecarClient {
    pub async fn spawn() -> CoreResult<Self> {
        let entry = sidecar_entry_path()?;
        let node = resolve_node_executable()?;
        let workdir = sidecar_working_dir(&entry);

        tracing::info!(
            entry = %entry.display(),
            node = %node.display(),
            workdir = %workdir.display(),
            "spawning browser sidecar"
        );

        let mut child = Command::new(&node)
            .arg(&entry)
            .current_dir(&workdir)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::inherit())
            .kill_on_drop(true)
            .spawn()
            .map_err(|e| {
                CoreError::BrowserSidecar(format!(
                    "failed to spawn `{}` (install Node 20+ or set OLVIDO_NODE): {e}",
                    node.display()
                ))
            })?;

        let stdin = child
            .stdin
            .take()
            .ok_or_else(|| CoreError::BrowserSidecar("sidecar stdin not piped".into()))?;
        let stdout = child
            .stdout
            .take()
            .ok_or_else(|| CoreError::BrowserSidecar("sidecar stdout not piped".into()))?;

        let client = Self {
            child: Arc::new(Mutex::new(child)),
            stdin: Arc::new(Mutex::new(stdin)),
            stdout: Arc::new(Mutex::new(stdout)),
        };

        let pong = client.call("ping", None).await?;
        if pong.get("pong") != Some(&Value::Bool(true)) {
            return Err(CoreError::BrowserSidecar(
                "sidecar ping did not return { pong: true }".into(),
            ));
        }

        // Chromium is lazy-started on first goto/browser_start (charter N11).
        Ok(client)
    }

    pub async fn goto(&self, url: &str) -> CoreResult<String> {
        let params = serde_json::json!({ "url": url });
        let result = self.call("goto", Some(params)).await?;
        result
            .get("final_url")
            .and_then(Value::as_str)
            .map(str::to_owned)
            .ok_or_else(|| CoreError::BrowserSidecar("goto missing final_url".into()))
    }

    pub async fn shutdown(self) -> CoreResult<()> {
        let _ = self.call("browser_stop", None).await;
        let mut child = self.child.lock().await;
        let _ = child.kill().await;
        Ok(())
    }

    async fn call(&self, method: &str, params: Option<Value>) -> CoreResult<Value> {
        let id = REQUEST_ID.fetch_add(1, Ordering::Relaxed);
        let request = JsonRpcRequest {
            jsonrpc: "2.0",
            id,
            method,
            params,
        };
        let body = serde_json::to_vec(&request)?;
        let mut frame = Vec::with_capacity(4 + body.len());
        frame.extend_from_slice(&(body.len() as u32).to_be_bytes());
        frame.extend_from_slice(&body);

        {
            let mut stdin = self.stdin.lock().await;
            stdin.write_all(&frame).await?;
            stdin.flush().await?;
        }

        let mut len_buf = [0u8; 4];
        {
            let mut stdout = self.stdout.lock().await;
            stdout.read_exact(&mut len_buf).await?;
        }
        let len = u32::from_be_bytes(len_buf) as usize;
        if len > 16 * 1024 * 1024 {
            let hint = if len_buf[0] == b'{' {
                " (stdout desync — sidecar must not log to stdout; rebuild sidecar after pull)"
            } else {
                ""
            };
            return Err(CoreError::BrowserSidecar(format!(
                "response frame too large: {len} bytes{hint}"
            )));
        }

        let mut body = vec![0u8; len];
        {
            let mut stdout = self.stdout.lock().await;
            stdout.read_exact(&mut body).await?;
        }

        let response: JsonRpcResponse = serde_json::from_slice(&body)?;
        if response.id != id {
            return Err(CoreError::BrowserSidecar(format!(
                "json-rpc id mismatch: expected {id}, got {}",
                response.id
            )));
        }
        if let Some(err) = response.error {
            return Err(CoreError::BrowserSidecar(format!(
                "rpc error {}: {}",
                err.code, err.message
            )));
        }
        response
            .result
            .ok_or_else(|| CoreError::BrowserSidecar(format!("rpc {method} returned no result")))
    }
}

#[cfg(test)]
mod tests {
    use super::{resolve_node_executable, sidecar_entry_path};

    #[test]
    fn sidecar_path_env_or_missing_is_deterministic() {
        let _ = sidecar_entry_path();
    }

    #[test]
    fn resolve_node_returns_something() {
        // In CI without Node this may be just "node" — still must not panic.
        let path = resolve_node_executable().expect("resolve_node_executable");
        assert!(!path.as_os_str().is_empty());
    }
}
