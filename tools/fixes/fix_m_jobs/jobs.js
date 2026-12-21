// ---- MISSIONS: JOBS + ART (fix_m_jobs). Placeholder art drawn here (posters, flags, boxes, messes, the dog, the leash, sketch pages)
// is DERIVED; the people are his rigs, the meters/lamps/shops his drawings, the graffiti pieces his sticker sheet, the pigeons his birds.
(function jobsAndArt(){
const INKC='#1a1a1a', PAPERC='#fcfaf4';
const rr=MH.rnd(4711);
const dist=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
// -- a person from his cast, moved by the mission (the original walker of the same drawing hides while it's out)
function npcMake(ch){const m=rigAttach(charSprite(ch,0),ch);scene.add(m);const orig=people.find(p=>p.ch===ch);if(orig)orig.m.visible=false;return {m,ch,orig,hx:0,hz:1}}
function npcPlace(n,dt,x,z,hx,hz){n.m.position.set(x,surfaceY(x,z),z);faceCamera(n.m);if(hx!==undefined){n.hx=hx;n.hz=hz}if(!rigUpdate(n,dt,false,n.hx,n.hz))n.m.material=charPose(n.ch,0,0,false,false)}
function npcDrop(n){if(!n)return;scene.remove(n.m);if(n.orig)n.orig.m.visible=true}
// -- a follower that walks in the shoes' own footsteps (owner: "they go in your shoes"), lag units behind
function trailMake(){return {pts:[[P.x,P.z]],len:0}}
function trailPush(t){const l=t.pts[t.pts.length-1];const d=dist(l[0],l[1],P.x,P.z);if(d>0.12){t.pts.push([P.x,P.z]);if(t.pts.length>400)t.pts.shift()}}
function trailAt(t,lag){let need=lag;for(let i=t.pts.length-1;i>0;i--){const a=t.pts[i],b=t.pts[i-1],d=dist(a[0],a[1],b[0],b[1]);if(d>=need){const f=need/d;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[0]-b[0],a[1]-b[1]]}need-=d}const p=t.pts[0];return [p[0],p[1],0,1]}
// -- a little card carried over the shoes
function carryMake(draw){return MH.card(draw,0.42,0.34,P.x,P.z,{lift:0.42,px:200})}
function carryFollow(c){if(!c)return;c.position.set(P.x,P.y+0.25,P.z)}
// -- the front of a lot, on the sidewalk: where a shop door or a stoop meets the walk
const lotFront=(L,out)=>[L.x+L.nx*(L.dep/2+FACE+(out||0.9)),L.z+L.nz*(L.dep/2+FACE+(out||0.9))];
const nearest=(arr,x,z)=>arr.slice().sort((a,b)=>dist(a[0],a[1],x,z)-dist(b[0],b[1],x,z));
const ALLLOTS=()=>lots.concat(EDGE_LOTS);
// -- paper drawing helpers (DERIVED)
function paper(g,W,H,title,lines,col){g.fillStyle=PAPERC;g.fillRect(4,4,W-8,H-8);g.strokeStyle=INKC;g.lineWidth=4;g.strokeRect(4,4,W-8,H-8);
  g.fillStyle=col||'#c25b4a';g.font='bold '+Math.round(W*0.15)+'px Georgia, serif';g.textAlign='center';g.fillText(title,W/2,H*0.22);
  g.fillStyle=INKC;g.font=Math.round(W*0.1)+'px Georgia, serif';lines.forEach((l,i)=>g.fillText(l,W/2,H*0.42+i*W*0.13));
  for(let i=0;i<6;i++){const x=10+i*(W-20)/6;g.strokeStyle=INKC;g.lineWidth=2;g.beginPath();g.moveTo(x,H*0.8);g.lineTo(x,H-6);g.stroke()}}
function pizzaBox(g,W,H){g.fillStyle='#e3c08a';g.fillRect(6,H*0.25,W-12,H*0.6);g.strokeStyle=INKC;g.lineWidth=4;g.strokeRect(6,H*0.25,W-12,H*0.6);g.fillStyle='#c25b4a';g.font='bold '+Math.round(W*0.16)+'px Georgia, serif';g.textAlign='center';g.fillText('PIZZA',W/2,H*0.66)}
function star(g,cx,cy,r,col){g.fillStyle=col;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr2=k%2?r*0.45:r;g.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2)}g.closePath();g.fill();g.strokeStyle=INKC;g.lineWidth=3;g.stroke()}

// =================== WANTED POSTERS on lamp posts: each one starts a job ===================
const JOB_POSTERS=[['jobs.delivery','DELIVERY',['Food runs','3 orders'],'#c25b4a'],['jobs.meters','METERS',['Fill expired','meters'],'#4f6fa0'],
  ['jobs.cross','CROSSING',['Help a neighbour','across'],'#6f8f7d'],['jobs.pigeons','PIGEONS',['Guard my','pizza!'],'#e39a3a'],
  ['jobs.airbnb','AIRBNB',['Host wanted','tidy up'],'#9a6ab8'],['jobs.dogwalk','DOG WALK',['Walk my dog','to the park'],'#8a5a33']];
