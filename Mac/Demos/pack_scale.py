"""Build the standalone sketch-to-simple turntable with no storage or game hooks."""
from pathlib import Path
import json

def step_source(out):
    """Reuse only pose constants and the authored step clock from this build."""
    game=(out/'Park.html').read_text()
    def between(start,end):
        if game.count(start)!=1:
            raise ValueError('Style scale could not locate '+start)
        a=game.index(start)
        return game[a:game.index(end,a)]
    return '\n'.join([
        'globalThis.StepSource=(()=>{',
        between('const BALL_R=', ';')+';',
        between('const WALK=', 'let walkPercent='),
        'const '+between('SHOE_META=', ';')+';',
        between('const PLAYER_SHOES=', 'const SHOE_TEX='),
        between('const SHOE_SLIDE=', '\nfor(const n in SHOE_IMG)'),
        'return {PS,height:SHOE_META[PS.idleFrame].h,walk:WALK*DEFAULT_WALK_PERCENT/100,',
        'scale:PLAYER_SHOE_SCALE,jump:JUMP_V,gravity:GRAVITY,pose:shoePose}',
        '})()'
    ])

def middle_factory(src):
    source=(src/'models.js').read_text().split('globalThis.StudyModels=',1)[1].strip()
    middle=source[:source.index('function mountain()')]+source[source.index('function flower('):source.index('function bloom()')]
    middle=middle.replace('function(T){','function(T,t){',1)+(src/'middle.js').read_text()+'\nreturn {mountain,pigeon,bloom}\n}'
    return source,middle

def make_scale(out,src,latest=False):
    files=lambda f:(src/f).read_text()
    def factory(f, name):
        script=files(f)
        assert script.count('globalThis.'+name+'=')==1
        return script.split('globalThis.'+name+'=',1)[1].strip()
    def tag(s):
        return '<script>\n'+s.replace('</script>',r'<\/script>')+'\n</script>'
    refs=json.loads(files('references.json'))
    # Keep the two complete endpoints unchanged. Use the current shared feet,
    # hands and stitching on each intermediate sculpt.
    source,middle=middle_factory(src)
    program='(()=>{\nconst sheets='+json.dumps(refs)+';\n'
    for ident,body in [('sketch',source),('middle',middle),('early',factory('early-models.js','StudyModels')),('studio',factory('render.js','StudyRenderer')),('firstStudio',factory('early-render.js','StudyRenderer'))]:
        program+='const '+ident+'='+body.replace('function(T){\n const models=StudyModels(T),library={}', 'function(T,models){\n const library={}')+';\n'
    assert 'StudyModels(T)' not in program
    program+=files('cast-playback.js')+'\n'+files('scale.js')+'\n'+files('sidewalk.js')+'\n})()'
    links='<nav><a href="Study-715/Character-Study.html">Shoes &amp; demo ↗</a><a href="Study-715/Stand-Revisions.html">Rig feedback ↗</a></nav>' if latest else ''
    scripts=[(out/'three.min.js').read_text(),files('storybook/street.js'),
             files('shoes.js'),step_source(out),files('sidewalk-shoes.js'),files('motion.js'),program]
    return (files('scale.html').replace('<!--links-->',links)
            .replace('<!--sidewalk-->',files('sidewalk.html'))
            .replace('/*sidewalk*/',files('sidewalk.css'))
            .replace('<!--scripts-->',''.join(map(tag,scripts))))
