// Draw Animation Lab's sneaker at the ankle. The caller controls facing.
// Keep the sole planted when scaling to a character's proportions.
function castShoe(g,paper,ink,sole,size,view){
  function paint(p,fill,w){
    if(fill){g.fillStyle=fill;g.fill(p)}
    // Match the B+ weights applied by castInk to SVG foot layers.
    if(w){g.lineWidth=w<=1.15?w:fill?w*.75:Math.max(1,w*.63);g.stroke(p)}
    return ''
  }
  function path(d,w,fill,x=0,y=0,r=0){
    g.save()
    g.translate(x,y);g.rotate(r*Math.PI/180)
    paint(new Path2D(d),fill,w)
    g.restore()
    return ''
  }
  function ellipse(x,y,rx,ry,fill=ink,w=0){
    const p=new Path2D()
    p.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    return paint(p,fill,w)
  }
  g.save()
  g.translate(0,sole);g.scale(size,size)
  g.strokeStyle=ink;g.lineJoin=g.lineCap='round'
  if(!globalThis.castArt?.paint(g,view,paper,ink))sharedSneaker(view,path,ellipse,paper)
  g.restore()
}
