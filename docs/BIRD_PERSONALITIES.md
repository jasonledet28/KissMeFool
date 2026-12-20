# The Scribble: bird personalities

Twenty birds, twenty different ways of noticing the scribble. Design only: no game code was written or changed.

**Owner-specified (build first):** Spike (4) is the aggressive one that flaps and jumps up and down. Ace (19) flies away, then flies back and follows you. Brock (13), "the one with the big hair", tries to make you laugh. I chose bird 13 (broccoli_top) for the big hair: its hair is the biggest shape on the sheet and it is a separate part, so it can shake. The other candidates were 17 (fan crest, reads as feathers, fused to the head) and 1 (fluff ball, fluffy all over, no hair as such).

## Numbers to work from (read from `m25.html`)

| Today | Value |
|---|---|
| Scatter radius | 4 units (1 unit = 1.4 m) |
| Scatter | flies straight away at 5 units/s for 1.6 s, rises to 4 units high, then sinks and walks again |
| Bird walk | 0.7 units/s, turns at random every 1 to 3.5 s |
| Scribble walk | 1.5 units/s |
| Bird size | 0.30 to 0.56 units tall |
| Where birds are | one of each kind, dropped at random walkable spots (sidewalks, park, cemetery); none has a home |
| Already in the world | lamp posts, street trees, hydrants, litter bins, stoops with railings, signs, fences, ground leaves round tree pits, moving cars and bikes, townspeople, cemetery mice. No mailboxes, no parked cars. |

**Rules for all 20**
- "Near" is measured from the scribble. "Standing still" means the scribble has not moved for the stated time.
- Each bird gets a **home spot** and wanders within 6 units of it. It walks back home after its act.
- The signature act replaces today's scatter for that bird. Any bird still does today's scatter if a car or bike comes within 1.5 units.
- At most 3 birds act at once; the others keep idling until one finishes. This stops a crowd of emotes.
- Emotes: one at a time per bird, shown about 1 s.
- Hop = 0.3 units up and down in 0.35 s. "Body tip" = today's peck lean of the whole bird (for birds with a fused head).
- Head tip is kept under 15 degrees on birds 2, 4, 7, 9, 12, 13, 17, 19 (open neck cut) and wing raise under 25 degrees on 7, 12, 17, 19 (open wing edge).

## Summary table

| # | Sheet name | Name | Word | Signature behaviour | Parts used | Build | Needs new |
|---|---|---|---|---|---|---|---|
| 0 | crown_goose | Queenie | Proud | Walks her line and will not go round you; looks back once you have gone | legs, head, crown, wing | M | fixed walking line |
| 1 | fluff_ball | Pom | Shy | Runs behind the nearest tree or lamp post and peeks out | legs, body | M | hide and peek |
| 2 | cap_bird | Skip | Sporty | Lines up beside you and races you to the next lamp post | legs, head, wings | M | run, finish-post pick |
| 3 | stripe_block | Stripes | Sneaky | Creeps after you while you walk; freezes the moment you stop | legs, body | S | nothing |
| 4 | spike_crest | Spike | Fierce | Faces you, flaps both wings and jumps up and down | legs, head, wings | S | hop |
| 5 | spotted_egg | Dot | Pretender | Tucks its legs in and pretends to be an egg; rocks | legs, body, wing patches | S | sit (legs tucked) |
| 6 | glasses_chick | Specs | Curious | Walks up, tilts its head one way then the other, "?" | legs, head | S | head tilt |
| 7 | toucan | Mango | Generous | If you stand still, fetches a leaf and lays it at your feet | legs, head, wing | L | leaf held in beak, stand-still check |
| 8 | scallop_egg | Wobble | Nervous | Runs two circles with sweat drops, then stands dizzy | legs, wings, body | S | nothing |
| 9 | tall_antenna | Stretch | Lookout | Spots you from far away, stretches tall, "!"; nearby birds turn to look | legs, head, antennae, wings | M | stretch, alert to other birds |
| 10 | square_chick | Pin | Guide | Sits on a hydrant or bin and leapfrogs ahead of you, perch to perch | legs, wings, body | L | perch, list of perch spots |
| 11 | owl | Hoot | Sleepy | Sleeps (zzz); one ear twitches; turns slowly to keep you in view | ears, wings, body | S | optional open and shut eye |
| 12 | flamingo | Flora | Aloof | Keeps exactly 5 units from you: you step in, she steps back; you back off, she follows | two legs, head, wing | S | nothing |
| 13 | broccoli_top | Brock | Comedian | Performs gags to make you laugh; new gag if you stay; bow after three | legs, head, hair, wings | L | 5 gag animations |
| 14 | dot_triangle | Confetti | Overjoyed | Runs straight at you, hops three times with a heart, circles you once | legs, body | S | hop |
| 15 | flower_wing | Posy | Sweet | Half of a pair with Mr. Bow: curtsies only when he bows | legs, head, chest patch | M | pair link |
| 16 | bowtie_bird | Mr. Bow | Polite | Half of a pair with Posy: bows to you only when she is beside him | legs, wings, body | M | pair link |
| 17 | fan_crest | Plume | Show-off | Struts beside you in profile, crest tossed back, wing out, star | legs, head with crest, wing | M | strut |
| 18 | scarf_bird | Snug | Chilly | Shivers; shuffles up and leans on you for warmth | legs, head, body | S | follow |
| 19 | aviator | Ace | Daring | Flies away, loops back, flies behind your shoulder for a while | legs, head, cap, wing | M | flee and return, follow in the air |

