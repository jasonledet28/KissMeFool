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
  cut(game,'const {settings,remember}=','\n'),
  `const control=()=>({setAttribute(){},get valueAsNumber(){return +this.value}})
   const walkSlider=control(),walkValue=control(),baseWalk={},defaultWalk={}
   let walkPercent`,
  cut(game,'function setWalk(value)','paceMeter.onkeydown='),
  cut(game,'baseWalk.onclick=','function showWalk('),
  'return {settings,remember,walkSlider,walkValue,baseWalk,defaultWalk}'
 ].join('\n'))(window,data,localStorage)
 assert.equal(messages.length,0,'Opening the panel must not overwrite saved values')
 return controls
}
const shoeDefaults={'shoeStance.v2':160,shoeScalePercent:100,shoeForwardAngle:32.5,shoeToeOut:0,shoeLineWeight:100}
function checkShoes({settings},changes={}){
 for(const [key,value] of Object.entries({...shoeDefaults,...changes}))assert.equal(settings[key],value,key)
}
// Old Game tools settings must never re-enable street outlines. Keep authored
// strokes such as lettering intact, including on the sides of edited buildings.
const retired=['worldTexture','worldOutlines','blackInk','inkRange']
assert.doesNotMatch(game,/World outlines|worldInkAmount|worldInkRange|styleWorldContour|flatInkMap|inkCenter/)
const shader=cut(park,'const sketchMat=new THREE.ShaderMaterial','postScene.add(')
assert.doesNotMatch(shader,/worldTexture|paper tooth/)
assert.doesNotMatch(game,/World texture|textureToggle/)
assert.equal((shader.match(/texture2D\(tDiffuse/g)||[]).length,1,'No whole-frame stroke expansion')
const prefix='data:image/svg+xml;charset=utf-8,'
const streetSource=Function('prefix',cut(game,'function streetSource(src)','function texture(src)')+';return streetSource')(prefix)
const sample='<rect fill="#ceaf97" stroke="#222"/><path fill="none" stroke="#333"/>'
assert.equal(decodeURIComponent(streetSource(prefix+encodeURIComponent(sample)).slice(prefix.length)),sample.replace('#222','none'))
for(const native of [false,true]){
 const host=native?store():null,browser=store()
 const open=()=>launch(host,native?store():browser)
 // The editor stores a single preference object. Browser play persists each
 // field separately. Simulate an existing installation with only stance set.
 function seed(values){
  if(native)host.setItem('scribble.game-tools.v1',JSON.stringify(values))
  else for(const [key,value] of Object.entries(values))browser.setItem('scribble.'+key,JSON.stringify(value))
 }
 const fresh=open()
 checkShoes(fresh)
 assert.equal(fresh.settings.worldShadow,50)
 assert.equal(fresh.settings.scaleCastInk,true)
 assert.deepEqual([fresh.settings.castInkFar,fresh.settings.castInkMid,fresh.settings.castInkNear],[.75,2,3.5])
 seed({'shoeStance.v2':145,worldTexture:true,worldOutlines:true,blackInk:100,inkRange:60})
 const a=open()
 checkShoes(a,{'shoeStance.v2':145})
 for(const key of retired)assert(!(key in a.settings),key)
 const ink=({settings:v})=>[v.bodegaColor,v.bodegaOpacity,v.bodegaWeight]
 assert.deepEqual(ink(a),['material',65,100])
 a.remember({worldShadow:0,bodegaColor:'dark',bodegaOpacity:0,bodegaWeight:150})
 a.walkSlider.value='135';a.walkSlider.oninput()
 const custom={shoeScalePercent:115,shoeForwardAngle:-12.5,shoeToeOut:7,shoeLineWeight:85}
 a.remember({scaleCastInk:false,castInkFar:.5,castInkMid:2.75,castInkNear:5,joystick:'auto',modelDetail:75,...custom})
 const b=open()
 assert.equal(b.settings.worldShadow,0)
 assert.equal(b.settings.scaleCastInk,false)
 assert.deepEqual([b.settings.castInkFar,b.settings.castInkMid,b.settings.castInkNear],[.5,2.75,5])
 checkShoes(b,{'shoeStance.v2':145,...custom})
 assert.deepEqual(ink(b),['dark',0,150])
 for(const key of retired)assert(!(key in b.settings),key)
 assert.equal(b.walkValue.value,'135%');assert.equal(b.settings.joystick,'auto')
 assert.equal(b.settings.modelDetail,75)
 b.remember({shoeForwardAngle:0,shoeToeOut:0})
 b.baseWalk.onclick();b.remember({worldShadow:100,bodegaOpacity:100,bodegaWeight:0})
 const c=open()
 assert.equal(c.settings.worldShadow,100)
 checkShoes(c,{'shoeStance.v2':145,...custom,shoeForwardAngle:0,shoeToeOut:0})
 assert.deepEqual(ink(c),['dark',100,0]);assert.equal(c.walkValue.value,'100%')
 if(native)assert.deepEqual([...host.map.keys()],['scribble.game-tools.v1'])
 for(const values of [
  {'shoeStance.v2':50,shoeScalePercent:70,shoeForwardAngle:-90,shoeToeOut:-20,shoeLineWeight:40},
  {'shoeStance.v2':200,shoeScalePercent:150,shoeForwardAngle:90,shoeToeOut:20,shoeLineWeight:200}
 ]){
  open().remember(values)
  checkShoes(open(),values)
 }
 // Out-of-range, off-step and nonnumeric saved values fall back individually.
 for(const invalid of [
  {shoeScalePercent:65,shoeForwardAngle:-90.5,shoeToeOut:-21,shoeLineWeight:35},
  {shoeScalePercent:155,shoeForwardAngle:90.5,shoeToeOut:21,shoeLineWeight:205},
  {shoeScalePercent:111,shoeForwardAngle:2.25,shoeToeOut:4.5,shoeLineWeight:99},
  {shoeScalePercent:'115',shoeForwardAngle:'0',shoeToeOut:true,shoeLineWeight:null}
 ]){
  seed({'shoeStance.v2':145,...invalid})
  checkShoes(open(),{'shoeStance.v2':145})
 }
 seed({bodegaColor:'bad',bodegaWeight:151,bodegaOpacity:-1})
 assert.deepEqual(ink(open()),['material',65,100])
 seed({...custom,'shoeStance.v2':199,shoeLineWeight:0})
 checkShoes(open(),{...custom,shoeLineWeight:100})
}
const legacy=store()
legacy.setItem('scribble.worldTexture','true');legacy.setItem('scribble.walkPercent','140')
legacy.setItem('scribble.inkRange','-5');legacy.setItem('scribble.blackInk','oops')
const result=launch(null,legacy).settings
assert.equal(result.walkPercent,140)
for(const key of retired)assert(!(key in result),key)
console.log('Browser and fresh Playtest launches restored game tools and shoe settings, including legacy stance, zero angles, limits and invalid-value fallback.')
