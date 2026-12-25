const districtDefaults={"bagel": {"wall": "brown", "door": "denim"}, "stoop": {"wall": "brown", "door": "pine"}, "deli": {"wall": "sand"}, "bay": {"wall": "mint", "door": "denim", "lintel": "flat", "roof": "plain"}, "records": {"door": "denim"}, "laundry": {"door": "red"}, "flowers": {"door": "pine"}, "movies": {"wall": "denim", "door": "denim", "lintel": "flat", "roof": "tank"}, "library": {"wall": "sand", "door": "brown"}, "studio": {"wall": "green", "awning": "off", "escape": "right", "roof": "plain"}, "tile": {"lintel": "arch", "escape": "left", "roof": "tank"}}

const districtProps={lampA:'lamp',lampB:'globe',lampC:'lantern',hydrant:'hydrant',trash:'can',recycle:'recycle',wheeled:'trolley',wire:'litter',subway:'subway',kiosk:'pay',meter:'meter',rack:'rack',bike:'bike',cone:'cone',barr:'barrier',vent:'steam',news:'news',free:'weekly',crown:'crownBox',mailUS:'mail',mailArch:'postbox'}
const districtTrees=['plane','pear','blossom','spruce','ginkgo','sycamore','pear','winter']
function districtLot(l){
 if(l.r2==='fdny')return 'firehouse'
 if(l.r2==='factory')return 'studio'
 const shop=l.shop||l.fc?.shop
 if(shop)return ({plants:'flowers',laundro:'laundry'})[shop]||shop
 if(l.kind==='shop')return 'bagel'
 if(l.kind!=='row'||l.r2==='h2')return 'flats'
 const i=Math.abs(Math.round((l.nz?l.x:l.z)/(l.nz?l.w:l.d))+Math.round(l.nz?l.z:l.x))
 return ['stoop','bay','stoop','tile','bay'][i%5]
}
