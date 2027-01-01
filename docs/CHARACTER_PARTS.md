# Character Parts — preparing and rebuilding Laces rigs

**New characters go directly from approved sketches to 3D modeling and animation.** Convert existing 2D characters to 3D and retain their original artwork. This guide covers the existing 2D library.

**The standalone Scribble Animator app owns the saved 2D rigs.** Use Characters → Character Parts for legacy artwork. Save a project backup before replacing artwork or testing a migration. A browser preview has its own storage. Never use a preview to overwrite a working save.

## Accessories

In **Character Parts → Layers**, choose **Accessories** to see the items drawn in the current view. Select an item to move its pivot, change its parent, change the artwork or hide it. **All layers** restores the full list. Use **Base** for a change that carries through to other poses in this view. Select one pose to adjust only that pose.

A bag can have a separate strap, and a cap can have a patch. Select the strap to rotate the whole bag around its attachment or select the bag to adjust it independently. Hidden and removed items stay that way when the project reopens. Custom replacement drawings remain intact. The original assembled drawings remain available in **All art**.

## Character Creator

Choose **Characters → Character Creator** or use **Character Creator** in Parts. Choose **＋ New human** for a new person. The starting rig takes its eight views from the saved Bea rig when available. Its joints use Bea’s movement. The starting look adds curls, round glasses and a striped shirt. No stock rig changes when you create someone.

1. Choose a feature and select artwork. Use **Head close-up** to fit hair, hats, glasses, eyes, mouths, noses, ears and earrings. **Outfit** swaps clothing on the same body.
2. Use the six sliders or type exact values. **All views** applies a common fit to every visible instance. **This view** adds an offset or a scale factor for the selected direction. For example, 110% across views and 90% in profile gives 99% in profile. The drawing choice itself applies across views. The pair controls let you move either side independently. Only the visible eye appears in profile.
3. **Compare** plays the starting and edited looks at the same frame. Switch between Stand, Idle, Walk, Run, Wave, Talk and Hop. Use both profiles and the back to check occlusion. Preview speed is temporary. Large offsets can move a drawing off the head. Use **Reset fit** for the selected part and scope.
4. **Create character** saves a named rig under **Characters → Custom** and opens it in Parts. Until then the Creator keeps a local draft. To continue an existing character, choose it in the Creator dropdown and use **Save changes**. Duplicate it first in Parts to make a separate version. Use Parts for pose-specific changes, layer order, pivots and individual artwork. The Creator preserves unrelated manual changes when applying new fits.
5. In **Animate**, review transitions and feet. Placed custom characters use their saved rig in a fresh Playtest. Creating a character leaves existing story roles and the scripted intro alone.

For regression coverage run `node Mac/check-human-fittings.cjs` and `node Mac/check-human-motion.cjs` in the checkout. Verify a saved look after reopening, including an independent eye, a single-view fit, and a switched hat in front Wave.

## Rig Review in Scribble Animator

Open **Rig Review** in the sidebar or choose a character under **Characters → Rig Review**. Playback reads the saved Character Parts project, including local artwork and pose-specific layer order. **Edit in Parts** opens the selected pose and direction. Finish the edit there, then return to Rig Review to see the saved change. The review itself leaves the rig untouched.

Press **L** to toggle **Like it** for the selected pose and direction. Pressing it again removes the like. The shortcut leaves notes and attachments intact and stays off while you type or use a slider, dropdown or dialog.

Choose **In review** in the cast dropdown to work through the current batch. The number counts characters. The second dropdown above the animation lists that character’s poses and directions. Its arrows step through the notes, wrapping at the ends. Pinned notes open on their saved frame. You can still watch other poses and use **Notes** to revisit earlier rounds.

The batch includes the latest submission’s changed poses, fresh drafts and open **Revise** votes. A new **Like** or **Keep** clears a submitted item when there’s no fresh note or image. A vote submitted together with a note keeps the note in review. When the queue empties the dropdown returns to **All**.

