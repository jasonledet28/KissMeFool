# The Scribble · layout tool

A one-page map of the town from above. Drag the game's things to where you want them, add new ones, take some away, then press **Export layout** and hand back the file. The file is the template: `apply_layout.py` puts what it can straight into the game and lists the rest as notes for a person.

Open `tool/index.html` in any browser (desktop first; it works with touch too). It is one file (1.5 MB) and makes no outside requests, so it works offline and can be emailed or put in a shared folder.

## For the owner: how to use it

1. **Open** `tool/index.html`. The first time, a one-screen "How to use" card shows. The **?** button brings it back.
2. **Move**: drag any lamp, tree, sign, person, bird, sticker or painting. Drag empty map to pan. Scroll the mouse wheel or pinch to zoom. **All** shows the whole town again.
3. **Sidewalks light up green while you drag.** Wall art lights up the blank walls instead, and sticks to the nearest one. If you drop something in a road or inside a building, it gets a red outline and a short note, but it stays where you put it. **⚠ to check** at the bottom takes you to each one.
4. **Add**: drag a picture from the left (your drawings from the game) onto the map, or click a picture to drop one in the middle of the view.
5. **Change**: click a thing. The right-hand panel shows its **Style** (pick another drawing), **Size**, **Facing**, a **Note** box, and the buttons **Duplicate**, **Delete** and **Put back** (puts it back the way the game has it).
6. **Note pin**: click **Note pin**, then click anywhere on the map, and write what should happen there ("a bench here, facing the park").
7. **Show / hide**: the chips above the map turn each kind on and off. **Find** searches by name ("mailbox", "oak", "cat").
8. **Background**: **True layout** (default) is drawn from the game's own roads, sidewalks, buildings, park and cemetery at true scale. **My drawing** shows your map drawing, with everything lined up road by road the way the game's map does it.
9. **Keys**: `Ctrl Z` undo, `Ctrl Shift Z` redo, `Delete` remove, `Ctrl D` duplicate, arrow keys nudge (Shift for bigger steps), `Esc` deselect.
10. **Your work saves in this browser as you go.** Opening the file again picks up where you left off. **Reset** goes back to the current game (Undo still works after it).
11. **Hand it back**: **Export layout** downloads `scribble-layout.json` and shows the same text with a **Copy** button, so you can attach the file or paste the text. **Export picture** downloads a PNG of the whole town with your changes. **Import layout** loads a file back in, for example to keep working on another computer.

Ordinary buildings are shown but locked. Click one to see what it is, and drop a note pin on it to ask for a change.

## What is in it

1,306 items read from the running game (final44, built from m45.html), plus the 553 locked buildings:

| kind | count | in the tool |
|---|---|---|
| street trees (7 types) | 360 | move, add, remove, type |
| park and cemetery trees | 98 | move, add, remove, type, size |
| lamps (3 styles) | 120 | move, add, remove, style |
| hydrants, bins, mail and news boxes, meters, pay stations, racks, parked bikes, cones, barricades, vents, subway entrance | 52 | move, add, remove, style within the kind |
| signs and signals (10 types, incl. street name blades) | 111 | move, add, remove, type |
| fence runs (10 styles) | 389 | move, add, remove, style, quarter turn (as notes) |
| wall paintings | 7 | move along or between blank walls, remove, size |
| stickers on walls and street furniture | 111 | move along or between walls, add, remove, picture, size |
| special buildings: school, church, firehouse, factory | 4 | move (as a note) |
| walkers, board riders, bike riders | 18 + 6 + 9 | where each starts; swap character (note) |
| bird homes | 20 | move (note) |
| the Scribble's start | 1 | move |

Every item has an id that follows the game's own order (`lampB:12` is the 13th globe lamp the game places, `tree:40` the 41st street tree), so a layout file points at exact things.

## The layout file

Only the changes, in plain words plus numbers (game units, 1 unit = 1.4 m, x grows to the east, z to the south):

```
{ "what": "The Scribble layout changes", "format": 1,
  "build": {"name": "final44", "template": "m45.html", "sha256": "…"},
  "summary": {"moved": 4, "added": 1, "removed": 2, "changed": 0, "notes": 0, "pins": 0},
  "moved":   [{"id": "lampA:3", "src": "furn", "kind": "hook lamp", "variant": "lampA", "from": [-144.875, -49.75], "to": [-140.875, -49.75],
               "where": "north side of Garfield Pl, between 7th Ave and 8th Ave"}, …],
  "added":   [{"id": "new:1", "src": "furn", "kind": "fire hydrant", "variant": "hydrant", "at": [-48.5, 12], "where": "east side of 8th Ave, …"}],
  "removed": [{"id": "trash:0", …, "at": [-59.2, -43.5]}, …],
  "changed": [{"id": "s04:2", "variant": "s05", "was": {"variant": "s04"}, …}],
  "notes":   [{"id": "s04:2", "text": "keep this one by the corner", …}],
  "pins":    [{"n": 1, "at": [90.4, -0.8], "where": "…", "text": "a bench here, facing the park"}] }
```

