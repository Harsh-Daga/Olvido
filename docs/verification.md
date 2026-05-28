# Verification (required after every change)

**Mandatory for humans and LLMs.** Do not mark work complete or open a PR until `./scripts/verify.sh` exits **0**.

## One command (local)

From the repository root:

```bash
chmod +x scripts/verify.sh   # once
./scripts/verify.sh
```

This runs the same gates as [CI](../.github/workflows/ci.yml):

| Step | Command | Scope |
|------|---------|--------|
| Format | `cargo fmt --all -- --check` | Rust |
| Lint | `cargo clippy --workspace --all-targets -- -D warnings` | Rust |
| Tests | `cargo test --workspace` | Rust |
| Build | `npm run build` | `sidecars/browser` |
| Tests | `npm test` | `sidecars/browser` |
| Typecheck + ESLint | `npm run lint` (`tsc` + `eslint`) | `apps/desktop` |

## When to run

- **After every code change** before you say "done" or ask for review.
- **After fixing a bug** — reproduce failure, fix, verify green.
- **Before every commit / PR** (even small diffs).

## If a step fails

1. Read the error output; fix the root cause (do not disable linters).
2. Re-run `./scripts/verify.sh` until fully green.
3. Only then commit or request review.

## Optional (not in verify.sh)

- Manual: `cd apps/desktop && npm run tauri dev` — UI and sidecar IPC smoke test.
- Recipe-only changes: ensure `cargo test -p olvido-runtime` still passes (included in workspace test).

## CI

GitHub Actions runs the same checks on push/PR to `main`. Local verify must pass first so CI is a safety net, not the first feedback loop.

## LLM agents

See [AGENTS.md](../AGENTS.md) — you **must** run `./scripts/verify.sh` and report the result before claiming completion.
