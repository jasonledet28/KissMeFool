# Owner: "characters need to be 20% bigger in game". The walking townspeople and the cemetery mice are drawn 1.2x
# (their rigs and their fallback drawings). Riders stay matched to their bikes, scooters and skateboards, birds and the
# player's shoes are unchanged. Collisions, paths and speeds are unchanged.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="baseS:baseS||1,px:null"
assert s.count(a)==1; s=s.replace(a,"baseS:(baseS||1)*CHAR_SCALE,px:null")
b="  const bs=p.baseS||1;   // the sprite's own scale: 1 for people, CEM_MOUSE_SCALE for the mice"
assert s.count(b)==1; s=s.replace(b,"  const bs=(p.baseS||1)*CHAR_SCALE;   // the sprite's own scale: 1 for people, CEM_MOUSE_SCALE for the mice; CHAR_SCALE for both")
c="function rigAttach(m,i,baseS){"
assert s.count(c)==1; s=s.replace(c,"const CHAR_SCALE=1.2;   // owner: characters 20% bigger in game (townspeople and mice)\n"+c)
open(dst,'w').write(s); print('characters 1.2x:',dst)
