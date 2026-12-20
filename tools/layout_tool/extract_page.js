async (ARG) => {
  const R = v => Math.round(v * 1000) / 1000;
  const loadImg = uri => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = uri; });
  // cut a piece of an image, trim empty edges, fit inside `max` px, return a WebP data URL and its size
  const cut = (img, sx, sy, sw, sh, max, q) => {
    const c0 = document.createElement('canvas'); c0.width = sw; c0.height = sh; const x0 = c0.getContext('2d'); x0.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    let d; try { d = x0.getImageData(0, 0, sw, sh).data } catch (e) { d = null }
    let a = 0, b = 0, c = sw, e2 = sh;
    if (d) { let x1 = sw, y1 = sh, x2 = -1, y2 = -1; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 16) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y }
      if (x2 >= x1) { a = x1; b = y1; c = x2 - x1 + 1; e2 = y2 - y1 + 1 } }
    const s = Math.min(1, max / Math.max(c, e2)), w = Math.max(1, Math.round(c * s)), h = Math.max(1, Math.round(e2 * s));
    const o = document.createElement('canvas'); o.width = w; o.height = h; const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(c0, a, b, c, e2, 0, 0, w, h);
    return { uri: o.toDataURL('image/webp', q || 0.86), w, h };
  };
  const whole = (img, max, q) => cut(img, 0, 0, img.width || img.naturalWidth, img.height || img.naturalHeight, max, q);
  const out = { icons: {}, items: [] }, I = out.icons;
  out.K = { AVE, SZ, STREETS, WX0, WX1, XE, PARK_XW, PARK_X0, PARK_X1, PARK_Z0, PARK_Z1, PARK_ZN, CEM_X0, CEM_X1, CEM_Z, GZ0, GZ1, RD_HALF_A, RD_HALF_S, SWALK_W, SW_OFF_S, SW_OFF_A,
    SCH: [SCH_X0, SCH_X1, SCH_Z0, SCH_Z1], CH: [CH_X0, CH_X1, CH_Z0, CH_Z1], HUD_KX, HUD_KZ, ARCH, FURN_H, TREE_NAMES: TREE_TYPES.map(t => t.name) };
  for (const k in out.K) if (typeof out.K[k] === 'number') out.K[k] = R(out.K[k]);
  // every building: centre, size along x and z, kind, wall colour
  out.lots = lots.map((L, i) => [R(L.x), R(L.z), R(L.w), R(L.d), L.kind, (L.tint || 0xffffff).toString(16).padStart(6, '0'), L.r2 || '', L.ppw ? 1 : 0, R(L.nx), R(L.nz)]);
  // fences, as runs of panels
  out.fences = [];
  for (const key in ENV_FBUF) { const p = ENV_FBUF[key].p; let run = null;
    for (let i = 0; i < p.length; i += 12) { const x0 = p[i], z0 = p[i + 2], x1 = p[i + 3], z1 = p[i + 5];
      if (run && Math.hypot(run[3] - x0, run[4] - z0) < 0.02) { run[3] = x1; run[4] = z1 } else { run = [key, x0, z0, x1, z1]; out.fences.push(run) } } }
  out.fences = out.fences.map(r => [r[0], R(r[1]), R(r[2]), R(r[3]), R(r[4])]);
  for (const key in ENV_FENCE) { const im = await loadImg(ENV_FENCE[key].uri); I['fe:' + key] = whole(im, 120) }
  const add = o => { o.x = R(o.x); o.z = R(o.z); out.items.push(o) };
  // street furniture
  const atlas = await loadImg(FURN_ATLAS.uri);
  for (const k in FURN_ATLAS.cells) { const [cx, cy, cw, ch] = FURN_ATLAS.cells[k]; I['f:' + k] = Object.assign(cut(atlas, cx, cy, cw, ch, 112), { tw: R(FURN_H[k] * cw / ch), th: FURN_H[k] }) }
  for (const t in FI) FI[t].forEach((it, i) => add({ id: t + ':' + i, src: 'furn', v: t === 'wheeled' && i % 2 ? 'wheeledB' : t, x: it.x, z: it.z }));
  // signs and signals
  for (const k in ENV_SIGN) { const S = ENV_SIGN[k], im = await loadImg(S.uri); I['s:' + k] = Object.assign(whole(im, 120), { tw: R(S.w * ENV_SS), th: R(S.h * ENV_SS) }) }
  for (const k in ENV_SIGN_I) ENV_SIGN_I[k].forEach((it, i) => add({ id: k + ':' + i, src: 'sign', v: k, x: it.x, z: it.z }));
  ENV_BLADES.forEach((b, i) => add({ id: 's09:' + i, src: 'sign', v: 's09', x: b.x, z: b.z }));
  // trees: the crown, branch and trunk cards of a type put together as the game stands them
  for (let k = 0; k < TREE_TYPES.length; k++) { const T = TREE_TYPES[k], parts = [];
    for (const key of ['tcard', 'bcard', 'card']) if (T[key]) parts.push([T[key], await loadImg(T[key].uri)]);
    let x0 = 1e9, x1 = -1e9, y0 = 0, y1 = -1e9; for (const [C] of parts) { x0 = Math.min(x0, C.cx - C.w / 2); x1 = Math.max(x1, C.cx + C.w / 2); y1 = Math.max(y1, C.cy + C.h / 2); y0 = Math.min(y0, C.cy - C.h / 2) }
    const S = 60, c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * S); c.height = Math.ceil((y1 - y0) * S); const g = c.getContext('2d');
    for (const [C, im] of parts) g.drawImage(im, (C.cx - C.w / 2 - x0) * S, (y1 - C.cy - C.h / 2) * S, C.w * S, C.h * S);
    I['t:' + k] = Object.assign(whole(c, 128), { tw: R(x1 - x0), th: R(y1 - y0) }); }
  treeSpots.forEach(([x, z], i) => add({ id: 'tree:' + i, src: 'tree', v: 't' + treeType[i], x, z }));
  SHEET_TREES.forEach((t, i) => add({ id: 'ptree:' + i, src: 'ptree', v: 't' + t.k, x: t.x, z: t.z, size: Math.round(t.s * 100) }));
  // wall paintings: 1 is its own mesh, 2 to 7 are GRAFFITI_TOWN.walls
  out.murals = [];
  { const m = GRAFFITI, im = m.material.map.image, p = m.geometry.parameters;
    I['m:1'] = whole(im, 260, 0.8); out.murals.push({ n: 1, axis: 0, sign: -1, c: R(m.position.z + 0.04), a: R(m.position.x), w: R(p.width), h: R(p.height), yl: R(m.position.y - p.height / 2), flat: 1 });
    GRAFFITI_TOWN.paintings.forEach((W, k) => { const im = GRAFFITI_TOWN.walls[k].material.map.image, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      I['m:' + (k + 2)] = cut(im, Math.round(W[8] * iw), Math.round(W[9] * ih), Math.round((W[10] - W[8]) * iw), Math.round((W[11] - W[9]) * ih), 260, 0.8);
      out.murals.push({ n: k + 2, axis: W[0], sign: W[1], c: W[2], a: W[3], w: W[4], h: W[5], yl: W[6], yr: W[7] }); }); }
  // sticker pieces
  { const im = GRAFFITI_TOWN.mesh.material.map.image, sx = (im.naturalWidth || im.width) / ARG.GT_AW, sy = (im.naturalHeight || im.height) / ARG.GT_AH;
    ARG.GT_R.forEach((r, i) => { I['g:' + i] = Object.assign(cut(im, Math.round(r[0] * sx), Math.round(r[1] * sy), Math.round(r[2] * sx), Math.round(r[3] * sy), 96), { asp: R(r[2] / r[3]) }) });
    out.quads = GRAFFITI_TOWN.quads.map(q => { const [pi, axis, sign, c, a, y, w, h, tilt, mir] = q, x = axis === 0 ? a : c, z = axis === 0 ? c : a;
      return { pi, axis, sign, c, a, y, w, h, tilt, mir, x: R(x), z: R(z), hgt: R(y - surfaceY(axis === 0 ? a : c + sign * 0.1, axis === 0 ? c + sign * 0.1 : a)) } }); }
  // characters: the walkers, the board riders, the bike riders
  const mapOf = m => m && m.material && m.material.map && m.material.map.image;
  const person = (ch, m) => { let im = mapOf(m); if (!im || !im.width) im = charMat(ch, 0, 1).map.image; if (!I['c:' + ch]) I['c:' + ch] = whole(im, 96) };
  people.forEach(p => { person(p.ch, p.m); add({ id: 'walker:' + p.ch, src: 'walker', v: 'c' + p.ch, x: p.alongX ? p.s : p.fixed, z: p.alongX ? p.fixed : p.s }) });
  boarders.forEach(r => { person(r.ch, null); add({ id: 'boarder:' + r.ch, src: 'boarder', v: 'c' + r.ch, x: r.alongX ? r.s : r.fixed, z: r.alongX ? r.fixed : r.s }) });
  bikes.forEach(b => { const ch = b.m.userData.ch; person(ch, null); add({ id: 'biker:' + ch, src: 'biker', v: 'c' + ch, x: b.m.position.x, z: b.m.position.z }) });
  out.names = CH_CAST.map(c => c.name);
  // birds
  pigeons.forEach(b => { const im = mapOf(b.m) || birdMats[b.k].map.image; I['b:' + b.k] = whole(im, 80);
    const h = b.bh && b.bh.home; add({ id: 'bird:' + b.k, src: 'bird', v: 'b' + b.k, x: h ? h.x : b.x, z: h ? h.z : b.z, star: b.bh ? b.bh.id : '' }) });
  // the mice: one picture, and the area they keep to
  { const m = CEMETERY_MICE[0].m, im = mapOf(m);
    if (im) { const uv = m.geometry.attributes.uv, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; let u0 = 1, u1 = 0, v0 = 1, v1 = 0;
      for (let i = 0; i < uv.count; i++) { u0 = Math.min(u0, uv.getX(i)); u1 = Math.max(u1, uv.getX(i)); v0 = Math.min(v0, uv.getY(i)); v1 = Math.max(v1, uv.getY(i)) }
      const T = m.material.map, ox = T.offset.x, oy = T.offset.y, rx = T.repeat.x, ry = T.repeat.y; u0 = u0 * rx + ox; u1 = u1 * rx + ox; v0 = v0 * ry + oy; v1 = v1 * ry + oy;
      try { I['mouse'] = cut(im, Math.round(u0 * iw), Math.round((1 - v1) * ih), Math.max(8, Math.round((u1 - u0) * iw)), Math.max(8, Math.round((v1 - v0) * ih)), 80) } catch (e) { } }
    out.mice = { n: CEMETERY_MICE.length, x0: R(CEM_X0), x1: R(CEM_X1), z0: R(CEM_Z), z1: R(CEM_Z + 66) }; }
  add({ id: 'start', src: 'start', v: 'start', x: START.x, z: START.z });
  // chalk drawings on the ground, and the crosswalks (when the game has them as a list)
  if (globalThis.CHALK_DRAWINGS) out.chalk = { names: CHALK_DRAWINGS.names, list: CHALK_DRAWINGS.list.map(q => q.slice()) };
  if (globalThis.CROSSWALKS) out.cross = CROSSWALKS.map(c => ({ id: c.id, t: c.t, x: R(c.x), z: R(c.z), span: c.span, len: c.len, n: c.n }));
  return out;
}
