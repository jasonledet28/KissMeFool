// The rim and hollow surround the live guide. Repair uses the same world camera.
const rebuild=(()=>{
  const ink='#281f1b',paper='#fff8e6',gold='#ffcb45',gum='#f791b7';
  const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
  const arc=x=>x>0&&x<1?4*x*(1-x):0;
  let c,piece,dust,elapsed,finish,frame;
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
  // One delivery, three hammer beats under cover, one finished basket.
  const catchAt=1.04,finishAt=catchAt+2;
  const placements=[
    {x:-88,y:28,turn:-.22,size:.81},
    {x:91,y:23,turn:.24,size:.74},
    {x:0,y:29,turn:-.04,size:1.12}
  ];
  function basket(fixed,front,count){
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
    if(!fixed)line('M-27 14L-5 20L9 11L2 41L25 46L-4 95L-3 59L-23 52L-8 34Z',ink,3)
    for(let i=0;i<count;i++){
      const {x,y,turn,size}=placements[i];at(x,y,turn,size,patch);
    }
  }
  function drawNest(fixed,front,count=fixed?placements.length:0){return (g,w,h)=>{
    const prev=c;c=g;c.save();c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round';
    c.translate(w/2,h*.23);c.scale(w/390,h/188);basket(fixed,front,count);c.restore();c=prev
  }}
  const tags={
    POW:'M-115 34L-106 -33Q-53 -42 -76 -10Q-84 0 -109 3M-35 -36C-66 -32 -74 36 -43 33C-12 32 -4 -40 -35 -36ZM2 -35L5 31L31 -17L40 28L68 -39',
    TAP:'M-96 -30L-42 -39M-68 -30L-74 32M-51 33L-15 -32L-5 28M-42 13L-5 5M16 32L27 -37M17 -36Q80 -51 55 -15Q49 -4 21 1',
    BAM:'M-108 32L-104 -33M-111 -32C-57 -50 -70 -8 -100 0C-57 -9 -71 32 -112 34M-58 32L-28 -34L-14 28M-48 11L-13 5M7 27L16 -36L36 8L62 -41L58 22'
  };
  function hammer(){
    line('M-9 -30L-12 50Q0 57 10 50L8 -31Z','#d98248',6);
    line('M-4 -14L-5 38',null,3,'#ffd68a');
    line('M-44 -51L-25 -51L-21 -45Q31 -55 46 -18L23 -28L32 -15L9 -22L-20 -24L-25 -19L-44 -20Z','#759b9e',6);
    line('M-35 -43V-30M-15 -37Q6 -41 18 -36',null,4,paper)
  }
  function shout(){
    line('M-16 -54Q-5 -61 15 -55L8 12L-7 13Z',gold,7);
    dot(0,34,14,ink);dot(0,34,8,gold);
    line('M-7 -45L-5 -23',null,4,paper)
  }
  function smoke(age){
    // The center never opens between strikes. Roll the silhouette independently
    // of the flying sparks, then let the last wisps separate above the branch.
    const core=ease(age/.17)*(1-ease((age-2.46)/.37));
    const roll=Math.sin(age*12),lift=Math.sin(age*8);
    if(core>0)at(6*roll,101+7*lift,.045*lift,core*(1.06+.04*roll),()=>{
      line('M-215 0C-253 -65 -194 -107 -140 -83C-131 -145 -38 -143 -11 -112C42 -165 129 -142 148 -90C214 -107 251 -37 218 5C247 67 185 99 135 80C110 143 22 130 -6 106C-60 151 -140 128 -154 85C-227 102 -259 32 -215 0Z',paper,5);
      line('M-146 61Q-127 91 -87 87M75 79Q110 75 119 51',null,4,'#cdbda4')
    });
    if(core>0)at(-14*roll,-6+12*lift,-.11*roll,core*(1.08-.06*lift),()=>{
      line('M-139 17C-210 -63 -128 -110 -78 -92C-45 -152 30 -144 54 -101C154 -136 190 -60 143 -11C206 43 125 103 77 70C35 130 -47 111 -59 79C-147 107 -183 57 -139 17Z',paper,5);
      line('M-49 -34C-21 -89 61 -71 52 -21C46 6 6 2 14 -18M-59 28Q-48 55 -11 45',null,4,'#cdbda4')
    });
  }
  function burst(u,side,final){
    if(u<=0||u>1.12)return;
    const wob=Math.floor(u*14),bang=side>0;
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
        if(i%3===0)line('M0 -26L6 -7L24 -13L12 2L22 19L2 11L-16 23L-12 4L-26 -9L-6 -7Z',gold,4);
        else if(i%3===1)line('M-19 4L-2 -2L18 0M-1 -2L6 -10',null,5);
        else dot(0,0,7,gum)
      })
    }
    // One tool at a time. Each throw starts and ends inside the smoke.
    const q=(u-.035)/(final ? .76:.86);
    if(q>0&&q<1){
      const start=final?-76:side*117,end=final?-163:side*183;
      const x=start+(end-start)*q+side*(final?105:87)*arc(q);
      const y=42- (final?292:256)*arc(q);
      const emerge=ease(q/.16)*(1-ease((q-.83)/.17));
      at(x,y,side*(Math.PI*2*q-.42),1.38*emerge,hammer)
    }
    for(let i=0;i<(bang||final?2:1);i++){
      const age=u-i*.14;
      if(age<=0)continue;
      const rise=ease(age/(i ? .11:.14));
      const pop=rise*(1+.23*arc((age-.05)/.19))*(1-ease((age-.51)/.32));
      if(!pop)continue;
      const tilt=side*((i ? .41:.22)+.28*(1-rise)+.14*Math.sin(age*(i?16:11)));
      const y=-177+i*17-35*age-(i?27:18)*arc(age/.48);
      at(side*(102+i*56),y,tilt,pop*(i ? .96:1.25),()=>{
        shout();
        if(!i)line('M-27 -34l-14 -13M-30 -18l-16 -4',null,5)
      })
    }
    const size=ease(u/.125)*(1+.19*arc((u-.05)/.18))*(1-ease((u-.46)/.35));
    if(size>0)at(-side*125,-132-u*38,-.18+.022*Math.sin(wob),size,()=>{
      const d=final?tags.POW:bang?tags.BAM:tags.TAP;
      function letters(path){
        at(3,9,0,1,()=>line(path,null,35));line(path,null,34);
        line(path,null,21,bang?gum:gold);line(path,null,4,paper)
      }
      letters(d);
      const age=u-.10;
      if(age>0)at(97,-13-10*arc(age/.36),.21+.15*Math.sin(age*14),
        ease(age/.1)*(1+.15*arc(age/.2)),()=>letters('M0 -34L0 4M0 29v2'));
      line('M-89 55Q-40 39 63 43L4 51',ink,5);
      line('M-86 54Q-46 43 8 44',null,3,paper)
    })
  }
  // Only the flying debris and hand lettering are painted. Keep the live
  // bird, repaired twigs and the rest of the street behind this small card.
  function clouds(t,dx,dz){
    const age=t-catchAt;
    dust.visible=age>0&&t<finishAt+1.12;
    if(!dust.visible)return;
    dust.position.set(NEST.x+.14*dx,NEST.y-.74,NEST.z+.14*dz);
    const tick=Math.floor(t*24);if(frame===tick)return;
    frame=tick;
    const canvas=dust.userData.canvas;
    c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);
    c.save();c.translate(canvas.width/2,canvas.height/2);c.scale(canvas.width/800,canvas.height/720);
    c.lineCap=c.lineJoin='round';
    smoke(age);
    burst(age,-1,false);
    burst(age-1,1,false);
    at(0,0,0,1.1,()=>burst(age-2,-1,true));
    c.restore();c=null;dust.material.map.needsUpdate=true;
  }
  function start(done){
    frame=-1;
    dust=MH.card(()=>{},8/3,2.4,NEST.x,NEST.z,{y:NEST.y,px:240});
    dust.name='Nest construction dust';dust.material.depthWrite=false;dust.renderOrder=5;
    elapsed=0;finish=done;
    piece=MH.card((ctx,w,h)=>{
      c=ctx;c.translate(w/2,h*.42);c.scale(w/100,h/100);patch();c=null;
    },.36,.36,P.x,P.z,{y:P.y,px:400});
    piece.name='Gum for nest';
    step(0);
  }
  function stop(){
    if(!piece)return;
    for(const m of [piece,dust]){
      MH.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose();
    }
    piece=dust=finish=B.repair=null;
    G.x=NEST.x;G.z=NEST.z;G.y=NEST.y+.305;G.hop=0;G.emote=null;setZoom(1);
  }
  function step(dt){
    const prev=elapsed,t=elapsed+=dt;
    nestFront();
    const end=NEST.rim.position;
    const dx=cam.position.x-end.x,dz=cam.position.z-end.z,d=Math.hypot(dx,dz)||1;
    piece.visible=t<catchAt;
    if(piece.visible){
      const u=ease(t/catchAt),sweep=.44*arc(u);
      const scale=1+.23*arc(u)-.35*ease((u-.87)/.13);
      piece.scale.set(scale,scale,1);
      piece.position.set(P.x+(end.x+.045*dx/d-P.x)*u+dz/d*sweep,
        P.y+.1+(NEST.y+.21-P.y)*u+.88*arc(u),
        P.z+(end.z+.045*dz/d-P.z)*u-dx/d*sweep);
    }
    clouds(t,dx/d,dz/d);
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
    for(let i=0;i<3;i++)if(prev<catchAt+i&&t>=catchAt+i)globalThis.gameSound?.hit('twigs');
    if(prev<finishAt&&t>=finishAt){
      NEST.fixed=true;
      const canvas=NEST.rim.userData.canvas;
      drawNest(true,true)(canvas.getContext('2d'),canvas.width,canvas.height);
      NEST.rim.material.map.needsUpdate=true;
    }
    if(prev<finishAt+.83&&t>=finishAt+.83){globalThis.gameSound?.hit('home');G.emote='star'}
    if(t>=finishAt+2.15){const done=finish;stop();done()}
  }
  return {start,stop,step,drawNest,get active(){return !!piece},
    get focus(){return piece?ease((elapsed-.2)/.84)*(1-ease((elapsed-finishAt-1.5)/.65)):0}}
})();
