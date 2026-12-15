---
description: Investigates failed CI runs (failed tests, coverage quality gate, lint, build) and opens an agent-ready issue with the root cause so the Copilot coding agent can fix it.
on:
  workflow_run:
    workflows: ["CI"]
    types: [completed]
    # No branch filter on purpose: PR builds that fail the quality gate are diagnosed too.
if: ${{ github.event.workflow_run.conclusion == 'failure' }}
permissions:
  actions: read
  contents: read
  issues: read
  pull-requests: read
engine: copilot
tools:
  github:
    toolsets: [default, actions]
safe-outputs:
  create-issue:
    title-prefix: "[CI failure] "
    labels: [ci-failure, bug, agent-ready]
    max: 1
  add-comment:
    max: 1
timeout-minutes: 15
---
# CI Failure Doctor 🩺

The **CI** workflow failed for run `${{ github.event.workflow_run.id }}`
(event `${{ github.event.workflow_run.event }}`, commit `${{ github.event.workflow_run.head_sha }}`).

## Investigate
1. Use the GitHub tools to list the jobs and **download the logs** for the failed run. Find the first failing step.
2. Classify the failure:
   - **Test failure**: which test, the expected and actual values, and the source file under test.
   - **Coverage gate**: which metric fell below the threshold in `vitest.config.ts`, and which files lack tests.
   - **Lint / typecheck / build**: the exact error, file and line.
   - **Infrastructure / flaky**: a network or runner problem.
3. Read the relevant source and test files, and look at the commit diff, to find the **root cause**.
4. Search open issues labelled `ci-failure`. If one already covers this failure, add a comment to it with the new run link instead of creating a new issue.

## Report
Create **one** issue. The **first line** of the body must be exactly
`base-branch: <head branch of the failed run>` (look it up from the run details), so the fix PR targets the branch that is failing. Then add:
- **Summary**: one sentence.
- **Failed run**: link to the run and the failing step.
- **Root cause**: evidence (a short log excerpt in a code block) and the file and line.
- **Suggested fix**: concrete steps the Copilot coding agent can follow, including which test proves the fix.
- **Acceptance criteria**: CI is green, the coverage gate passes, and no thresholds were lowered.

If the failure is infrastructure or flaky, say so and do not suggest code changes.
The `agent-ready` label automatically assigns the issue to the Copilot coding agent.
