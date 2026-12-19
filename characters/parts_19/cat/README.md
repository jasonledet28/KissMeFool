# cat movable parts

cat parts: x 620-752, y 366-641

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- cat_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py cat ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | skirt | cut from sheet | none (cut from the foot at their shared line) | top and bottom lines |
| leg_left | skirt | mirror of leg_right | none (cut from the foot at their shared line) | top and bottom lines |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| skirt | body | cut from sheet | none | all round |
| hand_right | arm_right | cut from sheet | none | all round (wrist closed) |
| hand_left | arm_left | mirror of hand_right | none | all round (wrist closed) |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Dress is two drawings (bodice + skirt), as curly girl.
- Left ear outer line is faint on the sheet (kept as drawn).

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
