import { FileText, Mail } from "lucide-react";
import { PROFILE } from "@/content/profile";
import { GithubMark, LinkedinMark } from "./brand-icons";
import { iconProps } from "./icon-props";
import { primaryLink, rowLink } from "./link-styles";
import { TextLink } from "./text-link";

/** Resume, GitHub, LinkedIn and Email, shared by the landing section and the footer. */
export const PROFILE_LINKS = [
  { href: PROFILE.resume, label: "Resume (PDF)", Icon: FileText, primary: true },
  { href: PROFILE.github, label: "GitHub", Icon: GithubMark, primary: false },
  { href: PROFILE.linkedin, label: "LinkedIn", Icon: LinkedinMark, primary: false },
  { href: `mailto:${PROFILE.email}`, label: "Email", Icon: Mail, primary: false },
];

/** The profile links with icons and visible text labels; the resume is the landing's primary action. */
export function ProfileLinks() {
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
      {PROFILE_LINKS.map(({ href, label, Icon, primary }) => (
        <li key={label}>
          <TextLink href={href} className={primary ? primaryLink : rowLink}>
            <Icon {...iconProps(primary ? "semibold" : "medium")} />
            {label}
          </TextLink>
        </li>
      ))}
    </ul>
  );
}
