# Buildings art pass (agent_art_buildings)

Every building front in the game is now one of the owner's drawings, cut whole from his two sheets. The old per-pixel part composer and all procedural fronts (boxes, ink-line windows, bar awnings, 3D fire escapes and water towers) are gone.

## Files
- `patch_art_buildings.py` : `python3 patch_art_buildings.py IN OUT`. Written against /tmp/map/publish/next/m32.html. Needs `assets/` and `src/` beside it.
- `out/park_index.html` : the built game (m32 + this patch). `out_base/` is m32 unpatched, for comparison.
- `CATALOGUE.md`, `AUDIT.md` : the owner's material; the audit, the smear's cause, the gaps.
- `shots/before_after_streets.jpg` (22 views), `shots/before_after_smear.jpg` (12 close-ups); single frames in `shots/before`, `shots/after`.
- `assets/fc_atlas.webp` (2048 x 2048, 28 buildings), `assets/fc_man.json` (where each is, its wall top, its repeatable floor).
- `src/fc_block.js`, `src/dedup.js` : the new game code.
- `tools/cut_tiles.py` (sheet to cut-outs), `tools/build_atlas.py` (cut-outs to atlas), `tools/shots.py`, `tools/sheet.py`, `tools/perf.py`, `tools/scan.py`.
- `logs/` : smoke, test_lead, check_quality_fixes, scan.

## Anchors the patch touches (each asserted to occur exactly once)
1. Data line `const BS_ATLAS_B64='` (replaced; old line checked by hash)
2. Data line `const BS_MASK_B64='` (emptied; checked by hash)
3. Data line `let BS_MAN_JSON=` (replaced; checked by hash)
4. flatRun: `const L=addLot(x, z0+bw*(k+0.5), 0,1, nx,0, 0, true, bw, APT_D);` (adds `L.corner`)
5. End of bsAssign: `BS_STATS.signatures=sigs.size;\n}` (adds the no-repeat pass and the call to fcAssign)
6. The span from `let BS_ATLAS=null, BS_MASK=null, BS_MAN=BS_MAN_JSON, BS_TEX={};` to the end of bsStart (checked by hash; replaced by src/fc_block.js)
7. Lot pass: `const isTex=!!L.bs, hideFront=isBrown||isTex;`
8. Lot pass: `h:(L.bs&&BS_WALL_TOP[L.bs.crown.tid])||L.h,d:L.d,c:L.tint});`
9. Lot pass: `if(L.kind==='elev'&&L.wt){`
10. Lot pass: `if(L.kind==='shop'){` + its comment line
11. Lot pass: `if(L.kind==='elev'){` + its comment line
12. Lot pass: `for(let f=1;f<L.nst;f++){` + the next line (fire escape)

Nothing outside the building code is edited. No shared random draw is added or removed, so the town's layout is the same.

## How a front is built
One atlas texture, one mesh, one draw call for all 553 fronts (1,125 quads).
- **Rowhouse:** the whole drawing of the lot's crown tile, so each lot keeps the height it had. Where two neighbours would match, the second takes another drawing that is not lower (16 swaps).
- **Flat:** a brownstone drawing; its top floor (between two plain bands of wall) is repeated until the wall reaches the lot's height.
- **Elevator building:** the fire-escape flat or the water-tower apartment, middle floor repeated.
- **Shop:** a whole shop drawing in front; behind it a brownstone's upper floors and crown, placed so the wall top is exactly the lot's height. Setting `FC_SHOP_BACK=false` in the code gives shop lots a plain tall house instead.

## What is kept
Footprints, positions and collision of every building are unchanged. Side walls stay plain and none is lower than before. 115 avenue buildings have a side wall up to 1.6 units taller, because a wall can only end on a whole drawn floor. Cards are opaque cut-outs (`transparent:false, alphaTest:0.5`) and stand on the lot's ground height with the plinth below, as before.

## Numbers
- Page: 17,398,522 to 17,336,857 bytes (61,665 smaller). Template: 14,214,028 to 14,152,363.
- Draw calls in four street views (software renderer): 2916 to 2563, 1456 to 1303, 2267 to 2017, 1708 to 1500. Textures in memory about 360 fewer (790 to 428 in the first view). Triangles about 26,000 fewer.
- Frame time: not slower in any view, but the machine was shared and the numbers are noisy.

## Tests on out/park_index.html
- smoke.py 8 : pass, no page errors.
- test_lead.py : ALL PASS.
- check_quality_fixes.py : pass on the second run (camera inside a building 0 of 480). The first run timed out loading the page while the machine was busy. This script writes /tmp/map/qf_*.png, outside this folder.
- Not run: test_interactions.py, and nothing on a real phone or GPU.
