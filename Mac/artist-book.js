// The curator speaks over the finished wall. A dismissed invitation stays in Tasks.
const bookArt=`<svg viewBox="0 0 100 84" aria-hidden="true" stroke="#251d18" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
 <g transform="rotate(-9 50 42)"><path fill="#fff6da" d="M24 12H77V75H23Q17 72 19 64Z"/>
 <path fill="#e66b4c" d="M20 7Q46 5 76 8L75 67H20Z"/>
 <path d="M15 17h12m-12 12h12M15 41h12M15 53h12M66 9v57" stroke-width="3"/>
 <path fill="#ffcf4b" stroke-width="2.6" d="M45 20l5 10 11 2-8 8 1 11-10-6-10 5 3-11-8-8 11-1Z"/></g></svg>`
const curatorPortrait=`<svg viewBox="0 0 100 105" aria-hidden="true" stroke="#261e19" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="#fff8e8">
 <path fill="#ed7655" d="M14 94Q16 73 48 72Q78 71 87 94Q56 105 14 94Z"/>
 <path d="M34 80L27 94M63 78L70 96M45 82L43 96M55 82L58 96" stroke-width="2"/>
 <path d="M18 43Q10 35 6 47Q2 59 16 60C20 92 82 90 84 57Q97 59 94 46Q91 39 83 43Q82 14 50 14Q18 13 18 43Z"/>
 <path fill="#292322" d="M14 42C-2 40 1 21 21 14Q40 5 55 9L58 3L63 4L62 10C99 11 99 36 81 36L74 27Q46 40 14 42Z"/>
 <g fill="none"><circle cx="32" cy="50" r="16"/><circle cx="68" cy="48" r="16"/><path d="M48 49Q50 46 52 48M30 48v4m36-6v4M43 68q7 7 16-2" stroke-width="3"/></g>
 <path stroke="#fff4d9" stroke-width="2" d="M18 28q6-9 20-11M39 17l4-1"/></svg>`
