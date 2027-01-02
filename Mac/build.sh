#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
# The studio workspace links its source paths to this checkout. Keep one
# app, update signal and local reviews there even when building from Git.
if [[ -L ../Mac && ../Mac -ef Mac && ../Animation-Lab.html -ef Animation-Lab.html && "../Character Parts.html" -ef "Character Parts.html" ]]; then
 cd ..
fi
app="Scribble Animator.app"
res="$app/Contents/Resources"
mkdir -p "$res" "$app/Contents/MacOS"
mkdir -p "$res/Mac"
node Mac/ink-library.cjs
node Mac/check-cast.cjs
node Mac/check-accessory-layers.cjs
node Mac/check-cast-motion.cjs
node Mac/check-rig-review.cjs
node Mac/check-rig-feedback.cjs
node Mac/check-character-preview.cjs
node Mac/check-classic-motion.cjs
node Mac/check-ufo-motion.cjs
node Mac/check-court-motion.cjs
node Mac/check-neighbor-motion.cjs
node --check Mac/character-creator.js
node --check Mac/creator-model.js
node --check Mac/human-fittings.js
node Mac/check-human-fittings.cjs
node Mac/check-human-motion.cjs
node Mac/check-neighborhood-install.cjs
cp Mac/neighborhood-kids.js "$res/Mac/"
mkdir -p "$res/Mac/Kids-09"
cp Mac/Kids-09/*.png "$res/Mac/Kids-09/"
cp Mac/character-creator.{css,js} Mac/creator-model.js Mac/human-fittings.js "$res/Mac/"
node Mac/check-library-fit.cjs
node Mac/check-parts-save.cjs
node Mac/check-placement.cjs
cp Mac/street-art.js Mac/deck-prints.js Mac/ink3d.js Mac/rider-previews.js Mac/residents.js Mac/ink-library.js Mac/part-vectors.js Mac/part-art.js Mac/study-art.js "$res/Mac/"
clang -fobjc-arc -O2 -mmacosx-version-min=13.0 -framework Cocoa -framework WebKit -framework AVFoundation Mac/Studio.m -o "$app/Contents/MacOS/ScribbleAnimator"
sed 's@src="Mac/Game/three.min.js"@src="three.min.js"@g' Animation-Lab.html > "$res/Animation-Lab.html"
cp "Character Parts.html" Mac/bridge.js Mac/Animator.icns "$res/"
cp Mac/Info.plist "$app/Contents/"
for item in 'Approved turnaround.png' 'Mountain contact study.png';do
 cp "Mac/References/$item" "$res/"
done
rm -f "$res/Layout.html"
mkdir -p "$res/Shared-Art/Hands" "$res/Shared-Art/Shoes"
for group in Hands Shoes Fences; do mkdir -p "$res/Shared-Art/$group"; cp Mac/Shared-Art/"$group"/*.svg "$res/Shared-Art/$group/"; done
cp Mac/Game/three.min.js Mac/editor.css Mac/Shared-Art/laces-logo.png Mac/navigation.js "$res/"
cp Mac/Cast-Ruler.html "$res/"
mkdir -p "$res/Cast-Ruler"
cp Mac/Cast-Ruler/*.png "$res/Cast-Ruler/"
python3 Mac/package.py "$res"
node Mac/check-shoe-camera.cjs "$res/Park.html"
node Mac/check-borrowed-shoes.cjs "$res"
node Mac/check-basketball.cjs "$res/Park.html"
node Mac/check-jo-return.cjs "$res/Park.html"
node Mac/check-shop-hats.cjs "$res/Accessories-Shop.html"
node Mac/check-shop-laces.cjs "$res/Accessories-Shop.html"
node Mac/check-shop-shoes.cjs "$res/Accessories-Shop.html"
node Mac/check-shoe-store.cjs "$res/Park.html"
node Mac/check-soda-door.cjs "$res/Park.html"
node Mac/check-venue-door.cjs "$res/Park.html"
node Mac/check-room-doors.cjs "$res/Park.html"
node Mac/check-antiques.cjs "$res/Park.html"
node Mac/check-sock-hole.cjs "$res/Park.html"
node Mac/check-gnarly-skates.cjs "$res/Park.html"
node Mac/check-shop-skateboards.cjs "$res/Accessories-Shop.html"
node Mac/check-balance.cjs "$res/Park.html"
node Mac/check-ride-charge.cjs "$res/Park.html"
node Mac/check-arcade.cjs "$res/Park.html"
node Mac/check-cabinet-games.cjs "$res/Park.html"
node Mac/check-cabinet-rounds.cjs "$res/Park.html"
node Mac/check-park-games.cjs "$res/Park.html"
node Mac/check-school-games.cjs "$res/Park.html"
node Mac/check-color-palette.cjs "$res"
node Mac/check-bodega.cjs
node Mac/check-game-tools.cjs "$res/runtime.js"
node Mac/check-district-camera.cjs "$res/runtime.js"
node Mac/check-ink-uploads.cjs "$res/runtime.js"
node Mac/check-montgomery.cjs "$res/runtime.js"
node Mac/check-storefront-distance.cjs "$res/runtime.js"
node Mac/check-carroll.cjs "$res/runtime.js"
node Mac/check-carroll-venues.cjs "$res/runtime.js"
node Mac/check-tree-distance.cjs "$res/Park.html"
node Mac/check-west-pier.cjs "$res/Park.html"
node Mac/check-park-dogs.cjs "$res/Park.html"
node Mac/check-mission-ideas.cjs "$res"
node Mac/bake-collectibles.cjs --check
node Mac/check-collection.cjs "$res"
node Mac/check-asset-rounds.cjs "$res"
node Mac/check-asset-review-ui.cjs "$res"
node Mac/check-asset-categories.cjs "$res"
node Mac/check-agents.cjs "$res"
node Mac/check-studio-home.cjs
node Mac/check-cast-feedback.cjs
node Mac/check-character-development.cjs "$res"
node Mac/check-playtest-window.cjs "$res/editor.js"
node Mac/check-game-start.cjs
node Mac/check-ghost-mouse-float.cjs "$res/runtime.js"
node Mac/check-live-motion.cjs "$res"
node Mac/check-mountain-clouds.cjs "$res/runtime.js"
ditto Mac/Original-Likes "$res/Original-Likes"
codesign --force --sign - "$app"
codesign --verify --deep --strict "$app"
ditto -c -k --keepParent "$app" Scribble-Animator.zip
# Publish only after the signed app and its archive are complete.
uuidgen > .lab-build.tmp
mv .lab-build.tmp .lab-build
