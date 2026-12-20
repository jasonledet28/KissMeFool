# Player shoes

The player is a pair of these walking shoes instead of the ink dot. Every picture here is cut straight from your sneaker sheets: nothing is redrawn.

| File | From |
| --- | --- |
| s3_f1 … s3_f5 | Retro_High-Top_Sneaker_Walking_Sequence (big toe-off), frames 1–5 left to right |
| s2_f1 … s2_f5 | High-Top_Sneaker_Footfall_Sprite_Sequence (small heel-up), frames 1–5 left to right (s2_f5 is not used in the game) |
| shadow.png | the scribbled ground shadow under s3 frame 5 |
| dashes.png | the motion dashes by the heel in s3 frame 1 |
| meta.json | size of each picture, and where its toe front and heel touch the ground |

Sheet 2 is scaled so its flat shoe is the same height as sheet 3's. The ground scribble and the dashes were taken off each shoe and kept as their own pictures.

## The walk (one shoe; the other shoe is half a step behind)

Each foot steps down heel then toe, and steps up heel then toe.

1. **Heel strike → flat:** s3_f5 tipped toe-up about its heel, rolling down flat. No toe-up drawing exists, so this is your flat shoe turned, not a new drawing.
2. **Flat on the ground:** s3_f5.
3. **Heel rises, rolling onto the toe:** s3_f4, s3_f3, s3_f2, s3_f1. The dashes show by the heel here.
4. **Toe leaves last, swing:** s2_f1, s2_f2, s2_f3, s2_f4, lifting and moving forward as the shoe levels out.
5. **Getting ready to land:** s3_f5 tipping toe-up again for the next heel strike.

Standing still: both shoes flat (s3_f5).

Only a side view exists, so the shoes always show their side to the camera and flip to face the way they walk. Front and back views would need new drawings.
