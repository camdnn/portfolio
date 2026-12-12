# 08: README and final quality pass

**What to build:** Camden can maintain the site without rediscovering how it works, and the finished site meets the spec's quality bar.

**Blocked by:** 05, 06, 07, 09

**Status:** ready-for-agent

- [x] The README replaces the create-next-app boilerplate: run, build and test commands, where the content file lives, the content rules, and how `STRICT_CONTENT` gates deploys.
- [x] Manual pass recorded in the ticket: full keyboard navigation, reduced motion, 320px width with no horizontal scroll, and both themes.
- [x] Lighthouse mobile on `/` and one Case Study: Accessibility and Performance at 95+, or the gaps are listed.
- [x] No console errors or hydration warnings.
- [x] Every external link is checked to resolve (no private repositories, no `#`); the result is recorded here.
- [x] Remaining open facts are listed for Camden: the schedule-builder complaint, the Online Ordering Platform / DART question, production domain, `dinogameevo` visibility.

## Comments

**2026-12-11 (final pass):** Tickets 05 and 06 were finished first (see their comments). Every check below ran against `next build` + `next start` on this branch, in headless Chrome driven by a scripted pass (puppeteer-core in a scratch folder, not added to the project).

**README:** replaces the create-next-app boilerplate. It covers the commands (Node 22.18+, dev/build/start/lint/test, one test file), where content lives (`src/content/profile.ts`, `projects.ts`, `content-rules.ts`, `public/`), every content rule and word budget, `needs()` placeholders, and `STRICT_CONTENT` (set it for production builds only, so a deploy fails while any "[Needs: …]" remains).

**Manual pass** (routes: `/` and all three Case Studies):
- Keyboard, both themes: the first Tab stop is "Skip to content". Activating it moves the next Tab into `<main>`. Tab reaches every link and button in DOM order, and every stop shows a 2px solid accent focus ring (`#1E3A8A` light, `#93A8F4` dark). The scrollable code block is also a stop, and it's labeled. On Constryke, Enter on the play button mounts `<video controls preload="none">` with no `autoplay` and moves focus to it.
- Reduced motion: with `prefers-reduced-motion: reduce`, `scroll-behavior` is `auto` and every link and button transition is `0s`; without it, `smooth` and `0.2s`. No CSS animations on any page.
- 320px: no horizontal scroll on any page after two fixes. Code blocks scroll inside their own box.
  - **Fixed:** the CalPolyScheduler Case Study `<h1>` ("CalPolyScheduler", one word since the rename) was 300px wide in a 272px column. The page was 349px wide. The Case Study heading now starts at `text-3xl` below `sm`, with `wrap-break-word` as a fallback.
  - **Fixed:** the excerpt's file-path link couldn't wrap. Its figcaption now has `wrap-anywhere`.
- Both themes: system light and dark both render (body `rgb(248,247,244)` / `rgb(12,12,11)`). The toggle switches to dark and stores `theme=dark`. After a reload, `data-theme="dark"` is already set when `<body>` is parsed (no flash), and the toggle shows `aria-pressed="true"`.

**Lighthouse** (13.x, mobile form factor, local `next start`):

| Page | Performance | Accessibility | Best Practices | SEO | LCP |
|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.8 s |
| `/work/factory-edge-gateway` | 100 | 100 | 100 | 100 | 0.8 s |
| `/work/calpoly-scheduler` | 100 | 100 | 100 | 100 | 1.8 s |
| `/work/constryke` | 100 | 100 | 100 | 100 | 1.7 s |

TBT is 0 ms and CLS is 0 on every page. Advisory items (zero weight, no score impact):
- `label-content-name-mismatch` on the three play buttons. The visible "Play demo · 1:31" isn't contained in the accessible name "Play demo video of Constryke, 1 minute 31 seconds". The name starts with "Play demo", so voice control works, and the spoken duration was a deliberate ticket 06 decision. I left it as is.
- About 14 KiB of legacy-JS polyfills from Next.js, and about 150 ms of render-blocking CSS.
- On the two Case Studies with a poster, the LCP image isn't discoverable from the HTML.

**Console:** no errors, warnings, hydration warnings, failed requests or HTTP 4xx/5xx on any route, in light or dark, before or after playing the video.

**External links:** all 33 unique external URLs in the prerendered HTML were requested anonymously.
- Every GitHub URL returns 200, and the GitHub API reports all five linked repositories as public: `factory-edge-gateway`, `CalPolySchedule`, `sawyervalin/irvinehacks2026`, `distributed-kafka-taskflow` and `security-skills`. No link is `#` or a private repository. The bare profile appears only as the GitHub contact link, never as a View Source.
- Each excerpt's line range is within its file at the pinned commit: `main.go` has 177 lines, `risk_scoring.py` 248, `search.js` 182 and `wire_pdf_parser.py` 810.
- `calpolyscheduler.com` returns 200.
- LinkedIn returns 999, its usual anti-bot response to scripts. Check it by hand.
- Internal: `/`, `/resume.pdf` and the three Case Studies return 200. Both old resume URLs return 308 to `/resume.pdf`. The three demo videos return 200 (1.5, 3.1 and 2.1 MB).

**Open facts for Camden:**
1. **Schedule-builder complaint:** resolved 2026-12-11. Camden overheard the complaints while students planned registration and chose wording that names no specific complaint (ticket 05). With it, the site has no pending facts: `STRICT_CONTENT=1 npm test` passes, so a strict production deploy is no longer blocked.
2. **Online Ordering Platform / DART:** still unanswered (is it DART Ordering, and for how many restaurants?). It no longer blocks anything: you asked on 2026-12-11 to drop the placeholder, so the line ships as the plain draft. If you answer, the line can be made more specific.
3. **Production domain:** needed for the canonical URL and absolute Open Graph URLs (`src/app/layout.tsx` leaves them out until then). Lighthouse SEO is 100 without them.
4. **`dinogameevo` visibility:** still private (`github.com/camdnn/dinogameevo` returns 404 anonymously). NEAT Dino stays "Private repo" with no link. Once it's public, set its `viewSource` in `projects.ts`.

**Other findings (not changed):**
- `public/images/ProjectLLEAP.png` (1.7 MB) and `public/images/mlgame.png` (0.6 MB) are tracked but referenced nowhere. They're never loaded, but they still ship in the deploy. Delete them if you won't use them.
- External tickets: CalPolySchedule's own commits (`4025870`, 2026-12-08) rewrote its README and moved the scrape workflow to the repo root. That looks like it covers external-repo-fixes 01 and 02, both still `ready-for-agent`. Not verified here.
