// The curator speaks over the finished wall. A dismissed invitation stays in Tasks.
const bookArt=`<svg viewBox="0 0 100 84" aria-hidden="true" stroke="#251d18" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
 <g transform="rotate(-9 50 42)"><path fill="#fff6da" d="M24 12H77V75H23Q17 72 19 64Z"/>
 <path fill="#e66b4c" d="M20 7Q46 5 76 8L75 67H20Z"/>
 <path d="M15 17h12m-12 12h12M15 41h12M15 53h12M66 9v57" stroke-width="3"/>
 <path fill="#ffcf4b" stroke-width="2.6" d="M45 20l5 10 11 2-8 8 1 11-10-6-10 5 3-11-8-8 11-1Z"/></g></svg>`
const curatorHead=` <path d="M18 43Q10 35 6 47Q2 59 16 60C20 92 82 90 84 57Q97 59 94 46Q91 39 83 43Q82 14 50 14Q18 13 18 43Z"/>
 <path fill="#292322" d="M14 42C-2 40 1 21 21 14Q40 5 55 9L58 3L63 4L62 10C99 11 99 36 81 36L74 27Q46 40 14 42Z"/>
 <g fill="none"><circle cx="32" cy="50" r="16"/><circle cx="68" cy="48" r="16"/><path d="M48 49Q50 46 52 48M30 48v4m36-6v4M43 68q7 7 16-2" stroke-width="3"/></g>
 <path stroke="#fff4d9" stroke-width="2" d="M18 28q6-9 20-11M39 17l4-1"/>`
