# ADR 0002: No telemetry, analytics, or error reporting

## Status

Accepted (2026-05-28) — **Non-negotiable N1**

## Context

Privacy tools often add “anonymous usage statistics” or crash reporters, which collapses trust (charter AP1, Onerep precedent). Users include domestic-abuse survivors and journalists who cannot afford network metadata leakage.

## Decision

Olvido will **never** emit telemetry, analytics, crash reports, or “anonymous usage statistics” to any server operated by the project or third parties.

Allowed outbound network (exhaustive):

1. Data-broker domains in recipe `domains_allowlist`
2. `raw.githubusercontent.com` for signed recipe updates
3. User-configured email alias APIs (SimpleLogin / addy.io)
4. User-enabled Tor SOCKS proxy to brokers

Structured logs are **local only** (`tracing` in Rust, `pino` in sidecar).

## Consequences

- No product insight into adoption — accept it.
- Debugging relies on user-exported logs and reproducible steps.
- Any PR adding network calls must pass code review against this ADR.

## Exceptions

None without a new ADR explicitly approved by maintainer and documented threat-model update. Default answer is **no**.
