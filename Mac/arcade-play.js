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
    const {carriage,rail,cable,hook,toys,jaws,stock,sign}=rig;
    const key='arcade.claw.fewest',collectionKey='arcade.claw.won',count=toys.length;
    const {items}=globalThis.ScribbleToys,saved=MH.load(collectionKey,[]);
    const ids=new Set(items.map(item=>item.id));
    const collection=new Set(Array.isArray(saved)?saved.filter(id=>ids.has(id)):[]);
    let steer=0,drop=0,x=0,origin=0,held=null,won=0,tries=0,best=MH.load(key,0),aim=null;
    let replay=0;
    function message(text){
      label.textContent=text+' · '+collection.size+'/'+items.length+(won===count?' · Press to replay':'');
      sign(text,won,tries,best,collection.size);
    }
    function reset(){
      for(const {figure,x,y,z} of toys){
        figure.visible=true;figure.rotation.z=0;figure.position.set(x,y,z);
      }
      rail.position.z=carriage.position.z=0;
      jaws.forEach(j=>j.rotation.z=0);
      sign(null);
    }
    function start(){
      // Prefer unclaimed figures even after a partial round. Once the set is
      // complete, replay the full catalog without changing the saved order.
      const batch=items.filter(item=>!collection.has(item.id)).slice(0,count);
      while(batch.length<count){
        const next=items[replay++%items.length];
        if(!batch.includes(next))batch.push(next);
      }
      stock(batch);
      reset();steer=drop=x=won=tries=0;aim=held=null;
      message('Press to drop');
    }
    start();
    function tap(){
      if(drop)return;
      if(won===count){start();return}
      // Commit to the target shown on the last rendered frame. A second tap
      // cannot cancel a weak attempt or make the crane skip the return trip.
      origin=x;held=aim;tries++;drop=.001;
      message(held?'Hold on!':'So close!');
    }
    function frame(dt){
      let y=1.81,z=0,grip=0;
      const ease=(a,b)=>THREE.MathUtils.smoothstep(drop,a,b);
      if(!drop){
        if(won<count)x=clamp(x+dt*.64*steer,-.51,.51);
        aim=toys.find(t=>t.figure.visible&&Math.abs(t.x-x)<=.09);
      }else{
        drop+=dt;
        const center=held?held.x:origin;
        x=THREE.MathUtils.lerp(origin,center,ease(.16,.41));
        const lower=.49*(ease(0,.41)-ease(.54,.96));
        y-=lower;
        grip=ease(.34,.49)-ease(held?1.49:.66,held?1.62:.92);
        if(held&&drop>.41){
          const {figure,item}=held;
          x=THREE.MathUtils.lerp(center,-.47,ease(.96,1.54));
          // Hoist, slide the entire crane to the chute, drop, retract.
          const fall=ease(1.58,1.96);
          z=.413*(ease(1.15,1.54)-ease(1.68,1.96));
          figure.position.set(x,held.y+.49-lower-1.06*fall,.413*ease(1.15,1.54));
          figure.rotation.z=.14*Math.sin(11*(drop-.41))*grip;
          if(drop>=1.96){
            figure.visible=false;won++;held=aim=null;
            drop=0;
            if(!collection.has(item.id)){
              collection.add(item.id);
              const wonIds=[...collection];
              MH.save(collectionKey,wonIds);
              globalThis.saveClawPrizes?.(wonIds);
            }
            if(won===count&&(!best||tries<best)){best=tries;MH.save(key,best)}
            message(item.name);
          }
        }else if(!held&&drop>=.96){message('Try again');drop=0}
      }
      jaws.forEach((jaw,i)=>jaw.rotation.z=(i?-.24:.24)*grip);
      rail.position.z=z;
      carriage.position.set(x,1.96,z);hook.position.set(x,y,z);hook.rotation.z=0;
      cable.position.set(x,y,z);cable.scale.y=1.96-y;
    }
    // A quick nudge can start and finish between two rendered frames.
    // Move once on release, then park and recalculate the catch immediately.
    function nudge(direction){
      if(drop||won===count||!direction)return;
      x=clamp(x+direction*.055,-.51,.51);
      frame(0);
    }
    return {frame,tap,reset,nudge,direction(dir){
      steer=dir==='left'?-1:dir==='right'?1:0;
    }};
  }
  // Dim the neighboring displays during a round. A second pinball machine
  // sits immediately alongside the active rail and otherwise reads as input.
  function focusCabinet(active){
    for(const m of INTERIOR.room.machines){
      const {screen,controls}=m.userData;
      const light=active&&m!==machine ? .18 : 1;
      for(const mesh of [screen?.mesh,controls.stick,...(controls.pad?.children||[]),...controls.buttons]){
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
      const glass=screen.mesh;
      // On a narrow phone include the pinball rail as well as the glass.
      const distance=pin?Math.max(glass.geometry.parameters.height*1.1,1.56/cam.aspect)/(2*Math.tan(fov*Math.PI/360)):
        Math.max(1.335,1.55/cam.aspect);
      const center=glass.localToWorld(new THREE.Vector3(0,pin?0:-.135,0));
      view.position.copy(glass.localToWorld(new THREE.Vector3(0,pin?0:.185*distance,distance)));
      view.up.set(0,1,0).transformDirection(glass.matrixWorld);
      view.lookAt(center);
    }else{
      const point=(y,z)=>machine.localToWorld(new THREE.Vector3(0,y,z));
      view.up.set(0,1,0);
      // Hold a 30° downward sightline from the marquee to the physical
      // control shelf. Back away on narrow screens without flattening it.
      const distance=Math.max(2.92,2.12/cam.aspect+.25);
      view.position.copy(point(1.41+distance*.5,.17+distance*Math.cos(Math.PI/6)));
      view.lookAt(point(1.41,.17));
    }
    cam.position.lerpVectors(start.position,view.position,f);
    cam.quaternion.copy(start.quaternion).slerp(view.quaternion,f);
    cam.fov=start.fov+(fov-start.fov)*f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    shoeRoot.visible=showShoes&&f<.25;
    if(pressed&&(pressTime-=dt)<=0)releaseButton();
    if(blend===1&&!leaving){
      if(claw&&stickTouch?.dir)stickTouch.moved=true;
      game.frame(dt);
    }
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
    if(button){
      pressed=button;pressTime=.115;
      button.position.y-=.022;
    }
    game.tap();
  }
  function steerClaw(x){
    machine.userData.controls.stick.rotation.z=-x*.51;
    game.direction(x<0?'left':x>0?'right':null);
  }
  function steerPad(x,y,releasing=false){
    const pad=machine.userData.controls.pad;
    if(!pad)return;
    for(const key of pad.children){
      if(key.userData.rest==null)continue;
      const down=key.position.x*x-key.position.z*y>.01;
      key.position.y=key.userData.rest-(down?.022:0);
      key.material.color.setScalar(down?.58:1);
    }
    if(game.steer)game.steer(x,y,releasing);
    else if(!releasing&&(x||y))game.direction(x?(x<0?'left':'right'):(y<0?'down':'up'));
  }
  function releaseStick(){
    heldArrows.clear();
    stickTouch=null;
    if(!machine)return;
    if(machine.userData.claw)steerClaw(0);
    else steerPad(0,0,true);
  }
  function railInput(dx){
    return Math.abs(dx)>=.28?Math.sign(dx):0;
  }
  function steer(e){
    if(!stickTouch||e.pointerId!==stickTouch.id||!ready())return;
    const {x,y,rx,ry}=stickTouch,dx=(e.clientX-x)/rx,dy=(y-e.clientY)/ry;
    if(machine.userData.claw){
      // The trolley rides a single rail. Vertical drift can't cancel a drag.
      stickTouch.dir=railInput(dx);
      steerClaw(stickTouch.dir);return;
    }
    const steps=machine.userData.screen.index===1?8:4;
    const sector=Math.hypot(dx,dy)<.39?null:Math.round(Math.atan2(dy,dx)*steps/(2*Math.PI));
    if(stickTouch.dir===sector)return;
    stickTouch.dir=sector;
    if(sector===null)steerPad(0,0);
    else{
      const a=sector*2*Math.PI/steps;
      steerPad(Math.round(Math.cos(a)),Math.round(Math.sin(a)));
    }
  }
  // Project the actual hardware into the play window. Match the pad's
  // foreshortened axes separately and keep the second finger free to jump.
  ui.addEventListener('pointerdown',e=>{
    e.stopPropagation();
    if(!ready()||e.target.closest('button')||e.button>0)return;
    const {screen,claw,controls:{stick,pad,buttons}}=machine.userData;
    e.preventDefault();
    const rect=ui.getBoundingClientRect();
    function point(mesh,dy=0,dx=0,dz=0){
      const p=mesh.localToWorld(projectedControl.set(dx,dy,dz)).project(cam);
      return {x:rect.left+rect.width*(1+p.x)/2,y:rect.top+rect.height*(1-p.y)/2};
    }
    const hit=p=>Math.hypot(e.clientX-p.x,e.clientY-p.y);
    if(pad&&e.clientY<point(screen.mesh,-screen.mesh.geometry.parameters.height/2).y){
      if(!touch)game.tap();
      return;
    }
    if(claw&&e.clientY<point(stick,.19).y)return;
    if((pad||stick)&&!stickTouch){
      const base=pad?point(pad,.06):point(stick,.091);
      const rx=pad?point(pad,.06,.11).x-base.x:point(stick,.091,.1).x-base.x;
      const ry=pad?(point(pad,.06,0,.092).y-point(pad,.06,0,-.092).y)/2:rx;
      const inRange=pad?Math.abs(e.clientX-base.x)<=Math.max(41,rx*1.72)&&
        Math.abs(e.clientY-base.y)<=Math.max(32,ry*2.1):hit(base)<Math.max(34,rx*1.6);
      if(inRange){
        stickTouch={id:e.pointerId,...base,dir:null,rx:Math.max(10,rx),ry:Math.max(7,ry)};
        ui.setPointerCapture?.(e.pointerId);
        steer(e);return;
      }
    }
    const button=buttons[0];
    if(button){
      const p=point(button),range=Math.max(26,point(button,0,.146).x-p.x);
      if(hit(p)<=range){press(button);return}
    }
    if(!touch&&screen&&!pad)press(button);
  });
  ui.addEventListener('pointermove',steer);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    ui.addEventListener(type,e=>{
      if(!stickTouch||stickTouch.id!==e.pointerId)return;
      if(type==='pointerup'&&game.nudge&&!stickTouch.moved){
        // A coalesced drag may report the new coordinate only on pointerup.
        game.nudge(railInput((e.clientX-stickTouch.x)/stickTouch.rx)||stickTouch.dir);
      }
      releaseStick();
    });
  }
  addEventListener('blur',()=>{releaseStick();releaseButton()});
  const arrows=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  function steerKeys(releasing=false){
    const x=heldArrows.has('ArrowRight')-heldArrows.has('ArrowLeft');
    if(machine.userData.claw)steerClaw(x);
    else if(machine.userData.screen.index===1){
      steerPad(x,heldArrows.has('ArrowUp')-heldArrows.has('ArrowDown'),releasing);
    }else{
      // Queue the newest turn even when the previous key is still down.
      const last=Array.from(heldArrows).pop();
      steerPad((last==='ArrowRight')-(last==='ArrowLeft'),(last==='ArrowUp')-(last==='ArrowDown'),releasing);
    }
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
    else if(arrows.has(e.key)&&!stickTouch){
      heldArrows.add(e.key);steerKeys();
    }
  },true);
  addEventListener('keyup',e=>{
    if(heldArrows.delete(e.key)&&ready()&&!stickTouch)steerKeys(true);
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
