// Both the studio and the game use the same defaults and playback rules.
const dialogueBook=/*DIALOGUE_BOOK*/null
const dialogueButtons=[['next','Next →'],['check','Done ✓'],['continue','Continue'],['custom','Custom label'],['auto','Automatic']]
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
 if(!validDialogue(id,cards))return dialogueBook[id].cards
 // The final invitation always needs an explicit yes or no, also in older saves.
 if(id==='gumHelp'&&cards.at(-1).button!=='check'){
  const {label,seconds,...last}=cards.at(-1)
  return [...cards.slice(0,-1),{...last,button:'check'}]
 }
 return cards
}
function dialogueText(text,values){
 return text.replace(/\{(\w+)\}/g,(tag,key)=>Object.hasOwn(values,key)?values[key]:tag)
}
function dialogueLabel(card){
 return card.button==='custom'?card.label.trim()||'Continue':card.button==='continue'?'Continue':''
}

// Only the approved takes move into the archive. A different word, cue,
// speaker or control is an authored variant and remains playable.
function upgradeOpening(scene){
 const d=scene.dialogue
 // The motivation moves ahead of the walk. Recognize both the former stock
 // hunt and the saved request-first take, even in previously migrated scenes.
 if(d&&!scene.nestLessonArchive){
  const old={},walk=d.walk?.[0],hunt=d.hunt
  if(validDialogue('walk',d.walk)&&d.walk.length===1&&walk.speaker==='Pigeon'&&
    walk.text==='Walk over to this gum…'&&Object.keys(walk).length===4){
   old.walk=d.walk
   d.walk=dialogueBook.walk.cards.map(c=>c.button==='wait'?{...c,hint:walk.hint}:{...c})
  }
  if(validDialogue('hunt',hunt)&&hunt.length===2&&hunt[0].button==='next'&&hunt[1].button==='check'){
   const request='Bring me nine more. I’ll be at the nest!'
   const joke='Perfect! Maybe now I can sit in my nest without falling through.'
   const [ask,quip]=hunt[0].text===request?hunt:[hunt[1],hunt[0]]
   if(ask.text===request&&quip.text===joke&&ask.speaker==='Pigeon'&&quip.speaker==='Pigeon'&&
     ask.icon==='exclaim'&&Object.keys(ask).length===4&&Object.keys(quip).length===3){
    old.hunt=hunt
    delete d.hunt
   }
  }
  if(Object.keys(old).length)scene.nestLessonArchive=old
 }
 // Migrate only untouched copies. Retain each earlier take with the lesson.
 for(const [id,text] of [['pass','I knew you were a good egg! Throw me the gum.'],['nestReturn','Ya did it! Follow me to my nest...']]){
  const cards=d?.[id],c=cards?.[0]
  if(scene.nestLessonArchive?.[id]||!Array.isArray(cards)||cards.length!==1||
     c?.text!==text||c.speaker!=='Pigeon')continue
  if(id==='pass'?c.button!=='next'||Object.keys(c).length!==3:
     c.button!=='auto'||c.seconds!==3||c.icon!=='star'||Object.keys(c).length!==5)continue
  scene.nestLessonArchive??={}
  scene.nestLessonArchive[id]=cards
  delete d[id]
 }
 // Earlier scenes may already have a walk or hunt archive.
 const count=d?.count
 if(!scene.nestLessonArchive?.count&&Array.isArray(count)&&count.length===1&&
   count[0]?.text==='Only {count} so far. I need 10 to make it stick.'&&
   count[0].speaker==='Pigeon'&&count[0].button==='check'&&Object.keys(count[0]).length===3){
  scene.nestLessonArchive??={}
  scene.nestLessonArchive.count=count
  delete d.count
 }
 // A saved no-hint lesson can outlive the defaults. Preserve its control,
 // hint and any authored variants. Run independently of earlier archives.
 if(d&&!scene.dealArchive){
  const old={}
  const j=d.jump?.[0]
  if(d.jump?.length===1&&j?.speaker==='Pigeon'&&j.button==='wait'&&j.text==='Now jump on it!'){
   old.jump=d.jump
   d.jump=[{...j,text:dialogueBook.jump.cards[0].text}]
  }
  const prior=['Hey! I’m trying to nap over here!',"What's your problem? You stuck?…..",'I can help you down...', "but you'll owe me one…deal?"]
  if(validDialogue('wire',d.wire)&&d.wire.length===4&&d.wire.every((c,i)=>
    c.speaker==='Pigeon'&&c.text===prior[i]&&c.button===(i===3?'custom':'next')&&(i!==3||c.label==='Deal!'))){
   old.wire=d.wire
   d.wire=d.wire.map((c,i)=>({...c,text:dialogueBook.wire.cards[i].text}))
  }
  if(Object.keys(old).length)scene.dealArchive=old
 }
 if(!d||scene.openingArchive)return
 const takes={
  wire:[['Hey! I’m trying to nap over here!'],["What's your problem? You stuck?…..",'next','question'],['I can help you down...','next','exclaim'],["but you'll owe me one…deal?",'check','question']],
  hunt:[['Great! I need gum for my nest.'],['It keeps falling apart...','next','bolt'],['Find 9 more pieces of gum...','next','exclaim'],['and bring them to my nest. See ya!','check']],
  follow:[['I have a gift for you...Follow me!','check']],
  tree:[['This is your new place.'],['Take the ladder up. I’ll meet you inside!','check']],
  home:[['Beat ya!'],['The place needs work...'],['But it will be a home in no time...']],
  coins:[['Anyone with a “!" above their head needs your help...','next','exclaim'],['You’ll find “!” on the map as well as your home..','next','question'],['Tap the picture of a house to be taken directly home.','check','star']],
  giftInvite:[['Those socks there are for you!','next','star'],['And, have one more gift outside! See you there...','check','exclaim']]
 }
 for(const [id,lines] of Object.entries(takes)){
  const cards=d[id]
  if(!Array.isArray(cards)||cards.length!==lines.length)continue
  if(!lines.every(([text,button='next',icon],i)=>{
   const c=cards[i]
   return c?.speaker==='Pigeon'&&c.text===text&&c.button===button&&c.icon===icon&&Object.keys(c).length===(icon?4:3)
  }))continue
  scene.openingArchive??={}
  scene.openingArchive[id]=cards
  delete d[id]
 }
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
   {speaker:'Pigeon',text:'Great…I just need 9 more!',button:'next'},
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

// Only migrate known shipped and saved welcome scripts. Keep authored revisions.
function upgradeTreehouseWelcome(scene){
 // Update only the exact pre-scooter send-off and undated invitation.
 const d=scene.dialogue
 const matches=(cards,texts,speaker)=>Array.isArray(cards)&&cards.length===texts.length&&
  cards.every((c,i)=>c?.text===texts[i]&&c.speaker===speaker&&(c.button===(i===texts.length-1?'check':'next')||speaker==='Mrs. Bloom'&&i===1&&c.button==='custom'&&c.label==='See you there!')&&
   Object.keys(c).every(k=>['text','speaker','button'].includes(k)||k==='label'&&c.label==='See you there!'))
 const oldGoodbye=['This place needs some work...','The place needs work...'].some(line=>
  matches(d?.home,['Beat ya!',line,'But it will be a home in no time...','See ya around neighbor!'],'Pigeon'))
 const oldMapTip=matches(d?.coins,['Oh…and if you ever need help getting home','Just open your map and tap home!'],'Pigeon')||
  matches(d?.coins,['Oh…and if you ever need help getting home...','Open your map and tap the house icon!'],'Pigeon')
 if(oldGoodbye&&oldMapTip){
  d.home=d.home.slice(0,-1)
  d.coins=[{...dialogueBook.coins.cards[1]},d.coins[0],
   d.coins[1]]
 }
 // The editor may have saved the combined map tip and farewell.
 const last=d?.coins?.at(-1)
 if(last?.speaker==='Pigeon'&&last.text?.endsWith(' See ya around, neighbor!')){
  d.coins=[...d.coins.slice(0,-1),{...last,text:last.text.slice(0,-' See ya around, neighbor!'.length)}]
 }
 if(matches(d?.bloomInvite,['Come back sometime. I’d love to go for a run.','Meet me at the park track. Think we could do three laps?'],'Mrs. Bloom')){
  d.bloomInvite=[d.bloomInvite[0],{...d.bloomInvite[1],text:dialogueBook.bloomInvite.cards.at(-1).text}]
 }

 const edits=scene.dialogue
 if(!edits||scene.treehouseWelcomeArchive)return
 const old={
  "tree": [
    "This is yours if you want it.",
    "Haven't seen a kid in it for 475 days and 8 hours.",
    "Go on up and have a look around."
  ],
  "home": [
    "You fixed my place. Now you’ve got one of your own.",
    "Those socks on the floor? Try ’em on. I don’t have the feet for ’em."
  ],
  "coins": [
    "If you get hungry, the cart on 1st sells a hot dog for a buck."
  ]
}
 const saved={
  tree:['Look at this place...','This is yours if you want it.',"Haven't seen a kid in it for 475 days and 8 hours..."],
  home:['This place is a bit of a dump...','Somebody left a pair of socks on the floor…','Make a little change and spruce this place up will ya...'],
  coins:['Be on the look out for ways to make money.',"I dropped some coins on my way over here. Keep 'em if ya find ‘em."]
 }
 for(const id of Object.keys(old)){
  const cards=edits[id]
  if(!Array.isArray(cards))continue
  const matches=(lines,check)=>cards.length===lines.length&&cards.every((c,i)=>
   c?.speaker==='Pigeon'&&c.text===lines[i]&&Object.keys(c).length===3&&
   c.button===(check&&i===lines.length-1?'check':'next'))
  if(matches(old[id],id!=='home')||matches(saved[id],id==='coins')){
   scene.treehouseWelcomeArchive??={}
   scene.treehouseWelcomeArchive[id]=cards
   delete edits[id]
  }
 }
}

const pigeonAtlas={"parts":{"k_em_exclaim":{"uv":[0,0,31,61]},"k_em_question":{"uv":[35,0,38,58]},"k_em_heart":{"uv":[6,86,47,44]},"k_em_star":{"uv":[77,0,55,54]},"k_em_zzz":{"uv":[57,86,57,40]},"k_em_drops":{"uv":[199,0,50,53]},"k_em_burst":{"uv":[173,86,54,36]},"k_em_puff":{"uv":[136,0,59,54]},"k_em_swoosh":{"uv":[118,86,51,38]},"k_em_speed_lines":{"uv":[231,86,38,33]}},"atlas":{"w":270,"h":130}}
const pigeonSheet="data:image/png;base64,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"
const pigeonCues={
  wire:['exclaim','star','question'],walk:['exclaim'],jump:['bolt'],
  hunt:['star','worry','exclaim','idea','heart'],
  back:['exclaim'],look:['star'],nest:['worry','idea'],first:['question'],
  count:['worry'],countMid:['sleep'],countLast:['exclaim'],pass:['star'],follow:['heart','exclaim'],
  tree:['heart','idea'],home:['star','heart','sleep'],giftInvite:['idea'],scooterGift:['heart'],coins:['question','idea'],
  bed:['worry','sleep'],sleep:['heart','sleep'],
  wake0:['worry','exclaim'],wake1:['question','exclaim'],wake2:['sleep','exclaim'],
  wake3:['star','worry','exclaim'],pay:['worry'],paid:['star'],broke:['storm','exclaim'],
  blockPlan:['worry','question','storm','idea','exclaim','star'],
  blockThanks:[null,'heart','worry']
};
function pigeonReaction(id,text,previous){
  const cards=dialogueBook[id]?.cards;
  const authored=cards?.findIndex(c=>c.speaker==='Pigeon'&&c.text.trim()===text.trim());
  const cue=pigeonCues[id]?.[authored];
  if(cue)return cue;
  // New or rewritten dialogue in the lab has no prescribed beat.
  const choices=/sorry|afraid|lost|can't|can’t|trouble|worr/i.test(text)?['worry','question']:
    /angry|ugh|furious|grrr/i.test(text)?['storm','bolt']:
    /thank|love|kind|sweet|good luck/i.test(text)?['heart','star']:
    /sleep|dream|tired|nap/i.test(text)?['sleep','heart']:
    /idea|plan|what if/i.test(text)?['idea','question']:
    /\?/.test(text)?['question','worry']:
    /great|perfect|hooray|amazing|nice/i.test(text)?['star','heart']:
    /!/.test(text)?['exclaim','bolt']:['idea','exclaim'];
  return choices[0]===previous?choices[1]:choices[0];
}
// Keep the three wire drawings in the atlas. Match their paper and ink in every new mark.
const reactionPaper='#fff8e6'
const pigeonInk={
  idea:[['M37 73C36 60 17 56 19 34C23 1 77 0 81 34Q84 49 66 64L64 73Z',reactionPaper],['M38 82L62 81M44 91L56 90M46 69L39 44L50 51L61 42L55 69']],
  heart:[['M49 88C36 75 4 55 8 31C12 9 39 9 50 29C63 6 92 10 93 35Q94 57 49 88Z',reactionPaper]],
  worry:[['M54 7C52 26 85 46 80 69C73 102 17 97 19 62Q21 41 54 7Z',reactionPaper],['M32 66Q29 60 34 53',null,4]],
  bolt:[['M48 7L17 56L45 53L34 94L84 36L56 40L73 7Z',reactionPaper]],
  storm:[['M11 39Q16 18 32 25Q46 1 64 21Q89 14 89 40Q101 61 76 62L22 63Q1 60 11 39Z',reactionPaper],['M51 48L32 73L49 70L43 94L71 63L56 65L64 48Z',reactionPaper,5]],
  sleep:[['M23 13H77Q85 13 85 21V25Q85 29 82 32L43 70H77Q85 70 85 78Q85 87 77 87H23Q15 87 15 79V75Q15 71 18 68L57 30H23Q15 30 15 22Q15 13 23 13Z',reactionPaper,6]]
};
const reactionNames={
  exclaim:'Surprise',star:'Excitement',question:'Curiosity',idea:'Idea',
  worry:'Worry',bolt:'Urgency',heart:'Affection',storm:'Frustration',
  sleep:'Sleepiness',none:'No icon'
}
// Resolve the same sequence in the game and the editor, including edited lines.
function cardReaction(id,list,index){
 let previous=null
 for(let i=0;i<=index;i++){
  const c=list[i]
  if((c.speaker.trim()||dialogueBook[id].cards[0].speaker)!=='Pigeon'){
   if(i===index)return {}
   continue
  }
  const auto=id==='wire'?(pigeonCues.wire[i]||'star'):pigeonReaction(id,c.text,previous)
  const choice=Object.hasOwn(reactionNames,c.icon)?c.icon:'auto'
  const icon=choice==='auto'?auto:choice
  if(i===index)return {icon,auto,choice}
  previous=icon==='none'?null:icon
 }
}