const posters=[];
function postersBuild(){
  const lamps=[];for(const k of ['lampA','lampB','lampC'])for(const o of (FI[k]||[]))lamps.push([o.x,o.z]);
  const used=[];
  JOB_POSTERS.forEach(([id,title,lines,col],i)=>{
    // spread out: the lamp nearest to a ring of points round the start
    const a=i/JOB_POSTERS.length*Math.PI*2, tx=START.x+Math.cos(a)*14, tz=START.z+Math.sin(a)*14;
    const c=nearest(lamps.filter(l=>!used.some(u=>dist(u[0],u[1],l[0],l[1])<4)),tx,tz)[0];if(!c)return;used.push(c);
    const m=MH.card((g,W,H)=>paper(g,W,H,'WANTED',[title,...lines],col),0.36,0.48,c[0]+0.09,c[1]+0.09,{lift:1.05,px:200});
    m.userData.job=id;posters.push(m);
  });
}
MH.onTap((ray)=>{if(MISSIONS.active&&MISSIONS.active.id.startsWith('jobs.'))return false;
  for(const m of posters){if(dist(m.position.x,m.position.z,P.x,P.z)>6)continue;if(MH.rayHits(m,ray)){posterOpen(m);return true}}return false});
// owner: "when i click on this it should fill the screen like the map with an x button" — the poster opens big, with the job's
// details, a Take the job button and an X to close it
const posterView=document.createElement('div');
posterView.style.cssText='position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(26,26,26,.35);z-index:28';
posterView.innerHTML='<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:16px"><canvas width="540" height="720" style="width:min(64vh,82vw);height:auto;max-height:76vh"></canvas>'+
  '<button class="take" style="font:bold 18px Georgia,serif;padding:8px 24px;border:3px solid #1a1a1a;border-radius:12px;background:#f2d35c;cursor:pointer">Take the job</button>'+
  '<button class="x" title="Close" style="position:absolute;right:-16px;top:-16px;width:48px;height:48px;border:3px solid #1a1a1a;border-radius:50%;background:#fcfaf4;font:bold 22px Georgia,serif;cursor:pointer;line-height:40px;padding:0">✕</button></div>';
document.body.appendChild(posterView);
for(const ev of ['pointerdown','pointerup','click'])posterView.addEventListener(ev,e=>e.stopPropagation());
let posterCur=null;
function posterClose(){posterView.style.display='none';posterCur=null}
function posterOpen(m){
  posterCur=m;const id=m.userData.job,J=JOB_POSTERS.find(j=>j[0]===id),cv=posterView.querySelector('canvas'),g=cv.getContext('2d');
  g.clearRect(0,0,cv.width,cv.height);paper(g,cv.width,cv.height,'WANTED',[J[1],...J[2]],J[3]);g.strokeStyle='#1a1a1a';g.lineWidth=10;g.strokeRect(6,6,cv.width-12,cv.height-12);
  const M=MISSIONS.byId[id];g.fillStyle='#1a1a1a';g.font='22px Georgia, serif';g.textAlign='center';
  const words=(M&&M.desc||'').split(' ');let line='',y=cv.height*0.69;for(const w of words){if(g.measureText(line+w).width>cv.width*0.7){g.fillText(line,cv.width/2,y);y+=28;line=''}line+=w+' '}g.fillText(line,cv.width/2,y);
  posterView.style.display='flex';
}
posterView.querySelector('.x').onclick=()=>posterClose();
posterView.addEventListener('click',e=>{if(e.target===posterView)posterClose()});
posterView.querySelector('.take').onclick=()=>{const m=posterCur;posterClose();if(m){missionStart(m.userData.job);MH.toast('You took the job: '+MISSIONS.byId[m.userData.job].title)}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&posterView.style.display==='flex')posterClose()});

// =================== jobs.delivery ===================
const DEL={n:0,goal:3,stage:0,from:null,to:null,mk:null,box:null,t:0};
missionRegister({id:'jobs.delivery',group:'Jobs',title:'Food Deliveries',desc:'Pick up orders at the shops and get them to the door in time',
  objective:'Go to the shop with the arrow and pick up the order',
  setup(){postersBuild()},
  progressText(){return (MH.load('jobs.delivery.best',0))+' best'},
  start(){DEL.n=0;DEL.stage=0;delNext()},
  stop(){MH.remove(DEL.mk);MH.remove(DEL.box);DEL.mk=DEL.box=null},
  frame(dt){
    if(DEL.stage===0){if(MH.near(DEL.from[0],DEL.from[1],1.3)){DEL.stage=1;MH.remove(DEL.mk);DEL.box=carryMake(pizzaBox);DEL.mk=MH.marker(DEL.to[0],DEL.to[1]);
        const d=dist(P.x,P.z,DEL.to[0],DEL.to[1]);DEL.t=Math.round(d/WALK*1.6+15);MH.toast('Order up! Get it there before the timer runs out.')}
      else MH.hud('Order '+(DEL.n+1)+' of '+DEL.goal+': pick it up at the '+DEL.shop+' (follow the arrow)')}
    else{carryFollow(DEL.box);DEL.t-=dt;
      if(MH.near(DEL.to[0],DEL.to[1],1.3)){DEL.n++;MH.remove(DEL.box);MH.remove(DEL.mk);DEL.box=DEL.mk=null;
        if(DEL.n>=DEL.goal){MH.save('jobs.delivery.best',Math.max(DEL.n,MH.load('jobs.delivery.best',0)));missionDone('jobs.delivery','All 3 delivered, still hot! Tips in your shoes.')}
        else{MH.toast('Delivered! A nice tip.');DEL.stage=0;delNext()}}
      else if(DEL.t<=0){MH.toast('Too slow, the pizza went cold. Try that one again.');MH.remove(DEL.box);MH.remove(DEL.mk);DEL.box=DEL.mk=null;DEL.stage=0;delNext()}
      else MH.hud('Order '+(DEL.n+1)+' of '+DEL.goal+': deliver to the door with the arrow, '+Math.ceil(DEL.t)+' s left')}
  }});
