#!/bin/sh
set -e
cd /tmp/map/agent_rig_more
python3 patch_rig_more.py /tmp/map/publish/next/m23.html m23_rig_more.html | cut -c1-80
python3 /tmp/map/agent_chars/chars/build_chars.py m23_rig_more.html out /tmp/map/build_data_chars
