# Car behaviour spec: The Scribble: Map Pieces

**Status: draft for approval. No game code has been changed.**

Source: `/tmp/map/park_slope.html` (template). Measured from the build `/tmp/map/build/behaviour/park_index.html`, since the template holds an `/*ART*/` placeholder and does not parse on its own. `/tmp/map/SPEC.md` has stale grid numbers (see §13). This spec uses the code's values.

Scale: 1 unit = 1.4 m. 25 mph = 11.18 m/s = **7.98 units/s**.

Tags: **[code]** read from the code or measured by the probe. **[sim]** replayed motion over 10 minutes. **[src]** sourced (links in §12). **[est]** my estimate, please check. **[derived]** arithmetic on the other tags.

---

## 1. What the cars do now

- **20 cars**, one per vehicle design, 4.1 to 11.0 m long [code, probe]. Each has a fixed lane, a direction and a constant speed of 5 to 8 units/s (15.7 to 25.1 mph) [code, lines 2040–2046].
- **Position is one number along the road, and it jumps at the ends** (lines 2050–2051). Street cars jump at the road ends. Avenue cars jump at z = ±95.5, which is 0.75 units inside the road end at ±96.25, so they jump while still inside the Carroll and 2nd Street junctions [code].
- **Lanes are random, not tied to direction.** Streets use ±1.4 units from the centre line; avenues use ±2.3 (line 2042). Opposite traffic shares lanes: **9 of 20 cars** did so at the start [probe]. In this seed no car is on 7th Ave or 1st Street [probe].
- **Every collider is 3.3 × 1.3 units**, whatever the design (line 2062). Real lengths run from 2.9 to 7.9 units.
- **No interaction.** `updateCar` reads nothing else. Cars do not check other cars, bikes, walkers, the scribble or furniture, and they do not push each other. Only the scribble is pushed out of cars (`step()`, lines 2328–2329).
- **No stops, signals, yield, following or braking** exist in the code (searched for stop, yield, signal, follow, brake, gap, queue, red and green).
- **No crosswalks.** Walkers stay on the sidewalks and never enter a road [code].
- **Four "traffic light" poles** stand mid-block, about 20 to 34 units from the nearest junction, and drive no logic (line 827) [probe]. The only sign furniture is the street-name board [code].
- **The scribble can walk onto the road.** `step()` checks only solids and movers, not `isRoad`. `isRoad` is used only by the pigeons [code].
- **Furniture is clear of the road:** 0 of 3,038 solids overlap the carriageway (sampled) [probe].

**Measured replay, 10 minutes [sim]**, from the probed state. Lanes, directions and speeds come from the probe, and the motion replays `updateCar` in 0.05 s steps.

| Overlap | Car pairs | Pair-seconds | First contact (earliest in the row) |
|---|---|---|---|
| Street car through an avenue car, at a junction | 42 | 17 | 7.2 s |
| Opposite directions, same street lane | 2 | 30 | 7.2 s |
| Opposite directions, same avenue lane | 3 | 62 | 3.2 s |
| Same direction, same lane (one car passes through another) | 4 | 72 | 132 s |
| **Total on collider boxes** | **51** | **181** | |

On visual body extents the count is 62 pairs. Car and bike: none on the colliders. On the visual extents, the monster truck overlaps two bike riders in the 8th Ave bike lane for 15.6 s and 16.0 s [sim]. Walkers are out of reach: the street and avenue car bodies stay within 2.5 and 3.4 units of their centre lines, and walkers walk 3.8 and 5.7 units out [derived].

---

## 2. Junctions

Grid [code, BLK = 0.85]: avenues 7th at x = −178.2, 8th at x = −54.1, Prospect Park West (PPW) at x = 70. Streets: Carroll z = −93.5, Garfield −46.75, Montgomery 0, 1st 46.75, 2nd 93.5. Avenue blocks are 124.1 units (173.7 m) and street blocks 46.75 units (65.5 m). Roadways: street 7.7 m, avenue 12.9 m.

