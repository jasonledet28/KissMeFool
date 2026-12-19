# Animation list: The Scribble: Map Pieces

Animation lead, 2026-12-19. A planning list only. No game code is changed by this document.

## At a glance

| | Count |
|---|---|
| Animation types on this list | **88** |
| ✅ Work with today's parts | **49** |
| 🟡 Work, but limited (rigid arms and legs, drawn-in faces) | **31** |
| 🔴 Need new art | **8** |
| Already built for the rabbit | 10 (walk, trot, start, stop, turn, idle breathe, weight shift, look around, talk, wave). Blink and nod are built into those; blink waits on your OK |
| Must have for a first playable | 24, in 10 build steps; 10 of them are the ones already built |
| Should have / nice to have | 39 / 25 |

**How to read the marks**

- ✅ **Today**: the cut parts we have can do it properly.
- 🟡 **Limited**: it reads, but as a paper-puppet version. The usual reasons: arms and legs are one stiff piece (no elbow, no knee), faces are drawn into the head (no closed eyes, no open mouth), and parts exist for the front view only.
- 🔴 **New art**: it can't be done without a drawing that doesn't exist yet. The missing drawing is named.

**Pri** column: **M** = must have, **S** = should have, **N** = nice to have.
**Who** column: **All** = one animation shared by everyone as it is. **Var** = shared, but some characters need their own version (section 4). **Own** = belongs to one character or group.

Covered here: the 19 characters that are cut into parts (the rabbit plus the 18 in `agent_parts2`), the cemetery mice, the couple at the arch and the pigeons. The rest of the 33-person street cast has no cut parts yet (question 1).

---

## 1. Master table

### A. Moving

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Walk | Feet plant and don't slide, body dips each step, arms swing opposite, head a beat late | Any walker moving at normal speed | Loop | 0.5 s a cycle | Legs, feet, body, arms, hands, head | ✅ Today (built) | M | Var |
| 2 | Stroll | The walk, slower and looser, with glances to the side | Park paths, older characters, walkers near a shop window | Loop | 0.7 s a cycle | Same as walk, plus head | ✅ Today | S | All |
| 3 | Hurry / trot | Quicker steps with a little air between them, body leans in | Walker above about 1 unit a second, "running late" characters (Mabel) | Loop | 0.45 s a cycle | Same as walk | ✅ Today (built) | M | Var |
| 4 | Run | Big lean, arms pump, both feet off the ground each step | Chasing a hat, fleeing rain, kids in the playground | Loop | 0.35 s a cycle | Same as walk | 🟡 Limited: no knees, so it is a fast stiff-legged scamper, not a real run | N | Var |
| 5 | Start walking | First step is short, lean grows in | Walker sets off after standing or talking | Once | 0.25 s | Whole figure | ✅ Today (built) | M | All |
| 6 | Stop | Feet come to rest under the hips, body rocks back a touch, arms swing on and settle | Walker reaches a kerb, a talk starts | Once | 0.4 s | Whole figure | ✅ Today (built) | M | All |
| 7 | Turn | The card flips through edge-on, like a paper figure turned over | Walker reverses at the end of a path | Once | 0.22 s | Whole card | ✅ Today (built) | M | All |
| 8 | Back away | Two or three short steps backward, body leaning back | Scribble walks straight into them, a car passes close | Once | 0.6 s | Legs, feet, body, arms | ✅ Today | S | All |
| 9 | Sidestep | A quick shuffle to one side, feet close together | Making room for the scribble on a narrow sidewalk | Once | 0.5 s | Legs, feet, body | ✅ Today | S | All |
| 10 | Walk away (back view) | The walk, seen from behind | Walker heading away from the camera | Loop | 0.5 s a cycle | Today: the whole back drawing bobs as one card | 🔴 New art: back-view parts (head, body, arms, legs from behind). Until then the back view slides with no leg movement | S | Var |

