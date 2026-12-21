import sys
s=open(sys.argv[1]).read()
a="scene.add(Object.assign(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(x=>new THREE.Vector3(x,waterY(x)+0.035,beachW(x)-0.35))),new THREE.LineBasicMaterial({color:0x1a1a1a})),{userData:{seeFlat:true}}));"
if s.count(a)==1: s=s.replace(a,"/* shoreline ink removed (fix_noshoreline) */")
else: assert 'fix_noshoreline' in s
open(sys.argv[2],'w').write(s)
