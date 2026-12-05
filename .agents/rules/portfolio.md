---
trigger: always_on
---

# Portfolio Architecture & Engineering Rules

## Stack & Dependencies
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (`strict: true`).
- **Build Target:** Static export (`output: "export"`, `images: { unoptimized: true }`) producing a Vercel-ready static site in `out/`.
- **Dependencies:** Zero new client dependencies. `sharp` is permitted strictly as a `devDependency` for build-time ASCII dithering in `scripts/dither.ts`. Zero runtime CDN assets (fonts are self-hosted via `next/font/local`).

## Engine Constraints (`/src/engine`)
- **Framework-free:** `/src/engine` must have zero React or UI-framework imports.
- **Rendering:** Pre-rendered glyph atlas blitted via `drawImage`, batched by `<= 16` color buckets (wings `5`, foliage `4`, blooms `3`, text/stem chrome `2`, trails/dust `2`). **No per-glyph `fillText`** in the render loop. All opacity fades use `globalAlpha`, never extra color buckets.
- **Dirty-cell redraw only:** Diff previous and next cell buffers and redraw only changed cells; full-canvas clear every N frames is forbidden.
- **Zero frame-loop allocations:** Pre-allocate typed arrays, particle ring buffers, and reusable structs outside `tick` / `render`.
- **Lifecycle (StrictMode-safe):** `createEcosystem` must be idempotent and fully reversible (single `requestAnimationFrame` loop, all event listeners removed, offscreen atlas released in `destroy()`). Mount in a `"use client"` component via `useEffect`, initialized post-first-paint on idle.
- **Telemetry:** Include an in-engine `performance.now()` rolling frame-time sampler (`p50` / `p95`). Target `p95 < 16.7ms` desktop and `< 22ms` mobile under 4x CPU throttle.

## Design System & Tokens
- **Tokens via CSS custom properties only** (`src/app/globals.css`):
  - `--bg: #000000`, `--surface: rgba(10, 10, 10, 0.55)`, `--hairline: #1F1F1F`
  - `--text: #EDEAE3`, `--text-dim: #8A8A85`, `--stem: #BDB8AC`
  - `--leaf-a: #4F7F63`, `--leaf-b: #7FA88A`, `--bloom: #E9A8B6`, `--bloom-hi: #F4CBA0`
  - `--wing-a: #5EEAD4`, `--wing-b: #A78BFA`, `--wing-c: #F9A8D4`
- **Restraint:** Maximum 2 accent hues visible per viewport; glow is alpha-modulated, not oversaturated.
- **Typography:** `Gambetta` (`--font-display`, variable `300-700`, italic `380` for Hero H1, roman + single italic word for `h2`), `Departure Mono` (`--font-mono`, `11/14/22px` pixel-grid sizes) for body, UI, and ASCII canvas/frames, and `IM Fell English Italic` (`--font-label`, `15px` `--stem`) exclusively for Latin specimen and plate labels. Total self-hosted font payload `<= 120 KB`.

## Accessibility & Performance Budgets
- **Reduced motion:** Honor `prefers-reduced-motion` by default and synchronize with the persistent `[ ASCII: ON | REDUCED ]` toggle (`localStorage`). In reduced mode: static garden, 2 slow butterflies, no trails, no cursor reactions, no blinking animations.
- **A11y:** Background canvas uses `aria-hidden="true"`. Visible focus rings (`--text`, `2px` offset), full keyboard navigation, `aria-live` state announcements, no flashing `> 3Hz`, WCAG AA contrast over any canvas pass via vignette + `--surface` backing.
- **Budgets:** Total client JS `<= 180 KB` gzipped, `LCP < 1.8s`, `CLS 0`, Lighthouse `>= 95` Performance / `100` Accessibility / `100` SEO.
- **Content integrity:** Do not invent project details, URLs, or emails; use explicit `{{...}}` placeholders in `src/content/`.

