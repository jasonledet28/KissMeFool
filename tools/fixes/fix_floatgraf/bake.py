# Bake new spots for graffiti pieces and wall paintings whose walls moved (the blocks got shorter). Loads the built game, finds for each
# piece that has no wall behind it the nearest spot along the same line (same facing) where the whole piece has a wall behind it, is
# not on a house front, and does not overlap another painting; writes bake.json. apply_bake.py puts it into the page.
# usage: bake.py PAGE OUT.json
from playwright.sync_api import sync_playwright
import sys, json
page, out = sys.argv[1], sys.argv[2]
JS = r'''
(()=>{
 const T=GRAFFITI_TOWN, ex=new Set([T.mesh,...T.walls,globalThis.GRAFFITI].filter(Boolean)), tg=[];
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.isMesh||ex.has(o))return;for(let p=o;p;p=p.parent)if(p===player||p===shoeRoot)return;
   const g=o.geometry;if(!g||!g.attributes.position)return;const tri=(g.index?g.index.count:g.attributes.position.count)/3;
   if(!o.isInstancedMesh&&tri>6000)return;if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox||g.boundingBox.isEmpty())return;tg.push(o)});
 const rc=new THREE.Raycaster(),O=new THREE.Vector3(),D=new THREE.Vector3();rc.camera=cam;
 const wallAt=(x,y,z,nx,nz)=>{O.set(x+nx*0.6,y,z+nz*0.6);D.set(-nx,0,-nz);rc.set(O,D);rc.near=0;rc.far=1.25;return rc.intersectObjects(tg,false).some(q=>q.distance>0.2&&q.distance<1.15)};
 const nrm=(axis,sign)=>axis===0?[0,sign]:[sign,0], pt=(axis,c,al,y)=>axis===0?[al,y,c]:[c,y,al];
 const LOTS=lots.concat(EDGE_LOTS);
 const onFront=(axis,sign,c,a,w)=>LOTS.some(L=>axis===0?(L.nz===sign&&Math.abs(L.z+L.nz*L.dep/2-c)<0.5&&Math.abs(L.x-a)<L.fw/2+w/2-0.2):(L.nx===sign&&Math.abs(L.x+L.nx*L.dep/2-c)<0.5&&Math.abs(L.z-a)<L.fw/2+w/2-0.2));
 const OLD=[-178.2,-54.1,70], NEW=AVE, dAve=x=>{let k=0,b=1e9;OLD.forEach((v,i)=>{if(Math.abs(x-v)<b){b=Math.abs(x-v);k=i}});return NEW[k]-OLD[k]};
 const Hy=(axis,c,a)=>axis===0?H(a,c):H(c,a);
 const fits=(axis,sign,c,a,w,y0,h,pts)=>{const [nx,nz]=nrm(axis,sign);let ok=0;for(const [u,v] of pts){const [x,yy,z]=pt(axis,c,a+u*w,y0+v*h);if(wallAt(x,yy,z,nx,nz))ok++;else if(pts.length-ok>(pts.length>5?2:1))return false}return true};
 const QP=[[0,0],[-0.4,-0.4],[0.4,-0.4],[0.4,0.4],[-0.4,0.4]], WP=[];for(const u of [-0.4,0,0.4])for(const v of [0.2,0.5,0.8])WP.push([u,v]);
 const search=(axis,sign,c,a,w,y0,h,pts,busy)=>{
   if(fits(axis,sign,c,a,w,y0,h,pts))return {c,a,dy:0,moved:0};
   const x=axis===0?a:c, s=dAve(x), tries=[];for(let d=-45;d<=45;d+=0.25)tries.push(d);tries.sort((p,q)=>Math.abs(p-s)-Math.abs(q-s));
   const [nx,nz]=nrm(axis,sign);
   for(const d of tries){const c2=axis===1?c+d:c, a2=axis===0?a+d:a, dy=Hy(axis,c2,a2)-Hy(axis,c,a);
     const [px,py,pz]=pt(axis,c2,a2,y0+dy+0.5*h);if(!wallAt(px,py,pz,nx,nz))continue;
     if(onFront(axis,sign,c2,a2,w))continue;if(busy(axis,sign,c2,a2,w))continue;
     if(fits(axis,sign,c2,a2,w,y0+dy,h,pts))return {c:c2,a:a2,dy,moved:d}}
   return null};
 const placedW=[], busyW=(axis,sign,c,a,w)=>placedW.some(p=>p[0]===axis&&p[1]===sign&&Math.abs(p[2]-c)<0.3&&Math.abs(p[3]-a)<(p[4]+w)/2+0.5);
 const W=[],repW=[];
 T.paintings.forEach((p,k)=>{const [axis,sign,c,a,w,h,yl,yr]=p,r=search(axis,sign,c,a,w,(yl+yr)/2,h,WP,busyW);
   if(!r){repW.push({k,dropped:true});return}const q=p.slice();q[2]=+r.c.toFixed(4);q[3]=+r.a.toFixed(4);q[6]=+(yl+r.dy).toFixed(4);q[7]=+(yr+r.dy).toFixed(4);W.push(q);placedW.push(q);repW.push({k,moved:r.moved})});
 const placedQ=[], busyQ=(axis,sign,c,a,w)=>placedQ.some(p=>p[1]===axis&&p[2]===sign&&Math.abs(p[3]-c)<0.3&&Math.abs(p[4]-a)<(p[6]+w)/2);
 const Q=[];let qm=0,qd=0,qk=0;
 T.quads.forEach(q=>{const [pi,axis,sign,c,a,y,w,h]=q,r=search(axis,sign,c,a,w,y,h,QP,(ax,sg,c2,a2,w2)=>busyQ(ax,sg,c2,a2,w2)||busyW(ax,sg,c2,a2,w2));
   if(!r){qd++;return}if(r.moved)qm++;else qk++;const n=q.slice();n[3]=+r.c.toFixed(4);n[4]=+r.a.toFixed(4);n[5]=+(y+r.dy).toFixed(4);Q.push(n);placedQ.push(n)});
 return {Q,W,report:{paintings:repW,pieces:{kept:qk,moved:qm,dropped:qd}}};
})()'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600})
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.add_init_script("window.__noFloatCheck=true")
    pg.goto('file://'+page); pg.wait_for_timeout(800)
    r=pg.evaluate(JS)
    json.dump(r,open(out,'w'))
    print(json.dumps(r['report']))
    b.close()
