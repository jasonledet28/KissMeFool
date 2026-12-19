#!/usr/bin/env python3
"""Checks for the interactions: piece pickup and counter, bump, pigeon scatter, talk bubbles and dialogue,
prompts, the couple's win path, and reset.

Usage: test_interactions.py [/path/to/park_index.html]
"""
import sys
from playwright.sync_api import sync_playwright

PATH = sys.argv[1] if len(sys.argv) > 1 else '/tmp/map/build/interactions/park_index.html'
LAUNCH = dict(executable_path='/usr/bin/google-chrome',
              args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
results = []


def check(name, ok, detail=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if detail == '' else '   ' + str(detail)))


def fresh(browser, touch=False):
    ctx = browser.new_context(viewport={'width': 1000, 'height': 700}, has_touch=touch)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://cdnjs.cloudflare.com/**',
             lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + PATH)
    pg.wait_for_timeout(1500)
    pg.evaluate("begin()")
    pg.wait_for_timeout(300)
    return pg, errs


def place(pg, x, z, yaw=0.0):
    pg.evaluate("([x,z,yaw])=>{P.x=x;P.z=z;P.yaw=yaw;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.grounded=true;}", [x, z, yaw])
    pg.wait_for_timeout(250)


def view_dir(pg):
    """The camera's look direction as [x, y, z] (after a frame has run)."""
    return pg.evaluate("(()=>{const v=new THREE.Vector3();cam.getWorldDirection(v);return [v.x,v.y,v.z]})()")


def isolate(pg, key):
    """Test-only: keep one talker in the list, so that talker is the nearest one. restore() puts them back."""
    pg.evaluate("(k)=>{if(!window.__allT)window.__allT=talkers.slice();const keep=window.__allT.find(t=>t.key===k);talkers.length=0;talkers.push(keep)}", key)


def restore(pg):
    pg.evaluate("()=>{if(window.__allT){talkers.length=0;talkers.push(...window.__allT);window.__allT=null}}")


def ahead_of_walker(pg, i=0):
    """Put the scribble 2 units south of walker i, facing it (yaw pi faces +z)."""
    wx, wz = pg.evaluate(f"[people[{i}].m.position.x, people[{i}].m.position.z]")
    place(pg, wx, wz - 2.0, 3.14159)
    return pg.evaluate(f"people[{i}].ch")


