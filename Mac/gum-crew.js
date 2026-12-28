// Gus uses the same sleeve, grip and ankle conventions as the other wearers.
function drawGus(g,{time,back,feet,step,jump,talk,weight,load,raise=0,playing}){
 const ink='#241e1c',paper='#fff8e7',pink='#ef829b',mint='#82bfba',navy='#344951',gold='#ffcc50'
 const path=(d,fill,w=4,c=ink)=>{
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
 }
 const dot=(x,y,r,f,w=0)=>{
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=f;g.fill()
  if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}
 }
 const local=(x,y,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);fn();g.restore()}
 g.save();g.lineJoin=g.lineCap='round'
 const breath=Math.sin(time*3),bob=weight*15-Math.abs(step)*6+breath*1.7
 for(const s of [-1,1]){
  const [x,y]=feet?.[s>0?1:0]||[22*s+jump*s*16,-11-jump*13*(s+1)]
  const leg='M'+s*22+' '+(bob-77)+' Q'+(x+step*s*10)+' '+(y/2-35)+' '+x+' '+y
  path(leg,null,20);path(leg,null,12,navy)
  if(!feet)local(x,y,s*jump*.35,()=>{
   g.scale(s,1);castShoe(g,paper,ink,9,.88,back?3:1)
  })
 }
 local(0,bob,0,()=>{
  path('M-47 -154Q-71 -149 -74 -121L-84 -83L-55 -75L-38 -124M47 -154Q72 -148 76 -115L81 -99L55 -87L36 -131',mint,5)
  path('M-83 -91L-57 -85M56 -98L76 -108',null,2.5)
  local(-72,-73+step*4,.22,()=>{g.scale(back?-1.2:1.2,1.2);if(!globalThis.castArt?.paint(g,'Hands/Open',paper,ink,3.8,1.9)){path(approvedPalm,paper,3.8);path(approvedPalmFolds,null,1.9)}})
  path('M-33 -166Q-49 -157 -51 -131L-54 -72Q-32 -56 53 -68L49 -134Q46 -158 25 -165Z',mint,6)
  path('M-53 -83Q0 -76 53 -82L54 -68Q8 -59 -54 -70Z',navy,4)
  for(const s of [-1,1])path('M'+s*30+' -157L'+s*39+' -89',null,10,navy)
  if(!back){
   path('M-25 -159L0 -133L25 -159M0 -133V-84M-31 -111H-6V-94H-29Z',null,2.6)
   path('M8 -129H32V-112H8Z',paper,2.4)
   path('M13 -120H27M-29 -105H-7',null,2)
   path('M-11 -81H11V-68H-11Z',gold,3)
  }
  // A bubble of gum for a head, with a flattened cap and tired eyelids.
  local(0,-213,back?.035*step:talk?.04*Math.sin(time*6):-.09,()=>{
   path('M-60 -7C-69 -42 -40 -67 1 -62Q50 -65 60 -24Q79 -4 61 23C57 52 36 64 9 56Q-14 69 -33 53Q-57 56 -60 32Q-78 17 -60 -7Z',pink,6.4)
   path('M-53 -16Q-49 -26 -40 -29M-52 -5L-51 -8',null,4,'#ffdacb')
   path('M-58 -32Q-55 -74 -11 -77Q41 -82 50 -42L42 -28Z',navy,5)
   path('M-8 -74Q-27 -68 -25 -37',null,2,mint)
   path(back?'M-48 -37Q8 -50 53 -37L53 -26L-46 -24Z':'M-51 -36Q12 -50 77 -36Q90 -33 79 -26Q31 -17 -53 -25Z',gold,4)
   if(!back){
    dot(0,-57,12,paper,3);path('M3 -66L-6 -56H1L-3 -48L7 -59H1Z',pink,1.7)
    for(const s of [-1,1])local(s*24,1,s*.07,()=>{
     dot(0,0,19,paper,4.2)
     if(talk||playing)dot(0,1,5,ink)
     else{path('M-17 0Q0 2 17 0M-7 7Q-1 9 6 6',null,3);dot(0,3,4,ink)}
     path('M-8 22Q-1 25 5 22',null,1.8)
    })
    path('M-5 -2Q0 -6 5 -2M-61 -6L-44 -4M43 -4L60 -9',null,4)
    if(talk)dot(0,33,5+3*Math.sin(time*16),ink)
    else path(playing?'M-11 30Q0 42 12 29':'M-10 36Q-2 28 9 33',null,3.6)
   }else path('M-63 -7Q-6 6 65 -7',null,10,navy)
  })
  if(back)local(load===15?Math.sin(time*30)*1.6:0,-117,0,()=>{
   path('M-45 32V-30Q-45 -47 -31 -47H29Q46 -47 46 -32V31Q46 44 32 44H-32Q-45 43 -45 32Z',navy,5.5)
   path('M-30 -30H16V30H-30Z','#d9f3e5',3)
   if(load){const y=28-56*load/15;path('M-28 28V'+y+'q12 -4 21 0t21 0V28Z',pink,0)}
   path('M-20 -23V10',null,4,paper)
   for(let i=0;i<5;i++)path('M6 '+(22-i*11)+'h9',null,2)
   for(let i=0;i<3;i++)dot(31,-24+i*16,5,i===0&&load===15?(Math.sin(time*14)>0?'#ff4533':paper):load>=5*(3-i)?gold:mint,2)
   path('M25 18h12M25 24h12M25 30h12',null,2,ink)
  })
  path('M40 -93C93 -9 113 -52 98 -92',null,11);path('M40 -93C93 -9 113 -52 98 -92',null,4,gold)
  local(80,-101,-.13+raise*.22,()=>{
   path('M-8 -7L-6 16H9L12 -12',navy,4)
   path('M-14 -28H29V-21H47V-8H29V-2H-14Z',navy,4)
   path('M20 -28H30V-2H20Z',gold,3)
   path('M41 -26H51V-5H41Z',raise?pink:mint,3)
   dot(0,-15,5,pink,2)
   g.rotate(Math.PI/2);g.scale(back?-1.25:1.25,1.25);if(!globalThis.castArt?.paint(g,'Hands/Grip',paper,ink,3.5,1.75)){path(approvedKingGrip,paper,3.5);path(approvedKingFingers,null,1.75)}
  })
 })
 g.restore()
}
