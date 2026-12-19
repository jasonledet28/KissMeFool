# The Scribble: Map Pieces, characters and personalities

Covers 64 entries in cast order: keys 0 to 32 (33 people: 18 walkers, 9 riders, 6 boarders), the couple at the arch, and cemetery mice 33 to 62 (30 mice). Boarders are absent from talk. The mice cannot be talked to yet.

**Sources read:** `park_slope.html` (role lists `WALK_CAST`, `RIDE_CAST`, `BOARD_CAST`; `talkers`; `QUEST`; `TALK_LINES`), `npc_script/script.json` (identical to `script.js`; 34 keys, 141 lines), `side_missions/side_missions.md`, `characters/cast33/cast33.json`, the character sheets (uploads `8326f704`, `1fce7c09`, `a944e945`), the labelled mice sheets (`945be2be`, `da18247d`), `characters/mice/scores.md`, and `characters/audit/report.md`.

**Legend for lines:** `kept` = unchanged from `script.json`. `proposed` = new line from this agent, not in `script.json`. `side_missions` = text from `side_missions.md`, proposed for the game. Every line is 12 words or fewer. Each talk group has 2 or 3 lines. The quest group has 2 or 3 lines for walkers and riders; givers list every mission state, so their quest group can run longer. Mice have no quest group. `(game)` in a Does item means the code already does it; other Does items are proposed.

**Owner decision applied (side mission 3):** Iris (15) keeps the lost-tooth quest. The "Iris's Five Wishes" giver is now **Halo (29)**. Reason: Halo is a walker, not a boarder, is not already a giver, and Halo's kept line "Counting stars in daylight" fits a counting quest. The Iris and Halo entries are updated to match. `script.json` is unchanged.

## Conflicts and open items (not resolved here)

1. **Tooth giver.** `side_missions.md` (dependency 7) says Teddy (4) is the tooth giver. The code (`QUEST.giver = 15`) and the owner's decision say Iris (15). `side_missions.md` needs correcting.
2. **Side mission 3 text.** `side_missions.md` still names Iris as giver, with "wish basket" and "Iris counts them". The mission needs rewording for Halo. This agent did not edit that file.
3. **Live talk lines.** `park_slope.html` `TALK_LINES` holds 32 old placeholder entries. Only Walt (2) and the couple match `script.json`; the other 28 differ. Keys 1, 4, 6 and 8 (boarders) have placeholder lines that are never used. Keys 20, 22 and all mice (33 to 62) have none, so the mice cannot be talked to yet. Line 19 ("Ignore the goggles") does not match the bear, which has no goggles on any sheet. `QUEST_LINES` (tooth) are placeholders as well. Nothing here is wired into the game.
4. **Cemetery mice.** `side_missions.md` (dependency 8) says the mice are not in the cast. `park_slope.html` now spawns them as keys 33 to 62, so that note is out of date.
5. **Mice slot names.** The unlabelled sheet `9fd7909a` shows the athlete in slot 8 and the explorer in slot 9. The labelled sheet `945be2be` and the build data put Explorer at 40 and Athlete at 41. This agent used the labelled order.
6. **Repeated roles.** Chef (38) and Chef (Restaurant) (59). Musician (39) and Musician (Band) (58). Ghost mouse (62) and Boo (5). Astronaut mouse (61) and Orbit (13). Doctor (45) and Scientist (55) share a white coat. Bookworm (35) and Librarian (52) both read. Consider one of each pair.
7. **Dani's name.** `script.json` says "curly-haired kid". `cast33.json` and sheet B name the figure "girl (curly hair)". Owner to choose.
8. **Single-sheet characters.** `cast33.json` flag false: keys 6, 17 and 20 to 32. Side and back views are derived. The audit did not check sheet A's front for 6 and 17.
9. **Hoodie Kid (36).** The sheet shows a yellow raincoat with a hood. The name is kept; the lines follow the raincoat.
10. **Front views cut at the sheet edge.** Mice 43, 49 and 55 (`scores.md`).
11. **Couple.** No character sheet was reviewed. The drawing is in `/tmp/trace/art.js`, which has no comments.
12. **Existing lines.** All 141 lines in `script.json` are 12 words or fewer.

---

## 0. Hopper

- **Role:** walker, talker
- **Personality:** Hopper is a quick, slightly flustered rabbit who treats made-up rabbit rules as facts. The tall ears and the overalls with a front pocket make Hopper look busy and a little out of breath, as the script says. Hopper is proud of small opinions, like which carrots are best, and takes the map-piece hunt seriously. The humor comes from the rules, said with total confidence.
- **Does:**
  - Walks in quick short hops, then stops to catch its breath.
  - Looks up toward the arch when near it, as if checking the light.
  - Hurries on when a pigeon lands close, ears flat.
  - Gives a small hop back when bumped, then carries on.
- **Says:**
  - *Greeting:* "Sorry I'm late. Every rabbit is late. It's the rule." [kept]
  - *Greeting:* "Hop, hop! Oh, you're on my route. Hello!" [proposed]
  - *Small talk:* "Seventh Avenue has the best carrots. I'm not biased." [kept]
  - *Small talk:* "Hop along, friend. The park is only a few blocks." [kept]
  - *About the place:* "The arch looks best in late sun. Take a look up." [kept]
  - *About the place:* "The stoops here are good for hiding from pigeons." [proposed]
  - *Reaction:* "Whoa! Ears first, sorry. Still on time, mostly." [proposed]
  - *Reaction:* "Oh no, a bump! Ears everywhere. I'm fine." [proposed]
  - *Quest or side-mission:* "Map pieces? One might have rolled under a stoop. Maybe." [kept]
  - *Quest or side-mission:* "Check under the stoops first. Rabbits notice small things." [proposed]
- **Flags:** none

## 1. Dani

- **Role:** boarder (absent from talk)
- **Personality:** Dani rides a skateboard along the sidewalk, with curly hair on the drawing. The script calls Dani a curly-haired kid, but the sheet names this figure girl (curly hair), so the name needs settling. Dani is background motion only, an easy rider who keeps to the sidewalk and never speaks.
- **Does:**
  - Rides the sidewalk on the board, back and forth.
  - Turns back before a step would enter the road.
  - Never stops for the scribble and never talks.
- **Says:**
  - None. Absent from talk.
- **Flags:**
  - Absent from talk: boarder (key 1), not in the talkers list.
  - Name conflict: script.json says kid; cast33.json and sheet B say 'girl (curly hair)'. Owner to choose.
  - park_slope.html TALK_LINES still has an unused placeholder for key 1.

## 2. Walt

- **Role:** walker, talker
- **Personality:** Walt is a daily regular who has walked the same block for years and feels personally responsible for it. The hat, a buttoned shirt and a plain stance make Walt look neat and a bit set in his ways. Walt grumbles about the weather but is warm underneath, and is keen to hear about any torn map.
- **Does:**
  - Walks the same stretch of sidewalk, back and forth.
  - Adjusts the hat when a breeze comes up.
  - Stops to look at the sky, then keeps walking.
  - Grumbles when bumped, then waves it off.
- **Says:**
  - *Greeting:* "I walk this block every day. Still no map." [kept]
  - *Greeting:* "Morning, friend. Mind the stoop, it's slippery." [proposed]
  - *Small talk:* "The hat is for the wind. The wind is my enemy." [kept]
  - *Small talk:* "Bring a hat next time. Brooklyn weather is a liar." [kept]
  - *About the place:* "Garfield Place is quiet before nine. Enjoy it." [kept]
  - *About the place:* "The brownstones on this side get the morning sun." [proposed]
  - *Reaction:* "Careful! My hat! Nothing broken, I think." [proposed]
  - *Reaction:* "Hey! Watch the hat, it's my only one." [proposed]
  - *Quest or side-mission:* "If you find a torn map, I'd very much like a look." [kept]
  - *Quest or side-mission:* "A torn map would make my whole week, honestly." [proposed]
- **Flags:** none

## 3. Pepper

- **Role:** walker, talker (receiver in side mission 2)
- **Personality:** Pepper is a cat who treats the stoop as property and the sun as the only boss. The scalloped dress and the whiskered face make Pepper look neat and a little proud. Pepper is lazy by choice, warm to those who sit politely, and dry about everything else.
- **Does:**
  - Stretches on the stoop and moves only to follow the sun.
  - Flicks the tail when a pigeon lands nearby.
  - Ignores barking and bumps and returns to the stoop.
  - Looks away when greeted, then answers.
- **Says:**
  - *Greeting:* "This stoop is mine. You may sit on the edge." [kept]
  - *Greeting:* "Hmph. You are standing on my view. Carry on." [proposed]
  - *Small talk:* "I follow the sun. It is the only boss I have." [kept]
  - *Small talk:* "Ignore the barking across the street. Not my problem." [kept]
  - *About the place:* "The arch is that way. Follow the sunniest path." [kept]
  - *About the place:* "The sunniest stoop is the one I am sitting on." [proposed]
  - *Reaction:* "Cats find everything eventually. Map pieces included, probably." [kept]
  - *Reaction:* "Hiss! Oh, it was only a bump. Acceptable." [proposed]
  - *Quest or side-mission:* "Kale? Acceptable. Here, a paw sticker. Don't tell anyone." [side_missions]
  - *Quest or side-mission:* "Pigeons hide things too. Check the window boxes." [proposed]
- **Flags:**
  - Receiver in side mission 2 (Brock gives the kale). The kept line 'Cats find everything eventually' is a map hint, filed under reaction.

## 4. Teddy

- **Role:** boarder (absent from talk)
- **Personality:** Teddy is a striped kid on a skateboard, with spiky hair and a striped top on the drawing. Teddy is background motion only: a bouncy rider who keeps to the sidewalk and turns back at the road. Teddy never speaks in the game.
- **Does:**
  - Rides the sidewalk on the board.
  - Turns back before the road.
  - Never talks and never shows the idle pose.
- **Says:**
  - None. Absent from talk.
- **Flags:**
  - Absent from talk: boarder (key 4), cannot be talked to.
  - Conflict, tooth quest: side_missions.md names Teddy (key 4) as the tooth giver. park_slope.html QUEST.giver is 15 (Iris), and the owner has kept the tooth quest with Iris. side_missions.md still needs correcting.
  - park_slope.html TALK_LINES still has an unused placeholder for key 4.

## 5. Boo

- **Role:** walker, talker
- **Personality:** Boo is a gentle, slightly theatrical ghost who likes the cemetery edge and the good views from the stoops. The plain sheet and the two round eyes make Boo look soft and a little shy, so the jokes are about being spooky while being kind. Boo knows the traditional greeting and treats it as a small joke.
- **Does:**
  - Glides more than walks along the sidewalk.
  - Pauses at the stoops to look at the views.
  - Drifts a little when bumped, then settles.
  - Gives the couple by the arch room.
