// Market canal, sharing the harbor's masonry, water shader and batched timber.
{
  const {left,right,foot,span,head,street,road,half}=canal;
  const brass=new THREE.MeshBasicMaterial({color:0xe1ae54});
  const cedar=[0xba8156,0xcc9465,0xc28b5f].map(color=>new THREE.MeshBasicMaterial({color}));
  const bank=(x,z)=>z>=YARD_END?promenadeY(x,z):H(x,z)+SWALK_LIFT;
  function railing(points,height,bridge=false){
    let prev;
    for(const [x,z] of points){
      const y=height(x,z),p=new THREE.Vector3(x,y,z);
      const post=bridge ? .15 : .085;
      box(post,.78,post,x,y+.36,z,bridge?woodMat:railMatW);
      box(post+.04,.055,post+.04,x,y+.77,z,brass);
      if(prev){
        const delta=p.clone().sub(prev),len=delta.length(),mid=prev.clone().lerp(p,.5);
        const dir=delta.normalize();
        for(const h of [0,.32,.67]){
          const base=h===0;
          const beam=box(base ? .16 : .068,base?(bridge ? .36 : .1):.075,len+.008,
            mid.x,mid.y+h-(base?(bridge ? .14 : .02):0),mid.z,base?(bridge?woodMat:copeMat):railMatW);
          beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);
        }
      }
      prev=p;
    }
  }
  for(const [a,b] of [[head,foot-span],[foot+span,street-road],[street+road,canal.mouth]]){
    solids.push({x:canal.x,z:(a+b)/2,hx:half+.06,hz:(b-a)/2+.06});
    for(const x of [left,right]){
      strip(line(x,a,x,b,Math.ceil(b-a)),bank,wBot,wallMat,2.4);
      railing(line(x,a,x,Math.min(b,railZ),Math.ceil((b-a)/1.75)),bank);
    }
  }
  for(const z of [head,street-road,street+road]){
    const pts=line(left,z,right,z,6);
    strip(pts,bank,z===head?wBot:(x,z)=>bank(x,z)-.42,wallMat,2.4);
    railing(pts,bank);
  }
  for(const z of [foot-span,foot+span]){
    railing(line(left,z,right,z,8),bridgeY,true);
    for(const x of [left+.68,right-.68]){
      const y=wBot(x),h=bridgeY(x,z)-y;
      box(.23,h,.23,x,y+h/2,z,woodMat);
    }
  }
  // Each board follows the same arch as the player's contact surface.
  const dx=2*half/24;
  for(let i=0;i<24;i++){
    const a=left+i*dx,b=a+dx,ya=bridgeY(a,foot),yb=bridgeY(b,foot);
    const plank=box(Math.hypot(dx,yb-ya)+.003,.16,span*2+.08,(a+b)/2,(ya+yb)/2-.08,foot,cedar[i%3]);
    plank.rotation.z=Math.atan2(yb-ya,dx);
  }
}
