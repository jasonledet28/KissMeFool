// Record the game's neutral bird drawing as editable groups. The outer canvas
// placement and mirror are supplied by the same exporter as the other rigs.
const win={labRig:{}}
class Path2D { constructor(d){this.shape='<path d="'+d+'"'} }
Function('window','Path2D','actorView',require('fs').readFileSync('Mac/birds.js','utf8'))(win,Path2D,()=>{})
module.exports=(k,dir,splitFace=false,talk=false)=>{
 const parts=[],stack=[],scale=1.85
 let part,current,t=''
 const c={
  setTransform(){t=''},clearRect(){},beginPath(){current=null},
  save(){stack.push([t,this.strokeStyle,this.fillStyle,this.lineWidth])},
  restore(){[t,this.strokeStyle,this.fillStyle,this.lineWidth]=stack.pop()},
  translate(x,y){t+=' translate('+x+' '+y+')'},
  rotate(a){t+=' rotate('+a*180/Math.PI+')'},
  scale(x,y){t+=' scale('+x+' '+y+')'},
  ellipse(x,y,rx,ry){current={shape:'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'}},
  fill(p=current){part.art+=p.shape+' transform="'+t+'" fill="'+this.fillStyle+'" stroke="none"/>'},
  stroke(p=current){part.art+=p.shape+' transform="'+t+'" fill="none" stroke="'+this.strokeStyle+'" stroke-width="'+this.lineWidth+'"/>'}
 }
 win.labRig.drawBird({width:200,height:200,getContext:()=>c},k,dir,{
  splitFace,dip:0,step:0,liftL:0,liftR:0,flight:0,headY:0,bodyY:0,wingL:0,wingR:0,
  ...(talk?{wingL:.45,wingR:.18,mouth:.6}:{}),
  layer(id,kind,x,y,parent='body'){
   part={id,kind,x:x*scale,y:y*scale,parent,art:''}
   parts.push(part)
  }
 })
 for(const p of parts)p.art='<g stroke-linecap="round" stroke-linejoin="round" transform="scale('+scale+')">'+p.art+'</g>'
 return {side:dir>4?-1:1,parts}
}
