#!/bin/bash
set -e
pnpm install --frozen-lockfile
pnpm --filter db push
cd lib/db && pnpm exec tsc --build
cd /home/runner/workspace
pnpm --filter @workspace/api-client-react exec tsc --build
