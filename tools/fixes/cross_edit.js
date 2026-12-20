  for(const c of CROSSWALKS){const m=E.move[c.id];if(m){c.x=m[0];c.z=m[1]}const t=E.turn[c.id];if(t&&t!==c.t){c.t=t;c.span=t==='a'?2*RD_HALF_A:2*RD_HALF_S;c.n=t==='a'?8:5}}
  for(let i=CROSSWALKS.length-1;i>=0;i--)if(E.del.includes(CROSSWALKS[i].id))CROSSWALKS.splice(i,1);
  E.add.forEach((a,i)=>CROSSWALKS.push({id:'cw:new'+i,t:a.t,x:a.x,z:a.z,span:a.span||(a.t==='a'?2*RD_HALF_A:2*RD_HALF_S),len:a.len||1.8,n:a.n||(a.t==='a'?8:5)}));
