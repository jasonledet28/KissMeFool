# fix_font: a rounded sans-serif for all the game's text (owner, 21 Dec 2026): Nunito (SIL Open Font License), embedded so it
# works offline; replaces every Georgia (HUD, panels, talk box, signs drawn on canvases).
import sys,re,base64
src=sys.argv[1];s=open(src).read()
if 'fix_font' in s: sys.exit()
b=lambda f:base64.b64encode(open('/tmp/map/fix_font/'+f,'rb').read()).decode()
face=("<style>/* fix_font: Nunito, SIL OFL */@font-face{font-family:Nunito;font-weight:400;font-style:normal;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}"
      "@font-face{font-family:Nunito;font-weight:700;font-style:normal;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}</style>"
      "<script>try{document.fonts.load('400 16px Nunito');document.fonts.load('700 16px Nunito')}catch(e){}</script>")%(b('nunito-latin-400-normal.woff2'),b('nunito-latin-700-normal.woff2'))
i=s.find('<head>');assert i>=0
s=s[:i+6]+face+s[i+6:]
STACK='Nunito,Arial Rounded MT Bold,ui-rounded,sans-serif'
n0=s.count('Georgia')
s=re.sub(r'Georgia(\s*,\s*serif)?',STACK,s)
open(src,'w').write(s)
print('replaced',n0)