Build size: S = a day or less with today's parts, M = needs one new shared block, L = needs art or several new animations.

---

## The 20 entries

Each entry: looks, signature (trigger, what, how long, end, cooldown), idle, delight (rare, about once every 3 to 5 minutes, only when the scribble is within 12 units so it gets seen), others, emotes.

### 0. Queenie (crown_goose): proud
The tall goose with three crown feathers. She owns the sidewalk and assumes you know it.
- **Signature: will not go round you.**
  1. She walks a straight line along her block, 8 units each way, slowly (0.5/s), head high, no pecking.
  2. Scribble within 5: she does not look. No reaction at all.
  3. Scribble in her path within 1.2: she stops, head lifts, wing twitches once a second (tapping). Waits as long as it takes. After 4 s, "!".
  4. Scribble steps aside: she walks on without a glance.
  5. Scribble now more than 6 away: she stops, turns and looks back at you for 2 s, then snaps forward if you turn towards her. Cooldown on the look-back: 20 s.
- **Idle:** patrols her line; stops at each end to look over the street.
- **Delight:** a parade. The 2 or 3 nearest ground birds fall in behind her, 0.8 units apart, for 15 s, then drift off.
- **Others:** other birds step out of her way. She stops for cars at the curb and stares at them.
- **Emotes:** "!" only.

### 1. Pom (fluff_ball): shy
A round ball of fluff with no wings and nowhere to put its feelings.
- **Signature: hide and peek.**
  1. Scribble within 6: freezes for 0.4 s.
  2. Runs (1.8/s, quick little steps) to the nearest tree or lamp post within 8 units and stands on the side away from you.
  3. Peeks: slides 0.15 units out and leans 10 degrees, holds 1 s, ducks back. Repeats every 2 to 3 s while you are within 6.
  4. If you walk round the post, it shuffles round to stay opposite you.
  5. Scribble standing still within 3 for 5 s: it comes halfway out and stays out. Heart.
  6. Ends when you are more than 8 away for 3 s; it walks home. No cooldown.
  - No post within 8: it crouches behind its own feet (body squashes 15%) and trembles.
- **Idle:** stands close to a tree pit, pecking (whole-body tip) at the roots.
- **Delight:** peeks out from behind a post at nobody at all.
- **Others:** will hide behind a townsperson who is standing still.
- **Emotes:** sweat drops when it first sees you; heart once it trusts you.

### 2. Skip (cap_bird): sporty
The kid in the baseball cap. Everything is a race, and Skip is always ready.
- **Signature: race you to the lamp post.**
  1. Scribble walking past within 3: Skip runs to stand level with you, facing the way you face. "!".
  2. Picks the next lamp post ahead of you (up to 20 units). Both wings back, leaning forward, 0.6 s.
  3. Runs there at 1.4/s (a touch slower than you, so a straight walk wins).
  4. Skip arrives first: three hops and a wing flap at the post, facing you. You arrive first: Skip skids, sweat drops, then one sporting hop and a star for you.
  5. Scribble stops or turns away for 2 s: Skip stops, looks back, "?", walks home.
  - Cooldown 45 s.
