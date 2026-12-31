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
   times(4,i=>e(35+i*14,75,7.5,8.2,i%2?green:red,2.2)))
 }
})()
