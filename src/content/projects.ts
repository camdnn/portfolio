import { checkOtherWork, checkSelectedWork, type Text } from "./content-rules";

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

/** One line in the Other work list. No Case Study. */
export type OtherWork = {
  title: string;
  /** One short first-person line: what it is and what I did, naming co-developers. */
  line: Text;
  /** A public repository or directory, or "private" (shown as a label, never linked); omitted when there is no repository to show. */
  viewSource?: string;
  /** A demo shown beside the line; the video loads only when the visitor clicks play. */
  media?: Required<Media>;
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
// (spec, Selected Work, Q17–Q27 and the 2026-12-10 Revision). Exactly the three
// Flagship Projects, in the revised order.
export const SELECTED_WORK: Project[] = [
  {
    slug: "factory-edge-gateway",
    title: "Factory Edge Gateway",
    problem:
      "Knowing which factory machines are running means streaming every observation from the edge without losing any during outages.",
    role: "Solo project. I built the Go edge agent, Kafka pipeline, SQLite consumer and status board, streaming the MTConnect Institute's public Okuma and Mazak demo feed.",
    tech: ["Go", "Apache Kafka", "SQLite", "MTConnect", "Docker", "Tailscale"],
    result:
      "No data loss on outages: the edge saves its position only after Kafka confirms each write, and the consumer stores each record once.",
    viewSource: "https://github.com/camdnn/factory-edge-gateway",
    flagship: true,
    caseStudy: {
      whatItDoes:
        "A Go edge agent on a Raspberry Pi 4 streams the MTConnect Institute's public demo feed (a real Okuma lathe and Mazak mill) into Kafka, keyed by machine. A consumer on my laptop reads it over Tailscale, stores it in SQLite and serves a status board: each machine's state, part count and alarms, with programs running long flagged \"drifting\".",
      whyItMatters:
        "Factory networks drop, and a status board is only trustworthy if no observation is lost or counted twice. The consumer stores each record once with INSERT OR IGNORE on (instance_id, epoch, sequence) and commits Kafka offsets only after the database write. When the agent's buffer has moved past unread data, the edge reports a Gap instead of skipping it silently.",
      whatIBuilt:
        "I built all of it, solo: the MTConnect client, which reports a Gap and resumes from a snapshot; the edge agent, which recovers its position from Kafka if its cursor file is lost; the SQLite consumer and status board; cycle-time monitoring, whose baseline is the median of a program's first 10 uninterrupted cycles; a CNC simulator; and the Pi deployment.",
      excerpt: {
        // Verbatim from the pinned commit; the content rules check the line count matches the anchor.
        code: `		// blocks while Kafka is down; the cursor stays put, so nothing is skipped
		if err := kc.ProduceSync(ctx, records...).FirstErr(); err != nil {
			log.Printf("produce: %v", err)
			// the topic was deleted and recreated (e.g. Kafka's data was wiped): this client
			// keeps sending to the old topic ID forever, so start over with a fresh one
			if errors.Is(err, kerr.UnknownTopicID) {
				log.Printf("topic %s was recreated in Kafka; reconnecting", *topic)
				kc.Close()
				kc = newClient()
			}
			sleep(ctx, *interval)
			continue
		}

		cur = next
		if err := saveCursor(*statePath, cur); err != nil {
			log.Printf("save cursor: %v", err)
		}`,
        language: "go",
        sourceUrl: "https://github.com/camdnn/factory-edge-gateway/blob/628192d87634e05e086885f635da6fff21951cbc/cmd/edge/main.go#L97-L114",
        explanation:
          "The edge sends each batch to Kafka and waits for it to acknowledge the write. Only then does it save its cursor, the next sequence number to read. If Kafka is down, the send fails, the cursor stays put and the edge retries from the same position, so nothing is skipped. If Kafka's topic was deleted and recreated, the edge reconnects with a fresh client instead of sending to the old topic forever.",
      },
      evidence: [
        { label: "README: architecture and how data isn't lost", href: "https://github.com/camdnn/factory-edge-gateway/blob/628192d87634e05e086885f635da6fff21951cbc/README.md" },
        { label: "The six ADRs: gaps, cycle timing, the simulator, batches, epochs, late gaps", href: "https://github.com/camdnn/factory-edge-gateway/tree/628192d87634e05e086885f635da6fff21951cbc/docs/adr" },
        { label: "Cursor recovery from Kafka when the cursor file is lost: cmd/edge/recover.go", href: "https://github.com/camdnn/factory-edge-gateway/blob/628192d87634e05e086885f635da6fff21951cbc/cmd/edge/recover.go" },
        { label: "Cycle-time baselines and drift: cmd/consumer/cycles.go", href: "https://github.com/camdnn/factory-edge-gateway/blob/628192d87634e05e086885f635da6fff21951cbc/cmd/consumer/cycles.go" },
        { label: "CI workflow: GitHub Actions runs scripts/check.sh (gofmt, go vet and 2,852 lines of Go tests across 13 files)", href: "https://github.com/camdnn/factory-edge-gateway/blob/628192d87634e05e086885f635da6fff21951cbc/.github/workflows/check.yml" },
        { label: "Pi deployment config: Dockerfile and Docker Compose", href: "https://github.com/camdnn/factory-edge-gateway/tree/628192d87634e05e086885f635da6fff21951cbc/deploy/pi" },
        { label: "Commit history", href: "https://github.com/camdnn/factory-edge-gateway/commits/main" },
      ],
      limitations: [
        "A single Kafka broker (single-node KRaft), so Kafka on the Pi has no replication.",
        "No Kafka integration test: the replay test exercises the SQLite store, not a real broker.",
      ],
    },
  },
  {
    slug: "calpoly-scheduler",
    title: "CalPolyScheduler",
    problem:
      "Cal Poly students piece together a schedule by checking course sections, time conflicts and professor ratings on separate sites.",
    role: "Solo project. I built the Scrapy scrapers for courses and professor ratings, PostgreSQL schema, Express API with a backtracking conflict-free schedule generator, and React frontend.",
    tech: ["Python", "Scrapy", "PostgreSQL", "Node.js", "Express", "React", "TypeScript", "Cloudflare"],
    result:
      "2,500+ users and 15,000+ visits in its first month (source: my site analytics). Tradeoff: it ranks the first 100 schedules found, not the best 100.",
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
        "Cal Poly students check course sections, time conflicts and professor ratings on separate sites. CalPolyScheduler puts them in one place and checks conflicts for them. It had 2,500+ users and 15,000+ visits in its first month (source: my site analytics).",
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
    slug: "constryke",
    title: "Constryke",
    problem:
      "Real estate wire-fraud emails swap in an attacker's bank details last-minute. Constryke is an AI-driven detector for them.",
    role: "IrvineHacks 2026. I built the fraud-detection and scoring engine; Seth wrote the FastAPI server; Sawyer Valin and Seth built most of the frontend and extension.",
    tech: ["Python", "Gemini API", "Next.js", "TypeScript", "Chrome extension"],
    result:
      "Tradeoff: I set the risk weights by hand from FBI IC3 reports, with no evaluation set; 39 tests run synthetic documents from clean to fraudulent.",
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
];

// One line each, in the revised order (spec, Other work). Wording comes from the
// resume, the earlier verified cards or the site owner's answers.
export const OTHER_WORK: OtherWork[] = [
  {
    title: "Distributed Kafka Taskflow",
    line: "A Go task queue on Kafka with exponential-backoff retries and dead-letter handling. Team of 2: I built the queue core and worker; Roan Morgan built the ADS-B producer and dashboard.",
    viewSource: "https://github.com/camdnn/distributed-kafka-taskflow",
  },
  {
    title: "Security Vulnerability Analyzer",
    line: "Security skills for Claude that find vulnerabilities and can fix them. Team of 2 with Curren Sebastian: I built the evaluation harness that matches the AI's findings to known planted bugs, not the scanner skills.",
    // eval/ holds the harness (matcher.py and its tests); pinned so the link keeps showing my part.
    viewSource: "https://github.com/camdnn/security-skills/tree/98e7558f45cc939831d27076954e82448dbc9ef4/eval",
  },
  {
    title: "NEAT Dino",
    line: "A fork of Roan Morgan's dinogameevo that evolves an agent to play the Chrome Dino game. I wrote the NEAT training loop, the game and the sprites.",
    // The repository is private (Q24); link it once it's public.
    viewSource: "private",
  },
  {
    title: "Online Ordering Platform",
    line: "An online ordering platform for restaurants, shown in the Pretzl demo.",
    media: {
      poster: { src: "/images/PretzlDemo-poster.jpg", width: 2986, height: 1766, alt: "Poster frame of the Pretzl ordering demo." },
      video: { src: "/videos/PretzlDemo.mp4", durationSeconds: 117 },
    },
  },
  {
    title: "Algebra Learning Platform",
    line: "At The Codebase, I led 5 developers building an algebra learning platform for the Saddleback College Board of Mathematics, and presented it to the Board.",
    media: {
      poster: { src: "/images/MuchoMathDemo-poster.jpg", width: 2986, height: 1766, alt: "Poster frame of the MuchoMath algebra demo." },
      video: { src: "/videos/MuchoMathDemo.mp4", durationSeconds: 74 },
    },
  },
];

checkSelectedWork(SELECTED_WORK, { strict: Boolean(process.env.STRICT_CONTENT) });
checkOtherWork(OTHER_WORK, { strict: Boolean(process.env.STRICT_CONTENT) });