### B. Standing

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 11 | Idle breathe | Body rises and falls a hair, head follows late, arms open slightly | Always on when standing | Loop | 3.2–4 s | Body, head, arms | ✅ Today (built) | M | All |
| 12 | Weight shift | Hips slide over one foot, the other leg relaxes | Every 4–9 s while standing | Once | 0.7 s | Body, legs | ✅ Today (built) | M | All |
| 13 | Look around | Head tips left or right and holds | Every 1.5–5 s while standing or strolling | Once | 0.35 s then hold | Head | ✅ Today (built) | M | All |
| 14 | Blink | Eye dots squash shut and open, sometimes twice | Every 2–6 s, and just before speaking | Once | 0.14 s | Eye dots | 🟡 Limited: eyes are drawn into the head; works if you OK cutting the eye dots out (question 2). Otherwise needs a closed-eyes drawing | M | Var |
| 15 | Wait at a crossing | Stops at the kerb, looks one way then the other, rocks on the feet | Walker held at a crossing while a car or bike passes | Loop | 2–3 s | Head, body, feet | ✅ Today | M | All |
| 16 | Fidget | Toe taps, an arm swings, a small bounce on the heels | A long wait at a crossing, or waiting for a delivery | Once | 1 s | One foot, one arm, body | ✅ Today | S | All |
| 17 | Check watch / phone | Arm bends up in front, head tips down to look | Impatient or waiting characters | Once | 2 s | Arm, hand, head | 🔴 New art: a bent arm, and a phone if wanted | N | Var |
| 18 | Stand guard | Feet apart, arms a little out, slow head sweep | Pepper on the stoop, the horned gatekeeper | Loop | 4 s | Body, arms, head | ✅ Today | N | Own |

### C. Talking

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 19 | Notice and face the scribble | Flips to face front, small lean toward the scribble, a blink | Scribble comes into talking range | Once | 0.4 s | Whole card, head | ✅ Today | M | All |
| 20 | Talk gesture | Mouth line beats on syllables, one arm makes small beats, head nods on the stress | While that character's speech bubble is open | Loop | Phrases of 0.9–2.5 s | Mouth, head, one arm, hand | 🟡 Limited: the mouth only moves if you OK cutting the mouth line (question 2); there is no open-mouth drawing. Built for the rabbit | M | Var |
| 21 | Nod | Head dips forward once or twice | "Yes", thanks, agreeing | Once | 0.4 s | Head, body a touch | ✅ Today (built into talk) | M | All |
| 22 | Shake head | Head rocks left, right, left | "No", "not yet", wrong item | Once | 0.8 s | Head | 🟡 Limited: the head can't turn, so it is a side-to-side tilt, like a metronome | S | All |
| 23 | Shrug | Both arms lift outward, body rises, head sinks, then drop | "Don't know", "either will do" | Once | 0.8 s | Arms, hands, body, head | 🟡 Limited: no shoulders or elbows, so the straight arms swing out | S | All |
| 24 | Point | One arm swings up straight toward a place and holds | Giving directions: "the arch is past the trees" | Once, with a hold | 1.2 s | One arm, hand, body lean | 🟡 Limited: straight arm, and the hand is an open hand, not a pointing finger | S | All |
| 25 | Listen | Still, head tipped toward the speaker, slow blinks, the odd small nod | The other half of a talk; the couple with each other | Loop | 3 s | Head | ✅ Today | S | All |
| 26 | Call over | A small hop and a short wave, repeated | A mission giver with something to ask, scribble nearby | Loop with pauses | 1.5 s every 4 s | Body, one arm, hand | 🟡 Limited: straight-arm wave | M | All |

