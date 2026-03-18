#!/bin/bash
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

echo '{"async": true, "asyncTimeout": 300000}'

cd "$CLAUDE_PROJECT_DIR"

npm install

npx prisma generate

if [ ! -f prisma/dev.db ]; then
  npx prisma migrate deploy
  npx tsx prisma/seed.ts
fi
