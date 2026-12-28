// Upright 128 × 144 board sprites. The centre of the foot is at (64,118).
function drawParkChessPiece(ctx,code){
  const piece=code.toUpperCase(), light=piece===code;
  const ink='#231e1b', cream='#fff8e6', body=light?cream:'#424141';
  const shade=light?'#deccb0':'#2e2a2a', detail=light?ink:cream;
  const cut=(d,color)=>{ctx.fillStyle=color;ctx.fill(new Path2D(d))};
  const line=(d,w=4,color=detail)=>{
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(new Path2D(d));
  };
  function carved(d,shadow,w=6.5){
    cut(d,body);
    if(shadow){
      ctx.save();ctx.clip(new Path2D(d));cut(shadow,shade);ctx.restore();
    }
    line(d,w,ink);
  }
  ctx.save();
  ctx.lineJoin='round';ctx.lineCap='round';
  const pawn=piece==='P';
  if(pawn){ctx.translate(64,135);ctx.scale(.82,.82);ctx.translate(-64,-135)}
  // Turned pedestal. Keep a broad uninterrupted sweep of light on the left.
  carved('M46 64 Q49 86 31 99 C24 101 21 106 21 111 Q14 115 17 123 C22 136 106 136 111 122 Q114 115 107 111 Q107 103 97 99 Q80 88 82 64Z',
    'M36 67 L86 68 L106 101 Q88 109 66 107 Q78 104 80 99 Q72 92 71 83 Q54 84 42 80Z M97 99 Q111 119 21 116 L11 135 H118 V94Z');
  line('M21 111 C37 118 89 120 107 111',4,ink);
  line('M33 100 Q52 106 88 102',3.8);
  if(!light)line('M27 121 Q52 128 92 123',3.6);
  switch(piece){
    case 'K':
      carved('M56 11 L72 11 L72 22 L85 22 L85 36 L72 36 L72 49 L56 49 L56 36 L43 36 L43 22 L56 22Z');
      carved('M41 67 Q23 52 27 42 Q44 38 64 45 Q84 38 101 42 Q105 52 87 67Z',
        'M91 39 Q91 53 71 63 L96 70 L111 36Z');
      if(!light)line('M64 17 V37 M50 29 H78',4);
      line('M39 50 Q52 50 62 54',3.6);
      break;
    case 'Q':
      carved('M41 69 L22 38 C11 35 15 20 25 23 Q34 24 31 34 L49 49 L60 29 C51 22 56 12 64 12 C73 12 77 23 69 29 L80 49 L97 34 C94 26 101 20 108 24 Q119 32 106 38 L87 69Z',
        'M99 36 L77 63 L43 63 L89 76 L114 36Z');
      cut('M64 44 L70 53 L64 61 L58 53Z',detail);
      break;
    case 'R':
      carved('M39 68 L24 56 L24 29 L42 29 L42 43 L55 43 L55 29 L73 29 L73 43 L86 43 L86 29 L104 29 L104 56 L89 68Z',
        'M95 26 L95 53 L80 66 L96 69 L110 53 L110 26Z');
      line('M35 55 Q58 57 93 55',3.5);
      break;
    case 'B':
      carved('M51 33 Q42 24 48 16 C55 7 69 17 62 29 C83 34 95 48 89 59 Q87 65 82 69 L43 69 Q23 51 51 33Z',
        'M65 30 Q88 53 61 66 L86 73 L104 46Z');
      line('M78 38 L63 53',7);
      break;
    case 'N':
      carved('M33 99 Q37 88 56 72 Q60 68 58 62 L38 75 Q33 78 28 75 L19 66 Q15 62 19 57 L42 34 L43 18 L58 27 Q63 20 71 18 L71 29 C97 35 107 62 100 84 L91 79 L93 91 L86 90 L95 100 Q65 108 33 99Z',
        'M70 30 Q91 50 78 79 L82 91 Q75 99 42 100 L99 109 L111 42Z');
      line('M71 38 Q85 48 84 68 M57 62 Q63 58 63 53',4.5);
      cut('M44 46 C42 39 52 37 53 43 C55 50 46 52 44 46Z',detail);
      line('M27 60 L29 58',4);
      break;
    case 'P':
      carved('M63 23 C98 22 99 71 65 72 C29 73 29 24 63 23Z',
        'M77 24 Q89 63 45 62 L71 81 L101 49Z');
      line('M49 43 Q51 36 59 35',4,light?'#cbbb9f':cream);
      break;
  }
  if(piece!=='N'){
    carved('M39 64 Q63 67 89 64 C98 64 99 76 90 77 Q64 81 38 77 C29 76 30 64 39 64Z',
      'M82 63 Q82 73 35 73 L33 82 H98 V63Z',5);
    if(!light)line('M41 70 Q61 73 84 70',3.6);
  }
  ctx.restore();
}