When an earlier **Graffiti Kid** drawing has personal pose changes, the version picker appears under his name. **Cast revision** is the complete new rig. **Original rig with edits** retains each customized view, including Wave adjustments. Switch versions at the same angle and frame to compare them. Each keeps its own feedback. **Edit in Parts** opens the chosen rig. The revision also appears under **Characters → Custom**. Its drawings are shared, and its transforms and layer order are independent. The scripted opening still uses its own artwork.

- **Solo** plays one large view with all eight directions below it. **All views** shows one action from all eight directions. **All poses** shows all actions in the selected direction. Select a tile to direct feedback to that view or pose. **Stand** is the still setup.
- **Compare** puts the live rig beside its Original Like, with the Cast Review sheet as a fallback. Select the reference to see the full sheet. The approved drawing is a visual guide and may show a different angle.
- Drag **Speed**, **Bounce** or **Tilt** below the timeline, or type a percentage. In either grid, select a tile first. Each moving pose remembers its own settings for that character, rig version and direction on this device. **Reset preview** restores the selected clip’s Animate settings. The × menu slows or speeds up the entire review. Preview adjustments leave Parts, Animate and Playtest unchanged.
- **Apply to all poses** copies the three displayed percentages to all eight directions of the selected animation and rig version. For example, applying from Right Run updates only that character’s Run previews. The settings stay on this device after reopening. **Undo** restores the previous values for the last group you applied in this session. Editing or resetting a view in that group ends the undo and affects just that view.
- Broccoli and Graffiti Kid open their reviewed rigs from Characters. Look in **Custom** for **Graffiti Kid · Original rig**. The approved Speed, Bounce and Tilt values from December 29 are the defaults for Broccoli’s eight Run views and the revised Graffiti Kid’s six tuned Run views and three tuned Walk views. Untouched fields inherit the shared motion. Animate’s individual controls override these defaults across the action. Reset the individual control to restore the direction’s default.
- Parts, Animate, Rig Review and new Playtest sessions use these approved values. Changing a review slider makes a local preview until the next approval. Selecting **Reset preview** leaves the approved settings in place.
- Pause or scrub before starting a note to include that frame. Select **Unpin** for a whole-clip comment. Space toggles playback, comma and period step through frames, and the left and right arrows switch characters outside form fields.
- Each character, pose and direction has a separate draft. Paste an optional reference image and describe it in the note. Open **Notes** to return to a draft, vote or submission. Previous feedback remains visible for the selected pose and direction.
- Notes save with the local project in the `rigReview` section of `Object Reviews.json`. **Submit round** starts a separate local Codex task for the pending notes. A vote alone never starts a task. Check the round status before retrying. The submission history and reports live in `Rig Rounds` beside the app. Reference images share the existing image folder with Cast Review. The two tools keep separate votes, notes and revision requests.

## Reviewing the 2.18.599 cast

In **Characters**, open **Character Parts**, select a character, then check **Stand** and the eight direction buttons. Turn on **Trace** to compare the saved rig with the approved drawing. Select **Wave** or **Talk** to check the wrists, prop and expression. For **Walk** and **Run**, press **Play** and watch the steps from both profiles. The still setup is the starting rig for the motion. Knees bend and feet travel during playback.

The first pass uses ordinary pose edits. It skips existing action overrides, changed bases, personal drawings and custom layers. Astronaut and Broccoli retain their approved placements. Their saved Wave arm angles are small corrections to the resting position. Keep them when tuning the greeting. A reset to the base stays reset after reopening. The installer records the pass once per project.

Keep visible ears, hats, glasses, eyes and mouths movable. Where the design includes them, keep hair, brows, whiskers, freckles, muzzle, facial hair and separate decorations attached to the head as individual layers. Shared masters own the drawing. Local layers own their placement and depth. Check **Talk** with the mouth both open and shut. On a character holding something, try **Wave** with the free hand. A long cuff follows the shoulder and gets its gesture from the wrist.

Scribble Animator is the editing source. The 2.18.599 turnaround sheets are a read-only snapshot. See [animation review](ANIMATION_REVIEW.md) for coverage and remaining checks.

