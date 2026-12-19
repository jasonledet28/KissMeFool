# girl_with_flower movable parts

girl with flower parts: x 601-743, y 753-1138. Head and dress top are ONE fused drawing on the sheet.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- girl_with_flower_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py girl_with_flower ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | skirt | cut from sheet | none (cut from the foot at their shared line) | top and bottom lines |
| leg_left | skirt | mirror of leg_right | none (cut from the foot at their shared line) | top and bottom lines |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| skirt | body | cut from sheet | none | all round |
| hand_right | arm_right | cut from sheet | top (wrist: outline is open there) | fingers |
| hand_left | arm_left | mirror of hand_right | top (wrist: outline is open there) | fingers |
| arm_right | body | cut from sheet | none | both ends (closed capsule) |
| arm_left | body | mirror of arm_right | none | both ends (closed capsule) |
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | none (the neck is closed by the collar line, which the head keeps as well) | hair, face, collar line |

## Gaps, defects, judgement calls
- Head and dress top are ONE fused drawing: cut along the collar line and the inner hair strands; both parts keep those shared lines. Head is kept exactly where drawn (no extra chin overlap).
- Dress is two drawings (top + skirt); skirt tucks 22 px under the top.

## Part notes
- body: shoulder corners are the inner hair strand lines (shared with the head)
- head: fused with the dress on the sheet; cut along the collar line and the inner hair strands, which both parts keep

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
