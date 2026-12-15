---
applyTo: "tests/**/*.ts"
---
# Test guidelines
- Vitest (`describe` / `it` / `expect`). API tests use `supertest` against `createApp(new JsonStore())`.
- Seeded engine tests: use `createRng(<fixed seed>)` so runs are deterministic.
- Name tests after behaviour, optionally with the FR ID: `it('FR-5: counts a near miss when gap < 22px', …)`.
- Prefer many small focused tests over one large test.
