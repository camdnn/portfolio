# 06: Case Study — Constryke, with click-to-play video

**What to build:** Constryke gets a Case Study that separates clearly what Camden built from what the team built. Camden built the deterministic fraud checks, the risk scoring tuned on FBI IC3 data, PDF wire parsing, the behavioral-context layer and the 39 scenario tests. Teammates Sawyer Valin and Seth built most of the Next.js frontend and the Chrome extension. The excerpt is the ABA checksum and lookalike-domain checks. View Source goes to Camden's branch, alongside a My commits link. Limitations state that the branches were copied into main rather than merged, there is no evaluation set, and the domain list is fixed. The demo shows a poster image, and the video loads only when the visitor clicks play: no autoplay, visible controls. The demo video is re-encoded to under 4 MB.

**Blocked by:** 04

**Status:** ready-for-agent

- [x] A reusable click-to-play video component: poster through `next/image`, an accessible play button labeled with the duration, and the video element mounted only after the click.
- [x] The Constryke video is re-encoded (about 720p, H.264, faststart, no audio) to under 4 MB.
- [x] The excerpt is verbatim from the pinned branch commit, with a line-anchored link.
- [x] Tests assert there is no `<video>` element and no autoplay in prerendered HTML.
- [x] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 04):** A Flagship Project is currently any project with a `caseStudy`, so "every Flagship Project has a complete Case Study" can never fail. When this ticket adds its Case Study, also add an explicit flagship marker (e.g. `flagship: true`) to the Flagship Projects, and make the content rules fail when a marked project has no `caseStudy`. Also update the `CASE_STUDY_ROUTES` assertion in `tests/case-study.test.mjs`.

**2026-11-01 (from ticket 05):** The flagship marker now exists. Add `flagship: true` to Constryke along with its Case Study; the content rules fail if either one is missing. Add `/work/constryke` to the `CASE_STUDY_ROUTES` assertion. The project's optional `media` field already holds a `poster` (src, width, height, alt, rendered through `next/image` on the Case Study page). Add the optional `video` beside it, and render the click-to-play component when it is present.

**2026-11-01 (implementation):** Done. `ClickToPlayVideo` (`src/components/click-to-play-video.tsx`) renders the poster through `next/image` inside a `type="button"` whose accessible name carries the spoken duration ("1 minute 31 seconds"; visible "1:31"). The click mounts `<video controls preload="none" playsInline>` and starts it with `play()` from that click, so there is no `autoplay` attribute; focus moves to the player. It's the second client component, after the theme toggle: the spec's "only client component" can't hold with click-to-mount. `Media.video` is `{ src, durationSeconds }`. Video: 2992x1774 60 fps 23.6 MB → 1280x758 30 fps H.264 CRF 30, faststart, no audio, 2.1 MB. Poster re-exported to 1440x855 (2.8 MB → 0.8 MB). The excerpt is `risk_scoring.py` L76–L93 at `2dca4f0`, checked byte-for-byte; every line there is by camdnn. Added a fourth limitation the repo's own tests document: the lookalike check sees only the first label, so `firstam-title.com` is missed.

**2026-12-10 (reopened: verified-facts revision, see the spec's "Revision" in Further Notes):**
- [x] What I built: the fraud-detection and scoring engine (`risk_scoring.py`, `wire_pdf_parser.py`, `domain_verification.py`, `extraction/`), the weighted score of routing-number, domain-age and look-alike-domain checks with weights set by hand from FBI IC3 business email compromise reports, and 39 tests including synthetic documents from clean to fraudulent.
- [x] Team credit: Seth wrote the FastAPI server; Sawyer Valin and Seth built most of the frontend and the Chrome extension. The ABA checksum stays credited to me (`35b3b8e`).
- [x] New limitation: Gemini's JSON format is enforced by the prompt only, not a response schema.
- [x] View Source stays `https://github.com/sawyervalin/irvinehacks2026/tree/pdf-text-parsing`; the excerpt stays `risk_scoring.py` L76–L93 at `2dca4f0`.
- [x] Lint, build and tests pass.

**2026-12-11 (implemented):** What I built now names the fraud-detection and scoring engine and its files (`risk_scoring.py` with the ABA checksum, `wire_pdf_parser.py`, `domain_verification.py`, `extraction/`), the hand-set weights for routing-number, domain-age and lookalike-domain checks from FBI IC3 business email compromise reports, the 39 scenario tests (`tests/test_detection_scenarios.py` has 39 `test_` functions at `2dca4f0`), and the team credit (Seth: FastAPI server; Sawyer Valin and Seth: most of the Next.js frontend and the Chrome extension). The behavioral-context layer was dropped from What I built to fit the 60-word budget; it's still in the Evidence list. New limitation: "Gemini's JSON format is enforced by the prompt only, not a response schema." `extraction/llm_extractor.py` calls `generate_content` with only a `system_instruction` and parses the text with `json.loads`. View Source and the excerpt are unchanged.
