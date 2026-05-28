use thiserror::Error;

#[derive(Debug, Error)]
pub enum RuntimeError {
    #[error("yaml parse error: {0}")]
    Yaml(#[from] serde_yaml::Error),

    #[error("json error: {0}")]
    Json(#[from] serde_json::Error),

    #[error("schema validation failed: {0}")]
    Schema(String),

    #[error("recipe invariant: {0}")]
    Invariant(String),

    #[error("io error: {0}")]
    Io(#[from] std::io::Error),
}

pub type RuntimeResult<T> = Result<T, RuntimeError>;
