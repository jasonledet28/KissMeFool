// Run from the Laces root on macOS after regenerating the stock library.
// No UI, project database or user artwork. Render original, fitted reimport
// and baked PNG in the same pixel space as the stock generator.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
const html=read('Character Parts.html'),art=read('Mac/part-art.js'),win={}
const {stock,templates}=Function(html.split('<script>')[1].split('</script>')[0]+read('Mac/ink-library.js')+';return {stock,templates}')()
Function('window',read('Mac/part-vectors.js'))(win)

// Only the SVG transform list needs a DOM stand-in. Reuse the animation
// tests' affine matrix so both probes handle mirrored transforms identically.
const motion=read('Mac/check-ufo-motion.cjs')
const Matrix=Function(motion.slice(motion.indexOf('class Matrix{'),motion.indexOf('const part='))+';return Matrix')()
function DOMMatrix(vals=[]){return new Matrix(...vals)}
const document={createElementNS(){
 let matrix=new Matrix()
 return {transform:{baseVal:{consolidate:()=>({matrix})}},setAttribute(name,text){
  assert.equal(name,'transform')
  for(const [,op,args] of text.matchAll(/(\w+)\(([^)]+)\)/g)){
   const [x,y]=args.trim().split(/[ ,]+/).map(Number)
   assert(['translate','rotate','scale'].includes(op),op)
   matrix=op==='translate'?matrix.translate(x,y??0):matrix[op](x,y)
  }
 }}
}}
const fitMaster=Function('window','stock','DOMMatrix','document',
 art.slice(art.indexOf('function masterRecord('),art.indexOf('function fittedVector('))+
 ';return fitMaster')(win,stock,DOMMatrix,document)

const kinds=['shoulder','leg','foot','eyes','mouth','hand','hat','ear','glasses','strap','patch','muzzle','nose']
// Simulate an outline that grew farther to the left than the right. With an
// unchanged joint, every old pixel must still land at the same pose coordinate.
const frameDrawing=Function(html.slice(html.indexOf('function usesBaseArt('),html.indexOf('function jointForAction('))+
 html.slice(html.indexOf('function frameDrawing('),
 html.indexOf('function classicMotion('))+';return frameDrawing')()
let frames=0
for(const views of Object.values(templates))for(const layers of Object.values(views))for(const layer of layers){
 const item=stock[layer.k]
 if(!kinds.includes(item.kind))continue
 for(const talk of item.talk?[false,true]:[false])for(const flip of [false,true]){
  const l={...layer,flip,scaleX:.73,scaleY:1.16}
  const original=frameDrawing(l,item,null,talk)
  if(talk&&!original.speak)continue
  const source=talk?item.talk:item,png=Buffer.from(source.url.split(',')[1],'base64')
  const w=png.readUInt32BE(16),h=png.readUInt32BE(20),bleed={x:5,y:2,w,h,pw:w+8,ph:h+7}
  const edited=talk?{...item,talk:{...source,bleed}}:{...item,bleed}
  const current=frameDrawing(l,edited,null,talk)
  for(const [key,span,extra] of [['x','w','pw'],['y','h','ph']]){
   const unit=current[span]/bleed[extra]
   assert(Math.abs(unit-original[span]/bleed[span])<1e-8,layer.k+' resized '+span)
   assert(Math.abs(current[key]+bleed[key]*unit-original[key])<1e-8,layer.k+' shifted '+key)
  }
  frames++
 }
}
console.log(frames+' asymmetric extensions checked at original and flipped orientations.')
if(process.argv[2]==='--html'){
 const rows=Object.entries(stock).filter(([,v])=>kinds.includes(v.kind))
 const script=[
  "const stock="+JSON.stringify(Object.fromEntries(rows))+";",read("Mac/part-vectors.js"),
  art.slice(art.indexOf('function masterRecord('),art.indexOf('function fittedVector(')),
  art.slice(art.indexOf('function editMargin('),art.indexOf('async function prepareMaster(')),
  art.slice(art.indexOf('function cleanVector('),art.indexOf('async function replaceVector(')),
  art.slice(art.indexOf('function simplifySketchGroups(')),
  bounds,measure,browserTest,"browserTest().catch(error=>document.querySelector('pre').textContent=error.stack||error)"
 ].join('\n')
 fs.writeFileSync(process.argv[3],'<!doctype html><meta charset="utf-8"><title>Shared artwork registration test</title><pre>Testing stock art…</pre><script>'+script+'</script>',{flag:'wx'})
 process.exit()
}
let skipped=0
const cases=[]
for(const [frame,fits] of Object.entries(win.rigFits)){
 const dict=frame==='base'?win.partVectors:win.partTalkVectors
 for(const [k,{id}] of Object.entries(fits)){
  if(!stock[k])continue // retired registrations are only for older projects
  const {kind}=stock[k]
  if(!kinds.includes(kind))continue
  const from=fits[win.rigMasters[id].key],to=fits[k]
  if(from.details&&to.details&&from.details.some((v,i)=>v!==to.details[i])&&!from.projection){skipped++;continue}
  const original=dict[k],master=dict[win.rigMasters[id].key]
  const imported=fitMaster(id,k,master)
  const png=(frame==='base'?stock[k]:stock[k].talk).url.split(',')[1]
  const buffer=Buffer.from(png,'base64')
  const w=buffer.readUInt32BE(16),h=buffer.readUInt32BE(20)
  assert(imported.startsWith('<svg')&&!/NaN|undefined|Infinity/.test(imported),k)
  for(const s of [original,imported]){
   const tag=s.slice(0,s.indexOf('>'))
   assert.equal(+tag.match(/ width="([^"]+)"/)[1],w,k+' width')
   assert.equal(+tag.match(/ height="([^"]+)"/)[1],h,k+' height')
   assert.equal(tag.match(/ viewBox="([^"]+)"/)[1],'0 0 '+w+' '+h,k+' viewBox')
  }
  cases.push({frame,k,kind,w,h,original,imported,png})
 }
}

