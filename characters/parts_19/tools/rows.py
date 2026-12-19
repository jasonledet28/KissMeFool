#!/usr/bin/env python3
"""row profile of the ink in a sheet box: per row, ink extent and count (to find leg/foot split rows)"""
import sys; sys.path.insert(0,'/tmp/map/agent_parts2/tools'); import lib, numpy as np
x0,y0,x1,y1=map(int,sys.argv[1:5])
m=lib.INK[y0:y1+1,x0:x1+1]&(lib.G[y0:y1+1,x0:x1+1]<150)
for r in range(m.shape[0]):
    xs=np.nonzero(m[r])[0]
    print(y0+r, ''.join('#' if v else '.' for v in m[r]), (xs.min()+x0,xs.max()+x0) if len(xs) else '')
