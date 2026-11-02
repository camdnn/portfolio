import { PROFILE } from "./profile";
import { checkSelectedWork, needs, type Text } from "./content-rules";

export type Project = {
  title: string;
  /** The real problem, in one sentence. */
  problem: Text;
  /** What Camden personally built, naming co-developers on team projects. */
  role: Text;
  /** Technologies used in this project. */
  tech: string[];
  /** An honest result, tradeoff or lesson. */
  result: Text;
  /** The most relevant GitHub repository, branch or directory, or "private". */
  viewSource: string;
  liveUrl?: string;
  /** Camden's commits, for team repositories where `main` doesn't show them. */
  commitsUrl?: string;
};

// Every Claim traces to the repository, Camden's resume or Camden's answers
// (spec, Selected Work and Q17–Q27). Approved order (Q23).
export const SELECTED_WORK: Project[] = [
  {
    title: "Factory Edge Gateway",
    problem:
      "Factory machines from different vendors each speak their own protocol, often over networks that drop, so knowing whether a machine is running means handling all of them without losing data.",
    role: "Solo project. Built the Go edge agent that reads real machines over MTConnect, the Kafka pipeline, the SQLite consumer and status board, and a CNC simulator.",
    tech: ["Go", "Apache Kafka", "SQLite", "MTConnect", "Docker", "Tailscale"],
    result:
      "Offsets are committed only after the SQLite write and rows are keyed by sequence number, so a crash replays records that are then ignored, and a replay test proves it. Designed and containerized for a Raspberry Pi 4; hardware deployment in progress.",
    viewSource: "https://github.com/camdnn/factory-edge-gateway",
  },
  {
    title: "CalPoly Scheduler",
    problem:
      "Cal Poly students piece together a schedule by checking course sections, time conflicts and professor ratings on separate sites.",
    role: "Solo project. Built the Scrapy scrapers for course offerings and professor ratings, the PostgreSQL schema, the Express API with a backtracking conflict-free schedule generator, and the React frontend.",
    tech: ["Python", "Scrapy", "PostgreSQL", "Express", "React", "TypeScript", "Cloudflare"],
    result:
      "15,000+ users with saved schedules (production database). Tradeoff: the generator stops after 100 conflict-free combinations to stay fast, so it can miss the best-rated schedule.",
    viewSource: "https://github.com/camdnn/CalPolySchedule",
    liveUrl: "https://www.calpolyscheduler.com/",
  },
  {
    title: "Distributed Kafka Taskflow",
    problem:
      "Turning a live feed of aircraft positions (ADS-B) into air-traffic alerts needs a task queue that retries failures and sets aside tasks that keep failing, instead of losing them.",
    role: "Built the queue, worker, retry and dead-letter core: Kafka producer and consumer wrappers, the task model, the worker and the retry handler with exponential backoff. Roan Morgan built the ADS-B producer and the live dashboard.",
    tech: ["Go", "Apache Kafka", "Docker Compose"],
    result:
      "Tradeoff: duplicate detection lives in each worker's memory, so it doesn't survive a restart, and a restarted worker can process a task twice.",
    viewSource: "https://github.com/camdnn/distributed-kafka-taskflow",
  },
  {
    title: "Constryke",
    problem:
      "Real estate wire-fraud emails swap in an attacker's bank details at the last minute; Constryke is an AI-driven detector for them, built in 32 hours at IrvineHacks 2026.",
    role: "Built the fraud checks (ABA routing checksum, lookalike-domain detection), the risk scoring weighted with FBI IC3 data, PDF wire parsing, the email behavioral-context layer and 39 scenario tests. Sawyer Valin and Seth built most of the Next.js frontend and the Chrome extension.",
    tech: ["Python", "Gemini API", "Next.js", "TypeScript", "Chrome extension"],
    result:
      "Lesson: with no evaluation set, the risk weights come from FBI IC3 statistics rather than measured accuracy, and the trusted-domain list is fixed.",
    // Camden's work isn't attributed on `main` (copied, not merged), so link the branch (Q20).
    viewSource: "https://github.com/sawyervalin/irvinehacks2026/tree/pdf-text-parsing",
    commitsUrl: "https://github.com/sawyervalin/irvinehacks2026/commits/pdf-text-parsing/?author=camdnn",
  },
  {
    title: "NEAT Dino",
    problem: "Teach an agent to play the Chrome Dino game with no labeled training data.",
    role: "A fork of Roan Morgan's dinogameevo. Wrote the NEAT training loop, the game and the sprites.",
    tech: ["Python", "Pygame", "NEAT"],
    // Q21: a lesson, not a metric, and only once Camden approves the wording.
    result: needs(
      "Camden's approval of the lesson",
      "Lesson: evolving the network's structure and weights from a fitness score alone needs no labeled data, but makes the fitness function the main thing to get right.",
    ),
    // The repository is private (Q24); link it once it's public.
    viewSource: "private",
  },
];

checkSelectedWork(SELECTED_WORK, PROFILE.github, { strict: Boolean(process.env.STRICT_CONTENT) });
