#!/usr/bin/env python3
"""Apply a layout made with the layout tool (tool/index.html) to the game template.

usage: python3 apply_layout.py LAYOUT.json IN.html OUT.html

LAYOUT.json  the file from "Export layout" (only the changes)
IN.html      the template the game is built from (e.g. /tmp/map/publish/next/m45.html)
OUT.html     the template with the changes in it; build it as usual (build_chars.py OUT.html OUTDIR DATA)

What is applied automatically (the "mechanical" kinds):
  street furniture (lamps, hydrants, bins, boxes, meters, racks, cones, barricades, vents, subway): move, remove, add, change style
  signs and signals (and the street name blades): move, remove, add, change type
  street trees: move, remove, add, change type;  park and cemetery trees: move, remove, add, change type, size
  the Scribble's start spot;  where each walker and board rider starts (snapped to the nearest sidewalk lane)
  stickers on walls: move (along a wall or to another blank wall), remove, add, change picture, size
  wall paintings 2 to 7: move to another spot or wall, remove, size; painting 1: move along its own wall
Everything else is printed (and written to OUT.html.notes.txt) as notes for a person: special buildings, fences,
bird homes, bike riders, new/removed/swapped characters, facing, sizes the game has no per-item size for, item notes, pins.

How: one block of data (LAYOUT_APPLY) and a few small hooks are put into the template, each right after the game has
placed that kind and before it builds the meshes, so everything else (random draws, ink strokes, other placements) stays
as it was. Ids are the tool's: "lampB:12" is the 13th lampB the game places, "tree:40" the 41st street tree, and so on.
Each hook keeps the game's colliders in step (a moved lamp's solid moves with it, a removed one's goes).
"""
import sys, os, json, re
from collections import defaultdict

MARK = '/*LAYOUT_APPLY*/'


def die(msg):
    print('apply_layout: ' + msg); sys.exit(1)


def parse_id(i):
    k, _, n = str(i).partition(':')
    return k, (int(n) if n.isdigit() else n)


