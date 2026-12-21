from playwright.sync_api import sync_playwright
import math,sys
OUT='/tmp/map/fix_m_phys/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':1000,'height':700}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text[:200]) if m.type in ('warning','error') and 'mission' in m.text else None)
    pg.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path='/tmp/map/three.min.js',content_type='application/javascript'))
    pg.goto('file:///tmp/map/final56/park_index.html'); pg.wait_for_timeout(3000)
    pg.evaluate("begin()"); pg.wait_for_timeout(500)
    print('registered',pg.evaluate("['phys.track','phys.marathon','phys.rope','phys.skatepark','sports.soccer','subway.explore'].map(id=>id+':'+(MISSIONS.byId[id].planned?'planned':'ok'))"))
    hud=lambda: pg.evaluate("document.getElementById('mHud').innerText.replace(/\\n/g,' | ')")
    # TRACK: logic run, then a picture
    pg.evaluate("missionStart('phys.track')"); pg.wait_for_timeout(1200); print('track start:',hud()); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_track.png')
    r=pg.evaluate("""(()=>{const m=MISSIONS.byId['phys.track'],T=M_PHYS.TR;for(let i=0;i<=4*80+5;i++){const a=i/80*Math.PI*2;P.x=T.cx+T.ax*Math.cos(a);P.z=T.cz+T.az*Math.sin(a);m.frame(0.05,MH);if(m.state!=='active')return [i,m.state,MH.load('track.best',null)]}return ['notdone',m.state]})()""")
    print('track run:',r)
    # MARATHON
    pg.evaluate("missionStart('phys.marathon')"); pg.wait_for_timeout(300)
    r=pg.evaluate("""(()=>{const m=MISSIONS.byId['phys.marathon'];const k=MH.load('mar.session',0);const pts=M_PHYS.MAR[k].pts;for(const p of pts){for(let s=0;s<3;s++){P.x=p[0];P.z=p[1];m.frame(0.05,MH)}}return [k,MH.load('mar.session',0),Math.round(MH.load('mar.dist',0)),m.state]})()""")
    print('marathon session:',r)
    # ROPE goals
    pg.evaluate("missionStart('phys.rope')"); pg.wait_for_timeout(800); print('rope start:',hud()); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_rope.png')
    r=pg.evaluate("""(()=>{const m=MISSIONS.byId['phys.rope'];ROPE.mode='play';ROPE.count=10;m.frame(0.05,MH);const a=inv.medal10;ROPE.count=25;m.frame(0.05,MH);ROPE.count=50;m.frame(0.05,MH);ROPE.mode='idle';ROPE.count=0;return [a,inv.medal25,inv.medal50,m.state]})()""")
    print('rope medals:',r)
    # SKATEPARK: real run at the kicker
    pg.evaluate("missionStart('phys.skatepark')"); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_skate.png')
    r=pg.evaluate("(()=>{const R=M_PHYS.RAMPS[1];return [surfaceY(R.ox+0.8,R.oz)-surfaceY(R.ox-0.5,R.oz), surfaceY(M_PHYS.RAMPS[0].ox,M_PHYS.RAMPS[0].oz+1.1)-surfaceY(M_PHYS.RAMPS[0].ox,M_PHYS.RAMPS[0].oz-0.5)]})()")
    print('ramp heights (kicker mid, qp near top):',r)
    pg.evaluate("const R=M_PHYS.RAMPS[1];P.x=R.ox-0.6;P.z=R.oz;P.y=surfaceY(P.x,P.z)+BALL_R;P.grounded=true;P.vy=0;P.yaw=-Math.PI/2;lookYaw=0;inp.F=true")
    airs=False
    for i in range(60):
        pg.wait_for_timeout(250)
        st=pg.evaluate("[P.grounded,P.y.toFixed(2),P.x.toFixed(2)]")
        if not st[0] and not airs: airs=True; pg.screenshot(path='/tmp/map/fix_m_phys/main_t_skate_air.png')
    pg.evaluate("inp.F=false"); pg.wait_for_timeout(800)
    print('skate after kicker run:',airs,hud())
    # QP run: from the middle toward the back
    pg.evaluate("const Q=M_PHYS.RAMPS[0];P.x=Q.ox+3;P.z=Q.oz-0.4;P.y=surfaceY(P.x,P.z)+BALL_R;P.grounded=true;P.vy=0;P.yaw=Math.PI;lookYaw=0;inp.F=true")
    for i in range(60):
        pg.wait_for_timeout(250)
        if i==20: pg.screenshot(path='/tmp/map/fix_m_phys/main_t_skate_qp.png')
    pg.evaluate("inp.F=false"); pg.wait_for_timeout(800); print('skate after qp run:',hud(),pg.evaluate("M_PHYS.skS.count"))
    # SOCCER
    pg.evaluate("missionStart('sports.soccer')"); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_soccer.png'); print('soccer:',hud())
    print('ball/kids before',pg.evaluate("(()=>{const S=M_PHYS.soc;return [S.bx.toFixed(2),S.kids[0].x.toFixed(2),S.kids[1].x.toFixed(2)]})()"))
    pg.evaluate("const S=M_PHYS.soc;S.pause=0;P.x=S.bx-0.6;P.z=S.bz;P.yaw=-Math.PI/2;inp.F=true"); pg.wait_for_timeout(6000);
    print('ball/kids after',pg.evaluate("(()=>{const S=M_PHYS.soc;return [S.bx.toFixed(2),S.bz.toFixed(2),S.kids[0].x.toFixed(2),S.kids[1].x.toFixed(2),S.you,S.them]})()"))
    pg.evaluate("const S=M_PHYS.soc;S.pause=0;S.bx=M_PHYS.FX1-0.3;S.bz=M_PHYS.FZC;S.vx=3;S.vz=0;S.kids[1].x=M_PHYS.FX1-0.8;S.kids[1].z=M_PHYS.FZC+1.4"); pg.wait_for_timeout(2500);
    print('goal test',pg.evaluate("[M_PHYS.soc.you,M_PHYS.soc.them]")); pg.evaluate("inp.F=false"); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_soccer2.png'); print('soccer after a run:',hud())
    pg.evaluate("missionStop()")
    print('errors so far:',errs[:5])
    pg.goto('file:///tmp/map/final56/park_index.html'); pg.wait_for_timeout(3000); pg.evaluate("begin()"); pg.wait_for_timeout(500)
    # SUBWAY
    pg.evaluate("missionStart('subway.explore')"); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_subway_ent.png'); print('subway start:',hud())
    pg.evaluate("inp.F=true")
    for i in range(40):
        pg.wait_for_timeout(500)
        st=pg.evaluate("[INTERIOR.on,INTERIOR.busy,P.z.toFixed(2),P.yaw.toFixed(2),state]")
        if st[0] and not st[1]: break
    print('enter state',st); pg.evaluate("inp.F=false")
    print('inside:',pg.evaluate("INTERIOR.roomKey"))
    pg.evaluate("INTERIOR.room.trainT=5"); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_subway_in.png')
    pg.evaluate("lookYaw=0;P.yaw=Math.PI*0.75"); pg.wait_for_timeout(1000); pg.screenshot(path='/tmp/map/fix_m_phys/main_t_subway_in2.png')
    # pick up the three things
    for lx,lz in [(-2.2,-0.6),(4.6,1.8),(1.0,2.6)]:
        pg.evaluate(f"P.x=INTERIOR.O.x+{lx};P.z=INTERIOR.O.z+{lz}"); pg.wait_for_timeout(600)
    print('found:',hud(), pg.evaluate("[inv.metrocard,inv.mitten,inv.token]"))
    pg.evaluate("P.x=INTERIOR.O.x-5;P.z=INTERIOR.O.z+2.6;P.yaw=Math.PI;inp.F=true"); pg.wait_for_function("!INTERIOR.on&&!INTERIOR.busy",timeout=20000); pg.evaluate("inp.F=false"); pg.wait_for_timeout(1000)
    print('back up:',pg.evaluate("[MISSIONS.byId['subway.explore'].state, P.x.toFixed(1), P.z.toFixed(1)]"))
    pg.screenshot(path='/tmp/map/fix_m_phys/main_t_subway_out.png')
    print('errors:',errs[:5])
    b.close()
