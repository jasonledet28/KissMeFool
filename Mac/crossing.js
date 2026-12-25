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
    return SHOES.map(s=>{
      const m=s.card.userData.card;
      m.updateWorldMatrix(true,false);
      const jumping=m.userData.n===(PS.jumpFrame||'jump');
      m.localToWorld(jumping?ankle.set(JUMP_COLLAR.u,JUMP_COLLAR.v,0):ankle.set(.38,.62,0));
      ankle.sub(cam.position);
      const ratio=depth/Math.max(.1,-ankle.x*nx-ankle.z*nz);
      ankle.multiplyScalar(ratio).add(cam.position).sub(body.position);
      return [(ankle.x*nz-ankle.z*nx)/unit,-ankle.y/unit];
    }).sort((a,b)=>a[0]-b[0]);
  }
  function beginInk(depth){
    const h=window.labRig.inkResolution(body.userData,384*unit*body.scale.y,depth,256,1536);
    if(canvas.height!==h){
      texture.dispose();
      canvas.width=h*.75;canvas.height=h;
    }
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,h);
    ctx.setTransform(h/384,0,0,h/384,h*.375,h*.875);
  }
  return {body,shade,ctx,texture,ankles,beginInk,bodyScale};
}
// A neighbour on the park side of Prospect Park West.
const BLOOM=(()=>{
  const band=walkBands.find(b=>!b.alongX&&b.road===AVE[2]&&Math.abs(b.center-(zOf('1st')-SW_OFF_S))<.2);
  if(!band)return null;
  const z=band.center,east=band.road+SW_OFF_A,west=band.road-SW_OFF_A,gate=PARK_X0+1.25;
  const start=east+1.26,stop=west+.08,curb=band.road+band.half;
  let phase='waiting',age=0,clock=0,shot=0,follow=0,mark=null,goal='',done=MH.load('bloom.crossed',false);
  let fromX,fromZ,fromYaw,departZ=z,preview=null,paintTime=-1;
  const tr=globalThis.parkTrack,lineX=tr.cx+tr.ax,lineZ=tr.cz,meetX=lineX+1.27;
  const runId='bloom.run',laps=3;
  let trackExit=false,running=false,progress=0,completed=MH.load('bloom.laps',0);
  const waitingAtTrack=()=>done&&completed<laps&&P2.coinsOn&&INTRO.stage==='done'&&
    ['roam','hire','hired'].includes(P2.stage);
  const atTrack=()=>waitingAtTrack()&&(!MISSIONS.active||running);
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  const active=()=>phase!=='waiting'&&phase!=='waving'&&phase!=='depart';
  const available=()=>!done&&(INTRO.stage==='gum'||
    (INTRO.stage==='done'&&P2.coinsOn&&['roam','hire','hired'].includes(P2.stage)));
  const crossing=()=>phase==='walk';
  const outsideBloom=()=>(available()||waitingAtTrack())&&!INTERIOR.on&&!INTERIOR.busy;
  const shown=()=>outsideBloom()&&!MISSIONS.active&&!WARDROBE.ride&&!WARDROBE.sheet;
  // Two approaches to the same curb. Neither requires following the coins.
  function coinRoute(){
    const points=[];
    function leg(ax,az,bx,bz){
      const n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/3));
      for(let i=1;i<=n;i++)points.push([mix(ax,bx,i/n),mix(az,bz,i/n)]);
    }
    if(INTRO.stage==='gum'){
      // Turn south at the far end of the Montgomery crosswalk, clear of the road.
      const corner=zOf('Montgomery')+SW_OFF_S;
      points.push([east,corner]);
      leg(east,corner,east,z-2);
      return points;
    }
    const {x,z:homeZ}=TH_EXIT();
    leg(x,homeZ,gate,z);
    leg(gate,z,east+2,z);
    return points;
  }
  function target(){
    if(running||atTrack())return [meetX,lineZ,'Mrs. Bloom'];
    if(crossing())return [stop,z,'Other side'];
    return [east,z,'Mrs. Bloom'];
  }
  // The steady painted rim is the arrival boundary. Pulse the fill, so the
  // target never shrinks away from a player approaching the edge.
  const arrivalRadius=.8;
  const green=new THREE.Color('#33db77'),mint=new THREE.Color('#aeffbb');
  const glow=green.clone();
  function crossingArrow(){
    const m=MH.card((g,w,h)=>{
      g.scale(w/100,h/120);
      g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=w*.07;
      g.beginPath();g.moveTo(27,16);g.lineTo(73,15);g.lineTo(73,58);
      g.lineTo(88,57);g.lineTo(50,105);g.lineTo(12,58);g.lineTo(27,58);
      g.closePath();g.fill();g.fill();
    },.61,.74,stop,z,{lift:.16,bob:true,px:256});
    m.material.alphaTest=.015;m.material.depthWrite=false;m.material.depthTest=true;
    m.material.color.copy(green);
    return m;
  }
  const tint=crossingTints.get(CROSSWALKS[walkBands.indexOf(band)]);
  let landing=null;
  function landingCircle(){
    const size=arrivalRadius*2.2;
    const m=MH.decal((g,w)=>{
      const r=w/2.2;
      g.beginPath();g.arc(w/2,w/2,r,0,Math.PI*2);
      g.fillStyle='#ffffff87';g.fill();
      g.shadowColor='#fff';g.shadowBlur=r*.045;
      g.lineWidth=r*.105;g.strokeStyle='#fff';g.stroke();
    },size,size,stop,z,0,{lift:.018});
    // The pavement slopes toward the park. Fit the plane to both grades.
    const v=m.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
      v.setY(i,H(stop+v.getX(i),z+v.getZ(i))-H(stop,z));
    }
    v.needsUpdate=true;
    return m;
  }
  function point(dest){
    const key=dest?.[2]||'';
    if(key===goal)return;
    if(mark)MH.remove(mark);
    if(landing)landing.visible=false;
    if(goal==='Other side')tint?.(new THREE.Color(0xffffff));
    if(key==='Other side'){
      if(!landing)landing=landingCircle();
      landing.visible=true;
      landing.material.color.copy(green);tint?.(green);
    }
    goal=key;
    mark=key==='Other side'?crossingArrow():dest?MH.marker(dest[0],dest[1],key==='Mrs. Bloom'?.9:0):null;
  }
  // Centre each high-top's collar under a hip as she lands. The player
  // keeps the same painted frames, foot roll, lift and stride.
  function stance(){
    if(crossing())return 1;
    if(phase==='hop')return ease((age-.42)/.34);
    if(phase==='out')return 1-ease((age-.22)/.34);
    return 0;
  }
  function setPhase(next){phase=next;age=0;paintTime=-1}
  function brake(){inp.F=inp.B=inp.L=inp.R=inp.J=false;lookYaw=lookPitch=tiltKey=0;shoeView.returning=false}
  function place(x,zz){
    P.x=x;P.z=zz;P.y=surfaceY(x,zz)+BALL_R;P.vy=0;P.grounded=true;P.jumping=false;
  }
  // Declining a request must not run the dialogue's acceptance callback.
  let originalView;
  function ask(id){
    INTRO.ui.play(id,()=>setPhase('hop'),{},null,()=>{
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
    originalView={yaw:lookYaw,pitch:lookPitch};
    point(null);brake();P2.running=true;
    fromX=P.x;fromZ=P.z;fromYaw=P.yaw;
    setPhase('ask');
    ask('bloomAsk');
  }
  function runGoal(panel){
    if(!done)return;
    const row=document.createElement('div');row.className='row';
    const title=document.createElement('span'),small=document.createElement('small');
    title.textContent='A run with Mrs. Bloom';
    small.textContent=completed+' / '+laps+' laps · '+(completed===laps?'Finished together!':'Meet her at START on the park track.');
    title.appendChild(small);row.appendChild(title);
    if(completed<laps){
      const button=document.createElement('button');button.className='go';
      button.textContent=running?'Stop run':'Meet at track';
      button.onclick=()=>{
        tasksPanel.style.display='none';
        if(running){missionStop();return}
        if(!atTrack()||INTERIOR.on||INTERIOR.busy||P2.running||active()||talk!==null||state!=='play'){
          MH.toast('Return to free play outside to meet Mrs. Bloom.');return
        }
        if(WARDROBE.ride)RIDE_API.dismount();
        if(WARDROBE.sheet)WARDROBE_SHEET.off(true);
        brake();place(meetX,lineZ+1.8);P.yaw=0;
      };
      row.appendChild(button);
    }
    panel.appendChild(row);
  }
  // Listed under Goals only. Use the regular mission HUD and its stop control.
  missionRegister({id:runId,title:'A run with Mrs. Bloom',objective:'Meet at START',
    start(){
      originalView={yaw:lookYaw,pitch:lookPitch};
      running=true;progress=0;lastAngle=0;excursion=null;
      point(null);brake();P2.running=true;
      fromX=P.x;fromZ=P.z;fromYaw=P.yaw;setPhase('ask');
      missionHud(null);
      ask('bloomRun');
    },
    stop(){
      if(!running)return;
      running=false;endRunControls();P2.running=false;brake();point(null);
      if(preview){restoreTest();return}
      if(exitSpot)return;
      if(completed===laps){trackExit=true;setPhase('waving');return}
      INTRO.ui.hush();shot=follow=0;setPhase('waiting');
      place(lineX,lineZ+2.6);P.yaw=0;
    }
  });
  // Measure distance to the same polyline as the painted track. A single
  // normalized ellipse radius would make the ends more forgiving than the sides.
  const path=Array.from({length:tr.N},(_,i)=>{
    const a=i*TAU/tr.N;
    return {x:tr.cx+tr.ax*Math.cos(a),z:lineZ-tr.az*Math.sin(a)};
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
    return lap+(Math.abs(progress)<.25?'Run and steer around the oval':Math.min(100,Math.floor(Math.abs(progress)*100/TAU))+'%');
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
    curbTime=0;exitSpot=null;endRunControls();
    if(running)missionStop();
    if(clear){completed=0;MH.save('bloom.laps',0);MH.save('done.'+runId,false);MISSIONS.byId[runId].state='idle'}
    if(active()){INTRO.ui.hush();P2.running=false;brake()}
    if(preview)restoreTest();
    point(null);shot=follow=0;trackExit=false;setPhase('waiting');
    body.visible=false;
    if(clear){done=false;MH.save('bloom.crossed',false)}
  }
  function finish(){
    if(phase!=='thanks')return;
    if(preview){restoreTest();return}
    P2.running=false;
    setPhase('waving');brake();
    if(atTrack())MH.toast('New goal · Run 3 laps with Mrs. Bloom. See Tasks.');

  }
  // A test borrows the live scene but never advances the player's story.
  function restoreTest(){
    const saved=preview;
    if(!saved)return;
    preview=null;
    done=saved.done;completed=saved.completed;
    MISSIONS.byId[runId].state=saved.state;
    INTRO.ui.hush();P2.running=false;brake();point(null);
    shot=follow=progress=0;trackExit=false;setPhase('waiting');
    body.visible=false;
    place(saved.x,saved.z);P.yaw=saved.yaw;
    if(saved.intro)INTRO.onBegin();
  }
  function test(track){
    if(INTERIOR.busy||P2.running||MISSIONS.active||P2.deliveryOn()||P2.stage==='test'||
       active()||talk!==null||state!=='play'||WARDROBE.ride||WARDROBE.sheet){
      MH.toast('Finish your current activity and return to the shoes first.');return
    }
    reset();
    preview={track,done,completed,state:MISSIONS.byId[runId].state,
      x:P.x,z:P.z,yaw:P.yaw,intro:INTRO.stage!=='done'};
    if(preview.intro)INTRO.pauseForTest();
    if(INTERIOR.on){preview.inside=true;leaveRoom()}
    done=track;completed=0;
    brake();setPhase('preview');
  }
  function testRows(panel){
    const title=document.createElement('h3');
    title.textContent='Mrs. Bloom · Tests';panel.appendChild(title);
    for(const track of [false,true]){
      const current=preview?preview.track===track:active()&&running===track;
      const row=document.createElement('div'),label=document.createElement('span');
      row.className='row bloomTest';
      label.textContent=track?'Run the track · 3 laps':'Walk across the street';
      row.appendChild(label);
      for(const end of [false,true]){
        const btn=document.createElement('button');
        btn.className=end?'go end':'go';btn.textContent=end?'End':'Start';
        btn.setAttribute('aria-label',btn.textContent+' '+label.textContent);
        btn.disabled=end?!current:active()||!!MISSIONS.active||P2.running;
        btn.onclick=()=>{
          panel.style.display='none';
          if(end)reset();else test(track);
        };
        row.appendChild(btn);
      }
      panel.appendChild(row);
    }
    return active();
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
  const cue={key:'bloom.invite',obj:body,off:1.38,onSelect(){
    if(!callout())return;
    if(atTrack())missionStart(runId);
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
  let curbTime=0,stepSide=0;
  function curbPose(){
    const t=curbTime%9.6;
    const ramp=(a,b)=>ease((t-a)/(b-a));
    const glance=delay=>ramp(.34+delay,.66+delay)-2*ramp(1.14+delay,1.64+delay)
      +ramp(2.12+delay,2.5+delay)+.75*(ramp(3.03+delay,3.25+delay)-ramp(3.77+delay,4.3+delay));
    const out=ramp(2.45,2.95),back=ramp(3.65,4.15);
    const step=out-back,weight=ramp(2.54,3.08)-ramp(3.39,4.06);
    const lift=Math.sin(Math.PI*out)+Math.sin(Math.PI*back);
    const worry=ramp(2.86,3.19)-ramp(4.06,4.63);
    const settle=phase==='ask'?1-ease(age/.32):1;
    // Finish the step if the player taps while a foot is out.
    const pickup=step*Math.sin(Math.PI*settle);
    return {step:step*settle,weight:weight*settle,lift:Math.min(1,lift*settle+pickup),
      gaze:glance(0)*settle,head:glance(.1)*settle,worry:worry*settle,
      swing:(Math.sin(Math.PI*weight)*.18*(t<3.3?1:-1)+.12*worry)*settle};
  }
  function paint(){
    const on=phase==='hop',off=phase==='out',walking=crossing();
    const t=clamp((age-.22)/.57,0,1),arc=4*t*(1-t);
    const join=walking?1:on?ease(t):off?1-ease(t):0;
    const leaving=phase==='depart',far=off||phase==='thanks'||phase==='waving'||leaving;
    const track=running||phase==='waiting'&&waitingAtTrack()||trackExit;
    const checking=!track&&!preview&&(phase==='waiting'||phase==='ask'&&age<.32);
    const curbAct=checking?curbPose():null;
    const advance=curbAct ? curbAct.weight*.16 : 0;
    const baseX=exitSpot?exitSpot.x:track?meetX:far?west-1.05+Math.min(.95,leaving?age*.65:0):east-advance,baseZ=exitSpot?exitSpot.z:leaving?departZ:track?lineZ:z+(far?-.42:0);
    let x=mix(baseX,P.x,join),zz=mix(baseZ,P.z,join);
    // Keep the painted sole stroke and both toes above the sloping pavement.
    // Blend the clearance away as the ankles attach to the player’s shoes.
    const ground=surfaceY(baseX,baseZ)+.021;
    const jump=on||off?arc:0;
    const height=mix(ground,P.y+.105,join)+jump*.53;
    const dx=cam.position.x-x,dz=cam.position.z-zz,d=Math.max(.01,Math.hypot(dx,dz)),nx=dx/d,nz=dz/d;
    // Compensate for the depth offset so both the soles and head stay in scale.
    const depth=d+.5*join,scale=depth/d;
    body.position.set(x-nx*.5*join,cam.position.y+(height-cam.position.y)*scale,zz-nz*.5*join);
    body.rotation.y=Math.atan2(nx,nz);body.scale.setScalar(scale);
    // Shorten the silhouette through the half turn in midair.
    if(on||off)body.scale.x*=1-.35*Math.exp(-Math.pow((t-(on?.67:.26))/.125,2));
    body.visible=residentInRange(body,d);
    Object.assign(shade,{x,z:zz,join,jump});
    if(!body.visible||(!walking&&!on&&!off&&clock-paintTime<1/15))return;
    paintTime=clock;
    const feet=join>.96?ankles(nx,nz,depth).map(([a,b])=>[a/scale,b/scale]):null;
    const talk=phase==='ask'||phase==='thanks';
    const bend=on||off?Math.sin(Math.PI*clamp(age/.22,0,1))+.85*Math.sin(Math.PI*clamp((age-.79)/.21,0,1)):0;
    const wave=phase==='waving'?ease(age/.25):phase==='waiting'&&track?ease((Math.sin(clock*2)+.2)*1.4):0;
    beginInk(depth);
    if(curbAct){
      // Counter the body's travel at the planted foot. Foreshorten the stride
      // from the front, with a little vertical separation in the depth view.
      // Keep the lifting foot consistent when the camera crosses head-on.
      if(!stepSide||!curbAct.step)stepSide=nz>0?-1:1;
      curbAct.side=stepSide;
      curbAct.across=nz*stepSide>0?0:nz;
      curbAct.depth=nx*clamp((cam.position.y-ground)/d,-.42,.42);
    }
    drawBloom(ctx,{time:clock,curbAct,back:leaving||walking||on&&t>.67||off&&t<.26,feet,hop:jump,bend,
      walk:walking?shoeWalk*Math.sin(shoePh*TAU):leaving&&age<12?Math.sin(age*8):0,talk,wave,turn:talk?Math.sin(clock*1.8)*.5:0});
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
    const far=phase==='thanks'||phase==='out'||phase==='waving';
    const track=running||trackExit;
    const cx=track?lineX+.59:far?west-.46:east+.61,cz=track?lineZ:z;
    const y=surfaceY(cx,cz),angle=track?.28:.41;
    const back=Math.max(2.74,1.46/Math.max(.4,cam.aspect));
    eye.set(cx+back*Math.sin(angle),y+1.13,cz+back*Math.cos(angle));
    const headroom=(phase==='hop'||phase==='out')?.26*Math.sin(Math.PI*clamp(age/1.05,0,1)):0;
    aim.set(cx,y+.89+headroom,cz);
    old.copy(cam.position);q.copy(cam.quaternion);
    cam.position.copy(eye);cam.lookAt(aim);
    cam.position.lerp(old,1-weight);cam.quaternion.slerp(q,1-weight);
  }
  function frame(dt){
    clock+=dt;age+=dt;
    if(landing?.visible){
      // Brightest as the shared arrow reaches the bottom of its bob.
      const pulse=.5-.5*Math.sin(_mT*3);
      glow.copy(green).lerp(mint,pulse);
      mark.material.color.copy(glow);
      landing.material.color.copy(glow);
      landing.material.opacity=.76+.24*pulse;
      tint?.(glow);
    }
    if(phase==='preview'){
      if(INTERIOR.on||INTERIOR.busy)return;
      // Return to the outdoor exit if we started from inside a building.
      if(preview.inside)Object.assign(preview,{x:P.x,z:P.z,yaw:P.yaw});
      setPhase('waiting');
      if(preview.track){place(lineX,lineZ);P.yaw=0;missionStart(runId)}
      else{place(start,z);P.yaw=Math.PI/2;invite()}
      return;
    }
    if(phase==='waving'){
      shot=1-ease((age-.5)/.75);
      if(age>1.25){shot=0;departZ=trackExit?lineZ:z-.42;setPhase('depart')}
      paint();return;
    }
    if(phase==='depart'&&exitSpot){
      if(INTERIOR.on||(age>9&&!streetInView(exitSpot.x,exitSpot.z))){reset();return}
      walkAway(exitSpot,dt);
      paint();return;
    }
    if(phase==='depart'){
      const x=trackExit?meetX:west;
      if(INTERIOR.on||(Math.hypot(P.x-x,P.z-departZ)>33&&!streetInView(x,departZ)))reset();
      else{
        if(age<12&&!blocked(x,departZ-dt,.23))departZ-=dt;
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
      if(!atTrack()){
        if(MH.near(east,z,12))curbTime+=dt;
        else curbTime=0;
      }
      point(atTrack()&&!callout()&&MH.near(meetX,lineZ,28)?target():null);
    }else if(phase==='ask'){
      shot=ease(age/.5);
      const u=ease(age/.48);
      place(mix(fromX,running?lineX:start,u),mix(fromZ,running?lineZ:z,u));P.yaw=mix(fromYaw,running?0:Math.PI/2,u);
    }else if(phase==='hop'){
      shot=1;place(running?lineX:start,running?lineZ:z);P.yaw=running?0:Math.PI/2;
      follow=ease((age-.48)/.85);
      if(age>=1.34){
        setPhase('walk');
        if(running){
          safe={x:lineX,z:lineZ,yaw:0};
          missionHud('A run with Mrs. Bloom',lapText());runHUD.show(true);
        }
        else{point(target());MH.toast('Stand in the green circle across the street.')}
      }
    }else if(phase==='walk'){
      if(running)updateRun(dt);
      else if(P.grounded&&MH.near(stop,z,arrivalRadius)){
        endRunControls();place(stop,z);brake();setPhase('out');point(null);
      }else{
        const pathX=clamp(P.x,stop,start);
        const away=Math.hypot(P.x-pathX,P.z-z)>band.width+.65;
        if(away){
          if(!excursion)runHUD.show(true);
          safe={x:clamp(pathX-.75,stop,start),z};
          warn(dt,safe);
        }else if(excursion)endRunControls();
      }
      if(crossing()&&(running||excursion)){
        if(running)MH.hud(lapText());
        cam.updateMatrixWorld();
        runHUD.draw(running?completed:-1,progress,excursion,safe,clock);
      }
    }else if(phase==='out'){
      follow=1-ease(age/.83);
      if(age>=1.05){
        if(exitSpot){leaveAlone();return}
        setPhase('thanks');
        if(running){
          const finishRun=()=>{
            if(preview){missionStop();return}
            completed=laps;MH.save('bloom.laps',laps);
            missionDone(runId,'Three laps together!');
            globalThis.beachStudio?.bloomGift();
          };
          INTRO.ui.play('bloomFinish',finishRun,{},null,finishRun);
        }else{
          const reward=()=>{
            if(!preview&&!done){
              P2.addCoins(5);MH.toast('Mrs. Bloom tucked $5 into your laces.');
            }
            if(!preview){done=true;MH.save('bloom.crossed',true)}
          };
          INTRO.ui.play('bloomThanks',()=>{
            reward();
            if(INTRO.stage==='gum')finish();
            else INTRO.ui.play('bloomInvite',finish,{},null,finish);
          },{},null,()=>{reward();finish()});
        }
      }
    }
    paint();
  }
  MISSIONS.stepHooks.push(frame);
  return {callout,coinRoute,get testing(){return !!preview},get helped(){return done},active,crossing,atTrack,runGoal,stance,hold,locksInput,camera,gap,reset,testRows,available,target,get phase(){return phase}};
})();
