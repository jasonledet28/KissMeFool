// From workspace: node Mac/check-review-cadence.cjs [Mac/rig-review.js | packaged editor.js]
// Actual Studio review transport and hold scheduler. Stub only display and host services.
// Does not touch saved settings, running browser, gameplay or native windows.
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.argv[2]||'Mac/rig-review.js'
const src=fs.readFileSync(file,'utf8').split('function createMotionReview(animation){')[1]
assert(src,'Missing Studio motion review')
const block=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
const initial=src.match(/let cadence=([^,]+), exposure=0/)[1]
const frame=src.match(/function frameAtPhase[^\n]+/)[0]
const transport=block(' function seek(',' function tile(')
const controls=block("  if(animation){\n   const rates=by('Cadence')", "  by('Speed').onchange=")
const projected=src.includes('  render({c,ctx,seconds,thumb},phase){')
const projection=projected?block('  render({c,ctx,seconds,thumb},phase){','  dispose:()=>engine.dispose()'):''
const make=new Function('animation','speed','tiles',`
const buttons=[8,12,18,24,0].map(fps=>({dataset:{fps},setAttribute(k,v){this[k]=v}}))
const dom=animation?{Cadence:{querySelectorAll(){return buttons}}}:{},by=name=>dom[name]??={},noop=()=>{}
const ready=true,active=true,solo=tiles[0],layout='All poses',act=solo.c.act
let raf=0,last=0,phase=0,playing=true,cadence=${initial},exposure=0
const cancelAnimationFrame=noop,requestAnimationFrame=noop,transport=noop,pinUI=noop
const stage={},character='pizza',zoom=1,copy=noop,engine={draw(a,t,yaw,opts){dom[a]??=[];dom[a].push(t)}}
const projection={${projection}}
const window={characterPose(c,t){dom[c.act]??=[];dom[c.act].push(t);return {}}}
${frame}
${transport}
${controls}
return {loop,seek,togglePlay,dom,change:n=>{const b=buttons.find(b=>b.dataset.fps===n);b.onclick();if(buttons.filter(x=>x['aria-pressed']==='true').length!==1||b['aria-pressed']!=='true')throw Error('active button')}}
`)
const close=(a,b,label)=>assert(Math.abs(a-b)<1e-7,label+' '+a+' vs '+b)
const tile=(act,seconds,speed,thumb=false)=>({c:Object.freeze({act,dir:2,speed,bounce:124,tilt:100}),frames:Math.round(24*seconds),seconds,thumb,phase:0})
const startup=make(true,1,[tile('Walk',1,100)])
for(let i=0;i<=60;i++)startup.loop(100+i*1000/60)
assert.equal(startup.dom.Walk.length,13,'initial pose plus twelve exposures in one second')
let runs=0
for(const hz of [60,120])for(const fps of [8,12,18,24])for(const speed of [.5,1,1.5]){
 const tiles=[tile('Walk',1,96),tile('Run',.5,68),tile('Talk',1.5,100),tile('Wave',2,100),tile('Idle',3,125),tile('Rest',1,100),tile('Thumbnail',1,100,true)]
 const api=make(true,speed,tiles)
 api.change(fps)
 const seconds=4
 for(let i=0;i<=hz*seconds;i++)api.loop(100+i*1000/hz)
 for(const t of tiles){
  const a=t.c.act,out=api.dom[a],held=a==='Rest'||(projected&&t.thumb)
  assert.equal(out.length,held?1:1+fps*seconds*speed,a+' unique exposures at '+fps)
  if(!held){
   close(t.phase,seconds*speed*t.c.speed/100/t.seconds,a+' cycle duration')
   for(let i=0;i<out.length;i++)close(out[i],projected?i/fps:i/fps*t.c.speed/100/t.seconds,a+' source time')
  }
 }
 api.togglePlay()
 const hold=tiles[0].phase
 api.loop(10000)
 close(tiles[0].phase,hold,'Pause')
 api.seek(7,2)
 close(tiles[0].phase,2+7/24,'Scrub and pin')
 api.change(0)
 api.togglePlay()
 for(let i=0;i<=hz;i++)api.loop(11000+i*1000/hz)
 close(tiles[0].phase,2+7/24+speed*.96,'Resume Native')
 runs++
}
const flat=make(false,1,[tile('Walk',1,100)])
assert(!flat.dom.Cadence)
for(let i=0;i<=60;i++)flat.loop(100+i*1000/60)
assert.equal(flat.dom.Walk.length,25,'Saved 2D keeps its native exposures')
console.log(runs,'Studio cadence checks passed: 8/12/18/24 fps at 60/120 Hz, half/normal/1.5x with varied source speed, shared tile timing, still, thumbnail, pause, seek, Native and 2D isolation')
for(const hz of [60,120])for(const speed of [.5,1,1.5]){
 const t=tile('Walk',1,96),api=make(true,speed,[t])
 let fps=0
 for(let i=0;i<=hz*20;i++){
  if(i%17===0){
   fps=[8,12,18,24,0][Math.floor(i/17)%5]
   const u=t.phase
   api.change(fps);close(t.phase,u,'jump')
  }
  api.loop(100+i*1000/hz)
  const error=i/hz*speed-t.phase/.96
  assert(error>=-1e-7&&error<(fps?1/fps:0)+1e-7,'lost time '+error)
 }
 api.seek(7,2)
 for(const fps of [8,12,18,24,0]){
  api.change(fps);api.loop(60000)
  close(t.phase,2+7/24,'paused switch')
 }
}
console.log('Six mixed cadence trials passed: no drift on rate or paused switches.')
for(const interval of [83,125,170,250])for(const fps of [0,8,12,18,24]){
 const t=tile('Walk',1,96),api=make(true,1,[t])
 api.change(fps)
 for(let i=0;i<=100;i++)api.loop(100+i*interval)
 const expected=interval/10
 const err=expected-t.phase/.96
 assert(err>=-1e-7&&err<(fps?1/fps:0)+1e-7,'Visible cadence lost '+err+'s during '+expected+'s at '+fps+' fps with '+interval+'ms callbacks')
}
console.log('20 slow-callback trials passed, no timeline drift')
