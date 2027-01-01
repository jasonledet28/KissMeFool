// Jo's follow-up visits use the same shoes, jump, ball and shot meter as practice.
 const season=(()=>{
  const key='jo.season',original={home:jo.home,start:jo.start,title:jo.title,hint:jo.hint}
  const names=['Jo','Pip','Nico','Ace'],letters='HORSE'
  const rival=shoeWearer('Visiting player')
  const titles=['Nothing but net','HORSE · Rookie','HORSE · All-star','HORSE · Legend','More Plays tryouts']
  let saved=MH.load(key,{stage:jo.done?1:0,day:1}),current=-1,chapter=0,result=''
  const pass=()=>saved.stage===5
  const arena=JO_COURTS[3]
  arena.init(INTERIOR.O)
  const inside=()=>INTERIOR.on&&INTERIOR.roomKey==='arena'
  const inTryout=()=>current===4&&inside()
  const lobby=landmarkPoses.get('arena')
  const entry={room:'arena',mesh:new THREE.Mesh(new THREE.PlaneGeometry(3,2.6),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))}
  // The center pair of glass doors moves with the editable parcel.
  function doorway(){
   if(!lobby||lobby.deleted||lobby.editHidden)return null
   const yaw=(lobby.editAngle||0)*Math.PI/180,nx=Math.sin(yaw),nz=Math.cos(yaw),k=lobby.editScale||1
   const x=lobby.x+nx*12.1*k,z=lobby.z+nz*12.1*k,y=surfaceY(x,z)
   Object.assign(entry,{x,z,nx,nz,y,yaw,hw:1.5*k,depth:1.36*k+.3})
   entry.mesh.position.set(x,y+1.3*k,z)
   entry.mesh.rotation.y=yaw;entry.mesh.scale.setScalar(k);entry.mesh.updateMatrixWorld()
   return entry
  }
  function visit(){
   const dr=doorway()
   if(!dr||INTERIOR.on||INTERIOR.busy)return
   const back=CAM_BACK+.4
   enterRoom('arena',{x:dr.x+dr.nx*back,z:dr.z+dr.nz*back,yaw:dr.yaw+Math.PI,door:dr})
   lobby.entering=INTERIOR.busy
  }
  const canEnter=()=>P2.canVisitShop()
  MH.onTap(ray=>{
   if(!canEnter()||INTERIOR.cool===entry||!doorway()||!doorState(entry).on||!ray.intersectObject(entry.mesh).length)return false
   visit();return true
  })
  ROOM_DEFS.arena={w:28,d:21,h:8,door:{side:'+z',c:0,hw:1.5},spawn:[0,6.76,-.5],build(R,api){
   const scale=hoopHeight/119,setback=1.095*BBM-BB_POLE_A+9*scale
   roomArt.morePlays(R,api,arena.floor(),scale,setback,BBC.hl-BB_POLE_A)
   R.guestCue=()=>inTryout()?callout():null
   R.resetService=()=>{if(actor===jo)missionStop()}
  }}
  function visitFrame(dt){
   if(lobby&&(!INTERIOR.busy||INTERIOR.on))lobby.entering=false
   const on=canEnter()&&doorway()&&doorState(entry).on
   if(INTERIOR.cool===entry&&!INTERIOR.busy&&(!on||!inp.F&&!inp.B))INTERIOR.cool=null
   const open=streetDoor(lobby,on&&INTERIOR.cool!==entry,dt)
   if(inside()){
    if(jo.rig.body.parent!==INTERIOR.scene)INTERIOR.scene.add(jo.rig.body)
    return
   }
   if(jo.rig.body.parent!==scene)scene.add(jo.rig.body)
   if(open&&forwardStride>0&&Math.cos(P.yaw-entry.yaw)>.6&&
      (P.x-entry.x)*entry.nx+(P.z-entry.z)*entry.nz<=SHOE_CLEARANCE+.22+(globalThis.doorReach?.()||0))visit()
  }
  function mapHome(a){
   if(a!==jo||current!==4)return a.home
   const dr=doorway()
   return dr?[dr.x+dr.nx,dr.z+dr.nz]:null
  }
  function update(){
   if(actor===jo)return
   const next=test?0:Math.min(4,saved.stage)
   if(current!==next){
    current=next
    if(!next)Object.assign(jo,original)
    else{
     const c=JO_COURTS[next-1]
     Object.assign(jo,{home:[c.x,c.z+.9],start:[c.x,c.z],title:titles[next]})
    }
   }
   if(next)jo.hint=JO_COURTS[next-1].name+' · '+(pass()?'Team pass earned':DAY.day<saved.day?'Return on day '+saved.day:next===4?'Five straight in 45 seconds':'Beat '+names[next])
  }
  function start(){
   chapter=current;result=''
   if(!chapter)return false
   if(DAY.day<saved.day){missionStop();MH.toast('Meet Jo on day '+saved.day+' at '+JO_COURTS[chapter-1].name);return true}
   INTRO.ui.play('joVisit'+chapter,()=>stage('hop'))
   return true
  }
  function advance(){
   if(!pass()){
    saved={stage:chapter+1,day:DAY.day+(chapter<3?1:0)}
    MH.save(key,saved)
   }
  }
  function reset(){saved={stage:0,day:1};MH.save(key,saved);current=-1;update()}
  function done(){
   if(test){INTRO.ui.play('hoopsThanks',complete);return}
   const lost=result==='lost'||result==='clock'
   const line=lost?(chapter===4?'joMiss':'joLost'):pass()?'joReplay':'joWin'+chapter
   INTRO.ui.play(line,lost?missionStop:complete)
  }
  function beginGame(r){
   if(!chapter)return
   const c=JO_COURTS[chapter-1]
   Object.assign(r,{court:c,chargeTime:[0,.45,.41,.37,.39][chapter],you:0,cpu:0,index:0,left:45,leader:'you',turn:'you',copy:false})
   spot(r)
  }
  function spot(r){
   const c=r.court
   const [depth,side]=[[4.5,0],[3,-2.6],[5.4,1.8],[3.4,3],[6,-1.2],[5,-3],[3,1.5]][r.index%7]
   r.point=[c.rim.x-depth,c.z+side]
   target(r.point)
   if(chapter===4){INTERIOR.scene.add(mark);mark.position.y=.9}
   mark.visible=!onMark(r)
   if(!r.circle){
    r.circle=MH.decal(()=>{},2.16,2.16,...r.point)
    if(chapter===4)INTERIOR.scene.add(r.circle)
    r.props.push(r.circle)
   }
   r.circle.position.set(r.point[0],playerGround(...r.point)+.065,r.point[1])
   paintSpot(r)
  }
  function onMark(r){return MH.near(...r.point,1.05)}
  function paintSpot(r){
   const ready=r.turn==='you'&&onMark(r),done=chapter===4?r.n:0
   const state=(r.turn==='cpu'?'cpu':ready?'ready':'find')+done
   if(state===r.spotInk)return
   const map=r.circle.material.map,w=map.image.width,g=map.image.getContext('2d')
   const chalk='#fff6d9',color=r.turn==='cpu'?'#ffa879':ready?'#69f7ae':'#ffcf49'
   g.clearRect(0,0,w,w);g.save();g.translate(w/2,w/2)
   g.lineCap='round'
   function arc(radius,width,ink,start=0,end=TAU){
    g.beginPath();g.arc(0,0,radius*w,start,end);g.strokeStyle=ink;g.lineWidth=width*w;g.stroke()
   }
   arc(.27,.37,ready?'#52e79a49':'#ffca4238')
   arc(.43,.107,'#35291fcc');arc(.43,.082,chalk);arc(.43,.059,color)
   // Short broken strokes along the edge give the court markings a dry chalk finish.
   for(let i=0;i<31;i++){
    const a=TAU*i/31
    arc(.484+.004*Math.sin(i*5),.008,chalk,a,a+.09+.06*Math.sin(i*3))
   }
   if(chapter===4){
    for(let i=0;i<5;i++){
     const a=(i-.5)*TAU/5,b=a+TAU/5
     arc(.34,.065,'#35291f',a+.1,b-.1)
     arc(.34,.041,i<done?'#69f7ae':i===done?'#ffcf49':'#ffffff59',a+.1,b-.1)
    }
   }
   if(ready){
    for(let i=0;i<4;i++){
     g.rotate(TAU/4);g.beginPath();g.moveTo(-.045*w,.45*w);g.lineTo(0,.39*w);g.lineTo(.045*w,.45*w)
     g.strokeStyle='#175a42';g.lineWidth=.025*w;g.lineJoin='round';g.stroke()
    }
   }
   g.restore();map.needsUpdate=true;r.spotInk=state
  }
  function resolve(r,good){
   if(chapter===4){
    if(!good)result='lost'
    else if(r.n===5)result='won'
    else{r.index++;spot(r);say('Swish! Next circle.')}
    return
   }
   const cpu=r.turn==='cpu',other=cpu?'you':'cpu'
   if(r.copy){
    if(!good)r[r.turn]++
    if(r.cpu===5||r.you===5){result=r.cpu===5?'won':'lost';return}
    r.turn=r.leader;r.copy=false
    say(good?'Matched!':(cpu?names[chapter]:'Jo')+' gets '+letters[r[cpu?'cpu':'you']-1])
   }else if(good){
    r.copy=true;r.turn=other;say(cpu?'Match that shot!':'Your turn, '+names[chapter]+'!')
    return
   }else{
    r.turn=r.leader=other;say(cpu?'Our shot!':'Their shot!','guide')
   }
   r.index++;spot(r)
  }
  // Flight resets the shot clock and may move the circle. Keep the visitor's
  // own path so each turn starts where the last one left their feet.
  function visitorPath(r,dt,shooting){
   const sx=r.court.rim.x-1.55,sz=r.court.z-3.95
   const tx=shooting?r.point[0]:sx,tz=shooting?r.point[1]:sz
   const p=r.visitorPath??={x:sx,z:sz,tx:sx,tz:sz,step:0,elapsed:0,duration:0}
   if(tx!==p.tx||tz!==p.tz){
    const distance=Math.hypot(tx-p.x,tz-p.z)
    Object.assign(p,{x0:p.x,z0:p.z,tx,tz,elapsed:0,
     duration:shooting?.5:Math.max(.38,distance/7),steps:Math.round(distance/1.5)})
   }
   if(p.elapsed<p.duration){
    p.elapsed=Math.min(p.duration,p.elapsed+dt)
    const f=smooth(p.elapsed/p.duration)
    p.x=mix(p.x0,tx,f);p.z=mix(p.z0,tz,f)
    p.step=f===1?0:Math.sin(Math.PI*p.steps*f)
   }
   return p
  }
  function visitor(r,dt){
   if(chapter===4)return
   const shooting=r.turn==='cpu'
   if(shooting){
    // Give the visitor the same spot. Jo takes a short step clear of the circle.
    if(!r.wind&&MH.near(...r.point,1.36)){
     r.stepAside={x:P.x,z:P.z,to:r.point[0]-1.62}
    }
    r.wind=(r.wind||0)+dt
    if(r.stepAside){
     const s=r.stepAside,u=smooth(r.wind/.34)
     place([mix(s.x,s.to,u),s.z],P.yaw)
     if(u===1)r.stepAside=null
    }
   }
   const {x,z,step}=visitorPath(r,dt,shooting)
   const lift=smooth(((r.wind||0)-.48)/.34)*(1-smooth(((r.wind||0)-.92)/.4))
   const h=surfaceY(x,z)+lift*.38
   const {body,shade,beginInk,ctx,texture}=rival
   body.visible=true;body.position.set(x,h,z);body.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z)
   Object.assign(shade,{x,z,join:0,jump:lift})
   beginInk(Math.hypot(cam.position.x-x,cam.position.z-z))
   // The authored shooter keeps the ball pinned to the raised wrist.
   const role=names[chapter].toLowerCase(),path=r.visitorPath
   const moving=path.elapsed<path.duration,waiting=!shooting&&!moving
   if(!waiting||!globalThis.paintNeighborRig?.(role,ctx,0,'Idle',clock))
    drawJo(ctx,{time:clock,back:false,feet:null,step,jump:lift,talk:false,weight:0,raise:lift,dribble:1,playing:shooting,done:false,opponent:chapter})
   texture.needsUpdate=true
   // The ball and 3D wrist share the authored shot axis through release.
   const yaw=shooting?body.rotation.y:moving?Math.atan2(path.tx-x,path.tz-z):Math.atan2(P.x-x,P.z-z)
   const wrist=shooting&&!r.shot?joWrist(lift,1):null
   const wear=wrist?(rival.gather??={wrist:body.position.clone()}):null
   if(wrist)wear.wrist.set(x+wrist.x*.00465*Math.cos(yaw),h-wrist.y*.00465,z-wrist.x*.00465*Math.sin(yaw))
   globalThis.followCast3?.(body,role,moving?'Run':'Idle',clock,yaw,wear)
   if(!shooting)return
   if(!r.shot){
    const radius=r.ball.userData.radius+.022
    const reach=wrist.x*.00465+radius*Math.cos(.14+lift*.89)
    r.ball.position.set(x+reach*Math.cos(body.rotation.y),h-wrist.y*.00465+radius*Math.sin(-.14+lift*1.17),z-reach*Math.sin(body.rotation.y))
    if(r.wind>=.84){
     r.odds=[0,36,58,78][chapter];release(r)
    }
   }else flight(r,dt)
  }
  function frame(r,dt){
   if(result){if(P.grounded)finish();return true}
   mark.visible=!onMark(r)&&!r.charging&&!r.shot&&r.turn!=='cpu'
   paintSpot(r)
   if(chapter===4&&r.n<5){
    r.left=Math.max(0,r.left-dt)
    if(!r.left)result='clock'
   }
   if(chapter===4)INTERIOR.room.score(r.n,r.left)
   if(result==='clock'){status(r,'Time up');return true}
   const cpu=r.turn==='cpu'
   visitor(r,dt)
   if(cpu){r.tap=false;status(r,'Watch the shot');return true}
   if(!r.charging&&!r.shot&&!onMark(r))r.tap=false
   if((r.charging||r.shot)&&r.turn==='you'){
    const aim=Math.atan2(P.x-r.court.rim.x,P.z-r.court.rim.z)
    P.yaw+=wrap(aim-P.yaw)*Math.min(1,dt*10)
    lookYaw*=Math.max(0,1-dt*10)
   }
   return false
  }
  function status(r,hint){
   const cpu=r.turn==='cpu'
   if(result==='clock')hint='Time up'
   else if(cpu)hint=r.shot?.scored?(r.shot.good?'Swish!':'Miss'):names[chapter]+(r.copy?' to match':' shoots')
   else if(!r.charging&&!r.shot&&!onMark(r))hint='Find the circle'
   const count=r.n+'/5',clockText=Math.ceil(r.left)+'s'
   const score=chapter===4?(r.left<=10?clockText+' left · '+count:count+' · '+clockText):
    'Jo '+(letters.slice(0,r.you)||'–')+' · '+names[chapter]+' '+(letters.slice(0,r.cpu)||'–')
   const action=chapter===4||cpu?'':r.copy?'Match · ':'Set · '
   const text=score+' · '+action+hint
   if(text!==caption){MH.hud(text);caption=text}
  }
  function camera(r){
   if(!r.court||r.turn!=='cpu')return false
   shotMeter.hidden=true
   const c=r.court
   cam.position.set(c.rim.x-6,c.rim.y+.4,c.z+Math.max(7,6/cam.aspect))
   cam.lookAt(c.rim.x-2.6,c.rim.y-.6,c.z)
   return true
  }
  return {inside,inTryout,mapHome,visit,visitFrame,atArena:()=>current===4,start,beginGame,advance,reset,done,update,resolve,frame,camera,status,pass,
   clear(){rival.body.visible=false},pending:()=>!pass()&&DAY.day>=saved.day}
 })()
