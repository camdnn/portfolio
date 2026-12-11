# 01: Theme and layout foundation

**What to build:** Visitors see a calm site in the warm neutral palette with a single deep-blue accent (`#1E3A8A` light / `#93A8F4` dark) used only for links, focus rings and View Source. The theme follows the system setting by default. A toggle flips it and remembers the choice, with no flash of the wrong theme on load. Keyboard users get a skip-to-content link and visible focus rings, and the header and footer are shared across pages. All decoration is removed (grain overlay, drifting orbs, outlined name, scroll fade-ups), and any remaining motion turns off under `prefers-reduced-motion`. This slice also sets up the build-output test seam that every later ticket extends.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Colors are theme tokens with light and dark values. The system preference applies by default, an explicit choice overrides it and persists, and storage failures are handled.
- [x] No flash of the wrong theme on reload, and no hydration warnings in the console.
- [x] A skip link is the first focusable element and moves focus to the main content.
- [x] The grain overlay, orbs, outlined name and scroll animations are gone. Hover and focus transitions are CSS-only and disabled under reduced motion.
- [x] Text and accent meet WCAG AA contrast in both themes.
- [x] Unused create-next-app assets are removed.
- [x] A `test` script runs Node's built-in test runner against the prerendered HTML from `next build`. The first assertions cover one `<h1>`, `<main>` and `<nav>` landmarks, and the skip link.
- [x] `npm run lint`, `npm run build` and `npm test` pass.

## Comments

**2026-11-01 (implemented on branch `portfolio-redesign`):** Tokens and the `dark:` variant live in `src/app/globals.css`. The pre-paint script and storage key are in `src/components/theme.ts`, the toggle is in `src/components/theme-toggle.tsx`, and the shared header, footer and skip link are wired up in `src/app/layout.tsx`. The test seam is `tests/build-output.mjs`: add new routes to `ROUTES`. `npm test` reads `.next`, so run `npm run build` first. Verified in headless Chrome: system default, toggle persistence, stored theme applied before `<body>` parses, blocked storage handled, skip link focuses `<main>`, reduced motion, and no console errors or hydration warnings. Contrast on bg (fg/muted/accent): light 16.4/6.0/9.7, dark 16.9/7.2/8.5. The default `favicon.ico` was kept for ticket 02's favicon work (ticket 02 replaced it with `src/app/icon.svg`).

**2026-11-01 (review follow-up):** The theme toggle now exposes its state: it is named "Dark theme" and sets `aria-pressed` once it mounts and on each click.