- **Says:**
  - *Greeting:* "Boo. That's the traditional greeting, I'm told." [kept]
  - *Greeting:* "Hello, friend. Don't be scared. I'm mostly friendly." [proposed]
  - *Small talk:* "I've haunted these stoops for ages. Good views, though." [kept]
  - *Small talk:* "I can walk through walls. Nothing interesting in them." [kept]
  - *About the place:* "The cemetery gate creaks. Nobody ever oils it." [kept]
  - *About the place:* "Shh. The couple by the arch is kind. Be kind too." [kept]
  - *Reaction:* "Oh! I didn't mean to float into you." [proposed]
  - *Reaction:* "Oof! Sorry, I forgot that I have no weight." [proposed]
  - *Quest or side-mission:* "Look near the gate. Torn things drift there, I think." [proposed]
  - *Quest or side-mission:* "Maps float in a breeze. Check the corners first." [proposed]
- **Flags:**
  - Possible overlap with cemetery Ghost (key 62). Two ghosts; keep their lines distinct.

## 6. Milo

- **Role:** boarder (absent from talk)
- **Personality:** Milo is a curly boy in star-shaped glasses, with straps over the shoulders, on a skateboard. The star glasses make Milo the showiest of the boarders on the drawing, but Milo never speaks and is only moving background. Milo keeps to the sidewalk and turns at the road.
- **Does:**
  - Rides the sidewalk on the board.
  - Turns back at the road.
  - Never talks and never shows the idle pose.
- **Says:**
  - None. Absent from talk.
- **Flags:**
  - Absent from talk: boarder (key 6).
  - Look: sheet A only (cast33.json flag false). Side and back are derived. The audit did not check sheet A's front.
  - park_slope.html TALK_LINES still has an unused placeholder for key 6.

## 7. Bolt

- **Role:** walker, talker, side-mission giver (mission 4)
- **Personality:** Bolt is a polite robot who reads every street sign aloud and takes it as a hobby. The boxy head, the grin and the tall ladder-like legs make Bolt look literal and proud of order. Bolt is good-natured and a bit pedantic, and says beep to mean hello and yes.
- **Does:**
  - Walks straight lines along the sidewalk and turns sharply at corners.
  - Stops at a street sign and reads it aloud.
  - Beeps when greeted.
  - Gives a polite warning when someone steps off the sidewalk.
- **Says:**
  - *Greeting:* "Beep. That means hello. Also yes." [kept]
  - *Greeting:* "Beep. Beep. Hello, friend. Beep again." [proposed]
  - *Small talk:* "I read every street sign on the block. It's a hobby." [kept]
  - *Small talk:* "Garfield Place. Montgomery Place. Very polite names, both." [kept]
  - *About the place:* "Montgomery Place meets 8th Avenue right here." [proposed]
  - *About the place:* "Each sign on this block has been read. Twice." [proposed]
  - *Reaction:* "Please keep to the sidewalk. The sign says so. Politely." [kept]
  - *Reaction:* "Beep! That was a bump. Logged, politely." [proposed]
  - *Quest or side-mission:* "Torn map pieces are probably hiding near a sign." [kept]
  - *Quest or side-mission:* "I read every sign on this block. Care to join me?" [side_missions]
  - *Quest or side-mission:* "Got the slip? Garfield, Montgomery, then the 8th Ave board." [side_missions]
  - *Quest or side-mission:* "Beep! All three read aloud. Take this street-name card." [side_missions]
- **Flags:**
  - Side mission 4 giver. The sign-route trigger does not exist in the game yet (side_missions.md).

## 8. Noor

- **Role:** boarder (absent from talk)
- **Personality:** Noor is a hooded kid on a scooter. The hood is the main detail on the drawing, so Noor reads as quiet and a little private. Noor rides the sidewalk and never talks.
- **Does:**
  - Rides the scooter along the sidewalk.
  - Turns back before the road.
  - Never talks.
- **Says:**
  - None. Absent from talk.
- **Flags:**
  - Absent from talk: boarder (key 8).
  - park_slope.html TALK_LINES has a placeholder line for key 8 that is never used.

## 9. Mabel

- **Role:** walker, talker, side-mission giver (mission 1)
- **Personality:** Mabel is a princess in a hurry, late for a birthday party and cheerfully dramatic about it. The crown, the long hair and the gown make Mabel look grand, and Mabel says so, often. Mabel is warm and funny, and treats the arch as a royal photo spot.
- **Does:**
  - Walks briskly, touching the crown when hurrying.
  - Stops to pose by the arch when passing it.
  - Stops to talk when greeted, then hurries on.
  - Gives a startled look when bumped, then looks for the crown.
- **Says:**
  - *Greeting:* "I'm late for a birthday party. Wish me luck." [kept]
  - *Greeting:* "Oh, hello! Are you on your way to a party too?" [proposed]
  - *Small talk:* "No carriage, thanks. Walking is fine. Mostly." [kept]
  - *Small talk:* "Everyone on this block is a little royal, if you ask." [kept]
  - *About the place:* "This arch is very grand. Good for a royal photo." [kept]
  - *About the place:* "The park gate is so grand, I could cry. Almost." [proposed]
  - *Reaction:* "Oh! Watch the tiara, please. It's on loan." [proposed]
  - *Reaction:* "Eek! Careful, my dress is brand new." [proposed]
  - *Quest or side-mission:* "Have you seen a torn map? I lost a crown too." [kept]
  - *Quest or side-mission:* "Have you seen my crown? I lost it near the park." [side_missions]
  - *Quest or side-mission:* "My crown! Thank you, I'd have been late without it." [side_missions]
  - *Quest or side-mission:* "Thanks, scribble. Now I'm only a little late." [side_missions]
- **Flags:**
  - Side mission 1 giver (lost crown in the park). The crown spot is not checked against park trees.

## 10. Biscuit

- **Role:** rider, talker
- **Personality:** Biscuit walks four dogs from a bike, so the bike is always busy. The dog with the bow tie and floppy ears on the drawing suits a good-natured, slightly harried walker. Biscuit is cheerful about the chaos and keeps insisting it is not Biscuit's fault.
- **Does:**
  - Rides the bike lane with the dogs trailing behind.
  - Stops when one dog sniffs a hydrant.
  - Grumbles on the hills, then keeps pedaling.
  - Stops to talk when greeted, dogs sitting still.
- **Says:**
  - *Greeting:* "Four dogs, one bike. Please don't ask how." [kept]
  - *Greeting:* "Hello! Mind the leashes, they're very tangled." [proposed]
  - *Small talk:* "The bike lane is busy. Dogs seem to love it." [kept]
  - *Small talk:* "Wish me luck on the hill. Every street here is a hill." [kept]
  - *About the place:* "The park is busy with dogs today. Good news." [proposed]
  - *About the place:* "Every corner here has a fire hydrant. Every one." [proposed]
  - *Reaction:* "Hold on, one of them is sniffing a hydrant." [kept]
  - *Reaction:* "Whoa, easy! Dogs first, then the bike." [proposed]
  - *Quest or side-mission:* "If you find a torn map, the dogs will sniff it first." [kept]
  - *Quest or side-mission:* "Dogs are great finders. Check the grass by the bins." [proposed]
- **Flags:** none

## 11. Moss

- **Role:** rider, talker
- **Personality:** Moss is a gardener on a cargo bike, calm and happy in the shade. The mushroom head with its spots and the wide body suit someone patient and a little dreamy. Moss talks about tomatoes and roses with quiet pride, and the jokes are slow and gentle.
- **Does:**
  - Rides slowly in the bike lane.
  - Pauses to look over the flowerbeds.
  - Shrugs off a bump and returns to the bike.
  - Stops to talk with the cargo bike steady.
- **Says:**
  - *Greeting:* "Being a mushroom suits me. Lots of shade." [kept]
  - *Greeting:* "Hello there. Mind the flowerbed, friend." [proposed]
  - *Small talk:* "My tomatoes on Carroll Street are winning. Barely." [kept]
  - *Small talk:* "Gardening is just waiting, with a shovel. Mostly." [kept]
  - *About the place:* "Dig gently, the soil is fine. Leave the roses alone." [kept]
  - *About the place:* "The benches near the arch get the best shade." [proposed]
  - *Reaction:* "Gently now. That's a tomato plant, not a path." [proposed]
  - *Reaction:* "Oh my, a bump. Are the tomatoes all right?" [proposed]
  - *Quest or side-mission:* "I spotted a torn map near the flowerbeds. Maybe." [kept]
  - *Quest or side-mission:* "Look by the roses. Lost things like to hide there." [proposed]
- **Flags:**
  - Script says gardener on a cargo bike; the sheet drawing is a mushroom. The script line 'Being a mushroom suits me' is kept as the joke.

## 12. Dot

- **Role:** rider, talker
- **Personality:** Dot is a duck courier on a bike, always a bit late and always sure of the route. The duck's beak and short body make Dot look eager and a little comic. Dot quacks at everything that gets in the way, and has a firm policy on pedals and questions.
- **Does:**
  - Rides fast, then slows to quack at people.
  - Steers around a puddle it calls its favorite.
  - Glances at the couple by the arch before passing.
  - Quacks once when bumped, then rides on.
- **Says:**
  - *Greeting:* "Quack! Hello, friend. Make it quick." [proposed]
  - *Greeting:* "Hello, friend! Sorry, I can't stop. Quack." [proposed]
  - *Small talk:* "Quack means hurry. Everything in Park Slope is hurry." [kept]
  - *Small talk:* "Pedals first, questions after. That's my whole policy." [kept]
  - *About the place:* "Got an order for the arch. Nobody answered the door." [kept]
  - *About the place:* "The couple by the arch are lovely. Always wait for me." [kept]
  - *Reaction:* "Oof! Keep your scribble off my bike, please." [proposed]
  - *Reaction:* "Don't step in that puddle. It's my favorite puddle." [kept]
  - *Quest or side-mission:* "Got a torn map? Deliver it to the arch, please." [proposed]
  - *Quest or side-mission:* "Map pieces are not on the order list. Check stoops." [proposed]
- **Flags:** none

## 13. Orbit

- **Role:** rider, talker
- **Personality:** Orbit is an astronaut courier with a clipboard, serious about missions and the time. The round visor and boxy suit make Orbit look official and a little floaty. Orbit logs everything, talks about the view from space, and treats a sandwich delivery as a mission.
- **Does:**
  - Rides the bike lane with the clipboard held up.
  - Checks the clipboard at each corner.
  - Looks up at the sky when a plane passes.
  - Logs any bump on the clipboard, then rides on.
