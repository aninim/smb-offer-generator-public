#!/usr/bin/env bash
# Pid-lock helpers for the ks-board-demo poller (sourceable for tests).
# Usage: source poller-lock.sh; acquire_poller_lock "$LOCK_PATH"

acquire_poller_lock() {
  local lock_path="$1"
  local dir
  dir="$(dirname "$lock_path")"
  mkdir -p "$dir"
  if [[ -f "$lock_path" ]]; then
    local old_pid
    old_pid="$(tr -d '[:space:]' <"$lock_path" 2>/dev/null || true)"
    if [[ -n "$old_pid" && "$old_pid" =~ ^[0-9]+$ ]] && kill -0 "$old_pid" 2>/dev/null; then
      echo "run-poller-live: refuse second instance (lock pid $old_pid still alive)" >&2
      return 2
    fi
    # Stale lock (dead pid) may be replaced.
    rm -f "$lock_path"
  fi
  # Write lock with mode 0600 (umask 077 + explicit chmod).
  (umask 077; printf '%s\n' "$$" >"$lock_path")
  chmod 0600 "$lock_path"
  return 0
}

require_secret_mode_0600() {
  local path="$1"
  local label="$2"
  if [[ ! -f "$path" ]]; then
    echo "run-poller-live: missing $label" >&2
    return 1
  fi
  local mode
  mode="$(stat -c '%a' "$path" 2>/dev/null || stat -f '%OLp' "$path")"
  if [[ "$mode" != "600" ]]; then
    echo "run-poller-live: refusing to start: $label mode is $mode (want 0600)" >&2
    return 1
  fi
  return 0
}
