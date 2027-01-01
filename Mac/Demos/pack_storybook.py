"""The smooth, self-contained Brooklyn block. Never enter the game's save path."""
import base64, json

def make_storybook(out,src,links=''):
    scene=src/'storybook'
    read=lambda name:(scene/name).read_text()
    page=read('screen.html').replace('/*intro-css*/',read('intro.css')).replace('<!--more-->',links)
    actors='\n'.join(read(f) for f in ['actors.js','block.js','play.js'])
    actors=actors.replace('/*title*/',read('intro.js')).replace('/*lines*/',read('lines.json'))
    # The sandboxed file iframe cannot load sibling file URLs. Embed only its ten cues.
    names='wiggle wings peck cut counter land jump wireLand talk button'.split()
    clips={name:'data:audio/wav;base64,'+base64.b64encode(
        (src.parent/'Audio'/'Foley'/(name+'.wav')).read_bytes()).decode() for name in names}
    actors=actors.replace('/*STORY_FOLEY*/{}',json.dumps(clips))
    # The cast, camera and stage belong to this earlier study. Share the
    # long-toed mesh with the full opening, including its lace attachments.
    code=[(out/'three.min.js').read_text(),(src/'early-models.js').read_text(),
          (src/'shoes.js').read_text(),read('street.js'),
          '(()=>{"use strict";\nconst HighTops=globalThis.HighTops.blended;\n'+actors+'\n})();']
    def script(text):return '<script>\n'+text.replace('</script>',r'<\/script>')+'\n</script>'
    html=page.replace('<!--scripts-->','\n'.join(map(script,code)))
    assert not any(word in html for word in ['localStorage','sessionStorage','indexedDB','window.webkit.messageHandlers','<script src='])
    return html
