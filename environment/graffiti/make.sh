#!/bin/bash
# placements_raw + paintings -> placements.json -> patched template -> built page
set -e
cd /tmp/map/agent_graffiti
python3 - <<'PY'
import json
raw=json.load(open('work/placements_raw.json')); pa=json.load(open('work/paintings.json'))
json.dump(dict(seed=raw['seed'],scatter=raw['scatter'],paintings=pa),open('placements.json','w'),indent=1)
PY
TPL=/tmp/map/publish/next/m37.html
if [ ! -f $TPL ]; then TPL=/tmp/map/agent_graffiti/work/m32_buildings.html; (cd /tmp/map/agent_art_buildings && python3 patch_art_buildings.py /tmp/map/publish/next/m32.html $TPL); fi
echo template $TPL
python3 patch_graffiti_town.py $TPL /tmp/map/agent_graffiti/work/tpl_graffiti_walls.html --paintings-only
python3 patch_graffiti_town.py $TPL /tmp/map/agent_graffiti/work/tpl_graffiti.html
python3 /tmp/map/agent_chars/chars/build_chars.py /tmp/map/agent_graffiti/work/tpl_graffiti_walls.html /tmp/map/agent_graffiti/out_paintings /tmp/map/build_data_chars
python3 /tmp/map/agent_chars/chars/build_chars.py /tmp/map/agent_graffiti/work/tpl_graffiti.html /tmp/map/agent_graffiti/out /tmp/map/build_data_chars
