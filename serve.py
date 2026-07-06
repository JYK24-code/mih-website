#!/usr/bin/env python3
"""Tiny static server for local preview: python3 serve.py, then open http://localhost:4173"""
import os
import http.server
import socketserver

os.chdir(os.path.dirname(os.path.abspath(__file__)))

PORT = 4173


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


with socketserver.TCPServer(("", PORT), Handler) as httpd:
    httpd.allow_reuse_address = True
    print(f"Serving MIH website at http://localhost:{PORT}")
    httpd.serve_forever()
