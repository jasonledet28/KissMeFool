# Audit: every facade type, before (m32) and after

Photos: shots/before_after_streets.jpg (22 street views) and shots/before_after_smear.jpg (12 ground-level close-ups).

| Type | Lots | Before (m32) | From his drawings? | After |
|---|---|---|---|---|
| Rowhouse (side streets, PPW east lots) | 398 | Composed per pixel from parts of the brownstone sheet: a crown from one tile, windows from another, a door from a third, wall recoloured red or cream. Four parts held pixels that were not his (filled in by software). | Partly. Seams, cut fire escapes and bays, the green smear. | One whole building from the brownstone sheet per lot, uncut and not recoloured. |
| Shop (7th Ave east side) | 40 | Brick box, blue glass box, dark door box, coloured awning bar, blank sign band, ink-line windows. | No. Old procedural art. | A whole shop from the town sheet (9 kinds), with the upper floors and crown of a sheet brownstone behind it. |
| Flat (8th Ave both sides, part of PPW west) | 88 | Cream box, ink-line windows, 3D iron fire escape, box stoop and door. | No. | A sheet brownstone, its own top floor repeated to reach four or five storeys. |
| Elevator building (PPW west) | 27 | Cream box, ink-line windows, door box, 3D box water tower on a third. | No. | The town sheet's fire-escape flat or its water-tower apartment, own middle floor repeated to reach the height. |
| Side and rear walls, roofs, rear extensions, plinths | all | Plain tinted boxes. | Plain by design. | Unchanged (kept plain for the wall paintings). |
| School P.S. 112 | 1 | Brick boxes, glass boxes. | No. | Unchanged. Gap 1. |
| Church (8th Ave and Garfield) | 1 | White box, ink-line windows, dome. | No. | Unchanged. Gap 2. |

## The green smear

**Cause.** Not a seam or a mip bleed. The old cutter (/tmp/map/brownstone/cut_parts_v2.py) removed the pot plants, the service hatch and the ivy from four parts with `cv2.inpaint`, which invents pixels. The patch left of the stoop (`t01_fill_l`) kept a green ghost of the plant it erased. The composer then pasted these patches on the fronts.

**How every case was found** (tools/scan.py, logs/scan.log):
1. Each of the 34 parts in the old atlas was compared with a plain resample of the sheet. Four differ: `t01_fill_l` (60% of its pixels not the sheet's), `t01_fill_s` (35%), `t02_fill_r` (35%), `t05_upper` (19%, the grey smudge where ivy was erased). The other 30 match the sheet.
2. Every rowhouse in the base game was checked for which parts it shows: 336 of 398 fronts showed at least one whole filled-in patch (196 the green one on the left, 203 the one on the right of the stoop, 173 the far-right one), and 53 showed the ivy smudge. The same pass found two more faults of the part system: 60 fronts with the bay window cut by the door, 77 with the fire escape cut.

**Fix.** The part system is gone. No front is assembled from pieces of different buildings any more, and the cutter (tools/cut_tiles.py) has no fill step at all: it only makes the paper transparent. In the new atlas the alpha is identical to the plain cut and the colours differ only by WebP compression (mean 1.9 of 255).

**Proof.** shots/before_after_smear.jpg: twelve fixed spots, spread evenly through the 196 fronts that showed the green patch, camera 2.6 units from the front, 0.75 above the ground, left of the stoop. Before: the smear in all twelve. After: his plant and wall, sharp.

Atlas edges: each tile has an 8 px gutter whose colour is pushed out from the tile's own edge, the texture is clamped, and slices are inset half a texel, so no neighbour can bleed in.

## Gaps: where his examples do not cover the building

1. **School.** His P.S. 112 drawing is two storeys and about as wide as it is tall. The game's school is 31 units long. It cannot cover the walls without stretching. Left as it was.
2. **Church.** His church is a small gabled chapel with a cross. The game's building is a large domed block (Congregation Beth Elohim). Left as it was.
3. **Tall buildings.** No drawing is taller than three storeys. Flats and elevator buildings repeat one drawn floor of the same drawing. This is derived, not drawn by him.
4. **Shops with flats above.** His shops are one or two storeys; the 7th Avenue lots are four. The shop is whole and unchanged; the floors behind it come from a brownstone drawing. Derived.
5. **Fire-escape flat.** Where the repeated floor joins, the ladder steps sideways by about 8 px. It reads as a zigzag fire escape, but it is a visible join close up.
6. **Not placed anywhere:** FDNY, subway entrance, factory, and the town sheet's two brownstones.
7. **Sloped streets.** As before, a card stands level at the height of the ground under the lot's centre; the plinth box fills below it at the low end.
