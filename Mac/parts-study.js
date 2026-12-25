// Read the actual joint layers, including costume scale and B+ ink weights.
// No scene, pose editor, or saved drawing is modified by this review.
const partsReview=(()=>{
 const groups=[['mice','Mice'],['people','Humans'],['characters','Characters']]
 const roster=[{name:'Mountain',who:0},...residents.names.map((name,resident)=>({name,resident,who:residents.template(resident)}))]
 const picks=[42,23,32]
 const colors={Paper:'#f7efdb',Sage:'#b9ccad',Blue:'#a8c9d3'}
 const views=['Front','¾ front','Side','¾ back','Back']
 let dir=1,fit=true,paper='Paper',side='right'
 let compare=false
 // Previous contours are available only for comparison, never in the picker.
 function previous(family){
  const palmPath='M-4.7 -4C-10 -3 -11 7 -7 12C-3 18 8 15 8 6C15 7 16 -2 9 -3Q7 -3 4.7 -5'
  const gripPath='M-5 -8C-3 -11 0 -11 2 -9C7 -12 11 -6 11 0C11 7 6 11 0 11C-7 11 -11 6 -11 0Q-11 -9 -5 -8Z'
  const gripFolds='M-5 -8Q-4 -5 -4 -1M2 -9Q3 -6 3 -2'
  const mouse=family==='mice'
  return {...partSets[family],
   palm:()=>mouse?G(P(palmPath+'Z',1.7,black),0,0,0,.66,.66):P(palmPath,3.4,white),
   grip:()=>mouse?G(P(gripPath,1.6,black),0,0,0,.6):P(gripPath,4,white)+P(gripFolds,2)}
 }
 function pose(person,act,kit){
  return rig({...defaults,who:person.who,resident:person.resident,act,dir},0,false,act==='Rest',kit)
 }
 function layer(pose,id){
  const part=pose.parts.find(a=>a.id===id)
  return part?svg(part.art,'0 0 1 1',180,130):'<small>No hands in this design</small>'
 }
 function drawReview(){
  const cols=groups.map(([family,title],col)=>{
   const person=roster[picks[col]],rest=pose(person,'Rest'),ride=pose(person,'Bicycle')
   const kit=compare&&previous(family)
   const pair=(a,b)=>'<div class="handPair"><div>'+b+'<small>Previous</small></div><div>'+a+'<small>In game</small></div></div>'
   const hand=(a,act)=>!compare||!a.parts.some(p=>p.id==='hand_'+side)?layer(a,'hand_'+side):
    pair(layer(a,'hand_'+side),layer(pose(person,act,kit),'hand_'+side))
   const figure=a=>svg(a.art,'0 0 1 1',130,150)
   const options=roster.map(({who,resident,name},i)=>partFamily(who,resident)===family?
     '<option value="'+i+'" '+(i===picks[col]?'selected':'')+'>'+esc(name)+'</option>':'').join('')
   return {head:'<div class="partHead">'+svg(rest.art,'0 0 1 1',66,84)+'<div><h2>'+title+'</h2><select aria-label="'+title+' character" data-col="'+col+'">'+options+'</select></div></div>',
    drawings:[hand(rest,'Rest'),hand(ride,'Bicycle'),compare?
     pair(figure(rest),figure(pose(person,'Rest',kit))):layer(rest,'shoe_'+side)]}
  })
  const choice=(text,cmd,on)=>'<button aria-pressed="'+on+'" data-do="parts-'+cmd+'">'+text+'</button>'
  area.innerHTML=`<div class="partStudy" style="--sheet:${colors[paper]}">
  <header><div><div class=kicker>Cast study</div><h1>Hands &amp; Feet</h1></div>
   <div class="partSwitch">${choice('Game parts','game',!compare)+choice('Compare hands','compare',compare)}</div>
   <div class="partSwitch">${choice('Fit to cell','fit',fit)+choice('Relative size','relative',!fit)}</div>
  </header>
  <div class="line partTools">
   <div class="partSwitch">${views.map((v,i)=>choice(v,'dir:'+i,i===dir)).join('')}</div>
   <div class="partSwitch">${choice('Left','left',side==='left')+choice('Right','right',side==='right')}</div>
   <div class="partColors">${Object.entries(colors).map(([key,c])=>'<button aria-label="'+key+' backdrop" title="'+key+'" aria-pressed="'+(paper===key)+'" style="background:'+c+'" data-do="parts-color:'+key+'"></button>').join('')}</div>
  </div>
  <div class="partGrid" role="table" aria-label="Game rig comparison">
   <div role="row"><div role="columnheader">${compare?'Comparison':'Game rig'}</div>${cols.map(c=>'<div role="columnheader">'+c.head+'</div>').join('')}</div>
   ${['Open hand','Grip',compare?'Full pose':'Foot'].map((name,i)=>'<div role="row"><div role="rowheader">'+name+'</div>'+cols.map(c=>'<div role="cell">'+c.drawings[i]+'</div>').join('')+'</div>').join('')}
  </div>
  <p>${fit?'Each drawing is enlarged to show its contours.':'All hands and feet use the same scale.'} ${compare?'Previous uses the old contours on the same wrists as the live game.':'Grips come from the bicycle pose.'}</p>
  </div>`
  const grid=area.querySelector('.partGrid')
  for(const el of grid.querySelectorAll('select'))el.onchange=()=>{
   picks[+el.dataset.col]=+el.value
   drawReview()
   area.querySelector('[data-col="'+el.dataset.col+'"]').focus({preventScroll:true})
  }
  // Measure after mounting so rotated wrists and mirrored ankles stay centered.
  const measured=Array.from(grid.querySelectorAll('svg'),el=>({el,b:el.getBBox(),head:!!el.closest('.partHead')}))
  for(const {el,b,head} of measured){
   const pair=el.closest('.handPair')
   const figure=pair&&pair.closest('[role=row]')===grid.lastElementChild
   const ratio=head ? 0.8 : pair ? 1 : 1.45
   const h=figure?350:head||fit?Math.max(b.width/ratio,b.height)*1.34:54
   el.setAttribute('viewBox',[b.x+b.width/2-h*ratio/2,b.y+b.height/2-h/2,h*ratio,h].join(' '))
   el.setAttribute('aria-hidden','true')
  }
 }
 function act(op,v){
  if(op==='parts-dir:'+v)dir=+v
  else if(op==='parts-color:'+v)paper=v
  else if(op==='parts-left'||op==='parts-right')side=op.slice(6)
  else if(op==='parts-compare'||op==='parts-game')compare=op==='parts-compare'
  else fit=op==='parts-fit'
  drawReview()
  area.querySelector('[data-do="'+op+'"]')?.focus({preventScroll:true})
 }
 return {draw:drawReview,act}
})()
