const designIcons=null/*ICONS*/,waterFragment=null/*WATER*/
/*BUBBLE*/
const [nextIcon,boilFilter,nudgeStyle,checkIcon]=null/*TALK*/
const dialogueApproval={
 introBox:'Keep the scalloped ink cloud, animated outline, yellow name and round cream button. The opening arrow stays at the lower right.',
 talkCue:'Keep the compact black bubble, centered point and three cream dots above the mouse. The line moves slightly while the bubble holds its position.'
}
const designState={texture:'grass',ui:'bubble',filter:'all',search:'',repeat:1,original:false,undo:new Map()}
let stopDesign=()=>{}
function designPage(){
 const S=designState,D=labDesign,isTex=page==='Texture Editor',kind=isTex?'texture':'ui'
 if(S.kind!==kind){S.filter='all';S.search='';S.kind=kind}
 const ids=isTex?D.textureIds:D.uiIds,id=S[kind],item=D.items[id],bank=reviews.appearance??={}
 const record=bank[id]??{status:dialogueApproval[id]?'keep':'new',notes:dialogueApproval[id]||'',values:{}}
 const o=D.read(id,bank),d=D.defaults[id],undo=S.undo.get(id)||[]
 S.undo.set(id,undo)
 let anim=0,timeout=0,disposable=null,active=true,changeStart=null
 const status=k=>bank[k]?.status||(dialogueApproval[k]?'keep':'new')
 const edited=k=>Object.keys(bank[k]?.values||{}).length>0
 const count=()=>ids.filter(k=>status(k)!=='new').length+' / '+ids.length+' reviewed'
 const showValue=(v,unit)=>unit==='tenths'?(v/10).toFixed(1)+' px':v+(unit||'')
 const field=([key,[label,v,min,max,step=1,unit]])=>typeof v==='string'?
  `<label class="dsColor"><span>${label}</span><input type=color data-param="${key}" value="${o[key]}"><input aria-label="${label} hex" maxlength=7 data-hex="${key}" value="${o[key]}"></label>`:
  `<label class="dsRange"><span>${label}<output id="val-${key}">${showValue(o[key],unit)}</output></span><input type=range data-param="${key}" min="${min}" max="${max}" step="${step}" value="${o[key]}"></label>`
 area.innerHTML=`<div class=ds><header><div><div class=kicker>THE SCRIBBLE　 /　 ART DIRECTION</div><h1>${page}</h1></div>
 <div class=line><small id=dsSave>Autosaves on this Mac</small><button id=dsExport>Export log</button><button class=primary id=dsPlay>▶ Test edits</button></div></header>
 <div class=dsLayout><aside class="card dsRail"><div class=line><b>${isTex?'Surfaces':'Elements'}</b><small id=dsCount></small></div>
 <input id=dsSearch type=search placeholder="Find ${isTex?'a texture':'an element'}" value="${esc(S.search)}">
 <select id=dsFilter aria-label="Filter by review status">${options([['all','All items'],['edited','Edited'],...reviewStates],S.filter)}</select><div id=dsList></div></aside>
 <div class=dsMain><div class="card dsArt"><div class=line><h2>${item.name}</h2><div class=line>${isTex&&id!=='puddle'?'<button id=dsTile>Tile</button>':''}<button id=dsCompare>Original</button></div></div>
 <div id=dsStage></div><p>${item.description}</p><small id=dsCaption></small></div>
 <div class="card dsNotes"><div class=line><h2>Review</h2><select id=dsDecision aria-label="Review status">${options(reviewStates,record.status)}</select></div>
 <textarea id=dsNotes aria-label="Review notes" placeholder="What should change?" rows=3>${esc(record.notes||'')}</textarea>
 <div class=line><small id=dsWhen></small><button id=dsNext>Next unreviewed ›</button></div></div></div>
 <aside class="card dsEdit"><div class=line><h2>Appearance</h2><button id=dsReset>Reset</button></div>
 <div id=dsParams>${Object.entries(item.fields).map(field).join('')}</div><div class=line><small id=dsChanged></small><button id=dsUndo>Undo</button></div></aside></div></div>`
 const stage=get('dsStage'),saveLabel=get('dsSave'),list=get('dsList')
 const pick=k=>{S[kind]=k;S.original=false;draw()}
 function listItems(){
  let group=''
  list.innerHTML=ids.filter(k=>{
   const it=D.items[k]
   return (S.filter==='all'||(S.filter==='edited'?edited(k):status(k)===S.filter))&&(it.name+' '+it.group+' '+(bank[k]?.notes??dialogueApproval[k]??'')).toLowerCase().includes(S.search.toLowerCase())
  }).map(k=>{
   const it=D.items[k],label=it.group!==group?'<div class=kicker>'+it.group+'</div>':''
   group=it.group
   return label+'<button data-choice="'+k+'" aria-pressed="'+(id===k)+'" title="'+reviewStates.find(r=>r[0]===status(k))?.[1]+'">'+
    (isTex?'<i style="background:'+D.read(k,bank).base+'"></i>':'')+'<span>'+it.name+(edited(k)?' •':'')+'</span><b class="'+status(k)+'">'+({new:'○',keep:'✓',revise:'↺'}[status(k)])+'</b></button>'
  }).join('')||'<p>No matching items</p>'
  get('dsCount').textContent=count()
  get('dsNext').disabled=!ids.some(k=>k!==id&&status(k)==='new')
 }
 list.onclick=e=>{const k=e.target.closest('button')?.dataset.choice;if(k)pick(k)}
 get('dsFilter').onchange=e=>{S.filter=e.target.value;listItems()}
 get('dsSearch').oninput=e=>{S.search=e.target.value;listItems()}
 get('dsNext').onclick=()=>{S.filter='all';S.search='';const i=ids.indexOf(id);pick([...ids.slice(i+1),...ids.slice(0,i)].find(k=>status(k)==='new'))}
 function persist(){
  clearTimeout(timeout);timeout=0
  const time=reviews.updated
  if(window.webkit?.messageHandlers?.studio){
   window.reviewSaved=(stamp,ok)=>{if(stamp===time&&active)saveLabel.textContent=ok?'Saved in Object Reviews.json':'Check the review file · Disk save failed'}
   send({reviews})
  }
 }
 function summary(){
  const n=Object.keys(record.values).length
  get('dsChanged').textContent=n?n+' edited':'Default values'
  get('dsUndo').disabled=!undo.length
  get('dsReset').disabled=!n
  get('dsWhen').textContent=record.updated?'Edited '+new Date(record.updated).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'No edits yet'
 }
 function saveEntry(){
  const was=edited(id)
  record.values=Object.fromEntries(Object.entries(o).filter(([k,v])=>d[k]!==v))
  record.name=item.name;record.tool=page;record.version=labBuild
  record.updated=reviews.updated=new Date().toISOString()
  bank[id]=record
  try{localStorage.setItem(reviewKey,JSON.stringify(reviews));saveLabel.textContent='Saved locally'}catch{saveLabel.textContent='Local save failed'}
  clearTimeout(timeout);timeout=setTimeout(persist,240)
  summary()
  if(was!==edited(id))listItems()
 }
 function checkpointDesign(){
  if(!undo.length||JSON.stringify(undo.at(-1))!==JSON.stringify(o))undo.push({...o})
  if(undo.length>30)undo.shift()
 }
 function stopPreview(){cancelAnimationFrame(anim);disposable?.();disposable=null}
 stopDesign=()=>{stopPreview();if(timeout)persist();active=false;stopDesign=()=>{}}
 function render(){
  stopPreview()
  const v=S.original?d:o
  get('dsCompare').textContent=S.original?'Show edits':'Original'
  get('dsCompare').classList.toggle('active',S.original)
  get('dsCaption').textContent=(S.original?'Original':'Current')+'　·　'+(isTex?(id==='puddle'?'On edited sidewalk':S.repeat+' × '+S.repeat+' tile preview'):'Sample content · Offsets from game position')
  if(!isTex){disposable=designSample(stage,id,v);return}
  const tile=D.paint(id,v),n=S.repeat
  if(get('dsTile'))get('dsTile').textContent=n===1?'Tile 3 × 3':'Single tile'
  if(id==='water'&&window.THREE){
   try{disposable=designWater(stage,tile,v,n);return}catch{get('dsCaption').textContent='Water layers · See shimmer in Playtest'}
  }
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=768;stage.replaceChildren(canvas)
  const c=canvas.getContext('2d')
  function repeat(img,size,dy=0){
   for(let j=-1;j<=size;j++)for(let i=0;i<size;i++)c.drawImage(img,i*768/size,(j+dy)*768/size,768/size,768/size)
  }
  if(id==='water'){
   const drift=t=>{repeat(tile[0],n,(t*v.flow/2000000)%1);repeat(tile[1],n,-(t*v.flow/1200000)%1);anim=requestAnimationFrame(drift)}
   drift(0)
  }else if(id==='puddle'){
   repeat(D.paint('sidewalk',D.read('sidewalk',bank)),3);c.drawImage(tile,0,144,768,480)
  }else{
   repeat(tile,n)
   if(id==='sidewalk'){
    c.strokeStyle=v.joint;c.globalAlpha=v.joints/100;c.lineWidth=3
    for(let j=0;j<n;j++){const y=(j+.5)*768/n;c.beginPath();c.moveTo(0,y);c.lineTo(768,y);c.stroke()}
   }
  }
 }
 function refresh(){S.original=false;render();saveEntry()}
 const params=get('dsParams')
 params.oninput=e=>{
  const el=e.target,k=el.dataset.param||el.dataset.hex
  if(!k)return
  const v=el.type==='range'?+el.value:el.value
  if(typeof v==='string'&&!/^#[a-f0-9]{6}$/i.test(v))return
  if(changeStart!==el){checkpointDesign();changeStart=el}
  o[k]=typeof v==='string'?v.toLowerCase():v
  if(el.type==='range')get('val-'+k).textContent=showValue(o[k],item.fields[k][5])
  else params.querySelector(el.dataset.hex?'[data-param="'+k+'"]':'[data-hex="'+k+'"]').value=o[k]
  refresh()
 }
 params.onchange=()=>{changeStart=null}
 params.onfocusout=e=>{const k=e.target.dataset.hex;if(k)e.target.value=o[k];changeStart=null}
 get('dsUndo').onclick=()=>{Object.assign(o,undo.pop());saveEntry();pick(id)}
 get('dsReset').onclick=()=>{checkpointDesign();Object.assign(o,d);saveEntry();pick(id)}
 get('dsNotes').oninput=e=>{record.notes=e.target.value;saveEntry()}
 get('dsDecision').onchange=e=>{record.status=e.target.value;saveEntry();listItems()}
 get('dsCompare').onclick=()=>{S.original=!S.original;render()}
 if(get('dsTile'))get('dsTile').onclick=()=>{S.repeat=S.repeat===1?3:1;render()}
 get('dsPlay').onclick=()=>{if(timeout)persist();if(isTex)playtest('surface');else window.labPage('Playtest')}
 get('dsExport').onclick=()=>{
  const items=ids.map(k=>({id:k,name:D.items[k].name,status:status(k),notes:bank[k]?.notes??dialogueApproval[k]??'',updated:bank[k]?.updated,values:D.read(k,bank)}))
  window.download(new Blob([JSON.stringify({tool:page,version:labBuild,items},null,2)],{type:'application/json'}),page.replace(' ','-')+'.json')
 }
 listItems();summary();render()
 const chosen=list.querySelector('[aria-pressed=true]')
 if(chosen){
  list.scrollTop=Math.max(0,chosen.offsetTop-list.clientHeight/2)
  list.scrollLeft=Math.max(0,chosen.offsetLeft-list.clientWidth/2)
 }
}
// Use the same fragment shader and canvas layers as the harbor.
let designGpu
function designWater(stage,layers,o,n){
 const T=window.THREE
 const renderer=designGpu??=new T.WebGLRenderer({antialias:false})
 renderer.setSize(640,640,false)
 stage.replaceChildren(renderer.domElement)
 const textures=layers.map(c=>{const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={t:{value:0},shimmer:{value:o.shimmer/100},baseT:{value:textures[0]},inkT:{value:textures[1]},fogC:{value:new T.Color(0xffffff)},fN:{value:50},fF:{value:100},span:{value:n*9}}
 const mat=new T.ShaderMaterial({uniforms,vertexShader:'uniform float span;varying vec3 wp;varying float vd;void main(){wp=vec3(uv.x,0.,uv.y)*span;vd=3.;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:waterFragment})
 const geom=new T.PlaneGeometry(2,2),plane=new T.Mesh(geom,mat)
 plane.frustumCulled=false;scene.add(plane)
 let frame
 function loop(t){uniforms.t.value=t*o.flow/100000;renderer.render(scene,cam);if(o.flow)frame=requestAnimationFrame(loop)}
 loop(performance.now())
 return ()=>{cancelAnimationFrame(frame);geom.dispose();mat.dispose();textures.forEach(t=>t.dispose())}
}
function designSample(stage,id,v){
 const card=labDesign.items[id],host=document.createElement('div')
 stage.replaceChildren(host)
 const dom=host.attachShadow({mode:'open'})
 let sample=card.sample
 if(card.icon)sample=designIcons[id]
 if(id==='gumCount')sample='<i></i><b>COLLECT GUM</b><span><strong>7</strong><small>/10</small></span>'
 if(id==='mapBox')sample='<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="#e9dfca" stroke="#26221b" stroke-width="3"/><path d="M10 38H110M6 66H115M20 95H100M42 7V113M85 10V110" stroke="#fffdf1" stroke-width="7"/><path d="M58 51L70 70L59 65L49 70Z" fill="#f3b93d" stroke="#241f1a" stroke-width="3"/></svg>'
 if(['introBox','bubble','talkCue'].includes(id)){
  const idle=id==='talkCue',intro=id==='introBox'
  const w=idle?98:intro?520:360,h=idle?82:intro?126:168
  const body='<svg class=cloud id=bubbleBody viewBox="0 0 '+w+' '+h+'"><path d="'+bubbleD(w,h,!idle,!intro)+'"/></svg>'
  const content=idle?'<span id=bubbleLabel>•••</span>':intro?'<span><b>PIGEON</b><span class=t>Oooo, funny place for a pair of shoes.</span></span><button aria-label="Next">'+nextIcon+'</button>':'<span id=bubbleText>Wanna play?</span><button>×</button>'
  dom.innerHTML=`<style>
  :host{display:grid;place-items:center;position:relative;width:100%;height:100%;pointer-events:none}
  #demo{position:relative;display:flex;align-items:center;justify-content:center;gap:16px;width:${w}px;height:${h}px;box-sizing:border-box;padding:${idle?'0 0 19px':intro?'25px 86px 15px 26px':'19px 24px 88px'};font:600 17px/1.45 ui-rounded,system-ui}
  .cloud{position:absolute;inset:0;width:100%;height:100%;overflow:visible;stroke-linejoin:round}
  .cloud,#bubbleLabel{filter:url(#bubBoil)}
  #bubbleLabel{letter-spacing:3px}
  span,button{position:relative}b{display:block;letter-spacing:.04em;font-size:13px;margin-bottom:8px}
  button{flex:none;background:#f5efe0;width:48px;height:48px;border:2px solid #f5efe0;border-radius:50%;display:grid;place-items:center;font-size:30px;padding:0}
  .bubble button{position:absolute;right:24px;bottom:40px}
  button svg{width:24px;height:24px;${nudgeStyle}
  #demo.introBox{height:auto;min-height:98px;justify-content:flex-start;overflow-wrap:anywhere}
  .introBox button{position:absolute;bottom:15px;right:26px}
  .introBox button svg{animation:none}
  .introBox .cloud{transform:scaleY(-1)}
  ${labDesign.css(id,v,'#demo',true)}
  </style><svg style="position:absolute;width:0;height:0">${boilFilter}</svg><div id=demo class="${id}">${body}${content}</div>`
  if(!dom.querySelector)return
  const noise=dom.querySelector('#bubBoilN'),box=dom.querySelector('#demo')
  const fit=()=>{
   const height=intro?box.offsetHeight:h
   if(intro){
    const svg=box.querySelector('.cloud')
    svg.setAttribute('viewBox','0 0 '+w+' '+height)
    svg.querySelector('path').setAttribute('d',bubbleD(w,height,true,false))
   }
   box.style.transform='scale('+Math.min(1,(stage.clientWidth-26)/w,(stage.clientHeight-26)/height)+')'
  }
  const resize=new ResizeObserver(fit);resize.observe(stage);fit()
  let seed=1
  const tick=setInterval(()=>noise.setAttribute('seed',seed=seed%7+1),111)
  return ()=>{clearInterval(tick);resize.disconnect()}
 }
 dom.innerHTML=`<style>
 :host{display:grid;place-items:center;position:relative;width:100%;height:100%;pointer-events:none}
 #demo{position:relative;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;
 font:15px/1.35 ui-rounded,system-ui;color:#1a1a1a;padding:8px 14px;max-width:92%;text-align:center}
 #demo.panel{border:2px solid}
 #demo.icon{width:${id==='homeBtn'?56:68}px;height:auto;padding:0}
 svg{width:100%;display:block}
 .cloud{height:100%;position:absolute;inset:0;overflow:visible}
 span,button{position:relative}
 button{border:2px solid #f5efe0;border-radius:50%;width:38px;height:38px;font-size:28px}
 b{display:block;font-size:13px}
 #demo.bubble,#demo.introBox{width:280px;height:126px;padding:12px 22px 29px}
 #demo.mapBox{width:132px;padding:0}
 #demo.tasksBtn{width:56px;height:56px;border-radius:50%;font-weight:bold}
 #demo.gumCount{display:flex;align-items:center;gap:.55em;padding:0 .95em 0 .18em;height:3.28em;background:#221f1c;border-radius:2em .65em .65em 2em;line-height:1}
 #demo.gumCount i{width:3em;height:3em;background:/*GUM_ART*/ center/contain no-repeat}
 #demo.gumCount b{white-space:nowrap;font-weight:900}
 #demo.gumCount span{color:#fff9e9;white-space:nowrap}
 #demo.gumCount strong{font-size:1.85em;letter-spacing:-.045em;font-weight:900}
 #demo.gumCount small{font-size:.85em;font-weight:800}
 #demo.ropeCount{font-weight:bold;text-shadow:2px 2px #fff9eb}
 #demo.coinCount,#demo.dayClock,#demo.p2Timer{font-weight:bold}
 #demo.p2Timer,#demo.p2Choice{border-radius:16px}
 #demo.p2Choice,#demo.tasksPanel,#demo.invBig{display:block;text-align:left;padding:22px;width:280px}
 ${labDesign.css(id,v,'#demo',true)}
 </style><div id=demo class="${id} ${card.icon?'icon':''} ${v.radius!=null?'panel':''}">${sample}</div>`
}
