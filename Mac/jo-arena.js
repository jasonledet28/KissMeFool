// Loaded with interiors.js. Local +Z is the lobby side, like the steel facade.
window.roomArt.morePlays=function(R,{tex,plane,group},court,scale,setback,pole){
 const T=THREE,ink='#222a36',pine='#335359',rust='#bc6748',gold='#fbc54d',paper='#fff0cd'
 const X=R.w/2,Z=R.d/2
 const floor=plane(20,15/1.4,court,[0,.008,0],0,-Math.PI/2)
 floor.material.transparent=false
 const solid=(width,height,color,pos,ry,rx=0)=>{
  const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({color}))
  m.position.set(...pos);m.rotation.set(rx,ry,0);group.add(m);return m
 }
 solid(R.w,R.d,'#b77c53',[0,0,0],0,-Math.PI/2)
 solid(R.w,R.d,ink,[0,R.h,0],0,Math.PI/2)
 const lettering=(g,txt,x,y,size,color,width)=>{
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
  g.font='900 '+size+'px "Arial Rounded MT Bold",Arial,sans-serif';g.fillText(txt,x,y,width)
 }
 const banner=tex(6.8,1.1,({g,W,H,box})=>{
  box(0,0,6.8,1.1,ink);box(.065,.06,6.735,1.04,rust);box(.12,.12,6.68,.98,ink)
  lettering(g,'MORE-PLAYS CENTER',W/2,H*.52,58,paper,W*.85)
 })
 const flag=tex(1.32,2,({g,box,ink:line,disc,W,H})=>{
  g.fillStyle=rust;g.beginPath()
  for(const [x,y] of [[0,0],[W,0],[W,H],[W/2,H*.81],[0,H]])g.lineTo(x,y)
  g.closePath();g.fill();g.strokeStyle=ink;g.lineWidth=6;g.stroke()
  line([[.07,.23],[.66,.56],[1.25,.23]],6)
  box(.04,1.73,1.28,1.83,gold)
  disc(.66,1.2,.39,gold);disc(.53,1.28,.027,ink);disc(.79,1.28,.027,ink)
  g.beginPath();g.arc(W/2,H*.4,23,.3,Math.PI-.3);g.lineWidth=6;g.stroke()
 })
 // Stand sections share one batch each. Hide the near bleachers when
 // the camera backs over them, leaving the court and far stand in view.
 const stands=[]
 for(const side of [-1,1]){
  solid(R.w,R.h,pine,[0,R.h/2,side*Z],side<0?0:Math.PI)
  solid(R.d,R.h,'#384959',[side*X,R.h/2,0],-side*Math.PI/2)
  plane(8.6,1.4,banner,[0,5.46,side*(Z-.05)],side<0?0:Math.PI)
  for(const x of [-10,-8,-6,6,8,10])plane(1.32,2,flag,[x,5.22,side*(Z-.08)],side<0?0:Math.PI)
  const hoop=streetModel3(T,'tubing',{tone:window.roomTone,postZ:-setback/scale})
  hoop.scale.multiplyScalar(scale);hoop.position.set(side*(pole-setback),.008,0)
  hoop.rotation.y=-side*Math.PI/2;group.add(hoop)
  R.blocks.push([side*pole-.42,-.43,side*pole+.42,.43])
  const rows=roomPart(group,'Tiered stands',0,0,0,(box,disk,add)=>{
   for(const sx of [-1,1])for(let row=0;row<5;row++){
    const y=row*.68,z=side*(6.92+row*.77),cx=sx*7
    box(cx,y/2+.115,z,10,y+.23,.81,ink)
    box(cx,y+.21,z,10,.08,.78,'#89928c')
    for(let seat=0;seat<14;seat++){
     if(seat===6||seat===7)continue
     const x=cx+(seat-6.5)*.685
     const paint=(seat+row*3)%7===0?'#dc8457':row===2?'#d1a455':'#b9573b'
     box(x,y+.39,z,.59,.18,.49,paint)
     box(x,y+.69,z+.21*side,.61,.56,.13,ink)
     box(x,y+.71,z+.185*side,.54,.48,.15,paint)
    }
    for(const s of [-1,1])box(cx,y+.22+s*.145,z-side*(s*.18),1.35,.09,.34,'#d7b888')
   }
   for(let i=-5;i<=5;i++)box(i*2.55,6.9,side*(Z-.17),2.14,.27,.18,paper)
   for(const sx of [-1,1]){
    box(sx*7,.45,side*6.4,10,.9,.24,ink)
    box(sx*7,.87,side*6.4,10,.065,.27,gold)
    box(sx*7,.46,side*6.4,9.86,.59,.26,pine)
   }
  })
  stands.push([side,rows])
  for(const sx of [-1,1])R.blocks.push([sx*7-5.2,side*8.8-2.8,sx*7+5.2,side*8.8+2.8])
 }
 R.cutaway=()=>{for(const [side,rows] of stands)rows.visible=(cam.position.z-R.group.position.z)*side<6.4}
 const scoreboard=tex(4.8,1.86,()=>{})
 let prior=''
 R.score=(count=0,left=45)=>{
  const seconds=Math.ceil(left),key=count+'/'+seconds
  if(key===prior)return
  prior=key
  const {width:w,height:h}=scoreboard.image,g=scoreboard.image.getContext('2d')
  for(const [i,c] of [[0,ink],[6,paper],[11,ink]]){g.fillStyle=c;g.fillRect(i,i,w-2*i,h-2*i)}
  lettering(g,'BROOKLYN',w/2,h*.20,39,paper,w*.8)
  for(const [x,label,value] of [[.29,'MADE',count+' / 5'],[.71,'TIME','0:'+String(seconds).padStart(2,'0')]]){
   lettering(g,label,w*x,h*.43,24,paper,w*.39)
   lettering(g,value,w*x,h*.715,70,gold,w*.39)
  }
  scoreboard.needsUpdate=true
 }
 R.score()
 for(const side of [-1,1]){
  const angle=-side*Math.PI/2
  plane(5.9,2.28,scoreboard,[side*(X-.04),5.1,0],angle)
  for(const z of [-7.9,-5.95,-4,4,5.95,7.9])plane(1.32,2,flag,[side*(X-.06),5.3,z],angle)
 }
 roomPart(group,'Roof trusses and baseline pads',0,0,0,box=>{
  for(let i=-4;i<=4;i++){
   box(i*3,7.72,0,.19,.5,R.d,ink)
   for(const side of [-1,1])box(i*3,7.45,side*4,.27,.14,4.6,paper)
  }
  for(const side of [-1,1]){
   for(let j=-10;j<=10;j++){
    box(side*(X-.12),1.12,j,.17,2.24,.995,ink)
    box(side*(X-.15),1.12,j,.18,2.12,.94,j%4===0?'#9b513b':rust)
   }
   box(side*(X-.09),3.01,0,.12,.31,R.d,gold)
   box(side*(X-.09),3.35,0,.12,.12,R.d,paper)
  }
 })
 const doors=tex(3.1,3.6,({g,box,ink:line,W,H})=>{
  box(0,0,3.1,3.6,ink);box(.15,2.79,2.95,3.45,rust)
  lettering(g,'EXIT',W/2,H*.14,51,paper,W*.72)
  for(const x of [.1,1.58]){
   box(x,0,x+1.4,2.69,pine);box(x+.12,1.05,x+1.28,2.55,'#9bbeb9')
   line([[x+.22,1.89],[x+.62,2.34]],4)
   box(x+.09,.91,x+1.31,1.05,paper)
  }
 })
 R.doorMesh=plane(3.1,3.6,doors,[0,1.8,Z-.11],Math.PI)
}
