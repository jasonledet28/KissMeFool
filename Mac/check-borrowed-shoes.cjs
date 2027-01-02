// F1461. Run after package.py with node Mac/check-borrowed-shoes.cjs "$res".
// Hold the camera, player and gait sample fixed. Change only who is in the shoes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const res=path.resolve(process.argv[2]||'Scribble Animator.app/Contents/Resources')
const T=require('./Game/three.min.js')
const game=fs.readFileSync(path.join(res,'Park.html'),'utf8')
const runtime=fs.readFileSync(path.join(res,'runtime.js'),'utf8')
const cast=runtime.lastIndexOf('window.makeOpeningCast=')
assert(cast>=0,'Missing packaged cast')
function section(from,to){
 const a=game.indexOf(from),b=game.indexOf(to,a+from.length)
 assert(a>=0&&b>a,'Missing shoe code '+from)
 return game.slice(a,b)
}
// Only the street, texture loading, UI and mission state are stand-ins.
// Keep real drawing pivots, shoe poses, deforming meshes and ink materials.
const empty=()=>null,ground=()=>0
const cam=new T.PerspectiveCamera(60,874/402,.01,500)
const P={x:1,y:.08,z:-2,yaw:0,grounded:true,vy:0}
const c={THREE:T,P,cam,scene:new T.Scene(),state:'play',INTERIOR:{on:false},INTRO:{pullGum:empty},
 sidewalkPeople:[],people:[],WARDROBE:{},shoeTex:empty,playerShoeTexture:empty,flexLaces:empty,
 playerGround:ground,streetGrid:new Map(),cellKey:ground,poolInset:()=>-1,subwaySteps:empty,
 shoeCrawl:0,stairGait:{},blob:{},lookYaw:0,homeClimb:null,WALK:1,inp:{},bumpT:0,BALL_R:.08,
 clamp:T.MathUtils.clamp,BLOOM:{stance:ground},LEND:{stance:ground}}
c.window=c
vm.runInNewContext([
 'const '+section('SHOE_META={','const SHOE_TEX='),
 section('const _shoePlane=','for(const n in SHOE_IMG)shoeTex(n);'),
 section('const shoeRoot=new','// Pixel landmarks on'),
 section('let shoePh=','const endings='),
 section('const shoeOpenings={','function paintedShoe('),
 section('const COLLAR={','\n'),
 'const W=WARDROBE',
 section('W.shoeOpening=','const sockMeshes='),
 runtime.slice(cast).replace('return rendererPass','return {...rendererPass,pair,syncFeet,streetInk}'),
 'window.openingCast=window.makeOpeningCast()',
 'window.feet=SHOES',
 'window.sample=(phase,walk)=>{shoePh=phase;shoeWalk=walk;shoeFace=1;shoeYaw0=null;shoesFrame(0,0,160)}'
].join('\n'),c)
const rig=c.openingCast
function frame(phase,walk,ordinary){
 c.sample(phase,walk)
 // The scripted body requests an ankle before the actor pass. Reading the
 // cuff must neither shift the foot nor reuse last frame's deformation.
 const read=i=>rig.shoeOpening(i,new T.Vector3(),null).toArray()
 const early=ordinary&&rig.shoeOpening?[read(0),read(1)]:null
 rig.syncFeet()
 const result=Array.from(c.feet,(s,i)=>{
  const {m,attr}=rig.pair[i],plane=s.card.userData.card
  assert.equal(m.visible,ordinary,'Wrong mesh visibility for foot '+i)
  assert.equal(plane.visible,!ordinary,'Missing or doubled drawing for foot '+i)
  if(ordinary){
   const yaw=P.yaw+Math.PI/2-(c.shoeForwardAngle+Math.sign(s.o.side)*c.shoeToeOut)*Math.PI/180
   assert(Math.abs(s.stepYaw-yaw)<1e-10,'Borrower turned foot '+i+' away from its saved angle')
   assert.equal(m.material,rig.streetInk,'Borrower changed the shoe projection')
  }
  const opening=rig.shoeOpening?read(i):null
  if(early)assert.deepEqual(opening,early[i],'Ankle moved between drawing and 3D passes')
  const matrix=o=>{o.updateWorldMatrix(true,false);return o.matrixWorld.toArray()}
  return {frame:plane.userData.n,toe:[s.wx,s.wz],shoe:matrix(ordinary?m:plane),
   hatch:matrix(s.shadow.userData.card),opening,shape:ordinary?attr.array.slice():null}
 })
 rig.syncFeet(false)
 return result
}
let matches=0
for(const [scale,stance,angle,toeOut] of [[100,1.6,32.5,0],[120,1.65,30,10],[150,1.6,0,0]]){
 Object.assign(c,{shoeScalePercent:scale,shoeStanceScale:stance,shoeForwardAngle:angle,shoeToeOut:toeOut})
 for(const gear of ['ordinary','designer','socks']){
  c.DESIGNER_SHOES={equipped:()=>gear==='designer'}
  c.WARDROBE.socks=gear==='socks'?'limechecks':'none'
  for(const s of c.feet)s.card.userData.card.userData.wearingSock=gear==='socks'
  const ordinary=gear==='ordinary'
  for(const view of [0,1.25,-1.25]){
   P.yaw=.71
   cam.position.set(P.x+2.44*Math.sin(P.yaw+view),1.19,P.z+2.44*Math.cos(P.yaw+view))
   cam.lookAt(P.x,.73,P.z);cam.updateMatrixWorld()
   const check=(step,walking,lift=0)=>{
    Object.assign(P,{grounded:!lift,y:.08+lift,vy:lift?1:0})
    const before=frame(step,walking,ordinary)
    for(const mode of ['BLOOM','LEND']){
     const stages=walking||lift?[1]:[.000001,.48,.97,1,.22,0]
     for(const weight of stages){
      c[mode].stance=()=>weight
      const worn=frame(step,walking,ordinary)
      const label=[mode,gear,scale,view,step,weight].join(' / ')
      for(let i=0;i<2;i++){
       for(const k of ['frame','toe','shoe','hatch','opening'])
        assert.deepEqual(worn[i][k],before[i][k],label+' changed '+k+' on foot '+i)
       if(ordinary)assert(worn[i].shape.every((v,j)=>v===before[i].shape[j]),label+' changed shoe geometry')
      }
      matches++
     }
     c[mode].stance=ground
    }
   }
   check(0,0)
   for(let i=0;i<12;i++)check(i/12,1)
   check(.33,1,.4)
  }
 }
}
console.log('Borrowed shoes matched the empty pair in '+matches+' entry, stride, jump and exit comparisons.')
