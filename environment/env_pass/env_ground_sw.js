// ---- ENV pass (sidewalks): the two sidewalks the grid lacked (north of Carroll, south of 3rd) and the corner squares west of 7th Ave,
// in the same sidewalk treatment (swRect). Street furniture that furnFill puts on these two sides now stands on paving.
swRect(WX0,XE,GZ0-RD_HALF_S-SWALK_W,GZ0-RD_HALF_S);
swRect(WX0,XE,GZ1+RD_HALF_S,GZ1+RD_HALF_S+SWALK_W);
for(let s=0;s<SZ.length;s++)for(const sg of [-1,1]){
  if((s===0&&sg<0)||(s===SZ.length-1&&sg>0))continue;   // those two are the full strips above
  const za=sg<0?SZ[s]-RD_HALF_S-SWALK_W:SZ[s]+RD_HALF_S;
  swRect(WX0,AVE[0]-RD_HALF_A,za,za+SWALK_W);
}
