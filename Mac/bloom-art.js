// Mrs. Bloom. Local drawing coordinates are centred between her feet, y up the page is negative.
function drawBloom(g,{time=0,curbAct=null,toss=0,palm=null,groceries=false,back=false,feet=null,hop=0,bend=0,walk=0,talk=false,wave=0,turn=0}={}){
  const ink='#261e19',milk='#fff8e9',gold='#efbc45',shade='#e3d8c3';
  const fill=(p,c,w)=>{
    if(c){g.fillStyle=c;g.fill(p)}
    if(w){g.lineWidth=w>=8||g.strokeStyle===milk?w:Math.max(1,w*(c?.75:.63));g.stroke(p)}
  };
  const path=(d,c=null,w=4.6)=>fill(new Path2D(d),c,w);
  const dot=(x,y,a,b,c=ink,w=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,0,0,Math.PI*2);fill(p,c,w)};
  const flower=(x,y,k)=>{
    g.save();g.translate(x,y);g.scale(k,k);
    path('M0 -8C5 -25 20 -15 11 -4C30 -1 18 15 8 8C9 24 -8 22 -6 9C-21 18 -26 0 -12 -3C-22 -17 -5 -21 0 -8Z',milk,3.4);
    dot(0,0,5.5,5.5,gold,2.8);g.restore();
  };
  g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink;
  const {step=0,weight=0,lift:footLift=0,head=0,gaze=0,worry=0,swing=0,across=0,depth=0}=curbAct||{};
  const sway=Math.sin(time*2.65),lift=Math.abs(walk)*5+2*sway, bob=bend*15-lift+4*weight+3*worry;
  const profile=curbAct?.profile,dir=curbAct?.side||1;
  // Draw the far leg first. Both toes point into the crosswalk.
  if(profile)g.scale(dir,1);
  for(const side of [-1,1]){
    const leg=feet?.[side<0?0:1];
    let [x,y]=leg||[side*(21+hop*6),-13-hop*(side<0?29:15)-Math.max(0,side*(curbAct?.liftPhase??walk)*17)];
    const lead=profile?side===1:side===curbAct?.side;
    if(curbAct){
      const reach=((lead ? .35*step : 0)-.23*weight)/.00465;
      if(profile)x=side*(9+36*(curbAct.stride||0))+Math.abs(across)*reach;
      else x-=across*reach;
      y-=depth*reach+(lead?footLift*21:0)+(profile&&side<0?3:0);
    }
    const d='M'+side*20+' '+(-93+bob)+'Q'+(side*(20+bend*17+hop*12))+' '+(-51+bob*.4)+' '+x+' '+y;
    path(d,null,12.6);g.save();g.strokeStyle=milk;path(d,null,6.55);g.restore();
    if(!leg){
      g.save();g.translate(x,y);g.rotate(side*(hop*.25-(lead?footLift*.17:0)));g.scale(profile?1:side,1);
      castShoe(g,milk,ink,13,.68,profile?2:back?3:1);g.restore();
    }
  }
  g.translate(walk*3,bob);g.rotate(.015*sway+.035*walk-.075*hop+(.085*weight-.068*worry)*(profile?Math.abs(across):-across));
  function marketBag(){
    // Both handles run through the original grip. The bread and greens sit
    // between the rear lip and the folded front of the paper sack.
    path('M-19 21L-11 14L28 13L33 23L19 34L-16 32Z','#91603f',4);
    path('M-7 30Q-10 1 3 0Q19 -2 23 28',null,3.5);
    g.save();g.translate(14,24);g.rotate(.31);
    path('M-10 8Q-10 -28 -9 -48C-8 -73 10 -72 11 -49Q13 -29 10 8Z','#e7a34c',4.3);
    path('M-7 -52Q-5 -60 0 -61M-6 -47Q-1 -45 6 -52Q3 -44 -6 -47M-6 -34Q-1 -32 7 -39Q4 -31 -6 -34M-6 -21Q2 -20 7 -26Q3 -18 -6 -21','#fff1ba',1.4);
    path('M7 -42L8 -40M-6 -27L-5 -28M6 -15L7 -14',null,1.8);
    g.restore();
    path('M-6 28C-4 18 -25 18 -19 10Q-24 1 -14 2Q-10 -5 -5 7Q-1 -2 5 4Q11 2 10 10Q18 17 5 24L4 30Z','#86a05a',3.4);
    path('M-1 25L-11 10M-4 19L3 10',null,1.9);
    path('M-19 21L-8 23L-3 20L7 23L18 20L23 22L33 20L29 70L17 75L-17 72Z','#e1ad71',4.6);
    path('M19 22L32 20L29 70L17 74L20 60Z','#b3794d',2.5);
    path('M25 30L24 60L28 68M19 70L24 60M-14 67L6 69M-15 29L-9 30',null,1.8);
    path('M-10 28Q-16 -1 0 -2Q15 -1 11 28',null,4.5);
    flower(0,48,.69);
  }
  if(profile){
    // Lateral silhouette with the same slip, market bag, hands and round frames.
    function sleeve(carry){
      g.save();g.translate(carry?-12:15,-151);
      const angle=carry?.4+swing:.12-.67*weight-.28*worry-.31*(curbAct.stride||0);
      g.rotate(angle);
      path('M-12 2Q-11 -14 3 -11Q16 -8 13 19L12 45Q0 50 -11 44Z',milk,4.6);
      path('M-11 36Q0 41 12 37',null,2.6);
      g.translate(0,52);
      if(carry){
        g.rotate(-angle-.55*swing);g.scale(-1,1);marketBag();g.rotate(Math.PI);
        if(!globalThis.castArt?.paint(g,'Hands/Grip',milk,ink,2.85,1.449)){path(approvedKingGrip,milk,3.8);path(approvedKingFingers,null,2.3)}
      }else if(!globalThis.castArt?.paint(g,'Hands/Open',milk,ink,2.85,1.197)){path(approvedPalm,milk,3.8);path(approvedPalmFolds,null,1.9)}
      g.restore();
    }
    const carryNear=dir===1;
    sleeve(!carryNear);
    path('M-49 -86Q-45 -66 -32 -77Q-23 -62 -11 -74Q2 -63 14 -73Q26 -62 35 -76Q45 -68 50 -89Z',milk,4);
    path('M-20 -170Q-39 -157 -37 -135Q-38 -109 -52 -86Q-10 -76 53 -86Q43 -111 41 -139Q37 -169 15 -173Z',milk,5.4);
    path('M5 -163Q25 -136 35 -153M25 -93l5 -8M33 -94l2 -4',null,3);
    sleeve(carryNear);
    g.translate(7+head*3,-199-3*worry);g.rotate(.025*sway+.105*head-.08*worry);
    path('M-51 -28C-72 -38 -70 -56 -57 -60C-58 -79 -34 -87 -24 -77C-5 -83 5 -60 -4 -45Z',milk,5);
    path('M-56 -51q3 -13 17 -14M-44 -46l7 -8',null,2.4);
    path('M-38 -9Q-34 -54 12 -46Q45 -44 44 -12C47 25 32 42 6 39Q-32 39 -38 -9Z',milk,4.8);
    path('M-12 12Q-29 28 -39 12Q-58 11 -51 -10Q-63 -23 -48 -36Q-52 -49 -30 -51Q-20 -69 -3 -59Q17 -70 27 -52Q48 -52 44 -34Q34 -19 19 -30Q8 -18 -3 -26Z',milk,5);
    path('M-5 0L24 -5',null,4);
    dot(33,-3,15,18.5,milk,4.4);
    dot(36+3*gaze,-3-2*worry,3.8,time%3.73<.105?1:7.6);
    path('M23 3l4 -5M32 22q4 2 8 -1',null,2.5);
    path('M-5 -5C-18 -12 -22 11 -6 10',milk,4);
    dot(-10,13,5.6,6.5,gold,3);flower(-32,-46,1.1);
    g.restore();return;
  }
  function arms(){
    // Rotate from each shoulder. Carry the bag from the moving grip, with
    // a separate pendulum swing so the handle never leaves her fingers.
    const bagSide=back?-1:1;
    for(const side of [-1,1]){
      const carrying=side===bagSide,greeting=carrying?0:wave;
      const angle=-.46-(carrying?0:toss)-(groceries&&carrying?.23:0)-.35*hop-(carrying ? .14 : .42)*worry+side*across*.16*weight-(carrying?-.14:.29)*walk-greeting*(1.57+.13*Math.sin(time*12));
      g.save();g.scale(side,1);g.translate(36,-152);g.rotate(angle);
      path('M-11 7Q-10 -11 2 -10Q14 -9 15 13L13 44Q3 48 -12 44Q-15 29 -11 7Z',milk,4.7);
      path('M-12 36Q0 40 13 36M-10 27l6 3',null,2.4);
      g.translate(0,51);
      if(carrying){
        g.save();
        if(groceries){
          g.rotate(-angle-.16*walk-.16*hop+.7*swing);
          marketBag();
        }else{
          g.rotate(-angle-walk*.28-.29*hop+swing);
          path('M-13 23Q-16 -6 0 -4Q15 -5 13 23',null,4);
          path('M-14 16L14 16Q32 52 16 53Q-1 57 -18 53Q-29 50 -14 16Z',ink,4);
          dot(-3,14,3.5,3.5,gold,2);dot(4,14,3.5,3.5,gold,2);
          flower(0,36,.65);
        }
        g.restore();
        g.rotate(Math.PI);g.scale(back?1:-1,1);
        if(!globalThis.castArt?.paint(g,'Hands/Grip',milk,ink,2.85,1.449)){path(approvedKingGrip,milk,3.8);path(approvedKingFingers,null,2.3)};
      }else{
        if(palm){
          // Sample the animated free hand in the same local units as the body plane.
          const m=g.getTransform(),h=g.canvas.height;
          palm.set(((m.e+6*m.c)/h-.375)*384*.00465,(.875-(m.f+6*m.d)/h)*384*.00465,.085);
        }
        g.rotate(-.2-greeting*(.42+.22*Math.sin(time*12)));
        g.scale(back?1.15:-1.15,1.1);
        if(!globalThis.castArt?.paint(g,'Hands/Open',milk,ink,2.85,1.197)){path(approvedPalm,milk,3.8);path(approvedPalmFolds,null,1.9)};
      }
      g.restore();
    }
  }
  if(back)arms();
  // Bell-shaped coat and a scalloped slip.
  path('M-61 -87Q-57 -67 -42 -76Q-35 -63 -20 -74Q-12 -61 0 -72Q14 -62 23 -75Q37 -63 43 -77Q60 -68 60 -89Z',milk,4);
  path('M-22 -172Q-44 -169 -48 -141Q-54 -113 -68 -86Q-13 -72 68 -86Q53 -112 46 -143Q41 -168 22 -172Z',milk,5.4);
  path('M-55 -92l7 -12m-2 14l3 -5M49 -106l4 8',null,1.8);
  if(back){
    path('M-28 -166Q0 -140 28 -166M-38 -120Q0 -112 40 -120',null,3);
    path('M0 -118L-11 -127Q-20 -115 -12 -108L0 -116L12 -108Q19 -118 12 -127Z',ink,2);
    path('M0 -115L-9 -97M1 -116L13 -102',null,4);
  }else{
    path('M-33 -165Q-28 -128 0 -149Q27 -127 34 -165',milk,3.5);
    for(const y of [-132,-115,-98])dot(0,y,3.3,3.3);
  }
  if(!back)arms();
  // Bun, pin, pearl earrings and oversized round frames.
  g.translate(turn*5+head*6,-198-3*worry);g.rotate(.055*sway+.115*head+.09*turn-.09*hop+(talk?.045*Math.sin(time*14):0));
  path('M-29 -39C-49 -54 -35 -75 -23 -74C-17 -95 9 -91 15 -80C34 -85 44 -66 35 -54Q43 -40 26 -33Z',milk,5);
  path('M-26 -64Q-15 -80 -2 -73M5 -65Q19 -75 25 -64M-13 -57l7 -6',null,2.3);
  path('M-50 -6Q-65 -17 -52 -31Q-53 -49 -35 -49Q-28 -64 -12 -56Q1 -69 16 -56Q33 -63 40 -46Q60 -42 54 -24Q65 -6 47 1L22 22H-30Z',milk,5);
  if(!back){
    path('M-45 -8Q-62 -11 -51 6L-41 9C-28 52 32 48 42 8Q59 4 50 -9L42 -8Q34 -26 14 -30Q3 -23 -12 -30Q-21 -18 -41 -16Z',milk,4.5);
    g.save();g.translate(head*8,0);
    for(const side of [-1,1]){
      const x=side*21+turn*6;
      dot(x,-1,18.5,18.5,milk,4.2);
      dot(x+turn*2+gaze*6,-1-2*worry,4.2,time%3.73<.105?.95:8.1);
      path('M'+(x-12)+' 5l4 -5',null,1.6);
    }
    path('M-3 -3Q0 -6 3 -3M-49 -5l8 2M40 -4l9 -2',null,3.4);
    if(talk)dot(0,23,4.3,2+Math.abs(Math.sin(time*15))*4);
    else path('M-6 22Q0 '+(28-10*worry)+' 7 21',null,2.8);
    g.restore();
  }else{
    path('M-51 -13Q-60 13 -39 14Q-28 33 -12 23Q0 36 14 24Q33 32 39 12Q59 11 52 -13',milk);
    path('M-36 -13q-5 11 6 15M-20 6q8 9 15 3M29 -29q11 4 9 15',null,2.2);
  }
  for(const side of [-1,1])dot(side*48,10,5.6,6.5,gold,3);
  flower(back?33:-33,-49,1.12);
  g.restore();
}
