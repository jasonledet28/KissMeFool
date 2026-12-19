# ghost movable parts

ghost: ONE PIECE. body is cut from the assembled drawing in the top row (x 976-1073, y 88-282). The parts row (x 976-1069, y 368-611) only holds three open fragments, kept as spares.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.
ONE-PIECE CHARACTER.
## Files
- ghost_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py ghost ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| body | - | cut from sheet | none | all round, except a 10 px break in the hem at the lower left, bridged with a straight paper edge |
| frag_dome (spare) | - | cut from sheet | bottom | dome |
| frag_wave (spare) | - | cut from sheet | a single wavy line, nothing to fill | none |
| frag_skirt (spare) | - | cut from sheet | top (closed straight between the two side line tops); the hem also has a 10 px break at the lower left, bridged the same way | hem |

## Gaps, defects, judgement calls
- ONE-PIECE character: no limbs. body is the whole ghost cut from the assembled drawing in the top row. A 10 px break in its hem (lower left) is bridged with a straight paper edge.
- The parts row only has three open fragments (dome, wavy line, skirt) whose widths do not match each other, so they cannot be reassembled: kept as spares (frag_*), not in the rig.

## Part notes
- body: whole ghost, from the assembled drawing

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
