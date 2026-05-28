# Engineering standards (Olvido monorepo)

**Audience:** Maintainers, contributors, and **all LLMs**.  
**Authority:** [CHARTER.md](../CHARTER.md) Part B (N1–N11), especially **N6** (boring, auditable code).

This document is the **single index** for how we write code across the repo. Area-specific detail:

| Area | Document |
|------|----------|
| React / Tauri webview | [react-conventions.md](./react-conventions.md) |
| UI look & feel | [design-system.md](./design-system.md) |
| RAM / CPU / disk | [resource-budget.md](./resource-budget.md) |
| Locked decisions | [adr/](./adr/) |
| Verify workflow | [verification.md](./verification.md) |

**Agents:** read [AGENTS.md](../AGENTS.md) first, then this file, then the area doc above when editing that layer.

---

## 1. Principles (all languages)

1. **Charter wins** — if code and CHARTER conflict, fix the code or get a charter amendment.
2. **Local-first** — no user data leaves the device except allowlisted broker traffic (N1).
3. **Lazy and bounded** — expensive work starts only when needed; concurrency capped (N11).
4. **Small diffs** — match existing style; no drive-by refactors.
5. **Docs travel with code** — behavior or budget changes update docs in the **same PR**.
6. **Verify before done** — `./scripts/verify.sh` must exit 0 ([verification.md](./verification.md)).

---

## 2. Repository layout

```
Olvido/
├── apps/desktop/          # Tauri 2 + React (webview)
├── crates/olvido-*/       # Rust libraries + desktop crate
├── sidecars/browser/      # Playwright JSON-RPC worker (Node)
├── recipes/               # YAML corpus (CC-BY-SA) — not application code
├── docs/                  # Human + LLM documentation
├── scripts/verify.sh      # Mandatory quality gate
└── CHARTER.md             # Supreme spec
```

| Path | Language | Quality gates |
|------|----------|---------------|
| `crates/**` | Rust 2021 | `cargo fmt`, `clippy -D warnings`, `cargo test` |
| `apps/desktop/src/**` | TypeScript + React | `tsc`, ESLint |
| `apps/desktop/src-tauri/**` | Rust (Tauri) | workspace clippy/test |
| `sidecars/browser/src/**` | TypeScript (Node) | `tsc`, vitest |

---

## 3. Rust (workspace)

**References:** [Rust API guidelines](https://rust-lang.github.io/api-guidelines/about.html), project `clippy.toml`.

| Rule | Practice |
|------|----------|
| Format | `cargo fmt --all` — CI checks with `--check` |
| Lint | `cargo clippy --workspace --all-targets -- -D warnings` |
| Errors | Typed errors in crate `error.rs`; `thiserror` where used; no silent `unwrap()` in library paths |
| Logging | `tracing` to **stderr** only; no user PII in logs |
| IPC | Tauri commands in `commands/`; validate inputs; default-deny capabilities |
| Tests | Unit tests in-module; integration tests for recipe validation, identity parsing |
| Dependencies | Workspace `Cargo.toml` versions; justify new crates in PR |

**Module layout (crate):** `lib.rs` re-exports; `error.rs`; domain modules (`identity`, `address`, …); thin Tauri `commands/` in desktop crate only.

---

## 4. Browser sidecar (Node + Playwright)

**Path:** `sidecars/browser/`

| Rule | Practice |
|------|----------|
| Protocol | Length-prefixed JSON-RPC on **stdout only** |
| Logs | `pino` → **stderr** — never corrupt stdout |
| Validation | `zod` for inbound RPC params |
| Browser | Lazy-start Chromium; one sidecar per run; pin Playwright version |
| Tests | `vitest` for protocol/helpers |
| Dependencies | `playwright`, `zod`, `pino` only unless ADR |

---

## 5. TypeScript (shared)

| Rule | Practice |
|------|----------|
| Module system | ESM (`"type": "module"`) |
| Strict | `strict: true` in every `tsconfig` |
| Node | Sidecar requires **Node ≥ 20** |
| No `any` | Use `unknown` + narrowing |
| Exhaustive unions | `switch` + `never` in `default` ([react-conventions.md](./react-conventions.md) §5) |

---

## 6. React desktop UI

Full rules: **[react-conventions.md](./react-conventions.md)**.

Summary:

- Function components; `ErrorBoundary` at root.
- `@/` path alias; `components/`, `hooks/`, `lib/`, `types/` separation.
- ESLint + `eslint-plugin-react-hooks` in CI.
- J0 components + N11 performance patterns (CSS parallax, capped canvas, no idle Chromium).

---

## 7. Git and PR workflow

See [contributing.md](./contributing.md).

1. **Never commit directly to `main`** for features or fixes — branch first (`feat/week-N-…`).
2. Run `./scripts/verify.sh` locally before every push.
3. Open a PR into `main`; squash-merge after green CI.
4. PR description: what / why / how to test.
5. Link ADR if architectural.
6. No secrets in git (`.env`, keys, vault fixtures).

---

## 8. Documentation discipline

| Change type | Update |
|-------------|--------|
| New React pattern | `docs/react-conventions.md` |
| New UI component (J0) | `docs/design-system.md` + optional `design/references.md` |
| Performance budget | `docs/resource-budget.md` + ADR if policy shift |
| Architecture lock-in | `docs/adr/NNNN-*.md` |
| Agent read order | `AGENTS.md` |

---

## 9. Anti-patterns (reject in review)

| Anti-pattern | Why |
|--------------|-----|
| Telemetry / analytics SDKs | ADR 0002 — forbidden |
| Chromium or sidecar at app launch | N11 |
| `setState` on `mousemove` for parallax | CPU / WebView cost |
| Logging to sidecar stdout | Breaks JSON-RPC |
| `any` / disabled linters | Hides bugs |
| Copying broker HTML into repo | Legal + maintenance |
| LLM in opt-out hot path | N9 |

---

## 10. External references (research basis)

| Topic | Reference |
|-------|-----------|
| React | [React docs — thinking in React](https://react.dev/learn/thinking-in-react), [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks) |
| TypeScript | [TS handbook — narrowings](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) |
| Tauri | [Tauri 2 security](https://v2.tauri.app/security/) |
| Rust | [Clippy lints](https://rust-lang.github.io/rust-clippy/master/index.html) |
| a11y | [WCAG — reduced motion](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html) |
| Performance | [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) |

---

## 11. Verification mapping

`./scripts/verify.sh` enforces:

| Step | Standard section |
|------|------------------|
| `cargo fmt --check` | §3 Rust |
| `cargo clippy` | §3 Rust |
| `cargo test` | §3 Rust |
| sidecar `npm run build` + `npm test` | §4 Sidecar |
| desktop `npm run lint` | §5–6 TypeScript + React |

Optional local: `cd apps/desktop && npm run tauri dev` for manual smoke.
