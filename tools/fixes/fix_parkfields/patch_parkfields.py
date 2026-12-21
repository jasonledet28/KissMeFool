# Owner (20 Dec): "make the baseball field with the sand, give it bases, dugouts and pitching mound", "make a soccer field too",
# "make the basketball and a soccerball moveable by bumping into it".
#  - the two park ballfields: a sand infield, 3D bases and home plate, a raised pitching mound with its rubber, a dugout along each foul
#    line (wall, roof, bench) and a chain-link backstop behind home (his diamond-lattice fence drawing f07). PLACEHOLDER shapes otherwise,
#    in the game's flat colour + ink style;
#  - a soccer field on the park lawn: chalk lines (touchlines, halfway line, centre circle, boxes) and two goals with nets;
#  - the court's basketball (his drawing) and a soccer ball on the new field roll when the shoes bump into them, slow down, bounce off
#    the edges of their court or field; the basketball also bounces up a little when kicked.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
pre=r'''// ---- PARK FIELDS (fix_parkfields): sand infields, bases, mounds, dugouts, backstops; a soccer field ----
const infieldSandMat=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#e2c38f';g.fillRect(0,0,128,128);
  let sd=31;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};for(let i=0;i<1400;i++){g.fillStyle=rr()<0.6?'rgba(120,80,40,'+(0.08+rr()*0.18).toFixed(2)+')':'rgba(255,245,220,'+(0.2+rr()*0.3).toFixed(2)+')';g.fillRect(rr()*128,rr()*128,1.5,1.5)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,6);return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide})})();
// a flat-colour box with ink edges, sitting on the park ground
function fieldBox(w,h,d,x,z,y0,rot,col){const m=inkLine(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col})));m.position.set(x,y0+h/2,z);m.rotation.y=rot||0;scene.add(m);return m}
function ballField3D(hx,hz,first,second,third,f){
  const W=0xf8f4ea;
  for(const b of [first,second,third])fieldBox(0.7,0.1,0.7,b[0],b[1],parkY(b[0],b[1]),Math.PI/4,W);       // the bases
  {const sh=new THREE.Shape([[-0.45,0],[0.45,0],[0.45,0.45],[0,0.9],[-0.45,0.45]].map(([x,y])=>new THREE.Vector2(x,y)));   // home plate
   const g=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:false});g.rotateX(Math.PI/2);const m=inkLine(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:W})));
   m.rotation.y=Math.PI;m.position.set(hx,parkY(hx,hz)+0.065,hz+0.35);scene.add(m)}
  // the mound: a low sand dome with the white rubber on top
  const mx=hx, mz=hz-f*0.95, my=parkY(mx,mz);
  {const g=new THREE.CylinderGeometry(0.7,2.4,0.3,28,1);const m=inkLine(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xdcb985})));m.position.set(mx,my+0.15,mz);scene.add(m)}
  fieldBox(0.7,0.06,0.18,mx,mz,my+0.3,0,W);
  // a dugout along each foul line, outside it, behind first and third base
  for(const sg of [1,-1]){
    const al=[sg*Math.SQRT1_2,-Math.SQRT1_2], out=[sg*Math.SQRT1_2,Math.SQRT1_2], c=[hx+al[0]*7+out[0]*3.2,hz+al[1]*7+out[1]*3.2], rot=Math.atan2(-al[1],al[0]), y=parkY(c[0],c[1]);
    const ux=al[0],uz=al[1],nx=out[0],nz=out[1], P=(a,n)=>[c[0]+ux*a+nx*n,c[1]+uz*a+nz*n];
    const back=P(0,0.8);fieldBox(6,1.3,0.2,back[0],back[1],y,rot,0x9aa69a);                                  // the back wall
    for(const e of [-3,3]){const q=P(e,0.2);fieldBox(0.2,1.3,1.4,q[0],q[1],y,rot,0x9aa69a)}                    // the ends
    const roof=P(0,0.15);fieldBox(6.4,0.14,1.7,roof[0],roof[1],y+1.3,rot,0x4f6b5a);                          // the roof
    const bench=P(0,0.45);fieldBox(5.4,0.4,0.4,bench[0],bench[1],y,rot,0xb5874f);                            // the bench
    for(const e of [-3,3]){const q=P(e,0.2);solids.push({x:q[0],z:q[1],r:0.35})}const bq=P(0,0.7);solids.push({x:bq[0],z:bq[1],r:0.5});
  }
  // the backstop behind home: three panels of his diamond-lattice fence
  if(typeof ENV_FENCE!=='undefined'&&ENV_FENCE.f07){const F=ENV_FENCE.f07, tex=new THREE.TextureLoader().load(F.uri), H2=1.8, Wd=4;
    for(const [ang,dist] of [[-0.75,4.2],[0,4.6],[0.75,4.2]]){const x=hx+Math.sin(ang)*dist, z=hz+Math.cos(ang)*dist;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(Wd,H2).translate(0,H2/2,0),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.25,side:THREE.DoubleSide}));
      m.position.set(x,parkY(x,z),z);m.rotation.y=ang;scene.add(m);solids.push({x,z,r:0.3})}}
}
// a soccer field on the lawn, long side north-south: chalk lines and two goals with nets
const SOCCER_FIELD={cx:118+PARK_DX*0, cz:-74, hl:15, hw:9};
function soccerField(F){
  const {cx,cz,hl,hw}=F, L=PARK_LIFT+0.02;
  const chalk=(pts,closed)=>{const d=densify(pts,closed,1),pos=[];for(let i=0;i<(closed?d.length:d.length-1);i++){const a=d[i],b=d[(i+1)%d.length];
      for(const o of [-0.05,0,0.05])pos.push(a[0]+o,H(a[0],a[1])+L,a[1],b[0]+o,H(b[0],b[1])+L,b[1])}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xfbf8f0})))};
  chalk([[cx-hw,cz-hl],[cx+hw,cz-hl],[cx+hw,cz+hl],[cx-hw,cz+hl]],true);chalk([[cx-hw,cz],[cx+hw,cz]]);
  const circ=[];for(let t=0;t<Math.PI*2;t+=0.15)circ.push([cx+Math.cos(t)*2.8,cz+Math.sin(t)*2.8]);chalk(circ,true);
  for(const sg of [-1,1]){const ez=cz+sg*hl;chalk([[cx-5,ez],[cx-5,ez-sg*4.2],[cx+5,ez-sg*4.2],[cx+5,ez]]);chalk([[cx-2.4,ez],[cx-2.4,ez-sg*1.6],[cx+2.4,ez-sg*1.6],[cx+2.4,ez]]);
    // the goal: two posts and a crossbar, a net behind
    const gy=parkY(cx,ez);for(const x of [cx-1.8,cx+1.8])fieldBox(0.12,1.25,0.12,x,ez,gy,0,0xfbf8f0);fieldBox(3.72,0.12,0.12,cx,ez,gy+1.19,0,0xfbf8f0);
    const nt=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.strokeStyle='rgba(40,40,40,0.75)';g.lineWidth=1.5;for(let x=0;x<=128;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,64);g.stroke()}for(let y=0;y<=64;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(128,y);g.stroke()}return new THREE.CanvasTexture(c)})();
    const nm=new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide,depthWrite:false});
    const back=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.2).translate(0,0.6,0),nm);back.position.set(cx,gy,ez+sg*1.0);scene.add(back);
    for(const x of [cx-1.8,cx+1.8]){const sd=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.2).translate(0,0.6,0),nm);sd.position.set(x,gy,ez+sg*0.5);sd.rotation.y=Math.PI/2;scene.add(sd)}
    for(const x of [cx-1.8,cx+1.8])solids.push({x,z:ez,r:0.1});
  }
  parkClear.push({x0:cx-hw-2,x1:cx+hw+2,z0:cz-hl-2,z1:cz+hl+2});
}
'''
rep("function ballField(hx,hz){",pre+"function ballField(hx,hz){")
rep("  parkShape([[hx,hz+2.5],[first[0]+2.5,first[1]],[second[0],second[1]-2.5],[third[0]-2.5,third[1]]],dirtMat);",
    "  parkShape([[hx,hz+2.5],[first[0]+2.5,first[1]],[second[0],second[1]-2.5],[third[0]-2.5,third[1]]],infieldSandMat);   // PARK FIELDS: a sand infield")
