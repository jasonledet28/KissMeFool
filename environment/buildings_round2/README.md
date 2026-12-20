# Buildings round 2 (school, church, firehouse, factory)

`python3 patch_buildings_round2.py IN OUT`, written against /tmp/map/publish/next/m38.html. Needs `assets/` and `src/` beside it.
Built game: `out/park_index.html`. Pictures: `shots/before_after_round2.jpg` (18 pairs), single frames in `shots/before`, `shots/after`.

## Anchors (each asserted once)
1. `// ---- brownstone parts system (lab) ----` : the round 2 atlas, manifest and code go in before it.
2. `  fcAssign(lots);\n` : `r2Assign(lots)` added after it.
3. The block from `// the P.S. 112 school: a gym wing at the west end` up to `// ---- lamp posts along both curbs of every block` (hash checked): replaced by src/r2_school_church.js.
4. `bsStart(lots);   // textured rowhouse fronts, once the sheet parts have loaded` : `r2Start(lots)` added after it.
5. `    if(L.kind!=='row')return null;` in the street-art agent's fence chooser: one condition added, so no yard fence crosses the firehouse or factory doors.

## Cut versus drawn
- Cut and collaged from his drawings only (tools/collage.py): all school walls, all church walls, the firehouse, the factory, the tall brownstone. Joins between repeated bays are softened over 6 px by mixing the two neighbours' own pixels. Where his pot plant or bin covered a wall edge, the same edge from higher up is copied down.
- Drawn: only the three church roofs, flat slate (the colour sampled from his mansard roof) with the game's ink strokes on their edges.
- Removed: the school's box windows and steps, the church's drum and dome and ink windows.

## Tests on out/park_index.html
smoke.py 8: pass. test_lead.py: ALL PASS. check_quality_fixes.py: pass, camera inside a building 0 of 480.
