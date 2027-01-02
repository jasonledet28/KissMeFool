// One reusable ink drawing per species. Coordinates are relative to a 100-unit
// standing height. The five drawings plus reflection cover eight world views.
window.labRig.actorView=actorView
window.labRig.drawBird=function drawBird(canvas,k,dir,a){
 const layer=a.layer||(()=>{})
 const c=canvas.getContext('2d'),ink='#241f1a',paper='#fff9ea',gold='#efb849'
 const tint=['#eab958','#b1c5b7','#79a4b4','#df9f72','#a5baa1','#b2c2ce','#cd9b81'][k%7]
 const wingFill=k===0?paper:tint,beak=k===0?'#ed8139':gold
 const v=Math.min(dir,8-dir),profile=v===2,back=v>=3,straight=v===0||v===4
 const reach=[0,.58,1,.65,0][v]
 // The crowned guide and sneakers share the wire close-up. Keep the
 // outside contour heavier than the wing, beak and grip details.
 const lineWeight=(w,fill)=>{
  if(w>=8)return w
  const weight=w*(fill?.76:.64)
  return Math.max(.85,k===0?weight*.60:weight)
 }
 const path=(d,f=paper,w=3.2)=>{
  const p=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(w){c.lineWidth=lineWeight(w,f);c.stroke(p)}
 }
 const oval=(x,y,rx,ry,f=paper,w=3.2)=>{
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  if(f){c.fillStyle=f;c.fill()}
  if(w){c.lineWidth=lineWeight(w,f);c.stroke()}
 }
 function at(x,y,r,sx,sy,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()
 }
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height)
 const scale=canvas.width/200
 c.setTransform(dir>4?-scale:scale,0,0,scale,100*scale,188*scale)
 c.lineJoin=c.lineCap='round';c.strokeStyle=ink
 const long=[0,4,7,9,12,17].includes(k)
 const separate=long||[2,6,13,15,18,19].includes(k)
 const leg=k===12?32:17,wide=separate?(long?23:27):k===1||k===11?36:31
 const rx=wide+(separate?6:-3)*reach,ry=long?17:separate?21:k===10?34:38
 const bottom=-leg+a.bodyY+2*a.flight,cy=bottom-ry
 const dip=Math.max(-.25,Math.min(1,a.dip))
 let hx=reach*((long?16:separate?10:1)+dip*13+5*a.flight)
 let hy=separate?Math.min(cy-10,[-82,0,-69,0,-76,0,-71,-79,0,-82,0,0,-85,-64,0,-73,0,-69,-75,-70][k]+a.headY+a.bodyY+dip*(long?31:22)):cy-7+dip*18
 const headR=long?13:k===6?24:18
 // A curved neck reaches the knot with the feet still on the wire.
 const peck=a.peck||0,tilt=a.tilt||0
 const tip= k===7?31:k===12?18:11
 const tipX=headR*.89+tip*Math.cos(dip*.3)-2*Math.sin(dip*.3)
 const tipY=5+tip*Math.sin(dip*.3)+2*Math.cos(dip*.3)
 const dx=tipX*Math.cos(tilt)-tipY*Math.sin(tilt),dy=tipX*Math.sin(tilt)+tipY*Math.cos(tilt)
 function knifeWing(rx,cy,wingFill){
  // Paint on the breast, then fold the near wing over the handle.
  const {knife,x,y,angle,lift,pull}=a.grip
  if(pull>0)at(x,y,angle,1,1,()=>{
   c.beginPath();c.rect(-37,-12,101*pull,24);c.clip()
   c.drawImage(knife,-37,-10.7,100,21.4)
  })
  const sx=-rx*.46,sy=cy-5
  const gx=-30+(x+30)*lift,gy=cy+9+(y-cy-9)*lift+8*Math.sin(Math.PI*lift)
  const dx=gx-sx,dy=gy-sy
  at(sx,sy,Math.atan2(dy,dx),1,1,()=>{
   const span=Math.hypot(dx,dy)
   path('M-7 1Q-5 -15 '+(span-5)+' -11Q'+(span+7)+' -9 '+(span+6)+' 3Q'+
     (span+5)+' 12 '+(span-1)+' 8Q'+(span-5)+' 14 '+(span-10)+' 7Q-8 12 -7 1Z',wingFill)
   if(k===0&&span>19)at(0,0,0,Math.min(1,span/38),1,()=>{
    path('M-1 -7Q4 -2 0 8L4 8Q8 0 3 -8Z M7 -9Q11 -1 7 8L11 8Q15 0 11 -9Z','#474345',0)
   })
   path('M'+(span-2)+' 8l-2 -6 M'+(span-10)+' 7l-2 -5',null,2)
  })
  // Plain yellow flecks leave the tip at the top of the flick.
  const t=a.grip.spray
  if(t>=0&&t<.56){
   for(const [vx,vy,r,spin] of [[-52,-153,3.6,-8],[17,-210,4.6,11],[56,-94,3,7],[40,-170,2.7,-10]]){
    const size=r*Math.min(1,(.56-t)*8)
    at(55+vx*t,-88+vy*t+325*t*t,t*spin,1,1,()=>oval(0,0,size*1.35,size,'#ffda55',0))
   }
  }
 }
 // The crowned guide. B2a is the resting contour, with continuous changes
 // to the same silhouette for the other five poses. Feet stay in world space.
 if(k===0){
  const unit=t=>Math.max(0,Math.min(1,t||0))
  const squash=unit(a.squash),alert=unit(a.alert),proud=unit(a.proud)
  const air=unit(a.flight),lean=unit((a.inspect||0)+.83*air),stride=unit(a.stride)
  const bow=unit(peck),base=-12+7*squash-2*stride+Math.min(2,a.bodyY*.65)
  const belly=base-24+4*squash,half=27+7*reach+6*squash+3*proud-3*stride-10*bow
  const r=12+5*alert-2*squash
  let x=reach*(9+19*lean-13*proud+dip*6)
  let y=-75+22*squash+13*lean-4*stride+dip*8+a.headY+a.bodyY*.55
  // Rotate the breast towards the knot, then solve the remaining reach in
  // that local frame. The tip and the visible orange point use the same pivot.
  const turn=bow*1.78
  const angle=tilt-.49*proud+.08*lean
  const tx=(r+6)*Math.cos(angle)-2*Math.sin(angle)
  const ty=(r+6)*Math.sin(angle)+2*Math.cos(angle)
  const cs=Math.cos(turn),sn=Math.sin(turn)
  if(bow){
   const targetX=a.knotX-tx-9*bow,targetY=a.knotY-ty-belly
   x+=(cs*targetX+sn*targetY-x)*bow
   y+=(belly-sn*targetX+cs*targetY-y)*bow
  }
  if(a.tip&&profile)a.tip.set((9*bow+cs*x-sn*(y-belly)+tx)/100,-(belly+sn*x+cs*(y-belly)+ty)/100,0)
  const yellow='#f2b840',slate='#474345',pale='#ede9df'
  const rear=!a.layer&&v===3
  const flank=(s,near)=>{
   const flap=unit(s<0?a.wingL:a.wingR)
   const px=rear?(near?.33:-.10)*121.5/1.85:straight?s*half*.78:near?6*reach+lean*7-2*bow:half*.32
   const py=belly-11+5*squash+6*lean-12*bow
   const length=straight||rear&&near? .35:near||rear?.7+.3*reach:.42*unit((flap-.36)*4)
   layer(s<0?'wing_left':'wing_right','wing',px,py)
   at(px,py,-turn*.78,straight||rear?s:near?-1:1,1,()=>at(0,0,-1.68*flap,length+.51*flap,1-.2*flap,()=>{
    const wing='M0 0 Q2 -9 16 -7 Q29 -5 41 14 Q35 22 19 19 Q1 15 0 0Z'
    path(wing,pale,0)
    path('M17 -7 Q13 5 1 7 L4 12 Q17 8 22 -5Z M27 -2 Q23 10 9 15 L16 18 Q27 13 32 3Z',slate,0)
    path('M0 0 Q1 15 19 19 Q35 22 41 14 Q29 -5 16 -7 Q9 -8 5 -6',null,3.7)
   }))
  }
  for(const s of [-1,1]){
   const lift=(s<0?a.liftL:a.liftR)+air*9
   const lx=s*(straight?10:profile?4:7),fx=lx+reach*(s*a.step*12-air*14)
   layer(s<0?'leg_left':'leg_right','leg',lx,base-6)
   path('M'+lx+' '+(base-8)+'L'+fx+' '+(-3-lift),null,4.3)
   at(fx,-3-lift,-.55*stride*unit(lift/7),1,1,()=>path(back?'M-5 2Q0 -6 5 2Z':'M-5 2Q-5 -3 0 -2L'+(5+reach*4)+' 1Q6 3 -5 2Z',yellow,3))
  }
  at(9*bow,belly,turn,1,1,()=>{
   c.translate(0,-belly)
   const tailFeathers=()=>{
    layer('tail','tail',-reach*23,belly+10)
    at(-reach*23,belly+(straight?-2:10),straight?0:back?.72:1.04,1,1,()=>path('M-7 -3L-6 22Q-6 24 -4 24L6 23L8 -4Z',slate,3.7))
   }
   if(!back&&!straight)tailFeathers()
   if(rear)flank(-1,false)
   else if(!straight&&a.wingR>.36)flank(1,false)
   layer('body','body',0,belly,'')
   // Join the two arcs of the collar exactly at the contour.
   const n=r*.87,l=x-n,h=x+n,j=y+r*.63
   const low=j+10-3*squash,bl=l-5-4*lean,br=h+4
   const dome=`M${l} ${j} C${x-r*1.74} ${y-r*1.62} ${x+r*1.72} ${y-r*1.58} ${h} ${j}`
   // At the knot the breast swings past the head. Blend both collar
   // edges into the body on shared tangents instead of flaring to a point.
   const t=unit(bow/.34),bend=t*t*(3-2*t)
   const right=br-6*bend,left=bl-1.5*bend
   const slope=(half+1-right)/(9+13*bend)
   const throat=bow
    ? `C${h-1.15*bend} ${j+3} ${right-4*slope} ${low-4} ${right} ${low}`
    : `Q${h} ${j+4} ${br} ${low}`
   const outline=`M${h} ${j} ${throat} C${bow?right+9*slope:half+1} ${low+9} ${half+12} ${base} 0 ${base}
    C${-half*1.35} ${base} ${-half*1.28} ${belly} ${left} ${low} Q${l} ${j+4} ${l} ${j}`
   path(outline,paper,0)
   const curve=(left,right,yy,bend)=>`M${left} ${yy} Q${x} ${yy+bend} ${right} ${yy}`
   if(bow){c.save();c.clip(new Path2D(outline))}
   path(curve(l,h,j,4)+`L${br} ${low} Q${x} ${low+6} ${left-2*bend} ${low}Z`,'#d8b6c3',0)
   path(curve(l,h,j,4)+`L${h+1.3} ${(low+j)/2} Q${x} ${(low+j)/2+5} ${l-1.5-bend} ${(low+j)/2}Z`,'#86b2a6',0)
   if(bow)c.restore()
   path(outline,null,4.55)
   layer('head','head',x,y+r)
   path(dome+` Q${x} ${j+4} ${l} ${j}Z`,paper,0)
   path(dome,null,4.55)
   at(x,y,angle-turn,1,1,()=>{
    layer('crown','accessory',x,y-r,'head')
    at(-2,-r*.88-(a.crownLift||0)*.34,-.12-.32*squash-.19*stride+(a.crownTilt||0),1,1,()=>{
     path('M-7 2L-12 -10L-4 -6L0 -14L5 -6L11 -10L7 2Q0 -1 -7 2Z',yellow,3.65)
    })
    if(back)return
    layer('eyes','face',x,y,'head')
    for(const side of profile?[0]:[-1,1]){
     const ex=r*((profile?.36:0)+side*.38)
     const lid=a.nestTest?a.nestTest.closed*(1-(side<=0?a.nestTest.peek:0)):+!!a.blink
     if(lid>.85)at(ex,0,0,1,1,()=>path('M-3 1Q0 -2 3 1',null,2.9))
     else oval(ex,0,2.15+alert*.68,(2.85+alert)*(1-lid),ink,0)
    }
    // Short ink strokes move with the head and mirror with the beak.
    if(a.syllable!=null){
     for(let i=0;i<3;i++){
      const u=(a.syllable-i*.016)/.13
      if(u<=0||u>=1)continue
      const length=Math.sin(Math.PI*u)*(i===1?13:9)
      at(straight?r+4:r+11,straight?4:1,(i-1)*.58-.1,1,1,()=>{
       const start=7+6*u
       const stroke=new Path2D(`M${start} 0q${length*.45} -1 ${length} 0`)
       c.strokeStyle=paper;c.lineWidth=5.1;c.stroke(stroke)
       c.strokeStyle=ink;c.lineWidth=2.8;c.stroke(stroke)
      })
     }
    }
    if(a.splitFace)layer('beak','mouth',x,y,'head')
    const open=unit(a.mouth)
    at(straight?0:profile?r-2:r*.76,straight?6:profile?2:5,0,1,1,()=>{
     if(straight)path(`M-5 0Q0 -5 5 0L0 ${5+open*4}Z`,beak,3)
     else path(`M0 -4L8 ${-open*2}L0 ${4+open*4}Z`,beak,3)
     if(open>0)path(straight?`M-4 0H4L0 ${open*6}Z`:`M0 0L9 ${-open*2}L6 ${open*3}Z`,ink,0)
    })
   })
   if(back)tailFeathers()
   if(!a.grip||!profile){
    if(straight){flank(-1,true);flank(1,true)}
    else flank(rear?1:-1,true)
   }
  })
  if(profile&&a.grip)knifeWing(half,belly,pale)
  return
 }
 if(peck){
  hx+=(a.knotX-dx-hx)*peck+5*Math.sin(Math.PI*peck)
  hy+=(a.knotY-dy-hy)*peck
 }
 if(a.tip&&profile)a.tip.set((hx+dx)/100,-(hy+dy)/100,0)
 // Parts fits each heading after import. Match its placements for
 // scripted motion without baking them into the source layers twice.
 const owl=k===11&&!a.layer
 const rearPair=!a.layer&&v===3
 const wing=s=>{
  const near=straight||s<0
  const flap=s<0?a.wingL:a.wingR
  const spread=straight?1:.72
  let x=straight?s*rx*.78:near?rx*(profile?.14:-.18):rx*.57
  let y=cy-(separate?5:0)
  if(rearPair){
   // Dot Triangle narrows at the shoulder, so keep its far wing close.
   const width=long?104:separate||k===14?119:k===1?149:k===3||k===10?110.5:112
   x=(owl?(s<0?-40:44):width*(s>0?.33:k===14?-.19:-.30))/1.85
   if(s<0)y-=(separate?12:22)/1.85
  }else if(!a.layer&&k===16&&v===1&&s<0)x-=14/1.85
  const sign=straight?s:near?-1:1
  layer(s<0?'wing_left':'wing_right','wing',x,y)
  at(x,y,0,sign,1,()=>at(0,0,-flap*1.89,1,1,()=>{
   const len=(straight?12:near?profile?31:23:12)+spread*18*flap
   path('M-5 1Q-2 -10 '+len+' 5Q'+(len-2)+' 23 5 18Q-9 13 -5 1Z',wingFill)
   if(k===15){
    at(len*.4,8,0,.72,.72,()=>{
     for(let j=0;j<5;j++)at(0,0,j*Math.PI*.4,1,1,()=>oval(0,-5,3,4,paper,1.6))
     oval(0,0,3,3,gold,1)
    })
   }else if(!straight&&near)path('M12 9l5 5m-11 -4l4 5',null,2)
  }))
 }
 // Square Chick's wide corners hide the fan on the diagonals. Move the
 // root by whole Parts units so the feather crop stays on the same pixels.
 const tailX=-reach*rx*.79-(k===10?[0,17,11,15,0][v]/1.85:0),tailY=cy+(back?12:3)
 const tail=()=>{
  layer('tail','tail',tailX,tailY)
  at(tailX,tailY,straight?0:back?.9:1.95,1,1,()=>{
   path('M-6 -3L-13 14Q-3 20 12 14L6 -3Z',tint)
   path('M-3 8l-1 7M3 9l1 6',null,1.9)
  })
 }
 for(const s of [-1,1]){
  const lift=(s<0?a.liftL:a.liftR)+a.flight*leg*.42
  const x=s*(straight?10:profile?4:8),fx=x+reach*(s*a.step*10-a.flight*13)
  layer(s<0?'leg_left':'leg_right','leg',x,bottom-5)
  path('M'+x+' '+(bottom-5)+'L'+fx+' '+(-4-lift),null,3.4)
  at(fx,-4-lift,0,1,1,()=>path(back?'M-5 2Q0 -7 6 2Z':'M-5 2Q-4 -6 2 -3L'+(6+reach*4)+' 2Z',gold,2.5))
 }
 if(!back)tail()
 if(!straight)wing(rearPair?-1:1)
 const face=(x,y,r)=>{
  const big=k===7
  if(back)return
  if(!a.splitFace)layer('eyes','face',x,y,separate?'head':'body')
  const eyeCount=profile?1:2
  at(x,y,0,1,1,()=>{
   const ex=profile?r*.44:straight?0:r*.32+(owl?8/1.85:0)
   const offsets=(eyeCount===1?[0]:[-1,1]).map(s=>ex+s*r*.32)
   if(k===6||k===11||k===19){
    if(a.splitFace)layer('glasses','glasses',x+ex,y,separate?'head':'body')
    for(const xx of offsets)oval(xx,0,r*.31,r*.33,k===19?'#a7c4c6':paper,2.6)
   }
   if(a.splitFace)layer('eyes','face',x,y,separate?'head':'body')
   for(const xx of offsets){
    if(a.blink)at(xx,0,0,1,1,()=>path("M-3 1Q0 -2 3 1",null,2.6));else oval(xx,0,2.35,k===11?3:2.7,ink,0)
   }
   if(a.splitFace)layer('beak','mouth',x,y,separate?'head':'body')
   const bx=profile?r*.89:straight?0:r*.43
   at(bx,straight?7:5,dip*.3,1,1,()=>{
    // One hinged silhouette. The short lower edge stays inside the bill at rest.
    if(a.mouth>0){
     const open=a.mouth
     if(straight){
      path('M-6 0Q0 -6 6 0Q4 '+(6+open*5)+' 0 '+(7+open*5)+'Q-4 '+(6+open*5)+' -6 0Z',beak,2.5)
      path('M-5 1Q0 '+(3-open*3)+' 5 1Q0 '+(3+open*9)+' -5 1Z',ink,0)
     }else{
      const end=profile?tip:8,y=profile?2:4,base=profile?-5:-3
      path('M-3 '+base+'Q4 '+base+' '+end+' '+(y-open*2)+
           'L'+(end-3)+' '+(y+open*4)+'Q2 '+(6+open*3)+' -3 5Z',beak,2.5)
      path('M-2 1L'+(end+1)+' '+(y-open*2)+'L'+(end-2)+' '+(y+open*4)+'Z',ink,0)
     }
     return
    }
    if(v===1)path('M-4 0Q0 -4 5 -3L'+(big?19:8)+' 4L-2 6Z',beak,2.5)
    else if(straight)path('M-6 0Q0 -6 6 0L0 7Z',beak,2.5)
    else if(big){
     path('M-3 -6Q31 -10 31 6H-3Z',beak)
     path('M21 -5Q31 -4 31 6H21Z',ink,1)
    }else path('M-3 -5Q5 -5 '+tip+' 2L-3 5Z',beak,2.7)
   })
  })
 }
 const scarf=()=>path('M-17 13Q0 20 17 13L18 19Q7 24 -8 21L-12 34L-20 30L-14 20Z','#da7954')
 const head=()=>{
  if(!separate)return
  layer('head','head',hx,hy+headR)
  // Overlapping neck and head with a continuous open contour at the base.
  const base=reach*rx*.28
  const neck='M'+base+' '+(cy+2)+' Q'+(hx-reach*9-7*peck)+' '+(cy-10-20*peck)+' '+hx+' '+hy
  path(neck,null,19.8)
  oval(hx,hy,headR,headR)
  c.strokeStyle=paper;path(neck,null,15);c.strokeStyle=ink
  if(!back)oval(base,cy+2,12,11,paper,0)
  // Pivot the crown, eyes and beak together over the round head.
  if(a.tilt){c.save();c.translate(hx,hy);c.rotate(a.tilt);c.translate(-hx,-hy)}
  at(hx,hy,0,1,1,()=>{
   if(k===4)path('M-12 -6L-22 -26L-8 -17L-7 -31L1 -18L11 -30L9 -9',paper)
   if(k===2||k===19){
    if(a.splitFace)layer('hat','hat',hx,hy-6,'head')
    path('M-19 -6Q-18 -27 1 -26Q19 -25 19 -6Z',k===2?gold:tint)
    if(k===2&&!back)path('M-18 -6H'+(21+reach*15)+'Q20 0 -18 -6Z',gold,2.7)
    if(back)path('M-6 -7Q0 -16 6 -7',null,2.4)
    if(k===19)for(const s of [-1,1])oval(s*17,0,4,10,tint,2.3)
   }
   if(k===9)for(const s of [-1,1]){path('M'+s*4+' -10l'+s*6+' -15',null,2.4);oval(s*10,-25,3,3,ink,0)}
   if(k===13)at(0,-13+(a.tuft?.y||0)*.5,(a.tuft?.r||0)*Math.PI/180,1,1,()=>path('M-17 6Q-30 1 -22 -9Q-24 -20 -12 -18Q-5 -30 4 -21Q14 -26 18 -15Q32 -11 24 1Q23 8 15 5Q11 0 5 5Q0 1 -7 6Q-12 0 -17 6Z','#94ab73'))
   if(k===17)for(let i=-2;i<=2;i++)at(i*4,-8,i*.42,1,1,()=>path('M-3 0Q-9 -30 0 -30Q9 -30 3 0',tint,2.6))
   if(k===18&&a.layer)scarf()
  })
  face(hx,hy,headR)
  if(a.tilt)c.restore()
 }
 if(back)head()
 const farEar=owl?(v===1?1:v===3?-1:0):0
 const owlEar=(s,x,y)=>{
  const tilt=((s<0?a.earL:a.earR)?.r||0)-(owl&&profile&&s===1?26:0)
  at(x,y,tilt*Math.PI/180,s,1,()=>path('M-9 -3L8 -16L9 7',tint))
 }
 if(farEar)at(0,cy,0,rx/30,ry/36,()=>owlEar(farEar,farEar*17,-27))
 if(owl&&profile)at(-13/1.85,cy,0,rx/30,ry/36,()=>owlEar(-1,0,-27))
 layer('body','body',0,cy,'')
 at(0,cy,0,rx/30,ry/36,()=>{
  if(k===14)path('M-32 30L-2 -37Q0 -42 3 -36L32 30Q0 39 -32 30Z')
  else if(k===10||k===3)path('M-29 26L-27 -23Q-26 -37 1 -36Q27 -37 27 -23L30 26Q28 36 0 36Q-29 36 -29 26Z')
  else if(k===1)path('M-30 -8Q-35 -20 -22 -22Q-21 -34 -10 -32Q-2 -43 8 -33Q22 -37 23 -22Q36 -19 30 -7Q39 3 30 10Q33 24 21 25Q18 39 6 33Q-8 43 -14 32Q-27 34 -26 21Q-38 15 -30 5Q-38 -2 -30 -8Z')
  else if([5,8,16].includes(k))path('M-30 15Q-27 -37 0 -37Q26 -37 30 15Q29 36 0 36Q-30 36 -30 15Z')
  else oval(0,0,30,36)
  if(k===3)for(let j=0;j<4;j++)path('M-26 '+j*7+'q23 3 52 0',null,2.6)
  if(k===8)for(const y of [1,18])path('M-24 '+y+'q6 9 12 0q6 9 12 0q6 9 12 0q6 9 12 0',null,2.4)
  if(k===5||k===14)for(const [x,y] of [[-9,7],[9,10],[0,24],[-15,22],[15,21]])oval(x,y,2.7,3,tint,2)
  if(owl&&profile)owlEar(1,0,-27-6/1.85*36/ry)
  else if(k===11)for(const s of [-1,1]){
   if(s===farEar)continue
   if(a.splitFace)layer(s<0?'ear_left':'ear_right','ear',s*17*rx/30,cy-27*ry/36)
   owlEar(s,s*17,-27)
  }
  if(k===16&&!back)at(reach*16+(!a.layer&&profile?20/1.85*30/rx:0),6,0,1,1,()=>{path('M0 0L-12 -6V7L0 1L12 7V-6Z','#da7954',2.6);oval(0,0,3,3,gold,2)})
 })
 if(back)tail()
 else if(separate)head()
 else face(hx,hy-(k===14?0:6),rx*(k===14?.57:1))
 // Keep the imported scarf strokes on the original layer. During flight
 // and scripted nods the band wraps the foot of the neck, over the back
 // and under the near wing. A nod moves the bill independently of it.
 if(k===18&&!a.layer){
  const x=reach*10-1+(hx-reach*10)*.25-[0,3,6,0,0][v]/1.85
  const y=cy-(back?15:straight?4:5)
  at(x,y,tilt*.25,.72,.72,()=>{
   c.translate(1,-23.5)
   scarf()
  })
 }
 if(profile&&a.grip)knifeWing(rx,cy,wingFill)
 else if(straight){wing(-1);wing(1)}
 else wing(rearPair?1:-1)
}
