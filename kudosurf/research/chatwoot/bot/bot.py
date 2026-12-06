#!/usr/bin/env python3
"""Minimal Chatwoot agent-bot webhook listener for local deep-test."""
from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOST = "0.0.0.0"  # must be reachable from rails via host.docker.internal
PORT = 8098
ROOT = Path(__file__).resolve().parent
EVENTS = ROOT / "events.jsonl"
ENV_PATH = Path("/workspace/kudosurf/research/chatwoot/stack/.env")


def load_env(path: Path) -> dict[str, str]:
    out: dict[str, str] = {}
    if not path.exists():
        return out
    for line in path.read_text().splitlines():
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        out[k] = v
    return out


ENV = load_env(ENV_PATH)
CHATWOOT = os.environ.get("CHATWOOT_URL", "http://127.0.0.1:3000")
ACCOUNT_ID = ENV.get("CW_ACCOUNT_ID", "3")
BOT_TOKEN = ENV.get("CW_AGENT_BOT_TOKEN", "")


def api(method: str, path: str, body: dict | None = None) -> tuple[int, dict | list | str]:
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(
        f"{CHATWOOT}{path}",
        data=data,
        method=method,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "api_access_token": BOT_TOKEN,
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read().decode()
            try:
                return resp.status, json.loads(raw) if raw else {}
            except json.JSONDecodeError:
                return resp.status, raw
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw) if raw else {"error": str(e)}
        except json.JSONDecodeError:
            return e.code, raw


def log_event(payload: dict) -> None:
    EVENTS.parent.mkdir(parents=True, exist_ok=True)
    with EVENTS.open("a", encoding="utf-8") as f:
        f.write(json.dumps({"ts": time.time(), "event": payload}) + "\n")


def handle_message_created(payload: dict) -> None:
    msg = payload.get("conversation", {}) and payload or {}
    # Chatwoot agent bot webhook shape
    event_msg = payload.get("id") and payload.get("content") is not None
    message = payload if event_msg else payload.get("message") or payload
    message_type = message.get("message_type")
    # incoming can be 0 or "incoming"
    if message_type not in (0, "incoming", "Incoming"):
        # also check private/outgoing skip
        if str(message_type) != "0":
            return
    content = (message.get("content") or "").strip()
    conversation = payload.get("conversation") or {}
    conversation_id = conversation.get("id") or message.get("conversation_id")
    if not conversation_id:
        return

    text_l = content.lower()
    if "human" in text_l or "agent" in text_l:
        api(
            "POST",
            f"/api/v1/accounts/{ACCOUNT_ID}/conversations/{conversation_id}/messages",
            {
                "content": "Connecting you to a human agent now. Someone from KS Surf will be with you shortly.",
                "message_type": "outgoing",
                "private": False,
            },
        )
        api(
            "POST",
            f"/api/v1/accounts/{ACCOUNT_ID}/conversations/{conversation_id}/toggle_status",
            {"status": "open"},
        )
        return

    reply = (
        "Aloha! Thanks for asking. We usually have 7ft longboards for rent — "
        "walk-ins welcome, or tell me your preferred date/time and I'll note it for the team."
    )
    if content:
        api(
            "POST",
            f"/api/v1/accounts/{ACCOUNT_ID}/conversations/{conversation_id}/messages",
            {"content": reply, "message_type": "outgoing", "private": False},
        )


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        print(f"[bot] {self.address_string()} - {fmt % args}")

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            return json.loads(raw.decode() or "{}")
        except json.JSONDecodeError:
            return {"_raw": raw.decode(errors="replace")}

    def do_GET(self) -> None:  # noqa: N802
        body = json.dumps({"ok": True, "service": "chatwoot-test-bot"}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self) -> None:  # noqa: N802
        payload = self._read_json()
        log_event(payload)
        event = payload.get("event")
        # Reload token in case agent bot was created after start
        global BOT_TOKEN, ENV
        ENV = load_env(ENV_PATH)
        BOT_TOKEN = ENV.get("CW_AGENT_BOT_TOKEN", BOT_TOKEN)

        if event == "message_created":
            try:
                handle_message_created(payload)
            except Exception as exc:  # noqa: BLE001
                log_event({"handler_error": str(exc), "event": event})

        body = b'{"ok":true}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"[bot] listening on http://{HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