def main():
    if len(sys.argv) != 4: die(__doc__.split('\n\n')[1])
    lay_p, in_p, out_p = sys.argv[1:]
    L = json.load(open(lay_p, encoding='utf-8'))
    html = open(in_p, encoding='utf-8').read()
    if MARK in html: die(in_p + ' already has a layout applied. Apply to the clean template instead.')

    A = {'furn': {'move': {}, 'del': [], 'v': {}, 'add': []}, 'sign': {'move': {}, 'del': [], 'v': {}, 'add': []},
         'tree': {'move': {}, 'del': [], 'v': {}, 'add': []}, 'ptree': {'move': {}, 'del': [], 'v': {}, 'size': {}, 'add': []},
         'start': None, 'walker': {}, 'boarder': {}, 'graf': {'move': {}, 'del': [], 'v': {}, 'size': {}, 'add': []},
         'mural': {'move': {}, 'del': [], 'size': {}}}
    done, notes = [], []
    say = done.append

    def note(kind, text): notes.append('%-16s %s' % (kind, text))

    def where(o): return (' (' + o['where'] + ')') if o.get('where') else ''

    def wheel(v): return 'wheeled' if v == 'wheeledB' else v

    # ------------------------------------------------ chalk drawings and crosswalks (their own lists in the game)
    GROUND = {'chalk', 'cross'}
    gl = {k: [o for o in L.get(k, []) if o.get('src') in GROUND] for k in ('moved', 'removed', 'added', 'changed')}
    for k in gl: L[k] = [o for o in L.get(k, []) if o.get('src') not in GROUND]
    if any(gl.values()):
        m = re.search(r'const CK_Q=(\[\[.*?\]\]);', html)
        Q = json.loads(m.group(1)) if m else None
        Qn = [list(q) for q in Q] if Q is not None else []
        dele = set(); adds = []
        CE = {'move': {}, 'del': [], 'turn': {}, 'add': []}
        for o in gl['moved']:
            k, n = parse_id(o['id'])
            if o['src'] == 'chalk' and isinstance(n, int) and n < len(Qn): Qn[n][1], Qn[n][2] = o['to'][0], o['to'][1]; say('moved chalk %s to %s%s' % (o['id'], o['to'], where(o)))
            elif o['src'] == 'cross': CE['move'][o['id']] = o['to']; say('moved crosswalk %s to %s%s' % (o['id'], o['to'], where(o)))
        for o in gl['changed']:
            k, n = parse_id(o['id'])
            if o['src'] == 'chalk' and isinstance(n, int) and n < len(Qn):
                if 'variant' in o.get('was', {}): Qn[n][0] = int(o['variant'][1:]); Qn[n][4], Qn[n][5] = o.get('w', Qn[n][4]), o.get('h', Qn[n][5])
                if o.get('up') is not None: Qn[n][3] = o['up']
                if o.get('size'): f = o['size'] / 100.0; Qn[n][4] = round(o.get('w', Qn[n][4]) * f, 3); Qn[n][5] = round(o.get('h', Qn[n][5]) * f, 3)
                say('changed chalk %s' % o['id'])
            elif o['src'] == 'cross' and 'variant' in o.get('was', {}): CE['turn'][o['id']] = o['variant']; say('turned crosswalk %s to cross %s' % (o['id'], 'the avenue' if o['variant'] == 'a' else 'the street'))
        for o in gl['removed']:
            k, n = parse_id(o['id'])
            if o['src'] == 'chalk' and isinstance(n, int): dele.add(n); say('removed chalk %s' % o['id'])
            elif o['src'] == 'cross': CE['del'].append(o['id']); say('removed crosswalk %s' % o['id'])
        for o in gl['added']:
            at = o['at']; f = (o.get('size') or 100) / 100.0
            if o['src'] == 'chalk': adds.append([int(o['variant'][1:]), at[0], at[1], o.get('up', 0), round(o.get('w', 1.2) * f, 3), round(o.get('h', 1.2) * f, 3), o.get('lift', 0.086)]); say('added chalk %s at %s%s' % (o['variant'], at, where(o)))
            elif o['src'] == 'cross': CE['add'].append({'t': o['variant'], 'x': at[0], 'z': at[1], 'span': o.get('span'), 'len': o.get('len', 1.8), 'n': o.get('n')}); say('added a crosswalk across %s at %s%s' % ('an avenue' if o['variant'] == 'a' else 'a street', at, where(o)))
        if m and (gl['moved'] or gl['changed'] or gl['removed'] or adds):
            Qn = [q for i, q in enumerate(Qn) if i not in dele] + adds
            html = html.replace(m.group(0), 'const CK_Q=' + json.dumps(Qn, separators=(',', ':')) + ';', 1)
        if any(CE.values()):
            if '/*CROSS_EDIT*/' not in html: note('crosswalk', 'this template has no crosswalk list: crosswalk changes not applied.')
            else: html = html.replace('/*CROSS_EDIT*/', '/*CROSS_EDIT applied*/{const E=' + json.dumps(CE, separators=(',', ':')) + ';' + open('/tmp/map/fix_cross/cross_edit.js').read() + '}', 1)

    # ------------------------------------------------ moved
    for m in L.get('moved', []):
        src, i, to = m.get('src'), m['id'], m.get('to')
        k, n = parse_id(i)
        if src == 'furn':
            A['furn']['move'][i] = to; say('moved %s %s to %s%s' % (m['kind'], i, to, where(m)))
        elif src == 'sign':
            A['sign']['move'][i] = to; say('moved %s %s to %s%s' % (m['kind'], i, to, where(m)))
        elif src == 'tree':
            A['tree']['move'][n] = to; say('moved street tree %s to %s%s' % (i, to, where(m)))
        elif src == 'ptree':
            A['ptree']['move'][n] = to; say('moved park tree %s to %s%s' % (i, to, where(m)))
        elif src == 'start':
            A['start'] = to; say('moved the Scribble start to %s%s' % (to, where(m)))
        elif src in ('walker', 'boarder'):
            A[src][n] = to; say('moved where %s %s starts to %s (snapped to the nearest sidewalk lane)%s' % (src, i, to, where(m)))
        elif src == 'graf':
            w = m.get('wall')
            if not w: note('sticker', '%s was dropped away from any wall at %s: not applied, place it by hand.' % (i, to)); continue
            A['graf']['move'][n] = {'axis': w['axis'], 'sign': w['sign'], 'c': w['c'], 'a': to[0] if w['axis'] == 0 else to[1], 'hgt': m.get('hgt', 2)}
            say('moved sticker %s to the %s at %s' % (i, w.get('name', 'wall'), to))
        elif src == 'mural':
            w = m.get('wall')
            if not w: note('wall painting', '%s was dropped away from any wall at %s: not applied.' % (i, to)); continue
            if n == 1:
                fr = m.get('from')
                if w['axis'] != 0 or abs(w['c'] - fr[1]) > 0.6:
                    note('wall painting', 'painting 1 was moved to another wall (%s at %s): it is built on its own, so this needs a person.' % (w.get('name'), to)); continue
            A['mural']['move'][n] = {'axis': w['axis'], 'sign': w['sign'], 'c': w['c'], 'a': to[0] if w['axis'] == 0 else to[1]}
            say('moved wall painting %d to the %s at %s' % (n, w.get('name', 'wall'), to))
        else:
            note(m.get('kind', src), 'move %s from %s to %s%s.' % (i, m.get('from'), to, where(m)) + (' Ends: %s.' % m['ends'] if m.get('ends') else ''))
        if m.get('warning'): note('check', '%s %s: %s.' % (m.get('kind'), i, m['warning']))

    # ------------------------------------------------ changed (style / size / facing)
    for c in L.get('changed', []):
        src, i, was = c.get('src'), c['id'], c.get('was', {})
        k, n = parse_id(i)
        if 'variant' in was:
            v, ov = c['variant'], was['variant']
            if src == 'furn':
                if wheel(v) == wheel(ov):
                    note('bin', '%s: the two wheelie bin drawings alternate by order in the game, so %s -> %s cannot be set one by one.' % (i, ov, v))
                else: A['furn']['v'][i] = wheel(v); say('changed %s from %s to %s' % (i, ov, v))
            elif src == 'sign': A['sign']['v'][i] = v; say('changed sign %s from %s to %s' % (i, ov, v))
            elif src == 'tree': A['tree']['v'][n] = int(v[1:]); say('changed street tree %s to type %s' % (i, v))
            elif src == 'ptree': A['ptree']['v'][n] = int(v[1:]); say('changed park tree %s to type %s' % (i, v))
            elif src == 'graf': A['graf']['v'][n] = int(v[1:]); say('changed sticker %s from %s to %s' % (i, ov, v))
            else: note(c.get('kind', src), 'change %s from %s to %s%s.' % (i, ov, v, where(c)))
        if c.get('size') is not None:
            s = c['size']
            if src == 'ptree': A['ptree']['size'][n] = s; say('park tree %s size %s%% (was %s%%)' % (i, s, was.get('size')))
            elif src == 'graf': A['graf']['size'][n] = s / 100.0; say('sticker %s size %s%%' % (i, s))
            elif src == 'mural': A['mural']['size'][n] = s / 100.0; say('wall painting %s size %s%%' % (i, s))
            else: note(c.get('kind', src), '%s: make it %s%% of its size (the game has one size per kind here).' % (i, s))
        if c.get('flip') is not None and bool(c['flip']) != bool(was.get('flip')):
            note(c.get('kind', src), '%s: %s%s.' % (i, 'flip it horizontally (mirror image)' if c['flip'] else 'un-flip it (back to the way it is drawn)', where(c)))
        if c.get('facing') is not None and c['facing'] != 'as the game has it':
            note(c.get('kind', src), '%s: facing %s%s (cards turn to the camera in the game).' % (i, {'n': 'north', 'e': 'east', 's': 'south', 'w': 'west', 'turn': 'turned a quarter turn'}.get(c['facing'], c['facing']), where(c)) + (' Ends: %s.' % c['ends'] if c.get('ends') else ''))

    # ------------------------------------------------ removed
    for r in L.get('removed', []):
        src, i = r.get('src'), r['id']
        k, n = parse_id(i)
        if src in ('furn', 'sign'): A[src]['del'].append(i); say('removed %s %s%s' % (r['kind'], i, where(r)))
        elif src in ('tree', 'ptree'): A[src]['del'].append(n); say('removed %s %s%s' % ('street tree' if src == 'tree' else 'park tree', i, where(r)))
        elif src == 'graf': A['graf']['del'].append(n); say('removed sticker %s' % i)
        elif src == 'mural' and n != 1: A['mural']['del'].append(n); say('removed wall painting %s' % n)
        else: note(r.get('kind', src), 'remove %s at %s%s.' % (i, r.get('at'), where(r)))

    # ------------------------------------------------ added
    for a in L.get('added', []):
        src, v, at = a.get('src'), a.get('variant'), a.get('at')
        if src == 'furn': A['furn']['add'].append([wheel(v), at[0], at[1]]); say('added %s at %s%s' % (a['kind'], at, where(a)))
        elif src == 'sign': A['sign']['add'].append([v, at[0], at[1]]); say('added %s at %s%s' % (a['kind'], at, where(a)))
        elif src in ('tree', 'ptree'):
            A['tree']['add'].append([at[0], at[1], int(v[1:]), (a.get('size') or 100) / 100.0]); say('added tree type %s at %s%s' % (v, at, where(a)))
        elif src == 'graf' and a.get('wall'):
            w = a['wall']; s = (a.get('size') or 100) / 100.0
            A['graf']['add'].append({'pi': int(v[1:]), 'axis': w['axis'], 'sign': w['sign'], 'c': w['c'], 'a': at[0] if w['axis'] == 0 else at[1], 'hgt': a.get('hgt', 2), 'w': a.get('w', 1.6) * s, 'h': a.get('h', 1.6) * s})
            say('added sticker %s on the %s at %s' % (v, w.get('name', 'wall'), at))
        else:
            note(a.get('kind', src), 'add %s %s at %s%s.' % (a.get('kind', src), v, at, where(a)) + (' Ends: %s.' % a['ends'] if a.get('ends') else ''))
        if a.get('note'): note('note', 'new %s at %s: %s' % (a.get('kind'), at, a['note']))
        if a.get('facing'): note(a.get('kind', src), 'new one at %s: facing %s.' % (at, a['facing']))
        if a.get('warning'): note('check', 'new %s at %s: %s.' % (a.get('kind'), at, a['warning']))

    for n in L.get('notes', []): note('note', '%s %s%s: %s' % (n.get('kind'), n['id'], where(n), n.get('text')))
    for p in L.get('pins', []): note('pin %s' % p.get('n'), '%s%s' % (p.get('text') or '(no text)', where(p)))

    # ------------------------------------------------ the hooks
    data = json.dumps(A, separators=(',', ':'))
    hooks = []

    def hook(anchor, code, after=True):
        if html.count(anchor) != 1: die('the template has changed: could not find exactly one place for the %s hook.' % code.split('*/')[0].split('/*')[-1])
        hooks.append((anchor, code, after))

    # trees: the meshes are built from the new list; the old list is put back while the game places everything else
    # (lamps keep clear of crowns, hydrants of trunks), and the new list returns at the end, before the fallen leaves.
    hook('const _o=new THREE.Object3D(), _up=new THREE.Vector3(0,0,1)', MARK + ' const LAYOUT_APPLY=' + data + ''', LAYOUT_FIX=[], LAYOUT_SHEET=[];
/*LAYOUT trees*/const LAYOUT_OPEN=(x,z)=>x>=PARK_X0||(z>=GZ1+12&&x>=AVE[1]+RD_HALF_A+SWALK_W&&x<=AVE[2]-RD_HALF_A-SWALK_W);
const LAYOUT_TREES=(()=>{const T=LAYOUT_APPLY.tree,o={spots:treeSpots.map(p=>p.slice()),types:treeType.slice(),spots2:[],types2:[]};
  LAYOUT_APPLY.ptree.add=T.add.filter(a=>LAYOUT_OPEN(a[0],a[1]));
  treeSpots.forEach((p,i)=>{const m=T.move[i];if(T.del.includes(i)){LAYOUT_FIX.push({x:p[0],z:p[1],to:null});return}
    if(m)LAYOUT_FIX.push({x:p[0],z:p[1],to:m});o.spots2.push(m?[m[0],m[1]]:p.slice());o.types2.push(T.v[i]!=null?T.v[i]:treeType[i])});
  for(const a of T.add)if(!LAYOUT_OPEN(a[0],a[1])){o.spots2.push([a[0],a[1]]);o.types2.push(a[2]);LAYOUT_FIX.push({add:{x:a[0],z:a[1],r:0.2}})}
  treeSpots.length=0;treeSpots.push(...o.spots2);treeType.length=0;treeType.push(...o.types2);return o})();
''', after=False)

    hook('treeSpots.forEach(([x,z])=>solids.push({x,z,r:0.2}));   // every trunk stays solid, as before', '''/*LAYOUT trees: the old list while the rest is placed*/treeSpots.length=0;treeSpots.push(...LAYOUT_TREES.spots);treeType.length=0;treeType.push(...LAYOUT_TREES.types);
''', after=False)

    hook("nFurn.mailArch=furnStoops('mailArch',2,0.15,0.15,0.85,2);", '''
/*LAYOUT furniture*/{const F=LAYOUT_APPLY.furn,pend=[];
  for(const t of Object.keys(FI)){const out=[];FI[t].forEach((it,i)=>{const key=t+':'+i,m=F.move[key],d=F.del.includes(key),nv=F.v[key];
    if(d){LAYOUT_FIX.push({x:it.x,z:it.z,to:null});return}
    if(m){LAYOUT_FIX.push({x:it.x,z:it.z,to:m});it.x=m[0];it.z=m[1]}
    if(nv&&nv!==t)pend.push([nv,it]);else out.push(it)});FI[t]=out}
  for(const [nv,it] of pend)(FI[nv]=FI[nv]||[]).push(it);
  for(const [t,x,z] of F.add){furnPut(t,x,z,0,1);LAYOUT_FIX.push({add:{x,z,r:0.15}})}}
''')

    hook('  const noBox=new THREE.Box3();                                // an empty box: thin posts take no part in the occlusion fade', '''
  /*LAYOUT signs*/{const S=LAYOUT_APPLY.sign,pend=[];
    const nearest=(arr,v)=>arr.reduce((b,q)=>Math.abs(q-v)<Math.abs(b-v)?q:b);
    const blade=(x,z)=>({x,z,ave:nearest(AVE,x),st:nearest(SZ,z)});
    const lists=Object.assign({},ENV_SIGN_I,{s09:ENV_BLADES.slice()});
    for(const k of Object.keys(lists)){const out=[];lists[k].forEach((it,i)=>{const key=k+':'+i,m=S.move[key],d=S.del.includes(key),nv=S.v[key];
      if(d){LAYOUT_FIX.push({x:it.x,z:it.z,to:null});return}
      if(m){LAYOUT_FIX.push({x:it.x,z:it.z,to:m});it.x=m[0];it.z=m[1]}
      if(nv&&nv!==k)pend.push([nv,it]);else out.push(it)});
      if(k==='s09'){ENV_BLADES.length=0;ENV_BLADES.push(...out)}else ENV_SIGN_I[k]=out}
    const put=(k,x,z,it)=>{if(k==='s09')ENV_BLADES.push(blade(x,z));else(ENV_SIGN_I[k]=ENV_SIGN_I[k]||[]).push(it&&('dx' in it)?it:{x,z,dx:0,dz:0})};
    for(const [k,it] of pend)put(k,it.x,it.z,it);
    for(const [k,x,z] of S.add){put(k,x,z,null);LAYOUT_FIX.push({add:{x,z,r:0.07}})}
    for(const k of Object.keys(ENV_SIGN_I))if(!ENV_SIGN_I[k].length)delete ENV_SIGN_I[k];}
''', after=False)

    # park and cemetery trees: the new place, type and size for the drawing; the old collider and record until the end
    hook('function makeTree(x,z,s,k){\n  burnOldTreeSrnd();', '''
  /*LAYOUT park trees*/var __lay=null;{const P=LAYOUT_APPLY.ptree,i=makeTree.n=(makeTree.n||0)+1,key=i-1,m=P.move[key];
    if(P.del.includes(key)||m||P.v[key]!=null||P.size[key]!=null){__lay={o:{x,z,r:0.8*s},t:{x,z,k,s},del:P.del.includes(key)};
      if(__lay.del){solids.push(__lay.o);LAYOUT_FIX.push({x,z,to:null});SHEET_TREES.push(__lay.t);LAYOUT_SHEET.push(__lay);return}
      if(m){x=m[0];z=m[1]} if(P.v[key]!=null)k=P.v[key]; if(P.size[key]!=null)s=P.size[key]/100;}}''')
    hook('  solids.push({x,z,r:0.8*s});   // the old collider', '''  if(__lay){solids.push(__lay.o);LAYOUT_FIX.push({x:__lay.o.x,z:__lay.o.z,to:[x,z],r:0.8*s})}else
''', after=False)
    hook('  SHEET_TREES.push({x,z,k,s});\n}', '''  if(__lay){__lay.t2={x,z,k,s};SHEET_TREES.push(__lay.t);LAYOUT_SHEET.push(__lay)}else
''', after=False)

    hook('const START={x:(AVE[0]+AVE[1])/2,z:SW_OFF_S};', '''
/*LAYOUT start*/if(LAYOUT_APPLY.start){START.x=LAYOUT_APPLY.start[0];START.z=LAYOUT_APPLY.start[1]}''')

    lane_fn = """const LAYOUT_LANE=(o,to)=>{let best=null;for(const s of SZ)for(const sg of [-1,1]){const f=s+sg*SW_OFF_S,d=Math.abs(to[1]-f);if(!best||d<best.d)best={d,alongX:true,fixed:f,s:to[0]}}
  for(const a of AVE)for(const sg of [-1,1]){const f=a+sg*SW_OFF_A,d=Math.abs(to[0]-f);if(d<best.d)best={d,alongX:false,fixed:f,s:to[1]}}
  o.alongX=best.alongX;o.fixed=best.fixed;o.s=best.s};"""
    hook('''  people.push({m,ch:i,alongX,fixed,s:sidewalkStart(alongX,fixed),dir:rnd()<0.5?1:-1,v:1+rnd()*0.7,ph:rnd()*TAU,col});
}
''', '/*LAYOUT walkers*/' + lane_fn + '''
for(const p of people){const to=LAYOUT_APPLY.walker[p.ch];if(to)LAYOUT_LANE(p,to)}
''')
    hook('''  boarders.push({g,ch,alongX,fixed,s:sidewalkStart(alongX,fixed),dir:rnd()<0.5?1:-1,v,ph:rnd()*TAU});
});
''', '''/*LAYOUT board riders*/for(const r of boarders){const to=LAYOUT_APPLY.boarder[r.ch];if(to)LAYOUT_LANE(r,to)}
''')

    hook('  GT_Q.forEach(([pi,axis,sign,c,a,y,w,h,tilt,mir])=>{', '''  /*LAYOUT stickers*/{const G=LAYOUT_APPLY.graf,src=GT_Q.slice();GT_Q.length=0;
    const gy=(axis,sign,c,a)=>surfaceY(axis===0?a:c+sign*0.1,axis===0?c+sign*0.1:a);
    src.forEach((q,i)=>{if(G.del.includes(i))return;q=q.slice();const m=G.move[i];
      if(m){q[1]=m.axis;q[2]=m.sign;q[3]=m.c;q[4]=m.a;q[5]=gy(m.axis,m.sign,m.c,m.a)+m.hgt}
      if(G.v[i]!=null)q[0]=G.v[i]; if(G.size[i]!=null){q[6]*=G.size[i];q[7]*=G.size[i]} GT_Q.push(q)});
    for(const n of G.add)GT_Q.push([n.pi,n.axis,n.sign,n.c,n.a,gy(n.axis,n.sign,n.c,n.a)+n.hgt,n.w,n.h,0,0]);}
''', after=False)

    hook('  const walls=GT_W.map(([axis,sign,c,a,w,h,yl,yr,u0,v0,u1,v1,opaque],k)=>{', '''  /*LAYOUT wall paintings*/{const M=LAYOUT_APPLY.mural;
    const gy=(axis,sign,c,al)=>surfaceY(axis===0?al:c+sign*0.1,axis===0?c+sign*0.1:al);
    GT_W.forEach((W,k)=>{const n=k+2,m=M.move[n];
      if(M.del.includes(n)){W[4]=0.001;W[5]=0.001;return}
      if(M.size[n]!=null){W[4]*=M.size[n];W[5]*=M.size[n]}
      if(m){const rt=gtRight(W[0],W[1]),ol=W[6]-gy(W[0],W[1],W[2],W[3]-rt*W[4]/2),or=W[7]-gy(W[0],W[1],W[2],W[3]+rt*W[4]/2),rn=gtRight(m.axis,m.sign);
        W[0]=m.axis;W[1]=m.sign;W[2]=m.c;W[3]=m.a;W[6]=gy(m.axis,m.sign,m.c,m.a-rn*W[4]/2)+ol;W[7]=gy(m.axis,m.sign,m.c,m.a+rn*W[4]/2)+or}});}
''', after=False)

    hook('scene.add(mesh); globalThis.GRAFFITI=mesh;', '''
  /*LAYOUT wall painting 1*/{const m=LAYOUT_APPLY.mural.move[1],s=LAYOUT_APPLY.mural.size[1];
    if(m){const y0=surfaceY(mesh.position.x,mesh.position.z+0.1);mesh.position.x=m.a;mesh.position.y+=surfaceY(m.a,mesh.position.z+0.1)-y0}
    if(LAYOUT_APPLY.mural.del.includes(1))mesh.scale.setScalar(0.0001);else if(s!=null)mesh.scale.set(s,s,1);}''')

    # the end of placing: the new tree list, the colliders of everything moved, removed or added, new park trees, the mice's tree list
    hook('let LEAF_COUNT=0;', '''/*LAYOUT colliders and trees, now that everything else is placed*/{
  treeSpots.length=0;treeSpots.push(...LAYOUT_TREES.spots2);treeType.length=0;treeType.push(...LAYOUT_TREES.types2);
  for(const f of LAYOUT_FIX){if(f.add){solids.push(f.add);continue}const i=solids.findIndex(o=>o.x===f.x&&o.z===f.z);if(i<0)continue;
    if(f.to){solids[i]=Object.assign({},solids[i],{x:f.to[0],z:f.to[1]});if(f.r!=null)solids[i].r=f.r}else solids.splice(i,1)}
  for(const L of LAYOUT_SHEET){const i=SHEET_TREES.indexOf(L.t);if(i<0)continue;if(L.del)SHEET_TREES.splice(i,1);else SHEET_TREES[i]=L.t2}
  for(const [x,z,k,sz] of LAYOUT_APPLY.ptree.add){const s=1.35*sz,T=TREE_TYPES[k],y0=H(x,z);
    for(const key of ['card','bcard','tcard'])if(T[key]){const A=treeCardAsset(k,key),m=new THREE.Mesh(A.geo,A.mat);m.scale.setScalar(s);scene.add(m);TREE_CARDS.push({m,pit:[x,z],kind:key,C:T[key],s,y0})}
    solids.push({x,z,r:0.8*s});SHEET_TREES.push({x,z,k,s})}
  CEM_MICE_TREES.length=0;CEM_MICE_TREES.push(...SHEET_TREES.filter(t=>t.x>=CEM_X0&&t.x<=CEM_X1&&t.z>=CEM_Z&&t.z<=CEM_Z+66).map(t=>({x:t.x,z:t.z,r:0.35})));}
''', after=False)

    out = html
    for anchor, code, after in hooks:
        out = out.replace(anchor, anchor + code if after else code + anchor, 1)
    open(out_p, 'w', encoding='utf-8').write(out)

    b = L.get('build', {})
    print('layout %s (made on %s, from %s) applied to %s -> %s' % (os.path.basename(lay_p), b.get('name', '?'), b.get('template', '?'), in_p, out_p))
    if b.get('template') and b['template'] != os.path.basename(in_p):
        print('  note: the layout was made on a build of %s; ids are by order, so check the result if the placement code changed.' % b['template'])
    print('\nAPPLIED (%d):' % len(done))
    for d in done: print('  ' + d)
    print('\nLEFT AS NOTES (%d):' % len(notes))
    for n in notes: print('  ' + n)
    with open(out_p + '.notes.txt', 'w', encoding='utf-8') as f:
        f.write('Layout notes for a person (%s)\n\n' % os.path.basename(lay_p))
        f.write('\n'.join(notes) + '\n' if notes else '(none)\n')
    print('\n(notes also written to %s.notes.txt)' % out_p)


if __name__ == '__main__':
    main()
