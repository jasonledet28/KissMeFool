// ======== DAY AND NIGHT, TIREDNESS AND SLEEP (fix_phase2 / day.js, 21 Dec 2026) ========
// Owner's plan: a 10-minute day. As you tire one lace comes untied, then the other, with more and more tripping.
// Rest in the shoebox. Fall asleep on the street and you wake up hanging from the nearest wire; the pigeon helps you down and
// asks for $1 for the coins it dropped on the way (grumbles and lets it slide if you have none).
// PLACEHOLDER art: the night tint, the clock, the trailing laces, the extra wires and poles.
const DAY=(()=>{
  const D={};
  try{debugLabel.style.display='none'}catch(e){}   /* the DEBUG label is gone (owner, 22 Dec 2026) */
  const MORNING=7*60, EVE1=20*60, EVE2=23*60, SLEEP=25*60;   // minutes from midnight; past 24:00 is the small hours
  const RATE=(SLEEP-MORNING)/600;                            // 18 game hours in 10 real minutes
  const sv=MH.load('day',null)||{};
  D.t=sv.t||MORNING; D.day=sv.day||1; D.started=!!sv.started; D.fallen=sv.fallen||0;
  let saveT=0;const save=()=>MH.save('day',{t:D.t,day:D.day,started:D.started,fallen:D.fallen});
  const ui=()=>INTRO.ui, inHome=()=>INTERIOR.on&&INTERIOR.roomKey==='treehouse';
  // ---- the tint over the whole picture: multiply, so the unlit drawings darken at night ----
  const tint=document.createElement('div');tint.id='dayTint';
  tint.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:multiply;z-index:0;background:#fff';
  renderer.domElement.after(tint);
  const fade=document.createElement('div');fade.id='dayFade';
  fade.style.cssText='position:fixed;inset:0;pointer-events:none;background:#141a2e;opacity:0;transition:opacity .9s;z-index:45';
  document.body.appendChild(fade);
  const KEYS=[[0,'#4d5b90'],[5*60,'#4d5b90'],[6.5*60,'#f2cfb4'],[7.5*60,'#ffffff'],[18*60,'#ffffff'],[19.5*60,'#f4cfa0'],[20.5*60,'#9d97c4'],[21.5*60,'#4d5b90'],[29*60,'#4d5b90'],[30.5*60,'#f2cfb4'],[31.5*60,'#ffffff']];
  const _a=new THREE.Color(),_b=new THREE.Color(),_w=new THREE.Color(1,1,1);
  function tintAt(t){let i=0;while(i<KEYS.length-2&&t>=KEYS[i+1][0])i++;const [t0,c0]=KEYS[i],[t1,c1]=KEYS[i+1];
    _a.set(c0).lerp(_b.set(c1),Math.min(1,Math.max(0,(t-t0)/(t1-t0))));return _a}
  // ---- the clock, under the map ----
  const clock=document.createElement('div');clock.id='dayClock';
  clock.style.cssText='position:fixed;top:160px;right:16px;height:32px;display:none;align-items:center;gap:8px;padding:0 16px 0 8px;border:2px solid #1a1a1a;border-radius:16px;background:rgba(252,250,244,.94);font:bold 14px Georgia,serif;color:#1a1a1a;z-index:9;pointer-events:none;box-sizing:border-box';
  document.body.appendChild(clock);
  const SUN='<svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="5" fill="#f2c94c" stroke="#1a1a1a" stroke-width="2"/><g stroke="#1a1a1a" stroke-width="2" stroke-linecap="round"><path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.6 3.6l1.4 1.4M15 15l1.4 1.4M3.6 16.4L5 15M15 5l1.4-1.4"/></g></svg>';
  const MOON='<svg width="20" height="20" viewBox="0 0 20 20"><path d="M13.5 3.2a7 7 0 1 0 3.3 11.2 6 6 0 0 1-3.3-11.2z" fill="#f5efe0" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/></svg>';
  const fmt=t=>{const m=Math.floor(t)%1440,h=Math.floor(m/60),mi=m%60,h12=(h%12)||12;return h12+':'+String(mi).padStart(2,'0')+(h<12?' am':' pm')};
  let lastLabel='';
  function clockDraw(){const night=D.t<6*60||D.t>=20*60;const label=(night?'n':'d')+fmt(D.t)+D.day;if(label===lastLabel)return;lastLabel=label;
    clock.innerHTML=(night?MOON:SUN)+'<span>'+fmt(D.t)+'</span><span style="font-weight:normal;opacity:.7">Day '+D.day+'</span>';
    const r=mapBox.getBoundingClientRect();clock.style.top=Math.round(r.bottom+16)+'px'}
  // ---- tiredness: 0 rested, 1 one lace untied, 2 both ----
  D.tired=()=>D.t>=EVE2?2:D.t>=EVE1?1:0;
  let lastTired=0;
  // ---- the trailing laces: a short rope behind each untied shoe ----
  const N=8,SEG=0.05;const _cv=[...Array(8)].map(()=>new THREE.Vector3());
  const laceFill=new THREE.MeshBasicMaterial({color:0xefe7d2,side:THREE.DoubleSide}),laceInk=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.DoubleSide});
  function ribbon(mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*2*3),3));
    const idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.userData.seeFlat=true;m.visible=false;scene.add(m);return m}
  const TRAILS=[0,1].map(()=>({fill:ribbon(laceFill),ink:ribbon(laceInk),pts:[...Array(N)].map(()=>new THREE.Vector3()),init:false,ph:Math.random()*6}));
  const _v=new THREE.Vector3();
  function setRibbon(m,pts,w,dy){const a=m.geometry.attributes.position.array;
    for(let i=0;i<N;i++){const p=pts[i],q=pts[Math.min(N-1,i+1)],r=pts[Math.max(0,i-1)];let dx=q.x-r.x,dz=q.z-r.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
      const ww=w*(i===0?0.6:1);a.set([p.x-dz*ww,p.y+dy,p.z+dx*ww,p.x+dz*ww,p.y+dy,p.z-dx*ww],i*6)}
    m.geometry.attributes.position.needsUpdate=true;m.visible=true}
  function trailsFrame(dt){
    const want=state==='play'&&!WR.on&&!D.asleep;const n=want?D.tired():0;
    for(let j=0;j<2;j++){const T=TRAILS[j],S=SHOES[j];
      const on=j<n&&S&&S.card&&S.card.visible!==false;
      if(!on){T.fill.visible=T.ink.visible=false;T.init=false;continue}
      const m=S.card.userData.card;m.localToWorld(_v.set(0.5,0.3,0));
      const gy=P.grounded?P.y-BALL_R:playerGround(P.x,P.z);
      _v.x+=(cam.position.x-_v.x)*0.004;_v.z+=(cam.position.z-_v.z)*0.004;
      if(!T.init){for(let i=0;i<N;i++)T.pts[i].set(_v.x,gy+0.012,_v.z+i*0.001);T.init=true}
      T.ph+=dt*3;T.pts[0].copy(_v);
      for(let i=1;i<N;i++){const p=T.pts[i],q=T.pts[i-1];p.y=gy+0.012+(i===1?Math.max(0,(q.y-gy)*0.35):0);
        let dx=p.x-q.x,dz=p.z-q.z;const l=Math.hypot(dx,dz);if(l>SEG){p.x=q.x+dx/l*SEG;p.z=q.z+dz/l*SEG}
        p.x+=Math.sin(T.ph+i)*0.0015;p.z+=Math.cos(T.ph*0.8+i)*0.0015}
      for(let i=0;i<N;i++){const p=T.pts[i],q=T.pts[Math.min(N-1,i+1)],r=T.pts[Math.max(0,i-1)];let dx=q.x-r.x,dz=q.z-r.z;const l=Math.hypot(dx,dz)||1;
        const c=Math.sin(i*1.3+T.ph*0.6+j*2)*0.035*(i/(N-1));_cv[i].set(p.x-dz/l*c,p.y,p.z+dx/l*c)}   /* a loose curl, so it reads as a lace */
      setRibbon(T.ink,_cv,0.026,0);setRibbon(T.fill,_cv,0.013,0.003)}
  }
  // ---- trips ----
  let tripT=0,tripCD=6;
  function trip(){tripT=0.75;bumpT=BUMP_T;WALK_MULS.trip=0.03;
    if(!D._tripTold){D._tripTold=true;MH.toast('Tripped on your laces!')}}
  function tripFrame(dt){
    if(tripT>0){tripT-=dt;if(tripT<=0){tripT=0;WALK_MULS.trip=1}}
    const n=D.tired();WALK_MULS.tired=n>=2?0.82:1;
    const riding=WALK_MULS.ride&&WALK_MULS.ride!==1;
    const walking=(inp.F||inp.B)&&P.grounded&&!riding&&!INTERIOR.on;
    if(!walking||n===0||tripT>0)return;
    tripCD-=dt;if(tripCD<=0){trip();tripCD=n>=2?4+Math.random()*6:14+Math.random()*16}
  }
  // ---- the extra wire you wake up on: poles at the two curbs of the nearest street ----
  const WR={on:false,grp:null,laces:[]};
  function buildWire(px,pz){
    if(WR.grp){scene.remove(WR.grp);WR.grp=null}
    let zc=SZ[0];for(const z of SZ)if(Math.abs(z-pz)<Math.abs(zc-pz))zc=z;
    let x=Math.min(AVE[2]-8,Math.max(AVE[0]+8,px));
    for(const a of AVE)if(Math.abs(x-a)<8)x=a+(x<a?-8:8);
    if(INTRO.wire&&Math.abs(zc-INTRO.wire.zc)<1&&Math.abs(x-INTRO.wire.x)<3)x=INTRO.wire.x;   /* the opening's wire: hang right there */
    const zn=zc-(RD_HALF_S+0.35),zs=zc+(RD_HALF_S+0.35);
    const near=(cx,cz)=>treeSpots.concat(lampSpots).some(([a,b])=>Math.hypot(a-cx,b-cz)<1.3);
    for(let k=0;k<30;k++){const cx=x+(k%2?1:-1)*Math.ceil(k/2)*0.6;if(!near(cx,zn)&&!near(cx,zs)){x=cx;break}}
    const top=4.6,base=Math.max(H_(x,zn),H_(x,zs));
    const y=z=>{const t=(z-zn)/(zs-zn);return base+top-0.55*4*t*(1-t)};
    const grp=new THREE.Group();
    const poleM=new THREE.MeshBasicMaterial({color:0x7a5638}),inkM=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});
    for(const z of [zn,zs]){const h=top+0.5,y0=surfaceY(x,z);
      const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,h,10).translate(0,h/2,0),poleM);p.position.set(x,y0,z);
      const o=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.12,h+0.04,10).translate(0,h/2,0),inkM);o.position.copy(p.position);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.07,0.07),poleM);arm.position.set(x,base+top+0.02,z);grp.add(p,o,arm)}
    const pts=[];for(let i=0;i<=24;i++){const z=zn+(zs-zn)*i/24;pts.push(new THREE.Vector3(x,y(z),z))}
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,0.016,5),new THREE.MeshBasicMaterial({color:0x1a1a1a})));
    const lm=new THREE.MeshBasicMaterial({color:0xe9e1cc}),li=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});
    WR.laces=[0,1].map(()=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,1,5).translate(0,-0.5,0),lm));
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,1,5).translate(0,-0.5,0),li));grp.add(g);return g});
    grp.traverse(o=>o.userData.seeFlat=true);scene.add(grp);WR.grp=grp;
    Object.assign(WR,{x,zc,zn,zs,y,knot:new THREE.Vector3(x,y(zc),zc)});
  }
  const H_=(x,z)=>H(x,z);
  const _d=new THREE.Vector3(),_up=new THREE.Vector3(0,-1,0);
  D.hold=dt=>{
    if(!WR.on||state!=='play')return false;
    WR.swing+=dt;P.yaw=-Math.PI/2;
    P.x=WR.x+Math.sin(WR.swing*1.3)*0.05;P.z=WR.zc+Math.sin(WR.swing*0.9)*0.04;P.y=WR.y(WR.zc)-0.95;P.vy=0;P.grounded=false;
    inp.F=inp.B=inp.L=inp.R=inp.J=false;
    for(let j=0;j<2;j++){const S=SHOES[j],L=WR.laces[j];if(!S||!S.card)continue;
      S.card.userData.card.localToWorld(_d.set(0.5,0.75,0));L.position.copy(WR.knot);
      const v=_d.sub(WR.knot);const len=v.length()||0.01;L.scale.set(1,len,1);L.quaternion.setFromUnitVectors(_up,v.normalize())}
    return true;
  };
  // ---- falling asleep where you stand ----
  const WAKE_LINES=[
    ["Look at you. Fall asleep on the streets and someone's gonna throw you up here."],
    ["Again? Somebody sure likes throwing you up here."],
    ["You know there's a perfectly good shoebox at home, right?"],
    ["Rise and shine, up there.","Someone's gonna keep throwing you up here if you keep sleeping on the streets."]];
  function fallAsleep(){
    if(D.asleep)return;D.asleep=true;ui().hush();
    fade.style.opacity='1';
    setTimeout(()=>{
      if(INTERIOR.on)try{leaveRoom()}catch(e){}
      setTimeout(()=>{
        buildWire(P.x,P.z);WR.on=true;WR.swing=0;lookYaw=0;lookPitch=0;
        D.t=MORNING;D.day++;D.fallen++;save();lastTired=0;
        fade.style.opacity='0';D.asleep=false;MH.toast('Day '+D.day);
        setTimeout(pigeonRescue,1800);
      },700);
    },1100);
  }
  function pigeonRescue(){
    const B=INTRO.B,G=INTRO.bird;if(!B||!G){drop();return}
    D._guideWas=B.guide;B.guide=true;
    G.x=WR.x+6;G.z=WR.zc-8;G.y=WR.y(WR.zc)+2.4;G.hop=0;
    const go=(x,z,y,sp,fn)=>{G.tx=[x,z,y];G.speed=sp;G.fly=true;G.onArrive=fn};
    go(WR.x,WR.zc-0.75,WR.y(WR.zc-0.75),6.5,()=>{
      ui().lines(WAKE_LINES[(D.fallen-1)%WAKE_LINES.length].concat(["Hold still."]),()=>{
        ui().say("...",null,{noBtn:true});
        go(WR.x,WR.zc-0.12,WR.y(WR.zc)+0.02,2,()=>{G.hop=0.9;setTimeout(()=>{ui().hush();drop();
          const lz=WR.zc+RD_HALF_S+0.9;setTimeout(()=>go(WR.x+1.6,lz,surfaceY(WR.x+1.6,lz),4,pay),500)},900)});
      });
    });
  }
  function drop(){WR.on=false;if(WR.laces)WR.laces.forEach(l=>l.visible=false);P.grounded=false;P.vy=0;
    setTimeout(()=>{if(WR.grp&&!WR.on){scene.remove(WR.grp);WR.grp=null}},60000)}
  function pay(){
    const done=()=>{const B=INTRO.B;if(B)B.guide=D._guideWas||false};
    ui().say("I dropped a coin flying over here to help you. That'll be $1.",()=>{
      if((P2.coins||0)>=1){P2.addCoins(-1);ui().say("Pleasure doing business.",done,{check:true})}
      else ui().lines(["No coin? Ugh.","Fine. This one's on me. But I'm keeping count."],done,true);
    },{check:true});
  }
  // ---- sleeping in the shoebox ----
  const nearBed=r=>{const R=INTERIOR.room;if(!inHome()||!R||!R.bed)return false;return Math.hypot(P.x-(INTERIOR.O.x+R.bed[0]),P.z-(INTERIOR.O.z+R.bed[1]))<(r||0.8)};
  let bedAsk=false,bedFirstSaid=false,bedCool=0;
  D.sleep=first=>{
    if(D.asleep)return;D.asleep=true;ui().hush();fade.style.opacity='1';
    setTimeout(()=>{
      if(!first)D.day++;D.t=MORNING;D.started=true;save();lastTired=0;
      if(first){P2.stage='roam';P2.saveStage();if(P2.dropStartCoins)P2.dropStartCoins()}
      setTimeout(()=>{fade.style.opacity='0';D.asleep=false;MH.toast('Day '+D.day);
        if(first)setTimeout(()=>MH.toast("Look for the pigeon's coins outside"),2200)},900);
    },1300);
  };
  function bedFrame(dt){
    bedCool=Math.max(0,bedCool-dt);if(D.asleep)return;
    if(P2.stage==='bed'&&inHome()){
      if(nearBed()&&!P2.running){P2.running=true;bedFirstSaid=false;ui().lines(["Nice fit.","Sweet dreams."],()=>{P2.running=false;D.sleep(true)},true);return}
      if(!P2.running&&!bedFirstSaid&&INTRO.ui.box.style.display!=='block'){bedFirstSaid=true;ui().say("Hop in that shoebox. Go on.",null,{noBtn:true,tryText:'Walk into the shoebox'})}
      return}
    if(!D.started||P2.running||D.asleep)return;
    if(nearBed()){if(!bedAsk&&bedCool<=0&&INTRO.ui.box.style.display!=='block'){bedAsk=true;ui().say(D.t>=EVE1?"Time for bed?":"Take a nap until morning?",()=>{bedAsk=false;D.sleep(false)},{check:true,name:'Shoebox'})}}
    else if(bedAsk&&!nearBed(1.3)){bedAsk=false;bedCool=1.5;ui().hush()}
  }
  // ---- each frame ----
  const RUN_STAGES=['roam','hire','test','hired'];
  function running(){return D.started&&state==='play'&&P2.coinsOn&&RUN_STAGES.includes(P2.stage)&&!D.asleep&&!WR.on&&INTRO.ui.box.style.display!=='block'}
  MISSIONS.stepHooks.push(dt=>{
    if(!D.started&&P2.coinsOn&&RUN_STAGES.includes(P2.stage)){D.started=true;D.t=MORNING;save()}   /* saves from before the clock */
    if(running()){D.t+=dt*RATE;saveT+=dt;if(saveT>5){saveT=0;save()}
      if(D.t>=SLEEP){if(inHome())D.sleep(false);else fallAsleep()}}
    const n=D.started?D.tired():0;
    if(n>lastTired){if(n===1)MH.toast('One of your laces came untied. You\u2019re getting tired.');else MH.toast('Both laces are untied. Better get home to the shoebox.')}
    lastTired=n;
    if(D.started)tripFrame(dt);else{WALK_MULS.tired=1;WALK_MULS.trip=1}
    trailsFrame(dt);bedFrame(dt);
    const c=D.started?tintAt(D.t):_w;
    if(D.started&&globalThis.WEATHER&&WEATHER.raining()&&!inHome())c.lerp(_b.set('#aab1bd'),0.5);
    if(inHome())c.lerp(_b.set('#fff4dc'),0.6);
    tint.style.background='#'+c.getHexString();
    clock.style.display=D.started&&state==='play'?'flex':'none';if(D.started)clockDraw();
  });
  D.reset=()=>{D.t=MORNING;D.day=1;D.started=false;D.fallen=0;WR.on=false;if(WR.grp){scene.remove(WR.grp);WR.grp=null}D.asleep=false;fade.style.opacity='0';WALK_MULS.trip=1;WALK_MULS.tired=1;tint.style.background='#fff';save()};
  D.testButtons=mk=>{if(!D.started)return;mk('Set 7:55 pm',()=>{D.t=EVE1-5;save()});mk('Set 10:55 pm',()=>{D.t=EVE2-5;save()});mk('Set 12:58 am',()=>{D.t=SLEEP-2;save()})};
  D.WR=WR;D.fmt=fmt;
  return D;
})();
globalThis.DAY=DAY;
