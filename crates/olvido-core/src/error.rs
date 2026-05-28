use thiserror::Error;

#[derive(Debug, Error)]
pub enum CoreError {
    #[error("browser sidecar: {0}")]
    BrowserSidecar(String),

    #[error("invalid identity profile: {0}")]
    InvalidIdentity(String),

    #[error("io error: {0}")]
    Io(#[from] std::io::Error),

    #[error("json error: {0}")]
    Json(#[from] serde_json::Error),
}

pub type CoreResult<T> = Result<T, CoreError>;
