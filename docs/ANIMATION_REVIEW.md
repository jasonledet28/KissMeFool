# Animation agent

Assign the `animation` reviewer when changing character motion, rigs, shared parts, editor playback, export, timing or the game renderer. The reviewer checks the integrated result independently of the developer. Report any missing evidence. A screenshot establishes a pose. Only playback establishes a performance.

## Pose review comes first

For Stand feedback, start with the saved still and compare neighboring turns. Fix the artwork, overlap and attachment points. Keep the approved directions, private drawings, layer order and motion settings intact. Bring the corrected stills back for approval before reviewing all the loops. An explicit note about a particular action can be checked in that action. Routine build checks do not constitute animation approval.

The December 30 still review covers Dee’s left headphone in ¾ L, the flower clips on Flower Mouse and Librarian Mouse in ¾ L and Rear R, Flower Mouse’s shirt in both profiles and Doctor Mouse’s white cross in both front quarters and profiles. Compare the full poses, including the hand at the ear. The approved Right ear flower and Front cross remain the references for those directions.

## Improving a 3D character (F1102–F1104)

For new characters, compare the 3D Stand directly with the approved sketch at equal scale (F1401). For conversions, start with the existing approved Stand at equal scale. Name what the revision improves and which traits keep the character recognizable. Preserve the saved 2D drawings. Resolve missing volume and awkward image swaps in the model.

Freeze the pose and orbit the camera through both profiles, the back and the angles between saved views. Eyes, seams and attachments stay on the same surface. Let depth hide the far side. Never switch off, shrink or slide an eye to recreate a drawing. Check blink and expression changes separately. A glance turns the head with its features. Coffee Cop’s badge belongs on the cap even when only its edge is visible.

Play the turns in both directions at gameplay size and in close-up. Check silhouette, seams, moving props and contact on the frames between poses. Record the improvement, any regression and untested views.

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

**Update in 2.18.607.** Use the current standalone Base Rig for Broccoli. The saved Wave fit included newer eye and head adjustments than the 596 backup or the 606 Walk copy. The one-time update carried these into Base Rig. Continue to check per-pose overrides before comparing motion.

## What to watch

- **Apply approved feedback across the cast (F798).** After Jason approves the example, check everyone who shares the behavior. Work in small batches, preserve personal rig edits, and record who passes, who changed and why an exception makes sense. Keep a correction local if Jason asks or if a character's movement calls for it. For F797, start with Broccoli, then check grounded walkers after approval. A floating sheet, a saucer pilot and a bird with a different foot structure need their own contact tests.
- **Float availability (F799).** Only Ghost and Ghost Mouse need a separate Float. Keep their other actions. On non-ghosts, leave Float out of the pose and playback menus, All poses, review assignments and new scene actions. Preserve old files, notes and assigned actions. Alien hovers and glides within Idle, Walk and Run.
- **Weight.** Watch at least three complete strides at normal speed, then scrub. Watch the hips continue down after contact. Follow the knee, heel and toe through compression, push and recovery. Check for sliding, hovering and a hitch at the loop seam. A walk always has support. A run has flight.
- **Opposition and roll (F807–810).** On Front Walk follow the full arm opposite the landing shoe. In Back follow the knees relative to their own hip and ankle. Broccoli’s bend is small and outward. Check for a compact heel in all three rear views through the action change. Check Run independently, especially the angle from heel strike to toe release and the heel folding up in flight.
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

## 2.18.597 · Removable headwear and ears

Jason’s decisions F778–F781 apply to each row below. Use the linked Original Like where available, otherwise the linked Cast sheet. The previous performance reference is the 2.18.596 directional rig. The last five rows check existing separate parts. These results concern the head revisions only. They do not confer animation approval.

**P** means pass for the comparison described here. **U** means untested. Checks 1–4 cover identity and scale against the preceding rig, separate parts, contours and colors, and face and headwear placement. Checks 9 and 10 cover depth through the turn and attachment motion in sampled Stand, Idle, Walk, Run, Hop, Float, Wave and Talk frames in all eight directions. The review compared stock and saved rigs. It included hiding ears and hats independently. Full-speed performance review remains open. Checks 5–8 and 11–12 need a separate review of clothing, hands, prop handling, leg support, interactive conversations and gameplay at both camera distances. The Sketch round trip was outside this review.

- The 30 mice with visible ears have a single ear in profile and two in the other six views. Ghost Mouse has a continuous sheet with no visible ears. Keep glasses in place when a mouse’s hat is removed.
- Jo, Pip, Nico and Ace hide their ears behind the hair in rear views. Rat King has one drawn ear. Owl’s tufts follow the body. Preserve the asymmetric sides when two angles use the same base vector.
- Princess’s crown outline and Owl’s three right-facing ear registrations were corrected during review. All upgraded 2.18.596 stock views now match the new templates. Mrs. Bloom’s ¾ R Walk preview keeps all 21 layers while the shoulder changes depth. Coffee Cop’s Wave head offsets survived in all eight directions. His scripted patrol in Mac/coffee-cop.js uses separate artwork and stayed unchanged.
- The edit and reopen tests use disposable copies. Imported drawings, private master edits and deleted layers must survive. The migration also recognizes four exact, unedited legacy bird layouts. It leaves later edits alone.