const render=`
import AppKit
struct Sample: Decodable {
 let original,imported,png: String
 let w,h: Int
}
func draw(_ data: Data, _ w: Int, _ h: Int) -> [UInt8] {
 let rep=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:w,pixelsHigh:h,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:w*4,bitsPerPixel:32)!
 NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:rep)
 NSImage(data:data)!.draw(in:NSRect(x:0,y:0,width:w,height:h))
 NSGraphicsContext.current=nil
 let pixels=rep.bitmapData!
 return (0..<w*h).map{pixels[4*$0+3]}
}
let samples=try JSONDecoder().decode([Sample].self,from:FileHandle.standardInput.readDataToEndOfFile())
for s in samples {
 autoreleasepool {
  for image in [Data(s.original.utf8),Data(s.imported.utf8),Data(base64Encoded:s.png)!] {
   FileHandle.standardOutput.write(Data(draw(image,s.w,s.h)))
  }
 }
}`

function bounds(data,w,h){
 let l=w,t=h,r=-1,b=-1,area=0
 for(let i=0;i<data.length;i++){
  area+=data[i]/255
  if(data[i]<128)continue
  const x=i%w,y=Math.floor(i/w)
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 return {l,t,r,b,area,data}
}
function measure(a,b){
 const edge=Math.max(...['l','t','r','b'].map(k=>Math.abs(a[k]-b[k])))
 let difference=0
 for(let i=0;i<a.data.length;i++)difference+=Math.abs(a.data[i]-b.data[i])/255
 return {edge,coverage:difference/Math.max(a.area,1)}
}

const temp=fs.mkdtempSync(path.join(os.tmpdir(),'scribble-registration-'))
try{
 const exe=path.join(temp,'probe'),size=cases.reduce((n,t)=>n+t.w*t.h*3,0)
 execFileSync('swiftc',['-module-cache-path',os.tmpdir()+'/scribble-swift-cache','-O','-o',exe,'-'],{input:render})
 const bytes=execFileSync(exe,[],{input:JSON.stringify(cases),maxBuffer:size+1024})
 assert.equal(bytes.length,size)
 let offset=0
 const totals={},errors=[]
 for(const {frame,k,kind,w,h} of cases){
  const next=()=>bounds(bytes.subarray(offset,offset+=w*h),w,h)
  const original=next(),fit=measure(original,next()),bake=measure(original,next())
  const group=totals[kind]??={count:0,maxEdge:0,maxDiff:0,bakedEdge:0,bakedDiff:0}
  group.count++
  group.maxEdge=Math.max(group.maxEdge,fit.edge)
  group.maxDiff=Math.max(group.maxDiff,fit.coverage)
  group.bakedEdge=Math.max(group.bakedEdge,bake.edge)
  group.bakedDiff=Math.max(group.bakedDiff,bake.coverage)
  if(fit.edge>1||fit.coverage>.02)errors.push({frame,k,kind,fit})
 }
 console.table(totals)
 console.log(cases.length+" AppKit samples. Use --html filename.html for DOM paint and registration checks on "+skipped+" additional fits.")
 for(const k of kinds)assert(totals[k]?.count>0,'No fitted art for '+k)
 assert.equal(errors.length,0,JSON.stringify(errors.slice(0,8)))
}finally{fs.rmSync(temp,{recursive:true,force:true})}

// Full DOM probe. Generate an offline HTML file using --html filename.html.
// Include every fit, with actual paint resolution and registration padding.
async function browserTest(){
 const show=msg=>document.querySelector('pre').textContent=msg
 const jobs=[],totals={},errors=[],weights=new Set()
 for(const [frame,fits] of Object.entries(window.rigFits))for(const [k,{id}] of Object.entries(fits)){
  if(stock[k])jobs.push({frame,k,id})
 }
 // Sketch converts the open hand into absolute coordinates and lifts
 // common paint to a group. Simulate that rewrite on both base and Talk.
 function bakePaths(root,hand){
  simplifySketchGroups(root)
  const group=root.ownerDocument.createElementNS(root.namespaceURI,'g')
  if(hand)group.setAttribute('stroke','#241D17')
  for(const path of root.querySelectorAll('path')){
   const m=path.transform.baseVal.consolidate().matrix
   const d=path.getAttribute('d')
   if(/[^MLCQ0-9 .-]/.test(d))throw Error('Review open hand commands')
   const baked=d.replace(/([-.\d]+) ([-.\d]+)/g,(_,x,y)=>
    (m.a*x+m.c*y+m.e).toFixed(7)+','+(m.b*x+m.d*y+m.f).toFixed(7))
   path.setAttribute('d',baked)
   const scale=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))
   path.setAttribute('stroke-width',(scale*path.getAttribute('stroke-width')).toFixed(7))
   path.removeAttribute('transform')
   if(hand)path.removeAttribute('stroke')
   group.appendChild(path)
  }
  root.appendChild(group)
 }
 function penWidths(svg){
  return Array.from(cleanVector(svg).querySelectorAll('path'),path=>{
   let width=Number(path.getAttribute('stroke-width'))
   for(let node=path;node;node=node.parentElement){
    const m=node.transform?.baseVal.consolidate()?.matrix
    if(m)width*=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))
   }
   return width
  })
 }
 async function pixels(url,bleed){
  const im=new Image()
  im.src=url
  await im.decode()
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const w=canvas.width=bleed?.w||im.naturalWidth,h=canvas.height=bleed?.h||im.naturalHeight
  ctx.drawImage(im,-(bleed?.x||0),-(bleed?.y||0))
  const alpha=ctx.getImageData(0,0,w,h).data.filter((v,i)=>i%4===3)
  return {...bounds(alpha,w,h),w,h}
 }
 async function check({frame,k,id}){
  const kind=stock[k].kind,dict=frame==='base'?window.partVectors:window.partTalkVectors
  const item=frame==='base'?stock[k]:stock[k].talk
  const root=cleanVector(dict[masterRecord(id).key]),[w,h]=dimensions(root)
  const hand=kind==='hand'&&window.rigFits[frame][k].details&&root.querySelector('path[fill="#fff9ea"]')&&root.querySelectorAll('path').length===2
  sketchFrame(root)
  const joint=kind==='leg'&&window.rigFits[frame][k].placement?.includes('rotate(')
  if(hand||joint)bakePaths(root,hand)
  restoreFrame(root,w,h)
  root.setAttribute('width',w);root.setAttribute('height',h)
  const fitted=fitMaster(id,k,new XMLSerializer().serializeToString(root))
  if(hand){
   const expected=penWidths(dict[k]),actual=penWidths(fitted)
   if(expected.length!==actual.length||expected.some((w,i)=>!(Math.abs(w-actual[i])<.001)))throw Error('Changed hand pen width')
   weights.add(window.rigFits[frame][k].details.slice(0,2).join('/'))
   totals.bakedHands=(totals.bakedHands||0)+1
  }
  const ref=await renderFit(dict[k]),result=await renderFit(fitted)
  const [a,b,png]=await Promise.all([pixels(ref.url,ref.bleed),pixels(result.url,result.bleed),pixels(item.url)])
  if(a.w!==b.w||a.h!==b.h||a.w!==png.w||a.h!==png.h)throw Error('Size changed')
  const fit=measure(a,b),bake=measure(a,png)
  const g=totals[kind]??={count:0,maxEdge:0,maxDiff:0,bakedEdge:0,bakedDiff:0}
  g.count++
  g.maxEdge=Math.max(g.maxEdge,fit.edge)
  g.maxDiff=Math.max(g.maxDiff,fit.coverage)
  g.bakedEdge=Math.max(g.bakedEdge,bake.edge)
  g.bakedDiff=Math.max(g.bakedDiff,bake.coverage)
  if(fit.edge>1||fit.coverage>.02)throw Error(JSON.stringify(fit))
 }
 for(let i=0;i<jobs.length;i+=12){
  await Promise.all(jobs.slice(i,i+12).map(job=>check(job).catch(e=>errors.push({...job,error:String(e)}))))
  if(i%120===0)show(i+' / '+jobs.length+' checked. '+errors.length+' errors.')
 }
 if(weights.size<4)errors.push({error:'Missing hand weights'})
 show(JSON.stringify({fits:jobs.length,errors:errors.length,handWeights:[...weights],totals,examples:errors.slice(0,10)},null,2))
}
