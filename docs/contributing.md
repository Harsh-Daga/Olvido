# Contributing to Olvido

**AI agents:** read [AGENTS.md](../AGENTS.md) first (not charter alone).

## Code (AGPL-3.0)

1. Fork [github.com/Harsh-Daga/Olvido](https://github.com/Harsh-Daga/Olvido)
2. **Always branch from `main`** — never commit feature work directly on `main`
3. Read [docs/engineering-standards.md](engineering-standards.md); if touching React UI, also [docs/react-conventions.md](react-conventions.md)
4. Read [docs/resource-budget.md](resource-budget.md) if touching app, sidecar, or UI
5. **After every change**, run the full verify script from the repo root (required):
   ```bash
   ./scripts/verify.sh
   ```
   Details: [verification.md](verification.md). Do not open a PR until this exits 0.
6. Push your branch and open a **pull request** into `main`; CI must pass (same checks as `verify.sh`)
7. Squash-merge only after review and green CI

### Branch workflow (required)

| Step | Command / rule |
|------|----------------|
| Start work | `git checkout main && git pull && git checkout -b feat/week-N-short-name` |
| Naming | `feat/…` features · `fix/…` bugs · `docs/…` docs-only · `chore/…` tooling |
| One theme per branch | e.g. Week 2 vault = one branch/PR; do not mix unrelated refactors |
| Finish | `./scripts/verify.sh` → push → open PR → wait for CI |
| After merge | Delete branch; next task starts fresh from `main` |

**LLM agents:** create a branch before the first code edit; do not push to `main`.

## Recipes (CC-BY-SA-4.0)

See [recipes/CONTRIBUTING.md](../recipes/CONTRIBUTING.md).

## Principles

Read [CHARTER.md](../CHARTER.md) Part B (N1–N11) before proposing architecture changes.
