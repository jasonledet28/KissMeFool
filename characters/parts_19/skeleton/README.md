# skeleton movable parts

skeleton parts: x 775-918, y 747-1132

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- skeleton_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py skeleton ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_upper_right | pelvis | cut from sheet | none | all round |
| leg_upper_left | pelvis | mirror of leg_upper_right | none | all round |
| leg_lower_right | leg_upper_right | cut from sheet | none | all round |
| leg_lower_left | leg_upper_left | mirror of leg_lower_right | none | all round |
| foot_right | leg_lower_right | cut from sheet | none | all round |
| foot_left | leg_lower_left | mirror of foot_right | none | all round |
| pelvis | body | cut from sheet | none | all round |
| body | - | cut from sheet | none | all round |
| hand_right | arm_right | cut from sheet | top (wrist: outline is open there) | fingers |
| hand_left | arm_left | mirror of hand_right | top (wrist: outline is open there) | fingers |
| arm_right | body | cut from sheet | none | both ends (one bone) |
| arm_left | body | mirror of arm_right | none | both ends (one bone) |
| head | body | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Ribcage has no closed outline at the top and bottom: fill is closed straight between the shoulder tips and between the lowest ribs.
- Legs are two bones each (leg_upper, leg_lower) + foot. Arms are one bone each, drawn over the ribcage.
- Pelvis holes are filled with paper (they are closed rings).

## Part notes
- body: ribcage

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
