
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
            elif o['src'] == 'cross': CE['add'].append({'t': o['variant'], 'x': at[0], 'z': at[1], 'span': o.get('span'), 'len': o.get('len', 2.3), 'n': o.get('n')}); say('added a crosswalk across %s at %s%s' % ('an avenue' if o['variant'] == 'a' else 'a street', at, where(o)))
        if m and (gl['moved'] or gl['changed'] or gl['removed'] or adds):
            Qn = [q for i, q in enumerate(Qn) if i not in dele] + adds
            html = html.replace(m.group(0), 'const CK_Q=' + json.dumps(Qn, separators=(',', ':')) + ';', 1)
        if any(CE.values()):
            if '/*CROSS_EDIT*/' not in html: note('crosswalk', 'this template has no crosswalk list: crosswalk changes not applied.')
            else: html = html.replace('/*CROSS_EDIT*/', '/*CROSS_EDIT applied*/{const E=' + json.dumps(CE, separators=(',', ':')) + ';' + open('/tmp/map/fix_cross/cross_edit.js').read() + '}', 1)
