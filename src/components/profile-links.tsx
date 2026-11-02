import { FileText, Mail } from "lucide-react";
import { PROFILE } from "@/content/profile";
import { GithubMark, LinkedinMark } from "./brand-icons";
import { TextLink } from "./text-link";

/** Resume, GitHub, LinkedIn and Email, shared by the landing section and the footer. */
export const PROFILE_LINKS = [
  { href: PROFILE.resume, label: "Resume (PDF)", Icon: FileText },
  { href: PROFILE.github, label: "GitHub", Icon: GithubMark },
  { href: PROFILE.linkedin, label: "LinkedIn", Icon: LinkedinMark },
  { href: `mailto:${PROFILE.email}`, label: "Email", Icon: Mail },
];

/** The profile links with icons and visible text labels. */
export function ProfileLinks() {
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
      {PROFILE_LINKS.map(({ href, label, Icon }) => (
        <li key={label}>
          <TextLink
            href={href}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:underline underline-offset-4"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </TextLink>
        </li>
      ))}
    </ul>
  );
}
