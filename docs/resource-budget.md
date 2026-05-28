# Olvido resource budget (mandatory)

**Authority:** CHARTER Part B **N11** and [ADR 0004](./adr/0004-resource-budget.md).  
**Audience:** Human maintainers and **all LLMs** — read [AGENTS.md](../AGENTS.md) first.

Olvido targets users on everyday hardware. The app must feel instant at idle and bounded during runs.

---

## 1. Design principles

| Principle | Meaning |
|-----------|---------|
| **Idle must be cheap** | No Chromium, no Node sidecar, no 60fps canvas when the user is only viewing the vault or settings. |
| **Pay-for-use** | Spawn Playwright sidecar and browser only when an opt-out run (or explicit test) starts. |
| **Suspend when hidden** | Pause decorative animation when the window is not visible. |
| **Bounded parallelism** | Max 2 concurrent broker sessions (charter); queue the rest. |
| **Minimal dependencies** | Every npm/cargo crate must earn its disk and compile cost. |
| **Local-only logging** | Structured logs to stderr/files — never phoning home. |
| **Predictable disk** | Artifacts pruned; SQLite + vault size documented. |

---

## 2. Target budgets (v1)

Measure on a **2020-era laptop** (8 GB RAM, 4 cores) as the reference. Exceeding **soft** limits needs justification in PR; **hard** limits block merge.

### 2.1 Application (idle — vault unlocked, no run)

| Resource | Soft target | Hard limit |
|----------|-------------|------------|
| RAM (app + webview, no sidecar) | ≤ 120 MB | ≤ 200 MB |
| CPU (sustained) | &lt; 2% one core | &lt; 5% |
| Disk install size | ≤ 80 MB (excl. Playwright cache) | ≤ 120 MB |
| Network | **0** bytes (except user-initiated recipe check) | 0 |

**Idle must not:** run Node sidecar, launch Chromium, or run `requestAnimationFrame` particle loops.

### 2.2 During opt-out run (2 workers)

| Resource | Soft target | Hard limit |
|----------|-------------|------------|
| RAM (app + sidecar + 2× Chromium) | ≤ 900 MB | ≤ 1.4 GB |
| CPU (average) | ≤ 40% total | spike OK for CAPTCHA |
| Concurrent Chromium | 2 | 2 (charter default) |
| Same-broker spacing | ≥ 10 s | required (charter E42) |

### 2.3 Sidecar process (Node, no browser)

| Resource | Soft target |
|----------|-------------|
| RAM | ≤ 60 MB |
| When running | Only while `BrowserSidecarClient` alive |

### 2.4 Single Chromium (headless, one context)

| Resource | Soft target |
|----------|-------------|
| RAM | ≤ 350 MB per instance |
| Pages | 1 per context unless recipe requires more |

### 2.5 Frontend bundle (desktop UI)

| Resource | Soft target | Hard limit |
|----------|-------------|------------|
| JS bundle (gzip) | ≤ 180 KB | ≤ 280 KB |
| Fonts (woff2, total) | ≤ 200 KB | ≤ 350 KB |

Use `framer-motion` **LazyMotion** + `domAnimation` only (see `MotionProvider.tsx`).

### 2.6 Disk growth (user data dir)

| Path | Policy |
|------|--------|
| `~/.config/olvido/olvido.db` | SQLite; migrations only |
| `vault.bin` | Encrypted identity only |
| `artifacts/` | Auto-prune &gt; N months (charter E69); user-configurable |

---

## 3. Implementation patterns (required)

### 3.1 Browser sidecar (Node + Playwright)

```
App launch     →  NO Node, NO Chromium
User starts run →  spawn sidecar → ping
First step needs browser →  browser_start (lazy) OR goto auto-starts
Run ends / panic →  browser_stop → kill sidecar
```

- **Implemented:** `BrowserSidecarClient::spawn()` only `ping`s; Chromium starts on first `goto` / `browser_start`.
- **stderr only** for `pino` logs (never stdout — JSON-RPC channel).
- Pin Playwright version per release; one Chromium install shared per sidecar.

### 3.2 React UI

- Wrap app in `LazyMotion` (`domAnimation` feature pack).
- `SignalField` canvas: **pause** when hidden, unfocused, or `prefers-reduced-motion`; cap at **~30fps**; draw connection lines every **3rd** frame; ≤ **28** particles; DPR cap **1.5**.
- Pointer parallax: **CSS variables** (`useParallaxVars`) — never `setState` on `mousemove`.
- Orbital rings: **CSS `@keyframes`** rotation — not Framer infinite `animate`.
- Avoid `backdrop-blur` / `blur-*` on large full-screen layers (GPU-heavy in WebView).
- Avoid mounting heavy trees until needed (code-split routes in Week 2+).
- `prefers-reduced-motion`: static particles, no CSS loops (see `index.css`).
- **Dev note:** `npm run tauri dev` runs Vite + hot reload; profile CPU on **`tauri build` release** for fair numbers.

### 3.3 Rust / Tauri

- Release profile: LTO + strip (`Cargo.toml` workspace).
- No background threads at idle except scheduler sleep (Week 4+).
- Tauri capabilities: default-deny IPC surface.
- Vault crypto: Argon2 tuned for ≥64 MB RAM, auto-tune upward only if machine capable (charter).

### 3.4 Recipe runs (future)

- Checkpoint and resume — do not restart Chromium per step.
- Domain allowlist abort — no retry storm on wrong domain.
- Exponential backoff on network errors (charter E1) with cap.

---

## 4. Dependency policy

### Allowed without ADR

- Rust: `tauri`, `tokio`, `serde`, `sqlx`, `dryoc`, `argon2`, `tracing`, workspace crates.
- npm (desktop): `react`, `@tauri-apps/api`, `framer-motion`, `@fontsource/*` (subset weights only).
- npm (sidecar): `playwright`, `zod`, `pino` only.

### Requires ADR + maintainer OK

- Any UI kit beyond themed Radix primitives.
- Electron, Puppeteer duplicate, or second browser engine.
- WASM modules &gt; 500 KB.
- Background sync libraries, analytics SDKs.

---

## 5. Verification checklist (PR / release)

- [ ] **`./scripts/verify.sh` passes** (required after every change — see [verification.md](./verification.md))
- [ ] Idle: Activity Monitor shows no `chromium` / Playwright child after quit test run and close sidecar.
- [ ] Hidden window: canvas animation stops (CPU drops).
- [ ] `npm run build` in `apps/desktop` — note main bundle size in PR if &gt; 10% growth.
- [ ] `cargo build --release -p olvido-desktop` — binary size noted if &gt; 10% growth.
- [ ] Reduced-motion: macOS setting on → no infinite CSS/canvas loops.
- [ ] No new always-on `setInterval` / `requestAnimationFrame` without visibility guard.

---

## 6. Best-practice references (external)

- [Tauri 2 — security & capabilities](https://v2.tauri.app/security/) — minimal IPC.
- [Playwright — browser contexts](https://playwright.dev/docs/browser-contexts) — isolate per recipe, close after run.
- [prefer-reduced-motion (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) — suspend idle FX.
- Desktop privacy tools precedent: idle RAM matters more than peak benchmark scores.

---

## 7. LLM-specific rules

When generating code:

1. **Ask:** "Does this run at idle?" If yes → reject or gate.
2. **Prefer** lazy initialization over eager "warm caches."
3. **Never** add `console.log` to sidecar stdout.
4. **Never** suggest hosted CDN for fonts/scripts in the desktop app (bundle locally).
5. **Document** memory impact in PR if touching sidecar, Playwright, or canvas.
6. Cross-link changes to this file when budgets shift.