The streets run from 2.15 units past the 7th Ave roadway's west edge (x = −184.95) to the PPW roadway's east edge (x = 74.6). A westbound street car must cross 7th Ave to leave, and an eastbound one must cross PPW. No street crosses another street, so **all 15 junctions are avenue × street**.

**Proposed control (option B, see §11):**

| # | Avenue | Street | Control | Basis |
|---|---|---|---|---|
| 1–5 | 7th Ave | Carroll, Garfield, Montgomery, 1st, 2nd | **Stop** on each street approach; avenue free | [est] no source found for 7th Ave |
| 6–10 | 8th Ave | all five | **Traffic signal**, all four approaches | [src] partly: signals were added on 8th Ave at previously unsignalled junctions, near Grand Army Plaza; per junction [est] |
| 11–15 | PPW | all five | **Traffic signal**, all four approaches | [src] partly, as for 8th Ave; per junction [est] |

No junction is uncontrolled in this proposal. Every junction is a signal, or a stop on the street approaches.

- **Stop line:** 0.5 units (0.7 m) before the cross road's roadway edge [est]. A stopped car's front sits on the line, so its centre sits half its design length back [derived].
- **Junction box:** the roadway crossing. Avenue ±4.6 units across, street ±2.75 [code].

---

## 3. Speeds and braking

| Item | Value | Basis |
|---|---|---|
| Speed limit | 25 mph = 7.98 units/s (11.2 m/s) | [src] NYC default, unless posted |
| Cruise | own speed per car, **5.0 to 7.9 units/s** (7.0 to 11.1 m/s; 15.7 to 24.7 mph) | [code] 5 to 8 now, which reads 25.05 mph at the top; [est] cap at 7.9 |
| Approach | cruise until the brake point; from 7.9 units/s the brake point is 14.6 units (20.4 m) before the line | [derived] |
| Time to stop from 7.9 units/s, comfortable (3.0 m/s²) | 3.7 s | [derived] |
| Time to stop, unexpected object (4.5 m/s²) | 2.5 s, 9.7 units (13.6 m) | [derived] [src] |
| Pull-away, 0 to 7.9 units/s at 1.5 m/s² | 7.2 s, 28 units (40 m) | [derived] |

**Walking speed.** The MUTCD's normal walk is 1.2 m/s [src]. Its signal clearance uses 3.5 ft/s, about 1.07 m/s [src]. Walkers run at 1.06 to 1.66 units/s, which is 1.5 to 2.3 m/s [code, probe]. The scribble runs at 1.5 units/s, which is 2.1 m/s [code].

**Looks wrong:** walkers are 1.2 to 1.9 times the 1.2 m/s normal walk. I have not changed them, because walkers are out of scope. If you want a normal pace, 0.85 to 1.0 units/s [est] fits. Bikes run at 3.5 to 5.0 units/s, about 11 to 16 mph [code].

---

## 4. Following and gaps

- **Model:** the intelligent driver model (IDM), a standard car-following model [est choice].
- **Minimum gap** s0 = 0.9 units (1.3 m), bumper to bumper, at standstill [est].
- **Time gap** T = 2.0 s [est]. The NY driver manual raises its counting method to three or four seconds for large trucks and in bad weather [src]. I propose **3.0 s behind any vehicle over 8 m** [est]. At 7.9 units/s the desired gap is 0.9 + 2.0 × 7.9 = **16.7 units (23 m)** [derived].
- **Comfortable braking** b = 2.1 units/s² and **maximum acceleration** a = 1.1 units/s² [est].
- **Standstill spacing** is vehicle length plus s0: 4.3 units for a compact (6.0 m), 8.8 units for a school bus (12.3 m) [derived].
- **No overtaking.** Each lane is single file, so a faster car stays behind a slower one. This removes the pass-through case.
- **Collider** = the car's real length and width (L/1.4 by W/1.4), in place of the fixed 3.3 × 1.3 [proposed change].

