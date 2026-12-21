# Owner (20 Dec, 22:54): "let's make the long dirction of blocks a little shorter.... like 4 buildings removed shorter"
# The long side of every block runs between the avenues. The avenue spacing loses four rowhouse frontages (4 x 4.3 units = 17.2 units,
# about 24 m); streets, roads, sidewalks and buildings keep their size. Prospect Park West stays at x 70, so the park doesn't move;
# 8th Ave and 7th Ave move east and every block between them is 4 houses shorter.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="const AVE_SP=146*BLK, STREET_SP=55*BLK;"
assert s.count(a)==1
s=s.replace(a,"const AVE_SP=146*BLK-4*4.3, STREET_SP=55*BLK;   /* owner: blocks 4 buildings shorter along the long side */")
open(dst,'w').write(s);print('blocks shorter:',dst)
