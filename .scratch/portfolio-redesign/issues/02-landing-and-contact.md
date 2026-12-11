# 02: Landing section and Contact from the content file

**What to build:** Within the first screen, a hiring manager sees Camden's name, "Computer Science, Cal Poly San Luis Obispo · Graduating June 2028", "Seeking SWE and backend internships for summer 2028", and links to Resume, GitHub, LinkedIn and Email. There is no bio paragraph. A concise Contact section shows the email as visible text with a `mailto:` link. Profile facts come from a new typed content file, never hard-coded in components. The Skills section, Skills nav item and "Private Repository" popup are removed. Sharing the link shows a proper title, description and Open Graph preview.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] The content file owns the profile: name, education line, seeking line, email, GitHub, LinkedIn and resume URL. No phone number appears anywhere.
- [x] The resume is served at `/camden-mann-resume.pdf`, and links to it say it opens a PDF.
- [x] Landing copy matches the approved wording exactly, with no banned words (see the spec).
- [x] Icon-only links have accessible names, and external links are announced as such.
- [x] The Skills section, Skills nav item and private-repo popup are removed.
- [x] Title, description, Open Graph and Twitter metadata are set. The canonical URL waits on the production domain (open item).
- [x] Tests assert that the landing links to the resume PDF, GitHub, LinkedIn and `mailto:`.
- [x] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 01):** `src/content/profile.ts` already exists, but it only holds the *old* copy moved out of `page.tsx` so the shared footer could use it. Replace the tagline ("Cal Poly SLO '27") and the bio (banned "I build…"), add the type, and drop `PROFILE.bio`.

**2026-11-01 (implemented on branch `portfolio-redesign`):** `src/content/profile.ts` holds the typed `Profile`, using the approved wording only. The landing section (`#intro`) and Contact (`#contact`) are in `src/app/page.tsx`, which is now a server component. `PROFILE_LINKS` in `src/components/profile-links.tsx` feeds both the landing section and the footer. `TextLink` (`src/components/text-link.tsx`) opens off-site links in a new tab and adds an sr-only "(opens in a new tab)". GitHub and LinkedIn use inline SVG marks (`brand-icons.tsx`), and the unused `social-icons.tsx` was deleted. The resume moved to `public/camden-mann-resume.pdf`, labelled "Resume (PDF)", and opens in the same tab. A 308 redirect keeps the old `/images/Resume - Camden Mann.pdf` URL working; it was checked by hand against `next start`. The metadata description is built from the education and seeking lines, with no new copy. The default favicon was replaced with an `icon.svg` "CM" monogram. New tests: `landing`, `links` (accessible names, new-tab and PDF announcements on every route), `content` (no phone number or banned words on every route) and `metadata`.

Open items: (1) the canonical URL, and (2) an Open Graph image. Both need the production domain or `metadataBase`. Off Vercel, Next falls back to `localhost` for absolute URLs, so the image was left out instead of shipping a broken link. The preview currently shows the title and description as a `summary` card. Add `src/app/opengraph-image.tsx` and set `metadataBase` once the domain is known (ticket 08).

**2026-12-10 (reopened: verified-facts revision, see the spec's "Revision" in Further Notes):**
- [x] Education line reads "Computer Science, Cal Poly San Luis Obispo · Graduating June 2027"; seeking line reads "Seeking SWE and backend internships for Summer 2027".
- [x] `public/resume.pdf` is a copy of Camden's FDE resume (`~/Resume - Camden Mann FDE.pdf`), and `PROFILE.resume` is `/resume.pdf`.
- [x] `/camden-mann-resume.pdf` and `/images/Resume - Camden Mann.pdf` redirect to `/resume.pdf`; `public/camden-mann-resume.pdf` and the untracked copies in `public/` and `public/videos/` are deleted.
- [x] The landing test expects `/resume.pdf`. The content test fails on any Banned Claim from the spec.
- [x] Lint, build and tests pass.