---

## 5. Stop and go

| State | Entered when | Does | Leaves when |
|---|---|---|---|
| **cruise** | no control, conflict or leader within the look-ahead | speeds up to its own cruise, at most 7.9 | a control or a leader comes into view |
| **follow** | a leader in the same lane is within the time gap | speed set by IDM | the leader moves away |
| **approach** | a stop line, a red or amber light, or a yield point is within the look-ahead | brakes at 2.1 units/s² so as to stop at the line | arrives at the line (stop), or the light or sign clears |
| **stop** | at the line with v = 0 | dwell: 1.0 s at a stop sign [est]; none at a signal | the dwell ends |
| **wait** | stopped at the line | holds until the conflict test below passes | the conflict test passes |
| **go** | leaving wait or stop | accelerates at 1.1 units/s², jerk limited (§8), up to cruise or the leader's limit | reaches cruise |
| **yield** | a scribble or bike conflict | brakes to stop 1.5 units short of the scribble, or at the bike line | the conflict clears, then wait, then go |

**Conflict test** for entering a junction box. All four must pass:
1. The control allows it: green, or a stop sign after its dwell.
2. No car or bike is in the box on a crossing approach.
3. No crossing car or bike would reach the box within 2.5 s [est]. This matches the "immediate hazard" test in NY VTL §1142 [src].
4. The scribble is not in the car's path through the box.

If any test fails, the car stays in wait.

**Signal timing** [est], one 40 s cycle: avenues green 17 s, amber 3 s, all-red 1 s; streets green 15 s, amber 3 s, all-red 1 s. On amber a car continues only if it cannot stop at 2.1 units/s² before the line (the dilemma rule) [est]. A street car waits up to 21 s at a red, and an avenue car up to 19 s [derived].

**Stop signs:** the car comes to a full stop at the line. NY requires that stop and does not allow rolling stops [src], then dwells 1.0 s [est], then runs the conflict test.

---

## 6. Yielding

| Who | Rule | Basis |
|---|---|---|
| **Pedestrians on a crossing** | stop before a crossing while a walker is on it or about to step onto it | [src] VTL §1151. **Inactive now:** there are no crossings and walkers never enter the road [code] |
| **The scribble** | stop 1.5 units (2.1 m) short of it when it stands in the car's lane ahead, and wait until it moves. A car never passes it | [est] |
| **Bikes in the bike lane** | a car entering an avenue from a street waits while a bike in the bike band (avenue ±3.4) would reach the crossing within 2.5 s | [src] NYC DOT: yield to cyclists when turning, and always yield to cyclists |
| **Bikes at junctions** | bikes obey the same signals and stops as cars | [est] proposed; see §11 |

---

## 7. Map ends

**Now:** a jump at each edge. Avenue cars jump inside a junction. Street cars' fronts overhang the road end by up to 1.65 units before they jump.

**Recommended: drive off and come back.**
- A car runs on until its whole body has passed the road end [est].
- It reappears at the opposite end, in the same lane and direction, after 2 to 4 s [est]. It enters only when no car is within two car lengths of the entry [est].
- It still stops at the last junction if that junction is controlled [est].
- Edges: west, street cars leave past 7th Ave (road end x = −184.95). East, they leave past PPW (x = 74.6). At the Carroll and 2nd Street ends, avenue cars leave past the outer street (z = ±96.25).
- **Option B, loop**, needs a ring road or turning at the edge. The grid has neither, so I do not recommend it.

---

## 8. Acceleration and braking

