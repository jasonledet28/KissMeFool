// Asset votes, drafts and rounds live alongside the other reviews. A vote
// alone never launches a job. The native host verifies the file and base ID.
function createReviewRounds({profiles,refresh}){
 const development=!!profiles
 const key=development?'developmentReview':'assetReview'
 const channel=development?'developmentRound':'assetRound'
 const folder=development?'Character Development Rounds':'Asset Rounds'
 const available=id=>development?profiles.some(p=>p.id===id):assetAvailable(id)
 const record=reviews[key]?.record||{},uploads=new Set()
 const queueKey=development?'scribble.development-review.follow.v1':'scribble.asset-review.follow.v1'
 let info,waiting=false,submitting=false,saving=false,warning='',message='',follow,saveTimer,replyTimer
 try{follow=JSON.parse(localStorage.getItem(queueKey)||'null')}catch{}
 const last=()=>info?.rounds.at(-1)
 const submitted=(id,v)=>{
  const old=last()?.record[id]
  return !!v?.draftId&&v.draftId===old?.draftId&&v.note===old.note&&v.reference===old.reference
 }
 function get(id){
  const row=record[id]
  if(!row)return development?{}:{vote:({keep:'Keep',revise:'Revise'})[reviewStatus(id)]||''}
  return submitted(id,row)?{vote:row.vote}:row
 }
 function history(id){
  const rows=(info?.rounds||[]).flatMap((r,i)=>r.changes[id]?[{...r.changes[id],label:'Round '+(i+1)}]:[]).reverse()
  const prior=!development&&reviews.items[id]
  if(prior?.notes?.trim())rows.push({label:'3D Object Study',note:prior.notes})
  return rows
 }
 function pending(){
  const ids=[]
  let missing
  for(const id of Object.keys(record)){
   if(!available(id))continue
   const v=get(id)
   if(v.reference&&!v.note?.trim())missing??=record[id].name
   if(v.note?.trim()||info?.retry&&last()?.changes[id]&&record[id].note?.trim())ids.push(id)
  }
  const ready=!!info&&ids.length>0&&!missing&&!uploads.size&&!saving&&!warning&&!waiting
  return {ids,missing,ready}
 }
 function state(){
  const {ids,missing,ready}=pending(),count=ids.length
  const action=submitting?'Starting…':follow?'Queued':info?.busy?(count?'Queue round':'In progress'):info?.retry?'Retry round':'Submit round'
  return {save:warning||(saving?'Saving…':reviews[key]?'Saved in Object Reviews.json':'Notes save automatically'),
   submitLabel:action+(count?' · '+count:''),disabled:!ready||!!follow,queued:!!follow,report:!!info?.report,notesLabel:'Notes',
   notice:missing?'Describe the image for '+missing+' before submitting.':
    follow?'Queued for the end of this round. Editing drafts cancels the queue.':
    message||info?.notice||''}
 }
 function save(id){
  const updated=new Date(Math.max(Date.now(),(Date.parse(reviews.updated)||0)+1)).toISOString()
  reviews[key]={type:development?'laces-development-v1':'laces-assets-v1',record,updated}
  reviews.updated=updated
  let local=false
  try{localStorage.setItem(reviewKey,JSON.stringify(reviews));local=true}catch{}
  saving=true;warning=''
  clearTimeout(saveTimer)
  function finish(ok){
   if(reviews[key].updated!==updated||!saving)return
   clearTimeout(saveTimer);saving=false
   warning=ok?'':local?'Saved in app only. Check Object Reviews.json.':'Could not save your feedback.'
   checkQueue();refresh(id)
  }
  window.reviewSaved=(time,ok)=>{if(time===updated)finish(ok)}
  saveTimer=setTimeout(()=>finish(false),4500)
  try{send({reviews})}catch{finish(false)}
 }
 function edit({id,name,group},patch){
  const before=get(id)
  const row={note:'',vote:'',...('vote' in patch?record[id]:before),id,name,group,build:labBuild,...patch}
  if('vote' in patch)delete row.voteBeforeNote
  else{
   if('note' in patch){
    if(!row.note.trim()){
     row.note=''
     row.vote=before.voteBeforeNote??row.vote
     delete row.voteBeforeNote
    }else if(!before.note?.trim()){
     row.voteBeforeNote=before.vote||''
     row.vote='Revise'
    }
   }
   // A second request can deliberately repeat a note from a previous round.
   if(!row.reference)delete row.reference
   if(!row.note&&!row.reference)delete row.draftId
   else if(!row.draftId||waiting)row.draftId=crypto.randomUUID()
  }
  if(row.vote||row.note||row.reference||(!development&&reviews.items[id]))record[id]=row
  else delete record[id]
  save(id)
 }
 function stamp(ids){
  return JSON.stringify(ids.sort().map(id=>{
   const v=record[id]
   return [id,v.draftId,v.note,v.reference,v.vote]
  }))
 }
 function cancel(reason='Queue canceled.'){
  follow=null;message=reason
  try{localStorage.removeItem(queueKey)}catch{}
  refresh()
 }
 function checkQueue(){
  if(!follow||!info||waiting)return
  const {ids,ready}=pending()
  if(follow.base!==last()?.id||follow.stamp!==stamp(ids)||info.retry||warning){
   cancel('Check the updated drafts before submitting again.');return
  }
  if(!info.busy&&ready){cancel('');request('submit')}
 }
 function request(action){
  if(waiting)return
  submitting=action==='submit';waiting=true;message=''
  clearTimeout(replyTimer)
  const missing=()=>{
   waiting=submitting=false
   message=info?'Check '+folder+' before retrying.':'Reopen Scribble Studio to enable '+folder+'. Your notes still autosave.'
   refresh()
  }
  replyTimer=setTimeout(missing,4500)
  try{
   const skip=Object.keys(record).filter(id=>!available(id))
   send({[channel]:action,...(submitting?{base:last()?.id||'',record,skip}:{})})
  }catch{clearTimeout(replyTimer);missing()}
 }
 function submit(){
  const {ids,ready}=pending()
  if(!ready||follow)return
  if(info.busy){
   const entry={base:last().id,stamp:stamp(ids)}
   try{localStorage.setItem(queueKey,JSON.stringify(entry));follow=entry}
   catch{message='Could not save the queue. Submit after this round finishes.'}
  }else request('submit')
  refresh()
 }
 window[channel+'State']=next=>{
  clearTimeout(replyTimer);waiting=submitting=false;info=next;message=''
  checkQueue();refresh()
 }
 function inbox(select){
  const dialog=document.createElement('dialog')
  dialog.id='arInboxDialog';dialog.setAttribute('aria-labelledby','arInboxTitle')
  dialog.innerHTML='<div class="line"><h2 id="arInboxTitle">'+(development?'Character Development notes':'Asset notes')+'</h2><button>Close</button></div>'
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  const groups={Drafts:[],Submitted:[],Votes:[]}
  for(const {id,name} of profiles||objectItems()){
   if(!available(id))continue
   const {note,vote,reference}=get(id),earlier=history(id)
   if(!note&&!vote&&!reference&&!earlier.length)continue
   const group=note||reference?'Drafts':earlier.length?'Submitted':'Votes'
   const button=document.createElement('button')
   button.className='ar-entry'
   const title=document.createElement('strong')
   title.textContent=[name,vote].filter(Boolean).join(' · ')
   button.append(title,note||(reference?'Image attached':earlier[0]?.note||''))
   button.onclick=()=>{dialog.close();select(id)}
   groups[group].push(button)
  }
  for(const [key,rows] of Object.entries(groups)){
   if(!rows.length)continue
   const label=document.createElement('h3')
   label.textContent=key+' · '+rows.length
   dialog.append(label,...rows)
  }
  if(dialog.children.length===1)dialog.append('Your feedback and votes will appear here.')
  area.append(dialog);dialog.showModal()
 }
 return {get,history,state,edit,inbox,submit,cancel,jpg:rigReview.jpg,
  saveRules(value){reviews.rules=value;save();refresh()},
  get busy(){return submitting||saving||uploads.size>0},
  load(){if(!info)request('load');else checkQueue()},
  report(){request('report')},
  attaching(id,start){if(start)uploads.add(id);else{uploads.delete(id);checkQueue()}}
 }
}
const assetReviews=createReviewRounds({refresh:id=>assetReviewUI.refresh(id)})
