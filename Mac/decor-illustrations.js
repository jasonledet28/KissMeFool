// The drawing is the hit target. Each illustration uses an existing furniture
// series key. Color, focus and motion are applied by the shared tray controls.
const decorRoomArt=(()=>{
 const ink='#352735',oak='#b66c44',honey='#eea757',cream='#fff2ca',paper='#fffaf1',
       coral='#ee674e',pink='#ffabb1',gold='#ffd456',jade='#238976',mint='#98d9b7',
       blue='#5d9ccb',sky='#afe1ee',plum='#79578b',lilac='#c7b4e8',gray='#869299'
 const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
 const line=d=>p('none',d)
 const oval=(fill,x,y,rx,ry=rx)=>'<ellipse fill="'+fill+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"/>'
 const box=(fill,x,y,w,h,r=3)=>'<rect fill="'+fill+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'
 const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
 const woodenFeet=p(oak,'M23 80L21 93H28L34 81M66 80L72 93H79L77 80')
 const boards=line('M0 74Q147 73 300 74M0 81H300M0 97H300M35 81L20 110M110 81L104 110M196 81L199 110M271 81L287 110')
 const rooms={}
 function room(name,wall,trim,background,drawings){
  const svg='<svg class="nook" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="'+trim+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+background+'</svg>'
  const controls=drawings.map(([series,label,art,x=68,y=22])=>{
   const rays='<path class="rays" transform="translate('+x+' '+y+')'+(name==='Living room'?'':' scale(.68)')+'" d="M0 0l-5-6M9-3l1-8M18 0l6-6"/>'
   return '<button aria-label="'+label+'" title="'+label+'" data-series="'+series+'" aria-controls="decorFurniture">'+
    '<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+art+rays+'</svg></button>'
  })
  rooms[name]={wall,html:svg+controls.join('')}
 }

 room('Living room','#d8efe1','#80af9c',`
  <!-- Painted planks and the treehouse porthole -->
  <path d="M0 19Q146 17 300 20M0 42Q168 44 300 41M0 67L300 66M20 0L19 74 0 94M279 0L281 74 300 94M20 74H281"/>
  <path d="M2 94Q146 92 298 94M70 74L52 110M115 74L108 110M189 74L197 110M235 74L250 110"/>
  <path fill="#fff6cc" d="M130 26C129 0 170-1 171 24S131 54 130 26Z"/>
  <path fill="#a8dfdf" d="M135 25C135 6 165 6 166 24S135 46 135 25Z"/>
  <path d="M151 10L150 40M135 25H166M31 9l5 1m43 16q8-4 14 0m113-15h7m57 18h-6M94 52l9-1"/>
  <path fill="#fff8df" d="M125 42Q152 41 176 42V46H125Z"/>
  <path fill="#f4d793" stroke="#c29660" d="M66 92Q68 81 151 81T235 92Q235 104 153 104T66 92Z"/>
  <path stroke="#fff6cc" d="M77 92Q79 85 150 85T224 92Q220 100 151 100T77 92Z"/>
 `,[
  ['Soft Seats','Soft seats',`
  <path fill="#834935" d="M28 81L27 93H34L38 82M68 83L72 94H79L78 80"/>
  <path fill="#ec7759" d="M23 68Q17 47 21 34C24 20 78 17 83 35Q87 49 81 68L80 81Q51 87 25 81Z"/>
  <path fill="#ffac80" d="M28 59Q25 44 30 36C36 29 70 27 75 35Q79 39 75 59Z"/>
  <path fill="#ffdf68" d="M35 42Q45 43 56 38L61 57Q52 61 40 61Z"/>
  <path d="M48 54Q37 49 43 46Q45 45 47 47Q49 42 52 45Q55 48 48 54Z" fill="#ea654a" stroke-width="1.6"/>
  <path fill="#d95542" d="M15 68C4 57 16 46 27 53Q34 56 32 72L72 71Q70 51 81 50C95 47 98 62 89 67L87 81Q54 88 18 83Z"/>
  <path fill="#ff9b68" d="M32 70Q30 60 37 59Q55 57 68 59Q74 60 72 71Q51 74 32 70Z"/>
  <path d="M16 66l9 1m55-1 9-1" fill="none"/>
 `,72,19],
  ['Parlor Tables','Tables',`
  <path fill="#269886" d="M42 66Q48 82 35 85C12 88 23 96 51 95Q82 94 73 87C64 83 54 89 58 65Z"/>
  <path fill="#f3b04f" d="M10 60V66C16 78 86 76 90 65V59Z"/>
  <path fill="#fff2c7" d="M10 60C11 47 91 48 90 59S10 73 10 60Z"/>
  <path d="M47 76Q49 85 43 87M22 59Q27 56 34 57" fill="none"/>
 `,73,46],
  ['Brownstone','Cabinet and books',`
  <path fill="#834935" d="M23 74L21 91H27L32 76M69 75L74 92H80L79 74"/>
  <path fill="#289884" d="M18 40L82 39 81 81Q51 83 19 80Z"/>
  <path fill="#97d7b7" d="M23 46H77V61Q50 63 23 61Z"/>
  <path fill="#ffce56" d="M46 53C46 47 55 48 54 53S46 58 46 53Z"/>
  <path fill="#684331" d="M25 65H76V77H25Z"/>
  <path fill="#f9b454" d="M30 71L58 70 59 77 30 76Z"/>
  <path fill="#80c6d6" d="M39 65H68V71H39Z"/>
  <path fill="#d88b43" d="M14 35L85 34 87 42Q53 45 13 43Z"/>
  <path fill="#fa8364" d="M39 27H71V34H39Z"/>
  <path fill="#fff2c7" d="M33 20L64 21 63 27 32 26Z"/>
 `,69,20],
 ])

 // A sleepy moon over the drawers, dressing table and packed cases.
 room('Bedroom','#f1e6fb','#b19cbf',
  line('M0 43H300M0 50H300')+boards+
  p('#fff5c4','M91 7C65 7 74 39 96 29Q82 26 91 7Z')+
  line('M106 17v8m-4-4h8M207 8v10m-4-5h8M21 25v6m-3-3h6M278 13v7m-3-4h6'),[
  ['Bedroom Chests','Chests of drawers',woodenFeet+
   box(oak,19,32,62,52)+p(honey,'M14 27Q50 25 86 27V35H14Z')+
   [pink,cream,coral].map((color,i)=>box(color,23,36+i*15,54,14)+oval(gold,38,43+i*15,2.3)+oval(gold,62,43+i*15,2.3)).join('')],
  ['Dressing Room','Dressing tables and jewelry',oval(gold,50,43,23,24)+oval(sky,50,43,18,19)+
   line('M39 43l9-10m-5 14 12-13')+p(oak,'M18 65L15 93H21L28 65M72 65L79 93H85L82 65')+
   box(pink,12,58,76,14,4)+box(cream,32,58,36,14)+oval(gold,50,65,2.5)+
   p(jade,'M36 84V94H41L43 85M57 85L59 94H64V84')+box(mint,31,76,38,10,5),74,26],
  ['Left luggage','Suitcases and bags',line('M36 38V30Q36 25 41 25H54Q60 25 60 30V38')+
   box(blue,17,36,63,25,6)+p(cream,'M27 36V61H33V36ZM62 36V61H68V36Z')+
   box(honey,9,61,82,31,7)+line('M10 73H90')+box(cream,19,64,8,15)+box(cream,72,64,8,15)+
   box(oak,40,70,20,7)+oval(coral,48,48,6),71,30]
 ])

 room('Shelves','#fff0cf','#d4ad74',
  repeat(14,i=>line('M'+(7+22*i)+' 0v74'))+boards+
  box('#fffcdf',82,8,32,23)+p('#e6b483','M86 27L96 16 102 23 106 19 111 27Z')+
  line('M195 0V18')+p('#f9cf76','M184 28Q194 7 207 28Z'),[
  ['Hall & Landing','Hall storage and cubbies',woodenFeet+box(honey,14,36,72,49)+
   box(oak,19,41,62,39)+line('M19 60H81M50 42V79')+
   box(mint,21,48,26,12)+box(gold,53,65,26,14)+line('M30 52h7M62 70h7')+
   p(paper,'M56 58V45H76V58ZM56 45L66 53 76 45')+box(coral,23,71,22,7),65,30],
  ['Reading Room','Bookcases and reading',box(oak,18,24,64,68)+box(honey,14,20,72,8)+
   box(cream,23,31,54,54,1)+
   [jade,coral,blue,gold].map((c,i)=>box(c,25+i*10,34+i%2*4,10,24-i%2*4,1)).join('')+
   p(mint,'M67 36L73 34 78 55 72 57Z')+box(honey,21,57,58,5,1)+box(plum,29,76,36,8)+box(gold,33,68,38,8),67,15],
  ['Sunday Sideboards','Sideboards',woodenFeet+box(jade,10,48,80,37,4)+box(honey,7,43,86,8)+
   box(mint,15,55,33,25)+box(mint,52,55,33,25)+oval(gold,42,66,2.6)+oval(gold,58,66,2.6)+
   p(blue,'M31 43Q20 34 30 28L28 22H42L40 28Q50 34 39 43Z')+line('M30 29H40'),69,37]
 ])

 room('Music & film','#e4e3fa','#9c94c3',
  boards+line('M0 14Q92 36 157 18T300 17M0 22Q92 44 157 26T300 25')+
  p('#c3aee4','M34 18V8L49 5V16Q41 23 41 16L46 14V10L37 12V18Q29 26 28 20Z')+
  line('M206 24l5 5 6-6 4 6m42-22v10m-5-5h10'),[
  ['Hi-fi','Television and stereo',line('M28 21L47 39 69 17')+woodenFeet+
   box(honey,7,36,86,48,8)+box(ink,13,41,56,37,7)+box(sky,16,44,50,31,6)+
   p(mint,'M19 52H29V68H19Z')+box(gold,29,52,11,16,0)+box(pink,40,52,11,16,0)+box(blue,51,52,11,16,0)+
   oval(cream,80,49,5)+oval(cream,80,63,5)+line('M75 73h10m-10 5h10'),72,30],
  ['On the air','Radios and music players',line('M20 45V30Q20 25 25 25H72Q78 25 78 31V45M19 42L48 13')+
   box(coral,7,39,86,51,6)+box(cream,13,45,56,11)+line('M25 46v9M38 46v6M50 46v6')+
   oval(gold,80,50,5)+oval(ink,28,72,13)+oval(gray,28,72,6)+oval(ink,71,72,13)+oval(gray,71,72,6)+box(cream,44,69,11,10),73,19],
  ['Picture house','Cameras and film',p(gold,'M13 92L45 68H55L86 92H74L50 77 25 92Z')+
   oval(blue,31,34,16)+oval(cream,31,34,6)+oval(blue,66,32,17)+oval(cream,66,32,6)+
   box(jade,14,48,56,29,4)+p(mint,'M70 56L89 47V77L70 69Z')+line('M24 57h17m-17 8h10'),12,15],
  ['Sound check','Instruments and studio gear',line('M21 19L62 53M77 16L40 53')+oval(honey,21,19,4)+oval(honey,77,16,4)+
   line('M18 88L11 95M81 88L89 95')+box(coral,13,47,74,39)+
   p(gold,'M16 51L29 83 41 51 57 83 69 51 84 83Z')+box(cream,9,41,82,11)+box(cream,9,82,82,10),41,19]
 ])

 room('Kitchen','#ffefcf','#d8b780',
  repeat(12,i=>line('M'+(12+25*i)+' 0v74'))+line('M0 23H300M0 48H300')+boards+
  box('#fbd885',121,12,58,5)+line('M133 18v18m17-18v25m16-25v18')+
  oval('#fff5dd',133,42,5,8)+box('#fbe5c5',160,33,12,11)+oval('#e4a88a',150,50,10),[
  ['Kitchenette','Kitchen appliances',woodenFeet+box(mint,13,35,74,51,5)+
   box(paper,10,30,80,10)+p(ink,'M19 30V25H38V30ZM61 30V25H80V30Z')+
   [26,42,58,74].map(x=>oval(coral,x,48,4)).join('')+box(jade,19,56,62,25,4)+box(sky,24,62,52,14)+line('M35 59h28M31 72l6-7'),59,20],
  ['Snack bar','Snacks and treats',p(honey,'M14 69H86Q88 93 73 92H26Q12 92 14 69Z')+box(oak,9,57,82,19,9)+
   p(gold,'M10 59L91 58 67 73 53 61 20 68Z')+box(coral,14,50,72,11)+
   p(mint,'M10 49Q2 64 23 55Q30 65 44 56Q61 66 67 56Q88 64 91 51Z')+
   p(honey,'M10 50C9 11 90 10 90 50Q49 54 10 50Z')+line('M28 37l5-3m11-3 5 1m15 3 5 3M49 42l4-1'),69,19]
 ])

 room('Workshop','#d8ecec','#92b7b9',
  repeat(4,j=>repeat(15,i=>oval('#86acab',11+i*20,7+j*19,1)))+boards+
  line('M84 0V21M143 0V23M224 0V16')+box('#f5d288',75,21,18,9)+box('#fff1cf',137,22,12,8)+box('#ffbd91',217,16,14,10),[
  ['Needle & Thread','Sewing and crafts',
   line('M52 55L72 14M56 61L89 24')+oval(coral,72,14,4)+oval(gold,89,24,4)+
   oval(pink,42,61,30,31)+line('M17 47Q46 48 62 83M24 37Q52 40 69 74M32 33Q60 37 72 63M15 62L34 51M17 72L43 57M24 83L50 63M35 90L56 72')+
   p(mint,'M68 91Q93 95 87 84C84 78 72 85 68 77Z'),28,25],
  ['Back workshop','Tools and workbenches',line('M31 46V30Q31 25 37 25H62Q69 25 69 30V46')+box(oak,34,20,32,10)+
   box(coral,9,39,82,52,7)+box(honey,6,51,88,10)+box(cream,41,48,18,19)+line('M48 57h5M15 74H85M26 82h47'),74,27],
  ['Wash and wear','Laundry and sewing machines',
   box(paper,17,24,66,68,5)+box(blue,17,23,66,17)+oval(cream,69,31,5)+line('M25 31H42')+
   oval(mint,50,65,21)+oval(sky,50,65,15)+p(blue,'M36 66Q42 60 50 66T64 66Q64 80 50 80T36 66Z'),67,18],
  ['Office hours','Office equipment',box(ink,27,35,46,28)+p(cream,'M32 37L30 15Q48 12 70 16L67 38Z')+
   line('M39 23H62M40 30H54M18 39H84')+p(jade,'M17 46Q48 43 83 46L93 80Q95 92 87 92H13Q5 92 7 80Z')+
   box(mint,23,51,54,9)+repeat(2,j=>repeat(5,i=>oval(cream,24+13*i+j*3,68+j*10,3.5)))+box(gold,32,84,36,6),76,33]
 ])

 room('Street','#d1ecf3','#8eabbc',
  p('#e9f0f0','M0 72V31H34V18H88V43H120V11H174V29H208V7H260V36H300V78H0Z')+
  repeat(6,i=>box('#c1dee1',43+18*(i%2)+84*Math.floor(i/2),27,9,12,1))+
  p('#f7e8cd','M0 68H300V88H0Z')+line('M0 81H300M87 68L79 81M175 68L182 81M268 68L282 81')+
  line('M5 100H51M81 100H125M157 100H202M232 100H281'),[
  ['Curb finds','Crates and cable spools',box(coral,12,44,76,47)+
   box(honey,9,35,82,11)+box(oak,32,50,36,8)+
   repeat(3,i=>box('#a83832',19+i*22,63,18,22,2)+line('M'+(20+i*22)+' 64l16 20m0-20-16 20')),64,28],
  ['City fixtures','Lockers, signs and tool chests',
   woodenFeet+box(jade,22,24,56,61)+box(honey,18,20,64,9)+box(mint,28,33,44,46)+
   line('M41 40h18M41 46h18M41 70h18')+box(gold,58,51,9,13)+oval(cream,41,58,6),68,15],
  ['City surplus','Mailbox and street objects',p(blue,'M19 90V34C19 14 79 16 80 34L81 91H70L67 81H32L29 91Z')+
   box(ink,27,34,45,10)+p(sky,'M25 44L30 37H69L75 44Z')+box(cream,31,52,37,22)+line('M32 53L49 65 67 53'),71,19]
 ])

 room('Garden','#d4f0ef','#86bdb2',
  p('#fffefa','M14 35Q10 23 27 22Q37 3 51 20Q68 16 70 34Z')+oval('#ffdd75',152,24,15)+
  line('M152 2V6M130 24h4M168 11l5-5M131 7l6 5M171 24h6')+
  p('#aeda9d','M0 60Q42 34 99 60Q115 48 141 58Q180 34 226 55Q260 33 300 55V110H0Z')+
  box('#fff5ce',0,58,300,10,0)+repeat(11,i=>p('#fff5ce','M'+(4+i*28)+' 80v-29l6-7 6 7v29Z'))+
  line('M0 80Q150 76 300 80M124 95l-3-6m5 5 3-8m43 15 1-5m4 5 3-5'),[
  ['Back garden','Plants and garden pieces',p(jade,'M39 67Q34 51 22 49Q8 46 10 30C11 20 24 23 23 34Q23 38 34 38V25C32 5 59 5 59 24L60 44Q75 43 75 37C75 25 91 27 89 40Q89 55 61 57V69Z')+
   line('M43 24v11m6 8v9m-7-3 1 7m37-18 1 3')+
   p(coral,'M24 67L31 92Q51 95 69 92L76 67Z')+box(honey,20,61,61,11)+line('M31 77L42 84 51 77 61 84 71 77'),66,23],
  ['Treehouse','Treehouse stools and stands',p(cream,'M36 53Q35 70 26 82C23 98 76 98 74 82Q64 68 65 53Z')+
   p(coral,'M7 55C4 3 94 7 93 56Q93 72 50 69T7 55Z')+
   oval(paper,28,47,7)+oval(paper,49,30,6)+oval(paper,70,49,9)+
   line('M41 76v3M59 76v3M47 82q3 5 6 0'),71,18]
 ])

 room('Playroom','#ffedce','#d9aa77',
  line('M0 0Q75 32 150 1Q222 31 300 0')+
  [coral,gold,mint,blue,pink,gold].map((color,i)=>p(color,'M'+(13+i*49)+' '+[6,15,10,5,15,10][i]+'l17 2-10 13Z')).join('')+
  boards+oval('#ffc3a4',150,91,110,13)+oval('#ffe99a',150,91,93,9),[
  ['Game room','Arcade and games',p(plum,'M25 30L75 29 80 57 87 69 80 91H19L13 69 21 57Z')+
   box(gold,16,24,68,12)+box(ink,26,38,48,23)+
   p(mint,'M37 55V46H43V42H57V46H63V55H56V51H44V55Z')+
   p(lilac,'M19 61H80L87 70H13Z')+box(ink,45,75,11,12)+line('M30 65V56M62 65h8')+oval(coral,30,56,4),67,19],
  ['Field day','Sports and skating',oval('#f28a3d',50,60,34)+
   line('M21 43Q55 40 65 90M19 76Q42 74 75 37M33 31Q59 43 78 78M32 88Q32 66 16 61'),69,26],
  ['Playroom','Toys and play sets',box(mint,25,57,50,31,5)+
   box(blue,14,60,12,26)+box(blue,74,60,12,26)+line('M50 21V31')+oval(coral,50,18,5)+
   box(sky,19,30,62,31,7)+oval(cream,36,45,7)+oval(cream,64,45,7)+oval(ink,36,45,2)+oval(ink,64,45,2)+
   line('M45 52h10M37 68h24M37 76h13')+oval(coral,61,76,3)+box(gold,24,85,21,8)+box(gold,55,85,21,8),70,25]
 ])
 return rooms
})()
