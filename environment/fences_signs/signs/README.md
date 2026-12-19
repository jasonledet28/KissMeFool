# Street sign cut-outs from the owner's sign sheet (task #26)

Source sheet: `/mnt/user-data/uploads/cdfdc669-image.png` (2594x902, 11 signs in one row). Found by looking through all uploads.

Method: native-pixel crop, no resize, aspect kept, colours kept (edges defringed). Alpha = differs from the sheet paper (253,249,241) by more than 12; specks under 6 px removed; pale paper stains (darkest pixel lighter than 170, not touching a sign) removed. The sheet draws one shared ground line under all signs; each cut keeps only the part under its own foot (the foot's bottom outline). Enclosed areas (sign faces, poles, lenses, foot interiors) are opaque in the sheet's paper colour; the open space under the mast arm and between glow rays is transparent. Glow rays are kept as drawn (each ray assigned to the sign it radiates from).

Files: `signs/signNN_<name>.png`, `signNN_<name>_uri.txt`, `signs/signs_manifest.json`, `signs/check_sheet_signs.png` (sheet crop left, cut over blue right), extra `signs/sign09b_street_name_blades_BLANK_text_erased.png` (+ `_uri.txt`) and `signs/sign09_board_interiors.json`. Scripts: `tools/cut_signs.py`, `tools/check_signs.py`.

| # | file | sheet box x0,y0-x1,y1 | PNG px | aspect w/h | foot x-range in PNG | what it is | proposed placement |
|---|---|---|---|---|---|---|---|
| 01 | `sign01_traffic_signal_post.png` | 24,171-216,705 | 193x535 | 0.361 | 45-151 | traffic signal, two-lens housing on a post with foot (glow rays drawn) | Street corners at the avenue/street crossings (7th Ave, 8th Ave and Prospect Park West at Carroll, Garfield, Montgomery, 1st, 2nd); near the crosswalks. |
| 02 | `sign02_traffic_signal_mast_arm.png` | 221,193-534,705 | 314x513 | 0.612 | 212-312 | traffic signal on a curved mast arm, tall pole with foot | Avenue crossings where a signal hangs over the road (8th Ave and Prospect Park West at the wider roadways). Pole on the kerb, arm reaches over the carriageway. |
| 03 | `sign03_pedestrian_signal.png` | 557,188-748,705 | 192x518 | 0.371 | 1-104 | pedestrian signal: walking-figure head over raised-hand head, on a post with foot | Beside each crosswalk next to the corner signals (pair with sign 1 or 2). |
| 04 | `sign04_stop.png` | 758,226-937,705 | 180x480 | 0.375 | 40-142 | STOP, octagon on a post (rays drawn) | Corners where side streets meet avenues; stop-controlled street ends. |
| 05 | `sign05_yield.png` | 957,291-1139,705 | 183x415 | 0.441 | 42-144 | YIELD, down triangle on a post | Entrances to Prospect Park West / park paths and any unsignalled merge. |
| 06 | `sign06_one_way.png` | 1152,319-1362,705 | 211x387 | 0.545 | 56-158 | ONE WAY, rectangle with arrow on a post (sheet text garbled, see gap) | Side streets that carry one-way traffic; at the corner facing oncoming traffic. |
| 07 | `sign07_do_not_enter.png` | 1393,260-1566,705 | 174x446 | 0.39 | 36-139 | DO NOT ENTER, rectangle on a post | At the exit end of one-way streets. |
| 08 | `sign08_no_parking.png` | 1602,259-1767,705 | 166x447 | 0.371 | 34-134 | NO PARKING (circled P with slash), rectangle on a post | Along kerbs near hydrants, corners and the park gate. |
| 09 | `sign09_street_name_blades.png` | 1801,171-2068,705 | 268x535 | 0.501 | 58-166 | street name blades: two boards on one post (BEDFORD AV and N 7 ST on the sheet; names are style only) | Every street corner; use the BLANK variant 9b and draw the Park Slope names (Carroll St, Garfield Pl, Montgomery Pl, 1st St, 2nd St, 7th Ave, 8th Ave, Prospect Park W) onto the boards. The existing street-name boards in the game are the streets agent's area. |
| 10 | `sign10_bike_lane.png` | 2092,289-2256,705 | 165x417 | 0.396 | 33-131 | BIKE LANE, rectangle with bicycle icon on a post | Beside the marked bike lanes on the avenues. |
| 11 | `sign11_bus_stop.png` | 2299,197-2447,705 | 149x509 | 0.293 | 29-127 | BUS STOP, round bus icon over a BUS STOP board on a post | At the avenue bus stops on 7th and 8th Ave. |

## Notes and gaps

- The sheet's signs are all drawn at one common scale (feet are the same width, about 100 px), so keep one world scale for all signs; the pole base is the anchor (bottom of the PNG = ground).
- GAP, ONE WAY (sign 6): the sheet itself draws the lettering garbled (reads roughly `CNE  AY`, with strike-through marks). It is cut exactly as drawn and NOT corrected. If the game needs readable ONE WAY text, the owner must supply a corrected drawing.
- Street name blades (sign 9): the sheet reads BEDFORD AV / N 7 ST. Per the owner these names are style only; Park Slope names must go on. `sign09b_..._BLANK_text_erased.png` is the same cut with the two boards' lettering painted out in paper colour (nothing else changed), so names can be drawn on. Board interiors measured in `sign09_board_interiors.json` (the two boards are the first two entries; centre/size/angle are cv2.minAreaRect values in PNG pixels, the upper board tilts about 13.5 degrees up to the right, the lower about 3-4 degrees the other way). The lettering style to copy is the sheet's own condensed sans capitals; no font was invented.
- DO NOT ENTER (sign 7): the white bar in the sheet has a smudged highlight; kept as drawn.
- Sign 3 (pedestrian signal) has a faint pale smudge attached to its left head outline that could not be separated from the outline; left as drawn.
- Sign 4 vs sign 3 glow: one short glow dash sits between the pedestrian signal and the STOP sign; it was assigned to the pedestrian signal (it matches the radius of that signal's other rays). Visible on the check sheet; swap if the owner reads it differently.
- Placement is a proposal from the game's streets and the brief's sign list (traffic signals, pedestrian signal, STOP, YIELD, ONE WAY, DO NOT ENTER, NO PARKING, street name signs, BIKE LANE, BUS STOP); it is not checked against street photos. The street agent owns existing street furniture and sign placement.
- Not verified: how these look in the game. Only the check sheet was looked at.
