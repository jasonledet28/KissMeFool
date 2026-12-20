  // art pass round 3: the areaway band in front of the three edge rows, and the ground of the three open plots
  {const xW=WX0-FACE, zN=PARK_ZN-FACE, zS=PARK_Z1+FACE;
   envRect('pave',xW,PARK_XW,zN,PARK_ZN,SWALK_LIFT); envRect('pave',xW,ENV_CEM_X0,PARK_Z1,zS,SWALK_LIFT); envRect('pave',xW,WX0,zN,zS,SWALK_LIFT);
   for(const p of EDGE_PLOTS) envRect(p.ground,p.x0,p.x1,p.z0,p.z1,p.ground==='grass'?ENV_YARD_LIFT:SWALK_LIFT);}
