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
 // Coffee Cop study. Keep the wrist at (0,0) and the grip centred on the bar.
 // A mouse has to read by silhouette alone, even without the finger folds.
 const palm='M-4.7 -4 C-5 -1 -9 1 -9 7 C-9 11 -6.8 14 -4.6 12 Q-2.3 16.8 .7 13 Q5.5 15 6 9 L6 6 C9 10 14 6 11 2 Q10 0 7 -2 L4.7 -5'
 const fingers='M-4.6 12 Q-5.6 10 -5 7 M.7 13 Q-.7 11 -.3 7.5'
 const fist='M-9 -3 C-10 -9 -6 -12 -2 -9 Q2 -12 5 -8 C10 -9 12 -3 10 2 Q9 10 2 10 C-4 11 -10 8 -10 2 Q-12 -1 -9 -3Z'
 const folds='M-2 -9 Q-3 -6 -2 -3 M5 -8 Q4 -5 5 -2 M-9 -3 C-6 -5 1 -4 0 0 Q0 3 -5 3'
 function candidate(family){
  const mouse=family==='mice'
  return {...partSets[family],
   palm:()=>mouse?G(P(palm+'Z',1.7,black),0,0,0,-.66,.66):P(palm,3.4,white)+P(fingers,2),
   grip:j=>G(mouse?G(P(fist,1.6,black),0,0,0,.6):P(fist,3.6,white)+P(folds,2),0,0,0,dir===2?1:j,1)}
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
   const kit=compare&&candidate(family)
   const pair=(a,b)=>'<div class="handPair"><div>'+a+'<small>Current</small></div><div>'+b+'<small>Study</small></div></div>'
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
   <div role="row"><div role="columnheader">${compare?'Preview only':'Game rig'}</div>${cols.map(c=>'<div role="columnheader">'+c.head+'</div>').join('')}</div>
   ${['Open hand','Grip',compare?'Full pose':'Foot'].map((name,i)=>'<div role="row"><div role="rowheader">'+name+'</div>'+cols.map(c=>'<div role="cell">'+c.drawings[i]+'</div>').join('')+'</div>').join('')}
  </div>
  <p>${fit?'Each drawing is enlarged to show its contours.':'All hands and feet use the same scale.'} ${compare?'Study shows the proposed hands. The game still uses Current.':'Grips come from the bicycle pose.'}</p>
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
