use olvido_core::BrowserSidecarClient;
use olvido_runtime::load_recipe_yaml;
use tauri::State;

use crate::state::AppState;

#[tauri::command]
pub async fn browser_demo_goto(url: String, state: State<'_, AppState>) -> Result<String, String> {
    let mut guard = state.sidecar.lock().await;

    if guard.is_none() {
        let client = BrowserSidecarClient::spawn()
            .await
            .map_err(|e| e.to_string())?;
        *guard = Some(client);
    }

    let client = guard.as_ref().expect("sidecar just initialized");
    client.goto(&url).await.map_err(|e| e.to_string())
}

/// Dev command: proves olvido-runtime schema path works in the desktop bundle.
#[tauri::command]
pub fn validate_canonical_recipe() -> Result<String, String> {
    let yaml = include_str!("../../../../recipes/examples/canonical.yaml");
    let doc = load_recipe_yaml(yaml).map_err(|e| e.to_string())?;
    Ok(format!(
        "valid: {} v{} ({} steps)",
        doc.broker_id,
        doc.recipe_version,
        doc.steps.len()
    ))
}