rep("  groundLifts.push({x0:hx-R-1,x1:hx+R+1,z0:hz-R-1,z1:hz+1,lift:PARK_LIFT});\n}",
    "  groundLifts.push({x0:hx-R-1,x1:hx+R+1,z0:hz-R-1,z1:hz+1,lift:PARK_LIFT});\n  ballField3D(hx,hz,first,second,third,f);\n}")
rep("ballField(100+PARK_DX,104);\n","ballField(100+PARK_DX,104);\nsoccerField(SOCCER_FIELD);   // PARK FIELDS\n")
# the balls you can bump: at the missions slot (MH is there)
balls=r'''// ---- KICK BALLS (fix_parkfields): the court's basketball (his drawing) and a soccer ball on the park field roll when bumped ----
(function kickBalls(){
  const B=[];
  // the basketball: his ball card, re-centred so it can spin as it rolls; it faces the camera
  {const C=BB_CARDS.ball;bbBall.geometry=new THREE.PlaneGeometry(C.w,C.h);const x=BBC.cx-2.6,z=2.2;
   B.push({m:bbBall,x,z,vx:0,vz:0,r:Math.max(C.w,C.h)/2,hy:C.h/2,b:{x0:BBX0-1,x1:BBX1+1,z0:-BBC.hw-1,z1:BBC.hw+1},card:true,bounce:0,vy:0,y:0})}
  // the soccer ball: a sphere with a patched pattern and an ink rim (PLACEHOLDER, drawn here)
  {const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#fbf8f0';g.fillRect(0,0,256,128);g.fillStyle='#1a1a1a';
   for(let i=0;i<12;i++){const x=(i%6)*44+(Math.floor(i/6)?22:0)+10,y=Math.floor(i/6)*64+30;g.beginPath();for(let k=0;k<5;k++){const a=k*Math.PI*2/5-Math.PI/2;g.lineTo(x+Math.cos(a)*11,y+Math.sin(a)*11)}g.closePath();g.fill()}
   const r=0.2,m=inkLine(new THREE.Mesh(new THREE.SphereGeometry(r,18,12),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})));const F=SOCCER_FIELD,x=F.cx,z=F.cz;
   m.position.set(x,surfaceY(x,z)+r,z);m.userData.seeFlat=true;scene.add(m);
   B.push({m,x,z,vx:0,vz:0,r,hy:r,b:{x0:F.cx-F.hw-2,x1:F.cx+F.hw+2,z0:F.cz-F.hl-2.5,z1:F.cz+F.hl+2.5},card:false,y:0,vy:0})}
  let lx=P.x,lz=P.z;const ax=new THREE.Vector3(),q=new THREE.Quaternion();
  MH.onStep((dt)=>{
    if(INTERIOR.on){lx=P.x;lz=P.z;return}
    const pvx=(P.x-lx)/Math.max(dt,1e-3), pvz=(P.z-lz)/Math.max(dt,1e-3);lx=P.x;lz=P.z;
    for(const o of B){
      const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz);
      if(d<o.r+0.14&&P.y-BALL_R<surfaceY(o.x,o.z)+o.hy*2){const sp=Math.hypot(pvx,pvz);if(sp>0.2&&d>1e-4){const k=sp*1.7+1.2;o.vx=dx/d*k+pvx*0.3;o.vz=dz/d*k+pvz*0.3;if(o.card){o.vy=2.2}}
        const push=o.r+0.14-d;if(d>1e-4){o.x+=dx/d*push;o.z+=dz/d*push}}
      const v=Math.hypot(o.vx,o.vz);if(v>9){o.vx*=9/v;o.vz*=9/v}
      o.x+=o.vx*dt;o.z+=o.vz*dt;const fr=Math.exp(-1.3*dt);o.vx*=fr;o.vz*=fr;
      if(o.x<o.b.x0){o.x=o.b.x0;o.vx=Math.abs(o.vx)*0.6}if(o.x>o.b.x1){o.x=o.b.x1;o.vx=-Math.abs(o.vx)*0.6}
      if(o.z<o.b.z0){o.z=o.b.z0;o.vz=Math.abs(o.vz)*0.6}if(o.z>o.b.z1){o.z=o.b.z1;o.vz=-Math.abs(o.vz)*0.6}
      if(o.card){o.vy-=9*dt;o.y+=o.vy*dt;if(o.y<0){o.y=0;o.vy=o.vy<-0.8?-o.vy*0.5:0}}
      const gy=surfaceY(o.x,o.z);o.m.position.set(o.x,gy+o.hy+(o.y||0)+0.01,o.z);
      const dist=Math.hypot(o.vx,o.vz)*dt;
      if(o.card){o.m.rotation.set(0,Math.atan2(cam.position.x-o.x,cam.position.z-o.z),0);o.spin=(o.spin||0)-dist/o.r*Math.sign(o.vx||1);o.m.rotateZ(o.spin)}
      else if(dist>1e-5){ax.set(o.vz,0,-o.vx).normalize();q.setFromAxisAngle(ax,dist/o.r);o.m.quaternion.premultiply(q)}
    }
  });
  globalThis.KICK_BALLS=B;
})();
'''
rep("/*MISSION_SLOT*/",balls+"/*MISSION_SLOT*/")
# owner: "don't need this sign" (the Prospect Park sign over the basketball court)
rep("sign('Prospect Park',112+PARK_DX,H(112+PARK_DX,0)+5,0);","/* the Prospect Park sign: removed (owner) */")
open(dst,'w').write(s);print('park fields in:',dst)
