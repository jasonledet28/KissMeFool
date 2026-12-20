# The animation asset kit on the rigs, and the march walk (on top of m22)

`patch_kit.py` swaps m22's whole rig block (asserted by SHA-256) for this folder's runtime, glue, atlases and rig tables.
Seven walkers show it (rabbit 0, man_with_hat 2, cat 3, ghost 5, robot 7, princess 9, girl_with_flower 15); the twelve riders carry the same data, unseen.

```
python3 -I tools/cut_kit.py                      # kit image -> lib/ + lib/manifest.json + lib_sheet.png
python3 -I tools/build_kit.py                    # lib/ + agent_rig_all/rig -> rig/ (kit rigs, two atlases) + kit_sheet.png
python3 patch_kit.py /tmp/map/publish/next/m22.html m22_kit.html
python3 /tmp/map/agent_chars/chars/build_chars.py m22_kit.html out /tmp/map/build_data_chars
python3 check_kit.py $PWD/out/park_index.html
python3 capture_kit.py $PWD/out/park_index.html shots man_with_hat princess      # 2 or 3 a run
```

## 1. The walk is now a march (owner: "the walking can just be the legs moving up and down alternately")
All rigged characters, every camera angle. Each leg, with its foot, lifts straight up under the body and comes back down, left and right in turn.
No leg rotation, no crossing, no hip slide. Lift = 14% of the hip-to-ground length (about 10 sheet px). The body bobs 1.6 px, lowest as a foot lands;
the planted foot stays on the ground line. Arms keep their swing; the ghost keeps its float. Steps a second = speed / 105 rig px, held within 1.7 to 3.6,
so a faster walker steps faster. Knee characters (riders, unseen) just lift. The foot-slide check no longer applies (feet do not travel).
Tuning: `march`, `mBob`, `mPace`, `mMin`, `mMax` in `DEFAULT_OPT` (paper_rig.js).

## 2. The library (`lib/`, `lib_sheet.png`)
95 pieces at the kit's native size, each only its own ink: 8 whole arms and 7 tubes without the ball hand, 7 hands (the waving hand's motion lines are
two separate pieces), 12 whole faces plus each face's own eyes and mouth, 4 mouth details, 12 single eyes, 10 extras.
Arms and hands are filled with the characters' paper (250, 245, 236); eyes, mouths and extras are line only.
`manifest.json`: name, group, size, pivot (arms: shoulder end; hands: wrist; others: centre), plus wrist, elbow, tube width and length for arms.

## 3. What goes into the game (`kit_sheet.png`: 31 cells, 512 x 159 px, added at x = 512 of both part atlases)
Edits made to the owner's drawings, nothing redrawn: scaled (arms 0.61, hands 0.46, faces and extras 0.5); line re-weighted to the characters' 3 px;
the straight tube turned upright and lengthened to the characters' 53 px arm by repeating its middle rows; the bent tube used mirrored for the other side;
closed extras (heart, star, drops, puff, !, ?) filled with paper so they read against trees and brick; mouths taken from the circle faces because those
are drawn in proportion to the eyes (the detail mouths are larger). "Raised" and "extended" are the same straight tube at another angle, so one tube serves both.

