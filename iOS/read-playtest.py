"""Read playtest totals, recent events, location diagnostics and defaults from a paired device."""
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


# Match Mac/device-settings.js. Never silently substitute a different setting.
OFFSETS = ("joystickX", "joystickY", "jumpX", "jumpY", "runX", "runY")
LIMITS = {"distance": (70, 170), "height": (70, 140), "shoes": (70, 150),
          "joystick": (75, 150), "jump": (75, 150), "runSpeed": (100, 250), "runOpacity": (5, 100),
          "pocket": (75, 150), "watch": (75, 150),
          "pocketTop": (0, 200), "pocketEdge": (-100, 200),
          "watchTop": (0, 200), "watchEdge": (-100, 200),
          **dict.fromkeys(OFFSETS, (-100, 100))}
SIZES = {"pocket", "watch"}
INSETS = {"pocketTop", "pocketEdge", "watchTop", "watchEdge"}


def read_defaults(row):
    if not isinstance(row, dict):
        return None
    at, version, device = row.get("at"), row.get("version"), row.get("device")
    if (type(at) is not int or not 0 < at < 2**53 or device not in ("phone", "tablet")
            or not isinstance(version, str) or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version)):
        return None
    result = {"at": at, "version": version, "device": device}
    for name in ("settings", "base"):
        profile = row.get(name)
        if not isinstance(profile, dict):
            return None
        # Older records omit whole groups. Never invent missing choices.
        optional = {"runSpeed", "runOpacity"}
        if not any(field in profile for field in OFFSETS):
            optional.update(OFFSETS)
        if INSETS.isdisjoint(profile):
            optional.update(INSETS)
            if SIZES.isdisjoint(profile):
                optional.update(SIZES)
        result[name] = {}
        for field, (low, high) in LIMITS.items():
            if field in optional and field not in profile:
                continue
            n = profile.get(field)
            if type(n) is not int or not low <= n <= high or n % 5:
                return None
            result[name][field] = n
    if result["base"].keys() != result["settings"].keys():
        return None
    return result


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
        rows = db.execute("SELECT key,value FROM ItemTable WHERE key IN (?,?,?)",
                          ("laces.playtest.v1", "laces.debug.v1", "laces.defaults.v1"))
        values = {}
        for key, value in rows:
            try:
                values[key] = json.loads(value)
            except (ValueError, TypeError, RecursionError):
                continue  # One damaged entry must not hide the other reports.
    report = {"totals": values.get("laces.playtest.v1"), "events": values.get("laces.debug.v1"),
              "defaults": read_defaults(values.get("laces.defaults.v1"))}
    if any(value is not None for value in report.values()):
        return report


def fetch_webkit(device):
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


def fetch_locations(device):
    # Independent of the WebKit container. Older builds do not create this file.
    with tempfile.TemporaryDirectory(prefix="laces-locations-") as temp:
        target = Path(temp) / "locations.json"
        device_command(device, "copy", "from", "--source",
                       "Library/Application Support/laces-locations-v1.json", "--destination", str(target))
        if target.stat().st_size > 128 * 1024:
            raise ValueError("Oversized location history")
        state = json.loads(target.read_bytes())
    if not isinstance(state, dict) or not isinstance(state.get("history"), list):
        raise ValueError("Invalid location history")
    return dict(current=state.get("current"), background=state.get("background"),
                history=state["history"][-24:])


def fetch(device):
    # Keep the native report available after a renderer crash even if there is
    # no readable WebKit store. A missing native file must not hide older data.
    try:
        locations = fetch_locations(device)
    except (OSError, RuntimeError, ValueError, RecursionError, subprocess.TimeoutExpired):
        locations = None
    try:
        report = fetch_webkit(device)
    except (OSError, RuntimeError, ValueError, sqlite3.Error, subprocess.TimeoutExpired):
        if locations is None:
            raise
        report = dict(totals=None, events=None, defaults=None)
        print("Laces WebKit data unavailable. Showing native location diagnostics only.", file=sys.stderr)
    if locations is not None:
        report["diagnostics"] = locations
    return report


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