| Rig · Cast ID | Separate parts | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Basketball Mouse · [ballmouse](../Mac/Original-Likes/ballmouse.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Curly Boy · [curly](../Mac/Original-Likes/curly.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Cap Boy · [r22](../Mac/Original-Likes/r22.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Rabbit · [r0](../Mac/Original-Likes/r0.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Curly Girl · [r1](../Mac/Original-Likes/r1.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Windy Hat · [r2](../Mac/Original-Likes/r2.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Stoop Cat · [r3](../Mac/Original-Likes/r3.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Striped Kid · [r4](../Mac/Original-Likes/r4.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Star Glasses · [r6](../Mac/Original-Likes/r6.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Robot · [r7](../Mac/Original-Likes/r7.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Princess · [r9](../Mac/Original-Likes/r9.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Dog · [r10](../Mac/Original-Likes/r10.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Mushroom · [r11](../Mac/Original-Likes/r11.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Cowboy · [r17](../Mac/Original-Likes/r17.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Overalls Mouse · [r33](../Mac/Cast/r33.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Flower Mouse · [r34](../Mac/Cast/r34.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Bookworm Mouse · [r35](../Mac/Original-Likes/r35.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Hoodie Mouse · [r36](../Mac/Cast/r36.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| King Mouse · [r37](../Mac/Cast/r37.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Chef Mouse · [r38](../Mac/Cast/r38.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Musician Mouse · [r39](../Mac/Cast/r39.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Explorer Mouse · [r40](../Mac/Original-Likes/r40.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Athlete Mouse · [r41](../Mac/Cast/r41.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| DJ Mouse · [r42](../Mac/Original-Likes/r42.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Student Mouse · [r43](../Mac/Original-Likes/r43.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Teacher Mouse · [r44](../Mac/Cast/r44.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Doctor Mouse · [r45](../Mac/Cast/r45.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Nurse Mouse · [r46](../Mac/Cast/r46.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Officer Mouse · [r47](../Mac/Cast/r47.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Firefighter Mouse · [r48](../Mac/Cast/r48.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Builder Mouse · [r49](../Mac/Cast/r49.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Shopkeeper Mouse · [r50](../Mac/Cast/r50.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Barista Mouse · [r51](../Mac/Cast/r51.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Librarian Mouse · [r52](../Mac/Cast/r52.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Artist Mouse · [r53](../Mac/Cast/r53.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Skater Mouse · [r54](../Mac/Cast/r54.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Scientist Mouse · [r55](../Mac/Cast/r55.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Gardener Mouse · [r56](../Mac/Cast/r56.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Mail Carrier Mouse · [r57](../Mac/Cast/r57.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Band Leader Mouse · [r58](../Mac/Cast/r58.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Pastry Chef Mouse · [r59](../Mac/Cast/r59.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Ranger Mouse · [r60](../Mac/Cast/r60.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Space Mouse · [r61](../Mac/Original-Likes/r61.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Flock Cap Bird · [b2](../Mac/Cast/b2.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Owl · [b11](../Mac/Cast/b11.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Aviator · [b19](../Mac/Cast/b19.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Jo · [hoops](../Mac/Original-Likes/hoops.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Sal · [pizza](../Mac/Original-Likes/pizza.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Bea · [mail](../Mac/Original-Likes/mail.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Dee · [dance](../Mac/Original-Likes/dance.png) | hat, headphones | P | P | P | P | U | U | U | U | P | P | U | U |
| Gus · [gus](../Mac/Original-Likes/gus.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Mrs. Bloom · [bloom](../Mac/Original-Likes/bloom.png) | ears, glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Ollie · [skater](../Mac/Original-Likes/skater.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Rat King · [king](../Mac/Original-Likes/king.png) | hat, ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Inspector · [surveyor](../Mac/Original-Likes/surveyor.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Coffee Cop · [cop](../Mac/Original-Likes/cop.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Graffiti Kid · [artist](../Mac/Original-Likes/artist.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Curator · [curator](../Mac/Original-Likes/curator.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Pip · [pip](../Mac/Original-Likes/pip.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Nico · [nico](../Mac/Original-Likes/nico.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Ace · [ace](../Mac/Original-Likes/ace.png) | ears, hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Bear · [r19](../Mac/Original-Likes/r19.png) | ears | P | P | P | P | U | U | U | U | P | P | U | U |
| Kit · [kid](../Mac/Original-Likes/kid.png) | hat | P | P | P | P | U | U | U | U | P | P | U | U |
| Ghost · [ghost](../Mac/Original-Likes/ghost.png) | crown | P | P | P | P | U | U | U | U | P | P | U | U |
| Crown Goose · [b0](../Mac/Cast/b0.png) | crown | P | P | P | P | U | U | U | U | P | P | U | U |
| Cap Bird · [capbird](../Mac/Original-Likes/capbird.png) | cap | P | P | P | P | U | U | U | U | P | P | U | U |

The running standalone 2.18.597 (655) showed Broccoli’s saved front Wave. A read-only comparison of its local project found all 175 rigs matched the expected upgrade, including 45 with editable headwear and 55 with separate ears. Custom artwork, private masters and the Astronaut and Broccoli rigs were unchanged. The packaged pose exporter matched 26,432 frames across 59 saved rigs. The court and neighbor tests cover the other seven. The saved court lineup also matched Playtest on 10,752 frames and 1,120 action transitions.

## 2.18.598 · Independent glasses

F782 covers all front, quarter and profile frames. Rear views omit the lenses. Compared the 2.18.597 baseline and upgraded character views with eyewear visible and hidden. Wave and Talk preserve the eyelids, pupils, headwear and temple depth. The saved project matched the expected migration across all 175 rigs. Bea’s ¾ L Wave showed the new layer in the standalone app. Sixteen untouched legacy bird layouts regained the current artwork and bill joints.

P and U retain their meanings above. The review includes all eight views and 55,552 sampled frames across eight actions. Live scene, full-speed interaction, and manual drawing round trip remain untested. Lateral wing gestures crossing the frames are tracked for F783.

| Rig · Cast ID | Separate parts | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Windy Hat · [r2](../Mac/Original-Likes/r2.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Star Glasses · [r6](../Mac/Original-Likes/r6.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Bookworm Mouse · [r35](../Mac/Original-Likes/r35.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Teacher Mouse · [r44](../Mac/Cast/r44.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Librarian Mouse · [r52](../Mac/Cast/r52.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Scientist Mouse · [r55](../Mac/Cast/r55.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Glasses Chick · [b6](../Mac/Cast/b6.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Owl · [b11](../Mac/Cast/b11.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Aviator · [b19](../Mac/Cast/b19.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Bea · [mail](../Mac/Original-Likes/mail.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Gus · [gus](../Mac/Original-Likes/gus.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Mrs. Bloom · [bloom](../Mac/Original-Likes/bloom.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Inspector · [surveyor](../Mac/Original-Likes/surveyor.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |
| Curator · [curator](../Mac/Original-Likes/curator.png) | Glasses | P | P | P | P | U | U | U | U | P | P | U | U |

## 2.18.599 · Cast rig and motion review

F783 requests a first pass for review. F775 and F777 protect the approved Astronaut and Broccoli setups. F778–F782 cover separate face and head parts. The original decision round is beside each linked Like. Where no original Like was recorded, the link opens the Cast sheet. No new approvals were recorded.

Scribble Animator on this Mac retained the 175 saved characters. The read-only comparison included 100 action and direction overrides. Their placements and relative stacking survived the split. Head drawing keys changed on eleven of those setups to accommodate new movable artwork on Mrs. Bloom, Coffee Cop and Ace. The working project gained 563 independent layers on 39 characters. Reopening the migrated data did not add another set.

The review covers 105 Ink characters, eight directions and Stand, Idle, Walk, Run, Float, Hop, Wave and Talk. Stand is the static reference. A resolved setup can inherit the base pose. The list includes the existing special performances. It does not imply 6,720 individually drawn poses.

- Compared the edited Mountain and Ghost motion to startup, including Mountain’s right shoe on its older shared leg registration. Checked Alien separately. The four court and three neighbor rigs keep their existing dedicated cycles.
- Inspected the new motions for stable wrist and prop contact, head markings, knee travel, occlusion and support. Fixed profile waves over faces, the wrist through Rain Cloud and Planet Head’s cuffs, the board below Ollie, and cropped Hop peaks on Bea and Sal. The Pigeon’s toes needed a different contact point on the forward roll.
- Sampled 53,760 frames in the repeatable motion test, including 7,072 bird and mouse contacts. Checked 4,560 changes of action on 95 rigs. Independent review sampled 99,960 moving frames and 5,880 setups on the saved cast. Tested 26,712 matching draw-command sequences between packaged Parts and Playtest, including 1,120 interrupted changes between court and neighbor actions.
- In standalone 2.18.599, played Mrs. Bloom’s front Hop with her bag and checked that the flower, hair, glasses and ears were individually selectable. Returned to Bea’s ¾ L Wave and compared all 175 saved rigs again. They matched the expected update.
- These tests do not certify real-time acting, every grip during play, or a scene at normal camera size. Check the profile mouths on Graffiti Kid and Fry Guys against the face outline. High Five remains open for design review. Coffee Cop’s opening and the other scripted game performances are separate from this pass.

### Per-character review

**P** marks a pass for the tested scope, **U** an outstanding visual or gameplay check, and **–** an inapplicable check. Columns follow Every character review. They cover identity, separate parts, ink, face, clothing, hands, props, support, turns, movement, interaction and gameplay. The split count is the number of new layers summed over all eight views. It excludes existing removable features. Movement checks remain open for full-speed review even when the sampled positions passed.

| Character and reference | Motion | Split | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---:|---|---|---|---|---|---|---|---|---|---|---|---|
| Ace · [ace · Review 520](../Mac/Original-Likes/ace.png) | Court | 13 | U | P | U | P | U | U | – | P | P | U | U | U |
| Alien · [r18 · Dec 28, 2026 at 12:06 PM](../Mac/Original-Likes/r18.png) | Hover | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Artist Mouse · [r53 · Cast](../Mac/Cast/r53.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Astronaut · [r13 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r13.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Athlete Mouse · [r41 · Cast](../Mac/Cast/r41.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Aviator · [b19 · Cast](../Mac/Cast/b19.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Band Leader Mouse · [r58 · Cast](../Mac/Cast/r58.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Barista Mouse · [r51 · Cast](../Mac/Cast/r51.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Basketball Mouse · [ballmouse · Saved review 521](../Mac/Original-Likes/ballmouse.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Bea · [mail · Review 515](../Mac/Original-Likes/mail.png) | Neighbor | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Bear · [r19 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r19.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Bookworm Mouse · [r35 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r35.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Bowtie Bird · [b16 · Cast](../Mac/Cast/b16.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Broccoli · [r27 · Dec 28, 2026 at 1:51 PM](../Mac/Original-Likes/r27.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Broccoli Top · [b13 · Cast](../Mac/Cast/b13.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Builder Mouse · [r49 · Cast](../Mac/Cast/r49.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Cap Bird · [capbird · Review 520](../Mac/Original-Likes/capbird.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Cap Boy · [r22 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r22.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Chef Mouse · [r38 · Cast](../Mac/Cast/r38.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Coffee Cop · [cop · Review 514](../Mac/Original-Likes/cop.png) | Jointed | 13 | U | P | U | P | U | U | – | U | P | U | U | U |
| Cowboy · [r17 · Dec 28, 2026 at 1:35 PM](../Mac/Original-Likes/r17.png) | Jointed | 19 | U | P | U | P | U | U | U | U | P | U | U | U |
| Curator · [curator · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/curator.png) | Jointed | 16 | U | P | U | P | U | U | – | U | P | U | U | U |
| Curly Boy · [curly · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/curly.png) | Jointed | 29 | U | P | U | P | U | U | – | U | P | U | U | U |
| Curly Girl · [r1 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r1.png) | Jointed | 40 | U | P | U | P | U | U | – | U | P | U | U | U |
| Dee · [dance · Review 516](../Mac/Original-Likes/dance.png) | Jointed | 11 | U | P | U | P | U | U | U | U | P | U | U | U |
| Dinosaur · [r32 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r32.png) | Jointed | 21 | U | P | U | P | U | U | – | U | P | U | U | U |
| DJ Mouse · [r42 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r42.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Doctor Mouse · [r45 · Cast](../Mac/Cast/r45.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Dog · [r10 · Dec 28, 2026 at 12:06 PM](../Mac/Original-Likes/r10.png) | Jointed | 15 | U | P | U | P | U | U | – | U | P | U | U | U |
| Dot Triangle · [b14 · Cast](../Mac/Cast/b14.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Duck · [r12 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r12.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Explorer Mouse · [r40 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r40.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Fan Crest · [b17 · Cast](../Mac/Cast/b17.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Firefighter Mouse · [r48 · Cast](../Mac/Cast/r48.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Fish Head · [r26 · Dec 28, 2026 at 1:35 PM](../Mac/Original-Likes/r26.png) | Jointed | 16 | U | P | U | P | U | U | – | U | P | U | U | U |
| Flamingo · [b12 · Cast](../Mac/Cast/b12.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Flock Cap Bird · [b2 · Cast](../Mac/Cast/b2.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Flower Cloud Girl · [r20 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r20.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Flower Dress · [r15 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r15.png) | Jointed | 24 | U | P | U | P | U | U | – | U | P | U | U | U |
| Flower Face · [r23 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r23.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Flower Mouse · [r34 · Cast](../Mac/Cast/r34.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Flower Wing · [b15 · Cast](../Mac/Cast/b15.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Fluff Ball · [b1 · Cast](../Mac/Cast/b1.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Fry Guys · [buyer · Review 516](../Mac/Original-Likes/buyer.png) | Jointed | 21 | U | P | U | U | U | U | – | U | P | U | U | U |
| Gardener Mouse · [r56 · Cast](../Mac/Cast/r56.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Ghost · [ghost · Review 514](../Mac/Original-Likes/ghost.png) | Original | 0 | U | P | U | P | U | – | – | P | P | U | U | U |
| Ghost Mouse · [r62 · Dec 28, 2026 at 1:51 PM](../Mac/Original-Likes/r62.png) | Mouse | 0 | U | P | U | P | U | – | – | P | P | U | U | U |
| Glasses Chick · [b6 · Cast](../Mac/Cast/b6.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Graffiti Kid · [artist · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/artist.png) | Jointed | 10 | U | P | U | U | U | U | U | U | P | U | U | U |
| Gus · [gus · Review 519](../Mac/Original-Likes/gus.png) | Jointed | 0 | U | P | U | P | U | U | U | U | P | U | U | U |
| High Five · [r31 · Dec 28, 2026 at 1:51 PM](../Mac/Original-Likes/r31.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Hoodie Kid · [r8 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r8.png) | Jointed | 10 | U | P | U | P | U | U | – | U | P | U | U | U |
| Hoodie Mouse · [r36 · Cast](../Mac/Cast/r36.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Horned Monster · [r28 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r28.png) | Jointed | 19 | U | P | U | P | U | U | – | U | P | U | U | U |
| House Head · [r30 · Dec 28, 2026 at 1:56 PM](../Mac/Original-Likes/r30.png) | Jointed | 24 | U | P | U | P | U | U | – | U | P | U | U | U |
| Inspector · [surveyor · Review 514](../Mac/Original-Likes/surveyor.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Jo · [hoops · Saved review 521](../Mac/Original-Likes/hoops.png) | Court | 13 | U | P | U | P | U | U | – | P | P | U | U | U |
| King Mouse · [r37 · Cast](../Mac/Cast/r37.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Kit · [kid · Review 514](../Mac/Original-Likes/kid.png) | Neighbor | 13 | U | P | U | P | U | U | – | P | P | U | U | U |
| Librarian Mouse · [r52 · Cast](../Mac/Cast/r52.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Mail Carrier Mouse · [r57 · Cast](../Mac/Cast/r57.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Mountain Guy · [mountain · Review 520](../Mac/Original-Likes/mountain.png) | Original | 0 | U | P | U | P | U | – | – | P | P | U | U | U |
| Mrs. Bloom · [bloom · Saved review 521](../Mac/Original-Likes/bloom.png) | Jointed | 21 | U | P | U | P | U | U | U | U | P | U | U | U |
| Mushroom · [r11 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r11.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Musician Mouse · [r39 · Cast](../Mac/Cast/r39.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Nico · [nico · Review 520](../Mac/Original-Likes/nico.png) | Court | 13 | U | P | U | P | U | U | – | P | P | U | U | U |
| Nurse Mouse · [r46 · Cast](../Mac/Cast/r46.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Officer Mouse · [r47 · Cast](../Mac/Cast/r47.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Ollie · [skater · Review 514](../Mac/Original-Likes/skater.png) | Jointed | 8 | U | P | U | P | U | U | U | U | P | U | U | U |
| One Eye · [r24 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r24.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Overalls Mouse · [r33 · Cast](../Mac/Cast/r33.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Owl · [b11 · Cast](../Mac/Cast/b11.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Pastry Chef Mouse · [r59 · Cast](../Mac/Cast/r59.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Pigeon · [b0 · Cast](../Mac/Cast/b0.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Pip · [pip · Review 520](../Mac/Original-Likes/pip.png) | Court | 13 | U | P | U | P | U | U | – | P | P | U | U | U |
| Planet Head · [r29 · Dec 28, 2026 at 1:35 PM](../Mac/Original-Likes/r29.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Princess · [r9 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r9.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Rabbit · [r0 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r0.png) | Jointed | 15 | U | P | U | P | U | U | – | U | P | U | U | U |
| Rain Cloud · [r25 · Saved review 13:59 ET](../Mac/Original-Likes/r25.png) | Jointed | 0 | U | P | U | P | U | U | – | U | P | U | U | U |
| Ranger Mouse · [r60 · Cast](../Mac/Cast/r60.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Rat King · [king · Review 514](../Mac/Original-Likes/king.png) | Jointed | 16 | U | P | U | P | U | U | – | U | P | U | U | U |
| Robot · [r7 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r7.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Sal · [pizza · Review 515](../Mac/Original-Likes/pizza.png) | Neighbor | 21 | U | P | U | P | U | U | U | P | P | U | U | U |
| Scallop Egg · [b8 · Cast](../Mac/Cast/b8.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Scarf Bird · [b18 · Cast](../Mac/Cast/b18.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Scientist Mouse · [r55 · Cast](../Mac/Cast/r55.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Shopkeeper Mouse · [r50 · Cast](../Mac/Cast/r50.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Skater Mouse · [r54 · Cast](../Mac/Cast/r54.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Skeleton · [r16 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r16.png) | Jointed | 5 | U | P | U | P | U | U | – | U | P | U | U | U |
| Space Mouse · [r61 · Dec 28, 2026 at 1:56 PM](../Mac/Original-Likes/r61.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Spike Crest · [b4 · Cast](../Mac/Cast/b4.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Spotted Egg · [b5 · Cast](../Mac/Cast/b5.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Spritz · [spritz · Review 514](../Mac/Original-Likes/spritz.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Square Chick · [b10 · Cast](../Mac/Cast/b10.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Star Glasses · [r6 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r6.png) | Jointed | 8 | U | P | U | P | U | U | – | U | P | U | U | U |
| Star Head · [r14 · Dec 28, 2026 at 11:50 AM](../Mac/Original-Likes/r14.png) | Jointed | 16 | U | P | U | P | U | U | – | U | P | U | U | U |
| Stoop Cat · [r3 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r3.png) | Jointed | 15 | U | P | U | P | U | U | – | U | P | U | U | U |
| Stripe Block · [b3 · Cast](../Mac/Cast/b3.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Striped Kid · [r4 · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/r4.png) | Jointed | 16 | U | P | U | P | U | U | U | U | P | U | U | U |
| Student Mouse · [r43 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r43.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Tall Antenna · [b9 · Cast](../Mac/Cast/b9.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| Teacher Mouse · [r44 · Cast](../Mac/Cast/r44.png) | Mouse | 0 | U | P | U | P | U | U | – | P | P | U | U | U |
| Toucan · [b7 · Cast](../Mac/Cast/b7.png) | Wing | 0 | U | P | U | P | – | – | – | P | P | U | U | U |
| TV · [r21 · Review 520](../Mac/Original-Likes/r21.png) | Jointed | 0 | U | P | U | P | U | – | – | U | P | U | U | U |
| Windy Hat · [r2 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r2.png) | Jointed | 5 | U | P | U | P | U | U | U | U | P | U | U | U |

Run `node Mac/check-cast-motion.cjs` from the Laces checkout. Use `node Mac/check-live-motion.cjs <app resources directory> <saved project JSON>` to check a local project against its packaged Playtest renderer. Keep the project JSON out of Git.


## December 29, 2026 · 2.18.600–2.18.602 · Rig Review and cast corrections

The integrated check covered **105 Ink characters**. Comparing the saved project with the proposed stock update identified **155 changed views on 42 rigs**. Thirty mice account for 120 of those views. The elbow correction also affects Spritz and Coffee Cop during playback. The final Talk check includes Broccoli, bringing the review below to 45 characters. The counts describe the proposed revision before Jason’s later Wave edits. No new design approvals were recorded.

### Scope and findings

- **Rig Review and Parts** matched on 6,720 setups and 47,175 moving frames, including 735 full profile clips and isolated custom art. Each rig has eight headings and eight actions including static Stand. The motion test checked 53,760 samples, 7,072 mouse and bird foot contacts, 4,560 changes of action and 6,912 knee paths. Parts and Playtest matched on 26,712 sampled frames. The test also exercised 1,120 interrupted action changes.
- **Performance references** included Mountain Guy’s bent-knee Run and Ghost’s floating stride. Their startup joints matched across 576 frames. The court lineup, Sal, Bea, Kit and Alien retained their dedicated motion tests. Inspected sampled Walk, Run and Wave sheets for all 105 characters. Separate scripted performances, including Coffee Cop’s patrol-car opening, were outside this review.
- **Graffiti Kid** follows panels 2 and 3 of the original Like, round B13929DB. Compared the crown beanie, cropped hoodie, paint marks, grip and hand-on-hip Talk with the sheet. The first front Wave showed cream outside the elbow at mid-cycle. The corrected bridge follows the upper arm. Across 3,136 samples covering every direction and action including both loop endpoints, the can and hand pivots stayed together. Shoulder and ankle errors stayed below 0.001 drawing units. The 5,488 sampled leg paths ended at their respective shoes. His shorter Run keeps a bent knee and steadies the can.
- **Saved Wave edits** on Graffiti Kid’s Front, ¾ R, Right and ¾ L belong to Jason. All four survived unchanged. In 2.18.601 the native project retained all 175 records from 2.18.600, plus one fully editable Cast revision. Compared the decoded project with the expected upgrade and found no differences in the 176 rigs, local artwork or master records. The expanded Parts comparison including the extra version covered 6,784 setups, 47,618 moving frames and 742 full profile clips.
- **Standalone review** showed Graffiti Kid’s Wave in All views. Pausing and advancing one frame moved the prospective note from frame 24 to 25. Switched to All poses, selected Talk, compared the Front rig to its original Like, and opened its 27 layers with Edit in Parts. Verified both versions save distinct drafts on a disposable project. The native host returned the Rig Rounds status. Tested submission with a simulated receiver to avoid creating a real task. The final 2.18.602 window resumed the Cast revision on Front Talk with Compare active. Playback advanced against the original Like. The 176 saved rigs and existing notes matched the expected project after reload.
- **Story elbows** passed a second check across all headings and actions on nine rigs. The independent audit measured 6,120 forearm endpoints in 3,456 frames. Every measured endpoint met its wrist within 0.001 drawing units. Moved pivots, resized art and private SVGs keep their own drawings. Endpoint alignment alone cannot establish thumb direction or finger contact.
- **Prop checks** covered Windy Hat’s parrot on the sleeve, Cowboy’s horse facing out from under the chin and Gus’s lowered tool during the profile Wave. Side and diagonal Talk checks included the mouse smiles, the two mustaches and the profile face outlines. Ghost Mouse stays mouthless. The first inspection found Broccoli and Coffee Cop speaking over their outlines. Re-registered the alternate Talk drawings inside the stalk and cup in both profiles and forward diagonals. This preserves their saved poses, pivots, base artwork, and Wave overrides. The existing resting profile still places Broccoli’s eye and Coffee Cop’s mustache at the edge.
- **Still untested** are full-speed stops, departures and crowded corners for each actor, live approach and exit from conversations, normal shoe-height and close camera comparisons with shadows and HUD, manual Sketch round trips, and final exported strips. These sampled checks do not establish approval for a new performance.

### Checks by character

The columns follow [Every character review](../../CHARACTER_STANDARDS.md#every-character-review). They cover identity and scale, parts, ink, face, clothing, hands, props, support, turns, movement, interaction and gameplay. **P** means pass within the sampled scope, **F** needs a fix, **U** remains untested and **–** means the feature does not apply. The linked references retain the evidence from 2.18.599. A Cast link alone leaves approval unverified. Both profiles means Right and Left. Both diagonals means ¾ R and ¾ L. Elbow checks span all eight directions. Movement remains open pending normal-speed review.

| Character and reference | Changed view or playback check | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Artist Mouse · [r53 · Cast](../Mac/Cast/r53.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Athlete Mouse · [r41 · Cast](../Mac/Cast/r41.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Band Leader Mouse · [r58 · Cast](../Mac/Cast/r58.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Barista Mouse · [r51 · Cast](../Mac/Cast/r51.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Basketball Mouse · [ballmouse · Saved review 521](../Mac/Original-Likes/ballmouse.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Bea · [mail · Review 515](../Mac/Original-Likes/mail.png) | Both profiles | U | P | U | P | U | U | U | P | P | U | U | U |
| Broccoli · [r27 · F777](../Mac/Original-Likes/r27.png) | Talk registration in profiles and diagonals | U | P | U | P | U | U | – | U | P | U | U | U |
| Bookworm Mouse · [r35 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r35.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Builder Mouse · [r49 · Cast](../Mac/Cast/r49.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Chef Mouse · [r38 · Cast](../Mac/Cast/r38.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Coffee Cop · [cop · Review 514](../Mac/Original-Likes/cop.png) | Elbows and Talk registration | U | P | U | P | U | U | – | U | P | U | U | U |
| Cowboy · [r17 · Dec 28, 2026 at 1:35 PM](../Mac/Original-Likes/r17.png) | Right, horse | U | P | U | P | U | U | P | U | P | U | U | U |
| Curator · [curator · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/curator.png) | Both profiles and diagonals, elbows | U | P | U | P | U | U | – | U | P | U | U | U |
| DJ Mouse · [r42 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r42.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Dee · [dance · Review 516](../Mac/Original-Likes/dance.png) | Both profiles, elbows | U | P | U | P | U | U | U | U | P | U | U | U |
| Doctor Mouse · [r45 · Cast](../Mac/Cast/r45.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Explorer Mouse · [r40 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r40.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Firefighter Mouse · [r48 · Cast](../Mac/Cast/r48.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Flower Mouse · [r34 · Cast](../Mac/Cast/r34.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Fry Guys · [buyer · Review 516](../Mac/Original-Likes/buyer.png) | Both profiles and diagonals, elbows | U | P | U | P | U | U | – | U | P | U | U | U |
| Gardener Mouse · [r56 · Cast](../Mac/Cast/r56.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Graffiti Kid · [artist · Dec 28, 2026 at 11:44 AM](../Mac/Original-Likes/artist.png) | All views, can and Wave, elbows | P | P | P | P | P | P | P | P | P | U | U | U |
| Gus · [gus · Review 519](../Mac/Original-Likes/gus.png) | Both profiles, tool and Wave, elbows | U | P | U | P | U | U | P | U | P | U | U | U |
| Hoodie Mouse · [r36 · Cast](../Mac/Cast/r36.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Inspector · [surveyor · Review 514](../Mac/Original-Likes/surveyor.png) | Both profiles, elbows | U | P | U | P | U | U | – | U | P | U | U | U |
| King Mouse · [r37 · Cast](../Mac/Cast/r37.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Kit · [kid · Review 514](../Mac/Original-Likes/kid.png) | Both profiles | U | P | U | P | U | U | – | P | P | U | U | U |
| Librarian Mouse · [r52 · Cast](../Mac/Cast/r52.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Mail Carrier Mouse · [r57 · Cast](../Mac/Cast/r57.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Musician Mouse · [r39 · Cast](../Mac/Cast/r39.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Nurse Mouse · [r46 · Cast](../Mac/Cast/r46.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Officer Mouse · [r47 · Cast](../Mac/Cast/r47.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Ollie · [skater · Review 514](../Mac/Original-Likes/skater.png) | Both profiles, elbows | U | P | U | P | U | U | U | U | P | U | U | U |
| Overalls Mouse · [r33 · Cast](../Mac/Cast/r33.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Pastry Chef Mouse · [r59 · Cast](../Mac/Cast/r59.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Ranger Mouse · [r60 · Cast](../Mac/Cast/r60.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Sal · [pizza · Review 515](../Mac/Original-Likes/pizza.png) | Both profiles, mustache | U | P | U | P | U | U | U | P | P | U | U | U |
| Scientist Mouse · [r55 · Cast](../Mac/Cast/r55.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Shopkeeper Mouse · [r50 · Cast](../Mac/Cast/r50.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Skater Mouse · [r54 · Cast](../Mac/Cast/r54.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Space Mouse · [r61 · Dec 28, 2026 at 1:56 PM](../Mac/Original-Likes/r61.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Spritz · [spritz · Review 514](../Mac/Original-Likes/spritz.png) | Elbows only | U | P | U | P | U | U | – | U | P | U | U | U |
| Student Mouse · [r43 · Dec 28, 2026 at 1:44 PM](../Mac/Original-Likes/r43.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Teacher Mouse · [r44 · Cast](../Mac/Cast/r44.png) | Talk, both profiles and diagonals | U | P | U | P | U | U | – | P | P | U | U | U |
| Windy Hat · [r2 · Dec 28, 2026 at 11:37 AM](../Mac/Original-Likes/r2.png) | Both profiles and diagonals, parrot | U | P | U | P | U | U | P | U | P | U | U | U |

## 2.18.604 · First six in the neighborhood

F788 · December 29, 2026. **Playtest → Scenes → Meet the six** reads the same saved Parts views as normal play. This is a gameplay review of those rigs. Keep the existing votes.

The numbered columns use the checklist above. **P** means pass for the stated sample, **U** means untested or incomplete and **–** means not applicable. All six were visible together at shoe height in the standalone app. Visual samples include front, right and back Walk, Run and Talk, plus the front Wave in the park. Eight-view checks compare drawing commands throughout each cycle. Human review of every turn in a crowd remains open.

| Character and reference | Changed view or playback check | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Mountain Guy · [mountain · Review 520](../Mac/Original-Likes/mountain.png) | Right Run knees, cloud orbit over nine strides | P | P | P | P | – | – | – | P | P | P | U | U |
| Ghost · [ghost · Review 514](../Mac/Original-Likes/ghost.png) | Floating stride, sheet and crown. Street mesh reused | P | P | P | P | P | – | – | P | P | P | U | U |
| Graffiti Kid · [artist · B13929DB](../Mac/Original-Likes/artist.png) | Cast revision, spray can grip, hat, approach, reply and withdrawal | P | P | P | P | P | P | P | P | P | P | P | P |
| Mrs. Bloom · [bloom · Saved review 521](../Mac/Original-Likes/bloom.png) | Grocery bag, curb conversation, stepping in and recovering the route | P | P | P | P | P | P | P | P | P | U | P | U |
| Coffee Cop · [cop · Review 514](../Mac/Original-Likes/cop.png) | Face in profile, front and ¾ Wave forearm joined after saved pose edits | P | P | P | P | P | P | – | P | P | P | U | U |
| Broccoli · [r27 · F777](../Mac/Original-Likes/r27.png) | Face on narrow stalk, shoulders and resident 27 handoff | P | P | P | P | P | P | – | P | P | P | U | U |

- **Playback.** Compared 10,684 frames for these six within 37,396 comparisons each for stock and saved projects. Rechecked both face crops and Coffee Cop’s waving arm on the packaged build. All 176 saved rigs, master and custom drawings, and review data matched the earlier snapshot.
- **Interaction.** Tried all five lineup actions and spoke to Graffiti Kid in the native app. Mrs. Bloom’s checkpoint in 2.18.603 changed from the crossing instruction to directional warnings and back. Her complete crossing, reward and track follow-up still need a continuous playthrough. A fence partly obscured the shoes from the saved My scene starting angle.
- **Remaining checks.** The simulated wire release and skip left three active routes, three colliders and zero orphan dialogue cues. The native window became unavailable before a continuous opening replay. Still check the wire pair leaving, the car and spray chase, Broccoli on the sidewalk, Ghost at the cemetery and conversations outside the sample above. The opening, shoe handoffs, flowers, coin toss and track routines retain their scene-specific drawings.

## First Run review · 2.18.605

**Broccoli · Ink and Graffiti Kid · Cast revision** are the first pair to review in motion. In Rig Review, start with Run at 1× in Right, then ¾ R. Compare three strides with Mountain Guy. Pause on frames 6 and 12, then advance to the landings on 7 and 1. Watch the trailing heel, the spray can grip and the way Broccoli’s head follows the body.

The two steps look uneven in the saved rigs. At default stride, the horizontal separation between the ankle pivots changes as follows, in units on the 480-wide drawing.

| Character | View | Frame 6 | Frame 12 |
| --- | --- | ---: | ---: |
| Graffiti Kid | ¾ R | 86.5 | 4.8 |
| Graffiti Kid | Right | 83.2 | 32.8 |
| Broccoli | ¾ R | 79.4 | 21.1 |
| Broccoli | Right | 82.4 | 59.7 |

Graffiti Kid’s sneakers almost merge in ¾ R on frame 12. The same overlap appears in ¾ L on frame 6. His ¾ R stance places the ankles 45.6 units apart when stride is set to zero in a test copy. The run adds about 41 units on one step and subtracts them on the other. Both characters also straighten the legs in flight. For the first motion pass, try a stronger heel tuck and account for the stance when swinging the legs. Preserve Broccoli’s approved placements (F777) and both versions of Graffiti Kid (F786).

The check used a read-only copy of the standalone rigs. Parts and Rig Review agreed at all 12 frames and the loop boundary in eight directions for both characters. Packaged Playtest drawing commands matched 2.18.604 for the 192 Run frames. These observations come from rendered frames. Normal-speed playback and the artistic decision remain open. No rig, motion setting or vote changed.

## 2.18.606 · Broccoli Walk and ghost actions

**Broccoli · Ink** uses the [r27 Like](../Mac/Original-Likes/r27.png), Jason’s saved neckline (F777, F796) and the [Walk reference](../Mac/References/Walk-and-run.md) (F193, F797). The old rotation depended on airborne lift, so both shoes stayed flat at contact. The new Walk rolls through heel, sole and toe as the knee bends. The rear view shows the grooves beneath the raised heel. In Right, the leading shoe starts at −15°, rests flat at frames 4 and 7 and reaches +16.5° on frame 10. The second step starts on frame 13. Left mirrors the action.

The saved project had the fit on Wave. The one-time transfer copied 64 adjustments and 133 layer positions into the eight untouched Walk views. Wave, Run, other poses, private artwork and other saved rigs were unchanged. A pre-existing Walk adjustment or order protects that entire view. Both sides of an edited leg keep the same registration when moved together.

| Character and check | Evidence | Still to review |
| --- | --- | --- |
| Broccoli 1–3 | The floret silhouette, original ink, sneakers and separate parts carry through the Walk. | Compare at street scale with Mountain Guy and Ghost. |
| Broccoli 4–7 | Saved face and hands stayed attached. The shirt covered the stalk and kept the collar visible in all eight directions. No held prop. | Speech was outside this pass. |
| Broccoli 8–10 | Reviewed 192 Walk frames over eight directions. Both knees bend. Profile support stayed within half a pixel of the resting sole. The loop repeats without holding frame 1 twice. A second pass checked private shoes. | Artist review at 1× in Right and Back. |
| Broccoli 11–12 | Tested the rig with the gameplay renderer. | Check conversation distance, street shadows and stopping in a live encounter. |
| Crown Goose b0 · 8–10 | A corrected PNG alpha check exposed a 1.32 px toe error on ¾ R Run. Both sides now use the same toe contact measurement. The 7,072 mouse and bird contact samples pass. | No change to art or cadence. Other checks and live scenes were outside this calibration. |
| Ghost and Ghost Mouse · actions | Checked both ghosts and the other 103 stock rigs. Float is an extra action on the two ghosts. The two editors and review preserve saved overrides and original motion data. Old scene assignments remain playable. | The comparison tests still exercise archived Float poses for file compatibility. No ghost redesign. |

**Approval pending (F798).** Start with Broccoli alone. After Jason approves, look for the same flat-footed step on other grounded walkers in small batches. Log passed, changed, skipped and untested characters with reasons. Preserve any intentionally different gait. Keep the first Run pair a separate review.

Standalone 2.18.606 restored the open Graffiti Kid Wave in Compare, Back, 1×. The seven actions appeared without Float. Kept the active review in place. The saved cast matched the expected 176 rigs after reload. Playtest matched the saved Parts output in 37,396 rendered frame checks. Ghost selection and Broccoli’s new Walk were verified in isolated tests with the real renderers. The native window was in use on Graffiti Kid.

## 2.18.607 · Broccoli and Graffiti Kid

**Broccoli · Ink** · [r27 Like](../Mac/Original-Likes/r27.png) · F796–798 and F802–805. The profile eye crop was displacing the drawing by 16.5 pixels from the saved pivot. The ¾ crops had their own offsets. Comparing only the two renderers missed this because both used the same offset. Compare each visible center against the artist's latest fitted view. A pre-drawn Talk arm also hid the adjusted sleeve in ¾ L. Use the fitted joints to gesture and the mouth drawing to speak.

**Graffiti Kid · Ink and Cast revision** · [artist Like](../Mac/Original-Likes/artist.png) · F800. One rounded hood follows the shirt under the head and over the shoulders. It has independent positions in Rear R, Back and Rear L. The old hood and fold are still available to edited projects. The scripted opening stays separate.

| Checks | Broccoli | Graffiti Kid |
| --- | --- | --- |
| 1–3 · Identity, parts and ink | All 16 saved sleeve placements, pivots, drawings, dimensions and rotations matched. The edited shirt closes gaps at both side seams. | Rear hood uses one shared vector. Shirt, hair, hat and can remain separate. The five other views were unchanged. |
| 4–7 · Face, clothing, hands and props | Both eyes remain visible in each front ¾ view. Both profile face crops matched the latest Wave. Front palm turns inward at the wrist. Checked Talk ¾ L at 21/36. A minor overlap at the lifted right shoulder remains at high magnification. The left sleeve sits lower as fitted. No prop. | Inspected the folded edge and both cuffs through Wave. Hiding or moving the hood leaves the head, cords, hat, can and shirt in place. |
| 8–10 · Motion | Reviewed 384 Wave and 288 Talk samples and 80 transitions in eight views. Wave wrist coordinates matched the previous fit. The 606 Walk timing is still awaiting artist approval. | Compared 1,736 frames. Only the 651 rear samples changed. Checked a temporary Wave · Back edit in isolation and after reload. |
| 11–12 · Interaction and game | Checked Parts and Rig Review against the same data. Live street conversation, stopping at the curb and direct comparison to Mountain and Ghost at street scale remain open. | Rechecked pose isolation. No new in-scene intro or normal-speed street comparison with Mountain and Ghost in this pass. |

The project copy contained 176 rigs. Eight Broccoli views and three rear views on each Graffiti Kid changed. The second load made zero further changes. A separate test protects base edits, tailored Walk, private art, order-only edits and Talk overrides. Keep this change local while Broccoli's Walk is under review.

After standalone 2.18.607 reloaded, all 176 saved rigs matched the checked copy. Broccoli's 192 Walk frames kept the expected eye count and collar order in eight views. Rig Review matched Parts on 47,618 frames from this project. Playtest matched Parts on 37,396 samples and passed 1,120 action changes. The running window was in use on Accessories Shop → Laces with Wet Paint in Jump. The character checks used the saved rigs and packaged renderer without switching away from the shop.

## 2.18.608 · Broccoli’s stride and rear shoes

[Broccoli · r27](../Mac/Original-Likes/r27.png) · F807–810. This pass uses the current fitted rig. Review **Walk → Back**, **Walk → Front**, then **Run → Right** in Rig Review at 1×. Keep the motion on Broccoli pending Jason’s approval (F798). The removal of rear tread applies across the cast.

| Checks | Broccoli · Ink | [Coffee Cop](../Mac/Original-Likes/cop.png) |
| --- | --- | --- |
| 1–3 · Rig and artwork | The standalone project matched its pre-update snapshot across all 176 rigs and custom art. No pose migration. | The shared rear shoe and scripted fallback keep the outline, anchor and moving seam. The loader recognizes the old stock underside without rewriting local SVGs. |
| 4–7 · Face, clothes and arms | Checked eyes, head, body and collar over 288 frames. In Front Walk the arm opposite the landing shoe leads through sleeve, elbow and palm. Explicit Walk orders take precedence. No held object. | The opening still uses separate scripted art. All 181 sampled opening drawings matched the previous build. |
| 8–10 · Motion | In Back, the knee moves outward by up to 2.76 rig units in Walk and 4.71 in Run. Back and both rear diagonals had zero extra soles in 108 samples. The 12-frame Run follows Mountain’s contact, compression, push and flight timing. In profile the shoe lands at −18°, rolls flat and pushes off at 33°. Both feet clear on 6 and 12. | Compared 384 Walk and Run drawings. Only 24 raised rear heels changed. The seam still travels eight units. Checked the old and new stock SVG, fallback and private replacements in isolation. |
| 11–12 · Editor and game | The native app played Walk in Front and Back and Run in profile and Back. Rig Review matched Parts on 47,618 project frames. Packaged Playtest matched Parts on 37,396 samples with 1,120 action changes checked. | Opening launch and replay passed in the package checks. No change to Coffee Cop’s cadence or other views. |

Mountain and Ghost retained their startup performances in the 576-frame check. A live street comparison with both references, curb stops, conversations and exported strips remain untested in this pass. No review votes were changed.

## 2.18.611 · Broccoli and the current Rig Review batch

[Broccoli · r27](../Mac/Original-Likes/r27.png) · F811–815. In **Rig Review → In review**, select Broccoli. Compare Run and Hop at half speed, then Wave and Talk at 1×. The arrows beside the pose dropdown step through the feedback for this character. Review covers the 15 submitted notes. New drafts stay editable.

| Checks | Result |
| --- | --- |
| 1–3 · Rig and artwork | Compared against the standalone rig. No migration. Stock changes were confined to Broccoli’s three mouth entries. The shared sleeves and hand masters stayed intact. |
| 4–7 · Face, clothes and arms | Front Talk has a neutral opening. Both profile mouths sit lower and toward the facing edge. Right gestures forward. On Wave, ¾ R, Right and Rear L follow the moving elbow and wrist through blends. Changed pivots, replacement ink and resized arm pieces keep the artist’s drawing. |
| 8–10 · Motion | Front and Back Run alternate the arm lead. In profile the torso moves ahead over the supporting foot. The Hop arms gather together, rear knees bend outward and translated leg pairs bend at both diagonals. Run ¾ R has a brief hand overlap near frame 7. Review before extending changes to other rigs. |
| 11–12 · Editor and game | Tested 1,736 frames on the saved rig and 2,400 transition samples. Walk, Idle and Rest matched 2.18.608. Rig Review matched Parts on 47,618 frames. Mountain and Ghost kept their startup performances across 576 samples. |

Tested the dropdown against a copy of the current changes and independently against drafts, cleared votes, late round history, pins and both Graffiti Kid versions. Verified that the workspace app resumed Rig Review on 2.18.611. Tested the dropdown and both note controls in an isolated copy while the artist was editing. Packaged Playtest matched Parts on 37,396 samples with 1,120 interrupted action changes. Live street encounters, separate scripted sequences and exported strips remain outside this pass.

## 2.18.612–614 · Graffiti Kid’s stride and Rig Review controls

[Graffiti Kid · Cast revision](../Mac/Original-Likes/artist.png) · F816–818. In **Rig Review → In review**, select Graffiti Kid’s Cast revision. Watch Walk and Run from the side first, then check both end views and the crossing feet in the diagonals. The original rig with edits remains separate. Broccoli’s Back Walk keeps the alternating arm lead from 612.

| Checks | Result |
| --- | --- |
| 1–3 · Rig and artwork | Compared 1,736 samples with the previous performance on a copy of the saved rig. The only differences were the 16 Walk and Run clips. The standalone project retained all 176 rigs and custom drawings during packaging. |
| 4–7 · Face, clothes and arms | No relative changes to the upper body, including hand and can placement. All 16 submitted notes still open the corresponding revision, pose and view. |
| 8–10 · Motion | Tested both knee paths and shoe contacts through every step. Heels land, soles take weight and toes push off. Run clears the ground on frames 6 and 12. Rear views keep a clean heel. Diagonal feet briefly overlap at the passing pose. Mountain and Ghost matched the 576 startup samples. |
| 11–12 · Editor and game | Rig Review matched Parts across 47,618 moving samples with the saved project. The packaged Playtest renderer matched 37,396 samples and passed 1,120 interrupted transitions. |

Tested Speed, Bounce and Tilt per version, pose and view, across all four layouts. In a disposable review, Broccoli’s right Run kept 77%, 0% and 121% through reload while Front stayed at 100%. Reset restored the underlying settings. Checked 352 moving clips on seven rigs. Tilt scales the existing lean, so Mountain’s straight-on Front and Back runs retain their zero forward projection. Stored preview values do not change the motion bank, exports or game. The open 612 playtest was left alone. Normal-speed playback in that native session, live street encounters, scripted scenes and export strips were outside this check.

## 2.18.665 · Square Chick and Owl turns

F899–901. Compare the 2.18.662 standalone rigs in both directions through Stand, Idle, Walk, Run, Hop, Wave and Talk. Owl’s notes were left on Walk frame 1. Jason requested the corrections across the seven actions for those specific views. Both birds retain their front and back drawings.

| Checks | Square Chick | Owl |
| --- | --- | --- |
| 1–3 · Identity, parts and ink | Kept the square silhouette and separate fan. Only its position changed. | Kept the round silhouette, independent eyes, glasses and ear tufts. Checked 441 individual layer edits. |
| 4–7 · Face, limbs and props | The face and wings match the earlier drawings. | Eyes and frames move eight units toward the bill in both front diagonals. In profile the near tuft sits in the middle and the far tuft peeks over the head. |
| 8–10 · Support and movement | At least 43% of the fan extends outside the body in every turn, with overlap at its base. No change in leg or foot contact. | Far wing sits behind the body, opposite the visible wing in both rear diagonals. Both feet keep their original timing and contact. |
| 11–12 · Interaction and game | Checked 1,736 samples, including speech, and separate scripted flight frames. | Checked 1,736 samples, including speech, and separate scripted flight frames. |

Compared the two birds at matched height with Mountain and Ghost. Neither bird uses clothes, hands or a carried prop. Verified 84 edited views per bird and a second load on copies of the saved project. Across 2,560 scripted samples, only the six turning directions for these birds differed. A continuous street encounter and exports remain untested.

On disposable Rig Review records the first nonblank input selected Revise and pinned the paused frame. Erasing the draft restored the previous vote. Later explicit votes survived further typing. Checked paste, reload, direction and rig switches, and preservation of previously submitted notes. Typing alone never started a submission.

## 2.18.667 · Nine birds across seven actions

F902 covers Rig Round 6894D270, including its four notes without votes. Compare the saved 2.18.665 rigs and the 2.18.666 Stand drawings. Keep each correction in the marked direction through Stand, Idle, Walk, Run, Hop, Wave and Talk. The earlier Owl check covered profile placement but missed the tip angle and the depth of the diagonal ears.

| Cast reference | Checks 1–3, identity and ink | Checks 4–7, face, wings and accessories | Checks 8–12, motion and playback |
| --- | --- | --- | --- |
| b9 Tall Antenna | Pass. Kept the thin neck and antennae. | Pass. One wing on each side in both rear diagonals. | Pass in 14 combinations. Both wings stay attached. |
| b11 Owl | Pass. Kept both tufts and the glasses separate. | Fixed. Rear ear sits behind the body on four diagonals. The near tip points up in profile. | Pass in 42 combinations. Both profiles keep the centered tuft. |
| b12 Flamingo | Pass. Retained the long legs and bill. | Fixed both rear wings, including the unvoted left note. | Pass in 14 combinations. The feet keep their original contact. |
| b13 Broccoli Top | Pass. Kept the tuft independent. | Pass. Wings frame the rear silhouette. | Pass in 14 combinations. The tuft keeps its motion. |
| b14 Dot Triangle | Pass. Kept the narrow shoulder and dots. | Fixed both unvoted rear diagonals. Reduced the far wing reach to fit. | Pass in 14 combinations. The far wing stays connected. |
| b15 Flower Wing | Pass. Both wing flowers remain intact. | Fixed both rear diagonals, including the unvoted right note. | Pass in 14 combinations. The body partly covers the far flower. |
| b16 Bowtie Bird | Pass. Split the profile bow from the original ink. | Fixed both rear diagonals, moved the front diagonal wings out and moved the profile knot toward the bill. | Pass in 42 combinations. The knot stays on the chest. |
| b17 Fan Crest | Pass. Kept the full fan. | Pass. Both rear wings read on opposite sides. | Pass in 14 combinations. The crest keeps its motion. |
| b18 Scarf Bird | Pass. Separated the original scarf from the head. | Fixed the rear wings. Reduced the scarf to 72% in all eight views. | Pass in 56 combinations. A raised wing can cover the loose end. The band stays visible. |

Compared 15,624 samples between Parts and Rig Review. All 6,944 samples in the marked directions showed the corrections. The other 8,680 matched the previous rigs. Tested private edits, repeat loads, speech and action transitions on copies. Each bird retains its original leg cycle. Human hands, shoes and carried props are N/A. Separate scripted flight checks covered both wing extremes and reflection. Continuous street encounters and exported strips remain untested.

## 2.18.668–669 · Neckwear placement

F903, round 31296DF2. Compare the saved 2.18.667 views with Stand, Idle, Walk, Run, Hop, Wave and Talk at the same scale and phase. The previous check verified the visibility of the scarf and the attachment of the bow. This check adds the position of the band relative to the neck seam and the knot relative to the profile contour.

| Cast reference | Checks 1–3, identity and ink | Checks 4–7, attachment | Checks 8–12, motion and playback |
| --- | --- | --- | --- |
| b16 Bowtie Bird | Pass. Retained the original knot, fabric and wings. | Fixed both profiles. The bow moved eight more units toward the bill on each side. The knot sits at the chest contour. | Pass in 14 combinations. The remaining six views retain their original placement. |
| b18 Scarf Bird | Pass. Kept the separate scarf at 72% scale. | Fixed all eight views. The band wraps the base of the neck. In rear views it draws over the shoulders and behind the near wing. | Pass in 56 combinations. The wing can cover the loose end when raised. In scripted poses the head can nod above the band. |

At larger scale the first pass showed a thin second line at the back of the neck. In 669 the band sits two units higher over the rear seam, two units lower in front and closer to the center of the neck in the four forward turns. The knot briefly touches the bill during the deepest scripted nod.

Compared 3,472 samples with the 667 version. Only the two profile bows and the eight scarves changed. Both rigs retain their original foot and wing timing. Repeated setup and saved edits were checked on copies. Hands, shoes and held props are N/A. Continuous street encounters and exported strips remain untested.

## 2.18.670–671 · Rear turns across the flock

F904 extends F900 and F902. Round 46D6E8EB marked six birds in Stand. Jason clarified that every bird should follow the same rule across animations. The earlier test sampled marked headings and missed the rest of the flock. It also checked wing placement without verifying which wing led a wave.

In Rear L, the screen-left wing sits over the body. The screen-right wing emerges from behind it. Rear R mirrors that arrangement. The mirrored drawings keep their existing layer IDs. Check screen position and paint order separately.

| Cast reference | Checks 1–3, identity and ink | Checks 4–7, wing contact and depth | Checks 8–12, motion and playback |
| --- | --- | --- | --- |
| Cap Bird | Retained the original thin stroke and the older saved crop. | Added the second wing. Moved the far tip out 16 units to keep it visible behind the body. | Checked all 434 rear frames. Both strokes stay attached and the near wing leads the wave. |
| b0 Pigeon, stored as Crown Goose | Kept the crown, collar and striped wing. | Reused the folded Back wing in front and tucked the long wing behind the body. | Both wings move independently. Checked the separate flight drawing. |
| b1–8, b10 and b19 | Retained the individual contours, coloring and head details. | Separated the shoulders to fit each body. Square Chick keeps the extended tail. | Checked both rear turns through all seven actions. |
| b9 and b11–18 | Retained the earlier nine fits and the scarf and bow changes. | Preserved the narrower far wing placement on Dot Triangle. | The visible wing now leads Wave and Talk. The other six directions keep their previous performance. |

Checked 21 birds in 294 combinations of direction and action, including 9,114 rear frames. In 3,200 scripted samples, only the two rear turns on the eleven newly fitted flock birds differed. Copies of saved projects from 665 through 670 converged on the same 176 rigs. Reopening them left every layer unchanged. The protected edit test caught a reordered Cap Bird rig and the revised check preserves that order. Continuous street encounters and exported strips remain untested.

In the running 671 app, verified both Spike Crest rear angles in Rig Review and restored Stand, Left, Solo. The working save matched all 42 rear views. The 21 packaged rigs matched Parts on 36,456 frames across eight directions. Checked the street renderer on another 2,880 idle, walk and dodge frames plus the handoff to scripted flight.

## 2.18.673–675 · Town sleeves and approved performances

F910–F914 cover Cap Bird’s Stand exception, Toucan’s hinged bill, Astronaut’s four Stand angles, the Town profiles and promotion of finished rigs. The working desktop save includes private artwork and recovered originals. Verification used copies of that save.

| Characters | Shape and registration | Motion and edit checks |
| --- | --- | --- |
| Cap Bird, separate from Flock Cap Bird | Hide the far wing in the two rear Stand views only. | Preserve the animated wing, explicit layer order, private ink and later pose edits. |
| Toucan | Retain the upper bill and black tip in both profiles and both front ¾ turns. The lower bill pivots at the cheek. | Checked 144 Talk drawings, three openings per cycle. The other four views retained their art. |
| Astronaut | Re-aim the far sleeve in the two ¾ Stand views. Center the red band on the upper arm in profile. | Keep the two previously fitted Wave sleeves. Check the band during lift and return. |
| Cap Boy, One Eye, Fish Head, High Five | Close the shirt edges exposed by an arm swing. Retain the narrower cuts and dashed cuff. | Check both outlines through the two profile swings and changes of action. |
| Striped Kid, Cowboy, Windy Hat, Flower Cloud Girl | Fit the cap on the upper arm and keep the prop on its existing joint. | Checked frog, horse, parrot and watch clearance without moving the hands. |
| Robot, Hoodie Kid, Skeleton | Keep the two teal shirts and the black shirt. | Confirm that the seam follows the elbow while the hoodie strings stay on their own layer. |
| Curly Boy, Curly Girl, Rabbit, Stoop Cat, Star Glasses, Princess, Dog, Mushroom, Star Head, Flower Dress, Bear | Retain the rounded shoulders, hem and individual proportions. | Check both directions in the seven ground actions. Preserve Bear’s two authored Wave fits. |
| Broccoli, Alien, Planet Head, Rain Cloud | Preserve the existing fitted or long sleeve drawings. | Compared unchanged profiles. Duck belongs to Birds and retained its existing art. |
| Cap Bird, Pigeon, Fluff Ball, Flock Cap Bird, Stripe Block, Spike Crest, Spotted Egg, Glasses Chick, Toucan, Scallop Egg | Round 9 uses its current saved layers. Pigeon retains the Crown Goose part key. | Promoted the reviewed settings from 121 individual motion views. |
| Tall Antenna, Square Chick, Owl, Flamingo, Broccoli Top, Dot Triangle, Flower Wing, Bowtie Bird, Fan Crest, Scarf Bird | Round 10 retains each independent rig. | Promoted the reviewed settings from 170 motion views, including zero tilt and partial adjustments. |
| Broccoli and Graffiti Kid | Use Broccoli’s saved Ink rig and the artist’s Cast revision. | Retain 17 previously tuned views and the grip. Resolve old default artist placements in the play copy. Keep explicit originals in Custom. |

The saved cast comparison covered 59,504 Town samples. Only the 23 listed short-sleeve rigs changed. All 6,076 recorded hand and prop checks matched. For the 22 approved characters, the renderer comparison covered 39,248 samples across 1,232 combinations of view and action, 352 changes of heading or stride and 4,560 ground bird samples. The comparison included the serialized Playtest bundle, Rig Review, Parts and both placement palettes.

These checks cover rendered frames and transitions. They do not cover a continuous walk through every encounter on the Mac. The scripted guide, flight, landing, pecking, personality actions and mission gestures retain their own drawings. An unreviewed character appearing in the catalog does not imply approval.

In the installed 2.18.675 window, Characters showed the 22 approved entries once each. All listed 106 entries and Custom retained 71, including the 70 backups. Rig Review loaded 1,248 saved records. Checked the red cuff on Astronaut’s right side and observed Run advancing, then restored Stand, Right, Solo. All 176 saved rigs and the custom drawing collection matched the pre-update snapshot. A second 78,120-frame check covered the 22 approved rigs and 23 Town changes. The complete 103-character round test used the same packaged editor and runtime. All 536 signed bundle files matched the ZIP.

## 2.18.676–677 · Hands, sleeves and gesture depth

The Astronaut round (CDC14462, F915) and the cast-wide direction (F916–917) apply to the **drawn** hand. A wrist can be exactly on its pivot while the thumb is on the wrong side. Use the direction of the forearm and the visible palm, including the far hand when it swings past the shirt. Preserve fitted artwork, attachments, manual ranks and per-view timing.

Each entry uses the named Cast Review sheet in `Mac/Cast/<id>.png` and the 2.18.675 desktop save. The clip count measures action and direction pairs whose drawing commands changed in sampled comparisons. Each row covers all eight headings.

| Character and Cast ID | Changed clips | Fix and check |
| --- | ---: | --- |
| Astronaut (r13) | 15 | Six Wave and seven Talk thumb corrections. Keep the forearm over the helmet in ¾ R Wave, join the Left wrist and the Right Talk elbow, and fit the ¾ R Talk sleeve. Right Wave and the other 40 Likes matched. |
| Curly Boy (curly), Cap Boy (r22), Flower Cloud Girl (r20), Curly Girl (r1), Striped Kid (r4), Star Glasses (r6), Princess (r9), Dog (r10), Mushroom (r11), Star Head (r14), Flower Dress (r15), Skeleton (r16), Bear (r19), One Eye (r24) | 358 | Follow the speaking elbow with the short cuff. Turn the open hand at its own pivot. Compare both profiles and the raised Talk drawing. |
| Windy Hat (r2), Cowboy (r17), Ollie (skater) | 64 | Allow the greeting to reach behind the shoulder. Distinguish the lowered hand from the lifted one. Connect Cowboy’s pony puppet at its own cuff through the turns. |
| House Head (r30), Planet Head (r29), Rabbit (r0), Stoop Cat (r3), Robot (r7), Hoodie Kid (r8), Rain Cloud (r25), Fish Head (r26), Horned Monster (r28), High Five (r31), Dinosaur (r32) | 229 | Correct free palms in profile. Check turns through the lift and return without flipping the sleeve, attached art or grips. |
| Duck (r12) | 26 | Follow both profile sleeves and turn the raised conversational hand outside profile. |
| Dee (dance) | 20 | In Right, place the hand on the moving earcup. Sweep the elbow around the shoulder on release, keeping the cable and player separate. Check Wave into Talk and back. |
| Rat King (king) | 20 | Use the fur color at the elbow and put the lifted forearm under the patterned sleeve. Keep the hand visible. |
| Spritz (spritz), Fry Guys (buyer) | 52 | Connect the bent elbow on the moving arm. Check the profile swing and the change from a high Wave to Talk. |
| Gus (gus), Mrs. Bloom (bloom) | 30 | Check profile thumbs independently of the occupied hand. Retain the separately drawn rear palm on the long coat. |
| Inspector (surveyor), Coffee Cop (cop), Curator (curator) | 78 | Clear the torso on diagonal Talk poses. Allow the saved Coffee Cop lift while protecting an independently moved wrist. |
| Jo (hoops), Pip (pip), Nico (nico) | 21 | Expose the talking hand in ¾ R and Rear L through the whole cycle. Correct both profile Talk hands and the three rear Wave directions. |
| Sal (pizza), Bea (mail), Kit (kid) | 45 | Check the far hand on both halves of Walk and Run. Turn the Talk hand and the rear greeting without shifting props. |
| Ace (ace) | 3 | Turn the Wave palm in Rear R, Back and Rear L. Keep the earlier Talk drawing. |

**Results for each listed rig.** Checks 1–4 and 8 passed for retained design, parts, color, head and support drawings. No replacement sheets or new head or foot artwork. Checks 5–7 and 9 included the fixes above, with visual checks at small scale and enlarged samples. Check 10 passed for packaged playback against Parts. The full Playtest comparison covered 177,176 frames across 103 rigs, including every changed rig. The separate court and neighbor checks covered 1,960 interrupted frames and 1,792 override cases. Checks 11–12 remain untested for an individual street approach, conversation and departure at both camera distances for every actor. Scripted guide actions, flight, pecks and mission gestures still use their own drawings.

Across 106 saved rigs, Rig Review matched Parts on 6,784 poses and 47,618 moving frames. Compared 5,952 selectable clips against 2.18.675 using 60,029 samples. Stand used one drawing, each liked animation used its full cycle and each other animation used five phases. Changes affected 961 clips across the 46 rigs above. All 1,279 Likes matched, including the approved birds and the Graffiti Kid revision. No votes, notes or approvals were assigned during verification.

The running 2.18.677 Mac window loaded 1,296 review records. Checked Astronaut’s raised Talk hand in ¾ L and all eight Wave views at frame 31 of 48. Restored Solo, Talk, ¾ L and resumed playback. The saved cast and private drawing data matched the original snapshot.


## 2.18.678 · Mouse tails and transitions

F920 revises Artist Mouse’s first Stand turn and both rear quarters. F733 keeps one tail design and F722 retains Ghost Mouse’s tail under the sheet. The named references below are the corresponding Cast Review sheets in `Mac/Cast`. Each mouse uses its own saved layers from 2.18.677.

| Mouse | Sheet | Checks 1–8 | 9 and 10 · eight turns and motion | 11 and 12 · interaction and play |
| --- | --- | --- | --- | --- |
| Basketball | ballmouse.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Overalls | r33.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Flower | r34.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Bookworm | r35.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Hoodie | r36.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| King | r37.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Chef | r38.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Musician | r39.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Explorer | r40.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Athlete | r41.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| DJ | r42.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Student | r43.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Teacher | r44.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Doctor | r45.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Nurse | r46.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Officer | r47.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Firefighter | r48.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Builder | r49.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Shopkeeper | r50.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Barista | r51.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Librarian | r52.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Artist | r53.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Skater | r54.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Scientist | r55.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Gardener | r56.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Mail Carrier | r57.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Band Leader | r58.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Pastry Chef | r59.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Ranger | r60.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Space | r61.png | Pass · unchanged non-tail transforms | Fixed and retested · both quarters, side, rear, wrap | Talk and Wave sampled · individual street encounter untested |
| Ghost | r62.png | Pass · unchanged non-tail transforms · sleeves and hand checks N/A | Fixed and retested · both quarters, side, rear, wrap and Float | Talk and Wave sampled · individual street encounter untested |

The projected attachment follows the hips and shortens toward Front and Back. Rear quarter art flips once at the root. The drawing keeps this reflection during interrupted action changes. Front and rear curls clear more of the hand and leg. Ghost Mouse uses a consistent height under the sheet. The stock skeleton uses the same turn pattern for scripted rope and rider poses. The crop generator keeps its neutral source so existing layer keys remain stable.

Across 1,744 saved combinations, 55,504 sampled frames showed no wrong-side tail, down from 13,876. Compared the saved rig data, unrelated joint matrices and manually offset tail poses against the prior build. All three comparisons matched. Checked 6,240 action transitions, including 1,560 rear-quarter samples. Independent enlarged views included Artist Mouse, Basketball Mouse, Teacher Mouse and Ghost Mouse. Individual walk-ups, conversations and camera distances remain untested in the street.

## 2.18.681 · Shirt sleeves through turns

F921, round 48200B7E, extends F912–913 to all eight headings. A three-quarter upper arm turned farther inward than the sleeve. Fit each stock sleeve at its shoulder and follow the projected elbow, including during a transition. Keep all four One Eye Stand corrections and both Duck Stand corrections as editable pose data. Avoid turning them twice. Retain the original long sleeves and the individually fitted Wave drawings. Only fill behind their open seams.

The table records separate checks for each saved character. Each ID links to its Cast Review reference. The same data and camera were used for both builds. Numbers count first-half upper arm exposures above two square drawing units in the four diagonal and two side views. The paired test covers Stand plus four phases of Idle, Walk, Run, Hop, Talk and Wave. The number of flags fell from 2,371 to 0 across 12,566 turning samples. An independent image comparison covered all 44 saved shoulder setups, including the previous Alien and the separate Graffiti Kid revision, across eight views of Stand, Run, Wave and Talk. Both alternate rigs retained their drawings.

- Checks 1–4, 7 and 8 compare the same identity, assets, ink, face, attachments and support. No changes to the skeleton or grip. Preserve the frog, horse, parrot, saucer, speech and the distinct shirt colors, stripes and stitches.
- Checks 5, 6, 9 and 10 cover the seam, arm path, layer order and playback. A second pass at 24 phases per moving action covered 97,246 arm samples. All 48,720 diagonal samples passed. No bright exposure above half a square drawing unit in any turned view. The front and rear Talk drawings for Cap Boy and One Eye meet inside the cream shirt at the open seam. Inspection showed no arm outside the sleeve there. Small dark outlines remain in the front and back armpits of High Five, Striped Kid, Fish Head and Broccoli, and along Broccoli’s profile. Keep those strokes. All 2,400 additional checks of the six creator outfits passed.
- The first transition sweep caught a brief gap as Bear and Astronaut switched from Talk to Wave, lost sleeve paths on Alien, and a disconnected elbow on Star Head. Keep the returning arm connected while its opposite takes over. All 12,064 sampled arm transitions passed on retest. The animation review also checked 936 changes where a different hand takes over, including a return to Idle.
- Checks 11 and 12 cover sampled Talk and Wave in preview and comparison with packaged Playtest. Street approach, dialogue and departure at both camera distances remain untested per individual. Scripted encounters with separate art are outside this pass.

| Character | Cast reference | 1–4, 7–8 | 5–6, 9–10 | Flags before → after | 11–12 |
| --- | --- | --- | --- | ---: | --- |
| Alien | [r18](../Mac/Original-Likes/r18.png) | Pass | Fixed · turn and handoff | 50 → 0 | Sampled · street untested |
| Astronaut | [r13](../Mac/Original-Likes/r13.png) | Pass | Fixed · turn and handoff | 86 → 0 | Sampled · street untested |
| Bea | [mail](../Mac/Original-Likes/mail.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Bear | [r19](../Mac/Original-Likes/r19.png) | Pass | Fixed · turn and handoff | 87 → 0 | Sampled · street untested |
| Broccoli | [r27](../Mac/Original-Likes/r27.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Cap Boy | [r22](../Mac/Original-Likes/r22.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Coffee Cop | [cop](../Mac/Original-Likes/cop.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Cowboy | [r17](../Mac/Original-Likes/r17.png) | Pass | Fixed · moving sleeve | 75 → 0 | Sampled · street untested |
| Curator | [curator](../Mac/Original-Likes/curator.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Curly Boy | [curly](../Mac/Original-Likes/curly.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Curly Girl | [r1](../Mac/Original-Likes/r1.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Dee | [dance](../Mac/Original-Likes/dance.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Dog | [r10](../Mac/Original-Likes/r10.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Duck | [r12](../Mac/Original-Likes/r12.png) | Pass | Fixed · moving sleeve | 100 → 0 | Sampled · street untested |
| Fish Head | [r26](../Mac/Original-Likes/r26.png) | Pass | Fixed · moving sleeve | 102 → 0 | Sampled · street untested |
| Flower Cloud Girl | [r20](../Mac/Original-Likes/r20.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Flower Dress | [r15](../Mac/Original-Likes/r15.png) | Pass | Fixed · moving sleeve | 90 → 0 | Sampled · street untested |
| Fry Guys | [buyer](../Mac/Original-Likes/buyer.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Graffiti Kid | [artist](../Mac/Original-Likes/artist.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Gus | [gus](../Mac/Original-Likes/gus.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| High Five | [r31](../Mac/Original-Likes/r31.png) | Pass | Fixed · moving sleeve | 94 → 0 | Sampled · street untested |
| Hoodie Kid | [r8](../Mac/Original-Likes/r8.png) | Pass | Fixed · moving sleeve | 100 → 0 | Sampled · street untested |
| Inspector | [surveyor](../Mac/Original-Likes/surveyor.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Kit | [kid](../Mac/Original-Likes/kid.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Mrs. Bloom | [bloom](../Mac/Original-Likes/bloom.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Mushroom | [r11](../Mac/Original-Likes/r11.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Ollie | [skater](../Mac/Original-Likes/skater.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| One Eye | [r24](../Mac/Original-Likes/r24.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Planet Head | [r29](../Mac/Original-Likes/r29.png) | Pass | Fixed · long seam | 33 → 0 | Sampled · street untested |
| Princess | [r9](../Mac/Original-Likes/r9.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Rabbit | [r0](../Mac/Original-Likes/r0.png) | Pass | Fixed · moving sleeve | 100 → 0 | Sampled · street untested |
| Rain Cloud | [r25](../Mac/Original-Likes/r25.png) | Pass | Fixed · long seam | 37 → 0 | Sampled · street untested |
| Rat King | [king](../Mac/Original-Likes/king.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Robot | [r7](../Mac/Original-Likes/r7.png) | Pass | Fixed · moving sleeve | 100 → 0 | Sampled · street untested |
| Sal | [pizza](../Mac/Original-Likes/pizza.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Skeleton | [r16](../Mac/Original-Likes/r16.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Spritz | [spritz](../Mac/Original-Likes/spritz.png) | Pass | Pass · unchanged | 0 → 0 | Sampled · street untested |
| Star Glasses | [r6](../Mac/Original-Likes/r6.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Star Head | [r14](../Mac/Original-Likes/r14.png) | Pass | Fixed · turn and handoff | 65 → 0 | Sampled · street untested |
| Stoop Cat | [r3](../Mac/Original-Likes/r3.png) | Pass | Fixed · moving sleeve | 100 → 0 | Sampled · street untested |
| Striped Kid | [r4](../Mac/Original-Likes/r4.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |
| Windy Hat | [r2](../Mac/Original-Likes/r2.png) | Pass | Fixed · moving sleeve | 96 → 0 | Sampled · street untested |

The installed 2.18.681 window showed One Eye’s submitted ¾ L Stand note and the corrected right sleeve. Checked Run in All views and returned to the same Stand pose in Solo. Rig Review matched Parts on 6,784 poses and 47,618 moving frames. The batch comparison against packaged Playtest matched 177,176 frames on 103 characters, with Broccoli and Graffiti Kid covered by the separate live checks.

## 2.18.682 · Mirrored short sleeves and park movement

F923 follows the One Eye ¾ L reference. The outline now opens at the shoulder where the near arm meets the shirt. The opaque fill, outside contour, cuff and elbow follow the previous cut. One reflected drawing covers both sides. Fish Head keeps the closed cap where the thinner sleeve meets its neckline. Profiles, far arms, long sleeves, custom shirts and saved stacking retain their previous treatment.

Use the Cast Review links in the 2.18.681 table above for each row. Checks 1–4 and 7–8 retain the previous artwork, facing, hands, attachments and stance. Checks 5–6 and 9–10 cover sleeve contact, layering and turns. Checks 11–12 sample greetings and playback. Street approach, close conversation and exit on each individual remain untested.

| Character and Cast ID | 1–4, 7–8 | 5–6, 9–10 | 11–12 |
| --- | --- | --- | --- |
| Alien (r18) | Pass · unchanged | Pass · green trim and Wave | Sampled · street untested |
| Astronaut (r13) | Pass · unchanged | Pass · red trim and Wave | Sampled · street untested |
| Bear (r19) | Pass · unchanged | Pass · saved Wave | Sampled · street untested |
| Cap Boy (r22) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Cowboy (r17) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Curly Boy (curly) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Curly Girl (r1) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Dog (r10) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Duck (r12) | Pass · unchanged | Pass · lettering clear | Sampled · street untested |
| Fish Head (r26) | Pass · unchanged | Pass · closed neckline | Sampled · street untested |
| Flower Cloud Girl (r20) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Flower Dress (r15) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| High Five (r31) | Pass · unchanged | Pass · mirrored stitches | Sampled · street untested |
| Hoodie Kid (r8) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Mushroom (r11) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| One Eye (r24) | Pass · unchanged | Pass · both front and both rear diagonals | Sampled · street untested |
| Princess (r9) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Rabbit (r0) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Robot (r7) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Skeleton (r16) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Star Glasses (r6) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Star Head (r14) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Stoop Cat (r3) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Striped Kid (r4) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |
| Windy Hat (r2) | Pass · unchanged | Pass · mirrored shoulder | Sampled · street untested |

The 42-rig sleeve sweep found no upper-arm exposure above the existing tolerance in 12,566 angled samples or 12,064 gesture transitions. The 38 front and back marks match 2.18.681. Six Creator outfits passed 2,400 checks. Rig Review matched Parts on 6,784 poses and 47,618 moving frames from 106 saved rigs.

### Tony Pigeon Skate · F926

This cabinet sprite has its own performance. Checks 1–4 and 7–10 covered the new pixel silhouette, cap, back foot, moving deck, flight and wheels. The early flip initially spun through the pavement. Buffering it until lift kept the tail on the street at takeoff. Four successive jumps scored 20 at 15, 30, 60 and 120 Hz. Checks 5–6 and 11 do not apply to this winged arcade sprite. Check 12 used offscreen cabinet playback. Physical iOS testing remains open.

### Dog Beach · F927

Original ambient animals in the revised source for 2.18.682. The previous scene used two identical still drawings. The Cast Review dog r10 is an independent upright character. The new dogs use the existing scene’s billboard convention, with left and right profiles. No character vote, dialogue, mission, saved setting or eight-view rig applies.

| Check | Retriever | Beagle | Corgi | Terrier |
| --- | --- | --- | --- | --- |
| 1 Identity | Pass · honey coat and tennis ball | Pass · lop ears and saddle | Pass · pointed ears and short legs | Pass · folded tips and eye spot |
| 2 Parts | Pass · separate head, ear, tail and ball shapes | Pass · shared paw and collar drawings | Pass · ears and short tail | Pass · spots and tail |
| 3 Ink | Pass · ball reads at thumbnail size | Pass · unlined saddle | Pass · dark outline and ear inset | Pass · coat and patch contrast |
| 4 Face | Pass · muzzle clear of ball | Pass · freckles and eyes clear | Pass · bright face blaze | Fixed · folded ear tips stay clear |
| 5 Shoulders | Pass · teal collar | Fixed · tag stays at neck during sniff | Pass · bow keeps collar visible | Fixed · head clears tag |
| 6 Hands | N/A · paddles under water | N/A · paws | N/A · paws | N/A · paws |
| 7 Props | Pass · ball travels with mouth | Pass · tag | Pass · tag | Pass · tag |
| 8 Support | Fixed · remains in deeper water | Fixed · route stays on raised sand | Fixed · front paws extend into bow | Fixed · avoids bench |
| 9 Turns | Pass · card facing and wake | Pass · facing and paw depth | Pass · gaze tracks shoes | Pass · distinct far and near paws |
| 10 Motion | Pass · curved swim route | Pass · sniff and recovery samples | Pass · approach and withdrawal | Pass · extended and gathered bound |
| 11 Interaction | N/A · swim route | Pass · lifts head | Pass · bows nearby | N/A · runs |
| 12 In game | Untested · actual camera and HUD | Untested · actual camera and HUD | Untested · actual camera and HUD | Untested · actual camera and HUD |

The art sheet samples five phases per dog plus thumbnail views. The route test advances 45 seconds at 60 Hz through the original pond equations and known park fixture coordinates. A second 30-second run with real canvas drawings found no ink reaching the image boundaries in 450 renders per dog. The swimmer stayed in the deep band for all 1,800 samples. All centers remained over two world units from the closest bench center. Canvas performance measured in Node does not establish a device frame rate. Live movement, edited park props, hardware and full game camera remain untested in this review.

### 2.18.683 · Dog Beach ground contact

The flat terrier shadow intersected the raised sand on the uphill turn. All three land dogs now follow the slope across each shadow and ease between grass and sand. The build checks centers and edges against the park and pond geometry. A separate pass over 600 frames found no intersections in 232,200 samples. Six projected low views showed the complete oval through the turn. A bounding dog can have only one paw over its shadow at low angles. The swimmer retains a horizontal wake.

Walking tests covered pond edges, the pool spray side, the shoreline, sprinklers and rotated drying puddles. Steps use small blue rings. Landings use a wider ring with more drops. Only puddle landings advance Puddle Jumper. The dogs and arcades use local artwork separate from the character editor. One Eye’s near sleeve was also checked in the Mac app during Talk at ¾ L in 2.18.682. The native park camera and physical iOS hardware still need a playthrough.

### 2.18.685 · Rear hands and sleeve openings

Round 480E72D8 (F929) included 26 Stand notes and two One Eye Talk notes. Use the saved character and the linked Cast Review sheet for each row. In the first pass the hands and sleeves changed back at the start of Idle. This pass checks the original pose for each action before fitting the arm. Edited joints, replacement drawings and custom stacking retain their own settings. Wave and the raised Talk hand retain their separate poses.

| Reference | Identity, parts, ink and face (1–4) | Clothing and hands (5–6) | Attachments and feet (7–8) | Turns and action (9–10) | Street conversation and camera (11–12) |
| --- | --- | --- | --- | --- | --- |
| [One Eye, r24](../Mac/Original-Likes/r24.png) | Pass | Fixed both rear palms | Pass | Fixed Talk in ¾ L and Rear R. Lower hand turns independently. | Untested |
| [Rain Cloud, r25](../Mac/Original-Likes/r25.png) | Pass | Fixed both profiles and near cuff overlap in ¾ turns | Pass | Fixed both rear palms through movement | Untested |
| [Fish Head, r26](../Mac/Original-Likes/r26.png) | Pass | Fixed four open shoulders and collar contact | Pass | Fixed Rear L palm. Retained Rear R. | Untested |
| [Horned Monster, r28](../Mac/Original-Likes/r28.png) | Pass | Fixed rear thumbs | Pass | Pass, both rear turns | Untested |
| [House Head, r30](../Mac/Original-Likes/r30.png) | Pass | Fixed hand depth under cuffs and open knit shoulder | Pass | Fixed rear elbow direction while retaining wrist contact | Untested |
| [High Five, r31](../Mac/Original-Likes/r31.png) | Pass | Fixed rear thumbs | Pass | Pass, both rear turns | Untested |
| [Dinosaur, r32](../Mac/Original-Likes/r32.png) | Pass | Fixed rear thumbs | Pass | Pass, separate speaking and lowered palms | Untested |

Rig Review matched Parts on 6,784 poses and 47,618 moving frames from the saved project. The stock cast check covered 6,720 clips and 4,560 transition samples. At the rear turns, compare Stand, Idle and the peak arm swings in Walk and Run, then interrupt Talk with Wave. Look for a thumb swapping sides or fingers drawing over knit trim. For Fish Head the open shoulder replaces the older closed diagonal treatment. No feedback votes, timing settings or saved poses were rewritten.

### 2.18.685 · Other Side landing

The arcade uses separate pixel characters. Originally the shadow and shoes sat below the traffic center, even though the collision point matched the lane. The center of the two painted shoes now lands 0.25 pixel below the centerline. The shadow and collision point share that line. The start and finish use separate sidewalk heights. The cabinet test observes both shoes and the shadow at 30, 60 and 120 Hz, including eight directions from the first lane and the unattended demo. Physical phone and tablet play remain untested.

### 2.18.686 · Ten character revisions

Round 69B90C4D, F931. Compared the original sheets, saved layer drawings, Stand and moving poses. Existing head elements have distinct artwork and pivots. Keep each editable instead of adding a second copy. For checks 1–4 unchanged identity, scale and palette passed, with hair fixes below. For 7–8 retained contacts and footwear passed the sampled movement checks. Checks 11–12, conversation and camera at street level, are untested for every row.

| Reference | Artwork, clothing, hands and contacts (2–8) | Depth and motion (9–10) |
| --- | --- | --- |
| [Star Glasses, r6](../Mac/Original-Likes/r6.png) | Fixed rear curl coverage | Fixed far ear in ¾ R |
| [Robot, r7](../Mac/Original-Likes/r7.png) | Fixed both rear palms | Passed both turns |
| [Hoodie Kid, r8](../Mac/Original-Likes/r8.png) | Fixed both profile cords and Rear L hand | Preserved independent cord swing and Rear R |
| [Princess, r9](../Mac/Original-Likes/r9.png) | Fixed profile and back hair, independent crown | Passed crown and fringe check |
| [Dog, r10](../Mac/Original-Likes/r10.png) | Verified separate head, ears, muzzle, nose and mouth | Front passed. Far ear obscured the nose during profile Run. |
| [Mushroom, r11](../Mac/Original-Likes/r11.png) | Fixed both rear palms | Passed both turns |
| [Star Head, r14](../Mac/Original-Likes/r14.png) | Fixed both rear palms | Passed both turns |
| [Flower Dress, r15](../Mac/Original-Likes/r15.png) | Shoes pass behind jean hems | Passed 4,624 checks including Wave in all eight views |
| [Skeleton, r16](../Mac/Original-Likes/r16.png) | Fixed Rear L hand | Passed both rear turns |
| [Cowboy, r17](../Mac/Original-Likes/r17.png) | Fixed arm and puppet order plus grip | Passed ¾ R and Right, separate hair and ears |

### 2.18.687–688 · Following a correction through the cast

Round 522A6E6B and F932–933 prompted the hair, mustache, headphone and elbow checks. F937 extended the search to matching problems on other rigs. Use the [per-character sheets](#per-character-review) and [Original Likes](../Mac/Original-Likes/INDEX.md) alongside the saved Rig Review views. The 103 entries in the eleven batches plus Broccoli and two Graffiti Kid rigs make **106 rigs**. Graffiti Kid’s original is a retained comparison. The Cast revision is his active design (F886). This review adds no votes.

**Reading the record.** Each row applies to every named character in it. “Pass” covers the stated sheet or numerical check only. “Fix” identifies a visible change. For each row, other details in checks 1–8 are untested unless listed below. Check 9 covers all eight headings. Check 10 covers the frames listed below, with three consecutive strides at normal speed still untested for this pass. Checks 11–12, conversation from approach through departure and the street camera with scenery and HUD, remain untested here. Human hand and sleeve checks are N/A for winged birds. Float remains available only on Ghost and Ghost Mouse.

| Batch and Cast references | Artwork, contact and turns checked |
| --- | --- |
| 1 · Jo (hoops), Sal (pizza), Gus (gus), Rat King (king), Basketball Mouse (ballmouse), TV (r21), Astronaut (r13), Ghost (ghost) | Pass · unchanged sampled drawing commands in the arm comparison. Retain the occupied hands, mouse tail, TV wire, fitted astronaut and Ghost’s Float. |
| 1–2 · Spritz (spritz), Inspector (surveyor), Curator (curator) | Fix · reverse the near elbow bend in Rear L only when it folds inward. Keep the wrist target and authored Talk. |
| 1 · Planet Head (r29) | Fix · turn the lowered hand in both rear quarters. Preserve the ring and mouthless face. |
| 2 · Bea (mail), Kit (kid), Pip (pip), Nico (nico), Ace (ace), Mrs. Bloom (bloom), Coffee Cop (cop), Ollie (skater) | Pass · unchanged in the arm comparison. Held objects and individually fitted Wave views stay in their existing hands. |
| 3 · Fry Guys (buyer) | Fix · wider Front hair, distinct profile silhouette, independent mustache halves and corrected Rear L elbow. Follow both mustache halves as the mouth opens. |
| 3 · Dee (dance) | Fix · profile headphones and Right hand contact. In Front and both ¾ views, keep the fingertips on the cushion through the head bob. Allow Wave to release and return. |
| 3 · Curly Boy (curly), Curly Girl (r1), Striped Kid (r4) | Fix · directional hair with independent nest bird and flower clip where present. Both rear palms changed on the first two, Rear R only on Striped Kid. |
| 3 · Cap Boy (r22), Flower Cloud Girl (r20), Rabbit (r0), Stoop Cat (r3), Windy Hat (r2) | Fix · both lowered rear palms except Windy Hat, where only Rear R changed. Flower Cloud Girl’s gold cuffs now cover the wrists. Retain the parrot and prop grips. |
| 4 · Star Glasses (r6), Flower Dress (r15), Cowboy (r17) | Fix · hair turns with the head. Keep Front and Cowboy’s liked ¾ L. Check glasses, flower and puppet clearance. Both rear palms changed on the first two, Rear L only on Cowboy. |
| 4 · Princess (r9), Dog (r10) | Fix · near and far ear depth, including Dog’s profile muzzle, and both rear palms. Move Princess’s print off the seam in ¾ R only. Keep the liked ¾ L. |
| 4 · Robot (r7), Hoodie Kid (r8), Mushroom (r11), Star Head (r14), Skeleton (r16) | Pass · retained the F931 hand corrections. Robot’s and Mushroom’s prints sit close to the seam in the liked quarter views. Leave those placements intact. |
| 5 · Bear (r19) and 11 · Duck (r12) | Fix · move the print inside the shirt in both ¾ views, keeping the lettering at its original size. Duck’s two rear thumbs now face away from the shorts as on One Eye. Retain Bear’s strap and Duck’s side bill. |
| 5 · Alien (r18), Flower Face (r23), One Eye (r24), Rain Cloud (r25), Fish Head (r26), Horned Monster (r28), High Five (r31), Dinosaur (r32), House Head (r30) | Pass · visible hand or cuff in the sampled rear turns. Preserve the saucer grip, long cuffs and earlier open shoulders. |
| 6–8 · All 30 mice, r33–r62 in [sheet order](#218678--mouse-tails-and-transitions) | Pass · tail direction on sampled turns. Fix · 16 stock headwear drawings as listed below. Ghost Mouse keeps the covered silhouette. |
| 9 · Cap Bird (capbird), Pigeon (b0, stored as Crown Goose), Fluff Ball (b1), Flock Cap Bird (b2), Stripe Block (b3), Spike Crest (b4), Spotted Egg (b5), Glasses Chick (b6), Toucan (b7), Scallop Egg (b8) | Pass · rear wing depth and tail direction. Cap Bird’s far wing folds out of sight in Stand. Keep the reviewed bird poses. |
| 10 · Tall Antenna (b9), Square Chick (b10), Owl (b11), Flamingo (b12), Broccoli Top (b13), Dot Triangle (b14), Flower Wing (b15), Bowtie Bird (b16), Fan Crest (b17), Scarf Bird (b18) | Pass · the rear wings exchange depth and the tail follows the turn. Retain the F902–904 view corrections. |
| 11 · Aviator (b19), Mountain Guy (mountain) | Pass · ear flaps exchange depth in the turns. The separate green tree follows Mountain’s lean. No change to his run timing. |
| Outside batches · Broccoli (r27), Graffiti Kid (artist), both versions | Pass · preserved shirt and head depth on Broccoli and the independent hood and can grip on Graffiti Kid’s Cast revision. Original compared in Stand and Wave only. |

**Mouse headwear.** The front drawings remain the reference. Flower (r34) and Librarian (r52) turn the flower around the ear. Hoodie (r36) shows the back seam, Builder (r49) turns the helmet ribs and Gardener (r56) carries the flower around the brim. DJ (r42) shows one earcup in profile. King (r37), Student (r43), Doctor (r45), Nurse (r46), Officer (r47), Firefighter (r48) and Ranger (r60) turn the emblem, visor or mirror in the front quarters and profiles. Barista (r51), Skater (r54) and Mail Carrier (r57) turn the brim in the front quarters. Keep Skater’s brim facing backward.

#### Evidence and limits

- **Batches 1–4.** Stand, Run, Talk and Wave sheets plus a separate 24 fps comparison through the available cycles in all directions. The arm pass exercised 86,832 transition draws and 1,124 edit protections. Its 235 samples from 91 liked entries matched the prior drawings. The independent check of the three Batch 3 hair changes covered 984 frames, including 123 unchanged front frames.
- **Batches 5–7.** The saved rigs were checked in Stand through all turns, Wave in Right and ¾ L, and Run in both rear quarters. Additional lower-body sheets sampled Stand, Walk, Run, Talk and Wave.
- **Batches 6–10.** The combined joint, tail and wing sweep sampled 58,192 frames over 2,808 available action and view pairs. It found no layer or joint mismatch in 34,992 mouse tail samples and 5,800 rear bird diagonals. The 4,006 sampled frames from 1,126 liked poses matched the artwork before the hat pass pixel for pixel. The four Batch 8 hat changes also had 2,528 registration samples and 196 deliberate offsets.
- **Batch 11 and the active unbatched characters.** Checked Stand and two phases of Idle, Walk, Run, Hop, Wave and Talk in every view. For the five shirt placements on Duck, Bear and Princess, stock and saved copies each changed exactly 35 action and view pairs. Each copy kept 1,960 comparison cases unchanged, including imported art, shifted pivots, scale, flips and order edits.

These are offscreen source checks. The cycle comparisons verify drawing commands and transitions. They cannot establish the feel of playback or a complete visual match in gameplay. Keep integrated package checks separate from these isolated comparisons.

#### 2.18.688 · Directional details and saved work

The follow-up compared the same 106 saved rigs with and without this pass. The sampled drawing commands changed for 38 characters across 178 headings. The 1,384 existing Like records matched the earlier artwork pixel for pixel in 4,708 sampled frames. No votes were added.

- Striped Kid's gold stud follows the character's left ear, including in Back. His frog stays in the original grip. Rabbit's folded ear crosses behind the upright ear, which shows its pink lining only toward the front. Stoop Cat keeps the higher ear on the same side.
- Dog's spot and Windy Hat's monocle follow the same eye through the far quarter and disappear in Left. Bear has one visible eye in Right, with the patch on the other side. The three liked Bear views are unchanged.
- House Head's chimney moves across the roof through the side views. The smoke starts at the chimney and drifts with the same breeze. The helmet seams on Builder Mouse and Firefighter Mouse end inside the crown.
- Dee's forearm reaches the moving earcup during the listening poses. The original wrist angle and the saved Wave order take priority. Checked transitions after a nonuniform stretch made the forearm change shape at the start of a wave.

#### 2.18.688 · Arcade and skateboard motion

Other Side (F936, F938) shows the waiting group and the far sidewalk. The colored hop marker and GO/WAIT panel were removed. The timing bonus now reads “Clean Run.” All 25 crossings and the return to Park Slope passed at 30, 60 and 120 Hz. Both sidewalks reserve room for a diagonal landing.

Mac-Man (F939) had a 1.2 second grace period after a lost life. In a hands-off replay Mac passed straight through the meatball on the second trip along the bottom lane. The same route now ends in a hit unless the power shoes are active. A powered bite pauses the action briefly, pulls the rival toward Mac and shows the points. The rivals shiver and change color, then alternate blue and cream during the final 1.25 seconds. Offscreen checks included both directions of approach, expiry, restart and completing the first block.

Tony Pigeon (F934–935) can pop onto bags, bail into a tumble and retry. The street board and Tony accept one direction per jump. A late street trick could finish rotating one frame before contact with the shoes still raised. All 1,280 variable-step trials now settled before touchdown with one landing score.

#### 2.18.688 · Installed build

The running Mac app showed Dinosaur’s Stand · Rear R pose with the saved hand note and seven pending reviews. The saved Character Parts data matched the snapshot taken before verification. The signed app and its zip matched across all 536 files.

The packaged Playtest renderer matched Character Parts on 177,176 sampled frames across 103 batch entries. A separate offscreen render captured 848 directional sprites for all 106 rigs across 4,130 frames. These checks cover the shared renderer. Scripted performances and the arcade’s pixel characters have separate art.

Both packaged game pages passed the cabinet and skateboard checks. The iOS device build compiled without signing. Cabinet input and timing were tested offscreen. Physical iPhone and iPad play and a manual walkthrough of every character in the live neighborhood remain untested.

### 2.18.691 · Turning from Stand into motion

Round 57C399E4, F940–945. The 33 written notes cover 13 characters, including two Aviator Likes with instructions. Ace's uniform note applies to all four players. The comparison with 2.18.688 found changes in 47 headings on 16 of the 106 saved rigs. It sampled every action and view at setup and two phases of each moving action.

| Cast reference | Identity, drawing and layering (1–5) | Hands, props and movement (6–10) |
| --- | --- | --- |
| Jo (hoops), Pip (pip), Nico (nico), Ace (ace) | The two profiles use the player's own color and a white inset between the arm opening and hem. The number stays on the front and back. | Compare shoulders against the armhole through the turn. Keep individual player timing and hand positions. |
| House Head (r30) | The ribbed sweater fills both side silhouettes. | The arms clear the hem in the sampled turns. |
| Mrs. Bloom (bloom) | The screen-left arm is forward in ¾ R and Rear L. A saved Walk had all 27 ranks set to their original indices and the resting shoulder angle. | Preserve those values, including the angle. A deliberate hand reorder still wins. Follow the groceries with the left hand in Left. |
| Fry Guys (buyer) | Both front quarters use a swept side quiff. The mustache and mouth move toward the facing edge in profile. | Rear R keeps the bent elbow through Talk, including a direct seek into the gesture. |
| Dee (dance) | The far pad peeks out behind the head in ¾ L. In Right the near pad covers the ear and the cord runs behind the arm. | The listening hand meets the cushion, releases to wave and comes back into contact. |
| Aviator (b19) | Both profiles move the eye, goggles and beak together. The far flap sits behind the crown in ¾ L. | Checked the flap order through the moving actions. |
| Star Glasses (r6), Princess (r9) | Both silhouettes hide the ears under the hair in the rear three views. Star Glasses' near ear moves screen left on both profiles. | Keep the temple connected and leave room below the open Talk mouth. |
| Dog (r10), Flower Dress (r15) | Dog's muzzle, nose and mouth move as a group. Flower Dress's eye and mouth move toward the facing edge. | Compare both profile directions during Talk. |
| Cowboy (r17) | Separate ears and hair follow the head. The rear hair reaches the neck. | Preserve the horse and hand order as the head turns. |
| Bear (r19) | Open the near ear in ¾ R and Right and the notched ear in Rear L. Keep the notch on the same ear. | Wave keeps the ear above the patch strap and the head. |
| Doctor Mouse (r45) | The white cross appears on the teal tunic in all five forward views, the scripted resident and both Cast sheets. Nurse's pin stays coral. | All three older editable masters and the five registrations remain available. Private drawings still take priority. |

Use the [Original Likes index](../Mac/Original-Likes/INDEX.md) for the stored comparisons and the Cast sheets for Aviator and Doctor Mouse. The 1,294 Likes without notes produced 4,363 pixel comparisons. Only Doctor Mouse's two front quarters and two profiles changed, as requested by the newer Front note. This measures preservation of the sampled frames only. Other costume details and foot placement were outside this visual review.

**Playback and handoff (8–12).** The 16 revised characters retained their leg and shoe artwork keys and transforms in 6,272 frames. Rig Review matched Parts on 6,784 poses, 47,618 moving frames and 742 profile clips. The packaged Playtest comparison matched 177,176 frames for 103 characters in the review groups. The additional cast check sampled 15,960 frames. The game-scale sheets show each revised character in eight directions, with one sampled action per heading. The scene, opening and Mrs. Bloom launch and replay checks passed. Individual street conversations and device playback were not manually tested.

The signed Mac app and its 536 archived files matched. In the running 2.18.691 window, Star Glasses' All views sheet showed no ears in Rear R, Back or Rear L with the saved Rear L note still selected. Returning to Star Head, Stand, Rear L restored the original review position. A read-only comparison confirmed the saved Parts project was unchanged.

## December 30 · Court profiles and Round 8

Ace's profile jersey and rear hair changes also apply to Jo, Pip and Nico. Check Left against Right through the whole movement, including action changes. The mirror is conditional. A saved hand edit on either side must take precedence.

| Character | Result in the rig | Where to check in Playtest |
| --- | --- | --- |
| Jo | The profile jersey turns with the torso. Curls cover the three rear views. | Round 1 Walk and waiting at the court |
| Pip | Both profiles use the turned jersey and keep the wrists attached. Rear curls follow the head. | Round 2 and between shots |
| Nico | The opposite profile matches through blends. The rear quarters retain the curls. | Round 2 and between shots |
| Ace | Both profiles and the three rear hair views passed. The near arm crosses in front of the jersey during rear quarter Walk and Run and goes behind it for Wave. | Round 2 and between shots |
| Dee | The music player arm and wire move together to the left in Right and Rear R. | Round 3 for turns. The dance mission faces forward. |
| Fry Guys | The left hand flips and the mustache touches the face. | Round 3 and Save the Block |
| Dog | The shoes stay behind the jeans. The mouth and nose follow both muzzle edges. | Round 4 |
| Cowboy | The horse switches sides in Rear L, stays upright and meets the wrist. | Round 4 |

The court test sampled 6,144 frames across 160 clips. The separate profile checks include Stand and Hop, action blends and saved edits. The running Mac app showed Jo walking in the Round 1 lineup. Live inspection did not cover every conversation. Bicycle riders and the scripted basketball actions use separate artwork. Check those sequences independently of the lineup.

### December 30 · Follow-up on Dog, Dee and Cowboy

Check Stand, Idle, Walk, Run, Hop, Talk and Wave in all eight directions. These characters have no Float action. The checks below supersede the earlier Rear L horse placement and front-only denim treatment.

| Character | What to check |
| --- | --- |
| Dog | Both cuffs stop at the sneaker collars. Scrub Run near ⅛ and ⅝ of the cycle in both profiles and front quarters. The knees stay rounded when the heel lifts. Move one leg in Parts and check that the other leg keeps its cuff. On the bike, follow both pedal strokes through a full turn. |
| Dee | In Right, the thumb turns with the listening hand at the earcup. The player and cable stay on the same arm. Compare the liked Rear R before and after Wave. |
| Cowboy | In ¾ R, the horse looks right and clears his face. In Rear L, his right hand holds the horse while his left arm hangs straight down at rest. Follow the left wrist through Wave and back into Idle. |

The saved cast passed 5,208 offscreen Playtest frames and 1,584 transition samples. The separate bike renderer passed 768 Dog configurations with matching foot and pedal positions. Check the bike in the neighborhood for depth against the 3D frame. Dee's dance sequence faces forward, so use Rig Review or a placed actor to check her profile.

## Bird wings in 3D (F1108)

Pick one shape for each bird from its saved Stand. Mirror that wing at the opposite shoulder. Turn the joints through the full gesture, including recovery. Check the outline and prop grip on both sides. A change in perspective may shorten the visible wing. Avoid swapping drawings or stretching the mesh to imitate a 2D pose. Preserve the original saved 2D actions.
