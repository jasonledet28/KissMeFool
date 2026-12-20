#!/bin/sh
# patch m31 and build the page
cd "$(dirname "$0")"
python3 patch_riders.py /tmp/map/publish/next/m36.html m36_riders.html "$@" && python3 /tmp/map/agent_chars/chars/build_chars.py m31_riders.html out /tmp/map/build_data_chars | tail -1
