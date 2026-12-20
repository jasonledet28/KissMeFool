# Player shoes

The player is a pair of these walking shoes instead of the ink dot. Every shoe picture is cut straight from your sneaker sheets: nothing is redrawn.

| File | From |
| --- | --- |
| s1_f1 … s1_f5 | Five-Frame_Smiley_Sneaker_Motion_Sequence (heel stepping down), frames 1–5 left to right. The peach fill is shifted to the same cream as sheet 3; lines and the white smiley are untouched. s1_f5 isn't used |
| s3_f1 … s3_f5 | Retro_High-Top_Sneaker_Walking_Sequence (big toe-off), frames 1–5 left to right |
| s2_f1 … s2_f5 | High-Top_Sneaker_Footfall_Sprite_Sequence (small heel-up), frames 1–5 left to right. s2_f5 isn't used |
| shadow.png | the scribbled ground shadow under s3 frame 5 |
| dashes.png | the motion dashes by the heel in s3 frame 1 (toe pushing off) |
| dashes_heel.png | the motion dashes behind the heel in s1 frame 1 (heel stepping down) |
| meta.json | each picture's size, and where its toe front and heel touch the ground |
| player_shoes.json | the whole setup the game reads: size, stride, the frames of the cycle in order, pivots, offsets |
| walk_cycle_side.png, walk_cycle_behind.png | one full cycle, 16 frames, seen from the side and from behind |

Sheets 1 and 2 are scaled so their flat shoe is the same height as sheet 3's. The ground scribble and the dashes were taken off each shoe and kept as their own pictures.

## The walk (one shoe; the other is half a cycle behind)

Each foot steps down heel then toe, and steps up heel then toe.

1. **Heel steps down, toe up, rolling flat:** s1_f1, s1_f2, s1_f3, s1_f4. The heel dashes show here.
2. **Flat on the ground:** s3_f5.
3. **Heel rises, rolling onto the toe:** s3_f4, s3_f3, s3_f2, s3_f1. The toe-off dashes show here.
4. **Toe leaves last, swing:** s2_f1, s2_f2, s2_f3, s2_f4, lifting, passing the other shoe and levelling out.
5. **Coming down heel first, toe up:** s1_f1, then back to step 1.

A shoe on the ground stays put while the body walks on. The other one lifts, passes it and lands a stride ahead of it, about 1.15 shoe lengths. The two shoes stand side by side like a right and a left foot. The one farther from the camera is drawn a little smaller and higher. Standing still, both are flat.

Only a side view exists, so the shoes always show their side to the camera and flip to face the way they walk.
