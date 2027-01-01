function mountain(){
 const p=group(null,'Mountain Guy'),mix=(a,b)=>a+(b-a)*t
 for(const side of [-1,1]){
  const x=side*mix(19.5,18.7)
  const foot=group(p,'Footing',0,0,-side*mix(6.5,6.25))
  rod(foot,milk,mix(4.05,3.9),[x,25,0],[x,120,0])
  shoe(foot,side,x,1)
  const boot=foot.children[1]
  boot.scale.set(mix(1.09,1.06),mix(1.125,1.06),mix(1.05,1.06))
  // Taper the early ankles, leaving the heel and the patch full width.
  for(const m of boot.children){
   if(!m.geometry)continue
   const v=m.geometry.attributes.position
   for(let i=0;i<v.count;i++){
    const y=v.getY(i)+m.position.y
    const taper=Math.max(0,Math.min(1,(y-15)/12))*(1-t)
    v.setX(i,v.getX(i)*(1-.25*taper))
    v.setZ(i,v.getZ(i)*(1-.15*taper))
   }
   m.geometry.computeVertexNormals()
  }
  const badge=boot.getObjectByName('Smiley patch')
  badge.position.x=side*mix(12.25,14)
  badge.rotation.z=side*.18*(1-t)
 }
 const body=group(p,'Ridge'),aspect=mix(.72,.78)
 const radius=y=>mix(2+(230-y)*.485,28+(179-y)*(y>179?23/47:42/86))
 // The outside rock points spread toward the rim as the scallops even out.
 const hem=[89,106,92,112,98,112,92,106],angle=[0,15,30,47,90,133,150,165]
 const edge=Array.from({length:17},(_,i)=>{
  const a=mix(angle[i%8]+180*Math.floor(i/8),i*22.5)*PI/180
  const y=mix(hem[i%8],90+18*(i%2)),r=mix(2+(230-hem[i%8])*.485,71-7*(i%2))
  return [a,y,r]
 })
 skin(body,milk,[0,1,2,3,4,5,6,7,8],(row,theta,i)=>{
  const j=Math.floor(i/4),s=i%4/4,A=edge[j],B=edge[j+1],a=A[0]+(B[0]-A[0])*s
  if(row<=1){
   const cut=fn=>A[2]*fn(A[0])*(1-s)+B[2]*fn(B[0])*s
   const r=A[2]*(1-s)+B[2]*s
   return [mix(cut(sin),r*sin(a)),A[1]+(B[1]-A[1])*s,row*aspect*mix(cut(cos),r*cos(a))]
  }
  const y=[0,0,135,160,179,211,226,230,231.3][row]
  const r=row===8?.02:row===7?mix(2.2,2.7):radius(y)
  return [r*sin(a),y,r*cos(a)*aspect]
 },64)
 for(const side of [-1,1]){
  const x=mix(7.25,7.6)
  const eye=ball(body,ink,side*x,164,aspect*sqrt(radius(164)**2-x*x)+1.22*(1-t),mix(3.7,3.75),mix(8.15,8),mix(3.3,3.45))
  eye.rotation.x=-.33*t;eye.userData.eye=side
 }
 const surface=(a,y,r=.38)=>[(radius(y)+r)*sin(a),y,(radius(y)+r)*cos(a)*aspect]
 let prev
 for(let i=0;i<=96;i++){
  const y=mix(182.5,182)+mix(9.5,8)*abs(((i/6)%2)-1)
  const next=surface(i*TAU/96,y,mix(.37,.70))
  if(i)rod(body,ink,mix(.91,.83),prev,next,mix(.91,.83),6)
  prev=next
 }
 for(const side of [-1,1]){
  const a=side*mix(1.25,.53)
  rope(body,t>.5?0xae997e:cocoa,mix(.42,.65),[surface(a,mix(side>0?136:115,111)),surface(a,mix(side>0?148:130,119))])
 }
 if(t<=.5)rope(body,cocoa,.42,[surface(-1.27,185),surface(-1.27,209-12*t)])
 const tree=group(p,'Evergreen',mix(-39,-41),mix(158,151),-5*t)
 tree.rotation.set(0,-.79*t,mix(.77,1.11),'YXZ')
 rod(tree,cocoa,mix(1.05,1.9),[0,-3,0],[0,mix(17,21),0])
 for(let j=0;j<3;j++){
  const r=mix(10.5-j*2.5,10.3-j*1.9),y=mix(3+5.65*j,8.5+7*j)
  rod(tree,[0x536f3c,0x6e914b,0x86a75a][j],r,[0,y,0],[0,y+mix(10.4,11),0],.21,16)
  if(t<=.5)ring(tree,ink,0,y,0,r,.54*(1-t),PI/2)
 }
 tree.children.forEach(m=>m.userData.ridgeFeature='tree')
 body.children.forEach(m=>{if(!m.userData.eye)m.userData.ridgeFeature='hem'})
 function billow(x,y,z,size){
  const g=group(p,'Cloud',x,y,z);g.scale.setScalar(size)
  ball(g,t>.5?light:milk,0,-1,0,mix(18,20),mix(3.3,6),mix(9,15))
  for(const [a,b,r,u,v,w] of [[-14.6,-.4,3.4,-13,1,8],[-9,3,5.6,-5,6,8.5],[0,7,7.5,3,7,10],[8.6,3,4.8,11,2,6],[14,-.1,4,13,1,8]]){
   const h=mix(r,w)
   ball(g,t>.5?light:milk,mix(a,u),mix(b,v),0,h,h*(1-.1*t),h,18)
  }
 }
 billow(mix(-30,-36),mix(217,216),mix(-10,-13),mix(.65,.62))
 billow(mix(33,37),mix(202,200),mix(19,11),mix(1.02,.84))
 return p
}
function pigeon(){
 const p=group(null,'Pigeon'),mix=(a,b)=>a+(b-a)*t
 const tint=(a,b)=>[16,8,0].reduce((c,n)=>c|(Math.round(mix((a>>n)&255,(b>>n)&255))<<n),0)
 const paper=tint(0xfff9ea,milk),wingPaper=tint(0xede9df,0xf4f1e7),coal=tint(0x474345,0x51494b)
 const bill=tint(0xed8139,0xf38638),gold=tint(0xf2b840,yellow)
 const between=(a,b)=>a.map((row,i)=>row.map((v,j)=>mix(v,b[i][j])))
 for(const side of [-1,1]){
  const x=mix(21.7,19)*side,z=mix(-side*8.7,1)
  rod(p,ink,mix(1.85,2.35),[x,4,z],[x,38+t,z])
  const foot=group(p,'Foot',x,0,z)
  foot.rotation.y=side*mix(.1,.18)
  const rows=between([[0,0,0,4],[0,9.4,13,4],[1.4,9.8,13.9,5],[3.4,9.3,11.5,3.3],[6.7,7.2,8,.3],[8.2,4.4,5,-1],[8.6,0,0,-1]],
   [[0,0,0,8],[0,9,14.5,8],[2.1,9.6,15.3,8],[5,9,14,6],[7,7,10,3],[8,5,8,2],[8.8,0,0,1]])
  accent(lathe(foot,gold,rows,20),-6)
 }
 const tail=group(p,'Tail')
 tail.rotation.y=-PI/2
 const fan=between([[-51,86],[-68,86],[-73,66],[-82,55],[-95,39],[-81,27],[-51,53],[-41,69]],
  [[-51,84],[-61,73],[-65,59],[-72,53],[-89,39],[-76,26],[-43,47],[-37,78]])
 accent(poly(tail,coal,fan,28-t,0,0,0,mix(.65,1)),-7)
 // Corresponding rings keep neck bands continuous as the head rounds
 // and the breast shortens.
 const body=between([
  [26,0,0,1],[27.2,17,22,0],[30,32,39,-1],[34,43,50,-.5],[39,51,60,0],[47,56,66,1],
  [56,59.1,70,1.2],[66,60.2,72,1.3],[78,58.1,72,1.4],[90,54.2,67.4,2.8],[101,48,58,6],
  [112,41,46.5,11],[116.7,34.5,37,15],[124,29.8,30.5,18],[134,24,25.3,19],[145,22,22.5,19],
  [152,24.4,24.6,19],[162,25.5,25.6,19],[170,24.1,24,19],[178,19.4,19.8,19],[185,10,10,19],[187,0,0,19]],[
  [23,0,0,0],[23.7,26,32,0],[27,39,46,0],[34,50,57,0],[39,54,60,0],[45,57,62,0],
  [58,60,63,1],[65,59.5,61.5,2],[72,59,60,3],[88,54,54,6],[97,48.5,49.5,8],
  [106,43,45,10],[110,40,42,11],[115,37,39,12],[126,31,33,14],[136,29,29.5,15],
  [148,29.5,31,15],[158,32,32,15],[170,31,31,15],[181,25,25,14],[188,15,15,14],[191,0,0,14]])
 for(const [a,b,c] of [[0,13,paper],[13,14,tint(0xd8b6c3,0xdfb7c2)],[14,15,tint(0x86b2a6,0x88bbb6)],[15,21,paper]]){
  // Ease the breast and crown of the head between the drawn profiles.
  // Keep both collar bands and the two animated neck rings intact.
  const rows=[]
  for(let j=a;j<=b;j++){
   const bow=j>=13&&j<=15?5.5*(1-t):0
   rows.push([...body[j],bow])
   if(j===b||j>=13&&j<=15)continue
   for(const u of [1/3,2/3]){
    const row=body[j].map((v,k)=>{
     const end=body[j+1][k]
     const startSlope=j?(end-body[j-1][k])/2:end-v
     const endSlope=j+2<body.length?(body[j+2][k]-v)/2:end-v
     return v+(end-v)*u*u*(3-2*u)+u*(1-u)*((1-u)*startSlope-u*endSlope)
    })
    rows.push([...row,j===12?5.5*(1-t)*u:0])
   }
  }
  const section=skin(p,c,rows,([y,x,z,d,bow],angle)=>{
   return [x*sin(angle),y-bow*(.43+.57*cos(angle)**2),d+z*cos(angle)]
  },40)
  if(a===15)section.name='Head'
 }
 for(const side of [-1,1]){
  const wing=group(p,'Folded wing',side*52,82,-10)
  wing.rotation.x=1.03;wing.rotation.z=.135*side
  const undo=wing.quaternion.clone().invert()
  // Match the stripe boundaries on the folded feather to the smooth
  // wing in shoulder space, rather than sliding bands on the surface.
  const quills=[
   [-74,71,-74,71,74,0],[-69,79,-70,65,71,3],[-63,88,-61,61,68,5],[-57,94,-48,60,65,7],
   [-52,99,-37,60,63,9],[-47,104,-27,61,61,10],[-42,108,-18,63,59,11],[-36,111,-10,66,57,12],
   [-31,114,-4,70,56,12],[-26,116,2,74,55,12],[-18,117,7,80,54,11],[-9,117,10,87,53,10],
   [0,115,12,96,52,9],[7,112,12,101,51,7],[11,108,11,108,50,0]
  ]
  const smooth=[[-54,0,0],[-51,6,11],[-42,9,19],[-31,11,24],[-25,11.5,25.6],[-20,12,27],[-9,12,28],[-3,12,28],
   [3,12,28],[8,12,27.5],[14,12,27],[26,11,21],[33,9,15],[37,6,10],[39,0,0]]
  for(const [i,j,c] of [[0,3,wingPaper],[3,5,coal],[5,8,wingPaper],[8,10,coal],[10,14,wingPaper]]){
   accent(skin(wing,c,quills.slice(i,j+1),([z0,y0,z1,y1,x,r],a,_,k)=>{
    const u=(1-cos(a))*.5
    const y=y0+(y1-y0)*u-2*sin(a)**2*r/12
    const z=z0+(z1-z0)*u-3.4*sin(a)**2*r/12+Math.max(0,-z0-42)*.04
    const lateral=Math.min(x,49+(z0+74)*.6)+sin(a)*r+u*Math.min(r,2)
    const q=new T.Vector3(side*(lateral-52),y-82,z+10).applyQuaternion(undo)
    const [h,rx,rz]=smooth[k+i]
    return [mix(q.x,side*rx*sin(a)),mix(q.y,h),mix(q.z,-rz*cos(a))]
   },30),-1)
  }
  const eye=ball(p,ink,side*mix(9.8,12),mix(162.6,160),mix(42,45.7),mix(5,5.1),mix(6.5,6.7),mix(2.6,2.2))
  eye.rotation.y=side*mix(.405,.42);eye.userData.eye=side
 }
 const beak=group(p,'Orange bill',0,mix(151.9,151),mix(41.4,44))
 const corners=between([[-10.3,0,0],[-5.5,3.8,1.45],[0,5.2,1.8],[5.5,3.8,1.45],[10.3,0,0],[0,-11.4,1.2]],
  [[-10,0,0],[-5,4,0],[0,8,0],[5,4,0],[10,0,0],[0,-8,0]])
 const tip=[0,mix(4.9,-1),mix(18.2,19)]
 accent(skin(beak,bill,[0,1],(u,a,i)=>u?tip:corners[i],6),-9)
 for(const i of [0,4])accent(rod(beak,ink,t*.9,corners[i],tip),-9)
 const crown=group(p,'Crown',mix(-3.8,-3),mix(181.6,184),mix(17,13))
 crown.rotation.z=.15
 accent(skin(crown,gold,[0,1,2,3,4],(u,a,i)=>{
  const x=sin(a),z=cos(a)
  if(u===0)return [0,1,0]
  if(u===1)return [mix(16.8,17)*x,(.8+2*z*z)*(1-t),mix(16.8,17)*z]
  const tooth=(i%4)/4,phase=1-2*Math.min(tooth,1-tooth)
  const r=mix(24.8,21+7*phase)
  if(u===2)return [r*x,mix(26-11*abs(sin(2*a)),11+phase*(i===0?18:11)),r*z]
  if(u===3)return [11*x,mix(16.2,14.8),11*z]
  return [0,mix(32.2,24.7),0]
 },24),-2)
 accent(lathe(crown,tint(0xf2b840,0xe4a12d),[[-2*t,0],[-2*t,17.5],[2,18.8],[3,0]],24),-2)
 return p
}
function bloom(){
 const silver=0xd0d1ce,marigold=0xf2b84e
 const f=(a,b)=>a+(b-a)*t
 const p=group(null,'Mrs. Bloom')
 for(const s of [-1,1]){
  rod(p,milk,f(4.65,4.6),[20*s,20,0],[20*s,f(102,106),0])
  shoe(p,s,20*s,f(.835,.89))
  const high=p.children[p.children.length-1]
  high.scale.x=f(.96,.89);high.rotation.y=s*f(.42,.088)
 }
 const skirt=group(p,'Skirt')
 skin(skirt,t>.5?light:milk,[[0,82],[f(52,50),77],[f(56,51),89],[0,92]],([r,y],a)=>{
  const scallop=7*sqrt(abs(cos(PI*2.5*sin(a))))+2.6*sin(a)**2
  return [r*sin(a),y===77?f(76.5-scallop,77+6*(1-cos(12*a))):y,r*f(.675,.78)*cos(a)]
 },96)
 const coat=group(p,'Coat')
 const rows=[[85,0,0],[85,f(64,55),f(43,42)],[87,f(63,57),f(42.5,44)],[93,f(59,56),f(39.8,44)],[f(125,124),46,f(31,36)],[f(153,151),f(39,40),f(26.3,30)],[f(161,160),f(34,36.5),f(23,28)],[f(168,166),f(22,25),f(15,22)],[f(169,167),0,0]]
 skin(coat,marigold,rows,([y,r,d],a)=>[r*sin(a),y+(y<94?4*(1-t)*sin(a)**2:0),d*cos(a)],56)
 if(t<.75)collar(coat,rows,t)
 const rim=t>.5?cocoa:ink
 rope(coat,rim,f(1.48,.8),Array.from({length:48},(_,i)=>{let a=TAU*i/48;return [f(64,56.7)*sin(a),f(85+4*sin(a)**2,91.7),f(43.4,44.7)*cos(a)]}),true,true)
 for(let j=0;j<3;j++){
  const y=f(99+17*j,103+16*j)
  ball(coat,ink,0,y,f(39-(y-94)*.25,43-(y-94)*.24),3.12,f(3.35,3.1),2.5,12)
 }
 for(const s of [-1,1]){
  if(t<.5)rope(coat,ink,.6,[[s*49,101,19.7],[s*46,110,19.2]])
  if(t>=.75)accent(ball(coat,light,s*13.8,157,27,14,11,5.2)).rotation.z=-s*.32
  const sleeve=group(p,'Sleeve',s*f(40,34.5),151,f(s===1?2:0,1))
  sleeve.rotation.z=s*f(s===1?.65:.505,.53)
  sleeve.rotation.x=f(s===1?-.35:.36,0)
  const cuff=f(-40,-37),w=14+t
  accent(lathe(sleeve,marigold,[[cuff,0],[cuff,w],[cuff+4,w],[-12,f(13.3,14.5)],[2,f(12.7,13.5)],[9,9.5],[13,5],[14,0]],24),-4)
  accent(lathe(sleeve,rim,[[cuff+5,w+.4],[cuff+6.3,w+.4]],24),-4)
  if(t<.5)accent(rope(sleeve,ink,.65,[[-s*10,-26,10],[-s*4,-27,13.2]]),-4)
  const by=f(117,124)
  poly(p,ink,[[0,0],[11*s,10-2*t],[(14-2*t)*s,6],[(14-2*t)*s,-4],[12*s,-8+2*t],[0,0]],4,0,by,f(-38,-36))
  rod(p,ink,1.2,[0,by,-37],[s*7,by-13,-40])
  rope(p,rim,.93,[[0,by,-36],[s*21,f(118,122),-32],[s*35,f(121,125),-24],[s*44,f(123,125),-15]],true)
 }
 const hx=f(-64,-60),hy=f(106,108),hz=f(-20,6)
 rod(p,milk,f(5.3,6),[f(-56,-50),121,f(-12,1)],[hx,hy,hz])
 hand(p,-1,hx,hy,hz).rotation.set(f(.21,0),f(-.54,0),f(-.45,-.42))
 // The handles and knuckles travel together as the carrying arm folds.
 bag(p)
 const groceries=p.getObjectByName('Groceries')
 groceries.position.set(f(84,78),f(31,36),f(30,8))
 groceries.rotation.set(0,f(-.38,0),f(-.075,-.04))
 const bread=groceries.getObjectByName('Baguette')
 bread.rotation.z=f(-.26,-.29);bread.rotation.x=f(-.24,-.405)
 for(const daisy of groceries.children.filter(m=>m.name==='Daisy'))daisy.scale.setScalar(f(.77,.66))
 const x=f(84,78),y=f(105,111),z=f(30,11)
 if(t<.75){
  rod(p,milk,6,[f(61,51),f(125,122),f(11,1)],[x-5,y+3.5,z-1])
  const grip=group(p,'Bag grip',x,y,z)
  ball(grip,milk,0,0,0,10,9,8.8)
  for(let j=-1;j<=1;j++)ball(grip,milk,j*4.9,j*2.2-5,1,4.8,5.2,6.7)
  ball(grip,milk,7,5,1,5.1,4.6,6)
 }else{
  rod(p,milk,6,[f(61,51),f(125,122),f(11,1)],[x-6,y+5.5,z+1.5])
  hand(p,1,x-6,y+5.5,z+1.5).rotation.set(0,.1,.82)
 }
 const head=group(p,'Head',0,f(202,204),1)
 accent(ball(head,milk,0,-t,f(3,1),45,f(42,41),39,36),-5)
 const hair=group(head,'Hair')
 // The nape recedes as the outer ring of curls becomes more pronounced.
 accent(ball(hair,silver,0,f(12,15),-12,f(54,50),f(49,45),f(43,39),32),-9)
 for(let j=0;j<13;j++){
  const a=j*TAU/13
  accent(ball(hair,silver,sin(a)*f(41,40),f(10,15)+f(39,35)*cos(a),f(-22,-13),f(15.5,14),f(15,14),f(23,19),18),-9)
 }
 const bun=group(hair,'Bun',f(5,0),f(59,57),f(-24,-18))
 accent(ball(bun,silver,f(-7,0),f(4,0),f(2,0),f(23,34),f(23,25),f(23,28),28),-8)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  accent(ball(bun,silver,22*sin(a),f(9,16)*cos(a),-2,f(15,13),f(10,12),f(17,13),18),-8)
 }
 for(const s of [-1,1]){
  accent(ball(hair,silver,s*f(10,14),f(43,35),f(25,16),f(21,25),f(20,17),f(19,16),24),-9).rotation.z=-s*.18*t
  accent(ball(hair,silver,s*33,f(37,27),f(20,14),19,f(17,15),f(19,16),24),-9).rotation.z=-s*.44*t
  accent(ball(hair,silver,s*f(43,44),f(20,16),f(16,9),f(15,11),f(16,14),f(15,11),18),-9)
  if(t<.5)accent(ball(hair,silver,s*46,9,10,10,11,13,18),-9)
  ball(head,milk,44*s,f(-5,-4),f(7,-1),f(8.5,7),9,7.8,18)
  rod(head,ink,1.1,[47*s,-4,f(13,2)],[s*f(50,46),-14,f(13,3)])
  accent(ball(head,yellow,s*f(50,46),f(-14,-15),f(13,3),6,7-t,5.7))
  const eye=ball(head,ink,s*f(20,19),-2,f(38.7,36.6),f(4.2,4),f(8,7.3),f(3.2,2.4))
  eye.rotation.y=s*f(.36,.34);eye.userData.eye=s*.5
 }
 const glasses=group(head,'Glasses',0,f(-3,-.85),f(44,39.8))
 glasses.rotation.z=-.026*(1-t)
 for(const s of [-1,1]){
  const lens=(x,y)=>[x,y,-.0125*(1-t)*x*x]
  const r=f(18.6,17.1)
  rope(glasses,ink,f(1.53,1.41),Array.from({length:20},(_,i)=>{
   const a=i*TAU/20
   return lens((20.8-t)*s+r*cos(a),r*sin(a))
  }),true,true)
  rope(glasses,ink,f(1.5,1.35),[[s*f(39,37),3,f(-19,0)],[44*s,4,f(-24,-12)],[48*s,4,f(-29,-31)],[46*s,-1,f(-35,-38)]],true)
  if(t<.5)rope(glasses,ink,.58,[lens(20*s-11,-6),lens(20*s-7,-1)])
 }
 rope(glasses,ink,f(1.35,1.22),[[-3.4,2,0],[0,3,0],[3.4,2,0]],true)
 for(const s of [-1,1])rope(head,ink,1,[[0,f(-27,-25),f(33.4,33.5)],[4*s,f(-25.8,-24),34.3],[f(8,6.2)*s,f(-23,-22),f(34.8,35.2)]],true).userData.eye=s
 flower(head,f(-28,-29),f(46.3,40),f(41,33),f(1.22,1.09),f(.33,.42)).rotation.y=f(-.34,-.48)
 return p
}
