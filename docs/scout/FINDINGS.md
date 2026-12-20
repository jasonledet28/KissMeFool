# Scout findings — The Scribble

Last update: Sun 20 Dec, about 08:10. Builds checked: final33 (full sweep), final34 (streets), final36 (10-minute movement log), final38 (full street, junction, furniture and sign sweep), final41 (landmarks, riders, talk bubble).
Each finding carries a status line for the newest build it was checked on. The movement and character code did not change between final33 and final38 (diffed), so findings measured on final33 were re-run on final36/38 where noted.
Pictures: /tmp/map/agent_scout/shots/f/ (evidence; f38_ and f41_ prefixes name the build), shots/worst20.jpg (worst 20 on one sheet), shots/p1 (final33 streets), shots/q1 (final34), shots/r1 (final38 streets, junctions, furniture, signs), shots/p2 (park, lots, cemetery), shots/p3 (every walker, rider, mouse, bird, car; taken on final33). Coverage: COVERAGE.md.

## Summary
- Open: 24. Fixed during the night: 4 (F5 avenue buildings, F7 street furniture, F8 facade smears, and the church and school half of F6).
- Open by kind: movement 6 (F1 F2 F3 F4 F11 F23) · characters and riders 7 (F13 F14 F15 F16 F17 F18 F29) · old or blank art 4 (F6 gate and arch, F9, F27, F28) · empty or unfinished world 3 (F10 F20 F21) · screen 3 (F18b F22 F26) · unexplained marks 1 (F30) 
- Ten worst open, all on final38 or final41:
  1. F1 traffic locks up for good at walker crossings; the whole map is stopped within 9 minutes — shots/f/f38_jam_bikes.png
  2. F13 bike riders stand upright on top of the bike, no arms, not seated — shots/f/f41_bike_side.png, f41_bike_front.png
  3. F2 two or three bikes and riders drawn on one spot — shots/f/f38_jam_bikes.png
  4. F14 skateboard riders float above a tiny board seen end-on — shots/f/f38_boarder0_front.png
  5. F3 a walker stuck flipping direction every frame, standing in the Garfield crossing — shots/f/f38_p17_flip_0.png
  6. F15 back views of walkers have no arms; wrong hair; a ghost with legs — shots/f/p01_back_noarms.png, p06_back_hair.png, ghost_back_legs.png
  7. F6 cemetery gate and plaza arch are plain white slabs — shots/f/f41_gate.png, f41_arch.png
  8. F20 Prospect Park is empty: playgrounds and ballfields are outlines, no trees inside — shots/f/f41_play0.png
  9. F9 blank orange box rears of the lot houses face the park walk; empty lots show flat orange walls — shots/f/f41_lotrear.png, f38_emptylot_orange.png
  10. F18b the talk bubble is drawn over the "Nothing yet" box, hiding the first words — shots/f/f41_talk_600.png

## 1 = looks broken to anyone

### F1. Traffic locks up for good at walker crossings; within about 9 minutes nearly every car and bike is standing still — STILL THERE on final36 (identical log, sim_final36.json) and final38 (picture)
- Where: first at 8th Ave x 2nd St (cars 2,3,6,8 at x -51.8, z 102 to 115; car 15 at -63.1, 94.9; car 17 at -56.4, 88.2; bikes 3,5,6 at -57.5, 95; bike 7 at -50.7, 99.8; walker people[13] (cast 28) at -58.73, 97.75) from t = 15 to 95 s after start; then Prospect Park West x Garfield (car 14 at 67.7, -47.8; bikes 0,2 at 73.4, -40.5; bike 4 at 66.6, -45.4; walker people[3] (cast 5) at 65.38, -42.5) from t = 100 to 180 s. By t = 530 s the queues reach 7th Ave (cars 1,4,7,10,11,12,13,16,18,19, bikes 1,8).
- What: a walker waits at the kerb for the vehicle and the vehicle waits for the walker; neither ever moves again. The waiting walker falls asleep ("zzz", shots/p3/p13_front.png).
- Rule: "anything stuck (a car frozen)".
- Cause: crossBlocked() (about line 4658 in final33) holds the walker while a car or bike is within 3 + 2v units of the band; walkGap() (about 4670) stops that vehicle 1.0 short of the band while any street walker is within RD_HALF_A + 3 of the avenue. A vehicle stopped at 1.0 is inside the walker's 3-unit test (v = 0), so each holds the other.
- Fix: in crossBlocked ignore a vehicle that is stopped and not on the band (speedOf(u) < 0.1), or let the walker go once it has waited a second; make walkGap ignore a walker heading away from the avenue.
- How found: 600 s of the game's own update functions run without drawing (sim.py, sim_final33.json), reproduced twice more (sim2.py, evid1.py).
- Picture: shots/f/f38_jam_bikes.png (final38, t = 146 s: stacked riders, the car queue behind, the walker asleep at the kerb), shots/f/jam_8th_2nd_bikes.png (final33)

