# React conventions (Olvido desktop)

**Authority:** [CHARTER.md](../CHARTER.md) N6 (boring, auditable), N11 (lightweight), Part J0 (UI).  
**Enforced by:** TypeScript `strict`, ESLint (`apps/desktop/eslint.config.js`), `./scripts/verify.sh`.  
**Related:** [engineering-standards.md](./engineering-standards.md), [design-system.md](./design-system.md), [resource-budget.md](./resource-budget.md).

Applies to `apps/desktop/src/**`. Humans and LLMs must follow this when touching the Tauri webview UI.

---

## 1. Stack (fixed)

| Layer | Choice | Notes |
|-------|--------|-------|
| UI | React 18 | Function components only — no class components except `ErrorBoundary` |
| Build | Vite 6 | `npm run build` before release profiling |
| Desktop shell | Tauri 2 | IPC via `invoke` — no direct Node in the webview |
| Styling | Tailwind 3 + CSS tokens | Tokens in `src/styles/tokens.css` |
| Motion | `framer-motion` | **LazyMotion + `domAnimation` only** — import `m` from `components/motion.ts` |
| Fonts | `@fontsource/*` | Subset weights only (see resource budget) |

Do **not** add UI kits, 3D engines, chart libraries, or global state libraries without an ADR.

---

## 2. Directory layout

```
apps/desktop/src/
├── main.tsx              # Entry: providers, theme, ErrorBoundary
├── App.tsx               # Route-level shell (thin — compose features)
├── components/           # Presentational + J0 signature components
│   ├── motion.ts         # Re-export `m` — single framer import site
│   └── …
├── hooks/                # Reusable state/effects (one hook per file)
├── lib/                  # Pure TS: formatters, IPC helpers, module-level state
├── types/                # Shared unions/interfaces (no runtime code)
└── styles/               # tokens, theme CSS
```

| Folder | Put here | Do not put here |
|--------|----------|-----------------|
| `components/` | JSX, layout, J0 FX composition | IPC calls, business rules |
| `hooks/` | `use*` hooks tied to React lifecycle | Pure functions without hooks |
| `lib/` | Pure functions, Tauri error formatting, parallax module state | JSX |
| `types/` | `type` / `interface` exports | Components or hooks |

**Path alias:** import from `@/…` (maps to `src/`). Prefer `@/components/Foo` over deep `../../`.

---

## 3. Component rules

1. **Named exports** for components (`export function Foo()`). Default export only for `App.tsx` and lazy route modules.
2. **Props:** define a `FooProps` interface (or `type`) immediately above the component; extend native element props with `Omit` when wrapping buttons/inputs.
3. **No inline imports** — all imports at top of file (circular deps must be documented in a comment).
4. **Composition over configuration** — use J0 building blocks (`SciFiShell`, `HudPanel`, …) instead of one-off FX per screen ([design-system.md](./design-system.md)).
5. **Accessibility:** status text uses `role="status"` + `aria-live="polite"`; decorative FX uses `aria-hidden`; buttons need visible focus (`focus-visible:`).
6. **StrictMode** stays enabled in `main.tsx` — effects must be idempotent/cleaned up.

---

## 4. State and data flow

| Concern | Pattern |
|---------|---------|
| Local UI state | `useState` in the screen or feature component |
| Derived UI | `useMemo` — avoid redundant state |
| Stable callbacks | `useCallback` when passed to memoized children or effects |
| Tauri IPC | `invoke` in event handlers or dedicated hooks — never in render |
| Cross-cutting motion | `useReducedMotion()` — gate animation and intervals |
| High-frequency pointer | **CSS variables** (`useParallaxVars`) or rAF + ref — **never `setState` on `mousemove`** |
| Global app state | Defer until Week 2+ vault; then prefer React context or Tauri-managed state — no Redux unless ADR |

**Async handlers:** set loading state before `await`; use `try/catch/finally`; format errors with `formatUnknownError` from `@/lib/errors`.

---

## 5. TypeScript

- `strict: true` is mandatory — no `any`, no `@ts-ignore` without maintainer comment.
- **Discriminated unions** for status enums (`DemoStatus`, run states, etc.).
- **Exhaustive `switch`** on unions — `default` must assign to `never` so new variants fail at compile time:

```ts
switch (status) {
  case "idle":
    return "standby";
  case "running":
  case "ok":
  case "error":
    return status;
  default: {
    const _exhaustive: never = status;
    return _exhaustive;
  }
}
```

- Prefer `type` for unions; `interface` for object shapes that may be extended.
- Use `import type { … }` for type-only imports.

---

## 6. Effects and performance (N11)

1. Every `useEffect` that subscribes or starts timers/RAF **must return a cleanup**.
2. Canvas / particles: pause when `document.visibilityState !== "visible"` **and** `!document.hasFocus()`.
3. Cap decorative canvas at ~30fps; avoid O(n²) work every frame (see `SignalField`).
4. Prefer **CSS `@keyframes`** for infinite rotation; avoid Framer `repeat: Infinity` on large trees.
5. Avoid `backdrop-blur` and full-screen `blur-*` on animated layers.
6. Do not add `setInterval` / `requestAnimationFrame` without a visibility/focus guard ([resource-budget.md](./resource-budget.md) §3.2).

---

## 7. Styling

- Use design tokens (`var(--olvido-*)`) — no hard-coded hex in components except in `styles/`.
- Tailwind for layout/spacing; CSS classes in `index.css` for reusable FX (grain, parallax, orbits).
- `prefers-reduced-motion`: gate in JS **and** disable CSS loops in `index.css` media query.

---

## 8. Tauri IPC (webview)

- Import from `@tauri-apps/api/core` (`invoke`).
- Keep command names aligned with Rust `commands/*.rs`.
- Never log PII from the webview to external services.
- Surface user-facing errors as plain language; technical detail stays in Rust `tracing` (stderr).

---

## 9. Testing (when added)

- Unit test pure `lib/` and `types/` with Vitest.
- Component tests: React Testing Library — behavior, not implementation snapshots.
- E2E: prefer Tauri/WebDriver in CI later — not required Week 1.

---

## 10. PR checklist (React)

- [ ] `./scripts/verify.sh` green (types + ESLint + Rust + sidecar)
- [ ] No new always-on RAF/interval without visibility guard
- [ ] `useReducedMotion` path for new animation
- [ ] Exhaustive switch for new union variants
- [ ] [design-system.md](./design-system.md) updated if new signature component
- [ ] [resource-budget.md](./resource-budget.md) updated if idle/run budgets affected
