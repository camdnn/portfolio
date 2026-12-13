import { PROFILE } from "@/content/profile";
import { hoverUnderline } from "./link-styles";
import { PROFILE_LINKS } from "./profile-links";
import { TextLink } from "./text-link";

export function SiteFooter() {
  return (
    <footer className="py-8 border-t border-line text-muted">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <span>
          © {new Date().getFullYear()} {PROFILE.name}
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {PROFILE_LINKS.map(({ href, label }) => (
            <TextLink
              key={label}
              href={href}
              className={`transition-colors duration-200 hover:text-fg focus-visible:text-fg ${hoverUnderline}`}
            >
              {label}
            </TextLink>
          ))}
        </div>
      </div>
    </footer>
  );
}
