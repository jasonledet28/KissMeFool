# Movable-parts rigs for characters without a parts sheet (agent_parts3)

Nothing is drawn. Art is cut from the owner's drawings at native size; added pixels are even paper only. Shared limbs come from the approved set (agent_parts2) and are uniformly resampled to the target sheet's pixel scale (recorded as derived in each json).

Files: `people/<name>/`, `mice/<name>/`, `mice_shared/` (modular library + manifest.json + contact_sheet.png), `all_poses_people.png`, `all_poses_mice.png`, tools in `tools/` (lib3.py cutter, people.py, mice10.py, mice_shared.py, mice_mod.py, pose_any3.py, sheet_people.py). Birds: NOT DONE.

## Townspeople (14)

Head and body are cut from the game's front drawing; arms, hands, legs and feet are the approved shared drawings. Each folder: `<name>_parts.json`, `parts/*.png`, `pose.png` (6x), `check.png` (drawing | rig | exploded), `debug_cells.png`.

| key | name | source | cut from the drawing | shared | fused / rigid | notes and defects |
|---|---|---|---|---|---|---|
| 6 | Milo (curly_boy) | sheet A 8326f704 | body, head | arm (striped_kid x1.40), foot (star_head x1.40), hand (man_with_hat x1.40), leg (man_with_hat x1.40) | - | arms: the drawn arms (which go behind the shorts, no hands drawn) are removed with their own outer line; the shared arm and hand hang at the shoulder / legs: the drawn legs have no feet; shared legs and feet replace them / sheet A is drawn taller and thinner than the rig sheet: shared limbs are resampled x1.4 (matches the drawn leg width and line weight), so the rig stands shorter than the sheet-A drawing, like the approved rigs do / body sides under the arms are not drawn on sheet A: the body edge there is the arm's inner line; the shoulder is an open cut (paper only) covered by the shared arm |
| 20 | Juno (flower_cloud_girl) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 21 | Screen (robot_tv) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (man_with_hat x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder / shorts stay on the body (fused); shared legs start under the shorts hem |
| 22 | Cass (cap_boy) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder |
| 23 | Petal (flower_face) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (man_with_hat x0.84) | - | arms: the drawn sleeves outside the overalls are removed (their own outline; the overalls side line continues) and replaced by the shared arm and hand / overalls: body and trouser legs are one drawing, so the body is cut straight across at the crotch (no drawn hem there) |
| 24 | Blink (one_eye) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 25 | Drizzle (cloud_cry) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | shorts stay on the body (fused) / the falling tear is part of the head |
| 26 | Finn (fish_head) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | shorts stay on the body (fused) |
| 27 | Brock (broccoli_head) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 28 | Grumble (monster_horns) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder |
| 29 | Halo (planet_head) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 30 | Hearth (house_head) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb's own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder |
| 31 | Wave (hand_head) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | - | - |
| 32 | Rex (dinosaur) | sheet C a944e945 | body, head | arm (striped_kid x0.84), foot (star_head x0.84), hand (man_with_hat x0.84), leg (curly_girl x0.84) | back spines and tail are one line with the body: fused | the drawing is a side profile; the single arm drawn on the chest (two short lines) is removed and the shared arms hang at the shoulders |

The owner's new 21-character parts sheet (2f27a6c3) was used as a guide only (which parts exist, body without arms). Its heads are about 50 px and its assembled figures differ from the game drawings (see all_poses_people.png, middle column), so no pixels were taken from it.

## Mice 33-42 (owner's 3-view parts sheet 612c448b)

Every separate piece on the sheet is a part. Three views per mouse in one json (`views.front/side/back`). Arms are part of each body drawing (sleeves), so arms are fused; the loose arm, hand and prop pieces are saved as `optional_parts`.

| key | name | front | side | back | optional pieces | defects |
|---|---|---|---|---|---|---|
| 33 | Overalls Kid | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, hand_1, hand_2 | - |
| 34 | Flower Girl | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, hand_2, hand_3 | - |
| 35 | Bookworm | tail, legs, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | hand_1, hand_2, prop_1, prop_2, prop_3 | front view: both legs are one piece on the sheet (shorts joined): they move together |
| 36 | Hoodie Kid | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, hand_2, hand_3 | - |
| 37 | King | tail, body, head | leg_left, leg_right, body, head | body, head | arm_1, arm_2, hand_1, hand_2, hand_3, prop_1 | front view: legs are joined to the body drawing on the sheet (one piece): fused; back view: legs are joined to the body drawing on the sheet (one piece): fused |
| 38 | Chef | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, hand_2, hand_3 | - |
| 39 | Musician | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, hand_2, prop_1 | - |
| 40 | Explorer | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, hand_2, hand_3 | - |
| 41 | Athlete | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, prop_1, prop_2 | - |
| 42 | DJ | tail, leg_left, leg_right, body, head | leg_left, leg_right, body, head | leg_left, leg_right, body, head | arm_1, arm_2, arm_3, hand_1, hand_2, hand_3 | - |

## Mice 43-62

First pass, MODULAR, front view only (pieces from the modular sheet 9f219bd0 via `mice_shared/`, placed by rule, not tuned):

| key | name | pieces used | missing pieces | mismatch with the game drawing |
|---|---|---|---|---|
| 45 | Doctor | tail=base_tail, legs=shorts_white, shoe_left=shoe_brown_l, shoe_right=shoe_brown_r, body=lab_coat, head=head_front | head mirror (doctor's headband with reflector); stethoscope / clipboard | lab coat is the scientist's on the modular sheet; the game draws the same white coat on both |
| 49 | Construction Worker | tail=base_tail, legs=shorts_blue, shoe_left=boot_tall_l, shoe_right=boot_tall_r, arm_left=base_arm_left, arm_right=base_arm_right, body=hi_vis_vest, hand_left=base_hand_left, hand_right=base_hand_right, head=head_front, hat=hard_hat | tool belt; work shirt under the vest (the vest piece has no sleeves, so base arms are used bare) | - |
| 53 | Artist | tail=base_tail, legs=shorts_white, shoe_left=shoe_brown_l, shoe_right=shoe_brown_r, arm_left=base_arm_left, arm_right=base_arm_right, body=painter_apron, hand_left=base_hand_left, hand_right=base_hand_right, head=head_front, hat=cap_side, prop=brush | red cap (the sheet's artist wears the orange cap); striped shirt under the apron | cap colour: game red, sheet orange |
| 54 | Skater | tail=base_tail, legs=shorts_green, shoe_left=shoe_brown_l, shoe_right=shoe_brown_r, body=skull_tee, head=head_front, prop=skateboard | orange beanie (sheet only has the red beanie, which is the musician's); hood of the skull hoodie | game draws a hooded skull sweatshirt; sheet piece is a skull tee |
| 55 | Scientist | tail=base_tail, leg_left=base_leg_left, leg_right=base_leg_right, shoe_left=shoe_brown_l, shoe_right=shoe_brown_r, body=lab_coat, head=head_front, hat=goggles_b, prop=flask | trouser legs under the coat (coat covers them; base legs used) | - |
| 56 | Gardener | tail=base_tail, legs=shorts_green, shoe_left=shoe_brown_l, shoe_right=shoe_brown_r, body=green_collar_top, head=head_front, hat=sun_hat_flower, prop=flower_basket | green overalls (game) - sheet has a green collared top; watering can (sheet has a flower basket) | outfit and prop differ from the game drawing |
| 59 | Chef (Restaurant) | tail=base_tail, legs=shorts_white, shoe_left=shoe_brown_l, shoe_right=shoe_brown_r, body=chef_coat, head=head_front, hat=chef_hat | red apron / skirt of the restaurant chef | same hat and coat pieces as Chef (38) |
| 61 | Astronaut | tail=base_tail, leg_left=base_leg_left, leg_right=base_leg_right, shoe_left=shoe_whitesock_l, shoe_right=shoe_whitesock_r, body=spacesuit, head=head_front, hat=space_helmet | suit legs and boots (base legs and white-sock shoes used); backpack | - |

Not built (the pieces are on neither sheet; needs owner art):

| key | name | missing |
|---|---|---|
| 43 | Student | student's orange vest / jacket and striped tee; (cap = cap_side and backpack exist on the modular sheet) |
| 44 | Teacher | hair bun; cardigan and skirt; (glasses exist) |
| 46 | Nurse | nurse cap with cross; blue scrubs |
| 47 | Police Officer | police cap; uniform with belt |
| 48 | Firefighter | fire helmet; turnout coat and trousers |
| 50 | Store Owner | grey apron and shirt; moustache; (orange cap exists) |
| 51 | Barista | green cap; barista apron; red striped shirt |
| 52 | Librarian | hair bun; purple cardigan; (glasses and book exist) |
| 57 | Mail Carrier | mail cap; blue uniform; mail bag |
| 58 | Musician (Band) | afro hair; sunglasses; dark jacket; (guitar exists) |
| 60 | Park Ranger | ranger hat; green ranger uniform |
| 62 | Ghost | ghost sheet costume (one piece, like Boo): cut from its own drawing |

Known defect of the modular sheet: the SHARED BASE figure (head, arms, hands, legs, tail) is drawn about 1.4x larger than the heads, outfits and hats. Nothing was resampled; the rigs use `head_front` (module scale) with base-scale arms and tail.

## Birds

Not reached.
