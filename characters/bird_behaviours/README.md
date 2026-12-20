# Bird personalities, round 1 (on top of m26)

Eight of the twenty birds now have a behaviour of their own. The other twelve are as in m26 (walk, peck, scatter when the scribble comes within 4 units).

```
python3 patch_behave.py /tmp/map/publish/next/m26.html m26_behave.html        # bird_behave.js + 7 asserted exact replacements
python3 /tmp/map/agent_chars/chars/build_chars.py $PWD/m26_behave.html $PWD/out /tmp/map/build_data_chars
python3 check_behave.py $PWD/out/park_index.html                               # 62 checks, about 4 minutes
python3 shots.py $PWD/out/park_index.html shots [name...]                      # the strips in shots/, about 15 minutes for all
```

Files: `bird_behave.js` (all the new code, one block), `patch_behave.py`, `m26_behave.html` (the new template), `out/park_index.html` (built page),
`out_m26/` (plain m26 build, for the performance comparison), `bdrive.py` (test driver shared by the check and the shots), `test_results/` (logs).

## What is built

| Bird | File name | What it does | Home |
|---|---|---|---|
| 4 | spike | Faces the scribble and warns at 5 units; at 3 jumps up and down in bursts of four with both wings flapping (surprise burst on the first hop); one short charge that stops short; out of puff after 6 s (sweat drops), then again; when the scribble leaves, a last hop and two hard pecks. Never flies. Never nearer than 0.9 units: it backs off, still facing. | none |
| 19 | ace | "!" and a head dip, flies straight away and up, banks in a half circle, comes back and flies at the scribble's shoulder for 12 s (circles overhead if the scribble stops, and lands after 3 s), lands a unit away, looks up, lifts its wing in a salute, flies back to where it took off. | none (returns to its take-off spot) |
| 13 | tuft | Runs to 2 units from the scribble, both wings up, then three different gags out of five (hair shake, ta-da with a star, silly walk, pratfall, peekaboo behind the hair), looking at the scribble after each; after three a proud bow with a star and a happy hop. If the scribble walks off (beyond 6) in the middle, it droops (hair sinks, head down, one sweat drop) and shuffles home. The scribble does not react. | fixed: the first sidewalk, 9 units east of the start |
| 12 | flora | Keeps 5 units from the scribble: steps back when it comes, follows when it goes, stands on one leg when it stops, comes to 4 units after 5 s of standing. Gives up after 25 s. No emote. | her spawn spot |
| 6 | specs | "?", walks up to 1 unit, tilts its head one way then the other with a side step between; if the scribble stands 3 s: "!", a hop and two pecks; if it walks on, follows for 4 s. | none |
| 14 | confetti | "!" and a hop, runs up to 0.6 units, three hops turning left and right with a heart, once round the scribble, walks beside it for 3 s, a last hop. | none |
| 11 | hoot | Always asleep on its spot: zzz every 4 s (only while the scribble is within 14 units), one ear twitches within 4 units, both ears up within 2 and it turns slowly to keep the scribble in view, a slow wing lift if the scribble stands 3 s. Never steps away from the scribble. | fixed: the north sidewalk of 3rd Street, across the road from the cemetery |
| 3 | stripes | Stands dead still while the scribble is near; creeps after it while it walks away; freezes with one leg up the moment it stops; a small nod if the scribble comes back to within 1 unit. | none |

