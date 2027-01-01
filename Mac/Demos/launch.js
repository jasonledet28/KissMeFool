// Run the same wire chapter with session-only saves. Scribble Studio supplies a
// disposable copy of its normal playtest data. Offline, use the bundled block.
let started=false
async function startStudy(){
 if(started)return
 started=true
 const data=location.hash==='#lab'?await new Promise(resolve=>{
  function receive(e){
   if(e.source!==parent||!e.data?.studyWire)return
   window.removeEventListener('message',receive)
   resolve(e.data.studyWire)
  }
  window.addEventListener('message',receive)
 }):{world:{},actors:[],appearance:{},dialogue:{},motions:{},gameTools:{},mode:'wire'}
 data.noWorldEdit=true
 try{
  await window.runLab(data)
  document.body.classList.remove('storyLoading')
 }catch(e){
  console.error(e)
  document.body.classList.remove('storyLoading')
  $('studyError').hidden=false
  $('studyError').textContent='The 3D opening could not start. '+e.message
 }
}
