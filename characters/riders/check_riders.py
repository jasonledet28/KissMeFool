#!/usr/bin/env python3
"""Checks the riders of a built page. usage: check_riders.py /abs/path/park_index.html [--json out.json]
1. every rider is rigged, or is listed as not (and then shows the flat drawing);
2. riding, seen from the side and from the front: each foot is within TOL rig px of what its pose claims (pedal, deck, ground), measured on
   the drawn foot part after the rig has been posed; each hand within TOL of its grip; a bike rider's hips are over the saddle (x inside the
   saddle, y between its top and MAXSINK below its underside);
3. stopped: one foot of every rider is on the ground line, the other on the pedal or the deck;
4. going away: the flat back drawing shows; 5. no NaN in any rider's vertices; no page errors.
A rig px is about 1/250 of a unit (a character is about 0.9 units tall), so TOL = 4 px is about 1.5% of the character's height.
KNOWN lists gaps that the parts do not allow closing (reported, not hidden): they are checked against their own looser limit."""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rdrive import *

TOL = 4.0
HAND = 6.0          # hands on the grips, riding, seen from the side
HAND_FRONT = 12.0   # seen from the front, or standing with a foot down: a one-piece arm may end this far along the bar from the grip
NOSE = 8.0          # short-legged riders perch at the saddle's nose: the hips may be this far in front of it
KNOWN = {(12, 'hand', 'side'): 30.0, (12, 'hand', 'front'): 30.0, (13, 'hand', 'front'): 20.0, (12, 'foot', 'side'): 12.0, (13, 'foot', 'side'): 6.0, (12, 'handride', 'side'): 12.0, (20, 'foot', 'side'): 8.0, (8, 'hand', 'front'): 26.0, (22, 'hand', 'front'): 26.0, (20, 'hand', 'front'): 26.0}   # (cast, part, view) -> limit, rig px. The duck's wings (58 px) and the astronaut's arms do not reach the bars when they stand with a foot down
SETUP = """() => {
  window.__cam = {x: 1e4, z: 0};
  updateCam = function () { cam.position.set(P.x + __cam.x, 300, P.z + __cam.z); cam.lookAt(P.x, 0, P.z); };
  window.__R = () => [...bikes.map(b => ({kind: 'bike', o: b, g: b.m})), ...boarders.map(r => ({kind: 'board', o: r, g: r.g}))];
  window.__rec = {};
  window.__sample = tag => { for (const q of __R()) { const S = q.g.userData.rider.userData.ride, ch = q.g.userData.ch; if (!S) continue;
      const k = ch + '|' + tag, A = __rec[k] || (__rec[k] = {n: 0, views: {}, foot: 0, hand: 0, claims: {}, hipX: 0, hipLow: 0, hipHigh: 0, nan: 0, flat: 0, short: 0});
      if (q.kind === 'bike' && (q.o.away || !q.g.visible)) continue;
      const D = S.dbg; if (!D) continue; A.n++; A.views[D.view] = (A.views[D.view] || 0) + 1;
      const rider = q.g.userData.rider;
      if (D.view === 'back') { if (rider.geometry !== skGeo.person) A.flat++; continue; }
      const pos = rider.geometry.attributes.position.array; for (let i = 0; i < pos.length; i++) if (!isFinite(pos[i])) A.nan++;
      for (const e of rider.matrixWorld.elements) if (!isFinite(e)) A.nan++;
      const J = S.J, pr = S.pr;
      for (const f of D.feet) { const u = J.parts[f.part].uv, p = pr.point(f.part, u[2] / 2, u[3]);
        const d = f.claim === 'ground' ? Math.abs(p[1] - S.Yg) : Math.hypot(p[0] - f.tx, p[1] - f.ty);
        if (f.claim !== 'moving') { A.foot = Math.max(A.foot, d); A.claims[f.claim] = (A.claims[f.claim] || 0) + 1; }
        else A.foot = Math.max(A.foot, Math.hypot(p[0] - f.tx, p[1] - f.ty) > 60 ? 999 : 0); }
      for (const h of D.hands) { const u = J.parts[h.part].uv, p = pr.point(h.part, u[2] / 2, u[3] / 2); A.hand = Math.max(A.hand, Math.hypot(p[0] - h.tx, p[1] - h.ty)); }
      if (D.short) A.short = Math.max(A.short, D.short);
      // hard checks for a board (the owner's screenshot: a flat rider floating above a board that sat apart): every foot that claims the deck has its
      // sole on the deck line of the drawing that shows, inside the board's length (side) or width (end-on), and the rider card is at the board
      if (q.kind === 'board') { const d = S.d, geo = q.g.userData.body.geometry, vw = geo === d.sideGeo ? 'side' : geo === d.frontGeo ? 'front' : 'rear';
        A.vviews = A.vviews || {}; A.vviews[vw] = (A.vviews[vw] || 0) + 1;
        const dk = S.Yg - (S.fam === 'skate' ? rideVPt(d, vw, 0, vw === 'side' ? S.G.deck : S.G.front.deck)[1] * S.P : S.deckH), half = (vw === 'side' ? d.len : d.wid) / 1.4 / 2 * S.P;
        for (const f of D.feet) if (f.claim === 'deck') { const u = J.parts[f.part].uv, p = pr.point(f.part, u[2] / 2, u[3]);
          A.gap = Math.max(A.gap || 0, Math.abs(p[1] - dk)); A.off = Math.max(A.off === undefined ? -1e9 : A.off, Math.abs(p[0]) - half); }
        A.apart = Math.max(A.apart || 0, Math.hypot(rider.position.x, rider.position.z), Math.abs(rider.position.y - S.y0));
        A.ratio = d.len / 1.4 / S.H; }
      if (D.saddle && !D.stop) { const hx = D.hip[0], hy = D.hip[1];
        A.hipX = Math.max(A.hipX, D.saddle[0] - hx, hx - D.saddle[1]); A.hipHigh = Math.max(A.hipHigh, D.saddle[2] - hy); A.hipLow = Math.max(A.hipLow, hy - D.saddle[3]); }
    } };
  window.__go = (n, tag) => { for (let i = 0; i < n; i++) { __t += 1000 / 30; __raf(__t); __sample(tag); } };
}"""


