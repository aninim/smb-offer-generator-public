#!/usr/bin/env bash
# Prepare-and-start helper for the ks-board-demo Chatwoot → Firestore poller.
# Do not commit secrets. This script never prints token/password/key values.
#
# Usage (from anywhere): ./scripts/run-poller-live.sh
# Optional send enable (OFF by default):
#   ./scripts/run-poller-live.sh --enable-send
#   KS_REPLY_SEND_OPERATOR=1 ./scripts/run-poller-live.sh
# Optional queued-reply max age (JS default 10m when unset):
#   ./scripts/run-poller-live.sh --queued-max-age-ms=600000
# Load-only / parse-only (no lock, no npm): KS_BOARD_POLLER_LOAD_ONLY=1 or --load-only
#
# Capture KS_REPLY_SEND_OPERATOR from the *caller* env BEFORE reading the env
# file, then make it readonly. Parse the file line-by-line with a strict
# allowlist parser (never source or eval the file). Only CHATWOOT_API_TOKEN,
# CHATWOOT_ACCOUNT_ID, CHATWOOT_BASE_URL, and CHATWOOT_POLL_MS are accepted.
# Values are taken literally (one optional matching quote pair stripped; no
# expansion). Enable send only from the captured caller flag or --enable-send.
# KS_REPLY_QUEUED_MAX_AGE_MS is never accepted from parent env or the env file;
# only --queued-max-age-ms=N (integer from 1 to 600000) may set it.
# Expected: Chatwoot cloud env + poller SA already on disk.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=poller-lock.sh
source "$ROOT/scripts/poller-lock.sh"

CHATWOOT_ENV="${CHATWOOT_CLOUD_ENV:-/workspace/kudosurf/secrets/chatwoot-cloud.env}"
SA_PATH="${GOOGLE_APPLICATION_CREDENTIALS:-$ROOT/secrets/ks-board-demo-poller-serviceAccount.json}"
STATE_DIR="${KS_BOARD_POLLER_STATE_DIR:-$ROOT/secrets}"
LOG_PATH="${KS_BOARD_POLLER_LOG:-$STATE_DIR/poller.log}"
LOCK_PATH="${KS_BOARD_POLLER_LOCK:-$STATE_DIR/poller.pid}"
PIN_PROJECT="ks-board-demo"
PIN_ACCOUNT="197369"
PIN_BASE="https://app.chatwoot.com"

die() {
  echo "run-poller-live: $*" >&2
  exit 1
}

# Capture caller operator flag BEFORE reading the env file; readonly so a later
# file line cannot overwrite it even if something goes wrong.
CALLER_KS_REPLY_SEND_OPERATOR="${KS_REPLY_SEND_OPERATOR:-}"
readonly CALLER_KS_REPLY_SEND_OPERATOR

# Refuse wrong pin from ambient env before we set our own.
for key in FIREBASE_PROJECT GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT CLOUDSDK_CORE_PROJECT; do
  val="${!key-}"
  if [[ -n "$val" && "$val" != "$PIN_PROJECT" ]]; then
    die "refusing to start: $key is set to a non-$PIN_PROJECT value"
  fi
done

# Ambient gcloud default must not leak into the poller process.
unset CLOUDSDK_CORE_PROJECT || true

[[ -f "$CHATWOOT_ENV" ]] || die "missing Chatwoot env file (expected path for chatwoot-cloud.env)"
[[ -f "$SA_PATH" ]] || die "missing GOOGLE_APPLICATION_CREDENTIALS file at poller SA path"

require_secret_mode_0600 "$CHATWOOT_ENV" "Chatwoot env file" || exit 1
require_secret_mode_0600 "$SA_PATH" "poller service-account JSON" || exit 1

