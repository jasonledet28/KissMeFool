// The northwest corner of Carroll and Seventh. Keep the L of paving inside
// both cycle lanes and the cafe furniture off the street sidewalks.
function jaxLobsters(T){
 const place=new T.Group(),ink='#343936',cream='#fff4d9',steel='#546e72'
 place.name="Jax's Lobsters patio"
 const x=WEST_FENCE_X+6.76,z=PARK_ZN-2.36
 const floor=(u,v)=>H(x+u,z+v)+SWALK_LIFT
 const base=floor(0,0),kiosk=jaxKiosk(T)
 place.position.set(x,base,z)
 place.add(kiosk)
 const {rod,box,finish}=cornerPen(place,{ink},'meters')
 box(0,-.11,0,5.11,.24,2.975,'#675350',.012)
 const wall=(u,v,hx,hz)=>solids.push({x:x+u,z:z+v,hx,hz})
 wall(0,0,2.565,1.49)
 wall(-1.075,1.675,1.3,.2)
 // Follow the same gently rolling grade as the shoes and the adjacent path.
 const verts=[],colors=[]
 function face(col,...points){
  const paint=new T.Color(col)
  for(let i=2;i<points.length;i++)for(const pt of [points[0],points[i-1],points[i]]){
   verts.push(...pt);colors.push(paint.r,paint.g,paint.b)
  }
 }
 const grade=(a,b,h=.005)=>[a,floor(a,b)-base+h,b]
 function apron(left,right,back,front,n,m){
  groundLifts.push({x0:x+left,x1:x+right,z0:z+back,z1:z+front,lift:SWALK_LIFT})
  const dx=(right-left)/n,dz=(front-back)/m
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const a=left+dx*i,b=back+dz*j,d=a+dx,e=b+dz
   const tint=['#cfc1ae','#d1c5b3','#cbbcaa','#d3c7b5'][(i+j*7+i*j)%4]
   face(tint,grade(a,b),grade(d,b),grade(d,e),grade(a,e))
   face('#ada08f',grade(a,b,.008),grade(d,b,.008),grade(d,b+.014,.008),grade(a,b+.014,.008))
   face('#ada08f',grade(a,b,.008),grade(a+.014,b,.008),grade(a+.014,e,.008),grade(a,e,.008))
   for(let k=0;k<9;k++){
    const u=a+dx*((j*7+i*4+k*13)%37+.5)/37,v=b+dz*((i*3+k*k*7+j*2)%29+1)/30
    face(k%3?'#bcae9d':'#e3d7c4',grade(u-.019,v,.009),grade(u+.031,v,.009),grade(u,v+.022,.009))
   }
  }
 }
 apron(-3.11,8.15,-1.99,2.36,9,4)
 apron(-3.11,1.24,2.36,10.66,4,7)
 const pi=Math.PI
 function parasol(a,y,b){
  const point=(i,r,h)=>[a+Math.cos(i*pi/6)*r,y+h,b+Math.sin(i*pi/6)*r]
  rod([a,y+.52,b],[a,y+2.21,b],.023,steel,.006)
  rod([a,y+2.17,b],[a,y+2.26,b],.044,'#bd583e',.009,.033)
  for(let i=0;i<12;i++){
   const top=point(i,0,2.2),elbow=point(i,.7,2.055),rim=point(i,1.03,1.86)
   const next=point(i+1,1.03,1.86),middle=point(i+.5,.995,1.745)
   const hue=[cream,'#f7ebd2','#eddcc0','#fff9e7'][i%4]
   face(hue,top,elbow,point(i+1,.7,2.055))
   face(hue,elbow,rim,next,point(i+1,.7,2.055))
   face(cream,rim,point(i,1.03,1.79),middle,point(i+1,1.03,1.79),next)
   rod(rim,next,.011,ink,0,.011,4)
   rod(top,elbow,.008,'#968a78',0,.008,4)
   rod(elbow,rim,.008,'#968a78',0,.008,4)
   if(i%2===0)rod([a,y+1.65,b],elbow,.01,steel,0,.01,4)
  }
 }
 // Folded X-frames are drawn along each table's radial axes so every chair
 // faces its own table. Allow the feet to meet the slope independently.
 function chair(a,b,t,paint){
  const dx=Math.sin(t),dz=Math.cos(t),y=floor(a,b)-base
  const pt=(u,v,h)=>[a+u*dz+v*dx,y+h,b-u*dx+v*dz]
  for(const s of [-.164,.164]){
   for(const k of [-1,1]){
    const foot=pt(s,.156*k,0)
    foot[1]=floor(foot[0],foot[2])-base
    rod(foot,k===1?pt(s,-.14,.325):pt(s,.21,.635),.014,steel,.004,.014,5)
   }
  }
  for(const v of [-.116,0,.116])rod(pt(-.185,v,.325),pt(.185,v,.325),.054,paint,.006,.054,4)
  for(const h of [.504,.608]){
   const v=.15+h*.089
   face(paint,pt(-.193,v,h-.037),pt(.193,v,h-.037),pt(.193,v,h+.037),pt(-.193,v,h+.037))
   for(const edge of [h-.037,h+.037])rod(pt(-.193,v,edge),pt(.193,v,edge),.009,ink,0,.009,4)
  }
  solids.push({x:x+a,z:z+b,r:.227})
 }
 function table(a,b,angle,umbrella,paint){
  const y=floor(a,b)-base
  const line=(v,h,w,col,r=w)=>rod([a,y+v,b],[a,y+h,b],w,col,.008,r,14)
  line(.012,.055,.175,steel,.095)
  line(.05,.523,.032,steel)
  line(.484,.52,.325,steel)
  line(.52,.557,.345,paint)
  solids.push({x:x+a,z:z+b,r:.352})
  for(const s of [0,pi]){
   const t=angle+s
   chair(a+.607*Math.sin(t),b+.607*Math.cos(t),t,paint)
  }
  if(umbrella)parasol(a,y,b)
  for(let i=0;i<2;i++){
   const u=a+.119+i*.075
   rod([u,y+.56,b],[u,y+.683,b],.032,i?'#efbd42':'#d14e37',.005,.027)
   rod([u,y+.683,b],[u,y+.726,b],.026,cream,0,.006)
  }
  if(!umbrella){
   // A roll tucked into a paper boat, topped with chives.
   box(a-.077,y+.58,b+.068,.281,.036,.16,cream,.005)
   for(const v of [.026,.097])box(a-.076,y+.627,b+v,.241,.072,.056,'#e7a75e',.005)
   for(let i=0;i<5;i++){
    box(a-.17+.045*i,y+.658,b+.061,.047,.057,.053,i%2?'#eb5e40':'#fe976a',.004)
    box(a-.18+.045*i,y+.69,b+.057,.022,.01,.019,'#547250',0)
   }
  }
  // Shadows follow the grade so the downhill edge stays grounded.
  for(let i=0;i<16;i++){
   const edge=j=>grade(a+.49*Math.cos(pi*j/8),b+.45*Math.sin(pi*j/8),.012)
   face('#b1a28d',grade(a,b,.012),edge(i),edge(i+1))
  }
 }
 table(-2.105,4.56,.18,false,'#92cbe1')
 table(.34,4.65,-.15,false,'#80b5cb')
 table(-2.1,8.35,-.13,true,'#71a5ba')
 table(.33,8.02,.08,false,'#96c9d7')
 table(4.17,.46,1.44,true,'#90c9d6')
 table(6.91,-.45,1.7,false,'#90bcd8')
 finish()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 place.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 return place
}

