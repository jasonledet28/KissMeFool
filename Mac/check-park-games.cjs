// Exercise the park seats through the same Three.js camera, raycast and UI as Playtest.
// Supply Park.html to check that the packaged scripts match these sources.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const park=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const modules=['chess-rules','chess-art','checkers-rules','checkers-table','domino-rules','domino-table','park-chess']
const code=modules.map(name=>{
  const source=fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
  if(park)assert(park.includes(source),'Stale park game: '+name)
  return source
}).join('\n')

const noop=()=>{},events={},status={},restart={setAttribute:noop},leave={setAttribute:noop}
const choices={hidden:true,replaceChildren:noop,append:noop}
const ui={
  querySelector:s=>({'.choices':choices,'.restart':restart,'.leave':leave,'[role=status]':status})[s],
  addEventListener:(k,fn)=>events[k]=fn
}
// Track board markings separately from the pieces and the text above the table.
let marks=[]
function canvas(){
  const c={getContext:()=>ctx}
  const ctx=new Proxy({
    getImageData:()=>({data:[0,0,0,255]}),
    fillRect(x,y,w,h){
      if(w===1088&&h===1088)marks=[]
      marks.push(['fill',this.fillStyle,x,y,w,h])
    },
    fillText(t){marks.push(['text',t])},
    arc(x,y,r){marks.push(['circle',x,y,r])},
    roundRect(x,y,w,h){marks.push(['round',x,y,w,h])},
    strokeRect(x,y,w,h){marks.push(['edge',this.strokeStyle,x,y,w,h])}
  },{get:(o,k)=>o[k]??noop})
  return c
}
const document={createElement:t=>t==='canvas'?canvas():ui,getElementById:()=>({}),
  body:{appendChild:noop,classList:{add:noop,remove:noop}}}
const P={x:0,z:0,grounded:true},cam=new THREE.PerspectiveCamera(60,16/9,.01,100),shoeRoot={visible:true}
const world={THREE,document,P,cam,shoeRoot,SHOES:[],Path2D:class{},INTERIOR:{on:false},mapBox:{classList:{contains:()=>false}},
  addEventListener:(k,fn)=>events[k]=fn,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),inp:{},bubbleEl:{style:{}},
  shoeStick:{digital:new Set(),release:noop},jumpSources:new Set(),talkNear:null,tiltKey:0}
