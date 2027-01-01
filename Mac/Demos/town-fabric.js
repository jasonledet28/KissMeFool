// Surface tools shared by the team jerseys, Ollie's tee and the
// knitted hat. Each item keeps its own pivot and saved artwork.
const townFabric=(()=>{
 const dye=(m,id)=>{paintMesh(m,id);return m}
 function ring(parent,tag,col,rows,point,n=56){
  const pos=[],idx=[]
  for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
   pos.push(...point(rows[j],i*TAU/n).toArray())
   if(j){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    idx.push(a,b,a+n,a+n,b,b+n)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(idx)
  return dye(add(parent,new T.Mesh(geo,mat(col))),tag)
 }
 function seam(parent,tag,col,r,point){
  const pts=Array.from({length:64},(_,i)=>point(i*TAU/64))
  const curve=new T.CatmullRomCurve3(pts,true)
  dye(add(parent,new T.Mesh(new T.TubeGeometry(curve,64,r,7,true),mat(col))),tag)
 }
 // Use the original ink on a single curved surface. Avoid side walls,
 // thickness or duplicate outlines on the printed marks.
 function print(parent,tag,name,image,point){
  const n=28,m=18,pos=[],uv=[],idx=[]
  for(let y=0;y<=m;y++)for(let x=0;x<=n;x++){
   const u=x/n,v=y/m
   pos.push(...point(u-.5,v-.5).toArray());uv.push(u,v)
   const p=y*(n+1)+x
   if(y&&x)idx.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  const texture=new T.Texture(image);texture.needsUpdate=true
  const shader=new T.ShaderMaterial({side:T.DoubleSide,
   uniforms:{artwork:{value:texture},code:{value:(tag+24)/255}},
   vertexShader:'varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 t;uniform sampler2D artwork;uniform float code;void main(){vec4 c=texture2D(artwork,t);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb,code);}'})
  add(parent,new T.Mesh(geo,shader)).name=name
 }
 return {dye,ring,seam,print}
})()

// Keep the original pair of dancing beets on the rounded tee.
function makeDeeShirt(p,print){
 const {ring}=townFabric
 p.mesh=new T.Group()
 const tee=group(p.mesh,p.origin.x,p.origin.y,0)
 const cut=([y,w,z],a)=>V(w*sin(a),y+3*sin(a)**2,z*cos(a))
 const rows=[[-30,0,0],[-30,46,34],[-24,46,34],[-22,46,34],
  [0,45.5,32],[32,44,31],[60,40,29],[67,38,24],[72,32,18],[73,0,0]]
 for(let i=1;i<rows.length;i++)
  ring(tee,209,i===3?0x241d17:paper,[rows[i-1],rows[i]],cut,64).name='body'
 p.radius=32;p.tag=209
 p.zAt=x=>32*Math.sqrt(max(0,1-((x-p.origin.x)/45.5)**2))
 townFabric.print(tee,209,'shirt_print',print.image,(u,v)=>{
  const x=u*63,y=29.12+v*59
  const w=y<32?45.5-1.5*y/32:44-4*(y-32)/28
  const z=y<32?32-y/32:31-2*(y-32)/28
  return V(x,y,z*Math.sqrt(1-(x/w)**2)+.56)
 })
}

// Kit and Spritz share one striped tee. Each band follows the same
// cross-sections all the way around, including the fine stitched hem.
function makeTownStripedTee(torso,apron,spots){
 const {ring,print,dye}=townFabric
 const tee=group(torso.mesh=new T.Group(),torso.origin.x,torso.origin.y,0)
 const width=apron?53:51,tag=apron?208:221
 torso.radius=34;torso.tag=tag
 torso.zAt=x=>34*Math.sqrt(max(0,1-((x-torso.origin.x)/width)**2))
 const shape=([y,r,z],a)=>V(r*sin(a),y+3.6*sin(a)**2,z*cos(a))
 const rows=apron?
  [[-29,0,0],[-29,53,34],[-24,53,34],[-22,53,34],
   [-9,53,34],[-1,53,34],[11,52,34],[19,51.5,34],
   [31,50,33],[39,49,33],[51,47,32],[59,46,31],
   [67,43,28],[73,37,24],[74,0,0]]:
  [[-23,0,0],[-23,51,32],[-17,51,33],[-15,51,33],
   [-4,51,33],[4,51,34],[16,50.5,34],[24,50,34],
   [36,49,33],[44,48,32],[56,46,31],[64,44,30],
   [70,42,28],[76,35,25],[78,0,0]]
 for(let i=1;i<rows.length;i++){
  const band=i>=5&&i<=11&&i%2
  const color=band?0xccc8c1:i===3?0x241d17:paper
  ring(tee,tag,color,[rows[i-1],rows[i]],shape,48).name=band?'shirt_stripes':'body'
 }
 if(!apron)return
 // Fit the saved bib, rivets and straps to the same curved front.
 // The straps continue up under the can. Keep the speckles separate.
 const face=(x,y,lift)=>{
  const h=clamp(y-3.6*(x/50)**2,-29,72)
  let i=2
  while(rows[i][0]<h)i++
  const [lo,w,d]=rows[i-1],[hi,r,z]=rows[i],v=(h-lo)/(hi-lo)
  return V(x,y,lift+mix(d,z,v)*Math.sqrt(max(0,1-(x/mix(w,r,v))**2)))
 }
 print(tee,tag,'apron',apron.image,(u,v)=>face(u*87,22.87+v*108.5,1.2))
 print(tee,tag,'paint_spots',spots.image,(u,v)=>face(8.75+u*49.5,4.62+v*39,1.94))
 // The two waist ties loop around from the bib before knotting at the back.
 const tie=group(tee)
 tie.name='apron_ties'
 const at=a=>V(52.4*sin(a),17-5*cos(a),-35*cos(a))
 for(const s of [-1,1]){
  const cord=Array.from({length:28},(_,i)=>at(s*i*.095))
  dye(path(tie,0x241d17,1.62,cord,40),tag)
  dye(path(tie,0x241d17,1.48,[V(s*12,18,-34.4),V(0,12,-36),V(-s*6,6,-35.7),V(-s*11,s>0?-7:1,-35)],20),tag)
 }
}
