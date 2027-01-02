// Lightweight ground litter. One local batch, independent of the city RNG,
// furniture inventory and saved sweep bits. The repair leaves use the same fold.
const groundLeaves=(()=>{
 const T=THREE,pi=Math.PI;
 const colors=[['#d58336','#f8b844'],['#ae5330','#e27642'],['#9a963d','#c6ba54'],['#be6c36','#e8a044']];
 function shape(add,n){
  const pair=n==null?['#cebea8','#ffffff']:colors[n%4];
  const pts=[[0,-.132],[-.039,-.056],[-.073,-.071],[-.06,-.008],[-.1,-.006],[-.043,.064],[0,.086],[.046,.06],[.093,-.015],[.055,-.011],[.075,-.078],[.033,-.056]];
  for(let k=0;k<pts.length;k++){
   const [x,z]=pts[k],[u,v]=pts[(k+1)%pts.length];
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([0,.024,0,x,k%2?0:.013,z,u,k%2?.013:0,v],3));
   g.computeVertexNormals();add(g,pair[+(x+u>0)]);
  }
  add(new T.BoxGeometry(.009,.008,.226).rotateX(.115).translate(0,.018,.027),n==null?'#996949':'#81502c');
 }
 const matrix=new T.Object3D(),tint=new T.Color(),picks=[];
 let batch,area,lastX,lastZ,wasAir=false,cool=0,street,anchorX,anchorZ;
 function leaf(x,y,z,n){
  return {x,y,z,n,lift:0,stack:0,yaw:n*2.4,scale:.72+(n*13%11)*.043,near:false,pressed:false};
 }
 function scatter(list,x,z,n,home){
  for(let i=0;i<(home?5:3);i++){
   const k=home?30+5*n+i:3*n+i,a=k*2.4,r=home?.168*Math.sqrt(i):i*.247;
   const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
   if(!home&&isRoad(u,v))continue;
   list.push(leaf(u,home?.012:surfaceY(u,v)+.013,v,k));
  }
 }
 function buildStreet(){
  const list=[];
  scatter(list,START.x+1.35,START.z,0,false);
  let n=1;
  for(const [x,z] of treeSpots){
   // Bias the scatter inward, away from the tree pit and traffic.
   const s=SZ.find(s=>Math.abs(z-s)<5);
   const a=AVE.find(a=>Math.abs(x-a)<7);
   if(s!=null)scatter(list,x+.42*Math.sin(n),s+Math.sign(z-s)*SW_OFF_S,n++,false);
   else if(a!=null)scatter(list,a+Math.sign(x-a)*SW_OFF_A,z+.46*Math.cos(n),n++,false);
  }
  for(const t of SHEET_TREES){
   if(!t.parcel)scatter(list,t.x+1.24*Math.cos(n*2.4),t.z+1.24*Math.sin(n*2.4),n++,false);
  }
  return list;
 }
 function cabin(original){
  const list=[];
  for(const [x,z] of [[.14,1.05],[-1.52,1.8],[1.86,-.36]])scatter(list,x,z,list.length+1,true);
  for(const m of original){
   const f=m.userData;
   f.mesh=m;list.push(f);
  }
  return list;
 }
 function create(){
  const sample=roomArt.part(new T.Group(),'Folded leaf',0,0,0,(_,__,add)=>shape(add));
  sample.material.side=T.DoubleSide;
  batch=new T.InstancedMesh(sample.geometry,sample.material,128);
  batch.name='Loose leaves';batch.frustumCulled=false;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 }
 function clear(room,x,z,pad=.15){
  if(room)return Math.abs(x)<room.w/2-.18&&Math.abs(z)<room.d/2-.18&&
   !room.blocks.some(([l,b,r,t])=>x+pad>l&&x-pad<r&&z+pad>b&&z-pad<t);
  return !isRoad(x,z)&&!blocked(x,z,.115)&&!dogPond.wet(x,z)&&!inWater(x,z);
 }
 function place(f,room,x,z){
  if(!clear(room,x,z))return false;
  if(!room){
   const y=surfaceY(x,z)+.013;
   if(Math.abs(y-f.y)>.12)return false;
   f.y=y;
  }
  f.x=x;f.z=z;return true;
 }
 function animate(m,f,dt){
  const air=f.flight,wind=f.wind||0,press=f.press||0;
  let flutter=0,tilt=0,spin=0;
  if(air){
   air.t=Math.min(1,air.t+dt/air.duration);
   const t=air.t,q=t*(2-t);
   f.x=air.x+air.dx*q;f.z=air.z+air.dz*q;
   f.y=air.y+air.dy*q;
   flutter=4*t*(1-t)*air.height;
   tilt=(air.tilt??.98)*Math.sin(t*pi*(air.beats??3));spin=t*air.spin;
   // A kicked leaf drifts as it turns. The arc dies away at either end.
   if(air.drift){
    const curl=air.drift*Math.sin(pi*t)*Math.sin(pi*(t+air.phase));
    f.x+=air.dz*curl;f.z-=air.dx*curl;
   }
   if(t===1){f.yaw+=spin;spin=0;f.flight=null}
  }else if(wind){
   f.wind=Math.max(0,wind-dt/.5);
   const arc=Math.sin(pi*f.wind);
   flutter=.048*arc*f.breeze;
   tilt=.39*arc*Math.sin(wind*7);spin=.36*arc*f.breeze;
  }
  f.press=Math.max(0,press-dt/.28);
  f.lift=(f.lift||0)+((f.stack||0)-(f.lift||0))*Math.min(1,dt*16);
  if(Math.abs(f.lift-(f.stack||0))<.0001)f.lift=f.stack||0;
  const squash=Math.sin(pi*f.press);
  m.position.set(f.x,f.y+flutter+f.lift*(1-.55*squash),f.z);
  m.rotation.set(tilt*.5,f.yaw+spin,tilt,'YXZ');
  m.scale.set(f.scale,f.scale*(1-.84*squash),f.scale);
 }
 function scatterJump(f,room,dx,dz){
  const x=f.x,z=f.z,y=f.y,n=f.n;
  const a=Math.atan2(dx,dz)+.58*Math.sin(n*17);
  for(let r=.68+.62*Math.abs(Math.sin(n*1.7));r>.05;r*=.6){
   for(const turn of [0,1.1,-1.1,2.3,-2.3]){
   const u=Math.sin(a+turn)*r,v=Math.cos(a+turn)*r;
   if(!clear(room,x+u*.5,z+v*.5)||!place(f,room,x+u,z+v))continue;
   f.flight={x,y,z,dx:u,dz:v,dy:f.y-y,t:0,height:.36+.39*Math.abs(Math.cos(n*2)),
    duration:.55+.27*Math.abs(Math.sin(n)),spin:(n%2?-1:1)*(2+n%5)};
   f.x=x;f.y=y;f.z=z;f.stack=f.lift=f.wind=f.press=0;return;
   }
  }
 }
 // Mix the leaf identity and contact number without touching city randomness.
 function kick(f,room,hx,hz,side,speed){
  const x=f.x,z=f.z,y=f.y;
  f.kicks=(f.kicks||0)+1;
  let seed=Math.imul(f.n+1,0x9e3779b1)^Math.imul(f.kicks,0x85ebca6b);
  function sample(){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
   return (seed>>>0)/4294967296;
  }
  const angle=Math.atan2(hx,hz)+side*2.1+(sample()-.5)*2.72;
  const reach=.33+sample()*.64+Math.min(.35,speed*.07);
  const drift=(sample()-.5)*.42,phase=sample();
  // Test the curved flight as well as its destination. Try a glancing
  // direction or shorter hop when beside a wall, chair or street edge.
  for(let r=reach;r>.11;r*=.52){
   for(const turn of [0,1.16,-1.16,2.6]){
    const u=Math.sin(angle+turn)*r,v=Math.cos(angle+turn)*r;
    let fits=true;
    for(let i=1;i<6;i++){
     const t=i/6,q=t*(2-t),curl=drift*Math.sin(pi*t)*Math.sin(pi*(t+phase));
     if(!clear(room,x+u*q+v*curl,z+v*q-u*curl,.16)){fits=false;break}
    }
    if(!fits||!place(f,room,x+u,z+v))continue;
    f.flight={x,y,z,dx:u,dz:v,dy:f.y-y,t:0,drift,phase,
     height:.085+sample()*.23,duration:.33+sample()*.32,spin:(sample()-.5)*8,
     tilt:.36+sample()*.51,beats:2+Math.floor(sample()*3)};
    f.x=x;f.y=y;f.z=z;f.wind=f.press=f.stack=0;f.kicked=true;
    return true;
   }
  }
  return false;
 }
 function planted(s,x,z){
  const lift=(s.q?.lift||0)*shoeWalk*shoeWalk*(3-2*shoeWalk)*SHOE_PU*Math.abs(s.card.scale.y);
  return lift<.002&&Math.hypot(s.wx-x,s.wz-z)<.175;
 }
 function frame(dt,moved){
  const home=INTERIOR.on&&INTERIOR.roomKey==='treehouse',room=home&&INTERIOR.room;
  const parent=INTERIOR.on?room?.group:scene,repairs=room?.repairs;
  const ox=home?INTERIOR.O.x:0,oz=home?INTERIOR.O.z:0,x=P.x-ox,z=P.z-oz;
  const vx=x-lastX,vz=z-lastZ,step=Math.hypot(vx,vz);
  const changed=area!==parent||!(step<1.2);
  lastX=x;lastZ=z;area=parent;cool=Math.max(0,cool-dt);
  if(!parent||home&&!repairs){
   if(batch)batch.visible=false;
   wasAir=false;anchorX=null;return;
  }
  if(!batch)create();
  if(batch.parent!==parent)parent.add(batch);
  batch.visible=!room?.decorating;
  const active=!changed&&!INTERIOR.busy&&state==='play'&&!globalThis.WARDROBE?.ride&&
   !globalThis.WARDROBE?.ballBalance?.ball&&!homeClimb&&!globalThis.compactRide?.active&&
   !globalThis.INTRO?.hold&&!globalThis.INTRO?.inConversation?.()&&(!home||repairs.active());
  const move=active&&P.grounded&&moved>.0001&&moved<1.2&&step>.0001,land=active&&wasAir&&P.grounded;
  wasAir=active&&!P.grounded&&P.jumping;
  const raking=!!globalThis.leafRake?.equipped;
  let refresh=changed||anchorX==null||Math.hypot(x-anchorX,z-anchorZ)>4;
  if(home||refresh){
   // Check furniture clearance without re-uploading an unchanged room.
   let size=0;anchorX=x;anchorZ=z;
   const list=home?repairs.loose:(street??=buildStreet());
   for(const f of list){
    if(f.mesh?!f.mesh.visible:home&&!clear(room,f.x,f.z))continue;
    f.range=(x-f.x)**2+(z-f.z)**2;
    if(f.range<24*24){
     if(picks[size]!==f)refresh=true;
     picks[size++]=f;
    }
   }
   if(picks.length!==size)refresh=true;
   picks.length=size;
   if(picks.length>128){picks.sort((a,b)=>a.range-b.range);picks.length=128}
  }
  let crunch=false,dirty=refresh;
  const hx=vx/(step||1),hz=vz/(step||1);
  for(const f of picks){
   if(f.flight)continue;
   const dx=f.x-x,dz=f.z-z,d=Math.hypot(dx,dz);
   if(d>.68)f.kicked=false;
   if(d>1.04){f.near=f.pressed=false;continue}
   if(land&&d<.96){
    scatterJump(f,room,dx,dz);crunch=true;continue;
   }
   if(!move)continue;
   if(!f.pressed&&SHOES.some(s=>planted(s,f.x+ox,f.z+oz))){
    f.press=1;f.pressed=true;f.wind=0;crunch=true;
   }
   if(!f.near&&d<.84){
    f.near=true;f.breeze=1-d*.8;
    if(!f.pressed)f.wind=1;
   }
   // Only the rake can steer loose leaves together.
   const along=dx*hx+dz*hz,side=dx*hz-dz*hx;
   if(!raking){
    if(!f.kicked&&along>-.06&&along<.34&&Math.abs(side)<.29&&
       kick(f,room,hx,hz,side,step/Math.max(.001,dt)))crunch=true;
    continue;
   }
   if(!f.piled&&along>-.06&&along<.45&&Math.abs(side)<.37){
    const push=Math.min(step*1.35,.48-along);
    const pull=side*Math.min(.35,step*2.8);
    if(place(f,room,f.x+push*hx-pull*hz,f.z+push*hz+pull*hx)){
     f.raked=true;f.yaw+=push*(f.n%2?1:-1);f.dirty=true;
    }
   }
  }
  if(crunch&&cool<=0){globalThis.gameSound?.leafCrunch?.();cool=.16}
  // Settle in stable order. Count only lower leaves so a pile has depth.
  let i=0;
  for(const f of picks){
   if(f.flight){f.piled=false;f.raked=false}
   else if((f.raked||f.piled)&&Math.hypot(f.x-x,f.z-z)<1.6){
    let count=0,lower=0;
    for(const g of picks){
     if(g===f||g.flight||Math.abs(g.x-f.x)>.27||Math.hypot(g.x-f.x,g.z-f.z)>.27)continue;
     count++;if(g.n<f.n)lower++;
    }
    if(!move||f.piled)f.piled=count>=2;
    if(!move)f.raked=false;
    f.stack=f.piled||f.raked?Math.min(.235,lower*.046):0;
   }
   if(refresh||f.flight||f.wind||f.press||f.dirty||f.lift!==f.stack){
    animate(f.mesh||matrix,f,dt);f.dirty=!!(f.press||f.wind);
    if(!f.mesh){
     matrix.updateMatrix();batch.setMatrixAt(i,matrix.matrix);dirty=true;
     if(refresh)batch.setColorAt(i,tint.set(colors[f.n%4][1]));
    }
   }
   if(!f.mesh)i++;
  }
  batch.count=i;
  if(refresh&&batch.instanceColor)batch.instanceColor.needsUpdate=true;
  if(dirty)batch.instanceMatrix.needsUpdate=true;
 }
 return {shape,cabin,frame};
})();
