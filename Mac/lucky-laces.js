// Mrs. Bloom's two follow-ups unlock on different mornings, even across saves.
globalThis.LUCKY_LACES=(()=>{
  const key='bloom.lucky';
  let progress=MH.load(key,{});
  const day=()=>globalThis.DAY?.day||1;
  const save=()=>MH.save(key,progress);
  const owned=()=>!!progress.owned;
  const equipped=()=>owned()&&!!progress.equipped;
  function equip(on){if(owned()){progress.equipped=!!on;save()}return equipped()}
  // Saves from before this story had no date gates. Keep their earned progress.
  const ready=city=>!owned()&&day()>=(progress[city?'cityDay':'trackDay']||1);
  function crossed(){progress.trackDay=day()+1;save()}
  function lapsDone(){progress.cityDay=day()+1;save()}
  function grant(){progress.owned=true;equip(true)}

  // Run north on Eighth, across Montgomery, and home via the park.
  const west=AVE[1]+SW_OFF_A-.5,east=AVE[2]-SW_OFF_A;
  const north=SZ[1]+SW_OFF_S,south=SZ[3]-SW_OFF_S,mid=(west+east)/2;
  const start=[west,south-3];
  const route=[[west,SZ[2]-SW_OFF_S],[west,north],[mid,north],[east,north],
    [east,SZ[2]+SW_OFF_S],[east,south],[mid,south],start];
  let goal=null,arrow=null,circle=null,index=0;
  function clear(){
    if(arrow){
      MH.remove(arrow);arrow.geometry.dispose();arrow.material.map.dispose();arrow.material.dispose();arrow=null;
    }
    circle?.dispose();circle=null;
    if(goal&&MISSIONS.target===goal)MISSIONS.target=null;
    goal=null;
  }
  function next(){
    clear();
    const [x,z]=route[index];
    const offsets=[[0,0],[.7,0],[-.7,0],[0,.7],[0,-.7],[1,1],[-1,-1]];
    const [dx,dz]=offsets.find(([a,b])=>!blocked(x+a,z+b,.3))||offsets[0];
    goal=MISSIONS.target=[x+dx,z+dz];
    circle=landingCircle(...goal,index===route.length-1?.9:1.25);
    arrow=crossingArrow(circle);
    MH.hud('Green circle '+(index+1)+' of '+route.length);
  }
  function begin(){index=0;WALK_MULS.bloomCity=1.65;next()}
  function update(){
    arrow.material.color.copy(circle.pulse());
    if(!circle.contains())return false;
    if(++index===route.length)return true;
    next();return false;
  }
  function endSession(){clear();delete WALK_MULS.bloomCity}
  function reset(){endSession();progress={};save()}
  return {start,ready,owned,equipped,equip,crossed,lapsDone,grant,reset,begin,update,endSession,
    target:()=>goal&&[...goal,'Green circle '+(index+1)]};
})();
