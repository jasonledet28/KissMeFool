# robot movable parts

robot parts: x 1128-1275, y 347-648. Antenna, head, neck and body are ONE connected drawing.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- robot_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py robot ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | none | all round |
| leg_left | body | mirror of leg_right | none | all round |
| foot_right | leg_right | cut from sheet | top (gap in the top line where the leg enters) | sole and sides |
| foot_left | leg_left | mirror of foot_right | top (gap in the top line where the leg enters) | sole and sides |
| hand_right | arm_right | cut from sheet | bottom (claw gap) | none: the claw is a single C-shaped line, there is no inside to fill |
| hand_left | arm_left | mirror of hand_right | bottom (claw gap) | none: the claw is a single C-shaped line, there is no inside to fill |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| head | body | cut from sheet | bottom (two neck lines, no bottom line) | head box |
| body | - | cut from sheet | none | all round |
| antenna | head | cut from sheet | bottom (base sits on the head top line) | ball |

## Gaps, defects, judgement calls
- Antenna, head, neck and body are ONE connected drawing: cut at the head top line and through the faint gap in the neck. Neck stubs stay on the head and tuck behind the body.
- Claw hands are single C-shaped lines: nothing to fill, line only.

## Part notes
- head: neck stubs belong to the head; at rest the head is 5 px lower than drawn so the neck goes behind the body top line

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
