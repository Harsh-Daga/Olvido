# Security

## Reporting vulnerabilities

Email: **security@olvido.app** (configure once domain is live). Until then, use GitHub private security advisories on [Harsh-Daga/Olvido](https://github.com/Harsh-Daga/Olvido).

Do not open public issues for exploitable bugs.

## Dependency hygiene

- `cargo audit` and `npm audit` in CI (see `.github/workflows/ci.yml`)
- Pin Playwright and Tauri patch versions per release
- No telemetry (ADR 0002)

## PGP

Maintainer key published before v0.1 (charter Week 6).
