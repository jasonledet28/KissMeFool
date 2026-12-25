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
cp Mac/residents.js Mac/ink-library.js Mac/study-art.js "$res/Mac/"
clang -fobjc-arc -O2 -mmacosx-version-min=13.0 -framework Cocoa -framework WebKit Mac/Studio.m -o "$app/Contents/MacOS/ScribbleAnimator"
cp Animation-Lab.html "Character Parts.html" Mac/bridge.js Mac/Animator.icns "$res/"
cp Mac/Info.plist "$app/Contents/"
for item in 'Approved turnaround.png' 'Mountain contact study.png';do
 cp "Mac/References/$item" "$res/"
done
rm -f "$res/Layout.html"
cp Mac/Game/three.min.js Mac/editor.css Mac/navigation.js "$res/"
python3 Mac/package.py "$res"
codesign --force --sign - "$app"
codesign --verify --deep --strict "$app"
ditto -c -k --keepParent "$app" Scribble-Animator.zip
# Publish only after the signed app and its archive are complete.
uuidgen > .lab-build.tmp
mv .lab-build.tmp .lab-build
