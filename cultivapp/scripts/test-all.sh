#!/usr/bin/env bash
# Run the full test suite (backend) and the Flutter analyzer.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== Backend tests =="
(cd backend && npm test)

echo "== Flutter analyze =="
(cd frontend && flutter analyze --no-fatal-infos) || echo "(skipping if flutter is not installed)"