### D. Greeting and feeling

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 27 | Wave | Arm dips, swings up high, the hand waggles three times, lowers | Scribble passes a friendly character; start of a talk | Once | 2.7 s | One arm, hand, body, head | 🟡 Limited: no elbow, so it is a straight-arm swing with a wrist waggle. Built for the rabbit | M | Var |
| 28 | Big wave | Both arms up, whole body sways side to side, a little hop | The couple at the arch, friends who already know the scribble | Once | 2 s | Both arms, hands, body, feet | 🟡 Limited: straight arms | S | Var |
| 29 | Hat tip | Hand rises to the hat, the hat lifts and tilts, sets back down | Greeting, in place of a wave | Once | 1.2 s | Hat (or crown), one arm, head | 🟡 Limited: only the cowboy, the man with hat and the princess (crown) have a cut hat; the straight arm reaches near the brim, not onto it | N | Own |
| 30 | High five | One arm shoots up straight and holds, then a small recoil | Characters who ask for one in their lines | Once | 1 s | One arm, hand, body | 🟡 Limited: straight arm | N | All |
| 31 | Excited / happy bounce | Two or three quick hops on the spot, arms out, hands flutter | Mission item returned, good news in a talk | Once | 1 s | Whole figure | ✅ Today | M | All |
| 32 | Cheer | Both arms fling straight up, one jump, land with a bounce | Mission finished, map piece found nearby | Once | 1.2 s | Both arms, hands, body, legs | ✅ Today | S | All |
| 33 | Clap | Arms swing in so the hands meet in front of the body, three or four times | After a busker's song, mission success | Once | 1.2 s | Both arms, hands | 🟡 Limited: stiff arms meet low, at the belly | N | All |
| 34 | Laugh | Body shakes in quick small bounces, head tips back | Funny talk lines | Once | 1 s | Body, head, arms | 🟡 Limited: no open mouth or squeezed-shut eyes, so the body does all the laughing | S | All |
| 35 | Surprised | A small jump, arms pop out, head jerks up, freeze, settle | Scribble appears suddenly, pigeons burst up, a horn | Once | 0.6 s | Whole figure | 🟡 Limited: no wide eyes or "o" mouth | S | All |
| 36 | Sad / droop | Head sinks and tips down, arms hang in, slow breathing | Lost item (Mabel before the crown), Drizzle the cloud | Loop | 4 s | Head, body, arms | 🟡 Limited: the mouth can't turn down | S | All |
| 37 | Scared | Leans back, arms up and out, a fast tremble | The ghost passes, a car too close | Once or loop | 1 s | Body, arms, head | 🟡 Limited: no frightened face | N | All |
| 38 | Angry stomp | One foot lifts and slams, body drops, arms stiff at the sides | Grumble; Pepper when the stoop is crowded | Once | 0.7 s | One leg, foot, body, arms | ✅ Today | N | All |
| 39 | Thinking | Head tips, looks up, one foot taps | Before a mission giver answers; counting | Once | 1.5 s | Head, foot | 🟡 Limited: no hand-on-chin without a bent arm | N | All |
| 40 | Sleepy nod-off | Head sinks slowly, snaps up, sinks again | Characters on a quiet block, the old tortoise | Loop | 3 s | Head, body | 🟡 Limited: eyes stay open unless there is a closed-eyes drawing | N | All |
| 41 | Yawn | Head tips back, mouth opens wide, arms stretch | Same, and early-morning characters | Once | 1.8 s | Head, mouth, arms | 🔴 New art: an open mouth and closed eyes | N | Var |

### E. Dance

