# Owner (20 Dec, 23:00, screenshot of the corner of 7th Ave and Carroll St): "open this area to a small grass area that runs edge of map"
# The backdrop row of buildings north of Carroll Street and the row west of 7th Avenue are taken away. In their place a strip of grass,
# 8 units (about 11 m) deep, runs along the map's north and west edges, from the corner to the park's grass. His black iron fence (f01)
# stands along the strip's outer edge (owner, 23:11: "there should be a small sidewalk running along the fence"), so the town ends at a fence and grass, not at blank paper. The row south of 3rd St stays.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("const EDGE_LOTS=[], EDGE_PLOTS=[], EDGE_STATS={row:0,shop:0,back:0};",
    "const EDGE_LOTS=[], EDGE_PLOTS=[], EDGE_STATS={row:0,shop:0,back:0};\nconst EDGE_GRASS_D=8;   /* EDGE GRASS: the grass strip along the north and west edges, from the sidewalk out */")
rep("  return WX0+2;\n}","  if(z>PARK_ZN-EDGE_GRASS_D&&z<PARK_Z1)return WX0-EDGE_GRASS_D+0.6;   /* EDGE GRASS: the grass west of 7th Ave can be walked on */\n  return WX0+2;\n}")
rep("  edge('row', xW,PARK_XW,zN, 0, 1, AVE[1]-12,AVE[1]+12, {name:'garden',ground:'grass',fence:'f01'});",
    "  /* EDGE GRASS: no row north of Carroll St (owner: open it to grass) */")
rep("  edge('shop',zN,zS,xW,        1, 0, SZ[2]-10,SZ[2]+10,   {name:'spare', ground:'pave', fence:'f06'});",
    "  /* EDGE GRASS: no row west of 7th Ave (owner: open it to grass) */")
rep("   envRect('pave',xW,PARK_XW,zN,PARK_ZN,SWALK_LIFT); envRect('pave',xW,ENV_CEM_X0,PARK_Z1,zS,SWALK_LIFT); envRect('pave',xW,WX0,zN,zS,SWALK_LIFT);",
    "   envRect('pave',xW,ENV_CEM_X0,PARK_Z1,zS,SWALK_LIFT);\n"
    "   {const D=EDGE_GRASS_D; envRect('grass',WX0-D,PARK_XW,PARK_ZN-D,PARK_ZN,ENV_YARD_LIFT); envRect('grass',WX0-D,WX0,PARK_ZN,PARK_Z1,ENV_YARD_LIFT);\n    envRect('pave',WX0-D,PARK_XW,PARK_ZN-D,PARK_ZN-D+1.4,SWALK_LIFT); envRect('pave',WX0-D,WX0-D+1.4,PARK_ZN-D+1.4,PARK_Z1,SWALK_LIFT);}   /* EDGE GRASS: the strip, and a small sidewalk along the inside of the fence (owner, 23:11) */")
rep("envFenceSpan('f03',xf,CH_Z0,xf,zf);}",
    "envFenceSpan('f03',xf,CH_Z0,xf,zf);}\n"
    "  {const D=EDGE_GRASS_D; envFenceSpan('f01',WX0-D,PARK_ZN-D,PARK_XW,PARK_ZN-D); envFenceSpan('f01',WX0-D,PARK_ZN-D,WX0-D,PARK_Z1);   /* EDGE GRASS: his iron fence along the outer edge */\n"
    "   solids.push({x:(WX0-D+PARK_XW)/2,z:PARK_ZN-D-0.3,hx:(PARK_XW-WX0+D)/2,hz:0.3},{x:WX0-D-0.3,z:(PARK_ZN-D+PARK_Z1)/2,hx:0.3,hz:(PARK_Z1-PARK_ZN+D)/2});}")
open(dst,'w').write(s);print('edge grass:',dst)
