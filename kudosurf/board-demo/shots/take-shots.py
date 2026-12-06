#!/usr/bin/env python3
"""Headless 1440x900 proof shots for the KS board demo UI. No secrets."""
from __future__ import annotations

import http.server
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        pass


def main() -> None:
    httpd = socketserver.TCPServer(("127.0.0.1", 0), Handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}/shots/preview.html"

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto(base, wait_until="networkidle")
        page.wait_for_function("window.__ksShotReady === true")
        # Some unread dots only — mark a few cards as already opened.
        page.evaluate(
            """() => {
              localStorage.setItem('ks-board-demo-ui-v1', JSON.stringify({
                opened: {
                  'demo-site-hours': true,
                  'demo-wa-repair': true,
                  'demo-msgr-fins': true,
                  'demo-email-consign': true
                },
                assignee: {},
                topic: {}
              }));
            }"""
        )
        page.reload(wait_until="networkidle")
        page.wait_for_function("window.__ksShotReady === true")
        page.wait_for_timeout(300)

        # Open board, all channels, nothing selected: three columns + empty reading pane.
        hint = "Select a card to read the thread and send a reply."
        assert page.inner_text("#card-detail.is-empty").strip() == hint
        assert page.locator(".filterbar ~ p").count() == 0
        all_path = OUT / "board-all-1440x900.png"
        page.screenshot(path=str(all_path), full_page=False)
        empty_path = OUT / "board-empty-pane-1440x900.png"
        page.screenshot(path=str(empty_path), full_page=False)

        # Topic dropdown in use (on the filter row).
        page.select_option("#topic-filter", "Surfboard")
        page.wait_for_timeout(250)
        filtered_path = OUT / "board-filtered-1440x900.png"
        page.screenshot(path=str(filtered_path), full_page=False)

        page.select_option("#topic-filter", "all")
        page.click("#owner-overview-toggle")
        page.wait_for_function(
            "window.__ksBoardState && window.__ksBoardState.ownerOverview === true"
        )
        page.wait_for_selector("#owner-overview .ov-tiles")
        page.wait_for_timeout(250)
        overview_path = OUT / "board-owner-overview-1440x900.png"
        page.screenshot(path=str(overview_path), full_page=False)

        # Back to the inbox, open the surfboard lead-flow thread.
        page.click("#overview-back")
        page.wait_for_timeout(150)
        page.click('article.card[data-id="demo-surfboard-hot"]')
        page.wait_for_selector("#card-detail .thread")
        page.wait_for_timeout(300)
        thread_path = OUT / "board-surfboard-thread-1440x900.png"
        page.screenshot(path=str(thread_path), full_page=False)

        browser.close()
    httpd.shutdown()
    for path in (all_path, empty_path, filtered_path, overview_path, thread_path):
        print("wrote", path)


if __name__ == "__main__":
    main()
