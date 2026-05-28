# Olvido threat model (v0.1 draft)

Keep current with architectural changes (charter Part L). Full analysis expands as subsystems land.

## In scope

| ID | Threat | Mitigation |
|----|--------|------------|
| T1 | Stolen laptop, disk forensics | `vault.bin` encrypted (dryoc secretstream + Argon2id); key zeroized on lock/panic |
| T2 | Network observer | HTTPS to allowlisted domains only; no analytics |
| T3 | Malicious recipe exfiltration | `domains_allowlist` + `page.route()` abort; Ed25519 signatures |
| T4 | Compromised dependency | Minimal deps, `cargo audit` / `npm audit`, reproducible builds |
| T5 | Fake updater | Signed releases; manual confirm (ADR 0003) |
| T6 | Hostile broker page | Isolated BrowserContext; cleared per run |
| T7 | Vault timing leaks | libsodium/dryoc constant-time primitives where applicable |
| T8 | Revoked recipe replay | `/recipes/revoked.txt` checked at load |

## Out of scope (documented)

| ID | Limitation |
|----|------------|
| X1 | Nation-state adversary |
| X2 | Coerced passphrase (duress vault v2) |
| X3 | Broker lying about deletion — partial re-emergence checks |
| X4 | IP deanonymization — Tor user responsibility |
| X5 | Legal compulsion of maintainer — no user data held |
| X6 | Signing key compromise — rotation manifest v2 |

## Data flows

```
User → UI → Rust core → sidecar → broker HTTPS only
User → Rust → raw.githubusercontent.com (recipes, signed)
Optional: alias API, Tor SOCKS (user opt-in)
```

No other egress (ADR 0002).
