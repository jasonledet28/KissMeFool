// The west promenade looks across the river toward the bridge. Distances along
// the span run from the Brooklyn tower toward the second tower, out to sea.
function brooklynBridge(THREE){
 const T=THREE,bridge=new T.Group(),pi=Math.PI,both=[-1,1]
 bridge.name='Brooklyn Bridge'
 const ink=0x343437,shadow=0x635651,clay=0xa37d61,stone=0xccaa83,sand=0xe0bf94,
       cream=0xf5d6a7,steel=0x40555a,green=0x738784,night=0x293941,wire=0x39393b
 const span=67,anchor=20,bay=3.35,wide=7.55,deck=9.2,saddle=23.25
 const x0=-148,z0=-65,bearing=.41,cos=Math.cos(bearing),sin=Math.sin(bearing)
 const bend=18.8,turn=bearing+pi/2,north=-anchor-bend*turn
 // Just beyond the shore anchorage, the elevated approach turns north.
 // Continue both approaches past the far fog plane, even from the pier.
 function at(s,y,w){
  let a=bearing,x=x0-s*cos,z=z0-s*sin
  if(s< -anchor){
   const r=bend,t=-anchor-s,arc=Math.min(t/r,turn),tail=t-r*arc
   a=bearing-arc
   x=x0+anchor*cos+r*(sin-Math.sin(a))+tail*Math.cos(a)
   z=z0+anchor*sin+r*(Math.cos(a)-cos)+tail*Math.sin(a)
  }
  // The harbor surface follows the grade of Seventh. Keep the towers plumb.
  return [x-w*Math.sin(a),y-x*.05-1,z+w*Math.cos(a)]
 }

 // Bake the flat light and the dark linework directly into each section.
 let positions=[],colors=[],indices=[]
 function face(c,...p){
  const start=positions.length/3
  for(const v of p){
   positions.push(...at(...v))
   colors.push(c>>16,(c>>8)&255,c&255)
  }
  for(let i=2;i<p.length;i++)indices.push(start,start+i-1,start+i)
 }
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 function batch(name){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.BufferAttribute(new Uint8Array(colors),3,true))
  geo.setIndex(indices);geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,mat)
  mesh.name=name;mesh.userData.seeFlat=true;bridge.add(mesh)
  positions=[];colors=[];indices=[]
 }
 function block(s,y,w,length,h,width,front,side=front,cap=front){
  const a=s-length/2,b=a+length,l=w-width/2,r=l+width,t=y+h
  face(front,[a,y,l],[a,y,r],[a,t,r],[a,t,l])
  face(front,[b,y,l],[b,y,r],[b,t,r],[b,t,l])
  for(const v of [l,r])face(side,[a,y,v],[b,y,v],[b,t,v],[a,t,v])
  face(cap,[a,t,l],[a,t,r],[b,t,r],[b,t,l])
  face(side,[a,y,l],[a,y,r],[b,y,r],[b,y,l])
 }
 // Wire ribbons at right angles retain their weight both along the shore
 // and through the arches. The short stays meet the outside girders.
 function cable(a,b,r,c){
  const dx=b[0]-a[0],dy=b[1]-a[1],k=r/Math.hypot(dx,dy)
  for(const [x,y,z] of [[dy*k,-dx*k,0],[0,0,r]]){
   const edge=(p,n)=>[p[0]+n*x,p[1]+n*y,p[2]+n*z]
   face(c,edge(a,1),edge(b,1),edge(b,-1),edge(a,-1))
  }
 }
 function flag(s){
  block(s,23.8,0,.106,3.8,.106,ink)
  block(s,27.54,0,.20,.18,.20,cream)
  const lift=[0,.19,.12,-.11,-.04],fold=[0,-.14,.17,.04,-.22]
  function v(j,h){return [s+j*.71,27.28+lift[j]-h,fold[j]]}
  for(let i=0;i<4;i++){
   for(let j=0;j<5;j++){
    const y=j*.31
    face(i<2&&j<3?0x345579:j%2?0xffebca:0xb8443b,v(i,y),v(i+1,y),v(i+1,y+.31),v(i,y+.31))
   }
  }
 }
 function sideJoints(s,y,length,w,rows,c){
  const l=s-length/2,r=s+length/2
  for(let j=0;j<rows;j++){
   const h=y+j*.8,m=s+(j%2?-.61:.61)
   face(c,[l,h,w],[r,h,w],[r,h+.046,w],[l,h+.046,w])
   face(c,[m,h,w],[m+.055,h,w],[m+.055,h+.8,w],[m,h+.8,w])
  }
 }
 function tower(s){
  // The wider granite courses at the waterline also take up the river slope.
  const course=(y,h,w,d,f,g,l)=>block(s,y,0,d,h,w,f,g,l)
  course(-1.6,2.25,17.1,5.95,shadow,ink,clay)
  course(.65,1.08,16.65,5.35,clay,shadow,sand)
  course(1.73,.28,16.9,5.59,cream,stone,cream)
  course(2.01,5.52,15.65,4.38,stone,clay,sand)
  course(7.53,.44,15.96,4.64,sand,clay,cream)
  course(7.97,1.19,15.45,4.18,stone,shadow,sand)
  for(const dir of both){
   sideJoints(s,2.74,4.38,dir*7.85,6,0x88654f)
   for(let i=1;i<=6;i++){
    const y=1.94+i*.8,front=s+dir*2.2
    face(0xac886a,[front,y,-7.8],[front,y,7.8],[front,y+.047,7.8],[front,y+.047,-7.8])
    for(let j=-2;j<=2;j++){
     const w=j*2.96+(i%2?.8:-.48)
     face(0xb39271,[front,y,w],[front,y,w+.075],[front,y-.75,w+.075],[front,y-.75,w])
    }
   }
  }
  const spring=15.82,top=21.64,rise=4.16,radius=2.54,d=1.1
  // Each Gothic arch uses two circular arcs with different centers. The
  // stones turn through the full depth, leaving actual sky in the opening.
  for(const mid of [-bay,bay]){
   for(const half of both){
    function arc(i,trim){
     const r=radius+trim,h=rise+trim,R=(h*h+r*r)/(2*r)
     const a=i/8*Math.atan2(h,R-r)
     return [spring+R*Math.sin(a),mid+half*(r+R*(Math.cos(a)-1))]
    }
    for(let i=0;i<8;i++){
     const p=arc(i,0),q=arc(i+1,0)
     face(shadow,[s-d,...p],[s+d,...p],[s+d,...q],[s-d,...q])
     for(const dir of both){
      const x=s+dir*d
      face(stone,[x,...p],[x,...q],[x,top,q[1]],[x,top,p[1]])
      for(const [width,color] of [[.61,shadow],[.52,i%2?sand:cream],[.12,ink]]){
       const at=x+dir*(.09-width*.08)
       face(color,[at,...p],[at,...q],[at,...arc(i+1,width)],[at,...arc(i,width)])
      }
     }
    }
   }
  }
  for(const col of [-1,0,1]){
   const width=col?wide-bay-radius:2*(bay-radius)
   const mid=col*(wide-width/2)
   block(s,9.16,mid,d*2,top-9.16,width,stone,shadow)
   block(s,top,mid,3.26,1.78,width+.41,stone,clay,sand)
   for(const dir of both){
    const x=s+dir*(d+.10)
    block(x,9.16,mid,.23,12.43,width*.58,sand,clay)
    block(x,9.22,mid-.40,.27,12.23,.102,cream)
    block(x,9.22,mid+.42,.27,12.23,.105,clay)
    for(let j=1;j<15;j++){
     const m=x+dir*.145,l=mid-width*.3,r=mid+width*.3,y=9.06+j*.8
     face(clay,[m,y,l],[m,y,r],[m,y+.043,r],[m,y+.043,l])
    }
   }
   block(s,15.64,mid,2.77,.27,width+.1,cream,clay,sand)
   block(s,9.15,mid,3.14,.59,width+.23,clay,shadow,sand)
   block(s,9.74,mid,3.32,.21,width+.29,cream,stone,sand)
   block(s,23.42,mid,3.58,.22,width+.75,shadow,ink,stone)
   block(s,23.64,mid,3.48,.34,width+.60,sand,clay,cream)
   block(s,23.98,mid,3.19,.15,width+.36,cream,stone,cream)
  }
  course(21.59,.23,15.58,3.08,shadow,ink)
  course(21.82,.39,15.9,3.15,cream,stone,sand)
  course(22.21,.68,15.23,2.59,clay,shadow,sand)
  course(22.89,.28,15.46,2.87,sand,clay,cream)
  flag(s)
 }

 function spanDeck(start,end,count,open){
  const step=(end-start)/count,half=6.45
  for(let i=0;i<count;i++){
   const a=start+step*i,b=a+step,m=(a+b)/2
   face(steel,[a,deck,-half],[a,deck,half],[b,deck,half],[b,deck,-half])
   face(night,[a,deck-.42,-half],[a,deck-.42,half],[b,deck-.42,half],[b,deck-.42,-half])
   for(const v of [-half,half]){
    const strip=(y,h,c)=>face(c,[a,y,v],[b,y,v],[b,y+h,v],[a,y+h,v])
    strip(deck-.54,.16,ink)
    strip(deck-.38,.26,steel)
    strip(deck-.12,.12,green)
    strip(deck+1.14,.18,night)
    strip(deck+1.32,.07,sand)
    if(open){
     cable([a,deck,v],[m,deck+1.21,v],.077,steel)
     cable([m,deck+1.21,v],[b,deck,v],.077,steel)
     cable([a,deck,v],[a,deck+1.21,v],.063,night)
    }else strip(deck,1.14,green)
   }
   // The bend is directly above the cafe. Tie each pair of crossbeams
   // together with longitudinal girders following the same curve as the deck.
   if(!open&&start===north){
    for(const w of [-6.2,-3.1,0,3.1,6.2]){
     const y=deck-.65
     face(steel,[a,y,w],[a,deck-.4,w],[b,deck-.4,w],[b,y,w])
     face(0x52646a,[a,y,w-.115],[a,y,w+.115],[b,y,w+.115],[b,y,w-.115])
    }
    if(i%2===0){
     block(m,deck-.84,0,.2,.41,12.91,steel,0x47585d)
     block(m,deck-.89,0,.34,.06,12.94,0x556a6d,steel)
    }
   }
   if(open&&i%2===0)block(m,deck-.72,0,.27,.2,13.04,night)
  }
 }
 function suspend(a,b,n,height){
  for(const side of both){
   const v=side*6.42
   let prior
   for(let i=0;i<=n;i++){
    const t=i/n,s=a+(b-a)*t,y=height(t)
    if(prior){
     cable(prior,[s,y,v],.178,wire)
     cable([prior[0],prior[1],side*.72],[s,y,side*.72],.124,steel)
    }
    if(i&&i<n&&y>deck+1.43)cable([s,deck+1.25,v],[s,y,v],.057,wire)
    prior=[s,y,v]
   }
  }
 }
 function mainSpan(){
  spanDeck(-anchor,span+35,42,true)
  suspend(0,span,28,t=>saddle-11.42*4*t*(1-t))
  suspend(0,-anchor,8,t=>saddle-12.86*t-4*t*(1-t))
  suspend(span,span+35,14,t=>saddle-12.86*t-5*t*(1-t))
  for(const s of [0,span]){
   for(const dir of both)for(const v of [-6.45,6.45]){
    for(let i=0;i<5;i++){
     const length=6.1+i*3.23
     cable([s,21.97,v],[s+dir*length,deck+1.28,v],.071,steel)
    }
   }
   tower(s)
  }
 }
 function anchorage(s){
  block(s,-1,0,4.02,8.86,14.6,clay,shadow,sand)
  block(s,.15,0,4.56,1,15.06,shadow,ink,stone)
  block(s,1.15,0,4.48,.28,14.96,stone,clay,sand)
  block(s,7.63,0,4.22,.24,14.82,shadow,ink)
  block(s,7.86,0,4.41,.52,14.95,cream,clay,stone)
  block(s,8.38,0,4.05,.8,14.7,stone,shadow)
  for(const v of [-6.56,6.56]){
   block(s,9.17,v,4.08,1.95,1.58,sand,clay,cream)
   block(s,11.12,v,4.32,.22,1.85,cream,stone,cream)
   block(s,1.32,v*1.03,4.32,6.3,1.18,stone,clay,sand)
   if(s<0)sideJoints(s,1.97,4.32,Math.sign(v)*7.38,7,0x88654f)
  }
  if(s>0)return
  // Round blind arcade in the masonry facing the cycle path.
  const front=s-2.07
  for(let j=0;j<9;j++){
   const y=1.44+j*.69
   face(shadow,[front,y,-6.25],[front,y,6.25],[front,y+.045,6.25],[front,y+.045,-6.25])
   for(let w=j%2?-5:-4;w<6;w+=2){
    face(shadow,[front,y,w],[front,y,w+.045],[front,y+.68,w+.045],[front,y+.68,w])
   }
  }
  for(const mid of [-4,0,4]){
   const y=5.12,x=front-.07
   function arch(j,r){return [x,y+Math.sin(j*pi/13)*r,mid+Math.cos(j*pi/13)*r]}
   for(let j=0;j<13;j++){
    face(shadow,[x,y,mid],arch(j,1.26),arch(j+1,1.26))
    const r=j===6?1.96:1.74
    face(j===6?cream:j%2?stone:sand,arch(j,1.26),arch(j+1,1.26),arch(j+1,r),arch(j,r))
   }
   face(shadow,[x,y,mid-1.26],[x,y,mid+1.26],[x,2.18,mid+1.26],[x,2.18,mid-1.26])
   for(const side of both){
    block(x,2.11,mid+side*1.5,.22,3.01,.48,stone,clay)
    block(x,4.91,mid+side*1.5,.32,.22,.7,sand,clay)
   }
   block(x,1.97,mid,.36,.27,3.61,sand,clay)
  }
 }
 mainSpan()
 anchorage(-anchor)
 anchorage(span+35)
 batch('Gothic towers and suspension span')
 spanDeck(-490,north,22,false)
 spanDeck(north,-anchor,20,false)
 for(let s=north;s>-228;s-=23){
  block(s,-1,0,2.28,8.94,7.4,clay,shadow)
  block(s,7.94,0,2.7,.92,11,stone,clay)
 }
 batch('Brooklyn approach')
 spanDeck(span+35,440,18,false)
 for(let s=span+58;s<245;s+=23)block(s,-1,0,1.95,9.7,11.92,clay,shadow)
 batch('Manhattan approach')
 return bridge
}
