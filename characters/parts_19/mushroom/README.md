# mushroom movable parts

mushroom parts: x 1415-1536, y 761-1115. Cap and stem are ONE fused drawing.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- mushroom_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py mushroom ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | none | all round |
| leg_left | body | mirror of leg_right | none | all round |
| foot_right | leg_right | cut from sheet | top (gap where the leg enters) | sole and sides |
| foot_left | leg_left | mirror of foot_right | top (gap where the leg enters) | sole and sides |
| hand_right | arm_right | cut from sheet | top (wrist: outline is open there) | fingers |
| hand_left | arm_left | mirror of hand_right | top (wrist: outline is open there) | fingers |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| body | - | cut from sheet | top (stem goes up under the cap) | bottom and sides |
| head | body | cut from sheet | none | all round (cap) |

## Gaps, defects, judgement calls
- Cap and stem are ONE fused drawing: cut under the cap line; stem top is open and goes under the cap.
- Feet have a gap in the top line where the leg enters (filled, soft edge).

## Part notes
- head: the cap; fused with the stem on the sheet, cut under the cap line

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
