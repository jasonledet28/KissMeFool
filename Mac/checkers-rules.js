// American checkers. Red sits nearest the camera. Each tap plays one step.
;(()=>{
  const dark=Array.from({length:32},(_,i)=>2*i+1-((i>>2)&1));
  function initial(){
    const board=Array(64).fill('');
    for(const i of dark)board[i]=i<24?'b':i>=40?'r':'';
    return {board,turn:'r',forced:-1,quiet:0,history:[],draw:false};
  }

  // A man can only step or jump forward. Kings use both sets of diagonals.
  function movesFrom(board,from,piece,jumps,steps){
    const side=piece.toLowerCase(),x=from%8,y=from>>3;
    for(const dy of [-1,1]){
      if((piece==='r'&&dy>0)||(piece==='b'&&dy<0))continue;
      for(const dx of [-1,1]){
        if(x+dx<0||x+dx>7||y+dy<0||y+dy>7)continue;
        const next=from+8*dy+dx,target=board[next];
        if(!target){
          if(steps&&!jumps.length)steps.push({from,to:next});
        }else if(target.toLowerCase()!==side){
          const to=next+8*dy+dx;
          if(x+2*dx>=0&&x+2*dx<8&&to>=0&&to<64&&!board[to])jumps.push({from,to,capture:next});
        }
      }
    }
  }
  function legal({board,turn,forced=-1,draw}){
    if(draw)return [];
    const jumps=[],steps=[];
    if(forced>=0){
      movesFrom(board,forced,board[forced],jumps);
      return jumps;
    }
    for(const i of dark){
      if(board[i]&&board[i].toLowerCase()===turn)movesFrom(board,i,board[i],jumps,steps);
    }
    return jumps.length?jumps:steps;
  }
  const key=g=>g.turn+dark.map(i=>g.board[i]||'.').join('');
  function advance(game,{from,to,capture}){
    const board=game.board.slice(),piece=board[from],turn=game.turn;
    const crown=(piece==='r'&&to<8)||(piece==='b'&&to>=56);
    board[from]='';
    board[to]=crown?piece.toUpperCase():piece;
    const next={board,turn:turn==='r'?'b':'r',forced:-1,quiet:0,history:[],draw:false};
    if(capture!==undefined){
      board[capture]='';
      // Crowning ends a jump sequence even if the new king could jump back.
      if(!crown){
        const jumps=[];
        movesFrom(board,to,piece,jumps);
        if(jumps.length){next.turn=turn;next.forced=to}
      }
    }else if(piece!==turn){
      // Only non-capturing king moves are reversible. Count completed turns.
      next.quiet=(game.quiet||0)+1;
      next.history=(game.history||[]).concat(key(game));
      const current=key(next);
      const repeated=next.quiet>=8&&next.history.filter(k=>k===current).length>=2;
      if((next.quiet>=80||repeated)&&legal(next).length)next.draw=true;
    }
    return next;
  }
  function apply(game,move){
    const m=legal(game).find(m=>m.from===move.from&&m.to===move.to);
    if(!m)throw new Error('Illegal checkers move');
    return advance(game,m);
  }

  function value(game){
    let score=0;
    for(const i of dark){
      const p=game.board[i];
      if(!p)continue;
      const side=p.toLowerCase(),y=i>>3,x=i%8;
      const worth=p===side?100+4*(side==='r'?7-y:y):175;
      const center=7-Math.abs(x-3.5)-Math.abs(y-3.5);
      score+=(side===game.turn?1:-1)*(worth+center);
    }
    return score;
  }
  // Look ahead three turns. Continue compulsory jumps on the same side.
  function search(game,depth,alpha,beta){
    if(game.draw)return 0;
    const options=legal(game);
    if(!options.length)return -10000-depth;
    if(depth===0)return value(game);
    for(const move of options){
      const next=advance(game,move);
      const score=next.turn===game.turn?search(next,depth,alpha,beta):-search(next,depth-1,-beta,-alpha);
      alpha=Math.max(alpha,score);
      if(alpha>=beta)break;
    }
    return alpha;
  }
  function choose(game){
    let best=null,score=-Infinity;
    for(const move of legal(game)){
      const next=advance(game,move);
      const rating=next.turn===game.turn?search(next,3,-Infinity,Infinity):-search(next,2,-Infinity,Infinity);
      const sample=rating+Math.random()*3;
      if(sample>score){best=move;score=sample}
    }
    return best;
  }
  globalThis.parkCheckersRules={initial,legal,apply,choose};
})();
