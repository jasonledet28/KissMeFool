// Foot Rocker samples. Artwork is registered to the moving upper on the
// fourteen player drawings. Never modify the shared shoe or its laces.
// Shared print recipes. The cast uses the original canvas drawings without
// loading the player's fitting room, pose masks or equipped accessories.
function makeShoePrintCatalog(){
 const milk='#fff5da',sun='#ffcb3d',chili='#ec573c',blue='#2769ae',sea='#408d8c',pine='#195549',
  mint='#96dbbd',rust='#b04634',rose='#fc9cab',berry='#b53859',denim='#344f72',leaf='#7d9941',
  sky='#91c5de',lime='#bfdc51',gold='#dc8a30',lilac='#b7a4dc',plum='#633d72',night='#34314e',coal='#383638'
 const styles=[],collections={}
 function collection(name){
  const list=collections[name]=[]
  return (title,canvas,print,accent,paint,foxing=milk,sole=milk)=>{
   const id=title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
   const entry={id,name:title,collection:name,colors:[canvas,print,accent],paint,foxing,sole}
   styles.push(entry);list.push(entry)
  }
 }
 // Draw at the scale of the idle shoe. The heel seam crosses (34,85),
 // the smile is at (105,90), and the foxing starts around y=160.
 function printKit(g,{colors:[ground,a,b]}){
  g.lineJoin=g.lineCap='round'
  function shape(d,color=a){
   g.fillStyle=color;g.fill(new Path2D(d))
  }
  function pen(d,color=a,w=5){
   g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d))
  }
  function dot(x,y,r,color=a){
   g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=color;g.fill()
  }
  function at(x,y,draw,angle=0,scale=1){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);draw();g.restore()
  }
  function repeat(dx,dy,draw,offset=.5){
   for(let j=-2;j*dy<280;j++)for(let i=-2;i*dx<300;i++)
    at(i*dx+(j%2?offset*dx:0),j*dy,()=>draw((i+j)&1))
  }
  function petal(n,r,s,color=a){
   for(let i=0;i<n;i++)at(0,0,()=>dot(0,-r,s,color),i*2*Math.PI/n)
  }
  const star='M0 -17L4 -5L18 -5L7 3L11 16L0 8L-12 16L-8 2L-18 -5L-5 -6Z'
  const heart='M0 14C-5 9 -22 -3 -13 -11Q-6 -17 0 -7Q7 -18 14 -10C21 -4 8 8 0 14Z'
  const spark='M0 -18Q2 -2 14 0Q2 1 0 17Q-2 1 -14 0Q-1 -2 0 -18'
  return {shape,pen,dot,at,repeat,petal,a,b,ground,star,heart,spark}
 }

 const city=collection('Brooklyn')
 city('Borough Lights',night,sky,sun,({shape,dot,pen,a,b})=>{
  dot(39,62,30,b)
  shape('M-30 96H14V112H29V82H49V110H62V70H78V111H121V101H153V132H220V260H-30Z')
  pen('M70 76V57',a,4)
  for(let x=0;x<170;x+=12)for(let y=116;y<185;y+=15)if((x+y)%7>2)pen('M'+x+' '+y+'v5',night,5)
 },sun)
 city('Taxi Check',sun,coal,milk,({shape,at,a,b})=>{
  at(0,116,()=>{shape('M-70 -20H270V20H-70Z',b)
   for(let i=-3;i<14;i++)at(i*20,i%2?-20:0,()=>shape('M0 0H20V20H0Z'))},-.32)
 },coal)
 city('Crosstown',milk,blue,chili,({pen,dot,a,b})=>{
  pen('M-10 23H24L70 70V113L150 194',a,13);pen('M6 190V154L53 107V54L139 -22',b,13)
  for(const [x,y,c] of [[26,25,a],[53,112,b],[53,53,coal],[90,131,a],[9,151,b]]){dot(x,y,9,c);dot(x,y,4,milk)}
 },blue)
 city('Roof Tank',sky,denim,milk,({shape,pen,dot,a,b})=>{
  dot(72,58,26,b);shape('M18 65L49 39L81 65ZM25 70H74V112H25ZM-40 143H85V131H220V240H-40Z')
  pen('M31 106V149M68 106V149M31 142L68 111M31 111L68 142');pen('M31 81H68M31 101H68',sky,3)
 })
 city('Coney Ride',rose,berry,milk,({at,pen,dot,a,b})=>{
  at(48,98,()=>{
   pen('M-61 0A61 61 0 1 0 61 0A61 61 0 1 0 -61 0');pen('M-24 80L0 0L29 80',a,8)
   for(let i=0;i<12;i++)at(0,0,()=>{pen('M0 0V-62',a,3);dot(0,-61,10,i%2?b:sun)},i*Math.PI/6)
   dot(0,0,13,sun)
  })
 },berry)
 city('Bridge Walk',blue,milk,sky,({shape,pen,a,b})=>{
  shape('M-50 146L240 120V230H-50Z',b)
  pen('M39 148V50H64V143M-20 104Q13 102 39 50M64 50Q103 122 216 109',a,7)
  pen('M-30 136L210 115M14 95V131M26 82V130M77 70V124M98 89V122',a,4)
 },sky)
 city('Corner Slice',milk,chili,gold,({repeat,at,shape,pen,dot,a,b})=>repeat(46,48,j=>{
  at(9,4,()=>{shape('M-15 -11Q-1 -17 15 -11L0 17Z',b);pen('M-15 -11Q0 -18 15 -11',a,6);dot(-5,-5,4);dot(3,4,3)},j?.4:-.6)
 }),chili)
 city('Brickwork',rust,milk,rose,({repeat,shape,pen,b})=>repeat(48,24,j=>{
  if(j)shape('M0 0H48V24H0Z',b)
  pen('M0 24V0H48',milk,3)
 }))
 city('Subway Glow',pine,mint,sun,({dot,pen,a,b})=>{
  pen('M-15 142L161 17M-8 164L168 39',a,9);dot(54,105,26,b)
  pen('M43 111L54 90L65 111M48 104H60',pine,5)
 },mint)
 city('Bagel Run',denim,gold,milk,({repeat,dot,pen,ground,b})=>repeat(46,44,()=>{
  dot(0,0,17);dot(0,0,6,ground);pen('M0 -11h1M-9 -5v2M9 6h1M-4 11h1M10 -6v2',b,3)
 }))
 city('Crosswalk',coal,milk,sun,({at,shape,pen,b})=>at(0,96,()=>{
  for(let i=-4;i<12;i++)at(i*27,0,()=>shape('M0 -38H16V38H0Z'))
  pen('M-50 53H250M-50 -53H250',b)
 },.34),sun)
 city('City Steps',lilac,plum,rose,({pen,a,b})=>{
  const d='M-29 160H9V132H36V103H64V76H92V48H120V21H148V-9'
  pen(d,a,36);pen(d,b,12)
 },plum)
 city('Fire Escape',gold,coal,sun,({repeat,pen,a,b})=>repeat(64,65,()=>{
  pen('M0 0H65V-20H0L61 46M0 -16V-2M22 -16V-2M43 -16V-2',a,5)
  pen('M0 10L31 44',b)
 },0))
 city('Basketball City',chili,milk,coal,({dot,pen,a,b})=>{
  dot(52,90,46,b);dot(52,90,40,sun)
  pen('M52 49V131M12 90H92M24 58Q59 88 24 123M80 58Q46 89 80 123',b,5)
  pen('M-20 141L193 164M-36 25L138 45',a,7)
 },coal)
 city('Newsstand',milk,coal,rust,({at,repeat,shape,pen,b})=>at(0,0,()=>repeat(62,48,j=>{
  shape('M0 0H54V10H0Z');if(j)shape('M0 14H22V40H0Z',b)
  pen('M28 17H55M28 26H55M28 36H50',coal,4)
 },0),-.2))
 city('Rainy Commute',sea,sky,milk,({repeat,at,pen,shape,a,b})=>repeat(56,49,j=>at(0,0,()=>{
  shape('M-20 0Q0 -35 20 0Z',j?b:sun);pen('M0 -18V13Q-5 21 -9 14M25 -8V-18',a,4)
 },.28)),sky)
 city('Pretzel Cart',berry,milk,sun,({repeat,pen,a,b})=>repeat(53,41,()=>{
  const d='M-9 12C24 -14 -22 -24 -19 -3C-15 20 13 20 19 -3C22 -24 -24 -14 9 12'
  pen(d,b,8);pen(d,a,3)
 }))
 city('Brownstone',rust,sun,night,({repeat,shape,pen,a,b})=>repeat(41,47,i=>{
  shape('M-12 16V-13Q0 -25 12 -13V16Z',i?a:b)
  pen('M0 -14V16M-12 0H12M-15 17H15',rust,4)
 },0),night)
 city('Park Pigeon',mint,denim,milk,({shape,dot,pen,a,b})=>{
  shape('M-5 130L16 93Q20 60 47 70Q48 40 68 50Q78 54 70 81Q92 128 37 131Z')
  shape('M19 108Q37 65 60 99Q53 121 19 108Z',b);dot(64,59,4,b)
  shape('M73 62L90 72L71 72Z',gold);pen('M34 132V145H47M55 130V141H68',gold)
 })
 city('Street Art',plum,mint,rose,({dot,pen,shape,star,a,b,at})=>{
  pen('M-6 99Q10 41 23 128L52 48L53 121L79 62L108 133L160 85',a,10)
  pen('M-16 174L163 111M30 141L27 164M88 136V145',b,8)
  at(40,30,()=>shape(star,b),.3,.8);dot(15,55,4,b);dot(71,98,6)
 },mint)

 const club=collection('Track Club')
 // Athletic color blocking, varsity stripes, race bibs and stitched trim.
 club('Home Team',pine,milk,sun,({shape,pen,b})=>{
  shape('M-30 0H32V240H-30Z');pen('M17 -20V230',b,10)
  pen('M46 82Q49 65 67 73Q85 81 48 112H73M84 75L94 68',milk,7)
 },pine)
 club('Match Point',milk,pine,lime,({shape,pen,b})=>{
  shape('M-35 5L213 185V265H-35Z');pen('M-30 15L212 192',b,11)
 },pine)
 club('Victory Lap',chili,milk,blue,({pen,a,b})=>{
  const d='M-25 164L84 42H180'
  pen(d,a,53);pen(d,b,28);pen(d,a,5)
 },blue)
 club('Grand Prix',blue,sun,chili,({at,shape,pen,b})=>{
  at(47,0,()=>{shape('M0 -40H26V260H0Z');pen('M34 -10V260',b,7)},.15)
 },chili)
 club('Relay',mint,night,rose,({shape,b})=>{
  shape('M-10 -20H100L50 80L186 44L99 220H-10Z')
  shape('M-10 80L45 114L156 -15L79 141L-10 188Z',b)
 },night)
 club('Starting Line',coal,chili,milk,({pen,a,b})=>{
  for(let i=0;i<3;i++)pen('M-20 '+(66+i*24)+'l230 -43',i===1?b:a,14)
 },chili)
 club('Double Play',sky,milk,blue,({shape,pen,b})=>{
  shape('M-12 0H240V63H-12ZM-20 123H210V250H-20Z');pen('M-10 57H220M-10 129H230',b,8)
 },blue)
 club('Sideline',berry,sun,rose,({shape,pen,b})=>{
  shape('M-10 124L69 7L120 1L-10 185Z');pen('M-10 210L163 -12',b,7)
 },berry)
 club('Breakaway',milk,chili,denim,({shape,b})=>{
  shape('M0 45L45 56L137 12L39 104Z');shape('M-17 91L39 113L146 63L33 161Z',b)
 },denim)
 club('Backcourt',denim,sky,milk,({dot,pen,b})=>{
  dot(117,103,67);pen('M50 -10V126Q48 158 94 164H207M29 -5V260',b,6)
 },sky)
 club('Goal Line',leaf,milk,pine,({pen,a,b})=>{
  for(let i=-1;i<8;i++)pen('M'+(i*50)+' -40v325',b,26)
  pen('M73 -8V240M38 98A35 35 0 1 0 108 98A35 35 0 1 0 38 98',a,4)
 },pine)
 club('Captain',gold,coal,milk,({shape,at,star,b})=>{
  shape('M-30 -10H68V260H-30Z')
  for(let i=0;i<3;i++)at(41,48+i*44,()=>shape(star,b),.12,.88)
 },coal)
 club('Sprint',night,lime,sea,({shape,b})=>{
  shape('M-35 173L19 61L109 42L7 199Z',b)
  shape('M0 132L58 39H90L45 102H70L6 183L27 128Z')
 },lime,night)
 club('Rally Red',rust,milk,sky,({pen,b})=>{
  pen('M-10 57L49 104L132 43',milk,25);pen('M-10 89L48 134L132 73',b,13)
 },sky)
 club('Court Clay',rose,rust,milk,({shape,pen,b})=>{
  shape('M-12 2V210H110Q11 125 77 -21Z');pen('M66 19Q27 99 94 185',b,8)
 },rust)
 club('Pinstripe',milk,blue,berry,({repeat,pen,b})=>{
  repeat(16,140,()=>pen('M0 0V141',blue,3),0)
  pen('M-20 29H151M-12 143L201 179',b,14)
 },blue)
 club('Half Time',plum,sun,lilac,({shape,pen,b})=>{
  shape('M-24 90H220V230H-24Z');pen('M-20 71H180M-20 111H180',b,10)
 },plum)
 club('Finish Flag',chili,coal,milk,({repeat,shape,b})=>{
  shape('M-10 60H200V120H-10Z',b)
  for(let i=0;i<9;i++)shape('M'+i*20+' 80h20v20h-20Z',i%2?b:coal)
  repeat(40,240,()=>shape('M20 60H40V80H20ZM20 100H40V120H20Z'))
 },coal)
 club('Seventh Inning',denim,milk,chili,({pen,a,b})=>{
  const d='M37 42H79L44 123';pen(d,b,24);pen(d,a,12)
  pen('M-8 160L138 118',a,8)
 },chili)
 club('Track Meet',sea,mint,night,({shape,pen,b})=>{
  shape('M-35 -30L95 83L-19 204Z');pen('M-21 1L68 84L-17 172',b,11)
 },night)

 const garden=collection('Outdoors')
 garden('Sunflower',pine,sun,coal,({at,petal,dot,pen,b})=>{
  pen('M52 87Q40 112 69 183',mint,9)
  at(51,78,()=>{petal(11,25,12);dot(0,0,22,b);dot(3,-3,5,sun)})
 })
 garden('Cherry Pick',milk,berry,pine,({repeat,pen,dot,b})=>repeat(55,47,j=>{
  pen('M-11 6Q-4 -5 -2 -17L10 7M-1 -16L11 -12',b,4);dot(-11,8,9);dot(10,7,9,j?chili:berry)
 }),berry)
 garden('Daisy Chain',sky,milk,gold,({repeat,petal,dot,b})=>repeat(39,38,()=>{petal(6,10,6);dot(0,0,6,b)}))
 garden('Wild Tulip',rose,berry,pine,({shape,pen,repeat,b})=>repeat(48,72,()=>{
  pen('M0 -1V35M0 21L12 10M0 27L-12 16',b,5)
  shape('M-15 -20L-6 -12L0 -25L8 -12L15 -21Q18 6 0 6Q-19 6 -15 -20')
 }),pine)
 garden('Strawberry',mint,chili,pine,({repeat,shape,dot,b})=>repeat(42,46,()=>{
  shape('M-13 -9Q0 -17 13 -9Q18 1 0 16Q-19 2 -13 -9Z')
  shape('M-14 -13L-4 -12L0 -19L3 -12L13 -13L3 -5L-3 -5Z',b)
  dot(-5,-1,2,milk);dot(5,-1,2,milk);dot(0,6,2,milk)
 }))
 garden('Ivy League',leaf,milk,pine,({repeat,shape,pen,b})=>repeat(42,40,()=>{
  pen('M0 -20V20',b,3);shape('M0 6Q0 -12 17 -12Q17 2 0 6M0 -3Q-1 -19 -16 -18Q-17 -5 0 -3')
 },0),pine)
 garden('Butterfly',blue,lilac,rose,({at,shape,dot,pen,b})=>at(49,93,()=>{
  for(const side of [-1,1])at(0,0,()=>{
   shape('M0 0C-46 -92 -61 5 -20 3C-49 39 -6 55 0 0')
   dot(-24,-19,9,b);dot(-16,18,6,milk)
  },side<0?Math.PI:0)
  pen('M0 -18V20M0 -17L-8 -29M0 -17L8 -30',milk,4)
 },-.25))
 garden('Mountain Pass',sea,milk,pine,({shape,dot,b})=>{
  dot(49,61,27,sun);shape('M-25 169L67 51L110 117L129 96L235 214H-25Z',b)
  shape('M34 94L67 51L90 86L73 80L58 95L52 85Z')
 },pine)
 garden('Ocean Swell',denim,milk,sky,({repeat,pen,b})=>repeat(58,31,()=>{
  pen('M0 8Q28 -18 58 8',sky,12);pen('M0 8Q28 -18 58 8',milk,4)
 }),sky)
 garden('Fall Leaves',rust,sun,rose,({repeat,at,shape,pen,a,b})=>repeat(39,43,j=>at(0,0,()=>{
  shape('M0 -18Q24 0 0 16Q-22 0 0 -18',j?a:b);pen('M0 -3V22',rust,3)
 },j?.55:-.55)),gold)
 garden('Cloud Drift',sky,milk,blue,({repeat,dot,shape,b})=>repeat(69,44,()=>{
  dot(-13,0,10);dot(0,-6,13);dot(14,0,10);shape('M-12 10V0H14V10Z')
  shape('M-13 16L-4 12H19L11 16Z',b)
 }))
 garden('Daybreak',gold,chili,milk,({dot,pen,b})=>{
  dot(51,103,49);dot(51,103,36,sun)
  for(let i=0;i<4;i++)pen('M-10 '+(104+i*15)+'h214',b,7)
 },chili)
 garden('Rainforest',pine,lime,sea,({repeat,pen,b})=>repeat(59,60,()=>{
  pen('M0 -30V31',b)
  for(let y=-24;y<28;y+=13)pen('M-22 '+y+'l22 16l22 -16',lime,6)
 },0),sea)
 garden('Lucky Clover',mint,pine,milk,({repeat,petal,dot,b})=>repeat(42,41,()=>{petal(4,10,8);dot(0,0,5,b)}),pine)
 garden('Blueberry',lilac,plum,blue,({repeat,dot,shape,b})=>repeat(48,50,()=>{
  shape('M0 -8Q7 -25 20 -17Q20 -6 0 -8Z',pine);dot(-10,0,10);dot(10,3,11,b);dot(0,13,9)
  dot(-13,-5,3,milk);dot(7,-2,3,milk);dot(-4,9,3,milk)
 }))
 garden('Campfire',night,gold,chili,({shape,pen,dot,b})=>{
  shape('M43 129Q0 119 21 60L34 78Q55 59 48 28Q86 54 79 98Q75 129 43 129Z',b)
  shape('M41 128Q25 105 53 73Q52 94 63 101Q65 123 41 128');dot(17,29,5);dot(75,38,3)
  pen('M16 151L79 134M18 136L80 151',milk,6)
 },gold)
 garden('Evergreen',milk,sea,pine,({repeat,shape,a,b})=>repeat(46,54,j=>{
  shape('M0 -27L16 1H9L20 17H4V25H-4V17H-20L-10 1H-16Z',j?a:b)
 }),pine)
 garden('Coral Reef',blue,rose,milk,({repeat,shape,dot,a,b})=>repeat(54,44,j=>{
  shape('M-15 0Q0 -20 16 0Q0 20 -15 0L-23 9V-9Z',j?a:b);dot(7,0,3,blue);dot(20,-14,3,milk)
 }))
 garden('Honeycomb',sun,gold,milk,({repeat,pen,b})=>repeat(38,33,()=>{
  pen('M-19 -11L0 -22L19 -11V11L0 22L-19 11Z',milk,4);pen('M-12 5V-7L0 -13',gold,4)
 }),gold)
 garden('Rose Garden',berry,rose,mint,({repeat,pen,dot,b})=>repeat(52,49,()=>{
  dot(0,0,17);pen('M0 0C-3 -7 11 -7 9 1C7 14 -19 9 -9 -6',berry,4)
  pen('M11 13L20 15M-13 -12L-19 -17',b,7)
 }),berry)

 const press=collection('Patterns')
 press('Checkerboard',coal,milk,sun,({repeat,shape})=>repeat(48,24,()=>shape('M0 0H24V24H0Z')),sun)
 press('Gingham',milk,rose,berry,({repeat,shape,b})=>repeat(36,36,()=>{
  shape('M0 0H36V18H18V36H0Z');shape('M0 0H18V18H0Z',b)
 },0))
 press('Leopard',gold,coal,milk,({repeat,at,pen,dot,b})=>repeat(45,37,j=>at(0,0,()=>{
  dot(1,1,11,b);pen('M-9 4Q-14 -10 -1 -10M9 -5Q15 10 1 11',coal,6);dot(20,13,4)
 },j?1.2:-.33)),coal)
 press('Tiger',chili,coal,milk,({repeat,shape,b})=>repeat(101,43,i=>{
  shape('M-51 -13L43 0L-51 6L7 21L-51 15Z',i?coal:b)
 }),coal)
 press('Candy Cane',milk,chili,rose,({at,repeat,shape,b})=>at(0,0,()=>repeat(52,70,()=>{
  shape('M0 0H20V71H0Z');shape('M26 0H34V70H26Z',b)
 },0),.42),chili)
 press('Pool Tiles',blue,sky,milk,({repeat,shape,b})=>repeat(34,34,j=>{
  shape('M-16 -16H16V16H-16Z');shape('M-16 16L16 -16V16Z',j?blue:b)
 },0))
 press('Tartan',pine,sun,sea,({repeat,pen,b})=>repeat(54,54,()=>{
  pen('M0 0H54M0 0V54',b,19);pen('M24 0V54M0 24H54',sun,3);pen('M5 0V54M0 5H54',night,4)
 },0),pine)
 press('Marbles',plum,lilac,rose,({repeat,dot,a,b})=>repeat(38,33,j=>{dot(0,0,12,j?a:b);dot(11,-16,4,milk)}))
 press('Argyle',denim,sky,milk,({repeat,pen,shape,a,b})=>repeat(42,54,()=>{
  shape('M-21 0L0 -27L21 0L0 27Z');pen('M0 0L21 27L42 0L21 -27Z',b,3)
 },0),denim)
 press('Quilt Club',milk,berry,pine,({repeat,shape,a,b})=>repeat(40,40,j=>{
  shape('M-20 -20H20L-20 20Z',j?a:b);shape('M20 20V0H0V20Z',j?gold:sky)
 },0))
 press('Zebra',milk,coal,milk,({at,repeat,shape})=>at(0,0,()=>repeat(41,76,()=>{
  shape('M0 0C36 8 -16 68 0 76H19C4 48 46 9 19 0Z')
 },0),.19),coal)
 press('Confetti',rose,blue,sun,({repeat,pen,dot,b})=>repeat(53,45,j=>{
  pen('M-13 -13L0 -4M8 8L18 2');pen('M-16 15L-5 11',b,8);dot(17,-15,5,milk)
 }))
 press('Blueprint',blue,milk,sky,({repeat,pen,b})=>repeat(42,42,()=>{
  pen('M0 0V42H42M21 0V42M0 21H42',b,2);pen('M0 0V42H42',milk,3)
 },0),blue)
 press('Houndstooth',coal,milk,rose,({repeat,shape})=>repeat(46,46,()=>{
  shape('M-23 -23L-12 -12H11V11L23 23L0 12L-12 23V11L-23 0L-12 0Z')
 },0),rose)
 press('Paper Fans',rust,rose,milk,({repeat,pen,b})=>repeat(58,30,()=>{
  pen('M-28 12A28 28 0 1 1 28 12M-13 12A13 13 0 1 1 13 12',rose,8)
  pen('M-6 9A6 6 0 1 1 6 9',b,5)
 }))
 press('Domino',night,milk,night,({repeat,dot,shape,b})=>repeat(39,55,j=>{
  shape('M-15 -23H15V23H-15Z')
  for(const i of [-1,1]){dot(i*6,i*16,4,b);dot(-i*6,i*7,4,b)}
  if(j)dot(0,0,4,b)
 }))
 press('Bubbles',sea,mint,milk,({repeat,pen,dot,b})=>repeat(58,46,()=>{
  dot(0,0,20);dot(0,0,14,sea);dot(25,15,8,b);pen('M-9 -2Q-8 -8 -2 -9',b,4)
 }))
 press('Kite String',sun,denim,chili,({repeat,shape,pen,b})=>repeat(42,57,()=>{
  shape('M-17 0L0 -23L17 0L0 21Z');shape('M0 -23L17 0H-17L0 21Z',b);pen('M0 19L-6 24L0 30',denim,3)
 }),denim)
 press('Rope Trick',lilac,plum,milk,({repeat,pen,b})=>repeat(58,26,j=>{
  pen('M0 0C16 -33 37 33 58 0',j?b:plum,9)
 },0))
 press('Sprinkles',milk,blue,berry,({repeat,pen,b})=>repeat(44,38,()=>{
  pen('M-16 -12L-9 -6M0 11L9 5',blue,5);pen('M13 -14L9 -8M-14 8V14',b,6);pen('M0 -8L3 -4',gold,6)
 }),berry)

 const lights=collection('After Dark')
 lights('Shooting Star',blue,milk,sun,({shape,star,at,pen,b})=>{
  for(let i=0;i<3;i++)pen('M-25 '+(105+i*21)+'l90 -64',[chili,b,mint][i],15)
  at(59,63,()=>shape(star),.24,1.5)
 },sun)
 lights('Blackout',coal,night,milk,({pen,b})=>pen('M23 -22L32 220M115 -12L128 63',b,4),coal,coal)
 lights('Aurora',night,mint,lilac,({at,pen,b})=>{
  for(let i=0;i<4;i++)at(-20,i*16,()=>pen('M0 98Q46 100 60 45T180 28',[b,sea,mint,sky][i],16))
 },mint)
 lights('Satellite',lilac,night,rose,({dot,pen,b})=>{
  dot(48,89,31);pen('M15 88Q-16 145 85 82L91 68L78 63',b,10)
  dot(28,34,8,milk);dot(74,140,6)
 })
 lights('Lunar Loop',night,sun,milk,({repeat,dot,b,spark,shape})=>repeat(58,51,()=>{
  dot(0,0,17);dot(7,-6,15,night);shape('M20 1L24 -7L28 1L24 9Z',b)
 }))
 lights('Sparkler',berry,rose,sun,({repeat,shape,at,spark,b})=>repeat(43,44,()=>{
  shape(spark);at(19,9,()=>shape(spark,b),.2,.5)
 }),rose)
 lights('Neon Bolt',sky,night,lime,({shape,pen,b})=>{
  const bolt='M55 29H89L51 80H76L10 159L36 100H8Z'
  pen(bolt,night,14);shape(bolt,b)
 },night)
 lights('Love Notes',chili,milk,rose,({repeat,shape,heart,a,b})=>repeat(43,38,j=>shape(heart,j?a:b)))
 lights('Night Owl',plum,milk,gold,({shape,dot,b})=>{
  shape('M13 54L27 66Q45 55 61 66L80 55L75 110Q48 163 16 110Z')
  for(const x of [31,60]){dot(x,87,14,b);dot(x,86,7,night)}
  shape('M38 101H54L46 111Z',night)
 })
 lights('Fireworks',denim,chili,sun,({repeat,at,pen,dot,a,b})=>repeat(69,65,j=>{
  for(let i=0;i<9;i++)at(0,0,()=>pen('M0 11V27',i%2?a:b,5),i*Math.PI*2/9)
  dot(0,0,5,milk)
 }))
 lights('Disco Floor',coal,lilac,rose,({repeat,shape,a,b})=>repeat(23,23,j=>shape('M0 0H19V19H0Z',j?a:b),0),coal)
 lights('Lucky 8',mint,coal,milk,({dot,b})=>{
  dot(48,91,37);dot(48,91,26,b);for(const y of [81,101]){dot(48,y,12);dot(48,y,5,b)}
 },coal)
 lights('Equalizer',night,sky,sun,({repeat,shape,a,b})=>repeat(96,160,()=>{
  for(let i=0;i<6;i++)for(let j=0;j<[4,7,9,5,8,6][i];j++)
   shape('M'+(i*16)+' '+(142-j*13)+'h12v10h-12Z',j>6?chili:j>3?b:a)
 },0),night)
 lights('Vinyl',chili,night,milk,({repeat,dot,b})=>repeat(58,53,()=>{
  dot(0,0,24);dot(0,0,17,denim);dot(0,0,14);dot(0,0,9,b);dot(0,0,3)
 }),night)
 lights('Bat Signal',sun,night,sun,({repeat,shape})=>repeat(59,38,()=>{
  shape('M-26 -13L-6 -4L-4 -12L0 -8L5 -12L7 -4L26 -13L17 5Q7 2 0 14Q-6 3 -17 5Z')
 }),night)
 lights('Comet Tail',pine,mint,milk,({repeat,pen,dot,a,b})=>repeat(51,38,j=>{
  pen('M-6 4L18 -14',a,5);dot(-6,4,8,j?a:b)
 }))
 lights('Purple Haze',plum,lilac,rose,({repeat,shape,b})=>repeat(58,52,j=>{
  shape('M-18 -6Q-8 -34 6 -6Q33 -9 18 12H-12Q-31 10 -18 -6',j?b:lilac)
 }))
 lights('Lanterns',night,chili,sun,({repeat,shape,pen,b})=>repeat(49,60,()=>{
  pen('M0 -49V27',b,3);shape('M-9 -15Q-25 0 -9 15H9Q24 0 9 -15Z')
  pen('M-9 -15H9M-9 15H9M-5 0H5',b,4)
 }))
 lights('Midnight Run',denim,mint,lime,({pen,b})=>{
  pen('M-31 97H14L27 66L46 135L64 47L80 100H214',mint,9)
  pen('M-12 157L242 182',b,14)
 },mint,night)
 lights('Stargazer',night,milk,sky,({dot,pen,b})=>{
  pen('M15 23L68 57L25 110L65 144L81 116L25 110L15 23',b,3)
  for(const [x,y] of [[15,23],[68,57],[25,110],[65,144],[81,116],[132,32],[34,77],[143,154]])dot(x,y,6)
 },sky)

 return {styles,collections,printKit}
}

