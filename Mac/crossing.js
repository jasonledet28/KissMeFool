// Leave room for the player's full-size high-tops below a borrowed body.
// Use the standing cuff height, so lifting one foot never lifts the torso.
function wearerLift(){
  const foot=SHOES[0];
  const unit=SHOE_PU*foot.card.scale.z;
  // The painted cuff sits higher than the angled 3D one. Use the fixed
  // standing drawings instead of sampling a raised toe in mid-stride.
  const lift=foot.stepYaw==null ? 238*unit-.018 : 180*unit-.068;
  return Math.max(.105,lift);
}
// The painted pairs pivot around a toe. Center the wearer between the
// two openings instead of moving those shoes sideways to meet the hips.
const wornMidpoint=new THREE.Vector3(),wornLip=new THREE.Vector3();
function wearerTarget(join){
  if(!join||SHOES[0].stepYaw!=null||!window.WARDROBE?.shoeOpening)return P;
  wornMidpoint.set(0,0,0);
  for(const shoe of SHOES){
    shoe.card.userData.card.updateWorldMatrix(true,false);
    WARDROBE.shoeOpening(shoe,wornLip);
    wornMidpoint.addScaledVector(wornLip,.5);
  }
  return wornMidpoint;
}
function shoeWearer(name,bodyScale=1){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=512;
  const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
  texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
  const unit=.00465;
  const body=new THREE.Mesh(new THREE.PlaneGeometry(288*unit,384*unit).translate(0,144*unit,0),
    new THREE.MeshBasicMaterial({map:texture,alphaTest:.32,side:THREE.DoubleSide}));
  body.name=name;body.userData.isPerson=true;
  const shade=body.userData.wearerShadow={x:0,z:0,join:0,jump:0};
  body.visible=false;scene.add(body);trackCharacter(body,.61*bodyScale);
  // Project both real shoe collars onto her drawing plane, behind the high-tops.
  const ankle=new THREE.Vector3();
  function ankles(nx,nz,depth){
    return SHOES.map((s,i)=>{
      if(window.openingCast&&s.stepYaw!=null)openingCast.shoeOpening(i,ankle,null);
      else if(window.WARDROBE?.shoeOpening)WARDROBE.shoeOpening(s,ankle);
      else{
        const m=s.card.userData.card;
        m.updateWorldMatrix(true,false);
        const jumping=m.userData.n===(PS.jumpFrame||'jump');
        m.localToWorld(jumping?ankle.set(JUMP_COLLAR.u,JUMP_COLLAR.v,0):ankle.set(.38,.62,0));
      }
      ankle.sub(cam.position);
      const ratio=depth/Math.max(.1,-ankle.x*nx-ankle.z*nz);
      ankle.multiplyScalar(ratio).add(cam.position).sub(body.position);
      return [(ankle.x*nz-ankle.z*nx)/unit,-ankle.y/unit];
    }).sort((a,b)=>a[0]-b[0]);
  }
  // A wearer can alternate between a fitted rig and a scripted drawing.
  // Convert its neutral stance once per paint, independent of backing
  // resolution, projection during transfer, and the current stride.
  const fallbackSpan=body.userData.hatchWidth;
  ctx.fitWearerShadow=span=>{
    if(Number.isFinite(span)&&span>0)body.userData.hatchWidth=span*unit*bodyScale;
  };
  function beginInk(depth){
    // Keep the existing width as the player's two shoe prints take over.
    if(!shade.join)body.userData.hatchWidth=fallbackSpan;
    const h=window.labRig.inkResolution(body.userData,384*unit*body.scale.y,depth,256,1536);
    if(canvas.height!==h){
      texture.dispose();
      canvas.width=h*.75;canvas.height=h;
    }
    window.openingCast?.follow?.(body,null);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,h);
    ctx.setTransform(h/384,0,0,h/384,h*.375,h*.875);
  }
  ctx.castSource=body;
  return {body,shade,ctx,texture,ankles,beginInk,bodyScale};
}
// Mrs. Bloom starts at the church on the northeast corner of Montgomery and Eighth.
const BLOOM=(()=>{
  const band=walkBands.find(b=>!b.alongX&&b.road===AVE[1]&&Math.abs(b.center-(zOf('Montgomery')-SW_OFF_S))<.2);
  if(!band)return null;
  const z=band.center,east=band.road+SW_OFF_A,west=band.road-SW_OFF_A;
  const start=east+1.26,stop=west+.08,curb=band.road+band.half;
  // Land clear of the corner furniture, already in the open sidewalk lane.
  const goodbyeX=west-.35,goodbyeZ=z-.92;
  let phase='waiting',age=0,clock=0,shot=0,follow=0,mark=null,goal='',done=MH.load('bloom.crossed',false);
  let fromX,fromZ,fromYaw,departZ=z,departWalking=false,preview=null,paintTime=-1;
  const tr=globalThis.parkTrack;
  let city=false,lineX=tr.cx+tr.ax,lineZ=tr.cz,meetX=lineX+1.27;
  const runId='bloom.run',laps=3;
  let trackExit=false,running=false,progress=0,completed=MH.load('bloom.laps',0);
  function selectRun(isCity){
    city=isCity;
    [lineX,lineZ]=city?LUCKY_LACES.start:[tr.cx+tr.ax,tr.cz];
    meetX=lineX+1.27;
  }
  const waitingAtTrack=()=>done&&(preview?.track||LUCKY_LACES.ready(completed>=laps))&&P2.coinsOn&&INTRO.stage==='done'&&
    ['roam','hire','hired'].includes(P2.stage);
  const atTrack=()=>waitingAtTrack()&&(!MISSIONS.active||running);
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  const active=()=>phase!=='waiting'&&phase!=='waving'&&phase!=='depart';
  const available=()=>!done&&(preview?.track===false||INTRO.stage==='gum'||
    (INTRO.stage==='done'&&P2.coinsOn&&['roam','hire','hired'].includes(P2.stage)));
  const crossing=()=>phase==='walk';
  const outsideBloom=()=>(available()||waitingAtTrack())&&!INTERIOR.on&&!INTERIOR.busy;
  const shown=()=>!window.sixPreview&&outsideBloom()&&!MISSIONS.active&&!WARDROBE.sheet&&!P2.deliveryOn();
  function target(){
    if(running&&city&&LUCKY_LACES.target())return LUCKY_LACES.target();
    if(running||atTrack())return [meetX,lineZ,'Mrs. Bloom'];
    if(crossing())return [stop,z,'Other side'];
    return [east,z,'Mrs. Bloom'];
  }
  const tint=crossingTints.get(CROSSWALKS[walkBands.indexOf(band)]);
  let landing=null;
  function point(dest){
    const key=dest?.[2]||'';
    if(key===goal)return;
    if(mark)MH.remove(mark);
    if(landing)landing.mesh.visible=false;
    if(goal==='Other side')tint?.(new THREE.Color(0xffffff));
    if(key==='Other side'){
      if(!landing)landing=landingCircle(stop,z);
      landing.mesh.visible=true;
      tint?.(landing.pulse());
    }
    goal=key;
    mark=key==='Other side'?crossingArrow(landing):dest?MH.marker(dest[0],dest[1],key==='Mrs. Bloom'?.9:0):null;
  }
  // Blend the follow camera and sock cuffs independently of the stride.
  function stance(){
    if(crossing())return 1;
    if(phase==='hop')return ease((age-.42)/.34);
    if(phase==='out')return 1-ease((age-.22)/.34);
    return 0;
  }
  function setPhase(next){
    phase=next;age=0;paintTime=-1;
  }
  function brake(){inp.F=inp.B=inp.L=inp.R=inp.J=false;lookYaw=lookPitch=tiltKey=0;shoeView.returning=false}
  function place(x,zz){
    P.x=x;P.z=zz;P.y=surfaceY(x,zz)+BALL_R;P.vy=0;P.grounded=true;P.jumping=false;
  }
  // Declining a request must not run the dialogue's acceptance callback.
  let originalView,curbTimeInShot=0,curbX,approach,orbitSide;
  const shortest=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function ask(id){
    INTRO.ui.play(id,()=>setPhase('hop'),{},null,()=>{
      if(!running&&!preview){setPhase('decline');return}
      const testing=!!preview;
      if(running)missionStop();
      else reset();
      if(!testing){
        place(fromX,fromZ);P.yaw=fromYaw;
        lookYaw=originalView.yaw;lookPitch=originalView.pitch;
      }
    });
  }
  function invite(){
    curbTimeInShot=0;
    originalView={yaw:lookYaw,pitch:lookPitch};
    point(null);brake();P2.running=true;
    fromX=P.x;fromZ=P.z;fromYaw=P.yaw;
    // Keep both actors on their marks. Choose the nearer shoulder of the
    // line between them once, so the camera never swaps sides mid-sentence.
    curbX=east-Math.min(.39,east-curb-.54);
    const dx=fromX-curbX,dz=fromZ-z,entry=fromYaw+originalView.yaw;
    approach=Math.hypot(dx,dz)<.08?entry:Math.atan2(dx,dz);
    const score=side=>Math.cos(approach+side-entry)+.55*Math.sin(approach+side);
    orbitSide=score(1)>score(-1)?1:-1;
    setPhase('ask');
    ask('bloomAsk');
  }
  function runGoal(panel){
    if(!done)return;
    const row=document.createElement('div');row.className='row';
    const title=document.createElement('span'),small=document.createElement('small');
    const nextCity=completed>=laps,ready=LUCKY_LACES.ready(nextCity);
    title.textContent=nextCity?'City run with Mrs. Bloom':'A run with Mrs. Bloom';
    small.textContent=LUCKY_LACES.owned()?'Finished together! You earned the Lucky Laces.':
      (nextCity?'':completed+' / '+laps+' laps · ')+(ready?'Meet her ':'Tomorrow, meet her ')+
      (nextCity?'at 8th Avenue and 2nd Street.':'at START on the park track.');
    title.appendChild(small);row.appendChild(title);
    if(ready||running){
      const button=document.createElement('button');button.className='go';
      if(running)button.className+=' stopTask';
      button.textContent=running?'Stop run':nextCity?'Meet in town':'Meet at track';
      button.onclick=()=>{
        tasksPanel.style.display='none';
        if(running){missionStop();return}
        if(!atTrack()||INTERIOR.on||INTERIOR.busy||P2.running||active()||talk!==null||state!=='play'){
          MH.toast('Return to free play outside to meet Mrs. Bloom.');return
        }
        if(WARDROBE.ride)RIDE_API.dismount();
        if(WARDROBE.sheet)WARDROBE_SHEET.off(true);
        if(phase==='depart')reset();
        selectRun(nextCity);brake();place(meetX,lineZ+1.8);P.yaw=0;
      };
      row.appendChild(button);
    }
    panel.appendChild(row);
  }
  // Listed under Goals only. Use the regular mission HUD and its stop control.
  for(const cityMission of [false,true])missionRegister({
    id:cityMission?'bloom.city':runId,title:cityMission?'City run with Mrs. Bloom':'A run with Mrs. Bloom',
    objective:cityMission?'Follow the green circles':'Meet at START',
    available:()=>!!preview||(done&&cityMission===(completed>=laps)&&LUCKY_LACES.ready(cityMission)),
    start(){
      selectRun(cityMission);
      originalView={yaw:lookYaw,pitch:lookPitch};
      running=true;progress=0;lastAngle=0;excursion=null;
      point(null);brake();P2.running=true;
      fromX=P.x;fromZ=P.z;fromYaw=P.yaw;setPhase('ask');
      missionHud(null);
      ask(city?'bloomCity':'bloomRun');
    },
    stop(){
      if(!running)return;
      if(city)LUCKY_LACES.endSession();
      running=false;endRunControls();P2.running=false;brake();point(null);
      if(preview){restoreTest();return}
      if(exitSpot)return;
      if(city?LUCKY_LACES.owned():completed===laps){trackExit=true;setPhase('waving');return}
      INTRO.ui.hush();shot=follow=0;setPhase('waiting');
      place(lineX,lineZ+2.6);P.yaw=0;
    }
  });
  // Measure distance to the same polyline as the painted track. A single
  // normalized ellipse radius would make the ends more forgiving than the sides.
  const path=Array.from({length:tr.N},(_,i)=>{
    const [x,z]=tr.points[tr.N-i];
    return {x,z};
  });
  let exitSpot=null;
  // Warnings never steer the shoes. A brief detour costs no completed laps.
  function warn(dt,dest){
    if(!excursion)excursion={time:0};
    if(!shoeWarning(excursion,dest,dt))return;
    exitSpot=shoeLanding();
    endRunControls();point(null);missionHud(null);shot=0;setPhase('out');
  }
  function leaveAlone(){
    const spot=exitSpot;
    const returnToIntro=preview?.intro;
    if(preview&&!returnToIntro)Object.assign(preview,{x:P.x,z:P.z,yaw:P.yaw});
    if(running)missionStop();
    else if(preview)restoreTest();
    else P2.running=false;
    if(returnToIntro){exitSpot=null;return}
    exitSpot=spot;shot=follow=0;setPhase('depart');
  }
  let lastAngle=0,excursion=null,safe=null;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function nearest(){
    let best=Infinity,x,z;
    for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length],dx=b.x-a.x,dz=b.z-a.z;
      const f=clamp(((P.x-a.x)*dx+(P.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
      const u=a.x+dx*f,v=a.z+dz*f,d=(u-P.x)**2+(v-P.z)**2;
      if(d<best){best=d;x=u;z=v}
    }
    return {x,z,d:Math.sqrt(best),angle:Math.atan2((lineZ-z)/tr.az,(x-tr.cx)/tr.ax)};
  }
  function lapText(){
    const lap='Lap '+(completed+1)+' of '+laps+' · ';
    if(excursion)return lap+excursion.direction+' to rejoin the track';
    return lap+(Math.abs(progress)<.25?'Run and steer around the loop':Math.min(100,Math.floor(Math.abs(progress)*100/TAU))+'%');
  }
  function endRunControls(){
    runHUD.show(false);
    excursion=safe=null;
  }
  function updateRun(dt){
    const q=nearest();
    const delta=wrap(q.angle-lastAngle);
    // Returning across the infield must not award distance or skip START.
    const missed=excursion&&(Math.hypot(P.x-safe.x,P.z-safe.z)>1.65||Math.abs(progress+delta)>=TAU);
    if(q.d>tr.band/2||missed){warn(dt,safe);return}
    if(excursion){lastAngle=q.angle;excursion=null;return}
    progress+=delta;lastAngle=q.angle;
    safe={x:q.x,z:q.z};
    if(Math.abs(progress)<TAU||!P.grounded)return;
    if(completed<laps-1){
      progress-=Math.sign(progress)*TAU;
      completed++;if(!preview)MH.save('bloom.laps',completed);

    }else{
      endRunControls();brake();setPhase('out');missionHud(null);
    }
  }
  function reset(clear=false){
    if(tip)tip.visible=false;
    curbTime=traffic=0;exitSpot=null;endRunControls();
    if(running)missionStop();
    if(clear){completed=0;MH.save('bloom.laps',0);MH.save('done.'+runId,false);MISSIONS.byId[runId].state='idle'}
    if(active()){INTRO.ui.hush();P2.running=false;brake()}
    if(preview)restoreTest();
    point(null);shot=follow=0;trackExit=false;setPhase('waiting');
    body.visible=false;
    if(clear){
      done=false;MH.save('bloom.crossed',false);LUCKY_LACES.reset();
      MH.save('done.bloom.city',false);MISSIONS.byId['bloom.city'].state='idle';selectRun(false);
    }
  }
  function finish(){
    if(phase!=='thanks')return;
    if(preview){restoreTest();return}
    P2.running=false;
    setPhase('waving');brake();
    MH.toast('Tomorrow · Meet Mrs. Bloom at START for three laps.');

  }
  // A test borrows the live scene but never advances the player's story.
  function restoreTest(){
    const saved=preview;
    if(!saved)return;
    preview=null;
    done=saved.done;completed=saved.completed;
    MISSIONS.byId[runId].state=saved.state;MISSIONS.byId['bloom.city'].state=saved.cityState;selectRun(completed>=laps);
    INTRO.ui.hush();P2.running=false;brake();point(null);
    shot=follow=progress=0;trackExit=false;setPhase('waiting');
    body.visible=false;
    place(saved.x,saved.z);P.yaw=saved.yaw;
    if(saved.intro)INTRO.onBegin();
  }
  function test(track,finished=0){
    if(INTERIOR.busy||P2.running||MISSIONS.active||P2.deliveryOn()||P2.stage==='test'||
       active()||talk!==null||state!=='play'||WARDROBE.ride||WARDROBE.sheet){
      MH.toast('Finish your current activity and return to the shoes first.');return
    }
    reset();
    if(track==='city'){track=true;finished=laps}
    preview={track,done,completed,cityState:MISSIONS.byId['bloom.city'].state,state:MISSIONS.byId[runId].state,
      x:P.x,z:P.z,yaw:P.yaw,intro:INTRO.stage!=='done'};
    if(preview.intro)INTRO.pauseForTest();
    if(INTERIOR.on){preview.inside=true;leaveRoom()}
    done=track;completed=finished;selectRun(finished>=laps);
    brake();setPhase('preview');
  }
  function testRows(panel){
    const title=document.createElement('h3');
    title.textContent='Mrs. Bloom · Tests';panel.appendChild(title);
    for(const track of [false,true,'city']){
      const current=(!!preview||active())&&((preview?preview.track:running)?(city?'city':true):false)===track;
      const row=document.createElement('div'),label=document.createElement('span');
      row.className='row bloomTest';
      label.textContent=track==='city'?'Run the city loop':track?'Run the track · 3 laps':'Walk across the street';
      row.appendChild(label);
      for(const end of [false,true]){
        const btn=document.createElement('button');
        btn.className=end?'go end':'go';btn.textContent=end?'End':'Start';
        btn.setAttribute('aria-label',btn.textContent+' '+label.textContent);
        btn.disabled=end?!current:!!preview||active()||!!MISSIONS.active||P2.running;
        btn.onclick=()=>{
          panel.style.display='none';
          if(end)reset();else test(track);
        };
        row.appendChild(btn);
      }
      panel.appendChild(row);
    }
    return !!preview||active();
  }
  // Give vehicles a stop line while the player is talking. Traffic already
  // straddling the stripes gets to clear them before she steps into the street.
  function gap(c){
    if(running||!active()||phase==='preview'||(crossing()&&!MH.near(band.road,z,band.half+4))||c.alongX||roadOf(c)!==band.road)return Infinity;
    const d=(z-c.s)*c.dir-c.hA-band.width;
    return d>=0?Math.max(0,d-.55):Infinity;
  }
  // Both activities use the regular shoe controller, including free look.
  const locksInput=()=>active()&&!crossing();
  function hold(dt){
    if(!locksInput())return false;
    brake();

    return true;
  }
  const {body,shade,ctx,texture,ankles,beginInk}=shoeWearer('Mrs. Bloom');
  // The street model needs the actual pavement mark, before the drawing
  // is shifted behind the player's shoes to match their perspective.
  const streetPose={};
  const cue={key:'bloom.invite',obj:body,off:1.38,onSelect(){
    if(!callout())return;
    if(WARDROBE.ride)RIDE_API.dismount();
    if(atTrack())missionStart(city?'bloom.city':runId);
    else invite();
  }};
  function callout(){
    if(phase!=='waiting'||!shown()||!body.visible||state!=='play'||!P.grounded||
       P2.running||talk!==null||INTRO.ui.box.style.display==='block'||globalThis.LEND?.active())return null;
    const close=atTrack()?MH.near(meetX,lineZ,2.4):P.x>=curb&&MH.near(east,z,2.4);
    return close?cue:null;
  }
  // A short check for traffic, followed by a quiet beat at the curb.
  // Distances are measured toward the street (-X), independent of camera yaw.
  let curbTime=0,traffic=0;
  function checkTraffic(dt){
    if(!MH.near(east,z,42)){curbTime=traffic=0;return}
    curbTime+=dt;
    // A moving bumper within a second of the stripes makes her recoil.
    // Ignore parked cars and let the rear bumper clear before relaxing.
    const close=cars.some(c=>{
      if(c.away||c.alongX||c.v<.35||roadOf(c)!==band.road)return false;
      const ahead=(z-c.s)*c.dir,edge=c.hA+band.width;
      return ahead>=-edge&&ahead<edge+c.v;
    });
    traffic+=((close?1:0)-traffic)*(1-Math.exp(-dt*(close?10:3)));
  }
  function curbPose(){
    const t=curbTime%4.4;
    const ramp=(a,b)=>ease((t-a)/(b-a));
    // Check both lanes, test the crossing with one foot, hesitate, then pull it back.
    const glance=delay=>ramp(.05+delay,.36+delay)-2*ramp(.5+delay,.92+delay)+ramp(1+delay,1.32+delay);
    // A passing car shortens the attempt without freezing her in the waiting pose.
    const out=ramp(1.08,1.63),back=ramp(2.27,2.86),reach=out-back;
    const step=reach*(1-.45*traffic);
    const weight=(ramp(1.14,1.77)-ramp(2.08,2.78))*(1-.65*traffic)-.16*traffic;
    const lift=Math.sin(Math.PI*out)+Math.sin(Math.PI*back);
    const worry=Math.max(ramp(1.61,2.09)-ramp(2.67,3.32),traffic);
    const settle=phase==='ask'?1-ease(age/.32):1;
    return {step:step*settle,weight:weight*settle,settle,
      lift:Math.min(1,lift*settle+step*Math.sin(Math.PI*settle)),
      gaze:glance(0)*settle,head:glance(.09)*settle,worry:worry*settle,
      swing:(.18*Math.sin(Math.PI*out)-.22*Math.sin(Math.PI*back)+.07*worry)*settle};
  }
  let tip=null,skipInvite=false;
  const palm=new THREE.Vector3(),release=new THREE.Vector3(),opening=new THREE.Vector3();
  const windup=.32,flight=.76;
  function beginTip(skip){
    skipInvite=skip;
    if(!tip){tip=P2.coinModel();scene.add(tip)}
    setPhase('toss');
    paint();
  }
  function tossFrame(){
    const u=clamp((age-windup)/flight,0,1);
    if(age<=windup)body.localToWorld(release.copy(palm));
    if(SHOES[0].stepYaw!=null&&window.openingCast)openingCast.shoeOpening(0,opening,null);
    else WARDROBE.shoeOpening(SHOES[0],opening);
    tip.visible=u<1;
    tip.position.lerpVectors(release,opening,u);
    tip.position.y+=4*u*(1-u)*.79;
    tip.quaternion.copy(cam.quaternion);
    tip.rotateY(u*TAU*2);
    tip.scale.setScalar(.55*(1-ease((u-.91)/.09)));
    if(u<1)return;
    setPhase('thanks');
    if(!preview&&!done){
      done=true;MH.save('bloom.crossed',true);LUCKY_LACES.crossed();
      P2.addCoins(5);
    }
    if(skipInvite||INTRO.stage==='gum')finish();
    else INTRO.ui.play('bloomInvite',finish,{},null,finish);
  }
  function paint(){
    const on=phase==='hop',off=phase==='out',walking=crossing();
    const t=clamp((age-.22)/.57,0,1),arc=4*t*(1-t);
    const join=walking?1:on?ease(t):off?1-ease(t):0;
    const leaving=phase==='depart',far=off||phase==='toss'||phase==='thanks'||phase==='waving'||leaving;
    const track=running||phase==='waiting'&&waitingAtTrack()||trackExit;
    const checking=!track&&(phase==='waiting'||phase==='ask'&&age<.32);
    const curbAct=checking?curbPose():null;
    const advance=curbAct ? Math.min(.39,east-curb-.54)+curbAct.weight*.23 : 0;
    const baseX=exitSpot?exitSpot.x:track?meetX:far?goodbyeX:checking?east-advance:curbX,baseZ=exitSpot?exitSpot.z:leaving?departZ:track?lineZ:far?goodbyeZ:z;
    const landing=wearerTarget(join);
    let x=mix(baseX,landing.x,join),zz=mix(baseZ,landing.z,join);
    // Keep the painted sole stroke and both toes above the sloping pavement.
    // Blend the clearance away as the ankles attach to the player’s shoes.
    const ground=surfaceY(baseX,baseZ)+.021;
    const jump=on||off?arc:0;
    const height=mix(ground,P.y+wearerLift(),join)+jump*.53;
    const dx=cam.position.x-x,dz=cam.position.z-zz,d=Math.max(.01,Math.hypot(dx,dz)),nx=dx/d,nz=dz/d;
    // Compensate for the depth offset so both the soles and head stay in scale.
    const depth=d+.5*join,scale=depth/d;
    body.position.set(x-nx*.5*join,cam.position.y+(height-cam.position.y)*scale,zz-nz*.5*join);
    body.rotation.y=Math.atan2(nx,nz);body.scale.setScalar(scale);
    // Shorten the silhouette through the half turn in midair.
    if(on||off)body.scale.x*=1-.35*Math.exp(-Math.pow((t-(on?.67:.26))/.125,2));
    body.visible=residentInRange(body,d);
    Object.assign(shade,{x,z:zz,join,jump});
    body.userData.openingBloom=streetPose;
    if(body.visible&&body.userData.openingBloom){
      const askYaw=track?Math.atan2(nx,nz):approach??-Math.PI/2;
      Object.assign(streetPose,{x,z:zz,height,phase,age,clock,curbAct,join,jump,askYaw,curbTimeInShot,
        track,exitYaw:exitSpot?.yaw,thanksYaw:track||exitSpot?Math.atan2(nx,nz):Math.atan2(stop-goodbyeX,z-goodbyeZ),
        departWalking:!!exitSpot||departWalking,travel:exitSpot?age:(track?lineZ:goodbyeZ)-departZ,
        tip:phase==='toss'?tip:null,windup,flight,release});
    }
    if(!body.visible||(phase!=='toss'&&!walking&&!on&&!off&&clock-paintTime<1/15))return;
    paintTime=clock;
    const feet=join>.96?ankles(nx,nz,depth).map(([a,b])=>[a/scale,b/scale]):null;
    const talk=phase==='ask'||phase==='thanks';
    const bend=on||off?Math.sin(Math.PI*clamp(age/.22,0,1))+.85*Math.sin(Math.PI*clamp((age-.79)/.21,0,1)):0;
    const wave=phase==='waving'?ease(age/.25):phase==='waiting'&&track?ease((Math.sin(clock*2)+.2)*1.4):0;
    beginInk(depth);
    // Her curb hesitation, borrowed shoes, coin toss and track outfit have
    // their own contact points. Hand off after she finishes turning to talk.
    if(!track&&talk&&!checking&&window.paintNeighborRig?.('bloom',ctx,0,'Talk',clock)){
      texture.needsUpdate=true;
      return;
    }
    if(curbAct){
      // The normal at the curb is -X. Only turn towards the player when addressed.
      curbAct.across=nz*curbAct.settle;
      curbAct.side=nz>0?-1:1;
      curbAct.profile=Math.abs(curbAct.across)>.54;
      curbAct.rear=!curbAct.profile&&nx>0&&curbAct.settle>.5;
      curbAct.depth=nx*clamp((cam.position.y-ground)/d,-.42,.42);
    }
    // After the wave she travels down the sidewalk (-Z). Project that heading
    // onto the camera-facing drawing so walking past her reveals her face.
    let departure=null;
    if(leaving&&!trackExit&&!exitSpot){
      const cycle=(goodbyeZ-departZ)*TAU/.78;
      departure={profile:Math.abs(nx)>.54,side:nx<0?-1:1,rear:nz>0,
        stride:departWalking?Math.sin(cycle):0,
        liftPhase:departWalking?Math.cos(cycle):0,
        swing:departWalking ? .19*Math.sin(cycle) : 0};
    }
    const looking=phase==='ask'&&!track;
    const toward=looking?clamp(((fromX-curbX)*nz-(fromZ-z)*nx)*1.6,-1,1)*ease(age/.32):0;
    const tossing=phase==='toss';
    const toss=tossing?1.38*(ease((age-.08)/.26)-ease((age-.38)/.42))-.22*Math.sin(Math.PI*clamp(age/.16,0,1)):0;
    drawBloom(ctx,{time:clock,toss,palm:tossing?palm:null,curbAct:departure||curbAct,groceries:!track,back:curbAct?.rear||(departure?departure.rear:leaving)||walking||on&&t>.67||off&&t<.26,feet,hop:jump,bend,
      walk:walking?shoeWalk*Math.sin(shoePh*TAU):departure?departure.stride:leaving&&age<12?Math.sin(age*8):0,talk,wave,turn:looking?toward+.12*Math.sin(clock*1.8):talk?Math.sin(clock*1.8)*.5:0});
    texture.needsUpdate=true;
  }
  const old=new THREE.Vector3(),eye=new THREE.Vector3(),aim=new THREE.Vector3(),q=new THREE.Quaternion();
  function camera(){
    // Blend only the conversation shot. At handoff the normal camera owns
    // both position and orientation, including jump height and manual tilt.
    // Look past her shoulder at the landing without changing steering or yaw.
    if(!running&&!trackExit&&follow>0){
      const side=Math.min(.68,.48*cam.aspect)*follow;
      const radius=Math.hypot(cam.position.x-P.x,cam.position.z-P.z);
      cam.translateX(side);
      const norm=radius/Math.max(.001,Math.hypot(cam.position.x-P.x,cam.position.z-P.z));
      cam.position.x=P.x+(cam.position.x-P.x)*norm;
      cam.position.z=P.z+(cam.position.z-P.z)*norm;
    }
    const weight=shot*(1-follow);
    if(!weight||crossing())return;
    const far=phase==='thanks'||phase==='toss'||phase==='out'||phase==='waving';
    const track=running||trackExit;
    const cx=track?lineX+.59:far?(stop+goodbyeX)/2:(curbX+fromX)/2,cz=track?lineZ:far?(z+goodbyeZ)/2:(z+fromZ)/2;
    const y=surfaceY(cx,cz),angle=track?.28:.41;
    const back=Math.max(2.74,1.46/Math.max(.4,cam.aspect));
    eye.set(cx+back*Math.sin(angle),y+1.13,cz+back*Math.cos(angle));
    const headroom=(phase==='hop'||phase==='out')?.26*Math.sin(Math.PI*clamp(age/1.05,0,1)):0;
    aim.set(cx,y+.89+headroom,cz);
    // On the first curb, move around the shoes rather than cutting through
    // them. Hold the final composition if the player takes time to read.
    if(!track&&!far){
      const drift=ease(curbTimeInShot/4.2);
      const arc=approach+orbitSide*(1.02-.13*drift);
      const gap=Math.hypot(fromX-curbX,fromZ-z);
      const distance=Math.max(2.32-.16*drift+.44*Math.max(0,gap-1.2),
        (.98*gap+.8)/Math.max(.32,cam.aspect));
      eye.set(cx+distance*Math.sin(arc),y+1.04-.1*drift,cz+distance*Math.cos(arc));
      aim.set(cx,y+.52+headroom,cz);
      // Interpolate around the shoes, never through them. Use the actual
      // chase camera on the way out, including its over-shoulder offset.
      const entry=fromYaw+originalView.yaw;
      const dx=eye.x-fromX,dz=eye.z-fromZ;
      const orbit=Math.atan2(dx,dz);
      // Weight entry and exit independently. A fast tap can start the
      // handoff before the conversation camera has reached its destination.
      const exit=phase==='decline'?ease(age/.56):follow;
      const blend=ease(curbTimeInShot/1.1)*(1-exit);
      const normal=follow?Math.atan2(cam.position.x-P.x,cam.position.z-P.z):entry;
      const chase=Math.PI/2+.17;
      // Unwrap around a fixed bearing so the slow drift cannot flip the
      // chosen turn at the +/- pi boundary.
      const bearing=approach+orbitSide*1.16;
      const yaw=bearing+blend*shortest(orbit-bearing)
        +(1-blend-follow)*shortest(entry-bearing)
        +follow*(shortest(chase-bearing)+shortest(normal-chase));
      const radius=mix(Math.hypot(cam.position.x-P.x,cam.position.z-P.z),Math.hypot(dx,dz),blend);
      const pitch=mix(basePitch()+originalView.pitch,Math.atan2(aim.y-eye.y,distance),blend)
        -originalView.pitch*follow;
      const pan=follow*shortest(P.yaw-normal)+blend*shortest(arc-orbit);
      cam.position.set(P.x+radius*Math.sin(yaw),mix(cam.position.y,eye.y,blend),P.z+radius*Math.cos(yaw));
      cam.rotation.set(pitch,yaw+pan,0,'YXZ');
      return;
    }
    old.copy(cam.position);q.copy(cam.quaternion);
    cam.position.copy(eye);cam.lookAt(aim);
    cam.position.lerp(old,1-weight);cam.quaternion.slerp(q,1-weight);
  }
  function frame(dt){
    clock+=dt;age+=dt;
    if(phase==='depart'&&!exitSpot&&waitingAtTrack()&&(!trackExit||!city))reset();
    if(phase==='waiting'&&city!==(completed>=laps))selectRun(completed>=laps);
    if(landing?.mesh.visible){
      const glow=landing.pulse();
      mark.material.color.copy(glow);tint?.(glow);
    }
    if(phase==='preview'){
      if(INTERIOR.on||INTERIOR.busy)return;
      // Return to the outdoor exit if we started from inside a building.
      if(preview.inside)Object.assign(preview,{x:P.x,z:P.z,yaw:P.yaw});
      setPhase('waiting');
      if(preview.track){place(lineX,lineZ);P.yaw=0;missionStart(city?'bloom.city':runId)}
      else{
        // Start on the sidewalk with the regular tap target and free movement.
        place(east,z-1.75);P.yaw=Math.PI;
      }
      return;
    }
    if(phase==='toss'){paint();tossFrame();return}
    if(phase==='waving'){
      shot=1-ease((age-.5)/.75);
      if(age>1.25){shot=0;departWalking=false;departZ=trackExit?lineZ:goodbyeZ;setPhase('depart')}
      paint();return;
    }
    if(phase==='depart'&&exitSpot){
      if(INTERIOR.on||(age>9&&!streetInView(exitSpot.x,exitSpot.z))){reset();return}
      walkAway(exitSpot,dt);
      paint();return;
    }
    if(phase==='depart'){
      const x=trackExit?meetX:goodbyeX;
      if(INTERIOR.on||(Math.hypot(P.x-x,P.z-departZ)>33&&!streetInView(x,departZ)))reset();
      else{
        departWalking=age<12&&!blocked(x,departZ-dt,.23);
        if(departWalking)departZ-=dt;
        paint();return;
      }
    }
    if(!active()&&!shown()){
      point(null);
      if(phase==='waiting'&&outsideBloom())paint();
      else body.visible=false;
      return;
    }
    if(phase==='waiting'){
      if(!atTrack())checkTraffic(dt);
      point(atTrack()&&!callout()&&MH.near(meetX,lineZ,28)?target():null);
    }else if(phase==='decline'){
      if(age>=.56){
        reset();lookYaw=originalView.yaw;lookPitch=originalView.pitch;return;
      }
    }else if(phase==='ask'){
      if(!running)curbTimeInShot+=dt;
      shot=ease(age/(running?.5:1.1));
      if(running){
        const u=ease(age/.48);
        place(mix(fromX,lineX,u),mix(fromZ,lineZ,u));P.yaw=mix(fromYaw,0,u);
      }
    }else if(phase==='hop'){
      shot=1;
      if(running){place(lineX,lineZ);P.yaw=0}
      else{
        // Fast accepts continue the orbit without moving the player.
        curbTimeInShot+=dt;
        // Face the crosswalk while she is still in the air. Finish the
        // shortest turn before contact instead of snapping both soles.
        P.yaw=fromYaw+shortest(Math.PI/2-fromYaw)*ease((age-.17)/.45);
      }
      follow=ease((age-.48)/.85);
      if(age>=1.34){
        setPhase('walk');
        if(running){
          safe={x:lineX,z:lineZ,yaw:0};
          if(city){missionHud('City run with Mrs. Bloom','Follow the green circles');LUCKY_LACES.begin()}
          else{missionHud('A run with Mrs. Bloom',lapText());runHUD.show(true)}
        }
        else point(target());
      }
    }else if(phase==='walk'){
      if(running&&city){
        if(LUCKY_LACES.update()){
          LUCKY_LACES.endSession();brake();place(lineX,lineZ);setPhase('out');missionHud(null);
        }
      }else if(running)updateRun(dt);
      else if(landing?.contains()){
        endRunControls();place(stop,z);brake();setPhase('out');point(null);
      }else{
        // A legal approach can land outside the painted stripes. Allow the
        // short diagonal onto the crossing, then enforce the regular lane.
        const pathX=clamp(P.x,stop,Math.max(start,fromX));
        const entryWidth=Math.abs(fromZ-z)*clamp(1-(fromX-P.x)/Math.max(1.2,fromX-curb),0,1);
        const away=Math.hypot(P.x-pathX,P.z-z)>Math.max(band.width+.65,entryWidth+.35);
        if(away){
          if(!excursion)runHUD.show(true,false);
          safe={x:clamp(pathX-.75,stop,start),z};
          warn(dt,safe);
        }else if(excursion)endRunControls();
      }
      if(crossing()&&!city&&(running||excursion)){
        if(running)MH.hud(lapText());
        cam.updateMatrixWorld();
        runHUD.draw(running?completed:-1,progress,excursion,safe,clock);
      }
    }else if(phase==='out'){
      follow=1-ease(age/.83);
      if(age>=1.05){
        if(exitSpot){leaveAlone();return}
        setPhase('thanks');
        if(running&&city){
          const gift=()=>{
            if(preview){missionStop();return}
            LUCKY_LACES.grant();missionDone('bloom.city','Lucky Laces equipped!');
          };
          INTRO.ui.play('bloomLucky',gift,{},null,gift);
        }else if(running){
          const finishRun=()=>{
            if(preview){missionStop();return}
            completed=laps;MH.save('bloom.laps',laps);LUCKY_LACES.lapsDone();
            missionDone(runId,'Three laps together!');
            globalThis.beachStudio?.bloomGift();
          };
          INTRO.ui.play('bloomFinish',finishRun,{},null,finishRun);
        }else{
          INTRO.ui.play('bloomThanks',()=>beginTip(false),{},null,()=>beginTip(true));
        }
      }
    }
    paint();
  }
  MISSIONS.stepHooks.push(frame);
  function watchSteps(add){
    if(crossing()&&!running)add('Help Mrs. Bloom','Cross the street to the green circle',[],
      'Follow the green crosswalk',target);
  }
  return {watchSteps,test,callout,get waitingBody(){return phase==='waiting'&&shown()?body:null},
    get openingBody(){return body.visible&&body.userData.openingBloom?body:null},
    get testing(){return !!preview},get helped(){return done},active,crossing,atTrack,runGoal,stance,hold,locksInput,camera,gap,reset,testRows,available,target,get phase(){return phase}};
})();
