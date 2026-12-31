// Run against source, or pass a packaged runtime.js. The Mac bridge gets a
// new game store every launch while the editor keeps its own preferences.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=process.argv[2]||path.join(__dirname,'runtime.js')
const read=f=>fs.readFileSync(f,'utf8')
const game=read(file),lab=read(path.join(path.dirname(file),'editor.js'))
const park=read(process.argv[2]?path.join(path.dirname(file),'Park.html'):path.join(__dirname,'Game/neighborhood.html'))
function cut(s,from,to){
 const i=s.indexOf(from),j=s.indexOf(to,i+from.length)
 assert(i>=0&&j>i,from)
 return s.slice(i,j)
}
function store(){
 const map=new Map()
 return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
}
function editor(localStorage){
 const window={},data={}
 Function('localStorage','window','data',[
  cut(lab,'const gameToolsKey=','function packLiveRig('),
  cut(lab,'window.savePlayEdits=','function change('),
  cut(lab,'try{data.gameTools=','note(\'Loading \'+project.name')
 ].join('\n'))(localStorage,window,data)
 return {window,data}
}
function launch(host,localStorage=store()){
 const {window:lab,data}=editor(host),messages=[]
 const window={labEditBridge:!!host,webkit:{messageHandlers:{studio:{postMessage(m){
  assert.equal(m.request,-1)
  assert.equal(lab.savePlayEdits(m.worldEdit),true)
  messages.push(m)
 }}}}}
 const controls=Function('window','data','localStorage',[
  cut(park,'const DEFAULT_WALK_PERCENT=','let walkPercent='),
  'const MH={'+cut(park,'save(k,v){try{localStorage','load(k,d)')+cut(park,'load(k,d){try{','\n')+'}',
  cut(game,'function gameToolPreferences(','window.runLab='),
  cut(game,'const {settings,remember}=','const contours='),
  `const control=()=>({setAttribute(){},get valueAsNumber(){return +this.value}})
   const radius=control(),amount=control(),outlines=control(),rangeText={},readout={},inkRange={value:settings.inkRange}
   const contours=new Map(),facadeSources=new Map(),textureToggle=control(),sketchMat={uniforms:{worldTexture:{}}}
   const walkSlider=control(),walkValue=control(),baseWalk={},defaultWalk={}
   let walkPercent`,
  cut(game,'radius.oninput=','scene.traverse('),
  cut(game,'function showInk(on)','const meter=document.createElement'),
  cut(game,'function showTexture(on)','function sliderRow('),
  cut(game,'function setWalk(value)','paceMeter.onkeydown='),
  cut(game,'baseWalk.onclick=','function showWalk('),
  'return {settings,remember,outlines,amount,radius,rangeText,readout,textureToggle,walkSlider,walkValue,baseWalk,defaultWalk}'
 ].join('\n'))(window,data,localStorage)
 assert.equal(messages.length,0,'Opening the panel must not overwrite saved values')
 return controls
}
for(const native of [false,true]){
 const host=native?store():null,browser=store()
 const open=()=>launch(host,native?store():browser)
 const fresh=open()
 assert.equal(fresh.settings.worldShadow,40)
 const a=open()
 a.remember({worldShadow:0})
 assert.equal(a.outlines.textContent,'On');assert.equal(a.readout.textContent,'68%')
 assert.equal(a.textureToggle.textContent,'Off')
 a.amount.value='50';a.amount.oninput()
 a.radius.value='29';a.radius.oninput()
 a.outlines.onclick();a.textureToggle.onclick()
 a.walkSlider.value='135';a.walkSlider.oninput()
 a.remember({joystick:'auto',modelDetail:75,'shoeStance.v2':145})
 const b=open()
 assert.equal(b.settings.worldShadow,0)
 b.remember({worldShadow:100})
 assert.equal(b.outlines.textContent,'Off');assert.equal(b.readout.textContent,'50%')
 assert.equal(b.textureToggle.textContent,'On');assert.equal(b.settings.inkRange,29)
 assert.equal(b.walkValue.value,'135%');assert.equal(b.settings.joystick,'auto')
 assert.equal(b.settings.modelDetail,75);assert.equal(b.settings['shoeStance.v2'],145)
 b.amount.value='0';b.amount.oninput();b.baseWalk.onclick();b.textureToggle.onclick()
 const c=open()
 assert.equal(c.settings.worldShadow,100)
 assert.equal(c.readout.textContent,'0%');assert.equal(c.outlines.textContent,'On')
 assert.equal(c.textureToggle.textContent,'Off');assert.equal(c.walkValue.value,'100%')
 if(native)assert.deepEqual([...host.map.keys()],['scribble.game-tools.v1'])
}
const legacy=store()
legacy.setItem('scribble.worldTexture','true');legacy.setItem('scribble.walkPercent','140')
legacy.setItem('scribble.inkRange','-5');legacy.setItem('scribble.blackInk','oops')
const result=launch(null,legacy).settings
assert.equal(result.worldTexture,true);assert.equal(result.walkPercent,140)
assert.equal(result.inkRange,40);assert.equal(result.blackInk,68)
console.log('Game tools restored after browser and fresh Playtest launches, including zero, off and legacy preferences.')
