import Link from "next/link";
import { hoverUnderline } from "./link-styles";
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
        <Link href="/" className={`text-sm font-bold tracking-[0.18em] uppercase ${hoverUnderline}`}>
          CM
        </Link>
        <div className="flex items-center gap-4 sm:gap-8">
          <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-8">
            {NAV.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className={`text-sm font-medium text-muted transition-colors duration-200 hover:text-fg focus-visible:text-fg ${hoverUnderline}`}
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
