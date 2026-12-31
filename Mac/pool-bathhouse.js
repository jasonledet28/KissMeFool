// Municipal bathhouse. The origin sits on the street face of the central
// arch. Both sides share one print sheet and the centre is open to the deck.
function poolBathhouse(T,width=16.8){
 const hall=new T.Group()
 hall.name='No P in Pool-Pool'
 const ink='#332c30',steel='#273e49',milk='#fff2d1',stone='#e6c49b',shade='#b68769',mortar='#c47e62',blue='#205274',aqua='#65cac6',sun='#fbc455',red='#cf4736'
 const {box,finish}=cornerPen(hall,{ink},'meters')
 const sheet=document.createElement('canvas')
 sheet.width=2048;sheet.height=1024
 const c=sheet.getContext('2d'),pi=Math.PI
 function rect(x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 function line(pts,col,w){
  c.beginPath();c.strokeStyle=col;c.lineWidth=w
  for(const p of pts)if(p.length===2)c.lineTo(...p);else c.bezierCurveTo(...p)
  c.stroke()
 }
 function disk(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
 }
 c.lineCap=c.lineJoin='round'
 // Draw the enamel letters, their painted shadow, and a wave at either end.
 rect(0,0,2048,288,steel);rect(9,9,2030,270,milk)
 rect(16,16,2016,256,blue);rect(24,24,2000,240,'#155973')
 const glyph={
  N:[124,[16,171],[16,17],[108,171],[108,17]],
  o:[112,[54,61],[109,57,111,170,55,171],[1,172,0,64,54,61]],
  P:[117,[17,171],[16,18],[63,18],[118,15,119,101,62,101],[18,101]],
  i:[46,[23,64],[23,171]],
  n:[112,[15,172],[15,64],[15,95],[36,46,95,47,95,95],[95,171]],
  l:[47,[22,17],[23,171]],'-':[82,[15,109],[67,109]],' ':[65]
 }
 c.save();c.translate(153.6,0);c.scale(.85,1)
 const title=hall.name,gap=12
 const start=(2048-[...title].reduce((w,ch)=>w+glyph[ch][0]+gap,-gap))/2
 for(const [x,y,weight,col] of [[6,9,33,steel],[0,0,29,milk]]){
  let pen=start
  for(const ch of title){
   const [advance,...pts]=glyph[ch]
   c.save();c.translate(pen+x,42+y)
   if(pts.length)line(pts,ch==='-'?sun:col,weight)
   if(ch==='i')disk(23,18,18,x?steel:sun)
   c.restore();pen+=advance+gap
  }
 }
 c.restore()
 for(const s of [-1,1]){
  c.save();c.translate(s===1?0:2048,0);c.scale(s,1)
  disk(130,127,50,sun);rect(70,132,120,56,'#155973')
  for(let j=0;j<3;j++)line(Array.from({length:41},(_,i)=>[45+4.4*i,136+j*29+9*Math.cos(i*pi*.12)]),j===1?milk:aqua,12)
  for(const y of [36,252])disk(36,y,5,stone)
  c.restore()
 }
 // Offset red courses, with occasional scuffs and chipped corners.
 rect(0,288,1260,736,mortar)
 const clay=['#a54f3a','#a85a45','#b75e46','#944937','#a5533e','#ae5940']
 for(let y=0;y<37;y++)for(let x=0;x<24;x++){
  const xx=x*56-28*(y%2),yy=288+20*y,n=x*11+y*23+y*x*7+x*x
  rect(xx,yy,54,18,clay[n%6])
  if(n%5===1)rect(xx+5,yy+2,16,2,mortar)
  if(n%11===2)rect(xx+29,yy+12,18,2,'#8b4336')
 }
 // Recessed arched window. The glass, transom and reflections are printed
 // together. The surrounds, sills and piers cast their own silhouettes.
 c.save();c.translate(1272,304)
 rect(0,0,456,490,'#a3503f')
 function arch(r,y,fill){
  c.beginPath();c.arc(228,234,r,pi,2*pi)
  c.lineTo(228+r,y);c.lineTo(228-r,y);c.closePath()
  c.fillStyle=fill;c.fill()
 }
 arch(227,484,ink);arch(219,484,shade)
 for(let i=1;i<=15;i++){
  const a=pi*i/16,pt=r=>[228+r*Math.cos(a),234-r*Math.sin(a)]
  line([pt(193),pt(219)],'#874332',3)
 }
 arch(193,484,ink);arch(184,480,steel);arch(169,468,'#83adb0')
 c.save();c.clip()
 rect(42,90,368,50,'#649495')
 rect(42,350,368,138,'#58838a')
 line([[112,456],[382,129]],'#b7d2c1',44)
 line([[149,468],[402,161]],'#d8e8cf',10)
 line([[73,240],[203,83]],'#b7d2c1',12)
 for(let i=1;i<4;i++){
  const a=pi*i/4
  line([[228,234],[228+178*Math.cos(a),234-178*Math.sin(a)]],steel,10)
 }
 disk(228,234,45,steel);disk(228,234,35,'#aacbbb')
 for(const xx of [141,228,315])rect(xx-6,232,12,244,steel)
 rect(40,225,376,20,steel);rect(40,227,376,5,milk)
 rect(40,339,376,9,steel)
 c.restore()
 rect(209,4,38,34,stone)
 c.restore()
 // Two small blue park boards flanking the arch.
 for(let i=0;i<2;i++){
  const x=1744,y=296+i*356
  rect(x,y,292,346,steel);rect(x+7,y+7,278,332,milk);rect(x+11,y+11,270,324,blue)
  if(i){
   disk(x+146,y+104,67,milk)
   for(let j=0;j<4;j++){
    c.beginPath();c.strokeStyle=red;c.lineWidth=35;c.lineCap='butt'
    c.arc(x+146,y+104,49,j*pi/2-.34,j*pi/2+.34);c.stroke()
   }
   disk(x+146,y+104,31,blue);c.lineCap='round'
  }else{
   disk(x+181,y+78,24,milk)
   line([[x+65,y+120],[x+119,y+88],[x+95,y+57],[x+141,y+40]],milk,18)
   for(let j=0;j<2;j++)line(Array.from({length:51},(_,k)=>[x+48+k*3.9,y+133+j*29+8*Math.cos(.38*k)]),aqua,10)
  }
  c.textAlign='center';c.fillStyle=milk;c.font='bold 45px sans-serif'
  c.fillText(i?'NO DIVING':'CITY POOL',x+146,y+240,243)
  rect(x+54,y+266,184,6,aqua)
  c.fillStyle=sun;c.font='bold 31px sans-serif'
  c.fillText(i?'WALK PLEASE':'OPEN DAILY',x+146,y+310,237)
 }
 const pos=[],uv=[]
 function panel(x,y,z,w,h,a,u,v,du,dv){
  for(const [i,j] of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]]){
   pos.push(x+(i-.5)*w*Math.cos(a),y+(.5-j)*h,z-(i-.5)*w*Math.sin(a))
   uv.push((u+i*du)/2048,1-(v+j*dv)/1024)
  }
 }
 const half=width/2,center=Math.min(3.02,width*.22),depth=2.5,wing=half-center
 const passage=1.366,pier=center-passage,wallTop=3.05,tower=4.08
 const wall=(x,y,z,w,h,ang)=>panel(x,y,z,w,h,ang,3,292,Math.min(1248,w*177),h*162)
 // The piers and header are separate solids. No hidden wall closes the lane.
 for(const s of [-1,1]){
  const mid=s*(center+wing/2),upright=s*(passage+pier/2)
  box(mid,wallTop/2,-1.25,wing,wallTop,2.26,'#944b39',.014)
  box(upright,tower/2,-1.25,pier,tower,depth,'#904b3e',.014)
  wall(s*(half+.02),wallTop/2,-1.25,2.26,wallTop,s*pi/2)
  box(s*(passage+.105),1.185,-1.25,.18,2.37,2.55,stone,.012)
  box(s*(passage-.02),1.07,-1.25,.066,1.88,2.36,'#71b6b1',0)
  for(const y of [.23,.77,1.31,1.85])box(s*(passage-.049),y,-1.25,.018,.015,2.35,'#397277',0)
  for(const u of [-.46,-.98,-1.5,-2.02])box(s*(passage-.049),1.07,u,.018,1.88,.015,'#397277',0)
  wall(s*(center+.019),3.59,-1.25,2.48,.956,s*pi/2)
  box(mid,3.01,-1.25,wing+.05,.1,2.34,shade,.014)
  box(mid,3.11,-1.25,wing+.12,.13,2.44,stone,.012)
  box(mid,3.201,-1.25,wing+.14,.06,2.47,milk,.009)
  box(mid,3.245,-1.25,wing-.48,.04,1.95,'#e3d8bd',0)
  for(const f of [-1,1]){
   const a=f===1?0:pi,z=-1.25+f*1.25
   wall(mid,wallTop/2,z-f*.099,wing,wallTop,a)
   wall(upright,tower/2,z+f*.021,pier,tower,a)
   box(mid,.206,z-f*.081,wing,.412,.114,'#906453',.013)
   box(mid,.43,z-f*.073,wing,.084,.17,stone,.009)
   box(upright,.213,z+f*.028,pier,.426,.088,'#966d56',.013)
   box(upright,.42,z+f*.056,pier,.073,.107,stone,.011)
   box(s*(passage+.09),1.19,z+f*.049,.229,2.38,.128,stone,.014)
   box(s*(passage+.124),.216,z+f*.054,.315,.432,.145,shade,.014)
   box(s*(passage+.139),2.302,z+f*.049,.343,.16,.156,milk,.014)
   const wp=Math.min(.78,pier-.49)
   const sx=upright+s*.08
   box(sx,1.44,z+f*.044,wp,.92,.061,steel,.014)
   panel(sx,1.44,z+f*.083,wp,.908,a,1745,297+(s*f>0?356:0),290,344)
   const windows=Math.max(1,Math.round(wing/2.68)),span=wing/windows
   for(let i=0;i<windows;i++){
    const x=s*(center+span*(i+.5)),w=Math.min(2.03,span-.35)
    panel(x,1.697,z-f*.082,w,2.18,a,1273,305,454,488)
    box(x,.645,z-f*.026,w+.1,.132,.159,stone,.013)
    box(x,.724,z-f*.015,w+.136,.048,.175,milk,.008)
   }
  }
 }
 box(0,(tower+2.93)/2,-1.25,2*passage,tower-2.93,depth,'#874635',.011)
 // Guide the print coordinates along one continuous vault. The two
 // courses of stone have a small return so the arch reads in profile.
 rect(1320,848,130,130,shade);rect(1470,848,130,130,stone);rect(1620,848,90,130,ink)
 function quad(a,b,d,e,u){
  for(const pt of [a,b,d,a,d,e]){
   pos.push(...pt)
   if(u)uv.push(u/2048,1-913/1024)
   else uv.push((300+177*pt[0])/2048,1-(292+(tower-pt[1])*162)/1024)
  }
 }
 for(const f of [-1,1]){
  const a=f===1?0:pi,z=-1.25+f*1.25
  function curve(i,w,h,depth){
   const t=i*pi/24
   return [w*Math.cos(t),2.36+h*Math.sin(t),z+f*depth]
  }
  for(let i=0;i<24;i++){
   // Traverse the arc in the direction of the visible surface.
   const j=f>0?i:i+1,k=f>0?i+1:i
   const edge=t=>curve(t,passage,.43,.021)
   const top=t=>[edge(t)[0],tower,z+f*.021]
   const ring=t=>curve(t,passage-.01,.42,.095)
   const outer=t=>curve(t,passage+.125,.565,.095)
   const back=t=>curve(t,passage-.01,.42,-1.25)
   const raised=t=>curve(t,passage+.125,.565,.021)
   quad(edge(j),top(j),top(k),edge(k))
   quad(ring(j),outer(j),outer(k),ring(k),1536)
   quad(outer(j),raised(j),raised(k),outer(k),1380)
   quad(ring(j),ring(k),back(k),back(j),1380)
  }
  box(0,2.855,z+f*.105,.211,.23,.084,milk,.008)
  box(0,3.435,z+f*.074,2*center-.29,.839,.118,steel,.016)
  panel(0,3.435,z+f*.145,2*center-.31,.813,a,2,2,2044,284)
 }
 box(0,4.065,-1.25,2*center+.068,.135,2.61,stone,.016)
 box(0,4.17,-1.25,2*center+.136,.09,2.71,milk,.01)
 box(0,4.24,-1.25,2*center-.64,.158,2.59,stone,.012)
 box(0,4.35,-1.25,2*center-.55,.084,2.63,milk,.01)
 finish()
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 hall.add(new T.Mesh(geom,new T.MeshBasicMaterial({map:new T.CanvasTexture(sheet)})))
 return hall
}
