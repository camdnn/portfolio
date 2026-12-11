import { PROFILE } from "@/content/profile";
import { OTHER_WORK, SELECTED_WORK } from "@/content/projects";
import { ProfileLinks } from "@/components/profile-links";
import { OtherWorkItem } from "@/components/other-work-item";
import { ProjectCard } from "@/components/project-card";

const heading = "text-4xl md:text-5xl font-bold tracking-tight";

export default function Page() {
  return (
    <>
      {/* ── Landing ──────────────────────────────────────────────────────── */}
      <section id="intro" aria-labelledby="intro-name" className="max-w-6xl mx-auto px-6 pt-24 pb-20 space-y-6">
        <h1 id="intro-name" className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight">
          {PROFILE.name}
        </h1>
        <div className="space-y-1.5">
          <p className="text-base md:text-lg font-semibold">{PROFILE.education}</p>
          <p className="text-base md:text-lg text-muted">{PROFILE.seeking}</p>
        </div>
        <ProfileLinks />
      </section>

      {/* ── Selected Work ────────────────────────────────────────────────── */}
      <section id="work" aria-labelledby="work-heading" className="py-20 border-t border-line scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 id="work-heading" className={`${heading} mb-12`}>
            Selected Work
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {SELECTED_WORK.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Other work ───────────────────────────────────────────────────── */}
      <section id="other-work" aria-labelledby="other-work-heading" className="py-20 border-t border-line scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 id="other-work-heading" className={`${heading} mb-12`}>
            Other work
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {OTHER_WORK.map((entry) => (
              <OtherWorkItem key={entry.title} entry={entry} />
            ))}
          </ul>
        </div>
      </section>

      {/* ── Contact ──────────────────────────────────────────────────────── */}
      <section id="contact" aria-labelledby="contact-heading" className="py-20 border-t border-line scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6 space-y-4">
          <h2 id="contact-heading" className={heading}>
            Contact
          </h2>
          <p>
            <a
              href={`mailto:${PROFILE.email}`}
              className="text-xl md:text-2xl font-semibold break-all text-accent hover:underline focus-visible:underline underline-offset-4"
            >
              {PROFILE.email}
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
