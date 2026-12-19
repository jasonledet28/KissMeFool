# RIG_SPEC: cut-out character rigs for The Scribble: Map Pieces

Version 1, 2026-12-19. Reference build in this folder: `rabbit_rig.json`, `rabbit_atlas.png` and `paper_rig.js`. They are proven in `rabbit_proto.html`.

The rule this spec serves: **the art is the reference sheet's own pixels. Nothing is drawn or redrawn, and motion comes only from moving the cut parts.** The rig only places pieces of an atlas. It contains no drawing code.

---

## 1. Pipeline

```
reference sheet --(parts agent: cut, clean, mirror pairs)--> <char>_parts.json + parts/*.png
    --(tools/build_rig.py)--> <char>_rig.json + <char>_atlas.png
    --(paper_rig.js in the game)--> one THREE.Mesh per character, one draw call
```

- `python3 -I tools/build_rig.py PARTS_JSON OUT_DIR [--face]`
  - Packs the paper-variant PNGs into one atlas. Pixels are copied as they are, with a 2 px gutter (use 4 px in the game build so mipmaps don't bleed between parts).
  - **One drawing per pair.** A part marked `mirror_of` + `flip_x` in the parts JSON gets no atlas cell of its own. It shows its master's cell with the U coordinates swapped. The rabbit has 5 masters for 10 limb parts: `hand_right`, `arm_right`, `leg_right`, `foot_left` and the spare ear.
  - Converts the joints into `pivot` (in the part's own px) and `attach` (in the parent's px).
  - Leaves out spares (`optional_spare`).
  - `--face` (**needs owner approval**) cuts the eye dots and the mouth line out of the head as their own parts. It copies those pixels 1:1 and fills the holes with the head's surrounding paper colour (the median of a paper ring around each hole), so the rest pose is pixel-identical to the uncut head.
- `python3 -I tools/build_proto.py` puts `paper_rig.js`, the rig and the atlas into `rabbit_proto.html`.
- `python3 -I tools/capture.py TAG` writes the contact sheets plus a foot-slide report. `tools/zoom.py TAG [jobs]` writes 2–3× close-ups of the joints.

## 2. Rig JSON

Coordinates are **sheet px, x right, y down**. The origin is the root part's pivot, which is the hip: the body's bottom centre.

```jsonc
{
  "id": "rabbit", "spec": 1,
  "source": {"parts_json": "...", "sheet": "/tmp/map/rig/sheet_original.png"},
  "atlas": {"file": "rabbit_atlas.png", "w": 256, "h": 256},
  "ground_y": 65.0,     // sole line, px below the origin
  "height": 259.0,      // ear tip to sole (sets px-per-unit in the game)
  "leg_len": 67.0,      // hip to sole; the gait uses 0.72 of it (hip to ankle)
  "bounds": [x0, y0, x1, y1],
  "parts": {
    "leg_left": {
      "uv": [180, 0, 39, 54],   // atlas rect (shared with leg_right)
      "flip_x": true, "mirror_of": "leg_right",
      "pivot": [22.5, 5.0],     // joint, in this part's own (mirrored) image px
      "parent": "body",
      "attach": [22.0, 95.0],   // pivot position in the PARENT's image px at rest
      "z": 1                    // draw order (front view), 0 = back
    },
    "eye_l": {"uv": [...], "pivot": [...], "parent": "head", "attach": [...], "z": 10, "cut_from": "head"}
  },
  "roles": {"body":"body","head":"head","armL":"arm_left","armR":"arm_right","handL":"hand_left","handR":"hand_right",
            "legL":"leg_left","legR":"leg_right","footL":"foot_left","footR":"foot_right","eyeL":"eye_l","eyeR":"eye_r","mouth":"mouth"},
  "limits": {"arm":[-170,60],"hand":[-35,35],"leg":[-35,35],"foot":[-25,25],"head":[-10,10],"body":[-8,8]},
  "views": {
    "front": {"order": ["leg_right","leg_left","foot_right","foot_left","hand_right","arm_right","hand_left","arm_left","body","head","eye_l","eye_r","mouth"]},
    "side":  {"from_view": "front", "mode": "paper_doll"},
    "back":  null
  }
}
```

- **Roles** let one set of clips drive every character. When a character lacks a role (the ghost has no legs, the mushroom has no separate head), it leaves the role out, and clip channels for that role are ignored. Optional extra roles for later characters: `hat`, `antenna`, `ears`, `belt`, `pelvis`, `shinL/R` (the skeleton's knees), `tail`.
- **Part transform:** `T(attach + offset) · R(rot) · S(sx, sy) · T(-pivot)` in the parent's image space. The root uses `T(offset)` in place of attach. Rotation is in degrees, and **+ is clockwise on screen**.
- **Draw order rules.** Rule 1 is applied by `build_rig.py`.
  1. A hand draws **just under its arm**. The arm's closed, rounded end then covers the hand's open wrist at every angle. With the hand on top, a white notch shows at the wrist as soon as the arm turns (seen in the round-1 frames).
  2. Legs draw under the body: the hem hides the open top of each tube.
  3. Feet draw over the legs: the shoe hides the tube's open bottom.
  4. Arms draw under the body: the round top tucks behind the shoulder.
  5. Face parts draw over the head.
- **Views.** `front` is the only view with parts today. `side` with `mode:"paper_doll"` reuses the front parts (section 4). `back: null` means the game keeps its baked back sprite. When side or back part sheets exist, each view gets its own `parts` and `order`. A view switch rewrites the mesh's UV and index buffers once, and costs nothing per frame.

## 3. Clips

All clips produce **offsets from rest**: `{role: {r, x, y, sx, sy}}`.

**a) Keyframe clips** (gestures, rides, one-shots), stored as JSON:

```jsonc
{ "name": "wave_R", "length": 2.7, "loop": false,
  "mask": ["body","head","armR","handR","armL"], "fadeIn": 0.12, "fadeOut": 0.2,
  "keys": {
    "armR.r":  [[0,0,"smooth"],[0.16,8,"smooth"],[0.62,-140,"outBack"],[2.0,-140,"smooth"],[2.6,0,"smooth"]],
    "armR.r~": [[0.62,0],[2.0,0,"sine:2.7:7:0"]],         // a layered oscillator: freq Hz, amplitude, phase
    "handR.r~":[[0.62,0],[2.0,0,"sine:2.7:22:-1.0"]],     // the hand is the same wave, a beat late
    "body.r":  [[0,0],[0.16,1.2],[0.62,-1.2],[2.6,0]]
  } }
```

- Easing names: `linear`, `smooth` (cubic in-out), `in`, `out`, `outBack` (overshoot and settle), `step` (hold until the next key; for the robot, and for frames "on twos"), and `sine:f:amp:phase` (an oscillator on top of the channel, used for moving holds and waves).
- Keys are stored per channel, so overlap is just a later key time on the follower channel.
- A right-side clip is mirrored for the left side by swapping L/R roles and negating `r` and `x`.

**b) Procedural clips** (in `paper_rig.js`):