function delNext(){
  const shops=ALLLOTS().filter(L=>L.fc&&L.fc.shop&&['pizza','deli','bodega'].includes(L.fc.shop));
  const S=nearest(shops.map(L=>[...lotFront(L),L]),P.x,P.z)[Math.floor(rr()*3)];DEL.from=[S[0],S[1]];DEL.shop=S[2].fc.shop;
  const homes=ALLLOTS().filter(L=>L.stoop&&L.nz!==0&&!L.apt);
  const ds=homes.map(L=>[...lotFront(L,0.4),L]).filter(h=>{const d=dist(h[0],h[1],S[0],S[1]);return d>18&&d<45});
  const H=ds[Math.floor(rr()*ds.length)]||homes.map(L=>[...lotFront(L,0.4)])[0];DEL.to=[H[0],H[1]];
  MH.remove(DEL.mk);DEL.mk=MH.marker(DEL.from[0],DEL.from[1]);
}

// =================== jobs.meters ===================
const MET={list:[],goal:4};
missionRegister({id:'jobs.meters',group:'Jobs',title:'Parking Meters',desc:'Find the expired meters and fill them, for kindness',
  objective:'Find a meter with a red flag, stand by it and tap',
  start(){const ms=(FI.meter||[]).map(o=>[o.x,o.z]);const pick=nearest(ms,P.x,P.z).slice(0,Math.min(MET.goal,ms.length));MET.goal=pick.length;
    MET.list=pick.map(([x,z])=>({x,z,flag:MH.card((g,W,H)=>{g.fillStyle='#d9483b';g.fillRect(W*0.1,H*0.15,W*0.8,H*0.55);g.strokeStyle=INKC;g.lineWidth=4;g.strokeRect(W*0.1,H*0.15,W*0.8,H*0.55);
      g.fillStyle='#fff';g.font='bold '+Math.round(W*0.2)+'px Georgia, serif';g.textAlign='center';g.fillText('EXPIRED',W/2,H*0.5)},0.42,0.22,x,z,{lift:1.02,px:220}),mk:MH.marker(x,z,0.5),done:false}))},
  stop(){for(const m of MET.list){MH.remove(m.flag);MH.remove(m.mk)}MET.list=[]},
  frame(){const left=MET.list.filter(m=>!m.done).length;const nb=MET.list.find(m=>!m.done&&MH.near(m.x,m.z,1.4));
    MH.hud(nb?'Tap to put a coin in this meter':'Expired meters left: '+left+' (follow the arrows)')},
  progressText(){return MH.load('jobs.meters.total',0)+' meters filled'}});
MH.onTap(()=>{const ms=MISSIONS.byId['jobs.meters'];if(MISSIONS.active!==ms)return false;
  const m=MET.list.find(q=>!q.done&&MH.near(q.x,q.z,1.4));if(!m)return false;
  m.done=true;MH.remove(m.flag);MH.remove(m.mk);MH.save('jobs.meters.total',MH.load('jobs.meters.total',0)+1);
  if(MET.list.every(q=>q.done))missionDone('jobs.meters','Every meter filled. Somewhere a driver smiles at a clean windshield.');else MH.toast('Clink! The meter has time again.');return true});

// =================== jobs.cross ===================
const CRS={n:0,goal:3,npc:null,trail:null,stage:0,from:null,to:null,mk:null};
function crsCorner(){   // a corner near the shoes and the corner straight across the street from it
  let best=null;for(const ax of AVE)for(const sz of SZ)for(const sx of [-1,1])for(const sg of [-1,1]){const x=ax+sx*(RD_HALF_A+1.3),z=sz+sg*(RD_HALF_S+1.0);
    const d=dist(x,z,P.x,P.z)+rr()*6;if(d>4&&(!best||d<best.d))best={d,from:[x,z],to:[x,sz-sg*(RD_HALF_S+1.0)]}}
  return best}
missionRegister({id:'jobs.cross',group:'Jobs',title:'Crossing Guard',desc:'Walk a neighbour across the street; they step right in your footsteps',
  objective:'Go to the neighbour waiting at the corner',
  start(){CRS.n=0;crsNext()},
  stop(){npcDrop(CRS.npc);CRS.npc=null;MH.remove(CRS.mk);CRS.mk=null},
  frame(dt){const N=CRS.npc;if(!N)return;
    if(CRS.stage===0){npcPlace(N,dt,CRS.from[0],CRS.from[1]);MH.hud('Crossing '+(CRS.n+1)+' of '+CRS.goal+': go to the neighbour at the corner');
      if(MH.near(CRS.from[0],CRS.from[1],1.2)){CRS.stage=1;CRS.trail=trailMake();CRS.trail.pts=[[CRS.from[0],CRS.from[1]],[P.x,P.z]];MH.remove(CRS.mk);CRS.mk=MH.marker(CRS.to[0],CRS.to[1]);MH.toast('"Lead the way, dear. I\'ll step where you step."')}}
    else{trailPush(CRS.trail);const [x,z,hx,hz]=trailAt(CRS.trail,0.9);npcPlace(N,dt,x,z,hx,hz);CRS.np=[x,z];
      MH.hud('Walk them across to the arrow. Cars wait for you both.');
      if(dist(x,z,CRS.to[0],CRS.to[1])<1.3){CRS.n++;MH.remove(CRS.mk);CRS.mk=null;
        if(CRS.n>=CRS.goal){missionDone('jobs.cross','Three safe crossings. "Thank you, young shoes!"')}else{MH.toast('Safely across! Another neighbour is waiting.');npcDrop(CRS.npc);CRS.npc=null;crsNext()}}}
  },progressText(){return ''}});
