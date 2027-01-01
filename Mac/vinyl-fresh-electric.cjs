// Independent 300 × 300 jacket paintings. Metadata is kept apart from saved reviews.
const K='#13132a',C='#fff2ce',Y='#ffdc23',P='#ff71bb',R='#f9275d',W='#fffdf5',B='#2136cb',A='#62d8ff',L='#c0f735',O='#ff531e',T='#094255',G='#00b787',V='#ae92ff',M='#5f308f'
const n=(m,f)=>Array.from({length:m},(_,i)=>f(i)).join('')
const r=(x,y,w,h,c,q=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`
const bg=c=>r(0,0,300,300,c)
const e=(x,y,a,b,c,s='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const d=(x,y,a,c,s,w)=>e(x,y,a,a,c,s,w)
const p=(a,c,s='none',w=3)=>`<path d="${a}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const l=(a,s=K,w=3)=>p(a,'none',s,w)
const g=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
const spin=(a,x,y,s)=>g('rotate('+a+' '+x+' '+y+')',s)
const at=(x,y,s,z=1)=>g('translate('+x+' '+y+') scale('+z+')',s)
const star=(x,y,c,z=1)=>at(x,y,p('M0 -21Q1 -1 16 0Q1 1 0 21Q-1 1 -16 0Q-1 -1 0 -21',c),z)
const glint=(x,y,c)=>r(x-9,y-3,18,6,c)+r(x-3,y-9,6,18,c)
const txt=(v,x,y,h,w,c,f='Helvetica Neue')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${h}" font-family="${f}" font-weight="900" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${c}">${v}</text>`
const mono='Courier',serif='Georgia'
const records=[]
function paint(artist,name,draw,original){
 const tag=v=>(...params)=>txt(v.toUpperCase(),...params)
 records.push({artist,name,genre:'Electronic',body:draw(tag(artist),tag(name)),...(original?{original}:{})})
}
// A crescent of fruit slips off a USB plug.
paint('Cable Peel','Ripe Drive',(a,t)=>bg('#fffaf0')+
 spin(22,150,150,r(146,38,61,71,K)+r(152,44,49,43,'#b6bfca')+r(159,51,11,14,K)+r(181,51,11,14,K)+
 p('M140 87H212Q250 215 91 260L54 262L48 245Q167 185 140 87',Y,K,6)+
 p('M153 89Q228 117 247 185Q179 163 167 119Q137 170 64 146Q120 135 131 88Z',Y,K,5)+
 l('M78 247Q165 219 174 175',K,5)+n(21,i=>d(184-2*i+12*Math.sin(i*9),168+2.4*i,1.3+i%3,K)))+
 a(78,28,20,131,K,mono)+t(150,285,34,219,K,serif),'The Velvet Underground & Nico')
// A wind-up goldfish with loose clockwork.
paint('Clock Drift','Off the Hook',(a,t)=>bg('#109ae7')+n(8,i=>p('M'+(20+39*i)+' 0l-88 265 121 -265',i%2?'#1494da':'#117fd2'))+
 n(7,i=>e(21+i*42,5,36,11,A))+n(8,i=>d(25+i*23,60+(i*77)%176,3+i%6,'none',A,2))+
 spin(-17,121,140,p('M99 149L32 91V207Z',Y,K,6)+l('M129 135V76',K,8)+n(2,i=>d(115+i*29,76,14,'none',K,7))+
 e(154,154,89,58,O,K,6)+d(188,143,31,C,K,3)+d(202,137,13,K)+p('M221 168L246 159L240 175Z',Y,K,4)+
 n(3,i=>d(96+i*21,153,8,Y,K,3))+l('M151 108Q133 151 151 196',K,4))+
 star(241,80,C)+a(83,34,20,124,W,mono)+t(149,282,37,272,W))
// The mixing spoon.
paint('Moon Scoops','Cosmic Crunch',(a,t)=>bg('#260f4a')+n(31,i=>d(15+i*43%280,52+i*71%179,i%6+4,'none',[P,Y,L,A][i%4],4))+spin(32,150,150,l('M151 173V313',W,18)+l('M151 171V311',K,8)+e(150,132,57,74,K,W,4)+
 e(146,132,41,58,'#393361')+p('M118 146Q122 72 166 101Q132 106 118 146',A)+d(163,166,15,P)+d(141,175,11,Y)+d(136,155,8,G))+
 star(206,75,W)+star(88,100,W,.55)+a(149,32,23,172,W)+r(0,260,300,40,K)+t(150,286,21,265,C,mono))
// Pocket virtual pet with a deadpan fish.
paint('Bit Tank','Feed Me',(a,t)=>bg(P)+n(17,i=>l('M0 '+(i*22)+'l300 -120','#ec4c93',4))+
 n(8,i=>d(162+14*i,84-13*i,11,'none',K,5))+p('M150 36C28 36 -28 267 148 267C325 267 265 36 150 36',Y,K,7)+
 r(72,97,156,103,K,15)+r(81,106,138,84,'#b6e98b',8)+r(126,132,56,32,K)+r(135,125,31,46,K)+r(160,137,8,9,L)+r(172,149,14,6,L)+
 p('M126 144h-10v-8h-9v-8h-8v40h8v-8h9v-8h10Z',K)+r(191,118,9,9,K)+r(185,130,7,7,K)+n(3,i=>d(109+i*41,220+9*(i%2),12,[O,A,R][i],K,4))+
 a(62,26,26,106,K)+t(149,85,34,131,K,mono)+glint(50,73,W)+glint(261,238,W))
// The commuter bees travel together.
paint('Hive Mind','Air Traffic',(a,t)=>bg('#9ce5e8')+n(10,i=>r(14+(i*97)%251,47+(i*51)%201,75,9,W,4))+
 n(9,i=>at(52+i%3*95,74+74*Math.floor(i/3),spin(i===4?-28:12,0,0,
 e(-9,-19,11,16,W,K,3)+e(8,-19,12,16,W,K,3)+r(-33,-14,65,39,K,18)+r(-24,-11,11,33,i===4?P:Y,5)+r(-5,-11,10,33,i===4?P:Y)+d(18,0,7,W)+d(21,0,4,K)+p('M-32 -1L-48 5L-32 9Z',K)+n(2,j=>r(-66,1+j*9,15,2,K))),i===4?1.14:.84))+
 a(149,27,27,179,T)+r(0,260,300,40,K)+t(149,291,35,252,Y,mono))
// Rooftop transmitter in a soup can.
paint('Tin Dial','Pirate Radio',(a,t)=>bg(Y)+n(25,i=>spin(14.4*i,150,134,p('M150 134L135 -200H173Z',O)))+
 spin(-13,150,150,l('M159 124L229 22',K,6)+d(229,22,10,K)+p('M67 90Q156 59 232 90V223Q150 268 67 223Z',W,K,5)+e(150,90,82,18,C,K,4)+e(130,91,22,6,'none',K,4)+
 r(70,115,159,86,R)+d(119,158,37,K)+d(119,158,26,V)+d(119,158,14,K)+d(194,141,14,W,K,4)+d(194,176,14,W,K,4)+l('M194 141l5 -10M194 176l-9 -1',K,4)+a(150,226,23,113,K,serif))+
 r(15,252,270,41,K)+t(150,286,42,251,Y))
// Lunar elevator.
paint('Lift Service','Going Up',(a,t)=>bg(K)+n(52,i=>r((i*71)%296,(i*i*17)%300,i%4+1,3,C))+d(205,81,67,C)+d(235,62,24,'#dfc9b4')+d(178,96,11,'#dfc9b4')+
 n(2,i=>r(76+i*97,0,4,300,V)+r(85+i*97,0,1,300,P))+r(53,72,151,162,R,9)+r(61,79,135,147,M)+r(73,113,111,109,K)+
 p('M74 115L113 129V221H74ZM183 115L149 129V221H183Z',V)+p('M115 218H147L175 299H72Z',Y)+
 p('M118 105L130 87L142 105Z',L)+star(237,190,A,1.8)+r(0,8,130,32,K)+a(66,31,18,110,W,mono)+r(0,246,300,54,K)+t(150,290,55,247,P))
// Plug in a pair of red-and-blue faux guitars.
paint('Two Pin','Live Wires',(a,t)=>bg(B)+n(36,i=>r(i%6*50,Math.floor(i/6)*50,50,50,(i+Math.floor(i/6))%2?V:M))+
 n(2,i=>spin(i?15:-15,82+i*134,150,at(83+i*134,128,
 l('M0 80Q-41 135 0 188',K,22)+l('M0 83Q-41 135 0 188',i?A:P,10)+r(-30,-57,16,61,K)+r(14,-57,16,61,K)+r(-53,-17,106,97,K,15)+r(-48,-11,96,82,i?A:P,10)+d(-20,14,12,K)+d(19,14,12,K)+p(i?'M-21 53Q0 18 21 53':'M-21 42Q0 78 21 42',K))))+
 r(75,8,150,36,Y)+a(150,37,30,130,K)+r(36,248,228,44,Y)+t(150,284,42,213,K))
// Bogus delivery warning.
paint('Sleep Mode','Out of Office',(a,t)=>bg(B)+r(39,78,246,157,K)+r(20,60,249,160,C)+r(26,66,237,28,V)+r(234,70,23,20,K)+txt('×',245,89,24,15,C)+a(118,87,19,158,K,mono)+
 p('M44 154h15v-13h17v-19h10v19h17v-19h11v19h8v46H44Z',K)+r(76,158,9,5,C)+r(98,158,9,5,C)+txt('Z',140,154,23,18,B)+txt('Z',159,137,29,22,B)+txt('Z',186,120,33,26,B)+
 r(150,177,94,27,K)+txt('SNOOZE',196,196,17,71,C,mono)+p('M205 194v61l17 -16l17 29l13 -7l-16 -28h22Z',W,K,4)+t(148,42,36,267,W,mono))
// One last quarter.
paint('Credit Union','Bonus Round',(a,t)=>bg('#ff752b')+n(4,i=>d(150,153,126-i*14,[K,Y,O,Y][i]))+
 p('M150 75L171 126L227 131L182 167L196 222L150 193L103 222L118 167L73 131L130 126Z',O,K,4)+
 r(46,140,208,29,K)+txt('25¢',150,163,25,110,C,mono)+glint(58,77,W)+glint(252,200,W)+a(150,26,20,156,K,mono)+r(0,251,300,49,K)+t(150,289,45,269,Y))
// Skate deck blasting off with all four wheels on fire.
paint('Rocket Bearings','Kick Push',(a,t)=>bg('#2434b4')+n(38,i=>r(i*71%300,i*37%300,3,6+i%19,A))+
 spin(36,150,150,p('M102 162L85 312L126 272L148 380L173 260L216 320L196 168',O)+p('M116 172L145 312L183 177',Y)+r(99,5,102,229,K,51)+r(107,14,86,207,L,41)+
 n(2,i=>at(150,66+i*112,r(-57,-7,114,14,K)+r(-61,-21,21,42,C,6)+r(40,-21,21,42,C,6)+d(0,0,12,O,K,4)))+
 p('M150 85L161 110H188L165 128L172 152L150 138L127 152L135 128L113 110H140Z',R,K,3))+
 r(6,12,143,46,K)+a(77,42,23,132,C,mono)+spin(-11,209,257,r(112,236,189,47,P)+t(206,275,46,173,K)))
// Half a heart to spare.
paint('Save Point','One Life',(a,t)=>bg('#1b1448')+n(10,i=>r(0,130+i*17,300,3,M))+
 n(3,i=>at(43+i*83,126,p('M-30 -24H-8V-16H7V-24H29V-16H37V11H28V21H19V30H9V40H-9V31H-18V21H-28V12H-37V-16H-30Z',i===0?R:M,i===0?C:V,4)+
 (i===0?r(-27,-11,11,13,W):r(-13,-4,26,7,K))))+
 glint(40,73,Y)+glint(97,181,Y)+txt('× 01',150,217,37,93,A,mono)+a(150,41,36,212,C,mono)+t(150,284,60,254,L,mono))
// Electric pink payphone.
paint('Dial Tone','Call Waiting',(a,t)=>bg('#ffb1ce')+n(11,i=>r(i*30,0,15,300,P))+
 n(16,i=>e(48+i*3,157+5*i,17,8,'none',K,4))+spin(-21,144,120,p('M17 99Q29 49 121 43Q241 36 276 103L271 140L194 133L189 100Q141 87 93 104L94 136L21 148Z',R,K,7)+
 p('M26 141L88 130L93 156L28 168ZM199 128L267 135L264 161L193 154Z',C,K,6)+l('M83 68Q159 33 225 76',P,9))+
 star(68,55,C)+star(241,205,K)+a(91,25,21,156,K,mono)+r(5,244,290,48,'#ffb1ce')+t(150,283,43,270,K,serif))
// Negative camcorder held over a checkerboard.
paint('Studio Exit','Home Movie',(a,t)=>bg('#ffebce')+n(48,i=>r((i%8)*38,42+Math.floor(i/8)*38,38,38,(i+Math.floor(i/8))%2?O:Y))+
 spin(-8,150,148,r(31,124,172,103,K,12)+p('M200 154L276 123V225L200 191',K)+r(45,148,79,52,B,7)+p('M71 154V193L104 174',W)+d(164,176,17,R)+
 n(2,i=>at(80+i*84,99,d(0,0,45,K)+d(0,0,39,A)+d(0,0,8,K)+n(5,j=>spin(72*j,0,0,d(0,24,10,K))))))+
 a(150,32,31,177,K,serif)+r(0,249,300,51,K)+t(150,291,49,274,C))
// Ceiling fan sprouting gladioli.
paint('Fern Club','Fresh Air',(a,t)=>bg('#cef5c9')+d(150,151,123,G)+n(6,i=>spin(i*60,150,151,p('M150 151Q87 127 110 61Q130 68 149 24Q207 91 150 151',i%2?Y:C,T,4)+l('M150 151Q135 95 150 47',T,3)+
 n(3,j=>at(143,76+15*j,l('M0 0l-16 -13M0 0l18 -13',T,2)))))+
 d(150,151,42,O,T,4)+d(137,144,6,T)+d(163,144,6,T)+l('M131 160Q150 186 169 160',T,4)+a(150,24,24,145,T,serif)+r(46,253,208,47,T)+t(150,289,41,190,Y,serif))
// Stacked speakers on a spinning top.
paint('Bass Cab','Vertigo',(a,t)=>bg(L)+n(13,i=>e(146,219,197-i*13,94-i*6,'none',K,4))+
 spin(14,150,167,p('M96 190H223L161 253Z',R,K,7)+r(86,34,141,163,K,6)+r(94,43,125,146,V)+n(2,i=>d(128+i*56,71,23,K)+d(128+i*56,71,11,P))+d(156,138,47,K)+d(156,138,34,B)+d(156,138,19,Y))+
 a(67,27,24,121,K)+r(0,249,300,51,K)+t(150,289,46,268,L))
// Ordered collection of cheeseburger software discs.
paint('Snack Drive','Combo Pack',(a,t)=>bg(C)+n(12,i=>at(15+i%4*70,39+Math.floor(i/4)*69,
 r(0,0,58,58,K,5)+r(4,4,50,50,[B,O,G,P,M,Y,R,T,L,V,A,O][i])+r(16,2,27,15,C)+r(29,5,7,9,K)+r(10,22,38,30,K)+r(13,25,32,24,W)+
 r(16,29,26,7,'#ef9b32',4)+r(15,36,28,4,i%2?G:R)+r(17,40,24,4,K)+r(16,44,26,3,Y)))+
 a(150,28,26,194,K,mono)+t(150,284,43,262,R,mono),'Certified Lover Boy')
// Electric storm in a jar.
paint('Spark Plug','Weather Report',(a,t)=>bg('#180e3e')+n(32,i=>d(11+i*119%289,39+i*47%201,2,C))+
 r(64,69,172,169,B,29)+r(71,74,158,155,T,24)+r(78,45,144,36,A,5)+n(13,i=>r(83+i*11,49,5,28,B))+
 p('M139 110L95 178H147L124 227L206 144H159L176 109Z',Y,O,4)+n(3,i=>d(110+i*34,125-22*(i%2),24+i*4,C))+l('M80 158V199M214 101V164',A,6)+
 star(38,112,Y)+star(267,200,P)+a(150,31,31,204,P)+t(150,284,39,276,A,mono))
module.exports=records