- **Says:**
  - *Greeting:* "Clipboard check: one visitor, very welcome. Hello!" [proposed]
  - *Greeting:* "Greetings, Earth friend. Signal received, loud and clear." [proposed]
  - *Small talk:* "Gravity is weaker here. Honestly, it's the hills." [kept]
  - *Small talk:* "Mission: one sandwich, delivered before the light changes." [kept]
  - *About the place:* "I've seen Earth from up high. Park Slope looks tidy." [kept]
  - *About the place:* "The arch is my landing pad. Round and very stable." [kept]
  - *Reaction:* "Bump noted. Logging it on my clipboard." [proposed]
  - *Reaction:* "Warning: bump detected. Clipboard is fine, though." [proposed]
  - *Quest or side-mission:* "Logged a torn map sighting. Location: somewhere nearby, probably." [kept]
  - *Quest or side-mission:* "Check the trees for map pieces. High ground helps." [proposed]
- **Flags:**
  - Overlaps with the cemetery Astronaut mouse (key 61): two astronauts, one a bike courier and one a mouse.

## 14. Stella

- **Role:** rider, talker, side-mission giver (mission 5)
- **Personality:** Stella is a busker on a bike with a speaker, a showy star-headed performer who loves a good note. The spiky star head and bold stance make Stella look dramatic and generous. Stella plays for free on Sundays and is a little theatrical about tuning up.
- **Does:**
  - Rides the bike lane with the speaker humming.
  - Stops to play a short tune when people gather.
  - Keeps time with a nod after a bump.
  - Waves a hand to say hello.
- **Says:**
  - *Greeting:* "Stop and listen. This song is about bakeries." [kept]
  - *Greeting:* "Hello, friend! Want a tune for your walk?" [proposed]
  - *Small talk:* "I play free on Sundays. Tips are for weekdays." [kept]
  - *Small talk:* "Tuning up. A star needs a good note now and then." [kept]
  - *About the place:* "Those two by the arch dance badly. Adorable, honestly." [kept]
  - *About the place:* "The arch has the best echo on the whole avenue." [proposed]
  - *Reaction:* "Ooh, a bump! That's a percussion solo." [proposed]
  - *Reaction:* "Ooh, careful! My speaker is not a bumper." [proposed]
  - *Quest or side-mission:* "Torn things sound sad. Music fixes most of them." [kept]
  - *Quest or side-mission:* "Bring me the pitch pipe or my songbook. Either will do." [side_missions]
  - *Quest or side-mission:* "Perfect, that's the note I need! Hold it still." [side_missions]
  - *Quest or side-mission:* "The pitch pipe! Here, a star sticker for the set." [side_missions]
  - *Quest or side-mission:* "My songbook, found! Here, a folded song sheet." [side_missions]
- **Flags:**
  - Side mission 5 giver (pitch pipe in the park or songbook in the cemetery). Both spots need clearance checks.

## 15. Iris

- **Role:** walker, talker, tooth-quest giver (keeps the tooth quest; no longer gives side mission 3)
- **Personality:** Iris is a girl in a flower dress with bangs, a small and sincere collector of wishes. The flower on the dress and the child-sized silhouette make Iris look hopeful and a little earnest. Iris is now the child who lost a tooth, so Iris talks about it in a small, worried voice and is pleased when it turns up.
- **Does:**
  - Walks the sidewalk near the cracks, looking down.
  - Looks at the ground when a dandelion or piece is near.
  - Stops and waits when someone is nearby.
  - Gives a small startled look when bumped, then keeps walking.
- **Says:**
  - *Greeting:* "I'm collecting wishes. Yours can go in the basket." [kept]
  - *Greeting:* "Hi! Are you a wisher too? Let's count." [proposed]
  - *Small talk:* "Someone by the arch must be wishing for you." [kept]
  - *Small talk:* "Flowers grow fastest where the sidewalk cracks. Nice, right?" [kept]
  - *About the place:* "Dandelions carry the best wishes. Try one on Eighth Avenue." [kept]
  - *About the place:* "The park gate is where wishes get blown away." [proposed]
  - *Reaction:* "Oh! Sorry, I was looking at the ground." [proposed]
  - *Reaction:* "Oops! Did I drop a wish? Let me look." [proposed]
  - *Quest or side-mission:* "Did you lose a map? I found a napkin. Not the same." [kept]
  - *Quest or side-mission:* "I lost a tooth around here. Could you help me find it?" [proposed]
  - *Quest or side-mission:* "You found it! Here, take this candy for your trouble." [proposed]
  - *Quest or side-mission:* "Thanks again. Mind how you go." [proposed]
