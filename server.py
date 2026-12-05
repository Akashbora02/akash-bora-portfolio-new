#!/usr/bin/env python3
"""
Local Dev Server for Akash Bora Portfolio
Serves static assets, handles /ab/mydashboard routes with noindex/no-store headers,
returns 404 for legacy /admin paths, and mocks/proxies Vercel serverless /api/ endpoints.
"""

import http.server
import socketserver
import json
import urllib.parse
import os
import sys
import datetime
import secrets
import hmac
import hashlib
import subprocess
import html

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
SESSION_SECRET = os.environ.get('SESSION_SECRET') or secrets.token_hex(32)
ACTIVE_COOKIE_NAME = 'ab_admin_session'

# Local mock in-memory database for inquiries during local testing
LOCAL_DB = [
    {
        "id": "inq_sample_01",
        "name": "Sarah Jenkins (Senior Talent Partner)",
        "email": "sarah.jenkins@cloudscale.io",
        "subject": "Staff Cloud & DevOps Engineer Opportunity",
        "topic": "Full-time DevOps Role",
        "message": "Hi Akash, we reviewed your AWS Solutions Architect Professional credential and ArgoCD GitOps architecture. We would love to discuss our high-growth platform engineering role with you!",
        "status": "unread",
        "createdAt": datetime.datetime.now().isoformat()
    }
]


def verify_passcode_via_lib(passcode: str) -> bool:
    env_pass = os.environ.get('ADMIN_PASSCODE') or os.environ.get('ADMIN_KEY')
    if env_pass:
        return hmac.compare_digest(passcode.encode('utf-8'), env_pass.encode('utf-8'))
    try:
        proc = subprocess.run(
            ['node', '-e', 'const { verifyPasscode } = require("./lib/security"); process.stdout.write(verifyPasscode(process.argv[1]) ? "1" : "0");', passcode],
            cwd=DIRECTORY,
            capture_output=True,
            text=True,
            timeout=5
        )
        return proc.returncode == 0 and proc.stdout.strip() == '1'
    except Exception:
        return False


def create_session_token() -> str:
    exp = str(int(datetime.datetime.now(datetime.timezone.utc).timestamp()) + 900)
    sig = hmac.new(SESSION_SECRET.encode('utf-8'), exp.encode('utf-8'), hashlib.sha256).hexdigest()
    return f"{exp}.{sig}"


def verify_session_token(token: str) -> bool:
    if not token or '.' not in token:
        return False
    parts = token.split('.', 1)
    exp, sig = parts[0], parts[1]
    try:
        if int(datetime.datetime.now(datetime.timezone.utc).timestamp()) > int(exp):
            return False
    except ValueError:
        return False
    expected = hmac.new(SESSION_SECRET.encode('utf-8'), exp.encode('utf-8'), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected)


class PortfolioHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def _get_allowed_origin(self):
        origin = self.headers.get('Origin', '')
        if origin.startswith('http://localhost:') or origin.startswith('http://127.0.0.1:'):
            return origin
        return ''

    def _send_security_headers(self, no_index=False):
        origin = self._get_allowed_origin()
        if origin:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Access-Control-Allow-Credentials', 'true')
            self.send_header('Vary', 'Origin')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        if no_index:
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, private')
            self.send_header('Pragma', 'no-cache')
            self.send_header('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet')
            self.send_header('Referrer-Policy', 'no-referrer')

    def _is_authorized(self) -> bool:
        cookie_hdr = self.headers.get('Cookie', '')
        for part in cookie_hdr.split(';'):
            part = part.strip()
            if part.startswith(ACTIVE_COOKIE_NAME + '='):
                token = urllib.parse.unquote(part.split('=', 1)[1])
                if verify_session_token(token):
                    return True
        auth_hdr = self.headers.get('Authorization', '')
        if auth_hdr.startswith('Bearer '):
            if verify_session_token(auth_hdr[7:].strip()):
                return True
        return False

    def end_headers(self):
        parsed_path = urllib.parse.urlparse(getattr(self, 'path', '')).path
        no_index = parsed_path.startswith('/ab/') or parsed_path.startswith('/api/')
        self._send_security_headers(no_index=no_index)
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        self._inject_noindex = path.startswith('/ab/') or path.startswith('/api/')

        # Block legacy /admin and internal /lib/ paths
        if path in ('/admin', '/admin/', '/admin.html') or path.startswith('/admin/') or path.startswith('/lib/'):
            self.send_error(404, 'Not Found')
            return

        # Clean /ab/mydashboard route redirect
        if path == '/ab/mydashboard':
            self.send_response(301)
            self.send_header('Location', '/ab/mydashboard/')
            self.end_headers()
            return

        # API: Auth status check
        if path == '/api/auth':
            ok = self._is_authorized()
            self.send_response(200 if ok else 401)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"authenticated": ok}).encode('utf-8'))
            return

        # API: DB Status (Protected)
        if path == '/api/db-status':
            if not self._is_authorized():
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Unauthorized"}).encode('utf-8'))
                return
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            res = {
                "connected": True,
                "database": "neondb",
                "envDetected": "LOCAL_MOCK",
                "totalInquiries": len(LOCAL_DB),
                "latencyMs": 12,
                "version": "PostgreSQL 16 (Local Mock)",
                "timestamp": datetime.datetime.now().isoformat()
            }
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # API: Messages (Protected)
        if path == '/api/messages':
            if not self._is_authorized():
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Unauthorized access"}).encode('utf-8'))
                return
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            res = {
                "success": True,
                "source": "postgresql",
                "database": "neondb",
                "messages": LOCAL_DB
            }
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # Resolve clean URLs matching Vercel cleanUrls/trailingSlash:false
        clean_rel = path.lstrip('/')
        if path in ('/projects', '/blog'):
            self.path = f'/{clean_rel}/index.html'
        elif clean_rel and not clean_rel.endswith('/') and '.' not in os.path.basename(clean_rel):
            html_candidate = os.path.join(DIRECTORY, clean_rel + '.html')
            if os.path.isfile(html_candidate):
                self.path = f'/{clean_rel}.html'

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        self._inject_noindex = True
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(min(content_length, 65536))

        # API: Auth
        if path == '/api/auth':
            try:
                data = json.loads(body.decode('utf-8'))
                passcode = str(data.get('passcode', ''))
                is_valid = verify_passcode_via_lib(passcode)
                self.send_response(200 if is_valid else 401)
                self.send_header('Content-Type', 'application/json')
                if is_valid:
                    token = create_session_token()
                    self.send_header(
                        'Set-Cookie',
                        f"{ACTIVE_COOKIE_NAME}={urllib.parse.quote(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=900"
                    )
                self.end_headers()
                res = {
                    "success": is_valid,
                    "message": "Authenticated" if is_valid else "Invalid security passcode"
                }
                self.wfile.write(json.dumps(res).encode('utf-8'))
            except Exception:
                self.send_response(400)
                self.end_headers()
            return

        # API: Contact
        if path == '/api/contact':
            try:
                data = json.loads(body.decode('utf-8'))
                if data.get('website'):
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({"success": True}).encode('utf-8'))
                    return
                new_inq = {
                    "id": "inq_" + str(int(datetime.datetime.now().timestamp() * 1000)),
                    "name": html.escape(str(data.get("name", "Recruiter"))[:120]),
                    "email": str(data.get("email", ""))[:180],
                    "subject": html.escape(str(data.get("subject", "Inquiry"))[:200]),
                    "topic": html.escape(str(data.get("topic", "General Inquiry"))[:100]),
                    "message": html.escape(str(data.get("message", ""))[:4000]),
                    "status": "unread",
                    "createdAt": datetime.datetime.now().isoformat()
                }
                LOCAL_DB.insert(0, new_inq)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                res = {
                    "success": True,
                    "message": "Message saved (local mock)",
                    "data": new_inq
                }
                self.wfile.write(json.dumps(res).encode('utf-8'))
            except Exception:
                self.send_response(400)
                self.end_headers()
            return

        self.send_response(404)
        self.end_headers()

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)
        self._inject_noindex = True

        if path == '/api/auth':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Set-Cookie', f"{ACTIVE_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "message": "Signed out"}).encode('utf-8'))
            return

        if path == '/api/messages':
            if not self._is_authorized():
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Unauthorized access"}).encode('utf-8'))
                return
            if query.get('clearAll', [''])[0] == 'true':
                if self.headers.get('X-Confirm-Action') != 'WIPE_ALL_INQUIRIES':
                    self.send_response(400)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({"error": "Missing wipe confirmation header"}).encode('utf-8'))
                    return
                LOCAL_DB.clear()
            elif 'id' in query:
                del_id = query['id'][0]
                LOCAL_DB[:] = [m for m in LOCAL_DB if m['id'] != del_id]

            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            res = {"success": True, "message": "Inquiry record(s) deleted"}
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        self.send_response(404)
        self.end_headers()

    def do_PATCH(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        self._inject_noindex = True
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(min(content_length, 8192))

        if path == '/api/messages':
            if not self._is_authorized():
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Unauthorized access"}).encode('utf-8'))
                return
            try:
                data = json.loads(body.decode('utf-8'))
                target_id = data.get('id')
                new_status = data.get('status')
                if new_status not in ('unread', 'replied'):
                    self.send_response(400)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({"error": "Invalid status"}).encode('utf-8'))
                    return
                for m in LOCAL_DB:
                    if m['id'] == target_id:
                        m['status'] = new_status
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                res = {"success": True, "message": "Status updated"}
                self.wfile.write(json.dumps(res).encode('utf-8'))
            except Exception:
                self.send_response(400)
                self.end_headers()
            return

        self.send_response(404)
        self.end_headers()

    def do_OPTIONS(self):
        self._inject_noindex = True
        self.send_response(204)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Confirm-Action')
        self.end_headers()


if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('', PORT), PortfolioHandler) as httpd:
        print(f"=== Akash Bora Portfolio Dev Server Running on http://localhost:{PORT} ===")
        print(f"• Main Portfolio:  http://localhost:{PORT}/")
        print(f"• Admin Portal:    http://localhost:{PORT}/ab/mydashboard/")
        print("• Auth Mode:       Server-enforced HttpOnly HMAC cookie session")
        httpd.serve_forever()