# Strict line-by-line env parser — never source or eval the file.
# Skips blank/comment lines and anything that is not an allowlisted KEY=value.
# Non-allowlisted lines (echo, false, $(...), backticks, KS_REPLY_SEND*, etc.)
# are ignored and must not run or abort under set -e.
load_allowlisted_chatwoot_env() {
  local env_file="$1"
  local line key value first last
  while IFS= read -r line || [[ -n "$line" ]]; do
    # Strip trailing CR so CRLF env files parse (do this before blank/comment/key).
    line="${line%$'\r'}"
    # Blank (whitespace-only) lines
    if [[ -z "${line//[[:space:]]/}" ]]; then
      continue
    fi
    # Comment lines starting with # (optional leading whitespace)
    if [[ "$line" =~ ^[[:space:]]*# ]]; then
      continue
    fi
    # Trim leading whitespace only
    line="${line#"${line%%[![:space:]]*}"}"
    # Optional export prefix
    if [[ "$line" =~ ^export[[:space:]]+ ]]; then
      line="${line#export}"
      line="${line#"${line%%[![:space:]]*}"}"
    fi
    case "$line" in
      *=*) ;;
      *) continue ;;
    esac
    key="${line%%=*}"
    value="${line#*=}"
    # Trim whitespace around key and value at '=' (KEY = v, KEY= v, KEY =v, KEY=v ).
    key="${key#"${key%%[![:space:]]*}"}"
    key="${key%"${key##*[![:space:]]}"}"
    value="${value#"${value%%[![:space:]]*}"}"
    value="${value%"${value##*[![:space:]]}"}"
    # KEY must match ^[A-Z_][A-Z0-9_]*$ AND be in the poller allowlist.
    # Never accept KS_REPLY_SEND, KS_REPLY_SEND_OPERATOR, CALLER_*, or others.
    [[ "$key" =~ ^[A-Z_][A-Z0-9_]*$ ]] || continue
    case "$key" in
      CHATWOOT_API_TOKEN|CHATWOOT_ACCOUNT_ID|CHATWOOT_BASE_URL|CHATWOOT_POLL_MS) ;;
      *) continue ;;
    esac
    # Strip one matching pair of surrounding single or double quotes; no expansion.
    if ((${#value} >= 2)); then
      first="${value:0:1}"
      last="${value: -1}"
      if [[ "$first" == '"' && "$last" == '"' ]]; then
        value="${value:1:$((${#value} - 2))}"
      elif [[ "$first" == "'" && "$last" == "'" ]]; then
        value="${value:1:$((${#value} - 2))}"
      fi
    fi
    printf -v "$key" '%s' "$value"
    export "$key"
  done < "$env_file"
}

load_allowlisted_chatwoot_env "$CHATWOOT_ENV"

# Belt-and-suspenders: send flags must stay unset after allowlisted load.
unset KS_REPLY_SEND || true
unset KS_REPLY_SEND_OPERATOR || true
# Drop any inherited / file-leaked queued-age override; only --queued-max-age-ms=N may set it.
unset KS_REPLY_QUEUED_MAX_AGE_MS || true

# Re-pin after env load: refuse if env disagrees with the hard pin (safer than override).
if [[ -n "${CHATWOOT_ACCOUNT_ID:-}" && "${CHATWOOT_ACCOUNT_ID}" != "$PIN_ACCOUNT" ]]; then
  die "CHATWOOT_ACCOUNT_ID in env is not $PIN_ACCOUNT (refusing to start)"
fi
if [[ -n "${CHATWOOT_BASE_URL:-}" ]]; then
  normalized_base="${CHATWOOT_BASE_URL%/}"
  if [[ "$normalized_base" != "$PIN_BASE" ]]; then
    die "CHATWOOT_BASE_URL in env is not $PIN_BASE (refusing to start)"
  fi
fi
export CHATWOOT_ACCOUNT_ID="$PIN_ACCOUNT"
export CHATWOOT_BASE_URL="$PIN_BASE"

export GOOGLE_APPLICATION_CREDENTIALS="$SA_PATH"
export FIREBASE_PROJECT="$PIN_PROJECT"
export GCLOUD_PROJECT="$PIN_PROJECT"
export GOOGLE_CLOUD_PROJECT="$PIN_PROJECT"
# Keep ambient gcloud project from leaking after env load.
unset CLOUDSDK_CORE_PROJECT || true

# Sending enables only via captured caller operator env or --enable-send (not env file).
ENABLE_SEND=0
LOAD_ONLY=0
QUEUED_MAX_AGE_MS=""
if [[ "${KS_BOARD_POLLER_LOAD_ONLY:-}" == "1" ]]; then
  LOAD_ONLY=1
fi
if [[ "$CALLER_KS_REPLY_SEND_OPERATOR" == "1" ]]; then
  ENABLE_SEND=1
fi
for arg in "$@"; do
  case "$arg" in
    --enable-send) ENABLE_SEND=1 ;;
    --load-only) LOAD_ONLY=1 ;;
    --queued-max-age-ms=*)
      QUEUED_MAX_AGE_MS="${arg#--queued-max-age-ms=}"
      if [[ ! "$QUEUED_MAX_AGE_MS" =~ ^[0-9]+$ ]]; then
        die "--queued-max-age-ms requires an integer from 1 to 600000 (got invalid value)"
      fi
      # Reject before arithmetic: bash ints overflow; 600000 is 6 digits.
      if ((${#QUEUED_MAX_AGE_MS} > 6)) || ((10#$QUEUED_MAX_AGE_MS < 1)) || ((10#$QUEUED_MAX_AGE_MS > 600000)); then
        die "--queued-max-age-ms requires an integer from 1 to 600000 (got invalid value)"
      fi
      ;;
    --queued-max-age-ms)
      die "--queued-max-age-ms requires equals form --queued-max-age-ms=N (N integer from 1 to 600000)"
      ;;
    *)
      die "unknown argument: $arg"
      ;;
  esac
done
if [[ "$ENABLE_SEND" == "1" ]]; then
  export KS_REPLY_SEND=1
else
  unset KS_REPLY_SEND || true
fi
# Re-unset after arg parse so parent env cannot leak; then apply validated flag only.
unset KS_REPLY_QUEUED_MAX_AGE_MS || true
if [[ -n "$QUEUED_MAX_AGE_MS" ]]; then
  export KS_REPLY_QUEUED_MAX_AGE_MS="$QUEUED_MAX_AGE_MS"
fi

missing=()
[[ -n "${CHATWOOT_API_TOKEN:-}" ]] || missing+=(CHATWOOT_API_TOKEN)
if ((${#missing[@]})); then
  die "missing required env var(s): ${missing[*]}"
fi

# Confirm SA project_id without dumping the key.
sa_project="$(node -e 'const fs=require("fs"); const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); if(!p.project_id) process.exit(2); process.stdout.write(String(p.project_id));' "$SA_PATH")" ||
  die "credentials file is not valid JSON or project_id is missing"
[[ "$sa_project" == "$PIN_PROJECT" ]] ||
  die "credentials project_id is not $PIN_PROJECT (refusing to start)"

# Parse-only / load-only: print non-secret status and exit (no lock, no npm).
if [[ "$LOAD_ONLY" == "1" ]]; then
  if [[ -n "${CHATWOOT_API_TOKEN:-}" ]]; then
    echo "token=set"
  else
    echo "token=missing"
  fi
  if [[ "${KS_REPLY_SEND:-}" == "1" ]]; then
    echo "send=on"
  else
    echo "send=off"
  fi
  if [[ "$CALLER_KS_REPLY_SEND_OPERATOR" == "1" ]]; then
    echo "operator=on"
  else
    echo "operator=off"
  fi
  if [[ -n "${KS_REPLY_QUEUED_MAX_AGE_MS:-}" ]]; then
    echo "queued_max_age=${KS_REPLY_QUEUED_MAX_AGE_MS}"
  else
    echo "queued_max_age=default"
  fi
  echo "account=$PIN_ACCOUNT"
  echo "project=$PIN_PROJECT"
  exit 0
fi

acquire_poller_lock "$LOCK_PATH" || exit $?

cd "$ROOT"
mkdir -p "$(dirname "$LOG_PATH")"

# Create log with umask 077 (mode 0600); never under world-writable /tmp by default.
(umask 077; : >>"$LOG_PATH")
chmod 0600 "$LOG_PATH"

# Background poller; rely on poller not logging secrets (token never logged).
nohup npm run poller >>"$LOG_PATH" 2>&1 &
pid=$!
# Refresh lock with the real poller pid (not this shell's $$ from acquire).
(umask 077; printf '%s\n' "$pid" >"$LOCK_PATH")
chmod 0600 "$LOCK_PATH"

echo "pid=$pid"
echo "log=$LOG_PATH"
echo "lock=$LOCK_PATH"
echo "project=$PIN_PROJECT"
