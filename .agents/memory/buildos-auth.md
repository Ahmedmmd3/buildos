---
name: BuildOS auth
description: How real email/password auth is wired across the DB → OpenAPI codegen → API → React stack
---

# BuildOS authentication

Real email/password auth is demo-grade client-side session state, not production authz.

**Shape of the system:**
- `users` table in `@workspace/db` schema; demo users seeded with bcrypt-hashed password (`demo1234`). Reseeding (`pnpm --filter @workspace/db run seed`) wipes + recreates them.
- Endpoint is OpenAPI-first: add path/schemas to `lib/api-spec/openapi.yaml`, then `pnpm --filter @workspace/api-spec run codegen` regenerates `@workspace/api-zod` (`LoginBody`) and `@workspace/api-client-react` (`useLogin`). Never hand-edit generated files.
- Express route uses `bcrypt.compare`, returns the user **without** the hash, 401 on failure. Validation via `LoginBody.parse` (ZodError → 400 by existing middleware).
- React `AuthProvider` stores the full user in `localStorage` key `buildos_user`; `role` is **derived** from `user.role` for back-compat with consumers that still read `role` (AppLayout) and `isAuthenticated` (App.tsx ProtectedRoute, gate.tsx).

**Why:** orval mutation hooks take `{ data: <Body> }` and the response IS the typed body — so `useLogin().mutateAsync({ data: { email, password } })` returns the `AuthUser` directly.

**How to apply:** any new endpoint follows the same DB → openapi.yaml → codegen → route → hook chain. There is NO server session/JWT and NO auth middleware on other API routes — gating is purely frontend. Don't assume protected endpoints exist.

## Role-based access (per-account permissions)

Single source of truth: `artifacts/buildos/src/lib/permissions.ts` (`ROLE_ACCESS` map of role → allowed `/app/*` routes, plus `canAccess`). Used in BOTH `AppLayout` (filters the sidebar nav) and `App.tsx` `ProtectedRoute` (redirects disallowed routes to `/app`). Dashboard (`/app`) is allowed for every role; admin gets all routes.

**Why:** all demo accounts originally saw the identical 8-item menu; the user asked for distinct permissions per account. Enforcement is frontend-only (consistent with the demo-grade auth above).

**How to apply:** to change what a role can see, edit only `ROLE_ACCESS`. Nav-literal `href`s must stay typed as `AppRoute` (use `satisfies`, not a string annotation, or the union widens to `string` and `canAccess` fails typecheck).