| function | what it does |
|---|---|
| `walkPose(state, gait, opt, view)` | foot-planted walk or trot (section 4). No keys, because stride depends on speed and leg length. |
| `IdleState.pose(dt)` | breath, weight shift, glance and blink, each on its own random timer per character (the seed) |
| `TalkState.pose(dt)` | phrases of syllables: the mouth beats, a nod on the accent, and one beat-gesture arm that dips on stresses and often drops at the end of a phrase |
| `wavePose(t, side)` | the wave, written as code. It has the same shape as the JSON above. |

## 4. The gait: walk speed to feet that don't slide

The phase is advanced **by distance walked**: `phase += dist / (2·S)`. The game does the same today with `STRIDE_K`. Each leg is a pendulum from the hip, and the foot counter-rotates so a planted foot stays flat.

For speed `v` (rig px/s) and hip-to-ankle length `Lk`:

1. `f = max(fMin, v·D0 / (Lk·sin θ0))`, with θ0 = 20° and duty factor D0 = 0.58 (a walk with double support).
2. If `f > fMax` (4.2 steps a second): set `f = fMax` and `D = clamp(f·Lk·sin θmax / v, 0.3, D0)`, with θmax = 32°. When D < 0.5 the gait has a **flight phase**: a light trot.
3. `S = v/f`. During stance the ankle's x relative to the hip runs from `+D·S` to `-D·S` in step with distance, so the foot is fixed in the world. Leg angle = `-asin(x/Lk)`.
4. Hip height = `Lk·(1 - cos θ)` of the planted leg: lowest at contact, highest at passing. A 1.4 px recoil dip after each contact gives the *down* pose. Flight uses a small ballistic arc.
5. The swing leg **telescopes**. It slides up into the body by `lift·sin(πu)` (6 px), so the joint never opens and the foot clears the ground. The foot trails toe-down and reaches toe-up before contact.
6. **Paper-doll profile (side view):** both hips slide 70% of the way to the middle (`hipMerge`), so the legs swing past each other rather than crossing like scissors. Both arms swing the same way. With front-drawn arms, opposite swings read as flapping (round-1 frames).

