# Research & maintainer checklist

## Completed

| Item | Notes |
|------|--------|
| V1 Trademark (US) | [USPTO site search](https://www.uspto.gov/search?q=Olvido) returned no results (May 2026). **Before launch:** run formal [TESS](https://tmsearch.uspto.gov/) classes 9 + 42 and EUIPO for EU. |
| V3 GitHub | [github.com/Harsh-Daga/Olvido](https://github.com/Harsh-Daga/Olvido) |
| V4 SignPath | OSS application submitted |
| V5 License split | [LICENSE-README.md](../../LICENSE-README.md) |
| V17–V19 ADRs | dryoc, no telemetry, manual updates |

## In progress

| Item | Notes |
|------|--------|
| V2 Domain | `olvido.app` — register when ready |

## Reference docs (kept)

- [prior-art.md](./prior-art.md) — OSS landscape
- [legal-bases.md](./legal-bases.md) — recipe `legal_basis` IDs
- [broker-tiers.md](./broker-tiers.md) — broker prioritization

## Deferred (not separate docs)

- V9 Playwright stealth pilot → Week 1 sidecar + broker testing
- V10 Onboarding usability → after Week 2 wizard
- V11 Legal contact → [governance/legal-contact.md](../governance/legal-contact.md)
- V12 Fiscal sponsor → year 2
- V15/V16 Dependency audits → CI `cargo audit` / `npm audit` in [.github/workflows/ci.yml](../../.github/workflows/ci.yml)
