# Advice: The Scribble: Map Pieces

2026-12-19. Review only; nothing was edited, built or merged.

**Bottom line.** The world looks good and the art direction is clear. But the team is adding scenery faster than it is fixing what the player sees every second, and there is barely a game yet. Stop adding content for one build, fix the camera, then build the loop.

## 1. Are we building the right things in the right order?

No. In the last hour seven agents worked on trees, lots, fences, signs and rigs. Meanwhile, in the build the owner holds:

- The camera sits inside a building at the start position, and facades vanish in whole blocks (REVIEW #1, #2). Both have small fixes that the reviewer already proved at runtime.
- The title screen does not say how to start, and the debug label covers the piece counter.
- The game loop is a skeleton: walk, pick up 4 pieces, read an ending line, plus one quest (the tooth). Five side missions are written, none is built, and their coordinates use the old grid. There is no sound and no save.
- The player is a small black dot. On a phone it is hard to see where you are.

**Do first:** the stability fixes, then the loop (lines, two missions, sound, an ending you can reach on a phone).
**Defer:** fences 2 to 15, tree-pit guards, sign placement, rigs for the other 19 characters, more car behaviour, PPW polish.
**Cut or freeze:** audit rounds that chase 0.97 to 0.99 scores, and the second template.

## 2. Process

The many-agents approach is fine. The patch chain is not.

- **Patch chain.** Exact-string patches over a 7 MB file are a hand-made version control system. There are 18 templates and 13 "final" builds in one folder, about 180 MB. Agents base work on m16 while the lead is on m17, so every hand-back needs re-anchoring. `build_next.py` silently skips FENCE_DATA, so fence code has been dead in every build.
- **Drift.** `park_slope.html` is about 200 lines behind m17. Specs were written against it and are wrong (side_missions coordinates, "no inventory", "no mice").
- **Stale status.** STATUS.md describes final5; the owner has final12. It lists decisions as open that are already built.
- **Unverified work.** I found test logs in publish/next only up to final7. `check_dot.py` prints no pass or fail, so a real bug went unseen. The mouse tests read `scale.x` and missed 2 m tall mice. Tests check state, and nobody looks at pixels.
- **Test bottleneck.** About 100 ms a frame in software rendering, with agents sharing one Chrome.

**Change this week:**
1. Put the source in git as real files: `src/*.js`, `assets/*.png`, `data/*.json`. One build script inlines them into the single HTML. Agents work on branches and the lead merges with git. Delete `park_slope.html` as a source.
2. One merge gate, one command, exit code 0 or 1: smoke, lead, interactions, plus a contact sheet of 8 fixed views (start, a street, PPW, park, cemetery, a talk, phone portrait, title). The lead looks at the sheet before publishing. No log and sheet, no publish.
3. Generate STATUS.md from the build (template hash, test results, constants), and keep a short hand-written decisions list. Stop writing status by reading files.
4. Tests: run logic checks with rendering stubbed or at 320×200, and put a file lock around Chrome so agents queue.
5. Cap it at 3 agents at once while the lead cannot verify more than that.

## 3. Technical risks, in order

1. **Phone memory.** About 180 MB of facade textures (358 unique canvases), 1,077 textures, up to 1,650 draw calls. Mobile Safari will likely reload the tab. Atlas the facades and instance the 986 tree cards. This matters more than any new art. Nobody has run the game on a real phone; do it now.
2. **Camera and occlusion.** A fixed 2.6-unit trailing camera cannot work on a 2.15-unit sidewalk next to a wall. Add camera collision (pull in, and raise when close to a wall). Then the occlusion fade has little left to do; make it not write depth and make facade cards opaque.
3. **Single 10 MB file.** Fine as a shipping format if the host needs it. Bad as a source format (see section 2). Base64 costs a third extra, and a double decode at load.
4. **r128.** Stay on it. Upgrading buys the player nothing. Just fix the two known items: 16-bit depth and the ignored `samples:4`.
5. **The 1:1 rule against the sheets.** The rule is right but incomplete, so agents either stall or quietly ship placeholders (Georgia-text signs, a 3D tree guard, an ink-line cemetery fence, white blob trees until m17). Write three tiers into the rule: **Sheet** (the sheet's pixels), **Derived** (a short owner-approved list: mirror a pair, paper-doll side walk, replace street names, thin distant ink), **Placeholder** (allowed only if listed in STATUS). Known gaps: no side or back parts, no elbows or knees, garbled ONE WAY lettering, guards drawn in a view the game cannot use, a 59 cm tooth beside a 4 cm player.

## 4. Art pipeline

The rabbit pilot proves the method and shows its limit. The rabbit is about 260 px tall on the sheet. Parts are cut from flattened pixels, joints are guessed, and hidden overlap has to be filled with paper colour. It took two agents an hour for one character, front view only, and the owner still had to correct the head and feet. Twenty characters this way is weeks of cleanup and guesswork, which the rule forbids.

**Ask the owner for a parts file per character instead:**
- Layered file (Photoshop, Procreate or Figma export; SVG is best), transparent background, one part per named layer: head, body, arm, hand, leg, foot, plus eyes and mouth on their own layers if the face should move.
- Character about 1,024 px tall or more.
- Each limb drawn **past the joint** with a closed, rounded end, so nothing has to be invented under an overlap.
- One of each pair is enough (he already approved flipping).
- A dot on a "pivots" layer at each joint.
- Front first. A side view for the walk if he wants a true profile, otherwise we use the paper-doll walk.
- One assembled pose per character as the reference for "does it look right".

Do the same for signs and fences when they come up: one corrected ONE WAY, guards drawn upright.

Until those files exist, finish the rabbit in the game as the one proof, and leave the other 19 on their current frames.

## 5. Next five, and three to stop

**Do, in order:**
1. **Stability build** (half a day): camera collision, occlusion depth fix, mouse scale, title text, debug label, tooth on the ground, mission dot. It fixes what every player sees first.
2. **Real phone test** and the perf pass (facade atlas, instanced trees). It decides whether the game can ship at all.
3. **Git and the merge gate** (section 2). It stops the drift before more work lands on it.
4. **The loop:** merge the talk-lines patch (ready, tested, in agent_chars), fix the mission coordinates, build two missions (crown, kale), add sound and a clear "what next" hint. This is what makes it a game.
5. **Rabbit rig in the game**, on one walker, as the proof for the art request in section 4.

**Stop:**
1. New scenery categories before the loop exists.
2. Maintaining two templates and numbered "final" folders.
3. Shipping anything that only passed state tests with no screenshot looked at.

## 6. Questions for the owner (one line each)

1. Is the first release for phones, desktop, or both?
2. Must it stay one HTML file, or can it load image files beside it?
3. Is the scribble meant to be a tiny dot, or should it be bigger and easier to see?
4. May we add a "Derived" list to the 1:1 rule (mirroring, paper-doll side walk, replacing street names)?
5. Can you supply layered part files per character as described in section 4, starting with three?
6. Side walk: paper-doll (front parts moving sideways) or will you draw side-view parts?
7. Elbows and knees: stay rigid, or will you draw split limbs?
8. Will you redraw the ONE WAY sign, or should we leave that sign out?
9. How big is the tooth meant to be next to the scribble?
10. How many missions make version 1: the tooth plus two, or all five?
11. Is sound in version 1?
12. When does the debug jump come out?

## What I did not look at

- I ran no tests and took no new screenshots. Everything about final12 comes from REVIEW.md and its screenshots; I did not open final13.
- I read m17's section comments only, not its code.
- I skimmed personalities.md and behaviour.md (first pages), read part of ANIMATION_GUIDE.md, and did not open paper_rig.js or the rabbit prototype.
- I did not compare any art with its reference sheet, and did not check the live published artifact.
- No real-device numbers exist; the perf risk is from software-rendered counts.
