
window.markerLab=(()=>{
 const clock=window.animationClock,by=id=>document.getElementById(id),panel=by('markerTrack')
 const style=document.createElement('style')
 style.textContent=`
 .knifeMode :is(#directions,#modes,#people,#guide,#rig,#trail,#neutral,#phases,#export,main>aside:last-child){display:none!important}
 .knifeMode main{grid-template-columns:185px minmax(0,1fr);max-width:1250px}
 .knifeMode #scene{height:clamp(220px,40vh,510px)}
 .knifeMode #scene canvas{display:block;height:100%;max-width:100%;object-fit:contain;margin:auto}
 #markerTrack{margin:4px 0 10px;border-top:1px solid #ddd7c8;padding-top:9px;font-size:12px}
 #markerTrack .row{gap:6px}
 #markerTrack button,#markerTrack select,#markerTrack input[type=number],#knifeShortcut{font:600 12px system-ui;padding:6px 8px;border-radius:7px;border:1px solid #d7d1c1;background:#fffdf7;color:#262920;max-width:100%}
 #markerTrack button:hover,#knifeShortcut:hover{background:#f6e9ba}
 #markerTrack .addCue,#markerTrack .picked,.knifeMode #knifeShortcut{background:#f9d166;border-color:#b88b22}
 #markerTrack .rail{position:relative;margin:10px 9px 8px;background:repeating-linear-gradient(90deg,#dedacb 0 1px,transparent 1px var(--grid)),#f3f0e5;border-radius:5px;cursor:crosshair;touch-action:none}
 #markerTrack .pin{position:absolute;background:#21604c;color:white;transform:translateX(-50%);cursor:grab;padding:1px 5px;border:1px solid #164131;min-width:22px;height:23px;touch-action:none}
 #markerTrack .pin.picked{color:#261f13;background:#f9d166;border-color:#a07f25;z-index:2}
 #markerTrack .needle{position:absolute;top:-4px;bottom:-4px;border-left:2px solid #ce5a34;pointer-events:none;z-index:3}
 #markerTrack .cueRow{border-top:1px solid #ede7da;padding:6px 0}
 #markerTrack select{width:min(165px,42vw);text-overflow:ellipsis}
 #markerTrack input[type=number]{width:59px;margin:0 2px}
 #markerTrack small{font-size:11px}
 #markerTrack label{display:inline-flex;gap:3px;align-items:center;margin:0}
 #knifeShortcut{width:100%;margin:5px 0 10px}
 #markerTrack .variant{margin:0 4px 5px 0}
 `
 document.head.append(style)
 const jump=document.createElement('button')
 jump.id='knifeShortcut';jump.textContent='Butter knife ↗'
 jump.onclick=()=>clock.knife(clock.key()!==knifeTrack)
 by('actions').before(jump)
 const birdSS=(a,b,x)=>ease((x-a)/(b-a)),ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
 /*KNIFE_ART*/
 /*BIRD_ART*/
 const canvas=document.createElement('canvas');canvas.width=canvas.height=900
 canvas.setAttribute('aria-label','Pigeon pulling out the butter knife')
 function paintKnife(frame){
  if(canvas.parentNode!==by('scene'))by('scene').replaceChildren(canvas)
  const c={peck:showKnife-knifeStartOffset+frame/24,tug:0}
  rescueFrame(c)
  const grip=wingGrip(c)
  drawBird(canvas,0,2,{bodyY:0,headY:-3*c.upright-5*c.load+4*c.snap,proud:.48*c.upright+.42*c.load,flight:0,dip:.5*c.cut,blink:c.snap>.76,wingL:0,wingR:.72*(grip?.flick||0),liftL:6*c.snap,liftR:0,step:0,alert:grip?.flick||0,grip})
  canvas.style.transform='translateY('+(-12-2.4*Math.sin(Math.PI*c.draw))+'%) rotate('+(c.lean)+'rad)'
 }
 let key='',choice='knife',selected=0,fresh=true,muted=false,rate=100
 const playing=new Set(),cache=new Map()
 function reset(){
  fresh=true
  for(const a of playing)a.pause()
  playing.clear()
 }
 function preload(id){
  if(cache.has(id))return
  const a=new Audio();a.preload='auto';cache.set(id,a)
  read(id).then(url=>{a.src=url}).catch(e=>{cache.delete(id);say(e.message)})
 }
 function audition(m){
  fireMarker(project.sound,m,(id,volume,speed)=>{
   const src=cache.get(id)
   if(!src?.src){preload(id);say('Loading sound…');return}
   if(!volume)return
   const a=playing.has(src)?src.cloneNode():src
   a.currentTime=0;a.volume=volume;a.preservesPitch=false;a.playbackRate=speed
   playing.add(a)
   a.onended=a.onerror=()=>playing.delete(a)
   a.play().catch(()=>playing.delete(a))
  })
 }
 const list=()=>markersFor(project.sound,key)
 function advance(from,to,wrap){
  if(page!=='Animation Lab'||document.hidden||muted||!key)return
  if(fresh){fresh=false;from-=.0001}
  if(wrap){crossed(list(),from,Infinity,audition);from=-1}
  crossed(list(),from,to,audition)
 }
 function position(frame){
  const needle=by('cueNeedle')
  if(needle)needle.style.left=frame/(clock.count()-1)*100+'%'
 }
 function sync(){
  if(page!=='Animation Lab')return
  if(key!==clock.key()){key=clock.key();selected=0;reset();render()}
 }
 function write(fn){
  const items=structuredClone(list())
  fn(items);checkpoint()
  const mix=init();mix.markers??={};mix.markers[key]=items
  save();render()
 }
 const fileName=id=>all().find(f=>f.id===id)?.name||'Missing clip'
 function add(frame,id=choice){
  selected=list().length
  write(items=>items.push({frame,ids:[id],level:80,pitch:0}))
  clock.seek(frame-1)
 }
 function render(){
  const items=list(),n=clock.count(),demo=key===knifeTrack
  const files=all().map(f=>[f.id,f.name])
  if(!files.some(([id])=>id===choice))choice='knife'
  for(const m of items)for(const id of m.ids)preload(id)
  preload(choice)
  jump.textContent=demo?'‹ Character actions':'Butter knife ↗'
  panel.hidden=false
  const lanes=[]
  const pins=items.map((m,i)=>{
   const x=(m.frame-1)/(n-1)*100
   let row=0
   while(lanes[row]?.some(v=>Math.abs(v-x)<7))row++
   ;(lanes[row]??=[]).push(x)
   return `<button class="pin ${selected===i?'picked':''}" style="left:${x}%;top:${3+row*25}px" data-pin="${i}" aria-label="Frame ${m.frame}, ${esc(fileName(m.ids[0]))}" title="${esc(fileName(m.ids[0]))} · Drag to move">${m.frame}</button>`
  }).join('')
  panel.innerHTML=`<div class=row><b>Sound markers</b><button id=replayCue>↻ Replay</button>
   ${demo?`<select id=cueSpeed aria-label="Preview speed">${options([50,75,100,125,150].map(v=>[v,v+'% speed']),rate)}</select>`:''}
   <button id=quietCue aria-pressed="${muted}">${muted?'Unmute':'Mute'}</button>
   <button class=push id=openSounds>Sound Studio ↗</button></div>
   <div class=rail style="--grid:${100/(n-1)}%;height:${Math.max(1,lanes.length)*25+6}px">${pins}<i id=cueNeedle class=needle></i></div>
   <div class=row><select id=cueClip aria-label="New sound">${options(files,choice)}</select>
   <button id=dragCue draggable=true class=addCue>＋ Add at playhead</button><small>Or drag onto the track</small></div>
   ${items.map((m,i)=>`<div class="cueRow row" data-i="${i}">
    <label>Frame <input type=number min=1 max=${n} value=${m.frame} data-prop=frame></label>
    <select aria-label="Marker clip" data-prop=clip>${options(files,m.ids[0])}</select>
    <label>Vol <input type=number min=0 max=100 value=${m.level} data-prop=level>%</label>
    <label>Pitch <input type=number min=-12 max=12 value=${m.pitch} data-prop=pitch title="Semitones"></label>
    <button data-op=play aria-label="Preview marker">▶</button>
    <button data-op=remove aria-label="Remove marker">×</button>
    <details><summary>Variations${m.ids.length>1?' · '+m.ids.length:''}</summary>
     <small>One clip plays at random.</small><br>${files.filter(([id])=>id!==m.ids[0]).map(([id,name])=>`<label class=variant><input type=checkbox data-prop=variant value="${esc(id)}" ${m.ids.includes(id)?'checked':''}>${esc(name)}</label>`).join('')}
    </details></div>`).join('')}
   <small>${demo?'Story opening · 24 fps':'Shared by this action · 24 fps · Nearby placed characters'}${demo?'　<button id=resetKnife>Restore flick</button>':''}</small>`
  position(clock.current())
  by('dragCue').ondragstart=e=>e.dataTransfer.setData('text/plain',choice)
  const rail=panel.querySelector('.rail')
  const at=x=>{const r=rail.getBoundingClientRect();return Math.round(Math.max(0,Math.min(1,(x-r.left)/r.width))*(n-1))}
  rail.ondragover=e=>e.preventDefault()
  rail.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(files.some(([f])=>f===id))add(at(e.clientX)+1,id)}
  rail.onpointerdown=e=>{
   const pin=e.target.closest('[data-pin]')
   if(!pin){clock.seek(at(e.clientX));return}
   e.preventDefault();selected=+pin.dataset.pin
   pin.setPointerCapture(e.pointerId)
   let frame=items[selected].frame
   clock.seek(frame-1)
   pin.onpointermove=ev=>{
    if(!pin.hasPointerCapture(ev.pointerId))return
    frame=at(ev.clientX)+1;pin.textContent=frame;pin.style.left=(frame-1)/(n-1)*100+'%';clock.seek(frame-1)
   }
   pin.onpointerup=()=>{if(frame!==items[selected].frame)write(a=>a[selected].frame=frame);else render()}
   pin.onpointercancel=render
  }
  panel.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>clock.seek(items[+b.dataset.pin].frame-1))
 }
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.id==='openSounds')window.labPage('Sound Studio')
  if(b.id==='dragCue')add(clock.current()+1)
  if(b.id==='replayCue')clock.replay()
  if(b.id==='quietCue'){muted=!muted;reset();render()}
  if(b.id==='resetKnife'&&confirm('Replace this timeline with the original flick?')){checkpoint();if(project.sound?.markers)delete project.sound.markers[key];save();render()}
  if(b.dataset.op){
   const i=+b.closest('[data-i]').dataset.i
   if(b.dataset.op==='play')audition(list()[i])
   else write(a=>a.splice(i,1))
  }
 }
 panel.onchange=e=>{
  const el=e.target,p=el.dataset.prop
  if(el.id==='cueClip'){choice=el.value;preload(choice)}
  if(el.id==='cueSpeed'){rate=+el.value;clock.speed(rate)}
  if(!p)return
  const i=+el.closest('[data-i]').dataset.i
  selected=i
  write(a=>{
   const m=a[i]
   if(p==='clip')m.ids=[el.value,...m.ids.slice(1).filter(id=>id!==el.value)]
   else if(p==='variant')m.ids=el.checked?[...m.ids,el.value]:m.ids.filter(id=>id!==el.value)
   else m[p]=Math.min(+el.max,Math.max(+el.min,Math.round(+el.value)))
  })
  if(p==='frame')clock.seek(list()[i].frame-1)
  if(p==='variant')panel.querySelectorAll('details')[i].open=true
 }
 return {advance,position,reset,paintKnife,sync,invalidate(){key='';reset()}}
})()