## Start with the design Jason liked

Before changing a rig, preserve its approved performance. Follow the [animation review brief](ANIMATION_REVIEW.md) for the motion comparison and regression checks.

1. Find the stable Cast Review ID in [Original Likes](../Mac/Original-Likes/INDEX.md). Use the image, decision round and revision together. A Like applies to the design reviewed at that moment. Later poses and new directions need their own checks.
2. Compare the original with the current Cast Review sheet and later written decisions. Keep both references when a later correction changes a detail. If a reference is missing, record the gap. Leave the design unapproved until there is evidence.
3. Choose the correct view. Record the head outline, eye spacing and tilt, mouth corners, shoulder seam, wrist, ankle and sole contact. Match the original at the same scale before styling new expressions. A full sheet or head thumbnail is a placement reference only.
4. Keep an untouched reference separate from the editable art. Use **Original face** to align the feature layers to the stock rig in that angle. Use **Compare design** for the historical sheet and current artwork. Never use a later redraw as proof of the original Like.

## Trace a Cast Review drawing

1. In Characters, choose the character, pose and view, then turn on **Trace** beside Mirror. Start with **Stand**. Choose the original Like if available, or use Cast Review for the current sheet. A copied rig can select any reference character.
2. Pick the panel you need. Stand and Talk are reference poses. Bird sheets show Profile and Front. A reference remains in its drawn angle when you rotate the rig.
3. Use **Scale %**, **X** and **Y** to align the soles, then check the top of the silhouette. Adjust **Opacity** and use **Behind** to see your ink on top. Move, swap and reorder parts normally. **Reset** inside the trace controls resets the guide alignment.
4. Turn Trace off before judging the result. The app remembers the guide separately by character and view, with a separate setting for Talk. The guide stays out of playback, PNG exports and animation strips. Compare the assembled rig directly with the liked image before refining other angles. Comparing only with an older rig can carry a bad redraw forward.

## What gets its own layer

Separate anything that needs to move, rotate, hide, swap, change expression or pass in front of another part. Keep one stable ID per part and anatomical side. Layer order and parent relationships are independent.

| Drawing | Attachment and pivot | Preparation |
|---|---|---|
| Shirt or torso (`body`) | Root at waist | Keep a complete torso behind the arms. Leave the shorts and separate sleeves off this drawing. |
| Shorts (`shorts`) | Body at waistband | Separate the bottoms wherever the outfit has a separate garment. Overlap the hem so moving the shirt reveals a finished waistband. Leave dresses and one-piece outfits intact. |
| Head | Body at neck | Leave the face clear where eye and mouth graphics will go. Preserve the original silhouette. |
| Left and right ears | Head at the base of each visible ear | Use separate ear_left and ear_right layers, including on mice. Keep the inner fill and edge with the ear. Rebuild the head underneath. Omit a fully occluded ear. Keep anatomical sides stable when turning. |
| Hats and headwear | Head at the contact point | Give every cap, hat, crown, helmet, hood and headband its own artwork in all eight views. Keep eyewear on the character when hiding a hat. Hair and ears must work without the hat. Keep existing editable cap and crown IDs. |
| Bear’s ears | Head at each ear base | Keep the inner circle and notch on their original ear. In ¾ R, Right and Rear L, bring the near ear in front of the head and open the outline at its base. Preserve the notch in Rear L. Keep the far ear behind the head. |
| Bear’s eye patch and strap | Head, each with its own pivot | Keep the strap continuous behind the patch. The eye goes underneath. Hide the yellow patch in the rear views. |
| Bear’s muzzle, nose and mouth | Head at the center of each drawing | Separate the outlined cream muzzle, the dark oval nose and the mouth curve. Check each in Stand and Talk. |
| Left and right eyes | Head at the center of each eye | Rig each visible eye independently. Match its center, tilt, size and shape to Cast Review. Preserve uneven spacing, single eyes and profile occlusion. Keep a lid with its eye when they form one expression. Separate any pupil or brow that moves independently. |
| Mouth | Head at center of mouth | Preserve the exact neutral curve and talking shape. Use a blank rest frame for a speech-only mouth. Never add a new smile to a mouthless character. |
| Beak or bill | Head or body at beak | Separate from eyes. Keep nose and beak artwork specific to the character. |
| Glasses | Bridge, attached to head or headless body | Keep both frames, lenses, arms and any chain together. Separate them from the eyes, brows, ear and hat. Check the monocle, goggles and bird eye rings in a blink and with the frame hidden. Omit invisible rear lenses. |
| Hair, jewelry | Head at actual contact point | Separate pieces that animate or cover the eyes. Preserve front and rear occlusion. |
| Left and right arms | Body at shoulder joint | Draw the arm underneath the sleeve. For a fully articulated rig, split the upper arm and forearm at the elbow. Parent the forearm to the upper arm, the hand to the forearm and the prop to the hand. Treat a single-piece arm as an unfinished rough pass. Check the inside bend for seams. |
| Left and right shoulders or sleeves | Corresponding arm at shoulder joint | Make the sleeve a separate drawing. It follows the arm and can be posed independently. Leave sleeveless characters sleeveless. |
| Left and right hands | Arm or forearm at wrist | Use the shared hand artwork. Open wrists connect to the arm. Keep the black mouse hand treatment where specified. |
| Props and clothing details | Gripping hand, joint or body | Separate a board, bag, watch, hose or cord from fingers. Split foreground and background pieces when the hand wraps a prop. |
| Legs and shoes | Body at hip, shoe at ankle | Keep left and right distinct. Check heel and toe contact at rest and during playback. |

