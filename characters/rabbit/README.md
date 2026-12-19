# Rabbit movable parts (pilot)

Source: /tmp/map/rig/sheet_original.png (1938x1290), the disassembled rabbit row at x 75-232, y 344-650.
No paper-doll sheet exists in /tmp/map/rig, so joints come from the drawing geometry only.
Nothing was repainted or redrawn. RGB in parts/ is the sheet's own pixels.

## Files
- rabbit_parts.json - boxes (sheet px), joints, parent, draw order, rest-pose estimate
- parts/*.png - paper variant: sheet RGB untouched, opaque silhouette (ink + enclosed paper fill, about 2 px of paper margin)
- parts_ink/*.png - line-only variant: one ink colour (mean of the darkest sheet pixels), alpha = ink coverage. Use it if the cream edge is unwanted.
- check_sheet.png - original crop | parts reassembled at sheet positions | uncovered-ink test; parts laid out separately with boxes and joints below
- check_1_original_vs_reassembled.png, check_2_parts_separate.png
- check_3_rest_pose_estimate.png (gaps closed using estimated offsets), check_4_ink_variant_on_green.png
- tools/cut.py, tools/rig.py, tools/check.py - regenerate everything (python3 -I)

## Parts (12 PNGs)
head (face, fused ears, mouth), body (overalls), arm_left/right, hand_left/right, leg_left/right,
foot_left/right, ear_spare_a/b (extra drawn ears; not in the default rig).
left/right = screen side on the sheet.

## Rig
Tree: body (root) -> head, arm_left, arm_right, leg_left, leg_right;
arm -> hand; leg -> foot.
Draw order, back to front: leg_right, leg_left, foot_right, foot_left, arm_right, arm_left, body, hand_right, hand_left, head.
Arms behind body and hands in front is my choice; flip it in the JSON if it looks wrong in game.
Place a part with: origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint_local.
joint_sheet is the pivot in sheet pixels; rest_offset_from_sheet moves a part from its sheet spot to assembled.

## Estimated vs. read from the sheet
Boxes and ink bounds are measured. Joint positions and rest offsets are judgement:
- Head neck pivot sits at the chin/mouth line.
- Shoulders sit at the rounded top of each arm.
- Wrists sit at the top of each hand.
- Hips sit at the top of each leg tube.
- Ankles sit under each leg.
Feet need no offset: they already continue the leg lines. Arm, hand, head and leg offsets are estimates that close the gaps in the disassembled layout.
