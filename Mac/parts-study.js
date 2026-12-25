// Read the actual joint layers, including costume scale and B+ ink weights.
// No scene, pose editor, or saved drawing is modified by this review.
const partsReview=(()=>{
 const groups=[['mice','Mice'],['people','Humans'],['characters','Characters']]
 const roster=[{name:'Mountain',who:0},...residents.names.map((name,resident)=>({name,resident,who:residents.template(resident)}))]
 const picks=[42,23,32]
 const colors={Paper:'#f7efdb',Sage:'#b9ccad',Blue:'#a8c9d3'}
 const views=['Front','¾ front','Side','¾ back','Back']
 let dir=1,fit=true,paper='Paper',side='right'
 function pose(person,act){
  return rig({...defaults,who:person.who,resident:person.resident,act,dir},0,false,act==='Rest')
 }
 function layer(pose,id){
  const part=pose.parts.find(a=>a.id===id)
  return part?svg(part.art,'0 0 1 1',180,130):'<small>No hands in this design</small>'
 }
 function drawReview(){
  const cols=groups.map(([family,title],col)=>{
   const person=roster[picks[col]],rest=pose(person,'Rest'),ride=pose(person,'Bicycle')
   const options=roster.map(({who,resident,name},i)=>partFamily(who,resident)===family?
     '<option value="'+i+'" '+(i===picks[col]?'selected':'')+'>'+esc(name)+'</option>':'').join('')
   return {head:'<div class="partHead">'+svg(rest.art,'0 0 1 1',66,84)+'<div><h2>'+title+'</h2><select aria-label="'+title+' character" data-col="'+col+'">'+options+'</select></div></div>',
    drawings:[layer(rest,'hand_'+side),layer(ride,'hand_'+side),layer(rest,'shoe_'+side)]}
  })
  const choice=(text,cmd,on)=>'<button aria-pressed="'+on+'" data-do="parts-'+cmd+'">'+text+'</button>'
  area.innerHTML=`<div class="partStudy" style="--sheet:${colors[paper]}">
  <header><div><div class=kicker>Cast study</div><h1>Hands &amp; Feet</h1></div>
   <div class="partSwitch">${choice('Fit to cell','fit',fit)+choice('Relative size','relative',!fit)}</div>
  </header>
  <div class="line partTools">
   <div class="partSwitch">${views.map((v,i)=>choice(v,'dir:'+i,i===dir)).join('')}</div>
   <div class="partSwitch">${choice('Left','left',side==='left')+choice('Right','right',side==='right')}</div>
   <div class="partColors">${Object.entries(colors).map(([key,c])=>'<button aria-label="'+key+' backdrop" title="'+key+'" aria-pressed="'+(paper===key)+'" style="background:'+c+'" data-do="parts-color:'+key+'"></button>').join('')}</div>
  </div>
  <div class="partGrid" role="table" aria-label="Game rig comparison">
   <div role="row"><div role="columnheader">Game rig</div>${cols.map(c=>'<div role="columnheader">'+c.head+'</div>').join('')}</div>
   ${['Open hand','Grip','Foot'].map((name,i)=>'<div role="row"><div role="rowheader">'+name+'</div>'+cols.map(c=>'<div role="cell">'+c.drawings[i]+'</div>').join('')+'</div>').join('')}
  </div>
  <p>${fit?'Each drawing is enlarged to show its contours.':'All hands and feet use the same scale.'} Grips come from the bicycle pose.</p>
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
   const ratio=head ? 0.8 : 1.45
   const h=head||fit?Math.max(b.width/ratio,b.height)*1.34:54
   el.setAttribute('viewBox',[b.x+b.width/2-h*ratio/2,b.y+b.height/2-h/2,h*ratio,h].join(' '))
   el.setAttribute('aria-hidden','true')
  }
 }
 function act(op,v){
  if(op==='parts-dir:'+v)dir=+v
  else if(op==='parts-color:'+v)paper=v
  else if(op==='parts-left'||op==='parts-right')side=op.slice(6)
  else fit=op==='parts-fit'
  drawReview()
  area.querySelector('[data-do="'+op+'"]')?.focus({preventScroll:true})
 }
 return {draw:drawReview,act}
})()
