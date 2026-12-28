  // Loose rides keep their own signed speed. The shoes use the ordinary jump,
  // lace and collision passes, with a short lateral impulse to clear the deck.
  function openGround(x,z,r){
    return x>=edgeWestMin(z)+r&&x<WX1-2-r&&z>PARK_Z0+r&&z<CEM_BACK-r&&
      !streetWet(x,z)&&!(subwaySteps(x,z)?.depth>=0)&&!blocked(x,z,r)&&
      !movers.some(o=>hits(x,z,o,r));
  }
  function hopOff(speed,side,lift){
    const c=Math.cos(P.yaw),s=Math.sin(P.yaw);
    if(!openGround(P.x+c*side*.62,P.z-s*side*.62,SHOE_CLEARANCE)&&
       openGround(P.x-c*side*.62,P.z+s*side*.62,SHOE_CLEARANCE))side=-side;
    const along=clamp(speed*.34,-1,1.3);
    W.hop={x:c*side*1.62-s*along,z:-s*side*1.62-c*along,t:0};
    footPlant=null;inp.J=false;jumpSources.clear();
    if(P.grounded)P.y+=lift;
    P.vy=P.grounded?1.92:Math.max(P.vy,.65);
    P.grounded=false;P.jumping=true;
    globalThis.gameSound?.hit('jump');
    return side;
  }
  // Park parallel to the inverted U. Try the approach side first, then
  // the other face if a wheel, grip or another parked ride blocks it.
  function rackSpot(v,x,z,yaw){
    let best=null,nearest=Infinity;
    const length=v.w*v.editScale;
    for(const o of solids){
      if(o.rideSupport!=='rack')continue;
      const angle=o.editRotation||0,c=Math.cos(angle),s=Math.sin(angle);
      const along=(x-o.x)*c-(z-o.z)*s,across=(x-o.x)*s+(z-o.z)*c;
      const edge=Math.hypot(Math.max(0,Math.abs(along)-o.hx),Math.max(0,Math.abs(across)-o.hz));
      if(edge>1.2||edge>=nearest)continue;
      const side=across<0?-1:1;
      const heading=Math.cos(yaw-angle)<0?angle+Math.PI:angle;
      for(const face of [side,-side]){
        const gap=face*(o.hz+Math.max(.13,length*.13));
        const px=o.x+s*gap,pz=o.z+c*gap;
        if(![-.43,-.22,0,.22,.43].every(f=>openGround(px+c*length*f,pz-s*length*f,.105)))continue;
        if(VEH.some(other=>other!==v&&other.available()&&!other.m.userData.editHidden&&
          Math.hypot(other.x-px,other.z-pz)<.45))continue;
        best={x:px,z:pz,yaw:heading,roll:0};nearest=edge;break;
      }
    }
    return best;
  }
  // The saved street scene loads after the ride models. Resolve the rack
  // against the final map placement, using the same clearance as a dismount.
  for(const v of VEH)if(v.kind==='bike')v.parkAtRack=(snap=false)=>{
    const spot=rackSpot(v,v.x,v.z,v.m.rotation.y);
    if(!spot)return;
    // An editor drag should still allow precise placement away from a rack.
    if(!snap&&(Math.hypot(v.x-spot.x,v.z-spot.z)>.01||
      Math.cos(v.m.rotation.y-spot.yaw)<.9999))return;
    v.x=spot.x;v.z=spot.z;
    setRidePose(v,playerGround(v.x,v.z),spot.yaw,0,0);
    v.m.updateMatrixWorld(true);
    return spot;
  };
  // Choose a tangent to a real support, with the near grip against the bark
  // or top rail. Reject a parking pose if either wheel would enter scenery.
  function parkingSpot(v,x,z,yaw,speed){
    if(v.kind==='skate')return null;
    if(v.kind==='bike'){
      const spot=rackSpot(v,x,z,yaw);
      if(spot)return spot;
    }
    if(Math.abs(speed)>=.85)return null;
    let best=null,limit=.9;
    for(const o of solids){
      if(!o.rideSupport||o.treeGuard||Math.hypot(x-o.x,z-o.z)>1.12)continue;
      const rack=o.rideSupport==='rack',k=v.w*v.editScale;
      if(rack&&v.kind==='bike')continue;
      const angle=rack?(o.editRotation||0):Math.atan2(x-o.x,z-o.z);
      const c=Math.cos(angle),s=Math.sin(angle);
      const side=(x-o.x)*s+(z-o.z)*c<0?-1:1;
      const heading=Math.cos(yaw-angle)<0?-1:1;
      for(const dir of rack?[heading,-heading]:[heading]){
        const reach=(v.kind==='bike'?.26:.39)*k;
        const offset=side*(reach+(rack?.05:o.r||.2));
        // Slide the contact point along the rack, up to its curved ends.
        const grip=(v.kind==='bike'?.17:.29)*k*dir;
        const along=rack?clamp((x-o.x)*c-(z-o.z)*s+grip,-.25,.25)-grip:-grip;
        const px=o.x+s*offset+c*along,pz=o.z+c*offset-s*along;
        const d=Math.hypot(x-px,z-pz);
        if(d>limit||(!rack&&d>.7)||![-.39,0,.39].every(f=>openGround(px+c*k*f,pz-s*k*f,.1)))continue;
        limit=d;best={x:px,z:pz,yaw:angle+(dir<0?Math.PI:0),roll:-side*dir*.225};
      }
    }
    return best;
  }
  function restAngle(v){
    // Wheel edge and bar end contact the ground together.
    return v.kind==='bike'?1.34:v.kind==='scooter'?1.32:0;
  }
  function setRidePose(v,y,yaw,pitch,roll){
    const k=v.w*v.editScale;
    const lift=(v.kind==='bike'?.072:v.kind==='scooter'?.052:0)*k*Math.abs(Math.sin(roll));
    v.m.position.set(v.x,y+lift,v.z);
    v.m.rotation.set(0,yaw,pitch,'YXZ');
    v.m.rotateX(roll);
    if(v.marker){v.marker.position.x=v.x;v.marker.position.z=v.z;v.marker.userData.by=y+v.h*.6*v.editScale+.9}
  }
  function coast(v,motion){
    const yaw=P.yaw+Math.PI/2,k=v.editScale;
    const park=P.grounded&&parkingSpot(v,P.x,P.z,yaw,motion.speed);
    const y=P.y-BALL_R,vy=P.grounded?0:P.vy;
    const side=hopOff(motion.speed,park?Math.sign((P.x-park.x)*Math.cos(P.yaw)-(P.z-park.z)*Math.sin(P.yaw))||1:1,v.lift*k);
    v.x=P.x;v.z=P.z;
    v.free={yaw,park,x:P.x,z:P.z,time:0,y,
      speed:park?0:motion.speed,vy,spin:0,roll:0,pitch:motion.pitch,side:-side,settled:false};
  }
  function rollRide(v,dt){
    const a=v.free,k=v.w*v.editScale;
    a.time+=dt;
    if(a.park){
      const to=a.park,u=THREE.MathUtils.smoothstep(a.time,0,.38);
      v.x=a.x+(to.x-a.x)*u;v.z=a.z+(to.z-a.z)*u;
      const delta=to.yaw-a.yaw;
      setRidePose(v,playerGround(v.x,v.z),a.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*u,0,to.roll*u);
      if(u===1)v.free=null;
      return;
    }
    const fx=Math.cos(a.yaw),fz=-Math.sin(a.yaw);
    const wheels=(v.kind==='bike'?.30:v.kind==='skate'?.235:.40)*k;
    const ground=playerGround(v.x,v.z),air=a.y>ground+.015||a.vy>0;
    if(!air){
      const friction=rideSurface(v.x,v.z,v.kind),drag=(v.kind==='skate'?1.55:2.15)/friction+Math.abs(a.roll)*4;
      a.speed=Math.sign(a.speed)*Math.max(0,Math.abs(a.speed)-drag*dt);
    }
    const travel=a.speed*dt,n=Math.max(1,Math.ceil(Math.abs(travel)/.065));
    for(let i=0;i<n&&a.speed;i++){
      const x=v.x+fx*travel/n,z=v.z+fz*travel/n,lead=Math.sign(a.speed)*wheels;
      if(!openGround(x,z,.09)||!openGround(x+fx*lead,z+fz*lead,.115*k)||playerGround(x,z)>a.y+.18){
        a.speed=Math.abs(a.speed)>1?-a.speed*.14:0;
        break;
      }
      v.x=x;v.z=z;
    }
    const floor=playerGround(v.x,v.z);
    a.vy-=14*dt;a.y+=a.vy*dt;
    if(a.y<=floor){
      a.y=floor;a.vy=a.vy< -2.4?-a.vy*.17:0;
      const rise=playerGround(v.x+fx*wheels,v.z+fz*wheels)-playerGround(v.x-fx*wheels,v.z-fz*wheels);
      a.pitch+=(clamp(Math.atan2(rise,2*wheels),-.55,.55)-a.pitch)*(1-Math.exp(-19*dt));
    }else a.pitch*=Math.exp(-5*dt);
    const limit=restAngle(v);
    if(limit&&!a.settled){
      // Balance briefly at speed, then let the bars hit and rebound once.
      const grip=clamp(1-Math.abs(a.speed)/3.8,.055,1);
      a.spin+=(3.8+19*Math.sin(a.roll))*grip*dt;
      a.roll+=a.spin*dt;
      if(a.roll>=limit){
        a.roll=limit;
        if(a.spin>2)a.spin*=-.22;
        else{a.spin=0;a.settled=true}
      }
    }
    setRidePose(v,a.y,a.yaw,a.pitch,a.side*a.roll);
    if(!a.speed&&!a.vy&&a.y===floor&&(!limit||a.settled))v.free=null;
  }
  MH.onStep(dt=>{
    if(INTERIOR.on)return;
    for(const v of VEH)if(v.free){
      const n=Math.max(1,Math.ceil(dt*90));
      for(let i=0;i<n&&v.free;i++)rollRide(v,dt/n);
    }
  });
