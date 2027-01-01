# Device playtest handoff

## Apple TV screen mirroring

The device game uses one application window. Leave external displays to UIKit. After building, run `python3 iOS/check-mirroring.py /path/to/Laces.app` from the checkout to check the packaged scene configuration.

For the device check, mirror before launch and enter Free Explore. Compare movement, jumping and opening Pocket on both displays. Disconnect and reconnect during gameplay. The TV should follow the current run without starting Home again. Repeat with FTUE and return to the menu. The package check alone cannot verify AirPlay playback.

## Debug controls

Hold a finger on the street for two seconds, then drag to look around. Repeat on the joystick, Run and Jump. Check that no text magnifier or selection menu appears, and that each control releases normally. A two-finger hold in the top half should still open the playtest menu. Drag a Debug slider and scroll the panel to check that both still work.

Tap **Sound** in the Debug header to turn music and effects on or off. Each run starts with sound off. Make Default leaves audio alone. Debug events include the sound switch state for comparing performance during a run.

Use the bug button beside Pocket. Adjust the Debug sliders, then tap **Make Default**. **Saved ✓** means this installation saved all twelve percentages. **Reset** restores the current tab to the saved values. If you see **Save failed · Retry**, the previous defaults are still in effect.

The saved choice remains on that device across runs and updates, even after the rolling event history expires or the tester clears playtest totals. To replace it, adjust the sliders and tap Make Default again. A different installation starts with the profile included in its build.

## Reading a choice

On the paired development Mac, run the following from the Laces checkout. Substitute the device name or identifier shown by Xcode.

```sh
python3 iOS/read-playtest.py --device "<paired device>"
```

The reader takes a temporary copy of the app’s WebKit store. Add `--watch` to check for changes every five seconds while the command runs. No service runs after the command exits. Saving does not send a chat message or upload anything.

Use the report’s `defaults` field. It contains the phone or tablet profile, source build, time in Unix milliseconds, selected percentages in `settings`, and the original exported values in `base`. A null value means no valid explicit choice is available. Slider events and bug marks alone do not indicate a choice.

The original five fields are `distance`, `height`, `shoes`, `joystick` and `jump`. Newer records include `runSpeed` (100–250%) and button sizes `pocket` and `watch` (75–150%). Top insets `pocketTop` and `watchTop` use 0–200%. Side insets `pocketEdge` and `watchEdge` use −100–200%. Slide below 0% to move from the safe area toward the physical screen edge at −100%. Rounded corners and the camera cutout can obscure artwork there. At 100% the button keeps its original inset from that edge. Each slider moves in five percentage point increments.

Older records omit unavailable settings. Leave those settings unchanged. The reader rejects incomplete size or placement groups and mismatched fields between `settings` and `base`.

Compare the timestamp and values with the previous read before reporting a new choice. If applying it to future builds, compare `base` with **Style Guide → Device Settings** first so a later Studio edit is visible. Update only the selected device family. Reading the report leaves Studio and the device unchanged.
