# agent_art_env: street objects from the owner's sheets, coloured

    python3 patch_art_env.py IN OUT          (IN = /tmp/map/publish/next/m37.html; also applies cleanly to m32 and m36)
    python3 /tmp/map/agent_chars/chars/build_chars.py OUT outdir /tmp/map/build_data_chars

- `out/m37_art_env.html` patched template, `out/park_index.html` the build, `base37/` the unpatched m37 build.
- `patch_art_env.py`: exact-string replacements, each anchor asserted to occur once; writes nothing if one fails; refuses a second run. Needs `js/` and `assets/`. `logs/patch.log` lists every line touched.
- `tools/`: `cut_furn.py`, `build_furn.py` (cut, tint, atlas), `build_signs.py`, `build_stones.py`, `build_guard.py`, `cutlib.py`, `palette.py`, `shoot.py`, `contact.py`, `perf.py`.
- `shots/`: `part1_lamps_boxes_hydrants_cones_bins.png` (final build), `before_after_furniture.png`, `before_after_signs_cemetery_park.png`, `cut_*_plain/coloured.png` (every cut before and after colour), `swatches.png`.

## Anchors touched (m37 line numbers)
1. 1324-1372 furniture 3D build loop: removed. `FT` (the old part lists) is left as dead data.
2. before `// ---- street and avenue signs ----`: new block `ART ENV` (FURN_ATLAS, FURN_H, FURN_CARDS).
3. `ENV_SIGN` line, `BB_CARDS` lines, `STONE_CARDS`, `MAUSO_CARDS` lines: data URIs only (same size, same alpha).
4. Trees: `TREE_TYPES[1].gcard=` before `const TREE_CARDS`; `'gcard'` added to the street card loop; `if(T.fence)` switched off; one condition in `updateTreeCards`.
5. `cemFencePanels`: three edits (buffer, panels, mesh); ink lines off. Colliders unchanged.
6. `bbCardMat` and the cemetery `cardMat`: one shader line each (camera from the view matrix).
7. Ground leaves: the mesh is added hidden (`LEAF_MESH`).
Not touched: facades, lots, characters, vehicles, graffiti, routes, placement, colliders, the signal lamp overlays (`SIG_LAMP_URI`).

## How the furniture was cut
Sheet 4627199a at its own pixels. Ink = more than 40 from paper. The shared ground line is kept only under each item's own foot. Enclosed areas are opaque paper; outside is transparent; rim pixels take the nearest ink colour (no halo). Bike wheels/frame and the barricade's open space are transparent. One lossless WebP atlas (1536 x 813), one instanced mesh per kind, all sharing one material; cards turn about the vertical (envCardMat).

## Colour
Flat colour multiplied over enclosed paper-white areas only, so grain and ink edges stay. No new lines. Lettering faces that are white in life stay white (NO PARKING, BIKE LANE, BUS STOP board, subway board, NEWS/FREE windows, backboards, YIELD centre).
Signals s01-s03: same size, lamp circles and the person/hand shapes untouched, so the lamp overlays still line up (checked in the game).

Swatches (`shots/swatches.png`): RUST #da9364 (game PAL.brown, signal red); BRICK #cc7d4e (PAL.brick); CREAM #f3d09a (PAL.cream); GOLD #dec36b (grass, signal yellow); YELLOW #f6d266 (tree sheet autumn crown); OLIVE #a5aa4d (planter green, signal green); SAGE #87a591 and DUSK #73877d (building sheet glass and doors); SLATE #697d69 (fence sheet slat fence); DEEP #4b5f5f (shop sheet trim); BARK #6f5d48, TAN #a8957a (game trunks); STONE #c6bfaf (shop sheet stone), used at half strength #e0dcd1 on gravestones.
Use: all posts and bases SLATE; signal housings DEEP; lamps YELLOW; hydrant RUST with GOLD cap; bins SLATE / SAGE / TAN / STONE; STOP and DO NOT ENTER RUST; YIELD border RUST; name blades OLIVE with the dark lettering; bus disc SAGE; USPS box DUSK; MAIL box OLIVE; NEWS GOLD; FREE BRICK; cone, barricade, vent RUST and white; rims and ball RUST.

## Tests on the final build (out/park_index.html, from m37)
- smoke.py 8 s: no page errors. test_lead.py: ALL PASS. check_quality_fixes.py: no page errors, camera-in-building 0 of 480; it prints a tooth gap of 0.021 against "about 0.005", the same on the unpatched build.
- Not run: test_interactions, check_more, check_kit, bird and rig checks.
- Perf was measured on the m36-based build (before the lamp height change and leaf hiding): draw calls start 625 to 496, junction 1161 to 1042, street 1688 to 1571, cemetery 410 to 307. Frame times on this shared software renderer were too noisy to compare (262 to 680 ms either way).
- Page: 17,339,487 to 17,643,228 bytes (+1.8%).
