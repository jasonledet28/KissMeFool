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
        read('opening-feet.js'),read('cast.js'),read('rope-mice.js'),read('basket-mouse.js'),read('street-people.js'),read('opening.js'),
        '};'
    ])
