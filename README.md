# Laces · Scribble Animator

Build from this directory on a Mac with Xcode Command Line Tools, Python 3 and Node 20.

```sh
bash Mac/build.sh
if [ -L ../Mac ] && [ ../Mac -ef Mac ]; then open "../Scribble Animator.app"; else open "Scribble Animator.app"; fi
```

The build generates the editable layers, checks hands and feet, and signs the app. Run `node Mac/check-cast.cjs` to repeat the cast checks after building.

- Edit the shared poses, palm, grip and sneaker paths in Animation-Lab.html. Mac/shared-footwear.js draws those sneakers on the story cast. Keep named costume exceptions separate.
- Character Parts.html and Mac/ink-library.cjs manage editable layers. The migration archive resolves older custom artwork by key and stays outside the stock picker.
- Mac/Game, Mac/References and the source modules under Mac supply the game and native tools. Player-Shoes contains the current editable high-tops.
- The original production art in characters, environment and reference_sheets is retained for reference. Older browser tools and builds are available in Git at 877b679. The original docs describe that browser build.

## Character defaults

Mice use the small solid hands and feet. People and quirky characters each have their own defaults and currently share the approved palm, grip and high-top contours. Set the family in Animation-Lab.html. Keep exceptions local to the affected part and explain the reason, such as Sal’s black work shoes, the Rat King’s stage sneakers or the pigeon’s wings. Preserve player-created layers.

The active shoe artwork lives in Player-Shoes. Git revision 81dc692 retains the previous shoe exports, first-pass mouse kits, sharing studies, work images and historical test screenshots referenced by the older notes under characters.

### Required placement behavior

Resize all sets the project default for all future placements of the matching model and resizes all existing matches in one undoable operation. Single edits stay local and duplicates keep the source size. This rule covers every new placeable type and every palette or shortcut. Use the shared sizing helpers in Mac/blocks.js and keep both editors in sync. Run `node Mac/check-placement.cjs` to verify the palette, including save and reload. The Mac build runs this check automatically.
