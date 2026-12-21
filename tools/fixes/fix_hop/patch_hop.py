# Owner: "when you jump on each square lets intensify the square's outline and number....it fades back to normal after 20 seconds in the
# hot state". Landing a jump on a hopscotch square makes that square's chalk (its outline and its number) brighter, more vivid and bolder.
# It stays hot 20 seconds, then fades back over 2 seconds. His drawing is not changed: a second layer of the same pixels goes over it.
# The squares are 1, 2, 3, 4, 6, 7, 8 as he drew them (his drawing has no 5).
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
anchor="globalThis.CHALK_DRAWINGS={mesh,list:CK_Q,names:["
i=s.index(anchor); j=s.index('\n',i)+1
js=r'''
  // ---- HOPSCOTCH: hot squares (fix_hop) ----
  {
    const HQ=[[118,368,292,368,305,505,100,505],[38,258,235,255,228,372,12,378],[218,252,415,242,432,368,222,372],[135,190,305,182,312,262,130,268],
              [232,92,408,85,418,195,228,192],[45,100,238,98,232,198,35,200],[110,0,335,0,340,100,105,105]];   // squares 1,2,3,4,6,7,8: corners in his drawing's pixels
    const HN=[1,2,3,4,6,7,8], HOT_T=20, FADE_T=2, R=CK_R[0], inst=CK_Q.filter(q=>q[0]===0).slice(0,4);
    const hot=new Float32Array(32), timer=new Float32Array(32);
    const inQ=(q,x,y)=>{let sg=0;for(let k=0;k<4;k++){const ax=q[2*k],ay=q[2*k+1],bx=q[(2*k+2)%8],by=q[(2*k+3)%8];const c=(bx-ax)*(y-ay)-(by-ay)*(x-ax);if(c!==0){if(sg===0)sg=Math.sign(c);else if(Math.sign(c)!==sg)return false}}return true};
    const pos=[],uv=[],ids=[],idx=[];
    inst.forEach(([pi,cx,cz,up,w,h,lift],n)=>{
      const ux=Math.cos(up),uz=Math.sin(up),rx=-uz,rz=ux, nu=Math.max(2,Math.ceil(w/0.25)), nv=Math.max(2,Math.ceil(h/0.25)), b=pos.length/3;
      for(let jj=0;jj<=nv;jj++)for(let ii=0;ii<=nu;ii++){
        const fu=ii/nu,fv=jj/nv,u=(fu-0.5)*w,v=(fv-0.5)*h,x=cx+u*rx+v*ux,z=cz+u*rz+v*uz;
        pos.push(x,H(x,z)+lift+0.004,z);uv.push((R[0]+fu*R[2])/CK_AW,1-(R[1]+(1-fv)*R[3])/CK_AH);ids.push(n);
      }
      for(let jj=0;jj<nv;jj++)for(let ii=0;ii<nu;ii++){const a=b+jj*(nu+1)+ii;idx.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2)}
    });
    if(inst.length){
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setAttribute('hopId',new THREE.Float32BufferAttribute(ids,1));g.setIndex(idx);
      const quads=[];HQ.forEach(q=>{for(let k=0;k<4;k++)quads.push(new THREE.Vector2(q[2*k],q[2*k+1]))});
      const hm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
        uniforms:{map:{value:null},hot:{value:hot},quads:{value:quads},crop:{value:new THREE.Vector4(R[0],R[1],CK_AW,CK_AH)}},
        vertexShader:'attribute float hopId;varying vec2 vUv;varying float vId;void main(){vUv=uv;vId=hopId;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader:`uniform sampler2D map;uniform float hot[32];uniform vec2 quads[28];uniform vec4 crop;varying vec2 vUv;varying float vId;
          float cr(vec2 a,vec2 b,vec2 p){return (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);}
          bool inq(int k,vec2 p){vec2 a,b,c,d;for(int i=0;i<7;i++){if(i==k){a=quads[i*4];b=quads[i*4+1];c=quads[i*4+2];d=quads[i*4+3];}}
            float s1=cr(a,b,p),s2=cr(b,c,p),s3=cr(c,d,p),s4=cr(d,a,p);return (s1>=0.0&&s2>=0.0&&s3>=0.0&&s4>=0.0)||(s1<=0.0&&s2<=0.0&&s3<=0.0&&s4<=0.0);}
          void main(){
            vec2 px=vec2(vUv.x*crop.z-crop.x,(1.0-vUv.y)*crop.w-crop.y);
            float h=0.0;int id=int(vId+0.5);
            for(int k=0;k<7;k++){if(inq(k,px)){for(int i=0;i<32;i++){if(i==id*7+k)h=max(h,hot[i]);}}}
            if(h<=0.001)discard;
            vec2 t=vec2(1.0/crop.z,1.0/crop.w)*1.6;vec4 best=vec4(0.0);float bl=0.0;
            for(int i=0;i<9;i++){vec2 o=vec2(float(i-3*(i/3))-1.0,float(i/3)-1.0);vec4 c=texture2D(map,vUv+o*t);
              float l=dot(c.rgb,vec3(0.299,0.587,0.114))*c.a;if(l>bl){bl=l;best=c;}}
            if(bl<0.38)discard;                                  // only the chalk lines and numbers, not the dark board
            float l=dot(best.rgb,vec3(0.299,0.587,0.114));
            vec3 v=clamp(vec3(l)+(best.rgb-vec3(l))*2.1,0.0,1.0)*1.22+0.04;   // more vivid, brighter
            gl_FragColor=vec4(clamp(v,0.0,1.0),h*smoothstep(0.38,0.5,bl));
          }`});
      const hmesh=new THREE.Mesh(g,hm);hmesh.renderOrder=0;hmesh.frustumCulled=false;scene.add(hmesh);
      let wasGround=true;
      globalThis.HOP={inst,hot,timer,mesh:hmesh};
      globalThis.hopFrame=dt=>{
        if(!hm.uniforms.map.value&&mesh.material.map)hm.uniforms.map.value=mesh.material.map;
        if(P.grounded&&!wasGround){                              // landed a jump: which square of which hopscotch
          inst.forEach(([pi,cx,cz,up,w,hh],n)=>{
            const ux=Math.cos(up),uz=Math.sin(up),rx=-uz,rz=ux,dx=P.x-cx,dz=P.z-cz;
            const fu=(dx*rx+dz*rz)/w+0.5, fv=(dx*ux+dz*uz)/hh+0.5;
            if(fu<0||fu>1||fv<0||fv>1)return;
            const x=fu*R[2], y=(1-fv)*R[3];
            HQ.forEach((q,k)=>{if(inQ(q,x,y))timer[n*7+k]=HOT_T+FADE_T});
          });
        }
        wasGround=P.grounded;
        for(let i=0;i<32;i++){if(timer[i]>0)timer[i]=Math.max(0,timer[i]-dt);hot[i]=Math.min(1,timer[i]/FADE_T)}
      };
    }
  }
'''
s=s[:j]+js+s[j:]
a='  seeFrame(dt);   // SEE-THROUGH'
assert s.count(a)==1
s=s.replace(a,'  if(globalThis.hopFrame)hopFrame(dt);   // HOPSCOTCH\n'+a)
open(dst,'w').write(s); print('hopscotch hot squares in:',dst)
