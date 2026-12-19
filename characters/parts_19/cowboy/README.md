# cowboy movable parts

cowboy parts: x 948-1075, y 745-1134. Hat, head and poncho are ONE fused drawing.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- cowboy_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py cowboy ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | cut from sheet | none (cut from the foot at their shared line) | top and bottom lines |
| leg_left | body | mirror of leg_right | none (cut from the foot at their shared line) | top and bottom lines |
| foot_right | leg_right | cut from sheet | none | all round |
| foot_left | leg_left | mirror of foot_right | none | all round |
| hand_right | arm_right | mirror of hand_left | top (wrist) | fingers |
| hand_left | arm_left | cut from sheet | top (wrist) | fingers |
| arm_right | body | cut from sheet | top (shoulder: the two side lines do not meet) | bottom (wrist end) |
| arm_left | body | mirror of arm_right | top (shoulder: the two side lines do not meet) | bottom (wrist end) |
| head | body | cut from sheet | top (under the hat brim) and bottom (jaw runs into the bandana) | sides only |
| body | - | cut from sheet | none | all round |
| belt | body | cut from sheet | left and right strap ends | top and bottom lines, buckle |
| hat | head | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- Hat, head and poncho are ONE fused drawing: cut under the brim and above the bandana. Head is open top and bottom, so hat and body both draw OVER it.
- Right shoulder line of the poncho is too faint for 18 px: closed with a straight paper edge (no ink there). A 1 px break in the bandana top line is bridged.
- Both hands are rough and open at the wrist; the right one is in two loose pieces, so the left is the master. Arms are open at the shoulder.
- Belt is a separate part laid across the poncho hem (its strap ends are open).

## Part notes
- head: fused on the sheet; cut under the brim and above the bandana
- body: a 1 px break in the bandana top line is bridged for the fill; the right shoulder line is too faint on the sheet for 18 px (y 852-870) and is closed with a straight paper edge

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
