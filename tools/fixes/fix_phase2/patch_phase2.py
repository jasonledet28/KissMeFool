import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
if 'fix_phase2' in s: open(dst,'w').write(s); sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
old=open('/tmp/map/fix_phase2/old_treehouse.js').read();new=open('/tmp/map/fix_phase2/new_treehouse.js').read()
rep(old,new)
# the lime-green checkered socks
rep("checks:['#1a1a1a','#f29cc0']};","checks:['#1a1a1a','#f29cc0'],limechecks:['#a6d83a','#f5efe0']};")
rep("checks:'Pink checks'};","checks:'Pink checks',limechecks:'Lime-green checks'};")
rep("    if(k==='checks'){g.fillStyle=c[1];","    if(k==='checks'||k==='limechecks'){g.fillStyle=c[1];")
# rides: let the job put you on the scooter
rep("  globalThis.RIDES=VEH;\n","  globalThis.RIDES=VEH;\n  globalThis.RIDE_API={mount:v=>mount(v),dismount:()=>dismount()};   /* fix_phase2 */\n")
# a pizza slice for the map
rep("  } else if(mk.icon==='pigeon'){","  } else if(mk.icon==='bag'){   /* fix_phase2: a shopping bag */\n    g.fillStyle='#e9d29a';g.lineWidth=1.4*k;g.beginPath();g.rect(ix+s*0.25,iy+s*0.4,s*0.6,s*0.5);g.fill();g.stroke();g.beginPath();g.arc(ix+s*0.55,iy+s*0.4,s*0.16,Math.PI,0);g.stroke();\n  } else if(mk.icon==='pizza'){   /* fix_phase2: a slice */\n    g.fillStyle='#e7b739';g.lineWidth=1.4*k;g.beginPath();g.moveTo(ix+s*0.2,iy+s*0.25);g.lineTo(ix+s*0.95,iy+s*0.4);g.lineTo(ix+s*0.35,iy+s*0.95);g.closePath();g.fill();g.stroke();\n    g.fillStyle='#c25b4a';for(const [a,b] of [[0.45,0.42],[0.6,0.6],[0.42,0.7]]){g.beginPath();g.arc(ix+s*a,iy+s*b,s*0.06,0,7);g.fill()}\n  } else if(mk.icon==='pigeon'){")
rep('  const GUM={n:8};','  const GUM={n:8};globalThis.GUM_STATE=GUM;')
# the map arrow that is you: smaller, filled with the colour of your socks (owner, 21 Dec 2026)
rep("hc.beginPath();hc.moveTo(px+dx*24*HS,pz+dz*24*HS);hc.lineTo(px-dx*9*HS+sx*11*HS,pz-dz*9*HS+sz*11*HS);hc.lineTo(px-dx*9*HS-sx*11*HS,pz-dz*9*HS-sz*11*HS);hc.closePath();\n  hc.fillStyle='#1a1a1a';hc.fill();hc.strokeStyle='#f3eee4';hc.lineWidth=1.5*HS;hc.lineJoin='round';hc.stroke();",
 "hc.beginPath();hc.moveTo(px+dx*14*HS,pz+dz*14*HS);hc.lineTo(px-dx*5*HS+sx*7*HS,pz-dz*5*HS+sz*7*HS);hc.lineTo(px-dx*5*HS-sx*7*HS,pz-dz*5*HS-sz*7*HS);hc.closePath();\n  {const SC={stripes:'#c25b4a',dots:'#4f6fa0',checks:'#f29cc0',limechecks:'#a6d83a',none:'#f5efe0'},k=(globalThis.WARDROBE&&WARDROBE.socks)||'none';\n   let f=SC[k]||'#f5efe0';if(k==='rainbow'){f=hc.createLinearGradient(px-sx*7*HS,pz-sz*7*HS,px+sx*7*HS,pz+sz*7*HS);['#c25b4a','#f3a65c','#f2d35c','#9fd18a','#8fc9ea','#c7a6e8'].forEach((c,i)=>f.addColorStop(i/5,c))}\n   hc.fillStyle=f;hc.fill();hc.strokeStyle='#1a1a1a';hc.lineWidth=2*HS;hc.lineJoin='round';hc.stroke()}")
# map marks: no text, just a round badge with a bigger icon (owner, 21 Dec 2026)
rep("const tw=g.measureText(mk.label).width, iw=16*k, pad=5*k, w=iw+tw+pad*3, h=20*k, x0=x-w/2, y0=y-h/2;\n  g.fillStyle='#fcfaf4';g.strokeStyle='#1a1a1a';g.lineWidth=2*k;g.beginPath();\n  if(g.roundRect)g.roundRect(x0,y0,w,h,6*k);else g.rect(x0,y0,w,h);g.fill();g.stroke();\n  const ix=x0+pad, iy=y0+3*k, s=14*k;",
 "const s=22*k, R=s*0.78;\n  g.fillStyle='#fcfaf4';g.strokeStyle='#1a1a1a';g.lineWidth=2*k;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.stroke();\n  const ix=x-s/2, iy=y-s/2;")
rep("  g.fillStyle='#1a1a1a';g.textBaseline='middle';g.fillText(mk.label,x0+pad*2+iw,y0+h/2+0.5*k);\n  g.restore();","  g.restore();")
rep("bubbleEl.style.top=Math.max(bh+12,(1-_sv.y)/2*innerHeight)+'px';","bubbleEl.style.top=Math.max(bh+30,(1-_sv.y)/2*innerHeight)+'px';   /* room for the cloud's lobes: the bubble never runs off the top */")
JS=open('/tmp/map/fix_phase2/phase2.js').read()+'\n'+open('/tmp/map/fix_phase2/day.js').read()+'\n'+open('/tmp/map/fix_phase2/weather.js').read()+'\n'+open('/tmp/map/fix_phase2/story.js').read()+'\n'+open('/tmp/map/fix_phase2/lost.js').read()
rep("\ninitOcclusion();\nreset();\nshowTitle();","\n"+JS+"\ninitOcclusion();\nreset();\nshowTitle();")
open(dst,'w').write(s)
