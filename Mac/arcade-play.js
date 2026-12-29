// Play on the actual cabinet displays. Leave the avatar where the player walked up.
globalThis.arcadePlay=(()=>{
  const ui=document.createElement('div');
  ui.className='tableView';ui.id='arcadePlay';ui.hidden=true;
  ui.innerHTML='<div class="turn" role="status"></div><button class="leave" aria-label="Leave machine">'+document.getElementById('mapClose').innerHTML+'</button>';
  document.body.appendChild(ui);
  const label=ui.querySelector('.turn'),view=new THREE.PerspectiveCamera();
  let machine,game,start,blend,leaving,showShoes;
  function clawGame({carriage,cable,hook,toys}){
    let time=0,drop=0,x=0,held=null,won=0;
    function reset(){
      for(const {plush,x,y,z} of toys){
        plush.visible=true;plush.position.set(x,y,z);
      }
    }
    reset();
    label.textContent='Tap to drop';
    function tap(){
      if(drop)return;
      if(won===toys.length){won=0;reset();label.textContent='Tap to drop';return}
      held=toys.find(t=>t.plush.visible&&Math.abs(t.x-x)<.085);
      drop=.001;
    }
    function frame(dt){
      let y=1.81;
      const ease=(a,b)=>THREE.MathUtils.smoothstep(drop,a,b);
      if(!drop){
        time+=dt;x=.51*Math.sin(time*1.9);
      }else{
        drop+=dt;
        y-=.51*(ease(0,.41)-ease(.54,.96));
        if(held&&drop>.41){
          const {plush}=held;
          x=THREE.MathUtils.lerp(.51*Math.sin(time*1.9),-.5,ease(.96,1.54));
          plush.position.set(x,y-.222-1.04*ease(1.58,1.96),.018);
          if(drop>1.96){
            plush.visible=false;won++;
            label.textContent=won===toys.length?'All four! Tap to refill':won+' of 4';
            drop=0;time=-Math.asin(.5/.51)/1.9;
          }
        }else if(drop>.96){label.textContent='Try again';drop=0}
      }
      carriage.position.x=x;hook.position.set(x,y,0);hook.rotation.z=drop?0:.065*Math.cos(time*1.9);
      cable.position.set(x,y,0);cable.scale.y=1.96-y;
    }
    return {frame,tap,reset};
  }
  function startGame(m){
    if(machine)return;
    machine=m;start=cam.clone();blend=0;leaving=false;
    showShoes=shoeRoot.visible;
    shoeStick.release();shoeStick.digital.clear();jumpSources.clear();
    inp.L=inp.R=inp.F=inp.B=inp.J=false;tiltKey=0;
    bubbleEl.style.display='none';talkNear=null;
    const {screen,claw}=m.userData;
    (screen||claw).playing=true;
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
      const distance=(pin?Math.max(height,width/cam.aspect):height)*(pin?1.10:Math.max(1.22,1.89/cam.aspect))/(2*Math.tan(fov*Math.PI/360));
      const center=glass.localToWorld(new THREE.Vector3());
      view.position.copy(glass.localToWorld(new THREE.Vector3(0,pin?0:.11*distance,distance)));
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
    leaving=true;
    game.saveBest?.();
  }
  ui.querySelector('.leave').onclick=leaveMachine;
  ui.addEventListener('pointerdown',e=>{
    e.stopPropagation();
    if(machine&&!e.target.closest('button')&&blend===1&&!leaving)game.tap();
  });
  addEventListener('keydown',e=>{
    if(!machine||e.key==='Tab')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape')leaveMachine();
    if(!e.repeat&&blend===1&&!leaving&&(e.key===' '||e.key==='Enter'))game.tap();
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