You asked for dance by name, so it has its own group. Every dance loops to a beat; one bar is about 1 s (two beats a second).

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 42 | Two-step sway | Step left, feet together, step right, feet together. Body tips with each step, arms swing loosely, head bobs on the beat | Near Stella's speaker when she stops; a party at the arch | Loop | 2 s (2 bars) | Legs, feet, body, arms, hands, head | ✅ Today. Rigid legs suit it: it is a side shuffle | S | All |
| 43 | Bounce and arms-up groove | Bounces on both feet to the beat, arms pump straight up in turn | The bigger moment: mission success, the chorus | Loop | 1 s | Body, both arms, hands, head | ✅ Today | S | All |
| 44 | Twirl | The card flips all the way round once, arms out, lands with a bounce | Every few bars inside a dance, as an accent | Once | 0.6 s | Whole card, arms | ✅ Today | N | All |
| 45 | Victory dance | Cheer, twirl, two bars of the groove, back to idle | Mission finished, played by the giver | Once | 3 s | Whole figure | ✅ Today (made from 32, 43, 44) | S | All |
| 46 | Head bob to music | Stays put, head and one foot keep the beat | Any walker passing within earshot of music, without stopping | Loop | 1 s | Head, one foot | ✅ Today | N | All |
| 47 | Robot dance (Bolt) | "The robot": arms snap between right angles one at a time, head clicks side to side, freeze, repeat. The antenna boings after each freeze | Same triggers as 42, for the robot | Loop | 2 s | Arms, hands, head, antenna, body | ✅ Today. Stiff limbs are the joke | S | Own |
| 48 | Skeleton rattle dance (Bones) | Knees and elbows knock in and out, ribcage shimmies against the pelvis, skull bobs | Same triggers, for the skeleton; also the cemetery | Loop | 1 s | Every bone | ✅ Today. The only character with elbows and knees, so the best dancer we have | S | Own |
| 49 | Ghost swirl (Boo) | Sways in a slow figure of eight, tips side to side, the hem trails behind, one full spin | Same triggers, for the ghost | Loop | 3 s | Whole piece | ✅ Today | S | Own |
| 50 | Duck waddle-shuffle | Wide rock from foot to foot, body wags behind, head stays level, both arms flap on the beat | Same triggers, for the duck | Loop | 1 s | Body, head, legs, feet, arms | ✅ Today (the duck has knee pieces) | S | Own |

**What art would make dance better:** a bent arm and a bent leg (real elbows and knees, so hands can go to hips and knees can dip), a happy closed-eyes face and an open-mouth smile, and small music-note drawings to float above dancers. Other flavours cost nothing and can be added as tuning, not as new animations: the mushroom's heavy cap bob, the astronaut's slow moon-bounce, the skirts swishing on the cat and the two girls, hats bouncing on the cowboy and the man with hat.

