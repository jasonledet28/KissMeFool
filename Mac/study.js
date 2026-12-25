const studyKey='scribble.cast.study.v1'
const studies=['Full detail','Light trim','Balanced','Spare','Minimal']
const studyColors=['#b5ccac','#fff9ea','#e9ae83','#99cdd6','#707b93']
let study={picks:[...studyDefaults],index:5,bg:0},studyAll=false,studySaved=true
try{
 const saved=JSON.parse(localStorage.getItem(studyKey))
 if(saved&&Array.isArray(saved.picks)&&saved.picks.length===10&&saved.picks.every(n=>Number.isInteger(n)&&n>=1&&n<=5)&&Number.isInteger(saved.index)&&studyNames[saved.index]&&Number.isInteger(saved.bg)&&studyColors[saved.bg])study=saved
}catch{studySaved=false}
const studyNotes=[
 ['Pencil marks','Two clouds','One cloud','No pine','Single peak'],
 ['Extra folds','Light folds','Plain crown tips','Clean sheet','No crown'],
 ['Screen glint','Clean screen','No bolt','No side seam','No knob'],
 ['Brim marks','Plain brim','No panel seam','No top button','No cap'],
 ['Ear lines','Plain ears','No jersey trim','Simple tail','Blank jersey'],
 ['Loose curls','Cuffs & pockets','Stripes & cuffs','Plain shirt','No straps'],
 ['Shirt creases','Stitched sleeves','One cap seam','Plain cap','Ivory brim'],
 ['Cheek marks','Stitched hem','Plain hem','Line arms','Plain dress'],
 ['Brick marks','Ribbed knit','Plain knit','Plain chimney','No smoke'],
 ['Surface marks','Shirt seams','Plain sleeves','Line arms','Ink ring']
]
function studyFigure(i,n,full=false){
 const height=[285,326,292,258,162,310,247,280,319,279][i]
 const size=full?340:height
 return svg(studyArt(i,n),[-size*.38,12-size,size*.76,size].join(' '),380,500)
}
function studyPage(){
 const {picks,index:i,bg}=study,n=picks[i]
 const tab=(title,op,on)=>btn(title,'study-'+op,on?'active':'')
 const chip=(color,j)=>`<button title="${['Park','Paper','Brick','Water','Dusk'][j]}" aria-label="${['Park','Paper','Brick','Water','Dusk'][j]}" class="swatch ${bg===j?'chosen':''}" style="background:${color}" data-do="study-bg:${j}"></button>`
 const art=(id,l,all)=>`<button class="drawing ${!all&&n===l?'picked':''}" aria-pressed="${!all&&n===l}" data-do="study-${all?'who:'+id:'level:'+l}"><span>${studyFigure(id,l,all)}</span><b>${all?studyNames[id]:l+' · '+studies[l-1]}</b><small>${all?l+' · '+studies[l-1]:studyNotes[id][l-1]}</small></button>`
 return `<div class=study style="--paper:${studyColors[bg]}">
 <header><div><div class=kicker>THE SCRIBBLE　/　ART DIRECTION</div><h1>Cast Study</h1></div><div class=line><span class=badge>${studySaved?'Saved locally':'Unable to save'}</span>${tab('Detail scale','scale',!studyAll)}${tab('Selected drawings','all',studyAll)}${tab('Game cast','town',false)}</div></header>
 <div class=who>${studyNames.map((name,j)=>tab(name+'  ·  '+picks[j],'who:'+j,!studyAll&&i===j)).join('')}</div>
 <div class="line studytitle"><h2>${studyAll?'Selected drawings':studyNames[i]}</h2><div class=line><small>Backdrop</small>${studyColors.map(chip).join('')}</div></div>
 <div class="studygrid ${studyAll?'all':''}">${studyAll?picks.map((l,j)=>art(j,l,true)).join(''):studies.map((_,k)=>art(i,k+1,false)).join('')}</div>
 <div class="line studyfooter"><p>${studyAll?'Select a character to compare its five levels.':'Click a drawing to save this character’s level.'}<br><small>These choices affect this study and SVG exports only. Animation and Playtest keep their live rigs.</small></p>
 <div>${!studyAll?btn('Reset '+studyNames[i],'study-reset')+' '+btn('Export SVG','study-svg')+' ':''}${btn('Export lineup','study-export','primary')}</div></div></div>`
}
function studyAction(op,v){
 if(op==='study-town'||viewingTown){
  viewingTown=!['study-scale','study-all'].includes(op)
  if(op==='study-group:'+v){castFilter=+v;neighbor=[0,1,33,0][castFilter];previewAct='In game'}
  if(op==='study-reader:'+v)readerSlot=+v
  if(op==='study-readerTurn:'+v)readerDir=(readerDir+8+Number(v))%8
  if(op==='study-readerPlay'){playtest('scene',null,null,readerSlot);return}
  if(op==='study-readerReset'){change(()=>{if(project.readers)delete project.readers[readerSlot]});return}
  if(op==='study-neighbor:'+v)neighbor=+v
  if(op==='study-turn:'+v)viewDir=(viewDir+8+Number(v))%8
  if(op==='study-pose:'+v)previewAct=v
  if(viewingTown){draw();return}
 }
 const i=study.index
 if(op==='study-svg'||op==='study-export'){
  let art=studyArt(i,study.picks[i]),file=studyNames[i]+' · '+study.picks[i],box='-180 -350 360 360',w=1080,h=1080
  if(op==='study-export'){
   w=3000;h=2000;box='0 0 1500 1000';file='Scribble cast'
   art='<rect width="1500" height="1000" fill="'+studyColors[study.bg]+'"/>'+study.picks.map((n,j)=>{
    const x=150+300*(j%5),y=384+Math.floor(j/5)*500
    return G(studyArt(j,n),x,y)+'<text x="'+x+'" y="'+(y+58)+'" text-anchor="middle" font-family="Georgia" font-size="22" fill="'+black+'">'+studyNames[j]+' · '+n+'</text>'
   }).join('')
  }
  window.download(new Blob([svg(art,box,w,h)],{type:'image/svg+xml'}),file+'.svg');return
 }
 if(op==='study-all')studyAll=true
 if(op==='study-scale')studyAll=false
 if(op==='study-reset')study.picks[i]=studyDefaults[i]
 if(op==='study-who:'+v){study.index=+v;studyAll=false}
 if(op==='study-level:'+v)study.picks[i]=+v
 if(op==='study-bg:'+v)study.bg=+v
 try{localStorage.setItem(studyKey,JSON.stringify(study));studySaved=true}catch{studySaved=false}
 draw()
}

