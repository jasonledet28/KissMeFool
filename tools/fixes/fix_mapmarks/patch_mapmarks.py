# Owner (20 Dec): "can you mark school on the map" — a label on his map over P.S. 112's block: a little red schoolhouse with a flag and
# the name, on a cream tag with an ink outline (DERIVED, drawn here; his map underneath is untouched). MAP_MARKS holds more marks later.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="  hc.clearRect(0,0,S,S);hc.drawImage(hudBase,0,0);\n"
assert s.count(a)==1
s=s.replace(a,a+r"""  for(const mk of MAP_MARKS.concat((typeof FI!=='undefined'&&FI.subway||[]).map(o=>({x:o.x,z:o.z,label:'Subway',icon:'subway'}))))drawMapMark(mk);   // MAP MARKS: places labelled on his map; owner: \"mark subways on the map\"
""")
js=r'''
// ---- MAP MARKS (fix_mapmarks): labels on his map ----
const MAP_MARKS=[{x:SCH_CX,z:SCH_CZ,label:'P.S. 112',icon:'school'},{at:()=>typeof TREEHOUSE!=='undefined'&&TREEHOUSE.pit,label:'Home',icon:'tree'}];   // owner: "mark treehouse on map"
function drawMapMark(mk){
  let mx=mk.x,mz=mk.z;if(mk.at){const p=mk.at();if(!p)return;mx=p[0];mz=p[1]}
  const x=hudX(mx), y=hudZ(mz), k=HS*0.6, g=hc;   // owner: the marker was too big
  g.save();g.font='bold '+Math.round(11*k)+'px Georgia, serif';
  const tw=g.measureText(mk.label).width, iw=16*k, pad=5*k, w=iw+tw+pad*3, h=20*k, x0=x-w/2, y0=y-h/2;
  g.fillStyle='#fcfaf4';g.strokeStyle='#1a1a1a';g.lineWidth=2*k;g.beginPath();
  if(g.roundRect)g.roundRect(x0,y0,w,h,6*k);else g.rect(x0,y0,w,h);g.fill();g.stroke();
  const ix=x0+pad, iy=y0+3*k, s=14*k;
  if(mk.icon==='subway'){   // the subway: a green entrance sign with white stairs going down
    g.fillStyle='#3f6b4a';g.lineWidth=1.4*k;if(g.roundRect){g.beginPath();g.roundRect(ix,iy,s,s,3*k);g.fill();g.stroke()}else{g.fillRect(ix,iy,s,s);g.strokeRect(ix,iy,s,s)}
    g.strokeStyle='#fcfaf4';g.lineWidth=1.6*k;g.beginPath();g.moveTo(ix+s*0.18,iy+s*0.28);
    for(let q=0;q<3;q++){g.lineTo(ix+s*(0.18+0.21*(q+1)),iy+s*(0.28+0.21*q));g.lineTo(ix+s*(0.18+0.21*(q+1)),iy+s*(0.28+0.21*(q+1)))}
    g.stroke();g.strokeStyle='#1a1a1a';
  } else   if(mk.icon==='tree'){   // the treehouse: a green crown, a trunk, and a little brown house in the branches
    g.fillStyle='#7d9459';g.beginPath();g.arc(ix+s/2,iy+s*0.35,s*0.42,0,7);g.fill();g.lineWidth=1.4*k;g.stroke();
    g.fillStyle='#8a5a33';g.fillRect(ix+s*0.44,iy+s*0.55,s*0.12,s*0.45);g.strokeRect(ix+s*0.44,iy+s*0.55,s*0.12,s*0.45);
    g.fillStyle='#c98f5a';g.fillRect(ix+s*0.3,iy+s*0.3,s*0.4,s*0.3);g.strokeRect(ix+s*0.3,iy+s*0.3,s*0.4,s*0.3);
    g.fillStyle='#c25b4a';g.beginPath();g.moveTo(ix+s*0.24,iy+s*0.32);g.lineTo(ix+s/2,iy+s*0.1);g.lineTo(ix+s*0.76,iy+s*0.32);g.closePath();g.fill();g.stroke();
  } else {
  // the schoolhouse: a red front with a gable, a door, and a flag on a pole
  g.fillStyle='#c25b4a';g.beginPath();g.moveTo(ix,iy+s*0.45);g.lineTo(ix+s/2,iy+s*0.12);g.lineTo(ix+s,iy+s*0.45);g.lineTo(ix+s,iy+s);g.lineTo(ix,iy+s);g.closePath();g.fill();g.lineWidth=1.4*k;g.stroke();
  g.fillStyle='#f3e3c3';g.fillRect(ix+s*0.4,iy+s*0.65,s*0.2,s*0.35);g.strokeRect(ix+s*0.4,iy+s*0.65,s*0.2,s*0.35);
  g.beginPath();g.moveTo(ix+s/2,iy+s*0.12);g.lineTo(ix+s/2,iy-s*0.12);g.stroke();
  g.fillStyle='#4f6fa0';g.fillRect(ix+s/2,iy-s*0.12,s*0.3,s*0.16);
  }
  g.fillStyle='#1a1a1a';g.textBaseline='middle';g.fillText(mk.label,x0+pad*2+iw,y0+h/2+0.5*k);
  g.restore();
}
'''
a="function drawMap(){"
assert s.count(a)==1
s=s.replace(a,js+a)
open(dst,'w').write(s);print('map marks in:',dst)
