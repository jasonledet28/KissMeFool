# Owner (20 Dec, 23:29-23:30): "where did the jumprope mice go" / "when you shrank map we didn't shif characters and the graffitti" /
# the hopscotch under a fence. His chalk drawings were fixed spots on the old, longer blocks; they now move with their blocks
# (bake.json from bake.py). The jump-rope mice set up next to the hopscotch, so they come back with it.
import sys, json, re, os
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
B=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.json')))
m=re.findall(r'  const CK_Q=\[\[.*?\]\];',s); assert len(m)==1,len(m)
s=s.replace(m[0],'  const CK_Q='+json.dumps(B['Q'],separators=(',',':'))+';   /* CHALK SHIFT: moved with the shorter blocks (fix_chalkshift/bake.json) */')
open(dst,'w').write(s);print('chalk moved with the blocks:',dst,len(B['Q']))
