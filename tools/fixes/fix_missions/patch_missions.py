# Owner (20 Dec): the missions list — "we can start these from a debug style tasks list". The shared frame every mission plugs into:
#  - MISSIONS: a registry, with a stub for every mission on his list (shown as "planned" until it's built);
#  - a Tasks button (top left, under Home) opens the debug list, grouped as on his list, each with Start / Stop and its state;
#  - a mission HUD (title, objective, progress) at the top, a toast, saved progress (localStorage, safe if it fails);
#  - MH, the helpers a mission uses: hud, toast, near, markers over targets, billboard cards drawn on a canvas, taps on the world,
#    talk lines, inventory items, a walking-speed multiplier, spots on the sidewalks, a seeded random.
#  Missions are added by later steps at the /*MISSION_SLOT*/ marker (each step keeps the marker), so they can be applied in any order.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# walking speed can be changed by a mission (gum underfoot, a wagon ride...)
rep("    P.x+=fx*WALK*dir*dt/SUB; P.z+=fz*WALK*dir*dt/SUB;","    P.x+=fx*WALK*(globalThis.WALK_MUL||1)*dir*dt/SUB; P.z+=fz*WALK*(globalThis.WALK_MUL||1)*dir*dt/SUB;   // MISSIONS: WALK_MUL")
js=r'''
// ---- MISSIONS (fix_missions): the registry, the debug Tasks list, the mission HUD and the helpers every mission uses ----
const MISSION_GROUPS=['Cleanup','Find','Collectables','Customization','Rideables','Subway','Physical Activity','Jobs','Sports','Scavenger Hunt','Art'];
const MISSIONS={list:[],byId:{},active:null,talkHooks:[],tapHooks:[],stepHooks:[]};
globalThis.MISSIONS=MISSIONS;
// the owner's list, as stubs: a mission step replaces its stub by registering the same id
[['cleanup.gum','Cleanup','Gum Cleanup','Walk around stepping in gum'],['cleanup.tag','Cleanup','Tag Cleanup','Wash graffiti tags off walls'],
 ['find.tooth','Find','Missing Tooth','A neighbour lost a tooth: help find it'],['find.bottle','Find','Message in a Bottle','A pen pal, and one day a boat to go and meet them'],
 ['collect.decor','Collectables','Shoe Decorations','Laces, patches, stickers, glitter, marker drawings, pins'],['collect.photo','Collectables','Graffiti Photos','Photograph graffiti for your inspiration book'],
 ['custom.sheet','Customization','Bedsheet Ghost','Wear a bedsheet and look like a ghost'],['custom.villager','Customization','Lend Your Shoes','Villagers wear your shoes and you play as them (on hold)'],
 ['custom.shoes','Customization','Different Shoes','Change your shoes'],['custom.socks','Customization','Fun Socks','Fun socks'],
 ['ride.scooter','Rideables','Scooter','Ride a scooter'],['ride.bike','Rideables','Bike','Ride a bike'],['ride.skate','Rideables','Skateboard','Ride a skateboard'],['ride.wagon','Rideables','Wagon','Someone pulls you around'],
 ['subway.explore','Subway','Explore the Subway','Go down into the subway'],
 ['phys.track','Physical Activity','Track Mile','Run a mile at the track'],['phys.marathon','Physical Activity','Marathon Training','Train for a marathon'],
 ['phys.rope','Physical Activity','Jump Rope Goal','Enough jumps in a row earns something'],['phys.skatepark','Physical Activity','Skatepark','The skatepark'],
 ['jobs.delivery','Jobs','Food Deliveries','Deliver food (from the wanted posters)'],['jobs.meters','Jobs','Parking Meters','Fill people\'s meters, for kindness'],
 ['jobs.cross','Jobs','Crossing Guard','Help old people cross the street: they go in your shoes'],['jobs.pigeons','Jobs','Keep Pigeons Away','Shoo pigeons from people eating pizza'],
 ['jobs.airbnb','Jobs','Run an Airbnb','Run an Airbnb'],['jobs.dogwalk','Jobs','Dog Walker','Walk the neighbourhood dogs'],
 ['sports.soccer','Sports','Soccer','Beat the neighbourhood kids at soccer'],
 ['hunt.butterfly','Scavenger Hunt','Butterfly Chalk','Run over the chalk butterflies and they fly away'],['hunt.pets','Scavenger Hunt','Missing Pets','Find missing cats and dogs'],
 ['art.graffiti','Art','Graffiti','Make art pieces to get into a group show'],['art.shows','Art','Group Shows','Five group shows earn a solo show'],['art.sketchbook','Art','Sketchbook','Fill a sketchbook to earn a spray can from the muralist']
].forEach(([id,group,title,desc])=>{const m={id,group,title,desc,planned:true,state:'idle'};MISSIONS.list.push(m);MISSIONS.byId[id]=m});
function decorApplyHidden(){const d=globalThis.MF_DECOR;if(!d)return;const h=MH.load('decor.hidden',[]);for(const o of d.onShoes)o.mesh.visible=!h.includes(o.id)}
function missionRegister(m){
  const old=MISSIONS.byId[m.id];m.state='idle';m.planned=false;if(!m.group&&old)m.group=old.group;
  if(old){const i=MISSIONS.list.indexOf(old);MISSIONS.list[i]=m}else MISSIONS.list.push(m);MISSIONS.byId[m.id]=m;
  if(m.setup)try{m.setup(MH)}catch(e){console.warn('mission setup',m.id,e)}
  return m;
}
function missionStart(id){
  const m=MISSIONS.byId[id];if(!m||m.planned)return;
  if(MISSIONS.active&&MISSIONS.active!==m)missionStop();
  MISSIONS.active=m;m.state='active';missionHud(m.title,m.objective||m.desc||'');
  try{m.start&&m.start(MH)}catch(e){console.warn('mission start',id,e)}
  tasksRender();
}
function missionStop(){const m=MISSIONS.active;if(!m)return;try{m.stop&&m.stop(MH)}catch(e){}if(m.state==='active')m.state='idle';MISSIONS.active=null;missionHud(null);tasksRender()}
function missionDone(id,msg){const m=MISSIONS.byId[id];if(!m)return;try{m.stop&&m.stop(MH)}catch(e){}m.state='done';MH.save('done.'+id,true);if(MISSIONS.active===m){MISSIONS.active=null;missionHud(null)}
  MH.toast(msg||('Done: '+m.title));missionCelebrate(m.title);tasksRender()}
// ---- the HUD: title, objective, progress ----
const missionCSS=document.createElement('style');missionCSS.textContent=`
#mHud{position:fixed;top:16px;left:50%;transform:translateX(-50%);display:none;min-width:200px;max-width:min(440px,80vw);padding:8px 40px 8px 16px;border:2px solid #1a1a1a;border-radius:12px;background:rgba(252,250,244,.95);font:15px Georgia,serif;z-index:9;text-align:center}
#mHud b{display:block;font-size:16px;margin-bottom:2px}#mHud .x{position:absolute;right:8px;top:8px;width:24px;height:24px;border:2px solid #1a1a1a;border-radius:50%;background:#fcfaf4;font:bold 13px Georgia,serif;cursor:pointer;line-height:18px;padding:0}
#tasksBtn{position:fixed;top:80px;left:16px;width:56px;height:56px;border-radius:50%;border:none;background:#4a4440;color:#fcfaf4;font:bold 11px Georgia,serif;cursor:pointer;z-index:9;opacity:.92}
#tasksPanel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;width:min(560px,92vw);max-height:84vh;overflow:auto;padding:16px 24px;border:2px solid #1a1a1a;border-radius:16px;background:rgba(252,250,244,.97);font:15px Georgia,serif;z-index:30}
#tasksPanel h2{margin:0 0 8px;font-size:20px}#tasksPanel h3{margin:16px 0 4px;font-size:16px;border-bottom:2px solid #1a1a1a}
#tasksPanel .row{display:flex;align-items:center;gap:8px;padding:4px 0}#tasksPanel .row span{flex:1}#tasksPanel .row small{display:block;opacity:.65;font-size:12px}
#tasksPanel .chip{font-size:11px;padding:2px 8px;border:1.5px solid #1a1a1a;border-radius:8px}#tasksPanel button.go{font:13px Georgia,serif;padding:4px 12px;border:2px solid #1a1a1a;border-radius:8px;background:#f2d35c;cursor:pointer}
#tasksPanel .close{position:absolute;right:16px;top:16px;width:32px;height:32px;border:2px solid #1a1a1a;border-radius:50%;background:#fcfaf4;font:bold 16px Georgia,serif;cursor:pointer}`;
document.head.appendChild(missionCSS);
const mHud=document.createElement('div');mHud.id='mHud';document.body.appendChild(mHud);
function missionHud(title,text){if(!title){mHud.style.display='none';return}mHud.innerHTML='';const b=document.createElement('b');b.textContent=title;mHud.appendChild(b);
  const t=document.createElement('div');t.className='t';t.textContent=text||'';mHud.appendChild(t);
  const x=document.createElement('button');x.className='x';x.textContent='✕';x.title='Stop this mission';x.onclick=e=>{e.stopPropagation();missionStop()};mHud.appendChild(x);mHud.style.display='block'}
// ---- the debug Tasks list ----
const tasksBtn=document.createElement('button');tasksBtn.id='tasksBtn';tasksBtn.textContent='TASKS';document.body.appendChild(tasksBtn);
const tasksPanel=document.createElement('div');tasksPanel.id='tasksPanel';document.body.appendChild(tasksPanel);
tasksBtn.addEventListener('pointerdown',e=>e.stopPropagation());
tasksBtn.addEventListener('click',e=>{e.stopPropagation();tasksPanel.style.display=tasksPanel.style.display==='block'?'none':'block';tasksRender()});
tasksPanel.addEventListener('pointerdown',e=>e.stopPropagation());
function tasksRender(){
  if(tasksPanel.style.display!=='block')return;tasksPanel.innerHTML='';
  const h=document.createElement('h2');h.textContent='Missions (debug list)';tasksPanel.appendChild(h);
  const c=document.createElement('button');c.className='close';c.textContent='✕';c.onclick=()=>{tasksPanel.style.display='none'};tasksPanel.appendChild(c);
  // owner: "make a take off and put on collectables in the task menu": what you've collected, each with Put on / Take off
  {const rows=[];
   const dec=globalThis.MF_DECOR, found=MH.load('decor.found',[]), hidden=MH.load('decor.hidden',[]), names={laces:'Rainbow laces',patch:'Smiley patch',sticker:'Star sticker',glitter:'Glitter',marker:'Marker doodle',pin:'Button pin'};
   if(dec)for(const id of found){const on=!hidden.includes(id);rows.push([names[id]||id,on,()=>{const h=MH.load('decor.hidden',[]);const i=h.indexOf(id);if(i>=0)h.splice(i,1);else h.push(id);MH.save('decor.hidden',h);decorApplyHidden()}])}
   const W=globalThis.WARDROBE;
   if(W&&W.sheetFound&&globalThis.WARDROBE_SHEET)rows.push(['Bedsheet',!!W.sheet,()=>{if(W.sheet)WARDROBE_SHEET.off(true);else WARDROBE_SHEET.on()}]);
   if(rows.length||(W&&globalThis.WARDROBE_SOCK_NAMES)){const g=document.createElement('h3');g.textContent='Your things';tasksPanel.appendChild(g);
     for(const [name,on,flip] of rows){const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent=name;r.appendChild(sp);
       const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=on?'wearing':'off';ch.style.background=on?'#9fd18a':'#fcfaf4';r.appendChild(ch);
       const b=document.createElement('button');b.className='go';b.textContent=on?'Take off':'Put on';b.onclick=()=>{flip();tasksRender()};r.appendChild(b);tasksPanel.appendChild(r)}
     if(W&&globalThis.WARDROBE_SOCK_NAMES){const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='Socks';r.appendChild(sp);
       const sel=document.createElement('select');sel.style.font='13px Georgia,serif';for(const k in WARDROBE_SOCK_NAMES){const o=document.createElement('option');o.value=k;o.textContent=WARDROBE_SOCK_NAMES[k];if(W.socks===k)o.selected=true;sel.appendChild(o)}
       sel.onchange=()=>{W.socks=sel.value;MH.save('custom.socks',sel.value)};r.appendChild(sel);tasksPanel.appendChild(r)}
     if(!found.length){const r=document.createElement('div');r.className='row';r.innerHTML='<span><small>Shoe decorations you find show up here.</small></span>';tasksPanel.appendChild(r)}}
  }
  for(const gname of MISSION_GROUPS){const ms=MISSIONS.list.filter(m=>m.group===gname);if(!ms.length)continue;
    const g=document.createElement('h3');g.textContent=gname;tasksPanel.appendChild(g);
    for(const m of ms){const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent=m.title;
      const sm=document.createElement('small');sm.textContent=(m.progressText&&!m.planned?m.progressText(MH)+' · ':'')+(m.desc||'');sp.appendChild(sm);r.appendChild(sp);
      const st=m.planned?'planned':(MH.load('done.'+m.id)&&m.state!=='active'?'done':m.state);
      const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=st;ch.style.background=st==='active'?'#9fd18a':st==='done'?'#8fc9ea':st==='planned'?'#eee':'#fcfaf4';r.appendChild(ch);
      if(!m.planned){const b=document.createElement('button');b.className='go';b.textContent=m.state==='active'?'Stop':'Start';
        b.onclick=()=>{if(m.state==='active')missionStop();else{missionStart(m.id);tasksPanel.style.display='none'}};r.appendChild(b)}
      tasksPanel.appendChild(r)}}
}
// ---- MH: helpers for missions ----
const _mRay=new THREE.Raycaster(),_mN=new THREE.Vector2();
const MH={
  get P(){return P}, scene, cam, H, surfaceY,
  hud(text){if(MISSIONS.active){const t=mHud.querySelector('.t');if(t)t.textContent=text}},
  toast(msg){questToast(msg)},
  near(x,z,r){return Math.hypot(P.x-x,P.z-z)<r},
  rnd(seed){let s=seed||1;return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}},
  save(k,v){try{localStorage.setItem('scribble.'+k,JSON.stringify(v))}catch(e){}},
  load(k,d){try{const v=localStorage.getItem('scribble.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  // a billboard card drawn on a canvas (DERIVED art unless the drawing given is his): draw(ctx,W,H); w,h in units; it stands on its bottom edge
  card(draw,w,h,x,z,opts={}){const px=opts.px||128,W=Math.round(w*px),Hh=Math.round(h*px),c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');draw(g,W,Hh);
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,h/2,0),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
    m.position.set(x,(opts.y!==undefined?opts.y:surfaceY(x,z))+(opts.lift||0),z);m.userData.billboard=opts.billboard!==false;m.userData.bob=!!opts.bob;m.userData.seeFlat=true;(opts.parent||scene).add(m);MH._cards.push(m);m.userData.canvas=c;return m},
  // a flat decal on the ground (drawn on a canvas), following the slope
  decal(draw,w,d,x,z,rot=0,opts={}){const px=opts.px||128,W=Math.round(w*px),Hh=Math.round(d*px),c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');draw(g,W,Hh);
    const t=new THREE.CanvasTexture(c);const geo=new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    m.rotation.y=rot;m.position.set(x,surfaceY(x,z)+(opts.lift||0.09),z);m.userData.seeFlat=true;m.renderOrder=-1;(opts.parent||scene).add(m);return m},
  remove(o){if(!o)return;if(o.parent)o.parent.remove(o);const i=MH._cards.indexOf(o);if(i>=0)MH._cards.splice(i,1)},
  // a bouncing marker over a target (a yellow ink arrow), so the player can find it; returns the mesh
  marker(x,z,y){return MH.card((g,W,Hh)=>{g.fillStyle='#f2d35c';g.strokeStyle='#1a1a1a';g.lineWidth=5;g.beginPath();g.moveTo(W*0.2,Hh*0.1);g.lineTo(W*0.8,Hh*0.1);g.lineTo(W*0.8,Hh*0.5);g.lineTo(W*0.95,Hh*0.5);g.lineTo(W/2,Hh*0.92);g.lineTo(W*0.05,Hh*0.5);g.lineTo(W*0.2,Hh*0.5);g.closePath();g.fill();g.stroke()},0.35,0.45,x,z,{lift:(y||0)+0.9,bob:true})},
  // a tap on the world: fn(ray, event) returns true to keep it from going further
  onTap(fn){MISSIONS.tapHooks.push(fn)},
  rayHits(obj,ray){return ray.intersectObject(obj,true).length>0},
  // a talk line for a character key: fn(key) returns a line or null
  onTalk(fn){MISSIONS.talkHooks.push(fn)},
  onStep(fn){MISSIONS.stepHooks.push(fn)},
  // inventory items: {id,name,desc,draw(ctx)} drawn in a 64x64 box
  addItem(d){if(!INV_DEFS.find(e=>e.id===d.id)){INV_DEFS.push(d);inv[d.id]=0;renderInv()}},
  give(id,n=1){for(let i=0;i<n;i++)invAdd(id)}, take(id){invTake(id)}, has(id){return (inv[id]||0)>0},
  // spots on the sidewalks (both sides of every street and avenue), clear of trees and street furniture
  sidewalkSpots(n,seed=5){const rr=MH.rnd(seed),out=[];let guard=0;
    while(out.length<n&&guard++<n*60){const onStreet=rr()<0.7;let x,z;
      if(onStreet){const k=Math.floor(rr()*SZ.length),sg=rr()<0.5?-1:1,j=Math.floor(rr()*(AVE.length-1));x=AVE[j]+RD_HALF_A+2+rr()*(AVE[j+1]-AVE[j]-2*RD_HALF_A-4);z=SZ[k]+sg*(RD_HALF_S+SWALK_W*(0.25+0.5*rr()))}
      else{const a=Math.floor(rr()*(AVE.length-1)),sg=rr()<0.5?-1:1,k=Math.floor(rr()*(SZ.length-1));x=AVE[a]+sg*(RD_HALF_A+SWALK_W*(0.25+0.5*rr()));z=SZ[k]+RD_HALF_S+2+rr()*(SZ[k+1]-SZ[k]-2*RD_HALF_S-4)}
      if(x<edgeWestMin(z)+0.3||x>WX1-2.3||z<PARK_Z0+0.3||z>CEM_Z+65.7)continue;   // only where the shoes can walk
      if(treeSpots.some(([tx,tz])=>Math.hypot(tx-x,tz-z)<0.8))continue;
      let busy=false;for(const t in FI)for(const o of FI[t])if(Math.hypot(o.x-x,o.z-z)<0.7)busy=true;if(busy)continue;
      if(out.some(([ox,oz])=>Math.hypot(ox-x,oz-z)<3))continue;out.push([x,z])}
    return out},
  talkerByKey(k){return talkers.find(t=>t.key===k)},
  _cards:[],
  missionDone, missionStart, missionStop, register:missionRegister,
};
globalThis.MH=MH;
// talk lines from missions come before everyone's own lines
{const _qt=questTalk;questTalk=function(key){for(const f of MISSIONS.talkHooks){const r=f(key);if(r)return r}return _qt(key)}}
// a tap on the world: missions first
addEventListener('pointerup',e=>{
  if(e.target!==renderer.domElement||dragMoved||(state!=='play'&&state!=='near')||!MISSIONS.tapHooks.length)return;
  const r=renderer.domElement.getBoundingClientRect();_mN.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);_mRay.setFromCamera(_mN,cam);
  for(const f of MISSIONS.tapHooks){try{if(f(_mRay,e)){dragging=false;e.stopImmediatePropagation();return}}catch(err){console.warn(err)}}   // a consumed tap still ends the drag
},true);
// ---- review pass (owner: "take another pass across all missions and judge them for gameplay fun and quality") ----
// 1) a compass under the mission box: it points to the current goal and says how many steps away it is. The goal is the mission's own
//    MISSIONS.target if it sets one, else a goal read from the mission's state (gum, tags, butterflies, photo walls), else the nearest
//    bobbing marker in the space you're in. Most goals start out of sight, so this is the main fix for "where do I go?".
const mCompass=document.createElement('div');mCompass.id='mCompass';
mCompass.innerHTML='<svg viewBox="-20 -20 40 40" width="40" height="40"><circle r="18" fill="#fcfaf4" stroke="#1a1a1a" stroke-width="2.5"/><path id="mCompArrow" d="M0,-13 L8,6 L0,2 L-8,6 Z" fill="#f2d35c" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/></svg><span></span>';
mCompass.style.cssText='position:fixed;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:8px;padding:4px 12px 4px 4px;border:2px solid #1a1a1a;border-radius:24px;background:rgba(252,250,244,.95);font:14px Georgia,serif;z-index:9;pointer-events:none';
document.body.appendChild(mCompass);
const MISSION_GOALS={
  'cleanup.gum':()=>{const G=globalThis.MCLEAN&&MCLEAN.GUM;if(!G||G.stuck)return null;return (G.blobs||[]).filter(b=>b.m&&b.m.parent&&b.m.visible).map(b=>[b.x,b.z])},
  'cleanup.tag':()=>{const T=globalThis.MCLEAN&&MCLEAN.TAG;return T?(T.list||[]).filter(t=>t.m&&t.m.parent&&t.m.visible&&(t.k||0)<4).map(t=>[t.x,t.z]):null},
  'hunt.butterfly':()=>{const B=globalThis.MCLEAN&&MCLEAN.BF;return B?(B.list||[]).filter(t=>t.m&&t.m.parent&&t.m.visible&&!t.gone&&!t.flying).map(t=>[t.x,t.z]):null},
  'collect.photo':()=>{const W=globalThis.GRAFFITI_TOWN&&GRAFFITI_TOWN.walls;if(!W)return null;const b=new THREE.Box3(),c=new THREE.Vector3();
    return W.map(w=>{b.setFromObject(w);b.getCenter(c);return [c.x,c.z]})},
};
function missionGoal(){
  const m=MISSIONS.active;if(!m)return null;
  if(MISSIONS.target)return MISSIONS.target;
  let pts=null;const f=MISSION_GOALS[m.id];if(f)try{pts=f()}catch(e){}
  if(!pts||!pts.length){const sc=INTERIOR.on?INTERIOR.scene:scene;pts=[];
    for(const c of MH._cards){if(!c.userData.bob||!c.visible||!c.parent)continue;let o=c;while(o.parent)o=o.parent;if(o!==sc)continue;pts.push([c.position.x,c.position.z])}}
  let best=null,bd=1e9;for(const [x,z] of pts){const d=Math.hypot(x-P.x,z-P.z);if(d<bd){bd=d;best=[x,z]}}
  return best;
}
const _cDir=new THREE.Vector3();
function missionCompass(){
  const g=MISSIONS.active&&mHud.style.display!=='none'?missionGoal():null;
  if(!g){mCompass.style.display='none';return}
  const dx=g[0]-P.x,dz=g[1]-P.z,d=Math.hypot(dx,dz);
  if(d<2){mCompass.style.display='none';return}
  cam.getWorldDirection(_cDir);const fx=_cDir.x,fz=_cDir.z;
  const ang=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);
  mCompass.querySelector('#mCompArrow').setAttribute('transform','rotate('+(ang*180/Math.PI).toFixed(1)+')');
  mCompass.querySelector('span').textContent=Math.round(d)+' steps';
  mCompass.style.top=(mHud.getBoundingClientRect().bottom+8)+'px';mCompass.style.display='flex';
}
// 2) finishing a mission is a moment: a stamp and a burst of chalk-coloured confetti
const mCele=document.createElement('div');mCele.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:25;display:none;overflow:hidden';document.body.appendChild(mCele);
const celeCSS=document.createElement('style');celeCSS.textContent='@keyframes mStamp{0%{transform:translate(-50%,-50%) scale(2.2) rotate(-8deg);opacity:0}25%{transform:translate(-50%,-50%) scale(1) rotate(-8deg);opacity:1}85%{opacity:1}100%{opacity:0}}@keyframes mFall{0%{transform:translateY(-10vh) rotate(0)}100%{transform:translateY(110vh) rotate(720deg)}}';document.head.appendChild(celeCSS);
function missionCelebrate(title){
  mCele.innerHTML='';mCele.style.display='block';
  const st=document.createElement('div');st.style.cssText='position:absolute;left:50%;top:42%;padding:12px 24px;border:4px solid #c25b4a;border-radius:12px;color:#c25b4a;background:rgba(252,250,244,.9);font:bold 28px Georgia,serif;text-align:center;animation:mStamp 2.4s ease-out forwards';
  st.innerHTML='MISSION COMPLETE<div style="font-size:16px;color:#1a1a1a;margin-top:4px">'+String(title).replace(/</g,'&lt;')+'</div>';mCele.appendChild(st);
  const cols=['#f29cc0','#8fc9ea','#f2d35c','#9fd18a','#f3a65c','#c7a6e8','#ffffff'];
  for(let i=0;i<60;i++){const c=document.createElement('div');const w=6+Math.random()*8;c.style.cssText='position:absolute;top:0;left:'+(Math.random()*100)+'%;width:'+w+'px;height:'+(w*0.5)+'px;background:'+cols[i%cols.length]+';border:1.5px solid #1a1a1a;animation:mFall '+(1.6+Math.random()*1.4)+'s '+(Math.random()*0.5)+'s linear forwards';mCele.appendChild(c)}
  clearTimeout(mCele._t);mCele._t=setTimeout(()=>{mCele.style.display='none';mCele.innerHTML=''},3200);
}
let _mT=0;
function missionsFrame(dt){
  missionCompass();
  _mT+=dt;
  for(const c of MH._cards){if(c.userData.billboard){c.quaternion.copy(cam.quaternion);c.rotation.set(0,Math.atan2(cam.position.x-c.position.x,cam.position.z-c.position.z),0)}
    if(c.userData.bob){if(c.userData.by===undefined)c.userData.by=c.position.y;c.position.y=c.userData.by+Math.sin(_mT*3)*0.08}}
  if(globalThis.MF_DECOR&&(_mT%1)<dt)decorApplyHidden();
  for(const f of MISSIONS.stepHooks){try{f(dt,MH)}catch(e){console.warn(e)}}
  for(const m of MISSIONS.list){if(m.planned||!m.frame)continue;if(m.state==='active'||m.always)try{m.frame(dt,MH)}catch(e){console.warn('mission frame',m.id,e)}}
}
/*MISSION_SLOT*/
'''
rep("// ---- simulation ----\n",js+"// ---- simulation ----\n")
rep("  treehouseFrame();   // TREEHOUSE","  treehouseFrame();   // TREEHOUSE\n  missionsFrame(Math.min(0.05,dt));   // MISSIONS: the real frame time")
open(dst,'w').write(s);print('missions frame in:',dst)