| piece | used for |
|---|---|
| bent arm + waving hand (+ its motion lines) | wave |
| straight arm raised + waving hand | second wave (picked 40% of the time) |
| extended arm with pointing hand (one piece, as drawn) | point |
| bent arm + thumbs-up hand | thumbs up |
| bent arm + open hand | talk gesture (beats with the speech) |
| closed arcs | blink (0.12 s every 2.4 to 6 s, own timing per character), asleep |
| happy arcs, squint | happy, laugh |
| open mouth, small o | talking (alternate with the head's own mouth on syllables) |
| filled oh, frown, laughing mouth | surprised, sad, laugh |
| !, ?, heart, star, zzz, drops, burst | emotes beside the head: pop, drift up, fade (vertex alpha); never mirrored |
| puff, swoosh, speed lines, smile mouth | in the atlas, not triggered yet |

In the lib only (not in the game yet): fist, peace, mitten, bars and angry eyes, big O, the hand-on-hip side of the bent arm.

How a swap works: every kit piece is an ordinary rig part, hidden at scale 0. A face swap shows a small patch of the head's own paper over the drawn eye or
mouth and the kit feature on top, at that head's own eye and mouth positions (measured from the head drawing, stored in the rig json: `kit.face`).
An arm swap hides the character's own arm and hand and shows the kit arm on the same shoulder joint, behind the body like the own arm.
Kit parts sit a fraction of a depth step above the part before them, so base parts keep their depth.

## 4. What plays by itself (all times and chances in `KIT_TUNE`, poses in `KIT_GEST`, rig_game.js)
- blink: always.
- scribble first comes into talk range: `!` and a surprised mouth, then a wave. `!` at most every 14 s per character, the wave every 30 s.
- dialogue open: talking mouth; every 1 to 3 s a bent-arm beat (82%) or a point (18%).
- dialogue closes: happy face, heart or star, thumbs up (55%) or a wave.
- scribble walks off without talking after 1.5 s near: `?` 30%, sad face with drops 10%, nothing 60%.
- standing 14 s with nothing to do: eyes closed, `zzz` every 4.5 s; noticing the scribble then shows the burst instead of `!`.
- by hand: `kitPlay(castKey, 'wave' | 'wave2' | 'point' | 'thumbs' | 'beat' | 'blink' | 'happy' | 'surprised' | 'sad' | 'laugh' | 'sleep' | 'emote:<name>')`.

## 5. Per character
| character | eyes | mouth | kit arms and hands | emotes | skipped and why |
|---|---|---|---|---|---|
| rabbit (0) | yes | no | yes (scale 0.95) | yes | mouth: its smile line sits on the bottom edge of the head, so a paper patch would spill onto the body |
| man_with_hat (2) | yes | yes | yes | yes | |
| cat (3) | yes | no | yes | yes | mouth: drawn joined to the nose |
| ghost (5) | yes | no | no | yes | no mouth drawn, no arms (one piece) |
| robot (7) | no | no | no | yes | ring eyes and a grille mouth are special; arms are striped |
| princess (9) | yes | yes | yes | yes | |
| girl_with_flower (15) | yes | yes | yes | yes | (each eye is a pair of marks; one patch covers the pair) |
| riders, data only: curly_girl, star_head, cowboy | yes | yes | yes | yes | cowboy arm scale 1.20 |
| striped_kid | yes | yes | no | yes | striped arms |
| dog, bear | yes | no | yes | yes | mouth joined to the nose / muzzle |
| duck | yes | no | no | yes | beak; wing |
| hoodie_kid, mushroom, alien | no | no | yes | yes | hoodie: eyes too faint to find; mushroom: no face; alien: large special eyes |
| astronaut, skeleton | no | no | no | yes | visor / sockets; ringed arms / bones |

Rider data is built by the same rules but has not been looked at in the game.

## 6. Tests (logs in `test_results/`), on `out/park_index.html`
smoke: no page errors. test_lead: ALL PASS. test_interactions: 53 PASS, ALL PASS. test_talk_sets: 16/16. check_rig_all (without the m21 comparison): ALL PASS.
check_kit: ALL PASS (43 checks: enabled features per walker, blink alone when far, `!` + wave on notice with own arm out, mouth swap over its patch
and gestures in a dialogue, heart or star on close, asleep + zzz).
Not run: check_rig_all's optional "rabbit same vertices as the m21 build". It cannot hold any more: the walk changed and the rig has more parts.

## 7. Files
`patch_kit.py`, `paper_rig.js` (changes marked KIT), `rig_game.js` (RigKit, KIT_TUNE, KIT_GEST, kitPlay), `tools/cut_kit.py`, `tools/build_kit.py`,
`rig/` (19 kit rigs, `all_atlas_kit.png` 1024 x 1024, `rabbit_atlas_kit.png` 1024 x 512, `kit_atlas.png`, `kit_cells.json`), `lib/`, `lib_sheet.png`, `kit_sheet.png`,
`m22_kit.html`, `out/park_index.html`, `capture_kit.py`, `check_kit.py`,
`shots/kit_<walker>.png` (20 frames each, all seven), `shots/walk_side_*.png` and `walk_front_*.png` (cat, princess, rabbit, robot), `shots/talk_man_with_hat.png`.
