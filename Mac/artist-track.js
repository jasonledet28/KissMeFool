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
   data.phase='wash';persist();missionStart(id)
   MH.toast('Sponge added to Tools')
  })
 }
 function painted(){
  if(data.phase!=='paint')return false
  data.phase='offer';persist();offer();return true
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
 // Five widely spaced tags per block row. Use flat fronts and a clear sidewalk landing.
 function build(){
  if(spots.length)return
  const candidates=lots.filter(l=>l.fc&&l.apt&&l.nx&&l.fw>2.4).map(l=>{
   const nx=l.nx,x=l.x+nx*(l.dep/2+.12),z=l.z+l.fw/2-(l.kind==='shop'?.72:.96)
   const dist=[2.3,1.95,2.65,1.5].find(d=>!blocked(x+d*nx,z,.32)&&!isRoad(x+d*nx,z))
   return dist&&{x,z,nx,stand:[x+dist*nx,z],y:H(l.x,l.z)+1.32}
  }).filter(Boolean)
  const list=[]
  for(let row=0;row<4;row++){
   const pool=candidates.filter(c=>c.z>SZ[row]&&c.z<SZ[row+1])
   for(const [ave,offset] of [[0,9],[1,13],[2,12],[0,33],[2,34]]){
    const cost=c=>Math.hypot(c.x-AVE[ave],c.z-SZ[row]-offset)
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
  if(!active()||!P.grounded||asking||!free())return
  const c=nearest()
  if(c&&c.m.visible&&(P.x-c.x)*c.nx>0&&MH.near(c.x,c.z,3.95))return c.cue
 }
 function guide(){
  const next=nearest()
  MISSIONS.target=next?next.stand:[ax,az]
  MH.hud(count()+'/20 tags clean · '+(next?'Find the next tag':'Return to Spritz at the beach'))
  for(const c of spots)c.m.visible=!INTERIOR.on&&!(data.clean&c.bit)&&distance(c)<45
 }
 missionRegister({id,title:'Earn Your Colors',start(){build();guide()},frame:guide,stop(){
  MISSIONS.target=null
  for(const c of spots)c.m.visible=false
  if(washing)leave()
 }})
 const prevMap=P2.drawMap
 P2.drawMap=()=>{
  prevMap?.();city.map()
  if(data.show&&!INTERIOR.on)for(const d of galleries)drawMapMark(d)
  if(!active()||INTERIOR.on)return
  if(data.clean===full)drawMapMark({x:ax,z:az,icon:'artist'})
  else for(const c of remaining())drawMapMark({x:c.x,z:c.z,icon:'artist'})
 }
 const spongeArt='<svg viewBox="0 0 100 72" aria-hidden="true" stroke="#291f19" stroke-linejoin="round" stroke-width="4"><path fill="#4a9078" d="M5 23Q2 12 17 10L85 8Q97 9 96 24L94 54Q95 65 81 65L16 66Q4 66 5 56Z"/><path fill="#ffcf48" d="M5 14Q5 5 18 5L84 4Q96 3 96 17L94 43Q92 55 81 54L16 56Q4 56 5 44Z"/><g fill="#db932c" stroke="none"><circle cx="24" cy="19" r="6"/><circle cx="69" cy="36" r="7"/><circle cx="81" cy="15" r="3"/><circle cx="39" cy="39" r="5"/><circle cx="54" cy="16" r="3"/><circle cx="18" cy="43" r="3"/></g></svg>'
 const canArt='<svg viewBox="0 0 80 114" aria-hidden="true" stroke="#291f19" stroke-linejoin="round" stroke-width="4"><path fill="#ffc938" d="M30 21V5H50V21Z"/><circle cx="40" cy="12" r="2"/><path fill="#6fa39f" d="M11 35Q15 15 40 18Q65 15 69 35V100H11Z"/><path fill="#fff9e7" d="M10 34H70V94H10Z"/><path fill="#ec6847" d="M10 34H70V50Q56 42 51 57T40 55Q38 42 28 49T10 48Z"/><path fill="#fff9e7" d="M8 30H72V38H8ZM8 98H72V106H8Z"/><path d="M26 71Q39 89 53 70" fill="none"/></svg>'
 /*ARTIST_BOOK*/
 function tools(){
  const out=sponge()?[[spongeArt,'Sponge']]:[]
  if(done())out.push([canArt,'Spray can'])
  if(data.book)out.push([bookArt,'Sketchbook',openBook])
  return out
 }
 const box=el('dialog',document.body);box.id='artistScrub'
 box.setAttribute('aria-label','Clean the tag')
 box.innerHTML=`<style>
 #artistScrub{margin:auto;padding:0;border:none;background:transparent;overflow:visible;color:#fff8e8;font:800 clamp(16px,3vmin,27px) Nunito,system-ui;text-align:center;user-select:none;touch-action:none;width:min(720px,100vw - 200px,(100dvh - 136px)*2)}
 #artistScrub::backdrop{background:#211b19da}
 #artistScrub .wall{position:relative;margin-top:14px;background:#d99676;border:4px solid #241c19;border-radius:20px;overflow:hidden;box-shadow:0 5px #241c19}
 #artistScrub canvas{display:block;width:100%;height:auto;touch-action:none;cursor:grab}
 #artistScrub .pad{position:absolute;width:19%;left:12%;top:80%;transform:translate(-50%,-50%) rotate(-12deg);pointer-events:none}
 #artistScrub .close{position:fixed;bottom:var(--ui-bottom);right:var(--ui-side);border:3px solid #241c19;background:#fff8e8;color:#241c19;border-radius:50%;width:48px;height:48px;font:900 30px/1 Nunito,system-ui;cursor:pointer}
 </style><div>Scrub the tag <output></output></div><div class="wall"><canvas width="600" height="300"></canvas><div class="pad">${spongeArt}</div></div><button class="close" aria-label="Leave tag">×</button>`
 const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d'),pad=box.querySelector('.pad')
 const paint=document.createElement('canvas');paint.width=600;paint.height=300
 const ink=paint.getContext('2d',{willReadFrequently:true})
 let finger=null,amount=0
 function render(){
  // Keep the same two panes and warm reflected streaks as the doors outside.
  ctx.fillStyle='#394b41';ctx.fillRect(0,0,600,300)
  ctx.fillStyle='#b4ccc4';ctx.fillRect(10,10,284,280);ctx.fillRect(306,10,284,280)
  ctx.lineWidth=5;ctx.strokeStyle='#2b231e'
  ctx.strokeRect(10,10,284,280);ctx.strokeRect(306,10,284,280)
  ctx.save();ctx.strokeStyle='#fff5dc9c';ctx.lineCap='round';ctx.lineWidth=17
  ctx.stroke(new Path2D('M41 124L120 45M97 109L165 43M443 253L551 145M519 236L557 198'))
  ctx.restore();ctx.drawImage(paint,0,0)
 }
 function left(){
  const pixels=ink.getImageData(0,0,600,300).data
  let n=0
  for(let i=3;i<pixels.length;i+=16)if(pixels[i]>80)n++
  return n
 }
 function wash(c){
  release();washing=c
  ink.clearRect(0,0,600,300);ink.drawImage(c.m.userData.canvas,30,15,540,270)
  amount=left();render()
  pad.style.left='12%';pad.style.top='80%'
  box.querySelector('output').textContent='· '+(count()+1)+' of 20'
  box.showModal()
 }
 function leave(){
  finger=null;washing=null;box.close();release()
 }
 box.querySelector('button').onclick=leave
 box.oncancel=e=>{e.preventDefault();leave()}
 box.onkeydown=box.onpointerdown=e=>e.stopPropagation()
 function pos(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*300/r.height
  pad.style.left=x/6+'%';pad.style.top=y/3+'%'
  return {x,y,id:e.pointerId}
 }
 canvas.onpointerdown=e=>{
  if(finger||e.button!==0)return
  if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
  finger=pos(e)
 }
 canvas.onpointermove=e=>{
  if(!finger||finger.id!==e.pointerId)return
  const p=pos(e)
  if(Math.hypot(p.x-finger.x,p.y-finger.y)<2)return
  ink.save();ink.globalCompositeOperation='destination-out';ink.lineCap='round';ink.lineWidth=84
  ink.beginPath();ink.moveTo(finger.x,finger.y);ink.lineTo(p.x,p.y);ink.stroke();ink.restore()
  finger=p;render()
  if(left()>amount*.09)return
  data.clean|=washing.bit;persist();leave();guide()
  MH.toast(data.clean===full?'All 20 clean! Return to Spritz.':count()+' of 20 tags clean')
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(finger?.id===e.pointerId)finger=null}
 function go(px,pz,yaw){
  release();talkNear=null;bubbleEl.style.display='none';Object.assign(P,{x:px,z:pz,y:surfaceY(px,pz)+BALL_R,yaw,vy:0,jumping:false,grounded:true})
  lookYaw=lookPitch=tiltKey=0
 }
 function visit(){go(ax-2.3,az,-Math.PI/2)}
 function startTest(murals=false){
  if(INTERIOR.on||INTERIOR.busy||P2.running||P2.deliveryOn()||P2.stage==='test'||BLOOM.active()||LEND.active()||talk!==null||state!=='play'||WARDROBE.ride||WARDROBE.sheet||MISSIONS.active){MH.toast('Finish your activity and step outside first.');return}
  test={data,composition,paintings:city.snapshot(),wallState:MISSIONS.byId[city.id].state,state:MISSIONS.byId[id].state,x:P.x,z:P.z,yaw:P.yaw,lookYaw,lookPitch,intro:INTRO.stage!=='done'}
  if(test.intro)INTRO.pauseForTest()
  data=blank();composition=seed;hang();city.restore({});visit()
  if(murals){data.phase='done';data.clean=full;city.begin();nextWall()}
 }
 function endTest(){
  if(INTERIOR.busy)return
  if(INTERIOR.on){leaveRoom();const session=test;const restore=()=>{if(test!==session)return;if(INTERIOR.busy)requestAnimationFrame(restore);else if(!INTERIOR.on)endTest()};requestAnimationFrame(restore);return}
  if(active()||city.active())missionStop()
  const t=test;test=null;data=t.data;composition=t.composition;hang()
  city.restore(t.paintings);MISSIONS.byId[city.id].state=t.wallState
  MISSIONS.byId[id].state=t.state;go(t.x,t.z,t.yaw);lookYaw=t.lookYaw;lookPitch=t.lookPitch
  if(t.intro)INTRO.onBegin()
 }
 function nextWall(){
  const c=city.nearest()
  if(c)go(...c.stand,c.sign>0?0:Math.PI)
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
   if(done()&&!test.previewShow){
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
  if(data.show||(done()&&city.count()===5)||(!test&&!active()&&!city.active())){
   el('h3',panel,'','Artist Track · Gallery')
   row=el('div',panel,'row bloomTest')
   row.style.flexWrap='wrap'
   el('span',row,'',data.show?(data.visited?'Your gallery show':'Opening night'):data.book?'Fill your sketchbook':city.count()===5?'Meet the gallery curator':'Walk through a sample show')
   if(!test&&!INTERIOR.on&&!active()&&!city.active())action('Test gallery',testGallery)
   if(data.book){
    action('Draw',openBook)
    if(data.show&&!INTERIOR.on)action('To gallery',toGallery)
   }
   else if(done()&&city.count()===5)action('Talk',invite)
  }
  return !!test||active()||city.active()
 }
 return {galleryCue,get cleaned(){return !test&&data.clean===full},get drawing(){return book.open||gallery.open},invite,active,done,meet,painted,tools,tagCue,tasks,get testing(){return !!test},get washing(){return !!washing},get first(){return data.phase==='paint'}}
})()
