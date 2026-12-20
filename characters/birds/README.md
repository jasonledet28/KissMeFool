# Movable-parts rigs for the 20 birds (agent_birds)

Source: the owner's bird parts sheet `/mnt/user-data/uploads/4fcce747-image.png`. The 20 assembled birds in its top row are, left to right, the game's bird 0 to bird 19 (checked by eye against today's sprites; same designs, redrawn). Every rig is cut from the bird's own assembled drawing at native size. Nothing is drawn: added pixels are even paper only (under a joint, and where a wing line was lifted off the body).

Files
- `all_poses_birds.png`: all 20, game sprite today | sheet drawing | rig rest | pose test (one leg lifted 9 px, head tipped to peck, wing raised; birds with a fused head tip the whole body instead).
- `bird_NN_name/`: `name_parts.json` (game_ready format), `parts/*.png`, `pose.png` (rest, 6x), `check.png` (drawing | rest | pose | parts with pivots), `tri.png` (with a red map of every pixel that differs from the drawing), `debug_cells.png`.
- `index.json`: the 20 rigs with status, anim hints and sizes.
- `lib/`: all 64 labelled pieces of the sheet (11 bodies, 12 heads, 9 eyes, 9 accessories, 5 wings, 5 patterns, 6 legs, 7 extras), `manifest.json` (group, name, size, sheet_box, default pivot), `contact_sheet.png`. Eyes are for blink / expression swaps later; they are not placed on any bird yet.
- `tools/`: `birdcut.py` (cutter), `rig.py` (rig, pose render, checks), `birds.py` (the cut plan per bird), `finish.py` (build everything), `check_birds.py` (acceptance check from the delivered json + png only), `lib_cut.py`.

How the parts work
- Legs: on this sheet 19 birds stand on ONE post with a double foot (the game's sprites today have two thin legs). The post is split down its middle into `leg_left` and `leg_right`; each half lifts straight up behind the body, so the two feet step alternately and the post still reads as drawn. `leg_right` is the left drawing mirrored (flip_x). The flamingo has two drawn legs; they are kept as drawn.
- Head: where the drawing has a neck or a head shape, `head` (with beak) is its own part behind the body, overlapping it by about 6 px; pivot = back of the neck, tip toward the beak to peck. Where head and body are one outline the status is "head fused" and the peck is a tip of the whole bird.
- Wing: the wing line is lifted off the body (paper left behind) and the wing part carries it plus a copy of the body line it leans on, so a raised wing has a drawn edge. The body keeps its full outline.
- Accessory / top: rides the head (cap, antennae, broccoli, flying cap) or the body (pins of bird 10, owl ears).
- json: `anim` = {walk, head: bob|fused, wing, peck, fly: wing_flap|body_flap}; `motion` = the pose-test values (leg lift px, peck degrees with sign, wing raise degrees per wing). Angles are clockwise-positive in image space about `joint_local`.
- Scale: 1 sheet px = 0.6/256 world units (today's bird plane is 0.6 units for a 256 px cell, and today's sprites are the same pixel height as the sheet birds). `standing_height_px` and `world_height` are in each json.

Checks (0 FAIL): `python3 tools/finish.py` (parts present, every part overlaps its parent by 6 px or more at rest AND in the pose test, rest pose equals the drawing within 1.2% of its pixels, no uncovered pixel inside the drawing) and `python3 tools/check_birds.py` (from the delivered files: parts present, parent overlap, each leg has a foot, sizes and pivots sane). Mirrored parts are left out of the equals-the-drawing figure; a mirrored leg is accepted only when 93% or more of its line lands on the drawn right half.

| bird | name | status | parts (draw order, back to front) | mirrored | fused | notes and defects |
|---|---|---|---|---|---|---|
| 0 | crown_goose | full | leg_left, leg_right, head, antennae, body, wing | leg_right = leg_left mirrored | - | the wing's upper edge is the bird's back line (copied to the wing; the body keeps it) / wing: two short open cuts (paper only) where the wing line does not reach the back line |
| 1 | fluff_ball | head fused | leg_left, leg_right, body | leg_right = leg_left mirrored | head + body are one outline | no wing is drawn |
| 2 | cap_bird | full | leg_left, leg_right, head, cap, body, wing_left, wing_right | leg_right = leg_left mirrored | - | head and body are one outline: the neck is an open cut (straight, paper only); the head overlaps 6 px behind the body / the two wing arcs are kept as drawn, not mirrored (they differ, and each carries its own side of the body line) |
| 3 | stripe_block | head fused | leg_left, leg_right, body | leg_right = leg_left mirrored | head + body + stripes + beak are one outline | no wing is drawn |
| 4 | spike_crest | full | leg_left, leg_right, head, body, wing_left, wing_right | leg_right = leg_left mirrored | spiky crest is one outline with the head | neck is an open cut at the base (no line drawn there) / wing arcs as drawn, not mirrored |
| 5 | spotted_egg | head fused | leg_left, leg_right, body, wing_left, wing_right | leg_right = leg_left mirrored | head + body (egg) one outline | the two side patches are used as the wings (closed shapes as drawn) |
| 6 | glasses_chick | full | leg_left, leg_right, body, wing_left, wing_right, head | leg_right = leg_left mirrored | glasses are part of the head drawing | wing arcs as drawn, not mirrored |
| 7 | toucan | full | leg_left, leg_right, head, body, wing | leg_right = leg_left mirrored | - | head and body are one outline: open cut under the beak / the wing is the area between the wing line and the back line, so it carries the tail tip; its lower edge by the tail is an open cut |
| 8 | scallop_egg | head fused | leg_left, leg_right, body, wing_left, wing_right | leg_right = leg_left mirrored | head + body (egg) one outline | wings are the strips between the wing arcs and the shell line; they carry short copies of the two scallop lines |
| 9 | tall_antenna | full | leg_left, leg_right, head, antennae, body, wing_left, wing_right | leg_right = leg_left mirrored | - | neck is an open cut at the base / wing arcs as drawn, not mirrored |
| 10 | square_chick | head fused | leg_left, leg_right, wing_left, wing_right, body, antennae | leg_right = leg_left mirrored | head + body one outline | the left pin of the top is blurred on the sheet (as drawn) |
| 11 | owl | head fused | leg_left, leg_right, ear_left, ear_right, body, wing_left, wing_right | leg_right = leg_left mirrored, ear_right = ear_left mirrored | head + body one outline | the right ear tuft on the sheet is a faint ghost: removed and replaced by the left ear mirrored |
| 12 | flamingo | full | leg_left, leg_right, head, body, wing | - | - | two separately drawn legs, kept as drawn (not mirrored: the feet differ) / neck is an open cut at the base / the wing carries the tail tip; its lower edge is an open cut |
| 13 | broccoli_top | full | leg_left, leg_right, head, broccoli, body, wing_left, wing_right | leg_right = leg_left mirrored | - | neck is an open cut at the base / wing arcs as drawn, not mirrored |
| 14 | dot_triangle | head fused | leg_left, leg_right, body | leg_right = leg_left mirrored | head + body one outline | no wing is drawn |
| 15 | flower_wing | full | leg_left, leg_right, head, body, wing | leg_right = leg_left mirrored | flowered wing, tail feathers and body are one drawing | the movable 'wing' is the closed chest patch; the flowered wing cannot be separated without drawing its hidden edge |
| 16 | bowtie_bird | head fused | leg_left, leg_right, wing_left, wing_right, body | leg_right = leg_left mirrored | head + body + bow tie one outline | the grey smudge inside the leg post on the sheet is set to paper |
| 17 | fan_crest | full | leg_left, leg_right, head, body, wing | leg_right = leg_left mirrored | fan crest is one outline with the head | neck is an open cut / the wing carries part of the tail line; its lower edge is an open cut |
| 18 | scarf_bird | full | leg_left, leg_right, head, body | leg_right = leg_left mirrored | scarf, wing line and body are one drawing | no movable wing: the scarf tails cross the wing line, so separating either needs lines that are not drawn |
| 19 | aviator | full | leg_left, leg_right, head, body, cap, wing | leg_right = leg_left mirrored | - | neck is an open cut under the cap flaps / the wing carries part of the tail line; its lower edge is an open cut |

Known limits (nothing was drawn to hide them)
- Open cuts: necks of birds 2, 4, 7, 9, 12, 13, 17, 19 have no drawn line, so past roughly 12 to 20 degrees of head tip a small step shows where the head line meets the body line. Wings of 7, 12, 17, 19 have an undrawn lower edge near the tail that shows when raised far (about 28 degrees in the pose test).
- Birds 1, 3, 14 have no wing drawn; bird 18's wing cannot be separated (scarf tails cross it); bird 15's flowered wing is one drawing with the body.
- Crests of birds 4 and 17 are one outline with the head and move with it; they are not separate accessories.
- Front-facing wing pairs (2, 4, 6, 8, 9, 13, 5, 16, 11, 10) are kept as drawn rather than mirrored, because each carries its own side of the body line.
