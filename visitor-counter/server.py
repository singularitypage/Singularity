#!/usr/bin/env python3
"""Singularity visitor counter: unique visitors by a keyed, irreversible IP hash.

No raw IP address, user-agent, cookie or referrer is stored by this service.
It uses only the Python standard library and binds to localhost behind nginx.
"""

from __future__ import annotations

import hashlib
import hmac
import ipaddress
import json
import os
import sqlite3
import threading
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


MOSCOW = timezone(timedelta(hours=3))
DOMAIN = b"singularity-visitors-v1\x00"


def canonical_ip(raw: str) -> str:
    """Return one canonical form per address, including IPv4-mapped IPv6."""
    if not isinstance(raw, str) or not raw.strip():
        raise ValueError("missing IP address")
    try:
        address = ipaddress.ip_address(raw.strip())
    except ValueError as exc:
        raise ValueError("invalid IP address") from exc
    if isinstance(address, ipaddress.IPv6Address) and address.ipv4_mapped:
        address = address.ipv4_mapped
    return str(address)


class VisitorStore:
    def __init__(self, database: str | os.PathLike[str], secret_hex: str):
        try:
            secret = bytes.fromhex(secret_hex.strip())
        except (ValueError, AttributeError) as exc:
            raise ValueError("counter secret must be hexadecimal") from exc
        if len(secret) < 32:
            raise ValueError("counter secret must be at least 32 bytes")
        self._secret = secret
        self._database = str(database)
        self._lock = threading.Lock()
        Path(self._database).parent.mkdir(parents=True, exist_ok=True)
        connection = self._connect()
        try:
            connection.execute("PRAGMA journal_mode=WAL")
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS visitors (
                    ip_hash TEXT PRIMARY KEY NOT NULL CHECK (length(ip_hash) = 64),
                    first_seen INTEGER NOT NULL,
                    last_seen INTEGER NOT NULL
                ) WITHOUT ROWID;
                CREATE TABLE IF NOT EXISTS daily_visitors (
                    day TEXT NOT NULL,
                    ip_hash TEXT NOT NULL CHECK (length(ip_hash) = 64),
                    PRIMARY KEY (day, ip_hash)
                ) WITHOUT ROWID;
                """
            )
        finally:
            connection.close()

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self._database, timeout=4.0)
        connection.execute("PRAGMA busy_timeout=4000")
        connection.execute("PRAGMA synchronous=NORMAL")
        return connection

    def _fingerprint(self, raw_ip: str) -> str:
        address = canonical_ip(raw_ip)
        return hmac.new(self._secret, DOMAIN + address.encode("ascii"), hashlib.sha256).hexdigest()

    def record(self, raw_ip: str, now: datetime | None = None) -> dict[str, object]:
        """Register this IP once. Repeated requests update recency only."""
        fingerprint = self._fingerprint(raw_ip)
        moment = now or datetime.now(MOSCOW)
        if moment.tzinfo is None:
            raise ValueError("timezone-aware datetime required")
        moment = moment.astimezone(MOSCOW)
        epoch = int(moment.timestamp())
        day = moment.date().isoformat()
        with self._lock:
            connection = self._connect()
            try:
                connection.execute("BEGIN IMMEDIATE")
                connection.execute(
                    """
                    INSERT INTO visitors (ip_hash, first_seen, last_seen)
                    VALUES (?, ?, ?)
                    ON CONFLICT(ip_hash) DO UPDATE SET last_seen = excluded.last_seen
                    """,
                    (fingerprint, epoch, epoch),
                )
                connection.execute(
                    "INSERT OR IGNORE INTO daily_visitors (day, ip_hash) VALUES (?, ?)",
                    (day, fingerprint),
                )
                total = connection.execute("SELECT COUNT(*) FROM visitors").fetchone()[0]
                today = connection.execute(
                    "SELECT COUNT(*) FROM daily_visitors WHERE day = ?", (day,)
                ).fetchone()[0]
                connection.commit()
            except Exception:
                connection.rollback()
                raise
            finally:
                connection.close()
        return {"ok": True, "unique": int(total), "today": int(today)}


class CounterHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, address: tuple[str, int], store: VisitorStore):
        self.store = store
        super().__init__(address, CounterHandler)


class CounterHandler(BaseHTTPRequestHandler):
    server_version = "SingularityCounter/1.0"
    sys_version = ""

    def log_message(self, _format: str, *args: object) -> None:
        # Deliberately do not write visitor addresses or headers into logs.
        return

    def _json(self, status: int, payload: dict[str, object], extra: dict[str, str] | None = None) -> None:
        data = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra:
            for name, value in extra.items():
                self.send_header(name, value)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:  # noqa: N802
        path = urlsplit(self.path).path
        if path == "/healthz":
            self._json(200, {"ok": True})
            return
        self._json(405, {"ok": False, "error": "POST only"}, {"Allow": "POST"})

    def do_POST(self) -> None:  # noqa: N802
        if urlsplit(self.path).path != "/visits":
            self._json(404, {"ok": False, "error": "not found"})
            return
        # The backend listens on loopback only; nginx overwrites this header
        # with $remote_addr before proxying (never accept it from clients).
        address = self.headers.get("X-Real-IP", "")
        try:
            # The browser sends no body. Drain a small body if a client sends one.
            try:
                length = int(self.headers.get("Content-Length", "0") or "0")
            except ValueError:
                length = -1
            if length < 0 or length > 1024:
                self._json(400, {"ok": False, "error": "bad request"})
                return
            if length:
                self.rfile.read(length)
            stats = self.server.store.record(address)  # type: ignore[attr-defined]
        except ValueError:
            self._json(400, {"ok": False, "error": "invalid visitor address"})
            return
        except Exception:
            self._json(503, {"ok": False, "error": "counter temporarily unavailable"})
            return
        self._json(200, stats)


def main() -> None:
    database = os.environ.get("VISITS_DB_PATH", "/var/lib/singularity-counter/visits.sqlite3")
    secret = os.environ.get("VISITS_HMAC_SECRET", "")
    host = os.environ.get("VISITS_HOST", "127.0.0.1")
    port = int(os.environ.get("VISITS_PORT", "8790"))
    if host not in {"127.0.0.1", "::1", "localhost"}:
        raise SystemExit("VISITS_HOST must be loopback")
    store = VisitorStore(database, secret)
    server = CounterHTTPServer((host, port), store)
    try:
        server.serve_forever(poll_interval=0.5)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
