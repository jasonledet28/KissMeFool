// Kids 09, Nell. The wheel axles, the doll's seat and the pull cord are
// independent of the sweater. Keep the cart on the ground even during Hop.
function makeNellToy(root){
 const toy=group(root),card=group(toy),rider=group(toy),spools=[]
 toy.name='Nell · pull toy'
 card.name='Painted cardboard chameleon'
 rider.name='Passenger'
 const kraft=0xcf995e,cut=0x925931,tape=0xf9d99a,green=0x89b957,lime=0xadcb66,marker=0x53843c
 const pink=0xf55e9f,hair=0xffcc53,skin=0xf9c196
 // Keep the artist's cardboard pattern in sketch coordinates. Draw on
 // both cut faces, with a real edge, four wheels and a saddle between.
 const pt=(x,y,z=0)=>V(x-54,309-y,z)
 const tint=(mesh,id)=>{paintMesh(mesh,id);return mesh}
 function panel(p,id,c,points,depth,z=0){
  const shape=new T.Shape()
  for(const seg of points){
   const [a,b,c,d,e,f]=seg
   if(seg.length===6)shape.bezierCurveTo(a-54,309-b,c-54,309-d,e-54,309-f)
   else if(seg.length===4)shape.quadraticCurveTo(a-54,309-b,c-54,309-d)
   else if(seg===points[0])shape.moveTo(a-54,309-b)
   else shape.lineTo(a-54,309-b)
  }
  const geo=depth?new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:7}):new T.ShapeGeometry(shape)
  return tint(add(p,new T.Mesh(geo,mat(c)),0,0,z-depth/2),id)
 }
 function stroke(p,id,c,r,z,...coords){
  const points=coords.map(v=>pt(...v,z))
  tint(points.length===2?rod(p,c,r,...points,r,5):path(p,c,r,points,points.length*2),id)
 }
 function spot(p,id,c,x,y,z,w,h=w,d=w){
  return tint(egg(p,c,x-54,309-y,z,w,h,d,14),id)
 }
 // Bake the fixed panels and marker marks into one draw per rigid part.
 // Leave the shared hand material, axles and ponytail on their own pivots.
 function join(p){
  const xyz=[],colors=[],indices=[],v=V()
  for(const m of p.children.slice()){
   if(!m.isMesh||m.material!==toon)continue
   const g=m.geometry,a=g.attributes.position,offset=xyz.length/3
   m.updateMatrix()
   for(let i=0;i<a.count;i++)v.fromBufferAttribute(a,i).applyMatrix4(m.matrix).toArray(xyz,xyz.length)
   colors.push(...g.attributes.pigment.array)
   for(let i=0;i<(g.index?.count??a.count);i++)indices.push(offset+(g.index?g.index.getX(i):i))
   p.remove(m);g.dispose()
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('pigment',new T.Uint8BufferAttribute(colors,4,true))
  g.setIndex(indices)
  p.add(new T.Mesh(g,toon))
 }
 panel(card,211,kraft,[[68,275],[82,284,98,273],[120,258,97,230,86,247],[81,258,92,258],[99,257,96,250],[105,259,94,265],[71,272,69,236,91,233],[124,228,132,283,82,293],[68,290]],9)
 panel(card,212,kraft,[[22,262],[33,253],[42,253],[44,260],[75,261],[74,254],[85,267],[82,296],[23,296]],29)
 panel(card,213,kraft,[[-3,255],[14,240],[37,240],[41,264],[31,273],[1,270]],33)
 // Wrap the marker over the front fold and around the flat nose.
 for(const [a,b] of [[-12,-5],[-5,4],[4,12]]){
  tint(rod(card,green,3.9,pt(-.2,260,a),pt(.8,263,b)),213)
 }
 stroke(card,213,ink,1,0,[-1.7,264],[-.8,266])
 stroke(card,184,0xe65637,1.6,0,[5,262],[-9,265],[-15,262])
 stroke(card,184,0xe65637,1.5,0,[-9,265],[-14,269])
 for(const side of [-1,1]){
  const z=side*14.8,h=side*16.8
  stroke(card,211,green,2.5,side*3.9,[85,285],[103,276],[113,260],[111,249],[105,241])
  stroke(card,211,marker,.85,side*6.25,[92,283],[109,270],[111,257])
  stroke(card,212,ink,1,z,[23,265],[78,268],[84,267])
  panel(card,212,green,[[27,272],[48,269],[47,271],[60,269],[58,271],[80,269],[77,274],[82,272],[78,278],[81,278],[76,286],[59,285],[61,283],[44,286],[45,284],[27,287],[30,282],[26,282]],0,z)
  for(const x of [30,36,54,68])stroke(card,212,lime,1.25,z,[x,284],[x+10,272])
  for(const x of [37,42,51,71])stroke(card,212,marker,.9,z,[x,284],[x+8,275])
  panel(card,214,tape,[[60,262],[69,262],[69,282],[66,280],[63,282],[60,280]],.6,side*15.65)
  stroke(card,214,cut,.65,side*16,[61,267],[68,267])
  stroke(card,212,ink,.95,z,[24,290],[82,290])
  for(let x=25;x<78;x+=6)stroke(card,212,cut,.72,z,[x,295],[x+3,291],[x+6,295])
  panel(card,213,green,[[0,256],[19,251],[19,253],[33,247],[32,251],[36,249],[35,256],[37,255],[34,262],[28,266],[27,264],[15,265],[16,263],[2,264]],0,h)
  for(const x of [5,11,19,26])stroke(card,213,lime,1.24,h,[x,261],[x+8,254])
  for(const x of [24,28])stroke(card,213,marker,.95,h,[x,262],[x+8,254])
  stroke(card,213,ink,1.1,side*18,[1,261],[11,262],[20,258])
  spot(card,213,ink,4,257,side*17,1.5)
  spot(card,214,paper,18,245,side*16,11,11,8)
  spot(card,214,ink,12,246,side*22,4.7,4.3,2)
  for(const x of [51,73]){
   panel(card,215,kraft,[[x-1,278],[x+6,273],[x+12,285],[x+4,291],[x-5,290],[x+3,284]],3,side*17)
   spot(card,215,tape,x+3,278,side*18.6,1.8)
  }
  for(const x of [32,71]){
   const wheel=group(toy,x-54,10,side*18)
   wheel.name='Spool wheel'
   tint(rod(wheel,0x567985,10,V(0,0,-4),V(0,0,4),10,24),side<0?216:218)
   tint(rod(wheel,tape,4,V(),V(0,0,4.8*side),4,16),217)
   tint(rod(wheel,ink,.8,V(-2,-1,5*side),V(2,1,5*side)),217)
   join(wheel);spools.push(wheel)
  }
 }
 const eyelet=pt(32,275,17.5)
 spot(card,215,gold,32,275,16,4.4,4.4,2.5)
 // The dress straddles the folded box. Keep its bottom on the seat while
 // the ponytail trails the passenger and the wheels turn below her.
 tint(rod(rider,pink,18,pt(58,261),pt(58,239),6,20),211)
 tint(rod(rider,pink,6,pt(58,239),pt(58,220),7,16),211)
 tint(rod(rider,paper,16.1,pt(58,257),pt(58,255),15,20),211)
 tint(rod(rider,paper,6.8,pt(58,240),pt(58,237),6.4,16),211)
 tint(rod(rider,skin,3.7,pt(58,223),pt(58,212)),212)
 spot(rider,212,skin,55,203,0,15.5,15.5,15)
 spot(rider,213,hair,56,195,0,17,11,16)
 spot(rider,213,hair,65,204,0,9,14,15)
 for(const side of [-1,1]){
  spot(rider,212,ink,42.5,206,side*8.5,1.85,2.5,1.7)
  spot(rider,214,paper,58,210,side*14,2.3)
  tint(rod(rider,skin,3.2,pt(48,257,side*14),pt(48,275,side*18)),214)
  spot(rider,215,pink,46,275,side*18,7,4,4)
  stroke(rider,214,skin,3,side*8,[58,225],[52,237],[36,244])
  const wrist=group(rider,36-54,309-244,side*8)
  wrist.rotation.z=-1.15;wrist.scale.setScalar(.34)
  syncPeople3.openHand(wrist,214)
 }
 tint(path(rider,ink,.95,[pt(42.1,210,-6),pt(41.8,212),pt(42.1,210,6)],9),212)
 const pony=group(rider,18,112,0)
 spot(rider,214,pink,72,197,0,5)
 panel(pony,213,hair,[[49,310],[57,286,73,302,71,319],[71,328,80,327],[73,339,63,329],[59,325,59,316],[59,307,52,316]],10)
 join(pony);join(rider);join(card)
 toy.scale.setScalar(.9)
 // Deform one tube so the grip and brass eyelet are exact endpoints
 // through every pose, including hops and changes of heading.
 const count=12,sides=6
 const cord=tint(add(root,new T.Mesh(new T.CylinderGeometry(1,1,1,sides,count,true),mat(ink))),184)
 cord.name='Pull cord';cord.frustumCulled=false
 const pos=cord.geometry.attributes.position,end=V(),axis=V(),across=V(),up=V(),center=V()
 pos.setUsage(T.DynamicDrawUsage)
 return function tow(localHand,distance,t){
  const move=ease(distance)
  toy.position.set(207-2*move,0,-88-4*move)
  toy.rotation.y=.34+.16*move
  pony.rotation.z=move*.2*sin(t*TAU*2-.7)
  for(const wheel of spools)wheel.rotation.z=move*t*TAU*3
  toy.updateMatrix()
  end.copy(eyelet).applyMatrix4(toy.matrix)
  axis.subVectors(end,localHand)
  across.set(-axis.z,0,axis.x).normalize()
  const sag=mix(16,12,move)
  for(let j=0;j<=count;j++){
   const u=j/count
   center.lerpVectors(localHand,end,u)
   center.y-=4*sag*u*(1-u)
   axis.y=end.y-localHand.y-4*sag*(1-2*u)
   up.crossVectors(axis,across).normalize()
   for(let i=0;i<=sides;i++){
    const a=TAU*i/sides,r=1.4*cos(a),q=1.4*sin(a)
    pos.setXYZ(j*(sides+1)+i,center.x+r*across.x+q*up.x,center.y+q*up.y,center.z+r*across.z+q*up.z)
   }
  }
  pos.needsUpdate=true
 }
}
