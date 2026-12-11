# Distributed Kafka Taskflow: fix before featuring

Status: resolved
Repo: camdnn/distributed-kafka-taskflow

The portfolio features this repo. Interviewers will hit these first.

## Acceptance
- `internal/task/task_test.go:28` uses `got.Attempt`; the field is `Attempts`. `go test ./...` passes.
- Remove the committed binaries (`monitor`, `cmd/monitor/monitor`) and add a `.gitignore`.
- Rewrite the README: what it does, an accurate directory tree, run steps (`make up`, `make topics`, start the producer, worker, retry handler and monitor), and credit Roan Morgan for the producer and dashboard.
- Optional: commit the offset only when publishing succeeds, and document the in-memory idempotency limitation.

## Comments

**2026-12-10:** The test fix, binary removal and `.gitignore` landed in camdnn/distributed-kafka-taskflow PR #8 (33bf2e1). The rest is on branch `chore/readme-and-offset-commit` (2c5e3ee), which isn't pushed yet:
- README rewritten: what it does, an accurate tree, run steps, delivery guarantees, known limitations and credits for Roan Morgan (producer, dashboard, sample data).
- Optional item done for the worker: it commits offsets only after every publish succeeds and retries the message in place otherwise, with tests in `internal/worker/worker_test.go`. The in-memory idempotency limitation is documented.
- Not fixed, only documented: the retry handler can still drop a task whose republish fails.
- Not fixed, found in review: `cmd/producer` polls adsb.lol in a tight loop with no sleep.
