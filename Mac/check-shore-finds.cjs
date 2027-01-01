// Run with node Mac/check-shore-finds.cjs. Exercise saved shore slots through
// the actual Pocket and action handlers, without opening the live editor.
const assert=require('node:assert/strict')
const read=file=>require('node:fs').readFileSync(__dirname+'/'+file,'utf8')
const T=require('./Game/three.min.js')
const world=read('Game/neighborhood.html')
const slice=(a,b)=>world.slice(world.indexOf(a),world.indexOf(b))
const setup=Function('THREE','MH','document','WEATHER',`
 const P={grounded:true},scene=new THREE.Scene(),INTERIOR={on:false}
 const H=()=>-6.27,surfaceY=()=>0,blocked=()=>false,onPier=()=>false
 ${slice('const dogPond=','function H(')}
 const AVE=[-109.4],SHORE_Z=163,BEACH_XMIN=AVE[0]-64.2,BEACH_X1=AVE[0]+18.2,BEACH_Z0=146.6,WEST_WATER_X=-140
 ${slice('const capeX=','function bankY(')}
 const inWater=(x,z)=>sandDepth(x,z)<0&&x<BEACH_X1,waterY=x=>-x*.05-1
 const window={},mapBox={classList:{contains:()=>false}},state='play',talk=null
 const inv={},invBigEl={},tasksPanel={style:{}},renderInv=()=>{},invAdd=k=>inv[k]++,invTake=k=>inv[k]--
 const showAppHint=()=>{},toggleInv=()=>{}
 ${read('shore-finds.js')};
 ${read('stone-skipping.js')};
 return {inv,scene,P,dogPond,stoneSkipping}`)
const saves=new Map()
function boot(){
 const button={style:{}},items={},impacts=[]
 let step
 const MH={addItem:d=>items[d.id]=d,onStep:f=>step=f,onTap(){},toast(){},
  load:(k,d)=>saves.get(k)??d,save:(k,v)=>saves.set(k,JSON.parse(JSON.stringify(v)))}
 const game=setup(T,MH,{body:{appendChild(){}},createElement:()=>button,querySelector:()=>null},
   {splash:(x,z,y)=>impacts.push({x,z,y})})
 function walk(x,z){
  Object.assign(game.P,{x,z,y:x>0?-6.18:6.5})
  step(1/60)
 }
 function action(label){
  assert.equal(button.hidden,false)
  assert.equal(button.textContent,label)
  button.onclick()
  step(1/60)
 }
 function skip(kind,pond){
  impacts.length=0
  const before=game.inv['shore-'+kind]
  action('Skip '+kind)
  assert.equal(game.inv['shore-'+kind],before-1)
  for(let i=0;i<120;i++)step(1/60)
  assert.equal(impacts.length,kind==='pebble'?5:3)
  if(pond)assert(impacts.every(hit=>hit.y>game.dogPond.level+.09))
  assert.equal(game.stoneSkipping.flight,null)
  assert(!game.scene.children.some(c=>c.name.startsWith('Skipping ')))
 }
 return {walk,action,skip,items,...game}
}
const shores=[[[121,22],[121,23.896],[121,20.209]],[[-148.6,182.4],[-139.8,180.796],[-144.2,181.987]]]
for(const [i,shore] of shores.entries()){
 let game=boot()
 for(const [j,k] of ['pebble','rock','shell'].entries()){
  game.walk(...shore[j])
  game.action('Pick up '+k)
 }
 game=boot()
 assert.equal(game.inv['shore-shell'],i+1)
 game.items['shore-shell'].use()
 assert.equal(game.inv['shore-shell'],i+1)
 for(const [j,k] of ['pebble','rock'].entries()){
  assert.equal(game.inv['shore-'+k],1)
  game.walk(...shore[j])
  game.skip(k,i===0)
 }
 assert.equal(boot().inv['shore-pebble'],0)
 assert.equal(boot().inv['shore-rock'],0)
}
console.log('Both shores passed pickup, reload, shell retention, pebble and rock impacts and flight cleanup.')
