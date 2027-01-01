// Ollie · the lift at his right temple belongs to the knit hat.
// The two taped corners and the lightning patch use the saved print.
function makeOllie3(root,parts,key,bundle){
 const pen=0x241d17,cream=0xfff9ea
 const at=k=>parts.get(k).origin,part=k=>parts.get(k).l,hip=at('body')
 const body=group(root,hip.x,hip.y),legs=makeTownLegs(root,body,parts,key)
 const arms=makeTownArms(key,body,parts,bundle,new Map())
 const torso=group(body,0,-hip.y),skull=at('head'),center=at('eye_left').y*.5+at('eye_right').y*.5
 const head=group(torso,skull.x,center,21)
 const tilt=Math.atan2(at('eye_right').y-at('eye_left').y,at('eye_right').x-at('eye_left').x)
 const {dye,ring,seam,print}=townFabric
 const ellipse=([y,w,d],a)=>V(w*sin(a),y,d*cos(a))
 function stroke(p,id,r,pts){return dye(path(p,pen,r,pts,25),id)}
 // Straight-sided skater tee with a shallow scoop and rolled hem.
 const shirtRows=[[76,0,0],[76,51,37],[79,53,38],[153,49,36],[172,47,32],[177,40,27],[179,24,19],[179,0,0]]
 function cloth([y,w,d],a){return V(w*sin(a),y+2.4*sin(a)**2,d*cos(a))}
 ring(torso,215,cream,shirtRows,cloth).name='Tee'
 seam(torso,215,pen,1.04,a=>cloth([84,53,38.2],a))
 dye(egg(torso,cream,0,181,0,24,16,21,28),217)
 ring(torso,209,pen,[[65,0,0],[66,49,32],[81,47,32],[82,0,0]],ellipse)
 function chest(x,y){
  const j=shirtRows.findIndex(row=>row[0]>=y)
  const from=shirtRows[j-1],to=shirtRows[j],f=(y-from[0])/(to[0]-from[0])
  const w=mix(from[1],to[1],f),d=mix(from[2],to[2],f)
  return V(x,y,d*Math.sqrt(max(0,1-(x/w)**2))+.42)
 }
 const art=parts.get('smiley_print')
 print(torso,215,'Taped smile',art.image,(u,v)=>chest(art.origin.x+art.l.w*art.l.scale*u,art.origin.y+art.l.h*art.l.scale*v))
 stroke(torso,215,1.12,[chest(-44,99),chest(-43,102),chest(-42,105)])

 stroke(torso,215,1.3,Array.from({length:19},(_,i)=>chest(i*2.6-23.4,166+.014*(i*2.6-23.4)**2)))
 const jaw=[[-47,0,0],[-45,14,13],[-40,26,24],[-32,38,35],[-21,48,44],[-8,54,49],[5,57,51],[24,56,52],[42,49,44],[57,32,28],[62,0,0]]
 ring(head,217,cream,jaw,ellipse,64).name='Cheeks'
 const eyes=[]
 for(const s of [-1,1]){
  const k=s<0?'eye_left':'eye_right',e=part(k)
  const eye=dye(egg(head,pen,at(k).x,0,50,e.w*e.scale*.465,e.h*e.scale*.465,1.65,22),217)
  eye.rotation.y=s*.15;eyes.push([eye,eye.scale.y])
  const ear=group(head,s*59,4,2)
  dye(egg(ear,cream,0,0,0,13,15.5,10.8,26),216)
  stroke(ear,216,1.3,[V(-3*s,1,10.4),V(s,4,10.4),V(s*6,1,9.4),V(s*9,-2,7.6)])
 }
 const expression=group(head,0,at('mouth').y-center,47)
 stroke(expression,217,1.79,[V(-9,-1,-1),V(-3,.5,.4),V(4,1.1,.4),V(9,1,-.5)])
 // The fringe sweeps under the cuff and falls lower at the nape.
 function fringe([y,w,d,weight=0],a){
  const back=clamp(.12-cos(a)*1.37)
  const scallop=2*sin(5*a)+2.3*cos(7*a)
  return V(w*sin(a)*(1-.058*weight*back),y+weight*(scallop-35*back-7*sin(a)**6),d*cos(a)*(1-.04*weight*back))
 }
 ring(head,218,pen,[[15,0,0],[16,54,49,1],[15,57.5,52,1],[20,59.5,54,.95],[23,60,55,.7],[44,59,54],[63,42,38],[68,0,0]],fringe,84)
 const hat=group(head,0,43,-1)
 hat.rotation.z=.176
 const dome=[[0,0,0],[0,62,58],[11,61,57],[26,56,52],[37,49,45],[46,39,36],[52,27,25],[56,14,13],[60.5,8,7],[62,0,0]]
 ring(hat,219,cream,dome,ellipse,64)
 for(const s of [-1,1]){
  const row=dome.slice(1,7)
  stroke(hat,219,1.14,row.map(([y,w,d],i)=>ellipse([y,w+.17,d+.17],s*(.53-.007*i)-.10)))
 }
 const cuff=group(hat,0,-3)
 ring(cuff,220,cream,[[-11,0,0],[-11,62,58],[-9,65,61],[8,65,61],[11,63,59],[11,0,0]],ellipse,72)
 for(let j=-19;j<=19;j++){
  const a=j*TAU/39
  if(a>.08&&a<.58)continue
  stroke(cuff,220,.92,[ellipse([-6,65.2,61.2],a),ellipse([0,65.2,61.2],a+.008),ellipse([6,65.2,61.2],a+.013)])
 }
 print(cuff,220,'Lightning patch',parts.get('bolt_patch').image,(u,v)=>ellipse([v*24,65.4,61.4],.356+.425*u))
 const gesture=townActionClock()
 function pose(u,t,placed){
  const rest=u.act==='Rest',talk=u.act==='Talk',idle=u.act==='Idle'
  const g=streetGait(u,t,root.scale.x,108,158),phase=gesture(g,u,t,placed)
  const hop=u.act==='Hop'?max(0,1-((phase-.47)/.29)**2)*43:0
  const a=t*TAU*(u.castMotion?.speed??100)/100
  const breath=rest?0:sin(a/3)*(1-g.weight)
  const check=idle?(.5-.5*cos(a/3))**3:0,chat=talk?sin(2*a):0
  body.position.set(hip.x+g.sway*2-check*3,hip.y+hop+g.rise*2.8+breath-check,0)
  body.rotation.set(g.lean,-.106*g.drive+.075*check,g.roll+.026*check)
  head.rotation.set(.035*chat+.09*check,.085*g.drive-.28*check+(talk?.34*sin(a/3):0),tilt-.013*breath-.065*g.wave+.06*check)
  streetLook('skater',root,body,head,g)
  for(const [eye,h] of eyes)eye.scale.y=h*(rest?1:1-.93*max(0,cos(a/3-1.53))**245)
  expression.scale.y=talk?-1.35-.45*chat:1
  hat.position.y=43+.47*g.rise+.016*hop
  legs(g,t,hop);arms(g,t,u,hop)
 }
 world.add(root)
 return {root,pose,baseline:397,performance:{body,head,legs,eyes:eyes.map(a=>a[0]),arms:arms.joints}}
}
