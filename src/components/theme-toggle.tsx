"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { iconProps } from "./icon-props";
import { fade } from "./link-styles";
import { pressScale, quick } from "./motion";
import { THEME_STORAGE_KEY } from "./theme";

function isDarkTheme() {
  const root = document.documentElement;
  return root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function setTheme(next: "light" | "dark") {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage unavailable (private mode, blocked): the choice lasts this page view.
  }
}

/**
 * A toggle button for the dark theme. Until the theme is known on the client, CSS
 * chooses the icon, so server and client render identical markup and nothing moves
 * on first paint; `aria-pressed` is filled in then too. After that one icon swaps for
 * the other: the old one fades out with a blur as the new one settles in, and the
 * button gives a little under a press (docs/animation-rules.md).
 * It looks 32px square; its hit area extends 8px each way to 48px.
 */
export function ThemeToggle() {
  const [dark, setDark] = useState<boolean>();
  // MotionConfig only drops transforms for reduced motion; drop the blur too, leaving a plain fade.
  const blur = useReducedMotion() ? "blur(0px)" : "blur(4px)";

  useEffect(() => setDark(isDarkTheme()), []);

  function toggle() {
    const next = !isDarkTheme();
    setTheme(next ? "dark" : "light");
    setDark(next);
  }

  return (
    <m.button
      type="button"
      onClick={toggle}
      aria-label="Dark theme"
      aria-pressed={dark}
      whileTap={{ scale: pressScale }}
      transition={quick}
      className={`relative before:absolute before:-inset-2 p-2 rounded-lg text-muted ${fade} hover:text-fg focus-visible:text-fg hover:bg-chip focus-visible:bg-chip`}
    >
      {dark === undefined ? (
        <>
          <Sun {...iconProps("medium", "hidden dark:block")} />
          <Moon {...iconProps("medium", "dark:hidden")} />
        </>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={dark ? "sun" : "moon"}
            className="block"
            initial={{ opacity: 0, scale: 0.95, filter: "blur(0px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: blur }}
            transition={quick}
          >
            {dark ? <Sun {...iconProps("medium")} /> : <Moon {...iconProps("medium")} />}
          </m.span>
        </AnimatePresence>
      )}
    </m.button>
  );
}
