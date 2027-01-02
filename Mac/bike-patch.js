// Tube wraps. Each run lists the end of the paint mask, its paint and the stencil.
// Keep these in display order. The catalog stores the selection separately.
const bikePatchSkins=[
 {name:'Mix Tape',frame:'#ffcb21',fork:'#e73381',rear:'#09b699',rim:'#ffe9bd',seat:'#20204a',grip:'#e73381',pedal:'#ffcb21',trim:'#09b699',accent:'#25214b',pattern:'patchPop'},
 {name:'Paint Pen',frame:'#14234d',fork:'#14234d',rear:'#14234d',rim:'#d4f6fc',seat:'#14234d',grip:'#ff4384',pedal:'#ff4384',trim:'#ff4384',accent:'#d4f6fc',pattern:'patchMarker'},
 {name:'Lido',frame:'#66e5ca',fork:'#2869d7',rear:'#aa93ed',rim:'#fff8df',seat:'#263372',grip:'#aa93ed',pedal:'#f7ce30',trim:'#ffadbd',accent:'#2869d7',pattern:'patchPool'},
 {name:'Express',frame:'#181722',fork:'#ffde18',rear:'#181722',rim:'#ffde18',seat:'#181722',grip:'#ffde18',pedal:'#f74d37',trim:'#f74d37',accent:'#ffde18',pattern:'patchMetro'},
 {name:'Cherry Ice',frame:'#fff6df',fork:'#f84947',rear:'#71cdef',rim:'#fff6df',seat:'#772241',grip:'#f84947',pedal:'#71cdef',trim:'#71cdef',accent:'#f84947',pattern:'patchSoda'},
 {name:'Pirate FM',frame:'#7646ce',fork:'#f67939',rear:'#2953ad',rim:'#f88cbe',seat:'#261942',grip:'#f67939',pedal:'#62edb0',trim:'#62edb0',accent:'#f88cbe',pattern:'patchRadio'}
]

