#!/bin/sh
# rebuild the template chain m24 -> m29 and the page. usage: chain.sh OUTDIR
set -e
N=/tmp/map/publish/next
python3 /tmp/map/fix_blocklen/patch_blocklen.py $N/m24.html $N/m24s.html >/dev/null
(cd /tmp/map/agent_rig_more && python3 -I tools/build_more.py >/dev/null 2>&1 || true; python3 patch_rig_more.py $N/m24s.html $N/m25.html >/dev/null)
(cd /tmp/map/agent_birds_game && python3 patch_birds.py $N/m25.html $N/m26.html >/dev/null)
python3 /tmp/map/fix_ppf/patch_ppf.py $N/m26.html $N/m27.html >/dev/null
(cd /tmp/map/agent_bird_behave && python3 patch_behave.py $N/m27.html $N/m28.html >/dev/null)
(cd /tmp/map/fix_lights && python3 patch_lights.py $N/m28.html $N/m29.html >/dev/null)
python3 /tmp/map/fix_misc/patch_misc.py $N/m29.html $N/m30.html >/dev/null
python3 /tmp/map/fix_graffiti/patch_graffiti.py $N/m30.html $N/m31.html >/dev/null
python3 /tmp/map/fix_bubble/patch_bubble.py $N/m31.html $N/m32.html >/dev/null
python3 /tmp/map/fix_bubble/patch_bubble2.py $N/m32.html $N/m33.html >/dev/null
python3 /tmp/map/fix_lanes/patch_lanes.py $N/m33.html $N/m34.html >/dev/null
python3 /tmp/map/fix_idle/patch_idle.py $N/m34.html $N/m35.html >/dev/null
python3 /tmp/map/fix_type/patch_type.py $N/m35.html $N/m36.html >/dev/null
(cd /tmp/map/agent_art_buildings && python3 patch_art_buildings.py $N/m36.html $N/m37.html >/dev/null)
python3 /tmp/map/agent_art_env/patch_art_env.py $N/m37.html $N/m38.html >/dev/null
python3 /tmp/map/fix_lampsize/patch_lampsize.py $N/m38.html $N/m39.html >/dev/null
(cd /tmp/map/agent_graffiti/round3 && python3 patch_graffiti_town.py $N/m39.html $N/m40.html --swap-first >/dev/null)
(cd /tmp/map/agent_art_buildings/round2 && python3 patch_buildings_round2.py $N/m40.html $N/m41.html >/dev/null)
python3 /tmp/map/fix_ui/patch_ui.py $N/m41.html $N/m42.html >/dev/null
python3 /tmp/map/fix_scout/patch_scout.py $N/m42.html $N/m43.html >/dev/null
(cd /tmp/map/agent_riders && python3 patch_riders.py $N/m43.html $N/m44.html >/dev/null)
python3 /tmp/map/fix_street/patch_street.py $N/m44.html $N/m45.html >/dev/null
(cd /tmp/map/agent_art_buildings/round3 && python3 patch_buildings_round3.py $N/m45.html $N/m46.html >/dev/null)
python3 /tmp/map/fix_oneleg/patch_oneleg.py $N/m46.html $N/m47.html >/dev/null
(cd /tmp/map/agent_graffiti/round4 && python3 patch_chalk.py $N/m47.html $N/m48.html >/dev/null)
python3 /tmp/map/fix_cem/patch_cem.py $N/m48.html $N/m49.html >/dev/null
python3 /tmp/map/rigtool/rig_apply.py $N/m49.html $N/m50.html /tmp/map/rigtool/parts /tmp/map/rigtool/edits.json
python3 /tmp/map/fix_cross/patch_cross.py $N/m50.html $N/m51.html >/dev/null
python3 /tmp/map/fix_player/patch_player.py $N/m51.html $N/m52.html >/dev/null
python3 /tmp/map/fix_edge/patch_edge.py $N/m52.html $N/m53.html >/dev/null
python3 /tmp/map/fix_scale/patch_scale.py $N/m53.html $N/m54.html >/dev/null
python3 /tmp/map/fix_flock/patch_flock.py $N/m54.html $N/m55.html >/dev/null
python3 /tmp/map/fix_seethru/patch_seethru.py $N/m55.html $N/m56.html >/dev/null
python3 /tmp/map/fix_jump/patch_jump.py $N/m56.html $N/m57.html >/dev/null
python3 /tmp/map/fix_talk/patch_talk.py $N/m57.html $N/m58.html >/dev/null
python3 /tmp/map/fix_hop/patch_hop.py $N/m58.html $N/m59.html >/dev/null
python3 /tmp/map/fix_rope/patch_rope.py $N/m59.html $N/m60.html >/dev/null
python3 /tmp/map/fix_treehouse/patch_treehouse.py $N/m60.html $N/m61.html >/dev/null
python3 /tmp/map/fix_riderback/patch_riderback.py $N/m61.html $N/m62.html >/dev/null
python3 /tmp/map/fix_interior/patch_interior.py $N/m62.html $N/m63.html >/dev/null
python3 /tmp/map/fix_pier/patch_pier.py $N/m63.html $N/m64.html >/dev/null
python3 /tmp/map/fix_stoop3d/patch_stoop3d.py $N/m64.html $N/m65.html >/dev/null
python3 /tmp/map/fix_furn3d/patch_furn3d.py $N/m65.html $N/m66.html >/dev/null
python3 /tmp/map/fix_fence3d/patch_fence3d.py $N/m66.html $N/m67.html >/dev/null
python3 /tmp/map/fix_mapmarks/patch_mapmarks.py $N/m67.html $N/m68.html >/dev/null
python3 /tmp/map/fix_chalkmore/patch_chalkmore.py $N/m68.html $N/m69.html >/dev/null
python3 /tmp/map/fix_ropestop/patch_ropestop.py $N/m69.html $N/m70.html >/dev/null
python3 /tmp/map/fix_chalkmarks/patch_chalkmarks.py $N/m70.html $N/m71.html >/dev/null
python3 /tmp/map/fix_missions/patch_missions.py $N/m71.html $N/m72.html >/dev/null
#MISSIONS_BELOW
python3 /tmp/map/fix_m_find/patch.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_m_custom/patch.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_m_jobs/patch.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_m_phys/patch.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_m_clean/patch.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_grass/patch_grass.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_parkfields/patch_parkfields.py $N/m72.html $N/m72.html
python3 /tmp/map/fix_ballchalk/patch_ballchalk.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_water/patch_water.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_swjoints/patch_swjoints.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_edgegrass/patch_edgegrass.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_boardwalk/patch_boardwalk.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_westwater/patch_westwater.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_noboil/patch_noboil.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_nogrey/patch_nogrey.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_floatgraf/apply_bake.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_floatgraf/patch_floatgraf.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_chalkshift/apply.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_talkwalk/patch_talkwalk.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_cloud3d/patch_cloud3d.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_poles3d/patch_poles3d.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_furnrock/patch_furnrock.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_noshoreline/patch_noshoreline.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_intro/patch_intro.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_lookwalk/patch_lookwalk.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_lots/patch_lots.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/fix_phase2/patch_phase2.py $N/m72.html $N/m72.html >/dev/null
python3 /tmp/map/agent_chars/chars/build_chars.py $N/m72.html "$1" /tmp/map/build_data_chars | tail -1
python3 /tmp/map/fix_news/patch_news.py "$1/park_index.html" >/dev/null
python3 /tmp/map/fix_font/patch_font.py "$1/park_index.html"