const curatorPortrait=`<svg viewBox="0 0 100 105" aria-hidden="true" stroke="#261e19" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="#fff8e8">
 <path fill="#ed7655" d="M14 94Q16 73 48 72Q78 71 87 94Q56 105 14 94Z"/>
 <path d="M34 80L27 94M63 78L70 96M45 82L43 96M55 82L58 96" stroke-width="2"/>
${curatorHead}</svg>`
const museumTicket=()=>!!data.museumTicket
const galleryUnlocked=()=>!!(data.galleryStage||data.book||data.show)
const sketchStops=[
 ['Beach mural',ax-2.3,az],['8th Ave pier',PIER.x,PIER.z1-1],
 ['Skatepark',(M_PHYS.SK.x0+M_PHYS.SK.x1)/2,M_PHYS.SK.z0+1.6],
 ['PS 112',SCH_CX,SCH_Z0-1.5],['Basketball court',BBC.cx,0],
 ['Treehouse',TREEHOUSE.pit[0]+2,TREEHOUSE.pit[1]],['Grand Army Plaza arch',ARCH.x,ARCH.z+5]
]
const atStop=i=>!INTERIOR.on&&MH.near(sketchStops[i][1],sketchStops[i][2],6)
const needSketch=i=>!(data.sketchMask&(1<<i))
function nextSketch(){
 const stop=sketchStops.find((_,i)=>needSketch(i))
 if(stop&&test&&!INTERIOR.on)go(stop[1],stop[2],Math.PI)
}
function sketchMap(){
 if(!data.book||data.paints||INTERIOR.on)return
 sketchStops.forEach(([label,x,z],i)=>{if(needSketch(i))drawMapMark({x,z,label,icon:'artist'})})
}
function galleryTask(){
 if(museumTicket())return 'Take the subway to the museum'
 if(data.galleryStage==='show')return 'Meet the curator at your solo show'
 if(data.galleryStage==='solo')return 'Solo show · '+(data.finished||0)+'/10 paintings'
 if(data.galleryStage==='opening')return 'Ask the curator about a solo show'
 if(data.galleryStage==='group')return 'Meet the curator at the group show'
 if(data.paints)return 'Paint a canvas for the group show'
 if(data.book){
  const n=sketchStops.filter((_,i)=>!needSketch(i)).length
  return n===7?'Return your sketchbook to the curator':'Sketch around Brooklyn · '+n+'/7'
 }
 return galleryUnlocked()?'Meet the curator at the gallery':city.count()===5?'Talk to the curator':'Walk through a sample show'
}
function galleryTools(out){
 if(data.book)out.push([bookArt,'Sketchbook',openBook])
 if(data.paints)out.push([paintArt,'Paints & canvas',openPaint])
}
const paintArt='<svg viewBox="0 0 100 88" stroke="#251d18" stroke-linejoin="round" stroke-width="4" aria-hidden="true"><path fill="#fff4da" d="M8 9h71v64H8z"/><path fill="#87bcb2" d="M9 52l22-19 23 20 13-12 11 9v22H9z"/><circle cx="55" cy="25" r="9" fill="#ffcb42"/><path fill="#e77950" d="M58 68L88 9Q98 1 95 15L68 72Z"/><path fill="#286e76" d="M68 68q-3 17-25 14c10-5 7-28 25-14Z"/></svg>'
function curatorTalk(script,accept,close=()=>{}){
 release();asking=true
 document.body.classList.add('spritzTalk','curatorTalk')
 const face=el('div',document.querySelector('#introBox .in'),'curatorFace')
 face.innerHTML=curatorPortrait
 face.parentElement.prepend(face)
 function leaveCurator(){
  face.remove();document.body.classList.remove('curatorTalk');endTalk();close()
 }
 INTRO.ui.play(script,()=>{leaveCurator();accept()},{},null,leaveCurator)
}
function invite(){
 if(!done()||city.count()!==5||galleryUnlocked()||asking)return
 if(!free()){MH.toast('Meet the curator in Artist Track when you’re free.');return}
 curatorTalk('artistCurator',()=>{
  data.galleryStage='invite';persist()
  MH.toast('Gallery invitation · Follow the gold frame on your watch')
 })
}
function meetCurator(R,close){
 const stage=data.galleryStage
 let script='artistReminder',next=stage
 if(!data.book){script='artistBook';next='sketch'}
 else if(!data.paints&&data.sketchMask===127){script='artistPaints';next='paint'}
 else if(stage==='group'){script='artistGroup';next='opening'}
 else if(stage==='opening'){script='artistSolo';next='solo'}
 else if(stage==='show'){script='artistTicket';next='ticket'}
 curatorTalk(script,()=>{
  if(next===stage){MH.toast(galleryTask());return}
  data.galleryStage=next
  if(next==='sketch')data.book=true
  if(next==='paint')data.paints=true
  if(next==='ticket')data.museumTicket=true
  persist();MH.toast(galleryTask())
 },close)
}
// Keep the first ten slots intact for saved sketchbooks. The group canvas
// and ten new solo canvases have distinct slots in the same saved journal.
const groupSlot=10,soloSlot=11,pageCount=21
const bookKey='scribble.artistBook.v1'
const blankPages=()=>Array.from({length:pageCount},()=>[])
let journal=blankPages()
try{
 const pages=JSON.parse((native?window.savedArtistBook:localStorage.getItem(bookKey))||'null')
 if(Array.isArray(pages)&&pages.length&&pages.every(p=>Array.isArray(p)&&p.every(s=>validPiece(s?.decal)||(Array.isArray(s)&&s.length>=3&&s.length%2===1&&s.every(Number.isFinite)))))journal=pages.slice(0,pageCount)
}catch{}
while(journal.length<pageCount)journal.push([])
if(!data.galleryStage&&data.book){
 // An existing exhibition remains viewable while its owner starts the new chapter.
 data.galleryStage=data.show?'opening':'sketch'
 if(data.show){data.sketchMask=127;data.paints=true}
}
const book=el('dialog',document.body)
book.id='artistBook';book.setAttribute('aria-label','Sketchbook')
book.innerHTML=`<style>
.curatorFace{flex:none;width:clamp(54px,13vmin,86px);align-self:center}
.curatorFace svg{display:block;width:100%}
#artistBook{padding:0;border:0;background:transparent;overflow:visible;color:#271e1b;font:800 clamp(14px,2.7vmin,20px) Nunito,system-ui}
#artistBook::backdrop{background:#211912b8}
#artistBook article{--rail:clamp(94px,19vmin,154px);display:grid;grid-template-columns:var(--rail) minmax(0,1fr);gap:9px 14px;width:min(980px,100vw - 112px,max(438px,(100dvh - 208px)*1.6 + var(--rail) + 14px));padding:11px;border:3px solid;border-radius:16px;background:#ec7958;box-shadow:1px 4px #271e1b}
#artistBook header,#artistBook footer{grid-column:1/-1;display:flex;align-items:center;gap:6px}
#artistBook output{margin-left:auto;font-size:.86em;white-space:nowrap}
#artistBook .page{display:block;justify-self:center;width:100%;max-width:calc((100dvh - 205px)*1.6);aspect-ratio:1.6;touch-action:none;cursor:crosshair;background:#fff9e9;border-radius:6px;box-shadow:0 0 0 2px #281e19,0 3px #fff2cd}
#artistBook button{border:2px solid #281e19;color:inherit;font:inherit;background:#fff8e5;min-width:38px;height:38px;border-radius:14px;cursor:pointer;padding:0 8px}
#artistBook button:disabled{opacity:.45}
#artistBook button[aria-pressed=true]{background:#ffda55}
#artistBook strong{font-size:.88em;line-height:1.06}
#artistBook aside{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:5px;min-height:0}
#artistBook aside button{height:auto;min-height:0;position:relative;padding:0;min-width:0}
#artistBook aside canvas{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
#artistBook aside .ink{background:var(--ink);border-radius:40px;height:auto}
#artistBook aside .ink[aria-pressed=true]{box-shadow:inset 0 0 0 4px #fff9e9}
#artistBook .closeBook{margin-left:auto;border:0;padding:0;background:none;aspect-ratio:1}
#artistBook footer button{font-size:clamp(14px,2.3vmin,19px)}
@media(max-height:385px){#artistBook .page{max-width:calc((100dvh - 184px)*1.6)}#artistBook article{width:min(100vw - 112px,max(370px,(100dvh - 190px)*1.6 + 108px));gap:6px 12px;padding:8px}#artistBook button{min-width:30px;height:31px;padding:0 4px}#artistBook header,#artistBook footer{gap:3px}#artistBook header strong{display:none}}
</style><article><header><strong>Sketchbook</strong></header><aside></aside><canvas class="page" width="960" height="600" aria-label="Draw here"></canvas><footer></footer></article>`
const paper=book.querySelector('.page'),pen=paper.getContext('2d'),bar=book.querySelector('footer'),status=el('output',book.querySelector('header')),rail=book.querySelector('aside')
const inks=['#28201d','#d94a37','#267d83','#efac23','#9766a5','#70954b']
let paintingMode=false,firstPage=0,lastPage=6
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
const submit=button(bar,'Finish',finishPage,'Finish')
const closeBook=button(bar,'Close sketchbook',()=>book.close(),'')
closeBook.className='closeBook'
closeBook.innerHTML=document.getElementById('mapClose').innerHTML
function refresh(){
 renderPage(pen,sheetPage(),paintingMode)
 renderControls()
}
function renderPage(pen,layers,painted=false){
 pen.clearRect(0,0,960,600)
 pen.lineWidth=painted?18:5;pen.lineJoin=pen.lineCap='round'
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
 const locked=paintingMode?(firstPage===groupSlot?data.galleryStage!=='paint':index<firstPage+(data.finished||0)):index>6||!needSketch(index)
 const protect=locked&&sheetPage().length===1
 if(protect)edits[3].disabled=true
 const name=paintingMode?'Canvas':sketchStops[index]?.[0]||'Archive'
 book.querySelector('strong').textContent=name
 book.setAttribute('aria-label',paintingMode?'Paints and canvas':'Sketchbook')
 status.textContent=(index-firstPage+1)+' / '+(lastPage-firstPage+1)
 undo.disabled=(!history.length&&!sheetPage().length)||(protect&&!history.at(-1)?.length)
 prev.disabled=index===firstPage
 more.hidden=index===lastPage||paintingMode&&!locked
 submit.hidden=graffiti
 submit.disabled=!canFinish()
 submit.textContent=locked?'Finished':!paintingMode&&!atStop(index)?'Visit spot':'Finish'
 submit.setAttribute('aria-label',submit.textContent)
 submit.title=submit.textContent
}
function commit(){
 refresh()
 if(test)return true
 try{
  const json=JSON.stringify(pages)
  if(json.length>1000000)throw Error()
  if(native)window.webkit.messageHandlers.studio.postMessage({artistBook:json})
  else localStorage.setItem(bookKey,json)
  return true
 }catch{status.textContent='Not saved · undo a change';return false}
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

function openBook(){openPages(false)}
function openPaint(){openPages(true)}
function openPages(painting){
 if(!data.book||book.open||painting&&!data.paints)return
 if(invBigEl.open)invBigEl.close()
 release();pages=test?(test.pages??=blankPages()):journal
 paintingMode=painting
 const solo=['solo','show','ticket'].includes(data.galleryStage)
 firstPage=painting?(solo?soloSlot:groupSlot):0
 lastPage=painting?(solo?pageCount-1:groupSlot):pages.slice(7,10).some(p=>p.length)?9:6
 const here=sketchStops.findIndex((_,i)=>needSketch(i)&&atStop(i))
 index=painting?(solo?Math.min(lastPage,firstPage+(data.finished||0)):groupSlot):
   here>=0?here:Math.max(0,sketchStops.findIndex((_,i)=>needSketch(i)))
 history=[];switchMode(false);book.showModal()
}
function finishPage(){
 if(!book.open||!canFinish()||!commit())return
 if(!paintingMode){
  data.sketchMask=(data.sketchMask||0)|(1<<index)
  persist();book.close();MH.toast(galleryTask());return
 }
 if(firstPage===groupSlot){
  data.galleryStage='group'
  data.show=[-1,-2,-3,groupSlot,-4,-5,-6,-7]
 }else{
  data.finished=(data.finished||0)+1
  if(data.finished<10){persist();turn(1);return}
  data.galleryStage='show'
  data.show=Array.from({length:10},(_,i)=>soloSlot+i)
 }
 data.visited=false;data.sales={};persist();book.close()
 if(INTERIOR.on&&INTERIOR.roomKey==='gallery'){
  INTERIOR.room.rehang();INTERIOR.room.beginShow()
 }
 MH.toast(galleryTask())
}
function canFinish(){
 const marked=sheetPage().some(s=>s.decal||s.length>=5)
 if(!marked)return false
 if(!paintingMode)return index<7&&needSketch(index)&&atStop(index)
 return firstPage===groupSlot?data.galleryStage==='paint':
  data.galleryStage==='solo'&&index===soloSlot+(data.finished||0)
}
globalThis.renderMuseumWork=(g,i)=>{
 if(!Number.isInteger(i)||i<0||i>=10)return false
 const work=(test?test.pages:journal)?.[soloSlot+i]
 if(!work?.length)return false
 renderPage(g,work,true)
 return true
}