// These previews use the same game IDs, rigs, and motion banks as playtest.
let viewingTown=false,neighbor=0,viewDir=1,previewAct='In game',castFilter=0,castTimer
function townSheet(){
 const group=['Walkers','Riders','Mice','Readers']
 const ids=residents.names.map((_,i)=>i).filter(i=>castFilter===2?i>=33:i<33&&(residents.role(i)==='Walk')===(castFilter===0))
 const scene=(i,dir,act,t)=>{
  const who=residents.template(i),motion=config({who,act,dir})
  const span=i>=33?215:352
  return svg(rig({...motion,resident:i},t).art,[-span/2,12-span,span,span].join(' '),380,380)
 }
 const pick=(s,k,v,current)=>btn(s,'study-'+k+':'+v,current===v?'active':'')
 const tile=i=>'<button class="drawing '+(i===neighbor?'picked':'')+'" data-do="study-neighbor:'+i+'"><span>'+scene(i,1,'Idle',.12)+'</span>'+residents.names[i]+'</button>'
 const heading='<div class="study town" style="--paper:'+studyColors[study.bg]+'"><header><div><div class=kicker>THE SCRIBBLE　/　'+(residents.names.length+readerCount)+' RESIDENTS</div><h1>Game cast</h1></div><div class=line>'+btn('Detail scale','study-scale')+btn('Selected drawings','study-all')+'</div></header>'+
 '<div class=line>'+group.map((s,i)=>pick(s,'group',i,castFilter)).join('')+'</div>'
 if(castFilter===3)return heading+readerSheet()+'</div>'
 return heading+'<div class=townGrid><aside class=card><h2>'+residents.names[neighbor]+'</h2><div id=neighborPose></div><div class=line>'+btn('‹','study-turn:-1')+'<strong>'+angles[viewDir]+'</strong>'+btn('›','study-turn:1')+'</div><div class=line>'+['In game','Idle','Talk','Wave'].map(s=>pick(s,'pose',s,previewAct)).join('')+'</div><small>Game motion · '+residents.role(neighbor)+'</small></aside><div class="studygrid all">'+ids.map(tile).join('')+'</div></div></div>'
}
function runTown(){
 const reader=get('readerPose')
 if(reader){
  const start=performance.now()
  const tick=()=>{reader.innerHTML=readerPreview(readerSlot,readerDir,(performance.now()-start)/(1000*clips.Walk))}
  tick();castTimer=setInterval(tick,1000/12);return
 }
 const pose=get('neighborPose')
 if(!pose)return
 const who=residents.template(neighbor),act=previewAct==='In game'?residents.role(neighbor):previewAct
 const c={...config({who,act,dir:viewDir}),resident:neighbor},span=neighbor>=33?220:375
 let t=0
 const tick=()=>{
  pose.innerHTML=svg(rig(c,t).art,[-span/2,16-span,span,span].join(' '),440,440)
  t+=c.speed/(100*c.fps*clips[act])
 }
 tick();castTimer=setInterval(tick,1000/c.fps)
}

