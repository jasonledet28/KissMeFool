// The approved drawing is a left quarter turn. Draw the muzzle in depth
// instead of sliding a profile across the shoulders. Points here use the
// Parts canvas scale and an origin on the center line of the shirt.
module.exports=function kingPose(parts,partsBelow,dir,talk,{G,P,E}){
 const v=Math.min(dir,8-dir),mirror=dir>0&&dir<4?-1:1
 const fur='#9b644a',pink='#f49f89',gold='#ffca34',paper='#fff9ea',ink='#241d17',blue='#94acd2'
 const set=(id,kind,parent,x,y,art)=>({id,kind,parent,x,y:y-395,art:G(art,0,-395)})
 const profile=v===2,rear=v>=3
 // Each contour has its own width. Keep the seams, the white shirt
 // print and the sleeve ink at the same weight through the turns.
 const wide=[1,.94,.79,.94,1][v],cx=[0,-14,-33,-16,0][v]
 const polo=P('M-75 275C-82 320 -63 345 -37 348Q-14 352 3 352C49 358 80 331 76 276Z',4.6,'#ffe8c8')+
  P(rear?'M-12 351Q-3 341 -2 332':'M-36 332Q-32 341 -22 348M19 338Q41 329 48 314',2.4)+
  P(rear?'M-84 285C-77 236 -67 201 -37 189Q13 171 47 194Q77 221 84 280C48 294 -7 274 -84 285Z':
    'M-84 278C-76 232 -62 203 -36 190Q-4 178 40 189Q72 208 83 278C31 299 -44 295 -84 278Z',4.8,blue)
 let shirt=G(polo,0,0,0,wide,1)
 for(const [x,y] of [[-53,229],[-56,259],[-34,244],[-35,273],[-12,258],[13,246],[14,274],[40,231],[38,260],[61,251],[-7,211],[21,202],[54,215],[-30,207],[9,226]]){
  if(!rear&&y<226&&Math.abs(x*wide-cx)<45)continue
  if(rear&&y===274)continue
  shirt+=G(P('M-3 5Q1 3 0 0Q-2 -3 3 -6',3.8,'none',paper),x*wide,y)
 }
 if(!rear){
  shirt+=G(P('M-29 191L-40 207L-28 206L-32 213L-6 232L38 202L30 198L42 194L31 185L-19 184Z',3.2,blue),cx,0,0,profile?.64:1,1)
 }
 parts.splice(partsBelow,0,set('body','body','',0,281.24,G(shirt,0,0,0,mirror,1)))
 // Tail always trails the nose. Draw the bands across the curve so
 // neither end of a segment can stick out into the clear background.
 const trail=dir===4?-1:mirror
 const tailPath='M40 331C64 357 94 356 103 324C109 299 115 285 132 289'
 parts.unshift(set('tail','body','body',trail*40,331,G(
  P(tailPath,14)+P(tailPath,6.6,'none',pink)+
  P('M65 345L63 352M80 345L83 351M94 337L99 341M100 321L106 323M105 306L111 309M114 291L118 297',1.7),0,0,0,trail,1)))
 const pivot=[0,-4,-4,-1,0][v],tilt=talk&&!rear?-3:0
 function cut(id,kind,x,y,art){
  parts.push(set(id,kind,id==='head'?'body':'head',mirror*x,y,
   G(G(art,-pivot,-183),pivot*mirror,183,tilt*mirror,mirror,1)))
 }
 // Crown behind the skull. The asymmetric lean carries across the
 // back of the head, with the left and right finials at different heights.
 const hx=[1,3,7,3,-1][v],lean=[14,18,20,16,-14][v]
 cut('hat','hat',hx,99,G(
  P('M-21 10L-21 -19L-10 -9L-2 -27L7 -10L19 -21L15 11Z',4.3,gold)+
  E(-21,-20,4.6,4.7,gold,3.5)+E(-2,-27,4.9,4.8,gold,3.5)+E(19,-21,4.4,4.7,gold,3.5),hx+7*Math.sign(lean),95,lean))
 const ear='M-23 -5C-22 -24 -7 -35 11 -31C29 -27 36 -11 32 6C28 27 6 36 -11 27Q-20 22 -22 16'
 function putEar(side,x,y,behind){
  const id=mirror*side>0?'ear_right':'ear_left'
  const shape=behind?P('M-24 -3C-22 -24 -4 -34 11 -30C33 -24 38 0 25 17Q4 40 -21 20Z',4.7,pink):
   P(ear,4.7,pink)+P('M-18 5Q-13 -8 -2 -10',2.2)
  cut(id,'ear',x-side*20,y,G(shape,x,y,0,side*1.05,1.04))
 }
 if(rear||!v){
  if(v!==3)putEar(-1,-47,133,true)
  putEar(1,v===3?49:46,132,true)
 }
 // Keep the chin in the shirt V and hide the bottom of the head
 // behind the higher back neckline in the rear views.
 const heads=[
  'M-25 185C-50 169 -53 126 -29 105C-9 86 25 94 39 119Q57 157 24 185L-6 225Z',
  'M-27 180Q-41 171 -45 159Q-60 151 -65 137Q-42 142 -30 133C-15 85 32 79 48 129Q58 165 23 189L-20 225Z',
  'M-39 180Q-47 171 -51 159Q-76 149 -80 132Q-45 140 -34 129C-24 83 27 85 45 119Q64 158 19 188L-37 224Z',
  'M-30 193Q-42 183 -45 167Q-58 160 -61 143Q-39 145 -34 137C-28 92 17 78 39 117C50 138 46 168 31 187Q5 181 -30 193Z',
  'M-33 189C-55 164 -52 123 -31 105Q-15 91 5 94C53 97 57 160 33 188Q0 180 -33 189Z'
 ]
 cut('head','head',pivot,183,P(heads[v],4.8,fur)+(v===1?P('M-30 133Q-22 140 -17 134',2.6):''))
 if(v===4)return parts
 if(v===1||profile)putEar(1,profile?53:60,143,false)
 const nx=[-4,-65,-80,-61][v],ny=[150,137,132,143][v]
 const strands='M-3 -2Q-25 -15 -43 -8M-4 0Q-25 -4 -45 4M-3 1Q-20 4 -32 15'
 const whiskers=v===0?G(P(strands,2.3),0,0,0,1.28,.86)+G(P(strands,2.3),0,0,0,-1.28,.86):P(strands,2.45)
 cut('whiskers','whiskers',nx,ny,G(whiskers,nx,ny))
 cut('nose','nose',nx,ny,E(nx,ny,7.4,7.1,ink,0))
 if(rear)return parts
 function eye(id,x,y,flip){
  cut(id,'eyes',x,y,G(P('M-10 -4Q-2 -3 9 0C4 10 -6 10 -10 -4Z',2.35,paper)+
   P('M-5 -2Q-5 5 -1 4Q3 3 2 -1Z',.7,ink)+P('M-5 -15Q2 -17 7 -11',2.75),x,y,0,flip,1))
 }
 if(!v){
  eye('eye_left',-23,132,-1);eye('eye_right',17,132,1)
  cut('mouth','mouth',-3,161,P(talk?'M-18 157Q-1 162 13 155Q-3 177 -18 156Z':'M-18 157Q-3 162 13 155',2.6,talk?ink:'none')+
    P('M-11 159L-10 167Q-5 171 3 166L4 159Z',2.3,paper)+P('M-4 160V165',1.7))
 }else{
  eye('eyes',profile?-9:0,136,1)
  const mx=profile?-15:0
  cut('mouth','mouth',mx-42,159,G(P(talk?'M-60 147Q-46 158 -26 158Q-43 177 -60 147Z':'M-58 149Q-45 158 -24 158',2.6,talk?ink:'none')+
    P('M-51 154L-50 162Q-45 167 -37 163L-36 157Z',2.4,paper)+P('M-44 157V161',1.6),mx,0))
 }
 return parts
}
