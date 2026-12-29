// Isolated try-on. The package supplies the same art and gait used by shoeShow.
const fittingArt=(()=>{
 /*GAME_SHOES*/
 let loading
 function load(){
  return loading??=Promise.all([...Object.keys(shoeOpenings),'shadow'].map(async key=>{
   const im=new Image();im.src=SHOE_IMG[key];await im.decode()
   return [key,paintedShoe(key,im)]
  })).then(Object.fromEntries)
 }
 function draw(g,getShoe,mode,clock,drawSock){
  g.clearRect(0,0,g.canvas.width,g.canvas.height)
  const wrap=clock%1.45,air=mode===2&&wrap>.2&&wrap<.95
  const lift=air?Math.sin(Math.PI*(wrap-.2)/.75):0
  const squash=mode===2?(wrap<.2?Math.sin(Math.PI*wrap/.2):wrap>=.95&&wrap<1.23?Math.sin(Math.PI*(wrap-.95)/.28):0):0
  for(const far of [1,0]){
   const t=(clock/.98+far*.5)%1,walk=mode===1,ps=PLAYER_SHOES
   const frame=walk?ps.cycleFrames.find(f=>t<f.until).frame:air?'jump':ps.idleFrame
   const shoe=getShoe(frame),p=ps.frames[frame]
   const swing=Math.max(0,(t-ps.stance)/(1-ps.stance)),arc=Math.sin(swing*Math.PI)
   const stride=walk?108*(swing?2*swing*swing*(3-2*swing)-1:1-2*t/ps.stance):0
   const up=walk?55*arc:68*lift
   const flex=walk?.5*Math.sin(2*Math.PI*t):lift-squash
   const x=330+(far?68:-68)+stride,y=g.canvas.height-68-63*far
   g.save();g.translate(x,y);g.scale(far?.89:1,far?.89:1)
   g.globalAlpha=.9-up/120;g.drawImage(getShoe('shadow'),-126+up*.34,-7,252-up*.68,23);g.globalAlpha=1
   g.translate(-shoe.width/2,-p.toe[1]+p.dy-up)
   drawSock?.(frame,flex,t,walk)
   g.drawImage(shoe,0,0)
   g.restore()
  }
 }
 function sock(g,key,style,flex,lean){
  const ink='#30251f',cloth=sockKit.wrap(key),d=sockKit.designs[key]
  const trim=d.trim||d.colors[1],w=[42,48,53][style],h=[85,136,176][style]+flex*[2,9,21][style]
  const fold=style?1:0,band=style?31:24
  g.save();g.rotate(lean)
  g.lineJoin=g.lineCap='round'
  function line(path,width=5,colour=ink){g.strokeStyle=colour;g.lineWidth=width;g.stroke(path)}
  function fill(path,colour){g.fillStyle=colour;g.fill(path)}
  const body=new Path2D('M-39 15 Q-45 -10 -40 -24 Q'+(-40-16*fold)+' -37 -42 -48 Q'+(-43-10*fold)+' -57 '+(-w+4)+' '+(-h+band-6)+' L'+(w-4)+' '+(-h+band-6)+' Q'+(w+9*fold)+' -55 42 -38 Q'+(42+13*fold)+' -25 40 -16 L38 15Z')
  fill(body,d.colors[0])
  g.save();g.clip(body)
  // Curved bands foreshorten along the edges of the tube.
  for(let i=0;i<32;i++){
   const u=i/32,v=(i+1)/32
   const x=-61*Math.cos(u*Math.PI),right=-61*Math.cos(v*Math.PI)
   g.drawImage(cloth,6+116*u,50,116/32,style===0?63:style===1?102:148,x,-h+band-11+10*Math.sin(u*Math.PI),right-x+1,h-band+30)
  }
  g.restore();line(body,6)
  if(style){
   line(new Path2D('M-42 -48 Q-31 -40 -15 -42 M42 -38 Q29 -31 20 -33'),4)
   line(new Path2D('M-39 -24 Q-32 -20 -25 -21'),3)
  }
  g.translate(0,-h)
  const rib=new Path2D('M-'+w+' 0 Q-'+(w+3)+' 10 -'+w+' '+band+' Q-4 '+(band+14)+' '+w+' '+band+' Q'+(w+3)+' 9 '+w+' 0Z')
  fill(rib,trim);line(rib,6)
  for(let i=-5;i<=5;i++){
   const x=i*w/6,y=7*(1-(i/6)**2)
   line(new Path2D('M'+x+' '+(y+6)+'l'+(-i*.25)+' '+(band-12)),2.7,'#30251f96')
  }
  const hole=new Path2D();hole.ellipse(0,0,w,10,0,0,Math.PI*2)
  fill(hole,ink);line(hole,5)
  const lip=new Path2D();lip.ellipse(0,0,w-3,8,0,Math.PI,2*Math.PI)
  line(lip,4,trim)
  g.restore()
 }
 return {load,draw,sock,get smilePatches(){return smilePatches},get idleFrame(){return PLAYER_SHOES.idleFrame},get shoeOpenings(){return shoeOpenings},get sockShoeArt(){return sockShoeArt}}
})()
function sockFitting(entries,section,footer){
 const {shoeOpenings,sockShoeArt}=fittingArt
 const tools=document.getElementById('fitTools'),select=document.getElementById('fitPattern')
 const buttons=[...document.querySelectorAll('#fitMotion button')],pause=document.getElementById('fitPause')
 for(const [key,d] of entries)select.add(new Option(d.name,key))
 select.value='limechecks'
 const shoes={}
 const fits=[
  ['Refined','A low cuff with a clean, close fit.'],
  ['Stylized','A taller cuff with soft folds at the ankle.'],
  ['Expressive','An oversized cuff that stretches and settles.']
 ]
 const cards=fits.map(([name,desc],i)=>{
  const card=document.createElement('article');card.className='fitCard'
  card.innerHTML='<small>FIT 0'+(i+1)+'</small><canvas class="worn" role="img" width="660" height="704"></canvas><h2>'+name+'</h2><p>'+desc+'</p>'
  return card
 })
 const canvases=cards.map(c=>c.querySelector('canvas'))
 const opening=shoeOpenings
 let active=false,ready=false,mode=0,paused=false,raf,clock=0,last
 const loaded=fittingArt.load().then(frames=>{
  for(const [key,im] of Object.entries(frames))shoes[key]=sockShoeArt(key,im)
 })
 function draw(g,style){
  fittingArt.draw(g,key=>shoes[key],mode,clock,(frame,flex,t,walk)=>{
   const [cx,cy,angle,width]=opening[frame]
   g.save();g.translate(cx,cy);g.scale(width/84,1.09)
   fittingArt.sock(g,select.value,style,flex,angle+(style===2&&walk?.09*Math.sin(2*Math.PI*t):0))
   g.restore()
  })
 }
 function paint(){
  if(!active||!ready)return
  canvases.forEach((canvas,i)=>draw(canvas.getContext('2d'),i))
 }
 function tick(now){
  if(!active||!mode||paused)return
  if(!last||now-last>=32){clock+=last?Math.min(80,now-last)/1000:0;last=now;paint()}
  raf=requestAnimationFrame(tick)
 }
 function update(){
  cancelAnimationFrame(raf);last=0
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  pause.hidden=!mode;pause.textContent=paused?'Play':'Pause'
  canvases.forEach((cv,i)=>cv.setAttribute('aria-label',fits[i][0]+' · '+select.selectedOptions[0].text+' · '+buttons[mode].textContent))
  paint()
  if(active&&mode&&!paused)raf=requestAnimationFrame(tick)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{mode=i;clock=0;paused=false;update()})
 select.onchange=update
 pause.onclick=()=>{paused=!paused;update()}
 return {
  show(){
   active=true;tools.hidden=false;section.classList.add('fitting');section.replaceChildren(...cards)
   footer.textContent='Preview only. Your wardrobe stays unchanged.'
   update()
   loaded.then(()=>{ready=true;paint()}).catch(()=>{if(active)footer.textContent='Could not load the high-top artwork.'})
  },
  hide(){active=false;tools.hidden=true;section.classList.remove('fitting');cancelAnimationFrame(raf)}
 }
}
