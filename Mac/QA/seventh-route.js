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
  await window.runLab(data)
  const old=window.labStats, frames=[], legs=[]
  const originMs=performance.timeOrigin || Date.now()-performance.now()
  let previous=0, start=0, leg=0, samples=[]
  function place(f){
   P.x=-104.25
   P.z=leg%2?43-40*f:3+40*f
   P.y=surfaceY(P.x,P.z)+BALL_R
   P.yaw=leg%2?-.48:-2.66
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
    previous=t;start=t+3500;place(0);return
   }
   const dt=t-previous
   previous=t
   const phase=t<start?(leg?'turn':'warmup'):'travel'
   frames.push([t,dt,leg,phase,P.x,P.z,info.calls,info.triangles,pr])
   if(t<start){place(0);return}
   samples.push(dt)
   if(t<start+6000){place((t-start)/6000);return}
   samples.sort((a,b)=>a-b)
   const n=samples.length
   if(n<30)return fail('insufficient frame samples')
   legs.push({lap:1+Math.floor(leg/2),direction:leg%2?'back':'out',count:n,
    fps:1000*n/samples.reduce((a,b)=>a+b),p95:samples[Math.floor(.95*n)],max:samples[n-1]})
   if(++leg===8){
    window.labStats=old
    host.finished.postMessage(JSON.stringify({originMs,endMs:Date.now(),legs,
     columns:['timeMs','intervalMs','legIndex','phase','x','z','calls','triangles','pixelRatio'],frames}))
   }else{samples=[];start=t+320;place(0)}
  }
 })
})()
