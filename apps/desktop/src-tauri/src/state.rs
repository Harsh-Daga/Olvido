use olvido_core::BrowserSidecarClient;
use tokio::sync::Mutex;

pub struct AppState {
    pub sidecar: Mutex<Option<BrowserSidecarClient>>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            sidecar: Mutex::new(None),
        }
    }
}