let readerSlot=0,readerDir=0
function readerPreview(id,dir,t){
 const reader=readerParts(id,project.readers),who=reader.body+5
 const motion={...config({who,act:'Walk',dir}),reader,resident:readerHeads[reader.head]}
 const f=readerPose({rig,gripPath,gripFolds},motion,t)
 return svg(f.art,'-165 -313 330 330',360,360)
}
function readerSheet(){
 const r=readerParts(readerSlot,project.readers)
 const choices={
  head:readerHeads.map(i=>residents.names[i]),body:studyNames.slice(5,10),
  legs:['Classic','Heavy ink','Fine line'],shoes:['Straight','Turned out'],
  prop:['Book','Phone','Newspaper','Open pizza box','Groceries','Bouquet','Takeout stack'],color:['Poppy','Blue','Gold','Jade','Plum','Rose']
 }
 const fields=Object.entries(choices).map(([key,list])=>
  '<label>'+({prop:'Holding',color:'Accent color'}[key]||key[0].toUpperCase()+key.slice(1))+
  '<select data-reader="'+key+'">'+options(list.map((v,i)=>[i,v]),r[key])+'</select></label>').join('')
 const tiles=readerHeads.map((_,id)=>{
  const q=readerParts(id,project.readers)
  return '<button class="drawing '+(id===readerSlot?'picked':'')+'" data-do="study-reader:'+id+'"><span>'+readerPreview(id,0,.14)+'</span>'+String(id+1).padStart(2,'0')+' · '+esc(choices.head[q.head])+'</button>'
 }).join('')
 return '<div class=townGrid><aside class="card readerCard"><h2>Reader '+(readerSlot+1)+'</h2><div id=readerPose></div>'+
  '<div class=line>'+btn('‹','study-readerTurn:-1')+'<strong>'+angles[readerDir]+'</strong>'+btn('›','study-readerTurn:1')+'</div>'+
  '<div class=readerFields>'+fields+'</div><div class=line>'+btn('Reset','study-readerReset')+btn('Find in playtest','study-readerPlay','primary')+'</div></aside>'+
  '<div class="studygrid all">'+tiles+'</div></div>'
}
root.addEventListener('change',e=>{
 const k=e.target.dataset.reader
 if(!k)return
 const slot=readerSlot,value=Number(e.target.value)
 change(()=>{
  project.readers??={}
  project.readers[slot]={...readerParts(slot,project.readers),[k]:value}
 })
})