### F2. Bikes and riders drawn on top of each other — STILL THERE on final38
- Where: 8th Ave x 2nd St (-57.5, 95.0): bikes 3, 5, 6 within 0.2 of each other; bikes 0 and 2 at (73.4, -40.5).
- Cause: updateBike keeps no gap behind another bike stopped at a band or junction.
- Fix: the cars' lead-vehicle gap (laneLead) for bikes too.
- Picture: shots/f/f38_jam_bikes.png, shots/f/f38_jam_bikes_side.png, shots/f/bikes_stacked_final34.png (this one is final33, misnamed)

### F3. A walker flips direction every frame and stands in the roadway — STILL THERE on final36 and final38
- Where: people[17] (cast 32) at (64.3, -49.26), corner of Garfield and Prospect Park West, from t = 52 s on.
- What: dir is +1, -1, +1 ... 30 times a second; its feet are 0.24 inside the Garfield roadway.
- Cause: updatePerson: the "both lanes blocked" branch does p.dir*=-1; p.s+=p.dir*0.5, a hop that can land in the road; then the isRoad branch (p.s=s0; p.dir*=-1) runs every frame.
- Fix: do not hop into isRoad; in the isRoad branch step back out instead of only restoring s0.
- Evidence: frame log in sim2.py output (12 frames, dir alternating). Picture: shots/f/f38_p17_flip_0.png (final38: it stands on the crossing paint beside the bins for good).

### F4. A cemetery mouse frozen for good — STILL THERE on final36 (still 596 of 600 s) and final38 (shots/f/f38_mouse23.png, asleep by the west fence)
- Where: CEMETERY_MICE[23] (cast 56) at (-43.66, 163.02) by the west fence; 8 units walked in 10 minutes.
- Cause: it picks a new target every frame (tx, tz change, wait stays -0.02) because every first step fails cemWalkable.
- Fix: after N failed tries move it to its home (hx, hz) or the nearest path point.

### F13. Bike riders stand upright on the bike — STILL THERE on final41
- Where: all 9 bikes (bikes[0..8]), every view.
- What: the rider is a stiff standing side-profile figure with no arms, its feet on the handlebars or top tube; it does not sit on the saddle or hold the bars. From front and back the rider is still drawn in profile.
- Rule: same family as his 5b80b672 (rider floating above a board), "arms missing", "parts not connecting".
- Cause: makeRider / rideView (lines about 2935 to 2952): the rider card is the walking side drawing placed at a fixed height on the vehicle, with no seated pose.
- Fix: a seated pose from the rig (hips on the saddle, hands to the bar ends, feet to the pedals), and front and back drawings when seen along the road.
- Pictures: shots/f/f41_bike_side.png, shots/f/f41_bike_front.png (final41), shots/f/bike_rider_stands_side.png, shots/p3/bk01_side.png, bk04_side.png, bk06_side.png

### F14. Skateboard riders float above a tiny board from the front and the back — STILL THERE on final38 (shots/f/f38_boarder0_front.png)
- Where: boarders[0], [1], [2] (cast 1, 4, 6).
- What: seen along the sidewalk, the board is a small shape on the ground well below and in front of the feet; the rider hangs in the air above it. Side view is fine.
- Rule: exactly his 5b80b672-image.png.
- Cause: the board's end-on drawing is small and placed at the ground while the rider keeps its side-view ride height.
- Pictures: shots/f/boarder_floats_front.png, shots/f/boarder_floats_back.png, shots/p3/bo01_front.png

### F15. Back views have no arms or hands — seen on final33; code unchanged to final38, not re-shot
- Where: every walker seen from behind (people[0..17]); examples rabbit (cast 0), man in hat (cast 2), robot (cast 7), flower girl (cast 15).
- Also: the man in the hat leans to one side in his back view; the girl with straight hair (people[6], cast 15) has a round curly head from behind; the ghost (people[3], cast 5) has two legs and feet from behind though it has none from the front.
- Rule: "missing hands", "parts not connecting".
- Cause: rigUpdate falls back to the baked back drawing (L.back!=='rig') where no back parts are cut.
- Pictures: shots/f/p01_back_noarms.png, shots/f/p00_back_noarms.png, shots/f/p06_back_hair.png + p06_front.png, shots/f/ghost_back_legs.png

