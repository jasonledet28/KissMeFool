// Both the studio and the game use the same defaults and playback rules.
const dialogueBook=/*DIALOGUE_BOOK*/null
const dialogueButtons=[['next','Next →'],['check','Confirm ✓'],['continue','Continue'],['custom','Custom label'],['auto','Automatic']]
function validDialogue(id,cards){
 const base=dialogueBook[id]?.cards
 if(!base||!Array.isArray(cards)||!cards.length)return false
 const action=base.at(-1).button==='wait'
 return cards.every((c,i)=>c&&typeof c.text==='string'&&c.text.length<=240&&typeof c.speaker==='string'&&c.speaker.length<=32&&
  (action&&i===cards.length-1?c.button==='wait'&&typeof c.hint==='string'&&c.hint.length<=140:
   dialogueButtons.some(([v])=>c.button===v)&&
   (c.button!=='auto'||Number.isFinite(c.seconds)&&c.seconds>=.5&&c.seconds<=15)&&
   (c.button!=='custom'||typeof c.label==='string'&&c.label.length<=18)))
}
function dialogueCards(id,edits){
 const cards=edits?.[id]
 return validDialogue(id,cards)?cards:dialogueBook[id].cards
}
function dialogueText(text,values){
 return text.replace(/\{(\w+)\}/g,(tag,key)=>Object.hasOwn(values,key)?values[key]:tag)
}
function dialogueLabel(card){
 return card.button==='custom'?card.label.trim()||'Continue':card.button==='continue'?'Continue':''
}

// The original movement drill and the gum lesson reuse three script IDs.
// Match only the superseded cards. Preserve the wire scene and any later writing.
function upgradeGumLesson(scene){
 const edits=scene.dialogue
 if(!edits||scene.gumLessonArchive)return
 const wait=text=>({speaker:'Pigeon',text,button:'wait',hint:''})
 const old={
  walk:[wait('Now get over here so we can talk...')],
  jump:[wait('Jump so we see what we workin’ with….')],
  hunt:[
   {speaker:'Pigeon',text:'Great…I just need 14 more!',button:'next'},
   {speaker:'Pigeon',text:'Check the map to help you find more game.',button:'check'},
   {speaker:'Pigeon',text:'Bring me the gum when you’re done.',button:'next'}
  ]
 }
 for(const [id,expected] of Object.entries(old)){
  const cards=edits[id]
  if(!Array.isArray(cards)||cards.length!==expected.length)continue
  if(!expected.every((card,i)=>cards[i]&&Object.keys(cards[i]).length===Object.keys(card).length&&
   Object.keys(card).every(k=>cards[i][k]===card[k])))continue
  scene.gumLessonArchive??={}
  scene.gumLessonArchive[id]=cards
  delete edits[id]
 }
}
