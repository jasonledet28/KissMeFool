# Missions: Find + Collectables (fork fix_m_find). Owner's list (20 Dec): Missing Tooth, Message in a Bottle, Shoe Decorations,
# Graffiti Photos. Built on the missions frame (fix_missions): code goes in at /*MISSION_SLOT*/, which stays in place for the next step.
#  - find.tooth: wraps the existing tooth quest (QUEST, questStage, questAsked): markers lead to Iris, then the tooth, then back to Iris.
#  - find.bottle: a bottle washes up on the beach; three letters from a pen pal (Pip, across the water); you answer each at a mailbox;
#    the last asks you to visit, so you collect three planks around town and build a little boat at the end of the pier.
#  - collect.decor: six shoe decorations hidden on the sidewalks (laces, patch, sticker, glitter, marker doodle, pin); each one found
#    goes in the inventory and shows on your shoes from then on (kept between visits).
#  - collect.photo: walk up to his graffiti (wall paintings and sticker pieces), tap the camera when one is in view; the photo (his own
#    pixels, from the painting's texture) goes in your inspiration book. Eight photos finish it.
# Everything drawn here (bottle, letters, planks, boat, markers, decorations, camera/book buttons) is DERIVED placeholder art; the photos
# are his graffiti pixels. No other text in the page is changed: only the marker is replaced.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
SLOT='/*MISSION_SLOT*/'
assert s.count(SLOT)==1
js=r'''
// ======== MISSIONS: FIND + COLLECTABLES (fix_m_find). PLACEHOLDER drawings throughout, except the graffiti photos (his pixels) ========
const MF={};
// a marker that can move: the frame's bouncing marker, re-based on each move
MF.mark=(x,z,y)=>{const m=MH.marker(x,z,y);m.userData.lift0=(y||0)+0.9;return m};
MF.move=(m,x,z,y)=>{if(!m)return;const by=(y!==undefined?y:surfaceY(x,z))+m.userData.lift0;m.position.x=x;m.position.z=z;m.userData.by=by};
// a paper panel for letters and the book; closes on its button
const mfCSS=document.createElement('style');mfCSS.textContent=`
.mfPanel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;width:min(440px,90vw);max-height:80vh;overflow:auto;padding:24px 32px;border:2px solid #1a1a1a;border-radius:16px;background:#fcfaf4;font:16px Georgia,serif;line-height:1.5;z-index:31}
.mfPanel h3{margin:0 0 8px;font-size:18px}.mfPanel .ok{display:block;margin:16px auto 0;font:15px Georgia,serif;padding:8px 24px;border:2px solid #1a1a1a;border-radius:8px;background:#f2d35c;cursor:pointer}
.mfPanel.letter{background:#fbf3df;background-image:repeating-linear-gradient(#fbf3df 0 31px,#c9d8e6 31px 32px)}
.mfGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:16px}.mfGrid figure{margin:0}.mfGrid canvas{width:100%;border:2px solid #1a1a1a;background:#fff;transform:rotate(-1deg)}.mfGrid figcaption{font-size:12px;opacity:.7}
.mfBtn{position:fixed;bottom:96px;left:50%;transform:translateX(-50%);display:none;padding:8px 24px;border:2px solid #1a1a1a;border-radius:24px;background:#fcfaf4;font:bold 16px Georgia,serif;cursor:pointer;z-index:9}
#mfBook{left:auto;right:16px;bottom:96px;transform:none;font-size:14px;padding:8px 16px}
#mfFlash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40;transition:opacity .35s}`;
document.head.appendChild(mfCSS);
MF.panel=document.createElement('div');MF.panel.className='mfPanel';document.body.appendChild(MF.panel);
['pointerdown','pointerup','click'].forEach(ev=>MF.panel.addEventListener(ev,e=>e.stopPropagation()));
MF.show=(title,html,cls,onOk)=>{MF.panel.className='mfPanel'+(cls?' '+cls:'');MF.panel.innerHTML='';const h=document.createElement('h3');h.textContent=title;MF.panel.appendChild(h);
  const body=document.createElement('div');if(typeof html==='string')body.innerHTML=html;else body.appendChild(html);MF.panel.appendChild(body);
  const b=document.createElement('button');b.className='ok';b.textContent='OK';b.onclick=()=>{MF.panel.style.display='none';onOk&&onOk()};MF.panel.appendChild(b);MF.panel.style.display='block'};
// small ink drawings for items (64 x 64)
MF.ink=(x,fill,lw)=>{x.strokeStyle=SK_INK;x.fillStyle=fill||SK_PAPER;x.lineWidth=lw||3};
// sidewalk spots the shoes can reach (the frame's list can include the far side of 7th Ave, outside the walkable edge)
MF.spots=(n,seed)=>MH.sidewalkSpots(n*3,seed).filter(([x,z])=>x>edgeWestMin(z)+0.4&&x<WX1-2.4&&z>PARK_Z0+0.4&&z<CEM_Z+65).slice(0,n);
// the nearest of a list of [x,z] spots to the shoes
MF.nearest=list=>{let b=null,bd=1e9;for(const p of list){const d=Math.hypot(P.x-p[0],P.z-p[1]);if(d<bd){bd=d;b=p}}return [b,bd]};

// ---------------- find.tooth: the existing tooth quest, as a mission ----------------
missionRegister({id:'find.tooth',group:'Find',title:'Missing Tooth',desc:'A neighbour lost a tooth: help find it',
  objective:'Find Iris (the pink dot on the map) and ask her what is wrong.',
  start(MH){const t=MH.talkerByKey(QUEST.giver);this.t=t;
    if(questStage>=2){MH.missionDone('find.tooth','You already found Iris\'s tooth.');return}
    this.m=MF.mark(QUEST.toothX,QUEST.toothZ,0.4);this.st=-1},
  stop(){MH.remove(this.m);this.m=null},
  frame(dt,MH){if(!this.m)return;
    const st=questStage===0&&!questAsked?0:questStage===0?1:questStage===1?2:3;
    if(st===3){MH.missionDone('find.tooth','Iris has her tooth back. You got a candy!');return}
    if(st!==this.st){this.st=st;MH.hud(['Find Iris (the pink dot on the map) and ask her what is wrong.','Look for the tooth on the sidewalk by the park.','Bring the tooth back to Iris and tap her to talk.'][st])}
    if(st===1)MF.move(this.m,QUEST.toothX,QUEST.toothZ,0.2);
    else if(this.t&&this.t.obj){this.t.obj.getWorldPosition(_tp);MF.move(this.m,_tp.x,_tp.z,1.0)}},
  progressText(){return questStage>=2?'found':questStage===1?'tooth in hand':'not found yet'}});

// ---------------- find.bottle: a pen pal across the water ----------------
{
  const LETTERS=[
    ['A letter in a bottle!','Hello whoever finds this!<br>My name is Pip. I live in the lighthouse across the water. I can see your neighbourhood from my window, all those stoops and trees.<br>Will you write back? Put your letter in any mailbox. The gulls bring me everything.<br>— Pip'],
    ['Another bottle!','You wrote back! I read your letter three times.<br>Here the wind never stops and the gulls steal my socks. What are your shoes like? Mine are rubber boots, very squeaky.<br>Write again soon!<br>— Pip'],
    ['A third bottle','I have an idea. Come and visit! It is not far by boat.<br>You will need three good planks. People leave old wood on the sidewalks all the time. Find them, take them to the end of the pier, and build a little boat.<br>I will light the lamp so you can find me.<br>— Pip']];
  const drawBottle=(g,W,H)=>{g.save();g.translate(W/2,H/2);g.rotate(-0.5);g.lineWidth=5;g.strokeStyle=SK_INK;g.fillStyle='rgba(150,200,170,.85)';
    g.beginPath();g.moveTo(-W*0.36,-H*0.13);g.lineTo(W*0.14,-H*0.13);g.lineTo(W*0.24,-H*0.06);g.lineTo(W*0.4,-H*0.06);g.lineTo(W*0.4,H*0.06);g.lineTo(W*0.24,H*0.06);g.lineTo(W*0.14,H*0.13);g.lineTo(-W*0.36,H*0.13);g.closePath();g.fill();g.stroke();
    g.fillStyle='#c98f5a';g.fillRect(W*0.4,-H*0.05,W*0.07,H*0.1);g.strokeRect(W*0.4,-H*0.05,W*0.07,H*0.1);g.fillStyle='#f3e3c3';g.fillRect(-W*0.26,-H*0.07,W*0.3,H*0.14);g.restore()};
  const drawPlank=(g,W,H)=>{g.lineWidth=5;g.strokeStyle=SK_INK;g.fillStyle='#b8875a';g.save();g.translate(W/2,H/2);g.rotate(-0.15);g.fillRect(-W*0.42,-H*0.14,W*0.84,H*0.28);g.strokeRect(-W*0.42,-H*0.14,W*0.84,H*0.28);
    g.strokeStyle='rgba(60,35,15,.5)';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-W*0.38,-H*0.06+i*H*0.06);g.lineTo(W*0.38,-H*0.05+i*H*0.06);g.stroke()}g.fillStyle=SK_INK;g.beginPath();g.arc(-W*0.34,0,3,0,7);g.arc(W*0.34,0,3,0,7);g.fill();g.restore()};
  MH.addItem({id:'plank',name:'Plank',desc:'Good wood for a little boat.',draw:x=>{MF.ink(x,'#b8875a');x.save();x.translate(32,32);x.rotate(-0.4);x.fillRect(-26,-8,52,16);x.strokeRect(-26,-8,52,16);x.restore()}});
  MH.addItem({id:'letter',name:'Letters from Pip',desc:'Letters in bottles from the lighthouse across the water.',draw:x=>{MF.ink(x,'#fbf3df');x.fillRect(10,16,44,32);x.strokeRect(10,16,44,32);x.beginPath();x.moveTo(10,16);x.lineTo(32,34);x.lineTo(54,16);x.stroke()}});
  const mailboxes=()=>[].concat(FI.mailUS||[],FI.mailArch||[]).map(o=>[o.x,o.z]);
  const bottleSpot=k=>{const x=-200-k*9, z=beachW(x)-1.1;return [x,z]};
  missionRegister({id:'find.bottle',group:'Find',title:'Message in a Bottle',desc:'A pen pal, and one day a boat to go and meet them',
    objective:'Something is glinting on the beach, west of the 7th Ave walk.',
    start(MH){this.k=MH.load('bottle.k',0);this.go(MH)},
    // stages: 'bottle' (pick up letter k), 'mail' (answer it), 'wait' (a new bottle is coming), 'planks', 'pier'
    go(MH){this.clear();const k=this.k;
      if(k<3){this.stage='bottle';const [x,z]=bottleSpot(k);this.obj=MH.card(drawBottle,0.55,0.32,x,z,{lift:0.02});this.m=MF.mark(x,z,0.2);this.tgt=[x,z];
        MH.hud(k===0?'Something is glinting on the beach, west of the 7th Ave walk.':'A new bottle washed up on the beach!')}
      else{this.stage='planks';this.got=MH.load('bottle.planks',0);this.spots=MF.spots(3,4141);this.planks=this.spots.map((p,i)=>i<this.got?null:MH.card(drawPlank,0.7,0.28,p[0],p[1],{lift:0.02}));
        this.ms=this.spots.map((p,i)=>i<this.got?null:MF.mark(p[0],p[1],0.2));this.hudPlanks(MH)}},
    hudPlanks(MH){MH.hud(this.got<3?'Find three planks around town: '+this.got+' of 3. Then go to the end of the pier.':'Take the planks to the end of the pier (foot of 8th Ave).')},
    clear(){MH.remove(this.obj);MH.remove(this.m);this.obj=this.m=null;(this.planks||[]).forEach(o=>MH.remove(o));(this.ms||[]).forEach(o=>MH.remove(o));this.planks=this.ms=null},
    stop(){this.clear()},
    frame(dt,MH){
      if(this.stage==='bottle'&&MH.near(this.tgt[0],this.tgt[1],1.2)){const L=LETTERS[this.k];MH.remove(this.obj);MH.remove(this.m);this.obj=this.m=null;MH.give('letter');
        this.stage='read';MF.show(L[0],L[1],'letter',()=>{if(this.k<2){this.stage='mail';this.m=MF.mark(0,0,0.6);MH.hud('Write back: walk up to any mailbox.')}else{this.k=3;MH.save('bottle.k',3);this.go(MH)}})}
      else if(this.stage==='mail'){const [b,d]=MF.nearest(mailboxes());if(b)MF.move(this.m,b[0],b[1],0.6);
        if(b&&d<1.3){MH.remove(this.m);this.m=null;this.k++;MH.save('bottle.k',this.k);this.stage='wait';this.wt=8;MH.toast('Letter sent! The gulls will take it to Pip.');MH.hud('Wait for Pip to write back…')}}
      else if(this.stage==='wait'){this.wt-=dt;if(this.wt<=0)this.go(MH)}
      else if(this.stage==='planks'){
        this.spots.forEach((p,i)=>{if(this.planks[i]&&MH.near(p[0],p[1],1.2)){MH.remove(this.planks[i]);MH.remove(this.ms[i]);this.planks[i]=this.ms[i]=null;this.got++;MH.save('bottle.planks',this.got);MH.give('plank');MH.toast('A plank! '+this.got+' of 3');this.hudPlanks(MH)}});
        if(this.got>=3){this.stage='pier';this.m=MF.mark(PIER.x,PIER.ez1-1.2,PIER.y-surfaceY(PIER.x,PIER.ez1-1.2)+0.2)}}
      else if(this.stage==='pier'){if(MH.near(PIER.x,PIER.ez1-1.2,2.0)&&Math.abs(P.y-PIER.y)<0.5){MH.remove(this.m);this.m=null;for(let i=0;i<3;i++)MH.take('plank');
        // the boat: a little wooden boat with a sail, bobbing in the water off the end of the pier (PLACEHOLDER)
        const bx=PIER.x+1.5,bz=PIER.ez1+4.5;const boat=MH.card((g,W,H)=>{g.lineWidth=6;g.strokeStyle=SK_INK;g.fillStyle='#b8875a';g.beginPath();g.moveTo(W*0.05,H*0.62);g.lineTo(W*0.95,H*0.62);g.lineTo(W*0.8,H*0.92);g.lineTo(W*0.2,H*0.92);g.closePath();g.fill();g.stroke();
          g.beginPath();g.moveTo(W*0.5,H*0.62);g.lineTo(W*0.5,H*0.06);g.stroke();g.fillStyle='#f3eee4';g.beginPath();g.moveTo(W*0.52,H*0.1);g.lineTo(W*0.88,H*0.56);g.lineTo(W*0.52,H*0.56);g.closePath();g.fill();g.stroke();
          g.fillStyle='#c25b4a';g.beginPath();g.moveTo(W*0.5,H*0.06);g.lineTo(W*0.66,H*0.12);g.lineTo(W*0.5,H*0.18);g.fill()},2.4,2.1,bx,bz,{y:waterY(bx)-0.25,billboard:true});
        boat.userData.bob=true;this.boat=boat;this.stage='done';
        MF.show('You built a boat!','Three planks, a sail made from an old sheet, and a lot of tape. Out across the water, a lighthouse lamp blinks on.<br><br>Pip is waiting. (To be continued.)','letter',()=>MH.missionDone('find.bottle','You built a boat to visit Pip!'))}}
    },
    progressText(MH){const k=MH.load('bottle.k',0);return k<3?'letters '+k+' of 3':'planks '+MH.load('bottle.planks',0)+' of 3'}});
}

// ---------------- collect.decor: decorations for your shoes ----------------
{
  const DECOR=[
    ['laces','Rainbow laces','Laces in every colour.',  (g,W,H)=>{const C=['#e8574a','#f2a33a','#f2d35c','#7cc46a','#5aa6e0','#9b7be0'];g.lineWidth=W*0.09;g.lineCap='round';C.forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.moveTo(W*0.15,H*(0.2+i*0.12));g.lineTo(W*0.85,H*(0.14+i*0.12));g.stroke()})},[0.5,0.62,0.12,0.1]],
    ['patch','A smiley patch','A stitched patch with a grin.',(g,W,H)=>{g.fillStyle='#f2d35c';g.strokeStyle=SK_INK;g.lineWidth=W*0.08;g.beginPath();g.arc(W/2,H/2,W*0.4,0,7);g.fill();g.stroke();g.setLineDash([W*0.06,W*0.05]);g.lineWidth=W*0.03;g.beginPath();g.arc(W/2,H/2,W*0.32,0,7);g.stroke();g.setLineDash([]);
      g.fillStyle=SK_INK;g.beginPath();g.arc(W*0.38,H*0.42,W*0.05,0,7);g.arc(W*0.62,H*0.42,W*0.05,0,7);g.fill();g.lineWidth=W*0.06;g.beginPath();g.arc(W/2,H*0.52,W*0.18,0.15*Math.PI,0.85*Math.PI);g.stroke()},[0.27,0.45,0.075,0.075]],
    ['sticker','A star sticker','A shiny star to stick on.', (g,W,H)=>{g.fillStyle='#e8574a';g.strokeStyle=SK_INK;g.lineWidth=W*0.07;g.beginPath();for(let k=0;k<=10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?W*0.2:W*0.45;g.lineTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r)}g.closePath();g.fill();g.stroke()},[0.74,0.3,0.07,0.07]],
    ['glitter','Glitter','A pinch of glitter. It gets everywhere.',(g,W,H)=>{const C=['#f2d35c','#f29cc0','#8fc9ea','#ffffff'];for(let i=0;i<70;i++){g.fillStyle=C[i%4];const x=W*(0.05+0.9*((i*37)%100)/100),y=H*(0.1+0.8*((i*53)%100)/100),r=W*0.012+((i*7)%5)*W*0.004;
      g.beginPath();g.moveTo(x,y-r*2);g.lineTo(x+r*0.6,y);g.lineTo(x,y+r*2);g.lineTo(x-r*0.6,y);g.fill()}},[0.5,0.5,1.0,1.0]],
    ['marker','A marker doodle','A doodle drawn right on the shoe.',(g,W,H)=>{g.strokeStyle='#3b5fc0';g.lineWidth=W*0.05;g.lineCap='round';g.beginPath();for(let i=0;i<=40;i++){const f=i/40;g.lineTo(W*(0.08+0.84*f),H*(0.5+0.28*Math.sin(f*Math.PI*5)))}g.stroke()},[0.55,0.17,0.16,0.05]],
    ['pin','A button pin','A round pin with a heart.',(g,W,H)=>{g.fillStyle='#fcfaf4';g.strokeStyle=SK_INK;g.lineWidth=W*0.08;g.beginPath();g.arc(W/2,H/2,W*0.4,0,7);g.fill();g.stroke();g.fillStyle='#e8574a';g.beginPath();g.moveTo(W/2,H*0.7);g.bezierCurveTo(W*0.15,H*0.45,W*0.32,H*0.2,W/2,H*0.38);g.bezierCurveTo(W*0.68,H*0.2,W*0.85,H*0.45,W/2,H*0.7);g.fill()},[0.34,0.8,0.06,0.06]]];
  // items for the inventory (the same drawings, in the 64 x 64 box)
  for(const [id,name,desc,draw] of DECOR)MH.addItem({id:'decor_'+id,name,desc,draw:x=>{draw(x,64,64)}});
  // on the shoes: each decoration is a small picture on both shoe cards, kept in the card's own picture space (0..1 across and up),
  // in front of and behind the card so it shows whichever way the card faces. Added as children of the shoe card meshes only.
  const decTex={};const texOf=(id,draw)=>{if(decTex[id])return decTex[id];const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'),64,64);return decTex[id]=new THREE.CanvasTexture(c)};
  const onShoes=[];   // {mesh,card,spot}
  const showOnShoes=(id)=>{const d=DECOR.find(e=>e[0]===id);if(!d||onShoes.some(o=>o.id===id)||typeof SHOES==='undefined')return;
    for(const S of SHOES){const card=S.card.userData.card;for(const zz of [0.004,-0.004]){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texOf(id,d[3]),transparent:true,alphaTest:0.1,side:THREE.DoubleSide,depthWrite:false}));
      m.renderOrder=3;m.frustumCulled=false;card.add(m);onShoes.push({id,mesh:m,card,spot:d[4],z:zz})}}};
  const fitOnShoes=()=>{for(const o of onShoes){const c=o.card,sx=c.scale.x||1,sy=c.scale.y||1,[fx,fy,w,h]=o.spot,u=SHOE_PU*SHOE_META[PS.idleFrame].h;   // the shoe's height in units
      const ww=w===1?1:w*u/sx*3.2, hh=h===1?1:h*u/sy*3.2;o.mesh.scale.set(w===1?1:ww,h===1?1:hh,1);o.mesh.position.set(fx,fy,o.z/Math.max(1e-6,1))}};
  MH.onStep(()=>{if(onShoes.length)fitOnShoes()});
  setTimeout(()=>{for(const id of MH.load('decor.found',[]))showOnShoes(id)},0);
  globalThis.MF_DECOR={showOnShoes,onShoes};
  missionRegister({id:'collect.decor',group:'Collectables',title:'Shoe Decorations',desc:'Laces, patches, stickers, glitter, marker drawings, pins',
    objective:'Six decorations are hidden on the sidewalks. Find them all.',
    start(MH){this.found=MH.load('decor.found',[]);const spots=MF.spots(DECOR.length,909);this.items=DECOR.map((d,i)=>{if(this.found.includes(d[0]))return null;const [x,z]=spots[i];
        // a sparkle and the decoration, floating a little off the sidewalk
        const c=MH.card((g,W,H)=>{g.fillStyle='rgba(255,240,150,.55)';g.beginPath();g.arc(W/2,H/2,W*0.48,0,7);g.fill();g.save();g.translate(W*0.2,H*0.2);d[3](g,W*0.6,H*0.6);g.restore();
          g.strokeStyle='#f2d35c';g.lineWidth=3;for(let k=0;k<4;k++){const a=k*Math.PI/2+0.4;g.beginPath();g.moveTo(W/2+Math.cos(a)*W*0.34,H/2+Math.sin(a)*H*0.34);g.lineTo(W/2+Math.cos(a)*W*0.47,H/2+Math.sin(a)*H*0.47);g.stroke()}},0.45,0.45,x,z,{lift:0.25});
        c.userData.bob=true;return {d,x,z,c}});this.say(MH)},
    say(MH){const left=this.items.filter(Boolean);if(!left.length)return;const [b,dist]=MF.nearest(left.map(o=>[o.x,o.z]));
      MH.hud('Decorations found: '+this.found.length+' of '+DECOR.length+'. The nearest sparkle is about '+Math.round(dist)+' steps away.')},
    stop(MH){(this.items||[]).forEach(o=>o&&MH.remove(o.c));this.items=null},
    frame(dt,MH){if(!this.items)return;this.t=(this.t||0)+dt;
      this.items.forEach((o,i)=>{if(o&&MH.near(o.x,o.z,1.0)){MH.remove(o.c);this.items[i]=null;this.found.push(o.d[0]);MH.save('decor.found',this.found);MH.give('decor_'+o.d[0]);showOnShoes(o.d[0]);
        MH.toast(o.d[1]+' for your shoes! ('+this.found.length+' of '+DECOR.length+')')}});
      if(this.found.length>=DECOR.length){MH.missionDone('collect.decor','Your shoes are fully decorated!');return}
      if(this.t>0.5){this.t=0;this.say(MH)}},
    progressText(MH){return MH.load('decor.found',[]).length+' of '+DECOR.length}});
}

// ---------------- collect.photo: graffiti photos for the inspiration book ----------------
{
  const GOAL=8;
  // the targets: his wall paintings (the first one and the round-town ones) and one of each sticker piece on the walls
  const targets=[];
  const camBtn=document.createElement('button');camBtn.className='mfBtn';camBtn.textContent='📷  Take a photo';document.body.appendChild(camBtn);
  const bookBtn=document.createElement('button');bookBtn.className='mfBtn';bookBtn.id='mfBook';bookBtn.textContent='📖 Book';document.body.appendChild(bookBtn);
  const flash=document.createElement('div');flash.id='mfFlash';document.body.appendChild(flash);
  for(const b of [camBtn,bookBtn])['pointerdown','pointerup'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
  const buildTargets=()=>{if(targets.length||typeof GRAFFITI_TOWN==='undefined')return;
    if(typeof GRAFFITI!=='undefined'&&GRAFFITI)targets.push({id:'w0',name:'The big wall painting on Carroll St',x:GRAFFITI.position.x,y:GRAFFITI.position.y,z:GRAFFITI.position.z,kind:'mesh',mesh:GRAFFITI});
    GRAFFITI_TOWN.paintings.forEach(([axis,sign,c,a,w,h,yl,yr,u0,v0,u1,v1],k)=>{const y=(yl+yr)/2+h/2;targets.push({id:'w'+(k+1),name:'Wall painting '+(k+2),x:axis===0?a:c,y,z:axis===0?c:a,kind:'mesh',mesh:GRAFFITI_TOWN.walls[k],uv:[u0,v0,u1,v1]})});
    const seen=new Set();GRAFFITI_TOWN.quads.forEach(([pi,axis,sign,c,a,y,w,h])=>{if(seen.has(pi))return;seen.add(pi);targets.push({id:'s'+pi,name:'Sticker piece '+(pi+1),x:axis===0?a:c,y,z:axis===0?c:a,kind:'piece',pi})})};
  // the snapshot: his own pixels from the painting's texture (or the piece cut from the sticker atlas), drawn into a small photo
  const snap=t=>{const c=document.createElement('canvas');c.width=200;c.height=150;const g=c.getContext('2d');g.fillStyle='#f3eee4';g.fillRect(0,0,200,150);
    let img=null,sx=0,sy=0,sw=0,sh=0;
    if(t.kind==='mesh'){const m=t.mesh.material.map;img=m&&m.image;if(img){const W=img.width,H=img.height,[u0,v0,u1,v1]=t.uv||[0,0,1,1];sx=u0*W;sy=v0*H;sw=(u1-u0)*W;sh=(v1-v0)*H}}
    else{const m=GRAFFITI_TOWN.mesh.material.map;img=m&&m.image;if(img){const s=globalThis.GRAFFITI_TOWN_R&&GRAFFITI_TOWN_R[t.pi];if(s){[sx,sy,sw,sh]=s}else img=null}}
    if(img&&sw>0&&sh>0){const k=Math.min(184/sw,134/sh),w=sw*k,h=sh*k;try{g.drawImage(img,sx,sy,sw,sh,100-w/2,75-h/2,w,h)}catch(e){}}
    return c};
  const bookPanel=()=>{const got=MH.load('photo.list',[]);const grid=document.createElement('div');grid.className='mfGrid';
    if(!got.length){const p=document.createElement('p');p.textContent='No photos yet. Find some graffiti and tap the camera.';grid.appendChild(p)}
    for(const id of got){const t=targets.find(q=>q.id===id);if(!t)continue;const f=document.createElement('figure');f.appendChild(snap(t));const cap=document.createElement('figcaption');cap.textContent=t.name;f.appendChild(cap);grid.appendChild(f)}
    MF.show('Inspiration book ('+got.length+' photos)',grid)};
  bookBtn.onclick=()=>bookPanel();
  const _v=new THREE.Vector3();
  missionRegister({id:'collect.photo',group:'Collectables',title:'Graffiti Photos',desc:'Photograph graffiti for your inspiration book',
    objective:'Find graffiti around town. When one is in view, tap the camera.',
    always:true,
    start(MH){buildTargets();bookBtn.style.display='block';this.hudNow(MH)},
    hudNow(MH){MH.hud('Photos in your book: '+MH.load('photo.list',[]).length+' of '+GOAL+'. Walk up to a wall painting or a sticker piece.')},
    stop(MH){camBtn.style.display='none';bookBtn.style.display='none'},
    frame(dt,MH){if(this.state!=='active'){camBtn.style.display='none';return}buildTargets();
      const got=MH.load('photo.list',[]);let best=null,bd=1e9;
      for(const t of targets){if(got.includes(t.id))continue;const d=Math.hypot(P.x-t.x,P.z-t.z);if(d>9||d>bd)continue;
        _v.set(t.x,t.y,t.z).project(cam);if(_v.z>1||Math.abs(_v.x)>0.85||Math.abs(_v.y)>0.9)continue;best=t;bd=d}
      this.cur=best;camBtn.style.display=best?'block':'none'},
    progressText(MH){return MH.load('photo.list',[]).length+' of '+GOAL}});
  camBtn.onclick=()=>{const m=MISSIONS.byId['collect.photo'],t=m.cur;if(!t)return;const got=MH.load('photo.list',[]);if(got.includes(t.id))return;
    got.push(t.id);MH.save('photo.list',got);flash.style.transition='none';flash.style.opacity='0.9';requestAnimationFrame(()=>{flash.style.transition='opacity .35s';flash.style.opacity='0'});
    MH.toast('Snap! '+t.name+' is in your book ('+got.length+' of '+GOAL+')');m.hudNow(MH);
    if(got.length>=GOAL)setTimeout(()=>MH.missionDone('collect.photo','Your inspiration book is full of graffiti photos!'),600)};
}
'''
s=s.replace(SLOT,js+SLOT)
# the sticker atlas rectangles are local to the graffiti block: expose them for the photo crop (one added line inside that block)
A="  globalThis.GRAFFITI_TOWN={mesh,walls,quads:GT_Q,paintings:GT_W};"
assert s.count(A)==1
s=s.replace(A,A+"\n  globalThis.GRAFFITI_TOWN_R=GT_R;   // MISSIONS (fix_m_find): the sticker pieces' atlas rectangles, for the graffiti photos")
open(dst,'w').write(s);print('find + collectables missions in:',dst)
