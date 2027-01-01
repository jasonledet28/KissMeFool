"""Check the packaged scene policy with python3 iOS/check-mirroring.py /path/to/Laces.app."""
from pathlib import Path
import plistlib
import sys

app = Path(sys.argv[1])
info = plistlib.loads((app / "Info.plist").read_bytes())
manifest = info["UIApplicationSceneManifest"]
assert manifest["UIApplicationSupportsMultipleScenes"] is False
roles = manifest["UISceneConfigurations"]
assert set(roles) == {"UIWindowSceneSessionRoleApplication"}, roles.keys()
game, = roles["UIWindowSceneSessionRoleApplication"]
assert game["UISceneDelegateClassName"] == "Laces.GameScene", game
# A delegate override can supersede the packaged manifest for external screens.
source = Path(__file__).with_name("Laces.swift").read_text()
assert "configurationForConnecting" not in source, "Review dynamic scene routing for external displays"
assert "session.role == .windowApplication" in source, "Check restored external sessions"
print(f"Laces {info['CFBundleVersion']} permits one game scene and leaves external displays to UIKit.")