function invite(){
 if(!done()||city.count()!==5||data.book||asking)return
 if(!free()){MH.toast('Meet the curator in Artist Track when you’re free.');return}
 release();asking=true
 document.body.classList.add('spritzTalk','curatorTalk')
 const face=el('div',document.querySelector('#introBox .in'),'curatorFace')
 face.innerHTML=curatorPortrait
 face.parentElement.prepend(face)
 function leaveCurator(){
  face.remove();document.body.classList.remove('curatorTalk');endTalk()
 }
 INTRO.ui.play('artistCurator',()=>{
  leaveCurator();data.book=true;persist()
  MH.toast('Sketchbook added to Tools')
  openBook()
 },{},null,()=>{leaveCurator();MH.toast('Find the curator again in Artist Track.')})
}
const bookKey='scribble.artistBook.v1'
const pageCount=10
const blankPages=()=>Array.from({length:pageCount},()=>[])
let journal=blankPages()
try{
 const pages=JSON.parse((native?window.savedArtistBook:localStorage.getItem(bookKey))||'null')
 if(Array.isArray(pages)&&pages.length&&pages.every(p=>Array.isArray(p)&&p.every(s=>validPiece(s?.decal)||(Array.isArray(s)&&s.length>=3&&s.length%2===1&&s.every(Number.isFinite)))))journal=pages.slice(0,pageCount)
}catch{}
while(journal.length<pageCount)journal.push([])
const book=el('dialog',document.body)
book.id='artistBook';book.setAttribute('aria-label','Sketchbook')
book.innerHTML=`<style>
.curatorFace{flex:none;width:clamp(54px,13vmin,86px);align-self:center}
.curatorFace svg{display:block;width:100%}
#artistBook{padding:0;border:0;background:transparent;overflow:visible;color:#271e1b;font:800 clamp(14px,2.7vmin,20px) Nunito,system-ui}
#artistBook::backdrop{background:#211912b8}
#artistBook article{--rail:clamp(94px,19vmin,154px);display:grid;grid-template-columns:var(--rail) minmax(0,1fr);gap:9px 14px;width:min(980px,100vw - 112px,max(438px,(100dvh - 208px)*1.6 + var(--rail) + 14px));padding:11px;border:3px solid;border-radius:16px;background:#ec7958;box-shadow:1px 4px #271e1b}
#artistBook header,#artistBook footer{grid-column:1/-1;display:flex;align-items:center;gap:6px}
#artistBook output{margin-left:auto;font-size:.86em}
#artistBook .page{display:block;justify-self:center;width:100%;max-width:calc((100dvh - 205px)*1.6);aspect-ratio:1.6;touch-action:none;cursor:crosshair;background:#fff9e9;border-radius:6px;box-shadow:0 0 0 2px #281e19,0 3px #fff2cd}
#artistBook button{border:2px solid #281e19;color:inherit;font:inherit;background:#fff8e5;min-width:38px;height:38px;border-radius:14px;cursor:pointer;padding:0 8px}
#artistBook button:disabled{opacity:.45}
#artistBook button[aria-pressed=true],#artistBook .closeBook{background:#ffda55}
#artistBook aside{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:5px;min-height:0}
#artistBook aside button{height:auto;min-height:0;position:relative;padding:0;min-width:0}
#artistBook aside canvas{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
#artistBook aside .ink{background:var(--ink);border-radius:40px;height:auto}
#artistBook aside .ink[aria-pressed=true]{box-shadow:inset 0 0 0 4px #fff9e9}
#artistBook .closeBook{margin-left:auto;border-radius:50%;font-size:23px}
#artistBook footer button{font-size:clamp(14px,2.3vmin,19px)}
@media(max-height:385px){#artistBook .page{max-width:calc((100dvh - 184px)*1.6)}#artistBook article{width:min(100vw - 112px,max(370px,(100dvh - 190px)*1.6 + 108px));gap:6px 12px;padding:8px}#artistBook button{min-width:30px;height:31px;padding:0 4px}#artistBook header,#artistBook footer{gap:3px}#artistBook header strong{display:none}}
</style><article><header><strong>Sketchbook</strong></header><aside></aside><canvas class="page" width="960" height="600" aria-label="Draw here"></canvas><footer></footer></article>`
const paper=book.querySelector('.page'),pen=paper.getContext('2d'),bar=book.querySelector('footer'),status=el('output',book.querySelector('header')),rail=book.querySelector('aside')
const inks=['#28201d','#d94a37','#267d83','#efac23','#9766a5','#70954b']
let pages,index=0,color=0,stroke=null,graffiti=false,group=0,selected=-1,offset,history=[]
const sheetPage=()=>pages[index]
const current=()=>sheetPage()[selected]?.decal
function switchMode(on){
 graffiti=on;selected=-1
 paper.style.cursor=on?'grab':'crosshair'
 paper.setAttribute('aria-label',on?'Move graffiti':'Draw here')
 drawMode.setAttribute('aria-pressed',!on);stampMode.setAttribute('aria-pressed',on)
 for(const b of edits)b.hidden=!on
 paletteBook();refresh()
}
const drawMode=button(status.parentNode,'Draw',()=>switchMode(false))
const stampMode=button(status.parentNode,'Graffiti',()=>switchMode(true))
status.parentNode.append(status)
function paletteBook(){
 rail.replaceChildren()
 if(!graffiti){
  inks.forEach((v,i)=>{
   const b=button(rail,['Black','Red','Teal','Gold','Purple','Green'][i],()=>{color=i;paletteBook()},'')
   b.className='ink';b.style.setProperty('--ink',v);b.setAttribute('aria-pressed',i===color)
  })
  return
 }
 const sets=stickerPages().map(a=>a.slice(1).filter(id=>!album.includes(id)||owned.has(id))).filter(a=>a.length)
 group=(group+sets.length)%sets.length
 for(const id of sets[group]){
  const b=button(rail,'Add '+title(id),()=>{
   record()
   const r=tiles[id],a=[id,480,300,250*Math.min(1,r[2]/r[3]),0]
   selected=sheetPage().push({decal:a})-1;commit()
  },'')
  const icon=el('canvas',b);icon.width=icon.height=140;stamp(icon.getContext('2d'),id,140)
 }
 if(sets[group].length%2)el('span',rail)
 button(rail,'Previous stickers',()=>{group--;paletteBook()},'‹')
 button(rail,'Next stickers',()=>{group++;paletteBook()},'›')
}
function record(){
 history.push(sheetPage().map(s=>s.decal?{decal:s.decal.slice()}:s))
 if(history.length>30)history.shift()
}
function constrain(a){
 const {dx,dy}=bounds(a)
 a[3]=clamp(a[3],55,Math.min(480/dx,300/dy))
 a[1]=clamp(a[1],dx*a[3],960-dx*a[3]);a[2]=clamp(a[2],dy*a[3],600-dy*a[3])
}
function edit(name,label,change){
 return button(bar,name,()=>{
  const a=current();if(!a)return
  record();change(a);constrain(a);commit()
 },label)
}
const undo=button(bar,'Undo',()=>{
 if(history.length)pages[index]=history.pop()
 else sheetPage().pop()
 selected=-1;commit()
},'Undo')
const edits=[edit('Smaller','−',a=>a[3]/=1.22),edit('Larger','+',a=>a[3]*=1.22),edit('Rotate','↻',a=>a[4]+=15),edit('Remove sticker','Delete',()=>{sheetPage().splice(selected,1);selected=-1})]
function turn(n){
 index+=n
 selected=-1;history=[];refresh()
}
const prev=button(bar,'Previous page',()=>turn(-1),'‹')
const more=button(bar,'Next page',()=>turn(1),'›')
const submit=button(bar,'Show curator',showGallery,'Show curator')
button(bar,'Close sketchbook',()=>book.close(),'×').className='closeBook'
function refresh(){
 renderPage(pen,sheetPage())
 renderControls()
}
function renderPage(pen,layers){
 pen.clearRect(0,0,960,600)
 pen.lineWidth=5;pen.lineJoin=pen.lineCap='round'
 for(const s of layers){
  if(s.decal){muralKit.photo(pen,[s.decal]);continue}
  pen.strokeStyle=inks[s[0]];pen.beginPath();pen.moveTo(s[1],s[2]);pen.lineTo(s[1]+.01,s[2])
  for(let j=3;j<s.length;j+=2)pen.lineTo(s[j],s[j+1])
  pen.stroke()
 }
}
function renderControls(){
 const a=current()
 if(a){
  const {width,height,t}=bounds(a)
  pen.save();pen.translate(a[1],a[2]);pen.rotate(t);pen.strokeStyle='#267d83';pen.setLineDash([12,10]);pen.lineWidth=3
  pen.strokeRect(-width/2,-height/2,width,height);pen.restore()
 }
 for(const b of edits)b.disabled=!a
 if(data.show&&sheetPage().length===1)edits[3].disabled=true
 status.textContent=(index+1)+' / '+pageCount
 undo.disabled=(!history.length&&!sheetPage().length)||(!!data.show&&sheetPage().length===1&&!history.at(-1)?.length);prev.disabled=!index
 more.hidden=index===pageCount-1
 submit.hidden=!more.hidden
 submit.disabled=!data.show&&!pages.every(a=>a.length)
 submit.textContent=data.show?'Gallery':submit.disabled?pages.filter(a=>a.length).length+'/10 filled':'Show curator'
 submit.setAttribute('aria-label',submit.textContent)
 submit.title=submit.textContent
}
function commit(){
 refresh()
 if(test)return
 try{
  const json=JSON.stringify(pages)
  if(json.length>1000000)throw Error()
  if(native)window.webkit.messageHandlers.studio.postMessage({artistBook:json})
  else localStorage.setItem(bookKey,json)
 }catch{status.textContent='Not saved · undo a change'}
}
function coords(e){
 const r=paper.getBoundingClientRect()
 return [Math.round((e.clientX-r.left)*960/r.width),Math.round((e.clientY-r.top)*600/r.height)]
}
paper.onpointerdown=e=>{
 if(stroke!==null||e.button!==0)return
 const [x,y]=coords(e)
 if(graffiti){
  selected=-1
  for(let i=sheetPage().length-1;i>=0;i--){
   const a=sheetPage()[i].decal;if(!a)continue
   const {width,height,t}=bounds(a),dx=x-a[1],dy=y-a[2]
   if(Math.abs(dx*Math.cos(t)+dy*Math.sin(t))<=width/2&&Math.abs(dy*Math.cos(t)-dx*Math.sin(t))<=height/2){
    selected=i;offset=[dx,dy];break
   }
  }
  refresh();if(!current())return
 }
 record();stroke=e.pointerId;paper.setPointerCapture(stroke)
 if(!graffiti){sheetPage().push([color,x,y]);refresh()}
}
paper.onpointermove=e=>{
 if(stroke!==e.pointerId)return
 const [x,y]=coords(e)
 if(graffiti){
  const a=current();a[1]=x-offset[0];a[2]=y-offset[1];constrain(a)
 }else{
  const s=sheetPage().at(-1)
  if(Math.hypot(x-s.at(-2),y-s.at(-1))<2)return
  s.push(x,y)
 }
 refresh()
}
function lift(){if(stroke!==null){stroke=null;commit()}}
paper.onlostpointercapture=paper.onpointercancel=paper.onpointerup=e=>{if(e.pointerId===stroke)lift()}
book.addEventListener('click',lift,true)
for(const ev of ['pointerdown','pointerup','click','keydown','keyup','wheel'])book.addEventListener(ev,e=>e.stopPropagation())
book.onclose=()=>{lift();release();if(INTERIOR.on&&INTERIOR.roomKey==='gallery')INTERIOR.room.rehang()}
function openBook(){
 if(!data.book||book.open)return
 if(invBigEl.open)invBigEl.close()
 release();pages=test?(test.pages??=blankPages()):journal
 index=0;history=[];switchMode(false);book.showModal()
}

