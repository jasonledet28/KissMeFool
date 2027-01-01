// Exercise the same per-foot contact code in the source or a packaged Park.html.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict'),THREE=require('./Game/three.min.js')
const game=fs.readFileSync(process.argv[2]||path.join(__dirname,'Game/neighborhood.html'),'utf8')
function section(a,b){
 const i=game.indexOf(a),j=game.indexOf(b,i+1)
 assert(i>=0&&j>i,a)
 return game.slice(i,j)
}
const {soleRims}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'Demos/shoes.js'),'utf8')+';HighTops.model')
const right={wx:0,wz:0,q:{lift:0},card:{scale:{x:1,y:1,z:1},rotation:{y:0}}}
const left={...right,wx:.21,q:{lift:50}}
const env={THREE,openingCast:{soleRims},P:{x:0,z:0,grounded:true,yaw:0},SHOES:[right,left],SHOE_PU:.001,shoeWalk:1,
 WARDROBE:{},INTERIOR:{},DAY:{WR:{}},INTRO:{},shoeRoot:{visible:true},homeClimb:null,
 DIRT_U:{value:0},GUM_U:{value:0},SHOE_L:.2,PLAYER_SHOE_SCALE:1,state:'play',
 _fpM:new THREE.Matrix4(),_fpQ:new THREE.Quaternion(),_fpY:new THREE.Vector3(0,1,0),
 PIER_V:{prints:{mesh:new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2))}},
 scene:new THREE.Scene(),surfaceY:()=>0,isRoad:()=>false,W:{wet:()=>1},
 WATER:[],GAPS:[],mapDiamonds:[[0,13/Math.SQRT2]],wetHeight:()=>null,
 onBeachSand:()=>false,sandPrintSurface:()=>true}
const fx=vm.runInNewContext(section('function onInfield(','function infield(')+
 section('const finishFeet=','let waterX,waterZ')+';({trackSoles,clearFinish,finishFeet,ageTrails,castSoles,clearTrails,soleProfile,castProfile})',env)
const values=()=>Array.from(fx.finishFeet,f=>f.value.toArray().slice(0,3))
const clean=[[0,0,0],[0,0,0]],mud=[[1,0,0],[0,0,0]]
function step(wet=1,land=false){fx.trackSoles(1/60,true,wet,!land,land)}
step(0);assert.deepEqual(values(),clean)
step(1,true);assert.deepEqual(values(),mud,'Swing foot must stay clean on landing')
left.q.lift=0;step();assert.deepEqual(values(),[[1,0,0],[1,0,0]])
env.wetHeight=x=>x===0?0:null
step();assert.deepEqual(values(),[[0,1,0],[1,0,0]],'Only rinse the foot in water')
env.wetHeight=()=>null
for(const [target,key,value] of [[env.P,'grounded',false],[env.INTERIOR,'on',true],
 [env.WARDROBE,'ride',{}],[env.WARDROBE,'ballBalance',{ball:true}],[env.DAY.WR,'on',true],
 [env.INTRO,'hold',true],[env,'homeClimb',{}],[env.shoeRoot,'visible',false]]){
 const old=target[key];target[key]=value
 fx.clearFinish();step();assert.deepEqual(values(),clean,key)
 target[key]=old
}
env.mapDiamonds.length=0
env.GAPS.push({kind:'garden',grp:{visible:true},x0:-1,x1:1,z0:-1,z1:1})
for(const [i,seconds] of [[0,12],[1,3],[2,6]]){
 if(i===1)env.WATER.push({what:'fountain',x:0,z:0,r:.9})
 if(i===2){env.WATER.length=0;env.GAPS.length=0;env.onBeachSand=()=>true}
 step()
 assert(values().every(v=>v[i]===1))
 for(let j=0;j<seconds*60+1;j++)fx.trackSoles(1/60,true,0,false,false)
 assert.deepEqual(values(),clean)
}
env.sandPrintSurface=()=>false;step();assert.deepEqual(values(),clean,'Gravel stays clean')
console.log('Independent shoe contact, swing, rinse, exclusions, garden, sand and all three fades passed.')
// The two actors can trade the same pooled model without exchanging dirt.
fx.clearTrails();env.onBeachSand=()=>false
const tracks=env.scene.getObjectByName('Street footprints')
assert(tracks&&!tracks.visible)
const root=new THREE.Group(),shoe=new THREE.Group(),coat=new THREE.Vector4()
const upper=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.ShaderMaterial({uniforms:{uCastCoat:{value:coat}}}))
root.add(shoe);shoe.add(upper)
Object.assign(shoe.userData,{treadSide:1})
root.scale.setScalar(.004)
const one={userData:{act:'Walk'}},two={userData:{act:'Walk'}}
function pose(src,lift,dx=.08){
 root.position.x+=dx;shoe.userData.treadLift=lift
 fx.ageTrails(1/12);fx.castSoles(src,root)
}
env.GAPS.push({kind:'garden',grp:{visible:true},x0:-1,x1:1,z0:-1,z1:1})
pose(one,8);assert.equal(tracks.count,0)
pose(one,0);assert.equal(tracks.count,1);assert.equal(coat.x,1)
const first=tracks.instanceMatrix.array.slice(0,16),ink=tracks.geometry.attributes.tread
pose(one,0);pose(one,5,0);pose(one,0,0)
assert.equal(tracks.count,1,'A held pose or stationary gesture must not repeat the stamp')
assert.deepEqual(first,tracks.instanceMatrix.array.slice(0,16))
assert(ink.getW(0)>0&&ink.getW(0)<.88)
pose(two,4);assert.equal(coat.x,0)
pose(one,6);assert(coat.x>0)
one.userData.wear3={feet:true};pose(one,0);assert.equal(tracks.count,1)
delete one.userData.wear3
env.wetHeight=()=>0;pose(one,5);pose(one,0)
assert.equal(tracks.count,1);assert.equal(coat.y,1)
env.GAPS.length=0;env.wetHeight=()=>null
pose(one,5);pose(one,0);assert.equal(tracks.count,2)
assert.deepEqual([ink.getX(1),ink.getY(1),ink.getZ(1)],[0,0,0],'Water only darkens what was under the shoe')
assert(ink.getW(1)>0&&ink.getW(1)<.5)
assert.equal(tracks.material.blendSrcAlpha,THREE.ZeroFactor)
assert.equal(tracks.material.blendDstAlpha,THREE.OneFactor)
fx.ageTrails(2.11);assert.equal(ink.getW(1),0);assert(ink.getW(0)>0)
fx.ageTrails(1.6);assert.equal(tracks.count,0);assert(!tracks.visible)
fx.clearTrails();left.q.lift=50;right.q.lift=0
env.wetHeight=x=>x===0?0:null
step();right.q.lift=50;step();env.wetHeight=()=>null;step()
assert.equal(tracks.count,0);right.q.lift=0;step()
assert.equal(tracks.count,1);step();assert.equal(tracks.count,1)
fx.clearTrails()
assert.equal(tracks.count,0)
console.log('Moving contacts, dry steps, held poses, borrowed shoes, separate actors, fixed tread positions and independent fades passed.')
// Town walkers are posed just before the pool makes the root visible.
// A hidden original under a reader outfit must not clear the donor's foot.
root.visible=false
const hidden=shoe.clone()
hidden.visible=false;root.add(hidden)
root.position.x=0;env.wetHeight=()=>0
pose(one,7);pose(one,0);env.wetHeight=()=>null
pose(one,8);pose(one,2,0);pose(one,0,0)
assert.equal(tracks.count,1,'Finish the last moving swing while the body stops')
pose(one,4,0);pose(one,0,0)
assert.equal(tracks.count,1,'An idle tap is not a step')
pose(one,8);pose(one,4,2);pose(one,0,0)
assert.equal(tracks.count,1,'Do not bridge a teleport')
fx.clearTrails()
console.log('Pooled root, donor shoes, last walking step, idle tap and teleport passed.')

