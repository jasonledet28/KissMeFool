import json
D='/tmp/map/agent_fences_signs'
S=0.64/189   # world units per sheet pixel, same as the cemetery fence (CEM_S) so every fence keeps one common scale
fm=json.load(open(D+'/fences/fences_manifest.json'))
FX={
1:("iron spear-picket fence, ball-finial posts","Brownstone/row-house front areaway, brown facades. ALREADY IN GAME as type 1 (bevel texture); also the cemetery fence.","existing rule (placement.py)"),
2:("scrollwork wrought-iron panel fence","Showpiece frontage only: the Montgomery Place mansions block (the street the game already uses for the 21 Montgomery Pl rowhouse) and any large corner house. Not for ordinary rowhouse lots.","proposal, general Park Slope knowledge"),
3:("stone balustrade between ball-topped piers","Church forecourt (Congregation Beth Elohim, Garfield Pl at 8th Ave: limestone Classical Revival) and, if the park agent agrees, the plaza at the Arch (74,-114). Also a stair/terrace edge.","proposal"),
4:("spear-picket fence with arched gate","Row-house front where the fence meets the stoop gate. Existing rule holds gate pieces (types 4 and 9) out of the game; use only if the lead wants a visible gate at a mission character's door.","existing rule holds it; proposal"),
5:("brick piers with low brick wall and iron rail","Brick-facade rowhouses and flats. ALREADY IN GAME as type 5 (bevel texture).","existing rule (placement.py)"),
6:("hoop-top (bow-top) picket fence, ball posts","Alternate for brown/brick rowhouse areaways so every block is not the same fence (the hoop top is common on Park Slope areaways). Suggest ~1 in 4 lots.","proposal, general Park Slope knowledge"),
7:("diamond-lattice iron fence, spear-tip posts","School yard (P.S. 112 lot) and playground edges in Prospect Park; the basketball-court area if one is placed.","proposal"),
8:("stone planter wall with shrubs","Avenue apartment forecourts (the 'elev' lots on 7th, 8th Ave and Prospect Park West) and shop corners as a street-edge planter. Opaque.","proposal"),
9:("iron fence with arched, ornamental gate and ball posts","Church or mansion entrance (Beth Elohim main door, Montgomery Place mansion gate). One-off gate piece, held out of the game by the existing rule.","proposal"),
10:("X-panel iron rail, ball posts","Park/playground and ball-field edges, and the school frontage as an alternative to 7.","proposal"),
11:("cream wood picket fence","Community garden, small frame houses and back-lane gardens; good for a mission character's garden. Opaque.","proposal"),
12:("green horizontal-slat panel fence","Playground service yards, bin enclosures, construction hoarding and vacant lots. Opaque.","proposal"),
13:("iron hoop-top fence with climbing ivy","A few planted rowhouse areaways and the community garden gate side; use sparingly (it is the most decorative).","proposal"),
14:("sandstone wall with piers","Cream-facade older flats. Already computed by placement.py as type 14 but HELD out of the game (no matching reference). Releasing it needs the owner's OK.","existing rule holds it"),
15:("iron spear fence in front of a clipped hedge","Prospect Park West frontage and park-side building lawns, i.e. places that need a screened edge rather than a see-through one. Opaque green behind pickets.","proposal"),
}
L=["# Fence cut-outs from the owner's fence sheet (task #27)","",
"Source sheet: `/mnt/user-data/uploads/db409a47-image.png` (2530x858, 15 fences in 3 rows of 5; numbered here left to right, top to bottom, the same numbering as `/tmp/map/build/fences` cell01..cell15, where type 1 = cemetery, type 5 = lot).",
"","Method (same as fence_arrow): crop at native sheet pixels, no resize, aspect kept, colours kept. Alpha = pixel differs from the sheet paper (252,248,245) by more than 18 in any channel, specks under 10 px removed. Stone, brick, wood, planter and hedge fences have their enclosed light fills made opaque (they are part of the drawing); open iron fences keep see-through gaps (only 1-3 px specks and ball-finial highlights up to 48 px in the top 30% were closed). Edge pixels take the nearest inner ink/fill colour so there is no pale paper halo. The thick ground line under each fence is kept.",
"","Files: `fences/fenceNN_<name>.png` (RGBA), `fences/fenceNN_<name>_uri.txt` (data URI), `fences/fences_manifest.json`, `fences/check_sheet_fences.png` (each sheet crop on the left, the cut over blue on the right). Script: `tools/cut_fences.py`, check: `tools/check_fences.py`.",
"",f"Suggested world scale: {S:.5f} units per sheet pixel (= CEM_S 0.64/189, the cemetery fence scale) so all fences share one scale; the table gives the resulting width x height in units (1 unit = 1.4 m).",
"","| # | file | sheet box x0,y0-x1,y1 | PNG px | aspect w/h | world units (w x h) | what it is | proposed placement | basis |","|---|---|---|---|---|---|---|---|---|"]
for m in fm:
    n=m['n']; b=m['sheet_box']; w,h=m['w'],m['h']
    what,place,basis=FX[n]
    L.append(f"| {n:02d} | `{m['name']}.png` | {b[0]},{b[1]}-{b[2]},{b[3]} | {w}x{h} | {m['aspect']} | {w*S:.2f} x {h*S:.2f} | {what} | {place} | {basis} |")
