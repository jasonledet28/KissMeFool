// Asset Library component drawings share the street pen, lettering and active palette.
// Keep the cards independent of the rendered assembly and its placement data.
const fixtureParts=(()=>{
 const {doc,times,g}=streetKit
 function card(base,key,name,draw){
  return {base,key,name,get icon(){return doc(draw(streetKit.pen(street.tone)),112,112,2)}}
 }
 return {
  kitSignPole:card('stop','pole','Sign pole',({box,line,e,denim,pine,ink,glass})=>
   box(50,9,12,86,denim,3.7)+line('M53 14v21m0 5v6m0 33v10',2.2,glass)+
   times(5,i=>e(57,17+i*11,1.6,1.7,ink))+box(41,90,30,11,pine,3.8)+line('M45 94h12',1.7,glass)),
  kitSignFace:card('stop','face','Sign face',({p,line,label,red,paper})=>
   p('M38 12L74 11L100 37L101 74L74 100H37L11 75V39Z',red,4.3)+
   line('M40 18L72 17L94 39L95 71L72 94H40L17 72V41Z',2.5,paper)+label('STOP',56,47,18,paper,1.8)),
  kitLampBase:card('lamp','base','Streetlight base',({p,box,line,pine,denim,mint})=>
   p('M40 20H72L80 81H32Z',pine,4)+box(34,14,44,12,denim,3.6)+line('M45 32L42 59M41 64L40 70',3,mint)+
   box(23,78,66,10,pine,3.8)+box(19,88,74,11,denim,3.8)+line('M26 92h22m5 0h7',2,mint)),
  kitLampPole:card('lamp','pole','Streetlight pole',({box,line,p,pine,denim,mint})=>
   p('M49 10H63L68 101H44Z',pine,4)+times(3,i=>box(40,[14,27,84][i],32,7,denim,3))+
   line('M52 39L51 56M51 61L50 77',2.6,mint)),
  kitLampArm:card('lamp','arm','Streetlight arm',({line,box,ink,denim,pine,glass})=>{
   const arc='M19 83C19 1 87 10 93 62'
   return line(arc,15,ink)+line(arc,8,denim)+line('M18 66Q20 47 31 35M36 31L40 28',2,glass)+
    box(8,77,22,13,pine,3.6)+box(82,59,22,10,pine,3.6)
  }),
  kitLampHead:card('lamp','head','Streetlight head',({p,box,line,e,pine,denim,yellow,paper})=>
   e(56,69,24,27,yellow,4.2)+line('M39 71Q40 81 47 85',3,paper)+box(47,17,18,20,denim,4)+
   p('M16 54Q36 47 44 30H68Q73 46 96 54Z',pine,4)+box(15,53,82,8,denim,4)+line('M28 56h22',1.6,paper)),
  kitLampBanner:card('lamp','banner','Streetlight banner',({p,box,star,line,pine,denim,yellow,paper})=>
   box(16,12,80,6,pine)+p('M26 18H85L86 99L56 89L26 100Z',denim,4)+
   star(56,55,2.2,yellow)+line('M33 27H48M54 27H58M32 87L41 84',2.4,paper)),
  kitFencePost:card('fence','post','Fence post',({p,line,box,brown,umber,clay,sand})=>
   p('M36 19L48 10L76 12V92L64 101H36Z',brown,4)+p('M64 19L76 12V92L64 101Z',umber,2.4)+
   p('M36 19L48 10L76 12L64 19Z',sand,2.4)+line('M43 27L42 54M42 60V64M56 76V92',2.6,clay)+box(39,70,7,6,sand,2)),
  kitFencePanel:card('fence','panel','Fence panel',({box,p,pine,mint,green})=>
   box(9,37,94,9,pine)+box(9,73,94,9,pine)+times(5,i=>g(p('M0 91V31L6 21L13 31V91Z',i%2?mint:green,3.4),14+i*18,0))),
  kitFenceGate:card('fence','gate','Fence gate',({box,line,e,ink,pine,denim,yellow})=>
   times(5,i=>box(24+i*15,23,4,64,pine,2.5))+line('M18 84L94 27',10,ink)+line('M18 84L94 27',5,denim)+
   box(13,18,86,9,pine)+box(13,84,86,9,pine)+times(2,i=>box(8,25+i*47,14,11,denim))+box(82,49,22,10,yellow)+e(89,54,2,2)),
  kitFenceCap:card('fence','cap','Fence cap',({box,e,line,pine,denim,glass})=>
   e(56,41,24,25,pine,4.5)+line('M40 39Q41 28 52 25',3.6,glass)+box(36,65,40,10,denim,3.9)+
   box(21,75,70,17,pine,4)+line('M28 81H49M55 81H62',2.1,glass)),
  kitShopAwning:card('deli','awning','Shop awning',({p,line,paper,red,pine})=>
   line('M18 80L32 36H80L94 80',5,pine)+times(6,i=>{
    const x=19+12.3*i,u=8+16*i
    return p('M'+x+' 26h12.3L'+(u+16)+' 63v9q-8 14 -16 0V63Z',i%2?paper:red,2.8)
   })+line('M8 63H104',2.6)),
  kitShopDoor:card('deli','door','Shop door',({box,shine,line,pine,glass,blue,yellow,brown})=>
   box(25,8,62,96,brown,4)+box(31,14,50,89,pine,3.4)+box(37,21,38,45,blue)+shine(44,26,1.4,glass)+
   box(37,74,38,21,pine,2.2)+line('M28 104H84',4)+box(70,65,5,13,yellow,2.2)),
  kitShopPane:card('deli','pane','Shop window',({box,shine,line,blue,pine,sand,glass})=>
   box(13,20,86,69,pine,4)+box(20,27,72,56,blue)+shine(27,43,1.42,glass)+shine(65,33,1.28,glass)+
   box(53,25,6,61,pine,2.5)+box(9,86,94,9,sand,3.5)+line('M15 89H43',2,glass)),
  kitShopName:card('deli','name','Shop sign',({box,label,e,line,paper,pine,yellow})=>
   g(box(11,38,91,43,pine,4)+box(11,33,91,43,yellow,4)+label('DELI',56,46,17,pine,1.9)+
   e(18,40,1.9,2)+e(94,69,1.9,2)+line('M25 39h26m5 0h7',2,paper),0,2,1,-2)),
  kitShopShelves:card('deli','shelves','Display shelves',({box,line,e,brown,sand,green,red,yellow,denim,paper})=>
   times(2,i=>box(18+i*69,17,7,82,brown,2.6))+times(2,i=>box(10,44+i*39,92,9,sand,3.5))+
   times(3,i=>box(31+i*17,20,14,24,[red,denim,yellow][i],2.4)+line('M'+(34+i*17)+' 32h8',4,paper))+
   times(4,i=>e(35+i*14,75,7.5,8.2,i%2?green:red,2.2))),
  kitBenchFrame:card('bench','frame','Bench frame',({box,line,pine,ink})=>{
   const frame='M14 17L24 62L17 92M24 59H87L95 92'
   return line(frame,12,ink)+line(frame,5,pine)+times(2,i=>box(9+78*i,91,16,6,pine))
  }),
  kitBenchSeat:card('bench','seat','Bench seat',({p,line,brown,clay,sand,umber})=>
   p('M9 76H84V83H9Z',umber)+times(4,i=>g(p('M0 0H75L70 11H-5Z',i===2?brown:clay,3.3),29-i*5,32+i*11))+
   line('M31 36H66M19 69H33M39 69H43',2,sand)),
  kitBenchBack:card('bench','back','Bench backrest',({box,e,line,clay,sand,brown})=>
   times(3,i=>box(9,26+i*21,94,18,i===1?brown:clay,3.8)+e(17,35+i*21,2,2)+e(95,35+i*21,2,2))+
   line('M29 31H50M57 31H63M69 80L72 75M76 80L79 75',2,sand)),
  kitBenchArms:card('bench','arms','Bench armrests',({line,ink,pine,box})=>
   times(2,i=>g(line('M0 0H43Q56 0 56 14V37',13,ink)+line('M0 0H43Q56 0 56 14V37',6,pine)+
   box(-4,-10,8,20,pine),17+i*22,27+i*21))),
  kitBenchPlaque:card('bench','plaque','Bench plaque',({box,e,line,yellow,umber,paper})=>
   box(12,39,88,40,umber)+box(12,34,88,40,yellow,4)+e(20,54,2,2)+e(92,54,2,2)+
   line('M32 49H80M40 59H72',3)+line('M22 40H42M46 40H50',2,paper)),
  kitDumpsterBody:card('dumpster','body','Dumpster body',({p,line,pine,mint,green})=>
   p('M8 30H104L99 87H13Z',pine,4.5)+p('M8 30L19 21H95L104 30Z',green,3.8)+
   line('M24 31L27 86M88 31L85 86',4)+line('M30 37H67M72 37H77M19 59L20 76',2.6,mint)),
  kitDumpsterLid:card('dumpster','lid','Dumpster lid',({p,line,denim,pine,glass})=>
   p('M10 65L25 34H90L102 65V78H10Z',denim,4)+p('M10 65H102V78H10Z',pine,3.5)+
   times(5,i=>line('M'+(33+12*i)+' 40L'+(25+16*i)+' 59',3.6))+line('M16 70H39M45 70H51',1.8,glass)),
  kitDumpsterWheels:card('dumpster','wheels','Dumpster wheels',({box,e,line,denim,ink,stone,pine})=>
   times(2,i=>g(box(-12,25,24,20,pine)+box(-19,21,38,9,denim)+e(0,65,20,21,ink)+e(0,65,11,11,stone)+
   box(-5,39,10,30,denim)+line('M-10 51L-13 55',2,stone),31+i*50,0))),
  kitDumpsterSeal:card('dumpster','seal','Dumpster decal',({p,line,e,pine,paper})=>
   e(56,56,44,44,paper,4)+e(56,56,35,35,pine)+
   p('M51 55Q38 40 27 45Q31 61 51 65M61 55Q74 40 85 45Q81 61 61 65',paper,2)+
   p('M42 54H70L67 79H45Z',paper,2)+line('M40 49L72 48',4,paper)+line('M52 60V73M60 60V73',2)),
  kitDumpsterHandle:card('dumpster','handle','Dumpster handles',({box,line,pine,ink,denim})=>
   times(2,i=>g(box(0,0,83,15,pine)+line('M9 7V24H74V7',11,ink)+line('M9 7V24H74V7',5,denim),14,22+i*41))),
  kitCanBody:card('can','body','Trash can body',({p,line,e,denim,blue})=>
   p('M23 20H89L83 91Q56 101 29 91Z',blue,4.3)+e(56,20,33,7,denim,3.5)+
   times(7,i=>line('M'+(33+i*7.6)+' 34L'+(38+i*6)+' 85',2.3,denim))+line('M29 88Q56 97 83 88',3.3)),
  kitCanLid:card('can','lid','Trash can lid',({e,p,line,denim,ink,blue})=>
   p('M14 44H98L95 69Q56 89 17 69Z',denim,4)+e(56,44,42,12,blue,4)+e(56,45,34,7,ink)+line('M27 60L28 67',2.7,blue)),
  kitCanLabel:card('can','label','Trash can label',({box,label,pine,paper,denim})=>
   box(13,38,86,42,denim)+box(13,32,86,42,pine,4)+label('NYC',56,43,20,paper,1.9)),
  kitCanLiner:card('litter','liner','Litter bin liner',({p,line,e,pine,denim,ink})=>
   p('M22 26Q31 58 30 89Q56 102 82 89Q80 63 90 26Z',denim,4)+
   p('M17 24H95V43L78 41L64 48L41 41L18 44Z',pine,4)+e(56,24,39,9,ink,3.5)+
   line('M34 47L43 79M77 61L72 82M69 55L65 66',2.7,pine)),
  kitBuildingFrame:card('stoop','frame','Window frame',({box,p,shine,line,sand,brown,blue,glass})=>
   p('M20 94V20Q55 3 92 20V94Z',brown,4.2)+box(29,27,54,61,blue)+
   shine(36,31,1,glass)+shine(59,61,1.25,glass)+line('M29 55H83M56 28V87',4,brown)+
   p('M16 26V17Q56 0 96 17V26Q55 10 16 26Z',sand,3.4)+box(16,89,80,10,sand)),
  kitBuildingEntry:card('stoop','entry','Front stoop',({box,p,line,brown,sand,umber})=>
   p('M9 93L40 19H72L103 93Z',umber,4)+times(4,i=>g(box(0,0,40+i*16,16,brown)+
   box(-2,-2,44+i*16,6,sand),36-8*i,28+i*17))+line('M36 32L17 88M76 32L95 88',1.6,umber)),
  kitBuildingDoor:card('stoop','door','Entry door',({box,e,shine,pine,blue,paper,yellow,brown})=>
   box(26,8,60,96,brown,4)+box(32,14,48,90,pine)+times(2,i=>box(37+21*i,20,17,37,blue)+shine(40+21*i,26,.81,paper)+
   box(37+21*i,69,17,28,pine,2.5))+e(74,63,3,3,yellow,1.6)),
  kitBuildingRoof:card('stoop','roof','Roof and water tower',({box,p,line,brown,denim,clay})=>
   line('M37 69L33 92M75 69L79 92M37 69L78 91M75 69L34 91',4)+box(32,32,48,39,brown,4)+
   times(4,i=>line('M'+(40+i*10)+' 34V69',1.7,clay))+line('M30 42H82M30 63H82',3)+
   p('M25 32L56 12L87 32Z',denim,4)+box(8,91,96,10,brown,4)),
  kitBuildingMasonry:card('stoop','masonry','Masonry',({box,red,brown,sand,line})=>
   box(12,22,88,68,sand,3.8)+times(3,i=>g((i===1?
   box(0,0,18,18,brown,0)+box(22,0,40,18,red,0)+box(66,0,18,18,red,0):
   box(0,0,40,18,red,0)+box(44,0,40,18,i?brown:red,0)),14,25+i*22))+line('M24 30H38M19 75H26M68 53H72',2,sand)),
  kitBuildingRail:card('stoop','rail','Stoop railing',({line,e,pine,ink})=>
   times(5,i=>line('M'+(17+i*19)+' '+(60-11*i)+'v34',4.4))+
   line('M16 58L94 13M16 89L94 44',9,ink)+line('M16 58L94 13M16 89L94 44',4,pine)+e(17,56,5,5,pine,3)),
  kitBuildingCornice:card('stoop','cornice','Cornice',({box,line,sand,brown,umber,stone})=>
   box(17,33,78,51,brown,4)+box(13,32,86,33,umber)+times(7,i=>box(17+11.6*i,45,8,14,sand,2.2))+
   box(10,25,92,11,sand,4)+box(13,36,86,8,stone)+box(12,63,88,8,sand)+line('M20 30H56M61 30H69',2,stone))
 }
})()
