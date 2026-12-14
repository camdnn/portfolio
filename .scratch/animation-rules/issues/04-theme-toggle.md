# 04: Theme toggle motion

**Blocked by:** 02

**Status:** ready-for-agent

- [x] Icon swap via `AnimatePresence mode="popLayout" initial={false}`: outgoing fades with a 4px blur, incoming enters from `scale(0.95)` and `opacity: 0`. CSS still picks the icon before the theme is known.
- [x] The button scales to 0.97 while pressed.
