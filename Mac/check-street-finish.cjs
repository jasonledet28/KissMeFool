// Exercise the same per-foot contact code in the source or a packaged Park.html.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict'),THREE=require('./Game/three.min.js')
const game=fs.readFileSync(process.argv[2]||path.join(__dirname,'Game/neighborhood.html'),'utf8')
function section(a,b){
 const i=game.indexOf(a),j=game.indexOf(b,i+1)
 assert(i>=0&&j>i,a)
 return game.slice(i,j)
}
const right={wx:0,wz:0,q:{lift:0},card:{scale:{y:1}}}
const left={...right,wx:.21,q:{lift:50}}
const env={THREE,P:{x:0,z:0,grounded:true},SHOES:[right,left],SHOE_PU:.001,shoeWalk:1,
 WARDROBE:{},INTERIOR:{},DAY:{WR:{}},INTRO:{},shoeRoot:{visible:true},homeClimb:null,
 WATER:[],GAPS:[],mapDiamonds:[[0,13/Math.SQRT2]],wetHeight:()=>null,
 onBeachSand:()=>false,sandPrintSurface:()=>true}
const fx=vm.runInNewContext(section('function onInfield(','function infield(')+
 section('const finishFeet=','let waterX,waterZ')+';({trackSoles,clearFinish,finishFeet})',env)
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
