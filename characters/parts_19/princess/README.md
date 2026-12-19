# princess movable parts

princess parts: x 1502-1638, y 345-645

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- princess_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py princess ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | none (cut from the foot at their shared line) | top and bottom lines |
| leg_left | body | mirror of leg_right | none (cut from the foot at their shared line) | top and bottom lines |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| hand_right | arm_right | mirror of hand_left | top (wrist: outline is open there) | fingers |
| hand_left | arm_left | cut from sheet | top (wrist: outline is open there) | fingers |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | top (hair parting is cut flat under the crown) | hair and face outlines |
| crown | head | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Crown and hair are one connected drawing: cut along the crown base line; the hair parting is flat under the crown.
- At rest the hair ends hang 19 px over the dress shoulders so the chin meets the neckline (as in the assembled drawing); the standard 10 px would leave a neck gap.

## Part notes
- head: rest: hair ends hang 19 px over the dress shoulders so the chin meets the neckline, as in the assembled drawing

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
