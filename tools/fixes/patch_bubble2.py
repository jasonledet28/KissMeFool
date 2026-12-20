#!/usr/bin/env python3
"""The open speech bubble 20% bigger and closer to the character (owner, 20 Dec). usage: patch_bubble2.py IN OUT (after patch_bubble.py)"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
rep("white-space:normal;width:min(400px,80vw);font-size:18px;line-height:1.5;letter-spacing:0;padding:16px 20px 26px;cursor:default}",
    "white-space:normal;width:min(480px,86vw);font-size:22px;line-height:1.5;letter-spacing:0;padding:19px 24px 31px;cursor:default}")
rep("#bubbleClose{display:none;margin:0 0 0 auto;font:15px Georgia,serif;","#bubbleClose{display:none;margin:0 0 0 auto;font:18px Georgia,serif;")
rep("border-radius:14px;padding:4px 14px;cursor:pointer","border-radius:17px;padding:5px 17px;cursor:pointer")
rep("TALK_R=3, HEAD_H=1.35;","TALK_R=3, HEAD_H=1.18;   /* was 1.35: the bubble's tail now touches the top of the head (owner 20 Dec) */")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