function crsNext(){const c=crsCorner();CRS.from=c.from;CRS.to=c.to;CRS.stage=0;CRS.npc=npcMake(32);CRS.np=c.from;MH.remove(CRS.mk);CRS.mk=MH.marker(c.from[0],c.from[1])}
// the cars wait for the neighbour too: they treat the neighbour like the shoes standing in the road
{const _sg=scribbleGap;scribbleGap=function(c){let g=_sg(c);if(MISSIONS.active&&MISSIONS.active.id==='jobs.cross'&&CRS.stage===1&&CRS.np){const sx=P.x,sz=P.z;P.x=CRS.np[0];P.z=CRS.np[1];try{g=Math.min(g,_sg(c))}finally{P.x=sx;P.z=sz}}return g}}

// =================== jobs.pigeons ===================
const PIG={t:0,dur:40,slices:8,bite:0,npc:null,pizza:null,birds:[],grp:null,spot:null,ft:0};
missionRegister({id:'jobs.pigeons',group:'Jobs',title:'Keep Pigeons Away',desc:'Someone is eating pizza; keep the pigeons off it for 40 seconds',
  objective:'Run at the pigeons to scare them off the pizza',
  start(){const sp=MH.sidewalkSpots(1,Math.floor(rr()*999)+3);const s=nearest(MH.sidewalkSpots(12,7).concat(sp),P.x+4,P.z)[0];PIG.spot=s;
    PIG.npc=npcMake(2);PIG.pizza=MH.card((g,W,H)=>{g.fillStyle='#e7b739';g.beginPath();g.moveTo(W*0.1,H*0.2);g.lineTo(W*0.9,H*0.2);g.lineTo(W/2,H*0.9);g.closePath();g.fill();g.strokeStyle=INKC;g.lineWidth=4;g.stroke();
      g.fillStyle='#c25b4a';for(const [x,y] of [[0.35,0.32],[0.6,0.35],[0.5,0.55]]){g.beginPath();g.arc(W*x,H*y,W*0.07,0,7);g.fill();g.stroke()}},0.3,0.26,s[0]+0.45,s[1],{lift:0.02});
    PIG.t=0;PIG.slices=8;PIG.bite=0;
    // six of his birds (not the ones with their own personalities) make a group at the pizza
    PIG.birds=pigeons.filter(b=>!(b.k in BIRD_ACTS)&&!b.bh).sort((a,b2)=>dist(a.x,a.z,s[0],s[1])-dist(b2.x,b2.z,s[0],s[1])).slice(0,6);
    for(const b of PIG.birds){if(dist(b.x,b.z,s[0],s[1])<=14)continue;for(let k=0;k<40;k++){const a=rr()*Math.PI*2,r=6+rr()*7,q={x:s[0]+Math.sin(a)*r,z:s[1]+Math.cos(a)*r};if(walkable(q.x,q.z)){b.x=q.x;b.z=q.z;break}}}   // the nearest birds, brought round the corner so they come quickly
    PIG.grp={x:s[0]+0.45,z:s[1],mem:PIG.birds};for(const b of PIG.birds){b.grp=PIG.grp;b.grpFly=false}
    PIG.ft=FLOCK.t;FLOCK.t=1e9},
  stop(){npcDrop(PIG.npc);PIG.npc=null;MH.remove(PIG.pizza);PIG.pizza=null;FLOCK.t=Math.min(PIG.ft||5,5)},
  frame(dt){if(!PIG.npc)return;npcPlace(PIG.npc,dt,PIG.spot[0],PIG.spot[1]);PIG.t+=dt;PIG.grp.x=PIG.spot[0]+0.45;PIG.grp.z=PIG.spot[1];
    const at=PIG.birds.some(b=>b.flee<=0&&dist(b.x,b.z,PIG.grp.x,PIG.grp.z)<1.4);
    if(at){PIG.bite+=dt;if(PIG.bite>2.2){PIG.bite=0;PIG.slices--;MH.toast('A pigeon got a bite!')}}else PIG.bite=Math.max(0,PIG.bite-dt);
    if(PIG.slices<=0){missionDone('jobs.pigeons','The pigeons ate the whole pizza. Try again!');MISSIONS.byId['jobs.pigeons'].state='idle';MH.save('done.jobs.pigeons',false);tasksRender();return}
    if(PIG.t>=PIG.dur){missionDone('jobs.pigeons','Pizza saved! "Here, have the crust."');return}
    MH.hud('Pizza left: '+'●'.repeat(PIG.slices)+'  ·  '+Math.ceil(PIG.dur-PIG.t)+' s to go')},
  progressText(){return ''}});

