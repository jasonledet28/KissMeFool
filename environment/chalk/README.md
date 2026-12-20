# Chalk drawings on the ground (graffiti round 4)

`python3 patch_chalk.py IN OUT`, written against /tmp/map/publish/next/m45.html. It needs `placements.json`, `atlas.json` and `atlas.webp` next to it.
The built game is `out/park_index.html` (made by build_chars.py from the patched m45).

## Anchor (asserted once)
`// ---- Green-Wood Cemetery, south of 2nd Street.`: the CHALK block goes in just before it, after GRAFFITI_TOWN. The patch also checks that the page is not already patched (`CHALK_DRAWINGS`).

## The art
- `cut_chalk.py` cuts the owner's sheet (/mnt/user-data/uploads/d84d282d-image.png) by alpha into **23 pieces**, at 1:1 with no redrawing, recolouring or mirroring. The sheet has no second hopscotch, sun or similar to give more than 23.
  - The pieces: ghost with crown, sun, cloud, rainbow with clouds, rocket, 4 stars, 3 hearts, butterfly, basketball, crown, flower, hopscotch (whole), skyline, dino, cat, car with puff, robot and skateboard.
  - Each piece keeps the loose marks that belong to it, such as rays, whiskers, roar lines, motion lines, the car's puff, the heart's "!" and the flower's sparkle.
  - I checked by eye which piece each loose mark belongs to. The `FIX` table in the script corrects 7 marks that the nearest-shape rule got wrong.
- The sheet's faint yellow glow (alpha < 20) is dropped. The anti-aliased rim is kept.
- Every transparent pixel takes the colour of the piece's own nearest solid pixel, in the gutters too. This stops dark or yellow halos at a distance.
- `shots/pieces_contact.png` shows all 23 pieces on sidewalk grey.
- The atlas is 2048 x 1232 lossy WebP (q88, alpha lossless), 631,036 bytes.

## In the game
- There is **one mesh and one texture: draw calls go up by exactly 1** (1451 to 1452 at the school, 147 to 148 on the park walk, 606 to 607 on Garfield). Triangles go up by 1452.
- Each drawing is a grid of cells about 0.25 units. Every vertex sits at H(x,z) + lift, so it follows the slope as the crosswalk paint does.
  - Sidewalk lift: SWALK_LIFT + 0.016. The joint lines are at +0.006.
  - Park walk and court lift: PARK_LIFT + 0.022. The court lines are at +0.015.
  - Measured on this terrain, H strays at most 1.2 mm from the sidewalk mesh's 1.5-unit grid, and 8 mm on the park walk's 4-unit segments. So nothing dips through or floats.
- Opacity is 0.87, with no depth write, polygonOffset -2/-2, renderOrder -1 (drawn before the other see-through things) and DoubleSide.
- There is no collider.
- Each drawing keeps the sheet's aspect, at one scale for the whole sheet (290 px a unit), with the longest side clamped to 0.7 to 1.4 units.
- Each drawing's top points along its walk, either way, turned by up to 20 degrees.

## Where (gen_place.py, seed 112; fixed data, the same every load): 37 placements
- **School, P.S. 112 (8).**
  - The hopscotch is in the paved yard, just inside the gate on Montgomery Place. It is 2.20 x 2.56 units. Square 1 is at the gate, so the numbers read upright as you walk in.
  - Seven drawings lie along the school's sidewalk: sun, rainbow, flower, butterfly, star, big heart, cat.
- **Firehouse (2):** the car with puff and the robot, on its sidewalk (Montgomery Place north side).
- **Park (6):**
  - The basketball and the skateboard are on the court, off every painted line.
  - Rocket, dino and small heart are on the paved walk into the park at Montgomery Place.
  - A star is on the park's west walk.
- **Stoops (9):** three each on Garfield Pl, 1st St and 2nd St (the brownstone blocks between 8th Ave and PPW). They sit in front of the stoops, on the building half of the walk.
- **Singles (12):** on side streets across the map, plus two on the avenue shop fronts: the flower on 7th Ave and the car on 8th Ave.
- Every piece is used at least once. No piece repeats within 45 units. No two drawings overlap.

### Checks on each footprint
Each footprint is the whole rectangle, sampled every 0.1 units, checked against the 7,824 solids of the built game (dumped by `work/survey.py`):
- Lamp posts and hydrants: at least 0.5 clear.
- Other posts, signs and fence posts: at least 0.28 clear.
- Boxes (stoops, fronts, areaways): at least 0.18 clear.
- Trees: 1.05 from the trunk, which keeps the drawings off the pit guard and the fallen leaves.
- Kerb: at least 0.3 off. Sidewalk corners: 0.6 off.

## Pictures (all looked at)
- `shots/contact_placements_1.jpg` and `_2.jpg` show every drawing twice: from 1.6 units eye height on the walk behind its bottom edge, and from above.
- The single frames are in `shots/each/`.
- `shots/contact_clusters.jpg` holds the cluster views: the school (3 on the walk, 1 from the road, 1 from over the yard), the firehouse from the road, the park walk (eye and above), the court, and the three stoop streets from the road.
- `shots/map.png` shows where each number is (numbers = `n` in placements.json).

## Tests on out/park_index.html
- `smoke.py 8`: no page errors, exit 0.
- `test_lead.py`: ALL PASS.

## Not as asked / weak
- **Hopscotch size.** The hopscotch on the sheet is 441 x 514 px, so at 2.6 units long it is 2.2 wide. Making it 1.0 x 2.6 would stretch it, and at the sheet's aspect it does not fit the 2.15 sidewalk with margin. So it lies in the school yard at its own aspect, inside the gate, rather than on the sidewalk.
- **Distance.** At 0.7 to 1.4 units the drawings read clearly up close. From 8 or more units down a street they are small spots, which is right for real chalk but they are not landmarks.
- **Basketball.** The chalk basketball lies about 1 unit from the court's real ball card (a nice pairing, but they do sit side by side).
- **Template changing.** m45.html changed under me during the work (12:23). I re-surveyed: every dumped solid, lot and tree is the same, and so are the placements. The final out/ is built from m45 with md5 in work/m45.md5.
- **Bytes added:** 845,919 to the page (the atlas as base64 is about 841 KB; code and data about 5 KB).
