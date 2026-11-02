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
  /** Present only on Flagship Projects. */
  caseStudy?: CaseStudy;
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
