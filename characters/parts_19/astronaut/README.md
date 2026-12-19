# astronaut movable parts

astronaut parts: x 230-396, y 745-1137. The top drawing (y 745-916) is an ASSEMBLED helmet + torso + arms + hands in one piece.

Sheet: /tmp/map/rig/sheet_original.png. Nothing is redrawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines and a soft edge on open ends.

## Files
- astronaut_parts.json (same format as the rabbit pilot, plus kind, open_end, closed_end, defects)
- parts/*.png
- check_sheet.png: original crop | parts at sheet positions | ink no part covers (red); parts separate with pivots
- pose.png: assembled rest pose at 6x (pose_1x.png at 1x)
- regenerate: python3 /tmp/map/agent_parts2/tools/chars.py astronaut ; python3 /tmp/map/agent_parts2/tools/finish.py

## Parts (draw order, back to front)
| part | parent | master / mirror | open end | closed end |
|---|---|---|---|---|
| leg_right | body | mirror of leg_left | none (cut from the foot at their shared line) | top and bottom lines |
| leg_left | body | cut from sheet | none (cut from the foot at their shared line) | top and bottom lines |
| foot_right | leg_right | mirror of foot_left | none | all round |
| foot_left | leg_left | cut from sheet | none | all round |
| hand_right | arm_right | mirror of hand_left | top (wrist: outline is open there) | fingers |
| hand_left | arm_left | cut from sheet | top (wrist: outline is open there) | fingers |
| arm_right | body | mirror of arm_left | none | both ends (closed capsule) |
| arm_left | body | cut from sheet | none | both ends (closed capsule) |
| body | - | cut from sheet | none | all round |
| head | body | cut from sheet | none | all round |
| body_alt_fused (spare) | - | cut from sheet | none | all round |

## Gaps, defects, judgement calls
- The sheet draws helmet + torso + arms + hands ASSEMBLED as one piece. Helmet is cut from it above the collar ring. The torso there cannot be separated from its arms (kept as spare body_alt_fused).
- body is the separate torso box from the parts row: its chest panel is a rougher, smudged redraw (dots and marks differ from the assembled one). Owner may want to redraw or pick.
- Legs: upper/lower leg are one drawing with a knee notch, not split. Boots split off at their top line.

## Part notes
- leg_left: upper and lower leg are one drawing with a knee notch; not split
- body: the separate torso box on the parts row; its chest panel is a rougher redraw than the one on the assembled drawing
- head: helmet, cut from the assembled upper body just above the collar ring
- body_alt_fused: the clean torso, but drawn with both arms and hands attached (not separable): spare / reference only

Red pixels on check_sheet.png are mostly the unused twin of a mirrored pair (the twin is replaced by the flipped master), not lost art.
Joints and rest offsets are estimates from the drawing geometry, as in the pilot. No parts_ink (line-only) variant was made for these characters.
