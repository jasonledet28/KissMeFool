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
