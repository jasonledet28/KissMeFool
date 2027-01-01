// Preview the same artwork and motion curves as Playtest, without a player,
// mission, world clock or active dialogue. One preview runs at a time.
const effectGroups={
 Guidance:[
  ['gumArrow','Gum arrow','Draw attention to a pickup.'],
  ['arrival','Arrow and circle','Show where to stand or move.'],
  ['circle','Arrival circle','Mark the destination after the player steps inside.']
 ],
 Reactions:[
  ['lines','Three-line exclamation','A quick startle or moment of recognition.'],
  ['question','Question mark','Curiosity'],['exclaim','Exclamation mark','Surprise'],
  ['heart','Hearts','Affection'],['star','Stars','Excitement'],['idea','Light bulb','Idea'],
  ['worry','Sweat drop','Worry'],['bolt','Lightning bolt','Urgency'],
  ['storm','Storm cloud','Frustration'],['sleep','Sleep','Sleepiness']
 ]
}
function effectList(group){
 return `<style>
 #cueReview{display:grid;grid-template-columns:minmax(156px,26%) 1fr;gap:18px;align-items:start}
 #cueReview aside{display:grid;gap:5px}
 #cueReview aside button{text-align:left;padding:8px 10px;display:flex;align-items:center;gap:8px}
 #cueReview aside button[aria-pressed=true]{background:var(--studio-forest);color:white}
 #cueReview aside svg.dlGlyph{width:23px;height:23px;display:block}
 #cueReview article{position:sticky;top:10px;min-width:0}
 #cueReview h2{font-size:19px;margin:0 0 8px}
 #cueStage{background:#a3c1b6;border-radius:14px;display:grid;place-items:center;height:clamp(170px,42vh,450px);overflow:hidden}
 #cueStage>div{position:relative;width:min(100%,440px,64vh);aspect-ratio:1.6}
 #cueStage canvas{width:100%;height:100%;display:block}
 #cueStage svg.dlGlyph{position:absolute;left:40%;top:32%;width:20%;height:32%;display:block;overflow:visible}
 #cueReview footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:10px 0}
 #cueReview input{flex:1;min-width:70px;accent-color:var(--studio-forest)}
 #cueReview p{margin:8px 0;font-size:14px}
 @media(max-height:650px){
  #cueReview{grid-template-columns:minmax(174px,26%) 1fr;gap:12px}
  #cueReview aside button{padding:3px 6px;font-size:12px}
  #cueReview aside svg.dlGlyph{width:19px;height:19px}
 }
 </style><div id="cueReview"><aside aria-label="${group} effects">
 ${effectGroups[group].map(([key,label])=>`<button data-cue="${key}">${reactionNames[key]?dialogueStudio.glyph(key):''}${label}</button>`).join('')}
 </aside><article><h2 id="cueTitle"></h2><div id="cueStage"><div id="cueImage"></div></div>
 <footer><button id="cuePlay" class="primary">Pause</button><button id="cueReplay">Replay</button>
 <input type="range" id="cueTime" aria-label="Effect time" min="0" step=".01"></footer>
 <p id="cueNote"></p></article></div>`
}
function bindEffectList(group){
 const THREE=window.THREE,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 // Draw the game marker textures once. Their local vertices supply the
 // flexible arrow shaft while the preview projects the ground to an ellipse.
 const H=()=>0
 let _mT=0
 function surface(draw,w,h){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=384
  draw(canvas.getContext('2d'),384,384)
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial())
  mesh.userData.art=canvas
  return mesh
 }
 const MH={card:surface,decal:surface}
 /*GUIDANCE_ART*/
 /*REACTION_MOTION*/
 const stage=get('cueImage'),slider=get('cueTime'),play=get('cuePlay')
 const buttons=get('cueReview').querySelectorAll('[data-cue]')
 let time=0,frame=0,last=0,paint,cleanup=()=>{}
 function marker(key){
  const canvas=document.createElement('canvas')
  canvas.width=800;canvas.height=500;stage.replaceChildren(canvas)
  const c=canvas.getContext('2d')
  if(key==='lines'){
   const strokes=/*STARTLE_STROKES*/
   return t=>{
    c.clearRect(0,0,800,500);c.save();c.translate(400,250);c.rotate(-1.13)
    c.lineCap='round';c.strokeStyle='#241d17'
    const size=birdSS(0,.09,t)*(1-birdSS(.53,.65,t))
    for(const [x,y,x2,y2] of strokes){
     c.beginPath();c.moveTo((x-74)*6,(18-y)*6)
     c.lineTo((x-74+(x2-x)*size)*6,(18-y+(y-y2)*size)*6)
     c.lineWidth=Math.max(.01,26*size);c.globalAlpha=size;c.stroke()
    }
    c.restore()
   }
  }
  const gum=key==='gumArrow',landing=gum?null:landingCircle(0,0)
  const arrow=gum?attentionArrow(0,0,.16,false):key==='arrival'?crossingArrow(landing):null
  cleanup=()=>{for(const m of [arrow,landing?.mesh])if(m){m.geometry.dispose();m.material.dispose()}}
  return t=>{
   c.clearRect(0,0,800,500)
   if(gum){
    arrow.userData.attentionTime=t;flexAttentionArrow(arrow,0)
    const p=arrow.geometry.attributes.position
    for(let i=0;i<8;i++){
     const x=p.getX(2*i),next=p.getX(2*i+2)
     c.setTransform(1,0,(next-x)*600/41,1,400+x*600,86+i*41)
     c.drawImage(arrow.userData.art,0,i*48,384,48,0,0,294,42)
    }
    c.resetTransform();return
   }
   _mT=t
   const tint='#'+landing.pulse().getHexString()
   function draw(mesh,x,y,w,h,alpha){
    c.globalCompositeOperation='source-over';c.globalAlpha=alpha
    c.drawImage(mesh.userData.art,x,y,w,h)
    c.globalAlpha=1;c.globalCompositeOperation='source-atop';c.fillStyle=tint;c.fillRect(x,y,w,h)
   }
   draw(landing.mesh,124,arrow?274:153,552,194,landing.mesh.material.opacity)
   if(arrow)draw(arrow,307,106-24*Math.sin(t*3),186,226,1)
  }
 }
 function reaction(name){
  stage.innerHTML=dialogueStudio.glyph(name).repeat(3)
  const icons=stage.querySelectorAll('svg.dlGlyph')
  const marks=Array.from(icons,()=>new THREE.Object3D())
  const state={name,main:marks[0],sides:marks.slice(1),t:0}
  state.main.material={}
  return t=>{
   state.t=t;guideMarks(state)
   marks.forEach((m,i)=>{
    const el=icons[i]
    el.style.visibility=m.visible?'visible':'hidden'
    el.style.transform=`translate(${m.position.x*415}%,${(-m.position.y-.07)*415}%) rotate(${-m.rotation.z}rad) scale(${m.scale.x})`
   })
  }
 }
 function pause(){cancelAnimationFrame(frame);frame=0;play.textContent='Play'}
 function step(now){
  time=(time+(now-last)/1000)%Number(slider.max);last=now
  paint(time);slider.value=time;frame=requestAnimationFrame(step)
 }
 function start(){pause();play.textContent='Pause';last=performance.now();frame=requestAnimationFrame(step)}
 function select(i){
  pause();cleanup();cleanup=()=>{}
  const [key,label,note]=effectGroups[group][i]
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.cue)))
  get('cueTitle').textContent=label;get('cueNote').textContent=note
  slider.max=key==='gumArrow'?1.16:group==='Guidance'?TAU/3:key==='lines'?1.1:2.2
  paint=reactionNames[key]?reaction(key):marker(key)
  const saved=effectFeedback(group,key,get('cueReview'),select,()=>({time}),pause)
  if(saved&&Number.isFinite(saved.time)){
   time=Math.max(0,Math.min(+slider.max,saved.time));slider.value=time;paint(time)
  }else{time=0;start()}
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 play.onclick=()=>frame?pause():start()
 get('cueReplay').onclick=()=>{time=0;start()}
 slider.oninput=()=>{pause();time=+slider.value;paint(time)}
 leaveConstruction=()=>{pause();cleanup()}
 select(Math.max(0,effectGroups[group].findIndex(([key])=>key===effectReturn?.key)))
}
