use std::path::Path;
use std::sync::OnceLock;

use jsonschema::Validator;
use serde_json::Value;

use crate::error::{RuntimeError, RuntimeResult};
use crate::recipe::RecipeDocument;

static SCHEMA: OnceLock<Value> = OnceLock::new();

fn recipe_schema_json() -> &'static Value {
    SCHEMA.get_or_init(|| {
        serde_json::from_str(include_str!(concat!(
            env!("CARGO_MANIFEST_DIR"),
            "/../../recipes/schema/recipe.schema.json"
        )))
        .expect("embedded recipe.schema.json must be valid JSON")
    })
}

pub struct RecipeValidator {
    validator: Validator,
}

impl RecipeValidator {
    pub fn new() -> RuntimeResult<Self> {
        let validator = Validator::new(recipe_schema_json())
            .map_err(|e| RuntimeError::Schema(format!("failed to compile schema: {e}")))?;
        Ok(Self { validator })
    }

    pub fn validate(&self, value: &Value) -> RuntimeResult<()> {
        let messages: Vec<String> = self
            .validator
            .iter_errors(value)
            .map(|e| e.to_string())
            .collect();
        if messages.is_empty() {
            Ok(())
        } else {
            Err(RuntimeError::Schema(messages.join("; ")))
        }
    }
}

impl Default for RecipeValidator {
    fn default() -> Self {
        Self::new().expect("recipe schema must compile")
    }
}

pub fn load_recipe_yaml(content: &str) -> RuntimeResult<RecipeDocument> {
    let value: Value = serde_yaml::from_str(content)?;
    validate_recipe_value(&value)?;
    let doc = RecipeDocument::from_value(&value).map_err(|e| {
        RuntimeError::Invariant(format!("recipe did not deserialize after schema pass: {e}"))
    })?;
    check_invariants(&doc)?;
    Ok(doc)
}

pub fn load_recipe_file(path: impl AsRef<Path>) -> RuntimeResult<RecipeDocument> {
    let content = std::fs::read_to_string(path)?;
    load_recipe_yaml(&content)
}

pub fn validate_recipe_value(value: &Value) -> RuntimeResult<()> {
    RecipeValidator::new()?.validate(value)
}

fn check_invariants(doc: &RecipeDocument) -> RuntimeResult<()> {
    if doc.domains_allowlist.is_empty() {
        return Err(RuntimeError::Invariant(
            "domains_allowlist must not be empty".into(),
        ));
    }
    if doc.steps.is_empty() {
        return Err(RuntimeError::Invariant("steps must not be empty".into()));
    }
    if doc.fee_required {
        return Err(RuntimeError::Invariant(
            "fee_required recipes are refused at load time (charter)".into(),
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn canonical_example_validates() {
        let yaml = include_str!("../../../recipes/examples/canonical.yaml");
        let doc = load_recipe_yaml(yaml).expect("canonical recipe must validate");
        assert_eq!(doc.broker_id, "example-broker");
    }
}