### F6. Old art: the cemetery gate and the plaza arch — STILL THERE on final41 (the church and the school were FIXED in final39: shots/f/f41_church.png, f41_school.png)
- Where: church, Garfield x 8th Ave (x -47 to -17, z about -52): white box, thin window outlines. School, Montgomery to 1st, 7th to 8th: brick box with small blue squares. Cemetery gate (7.95, 152.25): plain white slab with an arch hole and a floating name board. Grand Army Plaza arch (88, -132): tall plain white slab, grass running through it.
- Rule: old art; plain white objects should carry a colour.
- Cause: church lines 542 on; school SCH_; gate 2120 to 2126; arch 2146 to 2155 (paper(0xfffdf6) extrudes).
- Pictures: shots/f/f41_gate.png, shots/f/f41_arch.png

### F7. Old art: all street furniture — FIXED in final35 (checked on final38: every kind is his sheet art, in colour: sheets/r1_furn_000.jpg). Was:
- Counts: lampA 36, lampB 48, lampC 36, hydrant 8, mailUS 3, mailArch 2, trash 3, recycle 3, wheeled 3, wire 2, meter 6, rack 3, bike 3, cone 3, barr 2, vent 2, news 2, free 2, crown 2, kiosk 2, subway 1.
- What: white 3D cylinders and boxes with thin dashed edges, the look of his example e4fae2bc-image.png. Should match his street-furniture sheet 4627199a-image.png.
- Cause: FT / FI / furnPut (lines 1163 to 1400).
- Pictures: shots/f/q1_church_lamp.png (lamp), shots/f/q1_carroll_north_blank.png (subway sign), shots/f/q1_carroll_gap_orange.png (lamp C)

## 2 = looks wrong to the owner's eye

### F9. Blank walls — STILL THERE on final41 for (b) and (c); (a) is partly covered by the new graffiti in final38/41
- (a) The side wall of every avenue-corner building is a flat 12-unit orange or cream slab facing the street (both ends of all 24 block faces).
- (b) The rear of every Prospect Park West lot house is a stack of blank orange boxes facing the park walk (x 85 to 92, all five blocks).
- (c) In an empty lot the orange box behind a cream front shows around its crown, and the rear walls of the opposite row show as flat orange (Carroll south side, x about -121).
- Pictures: shots/f/f38_sidewall_blank.png, shots/f/f41_lotrear.png, shots/f/f38_emptylot_orange.png

### F20. Prospect Park is empty — STILL THERE on final41 (shots/f/f41_play0.png)
- Where: x 93 to 136, z -150 to 145.
- What: no trees inside the park at all (only the row behind the lots); the three playgrounds (-16, -48, 37) are rectangles drawn on the grass with no swings, slides or benches; the two ballfields (66, 104) are faint outlines; no benches, lamps or people. Only the basketball court has his art (two hoops).
- Cause: playground() line 1786, ballField() 1800 draw ground shapes only.
- Pictures: shots/f/playground_empty.png, shots/f/park_empty.png

### F10. Three edges of the world are blank paper — STILL THERE on final38 (shots/f/f38_carrollN.png)
- North side of Carroll (z < -98), west side of 7th Ave (x < -185), south side of 3rd St from 7th to 8th (z > 145, x < -47).
- Pictures: shots/f/q1_carroll_north_blank.png, shots/f/p1_av_7th_3W_1.png, shots/f/p1_st_3rd_0S_3.png

### F11. Walkers still pass through each other at corners; a walker passes through a skateboarder; mice walk through mice — STILL THERE on final36 (and more mouse pairs: 28)
- Examples from the 600 s run: people[0] and people[17] 0.11 apart at (64.8, -89.3), t = 11 s; people[7] and people[9] 0.15 apart at (65.0, 136.4), t = 584 s; people[17] and boarder 0 0.35 apart at (64.0, -89.9); 15 pairs of mice within 0.25.
- Cause: the LANES rule only compares walkers on the same line going the same way; a street walker meeting an avenue walker at a corner, boarders and mice have no rule.

### F16. Side view of most walkers is the front drawing — final33 pictures; code unchanged
- A walker crossing the screen sideways is still drawn facing the camera (rabbit, man, cat, robot, girl, TV head, flower, cloud ...). Only the crocodile has a real profile. The cat's left arm hangs low and apart from the body in this view; the robot shows a stray dot beside its left arm.
- Pictures: shots/p3/p00_side.png, shots/f/cat_side_arm.png, shots/f/robot_side_dot.png

### F17. Boarders and scooter riders have no arms in side view; boarder 2 is a stack of thin shapes — final33 pictures; code unchanged
- Pictures: shots/p3/bo00_side.png, shots/p3/bo03_side.png, shots/f/boarder02_side.png

