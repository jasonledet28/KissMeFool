// Run from the studio workspace or Laces checkout. Accept a packaged runtime
// or the runtime source, with the adjacent mouse module for source checks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=process.argv[2]||'Mac/runtime.js'
const src=fs.readFileSync(file,'utf8')
function section(s,begin,end){
 const i=s.indexOf(begin),j=s.indexOf(end,i+begin.length)
 assert(i>=0&&j>i,'Missing game block '+begin)
 return s.slice(i,j)
}
const tick=Function('sprite','a','data','dt','talk','actorView','cam','clips',
 section(src,'if(sprite.userData.neighborRole){','const distanceToCamera='))
const bodySrc=src.includes('const syncBasket3=')?src:fs.readFileSync(path.join(path.dirname(file),'Demos/basket-mouse.js'),'utf8')
const mouse=section(bodySrc,'const syncBasket3=','function syncBasket3(t,active)')
const pose=Function('streetGait','castStep','between','V',
 'const {sin,cos,abs,max,hypot,PI}=Math,TAU=2*PI;'+mouse.slice(mouse.indexOf('const hidden='))+';return pose')(
 ()=>({weight:0,drive:0,runBlend:0,wave:0,rise:0,sway:0,lean:0,roll:0}),
 ()=>({pitch:0,lift:0,z:0}),()=>{},()=>({set(){return this},applyQuaternion(){return this},add(){return this}}))
function node(){return {position:{set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{set(){}},scale:{}}}
const h={ch:62,body:node(),head3:node(),tail:node(),ears:[],eyes:[],mouth:node(),hands:[],feet:[-1,1].map(side=>({side,foot:node()}))}
const u={neighborRole:'r62',phase:0},a={id:'ghost',act:'Float',part:'Ghost Mouse · Ink',x:0,z:0}
const bundle={settings:{Float:{speed:100}},byView:{Float:{6:{speed:50}}}}
const data={lineup:{act:'Float'},liveRigs:{[a.part]:bundle}},clips={Walk:1,Run:.5}
const close=(v,n)=>assert(Math.abs(v-n)<1e-8,'Expected '+n+', got '+v)
let t=0
function step(dt,dir=0,talk=null){
 tick({userData:u},a,data,dt,talk,()=>dir,{position:{x:0,z:4}},clips)
 t+=dt
 pose(h,u,t,1)
 return h.feet[0].foot.position.y
}
const bottom=step(0),low=h.body.position.y
for(let i=0;i<12;i++)step(1/24)
close(u.phase,.5)
assert(h.body.position.y-low>18,'Ghost body failed to rise')
for(const {foot} of h.feet)close(foot.position.y-bottom,20)
step(.25,6);close(u.phase,.625)
step(.25,6,a.id);assert.equal(u.act,'Talk');close(u.phase,.625)
step(.25);assert.equal(u.act,'Float');close(u.phase,.875)
step(.25);close(u.phase,.125)
bundle.durations={Float:2}
step(.25);close(u.phase,.25)
step(.25,6);close(u.phase,.3125)
bundle.byView.Float[6].speed=0
step(.25,6);close(u.phase,.3125)
u.neighborRole='r61'
step(.25);close(u.phase,.3125)
data.lineup.act='Walk';step(.25);close(u.phase,.5625)
data.lineup.act='Run';step(.25);close(u.phase,.0625)
console.log('Ghost Mouse Float passed: placed body, feet, Talk, wrap, speed, duration and unchanged other roles and gaits')
