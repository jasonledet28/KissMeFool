// Drive complete rounds through production controls without mutating player data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync(path.join(__dirname,'arcade-games.js'),'utf8')
if(process.argv[2])assert(fs.readFileSync(process.argv[2],'utf8').includes(source))
function play(index,hz,touch=false){
 const labels=[],best=new Map()
 const context=new Proxy({
  fillRect(x,y,w,h){if(w===320&&h===232)labels.length=0},
  fillText(s){labels.push(s)}
 },{get:(o,k)=>o[k]??(()=>{})})
 const host={navigator:{maxTouchPoints:touch?5:0},MH:{load:(k,d)=>best.get(k)??d,save:(k,v)=>best.set(k,v)}}
 vm.runInNewContext(source,host)
 const game=host.cabinetGame(index,{width:320,height:232,getContext:()=>context})
 const ticks=n=>{for(let i=0;i<n*hz/60;i++)game.frame(1/hz)}
 const score=()=>Number(labels.find(s=>s.startsWith('SCORE  ')).slice(7))
 game.tap()
 return {game,ticks,score,labels,best}
}
// Wait and hop intervals in 60 Hz ticks. All 25 crossings, then the first
// street returns with traffic moving in the other direction.
const route=[
 [[0,12],[62,12],[32,20],[0,12],[52,12]],
 [[28,20],[0,16],[0,16],[0,12],[0,14]],
 [[258,20],[24,20],[28,20],[248,20],[0,16]],
 [[80,20],[0,12],[10,20],[66,12],[12,12]],
 [[206,12],[86,16],[52,20],[252,12],[168,20]]
]
const streets=['PARK SLOPE','RED HOOK','FLATBUSH','CONEY ISLAND','PROSPECT PARK']
for(const hz of [30,60,120]){
 const {game,ticks,labels,score}=play(1,hz)
 for(const [street,neighbors] of route.entries()){
  for(const [n,[delay,interval]] of neighbors.entries()){
   assert(labels.includes('LEVEL '+(street+1)),labels)
   ticks(delay)
   const before=score()
   for(let step=0;step<6;step++){
    if(hz===60)game.tap()
    else{game.steer(0,1);game.steer(0,0,true)}
    ticks(interval)
   }
   assert(labels.includes(streets[street]+'   '+(n+1)+'/5 SAFE'),labels)
   assert.equal(labels.includes('ALL 5 ACROSS!'),n===4)
   if(n===4)assert(labels.includes('NEXT  '+streets[(street+1)%5]),labels)
   assert([11,14].includes(score()-before))
   game.steer(-1,1);game.tap();game.steer(0,0,true)
   ticks(n===4?100:44)
   assert(labels.includes('LEVEL '+(street+(n===4?2:1))),labels)
  }
 }
 assert(labels.includes('PARK SLOPE   0/5 SAFE'))
}
// A crash must not reset the score or skip to a restart on a held stick.
// A deliberate retry resets the run and keeps the record.
for(const touch of [false,true])for(const [i,cue] of ['PASTA DOWN!','WIPEOUT!','BAIL!'].entries()){
 const {game,ticks,labels,score,best}=play(i,60,touch)
 if(i===1)game.tap()
 if(i===2){ticks(86);game.tap()}
 let lost=0
 for(let f=0;f<2000&&!labels.includes(cue);f++){
  const hit=labels.includes('OUCH!')
  ticks(1)
  if(!hit&&labels.includes('OUCH!'))lost++
 }
 assert(labels.includes(cue),labels)
 if(i===0)assert.equal(lost,2)
 const total=score()
 assert(total>0&&[...best.values()].includes(total))
 for(let f=0;f<26;f++){
  game.tap();game.direction('up');game.steer?.(1,0)
  ticks(1)
  assert(labels.includes(cue)&&score()===total)
 }
 ticks(86)
 assert(labels.includes('GAME OVER')&&!labels.includes('OUCH!'),labels)
 game.steer?.(0,0,true)
 assert(labels.includes('GAME OVER'))
 game.tap()
 assert(score()===0&&labels.includes('BEST  '+total)&&!labels.includes('GAME OVER'))
}
console.log('All five group crossings at 30/60/120 Hz, return lap, three failures and replay with best scores passed.')
