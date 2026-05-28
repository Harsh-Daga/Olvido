use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

fn main() {
    if should_bundle_sidecar() {
        if let Err(err) = bundle_browser_sidecar() {
            println!("cargo:warning=browser sidecar bundle skipped: {err}");
        }
    } else {
        ensure_resource_dir_stub();
    }
    tauri_build::build();
}

/// Tauri requires `bundle.resources` paths to exist even in dev builds.
fn ensure_resource_dir_stub() {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let entry = manifest_dir.join("resources/sidecar/dist/index.js");
    if entry.is_file() {
        return;
    }
    if let Some(parent) = entry.parent() {
        let _ = fs::create_dir_all(parent);
    }
    let _ = fs::write(
        &entry,
        "// dev stub — real sidecar is loaded from the monorepo in debug\n",
    );
}

fn should_bundle_sidecar() -> bool {
    std::env::var("PROFILE").is_ok_and(|p| p == "release")
        || std::env::var("TAURI_ENV_PLATFORM").is_ok()
}

/// Copy sidecar dist + package.json + node_modules into Tauri resources for release builds.
fn bundle_browser_sidecar() -> Result<(), String> {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let sidecar_src = manifest_dir.join("../../../sidecars/browser");
    let entry = sidecar_src.join("dist/index.js");
    if !entry.is_file() {
        return Err(format!(
            "missing {}; run: cd sidecars/browser && npm install && npm run build",
            entry.display()
        ));
    }

    let dest_root = manifest_dir.join("resources/sidecar");
    if dest_root.exists() {
        fs::remove_dir_all(&dest_root).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(&dest_root).map_err(|e| e.to_string())?;

    copy_dir_recursive(&sidecar_src.join("dist"), &dest_root.join("dist"))?;
    fs::copy(
        sidecar_src.join("package.json"),
        dest_root.join("package.json"),
    )
    .map_err(|e| e.to_string())?;

    let modules = sidecar_src.join("node_modules");
    if modules.is_dir() {
        println!("cargo:warning=copying sidecar node_modules (may take a minute)…");
        copy_dir_recursive(&modules, &dest_root.join("node_modules"))?;
    } else {
        return Err(
            "sidecars/browser/node_modules missing; run npm install in sidecars/browser".into(),
        );
    }

    // Ensure Playwright browser binaries exist for bundled runs.
    let status = Command::new("npx")
        .args(["playwright", "install", "chromium"])
        .current_dir(&sidecar_src)
        .status()
        .map_err(|e| e.to_string())?;
    if !status.success() {
        println!("cargo:warning=playwright install chromium failed; browser test may fail until run manually");
    }

    println!(
        "cargo:rerun-if-changed={}",
        sidecar_src.join("dist").display()
    );
    println!(
        "cargo:rerun-if-changed={}",
        sidecar_src.join("package.json").display()
    );
    Ok(())
}

fn copy_dir_recursive(src: &Path, dest: &Path) -> Result<(), String> {
    fs::create_dir_all(dest).map_err(|e| e.to_string())?;
    for entry in fs::read_dir(src).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let ty = entry.file_type().map_err(|e| e.to_string())?;
        let src_path = entry.path();
        let dest_path = dest.join(entry.file_name());
        if ty.is_dir() {
            copy_dir_recursive(&src_path, &dest_path)?;
        } else if ty.is_file() {
            if let Some(parent) = dest_path.parent() {
                fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            fs::copy(&src_path, &dest_path).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}