| Limit | units/s² | m/s² | Basis |
|---|---|---|---|
| Acceleration | 1.1 | 1.5 | [est] |
| Comfortable braking, normal stops | 2.1 | 3.0 | [est]. Below the 3.4 m/s² that about 90% of drivers exceed [src] |
| Hard braking, unexpected object, scribble or bike | 3.2 | 4.5 | [src] most drivers brake harder than this for an unexpected object |
| Emergency cap | 4.3 | 6.0 | [est] |
| Jerk limit, smooth onset and release | 2.1 units/s³ | 3.0 m/s³ | [est] |

Speed stays between 0 and 7.9 units/s.

---

## 9. Tests

Each test runs as a headless replay of the built page. `/tmp/map/cars/measure.py` and `simulate.py` are the starting point. Today's result is in brackets.

- **T1 No pass-through:** 0 car pairs with overlapping colliders over 10 minutes. [51]
- **T2 Stops:** every car stops at each stop sign or red light that applies. Before entering the box, v = 0 at or before the line. [no stops at all]
- **T3 Gap:** the bumper gap stays at least 0.5 units (0.7 m) at all times. At standstill it is at least s0 (0.9). [not measured]
- **T4 Lanes:** no car changes lane or direction, except through exit and re-entry. 0 opposite-direction pairs in one lane. [5 pairs]
- **T5 Bikes:** no car enters a bike band while a bike is within 2.5 s of the crossing. 0 car–bike overlaps on colliders and on visual extents. [0 colliders, 2 visual pairs]
- **T6 Scribble:** a car stops at least 1.5 units short of a standing scribble in its lane, and never overlaps it. [not tested; cars push it aside]
- **T7 Furniture and walkers:** 0 car collider overlaps with any solid or walker. [0 solids on road]
- **T8 Ends:** no car jumps inside the grid. Each exit leads to a re-entry after 2 to 4 s. [353 jumps in 10 minutes]
- **T9 Smoothness:** |acceleration| ≤ 2.1 units/s² in normal driving, and |jerk| ≤ 2.1 units/s³. Values up to 3.2 to 4.3 only in a logged hard-stop event. [not measured]
- **T10 Speed:** 0 ≤ v ≤ 7.9 units/s at all times. [top 8.0, which is 25.05 mph]
- **T11 Signals:** no conflicting greens at once. Each signal completes its 40 s cycle. [no signals]
- **T12 Liveness:** every car crosses at least one junction every 60 s, and no queue deadlocks. [not tested]

---

## 10. Scope

- **Behaviour (in scope):** `updateCar`; a junction and signal registry; colliders at real size; lane set by direction; exit and re-entry; yield to the scribble and bikes; bikes at junctions if approved.
- **Art (out of scope):** car sprites and designs (`carSprite`, `CAR_DESIGNS`); the wheel and roll animation in `animCar` (keep); signal heads. The four poles would move to the corners if signals are added, which is the streets agent's area.
- **Not changed:** walkers (their speed is reported, not changed) and bike sprites.
- **Scribble:** car-side yield only. Whether it may walk onto the road is a choice (§11).
- **Ownership:** SPEC.md gives cars and bikes' gameplay bounds to the lead. Car logic needs the lead to assign it.

---

## 11. Choices for you

1. **Junction control.** Option A: signals at all 15 junctions. Option B (**recommended**): signals on 8th Ave and PPW (10 junctions) and stop signs on the street approaches at 7th Ave (5). B matches "avenues signalled, side streets stop" as far as I could source. The 7th Ave part is a guess.
2. **One-way or two-way.** The code is two-way on every road. A 2009 report says 8th Ave and PPW were one-way then, and I could not confirm the status today. If they are one-way, the head-on case disappears.
3. **Crossings for walkers.** None exist. (A, recommended for now) keep walkers on the sidewalks, so the pedestrian yield applies only to the scribble. (B) add 15 crossings and let walkers use them, which is a walker change.
4. **Bikes at junctions.** (A, recommended) bikes obey junction control. Without it, a bike passes through a street car at every junction. (B) cars yield to bikes only.
5. **Scribble on the road.** (A, recommended) allowed, and cars yield. (B) blocked from roadways.
6. **Ends.** (A, recommended) drive off and come back. (B) loop, which needs turn logic.
7. **Collider size.** Real lengths (recommended), or the fixed 3.3 × 1.3.
8. **Time gap.** 2.0 s, or 3.0 s everywhere.
9. **Signal cycle.** 40 s as proposed, or real timing.
10. **Lane side.** Which side is "right" in this camera's frame. The code has no convention.
11. **Car count.** 20 stays, but waiting at junctions will slow the flow. Say if you want fewer.