// =================== jobs.airbnb ===================
const BNB={guest:0,goal:3,messes:[],door:null,mk:null,t:0};
const MESS_SPOTS=[[-2.6,1.2],[2.8,-1.6],[0.5,-2.4],[3.2,1.8],[-3.4,-1.8],[1.4,2.4]];
function messDraw(k){return (g,W,H)=>{g.strokeStyle=INKC;g.lineWidth=4;
  if(k===0){g.fillStyle='#c25b4a';g.beginPath();g.ellipse(W/2,H*0.7,W*0.35,H*0.18,0,0,7);g.fill();g.stroke();g.fillStyle='#f3e3c3';g.fillRect(W*0.3,H*0.55,W*0.15,H*0.2)}       // a pile of socks
  else if(k===1){g.fillStyle='#e3c08a';g.fillRect(W*0.15,H*0.5,W*0.7,H*0.35);g.strokeRect(W*0.15,H*0.5,W*0.7,H*0.35);g.beginPath();g.moveTo(W*0.15,H*0.5);g.lineTo(W*0.3,H*0.2);g.lineTo(W*0.95,H*0.25);g.lineTo(W*0.85,H*0.5);g.fillStyle='#ecd6aa';g.fill();g.stroke()}  // an open pizza box
  else{for(let i=0;i<3;i++){g.fillStyle='#f4f1ea';g.beginPath();g.arc(W*(0.3+i*0.2),H*(0.7-((i%2)*0.1)),W*0.12,0,7);g.fill();g.stroke()}}}}   // crumpled paper
missionRegister({id:'jobs.airbnb',group:'Jobs',title:'Run an Airbnb',desc:'Your parlour is an Airbnb: tidy up before each of three guests arrives',
  objective:'Go to your Airbnb (the arrow) and tidy up inside',
  start(){BNB.guest=0;BNB.t=0;const d=nearest(INTERIOR.doors.map(o=>[o.x,o.z,o]),P.x,P.z)[0];BNB.door=d&&d[2];if(!BNB.door){MH.toast('No Airbnb door found');missionStop();return}
    BNB.mk=MH.marker(BNB.door.x+BNB.door.nx*0.2,BNB.door.z+BNB.door.nz*0.2,BNB.door.y-surfaceY(BNB.door.x,BNB.door.z));bnbMess()},
  stop(){for(const m of BNB.messes)MH.remove(m.mesh);BNB.messes=[];MH.remove(BNB.mk);BNB.mk=null},
  frame(dt){const inside=INTERIOR.on&&INTERIOR.roomKey==='parlour';
    if(inside){const R=INTERIOR.room;for(const m of BNB.messes){if(m.done)continue;if(!m.mesh||m.mesh.parent!==R.group){MH.remove(m.mesh);m.mesh=MH.card(messDraw(m.k),0.8,0.52,R.group.position.x+m.x,R.group.position.z+m.z,{y:INTERIOR.O.y,parent:INTERIOR.scene,billboard:false});m.mesh.position.set(m.x,0,m.z);R.group.add(m.mesh)}}
      if(BNB.mk)BNB.mk.visible=false;const left=BNB.messes.filter(m=>!m.done).length;MH.hud('Guest '+(BNB.guest+1)+' of '+BNB.goal+' arrives soon: tidy '+left+' more (tap each mess)')}
    else{if(BNB.mk)BNB.mk.visible=true;MH.hud('Guest '+(BNB.guest+1)+' of '+BNB.goal+': go into your Airbnb (the arrow) and tidy up')}
    BNB.t+=dt},
  progressText(){return MH.load('jobs.airbnb.stars',0)+' ★ earned'}});
function bnbMess(){for(const m of BNB.messes)MH.remove(m.mesh);const s=MESS_SPOTS.slice().sort(()=>rr()-0.5).slice(0,3);BNB.messes=s.map(([x,z],i)=>({x,z,k:(i+BNB.guest)%3,mesh:null,done:false}))}
MH.onTap(ray=>{if(MISSIONS.active!==MISSIONS.byId['jobs.airbnb']||!INTERIOR.on)return false;
  for(const m of BNB.messes){if(m.done||!m.mesh)continue;if(MH.rayHits(m.mesh,ray)){m.done=true;MH.remove(m.mesh);m.mesh=null;
    if(BNB.messes.every(q=>q.done)){BNB.guest++;const stars=BNB.t<60?3:BNB.t<120?2:1;MH.save('jobs.airbnb.stars',MH.load('jobs.airbnb.stars',0)+stars);
      if(BNB.guest>=BNB.goal)missionDone('jobs.airbnb','Three happy guests. Your listing is a Superhost!');else{MH.toast('A guest checked in and left '+'★'.repeat(stars)+'. Next guest coming...');BNB.t=0;bnbMess()}}
    else MH.toast('Tidied!');return true}}return false});

// =================== jobs.dogwalk ===================
const DOG={stage:0,home:null,dog:null,trail:null,leash:null,mk:null,park:null};
function dogDraw(g,W,H){g.strokeStyle=INKC;g.lineWidth=4;g.fillStyle='#d9a45f';g.beginPath();g.ellipse(W*0.45,H*0.55,W*0.28,H*0.18,0,0,7);g.fill();g.stroke();   // body
  g.beginPath();g.arc(W*0.75,H*0.38,H*0.16,0,7);g.fill();g.stroke();g.fillStyle='#8a5a33';g.beginPath();g.ellipse(W*0.68,H*0.36,W*0.05,H*0.12,0.4,0,7);g.fill();g.stroke();  // head, ear
  g.fillStyle=INKC;g.beginPath();g.arc(W*0.8,H*0.35,3,0,7);g.fill();g.beginPath();g.arc(W*0.9,H*0.42,4,0,7);g.fill();
  for(const x of [0.3,0.4,0.55,0.62]){g.beginPath();g.moveTo(W*x,H*0.68);g.lineTo(W*x,H*0.92);g.stroke()}g.beginPath();g.moveTo(W*0.18,H*0.5);g.quadraticCurveTo(W*0.06,H*0.3,W*0.12,H*0.22);g.stroke()}
