const T=require(process.cwd()+'/Mac/Game/three.min.js'),fs=require('fs'),zlib=require('zlib')
// Rasterize the same Three.js triangles used in play, without a display or a GPU.
// Capture the leaf tint passed to the game shader without requiring WebGL.
// Static exports use the playtest palette and ink without adding study shells.
const previewStyle={worldShadow:50,bodegaColor:'dark',bodegaOpacity:85,bodegaWeight:98}
const canopy=new WeakMap(),shadow=previewStyle.worldShadow/100
const inkOpacity=previewStyle.bodegaOpacity/100,inkWeight=previewStyle.bodegaWeight/100
const worldShadows={bind(mat,mode,base){if(mode==='canopy')canopy.set(mat,new T.Color(base))}}
const load=(path='Mac/ink3d.js')=>{
 const scripts=['Mac/street-art.js','Mac/bodega.js','Mac/block-fixtures.js','Mac/escape-kit.js',path]
 const source=scripts.map(file=>fs.readFileSync(file,'utf8')).join('\n')
 return Function(source+';return {streetKit,streetModel3,blockFixture,hasBlockFixture,escapeParts,escapeSample}')()
}
const {streetKit,streetModel3,blockFixture,hasBlockFixture,escapeParts,escapeSample}=load()
// Color.fromBufferAttribute in the bundled Three handles normalized bytes.
function pixel(c){
 return (Math.round(c.r*255)<<16)|(Math.round(c.g*255)<<8)|Math.round(c.b*255)
}
function render(model,W,H,a=.36,b=.13,zoom=1,offset=0,focus=null){
 const box=new T.Box3().setFromObject(model),C=focus||box.getCenter(new T.Vector3())
 const dir=new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),up=dir.clone().cross(right)
 const projected=new T.Box3()
 model.traverseVisible(m=>{
  if(!m.isMesh||!m.material.visible)return
  const attr=m.geometry.attributes.position,p=new T.Vector3()
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld).sub(C)
   projected.expandByPoint(p.set(p.dot(right),p.dot(up),0))
  }
 })
 const center=projected.getCenter(new T.Vector3()),size=projected.getSize(new T.Vector3())
 C.addScaledVector(right,center.x).addScaledVector(up,center.y)
 const scale=zoom*Math.min((W-2)/size.x,(H-2)/size.y)
 // Align street art to the ground. Isolated kit sections float in the center.
 offset=offset===null?0:offset+(H-2-size.y*scale)/2
 const out=Buffer.alloc(W*H*4),depth=new Float32Array(W*H).fill(-1e7)
 model.traverseVisible(m=>{
  if(!m.isMesh||!m.material.visible)return
  const pos=m.geometry.attributes.position,idx=m.geometry.index,side=m.material.side
  const {color:vertex,unshaded,inkBase}=m.geometry.attributes
  const leaf=canopy.get(m.material)
  const base=leaf?pixel(leaf.clone().lerp(m.material.color,shadow)):m.material.color.getHex()
  const v=new T.Vector3(),axis=new T.Vector3(),coords=new Float32Array(pos.count*3)
  const tint=new T.Color(),unlit=new T.Color()
  for(let j=0;j<pos.count;j++){
   v.fromBufferAttribute(pos,j)
   if(inkBase)v.lerp(axis.fromBufferAttribute(inkBase,j),1-inkWeight)
   v.applyMatrix4(m.matrixWorld).sub(C)
   coords[3*j]=W*.5+scale*v.dot(right)
   coords[3*j+1]=H*.5-scale*v.dot(up)+offset
   coords[3*j+2]=v.dot(dir)
  }
  for(let i=0;i<(idx||pos).count;i+=3){
   const p=3*(idx?idx.getX(i):i),q=3*(idx?idx.getX(i+1):i+1),r=3*(idx?idx.getX(i+2):i+2)
   const X=coords[p],Y=coords[p+1],Z=coords[p+2],u=coords[q]-X,v=coords[q+1]-Y,w=coords[r]-X,t=coords[r+1]-Y,D=u*t-v*w
   if(D===0||(side===T.FrontSide&&D>0)||(side===T.BackSide&&D<0))continue
   let color=base
   if(inkBase&&previewStyle.bodegaColor==='dark')color=model.userData.previewInk
   else if(vertex){
    tint.fromBufferAttribute(vertex,p/3)
    color=unshaded?pixel(unlit.fromBufferAttribute(unshaded,p/3).lerp(tint,shadow)):tint.getHex()
   }
   const x0=Math.max(0,Math.ceil(X+Math.min(0,u,w))),x1=Math.min(W-1,X+Math.max(0,u,w)),y0=Math.max(0,Math.ceil(Y+Math.min(0,v,t))),y1=Math.min(H-1,Y+Math.max(0,v,t))
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const B=((x-X)*t-(y-Y)*w)/D,R=((y-Y)*u-(x-X)*v)/D
    if(B<-.0001||R<-.0001||B+R>1.0001)continue
    const z=Z+B*(coords[q+2]-Z)+R*(coords[r+2]-Z),j=y*W+x
    if(z<depth[j])continue
    if(inkBase){
     // blockFixture appends the transparent material ink after opaque paint.
     // The game tests these fragments against the surface without writing depth.
     const k=4*j,under=out[k+3]/255*(1-inkOpacity),alpha=inkOpacity+under
     for(let c=0;c<3;c++){
      const src=(color>>(16-8*c))&255
      out[k+c]=Math.round((src*inkOpacity+out[k+c]*under)/alpha)
     }
     out[k+3]=Math.round(alpha*255)
    }else{
     depth[j]=z;out.writeUInt32BE((color*256+255)>>>0,4*j)
    }
   }
  }
 })
 // In elevations the sidewalk hides the below-grade cutaway.
 if(model.userData.stairwell){
  for(let x=0;x<W;x++){
   const lateral=(x-W*.5)/scale+C.dot(right)
   const front=Math.min((35+lateral*Math.sin(a))/Math.cos(a),(78-lateral*Math.cos(a))/Math.sin(a))
   const bottom=H*.5+offset+scale*(C.dot(up)+front*Math.sin(b))
   for(let y=Math.max(0,Math.ceil(bottom));y<H;y++)out.writeUInt32BE(0,4*(y*W+x))
  }
 }
 return out
}
function png(w,h,buf,indexed=false){
 const chunk=(type,data)=>{
  const b=Buffer.alloc(12+data.length);b.writeUInt32BE(data.length);b.write(type,4);data.copy(b,8)
  let crc=-1
  for(let i=4;i<b.length-4;i++){crc^=b[i];for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  b.writeUInt32BE((~crc)>>>0,b.length-4);return b
 }
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6
 // Store exact colors, including translucent ink edges. Fall back to RGBA
 // if a more detailed illustration ever exceeds PNG's 256-entry palette.
 const palette=[]
 let bytes
 if(indexed){
  const ids=new Map(),rgb=[],alpha=[]
  bytes=Buffer.alloc(h*(w+1))
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const rgba=buf.readUInt32BE(4*(y*w+x))
   if(!ids.has(rgba)){
    if(ids.size===256)return png(w,h,buf)
    ids.set(rgba,ids.size)
    rgb.push(rgba>>>24,(rgba>>>16)&255,(rgba>>>8)&255)
    alpha.push(rgba&255)
   }
   bytes[y*(w+1)+1+x]=ids.get(rgba)
  }
  hdr[9]=3
  palette.push(chunk('PLTE',Buffer.from(rgb)),chunk('tRNS',Buffer.from(alpha)))
 }else{
  bytes=Buffer.alloc(h*(4*w+1))
  for(let y=0;y<h;y++)buf.copy(bytes,y*(4*w+1)+1,y*4*w,(y+1)*4*w)
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),...palette,chunk('IDAT',zlib.deflateSync(bytes)),chunk('IEND',Buffer.alloc(0))])
}

