// Review the same authored intervals as shoesFrame, without moving the player
// or advancing the paused opening. Rasterize the articulated models once per
// angle. The front and rear shoe then share a clock with the original ink.
function stepReview(make,render){
 const frames=new Map(),density=1.5
 const flight=2*JUMP_V/GRAVITY
 const walking=m=>m===1||m===2
 const duration=m=>walking(m)?SHOE_CYCLE/(WALK*walkPercent/100*(m===2?1.5:1)):m===3?flight+.45:2*PI/2.35
 const count=m=>walking(m)?PS.cycleFrames.length:m===0?1:36
 const index=(m,t)=>walking(m)?PS.cycleFrames.findIndex(c=>t<c.until):min(count(m)-1,Math.floor(t*count(m)))
 const seek=(m,i)=>{
  const k=(i+count(m))%count(m)
  return walking(m)?((k?PS.cycleFrames[k-1].until:0)+PS.cycleFrames[k].until)*.5:k/count(m)
 }
 function mesh(n,fit){
  const id=n+'-'+fit
  if(!frames.has(id)){
   const c=make(540,570)
   render().draw(c.getContext('2d'),c.width,c.height,0,0,0,0,{
    unit:density,center:180*density,base:368*density,ground:false,fill:false,
    flat:true,single:true,vertices:HighTops.stepFrame(n)
   })
   frames.set(id,c)
  }
  return frames.get(id)
 }
 function draw(left,right,move,phase,facing,fit,solo){
  let ready=true
  const walk=walking(move),wire=move===4,clock=phase*duration(move)
  const air=move===3&&clock>=.18&&clock<flight+.18
  const time=clock-.18,pu=SHOE_PU*PLAYER_SHOE_SCALE
  const height=air?(JUMP_V*time-.5*GRAVITY*time*time)/pu:0
  const spread=air?1:1.25*(globalThis.shoeStanceScale??1.6)
  const stagger=max(abs(PS.near.x),abs(PS.far.x))*SHOE_L*spread/pu
  const distance=(abs(PS.near.side)+abs(PS.far.side))*spread/pu
  const lead=0
  const w=walk&&!solo?865:wire?566:move===3&&!solo?610:solo?399:526
  const h=move===3&&!solo?1210:wire?470:walk?487:372
  const base=h-43
  const list=[]
  for(let j=solo?0:1;j>=0;j--){
   const q=walk?shoePose(phase+SHOES[j].off):{n:air||wire?PS.jumpFrame:PS.idleFrame,t:0,tip:0,lift:0}
   const n=q.n,F=PSF[n],far=j!==lead
   const sc=(SHOES[j].o.scale||1)*(far?PS.farScale:1)*(1+PS.liftScale*sin(PI*q.t))
   let x=solo?(air?0:95):walk?108+q.a/pu:air?0:108+stagger*.5
   let y=solo?0:q.lift/PLAYER_SHOE_SCALE+height
   if(!solo&&!walk){
    if(far)x-=stagger
    if(air)x+=stagger*.5
    if(far)y+=distance*.2+(air?PS.farLift*PS.size/SHOE_PU:0)
   }
   let sign=1,angle=q.tip,ax=(q.heel?F.heel:F.toe)[0]-F.dx,ay=F.toe[1]-F.dy
   if(wire){
    const side=j?1:-1,swing=sin(clock*2.35+j*.8)
    x=solo?43:side*(.083+.012*sin(clock*1.75))/pu
    y=base-156+(j*.055+.007*swing)/pu
    sign=-side;angle=side*.21+.075*swing;ax=165;ay=100
   }
   list.push({q,n,x,y,sc,sign,angle,ax,ay})
  }
  for(const g of [left,right]){
   const c=g.canvas,scale=min(c.width/w,c.height/h)
   g.clearRect(0,0,c.width,c.height)
   g.save();g.translate(c.width/2,(c.height-h*scale)/2+base*scale);g.scale(facing*scale,scale)
   if(wire){
    g.fillStyle='#433727';g.fillRect(-w/2,36-base,w,7)
    g.strokeStyle='#433727';g.lineCap='round'
    for(const {x,y} of list)for(const width of [8,4]){
     g.strokeStyle=width===8?'#433727':'#fff9ed';g.lineWidth=width
     g.beginPath();g.moveTo(0,39-base);g.lineTo(x,-y);g.stroke()
    }
   }else if(!solo){
    const shadow=shoeTex('shadow').image
    if(shadow.width)for(const {x,y,sc} of list){
     g.globalAlpha=.54-.29*clamp(y/100)
     g.drawImage(shadow,x-240*sc, -9,260*sc,24)
    }
    g.globalAlpha=1
   }
   for(const {q,n,x,y,sc,sign,angle,ax,ay} of list){
    g.save();g.translate(x,-y);g.scale(sign*sc,sc)
    if(q.heel)g.translate(-SHOE_LPX,0)
    g.rotate(-angle)
    if(g===left){
     const art=shoeTex(n).image
     if(art.width)g.drawImage(art,-ax,-ay)
     else ready=false
    }else{
     const art=mesh(n,fit)
     g.drawImage(art,HighTops.origin(n)-ax-180,PSF[n].toe[1]-PSF[n].dy-ay-368,360,380)
    }
    g.restore()
   }
   g.restore()
  }
  return ready
 }
 return {index,seek,count,duration,draw}
}
