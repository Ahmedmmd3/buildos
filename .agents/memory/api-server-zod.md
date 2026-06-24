---
name: api-server zod dependency
description: Why api-server route error handling avoids importing zod directly
---
The `@workspace/api-server` package does not list `zod` as a direct dependency; it only consumes generated `@workspace/api-zod` schemas. Importing `zod` directly in api-server code fails typecheck (`Cannot find module 'zod'`).

**Why:** Zod is a transitive dep via api-zod, not declared in api-server's package.json.
**How to apply:** In the centralized Express error middleware, detect Zod validation errors structurally (object with `name === "ZodError"` and an `issues` array) instead of `instanceof ZodError`. Either that, or add zod to api-server deps if direct usage is truly needed.
