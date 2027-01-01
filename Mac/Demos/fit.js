// Orthographic art review. The original pixels are preserved. Both shoe
// meshes share the same scale, heel position and ground registration.
function mountFit(){
 const dlg=$('fit'),stage=$('fitstage'),drawing=$('drawing'),model=$('model'),motion=$('motion')
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
 const ctx=fig=>fig.querySelector('canvas').getContext('2d')
 const label=(fig,value)=>fig.querySelector('figcaption').textContent=value
 const references=/*viewsArt*/,bounds=/*viewBounds*/
 const names=['Mountain Guy','Pigeon','Mrs. Bloom','Shoes'],ids=['mountain','pigeon','bloom']
 const angles=['Front','¾ R','Right','Rear R','Back','Rear L','Left','¾ L']
 const cache=new Map(),shoes=[null,null]
 let castStudio,opening=false,subject=0,view='pair',move=1,play=true,angle=0,frame=0,now=0,phase=0,fit=0
 const shoe=()=>subject===3,render=()=>shoes[fit]??(shoes[fit]=HighTops.studio(make))
 const buttons=(id,sel,v)=>$(id).querySelectorAll('[data-'+sel+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[sel]==v))
 const steps=stepReview(make,render)
 let direction=1,solo=false
 function register(c,target,scale){
  const w=c.width,h=c.height,data=c.getContext('2d').getImageData(0,0,w,h).data
  let l=w,r=0,t=h,b=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>135){
   l=Math.min(x,l);r=Math.max(x,r);b=Math.max(y,b);t=Math.min(y,t)
  }
  const g=ctx(target)
  g.canvas.width=g.canvas.height=600
  g.drawImage(c,l,t,r-l+1,b-t+1,30,556-(b-t+1)*scale,(r-l+1)*scale,(b-t+1)*scale)
  return Math.round((r-l+1)*scale/2)+' × '+Math.round((b-t+1)*scale/2)
 }
 function original(path){
  if(!cache.has(path)){
   const img=new Image()
   img.onload=()=>{if(path===referenceKey())showDrawing()}
   img.onerror=()=>{$('measures').textContent='Original drawing unavailable';cache.delete(path)}
   cache.set(path,img);img.src='data:image/png;base64,'+references[path]
  }
  return cache.get(path)
 }
 const facing=()=>((Math.round(angle*4/PI)%8)+8)%8
 const referenceKey=()=>shoe()?'shoe':subject+'-'+facing()
 let lastPath='',sizeText=''
 function showDrawing(){
  if(view==='steps')return
  const key=referenceKey(),img=original(key)
  const g=ctx(drawing)
  g.clearRect(0,0,g.canvas.width,g.canvas.height)
  if(!img.naturalWidth)return
  lastPath=key
  if(shoe()){
   const src=make(img.width,img.height),a=src.getContext('2d')
   a.drawImage(img,0,0)
   a.globalCompositeOperation='multiply';a.fillStyle='#ffdb42'
   a.beginPath();a.ellipse(119,106,22,31,-.09,0,Math.PI*2);a.fill()
   const dims=register(src,drawing,2)
   sizeText=dims===shoeDims?'Both '+dims+' px  ·  Same scale':'Original '+dims+' px   /   3D '+shoeDims+' px'
  }else{
   const [x1,y1,x2,y2]=bounds[key],s=840/(y2-y1+1)
   g.canvas.width=g.canvas.height=1000
   g.drawImage(img,500-(x1+x2+1)/2*s,913-(y2+1)*s,img.width*s,img.height*s)
  }
  caption()
 }
 let shoeDims=''
 function showShoe(){
  const mesh=make(1014,760)
  render().draw(mesh.getContext('2d'),1014,760,0,0,0,0,{single:true,ground:false,fill:false,flat:true})
  shoeDims=register(mesh,model,1)
  showDrawing()
 }
 function caption(){
  const rot=((Math.round(angle*180/PI)%360)+360)%360
  const title=shoe()?(fit?'Sketch fit':'Blended high-top'):names[subject]+'  ·  '+rot+'°'
  label(drawing,view==='steps'?'Original game':shoe()?'Original':'Original  ·  '+angles[facing()])
  label(model,view==='blend'?$('mix3d').value+'% 3D':title)
  $('measures').textContent=shoe()?sizeText:'Drag the model to turn it, or use ← and →'
 }
 let turning=false,startX=0
 function showCast(){
  if(!castStudio)castStudio=StudyRenderer(T)
  const c=model.querySelector('canvas'),size=turning?570:1000
  if(c.width!==size)c.width=c.height=size
  castStudio.draw(c,ids[subject],angle,0,[1.35,1.15,1.05][subject],true)
  if(lastPath!==referenceKey())showDrawing()
  buttons('castAngles','face',facing());caption()
 }
 const turnCanvas=model.querySelector('canvas')
 turnCanvas.onpointerdown=e=>{
  if(shoe())return
  turnCanvas.setPointerCapture(e.pointerId);turning=true;startX=e.clientX
 }
 turnCanvas.onpointermove=e=>{
  if(!turning||shoe())return
  angle+=(e.clientX-startX)*.012;startX=e.clientX;showCast()
 }
 turnCanvas.onlostpointercapture=()=>{turning=false;if(!shoe())showCast()}
 function animate(ms){
  if(!dlg.open||!['action','steps'].includes(view))return
  if(view==='steps'){
   if(now&&play)phase=(phase+Math.min(.1,(ms-now)/1000)*Number($('stepRate').value)/steps.duration(move))%1
   now=ms
   const i=steps.index(move,phase),count=steps.count(move)
   $('stepSeek').value=i
   $('stepNumber').textContent=(i+1)+' / '+count
   const ready=steps.draw(ctx(drawing),ctx(model),move,phase,direction,fit,solo)
   if(!ready||(play&&move!==0))frame=requestAnimationFrame(animate)
   return
  }
  if(now){
   const dt=Math.min(.06,(ms-now)/1000)
   if(shoe()&&play)phase=(phase+dt/HighTops.periods[move])%1
   if(!shoe())angle+=dt*.77
  }
  now=ms
  const g=ctx(motion)
  if(shoe()){
   render().draw(g,896,462,move,phase,angle,.145,{paper:'#dcebdd',zoom:1.05,flat:true})
  }else{
   castStudio.draw(g.canvas,ids[subject],angle,0,[1.35,1.15,1.05][subject],true)
   buttons('castAngles','face',facing())
  }
  if(!shoe()||play)frame=requestAnimationFrame(animate)
 }
 function refresh(){cancelAnimationFrame(frame);now=0;frame=requestAnimationFrame(animate)}
 function fade(n){
  $('mix3d').value=n
  turnCanvas.style.opacity=n/100
  drawing.querySelector("canvas").style.opacity=view==="blend"?1-n/100:1
  caption()
 }
 function select(v){
  view=v;stage.dataset.view=v;stage.dataset.cast=subject
  const action=v==='action',blend=v==='blend',game=v==='steps'
  if(!game&&move===4){move=1;phase=0}
  $('views').querySelector('[data-view=steps]').hidden=!shoe()
  $('stepControls').hidden=!game||move===0
  $('stepSide').hidden=$('stepWire').hidden=!game
  $('freeze').hidden=$('turnBack').hidden=game
  $('stepSeek').max=steps.count(move)-1
  $('stepPlay').textContent=$('freeze').textContent=play?'Pause':'Play'
  stage.classList.toggle('actual',shoe()&&!action&&!game&&$('oneToOne').getAttribute('aria-pressed')==='true')
  stage.classList.toggle('turnable',!shoe())
  buttons('views','view',v);buttons('fitMotion','move',move);buttons('castTabs','cast',subject);buttons('soleFit','fit',fit)
  $('views').lastElementChild.textContent=shoe()?'Free 3D':'Spin'
  drawing.hidden=model.hidden=action;$('fitCompare').hidden=action||game
  motion.hidden=!action;$('fitMotion').hidden=!(action||game)||!shoe()
  $('fitFade').hidden=!blend;$('measures').hidden=blend;$('oneToOne').hidden=!shoe()
  $('castAngles').hidden=shoe();$('soleFit').hidden=!shoe()
  const c=motion.querySelector('canvas')
  c.width=shoe()?896:600;c.height=shoe()?462:600
  c.setAttribute('aria-label',shoe()?'Turn moving shoes':'Rotating '+names[subject])
  label(motion,shoe()?'Drag to turn':'Choose a view to stop')
  if(game){
   for(const fig of [drawing,model]){
    const c=ctx(fig).canvas
    c.width=940;c.height=760
   }
  }else if(shoe())showShoe();else showCast()
  fade(blend?50:100);refresh()
 }
 function turn(i){
  angle=((i+8)%8)*PI/4
  if(view==='action')select('pair');else showCast()
 }
 angles.forEach((a,i)=>{
  const b=document.createElement('button');b.textContent=a;b.dataset.face=i
  b.onclick=()=>turn(i);$('castAngles').append(b)
 })
 $('castTabs').onclick=e=>{
  if(e.target.dataset.cast===undefined)return
  const wasShoe=shoe()
  subject=+e.target.dataset.cast
  if(wasShoe||shoe())angle=0
  select(shoe()?'steps':view==='action'||view==='steps'?'pair':view)
 }
 $('soleFit').onclick=e=>{
  if(e.target.dataset.fit===undefined)return
  fit=+e.target.dataset.fit;setPlayerFit(fit);chooseArt(false)
  const n=$('mix3d').value;select(view);if(view==='blend')fade(n)
 }
 $('views').onclick=e=>{
  const v=e.target.dataset.view
  if(v){if(shoe())angle=0;else angle=facing()*PI/4;select(v)}
 }
 $('mix3d').oninput=e=>fade(e.target.value)
 $('drawOnly').onclick=()=>fade(0);$('meshOnly').onclick=()=>fade(100)
 $('oneToOne').onclick=e=>{
  const actual=stage.classList.toggle('actual')
  e.target.setAttribute('aria-pressed',actual);e.target.textContent=actual?'Fit to window':'Actual size'
 }
 $('fitMotion').onclick=e=>{
  const b=e.target
  if(b.dataset.move!=null){move=+b.dataset.move;phase=0;play=true;select(view);return}
  if(b.dataset.dir!=null){direction=+b.dataset.dir;buttons('stepSide','dir',direction)}
  else if(b.id==='stepSolo'){solo=!solo;b.setAttribute('aria-pressed',solo)}
  else if(e.target.id==='freeze')play=!play
  else if(e.target.id==='turnBack')angle=0
  $('freeze').textContent=play?'Pause':'Play';refresh()
 }
 function seek(i){
  phase=steps.seek(move,i);play=false;$('stepPlay').textContent='Play';refresh()
 }
 function skip(k){seek(steps.index(move,phase)+k)}
 $('stepPlay').onclick=e=>{play=!play;e.target.textContent=play?'Pause':'Play';refresh()}
 $('stepSeek').oninput=e=>seek(+e.target.value)
 $('stepPrev').onclick=()=>skip(-1)
 $('stepNext').onclick=()=>skip(1)
 const rot=motion.querySelector('canvas')
 let last=0
 rot.onpointerdown=e=>{rot.setPointerCapture(e.pointerId);last=e.clientX}
 rot.onpointermove=e=>{if(rot.hasPointerCapture(e.pointerId)){angle+=(e.clientX-last)*.012;last=e.clientX;if(!play)refresh()}}
 for(const evt of ['pointerdown','pointerup','click','keyup'])dlg.addEventListener(evt,e=>e.stopPropagation())
 dlg.onkeydown=e=>{
  e.stopPropagation()
  if(['INPUT','SELECT'].includes(e.target.tagName)||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const step=e.key==='ArrowLeft'?-1:1
  if(!shoe())turn(facing()+step)
  else if(view==='steps')skip(step)
  else if(view==='action'){angle+=step*PI/4;refresh()}
 }
 dlg.onclose=()=>{cancelAnimationFrame(frame);if(opening)startStudy()}
 $('fitClose').onclick=()=>dlg.close()
 function openFit(fromStart){
  opening=fromStart;window.dispatchEvent(new Event('blur'))
  $('fitClose').textContent=opening?'Play 3D Demo':'Resume demo'
  if(opening&&document.body.hasAttribute('data-shoes'))subject=3
  dlg.showModal();angle=0;select(shoe()?'steps':'pair')
 }
 $('compareShoes').onclick=()=>openFit(false)
 if(document.body.hasAttribute('data-study'))openFit(true);else startStudy()
}
mountFit()
