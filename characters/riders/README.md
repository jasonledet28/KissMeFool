# Riders: seated on bikes, posed on skateboards and scooters (on top of m36)

`patch_riders.py` shows the paper rigs of all 15 riders (`RIGS_RIDERS`) in riding poses. Nothing is drawn or stretched: every part is the
owner's cut part, moved and turned only. A one-piece leg or arm that must get shorter slides its top end up behind the torso (as the march
walk does), never further than the hem allows; a leg with a knee (duck, astronaut, skeleton) bends at the knee; the skeleton's arms bend at
the elbow. One rider is still one mesh and one draw call. Routes, speeds, junction rules, vehicle drawings, walkers, mice, birds and the
talk system are not touched.

```
sh build.sh                                   # patch_riders.py /tmp/map/publish/next/m36.html m36_riders.html, then build_chars.py -> out/park_index.html
python3 check_riders.py $PWD/out/park_index.html          # full log in test_results/check_riders.log (--all prints every line)
CAM_D=2.6 python3 capture_riders.py $PWD/out/park_index.html shots bike:0:side:ride:6:3 board:0:front:act:6:5     # kind:index:view:what[:frames[:every]]
python3 perf_riders.py $PWD/work/out_m36/park_index.html $PWD/out/park_index.html
```

## Files
| file | what it is |
|---|---|
| `rider_rig.js` | the whole block that goes into the template: `RIDE_TUNE`, `RIDE_GEOM` (saddle, pedal axle, grips, deck measured on each vehicle drawing), `riderAttach`, `riderBike`, `riderBoard` |
| `patch_riders.py` | five exact, asserted replacements (block before the bikes are made; `makeRider`; `animBike`; its call; `updateBoard`). `--pair-by-leg` is an option, off (see Questions) |
| `m36_riders.html`, `out/park_index.html` | the patched template and its build (the file that was tested) |
| `check_riders.py`, `capture_riders.py`, `perf_riders.py`, `rdrive.py` | checks, picture strips, performance, shared headless driver |
| `shots/`, `test_results/` | strips and logs |

## What each rider does
- **Bike, from the side**: hips over the saddle, body leaning forward as far as the arms need to hold the two grips, head up, feet going round
  the pedal axle in turn, in time with the distance ridden (wheel turns / `gear`). Kneed legs bend with the knee forward.
- **Bike stops** (below `stopV`, at a light or to talk): the rider comes off the saddle and stands over the bike with a foot on the ground,
  hands still on the bars. The other foot stays on the pedal only when its leg can fold that far (kneed legs); otherwise both feet stand.
