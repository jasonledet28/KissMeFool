#!/usr/bin/env python3
"""What a character says types out letter by letter (owner, 20 Dec). The bubble is sized for the whole line from the start (the letters still to
come are there but invisible), so it does not grow while typing. E, Space or a tap while it is typing shows the whole line; the next one closes.
usage: patch_type.py IN OUT"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
rep("  bubbleTextEl.textContent=questTalk(t.key)||talkLine(t.key);   // the bubble grows to hold the line (the giver's quest line first)",
    "  typeStart(questTalk(t.key)||talkLine(t.key));   // the line types out; the bubble is already the size of the whole line (the giver's quest line first)")
rep("function closeTalk(){\n  if(talk===null)return;\n  talk=null;","function closeTalk(){\n  if(talk===null)return;\n  typeStop();talk=null;")
rep("    if(k==='e'||k===' '||k==='escape'){if(!e.repeat)closeTalk();return true}","    if(k==='e'||k===' '||k==='escape'){if(!e.repeat){if(typeBusy()&&k!=='escape')typeFinish();else closeTalk()}return true}")
rep("function openTalk(t){","""// TYPE-OUT: the line appears a letter at a time, about 32 a second, with a breath after commas and full stops
const TYPE_CPS=32, TYPE_PAUSE={',':0.16,'.':0.3,'!':0.3,'?':0.3,';':0.2,':':0.2,'\\n':0.25};
let typeTxt='', typeN=0, typeTimer=null, typeDue=0;
const typeShown=document.createElement('span'), typeRest=document.createElement('span'); typeRest.style.visibility='hidden';
function typeDraw(){typeShown.textContent=typeTxt.slice(0,typeN);typeRest.textContent=typeTxt.slice(typeN)}
function typeBusy(){return typeTimer!==null}
function typeStop(){if(typeTimer!==null){clearTimeout(typeTimer);typeTimer=null}}
function typeFinish(){typeStop();typeN=typeTxt.length;typeDraw()}
function typeTick(){
  typeTimer=null; const now=performance.now();
  while(typeN<typeTxt.length&&now>=typeDue){const ch=typeTxt[typeN]; typeN++; typeDue+=1000*(1/TYPE_CPS+(TYPE_PAUSE[ch]||0))}   // by the clock, so a slow frame catches up
  typeDraw();
  if(typeN<typeTxt.length)typeTimer=setTimeout(typeTick,Math.max(8,typeDue-performance.now()));
}
function typeStart(text){
  typeStop(); typeTxt=String(text||''); typeN=0;
  bubbleTextEl.textContent=''; bubbleTextEl.appendChild(typeShown); bubbleTextEl.appendChild(typeRest); typeDraw();
  typeDue=performance.now()+260; typeTimer=setTimeout(typeTick,260);   // after the bubble has popped open
}
function openTalk(t){""")
rep("document.getElementById('bubbleClose').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();closeTalk()});",
    "document.getElementById('bubbleClose').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();closeTalk()});\nbubbleEl.addEventListener('pointerdown',()=>{if(talk!==null&&typeBusy())typeFinish()},true);   // a tap on the bubble while it types shows the whole line")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
