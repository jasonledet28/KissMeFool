"""How the search for the smear was done. 1) the old parts atlas: every pixel that was filled in by the old cutter (cv2.inpaint) is
found by comparing each part with a plain resample of the sheet. 2) the base game: how many fronts showed such a part.
3) the new atlas: every opaque pixel is compared with the plain cut of the sheet (the only change is WebP compression)."""
import sys, json, os, numpy as np
sys.path.insert(0,'/tmp/map/brownstone'); sys.path.insert(0,'/tmp/map/agent_bird_behave')
from PIL import Image
W='/tmp/map/agent_art_buildings/work/'
# 1) old atlas against the sheet
sheet=Image.open('/mnt/user-data/uploads/5e398a64-image.png').convert('RGB')
T=json.load(open('/tmp/map/brownstone/tiles_bbox.json')); J=json.load(open(W+'bs_man.json')); A=np.asarray(Image.open(W+'bs_atlas.png').convert('RGBA')).astype(int)
S=55; rep={}
for k,p in J['parts'].items():
    t=T[p['tid']-1]; s=t['px_per_unit']; w,h=p['w'],p['h']
    src=np.asarray(sheet.transform((w,h),Image.AFFINE,(s/S,0,t['cx']+p['u0']*s,0,s/S,t['ground']-p['y1']*s),resample=Image.BICUBIC)).astype(int)
    a=A[p['ay']:p['ay']+h,p['ax']:p['ax']+w]; op=a[...,3]>0
    d=np.abs(a[...,:3]-src).max(2); bad=op&(d>24)
    rep[k]=(int(bad.sum()),int(op.sum()))
flag={k:v for k,v in rep.items() if v[0]>0.01*v[1]}
print('old atlas parts whose pixels are not the sheet\'s (filled in by the old cutter):')
for k,(b,o) in sorted(flag.items(),key=lambda x:-x[1][0]): print('  %-12s %6d of %6d opaque px (%.0f%%)'%(k,b,o,100*b/o))
print('  other parts: %d, all within tolerance of the sheet'%(len(rep)-len(flag)))
# 3) new atlas against the plain cut
png=np.asarray(Image.open(W+'fc_atlas.png').convert('RGBA')).astype(int); web=np.asarray(Image.open('/tmp/map/agent_art_buildings/assets/fc_atlas.webp').convert('RGBA')).astype(int)
op=png[...,3]>0
print('new atlas: alpha identical to the plain cut:',bool((png[...,3]==web[...,3]).all()),'| colour difference from WebP: mean %.2f, 99.9th pct %d, max %d (0..255)'%(np.abs(png[...,:3]-web[...,:3])[op].mean(),np.percentile(np.abs(png[...,:3]-web[...,:3])[op],99.9),np.abs(png[...,:3]-web[...,:3])[op].max()))
if len(sys.argv)>1:
    from bdrive import LAUNCH
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(**LAUNCH); pg=b.new_page(viewport={'width':400,'height':300})
        pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
        pg.goto('file://'+os.path.abspath(sys.argv[1]),timeout=120000); pg.wait_for_timeout(4000)
        r=pg.evaluate("""()=>{const R=lots.filter(L=>L.bs);const c=f=>R.filter(f).length;return {rows:R.length,
          fill_l_shown_no_plant:c(L=>!L.bs.pl), fill_s_shown_no_hatch:c(L=>!L.bs.sv), fill_r_shown_no_plant:c(L=>!L.bs.pr),
          any_fill_fully_shown:c(L=>!L.bs.pl||!L.bs.sv||!L.bs.pr), ivy_smudge_upper5_other_crown:c(L=>L.bs.upper.tid===5&&L.bs.crown.tid!==5),
          bay_cut_by_door_upper4:c(L=>L.bs.upper.tid===4), fire_escape_cut_upper9:c(L=>L.bs.upper.tid===9)}}""")
        print('base game, rowhouse fronts showing each fault:',json.dumps(r)); b.close()
