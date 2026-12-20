import sys
src=open('/tmp/map/rigtool/tool_src.html').read();data=open('/tmp/map/rigtool/rt_data.js').read()
assert src.count('/*RT_DATA*/')==1
out=src.replace('/*RT_DATA*/',data)
import os;os.makedirs('/home/claude/parts_tool',exist_ok=True)
open('/home/claude/parts_tool/index.html','w').write(out);print('wrote',len(out)/1e6,'MB')
