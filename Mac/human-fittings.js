// Character Creator. New people share Bea's joints and stock artwork. A fitting
// changes a drawing at the joint, never the motion or the donor's saved rig.
(() => {
 const source = 'Bea · Ink'
 const directions = ['front','¾ R','side','Rear R','back','Rear L','Left','¾ L']
 const choices = {
  hair:{none:'Bare', Kit:'Parted', Sal:'Waves', 'Fry Guys':'Quiff', Jo:'Curls'},
  hat:{none:'None', Bea:'Postie', Ollie:'Knit', Inspector:'Hard hat', 'Graffiti Kid':'Red cuff'},
  glasses:{none:'None', round:'Round', cat:'Cat-eye'},
  eyes:{oval:'Oval', round:'Round', tall:'Tall oval', happy:'Happy', sleepy:'Sleepy', surprised:'Surprised', closed:'Closed'},
  mouth:{none:'None', smile:'Smile', wide:'Wide smile', smirk:'Smirk', straight:'Straight', frown:'Frown'},
  nose:{none:'None', button:'Button', turned:'Turned', freckles:'Freckles'},
  earrings:{none:'None', stud:'Gold stud', hoop:'Coral hoop', star:'Star drop'},
  outfit:{Ollie:'Smiley', Kit:'Stripes', Sal:'Suit', 'Fry Guys':'Blazer', Bea:'Mailbag', Inspector:'Vest'}
 }
 const defaults = {hair:'Jo',hat:'none',glasses:'round',outfit:'Kit',eyes:'oval',mouth:'smile',nose:'none',earrings:'none'}
 const mouths = {wide:'Mrs. Bloom', smirk:'Jo', straight:'Sal', frown:'Ollie'}
 // Assets from the shared single-eye library. Widths are for the front view.
 const eyes = {
  round:['pose-6617b65d39bf3ed06eeb1507',12,12],
  tall:['pose-7ad8c36f81190595c0193578',9,18],
  happy:['pose-fb791e351448efa6d0f44174',15,9],
  sleepy:['pose-abd1c4f7674d11d129f5231b',14,10],
  surprised:['pose-654e95a84a97d9618763e7c0',15,17],
  closed:['pose-3eefc4b842cb7189c8b5bfd0',15,5]
 }
 const noses = {button:'Button nose', turned:'Turned nose', freckles:'Freckled nose'}
 // [scale, vertical offset from the standard head pivot, horizontal offset].
 // Distinct rear registrations keep the crown seated as the face disappears.
 const hairFits = {
  Kit:[[.82,-79.88,-2],[.84,-73.88,-2]],
  Sal:[[.82,-74.88,1],[.89,-69.88,1]],
  'Fry Guys':[[.92,-78.88],[.92,-70.88]],
  Jo:[[1.04,-71.88],[1.07,-61.88]]
 }
 const hatFits = {Ollie:[1.04,-73.88],Inspector:[.94,-79.88],'Graffiti Kid':[.92,-82.88]}
 const findPart = (ls,id) => ls?.find(l => l.id===id && !l.poseOnly)
 function swapArt(target, donor) {
  if(!target || !donor)return
  for(const key of ['k','px','py','w','h','flip'])target[key]=donor[key]
  // A pose-specific position stays local. A stale pose drawing would bring
  // back the source character's clothes or features for just that action.
  for(const patch of Object.values(target.poses||{})){
   if('k' in patch) for(const key of ['k','px','py','w','h','flip','kind'])delete patch[key]
  }
 }
 function newLayer(id,kind,parent,x,y,art){
  const layer = {id,kind,parent,x,y,r:0,scale:1}
  swapArt(layer,art)
  return layer
 }
 function build(selection, project, templates) {
  const look = {}
  for(const [name,options] of Object.entries(choices)){
   const pick=selection?.[name]
   look[name]=Object.hasOwn(options,pick)?pick:defaults[name]
  }
  const views={}, custom={}
  function detail(id,parent,name,x,y,flip=false) {
   const art = extras[name]
   const base = 'creator-'+name.toLowerCase().replaceAll(' ','-')+'-v1'
   let k=base, i=1
   while(project?.custom?.[k] && (project.custom[k].url!==art.url || project.custom[k].svg!==art.svg)) k=base+'-'+(++i)
   if(!project?.custom?.[k])custom[k]={...art}
   return newLayer(id,art.kind,parent,x,y,{k,px:.5,py:.5,w:art.w,h:art.h,flip})
  }
  for(const [i,view] of directions.entries()){
   const base = templates[source][view]
   const saved = project?.cast?.[source]?.[view]
   const usable = Array.isArray(saved) && ['head','body'].every(id=>findPart(saved,id))
   const layers = views[view] = structuredClone(usable?saved:base)
   const get = id => findPart(layers,id)
   const donor = (who,id) => findPart(templates[who+' · Ink'][view],id)
   const insertAfter = (layer,anchor) => layers.splice(layers.indexOf(anchor)+1,0,layer)
   function remove(id){
    const layer=get(id)
    if(!layer)return
    for(const child of layers) if(child.parent===id) child.parent=layer.parent
    layers.splice(layers.indexOf(layer),1)
   }
   const head=get('head'), depth=Math.min(i,8-i), rear=depth>2
   // The base rig may already have a separate postal badge, shoulder
   // strap and satchel. Retain them only with their own garment.
   for(const l of [...layers].reverse()){
    if(l.attachedArt==='hat'&&look.hat!=='Bea'||l.attachedArt==='body'&&look.outfit!=='Bea')remove(l.id)
   }
   get('body').motionSource=source
   if(look.outfit!=='Bea'){
    for(const id of ['body','shorts','shoulder_left','shoulder_right']){
     // Ollie's sleeves are posed for his skateboard. Keep the tee sleeves.
     if(look.outfit==='Ollie' && id.startsWith('shoulder'))continue
     swapArt(get(id),donor(look.outfit,id))
    }
   }
   function crown(id,who,[scale,dy,dx=0]){
    const art=donor(who,id)
    const part=newLayer(id,id,'head',head.x+dx,head.y+dy,art)
    part.scale=scale
    return part
   }
   remove('hair')
   if(look.hair!=='none') insertAfter(crown('hair',look.hair,hairFits[look.hair][+rear]),head)
   if(look.hat==='none')remove('hat')
   else{
    let hat=get('hat')
    if(look.hat!=='Bea' || !hat){
     const next=look.hat==='Bea'?structuredClone(donor('Bea','hat')):crown('hat',look.hat,hatFits[look.hat])
     if(look.hat==='Graffiti Kid' && rear)next.scale=.96
     if(hat)layers[layers.indexOf(hat)]=next
     else layers.push(next)
     hat=next
    }
    // A pose can override just one absolute component of the registration.
    const volume=look.hat==='Bea' && look.hair!=='none'?(look.hair==='Jo'?1.18:1.08):1
    for(const piece of [hat,...Object.values(hat.poses||{})]){
     if(piece.y!=null && look.hair==='Jo')piece.y-=4
     if(piece.scale!=null)piece.scale*=volume*(look.hair==='Jo'?1.03:1)
    }
   }
   for(const side of ['left','right']){
    const ear=get('ear_'+side)
    remove('earring_'+side)
    if(!ear)continue
    // Bea's original ear includes a gold stud. Use the matching plain ear
    // with the same joint so jewelry stays independently editable.
    swapArt(ear,donor('Inspector',ear.id))
    if(look.earrings==='none')continue
    const behind=layers.indexOf(ear)<layers.indexOf(head)
    const dx=behind?Math.sign(ear.x-head.x)*7:0
    const dy={stud:11,hoop:15,star:20}[look.earrings]
    insertAfter(detail('earring_'+side,ear.id,choices.earrings[look.earrings],ear.x+dx,ear.y+dy),ear)
   }
   // Donor talking crops contain an unrelated nod. Keep the fitted drawing
   // attached to this head instead. Expression changes still use the mouth
   // alternate, and eyes still blink through their own transform.
   for(const l of layers)if(['hair','hat','ear'].includes(l.kind))l.baseDrawing=l.k
   if(rear)continue
   if(look.glasses==='none')remove('glasses')
   else if(look.glasses==='cat'){
    const g=get('glasses')
    if(g){swapArt(g,donor('Curator','glasses')); g.scale*=.67; g.y-=4}
   }
   // A profile lens sits above the nose in silhouette. Leave the eye
   // and mouth pivots untouched, even when fitting larger frames.
   const frames=get('glasses')
   if(frames){
    frames.baseDrawing=frames.k
    if(depth===2)frames.y-=look.glasses==='cat'?1:4
   }
   const style=eyes[look.eyes]
   for(const id of ['eye_left','eye_right','eyes']){
    const eye=get(id)
    if(!eye)continue
    if(style){
     const [k,w,h]=style
     swapArt(eye,{k,w:w*[1,.86,.76][depth],h,px:.5,py:.5,flip:i>4})
    }
    eye.baseDrawing=eye.k
   }
   remove('nose')
   if(look.nose!=='none'){
    const profile=look.nose==='freckles'?34:39
    const x=head.x+(i>4?-1:1)*[0,27.36,profile][depth]
    layers.push(detail('nose','head',noses[look.nose],x,head.y-(depth===2?29:33),i>4))
   }
   if(look.mouth==='none')remove('mouth')
   else if(look.mouth!=='smile'){
    const mouth=get('mouth')
    if(mouth){
     swapArt(mouth,donor(mouths[look.mouth],'mouth'))
     mouth.centeredFace=mouth.k
    }
   }
  }
  return {views,custom}
 }
 // Vector masters and matching 4× PNGs for the editor's portable project format.
 const extras = {
  "Button nose": {
    "name": "Button nose",
    "kind": "nose",
    "w": 11,
    "h": 8,
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"11\" height=\"8\" viewBox=\"0 0 11 8\"><g stroke=\"#251e17\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"3.1\"><path d=\"M1.8 5.6 Q5.2 -1.5 9.2 5.6\" fill=\"none\"/></g></svg>",
    "url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAAgCAMAAABemGpIAAABMlBMVEVMaXElHhclHhYkHRYlHhYcHBwkHRUkHRYlHhckHRclHRYZGRklHRckHRYAAAAlHRckHhYnJxMlHhYkHRYlHhcmHRUjHRckHhclHBcjGholHRYlHRcjHhkkHBglHhYmHhckHhglHRYkHRckHRclHhcqFRUkHhYjHRckHhYlHRYkHhYkHhgkHRYkHRYmHBglHhclHhYlHxUkJBInHxcjHxclHhYmGxYlHRckHBgkHRUkHhYlHRUlHhckHhcnHRMkHRckHhYlHxYkHhgjHhkkHRckHxQkHRcjHhUlHhciHBclHRclHRcfHx8kHxckHhYlHhclHhYkHRYkHhYlHRYkHhckHRYlHhUfHw8uFxclHRYkHhceHh4zMwAkHRYlHxYlHBYlHhclHhYmHhckHhYlHhclHhcvcpNqAAAAZXRSTlMA/J6R6gkj+f769wrx4AHowg2qcP08VvtYHYnGMmpEQirprZuODKArXKt+Vdi2NUuVMA4gQYguoz9G7F64mBrmp3NUM/IxjF2WLILHCGLJ2mXf7fjz1nQQC7/kEQVxUVls9iHBsHIxDGQAAAAJcEhZcwAALEsAACxLAaU9lqkAAAFLSURBVDiNxZRVc8NADIS3ITvM0DCUmblNmZmZ9f//QseJXZ8udvLW7pt2v7mR7jQH/JnuzmNHdSUY6Rt2d0Lzgz4yFHB42qH3s10kyuucsmW3HknWxaQNuxhoYYl8y5bsAG/BkLphwc4oliwR3bawO9t2LKknEtt7ZssSeRc4PN+GJQp3i+xbW5bo9Nlkn1wdYDo04X1povX3FQlOjxlsnt/w9TiAV+mFbo51+IHZvmTD7A9zeqjJlngPm/oRB0vM//hsuF/MnPidJOllwbfmFZk14jfnfuGNlABUmVMUbj80yqIqgIpoxNi7rl2KWQWAuG3KNN+CPRFWAASFelXar1BECIMAamZ5xRZG01zaTGsAymYfuzIL9JhdlLW6oOplzuKncOf0UC00jUxj6RKOaCsLRB0JLXVlDMOfyjrjtj+KJ+7MpoS3+nf9AL/59UR68+9RAAAAAElFTkSuQmCC"
  },
  "Turned nose": {
    "name": "Turned nose",
    "kind": "nose",
    "w": 10,
    "h": 11,
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"10\" height=\"11\" viewBox=\"0 0 10 11\"><g stroke=\"#251e17\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"3.1\"><path d=\"M3 1.8 Q5 5.4 8 6 Q8.7 8 2.4 9\" fill=\"none\"/></g></svg>",
    "url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAsCAMAAAAgsQpJAAABSlBMVEVMaXEAAAAlHhcqFRUkHRYlHhYkGBgAAAAAAAAkHxYlHRYiIhElHhckHRUkHhYmHRYkHRYjGhokJBImHRckHRckHRclHhYkHhchIRYlHhckHhckHRYkHhYzMwAfHw8kHRckHhclHRc/AAAlHhckHhclHhUkJCQlHhckHhgjHBUkHhclHRcZGRklHhYlHRYlHRYlHRclHRcjHRcjHRYkHRYlHxYkHhcjHRcjHBUlHhYkHhckHRYoHhQkHhckHRckHhclHRUlHhYlHhclGxclHRYkHhckHRclHRclHRYiIhkkHRYkHRYkHhglHBIkHRckHRUjHRYlHRYlHhcnJxMkHhckGxslHBgkHhYcHBwlIBUlHRcjHhkkHRclHhYqHBwkHhYkHRckHhYlHhclHhckHRYlHhclHRclHhYlHRYlHhYqKiokHxcfHx8lHhfWQe1fAAAAbXRSTlMAAv4M4PYVAwE4nA/9I8pykh0OV5qLfPsXlmNF7QUQ8o3OBI7zdAfbKiTZpQr1Z7PvxitP+XPRVkjuoW8ZmeZ3XtS4N827xKThHtfYVBtNRk6+lw2mHD7BCS/FMtDqEsn663WQtLDHnvhmBmIIDYN3/QAAAAlwSFlzAAAsSwAALEsBpT2WqQAAAVxJREFUOI2V1GdTwkAQBmBKEAKEJigIAqL0Yu+999577+7//+qMEnKXvT2G9/Mzt5v3JmextJqK31et+vyVZq5Ygr+UinKXVP4dgJKUwl7dAbhlzpkwoFeVQM1wACtOGg6xELI0PO5k4cg1LVe5I7ftJDyzcbKfXnOdgxAmYXSAlwEXJad5CLPUdOuhSZ7vEnJz0iRvF4jxOyYI4BsWz48hCRuR/QsMM0tYAjjKGpKhMZGEvjiSp4pYakgGt4SyjPe8uxfu+YWl50UkVUFJruwDht/CPtU8gjUhtOSezfBTNLrw9OZttmNu2f/6KPiWjx/DRCfmTxa5f4zJe4O194AktkKdWd0yBhDRz+uQu7XuumtzSN2gRz+wS7pf2C5681Dm9pj20iRLpUNszdRoZbSxneRjElMHGXS9qJ58LK5XwoUt3HsTGJ8RIeYKU1dHNZV+GvVFL4PkA9ZSfgGIKkglG4tfigAAAABJRU5ErkJggg=="
  },
  "Freckled nose": {
    "name": "Freckled nose",
    "kind": "nose",
    "w": 19,
    "h": 8,
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"19\" height=\"8\" viewBox=\"0 0 19 8\"><g stroke=\"#251e17\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"3.1\"><path d=\"M6 5.8 Q9.3 -.2 13 5.8\" fill=\"none\"/><path d=\"M1.8 2.5h0M17.2 2.5h0\"/></g></svg>",
    "url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAAAgCAMAAACPf244AAABQVBMVEVMaXEkHhckHRUmHhUlHhckHRYlHxgAAAAlHhclHhckHhYkHhclHhckHhYkJBIAAAAiHBcZGRkkHhYlHxUkHxQlHhcfHw8kHRYjHBUkHRYmHRYAAAAkHRYlHRclHRc/AAAlHhYlHhYlHRYkHRcmHRUiIhElHhYnJxMlHhcjHRclHhYlHhYkHRYmHhclHhckGBglHRckHRYoHhQkHxYfHxUjHRYlHhckHRckHRYlHxgzMwAlHRckHhclHRckHRYlHhYiIhcqKiolHRcnHRMlHRYlHRYkHhclHRYlHhckHhgmHhYlHBclHhYkJCQfHx8lHRQlHRclHRYqFRUkHhckHhYlHRcmHBgkHhYlHhYcHBwjHRclHhYjHxckHRcjHxcoGholGxclHRYlHhclHRglHBYgIBgkHRckHRYkHhYkHhclHhdJ+AI2AAAAanRSTlMA+yM7/tdKAW78W7uO7Q4CLArKMDH9EOAk2HID+cboBMDM9648D+4NbCv29W8h3BXFtRlaGE+P5kUpBazlpNbTFgajGr+rhHptVENY6gcIPfBnDNJc7zWoqglW4kCaQRM3s7pfWR/6kfTz3jkQxgAAAAlwSFlzAAAsSwAALEsBpT2WqQAAAa1JREFUSInllddWwkAQhiehBRK6oICCSlOx995777135/0fwCMg2Vk2uHjlOf53s//MB5PMbAD+kfxqwPf7al9A9VeCqOFFVHTb71A2XUH0GtFS1NSIRbk1Ue7h5WL/VfNYW/pgWMjS3KXqxqavKBgrRYh2Z1WqOtP17WJk+baa5bR/27EgAMQr2ehw0czsWzMSPQY4lsthmnEACDHJYZI5MUtRiNjeTX8vzHghACgwsYdN3DI7ZHS+y+YcM04BAN6ZeIjJey4/WV6t7BB5GOPDus2niJiFGMpatyl+ARnu0ZP/tmP5AoSj8bJtzUI881uNhmhoJ9tqsRDXrIZWtE6rtVkY2bRap+pFv1d+gOH0vNWi80rNcaUP6zft3NEKSEqjdfsjANDTwtE25Fh9OVJ1clo8XZiisOSdFMwgRa/X5eNEmtIMGVbCS2o6KsYF7dSbkICppGSAuSUGk8RSJWCdbEFuibXGyb52SsDyirDJokYZS8lLwEA3C45S1Ar2mp4uwwJb5SJzZ3hvz/QkP2Za+Sawa/V5YjmLt5TDWa8HQrkaPJ4G7lMl4/1ZfQJyp0S6m7KKlwAAAABJRU5ErkJggg=="
  },
  "Gold stud": {
    "name": "Gold stud",
    "kind": "accessory",
    "w": 15,
    "h": 15,
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"15\" height=\"15\" viewBox=\"0 0 15 15\"><g stroke=\"#251e17\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"3.1\"><circle cx=\"7.5\" cy=\"7.5\" r=\"5.8\" fill=\"#f2ba43\"/></g></svg>",
    "url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADwAAAA8CAMAAAANIilAAAABv1BMVEVMaXEkHRYkHRUfHx8lHhYkHRYkGBgkJCQlHhYlHhckHRYkJBIkHRckHhYlHRclHxUlHRgmHhciHBckHhYkHhUlHhclHRciGxQlHhYkHRcmGRkkHhcnHxclHhYkHhgkHhgkHhclHhckHRYqFRUlHhYlHRYkHhcjHBUhIRYkHhckGxsjHRYoHhQfHxUlHhckHRYmHBYkHRclHhclHhYkHRYkHhcgIBgnJxMkHRYlHhclHhclHhclHRYkHhgkHRUkHhYqKiolHRckHhciIhkkHhcnHRMlHhclHhYkHhclHhYlHRYlHhciIhclHRcjGholHhckHRYlHhYlHhcjHRclHRckHhckHxckHhcmHhbyukMlHhfvt0K1jDbut0Ltt0I5LRvirUCzijZxWCfpskHImTqlfzM3KxungDKLay10WShsVSbstkJBNB1CNB23jTfhrT9VQyLKnDvos0FwVyc/Mh3Jmzs+MRxWQyFtVSdrUybnskC0izaKai2MbC3qs0GmgDNzWie2jDbxuUOLbC02KxvHmTqFZyuMbS25jjZUQiF1WijvuELgrT+ScS+kfjPjrkC4jTZZRSJYRSJXRCGyiTUm2GQzAAAAWXRSTlMA3iMIRPkVB8z8kQ76yWBSXyEsp1Pb5yX25hTdIGYqVI2QlAyV9+QkF+UcThkYlopQz47jkpkfDW9ubdzNVUbKBqVjHtka2iKY9fj+FqIdbHBl/SukpmL7ZEyiCowAAAAJcEhZcwAALEsAACxLAaU9lqkAAAKpSURBVEiJpZf3X5MxEMavpYuW7pZhoQIiiIIge4gg7r1Hrru0IMgSQXHi3lv/YD+Ujlzerc9vyT3ftxmXSwqgJHvAMuHxTFgCdjAmc1MwUo1FXTUFr5j1kraRwyiRY9SmAx1y1qOsrBc6NFBXSw0qqqbPpcbubkBVdXoV0arTqKm2Knm265A2i+jolmP9YT0soqlOytbV6mMRayWbfsKkl0WMdAlrpWu+JTloxg6iIbWS/ZXGU/NzG+lEIr2x9SIljfZWWJckN36+/MzKisUfivH24TLsFEJLH5ig5UXB0lxiG4V8vj8jsozNbFKP9WIRPkj73zNZ3aGugR32/F7S+1qeFen6XQX4Mh2zEsvYAjGOFWBSN5aeK8Nr67xzcps1k+/9UGYZixOrHwCa+I5faixjZL+nASDId8TV4Se89ygA8McpFVOHY7OcOQxgL9dnRPykzjKW5czVdgjwI5nTgvO8+xoc4Zv3tOC3vNsCIb75XQv+wru94OGbSS34Lu/2/R8c4ptpLXiFDtvYguXoghnbqm+8O0qTZN5gkkDEQHomhPQ0dDAy4sEgR/K3OrzKe29KisGy7h/Gxu1S4uB7FmXKbkmPH/BOd6GGjZDvbSqyrx4R46UCbKOl95kS/FSu9EIb6cV38uxX6mop3hhDwnWzsCYzXzpmtO4vXVZ9NIDrku3OkLVCxJ7KFdsphHA1w+Va4s9HMd6/p3JBe8Ug4mw2n0snkyu5fPaNJHjuAP80EC5KLTnpg4ZkipbcwhPcdlw/O76PsgAduh9xDadEFsB/8t+fjwDduubtlox5R/ZWbXZA+e9Kb7s62k/2V9Rws1UZtfZweSWrY84z8ujZwfJZUJFtdFJmncaK51db/ts3xsv1/Fb4+nShXhnQVNQS8vlCluiUouUvplO1t7lPbg0AAAAASUVORK5CYII="
  },
  "Coral hoop": {
    "name": "Coral hoop",
    "kind": "accessory",
    "w": 17,
    "h": 21,
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"21\" viewBox=\"0 0 17 21\"><g stroke=\"#251e17\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"3.1\"><ellipse cx=\"8.5\" cy=\"10.5\" rx=\"5.5\" ry=\"7.5\" fill=\"none\" stroke-width=\"5.9\"/><ellipse cx=\"8.5\" cy=\"10.5\" rx=\"5.5\" ry=\"7.5\" fill=\"none\" stroke=\"#ec7668\" stroke-width=\"2.5\"/></g></svg>",
    "url": "data:image/png;base64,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"
  },
  "Star drop": {
    "name": "Star drop",
    "kind": "accessory",
    "w": 21,
    "h": 27,
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"21\" height=\"27\" viewBox=\"0 0 21 27\"><g stroke=\"#251e17\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"3.1\"><path d=\"M10.5 2v8\"/><circle cx=\"10.5\" cy=\"4\" r=\"2.5\" fill=\"#f2ba43\"/><path d=\"M10.5 8l2.6 5.2 6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.9z\" fill=\"#f2ba43\" stroke-width=\"2.8\"/></g></svg>",
    "url": "data:image/png;base64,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"
  }
}
 window.humanFittings = {choices,build}
})()