vm.runInNewContext(code,world)
const {parkChess:play,parkChessRules:chess,parkCheckersRules:checkers,parkDominoRules:domino}=world
const scene=new THREE.Scene()
let board
for(const [i,name] of ['chess','checkers','dominoes'].entries()){
  const group=new THREE.Group(),model=new THREE.Group()
  scene.add(group);group.add(model);group.position.x=i*4;model.scale.setScalar(.02)
  group.userData.playTurn=noop
  for(const id of ['Idle chess -1','Idle chess 1','Idle '+name,'Move -1','Move 1','Near player']){
    const p=new THREE.Group();p.name=id;model.add(p)
  }
  play.register(group,model,name)
}
function frames(n){
  for(let i=0;i<n;i++){
    play.frame(1/60)
    scene.updateMatrixWorld(true)
  }
}
function project(x,y){
  const p=board.localToWorld(new THREE.Vector3((x-544)/16,(544-y)/16,0)).project(cam)
  return {clientX:(p.x+1)*world.innerWidth/2,clientY:(1-p.y)*world.innerHeight/2}
}
function tap(x,y){
  events.pointerdown({...project(x,y),target:{closest:()=>false},stopPropagation:noop})
}
const square=i=>tap(124+i%8*120,124+(i>>3)*120)
const marked=(...args)=>marks.some(m=>args.every((v,i)=>v===m[i]))
function sit(i,name){
  P.x=i*4
  cam.position.set(P.x,1,2);cam.lookAt(P.x,0,0)
  const cue=play.cue()
  assert.equal(cue.tableGame,name)
  cue.onSelect();frames(50)
  assert(play.active&&!play.cue()&&!shoeRoot.visible&&!ui.hidden)
  board=cue.obj.children.at(-1).children[0]
  for(const x of [64,1024])for(const y of [64,1024]){
    const {clientX,clientY}=project(x,y)
    assert(clientX>=0&&clientX<=world.innerWidth&&clientY>=status.parentElement.getBoundingClientRect().bottom&&clientY<=world.innerHeight,
      name+' playable square clipped at '+world.innerWidth)
  }
}
function exit(){
  leave.onclick();frames(31)
  assert(!play.active&&ui.hidden&&shoeRoot.visible&&cam.view?.enabled!==true)
  assert(cam.position.distanceTo(new THREE.Vector3(P.x,1,2))<1e-8)
}
// Start specific legal positions without changing either game rules or real saves.
function startWith(rules,fn,position){
  const start=rules[fn]
  rules[fn]=()=>position
  restart.onclick()
  rules[fn]=start
}
const pieces=squares=>Object.assign(Array(64).fill(''),squares)
for(const [w,h] of [[568,320],[1024,768],[1440,810]]){
  world.innerWidth=w;world.innerHeight=h;cam.aspect=w/h;cam.updateProjectionMatrix()
  status.parentElement={getBoundingClientRect:()=>({bottom:40+Math.min(64,Math.max(44,h*.07))})}

  sit(0,'chess')
  assert.equal(status.textContent,'Your move')
  assert.equal(marks.filter(m=>m[0]==='round').length,10) // Eight pawns and two knights
  square(52)
  assert(marked('circle',604,724)&&marked('circle',604,604)) // e3 and e4
  square(36);frames(18)
  assert.equal(status.textContent,'Their move')
  assert(marked('edge','#ffcc43',551,551))
  frames(77);assert.equal(status.textContent,'Your move')
  startWith(chess,'start',{...chess.start(),rights:'',board:pieces({0:'k',4:'r',60:'K'})})
  assert.equal(status.textContent,'Check · Your move')
  assert(marked('fill','#ee6549',544,904))
  restart.onclick();square(52);square(36);frames(20)
  restart.onclick();frames(90)
  assert.equal(status.textContent,'Your move')
  assert(!marked('edge','#ffcc43'))
  exit()

  sit(1,'checkers')
  square(40);assert(marked('circle',244,604))
  square(33);frames(16)
  assert.equal(status.textContent,'Their move')
  frames(77);assert.match(status.textContent,/Your move|Jump required/)
  startWith(checkers,'initial',{...checkers.initial(),board:pieces({42:'r',35:'b',21:'b'})})
  assert.equal(status.textContent,'Jump required')
  square(42);assert(marked('edge','#ff9478',430,550))
  square(35);frames(24) // Tap the captured checker itself
  assert.equal(status.textContent,'Jump again')
  square(14);frames(24) // Tap the landing square of the forced second jump
  assert.equal(status.textContent,'You win!')
  restart.onclick();assert.equal(status.textContent,'Your move')
  exit()

  sit(2,'dominoes')
  assert.equal(status.textContent,'Pick a tile')
  // A fixed deal ensures the opponent can reply immediately without drawing.
  startWith(domino,'start',{hands:[[[4,-1],[1,3],[2,2]],[[5,3],[6,6]]],stock:[],chain:[],links:[],turn:0,winner:null})
  tap(544,935);assert.equal(status.textContent,'Place tile')
  tap(544,499);frames(21);assert.equal(status.textContent,'Their move')
  frames(88);assert.equal(status.textContent,'Pick a tile')
  const game={hands:[[[2,5]],[[1,2],[4,4]]],stock:[],chain:[[5,5]],links:[{parent:-1,port:0}],turn:0,winner:null}
  startWith(domino,'start',game)
  tap(544,935);assert.equal(status.textContent,'Tap a +')
  tap(544,609);frames(21) // Hit the lower branch of the opening double off-centre
  assert.equal(game.links[1].port,1)
  assert.equal(status.textContent,'You win!')
  assert(marked('text','Pips left   0  /  11'))
  const draw={hands:[[[2,3]],[[4,4]]],stock:[[6,-1]],chain:[[5,5]],links:[{parent:-1,port:0}],turn:0,winner:null}
  startWith(domino,'start',draw)
  assert.equal(status.textContent,'Draw a tile')
  tap(544,715);assert.equal(status.textContent,'Pick a tile')
  assert.equal(draw.hands[0].length,2)
  restart.onclick();assert.equal(status.textContent,'Pick a tile')
  exit()
}
console.log('Park games OK · three camera sizes, legal moves, opponent replies, captures, branches, restart and exit')