L+=["","## Notes and gaps","",
"- The sheet has no printed labels or names. Names above are descriptive only.",
"- The park-edge arrow-top fence (`/tmp/map/fence_arrow`) and the chain-link fence (`/tmp/map/fence_chain`) are NOT on this 15-fence sheet; they come from the owner's separate drawings. So all 15 sheet fences are cut here, including 1 and 5 which already exist in the game as bevel/depth textures (`/tmp/map/build/fences/depth/cellNN_bevel.png`); these new files are the flat cut-outs, not the bevel versions.",
"- Placement proposals come from general knowledge of Park Slope (iron areaway fences on brownstones, ironwork on the Montgomery Place mansions, Beth Elohim's limestone church, P.S. 112) and the game's own lot kinds. They are NOT checked against Street View or photos in this task (no browser use), so treat them as proposals for the owner to approve. Nothing was invented in the art; only the placement column is a proposal.",
"- Existing rule in `/tmp/map/build/fences/placement.py`: brown facade = type 1, brick = type 5, cream = type 14 (held), gates 4 and 9 held. The proposals above keep that rule and only add where the other types could go.",
"- Fences 7 and 13 are drawn as open work: their see-through gaps are transparent. Fences 3, 8, 11, 12, 14 and 15 are opaque panels. Fence 5 is opaque at the brick piers and low wall, see-through between the pickets.",
"- Some iron fences are thin-lined; the edge defringe darkens the 1-px anti-aliased edge slightly compared with the raw sheet (alpha silhouette is the same as the threshold mask). Colours inside solid areas are the sheet's own pixels (96% identical on the solid fences; about 66-73% on thin iron because most of their pixels are edge pixels).",
"- Not verified: how these look in the game. Only the check sheet was looked at."]
open(D+'/fences/README.md','w').write('\n'.join(L)+'\n')

