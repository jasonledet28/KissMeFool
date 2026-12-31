// The shared design is project data. Do not rewrite the drawing library.
// The 3D builder resolves each side separately against the saved Stand.
function openSharedParts(dialog,rows,current,done){
 const wearers=['pizza','surveyor','buyer'].map(id=>rows.find(r=>r.id===id))
 const defaults={color:'#302521',trim:'#fff8e9',toe:1}
 const initial=project.parts3D||{}
 const style={...defaults,...initial.slipOn},fit={...initial.fit}
 const hand={size:1,depth:1,...initial.hand},handFit={...initial.handFit}
 const settings=()=>({...initial,slipOn:{...style},fit:{...fit},hand:{...hand},handFit:{...handFit}})
 let hands=false
 let selected=wearers.find(r=>r.id===current)||wearers[0]
 let view=1,engine,timer,serial=0,dirty=false,applied=false,closed=false
 const linked=new Map()
 const el=id=>dialog.querySelector('#sp'+id)
 dialog.innerHTML=`
  <div class="sp-heading"><div><small><span id="partsTitle">3D PARTS · THREE CHARACTERS</span></small>
   <div id="spTypes"><button aria-pressed="true">Slip-ons</button> <button aria-pressed="false">Hands</button></div></div>
   <div id="spAngles"><button data-view="0">Front</button><button data-view="1">¾</button><button data-view="2">Side</button><button data-view="4">Back</button></div>
   <button id="spClose">Back to review</button></div>
  <div class="sp-cast">${wearers.map(r=>`<button data-owner="${r.id}"><strong>${esc(r.name)}</strong><canvas width="530" height="680"></canvas><span></span></button>`).join('')}</div>
  <div class="sp-controls">
   <fieldset id="spHands" hidden><legend>Animation Lab · open palm</legend>
    <label>Size <input type="range" id="spScale" min="85" max="115"><output id="spScaleOut"></output></label>
    <label>Depth <input type="range" id="spDepth" min="85" max="115"><output id="spDepthOut"></output></label>
    <button id="spNatural">Original hands</button>
   </fieldset>
   <fieldset id="spShoes"><legend>Shared design</legend>
    <label>Upper <input type="color" id="spColor"></label>
    <label>Trim <input type="color" id="spTrim"></label>
    <label>Toe width <input type="range" id="spToe" min="90" max="110"><output id="spToeOut"></output></label>
    <button id="spRust">Rust &amp; gold</button>
    <button id="spReset">Original style</button>
   </fieldset>
   <fieldset><legend id="spWho"></legend>
    <label>Size <input type="range" id="spSize" min="85" max="115"><output id="spSizeOut"></output></label>
    <button id="spRestore">Original fit</button>
   </fieldset>
  </div>
  <div class="sp-foot"><div><strong id="spStatus" role="status"></strong><div>Shared edits affect linked shoes in review and in game. Custom shoes keep their own art and fit.</div></div>
  <button id="spApply" class="primary" disabled>Apply changes</button></div>`
 const cards=[...dialog.querySelectorAll('[data-owner]')]
 const status=msg=>{el('Status').textContent=msg}
 function update(){
  const count=linked.get(selected.id)
  el('Hands').hidden=!hands;el('Shoes').hidden=hands
  for(const [i,b] of [...el('Types').children].entries())b.setAttribute('aria-pressed',hands===(i===1))
  el('ScaleOut').value=el('Scale').value+'%'
  el('DepthOut').value=el('Depth').value+'%'
  el('Who').textContent=selected.name+' only'
  el('Size').value=Math.round(((hands?handFit:fit)[selected.id]||1)*100)
  el('SizeOut').value=el('Size').value+'%'
  el('Size').disabled=el('Restore').disabled=count===0
  el('ToeOut').value=el('Toe').value+'%'
  for(const b of cards)b.setAttribute('aria-pressed',b.dataset.owner===selected.id)
  for(const b of el('Angles').children)b.setAttribute('aria-pressed',Number(b.dataset.view)===view)
 }
 function sync(){
  el('Scale').value=Math.round(hand.size*100)
  el('Depth').value=Math.round(hand.depth*100)
  el('Color').value=style.color
  el('Trim').value=style.trim
  el('Toe').value=Math.round(style.toe*100)
  update()
 }
 const stage=document.createElement('canvas')
 async function draw(token){
  try{
   if(closed||token!==serial)return
   engine??=openFittings(null,stage)
   for(const [i,r] of wearers.entries()){
    const bundle=packLiveRig(r.part)
    bundle.parts3D=settings()
    let stock=bundle.views.front.filter(l=>/^shoe_(left|right)$/.test(l.id)&&!l.hide&&!bundle.custom[l.k]&&
     bundle.original?.front?.some(o=>o.id===l.id&&o.k===l.k)).length
    const install=await engine.load(r.part,bundle,r.id)
    if(token!==serial||closed)return
    install()
    engine.draw('Rest',0,view*Math.PI/4)
    const canvas=cards[i].querySelector('canvas'),ctx=canvas.getContext('2d')
    ctx.clearRect(0,0,530,680)
    // Whole figure and enlarged feet use the same camera and pose.
    ctx.drawImage(stage,204,48,552,764,75,0,380,526)
    ctx.fillStyle='#d9d4c6';ctx.fillRect(28,534,474,2)
    if(hands){
     stock=0
     for(const [j,side] of ['left','right'].entries()){
      const pos=engine.handPoint(side)
      if(!pos)continue
      if(pos.linked)stock++
      ctx.drawImage(stage,pos.x-85,pos.y-52,170,104,22+250*j,541,236,136)
     }
    }else ctx.drawImage(stage,310,723,340,84,25,553,480,119)
    linked.set(r.id,stock)
    cards[i].querySelector('span').textContent=(stock===2?'Linked pair':stock===1?(hands?'1 linked hand':'1 linked shoe'):(hands?'Saved rig':'No linked shoes'))+
     (stock?' · '+Math.round(100*((hands?handFit:fit)[r.id]||1))+'%':'')
   }
   update()
   el('Apply').disabled=locked||!dirty
   status(locked?'Project locked • preview only':dirty?'Preview only • Apply to save':'Select a character to adjust their fit.')
  }catch(e){if(token===serial)status('Preview unavailable. '+e.message)}
 }
 function queue(edit=true){
  dirty||=edit
  status('Rendering…')
  if(dirty)el('Close').textContent='Discard preview'
  el('Apply').disabled=true
  update()
  clearTimeout(timer)
  const token=++serial
  timer=setTimeout(()=>draw(token),edit?90:0)
 }
 for(const [i,card] of cards.entries())card.onclick=()=>{selected=wearers[i];update()}
 for(const b of el('Angles').children)b.onclick=()=>{view=Number(b.dataset.view);queue(false)}
 el('Color').oninput=e=>{style.color=e.target.value;queue()}
 el('Trim').oninput=e=>{style.trim=e.target.value;queue()}
 el('Toe').oninput=e=>{style.toe=Number(e.target.value)/100;queue()}
 for(const [i,b] of [...el('Types').children].entries())b.onclick=()=>{
  hands=i===1;linked.clear()
  dialog.querySelector('.sp-foot div div').textContent=hands?
   'Only Sal, Inspector and Fry Guys share this trial. Custom hand art stays independent.':
   'Shared edits affect linked shoes in review and in game. Custom shoes keep their own art and fit.'
  queue(false)
 }
 el('Scale').oninput=e=>{hand.size=Number(e.target.value)/100;queue()}
 el('Depth').oninput=e=>{hand.depth=Number(e.target.value)/100;queue()}
 el('Natural').onclick=()=>{Object.assign(hand,{size:1,depth:1});sync();queue()}
 el('Size').oninput=e=>{(hands?handFit:fit)[selected.id]=Number(e.target.value)/100;queue()}
 el('Rust').onclick=()=>{Object.assign(style,{color:'#98442c',trim:'#ffe6a4',toe:1.08});sync();queue()}
 el('Reset').onclick=()=>{Object.assign(style,defaults);sync();queue()}
 el('Restore').onclick=()=>{delete (hands?handFit:fit)[selected.id];queue()}
 el('Apply').onclick=()=>{
  if(locked||!dirty||el('Apply').disabled)return
  const next={...project,parts3D:settings()}
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{status('Could not save. Your preview is still here.');return}
  checkpoint();project=next;sceneDirty=true;remember()
  if(typeof showSceneState==='function')showSceneState(false)
  applied=true;dirty=false;el('Apply').disabled=true
  status('Saved to this project.')
  el('Close').textContent='Back to review'
 }
 el('Close').onclick=()=>dialog.close()
 dialog.onclose=()=>{
  closed=true;serial++;clearTimeout(timer)
  engine?.dispose();engine=null
  dialog.replaceChildren();dialog.onclose=null
  done(applied)
 }
 dialog.showModal()
 sync();status('Loading saved rigs…');queue(false)
}
