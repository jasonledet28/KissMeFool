import sys,json
sys.path.insert(0,'/tmp/map/agent_riders')
from rdrive import *
with sync_playwright() as pw:
    b,pg,errs=session(pw,sys.argv[1])
    pg.evaluate("""()=>{updateCam=function(){cam.position.set(P.x+1e4,300,P.z);cam.lookAt(P.x,0,P.z)};window.__w={};
      window.__go=n=>{for(let i=0;i<n;i++){__t+=1000/30;__raf(__t);
        for(const g of [...bikes.map(b=>b.m),...boarders.map(r=>r.g)]){const S=g.userData.rider.userData.ride,D=S.dbg;if(!D||!D.feet)continue;
          for(const f of [...D.feet,...D.hands]){const k=S.ch+(f.claim?' foot':' hand');if(!__w[k]||Math.abs(f.miss)>Math.abs(__w[k].miss))__w[k]={miss:+f.miss.toFixed(1),claim:f.claim,part:f.part,stop:D.stop,act:D.act,ground:D.ground,lean:+(S.pr.pose[S.J.roles.body].r).toFixed(1)}}}}}}""")
    for i in range(5): pg.evaluate("__go(60)")
    w=pg.evaluate("__w")
    for k in w: print(k,json.dumps(w[k]))
    print(json.dumps(pg.evaluate("bikes.map(b=>{const S=b.m.userData.rider.userData.ride;return [S.ch,+(S.seat.sink).toFixed(0),+S.seat.short.toFixed(1),+S.bb.r.toFixed(1),+S.legs[0].slideMax.toFixed(0),+S.legs[0].L.toFixed(0),+S.arms[0].LF.toFixed(0),+(S.seat.x-S.seat.x0).toFixed(0),+(S.seat.x1-S.seat.x0).toFixed(0)]})")))
    print(json.dumps(pg.evaluate("boarders.map(b=>{const S=b.g.userData.rider.userData.ride;return [S.ch,+S.deckH.toFixed(0),+S.legs[0].slideMax.toFixed(0),+S.legs[0].L.toFixed(0),+S.soleDrop.toFixed(0),+S.arms[0].LF.toFixed(0),S.feet.map(x=>+x.toFixed(0)),+S.hipHalf.toFixed(0)]})")))
    b.close()
