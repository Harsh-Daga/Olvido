use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::address::Address;
use crate::error::{CoreError, CoreResult};

/// A single person whose data brokers may hold (charter Part I).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct IdentityProfile {
    pub id: Uuid,
    pub display_name: String,
    pub jurisdiction_residences: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub applicable_us_states: Vec<String>,
    pub names: PersonNames,
    pub addresses: PersonAddresses,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub phone_numbers: Vec<PhoneNumber>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub email_addresses: Vec<EmailAddress>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub date_of_birth: Option<DateOfBirth>,
    #[serde(default)]
    pub relatives: Vec<Relative>,
    #[serde(default)]
    pub occupational_flags: OccupationalFlags,
    #[serde(default)]
    pub flags: IdentityFlags,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PersonNames {
    pub given_names: Vec<String>,
    pub family_names: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub prior_names: Vec<PriorName>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub native_script_names: Vec<NativeScriptName>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub phonetic_variants: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub nicknames: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PriorName {
    pub names: PersonNames,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub valid_from: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub valid_to: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub reason: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NativeScriptName {
    pub script: String,
    pub given: String,
    pub family: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PersonAddresses {
    pub current: Address,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub prior: Vec<PriorAddress>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PriorAddress {
    pub address: Address,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub valid_from: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub valid_to: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub reason: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PhoneType {
    Mobile,
    Landline,
    Voip,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PhoneNumber {
    pub e164: String,
    #[serde(rename = "type")]
    pub phone_type: PhoneType,
    pub country: String,
    #[serde(default)]
    pub primary: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EmailRole {
    Primary,
    Alias,
    Disposable,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EmailAddress {
    pub address: String,
    pub role: EmailRole,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub created_for_broker_id: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DateOfBirth {
    pub year: u16,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub month: Option<u8>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub day: Option<u8>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Relative {
    pub display_name: String,
    pub relationship: String,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct OccupationalFlags {
    #[serde(default)]
    pub public_interest_worker: bool,
    #[serde(default)]
    pub law_enforcement: bool,
    #[serde(default)]
    pub domestic_violence_survivor: bool,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct IdentityFlags {
    #[serde(default)]
    pub deceased: bool,
    #[serde(default)]
    pub abuse_survivor: bool,
    #[serde(default)]
    pub minor: bool,
    #[serde(default)]
    pub witness_protection: bool,
}

impl IdentityProfile {
    pub fn validate(&self) -> CoreResult<()> {
        if self.display_name.trim().is_empty() {
            return Err(CoreError::InvalidIdentity(
                "display_name is required".into(),
            ));
        }
        if self.names.given_names.is_empty() && self.names.family_names.is_empty() {
            return Err(CoreError::InvalidIdentity(
                "at least one given or family name is required".into(),
            ));
        }
        if self.jurisdiction_residences.is_empty() {
            return Err(CoreError::InvalidIdentity(
                "jurisdiction_residences must not be empty".into(),
            ));
        }
        Ok(())
    }

    pub fn primary_given_name(&self) -> Option<&str> {
        self.names.given_names.first().map(String::as_str)
    }

    pub fn primary_family_name(&self) -> Option<&str> {
        self.names.family_names.last().map(String::as_str)
    }
}

/// Vault may hold multiple identities (family mode).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct IdentityVaultContents {
    pub schema_version: u32,
    pub updated_at: DateTime<Utc>,
    pub identities: Vec<IdentityProfile>,
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::address::{Address, UsAddress};

    fn sample_identity() -> IdentityProfile {
        IdentityProfile {
            id: Uuid::new_v4(),
            display_name: "Self".into(),
            jurisdiction_residences: vec!["US".into()],
            applicable_us_states: vec!["CA".into()],
            names: PersonNames {
                given_names: vec!["Jane".into()],
                family_names: vec!["Doe".into()],
                prior_names: vec![],
                native_script_names: vec![],
                phonetic_variants: vec![],
                nicknames: vec![],
            },
            addresses: PersonAddresses {
                current: Address::US(UsAddress {
                    street1: "1 Main St".into(),
                    street2: None,
                    city: "Oakland".into(),
                    state: "CA".into(),
                    zip: "94612".into(),
                    zip4: None,
                }),
                prior: vec![],
            },
            phone_numbers: vec![],
            email_addresses: vec![],
            date_of_birth: None,
            relatives: vec![],
            occupational_flags: OccupationalFlags::default(),
            flags: IdentityFlags::default(),
        }
    }

    #[test]
    fn validate_requires_names() {
        let mut id = sample_identity();
        id.names.given_names.clear();
        id.names.family_names.clear();
        assert!(id.validate().is_err());
    }

    #[test]
    fn validate_accepts_single_name_culture() {
        let mut id = sample_identity();
        id.names.family_names.clear();
        assert!(id.validate().is_ok());
    }
}
