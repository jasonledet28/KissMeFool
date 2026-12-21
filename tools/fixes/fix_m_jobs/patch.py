# Missions: JOBS (wanted posters on lamp posts start them: deliveries, parking meters, crossing guard, pigeons, Airbnb, dog walking)
# and ART (graffiti on the board fences with his sticker pieces, group shows at the gallery, a sketchbook traded for a spray can).
# Inserts at /*MISSION_SLOT*/ (kept). The sticker-sheet rects are read from the page's own graffiti block at build time.
import sys,os,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'jobs.js')).read()
m=re.search(r"const GT_AW=(\d+), GT_AH=(\d+), GT_R=(\[\[.*?\]\]);",s)
assert m, 'graffiti rects not found'
js=js.replace('__GT_R__',m.group(3)).replace('__GT_AW__',m.group(1)).replace('__GT_AH__',m.group(2))
a='/*MISSION_SLOT*/'
assert s.count(a)==1
s=s.replace(a,js+'\n'+a)
open(dst,'w').write(s);print('jobs+art missions in:',dst)
