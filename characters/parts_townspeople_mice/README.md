# Movable-parts rigs for characters without a parts sheet (agent_parts3)

Nothing is drawn. Art is cut from the owner's drawings at native size; added pixels are even paper only. Shared limbs come from the approved set (agent_parts2) and are uniformly resampled to the target sheet's pixel scale (recorded as derived in each json).

Files: `people/<name>/`, `mice/<name>/`, `mice_shared/` (modular library + manifest.json + contact_sheet.png), `all_poses_people.png`, `all_poses_mice.png`, tools in `tools/` (lib3.py cutter, people.py, mice10.py, mice_shared.py, mice_mod.py, pose_any3.py, sheet_people.py). Birds: NOT DONE. Round 2: shared arm is now the longer approved arm (cowboy) on all 14 townspeople; `tools/check_all.py` checks parts present and joint overlap for every rig (0 FAIL).

## Townspeople (14)

Head and body are cut from the game's front drawing; arms, hands, legs and feet are the approved shared drawings. Each folder: `<name>_parts.json`, `parts/*.png`, `pose.png` (6x), `check.png` (drawing | rig | exploded), `debug_cells.png`.

| key | name | source | cut from the drawing | shared | fused / rigid | notes and defects |
|---|---|---|---|---|---|---|
| 6 | Milo (curly_boy) | sheet A | body, head | arm (cowboy x1.40), foot (star_head x1.40), hand (man_with_hat x1.40), leg (man_with_hat x1.40) | - | arms: the drawn arms (which go behind the shorts, no hands drawn) are removed with their own outer line; the shared arm and hand hang at the shoulder / legs: the drawn legs have no feet; shared legs and feet replace them / sheet A is drawn taller and thinner than the rig sheet: shared limbs are resampled x1.4 (matches the drawn leg width and line weight), so the rig stands shorter than the sheet-A drawing, like the approved rigs do / body sides under the arms are not drawn on sheet A: the body edge there is the arm's inner line; the shoulder is an open cut (paper only) covered by the shared arm |
| 20 | Juno (flower_cloud_girl) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 21 | Screen (robot_tv) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (man_with_hat x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder / shorts stay on the body (fused); shared legs start under the shorts hem |
| 22 | Cass (cap_boy) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder |
| 23 | Petal (flower_face) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (man_with_hat x0.84) | - | arms: the drawn sleeves outside the overalls are removed (their own outline; the overalls side line continues) and replaced by the shared arm and hand / overalls: body and trouser legs are one drawing, so the body is cut straight across at the crotch (no drawn hem there) |
| 24 | Blink (one_eye) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 25 | Drizzle (cloud_cry) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | shorts stay on the body (fused) / the falling tear is part of the head |
| 26 | Finn (fish_head) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | shorts stay on the body (fused) |
| 27 | Brock (broccoli_head) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 28 | Grumble (monster_horns) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder |
| 29 | Halo (planet_head) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 30 | Hearth (house_head) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder |
| 31 | Wave (hand_head) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 32 | Rex (dinosaur) | sheet C | body, head | arm (cowboy x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | back spines and tail are one line with the body: fused | the drawing is a side profile; the single arm drawn on the chest (two short lines) is removed and the shared arms hang at the shoulders |

The owner's 21-character parts sheet (2f27a6c3) was a guide only; no pixels taken from it.

## Mice (round 2)

All 30 have: head, body, two liftable legs with shoes, tail (walk = legs lift straight up under the body). Arms are part of the body drawing on every mouse ("arms fixed"). Each json: `views.<view>.parts` and `draw_order`.

| key | name | source | views | parts (front) | status | defects |
|---|---|---|---|---|---|---|
| 33 | Overalls Kid | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 34 | Flower Girl | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 35 | Bookworm | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, shorts, body, head | arms fixed | - |
| 36 | Hoodie Kid | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 37 | King | 3-view parts sheet 612c448b | front, side, back | tail, body, head | arms fixed | front view: the cloak reaches the ground in the sheet drawing and in the game drawing, so no legs or shoes are drawn; nothing to lift; the side head has a yellow hood that the front and back heads do not (used as drawn) |
| 38 | Chef | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 39 | Musician | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 40 | Explorer | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 41 | Athlete | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 42 | DJ | 3-view parts sheet 612c448b | front, side, back | tail, leg_left, leg_right, body, head | arms fixed | - |
| 43 | Student | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 44 | Teacher | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 45 | Doctor | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 46 | Nurse | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 47 | Police Officer | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 48 | Firefighter | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 49 | Construction Worker | own game drawing (mice_more_sheet) | front | leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 50 | Store Owner | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 51 | Barista | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 52 | Librarian | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 53 | Artist | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 54 | Skater | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 55 | Scientist | own game drawing (mice_more_sheet) | front | leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 56 | Gardener | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 57 | Mail Carrier | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 58 | Musician (Band) | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 59 | Chef (Restaurant) | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 60 | Park Ranger | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 61 | Astronaut | own game drawing (mice_more_sheet) | front | tail, leg_left, leg_right, body, head, ticks | arms fixed | front view only (side and back drawings exist on the game sheet and can be split the same way) |
| 62 | Ghost | own game drawing (mice_more_sheet) | front | body, ticks | one piece | front view only (side and back drawings exist on the game sheet and can be split the same way) |

`mice_shared/` = modular kit library (93 pieces, manifest.json). `mice_kit_firstpass/` = the eight superseded kit builds (not fixed; replaced by split rigs because those match the game mice).

## Birds

Not reached.

## Round 3

- Townspeople: Milo's shared limbs are now x2.0 (sheet A is drawn about 2x the rig sheet); Rex's tail is its own part; thin-arm remnants and neck specks cleaned in `lib3.py` (erased stroke fringe wiped, pale slivers past the outline dropped, pinholes inside a line restored from the sheet). Petal (23) is the main session's hand rebuild and is never rebuilt by `people.py`.
- `game_ready/<castkey>_<name>/<name>_<view>_parts.json`: flat agent_parts2-format json per view, PNGs copied to `parts/`, `pose_<view>.png` (6x), `index.json` lists all 64. Joints are rounded to halves so the builder's attach chain is exact.
- `tools/build_rigs_copy.py`: copy of agent_rig_all/tools/build_rigs.py (changes marked `parts3`); output in `game_ready/_build_check/`. All 64 rest poses identical to the pose images.
