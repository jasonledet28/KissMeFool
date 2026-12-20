#!/usr/bin/env python3
"""Checks on the bird personalities in the built page.   usage: check_behave.py PAGE
Each built bird is put on a clear stretch of sidewalk and the scribble is walked at it (1.5 units a second, by setting its position: test only).
Every frame the bird's state, its distance from the scribble and its pose are recorded (bdrive.py), and the checks read that record."""
import sys
from bdrive import *
page = sys.argv[1]
res = []


def chk(name, ok, info=''):
    res.append(bool(ok)); print('PASS' if ok else 'FAIL', name, info, flush=True)


def seq(tr):
    out = []
    for t in tr:
        k = t['st'] + (':' + t['gag'] if t['gag'] else '')
        if not out or out[-1] != k: out.append(k)
    return out


def in_order(sq, want):
    i = 0
    for k in sq:
        if i < len(want) and k.split(':')[0] == want[i]: i += 1
    return i == len(want)


def peaks(tr): return sum(1 for a, c, e in zip(tr, tr[1:], tr[2:]) if a['hop'] < c['hop'] >= e['hop'] and c['hop'] > 0.1)


def of(tr, *st): return [t for t in tr if t['st'] in st]
def emo(r, k): return [e[2] for e in r['emo'] if e[1] == k]
def moved(a, b): return ((a['x'] - b['x']) ** 2 + (a['z'] - b['z']) ** 2) ** 0.5


