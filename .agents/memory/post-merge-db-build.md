---
name: Post-merge lib/db build requirement
description: lib/db must be built before api-server TypeScript can resolve its exports after a merge
---

After any task merge that touches the monorepo (especially adding new packages like mobile), the `lib/db` package must be explicitly compiled before running `tsc --noEmit` on `api-server`.

**Why:** `api-server/tsconfig.json` uses TypeScript project references (`"references": [{"path": "../../lib/db"}]`). Project references require declaration files (`.d.ts`) to exist in `lib/db/dist/`. Without them, TypeScript cannot resolve named exports like `orderItems`, `blueprints`, etc., even though they exist in the schema source.

**How to apply:** 
1. Run `cd lib/db && pnpm exec tsc --build` after any merge/install.
2. `scripts/post-merge.sh` now includes this step — keep it there.
3. If `tsc --noEmit` on api-server reports "Module has no exported member" for DB tables, the fix is always to rebuild lib/db first.
