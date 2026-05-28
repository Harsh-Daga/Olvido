//! Recipe registry: local paths, revocation list, remote fetch (Week 3).

use std::path::{Path, PathBuf};

use olvido_runtime::{load_recipe_file, RecipeDocument, RuntimeError};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum RegistryError {
    #[error("runtime: {0}")]
    Runtime(#[from] RuntimeError),

    #[error("registry: {0}")]
    Registry(String),
}

pub type RegistryResult<T> = Result<T, RegistryError>;

/// Load a recipe from the monorepo corpus by broker id (dev helper).
pub fn load_local_recipe(
    corpus_root: &Path,
    jurisdiction: &str,
    broker_id: &str,
) -> RegistryResult<RecipeDocument> {
    let path = corpus_root
        .join(jurisdiction)
        .join(format!("{broker_id}.yaml"));
    if !path.exists() {
        return Err(RegistryError::Registry(format!(
            "recipe not found: {}",
            path.display()
        )));
    }
    Ok(load_recipe_file(&path)?)
}

pub fn default_corpus_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../recipes")
}

pub fn is_revoked(revoked_list: &str, broker_id: &str) -> bool {
    revoked_list
        .lines()
        .map(str::trim)
        .filter(|line| !line.is_empty() && !line.starts_with('#'))
        .any(|line| line == broker_id)
}
