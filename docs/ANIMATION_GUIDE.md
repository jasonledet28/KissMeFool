# ANIMATION GUIDE: cut-out characters in The Scribble: Map Pieces

Animation lead, 2026-12-19. These are practical rules for animating the 20 rig-sheet characters (`/tmp/map/rig/sheet_original.png`) as paper cut-outs. The rabbit prototype tests every number here (`rabbit_proto.html`, contact sheets in `sheets/final_*.png`). The data format and runtime are in `RIG_SPEC.md`.

**The owner's rules come first:** the art matches the sheet 1:1. Nothing is redrawn or invented. Motion comes only from moving the cut parts. Sprites, not 3D.

---

## 1. What good cut-out animation does (research, paraphrased)

- **It is stop-motion with paper.** Cut-out is a stop-motion form: shaped pieces of paper or card are laid out and moved in small steps between shots. Godot's guide adds that digital cut-out can mix in *replacement* drawings ("cel" frames) for the hard parts: hands, feet, facial expressions. ([Godot docs: Cutout animation](https://docs.godotengine.org/en/3.5/tutorials/animation/cutout_animation.html))
  For us, replacement is allowed **only with drawings that exist on the sheet for that character.** Today the sheet's "animation parts" panel has generic example arms, hands, legs and faces, not per-character ones (§9).
