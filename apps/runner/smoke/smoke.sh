#!/usr/bin/env sh
# Smoke-tests a running runner: health, one run, one test request and, when the runner has code
# intelligence on, one completion.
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

# A runner on a small host, such as Render's free instance, needs tens of seconds per request.
post() {
  curl -fsS --max-time 180 -X POST -H 'Content-Type: application/json' -H 'Origin: http://localhost:5173' \
    --data-binary "@$DIR/$1" "$BASE/$2"
}

echo; echo "run:"
post run-request.json run | tee /dev/stderr | jq -e '.status == "ok" and .stdout == "hi\n"' >/dev/null

echo; echo "test:"
post test-request.json test | tee /dev/stderr \
  | jq -e '.status == "ok" and .summary.passed == 1 and .tests[0].displayName == "adds two numbers"' >/dev/null

echo
if curl -fsS "$BASE/health" | jq -e '.analysis == true' >/dev/null; then
  echo "analysis:"
  post analysis-request.json analysis | tee /dev/stderr \
    | jq -e '.status == "ok" and ([.items[].label] | index("size")) != null' >/dev/null
else
  echo "analysis: skipped, code intelligence is off on this runner (RUNNER_ANALYSIS=off)"
fi

echo; echo "Smoke test passed."
