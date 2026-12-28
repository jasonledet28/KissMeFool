// Reader slots are separate from dialogue IDs. Use the same rig and parts in
// the editor and game, with only the held object receiving a spot color.
const readerHeads=[0,1,11,7,3,2,10,14,19,4,23,9,25,13,18,15,26,27,28,32]
const readerColors=['#d7583c','#578fa9','#de9934','#509480','#9a77aa','#ca6579']
const readerCount=readerHeads.length
function readerParts(id,edits){
 const parts={head:id,body:(id*2+Math.floor(id/5))%5,legs:id%3,shoes:Math.floor(id/3)%2,prop:[2,1,3,4,0,5,6,2,4,1,0,3,5,6,0,2,1,4,5,3][id],color:(id*5+Math.floor(id/6))%readerColors.length}
 const limits={head:readerCount,body:5,legs:3,shoes:2,prop:7,color:readerColors.length}
 for(const k of Object.keys(parts)){
  const v=edits?.[id]?.[k]
  if(Number.isInteger(v)&&v>=0&&v<limits[k])parts[k]=v
 }
 return parts
}
function readerPose(api,config,t){
 const {reader:r,dir}=config
 const f=api.rig(config,t)
 const v=Math.min(dir,8-dir),back=v>2,profile=v===2
 const {cover,grip,gripY,depth,path,group,paper,ink}=readerProp(r,v)
 const part=id=>f.parts.find(p=>p.id===id)
 const head=part('head'),cx=head.x+[0,34,65,37,0][v],cy=head.y-27
 const sx=profile?depth:v===1||v===3?.78:1

 const prop=group(cover,cx,cy,sx)
 function arm(side){
  const a=part(side<0?'arm_left':'arm_right')
  const x=cx+side*grip*sx,y=cy+gripY+side*4
  const ex=a.x+side*(profile?5:16)+(x-a.x)*.48,ey=a.y+28
  const d='M'+a.x+' '+a.y+' Q'+ex+' '+(ey+14)+' '+ex+' '+ey+' L'+x+' '+y
  // Aim the open bottom of the fist at the elbow before the side mirror.
  const wristAngle=Math.atan2((x-ex)/(side*.96),ey-y)*180/Math.PI
  const hand=group('<g transform="rotate('+wristAngle+') scale(-1 1)">'+(globalThis.castArt?.svg('Hands/Grip')??(path(api.gripPath,paper,3.6)+path(api.gripFolds,'none',2.3)))+'</g>',x,y,side*.96,1)
  return {sleeve:path(d,'none',12)+path(d,'none',6,paper),hand}
 }
 const left=arm(-1),right=arm(1)
 const base=f.parts.filter(p=>!['arm','hand','head','face'].includes(p.kind)).map(p=>p.art).join('')
 const arms=left.sleeve+right.sleeve
 const front=profile?left.hand:left.hand+right.hand
 // Rain Cloud normally has a blue drop. Preserve the original outside this cast.
 const silhouette=base+head.art.replaceAll('#81aac1',ink)
 const art=back?prop+front+arms+silhouette:silhouette+arms+prop+front
 return {art:group(art,0,0,f.side)}
}

