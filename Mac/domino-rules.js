// Park dominoes. Doubles branch, and a smiley matches any number.
;(()=>{
 const wild=-1
 const pips=n=>n===wild?7:n
 const total=([a,b])=>pips(a)+pips(b)
 const double=([a,b])=>a===b
 const matches=(tile,value)=>value===wild||tile.includes(value)||tile.includes(wild)
 function start(){
  const stock=[]
  for(let a=0;a<=6;a++){
   for(let b=a;b<=6;b++)stock.push([a,b])
   stock.push([a,wild])
  }
  for(let i=stock.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   const tile=stock[i];stock[i]=stock[j];stock[j]=tile
  }
  const visitor=stock.splice(0,7)
  // Exchange an ordinary tile if possible, or one of seven specials.
  for(const special of [double,t=>t.includes(wild)]){
   if(visitor.some(special))continue
   const i=Math.max(0,visitor.findIndex(t=>!double(t)&&!t.includes(wild)))
   const j=stock.findIndex(special)
   const tile=visitor[i];visitor[i]=stock[j];stock[j]=tile
  }
  return {hands:[visitor,stock.splice(0,7)],stock,chain:[],links:[],turn:0,winner:null}
 }
 // Each tile's local ports are forward, the two perpendiculars and back.
 // The back is connected to its parent, except on the opening tile.
 function ends({chain,links}){
  if(!chain.length)return [{parent:-1,port:0,value:wild}]
  const used=Array(chain.length).fill(0)
  for(const {parent,port} of links)if(parent>=0)used[parent]|=1<<port
  const open=[]
  chain.forEach(([a,b],parent)=>{
   for(let port=0;port<4;port++){
    if(port===3?parent!==0:port!==0&&a!==b)continue
    if(!(used[parent]&(1<<port)))open.push({parent,port,value:port===3?a:b})
   }
  })
  return open
 }
 function moves(state){
  if(state.winner!==null)return []
  const open=ends(state),legal=[]
  state.hands[state.turn].forEach((tile,index)=>{
   const [a,b]=tile
   for(const {parent,port,value} of open){
    if(!matches(tile,value))continue
    // Fit the numbered half first so a matching smiley remains open.
    const flip=value===wild?a===wild:a!==value&&(b===value||b===wild)
    legal.push({index,parent,port,pair:flip?[b,a]:[a,b]})
   }
  })
  return legal
 }
 function checkBlock(state){
  if(state.stock.length||!state.chain.length)return
  const open=ends(state)
  if(state.hands.some(hand=>hand.some(tile=>open.some(e=>matches(tile,e.value)))))return
  const [visitor,local]=state.hands.map(hand=>hand.reduce((sum,tile)=>sum+total(tile),0))
  state.winner=visitor===local?2:visitor<local?0:1
 }
 function play(state,move){
  if(!move)return state
  const {index,parent,port}=move
  const valid=moves(state).find(m=>m.index===index&&m.parent===parent&&m.port===port)
  if(!valid)return state
  const hand=state.hands[state.turn]
  hand.splice(index,1)
  state.chain.push(valid.pair)
  state.links.push({parent,port})
  if(!hand.length)state.winner=state.turn
  else{
   state.turn=1-state.turn
   checkBlock(state)
  }
  return state
 }
 function draw(state){
  if(state.winner!==null||moves(state).length)return state
  // Drawing keeps the turn, even for the final tile. A separate tap passes.
  if(state.stock.length)state.hands[state.turn].push(state.stock.pop())
  else state.turn=1-state.turn
  checkBlock(state)
  return state
 }
 function choose(state){
  const hand=state.hands[state.turn]
  let best=null,score=-1
  for(const move of moves(state)){
   const options=hand.filter((tile,i)=>i!==move.index&&matches(tile,move.pair[1])).length
   const branch=move.port===1||move.port===2
   const value=total(move.pair)+(double(move.pair)?9:0)+(branch?5:0)+2*options
   if(value>score){score=value;best=move}
  }
  return best
 }
 globalThis.parkDominoRules={start,ends,moves,play,draw,choose}
})();
