// Scripted player positions, live traffic and simulation. Raw world-pass
// intervals include startup and direction changes, with their phase marked.
;(() => {
 const host=window.webkit.messageHandlers
 const fail=reason=>host.failed.postMessage(reason)
 window.addEventListener('error',()=>fail('script error'))
 window.addEventListener('unhandledrejection',()=>fail('unhandled rejection'))
 window.addEventListener('load',async()=>{
  const data=window.lacesScene
  data.mode='bodega'
  for(const actor of data.actors){
   const bank=data.motions[actor.act]
   actor.motion={...labRig.defaults,fps:actor.act==='Run'?24:8,...bank?.base,
    ...bank?.players?.[actor.who],act:actor.act,who:actor.who,dir:actor.dir}
  }
  const cuts=window.seventhCuts
  const startup={loadMs:performance.now()}
  await window.runLab(data)
  startup.setupEndMs=performance.now()
  // Time CPU submission of the first game world pass, excluding the title.
  const render=renderer.render
  renderer.render=function(...args){
   if(args[0]!==scene)return render.apply(this,args)
   renderer.render=render
   const before=performance.now()
   render.apply(this,args)
   startup.firstWorldCostMs=performance.now()-before
  }
  const old=window.labStats, frames=[], legs=[]
  const originMs=performance.timeOrigin || Date.now()-performance.now()
  let previous=0, start=0, leg=0, samples=[]
  let phase='warmup'
  const heading=()=>leg%2?-.48:-2.66
  function place(f){
   P.x=-104.25
   P.z=leg%2?43-40*f:3+40*f
   P.y=surfaceY(P.x,P.z)+BALL_R
   P.yaw=heading()
   lookPitch=.16
   lookYaw=0
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)fail('hidden')})
  renderer.domElement.addEventListener('webglcontextlost',()=>fail('graphics context lost'))
  window.labStats=info=>{
   old(info)
   const t=performance.now()
   if(document.hidden||Math.abs(Date.now()-originMs-t)>100)return fail('visibility or clock')
   if(!previous){
    if(t>15000)return fail('late first frame')
    startup.firstWorldEndMs=t
    startup.x=P.x;startup.z=P.z
    previous=t;start=t+3500
    if(cuts)place(0)
    return
   }
   const dt=t-previous
   previous=t
   frames.push([t,dt,leg,phase,P.x,P.z,info.calls,info.triangles,pr,P.yaw,
    renderer.info.programs.length,renderer.info.memory.textures])
   if(phase==='turn'){
    // Gameplay uses the ordinary turn input and physics timestep. End at
    // the target heading, not after an assumed number of display frames.
    if(t-start>5000)return fail('turn input did not reach target')
    if((heading()-P.yaw)*(leg%2?1:-1)>.02)return
    inp.L=inp.R=false
   }else if(phase!=='travel'&&t<start){
    if(cuts)place(0)
    return
   }
   if(phase!=='travel'){
    phase='travel';start=t;place(0);return
   }
   samples.push(dt)
   if(t<start+6000){place((t-start)/6000);return}
   samples.sort((a,b)=>a-b)
   const n=samples.length
   if(n<30)return fail('insufficient frame samples')
   legs.push({lap:1+Math.floor(leg/2),direction:leg%2?'back':'out',count:n,
    fps:1000*n/samples.reduce((a,b)=>a+b),p95:samples[Math.floor(.95*n)],max:samples[n-1]})
   if(++leg===8){
    window.labStats=old
    host.finished.postMessage(JSON.stringify({startup,cuts,originMs,endMs:Date.now(),legs,
     columns:['timeMs','intervalMs','legIndex','phase','x','z','calls','triangles','pixelRatio',
      'yaw','programs','textures'],frames}))
   }else{
    samples=[]
    if(cuts){phase='cut';start=t+320;place(0)}
    else{
     phase='turn';start=t
     inp.L=leg%2===1;inp.R=!inp.L
    }
   }
  }
 })
})()
