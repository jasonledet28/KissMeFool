// Play the production cabinets using their public direction and button controls. Inspect
// the text that reaches the glass, with a private score store for each run.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const source=fs.readFileSync(path.join(__dirname,'arcade-games.js'),'utf8')
if(process.argv[2])assert(fs.readFileSync(process.argv[2],'utf8').includes(source),'Stale arcade-games.js')

function play(index,hz,taps,until,turns={},device={}){
 const lines=[],seen=new Set(),saved=new Map()
 let macPosition
 const g=new Proxy({
  fillRect(x,y,w,h){if(x===0&&y===0&&w===320&&h===232)lines.length=0},
  translate(x,y){if(index===0)macPosition=[x,y]},
  fillText(t){lines.push(t);seen.add(t)}
 },{get:(o,k)=>o[k]??(()=>{})})
 const world={...device,MH:{load:(k,init)=>saved.get(k)??init,save:(k,v)=>saved.set(k,v)}}
 vm.runInNewContext(source,world)
 const screen={width:320,height:232,getContext:()=>g}
 const game=world.cabinetGame(index,screen)
 const touch=device.navigator||device.matchMedia
 const start=touch?(index===2?'BUTTON':'D-PAD'):'TAP'
 assert(lines.includes(start+' TO START'))
 if(touch)assert(!lines.some(t=>/TAP |STICK/.test(t)))
 game.tap()
 // Cues are expressed in 60 Hz ticks, on even boundaries for 30 Hz.
 const delta=60/hz
 for(let tick=0;tick<until;tick+=delta){
  if(turns[tick])game.direction(turns[tick])
  if(taps.includes(tick))game.tap()
  game.frame(1/hz)
 }
 const score=Number(lines.find(t=>t.startsWith('SCORE  ')).slice(7))
 game.saveBest()
 if(score>0)assert.deepEqual([...saved.values()],[score])
 return {game,score,seen,lines,macPosition}
}
for(const hz of [30,60,120]){
 const chase=play(0,hz,[],72)
 assert(chase.seen.has('POWER SHOES!  +5')&&chase.lines.includes('CHOMP!  +15'))
 assert.equal(chase.score,24,'Power shoes, then one bite before moving on')
 // Follow the same lane after losing a life. The shoes are gone and
 // the meatball must hit Mac before he can reach the right wall.
 const exposed=play(0,hz,[],674)
 for(const cue of ['EAT BLUE RIVALS!','LAST BITES!','POWER OVER!','OUCH!','TRY AGAIN!'])assert(exposed.seen.has(cue),cue)
 assert(exposed.lines.includes('OUCH!')&&exposed.macPosition[0]<270,'Passed through the meatball after respawn')
 assert.equal(exposed.score,26,'No second award without shoes')
 const junction=play(0,hz,[],72,{16:'up'})
 assert.equal(junction.score,10,'An early direction turns at the next intersection')
 const reverse=play(0,hz,[50],72)
 assert.equal(reverse.score,8,'Reverse mid-lane without eating the same gum twice')
 const left=play(0,hz,[],72,{0:'left'})
 assert.equal(left.score,6,'Take the other route from the start')
 // The starting lane ends at both bottom corners. Check where the noodle
 // is drawn, including retracing a lane whose gum is already gone.
 assert.deepEqual(play(0,hz,[],108).macPosition,[300,195],'Wait at the right wall')
 assert.deepEqual(play(0,hz,[],108,{0:'left'}).macPosition,[20,195],'Wait at the left wall')
 assert.deepEqual(play(0,hz,[],108,{72:'up'}).macPosition,[300,162],'Take a queued turn after the bite pause')
 assert.deepEqual(play(0,hz,[],132,{108:'up'}).macPosition,[300,154],'Turn from a stop')
 assert.deepEqual(play(0,hz,[108],132).macPosition,[259,195],'Reverse from a stop')
 const crossing=play(1,hz,[0,12,24,36,48,60,194,206,218,230,242,254],280)
 assert(!crossing.seen.has('WAIT')&&!crossing.seen.has('GO'))
 assert(crossing.lines.includes('CLEAN RUN!  +3'))
 assert.equal(crossing.score,25,'Bonus starts on the second block')
 const ollie=play(2,hz,[86,172],240)
 assert.equal(ollie.score,4,'Two obstacles and one smiley')
 const flip=play(2,hz,[86,100,104,172,186],410)
 assert(flip.seen.has('KICKFLIP  +3')&&flip.seen.has('BAIL!')&&flip.lines.includes('GAME OVER'))
 assert.equal(flip.score,10,'One trick per successful jump')
 flip.game.tap()
 assert(flip.lines.includes('SCORE  0')&&flip.lines.includes('BEST  10'))
 const practice=play(2,hz,[0,20],120)
 assert.equal(practice.score,0,'No trick bonus without clearing an obstacle')
 const soft=play(2,hz,[60],144,{102:'right'})
 assert(soft.seen.has('TRE FLIP  +3')&&!soft.seen.has('BAIL!'),'Catch the deck on the bag')
 assert.equal(soft.score,4,'A soft landing scores once')
 const bin=play(2,hz,[86,144],220)
 assert(bin.seen.has('BAIL!'),'Bins cannot cushion a landing')
}
// The first flick wins, even when the button and arrow arrive in the
// opposite order. A last-moment flick gets enough time to show the turn.
for(const [dir,name] of Object.entries({up:'HEELFLIP',down:'360 SHOVE-IT',left:'FRONTSIDE 360',right:'TRE FLIP'})){
 const early=play(2,30,[86,90],150,{86:dir,88:dir==='up'?'down':'up'})
 const late=play(2,60,[86],166,{137:dir})
 for(const round of [early,late]){
  assert(round.seen.has(name+'  +3'),name+' landed')
  assert.equal(round.score,4,'One trick per jump')
 }
}
// Check the artwork itself. Previously the pivot was in the right lane
// but both shoes were standing on the divider below it.
for(const hz of [30,60,120]){
 const world={MH:{load:(_,d)=>d,save:()=>{}}}
 vm.runInNewContext(source,world)
 let origin,shadow,feet
 const g=new Proxy({
  translate(x,y){origin=[x,y];feet=[]},
  restore(){origin=null},
  stroke(){if(origin&&this.strokeStyle==='#1f263988')shadow=origin[1]+this.lastY},
  lineTo(x,y){this.lastY=y},
  fillRect(x,y,w,h){
   if(origin&&this.fillStyle==='#fff3cf'&&h>2&&h<4)feet.push([origin[0]+x+w/2,origin[1]+y+h/2])
  }
 },{get:(o,k)=>o[k]??(()=>{})})
 const start=()=>world.cabinetGame(1,{width:320,height:232,getContext:()=>g})
 const game=start()
 function planted(x,y){
  assert.equal(feet.length,2)
  assert(Math.abs((feet[0][0]+feet[1][0])/2-x)<1)
  for(const [,sole] of feet)assert(Math.abs(sole-y)<1,'Shoe outside lane center at '+y)
  assert.equal(shadow,y)
 }
 game.tap()
 planted(160,204)
 for(const y of [164,139,114,89,64,47]){
  game.tap()
  for(let f=0;f<hz/5;f++)game.frame(1/hz)
  planted(160,y)
 }
 for(let row=1;row<=5;row++){
  game.demo(.33+row*.56-.1)
  planted(160,189-row*25)
 }
 // There is room to take one step in any direction on the first lane.
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
  if(!x&&!y)continue
  const round=start()
  round.tap()
  for(const [dx,dy] of [[0,1],[x,y]]){
   round.steer(dx,dy)
   round.steer(0,0,true)
   for(let f=0;f<hz/5;f++)round.frame(1/hz)
  }
  planted(160+x*22,[204,164,139][1+y])
 }
}
// Observe the rider's pixels through the cabinet API. Even an immediate
// flip request must let the tail hit the pavement before the deck rolls.
for(const flip of [false,true]){
 const world={MH:{load:(_,d)=>d,save:()=>{}}}
 vm.runInNewContext(source,world)
 let rider=false,head,edge
 const g=new Proxy({
  translate(x,y){if(x===72&&y===161){rider=true;head=Infinity;edge=[]}},
  restore(){rider=false},
  fillRect(x,y,w,h){
   if(!rider)return
   head=Math.min(head,y)
   if(this.fillStyle==='#fa6939')edge.push(y+h)
  }
 },{get:(o,k)=>o[k]??(()=>{})})
 const game=world.cabinetGame(2,{width:320,height:232,getContext:()=>g})
 game.tap()
 const cruise=head
 game.tap()
 if(flip)game.tap()
 game.frame(1/30)
 assert(head>cruise,'Tony crouches')
 game.frame(1/30)
 assert(edge[0]===21&&edge.at(-1)<0,'Tail strikes pavement with nose raised')
 for(let i=0;i<6;i++)game.frame(1/15)
 assert(edge[0]<-50&&edge[0]===edge.at(-1),'Level the board in the air')
 for(let i=0;i<6;i++)game.frame(1/15)
 assert(edge[0]===13&&edge.at(-1)===13,'Land level')
 game.frame(1/15)
 assert(head>cruise,'Bend on landing')
}
// A complete route with two reversals, recorded at the joystick. This
// catches disconnected streets or a final gum that cannot be collected.
const route={39:'up',110:'right',145:'up',168:'left',332:'down',379:'right',450:'down',473:'right',
 531:'down',555:'right',684:'up',754:'left',789:'down',812:'right',848:'up',871:'left',
 906:'down',953:'left',1011:'up',1058:'left',1129:'up',1152:'right',1222:'down',1269:'right',
 1293:'down',1316:'left',1375:'up',1422:'left',1457:'down',1527:'left',1562:'up'}
const block=play(0,60,[492,896],1668,route)
assert(block.seen.has('BLOCK CLEAR!  +50')&&block.lines.some(t=>t.startsWith('BLOCK 2 ')))
for(let i=0;i<3;i++){
 const mobile=play(i,60,[],2,{},{navigator:{maxTouchPoints:5}})
 assert(mobile.lines.some(t=>t.includes('D-PAD')))
 assert.equal(mobile.lines.some(t=>t.includes('BUTTON')),i===2)
 assert(!mobile.lines.some(t=>/STICK|ARROWS/.test(t)))
 play(i,60,[],2,{},{matchMedia:()=>({matches:true})})
}
console.log('Cabinets OK · steer, reverse, chase, level clear, clean crossings, kickflips, replay, touch prompts')
