#!/usr/bin/env python3
"""The small talk bubble: 50% bigger, and it squiggles like the rest of the drawing (owner, 20 Dec). usage: patch_bubble.py IN OUT
The bubble is page furniture laid over the game picture, so the picture's line wobble never reached it; it gets its own, at the same nine steps a second."""
import sys
s=open(sys.argv[1]).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("white-space:nowrap;font-size:17px;letter-spacing:2px;padding:10px 16px 20px;min-width:56px;","white-space:nowrap;font-size:26px;letter-spacing:3px;padding:15px 24px 31px;min-width:84px;")
rep("#tkIdle{left:-22px;top:-26px;width:30px;height:30px}","#tkIdle{left:-33px;top:-39px;width:45px;height:45px}\n#bubbleBody,.tk,#bubbleLabel{filter:url(#bubBoil)}\n#bubble:not(.open) #bubbleBody path,#bubble:not(.open) .tk path{stroke-width:4}")
rep('<div id="bubble"><svg id="bubbleBody"','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="bubBoil" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence id="bubBoilN" type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg><div id="bubble"><svg id="bubbleBody"')
rep("  const BT=14, x0=1,x1=w-1,y0=1,yb=h-BT,cx=w/2,tw=9,tip=h-1;","  const BT=open?14:21, x0=2,x1=w-2,y0=2,yb=h-BT,cx=w/2,tw=open?9:13,tip=h-2;   // the small bubble is half as big again (owner 20 Dec)")
rep("function sizeBubble(){","// the bubble's own line boil: a new wobble nine times a second, in step with the drawing's\n{const bn=document.getElementById('bubBoilN');let bs=1;setInterval(()=>{if(bubbleEl.style.display!=='none'){bs=bs%7+1;bn.setAttribute('seed',bs)}},111)}\nfunction sizeBubble(){")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
