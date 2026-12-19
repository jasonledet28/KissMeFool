# alien movable parts

alien parts: x 1105-1230, y 748-1133 (the sheet column also holds the bear from x 1253). Head and body are ONE fused drawing.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- alien_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py alien ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | none (cut from the foot at their shared line) | top and bottom lines |
| leg_left | body | mirror of leg_right | none (cut from the foot at their shared line) | top and bottom lines |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| hand_right | arm_right | cut from sheet | top (wrist: outline is open there) | fingers |
| hand_left | arm_left | mirror of hand_right | top (wrist: outline is open there) | fingers |
| arm_right | body | cut from sheet | top (shoulder: the two side lines do not meet) | bottom (wrist end) |
| arm_left | body | mirror of arm_right | top (shoulder: the two side lines do not meet) | bottom (wrist end) |
| head | body | cut from sheet | bottom (neck runs into the shirt) | head outline |
| body | - | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Head/neck and body are ONE fused drawing: cut at the collar line. The neck is open at the bottom, so the body draws OVER the head.

## Part notes
- head: fused with the body on the sheet; cut at the collar line

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
