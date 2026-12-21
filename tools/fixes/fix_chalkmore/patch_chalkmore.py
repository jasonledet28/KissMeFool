# Owner (20 Dec): "can we add more chalk drawings" — about 45 more of his chalk drawings, placed on the sidewalks of every street and
# avenue. His pixels only, same rules as the first set: never stretched (each keeps its sheet aspect), never recoloured, never mirrored.
# Sizes follow the first set's size for the same drawing (or about a unit across for the ones not used before). Placed by a fixed
# generator, clear of trees, street furniture, earlier chalk and the corners; turned so they read from the sidewalk.
# Then ("this lot area is too empty...put more chalk drawings") the school yard, front and back, gets about 30 more, a quarter bigger.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="  const pos=[], uv=[], idx=[];\n  for(const [pi,cx,cz,up,w,h,lift] of CK_Q){"
assert s.count(a)==1
js=r'''  // ---- MORE CHALK (fix_chalkmore): more of his drawings along the sidewalks ----
  {
    let sd=777;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
    const mix=()=>{const r=rr();return r<0.6?0.35+rr()*0.25:r<0.9?0.6+rr()*0.3:0.9+rr()*0.35};
    const size0=pi=>{const q=CK_Q.find(e=>e[0]===pi);if(q)return [q[4],q[5]];const R=CK_R[pi],k=1.0/Math.max(R[2],R[3]);return [R[2]*k,R[3]*k]};
    const size=pi=>{const [w,h]=size0(pi),m=mix();return [+(w*m).toFixed(3),+(h*m).toFixed(3)]};
    // owner: "no chalk drawings in street" — nothing may reach a roadway, even a corner of it
    const onRoad=(x,z,r)=>{for(const v of SZ)if(Math.abs(z-v)<RD_HALF_S+r+0.1&&x>WX0-1&&x<XE+1)return true;
      for(const v of AVE)if(Math.abs(x-v)<RD_HALF_A+r+0.1&&z>GZ0-RD_HALF_S-1&&z<GZ1+RD_HALF_S+1)return true;return false};
    globalThis.CHALK_ON_ROAD=onRoad;
    const clear=(x,z,r)=>{
      if(onRoad(x,z,r))return false;
      for(const [tx,tz] of treeSpots)if(Math.hypot(tx-x,tz-z)<r+0.7)return false;
      for(const t in FI)for(const o of FI[t])if(Math.hypot(o.x-x,o.z-z)<r+0.5)return false;
      for(const q of CK_Q)if(Math.hypot(q[1]-x,q[2]-z)<r+Math.max(q[4],q[5])/2+0.4)return false;
      return true};
    const picks=[];for(let pi=1;pi<CK_R.length;pi++)picks.push(pi);   // every drawing but the hopscotch (its hot squares and the rope game use the first ones)
    const SW=RD_HALF_S+SWALK_W/2, AW=RD_HALF_A+SWALK_W/2, ADD=[];
    let n=0;
    // street sidewalks: both sides of every street, in each block between the avenues
    for(let k=0;k<SZ.length;k++)for(const sg of [-1,1])for(let j=0;j<AVE.length-1;j++){
      const xa=AVE[j]+RD_HALF_A+3, xb=AVE[j+1]-RD_HALF_A-3;
      for(let t=0;t<2;t++){
        const pi=picks[(n*7+3)%picks.length];n++;
        const [w,h]=size(pi), r=Math.max(w,h)/2, x=xa+(0.2+0.6*rr())*(xb-xa), z=SZ[k]+sg*(SW+(rr()-0.5)*0.3);
        if(Math.max(w,h)>SWALK_W*0.85||!clear(x,z,r))continue;
        const up=(sg>0?Math.PI/2:-Math.PI/2)+(rr()-0.5)*0.6;   // its top away from the curb, a little turned
        const e=[pi,+x.toFixed(3),+z.toFixed(3),+up.toFixed(4),w,h,0.086];CK_Q.push(e);ADD.push(e);
      }
    }
    // avenue sidewalks
    for(let a=0;a<AVE.length-1;a++)for(const sg of [-1,1])for(let k=0;k<SZ.length-1;k++){
      const za=SZ[k]+RD_HALF_S+3, zb=SZ[k+1]-RD_HALF_S-3;
      const pi=picks[(n*7+3)%picks.length];n++;
      const [w,h]=size(pi), r=Math.max(w,h)/2, x=AVE[a]+sg*(AW+(rr()-0.5)*0.3), z=za+(0.2+0.6*rr())*(zb-za);
      if(Math.max(w,h)>SWALK_W*0.85||!clear(x,z,r))continue;
      const up=(sg>0?0:Math.PI)+(rr()-0.5)*0.6;
      const e=[pi,+x.toFixed(3),+z.toFixed(3),+up.toFixed(4),w,h,0.086];CK_Q.push(e);ADD.push(e);
    }
    // the school yard (owner: "this lot area is too empty...put more chalk drawings"): in front of the school and behind it, a little
    // bigger than on the sidewalks, clear of the hopscotch and the jump rope
    {const zf0=SZ[2]+RD_HALF_S+SWALK_W+FACE+0.6, zf1=SCH_Z0-1.0, zb0=SCH_Z1+1.0, zb1=SZ[3]-RD_HALF_S-SWALK_W-FACE-0.6, x0=ENV_SCH_GX0+1.2, x1=ENV_SCH_GX1-1.2;
     const ropeFree=(x,z,r)=>!(x+r>-110.6&&x-r<-104.6&&z+r>5.4&&z-r<8.3);
     let m=0;
     for(const [za,zb,cnt] of [[zf0,zf1,22],[zb0,zb1,18]]){
       const cols=Math.ceil(Math.sqrt(cnt*(x1-x0)/(zb-za))), rows=Math.ceil(cnt/cols);
       for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
         const pi=picks[(m*5+1)%picks.length];m++;
         let [w,h]=size(pi);const k=1.15;w*=k;h*=k;const rad=Math.max(w,h)/2;
         const x=x0+(c+0.15+0.7*rr())*(x1-x0)/cols, z=za+(r+0.15+0.7*rr())*(zb-za)/rows;
         if(!ropeFree(x,z,rad)||!clear(x,z,rad*0.8))continue;
         const up=rr()*Math.PI*2;
         const e=[pi,+x.toFixed(3),+z.toFixed(3),+up.toFixed(4),+w.toFixed(3),+h.toFixed(3),0.086];CK_Q.push(e);ADD.push(e);
       }
     }
    }
    {const small=pi=>{const [w,h]=size0(pi),m=0.28+rr()*0.25;return [+(w*m).toFixed(3),+(h*m).toFixed(3)]};let q=0;
     for(let k=0;k<SZ.length;k++)for(const sg of [-1,1])for(let j=0;j<AVE.length-1;j++){const xa=AVE[j]+RD_HALF_A+2, xb=AVE[j+1]-RD_HALF_A-2;
       for(let t=0;t<4;t++){const pi=picks[(q*11+5)%picks.length];q++;const [w,h]=small(pi),r=Math.max(w,h)/2,x=xa+rr()*(xb-xa),z=SZ[k]+sg*(SW+(rr()-0.5)*1.2);
         if(!clear(x,z,r))continue;const e=[pi,+x.toFixed(3),+z.toFixed(3),+((sg>0?Math.PI/2:-Math.PI/2)+(rr()-0.5)*1.4).toFixed(4),w,h,0.086];CK_Q.push(e);ADD.push(e)}}
     const zf0=SZ[2]+RD_HALF_S+SWALK_W+FACE+0.4, zb1=SZ[3]-RD_HALF_S-SWALK_W-FACE-0.4, x0=ENV_SCH_GX0+0.8, x1=ENV_SCH_GX1-0.8;
     for(let t=0;t<70;t++){const pi=picks[(q*11+5)%picks.length];q++;const [w,h]=small(pi),r=Math.max(w,h)/2,x=x0+rr()*(x1-x0);
       const z=rr()<0.55?zf0+rr()*(SCH_Z0-0.8-zf0):SCH_Z1+0.8+rr()*(zb1-SCH_Z1-0.8);
       if(x+r>-110.6&&x-r<-104.6&&z+r>5.4&&z-r<8.3)continue;if(!clear(x,z,r*0.6))continue;
       const e=[pi,+x.toFixed(3),+z.toFixed(3),+(rr()*Math.PI*2).toFixed(4),w,h,0.086];CK_Q.push(e);ADD.push(e)}
    }
    globalThis.CHALK_MORE=ADD;
  }
'''
s=s.replace(a,js+a)
open(dst,'w').write(s);print('more chalk in:',dst)
