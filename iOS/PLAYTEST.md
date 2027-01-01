# Device playtest handoff

## Montgomery street test

After exporting, run `node iOS/check-street.cjs` from the checkout. On device, start Free Explore and wait 15 seconds. Turn in place, walk along Montgomery toward 8th Ave, turn back at the curb and return to 7th. Repeat in the same run and check that the controls still respond. Watch the device report for foreground terminations. A block label is the nearest intersection. It does not locate the player at the curb.

Start FTUE separately. Check Pigeon, the chase and nearby walkers. Phones and tablets draw background walkers and readers out to 40 world units. Keep the chase runner visible beyond that range. Check for flat drawings, missing props and abrupt changes when approaching people.

## Restart the tutorial

Choose **FTUE** on iPhone or iPad. Hold two fingers in the upper half of the screen for about a second and choose **Restart tutorial**. This works with the Debug shortcut hidden. The tutorial restarts on the wire with the same device settings and other story saves.

Check that neither Playtest nor Restart appears on the tutorial HUD. Test the gesture while Pigeon speaks and again after collecting gum. Check for a fresh opening with no gum. Verify that the menu omits Restart after the tutorial ends, in Free Explore and at individual checkpoints. Dashboard and Mark bug should still work.

## Apple TV screen mirroring

The device game uses one application window. Leave external displays to UIKit. After building, run `python3 iOS/check-mirroring.py /path/to/Laces.app` from the checkout to check the packaged scene configuration.

For the device check, mirror before launch and enter Free Explore. Compare movement, jumping and opening Pocket on both displays. Disconnect and reconnect during gameplay. The TV should follow the current run without starting Home again. Repeat with FTUE and return to the menu. The package check alone cannot verify AirPlay playback.

## Debug controls

The bug button is hidden on a fresh launch. Tap the version at the upper right of Home to show **Debug on** and enable the shortcut beside Pocket for this session. Tap the version again to hide it. For one-time access during play, hold two fingers in the upper half of the screen for a second and choose **Debug**. Closing the panel keeps the shortcut setting. Logging runs either way.

Hold a finger on the street for two seconds, then drag to look around. Repeat on the joystick, Run and Jump. Check that no text magnifier or selection menu appears, and that each control releases normally. A two-finger hold in the top half should still open the playtest menu. Drag a Debug slider and scroll the panel to check that both still work.

Tap **Sound** in the Debug header to turn music and effects on or off. Each run starts with sound off. Make Default leaves audio alone. Debug events include the sound switch state for comparing performance during a run.

Adjust the Debug sliders, then tap **Make Default**. **Saved ✓** means this installation saved all nineteen percentages. **Reset** restores the current tab to the saved values. If you see **Save failed · Retry**, the previous defaults are still in effect.

The saved choice remains on that device across runs and updates, even after the rolling event history expires or the tester clears playtest totals. To replace it, adjust the sliders and tap Make Default again. A different installation starts with the profile included in its build.

## Reading a choice

On the paired development Mac, run the following from the Laces checkout. Substitute the device name or identifier shown by Xcode.

```sh
python3 iOS/read-playtest.py --device "<paired device>"
```

The reader takes a temporary copy of the app’s WebKit store and its separate location history. Add `--watch` to check for changes every five seconds while the command runs. No service runs after the command exits. Saving does not send a chat message or upload anything.

Use the report’s `defaults` field. It contains the phone or tablet profile, source build, time in Unix milliseconds, selected percentages in `settings`, and the original exported values in `base`. A null value means no valid explicit choice is available. Slider events and bug marks alone do not indicate a choice.

The original five fields are `distance`, `height`, `shoes`, `joystick` and `jump`. Newer records include `runSpeed` (100–250%), `runOpacity` (inactive Run opacity, 5–100%) and button sizes `pocket` and `watch` (75–150%). Top insets `pocketTop` and `watchTop` use 0–200%. Side insets `pocketEdge` and `watchEdge` use −100–200%. Slide below 0% to move from the safe area toward the physical screen edge at −100%. Rounded corners and the camera cutout can obscure artwork there. At 100% the button keeps its original inset from that edge. Each slider moves in five percentage point increments.

Joystick, Jump and Run positions are saved together as `joystickX`, `joystickY`, `jumpX`, `jumpY`, `runX` and `runY`. Each ranges from −100% to 100% in 5% steps. Positive X moves right and positive Y moves up. Zero keeps the original placement. The game uses zero offsets for older profiles with no placement settings.

Older records omit unavailable settings. Leave those settings unchanged. The reader rejects incomplete size or placement groups and mismatched fields between `settings` and `base`.

Compare the timestamp and values with the previous read before reporting a new choice. If applying it to future builds, compare `base` with **Style Guide → Device Settings** first so a later Studio edit is visible. Update only the selected device family. Reading the report leaves Studio and the device unchanged.

## Investigating a stopped run

Use the same command. The optional `diagnostics.current` field gives the last game location received by the native app. Look at `from`, `to`, `phase`, `version` and `at` to distinguish playing inside a room from entering, leaving or transferring between rooms. Times are Unix milliseconds. These are game labels only.

`diagnostics.history` keeps the most recent 24 incidents, oldest first. Each includes a timestamp, background status and the last known location when available. The native app saves this file separately so a WebKit restart cannot erase it.

- `webTermination` means iOS reported the web content process ended. Check the saved location before the app returned to the menu. This event alone cannot explain the cause.
- `memoryWarning` records an iOS warning. Play may continue.
- `interruptedForeground` means a previous foreground game had no recorded exit. The incident time is when the next launch detected it. The location time is the previous checkpoint. A forced quit or interrupted test could also leave this evidence. Returning to the menu or backgrounding the app before it closes avoids this flag.

MetricKit crash counts may arrive later and stay separate. Never assign them to the room open at delivery. Older builds and unavailable location files omit `diagnostics`. Clearing playtest data clears the incident history and keeps tracking the active location.

For an independent check, enter a building, return to the street, visit the station and board and leave the Royal Express while watching the report. Check that the current place follows the route. Return to the menu and verify the checkpoint clears. Run `python3 iOS/check-locations.py` and `python3 iOS/check-read-playtest.py` for offline recovery tests.
