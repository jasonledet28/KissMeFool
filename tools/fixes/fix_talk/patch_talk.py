# Owner: "if you start talking to someone you should lock into view with that person. no looking around but you can walk away.
# let's not have spacebar make you talk to people. let's just have it if you click or tap character and or speech bubble.
# put an x button instead of close for the speech bubble"
#  - talking starts only by clicking or tapping the character or its speech bubble (not Space, not E); Space is always jump;
#  - while talking the camera turns to face the character and stays there: dragging, the wheel and Shift-tilt do nothing;
#  - you can walk (and jump) away; a few steps out of range ends the talk;
#  - the bubble's Close button is an ink X in its corner; Escape still closes;
#  - the bubble sits on the heads of the bigger (1.2x) people and mice.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# no talking by keyboard: Escape (and Space/E while the line types) only finish or close
rep("""    if(k==='e'||k===' '||k==='escape'){if(!e.repeat){if(typeBusy()&&k!=='escape')typeFinish();else closeTalk()}return true}
    return false;
  }
  if(e.repeat)return false;
  if(k==='e'&&talkNear){openTalk(talkNear);return true}
  if(k===' '&&talkNear&&state==='play'&&talkNear.key!=='couple'){openTalk(talkNear);return true}
  return false;""","""    if(k==='escape'){if(!e.repeat)closeTalk();return true}   // TALK: Escape closes; Space jumps and E does nothing
    return false;
  }
  return false;   // TALK: talking starts only with a click or tap on the character or its bubble""")
# walking during a talk: allowed; out of range closes
rep("""  if(talk!==null){                       // a dialogue is open: no walking or jumping, but the scribble can still turn to look
    inp.F=false;inp.B=false;inp.J=false;
    P.yaw+=((inp.L?1:0)-(inp.R?1:0))*2.2*dt;
    return;
  }""","""  if(talk!==null){                       // TALK: a dialogue is open; the scribble may walk away, and out of range the talk ends
    const t=talkers.find(q=>q.key===talk);
    if(t){t.obj.getWorldPosition(_tp);if(Math.hypot(_tp.x-P.x,_tp.z-P.z)>TALK_R*1.7)closeTalk()}else closeTalk();
  }""")
# camera locked on the person being talked to
rep("  const yaw=P.yaw+lookYaw;","  const yaw=talkCamYaw();   // TALK: while talking, the view is locked on the person")
rep("function lookAround(dyaw,dpitch){","function lookAround(dyaw,dpitch){\n  if(talk!==null)return;                  // TALK: no looking around while talking")
rep("  if(tiltKey)lookAround(0,-tiltKey*1.2*dt);","  if(tiltKey&&talk===null)lookAround(0,-tiltKey*1.2*dt);")
rep("function closeTalk(){\n  if(talk===null)return;","function closeTalk(){\n  if(talk===null)return;\n  lookYaw=TALK_CAM.yaw-P.yaw;              // TALK: the view stays where the talk left it")
rep("function openTalk(t){","""// TALK: the camera's heading while talking turns to face the person, and holds; otherwise it is the scribble's heading plus the look
const TALK_CAM={yaw:0};
function talkCamYaw(){
  const free=P.yaw+lookYaw;
  if(talk===null){TALK_CAM.yaw=free;return free}
  const t=talkers.find(q=>q.key===talk);
  if(t){t.obj.getWorldPosition(_tp);const dx=_tp.x-P.x,dz=_tp.z-P.z;
    if(Math.hypot(dx,dz)>0.3){const want=Math.atan2(-dx,-dz);let d=want-TALK_CAM.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));TALK_CAM.yaw+=d*0.12}}
  lookPitch+=(0-lookPitch)*0.12;
  return TALK_CAM.yaw;
}
function openTalk(t){""")
# click or tap a character to talk
rep("addEventListener('pointerup',()=>{if(dragging&&!dragMoved&&state==='near'&&talk===null)sit();dragging=false});",
"""addEventListener('pointerup',e=>{
  if(dragging&&!dragMoved&&talk===null&&(state==='play'||state==='near')&&e.target===renderer.domElement){
    const t=talkerAt(e.clientX,e.clientY);
    if(t){openTalk(t);dragging=false;return}   // TALK: a tap on a character starts a talk
  }
  if(dragging&&!dragMoved&&state==='near'&&talk===null)sit();dragging=false});
// TALK: the talker under a click or tap, within reach (TALK_R*2), nearest the camera first
const _talkRay=new THREE.Raycaster(), _talkNdc=new THREE.Vector2();
function talkerAt(cx,cy){
  const r=renderer.domElement.getBoundingClientRect();
  _talkNdc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);
  _talkRay.setFromCamera(_talkNdc,cam);
  let best=null,bd=1e9;
  for(const t of talkers){
    t.obj.getWorldPosition(_tp);
    if(Math.hypot(_tp.x-P.x,_tp.z-P.z)>TALK_R*2)continue;
    const h=_talkRay.intersectObject(t.obj,true)[0];
    if(h&&h.distance<bd){bd=h.distance;best=t}
  }
  return best;
}""")
# the bubble opens the talk of whoever it is over
rep("bubbleEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();openTalk(talkNear)});",
    "bubbleEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(talk===null)openTalk(talkNear)});   // TALK: a tap on the bubble")
# bubble heights on the 1.2x people and mice
rep("  ...people.map(p=>({key:p.ch,obj:p.m,off:HEAD_H})),","  ...people.map(p=>({key:p.ch,obj:p.m,off:HEAD_H*CHAR_SCALE})),")
rep("({key:m.ch,obj:m.m,off:HEAD_H*CEM_MOUSE_SCALE})","({key:m.ch,obj:m.m,off:HEAD_H*CEM_MOUSE_SCALE*CHAR_SCALE})")
# X button
rep('<button id="bubbleClose">Close</button>','<button id="bubbleClose" aria-label="Close"><svg viewBox="0 0 32 32"><path d="M8.5 8.2 C13 13 18 18.5 23.6 23.8 M23.2 8.4 C18 13.4 13.5 18.6 8.3 23.5" fill="none" stroke="#1a1a1a" stroke-width="3.2" stroke-linecap="round"/></svg></button>')
rep("#bubbleClose{display:none;margin:0 0 0 auto;font:18px Georgia,serif;color:#1a1a1a;background:transparent;border:2px solid #1a1a1a;border-radius:17px;padding:5px 17px;cursor:pointer;touch-action:none;user-select:none}",
    "#bubbleClose{display:none;position:absolute!important;top:8px;right:8px;width:40px;height:40px;margin:0;padding:4px;background:transparent;border:0;cursor:pointer;touch-action:none;user-select:none}#bubbleClose svg{display:block;width:100%;height:100%;pointer-events:none}#bubble.open{padding-right:56px!important}")
rep("Space jump   ·   E talk","Space jump   ·   tap someone to talk")
open(dst,'w').write(s); print('talk changes in:',dst)
