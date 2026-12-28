// Notorious R.A.T. • B+   Local sole is y=0. The lending rig supplies both
// projected collars, so the motion here never changes the player's controls.
function drawRatKing(g,{time,back,feet,step,jump,talk,weight,mic=false,stride=0,downbeat=0}){
 const ink='#251c19',fur='#996449',pink='#f5a18d',shirt='#91abd2',cream='#fff8e8',pants='#ffe7c7',gold='#ffca32'
 const paths=drawRatKing.paths??=new Map()
 const path=(d,c,w=4.4,stroke=ink)=>{
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(c){g.fillStyle=c;g.fill(p)}
  if(w){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
 }
 const dot=(x,y,r,c,w=0)=>{
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()
  if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}
 }
 const at=(x,y,r,f)=>{
  g.save();g.translate(x,y);g.rotate(r);f();g.restore()
 }
 const wave=Math.sin(time*3.2),s=step*(1-jump),lag=stride*(1-jump)
 const swing=s*.88-lag*.46,hip=s*7
 const groove=mic&&!talk?downbeat:0
 const bob=groove*4+weight*11+wave*1.2-5*s*s+jump*4
 const roll=-.067*s+.022*lag
 const legs=feet||[[-38,-29],[33,-29]]
 g.save();g.lineJoin=g.lineCap='round'
 // Keep the knee behind the shorts. No second set of shoes during possession.
 for(const side of [-1,1]){
  const [x,y]=legs[side<0?0:1]
  g.beginPath();g.moveTo(hip+side*30,-77+bob)
  g.quadraticCurveTo(x+side*(2+jump*8)+s*4,(y-64+bob)/2,x,y+(feet?16:3))
  g.strokeStyle=ink;g.lineWidth=14;g.stroke();g.strokeStyle=cream;g.lineWidth=6;g.stroke()
  if(!feet)at(x,y,0,()=>{
   g.scale(side,1)
   path('M-11 26L-11 2Q-8 -3 10 -1L13 9Q38 12 36 27Q17 30 -11 28Z',cream,4)
   path('M-10 21Q15 22 35 20M10 5L16 5M12 9L19 10M16 13L23 14',null,1.7)
   dot(0,10,5.7,gold,1.35);dot(-1.8,9,.85,ink);dot(1.8,9,.85,ink)
   path('M-3 11Q0 15 3 11',null,1.2)
  })
 }
 const tail=()=>at(hip+43,-62+bob,-.15*swing+.05*wave-.42*jump,()=>{
  const curl='M0 0C16 19 43 13 48 -13C52 -36 66 -52 81 -43C62 -44 62 -27 58 -10C49 28 15 28 -4 8'
  path(curl,pink,3.6)
  path('M10 9l-4 6M22 12l-1 8M35 9l3 8M44 1l7 6M48 -11l9 3M51 -24l9 3M57 -36l7 5',null,1.45)
 })
 if(!back)tail()
 at(hip,-77+bob,.055*s,()=>{
  path('M-77 -30Q-76 34 -16 30Q25 49 63 13Q79 -2 78 -36Z',pants)
  path(back?'M-18 29Q-4 18 -4 6M35 19Q48 11 50 3':'M-16 30Q-29 24 -34 14M24 18Q43 9 49 -6',null,2.35)
 })
 if(back)tail()
 // Coat pattern is locked to the moving torso. Arms pivot from the shoulder.
 at(hip,-123+bob,roll,()=>{
  const hand=(side)=>at(side*58,-55,side*(-.40-jump*.86)+.34*swing,()=>{
   path('M-14 3Q-21 38 -11 65L9 66Q17 39 13 4Z',fur)
   at(0,65,-swing*.17,()=>{
    g.scale((back?side:-side)*1.34,1.34);if(!globalThis.castArt?.paint(g,'Hands/Open',fur,ink,3.25,1.65)){path(approvedPalm,fur,3.25);path(approvedPalmFolds,null,1.65)}
   })
   path('M-21 -1Q-8 -20 12 -10Q21 0 21 24L-19 25Z',shirt)
   path('M-5 4c-4 3 3 5 -2 9',null,3.6,cream)
  })
  if(back||!mic)hand(-1)
  if(back)hand(1)
  if(mic){
   const nod=talk?6+Math.sin(time*8)*2:groove*2
   at(-77,-78+nod,0,()=>{
    path('M14 21Q-3 26 -8 5L-5 -2L7 -3L26 9Z',fur)
    path('M13 23L1 10Q5 -16 27 -18L43 4Z',shirt)
    path('M-15 24C-38 49 -3 75 -16 117Q-43 199 -14 199',null,2.7)
    at(0,0,talk?.38:.69-.09*groove,()=>{
     path('M-6 -14L-4 30H4L6 -14Z','#938580',3.2)
     dot(0,-20,11,'#ae9c90',3.7)
     path('M-10 -21Q0 -25 10 -21',null,2.3)
     g.scale(-1.08,1.08)
     if(!globalThis.castArt?.paint(g,'Hands/Grip',fur,ink,3.7,2)){path(approvedKingGrip,fur,3.7);path(approvedKingFingers,null,2)}
    })
   })
  }
  path(back?'M-73 39C-75 -13 -50 -81 -17 -89Q40 -99 62 -51Q77 -18 77 31Q13 25 -73 39Z':
   'M-84 15Q-72 -44 -30 -80Q1 -100 40 -80Q71 -54 73 17Q-4 49 -84 15Z',shirt)
  for(const [x,y] of [[-54,-17],[-46,5],[-35,-38],[-25,-17],[-22,12],[-9,-42],[2,-15],[7,12],[19,-49],[29,-26],[36,3],[52,-8]]){
   at(x,y,.24,()=>path('M2 -5C-4 -1 4 1 -1 6',null,3.85,cream))
  }
  if(!back){
   path('M-31 -81L-42 -62L-30 -63L-35 -56L-18 -41L26 -63L21 -68L39 -69L24 -86',shirt,3.2)
   hand(1)
  }
  // The nose and whiskers peek past the cheek even from behind.
  at(-1,-116+wave*.8+groove*2,.045*groove+.04*swing+(talk?.025*Math.sin(time*11):0),()=>{
   const blink=Math.sin(time*2.45)>.983
   path('M-58 -14Q-34 -10 -25 -19C-10 -59 30 -49 45 -20C64 16 40 35 26 39L-17 70L-23 35Q-40 23 -39 9Q-52 2 -58 -14Z',fur)
   dot(-58,-14,7,ink)
   path('M-70 -17Q-85 -29 -102 -21M-71 -13Q-88 -16 -105 -7M-70 -9Q-81 -7 -91 1',null,2.3)
   if(!back){
    if(talk)at(-33,12,0,()=>{
     g.scale(1,.6+.44*Math.sin(time*17))
     path('M-11 -6Q-3 19 14 1Z',ink,2)
     path('M-4 4Q1 1 5 5',null,2.6,pink)
    })
    path('M-44 6Q-46 21 -31 15L-30 10Z',cream,2.9)
    path('M-39 9v4M-47 3Q-36 11 -16 12',null,2.3)
    path('M-25 -17Q-13 -7 -8 -14M13 -29Q20 -30 25 -25',null,2.8)
    if(blink||mic&&!talk)path('M5 -15Q7 -2 17 -9',null,3)
    else{
     path('M1 -17Q7 1 19 -13Z',cream,2.4);dot(9,-13,2.7,ink)
    }
   }
   path('M41 -7C44 -42 93 -38 96 -4C99 29 58 42 43 17',pink)
   path('M46 2Q52 -10 61 -12',null,2.2)
   at(26,-42,.36-.065*swing,()=>{
    path('M-16 3L-19 -18L-8 -10L-2 -25L6 -9L17 -21L14 5Q-1 0 -16 3Z',gold,3.8)
    for(const [x,y] of [[-19,-18],[-2,-25],[17,-21]])dot(x,y,4.2,gold,3.3)
   })
  })
  if(back){
   path('M-35 -86Q0 -108 43 -76L34 -65Q3 -83 -32 -73Z',shirt,3.4)
   path('M-38 -69Q-13 -82 37 -66L37 -42L-38 -42Z',shirt,0)
   path('M-23 -63q-6 4 -3 9M3 -67q-5 3 -2 10M23 -59q-6 4 -2 9',null,3.8,cream)
  }
 })
 g.restore()
}
