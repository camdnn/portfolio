# 06: Case Study — Constryke, with click-to-play video

**What to build:** Constryke gets a Case Study that separates clearly what Camden built from what the team built. Camden built the deterministic fraud checks, the risk scoring tuned on FBI IC3 data, PDF wire parsing, the behavioral-context layer and the 39 scenario tests. Teammates Sawyer Valin and Seth built most of the Next.js frontend and the Chrome extension. The excerpt is the ABA checksum and lookalike-domain checks. View Source goes to Camden's branch, alongside a My commits link. Limitations state that the branches were copied into main rather than merged, there is no evaluation set, and the domain list is fixed. The demo shows a poster image, and the video loads only when the visitor clicks play: no autoplay, visible controls. The demo video is re-encoded to under 4 MB.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] A reusable click-to-play video component: poster through `next/image`, an accessible play button labeled with the duration, and the video element mounted only after the click.
- [ ] The Constryke video is re-encoded (about 720p, H.264, faststart, no audio) to under 4 MB.
- [ ] The excerpt is verbatim from the pinned branch commit, with a line-anchored link.
- [ ] Tests assert there is no `<video>` element and no autoplay in prerendered HTML.
- [ ] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 04):** A Flagship Project is currently any project with a `caseStudy`, so "every Flagship Project has a complete Case Study" can never fail. When this ticket adds its Case Study, also add an explicit flagship marker (e.g. `flagship: true`) to the Flagship Projects, and make the content rules fail when a marked project has no `caseStudy`. Also update the `CASE_STUDY_ROUTES` assertion in `tests/case-study.test.mjs`.

**2026-11-01 (from ticket 05):** The flagship marker now exists. Add `flagship: true` to Constryke along with its Case Study; the content rules fail if either one is missing. Add `/work/constryke` to the `CASE_STUDY_ROUTES` assertion. The project's optional `media` field already holds a `poster` (src, width, height, alt, rendered through `next/image` on the Case Study page). Add the optional `video` beside it, and render the click-to-play component when it is present.