missionRegister({id:'jobs.dogwalk',group:'Jobs',title:'Dog Walker',desc:'Pick up a dog, walk it to the park and bring it home',
  objective:'Pick up the dog at the arrow',
  start(){const homes=ALLLOTS().filter(L=>L.stoop&&L.nz!==0&&!L.apt).map(L=>lotFront(L,0.6));DOG.home=nearest(homes,P.x,P.z)[2];DOG.stage=0;
    DOG.dog=MH.card(dogDraw,0.55,0.36,DOG.home[0],DOG.home[1],{billboard:true});DOG.mk=MH.marker(DOG.home[0],DOG.home[1]);DOG.park=[PARK_X0+3,Math.max(PARK_Z0+5,Math.min(PARK_Z1-5,P.z))]},
  stop(){MH.remove(DOG.dog);MH.remove(DOG.mk);if(DOG.leash)scene.remove(DOG.leash);DOG.dog=DOG.mk=DOG.leash=null},
  frame(dt){if(!DOG.dog)return;
    if(DOG.stage===0){MH.hud('Pick up the dog at the arrow');if(MH.near(DOG.home[0],DOG.home[1],1.2)){DOG.stage=1;DOG.trail=trailMake();MH.remove(DOG.mk);DOG.mk=MH.marker(DOG.park[0],DOG.park[1]);
      DOG.leash=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0x1a1a1a}));scene.add(DOG.leash);MH.toast('Woof! Off to the park.')}return}
    trailPush(DOG.trail);const [x,z]=trailAt(DOG.trail,0.75);const hop=Math.abs(Math.sin(performance.now()/120))*0.04;DOG.dog.position.set(x,surfaceY(x,z)+hop,z);
    const lp=DOG.leash.geometry.attributes.position;lp.setXYZ(0,P.x,P.y+0.12,P.z);lp.setXYZ(1,x,surfaceY(x,z)+0.25,z);lp.needsUpdate=true;
    if(DOG.stage===1){MH.hud('Walk the dog to the park (the arrow)');if(P.x>PARK_X0+1||MH.near(DOG.park[0],DOG.park[1],2)){DOG.stage=2;MH.remove(DOG.mk);DOG.mk=MH.marker(DOG.home[0],DOG.home[1]);MH.toast('The dog loves the park! Now take it home.')}}
    else{MH.hud('Bring the dog home (the arrow)');if(MH.near(DOG.home[0],DOG.home[1],1.2)){MH.save('jobs.dogwalk.walks',MH.load('jobs.dogwalk.walks',0)+1);missionDone('jobs.dogwalk','Home again. A very happy, very sleepy dog.')}}},
  progressText(){return MH.load('jobs.dogwalk.walks',0)+' walks'}});

// =================== ART: graffiti on the hoardings, using his sticker sheet ===================
const GT_RECTS=__GT_R__, GT_SIZE=[__GT_AW__,__GT_AH__];
const GRF={spots:[],done:0,goal:3};
function hoardings(){const B=ENV_FBUF.f12;if(!B)return [];const out=[];for(let i=0;i<B.p.length;i+=12){const x0=B.p[i],z0=B.p[i+2],x1=B.p[i+3],z1=B.p[i+5],y0=B.p[i+1],h=B.p[i+7]-B.p[i+4];out.push({x:(x0+x1)/2,z:(z0+z1)/2,ux:x1-x0,uz:z1-z0,y:y0,h})}return out}
missionRegister({id:'art.graffiti',group:'Art',title:'Graffiti',desc:'Paint pieces on the board fences round the empty lots; 3 pieces get you into a group show',
  objective:'Go to a board fence with an arrow, stand by it and tap to paint',
  start(){GRF.done=0;const hs=nearest(hoardings().map(h=>[h.x,h.z,h]),P.x,P.z).filter((h,i,a)=>a.slice(0,i).every(o=>dist(o[0],o[1],h[0],h[1])>6)).slice(0,5);
    GRF.spots=hs.map(([x,z,h])=>({h,mk:MH.marker(x,z,0.5),done:false}))},
  stop(){for(const s of GRF.spots)MH.remove(s.mk);GRF.spots=[]},
  frame(dt){const nb=GRF.spots.find(s=>!s.done&&MH.near(s.h.x,s.h.z,2.4));MH.hud(nb?'Tap to paint!':'Pieces painted: '+GRF.done+' of '+GRF.goal+' (follow the arrows to the board fences)');
    for(const s of GRF.spots)if(s.piece&&s.grow<1){s.grow=Math.min(1,s.grow+dt*1.5);const e=1-Math.pow(1-s.grow,3);s.piece.scale.set(e,e,1);s.piece.material.opacity=e}},
  progressText(){return MH.load('art.pieces',0)+' pieces · '+MH.load('art.invites',0)+' invites'}});
