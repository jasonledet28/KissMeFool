// Balcony Books. Original spot drawings in the catalogue's order, on a 300 × 240 plate.
globalThis.classicPrint=function(g,i){
 const ink='#30261f',paper='#fff6dd',sun='#f5c451',berry='#bd5840',rose='#eaa397',
  pool='#95c4b2',sky='#8db9d0',pine='#254f50',grass='#abc168',leaf='#498770',
  clay='#ef8c59',wood='#ab7959',sea='#47647d'
 g.save()
 g.lineJoin=g.lineCap='round'
 function draw(path,fill,width=6,color=ink){
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke(path)}
 }
 const p=(d,...style)=>draw(new Path2D(d),...style)
 const l=(d,w=4,c=ink)=>p(d,null,w,c)
 function oval(x,y,w,h,fill,line=5){
  const path=new Path2D()
  path.ellipse(x,y,w,h,0,0,Math.PI*2)
  draw(path,fill,line)
 }
 function at(x,y,a,s,f){
  g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);f();g.restore()
 }
 function spark(x,y,s=1){
  at(x,y,.08,s,()=>p('M0-20Q2-4 15 0Q3 3 0 20Q-3 3-15 0Q-2-4 0-20Z',sun,3))
 }
 function flower(x,y,s,c){
  at(x,y,.23,s,()=>{
   p('M-12-16C-15-42 14-39 13-15C36-26 42 2 18 6C36 23 9 37 1 16C-10 39-36 17-17 6C-43 2-32-25-12-16Z',c,4)
   oval(0,-2,9,9,sun,4)
  })
 }
 switch(i){
 case 0: // The late watch, with a heart-shaped second hand
  l('M125 42C88 5 57 32 69 47C89 67 91 14 51 26',6)
  at(153,136,-.25,1,()=>{
   oval(0,-102,19,17,sun)
   oval(0,-102,9,8,paper,3)
   p('M-14-79L-15-96L15-96L13-77Z',clay)
   oval(0,3,83,82,clay)
   oval(0,-2,82,80,sun)
   oval(-1,-2,67,65,paper)
   for(let n=0;n<12;n++)at(0,-2,n*Math.PI/6,1,()=>l('M0-56L0-48',n%3?4:7))
   l('M-31-15L0-2L14-43',8)
   l('M0-2L23 23',4,berry)
   p('M32 34C6 35 9 13 23 19C21 4 44 9 32 34Z',berry,2)
   oval(0,-2,7,7,berry,4)
  })
  spark(236,52);spark(53,151,.7)
  break
 case 1: // A looking-glass reflecting a chequered hill
  at(142,109,.22,.94,()=>{
   p('M-18 66Q0 85-15 111C-27 140 25 137 16 113Q2 83 18 64Z',berry)
   oval(0,-8,77,88,berry)
   oval(0,-11,68,82,sun,4)
   oval(0,-10,56,70,sky)
   p('M-53 11Q-15-21 55 2Q49 56 0 60Q-37 60-53 11Z',paper,4)
   p('M-50 11Q-34 3-27 2L-21 21L-39 30ZM-26 39L-21 21L2 17L4 44L-14 53ZM0-5L26-4L24 19L2 17ZM24 19L51 22L34 44L22 42Z',pine,0)
   l('M-36-22L-10-55M-20-20L-7-37',7,paper)
   oval(0,-93,12,10,rose,4)
  })
  spark(238,105);spark(68,44,.75)
  break
 case 2: // A folded island chart
  p('M32 68L101 27L173 51L249 30L271 177L188 209L116 186L42 216Z',sun)
  p('M42 75L104 40L172 63L241 42L260 168L188 196L114 174L52 202Z',sky,3)
  p('M68 154C45 114 104 131 108 93Q112 66 149 85C190 111 197 52 226 92S188 132 192 159Q193 183 153 158C123 138 108 182 68 154Z',grass,4)
  l('M101 31L116 183M173 52L188 206',3,wood)
  g.setLineDash([6,10]);l('M80 146Q65 97 129 119T207 100',5);g.setLineDash([])
  l('M187 82L226 119M224 80L190 119',11,berry)
  oval(81,147,6,6,berry,3)
  l('M42 42L33 26M57 35L57 17M236 200Q246 211 260 199Q272 209 282 197',5)
  break
 case 3: // Tracks in the undergrowth
  p('M53 194Q37 119 26 98Q67 98 101 165Q83 72 111 21Q147 49 153 135Q183 38 244 35Q238 104 194 147Q229 117 274 131Q252 182 198 200Z',leaf)
  l('M46 121L86 187M116 53L137 159M218 60L168 146M250 145L205 178',5,grass)
  at(147,142,-.15,1,()=>{
   p('M-58 30C-54 12-33 13-27-12C-18-37 14-34 25-11C30 7 56 6 58 31C59 68 25 58 2 54C-23 51-66 74-58 30Z',clay)
   for(const x of [-66,-25,19,61])at(x,Math.abs(x)>50?-22:-57,x*.009,1,()=>oval(0,0,17,24,sun))
   l('M-43 36L-21 31M43 30L22 26M0-17L-2 2',6)
  })
  break
 case 4: // A purloined carrot
  p('M179 93C143 14 210 0 202 66C235-12 291 29 222 74C285 55 277 121 190 97Z',grass)
  l('M186 91L237 44M194 90L236 86M186 77L183 48',4,pine)
  p('M44 207Q75 152 133 78C164 36 230 97 199 129Q161 168 52 216Z',clay)
  l('M115 103L134 117M152 158L141 145M84 152L95 161M177 91L185 99',5)
  l('M133 91Q154 66 169 80',7,sun)
  oval(190,187,6,5,wood,3);oval(221,164,10,8,wood,3);oval(71,95,6,6,wood,3)
  l('M97 64L80 45M80 72L50 65',5)
  break
 case 5: // Rowing on the river
  oval(162,101,67,67,sun,0)
  p('M25 115Q131 133 269 99Q246 168 199 174L85 179Q46 164 25 115Z',berry)
  p('M26 115Q148 119 269 99L261 119Q139 142 37 135Z',paper,5)
  l('M72 153L84 158M223 139L213 147',4)
  p('M187 68L201 78L124 163L116 188L77 221L54 201L89 163L112 154Z',wood)
  l('M105 171L75 201M39 191L23 191M144 195Q164 206 186 193Q206 205 233 190M160 217L197 215M30 170L55 171',5,sea)
  l('M28 48Q72 16 111 38M59 43Q75 50 103 54M250 66L271 61',5,pine)
  break
 case 6: // The key in the roses
  p('M75 142Q18 133 34 71Q87 82 75 142ZM194 152Q201 94 266 112Q249 166 194 152ZM112 74Q112 28 168 22Q160 67 112 74Z',leaf)
  l('M70 135L48 94M203 145L247 124M120 66L151 37',4,grass)
  at(106,89,-.68,1,()=>{
   p('M-11 24H10V128H39V146H23V156H38V173H-11Z',sun)
   oval(0,0,47,47,sun,6);oval(0,0,25,25,paper)
   l('M-32-13Q-25-30-8-34',5,paper)
  })
  flower(59,161,.8,rose);flower(201,65,1.13,berry);flower(248,82,.6,rose)
  break
 case 7: // Geppetto’s bench
  p('M44 128L177 95L258 131L270 172L126 219L43 176Z',wood)
  p('M44 128L186 89L258 131L120 173Z',sun)
  l('M120 173L126 217M59 151L90 170M143 182L237 152M160 192L185 185',4)
  at(132,91,-.36,1,()=>{
   p('M-10-11Q-3 18-14 63Q-6 77 15 64L10-12Z',clay)
   p('M-63-51L63-46L58 4L-66-2Z',wood)
   p('M-66-52L-39-51L-44 0L-69-2Z',sun)
   l('M-20-31L33-29M7-17L44-16',4)
  })
  l('M211 119C249 104 211 62 204 93C197 120 271 98 257 62',9,clay)
  l('M55 67L32 57M55 87L27 91',5)
  break
 case 8: // A mended velvet heart
  p('M147 215C118 192 12 109 59 53Q103 3 152 71C200-9 290 55 237 130Q204 176 147 215Z',berry)
  g.setLineDash([7,10])
  l('M147 196C103 158 40 106 70 63Q104 24 152 93C201 11 268 63 225 124Q191 166 147 196Z',5,paper)
  g.setLineDash([])
  p('M106 116L159 91L187 137L133 166Z',rose,4)
  l('M120 102L126 115M143 91L148 104M161 114L177 106M171 132L187 122M142 152L149 165M163 141L171 154M110 136L126 127M120 154L135 145',4)
  l('M200 155C256 127 233 199 265 166',4,berry)
  spark(39,43,.7);spark(244,189,.8)
  break
 case 9: // Honey from the comb
  p('M94 92C55 119 54 178 97 209Q145 225 206 207C243 181 237 114 206 89Z',sea)
  p('M74 124Q142 143 223 121L231 151Q153 176 67 154Z',sky,4)
  p('M91 80Q131 67 208 75C224 77 223 99 208 101Q154 116 87 105C72 100 76 83 91 80Z',pool)
  p('M123 77L202 27Q217 16 224 30Q232 39 215 47L149 86Z',wood)
  at(202,37,-.52,1,()=>{
   for(let j=-1;j<=1;j++)oval(j*15,0,9,22,clay,4)
  })
  p('M87 84Q110 59 139 70C160 72 175 59 201 72C241 87 197 83 200 125C199 154 174 142 180 119C181 93 157 95 156 124L157 157C158 181 126 187 131 150C139 100 124 83 108 100Q88 107 87 84Z',sun,5)
  l('M140 142L141 157M184 80L195 79',5,paper)
  spark(56,78);spark(251,128,.7)
  break
 case 10: // Little house at the fork
  p('M38 141Q134 191 251 116L263 133Q222 172 177 177L188 221L123 219Q136 182 28 162Z',wood)
  p('M70 105L133 47L214 88L206 153Q135 173 80 153Z',clay)
  p('M52 101L132 25L234 84L219 102L135 55L66 118Z',berry)
  p('M99 161L96 111Q118 92 135 107L139 162Z',pine,5)
  oval(124,132,4,4,sun,0)
  p('M155 96L190 95L191 129L156 131Z',sun,4)
  l('M173 98L174 127M158 114L190 112M149 189L157 212M163 181L169 198',4)
  p('M235 129Q225 95 269 76Q273 118 235 129ZM49 144Q4 139 18 93Q56 107 49 144Z',grass,5)
  break
 case 11: // A veterinary stethoscope
  l('M68 49C36 146 146 165 148 54M97 123C80 230 237 253 218 114',17)
  l('M68 49C36 146 146 165 148 54M97 123C80 230 237 253 218 114',7,leaf)
  oval(72,47,15,11,sun);oval(143,53,15,11,sun)
  oval(217,87,35,35,sea);oval(213,82,30,30,pool);oval(213,82,14,14,paper,4)
  at(165,156,-.3,.9,()=>{
   p('M-20 8Q0-28 20 9C28 32 11 22 0 22Q-29 30-20 8Z',berry,4)
   for(const x of [-24,0,24])oval(x,x?-11:-21,7,10,clay,4)
  })
  spark(56,174,.8);spark(258,151,.7)
  break
 }
 g.restore()
}
