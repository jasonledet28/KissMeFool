# dog movable parts

dog parts: x 1676-1830, y 359-640

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- dog_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py dog ; python3 /tmp/map/agent_parts2/tools/finish.py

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
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Bow tie is fused into the body outline and the ears into the head outline: not separable without cutting through lines, left in place.
- Left leg and foot are one fused drawing; the right pair (drawn separate) is the master.

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
