// Mrs. Bloom. Local drawing coordinates are centred between her feet, y up the page is negative.
function drawBloom(g,{time=0,curbAct=null,back=false,feet=null,hop=0,bend=0,walk=0,talk=false,wave=0,turn=0}={}){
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
  for(const side of [-1,1]){
    const leg=feet?.[side<0?0:1];
    let [x,y]=leg||[side*(21+hop*6),-13-hop*(side<0?29:15)-Math.max(0,side*walk*17)];
    const lead=side===curbAct?.side;
    if(curbAct){
      const reach=((lead ? .265*step : 0)-.16*weight)/.00465;
      x-=across*reach;
      y-=depth*reach+(lead?footLift*16:0);
    }
    const d='M'+side*20+' '+(-93+bob)+'Q'+(side*(20+bend*17+hop*12))+' '+(-51+bob*.4)+' '+x+' '+y;
    path(d,null,12.6);g.save();g.strokeStyle=milk;path(d,null,6.55);g.restore();
    if(!leg){
      g.save();g.translate(x,y);g.rotate(side*(hop*.25-(lead?footLift*.17:0)));g.scale(side,1);
      castShoe(g,milk,ink,13,.68,back?3:1);g.restore();
    }
  }
  g.translate(walk*3,bob);g.rotate(.015*sway+.035*walk-.075*hop-.058*weight*across+.038*worry*across);
  function arms(){
    // Rotate from each shoulder. Carry the bag from the moving grip, with
    // a separate pendulum swing so the handle never leaves her fingers.
    const bagSide=back?-1:1;
    for(const side of [-1,1]){
      const carrying=side===bagSide,greeting=carrying?0:wave;
      const angle=-.46-.35*hop-(carrying ? .14 : .42)*worry+side*across*.16*weight-(carrying?-.14:.29)*walk-greeting*(1.57+.13*Math.sin(time*12));
      g.save();g.scale(side,1);g.translate(36,-152);g.rotate(angle);
      path('M-11 7Q-10 -11 2 -10Q14 -9 15 13L13 44Q3 48 -12 44Q-15 29 -11 7Z',milk,4.7);
      path('M-12 36Q0 40 13 36M-10 27l6 3',null,2.4);
      g.translate(0,51);
      if(carrying){
        g.save();g.rotate(-angle-walk*.28-.29*hop+swing);
        path('M-13 23Q-16 -6 0 -4Q15 -5 13 23',null,4);
        path('M-14 16L14 16Q32 52 16 53Q-1 57 -18 53Q-29 50 -14 16Z',ink,4);
        dot(-3,14,3.5,3.5,gold,2);dot(4,14,3.5,3.5,gold,2);
        flower(0,36,.65);g.restore();
        g.rotate(Math.PI);g.scale(back?1:-1,1);
        path(approvedKingGrip,milk,3.8);path(approvedKingFingers,null,2.3);
      }else{
        g.rotate(-.2-greeting*(.42+.22*Math.sin(time*12)));
        g.scale(back?1.15:-1.15,1.1);
        path(approvedPalm,milk,3.8);path(approvedPalmFolds,null,1.9);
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
