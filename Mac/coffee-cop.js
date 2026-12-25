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
  // Facing runs clockwise in eighth turns, from the front towards screen right.
  // Project each attachment separately. Mirroring the card would swap the
  // pocket and star, and move the hat to the other side of the cup.
  const uniform='#b5d7e8',capInk='#284660';
  function peak(angle){
    const f=Math.cos(angle),s=Math.sin(angle),front=ramp(f,-.18,.55);
    local(33*f+4*s,-93,.29*f,()=>{
      ctx.scale(.86+.14*Math.abs(f),1);
      path('M-30 10Q-44 -5 -32 -14L-9 -24Q-2 -28 6 -25L34 -15Q44 -9 32 10Z',capInk,4.6);
      path('M-31 4Q-3 -1 31 4L30 13H-30Z',blue,2.8);
      if(f>-.3){
        local(14*s,12,0,()=>{
          ctx.scale(.68+.32*front,1);
          path('M-31 0Q2 -5 31 -1Q42 3 32 7Q10 14 -30 6Q-38 4 -31 0Z',ink,2);
        });
        local(28*s,-7,0,()=>{ctx.scale(.35+.65*front,1);badge(0,0,.64)});
        for(const side of [-1,1])if(side*s<.8)oval(side*25+4*s,8,2.2,2.2,gold);
      }
      path('M14 -16L24 -10',null,2.2,blue);
    });
  }
  function cupHead(t,angle,blink,speech){
    const f=Math.cos(angle),s=Math.sin(angle);
    for(let i=0;i<2;i++){
      const a=(t*.58+i*.49)%1;
      local(-(13+i*16)*f+4*a,-81-29*a,.12*Math.sin(t*3+i),()=>{
        ctx.globalAlpha*=.85*Math.sin(Math.PI*a);
        path('M0 0C14 -10 -10 -15 1 -26',null,5*(1-.38*a),milk);
      });
    }
    path('M-57 -84L-47 -12Q-46 -4 -36 -2Q0 7 36 -2Q46 -4 47 -12L57 -84Z',milk,4.7);
    // The far cap slips behind the rolled lip on the right-facing profile.
    const far=s>.35;
    if(far)peak(angle);
    oval(0,-84,61,14,milk,4.6);
    oval(0,-84,51,8.8,'#794329',2.6);
    path('M-36 -84Q-30 -88 -14 -88',null,2.6,'#f9cd83');
    if(!far)peak(angle);
    if(f<-.3)return;
    const front=ramp(f,-.15,.85);
    local(42*s,-47,0,()=>{
      for(const j of [-1,1]){
        if(j*s>.85)continue;
        oval(j*15*Math.max(0,f),0,4.3+1.6*front,10-8.55*blink);
      }
      ctx.scale(.52+.48*front,1);
      if(speech>0){
        oval(0,24,7,3+speech*6);
        if(speech>.5)oval(0,26+speech*3.5,3.8,1.7,'#dc7761');
      }
      path('M-24 19Q-12 5 0 14Q12 5 24 19Q16 26 0 21Q-16 26 -24 19Z',ink,1.4);
    });
  }
  function jacket(angle){
    const f=Math.cos(angle),s=Math.sin(angle),w=29+10*Math.abs(f);
    ctx.save();ctx.scale(w/39,1);
    path('M-36 55H36L37 78L5 78L0 71L-4 78H-37Z',capInk,4.5);
    path('M-38 61Q-38 14 -27 6Q0 -5 27 6Q38 14 38 61Q0 65 -38 61Z',uniform,4.6);
    if(f>.1)local(31*s,0,0,()=>{
      ctx.scale(f,1);
      path('M0 14V56',null,2.5);
      for(const h of [28,42])oval(-5,h,2.3,2.3);
      path('M-20 4L-9 20L0 11L10 20L20 4',uniform,3.2);
    });
    else path('M-20 6Q0 15 20 6',null,2.6);
    for(const side of [-1,1]){
      const visible=f*.82-side*s*.58;
      if(visible<=0)continue;
      local(21*side*f+28*s,34,0,()=>{
        ctx.scale(Math.min(1,visible*1.3),1);
        if(side<0)badge(0,0,.68);
        else path('M-10 -6H10V6L0 10L-10 6ZM-10 -5L0 0L10 -5',null,2.6);
      });
    }
    path('M-37 55Q0 58 37 55V65Q0 68 -37 65Z',ink,3);
    if(f>.08)local(35*s,60,0,()=>{
      ctx.scale(f,1);rect(-9,-6,18,13,3,gold,2.8);rect(-4,-2,8,5,1,ink,0);
    });
    ctx.restore();
  }
  function sleeve(side,angle,swing,bend,grip){
    const f=Math.cos(angle),s=Math.sin(angle);
    const shoulder=side*(32*f-7*s),spread=-side*.38*f;
    local(shoulder,14,spread+s*swing,()=>{
      path('M0 10V34',null,13);
      local(0,32,bend,()=>{
        path('M0 -2V25',null,13);
        local(0,26,0,()=>{
          ctx.scale(Math.abs(f)<.2?Math.sign(s):-side*Math.sign(f),1);
          hand(0,0,0,grip);
        });
      });
      path('M-12 4Q-6 -8 4 -6Q14 -6 14 8L14 24L-12 24Z',uniform,4.3);
      path('M-11 17L13 17',null,2.2);
    });
  }
  // Rear push-off keeps the toe anchored, with the ankle behind the
  // shoe. The visible tread replaces part of the upper instead of adding length.
  function rearStep(lift){
    const y=-9-8*lift;
    path('M-13 -38Q0 -41 13 -38Q12 -29 17 -22Q21 -14 18 -2Q0 0 -18 -2Q-21 -14 -17 -22Q-12 -29 -13 -38Z',milk,3.3);
    path('M-18 '+y+'Q0 '+(y-4)+' 18 '+y,null,2);
    const d=-2-lift*8;
    path('M-17 '+d+'Q0 '+(d-5*lift)+' 17 '+d+'L17 -2H-17Z','#dfaa62',2.4);
    if(lift>.4)for(const x of [-10,0,10])path('M'+(x-3)+' -4l6 '+(-4*lift),null,1.45);
  }
  function strideFoot(side,view,roll){
    local(0,0,0,()=>{
      ctx.scale(view===0||view===4?side:1,1);
      if(view===4&&roll>.05){rearStep(roll);return}
      const pivot=roll>0?[15,29,38,27,16][view]:-13;
      ctx.translate(pivot,0);ctx.rotate((view===0?.08:.36)*roll);ctx.translate(-pivot,0);
      castShoe(ctx,milk,ink,0,.94,view);
    });
  }
  function officer(t,dir,action,amount=1,watch=0){
    const a=dir*TAU/8,s=Math.sin(a),f=Math.cos(a);
    const view=Math.round(Math.acos(Math.max(-1,Math.min(1,f)))*4/Math.PI);
    const run=action==='Run',walk=run||action==='Walk',car=action==='Car',talk=action==='Talk';
    const phase=t*TAU*(run?2.18:1.32),pulse=Math.sin(phase),swing=Math.cos(phase);
    const step=car?Math.sin(amount*Math.PI):0,duck=car?1-amount:0;
    const breath=Math.sin(t*2.65),bob=walk?Math.abs(pulse)*(run?8:4):0;
    const crouch=1-ramp(amount,0,.38);
    const y=149+32*crouch+17*duck-3*step+1.1*breath-bob;
    const x=122-5*duck+4*watch;
    const near=s<0?1:-1;
    const blink=1-ramp(Math.min(Math.abs(t%4-3.15),Math.abs(t%4-.94)),0,.094);
    const speech=talk?Math.max(0,Math.sin(t*16)+.18*Math.cos(t*27)):0;
    for(const j of [-near,near]){
      const stride=walk?-j*swing:0,air=walk?Math.max(0,j*pulse):0;
      const fx=x+j*(22*f-5*s)+s*stride*(run?36:25)-step*14;
      const fy=294-(run?32:17)*air-(j===-1?step*16:0);
      const knee=(fx+x+j*17*f)/2+s*(air*16+duck*12)+j*duck*9;
      const leg='M'+(x+j*17*f)+' '+(y+65)+' L'+knee+' '+((y+65+fy-23)/2-5*air)+' L'+fx+' '+(fy-20);
      path(leg,null,16);path(leg,null,8,capInk);
      local(fx,fy,0,()=>{
        if(s<-.01)ctx.scale(-1,1);
        strideFoot(j,view,air*(.38-1.42*stride)+step*.24);
      });
    }
    local(x,y,(run?.12:0)*s-.09*step+.05*watch,()=>{
      // Fold at the hips as he slips under the roof. Keep the shoe pivots fixed.
      if(crouch){ctx.translate(0,76);ctx.scale(1,1-.52*crouch);ctx.translate(0,-76)}
      function arm(j){
        const gesture=talk&&j===-1?.55+.25*Math.sin(t*4):0;
        const reach=car&&j===-1?step:0;
        const drive=walk?-j*swing*(run?1:.68):0;
        sleeve(j,a,drive+.48*reach,-s*(run?1.02:.12)-j*(gesture+.5*reach+.06*breath),run||reach>.62);
      }
      arm(-near);
      const profile=Math.abs(s)>.25&&f>-.5;
      if(!profile)arm(near);
      jacket(a);
      if(profile)arm(near);
      local(watch*4,-2+breath*.8+speech*1.7,.22*watch-.12*duck+.025*breath,()=>{
        if(crouch)ctx.scale(1,1-.18*crouch);
        cupHead(t,a+watch*.49,blink,speech);
      });
    });
  }
  function drawCop(t){
    const out=outside(t);
    if(!out)return;
    const look=ramp(t,2.75,3.64)*(1-ramp(t,4.92,5.32));
    const turn=ramp(t,4.96,5.54);
    officer(t,1.55*(1-ramp(out,.28,.94))*(1-2*turn)+.32*look,'Car',out,look);
  }
  // Rehearse the live rig without starting a mission or rewinding the intro.
  function review(panel,buttons){
    function button(parent,name,fn){
      const b=document.createElement('button');
      b.type='button';b.className='go';b.textContent=name;b.onclick=fn;
      b.style.minHeight='36px';parent.appendChild(b);return b;
    }
    let stage,raf;
    const open=button(buttons,'Coffee Cop',()=>{
      if(stage?.isConnected){close();return}
      stage=document.createElement('section');
      const controls=document.createElement('div');
      controls.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center';
      const canvas=document.createElement('canvas');
      canvas.width=720;canvas.height=660;
      canvas.style.cssText='display:block;width:100%;height:min(43vh,310px);object-fit:contain';
      const g=canvas.getContext('2d');
      g.scale(2,2);g.lineCap=g.lineJoin='round';
      const title=document.createElement('h3');
      title.textContent='Coffee Cop';
      stage.append(title,canvas,controls);
      // Cut the glass out on a separate layer so the officer shows through.
      const doorArt=document.createElement('canvas');
      doorArt.width=328;doorArt.height=428;
      const original=ctx;ctx=doorArt.getContext('2d');
      ctx.scale(2,2);ctx.lineJoin=ctx.lineCap='round';drawDoor();ctx=original;
      let dir=0,action='Idle',elapsed=0,paused=false,then=performance.now();
      const views=['Front','¾ right','Right','Rear right','Back','Rear left','Left','¾ left'];
      const turn=delta=>{dir=(dir+delta+8)%8;update()};
      const prev=button(controls,'←',()=>turn(-1));
      prev.setAttribute('aria-label','Previous angle');
      const label=document.createElement('strong');
      label.style.cssText='min-width:92px;text-align:center';controls.appendChild(label);
      const next=button(controls,'→',()=>turn(1));
      next.setAttribute('aria-label','Next angle');
      const pause=button(controls,'Pause',()=>{paused=!paused;pause.textContent=paused?'Play':'Pause'});
      const actions=controls.cloneNode(false);
      actions.style.marginTop='8px';stage.appendChild(actions);
      const options=['Idle','Walk','Run','Talk','Car'].map(name=>button(actions,name,()=>{
        action=name;elapsed=0;paused=false;pause.textContent='Pause';update();
      }));
      function update(){
        label.textContent=action==='Car'?'Patrol door':views[dir];
        prev.disabled=next.disabled=action==='Car';
        for(const b of options){
          const active=b.textContent===action;
          b.setAttribute('aria-pressed',String(active));
          b.style.background=active?'#a4cf99':'';
        }
      }
      function loop(now){
        if(!stage.isConnected||panel.style.display!=='block'){close();return}
        if(!paused)elapsed+=Math.min(.1,(now-then)/1000);
        then=now;
        const saved=ctx;
        ctx=g;g.clearRect(0,0,360,330);
        if(action==='Car'){
          const t=1.52+elapsed%4.65,out=outside(t);
          const swing=ramp(t,1.55,2.22)*(1-ramp(t,5.63,6.09));
          local(-40+150*out,14,0,()=>drawCop(t));
          local(16,96,0,()=>{g.scale(1-.24*swing,1);g.drawImage(doorArt,0,0,164,214)});
        }else local(58,14,0,()=>officer(elapsed,dir,action));
        ctx=saved;
        raf=requestAnimationFrame(loop);
      }
      buttons.after(stage);open.textContent='Close Coffee Cop';update();
      raf=requestAnimationFrame(loop);stage.scrollIntoView({block:'nearest'});
    });
    function close(){
      cancelAnimationFrame(raf);stage.remove();open.textContent='Coffee Cop';
    }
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
  return {frame,stop,reset,reserve,review};
})();
