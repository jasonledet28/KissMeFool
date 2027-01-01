"""Assemble a lazy production renderer without the standalone study controls."""
import json
import xml.etree.ElementTree as ET
from .pack_scale import middle_factory


def opening_cast(src):
    read=lambda file:(src/file).read_text()
    _,middle=middle_factory(src)
    scale=read('scale.js')
    bill=scale[scale.index('function clearBill('):scale.index('function engine(')]
    core=read('actor-core.js')
    shoes=read('shoes.js')
    # Both Animation Review and gameplay build the same stock characters.
    # Only the game page already includes Sock Hole's fabric catalog.
    prints, marker, _ = read('../designer-shoes.js').partition('globalThis.DESIGNER_SHOES=')
    assert marker and 'function makeShoePrintCatalog()' in prints
    fabrics = """function castSockFabrics(){
        if(typeof sockKit!=='undefined')return sockKit
        return build()
        function build(){
    """ + read('../socks.js') + '\n' + read('../sock-designs.js') + '\nreturn sockKit\n}\n}'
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
        # The opening actors fit their own high-tops during construction.
        core,prints,fabrics,read('town-limbs.js'),
        read('cast-gait.js'),read('opening-neck.js'),read('phantom.js'),read('opening-bloom.js'),
        read('opening-feet.js'),read('cast.js'),read('rope-mice.js'),read('basket-mouse.js'),
        read('broccoli-body.js'),read('broccoli.js'),read('gus.js'),
        read('town-arms.js'),read('town-fabric.js'),read('town-heads.js'),read('town-hair.js'),
        read('ollie.js'),read('court.js'),read('king.js'),read('ride-pose.js'),read('reader-pose.js'),read('town.js'),
        read('flock.js'),read('street-people.js'),read('opening.js'),
        '};'
    ])


def preview_cast(src):
    """Use the gameplay models in the editor without running a game session."""
    # Reuse the actual lettering from the Kids 09 jersey on the curved shirt.
    jersey = json.loads((src.parent/'Kids-09/details.json').read_text())['jersey'][3]
    letters = [(p.get('d'),float(p.get('stroke-width'))) for p in ET.fromstring(jersey).iter('path')]
    body=opening_cast(src).split(';window.makeOpeningCast=()=>{',1)[1].split('return rendererPass',1)[0]
    # Art review only. Do not promote these studies to the game roster.
    body+='\nconst frankieLetters='+json.dumps(letters)+';\n'
    body+='\n'.join((src/file).read_text() for file in (
        'neighborhood-faces.js','neighborhood-hair.js','nell-toy.js','neighborhood-models.js'))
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
    # Keep the same physical ink width at the sidebar's smaller render
    # target. Calibrate detail at the original 1920px fitting resolution.
    # The fixed orthographic view has no distance falloff. Keep the
    # small species on their own nib even at a very small review zoom.
    body=body.replace('min(height*shoeNib.w,520.)/z','max(400.,height*shoeNib.w*960.*shoeNib.y)')
    # The square stage shows the entire 480-unit drawing, including
    # margins. A mouse spans only 224 of those units. Calibrate against
    # the saved front contour before the viewer's shared zoom.
    body=body.replace('float r=max(1.,floor(width));','width*=((tag>=134. && tag<=139.)?1.12:1.65)/(1920.*shoeNib.y);float r=max(1.,floor(width));')
    # Expose the existing opening performances inside this private scene only.
    # The review clock can jump to any frame, even before the first gesture.
    def hook(old,new):
        nonlocal body
        assert body.count(old)==1, old
        body=body.replace(old,new)
    hook('return function syncCast(t,dt,active=true,story=true){',
         'review.greet=greet;review.guide=guide;return function syncCast(t,dt,active=true,story=true){')
    hook('return syncPeople3\n', """review.person=(src,id,t)=>{
      syncPeople3(t,false)
      pose(src,id,t)
      return pool[id][0]
    }
    return syncPeople3
""")
    hook('const chat=ease(clock.chat),phase=clock.waveTime/2%1',
         'clock.waveTime=clock.talkTime=t;const chat=ease(clock.chat),phase=clock.waveTime/2%1')
    hook('const beat=TAU*(u.actorHeight?orbit.gesture:(u.phase??t/duration))',
         'orbit.laps=t/period;const beat=TAU*u.phase')
    return """function fittingModels(THREE,renderer,cam,rt,practice){
    const scene=new THREE.Scene(),INTERIOR={on:false},sidewalkPeople=[],people=[]
    const review={},window={labBasketball:practice,labRig:rigEngine}
    """+body+"""
    shoes.visible=false
    // Reuse one instance per role. Hide it between subjects and let the
    // scene own its shared materials until the review closes.
    function openingActor(id,unit){
     // Pigeon's approved front silhouette spans 185 Parts units.
     if(id==='b0')unit*=185/211
     const src=new T.Group()
     scene.add(src)
     const person=id==='cop'||id==='artist'
     const actor=person?review.person(src,id,0):({mountain:mt,ghost,b0:bird,bloom:gran})[id]
     const {root}=actor
     root.visible=true
     return {root,actor,detach(){
      root.visible=false
      if(person)syncPeople3(0,false)
      scene.remove(src)
     },pose(u,t){
      src.userData=u
      if(person){review.person(src,id,t);return}
      root.position.set(0,0,0)
      root.scale.setScalar(unit/actor.body.scale.y)
      if(id==='mountain')strideMountain(u,t)
      if(id==='ghost')ghostPose(src,t)
      if(id==='bloom')bloomPose(src,t)
      if(id==='b0'){
       const gait=streetGait(u,t,unit,86,141)
       review.greet(gait,u,t,false)
       review.guide({dir:root.rotation.y,openingPose:{gait,act:u.act,dip:.075*sin(t*4)}},t,{})
      }
     }}
    }
    """+(src/'story-families.js').read_text()+'\n'+(src/'story-performances.js').read_text()+"""
    return {world,target,paint,drawActorLayer,syncRope3,syncBasket3,syncFlock3,makeTown3,makeNeighborhoodKid,openingActor,performStory,restoreStory}
    }"""
