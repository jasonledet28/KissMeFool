# Bakes new spots for his chalk drawings (CK_Q, fixed positions from the old, longer blocks). Each x is carried the way its block moved:
# rigidly with the nearest avenue within a lot's depth of it, stretched evenly across the middle of the block. Then each drawing is
# checked on open paving (walkable at its centre and corners) and nudged along x if it isn't. usage: bake.py PAGE OUT.json
from playwright.sync_api import sync_playwright
import sys, json
JS=r'''(()=>{
 const src=document.documentElement.innerHTML; const m=src.match(/const CK_Q=(\[\[.*?\]\]);/); const Q=JSON.parse(m[1]);
 const OLD=[-178.2,-54.1,70], NEW=AVE, M=RD_HALF_A+SWALK_W+FACE+ROW_D;
 const remap=x=>{if(x<=OLD[0]+M)return x+NEW[0]-OLD[0];if(x>=OLD[2]-M)return x+NEW[2]-OLD[2];
   for(let k=0;k<2;k++){const A=OLD[k],B=OLD[k+1],A2=NEW[k],B2=NEW[k+1];if(x>=A-M&&x<=A+M)return x+A2-A;if(x>=B-M&&x<=B+M)return x+B2-B;
     if(x>A+M&&x<B-M){const t=(x-(A+M))/((B-M)-(A+M));return (A2+M)+t*((B2-M)-(A2+M))}}return x};
 const free=(x,z,w,h)=>{for(const [u,v] of [[0,0],[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){const px=x+u*w,pz=z+v*h;if(isRoad(px,pz)||blocked(px,pz,0.05))return false}return true};
 let moved=0,nudged=0,stuck=0;const out=Q.map(q=>{const n=q.slice(),x2=remap(q[1]),w=Math.max(q[4],q[5]),h=w;n[1]=+x2.toFixed(3);moved++;
   if(!free(n[1],q[2],w,h)){let ok=false;for(const d of [0.5,-0.5,1,-1,1.5,-1.5,2,-2,3,-3,4,-4]){if(free(x2+d,q[2],w,h)){n[1]=+(x2+d).toFixed(3);ok=true;nudged++;break}}if(!ok)stuck++}
   return n});
 return {Q:out,report:{n:Q.length,moved,nudged,stuck}};
})()'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':600})
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+sys.argv[1]); pg.wait_for_timeout(1500)
    r=pg.evaluate(JS); json.dump(r,open(sys.argv[2],'w')); print(json.dumps(r['report']))
    b.close()
