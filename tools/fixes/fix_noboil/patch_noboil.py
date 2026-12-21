# Owner (20 Dec, 23:13): "can we remove the wavy effect. why is it in the game in first place"
# The whole picture was nudged by a moving noise field nine times a second ("line boil": a cartoon trick that makes a still drawing
# look hand-redrawn each frame). It made straight lines (sidewalk joints, edges) look wavy. Taken out: the picture is sampled straight.
# The pen swell (slightly heavier ink lines), pen pressure and paper tooth stay.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="vec2 uv=vUv+n*px*2.5;"
assert s.count(a)==1
s=s.replace(a,"vec2 uv=vUv;   /* NO BOIL (owner 20 Dec): the line boil is off */")
open(dst,'w').write(s);print('no boil:',dst)
