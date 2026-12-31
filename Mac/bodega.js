// Authored neighborhood outlines use these uniforms. Keep the fill,
// lettering, graffiti and shadows in their original opaque/detail batches.
const bodegaInkUniforms={
 bodegaWidth:{value:1},bodegaTint:{value:1},bodegaAlpha:{value:.65}
}
function updateBodegaInk({bodegaColor,bodegaOpacity,bodegaWeight}){
 bodegaInkUniforms.bodegaWidth.value=bodegaWeight/100
 bodegaInkUniforms.bodegaTint.value=bodegaColor==='material'?1:0
 bodegaInkUniforms.bodegaAlpha.value=bodegaWeight?bodegaOpacity/100:0
}
function bodegaStrokes(T,group,palette){
 const positions=[],bases=[],colors=[]
 function vertex(x,y,z,bx,by,bz,c){
  positions.push(x,y,z);bases.push(bx,by,bz)
  // Warm yellow becomes ochre, red becomes brick and cooler surfaces stay cool.
  colors.push(c.r*.54,c.g*.48,c.b*.46)
 }
 function finish(){
  if(!positions.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('inkBase',new T.Float32BufferAttribute(bases,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  mat.customProgramCacheKey=()=>'bodegaInk'
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,bodegaInkUniforms,{bodegaDark:{value:new T.Color(palette.ink)}})
   shader.vertexShader='attribute vec3 inkBase; uniform float bodegaWidth; uniform float bodegaTint; uniform vec3 bodegaDark;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mix(inkBase,position,bodegaWidth);')
    .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=mix(bodegaDark,vColor.rgb,bodegaTint);')
   shader.fragmentShader='uniform float bodegaAlpha;\n'+shader.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=bodegaAlpha;')
  }
  const lines=new T.Mesh(g,mat)
  lines.name='Bodega ink';group.add(lines)
 }
 return {vertex,finish}
}

