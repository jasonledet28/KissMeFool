# The 20 rigged birds in the game (on top of m25)

`patch_birds.py` puts the bird agent's 20 movable-parts rigs (`/tmp/map/agent_birds`) into m25. Nothing is drawn or stretched: every part is
the bird agent's PNG, moved and turned only, inside the angles of its pose test.

```
sh build.sh        # = the three steps below
python3 -I tools/build_birds.py /tmp/map/publish/next/m25.html      # 20 jsons + parts -> rig/birds_atlas.png (1024 x 512, 86 drawings), rig/birds_rigs.json, rig/rest_sheet.png
python3 patch_birds.py /tmp/map/publish/next/m25.html m25_birds.html
python3 /tmp/map/agent_chars/chars/build_chars.py $PWD/m25_birds.html $PWD/out /tmp/map/build_data_chars
sh run_tests.sh                                                     # the game's tests -> test_results/
python3 check_birds_game.py $PWD/out/park_index.html                # 17 checks on the birds
python3 capture_birds.py $PWD/out/park_index.html shots rest $PWD/out_m25/park_index.html
python3 capture_birds.py $PWD/out/park_index.html shots walk|peck|look|fly 0 3 7 12 ...
python3 perf_birds.py $PWD/out_m25/park_index.html $PWD/out/park_index.html
```

Built page: `out/park_index.html` (17.13 MB; the m25 build is 16.81 MB: +0.32 MB for the atlas and the 20 rigs). `out_m25/` is the plain m25 build, kept for comparison.

## What changed in the template (three exact replacements, each asserted)

1. The bird block (`bird_rig.js` with the atlas and the rigs) goes in before `animPigeon`.
2. `animPigeon`: the rig animates the bird; the old whole-card animation stays word for word and runs only until the atlas has loaded.
3. `updatePigeon`: `speed=0.7*birdPace(b,dt)`. A rigged bird now stops walking while it pecks or looks around (before, the peck happened while it slid along). This is the one change of behaviour. Spawn, scatter radius, flight speed and height, bounds and turn timer are untouched; the bird uses its own dice, so the game's `rnd()` sequence is the same as in m25.

The old `BIRD_ATLAS` sprites stay in the page as the fallback (the same pattern as the people).

## How a bird is built

- One bird = the same `THREE.Mesh` as before (`b.m`), with a `PaperRig` geometry: one draw call. All 20 share one atlas texture and one material.
- Size: each rig stands exactly as tall as today's sprite of that bird index (measured from `BIRD_ATLAS`, feet to top), feet on the ground line.
  The rig drawings are 92% to 105% of their sheet size for this. The bounding box is never smaller than the old 0.6 plane, so the occlusion fade treats birds as before.
- Colours: the parts' grey is mapped onto the game's ink and paper, as today's cells are.
- Facing: the card is mirrored to the travel direction as before. `faces` comes from the json: a drawing that looks left (flamingo, flower wing, fan crest,
  scarf, aviator) is mirrored the other way. In m25 these sprites walk backwards; now they look where they go. The turn is a quick flip through edge-on (0.16 s).
  A bird that has stopped to peck keeps its side until it walks again.

## Animations (`birdRigAnim`; every number is in `BIRD_TUNE` or beside its line)