### F. Action

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 51 | Jump | Sinks a little, arms swing back, springs up with arms high, lands with a dip | Excitement, playground kids, reaching for something | Once | 0.7 s | Whole figure | 🟡 Limited: no knees, so the crouch is the body sliding down over the legs a few pixels | S | All |
| 52 | Hop | A small quick lift and land, no wind-up | Inside happy bounce, call over, dance | Once | 0.3 s | Body, legs, feet | ✅ Today | M | All |
| 53 | Pick up | Leans over, one arm reaches down, the item pops up into the hand | Counting-mission giver gathering items; picking up a dropped thing | Once | 0.9 s | Body, one arm, hand | 🟡 Limited: no waist or knees to bend, so the reach is short and the item has to jump the last bit | N | All |
| 54 | Give / hand over | One arm swings out toward the scribble with the item at the hand, holds, lets go | Brock hands over the kale; every reward | Once | 1 s | One arm, hand, body lean, the item | 🟡 Limited: straight arm, and the hand can't close on the item (the item is drawn over the hand) | M | All |
| 55 | Receive | Arm out, the item arrives, arm pulls in, a happy bob | Hand-in of a mission item (crown, kale, tooth) | Once | 1 s | One arm, hand, body, the item | 🟡 Limited: same as give | M | All |
| 56 | Carry | Item rides at one hand; that arm stays forward and swings less while walking | Brock with the bag before pickup; Mabel with her crown after | Loop (over the walk) | — | One arm, hand, the item | ✅ Today (needs the item drawings already on the missions list) | S | All |
| 57 | Count | Taps the air at each item with a nod: "one, two, three…" | The five-wishes hand-in | Once | 0.5 s an item | One arm, hand, head | 🟡 Limited: counts by pointing and nodding. Counting on fingers needs hand drawings with 1 to 5 fingers up | S | All |
| 58 | Read a sign | Stops, head tips up to the sign, holds, small nods (Bolt's mouth moves) | Bolt's sign walk; any walker pausing at a board | Once, with a hold | 2–3 s | Head, body, mouth | 🟡 Limited: reads properly from front or side. Facing away uses the still back drawing | S | All |
| 59 | Search | Head tips left and right, flips to look the other way, shuffles a step | A giver who has lost something, before the mission is done | Loop | 3 s | Head, whole card, feet | ✅ Today | S | All |
| 60 | Sit | Seated on a bench or stoop, legs forward, idle on top | Benches, stoops, the couple's "sit with us" | Loop | — | Body, head, arms | 🔴 New art: bent sitting legs (or a seated lower half) for each character | N | Var |
| 61 | Bump reaction | Rocks back, arms fling out, one step back, settles, then looks at the scribble | Scribble walks into a character | Once | 0.6 s | Whole figure | ✅ Today | M | All |
| 62 | Dodge | A sharp hop back from the kerb, arms up, then a look after the car | A car or bike passes close while they stand at the kerb | Once | 0.5 s | Whole figure | ✅ Today (made from back away and surprised) | S | All |
| 63 | Play an instrument | Strums or plays while standing; head keeps the beat | Stella's Sunday set, musician mice | Loop | 1 s | Arms, hands, head | 🔴 New art: the instrument, and a bent arm to hold it | N | Own |

### G. Riding

Riders are 9 bike riders and 6 board or scooter riders.

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 64 | Bike: pedal | Feet follow the pedals round, hands on the bars, body leans forward | Bike moving under power | Loop | Tied to wheel speed | Legs, feet, arms, body | 🟡 Limited: no knees, so the legs slide up and down like pistons rather than bend | M | Var |
| 65 | Bike: coast | Feet level and still, light body bob, breathing returns | Bike rolling downhill or slowing | Loop | — | Body, head | ✅ Today | M | All |
| 66 | Bike: stop, foot down | Slows, one leg drops straight to the ground, body upright | Red light, stop line, a talk with a rider | Once, with a hold | 0.5 s | One leg, foot, body | ✅ Today | S | Var |
| 67 | Board: push | Back foot reaches down, kicks back along the ground, returns to the deck | Every 1.4 s or so on a skateboard | Once, repeating | 0.5 s | One leg, foot, body, arms | 🟡 Limited: stiff push leg, the body dips to reach the ground | S | Var |
| 68 | Board: roll and balance | Arms out a little, slow sway, both feet on the deck | Between pushes | Loop | 1.7 s | Arms, body | ✅ Today | S | All |
| 69 | Scooter: kick | Front foot stays on the deck, back leg kicks, hands stay on the bar | Every 1.5 s on a scooter | Once, repeating | 0.5 s | One leg, foot, body | 🟡 Limited: stiff push leg | S | Var |
| 70 | Scooter: roll | Both feet on, slight lean, hands on the bar | Between kicks | Loop | 1 s | Body | ✅ Today | S | All |
| 71 | Mount and dismount | Steps on or off the bike, board or scooter | Only if riders ever get off (today they never do) | Once | 0.8 s | Whole figure | 🟡 Limited: no leg swing over a saddle; it would be a hop on with a card flip | N | Var |
| 72 | Rider's wave / bell | One hand leaves the bars for a short wave, or flicks at the bell | A rider passes the scribble | Once | 1 s | One arm, hand | 🟡 Limited: straight arm | N | All |
| 73 | Board hop (ollie) | Rider and board hop together over a crack, arms up | A skater showing off now and then | Once | 0.5 s | Whole figure and board | ✅ Today | N | Own |

### H. Special characters

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 74 | Ghost float | No walk. Bobs up and down, glides, the body hangs back like cloth and swings forward on a stop | All of the ghost's moving and standing | Loop | 1.6 s | The one piece (tilt, bob) | ✅ Today | M | Own |
| 75 | Ghost talk and wave | Talk is a head bob; the wave is a side-to-side tip, with no arms | Ghost talks or greets | Loop / once | 1–2 s | The one piece | 🟡 Limited: one piece, no arms, no mouth | S | Own |
| 76 | Robot stiff walk | Moves in clicks: holds at each step, arms move in jerks, no soft head lag | All of the robot's walking | Loop | 0.6 s a cycle | Legs, feet, arms, head | ✅ Today | S | Own |
| 77 | Robot antenna boing | The antenna springs back and forth after every stop, turn or nod | On top of the robot's other animations | Once | 0.5 s | Antenna | ✅ Today (the antenna is cut) | N | Own |
| 78 | Skeleton rattle walk | A proper bent-knee walk, ribs rocking against the pelvis, a slight clatter in every bone | All of the skeleton's walking | Loop | 0.5 s a cycle | Every bone | ✅ Today | S | Own |
| 79 | Skeleton falls apart | Bones drop into a heap, pause, hop back into place | Scribble bumps the skeleton (in place of 61) | Once | 1.6 s | Every bone | ✅ Today | N | Own |
| 80 | Duck waddle | Wide body rock, short steps, head stays level | All of the duck's walking | Loop | 0.5 s a cycle | Body, head, legs, feet | ✅ Today | S | Own |
| 81 | Astronaut moon-walk | Slow heavy steps with a bigger bounce; the helmet doesn't nod | All of the astronaut's walking | Loop | 0.6 s a cycle | Legs, boots, body | ✅ Today | N | Own |
| 82 | Mushroom cap wobble | The heavy cap rocks a beat after every step and stop | On top of the mushroom's walk and idle | Loop | — | Cap | ✅ Today | N | Own |
| 83 | Skirt, hat and crown follow | Skirt swishes behind the hips; hat or crown bounces a beat late | On top of walks, jumps and dances | Loop | — | Skirt (cat, curly girl, girl with flower), hat (cowboy, man with hat), crown (princess) | ✅ Today (these pieces are cut) | S | Own |
| 84 | Dog ears and tail | Ears flop after each step and nod; tail wags when happy | On top of the dog's other animations | Loop | 0.3 s a wag | Ears, tail | 🔴 New art: a head without ears plus the two ears, and a tail (none is drawn) | N | Own |
| 85 | Cat tail and stoop sit | Tail flicks when annoyed; sits upright on the stoop | Pepper guarding the stoop | Loop | 1 s | Tail, legs | 🔴 New art: a tail (none is drawn) and a sitting pose | N | Own |
| 86 | Mice scurry | Fast tiny hops, the whole mouse tips forward, stop, look, go again | Cemetery mice on their paths | Loop | 0.2 s a hop | The whole drawing as one card | 🟡 Limited: the mice are whole drawings, not cut parts. Cut parts would give legs, tail and ears | S | Own |
| 87 | Couple at the arch | The two sway gently, lean toward each other, wave back together | Standing at the arch; scribble approaches | Loop / once | 4 s / 2 s | Today: one whole drawing | 🔴 New art: the couple cut into parts, as the others are (at least each head and one waving arm) | S | Own |

### I. World reactions

Most reactions reuse an animation above. Only the new one is numbered.

| # | Animation | What it looks like | When the game plays it | Loop / once | Length | Parts that move | Mark | Pri | Who |
|---|---|---|---|---|---|---|---|---|---|
| 88 | Watch the scribble pass | Head tips toward the scribble and follows it for a moment, then returns | Scribble passes within a few steps without stopping | Once | 1.5 s | Head, body a touch | ✅ Today | M | All |
| — | Pigeons burst up nearby | Plays **Surprised** (35), then **Look around** (13) | Pigeons scatter within a few steps | — | — | — | Reuse | S | All |
| — | Car horn or close pass | Plays **Dodge** (62) | Car or bike passes close | — | — | — | Reuse | S | All |
| — | Scribble blocks the way | Plays **Stop** (6), **Fidget** (16), then **Sidestep** (9) | Scribble stands in a walker's path | — | — | — | Reuse | S | All |
| — | Music nearby | Plays **Head bob** (46) or a dance (42–50) | Stella's speaker in earshot | — | — | — | Reuse | S | All |
| — | Rain | Hunch and **Hurry** (3) work today. An umbrella or a raised hood is 🔴 new art (the umbrella, and an arm to hold it) | Only if rain is added; today it is only mentioned in talk lines | — | — | — | Not counted | N | All |

**Dropped as not making sense for this game:** fighting, falling over and getting hurt, crying, swimming, climbing, crawling, driving a car, and a death or defeat animation. Nothing in the missions fails or hurts.

**Pigeons** already have their own three animations in the game (head-bob walk, peck, wing-beat take-off), so they are not on this list.

---

## 2. Priority and build order

### Must have for a first playable (24 animations, 10 steps)

Build in this order. Steps 1, 2, 4 and 5 exist for the rabbit and need rolling out to the other characters, not inventing.

| Order | Animation | Why first |
|---|---|---|
| 1 | Idle breathe, weight shift, look around (11, 12, 13) | Nobody should ever stand frozen |
| 2 | Walk, hurry / trot, start, stop, turn (1, 3, 5, 6, 7) | Most of the cast walks all the time |
| 3 | Blink (14) | Cheapest way to make them look alive; needs your OK on cutting the eyes |
| 4 | Notice and face the scribble, talk gesture, nod (19, 20, 21) | Talking is the main way the player meets characters |
| 5 | Wave (27) | Already built; characters' lines promise waves |
| 6 | Ghost float (74) | The ghost has no legs and can't use the walk at all |
| 7 | Bike pedal and coast (64, 65) | 9 riders are on the street from the first minute |
| 8 | Wait at a crossing (15) | Walkers already stop for cars; today they freeze |
| 9 | Watch the scribble pass, bump reaction (88, 61) | The world should answer the player |
| 10 | Call over, give, receive, hop, happy bounce (26, 54, 55, 52, 31) | The whole mission loop: ask, hand over, take back, be pleased |

### Should have (39)

| Order | Group | Animations |
|---|---|---|
| 11 | Dance (you asked for it) | Two-step sway (42), bounce and arms-up groove (43), victory dance (45), then the four character dances: robot (47), skeleton (48), ghost (49), duck (50) |
| 12 | Character walks | Duck waddle (80), robot stiff walk (76), skeleton rattle walk (78), skirt, hat and crown follow (83), ghost talk and wave (75) |
| 13 | Boards and scooters | Board push and roll (67, 68), scooter kick and roll (69, 70), bike stop with foot down (66) |
| 14 | Talk extras | Shake head (22), shrug (23), point (24), listen (25) |
| 15 | Feelings | Cheer (32), laugh (34), surprised (35), sad / droop (36), big wave (28) |
| 16 | Mission actions | Carry (56), count (57), read a sign (58), search (59), jump (51) |
| 17 | Street manners | Stroll (2), back away (8), sidestep (9), fidget (16), dodge (62) |
| 18 | Needs a decision or art first | Mice scurry (86), couple at the arch (87), walk away in back view (10) |

### Nice to have (25)

Run (4), check watch / phone (17), stand guard (18), hat tip (29), high five (30), clap (33), scared (37), angry stomp (38), thinking (39), sleepy nod-off (40), yawn (41), twirl (44), head bob to music (46), pick up (53), sit (60), play an instrument (63), mount and dismount (71), rider's wave (72), board hop (73), robot antenna boing (77), skeleton falls apart (79), astronaut moon-walk (81), mushroom cap wobble (82), dog ears and tail (84), cat tail and stoop sit (85). Build these in whatever order the missions and scenes call for them.

---

## 3. Shared as-is, or a version per character

| | How many | Which |
|---|---|---|
| **Shared by everyone as it is** (one animation, every character with arms, legs and a head plays it) | 50 | Everything marked **All**: all of standing except blink, all of talking except the talk gesture, almost all feelings, the two general dances, the actions, coasting and rolling |
| **Shared, but tuned or adjusted per character** | 16 | Marked **Var**. See below |
| **Belongs to one character or group** | 22 | Marked **Own**: the ghost, robot, skeleton, duck, astronaut, mushroom, dog, cat, mice, couple, hat wearers, skaters, the busker |

**What "a version per character" means, by cause**

| Cause | Animations affected | Characters |
|---|---|---|
| Different build (step length, weight, bounce): numbers only, no new drawing | Walk, trot, run | Duck, robot, skeleton, astronaut, mushroom, bear, kids |
| Face cut-out placed per head | Blink, talk gesture, yawn | Every character (each head is different). The astronaut has a visor and no face: no blink or mouth. The ghost has eyes only. The skeleton has eye sockets, not dots |
| Arm side and reach differ | Wave, big wave | Everyone, lightly. The ghost has no arms |
| Fitted to each vehicle | Bike pedal, bike stop, board push, scooter kick, mount | Each rider, because seat height, pedal position and leg length differ |
| Needs its own drawing per character | Back-view walk, sit, check watch / phone | Every character |
| No legs or no arms | All moving, jump, give, receive, point | Ghost: floats instead, gives by tipping toward the scribble |

**Characters that will always be the odd ones out:** the ghost (one piece), the skeleton (extra joints, so everything looks better on it), the astronaut (no visible face), the mice and the couple (whole drawings until they are cut).

---

## 4. New art wish list

The smallest set of drawings that unlocks the most. In order of value.

| # | Drawing | For whom | What it unlocks or fixes |
|---|---|---|---|
| 1 | **A closed-eyes face and an open-mouth face** (or just the eyes and mouth as small pieces) | Each head | Real blink, real talking mouth, yawn; makes laugh, surprised, sleepy and dance read properly. Biggest gain for the least drawing. Not needed for blink and talk if you OK cutting the existing eyes and mouth (question 2) |
| 2 | **One bent arm** (elbow up, hand attached or separate) | One shared drawing for the plain-armed characters; own versions for striped, ringed and bone arms | A proper wave and point; hand on chin (thinking), check watch, hat tip that reaches the hat, hands on hips for dance, holding an instrument or umbrella |
| 3 | **One bent leg** (knee forward) | One shared drawing for plain legs; own versions for striped legs | Real pedalling, board push, a crouch before a jump, sitting (two bent legs), pick up, a real run |
| 4 | **Back-view parts** | Each character (body and head from behind; plain arms and legs can be reused) | Characters walking away stop sliding as a still card |
| 5 | **The couple cut into parts** | The couple | Their wave back, lean, sit, talk |
| 6 | **Three extra hands**: pointing, holding (closed), counting fingers | One shared set, since hands are shared | A clear point, a hand that really holds the kale or crown, counting on fingers |
| 7 | **Mice in parts** (one shared mouse body with swappable heads, if their bodies match) | 30 mice | Legs, tail and ear movement; lets them use the shared animations |
| 8 | **Small extras** | Dog: tail, separate ears. Cat: tail. Props: phone, umbrella, instrument, music notes | The dog and cat flavour, rain, busking, dance sparkle |

Items 2, 3 and 6 follow your sharing rule: plain parts are drawn once and shared, striped parts stay unique.

---

## 5. Open questions

Each can be answered in one line.

1. Only 19 characters are cut into parts, but 33 walk the street. Should the other 14 be cut too, or share whole-card animation (bob and tilt only) for now?
2. May the eye dots and mouth line be cut out of each head so they can blink and talk? (Yes unlocks blink and talk today with no new art.)
3. Is a straight-arm wave acceptable for the first playable, or should we wait for the bent arm?
4. Side view: use the front parts walking sideways (animated), or keep today's traced side drawing (not animated)?
5. Dance: where does it happen first? Stella's speaker, mission success, or a party at the arch?
6. Should dancing characters stop walking to dance, or only those already standing nearby?
7. Do riders ever get off? If not, mount and dismount are dropped.
8. Do characters ever sit (benches, stoops)? If not, sitting art is dropped.
9. Is rain planned? If not, the umbrella and rain reactions are dropped.
10. Should the mice be cut into parts, or stay as whole drawings that hop?
11. Should the couple be cut into parts so they can wave back, as other characters' lines promise?
12. Walk speed: keep the current bouncy pace (most characters trot), or slow adults to a calm stroll?
13. Should the scribble itself get new animations (it has a bump squash today), or is this list for the street characters only?
14. Should the skeleton fall apart when bumped, or is that too much for a quiet street?
15. Counting: is point-and-nod counting enough, or do you want fingers drawn?
