// A silent bit of street life. Only the wire clock drives it, never the input
// count or dialogue. The artwork lives in the street, behind the hanging shoes.
const coffeeCorner=(()=>{
  const ink='#241e1b',milk='#fff9e9',navy='#344b5d',blue='#517b93',
    red='#dc6044',gold='#ffc443',mint='#60bfac';
  const ramp=(t,a,b)=>ease((t-a)/(b-a));
  let ctx,cop,door,kid,paint,patrol,lastFrame=-1;
  // Borrow the actual fleet car before the iris opens, including on replay.
  function reserve(){
    patrol=cars.find(c=>c.m.userData.design.id==='police');
    patrol.away=true;patrol.awayT=Infinity;patrol.col.x=1e6;
    patrol.m.visible=patrol.m.userData.shadow.visible=false;
  }
  function local(x,y,angle,fn){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);fn();ctx.restore();
  }
  function path(d,fill,w=6,color=ink){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(w){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(p)}
  }
  function oval(x,y,a,b,fill=ink,w=0){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,TAU);path(p,fill,w);
  }
  function rect(x,y,w,h,r,fill,l=5){
    const p=new Path2D();p.roundRect(x,y,w,h,r);path(p,fill,l);
  }
  function hand(x,y,r,grip=false){
    local(x,y,r,()=>{
      ctx.scale(1.32,1.32);
      path(grip?approvedKingGrip:approvedPalm,milk,3.6);
      path(grip?approvedKingFingers:approvedPalmFolds,null,1.8);
    });
  }
  function badge(x,y,size){
    local(x,y,0,()=>{
      ctx.scale(size,size);
      path('M0 -14L5 -6L15 -4L10 4L10 12L0 17L-10 12L-10 4L-15 -4L-5 -6Z',gold,3);
      oval(0,2,4,4,ink);
    });
  }
  const outside=t=>ramp(t,1.94,2.99)*(1-ramp(t,5.03,5.73));
  function drawDoor(){
    path('M6 204L8 81L33 13L147 6L154 206Z',navy,9)
    ctx.save();ctx.globalCompositeOperation='destination-out'
    path('M18 84L42 23L138 17L143 84Z',ink,0);ctx.restore()
    path('M9 92H151L153 182H8Z',milk,6)
    path('M116 104H138',null,7)
    badge(80,138,1.68)
  }
  function cupHead(t,look,duck){
    // Steam rises out of the exposed half of the cup, clear of the visor.
    for(let i=0;i<2;i++){
      const a=(t*.58+i*.49)%1;
      ctx.save();ctx.globalAlpha=.92*Math.sin(Math.PI*a);
      local(9+i*19+5*a,-82-32*a,.12*Math.sin(t*3+i),()=>{
        path('M0 0C14 -10 -10 -15 1 -28',null,6*(1-.38*a),milk);
      });
      ctx.restore();
    }
    path('M-51 -78L-41 -10Q-40 -3 -31 -1Q0 6 34 -2Q41 -4 42 -11L51 -78Z',milk,4.6);
    path('M-41 -16Q1 -6 42 -17L41 -10Q40 -4 34 -3Q1 6 -34 -3Q-40 -5 -41 -16Z',blue,2.6);
    path('M-29 -9Q-17 -6 -8 -6',null,2.1,milk);
    const blink=1-ramp(Math.min(Math.abs(t-3.15),Math.abs(t-4.94)),0,.094);
    local(-4+21*look,-46+duck*3,0,()=>{
      for(const x of [-14,14])oval(x,0,5.2,9.2-8*blink);
      path('M-21 19Q-9 7 0 14Q9 7 21 18Q15 24 1 20Q-12 25 -21 19Z',ink,1.6);
    });
    // Rolled paper lip, coffee surface and a pair of reflected highlights.
    oval(0,-78,55,14,milk,4.6);
    oval(0,-78,45,8.5,'#794329',2.7);
    path('M14 -81Q25 -81 31 -79M36 -78L37 -77',null,2.4,'#f9cd83');
    local(-34,-92,-.29-.045*look+.06*duck,()=>{
      path('M-30 10Q-46 -6 -32 -14L-9 -24Q-2 -28 6 -25L34 -15Q44 -9 32 10Z',navy,5);
      path('M-30 4Q-3 -1 31 4L30 13H-28Z',blue,3);
      path('M-29 12Q2 7 32 11Q39 13 33 17Q12 25 -28 16Z',ink,3);
      path('M-25 -10L-12 -16',null,2.1,blue);
      badge(3,-7,.64);
      oval(-24,9,2,2,gold);oval(26,9,2,2,gold);
    });
  }
  function drawCop(t){
    const out=outside(t);
    if(!out)return;
    const look=ramp(t,2.75,3.64)*(1-ramp(t,5.04,5.54));
    const duck=1-out,step=Math.sin(out*Math.PI),breath=Math.sin(t*2.65);
    const x=122-6*duck+3*look,y=149+42*(1-ramp(out,0,.34))+17*duck-3*step+1.1*breath;
    // Keep both soles on their own baseline while the shoulders shift.
    for(const side of [-1,1]){
      const footX=122+side*(21-4*duck),lift=side<0?9*step:0;
      const leg='M'+(x+side*18)+' '+(y+66)+' Q'+(footX+step*9)+' 249 '+footX+' '+(277-lift);
      path(leg,null,15);path(leg,null,6.4,navy);
      local(footX,294-lift,side<0?-.16*step:0,()=>{
        if(side<0)ctx.scale(-1,1);
        castShoe(ctx,milk,ink,0,.94,side<0?0:1);
      });
    }
    local(x,y,0,()=>{
      const reach=step*.56;
      for(const side of [-1,1]){
        local(side*30,15,-side*(.4+(side<0?reach:.08*look)),()=>{
          path('M0 13L0 50',null,13);
          local(0,53,0,()=>{
            ctx.scale(-side,1);
            hand(0,0,0);
          });
          path('M-11 4Q-6 -7 4 -6Q14 -6 14 8L14 24L-12 24Z',blue,4.6);
          path('M-10 17L12 17',null,2.4);
        });
      }
      path('M-36 56H36L37 78L4 78L0 71L-4 78H-37Z',ink,4);
      path('M-38 61Q-38 14 -27 6Q0 -5 27 6Q38 14 38 61Q0 65 -38 61Z',navy,4.6);
      path('M-19 4L-9 22L0 13L10 22L19 4',blue,3.1);
      path('M0 15V56M-29 31H-9V44L-19 48L-29 44Z',null,2.3);
      path('M-28 32L-19 37L-10 32',null,1.9);
      for(const h of [29,43])oval(4,h,1.9,1.9,milk);
      badge(21,34,.66);
      path('M-37 55Q0 59 37 55V65Q0 69 -37 65Z',ink,3);
      rect(-8,55,16,12,2,gold,2.7);rect(-3,59,6,4,1,ink,0);
      local(-2+3*look,-2+1.3*breath,-.065+.18*look-.11*duck,()=>cupHead(t,look,duck));
    });
  }
  // Approach from the left sidewalk, cross behind the rear bumper, then
  // crouch in the opposite lane. Drive the feet from actual street distance.
  const tagStart=4.22,tagEnd=5.54,leave=5.84,tagX=8.65,tagZ=1.84;
  function kidRoute(t){
    const remaining=Math.max(0,4.06-t);
    const walk=Math.min(6.84,1.64*(remaining<.28?remaining*remaining/.56:remaining-.14));
    const run=Math.max(0,t-leave),travel=3.25*(run<.22?run*run/.44:run-.11);
    const bend=Math.max(0,travel-1.5);
    return {x:tagX+1.1*ramp(walk,0,2.85)+bend*.92,z:tagZ-walk+travel-.9*bend,walk,travel};
  }
  function drawKid(t){
    const {walk,travel}=kidRoute(t),running=travel>0;
    const crouch=ramp(t,3.91,tagStart)-ramp(t,tagEnd,leave);
    const pace=running?1:0,weight=ease((walk+travel)/.23);
    const phase=(travel-walk)*Math.PI/(running?.51:.41);
    const step=2/Math.PI*Math.asin(Math.cos(phase))*weight;
    const dip=37*crouch-(5+5*pace)*Math.abs(Math.sin(phase))*weight,wave=Math.sin(t*9)*crouch;
    const turn=ramp(t,tagEnd,leave);
    for(const side of [-1,1]){
      const stride=side*step,foot=150+side*17+stride*(44+10*pace);
      const lift=Math.max(0,-side*Math.sin(phase))*weight;
      const y=294-lift*(17+10*pace);
      path('M'+(150+side*18)+' '+(218+dip)+'L'+(150+side*25+stride*23+17*crouch)+' '+(257+dip*.6)+'L'+foot+' '+y,null,12);
      local(foot,y,-.28*stride*lift,()=>{
        castShoe(ctx,milk,ink,13,.83,2);
      });
    }
    local(150,213+dip,.045+.105*pace+.335*crouch,()=>{
      // Knapsack, hoodie and a free hand swinging behind the running pose.
      rect(-63,-66,47,68,16,red,6);
      path('M-54 -41h15',null,3,milk);
      local(-28,-49,.6+step*.65,()=>{
        path('M0 0L0 52',null,18);path('M0 0L0 48',null,9,mint);hand(0,57,0);
      });
      rect(-40,-8,81,28,5,ink);
      path('M-43 4Q-45 -80 0 -79Q38 -79 46 1Q2 12 -43 4Z',mint,7);
      path('M-33 -15L-17 -30L13 -30L30 -15M-3 -56L-5 -38M7 -56L11 -42',null,3);
      local(0,-111,-.13+.15*crouch-.25*turn,()=>{
        oval(0,0,63,58,milk,7);
        oval(15-13*turn,3,7,12);oval(47-13*turn,3,6,11);
        path('M20 26Q30 34 40 21',null,4);
        oval(-13,17,9,6,'#efa67e');
        path('M-61 -27Q-64 -89 -7 -86Q50 -85 55 -37Z',red,7);
        oval(-24,-87,16,14,gold,6);
        path('M-38 -61L-35 -46M-15 -69L-14 -52M9 -68L8 -54',null,3);
        local(-3,-34,-.1,()=>{
          rect(-68,-12,136,29,10,red,6);
          rect(17,-8,28,21,4,milk,3);path('M24 5L30 -3L38 6',null,3);
        });
      });
      local(29,-43,-.8+.35*step+.18*wave,()=>{
        path('M0 0L0 48',null,24);path('M0 0L0 49',null,13,mint);
        local(0,57,1.1+1.68*crouch,()=>{
          if(t>tagStart&&t<tagEnd){
            // A short cone of paint from the moving nozzle, in the can's own axes.
            for(let i=0;i<19;i++){
              const f=(i*.37+t*3.9)%1;
              oval(Math.sin(i*17)*f*18,-39-30*f,4-f*2,4-f*2,i%4?gold:mint);
            }
          }
          rect(-11,-28,22,54,5,gold,5);rect(-8,-35,15,9,2,ink,2);
          rect(-15,-29,30,8,4,milk,3);hand(-7,1,0,true);
        });
      });
    });
  }
  function drawTag(u){
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,u*256,256);ctx.clip();
    path('M35 61L96 117L133 32L163 115L227 65L196 190Q130 173 58 197Z',gold,13);
    path('M65 222Q140 199 195 215',null,15);
    for(const [x,y,r] of [[30,38,13],[224,39,13],[134,15,9],[19,148,8],[222,203,7],[242,165,5]])oval(x,y,r,r,mint,5);
    path('M104 141L104 149M150 136L150 144M117 160Q131 170 140 156',null,8);
    ctx.restore();
  }
  // Foot-based pivots keep the art registered with the street and hatch shadows.
  function card(name,w,h,cx,foot,unit,span,resolution=1){
    const canvas=document.createElement('canvas');canvas.width=w*resolution;canvas.height=h*resolution;
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    map.generateMipmaps=resolution>1;
    map.minFilter=resolution>1?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;
    canvas.getContext('2d').scale(resolution,resolution);
    const geo=new THREE.PlaneGeometry(w*unit,h*unit).translate((w/2-cx)*unit,(foot-h/2)*unit,0);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,alphaTest:.3}));
    m.name=name;m.userData.seeFlat=true;m.rotation.y=-Math.PI/2;
    if(span)trackCharacter(m,span);
    scene.add(m);return m;
  }
  function redraw(m,draw,t){
    const map=m.material.map,c=map.image;
    ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
    ctx.lineJoin=ctx.lineCap='round';draw(t);map.needsUpdate=true;
  }
  function placeOnStreet(m,dx,dz){
    const x=W.x+dx,z=W.zc+dz;
    m.position.set(x,surfaceY(x,z)+.008,z);
  }
  function release(m){
    if(!m)return;
    scene.remove(m);m.material.map.dispose();m.material.dispose();m.geometry.dispose();
  }
  function stop(){
    if(patrol){
      patrol.m.visible=patrol.m.userData.shadow.visible=false;
      patrol.awayT=FOLLOW.ends;patrol=null;
    }
    release(cop);release(door);release(kid);cop=door=kid=null;lastFrame=-1;
  }
  function reset(){stop();release(paint);paint=null}
  function frame(time){
    // Roll in at the end of the existing Brooklyn reveal. Never wait for a tap.
    const t=time-openAt-1.28;
    if(t< -1.65)return;
    if(t>=8){if(patrol)stop();return}
    if(!cop){
      cop=card('Coffee Cop',240,310,122,294,.00505,.47,2);
      door=card('Patrol door',164,214,5,209,.0051);
      door.material.side=THREE.DoubleSide;
      redraw(door,drawDoor,0);
      cop.scale.x=-1;
      kid=card('Graffiti kid',320,390,150,309,.0046,.42);
    }
    const arrive=clamp(1-t/1.55,0,1),go=Math.max(0,t-6.12);
    const car=patrol.m,{shadow,design}=car.userData;
    const dx=6.55+5.1*arrive*arrive+Math.max(0,-t)*10.2/1.55-2.95*go*go,dz=-1.84;
    placeOnStreet(car,dx,dz);
    car.rotation.set(0,Math.PI,0);
    car.visible=shadow.visible=true;
    shadow.position.copy(car.position);shadow.position.y+=.004;
    shadow.scale.set(design.L/1.4*1.05,1,design.W/1.4*1.05);
    for(const wheel of car.userData.wheels||[])wheel.rotation.z=(dx-11.65)/wheel.userData.radius;
    // Pivot on the forward jamb. Retract behind the panel before it shuts.
    const swing=ramp(t,1.55,2.22)*(1-ramp(t,5.63,6.09)),out=outside(t);
    door.visible=swing>0;
    door.position.copy(car.position);
    door.position.x-=.82;door.position.y+=.24;door.position.z+=design.W/2.8-.035;
    door.rotation.y=-1.24*swing;
    cop.visible=out>0;
    cop.position.copy(car.position);
    cop.position.x-=.25;
    cop.position.z+=design.W/2.8-.39+1.24*out;
    cop.position.y=surfaceY(cop.position.x,cop.position.z)+.008;
    const route=kidRoute(t);
    kid.visible=streetPresence(kid,ramp(t,-.76,-.23)*(1-ramp(t,7.13,7.93)));
    if(kid.visible)placeOnStreet(kid,route.x,route.z);
    const tick=Math.floor(t*18);
    if(tick===lastFrame)return;
    lastFrame=tick;
    if(cop.visible)redraw(cop,drawCop,t);
    if(kid.visible)redraw(kid,drawKid,t);
    if(t>=tagStart&&!paint){
      paint=card('Street crown',256,256,128,128,.0038);
      placeOnStreet(paint,tagX-.16,tagZ+.42);
      // Conform all four corners to the hill, with no floating edge.
      paint.rotation.set(-Math.PI/2,-Math.PI/2,0,'YXZ');
      const pos=paint.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const {x,z,y}=paint.position;
        pos.setZ(i,surfaceY(x+pos.getY(i),z+pos.getX(i))+.009-y);
      }
      paint.material.map.generateMipmaps=true;
      paint.material.map.minFilter=THREE.LinearMipmapLinearFilter;
      paint.material.map.anisotropy=4;
    }
    if(paint&&t<tagEnd+.35)redraw(paint,drawTag,ramp(t,tagStart,tagEnd));
  }
  // Release the reserved traffic gap as soon as the cruiser has passed.
  I.wireTraffic=()=>I.hold&&I.cam.t<openAt+1.28+8;
  return {frame,stop,reset,reserve};
})();