- **Bike coming at the camera**: the front parts, seated behind the bike's front drawing; knees pump up and down in turn; hands out on the grips.
- **Bike going away**: the flat back drawing (no back parts are cut), lowered so the hips are at the saddle, with a small bob. Legs hang straight.
- **Skateboard**: the skater stands across the board, seen from the front in every view (side, front and back of the board), soles on the deck,
  one foot toward each end of the board (end-on: feet close together inside the deck's width), arms out and swaying for balance, a slow balance
  sway. Every 2.6 to 4.6 s a push: the body crouches, the foot at the back of the travel goes down to the ground, sweeps back, returns.
  Standing still (speed 0): that foot stays on the ground.
- **Scooter, from the side**: paper doll in profile facing its travel, both hands on the bar, front foot on the deck, the other resting behind it;
  every 1.4 to 2.6 s it kicks the ground and comes back. Standing still: kicking foot on the ground. **From the front**: front parts, behind the
  scooter's bar. **Going away**: the flat back drawing standing on the deck.

## Who is rigged
All 15: bikes 10 dog, 11 mushroom, 12 duck, 13 astronaut, 14 star_head, 16 skeleton, 17 cowboy, 18 alien, 19 bear; skateboards 1 curly_girl,
4 striped_kid, 6 Milo; scooters 8 hoodie_kid, 20 Juno, 22 Cass. None keeps the flat drawing, except: every rider going away from the camera
(bike, scooter), and the moments before the parts atlas has loaded. The duck (12) is drawn in profile looking left, so its doll is mirrored
(`RIDER_FACES`).

## Gaps the parts do not allow closing (reported, not hidden)
- **Legs are too short for the bikes.** The characters stand 0.86 to 1.0 units (1.2 to 1.4 m) with legs of about 0.4 to 0.5 m; the saddles are
  0.71, 0.91 and 0.86 m up and the drawn cranks 0.17 m long. So: the feet pedal a small circle (radius 0.06 m or less) round the axle, and
  short-legged riders sit forward and low: at the saddle's nose, hips below the saddle top by the amounts in the table below. Only the
  cowboy and the astronaut (kids bike) sit near the top of the saddle.
- **The pedals in the bike drawings do not turn** (they are part of the drawing). The feet circle the axle; the drawn crank stays pointing down.
- **No knees on 12 of 15 riders** (all six board riders): "knees bent" is shown by the leg sliding up behind the hem (a crouch), not by a bend.
- **Duck**: its wings are 58 px long and do not reach the road bike's bars at a stop (up to 30 px short); riding, hands within 12 px, feet within 12 px.
- **Astronaut**: thigh part is 13 px, so feet are up to 6 px off the pedal at the top of the turn; hands up to 20 px off the grips from the front.
- **From the front, one-piece arms are longer than the bars are wide**: hands sit up to 12 px along the bar from the grip (scooters: up to 26 px).
- **Juno (20) on the scooter**: legs 44 px against a 33 px deck: the kicking foot ends up to 8 px from where it aims.
- **Riding away** there is no pose at all (flat back drawing). **A skater riding away faces the camera** (front parts are all there is).

| rider | bike | hips below the saddle top (m) | pedal circle radius (m) |
|---|---|---|---|
| 10 dog | kids bike | 0.197 | 0.060 |
| 11 mushroom | step-through bike | 0.203 | 0.060 |
| 12 duck | road bike | 0.312 | 0.060 |
| 13 astronaut | kids bike | 0.051 | 0.060 |
| 14 star_head | step-through bike | 0.171 | 0.060 |
| 16 skeleton | road bike | 0.292 | 0.060 |
| 17 cowboy | kids bike | 0.065 | 0.060 |
| 18 alien | step-through bike | 0.230 | 0.060 |
| 19 bear | road bike | 0.254 | 0.060 |

## Tuning (`RIDE_TUNE` in rider_rig.js; `RIDE_GEOM` holds the measured points of each drawing)
| name | value | what it does |
|---|---|---|
| `crank` | 0.06 m | radius of the circle the feet pedal (smaller per rider if the hem allows less) |
| `gear` | 2.6 | wheel turns for one pedal turn (cadence follows the distance ridden) |
| `seatFwd`, `seatFwdMax` | 0.3, 1.2 | where on the saddle the hips may sit (0 middle, 1 nose) |
| `maxSink`, `fwdCost` | 0.3 m, 0.7 | how low below the saddle's underside a short rider may sit; how sitting forward is weighed against sitting low |
| `leanMin`, `leanMax` | -8, 42 deg | bike lean range (solved so the hands reach the grips) |
| `headUp` | 0.75 | share of the lean the head gives back |
| `pedalBob`, `footTilt` | 1 px, 9 deg | body bob twice a pedal turn; foot rock on the pedal |
| `stopV`, `stopRate` | 0.35 units/s, 3.2 /s | speed below which a foot goes down; how fast it goes down and comes back |
| `stopLean` | -8..24 deg | lean range while standing over the bike |
| `armSlide`, `armSlideFront` | 0.3, 0.6 | share of a one-piece arm that may hide behind the torso (side, front) |
| `skCrouch`, `skSway`, `skArm` | 0.05, [2.2 deg, 2.4 px], [26, 8] deg | skateboard crouch, balance sway, arms out and how much they wave |
| `skPush`, `skPushT`, `skSweep`, `skLean` | 2.6-4.6 s, 1.0 s, 0.11 units, 5 deg | time between pushes, length of a push, foot sweep, lean into it |
| `scCrouch`, `scLean` | 0.04, -8..20 deg | scooter crouch and lean range |
| `scKick`, `scKickT`, `scSweep` | 1.4-2.6 s, 0.8 s, 0.2 units | time between kicks, length of a kick, foot sweep |
| `maxShift` | 0.6 | foot on the ground: how far the hips may move toward it (share of a leg) |
| `backBob` | 0.012 units | bob of the flat back drawing |

## check_riders.py (366 checks, ALL PASS on out/park_index.html)
Every rider rigged or listed; riding from the side and the front, then stopped: each foot within 4 rig px of what the pose claims (pedal, deck,
ground), measured on the drawn foot after posing; hands within 6 px of the grips from the side, 12 px from the front or standing; hips over the
saddle or within 8 px of its nose and not above it; a foot on the ground in every stopped frame; flat back drawing when going away; no NaN; no
page errors. Hard checks for boards (the owner's screenshot): soles within 4 px of the deck line of the drawing that shows, in side, front and
back views; deck feet inside the board's length or width; the rider card at the board (0.08 units along the line of sight at most); board
length 0.45 to 0.95 of the rider's height (skateboards: 0.59 to 0.67), 0.6 to 1.3 for scooters. Looser limits for the gaps above are in `KNOWN`.
A rig px is about 1/250 unit.

## Performance (swiftshader, 1000 x 700, all 15 riders lined up in view and rolling; `test_results/perf.log`)
| | m36 | this build |
|---|---|---|
| draw calls a frame | 232 | 232 |
| triangles a frame | 300,964 | 302,242 (+0.4%) |
| rider animation for the 9 bikes, ms a frame | 0.002 | 0.14 |
| frame ms, median of 150, three runs | 54.4 / 35.8 / 27.3 | 19.7 / 18.9 / 47.6 (the machine was shared and noisy; no slowdown seen) |

## Other changes worth knowing
- `animBike` now advances the pedal and wheel distance by the bike's real speed (`vNow`), so the pedals slow as it brakes (it used the cruise speed).
- The talk bubble follows the seated head: the rider card's origin is where the feet would be if the rider stood with its hips at the seat.
- Bike riders carry the kit (blink, talking mouth, emotes, wave) as walkers do; board riders blink only (they are not talk targets).

## Tests on out/park_index.html (m36 + riders; logs in test_results/)
check_riders: ALL PASS, 366. smoke (8 s): no page errors. test_lead: ALL PASS. check_kit: ALL PASS (43). check_behave: ALL PASS (62).
check_more: stops after 11 PASS, 0 FAIL with a WebGL context loss inside its mouse section, three times running; the unpatched m36 build
stops at the same place the same way (work/check_more_m36.log), so it is not from this patch. On the earlier m31-based build it was ALL PASS.
The strips in shots/ were captured on the m31-based build of the same rider code (the rider code is identical; only the template under it moved to m36).
