// All six inks use the same long, low high-top and the game's contact points.
// Only the flat drawing of each pose is cached. Placement follows the live phase.
globalThis.SidewalkShoes=function(){
 const shoe=globalThis.HighTops.blended
 const {PS,height,walk:speed,scale,jump,gravity,pose}=globalThis.StepSource
 const frames=PS.cycleFrames,count=frames.length
 const idle=PS.idleFrame,flat=PS.frames[idle],length=flat.toe[0]-flat.heel[0]
 const unit=PS.size/height*scale,travel=2*PS.stride*length
 const flight=2*jump/gravity,duration=travel*unit/speed
 const feet=[PS.near,PS.far],stagger=Math.max(...feet.map(f=>Math.abs(f.x)))*length/scale
 const depth=(Math.abs(PS.near.side)+Math.abs(PS.far.side))*.2/unit
 function seek(i){
  const k=((i%count)+count)%count
  return ((k?frames[k-1].until:0)+frames[k].until)*.5
 }
 // Measure the blended shoe itself. The original card has transparent padding
 // and a taller cuff. Sharing its texture height would change walking speed.
 function bounds(n){
  const v=shoe.stepFrame(n)
  let left=Infinity,right=-Infinity,top=0
  for(let j=0;j<v.length;j+=3){
   left=Math.min(left,v[j]);right=Math.max(right,v[j]);top=Math.max(top,v[j+1])
  }
  return {left,right,top}
 }
 const box=bounds(idle),up=box.top,cycle=travel/up
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const studio=shoe.studio(make)
 // Keep both cuff rows and the single stitched back seam at every stop.
 // Only dashes between the toe seam and tongue are on the side panels.
 const pieces=shoe.model.pieces,afterToe=pieces.findIndex(p=>p.name==='Toe seam')
 const beforeTongue=pieces.findIndex(p=>p.name==='Tongue')
 const styles=new Map([[0,3.72],[1,3.22],[2,2.54],[2.5,2.255],[3,1.97],[4,1.3]].map(([k,pen])=>[k,{
  colors:k===2.5?pieces.map(p=>p.name==='Vent rim'?0x978778:p.color):undefined,
  pen,omit:pieces.map(({name},i)=>
   (k>=1&&name==='Stitch'&&i>afterToe&&i<beforeTongue)||
   (k>=2&&name==='Placket')||
   (k>=3&&(name==='Vent rim'||name==='Vent lining'))||
   (k>=4&&name==='Heel fold'))
 }]))
 const names=new Set([...frames.map(f=>f.frame),idle,PS.jumpFrame])
 const cache=new Map()
 function art(n,k){
  // Keep a four-pixel stroke at the midpoint instead of rounding it down to style 4.
  const density=k===2.5?4/styles.get(k).pen:1.5
  const id=k+':'+n
  if(cache.has(id))return cache.get(id)
  const {left,right,top}=bounds(n),anchor=6-left,base=6+top
  const w=Math.ceil((right-left+12)*density),h=Math.ceil((top+12)*density)
  const image=make(w,h)
  studio.draw(image.getContext('2d'),w,h,0,0,0,0,{
   flat:true,fill:false,single:true,ground:false,dashes:false,
   vertices:shoe.stepFrame(n),unit:density,center:anchor*density,base:base*density,...styles.get(k)
  })
  const result={image,x:anchor,y:base,w:w/density,h:h/density}
  if(cache.size>=names.size*styles.size)cache.delete(cache.keys().next().value)
  cache.set(id,result)
  return result
 }
 // Offset the resting pair as a unit so that the painted shoes straddle x.
 const far=PS.farScale*(PS.far.scale||1),near=PS.near.scale||1
 const dx=shoe.origin(idle)-flat.toe[0]+flat.dx
 const center=stagger-((box.left+dx)*far+(box.right+dx)*near)*.5
 function draw(g,x,y,h,style,facing,phase,walk,jumpTime){
  const air=jumpTime>=0&&jumpTime<flight,step=walk&&!air
  const level=styles.has(style)?style:2
  const rise=air?jumpTime*(jump-gravity*jumpTime*.5)/unit:0
  const list=[]
  for(let j=1;j>=0;j--){
   const q=step?pose(phase+j*.5):null
   const n=q?q.n:air?PS.jumpFrame:idle,F=PS.frames[n]
   const sc=(j?far:near)*(1+(q?PS.liftScale*Math.sin(Math.PI*q.t):0))
   const toe=q?length*.5+q.a/unit:air?stagger*(.5-j):center-2*j*stagger
   const lift=q?q.lift/scale:rise+j*((air?1:2)*depth+(air?PS.farLift*height:0))
   const anchor=(q?.heel?F.heel:F.toe)[0]-F.dx
   list.push({n,sc,toe,lift,anchor,q,ground:step?0:j*(air?1:2)*depth})
  }
  g.save()
  g.translate(x,y);g.scale((facing<0?-1:1)*h/up,h/up)
  for(const {sc,toe,lift,ground} of list){
   const shrink=1-Math.min(1,(lift-ground)/up)*.35
   const cx=toe-(air?36:length*.5)*sc
   g.fillStyle='rgba(66,51,34,'+(.15*shrink)+')'
   g.beginPath();g.ellipse(cx,-2-ground,115*sc*shrink,8*sc*shrink,0,0,Math.PI*2);g.fill()
  }
  for(const {n,sc,toe,lift,anchor,q} of list){
   const a=art(n,level)
   g.save();g.translate(toe,-lift);g.scale(sc,sc)
   if(q?.heel)g.translate(-length,0)
   if(q?.tip)g.rotate(-q.tip)
   g.drawImage(a.image,shoe.origin(n)-anchor-a.x,-a.y,a.w,a.h)
   g.restore()
  }
  g.restore()
 }
 // The close-up uses the same ink and optional details as the playable
 // pair. Aim the longer forefoot down the view axis for the front pose.
 function turntable(c,k,yaw,pitch){
  const ctx=c.getContext('2d'),s=c.width
  const a=Math.PI/2-yaw,unit=s/327
  ctx.clearRect(0,0,s,s)
  studio.draw(ctx,s,s,0,0,a,pitch,{
   flat:true,single:true,ground:false,fill:false,dashes:false,unit,
   center:s*.5-22*unit*Math.cos(a),base:s*.79-22*unit*Math.sin(a)*Math.sin(pitch),
   ...styles.get(k)
  })
 }
 // Same profile camera and .81 m deck used by skatePose. The near foot
 // pushes, while the far one stays over the front truck. Piecewise poses
 // share the exact sole centers, pitch, ankle turn and toe roll of the walk.
 const deck=.81/unit
 const ease=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 function ride(g,x,y,h,k,facing,phase,drive,jumpTime){
  const air=jumpTime>=0&&jumpTime<flight
  const push=drive&&!air?Math.min(1,phase/.56):0
  const reach=ease(push,0,.27)-ease(push,.63,1),sweep=ease(push,.22,.71)
  const press=ease(push,.14,.29)-ease(push,.57,.73)
  const tip=ease(push,.45,.65)-ease(push,.7,.86)
  const pop=air?ease(jumpTime,0,.12)-ease(jumpTime,.12,.38):0
  const rise=air?jumpTime*(jump-gravity*jumpTime*.5)/unit/deck:0
  const angle=-.26*pop
  g.save()
  g.translate(x,y);g.scale((facing<0?-1:1)*h*deck/up,h*deck/up)
  g.fillStyle='rgba(62,44,27,.18)'
  g.beginPath();g.ellipse(0,0,.46-.13*rise,.026,0,0,2*Math.PI);g.fill()
  g.translate(0,-rise);g.rotate(angle)
  g.lineWidth=.009;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#2b211c'
  function disc(x,y,r,c){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();g.stroke()
  }
  for(const side of [-1,1]){
   const axle=side*.29
   g.fillStyle='#b9beb2';g.fillRect(axle-.042,-.125,.084,.06);g.strokeRect(axle-.042,-.125,.084,.06)
   disc(axle,-.052,.049,'#ffcd4d');disc(axle,-.052,.017,'#fff8e9')
  }
  g.beginPath();g.moveTo(-.5,-.186);g.quadraticCurveTo(-.427,-.15,-.365,-.15)
  g.lineTo(.365,-.15);g.quadraticCurveTo(.427,-.15,.5,-.186)
  g.lineTo(.5,-.159);g.quadraticCurveTo(.435,-.12,.365,-.12)
  g.lineTo(-.365,-.12);g.quadraticCurveTo(-.435,-.12,-.5,-.159)
  g.closePath();g.fillStyle='#dc8b5e';g.fill();g.stroke()
  g.beginPath();g.moveTo(-.49,-.18);g.quadraticCurveTo(-.413,-.146,-.36,-.146)
  g.lineTo(.36,-.146);g.quadraticCurveTo(.413,-.146,.49,-.18);g.lineWidth=.015;g.stroke()
  for(const back of [false,true]){
   const foot=back&&tip>.1?'s3_f'+(5-Math.round(tip*4)):idle
   const f=PS.frames[foot],a=art(foot,k)
   const anchor=(f.toe[0]+f.heel[0])*.5-f.dx
   const dx=back?-.27+reach*(.45-.87*sweep):.235+.047*pop
   const dy=back?.15*press-.08/(unit*deck)*(reach-press)+.033*reach:0
   g.save()
   g.translate(dx,-.15+dy);g.scale((1-(back?.10*reach:0))/deck,(1-(back?.05*press:0)+.045*pop)/deck)
   g.drawImage(a.image,shoe.origin(foot)-anchor-a.x,-a.y,a.w,a.h)
   g.restore()
  }
  g.restore()
 }
 return {draw,ride,turntable,cycle,duration,flight,seek,count}
}