---

## 12. Sources and estimates

**Sources**
- NYC default limit 25 mph unless posted: https://www.nyc.gov/streetsafety ; https://www.nyc.gov/html/dot/html/motorist/vision-zero-safe-driving.shtml
- Stop signs, VTL §1172: https://nysenate.gov/legislation/laws/VAT/1172
- Red signal, VTL §1111: https://law.justia.com/codes/new-york/2021/vat/title-7/article-24/1111/
- Entering a stop intersection, VTL §1142: https://codes.findlaw.com/ny/vehicle-and-traffic-law/vat-sect-1142/
- Pedestrians in crosswalks, VTL §1151: https://nysenate.gov/legislation/laws/VAT/1151 ; https://law.justia.com/codes/new-york/2015/vat/title-7/article-27/1151/
- Crosswalk yield, NY DMV manual: https://dmv.ny.gov/new-york-state-drivers-manual-practice-tests/chapter-5-intersections-and-turns
- Following too closely, VTL §1129: https://www.nysenate.gov/legislation/laws/VAT/1129
- Counting method, 3 to 4 s for trucks and bad weather, NY DMV manual: https://dmv.ny.gov/new-york-state-drivers-manual-practice-tests/chapter-8-defensive-driving
- Rolling stops are not allowed in NY: https://car-accidents.justia.com/new-york-car-accident-law/right-of-way-laws-in-new-york
- Yield to cyclists when turning, NYC DOT/TLC: https://www.nyc.gov/assets/tlc/downloads/pdf/bus_bike_aves_broch_18_taxi.pdf ; always yield to cyclists: https://www.nyc.gov/html/dot/html/about/street-safety.shtml
- About 90% of drivers brake above 3.4 m/s²: https://onlinemanuals.txdot.gov/TxDOTOnlineManuals/TxDOTManuals/rdw/sight_distance.htm
- Most drivers brake above 4.5 m/s² for an unexpected object: https://www.eng.mu.edu/drakopoa/courses/172/Proj1%20AutoCAD/GDHS%20Ch%203%20txt.pdf
- MUTCD normal walk 1.2 m/s: https://www.proquest.com/docview/224879775
- MUTCD clearance walk 3.5 ft/s: https://www.nymtc.org/portals/0/pdf/Transportation%20Safety/NYSAMPO%20TrafficSignalTimingFactSheet_2012.pdf
- Signal added at 8th Ave and Windsor Place, 2015: https://www.dnainfo.com/new-york/20151015/park-slope/traffic-light-coming-eighth-avenue-after-speeding-complaints
- Lights added at previously unsignalled junctions on 8th Ave and PPW, near Grand Army Plaza: https://www.brownstoner.com/brooklyn-life/survey-more-two/
- 2009: residents asked for 8th Ave and PPW to change from one-way to two-way: https://brooklyn.news12.com/park-slope-neighbors-want-to-calm-traffic-34793620

**Estimates [est]** are tagged inline. They are: the 7th Ave control and each junction's control; the 0.5-unit stop-line offset; the gap values s0, T and b; the 2.5 s gap acceptance; the 1.0 s dwell; the 40 s signal cycle; the 1.5-unit scribble margin; the 2 to 4 s re-entry delay; the 1.1 acceleration; the 2.1 comfortable braking and jerk limits; the 4.3 emergency cap; the 7.9 cruise cap; and the walker-pace and lane-side suggestions.

