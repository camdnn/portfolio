import { checkSelectedWork, needs, type Text } from "./content-rules";

export type Project = {
  /** URL segment for the Case Study page, `/work/<slug>`. */
  slug: string;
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
  whatCamdenBuilt: Text;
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

// Every Claim traces to the repository, Camden's resume or Camden's answers
// (spec, Selected Work and Q17–Q27). Approved order (Q23).
export const SELECTED_WORK: Project[] = [
  {
    slug: "factory-edge-gateway",
    title: "Factory Edge Gateway",
    problem:
      "Factory machines from different vendors each speak their own protocol, often over networks that drop, so knowing whether a machine is running means handling all of them without losing data.",
    role: "Solo project. Built the Go edge agent that reads real machines over MTConnect, the Kafka pipeline, the SQLite consumer and status board, and a CNC simulator.",
    tech: ["Go", "Apache Kafka", "SQLite", "MTConnect", "Docker", "Tailscale"],
    result:
      "Offsets are committed only after the SQLite write and rows are keyed by sequence number, so a crash replays records that are then ignored, and a replay test proves it. Designed and containerized for a Raspberry Pi 4; hardware deployment in progress.",
    viewSource: "https://github.com/camdnn/factory-edge-gateway",
    flagship: true,
    caseStudy: {
      whatItDoes:
        "A Go edge agent polls an MTConnect agent for every machine observation and writes each one to Kafka, keyed by machine so each machine's events stay in order. A consumer on a laptop reads them over Tailscale, stores them in SQLite and serves a live status board with each machine's execution state, spindle speed, part count and alarms.",
      whyItMatters:
        "Factory machines from different vendors each speak their own protocol, often over networks that drop. Software that answers \"is this machine running?\" has to handle all of them without losing or double-counting observations, and has to show when some were lost for good, which only the edge can see.",
      whatCamdenBuilt:
        "All of it, solo: the MTConnect client that resumes by sequence number and reports gaps, the edge agent and its Kafka producer, the SQLite consumer and status board, a CNC simulator for offline development, and the Docker Compose deployment for the Pi.",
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
          "Each batch read from Kafka is written to SQLite first (its observations in one transaction, then any gap events), and only then are the Kafka offsets committed. If a write fails, the consumer exits without committing, so Kafka redelivers the batch on restart. If it crashes after the write but before the commit, the same records come back, and INSERT OR IGNORE drops them: observations are keyed by (instance_id, sequence), gaps by (instance_id, from_sequence). A replay is harmless, so a failed commit is only logged. The result is effectively-once delivery, and the replay test checks it.",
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
    role: "Solo project. Built the Scrapy scrapers for course offerings and professor ratings, the PostgreSQL schema, the Express API with a backtracking conflict-free schedule generator, and the React frontend.",
    tech: ["Python", "Scrapy", "PostgreSQL", "Express", "React", "TypeScript", "Cloudflare"],
    result:
      "15,000+ users with saved schedules (production database). Tradeoff: the generator stops after 100 conflict-free combinations to stay fast, so it can miss the best-rated schedule.",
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
        "Students pick a term and their courses, set filters such as a minimum professor rating, open seats only, days and blocked times, and lock any sections they want to keep. The site generates conflict-free schedules, ranked by professor rating, and shows each on a weekly calendar. Data flows scrape → PostgreSQL → Express → React: Scrapy spiders load Cal Poly's course offerings and Polyratings professor ratings into PostgreSQL, an Express API joins the two and generates the schedules, and a React frontend on Cloudflare Pages calls the API.",
      whyItMatters:
        "Cal Poly students piece together a schedule by checking course sections, time conflicts and professor ratings on separate sites. CalPoly Scheduler puts them in one place and does the conflict checking, and it has 15,000+ users with saved schedules (source: production database).",
      whatCamdenBuilt:
        "All of it, solo: the Scrapy spiders for course offerings and professor ratings, the PostgreSQL schema, the Express API and its backtracking schedule generator, and the React frontend.",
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
          "Before the search, the API groups the candidate sections by course component: each lecture, lab or activity of a course is one group, and a schedule picks one section from each. It seeds the schedule with the student's locked sections and skips their groups. buildSchedules then walks the groups depth-first and adds a section only if it doesn't clash with one already picked, so a conflicting branch is pruned as soon as it appears instead of after a full combination is built. It stops after 100 complete schedules to keep response times predictable. Those are ranked by average professor rating, and the top 15 are returned. The tradeoff: the search keeps the first 100 schedules it finds, not the 100 best, so the cap can miss the best-rated schedule.",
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
        "Professors are matched to their ratings by a substring match on last name, so a professor can be shown another professor's rating.",
        "The daily scrape is not currently scheduled: its workflow sits in a nested .github directory that GitHub doesn't run.",
      ],
    },
  },
  {
    slug: "distributed-kafka-taskflow",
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
    slug: "constryke",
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
        "Constryke checks real estate wire instructions for signs of fraud. A user pastes an email, uploads a wire-instruction PDF or sends a message from Gmail through the Chrome extension. Gemini extracts the wire details, the sender and the wording into structured fields. Deterministic checks then score them: the routing number's ABA checksum, lookalike, newly registered or mail-less sender domains, and pressure phrases such as \"do not call to verify\". The result is a risk tier, the rules that fired and recommended next steps.",
      whyItMatters:
        "In real estate wire fraud, an attacker sends the buyer convincing wire instructions at the last minute with their own bank details, often from a lookalike of the title company's domain. A deterministic check of the routing number and the sender's domain catches the most common forms without trusting a language model's judgment.",
      whatCamdenBuilt:
        "The detection backend on the pdf-text-parsing branch: the deterministic fraud checks (ABA routing checksum, lookalike-domain detection, domain age, MX and email authentication), the risk scoring with weights set from FBI IC3 business email compromise data, the PDF wire parser and its Gemini extraction, the email behavioral-context layer that fuses email and wire signals, and the 39 scenario tests. Sawyer Valin and Seth built most of the Next.js frontend and the Chrome extension.",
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
          "These two checks run before any model output is trusted. Every real US routing number satisfies a checksum: weight its nine digits 3, 7, 1, 3, 7, 1, 3, 7, 1, and the sum is a multiple of 10. A routing number that fails was mistyped or made up, and the check needs no network call. The lookalike check compares the name before the first dot with each trusted title company, lender and escrow domain, using difflib's similarity ratio, and flags anything above 0.8 that isn't an exact match, such as welsfargo.com or firstamm.com. The tradeoff: it only sees the first label, so firstam-title.com scores about 0.70 and is missed, a case the scenario tests document.",
      },
      evidence: [
        { label: "Scenario tests: the checksum, lookalike domains and end-to-end detection", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/tests/test_detection_scenarios.py" },
        { label: "Risk weights, most with a one-line reason", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/wire_pdf_parser.py#L404-L418" },
        { label: "Domain checks: age, lookalike, MX, SPF and DMARC, Safe Browsing", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/domain_verification.py" },
        { label: "Behavioral context: email signals fused with the wire analysis", href: "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/email_wire_fusion.py" },
        { label: "On main: the scoring, domain and PDF parsing files copied into backend/venv2/more", href: "https://github.com/sawyervalin/irvinehacks2026/tree/28752a334645be374ade5e91c1cba680b2e2dedf/backend/venv2/more" },
      ],
      limitations: [
        "Camden's branches were copied into main rather than merged, so main credits a teammate; View Source links the branch instead.",
        "No evaluation set: the risk weights come from FBI IC3 statistics, not measured accuracy on real fraud and real wire instructions.",
        "The trusted-domain list is fixed, so a lookalike of a company that isn't on it goes unflagged.",
        "The lookalike check compares only the name before the first dot, so a hyphenated squat such as firstam-title.com is missed.",
      ],
    },
  },
  {
    slug: "neat-dino",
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

checkSelectedWork(SELECTED_WORK, { strict: Boolean(process.env.STRICT_CONTENT) });
