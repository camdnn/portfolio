"use client";
import { useState } from "react";
import { Mail, ExternalLink, ArrowUpRight } from "lucide-react";
import { AiOutlineGithub } from "react-icons/ai";
import { GrDocumentText } from "react-icons/gr";
import { FaLinkedin } from "react-icons/fa";
import { PROFILE } from "@/content/profile";

// ── Data ─────────────────────────────────────────────────────────────────────

const SKILLS: Record<string, string[]> = {
  Languages: ["C++", "Python", "Java", "JavaScript", "TypeScript"],
  Frontend: ["React", "HTML", "CSS", "Tailwind"],
  Backend: ["Node.js", "Express", "PostgreSQL", "MongoDB"],
  Tools: ["ROS2", "Gazebo", "MoveIt", "Git"],
};

const PROJECTS = [
  {
    title: "Neuroevolution with NEAT: Solving the Chrome Dino Game",
    blurb:
      "Built an AI agent to autonomously play the Chrome Dino Game using Neuroevolution of Augmenting Topologies (NEAT). The model evolves neural network structures and weights over generations, learning optimal jump and timing strategies without supervised data. Achieved consistent high scores through emergent behavior and fitness-based selection.",
    tech: ["Python", "PyGame", "Neat"],
    imageSrc: "/images/mlgame.png",
    codeUrl: "https://github.com/roanmorgan53/dinogameevo/tree/neat",
    inProgress: false,
  },
  {
    title: "CalPoly Scheduler",
    blurb:
      "Full-stack course scheduling tool actively used by Cal Poly students. Built a Scrapy web scraper to pull live course data, professor ratings, and seat availability into PostgreSQL. Implements conflict-free schedule generation with time constraint and preference filters.",
    tech: ["React", "Python", "Scrapy", "PostgreSQL", "Node.js"],
    imageSrc: "/images/calpolyscheduler.png",
    liveUrl: "https://www.calpolyscheduler.com/",
    codeUrl: "https://github.com/camdnn/CalPolySchedule",
    inProgress: false,
  },
  {
    title: "Constryke - Irvine Hacks 2026",
    blurb:
      "Built in under 32 hours, Constryke is an AI-driven fraud detection system designed to prevent real estate wire transfer scams. The platform parses escrow documents and email communications, extracts structured transaction data, and analyzes email metadata to detect Business Email Compromise patterns such as last-minute instruction changes, pressure language, routing mismatches, and domain impersonation.",
    tech: ["React", "Python", "Next.js"],
    videoSrc: "/videos/constryke.mp4",
    thumbnail: "/images/constryke.png",
    liveUrl: "",
    codeUrl: "https://github.com/sawyervalin/irvinehacks2026",
    inProgress: false,
  },
  {
    title: "Online Ordering Platform",
    blurb:
      "Full-stack restaurant ordering platform with user auth, cart, and Stripe checkout. Express + PostgreSQL REST API handles menu, pricing, and inventory. Currently architecting a real-time sync layer to pull live data from POS systems.",
    tech: ["React", "Node.js", "Express", "PostgreSQL", "Stripe", "Tailwind"],
    videoSrc: "/videos/PretzlDemo.mp4",
    thumbnail: "/images/PretzlDemo-poster.jpg",
    codeUrl: "#",
    inProgress: true,
  },
  {
    title: "AI Algebra Tutor",
    blurb:
      "Led a team building an AI-powered algebra tutoring platform. Architected the full-stack system (Express + MongoDB Atlas) and integrated an LLM-backed chatbot that delivers real-time hints and step-by-step error explanations.",
    tech: ["JavaScript", "Express", "MongoDB", "HTML", "CSS"],
    videoSrc: "/videos/MuchoMathDemo.mp4",
    thumbnail: "/images/MuchoMathDemo-poster.jpg",
    codeUrl: "#",
    inProgress: false,
  },
  {
    title: "Lower Limb Exoskeleton (LLEAP)",
    blurb:
      "Building simulation infrastructure for a student-designed lower-limb exoskeleton to aid individuals with mobility challenges. Modeling joint kinematics and validating motor control algorithms in ROS2/Gazebo before hardware deployment.",
    tech: ["ROS2", "Gazebo", "MoveIt", "Python", "rviz"],
    imageSrc: "/images/ProjectLLEAP.png",
    codeUrl: null,
    inProgress: true,
  },
];

// ── Page ──────────────────────────────────────────────────────────────────────

const eyebrow = "text-[11px] tracking-[0.22em] uppercase font-semibold mb-3 text-muted";
const heading = "text-4xl md:text-5xl font-bold tracking-tight";

