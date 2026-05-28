# ADR 0003: Manual-confirmed updates (v1)

## Status

Accepted (2026-05-28)

## Context

Auto-updaters are phishing targets (threat T5). Users also need predictable behavior on metered or high-risk networks.

## Decision

**App updates (v1):** Tauri Updater checks GitHub Releases on launch; user must **confirm** before download/install.

**Recipe updates (v1):** On launch, compare pinned recipe corpus commit to upstream; show “N recipes updated” card; user must **confirm** apply.

**v2 (future):** Opt-in auto-apply for app and/or recipes with separate toggles; never default-on for at-risk personas (`abuse_survivor` flag).

## Security

- Verify release signatures / hashes per `/docs/reproducible-builds.md` (when written).
- Recipe updates require Ed25519 signature verification before persistence.

## Consequences

Slower security patch rollout — mitigate with clear release notes and urgent advisory channel (website + GitHub Security Advisory), not silent push.
