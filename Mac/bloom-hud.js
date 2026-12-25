// Shared navigation and speech for anyone wearing the shoes. Keep the normal stop
// button and mission text in the accessibility tree.
const shoePatience=12;
function shoeWarning(e,dest,dt){
  if(tasksPanel.style.display!=='block'&&!mapBox.classList.contains('big'))e.time+=dt;
  const a=Math.atan2(P.x-dest.x,P.z-dest.z)-P.yaw;
  const bearing=Math.atan2(Math.sin(a),Math.cos(a));
  e.direction=Math.abs(bearing)>2.45?'Turn around':Math.abs(bearing)<.34?'Straight ahead':bearing>0?'Turn left':'Turn right';
  return e.time>=shoePatience&&P.grounded;
}
function shoeLanding(){
  let best=-Infinity,spot;
  for(const offset of [.81,-.81,.38,-.38,0,1.3,-1.3]){
    const yaw=P.yaw+offset,x=P.x-1.17*Math.sin(yaw),z=P.z-1.17*Math.cos(yaw);
    const score=(blocked(x,z,.23)?-10:0)+(isRoad(x,z)?-2:0)-Math.abs(.8-Math.abs(offset));
    if(score>best){spot={x,z,yaw};best=score}
  }
  return spot;
}
function walkAway(u,dt){
  const x=u.x-dt*Math.sin(u.yaw),z=u.z-dt*Math.cos(u.yaw);
  if(blocked(x,z,.22)||(!isRoad(u.x,u.z)&&isRoad(x,z)))u.yaw+=Math.PI/2;
  else{u.x=x;u.z=z}
}
function bloomRunHUD(){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
  canvas.id='bloomRunHUD';canvas.hidden=true;
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10';
  const css=document.createElement('style');
  css.textContent=`
  body.bloomRace #mHud{top:var(--ui-top);left:auto;right:var(--ui-side);transform:none;min-width:0;width:36px;height:36px;border:none;padding:0;background:none}
  body.bloomRace #mHud :is(.t,b){position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
  body.bloomRace #mHud .x{inset:0;width:36px;height:36px;font-size:17px}
  body.bloomRace :is(#mapBox,#dayClock,.previewTool){visibility:hidden!important}
  @media(max-width:620px){body.bloomRace #coinCount{visibility:hidden!important}}
  `;
  document.head.appendChild(css);document.body.appendChild(canvas);
  const ink='#211e1c',paper='#fff5df',gold='#ffcc46',mint='#90ddc2';
  // Hand-lettered like the opening tag, with a kicked baseline and ink shadow.
  const nums=[
    'M-14 -9 L4 -22 L-2 21 M-13 22 L12 19',
    'M-15 -11 C-12 -28 18 -27 13 -9 Q11 0 -16 21 Q2 15 16 20',
    'M-14 -14 Q-4 -24 14 -21 L-5 -2 C17 -10 22 14 3 20 Q-10 25 -16 15'
  ].map(d=>new Path2D(d));
  const crown=new Path2D('M-12 1L-16 -12L-6 -6L0 -17L6 -6L16 -13L12 1Q0 -1 -12 1Z');
  function pen(path,color,width){g.strokeStyle=color;g.lineWidth=width;g.stroke(path)}
  function fill(path,color){g.fillStyle=color;g.fill(path)}
  const plate=new Path2D('M-141 -16 Q-82 -24 132 -23 L118 22 Q40 17 -139 26 L-130 14Z');
  function badge(lap,fraction,s,pop){
    g.save();g.translate(innerWidth/2,40+45*s+8*s*pop);g.scale(s,s);
    fill(plate,ink);pen(plate,ink,6);
    g.save();g.rotate(-.07);g.font='italic 900 25px system-ui';g.fillStyle=paper;g.fillText('LAP',-100,-3);g.restore();
    for(let i=0;i<3;i++){
      const active=lap===i,done=i<lap;
      g.save();g.translate(-40+i*65,0);
      if(active){
        const k=1.05+.18*pop;
        g.scale(k,k);g.rotate(-.09);
        g.save();g.translate(0,-29);g.rotate(-.13);pen(crown,ink,5);fill(crown,gold);g.restore();
      }else g.scale(.74,.74);
      g.transform(1,0,-.105,1,0,-2);
      g.save();g.translate(0,5);pen(nums[i],'#100f0f',19);g.restore();
      pen(nums[i],ink,18);pen(nums[i],active?gold:done?mint:'#aaa396',10);
      if(done)pen(new Path2D('M13 12l7 8 14 -21'),mint,5);
      g.restore();
    }
    const stroke=new Path2D('M-126 36Q-17 28 111 31');
    pen(stroke,ink,10);pen(stroke,'#69615b',4);
    g.setLineDash([Math.max(.01,237*fraction),300]);pen(stroke,gold,5);g.setLineDash([]);
    g.translate(116,31);g.rotate(-.09);
    for(let i=0;i<8;i++){g.fillStyle=(i+Math.floor(i/4))%2?ink:paper;g.fillRect(5*(i%4)-8,Math.floor(i/4)*5-5,5,5)}
    g.restore();
  }
  const proj=new THREE.Vector3();
  function screen(x,y,z){
    proj.set(x,y,z).project(cam);
    return [(1+proj.x)*innerWidth/2,(1-proj.y)*innerHeight/2,proj.z];
  }
  // A projected chalk line points back to the last legal position even
  // when the player is looking away. Clip the arrow above the controls.
  function guide(safe,t){
    const w=innerWidth,h=innerHeight;
    const [x,y]=screen(P.x,surfaceY(P.x,P.z)+.05,P.z);
    let [u,v,depth]=screen(safe.x,surfaceY(safe.x,safe.z)+.05,safe.z);
    if(depth>1||depth< -1){u=2*x-u;v=2*y-v}
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    if(len<18)return;
    const limit=Math.min(1,dx?(dx>0?w-24-x:24-x)/dx:Infinity,dy?(dy>0?h-26-y:Math.min(h*.35,117)-y)/dy:Infinity);
    const end=len*limit;
    if(end<20)return;
    g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
    const line=new Path2D();line.moveTo(6,0);line.lineTo(end-10,0);
    const pulse=.5-.5*Math.sin(_mT*3);
    const glow='rgb('+Math.round(51+123*pulse)+','+Math.round(219+36*pulse)+','+Math.round(119+68*pulse)+')';
    g.shadowBlur=8;g.shadowColor=glow;
    pen(line,glow,9);
    g.setLineDash([4,21]);g.lineDashOffset=-t*48;pen(line,paper,4);g.setLineDash([]);
    g.translate(end,0);
    const tip=new Path2D('M-19 -11L3 0L-19 11L-14 0Z');
    fill(tip,glow);pen(tip,glow,3);g.restore();
  }
  const remarks=[
    [[.1,'Easy on the turns, honey!'],[.55,'These shoes have some kick!']],
    [[0,'Look at us go!'],[.34,'I used to race the B41.'],[.68,'Beat it once, too.']],
    [[0,'One more, sweetheart!'],[.43,'My pearls are keeping time!'],[.84,'Bring it home, kid!']]
  ];
  let lastLap=-1,beat=0,saidAt=-10,words='',lapAt=0,wasOut=false;
  let tone='joy';
  function say(line,t,mood='joy'){words=line;saidAt=t;tone=mood}
  // Use the dialogue cloud and its nine-frame-per-second ink filter. Keep
  // the type outside the filter so the letters stay still as the ink moves.
  const speech=document.createElement('div');
  speech.id='shoeSpeech';speech.hidden=true;
  speech.style.cssText='position:fixed;pointer-events:none;z-index:11;white-space:nowrap;color:#211e1c;font:bold 17px Nunito,system-ui;text-align:center;line-height:40px';
  speech.innerHTML='<svg aria-hidden="true" style="position:absolute;inset:0;overflow:visible;filter:url(#bubBoil)"><path stroke="#211e1c" stroke-width="3" stroke-linejoin="round"/></svg><span style="position:relative"></span>';
  document.body.appendChild(speech);
  const cloud=speech.querySelector('svg'),outline=speech.querySelector('path'),copy=speech.querySelector('span');
  // D: blunt, irregular points with a low tail and three little alarm rays.
  // Leave a clear band through the middle for one line of type.
  function worriedD(w){
    const x=w/2;
    let path='M2 3 L28 5 Q30 5 31 -6';
    const n=Math.max(3,Math.round((w-62)/34));
    for(let i=0;i<n;i++){
      const end=31+(w-62)*(i+1)/n;
      path+=' L'+(end-(w-62)/n*.48)+' '+(3+i%2)+' L'+end+' '+(-7+i%3);
    }
    path+=' L'+(w-29)+' 5 L'+(w-2)+' 2 L'+(w-13)+' 19 L'+(w-1)+' 32 L'+(w-24)+' 35 L'+(w-23)+' 46';
    for(const sign of [1,-1]){
      const start=sign>0?w-23:x-9,finish=sign>0?x+9:23;
      const count=Math.max(1,Math.round((start-finish)/38));
      for(let i=0;i<count;i++){
        path+=' L'+(start-(start-finish)*(i+.5)/count)+' '+(36-i%2)+' L'+(start-(start-finish)*(i+1)/count)+' '+(46+i%2);
      }
      if(sign>0)path+=' L'+x+' 56 L'+(x-9)+' 44';
    }
    const rays=w-21;
    return path+' L24 35 L1 36 L13 20 Z M'+rays+' -2 l2 -15 6 1 -6 14Z m8 0 l9 -14 5 5 -12 11Z m9 4 l13 -8 3 6 -15 5Z';
  }
  let width=0,burst=false;
  const moods={calm:paper,joy:mint,guide:gold,worried:gold,frustrated:'#ff9276'};
  function speak(text,mood,k=1){
    const w=innerWidth,h=innerHeight;
    cam.updateMatrixWorld();
    const s=Math.min(1,(w-30)/306,h/400);
    const top=screen(P.x,P.y+1.58,P.z)[1];
    const y=Math.max(46+86*Math.min(1.15,(w-112)/284,h/510)+22*s,Math.min(h*.41,top-42*s));
    const worried=mood==='worried'||mood==='frustrated';
    if(copy.textContent!==text||worried!==burst){
      burst=worried;
      copy.textContent=text;
      g.font='bold 17px Nunito,system-ui';
      width=Math.ceil(g.measureText(text).width)+(burst?56:36);
      speech.style.width=width+'px';
      cloud.setAttribute('width',width);cloud.setAttribute('height',58);
      outline.setAttribute('stroke-width',burst?4:3);
      outline.setAttribute('d',burst?worriedD(width):bubbleD(width,52,true));
    }
    outline.setAttribute('stroke',burst?moods[mood]:ink);
    outline.setAttribute('fill',moods[mood]);
    const scale=Math.min(s*k,(innerWidth-88)/width);
    const margin=width*scale/2+44;
    const crown=globalThis.BLOCK_STORY?.marching&&mCompass.style.display!=='none'
    const left=crown?mCompass.getBoundingClientRect().left-16-width*scale/2:Infinity
    const x=clamp(Math.min(left,screen(P.x,P.y+1.4,P.z)[0]),margin,innerWidth-margin);
    speech.style.left=(x-width/2)+'px';speech.style.top=(y-20)+'px';
    speech.style.transform='scale('+scale+')';
    speech.hidden=false;
  }
  function draw(lap,progress,e,safe,t){
    const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';
    const fraction=Math.min(1,Math.abs(progress)/TAU);
    if(lap!==lastLap){lastLap=lap;beat=0;lapAt=t}
    const cues=remarks[lap]||[];
    if(e){
      if(e.time>=.5){words='';wasOut=true;}
      if(e.time>.5)guide(safe,t);
    }else if(wasOut){
      wasOut=false;say('There we go!',t);
    }else if(beat<cues.length&&fraction>=cues[beat][0]&&t-saidAt>3.6){
      say(cues[beat][1],t,lap===1&&beat===1?'calm':'joy');beat++;
    }
    const s=Math.min(1.15,(w-112)/284,h/510);
    if(lap>=0)badge(lap,fraction,s,Math.sin(Math.PI*Math.min(1,(t-lapAt)/.44)));
    const elapsed=t-saidAt;
    const line=!e?words:e.time<.5?'':e.time<3?
      (e.lines?.[0]||(lap<0?'Sonny, the crosswalk!':'We’re off the track!')):
      e.time<9?e.direction+' to get back!':e.time<10.5?(e.lines?.[1]||'Sonny, this isn’t working.'):(e.lines?.[2]||'I’m on my own.');
    if(line&&(e||elapsed<2.6)){
      const mood=!e?tone:e.time>=9?'frustrated':'worried';
      speak(line,mood,e?1:Math.min(1,.74+elapsed*2.4,(2.6-elapsed)*6));
    }else speech.hidden=true;
  }
  return {draw,speak,hush(){speech.hidden=true},show(on,race=true){
    document.body.classList.toggle('bloomRace',on&&race);canvas.hidden=!on;
    if(!on){speech.hidden=true;lastLap=-1;words='';wasOut=false;saidAt=-10;canvas.width=canvas.height=1}
  }};
}

const runHUD=bloomRunHUD();
