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
  function startGame(m,i){
    if(machine)return;
    machine=m;start=cam.clone();blend=0;leaving=false;
    showShoes=shoeRoot.visible;
    shoeStick.release();shoeStick.digital.clear();jumpSources.clear();
    inp.L=inp.R=inp.F=inp.B=inp.J=false;tiltKey=0;
    bubbleEl.style.display='none';talkNear=null;
    const {screen,claw}=m.userData;
    (screen||claw).playing=true;
    label.hidden=!!screen;
    game=screen?globalThis.cabinetGame(i<2?i:i-1,screen.map.image):clawGame(claw);
    ui.hidden=false;document.body.classList.add('atTable');
  }
  function frame(dt){
    const {screen,claw}=machine.userData;
    blend=clamp(blend+dt*(leaving?-3:2.5),0,1);
    const f=blend*blend*(3-2*blend);
    const point=(y,z)=>machine.localToWorld(new THREE.Vector3(0,y,z));
    const wide=Math.max(1,1.58/cam.aspect);
    const at=screen?point(1.336,.218):point(1.49,.22);
    view.position.copy(screen?point(1.336+.32*wide,.218+wide):point(1.62,.22+3.13*wide));
    view.lookAt(at);
    cam.position.lerpVectors(start.position,view.position,f);
    cam.quaternion.copy(start.quaternion).slerp(view.quaternion,f);
    cam.fov=start.fov+(44-start.fov)*f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    shoeRoot.visible=showShoes&&f<.25;
    if(blend===1&&!leaving)game.frame(dt);
    if(screen)screen.map.needsUpdate=true;
    if(leaving&&blend===0){
      game.reset?.();(screen||claw).playing=false;
      shoeRoot.visible=showShoes;ui.hidden=true;document.body.classList.remove('atTable');
      machine=game=null;
    }
  }
  ui.querySelector('.leave').onclick=()=>{leaving=true};
  ui.addEventListener('pointerdown',e=>{
    e.stopPropagation();
    if(!e.target.closest('button')&&blend===1&&!leaving)game.tap();
  });
  addEventListener('keydown',e=>{
    if(!machine||e.key==='Tab')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape')leaving=true;
    if(!e.repeat&&blend===1&&!leaving&&(e.key===' '||e.key==='Enter'))game.tap();
  },true);
  function cue(machines){
    if(machine||INTERIOR.busy||!P.grounded||mapBox.classList.contains('big'))return;
    let best=-1,distance=2.14;
    machines.forEach((m,i)=>{
      const p=m.getWorldPosition(new THREE.Vector3()),d=Math.hypot(P.x-p.x,P.z-p.z);
      if(m.visible&&d<distance){best=i;distance=d}
    });
    if(best<0)return;
    const m=machines[best];
    return {key:'arcadePlay',obj:m,off:1.36,onSelect:()=>startGame(m,best)};
  }
  return {get active(){return !!machine},cue,frame};
})();
