#!/usr/bin/env bash
# Seeds a fresh copy of the Neon Drift workshop repo:
#   labels, the starting tech-debt issues, and GitHub environments.
# Usage: ./scripts/seed-workshop.sh [owner/repo]   (defaults to the current repo)
set -euo pipefail
REPO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"
echo "Seeding $REPO"

label() { gh label create "$1" -R "$REPO" --color "$2" --description "$3" --force >/dev/null && echo "  ✓ label $1"; }
label epic            "6f42c1" "Groups related stories"
label story           "0e8a16" "User-facing story"
label season-1        "ff2bd6" "CR-001 Season 1: Power Up!"
label ui              "00bcd4" "Visible UI / canvas change"
label api             "1d76db" "Server/API change"
label agent-ready     "fbca04" "Well-specified: auto-assigned to the Copilot coding agent"
label refactor        "c5def5" "No behaviour change"
label tech-debt       "d4c5f9" "Brownfield clean-up"
label tests           "bfdadc" "Test-only change"
label documentation   "0075ca" "Docs"
label automation      "ededed" "Created by an agentic workflow"
label ci-failure      "b60205" "Opened by the CI Failure Doctor"
label incident        "d93f0b" "Production incident"
label deploy-failure  "e99695" "Opened by the Deploy Doctor"
label security        "ee0701" "Security finding"

issue() {
  local title="$1" labels="$2" body="$3"
  if gh issue list -R "$REPO" --state all --search "in:title \"$title\"" --json number -q '.[0].number' | grep -q .; then
    echo "  • issue exists: $title"
  else
    gh issue create -R "$REPO" --title "$title" --label "$labels" --body "$body" >/dev/null && echo "  ✓ issue: $title"
  fi
}

issue "Refactor scoring engine (calculateScore)" "refactor,tech-debt" "$(cat <<'MD'
## Problem
`src/server/scoring.ts` → `calculateScore()` has deeply nested conditionals, magic numbers and a positional 6-argument signature. Nobody wants to touch it, and Season 1 needs to change scoring.

## Goal
Refactor **without changing behaviour** (TSD §5.2 is the source of truth).

## Acceptance criteria
- [ ] Characterisation tests first: `it.each` tables covering every boundary in TSD §5.2 (distance 1000/3000, orbs 10/25, combo 5/10, anti-cheat ratio 0.5, `hard` mode, clamp at 999,999)
- [ ] Rules are expressed as named constants plus small pure functions (`distancePoints`, `orbPoints`, `comboMultiplier`, `isPlausibleRun`, …)
- [ ] Signature becomes `calculateScore(stats: RunStats, mode?: 'normal' | 'hard')`. All callers are updated.
- [ ] All existing and new tests pass, and coverage of `scoring.ts` reaches 100%
- [ ] No change to any API response
MD
)"

issue "Player profile: show games played and best score on the pilot card" "story,ui,api" "$(cat <<'MD'
The `GET /api/players/:id` endpoint already returns `gamesPlayed` and `bestScore`, but the UI never shows them.

## Acceptance criteria
- [ ] After a score is submitted, a "Pilot card" appears in the side panel with the pilot name (avatar color), games played and best score
- [ ] The pilot name is rendered with `textContent` (never `innerHTML`)
- [ ] Unit test for the new UI helper
MD
)"

echo "✅ Seed complete. Next: configure environments with ./infra/bootstrap/setup-oidc.sh (exercise 12)."
