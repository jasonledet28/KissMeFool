// Shared by the editor and the game. The native project file stores overrides
// only, so untouched properties keep following the game defaults.
const labDesign=(()=>{
 const TAU=Math.PI*2
 const items={},defaults={}
 function define(id,name,group,description,fields,more={}){
  items[id]={id,name,group,description,fields,...more}
  defaults[id]=Object.fromEntries(Object.entries(fields).map(([key,f])=>[key,f[1]]))
 }
 const base=color=>['Base color',color],ink=color=>['Ink',color]
 const patches=n=>['Soft patches',n,0,n*2],grain=n=>['Ink specks',n,0,2000,10]
 define('grass','Grass','Ground','Park lawns, yards and cemetery grass. Curved marks are painted into the grass.',{
  base:base('#dec36b'),ink:ink('#282614'),patches:patches(70),blades:['Blade strokes',5200,0,10400,100],tufts:['Curved marks',46,0,100]})
 define('water','Water','Water','Harbor and shore. Both wave layers, current speed and shimmer feed the water shader.',{
  base:base('#93bfc2'),ink:['Wave color','#6e9ea4'],waves:['Base waves',26,0,80],marks:['Floating marks',19,0,60],weight:['Line width',30,5,65,1,'tenths'],flow:['Current speed',100,0,200,5,'%'],shimmer:['Shimmer',100,0,200,5,'%']})
 define('puddle','Puddles','Water','Rain pools on the sidewalks. Editing the artwork leaves the jump and splash zones intact.',{
  base:base('#788caa'),shine:['Reflection','#ffffff'],opacity:['Water opacity',78,0,100,1,'%'],glint:['Reflection opacity',75,0,100,1,'%']})
 define('street','Streets','Ground','Asphalt on streets and avenues. Road markings stay in place.',{
  base:base('#797f82'),patches:patches(16),grain:grain(820),hatch:['Hatching',100,0,100,1,'%'],cracks:['Cracks',5,0,20]})
 define('sidewalk','Sidewalk','Ground','Sidewalks, paved paths and yards. Joints apply to sidewalk slabs only.',{
  base:base('#d4ccbc'),grain:grain(900),size:['Speck size',12,3,35,1,'tenths'],strength:['Stipple opacity',100,0,100,1,'%'],joint:['Joint color','#1a1a1a'],joints:['Joint opacity',20,0,100,1,'%']})
 const textureIds=Object.keys(items)
 const black='#1a1a1a',paper='#fcfaf4',cream='#f3eee4'
 const ui=(id,name,group,description,sample,fields={},more={})=>{
  define(id,name,group,description,{...fields,scale:['Scale',100,65,145,1,'%'],x:['Move right',0,-120,120,1,'px'],y:['Move down',0,-90,90,1,'px']},{sample,selector:'#'+id,...more})
 }
 const text=(size,color=black)=>({ink:['Text',color],size:['Type size',size,10,54,1,'px']})
 const panel=(size,fill=paper,radius=12,alpha=100)=>({...text(size),base:['Fill',fill],edge:['Border',black],radius:['Corners',radius,0,38,1,'px'],alpha:['Fill opacity',alpha,0,100,1,'%']})
 const dark=size=>({...text(size,'#f5efe0'),base:['Fill','#1a1a1a'],alpha:['Fill opacity',92,0,100,1,'%']})
 const controls='Controls',hud='HUD',story='Dialogue',missions='Missions'
 for(const [id,name,key] of [['homeBtn','Home',''],['walkKey','Walk','F'],['jumpKey','Jump','J'],['leftKey','Turn left','L'],['rightKey','Turn right','R']]){
  ui(id,name,controls,key?'Touch control along the lower edge of the game.':'Returns to the treehouse once it is unlocked.','',{base:['Button color',black],alpha:['Button opacity',58,10,100,1,'%']},{icon:true,selector:key?'#ui button[data-k="'+key+'"]':'#homeBtn'})
 }
 ui('runKey','Run',controls,'Hold while moving forward to run, kick faster or pedal faster.','',{base:['Button color',black],alpha:['Button opacity',50,10,100,1,'%'],gauge:['Stamina','#7bef76']},{icon:true,selector:'#shoeRun'})
 ui('tasksBtn','Tasks button',controls,'Opens the mission list.','TASKS',{...text(11,paper),base:base('#4a4440')})
 ui('mapBox','Mini map',hud,'The small map in the upper right. The expanded map has its own layout.','',{opacity:['Opacity',100,25,100,1,'%']},{selector:'#mapBox:not(.big)'})
 ui('where','Street name',hud,'Location label under the mini map.','Montgomery Pl',{...text(13),opacity:['Opacity',70,20,100,1,'%']})
 ui('dayClock','Day clock',hud,'Day and time during neighborhood play.','☀　Day 3　10:45',panel(14,paper,16,94))
 ui('coinCount','Coin counter',hud,'Pulses on Pocket when money changes.','🪙 24',{...panel(18,'#241f1c',24),...text(18,'#ffda35')})
 ui('gumCount','Gum counter',hud,'Top-center progress during the gum hunt.','7 / 10',text(15,'#ffce59'))
 ui('count','Pieces counter',hud,'Collected pieces in the collection challenge.','Pieces 8',panel(15,cream,0,85))
 ui('ropeCount','Jump rope score',hud,'Floating score above the player. The end state uses its own color.','12',{size:['Type size',46,18,72,1,'px']})
 ui('prompt','Action prompt',hud,'Interaction hints above the movement controls.','Tap to talk',panel(15,cream,0,90))
 ui('talkCue','Talk indicator',story,'Three dots above a character before a conversation.','•••',{...text(26,'#f5efe0'),base:base('#1f1d1b'),edge:['Outline',black],weight:['Outline width',4,1,8]},{selector:'#bubble:not(.open)'})
 ui('bubble','Speech bubble',story,'Open conversations at bottom center.','Wanna play?',{...text(22,'#f5efe0'),base:base('#1f1d1b'),edge:['Outline',black],weight:['Outline width',3,1,8]},{selector:'#bubble.open'})
 ui('introBox','Pigeon dialogue',story,'Shared story dialogue, including the opening and gum lesson.','<b>PIGEON</b>Follow me!',{...text(17,'#f5efe0'),typeDelay:['Typing speed',75,15,90,1,'ms'],nameSize:['Character name size',13,9,32,1,'px'],size:['Dialogue size',17,10,54,1,'px'],base:base('#1f1d1b'),accent:['Speaker','#f2d35c'],edge:['Outline',black]})
 ui('p2Choice','Story choice',story,'Decision cards in the second chapter.','<b>ONE MORE THING</b>Ready to go?',{...dark(17),alpha:['Fill opacity',94,0,100,1,'%'],accent:['Speaker','#f2d35c']})
 ui('quest','Quest prompt',missions,'Objective at the top of the screen.','Find the lost things',panel(15,cream,0,90))
 ui('mHud','Mission progress',missions,'Current mission and progress.','Puddle jumper　3 / 10',panel(15,paper,12,95))
 ui('p2Timer','Mission timer',missions,'Time remaining during a timed challenge.','0:42',dark(18))
 ui('tasksPanel','Tasks panel',missions,'Task list and progress rows.','<strong>Tasks</strong><br>Find the lost things　2 / 3',panel(15,paper,16,97))
 ui('invBig','Inventory panel',missions,'Expanded list of collected items.','<strong>Inventory</strong><br>Tickets　× 2',panel(16,cream,0,94))
 // These guide entries style the artwork only. The game's touch targets stay fixed.
 define('dismiss','Close',controls,'The shared X on the watch, Pocket and other overlays.',{
  face:['Face','#fcfaf4'],line:['Ink','#2a2118'],weight:['X stroke',4.2,2,6,.1,'px'],wiggle:['Wiggle',true]},{selector:'svg.gameCloseArt[data-dismiss]'})
 for(const [id,name,description] of [
  ['pocketButton','Pocket','Inventory shortcut at the top left during play.'],
  ['decorateHome','Decorate','The cream chair at the top of the treehouse.']
 ])define(id,name,controls,description,{scale:['Artwork size',100,80,110,1,'%']},{selector:'#'+id+'>svg'})
 /*BUTTONS*/
 const uiIds=Object.keys(items).filter(id=>!textureIds.includes(id))
 function read(id,bank){
  const out={...defaults[id]}
  for(const [key,[,v,min,max]] of Object.entries(items[id].fields)){
   const n=bank?.[id]?.values?.[key]
   if(typeof v==='boolean'){
    if(typeof n==='boolean')out[key]=n
   }else if(typeof v==='string'?typeof n==='string'&&/^#[a-f0-9]{6}$/i.test(n):Number.isFinite(n)&&n>=min&&n<=max)out[key]=n
  }
  return out
 }
 function css(id,o,s=items[id].selector,preview=false){
  if(items[id].shape)return s?buttonCSS(id,o,s,preview):''
  const d=defaults[id],r=[]
  let extra=''
  const edit=key=>o[key]!=null&&(preview||o[key]!==d[key])
  const set=(p,v)=>r.push(p+':'+v+'!important')
  const rule=(sub,prop,value)=>{extra+=s+' '+sub+'{'+prop+':'+value+'!important}'}
  if(edit('scale'))set('scale',o.scale/100)
  if(edit('x')||edit('y'))set('translate',o.x+'px '+o.y+'px')
  if(edit('opacity'))set('opacity',o.opacity/100)
  if(id==='introBox'){
   if(edit('nameSize'))rule('b','font-size',o.nameSize+'px')
   if(edit('size'))rule('.t','font-size',o.size+'px')
  }else if(edit('size'))set('font-size',o.size+'px')
  if(edit('ink'))set('color',o.ink)
  if(edit('radius'))set('border-radius',o.radius+'px')
  if(id==='dismiss'){
   if(edit('face'))rule('path:first-child','fill',o.face)
   if(edit('line'))rule('path','stroke',o.line)
   if(edit('weight'))rule('path:last-child','stroke-width',o.weight)
   if(o.wiggle===false){
    // The filter is on the parent in play. The green check and speech
    // outlines share its definition, so never modify the filter itself.
    const owner=preview?s:'body button:has(> svg.gameCloseArt[data-dismiss])'
    extra+=owner+'{filter:none!important}'
   }
  }else if(items[id].icon){
   if(edit('gauge'))rule('.stamina','stroke',o.gauge)
   if(edit('base'))rule('svg > circle','fill',o.base)
   if(edit('alpha'))rule('svg > circle','fill-opacity',o.alpha/100)
  }else if(id==='bubble'||id==='talkCue'||id==='introBox'){
   const shape=id==='introBox'?'.cloud path':'#bubbleBody path'
   if(edit('ink')&&id!=='introBox')rule(id==='bubble'?'#bubbleText':'#bubbleLabel','color',o.ink)
   if(speechButtons[id])extra+=buttonCSS(id,o,preview?s+' button':speechButtons[id],preview)
   if(edit('base'))rule(shape,'fill',o.base)
   if(edit('edge'))rule(shape,'stroke',o.edge)
   if(edit('weight'))rule(shape,'stroke-width',o.weight)
  }else{
   if(edit('base')||edit('alpha'))set('background-color',o.base+Math.round((o.alpha??100)*255/100).toString(16).padStart(2,'0'))
   if(edit('edge'))set('border-color',o.edge)
  }
  if(edit('accent')){
   rule('b','color',o.accent)

  }
  return (r.length?s+'{'+r.join(';')+'}':'')+extra
 }
 /*DRAWING*/
 const paint=(id,o=defaults[id])=>({street,grass,sidewalk,puddle,water})[id](o)
 // One stylesheet per game. Replacing it also clears the last override on
 // Reset. Existing controls keep their pointer capture, focus and handlers.
 let styles
 let typeDelay=defaults.introBox.typeDelay
 // Keep the full line and its actions in layout. Hidden actions cannot
 // take a tap, keyboard focus or start the Next arrow's animation.
 const actionBeat=250
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter():null
 function typeSpeech(line,text,{buttons=[],delay=typeDelay,lead=0,onLetter,onFinish}={}){
  const units=segmenter?Array.from(segmenter.segment(text),s=>s.segment):Array.from(text)
  const letters=units.map(ch=>{
   const span=document.createElement('span')
   span.textContent=ch
   span.style.visibility='hidden'
   return span
  })
  line.replaceChildren(...letters)
  let index=0,timer,typing=true,waiting=false
  function actions(show){
   for(const button of buttons){
    button.disabled=!show
    button.style.visibility=show?'':'hidden'
   }
  }
  function finish(){
   if(!typing)return
   clearTimeout(timer)
   typing=false
   globalThis.gameSound?.endSpeech?.(units)
   // A skip reveals the remaining text without playing its spoken beats.
   while(index<letters.length)letters[index++].style.visibility=''
   if(buttons.length){
    waiting=true
    timer=setTimeout(()=>{waiting=false;actions(true)},actionBeat)
   }
   onFinish?.()
  }
  function tick(){
   if(index<letters.length){
    globalThis.gameSound?.speechLetter?.(units,index)
    onLetter?.(units,index)
    letters[index++].style.visibility=''
   }
   if(index===letters.length)finish()
   else timer=setTimeout(tick,delay)
  }
  actions(false)
  if(lead)timer=setTimeout(tick,lead)
  else tick()
  return {finish,get typing(){return typing},get waiting(){return waiting},
   cancel(){clearTimeout(timer);typing=waiting=false;globalThis.gameSound?.endSpeech?.(units)}}
 }
 function applyUI(bank){
  const paints={}
  const rules=[]
  for(const id of uiIds){
   const values=read(id,bank)
   if(id==='introBox')typeDelay=values.typeDelay
   if(items[id].shape==='canvas'){
    paints[id]={}
    for(const [field,value] of Object.entries(values)){
     if(value!==defaults[id][field])paints[id][field]=value
    }
   }else rules.push(css(id,values))
  }
  globalThis.scribbleButtonPaint=(id,key,original)=>paints[id]?.[key]??original
  if(!styles){
   styles=document.createElement('style')
   styles.id='uiGuideStyles'
   document.head.append(styles)
  }
  styles.textContent=rules.filter(Boolean).join('\n')
 }
 function apply(bank){
  applyUI(bank)
  if(!bank)return
  const update=(texture,canvas)=>{texture.image=canvas;texture.needsUpdate=true}
  for(const id of textureIds){
   if(!Object.keys(bank[id]?.values||{}).length)continue
   const o=read(id,bank),tile=paint(id,o)
   if(id==='water'){
    tile.forEach((layer,i)=>update(PIER_V.tex[i],layer))
    PIER_V.flow=o.flow/100;PIER_V.water.shimmer.value=o.shimmer/100
   }else{
    update({street:roadTex,grass:grassTex,sidewalk:swTex,puddle:WEATHER.puddleTexture}[id],tile)
    if(id==='sidewalk'){jointInk.color.set(o.joint);jointInk.opacity=o.joints/100}
   }
  }
 }
 return {typeSpeech,get typeDelay(){return typeDelay},items,defaults,textureIds,uiIds,read,css,paint,water,apply,applyUI,buttonGroups,buttonCSS,speechButtons}
})()
