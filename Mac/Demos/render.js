// Orthographic studio for the same Three.js geometry in the viewer and on
// the printed sheet. Depth-buffered ink follows each silhouette as it turns.
globalThis.StudyRenderer=function(T){
 const models=StudyModels(T),library={}
 for(const [key,make] of Object.entries(models)){
  const root=make(),parts=[]
  root.updateMatrixWorld(true)
  let count=0,triangles=0
  root.traverse(o=>{
   if(!o.geometry)return
   const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
   const p=g.attributes.position.array,n=g.attributes.normal.array
   const index=g.index?.array||Uint32Array.from({length:p.length/3},(_,i)=>i)
   const color=o.material.color.getHex()
   const cloud=o.parent.name==='Cloud'?o.parent.position:null
   parts.push({o,feature:o.userData.ridgeFeature,cloud,eye:o.userData.eye||0,pen:o.userData.pen||0,p,n,index,x:new Float32Array(p.length),ink:color===0x2b211c,rim:o.parent.name==="Glasses",
    r:color>>16,g:(color>>8)&255,b:color&255})
   count+=p.length/3;triangles+=index.length/3
  })
  library[key]={root,parts,count,triangles,height:{mountain:231.4,pigeon:217,bloom:289}[key]}
 }
 let pixels,oldSize=0,depth,mask,raw,id
 const abs=Math.abs,min=Math.min,max=Math.max
 function draw(canvas,key,yaw=0,pitch=.1,weight=1,flat=true,motion=null){
  const {width:W,height:H}=canvas,ctx=canvas.getContext('2d')
  const model=library[key],fit=motion?.action==='jump'?.868:1
  const s=Math.min(W*.86,H*.84)*fit/model.height
  const animated=motion&&globalThis.CastMotion.sample(model,key,motion,yaw)
  if(oldSize!==W*H||pixels.width!==W){
   oldSize=W*H;pixels=ctx.createImageData(W,H)
   depth=new Float32Array(W*H);mask=new Uint8Array(W*H);id=new Int16Array(W*H);raw=new Uint8ClampedArray(W*H*4)
  }
  const dst=pixels.data
  depth.fill(-9999);dst.fill(0);mask.fill(0)
  const u=Math.cos(yaw),v=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
  const centerX=W*.5-(key==='bloom'?13:key==='pigeon'?-2:0)*u*s
  const centerY=H*.493+H*.42*(1-fit)*a
  for(const part of model.parts){
   const {n,x,index}=animated&&part.bend?part.bend:part,p=animated?part.moved:part.p
   // A small arc around the actual head keeps the near eye inside
   // the silhouette at profile, like the saved 8-view expressions.
   if(key==="pigeon"&&part.eye&&u<-.08)continue;const side=part.eye,eyeSlide=side*v<0?Math.pow(Math.max(0,1-1.8*Math.abs(u)),2):0
   const angle=key==="pigeon"&&side?-max(-.78,min(.78,Math.atan2(v,u))):eyeSlide*(key==='mountain'?.62:.47)*side
   // Set the far eye into the snow as the surface turns away.
   // This prevents the eyeball protruding past the far contour.
   const inset=key==="pigeon"&&side ? max(0,min(1,((side*v>0?.64:-.06)-u)*3.2)) : key==='mountain' && side ? max(0,min(1,((side*v>0 ? .58 : -.06)-u)*3.2)) : 0
   // Preserve the uneven snow hem as the elliptical mountain turns.
   // The tree and clouds remain on their drawn sides without popping.
   const hem=part.feature==='hem',tree=part.feature==='tree'
   const S=Math.hypot(u,.72*v),fixed=tree||part.cloud
   const cu=Math.cos(angle),sv=Math.sin(angle),squash=key==='mountain'?.72:1,mid=key==='mountain'?0:key==='bloom'?4:19
   const slide=key==='mountain'&&side&&u>0?-(side*v<0?3.7:1.2)*Math.sign(v)*4*u*u*v*v:0
   for(let i=0;i<p.length;i+=3){
    const xx=p[i]*cu+(p[i+2]-mid)*sv/squash,zz=mid+(p[i+2]-mid)*cu-p[i]*sv*squash-inset*6
    const z=hem?(zz+(.72*.72-1)*xx*u*v)/S:fixed?zz:zz*u-xx*v,y=p[i+1]-model.height*.5
    x[i]=centerX+(hem?xx*S:fixed?xx+(tree?39*(1-S):0):xx*u+zz*v+slide)*s
    x[i+1]=centerY+(z*b-y*a)*s
    x[i+2]=z*a+y*b
   }
   for(let i=0;i<index.length;i+=3){
    const A=index[i]*3,B=index[i+1]*3,C=index[i+2]*3
    const x0=x[A],x1=x[B],x2=x[C],y0=x[A+1],y1=x[B+1],y2=x[C+1]
    const l=max(0,Math.ceil(min(x0,x1,x2))),r=min(W-1,Math.floor(max(x0,x1,x2)))
    const t=max(0,Math.ceil(min(y0,y1,y2))),d=min(H-1,Math.floor(max(y0,y1,y2)))
    if(l>r||t>d)continue
    const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,det=dx*ey-dy*ex
    if(abs(det)<.00001)continue
    const du=ey/det,dv=-dy/det,z=x[A+2],za=x[B+2]-z,zb=x[C+2]-z
    const nx=n[A]+n[B]+n[C],ny=n[A+1]+n[B+1]+n[C+1],nz=n[A+2]+n[B+2]+n[C+2]
    const light=(-.49*(u*nx+v*nz)+.72*ny+.46*(nz*u-nx*v))/3
    const f=part.ink||flat?1:.825+.17*max(0,light)+.072*min(0,light)
    const red=part.r*(.16+f*.84),green=part.g*f,blue=part.b*f
    for(let py=t;py<=d;py++){
     let a0=((l-x0)*ey-(py-y0)*ex)/det,a1=(dx*(py-y0)-dy*(l-x0))/det
     for(let q=py*W+l,last=q+r-l;q<=last;q++,a0+=du,a1+=dv){
      if(a0<-.00005||a1<-.00005||a0+a1>1.00005)continue
      const z1=z+za*a0+zb*a1
      if(z1<depth[q])continue
      depth[q]=z1
      const j=q*4
      raw[j]=red;raw[j+1]=green;raw[j+2]=blue
      mask[q]=part.rim?3:part.ink?2:1;id[q]=part.pen
     }
    }
   }
  }
  const w=Math.max(1,Math.round(weight*s*model.height*.0057)),e=Math.max(1,Math.round(w*.72))
  const jumps=[-w,w,-w*W,w*W],diag=Math.max(1,Math.round(w*.71))
  jumps.push(diag*(W-1),diag*(W+1),-diag*(W+1),-diag*(W-1))
  const contrast=.041*model.height
  for(let i=w*W;i<(H-w)*W;i++){
   const j=i*4,m=mask[i]
   if(!m){
    if(weight===0)continue
    if(!mask[i+w]&&!mask[i-w]&&!mask[i-w*W]&&!mask[i+w*W]&&!mask[i+jumps[4]]&&!mask[i+jumps[5]]&&!mask[i+jumps[6]]&&!mask[i+jumps[7]])continue
    if(mask[i+w]===3||mask[i-w]===3||mask[i-w*W]===3||mask[i+w*W]===3||mask[i+jumps[4]]===3||mask[i+jumps[5]]===3||mask[i+jumps[6]]===3||mask[i+jumps[7]]===3)continue
    dst[j]=44;dst[j+1]=34;dst[j+2]=27;dst[j+3]=255;continue
   }
   const z=depth[i]
   let edge=0
   if(weight&&m===1){
    const step=Math.max(abs(z-depth[i+e]),abs(z-depth[i-e]),abs(z-depth[i+W*e]),abs(z-depth[i-W*e]))
    edge=min(1,max(0,(step-contrast*.64)/(contrast*.54)))
    const f=id[i];if(f===-2&&key==='pigeon')edge=0
    if(f&&(f!==id[i+e]||f!==id[i-e]||f!==id[i+W*e]||f!==id[i-W*e]))edge=1
    // Keep the temples, bridge and small smile at their drawn weight.
    if(f===-5&&(mask[i+e]>=2||mask[i-e]>=2||mask[i+W*e]>=2||mask[i-W*e]>=2))edge=0
    if(!mask[i+e]||!mask[i-e]||!mask[i+W*e]||!mask[i-W*e])edge=1
   }
   const f=1-edge
   dst[j]=raw[j]*f+44*edge;dst[j+1]=raw[j+1]*f+34*edge;dst[j+2]=raw[j+2]*f+27*edge;dst[j+3]=255
  }
  ctx.putImageData(pixels,0,0)
 }
 return {library,draw}
}