with sync_playwright() as p:
    browser = p.chromium.launch(**LAUNCH)
    all_errs = []

    # ---- 1. piece pickup: pop, counter, flash, hidden after the pop ----
    pg, errs = fresh(browser)
    px, pz = pg.evaluate("[pieces[0].userData.x, pieces[0].userData.z]")
    place(pg, px, pz, 0)
    cnt = pg.evaluate("countEl.textContent")
    check('pickup: piece 0 collected and counter reads 1 of 4', pg.evaluate("pieces[0].userData.got") and cnt == 'Pieces 1 of 4', cnt)
    check('pickup: counter flash class set', pg.evaluate("countEl.classList.contains('flash')"))
    mid = pg.evaluate("pieces[0].scale.x")
    check('pickup: piece pops up (scale above 1 during the pop)', mid > 1.05, round(mid, 3))
    hidden = False
    for _ in range(40):              # the pop runs on frame time, which is slow in headless Chrome: poll
        pg.wait_for_timeout(150)
        if pg.evaluate("pieces[0].visible") is False:
            hidden = True
            break
    check('pickup: piece hidden after the pop', hidden)

    # ---- 2. reset clears the pickup state ----
    pg.evaluate("reset()")
    pg.wait_for_timeout(200)
    check('reset: pieces back, scale 1, counter reads 0 of 4',
          pg.evaluate("pieces.every(m=>!m.userData.got&&m.visible&&m.scale.x===1)") and pg.evaluate("countEl.textContent") == 'Pieces 0 of 4')

    # ---- 3. bump: walking into a hydrant stops short, sets the squash and the prompt ----
    hx, hz = pg.evaluate("hydrantSpots[0]")
    place(pg, hx - 1.2, hz, -1.5708)
    pg.keyboard.down('ArrowUp')
    samples = []
    for _ in range(80):              # poll until contact: the simulation runs on frame time, which is slow headless
        pg.wait_for_timeout(100)
        samples.append(pg.evaluate("[bumpMsgT>0, promptEl.textContent]"))
        if samples[-1][0]:
            pg.wait_for_timeout(100)
            samples.append(pg.evaluate("[bumpMsgT>0, promptEl.textContent]"))
            break
    pg.keyboard.up('ArrowUp')
    x = pg.evaluate("P.x")
    check('bump: scribble stops short of the hydrant', x < hx, (round(x, 3), round(hx, 3)))
    check('bump: bump timer set on contact', any(s[0] for s in samples))
    check('bump: prompt reads Blocked when walking into it', any(s[1] == 'Blocked. Walk around it.' for s in samples))
    all_errs += errs
    pg.context.close()

    # ---- 4. pigeon scatter: the radius check lives in scatterBirdsNear ----
    pg, errs = fresh(browser)
    pb = pg.evaluate("[pigeons[0].x, pigeons[0].z]")
    place(pg, pb[0], pb[1] + 1.5, 0)
    counts = pg.evaluate("""()=>{pigeons.forEach(b=>b.flee=0);scatterBirdsNear(P);
        return [pigeons.filter(b=>b.flee>0).length, pigeons.filter(b=>Math.hypot(b.x-P.x,b.z-P.z)<4).length]}""")
    check('scatter: only pigeons within 4 units take off', counts[0] == counts[1] and counts[0] > 0, counts)
    small = pg.evaluate("""()=>{pigeons.forEach(b=>b.flee=0);scatterBirdsNear(P,0.5);return pigeons.filter(b=>b.flee>0).length}""")
    check('scatter: radius argument is honoured', small == 0, small)
    all_errs += errs

    # ---- 5. talk: bubble, E opens, freeze, Escape closes, Space opens and closes ----
    w_key = ahead_of_walker(pg, 0)
    isolate(pg, w_key)
    pg.wait_for_timeout(150)
    near = pg.evaluate("talkNear && talkNear.key")
    bub = pg.evaluate("bubbleEl.style.display")
    check('talk: bubble shows for a walker within 3 units', near == w_key and bub == 'block' and pg.evaluate("document.getElementById('bubbleLabel').textContent") == '•••', (near, bub))
    lt = pg.evaluate("[parseFloat(bubbleEl.style.left), parseFloat(bubbleEl.style.top)]")
    check('talk: bubble sits inside the screen', 0 < lt[0] < 1000 and 0 < lt[1] < 700, lt)
    pg.keyboard.press('e')
    pg.wait_for_timeout(150)
    tk = pg.evaluate("talk")
    check('talk: E opens that character\'s dialogue',
          tk == w_key and pg.evaluate(f"TALK_LINES[{w_key}].includes(bubbleTextEl.textContent)") and pg.evaluate("bubbleEl.classList.contains('open')"), tk)
    check('talk: bubble stays up and grows to hold the line', pg.evaluate("bubbleEl.style.display") == 'block' and pg.evaluate("bubbleEl.classList.contains('open')"))
    before = pg.evaluate("[P.x,P.z]")
    pg.keyboard.down('ArrowUp')
    pg.wait_for_timeout(600)
    pg.keyboard.down('ArrowLeft')
    pg.wait_for_timeout(300)
    pg.keyboard.up('ArrowLeft')
    pg.keyboard.up('ArrowUp')
    after = pg.evaluate("[P.x,P.z]")
    check('talk: scribble does not move while the dialogue is open',
          abs(before[0] - after[0]) < 1e-9 and abs(before[1] - after[1]) < 1e-9, (before, after))
    check('talk: message card is hidden behind the dialogue', pg.evaluate("msgEl.style.display") == 'none' or pg.evaluate("state") != 'near')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(120)
    check('talk: Escape closes it', pg.evaluate("talk") is None and not pg.evaluate("bubbleEl.classList.contains('open')"))

    ahead_of_walker(pg, 0)
    pg.keyboard.press(' ')
    pg.wait_for_timeout(150)
    check('talk: Space opens the dialogue and does not jump',
          pg.evaluate("talk") is not None and pg.evaluate("P.grounded") is True and pg.evaluate("P.vy") == 0)
    pg.keyboard.press(' ')
    pg.wait_for_timeout(120)
    check('talk: Space closes it', pg.evaluate("talk") is None)

    ahead_of_walker(pg, 0)
    pg.keyboard.press('e')
    pg.wait_for_timeout(120)
    pg.click('#bubbleClose')
    pg.wait_for_timeout(150)
    check('talk: Close button closes it', pg.evaluate("talk") is None and not pg.evaluate("bubbleEl.classList.contains('open')"))

    # control returns: walking away works again
    ahead_of_walker(pg, 0)
    pg.keyboard.press('e')
    pg.wait_for_timeout(120)
    pg.evaluate("reset()")       # reset closes the dialogue and hides the bubble
    pg.wait_for_timeout(150)
    check('reset: closes the dialogue and hides the bubble',
          pg.evaluate("talk") is None and not pg.evaluate("bubbleEl.classList.contains('open')"))
    pg.evaluate("begin()")
    pg.wait_for_timeout(200)
    ahead_of_walker(pg, 0)
    pg.keyboard.press('e')
    pg.wait_for_timeout(120)
    pg.keyboard.press('e')
    pg.wait_for_timeout(120)
    check('talk: E toggles the dialogue closed again', pg.evaluate("talk") is None)
    # control returns: turn with the left key, then walk forward on open ground in the park beside the arch
    yaw0 = pg.evaluate("P.yaw")
    pg.keyboard.down('ArrowLeft')
    pg.wait_for_timeout(400)
    pg.keyboard.up('ArrowLeft')
    check('talk: turning works again after closing', abs(pg.evaluate("P.yaw") - yaw0) > 0.05, (yaw0, pg.evaluate("P.yaw")))
    ax, az = pg.evaluate("[ARCH.x, ARCH.z]")
    place(pg, ax, az + 8.0, 0)
    before = pg.evaluate("[P.x,P.z]")
    pg.keyboard.down('ArrowUp')
    pg.wait_for_timeout(400)
    pg.keyboard.up('ArrowUp')
    after = pg.evaluate("[P.x,P.z]")
    check('talk: walking works again after closing', abs(before[0] - after[0]) + abs(before[1] - after[1]) > 0.005, (before, after))

    # the bubble hides when the walker is off screen (to the left, beyond the view)
    # walker 2.5 units to the left and level with the scribble: inside talk range, but outside the view (about 44 degrees off the view axis)
    # the scribble is placed on the east side of the walker: that spot is open on the merged scene (the west side is inside a building there)
    pg.evaluate("people[0].v=0")          # hold this walker still, so the lateral offset is exact
    pg.wait_for_timeout(120)
    wx, wz = pg.evaluate("[people[0].m.position.x, people[0].m.position.z]")
    place(pg, wx + 2.5, wz, 0.0)
    pg.wait_for_timeout(150)
    tkn = pg.evaluate("talkNear && talkNear.key")
    check('bubble: hidden when the character is off screen (still in talk range)',
          tkn == 0 and pg.evaluate("bubbleEl.style.display") == 'none', tkn)
    restore(pg)
    all_errs += errs
    pg.context.close()

    # ---- 6. touch: tapping the bubble opens the dialogue (the couple is still, so the bubble stays put) ----
    pg, errs = fresh(browser, touch=True)
    cx, cz = pg.evaluate("[COUPLE.x, COUPLE.z]")
    place(pg, cx, cz + 2.0, 0)
    isolate(pg, 'couple')
    pg.wait_for_timeout(200)
    box = pg.locator('#bubble').bounding_box()
    if box:
        pg.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        pg.wait_for_timeout(150)
        check('touch: tapping the bubble opens the dialogue', pg.evaluate("talk") == 'couple', pg.evaluate("talk"))
        pg.touchscreen.tap(*pg.evaluate("(()=>{const r=document.getElementById('bubbleClose').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"))
        pg.wait_for_timeout(150)
        check('touch: tapping Close closes it', pg.evaluate("talk") is None)
    else:
        check('touch: bubble visible to tap', False, 'no bubble box')
    all_errs += errs
    pg.context.close()

    # ---- 7. the couple: Space still sits (win path); E talks without ending the visit ----
    pg, errs = fresh(browser)
    cx, cz = pg.evaluate("[COUPLE.x, COUPLE.z]")
    place(pg, cx, cz + 2.0, 0)
    pg.wait_for_timeout(150)
    check('couple: near state at 2 units', pg.evaluate("state") == 'near', pg.evaluate("state"))
    pg.keyboard.press(' ')
    pg.wait_for_timeout(200)
    check('couple: Space sits with them (state end, no dialogue)',
          pg.evaluate("state") == 'end' and pg.evaluate("talk") is None, pg.evaluate("state"))
    pg.evaluate("begin()")
    pg.wait_for_timeout(200)
    place(pg, cx, cz + 2.0, 0)
    pg.wait_for_timeout(150)
    pg.evaluate("openTalk(talkers.find(t=>t.key==='couple'))")
    pg.wait_for_timeout(120)
    check('couple: dialogue shows the couple\'s line, message card hidden',
          pg.evaluate("TALK_LINES.couple.includes(bubbleTextEl.textContent)") and pg.evaluate("msgEl.style.display") == 'none')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(150)
    check('couple: closing restores the message card and keeps the visit going',
          pg.evaluate("talk") is None and pg.evaluate("state") == 'near' and pg.evaluate("msgEl.style.display") == 'flex',
          pg.evaluate("msgEl.style.display"))
    all_errs += errs
    pg.context.close()

    # ---- 8. prompts: piece close by, arch ----
    pg, errs = fresh(browser)
    qx, qz = pg.evaluate("[pieces[3].userData.x, pieces[3].userData.z]")
    place(pg, qx + 3.0, qz, 0)
    check('prompt: a piece close by', pg.evaluate("promptEl.textContent") == 'A torn piece of the map is close.', pg.evaluate("promptEl.textContent"))
    ax, az = pg.evaluate("[ARCH.x, ARCH.z]")
    place(pg, ax, az + 8.0, 0)
    check('prompt: the arch', pg.evaluate("promptEl.textContent") == 'The arch at Grand Army Plaza.', pg.evaluate("promptEl.textContent"))
    check('counter: shown in play', pg.evaluate("countEl.style.display") == 'block')
    all_errs += errs

    # ---- 9. look around: heading with no limit, tilt clamped short of the poles, keys, mouse, touch, dialogue, reset ----
    pg, errs = fresh(browser)
    y0 = pg.evaluate("P.yaw")
    pg.evaluate("lookAround(-7,0)")
    check('look: heading has no limit (turns past a full circle)',
          abs(pg.evaluate("P.yaw") - (y0 + 7)) < 1e-9 and y0 + 7 > 2 * 3.14159, round(pg.evaluate("P.yaw"), 3))
    pg.evaluate("reset()")
    pg.wait_for_timeout(150)

    # tilt: as far down as it goes, then as far up; the directions stay finite and the camera stays above the ground
    pg.evaluate("lookAround(0,100)")
    pg.wait_for_timeout(200)
    down = view_dir(pg)
    pg.evaluate("lookAround(0,-200)")
    pg.wait_for_timeout(200)
    up = view_dir(pg)
    check('tilt: looks almost straight down at the limit', down[1] < -0.999, round(down[1], 5))
    check('tilt: looks almost straight up at the limit', up[1] > 0.999, round(up[1], 5))
    check('tilt: directions stay finite at both limits', all(v == v and abs(v) < 1e6 for v in down + up))
    check('tilt: camera stays above the ground at both limits',
          pg.evaluate("cam.position.y > surfaceY(cam.position.x, cam.position.z)"))
    pg.evaluate("reset()")
    pg.wait_for_timeout(150)
    rest = view_dir(pg)
    check('reset: start heading and tilt restored',
          pg.evaluate("[P.yaw, lookPitch, lookYaw, tiltKey]") == [0, 0, 0, 0] and abs(rest[1] - pg.evaluate("Math.sin(REST_PITCH)")) < 0.005,
          pg.evaluate("[P.yaw, lookPitch, lookYaw, tiltKey]"))

    # keyboard: Shift + up tilts the view up without walking; the arrows on their own still walk and turn
    pos0 = pg.evaluate("[P.x,P.z]")
    d0 = view_dir(pg)
    pg.keyboard.down('Shift'); pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(400)
    pg.keyboard.up('ArrowUp'); pg.keyboard.up('Shift')
    pg.wait_for_timeout(150)
    d1 = view_dir(pg)
    check('keys: Shift + up arrow tilts the view up', d1[1] > d0[1] + 0.05, (round(d0[1], 3), round(d1[1], 3)))
    check('keys: Shift + up arrow does not walk', pg.evaluate("[P.x,P.z]") == pos0, pos0)
    yk = pg.evaluate("P.yaw")
    pg.keyboard.down('ArrowLeft'); pg.wait_for_timeout(300); pg.keyboard.up('ArrowLeft')
    check('keys: left arrow still turns the scribble', abs(pg.evaluate("P.yaw") - yk) > 0.1, round(pg.evaluate("P.yaw") - yk, 3))

    # mouse drag: horizontal turns the view, vertical tilts it
    pg.evaluate("reset()"); pg.wait_for_timeout(120)
    pg.mouse.move(500, 250); pg.mouse.down(); pg.mouse.move(560, 250, steps=6); pg.mouse.up()
    pg.wait_for_timeout(100)
    check('drag: mouse drag turns the view (60 px at 0.008 rad a px)', abs(pg.evaluate("P.yaw") + 0.48) < 0.02, round(pg.evaluate("P.yaw"), 3))
    pg.mouse.move(500, 250); pg.mouse.down(); pg.mouse.move(500, 300, steps=6); pg.mouse.up()
    pg.wait_for_timeout(100)
    check('drag: mouse drag up or down tilts the view (50 px at 0.004 rad a px)', abs(pg.evaluate("lookPitch") + 0.2) < 0.02, round(pg.evaluate("lookPitch"), 3))
    pg.evaluate("reset()"); pg.wait_for_timeout(120)
    pos_d = pg.evaluate("[P.x,P.z]")

    # during a dialogue: the view still turns and tilts, and the scribble does not walk
    w_key = ahead_of_walker(pg, 0)
    isolate(pg, w_key)
    pg.wait_for_timeout(150)
    pg.keyboard.press('e'); pg.wait_for_timeout(150)
    check('dialogue: open before testing the look', pg.evaluate("talk") is not None)
    pos0 = pg.evaluate("[P.x,P.z]"); yaw0 = pg.evaluate("P.yaw")
    pg.mouse.move(500, 200); pg.mouse.down(); pg.mouse.move(560, 200, steps=6); pg.mouse.up()
    pg.wait_for_timeout(100)
    check('dialogue: mouse drag turns the view while the talk box is open',
          abs(pg.evaluate("P.yaw") - (yaw0 - 0.48)) < 0.02 and pg.evaluate("talk") is not None, round(pg.evaluate("P.yaw") - yaw0, 3))
    yk = pg.evaluate("P.yaw")
    pg.keyboard.down('ArrowLeft'); pg.wait_for_timeout(300); pg.keyboard.up('ArrowLeft')
    check('dialogue: left arrow turns during the dialogue', abs(pg.evaluate("P.yaw") - yk) > 0.1, round(pg.evaluate("P.yaw") - yk, 3))
    dA = view_dir(pg)
    pg.keyboard.down('Shift'); pg.keyboard.down('ArrowDown'); pg.wait_for_timeout(300)
    pg.keyboard.up('ArrowDown'); pg.keyboard.up('Shift')
    pg.wait_for_timeout(100)
    dB = view_dir(pg)
    check('dialogue: Shift + down arrow tilts during the dialogue', dB[1] < dA[1] - 0.03, (round(dA[1], 3), round(dB[1], 3)))
    pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(400); pg.keyboard.up('ArrowUp')
    check('dialogue: looking does not walk the scribble', pg.evaluate("[P.x,P.z]") == pos0, pos0)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(120)
    check('dialogue: Escape still closes it', pg.evaluate("talk") is None and (not pg.evaluate("bubbleEl.classList.contains('open')")))
    restore(pg)
    all_errs += errs
    pg.context.close()

    # touch: a swipe turns the view (the canvas has touch-action none, so the page does not scroll)
    pg, errs = fresh(browser, touch=True)
    cdp = pg.context.new_cdp_session(pg)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 500, 'y': 250}]})
    for i in range(1, 7):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': 500 + i * 10, 'y': 250}]})
        pg.wait_for_timeout(30)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    pg.wait_for_timeout(150)
    check('touch: swipe turns the view (60 px)', abs(pg.evaluate("P.yaw") + 0.48) < 0.05, round(pg.evaluate("P.yaw"), 3))
    all_errs += errs
    pg.context.close()
    browser.close()

print('page errors:', all_errs if all_errs else 'none')
ok = all(results) and not all_errs
print('ALL PASS' if ok else 'FAIL: %d of %d checks failed' % (results.count(False), len(results)))
sys.exit(0 if ok else 1)
