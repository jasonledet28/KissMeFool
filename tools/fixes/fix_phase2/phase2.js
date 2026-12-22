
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
  function homeScene(){
    if(ST.running)return;ST.running=true;ST.stage='home';save();
    const U=ui();
    U.lines(["Here it is. Home sweet home.","Hmm. This place could use some fixing up.","Somebody left a pair of socks on the floor. Tap them if you want to try them on.","You'll need a mini fridge to store your soda and beef jerky."],()=>{
      ST.coinsOn=true;save();showCoins(true);
      U.lines(["You're gonna need some coin for all that. Keep your eyes open for ways to make money.","I dropped a few coins on my way over here. You can keep them if you find them."],()=>{
        U.lines(["But first, you look worn out.","See that shoebox? Hop in."],()=>{ST.stage='bed';ST.running=false;save()});
      },true);
    });
  }
  ST.afterIntro=()=>{if(inHome()&&['none','home','socks','money'].includes(ST.stage))homeScene()};
  // coming home later with the scene unfinished starts it again
  let homeT=0;
  MISSIONS.stepHooks.push(dt=>{
    layoutTopLeft();
    if(inHome()&&INTRO.stage==='done'&&!ST.running&&['none','home','socks','money'].includes(ST.stage)){homeT+=dt;if(homeT>1.2){homeT=0;homeScene()}}else homeT=0;
    if(!inHome()&&ST.running&&ST.stage==='home'){ST.running=false;ui().hush();choice.style.display='none'}   // left the room mid-scene: it picks up next time
  });
  ST.reset=()=>{if(globalThis.DAY)DAY.reset();if(globalThis.WEATHER)WEATHER.reset();if(globalThis.STORY)STORY.reset();if(globalThis.LOST)LOST.reset();MH.save('p2startCoins',false);for(const c of COINS)MH.remove(c.m);COINS.length=0;OWN.fridge=false;MH.save('p2own',OWN);inv.soda=0;inv.jerky=0;MH.save('p2inv',{soda:0,jerky:0,candy:inv.candy||0});renderInv();if(T.on)testEnd(false,'');if(D.on){D.on=false;ST.blockJump=false;hud.style.display='none';if(D.mk){MH.remove(D.mk);D.mk=null}}D.back=false;DEL_STATS.n=0;DEL_STATS.earned=0;MH.save('deliv',DEL_STATS);ST.stage='none';ST.coinsOn=false;ST.running=false;ST.coins=0;MH.save('coins',0);save();showCoins();choice.style.display='none';flyer.style.display='none'};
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
    const want=['roam','hire','test','hired'].includes(ST.stage)&&!INTERIOR.on;bossShow(want);bossFrame(dt);
    const needPin=ST.stage==='hire'&&!INTERIOR.on;if(needPin&&!pin)pin=MH.marker(PZ.x,PZ.z,1.9);if(!needPin&&pin){MH.remove(pin);pin=null}
    if((ST.stage==='hire'||ST.stage==='roam')&&!INTERIOR.on&&!T.on){const d=Math.hypot(P.x-PZ.x,P.z-PZ.z);if(d<2.4&&!talked){if(ST.stage==='roam'){ST.stage='hire';save()}bossTalk()}if(d>4)talked=false;}
    testFrame(dt);
  }
  MISSIONS.stepHooks.push(dt=>partTwoFrame(dt));
  ST.drawMap=()=>{
    if(['hire','test','hired'].includes(ST.stage))drawMapMark({x:PZ.x,z:PZ.z,label:ST.stage==='hire'?'Get hired':'Pizza',icon:'pizza'});
    if(ST.coinsOn&&SHOPS.bodega)drawMapMark({x:SHOPS.bodega.x,z:SHOPS.bodega.z,label:'Bodega',icon:'bag'});
    if(ST.coinsOn&&SHOPS.electronics)drawMapMark({x:SHOPS.electronics.x,z:SHOPS.electronics.z,label:'Electronics',icon:'bag'});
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
    const W_=globalThis.WEATHER, stinky=W_&&W_.dirty(), rainy=W_&&W_.raining();
    const late=D.t>D.limit, tip=stinky?0:tipNow()*(rainy?2:1), pay=late?1:5+tip;   /* rain doubles the tip; poop on your shoe, no tip */
    D.on=false;ST.blockJump=false;hud.style.display='none';if(D.mk){MH.remove(D.mk);D.mk=null}
    DEL_STATS.n++;DEL_STATS.earned+=pay;MH.save('deliv',DEL_STATS);ST.addCoins(pay);
    D.back=true;   // ride back to the pizza place for the next one; the scooter parks itself there
    ui().lines(late?["This pizza is cold. Here's a dollar."]:stinky?["Ugh, what is that smell? Here's $5. No tip."]:rainy?["You came out in this rain? Here's $5, plus a $"+tip+" tip."]:["Right on time! Here's $5, plus a $"+tip+" tip."],()=>MH.toast('+$'+pay+'. Head back to the pizza place for another order.'),true,'Customer');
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
  // ================= PART 4: the bodega and the electronics store =================
  // shops on 7th Ave near the pizza place: the nearest bodega (an existing shop drawing), and the nearest other shop with a placeholder
  // ELECTRONICS sign. Walk up to the door to open the counter.
  const FACE=AVE[0]+RD_HALF_A+SWALK_W;
  const SHOPS=(()=>{const L=lots.filter(l=>l.fc&&l.fc.shop&&Math.abs(l.x-PZ.lot.x)<1);   // the same 7th Ave row
    const by=f=>L.filter(f).sort((a,b)=>Math.abs(a.z-PZ.z)-Math.abs(b.z-PZ.z))[0];
    const bod=by(l=>l.fc.shop==='bodega'), ele=by(l=>!['bodega','pizza'].includes(l.fc.shop)&&Math.abs(l.z-PZ.z)>2);
    return {bodega:bod&&{x:FACE-0.8,z:bod.z,lot:bod,name:'Bodega'},electronics:ele&&{x:FACE-0.8,z:ele.z,lot:ele,name:'Electronics'}}})();
  ST.shops=SHOPS;
  // the ELECTRONICS sign (placeholder drawing) over that shop's front
  if(SHOPS.electronics){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');
    g.fillStyle='#2f4f6f';g.fillRect(4,4,504,104);g.strokeStyle='#1a1a1a';g.lineWidth=8;g.strokeRect(4,4,504,104);
    g.fillStyle='#f2d35c';g.font='bold 64px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ELECTRONICS',256,60);
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;const z=SHOPS.electronics.z,x=FACE-0.06;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(3.9,0.95),new THREE.MeshBasicMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    m.position.set(x-0.04,H(x,z)+3.25,z);   /* over the shop's own sign */m.rotation.y=-Math.PI/2;m.userData.seeFlat=true;scene.add(m);SHOPS.electronics.sign=m}
  // things to buy (icons drawn like the tooth and candy, 64 x 64)
  const drawSoda=x=>{x.strokeStyle=SK_INK;x.lineWidth=3.2;x.fillStyle='#c25b4a';x.beginPath();x.roundRect?x.roundRect(20,10,24,46,5):x.rect(20,10,24,46);x.fill();x.stroke();
    x.fillStyle=SK_PAPER;x.fillRect(22,26,20,12);x.strokeRect(22,26,20,12);x.beginPath();x.moveTo(26,10);x.lineTo(38,10);x.stroke()};
  const drawJerky=x=>{x.strokeStyle=SK_INK;x.lineWidth=3.2;x.fillStyle='#9b5a33';x.beginPath();x.moveTo(14,20);x.quadraticCurveTo(30,12,50,18);x.lineTo(46,46);x.quadraticCurveTo(28,52,16,44);x.closePath();x.fill();x.stroke();
    x.beginPath();x.moveTo(22,28);x.lineTo(40,26);x.moveTo(22,36);x.lineTo(40,36);x.stroke()};
  if(!INV_DEFS.find(d=>d.id==='soda'))INV_DEFS.push({id:'soda',name:'Soda',desc:'A cold can from the bodega.',draw:drawSoda});
  if(!INV_DEFS.find(d=>d.id==='jerky'))INV_DEFS.push({id:'jerky',name:'Beef jerky',desc:'A stick of beef jerky from the bodega.',draw:drawJerky});
  const SAVED_INV=MH.load('p2inv',{soda:0,jerky:0,candy:0});for(const k in SAVED_INV){inv[k]=Math.max(inv[k]||0,SAVED_INV[k])}renderInv();
  const saveInv=()=>MH.save('p2inv',{soda:inv.soda||0,jerky:inv.jerky||0,candy:inv.candy||0});
  const OWN=MH.load('p2own',{fridge:false});ST.own=OWN;
  const FRIDGE_PRICE=40;
  const STOCK={bodega:[{id:'soda',name:'Soda',price:1},{id:'jerky',name:'Beef jerky',price:3},{id:'candy',name:'Candy',price:1}],
               electronics:[{id:'fridge',name:'Mini fridge',price:FRIDGE_PRICE,once:true,note:'Delivered to your treehouse'}]};
  // the counter: a dark panel at the top, like the talk box
  const shopEl=document.createElement('div');shopEl.id='p2Shop';
  shopEl.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);display:none;width:min(440px,calc(100vw - 32px));box-sizing:border-box;padding:16px 24px 24px;border-radius:16px;background:rgba(26,26,26,.94);font:17px/1.4 Georgia,serif;z-index:21;color:#f5efe0';
  document.body.appendChild(shopEl);for(const ev of ['pointerdown','pointerup','click'])shopEl.addEventListener(ev,e=>e.stopPropagation());
  let shopOpen=null;
  function iconOf(id){const d=INV_DEFS.find(q=>q.id===id);if(d){const c=invIcon(d);c.style.cssText='width:32px;height:32px;flex:none';return c}
    const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.strokeStyle='#1a1a1a';x.lineWidth=3.2;x.fillStyle='#f5efe0';x.fillRect(16,6,32,52);x.strokeRect(16,6,32,52);x.beginPath();x.moveTo(16,24);x.lineTo(48,24);x.stroke();x.fillStyle='#1a1a1a';x.fillRect(40,12,3,8);x.fillRect(40,30,3,12);c.style.cssText='width:32px;height:32px;flex:none';return c}
  function shopRender(){
    const k=shopOpen;if(!k)return;shopEl.innerHTML='';
    const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;margin-bottom:16px';
    head.innerHTML='<b style="font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#f2d35c">'+SHOPS[k].name+'</b><span>You have $'+ST.coins+'</span>';shopEl.appendChild(head);
    for(const it of STOCK[k]){const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:16px;margin:8px 0';
      row.appendChild(iconOf(it.id));const nm=document.createElement('span');nm.style.flex='1';nm.textContent=it.name+(it.note?' · '+it.note:'');row.appendChild(nm);
      const owned=it.once&&OWN[it.id];const b=document.createElement('button');
      b.style.cssText='min-width:88px;padding:8px 16px;border-radius:8px;border:2px solid #f5efe0;font:15px Georgia,serif;cursor:pointer;'+(owned||ST.coins<it.price?'background:#3a3a3a;color:#9a958a;cursor:default':'background:#f2d35c;color:#1a1a1a');
      b.textContent=owned?'Owned':'$'+it.price;b.disabled=owned||ST.coins<it.price;b.onclick=()=>buy(k,it);row.appendChild(b);shopEl.appendChild(row)}
    const close=document.createElement('button');close.textContent='Done';close.style.cssText='margin-top:16px;width:100%;padding:8px;border-radius:8px;border:2px solid #f5efe0;background:transparent;color:#f5efe0;font:15px Georgia,serif;cursor:pointer';
    close.onclick=()=>{shopEl.style.display='none';shopOpen=null};shopEl.appendChild(close);
  }
  function buy(k,it){if(ST.coins<it.price)return;ST.addCoins(-it.price);
    if(it.once){OWN[it.id]=true;MH.save('p2own',OWN);const R=INTERIOR.rooms&&INTERIOR.rooms.treehouse;if(R)ST.decorate(R);MH.toast('The mini fridge is in your treehouse!')}
    else{invAdd(it.id);saveInv();MH.toast(it.name+'! In your bag.')}
    shopRender()}
  const near={bodega:false,electronics:false};
  function shopFrame(){
    if(!ST.coinsOn||INTERIOR.on)return;
    for(const k of ['bodega','electronics']){const S=SHOPS[k];if(!S)continue;const d=Math.hypot(P.x-S.x,P.z-S.z);
      if(d<1.8&&!near[k]&&!shopOpen&&!D.on&&!T.on&&globalThis.WEATHER&&WEATHER.dirty()){near[k]=true;MH.toast('The shopkeeper points at your shoe. "Not in here with that!"')}
      else if(d<1.8&&!near[k]&&!shopOpen&&!D.on&&!T.on){near[k]=true;shopOpen=k;shopRender();shopEl.style.display='block'}
      if(d>3.5){near[k]=false;if(shopOpen===k){shopEl.style.display='none';shopOpen=null}}}
  }
  MISSIONS.stepHooks.push(()=>shopFrame());
  // in the treehouse: the mini fridge, once bought (placeholder drawing), between the drawers and the window
  ST.decorate=R=>{
    if(R&&R.api)floorSocksMesh(R);
    if(!R||!R.api||R.fridge||!OWN.fridge)return;const {tex,card,INK}=R.api,{d}=R;
    R.fridge=card(0.75,1.05,tex(0.75,1.05,o=>{const {g,box,X,Y}=o;box(0.04,0.02,0.71,1.0,'#eef0ea',5);box(0.04,0.66,0.71,0.7,'#cfd3cb',3);
      g.fillStyle=INK;g.fillRect(X(0.6),Y(0.92),6,0.16*110);g.fillRect(X(0.6),Y(0.58),6,0.22*110);
      g.fillStyle='#c25b4a';g.beginPath();g.arc(X(0.25),Y(0.45),7,0,7);g.fill();g.fillStyle='#f2d35c';g.beginPath();g.arc(X(0.36),Y(0.35),7,0,7);g.fill()}),[1.6,0.525,-d/2+0.35],0);
    R.blocks.push([1.2,-d/2,2.0,-d/2+0.7]);
  };
  // ================= REWORK (21 Dec, evening): socks on the floor, coins to find, the pizza job found on posters =================
  // socks on the treehouse floor: tap them to swap with the pair you have on (a sock drawer comes later)
  let floorSocks=MH.load('p2floorSocks','limechecks');
  function sockPairTex(key){const c=document.createElement('canvas');c.width=192;c.height=112;const g=c.getContext('2d');
    const pal={limechecks:['#a6d83a','#f5efe0'],checks:['#1a1a1a','#f29cc0'],stripes:['#c25b4a','#fbf8f0'],dots:['#4f6fa0','#f2d35c'],rainbow:['#c25b4a','#f2d35c'],none:['#f5efe0','#e6dcc6']}[key]||['#f5efe0','#e6dcc6'];
    for(const [ox,rot] of [[22,-0.25],[100,0.2]]){g.save();g.translate(ox+35,56);g.rotate(rot);g.beginPath();g.moveTo(-18,-44);g.lineTo(14,-44);g.lineTo(14,14);g.quadraticCurveTo(14,30,34,30);g.lineTo(34,44);g.lineTo(-6,44);g.quadraticCurveTo(-18,44,-18,30);g.closePath();
      g.fillStyle=pal[0];g.fill();g.save();g.clip();g.fillStyle=pal[1];
      if(key==='limechecks'||key==='checks'){for(let y=-48;y<48;y+=10)for(let x=-24+((y/10)&1)*10;x<40;x+=20)g.fillRect(x,y,10,10)}else for(let y=-48;y<48;y+=12)g.fillRect(-24,y,64,6);
      g.restore();g.strokeStyle='#1a1a1a';g.lineWidth=5;g.stroke();g.restore()}
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
  function floorSocksMesh(R){if(R.floorSocks||!R.api)return;const {d}=R;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.4),new THREE.MeshBasicMaterial({map:sockPairTex(floorSocks),transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
    m.rotation.x=-Math.PI/2;m.position.set(0.9,0.015,-d/2+2.1);R.group.add(m);R.floorSocks=m}
  MH.onTap(ray=>{
    if(!inHome())return false;const R=INTERIOR.room;if(!R||!R.floorSocks)return false;
    if(!ray.intersectObject(R.floorSocks,false).length)return false;
    const W=globalThis.WARDROBE;if(!W)return false;const was=W.socks||'none';W.socks=floorSocks;MH.save('custom.socks',floorSocks);floorSocks=was;MH.save('p2floorSocks',floorSocks);
    R.floorSocks.material.map=sockPairTex(floorSocks);R.floorSocks.material.needsUpdate=true;
    MH.toast(W.socks==='none'?'Socks off.':'New socks on!');return true});
  // coins: the pigeon's few by the treehouse, then now and then one turns up somewhere in town (never many)
  const COIN_GEO=(()=>{const g=new THREE.CylinderGeometry(0.15,0.15,0.035,24).rotateX(Math.PI/2),p=g.attributes.position,n=g.attributes.normal,col=new Float32Array(p.count*3),c=new THREE.Color();
    for(let i=0;i<p.count;i++){c.set(Math.abs(n.getZ(i))>0.9?(n.getZ(i)>0?'#f7d65a':'#e8bd38'):'#c99a1f');col.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(col,3));
    return {fill:g,ink:new THREE.CylinderGeometry(0.172,0.172,0.06,24).rotateX(Math.PI/2),fm:new THREE.MeshBasicMaterial({vertexColors:true}),im:new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide})}})();
  const COINS=[];
  function coinAt(x,z){const g=new THREE.Group();g.add(new THREE.Mesh(COIN_GEO.fill,COIN_GEO.fm));g.add(new THREE.Mesh(COIN_GEO.ink,COIN_GEO.im));g.userData.seeFlat=true;
    g.position.set(x,surfaceY(x,z)+0.28,z);scene.add(g);COINS.push({x,z,m:g,t:Math.random()*6})}
  const freeSpot=(x,z)=>{for(let r=0;r<4;r+=0.5)for(let a=0;a<6.28;a+=0.8){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(!blocked(px,pz,0.3)&&!inWater(px,pz))return [px,pz]}return [x,z]};
  function dropStartCoins(){
    if(MH.load('p2startCoins',false))return;MH.save('p2startCoins',true);
    const ex=TREEHOUSE.pit[0]+1.8,ez=TREEHOUSE.pit[1];
    for(const [dx,dz] of [[-2.5,1.2],[-5.5,-1.0],[-9,0.8]]){const [x,z]=freeSpot(ex+dx,ez+dz);coinAt(x,z)}
  }
  const coinSpots=MH.sidewalkSpots(300,4242);let coinT=40;
  function coinFrame(dt){
    for(const c of COINS){c.t+=dt;c.m.rotation.y+=dt*2.6;c.m.position.y=surfaceY(c.x,c.z)+0.28+Math.sin(c.t*2)*0.04}
    if(INTERIOR.on||!ST.coinsOn)return;
    for(let i=COINS.length-1;i>=0;i--){const c=COINS[i];if(Math.hypot(P.x-c.x,P.z-c.z)<0.55&&Math.abs(P.y-BALL_R-surfaceY(c.x,c.z))<0.6){MH.remove(c.m);COINS.splice(i,1);ST.addCoins(1);MH.toast('+$1')}}
    if(['roam','hire','test','hired'].includes(ST.stage)){coinT-=dt;if(coinT<=0){coinT=75+Math.random()*60;
      if(COINS.length<3){const near=coinSpots.filter(([x,z])=>{const d=Math.hypot(x-P.x,z-P.z);return d>15&&d<60});if(near.length){const [x,z]=near[Math.floor(Math.random()*near.length)];coinAt(x,z)}}}}
  }
  MISSIONS.stepHooks.push(dt=>coinFrame(dt));
  // the pizza job, found: HELP WANTED posters on a few lampposts around town, and a NOW HIRING sign in the pizza place's window
  const posterDraw=(g,W2,H2)=>{g.fillStyle='#fbf6e6';g.fillRect(3,3,W2-6,H2-6);g.strokeStyle='#1a1a1a';g.lineWidth=4;g.strokeRect(3,3,W2-6,H2-6);
    g.fillStyle='#1a1a1a';g.textAlign='center';g.font='bold '+Math.round(W2*0.15)+'px Georgia, serif';g.fillText('HELP',W2/2,H2*0.2);g.fillText('WANTED',W2/2,H2*0.34);
    g.font=Math.round(W2*0.11)+'px Georgia, serif';g.fillText('Pizza',W2/2,H2*0.5);g.fillText('delivery',W2/2,H2*0.6);
    g.fillStyle='#c25b4a';g.beginPath();g.moveTo(W2*0.35,H2*0.66);g.lineTo(W2*0.65,H2*0.66);g.lineTo(W2*0.5,H2*0.8);g.closePath();g.fill();
    g.strokeStyle='#1a1a1a';g.lineWidth=2;for(let i=1;i<6;i++){g.beginPath();g.moveTo(W2*i/6,H2*0.84);g.lineTo(W2*i/6,H2-4);g.stroke()}};
  const POSTERS=(()=>{const want=[[TREEHOUSE.pit[0]-14,TREEHOUSE.pit[1]],[AVE[2]-RD_HALF_A-3,SZ[2]],[INTRO.nest.x,INTRO.nest.z],[INTRO.wire.x,INTRO.wire.zc],[PZ.x,PZ.z+12]],out=[];
    for(const [wx,wz] of want){let best=null,bd=1e9;for(const [x,z] of lampSpots){const d=Math.hypot(x-wx,z-wz);if(d<bd&&!out.some(o=>o.lx===x&&o.lz===z)){bd=d;best=[x,z]}}
      if(best&&bd<30){const [lx,lz]=best;const m=MH.card(posterDraw,0.42,0.56,lx,lz,{y:surfaceY(lx,lz)+1.05,px:200});m.visible=false;out.push({lx,lz,m})}}
    return out})();
  ST.posters=POSTERS;
  const hiring=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#fbf6e6';g.fillRect(4,4,248,120);g.strokeStyle='#c25b4a';g.lineWidth=8;g.strokeRect(8,8,240,112);
    g.fillStyle='#c25b4a';g.textAlign='center';g.textBaseline='middle';g.font='bold 44px Georgia, serif';g.fillText('NOW',128,44);g.fillText('HIRING',128,92);
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;const x=FACE_X()-0.05,z=PZ.z+0.9;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.45),new THREE.MeshBasicMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.set(x,H(x,z)+1.45,z);m.rotation.y=-Math.PI/2;m.userData.seeFlat=true;m.visible=false;scene.add(m);return m})();
  function FACE_X(){return AVE[0]+RD_HALF_A+SWALK_W}
  let readPoster=false;
  function posterFrame(){
    const show=ST.stage==='roam'&&!INTERIOR.on;for(const p of POSTERS)p.m.visible=show;hiring.visible=['roam','hire'].includes(ST.stage)&&!INTERIOR.on;
    if(!show||ST.running||readPoster)return;
    for(const p of POSTERS){if(Math.hypot(P.x-p.lx,P.z-p.lz)<1.6){readPoster=true;ST.running=true;flyer.style.display='block';
      ui().say("HELP WANTED: Pizza delivery. Scooter riders wanted! Ask inside, at the pizza place on 7th Ave.",()=>{flyer.style.display='none';ST.running=false;readPoster=false;ST.stage='hire';save();MH.toast('The pizza place is marked on your map')},{check:true,name:'Poster'});break}}
  }
  MISSIONS.stepHooks.push(()=>posterFrame());
  ST.tasksTop=panel=>{
    if(['hire','test','hired'].includes(ST.stage)){
    const g=document.createElement('h3');g.textContent='Jobs';panel.appendChild(g);
    const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='Pizza delivery';
    const sm=document.createElement('small');sm.textContent=ST.stage==='hired'?('Go to the pizza place on 7th Ave for an order · '+DEL_STATS.n+' delivered · $'+DEL_STATS.earned+' earned'):'Go to the pizza place on 7th Ave (marked on your map) and pass the scooter test';sp.appendChild(sm);r.appendChild(sp);
    const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=ST.stage==='hired'?'hired':'get hired';ch.style.background=ST.stage==='hired'?'#9fd18a':'#fcfaf4';r.appendChild(ch);
    const b=document.createElement('button');b.className='go';b.textContent='Show on map';b.onclick=()=>{tasksPanel.style.display='none';mapBox.classList.add('big')};r.appendChild(b);panel.appendChild(r);}
    if(ST.coinsOn){const g2=document.createElement('h3');g2.textContent='Goals';panel.appendChild(g2);
      const r2=document.createElement('div');r2.className='row';const s2=document.createElement('span');s2.textContent='Mini fridge for the treehouse';
      const m2=document.createElement('small');m2.textContent=OWN.fridge?'In your treehouse':('$'+Math.min(ST.coins,FRIDGE_PRICE)+' of $'+FRIDGE_PRICE+' · the electronics store on 7th Ave');s2.appendChild(m2);r2.appendChild(s2);
      const c2=document.createElement('span');c2.className='chip';c2.style.flex='none';c2.textContent=OWN.fridge?'done':'saving';c2.style.background=OWN.fridge?'#8fc9ea':'#fcfaf4';r2.appendChild(c2);panel.appendChild(r2)}};
  ST.testButtons=row=>{
    const mk=(t,f)=>{const b=document.createElement('button');b.className='go';b.textContent=t;b.style.marginRight='8px';b.onclick=()=>{tasksPanel.style.display='none';f()};row.insertBefore(b,row.lastChild)};
    if(globalThis.DAY)DAY.testButtons(mk);
    if(globalThis.WEATHER)WEATHER.testButtons(mk);
    if(globalThis.STORY)STORY.testButtons(mk);
    if(!['hire','test','hired'].includes(ST.stage))mk('Skip to home',()=>ST.skipHome());
    if(ST.stage!=='test')mk('Skip to the job',()=>ST.skipToJob());
    if(ST.stage==='hire')mk('Pass the test',()=>{ST.stage='hired';save();MH.toast('Hired (test button)')});
    if(ST.coinsOn)mk('Give $50',()=>ST.addCoins(50));
  };
  ST.dropStartCoins=dropStartCoins;ST.saveStage=save;
  showCoins();
  return ST;
})();
globalThis.P2=P2;
