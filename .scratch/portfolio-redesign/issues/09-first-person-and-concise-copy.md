# 09: First-person voice and recruiter-length copy

**What to build:** All visible site copy speaks in the first person and is cut to what a recruiter reads in a 15–30 second scan. "Camden" in third person ("What Camden built", "Camden's branches…") becomes "I" / "my" ("What I built", "My branches…"). Every Selected Work card and Case Study section is shortened to its essential Claim: one idea per sentence, plain words, no restated context. The name stays as the landing `<h1>` and in page titles and metadata.

**Blocked by:** 06 (it rewrites the Constryke Case Study copy). Ticket 07 writes Other work in this voice from the start; ticket 08's final pass runs after this one.

**Status:** ready-for-agent

- [x] No third-person "Camden" remains in rendered copy, apart from the name in the landing heading, page titles and metadata. The Case Study section heading reads "What I built", and the content model's field name matches the heading.
- [x] First person stays specific: no generic "I build…" or "I'm passionate…" statements (spec content rules), and team projects still name co-developers and what they built.
- [x] Word budgets, enforced by the content rules so the build fails when one is exceeded:
  - Card problem: 20 words or fewer.
  - Card role: 25 words or fewer.
  - Card result: 25 words or fewer.
  - Each Case Study section (what it does, why it matters, what I built): 60 words or fewer.
  - Excerpt explanation: 80 words or fewer.
  - Each limitation: 20 words or fewer.
- [x] Shortening adds or changes no Claim. Approved wording is kept exactly: the landing copy, "15,000+ users with saved schedules (source: production database)", the Pi wording "designed and containerized for a Raspberry Pi 4; hardware deployment in progress", and "AI-driven". Each excerpt's tradeoff and every listed limitation survive, only shorter.
- [x] Code excerpts and Evidence links are unchanged. The NEAT Dino lesson is approved, so its "[Needs: …]" placeholder is removed and the lesson becomes plain copy, shortened to the card result limit.
- [x] The build-output tests assert the new section heading and that "Camden" appears only inside the full name "Camden Mann". Lint, build and tests pass.

## Comments

**2026-11-01 (grilling):** Decisions:
- "Camden" may appear only inside the full name "Camden Mann": the landing heading, the header, the footer, page titles and metadata. It never appears as a subject in a sentence.
- A word is anything separated by whitespace ("15,000+" is one word). A pending value counts its draft, or zero words if it has no draft.
- The Factory Edge card keeps the approved Pi sentence and compresses the replay-safety claim around it.
- Constryke: "built in 32 hours at IrvineHacks 2026" moves from the card problem to the card role. The role lists the fraud checks, IC3-weighted risk scoring and 39 scenario tests, and keeps "Sawyer Valin and Seth built most of the frontend and the Chrome extension". PDF parsing and the behavioral-context layer stay in "What I built".
- CalPoly: the card and "Why it matters" both use the exact string "15,000+ users with saved schedules (source: production database)".
- I approved the NEAT Dino lesson, so its placeholder goes. The lesson is shortened to 25 words or fewer.
- The field is renamed `whatIBuilt`. `GLOSSARY.md` stays in the third person, and there is no ADR.
- Workflow: first draft all the shortened copy as a before/after table per project for my approval, then add the field rename, the word-limit rules and the tests. Nothing is committed until I've reviewed it.

**2026-11-01 (implementation):** The approved Constryke card role ("IrvineHacks 2026 team. I built the fraud checks and IC3-weighted risk scoring; Sawyer Valin and Seth built most of the frontend and the Chrome extension.") couldn't fit "32 hours" or "39 scenario tests" in 25 words, so I dropped both from the card. "39 scenario tests" stays in What I built. Code comments and test titles say "the site owner"; only visible copy is in the first person.

**2026-12-10 (superseded wording):** Two approved strings above no longer apply. The CalPolyScheduler metric is now "2,500+ users and 15,000+ visits in its first month (source: my site analytics)", and the Pi sentence is gone because the stack now runs on a Pi 4. Tickets 03–05 update the exact-wording tests. The word budgets still apply.