with sync_playwright() as pw:
    b, pg, errs = session(pw, page)
    ev = pg.evaluate
    tune = ev("BH_TUNE"); nan = 0; maxA = 0

    def take():
        global nan, maxA
        r = ev("__take()"); nan = r['nan']; maxA = max(maxA, r['maxActive']); return r

    built = ev("pigeons.filter(b=>b.bh).map(b=>b.k+':'+b.bh.id).sort()")
    chk('behaviours on the eight star birds only', built == sorted(['4:spike', '19:ace', '13:tuft', '12:flora', '6:specs', '14:confetti', '11:hoot', '3:stripes']), str(built))
    homes = ev("pigeons.filter(b=>b.bh&&b.bh.home).map(b=>[b.k,walkable(b.bh.home.x,b.bh.home.z),Math.hypot(b.x-b.bh.home.x,b.z-b.bh.home.z)])")
    chk('homes: Tuft 13, Flora 12, Hoot 11, each on walkable ground, bird within its leash', sorted(h[0] for h in homes) == [11, 12, 13] and all(h[1] and h[2] <= tune['leash'] for h in homes), str(homes))

    # ---- Spike (4) ----
    T = tune['spike']
    ev("__place(4,8);__scribble(-1);__goto(11)"); secs(pg, 9.5); r = take(); tr = r['tr']; sq = seq(tr)
    chk('Spike: warns, then rages, when the scribble comes close', in_order(sq, ['idle', 'warn', 'rage']), str(sq))
    rage = of(tr, 'rage')
    chk('Spike: jumps up and down (hop %.1f) with both wings flapping' % T['hopH'], rage and max(t['hop'] for t in rage) > T['hopH'] * 0.95 and max(t['w0'] for t in rage) > 0.9 and max(t['w1'] for t in rage) > 0.9
        and peaks(rage) >= 8, 'hops %d' % peaks(rage))
    chk('Spike: faces the scribble while it rages', all(abs(((t['dir'] - __import__('math').atan2(t['px'] - t['x'], t['pz'] - t['z']) + 3.14159) % 6.28318) - 3.14159) < 0.2 for t in rage))
    chk('Spike: one short charge that stops short', 'charge' in sq and min(t['d'] for t in of(tr, 'charge')) >= T['stop'] - 0.02, 'closest in the charge %.2f' % min([t['d'] for t in of(tr, 'charge')] or [0]))
    act = [t for t in tr if t['on']]
    chk('Spike: never closer than its stop distance %.1f, though the scribble walks straight through its spot' % T['stop'], min(t['d'] for t in act) >= T['stop'] - 0.02 and max(t['px'] for t in tr) > 9,
        'closest %.3f; it gave %.1f units of ground' % (min(t['d'] for t in act), moved(tr[-1], tr[0])))
    chk('Spike: never flies away', all(t['flee'] <= 0 and t['h'] == 0 for t in tr))
    chk('Spike: surprise burst on the first hop', emo(r, 4)[:1] == ['burst'], str(emo(r, 4)))
    ev("__stop()"); secs(pg, 6.5); r2 = take(); sq2 = seq(tr[-1:] + r2['tr'])
    chk('Spike: runs out of puff after %d s (sweat drops), then starts again' % T['puff'], 'tired' in seq(tr + r2['tr']) and 'drops' in emo(r, 4) + emo(r2, 4) and in_order(seq(tr + r2['tr']), ['tired', 'rage']), str(sq2))
    ev("__goto(-3)"); secs(pg, 9); r3 = take(); sq3 = seq(r3['tr'])
    chk('Spike: when the scribble leaves, one last hop and pecks, then back to idle with a cooldown', in_order(sq3, ['win', 'idle']) and max(t['head'] for t in of(r3['tr'], 'win')) > 0.7 and r3['tr'][-1]['act'] != 'bh'
        and T['cool'] - 9 < r3['tr'][-1]['cool'] <= T['cool'], str(sq3))

    # ---- Ace (19) ----
    T = tune['ace']
    ev("__place(19,5);__scribble(-1);__goto(13)"); secs(pg, 9.4); ev("__goto(0)"); secs(pg, 8.7); ev("__goto(13)"); secs(pg, 8.7); ev("__goto(0)"); secs(pg, 8.7); ev("__stop()"); secs(pg, 6)
    r = take(); tr = r['tr']; sq = seq(tr)
    chk('Ace: goggles, flies away, banks, comes back, follows, lands, salutes, flies home', in_order(sq, ['idle', 'goggles', 'away', 'bank', 'back', 'follow', 'land', 'landed', 'salute', 'home', 'idle']), str(sq))
    chk('Ace: "!" on take-off', emo(r, 19) == ['exclaim'], str(emo(r, 19)))
    aw = of(tr, 'away', 'bank')
    chk('Ace: flies well away and high first', aw and max(t['d'] for t in aw) > 7 and max(t['h'] for t in aw) > 3.5, 'farthest %.1f, highest %.1f' % (max(t['d'] for t in aw), max(t['h'] for t in aw)))
    fo = of(tr, 'follow')
    chk('Ace: follows for about %d s' % T['followT'], abs(len(fo) / 30 - T['followT']) < 0.6, '%.1f s' % (len(fo) / 30))
    late = fo[30:]
    chk('Ace: stays at the scribble\'s shoulder while it walks (within 1.6 units, %.1f up)' % T['up'], sum(1 for t in late if t['d'] < 1.6) > 0.9 * len(late) and all(abs(t['h'] - T['up']) < 0.15 for t in late),
        'within 1.6 for %d%% of the time, farthest %.2f' % (100 * sum(1 for t in late if t['d'] < 1.6) / len(late), max(t['d'] for t in late)))
    chk('Ace: wing beats while it follows; wing lifts in the salute', max(t['w0'] for t in fo) > 0.6 and max(t['w0'] for t in of(tr, 'salute')) > 0.6)
    ld = of(tr, 'landed')
    chk('Ace: lands about a unit from the scribble, on the ground', ld and all(t['h'] == 0 for t in ld) and 0.7 < ld[0]['d'] < 2.4, 'at %.2f' % ld[0]['d'])
    hm = of(tr, 'home')[-1]
    chk('Ace: ends where it took off, on the ground, cooldown running', moved(hm, tr[0]) < 0.1 and tr[-1]['h'] == 0 and tr[-1]['st'] == 'idle' and tr[-1]['cool'] > T['cool'] - 20, 'off by %.2f' % moved(hm, tr[0]))
    # the scribble stops while Ace follows: it circles, then lands and waits longer
    ev("__place(19,5);__scribble(-1);__goto(9)"); secs(pg, 22); r = take(); tr = r['tr']; sq = seq(tr); fo = of(tr, 'follow'); ld = of(tr, 'landed')
    circ = [t for t in fo if t['still'] > 1]
    chk('Ace: circles over the scribble when it stops, lands after %d s, waits %d s' % (T['stillLand'], T['landT']), in_order(sq, ['follow', 'land', 'landed', 'salute', 'home']) and circ and all(t['d'] < 1.2 for t in circ)
        and abs(len(ld) / 30 - T['landT']) < 0.3, 'circling at %.2f to %.2f, landed %.1f s' % (min(t['d'] for t in circ), max(t['d'] for t in circ), len(ld) / 30))

    # ---- Tuft (13) ----
    T = tune['tuft']
    ev("__place(13,7);__scribble(0);__goto(3)"); secs(pg, 24); r = take(); tr = r['tr']; sq = seq(tr)
    gags = [k.split(':')[1] for k in sq if k.startswith('gag:')]
    chk('Tuft: runs up, shows off, three gags with a look at you after each, bow, hop, home', in_order(sq, ['idle', 'run', 'show', 'gag', 'watch', 'gag', 'watch', 'gag', 'watch', 'bow', 'hop', 'home', 'idle']), str(sq))
    chk('Tuft: three different gags', len(gags) == 3 and len(set(gags)) == 3, str(gags))
    chk('Tuft: stands about %d units in front of the scribble for the act' % T['stand'], all(abs(t['d'] - T['stand']) < 0.75 for t in of(tr, 'show', 'gag', 'watch', 'bow')), 'from %.2f to %.2f' % (min(t['d'] for t in of(tr, 'gag')), max(t['d'] for t in of(tr, 'gag'))))
    bow = of(tr, 'bow')
    chk('Tuft: proud bow (body tips, head down, hair flops, wings out) with a star', min(t['rot'] for t in bow) < -0.25 and max(t['head'] for t in bow) > 0.9 and max(t['hairR'] for t in bow) > 8 and max(t['w0'] for t in bow) > 0.9 and emo(r, 13)[-1:] == ['star'], str(emo(r, 13)))
    chk('Tuft: the scribble does not react (it is not moved; no emote but Tuft\'s)', all(abs(t['px'] - 3) < 1e-6 and abs(t['pz']) < 1e-6 for t in tr[150:]) and all(e[1] == 13 for e in r['emo']))
    chk('Tuft: hair and head back at rest afterwards; cooldown %d s' % T['coolBow'], tr[-1]['hairR'] == 0 and tr[-1]['hairY'] == 0 and T['coolBow'] - 12 < tr[-1]['cool'] <= T['coolBow'] and tr[-1]['act'] != 'bh', 'cooldown left %.1f' % tr[-1]['cool'])
    # every gag, one after another (the test names them; in play they are drawn at random)
    seen = {}
    for q in (['hairshake', 'tada', 'sillywalk'], ['pratfall', 'peekaboo', 'tada']):
        ev("__place(13,7);__scribble(3);pigeons[13].bh.queue=%s" % q); secs(pg, 14); rr = take()
        for t in rr['tr']:
            if t['gag']: seen.setdefault(t['gag'], []).append(t)
        if q[0] == 'hairshake': first = [k.split(':')[1] for k in seq(rr['tr']) if k.startswith('gag:')]
    g = seen
    chk('Tuft: the first three gags can be hair shake, ta-da, silly walk', first == ['hairshake', 'tada', 'sillywalk'], str(first))
    chk('Tuft gag, hair shake: the hair alone shakes both ways, then a head bob', 'hairshake' in g and max(t['hairR'] for t in g['hairshake']) > 8 and min(t['hairR'] for t in g['hairshake']) < -8 and max(t['head'] for t in g['hairshake']) > 0.7)
    chk('Tuft gag, ta-da: ducks, spins, pops up with both wings out and a star', 'tada' in g and min(t['spin'] for t in g['tada']) < -0.9 and max(t['hop'] for t in g['tada']) > 0.2 and max(t['w0'] for t in g['tada']) > 0.9 and max(t['w1'] for t in g['tada']) > 0.9)
    chk('Tuft gag, silly walk: steps across and back, rocking, legs lifting in turn', 'sillywalk' in g and max(moved(t, g['sillywalk'][0]) for t in g['sillywalk']) > 0.6 and moved(g['sillywalk'][-1], g['sillywalk'][0]) < 0.1
        and max(t['legL'] for t in g['sillywalk']) > 0.9 and max(t['legR'] for t in g['sillywalk']) > 0.9 and max(abs(t['rot']) for t in g['sillywalk']) > 0.15)
    chk('Tuft gag, pratfall: tips right over, kicks, pops upright', 'pratfall' in g and min(t['rot'] for t in g['pratfall']) < -1.5 and g['pratfall'][-1]['rot'] == 0 and max(t['legL'] for t in g['pratfall']) > 0.9)
    chk('Tuft gag, peekaboo: the hair slides down over the eyes twice', 'peekaboo' in g and max(t['hairY'] for t in g['peekaboo']) > T['peekPx'] * 0.95
        and sum(1 for a, c in zip(g['peekaboo'], g['peekaboo'][1:]) if a['hairY'] < T['peekPx'] / 2 <= c['hairY']) == 2)
    # the scribble walks off in the middle of a gag
    ev("__place(13,7);__scribble(3)"); secs(pg, 2.2); ev("__goto(-4)"); secs(pg, 9); r = take(); tr = r['tr']; sq = seq(tr); dr = of(tr, 'droop')
    chk('Tuft: droops when the scribble leaves mid-act (hair sinks %d px, head down, a sweat drop), then shuffles home' % T['droopPx'], in_order(sq, ['gag', 'droop', 'home', 'idle']) and dr and max(t['hairY'] for t in dr) > T['droopPx'] * 0.95
        and max(t['head'] for t in dr) > 0.7 and 'drops' in emo(r, 13) and abs(len(dr) / 30 - T['droopT']) < 0.2 and tr[-1]['cool'] <= T['coolDroop'], str(sq))

    # ---- Flora (12) ----
    T = tune['flora']
    ev("__place(12,9);__scribble(0);__goto(6)"); secs(pg, 4.2); r1 = take()
    ev("__goto(1)"); secs(pg, 4); r2 = take(); ev("__stop()"); secs(pg, 8); r3 = take(); secs(pg, 19); r4 = take()
    tr = r1['tr'] + r2['tr'] + r3['tr'] + r4['tr']; sq = seq(tr); keep = of(tr, 'keep')
    chk('Flora: keeps %d units away: steps back when the scribble comes, follows when it goes' % T['dist'], in_order(sq, ['idle', 'keep']) and all(abs(t['d'] - T['dist']) < 0.4 for t in of(r1['tr'], 'keep')[20:] + of(r2['tr'], 'keep'))
        and r1['tr'][-1]['x'] > 10 and r2['tr'][-1]['x'] < r1['tr'][-1]['x'] - 3, 'distance %.2f to %.2f' % (min(t['d'] for t in keep[20:]), max(t['d'] for t in keep[20:])))
    chk('Flora: stands on one leg when the scribble stops, and after %d s comes one unit closer' % T['stillT'], max(t['legL'] for t in r3['tr'][30:120]) > 0.95 and abs(r3['tr'][-1]['d'] - T['distStill']) < 0.3, 'distance at the end %.2f' % r3['tr'][-1]['d'])
    chk('Flora: never closer than %.1f, never flies, no emote; goes home after %d s' % (T['distStill'] - 0.3, T['maxT']), min(t['d'] for t in keep) > T['distStill'] - 0.3 and all(t['h'] == 0 for t in tr) and not emo(r1, 12) + emo(r3, 12)
        and in_order(sq, ['keep', 'home', 'idle']), str(sq))

    # ---- Specs (6) ----
    T = tune['specs']
    ev("__place(6,6);__scribble(1)"); secs(pg, 14); r = take(); tr = r['tr']; sq = seq(tr); ti = of(tr, 'tilt')
    chk('Specs: "?", walks up, tilts its head one way then the other, "!", hop and two pecks', in_order(sq, ['notice', 'approach', 'tilt', 'gotit', 'idle']) and emo(r, 6) == ['question', 'exclaim']
        and max(t['head'] for t in ti) > 0.9 and min(t['head'] for t in ti) < -0.9 and max(t['hop'] for t in of(tr, 'gotit')) > 0.15, str(sq) + str(emo(r, 6)))
    chk('Specs: stops about %.0f unit away, never closer than %.1f' % (T['stand'], T['min']), abs(ti[0]['d'] - T['stand']) < 0.1 and min(t['d'] for t in tr if t['on']) >= T['min'] - 0.02, 'closest %.2f' % min(t['d'] for t in tr if t['on']))
    ev("__place(6,6);__scribble(1)"); secs(pg, 6.3); ev("__goto(-3)"); secs(pg, 7.5); r = take(); sq = seq(r['tr'])
    chk('Specs: follows for %d s if the scribble walks on, then watches it go' % T['followT'], in_order(sq, ['tilt', 'follow', 'watch', 'idle']) and abs(len(of(r['tr'], 'follow')) / 30 - T['followT']) < 0.2, str(sq))

    # ---- Confetti (14) ----
    T = tune['confetti']
    ev("__place(14,8);__scribble(2)"); secs(pg, 7.2); ev("__goto(9)"); secs(pg, 6); r = take(); tr = r['tr']; sq = seq(tr); hp = of(tr, 'hops'); ci = of(tr, 'circle')
    import math
    sweep = sum(abs(((math.atan2(c['x'] - c['px'], c['z'] - c['pz']) - math.atan2(a['x'] - a['px'], a['z'] - a['pz']) + math.pi) % (2 * math.pi)) - math.pi) for a, c in zip(ci, ci[1:]))
    chk('Confetti: "!", runs up, three hops with a heart, once round the scribble, walks beside it, a last hop', in_order(sq, ['hello', 'run', 'hops', 'circle', 'beside', 'watch', 'idle']) and emo(r, 14) == ['exclaim', 'heart']
        and peaks(hp) == T['hops'] and min(t['spin'] for t in hp) == -1, str(sq) + str(emo(r, 14)))
    chk('Confetti: stops %.1f units short; the circle goes right round (%.1f units wide)' % (T['stand'], 2 * T['circleR']), abs(hp[0]['d'] - T['stand']) < 0.1 and 5.6 < sweep < 7.0 and all(0.3 < t['d'] < 0.9 for t in ci), 'swept %.2f rad' % sweep)
    chk('Confetti: keeps beside the walking scribble', all(t['d'] < 1.3 for t in of(tr, 'beside')[30:]), 'farthest %.2f' % max(t['d'] for t in of(tr, 'beside')[30:]))

    # ---- Hoot (11) ----
    T = tune['hoot']
    ev("__place(11,8);__scribble(-8)"); secs(pg, 6); r0 = take()
    ev("__scribble(-2)"); secs(pg, 9); r1 = take(); ev("__goto(4.5)"); secs(pg, 9); r2 = take(); ev("__goto(6.6)"); secs(pg, 8); r3 = take()
    ev("__goto(8,1.2)"); secs(pg, 2); ev("__goto(9.6,0)"); secs(pg, 2); r4 = take(); ev("__goto(1,0,3)"); secs(pg, 4); r5 = take()
    allt = r0['tr'] + r1['tr'] + r2['tr'] + r3['tr'] + r4['tr'] + r5['tr']
    chk('Hoot: asleep, zzz about every %d s when the scribble is within %d units, none when it is farther' % (T['zEvery'], T['zNear']), not emo(r0, 11) and emo(r1, 11) and set(emo(r1, 11)) == {'zzz'} and 2 <= len(emo(r1, 11)) <= 3, str(emo(r0, 11)) + str(emo(r1, 11)))
    near = [t for t in r2['tr'] if T['both'] < t['d'] < T['ear']]
    chk('Hoot: one ear twitches when the scribble is within %d units; nothing else moves' % T['ear'], near and max(abs(t['earL']) for t in near) > T['earDeg'] * 0.6 and all(t['earR'] == 0 and t['w0'] == 0 for t in near)
        and all(t['earL'] == 0 for t in r1['tr']), 'ear %.1f degrees' % max([abs(t['earL']) for t in near] or [0]))
    close = [t for t in r3['tr'] if t['d'] < T['both']]
    chk('Hoot: both ears up within %d units; a slow wing wave when the scribble stands still' % T['both'], close and max(abs(t['earL']) for t in close) > T['upDeg'] * 0.95 and max(t['earR'] for t in close) > T['upDeg'] * 0.95
        and abs(max(t['w0'] for t in close) - T['waveK']) < 0.03, 'wing %.2f' % max([t['w0'] for t in close] or [0]))
    a = [t for t in r4['tr'] if t['d'] < T['both']]
    chk('Hoot: turns slowly to keep the scribble in view as it walks round', a and abs(a[-1]['dir'] - a[0]['dir']) > 1.5 and max(abs(c['dir'] - d0['dir']) for d0, c in zip(a, a[1:])) <= T['turnRad'] / 30 + 1e-6,
        'turned %.2f rad' % abs(a[-1]['dir'] - a[0]['dir']) if a else '')
    chk('Hoot: never steps away and never flies; ears down again when the scribble has gone', max(moved(t, allt[0]) for t in allt) < 1e-6 and all(t['flee'] <= 0 and t['h'] == 0 for t in allt) and r5['tr'][-1]['earL'] == 0 and abs(r5['tr'][-1]['earR']) < 1e-9)

    # ---- Stripes (3) ----
    T = tune['stripes']
    ev("__place(3,3);__scribble(5)"); secs(pg, 1.5); r0 = take(); ev("__goto(11)"); secs(pg, 4); r1 = take(); ev("__stop()"); secs(pg, 2.5); r2 = take()
    ev("__goto(13)"); secs(pg, 1.4); r3 = take(); ev("__stop()"); secs(pg, 1.6); r3b = take(); ev("__goto(0)"); secs(pg, 6); r4 = take()
    chk('Stripes: stands dead still while the scribble is near and not walking away', seq(r0['tr'])[-1] == 'still' and moved(r0['tr'][-1], r0['tr'][0]) < 1e-9, str(seq(r0['tr'])))
    cr = of(r1['tr'], 'creep')
    chk('Stripes: creeps after the scribble while it walks away (%.1f a second, never nearer than %.1f)' % (T['creepV'], T['gapMin']), len(cr) > 90 and moved(r1['tr'][-1], r1['tr'][0]) > 2.5 and min(t['d'] for t in cr) >= T['gapMin'] - 0.01,
        'crept %.2f units' % moved(r1['tr'][-1], r1['tr'][0]))
    fz = r2['tr']
    chk('Stripes: freezes within 0.2 s of the scribble stopping, one leg up, and holds', moved(fz[-1], fz[6]) < 1e-9 and all(t['st'] == 'still' for t in fz[6:]) and all(t['legL'] > 0.95 for t in fz[12:]), 'still moving for %d frames' % sum(1 for a, c in zip(fz, fz[1:]) if moved(a, c) > 1e-9))
    chk('Stripes: creeps again when the scribble walks on, freezes again', len(of(r3['tr'], 'creep')) > 20 and moved(r3b['tr'][-1], r3b['tr'][8]) < 1e-9)
    back = [t for t in r4['tr'] if t['st'] == 'still']
    chk('Stripes: stays frozen when the scribble walks towards it; a small guilty nod at %d unit; then idle' % T['nod'], back and moved(back[-1], back[0]) < 1e-9 and in_order(seq(r4['tr']), ['still', 'nod', 'idle']) and max(t['head'] for t in of(r4['tr'], 'nod')) > 0.9, str(seq(r4['tr'])))

    # ---- shared rules ----
    # a bird with no behaviour still takes off when the scribble comes near; a star bird does not
    ev("__place(0,8);__scribble(5.5);__run(3)"); f0 = ev("pigeons[0].flee>0"); ev("pigeons[0].flee=0;pigeons[0].h=0")
    ev("__place(4,8);pigeons[4].bh.cool=99;__scribble(5.5);__run(3)"); f4 = ev("pigeons[4].flee>0"); ev("__scribble(-30)")
    chk('the scribble scatter is kept for a bird with no behaviour (0), and gone for one with a behaviour (4, even on cooldown)', f0 and not f4, '%s %s' % (f0, f4))
    # cars: only on a collision course. A moving car is taken; birds are set beside its lane, far ahead in it, and just ahead in it
    car = """(()=>{const c=cars.find(c=>!c.away&&c.v>3&&c.alongX&&Math.abs(c.s-XC)<XH-30)||cars.find(c=>!c.away&&c.v>3&&!c.alongX&&Math.abs(c.s-GZM)<GZH-30);if(!c)return null;window.__car=c;
      window.__put=(k,ahead,out)=>{const b=pigeons[k];const across=out*(c.alongX?c.dir:-c.dir);const a=c.s+c.dir*ahead,x=c.alongX?a:c.fixed+across,z=c.alongX?c.fixed+across:a;b.x=x;b.z=z;b.h=0;b.flee=0;if(b.bh){if(b.bh.on)bhEnd(b,b.bh,0);b.bh.cool=99}};
      return [c.v,c.hA,c.hC]})()"""
    c = None
    for _ in range(40):
        c = ev(car)
        if c: break
        run(pg, 30)
    if not c: chk('a moving car was found for the dodge test', False)
    else:
        v, hA, hC = c
        ev("__S.k=-1;__put(1,%f,%f);__put(2,%f,0);__put(5,%f,0);__put(4,%f,0);__run(1)" % (hA + 1, hC + 1.5, hA + v * 2.5, hA + v * 0.3, hA + v * 0.35))
        fl = ev("[1,2,5,4].map(k=>pigeons[k].flee>0)")
        chk('cars: a bird beside the lane (1.5 units clear) and a bird 2.5 s ahead in the lane stay; birds 0.3 s ahead take off, Spike too', fl == [False, False, True, True], str(fl))
        ev("__put(7,%f,0);__car.v=0;__run(1)" % (hA + 0.5)); st = ev("pigeons[7].flee>0")
        chk('cars: a bird in front of a car that is standing still stays', not st)
        ok = True
        for i in range(8):
            run(pg, 15)
            ok = ok and ev("pigeons[1].flee<=0")
        chk('cars: the bird beside the lane never took off as the car went by', ok)
        ev("[1,2,5,4,7].forEach(k=>{const b=pigeons[k];b.x=__spot.x+k;b.z=__spot.z;b.flee=0;b.h=0})")
    # at most three acts at once: four star birds side by side, the scribble among them
    ev("[13,6,14,3].forEach((k,i)=>{__place(k,6+i*0.8,0,i>0)});__S.pin=null;__S.k=13;__scribble(5);__run(20)")
    n = ev("[bhActive,[13,6,14,3].filter(k=>pigeons[k].bh.on).length]"); take()
    chk('at most %d birds act at once (four star birds round the scribble)' % tune['maxActs'], n == [3, 3] and maxA <= 3, str(n))
    ev("__scribble(-40)"); secs(pg, 40); left = ev("bhActive"); r = take()
    chk('every act ends when the scribble has gone (none left acting)', left == 0, 'acting %d' % left)
    chk('no NaN in any bird (position, heading, vertices, matrix), checked every 5 frames', r['nan'] == 0 and nan == 0, str(r['nan']))
    chk('emote cards: at most three, all sharing the people\'s atlas texture, hidden when not in use', ev("BIRD_EMO.pool.length<=3&&BIRD_EMO.pool.every(e=>e.m.material.map===BIRD_EMO.T.tex&&(e.b||!e.m.visible))&&Object.keys(RIG_TEX).length===3"),
        str(ev("[BIRD_EMO.pool.length,Object.keys(RIG_TEX).length]")))
    chk('no bird left the street grid', ev("pigeons.every(b=>b.x>=WX0&&b.x<=XE&&b.z>=GZ0-2&&b.z<=GZ1+2)"))
    chk('no page errors', not errs, str([e[:200] for e in errs[:3]]))
    b.close()
print('ALL PASS' if all(res) else 'SOME FAILED', len(res), 'checks,', res.count(False), 'failed')
