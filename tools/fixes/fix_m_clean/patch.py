# Missions: Cleanup (gum, tags) and Scavenger Hunt (chalk butterflies, missing pets). Owner (20 Dec): "do your best and make the
# simplest most reasonable solutions. we can iterate". Inserted at /*MISSION_SLOT*/ (the marker is kept).
#  - cleanup.gum: pink gum blobs on the sidewalks near you; step in one and it sticks (you walk slower) until you jump 3 times to shake
#    it off; the gum you collect patches the torn poster on a lamp post. Gum, the poster: DERIVED placeholder drawings.
#  - cleanup.tag: scrawled tags (DERIVED placeholder scribbles, not his graffiti paintings) on house fronts near you; tap a tag 4 times
#    to scrub it away; clean all 6.
#  - hunt.butterfly: 8 of HIS chalk butterflies (piece 9 of his chalk sheet, his pixels from the chalk atlas) on the sidewalks around
#    you; run over one and it peels up off the paving and flutters away (the same pixels, flapping); find all 8.
#  - hunt.pets: two LOST posters on lamp posts (a cat, Biscuit, and a dog, Noodle; DERIVED placeholder drawings); find each pet
#    somewhere in town (the poster says which corner), it follows you; bring it back to its poster.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
MARK="/*MISSION_SLOT*/"
assert s.count(MARK)==1
js=r'''
// ==== MISSIONS: CLEANUP + SCAVENGER HUNT (fix_m_clean) ====
(function(){
  const INK='#1a1a1a';
  const near=(x,z)=>Math.hypot(P.x-x,P.z-z);
  const mark=(x,z,y)=>{const m=MH.marker(x,z,y);m.userData.bob=true;return m};
  const cornerName=(x,z)=>{let ks=0,ds=1e9;SZ.forEach((v,i)=>{if(Math.abs(v-z)<ds){ds=Math.abs(v-z);ks=i}});let ka=0,da=1e9;AVE.forEach((v,i)=>{if(Math.abs(v-x)<da){da=Math.abs(v-x);ka=i}});
    const st=STREETS[ks],sn=/^\d/.test(st)?st+' St':(st==='Carroll'?'Carroll St':st+' Pl');return sn+' & '+AVE_NAMES[ka]};
  // spots near the player, nearest first within [rmin,rmax]
  const spotsNear=(n,rmin,rmax,seed)=>MH.sidewalkSpots(220,seed).filter(([x,z])=>{const d=near(x,z);return d>rmin&&d<rmax}).slice(0,n);
  const lampsNear=(n,rmin,rmax)=>{const all=[];for(const k of ['lampA','lampB','lampC'])for(const o of (FI[k]||[]))all.push([o.x,o.z]);
    return all.filter(([x,z])=>{const d=near(x,z);return d>rmin&&d<rmax}).sort((a,b)=>near(a[0],a[1])-near(b[0],b[1])).slice(0,n)};
  // a paper poster (DERIVED placeholder): title, picture, lines
  const poster=(title,pic,sub,found)=>(g,W,Hh)=>{g.fillStyle='#fbf6e6';g.fillRect(3,3,W-6,Hh-6);g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(3,3,W-6,Hh-6);
    g.fillStyle=INK;g.font='bold '+Math.round(W*0.16)+'px Georgia, serif';g.textAlign='center';g.fillText(title,W/2,W*0.2);
    g.save();g.translate(W*0.15,W*0.27);pic(g,W*0.7,W*0.55);g.restore();
    g.font=Math.round(W*0.09)+'px Georgia, serif';g.fillText(sub,W/2,Hh*0.86);
    if(found){g.save();g.translate(W/2,Hh*0.5);g.rotate(-0.35);g.strokeStyle='#c25b4a';g.lineWidth=6;g.strokeRect(-W*0.4,-W*0.12,W*0.8,W*0.24);g.fillStyle='#c25b4a';g.font='bold '+Math.round(W*0.17)+'px Georgia, serif';g.fillText('FOUND!',0,W*0.06);g.restore()}};
  // pets (DERIVED placeholder ink drawings)
  const drawCat=(g,W,Hh)=>{g.lineWidth=Math.max(2,W*0.04);g.strokeStyle=INK;g.fillStyle='#e7a656';
    g.beginPath();g.ellipse(W*0.5,Hh*0.62,W*0.28,Hh*0.2,0,0,7);g.fill();g.stroke();                         // body
    for(const x of [0.32,0.42,0.58,0.68]){g.beginPath();g.moveTo(W*x,Hh*0.75);g.lineTo(W*x,Hh*0.95);g.stroke()}
    g.beginPath();g.moveTo(W*0.78,Hh*0.6);g.quadraticCurveTo(W*0.98,Hh*0.5,W*0.9,Hh*0.25);g.stroke();     // tail
    g.beginPath();g.arc(W*0.27,Hh*0.4,W*0.16,0,7);g.fill();g.stroke();                                     // head
    g.beginPath();g.moveTo(W*0.15,Hh*0.32);g.lineTo(W*0.17,Hh*0.14);g.lineTo(W*0.26,Hh*0.26);g.moveTo(W*0.3,Hh*0.25);g.lineTo(W*0.38,Hh*0.14);g.lineTo(W*0.4,Hh*0.32);g.fill();g.stroke();
    g.fillStyle=INK;g.beginPath();g.arc(W*0.22,Hh*0.39,W*0.02,0,7);g.arc(W*0.32,Hh*0.39,W*0.02,0,7);g.fill()};
  const drawDog=(g,W,Hh)=>{g.lineWidth=Math.max(2,W*0.04);g.strokeStyle=INK;g.fillStyle='#f3eee4';
    g.beginPath();g.ellipse(W*0.52,Hh*0.6,W*0.3,Hh*0.19,0,0,7);g.fill();g.stroke();
    for(const x of [0.3,0.4,0.62,0.72]){g.beginPath();g.moveTo(W*x,Hh*0.72);g.lineTo(W*x,Hh*0.95);g.stroke()}
    g.beginPath();g.moveTo(W*0.82,Hh*0.55);g.lineTo(W*0.96,Hh*0.35);g.stroke();
    g.beginPath();g.ellipse(W*0.25,Hh*0.38,W*0.17,W*0.14,0,0,7);g.fill();g.stroke();
    g.fillStyle='#8a5a33';g.beginPath();g.ellipse(W*0.14,Hh*0.42,W*0.05,W*0.11,0.3,0,7);g.fill();g.stroke();g.beginPath();g.ellipse(W*0.36,Hh*0.42,W*0.05,W*0.11,-0.3,0,7);g.fill();g.stroke();
    g.fillStyle='#c25b4a';g.beginPath();g.ellipse(W*0.58,Hh*0.62,W*0.08,W*0.08,0,0,7);g.fill();g.stroke();   // a patch
    g.fillStyle=INK;g.beginPath();g.arc(W*0.2,Hh*0.35,W*0.02,0,7);g.arc(W*0.3,Hh*0.35,W*0.02,0,7);g.arc(W*0.25,Hh*0.45,W*0.03,0,7);g.fill()};

  // ---------- GUM CLEANUP ----------
  const GUM={n:8};
  const drawGum=(g,W,Hh)=>{g.fillStyle='#f29cc0';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();
    for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,r=(0.34+0.08*Math.sin(i*2.3))*W;g.lineTo(W/2+Math.cos(a)*r,Hh/2+Math.sin(a)*r)}g.closePath();g.fill();g.stroke();
    g.fillStyle='#fbd3e4';g.beginPath();g.ellipse(W*0.42,Hh*0.4,W*0.1,W*0.06,-0.5,0,7);g.fill()};
  missionRegister({id:'cleanup.gum',group:'Cleanup',title:'Gum Cleanup',desc:'Step in gum, shake it off, collect it, fix a torn poster',
    objective:'Find the pink gum on the sidewalks near you',
    progressText:()=>GUM.got!==undefined?GUM.got+'/'+GUM.n+' gum':'',
    start(MH){GUM.got=0;GUM.stuck=false;GUM.jumps=0;GUM.air=!P.grounded;GUM.phase=1;
      GUM.blobs=spotsNear(GUM.n,3,45,Math.floor(P.x*13+P.z*7)&0xffff).map(([x,z])=>({x,z,m:MH.decal(drawGum,0.45,0.45,x,z,Math.random()*6)}));GUM.n=GUM.blobs.length;
      MH.hud('Gum on the sidewalks: 0/'+GUM.n+' collected. Step in it, then jump 3 times to shake it off.')},
    stop(MH){(GUM.blobs||[]).forEach(b=>MH.remove(b.m));MH.remove(GUM.foot);MH.remove(GUM.poster);MH.remove(GUM.mark);globalThis.WALK_MUL=1;GUM.blobs=[]},
    frame(dt,MH){
      if(GUM.phase===1){
        if(!GUM.stuck){for(const b of GUM.blobs){if(!b.m.parent||!P.grounded)continue;if(near(b.x,b.z)<0.3){MH.remove(b.m);GUM.stuck=true;GUM.jumps=0;globalThis.WALK_MUL=0.45;
          GUM.foot=MH.decal(drawGum,0.22,0.22,P.x,P.z,0);MH.hud('Gum stuck to your shoe! Jump 3 times to shake it off.');break}}}
        else{GUM.foot.position.set(P.x,surfaceY(P.x,P.z)+0.09,P.z);
          if(GUM.air&&P.grounded){GUM.jumps++;MH.hud('Gum stuck to your shoe! Jumps: '+GUM.jumps+'/3');
            if(GUM.jumps>=3){GUM.stuck=false;globalThis.WALK_MUL=1;MH.remove(GUM.foot);GUM.got++;MH.toast('Shook it off. Gum collected '+GUM.got+'/'+GUM.n);
              if(GUM.got>=GUM.n){GUM.phase=2;const L=lampsNear(1,2,60)[0]||[P.x+3,P.z];GUM.px=L[0];GUM.pz=L[1];
                GUM.poster=MH.card(poster('NOTICE',(g,W,Hh)=>{g.strokeStyle=INK;g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(4,Hh*(0.2+i*0.2));g.lineTo(W-4,Hh*(0.2+i*0.2));g.stroke()}},'(torn, flapping)'),0.5,0.62,GUM.px,GUM.pz,{lift:0.9});
                GUM.poster.rotation.z=0.5;GUM.mark=mark(GUM.px,GUM.pz,0.9);MH.hud('All the gum collected. Use it to stick the torn poster back up on the lamp post.')}
              else MH.hud('Gum collected: '+GUM.got+'/'+GUM.n+'. Find the next pink blob.')}}}
        GUM.air=!P.grounded;
      } else if(GUM.phase===2){
        if(GUM.poster)GUM.poster.rotation.z=0.5+Math.sin(performance.now()/180)*0.15;   // flapping
        if(near(GUM.px,GUM.pz)<1.6){MH.remove(GUM.mark);GUM.poster.rotation.z=0;GUM.phase=3;MH.missionDone('cleanup.gum','You stuck the poster back up with the gum. Sidewalks clean!')}
      }
    }});

  // ---------- TAG CLEANUP ----------
  const TAG={n:6};
  const tagWords=['ZAP','KRZ','YO!','MOE','BLRP','OKK','WUT','ZEE'];
  const drawTag=(word,col)=>(g,W,Hh)=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=Hh*0.12;g.font='bold italic '+Math.round(Hh*0.7)+'px Georgia, serif';
    g.textAlign='center';g.textBaseline='middle';g.save();g.translate(W/2,Hh*0.45);g.rotate(-0.12);g.strokeText(word,0,0);g.restore();
    g.fillStyle=col;for(let i=0;i<6;i++){const x=W*(0.2+i*0.12),y=Hh*0.62;g.fillRect(x,y,Hh*0.05,Hh*(0.1+((i*37)%10)/40))}   // drips
    g.beginPath();g.moveTo(W*0.1,Hh*0.85);g.quadraticCurveTo(W*0.5,Hh*0.7,W*0.92,Hh*0.86);g.lineWidth=Hh*0.06;g.stroke()};
  missionRegister({id:'cleanup.tag',group:'Cleanup',title:'Tag Cleanup',desc:'Scrub the scrawled tags off the house fronts',
    objective:'Find the tags on the houses near you and tap them to scrub',
    progressText:()=>TAG.got!==undefined?TAG.got+'/'+TAG.n+' scrubbed':'',
    setup(MH){MH.onTap((ray)=>{if(MISSIONS.active!==MISSIONS.byId['cleanup.tag'])return false;
      const eat=()=>{dragging=false;return true};   // a consumed tap stops the game's own pointerup, which would have ended the drag
      for(const t of TAG.list||[]){if(!t.m.parent)continue;if(ray.intersectObject(t.m).length){
        if(near(t.x,t.z)>5){MH.toast('Get closer to scrub it.');return eat()}
        t.k++;t.m.material.opacity=Math.max(0,1-t.k/4);t.m.material.transparent=true;
        if(t.k>=4){MH.remove(t.m);TAG.got++;MH.toast('Scrubbed clean! '+TAG.got+'/'+TAG.n);MH.hud('Tags scrubbed: '+TAG.got+'/'+TAG.n);if(TAG.got>=TAG.n)MH.missionDone('cleanup.tag','Every tag scrubbed off. The block looks great!')}
        else MH.toast('Scrub, scrub... ('+t.k+'/4)');return eat()}}return false})},
    start(MH){TAG.got=0;TAG.list=[];const rr=MH.rnd(Math.floor(Math.abs(P.x*7+P.z*3))+3);
      const cand=lots.concat(EDGE_LOTS).filter(L=>L.fc&&L.nz!==0).map(L=>({L,d:near(L.x,L.z+L.nz*(L.dep/2))})).filter(o=>o.d>3).sort((a,b)=>a.d-b.d).slice(0,TAG.n*3);
      for(let i=0;i<cand.length&&TAG.list.length<TAG.n;i+=3){const L=cand[i].L,u=(rr()<0.5?-1:1)*(L.fw/2-0.75),fo=L.dep/2+0.09,y0=H(L.x,L.z);
        const x=L.x+L.nz*u+L.nx*fo,z=L.z-L.nx*u+L.nz*fo;
        const m=MH.card(drawTag(tagWords[TAG.list.length%tagWords.length],['#1a1a1a','#7a3fa0','#c2304a','#2a6fb0'][TAG.list.length%4]),1.5,0.75,x,z,{billboard:false,y:y0+0.9,px:160});
        m.rotation.y=Math.atan2(L.nx,L.nz);m.material.depthWrite=false;m.material.alphaTest=0.05;TAG.list.push({m,x,z,k:0})}
      TAG.n=TAG.list.length;MH.hud('Tags scrubbed: 0/'+TAG.n+'. Walk up to a tag and tap it to scrub.')},
    stop(MH){(TAG.list||[]).forEach(t=>MH.remove(t.m));TAG.list=[]}});

  // ---------- BUTTERFLY CHALK ----------
  const BF={n:8,R:[1755,522,230,216],AW:2048,AH:1232};
  const bfGeo=(w,h,flat)=>{const g=new THREE.PlaneGeometry(w,h);if(flat)g.rotateX(-Math.PI/2);else g.translate(0,h/2,0);const uv=g.attributes.uv,R=BF.R;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(R[0]+uv.getX(i)*R[2])/BF.AW,1-(R[1]+(1-uv.getY(i))*R[3])/BF.AH);return g};
  missionRegister({id:'hunt.butterfly',group:'Scavenger Hunt',title:'Butterfly Chalk',desc:'Run over the chalk butterflies and they fly away',
    objective:'Find the chalk butterflies on the sidewalks around you',
    progressText:()=>BF.got!==undefined?BF.got+'/'+BF.n+' flown':'',
    start(MH){BF.got=0;BF.list=[];BF.fly=[];const tex=CHALK_DRAWINGS.mesh.material.map;
      BF.mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.9,alphaTest:0.04,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
      const spots=spotsNear(BF.n,4,55,Math.floor(Math.abs(P.x*5+P.z*11))+9);
      for(const [x,z] of spots){const m=new THREE.Mesh(bfGeo(0.8,0.75,true),BF.mat);m.rotation.y=Math.random()*6.28;m.position.set(x,surfaceY(x,z)+0.088,z);m.renderOrder=-1;m.userData.seeFlat=true;scene.add(m);BF.list.push({m,x,z})}
      BF.n=BF.list.length;MH.hud('Butterflies flown away: 0/'+BF.n+'. Run over the chalk butterflies!')},
    stop(MH){for(const b of BF.list||[])scene.remove(b.m);for(const f of BF.fly||[])scene.remove(f.m);BF.list=[];BF.fly=[]},
    frame(dt,MH){
      for(const b of BF.list){if(!b.m.parent)continue;if(near(b.x,b.z)<0.5){scene.remove(b.m);
        const mat=BF.mat.clone();mat.depthWrite=true;mat.polygonOffset=false;const f=new THREE.Mesh(bfGeo(0.8,0.75,false),mat);f.position.set(b.x,surfaceY(b.x,b.z)+0.05,b.z);f.userData.seeFlat=true;scene.add(f);
        const a=Math.random()*6.28;BF.fly.push({m:f,t:0,dx:Math.cos(a),dz:Math.sin(a)});BF.got++;MH.toast('It flew away! '+BF.got+'/'+BF.n);MH.hud('Butterflies flown away: '+BF.got+'/'+BF.n)}}
      for(const f of BF.fly){if(!f.m.parent)continue;f.t+=dt;const t=f.t;
        f.m.position.x+=f.dx*1.2*dt;f.m.position.z+=f.dz*1.2*dt;f.m.position.y+=(0.9+Math.sin(t*5)*0.6)*dt;
        f.m.rotation.set(0,Math.atan2(cam.position.x-f.m.position.x,cam.position.z-f.m.position.z),0);
        f.m.scale.x=0.25+0.75*Math.abs(Math.cos(t*13));                                                   // flapping
        if(t>2.5)f.m.material.opacity=Math.max(0,0.9-(t-2.5)/1.5*0.9);if(t>4)scene.remove(f.m)}
      if(BF.got>=BF.n&&BF.n>0&&!BF.fly.some(f=>f.m.parent))MH.missionDone('hunt.butterfly','All the chalk butterflies flew away!');
    }});

  // ---------- MISSING PETS ----------
  const PETS={};
  globalThis.MCLEAN={GUM,TAG,BF,PETS};   // for tests and the debug console
  missionRegister({id:'hunt.pets',group:'Scavenger Hunt',title:'Missing Pets',desc:'Find the lost cat and dog from the posters and bring them back',
    objective:'Read the LOST posters on the lamp posts near you',
    progressText:()=>PETS.list?PETS.list.filter(p=>p.home).length+'/'+PETS.list.length+' home':'',
    start(MH){const lamps=lampsNear(2,2,50);while(lamps.length<2)lamps.push([P.x+2+lamps.length*2,P.z+1]);
      const hide=spotsNear(40,25,80,Math.floor(Math.abs(P.x*3+P.z*17))+21);
      const defs=[{name:'Biscuit',kind:'cat',draw:drawCat,w:0.55,h:0.42},{name:'Noodle',kind:'dog',draw:drawDog,w:0.6,h:0.46}];
      PETS.list=defs.map((d,i)=>{const [lx,lz]=lamps[i],[hx,hz]=hide[i*7%Math.max(1,hide.length)]||[P.x+30,P.z];
        const pos=MH.card(poster('LOST '+d.kind.toUpperCase(),(g,W,Hh)=>d.draw(g,W,Hh),d.name+' · near '+cornerName(hx,hz)),0.62,0.82,lx,lz,{lift:0.95,px:200});
        const pet=MH.card(d.draw,d.w,d.h,hx,hz,{px:200});
        return Object.assign({},d,{lx,lz,hx,hz,pos,pet,found:false,home:false,where:cornerName(hx,hz)})});
      PETS.mark=PETS.list.map(p=>mark(p.lx,p.lz,0.9));
      setTimeout(()=>{(PETS.mark||[]).forEach(m=>MH.remove(m))},6000);
      MH.hud('Lost: '+PETS.list.map(p=>p.name+' ('+p.kind+') near '+p.where).join(' · '))},
    stop(MH){(PETS.list||[]).forEach(p=>{MH.remove(p.pos);MH.remove(p.pet)});(PETS.mark||[]).forEach(m=>MH.remove(m));PETS.list=null},
    frame(dt,MH){if(!PETS.list)return;let follow=0;
      for(const p of PETS.list){if(p.home)continue;
        if(!p.found){p.pet.userData.by=undefined;if(near(p.hx,p.hz)<1.0){p.found=true;MH.toast('You found '+p.name+'! Take '+(p.kind==='cat'?'her':'him')+' back to the poster.');}}
        else{const bx=P.x+Math.sin(P.yaw)*(0.6+follow*0.5),bz=P.z+Math.cos(P.yaw)*(0.6+follow*0.5);follow++;   // trots along behind you
          const m=p.pet;m.position.x+=(bx-m.position.x)*Math.min(1,dt*3);m.position.z+=(bz-m.position.z)*Math.min(1,dt*3);m.position.y=surfaceY(m.position.x,m.position.z);
          if(near(p.lx,p.lz)<1.8){p.home=true;m.position.set(p.lx+0.4,surfaceY(p.lx+0.4,p.lz),p.lz);
            const c=p.pos.userData.canvas,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);poster('LOST '+p.kind.toUpperCase(),(gg,W,Hh)=>p.draw(gg,W,Hh),p.name,true)(g,c.width,c.height);p.pos.material.map.needsUpdate=true;
            MH.toast(p.name+' is home!')}}}
      const left=PETS.list.filter(p=>!p.home);
      if(!left.length){MH.missionDone('hunt.pets','Biscuit and Noodle are both home. Thank you!');return}
      MH.hud(left.map(p=>p.found?p.name+': take back to the poster':p.name+' ('+p.kind+') near '+p.where).join(' · '))
    }});
})();
'''
s=s.replace(MARK,js+MARK)
assert s.count(MARK)==1
open(dst,'w').write(s);print('clean+hunt missions in:',dst)
