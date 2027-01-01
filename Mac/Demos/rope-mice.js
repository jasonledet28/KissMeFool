// The three schoolyard mice share a 224-unit drawing space. The game owns
// the jump, the countdown and the cord, including its last caught frame.
const syncRope3=(()=>{
 const scale=.79/224,hidden=new Map(),actors=[]
 const pitch=V(),wrist=V(),joint=V(),other=V(),a=V(),b=V()
 const trim=0xfff8e9,scarlet=0xdc624b
 // The black mouse palm and fist follow Animation Lab's mouse kit. Keep
 // the pivots separate so the upper rope grip never moves off the cord.
 function mitt(closed){
  const shape=new T.Shape()
  if(closed){
   shape.moveTo(-5,9.36);shape.quadraticCurveTo(-10,7.51,-10,2)
   shape.quadraticCurveTo(-12,-1,-9,-3);shape.bezierCurveTo(-10,-9,-6,-12,-2,-9)
   shape.quadraticCurveTo(2,-12,5,-8);shape.bezierCurveTo(10,-9,12,-3,10,2)
   shape.quadraticCurveTo(9.25,8.01,5,9.36)
  }else{
   shape.moveTo(-4.7,4);shape.bezierCurveTo(-5,1,-9,-1,-9,-7)
   shape.bezierCurveTo(-9,-11,-6.8,-14,-4.6,-12)
   shape.quadraticCurveTo(-2.3,-16.8,.7,-13)
   shape.quadraticCurveTo(5.5,-15,6,-9)
   shape.lineTo(6,-6);shape.bezierCurveTo(9,-10,14,-6,11,-2)
   shape.quadraticCurveTo(10,0,7,2);shape.lineTo(4.7,5)
  }
  const g=new T.ExtrudeGeometry(shape,{depth:4,bevelSegments:4,bevelSize:1.03,bevelThickness:4.25,curveSegments:6})
  return g.translate(0,0,-2)
 }
 // Reuse the same flared cloth surface for the bib, hoodie and jumper.
 // All stitching is sampled on this form, even on the far shoulder.
 function width(y){
  const u=clamp((y-4)/52)
  return 27.6+.9*u-15.4*u*u
 }
 function front(x,y){
  return .79*Math.sqrt(max(0,width(y)**2-x*x))
 }
 function tunic(body,fabric){
  const pos=[],tri=[],count=48
  for(let j=0;j<count;j++){
   const angle=j*TAU/count,x=sin(angle),z=cos(angle),h=1.75+1.95*x*x+1.6*Math.exp(-55*x*x)
   const section=[[0,5],[22,h],[26.4,h+.28],[27.4,h+1.5]]
   for(let y=6;y<=52;y+=2)section.push([width(y),y])
   section.push([0,52])
   const n=section.length
   section.forEach(([r,y],k)=>{
    pos.push(x*r,y,z*r*.79)
    if(k){
     const l=j*n+k,b=((j+1)%count)*n+k
     tri.push(l-1,b-1,l,b-1,b,l)
    }
   })
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(tri)
  add(body,new T.Mesh(g,mat(fabric))).name='Smock'
  for(const side of [-1,1]){
   const rim=[]
   for(let j=-12;j<=12;j++){
    const x=j*1.8,y=8+1.54*(x/22)**2
    rim.push(V(x,y,side*(front(x,y)+.12)))
   }
   path(body,trim,.83,rim,24)
   for(const end of [rim[0],rim[24]])egg(body,trim,end.x,end.y,end.z,.83)
  }
 }
 // Basketball Mouse and r41 (Athlete) wear the same saved number.
 function jersey(body){
  const digits=[
   [[-13,30],[-11,33],[-7,33.5],[-4,31],[-4.5,27],[-8,23],[-13,19],[-7,19],[-3,19]],
   [[3,32], [8,34],[11.5,32],[11,29],[7,26],[11,25],[13,22],[11,19],[7.5,18.5],[3,20]]
  ]
  for(const digit of digits){
   const curve=new T.CatmullRomCurve3(digit.map(([x,y])=>V(x,y)))
   const pts=curve.getPoints(32)
   for(const v of pts)v.z=front(v.x,v.y)+.15
   path(body,trim,1.17,pts,32)
   for(const v of [pts[0],pts.at(-1)])egg(body,trim,v.x,v.y,v.z,1.17)
  }
 }
 // IDs follow residents.mouse, including the separate r41 jersey fitting.
 const fabrics=[
  0x598697,scarlet,0x779468,0xdd8b40,0x9668a2,0xc35939,0x488c83,0xb28446,0xf36428,0x7063ab,
  0xb36748,0x577784,0x539fa9,0xd96970,0x476482,0xdb4e32,0xeaa63e,0x779755,0x986046,0x609e99,
  0xe07843,0x718ea6,0x50928b,0x779337,0x4c86ae,0xbd555e,0xdf9480,0x577d59,0x6586a9,0x957bb1
 ]
 // Project printed shapes and their lettering onto the same curved cloth.
 function printShirt(ch,body){
  function stroke(pts,r=1,c=ink,z=.52){
   const arc=[]
   for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1],[u,v]=pts[i]
    const n=Math.ceil(hypot(u-x,v-y)/2)
    for(let j=0;j<=n;j++){
     if(i>1&&!j)continue
     const a=mix(x,u,j/n),b=mix(y,v,j/n)
     arc.push(V(a,b,front(a,b)+z))
    }
   }
   path(body,c,r,arc,arc.length-1)
  }
  function patch(points,color=trim,outline=true){
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   const geom=new T.ShapeGeometry(shape),pos=geom.attributes.position
   // Subdivide the broad front faces so their centers cannot disappear
   // inside the tunic when a page or apron crosses the center line.
   const vertices=[],index=geom.index
   function split(a,b,c,depth){
    if(!depth){
     for(const {x,y} of [a,b,c])vertices.push(x,y,front(x,y)+.37)
     return
    }
    const ab=a.clone().lerp(b,.5),bc=b.clone().lerp(c,.5),ca=c.clone().lerp(a,.5)
    split(a,ab,ca,depth-1);split(ab,b,bc,depth-1)
    split(ca,bc,c,depth-1);split(ab,bc,ca,depth-1)
   }
   const point=i=>V().fromBufferAttribute(pos,index.getX(i))
   for(let i=0;i<index.count;i+=3)split(point(i),point(i+1),point(i+2),3)
   geom.setIndex(null)
   geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geom.deleteAttribute('normal');geom.deleteAttribute('uv')
   add(body,new T.Mesh(geom,mat(color)))
   if(outline)stroke([...points,points[0]],1.03)
  }
  function pin(x,y,r,color=trim){
   egg(body,ink,x,y,front(x,y),r,r,2)
   egg(body,color,x,y,front(x,y)+1.88,r-1.8,r-1.8,.55)
  }
  switch(ch){
   case 35:
    patch([[-11,33],[0,29],[11,33],[11,19],[0,15],[-11,19]])
    stroke([[0,29],[0,15]])
    break
   case 38:pin(0,24,4);pin(0,14,4);break
   case 39:
    stroke([[-3,22],[-3,34],[9,37],[9,25]],1.25)
    pin(-6,22,4);pin(6,24,4);break
   case 42:egg(body,ink,0,25,front(0,25),10,10,3,24);egg(body,trim,0,25,front(0,25)+3,2);break
   case 43:
    stroke([[-19,15],[19,15]],1.16,trim,0)
    stroke([[-18,27],[18,27]],1.16,trim,0)
    patch([[-9,33],[10,33],[10,23],[7,18],[1,16],[-6,18],[-9,22]],ink)
    stroke([[-10,27],[10,27]],1.22,ink,1)
    add(body,new T.Mesh(new T.ShapeGeometry(new T.Shape([[-4,22],[1,30],[6,22]].map(p=>new T.Vector2(...p)))),mat(trim)),0,0,24)
    break
   case 44:patch([[-11,37],[0,32],[11,37],[11,24],[0,30],[-11,24]],ink);break
   case 45:
    patch([[-2,32],[2,32],[2,27],[7,27],[7,23],[2,23],[2,18],[-2,18],[-2,23],[-7,23],[-7,27],[-2,27]],0xffffff,false)
    break
   case 50:
    patch([[-16,11],[-12,35],[12,35],[16,11]])
    stroke([[-6,27],[6,27]])
    break
   case 51:
    patch([[-8,31],[7,31],[5,17],[-6,17]])
    stroke([[-9,34],[8,34]],1.25)
    break
   case 53:pin(-6,20,4,gold);pin(6,30,4,0x81aac1);break
   case 57:
    patch([[-13,32],[13,32],[13,17],[-13,17]])
    stroke([[-13,32],[0,23],[13,32]])
    break
   case 59:
    patch([[-9,27],[9,27],[6,15],[-6,15]])
    egg(body,ink,0,29,front(0,29)+1,11,5.8,2,24)
    egg(body,trim,0,29,front(0,29)+2.75,9.25,4.05,.83,24)
    break
  }
 }
 function eyewear(ch,head){
  if(![35,44,52,55].includes(ch))return null
  const glasses=group(head)
  glasses.name='Glasses'
  const h=ch===35?8.6:7
  for(const side of [-1,1]){
   const lens=[]
   for(let j=0;j<=32;j++){
    const a=j*TAU/32,x=side*(8.9+7.35*cos(a))
    lens.push(V(x,h*sin(a),40-.042*x*x))
   }
   path(glasses,ink,1.09,lens,36)
   path(glasses,ink,1.02,[V(16*side,1,29),V(24*side,3,24),V(31*side,5,12),V(31*side,7,0)])
  }
  path(glasses,ink,1.1,[V(-2,1,40),V(0,2,40),V(2,1,40)])
  glasses.traverse(m=>{if(m.isMesh)m.userData.line=3})
  return glasses
 }
 // All headwear lives on its own joint. A cap can come off without
 // taking the ears, face or spectacles along with it.
 function wardrobe(ch,head,c){
  const hat=group(head)
  hat.name='Hat'
  function mark(o,line=3){o.userData.line=line;return o}
  const oval=(color,x,y,z,w,h,d,line)=>mark(egg(hat,color,x,y,z,w,h,d,28),line)
  function stroke(points,r=1,color=ink,line){
   return mark(path(hat,color,r,points.map(p=>V(...p)),20),line)
  }
  // Profiles run from the lower edge to the crown, closing at the axis.
  function lathe(color,rows,d=1,line){
   const pts=rows.map(([y,r])=>new T.Vector2(r,y))
   const shell=mark(add(hat,new T.Mesh(new T.LatheGeometry(pts,48),mat(color))),line)
   shell.scale.z=d
   return shell
  }
  function band(color,lo=20,hi=27,r=23,line=4){
   return lathe(color,[[lo,0],[lo,r-1],[lo+.6,r],[hi-.8,r],[hi,r-1],[hi,0]],1.05,line)
  }
  function cap(color){
   lathe(color,[[20,0],[20,22.3],[27,22.6],[32,21.7],[37,19.4],[41,15.4],[44,9],[45,0]],1.04)
  }
  function brim(color,radius,depth=1){
   const cap=lathe(color,[[14,0],[14,radius*.73],[15,radius*.93],[18,radius],[23,radius*.97],[25,radius*.87],[25,0]],depth,5)
   cap.rotation.x=.065
   return cap
  }
  function bill(color,backward=false){
   const brim=oval(color,0,19,16,24.6,5.7,23.5,4)
   if(backward)brim.position.z=-16
   brim.rotation.x=backward?-.095:.095
   if(ch===51||ch===57){
    oval(ink,0,24,-24.6,7,5,1.3,4)
    oval(color,0,24,-25,5,3.1,1.5,4)
   }
  }
  function flower(x,y,z){
   const bloom=group(hat,x,y,z)
   bloom.name='Daisy clip'
   for(let i=0;i<5;i++){
    const angle=TAU*i/5+.36
    const petal=mark(egg(bloom,c,6.6*sin(angle),6.6*cos(angle),0,5,6,2.9,20),4)
    petal.rotation.z=-angle
   }
   mark(egg(bloom,trim,0,0,3,4.5,4.5,2.8),5)
   return bloom
  }
  function pin(color,y,r,z,x=0){
   return oval(color,x,y,z,r,r,2.35,5)
  }
  switch(ch){
   case 37:case 55:{
    const royal=ch===37,r=royal?21:19
    const points=[],idx=[],n=60
    for(let i=0;i<n;i++){
     const angle=i*TAU/n,x=sin(angle),z=cos(angle)
     const tip=34+(royal?14:16)*(1-abs((i+6)%12-6)/6)
     const j=i*4,k=((i+1)%n)*4
     for(const [rad,y] of [[r,21],[r+3,tip],[r+1,tip],[r-2,21]])points.push(rad*x,y,rad*z)
     for(let m=0;m<4;m++){
      const next=(m+1)%4
      idx.push(j+m,k+m,k+next,j+m,k+next,j+next)
     }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.setIndex(idx)
    mark(add(hat,new T.Mesh(geometry,mat(royal?gold:trim))))
    if(royal)pin(c,33,4.5,22)
    else hat.rotation.z=.09
    break
   }
   case 38:case 59:
    band(trim,21,35,19,3)
    for(const s of [-1,1]){
     oval(trim,s*15,41,0,12.5,11,16)
     stroke([[s*6,31,20],[s*7,36,19],[s*8,40,18.4]],.88)
    }
    oval(trim,0,44,0,15,13.8,20)
    stroke([[-18,31,6],[-13,31,14.8],[0,31,20],[13,31,14.8],[18,31,6]],1)
    break
   case 40:case 60:{
    const explorer=ch===40
    lathe(explorer?0xdba85b:c,[[21,0],[21,23],[29,21],[41,explorer?19:14],[44,13],[43,6],[42,0]],1.04)
    if(explorer){
     band(0x315f53,24,33,22.6)
     stroke([[-13,38,14],[-14,36,14],[-14.6,34,14]],.75)
     hat.rotation.z=.082
    }else pin(gold,34,5.85,20.7)
    brim(explorer?0xe9be72:trim,explorer?37:35,.92)
    break
   }
   case 42:{
    // The single black headband bows back over the ears, then seats
    // in the top of each cup. Keep the inner pad against the cheek.
    hat.name='DJ headphones'
    const band=[]
    for(let i=0;i<=48;i++){
     const a=i*PI/48
     band.push([32*cos(a),3+45*sin(a),17+4*sin(2*a)**2-7*sin(a)**4+15*cos(a)*sin(a)**2])
    }
    stroke(band,2.25,ink,3)
    for(const side of [-1,1]){
     const cup=oval(c,side*26,3,20,15,14,15,4)
     cup.name=side<0?'Left earcup':'Right earcup'
     const p=cup.geometry.attributes.position
     for(let i=0;i<p.count;i++){
      const x=side*p.getX(i)
      if(x<0)p.setX(i,side*x*.06)
      if(p.getZ(i)>0)p.setZ(i,p.getZ(i)*.08)
     }
     cup.geometry.computeVertexNormals()
    }
    break
   }
   case 43:
    cap(trim);bill(0x235342)
    stroke([[-6,39,16.8],[-10,34,20],[-11,27,20.4],[-11,23,20.4]],.74)
    stroke([[0,37,20.4],[-1,32,23],[-1,28,23.6],[7,28,22.8]],1.09,0x235342)
    stroke([[6,36,20.3],[6,32,22],[12,32,19.1]],1.09,0x235342)
    hat.rotation.z=.07
    break
   case 45:
    band(c,19,30,26,3)
    pin(trim,26,11.25,30,4)
    oval(ink,4,26,32.4,2.45,2.45,1,5)
    break
   case 46:
    lathe(trim,[[20,0],[20,16],[40,22],[42,17],[43,0]],1.05)
    stroke([[-7,32,19],[0,32,20.6],[7,32,19]],2.45,c)
    stroke([[0,25,18.5],[0,32,20.6],[0,39,22.6]],2.45,c)
    break
   case 47:
    lathe(c,[[20,0],[20,21],[35,28],[46,0]],.91)
    bill(trim);pin(gold,33,6,24)
    break
   case 48:case 49:
    cap(c);band(c,20,26,23)
    brim(c,30,.92)
    for(const s of [-1,1])stroke([[s*7,26,22.3],[s*7,34,20.3],[s*6,41,15],[s*5,44,8],[s*5,44.8,0]],.91)
    if(ch===48)pin(gold,33,7.9,23)
    break
   case 51:case 54:
    cap(c);band(c);bill(trim,ch===54)
    if(ch===54)hat.rotation.z=-.085
    break
   case 52:flower(-21,25,23);break
   case 53:
    oval(ink,-4,29,3,22.3,10.5,22).rotation.z=-.13
    stroke([[-6,37,3],[-5,40,4],[-2,44,5]],1.33)
    break
   case 56:cap(c);brim(gold,35,.89);flower(-20,25,28);break
   case 57:band(c,20,30,24,3);bill(trim);break
   case 58:
    band(c,22,49,18,3);band(c,19,29,23)
    oval(gold,0,54,16,6.2,10,5,5)
    break
   case 61:{
    // Draw the grazing edge of a clear spherical shell. Discard its
    // interior pixels, leaving the ears and face visible through it.
    const glass=add(hat,new T.Mesh(new T.SphereGeometry(60,56,36),mat(ink)),0,30,0)
    glass.userData.visor=true
    // Both glints are physically attached to the clear dome. Reuse
    // the unoutlined fine pigment so they remain pale at a distance.
    for(const [lo,hi] of [[.41,1.03],[1.08,1.17]]){
     const shine=[]
     for(let i=0;i<=14;i++){
      const a=mix(lo,hi,i/14)
      shine.push([-54*cos(a),30+54*sin(a),26])
     }
     stroke(shine,1.22,0x80bad5,50)
    }
    lathe(trim,[[-37,0],[-37,27],[-35,29],[-26,26],[-25,0]],1,4)
    stroke([[-19,-31,21],[-11,-32,26],[1,-32,28]],.8,ink,4)
    oval(c,16,-31,23.7,2.7,2.7,1.7,4)
    break
   }
   default:head.remove(hat);return null
  }
  return hat
 }
 function clearDome(mesh){
  mesh.material=new T.ShaderMaterial({
   vertexShader:`varying vec3 n,v;
    void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);
     v=isOrthographic?vec3(0.,0.,1.):-p.xyz;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec3 n,v;
    void main(){if(dot(normalize(n),normalize(v))>.32)discard;
     gl_FragColor=vec4(.17,.13,.10,161./255.);}`
  })
 }
 // Ghost Mouse keeps the tail and little black feet. A single sheet
 // replaces the face, clothing and arms, with a continuous jagged hem.
 function ghostSheet(head){
  const pts=[],idx=[],n=96
  for(let j=0;j<n;j++){
   const a=TAU*j/n,x=sin(a),z=cos(a)
   // Pair the front and back notches so the far edge never fills
   // the near edge's four openings in the standing silhouette.
   const fold=abs(x)*4
   const drop=-89+11*abs(fold-2*Math.round(fold*.5))
   const rows=[[0,-50],[31,drop+1],[34,drop],[32,-65],[31,-36]]
   for(let y=-21;y<=3;y+=3)rows.push([31.3,y-6])
   for(let k=1;k<=18;k++)rows.push([31.3*cos(k*PI/36),-3+30*sin(k*PI/36)])
   rows.forEach(([r,y],k)=>{
    const bridge=z>0?6.7*Math.exp(-((x*r)**2/24+(y+3)**2/312)):0
    pts.push(r*x,y,4+z*r*.93+bridge)
    if(k){
     const u=j*rows.length+k,v=((j+1)%n)*rows.length+k
     idx.push(u-1,v-1,u,v-1,v,u)
    }
   })
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx)
  const sheet=add(head,new T.Mesh(g,mat(trim)))
  sheet.name='Sheet'
  for(const s of [-1,1]){
   const line=path(head,ink,.82,[V(s*20,-69,0),V(s*20.8,-73,0),V(s*22,-77,0)],8)
   line.position.z=28
   line.userData.line=2
   seatInk(line,sheet)
  }
  return sheet
 }
 function make(ch){
  const root=group(world),body=group(root),head3=group(body,0,74,0)
  root.scale.setScalar(scale)
  const orange=ch===36,flower=ch===34,ghost=ch===62
  const ball=ch===41||ch==='ballmouse'
  const fabric=ball?0xf36428:fabrics[ch-33]
  if(!ghost)tunic(body,fabric)
  printShirt(ch,body)
  if(ball){
   jersey(body)
   const back=group(body)
   back.rotation.y=PI
   jersey(back)
  }
  const eyes=[],ears=[],feet=[],hands=[],tail=group(body,0,12,-20)
  // Trace the low curl back from the hem. Keep the entire tail behind
  // the dress as the front silhouette becomes a side view.
  const curl=ch===42?[V(),V(-9,-9,-17),V(-23,-17,-32),V(-38,-15,-48),
   V(-54,-9,-62),V(-61,-11,-67),V(-59,-19,-70)]:ghost?[V(),V(-17,-6,-16),V(-34,-9,-21),V(-48,-4,-26),V(-58,7,-34),V(-64,6,-36),V(-65,-3,-37)]:[V(),V(-5,-9,-18),V(-15,-17,-32),V(-32,-15,-49),V(-41,-8,-57),V(-46,-10,-61),V(-45,-16,-63)]
  path(tail,ink,1.93,curl,35)
  egg(tail,ink,...curl[curl.length-1].toArray(),1.94)
  if(ghost)tail.traverse(o=>{if(o.isMesh)o.userData.line=3})
  const z=orange?10:4
  const cheeks=ghost?ghostSheet(head3):add(head3,new T.Mesh(new T.SphereGeometry(1,64,36),mat(paper)),0,orange?-3:0,z)
  if(!ghost)cheeks.scale.set(31.8,29,29)
  // A narrow raised bridge lets the ink wrap down the sides of the
  // muzzle. The head and its eyes are fixed through the whole orbit.
  const skin=cheeks.geometry.attributes.position
  for(let j=0;j<skin.count;j++){
   const x=skin.getX(j)*31.8,y=skin.getY(j)*29
   if(!ghost&&skin.getZ(j)>0)skin.setZ(j,skin.getZ(j)+.231*Math.exp(-(x*x/24+(y+3)**2/312)))
  }
  cheeks.userData.line=2
  if(orange){
   const hood=group(head3,0,2,-1)
   hood.name='Hood'
   const hoodSkin=add(hood,new T.Mesh(new T.SphereGeometry(1,40,28),mat(fabric)))
   hoodSkin.scale.set(36.7,36.3,33)
   hoodSkin.userData.line=1
   const seam=[]
   for(let i=0;i<=24;i++){
    const arc=-.93+2.34*i/24
    seam.push(V(0,36.3*sin(arc),-33*cos(arc)))
   }
   path(hood,ink,.89,seam,32).userData.line=1
   const fold=[]
   for(let i=-8;i<=8;i++){
    const x=i*1.75,y=-30+4*(i/8)**2
    fold.push(V(x,y,-33*Math.sqrt(1-(x/36.7)**2-(y/36.3)**2)))
   }
   path(hood,ink,.89,fold).userData.line=1
  }
  function stitch(x0,y0,x1,y1,r=.9){
   const pts=[]
   for(let j=0;j<=12;j++){
    const x=mix(x0,x1,j/12),y=mix(y0,y1,j/12)
    pts.push(V(x,y,front(x,y)+.14))
   }
   path(body,ink,r,pts,12)
  }
  if(ch===33)stitch(-10,26,10,26)
  for(const side of [-1,1]){
   if(!ghost){
    const ear=group(head3,side*30,21,-5)
    ear.name=side<0?'Left ear':'Right ear'
    const lobe=add(ear,new T.Mesh(new T.SphereGeometry(1,32,22),mat(paper)))
    lobe.scale.set(19.7,20.3,12.9)
    lobe.rotation.y=side*.37
    lobe.userData.line=orange?3:side<0?2:1
    ears.push(ear)
   }
   // Seat the dots farther along the curved cheek so the near one
   // stays distinct from the muzzle in profile. Keep fitted lenses.
   const wide=ch>=37&&ch<=40
   const eye=egg(head3,ink,side*(wide?10.2:7.9),ghost?-9:orange?-3:-1,z+29.5,wide?2.8:2.48,4.7,1.4,20)
   eye.userData.line=2
   seatInk(eye,cheeks)
   eyes.push(eye)
   if(orange){
    const x=side*6
    stitch(x,44,x,31+side,1.02)
    egg(body,ink,x,31+side,front(x,31+side),1.12)
   }else if(ch===33){
    const x=side*10
    stitch(side*14,47,x,26)
    stitch(x,26,side*14,9)
    egg(body,ink,x,26,front(x,26),3.13,3.13,2.3)
    egg(body,trim,x,26,front(x,26)+2.1,1.42,1.42,.74)
   }
   const foot=group(root)
   egg(foot,ink,0,5,3,10,5,11,22)
   feet.push({side,foot,leg:rod(root,ink,1.95,V(),V(0,1))})
   if(ghost)continue
   egg(body,ink,side*16.5,37,11,1.97)
   const hand=group(root)
   const palm=add(hand,new T.Mesh(mitt(false),mat(ink)))
   palm.scale.set(-side*.66,.66,.66)
   palm.rotation.y=-side*.66
   const grip=add(hand,new T.Mesh(mitt(true),mat(ink)))
   grip.scale.set(-side*.6,.6,.71)
   grip.visible=(ch===33||orange)&&side===(orange?1:-1)
   palm.visible=!grip.visible
   hand.userData={palm,grip}
   hands.push({side,hand,upper:rod(root,ink,1.97,V(),V(0,1)),lower:rod(root,ink,1.97,V(),V(0,1)),elbow:egg(root,ink,0,0,0,2)})
  }
  let headFlower=null
  if(flower){
   headFlower=group(ears[0],6.5,3.2,24)
   headFlower.rotation.y=-.18
   headFlower.scale.setScalar(1.085)
   headFlower.name='Daisy clip'
   for(let j=0;j<5;j++){
    const angle=TAU*j/5+.42
    const petal=egg(headFlower,scarlet,6.7*sin(angle),6.7*cos(angle),0,5.3,6.9,3,20)
    petal.rotation.z=-angle
    petal.userData.line=4
   }
   egg(headFlower,trim,0,0,3,4.78,4.78,2.4).userData.line=5
   // A printed flower drapes around the belly rather than projecting
   // past the dress in profile.
   for(let j=0;j<5;j++){
    const angle=j*TAU/5+.41,petal=[]
    for(let k=0;k<=20;k++){
     const u=2.73*sin(k*TAU/20),v=5.8+3.39*cos(k*TAU/20)
     const x=u*cos(angle)+v*sin(angle),y=26+v*cos(angle)-u*sin(angle)
     petal.push(V(x,y,front(x,y)+.1))
    }
    path(body,ink,.62,petal,20)
   }
   egg(body,ink,0,26,front(0,26),3.38,3.38,1.18)
   egg(body,trim,0,26,front(0,26)+1.05,2.04,2.04,.48)
  }
  egg(head3,ink,0,ghost?-17:orange?-12:-9.6,z+(ghost?31.8:33.6),4.08,3.72,4.1,20).userData.line=2
  const mouth=ghost?group(head3):egg(head3,ink,0,orange?-19:-16,z+27.4,3,2,1.42)
  mouth.userData.line=2
  const glasses=eyewear(ch,head3),hat=wardrobe(ch,head3,fabric)
  root.traverse(o=>{if(o.userData.visor)clearDome(o);else if(o.isMesh)paintMesh(o,134+(o.userData.line||0))})
  return {root,body,head3,eyes,feet,hands,tail,mouth,ears,headFlower,ch,hat,glasses}
 }
 function place(h,i,t){
  const src=h?.m
  if(!src?.parent||!src.visible||!src.layers.mask||src.parent!==scene||cam.position.distanceToSquared(src.position)>32*32)return false
  const actor=actors[i]??(actors[i]=make(h.ch))
  const unit=globalThis.labCastUnits?.['r'+h.ch]??scale
  actor.root.scale.setScalar(unit)
  const {root,body,head3,eyes,feet,hands,tail,mouth,ears,headFlower}=actor
  const demo=i===2,sign=i?-1:1,still=src.userData.act==='Rest'
  // Keep wrist constraints live against the physical rope on held frames.
  if(!holdCastPose(root,src,t)){
   actor.jumpSample={t,exit:demo?ROPE.demo.exit:null,phase:ROPE.ph}
  }
  t=actor.jumpSample.t
  const exit=actor.jumpSample.exit
  const walking=demo&&!still&&exit!==null&&exit<.62
  // Flower finishes her last jump on the demo clock even after the
  // holders stop. The other two always follow the live ribbon.
  const time=demo&&exit!==null?exit/ROPE.turn:actor.jumpSample.phase
  const phase=TAU*time,beat=cos(phase),swing=sin(phase)
  const skipping=demo&&!still&&(exit===null||exit<.34)
  const jump=skipping?max(0,1-(4*(time-Math.round(time)))**2):0
  const distance=walking?.86*T.MathUtils.smoothstep(exit,0,.62):0
  const gait=walking?castGait(distance/(unit*86),false,ease((exit-.3)/.07)*ease((.62-exit)/.1),86):null
  const step=gait?.drive||0,speaking=src.userData.act==='Talk'
  const turning=!demo&&!still
  const load=turning?beat:0,drive=turning?swing:0
  const breathe=still?0:sin(3*t+i*1.4)
  // Compress on landing and once more before takeoff. Keep the feet
  // nailed to the sidewalk throughout both weight transfers.
  const settle=demo&&!still&&(exit===null||exit<.49)?max(0,-cos(2*phase))**2:0
  const landing=settle*(swing>0?1:.7)*(exit===null?1:ease((.49-exit)/.13))
  const lift=jump*48
  src.userData.modelSpan=64*unit
  src.userData.modelLift=Infinity
  hidden.set(src,src.layers.mask);src.layers.mask=0
  root.position.copy(src.position)
  root.visible=true
  root.rotation.y=demo?-2.8+2.8*T.MathUtils.smoothstep(exit||0,.42,.68):sign*1.31
  root.updateWorldMatrix(true,false)
  body.position.set(demo?1.9*step:-sign*1.55*drive,
   31+lift+.6*breathe+(demo?1.8*(gait?.rise||0)-5*landing:1.55*drive-1.1*load),0)
  body.rotation.z=demo?.052*step+.04*jump:-sign*(.039*load+.018*drive)
  body.rotation.x=demo?.09*landing-.045*jump:.028*drive
  head3.rotation.x=(demo?-.105*jump+.09*landing:.076*load-.035*drive)+(speaking?.05*sin(t*13):0)
  head3.rotation.y=still?0:demo?.068*sin(t*2):-sign*(.16+.08*drive)
  head3.rotation.z=demo?-.065*jump:sign*(.047*load-.022*drive+.03*breathe)
  const follow=demo?jump-.68*landing:drive-.32*load
  tail.rotation.x=.072*follow+.023*breathe
  tail.rotation.y=.09*step+.07*drive
  if(ears)for(const [n,ear] of ears.entries())ear.rotation.z=(n?1:-1)*(.058*follow+.018*breathe)
  if(headFlower)headFlower.rotation.z=.16*follow+.05*breathe
  mouth.visible=speaking
  mouth.scale.y=2+1.6*sin(t*16)
  for(const eye of eyes)eye.scale.y=4.7*(1-(still?0:.93*max(0,1-abs((t+i*.87)%3.8-1.65)/.079)))
  for(const {side,foot,leg} of feet){
   const f=gait&&castStep(gait,side,9)
   const pitchX=foot.rotation.x=(f?.pitch||0)*.75+jump*(.18-side*.21)
   const c=cos(pitchX),s=sin(pitchX)
   const offset=hypot(5*c,11*s)-5*c+3*s
   const clearance=lift+(f?.lift||0)+max(0,side)*jump*6
   src.userData.modelLift=Math.min(src.userData.modelLift,clearance*unit)
   foot.position.set(side*13,clearance+offset,(f?.z||0)+side*(8*jump+4*(1-(gait?.weight||0))))
   a.set(side*13,6,0).applyQuaternion(body.quaternion).add(body.position)
   b.set(0,5,0).applyQuaternion(foot.quaternion).add(foot.position)
   between(leg,a,b)
  }
  for(const {side,hand,upper,lower,elbow} of hands){
   const grip=!demo&&!still&&side===-sign
   if(hand.userData.grip)hand.userData.grip.visible=grip
   if(hand.userData.palm)hand.userData.palm.visible=!grip
   a.set(side*16.5,37,11).applyQuaternion(body.quaternion).add(body.position)
   if(grip){
    // Hold the actual ribbon end through count-in, turns and catches.
    const pos=ROPE.mesh.geometry.attributes.position,k=i*64
    wrist.fromBufferAttribute(pos,k).lerp(other.fromBufferAttribute(pos,k+1),.5)
    if(ROPE.mesh.isObject3D)ROPE.mesh.localToWorld(wrist)
    root.worldToLocal(wrist)
    // Fold the elbow down and away from the tunic. Keep each link
    // rigid while the rope rises, rather than pumping its length.
    b.subVectors(wrist,a).normalize()
    pitch.set(side*.54,-1,0).addScaledVector(b,-pitch.dot(b)).normalize()
    const bend=Math.sqrt(max(0,29**2-.25*wrist.distanceToSquared(a)))
    joint.lerpVectors(a,wrist,.5).addScaledVector(pitch,bend)
    hand.rotation.z=side*(.56+.17*drive)
   }else{
    const reach=.91+.81*jump-.11*landing+.055*drive+.035*breathe
    const sway=side*(.49*step-.12*load)
    joint.set(side*18*sin(reach),-18*cos(reach)*cos(sway),-18*cos(reach)*sin(sway)).add(a)
    const bend=reach-.28+.69*jump+.1*drive
    wrist.set(side*17*sin(bend),-17*cos(bend)*cos(sway),-17*cos(bend)*sin(sway)).add(joint)
    // Sweep one arm forward and one back so the palms separate in profile.
    const sweep=.46*jump
    const sweepArm=v=>{
     const x=v.x-a.x,z=v.z-a.z
     v.x=a.x+x*cos(sweep)-z*sin(sweep)
     v.z=a.z+x*sin(sweep)+z*cos(sweep)
    }
    sweepArm(joint);sweepArm(wrist)
    hand.rotation.z=side*(bend-.35)
   }
   elbow.position.copy(joint);hand.position.copy(wrist)
   between(upper,a,joint);between(lower,joint,wrist)
  }
  return true
 }
 function syncRope3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const actor of actors)if(actor)actor.root.visible=false
  if(!active||INTERIOR.on||typeof ROPE==='undefined'||!ROPE.ok||!ROPE.mesh?.visible)return false
  let drawn=false
  for(let i=0;i<2;i++)if(place(ROPE.hs[i],i,t))drawn=true
  if(ROPE.demo&&place(ROPE.demo.mouse,2,t))drawn=true
  return drawn
 }
 syncRope3.makeMouse=make
 return syncRope3
})()
