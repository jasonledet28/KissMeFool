  // The middle holds position. Two short green bands drive both kinds
  // of balance. Beyond them the arrows point back toward safety.
  const centerBand=22,travelBand=12,safeEdge=centerBand+travelBand;
  const meterGreen='#71d79a';
  const wheelieMeter=document.createElement('div');
  wheelieMeter.id='wheelieMeter';
  wheelieMeter.hidden=true;
  wheelieMeter.style.cssText='position:fixed;top:49%;left:clamp(64%,calc(50% + 27vh),78%);transform:translate(-50%,-50%);height:clamp(105px,30vh,176px);z-index:8;pointer-events:none';
  wheelieMeter.innerHTML=`<svg height="100%" viewBox="0 0 54 186" role="img" aria-label="Balance. Press forward to move up, back to move down. Yellow holds still. Upper green goes forward, lower green goes backward. Return from the dark ends within one second.">
    <g stroke="#211e1b" stroke-linecap="round" stroke-linejoin="round">
      <rect x="14" y="25" width="26" height="136" rx="13" fill="#211e1b" fill-opacity=".76" stroke-width="3"/>
      <rect x="16" y="${93-safeEdge}" width="22" height="${2*safeEdge}" rx="5" fill="${meterGreen}" stroke="none"/>
      <rect x="16" y="${93-centerBand}" width="22" height="${2*centerBand}" fill="#ffcf42" stroke="none"/>
      <path d="M24 46h6m-6 94h6" stroke="#fff8e5" stroke-width="3"/>
      <path data-up="" d="M14 16 27 4 40 16Z" fill="#fff8e5" stroke-width="3.5"/>
      <path data-down="" d="M14 170 27 182 40 170Z" fill="#fff8e5" stroke-width="3.5"/>
      <g data-marker="" stroke-width="3.5" fill="#fff8e5">
        <circle cx="27" cy="93" r="17" fill-opacity=".8"/>
        <path d="M22 88v2m10-2v2"/><path data-mouth="" d="M19 96q8 11 16 0" fill="none"/>
      </g>
    </g>
  </svg>`;
  document.body.appendChild(wheelieMeter);
  const wheelieMarker=wheelieMeter.querySelector('[data-marker]');
  const wheelieMouth=wheelieMarker.querySelector('[data-mouth]');
  const wheelieUp=wheelieMeter.querySelector('[data-up]');
  const wheelieDown=wheelieMeter.querySelector('[data-down]');
  function advanceBalance(b,dt,down){
    b.time+=dt;
    if(!inp.F)b.ignoreForward=false;
    const correction=(down?shoeStick.weight('B'):0)-(inp.F&&!b.ignoreForward?shoeStick.weight('F'):0);
    const difficulty=Math.min(1,b.time/12);
    const drift=.82*Math.sin(3.5*b.time)+.55*Math.cos(1.9*b.time);
    // An unstable equilibrium. Quick taps arrest a lean, steady
    // pressure carries the rider through center toward the other edge.
    b.rate+=(b.tilt*(2.8+difficulty*2)+drift*(1+difficulty)+correction*8-2.25*b.rate)*dt;
    b.tilt=clamp(b.tilt+b.rate*dt,-1,1);
    // Keep the marker recoverable even when held against a stop.
    if(Math.abs(b.tilt)>=1)b.rate=0;
    const offset=54*b.tilt,balanced=Math.abs(offset)<=safeEdge;
    // Screen Y increases down. Use the smiley's center, even when a
    // corrective tap points the other way or the stick is released.
    b.travel=balanced&&Math.abs(offset)>centerBand?-Math.sign(offset):0;
    if(balanced)b.outsideSince=null;
    else if(b.outsideSince===null)b.outsideSince=b.time;
    const expired=!balanced&&b.time-b.outsideSince>=1-1e-9;
    const gold='#ffcf42',paper='#fff8e5';
    wheelieMarker.setAttribute('transform','translate(0 '+offset+')');
    wheelieMarker.setAttribute('fill',b.travel?meterGreen:paper);
    wheelieMouth.setAttribute('d',balanced?'M19 96q8 11 16 0':'M19 102q8 -11 16 0');
    wheelieUp.setAttribute('fill',b.travel>0?meterGreen:offset>safeEdge?gold:paper);
    wheelieDown.setAttribute('fill',b.travel<0?meterGreen:offset< -safeEdge?gold:paper);
    return !expired
  }
  // Use the bike's correction curve and one-second recovery window on loose balls.
  const footing=W.ballBalance={ball:null,tilt:0}
  const support=new THREE.Vector3(),rollAxis=new THREE.Vector3()
  const canStand=()=>!INTERIOR.on&&!W.ride&&!MISSIONS.active&&!globalThis.LEND?.active()&&
    state==='play'&&!globalThis.BLOOM?.active()&&!globalThis.LEND?.dribbling()
  footing.land=previous=>{
    if(!P.jumping||P.vy>=0||!canStand())return false
    for(const o of footing.targets){
      const p=o.m.position,top=p.y+o.r+BALL_R
      if(o.m.userData.practice||!o.m.visible||previous<top||P.y>top||
         Math.hypot(P.x-p.x,P.z-p.z)>o.r+.085||Math.abs(p.y-o.r-surfaceY(p.x,p.z))>.08)continue
      if(o.settle)o.settle()
      else{o.vx=o.vz=o.vy=o.y=0;p.y=(o.bounce?surfaceY(p.x,p.z)+.01:pitchY(p.x,p.z,o.school))+o.r}
      Object.assign(footing,{ball:o,speed:0,stepAge:1,foot:1,direction:0,pending:0,lastInput:0,time:0,tilt:0,rate:.42,outsideSince:null,ignoreForward:inp.F})
      Object.assign(P,{x:p.x,z:p.z,y:p.y+o.r+BALL_R,vy:0,grounded:true,jumping:false})
      shoeWalk=0;wheelieMeter.hidden=false
      advanceBalance(footing,0,inp.B)
      globalThis.gameSound?.hit('land')
      return true
    }
    return false
  }
  const stepDuration=.28
  function shuffleBall(o,dt){
    const input=(inp.F?shoeStick.weight('F'):0)-(inp.B?shoeStick.weight('B'):0)
    // Finish each tap, even on quick release. Holding repeats with a short
    // planted pause; a reversal waits for the raised sole to land.
    const direction=Math.sign(input)
    footing.stepAge+=dt
    if(direction&&direction!==footing.lastInput)footing.pending=direction
    footing.lastInput=direction
    if(footing.stepAge>=stepDuration&&(footing.pending||direction&&footing.stepAge>=.42)){
      footing.direction=footing.pending||direction
      footing.pending=0
      footing.foot=1-footing.foot
      footing.stepAge=0
    }
    const travelDir=footing.travel
    if(!travelDir){footing.speed=0;return}
    const target=travelDir<0?-.69:.94
    footing.speed+=(target-footing.speed)*(1-Math.exp(-dt*14))
    const p=o.m.position,b=o.b
    const x=p.x-Math.sin(P.yaw)*footing.speed*dt,z=p.z-Math.cos(P.yaw)*footing.speed*dt
    const inside=b?x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1:o.canRoll(x,z)
    if(!inside||blocked(x,z,Math.max(o.r,SHOE_CLEARANCE)))footing.speed=0
    const travel=footing.speed*dt
    if(travel){
      rollAxis.set(-Math.cos(P.yaw),0,Math.sin(P.yaw))
      o.m.rotateOnWorldAxis(rollAxis,travel/o.r)
      P.x=p.x=x;P.z=p.z=z
      if(o.settle)o.settle()
      else{
        o.x=x;o.z=z
        p.y=(o.bounce?surfaceY(x,z)+.01:pitchY(x,z,o.school))+o.r
      }
      P.y=p.y+o.r+BALL_R
    }
  }
  footing.step=dt=>{
    const o=footing.ball
    if(!o)return false
    const p=o.m.position
    if(!canStand()||Math.hypot(P.x-p.x,P.z-p.z)>.5){
      clearFooting();return false
    }
    wheelieMeter.hidden=mapBox.classList.contains('big')||tasksPanel.style.display==='block'
    if(wheelieMeter.hidden)return true
    if(inp.J||!advanceBalance(footing,dt,inp.B)){
      const impulse=footing.speed+(footing.tilt<0?-1.8:1.8)
      const vx=-Math.sin(P.yaw)*impulse,vz=-Math.cos(P.yaw)*impulse
      if(o.settle)o.settle(vx,vz)
      else{o.vx=vx;o.vz=vz}
      clearFooting()
      P.vy=inp.J?JUMP_V:0;P.jumping=inp.J;P.grounded=false
      if(inp.J)globalThis.gameSound?.hit('jump')
      inp.J=false
    }else{
      P.yaw+=((inp.L?shoeStick.weight('L'):0)-(inp.R?shoeStick.weight('R'):0))*2.2*dt
      shuffleBall(o,dt)
    }
    return true
  }
  // Flat ink shadows follow the rolling surface, independent of the panel rotation.
  const solePatch=new THREE.RingGeometry(0,1,32,5)
  const uv=solePatch.attributes.position
  for(let i=0;i<uv.count;i++){
    const x=uv.getX(i)*.46,z=uv.getY(i)*.225
    uv.setXYZ(i,x,Math.sqrt(1-x*x-z*z),z)
  }
  function contactInk(geo,opacity){
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x30241c,
      transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}))
    m.visible=false;m.userData.seeFlat=true;m.renderOrder=-2;scene.add(m)
    return m
  }
  const patches=SHOES.map(()=>contactInk(solePatch,.32))
  const floorInk=contactInk(new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),.22)
  function clearFooting(){
    footing.ball=null;wheelieMeter.hidden=true
    floorInk.visible=false
    for(const m of patches)m.visible=false
  }
  footing.pose=()=>{
    const o=footing.ball,c=o.m.position
    const yaw=Math.atan2(cam.position.x-c.x,cam.position.z-c.z)
    const cos=Math.cos(yaw),sin=Math.sin(yaw)
    const {stepAge,foot,direction}=footing
    const arc=stepAge<stepDuration?Math.sin(Math.PI*stepAge/stepDuration)**2:0
    // The meter drifts independently. Only a correction moves a shoe.
    // Ground gait can swap the near shoe as the camera crosses the heading.
    // On the ball the first shoe is always in front.
    let size=0
    for(const s of SHOES)size=Math.max(size,s.card.scale.z/(s.o.scale||1))
    floorInk.visible=!o.settle
    floorInk.position.set(c.x,c.y-o.r+.009,c.z)
    floorInk.scale.setScalar(o.r*.82)
    for(let j=0;j<SHOES.length;j++){
      const g=SHOES[j].card,m=g.userData.card,meta=SHOE_META[m.userData.n]
      const sign=j?-1:1,step=j===foot?arc:0
      const lift=.027*step
      // Stagger in depth. Both soles meet the upper hemisphere, with the
      // planted foot taking the load as the opposite foot comes forward.
      const angle=sign*.215
      const plantedPitch=j?-.065:.245,pitch=plantedPitch-.14*direction*step
      const radius=o.r+.003,side=radius*Math.sin(angle)
      const height=radius*Math.cos(angle),depth=height*Math.sin(pitch)
      const patch=patches[j]
      patch.visible=true
      patch.position.copy(c);patch.scale.setScalar(o.r+.0015)
      patch.rotation.set(pitch,yaw,-angle,'YXZ')
      patch.material.opacity=.34-.23*step
      g.rotation.y=yaw
      const scale=size*(SHOES[j].o.scale||1)*(j?PS.farScale:1)
      g.scale.set(Math.sign(g.scale.x)*scale,scale,scale)
      g.userData.pv.rotation.z=-angle*Math.sign(g.scale.x)
      m.updateWorldMatrix(true,false)
      m.localToWorld(support.set(.5,1-Math.max(meta.heel[1],meta.front[1])/meta.h,0))
      g.position.x+=c.x+side*cos+depth*sin-support.x
      g.position.z+=c.z-side*sin+depth*cos-support.z
      g.position.y+=c.y+height*Math.cos(plantedPitch)+lift-support.y
    }
  }
  function bikeBalance(s){
    const b={active:false,time:0,outsideSince:null,tilt:0,angle:0,rate:0,held:0,axle:new THREE.Vector3()};
    // A quick press and release can both land between game frames.
    b.press=()=>{if(!b.active&&!b.held&&!b.angle&&P.grounded&&s.speed>=0&&!mapBox.classList.contains('big')&&!globalThis.rideShopOpen)b.held=.001};
    b.stop=()=>{
      b.active=false;b.outsideSince=null;b.held=0;wheelieMeter.hidden=true;
    };
    b.step=(dt,dir,sliding)=>{
      const down=inp.B;
      if(!P.grounded||sliding||s.charge||inp.J||jumpSources.size||Math.abs(s.slide)>.1){
        b.stop();
      }else if(!b.active){
        if(down&&!b.last)b.press();
        if(b.held){
          if(down){
            b.held+=dt;
            if(b.held<=.21)dir=0;else b.held=0;
          }else{
            b.held=0;b.active=true;b.time=0;b.tilt=.06;b.rate=.42;
            b.ignoreForward=inp.F;
          }
        }
      }
      b.last=down;
      if(b.active){
        if(!advanceBalance(b,dt,down))b.stop();
        else dir=b.travel>0?.5:b.travel<0?-.72:0;
      }
      const target=b.active?(.65+.33*b.tilt)*THREE.MathUtils.smoothstep(b.time,0,.22):0;
      b.angle+=clamp(target-b.angle,-dt*4.3,dt*5);
      return dir;
    };
    return b;
  }
  addEventListener('keydown',e=>{
    if(!e.repeat&&inp.B&&keymap[e.key.toLowerCase()]==='B')W.ride?.motion?.balance?.press();
  });
  document.getElementById('shoeStick')?.addEventListener('pointerdown',()=>{
    if(inp.B)W.ride?.motion?.balance?.press();
  });
  const stopBalance=()=>W.ride?.motion?.balance?.stop();
  document.getElementById('shoeStick')?.addEventListener('pointercancel',stopBalance);
  addEventListener('blur',stopBalance);
