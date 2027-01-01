"""Offline checks for read-playtest.py. No connected device required."""
import io
import json
import runpy
import sqlite3
import tempfile
import unittest
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
from unittest.mock import patch

reader = runpy.run_path(str(Path(__file__).with_name("read-playtest.py")))
base = dict(distance=70, height=110, shoes=150, joystick=100, jump=100)
settings = dict(distance=170, height=140, shoes=70, joystick=75, jump=150)
row = dict(at=1800000000000, version="2.18.913", device="phone", settings=settings, base=base)


class ReaderTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "localstorage.sqlite3"
        self.db = sqlite3.connect(self.path)
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA journal_mode=WAL")
        self.db.execute("CREATE TABLE ItemTable(key TEXT PRIMARY KEY, value BLOB)")

    def save(self, key, value):
        payload = value if isinstance(value, bytes) else json.dumps(value).encode("utf-16le")
        self.db.execute("INSERT OR REPLACE INTO ItemTable VALUES (?,?)", (key, payload))
        self.db.commit()

    def snapshot(self):
        return reader["read_snapshot"](self.path)

    def test_legacy_and_invalid(self):
        self.save("laces.playtest.v1", {"plays": 1})
        self.save("laces.debug.v1", [{"kind": "zoom"}])
        legacy = dict(totals={"plays": 1}, events=[{"kind": "zoom"}], defaults=None)
        self.assertEqual(self.snapshot(), legacy)
        for invalid in [b"\xff", b"{", [], {}, dict(row, device="desktop"), dict(row, at=True),
                        dict(row, at=0), dict(row, version=913), dict(row, version="oops"),
                        dict(row, settings=None), dict(row, base={})]:
            self.save("laces.defaults.v1", invalid)
            self.assertEqual(self.snapshot(), legacy)
        for field, (low, high) in reader["LIMITS"].items():
            for value in (low-5, high+5, low+1, low+0.5, str(low), True):
                for key in ("settings", "base"):
                    self.save("laces.defaults.v1", dict(row, **{key: dict(base, **{field: value})}))
                    self.assertEqual(self.snapshot(), legacy)

    def test_inactive_opacity(self):
        for value in (5, 15, 100):
            current = dict(row, base=dict(base, runOpacity=15), settings=dict(settings, runOpacity=value))
            self.save("laces.defaults.v1", current)
            self.assertEqual(self.snapshot()["defaults"], current)
        self.save("laces.defaults.v1", dict(current, settings=settings))
        self.assertIsNone(self.snapshot())

    def test_run_speed(self):
        current = dict(row, base=dict(base, runSpeed=150), settings=dict(settings, runSpeed=215))
        self.save("laces.defaults.v1", current)
        self.assertEqual(self.snapshot()["defaults"], current)
        self.save("laces.defaults.v1", dict(current, settings=settings))
        self.assertIsNone(self.snapshot())

    def test_sizes_and_insets(self):
        sizes = dict(pocket=75, watch=150)
        insets = dict(pocketTop=0, pocketEdge=200, watchTop=5, watchEdge=195)
        full = dict(sizes, **insets, runSpeed=150)
        for additions in ({}, sizes, dict(sizes, runSpeed=250), full, dict(full, pocketEdge=-100, watchEdge=-45)):
            current = dict(row, base=dict(base, **dict.fromkeys(additions, 100)),
                           settings=dict(settings, **additions))
            self.save("laces.defaults.v1", current)
            self.assertEqual(self.snapshot()["defaults"], current)
        current = dict(row, base=dict(base, **dict.fromkeys(full, 100)), settings=dict(settings, **full))
        for field in full:
            for key in ("settings", "base"):
                partial = dict(current[key])
                del partial[field]
                self.save("laces.defaults.v1", dict(current, **{key: partial}))
                self.assertIsNone(self.snapshot())
                low, high = reader["LIMITS"][field]
                for value in (low-5, high+5, low+1, True, str(low)):
                    invalid = dict(partial, **{field: value})
                    self.save("laces.defaults.v1", dict(current, **{key: invalid}))
                    self.assertIsNone(self.snapshot())
        for fields in (dict(watch=100), insets, dict(sizes, pocketEdge=100)):
            self.save("laces.defaults.v1", dict(row, base=dict(base, **fields),
                                               settings=dict(settings, **fields)))
            self.assertIsNone(self.snapshot())

    def test_control_positions(self):
        offsets = dict(joystickX=-100, joystickY=5, jumpX=100, jumpY=-5, runX=0, runY=75)
        hud = dict(runSpeed=150, pocket=120, pocketTop=90, pocketEdge=-100,
                   watch=130, watchTop=65, watchEdge=0)
        older = dict(row, base=dict(base, **hud), settings=dict(settings, **hud))
        self.save("laces.defaults.v1", older)
        self.assertEqual(self.snapshot()["defaults"], older)
        for device in ("phone", "tablet"):
            current = dict(older, device=device, settings=dict(older["settings"], **offsets),
                           base=dict(older["base"], **dict.fromkeys(offsets, 0)))
            self.save("laces.defaults.v1", current)
            self.assertEqual(self.snapshot()["defaults"], current)
        for name in ("settings", "base"):
            self.save("laces.defaults.v1", dict(current, **{name: older[name]}))
            self.assertIsNone(self.snapshot())
            for field in offsets:
                partial = current[name].copy()
                del partial[field]
                self.save("laces.defaults.v1", dict(current, **{name: partial}))
                self.assertIsNone(self.snapshot())
                for value in (-105, 105, 1, -1, 0.5, "0", False, None):
                    invalid = dict(partial, **{field: value})
                    self.save("laces.defaults.v1", dict(current, **{name: invalid}))
                    self.assertIsNone(self.snapshot())

    def test_output(self):
        self.save("other", {"secret": "omitted"})
        self.save("laces.defaults.v1", dict(row, extra=True, settings=dict(settings, extra=True)))
        first = self.snapshot()
        self.assertEqual(first, dict(totals=None, events=None, defaults=row))
        self.save("laces.defaults.v1", dict(row, device="tablet", at=row["at"]+1))
        latest = self.snapshot()
        self.assertEqual(latest["defaults"]["device"], "tablet")
        for watch in (False, True):
            output = io.StringIO()
            argv = ["reader", "--device", "mock"] + (["--watch"] if watch else [])
            with redirect_stdout(output), patch("sys.argv", argv), patch("time.sleep"), \
                    patch.dict(reader["main"].__globals__, fetch=unittest.mock.Mock(
                        side_effect=[first, first, latest, KeyboardInterrupt])):
                if watch:
                    self.assertRaises(KeyboardInterrupt, reader["main"])
                    self.assertEqual([json.loads(s) for s in output.getvalue().splitlines()], [first, latest])
                else:
                    self.assertEqual(reader["main"](), 0)
                    self.assertEqual(json.loads(output.getvalue()), first)

    def test_native_when_webkit_is_unavailable(self):
        place = dict(at=1000, version="2.18.934", phase="transfer",
                     **{"from": "Subway Station", "to": "Royal Express"})
        stop = dict(at=1500, event="webTermination", background=False, location=place)
        def copy(device, *args):
            self.assertEqual(args[:4], ("copy", "from", "--source",
                                        "Library/Application Support/laces-locations-v1.json"))
            Path(args[-1]).write_text(json.dumps(dict(background=False, history=[stop])))

        with patch.dict(reader["fetch"].__globals__, device_command=copy,
                        fetch_webkit=unittest.mock.Mock(side_effect=sqlite3.Error())), redirect_stderr(io.StringIO()):
            self.assertEqual(reader["fetch"]("mock"),
                             dict(totals=None, events=None, defaults=None,
                                  diagnostics=dict(current=None, background=False, history=[stop])))

    def test_independent_location_snapshot(self):
        legacy = dict(totals={"plays": 1}, defaults=None, events=None)
        def copy(device, *args):
            Path(args[-1]).write_text(content)

        with patch.dict(reader["fetch"].__globals__, device_command=copy,
                        fetch_webkit=lambda device: legacy.copy()):
            for content in ("", "{", "null", "{}", '{"history":{}}', " " * 140000):
                self.assertEqual(reader["fetch"]("mock"), legacy)
            content = json.dumps(dict(current=None, background=False, history=list(range(30))))
            report = reader["fetch"]("mock")
            self.assertEqual(report["totals"], legacy["totals"])
            self.assertEqual(report["diagnostics"]["history"], list(range(6, 30)))
        with patch.dict(reader["fetch"].__globals__, device_command=unittest.mock.Mock(side_effect=RuntimeError()),
                        fetch_webkit=lambda device: legacy.copy()):
            self.assertEqual(reader["fetch"]("mock"), legacy)


if __name__ == "__main__":
    unittest.main()
