// Run against the packaged opening scene. Visual orbit and repair checks
// still belong in the Pigeon tutorial walk.
const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('./Game/three.min.js')
const park=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/Park.html','utf8')
const kit=park.indexOf('function constructionNest('),mission=park.indexOf('const MH={',kit)
const start=park.indexOf('const rebuild=(()=>{'),end=park.indexOf('  function start(done)',start)
assert(kit>=0&&mission>kit&&start>mission&&end>start)
assert.doesNotMatch(park,/nestFront\(|NEST\.rim|drawNest\(/)
const scene=new T.Scene(),nest={x:3,y:2,z:-1,fixed:false}
const sync=Function('THREE','NEST','scene','globalThis',park.slice(kit,mission)+park.slice(start,end)+'return syncNest})();return rebuild')(
 T,nest,scene,{worldShadows:{bind(mat,kind){mat.userData.shading=kind}}})
sync()
const mesh=nest.m,g=mesh.geometry,bare=g.drawRange.count
assert.equal(mesh.material.userData.shading,'faces')
assert.equal(mesh.material.map,null)
assert.deepEqual(mesh.position.toArray(),[3,2,-1])
for(const key of ['position','color','unshaded']){
 const attr=g.attributes[key]
 assert.equal(attr.count,g.attributes.position.count)
 assert(attr.array.every(Number.isFinite))
}
mesh.updateMatrixWorld()
function surface(x,z){
 const ray=new T.Raycaster(new T.Vector3(nest.x+x,nest.y+1,nest.z+z),new T.Vector3(0,-1,0))
 return ray.intersectObject(mesh)[0].point.y-nest.y
}
const seat=surface(.01,.01)
assert(seat>.27&&seat<.305,'Seat must support Pigeon')
for(const fixed of [false,true,false,true]){
 nest.fixed=fixed;sync()
 assert.equal(scene.children.length,1)
 assert.equal(nest.m.geometry,g)
 assert.equal(g.drawRange.count,fixed?g.attributes.position.count:bare)
 assert.equal(surface(.01,.01),seat)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6+.01
  assert(surface(.46*Math.cos(a),.46*Math.sin(a))>seat+.021,'Raised rim in every direction')
 }
}
assert(bare<g.attributes.position.count,'Repair adds gum')
console.log('Pigeon nest · hollow seat, solid rim and reusable repair mesh passed')

// Run the actual story hooks at different frame rates without using a save.
const vm=require('node:vm')
function between(from,to){
 const a=park.indexOf(from),b=park.indexOf(to,a)
 assert(a>=0&&b>a,from)
 return park.slice(a,b)
}
for(const fps of [24,60,120]){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),P={x:6,z:-1,grounded:true},B={},G={}
 const I={stage:'gum'},lines=[]
 let advance,repair,exit=0,saves=0
 const api=vm.runInNewContext(between('  let nestBeat=null;','  // Guide route to the treehouse.')+
   between('  let nestTest=null;','  function follow(invite=false)')+
   ';({handoff,stepNestBeat,stepNestTest})',{
    THREE:T,NEST:nest,P,B,G,I,scene,clamp,inp:{},cnt:{style:{}},
    birdSS(a,b,t){const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)},
    setZoom(){},clearGuideReaction(){},resetChase(){},clearLanding(){},save(){saves++},
    play(id,next,values,wait){lines.push(id);advance=next;wait?.()},
    rebuild:{start(done){assert(!repair);repair=done}},follow(invite){assert(invite);exit++}
   })
 api.handoff()
 const tick=fn=>fn(1/fps)
 let look=0
 while(!lines.length){tick(api.stepNestBeat);look=Math.max(look,B.nestLookDown)}
 assert.equal(look,1);assert.equal(scene.getObjectByName('Loose nest twig'),undefined)
 advance()
 assert.deepEqual(lines,['pass','toss'])
 assert(!I.task.done());assert(!repair);assert.equal(saves,0)
 P.grounded=false;P.jumping=true;assert(I.task.done());I.task.fn()
 assert.equal(saves,1);repair()
 const peaks=[0,0,0]
 for(let i=0;i<4*fps;i++){
  tick(api.stepNestTest)
  assert(Object.values(B.nestTestPose).every(Number.isFinite))
  const j=i/fps<1.2?0:i/fps<2?1:2
  peaks[j]=Math.max(peaks[j],G.y-nest.y-.305)
 }
 assert(peaks[0]>.1&&peaks[0]<peaks[1]&&peaks[1]<peaks[2]&&peaks[2]>1)
 assert.equal(B.nestTestPose.closed,1);assert.equal(B.nestTestPose.peek,0)
 advance()
 for(let i=0;i<fps;i++)tick(api.stepNestTest)
 assert.equal(B.nestTestPose.peek,1);assert.equal(B.nestTestPose.down,1)
 assert.deepEqual(lines,['pass','toss','nestSigh','nestAsk'])
 advance()
 for(let i=0;i<fps&&!exit;i++)tick(api.stepNestTest)
 assert.equal(exit,1);assert.equal(B.nestTestPose,null)
}
console.log('Nest story passed at 24, 60 and 120 Hz. Twig, Jump gate, three bounces, eyes, question and exit checked.')