export default function Page() {
  const [showPopup, setShowPopup] = useState(false);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pt-28 pb-24 space-y-8">
        <h1 className="text-[clamp(3rem,10vw,7rem)] font-bold tracking-tight leading-[0.95]">
          {PROFILE.name}
        </h1>

        <div className="max-w-lg space-y-3 pt-2">
          <p className="text-base font-semibold">{PROFILE.tagline}</p>
          <p className="text-sm leading-[1.75] text-muted">{PROFILE.bio}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="#projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-fg text-bg transition-opacity duration-200 hover:opacity-90 focus-visible:opacity-90"
          >
            View Work
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-line text-muted transition-colors duration-200 hover:text-fg focus-visible:text-fg"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Get in touch
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          {[
            { href: PROFILE.github, icon: <AiOutlineGithub className="h-[18px] w-[18px]" />, label: "GitHub" },
            { href: PROFILE.linkedin, icon: <FaLinkedin className="h-[18px] w-[18px]" />, label: "LinkedIn" },
            { href: PROFILE.resume, icon: <GrDocumentText className="h-[18px] w-[18px]" />, label: "Resume" },
          ].map(({ href, icon, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:underline underline-offset-4"
            >
              <span aria-hidden="true">{icon}</span>
              {label}
            </a>
          ))}
        </div>
      </section>

      {/* ── Projects ─────────────────────────────────────────────────────── */}
      <section id="projects" className="py-28 border-t border-line scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-end justify-between mb-16">
            <div>
              <p className={eyebrow}>Selected Work</p>
              <h2 className={heading}>Projects</h2>
            </div>
            <span className="text-sm font-medium tabular-nums hidden sm:block text-muted">
              {PROJECTS.length} projects
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.title} project={project} setShowPopup={setShowPopup} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Skills ───────────────────────────────────────────────────────── */}
      <section id="skills" className="py-28 border-t border-line scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-16">
            <p className={eyebrow}>Capabilities</p>
            <h2 className={heading}>Skills</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10">
            {Object.entries(SKILLS).map(([category, skills]) => (
              <div key={category}>
                <h3 className="text-[10px] tracking-[0.2em] uppercase font-bold mb-5 text-muted">
                  {category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span key={skill} className="text-sm px-3.5 py-1.5 rounded-lg font-medium bg-chip text-muted">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ──────────────────────────────────────────────────────── */}
      <section id="contact" className="py-28 border-t border-line scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl">
          <p className={eyebrow}>Get in touch</p>
          <h2 className={`${heading} mb-6 leading-[1.1]`}>
            Let&apos;s build
            <br />
            something great.
          </h2>
          <p className="text-sm leading-[1.75] mb-10 max-w-md text-muted">
            I&apos;m open to internships, freelance projects, and interesting
            collaborations. Drop me a line anytime.
          </p>
          <a
            href={`mailto:${PROFILE.email}`}
            className="group inline-flex items-center gap-2.5 text-accent"
          >
            <span className="text-xl md:text-2xl font-semibold break-all group-hover:underline group-focus-visible:underline underline-offset-4">
              {PROFILE.email}
            </span>
            <ArrowUpRight
              className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
          </div>
        </div>
      </section>

      {/* ── Private Repo Modal ────────────────────────────────────────────── */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowPopup(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="private-repo-title"
            className="relative max-w-md w-full p-8 rounded-2xl shadow-2xl bg-surface border border-line"
          >
            <h3 id="private-repo-title" className="text-xl font-semibold mb-2">
              Private Repository
            </h3>
            <p className="mb-7 text-sm leading-relaxed text-muted">
              This repo is private. Feel free to message me for a link!
            </p>
            <button
              onClick={() => setShowPopup(false)}
              autoFocus
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold bg-fg text-bg transition-opacity duration-200 hover:opacity-90 focus-visible:opacity-90"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ── ProjectCard ───────────────────────────────────────────────────────────────

type ProjectType = {
  title: string;
  blurb: string;
  tech: string[];
  videoSrc?: string;
  imageSrc?: string;
  thumbnail?: string;
  codeUrl?: string | null;
  liveUrl?: string;
  inProgress?: boolean;
};

const inProgressBadge = "text-xs px-2.5 py-1 rounded-full font-semibold bg-chip text-fg";

function ProjectCard({
  project,
  setShowPopup,
}: {
  project: ProjectType;
  setShowPopup: (v: boolean) => void;
}) {
  return (
    <article className="flex flex-col rounded-2xl overflow-hidden bg-surface border border-line transition-colors duration-300 hover:border-muted/40 focus-within:border-muted/40">
      {/* Media */}
      {(project.videoSrc || project.imageSrc) && (
        <div className="relative aspect-video overflow-hidden bg-chip">
          {project.videoSrc ? (
            <video
              className="h-full w-full object-cover"
              src={project.videoSrc}
              poster={project.thumbnail}
              controls
              preload="metadata"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- next/image migration is ticket 06
            <img className="h-full w-full object-cover" src={project.imageSrc} alt={project.title} />
          )}
          {project.inProgress && (
            <span className={`absolute top-3 right-3 shadow ${inProgressBadge}`}>In Progress</span>
          )}
        </div>
      )}

      {/* Body */}
      <div className="flex flex-col flex-1 p-6 gap-4">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold">{project.title}</h3>
          {!project.videoSrc && !project.imageSrc && project.inProgress && (
            <span className={inProgressBadge}>In Progress</span>
          )}
        </div>

        <p className="text-sm leading-[1.75] flex-1 text-muted">{project.blurb}</p>

        <div className="flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span key={t} className="text-xs px-2.5 py-1 rounded-md font-medium bg-chip text-muted">
              {t}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-5 pt-3 border-t border-line">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:underline underline-offset-4"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Live Site
            </a>
          )}
          {project.codeUrl &&
            (project.codeUrl === "#" ? (
              <button
                onClick={() => setShowPopup(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:underline underline-offset-4 cursor-pointer"
              >
                <AiOutlineGithub className="h-4 w-4" aria-hidden="true" />
                View Code
              </button>
            ) : (
              <a
                href={project.codeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:underline underline-offset-4"
              >
                <AiOutlineGithub className="h-4 w-4" aria-hidden="true" />
                View Code
              </a>
            ))}
        </div>
      </div>
    </article>
  );
}
