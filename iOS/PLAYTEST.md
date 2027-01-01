# Device playtest handoff

Use the bug button beside Pocket. Adjust Camera & shoes and Controls, then tap **Make Default** on either tab. **Saved ✓** means this installation saved all five percentages. **Reset** restores the current tab to the saved values. If you see **Save failed · Retry**, the previous defaults are still in effect.

The saved choice remains on that device across runs and updates, even after the rolling event history expires or the tester clears playtest totals. To replace it, adjust the sliders and tap Make Default again. A different installation starts with the profile included in its build.

## Reading a choice

On the paired development Mac, run the following from the Laces checkout. Substitute the device name or identifier shown by Xcode.

```sh
python3 iOS/read-playtest.py --device "<paired device>"
```

The reader takes a temporary copy of the app’s WebKit store. Add `--watch` to check for changes every five seconds while the command runs. No service runs after the command exits. Saving does not send a chat message or upload anything.

Use the report’s `defaults` field. It contains the phone or tablet profile, source build, time in Unix milliseconds, selected percentages in `settings`, and the original exported values in `base`. A null value means no valid explicit choice is available. Slider events and bug marks alone do not indicate a choice.

Compare the timestamp and values with the previous read before reporting a new choice. If applying it to future builds, compare `base` with **Style Guide → Device Settings** first so a later Studio edit is visible. Update only the selected device family. Reading the report leaves Studio and the device unchanged.
