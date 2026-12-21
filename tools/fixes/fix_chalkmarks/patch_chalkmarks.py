# Owner (20 Dec): "put random chalk like lines and marks with chalk drawings" — loose chalk marks around his drawings: squiggles,
# zigzags, swirls, dashes, arrows, X's, circles, tally marks, dots and smudges, in the chalk colours of his sheet. DERIVED: drawn here
# with a grainy chalk stroke (his sheet has no loose marks); 2 to 4 next to each drawing, along the sidewalk for the sidewalk ones.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="  // ---- HOPSCOTCH: hot squares (fix_hop) ----"
assert s.count(a)==1
js=r'''  // ---- CHALK MARKS (fix_chalkmarks): loose chalk scribbles beside the drawings (DERIVED, drawn here in his chalk colours) ----
  {
    const T=128, NT=16, cv=document.createElement('canvas');cv.width=T*4;cv.height=T*4;const g=cv.getContext('2d');
    let sd=909;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
    const COLS=['#ffffff','#f29cc0','#8fc9ea','#f2d35c','#9fd18a','#f3a65c','#c7a6e8'];
    // a chalk stroke: grainy dabs along a path
    const stroke=(pts,col,wid)=>{g.fillStyle=col;for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],L=Math.hypot(bx-ax,by-ay),n=Math.ceil(L*1.6);
      for(let k=0;k<n;k++){const f=k/n,x=ax+(bx-ax)*f,y=ay+(by-ay)*f;for(let q=0;q<5;q++){if(rr()<0.15)continue;g.globalAlpha=0.6+rr()*0.4;
        g.fillRect(x+(rr()-0.5)*wid,y+(rr()-0.5)*wid,1.5+rr()*2.5,1.5+rr()*2.5)}}}g.globalAlpha=1};
    const curve=(f,n)=>{const p=[];for(let i=0;i<=n;i++)p.push(f(i/n));return p};
    for(let t=0;t<NT;t++){
      g.save();g.translate((t%4)*T,Math.floor(t/4)*T);const c=COLS[t%COLS.length],c2=COLS[(t*3+2)%COLS.length],w=10,m=14,S=T-2*m;
      switch(t){
        case 0:stroke(curve(f=>[m+f*S,T/2+Math.sin(f*Math.PI*4)*S*0.18],60),c,w);break;                                        // squiggle
        case 1:stroke(curve(f=>[m+f*S,T/2+((Math.floor(f*8)%2)?1:-1)*S*0.2*(1-Math.abs((f*8)%1*2-1))],60),c,w);break;           // zigzag
        case 2:stroke(curve(f=>{const a=f*Math.PI*6,r=f*S*0.45;return [T/2+Math.cos(a)*r,T/2+Math.sin(a)*r]},90),c,w);break;     // swirl
        case 3:for(let k=0;k<5;k++){const x=m+k*S/5;stroke([[x,T/2-2],[x+S/8,T/2+2]],c,w)}break;                                  // dashes
        case 4:stroke([[m,T/2],[T-m,T/2]],c,w);stroke([[T-m,T/2],[T-m-S*0.25,T/2-S*0.2]],c,w);stroke([[T-m,T/2],[T-m-S*0.25,T/2+S*0.2]],c,w);break;  // arrow
        case 5:stroke([[m+8,m+8],[T-m-8,T-m-8]],c,w);stroke([[T-m-8,m+8],[m+8,T-m-8]],c,w);break;                                 // X
        case 6:stroke(curve(f=>[T/2+Math.cos(f*Math.PI*2.1)*S*0.4,T/2+Math.sin(f*Math.PI*2.1)*S*0.38],70),c,w);break;            // circle
        case 7:for(let k=0;k<4;k++)stroke([[m+12+k*16,m+16],[m+12+k*16,T-m-16]],c,w);stroke([[m+4,T-m-24],[m+72,m+24]],c,w);break; // tally
        case 8:for(let k=0;k<14;k++){const x=m+rr()*S,y=m+rr()*S;stroke([[x,y],[x+3,y+2]],k%2?c:c2,w+2)}break;                   // dots
        case 9:{g.fillStyle=c;for(let k=0;k<900;k++){const a=rr()*Math.PI*2,r=Math.sqrt(rr())*S*0.42;g.globalAlpha=0.12+rr()*0.18;g.fillRect(T/2+Math.cos(a)*r*1.3,T/2+Math.sin(a)*r*0.6,2,2)}g.globalAlpha=1}break;  // smudge
        case 10:stroke(curve(f=>[m+f*S,T/2+Math.sin(f*Math.PI*2)*S*0.25],50),c,w);stroke(curve(f=>[m+f*S,T/2+12+Math.sin(f*Math.PI*2)*S*0.25],50),c2,w);break;  // double wave
        case 11:{const P=[];for(let k=0;k<=10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?S*0.18:S*0.45;P.push([T/2+Math.cos(a)*r,T/2+Math.sin(a)*r])}stroke(P,c,w)}break;  // star
        case 12:stroke(curve(f=>[m+f*S,T/2+(rr()-0.5)*10],30),c,w);break;                                                         // wobbly line
        case 13:stroke(curve(f=>{const a=f*Math.PI*2*3;return [m+f*S,T/2+Math.sin(a)*S*0.12-f*S*0.1]},60),c,w);stroke(curve(f=>{const a=f*Math.PI*2;return [T/2+Math.cos(a)*S*0.12,T/2+S*0.05+Math.sin(a)*S*0.12]},30),c2,w);break; // loops
        case 14:stroke(curve(f=>{const a=f*Math.PI;return [T/2+Math.cos(a)*S*0.45,T/2+S*0.2-Math.sin(a)*S*0.4]},40),c,w);stroke(curve(f=>{const a=f*Math.PI;return [T/2+Math.cos(a)*S*0.3,T/2+S*0.2-Math.sin(a)*S*0.26]},30),c2,w);break; // rainbow arcs
        case 15:stroke(curve(f=>[m+f*S*0.5,T-m-f*S],20),c,w);stroke(curve(f=>[m+S*0.5+f*S*0.5,m+f*S],20),c,w);break;               // a big V
      }
      g.restore();
    }
    const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;
    const MK=[];
    const ropeFree=(x,z,r)=>!(x+r>-110.6&&x-r<-104.6&&z+r>5.4&&z-r<8.3);
    const free=(x,z,r)=>{if(globalThis.CHALK_ON_ROAD&&CHALK_ON_ROAD(x,z,r))return false;for(const q of CK_Q)if(Math.hypot(q[1]-x,q[2]-z)<Math.max(q[4],q[5])/2+r*0.6)return false;for(const [tx,tz] of treeSpots)if(Math.hypot(tx-x,tz-z)<r+0.5)return false;
      for(const m of MK)if(Math.hypot(m[1]-x,m[2]-z)<r+m[4]/2)return false;return ropeFree(x,z,r)};
    for(const q of CK_Q){
      const [pi,cx,cz,up,w,h]=q, ux=Math.cos(up),uz=Math.sin(up), rx=-uz, rz=ux, R=Math.max(w,h)/2, n=2+Math.floor(rr()*3);
      for(let k=0;k<n;k++){
        const sz=0.45+rr()*0.6, side=rr()<0.5?-1:1, along=side*(R+0.15+rr()*0.8), across=(rr()-0.5)*Math.min(0.6,h*0.6);
        const x=cx+rx*along+ux*across, z=cz+rz*along+uz*across;
        if(!free(x,z,sz/2))continue;
        MK.push([Math.floor(rr()*NT),x,z,up+(rr()-0.5)*1.2,sz]);
      }
    }
    const pos=[],uv=[],idx=[];
    for(const [t,cx,cz,up,sz] of MK){
      const ux=Math.cos(up),uz=Math.sin(up),rx=-uz,rz=ux,b=pos.length/3,n=2, u0=(t%4)/4,v0=Math.floor(t/4)/4;
      for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const fu=i/n,fv=j/n,u=(fu-0.5)*sz,v=(fv-0.5)*sz,x=cx+u*rx+v*ux,z=cz+u*rz+v*uz;
        pos.push(x,H(x,z)+0.087,z);uv.push(u0+fu/4,1-(v0+(1-fv)/4))}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
    }
    const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));mg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mg.setIndex(idx);mg.computeBoundingSphere();
    const mm=new THREE.Mesh(mg,new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.95,alphaTest:0.03,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    mm.renderOrder=-1;mm.frustumCulled=false;mm.userData.seeFlat=true;scene.add(mm);
    globalThis.CHALK_MARKS={mesh:mm,list:MK};
  }
'''
s=s.replace(a,js+a)
open(dst,'w').write(s);print('chalk marks in:',dst)
