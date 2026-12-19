# All cut characters rigged (on top of m21's rabbit rig)

Seven characters now show their paper rig in the game: the rabbit (unchanged) and the six cut characters that are WALKERS.
The other twelve cut characters are bike or board riders: their rigs are built and checked, but not shown (a riding pose is new animation).
No art is drawn or stretched: every part is the owner's cut PNG, moved and rotated only.

| cast key | character | role in the game | state |
|---|---|---|---|
| 0 | rabbit | walker | rig shown (as in m21, same data, same motion) |
| 2 | man_with_hat | walker | rig shown |
| 3 | cat | walker | rig shown |
| 5 | ghost | walker | rig shown: one piece, floats (bob + sway), no walk |
| 7 | robot | walker | rig shown |
| 9 | princess | walker | rig shown |
| 15 | girl_with_flower | walker | rig shown (skirt is an optional spare: not drawn) |
| 1, 4, 8 | curly_girl, striped_kid, hoodie_kid | board riders | rig built, in `RIGS_RIDERS`, not shown |
| 10, 11, 12, 13, 14, 16, 17, 18, 19 | dog, mushroom, duck, astronaut, star_head, skeleton, cowboy, alien, bear | bike riders | rig built, in `RIGS_RIDERS`, not shown |

## Files

| file | what it is |
|---|---|
| `patch_rig_all.py` | `python3 patch_rig_all.py /tmp/map/publish/next/m21.html m21_rig_all.html`. One exact replacement: m21's whole rig block (asserted by SHA-256 to be the one agent_rig_game wrote) is swapped for this folder's runtime, glue and data tables. The two call sites already in m21 are asserted, not changed. The cast table (`WALKERS`, `RIDERS`) is at the top. |
| `tools/build_rigs.py` | builds `rig/<name>_rig.json` for the 18 characters and one shared atlas `rig/all_atlas.png` (512 x 1024; 75 distinct drawings for 187 parts: shared and mirrored drawings are packed once). Renders each rest pose from the rig data and compares it with the parts agent's `pose.png`: all 18 are pixel-identical. |
| `paper_rig.js` | the rig runtime: agent_rig_game's copy plus additions marked `GAME2` (knee and elbow roles, float mode, measured hip-to-ankle length, `rock` / `headStab` / `kneeShare` options). A rig without the new fields (the rabbit) moves exactly as before. |
| `rig_game.js` | the game glue: `RIGS` (shown), `RIGS_RIDERS` (built, not shown), `RIG_ATLAS_ALL`, a texture shared per atlas. `rigAttach` / `rigUpdate` otherwise as in m21. |
| `rig/rabbit_*` | copied unchanged from agent_rig_game |
| `m21_rig_all.html`, `out/park_index.html` | the patched template and its build (the file that was tested) |
| `capture_all.py` | rest sheets (baked sprite, rig, pose.png), walk / idle / talk / turn strips, foot-slide measurement. Riders are put on a spare walker for the shot only. |
| `check_rig_all.py` | agent_rig_game's check run for every rigged walker, plus: riders not shown, rabbit identical to the m21 build |
| `shots/`, `test_results/` | images and logs |

Build and test:

```
python3 -I tools/build_rigs.py
python3 patch_rig_all.py /tmp/map/publish/next/m21.html m21_rig_all.html
python3 /tmp/map/agent_chars/chars/build_chars.py m21_rig_all.html out /tmp/map/build_data_chars
python3 check_rig_all.py $PWD/out/park_index.html [an m21 build, for the rabbit comparison]
python3 capture_all.py $PWD/out/park_index.html shots rest cat robot      # 2 or 3 characters a run
python3 capture_all.py $PWD/out/park_index.html shots walk:side duck skeleton
```

## How the rigs differ from the rabbit's

- Rest pose: each part sits at `sheet_box + rest_offset_from_sheet` (what `pose_any.py` draws). Attach points are derived from that;
  the json's own `attach_in_parent_local` is often stale and is not used.
- Draw order: each json's `draw_order`. `optional_spare` parts are left out.
- Hat, crown, antenna, belt, skirt, pelvis have no role: they ride their parent rigidly.
- Knees (duck, astronaut, skeleton): the swing leg bends at the knee for 70% of the foot lift and telescopes for the rest; the stance
  leg is straight, so the foot lock is the same as a one-piece leg. In the front walk a kneed leg only telescopes.
- Skeleton forearms follow the upper arm a beat late; in a talk gesture the elbow opens a little further.
- Ghost: no legs. Bob of 3 px every 1.6 s, slow sway, hem trails the travel and swings on when it stops. Talk adds a small quick nod.
- Height: rig ink height = the baked sprite's silhouette height (`rigSpriteHeight`), feet on the ground line.
- Walking away from the camera: the baked back drawing, as for the rabbit.

## To show a rider as a walker later

Move its line from `RIDERS` to `WALKERS` in `patch_rig_all.py` and its cast key into `WALK_CAST` in the template. Nothing else.

## Measured (side walk, each at its own speed)

Planted-ankle drift over 13 or 14 stances: rabbit 0.008 units, man_with_hat 0.008, robot 0.008, cat 0.012, girl_with_flower 0.017, princess 0.023.
