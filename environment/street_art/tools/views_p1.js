const V=[]; const add=(name,t,o={})=>{if(t)V.push(Object.assign({name,t:[t[0]!==undefined?t[0]:t.x,t[1]!==undefined?t[1]:t.z],D:4,h:1.2,look:0.8,fov:40},o))};
const diag=t=>{const z=t.z!==undefined?t.z:t[1]; const zk=SZ.reduce((b,q)=>Math.abs(q-z)<Math.abs(b-z)?q:b); return [0.6,0.8*(Math.sign(zk-z)||1)]};
for(const t of ['lampA','lampB','lampC'])[0,3,7].forEach(i=>{const it=FI[t][i]; if(it)add('p1_'+t+'_'+i,it,{D:9,h:1.5,look:2.3,fov:45,side:diag(it)})});
for(const t of ['news','free','hydrant','cone','trash','recycle','wheeled','wire'])[0,1,2].forEach(i=>{const it=(FI[t]||[])[i]; if(it)add('p1_'+t+'_'+i,it,{D:3.2,h:1.0,look:0.5,side:diag(it)})});
const p=people.find(q=>q.m.visible); 
return V;
