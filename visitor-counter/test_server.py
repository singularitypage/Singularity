#!/usr/bin/env python3
from __future__ import annotations

import json
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

from server import MOSCOW, CounterHTTPServer, VisitorStore


SECRET = bytes(range(32)).hex()


class StoreTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.db = Path(self.tmp.name) / "visits.sqlite3"
        self.store = VisitorStore(self.db, SECRET)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_same_ip_is_counted_once(self) -> None:
        now = datetime(2026, 12, 23, 20, 0, tzinfo=timezone.utc)
        self.assertEqual(self.store.record("203.0.113.7", now), {"ok": True, "unique": 1, "today": 1})
        self.assertEqual(self.store.record("203.0.113.7", now + timedelta(minutes=3)), {"ok": True, "unique": 1, "today": 1})

    def test_distinct_ips_and_ipv4_mapped_ipv6(self) -> None:
        now = datetime(2026, 12, 23, 20, 0, tzinfo=timezone.utc)
        self.store.record("203.0.113.7", now)
        self.assertEqual(self.store.record("198.51.100.42", now)["unique"], 2)
        self.assertEqual(self.store.record("::ffff:203.0.113.7", now)["unique"], 2)
        self.assertEqual(self.store.record("2001:db8::1", now), {"ok": True, "unique": 3, "today": 3})

    def test_moscow_midnight_and_persistence(self) -> None:
        # 23:59:59 MSK on Dec 23, then 00:00:01 MSK on Dec 24.
        first = datetime(2026, 12, 23, 23, 59, 59, tzinfo=MOSCOW)
        self.assertEqual(self.store.record("203.0.113.7", first), {"ok": True, "unique": 1, "today": 1})
        reopened = VisitorStore(self.db, SECRET)
        self.assertEqual(reopened.record("203.0.113.7", first + timedelta(seconds=2)), {"ok": True, "unique": 1, "today": 1})
        self.assertEqual(reopened.record("198.51.100.42", first + timedelta(seconds=2)), {"ok": True, "unique": 2, "today": 2})

    def test_only_keyed_hashes_are_persisted(self) -> None:
        self.store.record("203.0.113.7")
        raw = self.db.read_bytes()
        self.assertNotIn(b"203.0.113.7", raw)
        import sqlite3
        connection = sqlite3.connect(self.db)
        try:
            stored = connection.execute("SELECT ip_hash FROM visitors").fetchone()[0]
            rows = connection.execute("SELECT * FROM daily_visitors").fetchall()
        finally:
            connection.close()
        self.assertEqual(len(stored), 64)
        self.assertEqual(len(rows[0][1]), 64)
        self.assertNotEqual(stored, __import__("hashlib").sha256(b"203.0.113.7").hexdigest())
        # Different server keys cannot correlate the same visitor.
        other = VisitorStore(Path(self.tmp.name) / "other.sqlite3", ("ab" * 32))
        other.record("203.0.113.7")
        connection = sqlite3.connect(Path(self.tmp.name) / "other.sqlite3")
        try:
            self.assertNotEqual(stored, connection.execute("SELECT ip_hash FROM visitors").fetchone()[0])
        finally:
            connection.close()

    def test_invalid_address_and_secret_rejected(self) -> None:
        for bad in ["", "not-an-ip", "203.0.113.7, 198.51.100.42"]:
            with self.assertRaises(ValueError):
                self.store.record(bad)
        with self.assertRaises(ValueError):
            VisitorStore(self.db, "1234")


class HttpTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.server = CounterHTTPServer(("127.0.0.1", 0), VisitorStore(Path(self.tmp.name) / "db.sqlite3", SECRET))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.server.server_port}"

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)
        self.tmp.cleanup()

    def request(self, path: str, method: str = "GET", ip: str | None = None):
        headers = {"X-Real-IP": ip} if ip else {}
        request = urllib.request.Request(self.base + path, method=method, headers=headers)
        try:
            with urllib.request.urlopen(request, timeout=3) as response:
                return response.status, json.loads(response.read())
        except urllib.error.HTTPError as error:
            return error.code, json.loads(error.read())

    def test_endpoint_counts_and_caches_nothing(self) -> None:
        self.assertEqual(self.request("/visits", "POST", "203.0.113.7"), (200, {"ok": True, "unique": 1, "today": 1}))
        self.assertEqual(self.request("/visits", "POST", "203.0.113.7"), (200, {"ok": True, "unique": 1, "today": 1}))
        self.assertEqual(self.request("/visits", "POST", "198.51.100.42"), (200, {"ok": True, "unique": 2, "today": 2}))
        self.assertEqual(self.request("/visits", "POST"), (400, {"ok": False, "error": "invalid visitor address"}))
        self.assertEqual(self.request("/visits")[0], 405)
        self.assertEqual(self.request("/healthz"), (200, {"ok": True}))


if __name__ == "__main__":
    unittest.main(verbosity=2)
