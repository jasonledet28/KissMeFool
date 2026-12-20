# Graffiti round 2
Full-size murals re-flattened (1400 px wide, same frame as round 1, so walls and sizes are unchanged), paintings 6 and 7 added, scatter unchanged.
Apply to a template WITHOUT the old town patch:  python3 patch_graffiti_town.py m39.html OUT [--swap-first]
(--swap-first also swaps painting 1's embedded texture; or copy graffiti.webp over /tmp/map/fix_graffiti/graffiti.webp and re-run that patch.)
flatten.py (register + key) -> finish.py (trim, WebP) -> gen_walls.py PAGE 20 73 -> patch. Sheet: shots/seven_walls.jpg. Built: out/park_index.html.
Painting 6: 7th Ave corner building, wall facing Montgomery Pl (x -170.2..-159.6, z 4.9). Painting 7: 8th Ave flats facing 3rd St (x -72.75..-62.05, z 135.35).
