// The open pier pavilion. +Z faces the promenade. All four approaches are
// clear between the 26 cm feet at (±4.72, ±4.72) and the 3.6 m turntable.
function lacesCarousel(THREE){
 const T=THREE,pi=Math.PI,tau=2*pi,{sin,cos}=Math,sides=[-1,1]
 const ink='#372a24',cream='#fff1cd',bulb='#fff9d3',gold='#e5a53b',light='#ffda75',brass='#ab662e'
 const wine='#9a3933',red='#c75039',teal='#298780',deep='#205051',mint='#9fc8b5'
 const frame='#476265',steel='#748788',glass='#9dd7d6'
 const group=new T.Group(),wheel=new T.Group()
 group.name='Laces Carousel';wheel.name='Turntable'
 group.add(wheel)

 // Opaque details with a common pivot share a single vertex-color buffer.
 // The little wooden figures use oval sections, allowing a bent knee, a
 // dipping nose and a flowing tail without any per-frame geometry changes.
 function batch(parent){
  const p=[],c=[],index=[]
  let tx=0,tz=0,co=1,si=0
  function turn(theta=0,r=0){co=cos(theta);si=sin(theta);tx=r*si;tz=r*co}
  const colors=new Map()
  function vertex(x,y,z,color){
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const a=colors.get(color)
   c.push(a.r,a.g,a.b)
   return p.push(tx+x*co+z*si,y,tz+z*co-x*si)/3-1
  }
  function face(color,...v){
   const j=p.length/3
   for(const pt of v)vertex(...pt,color)
   for(let i=2;i<v.length;i++)index.push(j,j+i-1,j+i)
  }
  // Each row is x, y, z, broad radius, depth. Sweep up, or left to right.
  function form(color,rows,alongX=false,n=8){
   const base=p.length/3
   rows.forEach(([x,y,z,r,d=r],i)=>{
    for(let k=0;k<n;k++){
     const a=k*tau/n,b=r*cos(a),f=d*sin(a)
     if(alongX)vertex(x,y+b,z+f,color)
     else vertex(x+f,y,z+b,color)
     if(i){
      const u=base+i*n+k,v=base+i*n+(k+1)%n
      index.push(u-n,v-n,v,v,u,u-n)
     }
    }
   })
   const last=base+(rows.length-1)*n
   for(let i=2;i<n;i++)index.push(base,base+i,base+i-1,last,last+i-1,last+i)
  }
  function bead(x,y,z,r,color,h=r,d=r){
   form(color,[[x,y-h,z,r*.32,d*.32],[x,y,z,r,d],[x,y+h,z,r*.32,d*.32]],false,6)
  }
  function band(bottom,top,r,color,R=r,n=48){form(color,[[0,bottom,0,r],[0,top,0,R]],false,n)}
  function done(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
   geo.setIndex(index)
   parent.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
  }
  return {turn,face,form,bead,band,done}
 }
 // Painted signboards and carved frieze. Only the center pair of scallops
 // is drawn, then carried right around the drum. No billboarding.
 function painted(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.lineCap=ctx.lineJoin='round'
  function oval(x,y,rx,ry,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill()
  }
  function star(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath()
   for(let i=0;i<8;i++){
    const a=i*pi/4,d=(i%2?.35:1)*r
    ctx.lineTo(x+d*sin(a),y+d*cos(a))
   }
   ctx.fill()
  }
  function path(points,color,width){
   ctx.beginPath()
   for(const [x,y,...rest] of points){
    if(rest.length)ctx.bezierCurveTo(x,y,...rest)
    else ctx.lineTo(x,y)
   }
   if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
   else{ctx.fillStyle=color;ctx.fill()}
  }
  draw(ctx,oval,star,path)
  const map=new T.CanvasTexture(canvas)
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.5})
 }
 const frieze=painted(1536,384,(g,oval,star,path)=>{
  for(let j=0;j<2;j++){
   const field=j?deep:wine,accent=j?teal:red
   g.save();g.translate(j*768+384,0)
   // Carved edge, gilt bead rail and painted scrolls.
   for(const [dy,c] of [[0,ink],[-7,gold],[-20,light],[-30,field]]){
    g.save();g.translate(0,dy)
    path([[-384,0],[384,0],[384,274],[316,262,300,347,179,329],[84,321,120,380,0,380],[-117,380,-92,316,-180,330],[-298,343,-323,260,-384,272]],c)
    g.restore()
   }
   path([[-380,20],[380,20]],gold,22)
   oval(0,174,146,153,brass);oval(0,174,133,143,light);oval(0,174,120,127,gold)
   oval(0,174,104,111,field);oval(0,174,88,94,cream)
   if(j){
    // A familiar smile from the player's ankle patch.
    oval(0,174,75,78,gold)
    for(const s of sides)oval(s*23,157,9,19,ink)
    path([[-40,188],[-28,225,28,223,40,186]],ink,8)
   }else{
    // Local skyline over the river, with two bridge towers.
    oval(0,174,76,80,mint);oval(25,144,32,32,light)
    path([[-70,195],[71,195],[41,269,-40,268,-70,195]],teal)
    for(const s of sides)path([[s*34,116],[s*34,193]],brass,13)
    path([[-73,174],[-57,165,-45,146,-35,120],[-16,173,16,169,35,120],[45,139,57,161,73,174]],deep,6)
    path([[-73,180],[73,180]],deep,10)
    path([[-45,215],[13,215]],cream,5);path([[2,231],[39,231]],cream,4)
   }
   for(const s of sides){
    g.save();g.scale(s,1)
    path([[125,266],[219,303,207,116,308,121],[358,122,353,191,313,177]],brass,34)
    path([[125,255],[216,298,208,108,307,116],[353,118,346,183,311,171]],light,22)
    path([[142,146],[181,157,231,64,286,91],[205,93,204,209,142,194]],gold)
    oval(187,94,23,23,accent);star(186,98,34,bulb);star(279,234,32,light)
    path([[384,0],[341,73],[384,258]],gold)
    for(let n=1;n<=4;n++){
     const x=79*n,y=[0,313,284,282,246][n]
     oval(x,y,20,20,brass);oval(x,y-2,14,15,bulb)
    }
    g.restore()
   }
   oval(0,324,18,18,brass);oval(0,321,14,14,bulb)
   g.restore()
  }
 })
 frieze.map.wrapS=T.RepeatWrapping;frieze.map.repeat.x=6
 const lip=new T.Mesh(new T.CylinderGeometry(3.57,3.52,.93,72,1,true),frieze)
 lip.position.y=3.61;wheel.add(lip)

 // Hand-lettered marquee. Stroke the irregular letter paths twice for
 // a narrow painted drop shadow that holds up from across the pier.
 const marquee=painted(1536,256,(g,oval,star,path)=>{
  for(const [w,c] of [[0,ink],[7,gold],[15,light],[20,wine],[28,deep]]){
   g.fillStyle=c
   g.fillRect(112,8+w,1312,240-2*w)
   for(const x of [112,1424])oval(x,128,110-w,120-w,c)
  }
  for(const x of [101,1435]){
   oval(x,128,55,59,teal);star(x,128,48,gold);star(x,128,26,bulb)
  }
  const letters={
   L:[[0,0],[2,96],[54,95]],
   A:[[0,96],[30,0],[63,95],null,[13,65],[52,64]],
   C:[[60,11],[22,-16,0,10,0,47],[0,89,26,110,61,85]],
   E:[[56,1],[1,0],[0,95],[58,95],null,[0,48],[45,47]],
   S:[[55,9],[18,-14,-11,18,9,36],[22,48,64,49,59,73],[56,96,25,105,0,86]],
   R:[[1,96],[0,3],[77,-17,80,59,6,53],null,[26,55],[60,95]],
   O:[[32,0],[-8,-2,-10,99,32,97],[73,96,72,0,32,0]],
   U:[[0,0],[-1,58],[-2,110,60,108,59,61],[60,0]]
  }
  let x=204
  for(const l of 'LACES CAROUSEL'){
   if(l===' '){x+=38;continue}
   g.save();g.translate(x,68+2*cos(x));g.scale(1.064,1.22)
   for(const [dy,width,c] of [[6,22,brass],[0,19,cream]]){
    g.save();g.translate(0,dy)
    const pts=letters[l],split=pts.indexOf(null)
    if(split<0)path(pts,c,width)
    else{path(pts.slice(0,split),c,width);path(pts.slice(split+1),c,width)}
    g.restore()
   }
   g.restore();x+=87
  }
 })
 marquee.side=T.FrontSide
 const sign=new T.Mesh(new T.PlaneGeometry(6.24,1.04),marquee)
 sign.position.set(0,5.06,5.046);group.add(sign)

 // Slim steel pavilion with an actual round opening in the roof. Keep the
 // tinted glass overhead so a player can enter from every side of the pier.
 {
  const {box,rod,finish}=cornerPen(group,{ink})
  const roof=batch(group),pane=new T.Group(),windows=batch(pane)
  // A plain enamel back, so the sign does not read backwards from the boat.
  roof.face(deep,[-2.654,4.58,5.024],[2.654,4.58,5.024],[2.654,5.54,5.024],[-2.654,5.54,5.024])
  for(const side of sides)for(let i=0;i<12;i++){
   const edgeAt=a=>[side*(2.654+.428*sin(a)),5.06+.48*cos(a),5.024]
   roof.face(deep,[side*2.654,5.06,5.024],edgeAt(i*pi/12),edgeAt((i+1)*pi/12))
  }
  const rim=(i,r,y)=>[r*sin(i*tau/48),y,r*cos(i*tau/48)]
  function edge(i,y){
   const a=i*tau/48
   return rim(i,4.985/Math.max(Math.abs(sin(a)),Math.abs(cos(a))),y)
  }
  for(let i=0;i<48;i++){
   for(const [y,c] of [[5.12,'#f3e9cc'],[5.27,'#e1e2d8']])
    roof.face(c,rim(i,2.48,y),rim(i+1,2.48,y),edge(i+1,y),edge(i,y))
   for(const [bottom,top,r,c] of [[5.11,5.32,2.48,frame],[5.32,5.37,2.475,steel]]){
    roof.face(c,rim(i,r,bottom),rim(i+1,r,bottom),rim(i+1,r,top),rim(i,r,top))
   }
   windows.face(glass,[0,5.32,0],rim(i,2.48,5.32),rim(i+1,2.48,5.32))
   if(i%6===0)rod([0,5.29,0],rim(i,2.5,5.29),.027,frame)
  }
  for(const s of sides){
   for(const t of sides){
    const x=s*4.72,z=t*4.72
    box(x,2.56,z,.15,5.12,.15,frame,.013)
    box(x,.1,z,.26,.2,.26,steel,.01)
    box(x,5,z,.24,.21,.24,frame,.01)
    box(x,2.67,z+.078,.045,4.76,.01,'#b7c5bf',0)
   }
   for(const [y,h,c,span] of [[5.17,.19,frame,4.96],[5.267,.047,steel,4.97],[3.89,.047,steel,4.72]]){
    box(0,y,s*span,2*span+.065,h,.063,c,.006)
    box(s*span,y,0,.064,h,2*span,c,.006)
   }
   for(const x of [-3.15,-1.575,0,1.575,3.15]){
    box(x,4.51,s*4.72,.04,1.22,.036,steel,0)
    box(s*4.72,4.51,x,.036,1.22,.04,steel,0)
   }
   // Brass supports meet both ends of the sign.
   box(s*2.68,5,4.969,.078,.62,.1,brass,.008)
  }
  for(let j=0;j<4;j++){
   windows.turn(j*pi/2);roof.turn(j*pi/2)
   windows.face(glass,[-4.72,3.89,4.72],[4.72,3.89,4.72],[4.72,5.12,4.72],[-4.72,5.12,4.72])
   for(const x of [-4.32,3.44]){
    for(const [d,w,h] of [[0,.066,.53],[.155,.036,.35]]){
     const X=x+d
     roof.face('#faf3db',[X,4.26,4.735],[X+w,4.26,4.735],[X+w+.35*h,4.26+h,4.735],[X+.35*h,4.26+h,4.735])
    }
   }
  }
  finish();roof.done();windows.done()
  Object.assign(pane.children[0].material,{transparent:true,opacity:.13,depthWrite:false})
  group.add(pane)
 }
 // The fixed foot of the platform and its moving turned-wood trim.
 {
  const base=batch(group)
  base.band(0,.097,3.6,ink)
  base.band(.096,.16,3.55,brass,3.49)
  base.done()
  const {face,form,turn,bead,band,done}=batch(wheel)
  band(.156,.31,3.46,deep);band(.31,.365,3.52,gold);band(.365,.39,3.46,light)
  band(.39,.416,3.395,'#c89057')
  const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)]
  for(let i=0;i<48;i++){
   const a=i*tau/48
   turn()
   face('#94633e',radial(a,1,.418),radial(a+.003,1,.418),radial(a+.003,3.37,.418),radial(a,3.37,.418))
   turn(a,3.46);bead(0,.238,.012,.047,bulb)
  }
  turn()
  // The organ case and inset mirrors.
  band(.42,.605,1.155,wine);band(.605,.725,1.115,gold,1.05)
  band(.725,3.25,1.022,deep,1.022,12)
  band(3.21,3.37,1.06,gold,1.17);band(3.37,3.64,1.17,wine,1.36)
  for(let i=0;i<12;i++){
   turn((i+.5)*tau/12,1)
   for(const [r,d,c] of [[.22,0,gold],[.185,.021,red],[.166,.043,mint]]){
    form(c,[[0,1.05,d,r*.23,.04],[0,1.265,d,r,.04],[0,2.68,d,r,.04],[0,2.905,d,r*.26,.04]],false,6)
   }
   face(cream,[-.11,1.64,.09],[-.066,1.62,.09],[.117,2.044,.09],[.072,2.05,.09])
   turn(i*tau/12,1.025)
   band(.705,3.2,.049,brass,.049,6)
   for(const y of [.82,3.105])bead(0,y,0,.098,light)
  }
  turn()
  // Striped tent with alternating fabric gussets and a gold finial.
  for(let i=0;i<24;i++){
   const a=i*pi/12,b=(i+1)*pi/12
   face(i%2?red:cream,radial(a,.18,4.83),radial(b,.18,4.83),radial(b,3.545,4.074),radial(a,3.545,4.074))
   face(i%2?'#b6653c':'#e1b569',radial(a,1.32,3.57),radial(b,1.32,3.57),radial(b,3.51,3.73),radial(a,3.51,3.73))
  }
  band(4.01,4.097,3.59,gold,3.59,72)
  band(4.098,4.125,3.54,light,3.54,72)
  band(4.79,4.91,.274,brass,.175,12)
  bead(0,4.985,0,.153,gold)
  for(let i=0;i<8;i++){
   turn(i*pi/4,2.58)
   band(.414,3.72,.038,brass,.038,8)
   band(.43,.534,.103,brass,.081,8)
   band(3.43,3.724,.082,gold,.13,8)
   face(light,[-.023,.51,.032],[-.008,.51,.039],[-.008,3.51,.039],[-.023,3.51,.032])
  }
  done()
 }
 // Two cams lift alternate mounts. The poles ride the wheel and the
 // horses slide along them. Four carvings per mesh keep the turn cheap.
 const cams=[]
 for(let phase=0;phase<2;phase++){
  const mounts=new T.Group()
  mounts.name='Gallopers '+(phase+1);wheel.add(mounts);cams.push(mounts)
  const {face,turn,bead,form,done}=batch(mounts)
  for(let j=0;j<4;j++){
   turn((2*j+phase)*pi/4,2.58)
   const mane=['#7a4332','#393735','#904a31','#465356'][(phase+j)%4]
   const cloth=[red,teal,'#b5434b',deep][(phase+j)%4]
   const coat=['#fff3d5','#f7d799','#fff6e2','#ffe9bf'][j]
   const shade='#cfab78',hide='#743c27'
   // Flowing tail, barrel, arched mane and neck.
   form(mane,[[-.93,-.224,0,.016],[-.85,-.248,0,.063],[-.754,-.18,0,.108],[-.679,.058,0,.128],[-.56,.103,0,.097],[-.438,.055,0,.063]],true)
   form(coat,[[-.57,.027,0,.089],[-.48,.019,0,.193],[-.325,-.014,0,.24],[-.066,-.021,0,.218],[.21,.018,0,.24],[.366,.041,0,.158],[.404,.076,0,.07]],true,10)
   form(mane,[[.19,.128,0,.115],[.235,.303,0,.143],[.215,.461,0,.154],[.325,.63,0,.176],[.462,.694,0,.128],[.549,.704,0,.05]])
   form(coat,[[.277,-.032,0,.116],[.305,.179,0,.187],[.349,.371,0,.151],[.417,.539,0,.129],[.461,.625,0,.107]])
   // Head, muzzle and two pointed ears.
   form(coat,[[.346,.566,0,.072],[.44,.576,0,.146],[.568,.561,0,.142],[.69,.464,0,.108],[.766,.402,0,.102],[.822,.399,0,.062]],true,10)
   form(shade,[[.699,.435,0,.097],[.759,.418,0,.107],[.823,.405,0,.065],[.84,.411,0,.038]],true)
   form(hide,[[.639,.495,0,.121],[.675,.47,0,.117]],true)
   for(const s of sides){
    form(coat,[[.472,.64,s*.072,.048],[.467,.706,s*.091,.057],[.435,.815,s*.133,.008]],false,6)
    bead(.552,.588,s*.137,.029,ink,.037,.014)
    bead(.783,.442,s*.095,.019,ink,.014,.015)
    // A horsehair crest, bridle and a simple hanging rein.
    face(hide,[.441,.702,s*.126],[.475,.71,s*.127],[.466,.474,s*.154],[.433,.473,s*.149])
    face(hide,[.445,.489,s*.151],[.695,.413,s*.127],[.701,.389,s*.118],[.445,.458,s*.151])
    bead(.47,.493,s*.158,.037,light)
    face(hide,[.458,.467,.162*s],[.207,.266,.201*s],[.178,.265,.201*s],[.454,.494,.162*s])
    // The front knee folds back, the trailing legs reach in opposition.
    const far=s<0,z=.114*s
    const front=far?[[.237,-.075,z,.102],[.309,-.32,z,.068],[.403,-.64,z,.046],[.425,-.714,z,.052]]
     :[[.241,-.066,z,.115],[.528,-.134,z,.082],[.578,-.198,z,.071],[.445,-.407,z,.045],[.444,-.47,z,.055]]
    const rear=far?[[-.366,-.048,z,.124],[-.316,-.285,z,.079],[-.506,-.472,z,.065],[-.49,-.716,z,.045],[-.472,-.761,z,.053]]
     :[[-.399,-.031,z,.122],[-.488,-.22,z,.092],[-.711,-.362,z,.058],[-.799,-.599,z,.051]]
    for(const leg of [front,rear]){
     form(far?shade:coat,leg,false,6)
     const [x,y]=leg[leg.length-1]
     form(ink,[[x,y+.036,z,.052],[x+.015,y-.039,z,.068],[x+.021,y-.064,z,.073]],false,6)
     form(gold,[[x,y+.031,z,.055],[x,y+.064,z,.053]],false,6)
    }
    // Saddlecloth, gilt piping and four-pointed rosette.
    const Z=s*.238
    for(const [offset,y,c] of [[0,0,gold],[.009,.04,cloth]]){
     const u=Z+offset*s
     face(c,[-.306,.151,u],[-.25,-.105+y,u+.008*s],[-.081,-.212+y,u],[.121,-.093+y,u],[.141,.151,u])
    }
    face(light,[-.084,.086,.263*s],[-.018,-.013,.263*s],[-.084,-.122,.263*s],[-.149,-.01,.263*s])
    bead(.241,.584,.104*s,.043,cloth)
   }
   form(hide,[[-.306,.223,0,.083,.244],[-.18,.199,0,.064,.253],[.043,.193,0,.05,.259],[.133,.24,0,.073,.24]],true)
   form(cloth,[[.503,.69,0,.034],[.55,.786,0,.073],[.561,.858,0,.051],[.511,.915,0,.011]],false,6)
   bead(.491,.703,0,.063,light)
  }
  done()
 }
 let theta=0
 function step(dt){
  theta=(theta+dt*.235)%tau
  wheel.rotation.y=theta
  const lift=.203*sin(theta*8)
  cams[0].position.y=1.568+lift
  cams[1].position.y=1.568-lift
 }
 step(0)
 return {group,step}
}
