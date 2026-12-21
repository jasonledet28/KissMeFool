import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
if 'fix_phase2' in s: open(dst,'w').write(s); sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
old=open('/tmp/map/fix_phase2/old_treehouse.js').read();new=open('/tmp/map/fix_phase2/new_treehouse.js').read()
rep(old,new)
# the lime-green checkered socks
rep("checks:['#1a1a1a','#f29cc0']};","checks:['#1a1a1a','#f29cc0'],limechecks:['#a6d83a','#f5efe0']};")
rep("checks:'Pink checks'};","checks:'Pink checks',limechecks:'Lime-green checks'};")
rep("    if(k==='checks'){g.fillStyle=c[1];","    if(k==='checks'||k==='limechecks'){g.fillStyle=c[1];")
JS=open('/tmp/map/fix_phase2/phase2.js').read()
rep("\ninitOcclusion();\nreset();\nshowTitle();","\n"+JS+"\ninitOcclusion();\nreset();\nshowTitle();")
open(dst,'w').write(s)
