// Shared vector masters for the street study, editor thumbnails and 3D textures.
// Local units are 56 drawing units per game unit. Coordinates are based at the top left.
const streetKit=(()=>{
 const palettes=[
 ['Afternoon','#30261f','#fff6dd','#bd5840','#ef8c59','#f5c451','#498770','#254f50','#95c4b2','#76acbf','#47647d','#eaa397','#845d4d','#614339','#c8e4e4','#d9d1b9','#89877f','#e9c594','#abc168','#dfeeec'],
 ['Spring','#2d2a30','#fff9eb','#c96c67','#eea278','#eebc45','#588b76','#305564','#b5d6ab','#8db9d0','#607c9b','#f4b7bd','#876559','#5b4850','#d3e7f5','#ede1cd','#939398','#f4d6a7','#88bc78','#fff6ef'],
 ['Dusk','#252439','#ffefc7','#a45156','#eb8058','#ffb63c','#437774','#273e56','#79aca1','#6892a9','#485480','#e09088','#755165','#47334d','#f6b595','#c3a39b','#655f78','#ca8e75','#8f9c60','#ffe293'],
 ['Muted','#3b3630','#f7efdc','#cc845d','#da9364','#e1b76c','#819769','#526d5e','#a5b89c','#a9c4c0','#72858a','#e8b6a3','#ab7959','#835e49','#f3eee2','#e1d7c7','#aba595','#f1dab0','#adba87','#dce3d9']
 ]
 const colors=i=>{
  const [name,ink,paper,red,clay,yellow,green,pine,mint,blue,denim,pink,brown,umber,sky,stone,road,sand,lime,glass]=palettes[i]||palettes[0]
  return {name,ink,paper,red,clay,yellow,green,pine,mint,blue,denim,pink,brown,umber,sky,stone,road,sand,lime,glass}
 }
 const paths={
 A:'M0 10L3.4 0 7 10M1.5 6H5.5',B:'M0 10V0H3Q8 0 5 4L2 5Q7 4 6 8Q6 10 0 10',C:'M6 1Q0 -2 .2 5T6 9',D:'M0 0Q6 -.5 6 5T0 10Z',E:'M6 0H0V10H6M0 5H4',F:'M6 0H0V10M0 5H4',G:'M6 1Q0 -2 0 5T6 9V6H4',H:'M0 0V10M6 0V10M0 5H6',I:'M1 0H5M3 0V10M1 10H5',J:'M1 0H6V7Q5 12 0 9',K:'M0 0V10M6 0L0 5 6 10',L:'M0 0V10H6',M:'M0 10V0L3 6 6 0V10',N:'M0 10V0L6 10V0',O:'M3 0C-1 0 -1 10 3 10S7 0 3 0Z',P:'M0 10V0Q7 -1 6 3Q6 6 0 6',Q:'M3 0C-1 0 -1 10 3 10S7 0 3 0M4 7L7 11',R:'M0 10V0Q7 -1 6 3Q6 6 0 6M2 6L6 10',S:'M6 1C1 -2 -2 3 2 4.6S8 11 0 9',T:'M0 0H7M3.5 0V10',U:'M0 0V7C0 11 6 11 6 7V0',V:'M0 0L3 10 6 0',W:'M0 0L1 10 3.5 4 6 10 7 0',X:'M0 0L6 10M6 0L0 10',Y:'M0 0L3 5 6 0M3 5V10',Z:'M0 0H6L0 10H6',
 '0':'M3 0C-1 0 -1 10 3 10S7 0 3 0','1':'M1 2L4 0V10','2':'M0 2Q3 -2 6 2Q7 4 0 10H6','3':'M0 1Q7 -2 5 3L3 5Q7 5 6 8Q5 11 0 9','4':'M5 10V0L0 7H7','5':'M6 0H1L0 5Q6 3 6 7T0 9','6':'M6 0Q0 0 0 6C0 12 7 11 6 7Q6 3 0 5','7':'M0 0H6L2 10','8':'M3 5C-1 5 -1 0 3 0S7 5 3 5C-1 5 -1 10 3 10S7 5 3 5','9':'M1 10Q6 9 6 3C6 -1 0 -1 0 3Q0 7 6 5',
 '+':'M0 5H6M3 2V8','&':'M7 10C-4 3 3 -2 4 1S0 5 0 8Q2 13 7 5','-':'M1 5H5'}
 const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const g=(a,x=0,y=0,s=1,r=0,sy=s)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+' '+sy+')">'+a+'</g>'
 const wrap=(a,opacity)=>'<g opacity="'+opacity+'">'+a+'</g>'
 const doc=(s,w,h,k=1)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w*k)+'" height="'+Math.round(h*k)+'" viewBox="0 0 '+w+' '+h+'" stroke-linejoin="round" stroke-linecap="round">'+s+'</svg>'
 function pen(t){
  const c=colors(t),{ink,paper,red,clay,yellow,green,pine,mint,blue,denim,pink,brown,umber,sky,stone,road,sand,lime,glass}=c
  const attr=(f,b,k)=>' fill="'+f+'" stroke="'+(b?k:'none')+'" stroke-width="'+(t===3?b*.76:b)+'" />'
  const p=(d,f='none',b=3,k=ink)=>'<path d="'+d+'"'+attr(f,b,k)
  const line=(d,b=2,k=ink)=>p(d,'none',b,k)
  const e=(x,y,rx,ry,f=ink,b=0,k=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+attr(f,b,k)
  const rect=(x,y,w,h,f,b=2.8,r=1,k=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+attr(f,b,k)
  // A little bow in the long edges, stable from frame to frame.
  function box(x,y,w,h,f,b=3,k=ink){
   const q=Math.min(1.4,w*.035,h*.05)
   return g(p('M0 0 Q'+w*.46+' '+(-q)+' '+w+' 0 Q'+(w+q)+' '+h*.64+' '+(w-.3)+' '+h+' Q'+w*.44+' '+(h+q)+' 0 '+h+' Q'+(-q)+' '+h*.32+' 0 0Z',f,b,k),x,y)
  }
  const hatch=(x,y,n,k=ink,space=4)=>g(times(n,i=>line('M'+(i*space)+' 0l2 -'+(3+i%3),1.6,k)),x,y)
  const label=(str,x,y,size,k=ink,b=1.55)=>g([...str].map((ch,i)=>paths[ch]?g(line(paths[ch],b,k),i*10,(i%3-1)*.18,1,[0,-2,1,2,-1][i%5]):'').join(''),x-(str.length*10-4)*size/20,y,size/10)
  const shine=(x,y,s=1,k=paper)=>g(line('M0 13L10 1M8 12L13 6',3.4,k),x,y,s)
  const star=(x,y,s=1,k=t===3?'#ffb514':yellow)=>g(p('M0 -13 Q1 -2 10 0 Q1 1 0 13 Q-1 2 -10 0 Q-2 -1 0 -13Z',k,1.5),x,y,s)
  const flower=(x,y,s=1,color=pink)=>g(times(5,i=>g(e(0,-5,3.8,5,color,1.2),0,0,1,72*i))+e(0,0,3.6,3.6,yellow,1.5),x,y,s)
  function leaves(x,y,s=1,a=green){
   return g(p('M-17 1Q-30 -8 -23 -19Q-12 -19 -8 -8Q-13 -32 -1 -32Q7 -32 5 -12Q18 -34 24 -21Q26 -14 13 -3Q31 -13 29 -2Q23 7 11 6L-12 7Z',a,2.6)+line('M0 5L-1 -22M3 5Q9 -7 16 -15M-6 4L-17 -11',1.9,pine)+line('M8 -15l4 -6M-6 -19v-6',2.3,mint),x,y,s)
  }
  function pot(x,y,s=1,color=clay,flowers=false){
   return g(leaves(0,-19,.92)+ (flowers?flower(-13,-36,.82,paper)+flower(1,-47,.86,pink)+flower(17,-37,.75,yellow):'')+p('M-16 -21H16L12 0H-12Z',color)+rect(-19,-25,38,7,color,2.5,2)+line('M-9 -13l1 6',2.7,paper)+hatch(3,-3,2),x,y,s)
  }
  function cloud(x,y,s=1){
   return g(p('M0 21 Q-4 14 12 12Q16 -3 32 5C42 -19 72 -14 74 7Q94 0 97 14Q117 17 110 23Q49 26 0 21Z',paper,2.2)+line('M10 29h39m8 0h7M23 8q2 -3 6 -2',1.8),x,y,s)
  }
  return {...c,p,line,e,rect,box,hatch,label,shine,star,flower,leaves,pot,cloud}
 }
 const blocks=[
  ['pizza','Pizza shop',256,390,'sand'],['barber','Barber shop',256,376,'brown'],['books','Bookshop',256,425,'red'],
  ['bodega','Bodega',256,365,'mint'],['gallery','Gallery',256,395,'denim'],['firehouse','Engine house',256,410,'red'],
  ['stoop','Union brownstone',256,468,'brown'],['bagel','Sunup Bagels',256,366,'sand'],['deli','Corner deli',256,390,'red'],['bay','Mint bay house',256,458,'mint'],['records','Side B Records',256,350,'blue'],['laundry','Spin Cycle',256,374,'pink'],['flats','Fire escape flats',256,550,'red'],['flowers','Two Stems',256,360,'clay'],['movies','Prospect Cinema',256,392,'denim'],['library','Branch library',256,405,'sand'],['studio','Print workshop',256,335,'green'],['tile','Cobalt townhouse',256,475,'denim']
 ]
 // Stylized dimensions are shared by the model, shadows and moving collision boxes.
 const fleet=[{"id":"compact","name":"compact car","L":3.05,"W":1.89,"H":1.49},{"id":"jeep","name":"jeep","L":3.26,"W":1.894,"H":1.88},{"id":"beetle","name":"beetle","L":2.92,"W":1.54,"H":1.64},{"id":"pickup","name":"pickup truck","L":3.94,"W":2.029,"H":1.89},{"id":"minibus","name":"van (bus)","L":3.48,"W":1.904,"H":1.97},{"id":"taxi","name":"taxi","L":3.42,"W":1.84,"H":1.52},{"id":"convertible","name":"convertible","L":2.85,"W":1.735,"H":1.26},{"id":"delivery","name":"delivery truck","L":4.73,"W":2.591,"H":2.62},{"id":"iceCream","name":"ice cream truck","L":4.68,"W":2.34,"H":2.83},{"id":"police","name":"police car","L":3.62,"W":1.986,"H":1.54},{"id":"fireEngine","name":"fire truck","L":5.7,"W":2.5,"H":3.03},{"id":"ambulance","name":"ambulance","L":4.79,"W":2.438,"H":2.74},{"id":"sports","name":"sports car","L":3.06,"W":1.852,"H":1.29},{"id":"monster","name":"green wagon","L":3.26,"W":1.83,"H":1.54},{"id":"racer","name":"race car","L":3.45,"W":2.0,"H":1.1},{"id":"camper","name":"camper / RV","L":5.35,"W":2.44,"H":2.97},{"id":"schoolBus","name":"school bus","L":6.9,"W":2.438,"H":2.02},{"id":"tractor","name":"tractor","L":2.58,"W":1.37,"H":3.18},{"id":"garbage","name":"garbage truck","L":5.72,"W":2.53,"H":3.64},{"id":"mixer","name":"cement mixer","L":6,"W":3.0,"H":3.86}]
 const objects=[
  ['plane','London plane',276,345,.34],['blossom','Cherry blossom',236,286,.28],['pear','Callery pear',170,280,.25],['ginkgo','Golden ginkgo',214,320,.29],['spruce','Evergreen',142,248,.25],
  ['sycamore','Summer sycamore',190,318,.24],['winter','Winter sycamore',180,300,.24],['treehouse','Treehouse',360,470,.62],
  ['globe','Globe lamp',40,212,.11],['lantern','Six-sided lantern',45,216,.11],['trolley','Home garbage cart',42,57,.24],['blueCart','Home recycling cart',42,57,.24],['can','Landfill bin',44,64,.25],
  ['pay','Parking kiosk',40,110,.23],['steam','Steam vent',37,134,.2],['crownBox','Crown paper box',45,48,.2],['postbox','Arched post box',37,69,.23],
  ['stop','Stop sign',50,161,.08],['yield','Yield sign',57,168,.08],['cycle','Bike lane sign',50,157,.08],['oneway','Do not enter',48,160,.08],['noPark','No parking',39,163,.08],
  ['lamp','Shepherd lamp',82,214,.11],['bench','Slatted bench',118,54,.38],['hydrant','Fire hydrant',40,56,.2],['mail','Mail collection',58,82,.32],['news','News box',52,75,.27],['litter','Mesh litter bin',48,62,.23],['recycle','Recycling bin',44,64,.25],['pot','Terracotta pot',62,60,.22],['tub','Flower barrel',82,78,.32],['planter','Planter box',116,65,.38],['guard','Tree guard',154,41,.18],['fence','Iron fence',144,70,.14],
  ['board','Chalk menu',67,79,.23],['crate','Orange crate',70,47,.24],['fruit','Fruit stand',137,127,.45],['table','Cafe table',105,80,.36],['chair','Folding chair',49,66,.18],['parasol','Patio umbrella',152,156,.2],['bike','City bicycle',125,82,.28],['rack','Bike hoop',57,58,.15],['post','Street sign',111,176,.13],['cone','Traffic cone',44,49,.16],['signal','Walk signal',70,172,.15],['subway','Subway entrance',199,151,.62],['roof','Water tower',120,168,.44],['puddle','Rain puddle',100,24,0],['cover','Manhole',71,21,0],['chalk','Hopscotch',81,48,0],['ball','Basketball',33,33,.13],['pigeon','Pigeon',47,36,0],['cat','Window cat',58,42,0],['shrub','Low hedge',135,66,.29],['box','Book exchange',67,114,.24],['cart','Hot dog cart',167,158,.6],['tubing','Playground hoop',106,186,.17],
  ['meter','Parking meter',38,114,.17],['bollard','Bollard',28,74,.23],['phone','Charging station',56,153,.35],
  ['bus','Bus stop',50,202,.16],['traffic','Mast arm traffic light',328,378,.22],['pump','Bike pump',47,84,.19],
  ...fleet.map(({id,name,L,H})=>[id,name[0].toUpperCase()+name.slice(1),Math.ceil(L*50+10),Math.ceil(H*50+24),L/2.8]),
  ['plazaArch','Grand Army Plaza arch',360,489,.8],['greenWood','Green-Wood gates',278,343,.8],
  ['fountain','Drinking fountain',66,72,.23],['glassTower','Stained glass water tower',160,211,.75],['stoopSale','Stoop sale',115,99,.4],
  ['soccerGoal','Soccer goal',238,92,.12],
  ['playTower','Twin towers and slide',297,247,.75],['swings','Double swings',290,157,.65],['climber','Climbing bars',152,128,.5],
  ['worksite','Brooklyn construction',610,830,.48],['dolly','Hand truck',50,99,.36],['bag','Trash bag',60,63,.4],['barrier','Sidewalk barricade',106,85,.5],['weekly','Free paper rack',52,97,.34]
 ]
 const list=blocks.map(([id,name,w,h,wall])=>({id,name,w,h,wall,layer:'Buildings'})).concat(objects.map(([id,name,w,h,r],i)=>({id,name,w,h,r,layer:i<8?'Trees':'Props'})))
 const propScale={pigeon:[.85,.85],hydrant:[.8*.9,.8]}
 for(const item of list){
  const [sx,sy]=propScale[item.id]||[1,1]
  item.w=+(item.w*sx).toFixed(2)
  item.h=+(item.h*sy).toFixed(2)
  if(item.r)item.r=+(item.r*sx).toFixed(3)
 }
 const groundArt=new Set(['puddle','chalk','cover'])
 const defs=Object.fromEntries(list.map(o=>[o.id,o]))
 // The full-size dumpster is built by the game, outside the street model atlas.
 defs.dumpster={id:'dumpster',name:'Dumpster',layer:'Props',w:120,h:82,r:1}
 // Resolve the same parts for drawings, textures and physical geometry.
 function building(id,choices={},style='brick'){
  const home=['stoop','bay','tile','flats'].includes(id)
  const shop=!home&&!['movies','library'].includes(id)
  const pick=(key,values,fallback)=>values.includes(choices?.[key])?choices[key]:fallback
  const entry=home?pick('entry',['left','right'],['bay','tile'].includes(id)?'right':'left'):null
  const rows=home?3:2,ground=defs[id].h-(home?159:166)
  const top=id==='studio'?54:30
  const escape=(home||shop)&&id!=='bay'?pick('escape',['off','left','right','center'],id==='flats'?'center':['deli','records'].includes(id)?'left':'off'):'off'
  // The tower feet must meet the roof deck behind the parapet.
  const roofY=Math.max(Math.ceil(defs[id].h*.09)+2,({studio:56,library:75,movies:52})[id]||0)
  return {roofY,home,shop,entry,rows,escape,railX:({left:30,center:68,right:102})[escape],pitch:(ground-top)/rows,top,
   wall:pick('wall',[defs[id].wall,'brown','red','denim','mint','sand','green'],defs[id].wall),
   door:pick('door',['pine','red','yellow','denim','brown'],id==='bay'||id==='deli'||id==='movies'?'red':id==='tile'?'yellow':id==='library'?'brown':'pine'),
   arch:id!=='studio'&&pick('lintel',['arch','flat'],['stoop','library'].includes(id)?'arch':'flat')==='arch',
   frame:pick('frame',['brick','stone','sage','none'],style),
   awning:shop&&id!=='firehouse'?pick('awning',['striped','solid','off'],'striped'):'off',
   tank:pick('roof',['tank','plain'],id==='stoop'?'tank':'plain')==='tank'}
 }
 function facade(id,t=0,side=false,bare=false,floors=3,depthPass=false,style='brick',openings=null,choices){
  const kit=building(id,choices,style);style=kit.frame
  const {wall}=defs[id],h=defs[id].h+(id==='flats'?(floors-3)*120:0)
  const c=pen(t),{ink,paper,red,clay,yellow,green,pine,mint,blue,denim,pink,brown,umber,sky,stone,road,sand,lime,glass,p,line,e,rect,box,hatch,label,shine,star,flower,leaves,pot}=c
  const home=['stoop','bay','tile','flats'].includes(id),brownstone=id==='stoop',cinema=id==='movies',library=id==='library',factory=id==='studio'
  const color=c[kit.wall],trim=({pizza:red,barber:blue,books:pine,bodega:yellow,gallery:paper,firehouse:red,stoop:sand,bagel:clay,deli:pine,bay:paper,records:yellow,laundry:denim,flats:sand,flowers:pine,movies:yellow,library:paper,studio:sand,tile:blue})[id]
  const shade=[red,denim,brown,green,pine].includes(color)?umber:brown
  const capH=library?66:cinema?42:factory?46:22
  const w=256
  let a=box(7,capH-2,242,h-capH,color,4)
  const seed=list.findIndex(o=>o.id===id)+1
  // Broken brick courses only where they add texture.
  for(let j=0;j<Math.floor((h-capH)/12);j++){
   const y=capH+6+j*12,x=11+(j*73+seed*59)%188
   if(j%3)a+=wrap(g(line('M0 0h19v6m-9 -6v-6m9 6h15M4 6h23',1.45,ink),x,y),.45)
   if(j%5===2)a+=wrap(rect(12+(j*27)%190,y,22,6,trim,0),.56)
  }
  a+=wrap(box(8,capH,10,h-capH,shade,0),.38)+wrap(box(8,capH,240,12,ink,0),.21)
  const glassPane=(x,y,w,h,lit=false,edge=2.6)=>box(x,y,w,h,lit?yellow:glass,edge)+wrap(p('M'+x+' '+y+'h'+w+'v'+h*.24+'l-'+w+' '+h*.29+'Z',lit?clay:blue,0),.58)+shine(x+5,y+5,Math.min(w/33,h/35),paper)
  const open=style==='none'
  const brick=style==='brick'
  const frameFor=stoneTrim=>brick?color.replace(/[a-f0-9]{2}/gi,pair=>Math.round(parseInt(pair,16)*.80).toString(16).padStart(2,'0')):
    style==='sage'?['#83a399','#9db9a7','#829499','#94aa98'][t]:stoneTrim
  function windowBay(x,y,w,b,v=0){
   const warm=(v%7===0||t===2&&v%3!==0)
   const stoneTrim=home&&id!=='bay'&&id!=='tile'?trim:paper
   // Let the artwork register its own openings, including asymmetric bays.
   if(openings)openings.push({x,y:y+6,r:x+w,b:y+b-2,acClear:v%5!==1&&v%6!==1&&v!==5,arch:kit.arch,stoneTrim,reveal:brick?frameFor(stoneTrim):null})
   const frame=frameFor(stoneTrim)
   let z=wrap(box(0,6,w+4,b+5,ink,0),.18)
   if(!open)z+=box(0,6,w,b-6,frame,3.2,brick?frame:ink)
   let pane=glassPane(5,11,w-10,b-17,warm,brick?0:2.6)
   if(v%4===0||v%4===2){
    pane+=p('M5 11 H'+(w-5)+' V'+(v%4===2?23:31)+' L5 '+(v%4===2?24:29)+'Z',v%4===0?mint:clay,brick?0:2)+line('M'+(w-8)+' 16v18',1.5)
    pane+=e(w-8,35,1.8,2.2)
   }
   if(v%6===1)pane+=g(leaves(0,0,.44)+p('M-8 -2H8L6 9H-6Z',clay,1.9),w/2,b-16)
   if(v===5&&['stoop','laundry','studio'].includes(id))pane+=g(prop('cat',t),w/2-15,b-27,.52)
   if(v%4===3)pane+=line('M'+(w-13)+' 13v'+(b-21)+'m-5 -3V14',2.2,paper)
   if(open){
    const sx=w/(w-10),sy=(b-9)/(b-17)
    z+=g(pane,-5*sx,6-11*sy,sx,0,sy)+line('M0 '+Math.round(b*.49)+'h'+w,2.6)
   }else z+=pane+rect(4,Math.round(b*.49),w-8,4,frame,brick?0:1.9)
   z+=box(-4,b-3,w+8,7,stoneTrim,2.7)
   if(w>=59)z+=line('M'+w*.5+' 11v'+(b-17),3,brick?frame:ink)
   if(!kit.arch)z+=box(-3,2,w+6,6,stoneTrim,2.6)
   else if(!depthPass)z+=p('M-3 5 Q'+w/2+' -11 '+(w+3)+' 5 V8H-3Z',stoneTrim,2.8)
   if(v%5===1)z+=g(flowerBox(),w/2,b,.88)
   return g(z,x,y)
  }
  function flowerBox(){
   return leaves(-14,0,.4,green)+leaves(3,1,.52,lime)+leaves(17,2,.36,green)+flower(-12,-9,.6,pink)+flower(11,-9,.45,paper)+p('M-26 -2H26L23 10H-24Z',red,2.4)+line('M-23 2h32',1.8,clay)
  }
  function door(x,y,w,b,fill,number){
   let z=box(0,0,w,b,paper,3.5)+box(4,5,w-8,b-5,fill,2.8)+glassPane(10,12,w-20,b*.39,t===2)
   z+=line('M'+w/2+' 13v'+b*.38,2.1)+box(10,b*.66,w-20,b*.27,fill,2.1)+e(w-11,b*.59,3.6,3.6,yellow,1.7)
   if(number)z+=label(number,w*.45,b*.55,6.5,t===3&&number==='OPEN'?'#ffe154':paper,1.35)
   return g(z,x,y)
  }
  function cornice(y){
   let z=box(4,8,248,15,trim,3.2)+times(17,i=>box(10+i*14,11,7,10,home?paper:trim,1.8))
   z+=box(1.9,2,252,9,trim,3.4)+line('M7 5H196m9 0h27',2,paper)+hatch(236,9,3)
   return g(z,0,y)
  }
  function fireEscape(x,y,n,step){
   let z=''
   for(let k=0;k<n;k++){
    const u=k*step
    if(k<n-1){
     const stairs=line('M3 0L66 '+step+' M17 0L80 '+step,3.3)+times(9,i=>line('M'+(i*7+6)+' '+((i+.5)*step/9)+'h15',2.6))
     z+=g(stairs,k%2?98:12,u, k%2?-1:1,0,1)
    }
    z+=g(line('M-4 0H124 M-1 -22H122 M2 2l10 9m98 0l9 -9',3.6)+times(14,i=>line('M'+i*9+' 0v-21',2.3))+line('M1 -18H118',1.6)+line('M0 4H121',2.5),0,u)
   }
   z+=g(line('M0 0V47 M19 0V47',3.1)+times(5,i=>line('M0 '+(7+8*i)+'h19',2.4)),4,(n-1)*step)
   return g(z,x,y)
  }
  const ground=home?h-159:cinema?h-192:library?h-154:h-166
  if(side===true)return '<rect y="'+kit.roofY+'" width="256" height="'+(h-kit.roofY)+'" fill="'+color+'"/>'
  // A 2.15 m-world-unit garden extension. Reuse the upstairs sash and wall palette.
  if(side==='yardDoor'||side==='yardWindow'){
   const v=choices?.yardVariant??0,edge=frameFor(shade)
   const bricks=(x,y)=>wrap(g(line('M0 0h20m-13 0v5m-5 0h14',1.3,ink),x,y),.38)
   let z=box(0,0,120,120,color,0)+wrap(box(0,0,120,8,ink,0),.18)
   z+=box(0,112,120,8,edge,0)+line('M0 112H120',1.7,shade)
   if(side==='yardWindow'){
    z+=bricks(8,16)+bricks(86,94)+bricks(17,82)
    z+=windowBay(29,19,60,52,seed+v)
    return z+line('M59 30V65',2.2,edge)
   }
   const paint=[pine,denim,umber][v]
   const door=box(0,0,51,91,edge,0)+box(4,4,43,86,paint,2.4)
    +glassPane(9,10,33,36,false,2)+line('M25 10V46M9 28H42',2,paint)
    +box(11,60,29,22,paint,1.5,ink)+e(39,53,2.7,2.7,sand,1.4)
    +box(-3,-3,57,5,paper,2)+box(-3,90,57,6,stone,2)
   const left=v!==1
   z+=g(door,left?16:53,24)+bricks(left?82:9,90)+bricks(left?72:16,18)
   z+=g(box(0,0,16,21,shade,1.6)+times(4,i=>line('M3 '+(5+i*4)+'h10',1.4,sand)),left?80:21,49)
   return z
  }
  if(side==='rear'){
   a+=cornice(capH-21)
   const n=Math.max(1,Math.floor((h-capH-18)/110))
   for(let j=0;j<n;j++)for(let k=0;k<2;k++)a+=windowBay(45+115*k,capH+24+j*((h-capH-25)/n),47,72,j*3+k+seed)
   a+=line('M226 '+(capH+6)+'V'+(h-12)+'l8 10',6)+line('M226 '+(capH+6)+'V'+(h-12),2,trim)
   return a+box(6,h-14,244,12,shade,3)
  }
  if(library){
   a+=p('M3 65L127 3L253 65Z',paper,4)+p('M25 59L127 13L232 59Z',sand,2.6)
   a+=e(128,40,15,15,paper,2.6)+line('M128 30v10l7 3',2.5)+cornice(61)
  }else if(factory){
   a+=times(3,i=>g(p('M6 45L87 3V45Z',sand,3.8)+p('M32 39L80 15V39Z',blue,2.6)+line('M67 24v14M54 31v7',2.2),i*81,0))+box(4,44,248,8,green,3)
  }else if(cinema){
   a+=p('M8 50V31H33V17H58V5H196V17H222V31H248V50Z',denim,4)+line('M15 41H239M43 27H212M69 15H184',3,yellow)
  }else a+=cornice(0)
  const rows=home?floors:library||cinema?1:2
  const first=capH+(library?29:8),pitch=(ground-first)/rows
  if(id==='bay')a+=p('M65 35L86 22H181L204 35V'+ground+'H65Z',green,3)+box(86,28,95,ground-28,mint,2.5)
  for(let j=0;j<rows;j++){
   const y=first+j*pitch+7,b=Math.floor(pitch-23)
   if(library){
    for(let k=0;k<4;k++)a+=windowBay(21+k*58,y,41,b-12,k+2)
   }else if(cinema){
    a+=times(7,i=>g(rect(0,0,13,92,i%2?blue:yellow,2.5,6),38+i*28,y+5))+e(128,62,36,36,red,3.6)+star(128,62,2.45)
   }else if(factory){
    // Keep the workshop's four lights in each industrial opening.
    for(const x of [27,135]){
     if(openings)openings.push({x,y,r:x+94,b:y+b,stoneTrim:sand,reveal:brick?frameFor(pine):null})
     const frame=frameFor(pine)
     a+=box(x,y,94,b,open?glass:frame,3,brick?frame:ink)
     a+=times(4,i=>glassPane(x+4+i*22,y+4,20,b-9,i===j+1,brick||open?0:2.6))
     a+=line('M'+(x+3)+' '+(y+b*.55)+'h88',3,brick?frame:ink)
     a+=box(x-3,y-4,100,5,sand,2.3)+box(x-3,y+b-1,100,6,sand,2.3)
    }
   }else if(id==='bay'){
    a+=windowBay(19,y,37,b,j+1)+windowBay(73,y,31,b,j)+windowBay(112,y-3,44,b+4,j+3)+windowBay(163,y,31,b,j+2)+windowBay(209,y,30,b,j)
    a+=box(61,y+b+6,144,7,paper,2.5)
   }else{
    const n=id==='flats'||id==='deli'?4:3
    a+=times(n,k=>windowBay(n===4?22+57*k:28+75*k,y,n===4?40:50,b,j*n+k+seed))
    if(j<rows-1&&home)a+=line('M10 '+(y+b+11)+'H247',2.3,shade)
   }
  }
  if(!bare&&kit.escape!=='off')a+=fireEscape(kit.railX,first+pitch-10,rows,pitch)
  if(home){
   const left=kit.entry==='left'
   a+=box(6,ground,244,8,trim,3)+box(7,h-39,242,37,shade,3)
   const x=left?28:163
   a+=windowBay(left?113:26,ground+23,47,76,3)+windowBay(left?181:94,ground+23,47,76,6)
   a+=box(x-6,ground+19,72,89,trim,3)
   a+=g(p('M-6 0Q30 -26 66 0V6H-6Z',trim,3)+line('M0 0Q30 -17 60 0',1.8),x,ground+21)
   a+=door(x,ground+29,60,78,c[kit.door],['124','81','36','92'][['stoop','bay','tile','flats'].indexOf(id)])
   a+=g(e(0,0,8,9,yellow,2.2)+line('M-5 -8H5L0 -13Z M0 9v3',2.3),left?104:148,ground+43)
   a+=times(2,k=>g(box(0,0,40,21,denim,2.8)+times(4,i=>line('M'+(6+9*i)+' 1v18',2.3)),(left?117:28)+k*61,h-30))
   if(depthPass)return a
   a+=g(box(-7,0,74,9,stone,3)+times(5,i=>box(-9-i*2,9+i*9,78+4*i,9.5,sand,2.7))+times(2,i=>{
    const b=i?69:-9,d=i?1:-1
    return g(line('M0 1v-30q0 -7 '+(6*d)+' -1l'+(12*d)+' 43v35',4)+times(3,j=>line('M'+(d*(5+4*j))+' '+(-22+14*j)+'v30',2.2))+e(0,-32,4.5,4.5),b,1)
   }),x,h-56)
   a+=pot(left?222:30,h-2,.83,clay,true)+pot(left?193:66,h-2,.53,green)
   return a
  }
  const title=({pizza:'PIZZA',barber:'BARBER',books:'BOOKS',gallery:'GALLERY',bodega:'BODEGA',firehouse:'ENGINE  3',bagel:'SUNUP BAGELS',deli:'DELI',movies:'PROSPECT',library:'LIBRARY',studio:'PRINT SHOP',flowers:'TWO STEMS',records:'SIDE B',laundry:'SPIN CYCLE'})[id]
  let z=box(7,0,242,h-ground-2,trim,3.6)
  if(cinema||library){
   const y=h-ground-104
   z+=times(2,i=>door(70+i*58,y,58,102,c[kit.door],''))
   z+=times(2,i=>g(box(0,0,43,77,paper,3)+box(4,5,35,66,i?pink:blue,2)+e(22,30,14,14,i?yellow:paper,2)+star(22,30,.83,i?red:clay)+label(i?'MOON':'STAR',22,53,7),17+i*179,y+9))
   if(cinema)z+=box(3,0,250,85,red,4)+box(11,36,234,41,paper,3)+label(title,128,8,21,yellow,2.1)+label('DOUBLE FEATURE',128,44,10)+label('7 PM   9 PM',128,61,8)+times(19,i=>e(11+13*i,82,2.6,2.6,paper,1.2))+star(20,18,.88)+star(235,18,.88)
   else z+=box(3,0,250,41,paper,3)+label(title,128,10,19)+times(2,i=>box(10+i*217,40,19,111,sand,3)+rect(5+i*217,41,29,11,paper))
  }else{
   const left=['records','deli','studio'].includes(id),x=left?84:18
   z+=door(left?15:183,54,58,110,c[kit.door],'OPEN')+glassPane(x,51,154,92,t===2)
   let display=''
   if(id==='pizza')display=box(0,78,153,10,paper)+times(3,i=>g(p('M-20 0Q0 -10 20 0L0 37Z',yellow,2)+line('M-19 0Q0 -9 19 0',5,brown)+e(1,18,4,4,red)+e(-7,7,4,4,red)+e(7,6,4,4,red),26+50*i,39,1,i*9-8))
   if(id==='books')display=times(2,j=>times(13,i=>g(box(0,0,10,19+i%4*2,[red,sand,mint,denim][(i+j)%4],1.4)+line('M2 5h6',1,paper),5+11*i,38+27*j-i%4*2,1,i%4===1?6:0))+box(0,57+j*27,153,4,brown,2))
   if(id==='bodega')display=times(3,j=>g(times(4,i=>e(8+10*i,2-i%2*3,7,8,[red,green,yellow][j],1.5))+box(0,8,46,19,brown,2)+line('M1 17h44',1.3),6+j*49,61))
   if(id==='gallery')display=times(2,i=>g(box(0,0,57,56,paper)+e(32,19,12,12,i?mint:clay)+p('M5 48L21 18L34 39L43 27L52 48Z',i?red:denim,1.6),13+i*70,26))
   if(id==='barber')display=times(2,i=>g(rect(0,0,21,54,paper,2,9)+times(3,j=>g(line('M3 11L18 2',5,j%2?denim:red),0,4+15*j))+rect(-3,-3,27,8,sand)+rect(-3,50,27,8,sand),18+i*96,28))
   if(id==='firehouse')display=box(-2,-2,158,114,red)+times(7,j=>line('M0 '+(8+14*j)+'h154',1.6,umber))+times(4,i=>rect(6+i*37,19,31,22,sky))+label('FDNY',77,57,20,paper,2)
   if(id==='laundry')display=times(3,i=>g(box(0,0,45,51,paper)+e(22,29,17,17,blue,3)+line('M8 28q9 -7 16 0t13 0',4,paper)+e(36,7,3,3,red)+line('M6 7h12',3),5+i*48,37))
   if(id==='records')display=times(3,i=>g(box(0,0,45,45,[red,mint,pink][i])+e(22,22,19,19)+e(22,22,6,6,yellow)+shine(9,8,.52),4+i*49,37,1,i-1))
   if(id==='bagel'||id==='deli')display=times(2,j=>times(5,i=>g(e(0,0,11,10,id==='bagel'?sand:[clay,lime,red][(i+j)%3],2.4)+(id==='bagel'?e(0,0,3.5,3.5,glass,2)+hatch(-5,-5,2):line('M0 -8l3 -6',3,pine)),17+30*i,50+j*26))+box(1,60+j*26,153,5,brown,2))
   if(id==='flowers')display=times(4,i=>pot(21+i*37,88,i%2?.67:1,i%2?yellow:pink,true))
   if(factory)display=times(3,i=>g(box(0,0,37,49,paper,2)+label('INK'[i],19,12,24,[red,pine,denim][i],2.8),9+48*i,36,1,i*4-4))
   z+=g(display,x,51);if(id!=='firehouse')z+=box(x-3,142,160,8,paper,2.5)
   const dark=['deli','flowers','laundry','books'].includes(id)
   z+=box(4,0,248,43,trim,3.6)+label(title,128,10,id==='bagel'?17:20,dark?paper:ink,1.9)
   if(id==='records')z+=e(43,21,17,17)+e(43,21,6,6,red)+label('VINYL',219,17,8)
   if(id==='deli')z+=label('HOT',42,15,10,yellow)+label('COLD',210,15,10,yellow)
   if(id==='flowers')z+=flower(21,21,1,pink)+flower(234,21,1,paper)
   if(!depthPass&&kit.awning!=='off')z+=times(12,i=>g(p('M0 0H20L24 21V26Q14 36 3 27V21Z',kit.awning==='striped'&&i%2?paper:id==='deli'?red:trim,2.3)+line('M3 21h20',1.6),6+20*i,41))
  }
  return a+g(z,0,ground)
 }
 function prop(id,t=0){
  if(!groundArt.has(id)){
   const {w,h}=defs[id]
   const png=modelViews[id][t]
   return '<image width="'+w+'" height="'+h+'" href="data:image/png;base64,'+png+'"/>'
  }
  const {ink,paper,blue,road,umber,pink,p,line,e,rect}=pen(t)
  switch(id){
   case 'puddle':return p('M4 12Q7 7 31 8C48 -4 97 4 82 10Q122 21 45 20Q-5 21 4 12Z',blue,2)+line('M18 14h27m13 -4h9',2,paper)
   case 'cover':return e(35,10,33,8,umber,2)+times(7,i=>line('M'+(15+i*7)+' 7l-3 6',1.8,road))
   case 'chalk':return times(5,i=>times(i%2?2:1,j=>rect(4+i*15,16+(i%2?j*18-9:0),14,16,'none',2,1,i%2?paper:pink)))
  }
 }
 const art=(id,t=0,side=false)=>defs[id].wall?facade(id,t,side):prop(id,t)
 function elevation(id,t,style,choices){
  const {tank,roofY}=building(id,choices,style)
  return (tank?g(prop('roof',t),96,roofY-151,1,0,.9):'')+facade(id,t,false,false,3,false,style,null,choices)
 }
 function asset(id,t=0,side=false,bare=false,style='brick',choices){
  const {w,h,wall}=defs[id]
  if(id==='dumpster'){
   const {rect,line,p,ink,paper,pine}=pen(t)
   return doc(rect(15,66,11,14,ink)+rect(94,66,11,14,ink)+p('M5 16H115L110 70H10Z',pine,5)+rect(2,4,116,14,ink)+line('M10 9H110',2,pine)+rect(31,28,58,28,paper,4)+line('M42 37H78M47 46H73',3),w,h,3)
  }
  if(!wall)return doc(prop(id,t),w,h,3)
  if(side||bare)return doc(facade(id,t,side,bare,3,false,style,null,choices),w,h,3)
  const dy=building(id,choices,style).tank?155-building(id,choices,style).roofY:0
  return doc(g(elevation(id,t,style,choices),0,dy),w,h+dy,3)
 }

 const streets=[
  ['Union Street',['stoop','bagel','deli','bay','records']],
  ['Matinee',['flats','laundry','movies','flowers','tile']],
  ['Reading Room',['studio','library',null,'stoop','bay']],
  ['Stoop & Deli',['tile','bay','stoop','deli','records']]
 ]
 function scene(n=0,t=0,show=true,style='brick',kits={}){
  const {ink,paper,red,clay,yellow,green,pine,mint,blue,denim,pink,brown,umber,sky,stone,road,sand,lime,glass,p,line,e,rect,box,hatch,label,shine,star,flower,leaves,pot,cloud}=pen(t)
  let a=rect(0,0,1280,790,sky,0)+e(907,93,58,58,t===2?paper:yellow)+cloud(58,53,1.45)+cloud(569,94,1.15)+cloud(842,139,.8)+cloud(1146,40,1.3)
  a+=wrap(times(21,i=>g(rect(0,0,74,400,denim,0)+times(6,j=>rect(9+j%3*18,15+Math.floor(j/3)*30,8,15,sky,0)),i*65,267+(i*53)%119)),.28)
  a+=times(4,i=>g(line('M0 0q6 0 11 7q4 -9 12 -9',3),358+i*45,54+i%3*13,.65+i*.08))
  a+=rect(0,567,1280,223,road,0)+rect(0,563,1280,151,stone,3)+rect(0,698,1280,16,sand,3)+line('M0 647H1280',2,brown)+times(11,i=>line('M'+(i*139-50)+' 570l'+((i-5)*13)+' 128v15',1.7,brown)+hatch(i*139,691,3,brown))+times(6,i=>rect(i*230,774,97,6,paper,0))
  function place(id,x,y,s=1,shadow=true){
   const {w,h}=defs[id]
   if(shadow)a+=wrap(e(x,y,w*s*.49,Math.min(9,w*s*.052),ink),.16)
   a+=g(art(id,t),x-w*s/2,y-h*s,s)
  }
  streets[n][1].forEach((id,i)=>{
   const x=i*256
   if(id)a+=g(elevation(id,t,style,kits[id]),x-6,588-defs[id].h,1.048,0,1)
   else {
    place('plane',610,581,1.24);place('pear',730,580,.84)
    for(let j=0;j<2;j++){place('shrub',577+126*j,585);place('fence',579+125*j,589,.88)}
   }
  })
  a+=wrap(p('M0 587H1280V603L0 613Z',ink,0),.12)
  a+=line('M-5 69Q345 241 870 -20M-5 82Q345 247 872 -14',3)
  a+=g(prop('pigeon',t),309,119,.75,5)
  const props=[
   [['bike',199,626],['rack',165,628],['board',292,631],['fruit',705,616,.73],['tub',782,615,.8],['bench',1090,616],['plane',10,656,.96],['guard',40,666],['lamp',518,663],['hydrant',869,685],['chalk',640,672],['mail',1212,681],['pear',1300,658]],
   [['litter',168,622],['parasol',860,620],['chair',817,632],['chair',924,632],['table',873,640],['pot',987,606],['cart',300,635],['blossom',44,672,1.18],['post',474,666],['news',524,670],['puddle',654,688],['ginkgo',1204,662],['guard',1207,667]],
   [['planter',110,612],['box',275,618],['bench',635,620],['tubing',987,639],['ball',950,662],['spruce',1240,635],['lamp',716,663],['subway',110,693],['recycle',1139,671]],
   [['plane',448,649,.94],['guard',448,660,.75],['bench',693,616,.85],['fruit',948,610,.68],['hydrant',933,676,.86],['chalk',758,663,1,false],['pigeon',864,683,.78],['ginkgo',1200,655,.94]]
  ][n]
  const people=[[[0,371,663,1],[3,566,628,7],[7,978,659,1],[9,1068,681,6]],[[5,171,672,1],[4,618,637,1],[1,707,655,7],[6,1024,681,2]],[[8,370,660,1],[7,468,645,7],[3,862,670,1],[5,1046,692,6]],[[5,567,680,1],[3,837,628,7],[7,1040,662,7],[0,199,651,1]]][n]
  const queue=props.map(v=>[v[2],()=>place(...v)])
  if(n===2)queue.push([621,()=>place('cat',644,604,.86,false)])
  if(show)people.forEach(([who,x,y,dir],i)=>queue.push([y,()=>{
   a+=wrap(e(x,y,31,5,ink),.2)+g(rig({...defaults,who,dir,act:i===0?'Walk':'Idle'},.17).art,x,y,who===3?.37:.42)
  }]))
  queue.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]())
  place('cover',947,742,1.2,false);place('pigeon',255,726,.9);place('pigeon',305,747,.69)
  const extra=Math.max(0,...streets[n][1].map(id=>id&&building(id,kits[id]).tank?defs[id].h+161-building(id,kits[id]).roofY-588:0))
  return doc(rect(0,0,1280,extra,sky,0)+g(a,0,extra),1280,790+extra,2)
 }
 return {fleet,building,groundArt,propScale,facade,streets,scene,list,defs,colors,pen,g,wrap,times,doc,art,asset}
})()