A moved or added sticker or painting also carries its wall (`axis`, `sign`, `c`, `a0`, `a1`). Anything dropped in a road or building carries a `warning`.

## Applying a layout to the game

```
python3 apply_layout.py scribble-layout.json /tmp/map/publish/next/m45.html OUT.html
python3 /tmp/map/agent_chars/chars/build_chars.py OUT.html OUTDIR /tmp/map/build_data_chars
```

It prints what it applied and what it left as notes, and writes the notes to `OUT.html.notes.txt`.

**Applied automatically:**
- street furniture: move, remove, add, change style
- signs, signals and street name blades: move, remove, add, change type
- street trees: move, remove, add, change type
- park and cemetery trees: move, remove, add, change type and size. A tree added in the park or cemetery becomes a park tree; anywhere else it becomes a street tree with a pit and guard.
- the Scribble's start
- where each walker and board rider starts (snapped to the nearest sidewalk lane)
- stickers: move along a wall or to another blank wall, remove, add on a wall, change picture, size
- wall paintings 2 to 7: move along or between walls (the bottom edge follows the ground), remove, size
- wall painting 1: move along its own wall, remove, size

**Left as notes:** special buildings, fences, bird homes, bike riders, adding, removing or swapping characters, facing (the game's cards always turn to the camera), sizes for kinds the game draws at one size (furniture, signs, street trees), switching between the two wheelie-bin drawings (the game alternates them by order), item notes and pins.

**How it works.** It adds one block of data (`LAYOUT_APPLY`) and small hooks to the template, each placed right after the game has placed that kind and before it builds the meshes. Moves, removals and additions are applied there. Changes to the colliders and the street-tree list are held back until all placing is done (just before the fallen leaves), so every other lamp, sign, hydrant and tree lands exactly where it did before. It refuses a template that already has a layout in it, and stops with a plain message if the template has changed so much that a hook has no place to go.

## Rebuilding the tool for a newer game

```
python3 extract_layout.py /path/to/new/park_index.html mNN.html     # reads the running game in headless Chrome, rebuilds tool/index.html
python3 extract_layout.py --tool-only                                 # after editing tool_src.html only
```

Work saved in the browser is kept per game build. **Export your layout before switching to a new build of the tool.** An older layout can still be imported; the tool says if it came from another build.

## Files

- `tool/index.html`: the tool (built: `tool_src.html` with `work/layout_data.json` inside)
- `tool_src.html`: the tool's page and code
- `extract_layout.py`, `extract_page.js`: read every placeable item, the walls, the fences, the buildings and the pictures from the built game
- `apply_layout.py`: layout file into the template
- `shots/`: screenshots from the checks (1440×900 and 820×1180, plus the game before and after)
- `work/test_tool.py`: the scripted browser check. `work/readback.py` and `work/verify.py` read positions back from a built game and compare them. `work/test_layout.json`, `work/full_layout.json` and `work/synthetic_layout.json` are the test layouts.

## Checks run (20 Dec)

- `work/test_tool.py`: 44 of 44 checks passed, in headless Chrome at 1440×900 (mouse) and 820×1180 (touch). Covered: drag three lamps, a road drop with its warning, undo and redo, arrow nudge, delete two bins (Delete key and button), drag a hydrant in from the palette, move a tree, export, change a style, size, note, pin, duplicate, find, sticker sticking to a wall, the drawing background, picture export, autosave across a reload, import into a fresh page giving the identical state, reset and undo, a wrong file giving a plain message, touch drag and pinch zoom. No page errors and no outside requests.
- **Test layout** (three lamps moved, two bins removed, a hydrant added, a tree moved), exported from the tool, applied to m45.html and built. Read back from the built game: every change is in place. The other 171 pieces of furniture, all signs, blades, trees, park trees, people, riders and stickers are exactly where they were, and the collider count is down by one (two bins out, one hydrant in). `smoke.py 8`: no page errors. `test_lead.py`: all pass. See `shots/22_game_before_after_new_hydrant.jpg`.
- **Applying an empty layout** gives a game whose placements are identical to final44.
- A **synthetic layout** exercising every automatic kind (start, walker, sign and blade moves, adds and removals, style and type changes, park tree size, new street and park trees, stickers between walls, paintings moved and removed) read back correctly. `smoke.py` and `test_lead.py` pass on it.
