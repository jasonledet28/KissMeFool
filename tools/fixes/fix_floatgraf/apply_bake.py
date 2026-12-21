# Puts the baked graffiti spots (bake.json, from bake.py) into the page: the sticker pieces and wall paintings follow their walls to
# where the shorter blocks put them. Run before patch_floatgraf.py (the load-time check stays on as a safety net).
import sys, json, re, os
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
B=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.json')))
for name,arr in [('GT_Q',B['Q']),('GT_W',B['W'])]:
    pat=re.compile(r'  const %s=\[.*?\];\n'%name)
    m=pat.findall(s); assert len(m)==1,(name,len(m))
    s=s.replace(m[0],'  const %s=%s;   /* FLOATING GRAFFITI: baked to the walls of the shorter blocks (fix_floatgraf/bake.json) */\n'%(name,json.dumps(arr,separators=(',',':'))))
open(dst,'w').write(s);print('graffiti spots baked:',dst,len(B['Q']),'pieces',len(B['W']),'paintings')
