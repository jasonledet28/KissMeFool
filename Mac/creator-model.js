// The Creator works on a disposable rig. Only an explicit save changes the cast.
// Keep fitting offsets in drawing coordinates, never in a motion track.
window.creatorModel=(()=>{
 const defaults={hair:'Jo',hat:'none',glasses:'round',outfit:'Kit',eyes:'oval',mouth:'smile',nose:'none',earrings:'none'}
 const neutral={x:0,y:0,scale:100,scaleX:100,scaleY:100,r:0}
 const design=views=>views?.front?.find(l=>l.id==='body')?.humanDesign
 function initial(){return {v:1,choices:{...defaults},fits:{}}}
 function transform(layer,change){
  for(const [key,start] of Object.entries(neutral)){
   const v=change[key]??start
   if(v===start)continue
   if(!Number.isFinite(v)||start&&v<=0)throw Error('Check the adjustment values.')
   // A saved pose can contain absolute values. Move only fields it defines.
   for(const a of [layer,...Object.values(layer.poses||{})]){
    if(a!==layer&&a[key]==null)continue
    a[key]=start?(a[key]??1)*v/start:(a[key]??0)+v
   }
  }
 }
 const groups={eyes:['eye_left','eye_right','eyes'],earrings:['earring_left','earring_right'],ears:['ear_left','ear_right']}
 // Profiles have one visible eye and reuse a mirrored left ear.
 // Keep inherited layer IDs intact for existing pose and animation bindings.
 function matches(key,l,view){
  if(l.id==='eyes'&&key.startsWith('eye_'))return key===(view==='side'?'eye_left':'eye_right')
  if((view==='Left'||view==='¾ L'||view==='Rear L')&&/^ear(ring)?_(left|right)$/.test(key))
   return l.id===key.replace(/left|right/,side=>side==='left'?'right':'left')
  return (groups[key]||[key]).includes(l.id)
 }
 function fitted(data,project,templates){
  const set=window.humanFittings.build(data.choices,project,templates)
  for(const [view,layers] of Object.entries(set.views)){
   for(const [id,byView] of Object.entries(data.fits)){
    for(const l of layers)if(matches(id,l,view)){
     for(const delta of [byView.all,byView[view]])if(delta){
      // Children inherit rotation and uniform scale through the joint.
      // Their absolute origins still need the shift and drawing stretch.
      for(const piece of layers)if(piece.parent===l.id&&(l.id.startsWith('ear_')||piece.attachedArt)){
       const move={x:delta.x??0,y:delta.y??0}
       if(piece.attachedArt){
        move.scaleX=delta.scaleX??100
        move.scaleY=delta.scaleY??100
        move.x+=(piece.x-l.x)*(move.scaleX/100-1)
        move.y+=(piece.y-l.y)*(move.scaleY/100-1)
       }
       transform(piece,move)
      }
      transform(l,delta)
     }
    }
   }
   // Split after fitting so the cap patch uses its final position.
   // The small wardrobe icons continue to use the full donor artwork.
   separateView(layers,project)
  }
  return set
 }
 // Reapply only the difference since opening. Hand-placed layers, imported art,
 // pivots, order and pose overrides in Parts remain authoritative when reopening.
 function reconcile(saved,before,after){
  const out=structuredClone(saved)
  for(const [view,next] of Object.entries(after)){
   const prev=before[view],live=out[view]
   if(!prev||!live)throw Error('This character needs all eight views in Parts.')
   for(const old of prev){
    const replacement=next.find(a=>a.id===old.id),i=live.findIndex(a=>a.id===old.id)
    if(i===-1)continue
    if(!replacement){
     live.splice(i,1)
     continue
    }
    const part=live[i]
    // Evaluate inheritance before changing absolute pose coordinates.
    const edited=new Set(Object.keys(part.poses||{}).filter(act=>
     JSON.stringify(part.poses[act])!==JSON.stringify(old.poses?.[act])))
    for(const k of new Set([...Object.keys(old),...Object.keys(replacement)])){
     const from=old[k],to=replacement[k]
     if(JSON.stringify(from)===JSON.stringify(to)||['poses','order'].includes(k))continue
     if(Object.hasOwn(neutral,k)){
      const base=neutral[k]===0?0:1
      const change=base?(to??1)/(from??1)*100:(to??0)-(from??0)
      transform(part,{[k]:change})
     }else if(to===undefined)delete part[k]
     else part[k]=structuredClone(to)
    }
    if(old.k!==replacement.k){
     for(const act of new Set([...Object.keys(old.poses||{}),...Object.keys(replacement.poses||{})])){
      if(edited.has(act))continue
      if(replacement.poses?.[act])(part.poses??={})[act]=structuredClone(replacement.poses[act])
      else if(part.poses)delete part.poses[act]
     }
     if(!replacement.poses&&part.poses&&!Object.keys(part.poses).length)delete part.poses
    }
   }
   next.forEach((layer,i)=>{
    if(prev.some(l=>l.id===layer.id))return
    if(live.some(l=>l.id===layer.id))throw Error('Rename the extra '+layer.id+' layer in Parts first.')
    const neighbor=next.slice(i+1).find(a=>live.some(l=>l.id===a.id))
    live.splice(neighbor?live.findIndex(l=>l.id===neighbor.id):live.length,0,structuredClone(layer))
   })
  }
  return out
 }
 function session(saved,project,templates){
  const original=design(saved)
  const base=original&&fitted(original,project,templates).views
  return data=>{
   const set=fitted(data,project,templates)
   if(base)set.views=reconcile(saved,base,set.views)
   set.views.front.find(l=>l.id==='body').humanDesign=structuredClone(data)
   return set
  }
 }
 return {design,initial,neutral,session,groups,matches}
})()