// Embed transparent previews in the SVG, including offline exports.
const views={}
for(const item of [...streetKit.list,{id:'escape',w:170,h:370}]){
 const {id,w,h}=item
 if(item.wall||id==='lotCourt'||streetKit.groundArt.has(id))continue
 const W=Math.round(w*3),H=Math.round(h*3)
 const angle=({streetPair:.79,dolly:.53,barrier:.33,weekly:.32,box:.39,pump:.22,climber:.54,swings:.34,playTower:.49,soccerGoal:.47,bike:.12,lamp:.22,subway:.08,board:.32,chair:-.37,guard:.07,fence:0,cat:0,pigeon:.27})[id]??.24
 const elevation=['climber','playTower','swings','soccerGoal'].includes(id)?.24:['chessTable','dominoTable'].includes(id)?.39:id==='fountain'?.23:streetKit.skateParts[id]?.kind==='bowl'?.65:streetKit.skateParts[id]?.38:id==='subway'?.24:['guard','fence'].includes(id)?.08:.11
 views[id]=[]
 for(let tone=0;tone<4;tone++){
  const shared=hasBlockFixture(id)
  const model=streetModel3(T,id,{tone,worldShadows,live:id==='signal'||id==='traffic'})
  if(shared){
   const palette=streetKit.colors(tone)
   blockFixture(T,model,id,palette,worldShadows)
   model.userData.previewInk=new T.Color(palette.ink).getHex()
  }
  model.userData.stairwell=id==="subway"
  const pixels=render(model,W,H,angle,elevation)
  if(!pixels.some(Boolean))throw Error('Empty model '+id)
  views[id].push(png(W,H,pixels,true).toString('base64'))
 }
}
process.stdout.write('const modelViews='+JSON.stringify(views)+';\n')
// All eight sample sections share the same iron colors across street palettes.
const parts={}
for(const id of Object.keys(escapeParts)){
 const model=streetModel3(T,'escape',escapeSample(id))
 const angle=id==='escapeBrace'?1.23:id==='escapeRoof'?.81:.36
 const pixels=render(model,360,270,angle,.26,.94,null)
 if(!pixels.some(Boolean))throw Error('Empty fire escape section '+id)
 parts[id]=png(360,270,pixels,true).toString('base64')
}
process.stdout.write('const escapePartViews='+JSON.stringify(parts)+';\n')
