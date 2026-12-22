// ======== RAIN, PUDDLES AND DOG POOP (fix_phase2 / weather.js, 21 Dec 2026) ========
// Owner's plan: in every 12 days it rains on a random 1 to 3 of them. People carry umbrellas, puddles appear (jump in one for a
// splash), and rainy deliveries tip more. Dog poop on the sidewalks: step in it and that shoe goes brown with stink lines, flies
// follow you and land on the shoe when you stop, people react ("Ew!", shops won't let you in, no tip). Jump in a puddle (or walk into
// the water) to wash it off. PLACEHOLDER art: rain streaks, umbrellas, puddles, splash, poop piles, flies, stink lines, "Ew!" bubbles.
const WEATHER=(()=>{
  const W={force:null};
  const INK='#1a1a1a';
  const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
  const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  // ---- which days rain: per block of 12 days, 1 to 3 random days (never the very first morning) ----
  const rainCache={};
  function rainyDay(day){const b=Math.floor((day-1)/12);if(!rainCache[b]){const r=seeded(b*7919+13);const n=1+Math.floor(r()*3),set=new Set();
      let g=0;while(set.size<n&&g++<50){const k=Math.floor(r()*12);if(b===0&&k===0)continue;set.add(b*12+k+1)}rainCache[b]=set}
    return rainCache[b].has(day)}
  W.raining=()=>{if(!DAY.started)return false;if(W.after)return false;if(W.force!==null)return W.force;return rainyDay(DAY.day)};
  // how wet the streets are: 1 while it rains, drying through the next morning
  W.wet=()=>{if(!DAY.started)return 0;if(W.after)return 0.8;if(W.raining())return 1;if(W.force===false)return 0;if(rainyDay(DAY.day-1)&&DAY.t<12*60)return Math.max(0,1-(DAY.t-7*60)/(5*60));return 0};
  // ---- rain streaks: a sketchy 2D layer over the picture, under the HUD ----
  const rc=document.createElement('canvas');rc.id='rainLayer';rc.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:none';
  (document.getElementById('dayTint')||renderer.domElement).after(rc);
  const rg=rc.getContext('2d');const DROPS=[];for(let i=0;i<150;i++)DROPS.push({x:Math.random(),y:Math.random(),l:0.5+Math.random()*0.8,v:0.8+Math.random()*0.5});
  function rainDraw(dt){const w=Math.round(innerWidth/2),h=Math.round(innerHeight/2);if(rc.width!==w||rc.height!==h){rc.width=w;rc.height=h}
    rg.clearRect(0,0,w,h);rg.strokeStyle='rgba(40,48,64,0.38)';rg.lineWidth=1;rg.lineCap='round';rg.beginPath();
    for(const d of DROPS){d.y+=d.v*dt*1.4;d.x-=d.v*dt*0.18;if(d.y>1.05){d.y=-0.05;d.x=Math.random()*1.1}if(d.x<-0.05)d.x+=1.1;
      const x=d.x*w,y=d.y*h,L=d.l*h*0.045;rg.moveTo(x,y);rg.lineTo(x-L*0.13,y+L)}
    rg.stroke()}
  // ---- umbrellas over the walkers ----
  const UMB_COLS=['#c25b4a','#4f6fa0','#f2d35c','#5f9a5a','#1a1a1a','#e98bb0'];
  const umbTex=UMB_COLS.map(col=>tex(128,128,(g,w,h)=>{g.lineJoin='round';g.lineWidth=5;g.strokeStyle=INK;
    g.beginPath();g.moveTo(64,52);g.lineTo(64,112);g.quadraticCurveTo(64,122,54,120);g.stroke();
    g.beginPath();g.moveTo(10,56);g.quadraticCurveTo(64,-6,118,56);g.quadraticCurveTo(105,46,91,56);g.quadraticCurveTo(78,46,64,56);g.quadraticCurveTo(50,46,37,56);g.quadraticCurveTo(23,46,10,56);g.closePath();
    g.fillStyle=col;g.fill();g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(64,10);g.lineTo(64,20);g.stroke()}));
  const UMB=people.map((p,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:umbTex[i%umbTex.length],transparent:true,alphaTest:0.1}));s.scale.set(0.85,0.85,1);s.visible=false;s.userData.seeFlat=true;scene.add(s);return s});
  // ---- puddles ----
  const puddleTex=tex(256,160,(g,w,h)=>{g.beginPath();g.moveTo(30,80);g.bezierCurveTo(20,30,90,18,140,26);g.bezierCurveTo(200,14,246,50,232,88);g.bezierCurveTo(224,128,170,146,120,138);g.bezierCurveTo(70,148,36,120,30,80);g.closePath();
    g.fillStyle='rgba(120,140,170,0.78)';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
    g.strokeStyle='rgba(255,255,255,0.75)';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(80,60);g.quadraticCurveTo(110,48,140,52);g.stroke();g.beginPath();g.moveTo(160,96);g.lineTo(184,92);g.stroke()});
  const PUDDLES=MH.sidewalkSpots(110,2027).map(([x,z],i)=>{const s=0.9+((i*37)%10)/10*0.8;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1*s,0.7*s).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:puddleTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    m.rotation.y=(i*1.7)%Math.PI;m.position.set(x,surfaceY(x,z)+0.02,z);m.visible=false;m.userData.seeFlat=true;scene.add(m);return {x,z,r:0.42*s,m}});
  W.puddles=PUDDLES;
  // ---- the splash ----
  const dropTex=tex(32,32,(g)=>{g.beginPath();g.arc(16,18,9,0,6.3);g.fillStyle='#9fb6d6';g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke()});
  const ringTex=tex(128,128,(g)=>{g.beginPath();g.ellipse(64,64,54,54,0,0,6.3);g.lineWidth=7;g.strokeStyle='rgba(26,26,26,0.85)';g.stroke()});
  const SPL=[];
  function splash(x,z){const y=surfaceY(x,z);
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false}));ring.position.set(x,y+0.03,z);scene.add(ring);
    const drops=[];for(let i=0;i<8;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dropTex,transparent:true}));s.scale.set(0.07,0.07,1);const a=i/8*6.28;s.position.set(x,y+0.05,z);scene.add(s);drops.push({s,vx:Math.cos(a)*1.3,vz:Math.sin(a)*1.3,vy:2.2+Math.random()})}
    SPL.push({ring,drops,t:0,y})}
  function splashFrame(dt){for(let i=SPL.length-1;i>=0;i--){const S=SPL[i];S.t+=dt;const k=S.t/0.7;
    S.ring.scale.setScalar(0.3+k*1.1);S.ring.material.opacity=Math.max(0,1-k);
    for(const d of S.drops){d.vy-=9*dt;d.s.position.x+=d.vx*dt;d.s.position.z+=d.vz*dt;d.s.position.y=Math.max(S.y+0.02,d.s.position.y+d.vy*dt)}
    if(k>=1){scene.remove(S.ring);for(const d of S.drops)scene.remove(d.s);SPL.splice(i,1)}}}
  // ---- dog poop ----
  const poopGeo=(()=>{const pr=[[0,0],[0.1,0],[0.11,0.018],[0.085,0.036],[0.09,0.05],[0.064,0.068],[0.066,0.082],[0.04,0.1],[0.028,0.118],[0.012,0.13],[0,0.138]].map(([r,y])=>new THREE.Vector2(r,y));return new THREE.LatheGeometry(pr,14)})();
  const poopM=new THREE.MeshBasicMaterial({color:0x7a4f2a}),poopInk=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});
  const flyTex=tex(32,32,(g)=>{g.fillStyle='rgba(255,255,255,0.85)';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.ellipse(10,10,6,4,-0.5,0,6.3);g.fill();g.stroke();g.beginPath();g.ellipse(22,10,6,4,0.5,0,6.3);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(16,18,5,0,6.3);g.fill()});
  const mkFly=()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flyTex,transparent:true,alphaTest:0.1}));s.scale.set(0.06,0.06,1);s.userData.seeFlat=true;scene.add(s);return s};
  const ALL_SPOTS=MH.sidewalkSpots(500,555);
  let PILES=[],pileDay=-1;
  const pv=MH.load('poopDay',{day:-1,gone:[]});
  function layPiles(){
    for(const p of PILES){scene.remove(p.g);p.flies.forEach(f=>scene.remove(f))}PILES=[];pileDay=DAY.day;
    if(pv.day!==DAY.day){pv.day=DAY.day;pv.gone=[];MH.save('poopDay',pv)}
    const r=seeded(DAY.day*104729+7);const pick=new Set();
    const nearPark=ALL_SPOTS.map((s,i)=>[s,i]).filter(([[x]])=>x>AVE[2]-12);
    for(let k=0;k<10;k++)pick.add(Math.floor(r()*ALL_SPOTS.length));
    for(let k=0;k<6&&nearPark.length;k++)pick.add(nearPark[Math.floor(r()*nearPark.length)][1]);
    for(const i of pick){if(pv.gone.includes(i))continue;const [x,z]=ALL_SPOTS[i];
      const g=new THREE.Group();g.add(new THREE.Mesh(poopGeo,poopM));const o=new THREE.Mesh(poopGeo,poopInk);o.scale.set(1.14,1.1,1.14);o.position.y=-0.004;g.add(o);
      g.position.set(x,surfaceY(x,z),z);g.rotation.y=r()*6.28;g.traverse(c=>c.userData.seeFlat=true);scene.add(g);
      PILES.push({i,x,z,g,flies:[mkFly(),mkFly(),mkFly()],ph:r()*6})}
  }
  // the dirty shoe
  const dv=MH.load('poopShoe',-1);let dirty=dv;   // index of the dirty shoe, or -1
  W.dirty=()=>dirty>=0;
  const stinkTex=tex(96,128,(g)=>{g.strokeStyle='#6f8f3a';g.lineWidth=6;g.lineCap='round';for(const x of [24,48,72]){g.beginPath();g.moveTo(x,120);for(let y=120;y>10;y-=4)g.lineTo(x+Math.sin(y/14+x)*7,y);g.stroke()}});
  const stink=new THREE.Sprite(new THREE.SpriteMaterial({map:stinkTex,transparent:true,depthWrite:false}));stink.scale.set(0.28,0.37,1);stink.visible=false;scene.add(stink);
  const shoeFlies=[mkFly(),mkFly(),mkFly()];shoeFlies.forEach(f=>f.visible=false);
  // both shoes go brown on the bottom quarter only (owner, 21 Dec 2026): a small shader tweak on each shoe card
  const DIRT_U={value:0},GUM_U={value:0};   /* gum stuck under your shoe: pink on the bottom eighth (owner, 21 Dec 2026) */
  function shoeColor(){DIRT_U.value=dirty>=0?1:0;GUM_U.value=(globalThis.GUM_STATE&&GUM_STATE.stuck)||(globalThis.INTRO&&['gum','handoff'].includes(INTRO.stage))?1:0;   /* also while you carry the pigeon's gum in the FTUE */for(let j=0;j<2;j++){const S=SHOES[j];if(!S||!S.card)continue;const mat=S.card.userData.card.material;
    if(!mat.userData.dirtPatched){mat.userData.dirtPatched=true;mat.onBeforeCompile=sh=>{sh.uniforms.uDirt=DIRT_U;sh.uniforms.uGum=GUM_U;
      sh.fragmentShader='uniform float uDirt;\nuniform float uGum;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n  if(uDirt>0.5){float k=1.0-smoothstep(0.21,0.27,vUv.y);diffuseColor.rgb*=mix(vec3(1.0),vec3(0.62,0.44,0.26),k);}\n  if(uGum>0.5){float k2=1.0-smoothstep(0.1,0.135,vUv.y);diffuseColor.rgb*=mix(vec3(1.0),vec3(1.0,0.45,0.7),k2);}')};
      mat.customProgramCacheKey=()=>'shoeDirt';mat.needsUpdate=true}}}
  function setDirty(j){dirty=j;MH.save('poopShoe',dirty);shoeColor()}
  W.clean=()=>{if(dirty<0)return;setDirty(-1);MH.toast('All clean!')};
  // "Ew!" over people who catch a whiff
  // the "Ew!" bubble: the game's talk bubble, a small dark cloud with off-white type
  const ewTex=tex(160,112,(g)=>{g.fillStyle='#1f1d1b';g.strokeStyle='#1a1a1a';g.lineWidth=3;
    const lobes=[];for(let x=28;x<=132;x+=20){lobes.push([x,22,16],[x,70,16])}lobes.push([16,46,16],[144,46,16]);
    g.beginPath();for(const [x,y,r] of lobes){g.moveTo(x+r,y);g.arc(x,y,r,0,6.3)}g.rect(20,22,120,48);g.fill();
    g.beginPath();g.moveTo(70,82);g.lineTo(80,104);g.lineTo(92,82);g.closePath();g.fill();
    g.fillStyle='#f5efe0';g.font='bold 38px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Ew!',80,47)});
  const EW=[];const ewCD=new Map();
  function ewAt(p){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ewTex,transparent:true,depthWrite:false}));s.scale.set(0.62,0.43,1);scene.add(s);EW.push({s,p,t:0})}
  // ---- each frame ----
  let wasAir=false,lastDay=-1,lastPos=new THREE.Vector3(),still=0,toldFirst=MH.load('poopTold',false);
  const _w=new THREE.Vector3();
  MISSIONS.stepHooks.push(dt=>{
    const on=DAY.started&&state==='play';
    const rain=on&&W.raining()&&!INTERIOR.on, wet=on?W.wet():0;
    rc.style.display=rain?'block':'none';if(rain)rainDraw(dt);
    for(let i=0;i<people.length;i++){const p=people[i],u=UMB[i];u.visible=rain&&p.m.visible!==false&&!INTERIOR.on;if(u.visible){u.position.set(p.m.position.x,p.m.position.y+1.42,p.m.position.z)}}
    for(const q of PUDDLES){q.m.visible=wet>0.02&&!INTERIOR.on;if(q.m.visible)q.m.scale.setScalar(0.35+0.65*wet)}
    if(on&&DAY.day!==lastDay){lastDay=DAY.day;if(W.raining())setTimeout(()=>MH.toast('It\u2019s raining today. Deliveries tip more!'),2600)}
    // poop piles for today
    if(DAY.started&&pileDay!==DAY.day)layPiles();
    const vis=on&&!INTERIOR.on;
    for(const pl of PILES){const d=Math.hypot(P.x-pl.x,P.z-pl.z);pl.g.visible=vis;
      const show=vis&&d<30;pl.ph+=dt*5;
      pl.flies.forEach((f,k)=>{f.visible=show;if(show){const a=pl.ph*(1+k*0.3)+k*2.1;f.position.set(pl.x+Math.cos(a)*0.16,pl.g.position.y+0.2+Math.sin(a*1.7)*0.05,pl.z+Math.sin(a)*0.16)}})}
    // stepping in it
    if(vis&&P.grounded&&dirty<0){for(let k=PILES.length-1;k>=0;k--){const pl=PILES[k];if(Math.hypot(P.x-pl.x,P.z-pl.z)<0.24){
      let j=0;if(SHOES[1]&&SHOES[0]&&Math.hypot(SHOES[1].wx-pl.x,SHOES[1].wz-pl.z)<Math.hypot(SHOES[0].wx-pl.x,SHOES[0].wz-pl.z))j=1;
      scene.remove(pl.g);pl.flies.forEach(f=>scene.remove(f));PILES.splice(k,1);pv.gone.push(pl.i);MH.save('poopDay',pv);
      setDirty(j);MH.toast(toldFirst?'Ew! Dog poop.':'Ew! Dog poop. Jump in a puddle to wash it off.');if(!toldFirst){toldFirst=true;MH.save('poopTold',true)}break}}}
    // the dirty shoe: color, stink lines, flies
    shoeColor();
    const S=dirty>=0?SHOES[dirty]:null;
    const showDirt=!!S&&state==='play'&&!(DAY.WR&&DAY.WR.on);
    stink.visible=showDirt;shoeFlies.forEach(f=>f.visible=showDirt);
    if(showDirt){S.card.userData.card.localToWorld(_w.set(0.5,1.15,0));const tt=performance.now()/1000;
      stink.position.set(_w.x,_w.y+0.08+Math.sin(tt*2)*0.02,_w.z);stink.material.opacity=0.65+0.3*Math.sin(tt*3);
      const moved=Math.hypot(P.x-lastPos.x,P.z-lastPos.z);still=moved<0.002?still+dt:0;
      S.card.userData.card.localToWorld(_w.set(0.5,0.55,0));
      shoeFlies.forEach((f,k)=>{if(still>0.6){const a=k*2.1;f.position.set(_w.x+Math.cos(a)*0.06,_w.y+0.02*k,_w.z+Math.sin(a)*0.06)}
        else{const a=tt*(5+k)+k*2.1;f.position.set(_w.x+Math.cos(a)*0.22,_w.y+0.15+Math.sin(a*1.6)*0.07,_w.z+Math.sin(a)*0.22)}})}
    lastPos.set(P.x,0,P.z);
    // people react
    if(dirty>=0&&vis){const now=performance.now();for(const p of people){if(p.m.visible===false)continue;const d=Math.hypot(P.x-p.m.position.x,P.z-p.m.position.z);
      if(d<2.0&&!(ewCD.has(p)&&now-ewCD.get(p)<15000)){ewCD.set(p,now);ewAt(p)}}}
    for(let i=EW.length-1;i>=0;i--){const e=EW[i];e.t+=dt;{let rx=-(e.p.m.position.z-cam.position.z),rz=e.p.m.position.x-cam.position.x;const l=Math.hypot(rx,rz)||1;rx/=l;rz/=l;   /* beside the head, clear of the talk bubble */
      e.s.position.set(e.p.m.position.x-rx*0.55,e.p.m.position.y+1.05+e.t*0.15,e.p.m.position.z-rz*0.55)}e.s.material.opacity=Math.min(1,(1.6-e.t)*2);if(e.t>1.6){scene.remove(e.s);EW.splice(i,1)}}
    // landing in a puddle, or walking into the water
    const air=!P.grounded;
    if(on&&!INTERIOR.on&&wasAir&&!air&&wet>0.02){for(const q of PUDDLES){if(Math.hypot(P.x-q.x,P.z-q.z)<q.r*(0.35+0.65*wet)+0.12){splash(P.x,P.z);W.goal&&W.goal('splash');
      if(!W._splashTold){W._splashTold=true;if(dirty<0)MH.toast('Splash!')}if(dirty>=0)W.clean();break}}}
    if(dirty>=0&&on&&typeof inWater==='function'&&inWater(P.x,P.z)){W.clean()}
    wasAir=air;
    splashFrame(dt);
  });

  // ================= RAIN EXTRAS AND WATER (overnight, 22 Dec 2026) =================
  // Owner said yes to: worms and snails on wet sidewalks, a rainbow after the rain, a puddle-jumping goal; and more water to wash
  // poop off: playground sprinklers and water fountains. PLACEHOLDER art: worms, snails, rainbow, sprinkler, fountains.
  const RG=MH.load('rainGoals',{splash:0,worms:0,snails:0,rainbow:0,paid:{}});const saveRG=()=>MH.save('rainGoals',RG);
  const GOALS=[{k:'splash',n:10,name:'Puddle jumper',desc:'Splash in 10 puddles',pay:5},{k:'worms',n:5,name:'Worm helper',desc:'Help 5 worms off the sidewalk',pay:3},
    {k:'snails',n:3,name:'Snail spotter',desc:'Spot 3 snails',pay:2},{k:'rainbow',n:1,name:'Rainbow',desc:'See a rainbow after the rain',pay:2}];
  function goal(k){RG[k]=(RG[k]||0)+1;saveRG();const G=GOALS.find(g=>g.k===k);if(G&&RG[k]===G.n&&!RG.paid[k]){RG.paid[k]=true;saveRG();P2.addCoins(G.pay);MH.toast(G.name+'! +$'+G.pay)}}
  W.goal=goal;
  // worms and snails
  const wormTex=tex(96,48,(g)=>{g.strokeStyle='#1a1a1a';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(10,30);g.bezierCurveTo(30,8,50,44,86,20);g.stroke();g.strokeStyle='#e8939a';g.lineWidth=7;g.stroke();
    g.fillStyle='#1a1a1a';g.beginPath();g.arc(84,20,2,0,7);g.fill()});
  const snailTex=tex(96,80,(g)=>{g.fillStyle='#d9c7a6';g.strokeStyle='#1a1a1a';g.lineWidth=4;g.beginPath();g.moveTo(8,66);g.quadraticCurveTo(50,72,90,64);g.quadraticCurveTo(92,54,80,52);g.lineTo(20,56);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(82,52);g.lineTo(86,34);g.moveTo(76,52);g.lineTo(76,36);g.stroke();g.fillStyle='#b5774a';g.beginPath();g.arc(44,40,24,0,7);g.fill();g.stroke();
    g.beginPath();for(let a=0;a<12;a+=0.2){const r=20-a*1.5;if(r<2)break;g.lineTo(44+Math.cos(a)*r,40+Math.sin(a)*r)}g.stroke()});
  const CRIT=[];let critT=0;
  const critSpots=MH.sidewalkSpots(400,909);
  function critFrame(dt,wet){
    // while it's wet, keep a few worms and snails near you on the sidewalks; they go when it dries
    if(wet<0.2||INTERIOR.on){for(const c of CRIT)scene.remove(c.s);CRIT.length=0;return}
    critT-=dt;if(critT<=0&&CRIT.length<10){critT=1.5;const near=critSpots.filter(([x,z])=>{const d=Math.hypot(x-P.x,z-P.z);return d>6&&d<28});
      if(near.length){const [x,z]=near[Math.floor(Math.random()*near.length)];const snail=Math.random()<0.3;
        const s=new THREE.Sprite(new THREE.SpriteMaterial({map:snail?snailTex:wormTex,transparent:true,alphaTest:0.2}));s.scale.set(snail?0.3:0.34,snail?0.25:0.17,1);s.position.set(x,surfaceY(x,z)+0.1,z);s.userData.seeFlat=true;scene.add(s);
        CRIT.push({s,x,z,snail,t:Math.random()*6,gone:0})}}
    for(let i=CRIT.length-1;i>=0;i--){const c=CRIT[i];c.t+=dt;
      if(c.gone){c.gone-=dt;c.s.material.opacity=Math.max(0,c.gone/0.6);c.s.position.y+=dt*0.1;if(c.gone<=0){scene.remove(c.s);CRIT.splice(i,1)}continue}
      if(!c.snail)c.s.scale.x=0.34*(1+0.12*Math.sin(c.t*6));
      const d=Math.hypot(P.x-c.x,P.z-c.z);
      if(d<0.9){c.gone=0.6;c.s.material.transparent=true;
        if(c.snail){goal('snails');MH.toast('A snail! ('+Math.min(RG.snails,3)+' of 3)')}else{goal('worms');MH.toast('You help a worm off the sidewalk. ('+Math.min(RG.worms,5)+' of 5)')}}
      else if(d>40){scene.remove(c.s);CRIT.splice(i,1)}}
  }
  // the rainbow: over the park in the east, the morning after a rainy day while the streets dry
  const rbTex=tex(512,256,(g,w,h)=>{const cols=['#c25b4a','#f3a65c','#f2d35c','#9fd18a','#8fc9ea','#8f86d6'];for(let i=0;i<cols.length;i++){g.strokeStyle=cols[i];g.globalAlpha=0.55;g.lineWidth=14;g.beginPath();g.arc(w/2,h,h-14-i*14,Math.PI,0);g.stroke()}});
  const rainbow=new THREE.Mesh(new THREE.PlaneGeometry(110,55),new THREE.MeshBasicMaterial({map:rbTex,transparent:true,depthWrite:false,fog:false}));rainbow.visible=false;rainbow.renderOrder=-1;scene.add(rainbow);
  let rbSeen=false;const _f=new THREE.Vector3();
  function rainbowFrame(){const after=DAY.started&&!W.raining()&&W.wet()>0.05&&!INTERIOR.on;rainbow.visible=after;
    if(!after)return;rainbow.position.set(cam.position.x+95,cam.position.y+14,cam.position.z-10);rainbow.lookAt(cam.position.x,cam.position.y+14,cam.position.z-10);
    if(!rbSeen){cam.getWorldDirection(_f);if(_f.x>0.75){rbSeen=true;goal('rainbow');MH.toast('A rainbow!')}}}
  // water: puddles are above; these wash poop off too (walk into them)
  const WATER=[];W.addWater=(x,z,r,what)=>WATER.push({x,z,r,what});
  const dropT=tex(24,24,(g)=>{g.fillStyle='#9fc6e8';g.beginPath();g.arc(12,12,8,0,7);g.fill()});
  const SPR=[];
  function sprinklerAt(x,z){const y=surfaceY(x,z);const post=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.1,0.5,10),new THREE.MeshBasicMaterial({color:0x4f6fa0}));post.position.set(x,y+0.25,z);post.userData.seeFlat=true;scene.add(post);
    const pad=new THREE.Mesh(new THREE.CircleGeometry(1.4,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x9fc6e8,transparent:true,opacity:0.45,depthWrite:false}));pad.position.set(x,y+0.045,z);scene.add(pad);
    const drops=[];for(let i=0;i<24;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dropT,transparent:true}));s.scale.set(0.07,0.07,1);scene.add(s);drops.push({s,t:i/24*1.2,a:i*2.39})}
    SPR.push({x,z,y,drops});W.addWater(x,z,1.3,'sprinkler')}
  function fountainAt(x,z){const y=surfaceY(x,z);const M_=c=>new THREE.MeshBasicMaterial({color:c}),ink=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});
    const g=new THREE.Group();const col=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.24,0.9,12),M_(0x6f8f6a));col.position.y=0.45;const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.22,0.16,14),M_(0x8aa98a));bowl.position.y=0.95;
    for(const m of [col,bowl]){g.add(m);const o=new THREE.Mesh(m.geometry,ink);o.position.copy(m.position);o.scale.setScalar(1.08);g.add(o)}
    const arc=new THREE.Sprite(new THREE.SpriteMaterial({map:dropT,transparent:true}));arc.scale.set(0.06,0.06,1);arc.position.set(0.08,1.12,0);g.add(arc);
    g.position.set(x,y,z);g.traverse(o=>o.userData.seeFlat=true);scene.add(g);solids.push({x,z,hx:0.25,hz:0.25});W.addWater(x,z,0.9,'fountain')}
  // where they go: a sprinkler and a fountain in the playground, a fountain in the garden, two fountains in the park near home
  {const gaps=(globalThis.GAPS||[]);const inGap=(G,u,v)=>[G.front-G.nx*v,G.z0+u];
    const pg=gaps.find(g=>g.kind==='play');if(pg){const w=pg.z1-pg.z0,dep=pg.x1-pg.x0;const [sx,sz]=inGap(pg,w*0.5,dep*0.32);sprinklerAt(sx,sz);const [fx,fz]=inGap(pg,w*0.12,dep*0.25);fountainAt(fx,fz)}
    const gd=gaps.find(g=>g.kind==='garden');if(gd){const w=gd.z1-gd.z0;const [fx,fz]=inGap(gd,w*0.5,1.2);fountainAt(fx,fz)}
    if(typeof TREEHOUSE!=='undefined'&&TREEHOUSE.pit){const [tx,tz]=TREEHOUSE.pit;let n=0;
      for(const [dx,dz] of [[-5,4],[-5,-4],[-8,0],[4,6],[4,-6],[-10,6]]){if(n>=2)break;const x=tx+dx,z=tz+dz;if(!blocked(x,z,0.5)&&!inWater(x,z)){fountainAt(x,z);n++}}}}
  function waterFrame(dt){const tt=performance.now()/1000;
    for(const S of SPR){const near=Math.hypot(P.x-S.x,P.z-S.z)<35&&!INTERIOR.on;for(const d of S.drops){d.s.visible=near;if(!near)continue;const k=((tt+d.t)%1.2)/1.2,r=0.2+k*1.2;d.s.position.set(S.x+Math.cos(d.a+tt*0.6)*r,S.y+0.5+Math.sin(k*Math.PI)*0.9,S.z+Math.sin(d.a+tt*0.6)*r)}}
    if(dirty>=0&&!INTERIOR.on)for(const w of WATER){if(Math.hypot(P.x-w.x,P.z-w.z)<w.r){W.clean();if(w.what==='fountain')MH.toast('You rinse your shoes in the fountain.');else MH.toast('The sprinkler washes your shoes clean.');break}}}
  MISSIONS.stepHooks.push(dt=>{if(state!=='play'||!DAY.started)return;const wet=W.wet();critFrame(dt,wet);rainbowFrame();waterFrame(dt)});
  // Tasks: a Rainy day row
  {const oldTop=P2.tasksTop;P2.tasksTop=panel=>{oldTop&&oldTop(panel);if(!DAY.started)return;
    const g=document.createElement('h3');g.textContent='Rainy day';panel.appendChild(g);
    for(const G of GOALS){const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent=G.name;const sm=document.createElement('small');
      sm.textContent=G.desc+' · '+Math.min(RG[G.k]||0,G.n)+' of '+G.n+' · reward $'+G.pay;sp.appendChild(sm);r.appendChild(sp);
      const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';const done=(RG[G.k]||0)>=G.n;ch.textContent=done?'done':'rain';ch.style.background=done?'#9fd18a':'#fcfaf4';r.appendChild(ch);panel.appendChild(r)}}}
  W.reset=()=>{RG.splash=0;RG.worms=0;RG.snails=0;RG.rainbow=0;RG.paid={};saveRG();W.force=null;setDirty(-1);pv.day=-1;pv.gone=[];MH.save('poopDay',pv);pileDay=-1;toldFirst=false;MH.save('poopTold',false)};
  W.testButtons=mk=>{if(!DAY.started)return;
    mk(W.raining()?'Stop the rain':'Make it rain',()=>{W.after=false;W.force=!W.raining()});
    mk(W.after?'Dry the streets':'Morning after rain',()=>{W.after=!W.after;W.force=null});
    mk('Poop in front of me',()=>{const x=P.x-Math.sin(P.yaw)*1.2,z=P.z-Math.cos(P.yaw)*1.2;const g=new THREE.Group();g.add(new THREE.Mesh(poopGeo,poopM));const o=new THREE.Mesh(poopGeo,poopInk);o.scale.set(1.14,1.1,1.14);g.add(o);g.position.set(x,surfaceY(x,z),z);scene.add(g);PILES.push({i:-1,x,z,g,flies:[mkFly(),mkFly(),mkFly()],ph:0})});
    mk('Puddle in front of me',()=>{const x=P.x-Math.sin(P.yaw)*1.2,z=P.z-Math.cos(P.yaw)*1.2;const q=PUDDLES[0];q.x=x;q.z=z;q.m.position.set(x,surfaceY(x,z)+0.02,z);if(!W.wet())W.force=true});
  };
  W.splash=splash;W.rainyDay=rainyDay;W._EW=EW;
  return W;
})();
globalThis.WEATHER=WEATHER;
