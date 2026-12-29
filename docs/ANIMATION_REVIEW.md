# Animation agent

Assign the `animation` reviewer when changing character motion, rigs, shared parts, editor playback, export, timing or the game renderer. The reviewer checks the integrated result independently of the developer. Report any missing evidence. A screenshot establishes a pose. Only playback establishes a performance.

## Before changing the rig

1. Identify the character, action, direction and previous approved performance. Use **Original animation** in Animate for the original ten characters. Keep that comparison independent of the editable rig. Preserve the source and an example of the approved loop before replacing motion.
2. Record which actions and controls are available. Check the selected pose, any saved overrides, attachments, timing, and shared artwork. A new design can inherit the original motion without reverting the artwork.
3. Read [Walk and run](../Mac/References/Walk-and-run.md), [Character Parts](CHARACTER_PARTS.md), and the relevant feedback. The earlier [cut-out guide](ANIMATION_GUIDE.md) covers the original paper sheets.

## Ready for animation

**Astronaut · Ink (`r13`)** — Jason approved the rig on December 29, 2026 (F775). Start from his saved character in standalone Scribble Animator. Preserve his placements and use the existing rig as the animation reference.

The 2.18.595 handoff has eight views. Wave has 24 adjusted layers across seven views, including the profile eye positions, arm rotations and shoulder widths. Rear R and the other actions inherit the base setup. Compare the resolved poses before changing any inheritance. All 64 pose and view combinations matched on a test reload of the local backup at `Backups/Animation-Ready/Astronaut-Ink-20261229-595.json`. Review the motion separately when it is animated.

**Broccoli · Ink (`r27`)** — Jason approved the rig on December 29, 2026 (F777). Start from his saved character in standalone Scribble Animator 2.18.596. Review motion and timing separately.

Use Wave as the reference for Jason’s adjustments in all eight views. It contains 64 edited layers and a saved draw order for all 133 placements. Keep the head behind the shirt, preserve the face alignment and arm positions, and check the leg and shoe offsets in Rear R and ¾ L. The other actions inherit the base rig. Compare them with Wave before animating so those adjustments are accounted for without overwriting the base.

All 64 pose and view combinations matched after a test import of `Backups/Animation-Ready/Broccoli-Ink-20261229-596.json`. The packaged Playtest and Parts renderers agreed on 448 sampled frames. This checks consistency across the tools. The animation still needs a performance review.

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

### Alien scene follow-up

A disposable World Editor scene with the saved Alien rig passed Run and Talk in all eight camera directions. The near prompt and conversation opened and closed. A placed actor keeps the assigned animation during a conversation. Selecting Talk explicitly previews the speech animation. Automatic changes from Run to Talk and scripted residents were outside this check.

## Court lineup review, 2.18.591

Review scope covers Idle, Walk, Run, Wave and Talk in Front, ¾ R, Right, Rear R, Back, Rear L, Left and ¾ L. These are candidates for Jason's motion review. The saved rigs and accepted drawings remain intact.

Use [Jo](../Mac/Original-Likes/hoops.png) from 2.18.520 and the [later Jo drawing](../Mac/Original-Likes/History/hoops-7f8bbc38c971.png), plus [Pip](../Mac/Original-Likes/pip.png), [Nico](../Mac/Original-Likes/nico.png) and [Ace](../Mac/Original-Likes/ace.png) from 2.18.519. Match the current Cast Review sheets under the same IDs. Keep the shoulder, eye and neck decisions in F636, F690, F718 and F734. Use Mountain Guy and Ghost for timing, joint continuity and weight per F770.