// Choose a varied hang. Prefer different motifs, colors and areas of the page.
// Persist page numbers so returning to the show never reshuffles the selection.
function curate(){
 const candidates=pages.map((layers,i)=>{
  const marks=new Set()
  for(const layer of layers){
   if(layer.decal)marks.add('sticker:'+layer.decal[0])
   else marks.add('ink:'+layer[0])
   const points=layer.decal||layer
   const end=layer.decal?3:points.length
   for(let n=1;n<end;n+=2)marks.add(Math.floor(points[n]/160)+','+Math.floor(points[n+1]/150))
  }
  return {i,marks}
 })
 const chosen=[],seen=new Set()
 while(chosen.length<8){
  const score=c=>[...c.marks].reduce((sum,m)=>sum+(seen.has(m)?1:3),0)
  candidates.sort((a,b)=>score(b)-score(a))
  const pick=candidates.shift()
  chosen.push(pick.i);pick.marks.forEach(m=>seen.add(m))
 }
 return chosen
}
const gallery=el('dialog',document.body)
gallery.id='artistShow';gallery.setAttribute('aria-label','Your gallery show')
gallery.innerHTML=`<style>
#artistShow{border:3px solid #28201d;border-radius:18px;background:#fff7e3;color:#28201d;padding:clamp(10px,2vmin,24px);width:min(1020px,100vw - 140px,(100dvh - 155px)*2.2);font:800 clamp(14px,2.8vmin,22px)/1.15 Nunito,system-ui}
#artistShow::backdrop{background:#211912bf}
#artistShow header{display:flex;align-items:center;gap:12px;margin-bottom:1em}
#artistShow header svg{width:2.7em;flex:none}
#artistShow header small{display:block;color:#8a422f}
#artistShow button{background:#ffda55;border:2px solid;border-radius:50%;width:40px;height:40px;font:bold 22px Nunito,system-ui;cursor:pointer;flex:none;margin-left:auto}
#artistShow section{display:grid;grid-template-columns:repeat(4,1fr);gap:1em}
#artistShow figure{margin:0;text-align:center;font-size:.74em}
#artistShow canvas{display:block;box-sizing:border-box;background:#fffdf5;width:100%;padding:4%;border:clamp(3px,.7vmin,7px) solid #332620;box-shadow:2px 4px #c6b497;margin-bottom:.6em}
</style><header>${curatorPortrait}<div><small>Gallery curator</small>I picked eight! Come meet your guests on opening night. Follow the picture frame on your watch.</div></header><section></section>`
button(gallery.querySelector('header'),'Close gallery',()=>gallery.close(),'×')
for(const ev of ['pointerdown','pointerup','click','keydown','keyup','wheel'])gallery.addEventListener(ev,e=>e.stopPropagation())
gallery.onclose=release
function showGallery(){
 if(!data.book||gallery.open)return
 pages=test?test.pages:journal
 if(!data.show){
  if(!pages?.every(a=>a.length))return
  data.show=curate();persist()
  refresh()
 }
 const wall=gallery.querySelector('section')
 wall.replaceChildren()
 for(const i of data.show){
  const frame=el('figure',wall),art=el('canvas',frame)
  art.width=960;art.height=600
  renderPage(art.getContext('2d'),pages[i])
  el('figcaption',frame,'','Page '+(i+1))
 }
 release();gallery.showModal()
}
