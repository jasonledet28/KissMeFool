"""Layer the 3D drawings into a disposable copy of the packaged wire chapter."""
from pathlib import Path
from base64 import b64encode
import json
def make_study(out,src,review=False,latest=False):
    read=lambda name:(src/name).read_text()
    def single(s,x,y):
        if s.count(x)!=1:raise ValueError('3D study expected one occurrence of '+x[:55])
        return s.replace(x,y,1)
    def script(text):
        return '<script>\n'+text.replace('</script>',r'<\/script>')+'\n</script>'
    html=(out/'Park.html').read_text()
    runtime=(out/'runtime.js').read_text().split('/* LIVE_OPENING_CAST */',1)[0]
    dom=read('fit.html')
    if latest:
        nav='<nav><a href="Study-715/Stand-Revisions.html">Latest rig feedback</a><a href="Rig-Sandbox-712/Rig-Study.html">Earlier rig feedback</a></nav>'
        dom=single(dom,'<!--reviewLinks-->',nav)
    dom+='<div id="drawSwitch" role="group" aria-label="Demo artwork"><button id="showInk" aria-pressed="false">2D</button><button id="show3d" aria-pressed="true">3D</button><button id="compareShoes" aria-label="Compare characters and shoes">Study</button></div><section id="studyError" hidden></section>'
    # Redirect storage, device and native shop calls in this document only.
    def isolate(text):
        return text.replace('localStorage','window.studyStore').replace('sessionStorage','window.studyStore').replace('window.webkit','window.studyNative').replace('window.studyNativeAudioContext','window.webkitAudioContext').replace('globalThis.webkit','globalThis.studyNative')
    import re
    html=re.sub(r'<title>.*?</title>','<title>Laces · Drawing to 3D</title>' if review else '<title>Laces · Shoes on the wire · 3D</title>',isolate(html),count=1)
    runtime=isolate(runtime)
    init="""window.labOpening=true
    window.studyStore=(()=>{const items=new Map();return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,String(v)),clear:()=>items.clear(),removeItem:k=>items.delete(k)}})()
    """
    html=single(html,'<body>',('<body data-study>' if review else '<body>')+script(init+"if(location.hash==='#lab')document.body.classList.add('inLab')"))
    html=single(html,'</head>','<style>'+read('fit.css')+'\n'+read('study.css')+'</style></head>')
    html=single(html,'<script src="three.min.js"></script>',script((out/'three.min.js').read_text()))
    html=single(html,'function frame(t){\n  guardRideJump();',"""function frame(t){
  if(document.getElementById('fit')?.open){last=t;requestAnimationFrame(frame);return}
  guardRideJump();""")
    html=single(html,'if(!b.guide&&!inkInView(b.x,m.position.y,b.z))','if(b.guide)b.studyPose=pose;\n  if(!b.guide&&!inkInView(b.x,m.position.y,b.z))')
    html=single(html,'const curbAct=checking?curbPose():null;','const curbAct=checking?curbPose():null;body.userData.studyCurb=curbAct;')
    html=single(html,'sidewalkPair.push(actor);','if(castIndex===0)actor.userData.studyMountain=true;sidewalkPair.push(actor);')
    html=single(html,'function renderGameView(){','function renderGameView(){\n  window.studySync?.();')
    html=single(html,'/* INTERIOR: its own scene */renderer.setRenderTarget(null);','/* INTERIOR: its own scene */window.studyDraw?.();renderer.setRenderTarget(null);')
    bundle='\n'.join(read(name) for name in ['actor-core.js','feet.js','cast.js','launch.js','step-review.js','fit.js'])
    art=json.loads(read('references.json'))
    bundle=single(single(bundle,'/*viewsArt*/',json.dumps(art['art'])),'/*viewBounds*/',json.dumps(art['bounds']))
    code=dom+script(runtime)+''.join(script(read(name)) for name in ['models.js','render.js','shoes.js'])+script('(()=>{"use strict";\n'+bundle+'\n})();')
    html=single(html,'<script src="runtime.js"></script>',code)
    assert '<script src=' not in html and 'localStorage' not in html and 'window.webkit.messageHandlers' not in html
    return html
