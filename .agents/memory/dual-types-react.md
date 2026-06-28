---
name: Dual @types/react version conflict (mobile + web)
description: Mobile Expo requires ~19.1 while buildos web uses ^19.2; unresolved duplicates cause TS errors
---

The mobile artifact (Expo) ships with `@types/react: ~19.1.10` while the buildos web app requires `^19.2.0` (via catalog). When both are installed, pnpm creates two separate type trees and TypeScript reports "Two different types with this name exist, but they are unrelated" on React.Ref, VoidOrUndefinedOnly, etc.

**Why:** Expo pins older @types/react for compatibility with react-native internals.

**How to apply:**
- `pnpm-workspace.yaml` overrides section pins `@types/react` to `^19.1.17` and `@types/react-dom` to `^19.1.11`.
- This satisfies both mobile (19.1.x range) and web (works fine with 19.1.x too).
- After changing overrides, must run `pnpm install --no-frozen-lockfile` (not `--frozen-lockfile`).
- Expo will warn about version mismatch at runtime but it is harmless for web builds.
