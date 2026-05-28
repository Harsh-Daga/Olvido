# Contributing recipes

Recipes are **content**, not code. They are declarative YAML reviewed for correctness against live broker opt-out flows.

## Before you start

1. Read `/docs/recipe-schema.md` and `/recipes/examples/canonical.yaml` (once it exists).
2. Manually walk the broker opt-out flow in a normal browser.
3. Confirm the broker is not already covered under `/recipes/<jurisdiction>/`.

## Recipe PR checklist

- [ ] `broker_id` is unique kebab-case
- [ ] `domains_allowlist` matches every domain the recipe touches (no CDN leakage)
- [ ] `legal_basis` cites statutes from `/docs/research/legal-bases.md`
- [ ] `last_verified_at` is within 30 days of your manual test
- [ ] `recipe-lint` passes locally
- [ ] Detached signature: `broker.yaml.sig` (maintainer or delegated signer)
- [ ] You tested end-to-end with a **synthetic or your own** identity — never another person's data

## Signing

Only maintainers listed in `MAINTAINERS.md` hold signing keys. External contributors open a PR with an unsigned recipe; a maintainer attaches `.sig` after verification.

## Review bar

Recipe-only PRs merge when: lint green, signature valid, reviewer confirmed the flow on the live site, and author ≠ sole reviewer when possible.

Target: a new contributor can land their first recipe in **under 90 minutes** (charter S13).
