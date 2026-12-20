#!/bin/sh
# all tests on the built page; logs in test_results/
cd "$(dirname "$0")"; P=$PWD/out/park_index.html; R=test_results
python3 /tmp/map/smoke.py $P > $R/smoke.log 2>&1
python3 /tmp/map/test_lead.py $P > $R/test_lead.log 2>&1
python3 /tmp/map/agent_rig_more/check_more.py $P > $R/check_more.log 2>&1
python3 /tmp/map/agent_kit/check_kit.py $P > $R/check_kit.log 2>&1
python3 /tmp/map/check_quality_fixes.py $P > $R/check_quality_fixes.log 2>&1
[ -n "$TI" ] && python3 $TI $P > $R/test_interactions.log 2>&1
echo done
