/* global S, templates, rigAsset, rigViewKeys, poseLayers, matrixList, paintRigLayers */
;(()=>{
 'use strict'
 const {choices,build}=window.humanFittings,model=window.creatorModel
 const labels={hair:'Hair',hat:'Hat',glasses:'Glasses',eyes:'Eyes',mouth:'Mouth',nose:'Nose',earrings:'Earrings',ears:'Ears',outfit:'Outfit'}
 const clips={Rest:1,Idle:72,Walk:24,Run:12,Wave:48,Talk:36,Hop:24}
 const angles=['Front','¾ R','Right','Rear R','Back','Rear L','Left','¾ L']
 const fields={x:['Horizontal',-70,70,'px'],y:['Vertical',-70,70,'px'],r:['Tilt',-90,90,'°'],scale:['Scale',20,220,'%'],scaleX:['Width',20,220,'%'],scaleY:['Height',20,220,'%']}
 const modal=document.createElement('dialog')
 modal.id='humanCreator'
 modal.setAttribute('aria-labelledby','hc-title')
 modal.innerHTML=`
  <div class="hc-bar">
   <strong id="hc-title">Character Creator</strong>
   <select id="hc-person" aria-label="Creator character"></select>
   <input id="hc-name" aria-label="Character name" placeholder="Character name" maxlength="55" autocomplete="off">
   <div class="hc-spacer"></div>
   <button id="hc-undo" title="Undo (⌘Z)">Undo</button><button id="hc-redo" title="Redo (⇧⌘Z)">Redo</button>
   <button id="hc-save">Create character</button><button id="hc-close" aria-label="Close creator">✕</button>
  </div>
  <div class="hc-panes">
   <div class="hc-parts"><div class="hc-kicker">Head details</div><div id="hc-parts"></div>
    <div class="hc-kicker">Body</div><div id="hc-outfit"></div>
   </div>
   <div class="hc-stage">
    <div class="hc-row hc-tools">
     <b id="hc-dir"></b>
     <div class="hc-spacer"></div>
     <button id="hc-zoom" aria-pressed="false">Head close-up</button>
     <button id="hc-compare" aria-pressed="false">Compare</button>
    </div>
    <div id="hc-screen">
     <div id="hc-before" hidden><span>Starting look</span><canvas aria-label="Starting look"></canvas></div>
     <div><span id="hc-after" hidden>Edited look</span><canvas id="hc-main" aria-label="Live character preview"></canvas></div>
    </div>
    <div id="hc-angles"></div>
    <div class="hc-transport">
     <div class="hc-row"><button id="hc-play"></button><select id="hc-motion" aria-label="Preview animation"></select>
     <select id="hc-rate" aria-label="Preview speed"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
     <div class="hc-spacer"></div><output id="hc-frame"></output></div>
     <input id="hc-scrub" aria-label="Preview frame" type="range" min="0" value="0">
    </div>
   </div>
   <div class="hc-detail">
    <div class="hc-row"><strong id="hc-detail"></strong><div class="hc-spacer"></div><button id="hc-reset">Reset fit</button></div>
    <div id="hc-options"></div>
    <div id="hc-fit">
     <div id="hc-sides" class="hc-row"></div>
     <div id="hc-scope" class="hc-row"><button data-scope="all">All views</button><button data-scope="view">This view</button></div>
     <div id="hc-fields"></div>
    </div>
    <div id="hc-hint"></div>
   </div>
  </div>
  <div class="hc-bottom"><span id="hc-status" role="status"></span><div class="hc-spacer"></div><button id="hc-discard">Discard draft</button></div>`
 document.body.append(modal)
 const q=id=>document.getElementById('hc-'+id)
 const press=(b,v)=>b.setAttribute('aria-pressed',String(!!v))
 const launch=btn('Character Creator',()=>window.openHumanCreator(),'')
 launch.id='launchCreator'
 $('newChar').before(launch)
 let data,session,rig,before,person,category,part,dir=0,scope='all',action='Walk',tick=0,zoom=false,compare=false
 let undo=[],redo=[],last,raf,playing=true,ready=false,writing=false,sequence=0,dirty=false
 const artwork=new Map(),icons=new Map()
 function status(text,bad=false){q('status').textContent=text;q('status').classList.toggle('hc-error',bad)}
 const draftKey=()=> 'scribble.human.1.'+JSON.stringify(person)
 function store(){
  dirty=true
  q('discard').disabled=false
  try{
   localStorage.setItem(draftKey(),JSON.stringify({data,name:q('name').value}))
   status('Draft saved on this Mac. '+(person?'Save changes':'Create character')+' to update the cast.')
  }catch{status('Draft is in memory only. Save your character before leaving.',true)}
 }
 function history(){
  undo.push(copy(data));if(undo.length>64)undo.shift()
  redo=[];historyButtons()
 }
 function historyButtons(){q('undo').disabled=!undo.length;q('redo').disabled=!redo.length}
 function stepDraft(from,to){
  if(!from.length)return
  to.push(data);data=from.pop();update();store()
 }
 function start(name){
  person=name
  const existing=person?S.cast[person]:null
  data=copy(model.design(existing)||model.initial())
  session=model.session(existing,S,templates)
  before=session(data)
  q('person').replaceChildren(new Option('＋ New human',''))
  for(const [key,views] of Object.entries(S.cast))if(model.design(views)?.v===1)
   q('person').add(new Option(key,key))
  q('person').value=name;q('name').value=name;q('name').readOnly=!!name
  q('save').textContent=name?'Save changes':'Create character'
  dirty=false;undo=[];redo=[]
  status('Uses Bea’s movement. Preview speed only affects playback here.')
  try{
   const draft=JSON.parse(localStorage.getItem(draftKey()))
   if(draft?.data?.v===1&&draft.data.choices&&draft.data.fits){
    data=draft.data;dirty=true
    if(!name)q('name').value=draft.name||''
    status('Restored your local draft. The cast still has the last saved version.')
   }
  }catch{}
  q('discard').disabled=!dirty
  update()
 }
 window.openHumanCreator=()=>{
  if(modal.open)return
  stop();draw()
  dir=0;scope='all';category=part='hair';action='Walk';tick=0;last=null
  playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
  zoom=false;compare=false;icons.clear();artwork.clear()
  modal.showModal()
  start(model.design(character())?.v===1?S.name:'')
  transport();layout()
  raf=requestAnimationFrame(run)
 }
 modal.oncancel=e=>{if(writing)e.preventDefault()}
 modal.onclose=()=>{cancelAnimationFrame(raf);sequence++;ready=false;artwork.clear();icons.clear();session=rig=before=null}
 q('person').onchange=e=>start(e.target.value)
 q('name').oninput=store
 q('discard').onclick=()=>{
  if(q('discard').textContent!=='Confirm discard'){
   q('discard').textContent='Confirm discard'
   q('discard').onblur=()=>{q('discard').textContent='Discard draft'}
   return
  }
  q('discard').textContent='Discard draft'
  try{localStorage.removeItem(draftKey())}catch{}
  start(person)
 }
 q('undo').onclick=()=>stepDraft(undo,redo)
 q('redo').onclick=()=>stepDraft(redo,undo)
 q('close').onclick=()=>modal.close()
 q('save').onclick=async()=>{
  const name=q('name').value.trim()
  if(!name||name in Object.prototype||(!person&&(Object.hasOwn(S.cast,name)||Object.hasOwn(templates,name)))){
   status('Enter a new, unique character name.',true);q('name').focus();return
  }
  if(!ready||writing)return
  if(!db){status('Local storage unavailable. Keep this draft open.',true);return}
  const views=copy(rig.views)
  if(!Object.values(views).every(validRig)){
   status('A custom layer needs its parent. Restore the missing part or change its parent in Parts.',true);return
  }
  writing=true;modal.inert=true
  try{
   rememberPart()
   baseEdit(()=>{
    Object.assign(S.custom,rig.custom)
    S.cast[name]=views
    sourceForCast()
    restorePart(name,{view:rigViewKeys[dir],pose:action,part:activeLayers()[0]?.id||'head'})
   })
   if(S.cast[name]!==views)throw Error('Could not store this rig.')
   if(!await flush()){
    step(historyList,future)
    throw Error('Local save failed. Your draft is still available.')
   }
   try{localStorage.removeItem(draftKey())}catch{}
   window.publishCast?.()
   modal.close()
  }catch(e){status(e.message,true)}
  finally{modal.inert=false;writing=false}
 }
 // Preload complete views before replacing the visible frame. The editor cache
 // and the live project never have to contain a half-assembled draft.
 function source(set){return {...S,custom:{...S.custom,...set.custom}}}
 function load(url){
  if(!artwork.has(url)){
   const img=new Image()
   img.src=url;artwork.set(url,{img,job:img.decode()})
  }
  return artwork.get(url)
 }
 function rebuild(){
  const id=++sequence
  ready=false;q('save').disabled=true
  try{
   rig=session(data)
   const jobs=new Set()
   for(const set of [rig,before]){
    const project=source(set)
    for(const k of new Set(Object.values(set.views).flatMap(artworkKeys))){
     const item=rigAsset(project,k)
     jobs.add(load(item.url).job)
     if(item.talk)jobs.add(load(item.talk.url).job)
    }
   }
   Promise.all(jobs).then(()=>{
    if(sequence!==id)return
    ready=true;repaint(true);q('save').disabled=false
   }).catch(e=>{if(sequence===id){ready=false;status('Preview unavailable. '+e.message,true)}})
  }catch(e){status(e.message,true)}
 }
 const ids=key=>model.groups[key]||[key==='outfit'?'body':key]
 function activeLayers(){
  return rig.views[rigViewKeys[dir]].filter(l=>model.matches(part==='outfit'?'body':part,l,rigViewKeys[dir])&&!l.hide)
 }
 function icon(key,pick){
  const id=key+'/'+pick
  if(!icons.has(id)){
   const set=build({...model.initial().choices,[key]:pick},S,templates)
   const l=set.views.front.find(l=>ids(key).includes(l.id))
   icons.set(id,l?rigAsset(source(set),l.k)?.url:'')
  }
  const box=document.createElement('span')
  box.setAttribute('aria-hidden','true')
  box.className='hc-icon hc-'+key
  if(icons.get(id)){
   const img=new Image();img.src=icons.get(id);img.alt='';box.append(img)
  }else box.textContent='∅'
  return box
 }
 function update(){
  historyButtons();rebuild()
  q('parts').replaceChildren();q('outfit').replaceChildren()
  for(const [key,title] of Object.entries(labels)){
   const pick=data.choices[key],b=btn('',()=>{category=part=key;update()})
   b.prepend(icon(key,pick))
   const text=document.createElement('span'),caption=document.createElement('small')
   text.textContent=title;caption.textContent=choices[key]?.[pick]||'Shape';text.append(caption);b.append(text)
   press(b,category===key)
   q(key==='outfit'?'outfit':'parts').append(b)
  }
  q('detail').textContent=labels[category]
  q('options').replaceChildren()
  for(const [key,title] of Object.entries(choices[category]||{})){
   const b=btn(title,()=>{
    if(data.choices[category]===key)return
    history();data.choices[category]=key;store();update()
   })
   b.prepend(icon(category,key));press(b,data.choices[category]===key)
   q('options').append(b)
  }
  fitUI()
 }
 function fitUI(){
  q('dir').textContent=angles[dir]
  Array.from(q('angles').children).forEach((b,i)=>press(b,dir===i))
  const body=category==='outfit',sides=q('sides')
  sides.replaceChildren()
  if(model.groups[category]){
   for(const [i,key] of [category,...model.groups[category].slice(0,2)].entries()){
    const b=btn(['Both','Left','Right'][i],()=>{part=key;fitUI()})
    press(b,key===part);sides.append(b)
   }
  }
  q('fit').hidden=body
  const active=activeLayers().length>0
  q('reset').hidden=body
  for(const b of q('scope').children)press(b,b.dataset.scope===scope)
  q('hint').textContent=body?'Outfits use the same body joints in all eight views.':data.choices[category]==='none'?'Choose a style to fit this part.':
   !active?'This part is out of view. Turn to the front or select the visible side.':
   scope==='all'?'Changes follow this part in every pose and view.':'This view adds a separate adjustment to the all-views fit.'
  syncValues()
 }
 const scopeKey=()=>scope==='all'?'all':rigViewKeys[dir]
 const adjustments=()=>data.fits[part]?.[scopeKey()]||{}
 function syncValues(){
  const values=adjustments(),missing=!activeLayers().length
  q('reset').disabled=!Object.keys(values).length
  for(const key of Object.keys(fields)){
   const value=values[key]??model.neutral[key]
   for(const el of [q('slide-'+key),q('num-'+key)]){
    el.value=value;el.disabled=missing
   }
  }
 }
 q('reset').onclick=()=>{
  history();delete data.fits[part][scopeKey()];store();rebuild();syncValues()
 }
 for(const b of q('scope').children)b.onclick=()=>{scope=b.dataset.scope;fitUI()}
 for(const [key,[title,min,max,unit]] of Object.entries(fields)){
  const row=document.createElement('div')
  row.className='hc-field'
  row.innerHTML=`<label for="hc-num-${key}">${title}</label><input type="range" aria-label="${title} slider" id="hc-slide-${key}"><input type="number" id="hc-num-${key}"><small>${unit}</small>`
  q('fields').append(row)
  const slider=q('slide-'+key),number=q('num-'+key)
  for(const input of [slider,number]){
   Object.assign(input,{min,max,step:.1})
   let editing=false
   input.oninput=()=>{
    if(!Number.isFinite(input.valueAsNumber))return
    const value=Math.max(min,Math.min(max,input.valueAsNumber))
    if(!editing){history();editing=true}
    const active=(data.fits[part]??={})
    ;(active[scopeKey()]??={})[key]=value
    if(input===number)slider.value=value
    else number.value=value
    q('reset').disabled=false
    store();rebuild()
   }
   input.onchange=input.onblur=()=>{editing=false;syncValues()}
   input.onkeydown=e=>{
    if(e.key==='Enter'){input.blur();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault()
     const delta=(e.shiftKey?10:e.altKey?.1:1)*(e.key==='ArrowDown'?-1:1)
     input.value=Math.round((+input.value+delta)*10)/10
     input.oninput();syncValues()
    }
   }
  }
 }
 function layout(){
  press(q('zoom'),zoom);press(q('compare'),compare)
  q('before').hidden=q('after').hidden=!compare
  repaint()
 }
 function renderTo(canvas,set,i,small=false){
  const w=Math.round(canvas.clientWidth*2),h=Math.round(canvas.clientHeight*2)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const c=canvas.getContext('2d'),project=source(set)
  c.resetTransform();c.clearRect(0,0,w,h)
  const act=small?'Rest':action,time=act==='Rest'?null:Math.floor(tick)/clips[act]
  const ls=poseLayers(set.views[rigViewKeys[i]],act),motion=$('motion'),old=motion.value
  try{
   motion.value=act
   const mats=matrixList(time,{part:person||'Creator preview',dir:i,act},ls,project)
   const head=ls.find(l=>l.id==='head')
   const close=zoom&&!small&&head
   const center=close?mats.get(head).transformPoint({x:head.x,y:head.y-52}):{x:240,y:214}
   const scale=close?Math.min(h/218,w/235):Math.min(h/(small?390:434),w/(small?240:340))
   const base=new DOMMatrix().translate(w/2,h*.51).scale(scale).translate(-center.x,-center.y)
   if(!small&&!close){
    c.setTransform(base);c.fillStyle='#34270920';c.beginPath();c.ellipse(240,386,60,4,0,0,2*Math.PI);c.fill()
   }
   const asset=k=>rigAsset(project,k)
   paintRigLayers(c,base,mats,ls,act,time,asset,(k,speak)=>load((speak?asset(k).talk:asset(k)).url).img,im=>im)
  }finally{motion.value=old}
 }
 function repaint(strip=false){
  if(!modal.open||!ready)return
  renderTo(q('main'),rig,dir)
  if(compare)renderTo(q('before').querySelector('canvas'),before,dir)
  if(strip)q('angles').querySelectorAll('canvas').forEach((canvas,i)=>renderTo(canvas,rig,i,true))
  q('frame').textContent=(Math.floor(tick)+1)+' / '+clips[action];q('scrub').value=Math.floor(tick)
 }
 function run(now){
  if(!modal.open)return
  const delta=last==null?0:Math.min(now-last,100);last=now
  if(playing&&ready&&action!=='Rest'&&!document.hidden){
   const prior=Math.floor(tick)
   tick=(tick+delta*.024*Number(q('rate').value))%clips[action]
   if(prior!==Math.floor(tick))repaint()
  }
  raf=requestAnimationFrame(run)
 }
 function transport(){
  const rest=action==='Rest'
  q('motion').value=action
  q('play').disabled=q('scrub').disabled=rest
  q('play').textContent=playing&&!rest?'Ⅱ Pause':'▶ Play'
  q('scrub').max=clips[action]-1
  repaint()
 }
 for(const [i,label] of angles.entries()){
  const b=btn(label,()=>{dir=i;fitUI();repaint()})
  b.prepend(document.createElement('canvas'));q('angles').append(b)
 }
 for(const act in clips)q('motion').add(new Option(act==='Rest'?'Stand':act,act))
 q('motion').onchange=e=>{action=e.target.value;tick=0;transport()}
 q('play').onclick=()=>{playing=!playing;transport()}
 q('scrub').oninput=e=>{playing=false;tick=+e.target.value;transport()}
 q('zoom').onclick=()=>{zoom=!zoom;layout()}
 q('compare').onclick=()=>{compare=!compare;layout()}
 modal.onkeydown=e=>{
  if(e.target.matches('input,select'))return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
   e.preventDefault();q(e.shiftKey?'redo':'undo').click()
  }
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();q('angles').children[(dir+(e.key==='ArrowLeft'?7:1))%8].click()
  }
 }
 new ResizeObserver(()=>repaint(true)).observe(q('screen'))
})()