| Check | Jo · hoops | Pip · pip | Nico · nico | Ace · ace |
|---|---|---|---|---|
| 1. Identity and scale | Pass, upright with hand at hip | Pass, shortest and springy | Pass, low defensive stance | Pass, long neck and folded arms |
| 2. Parts | Pass, saved hand stays on hip at rest | Pass, shared palms and shoes | Pass, stance keeps both shoe anchors | Pass, saved front Walk order wins |
| 3. Ink and color | Pass, yellow 21 | Pass, mint 8 | Pass, coral 12 | Pass, lavender 33 |
| 4. Face and headwear | Pass, band and eyes track nod | Pass, front blink and side band | Pass, Talk mouth follows tilted head | Pass, profile face stays aligned |
| 5. Clothing and shoulders | Pass, hip opens into stride | Pass, swinging shoulder in profile | Pass, lean clears shorts | Pass, arms unfold across jersey |
| 6. Hands | Pass, raised palm clears hair | Pass, front swing stays visible | Pass, low wrist reaches Wave | Fix verified, no wrist jump on Wave recovery |
| 7. Prop contact | N/A, empty hands | N/A, empty hands | N/A, empty hands | N/A, empty hands |
| 8. Legs and support | Pass, profile knee drive | Pass, shorter stride and lift | Pass, bent knees and planted Idle | Pass, long reach and tucked heel |
| 9. Turns and depth | Pass, forearms visible in Front | Pass, mirrored Left swing | Pass, both rear diagonals | Fix verified, rear diagonals show the near arm during travel and keep folded hands behind 33 in Wave |
| 10. Movement | Pass, five loops in eight views | Pass, five loops in eight views | Pass, five loops in eight views | Pass, five loops in eight views |
| 11. Interaction | Pass, Talk preview and near prompt | Pass, Talk preview and near prompt | Pass, Talk preview and near prompt | Pass, bubble and Done clicked |
| 12. Gameplay | Pass, five actions in eight views | Pass, five actions in eight views | Pass, five actions in eight views | Pass, five actions in eight views |

### Reproducing the checks

- Run `node Mac/check-court-motion.cjs` after generating the library. The build checks 6,144 samples in 160 clips at the default 24 fps. It exercises loop seams, ankle attachment, support, wrist travel, layer order, custom art and local offsets. Mountain and Ghost still matched the 576 startup samples. Alien passed the separate 1,200-sample check.
- The independent motion review inspected 352 rendered frames. A separate comparison using the saved rigs matched all 6,144 sets of drawing commands in packaged Parts and the placed-actor renderer, including layer order. The offline comparison matched Animate at the same sample points.
- A disposable scene used the packaged game with the saved rigs. The test drove the eight headings, checked advancing frames and opened and closed conversations at shoe height. Run passed in 2.18.589. Walk, Talk, Wave and Idle ran in 2.18.590. Ace's near arm needs to pass in front of the shirt during travel, but his folded wrist must stay behind the back of the jersey during Wave. Retested that action in all eight views using the 2.18.591 correction. The build now checks both depth rules.
- In the standalone app, tested selection during playback from both entry points, a paused frame handoff, Ace's front Walk override in Parts, keyboard stepping and resumed playback. Compared the five saved rigs before and after.
- In an isolated browser, the export functions produced 160 twelve-frame Parts strips and 40 Animate sheets for Front and Right. All 3,456 PNG cells had artwork and clear margins. Retested the eight strips and eight full sheets for Ace's corrected Wave. The native macOS save dialog was outside this test.
- Placed actors keep their assigned action during dialogue. The tests drove explicit headings and actions. Free-roaming transitions and the scripted H.O.R.S.E. dribble and shot sequences remain untested. The latter still use separate artwork.

## Lineup transitions and neighbors, 2.18.594

Jason reviewed Jo, Pip, Nico and Ace as a good second pass. Preserve their individual cycles. Checks 1–10 retained all 6,144 frames of artwork, draw order, joint paths and transforms from 2.18.592. Checks 11–12 passed for all four in the simulated game, with a standalone outdoor Run and a conversation with Pip while switching the group to Wave. Jo’s rear-left talking hand is mostly hidden by her body. Keep that angle on the review list.

For the next three, use the original [Sal](../Mac/Original-Likes/pizza.png), [Bea](../Mac/Original-Likes/mail.png) and [Kit](../Mac/Original-Likes/kid.png) designs and their later Cast Review drawings. The reviews cover Idle, Walk, Run, Wave and Talk across eight directions. Mountain Guy sets the knee and foot-contact standard. Ghost sets the standard for delayed movement and attached props.

