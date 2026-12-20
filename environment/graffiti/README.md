# Graffiti round town (agent_graffiti)

Two things, both made only from the owner's own pixels (scaled, a little tilted, some mirrored; nothing redrawn or recoloured):

1. **Four more whole wall paintings** (paintings 2 to 5), each on its own blank side wall. Painting 1 is untouched.
2. **27 scattered pieces** cut from the owner's sticker sheet, on blank side walls, party walls beside driveways and street furniture.

Template patched: `/tmp/map/publish/next/m37.html` (m32 + the new building fronts). All walls were re-probed on that build.

## Use
- `python3 patch_graffiti_town.py IN OUT` : everything. `--paintings-only` leaves the scatter out.
- `out/park_index.html` : built game with paintings and scatter. `out_paintings/park_index.html` : paintings only.
- `make.sh` rebuilds both from `work/placements_raw.json` + `work/paintings.json`.

The patch inserts one block before `// ---- Green-Wood Cemetery, south of 2nd Street.` (asserted once) and asserts the first painting is present.

## The four paintings (see shots/paintings_sheet.jpg, shots/W*_front|side|close.png)
| # | Wall | Why | Size (units) |
|---|------|-----|------|
| 2 (sun, train) | north-west: side wall of the 7th Ave corner shop building facing Garfield Pl (x -170.2 to -159.6, z -51.65), brick | big brick wall on the avenue; the train sits on the ground line | 10.28 x 7.39 |
| 3 (two ghosts, boombox) | south-east: end wall of the last Prospect Park West rowhouse, facing 3rd St (x 78 to 88.7, z 135.05), brick | clean wall, no tree or lamp in front | 9.19 x 6.63 |
| 4 (skate ghost) | east: end wall of the PPW rowhouse on the south side of Montgomery Pl (x 78 to 88.7, z 5.2), on the street that leads to the basketball court | nearest big blank wall to the court; the court itself has no wall | 9.55 x 6.89 |
| 5 (purple, opaque) | centre: side wall of the 8th Ave flats facing 1st St (x -72.75 to -62.05, z 51.65), cream | covers the face inside the wall's ink outline; cream wall shows above it | 10.32 x 7.55 |

Bottom edges follow the ground line: the two bottom corners are set to the ground at each end (the streets slope 2 to 3.5%), sides stay upright. That is a very slight slant of the bottom edge, not a redraw.
Alternatives, all probed blank: for 2, the same building type at 7th Ave and Montgomery Pl (z -4.9) or 3rd St (z 135.35); for 3, the PPW end walls at 2nd St (z 88.3 or 98.7); for 4, the wall across Montgomery Pl (z -5.2); for 5, the 8th Ave flats at Garfield Pl (z -41.85) or Montgomery Pl (z 4.9).

## The scatter
- `cut_pieces.py` : sticker sheet -> `pieces/*.png` (28 pieces, rays and loose drips kept with their piece), `pieces/contact_cream.png`, `pieces/contact_brick.png`. Colour under transparent pixels is bled from the nearest solid pixel (no halo).
- `build_atlas.py` : `atlas.webp` (2048 x 952, 296,612 bytes), `atlas.json`.
- `gen_placements.py` : seeded choice (seed 20261220), every quad checked by raycast against the built game (on its wall plane, inside the wall, above the ground, nothing in front within 2 units). The result is embedded as fixed data, so it is the same on every load.
- `placements.json` : number, piece, surface, position, size, tilt, mirror, why.
- `shots/01..27.png`, `shots/contact_1..3.jpg` (scatter), `shots/contact_4..5.jpg` and `paintings_sheet.jpg` (paintings), `shots/map.png`.
- 2 large (sun, BK), 5 medium, 15 small at hand height, 5 tiny on street furniture. 22 of the 28 pieces are used; BK and the tag are never mirrored.

## Numbers
- Page: 17,339,487 -> 18,627,018 bytes (+1,287,531): paintings 890,738 (four WebP as supplied), scatter 396,793 (atlas).
- Draw calls +2 or +3 per view (one mesh for all pieces, one plane per visible painting). See `work/perf.txt`; frame times there are from a shared software renderer and are noise.

## Tests (final builds)
- `smoke.py 8` : pass, no page errors, on `out` and `out_paintings`.
- `test_lead.py` : ALL PASS on both.
- Not run: test_interactions, check_quality_fixes, any real phone or GPU.

## Known weak points
- Paintings 3 and 4 are low resolution: fine from the street, soft from one or two steps away.
- Paintings 2 to 4 are keyed: areas the owner painted in the wall's orange (hearts, caps) show the real wall colour. That is why they are on brick walls.
- When a building fades because it is between the camera and the scribble, graffiti on it does not fade with it (same as painting 1).
- Nothing at the basketball court (no wall or fence base there), nothing on the park-side back walls (behind fenced yards), nothing on the school, church or cemetery.
- Trees and lamp posts stand in front of the 7th and 8th Ave walls (paintings 2 and 5).
