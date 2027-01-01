// Run against source, Park.html or Brooklyn-3D.html. Simulate active time only.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=fs.readFileSync(process.argv[2]||__dirname+'/Game/neighborhood.html','utf8')
function between(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i)
 assert(i>=0&&j>i,start)
 return source.slice(i,j)
}
const program=new vm.Script([
 between('function birdSS(','\n'),
 between('function wireReaction(C)','function hangShoes('),
 between('function wireKick(C,n,dir)','// the drop:'),
 'this.tick=waitOnWire;this.pose=wireReaction'
].join('\n'))
assert(source.includes('waitOnWire(C,dt);'))
for(const hz of [24,60,120]){
 for(const taps of [0,1,2,3,4,5]){
  const log=[],cam={mode:'intro',moves:0,idle:0,kicks:[],feet:[0,0],reveal:null,t:0}
  const w={cam:{aspect:hz===24?.52:1.8},I:{hold:true,cam},iris:{hidden:false},document:{hidden:false},
   clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),W:{x:0,zc:0,y:()=>0},G:{},
   gameSound:{hit:k=>log.push(k),wireKick:n=>log.push(n)},anticipateCard:()=>{},
   lacesPlaytest:{milestone:k=>log.push(k)},flyTo:(x,z,y,t,cb)=>{log.push('arrive');cb()},play:k=>log.push(k)}
  program.runInNewContext(w)
  const advance=secs=>{
   for(let j=0;j<Math.round(secs*hz);j++){
    cam.t+=1/hz;w.tick(cam,1/hz)
    assert([w.pose(cam),...cam.feet].every(Number.isFinite))
   }
  }
  w.I.wiggle('L');advance(32);assert.equal(cam.idle,0)
  w.iris.hidden=true;advance(4);assert(cam.feet[0]>.09)
  w.document.hidden=true;advance(32);w.document.hidden=false
  advance(25);assert.equal(cam.reveal,null)
  for(let i=0;i<taps;i++){w.I.wiggle(i%2?'L':'R');advance(.05)}
  if(taps<5){
   advance(taps?29:.8);w.I.wiggle(null);assert.equal(cam.reveal,null)
   advance(1.3)
  }
  assert(cam.reveal!=null)
  w.I.wiggle('L');advance(31)
  assert.equal(cam.moves,taps)
  const seq=Array.from({length:taps},(_,i)=>i+1)
  assert.deepEqual(log,[...(taps?['shoes']:[]),...seq,...(taps<5?[5]:[]),'wings','arrive','wire'])
 }
}
console.log('Wire · 18 manual, idle and interrupted paths at 24/60/120 Hz, hidden time, one arrival and no false tap credit passed')