| Check | Sal | Bea | Kit |
|---|---|---|---|
| 1. Identity and scale | Pass, compact stance and suit | Pass, tallest stride and satchel | Pass, short stride and tilted cap |
| 2. Parts | Pass, watch follows hand | Pass, separate shoulder and wrist | Pass, saved layers drive both arms |
| 3. Ink and color | Pass, dark suit and gold watch | Pass, teal cap and brown mailbag | Pass, striped shirt and green cap |
| 4. Face and headwear | Pass, mustache follows nod | Pass, glasses follow tilt | Pass, freckles and brim stay aligned |
| 5. Clothing and shoulders | Pass, cuff turns with shoulder | Pass, bag stays across shirt | Pass, sleeves follow reach |
| 6. Hands | Fixed, waves with watch hand across turns | Pass, palm clears head in Wave | Pass, reaches behind hip to scratch |
| 7. Prop contact | Pass, checks watch in Idle | Pass, hand meets satchel flap | No held prop |
| 8. Legs and support | Pass, toe roll on loafers | Pass, long reach and tucked heel | Pass, raised knee clears shorts |
| 9. Turns and depth | Pass, watch visible on front gesture | Pass, far hand behind bag in profile | Pass, scratch hand over back hem |
| 10. Movement | Pass, measured stride | Pass, longer gait and small bag gesture | Pass, quick knee lift and double scratch |
| 11. Interaction | Simulated, Talk and return | Standalone, Idle to dialogue to Walk | Simulated, Talk and return |
| 12. Gameplay | Standalone front Run, eight simulated views | Standalone front Run, eight simulated views | Standalone front Run, eight simulated views |

The first standalone court test in 2.18.593 exposed a clipped sole on the forward stride. The 2.18.594 build reserves the depth of a stride for each heading. The leading soles were visible in the standalone Neighbors test. The revised elbow path also clears the sleeve during the rear three-quarter Talk to Run transition. The standalone tests used Pip and Bea for dialogue. The remaining conversations and the scripted shot returns were exercised in simulation. The saved rig snapshot matched after testing.

### Rechecking a handoff

- Run the standalone build. It checks each group, the original Mountain and Ghost performances, Alien and the scripted court return. The packaged comparison checks 10,752 steady frames and 1,120 interrupted action changes. To repeat it with a disposable project snapshot, run `node Mac/check-live-motion.cjs "Scribble Animator.app/Contents/Resources" /path/to/snapshot.json` from the workspace.
- In the lineup, switch Walk to Run during a planted step. Interrupt Wave with Talk while the arm is above the shoulder. Check for a shortened forearm, slipping wrist accessory, hidden palm, doubled face or popping knee. Compare the paused frame with solo Animate.
- In Playtest, change the group action during dialogue. Only the speaker should stay in Talk and resume the latest action when the dialogue closes. Watch the other actors keep their phase. Walk out of view and come back. Avoid saving test placements into the scene.
- In the separate H.O.R.S.E. mission, check Pip, Nico and Ace after both makes and misses. Follow their feet from the shooting mark back to the sideline. The ball flight and release stay on the original clock.

## Kit’s removable cap, 2.18.595

F774 applies to Kit (`kid`). Compare the [first Like](../Mac/Original-Likes/kid.png), [later gray shirt](../Mac/Original-Likes/History/kid-7f8bbc38c971.png) and 2.18.594 motion. The earlier review checked the brim during a turn but missed that it was part of the head drawing. Hide the hat alone in each view, inspect the hair, then put the hat back and play Talk.

