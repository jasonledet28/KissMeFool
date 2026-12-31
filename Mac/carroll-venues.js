// The three north-side venues have one model each. Keep a single set of
// broken strokes and a single opaque batch per landmark for the entire walk.
// Everything rides with the editable parent, including the tip of the canopy.
function carrollVenue(T,parent,c,kind){
 const wall=new T.Group()
 wall.name=kind+' trim'
 const cinema=kind==='cinema',unit=cinema?10/242:1/40
 wall.scale.set(unit,-unit,unit)
 if(cinema)wall.position.set(-128*unit,streetKit.defs.movies.h*unit,4)
 parent.add(wall)
 const {mark,box,finish}=cornerPen(wall,c,true)
 const {umber,brown,sand,clay,paper,denim,pine}=c
 if(kind==='arena'){
  // The two long steel lips stop at the radiused ends. Small rivet
  // plates sit on the columns, below the circular opening in the brow.
  for(const [y,z,color] of [[-271,843,clay],[-167,841,umber],[-439,501,pine]]){
   const span=z===501?384:351
   mark(-span,y,-143,y+.4,z,2.4,color)
   mark(-128,y,156,y-.3,z,1.9,color)
   mark(201,y,span,y+.4,z,2.6,color)
  }
  for(const s of [-1,1]){
   const x=s*400
   mark(x-18,-170,x-18,-3,680,2.2,umber)
   mark(x+18,-167,x+18,-63,680,1.7,brown)
   box(x,-13,679,43,24,6,umber,1.6)
   for(const dx of [-14,14])box(x+dx,-15,683,4,4,3,clay,0)
   for(const y of [-134,-63])mark(x-16,y,x+9,y+.3,680,1.1,brown)
   // Fixed glass beside the two swinging leaves. The opening is ±60.
   box(s*64,-47,484,3.5,95,7,denim,1.1)
   mark(s*64,-13,s*219,-13,485,1.4,denim)
   mark(s*244,-13,s*357,-13,485,.95,denim)
  }
  box(0,-96,484,134,4,8,denim,1.35)
 }else if(cinema){
  // Same units as prospectLobby. Preserve the marquee's 21 painted bulbs
  // and title. Expose the brass return and the two poster cases in profile.
  const y=streetKit.defs.movies.h-166
  for(const x of [14,188]){
   for(const u of [x,x+54])box(u,y+112.5,3,1.8,84,5,brown,.74)
   box(x+27,y+70,3,57,2,6,sand,.8)
   box(x+27,y+155,3,57,3,8,umber,.9)
   mark(x+3,y+155,x+21,y+155,7.25,.6,sand)
  }
  box(128,y-1,21,251,2.5,43,brown,.93)
  box(128,y+60,20,251,2.3,42,umber,.85)
  for(const x of [5,251])box(x,y+29,20,2,58,41,brown,.7)
  mark(6,49,98,49,12,.95,umber)
  mark(113,49,246,49,12,.76,brown)
  mark(7,78,187,78,12,1.05,umber)
  mark(198,78,250,78,12,.7,brown)
 }else if(kind==='arcade'){
  // Arcade drawing origin is the centre of the sill. The offset lobby
  // has its own entrance at x = -88 and the right hatch is a service door.
  mark(-204,-246,21,-246,165.2,1.9,umber)
  mark(32,-246,202,-246,165.2,1.6,brown)
  mark(-199,-160,-24,-160,166,2,denim)
  mark(-9,-160,201,-160,166,1.7,denim)
  for(const x of [-178,2])box(x,-79,159,4,157,8,denim,1.1)
  box(-88,-118,146,174,3,6,clay,1.1)
  for(const x of [-147,-29])box(x,-58,146,3,116,6,brown,1.2)
  box(139.5,-97,163,111,5,10,denim,1.5)
  for(const x of [89,190])box(x,-128,162,3,56,6,denim,.9)
  mark(89,-82,137,-82,162.2,1.55,umber)
  mark(90,-81,90,-5,162.2,1.45,brown)
  for(const [x,y] of [[-190,-41],[32,-120],[152,-24]]){
   mark(x,y,x+12,y,162,.8,sand)
   mark(x+9,y,x+9,y+5,162,.65,sand)
  }
 }
 finish()
}
