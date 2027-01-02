// Shared low slip-on. Fit, turnout and gait belong to the wearer.
// Return local references so neither shoe depends on mesh order.
function makeCastSlipOn(root,side,style={}){
 const paint=(c,fallback)=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?parseInt(c.slice(1),16):fallback
 const color=paint(style?.color,ink),trim=paint(style?.trim,paper)
 const toe=Number.isFinite(style?.toe)?clamp(style.toe,.9,1.1):1
 const shoe=group(root)
 const rows=[[0,15,0,31],[1,16,0,32],[4,16,0,32],[8,16,0,31],[12,15,-1,29],[15,14,-4,24],[19,13,-9,18],[24,13,-14,14],[26,12,-14,13]]
 const points=[],indices=[],n=40
 function rim(row,a,extra=0){
  const [y,w,m,d]=row
  // Widen the forefoot and its piping together, leaving the heel fixed.
  const z=(d+extra)*cos(a)+m
  return V((w+extra)*sin(a)*(1+(toe-1)*ease(z/20)),y,z)
 }
 rows.forEach((row,j)=>{
  for(let i=0;i<n;i++){
   points.push(...rim(row,TAU*i/n).toArray())
   const a=j*n+i,b=j*n+(i+1)%n
   if(j)indices.push(a-n,b-n,a,b-n,b,a)
  }
 })
 for(let i=1;i<n-1;i++){
  const k=n*(rows.length-1)
  indices.push(0,i,i+1,k,k+i,k+i+1)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setIndex(indices)
 const sole=add(shoe,new T.Mesh(geom,mat(color)))
 shoe.name='Slip-on'
 sole.name='Sole'
 path(shoe,trim,.84,Array.from({length:25},(_,i)=>rim([5.6,16,0,31.6],(i-12)*.143,.15)),24)
 for(const s of [-1,1]){
  path(shoe,trim,.95,[rim(rows[5],s*1.03,.3),rim(rows[6],s*.96,.3),rim(rows[7],s*.87,.3)])
 }
 shoe.traverse(o=>{if(o.isMesh)paintMesh(o,side<0?187:188)})
 return {shoe,sole,ankle:V(0,20,-14),width:62,height:26}
}

// Saved Stand origins are in drawing units. Only the outer actor converts
// them to sidewalk coordinates. A shoe always rolls about the actual sole.
// Stock looks are opt-in. No player wardrobe or saved layer is written here.
// Keep a cuff on a leg only when the character has space above the shoe.
const townFootwear={
 r21:{smile:0xffcb3d},
 mail:{smile:0xf47c63,sock:{top:.14,cloth:0xfdf1d4,bands:[0x437684,0xf47c63]}},
 r27:{upper:0x478365,smile:0xf4de75},
 ace:{upper:0xd65a44,smile:0xfff9ea,sock:{top:.29,cloth:0xfff9ea,bands:[0x303547,0xd65a44]}},
 r20:{print:'daisy-chain',smile:0xffda69},
 skater:{print:'taxi-check',smile:0xfff9ea},
 spritz:{print:'street-art',smile:0x98dfc3},
 dance:{sock:{top:.24,print:'sportNotes'}},
 pizza:{sock:{top:.18,print:'slice'}},
 hoops:{print:'home-team',smile:0xffcb3d},
 kid:{smile:0x70b7ab},
 r25:{print:'rainy-commute',smile:0xfff5da},
 r26:{print:'ocean-swell',smile:0x94d8d7},
 r29:{print:'stargazer',smile:0xffd974},

 // The opening five keep their individual lasts, turns and gait.
 artist:{upper:0xde6144,other:0x55afa0,smile:0xffcf49},
 cop:{upper:0x527897,smile:0xffc545},
 ghost:{upper:0xc4d6c9,smile:0xffd260},
 mountain:{print:'evergreen',smile:0xffcd55},
 bloom:{upper:0xc2afd7,smile:0xffcb3d},
 gus:{upper:0x475659,smile:0xf48baa},

 // Court, gallery and work shoes. Keep the Rat King's gold patch.
 nico:{upper:0x415274,smile:0xff996a},
 pip:{smile:0x78bca1,sock:{top:.26,print:'court'}},
 curator:{print:'pinstripe',smile:0xf0836d},
 king:{upper:0x6c4c75,smile:0xffcb3d},
 surveyor:{slip:{trim:'#ffbd42'}},
 buyer:{slip:{color:'#874936',trim:'#ffdb88'}},

 // Boards and scooters. Dani keeps the mud from the approved Stand.
 r1:{smile:0xffce5d,mud:true},
 r4:{upper:0x77a559,smile:0xfff3ca},
 r6:{print:'disco-floor',smile:0xffd340},
 r8:{upper:0x446864,smile:0x97dfcf},
 r22:{print:'daybreak',smile:0xfff6de},
 r31:{print:'crosstown',smile:0xffcb3d},
 curly:{print:'park-pigeon',smile:0xfff7df},

 r0:{print:'sprint',smile:0xfff6de},
 r3:{upper:0xc85e47,smile:0xffd568},
 r7:{print:'checkerboard',smile:0x78d8ce},
 r2:{smile:0xe97254,sock:{top:.18,print:'sportKite'}},
 r9:{print:'confetti',smile:0xffda69},
 r15:{upper:0xf3a49a,smile:0xffedb8},
 r23:{print:'ivy-league',smile:0xffce46},
 r24:{upper:0x7998cb,smile:0xfff9ea},
 r28:{upper:0xeeb741,smile:0xfff9ea},
 r30:{print:'blueprint',smile:0xffba7e},
 r32:{upper:0xaf644c,smile:0xcfdd93},
 r11:{upper:0xe57557,smile:0xfff9ea},
 r19:{print:'honeycomb',smile:0xfff9ea},

 r10:{upper:0x49576c,smile:0xffc34a},
 r12:{smile:0x6cb4d4,sock:{top:.19,print:'sportBike'}},
 r13:{print:'satellite',smile:0xfff9ea},
 r14:{print:'vinyl',smile:0xffd54e},
 r16:{upper:0x434146,smile:0xfff9ea},
 r17:{upper:0xa96335,smile:0xffce56},
 r18:{upper:0x69b9aa,smile:0xffce49}
}

// Cache the shop artwork per renderer. Each fitted pair owns its texture,
// which Animation Review releases when switching characters.
const townPrints=new Map()
let townCatalog,townSocks
function townFabricMap(id,sock){
 if(typeof document==='undefined'||typeof Path2D==='undefined')return null
 const key=(sock?'sock/':'shoe/')+id
 if(!townPrints.has(key)){
  let canvas
  if(sock){
   townSocks??=castSockFabrics()
   if(!townSocks.designs[id])return null
   canvas=townSocks.wrap(id)
  }else{
   townCatalog??=makeShoePrintCatalog()
   const style=townCatalog.styles.find(s=>s.id===id)
   if(!style)return null
   canvas=document.createElement('canvas')
   canvas.width=canvas.height=512
   const g=canvas.getContext('2d')
   g.scale(2,2)
   g.fillStyle=style.colors[0];g.fillRect(0,0,256,256)
   const kit=townCatalog.printKit(g,style)
   style.paint(kit)
   if(id==='home-team'){
    // The shop's 1 ends at the patch. Jo's badge sits farther forward,
    // so finish the downstroke to match the 21 on the jersey.
    kit.pen('M94 68V112',kit.a,7)
   }
  }
  townPrints.set(key,canvas)
 }
 const map=new T.CanvasTexture(townPrints.get(key))
 if(sock)map.wrapS=T.RepeatWrapping
 return map
}

function dressHighTop(shoe,look,map,side,badge){
 const rgb=n=>new T.Vector3(n>>16,n>>8&255,n&255).multiplyScalar(1/255)
 const ground=map?parseInt(townCatalog.styles.find(s=>s.id===look.print).colors[0].slice(1),16):
  side>0&&look.other!=null?look.other:look.upper
 const upper=shoe.children[0],finish=globalThis.WEATHER?.shoeFinish
 upper.material=new T.ShaderMaterial({
  side:T.DoubleSide,defines:map?{SHOP_PRINT:1,TEAM_NUMBER:look.print==='home-team'?1:0,
   PINE_PANEL:look.print==='evergreen'?1:0}:look.mud?{MUD:1}:look.roundCap?{ROUND_CAP:1}:{},
  uniforms:{canvasColor:{value:rgb(ground??0xfff9ea)},smileColor:{value:rgb(look.smile)},
   badge:{value:badge},printMap:{value:map},
   uDirt:{value:0},uGum:{value:0},uCastCoat:{value:new T.Vector4(0,0,0,side)}},
  vertexShader:`
   attribute vec4 pigment;
   varying vec4 tint;
   varying vec3 pt;
   void main(){
    pt=position;tint=pigment;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   ${finish?.glsl||''}
   uniform vec4 uCastCoat;
   varying vec4 tint;
   varying vec3 pt;
   uniform vec3 canvasColor,smileColor;
   uniform vec2 badge;
   uniform sampler2D printMap;
   void main(){
    // Follow the rolled sole on the shared high-top. Preserve the ink ID in alpha.
    float roll=.0023*(pt.z-7.)*(pt.z-7.)+.28*pt.x*pt.x/(19.7*19.7);
    vec3 color=tint.rgb;
    if(pt.y>8.+roll){
     #ifdef SHOP_PRINT
      vec2 st=vec2(32.+(pt.z+13.)*3.52,96.+(pt.y-8.)*4.55)/256.;
      #if PINE_PANEL
       // Two complete trees across each side. End in the gap between
       // repeats before the pattern can stretch across the heel or toe.
       st.x=(53.+pt.z*3.)/256.;
      #endif
      #if TEAM_NUMBER
       // Face the number forward on both sides and keep it clear of the smile.
       float numberX=70.-sign(pt.x)*(pt.z+5.3)*4.75;
       st.x=clamp(numberX,37.,130.)/256.;
      #endif
      color=texture2D(printMap,st).rgb;
      #if PINE_PANEL
       if(st.x<23./256. || st.x>115./256.)color=canvasColor;
      #endif
      #if TEAM_NUMBER
       // Stop the mirrored print at the toe and heel center seams.
       if(pt.z>1.5 || abs(pt.x)<3.)color=canvasColor;
      #endif
     #else
      color=canvasColor;
      #ifdef ROUND_CAP
       // Same parabola as the piping on the small cinema high-tops.
       float side=pt.x/16.1;
       if(pt.z>13.2 && pt.y<8.1+14.*(1.-side*side))color=tint.rgb;
      #endif
     #endif
     vec2 d=(pt.zy-vec2(badge.y,23.4))/vec2(5.52,6.6);
     if((badge.x==2. || pt.x*badge.x>0.) && dot(d,d)<1.)color=smileColor;
     #ifdef MUD
      // Two flat, unoutlined spatters from the saved toe and heel.
      vec2 spot=(pt.zy-vec2(24.,12.))/vec2(7.,3.6);
      if(dot(spot,spot)<1. || distance(pt.zy,vec2(17.,17.))<1.9 ||
        distance(pt.zy,vec2(-7.,11.))<3.2)color=vec3(161.,96.,58.)/255.;
     #endif
    }
    ${finish?'color=streetFinish(color,vec3((pt.z-13.)*4.7+21.,(pt.y-roll)*4.8,pt.x*2.65),uCastCoat,1.);':''}
    gl_FragColor=vec4(color,tint.a);
   }`
 })
}

function dressShin(shin,r,tag,sock,map){
 // Local Y ranges from -.5 at the ankle to .5 at the knee.
 const {top,cloth,bands}=sock,pieces=[]
 if(sock.print&&!map)return
 const sleeve=(color,a,b,width)=>{
  const piece=rod(shin,color,r+width,V(0,a,0),V(0,b,0),r+width,32)
  paintMesh(piece,tag)
  pieces.push(piece)
  return piece
 }
 const cuff=sleeve(cloth??paper,-.49,top,2.2)
 cuff.name='Crew sock · '+(sock.print||'stripes')
 if(map){
  // Start at the front motif, leaving the shop's heel below the collar.
  // The tall sneaker hides more of the print than Sal's slip-on.
  cuff.material=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{printMap:{value:map},rows:{value:sock.print==='slice'?171:191}},
   vertexShader:`
    attribute vec4 pigment;
    uniform float rows;
    varying vec2 st;
    varying float inkId;
    void main(){
     st=vec2(uv.x+1./6.,1.-(1.-uv.y)*rows/512.);
     inkId=pigment.a;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    uniform sampler2D printMap;
    varying vec2 st;
    varying float inkId;
    void main(){gl_FragColor=vec4(texture2D(printMap,st).rgb,inkId);}`
  })
 }else{
  sleeve(ink,top-.035,top+.012,2.7)
  sleeve(bands[0],top-.135,top-.065,2.5)
  sleeve(bands[1],top-.235,top-.165,2.5)
 }
 return pieces
}

