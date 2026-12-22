// ======== LOST AND FOUND, FIRST BATCH (fix_phase2 / lost.js, overnight 22 Dec 2026) ========
// Owner's plan: lost posters around town and neighbours looking for things, normal items mixed with silly ones, varied rewards. A lost
// thing only shows up once you know about it (read the poster, or talk to the neighbour). Bring it back for the reward.
// PLACEHOLDER art: the LOST posters, the "!" over neighbours, the cat, plunger, watch and corn cob.
const LOST=(()=>{
  const L={};const INK='#1a1a1a';
  const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
  const ST=MH.load('lost',{});const save=()=>MH.save('lost',ST);const st=id=>ST[id]||0;   // 0 unknown, 1 known, 2 carrying, 3 returned
  const ui=()=>INTRO.ui;
  const gaps=globalThis.GAPS||[];const gap=k=>gaps.find(g=>g.kind===k);
  const inGap=(G,fu,fv)=>{const w=G.z1-G.z0,dep=G.x1-G.x0;return [G.front-G.nx*dep*fv,G.z0+w*fu]};
  const nearLamp=(x,z)=>{let b=null,bd=1e9;for(const [lx,lz] of lampSpots){const d=Math.hypot(lx-x,lz-z);if(d<bd){bd=d;b=[lx,lz]}}return b};
  const doorNear=(x,z)=>{let b=null,bd=1e9;for(const l of lots){if(!l.stoop||!l.nz)continue;const dx=l.x+l.nx*(l.dep/2+FACE+0.6),dz=l.z+l.nz*(l.dep/2+FACE+0.6);const d=Math.hypot(dx-x,dz-z);if(d<bd){bd=d;b=[dx,dz]}}return b};
  // ---- drawings ----
  const drawCat=(g,w,h)=>{g.fillStyle='#f3a65c';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.ellipse(w*0.55,h*0.66,w*0.3,h*0.22,0,0,7);g.fill();g.stroke();
    g.beginPath();g.arc(w*0.3,h*0.42,h*0.2,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(w*0.16,h*0.3);g.lineTo(w*0.18,h*0.1);g.lineTo(w*0.28,h*0.24);g.moveTo(w*0.36,h*0.24);g.lineTo(w*0.44,h*0.1);g.lineTo(w*0.45,h*0.3);g.fill();g.stroke();
    g.beginPath();g.moveTo(w*0.84,h*0.62);g.quadraticCurveTo(w*0.98,h*0.4,w*0.88,h*0.24);g.lineWidth=8;g.stroke();g.lineWidth=4;g.fillStyle=INK;g.beginPath();g.arc(w*0.25,h*0.4,3,0,7);g.arc(w*0.35,h*0.4,3,0,7);g.fill()};
  const drawPlunger=(g,w,h)=>{g.strokeStyle=INK;g.lineWidth=4;g.fillStyle='#c25b4a';g.fillRect(w*0.44,h*0.06,w*0.12,h*0.6);g.strokeRect(w*0.44,h*0.06,w*0.12,h*0.6);
    g.fillStyle='#2c2c2c';g.beginPath();g.moveTo(w*0.2,h*0.92);g.quadraticCurveTo(w*0.2,h*0.62,w*0.5,h*0.62);g.quadraticCurveTo(w*0.8,h*0.62,w*0.8,h*0.92);g.closePath();g.fill();g.stroke()};
  const drawWatch=(g,w,h)=>{g.strokeStyle=INK;g.lineWidth=4;g.fillStyle='#8a5a33';g.fillRect(w*0.4,h*0.05,w*0.2,h*0.9);g.strokeRect(w*0.4,h*0.05,w*0.2,h*0.9);
    g.fillStyle='#f2d35c';g.beginPath();g.arc(w*0.5,h*0.5,w*0.24,0,7);g.fill();g.stroke();g.fillStyle='#fbf8f0';g.beginPath();g.arc(w*0.5,h*0.5,w*0.17,0,7);g.fill();g.beginPath();g.moveTo(w*0.5,h*0.5);g.lineTo(w*0.5,h*0.38);g.moveTo(w*0.5,h*0.5);g.lineTo(w*0.6,h*0.52);g.stroke()};
  const drawCorn=(g,w,h)=>{g.save();g.translate(w/2,h/2);g.rotate(-0.6);g.strokeStyle=INK;g.lineWidth=4;g.fillStyle='#e9dcb0';g.beginPath();g.ellipse(0,0,w*0.16,h*0.4,0,0,7);g.fill();g.stroke();
    g.fillStyle='#f2d35c';for(let y=-h*0.3;y<h*0.3;y+=h*0.12){g.beginPath();g.arc(-w*0.05,y,4,0,7);g.arc(w*0.07,y+5,4,0,7);g.fill()}g.restore()};
  // ---- the lost things ----
  const DEFS=[];
  {const G=gap('open');if(G){const [ix,iz]=inGap(G,0.6,0.55);const lamp=nearLamp(G.front+G.nx*14,G.z0-14)||nearLamp(ix,iz);
    DEFS.push({id:'cat',kind:'poster',title:'LOST CAT',name:'Biscuit the cat',draw:drawCat,poster:lamp,item:[ix,iz],follow:true,pay:8,
      read:["LOST CAT: Biscuit. Orange, fluffy. Answers to \"Biscuit\" (sometimes).","Last seen in the empty lot on 8th Ave. Reward!"],
      thanks:["Biscuit! You found her!","Here's $8. And she says thank you. I think."]})}}
  {const G=gap('build');if(G){const ix=G.front+G.nx*(FACE+0.4),iz=G.z0-1.2;const lamp=nearLamp(G.front+G.nx*6,G.z1+18)||nearLamp(ix,iz);
    DEFS.push({id:'plunger',kind:'poster',title:'LOST: MY FAVORITE PLUNGER',name:'the favorite plunger',draw:drawPlunger,poster:lamp,item:[ix,iz],pay:3,
      read:["LOST: my favorite plunger. Red handle. Very loyal.","Probably left by the construction site on 8th Ave. No questions asked."],
      thanks:["My plunger! We've been through so much together.","Here's $3. Please wash your... never mind."]})}}
  {const G=gap('play');if(G){const [ix,iz]=inGap(G,0.25,0.62);
    DEFS.push({id:'watch',kind:'person',person:3,name:'the watch',draw:drawWatch,item:[ix,iz],pay:5,
      read:["Have you seen my watch?","I took it off to go on the swings at the playground on 8th Ave. Now it's gone."],
      thanks:["My watch! Right on time. Ha.","Here's $5. Thank you!"]})}}
  {const G=gap('garden');if(G){const [ix,iz]=inGap(G,0.85,0.5);
    DEFS.push({id:'corn',kind:'person',person:6,name:'the lucky corn cob',draw:drawCorn,item:[ix,iz],pay:4,
      read:["I lost my lucky corn on the cob.","Already eaten. Still lucky. I think I left it in the community garden."],
      thanks:["My lucky cob! I knew today would turn around.","Here's $4. Don't tell anyone where you got it."]})}}
  // ---- posters on lampposts ----
  const posterTex=D=>tex(200,270,(g,w,h)=>{g.fillStyle='#fbf6e6';g.fillRect(3,3,w-6,h-6);g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);
    g.fillStyle='#c25b4a';g.textAlign='center';g.font='bold '+(D.title.length>10?24:44)+'px Nunito, sans-serif';
    const words=D.title.split(' ');let line='',y=h*0.13;for(const wd of words){const t=line?line+' '+wd:wd;if(g.measureText(t).width>w-24){g.fillText(line,w/2,y);y+=28;line=wd}else line=t}g.fillText(line,w/2,y);
    g.save();g.translate(w*0.2,h*0.32);D.draw(g,w*0.6,h*0.36);g.restore();g.fillStyle=INK;g.font='bold 22px Nunito, sans-serif';g.fillText('REWARD',w/2,h*0.8);
    g.strokeStyle=INK;g.lineWidth=2;for(let i=1;i<6;i++){g.beginPath();g.moveTo(w*i/6,h*0.86);g.lineTo(w*i/6,h-4);g.stroke()}});
  const card=(t,w,h)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,alphaTest:0.1}));m.scale.set(w,h,1);m.userData.seeFlat=true;scene.add(m);return m};
  const bangTex=tex(64,96,(g)=>{g.fillStyle='#f2d35c';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(22,8);g.lineTo(42,8);g.lineTo(38,62);g.lineTo(26,62);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(32,80,8,0,6.3);g.fill();g.stroke()});
  for(const D of DEFS){
    if(D.kind==='poster'&&D.poster){const [x,z]=D.poster;D.posterM=MH.card((g,w,h)=>{const t=posterTex(D).image;g.drawImage(t,0,0,w,h)},0.42,0.57,x,z,{y:surfaceY(x,z)+1.05,px:200});D.door=doorNear(x,z)||D.poster}
    if(D.kind==='person'){D.bang=card(bangTex,0.18,0.27)}
    D.itemM=card(tex(96,96,(g,w,h)=>D.draw(g,w,h)),0.36,0.36);D.itemM.visible=false;
  }
  // ---- each frame ----
  const ppl=D=>people[D.person%people.length];
  let talking=false;const carrying=()=>DEFS.filter(D=>st(D.id)===2);
  MISSIONS.stepHooks.push(dt=>{
    const on=DAY.started&&state==='play'&&!INTERIOR.on;const tt=performance.now()/1000;
    for(const D of DEFS){const s=st(D.id);
      if(D.posterM)D.posterM.visible=on&&s<3;
      if(D.bang){const p=ppl(D);D.bang.visible=on&&s===0&&p&&p.m.visible!==false;if(D.bang.visible)D.bang.position.set(p.m.position.x,p.m.position.y+1.6+Math.sin(tt*3)*0.05,p.m.position.z)}
      // the item: on the ground once known; with you while you carry it (the cat walks behind you)
      D.itemM.visible=on&&(s===1||(s===2&&D.follow));
      if(s===1){D.itemM.position.set(D.item[0],surfaceY(D.item[0],D.item[1])+0.22+Math.sin(tt*2+D.pay)*0.03,D.item[1])}
      if(s===2&&D.follow){const tx=P.x+Math.sin(P.yaw)*0.9,tz=P.z+Math.cos(P.yaw)*0.9;const p=D.itemM.position;p.x+=(tx-p.x)*Math.min(1,dt*3);p.z+=(tz-p.z)*Math.min(1,dt*3);p.y=surfaceY(p.x,p.z)+0.2}
      if(!on||talking||INTRO.ui.box.style.display==='block')continue;
      // read the poster / talk to the neighbour
      if(s===0){let near=false;if(D.kind==='poster'&&D.poster)near=Math.hypot(P.x-D.poster[0],P.z-D.poster[1])<1.5;
        if(D.kind==='person'){const p=ppl(D);near=p&&Math.hypot(P.x-p.m.position.x,P.z-p.m.position.z)<1.4}
        if(near){talking=true;ui().lines(D.read,()=>{talking=false;ST[D.id]=1;save();MH.toast('Lost and found: look for '+D.name+'. It\u2019s marked on your map.')},true,D.kind==='poster'?'Poster':'Neighbour')}}
      // pick it up
      if(s===1&&Math.hypot(P.x-D.item[0],P.z-D.item[1])<0.8){ST[D.id]=2;save();MH.toast(D.follow?'You found '+D.name+'! She follows you.':'You found '+D.name+'! Bring it back.')}
      // bring it back
      if(s===2){let at=false;if(D.kind==='poster'&&D.door)at=Math.hypot(P.x-D.door[0],P.z-D.door[1])<1.6;if(D.kind==='person'){const p=ppl(D);at=p&&Math.hypot(P.x-p.m.position.x,P.z-p.m.position.z)<1.5}
        if(at){talking=true;ui().lines(D.thanks,()=>{talking=false;ST[D.id]=3;save();P2.addCoins(D.pay)},true,D.kind==='poster'?'Owner':'Neighbour')}}
    }
  });
  // ---- map dots and Tasks ----
  const oldMap=P2.drawMap;P2.drawMap=()=>{oldMap&&oldMap();if(!DAY.started)return;
    for(const D of DEFS){const s=st(D.id);let x=null,z=null;if(s===1){[x,z]=D.item}else if(s===2){if(D.kind==='poster'&&D.door)[x,z]=D.door;else{const p=ppl(D);if(p){x=p.m.position.x;z=p.m.position.z}}}
      if(x===null)continue;hc.beginPath();hc.arc(hudX(x),hudZ(z),4*HS,0,TAU);hc.fillStyle='#f2d35c';hc.fill();hc.strokeStyle='#1a1a1a';hc.lineWidth=1.5*HS;hc.stroke()}};
  const oldTop=P2.tasksTop;P2.tasksTop=panel=>{oldTop&&oldTop(panel);if(!DAY.started)return;const known=DEFS.filter(D=>st(D.id)>0);
    const g=document.createElement('h3');g.textContent='Lost and found';panel.appendChild(g);
    if(!known.length){const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='Nothing yet';const sm=document.createElement('small');sm.textContent='Look for LOST posters on lampposts, and neighbours with a "!" over their head.';sp.appendChild(sm);r.appendChild(sp);panel.appendChild(r);return}
    for(const D of known){const s=st(D.id);const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent=D.name[0].toUpperCase()+D.name.slice(1);
      const sm=document.createElement('small');sm.textContent=(s===1?'Find it (yellow dot on your map)':s===2?'Bring it back (yellow dot on your map)':'Returned')+' · reward $'+D.pay;sp.appendChild(sm);r.appendChild(sp);
      const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=s===3?'done':s===2?'carrying':'looking';ch.style.background=s===3?'#9fd18a':'#fcfaf4';r.appendChild(ch);panel.appendChild(r)}};
  L.reset=()=>{for(const k in ST)delete ST[k];save()};
  L.defs=DEFS;L.st=st;
  return L;
})();
globalThis.LOST=LOST;
