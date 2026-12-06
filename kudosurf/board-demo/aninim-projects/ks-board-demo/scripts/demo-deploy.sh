#!/usr/bin/env bash
# Demo-only deploy helper for ks-board-demo.
# Refuses production project [host redacted] and any [host redacted]* site/project id.
# Does not call prod deploy-guard. Default is dry-run (DEMO_DEPLOY_DRY_RUN=1).
# Set DEMO_DEPLOY_DRY_RUN=0 to run firebase deploy after QC has created the
# demo project. Spark-safe: hosting + firestore rules only (no Functions / Secret Manager).

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

DEMO_PROJECT="ks-board-demo"
FORBIDDEN_PREFIX="[host redacted]"

die() {
  echo "demo-deploy: REFUSED - $*" >&2
  exit 1
}

# Case-insensitive: refuse exact [host redacted] and any [host redacted]* prefix (sites, projects).
is_forbidden() {
  local value="$1"
  local lower
  lower="$(printf '%s' "$value" | tr '[:upper:]' '[:lower:]')"
  [[ "$lower" == "${FORBIDDEN_PREFIX}"* ]]
}

project_from_args=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project)
      [[ $# -ge 2 ]] || die "--project needs a value"
      project_from_args="$2"
      shift 2
      ;;
    --project=*)
      project_from_args="${1#--project=}"
      shift
      ;;
    *)
      shift
      ;;
  esac
done

check_forbidden() {
  local label="$1"
  local value="$2"
  if [[ -z "$value" ]]; then
    return 0
  fi
  if is_forbidden "$value"; then
    die "${label} is '${value}' (matches production '${FORBIDDEN_PREFIX}*'). Use project '${DEMO_PROJECT}' only."
  fi
}

check_forbidden "--project" "$project_from_args"
check_forbidden "GCLOUD_PROJECT" "${GCLOUD_PROJECT:-}"
check_forbidden "FIREBASE_PROJECT" "${FIREBASE_PROJECT:-}"
check_forbidden "GOOGLE_CLOUD_PROJECT" "${GOOGLE_CLOUD_PROJECT:-}"
check_forbidden "CLOUDSDK_CORE_PROJECT" "${CLOUDSDK_CORE_PROJECT:-}"

RC_FILE="$ROOT/.firebaserc"
if [[ ! -f "$RC_FILE" ]]; then
  die ".firebaserc is missing (required; refuse closed)"
fi
if [[ ! -r "$RC_FILE" ]]; then
  die ".firebaserc is unreadable (refuse closed)"
fi

# Fail closed on any [host redacted] substring in the raw file (aliases, values, targets, sites).
rc_raw="$(cat "$RC_FILE")" || die "could not read .firebaserc"
rc_lower="$(printf '%s' "$rc_raw" | tr '[:upper:]' '[:lower:]')"
if [[ "$rc_lower" == *"${FORBIDDEN_PREFIX}"* ]]; then
  die ".firebaserc contains '${FORBIDDEN_PREFIX}' (alias, project, target, or site). Demo project only."
fi

# Resolve projects.default; if it names another alias key, follow one hop.
resolved_rc="$(python3 -c "
import json, sys
path = sys.argv[1]
try:
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
except Exception as e:
    print('PARSE_ERROR:' + str(e), file=sys.stderr)
    sys.exit(2)
projects = data.get('projects')
if not isinstance(projects, dict):
    print('PARSE_ERROR: projects missing or not an object', file=sys.stderr)
    sys.exit(2)
default = projects.get('default', '')
if not isinstance(default, str):
    print('PARSE_ERROR: projects.default is not a string', file=sys.stderr)
    sys.exit(2)
# Alias hop: default -> projects[default] when that value is a project id string.
if default in projects and default != 'default':
    hop = projects[default]
    if isinstance(hop, str) and hop:
        default = hop
print(default)
" "$RC_FILE")" || die "could not parse .firebaserc (malformed JSON or schema)"

check_forbidden ".firebaserc resolved default" "$resolved_rc"
if [[ -z "$resolved_rc" ]]; then
  die ".firebaserc default project is empty"
fi
if [[ "$resolved_rc" != "$DEMO_PROJECT" ]]; then
  die ".firebaserc resolved default is '${resolved_rc}', expected '${DEMO_PROJECT}'"
fi

target="${project_from_args:-${FIREBASE_PROJECT:-${GCLOUD_PROJECT:-${GOOGLE_CLOUD_PROJECT:-${CLOUDSDK_CORE_PROJECT:-$DEMO_PROJECT}}}}}"
check_forbidden "resolved project" "$target"
if [[ "$target" != "$DEMO_PROJECT" ]]; then
  die "resolved project is '${target}', expected '${DEMO_PROJECT}'"
fi

echo "demo-deploy: project=${target} (isolation checks passed)"

# Never invoke prod scripts/deploy-guard.cjs against the live board.
if [[ "${DEMO_DEPLOY_DRY_RUN:-1}" == "1" ]]; then
  echo "demo-deploy: dry-run — would run: firebase deploy --project ${target} --only hosting:demo,firestore:rules"
  echo "demo-deploy: set DEMO_DEPLOY_DRY_RUN=0 to execute after QC review (Auth users + web config must exist)"
  exit 0
fi

if ! command -v firebase >/dev/null 2>&1; then
  die "firebase CLI not found; install it before a real deploy"
fi

exec firebase deploy --project "$target" --only hosting:demo,firestore:rules