For a character without a separate head, parent facial features to the body. Omit invisible features in rear views. Keep distinguishing marks, asymmetry and intentionally absent features. Character-specific decisions override generic assembly conventions.

### Test the separation

In **Characters → Parts**, hide each ear and hat one at a time. Check the head outline, hair, glasses, and any ear formerly covered by the hat. Rotate the head and confirm each attachment follows. Move just one ear or hat in Walk, switch to Talk and back, and reopen the saved rig. A shared drawing can use a different pivot or depth in each view. Match the view as well as the drawing when migrating an old rig. Preserve private replacements and intentional deletions.

## Reuse existing art first

Search **Matching** in the intended angle and action before making a drawing. Inspect **All art** for another character’s usable part. Reuse the same drawing key when the artwork and its talking frame match. Store offsets, pivot, rotation, scale, stacking and visibility on the rig. Use a flip only when seams and asymmetrical marks still read correctly.

- Reuse individual round and oval eye vectors. Keep spacing on the rig. Retire redundant character-specific pairs from the stock library after migrating their uses. Preserve custom drawings, saved overrides and the original face references.
- A green sleeve and a striped sleeve on the same arm use one bare arm and two shoulder drawings. Change just the shoulder. Keep watches off the arm ink and fingers off held props.
- Matching groups identical visible stock arms, sleeves and shorts for the selected expression. Check Talk before choosing a variant. All art retains alternatives. Keep imported artwork and saved project references intact.
- Add a new arm only for a distinct contour, line treatment, proportion or bend that cannot be posed with an existing drawing. Before removing any drawing, check all views, pose overrides, custom casts and saved projects.
- In the rig stack, the shirt is **body**. The layer named **shorts** moves independently. Select the torso and move it as a parent when both garments should move together.

### Check shared artwork

- Each stock drawing key identifies a fitted use of a master. Different keys may share the same master. Keep placement, mirrored direction, joint lengths and ink weight on the fit.
- Select **Shared master** and check the linked character count before editing. Older edited masters keep their own links, as do private copies. Base and talking drawings can be edited separately.
- The build checks that each fitted SVG reproduces its source exactly. `node Mac/check-cast.cjs` also exercises master lookup through the rigs and checks older saved edits. Confirm the same drawing appears only once in Matching, All art and In use.

## Keep library proportions consistent

