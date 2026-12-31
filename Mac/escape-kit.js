// Local units match the 242-wide wall used by the district and placed buildings.
// One layout drives both the printable elevation and the live 3D model.
const escapeParts={
 escapeBalcony:'Balcony',escapeStairs:'Staircase',escapeLadder:'Vertical ladder',
 escapeDrop:'Drop ladder',escapeRoof:'Roof ladder',escapeWalk:'Connecting walkway',
 escapeRail:'Railing',escapeBrace:'Support brackets'
}
function escapeLevel(i){
 return {width:128,offset:0,link:i%2?'left':'right',rail:'full',brace:'pair',walk:'off',length:32}
}
// Coordinates relative to the façade center. End decks in the masonry
// between two complete frames, including the workshop’s wider openings.
function escapeEdges({start,gap,width,count}){
 const edges=[-116]
 for(let j=1;j<count;j++)edges.push(start+j*gap+(width-gap)/2-128)
 return [...edges,116]
}
function escapeLayout(plan,rows,pitch,wallX=0,roof=0,edges){
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
 let lastX,lastSpan
 const levels=plan.levels.slice(0,rows).map((level,i)=>{
  const o={...escapeLevel(i),...level},w=clamp(+o.width||128,80,184)
  // Keep a landing in common even for opposing offsets on narrow decks.
  const desired=wallX+(+o.offset||0)
  if(edges){
   const n=edges.length-1
   const span=Math.min(n,w<=88?1:w>=168?3:n===2&&wallX?1:2)
   let score=Infinity,best
   for(let j=0;j<=n-span;j++){
    const l=edges[j],r=edges[j+span],mid=(l+r)/2
    if(lastSpan&&lastSpan.link!=='none'&&Math.min(r,lastSpan.r)-Math.max(l,lastSpan.l)<48)continue
    const near=Math.abs(mid-desired)
    if(near<score){score=near;best={l,r,link:o.link}}
   }
   lastSpan=best
   const l=best.l-wallX,r=best.r-wallX
   return {...o,l,r,w:r-l,x:(l+r)/2,y:pitch*i}
  }
  const x=clamp(i?clamp(desired,lastX-30,lastX+30):desired,w/2-120,120-w/2)-wallX
  lastX=x+wallX
  return {...o,x,w,y:pitch*i,l:x-w/2,r:x+w/2}
 })
 for(let i=1;i<levels.length;i++){
  const a=levels[i-1],b=levels[i]
  if(a.link.startsWith('ladder'))b.ladderX=a.link==='ladderLeft'?Math.max(a.l,b.l)+16:Math.min(a.r,b.r)-16
 }
 const depth=clamp(+plan.depth||40,32,56)
 return {levels,depth,pitch,wallX,roof}
}
function drawEscapeKit(opt,board,stroke,iron,ink){
 const plan=opt.escapePlan,part=opt.escapePart
 const {levels,depth:d,pitch,wallX,roof}=escapeLayout(plan,opt.floors,opt.pitch,opt.wallX,opt.roofHeight,opt.edges)
 const line=(a,b,r=1.25)=>stroke([a,b],r)
 const rail=(x,y,z,X,Z,type='full')=>{
  if(type==='open')return
  const f=type==='partial'?.58:1,n=Math.ceil(Math.hypot(X-x,Z-z)*f/10)
  const pt=(t,h)=>[x+(X-x)*t,y+h,z+(Z-z)*t]
  if(!n)return
  for(const h of [5,25,30])line(pt(0,h),pt(f,h),h===30?1.65:.9)
  for(let j=0;j<=n;j++)line(pt(f*j/n,0),pt(f*j/n,30),j===0||j===n?1.45:.94)
 }
 function ladder(x,y,z,h,hook=false){
  for(const a of [x-10,x+10]){
   line([a,y,z],[a,y+h,z],1.65)
   if(hook)stroke([[a,y+h,z],[a,y+h+9,z-3],[a,y+h+13,z-10],[a,y+h+13,z-20],[a,y+h+9,z-26],[a,y+h,z-29]],1.65)
  }
  const n=Math.max(2,Math.round(h/10))
  for(let j=0;j<n;j++)line([x-10,y+(j+.5)*h/n,z],[x+10,y+(j+.5)*h/n,z],1.3)
 }
 function stairs(a,b,y,h){
  for(const z of [d*.52,d-.8]){
   for(const lift of [0,24])line([a,y+lift,z],[b,y+h+lift,z],1.8)
   for(let j=0;j<=4;j++){
    const x=a+(b-a)*j/4,v=y+h*j/4
    line([x,v,z],[x,v+24,z],1)
   }
  }
  const n=Math.max(6,Math.ceil(h/10))
  for(let j=1;j<n;j++)board(a+(b-a)*j/n,y+h*j/n,d*.75,Math.abs(b-a)/n+1,1.9,d*.5,ink)
 }
 const is=id=>!part||part===id
 for(const [i,o] of levels.entries()){
  const {l,r,w,x,y}=o,prev=levels[i-1],next=levels[i+1]
  const incoming=prev&&prev.link!=='none',right=prev?.link==='right'
  if(is('escapeBalcony')){
   board(x,y,d*.25,w,2,d*.5,iron)
   if(!incoming)board(x,y,d*.75,w,2,d*.5,iron)
   else if(prev.link.startsWith('ladder')){
    const cx=o.ladderX
    for(const [a,b] of [[l,cx-13],[cx+13,r]])board((a+b)/2,y,d*.75,b-a,2,d*.5,iron)
   }else board(right?r-9:l+9,y,d*.75,18,2,d*.5,iron)
   for(const z of [2,d])line([l,y,z],[r,y,z],2)
   for(let a=l+6;a<r;a+=10)line([a,y+1,2],[a,y+1,incoming?d*.49:d],.7)
  }
  if(is('escapeRail')){
   const drop=!i&&plan.drop!=='off'&&plan.drop
   rail(l+(drop&&plan.side==='left'?29:0),y,d,r-(drop&&plan.side!=='left'?29:0),d,o.rail)
   if(!part)for(const s of [-1,1]){
    const a=s<0?l:r
    if(!o.walk.endsWith(s<0?'Left':'Right'))rail(a,y,1,a,d)
   }
  }
  if(is('escapeBrace')&&o.brace!=='off'){
   for(const a of o.brace==='pair'?[l+2,r-2]:[o.brace==='left'?l+2:r-2]){
    stroke([[a,y,1],[a,y-25,1],[a,y-1,d],[a,y-1,1]],1.65)
    board(a,y-12,1,4,27,2,iron)
   }
  }
  if(is('escapeWalk')&&o.walk!=='off'){
   const s=o.walk.endsWith('Left')?-1:1,start=part?0:s<0?l:r
   const wrap=o.walk.startsWith('wrap'),corner=s*121-wallX
   const len=part?o.length:Math.min(Math.abs(corner-start),o.length)
   let end=wrap&&!part?corner+s*d:start+s*len
   if(!part&&opt.edges&&!wrap){
    const choices=opt.edges.map(v=>v-wallX).filter(v=>s*(v-start)>0)
    end=choices.length?choices.reduce((a,b)=>Math.abs(a-end)<=Math.abs(b-end)?a:b):corner
   }
   board((start+end)/2,y,d/2,Math.abs(end-start),2,d,iron)
   rail(start,y,d,end,d)
   if(wrap){
    board(end-s*d/2,y,-o.length/2,d,2,o.length,iron)
    rail(end,y,d,end,-o.length)
    rail(end,y,-o.length,end-s*d,-o.length)
   }else rail(end,y,d,end,0)
  }
  if(part==='escapeStairs')stairs(o.link==='left'?r-12:l+12,o.link==='left'?l+12:r-12,y,pitch)
  if(part==='escapeLadder')ladder(x,y,d*.75,pitch)
  if(!part&&next&&o.link!=='none'){
   if(o.link.startsWith('ladder')){
    const a=next.ladderX
    ladder(a,y,d*.75,pitch)
   }else{
    const s=o.link==='left'?-1:1,b=s>0?next.r-18:next.l+18
    stairs(s>0?l+14:r-14,b,y,pitch)
   }
  }
  if(!i&&is('escapeDrop')&&plan.drop&&plan.drop!=='off'){
   const a=plan.side==='left'?l+15:r-15,h=plan.drop==='raised'?24:78
   ladder(a,y-h,d+5,h+30)
   for(const u of [a-10,a+10]){
    line([u,y,d],[u,y,d+5],1.6)
    board(u,y+3,d+5,5,13,5,iron)
   }
   stroke([[a-10,y-h,d+5],[a+10,y-h,d+5]],2.1,iron)
  }
  if(i===levels.length-1&&is('escapeRoof')&&plan.roof&&plan.roof!=='off'){
   ladder(plan.roof==='left'?l+16:r-16,y,15,roof?roof-y+3:pitch,true)
  }
 }
}
function escapePrint(opt,thumb=false){
 const paths=[]
 const brace=opt.escapePart==='escapeBrace',hook=opt.escapePart==='escapeRoof'
 const pt=([x,y,z])=>thumb?[x*(brace?.33:hook?.68:1)+z*(brace||hook?.94:.39),-y+z*(brace?.12:.23)]:[x,-y]
 const points=[]
 function stroke(v,r,c='#302d29'){
  const path=v.map(pt)
  points.push(...path)
  paths.push('<path d="M'+path.join('L')+'" stroke="'+c+'" stroke-width="'+(r*(thumb?2.8:1.65))+'"/>')
 }
 drawEscapeKit(opt,(x,y,z,w,h,d,c)=>{
  for(const a of [-1,1])stroke([[x-w/2,y,z+a*d/2],[x+w/2,y,z+a*d/2]],Math.min(h/2,1.1),c)
  for(const a of [-1,1])stroke([[x+a*w/2,y,z-d/2],[x+a*w/2,y,z+d/2]],Math.min(h/2,1.1),c)
  if(h>6)stroke([[x,y-h/2,z],[x,y+h/2,z]],w/2,c)
 },stroke,'#536058','#302d29')
 const body='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths.join('')+'</g>'
 if(!thumb)return body
 const [x,y]=[0,1].map(i=>points.map(p=>p[i]))
 const a=Math.min(...x),b=Math.min(...y)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[a-9,b-9,Math.max(...x)-a+18,Math.max(...y)-b+18].join(' ')+'">'+body+'</svg>'
}
function escapeOptions(kit,tone){
 const edges=escapeEdges(kit.bays),wallX=kit.railX-68
 const opt={tone,floors:kit.rows,pitch:kit.pitch,wallX,edges,roofHeight:kit.rows*kit.pitch+kit.top-10-kit.roofY,escapePlan:kit.escapePlan}
 const {levels}=escapeLayout(kit.escapePlan||{levels:[{}]},kit.rows,kit.pitch,wallX,0,edges)
 if(!kit.escapePlan){opt.wallX+=levels[0].x;opt.width=levels[0].w}
 opt.left=128+wallX+Math.min(...levels.map(o=>o.l))
 opt.right=128+wallX+Math.max(...levels.map(o=>o.r))
 return opt
}
function escapeSample(id){
 const level={...escapeLevel(0),walk:'toRight',length:84}
 return {floors:1,pitch:id==='escapeRoof'?58:92,escapePart:id,escapePlan:{levels:[level],roof:'right',drop:'lowered',side:'left'}}
}
// A preset can face open air on one parcel and a shared wall on another.
// Stop at the corner on shared sides without changing the saved assembly.
function fitEscapeReturns(kit,lot,neighbors){
 const plan=kit.escapePlan
 if(!plan||kit.escape==='off'||!plan.levels.some(o=>o.walk?.startsWith('wrap')))return ''
 const {x,z,nx,nz,w,d}=lot,fw=nz?w:d,depth=nz?d:w
 let mask=0
 const levels=plan.levels.map(o=>{
  if(!o.walk?.startsWith('wrap'))return o
  const side=o.walk==='wrapLeft'?-1:1,reach=fw*(plan.depth||40)/242
  const along=fw/2+reach/2,back=Math.min(depth,o.length*fw/242)
  const cx=x+side*nz*along+nx*(depth-back)/2,cz=z-side*nx*along+nz*(depth-back)/2
  const blocked=neighbors.some(b=>b!==lot&&!b.deleted&&Math.abs(b.x-cx)<(b.w+(nz?reach:back))/2&&Math.abs(b.z-cz)<(b.d+(nz?back:reach))/2)
  if(!blocked)return o
  mask|=side<0?1:2
  return {...o,walk:side<0?'toLeft':'toRight',length:242}
 })
 if(mask)kit.escapePlan={...plan,levels}
 return mask?'wall'+mask:''
}
