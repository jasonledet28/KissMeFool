// Stable review IDs keep effect drafts out of the placeable world catalog.
// Construction has two entry points, both backed by the same asset round.
function effectReviewRows(){
 const parts=[['preset',pigeonRepairPreset.name],['gum','Gum toss'],['hammer','Claw hammer'],
  ['smoke','Dust cloud'],['chips','Wood chips'],['marks','Impact marks']]
 return Object.entries({Construction:parts,...effectGroups,Rain:[['rain','Rain']]}).flatMap(([section,items])=>
  items.map(([key,name])=>({id:'effect-'+section.toLowerCase()+'-'+key,name,group:'Effects · '+section,section,key})))
}
let effectReturn=null,releaseEffectReview=null
function openEffectNote(id){
 const row=effectReviewRows().find(item=>item.id===id)
 if(!row)return false
 effectReturn=row
 designEffect=row.section
 window.labPage('Effects')
 return true
}
function stopEffectFeedback(){
 releaseEffectReview?.()
 releaseEffectReview=null
}
function effectFeedback(section,key,preview,choose,view,pause){
 stopEffectFeedback()
 const rows=effectReviewRows().filter(item=>item.section===section)
 const index=rows.findIndex(item=>item.key===key),row=rows[index]
 if(!get('effectFeedback')){
  const layout=document.createElement('div')
  layout.className='effectReviewLayout'
  preview.before(layout)
  layout.append(preview)
  const panel=document.createElement('aside')
  panel.className='card effectReviewCard'
  panel.setAttribute('aria-label','Effect feedback')
  panel.innerHTML=`<div class="ar-head"><strong id="effectReviewName"></strong><div class="ar-nav">
   <button id="effectPrev" aria-label="Previous effect" title="Previous effect (←)">←</button>
   <span id="effectCount"></span><button id="effectNext" aria-label="Next effect" title="Next effect (→)">→</button></div></div>
   <button id="effectRemaining"></button><div id="effectFeedback"></div>
   <small>Shares the Asset Library review round. Add a note to submit feedback.</small>`
  layout.append(panel)
 }
 get('effectReviewName').textContent=row.name
 get('effectCount').textContent=(index+1)+' / '+rows.length
 const next=get('effectRemaining')
 function step(delta){if(rows.length>1)choose((index+delta+rows.length)%rows.length)}
 function refresh(){
  const unrated=rows.slice(index+1).concat(rows.slice(0,index+1)).filter(item=>!assetReviews.get(item.id).vote)
  next.textContent=unrated.length?'Next unrated · '+unrated.length:'All rated'
  next.disabled=!unrated.length||unrated[0]===row
  next.onclick=()=>choose(rows.indexOf(unrated[0]))
  for(const button of preview.querySelectorAll('[data-cue],[data-fx]')){
   const item=rows.find(r=>r.key===(button.dataset.cue||button.dataset.fx))
   if(item)button.dataset.rating=assetReviews.get(item.id).vote||''
  }
 }
 get('effectPrev').parentNode.hidden=next.hidden=rows.length<2
 get('effectPrev').onclick=()=>step(-1)
 get('effectNext').onclick=()=>step(1)
 releaseEffectReview=assetReviewUI.bindStudy({
  page,panel:'effectFeedback',row,step,view,refresh,
  select(id){focusAsset(id);window.labPage('Asset Library')}
 })
 if(pause)get('arNote').onfocus=pause
 if(effectReturn?.id===row.id){
  effectReturn=null
  return reviews.assetReview?.record?.[row.id]?.view
 }
}
