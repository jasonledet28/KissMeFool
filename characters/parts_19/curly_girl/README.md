# curly_girl movable parts

curly girl parts: x 256-402, y 356-649

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- curly_girl_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py curly_girl ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | skirt | cut from sheet | none | all round |
| leg_left | skirt | mirror of leg_right | none | all round |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| skirt | body | cut from sheet | none | all round |
| hand_right | arm_right | cut from sheet | none | all round |
| hand_left | arm_left | mirror of hand_right | none | all round |
| arm_right | body | cut from sheet | none | all round |
| arm_left | body | mirror of arm_right | none | all round |
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | bottom (neck, between the two neck lines) | hair outline all round |

## Gaps, defects, judgement calls
- Left hand on the sheet is a broken scribble (3 loose strokes): right hand is the master, left is its mirror.
- Dress is two drawings (bodice + skirt): cut as body + skirt; the skirt top zigzag tucks 28 px under the bodice hem.

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