Shared rules, all in `bird_behave.js`:
- One act at a time per bird, a cooldown after each, at most 3 birds acting at once (Hoot's sleep does not count).
- A bird with a behaviour never takes the old scribble scatter. The twelve others still do.
- Cars, bikes and boards: any bird (stars too, Spike and Hoot included) takes off only when one would hit it within 0.5 s (inside the vehicle's swept box plus 0.25 units). It flies to the side it is already on, for the shortest of 0.6 to 1.2 s that ends on walkable ground, else today's 1.6 s. A standing vehicle scatters nothing. In m26 vehicles did not scatter birds at all.
- Emotes are the people's own emote drawings (the kit cells in the character atlas), on up to three shared cards above the bird. No new art, no new texture.
- Pose limits are unchanged: head within the pose-test peck angle, wings within the raise (and the caps of 12 and 19), legs within the 9 px lift. The hair of 13 and the ears of 11 are the only parts moved that m26 did not move.
- While a bird idles it is exactly an m26 bird, except that a bird with a home turns back when it is 4.5 units from it (leash 6).

## Tuning numbers (`BH_TUNE` in `bird_behave.js`; units, seconds; "share" = part of the pose-test angle)

| Where | Name | Value | Meaning |
|---|---|---|---|
| all | maxActs | 3 | birds acting at once |
| all | leash | 6 | a homed bird wanders this far from home |
| all | hopT | 0.35 | seconds of one hop |
| all | dodgeT / dodgePad | 0.5 / 0.25 | a bird dodges a vehicle that would hit it within this time / within this margin of its box |
| all | dodgeFly | 0.6, 0.8, 1.0, 1.2 | dodge flight lengths tried (the first that lands on walkable ground) |
| all | dodgeCool | 4 | cooldown of a behaviour after a dodge |
| all | emotePx / emoteT | 230 / 1.0 | emote size (drawing pixels per unit) / seconds shown |
| spike | warn / rage / charge | 5 / 3 / 1.5 | distances at which it warns, rages, charges |
| spike | stop | 0.9 | never nearer the scribble than this |
| spike | chargeLen / backV | 0.8 / 2.4 | length of the charge / speed at which it gives ground |
| spike | hops / hopH / pause | 4 / 0.4 / 0.5 | hops in a burst, hop height, rest between bursts |
| spike | flapHz / jut | 7 / 0.5 | wing beats a second / head jut (share: 10 degrees) |
| spike | puff / rest / cool | 6 / 2.5 / 8 | seconds of rage before it tires, seconds tired, cooldown |
| ace | near | 4 | take-off distance |
| ace | goggles | 0.35 | seconds of the head dip |
| ace | awayV / awayT / awayH | 5 / 1.6 / 4 | flight away: speed, time, height |
| ace | bankT / bankR / backH | 2 / 3 / 3 | half circle: time, radius, height coming back |
| ace | back / side / up | 0.4 / 0.9 / 0.7 | its place at the shoulder: behind, to the right, above |
| ace | followV / followT | 5 / 12 | top speed when following, seconds of following |
| ace | circleR / circleT | 0.75 / 2.6 | circle over a standing scribble: radius, seconds a turn |
| ace | stillLand / landAt / landT | 3 / 1 / 4 | lands after the scribble stood this long, this far away, waits this long |
| ace | saluteT / homeV / homeH / cool | 0.9 / 4 / 1.5 / 30 | salute, flight home (speed, height), cooldown |
| tuft | near / leave / stand | 5 / 6 / 2 | starts, gives up, stands this far from the scribble |
| tuft | runV / showT / watchT | 1.8 / 0.5 / 1.5 | run speed, wings-up time, look at you after a gag |
| tuft | watchTilt | 0.83 | head tip while watching (share: 10 degrees) |
| tuft | gags | 3 | gags before the bow |
| tuft | shakeDeg / shakeHz / crook | 14 / 7 / 7 | hair shake: degrees, shakes a second, crooked rest |
| tuft | sillyV / rockRad | 0.8 / 0.2 | silly walk: speed, rock of the body (radians) |
| tuft | peekPx | 20 | peekaboo: how far the hair slides down (drawing px) |
| tuft | fallLift | 0.12 | pratfall: lift so the lying bird rests on the ground |
| tuft | bowRad | 0.3 | bow: tip of the body (radians) |
| tuft | droopPx / droopT | 8 / 2 | droop: hair sink (px), seconds |
| tuft | homeV / coolBow / coolDroop | 0.7 / 40 / 15 | walk home, cooldowns |
| flora | near / dist / distStill / stillT | 7 / 5 / 4 / 5 | notices, keeps, closer distance after the scribble stood this long |
| flora | slack / maxV | 0.15 / 1.5 | dead band, top speed |
| flora | far / maxT / homeV / cool | 9 / 25 / 0.7 / 15 | gives up beyond, after; walk home; cooldown |
| specs | near / noticeT / walkV / stand / min | 6 / 0.8 / 0.9 / 1 / 0.7 | notices, pause, walk, stops at, never nearer than |
| specs | stillT / followT / followV / watchT / cool | 3 / 4 / 1.5 / 1.5 / 25 | "!" after you stand, follow time and speed, watch, cooldown |
| confetti | near / runV / stand | 7 / 2 / 0.6 | notices, run, stops at |
| confetti | hops / hopH | 3 / 0.3 | hops, height |
| confetti | circleR / circleT / besideT / besideV / cool | 0.5 / 2 / 3 / 1.6 / 40 | circle, walk beside, cooldown |
| hoot | zNear / zEvery | 14 / 4 | zzz only within, every |
| hoot | ear / both | 4 / 2 | one ear twitches within, both up within |
| hoot | earDeg / upDeg / twitchEvery | 12 / 10 / 1.3 | twitch, raised ears (degrees), seconds between twitches |
| hoot | turnRad / stillT / waveK / waveT / homeV | 1.2 / 3 / 0.36 / 1.6 / 0.6 | turn rate (rad/s), wave after standing, wing share (10 degrees), wave time, walk home |
| stripes | near / creepV / gap / gapMin | 5 / 0.9 / 2.5 / 2 | notices, creep speed, follows to, never creeps nearer than |
| stripes | nod / maxT / maxD / lose / cool | 1 / 20 / 10 / 9 / 30 | nods at, ends after seconds, units from its start, when you are farther, cooldown |

The gags' own timings (2.0 to 2.7 s each) are beside their lines in `BH_GAG`.

## Where a sound would go (none is made; each is one line in `bird_behave.js`)

| Bird | Moment (state) | Sound |
|---|---|---|
| any | every `birdEmote(b,name)` call | the emote's pop ("!", "?", heart, star, zzz, drops, burst) |
| any | `birdsDodge`, where `b.flee` is set | startled flutter |
| spike | each hop in `rage`; `charge`; `tired`; the pecks in `win` | squawk per hop; rush; panting; two taps |
| ace | `goggles` to `away`; `follow`; `land`; `salute` | take-off whirr; steady flapping loop; small skid; a click |
| tuft | `show`; each gag start (`nextGag`); pratfall landing (t = 0.4); `bow`; `droop` | ta-da sting; a sound per gag (rattle, drum roll, squeaky steps, thump, slide whistle); applause-like chirp; sad slide |
| flora | none | (her joke is silence) |
| specs | each head tilt in `tilt`; `gotit` pecks | small "hm?" chirps; scribbling taps |
| confetti | `run`; each hop in `hops`; `circle` | pattering feet; boing; whee |
| hoot | zzz; ear twitch; ears up | snore; tiny flick; soft "hoo?" |
| stripes | `creep` steps; the freeze; `nod` | tiptoe ticks; sudden silence; small gulp |

## Tests on the final `out/park_index.html` (logs in `test_results/`)

| Script | Result |
|---|---|
| smoke.py (8) | pass: no page errors, 20 pigeons |
| test_lead.py | ALL PASS |
| check_birds_game.py | 16 of 17 pass. FAIL "every bird walked, and stopped to peck or look": Hoot (11) sleeps and so never pecks or looks. Expected with this design; removing `11:'hoot'` from `BIRD_ACTS` makes it an m26 bird again. |
| check_more.py | ALL PASS (second run; the first lost the WebGL context while the shots were being taken on the same machine) |
| check_kit.py | ALL PASS (second run; same context loss on the first) |
| check_quality_fixes.py | camera 0 bad of 480, mice scale 0.338 to 0.36, tooth gap 0.021, no page errors (same numbers as m26's report) |
| check_behave.py | ALL PASS, 62 checks |
| perf_birds.py | draw calls 522.5 on both builds, triangles the same, `updatePigeon` for 20 birds 1.06 to 1.19 ms (m26) against 1.14 to 1.47 ms, frame median 16.3 to 20 ms against 17 to 21.2 ms (noise). An emote adds one draw call while it shows (about 1 s, at most three). |
| test_interactions.py | not run (known stale) |

## Known weak points

- Flora's one-leg stand and Stripes' frozen leg are only the 9 px pose-test lift: hard to see at game distance.
- Specs' head tilt is 10 degrees (its pose-test limit): readable close up, subtle from the game camera.
- Hoot has no closed eyes, so "asleep" is carried by the zzz alone; its ears are small. A frontal bird cannot visibly "turn": Hoot's turn is a mirror flip of the card.
- Tuft is a frontal drawing: "turns its back" in ta-da is a duck and a spin of the card; the bow is a sideways tip.
- Ace does not fly 1.5 behind and 1.2 above the scribble as the design says: that spot is between the game camera and the scribble. It flies 0.4 behind, 0.9 to the right, 0.7 up.
- Hoot is not in the cemetery: birds are held inside the street grid (z up to the last street + 2), and test_lead and check_birds_game assert it. It sits across the road from the cemetery.
- Spike keeps its 0.9 units by backing off (it tries seven directions). Cornered against walls on all sides it cannot, and the scribble could then touch it.
- Emotes are white with an ink line, like the people's; over a pale wall or fence they are faint.
- Ace's strip `ace_19_a` is a wide shot; the bird is small in it.
- Idle habits and the rare "delight" of each bird are not built, nor are the simpler shared behaviours for the other twelve.