// A walk-up counter. Coordinates are in metres, with the pickup ledge facing +Z.
function jaxKiosk(T){
 const kiosk=new T.Group()
 kiosk.name="Jax's Lobsters"
 const ink='#302b29',iron='#28343a',teal='#174449',milk='#fff1d1',sun='#ffbd52',red='#f05139'
 const {box,rod,finish}=cornerPen(kiosk,{ink},'meters')
 const sides=[-1,1],pi=Math.PI
 // One atlas for the masonry, the enamel signs, and the chalk menu.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const g=canvas.getContext('2d')
 g.lineCap=g.lineJoin='round'
 function block(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function ring(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 function draw(pts,color,w){
  g.beginPath()
  for(const v of pts)if(v.length===2)g.lineTo(...v);else g.bezierCurveTo(...v)
  if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke()}
  else{g.fillStyle=color;g.fill()}
 }
 // The same smiling lobster as both a small emblem and a big painted wall badge.
 function lobster(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s)
  ring(0,0,69,ink);ring(0,0,65,milk);ring(0,0,60,'#9ccebf')
  for(const side of sides){
   g.save();g.scale(side,1)
   draw([[4,-13],[15,-31,8,-58,33,-48]],ink,3)
   draw([[12,8],[35,20,48,6,41,-7]],ink,11)
   draw([[12,8],[35,20,48,6,41,-7]],red,6)
   const claw=[[34,0],[17,-9,22,-34,31,-37],[36,-23],[45,-36],[62,-21,54,3,34,0]]
   draw(claw,red);draw(claw,ink,3)
   draw([[47,-27],[52,-23,51,-16,50,-13]],milk,3)
   for(let j=0;j<3;j++)draw([[12,11+6*j],[26-j*2,18+7*j],[27-j*2,23+7*j]],ink,3)
   ring(7,46,10,ink);ring(7,46,7,red)
   g.restore()
  }
  const shell=[[-11,39],[-13,29,-34,-19,0,-20],[31,-20,15,27,10,39],[-11,39]]
  draw(shell,red);draw(shell,ink,3)
  for(let j=0;j<3;j++)draw([[-16+2*j,14+8*j],[-7,19+8*j,7,18+8*j,16-2*j,14+8*j]],ink,3)
  for(const dx of [-8,8])ring(dx,-5,3.5,ink)
  draw([[-5,4],[-3,10,4,9,6,4]],ink,2.5)
  g.restore()
 }
 // Individually drawn block letters, with a second pass for the offset shadow.
 const letters={
  J:[[4,1],[27,1],[27,32],[27,53,-1,53,0,32]],
  A:[[0,48],[13,1],[17,1],[30,48],[25,33],[5,33]],
  X:[[0,1],[30,47],[15,24],[30,1],[0,48]],
  "'":[[5,0],[2,11]],
  S:[[28,7],[23,-3,1,-1,2,12],[3,26,30,19,29,36],[26,52,4,48,1,40]],
  L:[[1,0],[1,48],[28,47]],
  O:[[15,0],[-4,0,-5,48,15,48],[36,48,35,-1,15,0]],
  B:[[0,48],[1,1],[38,-3,34,23,2,22],[39,18,42,50,0,48]],
  T:[[0,1],[30,1],[15,1],[15,48]],
  E:[[28,1],[1,1],[1,24],[24,24],[1,24],[0,48],[30,47]],
  R:[[0,48],[1,1],[36,-4,39,27,3,26],[12,26],[31,48]]
 }
 function word(str,x,y,size,col){
  for(let i=0;i<str.length;i++){
   const ch=str[i]
   g.save();g.translate(x,y+[1,-2,1,0][i%4]);g.scale(size,size);g.rotate([.026,-.028,.01][i%3])
   g.save();g.translate(1.4,3);draw(letters[ch],ink,10);g.restore()
   draw(letters[ch],col,8.4);g.restore()
   x+=size*(ch==="'"?19:45)
  }
 }
 block(0,0,1024,160,teal);block(9,10,1006,140,milk);block(13,14,998,132,teal)
 lobster(84,79,1)
 word("JAX'S",177,36,1.78,'#ff7352');word('LOBSTERS',555,49,1.225,milk)
 for(const x of [27,997])for(const y of [27,133])ring(x,y,4,sun)
 block(0,160,1024,376,iron)
 g.textAlign='center';g.fillStyle=sun;g.font='bold 41px Georgia, serif'
 g.fillText('DAILY CATCH',318,225)
 for(const s of sides)draw([[318+s*170,211],[318+s*274,211]],milk,4)
 for(const [i,label] of ['LOBSTER ROLL','CLAM CHOWDER','SALT FRIES','LEMONADE'].entries()){
  const y=294+i*61
  g.font='bold 35px sans-serif';g.fillStyle=milk;g.textAlign='left'
  g.fillText(label,40,y)
  g.textAlign='right';g.fillStyle='#aedeca';g.fillText(['12','6','4','3'][i],596,y)
  for(let j=0;j<10;j++)ring(365+j*18,y-6,2.7,milk)
 }
 draw([[37,251],[597,248]],milk,3)
 draw([[40,508],[593,509]],milk,3)
 g.clearRect(642,163,382,370)
 lobster(832,348,2.54)
 block(0,536,1024,488,'#c58065')
 const clay=['#a14d3b','#ae5a43','#b96148','#aa5342','#974836','#a9523b']
 for(let i=0;i<24;i++)for(let j=0;j<17;j++){
  const x=j*64-32*(i%2),y=536+i*20
  block(x,y,62,18,clay[(i*i+13*j*j+i*j*17+7*j)%6])
  if((i*13+j*5)%9===1)block(x+6,y+11,22,2,'#c87354')
  if((i*17+j*3)%13===0)block(x+39,y+4,11,2,'#813f32')
 }

 const vertices=[],uv=[]
 function panel(x,y,z,w,h,angle,u,v,du,dv){
  for(const [a,b] of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]]){
   vertices.push(x+w*(a-.5)*Math.cos(angle),y+h*(.5-b),z-w*(a-.5)*Math.sin(angle))
   uv.push((u+a*du)/1024,1-(v+b*dv)/1024)
  }
 }
 function wall(x,y,z,w,h,a=0){
  panel(x,y,z,w,h,a,4,540,Math.round(196*w),Math.round(146*h))
 }
 const base='#774739',trim='#c9ae8b'
 box(0,1.59,-.345,5.08,3.18,2.24,base,.018)
 box(0,.435,1.12,5.08,.87,.69,base,0)
 box(-2.39,1.56,1.12,.30,1.38,.69,base,0)
 box(1.315,1.56,1.12,2.45,1.38,.69,base,0)
 box(0,2.715,1.12,5.08,.93,.69,base,0)
 // An opening cut into the brickwork one full counter depth behind the frame.
 wall(0,1.59,-1.477,5.1,3.18,pi)
 for(const s of sides){
  wall(s*2.554,1.59,0,2.95,3.18,s*pi/2)
  panel(s*2.567,1.75,0,1.96,1.96,s*pi/2,649,165,366,366)
 }
 wall(0,.435,1.477,5.1,.87)
 wall(-2.39,1.56,1.477,.32,1.38)
 wall(1.315,1.56,1.477,2.47,1.38)
 wall(0,2.715,1.477,5.1,.93)
 box(0,.085,0,5.13,.17,2.985,'#675350',.012)
 box(0,3.13,0,5.15,.09,2.99,'#824634',.015)
 box(0,3.23,0,5.2,.14,3.05,trim,.018)
 box(0,3.315,0,5.21,.04,3.06,milk,.008)
 // Banded stack, dark brick heel and overhanging coping stones.
 const sx=1.76,sz=-.78
 box(sx,4.59,sz,.58,2.72,.58,base,.012)
 for(let i=0;i<4;i++){
  const a=i*pi*.5
  wall(sx+.298*Math.sin(a),4.61,sz+.298*Math.cos(a),.592,2.62,a)
 }
 box(sx,3.43,sz,.75,.19,.75,'#713929',.016)
 box(sx,4.93,sz,.618,.255,.618,milk,.008)
 box(sx,5.88,sz,.669,.135,.669,base,.016)
 box(sx,5.978,sz,.7,.066,.7,trim,.011)
 box(sx,6.014,sz,.43,.01,.43,ink,0)
 // Double-sided name board also greets walkers arriving from the rear.
 for(const side of sides){
  box(0,2.79,side*1.54,4.72,.78,.14,iron,.018)
  panel(0,2.79,side*1.616,4.68,.733,side===1?0:pi,2,2,1020,156)
 }
 box(1.308,1.62,1.528,2.06,1.24,.105,'#59443b',.022)
 panel(1.308,1.62,1.59,2,1.174,0,2,164,635,365)

 // Dark blue steel awning. Thin braces leave the counter clear.
 const mid=-1.075
 box(mid,2.29,1.795,2.62,.075,.721,iron,.018,.23)
 box(mid,2.15,2.132,2.62,.16,.06,'#26323b',.012)
 box(mid,2.215,2.17,2.62,.016,.015,'#567272',0)
 for(const x of [-2.254,.104])rod([x,1.826,1.51],[x,2.145,2.08],.021,iron,.008)
 box(mid,1.57,.807,2.32,1.39,.04,'#48342c',0)
 box(mid,1.58,.839,2.27,1.29,.025,'#b17042',0)
 for(const x of [-2.22,-1.83,-.322,.071])box(x,1.56,1.565,.079,1.37,.156,iron,.012)
 box(mid,1.29,.866,2.28,.42,.025,'#855239',0)
 for(const y of [1.117,1.455]){
  for(let i=0;i<9;i++){
   const x=-2.07+i*.244
   box(x,y+.086,1.1,.112,.202,.099,[milk,'#8db1a1',red,sun][(i+(y>1.3?1:0))%4],.007)
   box(x,y+.1,1.16,.113,.05,.024,'#ffe4ae',0)
  }
  box(mid,y,1.012,2.29,.046,.343,'#5b3a2d',.012)
 }
 for(const x of [-1.56,-.59]){
  rod([x,2.24,1.328],[x,2.025,1.328],.012,ink)
  rod([x,1.84,1.328],[x,1.95,1.328],.092,'#fff1a8',.008,.085,10)
  rod([x,1.93,1.328],[x,2.035,1.328],.173,teal,.011,.046,12)
 }
 box(mid,.513,1.504,2.423,.744,.122,iron,.017)
 for(let i=0;i<13;i++)box(-2.17+i*.182,.505,1.574,.027,.712,.023,'#435451',0)
 box(mid,.872,1.637,2.56,.112,.443,'#9b704c',.018)
 box(mid,.937,1.642,2.572,.036,.458,trim,.011)
 for(const [x,color] of [[-.34,red],[-.18,sun]]){
  rod([x,.955,1.764],[x,1.109,1.764],.046,color,.008)
  rod([x,1.109,1.764],[x,1.18,1.764],.044,milk,.007,.01)
 }
 box(-1.938,1.023,1.712,.24,.136,.142,'#bfd5c8',.009)
 box(-1.938,1.115,1.712,.174,.051,.025,milk,.005)
 finish()
 const geo=new T.BufferGeometry(),map=new T.CanvasTexture(canvas)
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 kiosk.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.5})))
 return kiosk
}
