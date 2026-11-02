import { checkSelectedWork, type Text } from "./content-rules";

export type Project = {
  /** URL segment for the Case Study page, `/work/<slug>`. */
  slug: string;
  title: string;
  /** The real problem, in one sentence. */
  problem: Text;
  /** What the site owner personally built, naming co-developers on team projects. */
  role: Text;
  /** Technologies used in this project. */
  tech: string[];
  /** An honest result, tradeoff or lesson. */
  result: Text;
  /** The most relevant GitHub repository, branch or directory, or "private". */
  viewSource: string;
  liveUrl?: string;
  /** The site owner's commits, for team repositories where `main` doesn't show them. */
  commitsUrl?: string;
  /** Marks a Flagship Project; the content rules require it to have a Case Study. */
  flagship?: true;
  /** Present only on Flagship Projects. */
  caseStudy?: CaseStudy;
  /** Shown on the Case Study page. */
  media?: Media;
};

/** A poster image, optionally fronting a demo video that loads only when the visitor clicks play. */
export type Media = {
  /** `width` and `height` are the image's intrinsic size in pixels. */
  poster: { src: string; width: number; height: number; alt: string };
  /** An H.264 MP4 (about 720p, faststart, no audio) under 4 MB. */
  video?: { src: string; durationSeconds: number };
};

/** A Flagship Project's Case Study. Every field is required; the content rules check none is empty. */
export type CaseStudy = {
  whatItDoes: Text;
  whyItMatters: Text;
  whatIBuilt: Text;
  /** One real code excerpt, verbatim from the commit its source URL pins. */
  excerpt: {
    code: string;
    language: string;
    /** GitHub blob URL at a full commit SHA, anchored `#L<start>-L<end>` to exactly these lines. */
    sourceUrl: string;
    explanation: Text;
  };
  evidence: { label: string; href: string }[];
  limitations: Text[];
};

