// Park table chess. Index 0 is a8, with White sitting nearest the camera.
;(()=>{
  const other=side=>side==='w'?'b':'w';
  const piece=(side,p)=>side==='w'?p.toUpperCase():p;
  const owns=(side,p)=>p&&(side==='w'?p<='Z':p>='a');
  const knightSteps=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  function square(x,y){return x>=0&&x<8&&y>=0&&y<8?8*y+x:-1}
  // The same rays drive attacks and travel, including board edges.
  const tiles=Array.from({length:64},(_,i)=>{
    const x=i%8,y=i>>3;
    const rays=directions.map(([dx,dy])=>{
      const ray=[];
      for(let n=1;n<=7;n++){
        const j=square(x+n*dx,y+n*dy);
        if(j<0)break;
        ray.push(j);
      }
      return ray;
    });
    const pawns=dy=>[square(x-1,y+dy),square(x+1,y+dy)].filter(j=>j>=0);
    return {rays,w:pawns(-1),b:pawns(1),knights:knightSteps.map(([dx,dy])=>square(x+dx,y+dy)).filter(j=>j>=0)};
  });
  function attacked(board,i,by){
    const tile=tiles[i],pawn=piece(by,'p'),knight=piece(by,'n');
    for(const j of tile[other(by)])if(board[j]===pawn)return true;
    for(const j of tile.knights)if(board[j]===knight)return true;
    const king=piece(by,'k'),queen=piece(by,'q'),rook=piece(by,'r'),bishop=piece(by,'b');
    for(let d=0;d<8;d++){
      const ray=tile.rays[d];
      for(const j of ray){
        const p=board[j];
        if(!p)continue;
        if(p===queen||p===(d<4?rook:bishop)||(p===king&&j===ray[0]))return true;
        break;
      }
    }
    return false;
  }
  const checked=(board,side)=>attacked(board,board.indexOf(piece(side,'k')),other(side));
  function after({board,turn,ep},{from,to,promotion}){
    const next=board.slice(),p=board[from];
    next[from]='';
    next[to]=promotion?piece(turn,promotion):p;
    if(p.toLowerCase()==='p'&&to===ep)next[(from&56)+(to%8)]='';
    if(p.toLowerCase()==='k'&&Math.abs(to-from)===2){
      const rook=to>from?from+3:from-4;
      next[(from+to)/2]=board[rook];
      next[rook]='';
    }
    return next;
  }
  // Testing after the entire move also catches pinned en passant captures.
  function legal(state){
    const {board,turn,rights,ep}=state,enemy=other(turn),white=turn==='w';
    const result=[];
    function add(from,to,promotion){
      const move=promotion?{from,to,promotion}:{from,to};
      if(!checked(after(state,move),turn))result.push(move);
    }
    function pawn(from,to){
      if(to<8||to>=56)for(const p of 'qrbn')add(from,to,p);
      else add(from,to);
    }
    for(let from=0;from<64;from++){
      if(!owns(turn,board[from]))continue;
      const type=board[from].toLowerCase(),tile=tiles[from];
      if(type==='p'){
        const step=white?-8:8,to=from+step;
        if(!board[to]){
          pawn(from,to);
          if((from>>3)===(white?6:1)&&!board[to+step])add(from,to+step);
        }
        for(const j of tile[turn])if(owns(enemy,board[j])||j===ep)pawn(from,j);
        continue;
      }
      if(type==='n'){
        for(const j of tile.knights)if(!owns(turn,board[j]))add(from,j);
        continue;
      }
      for(let d=type==='b'?4:0;d<(type==='r'?4:8);d++){
        for(const j of tile.rays[d]){
          if(owns(turn,board[j]))break;
          add(from,j);
          if(board[j]||type==='k')break;
        }
      }
      if(type==='k'&&from===(white?60:4)&&rights&&!checked(board,turn)){
        for(const sign of [1,-1]){
          const right=piece(turn,sign===1?'k':'q'),rook=from+(sign===1?3:-4);
          if(!rights.includes(right)||board[rook]!==piece(turn,'r'))continue;
          if(board[from+sign]||board[from+2*sign]||(sign<0&&board[from-3]))continue;
          if(!attacked(board,from+sign,enemy))add(from,from+2*sign);
        }
      }
    }
    return result;
  }
  function key(state,options){
    // An en passant target only distinguishes positions if it can be used.
    const ep=state.ep>=0&&options.some(m=>m.to===state.ep&&state.board[m.from].toLowerCase()==='p')?state.ep:-1;
    return state.board.map(p=>p||'.').join('')+state.turn+state.rights+':'+ep;
  }
  function start(){
    const board=[...'rnbqkbnrpppppppp',...Array(32).fill(''),...'PPPPPPPPRNBQKBNR'];
    return {board,turn:'w',rights:'KQkq',ep:-1,halfmove:0,history:[]};
  }
  const homeRights={0:'q',4:'kq',7:'k',56:'Q',60:'KQ',63:'K'};
  function advance(state,m,options){
    const {from,to}=m,pawn=state.board[from].toLowerCase()==='p';
    const reset=pawn||state.board[to];
    const lost=(homeRights[from]||'')+(homeRights[to]||'');
    const rights=[...state.rights].filter(r=>!lost.includes(r)).join('');
    return {board:after(state,m),turn:other(state.turn),rights,
      ep:pawn&&Math.abs(from-to)===16?(from+to)/2:-1,
      halfmove:reset?0:state.halfmove+1,
      history:reset||rights!==state.rights?[]:state.history.concat(key(state,options))};
  }
  function result(state,options){
    const check=checked(state.board,state.turn);
    if(!options.length)return check?'checkmate':'stalemate';
    if(state.halfmove>=100)return 'draw';
    if(state.history.length>=8){
      const current=key(state,options);
      if(state.history.filter(k=>k===current).length>=2)return 'draw';
    }
    const material=state.board.flatMap((p,i)=>p&&p.toLowerCase()!=='k'?[i]:[]);
    if(!material.length)return 'draw';
    if(material.length===1&&state.board[material[0]].toLowerCase()==='n')return 'draw';
    const shade=i=>(i+(i>>3))%2;
    if(material.every(i=>state.board[i].toLowerCase()==='b'&&shade(i)===shade(material[0])))return 'draw';
    return check?'check':'';
  }
  function moves(state){
    const options=legal(state);
    return result(state,options)==='draw'?[]:options;
  }
  function play(state,move){
    const options=moves(state);
    const chosen=options.find(m=>m.from===move.from&&m.to===move.to&&m.promotion===move.promotion);
    if(!chosen)throw new Error('Illegal chess move');
    return advance(state,chosen,options);
  }
  // A casual opponent looks one reply ahead. Vary close choices without
  // adding a search pause to the live neighborhood scene.
  const values={p:100,n:310,b:325,r:500,q:900,k:0};
  function gain(state,m){
    const capture=state.board[m.to];
    const ep=m.to===state.ep&&state.board[m.from].toLowerCase()==='p';
    return (capture?values[capture.toLowerCase()]:ep?100:0)+(m.promotion?values[m.promotion]-100:0);
  }
  function choose(state){
    const options=moves(state);
    let best=null,score=-Infinity;
    for(const m of options){
      const next=advance(state,m,options),replies=legal(next),status=result(next,replies);
      if(status==='checkmate')return m;
      const type=state.board[m.from].toLowerCase();
      const center=i=>7-Math.abs(i%8-3.5)-Math.abs((i>>3)-3.5);
      const risk=replies.reduce((worst,r)=>Math.max(worst,gain(next,r)),0);
      let value=gain(state,m)-risk+(status==='check'?24:0);
      if(type==='k')value+=Math.abs(m.from-m.to)===2?45:-24;
      else value+=(center(m.to)-center(m.from))*('nb'.includes(type)?8:4);
      if(status==='draw'||status==='stalemate')value=0;
      value+=Math.random()*18;
      if(value>score){score=value;best=m}
    }
    return best;
  }
  globalThis.parkChessRules={start,moves,play,status:state=>result(state,legal(state)),choose};
})();
