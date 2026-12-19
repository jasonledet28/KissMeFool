# duck movable parts

duck parts: x 63-198, y 762-1132

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- duck_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py duck ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | none | all round |
| leg_left | body | mirror of leg_right | none | all round |
| foot_right | leg_right | mirror of foot_left | top right (gap where the leg enters) | toe end and sole |
| foot_left | leg_left | cut from sheet | top right (gap where the leg enters) | toe end and sole |
| hand_right | arm_right | mirror of hand_left | none | all round (wrist closed) |
| hand_left | arm_left | cut from sheet | none | all round (wrist closed) |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| body | - | cut from sheet | top (two neck lines, no top line) | belly |
| head | body | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Head + neck + chest bell is one closed drawing; the body is a pear with an open neck. How far the bell sits over the body is not shown anywhere on the sheet: 34 px is my judgement.
- Legs: upper and lower leg are one drawing (knee line at y 1077), not split.
- Feet are open where the leg enters.

## Part notes
- leg_right: upper and lower leg are one drawing with a knee line at about y 1077; not split
- head: head, neck and chest bell are one closed drawing. Rest overlap over the body neck is 34 px: a judgement (the bell is wider than the body neck), adjust if it reads wrong

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
