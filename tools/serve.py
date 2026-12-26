#!/usr/bin/env python3
"""文脉本地启动器：只监听本机，零第三方依赖，自动打开浏览器。

用法:
    python tools/serve.py
    python tools/serve.py --port 8320 --no-open
"""
from __future__ import annotations

import argparse
import functools
import http.server
import sys
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    """Serve the site with explicit UTF-8 types and without stale caches during local edits."""
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def already_running(url: str) -> bool:
    try:
        with urllib.request.urlopen(url + "index.html", timeout=0.7) as res:
            body = res.read(5000).lower()
            return res.status == 200 and (b"wenmai" in body or "文脉".encode("utf-8") in body)
    except Exception:
        return False


def main() -> int:
    parser = argparse.ArgumentParser(description="启动文脉四科刷题站")
    parser.add_argument("--port", type=int, default=8320)
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()
    if not (SITE / "index.html").exists():
        print("找不到 site/index.html，请在完整项目目录内运行。", file=sys.stderr)
        return 1
    url = f"http://127.0.0.1:{args.port}/"
    # 已有同站点在运行：直接打开，不重复起服务。
    if args.port == 8320 and already_running(url):
        if not args.no_open:
            webbrowser.open(url)
        print("文脉已在运行：" + url)
        return 0
    handler = functools.partial(QuietHandler, directory=str(SITE))
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    except OSError as exc:
        print(f"端口 {args.port} 无法使用（{exc}）。可换端口：python tools/serve.py --port 8330", file=sys.stderr)
        return 1
    print("文脉 · 四科文学研习站已启动：" + url)
    print("这个窗口就是本地服务器；学习时请保持打开。按 Ctrl+C 可停止。")
    if not args.no_open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
