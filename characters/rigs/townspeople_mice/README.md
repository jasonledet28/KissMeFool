# The remaining rigged characters in the game (on top of m23)

`patch_rig_more.py` puts the paper rigs of the townspeople who walk and of all 30 cemetery mice into m23. Nothing is drawn or stretched:
every part is the parts agent's PNG (`/tmp/map/agent_parts3/game_ready`), moved and rotated only.

```
python3 -I tools/build_more.py                          # game_ready + agent_kit's kit cells -> rig/ (64 rig jsons, more_atlas.png 2048 x 1024)
python3 patch_rig_more.py /tmp/map/publish/next/m23.html m23_rig_more.html
python3 /tmp/map/agent_chars/chars/build_chars.py m23_rig_more.html out /tmp/map/build_data_chars       (or: sh build.sh for both)
python3 check_more.py $PWD/out/park_index.html
python3 capture_more.py $PWD/out/park_index.html shots rest 21 23 24        # also rest:side, rest:back, walk:front|side|back, talk
python3 perf.py $PWD/out_m23/park_index.html $PWD/out/park_index.html
```

## Who is shown

| cast | who | state |
|---|---|---|
| 21, 23-32 | Screen, Petal, Blink, Drizzle, Finn, Brock, Grumble, Halo, Hearth, Wave, Rex (the 11 townspeople in `WALK_CAST`) | rig shown: march walk, idle, talk, turn flip, old bob off, kit (below) |
| 6, 20, 22 | Milo, Juno, Cass (board riders in `BOARD_CAST`) | rig + kit data built into `RIGS_RIDERS`, not shown (riding pose is new animation), like the other 12 riders |
| 33-42 | ten mice with front, side and back rigs | rig shown in the real view for the heading (picked by `walkerView`, as the baked sprites are) |
| 43-62 | twenty mice with a front rig | rig shown from the front and, as a paper doll, from the side; walking away shows the baked back drawing with its old bob (as the people do) |

All 18 walkers and all 30 mice are now rigs; the 15 riders are data only.

## Behaviour

- Walk: the owner's march (each leg with its shoe lifts straight up and comes down, left and right in turn; small body bob). Mice use one fixed lift
  (10 rig px, `MOUSE_OPT.mLift`) because their drawn legs are short and of many lengths.
- `walk: none`: the king's front (cloak to the ground, no legs drawn) waddles: the body rocks 2.6 degrees a step and rises 2 px, never sinks.
  His side and back rigs have legs and march. The ghost mouse (one piece) floats like the ghost person.
- Tail (new `tail` role): rotates about the tail's root, 8 degrees at 0.45 swings a second standing, up to 10 degrees at 1.5 a second walking,
  with a slower second wave so it does not tick. Rex's tail: 4.5 degrees. Options `tailAmp`, `tailF0`, `tailF1`.
- Mice: arms fixed (part of the body drawing), own drawn faces (no kit faces), head-bob talk gesture while the bubble or dialogue is up,
  emotes (drawn 1.2x; front view only, which is the view a standing or talking mouse shows).
- Size: every rig stands as tall as the silhouette of its own baked view (front, side, back each measured), feet on the ground line, at the
  mouse scale 0.36 (`baseS`). The tick marks above a mouse's head are left out of the height, as the baked silhouette leaves them out.
- A real side rig comes in already facing its heading; the step phase carries over when the view changes.
- Finn (26) and Rex (32) are drawn in profile looking to screen left: `faces: -1` mirrors their paper doll so they look where they walk.

## Kit per townsperson (rules of agent_kit: dot eyes on plain paper -> blink; clean separate mouth -> talking mouth; plain shared arms -> gestures)

| character | eyes | mouth | kit arms and hands | emotes | skipped and why |
|---|---|---|---|---|---|
| Screen (21) | yes | yes | yes | yes | |
| Petal (23), Drizzle (25), Grumble (28), Halo (29), Wave (31) | yes | no | yes | yes | no mouth drawn (Petal: a coloured nose dot; Grumble: a toothed mouth, special) |
| Brock (27) | yes | no | yes | yes | mouth is a small triangle under two nostril dots on the stalk: a patch would touch the stalk's outline |
| Blink (24) | no | no | yes | yes | one large ring eye |
| Finn (26) | no | no | yes | yes | profile fish, ring eye |
| Hearth (30) | no | no | yes | yes | windows, not eyes |
| Rex (32) | no | no | yes | yes | profile, speck eye |
| riders, data only: Juno (20), Cass (22) | yes | no | yes | yes | |
| Milo (6) | no | no | yes (scale 2.39) | yes | star glasses |
| mice 33-62 | no | no | no | yes | own drawn faces; arms are part of the body |

