# Change Request CR-001 — "Season 1: Power Up!"

| Field | Value |
|---|---|
| Requested by | Product Owner, Arcade Studio |
| Date | 2026-12-01 |
| Priority | High — target the "Season 1" marketing launch |
| Status | **New — needs analysis** |

## Why
Retention is flat. Players report that "every run feels the same", and day-7 return is 9% against a 15% target. Marketing wants a **Season 1** launch with fresh, highly visible gameplay and cosmetic features to promote.

## What we want (business language)
1. **Power-ups**: rare pickups that change a run.
   - *Shield*: survive one crash.
   - *Slow-mo*: world speed at half for 4 seconds.
   - *Magnet*: orbs fly towards the ship for 6 seconds.
   - The active power-up must be obvious on screen, with an icon and a countdown in the HUD.
2. **Daily Challenge**: one shared run per day. Everybody gets the same obstacle layout, and there is a separate daily leaderboard. Show a banner with the day's challenge (for example, "Collect 20 orbs").
3. **Achievements**: badges such as *First Flight*, *Combo King (x10)*, *Orb Hoarder (100 orbs total)* and *Untouchable (2 km without near-miss crash)*. Unlocking one shows a toast pop-up. A badge wall is visible on the pilot card.
4. **Themes**: a theme switcher with *Neon* (current), *Retro Arcade* (green CRT) and *Synthwave Sunset*. The theme changes the canvas and the page styling, and is remembered per browser.

## Constraints
- Scores must stay fair. Power-ups must not make the anti-cheat reject legitimate runs.
- No accounts. Use the pilot name as today.
- The page must still load fast (BO-1).

## Open questions for the BA / architect
- Should Daily Challenge scores count on the global leaderboard?
- Where are achievements stored, given there are no accounts?
- Do power-ups change the official scoring formula?

> **Next step:** the requirements team uses the `season-orchestrator` agent to analyse this CR, update the BRD, FRD and TSD, and create the backlog in GitHub Issues.