| Check | Result |
| --- | --- |
| 1. Identity and scale | The backward cap and original silhouette match the prior rig. Mountain and Ghost passed their motion tests. A new live side-by-side comparison remains unverified. |
| 2. Parts | Independent hat and head SVGs, including their Talk art. The hat pivots at the hairline. Existing hands, legs and shoes retain their registrations. |
| 3. Ink and color | The teal, dark linework, cream face and freckles match the assembled reference. |
| 4. Face and headwear | Hiding the cap in eight views exposes continuous hair. No brim, button or strap remains. Eyes and mouth stay independent. |
| 5. Clothing and shoulders | Gray stripes and shoulder artwork are unchanged, following F710 and F718. |
| 6. Hands | Shared hands retain their wrist positions through Wave and the double scratch. |
| 7. Props | Brim, crown and tucked strap move as one asset. Kit carries no prop. |
| 8. Legs and support | Existing stance, moving knee and shoe contact checks passed. |
| 9. Turns and depth | Hat sits between hair and face layers in all eight views. The distinct left-facing Talk tilt survives. |
| 10. Movement | Compared 2,000 samples across Stand, Idle, Walk, Run, Wave, Talk, Hop and Float. Head motion and all unrelated parts matched 2.18.594. The hat followed the head through all 1,536 neighbor playback samples. |
| 11. Interaction | Simulated dialogue, returns and interrupted transitions with the packaged game. Tested hat-only edits on disposable copies across 64 pose and view combinations. |
| 12. Gameplay | Parts and packaged Playtest draw commands matched on the saved project and a separate copy with cap overrides. Live in-game viewing at shoe height and manual export remain unverified. |

The running standalone app saved the split in all eight Kit views. Only Kit changed in the offline migration of 175 rigs. The active Astronaut editing session was left in place. Older combined drawings with custom master edits keep their original registrations. The Parts picker offers the separate stock drawings.

## Bear’s separate facial layers, 2.18.596

F776 applies to Bear (r19). References include the [first Like from 2.18.523](../Mac/Original-Likes/r19.png), the [later Like](../Mac/Original-Likes/History/r19-f2151227c1e9.png), [Cast Review](../Mac/Cast/r19.png) and the 2.18.595 saved rig. F658, F666 and F671 set the ear notch, patch finish and strap angle. F711 and F728 guide Bear’s shoulders and height.

| Check | Result |
| --- | --- |
| 1. Identity and scale | Pass. Compared r19 in Stand with Mountain Guy and Ghost at matched display height. The notched ear, round face and compact stance remain distinct. |
| 2. Parts | Pass. The head with tuft, each ear, eye, strap, patch, muzzle, nose and mouth have independent vector artwork. Tested 480 layer, view and pose combinations for transforms, pivots, hiding and reload. Swaps and deletions persisted on copies. |
| 3. Ink and color | Pass. The patch stays flat yellow without an outline. The cream muzzle retains its own dark outline. |
| 4. Face | Pass. In Stand and Talk, removing each layer leaves the other artwork intact. The eye stays under the patch in profile. The existing Matching filter limits single-eye choices, but the eye is editable. |
| 5. Clothing and shoulders | Pass. The WHEN NAP shirt, Walk adjustments and Wave shoulder overrides survived the split. |
| 6. Hands | Pass for preservation. The front Wave forearm setting remains. The raised hand still peeks behind the head midway through Wave as in 2.18.595. |
| 7. Connections | Pass. Removing the patch reveals a continuous strap. The nose and mouth sit over the muzzle. Handheld prop N/A. |
| 8. Legs and support | Pass for preservation. Stance, shoe contact and leg transforms match the prior rig. |
| 9. Turns and depth | Pass against the r19 poses in all eight views. Ears sit behind the head. Rear views show the strap, hide the patch and omit the face. Opposite profiles still mirror the patch and notch together. |
| 10. Movement | Pass in samples. Compared 2,000 times across Stand, Idle, Walk, Run, Talk, Wave, Hop and Float on both stock and saved rigs. Head motion stayed intact and the new layers followed it. Normal-speed live comparison remains untested. |
| 11. Expression | Pass for sampled Talk frames. The mouth moves independently while the muzzle and nose stay registered. Live dialogue transitions remain untested. |
| 12. Gameplay | Pass for packaged rendering. Playtest matched the saved r19 rig in Parts on 448 samples across all eight views. Live gameplay at shoe height and manual Sketch round-trip remain untested. |

The running standalone editor loaded 2.18.596 on Broccoli. A read-only check of the local project confirmed 23 Bear layers in each forward and profile view and 19 in each rear view. All original Walk and Wave edits survived. Upgrading the isolated 175-rig snapshot changed only Bear, preserving Astronaut (F775) and the other 173 rigs. A second upgrade did nothing. Custom combined head artwork is preserved.
