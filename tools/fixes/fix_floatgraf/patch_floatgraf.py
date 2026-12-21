# Owner (20 Dec, 23:20, a boombox piece hanging in the air over 7th Ave): "chekc the world for floating graffiti left over from before
# changes were made". The sticker pieces and wall paintings are fixed positions probed against the town as it was; when the blocks got
# shorter, some walls moved out from under them. Now, once the town is built, every piece is checked against the walls actually there:
# short rays from in front of the piece back toward its wall, at its centre and near its corners. A piece with no wall right behind it
# is taken out (its quad collapsed; a painting hidden), and taken off the photo mission's list. The same check covers any later change.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("  globalThis.GRAFFITI_TOWN={mesh,walls,quads:GT_Q,paintings:GT_W};",
r'''  globalThis.GRAFFITI_TOWN={mesh,walls,quads:GT_Q,paintings:GT_W};
  /* FLOATING GRAFFITI (fix_floatgraf): after the town is built, take out any piece with no wall behind it */
  globalThis.graffitiFloatCheck=()=>{
    const T=GRAFFITI_TOWN, t0=performance.now(), ex=new Set([T.mesh,...T.walls,globalThis.GRAFFITI].filter(Boolean)), tg=[];
    scene.updateMatrixWorld(true);
    scene.traverse(o=>{if(!o.isMesh||ex.has(o))return;for(let p=o;p;p=p.parent)if(p===player||p===shoeRoot||p.userData.isPerson)return;
      const g=o.geometry;if(!g||!g.attributes.position)return;const tri=(g.index?g.index.count:g.attributes.position.count)/3;
      if(!o.isInstancedMesh&&tri>6000)return;   /* the ground and other big merged sheets: not walls, and too costly to test */
      if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox||g.boundingBox.isEmpty())return;tg.push(o)});
    const rc=new THREE.Raycaster(), O=new THREE.Vector3(), D=new THREE.Vector3(); rc.camera=cam;
    const wallAt=(x,y,z,nx,nz)=>{O.set(x+nx*0.6,y,z+nz*0.6);D.set(-nx,0,-nz);rc.set(O,D);rc.near=0;rc.far=1.25;
      const h=rc.intersectObjects(tg,false);return h.some(q=>q.distance>0.2&&q.distance<1.15)};
    const nrm=(axis,sign)=>axis===0?[0,sign]:[sign,0];
    const pt=(axis,c,al,y)=>axis===0?[al,y,c]:[c,y,al];
    let dq=0,dw=0;
    const keepQ=[], P=T.mesh.geometry.attributes.position;
    T.quads.forEach((q,i)=>{const [pi,axis,sign,c,a,y,w,h]=q,[nx,nz]=nrm(axis,sign);let ok=0;
      for(const [u,v] of [[0,0],[-0.4,-0.4],[0.4,-0.4],[0.4,0.4],[-0.4,0.4]]){const [x,yy,z]=pt(axis,c,a+u*w,y+v*h);if(wallAt(x,yy,z,nx,nz))ok++}
      if(ok>=4){keepQ.push(q);return}
      dq++;const b=i*4;for(let k=1;k<4;k++)P.setXYZ(b+k,P.getX(b),P.getY(b),P.getZ(b))});
    P.needsUpdate=true;
    const keepW=[],keepM=[];
    T.paintings.forEach((p,k)=>{const [axis,sign,c,a,w,h,yl,yr]=p,[nx,nz]=nrm(axis,sign);let ok=0,n=0;
      for(const u of [-0.4,0,0.4])for(const v of [0.2,0.5,0.8]){n++;const [x,yy,z]=pt(axis,c,a+u*w,(yl+yr)/2+v*h);if(wallAt(x,yy,z,nx,nz))ok++}
      if(ok>=n-2){keepW.push(p);keepM.push(T.walls[k]);return}
      dw++;T.walls[k].material.visible=false});
    T.quads=keepQ;T.paintings=keepW;T.walls=keepM;
    T.floatCheck={pieces:dq,paintings:dw,kept:keepQ.length,keptPaintings:keepW.length,ms:Math.round(performance.now()-t0)};
    console.log('graffiti float check',JSON.stringify(T.floatCheck));
  };
  if(!globalThis.__noFloatCheck)setTimeout(()=>{try{graffitiFloatCheck()}catch(e){console.warn('graffiti float check failed',e)}},1200);''')
open(dst,'w').write(s);print('floating graffiti check:',dst)
