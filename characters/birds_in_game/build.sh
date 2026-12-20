#!/bin/sh
# rigs + atlas, patch m25, build the page
set -e
cd "$(dirname "$0")"
python3 -I tools/build_birds.py /tmp/map/publish/next/m25.html
python3 patch_birds.py /tmp/map/publish/next/m25.html m25_birds.html
python3 /tmp/map/agent_chars/chars/build_chars.py "$PWD/m25_birds.html" "$PWD/out" /tmp/map/build_data_chars
