import { PROFILE } from "@/content/profile";

const LINKS = [
  { href: PROFILE.github, label: "GitHub" },
  { href: PROFILE.linkedin, label: "LinkedIn" },
  { href: PROFILE.resume, label: "Resume" },
];

export function SiteFooter() {
  return (
    <footer className="py-8 border-t border-line text-muted">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <span>
          © {new Date().getFullYear()} {PROFILE.name}
        </span>
        <div className="flex items-center gap-6">
          {LINKS.map(({ href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-200 hover:text-accent focus-visible:text-accent"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
