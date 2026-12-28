// Jo visits each court in order. The park practice basket is already built.
// Use the existing tubing model and its actual setback and rim height everywhere.
const JO_COURTS=(()=>{
 const height=3.05*BBM, inset=1.095*BBM+28*height/119
 function layout(name,cx,z,half=false,indoor=false){
  const length=half?BBC.hl:2*BBC.hl,x0=cx-length/2,x1=cx+length/2
  const rim=new THREE.Vector3(x1-inset,(indoor?0:parkY(x1-BB_POLE_A,z))+height,z)
  return {name,cx,z,x0,x1,hw:BBC.hw,x:x1-6,rim,half}
 }
 // A pair of sideline stencils. Leave the paint, arc and smiling center clear.
 function stencil(texture,c,style){
  const canvas=texture.image,g=canvas.getContext('2d')
  const title=c.name.toUpperCase().replace(' CENTER','')
  const W=c.half?14:28
  g.save()
  g.setTransform(canvas.width/W,0,0,canvas.height/15,canvas.width/2,canvas.height/2)
  g.font='900 50px "Arial Rounded MT Bold",Arial,sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  for(const side of [-1,1]){
   g.save();g.scale(side,side);g.translate(0,6.22)
   g.fillStyle=style.deep
   g.beginPath();g.moveTo(-4.8,-.62);g.lineTo(5.1,-.62)
   g.lineTo(4.8,.62);g.lineTo(-5.1,.62);g.closePath();g.fill()
   g.fillStyle='#fff1cc'
   for(const dir of [-1,1])for(const i of [0,1]){
    const u=(4.05+.36*i)*dir
    g.beginPath();g.moveTo(u,-.33);g.lineTo(u+.17,-.33);g.lineTo(u+.02,.33)
    g.lineTo(u-.15,.33);g.closePath();g.fill()
   }
   g.scale(.018,.018);g.fillText(title,0,2,380)
   g.restore()
  }
  g.restore()
 }
 function build(c,style,lift=PARK_LIFT){
  const {cx,z,x0,x1,hw,half}=c
  const geo=new THREE.PlaneGeometry(x1-x0,hw*2,half?20:40,20).rotateX(-Math.PI/2)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=cx+pos.getX(i),v=z+pos.getZ(i)
   pos.setXYZ(i,u,H(u,v)+lift,v)
  }
  const map=courtPaint(half,style)
  stencil(map,c,style)
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map}))
  mesh.name=c.name+' basketball court';mesh.userData.seeFlat=true;scene.add(mesh)
  groundLifts.push({x0,x1,z0:z-hw,z1:z+hw,lift})
  bbHoopSetup(x1,-1,z)
  if(!half)bbHoopSetup(x0,1,z)
  c.color=style.arc
 }
 const practice=layout('Park Half Court',BBC.cx+BBC.hl/2,halfCourtZ,true)
 const south=layout('South Gate',119,133)
 const north=layout('North Meadow',120,-109)
 // Coordinates for the indoor court are bound once the room system exists.
 const arena={name:'More-Plays Center'}
 arena.init=({x,z})=>Object.assign(arena,layout(arena.name,x,z,false,true))
 arena.floor=()=>{
  const map=courtPaint(false,{deep:'#263744',base:'#dcac75',arc:'#bc694a',key:'#283d4c',ft:'#538682'})
  stencil(map,arena,{deep:'#263744'})
  // Staggered floorboards show through the stain and lacquer.
  const g=map.image.getContext('2d')
  g.save();g.resetTransform()
  for(let i=0;i<40;i++){
   g.fillStyle=['#ffedaf12','#9a41130e','#f6d87a10'][i%3]
   g.fillRect(0,i*15,map.image.width,15)
   g.fillStyle='#51281730';g.fillRect(0,i*15,map.image.width,1)
   for(let x=i*83%173;x<map.image.width;x+=173)g.fillRect(x,15*i,1,15)
  }
  g.restore()
  return map
 }
 build(south,{deep:'#303e51',base:'#799aa2',arc:'#416680',key:'#cd804e',ft:'#e4a956'})
 build(north,{deep:'#543430',base:'#bd825f',arc:'#965549',key:'#33675f',ft:'#66948a'})
 const courts=[practice,south,north,arena]
 courts.drawMap=rect=>{
  for(const c of [south,north]){
   rect(c.x0,c.z-c.hw,c.x1-c.x0,c.hw*2,c.color,1)
   if(!c.half)rect(c.cx-.55,c.z-c.hw,1.1,c.hw*2,'#fff1cc')
   for(const end of c.half?[c.x1-3.6]:[c.x0,c.x1-3.6])
    rect(end,c.z-1.6,3.6,3.2,'#edaf4d')
  }
 }
 return courts
})()
