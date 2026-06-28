#!/bin/bash
set -e
pnpm install --frozen-lockfile
pnpm --filter db push
cd lib/db && pnpm exec tsc --build
