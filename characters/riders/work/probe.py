import sys,json
sys.path.insert(0,'/tmp/map/agent_riders')
from rdrive import *
with sync_playwright() as pw:
    b,pg,errs=session(pw,sys.argv[1])
    r=pg.evaluate("""()=>{const o={};for(const k of [...RIDE_CAST,...BOARD_CAST])o[k]=[rigSpriteHeight(k,0),rigSpriteHeight(k,1),rigSpriteHeight(k,2),CH_CAST[k].v.length];
      return {o,bikes:bikes.map(b=>[b.m.userData.ch,b.m.userData.design.name,b.v,b.dir]),boards:boarders.map(r=>[r.ch,r.g.userData.design.name,r.alongX,r.dir]),
        rs:bikes[0].m.userData.rider.scale.toArray(), ro:[bikes[0].m.userData.rider.renderOrder,bikes[0].m.userData.body.renderOrder], dw:bikes[0].m.userData.body.material.depthWrite, at:bikes[0].m.userData.body.material.alphaTest,tr:bikes[0].m.userData.body.material.transparent, rt:bikes[0].m.userData.rider.material.transparent}}""")
    print(json.dumps(r)); print(errs); b.close()
