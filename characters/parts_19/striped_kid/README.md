# striped_kid movable parts

striped kid parts: x 790-931, y 359-641

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- striped_kid_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py striped_kid ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | top (outer side line starts 20 px lower than the inner one; no top line) | bottom line |
| leg_left | body | mirror of leg_right | top (outer side line starts 20 px lower than the inner one; no top line) | bottom line |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| hand_right | arm_right | cut from sheet | none | all round (wrist closed) |
| hand_left | arm_left | mirror of hand_right | none | all round (wrist closed) |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Legs have no top line and the outer side line starts 20 px below the inner one: the paper fill there ends in a soft edge with no ink line.
- Four small bracket marks "( )" at x 820-841 and 880-901, y 543-564 (between hands and legs) are NOT cut: unclear what they are (pockets? hips?). Owner to say.

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
