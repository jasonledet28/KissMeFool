// Play on the actual cabinet displays. Leave the avatar where the player walked up.
globalThis.arcadePlay=(()=>{
  const ui=document.createElement('div');
  ui.className='tableView';ui.id='arcadePlay';ui.hidden=true;
  ui.innerHTML='<div class="turn" role="status" style="clip-path:inset(50%)"></div><button class="leave" aria-label="Leave machine">'+document.getElementById('mapClose').innerHTML+'</button>';
  document.body.appendChild(ui);
  const label=ui.querySelector('.turn'),view=new THREE.PerspectiveCamera();
  const leave=ui.querySelector('.leave');
  const touchDeck=()=>globalThis.navigator?.maxTouchPoints>0||globalThis.matchMedia?.('(any-pointer: coarse)').matches;
  let machine,game,start,blend,leaving,showShoes,touch,stickTouch,pressed,pressTime;
  const heldArrows=new Set();
  const projectedControl=new THREE.Vector3();
  function clawGame(rig){
    const {carriage,cable,hook,toys,jaws,guide,sign}=rig;
    const key='arcade.claw.fewest',count=toys.length;
    let manual=false,steer=0,drop=0,x=0,origin=0,time=0,held=null,won=0,tries=0,best=MH.load(key,0),aim=null;
    function message(text){
      label.textContent=text;
      sign(text,won,tries,best);
    }
    function reset(){
      for(const {plush,x,y,z} of toys){
        plush.visible=true;plush.rotation.z=0;plush.position.set(x,y,z);
      }
      guide.visible=false;
      jaws.forEach(j=>j.rotation.z=0);
      sign(null);
    }
    function start(){
      reset();manual=false;steer=time=drop=x=won=tries=0;aim=held=null;
      message(touch?'Press to drop':'Tap to drop');
    }
    start();
    function tap(){
      if(drop)return;
      if(won===count){start();return}
      // Commit to the target shown on the last rendered frame. A second tap
      // cannot cancel a weak attempt or make the crane skip the return trip.
      origin=x;held=aim;tries++;drop=.001;guide.visible=false;
      message(held?'Hold on!':'So close!');
    }
    function frame(dt){
      let y=1.81,grip=0;
      const ease=(a,b)=>THREE.MathUtils.smoothstep(drop,a,b);
      if(!drop){
        if(won!==count){
          if(manual)x=clamp(x+dt*.64*steer,-.51,.51);
          else{x=.51*Math.sin((time+=dt)*1.9)}
        }
        aim=toys.find(t=>t.plush.visible&&Math.abs(t.x-x)<=.09);
        guide.visible=won<count;
        guide.position.x=x;
        guide.material.color.set(aim?0x85ffbf:0xffdb76);
        guide.scale.x=aim?1.24:1;
      }else{
        drop+=dt;
        const center=held?held.x:origin;
        x=THREE.MathUtils.lerp(origin,center,ease(.16,.41));
        y-=.51*(ease(0,.41)-ease(.54,.96));
        grip=ease(.34,.49)-ease(held?1.49:.66,held?1.62:.92);
        if(held&&drop>.41){
          const {plush}=held;
          x=THREE.MathUtils.lerp(center,-.5,ease(.96,1.54));
          // Hoist vertically, carry, then move toward the delivery hatch.
          const fall=ease(1.58,1.96);
          plush.position.set(x,y-.222-1.04*fall,.018+.48*ease(1.3,1.7));
          plush.rotation.z=.14*Math.sin(11*(drop-.41))*grip;
          if(drop>=1.96){
            plush.visible=false;won++;held=aim=null;
            drop=0;time=-Math.asin(.5/.51)/1.9;if(manual)x=-.5;
            if(won===count&&(!best||tries<best)){best=tries;MH.save(key,best)}
            message(won===count?(tries===count?'Perfect! Replay':'All four! Replay'):'Got one! '+won+'/'+count);
          }
        }else if(!held&&drop>=.96){message('Try again');drop=0}
      }
      jaws.forEach((jaw,i)=>jaw.rotation.z=(i?-.24:.24)*grip);
      carriage.position.x=x;hook.position.set(x,y,0);hook.rotation.z=drop||won===count?0:.04*Math.cos(time*1.9);
      cable.position.set(x,y,0);cable.scale.y=1.96-y;
    }
    return {frame,tap,reset,direction(dir){
      steer=dir==='left'?-1:dir==='right'?1:0;
      if(steer)manual=true;
    }};
  }
  // Dim the neighboring displays during a round. A second pinball machine
  // sits immediately alongside the active rail and otherwise reads as input.
  function focusCabinet(active){
    for(const m of INTERIOR.room.machines){
      const {screen,controls}=m.userData;
      const light=active&&m!==machine ? .18 : 1;
      for(const mesh of [screen?.mesh,controls.stick,...controls.buttons]){
        if(mesh)mesh.material.color.setScalar(light);
      }
    }
  }
  function startGame(m){
    if(machine)return;
    machine=m;touch=!!touchDeck();start=cam.clone();blend=0;leaving=false;
    showShoes=shoeRoot.visible;
    shoeStick.release();shoeStick.digital.clear();jumpSources.clear();
    inp.L=inp.R=inp.F=inp.B=inp.J=false;tiltKey=0;
    bubbleEl.style.display='none';talkNear=null;
    const {screen,claw}=m.userData;
    (screen||claw).playing=true;focusCabinet(true);
    label.hidden=!!screen;
    if(screen){
      const create=screen.kind==='pinball'?globalThis.pinballGame:globalThis.cabinetGame;
      game=create(screen.index,screen.map.image);
    }else game=clawGame(claw);
    ui.hidden=false;document.body.classList.add('atTable');
  }
  function frame(dt){
    const {screen,claw}=machine.userData;
    blend=clamp(blend+dt*(leaving?-3:2.5),0,1);
    const f=blend*blend*(3-2*blend);
    // Align each game to its own glass, even on cabinets facing a side wall.
    // The top of a pinball playfield points away from the player, nearly horizontal.
    const pin=screen?.kind==='pinball',fov=pin?52:44;
    if(screen){
      const glass=screen.mesh,{height,width}=glass.geometry.parameters;
      // Lower the phone aim just enough to see the whole control deck.
      const deck=touch&&!pin;
      const distance=deck?Math.max(1.335,1.55/cam.aspect):(pin?Math.max(height,width/cam.aspect):height)*(pin?1.10:Math.max(1.22,1.89/cam.aspect))/(2*Math.tan(fov*Math.PI/360));
      const center=glass.localToWorld(new THREE.Vector3(0,deck?-.135:0,0));
      view.position.copy(glass.localToWorld(new THREE.Vector3(0,pin?0:(deck?.185:.11)*distance,distance)));
      view.up.set(0,1,0).transformDirection(glass.matrixWorld);
      view.lookAt(center);
    }else{
      const point=(y,z)=>machine.localToWorld(new THREE.Vector3(0,y,z));
      view.up.set(0,1,0);
      view.position.copy(point(1.62,.22+3.13*Math.max(1,1.58/cam.aspect)));
      view.lookAt(point(1.49,.22));
    }
    cam.position.lerpVectors(start.position,view.position,f);
    cam.quaternion.copy(start.quaternion).slerp(view.quaternion,f);
    cam.fov=start.fov+(fov-start.fov)*f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    shoeRoot.visible=showShoes&&f<.25;
    if(pressed&&(pressTime-=dt)<=0)releaseButton();
    if(blend===1&&!leaving)game.frame(dt);
    if(screen)screen.map.needsUpdate=true;
    INTERIOR.room?.cutaway?.();
    if(leaving&&blend===0){
      game.reset?.();(screen||claw).playing=false;
      shoeRoot.visible=showShoes;ui.hidden=true;document.body.classList.remove('atTable');
      machine=game=null;
    }
  }
  function leaveMachine(){
    if(!machine||leaving)return;
    releaseStick();releaseButton();focusCabinet(false);leaving=true;
    game.saveBest?.();
  }
  leave.onclick=leaveMachine;
  const ready=()=>machine&&blend===1&&!leaving;
  function releaseButton(){
    if(pressed)pressed.position.y=pressed.userData.rest;
    pressed=null;
  }
  function press(button){
    releaseButton();
    pressed=button;pressTime=.115;
    button.position.y-=.022;
    game.tap();
  }
  function releaseStick(){
    const stick=machine?.userData.controls.stick;
    if(stick)stick.rotation.set(0,0,0);
    if(machine?.userData.claw)game.direction(null);
    heldArrows.clear();
    game?.steer?.(0,0);
    stickTouch=null;
  }
  function steer(e){
    if(!stickTouch||e.pointerId!==stickTouch.id||!ready())return;
    const {x,y,r}=stickTouch,dx=e.clientX-x,dy=e.clientY-y;
    const mag=Math.hypot(dx,dy),gain=.49/Math.max(r,mag);
    machine.userData.controls.stick.rotation.set(dy*gain,0,-dx*gain);
    if(game.steer){
      // Eight sectors with a neutral center. Mac keeps four-way turns.
      const sector=mag<r*.35?null:Math.round(Math.atan2(-dy,dx)*4/Math.PI);
      if(stickTouch.dir===sector)return;
      stickTouch.dir=sector;
      if(sector===null)game.steer(0,0);
      else game.steer(Math.round(Math.cos(sector*Math.PI/4)),Math.round(Math.sin(sector*Math.PI/4)));
      return;
    }
    const dir=mag<r*.35?null:Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    if(stickTouch.dir===dir)return;
    stickTouch.dir=dir;
    if(dir||machine.userData.claw)game.direction(dir);
  }
  // Project the moving machine's own hardware in CSS pixels. A finger
  // can steer continuously while another operates an action button.
  ui.addEventListener('pointerdown',e=>{
    e.stopPropagation();
    if(!ready()||e.target.closest('button'))return;
    if(!touch){game.tap();return}
    e.preventDefault();
    const {stick,buttons}=machine.userData.controls;
    const rect=ui.getBoundingClientRect();
    function point(mesh,dy){
      const p=mesh.localToWorld(projectedControl.set(0,dy,0)).project(cam);
      return {x:rect.left+rect.width*(1+p.x)/2,y:rect.top+rect.height*(1-p.y)/2};
    }
    const hit=p=>Math.hypot(e.clientX-p.x,e.clientY-p.y);
    // The stick is directly under the glass on a short landscape phone.
    // Never let an enlarged hit area spill onto the maze.
    const screen=machine.userData.screen;
    if(stick&&screen&&e.clientY<point(screen.mesh,-screen.mesh.geometry.parameters.height/2).y)return;
    const centers=buttons.map(b=>point(b,0));
    const gap=stick?Math.abs(centers[1].x-centers[0].x):rect.height*.085;
    const range=Math.max(24,gap*.7);
    if(stick&&!stickTouch){
      const base=point(stick,.091),r=clamp(gap*.72,22,58);
      if(hit(base)<Math.max(37,gap*.92)){
        stickTouch={id:e.pointerId,...base,dir:null,r};
        ui.setPointerCapture?.(e.pointerId);
        steer(e);return;
      }
    }
    const nearest=centers.map(hit),d=Math.min(...nearest);
    if(d<=range)press(buttons[nearest.indexOf(d)]);
  });
  ui.addEventListener('pointermove',steer);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    ui.addEventListener(type,e=>{if(stickTouch&&stickTouch.id===e.pointerId)releaseStick()});
  }
  addEventListener('blur',()=>{releaseStick();releaseButton()});
  const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
  function steerKeys(releasing=false){
    game.steer(heldArrows.has('ArrowRight')-heldArrows.has('ArrowLeft'),
      heldArrows.has('ArrowUp')-heldArrows.has('ArrowDown'),releasing);
  }
  addEventListener('keydown',e=>{
    if(!machine||e.key==='Tab')return;
    const action=e.key===' '||e.key==='Enter';
    e.stopImmediatePropagation();
    if(action&&e.target===leave)return;
    e.preventDefault();
    if(e.key==='Escape')leaveMachine();
    if(!ready()||e.repeat)return;
    if(action)press(machine.userData.controls.buttons[0]);
    else if(arrows[e.key]){
      if(game.steer){heldArrows.add(e.key);steerKeys()}
      else game.direction?.(arrows[e.key]);
    }
  },true);
  addEventListener('keyup',e=>{
    if(heldArrows.delete(e.key)&&ready()&&!stickTouch)steerKeys(true);
    if(machine?.userData.claw&&arrows[e.key]&&!stickTouch)game.direction(null);
  },true);
  const control=new THREE.Vector3(),projected=new THREE.Vector3();
  function cue(machines){
    if(machine||INTERIOR.busy||!P.grounded||mapBox.classList.contains('big'))return;
    let best,distance=Infinity;
    cam.updateMatrixWorld();
    for(const m of machines){
      if(!m.visible)continue;
      // A long pinball table can be closer at the controls even though a
      // cabinet's back wall is nearer. Favor the machine in the player's view.
      m.localToWorld(control.set(0,0,m.userData.front));
      const d=Math.hypot(P.x-control.x,P.z-control.z);
      if(d>1.48)continue;
      m.getWorldPosition(projected);projected.y+=1.36;
      projected.project(cam);
      if(Math.abs(projected.x)>1||Math.abs(projected.y)>1||Math.abs(projected.z)>1)continue;
      const rank=d+Math.abs(projected.x)*cam.aspect*.72;
      if(rank<distance){best=m;distance=rank}
    }
    if(best)return {key:'arcadePlay',obj:best,off:1.36,onSelect:()=>startGame(best)};
  }
  return {get active(){return !!machine},cue,frame};
})();
