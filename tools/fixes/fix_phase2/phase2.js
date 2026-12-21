
// ======== PHASE 2, part 1 (fix_phase2): home, socks, money, the job flyer ========
// Owner's plan (21 Dec 2026, "Next phases" in the planning doc). PLACEHOLDER art: the room's furniture, the flyer and the coin are simple
// drawings; the lime-green checkered socks are a new pattern in the sock list.
const P2=(()=>{
  const ST={stage:'none',coins:0,coinsOn:false,running:false};
  const S=MH.load('p2',null);if(S){ST.stage=S.stage||'none';ST.coinsOn=!!S.coinsOn}
  ST.coins=MH.load('coins',0);
  const save=()=>MH.save('p2',{stage:ST.stage,coinsOn:ST.coinsOn});
  const ui=()=>INTRO.ui;
  // ---- the coin counter: a coin, then the amount; only once the pigeon has brought money up ----
  const css=document.createElement('style');css.textContent=`
#coinCount{position:fixed;top:16px;left:8px;height:48px;display:none;align-items:center;gap:8px;padding:0 16px 0 8px;border:2px solid #1a1a1a;border-radius:24px;background:rgba(252,250,244,.94);font:bold 18px Georgia,serif;color:#1a1a1a;z-index:9;pointer-events:none;box-sizing:border-box}
#coinCount svg{width:32px;height:32px}
#coinCount.flash{animation:gumFlash .5s ease-out}
#p2Choice{position:fixed;left:50%;top:16px;transform:translateX(-50%);display:none;width:min(520px,calc(100vw - 32px));box-sizing:border-box;padding:16px 24px 24px;border-radius:16px;background:rgba(26,26,26,.94);font:17px/1.45 Georgia,serif;z-index:21;color:#f5efe0}
#p2Choice b{display:block;font-size:13px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px;color:#f2d35c}
#p2Choice .opts{display:flex;gap:16px;margin-top:16px}
#p2Choice button{flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;border:2px solid #f5efe0;border-radius:12px;background:#2e2e2e;color:#f5efe0;font:16px Georgia,serif;cursor:pointer}
#p2Choice button:hover{background:#3a3a3a}
#p2Flyer{position:fixed;left:50%;top:50%;transform:translate(-50%,-44%) rotate(-2deg);display:none;width:264px;box-sizing:border-box;padding:24px 24px 0;background:#fbf6e6;border:2px solid #1a1a1a;box-shadow:8px 8px 0 rgba(26,26,26,.25);font:16px/1.3 Georgia,serif;color:#1a1a1a;text-align:center;z-index:19;pointer-events:none}
#p2Flyer h3{margin:0 0 8px;font-size:24px;letter-spacing:.04em}
#p2Flyer .big{font-size:20px;font-weight:bold;margin:8px 0}
#p2Flyer .tabs{display:flex;margin:16px -24px 0;border-top:2px dashed #1a1a1a}
#p2Flyer .tabs span{flex:1;border-right:2px dashed #1a1a1a;font-size:11px;padding:8px 0;writing-mode:vertical-rl;height:72px}
#p2Flyer .tabs span:last-child{border-right:none}`;
  document.head.appendChild(css);
  const COIN='<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#f2c94c" stroke="#1a1a1a" stroke-width="2.5"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#c99a1f" stroke-width="2"/><text x="16" y="21" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="13" fill="#1a1a1a">$</text></svg>';
  const coinEl=document.createElement('div');coinEl.id='coinCount';document.body.appendChild(coinEl);
  function showCoins(flash){coinEl.innerHTML=COIN+'<span>$'+ST.coins+'</span>';coinEl.style.display=ST.coinsOn?'flex':'none';
    if(flash){coinEl.classList.remove('flash');void coinEl.offsetWidth;coinEl.classList.add('flash')}}
  ST.addCoins=n=>{ST.coins=Math.max(0,ST.coins+n);MH.save('coins',ST.coins);showCoins(true)};
  // keep the top-left tidy: coins first, then the gum splat, then the "Nothing yet" box
  function layoutTopLeft(){
    const gum=document.getElementById('gumCount'),inv=document.getElementById('inv');let x=8;
    if(coinEl.style.display==='flex'){x+=coinEl.offsetWidth+8}
    if(gum&&gum.style.display==='flex'){gum.style.left=x+'px';x+=72+8}
    if(inv)inv.style.left=Math.max(84,x+8)+'px';
  }
  // ---- the sock choice: the ones you have on, or checkered lime-green ----
  const choice=document.createElement('div');choice.id='p2Choice';document.body.appendChild(choice);
  for(const ev of ['pointerdown','pointerup','click'])choice.addEventListener(ev,e=>e.stopPropagation());
  function swatch(key){const c=document.createElement('canvas');c.width=96;c.height=48;const g=c.getContext('2d');
    const pal={limechecks:['#a6d83a','#f5efe0'],checks:['#1a1a1a','#f29cc0'],stripes:['#c25b4a','#fbf8f0'],dots:['#4f6fa0','#f2d35c'],rainbow:['#c25b4a','#f2d35c']}[key];
    if(!pal){g.fillStyle='#f5efe0';g.fillRect(0,0,96,48);g.fillStyle='#1a1a1a';g.font='14px Georgia';g.textAlign='center';g.fillText('bare',48,30)}
    else{g.fillStyle=pal[0];g.fillRect(0,0,96,48);g.fillStyle=pal[1];if(key==='limechecks'||key==='checks'){for(let y=0;y<48;y+=12)for(let x=((y/12)%2)*12;x<96;x+=24)g.fillRect(x,y,12,12)}else for(let y=0;y<48;y+=12)g.fillRect(0,y,96,6)}
    g.strokeStyle='#1a1a1a';g.lineWidth=4;g.strokeRect(2,2,92,44);c.style.width='96px';c.style.height='48px';c.style.borderRadius='6px';return c}
  function sockChoice(done){
    const W=globalThis.WARDROBE, cur=(W&&W.socks)||'none';
    choice.innerHTML='<b>Pigeon</b><div>Pick a pair. The ones you have on, or these checkered lime-green ones?</div><div class="opts"></div>';
    const opts=choice.querySelector('.opts');
    for(const [key,label] of [[cur,'Keep mine'],['limechecks','Lime checks']]){const b=document.createElement('button');b.appendChild(swatch(key));const t=document.createElement('span');t.textContent=label;b.appendChild(t);
      b.onclick=()=>{choice.style.display='none';if(W){W.socks=key;MH.save('custom.socks',key)}done(key==='limechecks'&&cur!=='limechecks')};opts.appendChild(b)}
    ui().hush();choice.style.display='block';
  }
  // ---- the job flyer ----
  const flyer=document.createElement('div');flyer.id='p2Flyer';
  flyer.innerHTML='<h3>HELP WANTED</h3><div>Pizza delivery</div><div class="big">Scooter riders wanted!</div><div>Fast delivery = big tips<br>Ask inside</div><div class="tabs">'+'<span>PIZZA JOB</span>'.repeat(6)+'</div>';
  document.body.appendChild(flyer);
  // ---- the scene at home ----
  const inHome=()=>INTERIOR.on&&INTERIOR.roomKey==='treehouse';
  function nearDrawers(){const R=INTERIOR.room;if(!R||!R.drawers)return false;return Math.hypot(P.x-(INTERIOR.O.x+R.drawers[0]),P.z-(INTERIOR.O.z+R.drawers[1]))<1.0}
  function homeScene(){
    if(ST.running)return;ST.running=true;ST.stage='home';save();
    const U=ui();
    U.lines(["Here it is. Home sweet home.","Hmm. This place could use some clean up and decoration."],()=>{
      ST.stage='socks';save();
      U.task("Let's start with the basics. Go look in the sock drawer.","Walk over to the drawers.",nearDrawers,()=>sockChoice(fresh=>{
        U.lines([fresh?"Ooh. Fresh.":"Classic. Good choice.","You're gonna need some money to spruce this place up."],()=>{
          ST.coinsOn=true;ST.stage='money';save();showCoins(true);
          U.lines(["You'll need a mini fridge to store your soda and beef jerky. That's $40 at the electronics store.","Here, take a look at this."],()=>{
            flyer.style.display='block';
            U.lines(["Look for these around town. Finish jobs and make some coin.","Get started with food deliveries. You get to ride an electric scooter!","Open Tasks and it will show you where to go on your map to get hired."],()=>{
              flyer.style.display='none';ST.stage='hire';save();ST.running=false;
              MH.toast('New in Tasks: Pizza delivery');
            },true)})})}));
    });
  }
  ST.afterIntro=()=>{if(inHome()&&['none','home','socks'].includes(ST.stage))homeScene()};
  // coming home later with the scene unfinished starts it again
  let homeT=0;
  MISSIONS.stepHooks.push(dt=>{
    layoutTopLeft();
    if(inHome()&&INTRO.stage==='done'&&!ST.running&&['none','home','socks','money'].includes(ST.stage)){homeT+=dt;if(homeT>1.2){homeT=0;if(ST.stage==='money')ST.stage='socks';homeScene()}}else homeT=0;
    if(!inHome()&&ST.running&&['home','socks'].includes(ST.stage)){ST.running=false;ui().hush();choice.style.display='none'}   // left the room mid-scene: it picks up next time
  });
  ST.reset=()=>{if(T.on)testEnd(false,'');if(D.on){D.on=false;ST.blockJump=false;hud.style.display='none';if(D.mk){MH.remove(D.mk);D.mk=null}}D.back=false;DEL_STATS.n=0;DEL_STATS.earned=0;MH.save('deliv',DEL_STATS);ST.stage='none';ST.coinsOn=false;ST.running=false;ST.coins=0;MH.save('coins',0);save();showCoins();choice.style.display='none';flyer.style.display='none'};
  ST.skipHome=()=>{INTRO.skip();ST.reset();if(INTERIOR.on)ST.afterIntro();else{enterHome();setTimeout(()=>ST.afterIntro(),1400)}};
  // ================= PART 2: the pizza place and the scooter test =================
  // the pizza place: the shop on 7th Ave between Montgomery Pl and 1st St (an existing shop drawing); the boss stands at its door
  const PZ=(()=>{let best=null;for(const L of lots){if(!L.fc||L.fc.shop!=='pizza')continue;const d=Math.abs(L.z-25.7)+Math.abs(L.x+130.5);if(!best||d<best.d)best={L,d}}
    const L=best?best.L:{x:-130.5,z:25.7,nx:-1,nz:0};const face=AVE[0]+RD_HALF_A+SWALK_W;   // the shop fronts on 7th Ave
    return {x:face-0.6,z:L.z,lot:L}})();
  ST.pizza=PZ;
  // the boss: one of the town's people, taken off their walk to stand at the door (placeholder: an existing character)
  const BOSS=(()=>{const p=people[1]||people[0];const m=rigAttach(charSprite(p.ch,0),p.ch);m.visible=false;scene.add(m);return {m,ch:p.ch,orig:p,hx:-1,hz:0}})();
  function bossShow(on){BOSS.m.visible=on;if(BOSS.orig&&BOSS.orig.m)BOSS.orig.m.visible=!on}
  function bossFrame(dt){if(!BOSS.m.visible)return;BOSS.m.position.set(PZ.x,surfaceY(PZ.x,PZ.z),PZ.z);faceCamera(BOSS.m);
    try{if(!rigUpdate(BOSS,dt,false,BOSS.hx,BOSS.hz))BOSS.m.material=charPose(BOSS.ch,0,0,false,false)}catch(e){}}
  // the lap: once around the block on its sidewalks, and back to the door
  const SWa=SW_OFF_A, SWs=SW_OFF_S;
  const LAP=[[AVE[0]+SWa,SZ[3]-SWs],[AVE[1]-SWa,SZ[3]-SWs],[AVE[1]-SWa,SZ[2]+SWs],[AVE[0]+SWa,SZ[2]+SWs],[PZ.x-0.8,PZ.z]];
  const LAP_LEN=(()=>{let d=0,x=PZ.x,z=PZ.z;for(const [a,b] of LAP){d+=Math.hypot(a-x,b-z);x=a;z=b}return d})();
  const RIDE_MUL=2.4, LIMIT=Math.ceil(LAP_LEN/(WALK*RIDE_MUL)*1.35/5)*5, BUMP_COST=3, BUMP_MAX=3;
  ST.lap={len:LAP_LEN,limit:LIMIT};
  const T={on:false,t:0,k:0,bumps:0,mk:null,touching:new Set(),v:null};
  // cones along both edges of the lap, so you can see the way (only while the test runs; for show, not something to bump)
  const CONES=(()=>{
    const pts=[[PZ.x-0.8,PZ.z]].concat(LAP),spots=[];
    for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1],L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,nx=-uz,nz=ux;
      for(let d=1.5;d<L-1.0;d+=4.5)for(const sd of [-0.95,0.95]){const x=x0+ux*d+nx*sd,z=z0+uz*d+nz*sd;if(!blocked(x,z,0.18))spots.push([x,z])}}
    // a cone: orange, a white band, a dark base plate; three shades and a dark outer edge, like the rocks
    const g=new THREE.ConeGeometry(0.11,0.34,14,3,true).translate(0,0.19,0),pos=g.attributes.position,col=new Float32Array(pos.count*3),c=new THREE.Color();
    for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i),lit=(x*0.5+z*0.6)/Math.max(0.001,Math.hypot(x,z));
      c.set(y>0.17&&y<0.25?(lit>0.2?'#ffffff':'#d9d4c7'):(lit>0.3?'#ff9d45':lit>-0.3?'#f07a1f':'#c85a10'));col.set([c.r,c.g,c.b],i*3)}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const base=new THREE.BoxGeometry(0.26,0.03,0.26).translate(0,0.015,0);
    const ink=new THREE.ConeGeometry(0.135,0.39,14,1,true).translate(0,0.18,0);
    const n=spots.length,mk=(geo,mat)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.visible=false;m.userData.seeFlat=true;scene.add(m);return m};
    const mc=mk(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})),mb=mk(base,new THREE.MeshBasicMaterial({color:0x2a2a2a})),mi=mk(ink,new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide}));
    const M=new THREE.Matrix4();spots.forEach(([x,z],i)=>{M.makeTranslation(x,surfaceY(x,z)-0.005,z);mc.setMatrixAt(i,M);mb.setMatrixAt(i,M);mi.setMatrixAt(i,M)});
    return {show(on){mc.visible=mb.visible=mi.visible=on},n};
  })();
  ST.cones=CONES;
  const hud=document.createElement('div');hud.id='p2Timer';
  hud.style.cssText='position:fixed;left:50%;top:72px;transform:translateX(-50%);display:none;padding:8px 24px;border-radius:16px;background:rgba(26,26,26,.92);color:#f5efe0;font:bold 18px Georgia,serif;z-index:18;pointer-events:none;white-space:nowrap';
  document.body.appendChild(hud);
  const fmt=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
  const BOSS_NAME='Pizza boss';
  let talked=false;
  function bossTalk(){
    if(ST.running)return;ST.running=true;const U=ui();
    U.lines(["You saw the flyer? Good. I need fast riders.","Prove you can ride. Take the scooter once around the block and back here, in under "+LIMIT+" seconds.","No bumping into anybody, people or cars. Every bump costs you "+BUMP_COST+" seconds, and three bumps and you're out.","Ready?"],()=>{ST.running=false;testStart()},true,BOSS_NAME);
  }
  function testStart(){
    const v=(globalThis.RIDES||[]).find(u=>u.kind==='scooter');if(!v||!globalThis.RIDE_API){MH.toast('No scooter found');return}
    v.x=P.x;v.z=P.z;RIDE_API.mount(v);WALK_MULS.ride=RIDE_MUL;T.v=v;
    T.on=true;T.t=0;T.k=0;T.bumps=0;T.touching.clear();ST.blockJump=true;ST.stage='test';save();CONES.show(true);
    if(T.mk)MH.remove(T.mk);T.mk=MH.marker(LAP[0][0],LAP[0][1]);hud.style.display='block';
    MH.toast('Go! Follow the arrows around the block.');
  }
  function testEnd(ok,why){
    T.on=false;ST.blockJump=false;hud.style.display='none';if(T.mk){MH.remove(T.mk);T.mk=null}CONES.show(false);
    if(globalThis.WARDROBE&&WARDROBE.ride&&globalThis.RIDE_API)RIDE_API.dismount();
    if(T.v){T.v.x=PZ.x-0.6;T.v.z=PZ.z+1.6;T.v.m.position.set(T.v.x,surfaceY(T.v.x,T.v.z),T.v.z)}   // the scooter parks by the door
    const U=ui();
    if(ok){ST.stage='hired';save();
      D.offered=true;   // he finishes, then hands you the first order himself
      U.lines(["Not bad! "+fmt(T.t+T.bumps*BUMP_COST)+". You're hired.","Come back any time. I'll have deliveries for you."],()=>{MH.toast('You got the job!');setTimeout(()=>{if(Math.hypot(P.x-PZ.x,P.z-PZ.z)<4)deliveryOffer()},600)},true,BOSS_NAME)}
    else{ST.stage='hire';save();talked=true;
      U.lines([why,"Come talk to me when you want to try again."],null,true,BOSS_NAME)}
  }
  function testFrame(dt){
    if(!T.on)return;
    T.t+=dt;
    if(!(globalThis.WARDROBE&&WARDROBE.ride)){testEnd(false,"You got off the scooter!");return}
    // bumps: touching a person or a car (each touch counts once)
    for(const o of movers){const h=hits(P.x,P.z,o,BALL_R+0.1);if(h&&!T.touching.has(o)){T.touching.add(o);T.bumps++;MH.toast(T.bumps>=BUMP_MAX?'Bump! That\'s three.':'Bump! +'+BUMP_COST+' seconds');if(T.bumps>=BUMP_MAX){testEnd(false,"Three bumps! You can't ride like that around my customers.");return}}
      else if(!h&&T.touching.has(o)&&!hits(P.x,P.z,o,BALL_R+0.6))T.touching.delete(o)}
    const left=LIMIT-T.t-T.bumps*BUMP_COST;
    if(left<=0){testEnd(false,"Too slow! The pizza's cold.");return}
    const [cx,cz]=LAP[T.k];
    if(Math.hypot(P.x-cx,P.z-cz)<(T.k===LAP.length-1?2.2:3.4)){T.k++;if(T.mk){MH.remove(T.mk);T.mk=null}
      if(T.k>=LAP.length){testEnd(true);return}
      T.mk=MH.marker(LAP[T.k][0],LAP[T.k][1]);if(T.k===LAP.length-1)MH.toast('Last stretch: back to the pizza place!')}
    hud.textContent=fmt(left)+'  ·  Bumps '+T.bumps+' of '+BUMP_MAX+'  ·  '+(T.k<4?'Corner '+(T.k+1)+' of 4':'Back to the door');
  }
  // the pin over the boss while you still need to get hired
  let pin=null;
  function partTwoFrame(dt){
    const want=['hire','test','hired'].includes(ST.stage)&&!INTERIOR.on;bossShow(want);bossFrame(dt);
    const needPin=ST.stage==='hire'&&!INTERIOR.on;if(needPin&&!pin)pin=MH.marker(PZ.x,PZ.z,1.9);if(!needPin&&pin){MH.remove(pin);pin=null}
    if(ST.stage==='hire'&&!INTERIOR.on&&!T.on){const d=Math.hypot(P.x-PZ.x,P.z-PZ.z);if(d<2.4&&!talked)bossTalk();if(d>4)talked=false;}
    testFrame(dt);
  }
  MISSIONS.stepHooks.push(dt=>partTwoFrame(dt));
  ST.drawMap=()=>{
    if(['hire','test','hired'].includes(ST.stage))drawMapMark({x:PZ.x,z:PZ.z,label:ST.stage==='hire'?'Get hired':'Pizza',icon:'pizza'});
    if(D.on&&D.dest){hc.fillStyle='#f2d35c';hc.strokeStyle='#1a1a1a';hc.lineWidth=1.5*HS;hc.beginPath();hc.arc(hudX(D.dest.x),hudZ(D.dest.z),6*HS,0,TAU);hc.fill();hc.stroke()}
    if(T.on){   // the lap, highlighted: the stretches still to ride in yellow with a dark edge, the ridden ones faded
      const pts=[[PZ.x,PZ.z]].concat(LAP),seg=(i,col,w)=>{hc.strokeStyle=col;hc.lineWidth=w*HS;hc.lineCap='round';hc.lineJoin='round';hc.beginPath();hc.moveTo(hudX(pts[i][0]),hudZ(pts[i][1]));hc.lineTo(hudX(pts[i+1][0]),hudZ(pts[i+1][1]));hc.stroke()};
      for(let i=0;i<pts.length-1;i++){if(i<T.k)seg(i,'rgba(242,211,92,.35)',6);else{seg(i,'#1a1a1a',10);seg(i,'#f2d35c',6)}}
      // from where you are to the next corner
      if(LAP[T.k]){hc.setLineDash([4*HS,4*HS]);hc.strokeStyle='#1a1a1a';hc.lineWidth=1.5*HS;hc.beginPath();hc.moveTo(hudX(P.x),hudZ(P.z));hc.lineTo(hudX(LAP[T.k][0]),hudZ(LAP[T.k][1]));hc.stroke();hc.setLineDash([])}}
    if(T.on&&LAP[T.k]){hc.fillStyle='#f2d35c';hc.strokeStyle='#1a1a1a';hc.lineWidth=1.5*HS;hc.beginPath();hc.arc(hudX(LAP[T.k][0]),hudZ(LAP[T.k][1]),5*HS,0,TAU);hc.fill();hc.stroke()}
  };
  ST.skipToJob=()=>{INTRO.skip();if(INTERIOR.on)leaveRoom();ST.coinsOn=true;ST.stage='hire';ST.running=false;save();showCoins();talked=false;
    setTimeout(()=>{P.x=PZ.x-0.4;P.z=PZ.z+5;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.yaw=0;lookYaw=0},INTERIOR.on?1400:50)};   // on the sidewalk a few steps up from the boss, facing them
  // ================= PART 3: deliveries =================
  // the boss has an order whenever you come by hired; you ride the scooter to a rowhouse door before the clock runs out.
  // Pay: on time = $5 + a $1-$5 tip (faster = bigger tip); late = $1 (owner, 21 Dec 2026).
  const STREET_NAMES=['Carroll St','Garfield Pl','Montgomery Pl','1st St','2nd St','3rd St'];
  const DEL_STATS=MH.load('deliv',{n:0,earned:0});ST.deliv=DEL_STATS;
  const D={on:false,t:0,limit:0,dest:null,mk:null,offered:false,back:false};
  // rowhouse doors to deliver to: in front of a stoop, on the sidewalk, within a ride of the pizza place
  const DOORS=(()=>{const out=[];for(const L of lots){if(!L.stoop||!L.nx&&!L.nz||L.kind==='shop')continue;
      const k=(L.d||10)/2+2.0,x=L.x+L.nx*k,z=L.z+L.nz*k,dd=Math.hypot(x-PZ.x,z-PZ.z);if(dd<25||dd>95)continue;
      if(blocked(x,z,0.4)||isRoad(x,z))continue;
      let street,num;if(Math.abs(L.nz)>0.5){let bi=0;for(let i=1;i<SZ.length;i++)if(Math.abs(SZ[i]-z)<Math.abs(SZ[bi]-z))bi=i;street=STREET_NAMES[bi];num=2*Math.round(Math.abs(x-AVE[0])/4.3)+(L.nz>0?2:1)}
      else{let bi=0;for(let i=1;i<AVE.length;i++)if(Math.abs(AVE[i]-x)<Math.abs(AVE[bi]-x))bi=i;street=AVE_NAMES[bi];num=100+2*Math.round(Math.abs(z+93.5)/4.3)+(L.nx>0?2:1)}
      out.push({x,z,addr:num+' '+street,dist:dd})}
    return out})();
  ST.doors=DOORS;
  const rnd2=MH.rnd(9187);
  function deliveryOffer(){
    if(ST.running||!DOORS.length)return;ST.running=true;
    const dest=DOORS[Math.floor(rnd2()*DOORS.length)];
    const limit=Math.round((Math.abs(dest.x-PZ.x)+Math.abs(dest.z-PZ.z))/(WALK*RIDE_MUL)*1.5+12);
    ui().lines(["Order up! A pie for "+dest.addr+".","Get it there in "+fmt(limit)+" for a good tip. The faster you are, the bigger the tip."],()=>{ST.running=false;deliveryStart(dest,limit)},true,BOSS_NAME);
  }
  function deliveryStart(dest,limit){
    const v=(globalThis.RIDES||[]).find(u=>u.kind==='scooter');if(!v||!globalThis.RIDE_API)return;
    v.x=P.x;v.z=P.z;RIDE_API.mount(v);WALK_MULS.ride=RIDE_MUL;T.v=v;
    D.on=true;D.t=0;D.limit=limit;D.dest=dest;D.back=false;ST.blockJump=true;
    if(D.mk)MH.remove(D.mk);D.mk=MH.marker(dest.x,dest.z);hud.style.display='block';
    MH.toast('Deliver to '+dest.addr+': follow the arrow');
  }
  function tipNow(){const left=D.limit-D.t;return left<=0?0:Math.max(1,Math.min(5,1+Math.floor(5*left/D.limit)))}
  function deliveryDone(){
    const late=D.t>D.limit, tip=tipNow(), pay=late?1:5+tip;
    D.on=false;ST.blockJump=false;hud.style.display='none';if(D.mk){MH.remove(D.mk);D.mk=null}
    DEL_STATS.n++;DEL_STATS.earned+=pay;MH.save('deliv',DEL_STATS);ST.addCoins(pay);
    D.back=true;   // ride back to the pizza place for the next one; the scooter parks itself there
    ui().lines(late?["This pizza is cold. Here's a dollar."]:["Right on time! Here's $5, plus a $"+tip+" tip."],()=>MH.toast('+$'+pay+'. Head back to the pizza place for another order.'),true,'Customer');
  }
  function deliveryFrame(dt){
    if(D.on){
      D.t+=dt;
      if(globalThis.WARDROBE&&WARDROBE.ride)WALK_MULS.ride=RIDE_MUL;
      const dd=Math.hypot(P.x-D.dest.x,P.z-D.dest.z);
      if(dd<2.0){deliveryDone();return}
      const left=D.limit-D.t;
      hud.textContent=D.dest.addr+'  ·  '+(left>0?fmt(left)+'  ·  Tip $'+tipNow():'Late! Pays $1');
    }
    // back at the shop: the scooter parks by the door
    if(D.back&&Math.hypot(P.x-PZ.x,P.z-PZ.z)<3){D.back=false;if(globalThis.WARDROBE&&WARDROBE.ride&&globalThis.RIDE_API)RIDE_API.dismount();
      if(T.v){T.v.x=PZ.x-0.6;T.v.z=PZ.z+1.6;T.v.m.position.set(T.v.x,surfaceY(T.v.x,T.v.z),T.v.z)}}
    // the boss offers an order when you come up to him, hired and empty-handed
    if(ST.stage==='hired'&&!D.on&&!T.on&&!INTERIOR.on){const d=Math.hypot(P.x-PZ.x,P.z-PZ.z);if(d<2.4&&!D.offered){D.offered=true;deliveryOffer()}if(d>4)D.offered=false}
  }
  MISSIONS.stepHooks.push(dt=>deliveryFrame(dt));
  ST.deliveryOn=()=>D.on;ST._D=D;
  ST.tasksTop=panel=>{
    if(!['hire','test','hired'].includes(ST.stage))return;
    const g=document.createElement('h3');g.textContent='Jobs';panel.appendChild(g);
    const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='Pizza delivery';
    const sm=document.createElement('small');sm.textContent=ST.stage==='hired'?('Go to the pizza place on 7th Ave for an order · '+DEL_STATS.n+' delivered · $'+DEL_STATS.earned+' earned'):'Go to the pizza place on 7th Ave (marked on your map) and pass the scooter test';sp.appendChild(sm);r.appendChild(sp);
    const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=ST.stage==='hired'?'hired':'get hired';ch.style.background=ST.stage==='hired'?'#9fd18a':'#fcfaf4';r.appendChild(ch);
    const b=document.createElement('button');b.className='go';b.textContent='Show on map';b.onclick=()=>{tasksPanel.style.display='none';mapBox.classList.add('big')};r.appendChild(b);panel.appendChild(r)};
  ST.testButtons=row=>{
    const mk=(t,f)=>{const b=document.createElement('button');b.className='go';b.textContent=t;b.style.marginRight='8px';b.onclick=()=>{tasksPanel.style.display='none';f()};row.insertBefore(b,row.lastChild)};
    if(!['hire','test','hired'].includes(ST.stage))mk('Skip to home',()=>ST.skipHome());
    if(ST.stage!=='test')mk('Skip to the job',()=>ST.skipToJob());
    if(ST.stage==='hire')mk('Pass the test',()=>{ST.stage='hired';save();MH.toast('Hired (test button)')});
    if(ST.coinsOn)mk('Give $50',()=>ST.addCoins(50));
  };
  showCoins();
  return ST;
})();
globalThis.P2=P2;