### F18. Talk: the "point" gesture arm is much bigger than the character — final33 picture; code unchanged
- Picture: shots/f/point_arm_big.png (crocodile, people[17])
### F18b. The talk bubble is drawn under the "Nothing yet" box (and touches the minimap), hiding the first words of each line — STILL THERE on final41
- 600 px wide view. Picture: shots/f/f41_talk_600.png ("I lost a" is covered). Fix: move the bubble below the HUD row or hide the inventory box while a bubble is open.

### F21. Birds stand in back yards — positions read on final34; picture final33
- pigeons[0] (-171.3, 72.9), [1] (-114, -24.7), [3] "stripes" (1.5, -72.6), [5] (28.7, 28.4), [8] (19.3, -69.2), [9] (45.2, 118.2) start in the middle of blocks, on grass between blank orange rear walls. A walker on the street never sees them there.
- Related: the flood-fill from the start (reach.py) reaches 9 of 10 block interiors, so the scribble can walk into these yards of blank boxes.
- Picture: shots/f/bird_in_backyard.png

### F22. Building fronts are soft when the scribble stands on the sidewalk beside them — STILL THERE on final41 (shots/f/f41_front_close.png; fences, signs and characters in the same view are crisp). Likely cause: the front atlas is 2048 px for every front; a 4.3-unit front gets about 290 px

### F23. The west sidewalk of 7th Ave cannot be walked on
- The scribble is held at x >= WX0+2 = -182.95; the sidewalk runs -184.95 to -182.8, and walkers and a skateboarder use it (people[1] at x -183.9).

### F24. Hoop cards are seen edge-on from the side of the court (a thin smear) — shots/f/hoop_edge_on.png

### F29. The wave and talk arms snap into place in one frame (his "arm twitchy to side") — measured on final33; animation code unchanged to final38
- Who: 16 of 18 walkers (all but the ghost and the robot). 20 frames after the scribble comes into range the kit arm part (k_arm_bent_R / k_arm_straight_L and its hand) turns 74 to 78 degrees between two frames, and the plain arm turns 16 degrees in the same frame; while the dialogue is open the open-hand arm does the same (72 and 54 degrees in one frame, several times a line). The breathing idle itself is smooth (largest step 0.5 px).
- Cause: RigKit (line about 4305): a gesture swaps the arm part in at its end angle instead of easing from the rest arm (KIT_GEST / tin).
- Fix: ease the swapped arm from the rest arm's angle over about 0.25 s, and ease back out.
- Evidence: idle.json (per-part largest frame-to-frame step for each walker), script idle.py. Pictures of the pose only: shots/p3/p00_near.png, p00_talk.png.

### F30. Dark grey rounded dashes hang in the air and lie around lamp posts near the camera — final38 (not seen on final33/34)
- Where: Garfield north side, x about -150 to -110 (z -49.8), and 1st St north side 8th to PPW; five to ten dashes per view, at knee to head height, around the nearest lamp post.
- Cause: not established. They arrived with the furniture cards of final35; they may be the sheet's light-ray ticks of a lamp card standing right at the camera, or leaf pieces drawn dark. Worth one look by whoever owns the furniture cards.
- Pictures: shots/f/f38_dark_dashes.png, shots/f/f38_dark_dashes_1st.png

### F27. School bus: the word on its front reads mirrored — final33 picture (shots/f/schoolbus_mirrored_f33.png); vehicle code unchanged
### F28. All vehicles are plain white (his rule: plain white objects get a colour), and a grey wedge-shaped shadow sticks out from under cars seen head-on — shots/f/car_shadow_wedge_f33.png

## 3 = polish
### F12. Vehicles are soft and blurry close to the camera — shots/f/p1_av_8th_1W_2.png
### F25. Townspeople are all white paper while the cemetery mice are in colour (owner's call) — shots/p3/m00_front.png vs p00_front.png
### F26. Debug text "DEBUG: click the map to jump" is on by default (debugJump=true) — remove before launch

## Fixed during the night
- F5 (old art on 7th Ave, 8th Ave, Prospect Park West): fixed, his store and apartment fronts are in (shots/q1/av_7th_1E_0.png, av_8th_1E_1.png). Was shots/f/p1_av_7th_1E_1.png.
- F8 (blurry green and grey smears at rowhouse seams, his 18f4c6c0): not seen on the final34 fronts checked so far (Carroll, Garfield, Montgomery). Was shots/f/p1_st_Carroll_0S_1.png.
- F7 street furniture: fixed in final35 (lamps resized in 36 and 37).
- F6 church and school: fixed in final39.
- Junctions on final38: crosswalk paint on all legs of all 18 junctions seen, signals lit, sheet signs upright and readable (sheets/r1_jn_*.jpg, r1_sign_000.jpg). No fault found.
- Cemetery, headstones, mice art: no fault found other than F4 and mice passing through each other.
