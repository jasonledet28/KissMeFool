"""Assemble a lazy production renderer without the standalone study controls."""
import json
from .pack_scale import middle_factory


def opening_cast(src):
    read=lambda file:(src/file).read_text()
    _,middle=middle_factory(src)
    scale=read('scale.js')
    bill=scale[scale.index('function clearBill('):scale.index('function engine(')]
    core=read('actor-core.js')
    shoes=read('shoes.js')
    # Only one fit in gameplay, no style picker, studio canvas or second pair.
    fit=shoes[shoes.index('globalThis.HighTops=')+len('globalThis.HighTops='):shoes.index('function studio(create)')]
    fit+='return {pose,transform,model,stepInto,origin:n=>steps[n][6]}\n}\nreturn makeFit(true)\n})()'
    core=core[:core.index('const playerFits=')]+"""
const pair=[makeFoot(1),makeFoot(-1)]
"""+core[core.index('// Overlap the neck'):core.index('let previous=')]
    return '\n'.join([
        ';window.makeOpeningCast=()=>{',
        'const middle='+middle+';',bill,
        'const createOpeningModels=T=>clearBill(middle(T,.625));',
        'const HighTops='+fit+';',
        'const castRoles='+json.dumps({key:id for id,_,key in json.loads((src.parent/'volume-order.json').read_text())})+';',
        core,read('cast-gait.js'),read('opening-neck.js'),read('phantom.js'),read('opening-bloom.js'),
        read('opening-feet.js'),read('cast.js'),read('rope-mice.js'),read('basket-mouse.js'),
        read('town-limbs.js'),read('broccoli-body.js'),read('broccoli.js'),read('gus.js'),
        read('town-arms.js'),read('town-fabric.js'),read('town-heads.js'),read('town-hair.js'),
        read('ollie.js'),read('court.js'),read('king.js'),read('town.js'),
        read('flock.js'),read('street-people.js'),read('opening.js'),
        '};'
    ])


def preview_cast(src):
    """Use the gameplay models in the editor without running a game session."""
    body=opening_cast(src).split(';window.makeOpeningCast=()=>{',1)[1].split('return rendererPass',1)[0]
    # The reference is in orthographic Parts units, with a double-resolution
    # frame buffer. Keep world distances and both projections independent.
    # Gameplay encodes the surface class in alpha. The transparent
    # WebKit canvas needs opaque ink on the final pass and clear air.
    for color,tag in [('shoeInk(a,part,z)','32'),('mix(a.rgb,vec3(.17,.131,.108),castInk(a.a,z))','33')]:
        pixel='gl_FragColor=vec4('+color+','+tag+'./255.);'
        assert pixel in body
        body=body.replace(pixel,'gl_FragColor=vec4('+color+',1.);')
    body=body.replace('renderer.setRenderTarget(rt)','renderer.setRenderTarget(null)')
    body=body.replace('return range.x*range.y/(range.y-z*(range.y-range.x));','return mix(range.x,range.y,z);')
    # The fixed orthographic view has no distance falloff. Keep the
    # small species on their own nib even at a very small review zoom.
    body=body.replace('min(height*shoeNib.w,520.)/z','max(400.,height*shoeNib.w*960.*shoeNib.y)')
    # The square stage shows the entire 480-unit drawing, including
    # margins. A mouse spans only 224 of those units. Calibrate against
    # the saved front contour before the viewer's shared zoom.
    body=body.replace('float r=max(1.,floor(width));','width*=((tag>=134. && tag<=139.)?1.12:1.65)/(1920.*shoeNib.y);float r=max(1.,floor(width));')
    return """function fittingModels(THREE,renderer,cam,rt,practice){
    const scene=new THREE.Scene(),INTERIOR={on:false},sidewalkPeople=[],people=[]
    const window={labBasketball:practice,labRig:rigEngine}
    """+body+"""
    shoes.visible=false
    return {world,target,paint,drawActorLayer,syncRope3,syncBasket3,syncFlock3,makeTown3}
    }"""
