// Fictional neighborhood bills and small-run optical prints. 3:4 plates.
module.exports=poster=>{
 const K='#191720',C='#fff0cb',O='#ff5422',P='#ff83ae',B='#2038cb',Y='#ffcf15',G='#008669',A='#88dddf',M='#492345',L='#c0f851',T='#103d46'
 const n=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
 const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
 const e=(x,y,a,b,c,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
 const d=(x,y,a,c)=>e(x,y,a,a,c)
 const path=(v,c,s='none',w=1)=>`<path d="${v}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
 const pen=(v,c,w)=>path(v,'none',c,w)
 const g=(t,b)=>`<g transform="${t}">${b}</g>`
 const rot=(a,x,y,b)=>g('rotate('+a+' '+x+' '+y+')',b)
 const txt=(v,y,h,c,w=264,f='Helvetica Neue',x=150)=>`<text x="${x}" y="${y}" font-family="${f}" font-size="${h}" font-weight="900" fill="${c}" text-anchor="middle" textLength="${w}" lengthAdjust="spacingAndGlyphs">${v}</text>`
 const micro=(v,y,c,w=254)=>txt(v,y,10,c,w,'Courier')
 const serif=(v,y,h,c,w)=>txt(v,y,h,c,w,'Georgia')
 const star=(x,y,a,c)=>g('translate('+x+' '+y+') scale('+a/20+')',path('M0 -24 Q1 -1 20 0 Q1 1 0 24 Q-1 1 -20 0 Q-1 -1 0 -24',c))
 const rays=(x,y,m,col)=>n(m,i=>rot(i*360/m,x,y,path('M'+x+' '+y+'l-8 -500 54 0Z',col)))
 const bill=(name,c,art,theme='Gigs')=>poster(name,theme,r(0,0,300,400,c)+art)
 bill('Brass After Dark',K,txt('BRASS',86,102,Y)+serif('After Dark',125,48,P)+
 n(5,i=>pen('M'+(24+i*12)+' 144v112a80 80 0 0 0 '+(152-12*i)+' 0V166',[Y,O,P,C,B][i],9))+
 path('M169 292Q208 271 206 179L289 146Q266 219 206 313Z',Y)+rot(-22,245,161,e(245,161,54,19,Y)+e(245,161,45,13,K))+
 n(3,i=>rot(-22,245,160,d(224+21*i,158,5,P)))+star(147,190,27,C)+star(105,237,13,O)+micro('THE HALL    /    9 PM    /    QUINTET',382,C))
 bill('Sugar Rush',P,rays(150,200,20,O)+d(150,200,126,K)+d(150,200,119,C)+
 n(16,i=>rot(i*22.5,150,200,path('M150 200Q250 170 209 98A119 119 0 0 1 240 123Q272 205 150 200',i%2?B:O)))+
 rot(-12,150,200,n(2,i=>serif('SUGAR',188-i*6,77,i?Y:K,266)+serif('RUSH',255-i*6,85,i?Y:K,256)))+
 star(44,76,20,C)+star(262,322,21,C)+r(47,365,206,21,K)+micro('DANCE TILL THE LAST TRAIN',379,C,182))
 bill('One More Side',C,txt('ONE MORE',66,72,K)+txt('SIDE',133,88,K,184,'Helvetica',107)+d(251,102,33,O)+star(251,102,23,C)+
 n(22,i=>d(90,319,174-i*6,i%2?'#3c3741':K))+d(90,319,58,O)+d(90,319,5,C)+
 pen('M271 148L242 152V245L181 309',K,13)+pen('M271 148L242 152V245L181 309',C,4)+rot(39,180,307,r(169,287,21,43,Y)+r(172,291,15,16,K))+rot(-90,286,274,txt('SUNDAY RECORD EXCHANGE',274,11,K,208,'Courier',286)))
 bill('Midnight Keys',T,d(164,197,128,O)+n(12,i=>rot(-40,150,202,r(12+i*23,112+Math.sin(i*.52)*24,21,145,C)+(i%7===2||i%7===6?'':r(27+i*23,103+Math.sin(i*.52)*24,12,94,T))))+
 r(0,0,300,66,T)+serif('MIDNIGHT',52,49,C)+r(0,320,300,80,T)+txt('KEYS',378,76,C)+star(248,271,24,Y)+star(44,99,14,Y))
 bill('Stereo Club',Y,txt('STEREO',75,86,K)+r(15,93,270,218,K)+
 n(2,i=>g('translate('+(82+136*i)+' 202)',n(8,j=>e(0,0,62-j*7,98-j*11,'none',i?P:A,j===7?8:3))+d(0,0,6,Y)))+
 txt('CLUB',381,83,K,191,'Helvetica',112)+r(221,326,62,55,K)+txt('45',369,43,Y,50,'Georgia',252))
 bill('Tape Loop',B,n(6,i=>pen('M'+(40+i*14)+' -1V123C'+(40+i*14)+' 207 '+(280-i*14)+' 89 '+(280-i*14)+' 217V410',[C,Y,O,P,K,A][i],14))+
 rot(-10,150,206,r(22,125,256,162,K)+r(30,133,240,118,C)+txt('TAPE LOOP',174,41,K,220)+r(42,185,216,56,O)+r(78,195,144,35,K)+n(2,i=>d(79+142*i,212,23,K)+d(79+142*i,212,15,C)+n(6,j=>rot(j*60,79+142*i,212,r(77+142*i,195,4,8,K))))+path('M64 285L77 260H223L236 285',C)+d(91,275,6,K)+d(209,275,6,K))+star(246,55,29,C)+star(52,339,26,C))
 bill('Slow Bloom',M,n(3,i=>serif('SLOW',60+48*i,77,[O,P,C][i]))+
 n(17,i=>rot(i*360/17,150,249,e(150,183,21,66,i%2?P:O,M,2)))+d(150,249,46,Y)+n(40,i=>d(150+Math.cos(i*2.4)*Math.sqrt(i)*6,249+Math.sin(i*2.4)*Math.sqrt(i)*6,2.3,M))+serif('BLOOM',388,65,C,282))
 bill('Airwaves',C,r(14,13,272,296,B)+d(150,158,102,O)+n(12,i=>e(150,152,114-i*8,114-i*8,'none',C,2))+
 path('M97 309L146 135H154L203 309Z',K)+pen('M125 309L164 224H137L174 309',C,4)+d(150,138,17,K)+d(150,138,8,Y)+txt('AIRWAVES',367,61,K)+micro('INDEPENDENT RADIO   /   FM 88.9',386,K))
 bill('Deep End',A,n(12,i=>pen('M-10 '+(38+i*32)+' q40 -39 80 0t80 0t80 0t80 0',B,18))+
 path('M0 0H300V95Q253 52 219 90T136 90T49 90Q23 62 0 91Z',B)+txt('DEEP END',65,70,C)+
 d(146,220,102,K)+d(146,220,93,O)+path('M49 232Q91 160 154 212T241 198Q223 317 144 317Q71 316 49 232',K)+
 n(4,i=>d(92+29*i,231+Math.sin(i)*33,9-i,C))+r(0,369,300,26,B)+micro('POOL PARTY    /    PIER SEVEN',386,C))
 bill('Night Bus',K,d(224,124,126,P)+d(259,91,102,K)+star(68,69,26,Y)+star(185,40,8,C)+
 n(18,i=>r(i*17,180+Math.sin(i*14)*39,16,128,T)+n(5,j=>r(i*17+3,190+Math.sin(i*14)*39+j*13,6,5,(i+j)%3?K:Y)))+
 rot(-7,150,235,r(29,182,241,93,O)+r(38,190,220,38,K)+n(6,i=>r(41+36*i,194,29,29,i===5?Y:A))+r(29,242,241,8,C)+n(2,i=>d(74+150*i,273,20,K)+d(74+150*i,273,9,C)))+txt('NIGHT BUS',363,63,C)+micro('LAST DEPARTURE     02.30 AM',384,P))
 bill('Hi Hat',O,txt('Hi',164,197,K,156,'Georgia',91)+txt('Hat',377,159,K,276,'Georgia')+
 pen('M223 4V287',C,7)+n(2,i=>e(154,183+23*i,149,12,C,K,3))+e(223,163,23,10,C,K,3)+star(260,78,30,Y)+micro('TRIO',114,K,46).replace('x="150"','x="189"'))
 bill('Fuzz Tone',L,n(10,i=>rot(i*18,150,198,e(150,198,44,236,'none',K,6)))+
 rot(-9,150,200,r(15,103,270,177,K)+txt('FUZZ',186,98,L)+txt('TONE',267,98,L))+
 d(224,309,40,O)+rot(14,224,309,txt('LIVE',317,26,C,65,'Helvetica',224)))
 bill('Velvet Echo',C,n(8,i=>path('M'+(20+i*11)+' 327V158a'+(130-i*11)+' '+(130-i*11)+' 0 0 1 '+(260-i*22)+' 0V327Z',[M,O,P,Y,C,P,O,M][i]))+
 d(150,207,52,K)+n(9,i=>e(150,207,47-5*i,47-5*i,'none',P,1))+d(150,207,13,Y)+d(150,207,4,K)+serif('Velvet Echo',382,55,M))
 const op=(name,c,s)=>bill(name,c,s,'Optical')
 op('Lemon Drop',C,r(14,14,272,372,G)+n(10,i=>d(150,168+i*8,136-i*12,i%2?K:Y))+
 path('M145 243Q146 284 118 319A34 34 0 1 0 182 319Q154 284 155 243',Y)+e(134,337,6,11,C))
 op('Blink Twice',O,n(2,i=>g('translate(0 '+i*188+')',path('M-8 113Q150 -54 308 113Q150 278 -8 113',C)+d(150,113,82,K)+n(25,j=>rot(j*14.4,150,113,path('M142 35L150 87L158 35Z',i?A:P)))+d(i?178:122,111,41,K)+d(i?163:107,97,12,C)))+star(36,208,20,Y)+star(264,208,20,Y))
 op('Velodrome',K,n(11,i=>rot(-32,150,200,'<rect x="'+(-14+i*12)+'" y="'+(34+i*12)+'" width="'+(328-i*24)+'" height="'+(332-i*24)+'" rx="'+(149-i*12)+'" fill="none" stroke="'+[O,Y,C,K][i%4]+'" stroke-width="11"/>'))+rot(-32,150,200,txt('84',222,67,C,66)))
 op('Open Late',P,n(9,i=>path('M'+(i*14)+' 400V161a'+(150-i*14)+' '+(150-i*14)+' 0 0 1 '+(300-i*28)+' 0V400',[K,B,O,Y,C,G,P,B,K][i]))+
 d(150,182,29,Y)+star(150,182,22,C)+n(6,i=>n(12,j=>{
 let t=i*i*3.25,u=(i+1)**2*3.25
 return path('M'+(150+(j-6)*(7+t*.18))+' '+(283+t)+'l'+(7+t*.18)+' 0L'+(150+(j-5)*(7+u*.18))+' '+(283+u)+'h-'+(7+u*.18)+'Z',(i+j)%2?K:C)
 })))
 op('Folding Paper',C,n(6,i=>n(3,j=>g('translate('+(15+j*90)+' '+(20+i*60)+')',path('M0 0H90L0 60Z',[O,B,Y][(i+j)%3])+path('M90 0V60H0Z',[T,P,K][(i*2+j)%3])+path('M0 0L45 30L0 60Z',i%2?C:K)))))
 op('Sidewinder',M,n(7,i=>pen('M'+(24+i*16)+' -2V87 Q'+(24+i*16)+' '+(216-i*16)+' 150 '+(216-i*16)+' Q'+(176+i*16)+' '+(216-i*16)+' '+(176+i*16)+' 246V402',[O,'#ce3258',P,'#ffd0bb',Y,'#fa9233',O][i],16.5))+d(71,313,52,P)+star(71,313,40,M)+d(70,313,8,C))
 op('Spool',B,n(37,i=>e(150+Math.sin(i*.17)*48,41+8.8*i,87+Math.cos(i*.35)*18,32,'none',i<18?L:C,1.8))+d(58,352,31,O)+d(58,352,7,B))
 op('Signal Flag',C,n(4,i=>g('translate('+(i%2*135+15)+' '+(Math.floor(i/2)*185+15)+')',r(0,0,135,185,[T,O,Y,K][i])+n(5,j=>rot(-10*j,67,92,e(67,92,56-j*9,83-j*14,'none',i%2?C:K,5)))+d(67,92,10,i%2?Y:O))))
 op('Ultraviolet',K,n(55,i=>rot(i*3.27,150,200,e(150,200,200,64,'none',i%2?'#b283ff':B,1.7)))+star(150,200,63,L)+star(150,200,26,K))
 op('Low Tide',C,d(150,151,132,O)+n(15,i=>pen('M-30 '+(173+i*14)+'q45 -40 90 0t90 0t90 0t90 0',i%2?C:T,14))+r(0,366,300,34,C)+micro('LOW TIDE    •    06  42',384,T))
 op('Loose Ends',Y,n(7,i=>g('translate(0 '+i*56+')',n(6,j=>rot((j+i)%2?180:0,25+50*j,32,path('M'+j*50+' 32a25 25 0 0 1 50 0v25h-50Z',[K,O,P,C,B][(j+2*i)%5])+d(25+50*j,32,12,Y))))))
 op('Spin Cycle',T,n(32,i=>rot(i*11.25,150,202,path('M150 202C214 117 250 152 310 73Q217 100 207 131Q176 148 150 202',i%2?P:Y)))+d(150,202,69,O)+d(150,202,51,K)+star(150,202,41,C)+r(51,10,198,21,T)+micro('SPIN    /    CYCLE',24,C,174))
}
