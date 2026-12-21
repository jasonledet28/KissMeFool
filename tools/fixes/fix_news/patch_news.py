# Owner: "whenever you auto start a new build and the game restarts, can we show on the game screen before game starts what changed".
# The title card shows "What's new" from changes.json (newest build first; the newest entry in full, the one before folded under it).
# Run on the built page, in place, as the last step of chain.sh:  patch_news.py OUTDIR/park_index.html
# Add a new entry at the top of changes.json for every build that is put in front of the owner.
import sys, json, os, html
path=sys.argv[1]
HERE=os.path.dirname(os.path.abspath(__file__))
C=json.load(open(os.path.join(HERE,'changes.json')))
s=open(path).read()
if 'id="news"' in s: print('news already in'); sys.exit(0)
css='#news{display:none;text-align:left;margin:16px 0 8px;padding:16px 16px 8px;border:2px solid #1a1a1a;border-radius:16px;font-size:15px;line-height:1.45;max-height:42vh;overflow:auto;pointer-events:auto}#news h3{margin:0 0 8px;font-size:16px}#news ul{margin:0 0 8px;padding-left:20px}#news li{margin:0 0 4px}#news details{margin-top:8px;color:#55504a}#news summary{cursor:pointer}'
a='#txt{white-space:pre-line;font-size:19px;line-height:1.5;margin:0}'
assert s.count(a)==1; s=s.replace(a,a+css)
def block(e,title):
    return '<h3>'+html.escape(title)+' <span style="font-weight:normal;color:#6b665e">· '+html.escape(e['when'])+'</span></h3><ul>'+''.join('<li>'+html.escape(i)+'</li>' for i in e['items'])+'</ul>'
inner=block(C[0],"What's new")+(('<details><summary>Before that</summary>'+block(C[1],'Earlier')+'</details>') if len(C)>1 else '')
b='<div id="msg"><div class="card"><p id="txt"></p>'
assert s.count(b)==1; s=s.replace(b,b+'<div id="news">'+inner+'</div>')
# only the title card shows it; the title text describes the shoes now
c="function showTitle(){state='title';show('The Scribble','You are a small dark mark on the blocks of Park Slope. Walk around and say hello."
assert s.count(c)==1
s=s.replace(c,"function showTitle(){state='title';show('The Scribble','You are a pair of walking shoes on the blocks of Park Slope. Walk around and say hello.")
d="function showTitle(){state='title';"
s=s.replace(d,"function showTitle(){state='title';setTimeout(()=>{const n=document.getElementById('news');if(n)n.style.display='block'},0);",1)
e="document.getElementById('msg').style.display='flex'}"
assert s.count(e)==1
s=s.replace(e,"document.getElementById('msg').style.display='flex';const nw=document.getElementById('news');if(nw)nw.style.display='none'}")
# a tap on the news (to open "Before that" or scroll) must not start the game
f='<div id="news">'
s=s.replace(f,'<div id="news" onpointerdown="event.stopPropagation()">',1)
open(path,'w').write(s); print('news on the title card:',path)
