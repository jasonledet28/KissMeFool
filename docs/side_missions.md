# The Scribble: Map Pieces, side missions (design spec)

## Index

1. **Mabel's Lost Crown**. Find. Giver: Mabel (key 9).
2. **Kale for Pepper**. Delivery. Giver: Brock (key 27). Receiver: Pepper (key 3).
3. **Halo's Five Wishes**. Counting. Giver: Halo (key 29). (Moved from Iris by owner decision; Iris keeps the tooth quest.)
4. **Bolt's Sign Walk**. Route. Giver: Bolt (key 7).
5. **Stella's Sunday Set**. Choice. Giver: Stella (key 14).

## Shared notes

- **Givers.** All five givers are cast characters that already talk: walkers from WALK_CAST, and one rider from RIDE_CAST. No boarder, no couple and no cemetery mouse is used. The cemetery mice now spawn in the game as keys 33 to 62 (see Dependencies, item 8).
- **Where a giver stands.** Walkers patrol their sidewalk line and riders stay in the avenue bike lanes. Both stop while talking (`talkingWith`). "Where the giver stands" therefore means where they start. No mission needs a giver to stay put.
- **Talking.** E talks to the nearest talker within TALK_R (3 units). Boarders are not talkers (see Dependencies).
- **Inventory.** The tooth mission's inventory is in the game (m16: `inv`, `INV_DEFS`, `invAdd`, `invTake`, the panel and the I list). Every item below needs an entry in `INV_DEFS` and a count in `inv`.
- **Talk-line states.** Each giver has three lines: before, holding, done. `TALK_LINES` now holds a set of approved ambient lines per key (personalities.json), and `MISSION_LINES` holds each giver's mission lines by state (agent_chars talk-line patch). The game still needs the state-based lookup that picks from `MISSION_LINES`, as `questTalk` does for the tooth.
- **Units.** 1 unit = 1.4 m. WALK = 1.5 units a second.
- **Places used.** Avenues: 7th Ave (x −222), 8th Ave (x −76), Prospect Park W (x 70). Streets: Carroll St (z −110), Garfield Pl (z −55), Montgomery Pl (z 0), 1st St (z 55), 2nd St (z 110). Park: x 76.75 to 120. Playgrounds on the park's west side at z −54 to −42, z −24 to −8 and z 30 to 44 (x 88 to 100). Cemetery: Green-Wood Cemetery, gate at about (−3, 122), grounds from z 122 to 188, x −69 to 63.

---

## 1. Mabel's Lost Crown

**Summary.** Mabel lost a paper crown in the park on the way to a party. The scribble finds it on the grass and brings it back.

**Kind.** Find.

1. **Giver.** Mabel (key 9), "a princess running late for a party" (WALK_CAST). Mabel walks a sidewalk and stops when talked to.
2. **Request.** "I lost my crown on the way here. Could you look on the park grass?"
3. **Item.** A paper crown: a thin band with three points and two dots for jewels, in one ink line. It sits on park grass east of the playground at z −24 to −8, at about **(110, −16)**. That is clear of the walk along the park's west side (x ≈ 84) and of the Prospect Park sign at (112, 0). Not on a road or in a building.
4. **Steps.**
   - Find the crown on the grass and pick it up.
   - Talk to Mabel while holding it. The crown leaves the inventory and the reward arrives.
   - No extra step.
5. **Reward.** One inventory item: a birthday ribbon.
6. **Talk lines.**
   - Before: "Have you seen my crown? I lost it near the park." (11 words)
   - Holding: "My crown! Thank you, I'd have been late without it." (10 words)
   - Done: "Thanks, scribble. Now I'm only a little late." (8 words)
7. **Dependencies.** The inventory with an item slot. A pick-up on contact, like the map pieces. The talk-line states. Crown art in the ink style.
8. **Not verified in the game.** The crown spot at (110, −16) is clear of park trees and the playground fence. Only the playground coordinates are confirmed. Their names are not, since the code comment names three playgrounds without tying each name to a spot.

---

## 2. Kale for Pepper

**Summary.** Brock has kale ordered by Pepper, the cat who guards a stoop. The scribble carries it over and delivers it.

**Kind.** Delivery. Pick up from one character, bring to another.

1. **Giver.** Brock (key 27), "a greengrocer with a broccoli for a head" (WALK_CAST). Brock walks a sidewalk and stops when talked to.
2. **Request.** "Pepper ordered kale. Take it to Pepper's stoop, carefully." (The receiver is named in the request.)
3. **Item.** A small paper bag of kale, with a folded top and green leaves at the rim. It is not placed in the world. Brock hands it over in the talk, and it goes into the inventory. The bag does not need a spot.
4. **Steps.**
   - Talk to Brock to accept. The bag goes into the inventory.
   - Carry the bag and find Pepper (key 3), "a cat who treats the stoop as property" (WALK_CAST). Pepper also walks a sidewalk.
   - Talk to Pepper while holding the bag. The bag leaves the inventory and Pepper gives the reward.
   - Extra step: none.
