// A passing kid on the treehouse walk. This is scenery, never a mover or mission target.
;(()=>{
 const ease=THREE.MathUtils.smoothstep
 const eye=new THREE.Vector3()
 let kid,pass,finished=false
 function lane(z){
  // Trace the same segments as the paper path. Keep the approach and landing
  // on the outside half so a player riding toward the loose coin can pass.
  const i=spine.findIndex(p=>p[1]>=z)
  if(i<=0)return null
  const [x0,z0]=spine[i-1],[x1,z1]=spine[i]
  const cross=ease(pass.time,.65,2.7)
  return x0+(x1-x0)*(z-z0)/(z1-z0)+(.04+.88*cross)
 }
 function park(){
  if(kid)kid.visible=false
  pass=null
 }
 MH.onStep(dt=>{
  if(INTERIOR.on||!INTRO.homeKnown()){
   if(pass)park()
   finished=false
   return
  }
  if(finished||!window.paintResident||INTERIOR.busy||mapBox.classList.contains('big')||
     tasksPanel.style.display==='block'||state!=='play'||dt<=0)return
  if(!pass){
   if(!P2.firstOuting())return
   const target=homePathTarget()
   if(!target||Math.hypot(P.x-target[0],P.z-target[1])>11)return
   // At the door the path is behind us. Wait for a glance down the walk,
   // whether the player chooses the scooter or turns on foot.
   const ahead=P.z+7
   eye.set(target[0],surfaceY(target[0],ahead)+.65,ahead).project(cam)
   if(eye.z>1||eye.z<0||Math.abs(eye.x)>1.06||Math.abs(eye.y)>.96)return
   if(!kid){
    kid=makeRider(4,SKATEBOARD_DESIGNS[1])
    kid.name='Striped Kid · first ride'
    scene.add(kid)
   }
   kid.visible=true
   pass={z:P.z+10.6,time:0,pop:null}
  }
  const s=pass
  s.time+=dt
  s.z-=3.3*dt
  const x=lane(s.z)
  if(x==null||(s.z<P.z-24&&!streetInView(x,s.z,.6))||Math.hypot(P.x-x,P.z-s.z)>68){
   park();finished=true;return
  }
  // One push, coast with both shoes planted, pop near the player, then catch.
  if(s.pop==null&&s.z-P.z<=7.1)s.pop=s.time+.23
  const t=s.pop==null?-1:s.time-s.pop
  const u=clamp(t/.76,0,1),arc=4*u*(1-u)
  const phase=t>.99?((t-.99)/1.42)%1:Math.min(1,s.time/1.03)%1
  const prev=kid.position
  const dx=s.time===dt?0:x-prev.x
  const length=Math.hypot(dx,3.3*dt)||1
  const hx=dx/length,hz=-3.3*dt/length
  kid.position.set(x,surfaceY(x,s.z)+.74*arc,s.z)
  const rider=kid.userData.rider
  window.paintResident(rider,dt,hx,hz,'Skateboard',1,0,phase)
  const deck=kid.getObjectByName('Resident skate')
  if(!deck)return
  const bend=ease(t,-.23,-.05)-ease(t,-.05,.09)+.68*(ease(t,.71,.81)-ease(t,.81,.99))
  const squeeze=1-.115*bend
  // Compress from the deck up, keeping shoe soles on the grip tape.
  const grip=15*deck.scale.x
  rider.scale.y=rider.scale.x*squeeze
  rider.position.y=grip*(1-squeeze)+.095*arc
  const roll=TAU*ease(u,.09,.87)
  const pitch=.29*Math.sin(TAU*u)*(1-u)
  deck.rotation.set(roll,Math.atan2(-hz,hx),pitch,'YZX')
  // Spin around the plank, not the bottom of the wheels.
  deck.position.y=grip*(1-Math.cos(roll)*Math.cos(pitch))-.075*arc
 })
})()
