#!/usr/bin/env sh
# Smoke-tests a running runner: health, one run, one test request and one completion.
# Usage: apps/runner/smoke/smoke.sh [base-url]   (default http://127.0.0.1:8787; needs curl and jq)
set -eu
BASE="${1:-http://127.0.0.1:8787}"
DIR="$(cd "$(dirname "$0")" && pwd)"

for attempt in $(seq 1 60); do
  if curl -fsS "$BASE/health" >/dev/null 2>&1; then break; fi
  if [ "$attempt" -eq 60 ]; then echo "The runner did not become healthy at $BASE" >&2; exit 1; fi
  sleep 2
done

echo "health:"; curl -fsS "$BASE/health" | tee /dev/stderr | jq -e '.ok == true' >/dev/null

post() {
  curl -fsS -X POST -H 'Content-Type: application/json' -H 'Origin: http://localhost:5173' \
    --data-binary "@$DIR/$1" "$BASE/$2"
}

echo; echo "run:"
post run-request.json run | tee /dev/stderr | jq -e '.status == "ok" and .stdout == "hi\n"' >/dev/null

echo; echo "test:"
post test-request.json test | tee /dev/stderr \
  | jq -e '.status == "ok" and .summary.passed == 1 and .tests[0].displayName == "adds two numbers"' >/dev/null

echo; echo "analysis:"
post analysis-request.json analysis | tee /dev/stderr \
  | jq -e '.status == "ok" and ([.items[].label] | index("size")) != null' >/dev/null

echo; echo "Smoke test passed."
