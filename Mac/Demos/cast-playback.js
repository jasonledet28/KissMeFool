// One elapsed clock preserves the instant across look, subject and camera changes.
// The cast keeps its own stride lengths and cadence. Scrubbing aligns the same
// fraction of the action for everyone, then resumes from that pose.
function castPlayback(){
 const bar=by('performance'),slider=by('castPhase'),play=by('castPlay')
 const actions=['stand','idle','walk','run','jump','wave','talk']
 let action='stand',running=false,rate=1,elapsed=0,offset=0,steps=0,last=null,pending=0
 function sample(i){
  if(action==='stand')return null
  const {duration}=CastMotion.timing(keys[i],action)
  const time=elapsed+(offset+steps/48)*duration
  return {action,time,phase:time/duration%1}
 }
 function onStage(){return !by('sidewalk').hidden||subject!==3}
 function inMotion(){return running&&onStage()&&!document.hidden}
 function reflect(){
  const active=action!=='stand'
  mark('clips',actions.indexOf(action))
  play.textContent=running?'Ⅱ Pause':'▶ Play'
  play.setAttribute('aria-label',running?'Pause characters':'Play characters')
  play.disabled=slider.disabled=by('castRate').disabled=!active
  by('castPrev').disabled=by('castNext').disabled=!active
  position()
 }
 function position(){
  slider.value=Math.floor((sample(by('sidewalk').hidden&&subject>=0&&subject<3?subject:0)?.phase||0)*1000)
 }
 // Updating the button's text node between pointer down and up can
 // swallow the click in WKWebView. Only the playhead changes per frame.
 function paint(tickOnly=false){
  if(tickOnly)position()
  else reflect()
  if(!by('sidewalk').hidden)redrawCast()
  else if(subject!==3)redraw()
 }
 function schedule(){
  if(inMotion()&&!pending)pending=requestAnimationFrame(tick)
 }
 function tick(now){
  pending=0
  if(!inMotion()){last=null;return}
  if(last===null)last=now
  if(now-last>=1000/26){
   elapsed+=Math.min(150,now-last)*rate/1000
   last=now;paint(true)
  }
  schedule()
 }
 function sync(){
  last=null
  bar.hidden=!onStage()
  reflect();schedule()
 }
 function select(i){
  action=actions[i];elapsed=offset=steps=0;last=null;running=i!==0
  paint();schedule()
 }
 function seek(t){
  running=false;elapsed=steps=0;offset=t
  paint()
 }
 buttons(by('clips'),['Stand','Idle','Walk','Run','Hop','Wave','Talk'],select)
 play.onclick=()=>{running=!running;last=null;paint();schedule()}
 slider.oninput=()=>seek(+slider.value/1000)
 // Step relative to the paused pose. Do not reset faster actors to the
 // first character's phase when examining all three together.
 function nudge(delta){
  running=false;steps=(steps+delta+48)%48;paint()
 }
 by('castPrev').onclick=()=>nudge(-1)
 by('castNext').onclick=()=>nudge(1)
 by('castRate').onchange=e=>{rate=+e.target.value;last=null}
 window.addEventListener('visibilitychange',sync)
 return {sample,sync,inMotion,start:()=>select(matchMedia('(prefers-reduced-motion: reduce)').matches?0:1)}
}
