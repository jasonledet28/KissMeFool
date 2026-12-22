// ======== STORY, CHAPTER 1: THE BOX (fix_phase2 / story.js, 21 Dec 2026) ========
// Owner's story (planning doc, "Whose shoes?"): the shoes find things, not people. Chapter 1: the shoebox bed is the shoes' own box,
// with a price tag naming the store. From Day 2 the tag can be noticed (tap it); it names a shoe store on 7th Ave. In the store's
// window: the same shoes, brand new. A memory flash: being tried on. Then the store is open for good, with a customizing machine
// (socks for now; laces and more later). No names, nobody in town knows the kid.
// PLACEHOLDER art: the price tag, the store sign, the window display, the memory flash, the machine panel.
const STORY=(()=>{
  const S={};
  const INK='#1a1a1a',PAPER='#fbf8f0';
  const STORE='Slope Sole Shoes';
  const sv=MH.load('story',{ch:1,step:'locked'});S.ch=sv.ch;S.step=sv.step;
  const save=()=>MH.save('story',{ch:S.ch,step:S.step});
  const inHome=()=>INTERIOR.on&&INTERIOR.roomKey==='treehouse';
  const ui=()=>INTRO.ui;
  // ---- where the store is: another shop on the pizza place's 7th Ave row, a block or so away ----
  const FACE=AVE[0]+RD_HALF_A+SWALK_W;
  const SH=(()=>{const B=P2.shops&&P2.shops.bodega;if(!B)return null;const taken=[B.lot,P2.shops.electronics&&P2.shops.electronics.lot];
    const L=lots.filter(l=>l.fc&&l.fc.shop&&Math.abs(l.x-B.lot.x)<1&&!taken.includes(l)&&l.fc.shop!=='pizza');
    L.sort((a,b)=>Math.abs(Math.abs(a.z-B.z)-28)-Math.abs(Math.abs(b.z-B.z)-28));const l=L[0];if(!l)return null;
    return {lot:l,x:FACE-0.8,z:l.z}})();
  S.shop=SH;
  const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
  const flat=(t,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:0.05,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.set(x,y,z);m.rotation.y=ry;m.userData.seeFlat=true;scene.add(m);return m};
  // ---- the store front: sign over the shop, the shoes in the window ----
  if(SH){const z=SH.z,x=FACE-0.06,gy=H(x,z);
    SH.sign=flat(tex(512,112,(g)=>{g.fillStyle='#e9d7b0';g.fillRect(4,4,504,104);g.strokeStyle=INK;g.lineWidth=8;g.strokeRect(4,4,504,104);
      g.fillStyle='#7a3b2e';g.font='bold 50px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(STORE.toUpperCase(),256,60)}),3.3,0.9,x-0.04,gy+2.68,z+0.55,-Math.PI/2);   /* over the shop's own sign */
    // the window: a little stand with the same shoes on it, and a price card
    const shoeT=shoeTex(PS.idleFrame);
    SH.display=flat(shoeT,0.7,0.5,x-0.03,gy+1.05,z+0.95,-Math.PI/2);
    SH.stand=flat(tex(128,64,(g)=>{g.fillStyle='#c9a77a';g.fillRect(8,8,112,40);g.strokeStyle=INK;g.lineWidth=5;g.strokeRect(8,8,112,40);g.fillRect(56,48,16,14);g.strokeRect(56,48,16,14)}),0.8,0.4,x-0.025,gy+0.68,z+0.95,-Math.PI/2);
    SH.card=flat(tex(96,64,(g)=>{g.fillStyle=PAPER;g.fillRect(4,4,88,56);g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(4,4,88,56);g.fillStyle=INK;g.font='bold 22px Georgia, serif';g.textAlign='center';g.fillText('NEW!',48,30);g.font='16px Georgia, serif';g.fillText('$34.99',48,50)}),0.3,0.2,x-0.035,gy+0.9,z+1.45,-Math.PI/2);
    SH.window={x:FACE-1.2,z:z+0.95}}
  // ---- the price tag on the shoebox (inside the treehouse), with a bobbing "!" until it's read ----
  const tagTex=tex(160,112,(g)=>{g.fillStyle=PAPER;g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(30,10);g.lineTo(150,10);g.lineTo(150,102);g.lineTo(30,102);g.lineTo(8,56);g.closePath();g.fill();g.stroke();
    g.beginPath();g.arc(28,56,6,0,6.3);g.stroke();g.fillStyle=INK;g.font='bold 30px Georgia, serif';g.textAlign='center';g.fillText('$34.99',92,66)});
  const bangTex=tex(64,96,(g)=>{g.fillStyle='#f2d35c';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(22,8);g.lineTo(42,8);g.lineTo(38,62);g.lineTo(26,62);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(32,80,8,0,6.3);g.fill();g.stroke()});
  function decorate(R){if(!R||!R.api||R.tag)return;const d=R.d;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.24),new THREE.MeshBasicMaterial({map:tagTex,transparent:true,alphaTest:0.05,side:THREE.DoubleSide}));
    m.position.set(-1.2,0.32,-d/2+1.02);m.rotation.z=-0.18;R.group.add(m);R.tag=m;
    const b=new THREE.Sprite(new THREE.SpriteMaterial({map:bangTex,transparent:true,depthTest:false}));b.scale.set(0.16,0.24,1);b.position.set(-1.2,0.72,-d/2+1.02);R.group.add(b);R.bang=b}
  const oldDecorate=P2.decorate;P2.decorate=R=>{oldDecorate(R);decorate(R)};
  if(INTERIOR.room&&INTERIOR.roomKey==='treehouse')decorate(INTERIOR.room);
  // ---- the close-up of the tag ----
  const css=document.createElement('style');css.textContent=`
  #storyTag{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:360px;max-width:88vw;display:none;z-index:31;background:#fbf8f0;border:3px solid #1a1a1a;border-radius:16px;padding:24px 32px 24px;box-sizing:border-box;font-family:Georgia,serif;color:#1a1a1a;text-align:center;box-shadow:0 8px 0 rgba(26,26,26,.18)}
  #storyTag .tg{margin:0 auto 16px;width:240px;padding:16px 16px 16px 40px;border:3px solid #1a1a1a;clip-path:polygon(16% 0,100% 0,100% 100%,16% 100%,0 50%);background:#fff;position:relative}
  #storyTag .tg b{display:block;font-size:22px;letter-spacing:1px}#storyTag .tg span{display:block;font-size:15px;margin-top:8px}
  #storyTag .tg .pr{font-size:28px;font-weight:bold;margin-top:8px}
  #storyTag button{width:48px;height:48px;border-radius:24px;border:2px solid #1a1a1a;background:#f2d35c;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
  #storyFlash{position:fixed;inset:0;display:none;z-index:44;background:#f3ead6;opacity:0;transition:opacity 1s;cursor:pointer}
  #storyFlash canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:92vw;max-height:80vh}
`;
  document.head.appendChild(css);
  const tagEl=document.createElement('div');tagEl.id='storyTag';
  tagEl.innerHTML='<div class="tg"><b>'+STORE.toUpperCase()+'</b><span>7th Avenue, Brooklyn</span><span>High-tops · cream · size 4</span><div class="pr">$34.99</div></div><button aria-label="Done"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  document.body.appendChild(tagEl);
  tagEl.querySelector('button').onclick=()=>{tagEl.style.display='none';if(S.step==='tag'){S.step='find';save();MH.toast(STORE+' is marked on your map.')}};
  function showTag(){tagEl.style.display='block'}
  MH.onTap(ray=>{if(!inHome())return false;const R=INTERIOR.room;if(!R||!R.tag)return false;if(!ray.intersectObject(R.tag,false).length)return false;
    if(S.step==='locked')return false;showTag();return true});
  // ---- the memory flash: a quick sketch from the shoes' point of view (being tried on) ----
  const flashEl=document.createElement('div');flashEl.id='storyFlash';document.body.appendChild(flashEl);
  const fc=document.createElement('canvas');fc.width=900;fc.height=600;flashEl.appendChild(fc);
  function drawFlash(img){const g=fc.getContext('2d');g.clearRect(0,0,900,600);
    // soft vignette paper
    const gr=g.createRadialGradient(450,300,120,450,300,520);gr.addColorStop(0,'#fbf6e8');gr.addColorStop(1,'#d9c8a6');g.fillStyle=gr;g.fillRect(0,0,900,600);
    g.strokeStyle=INK;g.lineCap='round';g.lineJoin='round';
    // the store bench and the measuring plate on the floor
    g.lineWidth=7;g.beginPath();g.moveTo(80,470);g.lineTo(820,470);g.stroke();
    g.fillStyle='#bfb9aa';g.lineWidth=6;g.beginPath();g.moveTo(250,500);g.lineTo(650,500);g.lineTo(620,560);g.lineTo(280,560);g.closePath();g.fill();g.stroke();
    g.lineWidth=3;for(let x=300;x<610;x+=22){g.beginPath();g.moveTo(x,508);g.lineTo(x-6,552);g.stroke()}
    // the shoe, big, in the middle
    if(img&&img.complete&&img.naturalWidth){const w=420,h=w*img.naturalHeight/img.naturalWidth;g.drawImage(img,450-w/2,440-h,w,h)}
    // two hands: one holding the heel, one pulling the laces
    const hand=(x,y,r,flip)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(flip,1);g.fillStyle='#f0c9a4';g.lineWidth=6;
      g.beginPath();g.moveTo(-60,30);g.quadraticCurveTo(-70,-20,-30,-40);g.quadraticCurveTo(0,-56,30,-44);g.quadraticCurveTo(58,-30,50,0);g.quadraticCurveTo(40,30,0,36);g.closePath();g.fill();g.stroke();
      g.beginPath();g.moveTo(-60,30);g.lineTo(-140,60);g.lineTo(-150,20);g.lineTo(-66,-6);g.fill();g.stroke();
      g.lineWidth=4;g.beginPath();g.moveTo(-10,-46);g.quadraticCurveTo(10,-20,-2,4);g.stroke();g.beginPath();g.moveTo(14,-46);g.quadraticCurveTo(32,-22,22,2);g.stroke();g.restore()};
    hand(250,360,0.35,1);hand(560,250,-0.5,-1);
    // a lace pulled up into a loop
    g.lineWidth=5;g.strokeStyle='#8c8577';g.beginPath();g.moveTo(470,300);g.bezierCurveTo(500,220,560,200,560,250);g.stroke();
    // little motion marks
    g.strokeStyle=INK;g.lineWidth=4;for(const [x,y,a] of [[640,220,-0.4],[660,250,-0.1],[650,282,0.2]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+30*Math.cos(a),y+30*Math.sin(a));g.stroke()}
  }
  let flashing=false;
  function memoryFlash(fn){if(flashing)return;flashing=true;const img=new Image();img.onload=()=>drawFlash(img);img.src=SHOE_IMG[PS.idleFrame];drawFlash(img);
    flashEl.style.display='block';requestAnimationFrame(()=>flashEl.style.opacity='1');
    let done=false;const end=()=>{if(done)return;done=true;flashEl.style.opacity='0';setTimeout(()=>{flashEl.style.display='none';flashing=false;if(fn)fn()},1000)};
    flashEl.onclick=end;setTimeout(end,4800)}
  S.memoryFlash=memoryFlash;
  // ---- the store, open: the customizing machine (socks for now) ----
  const SOCK_SHOP=[['stripes','Red stripes',3,['#c25b4a','#fbf8f0']],['dots','Blue polka dots',3,['#4f6fa0','#f2d35c']],['checks','Pink checks',4,['#1a1a1a','#f29cc0']],['limechecks','Lime-green checks',4,['#a6d83a','#f5efe0']],['rainbow','Rainbow',6,['#c25b4a','#f2d35c','#8fc9ea']]];
  const OWNS=MH.load('socksOwned',[]);
  const shopEl=document.createElement('div');shopEl.id='storyShop';
  shopEl.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);display:none;width:min(440px,calc(100vw - 32px));box-sizing:border-box;padding:16px 24px 24px;border-radius:16px;background:rgba(26,26,26,.94);font:17px/1.4 Georgia,serif;z-index:21;color:#f5efe0';
  document.body.appendChild(shopEl);for(const ev of ['pointerdown','pointerup','click'])shopEl.addEventListener(ev,e=>e.stopPropagation());
  const sw=cols=>'<span style="display:inline-block;flex:none;width:32px;height:20px;border:2px solid #f5efe0;border-radius:4px;background:linear-gradient(90deg,'+cols.map((c,i)=>c+' '+(i*100/cols.length)+'%,'+c+' '+((i+1)*100/cols.length)+'%').join(',')+')"></span>';
  function shopRender(){
    const cur=(globalThis.WARDROBE&&WARDROBE.socks)||'none';
    let h='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><b style="font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#f2d35c">'+STORE+'</b><span>You have $'+(P2.coins||0)+'</span></div>';
    h+='<div style="font-size:14px;opacity:.8;margin-bottom:8px">The Sole-o-Matic. Step on, pick your socks. Laces and more coming soon.</div>';
    const rows=SOCK_SHOP.concat([['none','No socks',0,['#f5efe0']]]);
    for(const [id,name,price,cols] of rows){const own=id==='none'||OWNS.includes(id)||cur===id,on=cur===id;
      const can=own||(P2.coins||0)>=price;
      h+='<div style="display:flex;align-items:center;gap:16px;margin:8px 0">'+sw(cols)+'<span style="flex:1">'+name+'</span><button data-id="'+id+'" style="min-width:88px;padding:8px 16px;border-radius:8px;border:2px solid #f5efe0;font:15px Georgia,serif;cursor:pointer;'+(on||!can?'background:#3a3a3a;color:#9a958a;cursor:default':'background:#f2d35c;color:#1a1a1a')+'"'+(on||!can?' disabled':'')+'>'+(on?'Wearing':own?'Wear':'$'+price)+'</button></div>'}
    h+='<button class="done" style="margin-top:16px;width:100%;padding:8px;border-radius:8px;border:2px solid #f5efe0;background:transparent;color:#f5efe0;font:15px Georgia,serif;cursor:pointer">Done</button>';
    shopEl.innerHTML=h;
    shopEl.querySelector('.done').onclick=()=>{shopEl.style.display='none';shopOpen=false};
    shopEl.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;const it=SOCK_SHOP.find(q=>q[0]===id);
      if(WARDROBE.socks&&WARDROBE.socks!=='none'&&!OWNS.includes(WARDROBE.socks)){OWNS.push(WARDROBE.socks);MH.save('socksOwned',OWNS)}
      if(it&&!OWNS.includes(id)){if((P2.coins||0)<it[2])return;P2.addCoins(-it[2]);OWNS.push(id);MH.save('socksOwned',OWNS);MH.toast(it[1]+'! Yours now.')}
      WARDROBE.socks=id;MH.save('custom.socks',id);shopRender()})}
  let shopOpen=false,nearShop=false;
  // ---- each frame ----
  let toldTag=false,flashT=0;
  MISSIONS.stepHooks.push(dt=>{
    if(!SH)return;
    if(S.step==='locked'&&DAY.started&&DAY.day>=2&&P2.coinsOn){S.step='tag';save()}
    const R=INTERIOR.room;
    if(inHome()&&R&&R.bang){R.bang.visible=S.step==='tag';if(R.bang.visible)R.bang.position.y=0.72+Math.sin(performance.now()/300)*0.04;
      if(S.step==='tag'&&!toldTag){const d=Math.hypot(P.x-(INTERIOR.O.x-1.2),P.z-(INTERIOR.O.z+R.tag.position.z));if(d<2.2){toldTag=true;MH.toast('Something\u2019s stuck to the shoebox. Tap it.')}}}
    if(INTERIOR.on||state!=='play')return;
    // the window
    if(S.step==='find'&&Math.hypot(P.x-SH.window.x,P.z-SH.window.z)<2.6&&!flashing&&INTRO.ui.box.style.display!=='block'){
      flashT+=dt;if(flashT>0.6){flashT=0;S.step='flash';save();
        memoryFlash(()=>{S.step='open';save();MH.toast(STORE+' is open. Step inside for the Sole-o-Matic.')})}}
    else flashT=0;
    // the door: the machine
    if(S.step==='open'){const d=Math.hypot(P.x-SH.x,P.z-SH.z);
      if(d<1.8&&!nearShop){nearShop=true;if(globalThis.WEATHER&&WEATHER.dirty()){MH.toast('The clerk points at your shoe. "Not in here with that!"')}else{shopOpen=true;shopRender();shopEl.style.display='block'}}
      if(d>3.5&&nearShop){nearShop=false;shopOpen=false;shopEl.style.display='none'}}
    if(S.step==='flash'&&!flashing){S.step='open';save()}
  });
  // ---- map and Tasks ----
  const oldMap=P2.drawMap;P2.drawMap=()=>{oldMap&&oldMap();if(SH&&['find','flash','open'].includes(S.step))drawMapMark({x:SH.x,z:SH.z,label:S.step==='open'?'Shoe store':STORE,icon:'bag'})};
  const oldTop=P2.tasksTop;P2.tasksTop=panel=>{oldTop&&oldTop(panel);if(S.step==='locked')return;
    const g=document.createElement('h3');g.textContent='Story';panel.appendChild(g);
    const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='Chapter 1: The box';
    const sm=document.createElement('small');sm.textContent={tag:'Something is stuck to your shoebox at home.',find:'Find '+STORE+' on 7th Ave (marked on your map).',flash:'At the shoe store.',open:'You found where you came from.'}[S.step]||'';sp.appendChild(sm);r.appendChild(sp);
    const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=S.step==='open'?'done':'now';ch.style.background=S.step==='open'?'#9fd18a':'#fcfaf4';r.appendChild(ch);
    if(S.step==='find'){const b=document.createElement('button');b.className='go';b.textContent='Show on map';b.onclick=()=>{tasksPanel.style.display='none';mapBox.classList.add('big')};r.appendChild(b)}
    panel.appendChild(r)};
  S.reset=()=>{S.ch=1;S.step='locked';save();OWNS.length=0;MH.save('socksOwned',OWNS);shopEl.style.display='none';toldTag=false};
  S.testButtons=mk=>{if(S.step==='locked'&&DAY.started)mk('Start chapter 1',()=>{S.step='tag';save()});
    if(['tag','find'].includes(S.step)&&SH)mk('Go to the shoe store',()=>{if(INTERIOR.on)leaveRoom();setTimeout(()=>{S.step=S.step==='tag'?'find':S.step;save();P.x=SH.window.x-0.3;P.z=SH.window.z+4;P.y=surfaceY(P.x,P.z)+BALL_R;P.yaw=0},INTERIOR.on?900:0)})};
  return S;
})();
globalThis.STORY=STORY;
