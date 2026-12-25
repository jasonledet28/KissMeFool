// Street details use the same ink, lettering and palette as the town.
function brooklynArt(tone){
 const {doc,g,times,wrap}=streetKit
 const {box,line,e,p,label,star,ink,paper,denim,glass,pine,yellow,pink,sand,stone}=streetKit.pen(tone)
 const dark='#343738',hot='#bb4446'
 const sticker=g(e(0,0,12,12,paper,1)+e(0,0,9,9,yellow,1)+line('M-3 -4v3M3 -4v3M-5 2Q0 9 5 2',1.8),137,23,1,-14)
 const tag=line('M12 18l10 -8 -5 15 11 -13 -4 12 10 -5M13 29l24 -5',2.1)
 const ac=box(2,2,156,88,paper,5)+box(10,12,99,68,dark,3)+
  times(8,i=>g(line('M14 0Q58 -1 105 0',2.7,denim),0,19+i*7.6))+
  line('M33 14v63M83 14v63',3,dark)+box(118,12,32,68,denim,2)+
  times(6,i=>g(line('M123 0h22',4,dark),0,19+i*10.6))+
  p('M43 6h34l-3 12H46Z',paper,1.7)+star(60,12,.46,denim)+
  times(2,i=>e(6+i*148,85,1.8,1.8))+line('M14 86h18m3 0h6',2,stone)
 const board=box(3,3,154,134,'#ece5d3',4)+times(20,i=>g(line('M0 0h'+(8+i%5*6),1.6,stone),7+i*37%111,8+i*27%125))+
  line('M40 68L39 18L72 68L71 16M101 16C69 17 80 78 105 67S126 15 101 16Z',5.5,hot)+
  g(line('M-4 -4v2M4 -4v2M-6 3q5 8 12 -1',2.6,hot),102,42,1,-10)+
  g(label('PARKING',0,0,21,hot,2.2),80,86,1,-1,1.98)+tag+sticker+
  g(box(0,0,35,11,dark,1)+label('BKLYN',17,2,6,paper),110,68,1,5)+
  times(4,i=>e(i%2?151:9,i<2?9:130,2,2))
 const mail=box(6,9,88,124,dark,4)+box(1,3,98,14,ink,2)+line('M7 7h84',2,denim)+
  times(3,i=>g(box(0,0,14,20,paper,1)+label('331'[i],7,4,11),20+i*15,27-i,1,i*3-5))+
  e(50,75,32,20,stone,3)+e(50,73,30,17,paper,1)+label('MAIL',50,68,10)+line('M13 92v31h18',2,denim)
 const stickers=g(box(0,0,46,33,yellow,1)+tag,2,8,1,-6)+
  g(box(0,0,45,38,paper,1)+box(2,2,41,34,dark,0)+label('BK',22,6,16,paper)+label('11215',22,26,7,paper),4,55,1,4)+
  g(sticker,-113,101)+g(box(0,0,44,27,glass,1)+label('INK',21,7,12),2,164,1,-6)
 const garage=box(3,3,254,248,dark,4)+times(2,i=>g(
  box(0,0,119,233,i?'#77878a':denim,3)+line('M7 5h103M5 9v113',2,glass)+
  times(2,j=>g(p('M0 0h61l5 5 -5 5H0Z',denim,2)+times(3,k=>e(10+k*21,5,1.6,1.6)),i?119:0,j?211:12,i?-1:1,0,1))+
  times(7,j=>g(line('M0 0v-9m3 10v-4',2,stone),11+(i*31+j*53)%98,228-j%3*3)),10+121*i,14))+
  box(0,2,260,10,sand,3)+box(118,133,22,6,stone,2)+line('M132 143v-6q5 -9 9 0v6',3)+box(130,141,13,12,yellow,2)+e(136,146,2,2)+
  g(box(0,0,60,41,paper,2)+box(4,3,52,35,dark,1)+label('NO',30,6,13,pink,2)+
  g(label('PARKING',0,0,7,pink,2),30,22,1,0,1.8)+wrap(p('M-3 5L9 -4l5 4L1 11ZM48 41l14 -10 2 5 -10 8Z',stone,0),.8),38,58,1,-4)
 return {ac:doc(ac,160,92,2),board:doc(board,160,140,2),mail:doc(mail,100,136,2),
  stickers:doc(stickers,54,200,2),garage:doc(garage,260,254,2)}
}
