// ---- ART ENV: the street furniture is the owner's furniture sheet (4627199a), each drawing cut out 1:1 and stood on the pavement as a flat
// card that turns about the vertical to face the camera (the street signs' card method, envCardMat). One atlas texture for all kinds, one
// instanced mesh per kind. Places, counts and colliders are the ones chosen above; a kind's height is the old model's height (units of 1.4 m), except the lamp posts, now 4.3 to 4.6 units (6 to 6.4 m) against a 1.2 unit person.
// The enclosed white areas are tinted with colours already in the game (see agent_art_env/README.md); the ink lines are the sheet's own.
const FURN_ATLAS=/*FURN_ATLAS*/null;
const FURN_H={lampA:4.6,lampB:4.3,lampC:4.4,subway:2.04,rack:0.64,bike:0.72,meter:0.95,kiosk:1.3,trash:0.7,recycle:0.6,wheeled:0.71,wheeledB:0.71,wire:0.45,
  mailUS:0.9,mailArch:0.9,hydrant:0.55,news:0.85,free:0.92,crown:0.76,cone:0.55,barr:0.69,vent:2.2};
globalThis.FURN_CARDS={};
{
  const A=FURN_ATLAS, mat=envCardMat(false), M4=new THREE.Matrix4(), noBox=new THREE.Box3();
  new THREE.TextureLoader().load(A.uri,t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;mat.map=t;mat.needsUpdate=true;for(const k in FURN_CARDS)FURN_CARDS[k].visible=true});
  const lists={};
  for(const t in FI)FI[t].forEach((it,i)=>{const k=t==='wheeled'&&i%2?'wheeledB':t;(lists[k]=lists[k]||[]).push(it)});   // the sheet draws two wheeled bins: they alternate
  for(const k in lists){
    const C=A.cells[k]; if(!C)continue;
    const [cx,cy,cw,ch]=C, h=FURN_H[k], w=h*cw/ch, g=new THREE.PlaneGeometry(w,h).translate(0,h/2,0), uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(cx+uv.getX(i)*cw)/A.W,1-(cy+(1-uv.getY(i))*ch)/A.H);
    g.boundingBox=noBox.clone();                               // as the sign posts: no part in the occlusion fade
    const mesh=new THREE.InstancedMesh(g,mat,lists[k].length);
    lists[k].forEach((it,n)=>mesh.setMatrixAt(n,M4.makeTranslation(it.x,H(it.x,it.z)+SWALK_LIFT-0.01,it.z)));
    mesh.instanceMatrix.needsUpdate=true; mesh.frustumCulled=false; mesh.visible=false; scene.add(mesh); FURN_CARDS[k]=mesh;
  }
}