globalThis.DESIGNER_SHOES=(()=>{
 const {styles,collections,printKit}=makeShoePrintCatalog()
 // Foxing stripe and lower band y at x=85, then axes of the quarter
 // panel in the source. Its origin travels with the yellow smile patch.
 const panels={
  s1_f1:[244,282,.95,-.20,.16,1.21],s1_f2:[221,257,1,-.10,.08,1.1],
  s1_f3:[204,237,1,-.04,.04,1.04],s1_f4:[199,231,1,-.02,.02,1.01],
  s3_f5:[190,219,1,0,0,1],s3_f4:[171,201,.98,.1,-.13,.95],
  s3_f3:[162,192,.91,.19,-.21,.93],s3_f2:[150,179,.87,.24,-.26,.88],
  s3_f1:[131,155,.74,.32,-.25,.78],jump:[136,159,.74,.32,-.25,.78],
  s2_f1:[188,218,.91,.14,-.14,.91],s2_f2:[191,220,.95,.12,-.11,.94],
  s2_f3:[188,219,.97,.09,-.08,.96],s2_f4:[192,221,.98,.04,-.04,.98]
 }
 // Flood from inside each panel. The three regions stop at the drawn seams
 // and leave the laces, patch, stitching, eyelets and tread untouched.
 const masks=new WeakMap()
 function regions(im,g,[stripe,rubber],[x,y]){
  if(masks.has(im))return masks.get(im)
  const {width:w,height:h}=im,data=g.getImageData(0,0,w,h).data,seen=new Uint8Array(w*h)
  function fill(x,y){
   const cells=[]
   function visit(k){
    if(seen[k]||data[4*k+2]<125||data[4*k+3]<195)return
    cells.push(k);seen[k]=1
   }
   visit(y*w+x)
   for(const k of cells){
    if(cells.length>21500)return []
    visit(k-1);visit(k+1);visit(k+w);visit(k-w)
   }
   return cells
  }
  const result=[fill(x-36,y-18),fill(85,stripe),fill(85,rubber)]
  masks.set(im,result)
  return result
 }
 function canvas(im){
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height
  return c
 }
 function decorate(frame,base,style,lace){
  if(!panels[frame]||!style)return base
  const out=canvas(base),g=out.getContext('2d',{willReadFrequently:true})
  g.drawImage(base,0,0)
  const masks=regions(base,g,panels[frame],fittingArt.smilePatches[frame])
  const print=canvas(base),brush=print.getContext('2d',{willReadFrequently:true})
  const {width:w,height:h}=out
  brush.fillStyle=style.colors[0];brush.fillRect(0,0,w,h)
  const [,,a,b,c,d]=panels[frame],[x,y]=fittingArt.smilePatches[frame]
  brush.translate(x,y);brush.transform(a,b,c,d,0,0);brush.translate(-105,-90)
  style.paint(printKit(brush,style))
  if(lace){g.clearRect(0,0,w,h);g.drawImage(globalThis.DESIGNER_LACES.dye(frame,base,lace),0,0)}
  const pixels=g.getImageData(0,0,w,h),data=pixels.data
  const printRGB=brush.getImageData(0,0,w,h).data
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  // Keep shadows and paper grain. The original ink edges define coverage.
  for(const [i,ink] of [null,rgb(style.foxing),rgb(style.sole)].entries()){
   for(const k of masks[i]){
    const p=k*4,grain=data[p]/255
    for(let j=0;j<3;j++)data[p+j]=grain*(ink?ink[j]:printRGB[p+j])
   }
  }
  g.putImageData(pixels,0,0)
  return out
 }
 return {styles,collections,decorate}
})()