- **Flags:**
  - Owner decision: Iris keeps the lost-tooth quest. Side mission 3 ('Iris's Five Wishes') moved to Halo (key 29). Iris's wish-basket line is kept as flavor only.
  - Tooth quest lines are proposed. They replace the QUEST_LINES placeholders in park_slope.html.
  - side_missions.md still names Iris as mission 3 giver and says 'Iris counts them'. Needs updating; this agent did not edit it.
  - Conflict, tooth giver: side_missions.md names Teddy (key 4). The code and the owner's decision say Iris (15).

## 16. Bones

- **Role:** rider, talker
- **Personality:** Bones is a skeleton bike messenger, very punctual and rather proud of being thin. The bare-bones drawing and bony legs make Bones look comic and fast. Bones jokes about being spooky and about the cold, and is excellent at finding lost things.
- **Does:**
  - Rides fast in the bike lane, bony legs pumping.
  - Checks the time before each stop.
  - Rattles off after a bump, unbothered.
  - Keeps a quick pace when others slow down.
- **Says:**
  - *Greeting:* "Punctual is my middle name. Don't tell anyone." [kept]
  - *Greeting:* "Hello! Don't worry, I'm very polite, for a skeleton." [proposed]
  - *Small talk:* "Three deliveries left. Then I rest. In a box, mostly." [kept]
  - *Small talk:* "I'd say spooky, but I'm just very thin." [kept]
  - *About the place:* "I can't feel the cold, so the arch is easy for me." [kept]
  - *About the place:* "The cemetery gate is my favorite short cut." [proposed]
  - *Reaction:* "Rattle, rattle! Only my ribs, nothing broken." [proposed]
  - *Reaction:* "Clatter! Only my bones, all still attached." [proposed]
  - *Quest or side-mission:* "Lost a map? I'm excellent at finding lost things." [kept]
  - *Quest or side-mission:* "Lost things hide under benches. I check there first." [proposed]
- **Flags:** none

## 17. Hank

- **Role:** rider, talker
- **Personality:** Hank is a bike patrol guard in a cowboy hat, polite and proud of keeping things in order. The hat, bandana and belt make Hank look sturdy and a little old-fashioned. Hank talks in plain, friendly sayings and wants the park gate shut and the squirrels honest.
- **Does:**
  - Patrols the bike lane with the hat tipped.
  - Stops at the park gate to check it.
  - Tips the hat to anyone who greets him.
  - Politely reminds riders to stay off the sidewalk.
- **Says:**
  - *Greeting:* "Howdy. Keep your bike off the sidewalk, partner." [kept]
  - *Greeting:* "Well, hello there, friend. Welcome to the park." [proposed]
  - *Small talk:* "The hat keeps off the sun. Also, it looks sharp." [kept]
  - *Small talk:* "Those two by the arch are good folks. Walk nice." [kept]
  - *About the place:* "Keep the park gate shut, and the squirrels honest." [kept]
  - *About the place:* "The park gate closes at dusk. I check it twice." [proposed]
  - *Reaction:* "Whoa there, partner. Nobody gets bumped on my watch." [proposed]
  - *Reaction:* "Easy, partner. No harm done, I reckon." [proposed]
  - *Quest or side-mission:* "A torn map? I'll round up the strays for you." [kept]
  - *Quest or side-mission:* "Check the bushes by the gate for strays." [proposed]
- **Flags:**
  - One sheet only (cast33.json flag false): side and back are derived. The audit did not check sheet A's front.

## 18. Zed

- **Role:** rider, talker
- **Personality:** Zed is an alien courier with big eyes and a hover, very polite and a little lost on Earth's stairs. The large eyes and small body make Zed look curious and slightly floaty. Zed admires trees and brownstones and wants a scanner check on everything.
- **Does:**
  - Rides the bike lane, hovering a little close to people.
  - Scans the trees, then the brownstones.
  - Says sorry when drifting too close.
  - Stops to scan a bump.
- **Says:**
  - *Greeting:* "Greetings. Your planet has many brownstones. Impressive." [kept]
  - *Greeting:* "Hello. Your head is a delightful shape." [proposed]
  - *Small talk:* "I deliver to the arch hourly. Earth stairs confuse me." [kept]
  - *Small talk:* "We tried brownstones once. Far too many stairs." [kept]
  - *About the place:* "Sorry for hovering. I'm admiring your trees." [kept]
  - *About the place:* "The park trees are excellent. Very leafy, very tall." [proposed]
  - *Reaction:* "Oh, a bump! Scanning for damage. None found." [proposed]
  - *Reaction:* "Hovering error! Recalibrating. Please stand still." [proposed]
  - *Quest or side-mission:* "My scanner says the map is in several pieces. Shocking." [kept]
  - *Quest or side-mission:* "Earth stairs hide things well. Look under them." [proposed]
- **Flags:** none

## 19. Barnaby

- **Role:** rider, talker
- **Personality:** Barnaby is a polite bear delivering honey by bike, fussy about manners and a little embarrassed about the bins. The round ears and buttoned shirt suit someone gentle and well-mannered. Barnaby apologizes often and cheers people up with a honey joke.
- **Does:**
  - Rides the bike lane with honey jars on the carrier.
  - Says sorry after any bump.
  - Holds up a jar when greeted.
  - Keeps a careful pace near the bins.
- **Says:**
  - *Greeting:* "Honey delivery. Two jars, both mine, for the record." [kept]
  - *Greeting:* "Hello there! Would you like a honey stick?" [proposed]
  - *Small talk:* "Feeling low? A little honey fixes most moods." [kept]
  - *Small talk:* "Park benches are sticky by noon. Honey, obviously." [proposed]
  - *About the place:* "The park is lovely in the morning. Quiet, too." [proposed]
  - *About the place:* "Every stoop on this block is on my route." [proposed]
  - *Reaction:* "Good manners cost nothing. Sorry for the bump, earlier." [kept]
  - *Reaction:* "Oof! Careful, my honey jars are wobbling." [proposed]
  - *Reaction:* "Please don't mention the bins. It was a rough week." [kept]
  - *Quest or side-mission:* "Honey makes everything stick. Torn maps included." [kept]
  - *Quest or side-mission:* "Torn maps can be sticky. I can help carry one." [proposed]
- **Flags:**
  - park_slope.html TALK_LINES line 19 says 'Ignore the goggles'. The bear has no goggles on sheets A, B or C. That placeholder is not in script.json and should not be used.

## 20. Juno

- **Role:** boarder (absent from talk)
- **Personality:** Juno is a flower-cloud girl on a scooter, with a cloud-like head and a flower on the dress. Juno is background motion only: a light rider who keeps to the sidewalk and never speaks. The cloud-like hair makes Juno the softest-looking of the boarders on the drawing.
- **Does:**
  - Rides the scooter along the sidewalk.
  - Turns back before the road.
  - Never talks.
- **Says:**
  - None. Absent from talk.
- **Flags:**
  - Absent from talk: boarder (key 20). No TALK_LINES entry exists.
  - Single sheet (cast33.json flag false): side and back are derived.

## 21. Screen

- **Role:** walker, talker
- **Personality:** Screen is a robot with a TV for a head, a lightning bolt on the chest and a smile on the screen. The TV head makes Screen an earnest announcer who gives forecasts and news about the block. The joke is that Screen only gets one channel and is always off air.
- **Does:**
  - Walks the sidewalk with the screen turned to the viewer.
  - Gives a forecast or news bulletin when someone comes near.
  - Goes quiet for a moment after a bump.
  - Changes the 'channel' line when a walker stops nearby.
- **Says:**
  - *Greeting:* "Tonight's forecast: rain on Garfield Place. Possibly." [kept]
  - *Greeting:* "Good evening, viewers. Stay tuned for the block." [proposed]
  - *Small talk:* "I only get one channel. The Park Slope street." [kept]
  - *Small talk:* "Live from the stoops: a very calm afternoon." [proposed]
  - *About the place:* "Please adjust your antenna. You're blocking the good view." [kept]
  - *About the place:* "The park is on the news, and it looks great." [proposed]
  - *Reaction:* "Sorry, I'm off air. I'm always off air, sadly." [kept]
  - *Reaction:* "Interference! Sorry, a bump scrambled my picture." [proposed]
  - *Quest or side-mission:* "Breaking news: the torn map is still missing. Stay tuned." [kept]
  - *Quest or side-mission:* "Our viewers saw a torn map near the bins." [proposed]
- **Flags:** none

## 22. Cass

- **Role:** boarder (absent from talk)
- **Personality:** Cass is a kid in a cap on a scooter, with a collared shirt on the drawing. Cass is background motion only and keeps to the sidewalk, turning back at the road. Cass never speaks in the game.
- **Does:**
  - Rides the scooter along the sidewalk.
  - Turns back before the road.
  - Never talks.
- **Says:**
  - None. Absent from talk.
- **Flags:**
  - Absent from talk: boarder (key 22). No TALK_LINES entry exists.
  - Single sheet (cast33.json flag false): side and back are derived.

## 23. Petal

- **Role:** walker, talker
- **Personality:** Petal is a gardener with a flower for a face and overalls on the drawing. The sunny face makes Petal look cheerful and a little fussy about plants. Petal talks about watering and tulips, and is sure that lost things turn up in flowerbeds.
- **Does:**
  - Walks the sidewalk, stopping by the window boxes.
  - Checks the flowerbeds as it passes.
  - Smiles at anyone who stops.
  - Gasps softly when bumped, then checks the flowers.
- **Says:**
  - *Greeting:* "Everyone needs a little green. Even scribbles like you." [kept]
  - *Greeting:* "Good morning, friend. Are your shoes muddy?" [proposed]
  - *Small talk:* "Water the window boxes. They're thirsty, like everyone." [kept]
  - *Small talk:* "The roses are sulking today. Please don't mention it." [kept]
  - *About the place:* "I planted tulips by the arch. Watch them grow." [kept]
  - *About the place:* "The park flowerbeds are full of surprises this week." [proposed]
  - *Reaction:* "Oh! Watch my tulips, please, they're new." [proposed]
  - *Reaction:* "Oh no, a bump! Did you step on a petunia?" [proposed]
  - *Quest or side-mission:* "Lost things turn up in flowerbeds. Check there first." [kept]
  - *Quest or side-mission:* "Check the window boxes too. Lost things hide there." [proposed]
- **Flags:**
  - Single sheet (cast33.json flag false): side and back are derived.

## 24. Blink

- **Role:** walker, talker
- **Personality:** Blink is a one-eyed lookout in a polka-dot dress, very proud of being efficient. The single big eye and the spotted dress make Blink look watchful and a little comic. Blink is practical about seeing things, and quick to point out that two eyes would just mean more blinking.
- **Does:**
  - Stands and watches the arch and the corner.
  - Turns the single eye toward anyone approaching.
  - Blinks slowly when a pigeon lands nearby.
  - Looks round when bumped, then keeps watch.
- **Says:**
  - *Greeting:* "Hello! I saw you coming. Well, one of me did." [proposed]
  - *Greeting:* "Hi there! I'm watching you. Friendly watching." [proposed]
  - *Small talk:* "One eye is plenty for watching. Very efficient." [kept]
  - *Small talk:* "Two eyes would just mean twice the blinking." [kept]
  - *About the place:* "Keep an eye on the arch. Somebody will wave." [kept]
  - *About the place:* "The arch is where most of the walkers pass." [proposed]
  - *Reaction:* "A pigeon tried to wave at me this morning. Awkward." [kept]
  - *Reaction:* "Hmm, a bump. I saw that coming. Sort of." [proposed]
  - *Quest or side-mission:* "A torn map? I'd spot it right away. Almost right away." [kept]
  - *Quest or side-mission:* "Keep watch on the stoops for loose papers." [proposed]
- **Flags:**
  - Single sheet (cast33.json flag false): side and back are derived.

## 25. Drizzle

- **Role:** walker, talker
- **Personality:** Drizzle is a small cloud with teardrops on its face, and it cries at everything and says so. The teardrop marks and the soft round shape make Drizzle look sad and sweet. The joke is that the crying is always a little dramatic, and Drizzle is the first to know when rain is coming.
- **Does:**
  - Drifts along the sidewalk at a slow pace.
  - Sniffles when someone stops nearby.
  - Looks up at the sky before each line.
  - Sniffles and says oh when bumped, then drifts on.
- **Says:**
  - *Greeting:* "Don't mind me. I cry at bakery ads. Often." [kept]
  - *Greeting:* "Hello. Yes, I'm the gray one. Yes, I'm sad." [proposed]
  - *Small talk:* "Rain is coming. Bring something to stay dry with." [kept]
  - *Small talk:* "Nobody ever asks a cloud how it feels. Thanks for asking." [kept]
  - *About the place:* "The arch made me cry. Stone is hard to impress." [kept]
  - *About the place:* "The park lake looks lovely, but very wet." [proposed]
  - *Reaction:* "Sniff. Oh, you bumped me. I'm fine. Mostly." [proposed]
  - *Reaction:* "Boo-hoo. A bump! Thank you for checking, I think." [proposed]
  - *Quest or side-mission:* "Sad news: the torn map is still missing. Sob." [kept]
  - *Quest or side-mission:* "Rain washes things into gutters. Look there." [proposed]
- **Flags:**
  - Single sheet (cast33.json flag false): side and back are derived.

## 26. Finn

- **Role:** walker, talker
- **Personality:** Finn is a fishmonger with a fish for a head and a short shirt, sure that everything is fresh. The fish head and small body make Finn look plain and friendly. Finn misses the ocean and gives the park lake a grudging nod.
- **Does:**
  - Walks the sidewalk slowly, watching the ground after rain.
  - Waves a fin at anyone who stops.
  - Steps aside and tuts when bumped.
  - Sniffs the air near the stoops.
- **Says:**
  - *Greeting:* "Fresh fish, fresh news, and everything fresh. Mostly." [kept]
  - *Greeting:* "Good day! Fresh news, and fresh fish, too." [proposed]
  - *Small talk:* "I miss the ocean. The park lake is fine, I suppose." [kept]
  - *Small talk:* "Buy something, or just say hello. Both are nice." [kept]
  - *About the place:* "Watch your step, the sidewalk is slippery after rain." [kept]
  - *About the place:* "The park lake is nice, if you like puddles." [proposed]
  - *Reaction:* "Whoa! Mind the fish, my friend, they're fresh." [proposed]
  - *Reaction:* "Ouch! Splash-free please, my shoes are new." [proposed]
  - *Quest or side-mission:* "Map pieces are slippery too. Hard to hold on to." [kept]
  - *Quest or side-mission:* "Check the gutters too. Slippery things end up there." [proposed]
- **Flags:**
  - Single sheet (cast33.json flag false): side and back are derived.

## 27. Brock

- **Role:** walker, talker, side-mission giver (mission 2)
- **Personality:** Brock is a greengrocer with a broccoli for a head, loud about greens and sure every grandma is right. The leafy head and the stocky body make Brock look hearty and a little pompous. Brock is proud of the shop and sends people off with a recommendation.
- **Does:**
  - Walks the sidewalk with a shopkeeper's stance.
  - Points at the greens when talking.
  - Steps aside for other walkers.
  - Says oof and checks the greens after a bump.
- **Says:**
  - *Greeting:* "Best greens on the block. I'll argue that with anyone." [kept]
  - *Greeting:* "Hello, neighbor! Something fresh for you?" [proposed]
  - *Small talk:* "Eat your vegetables. Every grandma says so, and grandmas are right." [kept]
  - *Small talk:* "Fresh kale two blocks down. Tell them Brock sent you." [kept]
  - *About the place:* "The park greens are sweet this time of year." [proposed]
  - *About the place:* "The arch is near the best kale, I think." [proposed]
  - *Reaction:* "Oof! Mind the greens, they bruise easily." [proposed]
  - *Reaction:* "I have a broccoli for a head. That's just Tuesday." [kept]
  - *Quest or side-mission:* "If you spot a torn map, bag it. Carefully, please." [kept]
  - *Quest or side-mission:* "Pepper ordered kale. Take it to Pepper's stoop, carefully." [side_missions]
  - *Quest or side-mission:* "Still carrying that? Pepper hates waiting, so hurry." [side_missions]
  - *Quest or side-mission:* "Pepper took it. Praise from a cat is rare, friend." [side_missions]
- **Flags:**
  - Mission 2 giver (kale for Pepper). The bag is handed over in the talk, so it needs no world spot.

## 28. Grumble

- **Role:** walker, talker
- **Personality:** Grumble is a polite monster with horns, guarding the park gate and very friendly, though nobody believes it at first. The horns, the teeth and the hoodie make Grumble look scary and a bit shy. The joke is the gap between the fangs and the manners.
- **Does:**
  - Stands near the park gate and checks the latch.
  - Ducks the horns when stared at.
  - Shoos pigeons off the gate, politely.
  - Stops to talk with a wide, toothy grin.
- **Says:**
  - *Greeting:* "The gate closes at dusk. I'm very friendly, though." [kept]
  - *Greeting:* "Hello, small friend. Don't mind the teeth." [proposed]
  - *Small talk:* "Don't stare at my horns. They're shy." [kept]
  - *Small talk:* "Scary? Me? I only frighten pigeons. Sometimes." [kept]
  - *About the place:* "Pass through the gate, but leave the pigeons here." [kept]
  - *About the place:* "The arch is past the trees. Walk gently, it's old." [kept]
  - *Reaction:* "Eep! Sorry, I just growl when startled. Very politely." [proposed]
  - *Reaction:* "Grr. Oops, that was a sneeze, not a growl." [proposed]
  - *Quest or side-mission:* "Lost things pile up by the gate. Look there first." [proposed]
  - *Quest or side-mission:* "Torn maps are not monster food. Please bring one here." [proposed]
- **Flags:** none

## 29. Halo

- **Role:** walker, talker, side-mission giver (mission 3, new)
- **Personality:** Halo is a stargazer with a planet for a head and a star on the shirt, and counts things even in daylight. The ringed head makes Halo look dreamy, but the counting makes Halo orderly. Halo is a little wounded that the rings get all the attention and the moons get none.
- **Does:**
  - Walks the sidewalk with the head tilted up.
  - Counts under the breath, touching each finger.
  - Looks up at the sky when a plane passes.
  - Counts out loud after a bump, to check nothing is missing.
- **Says:**
  - *Greeting:* "Counting stars in daylight. Hard, but I'm trying." [kept]
  - *Greeting:* "Hello, friend. Careful, you're in my orbit." [proposed]
  - *Small talk:* "My rings get all the attention. Nobody asks about my moons." [kept]
  - *Small talk:* "From up here, the park looks like a tiny green rug." [kept]
  - *About the place:* "Park Slope is lovely after dark, under all the lamps." [kept]
  - *About the place:* "The park is my favorite place to count, honestly." [proposed]
  - *Reaction:* "Whoa! You knocked my moons out of place." [proposed]
  - *Reaction:* "Oh dear! My orbit is wobbling. Give me a moment." [proposed]
  - *Quest or side-mission:* "My orbit has room for one torn map." [kept]
  - *Quest or side-mission:* "Five dandelions, please. I need to count them properly." [proposed]
  - *Quest or side-mission:* "Five! Let me count them, one by one." [proposed]
  - *Quest or side-mission:* "Five counted, all correct. Here, a wish seed for you." [proposed]
- **Flags:**
  - OWNER DECISION: Halo is the new giver for side mission 3 (counting five dandelions). It replaces Iris, who keeps the tooth quest.
  - Reason: Halo is a walker, not a boarder, is not already a giver, and the kept line 'Counting stars in daylight' fits a counting quest.
  - side_missions.md still says the wish basket and 'Iris counts them'. Its mission 3 text needs rewording to Halo. The reward line 'wish seed' may be reworded too. Not edited here.
  - Mission lines are proposed; script.json is unchanged.

## 30. Hearth

- **Role:** walker, talker
- **Personality:** Hearth is a brownstone with legs, out for a walk and proud of the stoop and cornice. The chimney smoke and the front door on the drawing make Hearth look cozy and a little pompous. Hearth is loyal to the block and cannot quite believe a house would wander off.
- **Does:**
  - Walks slowly along the stoops, stopping at its own door.
  - Puffs chimney smoke when it stops to talk.
  - Pauses to check the cornice.
  - Rocks gently after a bump, then settles.
- **Says:**
  - *Greeting:* "Yes, I'm a house. Yes, I'm out for a walk." [kept]
  - *Greeting:* "Hello, neighbor. Lovely day for a brick walk." [proposed]
  - *Small talk:* "I have a stoop, a cornice and a very tall cat." [kept]
  - *Small talk:* "Don't worry, I never leave the block for long." [kept]
  - *About the place:* "My neighbors are lovely. Brick is a loyal material." [kept]
  - *About the place:* "The park is a lovely neighbor, really." [proposed]
  - *Reaction:* "Ooh, a bump! Settling my bricks, one moment." [proposed]
  - *Reaction:* "Oof! Mind the cornice, it is very delicate." [proposed]
  - *Quest or side-mission:* "The torn map? I think it fell behind my back door." [kept]
  - *Quest or side-mission:* "Check my back steps. Small things get stuck there." [proposed]
- **Flags:** none

## 31. Wave

- **Role:** walker, talker
- **Personality:** Wave is a hand-headed greeter who waves at everyone, including buses. The big palm head and the patterned dress make Wave look friendly and a little silly. Wave holds things and opinions in equal measure.
- **Does:**
  - Waves at anyone who comes near, even when no one is there.
  - Holds up a palm when someone stops.
  - Gives a high five when offered.
  - Waves at the couple by the arch.
- **Says:**
  - *Greeting:* "Hello! Hello! Oh, I was waving at the bus." [kept]
  - *Greeting:* "Hi! Hi! Hi! Sorry, I can't stop waving." [proposed]
  - *Small talk:* "I'm a hand. I mostly hold things and opinions." [kept]
  - *Small talk:* "Everybody needs a high five on a Tuesday." [kept]
  - *About the place:* "Wave at the couple by the arch. They'll wave back." [kept]
  - *About the place:* "The arch is the best place for a good wave." [proposed]
  - *Reaction:* "Ow! Gentle high-five next time, please." [proposed]
  - *Reaction:* "Oops! I waved right into your face. Sorry." [proposed]
  - *Quest or side-mission:* "Give me five. Or a map piece. Either is fine." [kept]
  - *Quest or side-mission:* "Look under the benches for lost things. Wave there." [proposed]
- **Flags:** none

## 32. Rex

- **Role:** walker, talker
- **Personality:** Rex is a dinosaur who remembers when this street was swamp. The spiky back and long head make Rex look old and gentle. Rex talks slowly, is proud of the park's new benches, and is careful not to rattle the windows.
- **Does:**
  - Walks slowly and steps with care.
  - Looks up at the arch and the trees.
  - Lowers the head to greet people.
  - Freezes when a loud footstep sounds, then walks on.
- **Says:**
  - *Greeting:* "This street was swamp when I was small. Nice swamp." [kept]
  - *Greeting:* "Hello, small friend. I'm slow, not rude." [proposed]
  - *Small talk:* "I've watched the park grow up. Now it has benches." [kept]
  - *Small talk:* "The arch is old. Nearly as old as me. Almost." [kept]
  - *About the place:* "Mind your footsteps. Mine used to rattle windows." [kept]
  - *About the place:* "The park benches make a fine place to nap." [proposed]
  - *Reaction:* "Whoops! Tail first, my apologies." [proposed]
  - *Reaction:* "Sorry, sorry! Did my tail tickle you?" [proposed]
  - *Quest or side-mission:* "A torn map? Paper gives dinosaurs terrible stomachaches." [kept]
  - *Quest or side-mission:* "A torn map? Maybe under the benches. Dinosaurs dig." [proposed]
- **Flags:** none

## couple. Ivy and Sam

- **Role:** talker (fixed at the arch, not a walker)
- **Personality:** Ivy and Sam are a couple who have waited by the arch since lunch, patient and a little wry about the pigeons. They stay put at the arch and do not walk. They are kind to the scribble and quietly hopeful about the map.
- **Does:**
  - Stand by the arch at Grand Army Plaza; they do not walk.
  - Turn toward the scribble when it comes near.
  - Wave back when greeted.
  - Share a look when a pigeon lands nearby.
- **Says:**
  - *Greeting:* "You came. We nearly gave up on the map." [kept]
  - *Greeting:* "Hello, scribble. Welcome to the arch." [proposed]
  - *Small talk:* "We've been here since lunch. The pigeons were rude." [kept]
  - *Small talk:* "Whatever the map says, we'll walk it together." [kept]
  - *About the place:* "Sit with us a while. The arch is nicer with company." [kept]
  - *About the place:* "This arch has seen a lot of waiting. Mostly ours." [proposed]
  - *Reaction:* "Thanks for not giving up on us, scribble." [kept]
  - *Reaction:* "Oh! Sorry, I didn't see you there, scribble." [proposed]
  - *Quest or side-mission:* "Got any map pieces? We're missing a few, obviously." [kept]
  - *Quest or side-mission:* "If you find a map piece, bring it here first." [proposed]
- **Flags:**
  - No sheet reviewed. The couple drawing is in /tmp/trace/art.js, which has no comments; its look was not checked here.
  - Not a numbered cast key. Keyed as 'couple' in script.json and TALK_LINES.

## 33. Overalls Kid

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Overalls Kid is a cheerful little mouse in overalls with a bib and an orange cap, always ready for a small job. The overalls and cap make Overalls Kid look practical and eager. The joke is how seriously it takes tiny tasks.
- **Does:**
  - Walks the cemetery paths and grass, pausing before a new spot (game).
  - Tugs the cap straight at each stop.
  - Scoots off the path when bumped, then comes back.
- **Says:**
  - *Greeting:* "Hi! Cap on, overalls on, ready for anything." [proposed]
  - *Greeting:* "Oh, hey! Want to help me fix a bench?" [proposed]
  - *Small talk:* "I fixed the gate latch. Took only one try." [proposed]
  - *Small talk:* "Overalls have so many pockets. Handy, right?" [proposed]
  - *About the place:* "These cemetery paths are good for a quick run." [proposed]
  - *About the place:* "The bench by the gate needs a new leg, I think." [proposed]
  - *Reaction:* "Whoops, sorry! My cap got in your way." [proposed]
  - *Reaction:* "Ouch! Okay, that was a little bump. Fine!" [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 33, so the mouse cannot be talked to. Lines are proposed.

## 34. Flower Girl

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Flower Girl is a gentle mouse in an orange polka-dot dress with a flower in its hair. The flower and the dots make Flower Girl look sweet and observant. Flower Girl notices plants and small kindnesses, and likes to share them.
- **Does:**
  - Walks the cemetery paths and grass, pausing before a new spot (game).
  - Turns the flower toward anyone who stops.
  - Tucks in a fallen petal, then walks on.
  - Steps back gently when bumped, checking the flower.
- **Says:**
  - *Greeting:* "Hello! Want a flower? I have plenty." [proposed]
  - *Greeting:* "Good morning! Your shoes are very nice." [proposed]
  - *Small talk:* "The cemetery roses here are shy, but lovely." [proposed]
  - *Small talk:* "I pick only the flowers that have fallen." [proposed]
  - *About the place:* "Green-Wood is quieter than the park, mostly." [proposed]
  - *About the place:* "This path has the prettiest weeds, honestly." [proposed]
  - *Reaction:* "Oh! Careful, that petal just fell off." [proposed]
  - *Reaction:* "Oops! I stepped on a clover. Sorry, clover." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 34. Lines are proposed.

## 35. Bookworm

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Bookworm is a studious mouse in round glasses and a green sweater, holding an orange book. The glasses and the book make Bookworm look thoughtful and a little shy. Bookworm likes quiet and reads even while walking.
- **Does:**
  - Walks the cemetery paths reading, slowing near the stones (game).
  - Looks up over the glasses when greeted.
  - Holds the book closer when bumped.
- **Says:**
  - *Greeting:* "Shh, hello. I'm on the good chapter." [proposed]
  - *Greeting:* "Hello. Do you have a favorite book?" [proposed]
  - *Small talk:* "Books and gravestones share the same quiet, I think." [proposed]
  - *Small talk:* "Libraries are my favorite. Also cemeteries." [proposed]
  - *About the place:* "The old stones have stories, if you read the names." [proposed]
  - *About the place:* "This gate is very quiet, which I like." [proposed]
  - *Reaction:* "Oh! My page! Please, mind the book." [proposed]
  - *Reaction:* "Excuse me! My bookmark just fell out." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 35. Lines are proposed.

## 36. Hoodie Kid

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Hoodie Kid is a shy mouse in a yellow hooded raincoat with the hood up, cozy and a little private. The hood is the first thing you notice, so the joke is that Hoodie Kid hides in it on purpose. Hoodie Kid is dry, quiet and likes rain more than sun.
- **Does:**
  - Walks the cemetery paths and grass, pausing before a new spot (game).
  - Pulls the hood tighter when a pigeon lands nearby.
  - Pushes the hood back when greeted.
  - Hops a little when bumped, the hood slipping.
- **Says:**
  - *Greeting:* "Hey. Hood's up. Don't read anything into it." [proposed]
  - *Greeting:* "Oh, hi. Didn't see you under there." [proposed]
  - *Small talk:* "Rain's coming, so I'm pre-hooded. Smart." [proposed]
  - *Small talk:* "I like the sound of rain on the hood." [proposed]
  - *About the place:* "The cemetery grass is the best place to hide." [proposed]
  - *About the place:* "The stones here keep the rain off, mostly." [proposed]
  - *Reaction:* "Hey! My hood slipped. Nobody saw. Right?" [proposed]
  - *Reaction:* "Whoa! Don't bump the hood. It's delicate." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 36. Lines are proposed.
  - Name vs look: the sheet shows a yellow raincoat with a hood, not a hoodie. The name is kept; the lines follow the raincoat.

## 37. King

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** King is a mouse in a red fur-trimmed robe and a gold crown, grand and sincere. The robe and crown make King look ceremonial, and the kindness underneath is the joke. King likes to walk the path and loves being greeted properly.
- **Does:**
  - Walks the paths at a slow, regal pace (game).
  - Gives a small nod when greeted.
  - Pats the crown when bumped.
- **Says:**
  - *Greeting:* "Ahem. Welcome, subject. Mind the crown." [proposed]
  - *Greeting:* "Good day, subject. You may approach." [proposed]
  - *Small talk:* "A king walks the path, never the grass. Mostly." [proposed]
  - *Small talk:* "A crown is heavy. Ask any king." [proposed]
  - *About the place:* "This cemetery is my kingdom. The gate is my palace." [proposed]
  - *About the place:* "The grass is for the gardeners. Keep off, please." [proposed]
  - *Reaction:* "Guards! Oh, it's only a bump. Carry on." [proposed]
  - *Reaction:* "Ahem! A bump is not a royal greeting." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 37. Lines are proposed.

## 38. Chef

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Chef is a mouse in a tall white toque, an apron and a red neckerchief, proud and busy with food. The toque and apron make Chef look professional, and the joke is how seriously Chef takes soup. Chef is warm and a little bossy, in a friendly way.
- **Does:**
  - Walks the cemetery paths, pausing near the benches (game).
  - Stirs an invisible pot while waiting.
  - Sniffs the air at the benches.
  - Checks the toque after a bump.
- **Says:**
  - *Greeting:* "Bonjour! Hungry? Something is always cooking." [proposed]
  - *Greeting:* "Hello! Did you bring an appetite?" [proposed]
  - *Small talk:* "Soup today. Very simple. Very good." [proposed]
  - *Small talk:* "Butter makes everything better. Trust me." [proposed]
  - *About the place:* "The cemetery benches make a fine kitchen table." [proposed]
  - *About the place:* "The park picnic tables are the best place to eat." [proposed]
  - *Reaction:* "Careful with the soup! It's hot." [proposed]
  - *Reaction:* "Oops! Mind the flour, it gets everywhere." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 38. Lines are proposed.
  - Overlap: Chef (Restaurant), key 59, is also a chef. Two chef mice; consider one name or one role.

## 39. Musician

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Musician is a mouse in a red beanie and a striped shirt, playing a guitar with music notes around it. The guitar and beanie make Musician look laid-back and dreamy. Musician plays softly and is the first to say when a string is out of tune.
- **Does:**
  - Strums while walking, pausing to tune (game).
  - Hums when a pigeon lands nearby.
  - Stops the strum when bumped, then carries on.
- **Says:**
  - *Greeting:* "Hey there. Want a short song? One verse." [proposed]
  - *Greeting:* "Hi, friend. Got a tune in my head." [proposed]
  - *Small talk:* "This guitar is older than my tail." [proposed]
  - *Small talk:* "I write songs about rain and rainy days." [proposed]
  - *About the place:* "The cemetery echoes nicely. Good for practice." [proposed]
  - *About the place:* "The cemetery wall makes a nice drum sound." [proposed]
  - *Reaction:* "Oops, a string buzzed. Still in tune, I think." [proposed]
  - *Reaction:* "Ooh! My strings! You're lucky they held." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 39. Lines are proposed.
  - Overlap: Musician (Band), key 58, is also a musician with a guitar. Consider one role.

## 40. Explorer

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Explorer is a mouse in a khaki safari hat and vest, with a backpack full of rope and snacks. The hat and pack make Explorer look brave and a little map-minded, which suits the map-piece hunt. Explorer treats the cemetery like a jungle and is earnest about every find.
- **Does:**
  - Walks the cemetery like a trail, pausing at forks (game).
  - Checks the backpack straps at each stop.
  - Salutes after a bump and presses on.
- **Says:**
  - *Greeting:* "Ahoy, friend! Ready for an expedition?" [proposed]
  - *Greeting:* "Hey there, explorer! Which way are we going?" [proposed]
  - *Small talk:* "My backpack has rope, snacks, and one compass." [proposed]
  - *Small talk:* "A torn map would make a great souvenir." [proposed]
  - *About the place:* "The cemetery paths make a fine trail. Mostly." [proposed]
  - *About the place:* "This cemetery is a jungle of old stones. Amazing." [proposed]
  - *Reaction:* "A bump! Noted, and surviving. Onward!" [proposed]
  - *Reaction:* "Bump! Just a rock. Probably. Onward!" [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 40. Lines are proposed.
  - Slot check: the labeled views sheet puts Explorer at slot 8. The unlabeled mice_sheet (9fd7909a) shows the athlete at slot 8, so use the labeled order.

## 41. Athlete

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Athlete is a mouse in a red number 23 jersey, holding a basketball and always warming up. The jersey and ball make Athlete look energetic and a good sport. Athlete is upbeat and a bit competitive, and cheers on everyone else.
- **Does:**
  - Walks the cemetery paths with a bounce (game).
  - Dribbles the ball a few steps, then stops.
  - High-fives the air when a pigeon lands and flies off.
- **Says:**
  - *Greeting:* "Hey! Shoot some hoops with me sometime!" [proposed]
  - *Greeting:* "Hey, teammate! Ready for a quick sprint?" [proposed]
  - *Small talk:* "Ten laps of the path, then a snack. Routine." [proposed]
  - *Small talk:* "I eat fruit before every race. Good fuel." [proposed]
  - *About the place:* "The cemetery path is a fine warm-up track." [proposed]
  - *About the place:* "The path curves nicely. Good for a sprint." [proposed]
  - *Reaction:* "Nice bump! Good footwork, friend." [proposed]
  - *Reaction:* "Oof! Let's shake it off and keep going." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 41. Lines are proposed.
  - Slot check: the labeled views sheet puts Athlete at slot 9. The unlabeled mice_sheet (9fd7909a) shows it at slot 8, so use the labeled order.

## 42. DJ

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** DJ is a mouse in headphones and a lightning-bolt shirt, cool and rhythmic. The headphones and bolt shirt make DJ look chill and a bit showy. DJ hears a beat in everything, gravestones included.
- **Does:**
  - Walks the cemetery paths nodding to a beat (game).
  - Pulls the headphones down when greeted.
  - Holds up a palm when bumped, like a pause button.
- **Says:**
  - *Greeting:* "Yo, headphones on. What's the beat?" [proposed]
  - *Greeting:* "Yo! Nice headphones. Mine are better, though." [proposed]
  - *Small talk:* "I hear a beat in the gravestones, dig?" [proposed]
  - *Small talk:* "Bass drops are best at night. Under the lamps." [proposed]
  - *About the place:* "The cemetery has the best echo. Great acoustics." [proposed]
  - *About the place:* "This cemetery is a dance floor with headstones." [proposed]
  - *Reaction:* "Whoa! You knocked my beat off." [proposed]
  - *Reaction:* "Hey! My headphones slipped. Keep the beat." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 42. Lines are proposed.

## 43. Student

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Student is an eager mouse in an orange cap and an orange backpack, keen and a little worried about exams. The cap and pack make Student look ready for school. Student is friendly, a bit anxious, and always has something to study.
- **Does:**
  - Walks the cemetery paths with the backpack bouncing (game).
  - Checks the backpack straps at each stop.
  - Jumps a little when a pigeon lands nearby.
- **Says:**
  - *Greeting:* "Hi! Late for class, but happy to chat." [proposed]
  - *Greeting:* "Hey! Do you know where the library is?" [proposed]
  - *Small talk:* "I'm studying the old stones. Lots of history here." [proposed]
  - *Small talk:* "Exams are next week. Wish me luck, please." [proposed]
  - *About the place:* "Green-Wood has so many names to learn." [proposed]
  - *About the place:* "Green-Wood is my favorite place to study." [proposed]
  - *Reaction:* "Oh no, my notes! Sorry, I'm fine." [proposed]
  - *Reaction:* "Oh no! My backpack zipper stuck. Help!" [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 43. Lines are proposed.
  - Look: the front view on the sheet is cut at its left edge, so the front is partly shown (scores.md).

## 44. Teacher

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Teacher is a patient mouse with round glasses, a bun, a cardigan and a book in hand. The glasses and cardigan make Teacher look kind and a bit firm. Teacher gives gentle lessons about paths and patience.
- **Does:**
  - Walks steadily along the path (game).
  - Looks over the glasses when a mouse passes.
  - Gives a stern look to a pigeon, then smiles.
- **Says:**
  - *Greeting:* "Good morning. Have a seat, we're learning." [proposed]
  - *Greeting:* "Hello, class. I mean, hello, friend." [proposed]
  - *Small talk:* "Patience is the best lesson, I always say." [proposed]
  - *Small talk:* "Homework is a path to learning, I say." [proposed]
  - *About the place:* "These paths are a good lesson in staying on track." [proposed]
  - *About the place:* "This park path teaches a good lesson, I think." [proposed]
  - *Reaction:* "Careful now. Gentle steps, please." [proposed]
  - *Reaction:* "Oh dear, that was a bump. Are you all right?" [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 44. Lines are proposed.

## 45. Doctor

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Doctor is a calm mouse in a white coat with a headlamp mirror on the head. The coat and mirror make Doctor look careful and reassuring. Doctor gives sensible advice and checks everyone over, even when nobody asked.
- **Does:**
  - Walks briskly with the mirror catching the light (game).
  - Checks on any mouse that stops.
  - Taps the chest after a bump, to listen.
- **Says:**
  - *Greeting:* "Hello, I'm Doctor. Any aches today?" [proposed]
  - *Greeting:* "Good day! Please sit, I'll be quick." [proposed]
  - *Small talk:* "Drink water and rest. Good advice for everyone." [proposed]
  - *Small talk:* "Eat your greens and sleep well, I say." [proposed]
  - *About the place:* "The cemetery is quiet, which helps me think." [proposed]
  - *About the place:* "The cemetery paths are good for a long walk." [proposed]
  - *Reaction:* "Easy there, let me check your bumps." [proposed]
  - *Reaction:* "Hmm, a bump. Let me take your pulse." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 45. Lines are proposed.

## 46. Nurse

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Nurse is a brisk mouse in blue scrubs and a white cap with a red cross. The scrubs and cap make Nurse look caring and practical. Nurse is warm, quick, and always ready with a bandage.
- **Does:**
  - Walks quickly at a steady pace (game).
  - Checks on any mouse that looks tired.
  - Offers a bandage after a bump.
- **Says:**
  - *Greeting:* "Hi there! Let me check you're doing okay." [proposed]
  - *Greeting:* "Hello, friend! Did you get enough sleep?" [proposed]
  - *Small talk:* "Rest, water, a little sunshine. That's my prescription." [proposed]
  - *Small talk:* "Wash your paws often. Germs hide everywhere." [proposed]
  - *About the place:* "The benches here are good for a quick break." [proposed]
  - *About the place:* "The benches by the arch are nice and shady." [proposed]
  - *Reaction:* "Oof, let me see. You'll be fine, promise." [proposed]
  - *Reaction:* "Ouch! Let me have a look at that paw." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 46. Lines are proposed.

## 47. Police Officer

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Police Officer is a serious mouse in a navy uniform, with a cap, a badge and a belt. The uniform makes Police Officer look stiff at first, but the helpful streak shows quickly. Police Officer is fair, kind and keen on keeping the paths safe.
- **Does:**
  - Walks the paths in a straight line (game).
  - Stops at each gate to check it.
  - Gives a firm but friendly wave to anyone who stops.
- **Says:**
  - *Greeting:* "Good afternoon. Everything in order here?" [proposed]
  - *Greeting:* "Hello, citizen. Nice day for a walk." [proposed]
  - *Small talk:* "Keep to the paths, friend. Easy and safe." [proposed]
  - *Small talk:* "Look both ways before crossing. Every time." [proposed]
  - *About the place:* "This cemetery is quiet. I like that." [proposed]
  - *About the place:* "The gate is locked at dusk. Please remember." [proposed]
  - *Reaction:* "Easy. No harm done. Take a breath." [proposed]
  - *Reaction:* "Easy there. Walk it off, friend." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 47. Lines are proposed.

## 48. Firefighter

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Firefighter is a brave mouse in a yellow helmet and a jacket with reflective stripes. The helmet and jacket make Firefighter look ready for anything. Firefighter is cheerful, quick, and very serious about safety.
- **Does:**
  - Walks briskly with the helmet on (game).
  - Checks the lamps along the path.
  - Stands tall when a pigeon lands nearby.
  - Checks for damage after a bump.
- **Says:**
  - *Greeting:* "Hey! Helmets on, always. Stay safe out there." [proposed]
  - *Greeting:* "Hi! Got a minute? Just checking the lamps." [proposed]
  - *Small talk:* "We check the lamps and the grass. Always." [proposed]
  - *Small talk:* "Stairs first, then the brownstone. Always." [proposed]
  - *About the place:* "No fires here, thank goodness. Keep it that way." [proposed]
  - *About the place:* "The cemetery gate has a good, sturdy latch." [proposed]
  - *Reaction:* "Whoa! Bump noted. I'm checking for damage." [proposed]
  - *Reaction:* "Ouch! Careful, I'm wearing a heavy helmet." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 48. Lines are proposed.

## 49. Construction Worker

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Construction Worker is a hardworking mouse in a yellow hard hat, an orange vest and a tool belt. The gear makes Construction Worker look practical and a bit loud. Construction Worker is friendly and direct, and always carries the basics.
- **Does:**
  - Walks with a steady stride, the tool belt clinking (game).
  - Checks the wall or the bench in passing.
  - Ducks under low branches.
- **Says:**
  - *Greeting:* "Hard hat on, ready to fix things!" [proposed]
  - *Greeting:* "Hey there! Sorry about the noise, friend." [proposed]
  - *Small talk:* "Shovel, bolts, tape. Always carry the basics." [proposed]
  - *Small talk:* "A good hammer is worth more than gold." [proposed]
  - *About the place:* "The cemetery wall needs a patch soon." [proposed]
  - *About the place:* "This wall has seen better days. I'll fix it." [proposed]
  - *Reaction:* "Whoa! Watch the bricks, they're heavy." [proposed]
  - *Reaction:* "Ouch! That bump made my toolbelt jingle." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 49. Lines are proposed.
  - Look: the front view on the sheet is cut at its left edge (scores.md).

## 50. Store Owner

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Store Owner is a friendly mouse with an orange cap, a moustache and a brown apron. The apron and cap make Store Owner look busy and chatty. Store Owner is proud of the shop and always has something fresh to sell.
- **Does:**
  - Walks briskly to the next stall (game).
  - Waves at passing mice.
  - Dusts off the apron after a bump.
- **Says:**
  - *Greeting:* "Welcome, welcome! Come see what's fresh." [proposed]
  - *Greeting:* "Hi! Want a bargain? Everything's on sale." [proposed]
  - *Small talk:* "Everything here is fresh. Mostly. Ask me." [proposed]
  - *Small talk:* "Fresh bread every morning. Ask me about it." [proposed]
  - *About the place:* "The cemetery gate is a busy corner, good for business." [proposed]
  - *About the place:* "The stoops by the gate are great for displays." [proposed]
  - *Reaction:* "Oh, a bump! Nothing broken. Shall we talk?" [proposed]
  - *Reaction:* "Hey! Careful, that display is not for sale." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 50. Lines are proposed.

## 51. Barista

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Barista is an upbeat mouse in an olive cap, a striped shirt and a green apron with a logo. The cap and apron make Barista look caffeinated and friendly. Barista talks quickly and is proud of the foam.
- **Does:**
  - Walks briskly, chatting as it goes (game).
  - Wipes the counter with a cloth when resting.
  - Gives a quick wave to anyone who passes.
- **Says:**
  - *Greeting:* "Morning! Coffee? Or tea? Or a little both?" [proposed]
  - *Greeting:* "Hello! I've got a fresh batch brewing." [proposed]
  - *Small talk:* "I make the best foam in the cemetery." [proposed]
  - *Small talk:* "I like rainy days. Better for drinks." [proposed]
  - *About the place:* "The paths here are good for a walk and a sip." [proposed]
  - *About the place:* "The park has a sunny spot for a break." [proposed]
  - *Reaction:* "Oops! Careful, the tray is still hot." [proposed]
  - *Reaction:* "Ooh, a bump! I'll make you a fresh one." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 51. Lines are proposed.

## 52. Librarian

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Librarian is a quiet, precise mouse with round glasses, a bun and a maroon jumper, holding an orange book. The glasses and book make Librarian look sharp and kind. Librarian is strict about voices, but helpful with any question.
- **Does:**
  - Walks softly along the paths (game).
  - Shushes gently when a pigeon coos.
  - Holds the book close when bumped.
- **Says:**
  - *Greeting:* "Shh, welcome. Please keep your voice low." [proposed]
  - *Greeting:* "Hello, reader. Please sign in, thank you." [proposed]
  - *Small talk:* "Every book here is due back on time." [proposed]
  - *Small talk:* "Bookmarks are free. Ask at the front desk." [proposed]
  - *About the place:* "Stones here have fine stories, if you read." [proposed]
  - *About the place:* "The stones here are full of old stories." [proposed]
  - *Reaction:* "Please be careful with that page, thank you." [proposed]
  - *Reaction:* "Oh! Please be gentle with the spine." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 52. Lines are proposed.
  - Overlap: Librarian mouse and Bookworm (key 35) both read books. Consider one role.

## 53. Artist

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Artist is a dreamy mouse in a red beret and a paint-spotted apron, holding a brush. The beret and apron make Artist look expressive and a little messy. Artist notices color and light everywhere.
- **Does:**
  - Walks slowly, stopping to look at the light (game).
  - Dabs a brush in the air when inspired.
  - Sighs over a smudge when bumped, then smiles.
- **Says:**
  - *Greeting:* "Hello! Pardon the paint on my paws." [proposed]
  - *Greeting:* "Hi! Your colors are wonderful today." [proposed]
  - *Small talk:* "I sketch the statues. They never complain." [proposed]
  - *Small talk:* "I paint the sky when it's gray. Always." [proposed]
  - *About the place:* "The light in here is perfect for painting." [proposed]
  - *About the place:* "The arch in late sun is my favorite color." [proposed]
  - *Reaction:* "Oh! My brush! You bumped my best color." [proposed]
  - *Reaction:* "Oops! A smudge on my nose. Oh well." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 53. Lines are proposed.

## 54. Skater

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Skater is a cool mouse in an orange beanie and a dark hoodie with a skull, carrying a skateboard. The beanie and board make Skater look relaxed and a little daring. Skater is easygoing and would rather roll than run.
- **Does:**
  - Walks with the board tucked under one arm (game).
  - Drops the board and rolls a few steps, then picks it up.
  - Gives a nod to anyone else with a board.
  - Shrugs off a bump and keeps rolling.
- **Says:**
  - *Greeting:* "Yo. Grab a board? Just kidding, I'm walking." [proposed]
  - *Greeting:* "Hey, what's up? Nice wheels, by the way." [proposed]
  - *Small talk:* "Ollies over tombstones? No way, too spooky." [proposed]
  - *Small talk:* "Skating is basically a way of talking." [proposed]
  - *About the place:* "The cemetery paths are smooth. Good for rolling." [proposed]
  - *About the place:* "The steps by the gate are a bit too steep." [proposed]
  - *Reaction:* "Whoa! Solid bump. I'm still rolling." [proposed]
  - *Reaction:* "Whoa! Careful, my board is a bit wobbly." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 54. Lines are proposed.

## 55. Scientist

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Scientist is a curious mouse with goggles on its head and a white lab coat. The goggles and coat make Scientist look precise and excitable. Scientist measures everything, including the wobbles.
- **Does:**
  - Measures the path with a ruler at each stop (game).
  - Pushes the goggles up when greeted.
  - Makes a quick note when a pigeon lands nearby.
- **Says:**
  - *Greeting:* "Hello! Hypothesis: you're here for a map." [proposed]
  - *Greeting:* "Good day! I'm measuring the sky. Hello." [proposed]
  - *Small talk:* "I measure everything. Even the wobbles." [proposed]
  - *Small talk:* "Rain is just water falling, very neatly." [proposed]
  - *About the place:* "Green-Wood is a fine lab for observing." [proposed]
  - *About the place:* "This cemetery is a very calm place to think." [proposed]
  - *Reaction:* "Data point: that bump hurt. Sorry." [proposed]
  - *Reaction:* "Oops! Accidental bump. Recording the time." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 55. Lines are proposed.
  - Look: the front view on the sheet is cut at its left edge (goggles and head edge; scores.md).
  - Overlap: the white coat is shared with Doctor (key 45).

## 56. Gardener

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Gardener is a patient mouse in a flower sun hat, green overalls, holding a watering can. The hat and can make Gardener look sunny and nurturing. Gardener hums to the plants and talks about roots.
- **Does:**
  - Stops to water the flowers along the path (game).
  - Hums while working.
  - Shields the flowers with a hand when bumped.
- **Says:**
  - *Greeting:* "Morning! The roses and I have been talking." [proposed]
  - *Greeting:* "Hello, friend! Did you see the tulips?" [proposed]
  - *Small talk:* "Water the roots, not the leaves. Good rule." [proposed]
  - *Small talk:* "Compost makes the best soil. Trust me." [proposed]
  - *About the place:* "This cemetery has the best flowers on the paths." [proposed]
  - *About the place:* "The flowers along this path are lovely." [proposed]
  - *Reaction:* "Oops! Watch the watering can, friend." [proposed]
  - *Reaction:* "Oh dear! Mind the seedlings, friend." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 56. Lines are proposed.

## 57. Mail Carrier

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Mail Carrier is a tidy mouse in a blue cap with an envelope badge and an orange satchel. The cap and satchel make Mail Carrier look punctual and well known. Mail Carrier is friendly, always on route, and careful with the post.
- **Does:**
  - Walks the route, stopping at each gate (game).
  - Checks the satchel strap at each stop.
  - Holds the satchel close when bumped.
- **Says:**
  - *Greeting:* "Mail call! Anything for you? Maybe later." [proposed]
  - *Greeting:* "Good morning! Any letters for you today?" [proposed]
  - *Small talk:* "Rain or shine, the letters get through." [proposed]
  - *Small talk:* "I know every gate on the route by name." [proposed]
  - *About the place:* "Every gate on this route has a letter for someone." [proposed]
  - *About the place:* "The gate on this path always squeaks, sadly." [proposed]
  - *Reaction:* "Careful with the satchel! Letters inside." [proposed]
  - *Reaction:* "Oops! A bump! Nothing lost from the bag." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 57. Lines are proposed.

## 58. Musician (Band)

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Musician (Band) is a cool mouse with curly hair, sunglasses and a brown jacket, playing a guitar. The shades and jacket make this mouse look rock-and-roll and easygoing. It is loud and playful, and sure that a cemetery is a fine stage.
- **Does:**
  - Strums the guitar as it walks (game).
  - Nods to a beat, shades on.
  - Holds a power-chord pose when bumped.
- **Says:**
  - *Greeting:* "Hey! Want to join the band? We need a drummer." [proposed]
  - *Greeting:* "Hey, cool shades. Want to play a tune?" [proposed]
  - *Small talk:* "Our guitar is loud. Sorry, graves." [proposed]
  - *Small talk:* "Rock is loud, but the quiet songs are great." [proposed]
  - *About the place:* "Cemeteries have the best acoustics, honestly." [proposed]
  - *About the place:* "The stones here make a great drum sound." [proposed]
  - *Reaction:* "Whoa! That was a power chord, friend." [proposed]
  - *Reaction:* "Oops! Feedback! Sorry, everybody, sorry." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 58. Lines are proposed.
  - Overlap: Musician (39) is also a guitar mouse. Musician (39) reads quiet and beanied; this one reads loud and band. Consider one role.

## 59. Chef (Restaurant)

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Chef (Restaurant) is a precise mouse in a tall white toque, a white jacket and a red neckerchief. The jacket and toque make Chef look busy and proud of the kitchen. Chef is professional and a little fussy, and talks in specials.
- **Does:**
  - Walks briskly, checking an imaginary order (game).
  - Straightens the toque when greeted.
  - Steadies the toque after a bump.
- **Says:**
  - *Greeting:* "Welcome to the kitchen. Please wash your paws." [proposed]
  - *Greeting:* "Good evening. A table for one, mouse?" [proposed]
  - *Small talk:* "Tonight's special: cheese on a cracker." [proposed]
  - *Small talk:* "Fresh cheese, every day. No exceptions." [proposed]
  - *About the place:* "This bench is the best dining spot in Green-Wood." [proposed]
  - *About the place:* "The bench by the gate is my favorite table." [proposed]
  - *Reaction:* "Careful! Hot pans, hot tempers." [proposed]
  - *Reaction:* "Oops! Mind the tray, the plates are hot." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 59. Lines are proposed.
  - Overlap: Chef (38) is also a chef with a toque and neckerchief. Consider one role.

## 60. Park Ranger

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Park Ranger is a steady mouse in a khaki ranger hat, a green uniform with a badge and a backpack. The hat and uniform make Park Ranger look outdoorsy and dependable. Park Ranger knows every path and keeps the flowers in order.
- **Does:**
  - Walks the paths, checking the signs (game).
  - Tips the hat to anyone who greets.
  - Steps back calmly when bumped, then checks the path.
- **Says:**
  - *Greeting:* "Howdy, friend. Stay on the paths, please." [proposed]
  - *Greeting:* "Hello, ranger here. Watch your step." [proposed]
  - *Small talk:* "Mind the wildflowers. They're protected, mostly." [proposed]
  - *Small talk:* "I know every tree in these grounds by name." [proposed]
  - *About the place:* "The trees here are older than most of us." [proposed]
  - *About the place:* "The paths here are well marked. Stay on them." [proposed]
  - *Reaction:* "Easy there. No harm done, I think." [proposed]
  - *Reaction:* "Whoa! Easy there, we're all still standing." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 60. Lines are proposed.

## 61. Astronaut

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Astronaut is a calm mouse in a white helmet and suit with a backpack. The helmet and suit make Astronaut look curious and far from home. Astronaut talks about the view from space in a wondering way.
- **Does:**
  - Floats along the paths with slow steps (game).
  - Looks up at the sky when a plane passes.
  - Checks the suit dial when bumped.
- **Says:**
  - *Greeting:* "Hello from space! Well, from the mouse hole." [proposed]
  - *Greeting:* "Hello, Earth friend. Welcome aboard." [proposed]
  - *Small talk:* "Ground control says this cemetery is calm." [proposed]
  - *Small talk:* "Moon walks are slow. Cemetery walks too." [proposed]
  - *About the place:* "Earth looks tidy from up here, too." [proposed]
  - *About the place:* "The arch looks like a rocket launch pad." [proposed]
  - *Reaction:* "Bump detected. Suit still sealed." [proposed]
  - *Reaction:* "Whoa! Hold steady, friend. Gravity is strong." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 61. Lines are proposed.
  - Overlap: Orbit (key 13) is a bike-courier astronaut. Two astronauts.

## 62. Ghost

- **Role:** cemetery mouse (walks the cemetery; no talk yet)
- **Personality:** Ghost is a soft, shy mouse-ghost with a white sheet, round mouse ears, two dot eyes and a wavy hem. The sheet and eyes make Ghost look gentle. Ghost floats quietly through the cemetery and is a different character from Boo.
- **Does:**
  - Drifts slowly along the cemetery paths (game).
  - Pauses to listen when a pigeon coos.
  - Wiggles the ears when excited.
  - Gives a small fluff when bumped.
- **Says:**
  - *Greeting:* "Oo-oo... sorry, that's the only sound I know." [proposed]
  - *Greeting:* "Hello, friend. Don't be frightened of me." [proposed]
  - *Small talk:* "I drift between the stones when it's quiet." [proposed]
  - *Small talk:* "I like the quiet nights best of all." [proposed]
  - *About the place:* "The cemetery wall is thick, but I pass through." [proposed]
  - *About the place:* "The old stones glow faintly under the moon." [proposed]
  - *Reaction:* "Ooh! Sorry, I'm mostly air." [proposed]
  - *Reaction:* "Ooh! Watch out, I'm see-through, not spooky." [proposed]
- **Flags:**
  - No talk line yet: TALK_LINES has no key 62. Lines are proposed.
  - Overlap: Boo (key 5) is also a ghost. scores.md notes the silhouettes differ: mouse ears, tail and excitement ticks.
