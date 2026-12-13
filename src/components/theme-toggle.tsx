"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { iconProps } from "./icon-props";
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
 * A toggle button for the dark theme. The icon is chosen by CSS, so server and
 * client render identical markup; `aria-pressed` is filled in once the theme
 * is known on the client. It looks 32px square; its hit area extends 8px each way to 48px.
 */
export function ThemeToggle() {
  const [dark, setDark] = useState<boolean>();

  useEffect(() => setDark(isDarkTheme()), []);

  function toggle() {
    const next = !isDarkTheme();
    setTheme(next ? "dark" : "light");
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Dark theme"
      aria-pressed={dark}
      className="relative before:absolute before:-inset-2 p-2 rounded-lg text-muted transition-colors duration-200 hover:text-fg focus-visible:text-fg hover:bg-chip focus-visible:bg-chip"
    >
      <Sun {...iconProps("medium", "hidden dark:block")} />
      <Moon {...iconProps("medium", "dark:hidden")} />
    </button>
  );
}
