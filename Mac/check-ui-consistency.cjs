// Test the packaged handlers with isolated state. No player save or game session is opened.
const path=require('node:path')
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=process.argv.slice(2)
if(!files.length)files.push(path.join(__dirname,'Game/neighborhood.html'))
for(const file of files){
 const s=fs.readFileSync(file,'utf8')
 function slice(a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)}
 let big=true
 const missions={},events=[],nil=()=>{}
 const c=vm.createContext({mapBox:{classList:{contains:k=>big&&k==='big'}}, missionRegister:m=>missions[m.id]=m,
  MH:{hud:nil,near:()=>false,toast:x=>events.push(x)}, INTERIOR:{on:false},carryFollow:nil,npcPlace:nil,dist:()=>0,
  P:{x:0,z:0}, T:{on:true,k:0,t:19,touching:new Set(),bumps:0}, D:{on:true,t:19,limit:20,dest:{x:8,z:9,addr:'Shop'}},
  WARDROBE:{ride:true},WALK_MULS:{},RIDE_MUL:2.4,LIMIT:20,LAP:[[10,10]],movers:[{}],hits:()=>true,
  BALL_R:.1,BUMP_MAX:3,BUMP_COST:3,hud:{},fmt:String,tipNow:()=>1,TR:{cx:0,cz:0,az:3,ax:4,band:1,distance:()=>9},
  MAR:[{name:'Test',pts:[[10,10]]}]})
 vm.runInContext([
  slice('function timedJobPaused()', 'function missionsFrame(dt)'),
  slice('const DEL={n:0,goal:3','function delNext()'),
  slice('const PIG={t:0,dur:40','// =================== jobs.airbnb'),
  slice('const BNB={guest:0','function bnbMess()'),
  slice('let trS=null;', '// ================= MARATHON TRAINING'),
  slice('let maS=null;', "progressText(MH){return 'runs done")+'});',
  slice('function testFrame(dt){','// the pin over the boss'),
  slice('function deliveryFrame(dt){','MISSIONS.stepHooks.push(dt=>deliveryFrame'),
  'Object.assign(DEL,{to:[5,5],stage:1,t:1});Object.assign(PIG,{npc:{},spot:[0,0],grp:{},birds:[{flee:0}],t:39,bite:2.19});BNB.t=59;trS={run:true,t:12,prog:0};maS={k:0,i:0,d:0,t:12,lx:0,lz:0};'
 ].join('\n'),c)
 const state=()=>vm.runInContext('[DEL.t,PIG.t,PIG.slices,PIG.bite,BNB.t,trS.t,maS.t,T.t,T.bumps,D.t].join(",")',c)
 function tick(){
  for(const m of Object.values(missions))m.frame(.05,c.MH)
  c.testFrame(.05)
  c.deliveryFrame(.05)
 }
 for(let i=0;i<100;i++)tick()
 assert.equal(state(),'1,39,8,2.19,59,12,12,19,0,19')
 assert.equal(events.length,0)
 c.movers=[]
 big=false;tick()
 assert.equal(state(),'0.95,39.05,7,0,59.05,12.05,12.05,19.05,0,19.05')
 assert.equal(events.length,1)
 big=true;tick()
 assert.equal(state(),'0.95,39.05,7,0,59.05,12.05,12.05,19.05,0,19.05')
 const skate=s.includes('globalThis.SKATE_LESSONS=(()=>')?s:fs.readFileSync(path.join(__dirname,'skate-lessons.js'),'utf8')
 const section=skate.slice(skate.indexOf('globalThis.SKATE_LESSONS=(()=>'))
 const other=vm.createContext({mapBox:c.mapBox,tasksPanel:{style:{}},document:{hidden:false},state:'play',phase:'race',loan:null,circle:{pulse:nil,contains:()=>false},course:[0,1],started:true,remaining:1,task:0,caption:'',MH:c.MH})
 vm.runInContext(section.slice(section.indexOf('const paused=()=>'),section.indexOf('function save(stage)'))+'\n'+section.slice(section.indexOf('function frame(dt){'),section.indexOf('function callout(){')),other)
 for(let i=0;i<100;i++)other.frame(.05)
 assert.equal(other.remaining,1)
 big=false;other.frame(.05)
 assert.equal(other.remaining,.95)

 // The poster job counts orders. Story deliveries separately calculate real tips.
 events.length=0
 Object.assign(c.MH,{near:()=>true,remove:nil,load:()=>0,save:nil})
 c.delNext=nil
 c.missionDone=(id,text)=>events.push(text)
 for(let n=0;n<3;n++){
  vm.runInContext('DEL.stage=1',c)
  missions['jobs.delivery'].frame(.05)
 }
 assert.deepEqual(events,['Delivered! Two to go.','Delivered! One to go.','All three delivered hot!'])

 // Banked gum must never fly to the origin when the watch hides its destination.
 const removed=[],counts=[],gumFlights=new Set([9,10].map(count=>({count,layer:{remove:()=>removed.push(count)}})))
 const gum=vm.createContext({gumFlights,gumIcon:{getBoundingClientRect:()=>({width:0,height:0})},
  cnt:{style:{display:'flex'}},setGumCount:n=>counts.push(n)})
 vm.runInContext(slice('function animateGum(now){','let trailPan=null;'),gum)
 gum.animateGum(100)
 gum.animateGum(200)
 assert.deepEqual(removed,[9,10])
 assert.deepEqual(counts,[10])
 assert.equal(gumFlights.size,0)
 assert.equal(gum.gumFrameId,null)

 const actions=[],node=()=>({style:{},classList:{add:nil},setAttribute(k,v){this[k]=v},
  appendChild(n){this.last=n}})
 const hud=vm.createContext({document:{createElement:node,getElementById:()=>({innerHTML:'watch icon'})},
  mHud:node(),missionStop:()=>actions.push('stop')})
 vm.runInContext(slice('function missionHud(title,','// ---- the debug Tasks list'),hud)
 const click=()=>hud.mHud.last.onclick({stopPropagation:nil})
 hud.missionHud('Job','Action')
 assert.equal(hud.mHud.last.textContent,'Stop')
 click()
 hud.missionHud('Job','Directions',()=>actions.push('hide'))
 assert.equal(hud.mHud.last.innerHTML,'watch icon')
 click()
 assert.deepEqual(actions,['stop','hide'])
 console.log('UI consistency passed · map pause and resume, delivery progress, hidden gum target, Stop and Hide')
}
