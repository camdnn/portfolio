# 07: Other work list

**What to build:** After Selected Work, an "Other work" section lists one line each, in this order: LLEAP (ROS2/Gazebo/MoveIt/rviz simulation, Sep 2025 – present), The Codebase (founding member and project lead, 4 nonprofit websites, Aug 2024 – Sep 2025), Online Ordering Platform (auth, cart, checkout, Express and PostgreSQL REST API, Aug 2024 – present), and Algebra Learning Platform (project lead, Ollama and Wolfram Alpha chatbot, Express and MongoDB Atlas, Aug 2024 – Sep 2025). Wording comes from the resume. There are no source links. The two platforms offer on-demand demo videos.

**Blocked by:** 03, 06

**Status:** ready-for-agent

- [ ] Entries come from the content file. No Claims go beyond the resume.
- [ ] The two demos use the click-to-play component, and their videos are re-encoded to under 4 MB each.
- [ ] A nav link reaches the section.
- [ ] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 06):** Reuse `ClickToPlayVideo` for the Online Ordering Platform and Algebra Learning Platform demos: pass `poster`, `video: { src, durationSeconds }`, `title` and `sizes`. `tests/media.test.mjs` already asserts no `<video>` and no `autoplay` on every prerendered route; extend its size/faststart check to the re-encoded videos.

**2026-11-01 (from ticket 09):** Write the Other work lines in the first person and keep each one short. Ticket 09 adds word budgets to the content rules for Selected Work and Case Studies.
