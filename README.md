# Olvido

**Olvido** (Spanish: forgetting) is a free, open-source, local-first desktop app that automates opt-out and deletion requests to data brokers and people-search sites — under CCPA, GDPR, and other laws **you** already have the right to use.

Your identity data never leaves your device. No accounts. No telemetry. No hosted backend.

## Status

**Week 1 — development skeleton.** Desktop shell, Rust crates, and Playwright sidecar IPC are in place. See [CHARTER.md](./CHARTER.md) and [docs/research/status.md](./docs/research/status.md).

## Non-negotiables (summary)

| # | Rule |
|---|------|
| N1 | No user data leaves the device (except broker sites, signed recipe fetch, optional alias API / Tor) |
| N2 | Recipes are declarative YAML — no arbitrary code |
| N3 | No hosted services that process user data |
| N4 | No accounts at install |
| N5 | Global architecture from day one |

## Repository layout

```
apps/desktop/          Tauri + React UI (Week 1+)
crates/olvido-*        Rust core, runtime, registry
sidecars/browser/      Playwright sidecar
recipes/               CC-BY-SA 4.0 recipe corpus
docs/                  ADRs, threat model, research
legal/                 Response templates
```

## Licenses

- **Code:** AGPL-3.0 — see [LICENSE](./LICENSE)
- **Recipes & docs:** CC-BY-SA-4.0 — see [LICENSE-README.md](./LICENSE-README.md)

## For AI agents

Start with **[AGENTS.md](AGENTS.md)** — read order, N1–N11, and PR rules. The charter is law; AGENTS.md links the mandatory specs.

## Design

All UI follows **CHARTER Part J0** (sci-fi “Signal Decay” aesthetic) and [`docs/design-system.md`](docs/design-system.md). Inspiration workflow: [land-book.com](https://land-book.com/) → log in [`docs/design/references.md`](docs/design/references.md).

## Performance

**N11:** Olvido must stay light at idle. Budgets and patterns: [`docs/resource-budget.md`](docs/resource-budget.md). Chromium and the browser sidecar start only when a run (or test) begins.

## Development

Prerequisites: Rust 1.76+, Node 20+, npm.

### Verify (run after every change)

```bash
./scripts/verify.sh
```

Runs fmt, clippy, tests, sidecar build/test, and desktop typecheck. See [`docs/verification.md`](docs/verification.md).

### Run the app

```bash
cd sidecars/browser && npm install && npm run build && npx playwright install chromium
cd apps/desktop && npm install && npm run tauri dev
```

Set `OLVIDO_BROWSER_SIDECAR` to the absolute path of `sidecars/browser/dist/index.js` if auto-discovery fails.

### Release build (`.app` / `.dmg`)

Node is **not** on PATH inside macOS `.app` bundles. The release build bundles the sidecar and resolves Node from Homebrew (`/opt/homebrew/bin/node`), login shell, or `OLVIDO_NODE`.

```bash
cd sidecars/browser && npm install && npm run build && npx playwright install chromium
cd apps/desktop && npm install && npm run tauri build
open ../../target/release/bundle/macos/Olvido.app
```

If the browser test still fails, install [Node 20+](https://nodejs.org/) or set before launch:

```bash
export OLVIDO_NODE="$(command -v node)"
```

## Contributing

- **Code:** [docs/contributing.md](./docs/contributing.md) · [engineering standards](docs/engineering-standards.md) · [React conventions](docs/react-conventions.md)
- **Recipes:** [recipes/CONTRIBUTING.md](./recipes/CONTRIBUTING.md)

## Install (target — not yet available)

```bash
# macOS
brew install --cask olvido

# Windows
winget install olvido

# Linux
flatpak install flathub app.olvido.Olvido
```

## Security

Report vulnerabilities via `SECURITY.md` (added before v0.1). Do not open public issues for exploit details.

## Charter

All design authority lives in **[CHARTER.md](./CHARTER.md)**. If documentation and chat history disagree, the charter wins.
