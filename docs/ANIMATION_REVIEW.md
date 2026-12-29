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

## Alien motion review, 2.18.588

Use the [r18 reference](../Mac/Original-Likes/r18.png) from the 2.18.528 archive and the saved eight-view Alien rig for this pass. The later direction in F771 preserves the fitted poses. The target is a hovering pilot whose free hand can wave while the opposite grip and dangling shoes follow the saucer.

| Check | Result | Evidence or remaining check |
|---|---|---|
| 1. Identity and scale | Pass in editor | The antennae, pointed head and saucer read at small and enlarged sizes. Relative heights in the street remain untested. |
| 2. Parts | Pass | The linked hand retained its wrist and local fit after a real thumb edit in Sketch. Undo restored the original drawing and cast. |
| 3. Ink | Pass with observation | The sleeve seam remains teal. At 3× a fine line is still visible at the stock front armpit. It was absent on the saved rig. |
| 4. Face | Pass | The front and profile eyes blink around their saved centers during Idle and Float. Talk retains its mouth drawing. |
| 5. Clothing | Fixed | Checked the elbow under the cuff at both ends of the front and back Wave on the stock and saved rigs. |
| 6. Hands | Pass | The near wrist bends during Wave. Only the visible grip draws in profile. |
| 7. Prop | Pass | The resting hand tracks the rim during hover and travel. The far grip stays behind the torso in both rear diagonals. |
| 8. Legs | Fixed | Both shoes trail below the saucer during Run. The legs stay behind the hull. Ground contact does not apply to this hover. |
| 9. Turns | Pass for individual views | Checked all eight directions. Automatic turns in a live street remain untested. |
| 10. Movement | Pass | Compared 12 strip samples in each of seven actions and eight directions to the placed-actor renderer. Of 672 frames, 11 had small opacity differences of at most 9/255 on at most 11 pixels per frame. Mountain and Ghost joint tests passed for 576 frames. |
| 11. Interaction | Untested in scene | Talk was checked in the editor. Approaching and leaving an actor in play remains untested. |
| 12. Gameplay | Untested in scene | The packaged placed-actor renderer was checked in isolation. Scripted street residents and a live conversation at shoe height were outside this test. |