`paperGaitParams()` returns `{f, D, S, th, slide}`. `capture.py` measures how far each planted ankle drifts in the world. The rabbit drifts at most **0.005 units** (under one sheet pixel) at 0.6, 1.0 and 1.5 units/s.

## 5. Blending (`PaperAnimator.update(dt, v_px, dist_px, talking, view)`)

| layer | method | weight |
|---|---|---|
| idle | base pose, always on | 1 |
| walk | lerp on every role except the eyes, so blinks carry on under a walk | Spring toward 1 when moving (k = 120, critically damped). On a stop it springs toward 0 (k = 45, damping 1.3·√k), which overshoots slightly. The negative part is applied as a small body sway and forward arm swing: the stop's **follow-through**. |
| talk | lerp on head, arms, hands, mouth | ramps at 4/s. A blink fires as talking starts (blink before you speak). |
| wave | lerp on body, head, arms, hands | its own fades (0.12 s in, 0.2 s out) |
| turn | the card's `scale.x` runs from +1 through 0 to −1 over 0.22 s, with a 1.5 px rise at mid-flip | — |

- **Stop.** The gait phase keeps running, at most 2.4 cycles a second, to the nearest *passing* pose, so the feet come to rest under the hip instead of freezing mid-stride.
- **Start.** The walk weight takes about 0.25 s to rise, so the first step is short.

## 6. Cost (30+ characters, Three.js r128)

- **One mesh, one material and one draw call per character.** About 13 quads (52 vertices). The positions are rewritten on the CPU each frame, roughly 15 k flops per character, under 0.5 ms a frame for 40 characters.
- Material: `MeshBasicMaterial({transparent:true, depthWrite:false, side:DoubleSide})`. The index order is the painter's order inside a mesh, and Three.js sorts the meshes back to front.
- **LOD.** Beyond about 25 units, update at 15 Hz. Beyond about 40 units, or off-screen, show the baked `charMat` frame (the same silhouette at rest).
- Mirrored pairs halve the limb textures. One 256² atlas per character, or one 2048² page shared by all 20.
- Scale: `pxPerUnit = rig.height / 1.26` (today's figure fills about 0.9 of the 1.4-unit plane). That gives 206 px/unit for the rabbit, about the sheet's resolution, so pieces are drawn close to 1:1.

## 7. Integration checklist (main session)

1. Add `paper_rig.js` to the template. It is plain script, sets `window.PaperRig`, `PaperAnimator`, `paperPoseToRig` and `paperGaitParams`, and needs no modules.
2. Embed each rigged character's rig JSON and atlas (lossless WebP base64, as the vehicles are), with one texture per character.
3. Spawn: `rig = new PaperRig(json, tex, json.height/1.26)`, then use `rig.mesh` in place of `charSprite(i)`. Keep one `new PaperAnimator(json, {pxPerUnit, seed: i})` per character.
4. Each frame, in `updatePerson`, `updateMouse` and the riders:
   `anim.update(dt, v*P, Math.abs(ds)*P, talking, view===1?'side':'front'); paperPoseToRig(rig, anim.pose); rig.apply();`
   then, after `faceCamera(m, hx, hz)`: `m.scale.x *= Math.abs(anim.flip)` and call `anim.turnTo(sign)` when the heading reverses.
5. **Do not run `animWalker()` on rigged characters.** Its whole-card bob, `scale.y` squash and sway would double the rig's motion, and the squash stretches the art.
6. Back view: keep the baked back sprite until back parts exist.
7. Owner decisions, all listed in ANIMATION_GUIDE.md §10.
