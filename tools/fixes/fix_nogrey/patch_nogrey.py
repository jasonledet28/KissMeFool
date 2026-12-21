# Owner (20 Dec, 23:17): "i don't think we need to grey out characters even if they get between player and shoes"
# Characters (the town's people) are left out of the see-through window that greys whatever stands between the camera and the shoes,
# and out of the fade for things that block the view. Buildings, trees, cars and the rest still grey out or fade as before.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("function seeApply(){\n  scene.traverse(o=>{\n    if(!o.isMesh)return;\n    for(let p=o;p;p=p.parent)if(p===player||p===shoeRoot)return;",
    "function seeApply(){\n  if(typeof people!=='undefined')for(const q of people)if(q&&q.m)q.m.userData.isPerson=true;   /* NO GREY: characters stay in full colour */\n"
    "  scene.traverse(o=>{\n    if(!o.isMesh)return;\n    for(let p=o;p;p=p.parent)if(p===player||p===shoeRoot||p.userData.isPerson)return;")
rep("  const skip=new Set([player,shoeRoot,couple,...pieces,...signs]);",
    "  const skip=new Set([player,shoeRoot,couple,...pieces,...signs,...(typeof people!=='undefined'?people.map(q=>q&&q.m).filter(Boolean):[])]);   /* NO GREY: characters never fade */")
open(dst,'w').write(s);print('no grey characters:',dst)
