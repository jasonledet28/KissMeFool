"""Read saved Laces playtest totals and recent events from a paired development device."""
import argparse
import json
import re
import sqlite3
import subprocess
import sys
import tempfile
import time
from contextlib import closing
from pathlib import Path


def device_command(device, *args):
    result = subprocess.run([
        "xcrun", "devicectl", "device", *args, "--device", device,
        "--domain-type", "appDataContainer", "--domain-identifier", "com.KnockKnockGames.Laces",
        "--timeout", "15",
    ], text=True, capture_output=True, timeout=25)
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or result.stdout.strip() or "Device unavailable")
    return result.stdout


def read_snapshot(path):
    # Open only the temporary copy. SQLite reads pending commits from the adjacent WAL.
    with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as db:
        rows = db.execute("SELECT key,value FROM ItemTable WHERE key IN (?,?)",
                          ("laces.playtest.v1", "laces.debug.v1"))
        values = {key: json.loads(value) for key, value in rows}
    if values:
        return {"totals": values.get("laces.playtest.v1"), "events": values.get("laces.debug.v1")}


def fetch(device):
    root = "Library/WebKit"
    listing = device_command(device, "info", "files", "--subdirectory", root)
    # WebKit uses random origin directories. Ignore the empty legacy LocalStorage folder.
    folders = re.findall(r"^\s*((?:[\w.-]+/)*LocalStorage)/localstorage\.sqlite3(?=\s|$)", listing, re.M)
    reports = []
    for folder in sorted(set(folders)):
        if ".." in folder.split("/"):
            continue
        with tempfile.TemporaryDirectory(prefix="laces-playtest-") as temp:
            target = Path(temp) / "snapshot"
            device_command(device, "copy", "from", "--source", f"{root}/{folder}",
                           "--destination", str(target))
            report = read_snapshot(target / "localstorage.sqlite3")
            if report:
                reports.append(report)
    if not reports:
        raise RuntimeError("No saved Laces playtest found. Start a run and wait for a save.")
    if len(reports) > 1:
        raise RuntimeError("Multiple playtest stores found. Cannot identify the active one.")
    return reports[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--device", required=True, help="Name or identifier from xcrun devicectl list devices")
    parser.add_argument("--watch", action="store_true", help="Print changed snapshots until Ctrl-C")
    parser.add_argument("--interval", type=int, default=5, help="Seconds between polls (default 5)")
    args = parser.parse_args()
    if args.interval < 1:
        parser.error("--interval must be at least 1 second")
    previous = None
    while True:
        try:
            report = fetch(args.device)
            if report != previous:
                print(json.dumps(report, indent=None if args.watch else 2), flush=True)
                previous = report
        except (OSError, RuntimeError, ValueError, sqlite3.Error, subprocess.TimeoutExpired) as error:
            print(f"Laces playtest read failed: {error}", file=sys.stderr)
            if not args.watch:
                return 1
            previous = None
        if not args.watch:
            return 0
        time.sleep(args.interval)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        pass
