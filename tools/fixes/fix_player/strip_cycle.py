# a full walk cycle as a strip: 16 frames, body moved by one sixteenth of a cycle each, side view and behind view
import sys,base64
from playwright.sync_api import sync_playwright
from PIL import Image
import io
path=sys.argv[1]; out=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':1000,'height':700})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+path); pg.wait_for_timeout(1500)
    pg.evaluate("begin()"); pg.wait_for_timeout(2000)
    res={}
    for view,ly in [('side',-1.5708),('behind',0)]:
        shots=pg.evaluate("""(ly)=>{state='paused';const out=[];P.yaw=-Math.PI/2;lookYaw=ly;lookPitch=0;
          const x0=P.x;
          for(let i=0;i<16;i++){
            shoePh=i/16;shoeWalk=1;P.x=x0+i/16*SHOE_CYCLE;
            updateCam();
            {const yw=P.yaw+lookYaw,rx=Math.cos(yw),rz=-Math.sin(yw),hx=-Math.sin(P.yaw),hz=-Math.cos(P.yaw),sd=hx*rx+hz*rz;if(Math.abs(sd)>0.35)shoeFace=sd>0?1:-1}
            const dist=Math.hypot(cam.position.x-P.x,cam.position.y-P.y,cam.position.z-P.z);
            const ppu=innerHeight/(2*dist*Math.tan(cam.fov*Math.PI/360));
            shoesFrame(0,1e-4,ppu);renderer.render(scene,cam);
            const v=new THREE.Vector3(P.x,P.y+0.1,P.z).project(cam);
            out.push([renderer.domElement.toDataURL('image/png'),(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight])}
          P.x=x0;return out}""",ly)
        res[view]=shots
    print('errors',errs or 'none')
    b.close()
for view,shots in res.items():
    ims=[(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'),x,y) for d,x,y in shots]
    W,H=ims[0][0].size;cw,ch=260,170
    strip=Image.new('RGB',(cw*8,ch*2),(255,255,255))
    for i,(im,x,y) in enumerate(ims):
        x,y=int(x),int(y); c=im.crop((x-cw//2,y-ch//2-10,x+cw//2,y+ch//2-10))
        strip.paste(c,((i%8)*cw,(i//8)*ch))
    strip.save(f'{out}_{view}.png')
