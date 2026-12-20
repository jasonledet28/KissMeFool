#!/usr/bin/env python3
"""Light poles 30% smaller (owner, 20 Dec). usage: patch_lampsize.py IN OUT (after patch_art_env.py)"""
import sys
s=open(sys.argv[1]).read()
a="const FURN_H={lampA:4.6,lampB:4.3,lampC:4.4,"
assert s.count(a)==1
s=s.replace(a,"const FURN_H={lampA:2.83,lampB:2.65,lampC:2.71,   /* 30% then another 12% smaller than 4.6 / 4.3 / 4.4 (owner 20 Dec) */ ")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