MH.onTap(()=>{if(MISSIONS.active!==MISSIONS.byId['art.graffiti'])return false;
  const s=GRF.spots.find(q=>!q.done&&MH.near(q.h.x,q.h.z,2.4));if(!s)return false;
  const tex=GRAFFITI_TOWN.mesh.material.map;if(!tex)return true;
  const WIDE=GT_RECTS.filter(q=>q[2]/q[3]>1.15), R=(WIDE.length?WIDE:GT_RECTS)[Math.floor(rr()*(WIDE.length||GT_RECTS.length))],   // the wider pieces fill a low board fence best
    k=Math.min(1.5/R[2],s.h.h*0.9/R[3]), w=R[2]*k, hh=R[3]*k;   // his piece, kept to its own shape
  const g=new THREE.PlaneGeometry(w,hh);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(R[0]+uv.getX(i)*R[2])/GT_SIZE[0],1-(R[1]+(1-uv.getY(i))*R[3])/GT_SIZE[1]);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.05,depthWrite:true,opacity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.renderOrder=5;   // after the board fence, so the fence never paints over it
  const L=Math.hypot(s.h.ux,s.h.uz),nx=-s.h.uz/L,nz=s.h.ux/L, side=((P.x-s.h.x)*nx+(P.z-s.h.z)*nz)>0?1:-1;
  m.position.set(s.h.x+nx*side*0.06,s.h.y+s.h.h*0.5,s.h.z+nz*side*0.06);m.rotation.y=Math.atan2(nx*side,nz*side);m.scale.set(0.01,0.01,1);m.userData.seeFlat=true;scene.add(m);
  s.piece=m;s.grow=0;s.done=true;MH.remove(s.mk);GRF.done++;MH.save('art.pieces',MH.load('art.pieces',0)+1);
  if(GRF.done>=GRF.goal){MH.save('art.invites',MH.load('art.invites',0)+1);missionDone('art.graffiti','Your pieces got noticed: you\'re invited to a group show! (Start "Group Shows")')}
  else MH.toast('Psssht! A fresh piece.');return true});

// =================== ART: group shows at the gallery ===================
const SHW={target:null,mk:null,party:[],pt:0};
missionRegister({id:'art.shows',group:'Art',title:'Group Shows',desc:'Take an invite to the gallery; five group shows earn a solo show',
  objective:'Go to the gallery with the arrow',
  start(){if(MH.load('art.invites',0)<=0){MH.toast('You need an invite first: paint 3 graffiti pieces.');missionStop();return}
    const gal=ALLLOTS().filter(L=>L.fc&&L.fc.shop==='gallery').map(L=>lotFront(L));SHW.target=nearest(gal,P.x,P.z)[0];SHW.mk=MH.marker(SHW.target[0],SHW.target[1])},
  stop(){MH.remove(SHW.mk);SHW.mk=null;for(const c of SHW.party)MH.remove(c);SHW.party=[]},
  frame(dt){if(!SHW.target)return;
    if(SHW.pt>0){SHW.pt-=dt;for(const c of SHW.party){c.position.y+=dt*0.4;c.rotation.z+=dt*2}if(SHW.pt<=0){for(const c of SHW.party)MH.remove(c);SHW.party=[]}}
    const n=MH.load('art.shows',0);MH.hud('Group shows: '+n+' of 5. Bring your invite to the gallery (the arrow).');
    if(MH.near(SHW.target[0],SHW.target[1],1.4)&&SHW.mk){MH.remove(SHW.mk);SHW.mk=null;MH.save('art.invites',MH.load('art.invites',0)-1);const nn=n+1;MH.save('art.shows',nn);
      for(let i=0;i<14;i++){const a=rr()*Math.PI*2;SHW.party.push(MH.card((g,W,H)=>{g.fillStyle=['#f29cc0','#8fc9ea','#f2d35c','#9fd18a'][i%4];g.fillRect(2,2,W-4,H-4)},0.08,0.05,P.x+Math.cos(a)*0.8,P.z+Math.sin(a)*0.8,{lift:0.6+rr()*0.8}))}SHW.pt=2.5;
      if(nn>=5&&!MH.load('art.solo',false)){MH.save('art.solo',true);missionDone('art.shows','Fifth group show... and the gallery offers you a SOLO SHOW! Your name on the window.')}
      else missionDone('art.shows','Your work is up in a group show! ('+nn+' of 5)')}},
  progressText(){return MH.load('art.shows',0)+' of 5 shows'+(MH.load('art.solo',false)?' · solo show!':'')}});

// =================== ART: the sketchbook ===================
MH.addItem({id:'spraycan',name:'Spray can',desc:'The muralist\'s spare can, for filling your sketchbook.',draw:x=>{x.fillStyle='#c25b4a';x.fillRect(22,18,20,38);x.strokeStyle=INKC;x.lineWidth=3;x.strokeRect(22,18,20,38);x.fillStyle='#ddd';x.fillRect(26,8,12,10);x.strokeRect(26,8,12,10);x.fillStyle='#f2d35c';x.fillRect(22,30,20,10)}});
const SK={spots:[],goal:5,need:5};
function sketchSpots(){const S=[];
  for(const w of GRAFFITI_TOWN.paintings||[]){const [axis,sign,c,a]=w;S.push(axis===0?[a,c+sign*3.5]:[c+sign*3.5,a])}
  if(TREEHOUSE.pit)S.push([TREEHOUSE.pit[0]+2.5,TREEHOUSE.pit[1]]);S.push([SCH_CX,SCH_Z0-4]);if(PIER)S.push([PIER.x,PIER.z1-2]);S.push([-111.15,9]);
  return S}
