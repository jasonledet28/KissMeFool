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
  // Match the shared rig: both profile thumbs follow the heading. The inside
  // fist has its thumb on the opposite edge of the drawing from the open hand.
  function wristSign(f,s,side,inside=false){
    const palm=Math.abs(f)<.2?Math.sign(s):-side*Math.sign(f);
    return inside?-palm:palm;
  }
  function hand(x,y,r,grip=false){
    local(x,y,r,()=>{
      ctx.scale(1.32,1.32);
      if(grip==='outside'){
        if(!globalThis.castArt?.paint(ctx,'Hands/Outside-Grab',milk,ink,3.6,1.8)){
          path('M-10 -5 Q-9.5 -7 -6 -8 L-2 -11 Q2 -13 4 -9 Q12 -10 10 -3 Q13 0 10 4 Q11 11 2 10 L-4 9 Q-9 8 -10 5',milk,3.6);
        }
        return;
      }
      if(globalThis.castArt?.paint(ctx,grip?'Hands/Grip':'Hands/Open',milk,ink,3.6,1.8))return;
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
  function cupHead(t,angle,blink,speech,keepCapInFront){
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
    const far=!keepCapInFront&&s>.35;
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
          ctx.scale(wristSign(f,s,side,grip),grip?-1:1);
          hand(0,0,0,grip);
        });
      });
      path('M-12 4Q-6 -8 4 -6Q14 -6 14 8L14 24L-12 24Z',uniform,4.3);
      path('M-11 17L13 17',null,2.2);
    });
  }
  // The heel seam rises while the toe stays anchored in the same outline.
  function rearStep(lift){
    if(globalThis.castArt?.paint(ctx,5,milk,ink,0,0,lift))return;
    const y=-9-8*lift;
    path('M-13 -38Q0 -41 13 -38Q12 -29 17 -22Q21 -14 18 -2Q0 0 -18 -2Q-21 -14 -17 -22Q-12 -29 -13 -38Z',milk,3.3);
    path('M-18 '+y+'Q0 '+(y-4)+' 18 '+y,null,2);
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
        cupHead(t,a+watch*.49,blink,speech,car);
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
  function review(panel,buttons,artist=false){
    function button(parent,name,fn){
      const b=document.createElement('button');
      b.type='button';b.className='go';b.textContent=name;b.onclick=fn;
      b.style.minHeight='36px';parent.appendChild(b);return b;
    }
    let stage,raf;
    const name=artist?'Graffiti Kid':'Coffee Cop';
    const open=button(buttons,name,()=>{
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
      title.textContent=name;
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
      const options=(artist?['Idle','Walk','Run','Spray','Intro']:['Idle','Walk','Run','Talk','Car']).map(name=>button(actions,name,()=>{
        action=name;elapsed=0;paused=false;pause.textContent='Pause';update();
      }));
      function update(){
        const fixed=['Car','Spray','Intro'].includes(action);
        label.textContent=action==='Car'?'Patrol door':fixed?action:views[dir];
        prev.disabled=next.disabled=fixed;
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
        if(artist){
          local(action==='Spray'||action==='Intro'?3:44,34,0,()=>{
            const scale=action==='Spray'||action==='Intro'?.81:.9;
            g.scale(scale,scale);
            if(action==='Intro')drawKid(elapsed%7.8);
            else if(action==='Spray')drawKid(3.6+elapsed%2.45);
            else graffitiKid(elapsed,dir*TAU/8,action,elapsed*TAU*(action==='Run'?3.25/1.12:1.64/.81),action==='Idle'?0:1);
          });
        }else if(action==='Car'){
          const t=1.52+elapsed%4.65,out=outside(t);
          const swing=ramp(t,1.55,2.22)*(1-ramp(t,5.63,6.09));
          local(-40+150*out,14,0,()=>drawCop(t));
          local(16,96,0,()=>{g.scale(1-.24*swing,1);g.drawImage(doorArt,0,0,164,214)});
        }else local(58,14,0,()=>officer(elapsed,dir,action));
        ctx=saved;
        raf=requestAnimationFrame(loop);
      }
      buttons.after(stage);open.textContent='Close '+name;update();
      raf=requestAnimationFrame(loop);stage.scrollIntoView({block:'nearest'});
    });
    function close(){
      cancelAnimationFrame(raf);stage.remove();open.textContent=name;
    }
  }
  // Approach from the left sidewalk, cross behind the rear bumper, then
  // crouch in the opposite lane. Drive the feet from actual street distance.
  const tagStart=4.22,tagEnd=5.54,leave=5.84,tagX=8.65,tagZ=1.84;
  const kidScale=1/297,tagScale=.0038,tagOffset=.72;
  const sprayProgress=t=>ramp(t,tagStart,tagEnd);
  function kidRoute(t){
    const remaining=Math.max(0,4.06-t);
    const walk=Math.min(6.84,1.64*(remaining<.28?remaining*remaining/.56:remaining-.14));
    const run=Math.max(0,t-leave),travel=3.65*(run<.22?run*run/.44:run-.11);
    // Clear the gutter first, then turn between the curb fixtures and stoops.
    const radius=.76,straight=SW_OFF_S+.11-tagZ-radius,arc=Math.max(0,travel-straight),turn=Math.min(Math.PI/2,arc/radius);
    const u=clamp(walk/2.85,0,1);
    return {x:tagX+1.1*ease(u)+radius*(1-Math.cos(turn))+(arc-radius*turn),
      z:tagZ-walk+Math.min(straight,travel)+radius*Math.sin(turn),walk,travel,
      angle:Math.PI/2-Math.atan(6*1.1*u*(1-u)/2.85)+turn};
  }
  function kidHead(a,blink){
    const f=Math.cos(a),s=Math.sin(a),side=Math.sign(s)||1;
    const back=ramp(-f,.001,.7);
    oval(0,0,62,58,back?ink:milk,6);
    if(back&&back<1){
      // Gradually lose the cheek behind the ear as the head leads the turn.
      const edge=-43+103*back;
      local(0,0,0,()=>{
        ctx.scale(side,1);
        ctx.beginPath();ctx.ellipse(0,0,59,55,0,0,TAU);ctx.clip();
        path('M'+edge+' -28q-4 22 6 37l7 -6q-5 27 12 55H70V-28Z',milk,0);
      });
    }
    // Hair wraps around the nape. Keep the hat's sewn patch on the front.
    if(f<-.3){
      local(-10*s,0,0,()=>{
        path('M-29 45Q-21 49 -14 41Q-3 51 9 42Q16 47 24 46Q1 63 -29 45Z',milk,0);
        path('M-37 5Q-39 13 -35 18M-30 6L-29 12',null,3,'#524239');
      });
    }else{
      for(const j of [-1,1])if(j*s<.25){
        local(j*(53-10*Math.abs(s)),-9,0,()=>{
          ctx.scale(j,1);
          path('M-13 -17Q-12 8 -5 14L0 6L8 21Q21 5 10 -17Z',ink,2);
        });
      }
      // Carry the dark hair down behind the ear and into the nape in profile.
      if(Math.abs(s)>.32)local(0,0,0,()=>{
        ctx.scale(side,1);
        ctx.beginPath();ctx.ellipse(0,0,62,58,0,0,TAU);ctx.clip();
        const temple=-55+52*ramp(Math.abs(s),.32,1);
        const fringe=ramp(Math.abs(s),.76,1)*(1-ramp(-f,0,.3));
        if(fringe>0)local(temple-4,-24,0,()=>{
          ctx.scale(fringe,fringe);
          path('M0 -6H39Q37 14 28 30Q24 15 0 8Z',ink,1);
        });
        path('M-68 -29H'+temple+'q2 18 -5 32l-7 -9q-2 26 -12 39l-5 -7q-3 15 -10 21H-68Z',ink,1);
      });
      const profile=f<.28;
      for(const j of [-1,1])if(!profile||j===-side){
        oval((46+31*back)*s+j*19*Math.max(0,f),4,6.4,11-9*blink);
        if(j*s<.2&&back<.2)oval(38*s+j*32,20,7,4,'#edaa81');
      }
      local((49+33*back)*s,24,0,()=>{
        ctx.scale((.53+.47*f)*side,1);
        path('M-12 0Q-2 11 12 -3',null,3.8);
      });
    }
    for(const j of [-1,1])if(j*s<.18){
      local(j*(61-(48-30*back)*Math.abs(s)),6,0,()=>{
        ctx.scale(j,1);
        path('M-4 -9C12 -18 14 11 -4 10',milk,4);
        if(f>=-.001)path('M-1 0Q5 -4 3 3',null,2);
      });
    }
    local(0,-35,-.065*f,()=>{
      path('M-61 2Q-61 -51 -8 -54Q48 -60 60 -3Z',red,5.8);
      for(let j=-1;j<=1;j++)path('M'+(j*22-3)+' -32l3 16',null,2.7);
      path('M-67 -8Q-67 -15 -56 -16Q1 -22 58 -14Q68 -13 67 -4L66 8Q65 16 54 15Q-6 9 -57 15Q-68 16 -67 6Z',red,5.6);
      if(f>.08)local(54*s+8*f,-1,0,()=>{
        ctx.scale(.48+.52*f,1);rect(-14,-10,28,20,3,milk,2.7);
        path('M-7 -4L-4 0L0 -6L4 0L8 -4L6 4H-5Z',ink,1);
      });
    });
  }
  function kidJacket(a){
    const f=Math.cos(a),s=Math.sin(a),w=.72+.28*Math.abs(f);
    local(0,0,0,()=>{
      ctx.scale(w,1);
      path('M-37 -6H37L38 20H4L0 15L-4 20H-38Z',ink,5);
      path('M-43 2Q-41 -78 -3 -78Q38 -79 43 2Q10 10 -43 2Z',mint,6);
      path('M-41 -6Q0 1 41 -6',null,2.8);
      if(f>.15)local(27*s,0,0,()=>{
        ctx.scale(f,1);
        path('M-25 -12L-15 -26H15L25 -12M-6 -56L-9 -36M6 -56L9 -39',null,3);
        for(const j of [-1,1])path('M'+(j*28)+' -57l'+(j*4)+' 24',null,7);
      });
    });
  }
  function kidPack(a){
    const f=Math.cos(a),s=Math.sin(a);
    local(-36*s,-28,.09*s,()=>{
      ctx.scale(.5+.5*Math.abs(f),1);
      rect(-34,-35,68,67,17,red,6);
      if(f<-.1){
        rect(-25,-1,50,25,7,red,3.5);
        path('M-22 6H21M13 6V12',null,2.4);
        oval(0,-17,10,10,gold,3);
        path('M-4 -17L0 -21L4 -17L0 -13Z',ink,1.6);
      }else path('M-19 -10V12',null,4);
    });
    local(-28*s,-61,0,()=>{oval(0,0,35-8*Math.abs(s),15,mint,5)});
  }
  // Angle in radians from front through right to back. The can stays in his right hand.
  function graffitiKid(t,a,action,phase,weight=1,crouch=0,look=a){
    const f=Math.cos(a),s=Math.sin(a),near=s<0?1:-1;
    const running=action==='Run',sweep=sprayProgress(t),reach=crouch*(2*sweep-1);
    const view=Math.round(Math.acos(clamp(f,-1,1))*4/Math.PI);
    const swing=Math.cos(phase)*weight,breath=Math.sin(t*3);
    const dip=29*crouch+weight*(running?7*Math.cos(2*phase):4*Math.sin(2*phase))+(1-weight)*breath;
    const lean=(.035+.13*running*weight+.33*crouch+.09*reach)*s;
    const hip=150+12*reach+3*swing*f;
    for(const j of [-near,near]){
      const stride=j*swing,air=Math.max(0,-j*Math.sin(phase))*weight;
      const lift=air*(running?34:18)+(running?6*weight*Math.max(0,Math.cos(phase*2)):0);
      const fx=150+j*23*f+s*(stride*(running?48:36)-6+j*10*(1-weight)*(1-crouch)+(j<0?-33:16)*crouch);
      const fy=309-lift+f*(5*stride-j*s*6);
      const knee=(fx+hip+j*18*f)/2+s*(air*(running?27:17)+crouch*20);
      path('M'+(hip+j*18*f)+' '+(224+dip)+'L'+knee+' '+(257+dip*.55-lift*.6)+'L'+fx+' '+(fy-19),null,12);
      local(fx,fy,0,()=>{
        const flip=s<-.1?-1:1;
        ctx.scale(.9*flip,.9);
        strideFoot(j,view,air*(.6-stride*.8)-.34*Math.max(0,stride));
      });
    }
    local(hip,213+dip,lean,()=>{
      function arm(j){
        const can=j===-1,base=j*34*f-6*s;
        const drive=j*swing*(running?.93:.67);
        const trail=can?.51:-.58*(1-weight)*s**6;
        const pump=drive*f*(can?.18:.29);
        const rot=-j*.4*f+pump+s*(drive-trail)+(can?-.86-.43*reach:.8)*crouch;
        const bend=-s*(running?.97*weight:can?.32:.09)*(1-crouch)+pump;
        const elbow=27+drive*f*(can?8:12)-(running&&j!==near?12*weight*s*s:0);
        local(base,-44,rot,()=>{
          path('M0 0V30',null,23);path('M0 0V30',null,13,mint);
          local(0,30,bend,()=>{
            path('M0 0V'+elbow,null,22);path('M0 0V'+elbow,null,12,mint);
            path('M-8 '+(elbow-8)+'H8',null,3);
            if(!can){
              // Relax the wrist below the bag so the forward thumb clears the shorts.
              const sign=wristSign(f,s,j),relax=s*s*(1-weight)*(1-crouch);
              ctx.scale(sign,1);
              hand(-3*relax,elbow+4+7*relax,-sign*(lean+rot+bend)*.7*relax);
              return;
            }
            const x=hip+base*Math.cos(lean)+44*Math.sin(lean)-57*Math.sin(lean+rot);
            const y=213+dip+base*Math.sin(lean)-44*Math.cos(lean)+57*Math.cos(lean+rot);
            const target=150+(tagOffset+(sweep-.5)*256*tagScale)/kidScale;
            const aim=Math.atan2(target-x,y-309);
            const tilt=(1-crouch)*(.18*s+.17*drive)+crouch*(aim<0?aim+TAU:aim);
            local(0,elbow,tilt-lean-rot-bend,()=>{
              if(crouch&&t>tagStart&&t<tagEnd){
                const length=Math.hypot(target-x,309-y);
                for(let i=0;i<24;i++){
                  const k=(i*.37+t*3.9)%1;
                  oval(Math.sin(i*17)*k*13,-36-(length-36)*k,4-k*2,4-k*2,i%4?gold:mint);
                }
              }
              rect(-11,-28,22,54,5,gold,4.5);rect(-8,-35,15,9,2,ink,2);
              rect(-14,-29,28,8,4,milk,3);
            });
            // Keep the wrist aligned with the sleeve while the can tilts.
            const outside=s>=-.001;
            local(0,elbow+1,0,()=>{
              ctx.scale(f<-.2?-1:1,outside?1:-1);
              hand(0,0,outside?Math.PI/2:0,outside?'outside':true);
            });
          });
        });
      }
      arm(-near);
      if(f>=-.001)kidPack(a);
      kidJacket(a);
      if(f<-.001)kidPack(a);
      arm(near);
      const blink=1-ramp(Math.abs(t-3.86),0,.09);
      local(0,-108,-.06*s+.016*swing+.12*crouch,()=>kidHead(look,blink));
    });
  }
  function drawKid(t){
    const {angle,walk,travel}=kidRoute(t),run=t>leave;
    const crouch=ramp(t,3.78,tagStart)-ramp(t,tagEnd,leave);
    const phase=(run?travel/.56:-walk/.405)*Math.PI*(.0046/kidScale);
    const look=kidRoute(t+.09).angle;
    graffitiKid(t,angle,run?'Run':'Walk',phase,ease((walk+travel)/.25)*(1-crouch),crouch,look);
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
  function releasePatrol(){
    if(patrol){
      patrol.m.visible=patrol.m.userData.shadow.visible=false;
      const paint=patrol.m.getObjectByName('Patrol door paint')
      if(paint)paint.visible=true
      patrol.awayT=FOLLOW.ends;patrol=null;
    }
    release(cop);release(door);cop=door=null;
  }
  function stop(){
    releasePatrol();release(kid);kid=null;lastFrame=-1;
  }
  function reset(){stop();release(paint);paint=null}
  function runKid(t){
    const route=kidRoute(t);
    if(route.x>=40){release(kid);kid=null;return}
    kid.visible=streetPresence(kid,ramp(t,-.76,-.23)*(1-ramp(route.x,31,40)));
    if(!kid.visible)return;
    placeOnStreet(kid,route.x,route.z);
    // Share the car vignette's exact path and spray timing with the 3D pass.
    kid.userData.corner3={yaw:route.angle-Math.PI/2,run:t>leave,
      phase:(t>leave?route.travel/.56:-route.walk/.405)*Math.PI,
      weight:ease((route.walk+route.travel)/.25),
      dip:ramp(t,3.78,tagStart)-ramp(t,tagEnd,leave),
      spray:t>tagStart&&t<tagEnd,sweep:sprayProgress(t)};
    const tick=Math.floor(t*24);
    if(tick===kid.userData.drawTick)return;
    redraw(kid,time=>local(0,25,0,()=>drawKid(time)),t);
    kid.userData.drawTick=tick;
  }
  function frame(time){
    // Roll in at the end of the existing Brooklyn reveal. Never wait for a tap.
    const t=time-openAt-1.28;
    if(t< -1.65)return;
    if(t>=8){
      if(patrol)releasePatrol();
      if(kid)runKid(t);
      return;
    }
    if(!cop){
      cop=card('Coffee Cop',240,310,122,294,.00505,.47,2);
      door=card('Patrol door',164,214,5,209,.0051);
      door.material.side=THREE.DoubleSide;
      redraw(door,drawDoor,0);

      kid=card('Graffiti kid',448,390,150,334,kidScale,.42,2);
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
    const doorPaint=car.getObjectByName('Patrol door paint');
    if(doorPaint)doorPaint.visible=!door.visible;
    door.position.copy(car.position);
    door.position.x-=.82;door.position.y+=.24;door.position.z+=design.W/2.8-.035;
    door.rotation.y=-1.24*swing;
    cop.visible=out>0;
    cop.position.copy(car.position);
    cop.position.x-=.25;
    cop.position.z+=design.W/2.8-.39+1.24*out;
    cop.position.y=surfaceY(cop.position.x,cop.position.z)+.008;
    if(cop.visible)cop.userData.corner3={out,look:ramp(t,2.75,3.64)*(1-ramp(t,4.92,5.32)),turn:ramp(t,4.96,5.54)};
    runKid(t);
    const tick=Math.floor(t*24);
    if(tick===lastFrame)return;
    lastFrame=tick;
    if(cop.visible)redraw(cop,drawCop,t);
    if(t>=tagStart&&!paint){
      paint=card('Street crown',256,256,128,128,tagScale);
      placeOnStreet(paint,tagX-.16,tagZ+tagOffset);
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
    if(paint&&t<tagEnd+.35)redraw(paint,drawTag,sprayProgress(t));
  }
  // Release the reserved traffic gap as soon as the cruiser has passed.
  I.wireTraffic=()=>I.hold&&I.cam.t<openAt+1.28+8;
  I.cornerCast=()=>[cop,kid];
  return {frame,stop,reset,reserve,review};
})();