// Montgomery Place at 7th Avenue. Local +Z faces the sidewalk.
// Keep the ink on the surfaces it describes, independent of camera distance.
function bodegaFront(T,w,d,palette,farInk){
 const g=new T.Group(),strokes=bodegaStrokes(T,g,palette)
 const {ink,red:wall,paper:cream,denim:glass,umber:shade,yellow:sun}=palette
 function mesh(geo,x,y,z,color){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial(typeof color==='string'?{color}:{map:color,alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
  m.position.set(x,y,z);g.add(m)
  return m
 }
 // Pen strokes follow a slightly bowed path. Pressure tapers independently
 // of the solid geometry, with blunt starts and fine ends.
 let seed=0
 function pen(x,y,X,Y,z,r,color=ink,base=null,farSteps=0){
  const a=++seed,L=Math.hypot(X-x,Y-y),nx=(y-Y)/L,ny=(X-x)/L
  const p=[],ix=[],steps=Math.min(16,Math.max(3,Math.ceil(L*7)))
  for(let i=0;i<=steps;i++){
   const f=i/steps,u=x+(X-x)*f,v=y+(Y-y)*f
   const offset=r*.27*Math.sin(f*Math.PI)*(Math.sin(a+f*5)+.36*Math.sin(17*f+a))
   const width=r*(1+.21*Math.sin(f*7+a)-.41*f*f)
   for(const q of [offset-width/2,offset+width/2])p.push(u+nx*q,v+ny*q,z)
   const j=i*2
   if(i)ix.push(j-2,j,j-1,j-1,j,j+1)
  }
  if(base){
   const col=new T.Color(base)
   function emit(target,i){
    const j=i*3,k=(i^1)*3
    target.vertex(p[j],p[j+1],z,(p[j]+p[k])/2,(p[j+1]+p[k+1])/2,z,col)
   }
   for(const i of ix)emit(strokes,i)
   // Sample the original pen edges so both tiers share pressure, bends and endpoints.
   const n=Math.min(steps,farSteps)
   if(farInk)for(let i=0;i<n;i++){
    const a=2*Math.round(i*steps/n),b=2*Math.round((i+1)*steps/n)
    for(const j of [a,b,a+1,a+1,b,b+1])emit(farInk,j)
   }
   return
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix)
  return mesh(geo,0,0,0,color)
 }
 function box(x,y,z,a,b,c,col,t=.026,farSteps=0){
  const part=mesh(new T.BoxGeometry(a,b,c),x,y,z,col)
  if(t&&col!==ink){
   const l=x-a/2,r=x+a/2,lo=y-b/2,hi=y+b/2,face=z+c/2+.002
   pen(l,lo,r,lo,face,t,ink,col,farSteps)
   pen(l,lo,l,hi,face,t*.84,ink,col)
   pen(r,hi,r,lo,face,t*.7,ink,col)
   pen(l,hi,l+a*.68,hi,face,t*.55,ink,col,farSteps>2?2:0)
   pen(l+a*.72,hi,r,hi,face,t*.46,ink,col,farSteps>2?2:0)
  }
  return part
 }
 function paint(x,y,z,a,b,fn){
 const c=document.createElement('canvas');c.width=a>3?1024:256;c.height=Math.round(c.width*b/a);let ctx=c.getContext('2d');ctx.scale(c.width/a,c.width/a);ctx.lineCap='round';fn(ctx);let map=new T.CanvasTexture(c);map.anisotropy=4;return mesh(new T.PlaneGeometry(a,b),x,y,z,map)}
 box(0,2.96,-d/2,w-.025,5.92,d,shade,0)
 box(0,3.04,.019,w-.04,5.75,.04,wall,.048)
 box(0,.08,.02,w,.16,.11,shade)
 box(0,5.85,-d/2,w+.1,.22,d+.36,cream,.055,4)
 box(0,5.64,.052,w,.2,.05,shade,0).userData.unshaded=wall
 box(-1.28,6,-.65,.56,.71,.5,wall,.05);box(-1.28,6.34,-.65,.68,.16,.61,wall,.045)
 paint(0,2.93,.064,w,5.7,c=>{
 function line(x,y,u,v,k,col){c.strokeStyle=col;c.lineWidth=k;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2+.007*Math.sin(y*31),(y+v)/2+.009*Math.cos(x*14),u,v);c.stroke()}
 for(let [x,y] of [[.05,2.05],[1.12,.51],[1.68,2.19],[3.29,.29],[.27,5.26],[1.25,5.35],[2.93,5.32],[w-.56,4.27]]){
 line(x,y,x+.43,y+.008,.029,cream);line(x+.14,y+.11,x+.55,y+.113,.023,cream);line(x+.32,y-.018,x+.32,y+.1,.019,cream);line(x+.11,y-.09,x+.11,y+.02,.013,cream)}
 c.strokeStyle=palette.umber;c.lineWidth=.034;c.beginPath();c.moveTo(.15,5.46);c.bezierCurveTo(.45,4.9,.64,5.48,.27,5.44);c.bezierCurveTo(.02,5.42,.96,5.04,.66,5.37);c.stroke()
 for(let j=0;j<26;j++)line(.16+.035*Math.sin(j*9),5.24+j*.01,.94+.035*Math.cos(j*4),5.18+j*.01,.016,palette.clay)
 })
 for(let x of [-.365,-.122,.122,.365].map(v=>v*w)){
 box(x+.06,3.94,.057,.84,.16,.02,shade,0).userData.unshaded=wall
 box(x,4.65,.064,.715,1.27,.045,ink,0)
 box(x,4.62,.092,.625,1.12,.02,glass,0)
 box(x,4.96,.114,.62,.44,.025,cream)
 box(x,4.01,.145,.86,.115,.285,cream,.035,2)
 pen(x-.36,4.02,x-.22,4.024,.29,.012,palette.brown)
 pen(x+.34,4.013,x+.375,4.012,.29,.013)
 box(x,5.64,.116,.13,.23,.19,cream)
 }
 box(0,2.27,.056,w-.04,.96,.024,shade,0).userData.unshaded=wall
 for(let side of [-1,1]){
 const x=side*w*.303,a=w*.31
 box(x,1.43,.079,a,1.55,.06,ink)
 box(x,1.43,.117,a-.09,1.43,.025,glass,0)
 box(x,1.53,.168,a,.045,.07,ink,0)
 box(x,1.42,.17,.046,1.5,.07,ink,0)
 box(x,.65,.16,a+.1,.12,.29,cream,.035,2)
 if(side<0)for(let i=0;i<4;i++)for(let j=0;j<2;j++){
 let X=x+(i-1.5)*.305,Y=.92+j*.84
 box(X,Y,.185,.245,.39,.105,[sun,cream,palette.clay][(i+j)%3],.021)
 box(X,Y,.26,.175,.11,.02,(i+j)%3===1?sun:cream,0)
 box(X,Y+.215,.185,.17,.065,.09,ink,0)}
 else{box(x,1.81,.21,.91,.45,.05,cream,.045);paint(x,1.81,.248,.88,.4,c=>{c.fillStyle=ink;c.font='900 0.31px Nunito';c.textAlign='center';c.fillText('ATM',.44,.31)}).name='Bodega ATM'}
 }
 box(0,1.12,.08,1.1,2.24,.12,ink);box(0,1.11,.151,.92,2.12,.03,palette.pine)
 for(let s of [-1,1])box(.52*s,1.11,.157,.088,2.22,.25,shade)
 box(0,1.48,.184,.56,.78,.05,cream,.048);box(.32,.96,.222,.065,.25,.07,sun)
 box(0,.062,.26,1.18,.12,.54,cream,.036,2)
 pen(-.53,.084,-.17,.082,.534,.009,palette.brown)
 pen(-.11,.081,.23,.083,.534,.008,palette.brown)
 pen(.26,.082,.36,.08,.534,.007,palette.brown)
 for(let side of [-1,1]){
 const face=new T.Shape();face.moveTo(0,0);face.lineTo(.92,0);face.absellipse(0,0,.92,.578,0,Math.PI/2,false);face.closePath()
 const cap=mesh(new T.ShapeGeometry(face),side*(w/2+.043),2.73,0,palette.clay)
 cap.rotation.y=-Math.PI/2;cap.material.side=T.DoubleSide
}
for(let i=0;i<7;i++){
 let a=(i+.5)*Math.PI/14
 box(0,2.73+.58*Math.cos(a),.91*Math.sin(a),w+.08,.074,.226,i<3?palette.sand:i<6?palette.yellow:palette.clay,0).rotation.x=a
 }
 box(0,2.515,.906,w+.09,.49,.106,sun,.045,4)
 box(0,2.315,.49,w,.04,.78,palette.brown,0)
 for(let sign of [-1,1]){
 let a=w*.498*sign
 box(a,2.53,.445,.05,.48,.9,palette.clay)
 box(a*.96,2.08,.41,.045,.05,1.05,ink,0).rotation.x=-.52
 }
 pen(-w/2,2.29,w/2,2.29,.966,.049,ink,sun,4)
 pen(-1.98,2.52,-1.85,2.57,.966,.017,palette.brown)
 pen(-1.94,2.48,-1.89,2.5,.966,.011)
 pen(1.86,2.42,1.99,2.41,.966,.014)
 box(0,2.27,.901,w+.08,.062,.085,ink,0)
 for(let i=-2;i<=2;i++)for(let j=0;j<7;j++){
 let a=(j+.5)*Math.PI/14
 box(i*(w/4+.025),2.73+.643*Math.cos(a),.953*Math.sin(a),i%2===0?.033:.014,.025,.213,i===0?sun:i%2===0?ink:palette.brown,0).rotation.x=a
 }
 const sign=paint(0,2.54,.965,3.4,.56,c=>{c.fillStyle=ink;c.font='1000 0.51px Nunito';c.textAlign='center';[...'BODEGA'].forEach((l,i)=>{c.save();c.translate(.39+i*.52,.46);c.rotate(.046*Math.sin(i*4));c.strokeStyle=ink;c.lineWidth=.026;c.strokeText(l,0,0);c.fillText(l,0,0);c.restore()})})
 sign.name='Bodega lettering'
 for(let j=0;j<18;j++){
 let x=2.13*Math.sin(24*j),z=1.26+.35*Math.sin(j*7)
 box(x,-.008,z,.016+j%3*.012,.002,.02,palette.umber,0)
 }
 for(let i=0;i<4;i++){
 const x=(i-1.5)*w*.244
 box(x,4.724,.136,.635,.045,.037,ink,0)
 if(i===1||i===3){
 box(x,4.22,.14,.25,.21,.044,palette.clay)
 for(let k=-1;k<2;k++)box(x+k*.096,4.4,.144,.091,.185,.025,palette.green,.015).rotation.z=-.67*k
 }else box(x-.15,4.36,.124,.085,.32,.009,palette.blue,0).rotation.z=-.56
 box(x+.08,3.882,.083,.84,.10,.02,shade,0).userData.unshaded=wall
}
 for(let i=0;i<6;i++){
  const x=-2.11+i*.72
  const m=pen(x,0,x+.57+.09*Math.sin(i*12),.007,0,.014,palette.brown)
  m.rotation.x=-Math.PI/2;m.position.set(0,-.009,1.62)
 }

 return finishBodega(T,g,strokes,d)
}

// Both tiers share the same world-shadow and ink controls.
function finishBodega(T,g,strokes,d){
 // Batch the colored faces and strokes once. Keep textured lettering separate.
 const xyz=[],rgb=[],unshaded=[],point=new T.Vector3()
 for(const m of [...g.children]){
  if(m.material.map)continue
  m.updateMatrix()
  const {index,attributes:{position}}=m.geometry
  const base=m.userData.unshaded?new T.Color(m.userData.unshaded):m.material.color
  const count=index?index.count:position.count
  for(let j=0;j<count;j++){
   point.fromBufferAttribute(position,index?index.getX(j):j).applyMatrix4(m.matrix)
   xyz.push(point.x,point.y,point.z);rgb.push(...m.material.color.toArray());unshaded.push(...base.toArray())
  }
  if(m.material.side===T.DoubleSide)for(let j=xyz.length-3,n=j-3*count;j>n;j-=3){
   xyz.push(xyz[j],xyz[j+1],xyz[j+2]);rgb.push(...m.material.color.toArray());unshaded.push(...base.toArray())
  }
  g.remove(m);m.geometry.dispose();m.material.dispose()
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setAttribute('unshaded',new T.Float32BufferAttribute(unshaded,3))
 const facade=new T.MeshBasicMaterial({vertexColors:true})
 globalThis.worldShadows?.bind(facade,'faces')
 g.add(new T.Mesh(geometry,facade))
 strokes.finish()
 g.position.z=d/2
 return g
}
// One near-detail street mesh and one contact-shadow mesh per shop.
// Bake the local ink rims into reversed triangles. No extra world pass.
function bodegaProps(T,group,palette){
 const ink=palette.ink,strokes=bodegaStrokes(T,group,palette),positions=[],rgb=[],unshaded=[],shade=[]
 let ox,oz,co,si
 function start(x,z,w,d,yaw=0){
  ox=x;oz=z;co=Math.cos(yaw);si=Math.sin(yaw)
  const point=a=>[x+.049+w*Math.cos(a),.008,z-.024+d*Math.sin(a)]
  for(let i=0;i<14;i++)shade.push(x+.049,.008,z-.024,...point((i+1)*Math.PI/7),...point(i*Math.PI/7))
 }
 // Use the same displacement for coincident vertices so each contour closes.
 function draw(geo,x,y,z,c,t=.012){
  const p=geo.attributes.position,n=geo.attributes.normal,idx=geo.index
  const col=new T.Color(c),size=new T.Vector3()
  geo.computeBoundingBox();geo.boundingBox.getSize(size)
  const fill=[],rim=[]
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),d=p.getZ(i)
   const wiggle=Math.sin(12*(x+a)+7*(y+b)+9*(z+d))+Math.sin(17*(x-a)+21*(b-y)-14*d)*.52
   const r=t*(1+.19*wiggle)
   const X=x+a,Y=y+b+t*.13*wiggle,Z=z+d
   fill.push(ox+co*X+si*Z,Y,oz+co*Z-si*X)
   if(t){
    const dx=2*r*a/size.x,dz=2*r*d/size.z
    rim.push(ox+co*(X+dx)+si*(Z+dz),Math.max(.001,Y+2*r*b/size.y),oz+co*(Z+dz)-si*(X+dx))
   }
  }
  const at=i=>idx?idx.getX(i):i
  for(let i=0;i<(idx?idx.count:p.count);i+=3){
   const j=at(i),light=-n.getX(j)*.76+n.getY(j)*.64+n.getZ(j)*.32
   const v=c===ink?1:light<-.08?.59:light<.14?.8:1
   for(let k=0;k<3;k++){
    const q=3*at(i+k)
    positions.push(fill[q],fill[q+1],fill[q+2]);rgb.push(col.r*v,col.g*v,col.b*v);unshaded.push(col.r,col.g,col.b)
   }
   if(t)for(let k=2;k>=0;k--){
    const q=3*at(i+k)
    strokes.vertex(rim[q],rim[q+1],rim[q+2],fill[q],fill[q+1],fill[q+2],col)
   }
  }
 }
 const cyl=(x,y,z,r,h,c,t,b=r,axis)=>{const g=new T.CylinderGeometry(r,b,h,r<.02?6:r<.12?10:16);if(axis==='x')g.rotateZ(-Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);return draw(g,x,y,z,c,t)}
 // Domes meet solid collars. The fruit in the bottom rows sits in the
 // crate. Keep the visible overhang but skip the hidden underside.
 const ball=(x,y,z,r,h,c,t,cap=false)=>draw(
  new T.SphereGeometry(r,r>.19?16:12,cap?4:7,0,Math.PI*2,0,cap?1.84:Math.PI).scale(1,h/r,1),x,y,z,c,t)
 const box=(x,y,z,w,h,d,c,t)=>draw(new T.BoxGeometry(w,h,d),x,y,z,c,t)
 const line=(p,r,c=ink)=>draw(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),p.length<=3?2:p.length*2,r,4,false),0,0,0,c,0)
 start(-3.35,.66,.435,.35)
 cyl(0,.449,0,.327,.838,palette.denim,.021,.263)
 cyl(0,.038,0,.271,.051,palette.pine,.011)
 ball(0,.878,0,.354,.159,palette.blue,.016,true)
 cyl(0,.854,0,.362,.055,palette.denim,.014)
 for(let k=0;k<10;k++){
  const a=k*.628+.02,ys=[.14+.03*Math.sin(k*7),.32,k%2?.71:.51]
  line(ys.map(y=>[(.265+.077*y)*Math.sin(a),y,(.265+.077*y)*Math.cos(a)]),.009)
 }
 line([[-.232,.642],[-.13,.6],[-.04,.65],[-.014,.716],[-.079,.691],[-.086,.603],[-.026,.581],[.121,.69],[.197,.661]].map(([x,y])=>[x,y,Math.sqrt((.278+.077*y)**2-x*x)]),.015,palette.ink)
 start(-2.1,1.30,.352,.289)
 const red=palette.red
 cyl(0,.335,0,.181,.574,red,.026)
 cyl(0,.052,0,.243,.074,red,.022)
 ball(0,.621,0,.201,.142,red,.021,true)
 cyl(0,.61,0,.217,.073,red,.019)
 line([[-.14,.552,.118],[-.06,.544,.173],[.051,.551,.179],[.131,.546,.13]],.009)
 line([[-.088,.703,.116],[-.072,.716,.112],[-.043,.725,.108]],.008,palette.sand)
 cyl(0,.787,0,.068,.074,red,.019)
 for(const sign of [-1,1]){
  cyl(sign*.194,.426,0,.092,.142,palette.red,.017,.092,'x')
  cyl(sign*.263,.426,0,.106,.049,red,.018,.106,'x')
  cyl(sign*.302,.426,0,.045,.036,palette.umber,.008,.045,'x')
 }
 cyl(0,.372,.178,.078,.048,red,.017,.078,'z')
 cyl(0,.372,.207,.038,.022,palette.umber,.007,.038,'z')
 start(3,.62,.875,.52,-.106)
 box(0,.274,0,1.29,.525,.766,palette.umber,.009)
 for(let j=0;j<3;j++){
  const y=.109+j*.189
  for(const s of [-1,1]){
   box(0,y,.434*s,1.43,.169,.072,[palette.clay,palette.yellow,palette.sand][j],.012)
   box(.674*s,y,0,.071,.17,.784,palette.clay,.011)
  }
  for(const x of [-.61,.61])cyl(x,y,.478,.014,.011,ink,0,.014,'z')
  const x=[-.49,.18,-.26][j]
  line([[x,y+.018,.475],[x+.128,y+.021,.475],[x+.29,y+.014,.475]],.006,palette.umber)
 }
 for(let row=0;row<3;row++)for(let i=0;i<(row===2?3:4);i++){
  const x=(i-(row===2?1:1.5))*.314,z=[.189,-.165,.012][row],y=(row===2?.787:.578)+.015*Math.sin(i*4+row)
  ball(x,y,z,.162,.156,[palette.clay,palette.clay,palette.yellow][(row+i)%3],.018,row!==2)
 }
 function add(name,coords,opts,colors){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  if(colors)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial(opts))
  if(colors)geo.setAttribute('unshaded',new T.Float32BufferAttribute(unshaded,3))
  globalThis.worldShadows?.bind(mesh.material,colors?'faces':'contact')
  mesh.name=name;group.add(mesh)
 }
 strokes.finish()
 add('Bodega street props',positions,{vertexColors:true},rgb)
 add('Bodega contact shadows',shade,{color:palette.ink,transparent:true,opacity:.36,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}

// From across the block, keep the projecting roof, chimney, sills, step
// and awning. Recessed detail becomes a handful of flat color planes.
// Reuse the actual hand-lettered sign through the district distance blend.
function bodegaDistant(T,w,d,palette,near,g,strokes){
 const {ink,red:wall,paper:cream,denim:glass,umber:shade,yellow:sun}=palette
 function part(x,y,z,a,b,depth,color,base){
  const geo=depth?new T.BoxGeometry(a,b,depth):new T.PlaneGeometry(a,b)
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
  m.position.set(x,y,z);g.add(m)
  if(base)m.userData.unshaded=base
  return m
 }
 part(0,2.96,-d/2,w-.025,5.92,d,shade)
 part(0,3.04,.039,w-.04,5.75,0,wall)
 part(0,.08,.075,w,.16,0,shade)
 part(0,5.85,-d/2,w+.1,.22,d+.36,cream)
 part(0,5.64,.077,w,.2,0,shade,wall)
 part(-1.28,6,-.65,.56,.71,.5,wall)
 part(-1.28,6.34,-.65,.68,.16,.61,wall)
 for(const u of [-.365,-.122,.122,.365]){
  const x=w*u
  part(x+.06,3.92,.085,.84,.19,0,shade,wall)
  part(x,4.65,.086,.715,1.27,0,ink)
  part(x,4.62,.105,.625,1.12,0,glass)
  part(x,4.96,.127,.62,.44,0,cream)
  part(x,4.01,.145,.86,.115,.285,cream)
 }
 part(0,2.27,.068,w-.04,.96,0,shade,wall)
 for(const side of [-1,1]){
  const x=side*w*.303,a=w*.31
  part(x,1.43,.109,a,1.55,0,ink)
  part(x,1.43,.13,a-.09,1.43,0,glass)
  part(x,1.53,.205,a,.045,0,ink)
  part(x,1.42,.206,.046,1.5,0,ink)
  part(x,.65,.16,a+.1,.12,.29,cream)
  if(side>0)part(x,1.81,.235,.91,.45,0,cream)
  else for(let i=0;i<4;i++)for(let j=0;j<2;j++)
   part(x+(i-1.5)*.305,.92+j*.84,.238,.245,.39,0,[sun,cream,palette.clay][(i+j)%3])
 }
 part(0,1.12,.14,1.1,2.24,0,ink)
 part(0,1.11,.166,.92,2.12,0,palette.pine)
 for(const side of [-1,1])part(.52*side,1.11,.282,.088,2.22,0,shade)
 part(0,1.48,.21,.56,.78,0,cream)
 part(0,.062,.26,1.18,.12,.54,cream)
 // Three chords give the wraparound awning its depth and stepped colors.
 for(let i=0;i<3;i++){
  const a=i*Math.PI/6,b=a+Math.PI/6
  const y=.58*(Math.cos(a)+Math.cos(b))/2,z=.91*(Math.sin(a)+Math.sin(b))/2
  const dy=.58*(Math.cos(a)-Math.cos(b)),dz=.91*(Math.sin(b)-Math.sin(a))
  part(0,2.73+y,z,w+.08,.074,Math.hypot(dy,dz)+.01,[palette.sand,sun,palette.clay][i]).rotation.x=Math.atan2(dy,dz)
 }
 part(0,2.515,.906,w+.09,.49,.106,sun)
 part(0,2.315,.49,w,.04,.78,palette.brown)
 part(0,2.27,.944,w+.08,.062,0,ink)
 for(const name of ['Bodega lettering','Bodega ATM'])g.add(near.getObjectByName(name).clone())
 return finishBodega(T,g,strokes,d)
}

// B88 keeps its existing parcel, mural and market interaction. All fixtures
// move, turn and disappear along with the parcel via registerBuilding.
function bodegaLot(T,parent,w,d,palette){
 const far=new T.Group(),farInk=bodegaStrokes(T,far,palette)
 const near=bodegaFront(T,w,d,palette,farInk)
 bodegaDistant(T,w,d,palette,near,far,farInk)
 const props=new T.Group(),s=w/8.25
 props.scale.setScalar(s);props.position.set(0,-.012,.22)
 bodegaProps(T,props,palette)
 near.add(props)
 parent.add(near,far)
}
function bodegaSolids(l){
 const s=l.fw/8.25
 return [
  [-3.35*s,.22+.66*s,{r:.37*s}],
  [-2.1*s,.22+1.3*s,{r:.305*s}],
  [3*s,.22+.62*s,{hx:(l.nz?.76:.54)*s,hz:(l.nz?.54:.76)*s}],
  [0,.26,{hx:l.nz?.59:.27,hz:l.nz?.27:.59}]
 ].map(([u,v,shape])=>({
  x:l.x+l.nx*(l.dep/2+v)+l.nz*u,
  z:l.z+l.nz*(l.dep/2+v)-l.nx*u,...shape
 }))
}
function bodegaApproach(){
 const l=lots.find(o=>o.editId==='B88'&&!o.editHidden)
 if(!l)return null
 const fx=l.x+l.nx*l.dep/2,fz=l.z+l.nz*l.dep/2
 // Look along the block from Montgomery Place, avoiding news boxes and trees.
 for(const [u,v] of [[-3.65,2],[-3.1,1.85],[-2.6,2],[3,2],[0,1.8],[0,4.5]]){
  const x=fx+l.nx*v+l.nz*u,z=fz+l.nz*v-l.nx*u
  if(!blocked(x,z,.4))return {x,z,yaw:Math.atan2(x-fx,z-fz),pitch:.115}
 }
 return null
}