5. **Reward.** One inventory item: a paw sticker, given by Pepper.
6. **Talk lines.**
   - Brock, before: "Pepper ordered kale. Take it to Pepper's stoop, carefully." (9 words)
   - Brock, holding: "Still carrying that? Pepper hates waiting, so hurry." (8 words)
   - Brock, done: "Pepper took it. Praise from a cat is rare, friend." (10 words)
   - Pepper, on delivery (one extra line, outside the three-state scheme): "Kale? Acceptable. Here, a paw sticker. Don't tell anyone." (9 words)
7. **Dependencies.** The inventory. The talk-line states, plus the receiver's delivery line. A check that a delivery item is held when talking to a different character than the giver, so Pepper's line is triggered by holding the bag and not by the mission state alone.
8. **Not verified in the game.** That Pepper is reachable on the walk (they keep walking, like every walker). The bag art does not exist yet.

---

## 3. Halo's Five Wishes

**Summary.** Halo counts things, even stars in daylight, and wants five dandelions to count. The scribble picks five from the cracks on 8th Ave and brings them to Halo, who counts them.

**Kind.** Counting. Collect a set number, then talk to the giver.

1. **Giver.** Halo (key 29), "a stargazer with a planet for a head" (WALK_CAST). Halo walks a sidewalk and stops when talked to. Owner decision: Halo replaces Iris (key 15), who keeps the tooth quest (`QUEST.giver` = 15).
2. **Request.** "Five dandelions, please. I need to count them properly." (Halo's approved before line; it does not say where the dandelions are.)
3. **Item.** Five dandelions. Each is a small ink flower head on a thin stem, one per crack. They sit on the east sidewalk of 8th Ave between Garfield Pl and 1st St, with the spots spread along x about −69.8, toward the building side of the sidewalk. Keep them between z −45 and z 45. Keep at least 8 units between any two, and keep at least 3 units from the 8th Ave board at (−70.3, 27.5). Keep them off the street tree pits (every 5.4 units, 0.5 units from the curb), the hydrants and the bins at the corners. Not on a road or in a building.
4. **Steps.**
   - Pick up each dandelion. Each pick-up counts up on the HUD, as the map pieces do ("Wishes n of 5").
   - Once five are held, talk to Halo. Halo counts them.
   - Extra step: none.
5. **Reward.** One inventory item: a wish seed, a small seed puff.
6. **Talk lines.**
   - Before (also used while fewer than five are held): "Five dandelions, please. I need to count them properly." (9 words)
   - Holding (all five): "Five! Let me count them, one by one." (8 words)
   - Done: "Five counted, all correct. Here, a wish seed for you." (10 words)
   - These are Halo's approved lines (personalities.json, key 29). The game holds them as `MISSION_LINES[29]`.
7. **Dependencies.** The pick-up counter. The inventory. The talk-line states, with the before line covering "fewer than five". Dandelion art, which does not exist yet.
8. **Not verified in the game.** The five spots avoid the street trees, hydrants and bins. Those positions are random or seeded, so the spots need a clearance check against the built sidewalk.

---

## 4. Bolt's Sign Walk

**Summary.** Bolt reads every street sign on the block. The scribble walks past three signs, in order, and Bolt reads them aloud.

**Kind.** Route. Visit stops in a set order, then return.

1. **Giver.** Bolt (key 7), "a robot who reads every street sign aloud" (WALK_CAST). Bolt walks a sidewalk and stops when talked to.
2. **Request.** "I read every sign on this block. Care to join me?"
3. **Item.** A route slip: a small paper slip listing the three signs, given when the walk starts. It goes into the inventory. The three stops are the existing sign boards:
   - Stop 1: the Garfield Pl board at the 8th Ave corner, at about **(−67.4, −51.2)**.
   - Stop 2: the Montgomery Pl board at the 8th Ave corner, at about **(−67.4, 3.8)**.
   - Stop 3: the 8th Ave name board mid-block, between Montgomery Pl and 1st St, at about **(−70.3, 27.5)**.
   - These are computed from the code's `STREETS`, `SZ`, `AVE` and `MID_BLOCK_Z` values. They are not seen in a render.
4. **Steps.**
   - Talk to Bolt and take the route slip.
   - Walk to stop 1, then stop 2, then stop 3. Each stop is reached within about 2 units of its board. The stops must be visited in order. Visiting out of order does not reset anything; the slip just waits for the next stop.
   - Return to Bolt and talk. The route slip leaves the inventory.
   - The walk is about 80 units, roughly 55 seconds at WALK.
5. **Reward.** One inventory item: a street-name card.
6. **Talk lines.**
   - Before: "I read every sign on this block. Care to join me?" (11 words)
   - Holding (route slip held): "Got the slip? Garfield, Montgomery, then the 8th Ave board." (10 words)
   - Done: "Beep! All three read aloud. Take this street-name card." (9 words)
7. **Dependencies.** The inventory. A proximity trigger at each sign board, which is new: the sign sprites exist, but nothing reads them as places. A route state that holds the stop index. The talk-line states.
8. **Not verified in the game.** That the stop boards sit on open sidewalk at the positions above, because the code only places them, and the render has not been checked.

---

## 5. Stella's Sunday Set

**Summary.** Stella needs one note for the Sunday set. The scribble can bring either a pitch pipe from the park or a songbook from the cemetery. Either one finishes the mission, and each gives a different reward.

**Kind.** Choice. The choice is which errand to run. Both errands are open at once, and neither can fail.

1. **Giver.** Stella (key 14), "a star-headed busker on a bike with a speaker" (RIDE_CAST). Stella rides the bike lanes and stops when talked to.
2. **Request.** "Bring me the pitch pipe or my songbook. Either will do."
3. **Items.** The player picks one:
   - **Option A, pitch pipe.** A small metal pipe with a ring, on park grass east of the playground at z 30 to 44, at about **(110, 37)**. Not on the walk along x ≈ 84 and not on the ballfields at x 100, z 66 and z 104.
   - **Option B, songbook.** A small book with ink lines, on the cemetery grass just inside the gate, at about **(−10, 127)**. That is about 7 units west of the central cemetery path (x −3). The gate is at (−3, 122).
   - Neither is placed inside a building or on a road.
4. **Steps.**
   - Talk to Stella and accept. Both options are open.
   - Find either item and pick it up.
   - Talk to Stella while holding it. The item leaves the inventory and the reward for that item arrives. The other item, if it was ever found, is not touched.
   - Extra step: none.
5. **Reward.** Option A gives a star sticker. Option B gives a folded song sheet. Each is one inventory item.
6. **Talk lines.**
   - Before: "Bring me the pitch pipe or my songbook. Either will do." (11 words)
   - Holding (either item): "Perfect, that's the note I need! Hold it still." (9 words)
   - Done, pitch pipe: "The pitch pipe! Here, a star sticker for the set." (10 words)
   - Done, songbook: "My songbook, found! Here, a folded song sheet." (8 words)
7. **Dependencies.** The inventory. The pick-up. The talk-line states, with two done lines keyed by which item is held. No dialogue-choice UI is needed, because the choice is which errand to run. Pitch pipe and songbook art does not exist yet.
8. **Not verified in the game.** That the pitch pipe and songbook spots are clear of park trees and cemetery stones. The stones are placed at random, so the songbook spot needs a clearance check against `cemObs`.

---

## Dependencies (all missions)

1. **Inventory.** Built for the tooth mission (m16); each item below still needs an `INV_DEFS` entry. The missions add these items: birthday ribbon, kale bag, paw sticker, wish seed, route slip, street-name card, star sticker, folded song sheet. The crown, dandelions, pitch pipe and songbook are consumed on hand-in.
2. **Talk-line states.** Each giver needs a before, holding and done line. The lines are in `MISSION_LINES` (by giver key and state); `TALK_LINES` holds the ambient sets. The state lookup has to pick the line from the mission's state, ahead of the ambient set, as `questTalk` does for the tooth.
3. **Pick-up on contact.** Used by Mabel's crown, Halo's dandelions and Stella's items. Modelled on the map pieces, with the count HUD.
4. **Sign proximity trigger.** Used by Bolt's route. New.
5. **Art.** Ink items needed: crown, dandelion, kale bag, route slip, pitch pipe, songbook. Reward items also need art. None of these exists in the game.
6. **Placement clearance.** Every item spot needs checking against the built scene: park trees and playground fences, sidewalk tree pits, hydrants and bins, and cemetery stones. These are random or seeded, so the spots are approximate.
7. **Boarders are not talkers.** `talkers` takes walkers, riders, the cemetery mice and the couple. The boarders (keys 1, 4, 6, 8, 20, 22) are filler with no talk. The tooth giver is Iris (key 15), a walker, decided 15:59 (not Teddy, key 4, who is a boarder). These five missions avoid boarders.
8. **Cemetery mice.** The mice now spawn in Green-Wood as keys 33 to 62 (m16: `CEMETERY_MICE`, drawn from `cemetery/ref/mice_views_sheet.png` and `mice_more_sheet.png`) and talk with their approved lines. They are not in `script.json`. None is used here. Once they are spawned and given keys, they could replace a cast giver in mission 5, where the songbook is already in the cemetery.

## Not verified in the game (summary)

- Every character key and every place name in this spec is read from the code and the script. Nothing has been run or rendered.
- Item spots, sign positions and the route's walking time are computed from the constants. A build and a play-through would confirm them.
- Nothing in this spec adds combat, a timer or a failure state.
