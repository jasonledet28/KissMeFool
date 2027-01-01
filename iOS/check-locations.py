"""Exercise the app's actual Swift persistence code on a temporary file. No device required."""
from pathlib import Path
import subprocess
import tempfile

source = Path(__file__).with_name("Laces.swift").read_text()
start = source.index("private final class PlaytestLocations")
end = source.index("\n}", start) + 2
cases = r"""
let file = URL(fileURLWithPath: CommandLine.arguments[1])
func snapshot() throws -> [String: Any] {
    try JSONSerialization.jsonObject(with: Data(contentsOf: file)) as! [String: Any]
}
func incidents() throws -> [[String: Any]] { try snapshot()["history"] as! [[String: Any]] }
func check(_ pass: Bool) { precondition(pass) }
private var log = PlaytestLocations(file: file)
let transfer = ["phase": "transfer", "from": "Subway Station", "to": "Royal Express", "version": "2.18.934"]
log.update(transfer)
let initial = try Data(contentsOf: file)
log.update(transfer)
log.update(["phase": "playing", "from": "", "to": String(repeating: "x", count: 81), "version": "2.18.934"])
check(try Data(contentsOf: file) == initial)
log.record("memoryWarning")
check(try snapshot()["current"] != nil)
log.record("webTermination")
check(try snapshot()["current"] == nil)
log = PlaytestLocations(file: file)
let stops = try incidents()
check(stops.map { $0["event"] as! String } == ["memoryWarning", "webTermination"])
let place = stops[1]["location"] as! [String: Any]
for (key, value) in transfer { check(place[key] as? String == value) }
log.update(transfer)
log.setBackground(true)
log = PlaytestLocations(file: file)
check(try incidents().count == 2)
log.update(transfer)
log.update(["phase": "menu"])
log = PlaytestLocations(file: file)
check(try incidents().count == 2)
log.update(transfer)
log.setBackground(true)
log.setBackground(false)
log = PlaytestLocations(file: file)
log = PlaytestLocations(file: file)
check(try incidents().count == 3)
check(try incidents().last?["event"] as? String == "interruptedForeground")
for _ in 0..<30 { log.record("memoryWarning") }
check(try incidents().count == 24)
log.update(transfer)
log.clearHistory()
check(try incidents().isEmpty)
check(try snapshot()["current"] != nil)
print("Native location recovery, termination, warning, menu, background, resume and history limits passed")
"""
with tempfile.TemporaryDirectory(prefix="laces-native-") as directory:
    script = Path(directory) / "test.swift"
    script.write_text("import Foundation\n" + source[start:end] + cases)
    subprocess.run(["xcrun", "swift", "-module-cache-path", directory, str(script),
                    str(Path(directory) / "test.json")], check=True)
