use serde::{Deserialize, Serialize};
use serde_json::Value;

/// Parsed recipe document (superset of schema fields for forward compatibility).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecipeDocument {
    pub broker_id: String,
    pub broker_name: String,
    pub broker_url: String,
    #[serde(default)]
    pub broker_aliases: Vec<String>,
    pub jurisdiction: String,
    #[serde(default)]
    pub applicable_us_states: Vec<String>,
    pub legal_basis: Vec<String>,
    pub schema_version: u32,
    pub recipe_version: u32,
    pub last_verified_at: String,
    pub maintainer: String,
    pub estimated_duration_s: u32,
    pub domains_allowlist: Vec<String>,
    #[serde(default)]
    pub identity_fields_required: Vec<String>,
    #[serde(default)]
    pub identity_fields_optional: Vec<String>,
    #[serde(default)]
    pub account_required: bool,
    #[serde(default)]
    pub fee_required: bool,
    #[serde(default)]
    pub preconditions: Vec<String>,
    pub steps: Vec<Value>,
    pub verification: Value,
    #[serde(default)]
    pub re_emergence_check: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub i18n_key: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
}

impl RecipeDocument {
    pub fn from_value(value: &Value) -> Result<Self, serde_json::Error> {
        serde_json::from_value(value.clone())
    }
}
