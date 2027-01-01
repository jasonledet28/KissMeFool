// Catie-04. In local space the spine is on the left and the reader is at +Z.
// The caller owns the cover texture. Its artwork includes the face of the band.
function makeCatieBook(T,coverTexture){
 const book=new T.Group(),ink='#2b221d',grey='#b6b2ad'
 book.name="Catie’s sketchbook"
 const points=[],colors=[]
 function triangle(a,b,c,color){
  const tint=new T.Color(color)
  points.push(...a,...b,...c)
  for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
 }
 function quad(a,b,c,d,color){
  triangle(a,b,c,color)
  triangle(c,d,a,color)
 }
 // Keep the corners gently rounded. The fore edge is softer than the spine.
 function rim(x0,x1,z,r){
  const loop=[]
  for(let i=0;i<4;i++){
   const radius=i===0||i===3?r*.56:r
   const x=i===0||i===3?x0+radius:x1-radius
   const v=(i<2?-1:1)*(z-radius)
   for(let j=0;j<=3;j++){
    const a=(i-2+j/3)*Math.PI/2
    loop.push([x+radius*Math.cos(a),v+radius*Math.sin(a)])
   }
  }
  return loop
 }
 function edge(loop,lo,hi,color){
  loop.forEach(([x,z],i)=>{
   const [u,v]=loop[(i+1)%loop.length]
   quad([x,lo,z],[x,hi,z],[u,hi,v],[u,lo,v],color)
  })
 }
 function face(loop,y,color){
  loop.forEach(([x,z],i)=>{
   const [u,v]=loop[(i+1)%loop.length]
   triangle([0,y,0],[u,y,v],[x,y,z],color)
  })
 }
 const board=rim(-.425,.425,.285,.029)
 edge(board,0,.009,ink)
 edge(board,.009,.016,'#877f77')
 face(board,.016,ink)
 const paper=rim(-.405,.412,.274,.024)
 edge(paper,.016,.032,'#e1cba9')
 edge(paper,.032,.035,'#8b7761')
 edge(paper,.035,.051,'#fff1d4')
 edge(paper,.051,.054,'#a89073')
 edge(paper,.054,.067,'#f2dfc0')
 edge(board,.067,.073,ink)
 edge(board,.073,.081,grey)
 edge(board,.081,.087,ink)
 face(board,.087,ink)
 // Cloth binding on the left and the black elastic returning under both boards.
 edge(rim(-.425,-.393,.282,.009),.016,.067,ink)
 quad([-.4255,.018,-.268],[-.4255,.018,.267],[-.4255,.064,.267],[-.4255,.064,-.268],'#746d67')
 for(const s of [-1,1]){
  const z=.2855*s
  quad([.332,0,z],[.332,.087,z],[.366,.087,z],[.366,0,z],ink)
 }
 // The woven bookmark bends down from the middle of the page block.
 quad([-.248,.035,.273],[-.218,.035,.273],[-.226,.006,.317],[-.257,.006,.315],ink)
 quad([-.257,.006,.315],[-.226,.006,.317],[-.249,.005,.375],[-.281,.005,.364],ink)
 function add(name,geometry,options){
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial(options))
  mesh.name=name
  book.add(mesh)
  return mesh
 }
 const block=new T.BufferGeometry()
 block.setAttribute('position',new T.Float32BufferAttribute(points,3))
 block.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 add('Boards, pages and bookmark',block,{vertexColors:true,side:T.DoubleSide})
 const front=new T.ShapeGeometry(new T.Shape(rim(-.419,.419,.279,.023).map(([x,z])=>new T.Vector2(x,-z))))
 const {position,uv}=front.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/.838+.5,position.getY(i)/.558+.5)
 const lid=add('Lemon sticker cover',front,coverTexture?{map:coverTexture}:{color:grey})
 lid.rotation.x=-Math.PI/2
 lid.position.y=.088
 const shade=new T.ShapeGeometry(new T.Shape(rim(-.435,.435,.298,.043).map(([x,z])=>new T.Vector2(x,-z))))
 const shadow=add('Contact shadow',shade,{color:'#33261e',transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 shadow.rotation.x=-Math.PI/2
 shadow.position.set(.011,.001,.012)
 return book
}