- **Lotte Reiniger hid her joints.** Her figures were black card and thin lead, with each limb cut separately and joined by wire hinges. Strong light from below made the hinges vanish in silhouette. ([BFI, Reiniger 1936](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations); [BFI, Cinderella cut-outs](https://www.bfi.org.uk/inside-the-archive/features/object-week-lotte-reiniger-cut-out-figures-backgrounds-cinderella))
  Characters with bigger roles got more hinges, and so more ways to move. ([Women Film Pioneers](https://wfpp.columbia.edu/pioneer/lotte-reiniger))
  For us: the joint must be *inside* a covering piece, and important characters deserve more pieces.
- **The universal joint is two overlapping circles,** with the pivot at their shared centre, so the joint never breaks at any angle. Asymmetric joints look more organic but bend less, and may need extra drawings for some angles. ([Adobe community: types of cut-out joints](https://community.adobe.com/questions-540/types-of-joints-used-in-digital-cutout-animation-106544))
- **South Park works within strict rules.** Its animators describe a very limited rule set, for example a blink before speaking. Special poses are swapped in as whole replacement pieces. ([Game Informer](https://gameinformer.com/b/features/archive/2016/10/21/the-secrets-behind-south-park-s-pain-staking-animation); [South Park Archives](https://southpark.fandom.com/wiki/File:VisitorsGoCows.png))
  Cut-out suits decisive, quick moves, which hide its limits better than slow ones. ([Chron: What is cut-out animation](https://smallbusiness.chron.com/cutout-animation-26573.html))
- **A walk is built from contact, down, passing and up,** eight poses a cycle, with no sliding feet and successive breaking of joints. ([UW CSE 459, walk cycle](https://courses.cs.washington.edu/courses/cse459/17au/assignments/assignment_5/index.html))
  The down pose is the lowest point, just after contact. Contacts and passings alone give a choppy four-frame walk. ([BMCC, walk cycles](https://openlab.bmcc.cuny.edu/ani-260-1300-intro-2d-animation-sp-2021/?p=386))
  Williams' standard timing is 12 frames a step at 24 fps (contacts on 1, 13, 25), and 4 frames a step is a very fast run. ([Monmouth, after The Animator's Survival Kit](https://animation.monmouth.edu/instruct/?p=351))
- **Speed = cadence × stride.** Real people speed up mostly by lengthening the stride, not by quickening the steps. ([Theodox, "Just put one foot in front of the other"](https://theodox.github.io/pages/pub/one_foot_in_front))
  Games keep feet planted by driving the cycle from movement speed. Epic advises adjusting play rate or stride by no more than about 15–20%, and accepting some slide beyond that. ([Unreal: Adapting Lyra animation](https://www.unrealengine.com/tech-blog/adapting-lyra-animation-to-your-ue5-game))
- **Holds still move, and loose parts lag.** A "moving hold" animates between two very close poses, such as breathing. Follow-through and drag let loose parts keep moving or catch up late. ([Wikipedia: Twelve basic principles](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation))
  In skeletal 2D, offsetting keys per bone produces overlap ([Esoteric Spine #8](https://esotericsoftware.com/blog/Follow-through-and-overlapping-action-Animating-with-Spine-8)), and limbs moving in perfect sync look robotic ([Thomas Brush, summarised](https://recapio.com/digest/my-secret-to-2d-game-character-animation-by-thomas-brush)).
  Jonathan Cooper reads the 12 principles for games: follow-through must give way to player input. ([Game Developer](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games))

## 2. The 12 principles, with rigid paper parts

| principle | how we get it without redrawing |
|---|---|
| Squash & stretch | **Telescoping.** Parts slide into and out of each other along hidden overlaps: the swing leg slides up into the body (6 px), and the body sinks onto the legs at contact (recoil, 1.4 px). Never `scale` a whole card. The game's current `animWalker` `scale.y` squash stretches the art, so turn it off for rigged characters. The one scale we use: cut eye dots squash for blinks, and the cut mouth line deepens on syllables (owner to approve). |
| Anticipation | Wave: the arm dips 8° the wrong way and the body leans away for 0.16 s. Start walking: the walk weight springs up, so the first step is short. |
| Staging | Gestures keep the hand clear of the head and body silhouette. The wave tops out at 140°, not 150°, so the hand clears the ear. |
| Straight ahead / pose to pose | Pose to pose: keys plus a procedural gait. |
| Follow-through & overlap | Head lags the body rock by about 0.08 cycle. Hands lag arms by about 0.12 cycle (successive breaking of joints). On a stop, the walk weight overshoots below 0, which shows as a small body sway and forward arm swing. Wave: the wrist trails the arm by 1 radian of the wave. |
| Slow in / slow out | `smooth` on most keys. `outBack` (overshoot) on raises. Springs for blends. |
| Arcs | Rigid parts that rotate about a pivot already move on arcs. Feet swing on `smooth` x with a `sin` lift, which makes an arc. |
| Secondary action | Blinks, glances, weight shifts under the walk and talk. Hat, antenna, ears and bow tie when they are cut separately (§8). |
| Timing | See §3. Everything is tied to speed or seconds, never to frame counts. |
| Exaggeration | Small. These are quiet street people. Keep body tilt under 4° and head tilt under 5°. |
| Solid drawing | Not ours to change: the drawing is the sheet. |
| Appeal | Asymmetry. Arms differ in amplitude (1.0 vs 0.8) and phase. Every character has its own seeded timers, so 30 people never breathe or blink in unison. |

## 3. Timing at game speed

- The game renders at display rate. Clips are in seconds and are sampled each frame. The walk phase is advanced **by distance**, as today (`STRIDE_K`).
- Scale: today's figure is about 1.26 units tall (it fills 0.9 of the 1.4-unit sprite plane), so the rabbit is **206 sheet px per unit**. 1 unit = 1.4 m.
- **The legs are short.** The rabbit's hip-to-ankle length is 48 px, about 0.23 units, or 18% of its height (a real adult's is about 45–50%). With one-piece legs that swing at most 32°, the longest planted step is about 51 px, or 0.25 units. Measured gait for the rabbit:

| walker speed (u/s) | m/s | cadence (steps/s) | step (u) | duty | gait | foot drift |
|---|---|---|---|---|---|---|
| 0.6 | 0.84 | 4.2 | 0.14 | 0.58 | walk | 0.000 u |
| 1.0 | 1.40 | 4.2 | 0.24 | 0.52 | walk (just) | 0.000 u |
| 1.5 | 2.10 | 4.2 | 0.36 | 0.35 | trot, with a flight phase | 0.005 u |

- Biomechanics agrees. With these legs, the Froude number (v²/gL) reaches 0.5, the usual walk-to-run switch, at about 1.05 u/s. The game's walkers move at **1.0–1.7 u/s**, so most of them are physically *running* on these legs. The gait handles this honestly: up to about 1.0 u/s it is a walk, above that a light trot. Neither slides.
- **Owner decision:** either keep the speeds (a busy, bouncy street, which suits kids and the rabbit), or slow the strolling adults to 0.6–1.0 u/s for a calm walk. NPC walk speed is visual only. It doesn't touch the player.
- **Step rate.** 4.2 steps/s is about 6 frames a step at 24 fps: "a fast walk" in Williams' terms, and readable. Don't go past about 5 (the `fMax` slider): above that the legs flicker at 30 fps.
- **Visibility floor.** On screen a character is about 60–150 px tall, so 1 sheet px is about 0.25–0.6 screen px. Idle motions under about 2 sheet px vanish. The idle now uses 1.8 px breath, 2.2 px weight shift and 2.5–5° glances.

| clip | timing used |
|---|---|
| breath | a 3.2–4.0 s period per character; the head lags 0.25 s |
| weight shift | every 4–9 s, 0.7 s smooth |
| glance | every 1.5–5 s, 0.35 s ease-out, then hold |
| blink | every 2.2–6 s, 0.14 s; 20% are double blinks; plus one when talking starts |
| talk | phrases of 0.9–2.5 s at 3.5–5 syllables/s, 0.25–0.75 s pauses; nod on an accent (0.4 s) |
| wave | 2.7 s: anticipation 0.16, raise 0.46 with overshoot, three waves at 2.7 Hz, lower 0.6 |
| turn | 0.22 s card flip |
| stop | legs finish to the passing pose in 0.1–0.2 s; the body settles in about 0.4 s |

## 4. Joint ranges (tested on the rabbit)

+ is clockwise on screen. Ranges are offsets from the sheet's rest angle.

| part | range | notes |
|---|---|---|
| body (root, at the hip) | ±8° | walk lean 3° × speed, ±1° rock a step |
| head (pivot at the chin) | ±10° | past about 10° the chin slides off the neck and opens a gap. If more is needed, add a 3 px y-drop. |
| arm (pivot at the shoulder, under the body) | −170°…+60° (outward, inward) | walk ±14°. Talk gestures 12–30°. Wave 140°. The one-piece curved arm reads as "pointing" past about 40° out, so keep talk gestures small. |
| hand (pivot at the wrist, under the arm) | ±35° | follow-through only, about 0.4 × the arm swing |
| leg (pivot at the hip, under the body hem) | ±35° | the walk uses up to 32° |
| foot (pivot at the ankle) | ±25° | in stance it counter-rotates to stay flat, ±9° in swing |
| eye dots | scale y 1 → 0.2 | blink only |
| mouth line | y +0.8 px, scale y 1 → 1.9 | talk only |

## 5. Hiding the seams of rigid parts

1. **A closed end always covers an open end.** The arm's rounded end covers the hand's open wrist, so the hand draws *under* the arm. The body hem covers the open top of the leg tube. The shoe covers the open bottom of the leg. Round 1 had the hands on top, and a white notch showed at every wrist.
2. **Pivot at the centre of the round end,** the overlapping-circles rule. Where an end is not round, keep the rotation small (the head ±10°).
3. **Telescope instead of stretch.** Slide a part along its own axis into its cover (swing-leg lift, body recoil). The hidden length is the budget. The rabbit's legs have about 10 px under the hem, enough for a 6 px lift.
4. **Don't let a part's open end leave its cover.** At 32° the outer corner of the leg tube stays under the hem. Past about 35° it shows.
5. **No paper outside the ink.** Halos and specks become visible as soon as parts overlap differently from the sheet. The parts were cleaned for this, and the round-1 close-ups (`sheets/z1_*.png`) show what the uncleaned versions did.
6. **The profile walk needs the hips together** (`hipMerge` 0.7). Otherwise the front-drawn legs cross each other like scissors (round 1).
7. **Arms in profile swing the same way.** Front-drawn arms swung in opposite directions read as flapping (round 1).

## 6. Views

- **Only front-view parts exist on the sheet.** The game's side and back views were traced from other reference sheets as whole figures, and can't be animated as parts.
- **Side view = paper-doll profile:** the front parts travel sideways with the hips merged, the legs swinging in the screen plane, and the body leaning into the travel. This is the South Park convention, where front-facing bodies walk sideways. It keeps the art 1:1. It does replace today's traced side drawing, so the owner must decide.
- **Back view:** keep today's baked back sprite. Building one from the front parts would mean erasing the face, and that is altering the art.
- **Turning:** flip the card through edge-on (`scale.x` +1 → 0 → −1) over 0.22 s with a 1.5 px lift. Paper figures turn like this naturally. Swap the view at the edge-on moment. Give `walkerView()` about 0.05 hysteresis so a walker on the 0.55 threshold doesn't flicker between views.
- When parts sheets for side and back views come, each view gets its own parts and order. The gait code is the same, and the side view drops `hipMerge`.

## 7. Cycles

- **Idle (moving hold):** breath (body rises 1.8 px, head lags, arms open 2°), weight shift (hip slides over one foot, the other leg relaxes 1.4 px), glance (head tilt and hold), blink.
- **Walk / trot:** §3–5. Arms oppose the near leg, a beat late, with the hands later still.
- **Stop:** legs finish to the passing pose, the body over-settles slightly backward, the arms swing on and settle, then breathing resumes.
- **Start:** the walk weight springs in over about 0.25 s, so the first step is short and the lean grows with speed.
- **Turn:** card flip (§6).
- **Talk:** the cut mouth line deepens on syllables, the head nods on the accent of each phrase, one arm makes a small beat gesture (12–30°) and dips on stressed syllables, then often drops at the end of the phrase. A blink comes before the first word. Keep it in the front view, as the game already does for talkers.
- **Wave:** anticipation, a raise to 140° with overshoot, the arm swinging ±7° with the hand ±22° a beat behind, then lowering with a small wrist follow-through. Use the arm on the side of the person being waved at.
- **Bike** (riders today: side view, `d.top` seat height): hips at the saddle. Each leg's foot follows its pedal: target = crank centre + r(cos φ, sin φ), with φ = wheel distance / wheel radius × gear. Leg angle = atan2 toward the target. Telescope by `Lk − distance` (slide up into the body). The two pedals are 180° apart. The crank centre and radius must be **measured from the bike sprite**, not guessed. Arms reach toward the bars (about −50° toward the travel), and the hands hold there with a 1 px bob. Body lean is 6° forward. No idle breath while pedalling; resume it while coasting.
- **Skateboard:** stand side-on with the hips merged. A push cycle: the back leg swings down and kicks back over 0.5 s, about every 1.4 s (more often when slow). Glide balance: arms 20–30° out, body sway ±2° at 0.6 Hz, knees can't bend, so the body drops 2 px by telescoping. Plant the push foot on the ground with the same distance-locking as the walk: during the kick its x runs back at board speed.
- **Scooter:** the front foot stays on the deck, and the back leg pushes with a 0.5 s kick and a 1 s glide. The hands are on the bar (arms about −60° up and forward, held), with the body leaning 4°.

## 8. Per-character notes (from the sheet's parts rows)

| character | parts on the sheet | animation notes |
|---|---|---|
| ghost | a head dome with eyes, plus a wavy lower body, **no limbs** | Floats: 1.6 s vertical bob of 3 px. The body hangs from the head like cloth: it rotates about the neck ±4°, lagging travel by about 0.15 s and settling with a damped spring on stops. No walk. Glide at the walk speed with a lean of 3° × speed. Talk = a head bob only (no mouth cut is possible unless the face has a mouth). |
| mushroom | the cap and stem are **one piece** (head = body), plus arms, hands, legs, feet | The cap is heavy: give the whole head-body piece a 1.2× recoil and a slower settle (spring k 60). The arms come out from behind the stem. Cap spots are in the art, so no secondary motion is possible there. Shorter steps (`th0` 16°). |
| star head | spiky head, shirt body, arms, hands, legs | The star points make head rotation very readable: use ±6° glances and a nod. The spikes must never cross the shirt collar, so check the head z and keep the neck pivot under the chin. A cheerful quick step (`fMax` 4.5). |
| duck | head+neck piece, a large teardrop body, arms, hands, legs, feet | Waddle: in front view the body rock is ±4° (2.5× the human value), steps are short (`th0` 15°), and the duty factor is high (0.62). The head stays level by counter-rotating 80% of the body rock (a stabilised head). The wide body hides the leg tops easily. |
| dog | head with floppy ears drawn in, body with bow tie, arms, hands, legs | Upright and bipedal, like the others. Cutting the ears off the head would give ear follow-through (±6°, lagging the head by 0.12 s), but only if the ear and skull outlines separate cleanly on the sheet. Ask the parts agent to check. |
| cat | head with whiskers, scalloped dress body, arms, hands, legs | No tail is drawn, so there is no tail animation. Light, small bob (recoil 0.8 px), and a quick glance timer. |
| robot | boxy head with antenna, body with buttons, segmented arms, ringed hands, segmented legs, feet | Stiffness is the character: `step` easing on twos for the arms, a 0.1 s hold at every contact, no head lag. The antenna (if cut separately) gets the only spring: ±8°, lagging 0.1 s. |
| skeleton | skull, ribcage, **pelvis**, bone arms, hands, **two-piece legs (thigh + shin)**, feet | **The only character with knees.** Run a 2-bone leg (analytic IK from hip to ankle) for a real contact-down-passing-up walk with knee bend. The pelvis is the root, and the ribcage rocks counter to it. Clattery timing: add a small `sine` jitter of ±1° on the bones. |
| astronaut | helmet head, suit body with panel, ringed arms, gloves, boots | Heavy: a lower cadence (`fMax` 3.4), bigger recoil (2.5 px), slower settles. The helmet doesn't nod (the head moves only with the body). |
| alien | the head and torso are **one piece** (neck included) | The head can't move on its own. Glances become whole-body sways of ±2°. |
| bear | the head and body are **one piece** | As the alien. Heavier step (recoil 2 px). |
| cowboy | hat+head, shirt with bandana, **belt piece**, arms, hands, legs with boots | The belt sits over the hem seam. Draw the belt over both the body and the leg tops, so the leg tubes have more cover and can swing further (up to 35°). The hat is in the head art, so a hat tip isn't possible unless the hat is cut. |
| man w/ hat | hat+head, shirt, arms, hands, legs, shoes | Cutting the hat from the head would allow a hat-tip greeting in place of the wave. Ask the parts agent. |
| princess | crown+hair+head, dress, arms, hands, legs | The dress covers a lot of leg, so legs can swing to 35°. Hair is in the head piece. |
| hoodie kid, striped kid, curly girl, girl w/ flower | standard set (the striped kid and curly girl have small extra pieces by the hands: cuffs or spare fingers) | Standard humanoid clips. The extra pieces need the parts agent to say what they are before they are used. |

## 9. Problems in the parts that limit animation

1. **No elbow or knee pieces** (everyone but the skeleton). The arms are one curved piece and the legs one straight tube. This caps the stride at about 0.25 units (§3). It also rules out a real down/up with bent knees, pedalling knees, sitting, and a bent-arm wave or point. The sheet's "animation parts" panel *shows* exactly these (a bent arm, an arm with a waving hand, a pointing hand, bent-knee legs, fists, and an open mouth / "o" / closed-eye faces), but only as generic examples, not drawn per character. Using them on the rabbit would be inventing art.
2. **Only front-view parts.** There is no side or back parts sheet (§6).
3. **The faces are in the head art.** Blinks and mouths work only by cutting the eye dots and mouth line out of the head, which needs the owner's OK. There is no closed-eye or open-mouth drawing per character.
4. **Ears are drawn into the head.** The rabbit's spare ears can't be used without an earless head, because the ear outline runs straight into the face outline.
5. **The rest pose is estimated** (the parts row is exploded, and `rest_joint_sheet` is marked ESTIMATED). The sheet's top-row assembled rabbit is a *different drawing* (different face and overalls), so the rig's rest pose won't match today's in-game sprite or the top-row figure 1:1. The owner must decide which drawing the rig should match.
6. Small underlaps: only about 10 px of leg tube sits under the hem, and the head-to-body overlap is just the chin wedge. This is enough for the motions here, but not for big poses.

## 10. Owner decisions needed

1. May the eye dots and mouth line be cut from the head art and squashed for blinks and talk?
2. Should the side view become the paper-doll profile (animated, built from the front parts) in place of today's traced side drawing?
3. Walker speeds: keep 1.0–1.7 u/s (a bouncy trot for short-legged characters), or 0.6–1.0 u/s for strolling adults?
4. Should the rig's rest pose follow the parts row (what the rig is built from) or the top-row assembled figure?
5. Ask the sheet artist for per-character extras: bent-arm, bent-leg, closed-eye and open-mouth pieces, plus side and back part sheets.
