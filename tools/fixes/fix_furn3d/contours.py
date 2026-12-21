# Measures his furniture drawings for the 3D build: the outer outline of each drawing (simplified), and for each outline point the
# colour of the drawing just inside its ink line (the side of the 3D piece takes that colour). Writes furn_contours.json.
import json, sys, numpy as np, cv2
from PIL import Image
cells=json.load(open(sys.argv[1]))['cells']; A=np.array(Image.open(sys.argv[2]).convert('RGBA'))
out={}
for k,(x,y,w,h) in cells.items():
    T=A[y:y+h,x:x+w]; al=(T[...,3]>110).astype(np.uint8)
    al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    cs,_=cv2.findContours(al,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    if not cs: continue
    areas=[cv2.contourArea(c) for c in cs]; amax=max(areas)
    L=T[...,0]*0.3+T[...,1]*0.59+T[...,2]*0.11
    polys=[]
    for c,a in zip(cs,areas):
        if a<amax*0.04 or a<60: continue
        ap=cv2.approxPolyDP(c,1.6,True)[:,0,:].astype(float)
        if len(ap)<3: continue
        # orientation: counter-clockwise in image coords (y down) -> inward normal = left of travel... compute per point
        n=len(ap); pts=[]; sgn=1 if cv2.contourArea(ap.astype(np.float32),oriented=True)>0 else -1
        for i in range(n):
            p0,p1,p2=ap[i-1],ap[i],ap[(i+1)%n]
            t=(p2-p0); t=t/ (np.linalg.norm(t)+1e-9)
            nrm=np.array([-t[1],t[0]])*sgn   # candidate inward
            # test which way is inside
            q=p1+nrm*3
            if not (0<=int(q[1])<h and 0<=int(q[0])<w and al[int(q[1]),int(q[0])]): nrm=-nrm
            col=None
            for d in range(3,14):
                q=p1+nrm*d; qx,qy=int(round(q[0])),int(round(q[1]))
                if not(0<=qx<w and 0<=qy<h) or not al[qy,qx]: break
                if L[qy,qx]>75: col=T[qy,qx,:3].tolist(); break
            if col is None: col=[40,40,40]
            # a corner: the outline turns sharply here
            a1=np.arctan2(*(p1-p0)[::-1]); a2=np.arctan2(*(p2-p1)[::-1]); turn=abs((a2-a1+np.pi)%(2*np.pi)-np.pi)
            pts.append([round(p1[0],1),round(p1[1],1),col[0],col[1],col[2],1 if turn>0.6 else 0])
        polys.append(pts)
    out[k]=dict(w=w,h=h,polys=polys)
    print(k,[len(p) for p in polys])
json.dump(out,open(sys.argv[3],'w'))
