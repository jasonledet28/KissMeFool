# Owner (20 Dec): "can you mark school on the map" — a label on his map over P.S. 112's block: a little red schoolhouse with a flag and
# the name, on a cream tag with an ink outline (DERIVED, drawn here; his map underneath is untouched). MAP_MARKS holds more marks later.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="  hc.clearRect(0,0,S,S);hc.drawImage(hudBase,0,0);\n"
assert s.count(a)==1
s=s.replace(a,a+r"""  for(const mk of MAP_MARKS)drawMapMark(mk);   // MAP MARKS: places labelled on his map
""")
js=r'''
// ---- MAP MARKS (fix_mapmarks): labels on his map ----
const MAP_MARKS=[{x:SCH_CX,z:SCH_CZ,label:'P.S. 112',icon:'school'}];
function drawMapMark(mk){
  const x=hudX(mk.x), y=hudZ(mk.z), k=HS, g=hc;
  g.save();g.font='bold '+Math.round(11*k)+'px Georgia, serif';
  const tw=g.measureText(mk.label).width, iw=16*k, pad=5*k, w=iw+tw+pad*3, h=20*k, x0=x-w/2, y0=y-h/2;
  g.fillStyle='#fcfaf4';g.strokeStyle='#1a1a1a';g.lineWidth=2*k;g.beginPath();
  if(g.roundRect)g.roundRect(x0,y0,w,h,6*k);else g.rect(x0,y0,w,h);g.fill();g.stroke();
  // the schoolhouse: a red front with a gable, a door, and a flag on a pole
  const ix=x0+pad, iy=y0+3*k, s=14*k;
  g.fillStyle='#c25b4a';g.beginPath();g.moveTo(ix,iy+s*0.45);g.lineTo(ix+s/2,iy+s*0.12);g.lineTo(ix+s,iy+s*0.45);g.lineTo(ix+s,iy+s);g.lineTo(ix,iy+s);g.closePath();g.fill();g.lineWidth=1.4*k;g.stroke();
  g.fillStyle='#f3e3c3';g.fillRect(ix+s*0.4,iy+s*0.65,s*0.2,s*0.35);g.strokeRect(ix+s*0.4,iy+s*0.65,s*0.2,s*0.35);
  g.beginPath();g.moveTo(ix+s/2,iy+s*0.12);g.lineTo(ix+s/2,iy-s*0.12);g.stroke();
  g.fillStyle='#4f6fa0';g.fillRect(ix+s/2,iy-s*0.12,s*0.3,s*0.16);
  g.fillStyle='#1a1a1a';g.textBaseline='middle';g.fillText(mk.label,x0+pad*2+iw,y0+h/2+0.5*k);
  g.restore();
}
'''
a="function drawMap(){"
assert s.count(a)==1
s=s.replace(a,js+a)
open(dst,'w').write(s);print('map marks in:',dst)
