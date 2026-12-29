// A Foot Rocker fitting remembered from shoe height. No dialogue, character identity or
// game state here. The shop owns dismissal and calls the returned cancel.
globalThis.playSoleMemory=(content,onDone)=>{
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.style.cssText='display:block;width:100%;height:100%;opacity:0';
  content.replaceChildren(c);
  const original=globalThis.DESIGNER_LACES.preview('');
  const ink='#261e18',cream='#fff9ea',teal='#548b86',gold='#ffc749',red='#dc6346';
  let shoe,frame,start,done=false;
  function path(d,fill,w=5,color=ink){
    const shape=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(shape)}
    if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke(shape)}
  }
  function oval(x,y,rx,ry,fill){
    g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
  }
  function paper(){
    g.fillStyle='#fff1d3';g.fillRect(-2000,-2000,5000,5000);
    g.fillStyle='#f1d8ac';g.fillRect(-2000,334,5000,3000);
    path('M-2000 331 Q400 337 3000 330 M-2000 320 H3000',null,3,'#d8b98b');
    // Faded shoeboxes in the window light, set back behind the stool.
    for(const [x,y,col] of [[710,245,'#e7a57e'],[686,161,'#e5be6c'],[-84,245,'#a4b6a1']]){
      g.save();g.translate(x,y);
      path('M0 0 H198 L196 86 L1 85Z',col,3,'#be946e');
      path('M-5 -4 L201 -6 V15 H-5Z',col,3,'#be946e');
      path('M66 32 H135 V70 H65 Z','#fae8be',2,'#be946e');
      path('M75 43 H126 M75 53 H99',null,2,'#be946e');
      oval(165,47,8,8,'#996f50');g.restore();
    }
    g.fillStyle='rgba(255,241,211,.47)';g.fillRect(-2000,-2000,5000,5000);
    // Padded fitting bench with a piped edge.
    g.save();g.translate(0,47);
    oval(442,910,378,17,'#dfbf8b');
    path('M153 516 L139 910 H183 L198 514 M676 512 L704 910 H746 L724 513','#b27449',6);
    path('M106 493 L111 530 Q420 540 757 526 L762 487Z','#da9c60',6);
    path('M138 414 Q430 409 733 416 Q774 417 778 455 L777 479 Q779 505 748 506 Q403 514 117 508 Q86 507 86 477 L87 454 Q88 414 138 414Z',teal,6);
    path('M90 468 Q94 492 130 490 Q459 495 742 488 Q771 488 776 466',null,3);
    path('M109 448 Q114 433 141 433 L180 432 M191 432 L205 432',null,4,'#b5cfaf');
    path('M668 467 Q684 467 689 481 M684 469 L690 473',null,2);
    g.restore();
  }
  function leg(drop,press){
    g.save();
    g.translate(341-39*(1-drop),248-196*(1-drop)+press*6);
    g.rotate(-.075-.14*(1-drop));
    // The toe leads the ankle into the opening. Its whole descent is
    // behind the painted front lip, just as for equipped socks in play.
    const bend=smooth(drop,.1,.73),toe=95-35*bend;
    path('M-55 -310 L-50 5 Q-49 44 -3 48 L'+toe+' '+(48+42*bend)+
      ' q24 -2 18 -29 Q'+(toe+14)+' '+(1+44*bend)+' 48 -15 L45 -310Z',cream,6);
    path('M-51 -80 Q-1 -69 46 -80 M-51 -62 Q-1 -51 46 -62',null,9,red);
    path('M-46 -31 Q-23 -29 -16 -36 M33 -33 L44 -32',null,3);
    path('M-92 -1800 L-83 -159 L-73 -117 L59 -122 L69 -187 L48 -1800','#678d99',7);
    path('M-69 -121 L-72 -191 L-63 -175 M50 -171 L33 -154',null,3);
    path('M-87 -150 Q-26 -139 67 -155 L69 -105 Q-2 -90 -86 -103Z','#a3c3bb',6);
    path('M-76 -112 Q-9 -101 60 -114',null,2);
    g.restore();
  }
  function hand(x,y,angle,grip){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(3.15,3.15);
    // Match the open wrist endpoints of the shared palm and grip.
    if(grip)path('M-5 9.36 L-6 480 H6 L5 9.36',cream,2.25);
    else path('M-4.7 -4 L-6 -480 H6 L4.7 -5',cream,2.25);
    if(!globalThis.castArt?.paint(g,grip?'Hands/Grip':'Hands/Open',cream,ink,2.85,grip?1.449:1.197)){
      path(grip?approvedKingGrip:approvedPalm,cream,2.85);
      path(grip?approvedKingFingers:approvedPalmFolds,null,grip?1.449:1.197);
    }
    g.restore();
  }
  function smooth(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function draw(ms){
    if(done)return;
    start??=ms;
    const t=(ms-start)/1000;
    if(t>=2.35){done=true;c.style.opacity='0';onDone();return}
    // The preview fills on image load. Wait before caching the rim cut.
    if(!shoe&&!shoeTex(PS.idleFrame).image.width){frame=requestAnimationFrame(draw);return}
    const w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight;
    const px=Math.min(2,devicePixelRatio||1,2400/Math.max(w,h));
    if(c.width!==Math.round(w*px)||c.height!==Math.round(h*px)){
      c.width=Math.round(w*px);c.height=Math.round(h*px);
    }
    c.style.opacity=String(smooth(t,0,.24)*(1-smooth(t,2.01,2.35)));
    const push=smooth(t,0,1.8),unit=Math.min(c.width/780,c.height/570)*(.96+.055*push);
    g.setTransform(unit,0,0,unit,c.width/2-440*unit,c.height/2-(268+12*push)*unit);
    g.lineCap=g.lineJoin='round';
    paper();
    const drop=smooth(t,.19,.87),press=smooth(t,.71,.9)-smooth(t,.9,1.14);
    const pull=smooth(t,1.02,1.39),settle=smooth(t,1.4,1.63);
    const seat=press*5,heel=1-smooth(t,.2,.8);
    oval(390,504+seat,166,10,'#386462');
    leg(drop,press);
    shoe??=sockShoeArt(PS.idleFrame,original);
    g.drawImage(shoe,236,192+seat,305,328.75);
    hand(264-23*heel,324+seat-32*heel,-.69-.14*heel,false);
    const x=517+89*pull-14*settle,y=221-82*pull+12*settle+seat;
    const cord='M444 '+(270+seat)+' Q'+(474+pull*46)+' '+(296-94*pull+seat)+' '+x+' '+y+
      ' q42 '+(-12-20*pull)+' 62 '+(22-19*pull);
    path(cord,null,17);path(cord,null,8,cream);
    const tip='M'+(x+62)+' '+(y+22-19*pull)+' l8 12';
    path(tip,null,13);path(tip,null,6,gold);
    hand(x,y,-2.6+.18*pull,true);
    // Short hand-inked accents on contact and at full tension.
    if(t>.83&&t<1.09){
      g.save();g.translate(0,38*(t-.83));
      path('M209 413 l-17 -10 M204 425 l-23 2 M558 411 l14 -13 M565 424 l22 -3',null,5);
      g.restore();
    }
    if(t>1.34&&t<1.66){
      g.save();g.translate(x-20*(t-1.34),y-28*(t-1.34));
      path('M-64 -8 l-23 -6 M-52 -33 l-24 -21 M-26 -48 l-4 -22',null,5);
      g.restore();
    }
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
  return ()=>{done=true;cancelAnimationFrame(frame)};
};