// A flared custom sole with an unused vertex in the transparent margin.
const wedge=new THREE.BufferGeometry()
wedge.setAttribute('position',new THREE.Float32BufferAttribute([
 -1,0,-4, 1,0,-4, 3,0,4, -2,0,4, -1,2,-4, 1,2,-4, 3,2,4, -2,2,4, 100,-6,90
],3))
wedge.setIndex([0,1,4,4,1,5, 1,2,5,5,2,6, 2,3,6,6,3,7, 3,0,7,7,0,4])
upper.geometry=wedge
shoe.userData.drawnSole=true
const sole=fx.castProfile(shoe)
assert.deepEqual([sole.width,sole.length,sole.x,sole.z],[5,8,-.5,0])
assert.equal(sole.row[1]-sole.row[0],102,'Narrow heel')
assert.equal(sole.row.at(-3)-sole.row.at(-4),255,'Wide toe')
upper.geometry=wedge.toNonIndexed()
assert.deepEqual(fx.castProfile(shoe),sole)
root.position.set(0,0,0)
root.rotation.y=Math.PI/2
env.GAPS.push({kind:'garden',grp:{visible:true},x0:-1,x1:1,z0:-1,z1:1})
pose(one,8);pose(one,0)
const data=tracks.material.uniforms.bounds.value.image.data
assert.equal(tracks.count,1)
const matrix=tracks.instanceMatrix.array.slice(0,16)
assert(Math.abs(matrix[8]+.032)<1e-6&&Math.abs(matrix[2]-.020)<1e-6,'Follow shoe heading and scale')
assert(Math.abs(matrix[14]+.002)<1e-6,'Respect off-center sole')
upper.geometry=new THREE.BoxGeometry(2,2,5)
root.rotation.y=0
pose(one,6);pose(one,0)
assert.equal(tracks.count,2)
assert.deepEqual(matrix,tracks.instanceMatrix.array.slice(0,16))
assert.deepEqual(Array.from(data.slice(0,sole.row.length)),Array.from(sole.row))
assert.equal(data[sole.row.length+1]-data[sole.row.length],255,'Second shoe has its own contour')
const [flat,model]=soleRims.map(fx.soleProfile)
assert(model.length>flat.length&&model.width<flat.width,'Articulated high-top has the long toe')
console.log('Imported sole padding, heading, custom heel and toe, independent contours and high-top rims passed.')
