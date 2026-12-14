# Factory Edge Gateway: polish before featuring

Status: resolved
Repo: camdnn/factory-edge-gateway

## Acceptance
- Set a repo description.
- Add a CI workflow running `go vet ./...` and `go test ./...` on push and PR, plus a README badge.
- Move `learn/` out of the repo root, or explain it in the README.
- Delete the committed test-output dump `internal/sim/cnc_test.txt`.
- When it runs on a real Pi, tick the roadmap item and tell the portfolio to update its wording.

## Comments

**2026-12-10:** Most of this was already done on `main` (at 628192d):
- CI: `.github/workflows/check.yml` runs `scripts/check.sh` (gofmt, a check for SQL outside the store, `go vet ./...` and `go test ./...`) on push and PR. Recent runs pass.
- `learn/` was removed in 70546f9 and is kept locally only.
- `internal/sim/cnc_test.txt` was deleted in b62d978.
- The roadmap item "Running on a real Raspberry Pi over Tailscale" is ticked, and the portfolio copy already says it runs on a Pi 4.

Also done: the repo description is set on GitHub, and the README `check` badge landed on `main` in 4f5ca33.