// Shared artwork and grip geometry for gameplay and Cast Review.
function readerProp(r,v){
 const back=v>2,profile=v===2,book=r.prop===0
 const ink='#241d17',paper='#fff9ea',color=readerColors[r.color]
 const path=(d,fill='none',w=4,stroke=ink)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(w>=8||stroke===paper?w:w*(fill==='none'?.63:.75))+'"/>'
 const round=(x,y,rx,ry,fill=paper,w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="'+(w*.75)+'"/>'
 const group=(s,x,y,sx=1,sy=1)=>'<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+')">'+s+'</g>'
 const motif=[
  path('M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z',paper,2.6),
  round(0,0,11,11,paper,2.4)+path('M-4 -4V-2M4 -4V-2M-5 3Q0 9 5 3','none',2.5),
  path('M0 10Q-16 -2 -9 -8Q-4 -11 0 -5Q5 -11 9 -7Q14 0 0 10Z',paper,2.5)
 ][r.head%3]
 let cover=book?
   path('M-49 -28Q-20 -35 0 -25Q19 -36 49 -28L49 22Q20 18 0 28Q-18 20 -49 23Z',paper)+
   path('M-52 -23Q-22 -29 0 -19Q19 -31 52 -24L51 29Q25 22 0 32Q-23 23 -51 29Z',color)+
   path('M0 -19V30M-6 -20V28M6 -21V28M-40 -12H-18M-40 -6H-27M17 -12H39','none',2.5)+
   group(motif,28,4)+path('M12 27V39L17 34L22 37V26Z',paper,2.3):
   path('M-22 -29Q-22 -36 -14 -36H14Q22 -36 22 -28V29Q22 36 14 36H-14Q-22 36 -22 29Z',color)+
   round(-11,-24,5,5,ink,2)+round(1,-24,3,3,paper,2)+group(motif,0,5)+path('M-7 28H7','none',2.5)
 // Folded broadsheet, raised lid, market bag, bouquet and stacked takeout.
 let grip=book?49:20, gripY=12, depth=book?.25:.34
 if(r.prop===2){
   cover=path('M-60 -37Q-24 -42 0 -33Q25 -43 60 -36L56 36Q29 32 0 40Q-26 32 -56 36Z',paper)+
     path('M0 -33V39M-51 -28H-9M-50 -20H-12M8 -26H51M8 -19H51','none',4)+
     path('M-48 -11H-10V11H-48Z',color,2.5)+path('M-47 10L-33 -3L-26 4L-20 0L-12 10Z',paper,2)+
     path('M9 -11H47M9 -4H48M9 3H39M9 12H48M9 19H47M9 26H30M-47 19H-10M-46 26H-23','none',2.6)
   grip=55;depth=.32
 }else if(r.prop===3){
   // The tray opens toward the walker. The hinge is nearest the viewer from the front.
   grip=52;gripY=28;depth=.64
   if(!back&&!profile){
     const oblique=v===1
     const lettering='M-34 4V-14H-28Q-19 -14 -23 -7Q-25 -4 -34 -5M-17 -14V4M-10 -14H1L-10 4H1M6 -14H17L6 4H17M22 4L28 -14L35 4M25 -2H32'
     const checks=Array.from({length:10},(_,i)=>path('M'+(-45+i*9)+' '+(i%2?-34:-26)+'h9v8h-9Z',color,0)).join('')
     const lid=path('M-54 22L-52 -35L-45 -42H45L52 -35L54 22Z',paper)+
       checks+path(lettering,'none',4.5,color)+path('M-35 12Q0 9 35 12','none',3,color)
     cover=(oblique?path('M-54 23L-75 9H21L53 23Z','#d4ae7d'):'')+
       group(lid,oblique?9:0,0,oblique?.86:1)+
       path(oblique?'M-38 21H55V36H-38Z':'M-54 21H54V36H-54Z',color)+
       path(oblique?'M-38 21L-75 9V23L-38 36Z':'M-42 24V32M42 24V32',oblique?'#deb985':'none',3)+
       path('M-6 22H15L12 28H-3Z',paper,2)
   }else if(profile){
     cover=path('M40 21L51 -42H61L51 24Z',paper)+path('M46 13L54 -32','none',4,color)+
       path('M-52 22L-43 14H41L50 22Z','#e7aa56')+path('M-52 21H51V36H-52Z',color)+
       path('M-39 24L-34 33M-28 24L-23 33M27 24L32 33M38 24L43 33','none',3,paper)
   }else{
     cover=path('M-45 6L-50 -39L-41 -46H41L50 -39L45 6Z','#ecd2a1')+
       path('M-43 -36H43M-40 -34V1M40 -34V1','none',2.5)+
       path('M-45 0H45L60 26H-60Z',paper)+round(0,14,44,13,'#d08740',3)+round(0,14,38,10,'#ffd065',2)+
       [-26,-12,4,22,30].map((x,i)=>round(x,11+6*(i%2),5,3.5,'#bf4331',1.4)).join('')+
       path('M-60 26H60L58 39H-58Z',color)
   }
 }else if(r.prop===4){
   cover=path('M-30 -11L-46 -53Q-49 -74 -33 -67Q-23 -63 -12 -12Z','#eaa952')+
     path('M-42 -51l11 -6M-37 -39l11 -6M-33 -27l11 -6','none',3)+
     path('M6 -12Q-4 -58 13 -52Q24 -72 30 -45Q57 -54 33 -30Q47 -15 20 -14Z','#86ac68')+
     path('M14 -15L27 -44M19 -27L33 -34','none',2.5)+round(-5,-22,15,15,'#d45a41')+
     path('M-42 -22L-29 -17L-20 -22L-7 -17L4 -22L19 -17L28 -22L43 -18L36 44H-35Z','#cd985e')+
     path('M-40 -10H41M-29 -9L-25 43M-25 29L-35 42','none',2.5)+round(6,13,16,16,color,2)+group(motif,6,13,.9,.9)
   grip=38;gripY=20;depth=.64
 }else if(r.prop===5){
   cover=path('M-44 -8Q-63 -69 -12 -27Q28 -81 26 -34Q73 -57 42 -5Z','#7b985b')
   for(const [x,y] of [[-33,-22],[0,-39],[32,-25],[-10,-12],[17,-8]]){
     const petals=Array.from({length:5},(_,i)=>round(11*Math.sin(i*1.257),11*Math.cos(i*1.257),8,8,color,2.4)).join('')
     cover+=group(petals+round(0,0,6,6,'#ffcb57',2),x,y)
   }
   cover+=path('M-42 -6L-9 43H9L43 -6L0 6Z',paper)+path('M-32 -3L10 30M-13 34L13 31','none',3)
   grip=17;gripY=25;depth=.72
 }else if(r.prop===6){
   cover=[-37,-10,17].map((y,i)=>group(path('M-38 4H38L34 26H-34Z',i===1?paper:color)+path('M-42 0H42V7H-42Z',paper,3)+path('M-22 15H-7M-22 20H-13','none',2),i===1?5:0,y)).join('')
   grip=36;gripY=25;depth=.72
 }
 return {cover,grip,gripY,depth,path,group,paper,ink}
}