- **Idle:** short sprints between two posts; touches each one with its beak.
- **Delight:** races a passing bike along the sidewalk for one block, loses, hops anyway.
- **Others:** races Confetti if they meet.
- **Emotes:** "!" at the start, star or sweat at the finish.

### 3. Stripes (stripe_block): sneaky
A striped block with feet. Believes that if it stands still it looks like a bollard.
- **Signature: red light, green light.**
  1. Scribble within 5: Stripes stands dead still (no bob, no peck).
  2. Scribble walks away: Stripes creeps after you on tiptoe (0.9/s, small quick leg lifts), staying 2 to 3 units behind.
  3. Scribble stops: Stripes freezes within 0.2 s, mid-step, one leg up. Holds while you are still.
  4. Scribble walks towards it: it stays frozen. At 1 unit it gives up and tips its whole body in a small guilty nod.
  5. Ends after 20 s of following or 10 units from home. Cooldown 30 s.
- **Idle:** stands in a row with the lamp posts, as straight as it can.
- **Delight:** a townsperson walks past it without noticing. Stripes does one very small proud hop.
- **Others:** freezes for cars too.
- **Emotes:** almost none; a single sweat drop if you stare at it for 5 s.

### 4. Spike (spike_crest): fierce
Spiky crest, long neck, short temper. Guards one square of sidewalk as if it were a castle.
- **Signature: flap and jump (owner's example).**
  1. Scribble within 5: turns to face you, head juts forward 10 degrees. Warning.
  2. Scribble within 3: jumps up and down on the spot, both wings flapping hard, 4 hops a burst (hop 0.4 units), pause 0.5 s, again. Surprise burst on the first hop.
  3. Scribble within 1.5: one short charge of 0.8 units towards you, then hops back to its spot. It never touches you.
  4. Scribble still within 3 after 6 s: runs out of puff. Sweat drops, wings droop, glares.
  5. Scribble beyond 5: one last hop, then pecks hard at the ground as if it won.
  - Cooldown 8 s before it can start again. It never flies away.
- **Idle:** paces a 2-unit square; pecks sharply.
- **Delight:** jumps and flaps at a fallen leaf.
- **Others:** warns off other birds within 2 (one hop). Backs down from Queenie. Ignores cars.
- **Emotes:** surprise burst, then sweat drops when tired.

### 5. Dot (spotted_egg): pretender
Half hatched and in no hurry. When worried, Dot goes back to being an egg.
- **Signature: plays egg.**
  1. Scribble within 4: both legs tuck up, the body drops to the ground, wing patches close flat. It is now an egg.
  2. While you are within 4: rocks side to side 6 degrees, slowly. Every 3 s it lifts 0.05 units to check, then drops.
  3. Scribble within 1: it holds its breath. No rocking at all.
  4. Scribble beyond 5 for 2 s: legs pop out, one shake, walks on.
  - No cooldown.
- **Idle:** wanders the grass in the park or cemetery; sits down often.
- **Delight:** falls asleep as an egg and rolls a quarter turn, then wakes with a start.
- **Others:** plays egg for cars and for the cemetery mice as well.
- **Emotes:** zzz in the delight only.

### 6. Specs (glasses_chick): curious
Round glasses, small body, many questions.
- **Signature: comes to study you.**
  1. Scribble within 6: stops, "?".
  2. Walks straight to you (0.9/s) and stops 1 unit away.
  3. Head tilts 15 degrees left, holds 0.8 s, then right, holds 0.8 s. Takes one step sideways and does it again.
  4. Scribble stands still for 3 s: "!" (it has worked you out), one small hop, pecks the ground twice as if writing it down.
  5. Scribble walks: it follows for 4 s at your pace, still tilting, then stops and watches you go.
  - Cooldown 25 s.
- **Idle:** inspects things: a hydrant, a sign foot, a leaf. Tilts at each.
- **Delight:** studies its own reflection in a puddle or a shop window, tilts, gets a surprise.
- **Others:** studies Dot when Dot is being an egg.
- **Emotes:** "?" then "!".

### 7. Mango (toucan): generous
A very large beak with a small bird behind it. The beak is for carrying presents.
- **Signature: brings you a leaf.**
  1. Scribble within 5: watches you, head following.
  2. Scribble standing still for 4 s: Mango walks to the nearest ground leaf (they lie round every tree pit, within 8 units), pecks, and picks it up.
  3. Walks back with the leaf in its beak, head held high. Stops 0.8 units from you.
  4. Head tips down 12 degrees, the leaf is laid at your feet. One step back, waits. Heart.
  5. Scribble walks before the leaf arrives: Mango stops, "?", and keeps the leaf for itself.
  - The leaf stays on the ground. Cooldown 60 s.
- **Idle:** sorts leaves into a small pile at its home spot (up to 5).
- **Delight:** tries to carry two leaves, drops both.
- **Others:** now and then gives a leaf to a townsperson who is standing still.
- **Emotes:** heart on delivery; "?" if you walk off.

### 8. Wobble (scallop_egg): nervous
An egg with wavy lines, as if it were already shaking.
- **Signature: runs in a circle.**
  1. Scribble within 4: surprise burst, both wings out.
  2. Runs two full circles 1 unit wide (2.2/s, about 3 s), sweat drops flying.
  3. Stops facing the wrong way. Dizzy: sways 8 degrees each side for 1.5 s.
  4. Turns round, sees you are still there, and does one more half circle.
  5. Ends after that whatever you do. Stands panting (body squash in and out) for 2 s.
  - Cooldown 12 s.
- **Idle:** walks two steps, looks left, looks right, walks two steps.
- **Delight:** startled by its own shadow; one quick circle.
- **Others:** a passing car sets it off as well, from 3 units.
- **Emotes:** surprise burst, sweat drops.

### 9. Stretch (tall_antenna): lookout
Tall, thin, with three feelers on top. Sees you long before anyone else does.
- **Signature: raises the alarm.**
  1. Scribble within 10 (more than twice the old radius): stretches up (body 12% taller for 0.5 s), feelers quiver, "!".
  2. Turns to face you and keeps facing you as you move.
  3. Every bird within 6 units of Stretch stops and turns to look at you for 1 s. This is the part the player notices.
  4. Scribble within 3: Stretch takes two steps back, never more. Still watching.
  5. Scribble beyond 10: shrinks to normal, both wings flick once (all clear).
  - Cooldown on the alarm: 20 s.
- **Idle:** stands at a street corner, turning slowly, a quarter turn every 3 s.
- **Delight:** raises the alarm for a cemetery mouse or a rolling leaf. The others look, then look back at Stretch.
- **Others:** the neighbourhood's early warning. Looks both ways for cars.
- **Emotes:** "!" only.

### 10. Pin (square_chick): guide
A small square bird with three pins on its head. Likes to be on top of things.
- **Signature: leapfrogs ahead of you.**
  1. Pin sits on a perch: a hydrant, a litter bin or a stoop railing.
  2. Scribble within 5: hops down to the ground in front of you, hops twice, both wings out.
  3. Flies low (1 unit high, 4/s) to the next perch ahead in the direction you are walking, up to 15 units on. Lands, turns, waits for you.
  4. You reach it (within 3): it goes on to the next. Up to 4 perches.
  5. You go another way or stop for 6 s: "?", then it flies back to its first perch.
  - After the fourth perch: star, one flap, done. Cooldown 60 s.
- **Idle:** on its perch, shuffling a quarter turn now and then; stretches one wing.
- **Delight:** hops onto the roof of a car stopped at a corner, rides one block, hops off.
- **Others:** will not share a perch; shuffles to the middle if another bird lands.
- **Emotes:** "?" if you do not follow; star at the end.

### 11. Hoot (owl): sleepy
Huge round eyes that would be very impressive if they stayed open.
- **Signature: sleeps through you.**
  1. Always asleep by day: zzz every 4 s, body slowly rising and falling.
  2. Scribble within 4: one ear twitches. Nothing else.
  3. Scribble within 2: both ears go up; the whole owl turns to face you and keeps turning to follow you as you walk round it. It never steps away.
  4. Scribble standing still within 2 for 3 s: one slow wing lifts 10 degrees and drops (a wave, of sorts). zzz again.
  5. Scribble beyond 4: ears down, asleep.
  - No cooldown. Never flees from the scribble.
- **Idle:** asleep under a tree or on a stoop step, in the shade.
- **Delight:** wakes fully with a surprise burst, looks both ways, and is asleep again in 2 s.
- **Others:** birds nearby walk past more slowly. Mice in the cemetery give Hoot a wide path (3 units).
- **Emotes:** zzz; surprise burst in the delight.
- *Head is fused, so "opening one eye" is done with the ear. A one-eye-open drawing would make it better.*

### 12. Flora (flamingo): aloof
Long legs, long neck, and a firm idea of personal space.
- **Signature: keeps her distance.**
  1. Scribble within 7: faces you.
  2. She holds exactly 5 units. You walk towards her: she steps back at your speed. You walk away: she steps after you. You stop: she stops and lifts one leg.
  3. If she is backed against a wall, fence or road: she sidesteps along it, never past you.
  4. Scribble still for 5 s: she comes one unit closer (4), no further, and stands on one leg.
  5. Ends when you are beyond 9 or after 25 s. She walks home without looking back. Cooldown 15 s.
  - She never flies and never hurries.
- **Idle:** stands on one leg, swapping legs every 8 s; long slow pecks.
- **Delight:** wobbles on one leg, catches herself with a wing, pretends it did not happen.
- **Others:** keeps 2 units from every other bird too.
- **Emotes:** none. That is the joke.

### 13. Brock (broccoli_top): comedian (owner's direction)
The one with the big hair. Brock has a whole act and only needs an audience of one.
- **Signature: tries to make you laugh.**
  1. Scribble within 5: Brock runs to stand 2 units in front of you, facing you, both wings up for a moment. Show time.
  2. Performs one gag (list below), about 2 s.
  3. Watches you for 1.5 s: leans forward, head tipped 10 degrees, hair still.
  4. Scribble still within 5: a different gag (never the same twice in a row), then watches again.
  5. Scribble leaves mid-act (beyond 6): Brock stops, hair and wings droop (hair sinks 8 px, head down 10 degrees), holds 2 s, shuffles home.
  6. Scribble stays through three gags: a proud bow (head and body tip forward, hair flops, wings out), star. Then one happy hop.
  - Cooldown 40 s after a bow, 15 s after a droop.
- **The gags** (all with Brock's own parts: legs, head, hair, two wings):
  - *Silly walk:* four steps across in front of you with the legs lifted three times as high, body rocking, then four steps back.
  - *Pratfall:* trips, tips right over onto its back (whole bird turns 90 degrees, legs kick twice), pops upright with wings out.
  - *Hair shake:* the hair alone shakes fast left and right for 1 s, then settles a little crooked; Brock nudges it straight with a head bob.
  - *Peekaboo:* the hair slides down over the eyes, holds 0.8 s, lifts. Twice.
  - *Ta-da:* turns its back, waits, spins round with both wings up. Star.
- **Idle:** practises quietly: one small hair shake, a look round to check nobody saw.
- **Delight:** performs a full gag for Hoot, who is asleep.
- **Others:** townspeople who walk past during a gag slow down for a second. Flora does not react, however hard Brock tries.
- **Emotes:** star on ta-da and on the bow; one sweat drop in the droop.

### 14. Confetti (dot_triangle): overjoyed
A spotted party hat on legs. Has never met anyone it did not love at once.
- **Signature: the big hello.**
  1. Scribble within 7: one hop of surprise, "!".
  2. Runs straight at you (2/s), stops 0.6 units away.
  3. Three hops on the spot, turning left and right between hops. Heart.
  4. Runs one full circle round you (1 unit wide, 2 s).
  5. Walks beside you for 3 s, then stops and watches you go, with one last hop.
  - Cooldown 40 s, so it is a welcome each time you come back, not a pest.
- **Idle:** hops instead of walking, every third step.
- **Delight:** greets a lamp post with the full routine.
- **Others:** greets townspeople too (hops only). Spike hops back at it; Confetti takes this as friendship.
- **Emotes:** "!" then heart.
- *No wings and a fused head: everything is hops, turns and running.*

### 15 and 16. Posy (flower_wing) and Mr. Bow (bowtie_bird): the pair
Flowers on her wing, a bow tie on him. Always together, and only brave together.
- **Signature: react only as a pair.**
  1. They walk side by side, never more than 1 unit apart. Same pace, same turns (Posy half a second after him).
  2. Scribble within 4 of both: they stop and shuffle together until they touch.
  3. Mr. Bow bows to you (whole body tips 25 degrees, both wings out a little, 0.6 s). Half a second later Posy curtsies (head dips 12 degrees, chest patch flutters, small hop). A heart pops between them.
  4. They stand and watch you, close together, until you are beyond 5. Then they walk on.
  5. **Apart** (the scribble or a townsperson has come between them, more than 2.5 units): no bow and no curtsy. Mr. Bow turns left and right with "?", Posy stands still with sweat drops. They hurry round you (1.4/s) to rejoin, touch, and a heart pops.
  - Cooldown on the bow: 20 s.
- **Idle:** stroll the park walk or a quiet block; stop at tree pits, where Posy pecks and Mr. Bow keeps watch.
- **Delight:** Mr. Bow bows to Posy; Posy curtsies back; both hop once.
- **Others:** they wait at the curb together for cars, and bow to Queenie.
- **Emotes:** heart (shared, one for the two of them); "?" for him and sweat drops for her when apart.
- *Mr. Bow's head is fused, so the bow is a whole-body tip. Posy's movable "wing" is the chest patch only, so her curtsy is a head dip and a flutter.*

### 17. Plume (fan_crest): show-off
A great fan of feathers on its head and a firm belief that you came to see it.
- **Signature: the profile strut.**
  1. Scribble within 6: turns side-on to you (profile is its best side). Head tips back 10 degrees so the fan stands tall.
  2. Struts across in front of you: 6 slow high steps (0.5/s), wing raised 20 degrees and held.
  3. Stops, turns to show the other side, struts back.
  4. Scribble walking: it struts alongside you, 2 units to the side, for up to 8 s, always in profile.
  5. Scribble standing still watching for 3 s: fan shake (head rocks 3 times), star.
  6. Scribble leaves (beyond 8): holds the pose 2 s more in case you look back, then lowers the wing.
  - Cooldown 30 s.
- **Idle:** preens: head dips to the wing, three small nods.
- **Delight:** struts past a shop window and stops to admire itself.
- **Others:** struts for townspeople too. Sulks (turns its back) for 3 s if Brock is performing within 6.
- **Emotes:** star.

### 18. Snug (scarf_bird): chilly
Wrapped in a scarf and still cold. Looking for someone warm to stand next to.
- **Signature: leans on you for warmth.**
  1. Always shivering: a small fast side-to-side shake for 1 s, every 3 s.
  2. Scribble within 5: shuffles to you (0.9/s, tiny steps) and stops touching your side.
  3. Leans 8 degrees onto you. The shivering stops. Head settles down 10 degrees. After 3 s, zzz.
  4. Scribble walks: Snug wakes with a start, shuffles after you for 5 s at your pace, then falls behind and shivers.
  5. Then it shuffles to the nearest warm thing within 6: a townsperson standing still, another bird, or a lamp post.
  - Cooldown 20 s.
- **Idle:** stands in a sunny spot away from the trees, or beside a lamp post.
- **Delight:** a sneeze: head snaps down, a small hop, a look round.
- **Others:** leans on Hoot whenever it can. Hoot does not wake.
- **Emotes:** zzz when warm; heart the first time each visit.
- *No movable wing (the scarf crosses it): all shuffles, leans and head.*

### 19. Ace (aviator): daring
Flying cap and goggles. Every take-off is a mission.
- **Signature: flies away, flies back, follows (owner's example).**
  1. Scribble within 4: goggles down (head dips once), takes off and flies straight away from you, as birds do today (5/s, up to 4 units high, 1.6 s).
  2. Banks round in a wide half circle (6 units wide, 2 s). Comes back at 3 units high.
  3. Drops in behind your shoulder: 1.5 units behind you, 1.2 units up, matching your speed. Wing flapping steadily. Follows for 12 s.
  4. Scribble stops: Ace circles over you (1.5 units wide). After 3 s it lands 1 unit away and looks up at you.
  5. After 12 s of flying, or once landed for 4 s: one wing lifts (a salute), then it flies home.
  - Cooldown 30 s.
- **Idle:** short practice flights between two lamp posts; lands, checks the sky.
- **Delight:** a loop: up, over and round, lands with a small skid. Star.
- **Others:** flies alongside a bike for half a block. Pin watches from its perch.
- **Emotes:** star after the loop; "!" on take-off.

---

## Build order

**Owner-specified, first:**
1. **Spike (4), flap and jump.** S. Needs only "hop in place" and "face the scribble".
2. **Ace (19), fly away, return, follow.** M. Today's scatter plus "flee and return" and "follow".
3. **Brock (13), comedian.** L. Five short gags; start with hair shake, ta-da and silly walk (S each), add pratfall and peekaboo after.

**Next, most charm for least work:**
4. **Flora (12), keeps her distance.** S. One rule, instantly readable, no new animation.
5. **Specs (6), walks up and tilts.** S. Reuses "follow" from Ace; adds head tilt.

**Then, in this order:** Confetti (14), Stripes (3), Wobble (8), Hoot (11), Dot (5), Snug (18): all S once the blocks below exist. Then Pom (1), Stretch (9), Plume (17), Skip (2), the pair (15 and 16), Queenie (0). Last: Mango (7) and Pin (10), which need a carried prop and perches.

**Shared building blocks (build once, used by many)**

| Block | What it is | Used by |
|---|---|---|
| Home spot and leash | each bird has a spot and returns to it | all |
| Face the scribble | flip the drawing to look at you | all |
| Hop in place | up and down, with squash on landing | Spike, Confetti, Skip, Brock, Specs, Pin, Posy |
| Follow | move to a point set relative to the scribble (behind, beside, in front, at a fixed distance) | Ace, Specs, Stripes, Flora, Snug, Plume, Confetti, Brock |
| Flee and return | today's scatter, then a curve back | Ace, Pin |
| Scribble stood still for N seconds | one shared timer | Mango, Stripes, Specs, Hoot, Flora, Pom, Plume |
| Hide and peek | find the nearest post or tree, stand on its far side | Pom (and Snug's lamp post) |
| Perch | stand on top of a hydrant, bin or railing | Pin (later: Ace, Hoot) |
| Emote above a bird | the townspeople's emotes, placed over a bird's head | all |
| One act at a time, with cooldown | a simple turn-taking rule | all |
| Carry a prop in the beak | a ground leaf attached to the head | Mango |

## Open questions for the owner
1. Is bird 13 the one you meant by "big hair"? (Otherwise 17, the fan crest.)
2. Should Spike ever bump the scribble, or always stop short? (Written as never touching.)
3. Homes: may I fix a spot for each bird (Hoot in the cemetery, the pair on the park walk, Queenie on Prospect Park West), or should they stay random?
4. Should every bird still scatter from cars and bikes as today?
5. Are 20 different behaviours too busy on one street? Option: keep 8 "stars" and let the other 12 share three simpler behaviours.
6. Mango's leaf: reuse the ground-leaf drawing, or will you draw a gift (leaf, acorn, button)?
7. Hoot: will you draw a one-eye-open eye, or is the ear twitch enough?
8. Posy and Mr. Bow as a couple: yes, or just friends?
9. Does the scribble react to Brock (a wobble, a laugh emote)? At present only Brock reacts.
10. Should birds keep their sheet names in the files and these names only on screen?
11. Sounds are not designed here; do you want a note of where each would go?
12. Pin riding a car roof: fine for a child's game, or keep birds off the road?

---

## Owner decisions (19 Dec, 8:21 pm)

1. Bird 13 (broccoli top) is the "big hair" comedian: YES. In files it is called **Tuft** (the name Brock belongs to a townsperson). Names never show in the game.
2. Spike always stops SHORT of the scribble; never touches.
3. Homes: a MIX. Birds whose behaviour needs a place get a home spot and leash (Hoot in the cemetery, the pair on the park walk, Queenie on Prospect Park West, Tuft, Flora, Pin's perches); the rest stay random.
4. Cars and bikes: birds scatter ONLY when about to be hit, not whenever one is near.
5. How many behaviours: lead's call. Decision: 8 "star" birds get their full signature behaviour first (Spike 4, Ace 19, Tuft 13, Flora 12, Specs 6, Confetti 14, Hoot 11, Stripes 3); the other 12 share three simpler behaviours for now (flee and return; hop-in-place hello; peck and ignore) and are upgraded to their own signatures in later rounds.
6. Mango's gift: reuse the ground-leaf drawing.
7. Hoot: the ear twitch is enough; no one-eye-open drawing.
8. Posy and Mr. Bow: either; kept as a pair of friends.
9. The scribble does NOT react to Tuft.
10. Names are for files only.
11. Add a note of where each sound would go.
12. Pin on a car roof: owner has no preference; lead keeps birds off the road for now (perches on hydrants and bins only).
