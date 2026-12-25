// Close-up at the gum handoff. All poses and debris use the mission clock.
const rebuild=(()=>{
  const ink='#281f1b',paper='#fff8e6',gold='#ffcb45',gum='#f791b7';
  const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
  const arc=x=>x>0&&x<1?4*x*(1-x):0;
  let c,screen,bird,elapsed,finish,locked;
  function at(x,y,r,s,draw){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()
  }
  function line(d,f,w=5,color=ink){
    const p=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
  }
  function dot(x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
  function patch(){
    line('M-34 5Q-38 -18 -13 -16Q4 -29 19 -13Q45 -15 36 7Q48 24 24 26Q13 24 14 42C12 58 -2 57 -3 43L-6 27Q-10 14 -22 23Q-47 27 -34 5Z',gum,4);
    line('M-23 0Q-21 -8 -12 -8',null,5,paper);dot(-5,-10,2,paper)
  }
  function basket(fixed,front){
    if(!front){
      line('M-160 5Q-162 -27 -36 -31Q142 -40 160 3Q152 61 -18 60Q-151 50 -160 5Z','#674530',7);
      line('M-158 0Q-107 -39 104 -22L169 -5M-127 -27L-49 -17M68 -15L143 -31',null,7,'#bb8451');
      return
    }
    line('M-155 -3Q-19 34 157 -4Q145 71 60 100Q-34 129 -121 72Z','#ad7040',7);
    const sticks=['M-177 -6Q-69 32 72 20L173 -12','M-164 28Q-87 23 28 67L140 43','M-124 69Q3 57 169 14','M-139 46Q-50 86 96 88','M-60 101L32 87Q95 69 134 71','M-164 -21L-112 20L-65 38M126 38L159 -20L179 -26'];
    if(!fixed)sticks.push('M-75 56L-97 119L-85 130M45 68L63 127M-17 75L-40 111L-41 133');
    for(let i=0;i<sticks.length;i++){
      line(sticks[i],null,13,ink);line(sticks[i],null,6,i%2?'#b77841':'#e1a960')
    }
    line('M-120 9l34 6m10 1l9 2M99 24l28 -10M-92 49l23 5M14 82l23 -4M-49 96l22 2',null,3,'#f5c987');
    if(fixed)at(0,29,-.04,1.15,patch);
    else line('M-27 14L-5 20L9 11L2 41L25 46L-4 95L-3 59L-23 52L-8 34Z',ink,3)
  }
  function drawNest(fixed){return (g,w,h)=>{
    const prev=c;c=g;c.save();c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round';
    c.translate(w/2,h*.23);c.scale(w/390,h/188);basket(fixed,false);basket(fixed,true);c.restore();c=prev
  }}
  const tags={
    TAP:'M-96 -30L-42 -39M-68 -30L-74 32M-51 33L-15 -32L-5 28M-42 13L-5 5M16 32L27 -37M17 -36Q80 -51 55 -15Q49 -4 21 1M94 -49L81 -7M77 17l-1 2',
    BAM:'M-108 32L-104 -33M-111 -32C-57 -50 -70 -8 -100 0C-57 -9 -71 32 -112 34M-58 32L-28 -34L-14 28M-48 11L-13 5M7 27L16 -36L36 8L62 -41L58 22M99 -52L88 -12M84 14l-1 2'
  };
  function burst(u,side){
    if(u<=0||u>1.12)return;
    const wob=Math.floor(u*14),bang=side>0;
    // The puff breaks into separate curls that coast upward and disappear.
    // Mask the whole basket through the swap, including the hanging sticks.
    const core=ease(u/.15)*(1-ease((u-.46)/.31));
    if(core>0)at(0,110-22*u,0,core,()=>{
      line('M-215 0C-253 -65 -194 -107 -140 -83C-131 -145 -38 -143 -11 -112C42 -165 129 -142 148 -90C214 -107 251 -37 218 5C247 67 185 99 135 80C110 143 22 130 -6 106C-60 151 -140 128 -154 85C-227 102 -259 32 -215 0Z',paper,5);
      line('M-146 61Q-127 91 -87 87M75 79Q110 75 119 51',null,4,'#cdbda4')
    });
    if(core>0)at(0,43-73*u,0,core,()=>{
      line('M-139 17C-210 -63 -128 -110 -78 -92C-45 -152 30 -144 54 -101C154 -136 190 -60 143 -11C206 43 125 103 77 70C35 130 -47 111 -59 79C-147 107 -183 57 -139 17Z',paper,5);
      line('M-49 -34C-21 -89 61 -71 52 -21C46 6 6 2 14 -18M-59 28Q-48 55 -11 45',null,4,'#cdbda4')
    });
    for(let i=0;i<20;i++){
      const q=u/(.52+.1*(i%6)),s=arc(q);if(!s)continue;
      at((i%2?1:-1)*(143+7*i)*ease(q*1.85),57-(24+i%6*33)*s+90*q,i+4*q,s*(.4+i%4*.18),()=>{
        line('M-13 1L-5 -9L8 -7L13 4L1 9L-11 6Z',i%3?'#b67845':'#e3b672',3);
        dot(18,12,3,ink);dot(-13,-16,2,ink)
      })
    }
    for(let i=0;i<15;i++){
      const q=u-i%3*.035;if(q<=0)continue;
      const a=i*2.4,r=(141+i%4*23)*ease(q/.22)+62*q;
      const size=ease(q/.12)*(1-ease((q-.34-i%4*.06)/.56));
      if(size<.01)continue;
      at(Math.cos(a)*r,77+Math.sin(a)*r*.7-95*q,a*.35+.035*Math.sin(wob+i),size*(1+i%3*.18),()=>{
        line('M-39 -8C-44 -43 -8 -57 10 -37C36 -51 60 -24 48 -3C76 30 34 53 15 38C-20 62 -38 36 -36 25C-66 18 -63 -4 -39 -8Z',paper,4);
        line('M-26 -18Q-20 -33 -7 -29M20 28Q35 31 38 18',null,3,'#b3b9a4')
      })
    }
    for(let i=0;i<12;i++){
      const q=u/(.62+.09*(i%5)),s=arc(q);if(!s)continue;
      const x=(i%2?1:-1)*(100+i*20)*ease(q*1.7);
      at(x,30-(110+i%4*57)*s+120*q,q*(i%2?6:-7),s,()=>{
        if(i===6){
          line('M-6 44L-7 -32H7L5 44Z','#d88d50',4);
          line('M-34 -43L-17 -42L-12 -37Q21 -44 36 -20L12 -22L5 -14L-15 -19L-34 -17Z','#879b99',5)
        }else if(i%3===0)line('M0 -26L6 -7L24 -13L12 2L22 19L2 11L-16 23L-12 4L-26 -9L-6 -7Z',gold,4);
        else if(i%3===1)line('M-19 4L-2 -2L18 0M-1 -2L6 -10',null,5);
        else dot(0,0,7,gum)
      })
    }
    const size=ease(u/.125)*(1+.19*arc((u-.05)/.18))*(1-ease((u-.46)/.35));
    if(size>0)at(-side*125,-132-u*38,-.18+.022*Math.sin(wob),size,()=>{
      const d=bang?tags.BAM:tags.TAP;
      at(3,9,0,1,()=>line(d,null,35));line(d,null,34);line(d,null,21,bang?gum:gold);line(d,null,4,paper);
      line('M-89 55Q-40 39 63 43L4 51',ink,5);
      line('M-86 54Q-46 43 8 44',null,3,paper)
    })
  }
  function paint(t,w,h){
    const k=Math.min(w/730,h/600),open=ease(t/.34)*(1-ease((t-4.65)/.35));
    c.clearRect(0,0,w,h);c.save();c.translate(w*.5,h*.5);c.scale(k,k);
    c.lineCap=c.lineJoin='round';
    c.beginPath();c.arc(0,0,open*Math.hypot(w,h)/k*.51,0,7);c.clip();
    c.fillStyle='#a9cbc1';c.fillRect(-w/k,-h/k,2*w/k,2*h/k);
    for(let j=0;j<16;j++)at(0,0,j*.393,1,()=>line('M0 0L-88 900L89 900Z','#bfd7c6',0));
    for(let i=0;i<42;i++){
      const a=i*2.4,r=330+i%5*35;
      dot(r*Math.cos(a),r*Math.sin(a),67+i%3*21,i%2?'#879956':'#9fb16b')
    }
    line('M-980 75L-412 62L-306 108L-66 128L321 84L450 -560L560 -590L500 700H343L349 182L48 224L-341 179L-980 122Z','#a67b56',8);
    line('M-342 149L-135 171L90 169L312 124M209 172l60 -13M-265 125l66 10',null,6,'#75543c');
    line('M-226 108Q-294 89 -286 48Q-231 49 -226 108Q-218 44 -167 52Q-177 98 -226 108Z','#b5c968',5);
    const hit1=1.04,hit2=2.24,land=3.87;
    const bounce=arc((t-3.42)/.45),squish=arc((t-land)/.19);
    at(0,68+6*squish,0,1,()=>{
      const fixed=t>hit2+.19;
      basket(fixed,false);
      const flip=ease((t-1.25)/.7),swap=arc((t-1.25)/.7),settle=ease((t-2.82)/.52);
      // Recoil away from the dust, hold the rim, then hop back into the bowl.
      const recoil=d=>ease((t-d)/.22)*(1-ease((t-d-.49)/.33));
      const kick=recoil(hit2)-recoil(hit1);
      const x=(-92+184*flip)*(1-settle)+28*kick;
      const tap=Math.max(...[hit1,hit2].map(d=>ease((t-d+.16)/.16)*(1-ease((t-d)/.27))));
      const wind=arc((t-.55)/.36)+arc((t-1.85)/.27)+arc((t-3.19)/.23);
      const startled=arc((t-hit1)/.46)+arc((t-hit2)/.54);
      const fly=swap+bounce+arc((t-2.82)/.52);
      const flap=Math.min(.95,fly*(.65+.32*Math.sin(t*28))+.5*tap+.9*startled);
      const dir=t<1.54?2:t<1.68?0:t<2.83?6:0;
      window.labRig.drawBird(bird,B.k,dir,{wingL:flap,wingR:flap,bodyY:9*wind+11*squish+4*tap,
        squash:squish,alert:startled,proud:wind,headY:Math.sin(t*7)*2,flight:fly+.65*startled,dip:.35*wind+.55*tap,peck:tap,knotX:40,knotY:-6,
        tilt:.81*tap-.29*wind+.09*Math.sin(t*9),crownLift:4*startled+6*tap+9*squish+4*fly,
        crownTilt:.19*Math.sin(t*16)*(tap+fly+squish),liftL:0,liftR:0,step:fly,mouth:fly*.6+.34*startled,
        blink:tap>.89||squish>.2||t>4.12});
      at(x,16-80*fly-24*startled,.04*Math.sin(t*9),2.25,()=>c.drawImage(bird,-100,-188,200,200));
      basket(fixed,true);
      if(!fixed&&t>.26){
        const q=ease((t-.26)/.62);
        at(117*(1-q),242*(1-q)-167*arc(q)+12,3*(1-q),.88+.14*arc(q),patch)
      }
    });
    at(0,0,0,1,()=>burst(t-hit1,-1));
    at(0,-9,0,1.1,()=>burst(t-hit2,1));
    if(t>4.03)at(103,-149-51*(t-4),.2,ease((t-4.03)/.16),()=>{
      line('M0 28C-65 -11 -19 -43 0 -17C28 -51 56 -9 0 28Z',gum,5);
      line('M-20 -10l5 -4',null,5,paper);line('M39 -24l13 -8M45 -9l16 1M32 -38l6 -12',null,4)
    });
    c.restore()
  }
  function block(e){e.stopImmediatePropagation();e.preventDefault()}
  function start(done){
    elapsed=0;finish=done;locked=I.lockInput;I.lockInput=true;
    screen=document.createElement('canvas');bird=document.createElement('canvas');bird.width=bird.height=720;
    screen.style.cssText='position:fixed;inset:0;width:100%;height:100%;touch-action:none;z-index:2147483647';
    document.body.appendChild(screen);c=screen.getContext('2d');
    window.addEventListener('keydown',block,true);window.addEventListener('pointerdown',block,true);
    step(0)
  }
  function stop(){
    if(!screen)return;
    window.removeEventListener('keydown',block,true);window.removeEventListener('pointerdown',block,true);
    screen.remove();screen=bird=c=finish=null;I.lockInput=locked
  }
  function step(dt){
    elapsed+=dt;
    if(elapsed>=5){const done=finish;stop();done();return}
    if(elapsed>2.43&&!NEST.fixed){NEST.fixed=true;nestCard()}
    const ratio=Math.min(devicePixelRatio||1,2,2048/Math.max(innerWidth,innerHeight));
    const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
    paint(elapsed,w,h)
  }
  return {start,stop,step,drawNest,get active(){return !!screen}}
})();
