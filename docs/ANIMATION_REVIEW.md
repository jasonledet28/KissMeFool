# Animation agent

Assign the `animation` reviewer when changing character motion, rigs, shared parts, editor playback, export, timing or the game renderer. The reviewer checks the integrated result independently of the developer. Report any missing evidence. A screenshot establishes a pose. Only playback establishes a performance.

## Before changing the rig

1. Identify the character, action, direction and previous approved performance. Use **Original animation** in Animate for the original ten characters. Keep that comparison independent of the editable rig. Preserve the source and an example of the approved loop before replacing motion.
2. Record which actions and controls are available. Check the selected pose, any saved overrides, attachments, timing, and shared artwork. A new design can inherit the original motion without reverting the artwork.
3. Read [Walk and run](../Mac/References/Walk-and-run.md), [Character Parts](CHARACTER_PARTS.md), and the relevant feedback. The earlier [cut-out guide](ANIMATION_GUIDE.md) covers the original paper sheets.

## What to watch

- **Weight.** Watch at least three complete strides at normal speed, then scrub. Watch the hips continue down after contact. Follow the knee, heel and toe through compression, push and recovery. Check for sliding, hovering and a hitch at the loop seam. A walk always has support. A run has flight.
- **Mountain Guy.** Use the approved startup Run as the reference. At normal speed the 12-frame cycle at 24 fps lasts half a second. Contact is on frames 1 and 7, compression on 2 and 8, push on 5 and 11, flight on 6 and 12. Check bent knees, tucked heels, forward lean, opposite foot timing, pine tilt and uninterrupted cloud orbit. Preserve hand-adjusted layer order.
- **Ghost.** Watch the floating sheet, rippling hem, delayed crown, drifting legs and trailing shoes as one performance. Keep the patch and the newer face. Never force a planted walk onto a hovering character.
- **Other characters.** Check the Pigeon's cap and wings, TV's aerials, Basketball Mouse's wrist and tail, the children's knees and arm swings, and Planet Head's ring. Compare gestures through anticipation, action and recovery. Check grip and contact with vehicles and props.
- **Continuity.** Compare Parts, Animate, exports and gameplay at equal direction, scale, speed and phase. Check the eight views where supported. Include stopping, restarting, turning and transitions between actions. Check that eyes, clothing and held items follow their parent and the near and far limbs pass in the right order.

## Release checks

Run `node Mac/check-classic-motion.cjs` after generating the ink library. It also runs in the standalone build. The test compares the original solver with edited-rig playback and checks the approved Mountain timing. It does not evaluate every action visually.

In a disposable copy, offset a shoe, move the body, change an eye and reorder a layer. Confirm these edits survive playback and a Parts → Animate → Parts round trip. Keep the original comparison unchanged. Check the actual standalone app and note which gameplay or export paths were observed separately.

Report the build, character, reference, actions, directions, clips watched, automated results, regressions and any unverified paths. If a performance loses an approved detail or an action disappears, keep the previous performance available and flag the difference before calling it ready.
