# Owner (20 Dec, 22:57): "lines in sidewalk more subtle more transparent. the sidewalk and road line can stay dark"
# The expansion joints across the sidewalk flags go into their own line set, drawn in the same ink but mostly see-through;
# the sidewalk's edge lines (curb against road, sidewalk against lot) stay in the dark ink.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("const swPos=[], swUV=[], swIdx=[], swLines=[];","const swPos=[], swUV=[], swIdx=[], swLines=[], swJoints=[];")
rep("    swLines.push(ax,H(ax,az)+SWALK_LIFT+0.006,az, bx,H(bx,bz)+SWALK_LIFT+0.006,bz);\n  }\n};",
    "    swLines.push(ax,H(ax,az)+SWALK_LIFT+0.006,az, bx,H(bx,bz)+SWALK_LIFT+0.006,bz);\n  }\n};\n"
    "/* SIDEWALK JOINTS (fix_swjoints): the lines across the flags go in their own, faint set */\n"
    "const swJoint=(x1,z1,x2,z2)=>{const n0=swLines.length;swLine(x1,z1,x2,z2);for(const v of swLines.splice(n0))swJoints.push(v)};")
rep("  if(noJoints){}else if(x1-x0>z1-z0){for(let x=Math.ceil(x0/1.07)*1.07;x<x1;x+=1.07)swLine(x,z0,x,z1)}\n  else{for(let z=Math.ceil(z0/1.07)*1.07;z<z1;z+=1.07)swLine(x0,z,x1,z)}",
    "  if(noJoints){}else if(x1-x0>z1-z0){for(let x=Math.ceil(x0/1.07)*1.07;x<x1;x+=1.07)swJoint(x,z0,x,z1)}\n  else{for(let z=Math.ceil(z0/1.07)*1.07;z<z1;z+=1.07)swJoint(x0,z,x1,z)}")
rep("scene.add(new THREE.LineSegments(swLineGeo,inkMat));",
    "scene.add(new THREE.LineSegments(swLineGeo,inkMat));\n"
    "{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(swJoints,3));"
    "scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x1a1a1a,transparent:true,opacity:0.2,depthWrite:false})))}   /* SIDEWALK JOINTS: faint */")
open(dst,'w').write(s);print('sidewalk joints faint:',dst)
