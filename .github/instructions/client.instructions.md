---
applyTo: "client/**/*.ts,client/**/*.css,client/index.html"
---
# Client (canvas game) guidelines
- `engine.ts`: pure state and update. Emit `GameEvent`s for anything visual (particles, toasts, sounds).
- `renderer.ts`: draws only. Colors come from the active `Theme`.
- New HUD elements go in `index.html` + `ui/hud.ts` and are styled with CSS variables in `styles.css`.
- Use `textContent` for any text that can contain user data (pilot names).
- Keep 60 fps: no allocations in hot loops where avoidable, and no layout reads inside `loop()`.