Face tables: `tools/faces.json` (blob indices from `rig/faces_survey.png`).

## Changes to the builder and runtime (all in this folder's copies)

- `tools/build_more.py` = agent_parts3/tools/build_rigs_copy.py + (marked MORE): `tail` role; `anim` hints carried into the rig; no legs ->
  `float` only when one piece, else `waddle`; height measured without `mark` parts; kit cells packed into the same atlas (a skyline packer,
  so everything fits 2048 x 1024: 311 drawings, 981 rows used); kit parts by build_kit.py's rules; emote anchor beside the head's upper right edge.
  All 64 rest poses are pixel-identical to the parts agent's pose images.
- `paper_rig.js` (marked MORE): `tail` role and `tailSway`; `waddle`; `PaperRig` takes a shared material.
- `rig_game.js` (marked MORE): `RIG_ATLAS_MORE`, `RIGS_MICE` (`views: {front, side?, back?}`); `rigAttach` builds one rig per view (one material
  per character); `rigUpdate` picks the rig for the view; `rigSpriteHeight(i, view)`; `faces`; `kit.em_s`; `kitPlay` finds mice too.
- Template: the rig block (asserted by SHA-256), one line at the mouse spawn (`rigAttach`), `updateMouse` wraps the baked drawing in
  `if(!rigUpdate(...))`. `WALK_CAST`, `CHAR_N`, `CEM_MICE_N` are asserted.
- `rig_kit/` is a copy of agent_kit/rig (the 19 existing rigs and their two atlases, unchanged) so the patch needs no other folder
  except agent_parts3's `index.json`.

## Performance (swiftshader, 1000 x 700, the 30 mice gathered in view and walking; `test_results/perf.log`)

| | m23 | this build |
|---|---|---|
| draw calls a frame | 288.9 | 288.8 (a mouse was one mesh and still is) |
| triangles a frame | 304,032 | 304,693 (+0.2%) |
| `updateMouse` for all 30, ms a frame | 0.17 | 0.42 to 0.55 (about 2.7x, +0.3 ms) |
| frame time, median of 150, three runs | 12.6 / 15.1 / 15.8 ms | 13.7 / 19.0 / 14.2 ms (inside the run-to-run noise) |
| textures on the GPU | about 330 | about 160 (the mice's baked walk-frame textures are no longer made) |

One 2048 x 1024 atlas for the whole new set (three rig atlases in all). File size: the atlas PNG is 2.66 MB (the mice are in colour), so the
built page grows from 13.0 MB to 16.8 MB.

## Tests on `out/park_index.html` (logs in `test_results/`)

smoke: no page errors. test_lead: ALL PASS. test_interactions: 53 PASS, ALL PASS. check_kit: ALL PASS. test_talk_sets: 16/16.
check_quality_fixes: camera 0 bad of 480, mice scale 0.339 to 0.377, no page errors (tooth gap 0.021, the same as the m23 build).
check_more (this folder): ALL PASS, 43 checks.
Seen twice in about 30 headless runs (once in check_kit, once in check_more): swiftshader lost the WebGL context mid-run
(three.js `getProgramInfoLog` null). Both passed when run again alone; not seen on the m23 build, which was run far fewer times.

## Shots (`shots/`)

`rest_21_27`, `rest_28_32` (townspeople), `rest_33_42`, `rest_43_52`, `rest_53_62` (mice, front), `rest_side_33_42`, `rest_back_33_42`:
baked sprite | rig at rest in the game | pose image. `walk_side_21`, `walk_side_32`, `walk_front_27` (townspeople), `walk_front_33`,
`walk_side_33`, `walk_back_33`, `walk_side_45` (paper doll), `walk_front_37` (king waddle), `walk_front_45/49/55`, `walk_front_62` (ghost),
`talk_21`, `talk_34`, `talk_50`.
