const street=makeStreet(T,world)
world.fog=new T.Fog(0xf2ebd9,12,52)
const lineAt=x=>5.2+.006*x*x
const cable=path(world,ink,.024,Array.from({length:17},(_,i)=>V(i-8,lineAt(i-8),-2.7*ease((abs(i-8)-3)/5))),48)
for(const x of [-8,8]){
 rod(world,0x785240,.132,V(x,0,-2.7),V(x,6.34,-2.7),.108)
 box(world,0x5b4635,x,5.96,-2.7,.17,.155,1.25)
 for(let y of [1.6,5.11,5.25,5.88,6.16])rod(world,0x3a3832,.143,V(x,y,-2.7),V(x,y+.063,-2.7))
 for(let z of [-3.15,-2.24]){egg(world,0x445b53,x,6.1,z,.102,.15,.102);egg(world,0xaaad89,x,6.22,z,.082,.05,.082)}
}
for(let s of [-1,1])path(world,0x544431,.012,[V(37*s,6,-3.15),V(21*s,5.88,-3.15),V(8*s,6.18,-3.15)])
const wireTie=group(world,0,5.2,0)
for(let i=-3;i<=3;i++)add(wireTie,new T.Mesh(new T.TorusGeometry(.036,.012,6,18),mat(i%2===0?paper:0xe9d7b4)),i*.019,0,0).rotation.y=PI/2
const treeX=31,treeZ=-1.74,tree=group(world,treeX,0,treeZ)
const bark=0x825339
rod(tree,bark,.76,V(),V(.12,6,0),.52,12)
for(let i=0;i<9;i++){
 const a=TAU*i/9
 rod(tree,i%3?0x70492f:0x946448,.21,V(cos(a)*.94,.035,sin(a)*.94),V(.52*cos(a),1.16,.52*sin(a)),.16)
 rod(tree,i%2?0x815037:0x684331,.048,V(.73*cos(a),.25,.73*sin(a)),V(.1+.58*cos(a+.1),4,.58*sin(a+.1)))
}
for(let s of [-1,1]){
 rod(tree,bark,.41,V(0,1.4,0),V(2.23*s,4.7,0),.24)
 rod(tree,bark,.26,V(2.16*s,4.44,0),V(2.8*s,6.3,-.48),.12)
 for(let j=0;j<8;j++){
  const x=s*(.67+j%4*1.08),y=6.55+.46*(j%3)-abs(x)*.28
  egg(tree,[0x6b8649,0x8d9e54,0xa9b85f,0x7c9654][(j+(s>0?2:0))%4],x,y,j<4?-.98:.29,1.54,1.55,1.5)
  egg(tree,0xb5c367,x+.2,y+.56,j<4?-.98:.29,1.34,1.06,1.25)
 }
}
box(tree,0x543c2c,0,2.31,.37,4.52,.27,2.1)
for(let i=-6;i<=6;i++)box(tree,i%2?0xc7844b:0xdba364,i*.335,2.45,.37,.312,.102,2.28)
box(tree,0x8f4f31,0,3.44,0,3.36,2.05,1.91)
for(let j=0;j<9;j++)box(tree,j%2?0xb65e39:0xc87142,0,2.56+j*.228,.96,3.36,.205,.07)
for(let s of [-1,1]){
 box(tree,0x673727,1.58*s,3.5,1,.16,2.1,.14)
 box(tree,0x344f4a,.91*s,4.84,.03,2.24,.19,2.45).rotation.z=s*-.456
}
for(let j=0;j<6;j++)box(tree,0xaf5937,0,4.51+j*.115,1,3.1-j*.52,.113,.06)
box(tree,0x462e26,-.86,3.26,1.04,.98,1.58,.07)
for(let j=-2;j<=2;j++)box(tree,0x34746b,-.86+j*.17,3.22,1.08,.158,1.43,.03)
egg(tree,gold,-.55,3.19,1.14,.069)
for(const [x,y,r,c] of [[.56,3.66,.66,0x5b3827],[.56,3.66,.60,0xffdf9e],[.56,3.66,.5,0x506c6c],[.56,3.66,.45,0xa8dada]]){
 egg(tree,c,x,y,1.09+(1-r)*.28,r,r,.058,32)
}
for(let a of [0,PI/2])box(tree,0xffdf9e,.56,3.66,1.32,1.03,.055,.05).rotation.z=a
for(let s of [-1,1])rod(tree,0xab713e,.06,V(-.88+.36*s,0,2.01),V(-.88+.36*s,2.62,1.53))
for(let i=0;i<9;i++)box(tree,0xdd9c61,-.88,.22+i*.274,2-i*.052,.86,.095,.093)
const nest=group(world,26.8,1.14,-1.76)
rod(world,0x445745,.09,V(26.8,0,-1.76),V(26.8,1.2,-1.76))
egg(nest,0x6b4130,0,.11,0,.67,.27,.53)
for(let i=0;i<19;i++){
 const a=i*2.4,r=.58-i%3*.03,y=.06+(i%5)*.063
 rod(nest,[0x926038,0xb9874b,0x784726][i%3],.045,V(cos(a)*r-sin(a)*.56,y-.07,sin(a)*r+cos(a)*.56),V(cos(a)*r+sin(a)*.57,y+.07,sin(a)*r-cos(a)*.57),.024,6)
}
const patches=[]
for(let j=0;j<5;j++)patches.push(egg(nest,0xee85ac,.52*cos(j*1.22),.213,.52*sin(j*1.22),.21,.11,.21))
const spinSeed=(i)=>Math.abs(sin(i*392.7)*765.7)%1
for(let j=0;j<9;j++){
 const x=[-5,-.8,4.5,9.6,16.8,19,21,24.2,33][j]
 if(j===2||j===4){
  const g=group(world,x,0,-2.5)
  rod(g,0xad4532,.2,V(),V(0,.72,0),.16)
  for(const y of [.09,.62,.76])rod(g,0x532f29,.212,V(0,y,0),V(0,y+.051,0))
  egg(g,0xc25e3d,0,.788,0,.2,.16,.2)
  rod(g,0xa0442c,.115,V(-.27,.49,0),V(.27,.49,0))
  rod(g,0x4a3630,.1,V(0,.432,.15),V(0,.432,.25))
 }else{
  const g=group(world,x,0,-2.54)
  for(let s of [-1,1])box(g,0x735739,0,.15,.24*s,1.88,.26,.078)
  for(let i=0;i<11;i++)egg(g,[0x89964c,0x96ad68,0x687d48][i%3],i*.16-.8,.28+.08*sin(i*5),.09*cos(i*4),.22,.24,.17)
  for(let i=0;i<9;i++)egg(g,i%2?0xffbd44:paper,(i-4)*.19,.49+.08*sin(i*3),.14,.056,.054,.048)
 }
}
const gums=[]
for(let j=0;j<28;j++){
 const x=j===0?2.55:j<14?j*1.88+2.32:j<21?(j-14)*3.17+4:(j-21)*3.52+3.58
 const z=j<14?0:j<21?1.62:-1.18
 const g=group(world,x,.006,z)
 const art=group(g)
 for(let i=0;i<6;i++){
  const a=i*TAU/6
  egg(art,0xa44967,.19*cos(a),.004,.15*sin(a),.135,.045,.128,9)
  egg(art,0xfa87ad,.185*cos(a),.043,.146*sin(a),.12,.061,.112,9)
 }
 egg(art,0xf797b9,0,.069,0,.242,.086,.223)
 egg(art,0xffdee1,-.077,.141,.035,.072,.017,.036)
 const halo=add(g,new T.Mesh(new T.RingGeometry(.44,.47,40),mat(0xfff7dc)),0,.016,0)
 halo.rotation.x=-PI/2
 gums.push({x,z,g,art,halo,pulse:0,got:false})
}
const strand=rod(world,0xf587a8,.045,V(),V(0,.25,0))
const motes=Array.from({length:36},(_,i)=>{const m=egg(world,gold,0,0,0,.05,.05,.05,7);m.visible=false;return m})
let sparkN=0
function burst(x,y,z,c,n=10){
 for(let i=0;i<n;i++){
  const m=motes[sparkN++%motes.length],a=i*TAU/n
  m.material=mat(c[i%c.length]);m.visible=true;m.position.set(x,y,z)
  m.scale.setScalar(.032+spinSeed(i)*.054)
  m.userData={vel:V(cos(a)*(.7+spinSeed(i)),1+spinSeed(i+1)*1.8,sin(a)*1.25),ttl:.54}
 }
}
