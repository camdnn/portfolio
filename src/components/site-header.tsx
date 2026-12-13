import Link from "next/link";
import { hitArea, hoverUnderline } from "./link-styles";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { label: "Work", href: "/#work" },
  { label: "Other work", href: "/#other-work" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className={`${hitArea} text-sm font-bold tracking-[0.18em] uppercase ${hoverUnderline}`}>
          CM
        </Link>
        <div className="flex items-center gap-4 sm:gap-8">
          <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-8">
            {NAV.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                // 8px sideways, not 12px, so links 16px apart on a phone don't overlap.
                className={`relative before:absolute before:-inset-x-2 before:-inset-y-3 text-sm font-medium text-muted transition-colors duration-200 hover:text-fg focus-visible:text-fg ${hoverUnderline}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
