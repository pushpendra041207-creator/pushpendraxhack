"""
GrievanceIQ Optional Python + SQLite Backend Server
Run with: python server.py
Uses only Python's built-in http.server and sqlite3 (no pip install needed).
"""

import json
import os
import sqlite3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

PORT = 8000
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
SEED_JSON = os.path.join(ROOT_DIR, "database", "grievanceiq.json")
SQLITE_DB = os.path.join(ROOT_DIR, "database", "grievanceiq.db")


def init_db():
    conn = sqlite3.connect(SQLITE_DB)
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS complaints (
            id TEXT PRIMARY KEY,
            summary TEXT NOT NULL,
            location TEXT NOT NULL,
            category TEXT NOT NULL,
            cluster TEXT NOT NULL,
            repeat_count INTEGER NOT NULL,
            severity TEXT NOT NULL,
            status TEXT NOT NULL,
            reported TEXT NOT NULL,
            root_cause TEXT NOT NULL,
            preventive_action TEXT NOT NULL,
            created_at INTEGER DEFAULT (strftime('%s','now'))
        )
        """
    )
    cur.execute("SELECT COUNT(*) FROM complaints")
    if cur.fetchone()[0] == 0 and os.path.exists(SEED_JSON):
        with open(SEED_JSON, "r", encoding="utf-8") as f:
            seed = json.load(f)
        for idx, c in enumerate(seed.get("complaints", [])):
            cur.execute(
                """
                INSERT INTO complaints
                (id, summary, location, category, cluster, repeat_count, severity, status, reported, root_cause, preventive_action, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    c["id"], c["summary"], c["location"], c["category"],
                    c["cluster"], c["repeatCount"], c["severity"], c["status"],
                    c["reported"], c["rootCause"], c["preventiveAction"], 1000 - idx
                ),
            )
    conn.commit()
    conn.close()


def infer_pattern(summary: str, category: str):
    text = summary.lower()
    if any(k in text for k in ("wifi", "wi-fi", "internet", "network")):
        return (
            "Evening Wi-Fi Congestion",
            "Peak-hour bandwidth saturation and DHCP lease exhaustion in hostel blocks.",
            "Deploy secondary dual-band APs and expand DHCP subnet capacity.",
            True,
        )
    if any(k in text for k in ("water", "cooler", "mess", "food")):
        return (
            "RO Filter Maintenance Delay",
            "Overdue RO filter maintenance and missing automated hygiene checklists.",
            "Enforce bi-weekly TDS checks with QR-code inspection logs.",
            True,
        )
    if any(k in text for k in ("portal", "exam", "upload", "erp")):
        return (
            "Portal Peak-Hour Timeout",
            "Synchronous large file uploads blocking server worker threads near deadlines.",
            "Enable client-side PDF compression and async object-storage uploads.",
            True,
        )
    if any(k in text for k in ("ac", "lab", "power", "socket")):
        return (
            "Lab Load & HVAC Fault",
            "High electrical load on aging lab sub-panels during afternoon sessions.",
            "Dedicate a 63A HVAC line and perform monthly electrical load audits.",
            True,
        )
    if any(k in text for k in ("bus", "shuttle", "transport", "late")):
        return (
            "Morning Shuttle Bottleneck",
            "Single-bus schedule overlapping with peak morning highway congestion.",
            "Advance morning departure by 15 minutes and add a peak-hour backup shuttle.",
            True,
        )
    return (
        f"{category} New Pattern",
        "Under initial investigation — queued for repeat-pattern correlation.",
        "Monitor incoming reports over the next 7 days for recurring signatures.",
        False,
    )


class GrievanceHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/dashboard":
            conn = sqlite3.connect(SQLITE_DB)
            conn.row_factory = sqlite3.Row
            rows = conn.execute("SELECT * FROM complaints ORDER BY created_at DESC").fetchall()
            conn.close()
            complaints = [
                {
                    "id": r["id"],
                    "summary": r["summary"],
                    "location": r["location"],
                    "category": r["category"],
                    "cluster": r["cluster"],
                    "repeatCount": r["repeat_count"],
                    "severity": r["severity"],
                    "status": r["status"],
                    "reported": r["reported"],
                    "rootCause": r["root_cause"],
                    "preventiveAction": r["preventive_action"],
                }
                for r in rows
            ]
            with open(SEED_JSON, "r", encoding="utf-8") as f:
                seed = json.load(f)
            self.send_json(
                200,
                {
                    "complaints": complaints,
                    "patterns": seed.get("patterns", []),
                    "actions": seed.get("actions", []),
                    "kpi": {
                        "total": len(complaints) + 139,
                        "recurring": sum(1 for c in complaints if c["repeatCount"] >= 5) + 56,
                        "critical": sum(1 for c in complaints if c["severity"] == "Critical") + 8,
                        "rootCauses": 9,
                    },
                },
            )
            return
        if path == "/":
            self.path = "/landing.html"
        return super().do_GET()

    def do_POST(self):
        if urlparse(self.path).path == "/api/complaints":
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            cluster, root_cause, preventive_action, matched = infer_pattern(
                data["summary"], data["category"]
            )
            conn = sqlite3.connect(SQLITE_DB)
            count = conn.execute("SELECT COUNT(*) FROM complaints").fetchone()[0]
            new_id = f"GRV-2026-{140 + count}"
            status = "Pattern Linked" if matched else "Investigating"
            conn.execute(
                """
                INSERT INTO complaints
                (id, summary, location, category, cluster, repeat_count, severity, status, reported, root_cause, preventive_action, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%s','now'))
                """,
                (
                    new_id, data["summary"], data["location"], data["category"],
                    cluster, 1, data["severity"], status, "Just now", root_cause, preventive_action
                ),
            )
            conn.commit()
            conn.close()
            self.send_json(
                201,
                {
                    "matched": matched,
                    "complaint": {
                        "id": new_id,
                        "summary": data["summary"],
                        "location": data["location"],
                        "category": data["category"],
                        "cluster": cluster,
                        "repeatCount": 1,
                        "severity": data["severity"],
                        "status": status,
                        "reported": "Just now",
                        "rootCause": root_cause,
                        "preventiveAction": preventive_action,
                    },
                },
            )


if __name__ == "__main__":
    init_db()
    print(f"GrievanceIQ Python + SQLite server running at http://localhost:{PORT}/landing.html")
    ThreadingHTTPServer(("localhost", PORT), GrievanceHandler).serve_forever()
