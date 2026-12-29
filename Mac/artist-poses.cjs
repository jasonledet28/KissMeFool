// Graffiti Kid · Original Likes, round B13929DB, panels 2 and 3.
// Local origin is between the soles. The can stays in his right hand
// (screen left at Front). Keep the stage/intro drawing independent.
module.exports=function artist(dir,talk,{G,P,E,shoe,palmPath,palmFolds,gripPath,gripFolds}){
 const v=Math.min(dir,8-dir),sign=dir>4?-1:1,rear=v>2,profile=v===2,quarter=v===1||v===3
 const ink='#241d17',cream='#fff9ea',red='#dc6044',sea='#70b8ab',gold='#ffc43b'
 const scale=1.4,parts=[],rad=Math.PI/180
 function add(id,kind,parent,x,y,art){
  parts.push({id,kind,parent,x:x*scale,y:y*scale,art:G(art,0,0,0,scale)})
 }
 const near=-sign,depth=rear?-1:1,side=s=>s<0?'left':'right'
 const width=profile?.72:quarter?.92:1
 // Clear the hem by the same amount at every angle. Keep the feet
 // slightly staggered in profile so that both soles read at rest.
 for(const s of [-near,near]){
  const n=side(s),x=profile?s*9:s*depth*17.5*width,h=profile?s*5:s*depth*16*width
  const leg='M'+h+' -56L'+x+' -10'
  add('leg_'+n,'leg','body',h,-56,P(leg,11)+P(leg,5.55,'none',cream))
  const toe=quarter||profile?sign:s*depth
  add('shoe_'+n,'foot','leg_'+n,x,-10,G(shoe(profile?2:rear?3:1,s),x,0,0,toe*.64,.63))
 }
 const hood=profile?'M-22 -116Q-38 -111 -32 -90Q-30 -85 -17 -81L-7 -104Z':
  'M-34 -93Q-52 -103 -39 -116Q-29 -128 11 -124Q48 -124 43 -100L33 -90Z'
 if(!rear)add('hood','accessory','body',0,-109,G(P(hood,3,sea),0,0,0,profile?sign:width,1))
 function arm(s){
  const n=side(s),can=s<0,front=s*depth
  const ax=profile?sign*(s===near?-5:3):front*28*width,ay=-103
  // The two drawings use the same shoulder and different bent elbows.
  // Profile poses reach past the torso, including the far hand.
  const quarterShift=quarter?sign*6:0
  let ex=ax+front*16+quarterShift,ey=-83,wx=ex+front*6,wy=-67
  if(can){
   ex=ax+front*15+quarterShift
   wx=ex+front*23+quarterShift
   wy=talk?-88:-75
   ey=talk?-81:-83
  }else if(talk){
   ex=ax+front*29+quarterShift;ey=-90
   wx=front*36+quarterShift;wy=-78
  }
  if(profile){
   if(can){
    ex=sign*(talk?22:10);ey=talk?-87:-82
    wx=sign*(talk?46:36);wy=talk?-94:-74
   }else{
    ex=sign*(talk?-29:-13);ey=talk?-83:-79
    wx=sign*(talk?-10:-6);wy=talk?-73:-60
   }
  }
  const upper='M'+ax+' '+ay+'L'+ex+' '+ey
  const lower='M'+ex+' '+ey+'L'+wx+' '+wy
  const bend=7/Math.hypot(ax-ex,ay-ey)
  const inner='M'+(ex+(ax-ex)*bend)+' '+(ey+(ay-ey)*bend)+'L'+ex+' '+ey+'L'+wx+' '+wy
  add('arm_'+n,'arm','body',ax,ay,P(upper,10.7)+P(upper,5.4,'none',cream))
  add('forearm_'+n,'forearm','arm_'+n,ex,ey,P(lower,10.7)+P(inner,5.4,'none',cream))
  const a=Math.atan2(ax-ex,ey-ay)/rad,b=Math.atan2(ex-wx,wy-ey)/rad
  // At the outside seam a short open cap lets the shirt and sleeve meet.
  // The near sleeve in a side view has its own full rounded silhouette.
  const outside=profile||quarter&&s===near
  const sleeve=P(outside?'M-10 1Q-10 -10 0 -10Q10 -10 11 1L11 17H-11Z':
   'M-2 -7Q6 -10 10 0L11 17H-10L-10 8',3.1,sea)+P('M-10 13H10',1.5)
  add('shoulder_'+n,'shoulder','arm_'+n,ax,ay,G(sleeve,ax,ay,a,profile?1:front,1))
  if(!can){
   add('hand_'+n,'hand','forearm_'+n,wx,wy,G(P(palmPath,3.4,cream)+P(palmFolds,2),wx,wy,b,front*.8,.8))
   return
  }
  const out=profile?sign:front
  const grip=P(gripPath,3.6,cream)+P(gripFolds,2)
  add('hand_'+n,'hand','forearm_'+n,wx,wy,G(grip,wx+(wx-ex)*.17,wy+(wy-ey)*.17,b+180,.78,.78))
  const bottle=P('M-4 -21L-4 -26H4V-20',2.4,cream)+P('M-1 -24H2',1.3)+
   P('M-11 -16Q-10 -22 0 -22Q10 -22 11 -16Z',2.8,sea)+
   P('M-11 -16H11V15Q11 18 8 18H-8Q-11 18 -11 15Z',3.1,gold)+
   P('M-10 4H10V11H-10Z',1.45,red)+P('M-10 15H10',1.5)
  add('prop_left','prop','hand_left',wx,wy,G(bottle,wx+out*10,wy+1,(talk?-22:31)*out))
  // Look past the near arm at the bottle when he turns away. At
  // Front the yellow body covers the grip, as in the approved drawing.
  if(rear||profile&&s===near)parts.push(...parts.splice(-2,1))
 }
 if(profile||quarter)arm(-near)
 add('shorts','shorts','body',0,-57,G(P('M-33 -72H33L34 -49Q24 -45 4 -46L0 -51L-4 -46Q-23 -45 -34 -49Z',3,ink),0,0,0,width,1))
 const torso=P('M-28 -106Q-24 -122 0 -122Q24 -122 28 -106L35 -64Q-2 -59 -35 -64Z',3.25,sea)+P('M-31 -68Q0 -64 31 -68',1.6)
 add('body','body','',0,-78,G(torso,0,0,0,width,1))
 if(!rear){
  const marks=P('M-19 -71L-12 -78H12L19 -71',1.8)+E(-19,-82,3.45,3.45,cream)+E(-24,-86,1.6,1.6,cream)+E(-15,-87,1.35,1.35,cream)+
   P('M15 -86Q10 -91 16 -94Q23 -86 18 -84Q16 -83 15 -86Z',0,gold)+E(21,-81,1.65,1.65,gold)
  const cords='M-13 -113Q-5 -99 -6 -87M14 -113Q5 -100 6 -86'
  const ties=P(cords,4)+P(cords,1.9,'none',cream)+E(-6,-86,1.6,2.5)+E(6,-85,1.6,2.5)
  if(!profile){
   const x=quarter?sign*11:0
   add('pocket','accessory','body',x,-79,G(marks,x,0,0,quarter?.74:1,1))
   add('drawstrings','accessory','body',x,-110,G(ties,x,0,0,quarter?.82:1,1))
  }else{
   add('pocket','accessory','body',sign*17,-79,G(P('M13 -71L18 -78H22',1.8)+E(14,-82,2.9,2.9,cream)+E(10,-86,1.35,1.35,cream),0,0,0,sign,1))
   const tie='M13 -113Q17 -100 17 -87'
   add('drawstrings','accessory','body',sign*13,-110,G(P(tie,4)+P(tie,1.9,'none',cream)+E(17,-86,1.6,2.5),0,0,0,sign,1))
  }
 }
 if(!profile&&!quarter)arm(-near)
 arm(near)
 if(rear){
  // One removable hood. The neck pivot sits under the hair. Keeping the
  // entire silhouette above both sleeves leaves a clean shirt underneath.
  const shell='M-31 -107Q-31 -115 -23 -115Q-1 -113 23 -115Q31 -116 31 -107C31 -90 20 -81 1 -81C-19 -81 -31 -90 -31 -107Z'
  const folds='M-25 -103Q-22 -98 -17 -97M24 -104Q23 -100 19 -98'
  add('hood','accessory','body',0,-109,P(shell,3.1,sea)+P(folds,1.55))
 }
 // Short locks frame the temples. The face stays clear of the cap brim
 // and only the visible ear remains in profile. All pivots follow the chin.
 const tilt=talk?-5*sign:0,hx=(quarter||profile?sign*2:0),hy=-149
 function face(id,kind,x,y,art){
  const c=Math.cos(tilt*rad),s=Math.sin(tilt*rad)
  add(id,kind,id==='head'?'body':'head',hx+sign*x*c-y*s,hy+sign*x*s+y*c,G(art,hx,hy,tilt,sign,1))
 }
 const skull=profile?'M-43 0C-43 -53 39 -60 43 -13Q50 28 13 38Q-35 47 -43 0Z':
  'M-47 -5C-46 -35 -24 -47 0 -47C26 -48 48 -34 47 -2Q46 40 1 41Q-45 41 -47 -5Z'
 face('head','head',0,34,P(skull,3.4,rear?ink:cream))
 let hair='M-48 -27L-25 -28L-35 -7L-40 -13L-44 -8L-49 -13ZM19 -27L45 -26L47 -10L40 -5L32 -16L29 -10Z'
 if(quarter)hair='M-48 -25H-17L-26 -9L-31 -14L-39 7L-48 0ZM41 -23H46V-11Z'
 if(profile)hair='M-42 -22Q-57 8 -27 29L-14 34L-4 24L-2 2L8 7L16 -23Z'
 if(!rear)face('hair_front','hair',0,-21,P(hair,2.3,ink))
 const ear=P('M-1 -5C-9 -10 -16 -2 -11 4Q-7 8 0 6',3.1,cream)
 const earAt=(s,x,y)=>face('ear_'+side(s*sign),'ear',x,y,G(ear,x,y,0,-s,1))
 if(!quarter&&!profile){earAt(-1,-45,6);earAt(1,45,6)}
 else if(profile)earAt(-1,2,6)
 else if(rear)earAt(1,43,7)
 else {earAt(-1,-32,6);earAt(1,46,6)}
 let cap=P('M-44 -27Q-41 -61 -1 -61Q41 -63 44 -27Z',3.2,red)+
  P('M-23 -54L-23 -37M-7 -59L-7 -38M19 -57L22 -37',1.6)+
  P('M-49 -31Q0 -39 49 -32L50 -13Q2 -20 -49 -11Z',3.2,red)
 if(!rear){
  const patch=P('M-13 -9H13V9H-13Z',1.8,cream)+P('M-7 -4L-4 0L0 -5L4 0L8 -4L6 4H-5Z',1,ink)
  cap+=G(patch,profile?39:quarter?24:0,-25,0,profile?.5:quarter?.88:1,1)
 }
 face('hat','hat',0,-25,cap)
 if(!rear){
  const eyes=profile?E(32,-1,3.5,5.7):quarter?E(9,-1,4,5.7)+E(31,-1,3.5,5.6):E(-12,-1,4,5.7)+E(12,-1,4,5.7)
  const cheek=x=>E(x,9,4.6,2.3,'#f39672')
  face('blush','blush',0,9,profile?cheek(22):quarter?cheek(-2)+G(cheek(39),4,0,0,.92,1):cheek(-28)+cheek(28))
  face('eyes','eyes',0,0,eyes)
  face('mouth','mouth',0,16,G(talk?P('M-7 0Q0 3 8 -1Q2 11 -7 0Z',2,ink):P('M-6 0Q0 2 7 -1',2.2),profile?29:quarter?21:0,16,0,profile?.82:1,1))
 }
 return parts
}
