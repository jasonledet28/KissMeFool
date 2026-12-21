# Missions: Customization (custom.sheet, custom.shoes, custom.socks, custom.villager) and Rideables (ride.scooter, ride.bike,
# ride.skate, ride.wagon), on the missions frame (fix_missions). Owner (20 Dec): "do your best and make the simplest most reasonable
# solutions. we can iterate".
#  - Rides: his scooter, bike and skateboard drawings (SCOOTER_DESIGNS / BIKE_DESIGNS / SKATE_DESIGNS side views, never recoloured) are
#    parked on the sidewalk near the start; tap one to hop on: it rides under the shoes, faces the way you go, and you go faster
#    (WALK_MUL: scooter 1.8, bike 2.4, board 2.0). Tap it again, or jump, to get off. Each ride mission: find it and ride 60 units.
#  - Wagon: a little red wagon (DERIVED placeholder drawing) pulled by one of his characters (his traced drawing, walking frames);
#    you sit in it and it pulls you along the sidewalk round two corners of the block, then lets you out.
#  - Bedsheet ghost: a folded bedsheet (DERIVED) lies on the sidewalk; walk over it to put it on: a sheet with eye holes covers the shoes
#    (DERIVED); neighbours you talk to answer with a spooked line. Spook three to finish. Start it again to wear it, Stop takes it off.
#  - Fun socks: a dresser in the treehouse (DERIVED); tap it to open the wardrobe and pick socks: a band of stripes, dots, rainbow or
#    checks peeks out of the top of each shoe (DERIVED patterns, behind his shoe drawing, which is untouched).
#  - Different shoes: the wardrobe shows his one pair of shoes and three empty slots that need his drawings (his sheets have one design).
#  - Lend your shoes: on hold (owner).
#  WALK_MUL becomes a product of named parts (WALK_MULS), so several missions can change the speed without undoing each other.
import sys,json,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
D=os.path.dirname(os.path.abspath(__file__))
COLLARS=json.load(open(os.path.join(D,'collars.json')))
SLOT="/*MISSION_SLOT*/"
assert s.count(SLOT)==1
js=r'''
// ---- MISSIONS: customization and rides (fix_m_custom) ----
(function customAndRides(){
  // speed: WALK_MUL is the product of named parts, so a ride and (say) gum underfoot combine; a plain write lands in the 'other' part
  if(!globalThis.WALK_MULS){globalThis.WALK_MULS={};try{Object.defineProperty(globalThis,'WALK_MUL',{configurable:true,
    get(){let m=1;for(const k in WALK_MULS)m*=WALK_MULS[k];return m},set(v){WALK_MULS.other=v}})}catch(e){}}
  const INK='#1a1a1a';
  const canvasTex=(W,Hh,draw)=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;draw(c.getContext('2d'),W,Hh);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
  const uriTex=uri=>{const t=new THREE.TextureLoader().load(uri);t.anisotropy=4;return t};
  const camFace=(x,z)=>Math.atan2(cam.position.x-x,cam.position.z-z);
  const _ray=new THREE.Raycaster();
  // a camera-facing card with its bottom-centre at the origin
  const card=(tex,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,h/2,0),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
    m.frustumCulled=false;m.userData.seeFlat=true;m.geometry.boundingBox=new THREE.Box3();return m};   // an empty box: never faded as something in the way
  const W={sheet:MH.load('custom.sheetOn',false),sheetFound:MH.load('custom.sheetFound',false),socks:MH.load('custom.socks','none'),ride:null};
  globalThis.WARDROBE=W;

  // ================= RIDES =================
  const KINDS={scooter:{list:SCOOTER_DESIGNS,mul:1.8,sc:1.0,id:'ride.scooter',name:'scooter'},
               bike:{list:BIKE_DESIGNS,mul:2.4,sc:0.8,id:'ride.bike',name:'bike'},
               skate:{list:SKATEBOARD_DESIGNS,mul:2.0,sc:1.0,id:'ride.skate',name:'skateboard'}};
  const VEH=[];
  const spots=(()=>{const all=MH.sidewalkSpots(400,77).filter(([x,z])=>!(x>ENV_SCH_GX0-2&&x<ENV_SCH_GX1+2&&z>SZ[2]&&z<SZ[3]&&Math.abs(z-SZ[2])>6));all.sort((a,b)=>Math.hypot(a[0]-START.x,a[1]-START.z)-Math.hypot(b[0]-START.x,b[1]-START.z));return all})();
  let si=1;
  for(const kind of ['scooter','bike','skate']){const K=KINDS[kind];const d=K.list[0];if(!d)continue;
    const w=d.len*K.sc, h=d.len*K.sc*d.side.h/d.side.w;
    const m=card(uriTex(d.side.src),w,h);scene.add(m);
    {const hit=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,h/2,0),new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));m.add(hit)}   // what a tap hits (the card itself has an empty box, so it's never faded)
    const lift=kind==='bike'?0.33*h:kind==='skate'?0.72*h:Math.min(h*0.95,(d.top||0.2)*K.sc);
    const [x,z]=spots[si++]||[START.x+si*2,START.z];
    const v={kind,K,d,m,w,h,lift,x,z,flip:1,ridden:false,dist:0};m.position.set(x,surfaceY(x,z),z);VEH.push(v);
  }
  globalThis.RIDES=VEH;
  function mount(v){if(W.ride)dismount();if(W.sheet)sheetOff(true);v.ridden=true;W.ride=v;WALK_MULS.ride=v.K.mul;MH.toast('On the '+v.K.name+'! Tap it or jump to get off.')}
  function dismount(){const v=W.ride;if(!v)return;v.ridden=false;W.ride=null;delete WALK_MULS.ride;shoeRoot.position.y=0;
    const rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);v.x=P.x+rx*0.5;v.z=P.z+rz*0.5;v.m.position.set(v.x,surfaceY(v.x,v.z),v.z)}
  // the shoes stand still on a ride (they keep facing the way they go): the walk cycle sees a crawl, not the ride's speed
  {const _sf=shoesFrame;shoesFrame=function(moved,dt,px){
    const ride=W.ride||wagon.on;
    _sf(ride&&moved>0?Math.min(moved,0.1*dt):moved,dt,px);
    if(ride)for(const S of SHOES)S.shadow.visible=false;
    sockFrame();
  }}
  MH.onTap(ray=>{
    if(INTERIOR.on)return false;
    if(W.ride&&ray.intersectObject(W.ride.m,true).length){dismount();return true}
    for(const v of VEH){if(v.ridden)continue;if(Math.hypot(P.x-v.x,P.z-v.z)>3)continue;if(ray.intersectObject(v.m,true).length){mount(v);return true}}
    return false});
  let lastX=null,lastZ=null;
  MH.onStep(dt=>{
    const v=W.ride;
    for(const u of VEH){if(u.ridden)continue;u.m.rotation.set(0,camFace(u.m.position.x,u.m.position.z),0)}
    if(!v){lastX=null;return}
    if(INTERIOR.on||!P.grounded){dismount();return}                 // a jump (or going indoors) gets you off
    const gy=playerGround(P.x,P.z), f=camFace(P.x,P.z);
    v.m.position.set(P.x-Math.sin(f)*0.03,gy,P.z-Math.cos(f)*0.03);v.m.rotation.set(0,f,0);v.m.scale.x=-shoeFace;   // his drawings face left; the shoes face right
    shoeRoot.position.y=v.lift;
    if(lastX!==null){const dd=Math.hypot(P.x-lastX,P.z-lastZ);if(dd<2)v.dist+=dd}
    lastX=P.x;lastZ=P.z;
    const m=MISSIONS.active;if(m&&m.id===v.K.id){MH.hud('Ride the '+v.K.name+': '+Math.min(60,Math.floor(v.dist))+' / 60');if(v.dist>=60)missionDone(m.id,'You rode the '+v.K.name+' 60 units!')}
  });
  for(const kind of ['scooter','bike','skate']){const K=KINDS[kind];let mk=null;
    missionRegister({id:K.id,group:'Rideables',title:MISSIONS.byId[K.id].title,desc:'Find the parked '+K.name+', tap it to hop on, ride 60 units',
      objective:'Find the '+K.name+' (follow the yellow arrow) and tap it to hop on.',
      start(){const v=VEH.find(u=>u.kind===kind);if(!v){MH.toast('No '+K.name+' drawing found');return}v.dist=0;if(!v.ridden){mk=MH.marker(v.x,v.z,v.h*0.6)}},
      stop(){MH.remove(mk);mk=null},
      frame(){const v=VEH.find(u=>u.kind===kind);if(mk&&v&&v.ridden){MH.remove(mk);mk=null}},
      progressText(){const v=VEH.find(u=>u.kind===kind);return v?Math.floor(v.dist)+' / 60':''}});
  }

  // ================= WAGON =================
  const wagonTex=canvasTex(220,110,(g,Wd,Hh)=>{   // DERIVED: a little red wagon, side view, handle to the right
    g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=5;
    g.fillStyle='#c25b4a';g.beginPath();g.moveTo(14,30);g.lineTo(166,30);g.lineTo(158,78);g.lineTo(22,78);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#e9d29a';g.lineWidth=4;g.beginPath();g.moveTo(26,44);g.lineTo(152,44);g.stroke();g.strokeStyle=INK;g.lineWidth=5;
    g.beginPath();g.moveTo(166,40);g.lineTo(212,22);g.stroke();g.beginPath();g.arc(212,20,6,0,7);g.stroke();
    for(const x of [44,136]){g.fillStyle='#3a3a3a';g.beginPath();g.arc(x,88,17,0,7);g.fill();g.stroke();g.fillStyle='#e9d29a';g.beginPath();g.arc(x,88,5,0,7);g.fill()}});
  const wagon={on:false,m:card(wagonTex,0.8,0.4),puller:null,path:[],seg:0,t:0,frames:null,fi:0,ft:0};
  wagon.m.visible=false;scene.add(wagon.m);
  // the puller: one of his characters with a traced side view; four walking frames drawn from his drawing
  function pullerFrames(){if(wagon.frames)return wagon.frames;let ci=-1;for(let i=0;i<CH_CAST.length;i++){if(CH_CAST[i]&&CH_CAST[i].v&&CH_CAST[i].v[1]&&CH_CAST[i].v[0]&&CH_CAST[i].v[2]){ci=i;break}}
    if(ci<0)ci=0;const mk=(view,fr)=>canvasTex(256,256,(g)=>{try{drawCharView(g,ci,view,fr)}catch(e){}});
    wagon.frames={side:[2,3,4,5].map(f=>mk(1,f)),front:mk(0,0),back:mk(2,0),ci};return wagon.frames}
  function blockRoute(){   // along the sidewalk ring of the block you're in: from the nearest point, round two corners
    let a=AVE.findIndex((v,i)=>i<AVE.length-1&&P.x>AVE[i]&&P.x<AVE[i+1]), k=SZ.findIndex((v,i)=>i<SZ.length-1&&P.z>SZ[i]&&P.z<SZ[i+1]);
    if(a<0||k<0){a=AVE.findIndex((v,i)=>i<AVE.length-1&&START.x>AVE[i]&&START.x<AVE[i+1]);k=SZ.findIndex((v,i)=>i<SZ.length-1&&START.z>SZ[i]&&START.z<SZ[i+1])}
    const x0=AVE[a]+RD_HALF_A+SWALK_W/2, x1=AVE[a+1]-RD_HALF_A-SWALK_W/2, z0=SZ[k]+RD_HALF_S+SWALK_W/2, z1=SZ[k+1]-RD_HALF_S-SWALK_W/2;
    const ring=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    // the nearest point on the ring
    let best=null;for(let i=0;i<4;i++){const A=ring[i],B=ring[(i+1)%4],dx=B[0]-A[0],dz=B[1]-A[1],L2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((P.x-A[0])*dx+(P.z-A[1])*dz)/L2)),
      px=A[0]+dx*t,pz=A[1]+dz*t,d=Math.hypot(P.x-px,P.z-pz);if(!best||d<best.d)best={d,i,px,pz}}
    return [[best.px,best.pz],ring[(best.i+1)%4],ring[(best.i+2)%4],ring[(best.i+3)%4]];
  }
  function wagonStart(){if(W.ride)dismount();if(W.sheet)sheetOff(true);pullerFrames();
    if(!wagon.puller){wagon.puller=card(wagon.frames.side[0],1.1,1.1);scene.add(wagon.puller)}
    wagon.path=blockRoute();wagon.seg=0;wagon.t=0;wagon.on=true;wagon.m.visible=true;wagon.puller.visible=true;
    P.x=wagon.path[0][0];P.z=wagon.path[0][1];MH.toast('Hop in! Off around the block.')}
  function wagonEnd(done){wagon.on=false;wagon.m.visible=false;if(wagon.puller)wagon.puller.visible=false;shoeRoot.position.y=0;inp.F=inp.B=inp.L=inp.R=false;
    if(done)missionDone('ride.wagon','Thanks for the ride!')}
  MH.onStep(dt=>{
    if(!wagon.on)return;
    if(INTERIOR.on){wagonEnd(false);return}
    const A=wagon.path[wagon.seg],B=wagon.path[wagon.seg+1];if(!B){wagonEnd(true);return}
    const L=Math.hypot(B[0]-A[0],B[1]-A[1]);wagon.t+=dt*2.6/Math.max(0.01,L);
    if(wagon.t>=1){wagon.seg++;wagon.t=0;return}
    const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;
    P.x=A[0]+(B[0]-A[0])*wagon.t;P.z=A[1]+(B[1]-A[1])*wagon.t;P.yaw=Math.atan2(-ux,-uz);inp.F=inp.B=false;
    const gy=surfaceY(P.x,P.z);P.y=gy+BALL_R;P.vy=0;P.grounded=true;
    const f=camFace(P.x,P.z),tx=Math.sin(f),tz=Math.cos(f);
    wagon.m.position.set(P.x+tx*0.04,gy,P.z+tz*0.04);wagon.m.rotation.set(0,f,0);
    // which way it goes on the screen: the drawing's handle points that way
    const rx=Math.cos(f),rz=-Math.sin(f), side=ux*rx+uz*rz;if(Math.abs(side)>0.2)wagon.flip=side>0?1:-1;wagon.m.scale.x=wagon.flip||1;
    shoeRoot.position.y=0.17;
    const px=P.x+ux*0.95,pz=P.z+uz*0.95,pm=wagon.puller;pm.position.set(px,surfaceY(px,pz),pz);pm.rotation.set(0,camFace(px,pz),0);
    const away=-(ux*tx+uz*tz);   // >0: walking away from the camera
    wagon.ft+=dt;if(wagon.ft>0.18){wagon.ft=0;wagon.fi=(wagon.fi+1)%4}
    const Fr=wagon.frames;pm.material.map=Math.abs(side)>0.45?Fr.side[wagon.fi]:(away>0?Fr.back:Fr.front);pm.scale.x=Math.abs(side)>0.45?-(wagon.flip||1):1;pm.material.needsUpdate=false;
  });
  missionRegister({id:'ride.wagon',group:'Rideables',title:'Wagon',desc:'A neighbour pulls you round the block in a wagon',objective:'Sit back: you\'re being pulled round the block.',
    start(){wagonStart()},stop(){if(wagon.on)wagonEnd(false)}});

  // ================= BEDSHEET GHOST =================
  const sheetTex=canvasTex(160,190,(g,Wd,Hh)=>{   // DERIVED: a bedsheet ghost, eye holes and a wavy hem
    g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=5;g.fillStyle='#fbf8f0';g.beginPath();g.moveTo(14,182);
    g.bezierCurveTo(10,90,30,10,80,8);g.bezierCurveTo(130,10,150,90,146,182);
    for(let i=0;i<5;i++){const x0=146-i*26.4;g.quadraticCurveTo(x0-6.6,170,x0-13.2,182);g.quadraticCurveTo(x0-19.8,192,x0-26.4,182)}g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(26,26,26,0.25)';g.lineWidth=3;g.beginPath();g.moveTo(52,110);g.quadraticCurveTo(48,150,56,176);g.moveTo(108,110);g.quadraticCurveTo(112,150,104,176);g.stroke();
    g.fillStyle=INK;g.beginPath();g.ellipse(60,70,9,13,0,0,7);g.ellipse(100,70,9,13,0,0,7);g.fill()});
  const ghost=card(sheetTex,0.44,0.52);ghost.visible=false;scene.add(ghost);
  const foldedTex=canvasTex(150,70,(g)=>{g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=4;for(let i=0;i<3;i++){g.fillStyle=['#fbf8f0','#e9e3d6','#fbf8f0'][i];g.beginPath();g.moveTo(10,58-i*16);g.lineTo(140,58-i*16);g.lineTo(132,40-i*16);g.lineTo(18,40-i*16);g.closePath();g.fill();g.stroke()}});
  const sheetSpot=spots[5]||[START.x+4,START.z];W.sheetSpot=sheetSpot;
  const folded=card(foldedTex,0.5,0.24);folded.position.set(sheetSpot[0],surfaceY(sheetSpot[0],sheetSpot[1]),sheetSpot[1]);folded.visible=!W.sheetFound;scene.add(folded);
  let spooked=new Set(MH.load('custom.spooked',[])),sheetMk=null,sheetT=0,sheetKeep=false;
  function sheetOn(){if(W.ride)dismount();W.sheet=true;MH.save('custom.sheetOn',true);ghost.visible=true}
  function sheetOff(quiet){W.sheet=false;MH.save('custom.sheetOn',false);ghost.visible=false;if(!quiet)MH.toast('You take off the sheet.')}
  if(W.sheet&&W.sheetFound)ghost.visible=true;else W.sheet=false;
  globalThis.WARDROBE_SHEET={on:sheetOn,off:sheetOff};   // for the take-off / put-on list in Tasks
  const BOO=["Aaah! A ghost! ...oh. It's just shoes under a sheet.","Is that... a haunted laundry pile?","Boo to you too! Nice sheet.","I'm not scared. I am a little scared.","A ghost on my block? I'm calling my landlord.","Eek! Oh, hello. You startled me."];
  MH.onTalk(key=>{if(!W.sheet)return null;if(!spooked.has(key)){spooked.add(key);MH.save('custom.spooked',[...spooked])}
    const m=MISSIONS.active;if(m&&m.id==='custom.sheet'){MH.hud('Spook neighbours: '+Math.min(3,spooked.size)+' / 3 (tap someone to talk)');if(spooked.size>=3){sheetKeep=true;missionDone('custom.sheet','You spooked three neighbours. Keep the sheet on as long as you like.');sheetKeep=false}}
    return BOO[(key*7+spooked.size)%BOO.length]});
  MH.onStep(dt=>{
    if(!W.sheetFound&&folded.visible){folded.rotation.set(0,camFace(folded.position.x,folded.position.z),0);
      if(Math.hypot(P.x-sheetSpot[0],P.z-sheetSpot[1])<0.6&&P.grounded&&!INTERIOR.on){W.sheetFound=true;MH.save('custom.sheetFound',true);folded.visible=false;MH.remove(sheetMk);sheetMk=null;sheetOn();
        MH.toast('A bedsheet! You put it on. Boo!');const m=MISSIONS.active;if(m&&m.id==='custom.sheet')MH.hud('Spook neighbours: '+Math.min(3,spooked.size)+' / 3 (tap someone to talk)')}}
    if(ghost.visible){if(ghost.parent!==shoeRoot.parent)shoeRoot.parent.add(ghost);
      const f=camFace(P.x,P.z),gy=INTERIOR.on?INTERIOR.O.y:(P.grounded?P.y-BALL_R:playerGround(P.x,P.z));sheetT+=dt*(shoeWalk>0.5?9:2);
      const cx=(SHOES[0].wx+SHOES[1].wx)/2||P.x, cz=(SHOES[0].wz+SHOES[1].wz)/2||P.z;   // over the middle of the two shoes, a little toward the camera
      ghost.position.set(cx+Math.sin(f)*0.03,(P.grounded?gy:P.y-BALL_R)+0.17+Math.abs(Math.sin(sheetT))*0.03,cz+Math.cos(f)*0.03);/* owner: "should be higher than the shoes": the hem floats over them, the shoes show below */ghost.rotation.set(0,f,0);ghost.scale.x=shoeFace}
  });
  missionRegister({id:'custom.sheet',group:'Customization',title:'Bedsheet Ghost',desc:'Find a bedsheet, wear it, spook three neighbours',
    objective:'A bedsheet is lying on a sidewalk nearby: follow the arrow and walk over it.',
    start(){if(W.sheetFound){sheetOn();MH.hud('Spook neighbours: '+Math.min(3,spooked.size)+' / 3 (tap someone to talk)')}else{sheetMk=MH.marker(sheetSpot[0],sheetSpot[1],0.1)}},
    stop(){MH.remove(sheetMk);sheetMk=null;if(W.sheet&&!sheetKeep)sheetOff()},
    progressText(){return W.sheetFound?('spooked '+Math.min(3,spooked.size)+' / 3'):'not found yet'}});

  // ================= SOCKS =================
  const COLLAR=__COLLARS__;
  const SOCKS={none:null,stripes:['#c25b4a','#fbf8f0'],dots:['#4f6fa0','#f2d35c'],rainbow:['#c25b4a','#f3a65c','#f2d35c','#9fd18a','#8fc9ea','#c7a6e8'],checks:['#1a1a1a','#f29cc0']};
  const SOCK_NAMES={none:'No socks',stripes:'Red stripes',dots:'Blue with yellow dots',rainbow:'Rainbow',checks:'Pink checks'};
  globalThis.WARDROBE_SOCK_NAMES=SOCK_NAMES;
  const sockTex={};
  function sockT(k){if(sockTex[k])return sockTex[k];const c=SOCKS[k];return sockTex[k]=canvasTex(96,48,(g,Wd,Hh)=>{   // DERIVED sock patterns
    g.fillStyle=c[0];g.fillRect(0,0,Wd,Hh);
    if(k==='stripes')for(let y=0;y<Hh;y+=12){g.fillStyle=c[1];g.fillRect(0,y,Wd,6)}
    if(k==='dots'){g.fillStyle=c[1];for(let y=6;y<Hh;y+=14)for(let x=(y/14%2)*8+6;x<Wd;x+=16){g.beginPath();g.arc(x,y,4,0,7);g.fill()}}
    if(k==='rainbow')for(let i=0;i<c.length;i++){g.fillStyle=c[i];g.fillRect(0,i*Hh/c.length,Wd,Hh/c.length+1)}
    if(k==='checks'){g.fillStyle=c[1];for(let y=0;y<Hh;y+=12)for(let x=((y/12)%2)*12;x<Wd;x+=24)g.fillRect(x,y,12,12)}
    g.strokeStyle=INK;g.lineWidth=5;g.strokeRect(2,2,Wd-4,Hh+6);g.lineWidth=3;g.beginPath();g.moveTo(0,8);g.lineTo(Wd,8);g.stroke()})}
  const sockMeshes=SHOES.map(S=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
    m.visible=false;m.frustumCulled=false;S.card.userData.card.add(m);return m});
  function sockFrame(){
    const on=W.socks&&W.socks!=='none'&&!W.sheet;
    SHOES.forEach((S,j)=>{const m=sockMeshes[j],c=S.card.userData.card,n=c.userData.n,cl=COLLAR[n];
      m.visible=!!(on&&cl&&S.card.visible);if(!m.visible)return;
      if(m.material.map!==sockT(W.socks)){m.material.map=sockT(W.socks);m.material.needsUpdate=true}
      const w=Math.max(0.3,cl[2]*1.5);m.scale.set(w,0.16,1);m.position.set(cl[0]+0.05,cl[1]+0.05,-0.002)});
  }
  // the wardrobe: socks to pick, and his shoes with slots waiting for more of his drawings
  const wpCSS=document.createElement('style');wpCSS.textContent=`#wardrobe{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;width:min(480px,92vw);max-height:84vh;overflow:auto;padding:16px 24px;border:2px solid #1a1a1a;border-radius:16px;background:rgba(252,250,244,.97);font:15px Georgia,serif;z-index:31}
#wardrobe h2{margin:0 0 8px;font-size:20px}#wardrobe h3{margin:16px 0 8px;font-size:16px;border-bottom:2px solid #1a1a1a}
#wardrobe .opts{display:flex;flex-wrap:wrap;gap:8px}#wardrobe .opt{width:96px;padding:8px;border:2px solid #1a1a1a;border-radius:8px;background:#fcfaf4;cursor:pointer;text-align:center;font:12px Georgia,serif}
#wardrobe .opt.on{background:#f2d35c}#wardrobe .opt canvas,#wardrobe .opt img{display:block;width:64px;height:48px;margin:0 auto 4px;object-fit:contain}
#wardrobe .slot{width:96px;padding:8px;border:2px dashed #1a1a1a;border-radius:8px;text-align:center;font:12px Georgia,serif;opacity:.6}
#wardrobe .close{position:absolute;right:16px;top:16px;width:32px;height:32px;border:2px solid #1a1a1a;border-radius:50%;background:#fcfaf4;font:bold 16px Georgia,serif;cursor:pointer}`;document.head.appendChild(wpCSS);
  const wp=document.createElement('div');wp.id='wardrobe';document.body.appendChild(wp);wp.addEventListener('pointerdown',e=>e.stopPropagation());
  function wardrobe(open){wp.style.display=open?'block':'none';if(!open)return;wp.innerHTML='';
    const h=document.createElement('h2');h.textContent='Wardrobe';wp.appendChild(h);
    const x=document.createElement('button');x.className='close';x.textContent='✕';x.onclick=()=>wardrobe(false);wp.appendChild(x);
    const h3=document.createElement('h3');h3.textContent='Socks';wp.appendChild(h3);const so=document.createElement('div');so.className='opts';wp.appendChild(so);
    for(const k of Object.keys(SOCKS)){const b=document.createElement('div');b.className='opt'+(W.socks===k?' on':'');
      if(SOCKS[k]){const cv=document.createElement('canvas');cv.width=96;cv.height=48;cv.getContext('2d').drawImage(sockT(k).image,0,0);b.appendChild(cv)}else{const cv=document.createElement('canvas');cv.width=96;cv.height=48;b.appendChild(cv)}
      b.appendChild(document.createTextNode(SOCK_NAMES[k]));
      b.onclick=()=>{W.socks=k;MH.save('custom.socks',k);wardrobe(true);const m=MISSIONS.active;if(m&&m.id==='custom.socks'&&k!=='none')missionDone('custom.socks','Fun socks on!')};so.appendChild(b)}
    const h4=document.createElement('h3');h4.textContent='Shoes';wp.appendChild(h4);const sh=document.createElement('div');sh.className='opts';wp.appendChild(sh);
    const cur=document.createElement('div');cur.className='opt on';const im=document.createElement('img');im.src=SHOE_IMG[PS.idleFrame];cur.appendChild(im);cur.appendChild(document.createTextNode('Cream high-tops (wearing)'));sh.appendChild(cur);
    for(let i=0;i<3;i++){const sl=document.createElement('div');sl.className='slot';sl.textContent='Needs your drawing';sh.appendChild(sl)}
  }
  globalThis.openWardrobe=()=>wardrobe(true);
  // the dresser in the treehouse room (DERIVED placeholder): tap it to open the wardrobe
  const dresserTex=canvasTex(220,200,(g)=>{g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=5;g.fillStyle='#b57f4f';g.fillRect(14,20,192,170);g.strokeRect(14,20,192,170);
    for(let i=0;i<3;i++){g.fillStyle='#c98f5a';g.fillRect(28,34+i*52,164,42);g.strokeRect(28,34+i*52,164,42);g.fillStyle='#e7b739';g.beginPath();g.arc(110,55+i*52,6,0,7);g.fill();g.stroke()}
    g.fillStyle='#c25b4a';g.fillRect(150,8,22,30);g.strokeRect(150,8,22,30);g.fillStyle='#8fc9ea';g.fillRect(176,12,18,26);g.strokeRect(176,12,18,26);   // socks poking out of the top drawer
    g.font='bold 18px Georgia, serif';g.fillStyle=INK;g.textAlign='center';g.fillText('SOCKS',110,28+52*0+40)});
  let dresser=null,dresserMk=null;
  {const _rg=roomGet;roomGet=function(k){const fresh=!INTERIOR.rooms[k];const R=_rg(k);
    if(R&&fresh&&k==='treehouse'){dresser=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.0).translate(0,0.5,0),new THREE.MeshBasicMaterial({map:dresserTex,transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
      dresser.position.set(-R.w/2+0.06,0,1.6);dresser.rotation.y=Math.PI/2;R.group.add(dresser);R.blocks.push([-R.w/2,1.0,-R.w/2+0.5,2.2])}
    return R}}
  MH.onTap(ray=>{if(!INTERIOR.on||INTERIOR.roomKey!=='treehouse'||!dresser)return false;if(ray.intersectObject(dresser).length){wardrobe(true);return true}return false});
  missionRegister({id:'custom.socks',group:'Customization',title:'Fun Socks',desc:'Open the dresser at home and pick some socks',
    objective:'Go home (the house button), and tap the dresser by the wall to pick socks.',
    start(){if(INTERIOR.on&&INTERIOR.roomKey==='treehouse')wardrobe(true)},stop(){wardrobe(false)},
    progressText(){return SOCK_NAMES[W.socks]||''}});
  missionRegister({id:'custom.shoes',group:'Customization',title:'Different Shoes',desc:'Your wardrobe: one pair so far; more need drawings',
    objective:'Your wardrobe is open. More pairs need drawings.',start(){wardrobe(true)},stop(){wardrobe(false)}});
  missionRegister({id:'custom.villager',group:'Customization',title:'Lend Your Shoes',desc:'On hold: villagers wear your shoes and you play as them',
    start(){MH.toast('On hold');missionStop()}});
})();
'''.replace('__COLLARS__',json.dumps(COLLARS))
s=s.replace(SLOT,js+SLOT)
open(dst,'w').write(s);print('custom + rides in:',dst)
