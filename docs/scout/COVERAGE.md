# Scout coverage

| Area | Views | Build | Looked at | Notes |
|---|---|---|---|---|
| Street faces, Carroll to 3rd, both blocks, both sides (24 faces x 9 views) | 216 | final33 | all | shots/p1/st_* |
| Same on final34 | 216 | final34 | Carroll, Garfield, part of Montgomery so far | shots/q1/st_* ; rest in progress |
| Along each street block, both directions | 24 | final33 | all | shots/p1/al_* |
| Avenue faces 7th, 8th, PPW, 5 blocks, both sides | 90 | final33 | about 80 | shots/p1/av_* |
| Same on final34 | 90 | final34 | 7th and 8th samples | in progress |
| Along each avenue block, both directions | 30 | final33 | most | |
| Junctions (18, two views each) | 36 | final33 | 7th Ave row and two of 8th only | the other raised views landed inside buildings; redone on final38 below |
| PPW lots: rear from the park walk, six street walks | 27 | final33 | sample of 12 | shots/p2/lot* |
| Park: east and west sweeps every 16 units | 38 | final33 | 18 | |
| Playgrounds (3), ballfields (2), basketball court | 22 | final33 | 12 | |
| Park walk (spine) both ways | 18 | final33 | 9 | |
| Plaza arch, Carroll apron, graffiti wall | 13 | final33 | 9 | |
| Cemetery: four rows of views, edges, front fence, gate | 46 | final33 | 24 | looks right; gate is old art |
| Walkers: 18, front / side / back / near / talking | 90 | final34 | all | shots/p3/p* |
| Bike riders: 9, same five views | 45 | final34 | all | bk08 was off the map when shot |
| Skateboards and scooters: 6, front / side / back | 18 | final34 | all | |
| Mice: 30, five views | 150 | final34 | first 6 only | TO DO: the other 24 |
| Birds: 20, front / side | 40 | final34 | first 10 | several shots too close; TO REDO |
| Cars: 20, front / side | 40 | final34 | not yet | |
| Movement: 600 s of every walker, car, bike, boarder, mouse logged | - | final33 | yes | sim_final33.json; final34 run in progress |
| Reachability flood-fill from the start | - | final34 | yes | reach.json |
| Idle and talk pose jumps, 18 walkers | - | final33 | yes | idle.json: no pose jump found in the breathing idle; the wave and gesture arms swap in one frame (70+ degrees) |

Added after the first report:
| final38 sweep: 24 street faces x 6, 15 avenue block faces x 4, 18 junctions x 3 or 4 from the road | 268 | final38 | street sheets for Carroll, Garfield, Montgomery; all junction sheets (first 24 at full sheet size) | shots/r1 |
| Furniture: two of each of 21 kinds, close | 42 | final38 | first 28 | all his art now |
| Signs: two of each of 9 kinds, close | 18 | final38 | all | too close for the whole sign; faces look right |
| Mice 6 to 29, front / side / back | 72 | final33 | all | no art fault seen |
| Cars: 20, front / side | 40 | final33 | all | about a third of the shots too close or blocked |
| Landmarks, riders, talk bubble | 13 | final41 | all | shots/h |
| 10-minute movement log | - | final36 | yes | identical to final33 |

Correction: the shots in shots/p3 were taken on final33, not final34 (the browser opened just before final34 appeared). The movement, rig and rider code is the same in final33 to final38 (diffed), and the riders, stuck walker, stuck mouse and floating boarder were re-shot on final38/41.

Not yet checked: each fence type close up and rail line-up (seen at street distance only: no misaligned rail noticed), each tree type close up, final38 street sheets for 1st, 2nd, 3rd and the avenues (shot, not all looked at), final39 to 41 streets, the new graffiti placements, the new map and buttons of final40, 10 of the 20 birds, minimap against the world, title and end screens, phone-size layouts, the walk and turn animation frame by frame in pictures, bird acts, the tooth quest.
