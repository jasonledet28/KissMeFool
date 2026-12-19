# agent_env: environment broad pass (base m18)

Nothing outside this folder was edited. (`/tmp/map/check_quality_fixes.py` itself writes `/tmp/map/qf_*.png`; running it as instructed overwrote those.)

## Files
- `patch_env.py IN OUT`: 6 exact string replacements, each anchor asserted to occur once. Reads `env_ground_sw.js`, `env_main.js`, `assets/` beside it.
- `env_m18.html`: patched template. `out_env/park_index.html`: the build (`build_next.py env_m18.html out_env`). `out_base/`: unpatched m18 build for comparison.
- `shots/pairs_0..3.png`: before/after at 20 places. `shots/after_extra.png`: close-ups. `shots/before_*.png`, `shots/after_*.png`: single frames. `views.json`, `shots.py`: how they were taken.
- `logs/`: smoke, test_lead, test_interactions, check_quality_fixes on `out_env` (all pass), plus the base run of test_interactions and the probes.

## What changed
1. Ground (existing treatments only)
   - Sidewalks (swRect, same stipple, kerb lines, joints): north side of Carroll, south side of 3rd, and the 10 corner squares west of 7th Ave.
   - Areaway: a paved band (sidewalk stipple, no joints), FACE wide, inside every block's sidewalk ring and in front of the PPW rowhouses.
   - Yards: the park's grass inside every block and behind the PPW rowhouses up to the arrow fence (texture mapped as the park's, same height, so no seam at the fence base).
   - School block: the yard is paved across the gap the school leaves in the rows.
   - Park edges: grass runs on 150 units east, 100 north, 120 south-east of the cemetery (tufts only in the nearest 30).
   - 3rd St to the cemetery fence: grass verges, paved forecourt 13 units wide at the gate.
2. Signs: 105 sheet cards + 18 blades, all camera-facing cards at one scale (0.0043 units per sheet pixel). Old typed street/avenue boards, the 3D mid-block traffic lights and the typed "7TH AV / GARFIELD PL" post are gone.
   - 8th Ave and PPW (signalled in the car logic), each of 6 streets: signal post NE corner, mast-arm signal SW corner (mirrors so the arm is over the avenue), pedestrian signals SE and NW.
   - 7th Ave (stop-controlled street approaches): STOP on the NE corner; YIELD on the avenue either side of the walkers' crossing band (avenue cars do give way there).
   - Every junction: name blades (SE corner). BIKE LANE at every other junction. BUS STOP x4 (7th at Garfield and 1st; 8th at Montgomery and 2nd). DO NOT ENTER x6 at the mouths of the paved walks east of PPW. NO PARKING x8, one by each hydrant.
   - ONE WAY not used.
3. Fences: 471 whole panels, 10 types, card method of the park fence, scale 0.64/189. A panel is never cut or stretched; leftover length stays open. Colliders are rows of small round posts.
   - Rowhouses: brown 01 (113), brick 05 (76), hoop-top 06 about 1 in 4 (61), ivy 13 about 1 in 12 (34); Montgomery Pl east of 8th Ave 02 (34); PPW rowhouses 15 (31); elevator buildings 08 (14); empty lots in a row 12 (44); church 03 (24); school yard 07 (40).
   - One panel stands between each pair of neighbouring stoops (the left lot decides the type).
4. Furniture on missing sidewalks: all seven now stand on paving. The crown box moved out of the cemetery gate's approach to (35.88, -98.12). No other furniture moved.

## Sheet art / Derived / Placeholder
- Sheet art (owner's sheets, cut 1:1 by agent_fences_signs, pixels unchanged): fences 01 02 03 05 06 07 08 12 13 15; signs 01 02 03 04 05 07 08 10 11; the blade post and boards (09b).
- Derived: the lettering on the blades (Park Slope names in the game's Georgia sign lettering, squeezed to fit; not the sheet's hand lettering). The mast-arm card is shown mirrored from some sides. Ground fills reuse the game's sidewalk and grass textures.
- Placeholder (untouched): the floating "Grand Army Plaza" and "Prospect Park" labels; typed MAIL / NEWS / FREE / Subway faces on furniture.
- Not placed: fences 04, 09 (gates, held), 14 (held, so the 8th Ave flats have no fence), 10, 11 (no matching place); sign 06 ONE WAY.

## FENCE_DATA
`build_next.py` (like `build.py`) never splices `/*FENCE_DATA*/` by design: only `/tmp/map/build/fences/build_fences.py` did, from `fence/fence_data.js`. That file is a list of absolute world coordinates baked at 13:27 from an older layout (before the block rescale, 3rd St and the PPW lots), so splicing it now would put runs in the wrong places. This patch does not use it: runs are computed in the page from `lots`. The old `FENCE_DATA` / `lotFenceRuns` / `fenceFlush` code is still in the template, dead. The cemetery fence is still ink lines.
