# Olvido license split

This monorepo contains two kinds of artifacts under two licenses. They do not conflict.

## Application code — AGPL-3.0

The repository root `LICENSE` is **GNU Affero General Public License v3.0**. It applies to:

- `/apps/`
- `/crates/`
- `/sidecars/`
- `/tools/` (except where noted)
- `/tests/`
- `/website/` (site generator/source)
- `/.github/`
- Root tooling and configuration

**Why AGPL:** Prevents closed-source SaaS rebadging of a local-first privacy tool. Any network-facing derivative that modifies the app must share source.

## Recipe corpus and documentation — CC-BY-SA-4.0

`/recipes/LICENSE` is **Creative Commons Attribution-ShareAlike 4.0 International**. It applies only to files under `/recipes/` (YAML recipes, signatures as metadata, recipe i18n, schema as data).

`/docs/LICENSE` applies to human-readable documentation under `/docs/` (ADRs, threat model, research notes, guides).

**Why CC-BY-SA on recipes:** Recipes are declarative content describing public opt-out procedures, not executable program logic. ShareAlike keeps the broker corpus open while encouraging community contribution.

## What is not covered

- **Trademarks:** “Olvido” and project logos are not licensed for third-party product names without permission.
- **Broker sites:** Recipes link to third-party sites; Olvido is not affiliated with any data broker.
- **Reference materials:** IntelTechniques workbook, paid SaaS marketing copy, and broker page HTML are never redistributed in this repo.

## Contributor expectations

| Change location | License you grant | Review path |
|-----------------|-------------------|-------------|
| Code under `/apps`, `/crates`, `/sidecars`, `/tools` | AGPL-3.0 | Code PR + CI |
| Files under `/recipes/` | CC-BY-SA-4.0 | Recipe PR + lint + Ed25519 signature |
| Files under `/docs/` | CC-BY-SA-4.0 | Docs PR |

Recipe PRs must include a detached `.sig` file signed with a maintainer-approved key (see `/recipes/MAINTAINERS.md`).

## Compatibility note (V5)

AGPL software may read and execute CC-licensed recipe YAML locally without “infecting” the recipe corpus, because recipes are data files loaded at runtime, not combined into a single derivative work in the FSF sense. The split is standard for “app + data corpus” projects. When in doubt, consult counsel before commercial redistribution.
