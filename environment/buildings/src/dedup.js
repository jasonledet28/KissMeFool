  // art pass: each row front is one whole sheet building, the tile of its crown. Two neighbours never show the same building:
  // where two crowns in a row match, the second takes the nearest building that is not lower (so no side wall drops).
  {const wallH=q=>BS_MAN.t[FC_ROW_TILE(q)][5];
   for(const run of runs){ let prev=0; run.forEach((o,j)=>{ const bs=o.L.bs; let t=bs.crown.tid;
     if(t===prev){ const nxt=run[j+1]?run[j+1].L.bs.crown.tid:0, r=bsRng(BS_SEED*7+o.i*31+5), c=[];
       for(let q=1;q<=17;q++) if(q!==prev&&q!==nxt) c.push(q);
       const up=c.filter(q=>wallH(q)>=wallH(t)), pool=up.length?up:c;
       pool.sort((a,b)=>Math.abs(wallH(a)-wallH(t))-Math.abs(wallH(b)-wallH(t)));
       t=pool[Math.floor(r()*Math.min(3,pool.length))]; BS_STATS.swapped=(BS_STATS.swapped||0)+1; }
     bs.tile=t; prev=t; }); }}
  fcAssign(lots);
