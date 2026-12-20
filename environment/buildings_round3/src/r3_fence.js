  // art pass round 3: each open plot is fenced along its sidewalk with one of the sheet's panels, open 3 units wide in the middle;
  // the same iron fence closes the park's grass at the east end of the row north of Carroll Street
  for(const p of EDGE_PLOTS){
    if(p.alongZ){const m=(p.z0+p.z1)/2; envFenceSpan(p.fence,p.street,p.z0,p.street,m-1.5); envFenceSpan(p.fence,p.street,m+1.5,p.street,p.z1);}
    else{const m=(p.x0+p.x1)/2; envFenceSpan(p.fence,p.x0,p.street,m-1.5,p.street); envFenceSpan(p.fence,m+1.5,p.street,p.x1,p.street);}
  }
  envFenceSpan('f01',PARK_XW,PARK_ZN-FACE-ROW_D,PARK_XW,PARK_ZN-FACE-ROW_D-30);
