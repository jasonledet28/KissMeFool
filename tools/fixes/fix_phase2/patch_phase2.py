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
JS=open('/tmp/map/fix_phase2/phase2.js').read()+'\n'+open('/tmp/map/fix_phase2/day.js').read()+'\n'+open('/tmp/map/fix_phase2/weather.js').read()+'\n'+open('/tmp/map/fix_phase2/story.js').read()
rep("\ninitOcclusion();\nreset();\nshowTitle();","\n"+JS+"\ninitOcclusion();\nreset();\nshowTitle();")
open(dst,'w').write(s)