---

## 13. Discrepancies

- **SPEC.md is stale.** It gives AVE = [−222, −76, 70], streets at ±110, WX0 = −236 and ARCH at (74, −114). The code (BLK 0.85) gives AVE = [−178.2, −54.1, 70], streets at ±93.5, WX0 = −184.95 and ARCH at (88, −132). Avenue blocks are 124.1 units in the code, not 146, and street blocks 46.75, not 55. This spec uses the code. The lead should update SPEC.md or confirm BLK.
- **The car header comment** (lines 1549–1552) lists 15 vehicle types. There are 20.
- **The template does not parse on its own.** Build it with `build.py`, which needs `/tmp/trace/art.js`.

## 14. Not verified

- Per-junction signal and stop status in Park Slope. The sources I found name only the north end.
- 7th Ave control and its two-way status.
- Whether 8th Ave and PPW are one-way today.
- Real signal timing.

---

## 15. Built since the spec: car following (status)

Built in park_slope.html (car block and updateCar). Tests: test_car_lanes.py, test_follow.py, scribble_check.py, test_lead.py, smoke.py.

- **Speeds** (units/s, by type, each car ± 0.5): sports car and race car 7.5; police 7.1; compact 7.0; convertible 6.9; taxi 6.8; ambulance 6.7; beetle 6.6; jeep 6.5; pickup 6.3; delivery truck and van (bus) 6.0; fire truck 5.9; ice cream truck 5.8; camper / RV and monster truck 5.6; school bus 5.5; garbage truck 5.4; tractor and cement mixer 5.3. Range 4.8 to 8.0 units/s (15 to 25 mph).
- **Time gap** T = 1.5 s, s0 = 0.9 units, a = 1.1, b = 2.1 units/s², emergency 4.3 units/s². Time gap 1.5 s is the coordinator's current setting (choice 8 is open; the spec's 2.0 and 3.0 are not applied).
- **Lane following:** a car follows the nearest car ahead whose body overlaps its own sideways, in the same way of travel. No overtaking.
- **Junctions (minimal, no control):** a car stops 0.5 units short of a junction box when a crossing car is in the box, or reaches it first and would still be in the box when this car would enter (0.5 s margin). Priority: in the box, then first to arrive, then lower index. A car never enters a box with a crossing car in it.
- **Scribble:** a standing scribble in the lane ahead is an obstacle; a car stops 1.5 units short of its edge.
- **Road ends:** a car leaves once its whole body has passed the end, and comes back at the opposite end 3.0 s later, when no car is within two car lengths of the entry and no crossing car is in or due in the junction it would enter. Fixed 3.0 s, no random draw (spec §7 range 2 to 4 s).
- **Wide trucks:** cement mixer, monster truck and garbage truck sit 1.95 units from the avenue centre line (other avenue cars 2.3), which clears the bike lanes at 3.4.
- **Not built:** signals, stop signs, walker crossings (section 16), bike junction control, the signal cycle.

---

## 16. Walker crossings: plan, held until choice 1 (junction control)

**Status:** planned, not built. Walkers still never enter the road [code].

- **Count:** 15 crossings, one at each junction: 7th, 8th and Prospect Park West (x = −178.2, −54.1, 70) with Carroll, Garfield, Montgomery, 1st and 2nd (z = −93.5, −46.75, 0, 46.75, 93.5).
- **Rule to build:** a walker may step onto a crossing only when no car is in the box or due in it within the look-ahead (the same test cars use). Cars stop before a walker on the crossing (VTL §1151 [src]).
- **Depends on choice 1:** the stop or signal at each junction sets what a car does before the crossing, so the crossing stop line and the walker wait are built after choice 1.

---

## 17. Held items, waiting on choice 1 (junction control)

