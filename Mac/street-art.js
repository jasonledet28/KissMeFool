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
  ['pizza','Pizza shop',256,390,'sand'],['barber','Barber shop',256,376,'brown'],['books','Balcony Books',256,425,'red'],
  ['bodega','Bodega',256,365,'mint'],['gallery','Gallery',256,395,'denim'],['firehouse','Engine house',256,410,'red'],
  ['stoop','Union brownstone',256,468,'brown'],['bagel','Sunup Bagels',256,366,'sand'],['deli','Corner deli',256,390,'red'],['bay','Mint bay house',256,458,'mint'],['records','Side B Records',256,350,'blue'],['laundry','Spin Cycle',256,374,'pink'],['flats','Fire escape flats',256,550,'red'],['flowers','Two Stems',256,360,'clay'],['movies','Prospect Cinema',256,350,'sand'],['library','Branch library',256,405,'sand'],['studio','Print workshop',256,335,'green'],['tile','Cobalt townhouse',256,475,'denim'],['canalCondo','Canal high-rise',240,530,'stone'],
  ['unionMarket','Smith Union Market',256,390,'brown'],
  ['soda209','209 Soda Station',256,390,'red']
 ]
 // Stylized dimensions are shared by the model, shadows and moving collision boxes.
 const fleet=[{"id":"compact","name":"compact car","L":3.05,"W":1.89,"H":1.49},{"id":"jeep","name":"jeep","L":3.26,"W":1.894,"H":1.88},{"id":"beetle","name":"beetle","L":2.92,"W":1.54,"H":1.64},{"id":"pickup","name":"pickup truck","L":3.94,"W":2.029,"H":1.89},{"id":"minibus","name":"van (bus)","L":3.48,"W":1.904,"H":1.97},{"id":"taxi","name":"taxi","L":3.42,"W":1.84,"H":1.52},{"id":"convertible","name":"convertible","L":2.85,"W":1.735,"H":1.26},{"id":"delivery","name":"delivery truck","L":4.73,"W":2.591,"H":2.62},{"id":"iceCream","name":"Miss Softier ice cream truck","L":4.68,"W":2.34,"H":2.83},{"id":"police","name":"police car","L":3.62,"W":1.986,"H":1.54},{"id":"fireEngine","name":"fire truck","L":5.7,"W":2.5,"H":3.03},{"id":"ambulance","name":"ambulance","L":4.79,"W":2.438,"H":2.74},{"id":"sports","name":"sports car","L":3.06,"W":1.852,"H":1.29},{"id":"monster","name":"green wagon","L":3.26,"W":1.83,"H":1.54},{"id":"racer","name":"race car","L":3.45,"W":2.0,"H":1.1},{"id":"camper","name":"camper / RV","L":5.35,"W":2.44,"H":2.97},{"id":"schoolBus","name":"school bus","L":6.9,"W":2.438,"H":2.02},{"id":"tractor","name":"tractor","L":2.58,"W":1.37,"H":3.18},{"id":"garbage","name":"garbage truck","L":5.72,"W":2.53,"H":3.64},{"id":"mixer","name":"cement mixer","L":6,"W":3.0,"H":3.86}]
 const skateParts={
  skateBowl:{name:'Skate bowl',kind:'bowl',length:10.9,width:8.36},
  skateQuarter:{name:'Skate quarter pipe',kind:'qp',length:3.18,width:5.8},
  skateQuarterNarrow:{name:'Skate quarter pipe · Narrow',kind:'qp',length:3.18,width:5.6},
  skateKicker:{name:'Skate kicker ramp',kind:'kicker',length:1.95,width:2.65},
  skateStairs:{name:'Skate five stairs',kind:'stairs',length:5.45,width:2.7},
  skateBank:{name:'Skate bank',kind:'bank',length:5.45,width:2.1},
  skateHubba:{name:'Skate hubba ledge',kind:'hubba',length:5.45,width:.44},
  skateLedge:{name:'Skate flat ledge',kind:'ledge',length:5,width:.72},
  skateRail:{name:'Skate handrail',kind:'rail',length:2.61,width:.072}
 }
 const objects=[
  ['plane','London plane',276,345,.34],['blossom','Cherry blossom',236,286,.28],['pear','Callery pear',170,280,.25],['ginkgo','Golden ginkgo',214,320,.29],['spruce','Evergreen',142,248,.25],
  ['sycamore','Summer sycamore',190,318,.24],['winter','Winter sycamore',180,300,.24],['treehouse','Treehouse',360,470,.62],
  ['globe','Globe lamp',40,212,.11],['lantern','Six-sided lantern',45,216,.11],['trolley','Home garbage cart',42,57,.24],['blueCart','Home recycling cart',42,57,.24],['can','Landfill bin',44,64,.25],
  ['pay','Parking kiosk',40,110,.23],['steam','Steam vent',37,134,.2],['crownBox','Crown paper box',45,48,.2],['postbox','Arched post box',37,69,.23],
  ['stop','Stop sign',50,161,.08],['yield','Yield sign',57,168,.08],['cycle','Bike lane sign',50,157,.08],['oneway','Do not enter',48,160,.08],['noPark','No parking',39,163,.08],
  ['lamp','Shepherd lamp',82,214,.11],['bench','Slatted bench',118,54,.38],['hydrant','Fire hydrant',40,56,.2],['mail','Mail collection',58,82,.32],['news','News box',52,75,.27],['litter','Mesh litter bin',48,62,.23],['recycle','Recycling bin',44,64,.25],['pot','Terracotta pot',62,60,.22],['tub','Flower barrel',82,78,.32],['planter','Planter box',116,65,.38],['guard','Tree guard',154,41,.18],['fence','Iron fence',144,70,.14],
  ['board','Chalk menu',67,79,.23],['crate','Orange crate',70,47,.24],['fruit','Fruit stand',137,127,.45],['table','Cafe table',105,80,.36],['chair','Folding chair',49,66,.18],['parasol','Patio umbrella',152,156,.2],['bike','City bicycle',125,82,.28],['rack','Bike hoop',57,58,.15],['post','Street sign',111,176,.13],['cone','Traffic cone',44,49,.16],['trafficBarrel','Traffic barrel',53,77,.35],['signal','Walk signal',70,172,.15],['subway','Subway entrance',199,151,.62],['roof','Water tower',120,168,.44],['puddle','Rain puddle',100,24,0],['cover','Manhole',71,21,0],['chalk','Hopscotch',81,48,0],['ball','Basketball',33,33,.13],['pigeon','Pigeon',47,36,0],['cat','Window cat',58,42,0],['shrub','Low hedge',135,66,.29],['box','Book exchange',67,114,.24],['cart','Hot dog cart',167,158,.6],['pretzelCart','Pretzel cart',167,158,.6],['iceCreamCart','Ice cream cart',167,158,.6],['tubing','Playground hoop',106,186,.17],
  ['meter','Parking meter',38,114,.17],['bollard','Bollard',28,74,.23],['phone','Charging station',56,153,.35],
  ['bus','Bus stop',50,202,.16],['traffic','Mast arm traffic light',328,378,.22],['pump','Bike pump',47,84,.19],
  ...fleet.map(({id,name,L,H})=>[id,name[0].toUpperCase()+name.slice(1),Math.ceil(L*50+10),Math.ceil(H*50+24),L/2.8]),
  ['plazaArch','Grand Army Plaza arch',360,489,.8],['greenWood','Green-Wood gates',278,343,.8],
  ['fountain','Drinking fountain',66,72,.23],['glassTower','Stained glass water tower',160,211,.75],['stoopSale','Stoop sale',115,99,.4],
  ['soccerGoal','Soccer goal',238,92,.12],
  ['streetPair','6 Av & President Street',132,180,.1],['chainFence','Chain-link fence segment',224,120,.14],
  ['chainGap','Chain-link fence · Crawl hole',224,120,.14],
  ['playTower','Twin towers and slide',297,247,.75],['swings','Double swings',290,157,.65],['climber','Climbing bars',152,128,.5],
  ['worksite','IDEA Furniture · Under construction',610,830,.48],['dolly','Hand truck',50,99,.36],['bag','Trash bag',60,63,.4],['barrier','Sidewalk barricade',106,85,.5],
  ['woodFence','Wood privacy fence · Two-sided',170,128,.14],['weekly','Free paper rack',52,97,.34],
  ['chessTable','Street chess',160,100,.6],['dominoTable','Street checkers',160,100,.6],
  ...Object.entries(skateParts).map(([id,p])=>[id,p.name,164,98,p.kind==='rail'?.04:0]),
  ['lotCourt','Basketball court',160,90,.18],
  ['stoneFence','Limestone balustrade',88,44,.14]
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
 // Map-specific fronts share the building renderer without adding duplicate palette entries.
 // Each shop shares its sign color with the projecting awning and cornice.
 const shopFronts={
  earlyCup:['EARLY CUP COFFEE','sand','pine',158],
  bagBakery:['CRUMB BAKERY','mint','pink',360],
  cycleFix:['Pumped Up Bicycle','stone','denim',399],
  tireShop:['TIRE SHOP','denim','yellow',370],
  toolsShop:['HARDWARE','sand','pine',391],
  socksShop:['SOCK HOLE','mint','yellow',375],
  midCup:['CAFE CRANKY','red','umber',388],
  vintageShop:['VINTAGE','mint','pink',365],
  antiqueShop:['ANTIQUES','brown','pine',408],
  iceShop:['ICE CREAM','denim','pink',374],
  skateShop:['GNARLY SKATES','red','yellow',369],
  burgerShop:['BURGER JOINT','sand','red',394],
  petShop:['PET SHOP','mint','denim',380],
  puppetStage:['PUPPETS WORKING','red','umber',400],
  artShop:['ART SUPPLIES','denim','sand',378],
  comicShop:['COMICS','brown','yellow',356],
  toysShop:['TOY SHOP','mint','red',375],
  instrumentShop:['MUSIC SHOP','red','pine',396],
  lateCup:['FILL IN THE BLANK STREET COFFEE','red','umber',382]
 }
 for(const [id,[name,wall,,h]] of Object.entries(shopFronts)){
  defs[id]={id,name,layer:'Buildings',w:256,h,wall}
 }
 defs.electronics={...defs.barber,id:'electronics',name:'Electronics'}
 defs.sole={...defs.books,id:'sole',name:'Foot Rocker'}
 // The full-size dumpster is built by the game, outside the street model atlas.
 defs.dumpster={id:'dumpster',name:'Dumpster',layer:'Props',w:120,h:82,r:1}
 // These are the actual mission rides. Only one parking spot per ride.
 const rides={bike:'rideBike',scooter:'rideScooter',skate:'rideSkate'}
 for(const [kind,name,w,h,slot] of [['bike','Bicycle',125,82,144000],['scooter','Scooter',100,90,144001],['skate','Skateboard',100,30,144002]]){
  const id=rides[kind]
  defs[id]={id,name:name+' · Rideable',layer:'Props',w,h,r:0,rideSlot:slot}
 }
 // Resolve the same parts for drawings, textures and physical geometry.
 // Match the glass in the drawing, hinge, collision and interaction.
 // Antiques pulls back from both curbs. The lot ID and rear corner stay put.
 const shopDoors={
  skateShop:{x:22,r:86,top:52,width:1,depth:1},
  socksShop:{x:22,r:86,top:57,width:1,depth:1},
  antiqueShop:{x:24,r:94,top:48,width:.85,depth:.855}
 }
 // Stock assemblies are shared master recipes. Only edits need a saved copy.
 const fixturePresets=Object.create(null)
 for(const id of ['can','recycle','litter','trolley','blueCart']){
  const cart=id==='trolley'||id==='blueCart',blue=id==='recycle'||id==='blueCart'
  fixturePresets[id]={kind:'bins',body:cart?'cart':id==='litter'?'wire':'steel',
   lid:blue?'blue':id==='litter'?'pine':'dark',liner:'open',label:blue?'recycle':cart?'number':id==='litter'?'clean':'landfill'}
 }
 fixturePresets.bench={kind:'benches',frame:'iron',seat:'wood',back:'wood',arms:'both',plaque:'gold'}
 // Live signals use dedicated supports. Their lamps keep independent
 // materials for the intersection controller and never join static batches.
 fixturePresets.signal={kind:'signals',head:'walk',pole:'crossing'}
 fixturePresets.traffic={kind:'signals',head:'traffic',pole:'mast',shortPole:'curb'}
 function signPreset(id,pole,first,second={face:'off',angle:0,y:77,text:'7 AV'}){
  fixturePresets[id]={kind:'signs',pole,profile:id,faces:[first,second,{face:'off',angle:180,y:135,text:'PARK SLOPE'}]}
 }
 for(const face of ['stop','yield','oneway','noPark','cycle','bus']){
  signPreset(face,face==='bus'?'transit':'standard',{face,angle:0,y:face==='bus'?176:135,text:''})
 }
 signPreset('post','street',{face:'street',angle:0,y:154,text:'UNION ST'},{face:'street',angle:0,y:126,text:'7 AV'})
 signPreset('streetPair','street',{face:'street',angle:90,y:163,text:'6 AV'},{face:'street',angle:0,y:133,text:'PRESIDENT ST'})
 for(const head of ['lamp','parkLight','globe','lantern']){
  const bell=head==='lamp',park=head==='parkLight'
  fixturePresets[head]={kind:'lights',profile:head,head,base:bell?'stepped':park?'park':'turned',
   pole:bell?'iron':park?'park':'green',height:bell?179:park?175:164,arm:bell?'curve':park?'straight':'off',banner:'off',angle:0}
 }
 for(const [id,panel] of Object.entries({fence:'iron',woodFence:'wood',chainFence:'wire',chainGap:'torn',stoneFence:'stone'})){
  fixturePresets[id]={kind:'fences',profile:id,panel,post:panel==='torn'?'wire':panel,
   cap:panel==='iron'||panel==='stone'?'ball':panel==='wood'?'off':'flat',gate:'off',ends:'both'}
 }
 // One layout drives both the painted facade and the recessed 3D front.
 // Bespoke entrances keep their own geometry and their original artwork.
 const storefrontPresets=Object.create(null)
 for(const [id,def] of Object.entries(defs)){
  if(def.layer!=='Buildings'||['bay','stoop','tile','flats','movies','library','canalCondo'].includes(id))continue
  const left=['records','deli','studio'].includes(id)
  storefrontPresets[id]={kind:'shops',profile:id,display:id,doorX:id==='books'?99:left?15:183,windowX:left?84:18,
   title:shopFronts[id]?.[0]||({electronics:'ELECTRONICS',pizza:'PIZZA',barber:'BARBER',books:'BALCONY BOOKS',gallery:'GALLERY',bodega:'BODEGA',firehouse:'ENGINE  3',bagel:'SUNUP BAGELS',deli:'DELI',movies:'PROSPECT',library:'LIBRARY',studio:'PRINT SHOP',flowers:'TWO STEMS',records:'SIDE B',laundry:'SPIN CYCLE'})[id],
   door:id==='deli'?'red':'pine',shopTrim:shopFronts[id]?.[2],pane:'original',shelves:'original',
   awning:id==='books'?'solid':!shopDoors[id]&&id!=='cycleFix'&&id!=='instrumentShop'&&id!=='puppetStage'&&id!=='lateCup'&&id!=='midCup'&&id!=='earlyCup'&&id!=='firehouse'&&id!=='unionMarket'&&id!=='soda209'&&id!=='sole'?'striped':'off'}
 }
 // The same dimensions drive the facade, recessed openings, stoop and editor.
 const entries={left:{doorX:28,windows:[113,181]},right:{doorX:163,windows:[26,94]}}
 const architecturePresets=Object.create(null)
 for(const [id,def] of Object.entries(defs)){
  if(def.layer!=='Buildings')continue
  const home=['stoop','bay','tile','flats'].includes(id)
  architecturePresets[id]={kind:'architecture',home,
   entry:home?(['bay','tile'].includes(id)?'right':'left'):null,
   frame:'auto',lintel:['stoop','library'].includes(id)?'arch':'flat',
   roof:id==='stoop'?'tank':'plain',masonry:'brick',cornice:'original',
   door:storefrontPresets[id]?.door||(id==='bay'||id==='movies'?'red':id==='tile'?'yellow':id==='library'?'brown':'pine'),
   rail:'iron',treads:'sand',hardware:'knob',sash:'original'}
 }
 function building(id,choices={},style='brick'){
  const preset=architecturePresets[id],home=preset.home
  const front=storefrontPresets[id]
  const shop=!home&&!['movies','library','canalCondo'].includes(id)
  const pick=(key,values,fallback)=>values.includes(choices?.[key])?choices[key]:fallback
  const entry=home?pick('entry',['left','right'],preset.entry):null
  const rows=home?3:2,ground=defs[id].h-(home?159:166)
  const top=id==='studio'?54:30
  // These upper windows also define the masonry anchors for every landing.
  const bays=id==='studio'?{start:27,gap:108,width:94,count:2}:
   id==='flats'||id==='deli'?{start:22,gap:57,width:40,count:4}:{start:28,gap:75,width:50,count:3}
  const escape=(home||shop)&&id!=='earlyCup'&&id!=='bay'?pick('escape',['off','left','right','center'],id==='flats'?'center':['deli','records'].includes(id)?'left':'off'):'off'
  // The tower feet must meet the roof deck behind the parapet.
  const roofY=Math.max(Math.ceil(defs[id].h*.09)+2,({studio:56,library:75,movies:52})[id]||0)
  return {...(id==='canalCondo'?{
   bay:pick('bay',['folded','bow'],'folded'),
   band:pick('band',['stone','pine'],'stone'),
   penthouse:pick('penthouse',['denim','pine','brown'],'denim'),
   canopy:pick('canopy',['pine','red','off'],'pine')
  }:{}),roofY,home,shop,entry,rows,bays,escape,escapePlan:choices?.escapePlan?.levels?.length?choices.escapePlan:null,railX:({left:30,center:68,right:102})[escape],pitch:(ground-top)/rows,top,
   doorway:entries[entry],masonry:pick('masonry',['brick','light','plain'],preset.masonry),
   cornice:pick('cornice',['original','plain','stepped'],preset.cornice),
   rail:pick('rail',['iron','pine','brass'],preset.rail),treads:pick('treads',['sand','stone','clay'],preset.treads),
   hardware:pick('hardware',['knob','plate','buzzer'],preset.hardware),sash:pick('sash',['original','split','shutters'],preset.sash),
   front,shopTrim:pick('shopTrim',['pine','denim','red','yellow','sand','clay','brown'],front?.shopTrim),
   shopName:typeof choices?.shopName==='string'?choices.shopName.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,16).trim():'',
   shelves:pick('shelves',['books','fruit','pots','empty'],front?.shelves||'original'),pane:pick('pane',['split','three'],front?.pane||'original'),
   wall:pick('wall',[defs[id].wall,'brown','red','denim','mint','sand','green'],defs[id].wall),
   door:pick('door',['pine','red','yellow','denim','brown'],preset.door),
   arch:id!=='studio'&&pick('lintel',['arch','flat'],preset.lintel)==='arch',
   frame:pick('frame',['brick','stone','sage','none'],style),
   awning:front&&front.awning!=='off'?pick('awning',['striped','solid','off'],front.awning):'off',
   tank:pick('roof',['tank','plain'],preset.roof)==='tank'}
 }
 function canalNumber(t){
  const {rect,line,pine,paper,ink,label}=pen(t)
  return rect(0,0,48,11,ink,0,0)+rect(.6,.6,46.8,9.8,pine,0,0)
   +label('48',24,1.9,7.1,paper,1.65)
   +line('M3 6q3 -3 6 0t6 0M33 6q3 -3 6 0t6 0',1.2,'#ecc27a')
 }
 // Shared foliage for the lobby pots, terrace troughs and roof garden.
 function canalPlant(t,tree=false){
  const {p,line,leaves,flower,green,pine,lime,paper,yellow,brown}=pen(t)
  if(!tree)return leaves(20,51,.64,pine)+leaves(40,51,.68,green)+leaves(29,52,.82,lime)
    +flower(14,34,.61,paper)+flower(41,24,.63,yellow)+flower(31,39,.51,paper)
  return p('M28 59L29 42L18 29L21 27L30 37L31 18H35L34 36L44 26L46 29L34 43L35 59Z',brown,2)
    +p('M12 32Q2 29 7 19Q5 11 17 11Q21 0 32 4Q43 0 48 12Q59 13 56 23Q61 34 48 35Q39 43 31 37Q16 42 12 32Z',green,2)
    +p('M9 24Q9 14 19 14Q23 4 33 7Q44 4 46 16Q40 13 34 19Q27 15 23 22Q14 20 9 24',lime,0)
    +line('M18 29q3 0 4 3m14 -7q5 -4 9 0m-18 -12l3 -1',1.65,pine)+leaves(20,57,.32)+leaves(42,57,.39)
 }
 // Each 48-unit window module folds at the mullions on the 3D shell.
 function canalFace(t,choices,cols,upper=false,entry=true){
  const {rect,line,box,p,ink,glass,blue,denim,stone,paper,yellow,green,pine,clay,label,shine}=pen(t)
  const kit=building('canalCondo',choices),wall=colors(t)[kit.wall],door=colors(t)[kit.door]
  const w=48*cols,h=upper?100:430,rows=upper?2:8,top=upper?8:0
  const panel=upper?colors(t)[kit.penthouse]:wall,frame='#3c4846'
  // Stamp the same frame and floor trim. Only the occupied window details vary.
  const bow=kit.bay==='bow'
  const surround=rect(0,0,48,46,panel,0,0)+wrap(rect(bow?35:29,0,bow?13:19,46,ink,0,0),.12)+box(8,3,32,39,frame,1.4)
  const bars=line('M9 29H39M29 4V41'+(bow?'M18 4V41':''),1.7,frame)+line('M5 2V42M43 2V42',.85,denim)
  const band=rect(0,42,48,4,upper?frame:colors(t)[kit.band],0,0)+line('M0 42H48M0 46H48',1.1)+line('M1 43H47',.8,paper)
  const plant=g(p('M0 0Q-5 -1 -4 -7Q0 -7 1 -3Q4 -9 6 -7Q7 -2 2 0',green,1)+p('M-3 0H5L4 5H-2Z',clay,1),18,34)
  function bay(seed){
   const lit=seed%9===2||seed%13===0
   const pane=lit?'#f7ce87':[blue,glass,'#92afad','#b3c6c1'][seed%4]
   let s=surround+rect(10,5,18,35,pane,0,0)+rect(30,5,8,35,lit?yellow:denim,0,0)
   if(seed%3===1)s+=rect(10,5,18,6+seed%9,lit?paper:stone,.85,0)
   if(seed%3!==1)s+=shine(13,9,.68,lit?paper:glass)
   if(seed%5===2)s+=plant
   return s+bars+band
  }
  let art=rect(0,0,w,h,panel,0,0)
  art+=times(rows,j=>g(times(cols,i=>g(bay(17*i+13*j+3*i*j+(entry?1:4)+(upper?5:0)),i*48,0)),0,top+j*46))
  if(upper)return art+rect(0,0,w,8,frame,1,0)+line('M0 2H'+w,1.5,stone)
  function groundBay(lobby){
   if(lobby){
    const brass='#ecc27a'
    let a=rect(0,0,48,62,frame,0,0)+rect(0,0,48,11,pine,1,0)
    if(kit.canopy==='off')a+=canalNumber(t)
    a+=rect(3,14,42,48,door,1.3,0)+rect(5,15,38,7,ink,1,0)+label('CANAL',24,16.2,4.5,brass)
    for(const x of [5,25]){
     const grip=x===5?20:28
     a+=g(rect(0,0,18,35,blue,1.2,0)+p('M1 1H17V9L1 17Z',glass,0)
      +p('M1 34V28L17 19V34Z',denim,0)+shine(3,6,.65,paper),x,23)
     a+=line('M'+grip+' 37v9',3.2,ink)+line('M'+grip+' 37v9',1.6,brass)
    }
    return a+line('M24 23V61',1.2)+line('M4 60H44',1,brass)
   }
   let a=rect(0,0,48,62,wall,0,0)+box(3,7,42,55,frame,1.6)
   for(const x of [5,25]){
    a+=rect(x,10,18,49,denim,0,0)+rect(x+1,18,16,36,blue,1,0)
    a+=shine(x+4,22,.75)+wrap(p('M'+(x+1)+' 54v-9l16 -5v14Z',pine,0),.34)
   }
   a+=line('M5 10H43M5 13H43',1,stone)
   return a
  }
  const storefront=groundBay(false)
  art+=g(times(cols,i=>g(entry&&i===Math.floor(cols/2)?groundBay(true):storefront,i*48,0)),0,368)
  if(entry&&kit.canopy!=='off')art+=rect(w/2-28,378,56,4,colors(t)[kit.canopy],1,0)+line('M'+(w/2-27)+' 381h54',.85,paper)
  return art+line('M0 0H'+w+'V430H0Z',2)
 }
 // Window art is shared by the distant façade, close-up glass and editor preview.
 function windowDisplay(id,c){
  const {box,rect,p,e,line,label,star,ink,paper,red,pine,mint,denim,yellow,clay,blue,pink,brown,umber,sand,green}=c
  const trio=f=>times(3,i=>g(f([red,yellow,pine][i],i),29+47*i,56,1,(i-1)*4))
  const shelf=box(3,81,148,7,brown,2)
  const wheel=x=>g(times(4,i=>g(line('M0 -22V22',1.1,denim),0,0,1,i*45)),x,62)+e(x,62,23,23,'none',5)+e(x,62,3,3,ink)
  switch(id){
   case 'bagBakery':return times(2,j=>times(3,i=>g(rect(-20,-10,40,20,j?clay:yellow,2,10)+line('M-11 0l4 -7M-2 1l4 -7M7 2l5 -8',2.5,paper),29+i*47,38+j*31,1,-7))+box(3,50+31*j,148,5,brown,2))
   case 'cycleFix':return wheel(32)+wheel(119)+line('M32 62L59 34L77 62H32M77 62L101 31L59 34M119 62L96 20H108M77 62L55 25',4,red)+line('M44 24H62M96 20h14v6',4)+e(77,62,6,6,yellow,2)
   case 'tireShop':return times(3,i=>g(e(0,0,24,25,ink)+e(0,0,15,16,i===1?yellow:blue,2)+e(0,0,5,5,ink)+times(8,j=>g(line('M-3 -21l6 3',1.6,blue),0,0,1,j*45)),29+48*i,i===1?44:60))
   case 'toolsShop':return shelf+trio((color,i)=>box(-5,-12,10,37,color,2)+(i===1?p('M-5 -10Q-23 -24 -8 -35L-6 -22H6L9 -35Q23 -23 5 -10Z',blue,2):box(-16,-26,32,14,denim,2)))
   case 'vintageShop':return line('M6 21H147',3)+trio(color=>line('M-3 -32Q0 -42 4 -34L0 -26',2)+p('M-6 -24L-21 -16L-16 -5L-10 -9L-14 21H14L10 -9L16 -5L21 -16L6 -24Q0 -11 -6 -24Z',color,2.2)+line('M-10 14H10',3,paper))
   case 'iceShop':return trio((color,i)=>p('M-15 -6H15L0 30Z',yellow,2)+line('M-8 1L4 13M8 1L-4 13',1.8,brown)+e(0,-12,19,18,[pink,paper,mint][i],2.6)+e(3,-31,4,4,red,1.5))
   case 'burgerShop':return g(p('M-43 -7C-40 -46 39 -44 43 -7Z',yellow)+line('M-17 -22l4 2M-3 -27l4 -1M13 -22l4 -2',3,paper)+rect(-44,-6,88,10,green,2,5)+rect(-44,4,88,14,umber,2,6)+p('M-35 3H32L12 14Z',yellow,2)+rect(-42,18,84,13,clay,2,6),77,53)
   case 'petShop':return times(2,i=>g(p('M-27 0L-25 -30L-9 -18Q0 -21 10 -18L26 -30L27 2Q24 27 0 26Q-26 25 -27 0Z',i?paper:yellow)+e(-10,0,2.7,3)+e(10,0,2.7,3)+e(0,7,4,3)+line('M-7 12Q0 19 7 12',2),41+72*i,56,1,i?8:-7))
   case 'artShop':return shelf+trio(color=>times(3,j=>g(line('M0 2V-26',4,brown)+p('M-4 -25L0 -40L5 -25Z',color,2),0,2,1,j*22-22))+box(-14,-3,28,26,paper,2)+box(-15,-4,30,10,color,2))
   case 'comicShop':return shelf+trio((color,i)=>box(-19,-28,38,52,color,2)+label(['POW','ZAP','BAM'][i],0,-21,8,ink,1.9)+star(0,4,1.25,paper))
   case 'toysShop':return shelf+trio((color,i)=>box(-19,-12,38,37,color,2)+label('ABC'[i],0,-4,18)+e(0,-22,11,10,[yellow,blue,pink][i],2))
  }
  return ''
 }
 // 100-unit sign lettering shared by the courtyard wall and Music Shop.
 const caps={
   B:[85,'M2 2L42 1C81 0 90 30 68 47C98 63 84 99 46 99H2ZM30 23V39H43C56 39 56 23 43 23ZM30 59V77H45C59 77 59 59 45 59Z'],
   A:[92,'M0 99L29 2H64L92 99H62L58 81H33L29 99ZM37 60H54L46 26Z'],
   G:[91,'M86 15L69 35C48 14 29 28 29 51Q30 79 62 73V62H45V43H89V87C68 111 0 110 1 50Q2 4 43 0Q70 -3 86 15Z'],
   L:[70,'M2 1H31V73L68 72L69 99H2Z'],
   T:[81,'M1 2H80L79 28H55V99L26 98V27H2Z'],
   Y:[87,'M1 2H32L44 36L56 1H86L58 64V98H29V62Z'],
   C:[82,'M80 17L64 34Q57 26 46 26C21 26 20 75 47 75Q59 75 66 66L82 84Q69 101 45 101C-15 101 -14 0 45 0Q70 -1 80 17Z'],
   D:[86,'M3 2L39 1Q85 0 85 49Q85 99 38 99H2ZM31 26V74H39C63 74 64 25 39 26Z'],
   E:[70,'M3 2L68 1V25H31V39L62 38V60H31V75L69 74L70 99H2Z'],
   H:[85,'M2 1L31 2V38H54L53 1H83L84 99H54V63H31V99L2 98Z'],
   I:[35,'M3 2L32 1L33 99H2Z'],
   K:[87,'M2 2H31V39L53 1H85L55 48L87 98L52 99L31 62V99H2Z'],
   M:[103,'M2 99L4 2H37L52 43L67 1H99L102 99H74L73 50L57 89H45L29 50V99Z'],
   N:[87,'M3 1H30L58 48L57 2H84L85 99H58L29 52L30 99H2Z'],
   O:[91,'M46 0C106 -1 105 100 46 101C-15 101 -14 1 46 0ZM45 25C24 25 25 76 46 76C67 76 67 25 45 25Z'],
   R:[82,'M2 1H42C85 0 92 45 66 61L83 99H51L38 69H31V99H2ZM31 24V47H41C55 47 55 24 41 24Z'],
   S:[78,'M76 14L61 33C51 23 30 20 30 29C30 39 77 35 77 68C77 104 28 111 1 86L16 66C27 78 49 81 49 71C49 60 2 65 2 31C2 0 46 -11 76 14Z'],
   P:[81,'M2 1H42C93 0 94 72 43 72H31V99H2ZM31 25V48H41C56 48 56 25 41 25Z'],
   U:[87,'M2 2L30 1V60C30 81 56 81 56 60V1H85L86 61C86 115 1 114 1 61Z']
 }
 function blockLetters(text){
   let width=-9
   const letters=[]
   for(const ch of text.toUpperCase()){
     if(ch===' '){width+=39;continue}
     const [w,d]=caps[ch],i=letters.length%8
     letters.push({d,x:width+9,y:[0,-2,1,0,2,-1,1,-2][i],angle:[-1.4,.7,-.5,1.3,-1,.5,-1,1.4][i]})
     width+=w+9
   }
   return {width,letters}
 }
 // Keep the glass, door and steps in the same drawing space as the street model.
 // The flea market wraps from the front right case onto the left-hand
 // side street. These dimensions drive the furniture AND its collision.
 const antiqueDisplays=[
  {x:162,z:32,w:86,d:48,kind:'desk'},
  {x:224,z:29,w:38,d:39,kind:'chair'},
  {x:-16,z:-45,w:42,d:78,kind:'cases'},
  {x:-15,z:-116,w:40,d:42,kind:'chair'},
  {x:-15,z:-163,w:40,d:42,kind:'chair'},
  {x:-15,z:-234,w:42,d:85,kind:'desk'},
  ...[[-28,54],[245,54],[-28,-346]].map(([x,z])=>({x,z,w:8,d:8,kind:'column'}))
 ]
 function antiques(c,side=false){
  const {rect,line,p,e,label,box,ink,paper,star}=c
  const gold='#efc375',wine='#892f37',wood='#9b5938',dark='#342f2b',metal='#2a3435',cream='#fff2bb',teal='#5da4a2'
  function lamp(x,y,k){
   return g(rect(-2,-24,4,23,gold,1.2)+e(0,0,11,2.5,gold,1.6)
    +p('M-6 -40Q0 -43 6 -40L16 -21Q12 -18 8 -21Q4 -18 0 -21Q-4 -17 -8 -21Q-12 -18 -16 -21Z',cream,1.5)
    +line('M-3 -39L-8 -22M3 -39L8 -22',1.2,gold)+e(0,-42,2,2,gold),x,y,k)
  }
  function radio(x,y){
   return g(rect(-20,-23,40,23,wood,2,4)+rect(-16,-20,32,6,cream,1)
    +times(6,i=>rect(-15+2.8*i,-11,1.6,8,dark,0))+times(2,i=>e(6+7*i,-7,3,3,gold,1.3))
    +line('M-13 -17H11M4 -19V-15',.95),x,y)
  }
  function jug(x,y,k,color){
   return g(p('M-5 -25H5Q0 -18 8 -15C16 -12 10 -1 6 0H-6C-13 -4 -13 -14 -6 -16Q-1 -18 -5 -25Z',color,1.7)
    +e(0,-25,6,1.5,color,1.4)+line('M-8 -10Q0 -6 8 -10',2,cream),x,y,k)
  }
  function painting(x,y,s){
   return g(rect(0,0,38,30,gold,2)+rect(3,3,32,24,'#8bb8b3',1.3)+e(23,10,4,4,cream)
    +p('M4 22L13 9L23 21L29 16L34 20V26H4Z','#4d7865',.9)
    +p('M10 14L13 9L17 14L14 13L12 15Z',cream,0),x,y,s)
  }
  function portrait(x,y){
   return g(rect(0,0,35,39,gold,1.8)+rect(3,3,29,33,'#944746',1.3)
    +p('M8 33Q10 24 18 24Q27 24 28 33Z',metal,1)
    +p('M9 19L8 9L15 13Q19 11 22 13L28 9L27 21Q26 28 18 28Q9 28 9 19Z','#e8b76a',1.5)
    +e(14,18,1.2,2)+e(22,18,1.2,2)+e(18,22,1.6,1)
    +line('M12 21L6 20M12 23L6 24M24 21L30 20M24 23L30 24',.9),x,y)
  }
  function clock(x,y){
   return g(rect(-14,-3,28,39,wood,2,4)+line('M0 9V25',2,gold)+e(0,26,6,6,gold,1.5)
    +e(0,0,18,18,gold,2)+e(0,0,15,15,cream,1.5)+line('M-9 -5L0 0L6 -10',2.4)+e(0,0,1.8,1.8),x,y)
  }
  function windowBay(x,y,w,h,pattern){
   let a=rect(0,0,w,h,'#3f4841',1)
   if(pattern===0)a+=painting(15,9,.96)+clock(96,24)+lamp(31,82,1.16)
     +radio(70,81)+jug(108,81,1.2,teal)+rect(0,83,w,6,wood,1.3)
   if(pattern===1)a+=clock(30,37)+portrait(66,9)+radio(78,83)+jug(116,83,1.1,'#df9272')
   if(pattern===2)a+=lamp(30,81,1.55)+star(72,22,.95,gold)+star(90,14,.5,cream)+jug(72,82,1.5,teal)+jug(102,82,.8,cream)
   return g(a+wrap(p('M3 56L40 1H54L3 78ZM67 88L116 9V29L79 88Z',cream,0),.105)
    +line('M8 18l7 -10M9 24l4 -5',1.4,'#b4d3c2'),x,y)
  }
  const w=side?354:242
  let a=rect(0,0,w,166,'#593d31',1)+rect(3,40,w-6,124,metal,1)
  if(side){
   a+=windowBay(79,46,130,92,1)+windowBay(215,46,130,92,2)
    +rect(8,44,63,115,wood,2)+times(6,i=>line('M'+(14+10*i)+' 46V158',1.3,'#603e32'))
    +painting(19,61,1.05)
  }else{
   a+=windowBay(95,46,136,92,0)
    +rect(17,48,70,116,metal,2)+rect(22,52,60,86,'#63807a',1)
    +rect(25,55,54,80,'#344440',1)+rect(25,142,54,16,'#494442',1.4)
    +line('M25 83H79M21 118H83',3,metal)+line('M30 75l10-14m-4 13l5-7M53 132l17-25',1.4,'#90bab4')
    +line('M34 96L51 79L66 94',1.3,gold)+g(box(-16,-7,32,14,wine,1.2)+label('OPEN',0,-3.3,6.5,cream,2.2),50,96,1,-4)
    +rect(76,105,4,18,gold,1.5,2)
  }
  const center=side?211:121
  a+=rect(center-117,1,234,39,wine,2.5,1)+rect(center-114,4,228,33,'none',1.3,2,gold)
    +label('ANTIQUES',center,8,17.5,cream,2.35)+label('& COLLECTIBLES',center,27.4,6.55,gold,1.7)
    +star(center-91,20,.69,gold)+star(center+91,20,.69,gold)
  for(const x of (side?[81,145,216,280]:[96,163]))a+=rect(x,143,62,15,'#3f4641',1.5)
  return a
 }
 function sockHoleFront(c,depthPass){
  const {ink,paper,rect,p,line,e,label,box,star}=c,black='#2d353a',cream='#fff7e6',blue='#448e96',pink='#d35d88',green='#93a250',yellow='#f7bb4d'
  const swatch=[blue,'#805278',green,pink,blue,pink,green,'#805278',blue]
  const sock=(base,trim,i)=>{
   let art=p('M-8 -19H8V8Q8 12 3 14L-11 18Q-19 18 -19 10Q-19 6 -8 4Z',base,1.8)
    +rect(-9,-21,18,6,trim,1.6)+p('M-18 10Q-17 7 -14 7L-10 17Q-18 18 -18 10ZM7 4Q0 5 1 14Q8 13 7 4Z',trim,1)
   if(i===0)art+=times(3,j=>line('M-7 '+(-11+5*j)+'h14',2.6,trim))
   if(i===1)art+=e(0,-5,5.7,5.7,yellow,1.3)+line('M-2 -7v1M2 -7v1M-3 -4q3 4 6 0',1.4)
   if(i===2)art+=times(3,j=>g(star(0,0,.29,trim),j===1?3:-3,j*6-11))
   return art
  }
  let a=rect(6,38,230,127,black,2)+rect(15,50,64,114,black,1.6)+rect(20,61,54,97,'#674a3d',1.7)
   +rect(20,59,54,33,'#9d7457',0)+rect(20,140,54,18,'#415951',1.4)
   +wrap(p('M21 114L59 59H70L21 130ZM47 157L73 118V137L59 157Z',cream,0),.21)
   +line('M19 112H73',3.1,black)+rect(66,98,5,21,yellow,1.7,2.5)
   +label('OPEN',45,121,7,cream,2)+line('M32 132H57',1.2,cream)
   +rect(84,56,147,85,'#6f5043',2)+rect(86,59,143,47,'#a97755',0)
   +times(4,i=>rect(86+36*i,145,33,14,'#405058',1.4))
   +line('M86 73H229',3,black)
  for(let i=0;i<3;i++){
   const x=112+i*46
   a+=g(line('M0 0C-7 -8 5 -10 2 -3Q0 1 1 5',1.8)+p('M1 4L-12 11H13Z','none',1.8,cream),x,76)
   a+=g(sock([pink,blue,green][i],[cream,pink,yellow][i],i),x,107,.95,[8,-7,12][i])
  }
  a+=line('M87 130H228',2.4,yellow)+label('SOCKS + LACES',158,132,6.3,cream,2.2)
   +wrap(p('M87 93L111 57H122L87 115ZM171 129L220 57H230L183 129Z',cream,0),.17)
   +rect(1,0,240,44,cream,2,1)
  ;[...'SOCK HOLE'].forEach((ch,i)=>{
   if(ch!==' ')a+=label(ch,23+i*24.5,11.5,18.7,swatch[i],1.7)
  })
  a+=line('M16 35H226',1.1,green)
  if(!depthPass)a+=times(23,i=>rect(2+10.35*i,40,10.55,16,i%2?cream:black,0,0))+line('M2 56H240',2,ink)
  return a
 }
 // Chalk alien on a separate A-frame, away from the hinged glass leaf.
 function gnarlyBoard(c){
  const {rect,line,ink,paper,p,e,star,label}=c,teal='#92dbc3',coral='#ff7859'
  return rect(1,1,36,49,'#242734',2,1)+rect(3,3,32,45,'none',.85,1,teal)
   +label('OPEN',19,5,6.6,paper,2)
   +p('M6 45Q6 36 18 35Q29 34 32 45Z',coral,1,paper)
   +p('M10 24C7 33 17 39 20 39C26 36 32 28 28 22Z',teal,1,paper)
   +p('M13 25Q19 25 18 32Q13 31 13 25M21 32Q21 25 27 25Q26 31 21 32',ink,.6)
   +line('M18 34q2 1 4 -1',.9)
   +p('M9 24Q7 13 18 13Q28 12 29 22L9 24Z',coral,1,paper)
   +p('M8 21L29 18L30 23L8 26Z',coral,1,paper)
   +line('M15 14l-1 5m6-6v5m4-3l1 2M9 40l4 4m11 0l4-5',1,paper)
   +star(7,33,.21,paper)+star(31,15,.22,paper)
 }
 function balconyFront(c,kit,depthPass){
  const {box,rect,line,label,p,e,pot,mint,pine,ink,paper,sand,brown,yellow,red,pink,denim,blue}=c
  const trim=c[kit.shopTrim]||pine,title=kit.shopName||kit.front.title
  const size=Math.min(15,205/title.length)
  let a=rect(7,0,242,166,trim,2)+box(6,1,244,37,mint,2)
  a+=label(title,128,19-size/2,size,ink,1.65)+line('M12 5h63m6 0h16m71 28h66',1,paper)
  a+=box(9,38,238,10,trim,2)+line('M13 39h141m4 0h38',1.5,mint)
  // The painted door doubles as the texture on the moving leaf.
  a+=rect(99,54,58,110,c[kit.door],2)+box(105,61,46,77,ink,1.3)
  a+=line('M110 65v67m4 -61l7 -7',1.6,denim)+box(149,107,3,14,yellow,1)
  a+=line('M116 95l11 -10 12 10',1,sand)+box(113,95,30,13,paper,1)+label('OPEN',128,98,6,ink)
  a+=rect(105,144,46,14,'none',1,0,mint)
  for(const x of [17,165]){
   let w=rect(0,0,74,84,ink,1)+rect(3,3,68,78,c.umber,0)
   w+=rect(4,4,66,28,ink,0)+line('M38 1v10',1.5,sand)+p('M27 11Q38 6 49 11L46 17Q38 23 30 17Z',sand,1)
   if(kit.shelves==='original'){
    if(x===17){
     w+=pot(57,82,.62,c.clay)
     w+=g(box(0,0,36,44,brown,1.6)+rect(3,3,30,38,pine,0)+label('STAFF',18,8,5,paper)+label('PICKS',18,16,5,paper)
      +p('M7 27Q12 25 18 29Q24 25 29 27V34Q23 33 18 37Q12 33 7 34Z',paper,1)+line('M18 29v7',1,pine),6,37,1,-4)
    }else{
     for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const n=i+3*j,color=[blue,red,sand,pink,yellow,denim][n]
      w+=g(box(0,0,18,22,color,1.2)+line('M3 4h12m-10 3h8',1.3,ink)+e(9,14,5,5,n%2?paper:pine)
       +line('M3 19l5 -5 3 2 4 -4',1.5,n%2?red:sand),6+22*i,31+26*j,1,[1,-4,2][i])
     }
    }
   }else if(kit.shelves!=='empty'){
    for(const y of [54,80])w+=times(5,i=>kit.shelves==='pots'?pot(10+i*13,y,.23,red):
     kit.shelves==='fruit'?e(10+i*13,y-7,6,6,i%2?yellow:red,1):
     box(5+i*13,y-17-i,10,17+i,[red,blue,pink][i%3],1))
   }
   if(kit.shelves!=='empty')for(const y of x===17&&kit.shelves==='original'?[80]:[54,80])w+=box(1,y,72,3,brown,1)
   w+=line('M6 19L17 7M14 17l5 -5',1.5,blue)
   for(const dx of kit.pane==='split'?[37]:kit.pane==='three'?[25,49]:[])w+=rect(dx-1,0,2,84,trim,1)
   a+=g(w,x,52)+rect(x,143,74,17,'none',1,1,mint)
  }
  if(!depthPass)a+=rect(5,0,246,4,trim,1)+rect(8,39,240,9,mint,1)
  return a
 }
 function pumpedFront(c,kit){
  const {paper,ink,denim,stone,sand,yellow,red,pine,mint,sky,box,rect,e,p,label,line}=c
  // The lower storey carries the sign. Leave a narrow office light to its right.
  let a=rect(7,-97,242,263,paper,2,0)
  function word(text,y){
   const {width,letters}=blockLetters(text)
   const face=color=>'<g fill-rule="evenodd">'+letters.map(l=>g(p(l.d,color,0),l.x,l.y,1,l.angle)).join('')+'</g>'
   return g(face(stone),23,y+3,168/width,0,.385)+g(face(ink),21,y,168/width,0,.38)
  }
  a+=kit.shopName?label(kit.shopName,106,-40,Math.min(20,167/kit.shopName.length),ink,2.4):
   word('PUMPED UP',-77)+word('BICYCLE',-30)
  a+=box(202,-65,32,63,ink,1)+rect(206,-61,24,55,denim,0)+line('M210 -41l11 -13m-6 19l12 -13',2,sky)
  a+=rect(7,24,242,16,sand,2)+line('M11 27h81m9 0h46m35 0h44',2,paper)
  a+=box(14,44,228,119,denim,2)+rect(18,51,154,91,sky,2,0)
  // The window reads from across Seventh as well as at the workstand.
  if(kit.shelves!=='empty'){
   a+=g(windowDisplay(kit.shelves==='original'?'cycleFix':kit.shelves,c),19,76,.71)
   a+=line('M26 72h84',2,ink)+times(4,i=>g(e(0,0,7,7,'none',2.3,ink)+line('M0 -11v4',1.4)+e(0,0,5,5,'none',1.3,[red,pine,yellow,denim][i]),36+i*20,82))
   for(let j=0;j<2;j++){
    const paint=j?red:yellow
    a+=g(line('M0 0h16l4 -37m-6 0h12',4,ink)+line('M0 0h16l4 -37',2,paint)+e(0,1,3,3)+e(18,1,3,3),111+9*j,104+j*15)
   }
  }
  a+=wrap(p('M20 54h20L19 85ZM84 53h9l-28 42H56Z',paper,0),.43)
  a+=box(16,143,158,21,stone,1.6)+rect(18,51,154,16,pine,1,0)+label('BIKES + SCOOTERS',95,54,8.5,paper,1.8)
  a+=box(183,54,58,110,paper,2)+rect(187,58,50,98,c[kit.door],2,0)
  a+=line('M211 59v96M187 129h50',2,paper)
  for(const [x,y,col] of [[190,83,yellow],[197,96,red],[190,111,mint]]){
   a+=box(x,y,11,13,col,1)+line('M'+(x+2)+' '+(y+4)+'h7m-7 3h5',1,paper)
  }
  return a+box(214,85,22,11,red,1)+label('OPEN',225,88,4.8,paper,1.6)+line('M216 108v14',2.5,yellow)
 }
 function gnarlyFront(c,depthPass){
  const {rect,box,line,ink,paper,e,p,label,star}=c
  const frame='#2a3436',pine='#22564f',aqua='#8ed3bb',cream='#fff2cd',orange='#f57047',sun='#ffce4d'
  const colors=[orange,aqua,sun,'#6f99bf','#ea90aa',cream]
  // Transom, metal stile, glazed entry and the hand-painted open sign.
  let a=box(17,36,74,130,frame,2.3)+rect(22,42,64,8,'#789a97',1)
   +rect(22,52,64,112,'#81968d',1.6)+rect(26,56,56,96,'#263d3e',1.5)
   +rect(28,58,52,36,'#516361',0)+box(29,103,49,34,'#435953',0)
   +wrap(p('M28 120L70 57H79L28 134ZM64 151L80 124V141L73 151Z',cream,0),.13)
   +line('M30 77l10-16m-8 22l6-10m29 73l9-13',1.8,'#96b5ae')
   +line('M39 89L54 75L68 85',1.2,cream)+e(54,75,1.5,1.5,cream)
   +g(rect(-16,-7,32,14,orange,1.3,2)+label('OPEN',0,-3.2,6.4,cream,2.3),54,91,1,-7)
   +rect(75,105,4,19,cream,1.7,2)+line('M25 157H83',1.6,cream)
  // A partly raised rolling shutter over a wall of decks and a glass wheel case.
  a+=box(98,38,144,127,frame,2)+rect(103,59,134,102,'#293839',0)
    +p('M103 59L115 70V152L103 161ZM237 59L227 70V152L237 161Z','#42524d',0)
    +rect(115,68,112,81,'#565247',0)
    +rect(117,71,108,2.7,cream,0)
  const onRack=(i)=>{
   const k=colors[i%6]
   return rect(-6.5,-21,13,42,k,1.6,6.5)
    +[p('M0 -15L-5 2H0L-2 15L6 -3H1L4 -15Z',cream,1),
      times(5,j=>rect(-6,-12+j*6,12,3.2,j%2?cream:pine,0,0)),
      e(0,0,5.8,6,cream,1)+e(-2,-1.7,.8,1.4)+e(2,-1.7,.8,1.4)+line('M-3 1q3 4 6 0',1.3),
      p('M-6 7Q4 4 -2 -6Q6 -1 6 -12V1Q1 10 -6 12Z',aqua,1),
      star(0,0,.58,sun)+star(1,-12,.24,cream)+star(-1,12,.26,cream),
      times(4,j=>times(2,q=>rect(-6+6*q,j*6-12,6,6,(q+j)%2?cream:ink,0,0)))][i%6]
    +line('M-2 -12h4M-2 12h4',1.1)
  }
  a+=times(5,i=>g(onRack(i),124+15.4*i,97+(i%2)*1.8,.93,i%2?5:-4))
   +times(8,i=>g(rect(-15,-2.5,30,5,colors[(i+3)%6],1.3,2.5)+line('M-6 -1h11',1,frame),210,79+i*5.2,1,-3))
   +rect(110,123,117,34,'#718c86',1.8)+rect(112,126,113,4,cream,0)
   +times(2,j=>times(9,i=>g(e(0,0,4.5,4.5,colors[(i+j*2)%6],1.2)+e(0,0,1.65,1.65),121+12*i,136+11*j)))
   +line('M112 142H225M169 123V155',1.6,frame)
   +p('M106 119L115 115H217L230 119V124H106Z','#dea762',1.8)
   +box(104,154,131,7,frame,1)
   +wrap(p('M105 104L131 61H151L105 135ZM145 158L202 61H211L154 158Z',paper,0),.13)
   +rect(99,40,142,22,'#a3a8a0',2)
   +times(4,i=>line('M100 '+(44+4.2*i)+'h140',1.2,'#596467'))+box(97,59,146,5,frame,1.6)
  // A maple-edged sign in the same colours as the shop's indoor badge.
  const {letters,width}=blockLetters(shopFronts.skateShop[0])
  const word=k=>'<g fill-rule="evenodd">'+letters.map(({d,x,y,angle})=>g(p(d,k,0),x,y,1,angle)).join('')+'</g>'
  const bolt=p('M-2 -11H6L0 -2H6L-6 12L-3 2H-8Z',sun,1.3)
  a+=rect(8,0,240,38,frame,2,2)+rect(11,2,234,34,pine,1.2,16,cream)
   +g(bolt,27,19)+g(bolt,229,19)
   +'<g transform="skewX(-9)">'+g(word(orange),43,11,180/width,0,.198)+g(word(cream),41,8.5,180/width,0,.198)+'</g>'
  if(!depthPass)a+=g(gnarlyBoard(c),150,114)
  return a
 }
 function musicFront(c,depthPass){
  const {box,rect,p,e,line,label,ink,paper,star}=c
  const peach='#ff997e',rose='#d83d62',cream='#ffedba',navy='#182349',aqua='#76c6ba'
  const wood='#d36b50',wine='#9b3844',frame='#633b32',glass='#243e42',brass='#ffcb58'
  let a=box(17,48,218,93,wood,2.4)+box(20,51,212,87,peach,1.5,frame)
  // Instruments behind glass. The offset waist, pickguard, bridge and six
  // tuning pegs keep the solid body distinct from the acoustic at street scale.
  function guitar(electric){
   const body=electric?'#49b9aa':'#ffb946'
   let s=box(-2.3,-26,4.6,36,'#97503c',1.5)
   s+=p('M-2 -21L-3.5 -30L0 -32L3.5 -30L2 -21Z',wood,1.3)
   for(const side of [-1,1])s+=times(3,j=>e(3.6*side,-29+j*2.7,1.35,1,cream,.7))
   s+=electric?p('M-2 0Q-6 0 -8 -7Q-14 -6 -11 4C-9 12 -20 12 -15 23Q-9 32 6 28C20 24 12 12 10 8Q9 5 14 -2Q15 -7 10 -5Q7 1 2 0Z',body,2)
    :p('M0 -4C-8 -5 -13 1 -10 7C-7 13 -17 13 -15 23C-13 34 13 34 15 23C17 13 7 13 10 7C13 1 8 -5 0 -4Z',body,2)
   s+=electric?p('M-3 2Q1 6 10 1C6 9 12 12 11 17Q10 24 5 23L1 17H-4Z',cream,1)
    :e(0,9,5.1,5.1,cream,1.2)+e(0,9,3.6,3.6,ink)+p('M6 7Q11 16 3 19L3 15Q7 12 6 7Z',frame,0)
   s+=rect(-2.1,-21,4.2,25,frame,.8)+times(4,i=>g(line('M-2 0H2',.8,cream),0,i*5-17))
   if(electric)s+=line('M-3 7H3M-3 13H3',2.2)+e(7,17,1.25,1.25,ink)+e(7,21,1,1,ink)
   return s+line('M-5 21H5',2.7)+line('M-1 -25V21M1 -25V21',.52,cream)
  }
  a+=rect(25,54,121,77,frame,2,5)+rect(28,56,115,72,aqua,0,4)+rect(31,59,109,66,glass,1.1,3)
  a+=p('M32 101L139 66V86L32 117Z','#325356',0)
  a+=line('M34 117H138',2.3,frame)+rect(34,118,103,5,'#af6848',0,0)
  // A little cloth-front amp with a handle and brass controls.
  a+=rect(78,94,15,9,ink,1,3)+rect(69,97,33,21,frame,1.5,2)
    +box(72,104,27,11,'#e9c98e',1.3)+times(4,i=>line('M74 '+(106+i*2)+'h23',.7,frame))
    +times(3,i=>e(77+i*5,101,1.2,1.2,brass))
  a+=g(guitar(false),55,90,.86,-10)+g(guitar(true),115,90,.91,10)
  a+=star(78,74,.42,cream)+star(96,87,.3,brass)+star(128,107,.29,paper)
  a+=wrap(line('M35 72l8 -10M34 82l7 -9M130 75l6 -7',2.1,paper),.7)
  // Offset entry, transom and hanging card.
  a+=box(152,54,77,86,frame,2)+rect(156,56,69,13,aqua,1.2,3)+rect(159,58,63,9,glass,0,2)
  a+=label('345',190,60,5.5,cream,2.4)
  a+=box(157,72,67,67,wood,1.7)+rect(162,76,57,50,aqua,1.7,3)+rect(165,79,51,44,glass,0,2)
    +p('M165 115L216 83V100L165 121Z','#385b60',0)+line('M185 91l6 -7l8 7',1.1,cream)
    +g(box(-15,-6,30,13,cream,1.5)+label('OPEN',0,-3,6.7,wine,2.5),192,97,1,-5)
    +box(162,129,57,7,wood,1.1,frame)+rect(160,103,4,13,brass,1.4,2)
  a+=box(17,139,218,4,cream,1.5)+box(18,143,127,21,frame,1.6)
    +times(5,i=>line('M'+(27+24*i)+' 149l7 6',1.3,wood))+line('M19 161H144',1.8,wood)
  if(!depthPass){
   a+=times(3,i=>g(box(147,0,86,9,frame,1.3)+box(146,0,88,3,'#e3c29c',1.2),0,139+i*9))
   a+=line('M149 164V133L151 114V141',2.6)
  }
  // Enamel fascia, raised cream shadows and two slanted service ribbons.
  a+=box(5,-3,246,55,cream,2.5)+rect(8,0,240,49,peach,0,2)
    +rect(11,2,234,43,'none',1.8,3,rose)+rect(98,1,60,9,rose,0,3)+label('SINCE 2025',128,3.1,4.8,cream,2.5)
  const {letters,width}=blockLetters(shopFronts.instrumentShop[0])
  const word=color=>'<g fill-rule="evenodd">'+letters.map(({d,x,y,angle})=>g(p(d,color,0),x,y,1,angle)).join('')+'</g>'
  a+=g(word(cream),25,15,210/width,0,.228)+g(word(navy),22.5,12.7,210/width,0,.228)
  for(const [x,text,color] of [[75,'BUY  SELL  TRADE','#168e93'],[181,'REPAIRS + LESSONS',wine]]){
   a+=box(x-49,39,98,11,color,1.1,color)
   a+='<g transform="translate('+x+' 41.4) skewX(-14)">'+label(text,1,0,5.4,paper,2.25)+'</g>'
  }
  return a+line('M13 7v6M237 5h5M15 42h4',1.3,cream)
 }
 function puppetFront(c){
  const {paper,ink,mint,pink,sand,green,line,e,p,box,rect,label,flower,star}=c
  const blue='#30759a',gold='#edc653',red='#ce4934',night='#28333b',base='#574a46'
  let a=box(7,2,242,162,base,2)+rect(7,30,242,89,blue,1.7)
  a+=box(5,1,246,29,gold,2)+box(8,4,240,23,night,1)
  const title=shopFronts.puppetStage[0]
  a+=label(title,128.7,9.8,14.3,blue,3.4)+label(title,128,8.6,14.3,paper,3)
  a+=box(4,30,248,4,blue,1.5)+rect(101,34,54,130,base,2)
  // A pair of tiny marionette stages behind the gold window frames.
  for(const [i,x] of [19,165].entries()){
   const hat=i?mint:red
   let bay=box(0,0,72,68,gold,1.8)+rect(3,3,66,62,night,1.3)
   for(const u of [10,61])bay+=star(u,17,.36,gold)
   bay+=line('M24 4L20 45M47 4L51 45',1,sand)
   const doll=p('M-8 9L-18 2L-22 9L-12 16L-16 26H16L12 16L23 8L19 1L7 9Z',hat,1.6)
    +e(0,0,14,13,paper,1.9)+e(-5,-1,1.6,1.7)+e(5,-1,1.6,1.7)+line('M-4 5q4 4 8 -1',1.5)
    +p('M-14 -8Q-9 -21 6 -23L15 -8Z',hat,1.8)+e(6,-23,3,3,gold,1.3)+box(-15,-10,30,4,gold,1.3)
   bay+=g(doll,36,34,1,i?8:-8)+box(3,56,66,9,base,1)
   for(let j=0;j<3;j++){
    const u=i?9+j*10:43+j*10
    bay+=rect(u-3,59,6,6,sand,1)+line('M'+u+' 59v-5',1.7,green)+flower(u,54-j%2*3,.43,[mint,pink,paper][j])
   }
   a+=g(bay,x,47)+box(x-3,115,78,4,blue,1.4)+box(x,126,72,31,base,1.4)
  }
  a+=box(108,60,40,104,red,2)+label('338',128,43,9,paper,2)
  a+=box(113,69,30,47,gold,1.3)+rect(115,71,26,43,paper,1)+label('SHOW',128,75,5.4,red,2.4)
  a+=e(128,94,10,10,blue,1.3)+star(128,94,.6,gold)+label('TODAY',128,107,4.1,night,2)
  return a+e(142,123,3,3,gold,1.4)
 }
 // The corner shop uses one continuous band at the same elevation on both streets.
 function blankShop(c,side=false){
  const {ink,paper,sand,brown,clay,green,lime,mint,box,rect,p,e,line,label,leaves,pot,shine}=c
  const wood='#d9a060',ash='#514b4a',dark='#343536',light='#efd4ac',sage='#a4cfb3'
  const width=side?354:242
  let a=rect(0,0,width,165,ash,1.8)+rect(0,4,width,32,ash,1.4)
  const size=(width-18)/26.6
  a+=label('FILL IN THE BLANK STREET COFFEE',width/2,20-size*.57,(width-18)/30.6,paper,1.95)
  a+=line('M'+(width/2-(width-18)*.109)+' 28h'+(width-18)*.16,2.3,sage)
  a+=rect(0,37,width,6,dark,1.2)
  const lamp=(x,y)=>g(line('M0 0V'+y,1.4)+e(0,y+1,6,3,paper,1.2)+g(p('M-10 1Q-8 -9 0 -9T10 1Z',dark,1.5),0,y),x,43)
  function bush(x,y,s){
   return g(p('M-10 -21Q-19 -38 -9 -49L-11 -55L-5 -61Q-6 -71 0 -78Q6 -72 5 -62L11 -57L9 -50Q19 -43 12 -36L15 -33Q12 -23 8 -21Z',lime,1.7)
    +line('M0 -22L-1 -63M0 -32l-8 -9m8 3 7 -8m-8 -1 -5 -7m5 1 4 -5',2,green)
    +p('M-13 -23Q0 -20 13 -23L12 -2Q1 2 -12 -2Z',ash,1.9)+line('M-9 -18v11',1,brown),x,y,s)
  }
  const cup=(x,y)=>g(p('M3 -7q9 -1 2 5',sage,1.4)+p('M-6 -8H6L4 0H-4Z',sage,1.4),x,y)
  const bench=(x,w)=>g(line('M6 0l-3 26M'+(w-6)+' 0l3 26',4,dark)+box(0,-3,w,6,wood,1.7)+line('M3 -1h'+(w-7),1.2,sand),x,134)
  a+=rect(5,44,width-10,106,light,2)+p('M6 45H'+(width-12)+'L6 101Z',sand,0)
  if(!side){
   a+=rect(8,45,57,117,dark,2)+rect(12,49,49,91,'#817662',1.6)+shine(17,56,.78)+box(13,144,47,14,ash,1)
   a+=rect(49,100,4,18,wood,1)+box(21,83,29,12,sage,1.3)+label('OPEN',35,86,5.7)
   a+=lamp(95,22)+lamp(179,19)+box(69,108,167,42,ash,1.6)+rect(68,104,168,5,wood,1.6)
   a+=pot(99,104,.68,brown)+cup(174,104)+cup(175,97)+cup(175,90)+cup(192,104)
   a+=rect(137,44,5,108,dark,1)+bench(76,116)+bush(220,163,1.12)+bush(199,162,.72)
  }else{
   a+=lamp(66,20)+lamp(126,20)+rect(6,108,342,42,ash,1.6)+rect(6,104,342,6,wood,1.6)
   a+=rect(85,82,17,22,dark,1.5)+p('M82 68H105L100 82H88Z',brown,2)
   a+=box(111,78,69,26,paper,2)+rect(128,86,46,14,ash,1.5)+line('M136 87v5m19 -5v5m-2 -6h14',2.2)
   a+=cup(123,78)+cup(138,78)+cup(153,78)+pot(245,104,.5,green)
   a+=rect(205,72,136,4,wood,1.5)+times(6,i=>g(p('M0 0H16L18 19H-2Z',i%2?sand:wood,1.5)+line('M0 3h16',1.2)+rect(4,8,8,7,paper,1),211+i*22,53))
   for(const x of [50,192,297])a+=rect(x,44,5,107,dark,1)
   a+=bench(95,165)+bush(24,163,1.35)+bush(50,163,.86)+bush(329,162,1.06)
  }
  return side?a:g(a,7,0)
 }
 function crankyFront(c){
  const {ink,paper,sand,brown,umber,green,lime,box,rect,e,p,line,label,shine,pot}=c
  const frame='#413f3f',edge='#595454',gold='#f5c366',orange='#c86b36',glass='#34443d'
  let z=box(7,0,242,165,frame,2.5)
  for(const [x,w] of [[17,55],[80,159]]){
   z+=rect(x,3,w,9,edge,1.3)+rect(x,17,w,21,orange,1.5)
   z+=g(line('M0 1H'+(w-2)+'M0 19H'+(w-2),1,gold),x+1,17)
  }
  z+=label('EST 2005',44,24,5.9,gold,2.3)+label('COFFEE',160,21.5,13,umber,3.5)+label('COFFEE',159,20.5,13,gold,2.5)
  // Transom and an open sign hung from a single tack.
  z+=box(17,40,55,27,glass,2)+shine(21,43,.73)+rect(44,49,20,17,brown,1.4)+rect(47,52,14,14,sand,1)
  z+=rect(17,71,55,92,edge,2)+rect(22,76,44,65,glass,1.7)+box(22,146,44,12,frame,1.5)
  z+=p('M23 77H65V85L23 124Z','#45554a',0)+shine(26,80,.6)+shine(52,121,.6)
  z+=rect(23,129,21,11,brown,1.2)+pot(33,128,.36,sand)+e(69,124,2.6,2.7,gold,1.1)
  z+=line('M30 100L44 88L58 99',1.3,sand)+e(44,88,1.6,1.6,gold,1)
  z+=g(box(-16,-6,32,12,paper,1.5)+label('OPEN',0,-3.5,7,orange,2.3),44,104,1,-6)
  z+=rect(80,40,159,111,glass,2)+p('M81 41H238V55L81 92Z','#414d42',0)
  z+=shine(84,45,.7)+shine(220,51,.69)
  for(const x of [108,210])z+=g(line('M0 0V14',1.6)+rect(-3,12,6,4,brown,1)+e(0,19,7,5,gold,1.5)+e(-2,18,2,1,paper),x,41)
  // One tired mug, three independent curls and a low, lopsided frown.
  const mug=line('M23 -5C42 -15 38 8 23 8M-24 -10Q-24 6 -21 12C-18 20 16 21 21 12Q24 4 23 -10',2.7,gold)
   +e(0,-10,24,4,glass,2.6,gold)
   +line('M-16 0L-5 1M5 1L16 0M-14 1Q-11 7 -7 2M7 2Q11 7 14 1M-11 12Q-4 5 11 11',2,gold)
   +line('M-9 -18q-4 -2 0 -5t0 -5M0 -19q-3 -3 1 -6t-1 -6M9 -17q-3 -3 1 -5t0 -5',1.9,gold)
  z+=g(mug,155,77,1.07,-2)
  for(const [i,ch] of [...'CAFE CRANKY'].entries()){
   const u=i-5
   z+=g(label(ch,0,0,8.7,gold,2.1),159+u*9,105-u*u*.34,1,-u*4.1)
  }
  z+=line('M105 97l-5 -4m3 8 -6 -1m116 -3 5 -4m-4 8 6 -1',2,gold)
  z+=box(82,123,155,5,brown,1.5)+line('M83 124H235',1,sand)+pot(95,122,.37,sand)
  z+=line('M218 117l-2 -6m5 6v-7m3 7 2 -6',1.4,sand)+rect(216,116,10,7,sand,1.2)
  for(const x of [120,160,200])z+=g(line('M-6 2l-2 13M6 2l2 13',3,brown)+e(0,0,11,2.5,brown,1.4),x,134)
  z+=times(20,i=>rect(83+i*8,142,2,9,edge,.8))+box(80,141,159,2,edge,1)+box(80,151,159,12,edge,1.8)+box(84,154,151,6,frame,1)
  return z+line('M10 10l2 -3m-1 134v7m231 -49v9m0 4v3M73 4h3',1.2,brown)
 }
 // Early Cup occupies a single storey. The two glazed bays and the vestibule
 // share these edges with the inset faces in makeCornerFront.
 function earlyCupFront(c){
  const {paper,stone,sand,ink,clay,lime,green,yellow,pine,p,line,box,rect,e,label,leaves,pot,shine}=c
  const iron='#373e40',slate='#515958',pane='#52645e',gold='#e7bd73'
  let a=rect(7,5,242,151,iron,2)+box(6,5,244,23,paper,1.8)
  a+=box(3,2,250,5,iron,1.5)+box(5,22,246,5,stone,1.4)
  a+=times(13,i=>g(line('M-9 5Q-6 -6 0 -5T9 5M-4 3Q0 -6 4 3Q0 6 -4 3',1.2,'#bdab8d')+e(0,2,1,1,'#bdab8d'),20+i*18,14))
  for(const x of [10,159]){
   let bay=rect(0,0,87,103,paper,1.2)+rect(2,2,83,20,pane,1)+rect(2,25,83,76,'#394842',1)
   bay+=leaves(19,18,.42,pine)+leaves(63,19,.55,green)+rect(2,17,83,5,pane,0)
   bay+=p('M2 25H85V33L2 78Z',pane,0)+rect(2,87,83,14,pane,0)
   bay+=rect(42,1,3,22,iron,1)+shine(7,5,.54)+shine(71,30,.55)
   const hang=x===10?13:69
   bay+=g(line('M-7 21L0 0L7 21',1,sand)+p('M-8 20H8L5 26H-5Z',clay,1.2)+leaves(0,19,.34,lime)+line('M-6 18q-6 4 -3 12m14 -12q7 4 4 15',1.6,lime),hang,25)
   if(x===10){
    bay+=label('EARLY CUP',43,55,8.1,paper,1.85)+label('COFFEE',43,68,4.6,sand)
    bay+=line('M16 71l8 -1m38 0 8 1',1.3,gold)+pot(16,100,.46,clay)+pot(41,100,.34,stone)+pot(67,100,.51,sand)
   }else{
    bay+=line('M19 25v17',1.4)+e(19,45,4,5,yellow)+p('M9 45Q19 31 29 45Z',gold,1.4)
    bay+=rect(41,24,4,78,iron,1)+pot(15,100,.52,clay,true)+pot(66,100,.66,stone)
    bay+=g(p('M0 0Q-29 -7 -26 -29Q-8 -26 0 -6Q-12 -44 1 -47Q11 -42 5 -12Q11 -36 24 -33Q28 -16 0 0Z',green,1.6)+line('M0 0L-19 -21M1 -4L2 -38M3 -5L18 -26',1.5,lime)+p('M-10 -2H11L8 10H-8Z',sand,1.6),38,90)
   }
   a+=g(bay,x,29)+box(x-2,132,91,4,slate,1.4)
   for(const dx of [3,45])a+=rect(x+dx,139,38,12,slate,1.4)+rect(x+dx+2,141,34,8,iron,0)
  }
  a+=rect(99,29,58,124,stone,1.5)+rect(102,32,52,17,paper,1.2)
  a+=p('M122 39h11q0 8 -5 8t-6 -8',iron,1)+line('M133 40q6 -1 0 4M125 37l1 -2m3 2 1 -2',1.2)
  for(const x of [102,128]){
   a+=rect(x,52,26,100,iron,1.7)+rect(x+3,56,20,65,pane,1.5)+rect(x+3,125,20,23,slate,1.4)
   a+=leaves(x+13,116,.3,pine)+shine(x+6,64,.63)+rect(x===102?20+x:x+3,100,3,13,gold,1)
  }
  return a+box(99,154,58,3,stone,1.3)
 }
 // Art Deco lobby. Both illustrated one-sheets use the same 100 x 170 print area.
 function prospectLobby(c,title){
  const {ink,paper,box,rect,p,line,e,label,shine}=c
  const brass='#edb959',night='#23343c',ruby='#a23832',cream='#fff1cd'
  const credits=times(3,j=>times(7,i=>rect(17+i*9.6,157+j*3,6+(i+j)%3,1.25,cream,0)))
  // Same proportions, ink and grin as the player marker on the watch.
  const sun='#ffcf28',black='#231f1b',violet='#33194e',aqua='#18afa6'
  const smile=e(0,0,14,14,sun)+g(e(-3.35,-3,1.55,2.55,black)+e(3.35,-3,1.55,2.55,black)+
   line('M-5.6 1.5C-3.8 7.6 3.8 7.6 5.6 1.5',2.35,black),0,0,1.15)
  const cloud=p('M0 18Q0 11 7 12Q9 4 18 8C22 -4 37 -1 38 9Q46 5 49 14Q59 11 60 18Q31 21 0 18',aqua,0)
  const graffiti=rect(0,0,100,170,violet,0)+
   g(cloud,0,1,.84)+g(cloud,99,8,-.88,0,.88)+g(cloud,0,44,.74)+g(cloud,100,57,-.9,0,.9)+
   g(cloud,0,74,.69)+g(cloud,100,76,-.66,0,.66)+
   times(38,i=>e(2+(i*37)%96,3+(i*53)%87,.65+i%3*.5,.65+i%3*.5,i%3?aqua:cream))+
   g(line('M-11 4v7m2 -5v3M7 8v5m3 -9v5',1.35,sun)+e(-11,12,.78,.94,sun)+smile,50,44,2.64,-9)+
   g(label('GRAFFITIED',0,0,9.35,sun,2.05),50,96,1,0,1.6)+
   line('M7 121H32M68 121H93',2,aqua)+label('AND',50,117,8.7,cream,2.2)+
   g(label('CONFUSED',0,0,11.6,sun,2.1),50,131,1,0,1.35)+credits
  // A Pigeon on the Roof. A Brooklyn sunset, with the same teal collar,
  // barred wing and orange beak as the little pigeon out on the sidewalk.
  const pigeonTitle='A PIGEON ON THE ROOF',plum='#342641',dusk='#ef7954'
  const [bird,roof]=pigeonTitle.split(' ON THE ')
  const pigeon=rect(0,0,100,170,'#ffcc69',0)+
   g(label(bird,0,0,11.9,plum,2.65),50,5,1,0,1.35)+
   line('M7 31l17 -1m52 0l17 1',2.4,ruby)+label('ON THE',50,27,7.8,ruby,2.3)+
   g(label(roof,0,0,21.9,dusk,2.95),51,42,1,0,1.12)+
   g(label(roof,0,0,21.9,plum,2.65),50,40,1,0,1.12)+
   p('M0 75Q31 77 62 73L100 72V170H0Z',dusk,0)+
   e(45,104,36.5,36.5,cream)+line('M2 85h16m49 -4h21m3 0h5M6 112h15',1.65,cream)+
   // Water tank and apartment roofs behind the foreground cornice.
   p('M0 128H8V114H19V121H36V140H61V124H76V116H100V159H0Z','#b2463f',0)+
   line('M83 108l-2 10m12 -10l2 10m-13 -9l13 8m-1 -8l-13 8',1.6,plum)+
   p('M80 109V96L88 90L96 96V109Z',plum,1.25,plum)+
   line('M80 97h16M83 100v6m3 -6v6M12 118v4m4 -4v4M87 122v4m5 -4v4',1.5,brass)+
   // Silhouette first, then the folded wing. Give the bird a puffed chest.
   p('M36 110L9 99L15 114L40 122Z','#64799c',3.4,plum)+
   p('M56 76C46 76 41 83 41 93C40 102 33 104 24 108C27 121 38 130 52 130C69 130 77 117 71 104Q66 96 68 89C68 81 64 76 56 76Z','#9fc3d2',3.8,plum)+
   p('M42 91Q52 100 66 94L69 103Q49 110 39 99Z','#34867e',0)+
   p('M21 107Q34 110 44 102C55 95 61 107 54 115Q38 130 21 107Z','#64799c',3,plum)+
   line('M36 108l5 7m2 -10l5 7',2.5,plum)+
   e(59,86,4.9,5.6,brass)+e(60,86,2.6,3.65,plum)+
   p('M68 85L78 90L68 93Z','#f79732',3,plum)+
   p('M0 150L45 137L100 147V170H0Z',plum,0)+
   line('M0 154L45 141L99 151',2.3,brass)+
   line('M42 129l-2 9 7 -1M56 130l2 9 6 1',3.2,plum)+credits
  let a=rect(9,55,238,109,'#dca563',0)+rect(9,59,238,10,'#aa6741',0)+rect(9,144,238,20,night,1)+line('M10 147H246M10 158H246',1.5,brass)
  for(const [x,art] of [[14,graffiti],[188,pigeon]]){
   a+=g(box(1,2,54,83,'#915339',1.5)+box(0,0,54,83,night,2)+rect(2,2,50,79,brass,0)+rect(4,4,46,75,cream,1)+g(art,6,6,.42),x,71)
  }
  a+=box(71,61,114,103,night,2)+line('M73 162V64H183V162',1.4,brass)
  for(const s of [-1,1]){
   const pane=box(0,0,51,96,'#345454',1.8)+box(4,4,43,70,night,1.6)+
    box(6,6,39,65,'#88afb0',1)+p('M7 9H44V13L7 48Z','#bad0c8',0)+shine(10,13,.88,cream)+
    line('M25 6V71M6 24H45',1.7,night)+line('M7 70H44',1,cream)+
    box(4,77,43,15,night,1)+line('M6 90H45M6 79H45',1,brass)+
    rect(36,39,7,26,night,1)+line('M39 43H34V62H39',4,ink)+line('M39 43H34V62H39',2.4,brass)+
    line('M34 44V56',.8,cream)
   a+=g(pane,128+s*52,67,-s,0,1)
  }
  return a+box(71,162,114,3,'#af967a',1)+box(3,0,250,59,'#754432',3)+box(7,20,242,34,paper,2)+
   label(title,128,3,13.5,cream,2.6)+g(label('GRAFFITIED AND CONFUSED',0,0,5.15,ink,2),70,24,1,0,2)+
   e(133,29,1.7,1.7,ruby)+g(label(pigeonTitle,0,0,5.25,ink,2),189,24,1,0,1.96)+
   label('DOUBLE FEATURE',128,40,8,ruby,2)+times(21,i=>e(9+11.9*i,57,1.9,1.9,brass,1))
 }
 // Foot Rocker • the cut steel sign, steel shutter and glass wall share
 // the same centres as the doorway and the two recessed bays in corner.js.
 function rockerFront(c,depthPass){
  const {box,p,e,line,rect,label,ink,paper,yellow,denim,pine,clay}=c
  const steel='#313337',metal='#bfc2c0',lip='#626769',orange='#f25b35'
  let a=rect(7,0,242,164,steel,2.5,0)
  // Hand-cut lettering. The painted return on each letter keeps the
  // raised edge readable even after the full storefront changes LOD.
  a+=rect(5,1,246,46,metal,3,0,steel)
  a+=times(31,i=>g(line('M0 3L.45 45',1.8,'#94999b')+line('M1.5 3L2 45',1.1,'#e3e1d9'),10+i*7.8,0))
  const glyph={
   f:'M0 23V6Q0 -1 7 0 M-3 8H5',o:'M0 13C0 2 10 2 10 13V16C10 26 0 26 0 16Z',
   t:'M3 1V17Q3 24 9 22 M0 7H8',r:'M0 6V22M0 14Q1 5 8 6',
   c:'M10 8C7 3 0 5 0 14C0 22 5 25 10 21',k:'M0 0V23 M10 6L1 15M5 12L11 23',
   e:'M1 14H10C12 2 0 3 0 13V17C0 24 8 24 10 21'
  }
  const word=(color,width)=>[...'footrocker'].map((ch,i)=>g(line(glyph[ch],width,color),[0,12,28,44,67,81,97,113,130,146][i],[.4,0,.4,.2,.2,-.4,.5,0,-.3,.6][i],1,i%2?1:-1)).join('')
  a+=g(word(steel,8.2),44,14)+g(word(steel,7.7),43,11.8)+g(word('#fffaf0',5.9),43,11)
  a+=g(p('M-2 1L10 0L5 8L11 7L-4 24L0 13L-7 14Z',steel,2,steel),212,13)+
     g(p('M-2 1L10 0L5 8L11 7L-4 24L0 13L-7 14Z',orange,1.7,steel),211,10)
  a+=line('M8 47H248 M9 3H247',2,steel)
  // The recessed shutter uses the same steel slats at both distances.
  a+=rect(14,54,78,104,steel,2,0,ink)
  a+=times(22,i=>g(line('M15 0H91',1,'#1c2023')+line('M16 1H90',.7,'#505557'),0,57+i*4.5))
  a+=rect(15,154,76,3,lip,1.1,0,ink)+rect(46,150,14,3,metal,1.4,1,ink)
  // Black steel and glass doors, a glimpse of the floor and two brass pulls.
  a+=rect(97,53,62,111,'#827563',2.5,0,ink)+rect(98,54,60,16,'#96aaa9',0,0)
  a+=p('M99 148L119 118H140L158 148V161H99Z','#c7966a',0)
  a+=times(3,i=>rect(104,81+13*i,48,7,['#aa8d68','#d5c698','#62564b'][i],1.2))
  a+=wrap(p('M99 56H157V84L99 119Z','#c9e5dd',0),.5)
  a+=line('M109 87l15 -19m8 20l16 -20',2.6,'#f4f6ea')
  a+=line('M98 70H158M98 119H158M128 70V162 M98 157H158',4.2,steel)
  a+=line('M99 73L127 117L99 149M157 73L129 117L157 149',2.4,steel)
  a+=times(2,i=>rect(122+i*9,110,3.5,17,yellow,1.4,1.6))
  a+=g(box(-15,-6,30,12,paper,1.7)+label('OPEN',0,-3.6,7.1,ink,2.1),128,61,1,-3)
  // Wire shelves leave room below for the one pair that matters.
  const sneaker=(color,trim)=>p('M0 6L4 1L11 0L16 5Q23 5 24 10H0Z',color,1.6)+
    line('M1 9H23',2.2,paper)+line('M6 5H10L9 3',1.6,trim)
  a+=rect(164,54,78,104,'#93adae',2.4,0,ink)
  a+=p('M165 122L241 78V156H165Z','#c0c3b1',0)
  a+=times(4,i=>line('M'+(166+24*i)+' 55v29',.8,steel))
  a+=times(2,j=>times(3,i=>g(sneaker([paper,orange,steel,yellow,pine,denim][j*3+i],j?paper:clay),168+i*24,57+j*13,.83))+
    line('M166 '+(66+j*13)+'H240',1.6,steel))
  a+=line('M170 97l9 -12m-8 19l6 -8M233 96l5 -6',2.1,paper)
  a+=rect(168,131,70,25,'#f2d9aa',2,0)+rect(170,134,66,4,orange,0,0)
  a+=g(box(-15,-6,30,12,paper,1.2)+label('34',-6,-3.6,7)+e(2,3,.7,.7,ink)+label('99',8,-3.6,5.5),203,145,1,-3)
  if(!depthPass)a+=g(sneaker(paper,orange),179,111,1.9)+g(sneaker(paper,orange),190,103,1.7)
  return a+line('M10 50H245M10 161H91M165 161H245',2,lip)
 }
 function sodaLights(c){
  return c.line('M14 47Q57 66 97 47Q144 63 197 47',1.5)+
   times(14,i=>c.e(19+i*13.3,51+8*Math.abs(Math.sin(i*.47)),2,2.5,[c.red,'#ffdb86',c.mint][i%3],.7))
 }
 function facade(id,t=0,side=false,bare=false,floors=3,depthPass=false,style='brick',openings=null,choices){
  const kit=building(id,choices,style);style=kit.frame
  if(id==='canalCondo'){
   const {rect,clay}=pen(t)
   const pot=(x,y)=>g(canalPlant(t),x-10,y-25,.31)+rect(x-7,y-8,14,8,clay,1.3)
   const tower=g(canalFace(t,choices,4,true),24,0)+g(canalFace(t,choices,5,false,!side),0,100)
   return tower+(!side&&kit.canopy!=='off'?g(canalNumber(t),102,471,.75):'')+pot(43,100)+pot(197,100)+(side?'':pot(84,529)+pot(156,529))
  }
  const {wall}=defs[id],h=defs[id].h+(id==='flats'?(floors-3)*120:0)
  const c=pen(t),{ink,paper,red,clay,yellow,green,pine,mint,blue,denim,pink,brown,umber,sky,stone,road,sand,lime,glass,p,line,e,rect,box,hatch,label,shine,star,flower,leaves,pot}=c
  const home=['stoop','bay','tile','flats'].includes(id),brownstone=id==='stoop',cinema=id==='movies',library=id==='library',factory=id==='studio'
  if(id==='earlyCup'&&!side)return earlyCupFront(c)
  const color=c[kit.wall],trim=c[kit.shopTrim]||({electronics:c.denim,sole:sand,soda209:'#343936',unionMarket:'#ab493b',pizza:red,barber:blue,books:pine,bodega:yellow,gallery:paper,firehouse:red,stoop:sand,bagel:clay,deli:pine,bay:paper,records:yellow,laundry:denim,flats:sand,flowers:pine,movies:yellow,library:paper,studio:sand,tile:blue})[id]
  const shade=[red,denim,brown,green,pine].includes(color)?umber:brown
  const capH=library?66:cinema?42:factory?46:22
  const w=256
  let a=box(7,capH-2,242,h-capH,color,4)
  const seed=list.findIndex(o=>o.id===id)+1
  // Broken brick courses only where they add texture.
  for(let j=0;kit.masonry!=='plain'&&j<Math.floor((h-capH)/12);j+=kit.masonry==='light'?2:1){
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
   if(kit.sash==='shutters'){
    for(const u of [-3,w-2])z+=box(u,10,5,b-15,pine,1.2)+times(5,i=>line('M'+u+' '+(16+i*(b-23)/5)+'h5',1,paper))
   }
   if(w>=59||kit.sash==='split')z+=line('M'+w*.5+' 11v'+(b-17),3,brick?frame:ink)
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
   if(home&&kit.hardware==='plate')z+=box(w-16,b*.53,10,16,umber,1.5)+line('M'+(w-11)+' '+(b*.55)+'v9',3,yellow)
   if(home&&kit.hardware==='buzzer')z+=box(5,b*.49,7,16,umber,1.3)+times(3,i=>e(8.5,b*.53+4*i,1,1,paper,.3))
   if(number)z+=label(number,w*.45,b*.55,6.5,t===3&&number==='OPEN'?'#ffe154':paper,1.35)
   return g(z,x,y)
  }
  function cornice(y){
   if(kit.cornice==='plain')return g(box(4,4,248,18,trim,3)+line('M9 7H242',2,paper),0,y)
   if(kit.cornice==='stepped')return g(box(4,8,248,15,trim,3)+box(2,2,252,9,paper,3)+box(7,14,242,5,trim,2),0,y)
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
  const ground=home?h-159:library?h-154:h-166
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
   a+=p('M7 46V32H27V24H47V17H68V11H88V6H168V11H188V17H209V24H229V32H249V46',color,3.5)
   a+=times(3,i=>box(68+i*56,25,8,16,umber,2))+box(5,48,246,27,umber,3)
   a+=times(10,i=>box(10+i*25.8,49,3,27,color,1))+box(1,44,254,6,stone,2)+box(3,73,250,6,sand,2)
  }else a+=cornice(0)
  const rows=home?floors:library||cinema?1:2
  const first=capH+(library?29:8),pitch=(ground-first)/rows
  if(id==='bay')a+=p('M65 35L86 22H181L204 35V'+ground+'H65Z',green,3)+box(86,28,95,ground-28,mint,2.5)
  for(let j=0;j<rows;j++){
   const y=first+j*pitch+7,b=Math.floor(pitch-23)
   if(id==='cycleFix'&&j===1)continue
   if(library){
    for(let k=0;k<4;k++)a+=windowBay(21+k*58,y,41,b-12,k+2)
   }else if(cinema){
    a+=box(58,88,140,99,sand,2)+box(66,95,124,92,color,1.5)
    for(const x of [30,90,128,166,226]){
     a+=g(p('M-9 81V12Q-9 -4 0 -4Q9 -4 9 12V81Z','#373835',2.6)+line('M-4 66V12Q-4 2 0 2',1.6,road)+box(-11,80,22,4,sand,1.5),x,104)
    }
   }else if(factory){
    // Keep the workshop's four lights in each industrial opening.
    for(const x of [kit.bays.start,kit.bays.start+kit.bays.gap]){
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
    const {start,gap,width,count}=kit.bays
    a+=times(count,k=>windowBay(start+gap*k,y,width,b,j*count+k+seed))
    if(j<rows-1&&home)a+=line('M10 '+(y+b+11)+'H247',2.3,shade)
   }
  }
  if(!bare&&kit.escape!=='off'){
   const opt=escapeOptions(kit,t)
   if(kit.escapePlan)a+=g(escapePrint(opt),128+opt.wallX,ground-10)
   else a+=g(fireEscape(-60,0,rows,pitch),128+opt.wallX,first+pitch-10,opt.width/128,0,1)
  }
  if(home){
   const left=kit.entry==='left'
   a+=box(6,ground,244,8,trim,3)+box(7,h-39,242,37,shade,3)
   const {doorX:x,windows}=kit.doorway
   a+=windowBay(windows[0],ground+23,47,76,3)+windowBay(windows[1],ground+23,47,76,6)
   a+=box(x-6,ground+19,72,89,trim,3)
   a+=g(p('M-6 0Q30 -26 66 0V6H-6Z',trim,3)+line('M0 0Q30 -17 60 0',1.8),x,ground+21)
   a+=door(x,ground+29,60,78,c[kit.door],['124','81','36','92'][['stoop','bay','tile','flats'].indexOf(id)])
   a+=g(e(0,0,8,9,yellow,2.2)+line('M-5 -8H5L0 -13Z M0 9v3',2.3),left?104:148,ground+43)
   a+=times(2,k=>g(box(0,0,40,21,denim,2.8)+times(4,i=>line('M'+(6+9*i)+' 1v18',2.3)),(left?117:28)+k*61,h-30))
   if(depthPass)return a
   a+=g(box(-7,0,74,9,stone,3)+times(5,i=>box(-9-i*2,9+i*9,78+4*i,9.5,c[kit.treads],2.7))+times(2,i=>{
    const b=i?69:-9,d=i?1:-1,rail=kit.rail==='pine'?pine:kit.rail==='brass'?yellow:ink
    return g(line('M0 1v-30q0 -7 '+(6*d)+' -1l'+(12*d)+' 43v35',4,rail)+times(3,j=>line('M'+(d*(5+4*j))+' '+(-22+14*j)+'v30',2.2,rail))+e(0,-32,4.5,4.5),b,1)
   }),x,h-56)
   a+=pot(left?222:30,h-2,.83,clay,true)+pot(left?193:66,h-2,.53,green)
   return a
  }
  if(id==='soda209'){
   // The original timber sign sits above a folded black steel hood.
   const black='#303635',wood='#946547',lit='#ffdb86',aqua='#68efde'
   let z=rect(7,0,242,165,black,3,0)+box(5,0,246,30,wood,2.5)
   z+=wrap(line('M8 4Q62 2 89 5T247 3M8 25Q28 23 58 26T247 25M9 15L246 14',1.2,umber),.6)
   for(const x of [10,246])for(const y of [5,25])z+=e(x,y,1,1,sand,0)
   z+=label('209 SODA STATION',128,8,13.5,umber,2.9)+label('209 SODA STATION',128,6,13.5,paper,2.15)
   z+=box(6,32,192,14,black,2)+line('M10 34H195',1,road)
   function rack(x,y,n,rows){
    return times(rows,j=>times(n,i=>{
     const fill=[red,mint,yellow,pink,blue,clay][(i+2*j+j%2)%6]
     return g(rect(0,0,8,13,fill,1,1)+line('M1 1h6M1 12h6',1,paper)+e(4,6,2,2.4,paper,0),x+i*9,y+j*17)
    })+box(x-1,y+13+j*17,n*9+1,3,brown,1))
   }
   z+=box(15,51,80,95,umber,2)+rack(19,82,8,3)
   // Cassette deck and a ball above the cans.
   z+=box(23,62,40,19,road,1.7)+line('M31 62V58H54V62M37 68h12',2)+rect(39,72,8,6,sand,1)
   for(const x of [30,56])z+=e(x,73,5,5,ink,1)+e(x,73,3,3,road,1,yellow)
   z+=e(78,71,10,10,clay,1.6)+line('M69 69Q80 74 86 67M74 62Q73 73 83 79M86 65Q77 66 71 77',1)
   z+=box(99,50,54,114,c[kit.door],2)+rect(104,55,44,89,black,2,0)+rack(108,85,4,3)
   z+=p('M113 69L118 61H135L140 69Z',lit,1.6)+line('M126 55v7M145 104v17',2.6,sand)
   z+=rect(157,51,40,95,black,2,0)+rack(159,108,4,2)
   const ufo=line('M166 76Q174 57 186 74M161 79Q158 73 176 72T193 77Q193 82 177 82T161 79Z',1.9,aqua)+line('M172 84l-6 12M177 85v10M182 84l6 12',2,'#ff9267')
   z+=wrap(g(ufo,-.5,-.5,1.01),.33)+ufo
   for(const x of [16,105,158])z+=g(wrap(p('M0 0H26L0 57ZM30 0H35L0 75V65Z',paper,0),.14),x,55)
   if(!depthPass)z+=sodaLights(c)
   z+=box(201,34,43,129,black,2)+rect(207,43,31,15,umber,1)+label('209',222,46,8,yellow,1.7)
   for(let i=0;i<5;i++)z+=line('M'+(207+i*7)+' 65v81',1.7)
   z+=line('M204 65H241M204 146H241M205 133L222 117L240 133L222 146Z',2)+e(236,110,2,2,yellow,1)
   z+=box(209,72,27,18,paper,1.5)+rect(217,78,11,8,red,1)+line('M215 88l5 14h6l5-14M218 88l9 11M228 88l-9 11',1,paper)+line('M214 88h18',2.5,red)
   return a+g(z,0,ground)
  }
  if(id==='unionMarket'){
   // A hand-lettered fascia and separate enamel department plates.
   let z=rect(7,0,242,165,trim,3,0)+box(5,0,246,42,trim,3)
   for(const x of [70,135,201])z+=line('M'+x+' 2v38',1.2,umber)
   z+=label('SMITH UNION MARKET',128,6,13,umber,2.7)+label('SMITH UNION MARKET',128,5,13,paper,2.55)
   ;['GROCERIES','MEATS','COLD CUTS','FROZEN FOODS'].forEach((s,i)=>{
    z+=g(box(0,0,55,10,paper,1.4)+label(s,27.5,2.3,i===3?4.25:5.25,trim,2),13+i*58,27,1,i%2?-.7:.5)
   })
   z+=line('M7 42H249',4,umber)+line('M12 45H178',2,sand)
   z+=rect(15,51,160,108,pine,3,0)+glassPane(18,54,154,47,false)
   // Original corner-store flyers, with one loose sheet in the upper panes.
   const poster=(i,title,paint)=>{
    let art=box(0,0,35,51,paint,1.4)+label(title,17.5,5,5.1,paper,1.9)
    if(i===0)art+=e(17,28,11,11,clay,1.6)+leaves(19,17,.19,lime)
    if(i===1)art+=p('M13 15H22V21L26 26V39H9V26L13 21Z',paper,1.7)+label('MILK',17.5,28,3.5,denim)
    if(i===2)art+=p('M5 24L29 20L21 39L6 35Z',yellow,1.7)+e(14,28,2,2,clay)+e(22,25,2,2,clay)
    if(i===3)art+=e(13,26,8,9,red,1.6)+e(22,29,8,9,red,1.6)+line('M19 22l-1 -8l5 3',2,green)
    return art+line('M6 44h22',1.4,paper)
   }
   ;['FRESH','DAIRY','CHEESE','FRUIT'].forEach((s,i)=>{
    z+=g(poster(i,s,[denim,green,trim,pine][i]),19+39*i,104,1,i%2?-2:1)
   })
   z+=g(box(0,0,29,29,paper,1.3)+star(14,14,1,trim),66,66,1,-6)
   z+=box(101,75,29,17,trim,1.6)+label('OPEN',115,80,6.3,paper)
   z+=times(3,i=>rect(55+39*i,52,3,105,sand,1,0))+rect(16,99,158,4,sand,1,0)
   z+=box(183,54,58,110,ink,2)+rect(187,61,50,101,c[kit.door],1,0)
   z+=times(17,i=>line('M188 '+(65+5.7*i)+'h48',1.5,ink))
   z+=box(181,51,62,12,umber,2)+line('M184 53h52',1.5,sand)+box(207,147,11,4,stone,1)
   z+=line('M13 4h6m178 18h11m9 0h4M12 118v12m0 3v4',1.5,sand)
   return a+g(z,0,ground)
  }
  if(id==='books')return a+g(balconyFront(c,kit,depthPass),0,ground)
  if(id==='cycleFix')return a+g(pumpedFront(c,kit),0,ground)
  if(id==='sole')return a+g(rockerFront(c,depthPass),0,ground)
  if(id==='antiqueShop')return a+g(antiques(c),7,ground)
  if(id==='socksShop')return a+g(sockHoleFront(c,depthPass),7,ground)
  if(id==='skateShop')return a+g(gnarlyFront(c,depthPass),0,ground)
  if(id==='instrumentShop')return a+g(musicFront(c,depthPass),0,ground)
  if(id==='puppetStage')return a+g(puppetFront(c),0,ground)
  if(id==='lateCup')return a+g(blankShop(c),0,ground)
  if(id==='midCup')return a+g(crankyFront(c),0,ground)
  const title=kit.shopName||kit.front?.title||(cinema?'PROSPECT':'LIBRARY')
  let z=box(7,0,242,h-ground-2,trim,3.6)
  if(cinema)return a+g(prospectLobby(c,title),0,ground)
  if(library){
   const y=h-ground-104
   z+=times(2,i=>door(70+i*58,y,58,102,c[kit.door],''))
   z+=times(2,i=>g(box(0,0,43,77,paper,3)+box(4,5,35,66,i?pink:blue,2)+e(22,30,14,14,i?yellow:paper,2)+star(22,30,.83,i?red:clay)+label(i?'MOON':'STAR',22,53,7),17+i*179,y+9))
   z+=box(3,0,250,41,paper,3)+label(title,128,10,19)+times(2,i=>box(10+i*217,40,19,111,sand,3)+rect(5+i*217,41,29,11,paper))
  }else{
   const {windowX:x,doorX,display:goods}=kit.front
   z+=door(doorX,54,58,110,c[kit.door],'OPEN')+glassPane(x,51,154,92,t===2)
   let display=windowDisplay(goods,c)
   if(goods==='electronics')display=times(2,i=>g(box(0,0,62,44,ink,2)+rect(4,4,54,33,i?mint:blue,2,5)+line('M10 20l11 -10M19 22l8 -8',2,paper)+box(23,44,15,5,umber,1),8+74*i,38))
   if(goods==='pizza')display=box(0,78,153,10,paper)+times(3,i=>g(p('M-20 0Q0 -10 20 0L0 37Z',yellow,2)+line('M-19 0Q0 -9 19 0',5,brown)+e(1,18,4,4,red)+e(-7,7,4,4,red)+e(7,6,4,4,red),26+50*i,39,1,i*9-8))
   if(goods==='books')display=times(2,j=>times(13,i=>g(box(0,0,10,19+i%4*2,[red,sand,mint,denim][(i+j)%4],1.4)+line('M2 5h6',1,paper),5+11*i,38+27*j-i%4*2,1,i%4===1?6:0))+box(0,57+j*27,153,4,brown,2))
   if(goods==='bodega')display=times(3,j=>g(times(4,i=>e(8+10*i,2-i%2*3,7,8,[red,green,yellow][j],1.5))+box(0,8,46,19,brown,2)+line('M1 17h44',1.3),6+j*49,61))
   if(goods==='gallery')display=times(2,i=>g(box(0,0,57,56,paper)+e(32,19,12,12,i?mint:clay)+p('M5 48L21 18L34 39L43 27L52 48Z',i?red:denim,1.6),13+i*70,26))
   if(goods==='barber')display=times(2,i=>g(rect(0,0,21,54,paper,2,9)+times(3,j=>g(line('M3 11L18 2',5,j%2?denim:red),0,4+15*j))+rect(-3,-3,27,8,sand)+rect(-3,50,27,8,sand),18+i*96,28))
   if(goods==='firehouse')display=box(-2,-2,158,114,red)+times(7,j=>line('M0 '+(8+14*j)+'h154',1.6,umber))+times(4,i=>rect(6+i*37,19,31,22,sky))+label('FDNY',77,57,20,paper,2)
   if(goods==='laundry')display=times(3,i=>g(box(0,0,45,51,paper)+e(22,29,17,17,blue,3)+line('M8 28q9 -7 16 0t13 0',4,paper)+e(36,7,3,3,red)+line('M6 7h12',3),5+i*48,37))
   if(goods==='records')display=times(3,i=>g(box(0,0,45,45,[red,mint,pink][i])+e(22,22,19,19)+e(22,22,6,6,yellow)+shine(9,8,.52),4+i*49,37,1,i-1))
   if(goods==='bagel'||goods==='deli')display=times(2,j=>times(5,i=>g(e(0,0,11,10,goods==='bagel'?sand:[clay,lime,red][(i+j)%3],2.4)+(goods==='bagel'?e(0,0,3.5,3.5,glass,2)+hatch(-5,-5,2):line('M0 -8l3 -6',3,pine)),17+30*i,50+j*26))+box(1,60+j*26,153,5,brown,2))
   if(goods==='flowers')display=times(4,i=>pot(21+i*37,88,i%2?.67:1,i%2?yellow:pink,true))
   if(goods==='studio')display=times(3,i=>g(box(0,0,37,49,paper,2)+label('INK'[i],19,12,24,[red,pine,denim][i],2.8),9+48*i,36,1,i*4-4))
   if(kit.shelves!=='original'){
    display=kit.shelves==='empty'?'':times(2,j=>{
     const y=45+41*j
     let shelf=box(1,y,152,4,brown,1.5)
     if(kit.shelves==='books')shelf+=times(12,i=>box(6+12*i,y-20-i%4*2,10,20+i%4*2,[red,mint,denim,yellow][(i+j)%4],1.3)+line('M'+(8+12*i)+' '+(y-7)+'h6',1.4,paper))
     if(kit.shelves==='fruit')shelf+=times(3,i=>g(times(4,k=>e(7+k*10,-10-k%2*4,6.7,7,[green,red,clay][(i+j)%3],1.5))+box(0,-9,46,9,sand,1.6),5+49*i,y))
     if(kit.shelves==='pots')shelf+=times(4,i=>pot(21+i*37,y,i%2?.51:.58,i%2?yellow:pink,true))
     return shelf
    })
   }
   if(kit.pane!=='original')for(const dx of kit.pane==='split'?[77]:[51,103])display+=box(dx-2,0,4,91,trim,1.4)
   z+=g(display,x,51);if(id!=='firehouse')z+=box(x-3,142,160,8,paper,2.5)
   const dark=choices?.shopTrim?['pine','umber','denim','brown','red'].includes(kit.shopTrim):['pine','umber'].includes(kit.shopTrim)||['electronics','deli','flowers','laundry','books'].includes(id)
   const size=kit.shopName||shopFronts[id]?Math.min(20,220/title.length):id==='electronics'||id==='bagel'?17:20
   z+=box(4,0,248,43,trim,3.6)+label(title,128,(43-size)/2,size,dark?paper:ink,1.9)
   if(!kit.shopName&&id==='records')z+=e(43,21,17,17)+e(43,21,6,6,red)+label('VINYL',219,17,8)
   if(!kit.shopName&&id==='deli')z+=label('HOT',42,15,10,yellow)+label('COLD',210,15,10,yellow)
   if(!kit.shopName&&id==='flowers')z+=flower(21,21,1,pink)+flower(234,21,1,paper)
   if(!depthPass&&kit.awning!=='off')z+=times(12,i=>g(p('M0 0H20L24 21V26Q14 36 3 27V21Z',kit.awning==='striped'&&i%2?paper:id==='deli'?red:trim,2.3)+line('M3 21h20',1.6),6+20*i,41))
  }
  return a+g(z,0,ground)
 }
 // Both the SVG thumbnail and the street mesh use these same wire paths.
 // Lattice intersections bordering the tear curl out of the fence plane.
 const chainGapRatio=27/112 // narrowest lower edge, shared by the map and play colliders
 function chainGap(wire,open=true){
  // [first intact knot on either side, bent distance from center] per row.
  const lip=[[6,30],[5,27],[6,29],[5,26],[4,23],[3,17],[0,0],[1,6],[0,0]]
  const node=(i,j)=>{
   const x=6*i,y=3+6.9*j,s=Math.sign(i)
   if(!open||j>=lip.length)return [x,y,0]
   const [first,edge]=lip[j],n=Math.abs(i)-first
   if(n<0)return null
   const pull=Math.max(0,1-n/4),curl=pull*(1+.2*Math.sin(i+3*j))
   // Lower the torn arch, easing back into the intact diamonds above it.
   const sag=Math.min(j,3*(8-j))*.7*pull
   return [x+s*(edge-first*6)*pull,y-sag+curl*(s+Math.sin(i)),curl*(s===1?-6:9)]
  }
  for(const d of [-1,1]){
   const color=d===1?'#425355':'#566966'
   // Continue each straight strand in one piece between bends.
   for(let start=-34;start<=34;start+=2){
    let a,b
    for(let j=0;j<=16;j++){
     const i=start+d*j,p=Math.abs(i)<=18?node(i,j):null
     if(a&&b&&(!p||a[2]||b[2]||p[2])){wire(a,b,.62,color);a=b}
     if(!p){a=b=null;continue}
     if(!a)a=p
     else b=p
    }
    if(a&&b)wire(a,b,.62,color)
   }
  }
  if(!open)return wire([-108,3,0],[108,3,0],.95,'#425355')
  // Bent, unfastened ends and the two interrupted lengths of tension wire.
  for(const s of [-1,1]){
   const foot=node(s*6,0)
   wire([s*108,3,0],foot,.95,'#425355')
   for(const [i,j,dx,dy] of [[6,0,-2,5],[5,3,-3,4],[4,4,1,5],[2,6,-5,-2]]){
    const a=node(s*i,j),b=[a[0]+s*dx,a[1]+dy+s,a[2]+4]
    wire(a,b,.83,'#354446')
    wire(b,[b[0]+s*2,b[1]+2,b[2]+2],.74,'#354446')
   }
  }
 }
 // Front elevation and solid planks share the same cut, tint and knot placement.
 const cedarBoards=Array.from({length:17},(_,i)=>({
  x:(i-8)*10,top:127.3+.55*Math.sin(4.7*i),clip:1.7+.32*Math.cos(i*2.4),
  color:['#dbb580','#e4c18c','#d3a977','#e5bf89','#dcb17d'][(i*7+Math.floor(i/4))%5],
  knot:i%3===1?0:22+(i*37)%86,offset:1.55*Math.cos(i*3.4)
 }))
 function prop(id,t=0){
  if(id==='chessTable'||id==='dominoTable'){
   const {box,e,p}=pen(t),dark='#345b52',paper='#fff6df'
   const seat=box(0,59,30,5,'#d79b70')+p('M4 65L1 96M26 65L29 96','none',4)
   // Keep the original dominoTable asset key for saved street layouts.
   const face=times(64,i=>{
    const row=Math.floor(i/8),x=48+i%8*8,y=8+row*5,shade=(i+row)%2
    const disc=id==='dominoTable'&&!shade&&(row<3||row>=5)
    return box(x,y,8,5,shade?paper:dark,0)+(disc?e(x+4,y+2.4,3.1,1.95,row<3?'#393636':'#ec5b41',.75):'')
   })
   return seat+g(seat,130,0)+box(74,51,12,43,dark)+box(60,90,40,7,dark)+box(43,4,74,49,dark)+face
  }
  if(id==='lotCourt'){
   const {box,e,p}=pen(t),line='#fff2ce'
   return box(2,2,156,86,'#446d67',2)+box(9,8,142,74,'#6e9290',1.5,line)+
    p('M80 8V82','none',1.5,line)+e(80,45,10,10,'#ebbd56',2,line)+
    p('M9 33H39V57H9ZM151 33H121V57H151Z','#c37955',2,line)+
    p('M9 13H25A34 34 0 0 1 25 77H9M151 13H135A34 34 0 0 0 135 77H151','none',1.7,line)
  }
  if(id==='stoneFence'){
   const {p,e,box}=pen(t),face='#ecd4ab',lit='#fae9c8',shade='#b49366'
   const post=box(-6,14,12,23,face,.8)+box(-4,17,8,15,lit,.65)+box(-7,36,14,7,face,.8)+
    box(-7.5,10,15,5,lit,.8)+box(-4,8,8,2,shade,.7)+e(0,5,4.6,4.6,lit,.8)
   return box(8,15,72,6,lit,.9)+box(8,36,72,7,face,.9)+
    times(6,i=>g(p('M-3 21H3Q0 25 2.5 29T2 36H-2Q-4 33-2.5 29T-3 21Z',face,.8),19+i*10,0))+
    g(post,8,0)+g(post,80,0)
  }
  if(id==='woodFence'){
   const {p,e,line}=pen(t)
   return cedarBoards.map(({x,top,clip,color,knot,offset})=>{
    const y=128-top
    return g(p('M-5 128V'+(y+clip)+'l'+clip+' '+(-clip)+'h'+(10-2*clip)+'l'+clip+' '+clip+'V128Z',color,0)+
     line('M-3 8v26m6 48v34',.8,'#bb895d')+(knot?e(offset,128-knot,1.25,2,'#a4714b'):''),85+x)
   }).join('')
  }
  if(id==='chainGap'||id==='chainFence'){
   const {line,rect}=pen(t)
   let mesh=''
   chainGap(([x,y],[u,v],r,c)=>{mesh+=line('M'+(112+x).toFixed(1)+' '+(120-y).toFixed(1)+'L'+(112+u).toFixed(1)+' '+(120-v).toFixed(1),3*r,c)},id==='chainGap')
   return mesh+rect(4,4,216,5,'#849991',1.8)+[4,220].map(x=>rect(x-3,1,6,118,'#718985',1.6)+rect(x-3.5,1,7,4,'#a9b9b1',1.4)).join('')
  }
  if(!groundArt.has(id)){
   const {w,h}=defs[id]
   const png=modelViews[id][t]
   return '<image width="'+w+'" height="'+h+'" href="data:image/png;base64,'+png+'"/>'
  }
  const {ink,paper,blue,road,umber,pink,p,line,e,rect}=pen(t)
  switch(id){
   case 'puddle':return p('M4 12Q7 7 31 8C48 -4 97 4 82 10Q122 21 45 20Q-5 21 4 12Z',blue,0)+line('M18 14h27m13 -4h9',2,paper)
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
  if(id===rides.bike)return asset('bike',t)
  if(id===rides.scooter||id===rides.skate){
   const {e,line,ink,yellow,paper}=pen(t),y=h-9
   const wheels=[14,86].map(x=>e(x,y,8,8,ink)+e(x,y,3,3,paper)).join('')
   const frame=id===rides.skate?'M4 5Q6 12 14 12H86Q94 12 96 5':'M14 81L24 70H70L86 58L77 6H64'
   return doc(wheels+line(frame,9)+line(frame,4,yellow),w,h,3)
  }
  if(id==='dumpster'){
   const {rect,line,p,ink,paper}=pen(t),green='#39705a'
   const seal='<circle cx="60" cy="43" r="20" fill="'+paper+'" stroke="'+ink+'" stroke-width="2"/><circle cx="60" cy="43" r="15" fill="#27654e"/>'+
    p('M58 42Q52 36 46 38Q48 46 58 47M62 42Q68 36 74 38Q72 46 62 47',paper,1.3)+
    p('M54 41H66L65 53H55Z',paper,1.3)+line('M54 39L66 38',2,paper)+line('M58 44V50M62 44V50',1)
   return doc(rect(15,66,11,14,ink)+rect(94,66,11,14,ink)+p('M5 16H115L110 70H10Z',green,5)+rect(2,4,116,14,ink)+line('M10 9H110',2,green)+line('M23 19V69M97 19V69',3)+seal,w,h,3)
  }
  if(id==='canalCondo'&&!bare&&!side){
   const garden=g(canalPlant(t,true),36,7,.55)+g(canalPlant(t,true),167,0,.68)
   return doc(garden+g(facade(id,t,false,false,3,false,style,null,choices),0,36),w,h+36,3)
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
 // Browsing groups are independent of the layers used for saving and collision.
 const signs=new Set(['streetPair','post','stop','yield','cycle','oneway','noPark','board','bus','signal','traffic'])
 const fences=new Set(['fence','chainFence','chainGap','woodFence','stoneFence'])
 const shelfGroup=({artId,id,layer})=>fences.has(artId||id)?'Fences':signs.has(artId||id)?'Signs':layer
 // Shared by both editor views. Fixed slots survive removal of neighboring sets.
 // Fixed IDs keep the original waterfront pieces editable across reloads.
 const skateLayout=[
  [178000,'skateBowl',7.1,7.35],[178001,'skateQuarter',15,12.14,270],
  // Leave a charged jump's landing distance before the building to the east.
  [178002,'skateQuarterNarrow',23.59,4.45],[178003,'skateKicker',16.475,4.45],
  [178004,'skateStairs',22.275,9.5],[178005,'skateBank',22.275,11.9],
  [178006,'skateHubba',22.275,7.93],[178007,'skateLedge',5.5,13],
  [178008,'skateRail',23.815,9.5]
 ]
 const playgrounds=[
  ...skateLayout.map(([slot,id,x,z,a=0])=>[slot,id,x-79.55,z+145.15,a,1/56]),
  [177000,'chessTable',5.86,-7.65,350,1/56],[177001,'dominoTable',7.12,-12.35,14,1/56],
  [175000,'playTower',110.1,-21.65],[175001,'swings',107.4,-10.4],[175002,'climber',113.7,-10.4],
  // 8th Avenue lot faces west.
  [175030,'swings',-6.186,63.935875,270,.016],[175031,'playTower',-5.33,70.30975,270],
  [175032,'bench',-2.762,64.0744375,270,.014]
 ].map(([fixtureSlot,artId,x,z,editAngle=0,fixtureScale=1/60])=>({
  id:'f1ed0000-0000-4000-8000-'+fixtureSlot.toString(16).padStart(12,'0'),
  layer:'Props',extra:true,tone:3,fixtureSlot,fixtureScale,artId,x,z,editAngle,r:defs[artId].r
 }))
 // Local offsets and half extents keep the area between swing supports open.
 const playFeet={
  soccerGoal:[[0,-60,108,3],[-108,-30,4,32],[108,-30,4,32]],
  skateRail:[[0,0,1.305*56,.036*56]],
  lotCourt:[-1,1].map(s=>[s*8.8*56,0,10,10]),
  chessTable:[[0,0,75,36]],dominoTable:[[0,0,75,36]],
  swings:[[-132,0,5.4,56],[132,0,5.4,56]],
  playTower:[[0,0,131,49],[81,115,30,70],[-81,73,28,30]],
  climber:[[0,0,72,72]]
 }
 return {architecturePresets,fixturePresets,storefrontPresets,blockLetters,shopDoors,antiques,antiqueDisplays,gnarlyBoard,sodaLights,blankShop,skateParts,cedarBoards,playgrounds,playFeet,shelfGroup,canalNumber,canalPlant,canalFace,fleet,building,rides,groundArt,propScale,facade,streets,scene,list,defs,colors,pen,g,wrap,times,doc,art,asset,chainGap,chainGapRatio}
})()

