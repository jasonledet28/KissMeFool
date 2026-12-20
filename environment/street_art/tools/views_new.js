const V=[]; const add=(name,t,o={})=>{if(t)V.push(Object.assign({name,t:[t[0]!==undefined?t[0]:t.x,t[1]!==undefined?t[1]:t.z],D:4,h:1.2,look:0.8,fov:40},o))};
const i1=treeType.indexOf(1), i1b=treeType.indexOf(1,i1+40);
add('guard_a',treeSpots[i1],{D:3.2,h:1.0,look:0.6}); add('guard_b',treeSpots[i1b],{D:5,h:1.4,look:1.2,side:[0.7,0.7*Math.sign(SZ.reduce((b,q)=>Math.abs(q-treeSpots[i1b][1])<Math.abs(b-treeSpots[i1b][1])?q:b)-treeSpots[i1b][1])]});
add('cemfence_a',[CEM_X0+20,CEM_Z],{D:5,h:1.2,look:0.6,side:[0,-1]});
add('cemfence_b',[CEM_X0,CEM_Z+30],{D:6,h:1.3,look:0.5,side:[-1,0]});
add('cemfence_gate',[CEM_CX,CEM_Z],{D:12,h:1.6,look:2.0,side:[0,-1],fov:55});
add('cem_inside',[CEM_X0+20,CEM_Z+26],{D:6,h:1.4,look:0.6,side:[0,-1]});
add('cem_mauso',[CEM_X0+10,CEM_Z+9],{D:6,h:1.4,look:1.2,side:[0,-1]});
add('hoop_front',[BBX0,0],{D:7,h:1.5,look:1.8,side:[1,0.1]});
add('hoop_side',[BBX0,0],{D:7,h:1.5,look:1.8,side:[0.1,1]});
add('hoop_back',[BBX1,0],{D:7,h:1.5,look:1.8,side:[1,0.2]});
add('ball',[BBC.cx-2.6,2.2],{D:1.6,h:0.5,look:0.1,side:[0,1]});
for(const k of Object.keys(ENV_SIGN_I)) add('sign_'+k,ENV_SIGN_I[k][Math.min(2,ENV_SIGN_I[k].length-1)],{D:5,h:1.4,look:1.5});
add('sign_s09',ENV_BLADES[4],{D:5,h:1.4,look:1.5}); add('sign_s09b',ENV_BLADES[11],{D:4,h:1.6,look:1.7,side:[0.7,0.7]});
add('junction_8_mont',[AVE[1],SZ[2]],{D:17,h:4.5,look:0,side:[-1,0],fov:55});
add('junction_ppw_1st',[AVE[2],SZ[3]],{D:17,h:4.5,look:0,side:[-1,0],fov:55});
add('junction_7_garf',[AVE[0],SZ[1]],{D:15,h:3.5,look:0.5,side:[0.7,0.7],fov:55});
add('street_garfield',[AVE[0]+40,SZ[1]],{D:0.1,h:1.5,look:1.5,side:[-1,0],fov:60,ax:-14});
// second and third places for the furniture kinds
for(const t of Object.keys(FI)){const L=FI[t]; const tall=/lamp|subway|vent/.test(t); [1,2].forEach(i=>{if(L[i])add('furn2_'+t+'_'+i,L[i],tall?{D:7,h:1.6,look:1.9}:{D:3.2,h:1.0,look:0.5})});}
// slope check: lamps and bins on the steepest street stretch
return V;
