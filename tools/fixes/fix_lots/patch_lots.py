# fix_lots: open lots, a playground, a construction site and a community garden in the avenue fronts (owner, 22 Dec 2026)
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src).read()
if 'fix_lots' in s: open(dst,'w').write(s); sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
CUT=open('/tmp/map/fix_lots/cut.js').read(); FILL=open('/tmp/map/fix_lots/fill.js').read()
rep("  if(L.newRow)rowLotSeed=seed; else if(L.ppw)ppwLotSeed=seed; seed=outerSeed;\n});\n","  if(L.newRow)rowLotSeed=seed; else if(L.ppw)ppwLotSeed=seed; seed=outerSeed;\n});\n"+CUT+"\n")
rep("\ninitOcclusion();\nreset();\nshowTitle();","\n"+FILL+"\ninitOcclusion();\nreset();\nshowTitle();")
open(dst,'w').write(s)