function bikePatch(c,s,part){
 const {frame:F,fork:B,rear:R,trim:T,accent:A,rim:W,seat:K,grip:G,pedal:P}=s
 const white='#fff8e9',black='#19182a'
 const art={
  patchPop:{
   top:[[111,F,K,'pop'],[217,'#ffabc8',B,'flick'],[224,white],[337,K,'#a792ff','go'],[360,R]],
   down:[[67,B],[74,white],[212,'#207ccb',white,'sprinkles'],[360,R,F,'arc']],
   seat:[[96,K,white,'bars'],[105,white],[267,F,'#f26a26','wiggle'],[360,B]],
   fork:[[178,B,white,'plus'],[186,white],[313,K,R,'bars'],[360,R]],
   rear:[[83,R],[274,R,white,'sprinkles'],[360,F]]
  },
  patchMarker:{
   top:[[221,F,A,'write'],[246,G],[262,F],[277,A],[360,F,A,'write']],
   down:[[36,G],[360,F,A,'loops']],
   seat:[[190,F,A,'write'],[203,A],[227,G],[360,F,A,'pop']],
   fork:[[63,A],[75,G],[360,F,A,'write']],
   rear:[[286,F,A,'wiggle'],[310,G],[360,F]]
  },
  patchPool:{
   top:[[78,R],[272,F,A,'wiggle'],[282,white],[360,T,A,'pop']],
   down:[[106,F,P,'flick'],[240,A,white,'arc'],[360,R,K,'tri']],
   seat:[[190,R,white,'arc'],[360,F,A,'sprinkles']],
   fork:[[151,T,A,'pop'],[162,white],[360,A,F,'wiggle']],
   rear:[[184,F,A,'wiggle'],[204,P],[360,F]]
  },
  patchMetro:{
   top:[[260,F,A,'write'],[268,A],[337,T,white,'go'],[360,K]],
   down:[[87,A,K,'hatch'],[107,T],[360,K,A,'go']],
   seat:[[74,K],[266,A,K,'write'],[360,K,A,'hatch']],
   fork:[[226,B,K,'hatch'],[246,T],[360,K]],
   rear:[[298,K,A,'write'],[360,T]]
  },
  patchSoda:{
   top:[[40,R],[210,F,A,'pop'],[220,F],[308,A,F,'bars'],[360,R]],
   down:[[110,A,F,'plus'],[250,R,F,'scallop'],[360,F,A,'pop']],
   seat:[[135,F,A,'pop'],[141,A],[360,R,white,'sprinkles']],
   fork:[[117,A],[127,F],[306,F,A,'scallop'],[360,R]],
   rear:[[125,R],[236,F,A,'bars'],[360,A]]
  },
  patchRadio:{
   top:[[76,B,white,'tri'],[201,F,P,'loops'],[213,black],[360,W,R,'hatch']],
   down:[[92,P,black,'flick'],[253,R,W,'wiggle'],[360,B,black,'hatch']],
   seat:[[127,W,K,'plus'],[360,F,B,'scallop']],
   fork:[[207,B,K,'tri'],[222,P],[360,K,P,'flick']],
   rear:[[134,R,P,'plus'],[153,W],[360,R,B,'bars']]
  }
 }[s.pattern]
 const rect=(x,y,w,h)=>c.fillRect(x,y,w,h)
 const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const line=(width,...points)=>{
  c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.stroke()
 }
 c.save()
 c.lineCap='round';c.lineJoin='round'
 let start=0
 for(const [end,paint,ink,mark] of art[part]||art.top){
  const w=end-start
  c.save();c.translate(start,0)
  c.fillStyle=paint;rect(0,0,w,120)
  if(mark){
   c.beginPath();c.rect(0,0,w,120);c.clip()
   c.strokeStyle=c.fillStyle=ink
   for(const mid of [30,90]){
    c.save();c.translate(0,mid)
    switch(mark){
     case 'go':
      for(let x=10;x<w-28;x+=53)line(8,x,0,x+31,0),line(8,x+18,-14,x+32,0,x+18,14)
      break
     case 'plus':
      for(let x=21;x<w;x+=40){rect(x-5,-15,10,30);rect(x-15,-5,30,10)}
      break
     case 'bars':
      for(let x=0;x<w;x+=34)rect(x,-30,16,60)
      break
     case 'pop':
      for(let x=11;x<w+5;x+=33){
       dot(x,0,9);dot(x+16,20,8);dot(x+16,-20,8)
      }
      break
     case 'tri':
      for(let x=5;x<w;x+=43)line(6,x,-12,x+4,15,x+30,2,x,-12)
      break
     case 'hatch':
      for(let x=-12;x<w+10;x+=22)line(8,x,27,x+24,-27)
      break
     case 'arc':case 'scallop':case 'wiggle':
      for(let x=-20;x<w+40;x+=mark==='scallop'?64:54){
       c.beginPath()
       if(mark==='scallop'){
        c.moveTo(x,-5);c.bezierCurveTo(x+11,-5,x+14,15,x+32,15)
        c.bezierCurveTo(x+48,15,x+51,-5,x+64,-5);c.lineTo(x+64,30);c.lineTo(x,30);c.fill()
        dot(x+32,-9,7)
       }else{
        c.moveTo(x+3,-10);c.bezierCurveTo(x+21,-23,x+20,22,x+40,9)
        c.lineWidth=12;c.stroke()
        if(mark==='arc')dot(x+43,-14,5)
       }
      }
      break
     case 'write':
      for(let x=0;x<w;x+=113){
       line(7,x+8,-15,x+8,7,x+19,2,x+28,14,x+34,-3)
       dot(x+24,-13,5)
       c.beginPath();c.arc(x+54,4,10,0,2*Math.PI);c.stroke()
       line(7,x+50,-16,x+72,-16,x+72,2)
       line(7,x+87,-8,x+101,10);line(7,x+85,10,x+104,-10)
       dot(x+76,18,4)
      }
      break
     case 'loops':
      c.beginPath();c.moveTo(-10,14)
      for(let x=-10;x<w+20;x+=58){
       c.bezierCurveTo(x+30,15,x+54,-20,x+30,-20)
       c.bezierCurveTo(x+7,-20,x+18,14,x+58,14)
      }
      c.lineWidth=8;c.stroke()
      break
     case 'sprinkles':
      for(let x=9;x<w;x+=38){
       line(7,x,-14,x+11,-5);line(7,x+21,11,x+31,2);dot(x+5,15,4)
      }
      break
     case 'flick':
      for(let i=0;i<w*.53;i++){
       const x=(i*71.6)%w,y=(i*i*31.07+i*12.3)%52-26
       if(i%7===0)line(5,x,y,x+7,y-4)
       else dot(x,y,1+i%4*.68)
      }
      break
    }
    c.restore()
   }
  }
  c.restore()
  start=end
 }
 c.restore()
}