sm=json.load(open(D+'/signs/signs_manifest.json'))
SX={
1:("traffic signal, two-lens housing on a post with foot (glow rays drawn)","Street corners at the avenue/street crossings (7th Ave, 8th Ave and Prospect Park West at Carroll, Garfield, Montgomery, 1st, 2nd); near the crosswalks."),
2:("traffic signal on a curved mast arm, tall pole with foot","Avenue crossings where a signal hangs over the road (8th Ave and Prospect Park West at the wider roadways). Pole on the kerb, arm reaches over the carriageway."),
3:("pedestrian signal: walking-figure head over raised-hand head, on a post with foot","Beside each crosswalk next to the corner signals (pair with sign 1 or 2)."),
4:("STOP, octagon on a post (rays drawn)","Corners where side streets meet avenues; stop-controlled street ends."),
5:("YIELD, down triangle on a post","Entrances to Prospect Park West / park paths and any unsignalled merge."),
6:("ONE WAY, rectangle with arrow on a post (sheet text garbled, see gap)","Side streets that carry one-way traffic; at the corner facing oncoming traffic."),
7:("DO NOT ENTER, rectangle on a post","At the exit end of one-way streets."),
8:("NO PARKING (circled P with slash), rectangle on a post","Along kerbs near hydrants, corners and the park gate."),
9:("street name blades: two boards on one post (BEDFORD AV and N 7 ST on the sheet; names are style only)","Every street corner; use the BLANK variant 9b and draw the Park Slope names (Carroll St, Garfield Pl, Montgomery Pl, 1st St, 2nd St, 7th Ave, 8th Ave, Prospect Park W) onto the boards. The existing street-name boards in the game are the streets agent's area."),
10:("BIKE LANE, rectangle with bicycle icon on a post","Beside the marked bike lanes on the avenues."),
11:("BUS STOP, round bus icon over a BUS STOP board on a post","At the avenue bus stops on 7th and 8th Ave."),
}
L=["# Street sign cut-outs from the owner's sign sheet (task #26)","",
"Source sheet: `/mnt/user-data/uploads/cdfdc669-image.png` (2594x902, 11 signs in one row). Found by looking through all uploads.","",
"Method: native-pixel crop, no resize, aspect kept, colours kept (edges defringed). Alpha = differs from the sheet paper (253,249,241) by more than 12; specks under 6 px removed; pale paper stains (darkest pixel lighter than 170, not touching a sign) removed. The sheet draws one shared ground line under all signs; each cut keeps only the part under its own foot (the foot's bottom outline). Enclosed areas (sign faces, poles, lenses, foot interiors) are opaque in the sheet's paper colour; the open space under the mast arm and between glow rays is transparent. Glow rays are kept as drawn (each ray assigned to the sign it radiates from).","",
"Files: `signs/signNN_<name>.png`, `signNN_<name>_uri.txt`, `signs/signs_manifest.json`, `signs/check_sheet_signs.png` (sheet crop left, cut over blue right), extra `signs/sign09b_street_name_blades_BLANK_text_erased.png` (+ `_uri.txt`) and `signs/sign09_board_interiors.json`. Scripts: `tools/cut_signs.py`, `tools/check_signs.py`.","",
"| # | file | sheet box x0,y0-x1,y1 | PNG px | aspect w/h | foot x-range in PNG | what it is | proposed placement |","|---|---|---|---|---|---|---|---|"]
for m in sm:
    n=m['n']; b=m['sheet_box']; what,place=SX[n]
    L.append(f"| {n:02d} | `{m['name']}.png` | {b[0]},{b[1]}-{b[2]},{b[3]} | {m['w']}x{m['h']} | {m['aspect']} | {m['foot_x_in_png'][0]}-{m['foot_x_in_png'][1]} | {what} | {place} |")
L+=["","## Notes and gaps","",
"- The sheet's signs are all drawn at one common scale (feet are the same width, about 100 px), so keep one world scale for all signs; the pole base is the anchor (bottom of the PNG = ground).",
"- GAP, ONE WAY (sign 6): the sheet itself draws the lettering garbled (reads roughly `CNE  AY`, with strike-through marks). It is cut exactly as drawn and NOT corrected. If the game needs readable ONE WAY text, the owner must supply a corrected drawing.",
"- Street name blades (sign 9): the sheet reads BEDFORD AV / N 7 ST. Per the owner these names are style only; Park Slope names must go on. `sign09b_..._BLANK_text_erased.png` is the same cut with the two boards' lettering painted out in paper colour (nothing else changed), so names can be drawn on. Board interiors measured in `sign09_board_interiors.json` (the two boards are the first two entries; centre/size/angle are cv2.minAreaRect values in PNG pixels, the upper board tilts about 13.5 degrees up to the right, the lower about 3-4 degrees the other way). The lettering style to copy is the sheet's own condensed sans capitals; no font was invented.",
"- DO NOT ENTER (sign 7): the white bar in the sheet has a smudged highlight; kept as drawn.",
"- Sign 3 (pedestrian signal) has a faint pale smudge attached to its left head outline that could not be separated from the outline; left as drawn.",
"- Sign 4 vs sign 3 glow: one short glow dash sits between the pedestrian signal and the STOP sign; it was assigned to the pedestrian signal (it matches the radius of that signal's other rays). Visible on the check sheet; swap if the owner reads it differently.",
"- Placement is a proposal from the game's streets and the brief's sign list (traffic signals, pedestrian signal, STOP, YIELD, ONE WAY, DO NOT ENTER, NO PARKING, street name signs, BIKE LANE, BUS STOP); it is not checked against street photos. The street agent owns existing street furniture and sign placement.",
"- Not verified: how these look in the game. Only the check sheet was looked at."]
open(D+'/signs/README.md','w').write('\n'.join(L)+'\n')
# add what/placement to json manifest
for m in sm: m['what'],m['proposed_placement']=SX[m['n']]
json.dump(sm,open(D+'/signs/signs_manifest.json','w'),indent=1)
