// The rim and hollow surround the live guide. Repair uses the same world camera.
const rebuild=(()=>{
  const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
  const arc=x=>x>0&&x<1?4*x*(1-x):0;
  let piece,kit,elapsed,finish;
  // One delivery, three hammer beats under cover, one finished basket.
  const {catchAt,beats,interval}=pigeonRepairPreset,finishAt=catchAt+(beats.length-1)*interval;
  function syncNest(){
    if(!NEST.m){NEST.m=constructionNest(THREE,NEST);scene.add(NEST.m)}
    const g=NEST.m.geometry;
    g.setDrawRange(0,NEST.fixed?g.attributes.position.count:NEST.m.userData.bare);
  }
  function start(done){
    kit=constructionKit(THREE);
    kit.root.position.set(NEST.x,NEST.y+.46,NEST.z);
    scene.add(kit.root);
    elapsed=0;finish=done;
    piece=constructionGum(THREE);scene.add(piece.root);
    step(0);
  }
  function stop(){
    if(!piece)return;
    kit.dispose();
    piece.dispose();
    piece=kit=finish=B.repair=null;
    G.x=NEST.x;G.z=NEST.z;G.y=NEST.y+.305;G.hop=0;G.emote=null;setZoom(1);
  }
  function step(dt){
    const prev=elapsed,t=elapsed+=dt;
    const end=NEST;
    const dx=cam.position.x-end.x,dz=cam.position.z-end.z,d=Math.hypot(dx,dz)||1;
    piece.root.visible=t<catchAt;
    if(piece.root.visible){
      const u=ease(t/catchAt),sweep=.44*arc(u)+.19*arc((t-.60)/.39);
      const scale=1+.23*arc(u)-.35*ease((u-.87)/.13);
      piece.update(u);
      piece.root.scale.setScalar(scale);
      piece.root.rotation.y=Math.atan2(dx,dz);
      piece.root.position.set(P.x+(end.x+.56*dx/d-P.x)*u+dz/d*sweep,
        P.y+.1+(NEST.y+.21-P.y)*u+.88*arc(u)+.18*scale,
        P.z+(end.z+.56*dz/d-P.z)*u-dx/d*sweep);
    }
    kit.root.rotation.y=Math.atan2(dx,dz);
    kit.marks.position.z=189;
    kit.sample(t);
    const age=t-catchAt;
    const hit=a=>ease((age-a+.16)/.16)*(1-ease((age-a)/.27));
    const tap=hit(0)+hit(1)+hit(2),wind=arc((age+.49)/.36)+arc((age-.6)/.27)+arc((age-1.6)/.23);
    const startled=arc(age/.46)+arc((age-1)/.54)+arc((age-2)/.49);
    const fly=arc((age-.21)/.7)+arc((age-1.16)/.7);
    const squash=arc((age-2)/.19);
    const side=.24*ease(age/.24)*(2*ease((age-.21)/.7)-1)*(1-ease((age-1.16)/.7));
    const flap=Math.min(.96,fly*(.66+.3*Math.sin(t*28))+.52*tap+.9*startled);
    B.repair={dip:.98*tap,headY:8*tap-5*wind,bodyY:8*tap+10*squash,tilt:(side>0?-1:1)*(.49*tap-.2*wind),
      wingL:flap,wingR:flap,blink:tap>.9||squash>.25||age>2.27&&age<2.58,proud:wind+ease((age-2.08)/.24),
      squash,alert:startled,flight:fly,mouth:.54*startled+.5*fly};
    for(let i=0;i<beats.length;i++)if(prev<catchAt+i*interval&&t>=catchAt+i*interval)globalThis.gameSound?.hit('twigs');
    if(prev<finishAt&&t>=finishAt){
      NEST.fixed=true;
      syncNest();
    }
    if(prev<finishAt+.83&&t>=finishAt+.83){globalThis.gameSound?.hit('home');G.emote='star'}
    if(t>=kit.duration){const done=finish;stop();done()}
  }
  return {start,stop,step,syncNest,get active(){return !!piece},
    get focus(){return piece?ease((elapsed-.2)/.84)*(1-ease((elapsed-finishAt-1.5)/.65)):0}}
})();
