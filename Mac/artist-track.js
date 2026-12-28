// In the beach studio closure. Test sessions keep their own mural and chapter.
const artist=(()=>{
 const id='art.spritz',total=20,full=(1<<total)-1
 const blank=()=>({phase:'paint',clean:0})
 let data=blank(),test=null,spots=[],washing=null
 const active=()=>MISSIONS.active?.id===id
 const done=()=>data.phase==='done'
 const sponge=()=>data.phase==='wash'||done()
 const count=()=>data.clean.toString(2).split('1').length-1
 try{
  const a=native?JSON.parse(window.savedArtist||'null'):MH.load(id,null)
  if(a&&['paint','offer','wash','done'].includes(a.phase)&&Number.isInteger(a.clean)&&a.clean>=0&&a.clean<=full)data=a
 }catch{}
 // Older saves stored the wall separately from the lesson. Recover a missing
 // first edit only when there is no cleanup progress or earned reward.
 if(!data.edited&&!data.clean&&!done()&&(!composition.length||muralKey(composition)===muralKey(seed)))data.phase='paint'
 if(data.phase==='paint'&&!composition.length){composition=seed;hang()}
 function persist(){
  if(test)return
  if(native)window.webkit.messageHandlers.studio.postMessage({artistTrack:JSON.stringify(data)})
  else MH.save(id,data)
 }
 function speak(script,finish){
  release();asking=true;document.body.classList.add('spritzTalk')
  INTRO.ui.play(script,()=>{endTalk();finish()},{},null,endTalk)
 }
 function offer(){
  speak('artistOffer',()=>{
   data.phase='wash';data.seed=1+Math.floor(Math.random()*2147483645);persist();missionStart(id)
   MH.toast('Sponge and paint roller added to Tools')
  })
 }
 function painted(){
  if(data.phase!=='paint')return false
  data.edited=true;data.phase='offer';persist();offer();return true
 }
 function meet(){
  if(data.phase==='paint')return speak('artistIntro',open)
  if(data.phase==='offer')return offer()
  if(done())return speak('artistStudio',open)
  if(data.clean===full)return speak('artistReward',()=>{
   data.phase='done';persist()
   if(test){missionStop();MH.toast('Spray can earned! Try the new stickers.')}
   else missionDone(id,'Spray can added to Tools · New stickers unlocked!')
   city.begin()
  })
  speak('artistResume',()=>{if(!active())missionStart(id)})
 }
 // Single-stroke paint lettering keeps the counters open at street scale.
 function paintTag(i){
  const letters={
   Z:'M2 6L42 1 1 54 43 51',A:'M0 56L16 1 40 53M6 36L31 31',P:'M6 57L2 6Q40 -9 40 12Q41 28 5 32',
   K:'M3 1L7 55M42 1L5 31 40 52',R:'M6 57L2 6Q40 -9 40 12Q41 28 5 32L41 53',
   Y:'M0 4L23 30 40 0M23 30L20 56',O:'M19 3C-8 4 -2 61 22 54S45 -3 19 3Z','!':'M16 0L23 35M24 52L24 54',
   M:'M1 54L3 0 22 28 39 1 43 54',E:'M40 3L2 7 5 54 42 49M4 31L30 25',
   B:'M6 56L1 4C45 -9 42 20 9 27C51 15 53 54 6 56Z',L:'M3 0L6 53 40 51',
   W:'M0 0L5 54 23 27 39 54 43 0',U:'M0 1Q-1 62 21 55Q42 51 40 1',T:'M1 5L41 1M20 5L23 54'
  }
  const word=MCLEAN.tagWords[i%8],color=['#882b53','#683996','#bc3630','#2851a5','#17685a'][i%5]
  return (g,w,h)=>{
   g.scale(w/200,h/100);g.translate(100,49);g.rotate(-.09)
   g.transform(1,0,-.16,1,0,0);g.scale(3/word.length,1)
   g.lineCap=g.lineJoin='round'
   const strokes=new Path2D()
   for(let k=0;k<word.length;k++){
    const t=new DOMMatrix().translate((k-(word.length-1)/2)*57-21,-32+(k%2)*4)
    strokes.addPath(new Path2D(letters[word[k]]),t)
   }
   const line=new Path2D('M-84 36Q-12 23 81 34M-52 34v8M55 33v12')
   for(const outline of [true,false]){
    g.strokeStyle=outline?'#fff1cd':color
    g.lineWidth=outline?16:10;g.stroke(strokes)
    g.lineWidth=outline?9:5;g.stroke(line)
   }
  }
 }
 function discardSpots(){
  for(const {m} of spots){
   MH.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose()
  }
  spots=[]
 }
 // Five widely spaced tags per block row. Use flat fronts and a clear sidewalk landing.
 function build(){
  if(spots.length)return
  // Legacy saves have a bit mask tied to the original unjittered placement.
  const random=data.seed?MH.rnd(data.seed):null
  const candidates=lots.filter(l=>l.fc&&l.apt&&l.nx&&l.fw>2.4).map(l=>{
   const nx=l.nx,x=l.x+nx*(l.dep/2+.12),z=l.z+l.fw/2-(l.kind==='shop'?.72:.96)
   const dist=[2.3,1.95,2.65,1.5].find(d=>!blocked(x+d*nx,z,.32)&&!isRoad(x+d*nx,z))
   return dist&&{x,z,nx,stand:[x+dist*nx,z],y:H(l.x,l.z)+1.32}
  }).filter(Boolean)
  const list=[]
  for(let row=0;row<4;row++){
   const pool=candidates.filter(c=>c.z>SZ[row]&&c.z<SZ[row+1])
   for(const [ave,offset] of [[0,9],[1,13],[2,12],[0,33],[2,34]]){
    const anchor=offset+(random?(random()-.5)*17:0)
    const cost=c=>Math.hypot(c.x-AVE[ave],c.z-SZ[row]-anchor)
    const c=pool.filter(c=>!list.includes(c)).sort((a,b)=>cost(a)-cost(b))[0]
    if(c)list.push(c)
   }
  }
  for(const c of candidates)if(list.length<total&&!list.includes(c))list.push(c)
  for(const [i,c] of list.entries()){
   const m=MH.card(paintTag(i),1.04,.52,c.x,c.z,{px:560,billboard:false,y:c.y})
   m.rotation.y=c.nx*Math.PI/2;m.material.depthWrite=false;m.material.alphaTest=.04;m.visible=false
   c.bit=1<<i;c.m=m
   c.cue={obj:m,key:'artistTag',off:.63,onSelect:()=>{if(tagCue()===c.cue)wash(c)}}
   spots.push(c)
  }
 }
 const remaining=()=>spots.filter(c=>!(data.clean&c.bit))
 const distance=c=>Math.hypot(P.x-c.stand[0],P.z-c.z)
 const nearest=()=>remaining().sort((a,b)=>distance(a)-distance(b))[0]
 function tagCue(){
  if(washing||!active()||!P.grounded||asking||!free())return
  const c=nearest()
  if(c&&c.m.visible&&(P.x-c.x)*c.nx>0&&MH.near(c.x,c.z,3.95))return c.cue
 }
 function guide(){
  const next=nearest()
  MISSIONS.target=next?next.stand:[ax,az]
  MH.hud(count()+'/20 tags clean · '+(next?'Find the next tag':'Return to Spritz at the beach'))
  for(const c of spots)c.m.visible=!INTERIOR.on&&!(data.clean&c.bit)&&distance(c)<45
 }
 missionRegister({id,title:'Earn Your Colors',available:()=>data.phase==='wash',watchSteps(add){
  const n=count()
  if(n<20)add(this.title,'Clean the tags · '+n+'/20',[],'Clean tags\n'+n+'/20')
  else add(this.title,'Return to Spritz at the beach',['Clean 20 tags'],'Find Spritz')
 },start(){build();guide()},frame:guide,stop(){
  MISSIONS.target=null
  for(const c of spots)c.m.visible=false
  if(washing)leave()
 }})
 const prevMap=P2.drawMap
 P2.drawMap=()=>{
  prevMap?.();city.map();sketchMap()
  if(data.phase==='paint'&&!test&&!INTERIOR.on&&P2.coinsOn&&INTRO.stage==='done')
   drawMapMark({x:ax,z:az,icon:'lesson',label:'Spritz · Mural lesson'})
  if(galleryUnlocked()&&!INTERIOR.on)for(const d of galleries)if(!d.lot.editHidden)drawMapMark(d)
  if(!active()||INTERIOR.on)return
  if(data.clean===full)drawMapMark({x:ax,z:az,icon:'artist'})
  else for(const c of remaining())drawMapMark({x:c.x,z:c.z,icon:'artist'})
 }
 const spongeArt='<svg viewBox="0 0 100 72" aria-hidden="true" stroke="#291f19" stroke-linejoin="round" stroke-width="4"><path fill="#4a9078" d="M5 23Q2 12 17 10L85 8Q97 9 96 24L94 54Q95 65 81 65L16 66Q4 66 5 56Z"/><path fill="#ffcf48" d="M5 14Q5 5 18 5L84 4Q96 3 96 17L94 43Q92 55 81 54L16 56Q4 56 5 44Z"/><g fill="#db932c" stroke="none"><circle cx="24" cy="19" r="6"/><circle cx="69" cy="36" r="7"/><circle cx="81" cy="15" r="3"/><circle cx="39" cy="39" r="5"/><circle cx="54" cy="16" r="3"/><circle cx="18" cy="43" r="3"/></g></svg>'
 const canArt='<svg viewBox="0 0 80 114" aria-hidden="true" stroke="#291f19" stroke-linejoin="round" stroke-width="4"><path fill="#ffc938" d="M30 21V5H50V21Z"/><circle cx="40" cy="12" r="2"/><path fill="#6fa39f" d="M11 35Q15 15 40 18Q65 15 69 35V100H11Z"/><path fill="#fff9e7" d="M10 34H70V94H10Z"/><path fill="#ec6847" d="M10 34H70V50Q56 42 51 57T40 55Q38 42 28 49T10 48Z"/><path fill="#fff9e7" d="M8 30H72V38H8ZM8 98H72V106H8Z"/><path d="M26 71Q39 89 53 70" fill="none"/></svg>'
 const rollerArt='<svg viewBox="0 0 108 101" aria-hidden="true" stroke="#291f19" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M75 19H98V43L49 55V69" fill="none"/><path d="M13 11H86V29H13Z" fill="#f6cd64"/><rect x="6" y="5" width="74" height="30" rx="8" fill="#79bda7"/><path d="M13 12H24M31 12H36" stroke="#fff5d9"/><path d="M41 64H57L58 90Q48 101 40 90Z" fill="#f3ab38"/><path d="M44 72H54"/></svg>'
 /*ARTIST_BOOK*/
 function tools(){
  const out=sponge()?[[spongeArt,'Sponge'],[rollerArt,'Paint roller']]:[]
  if(done())out.push([canArt,'Spray can'])
  galleryTools(out)
  const ticket=globalThis.ART_LINE?.ticketItem?.()
  if(ticket)out.push(ticket)
  return out
 }
 // The wall card is anchored at its bottom edge. Work in its local space
 // so the sponge, cotton and erased pixels line up on either street face.
 function drawPad(g,w,h){
  g.scale(w/100,h/72)
  g.strokeStyle='#291f19';g.lineJoin='round';g.lineWidth=4
  for(const [color,d] of [['#4a9078','M5 23Q2 12 17 10L85 8Q97 9 96 24L94 54Q95 65 81 65L16 66Q4 66 5 56Z'],['#ffcf48','M5 14Q5 5 18 5L84 4Q96 3 96 17L94 43Q92 55 81 54L16 56Q4 56 5 44Z']]){
   const path=new Path2D(d);g.fillStyle=color;g.fill(path);g.stroke(path)
  }
  g.fillStyle='#db932c'
  for(const [x,y,r] of [[24,19,6],[69,36,7],[81,15,3],[39,39,5],[54,16,3],[18,43,3]]){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
 }
 function washTag(m,finish){
  if(washing||!m.visible||!P.grounded||WARDROBE.ride)return
  release();talkNear=null;bubbleEl.style.display='none'
  const {width:w,height:h}=m.geometry.parameters
  const pad=MH.card(drawPad,.46*w,.32*w,0,0,{px:540,billboard:false,parent:m,y:0})
  pad.geometry.translate(0,-.16*w,0);pad.renderOrder=2
  const cords=SHOES.map(()=>laceStrip(hangingCotton,20,scene))
  const canvas=m.userData.canvas,g=canvas.getContext('2d')
  const original=g.getImageData(0,0,canvas.width,canvas.height)
  const ends=cords.map((cord,i)=>laceAnchor(SHOES[i],cord.pts[0],true))
  const order=ends[0].clone().project(cam).x<ends[1].clone().project(cam).x?-1:1
  washing={m,pad,cords,g,original,w,h,finish,time:0,mission:MISSIONS.active,order,home:new THREE.Vector3()}
  wipeFrame(0)
 }
 function leave(complete=false){
  if(!washing)return
  const {m,pad,cords,g,original,finish}=washing
  washing=null
  MH.remove(pad);pad.geometry.dispose();pad.material.map.dispose();pad.material.dispose()
  for(const cord of cords){scene.remove(cord.m);cord.m.geometry.dispose()}
  release()
  if(complete)finish()
  else{g.putImageData(original,0,0);m.material.map.needsUpdate=true}
 }
 function wipeFrame(dt){
  if(!washing)return
  const {m,pad,cords,g,original,w,h,mission,order,home}=washing
  if(mission!==MISSIONS.active||!m.parent||INTERIOR.on||WARDROBE.ride)return leave()
  const t=washing.time+=dt
  const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
  const reach=ease(t/.2)-ease((t-1.02)/.22)
  const a=ease((t-.2)/.35),b=ease((t-.63)/.39)
  const x=a-b,y=.74-.5*ease((t-.52)/.15)
  for(const [i,cord] of cords.entries())laceAnchor(SHOES[i],cord.pts[0],true)
  home.lerpVectors(cords[0].pts[0],cords[1].pts[0],.5)
  pad.position.set((x-.5)*w,y*h,.035).lerp(m.worldToLocal(home),1-reach)
  pad.rotation.z=.13*(1-2*x)
  pad.scale.setScalar(reach)
  pad.updateWorldMatrix(true,false)
  cords.forEach(({pts,draw,m:strip},i)=>{
   const origin=pts[0],end=pts[pts.length-1]
   const side=i?-order:order
   end.set(side*.153*w,-.04*w,.01).applyMatrix4(pad.matrixWorld)
   for(let j=1;j<pts.length-1;j++){
    const u=j/(pts.length-1),sag=Math.sin(Math.PI*u)*reach
    const p=pts[j].lerpVectors(origin,end,u)
    p.y-=sag*.19
    p.x+=side*sag*.1*Math.cos(m.rotation.y)
    p.z-=side*sag*.1*Math.sin(m.rotation.y)
   }
   strip.renderOrder=3;draw(.014*reach)
  })
  if(t>.2&&t<1.09){
   const W=original.width,H=original.height
   g.save();g.resetTransform()
   g.clearRect(0,0,Math.ceil(W*a),Math.ceil(H*.52))
   g.clearRect(Math.floor(W*(1-b)),Math.floor(H*.5),W,H)
   g.restore();m.material.map.needsUpdate=true
  }
  if(t>=1.24)leave(true)
 }
 MH.onStep(wipeFrame)
 function wash(c){
  washTag(c.m,()=>{
   data.clean|=c.bit;persist();guide()
   MH.toast(data.clean===full?'All 20 clean! Return to Spritz.':count()+' of 20 tags clean')
  })
 }
 MH.onTap(ray=>{
  if(!active())return false
  if(washing)return true
  if(!free()||!P.grounded)return false
  for(const c of spots)if(c.m.visible&&(P.x-c.x)*c.nx>0&&ray.intersectObject(c.m,false).length){
   if(MH.near(c.x,c.z,3.95))wash(c)
   else MH.toast('Step closer to the tag.')
   return true
  }
  return false
 })
 function go(px,pz,yaw){
  release();talkNear=null;bubbleEl.style.display='none';Object.assign(P,{x:px,z:pz,y:surfaceY(px,pz)+BALL_R,yaw,vy:0,jumping:false,grounded:true})
  lookYaw=lookPitch=tiltKey=0
 }
 function visit(){go(ax-2.3,az,-Math.PI/2)}
 function startTest(murals=false){
  if(INTERIOR.on||INTERIOR.busy||P2.running||P2.deliveryOn()||P2.stage==='test'||BLOOM.active()||LEND.active()||talk!==null||state!=='play'||WARDROBE.ride||WARDROBE.sheet||MISSIONS.active){MH.toast('Finish your activity and step outside first.');return}
  test={data,composition,paintings:city.snapshot(),wallState:MISSIONS.byId[city.id].state,state:MISSIONS.byId[id].state,x:P.x,z:P.z,yaw:P.yaw,lookYaw,lookPitch,intro:INTRO.stage!=='done'}
  if(test.intro)INTRO.pauseForTest()
  discardSpots();data=blank();composition=seed;hang();city.restore({});visit()
  if(murals){data.phase='done';data.clean=full;city.begin();nextWall()}
 }
 function endTest(){
  if(INTERIOR.busy)return
  if(INTERIOR.on){leaveRoom();const session=test;const restore=()=>{if(test!==session)return;if(INTERIOR.busy)requestAnimationFrame(restore);else if(!INTERIOR.on)endTest()};requestAnimationFrame(restore);return}
  if(active()||city.active())missionStop()
  discardSpots();const t=test;test=null;data=t.data;composition=t.composition;hang()
  city.restore(t.paintings);MISSIONS.byId[city.id].state=t.wallState
  MISSIONS.byId[id].state=t.state;go(t.x,t.z,t.yaw);lookYaw=t.lookYaw;lookPitch=t.lookPitch
  if(t.intro)INTRO.onBegin()
 }
 function nextWall(){
  const c=city.nearest()
  if(c)go(...c.stand,Math.atan2(c.nx,c.nz))
 }
 function nextTag(){
  const c=nearest()
  if(c)go(...c.stand,Math.atan2(c.nx,0))
 }
 function tasks(panel){
  el('h3',panel,'','Artist Track · Chapter 1')
  let row=el('div',panel,'row bloomTest')
  row.style.flexWrap='wrap'
  el('span',row,'',done()?'Earn Your Colors · Complete':sponge()?count()+' / 20 clean':'Earn Your Colors')
  function action(label,fn,name=label){
   button(row,name,()=>{panel.style.display='none';fn()},label).className='go'
  }
  if(test){
   if(active()&&data.clean!==full){
    action('Next tag',nextTag)
    if(count()<19)action('Last tag',()=>{data.clean=full^nearest().bit;guide();nextTag()})
   }
   if(done()&&!test.previewShow&&!test.previewBook){
    el('h3',panel,'','Artist Track · Five murals')
    row=el('div',panel,'row bloomTest')
    row.style.flexWrap='wrap'
    el('span',row,'','Paint Brooklyn · '+city.count()+'/5')
    if(!INTERIOR.on&&city.count()<5)action('Next wall',()=>{city.begin();nextWall()})
   }
   if(!INTERIOR.on&&!test.previewShow)action('To Spritz',visit)
   action('End test',endTest)
  }else if(active()){
   action('Stop',missionStop)
  }else if(!city.active()){
   action('Start test',startTest,'Start Artist test')
   if(data.phase==='wash')action('Resume',()=>{if(free()&&!MISSIONS.active)missionStart(id)})
  }
  if(!test&&!active()){
   el('h3',panel,'','Artist Track · Five murals')
   row=el('div',panel,'row bloomTest')
   el('span',row,'','Paint Brooklyn · '+city.count()+'/5')
   if(city.active())action('Stop',missionStop)
   else{
    action('Test murals',()=>startTest(true))
    if(done()&&city.count()<5)action('Resume',()=>{if(free())city.begin()})
   }
  }
  if(galleryUnlocked()||(done()&&city.count()===5)||(!test&&!active()&&!city.active())){
   el('h3',panel,'','Artist Track · Gallery')
   row=el('div',panel,'row bloomTest')
   row.style.flexWrap='wrap'
   el('span',row,'',galleryTask())
   if(!test&&!INTERIOR.on&&!active()&&!city.active())action('Test gallery',testGallery)
   if(data.book){
    action('Draw',()=>openBook())
    if(test&&!data.paints&&!INTERIOR.on)action('Next sketch',nextSketch)
    if(data.paints)action('Paint',()=>openPaint())
   }
   if(galleryUnlocked()){if(!INTERIOR.on)action('To gallery',toGallery)}
   else if(done()&&city.count()===5)action('Talk',invite)
  }
  return !!test||active()||city.active()
 }
 function playChapter(n,step){
  if(n===4)return testGallery()
  startTest(n===2)
  if(n===1&&test){
   if(step==='paint')return open()
   if(step==='wash'||step==='return'){
    data.phase='wash';data.clean=step==='return'?full:0
    missionStart(id)
    if(!data.clean)nextTag()
   }
  }
  if(n===3&&test){
   data.phase='done';data.clean=full;data.book=true;data.galleryStage='sketch'
   test.previewBook=true;test.pages=blankPages();nextSketch()
  }
 }
 return {museumTicket,playChapter,galleryCue,washTag,get cleaned(){return !test&&data.clean===full},get drawing(){return book.open},invite,active,done,meet,painted,tools,get hasTools(){return sponge()||!!data.book},tagCue,tasks,get testing(){return !!test},get washing(){return !!washing},get first(){return data.phase==='paint'}}
})()