// Every Claim traces to the repository, the site owner's resume or their answers
// (spec, Selected Work and Q17–Q27). Approved order (Q23).
export const SELECTED_WORK: Project[] = [
  {
    slug: "factory-edge-gateway",
    title: "Factory Edge Gateway",
    problem:
      "Machines from different vendors speak different protocols over flaky networks; knowing which are running means reading all without losing data.",
    role: "Solo project. I built the Go edge agent reading real machines over MTConnect, Kafka pipeline, SQLite consumer and status board, and a CNC simulator.",
    tech: ["Go", "Apache Kafka", "SQLite", "MTConnect", "Docker", "Tailscale"],
    result:
      "A crash replays records that are then ignored; a replay test proves it. Designed and containerized for a Raspberry Pi 4; hardware deployment in progress.",
    viewSource: "https://github.com/camdnn/factory-edge-gateway",
    flagship: true,
    caseStudy: {
      whatItDoes:
        "A Go edge agent polls an MTConnect agent for every machine observation and writes each to Kafka, keyed by machine so each machine's events stay in order. A laptop consumer reads them over Tailscale, stores them in SQLite and serves a live status board: execution state, spindle speed, part count and alarms.",
      whyItMatters:
        "Factory machines from different vendors each speak their own protocol, often over networks that drop. Answering \"is this machine running?\" means handling all of them without losing or double-counting observations, and showing when some were lost for good, which only the edge can see.",
      whatIBuilt:
        "I built all of it, solo: the MTConnect client that resumes by sequence number and reports gaps, the edge agent and its Kafka producer, the SQLite consumer and status board, a CNC simulator for offline development, and the Pi's Docker Compose deployment.",
      excerpt: {
        // Verbatim from the pinned commit; the content rules check the line count matches the anchor.
        code: `		inserted, err := store.Insert(obs)
		for _, g := range gaps {
			if err == nil {
				err = store.InsertGap(g)
			}
		}
		if err != nil {
			// exit without committing: on restart Kafka redelivers from the last committed offset
			log.Fatalf("store: %v", err)
		}
		records := fetches.Records()
		if err := kc.CommitRecords(ctx, records...); err != nil {
			log.Printf("commit: %v (records will be redelivered and ignored as duplicates)", err)
		}`,
        language: "go",
        sourceUrl: "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/cmd/consumer/main.go#L151-L164",
        explanation:
          "Each Kafka batch is written to SQLite first (observations in one transaction, then gap events), and only then are offsets committed. If the write fails, the consumer exits without committing, so Kafka redelivers the batch. A crash between write and commit replays the same records, and INSERT OR IGNORE drops them: observations are keyed by (instance_id, sequence), gaps by (instance_id, from_sequence). A replay is harmless, so a failed commit is only logged. The replay test checks this effectively-once delivery.",
      },
      evidence: [
        { label: "README: architecture and how data isn't lost", href: "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/README.md" },
        { label: "ADR 0001: the edge reports gaps on their own topic", href: "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/docs/adr/0001-edge-reports-gaps.md" },
        { label: "Replay test: a redelivered batch adds no rows", href: "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/cmd/consumer/store_test.go#L115-L148" },
        { label: "Client edge-case test: agent restarts, ring-buffer overruns, sequences going backwards", href: "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/internal/mtconnect/client_test.go#L37-L84" },
        { label: "Pi deployment config: Dockerfile and Docker Compose", href: "https://github.com/camdnn/factory-edge-gateway/tree/5799909aa78c28cbb9379dc49b9e0f166611d1d0/deploy/pi" },
        { label: "Commit history", href: "https://github.com/camdnn/factory-edge-gateway/commits/main" },
      ],
      limitations: [
        "Not yet running on real hardware: designed and containerized for a Raspberry Pi 4; hardware deployment in progress.",
        "No CI: the tests run locally with go test.",
        "A single Kafka broker (single-node KRaft), so Kafka on the Pi has no replication.",
        "No Kafka integration test: the replay test exercises the SQLite store, not a real broker.",
      ],
    },
  },
  {
    slug: "calpoly-scheduler",
    title: "CalPoly Scheduler",
    problem:
      "Cal Poly students piece together a schedule by checking course sections, time conflicts and professor ratings on separate sites.",
    role: "Solo project. I built the Scrapy scrapers for courses and professor ratings, PostgreSQL schema, Express API with a backtracking conflict-free schedule generator, and React frontend.",
    tech: ["Python", "Scrapy", "PostgreSQL", "Express", "React", "TypeScript", "Cloudflare"],
    result:
      "15,000+ users with saved schedules (source: production database). Tradeoff: the generator stops at 100 schedules to stay fast, so it can miss the best-rated one.",
    viewSource: "https://github.com/camdnn/CalPolySchedule",
    liveUrl: "https://www.calpolyscheduler.com/",
    flagship: true,
    media: {
      poster: {
        src: "/images/calpolyscheduler.png",
        width: 1440,
        height: 920,
        alt: "The scheduler, branded Mustang Scheduler in this capture, with CSC 307, CSC 321 and CSC 453 selected and their sections locked: one generated schedule lists each section with its professor's rating, a 3.68 average, and a weekly calendar of the class times.",
      },
    },
    caseStudy: {
      whatItDoes:
        "Students pick a term and courses, set filters (minimum professor rating, open seats, days, blocked times) and lock sections. The site generates conflict-free schedules ranked by professor rating, on a weekly calendar. Scrapy spiders load course offerings and Polyratings ratings into PostgreSQL; an Express API joins them and generates schedules; a React frontend on Cloudflare Pages calls it.",
      whyItMatters:
        "Cal Poly students check course sections, time conflicts and professor ratings on separate sites. CalPoly Scheduler puts them in one place and checks conflicts for them. It has 15,000+ users with saved schedules (source: production database).",
      whatIBuilt:
        "I built all of it, solo: the Scrapy spiders for course offerings and professor ratings, the PostgreSQL schema, the Express API and its backtracking schedule generator, and the React frontend.",
      excerpt: {
        // Verbatim from the pinned commit (the backtick is escaped); the content rules check the line count matches the anchor.
        code: `// Two sections conflict when they share a day AND their times overlap
function sectionsConflict(a, b) {
  if (!a.days || !b.days || !a.start_time || !b.start_time || !a.end_time || !b.end_time) return false;
  const aDays = new Set(a.days.split(""));
  if (!b.days.split("").some((d) => aDays.has(d))) return false;
  return a.start_time < b.end_time && b.start_time < a.end_time;
}

// Backtracking combination builder — stops at \`limit\` results
function buildSchedules(groups, idx, current, results, limit) {
  // Guardrail: prevents combinatorial explosion from large course sets.
  if (results.length >= limit) return;
  // Base case: one choice picked from each group => complete schedule.
  if (idx === groups.length) { results.push([...current]); return; }
  for (const section of groups[idx]) {
    // Add this candidate only if it doesn't overlap existing picks.
    if (!current.some((s) => sectionsConflict(s, section))) {
      current.push(section);
      buildSchedules(groups, idx + 1, current, results, limit);
      current.pop();
      if (results.length >= limit) return;
    }
  }
}`,
        language: "javascript",
        sourceUrl: "https://github.com/camdnn/CalPolySchedule/blob/6f319e92d02c7740d411dc71b9392c5771384224/CalPolySchedule/EasyApps/backend/routes/schedule.js#L131-L154",
        explanation:
          "The API groups candidate sections by course component (each lecture, lab or activity is one group) and starts from the student's locked sections. buildSchedules walks the groups depth-first, adding a section only if it doesn't clash, so conflicts are pruned early. It stops at 100 schedules to keep responses predictable, ranks them by average professor rating and returns the top 15. The tradeoff: it keeps the first 100 found, not the best, so it can miss the best-rated schedule.",
      },
      evidence: [
        { label: "The live site", href: "https://www.calpolyscheduler.com/" },
        { label: "CI workflow: frontend lint and build, backend syntax check", href: "https://github.com/camdnn/CalPolySchedule/blob/6f319e92d02c7740d411dc71b9392c5771384224/.github/workflows/ci.yml" },
        { label: "Database schema: terms, course offerings and professor ratings", href: "https://github.com/camdnn/CalPolySchedule/blob/6f319e92d02c7740d411dc71b9392c5771384224/CalPolySchedule/EasyApps/database/setup.sql" },
        { label: "Scrapers: the course offerings and Polyratings spiders", href: "https://github.com/camdnn/CalPolySchedule/tree/6f319e92d02c7740d411dc71b9392c5771384224/CalPolySchedule/EasyApps/scrapers/scrapers/spiders" },
        { label: "Commit history", href: "https://github.com/camdnn/CalPolySchedule/commits/main" },
      ],
      limitations: [
        "No automated tests: CI lints and builds the frontend and only syntax-checks the backend.",
        "Professors are matched to ratings by a substring match on last name, so a professor can get another professor's rating.",
        "The daily scrape is not currently scheduled: its workflow sits in a nested .github directory that GitHub doesn't run.",
      ],
    },
  },
  {
    slug: "distributed-kafka-taskflow",
    title: "Distributed Kafka Taskflow",
    problem:
      "Air-traffic alerts from ADS-B aircraft data need a queue that retries failures and parks repeat failures instead of losing them.",
    role: "I built the queue core: Kafka wrappers, task model, worker, exponential-backoff retries and dead-letter handling. Roan Morgan built the ADS-B producer and live dashboard.",
    tech: ["Go", "Apache Kafka", "Docker Compose"],
    result:
      "Tradeoff: duplicate detection lives in each worker's memory, so it doesn't survive a restart, and a restarted worker can process a task twice.",
    viewSource: "https://github.com/camdnn/distributed-kafka-taskflow",
  },
  {
    slug: "constryke",
    title: "Constryke",
    problem:
      "Real estate wire-fraud emails swap in an attacker's bank details last-minute. Constryke is an AI-driven detector for them.",
    role: "IrvineHacks 2026 team. I built the fraud checks and IC3-weighted risk scoring; Sawyer Valin and Seth built most of the frontend and the Chrome extension.",
    tech: ["Python", "Gemini API", "Next.js", "TypeScript", "Chrome extension"],
    result:
      "Lesson: with no evaluation set, the risk weights come from FBI IC3 statistics rather than measured accuracy, and the trusted-domain list is fixed.",
    // The site owner's work isn't attributed on `main` (copied, not merged), so link the branch (Q20).
    viewSource: "https://github.com/sawyervalin/irvinehacks2026/tree/pdf-text-parsing",
    commitsUrl: "https://github.com/sawyervalin/irvinehacks2026/commits/pdf-text-parsing/?author=camdnn",
    flagship: true,
    media: {
      poster: {
        src: "/images/constryke.png",
        width: 1440,
        height: 855,
        alt: "Constryke's landing page: the headline \"Protect your Future. Scan before you wire.\" beside a 3D house inside a wireframe shield, with Secure My Closing and Install Extension buttons.",
      },
      video: { src: "/videos/constryke.mp4", durationSeconds: 91 },
    },
    caseStudy: {
      whatItDoes:
        "Constryke checks wire instructions for fraud from a pasted email, a wire PDF or Gmail via the Chrome extension. Gemini extracts wire details, sender and wording; deterministic checks score them: the ABA checksum, lookalike, newly registered or mail-less sender domains, and pressure phrases (\"do not call to verify\"). Output: a risk tier, the rules that fired and next steps.",
      whyItMatters:
        "In real estate wire fraud, an attacker sends the buyer last-minute wire instructions with their own bank details, often from a lookalike of the title company's domain. Deterministic checks of the routing number and sender domain catch the most common forms without trusting a language model's judgment.",
      whatIBuilt:
        "I built the detection backend: fraud checks (ABA routing checksum, lookalike-domain detection, domain age, MX and email authentication), risk scoring weighted from FBI IC3 data, the PDF wire parser with Gemini extraction, the behavioral-context layer fusing email and wire signals, and 39 scenario tests. Sawyer Valin and Seth built most of the Next.js frontend and the Chrome extension.",
      excerpt: {
        // Verbatim from the pinned commit (the backslash is escaped); the content rules check the line count matches the anchor.
        code: `def aba_checksum_valid(routing: str) -> bool:
    """Return True if routing number passes the ABA mod-10 checksum."""
    digits = re.sub(r"\\D", "", routing)
    if len(digits) != 9:
        return False
    d = [int(c) for c in digits]
    return (3*(d[0]+d[3]+d[6]) + 7*(d[1]+d[4]+d[7]) + (d[2]+d[5]+d[8])) % 10 == 0


def is_lookalike_domain(domain: str) -> bool:
    """Return True if domain looks like a typosquat of a known legit domain."""
    base = domain.lower().split(".")[0]
    for legit in KNOWN_LEGIT_DOMAINS:
        if domain.lower() == legit:
            return False  # exact match — not a lookalike
        if SequenceMatcher(None, base, legit.split(".")[0]).ratio() > 0.8:
            return True
    return False`,
        language: "python",
        sourceUrl: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/risk_scoring.py#L76-L93",
        explanation:
          "Both checks run before model output is trusted. Every real US routing number passes a checksum: weight its digits 3, 7, 1 repeating, and the sum is a multiple of 10; failing means mistyped or made up. The lookalike check scores the name before the first dot against each trusted domain and flags anything above 0.8 that isn't an exact match. The tradeoff: it only sees the first label, so firstam-title.com (about 0.70) is missed, as the scenario tests document.",
      },
      evidence: [
        { label: "Scenario tests: the checksum, lookalike domains and end-to-end detection", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/tests/test_detection_scenarios.py" },
        { label: "Risk weights, most with a one-line reason", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/wire_pdf_parser.py#L404-L418" },
        { label: "Domain checks: age, lookalike, MX, SPF and DMARC, Safe Browsing", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/domain_verification.py" },
        { label: "Behavioral context: email signals fused with the wire analysis", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/email_wire_fusion.py" },
        { label: "On main: the scoring, domain and PDF parsing files copied into backend/venv2/more", href: "https://github.com/sawyervalin/irvinehacks2026/tree/28752a334645be374ade5e91c1cba680b2e2dedf/backend/venv2/more" },
      ],
      limitations: [
        "My branches were copied into main rather than merged, so main credits a teammate; View Source links the branch instead.",
        "No evaluation set: risk weights come from FBI IC3 statistics, not measured accuracy on real fraud and wire instructions.",
        "The trusted-domain list is fixed, so a lookalike of a company that isn't on it goes unflagged.",
        "The lookalike check compares only the name before the first dot, so a hyphenated squat such as firstam-title.com is missed.",
      ],
    },
  },
  {
    slug: "neat-dino",
    title: "NEAT Dino",
    problem: "Teach an agent to play the Chrome Dino game with no labeled training data.",
    role: "A fork of Roan Morgan's dinogameevo. I wrote the NEAT training loop, the game and the sprites.",
    tech: ["Python", "Pygame", "NEAT"],
    // Q21: a lesson, not a metric; wording approved (ticket 09).
    result:
      "Lesson: evolving structure and weights from a fitness score alone needs no labeled data, but makes the fitness function the main thing to get right.",
    // The repository is private (Q24); link it once it's public.
    viewSource: "private",
  },
];

checkSelectedWork(SELECTED_WORK, { strict: Boolean(process.env.STRICT_CONTENT) });
