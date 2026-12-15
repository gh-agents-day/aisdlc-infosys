---
name: explain-brownfield
description: Give a new team member a guided tour of the Neon Drift codebase, its requirements and its tech debt.
agent: ask
tools: ['read', 'search']
---
Give me a guided tour of this repository, for a developer who joined today:

1. What the product does. Summarise `docs/requirements/BRD.md` in 3 bullet points.
2. The architecture: a Mermaid diagram of the client, API, store and infra, with the key files for each.
3. How one game run flows end to end, from a key press to a leaderboard row. Reference the exact functions.
4. The top 5 **tech-debt or risk** items you can see in the code, each with file and line and why it matters. Include security concerns.
5. Which Copilot customisations exist in `.github/` (instructions, agents, skills, prompts, workflows) and when to use each one.