function makeTownLegs(root,body,parts,key,bundle,fit,savedShorts=false){
 const id=castRoles[key]||key,legs=[],shorts=!savedShorts&&parts.get('shorts')
 const inkPants={gus:0x494541,r10:0x7998a1,r15:0x7998a1}
 const colors={...inkPants,curly:0x314852,r2:0x455968,r4:0x72ada4,r11:0x72ada4,r16:0x7998a1,r28:0x7496a1,r32:0x7496a1}
 const dangling=[]
 const alien=id==='r18',court=['hoops','pip','nico','ace'].includes(id)
 const suit=['pizza','surveyor','buyer'].includes(id)
 const kit=id==='kid',dee=id==='dance',spritz=id==='spritz'
 const customShoes=suit||kit||dee||spritz
 const look=townFootwear[id]
 let shoeMap,sockMap
 const color=inkPants[id]||paper
 // The shirt covers the waistband. Sweep the same hem around the back,
 // including a rise between the leg openings and saved torn edges.
 // Straight shorts share a waistband pivot and two thigh-driven cuffs.
 const cut={spritz:{radius:.464,stitch:false,rise:3},dance:{radius:.472,stitch:false,rise:3.4},kid:{radius:.48,stitch:false,rise:3.8},pizza:{radius:.5,stitch:true},mail:{radius:.424,stitch:false,rise:1}}[id]
 const cuffs=shorts&&cut?{}:null
 if(cuffs)straightShorts(cut)
 else if(shorts)panelShorts()
 function straightShorts({radius,stitch,rise=5}){
  const {l,origin}=shorts,r=l.w*l.scale*radius,low=l.h*l.scale*(l.py-1)
  const seat=group(body)
  seat.position.copy(origin).sub(body.position)
  if(kit||dee||spritz){
   townFabric.ring(seat,179,ink,[[1,0,0],[1,43,26],[-12,dee?42:49,31],[-20,dee?42:49,31],[-23,0,0]],
    ([y,w,z],a)=>V(w*sin(a),y,z*cos(a)),48)
  }
  for(const side of [-1,1]){
   const cuff=cuffs[side]=group(seat,side*r*.49,0,0)
   const pts=[],idx=[],n=48
   for(let j=0;j<n;j++){
    const a=TAU*j/n,x=sin(a),z=cos(a)
    const edge=low+.2+rise*x*x+(8-rise)*max(0,-x)**6+rise*.5*z*z*x*x
    const rows=[[0,edge+3],[.95,edge],[1,edge+1.5],[.985,-14],[.87,-6],[0,-6]]
    rows.forEach(([s,y],k)=>{
     pts.push(side*(x*.51*r*s+(k<3?0:k===3?-.6:-1.7)),y,z*(dee||spritz?25:29)*s)
     if(k){
      const a=j*rows.length+k,b=((j+1)%n)*rows.length+k
      idx.push(a-1,b-1,a,b-1,b,a)
     }
    })
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx)
   const mesh=add(cuff,new T.Mesh(geo,mat(ink)))
   mesh.name='Shorts'
   if(!stitch)continue
   // Inlay short stitches on the tapered wall. A raised tube poked
   // through the silhouette when the leg passed the camera edge-on.
   for(const center of [.21,PI/2,PI-.21]){
    const band=[],faces=[]
    for(let k=0;k<=12;k++){
     const a=center+(k-6)*.078,x=sin(a),z=cos(a)
     const start=low+1.7+5*x*x+3*max(0,-x)**6+2.5*z*z*x*x
     for(const dy of [-1,1]){
      const y=low+9.3+1.5*x+dy,t=(y-start)/(-14-start),scale=1.003-.015*t
      band.push(side*(x*.51*r*scale-.6*t),y,z*29*scale)
     }
     const i=2*k
     if(k)faces.push(i-2,i-1,i,i-1,i+1,i)
    }
    const ribbon=new T.BufferGeometry()
    ribbon.setAttribute('position',new T.Float32BufferAttribute(band,3));ribbon.setIndex(faces)
    add(cuff,new T.Mesh(ribbon,mat(paper)))
   }
  }
  seat.traverse(o=>{if(o.isMesh&&!o.geometry.attributes.pigment)paintMesh(o,179)})
 }
 function panelShorts(){
  const {l,origin}=shorts,seat=group(body)
  seat.position.copy(origin).sub(body.position)
  const w=l.w*l.scale,h=l.h*l.scale,r=w*.5
  const shirt=parts.get('body').l
  const hem=body.position.y-origin.y-(1-shirt.py)*shirt.h*shirt.scale
  const top=hem+5,low=id==='r32'?-19:id==='r24'?-22:h*(l.py-1)
  const waist=mix(low,top,.65)
  const torn=id==='r24'||id==='r16'
  const d=min(r*.66,32),pts=[],idx=[],n=80
  for(let j=0;j<n;j++){
   const angle=TAU*j/n,x=sin(angle),z=cos(angle)
   const rip=torn?3.4*cos(20*angle):0
   const edge=low+min(9,h*.23)*max(0,1-abs(x)*7)+2*x*x+rip
   const rows=[[0,edge+3],[.94,edge],[1,edge+1.6],[.94,waist],[.73,top],[0,top]]
   rows.forEach(([s,y],k)=>{
    pts.push(x*r*s,y,z*d*s)
    if(k){
     const a=j*rows.length+k,b=((j+1)%n)*rows.length+k
     idx.push(a-1,b-1,a,b-1,b,a)
    }
   })
  }
  const cloth=new T.BufferGeometry()
  cloth.setAttribute('position',new T.Float32BufferAttribute(pts,3));cloth.setIndex(idx)
  const panel=add(seat,new T.Mesh(cloth,mat((id==='r27'||court)?0x241d17:colors[id]||ink)))
  panel.name='Shorts'
  function seam(side,line,radius,col){
   path(seat,col,radius,line.map(([u,y])=>{
    const size=mix(1,.94,clamp((y-low)/(waist-low)))
    return V(side*r*u,y,d*Math.sqrt(max(0,size*size-u*u))+.25)
   }),16)
  }
  for(const s of [-1,1]){
   if(court)seam(s,[[.79,1],[.81,low*.36],[.84,low+6]],1.55,paper)
   if(suit||id==='skater')seam(s,[[.39,low+7],[.5,low+7],[.65,low+7],[.8,low+7],[.88,low+7]],1.22,paper)
   if(torn){
    seam(s,[[.54,-3],[.68,-6],[.81,-6]],.97,ink)
    path(seat,ink,.88,[V(.83*s*r,low+3,11),V(.87*s*r,low-2,12),V(.86*s*r,low-6,14)])
   }
   if(id==='r32')seam(s,[[.51,3],[.59,-6],[.72,-12],[.88,-14]],1.08,ink)
  }
  seat.traverse(o=>{if(o.isMesh)paintMesh(o,179)})
 }
 // Keep each drawing attached to its own saved ankle. A shared style
 // and wearer size apply independently to each linked stock shoe.
 const original=name=>bundle?.original?.front?.find(l=>l.id===name)
 const replaced=l=>l&&(bundle?.custom?.[l.k]||original(l.id)&&original(l.id).k!==l.k)
 const style=suit?(bundle?.parts3D?.slipOn??look?.slip):null
 const factor=suit?bundle?.parts3D?.fit?.[id]:1
 const size=Number.isFinite(factor)?clamp(factor,.85,1.15):1
 function drawnShoe(foot,side){
  // The general fitter already applies the layer matrix, pivot, flip
  // and texture. Turn its relief into a longitudinal shoe volume.
  const fitted=fit({...foot},1.27)
  const sole=fitted.mesh
  // The transparent margin closes the front and rear surfaces.
  // Fill the bevel there so it stays opaque when viewed end-on.
  sole.material.uniforms.closed.value=true
  const pos=sole.geometry.attributes.position
  // Include the closed bevel but exclude the unused transparent grid.
  const contact=new Set(sole.geometry.index.array)
  let bottom=Infinity
  for(const i of contact)bottom=min(bottom,pos.getY(i))
  if(!Number.isFinite(bottom))return null
  const shoe=group(root),ankle=V(0,foot.origin.y-bottom,0)
  add(shoe,sole)
  for(let i=0;i<pos.count;i++){
   const z=side*(pos.getX(i)-foot.origin.x)
   // Use a broad shoulder at the top of the shoe. A thin relief
   // pinches at the collar and exposes the shin through the heel.
   const relief=pos.getZ(i)
   const half=Math.sign(relief)*fitted.radius*(abs(relief)/fitted.radius)**.36
   pos.setXYZ(i,-side*half,max(0,pos.getY(i)-bottom),z)
  }
  return {shoe,sole,ankle,contact}
 }
 for(const side of [-1,1]){
  const suffix=side<0?'left':'right'
  const leg=parts.get('leg_'+suffix),foot=parts.get('shoe_'+suffix)
  if(!leg||!foot)continue
  const base=customShoes&&original(foot.l.id)
  const edited=replaced(foot.l)
  const drawn=(customShoes||look)&&fit&&foot.image&&edited&&drawnShoe(foot,side)
  const slip=drawn||(suit?makeCastSlipOn(root,side,style):null)
  const shoe=slip?.shoe||add(root,makeCastSneaker(side,true,true))
  shoe.name=key+' '+suffix+' shoe'
  const h=foot.l.h*foot.l.scale,w=foot.l.w*foot.l.scale
  const sx=drawn?1:slip?w*size*(foot.l.scaleX??1)/slip.width:w/53*(kit||dee||spritz?foot.l.scaleX??1:1)
  const sy=drawn?1:slip?h*size*(foot.l.scaleY??1)/slip.height:h/41*(kit||dee||spritz?foot.l.scaleY??1:1)
  shoe.scale.set(sx,sy,sx)
  if(!slip){
   const angle=-side*(id==='r27'?.44:.22)
   if(look?.smile!=null&&!edited){
    if(look.print)shoeMap??=townFabricMap(look.print,false)
    dressHighTop(shoe,look,shoeMap,side,shoe.userData.badge)
   }
   shoe.userData.turnBow(angle)
   const bow=shoe.children.find(o=>o.isGroup&&o.position.y>30)
   bow.rotation.y=-side*.57;bow.position.x=-side*7.2
   if(id==='r10'||id==='r15'){
    bow.position.set(-side*6,26,21)
    bow.rotation.y=-side*.37
   }
   if(id==='king'){
    // Rat King's gold patch and boot have no tied bow.
    bow.visible=false
    const badge=shoe.children.find(o=>o.isGroup&&o.visible&&o!==bow)
    if(badge){
     const patch=egg(badge,gold,-side*14.4,23.4,6.6,1.6,6.25,5.42,22)
     paintMesh(patch,side<0?187:188)
    }
   }
  }
  const r=id==='r27'?6:inkPants[id]?id==='gus'?10:15.5:court?(id==='pip'||id==='nico'?5.8:6.55):clamp(leg.l.w*.49,5.7,8.4)
  if(alien){
   // Dangle from the hull, with the ankle inside the collar. Both
   // shoes inherit the craft transform instead of chasing a floor.
   const ankle=V(foot.origin.x-body.position.x-side*3.25,foot.origin.y-body.position.y+1.25,side*10)
   const leg=rod(body,color,5.4,V(side*19,-12,side*6),ankle,5.4,16)
   paintMesh(leg,side<0?165:166)
   body.add(shoe)
   shoe.scale.y*=.85
   // Keep the relaxed turnout while countering the saucer's forward tilt.
   shoe.rotation.set(.085,side*1.02,0,'YXZ')
   shoe.position.copy(ankle).sub(V(0,30*shoe.scale.y,-sx).applyQuaternion(shoe.quaternion))
   // These soles bank with the hull. Cache the low rim in hull space
   // so clearance follows the lower sneaker even on a banked glide.
   shoe.updateMatrix()
   const rim=shoe.children[0].geometry.attributes.position
   for(let j=0;j<rim.count;j++)if(rim.getY(j)<10)
    dangling.push(V().fromBufferAttribute(rim,j).applyMatrix4(shoe.matrix))
   continue
  }
  const thigh=rod(root,color,r,V(),V(0,1),r,16),shin=rod(root,color,r,V(),V(0,1),r,16)
  const joint=egg(root,color,0,0,0,r)
  const tag=(id==='r27'||court)?(side<0?215:216):side<0?165:166
  for(const mesh of [thigh,shin,joint])paintMesh(mesh,tag)
  let sockPieces
  if(look?.sock&&!edited&&!replaced(leg.l)){
   if(look.sock.print)sockMap??=townFabricMap(look.sock.print,true)
   sockPieces=dressShin(shin,r,tag,look.sock,sockMap)
  }
  if(id==='r15'){
   // Keep the denim over the sneaker collar through knee flexion.
   const cuff=rod(shin,color,18.8,V(0,-1.03,0),V(0,-.29,0),15.5,32)
   paintMesh(cuff,tag)
   paintMesh(rod(shin,ink,18.6,V(0,-.94,0),V(0,-.89,0),18.5,32),tag)
  }
  if(id==='r15'&&side<0){
   const rim=egg(shin,ink,0,.18,r-.52,8.5,.128,2,20)
   const tear=egg(shin,paper,0,.18,r-.3,6.8,.086,2.1,20)
   paintMesh(rim,tag);paintMesh(tear,tag)
  }
  if(id==='r32'){
   const cuff=rod(thigh,colors[id],18,V(0,-.81,0),V(0,.43,0),17.8,22)
   const rim=add(thigh,new T.Mesh(new T.CylinderGeometry(18.4,18.4,.052,22),mat(ink)),0,-.6,0)
   paintMesh(cuff,side<0?173:174);paintMesh(rim,side<0?173:174)
  }
  const hip=leg.origin.clone().sub(body.position)
  // Contact points only need to be gathered once, in scaled shoe space.
  const surface=(slip?.sole||shoe.children[0]).geometry.attributes.position,sole=[]
  for(let j=0;j<surface.count;j++)if(drawn?drawn.contact.has(j):surface.getY(j)<10){
   sole.push(surface.getX(j)*sx,surface.getY(j)*sy,surface.getZ(j)*sx)
  }
  if(slip){
   shoe.userData.treadSide=side
   shoe.userData.drawnSole=!!drawn
  }
  const ankleY=(slip?slip.ankle.y:inkPants[id]?37:33)*sy,ankleZ=(slip?slip.ankle.z:-1)*sx
  const dx=base?foot.l.x-base.x:0,dy=base?max(0,base.y-foot.l.y):0
  const turnout=id==='pip'?1.1:id==='r21'?.42:suit?1.19:id==='king'?1.20:.94
  const x=foot.origin.x-ankleZ*sin(turnout)*side*(suit?.44:1)
  const length=max(18,leg.origin.y-ankleY)
  legs.push({side,dx,dy,hip,shoe,shin,sockPieces,thigh,joint,x,sole,ankleY,ankleZ,turnout,length})
 }
 // Fit the print to both outer toes in Stand, using the actual soles
 // (including custom shoes). Keep it stable through a stride or turn.
 let edge=0,reach=0
 for(const {x,sole,turnout,side} of legs){
  const c=cos(turnout),s=sin(turnout)*side
  for(let j=0;j<sole.length;j+=3){
   edge=max(edge,abs(x+sole[j]*c+sole[j+2]*s))
   reach=max(reach,abs(sole[j+2]*c-sole[j]*s)+6)
  }
 }
 for(const p of dangling){
  edge=max(edge,abs(body.position.x+p.x))
  reach=max(reach,abs(p.z))
 }
 // Pad the toe edges just enough to leave some ink visible outermost.
 // In profile allow room for the passing foot without a wide empty tail.
 root.userData.stanceWidth=2*edge*1.32
 root.userData.profileWidth=min(root.userData.stanceWidth,max(2*reach*1.28,root.userData.stanceWidth*.82))
 const pivot=V(),hip=V(),forward=V(),axis=V()
 function pose(g,t,hop=0){
  root.userData.soleLift=Infinity
  if(dangling.length){
   body.updateMatrix()
   const m=body.matrix.elements
   for(const p of dangling)root.userData.soleLift=min(root.userData.soleLift,m[1]*p.x+m[5]*p.y+m[9]*p.z+m[13])
  }
  for(const l of legs){
   const {side,shoe,thigh,shin,joint,sole,ankleY,ankleZ,turnout,length}=l
   // Kit picks his knee up early. Only the airborne part gains height.
   const step=castStep(g,side,min(g.run?23:kit?17:id==='mail'?16:13,length*(g.run?.31:kit?.26:.18)))
   if(g.performance){
    const lift=side<0?g.performance.a:g.performance.e
    step.lift+=min(20,length*.24)*lift
    step.z+=13*lift
    step.pitch-=.22*lift
    step.fold+=.3*lift
   }
   const turn=side*mix(turnout,kit?.16:court?.28:id==='r27'?.24:.07,g.weight)
   const jump=hop/48,pitch=step.pitch*(court?.68:.85)+jump*(side<0?.24:-.16)+(side<0?(g.tap||0)*.34:0)
   const c=cos(turn),s=sin(turn),cy=cos(pitch),sy=sin(pitch)
   // Find the true supporting point as heel strike turns into toe-off.
   let low=Infinity,contact=0
   for(let j=0;j<sole.length;j+=3){
    const depth=sole[j+2]*c-sole[j]*s
    const y=sole[j+1]*cy-depth*sy
    if(y<low){low=y;contact=depth*(1-cy)-sole[j+1]*sy}
   }
   const lane=id==='nico'?24:id==='pip'?20:0
   const stance=mix(l.x,side*max(lane,abs(l.hip.x),shoe.scale.x*(id==='r27'?25:21)),g.weight)
   shoe.position.set(stance+l.dx*g.weight+side*jump*3,hop+l.dy+step.lift-low+jump*(side<0?12:7),
    step.z+contact+side*((id==='pizza'?13:id==='mail'?10:6)*(1-g.weight)+jump*10))
   shoe.userData.treadLift=shoe.position.y+low
   root.userData.soleLift=min(root.userData.soleLift,shoe.position.y+low)
   shoe.rotation.set(pitch,turn,0)
   pivot.set(0,ankleY,ankleZ).applyQuaternion(shoe.quaternion).add(shoe.position)
   // Fold the departing shoe into its own ankle in midair. On the way
   // out use the same motion in reverse and restore the custom scale.
   const {shoeJoin:join,borrowedShoes:collars}=root.userData
   if(join){
    shoe.position.sub(pivot)
    if(collars){
     const left=collars[0].x<collars[1].x
     pivot.lerp(collars[left===(side<0)?0:1],cuffBlend(join))
    }
    const size=personalShoeSize(join)
    shoe.scale.multiplyScalar(max(size,.001))
    shoe.position.multiplyScalar(size).add(pivot)
   }
   hip.copy(l.hip).applyQuaternion(body.quaternion).add(body.position)
   // Bend in the plane through the hip and ankle. Preserve the saved
   // outward knee silhouettes of Pip and Nico as the stance settles.
   axis.subVectors(pivot,hip)
   const d=max(.001,axis.length())
   axis.divideScalar(d)
   const spread=dee&&side<0?(g.tap||0)*1.25:(id==='nico'?12:id==='pip'?7:0)*(1-g.weight)
   forward.set(side*(id==='r27'?.7+g.weight*2.7:spread),0,1+g.weight*14+jump*9)
   forward.addScaledVector(axis,-forward.dot(axis)).normalize()
   const bend=.5*Math.sqrt(max(0,length*length-d*d))
   const amount=max(spread,min(.39*length,bend+step.fold*5))
   joint.position.lerpVectors(hip,pivot,.5).addScaledVector(forward,amount)
   if(cuffs?.[side]){
    const a=Math.atan2(hip.z-joint.position.z,max(.01,hip.y-joint.position.y))
    cuffs[side].rotation.x=(a-body.rotation.x)*(dee||spritz?.31:.44)*max(g.weight,jump)
   }
   between(shin,pivot,joint.position)
   between(thigh,joint.position,hip)
  }
 }
 pose.rideLegs=legs
 return pose
}
