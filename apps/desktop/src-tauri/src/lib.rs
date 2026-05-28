mod commands;
mod state;

use state::AppState;
use tauri::Manager;
use tracing_subscriber::EnvFilter;

fn configure_sidecar_env(app: &tauri::App) {
    if std::env::var("OLVIDO_BROWSER_SIDECAR").is_err() {
        if let Ok(path) = app.path().resolve(
            "sidecar/dist/index.js",
            tauri::path::BaseDirectory::Resource,
        ) {
            if path.is_file() {
                tracing::info!(sidecar = %path.display(), "using bundled browser sidecar");
                std::env::set_var("OLVIDO_BROWSER_SIDECAR", &path);
            }
        }
    }

    if std::env::var("OLVIDO_NODE").is_err() {
        match olvido_core::browser_client::resolve_node_executable() {
            Ok(node) => {
                std::env::set_var("OLVIDO_NODE", &node);
                tracing::info!(node = %node.display(), "resolved Node for sidecar");
            }
            Err(e) => tracing::warn!("could not resolve Node: {e}"),
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    init_tracing();

    tauri::Builder::default()
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            commands::browser_demo_goto,
            commands::validate_canonical_recipe,
        ])
        .setup(|app| {
            configure_sidecar_env(app);
            tracing::info!(
                version = env!("CARGO_PKG_VERSION"),
                "olvido desktop starting"
            );
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn init_tracing() {
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info"));
    tracing_subscriber::fmt()
        .with_env_filter(filter)
        .with_writer(std::io::stderr)
        .init();
}