function pagesLoad(){return MH.load('art.sketchpages',[])}
function snapPage(){const W=rt.width,H=rt.height,buf=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);
  const src=document.createElement('canvas');src.width=W;src.height=H;const sg=src.getContext('2d');const id=sg.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((H-1-y)*W+x)*4,o=(y*W+x)*4,l=buf[i]*0.3+buf[i+1]*0.59+buf[i+2]*0.11,v=l<80?40:l<150?120:l<205?195:250;id.data[o]=v;id.data[o+1]=v*0.97;id.data[o+2]=v*0.9;id.data[o+3]=255}
  sg.putImageData(id,0,0);const pg=document.createElement('canvas');pg.width=240;pg.height=170;const g=pg.getContext('2d');g.fillStyle='#f6f1e4';g.fillRect(0,0,240,170);
  g.drawImage(src,W*0.1,H*0.1,W*0.8,H*0.8,10,10,220,150);g.strokeStyle=INKC;g.lineWidth=3;g.strokeRect(10,10,220,150);return pg.toDataURL('image/jpeg',0.6)}
missionRegister({id:'art.sketchbook',group:'Art',title:'Sketchbook',desc:'Sketch 5 interesting places; the muralist trades a spray can for a full sketchbook',
  objective:'Go to a spot with an arrow and tap to sketch it',
  start(){const done=pagesLoad().length;SK.need=Math.max(0,SK.goal-done);const sp=nearest(sketchSpots(),P.x,P.z).slice(0,6);SK.spots=sp.map(([x,z])=>({x,z,mk:MH.marker(x,z),done:false}))},
  stop(){for(const s of SK.spots)MH.remove(s.mk);SK.spots=[]},
  frame(){const n=pagesLoad().length;const nb=SK.spots.find(s=>!s.done&&MH.near(s.x,s.z,3));
    MH.hud(n>=SK.goal?'Sketchbook full! Find the painter mouse in the cemetery and talk to them.':nb?'Tap to sketch this view':'Pages: '+n+' of '+SK.goal+' (follow the arrows)')},
  progressText(){return pagesLoad().length+' of 5 pages'+(MH.has('spraycan')?' · spray can':'')}});
MH.onTap(()=>{if(MISSIONS.active!==MISSIONS.byId['art.sketchbook'])return false;
  const s=SK.spots.find(q=>!q.done&&MH.near(q.x,q.z,3));if(!s)return false;
  s.done=true;MH.remove(s.mk);const hid=MH._cards.filter(c=>c.userData.bob&&c.visible);hid.forEach(c=>c.visible=false);   // the arrows stay out of the drawing
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const pages=pagesLoad();pages.push(snapPage());hid.forEach(c=>c.visible=true);MH.save('art.sketchpages',pages.slice(-12));sketchShow();
    MH.toast(pages.length>=SK.goal?'Sketchbook full! The painter in the cemetery might want to see it.':'Sketched! Page '+pages.length)}));return true});
// the painter (cast 53, "pardon the paint on my paws") trades a spray can for a full sketchbook
MH.onTalk(key=>{if(key!==53)return null;if(MH.load('art.spraygiven',false))return null;if(pagesLoad().length<SK.goal)return 'A sketchbook? Fill five pages and show me!';
  MH.save('art.spraygiven',true);MH.give('spraycan');setTimeout(()=>{if(MISSIONS.active===MISSIONS.byId['art.sketchbook'])missionDone('art.sketchbook','The painter gave you a spray can!');else MH.toast('The painter gave you a spray can!')},50);
  return 'Look at these pages! You have the eye. Here, take my spare spray can.'});
// the sketchbook viewer: a button appears once there's a page
const skBtn=document.createElement('button');skBtn.textContent='SKETCH';skBtn.style.cssText='position:fixed;top:144px;left:16px;width:56px;height:56px;border-radius:50%;border:none;background:#4a4440;color:#fcfaf4;font:bold 10px Georgia,serif;cursor:pointer;z-index:9;opacity:.92;display:none';document.body.appendChild(skBtn);
const skPanel=document.createElement('div');skPanel.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;width:min(560px,92vw);max-height:84vh;overflow:auto;padding:16px 24px;border:2px solid #1a1a1a;border-radius:16px;background:#f6f1e4;font:15px Georgia,serif;z-index:30';document.body.appendChild(skPanel);
function sketchShow(){skBtn.style.display=pagesLoad().length?'block':'none'}
skBtn.addEventListener('pointerdown',e=>e.stopPropagation());skPanel.addEventListener('pointerdown',e=>e.stopPropagation());
skBtn.addEventListener('click',e=>{e.stopPropagation();if(skPanel.style.display==='block'){skPanel.style.display='none';return}
  skPanel.innerHTML='<b style="font-size:18px">Sketchbook</b> <button style="float:right;border:2px solid #1a1a1a;border-radius:50%;width:32px;height:32px;background:#fcfaf4">✕</button><div style="display:flex;flex-wrap:wrap;gap:16px;margin-top:16px"></div>';
  skPanel.querySelector('button').onclick=()=>{skPanel.style.display='none'};const box=skPanel.querySelector('div');for(const u of pagesLoad()){const im=new Image();im.src=u;im.style.width='240px';box.appendChild(im)}skPanel.style.display='block'});
sketchShow();
globalThis.JOBS_ART={DEL,MET,CRS,PIG,BNB,DOG,GRF,SHW,SK,posters,hoardings,snapPage};
})();
