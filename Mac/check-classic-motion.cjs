// Compare the actual Parts and Animate playback paths to startup, including
// repeated strides, a pose-local shoe edit, and Ghost's independent crown.
const assert=require('node:assert/strict'),read=f=>require('fs').readFileSync(f,'utf8')
const html=read('Character Parts.html'),lab=read('Animation-Lab.html')
const first=s=>s.split('<script>')[1].split('</script>')[0]
const matrix=html.slice(html.indexOf('function matrixList('),html.indexOf('function render('))
const catalog=read('Mac/catalog.js')
class Matrix {
 constructor(a=1,b=0,c=0,d=1,e=0,f=0){Object.assign(this,{a,b,c,d,e,f})}
 multiply(m){
  const {a,b,c,d,e,f}=this.translate(m.e,m.f)
  return new Matrix(a*m.a+c*m.b,b*m.a+d*m.b,a*m.c+c*m.d,b*m.c+d*m.d,e,f)
 }
 inverse(){
  const {a,b,c,d,e,f}=this,k=a*d-b*c
  return new Matrix(d/k,-b/k,-c/k,a/k).translate(-e,-f)
 }
 translateSelf(x,y){return Object.assign(this,this.translate(x,y))}
 translate(x,y){return new Matrix(this.a,this.b,this.c,this.d,this.e+x*this.a+y*this.c,this.f+x*this.b+y*this.d)}
 scale(x,y=x){return new Matrix(this.a*x,this.b*x,this.c*y,this.d*y,this.e,this.f)}
 rotate(deg){let x=Math.cos(deg*Math.PI/180),y=Math.sin(deg*Math.PI/180)
 return new Matrix(this.a*x+this.c*y,this.b*x+this.d*y,this.c*x-this.a*y,this.d*x-this.b*y,this.e,this.f)}
}
const api=Function('DOMMatrix',[
 first(lab),first(html),read('Mac/ink-library.js'),matrix,
 'const window={},library={cast:structuredClone(templates),custom:{}},viewsFor=id=>library.cast[id],setupPose=null',
 catalog.slice(catalog.indexOf('const originals='),catalog.indexOf('function objectItems(')),
 catalog.slice(catalog.indexOf('function animationTarget(')).replace('/*MATRIX*/',()=>matrix),
 'return {rig,defaults,library,templates,classicMotion,viewKeys,poseLayers,originals,clips,...window}'
].join('\n'))(Matrix)
const near=(a,b)=>assert(Math.abs(a-b)<.001,a+' vs '+b)
for(const [who,part] of ['Mountain · Ink','Ghost · Ink'].entries()){
 const views=api.library.cast[part]
 for(const [dir,key] of api.viewKeys.entries()){
  const c={...api.defaults,who,part,dir},ls=api.poseLayers(views[key],'Run')
  for(let i=0;i<36;i++){
   const time=i/12,ref=api.rig(c,time),m=new Map()
   api.classicMotion(m,ls,dir,'Run',time,c,api.library,part)
   const rendered=api.characterPose(c,time,false,false)
   assert(!/NaN|undefined/.test(rendered.art))
   if(!who)assert.equal(rendered.art,ref.art)
   else assert(rendered.art.includes(ref.sheetPath))
   for(const f of ref.feet){
    const l=ls.find(l=>l.id==='leg_'+f.name)
    const p=m.legs.get(l).match(/[-.0-9e+]+/g).map(Number)
    ;[240+f.hx*ref.side,395+f.hy,240+f.kx*ref.side,395+f.ky,240+f.ax*ref.side,395+f.ay].forEach((n,j)=>near(n,p[j]))
    const shoe=m.get(ls.find(l=>l.id==='shoe_'+f.name))
    near(shoe.b,Math.sin(ref.side*f.tilt*Math.PI/180))
   }
   for(const id of who?['body','crown']:['body','pine']){
    const l=ls.find(l=>l.id===id),a=m.get(l).translate(l.x,l.y),b=ref.parts.find(p=>p.id===id)
    near(a.e,240+ref.side*b.x);near(a.f,395+b.y)
    if(!who&&id==='body'&&dir===2){
     near(b.y,[-103,-90,-95,-104,-114,-117][i%6])
     near(b.angle,[14,17,16,12,10,11][i%6])
     if(i%6===5)assert(ref.feet.every(f=>f.lock==='ankle'))
    }
   }
  }
 }
 const c={...api.defaults,who,part,dir:2}
 const front=api.poseLayers(views.front,'Run')
 const parent=front.find(l=>l.id==='body'),m=new Map()
 parent.x+=11
 api.classicMotion(m,front,0,'Run',0,c,api.library,part)
 const root=m.get(parent).translate(parent.x,parent.y)
 const eye=front.find(l=>l.id==='eye_left')
 const eyePoint=m.get(eye).translate(eye.x,eye.y)
 const expected=m.get(parent).translate(eye.x+11,eye.y)
 near(eyePoint.e,expected.e);near(eyePoint.f,expected.f)
 near(root.e,240+11*m.get(parent).a)
 if(!who){
  assert(m.sequence)
  const ls=api.poseLayers(views.front,'Wave'),leg=ls.find(l=>l.id==='leg_right')
  leg.k='ink2-v4-0-2-leg-right'
  const play=project=>{
   const result=new Map()
   api.classicMotion(result,ls,0,'Wave',.47,c,project,part)
   return result.legs.has(leg)
  }
  assert(play(api.library),'an equivalent stock registration lost its knee')
  assert(!play({custom:{[leg.k]:{url:'custom'}}}),'custom leg replaced by procedural ink')
 }
 if(who===1)for(const act of ['Idle','Walk','Run','Float','Talk']){
  for(let dir=0;dir<8;dir++)for(let i=0;i<48;i++){
   const pose=api.rig({...c,dir,act,tilt:0},i/48)
   for(const f of pose.feet)assert(Math.max(f.heelY,f.toeY)<0,act+' grounded at '+dir+' '+i)
  }
 }
 const l=views.side.find(l=>l.id==='shoe_right')
 l.poses={Run:{x:l.x+7}}
 api.originals.clear()
 const frame=api.characterPose(c,0,false,false)
 const f=api.rig(c,0).feet.find(f=>f.name==='right')
 const end=Array.from(frame.art.matchAll(/ L([0-9.]+) ([0-9.]+)/g)).at(-1)
 near(+end[1],240+f.ax+7*Math.cos(f.tilt*Math.PI/180))
 near(+end[2],395+f.ay+7*Math.sin(f.tilt*Math.PI/180))
 assert.deepEqual(views.front,api.templates[part].front)
 for(const act of Object.keys(api.clips)){
  const r=api.characterPose({...c,act},.25,false,false)
  assert(!/NaN|undefined/.test(r.art),part+' '+act)
 }
}
console.log('Mountain and Ghost matched startup joints across 576 frames. Pose-local shoe offsets preserved.')
