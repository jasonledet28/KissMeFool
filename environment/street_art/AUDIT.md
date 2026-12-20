# Audit: every object kind in the street scene (outside facades, characters, vehicles, graffiti, interiors)

Photos: `shots/before/` (m32 build) and `shots/after/`. "Sheet" = the owner's drawing, cut. "Old" = built in code.

| kind | count | before | now |
|---|---|---|---|
| lamp posts, 3 styles | 115 | OLD: 3D cylinders/boxes, white | **sheet 4627199a cards**, grey-green posts, yellow lamps, 4.3 to 4.6 units tall |
| fire hydrant | 7 | OLD 3D | **sheet card**, rust orange, gold cap |
| litter bins: trash, recycling, wheeled (2 drawings), wire basket | 8 spots | OLD 3D | **sheet cards**, greens / tan / stone |
| NEWS box, FREE box, crown box | 2 each | OLD 3D with typed Georgia faces | **sheet cards** (the sheet's own lettering) |
| traffic cone, barricade, steam vent | 3, 2, 2 | OLD 3D | **sheet cards**, rust and white stripes |
| USPS box, MAIL box | 3, 2 | OLD 3D, typed MAIL | **sheet cards** |
| parking meter, P kiosk | 6, 2 | OLD 3D | **sheet cards** |
| bike rack, parked bicycle | 3, 3 | OLD 3D tubes | **sheet cards** (wheels and frame see-through) |
| subway entrance | 1 | OLD 3D, typed "Subway" | **sheet card**, green globes |
| street trees (7 types), park trees (40), cemetery trees (58) | 986 cards | sheet 7797096a cards (crown, branches, trunk). Soft because the sheet is a small screenshot | unchanged |
| iron guard round the "leafy" street tree | about 1 tree in 7 | OLD: 3D dark boxes | **the hoop guard drawn under that tree on the tree sheet**, as a card |
| fallen petals / falling leaves by two tree types | 4 per tree | OLD: small flat-coloured blobs | unchanged, GAP (below) |
| ground leaves on the pavement (the "green slab") | 5 per tree | OLD: generated lens shapes | **hidden** |
| signs s01 to s11, name blades | 105 + 18 | sheet cdfdc669, white | sheet, **coloured** |
| lot fences (10 types) | 471 panels | sheet db409a47, coloured | unchanged |
| cemetery fence | 4 sides | OLD: thin generated ink lines | **sheet fence type 1 panels** |
| Prospect Park West fence | 135 panels | thin arrow picket, owner-approved 19 Dec | unchanged |
| gravestones, mausoleums | 10 + 10 designs | sheet cards, white; they faced the map's centre, not the camera | sheet, **pale stone tint; now face the camera** |
| basketball hoops, ball | 2, 1 | sheet 2cd5f592, white; a line when seen from the side | sheet, **coloured; now face the camera** |
| cemetery gate arch | 1 | OLD: white 3D slab with dashed lines | unchanged, GAP |
| Grand Army Plaza arch | 1 | OLD: white 3D box | unchanged, GAP |
| playgrounds (3), ballfields (2), court lines, park walks | | OLD: ground ink lines only | unchanged, GAP |
| "Grand Army Plaza", "Prospect Park" floating labels | 2 | typed Georgia | unchanged, placeholder |

## Gaps (nothing drawn by the owner; nothing invented)
- Cemetery gate and the Grand Army Plaza arch: white 3D shapes. The fence sheet has two gates (types 4 and 9) that could stand at the cemetery if the owner agrees.
- Playground equipment (swings, climbing frame, sandbox), ballfield backstops, benches, planters, bollards, bus shelters: no outdoor drawing. Benches and planters are not in the game at all.
- Tree-pit guards sheet c8703b43: drawn from above; an upright card needs the hidden back half. Only the tree sheet's own flat hoop guard is used.
- Fallen petals and leaves: left as they are.
- ONE WAY: the sheet's lettering is garbled; still not placed.
- Trees: the only tree sheet is a 1598 px screenshot, so trunks and guard are soft close up. A full-size export would fix that with no code change.
