// Read only vector geometry and paint. Never insert Illustrator XML into a page.
window.castArt=(()=>{
 const shoes=['Front','Three-quarter','Side','Rear-three-quarter','Rear','Rear-heel-up']
 const names=['Hands/Open','Hands/Grip','Hands/Outside-Grab','Hands/Wrap-Grip',...shoes.map(n=>'Shoes/'+n),'Fences/Iron']
 const bundled=/*BUNDLED_ART*/{}
 let parts={},errors=[],missing=[]
 // Horizontal center and bottom of each original outer path, in ankle
 // coordinates before stroke. The toe extends farther in the side views.
 const soleAnchors={
  Front:[1.05,.286],'Three-quarter':[7.938,.286],Side:[13.25,.286],
  'Rear-three-quarter':[7.357,-.333],Rear:[1.05,.286],'Rear-heel-up':[0,-1]
 }
 // Re-register a tight Illustrator export in the rig before mirroring or
 // rotating it. Use the outline only, so editing a fold or lace can't move it.
 function alignOutline(rows,name,sole,view){
  const outline=document.createElementNS('http://www.w3.org/2000/svg','path')
  outline.setAttribute('d',rows[0].d)
  const length=outline.getTotalLength()
  if(!length)throw Error('Keep the outline first')
  const [a,b,c,d,e,f]=rows[0].matrix
  const point=t=>{
   const p=outline.getPointAtLength(length*t)
   return {x:a*p.x+c*p.y+e,y:b*p.x+d*p.y+f}
  }
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(let i=0;i<=256;i++){
   const {x,y}=point(i/256)
   left=Math.min(left,x);right=Math.max(right,x)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
  }
  // A small square can also be a scaled copy of the complete 40 × 40
  // hand board. Its original padding distinguishes it from a tight crop.
  if(!sole&&view.width===view.height&&Math.max(right-left,bottom-top)<view.width*.8){
   const scale=40/view.width
   for(const {matrix} of rows){
    for(let i=0;i<6;i++)matrix[i]*=scale
    matrix[4]-=20;matrix[5]-=18
   }
   return
  }
  const cx=(left+right)/2
  let dx,dy
  if(sole){
   dx=sole[0]-cx;dy=sole[1]-bottom
  }else if(name==='Hands/Open'){
   // The two wrist ends straddle (0, -4.5). Keep that socket fixed
   // even when the fingers change length. Closed outlines use the cuff.
   const start=point(0),end=point(1)
   if(Math.hypot(start.x-end.x,start.y-end.y)>1){
    dx=-(start.x+end.x)/2;dy=-4.5-(start.y+end.y)/2
   }else{
    dx=1.463-cx;dy=-5-top
   }
  }else if(name==='Hands/Wrap-Grip'){
   // Both lobes share a single outline. The thumb and fingertips frame the handle.
   dx=-cx;dy=2.5-(top+bottom)/2
  }else{
   // The grip turns around the handlebar at the rig origin. Its original
   // outline is slightly asymmetric about that point.
   dx=-.017-cx;dy=-.048-(top+bottom)/2
  }
  for(const {matrix} of rows){matrix[4]+=dx;matrix[5]+=dy}
 }
 function parse(name,text){
  if(!text||text.length>1000000||/<!ENTITY/i.test(text))throw Error('Missing or oversized SVG')
  const root=new DOMParser().parseFromString(text,'image/svg+xml').documentElement
  if(root.localName!=='svg'||root.querySelector('parsererror'))throw Error('Invalid SVG')
  const v=root.viewBox.baseVal,hand=name.startsWith('Hands/')
  if(!v.width||!v.height)throw Error('Keep the SVG viewBox')
  const anchor=name.startsWith('Shoes/')&&soleAnchors[name.slice(6)]
  // Full boards can be rebased or scaled uniformly. A tight export has
  // lost its padding, so preserve its native artwork units and stroke weights.
  const cropped=hand?v.width!==v.height||v.width<40:anchor&&Math.abs(v.width/v.height-80/60)>.001
  let base=new DOMMatrix()
  if(name==='Fences/Iron')base=base.translate(-72,68).scale(144/v.width,-72/v.height)
  else if(!cropped)base=hand?base.translate(-20,-18).scale(40/v.width):base.translate(-28,-52).scale(80/v.width)
  base=base.translate(-v.x,-v.y)
  const shapes=[],rules=[]
  for(const style of root.querySelectorAll('style')){
   const sheet=new CSSStyleSheet()
   sheet.replaceSync(style.textContent)
   for(const rule of sheet.cssRules)if(rule.selectorText)rules.push(rule)
  }
  function visit(el,parent,attrs){
   const tag=el.localName
   if(['defs','style','metadata','title','desc','namedview'].includes(tag))return
   if(!['svg','g','path','circle','ellipse','line','polyline','polygon','rect'].includes(tag))throw Error('Expand '+tag+' to paths')
   const a={...attrs},styles=rules.filter(r=>el.matches(r.selectorText)).map(r=>r.style).concat(el.style)
   for(const key of ['fill','stroke','stroke-width','display','visibility','fill-rule','clip-path','mask']){
    if(el.hasAttribute(key))a[key]=el.getAttribute(key)
    for(const style of styles)if(style.getPropertyValue(key))a[key]=style.getPropertyValue(key).trim()
   }
   if(a.display==='none'||a.visibility==='hidden')return
   if(a['clip-path']||a.mask)throw Error('Expand clipping masks')
   const t=el.transform?.baseVal.consolidate()?.matrix,m=t?parent.multiply(t):parent
   if(tag==='svg'||tag==='g'){for(const child of el.children)visit(child,m,a);return}
   const n=k=>Number(el.getAttribute(k)||0)
   let d=el.getAttribute('d')
   if(tag==='circle'||tag==='ellipse'){
    const x=n('cx'),y=n('cy'),rx=n('r')||n('rx'),ry=n('r')||n('ry')
    d='M'+(x-rx)+' '+y+'a'+rx+' '+ry+' 0 1 0 '+(2*rx)+' 0a'+rx+' '+ry+' 0 1 0 '+(-2*rx)+' 0Z'
   }
   if(tag==='line')d='M'+n('x1')+' '+n('y1')+'L'+n('x2')+' '+n('y2')
   if(tag==='rect')d='M'+n('x')+' '+n('y')+'h'+n('width')+'v'+n('height')+'h'+(-n('width'))+'Z'
   if(tag==='polygon'||tag==='polyline')d='M'+el.getAttribute('points')+(tag==='polygon'?'Z':'')
   const width=a.stroke==='none'?0:parseFloat(a['stroke-width'])
   if(!d||!/^\s*[Mm][0-9eE+.,\sMmLlCcSsTtQqHhVvAaZz-]+$/.test(d)||!Number.isFinite(width)||width<0)throw Error('Check paths and strokes')
   for(const c of [a.fill,a.stroke])if(!/^(none|#[0-9a-f]{3,8}|rgba?\([0-9,.% ]+\)|black|white)$/i.test(c))throw Error('Use solid colors')
   if(name==='Fences/Iron'){
    if(shapes.length>=128)throw Error('Use up to 128 simple elements')
    const at=(x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,0]
    const scale=Math.hypot(m.a,m.b)
    if(tag==='circle'||tag==='ellipse'){
     const rx=n('r')||n('rx'),ry=n('r')||n('ry')
     if(a.fill!=='none'&&rx===ry&&!width){
      shapes.push({ball:at(n('cx'),n('cy')),r:rx*scale,color:a.fill})
      return
     }
    }
    let pts
    if(tag==='line')pts=[at(n('x1'),n('y1')),at(n('x2'),n('y2'))]
    else if(tag==='rect'){
     const x=n('x'),y=n('y'),w=n('width'),h=n('height')
     pts=[at(x,y),at(x+w,y),at(x+w,y+h),at(x,y+h),at(x,y)]
    }else{
     const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
     curve.setAttribute('d',d)
     const length=curve.getTotalLength()
     if(!length||d.match(/[mM]/g)?.length!==1)throw Error('Use individual fence paths')
     const count=Math.min(64,Math.max(2,Math.ceil(length/1.8)))
     pts=[]
     for(let i=0;i<=count;i++){
      const q=curve.getPointAtLength(length*i/count),p=at(q.x,q.y)
      if(pts.length>=2){
       const [a,b]=pts.slice(-2)
       if(Math.abs((b[0]-a[0])*(p[1]-b[1])-(b[1]-a[1])*(p[0]-b[0]))<.001)pts.pop()
      }
      pts.push(p)
     }
    }
    if(width||pts.length>2&&a.fill!=='none')shapes.push({pts,fill:a.fill,width:width*scale,stroke:a.stroke})
    return
   }
   if(width||a.fill!=='none')shapes.push({d,path:new Path2D(d),matrix:[m.a,m.b,m.c,m.d,m.e,m.f],fill:a.fill,stroke:a.stroke,width,rule:a['fill-rule']==='evenodd'?'evenodd':'nonzero'})
  }
  visit(root,base,{fill:'black',stroke:'none','stroke-width':'1'})
  if(!shapes.length)throw Error('No visible artwork')
  // Older installations keep local SVGs. Drop only the two old stock
  // paths from the loaded heel so the thumbnail and animation agree.
  if(name==='Shoes/Rear-heel-up'){
   const [,,sole,grooves]=shapes
   if(sole?.d==='M-17 -10Q0 -15 17 -10L17 -2H-17Z'&&sole.fill==='#dfaa62'&&sole.width===2.4&&
      grooves?.d==='M-13 -4l6 -4 M-3 -4l6 -4 M7 -4l6 -4'&&grooves.fill==='none'&&grooves.width===1.45&&
      [sole,grooves].every(s=>s.stroke==='#241d17'&&s.matrix.join()==='1,0,0,1,0,0'))shapes.splice(2,2)
  }
  if(cropped)alignOutline(shapes,name,anchor,v)
  return shapes
 }
 function load(files){
  const next={...parts};errors=[]
  missing=[]
  for(const name of names)try{
   if(files[name]==null && bundled[name]){
    missing.push(name)
    next[name]??=parse(name,bundled[name])
   }else next[name]=parse(name,files[name])
  }catch(e){errors.push(name+' • '+e.message)}
  parts=next
  return errors
 }
 const key=id=>typeof id==='number'?'Shoes/'+shoes[id]:id
 function svg(id,solid=0){
  const rows=parts[key(id)]
  if(!rows)return null
  return (solid?rows.slice(0,1):rows).map(({d,matrix,fill,stroke,width,rule})=>
   '<path transform="matrix('+matrix.join(' ')+')" d="'+d+(solid?'Z':'')+'" fill="'+(solid?'#241d17':fill)+'" fill-rule="'+rule+'" stroke="'+(solid?'#241d17':stroke)+'" stroke-width="'+(solid||width)+'"/>').join('')
 }
 function paint(g,id,paper,ink,outer,detail,lift=1){
  const rows=parts[key(id)]
  if(!rows)return false
  const tint=c=>c.toLowerCase()==='#241d17'?ink:c.toLowerCase()==='#fff9ea'?paper:c
  rows.forEach(({matrix,path,fill,stroke,width,rule},i)=>{
   g.save()
   if(id===5&&i===1)g.translate(0,8*(1-lift))
   g.transform(...matrix)
   if(fill!=='none'){g.fillStyle=tint(fill);g.fill(path,rule)}
   if(width){
    g.strokeStyle=tint(stroke)
    if(outer)width*=i===0?outer/(id==='Hands/Open'?3.4:3.6):detail/2
    else if(id!==5&&width>1.15)width=fill==='none'?Math.max(1,width*.63):width*.75
    g.lineWidth=width;g.stroke(path)
   }
   g.restore()
  })
  return true
 }
 return {load,svg,paint,names,get fence(){return parts["Fences/Iron"]},get missing(){return missing},get errors(){return errors}}
})()
