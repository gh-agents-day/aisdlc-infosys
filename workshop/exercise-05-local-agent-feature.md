# Exercise 05 — Local agent: Theme switcher (and delegating to the cloud)

> **Duration:** 20 min · **GitHub / Copilot features:** Agent mode in VS Code, custom agent `game-dev`, agent skills, prompt files, delegate to the cloud agent · **Goal:** pair with an agent in your editor for fast, highly visual iteration.

## Background
Some work is best done **interactively**: you want to see it, tweak it and see it again. Themes (Neon, Retro Arcade green CRT, Synthwave Sunset) are like that. You'll build them with the **local agent**, then hand a follow-up to the **cloud agent** without leaving VS Code.

## Step 1 — Branch & pick the agent
```bash
git checkout main && git pull && git checkout -b feat/theme-switcher
npm run dev
```
In Copilot Chat, switch to **Agent** mode and pick the **game-dev** agent.

## Step 2 — Implement the story
```text
Implement the Theme switcher story (#<issue-number>) — follow the canvas-game-feature skill.
Themes: Neon (current), Retro Arcade (green phosphor CRT, scanlines), Synthwave Sunset (orange/purple).
Add a theme picker in the side panel, persist the choice in localStorage, and make both canvas and page CSS follow the theme.
```
Watch the agent:
- plan with a todo list
- extend the `Theme` interface in `client/src/game/theme.ts` and add the new themes
- update CSS variables and add a picker in `index.html`
- add tests, then run lint, typecheck and tests in the terminal (approve the commands)

Switch themes in the browser while it works. Vite hot-reloads, so the change is immediate.

## Step 3 — Iterate visually
```text
Retro Arcade needs CRT scanlines over the canvas and a slight screen flicker on crash. Keep 60fps.
```
```text
Take a Playwright screenshot of each theme and save them under workshop/assets/themes/.
```

## Step 4 — Delegate a follow-up to the cloud agent
You want the badge wall and toasts to be theme-aware too, but you don't want to wait for it. In chat:
```text
Delegate to the cloud agent: make achievement toasts and the leaderboard card use the active theme's CSS variables. Open a PR against main.
```
(Or use **Delegate to coding agent / Continue in → Cloud** in the chat UI.) A cloud session starts and opens its own PR, and you're free to carry on.

## Step 5 — Commit & PR
```bash
git add -A && git commit -m "feat(ui): theme switcher (Neon, Retro Arcade, Synthwave Sunset)"
git push -u origin feat/theme-switcher && gh pr create --fill
```

## Verify
- [ ] Three themes switch instantly, are remembered after reload, and affect both the canvas and the page
- [ ] Tests added, and `npm test` is green
- [ ] A cloud-agent PR exists for the delegated follow-up

> **Productivity benefit:** you choose the right agent for each job: local for tight visual feedback loops, cloud for parallel background work, from the same chat.

**Next:** [Exercise 06 — Coding agent: refactoring](exercise-06-coding-agent-refactor.md)
