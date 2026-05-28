# Instructions for AI agents building Olvido

**You are working on a local-first privacy desktop app.** Users are often on older laptops, metered networks, or hostile environments. **Lightweight and trustworthy beat flashy.**

## Read order (every session)

| Order | Document | Why |
|-------|----------|-----|
| 1 | [CHARTER.md](./CHARTER.md) | **Supreme authority.** Non-negotiables N1–N11, architecture, scope |
| 2 | [docs/resource-budget.md](./docs/resource-budget.md) | **Mandatory** RAM/CPU/disk/network budgets — verify before claiming "done" |
| 3 | [docs/design-system.md](./docs/design-system.md) | **Mandatory** UI (Part J0) — if touching frontend |
| 4 | [docs/adr/](./docs/adr/) | Locked decisions (crypto, telemetry, updates, resources) |
| 5 | [docs/engineering-standards.md](./docs/engineering-standards.md) | **Mandatory** monorepo conventions (Rust, TS, sidecar) |
| 6 | [docs/react-conventions.md](./docs/react-conventions.md) | **Mandatory** if touching `apps/desktop` React code |
| 7 | [docs/contributing.md](./docs/contributing.md) | PR workflow and commands |

**CHARTER alone is not sufficient** for implementation detail — it points here for performance, design tokens, and ADRs.

## Non-negotiables (summary)

| ID | Rule |
|----|------|
| N1 | No user data leaves device (except allowlisted broker URLs, signed recipes, optional Tor/alias) |
| N2 | No arbitrary code in recipes — YAML DSL only |
| N3 | No hosted backend processing user data |
| N4 | No accounts at install |
| N5 | Global architecture (jurisdiction, i18n) from day one |
| N6 | Boring, auditable code |
| N7 | Easy install and use |
| N8 | AGPL app / CC-BY-SA recipes |
| N9 | No LLM in hot path |
| N10 | Safe for at-risk users (panic close, stealth) |
| N11 | **Lightweight on user systems** — see [docs/resource-budget.md](./docs/resource-budget.md) |

If a task violates N1–N11, **stop and push back**.

## Resource discipline (N11) — always

- **Idle app** must not run Chromium, Node sidecar, or canvas animation loops.
- **Lazy-start** expensive processes (browser sidecar, Playwright) only when a run begins.
- **Stop or suspend** background work when the window is hidden (`document.visibilityState`, app focus).
- **Cap concurrency:** default 2 broker browser workers (charter); never unbounded parallelism.
- **No new dependencies** without size/need note in PR; prefer stdlib / existing crates.
- **No telemetry** (ADR 0002). Local `tracing` / `pino` → stderr only.
- **Ship `prefers-reduced-motion`** paths for all non-essential animation.

Full budgets and patterns: [docs/resource-budget.md](./docs/resource-budget.md).

## Code conventions

- Monorepo standards: [docs/engineering-standards.md](./docs/engineering-standards.md).
- React / Tauri webview: [docs/react-conventions.md](./docs/react-conventions.md) — exhaustive unions, hooks rules, `@/` imports, ESLint clean.
- Rust: `cargo fmt` + `clippy -D warnings`; sidecar: zod + stderr logging only.

## UI work (Part J0)

- Follow [docs/design-system.md](./docs/design-system.md) and CHARTER Part J0.
- Compose from signature components (`SignalField`, `SciFiShell`, etc.) — do not one-off new FX per screen.
- Land-book research → log in [docs/design/references.md](./docs/design/references.md).

## Code areas

| Path | Role |
|------|------|
| `apps/desktop/` | Tauri + React UI |
| `crates/olvido-*` | Rust core, runtime, registry |
| `sidecars/browser/` | Playwright sidecar (stdio JSON-RPC) |
| `recipes/` | CC-BY-SA YAML corpus (not code) |

## Verification (required after every change)

**Do not claim work is complete until all checks pass with zero errors.**

From the repository root:

```bash
./scripts/verify.sh
```

This runs Rust fmt/clippy/tests, sidecar build/tests, and desktop typecheck (see [docs/verification.md](./docs/verification.md)).

You **must**:

1. Run `./scripts/verify.sh` after your changes (or the equivalent commands in that script).
2. Paste or summarize the outcome in your final message (e.g. `verify.sh: all passed`).
3. If anything fails, fix it and re-run until green — never hand off broken builds.

CI on GitHub mirrors these checks; local verify is mandatory first.

## Before marking work complete

1. **`./scripts/verify.sh` exits 0** (see above).
2. Confirm no charter violation (especially N1, N3, N9, N11).
3. If UI changed: reduced-motion path still works; no new always-on loops.
4. If Rust/sidecar changed: sidecar and Chromium not started at idle unless justified.
5. Update docs in the **same PR** when behavior or budgets change.

## Git workflow (required)

- **Branch from `main` before any code change** — e.g. `feat/week-2-vault`. Never push feature work to `main`.
- One PR per milestone or coherent feature; run `./scripts/verify.sh` before push.
- See [docs/contributing.md](./docs/contributing.md) for naming and merge rules.

## Do not

- Commit feature work directly to `main`.
- Add analytics, crash reporters, or cloud LLM calls.
- Start Playwright/Chromium at app launch for "convenience."
- Add heavy UI libraries (3D engines, chart suites, icon packs) without ADR.
- Disable linters or inflate bundle without justification.
- Copy broker HTML into the repo or recipes.

## Questions

If two designs differ on **security/privacy** or **resource impact**, write a short comparison in `docs/adr/` and ask the maintainer. Otherwise, implement from charter + resource-budget + design-system.