| Held item | Why it waits |
|---|---|
| Stop signs or signals at each junction (choice 1) | Not decided. Options: signals at all 15, or signals on 8th Ave and PPW with stop signs at 7th Ave (recommended) |
| Walker crossings (choice 3, section 16) | Crossing stop lines depend on the control at each junction |
| Bikes obey junction control (choice 4) | Needs the control rule first |
| Signal cycle 15 s (choice 9) | Applies only once signals exist |
| Lane side, one-way or two-way (choices 2, 10) | Choice 2 unanswered. Choice 10 is set: right-hand rule kept |
| Time gap (choice 8) | Set to 1.5 s for now, to be confirmed. Spec values 2.0 and 3.0 not applied |

## 18. Built: road ends, junction control, bikes and walker crossings (status)

Status of the held items in section 17 and the urgent road-end fix. Everything here is in `/tmp/map/park_slope.html` as a template edit; nothing was published. Build: `/tmp/map/build/behaviour/park_index.html`.

| Item | Status | Rule as built |
|---|---|---|
| Road ends (no part of a car or bike past the grid edge or an avenue end) | Built | A car leaves when its front reaches the end (was: its rear). A bike now leaves the same way (was: it wrapped to the other end). Both return FOLLOW.ends (3.0 s) later, only when the entry is clear and the junction at the entry is not on red or yellow. |
| Signals on 8th Ave and Prospect Park West (10 junctions) | Built | 15 s cycle, from the game clock SIM.t: avenue green 5 s, yellow 2 s, all red 0.5 s, street green 5 s, yellow 2 s, all red 0.5 s. |
| Stop signs on the street approaches to 7th Ave (5 junctions) | Built | A street car stops at the line and waits FOLLOW.dwell = 1.0 s. 7th Ave itself has no control. |
| Two-way roads, right-hand rule | Kept | No change to lanes (sections 1 to 5). |
| Time gap 2.0 s | Built | FOLLOW.T = 2.0. |
| Walker crossings: 15, one per junction | Built | Band across the avenue on the north (+z) sidewalk of each street, z = SZ + 2.9 .. 4.7. A walker on that sidewalk crosses; it waits while a car or bike is on the band's stretch of avenue or is coming up to it. Cars and bikes stop short of a band while a walker is within 3 units of the avenue on that sidewalk. |
| Bikes obey junction control | Built | A bike brakes to a stop at a held line (comfortable braking FOLLOW.b) and pulls away gently. Cars now yield to bikes in a box, as bikes yield to cars. |
| Yellow rule | Built | A user stops on yellow only if it can stop comfortably. The yellow is 2 s because a 1 s yellow let a car at 6 units/s reach the line on red. |

Simplifications, stated so they can be changed:
- The street's west end lies inside the 7th Ave box (2.15 units past its edge). A car that returns there is treated as having stopped at the sign, since it cannot stop before the box.
- Walkers on the south (-z) sidewalks do not cross; they turn back at the avenue as before. Walkers on avenue sidewalks do not cross the streets.
- No signal heads, stop signs or crossing stripes are drawn yet. These are visuals only; the control is in the logic.

Test results (600 s of game time, step 0.05 s, `test_follow.py`): ALL PASS. Counts: same-lane and parallel overlaps 0; crossing pairs 0; car-bike overlaps on avenues 0 and on streets 2 pairs (0.4 pair-seconds, at a junction box, reported not gated); red-light or stop-sign box entries 0 (entries by control: free 492, green 321, yellow 31, stop sign 57); walker-vehicle overlaps 0 (31 walker entries onto bands); road-end passes 0; bike departures and returns 66 and 65; car departures and returns 140 and 138; longest full stop 14.2 s (a queue at a signal).

Open tuning point: cars are in a junction hold (why = junction, which includes slowing for a line) for about 3,800 car-seconds in 600 s across 20 cars. This counts slowing as well as full stops, so it is not a full-stop figure. Shorten the walker zone or the yellow if it reads as too slow.
