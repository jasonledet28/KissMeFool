import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
if 'fix_intro' in s: open(dst,'w').write(s); sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
JS=open('/tmp/map/fix_intro/intro.js').read()
JS="const MURAL_URI='"+open('/tmp/map/fix_mural/mural.uri').read()+"';\n"+JS
rep("initOcclusion();\nreset();\nshowTitle();", JS+"\ninitOcclusion();\nreset();\nshowTitle();")
rep("  bumpT=Math.max(0,bumpT-dt);bumpMsgT=Math.max(0,bumpMsgT-dt);\n",
    "  if(globalThis.INTRO&&INTRO.holdStep(dt))return;   /* INTRO: hanging from the wire */\n  bumpT=Math.max(0,bumpT-dt);bumpMsgT=Math.max(0,bumpMsgT-dt);\n")
rep("function updatePigeon(b,dt){\n","function updatePigeon(b,dt){\n  if(b.guide&&globalThis.guideBirdFrame){guideBirdFrame(b,dt);return}   /* INTRO: the story's pigeon */\n")
rep("function begin(){if(state==='title'||state==='end'){reset();state='play';hide()}}",
    "function begin(){if(state==='title'||state==='end'){reset();state='play';hide();if(globalThis.INTRO)INTRO.onBegin()}}")
rep("{at:()=>typeof TREEHOUSE!=='undefined'&&TREEHOUSE.pit,label:'Home',icon:'tree'}",
    "{at:()=>typeof TREEHOUSE!=='undefined'&&TREEHOUSE.pit&&(!globalThis.INTRO||INTRO.homeKnown())&&TREEHOUSE.pit,label:'Home',icon:'tree'}")
rep("  for(const m of pieces){                                                       // a ring until",
    "  if(globalThis.INTRO)INTRO.drawMap();   /* INTRO: gum and the pigeon */\n  for(const m of pieces){                                                       // a ring until")
rep("  } else {\n  // the schoolhouse",
    "  } else if(mk.icon==='pigeon'){   /* INTRO: a grey pigeon */\n    g.fillStyle='#9aa0a6';g.lineWidth=1.4*k;g.beginPath();g.ellipse(ix+s*0.45,iy+s*0.62,s*0.34,s*0.22,0,0,7);g.fill();g.stroke();\n    g.beginPath();g.arc(ix+s*0.72,iy+s*0.36,s*0.16,0,7);g.fill();g.stroke();\n    g.fillStyle='#e0a23a';g.beginPath();g.moveTo(ix+s*0.86,iy+s*0.34);g.lineTo(ix+s*1.0,iy+s*0.4);g.lineTo(ix+s*0.86,iy+s*0.44);g.closePath();g.fill();\n    g.fillStyle='#1a1a1a';g.beginPath();g.arc(ix+s*0.74,iy+s*0.33,s*0.04,0,7);g.fill();\n  } else {\n  // the schoolhouse")
rep("  // owner: \"make a take off and put on collectables in the task menu\"","  if(globalThis.INTRO)INTRO.tasksTop(tasksPanel);   /* FTUE first */\n  // owner: \"make a take off and put on collectables in the task menu\"")
rep("function updateCam(){\n","function updateCam(){\n  if(globalThis.INTRO&&INTRO.camFrame()){updateTreeCards();return}   /* INTRO: the opening shot */\n")
rep("  cam.lookAt(cam.position.x+fx*cp,cam.position.y+Math.sin(pit),cam.position.z+fz*cp);\n  updateTreeCards();\n}","  cam.lookAt(cam.position.x+fx*cp,cam.position.y+Math.sin(pit),cam.position.z+fz*cp);\n  if(globalThis.INTRO)INTRO.camBlend();   /* INTRO: ease back to following */\n  updateTreeCards();\n}")
open(dst,'w').write(s)
