  const locationLine='Somewhere in...';
  const iris=document.createElement('section'),caption=document.createElement('div');
  const typed=document.createElement('span'),untyped=document.createElement('span');
  iris.id='storyIris';iris.hidden=true;untyped.style.visibility='hidden';
  // Reserve both lines before the first keystroke. Animate from the story clock
  // so pausing or restarting the opening also resets the tag.
  const tag=document.createElement('span');
  caption.append(typed,untyped,tag);iris.appendChild(caption);document.body.appendChild(iris);
  const dotsAt=locationLine.indexOf('.');
  const letters=Array.from(locationLine,(_,i)=>
    i<dotsAt ? .16+i*.09 : [1.43,1.755,2.08][i-dotsAt]);
  const tagAt=2.41, gap=.33, letterTime=.26;
  const oLoop='M56 3C20 -8 -16 51 5 76C28 105 92 36 56 3';
  const strokes=[
    'M12 2L28 110M-4 8C79 -14 84 23 26 51C104 13 101 92 10 110',
    'M14 -3L21 91M-6 3C82 -4 82 23 22 48L84 107L78 79',
    'M52 22C27 -2 -15 53 7 82C33 112 89 38 56 21Q35 13 22 45',
    oLoop+'L32 39',
    'M0 -5L18 90M59 -16L13 47Q47 26 79 85L71 57',
    'M28 -10Q-4 24 2 83L64 64',
    'M-6 8Q7 77 57 -6L20 117L47 90',
    'M-2 84L14 2L60 87L78 -24L84 -4'];
  const placement=[[0,4,-9],[84,-1,-9],[163,6,-5],[234,13,-2],[312,8,0],[391,5,3],[450,5,4],[537,-2,1]];
  const layer=(color,width,dy)=>'<g class="lettering" stroke="'+color+'" stroke-width="'+width+'" transform="translate(0 '+dy+')">'+
    strokes.map(d=>'<path visibility="hidden" d="'+d+'"/>').join('')+'</g>';
  tag.innerHTML=`<svg class="tag" viewBox="24 20 848 254" role="img" aria-label="Brooklyn" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(128 91) scale(1.065 1.09) skewX(-5)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g class="flyThrough">
      <path class="curtain" visibility="hidden" fill="black" fill-rule="evenodd" transform="translate(${placement[3][0]} ${placement[3][1]}) rotate(${placement[3][2]} 27 43)"/>
      ${layer('#242322',23,8)}${layer('#090909',19,0)}${layer('#fff5df',13,0)}
      <path class="underline" stroke="#fff5df" stroke-width="8" visibility="hidden" d="M71 142 Q280 103 432 112L344 126"/>
      <g stroke="#fff5df" stroke-width="7">
        <path class="rays" visibility="hidden" d="M-25 42L-50 25M-25 57L-55 53M-25 73L-43 82"/>
        <path class="rays" visibility="hidden" d="M628 44L650 22M630 60L661 56"/>
      </g>
      <path class="crown" visibility="hidden" stroke="#ffcc46" stroke-width="5" d="M216 -4L205 -32L230 -18L242 -44L251 -16L277 -35L264 -5Q242 -12 216 -4Z"/>
      </g>
    </g></svg>`;
  const paths=tag.querySelectorAll('.lettering path'),underline=tag.querySelector('.underline');
  const rays=tag.querySelectorAll('.rays'),crown=tag.querySelector('.crown');
  const outer=tag.querySelector('svg > g'), zoom=tag.querySelector('.flyThrough'), curtain=tag.querySelector('.curtain');
  // Times below are relative to the B. Finish each gesture before the next one.
  // Brooklyn Bounce accents. Crown contact at 7.22, full street on the drum at 11.30.
  const swipeAt=5.23-tagAt,swipeTime=.49;
  const raysAt=6.02-tagAt,rayTime=.31,rayDelay=.34;
  const dropAt=6.76-tagAt,fallTime=.46,bounceTime=.44,settleTime=.24;
  const settledAt=dropAt+fallTime+bounceTime+settleTime,openAt=9.71,zoomDuration=1.59;
  let previousTagTime,swipeLength;
  function dropCrown(age){
    crown.setAttribute('visibility',age>0?'visible':'hidden');
    if(age<=0)return;
    // Land on the upper curve of the second O, which carries the iris.
    const [ox,oy]=placement[3];
    const fall=clamp(age/fallTime,0,1),impact=age-fallTime;
    const hop=clamp(impact/bounceTime,0,1),settle=clamp((impact-bounceTime)/settleTime,0,1);
    const lift=38*(1-fall*fall)+4*hop*(1-hop)*13+4*settle*(1-settle)*3;
    const seat=oy-7+6.5*ease(hop)-.5*ease(settle),angle=-17+22*fall-26*ease(hop)+4*ease(settle);
    // Keep the falling points inside the original gap below the caption.
    const depth=.75+.25*fall*fall;
    const squash=.15*Math.max(0,1-Math.abs(impact)/.065)+.06*Math.max(0,1-Math.abs(impact-bounceTime)/.045);
    crown.setAttribute('opacity',ease(age/.13));
    crown.setAttribute('transform',`translate(${ox+32-18*(1-fall)} ${seat-lift}) rotate(${angle}) scale(${depth+squash*.6} ${depth-squash}) translate(-240 4)`);
  }
  function drawTag(time){
    const t=clamp(time,0,settledAt);
    if(t===previousTagTime)return;
    previousTagTime=t;
    placement.forEach(([x,y,angle],i)=>{
      const age=time-gap*i,left=1-ease(age/letterTime);
      for(let k=i;k<paths.length;k+=placement.length){
        paths[k].setAttribute('visibility',age<0?'hidden':'visible');
        paths[k].setAttribute('transform','translate('+x+' '+(y+9*left)+') rotate('+(angle+(i%2?9:-9)*left)+' 27 43)');
      }
    });
    const u=clamp((time-swipeAt)/swipeTime,0,1);
    underline.setAttribute('visibility',u>0?'visible':'hidden');
    if(u>0&&u<1){
      swipeLength ||= underline.getTotalLength();
      underline.setAttribute('stroke-dasharray',`${swipeLength*u} ${swipeLength}`);
    }else underline.removeAttribute('stroke-dasharray');
    rays.forEach((ray,i)=>{
      const p=clamp((time-raysAt-i*rayDelay)/rayTime,0,1);
      ray.setAttribute('visibility',p>0?'visible':'hidden');
      const size=p<.55?1.23*ease(p/.55):1.23-.23*ease((p-.55)/.45);
      const x=i?630:-25;
      ray.setAttribute('transform',`translate(${x} 56) scale(${size}) translate(${-x} -56)`);
    });
    dropCrown(time-dropAt);
  }
  function titleFrame(t){
    const elapsed=t-openAt,peek=t-(tagAt+settledAt+.38);
    // The black curtain starts BEFORE the zoom. Retire the caption before
    // its moving cutout can uncover the letters. Keep the line's layout.
    if(peek>=0){
      if(typed.textContent){
        typed.textContent='';
        untyped.textContent=locationLine;
      }
      typed.style.opacity='0';
    }else{
      let n=0;
      while(n<letters.length&&t>=letters[n])n++;
      const line=locationLine.slice(0,n);
      if(typed.textContent!==line||t===0){
        typed.textContent=line;
        untyped.textContent=locationLine.slice(n);
      }
      typed.style.opacity=1-ease((peek+.22)/.22);
    }
    drawTag(t-tagAt);
    if(peek<=0){
      if(t===0){
        iris.style.background='#000';
        zoom.removeAttribute('transform');
        curtain.setAttribute('visibility','hidden');
      }
      return;
    }
    const u=clamp(elapsed/zoomDuration,0,1);
    if(u>=1){iris.hidden=true;return}
    // Keep the O's real contour behind the ink. The word and opening share
    // one transform, measured from the unscaled parent even during a resize.
    const m=outer.getScreenCTM();
    if(!m||!m.a||!m.d)return;
    const x=placement[3][0]+21,y=placement[3][1]+62;
    const cy=(innerHeight/2-m.f)/m.d,cx=(innerWidth/2-m.e-m.c*cy)/m.a;
    const span=Math.hypot(innerWidth,innerHeight)/Math.min(m.a,m.d);
    // Reframe before the rim fills the shot. Start gently, then let the
    // physical camera finish the move once the ink is outside the frame.
    const drift=ease(u/.61),lead=1+.13*ease(peek/(openAt-tagAt-settledAt-.38));
    const scale=lead*Math.pow(Math.max(2,span/(9*lead)),ease(u));
    const tx=x+(cx-x)*drift,ty=y+(cy-y)*drift;
    zoom.setAttribute('transform',`translate(${tx} ${ty}) scale(${scale}) translate(${-x} ${-y})`);
    const edge=Math.ceil(2*span/scale+100);
    curtain.setAttribute('d',`M-${edge} -${edge}H${edge}V${edge}H-${edge}Z ${oLoop}Z`);
    curtain.setAttribute('visibility','visible');
    // Let the scene come up inside the full letter before the zoom gathers speed.
    iris.style.background='rgba(0,0,0,'+(1-ease(peek/.36))+')';

  }