- Show the full drawing at its original proportions for every character, part and angle. Keep the original pose and handedness. A distinct profile silhouette can have its own drawing.
- **Add layer** and **Swap selected** start at 100% Width and 100% Height. Use **Size** for uniform scaling and the **Layers** panel for independent Width and Height adjustments. Selecting a layer preserves its fit. Clicking its drawing again in Swap resets its proportions.
- Existing rigs keep their fitted appearance. Older exports include view scaling in the artwork. Count that scaling once in the displayed percentages and remove it from library previews. Check the front and side views after a swap and again after reopening the project.
- Run `node Mac/check-library-fit.cjs` when changing artwork, projection or sizing controls.

## Import and pose

- **Sketch without saving files** — Choose the SVG scope, click **Edit in Sketch**, then edit the drawing. Select the whole **Graphic** in the Sketch layer list and choose **Edit → Copy SVG Code**. Back in Character Parts, keep the same part and scope selected and use **Paste SVG** or ⌘V. Undo in Character Parts reverts the change across linked rigs.
- **Keep the frame intact.** Shared stock drawings open with a transparent margin in Sketch. You can extend a finger past its old outline. Leave some clear space at the outer edge and keep the wrist where it was. Cropping the graphic, resizing it or copying just the path loses the original placement. If the app rejects an edit, copy the whole graphic again at its original size.
- **Shared master** is the default for stock SVGs. Hover over the linked character count to see who uses this drawing. Illustrator, Sketch, Reload SVG and Import SVG use the selected scope. Each rig keeps its own fit, pivot and order. Talk uses its own master when alternate art exists. The same picker label can contain several distinct drawings.
- Choose **This pose only** before opening the SVG to detach one pose and view. **This base layer** affects the base and poses inheriting it. Private imports stay independent. Save project keeps the editable masters. A single character export is a snapshot.
- Use transparent SVG artwork with a stable artboard. Keep editable paths and avoid linked images. For Illustrator, choose the part, pose and view, edit the working copy, save without resizing, then use **Reload SVG** on the same target. A PNG remains a bitmap.
- In **Base Rig**, align shared art for each of the eight views. Set the pivot before rotating. Move the parent and confirm the child follows once. Check the original front, both three-quarter views, both sides, both rear angles and the back.
- On **Broccoli · Ink** from 2.18.607, the fitted Wave placements are now the starting point for all seven actions in each eligible view. To adjust a sleeve or an eye across those actions, choose **Pose → Base Rig** in that view. Check the **Inherited** or **Override** label. An existing override can keep its own position. The one-time update skips custom views and edited Walk copies. It keeps the visible eye centers, so the pivot numbers on an older saved rig can differ. Talk uses the fitted head and arms. Only the mouth changes drawing.
- **Graffiti Kid** has one **Rounded hood** layer in Back, Rear R and Rear L. It follows the shirt. Select the pose and view first to move it independently. A previously customized hood or a part attached to the old fold keeps its earlier setup.
- Select **Stand**, **Idle**, **Walk**, **Run**, **Hop**, **Wave** or **Talk** for a local override. **Ghost** and **Ghost Mouse** also have **Float**. Older non-ghost Float overrides remain in the project. The editor opens Walk when restoring those selections. Keep the view visible while editing. A Stand hand on a hip can be hidden in profile without changing the front or Walk.
- Use **Swap selected** for a different drawing on the same joint. Use **Add layer** for a new part. Set its attachment, pivot and stack. Make additions in the pose that needs them. Promote to Base only when intentional.
- Reset just the part or pose when possible. Resetting the Base Rig can remove overrides for that view. Updating shared artwork affects multiple uses and requires a separate decision.

## Compare characters in motion

In **Characters**, choose **Court lineup** for Jo, Pip, Nico and Ace or **Neighbors** for Sal, Bea and Kit. In **Animate**, choose **Lineups**. Switch groups from the dropdown. Everyone uses the current project and shares a baseline.

