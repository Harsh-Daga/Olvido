//! Core types and local-only infrastructure for Olvido.

pub mod address;
pub mod browser_client;
pub mod error;
pub mod identity;

pub use address::Address;
pub use browser_client::{resolve_node_executable, BrowserSidecarClient};
pub use error::CoreError;
pub use identity::IdentityProfile;