| | birds with a head part (12) | head fused (8: 1, 3, 5, 8, 10, 11, 14, 16) |
|---|---|---|
| walk | legs lift in turn (9 px, the pose-test lift), one cycle per 0.16 + 0.4 x height units of ground; body bobs 1.2 px; head nods to 22% of its peck angle twice a cycle and sinks 1.5 px | same legs; the whole body bobs 2.2 px and rocks 1.6 degrees |
| peck (60% of stops, 1 to 3 pecks) | head tips by the json angle (10 to 20 degrees, signed), fast down, slower up | body tips 8 degrees about its base, legs stay upright (the pose test's own pose) |
| look around (40% of stops) | head lifts back up to 5 degrees and holds; often a double wing twitch (30% of the raise) | body leans back 2.5 degrees; wing twitch if it has wings |
| take-off, flight | wings beat 6.5 times a second between folded and the pose-test raise; both legs tuck up 9 px; head reaches forward 20% of its peck angle; the card's front lifts 0.1 rad | same wings where drawn |
| no wing drawn (1, 3, 14, 18) | the card itself beats: a 0.035-unit bob and a 0.14 rad rock at the same 6.5 a second, no squash | |
| landing | the body dips 3 px onto its legs and comes back (0.45 s), the wings give a small fading flutter | |

Tops and accessories are children of the head and ride it. Parts stop moving for a bird more than 60 units from the camera (it is about 5 px tall there).

Held back below the pose-test values, because a seam showed in the shots:
- flamingo (12): wing raise 50% (at full raise a hole opens by the tail), peck 45% = 9 degrees (past it the back of the neck steps out of the body line; a small tick is still there at 9).
- aviator (19): wing raise 70% (a notch by the tail at full raise).

Not done: blink. The library eyes are not placed on any bird and most birds' eyes are part of the head drawing; skipped as the task allows.

## Performance (swiftshader, 1000 x 700, all 20 birds walking in view; `test_results/perf.log`, three runs each)

| | m25 | this build |
|---|---|---|
| draw calls a frame | 522.5 | 522.5 (a bird was one mesh and still is) |
| triangles a frame | 302,643 | 302,815 (+0.06%) |
| `updatePigeon` for all 20, ms a frame | 0.92 / 0.97 / 1.18 | 1.14 / 1.14 / 1.20 (about +15%, +0.15 ms) |
| frame time, median of 150 | 15.1 / 16.1 / 19.1 ms | 16.9 / 17.3 / 16.9 ms (inside the run-to-run noise) |
| textures on the GPU | 220 | 202 (the 20 sprite textures are no longer uploaded; one atlas instead) |

## Tests on `out/park_index.html` (logs in `test_results/`)

- smoke: no page errors, 20 pigeons. test_lead: ALL PASS. check_more: ALL PASS (44). check_kit: ALL PASS (44). check_quality_fixes: camera 0 bad of 480, mice scale 0.36 (0.339 to 0.374 on an earlier run), tooth gap 0.021, no page errors.
- check_birds_game (this folder): ALL PASS, 17 checks: 20 rigged, one mesh and one material, height = sprite height within 2%, feet on the ground, head, body, wing and leg never past the pose-test values over 40 s of play with three scatters, every bird walked, pecked or looked, and flew, profile birds face their heading (0 wrong of about 4,800 samples), none left the map, no NaN, no page errors.
- test_interactions (`/tmp/map/build/interactions/tests/test_interactions.py`): stops with an exception at its line 67, `pieces[0].userData` (the map pieces are gone), before any check prints. The log is identical on the plain m25 build (`test_interactions_m25.log`). Nothing was changed for it.
- swiftshader: check_kit lost the WebGL context once (`getProgramInfoLog` null) and passed on the rerun. My own check lost it three times in a row while it rendered 1,200 frames in one call; it now steps 60 frames a call and passes. The birds keep their own texture loader rather than joining `RIG_TEX`, because check_more counts exactly three character atlases there.

## Shots (`shots/`)

- `rest_all.png`: all 20, today's sprite | rig in the game | the bird agent's pose image.
- `walk_*` (0, 1, 3, 5, 7, 9, 12, 18), `peck_*` (0, 1, 3, 4, 5, 7, 12, 17, 19), `look_*` (0, 5, 7, 12), `fly_*` (0, 1, 3, 5, 7, 12, 17, 18, 19: take-off frame by frame, flight, landing; the climb is capped at 0.45 units for the camera).
  Fused head: 1, 3, 5. No wing: 1, 3, 18. Two drawn legs: 12. Toucan: 7.
- Some walk, look and fly strips were captured one build earlier; the later changes (wing and peck caps of 12 and 19, the texture loader) do not touch what they show, except `fly_12`, `fly_19`, `peck_12`, which were retaken.