- Pick Idle, Walk, Run, Wave or Talk and any of the eight views. Switch actions during playback to see the transition. Walk and Run keep the same foot leading.
- Press Space to pause or resume. Use the left and right arrows to step one frame or drag the slider. Pausing shows the exact authored frame. Change views while paused to compare the same frame.
- Click a character to open the current action and direction in solo Animate. Pause first to carry the exact frame into solo. Choose **Parts** to edit the pose. Close the lineup without picking a character to return to your previous session.
- Choose **Playtest lineup** to put the group on the outdoor court in a temporary copy of the scene. Use the action buttons at the top, walk up to a character and tap their dialogue prompt. The speaker enters Talk while everyone else keeps going. Close the conversation to return to the selected action. **Back to editor** leaves the saved scene intact.
- To check foot contact, start with Run in Right profile. Compare knee lift and heel recovery across three strides. Watch the near arm on both rear angles, then compare each character’s standing pose in Front.

These seven rigs also respond to dialogue when placed with one of the five actions in World Editor. Scripted missions have their own artwork and timing, including the H.O.R.S.E. shooting performance.

The lineup reads the current project each time it opens. The offline review is a snapshot. It cannot change the project.

## Check shared artwork changes

- After generating the stock library, run `node Mac/check-shared-registration.cjs` from the Laces checkout on macOS. Check both orientations and the base and talking drawings for hands, sleeves, legs, shoes, eyes and mouths.
- For the browser checks, run `node Mac/check-shared-registration.cjs --html /tmp/scribble-registration.html` with an unused output filename. Open the local page and check for zero errors. It exercises different pen widths, flattened paths and the Sketch margin.
- In the standalone app, test a real outline edit on a shared hand. Compare the wrist, pivot, scale, position and linked count before and after. Confirm that the extended finger stays visible in Parts and Animate. Undo and check the original artwork and saved poses after reopening.

## Before shipping a character

- [ ] Record Cast ID, source image, decision round, latest correction, and any uncertainty. Keep originals immutable.
- [ ] Turn each feature off individually. Check for baked-in duplicate eyes, mouth, sleeves, props or visible holes.
- [ ] Overlay Cast Review at matched scale for Stand and Talk. Compare each eye separately. Move or swap one eye and check that the other stays put. Test linked edits, undo and reopen the saved pose. Check both **Matching** and **All art** for obsolete stock pairs.
- [ ] Toggle the guide and compare at native scale. Turn it off for playback. Confirm it never appears in an export.
- [ ] Check all eight angles, neutral and speech frames, hand contact and occlusion. Verify the parent chain has no cycles.
- [ ] Change one hand in one angle and pose. Check another angle and action, undo, save, reload and compare. Verify artwork keys, position, pivot, visibility and layer order.
- [ ] Run the cast and placement checks. Rebuild, verify signature and archive, then confirm the version and actual layers in the standalone window with saved data.
- [ ] Review in Animation Lab and at gameplay size, including transitions. Identify any scripted actor still using independent art. Mark untested cases explicitly.

## Rough pass and fine-tuning

The rough pass gives every character eight editable directions. Reuse the base drawing for each action until the pose calls for a different drawing. An action that inherits the base is still editable. Check Stand and Talk alongside the Cast Review sheet. Check the remaining actions in motion.

- In **Layers**, select **upper arm** to move everything below the shoulder. Rotate **forearm** to bend at the elbow. Pick **hand** to adjust just the grip and anything attached to it. Sleeves can be repositioned independently. A character with wings or a continuous sheet keeps that anatomy.
- Drag a slider or type an exact number. Hold Up or Down in a number field to adjust it. Shift changes the step to 10 and Option changes it to 0.1. With the canvas active, use arrows to nudge the selection. Check **Edit pivot** before nudging.
- Refine a front, a three-quarter, a profile and a rear view together, then check the other four angles for asymmetric details and hand placement. Use Mrs. Bloom to test a prop, a garment and an expression in the same rig.
- Save a project backup before a new pass. Existing imported and swapped artwork may keep an earlier rig. Compare it against the updated stock version before replacing any work.
