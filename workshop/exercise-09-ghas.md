# Exercise 09 — GitHub Advanced Security: find, fix, prevent

> **Duration:** 25 min · **GitHub / Copilot features:** CodeQL code scanning, **Copilot Autofix (Generate fix)**, Secret Protection with push protection and custom patterns, **AI-detected generic secrets**, Dependabot, dependency review, security configurations and policies · **Goal:** exploit a real bug, then let AI fix it and policies prevent the next one.

## Background
Neon Drift v1.0 shipped fast, and it has security bugs. You'll **see them exploited in the UI**, then fix them with Copilot Autofix.

## Step 1 — Exploit it first 😈 (local)
With `npm run dev` running:
1. In **🔎 Find a pilot**, search for:
   ```html
   <img src=x onerror="alert('pwned by Neon Drift')">
   ```
   An alert pops up. That's **reflected XSS**: the API builds HTML from your query (`src/server/routes/players.ts`), and the client injects it with `innerHTML`.
2. Crash a run and submit the pilot name `<s>NovaKat</s>`. The leaderboard renders it with a strikethrough. That's **stored HTML injection** (`client/src/ui/leaderboard.ts`).
3. Read a file you shouldn't be able to:
   ```bash
   curl --path-as-is "http://localhost:3000/api/replays/..%2Fpackage.json"
   ```
   That's **path traversal** (`src/server/routes/replays.ts`).

## Step 2 — Code scanning alerts
Open **Security → Code scanning**. The CodeQL workflow (`security-extended`) reports alerts such as *Reflected cross-site scripting* and *Uncontrolled data used in path expression*. Open one and look at the **data-flow path**, from the source (`req.query.name`) to the sink (`res.send`).

## Step 3 — Copilot Autofix: Generate fix
On the XSS alert, click **Generate fix**. Copilot Autofix explains the vulnerability and proposes a patch. Click **Create PR with fix**. Repeat for the path-traversal alert.

Review the fix PRs:
- Does the replay fix use `path.basename`/normalisation and check the path stays inside `replayDir`?
- Is the search response escaped, or better, changed to JSON?

Merge them, rerun Step 1, and confirm the exploits no longer work.

> 💡 For the client-side `innerHTML`, ask in chat or on the PR: `@copilot render leaderboard names with textContent instead of innerHTML and add a test`. Code scanning won't always catch DOM sinks fed by API data, but Copilot code review often does.

> 🏢 **At scale:** org owners can run **security campaigns** to fix a set of alerts across many repos, with Copilot Autofix generating the fixes.

## Step 4 — Secret Protection: push protection with a custom pattern
1. **Settings → Advanced Security → Secret Protection → Custom patterns → New pattern**:
   - Name: `Neon Drift admin key`
   - Pattern: `neon_live_[A-Za-z0-9]{32}`
   - Test string: `neon_live_A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6`
   - **Publish**, then enable **push protection** for the pattern.
2. Try to leak one:
   ```bash
   git checkout -b chore/admin-key
   echo "export const ADMIN_KEY = 'neon_live_A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6';" >> src/server/config.ts
   git commit -am "add admin key" && git push -u origin HEAD
   ```
   🚫 **Push rejected**: the secret is blocked before it ever reaches GitHub. Read the message, which explains how to remove it or request a bypass.
   ```bash
   git reset --hard HEAD~1 && git checkout main && git branch -D chore/admin-key
   ```

## Step 5 — AI scan: Copilot secret scanning for generic secrets
Passwords don't follow a pattern, so regexes can't find them. With **AI detection** (Copilot secret scanning, under Secret Protection settings) enabled:
```bash
git checkout -b chore/db-config
echo "const dbPassword = 'Arcade!Neon#2026-Drift';" >> src/server/config.ts
git commit -am "db config" && git push -u origin HEAD
```
Within a few minutes, look in **Security → Secret scanning** (the *Generic* / *Other* tab) for an AI-detected **password** alert. Close it as *used in tests*, and delete the branch.

## Step 6 — Supply chain: Dependabot & dependency review
1. **Security → Dependabot**: `lodash@4.17.20` has known vulnerabilities. Open the alert and merge the **Dependabot security update** PR, or ask `@copilot` to upgrade it and run the tests.
2. Try to *introduce* a vulnerable dependency:
   ```bash
   git checkout -b chore/add-minimist && npm i minimist@1.2.5
   git commit -am "add minimist" && git push -u origin HEAD && gh pr create --fill
   ```
   The **Dependency review** check fails and comments with the advisory. Close the PR.

## Step 7 — Policies
- **Ruleset:** *Require code scanning results* (set in exercise 07) blocks PRs that add **High** or higher alerts.
- **Org security configurations** (Org settings → Advanced Security → Configurations): apply one configuration (CodeQL, push protection, Dependabot, AI detection) to **every repo**, and enforce it.
- **Push-protection bypass:** set *delegated bypass*, so bypass requests need approval from the security team.

## Verify
- [ ] You reproduced XSS and path traversal, and Autofix PRs stopped both
- [ ] A custom-pattern secret was **blocked on push**
- [ ] An AI-detected generic password alert appeared
- [ ] Dependency review blocked a vulnerable package, and Dependabot fixed lodash

> **Productivity benefit:** fixing a vulnerability goes from a research task to reviewing a ready-made fix, and push protection with policies stops the next leak before it happens.

**Next:** [Exercise 10 — Agentic workflows](exercise-10-agentic-workflows.md)
