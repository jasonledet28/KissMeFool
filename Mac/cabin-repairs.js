// The room owns these props. Never insert them in the player's furniture inventory.
ST.resetCabin=(()=>{
  const key='home.repairs.v1',fixed=MH.load(key,{})||{};
  const save=()=>MH.save(key,fixed);
  const T=THREE,ink='#52352b',gold='#e6ac69',pine='#edc88e';
  let outside=null,lastFix;
  function build(R){
    const part=roomArt.part,wall=-R.d/2;
    const group=new T.Group();group.name='Treehouse repairs';R.group.add(group);
    // Two weathered leaves hung from the inner jambs of the round window.
    const shutters=[-1,1].map(side=>{
      const m=part(group,'Loose shutter',side*.729,2,wall+.112,(box,disk)=>{
        const wood=(x,y,z,w,h,d,c,t=0)=>{
          box(side*x,y,z,w+.022,h+.024,d,ink,t);
          box(side*x,y,z+.009,w,h,d+.003,c,t);
        };
        for(let i=0;i<3;i++){
          const x=.068+i*.134,h=[1.07,1.096,1.04][i];
          wood(x,0,0,.128,h,.049,['#65968b','#85ac92','#71a493'][i]);
          box(x*side,.21-i*.18,.037,.015,.11,.006,'#d2c58a',.026);
        }
        for(const y of [-.349,.349]){
          wood(.20,y,.053,.429,.083,.034,'#a2b994');
          wood(.06,y,.087,.155,.039,.018,'#624535');
          for(const x of [.089,.353])disk(side*x,y,.108,.012,.014,gold);
        }
        wood(.20,0,.045,.06,.734,.029,'#90ae87',-side*.395);
      });
      return m;
    });
    // The stationary copy fills the socket before play and under furniture.
    const boards=R.shell.floor.seats.map(seat=>{
      const {x,z,len,width}=seat.userData,start=z-len/2;
      const pivot=part(group,'Lifted floorboard',x,0,start,box=>{
        box(0,-.032,len/2,width-.009,.049,len-.012,'#845035');
      });
      const top=seat.geometry.clone().rotateX(-Math.PI/2).translate(-x,0,-start);
      pivot.add(new T.Mesh(top,seat.material.clone()));
      pivot.userData={z,len,width,seat};return pivot;
    });
    // Each curled leaf is a fan of triangular faces around a raised vein.
    const leaves=[];
    for(const [cx,cz,count] of [[-2.54,-.93,6],[-.81,.04,4],[1.24,-1.45,5],[2.8,1.06,4],[-2.82,2.63,3]]){
      for(let j=0;j<count;j++){
        const n=leaves.length,a=n*2.4,r=.146*Math.sqrt(j);
        const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
        const m=part(group,'Fallen leaf',x,.009+.004*(j%3),z,(_,__,add)=>groundLeaves.shape(add,n));
        m.material.side=T.DoubleSide;
        m.rotation.y=a;m.scale.setScalar(.69+(n*13%11)*.047);
        m.userData={x,z,n,y:m.position.y,scale:m.scale.x,yaw:a};leaves.push(m);
      }
    }
    let airborne=false,swing=+!fixed.shutters;
    function layout(){
      const clear=(x,z,w,d)=>!R.blocks.some(([l,b,r,t])=>x+w>l&&x-w<r&&z+d>b&&z-d<t);
      for(const b of boards){
        const {z,len,width,seat}=b.userData;
        b.visible=clear(b.position.x,z,width/2,len*.5);
        seat.visible=R.decorating||!b.visible;
      }
      for(const m of leaves){
        const {x,z,n}=m.userData;m.visible=!(fixed.swept&(1<<n))&&clear(x,z,.08,.08);
      }
    }
    function update(dt,time,active){
      const x=P.x-INTERIOR.O.x,z=P.z-INTERIOR.O.z;
      const landed=active&&airborne&&P.grounded;
      airborne=active&&!P.grounded&&P.jumping;
      swing=Math.max(0,swing-(fixed.shutters?dt*2.3:0));
      const gust=Math.pow(.5+.5*Math.sin(time*1.19),4);
      for(let i=0;i<2;i++){
        const turn=i?.29+.13*Math.sin(time*2.1-.65)+.22*gust:.52+.17*Math.sin(time*2.6)+.46*gust;
        shutters[i].rotation.set(0,(i?-1:1)*turn*swing,(i?-.033:.128)*swing,'YXZ');
      }
      for(const [i,b] of boards.entries()){
        const f=b.userData;
        f.seat.visible=R.decorating||!b.visible;
        const over=b.visible&&Math.abs(x-b.position.x)<.32&&Math.abs(z-f.z)<f.len/2+.08;
        if(landed&&over&&!(fixed.boards&(1<<i))){
          fixed.boards=(fixed.boards||0)|(1<<i);save();
        }
        // The loose end yields under a passing shoe. Only a landing seats the nail.
        const target=(fixed.boards&(1<<i))||over&&P.grounded?0:-(i?.064:.072);
        b.rotation.x+=(target-b.rotation.x)*(dt?Math.min(1,dt*22):1);
      }
    }
    function tap(ray){
      if(!R.sill.visible||fixed.shutters)return false;
      const hit=ray.intersectObjects(shutters,true)[0];
      if(!hit)return false;
      const cover=ray.intersectObjects(R.furnitureGroup.children,true)[0];
      if(cover&&cover.distance<hit.distance)return false;
      fixed.shutters=true;save();return true;
    }
    layout();update(0,0,false);
    return {fixed,shutters,leaves,loose:groundLeaves.cabin(leaves),active,boards,plank:boards[0],group,layout,update,tap};
  }
  function active(){
    return inHome()&&!INTERIOR.busy&&!INTERIOR.room.decorating&&!ST.running&&state==='play'&&!globalThis.INTRO?.inConversation?.();
  }
  MH.onStep(dt=>{
    const m=TREEHOUSE.m,done=!!fixed.shutters;
    if(m&&(!INTERIOR.on&&!done||outside!==m||lastFix!==done)){
      m.userData.updateShutters?.(now,done);outside=m;lastFix=done;
    }
    if(!inHome())return;
    const R=INTERIOR.room;
    R.repairs??=build(R);
    R.repairs.update(dt,now,active());
  });
  MH.onTap(ray=>active()&&INTERIOR.room.repairs?.tap(ray));
  return function reset(){
    for(const k of Object.keys(fixed))delete fixed[k];save();
    const R=INTERIOR.rooms.treehouse,a=R?.repairs;
    if(a){
      for(const b of a.boards)b.userData.seat.visible=true;
      R.group.remove(a.group);
      a.group.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
      R.repairs=null;
    }
  };
})();