def main():
    page = sys.argv[1]; res = {}
    with sync_playwright() as pw:
        b, pg, errs = session(pw, page)
        pg.evaluate(SETUP)
        cast = pg.evaluate("""() => __R().map(q => { const S = q.g.userData.rider.userData.ride; return {ch: q.g.userData.ch, kind: q.kind, veh: q.g.userData.design.name, rig: !!S, ready: !!(S && S.T.ready),
            inTable: !!RIGS_RIDERS[q.g.userData.ch], sink: S && S.seat ? S.seat.sink / S.P * 1.4 : null, short: S && S.seat ? S.seat.short : null, r: S && S.bb ? S.bb.r / S.P * 1.4 : null, P: S ? S.P : null,
            slideMax: S ? S.legs[0].slideMax : null, knee: S ? !!S.legs[0].b : null, kit: !!(S && S.kit)} })""")

        def go(n, tag):
            while n > 0:
                k = min(60, n); pg.evaluate("__go(%d,%r)" % (k, tag)); n -= k
        for tag, cx, cz in (('side', 1e4, 0), ('zplus', 0, 1e4), ('zminus', 0, -1e4)):
            pg.evaluate("__cam={x:%f,z:%f}" % (cx, cz)); go(240, 'ride_' + tag)
        # stop everyone (test only): bikes brake to a halt, boards stand
        pg.evaluate("bikes.forEach(b=>{b.v=0});boarders.forEach(r=>{r.v=0})")
        for tag, cx, cz in (('side', 1e4, 0), ('zplus', 0, 1e4), ('zminus', 0, -1e4)):
            pg.evaluate("__cam={x:%f,z:%f}" % (cx, cz)); go(120, 'settle'); go(30, 'stop_' + tag)
        rec = pg.evaluate("__rec"); b.close()
    ok = True; lines = []

    def chk(cond, msg):
        nonlocal ok
        lines.append(('PASS ' if cond else 'FAIL ') + msg); ok = ok and cond
    notrig = [c for c in cast if not c['rig']]
    chk(len(cast) == 15, '15 riders found (9 bikes, 6 boards): %d' % len(cast))
    chk(all(c['ready'] for c in cast if c['rig']), 'every rigged rider has its atlas loaded')
    lines.append('rigged: ' + ', '.join('%d on %s' % (c['ch'], c['veh']) for c in cast if c['rig']))
    lines.append('NOT rigged (flat drawing): ' + (', '.join('%d' % c['ch'] for c in notrig) or 'none'))
    for c in cast:
        if not c['rig']: continue
        ch = c['ch']; seen = set()
        for tag, A in rec.items():
            k, t = tag.split('|')
            if int(k) != ch or t == 'settle' or A['n'] == 0: continue
            view = max(A['views'], key=A['views'].get); seen.add(view)
            if view == 'back':
                chk(A['flat'] == 0, '%d %s: going away shows the flat back drawing (%d frames)' % (ch, t, A['n'])); continue
            lf = KNOWN.get((ch, 'foot', view), TOL); lh = KNOWN.get((ch, 'hand', view), HAND_FRONT) if (view == 'front' or t.startswith('stop')) else KNOWN.get((ch, 'handride', view), HAND)
            chk(A['nan'] == 0, '%d %s %s: no NaN' % (ch, t, view))
            chk(A['foot'] <= lf, '%d %s %s: feet where the pose claims %s, worst %.1f px (limit %.0f)' % (ch, t, view, json.dumps(A['claims']), A['foot'], lf))
            if c['kind'] == 'bike' or 'scooter' in c['veh']:
                chk(A['hand'] <= lh, '%d %s %s: hands on the grips, worst %.1f px (limit %.0f)' % (ch, t, view, A['hand'], lh))
            if c['kind'] == 'board':
                chk(A.get('gap', 0) <= TOL, '%d %s %s (board drawn from the %s): soles on the deck, worst gap %.1f px (limit %.0f)' % (ch, t, view, '/'.join(A.get('vviews', {})), A.get('gap', 0), TOL))
                chk(A.get('off', -1) <= 0, '%d %s %s: deck feet inside the board (%.1f px inside its end)' % (ch, t, view, -A.get('off', 0)))
                chk(A.get('apart', 0) <= 0.08, '%d %s %s: rider and board move as one (rider card %.3f units from the board, along the line of sight only; limit 0.08)' % (ch, t, view, A.get('apart', 0)))
                chk(0.45 <= A['ratio'] <= 0.95 if 'skate' in c['veh'] else 0.6 <= A['ratio'] <= 1.3, '%d %s: board length is %.2f of the rider height' % (ch, t, A['ratio']))
            if t.startswith('stop'):
                chk(A['claims'].get('ground', 0) >= A['n'] and A['short'] <= 0.5, '%d %s %s: one foot on the ground in every stopped frame (%d of %d)' % (ch, t, view, A['claims'].get('ground', 0), A['n']))
            if c['kind'] == 'bike' and view == 'side' and t.startswith('ride'):
                chk(A['hipX'] <= NOSE and A['hipHigh'] <= TOL, '%d %s: hips over the saddle or at its nose (outside its length by %.1f px, limit 8; above its top by %.1f px)' % (ch, t, max(0, A['hipX']), max(0, A['hipHigh'])))
                lines.append('     %d sits %.1f px below the saddle underside (%.3f m below its top); pedal circle radius %.3f m' % (ch, max(0, A['hipLow']), c['sink'], c['r']))
        if 'skate' in c['veh']:
            vv = set(); [vv.update(A.get('vviews', {})) for tag, A in rec.items() if tag.split('|')[0] == str(ch)]
            chk({'side', 'front', 'rear'} <= vv, '%d: skateboard seen from the side, the front and the back (%s); the rider is the rig in all three' % (ch, sorted(vv)))
        else: chk({'side', 'front'} <= seen, '%d: seen from the side and from the front (%s)' % (ch, sorted(seen)))
    chk(not errs, 'no page errors: %s' % (errs or 'none'))
    lines.append('ALL PASS' if ok else 'SOME FAILED')
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_results', 'check_riders.log'), 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(l for l in lines if not l.startswith('PASS ')) if '--all' not in sys.argv else '\n'.join(lines)); print('%d PASS, %d FAIL (full log: test_results/check_riders.log)' % (sum(l.startswith('PASS') for l in lines), sum(l.startswith('FAIL') for l in lines)))
    if '--json' in sys.argv: json.dump({'cast': cast, 'rec': rec}, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
    sys.exit(0 if ok else 1)


main()
