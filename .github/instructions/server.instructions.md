---
applyTo: "src/server/**/*.ts"
---
# Server (Express 5) guidelines
- Each route file exports a `xxxRouter(store: Store)` factory. It is wired up in `src/server/app.ts`.
- Validate every input. Return `400 { error }` for bad input and `404` for unknown IDs.
- Never reflect user input into HTML. Return JSON.
- Never build file-system paths from request input without normalising and checking them against an allowed base directory.
- Keep business rules in plain functions (for example `scoring.ts`) so they can be unit-tested without HTTP.
