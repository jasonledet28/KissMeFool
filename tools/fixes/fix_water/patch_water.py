# Owner (20 Dec, 22:52): "lets make the water more beautiful, flowing, subtle shimmering"
# The water (placeholder art drawn in code, not his) keeps its soft teal and little wave strokes, now drawn by one shader:
#  - flowing: the wave texture is pushed around by a slow drifting flow field, two layers at different sizes moving different ways;
#  - broad, slow swells of lighter and darker water;
#  - faint light ribbons that wander across the surface;
#  - subtle shimmer: small sparkles that twinkle on and off, fading out with distance so far water doesn't buzz;
#  - his sketchy ink and white wave marks drift on top, gently bent by the same flow; the scene's fog still applies.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("for(const [x0,x1,z0,z1] of areas){sheet(x0,x1,z0,z1,0,baseT,wBase);sheet(x0,x1,z0,z1,0.015,inkT,wInk)}",
r'''/* WATER (fix_water): one flowing, shimmering shader in place of the two drifting sheets */
  const WATER_U={t:{value:0},baseT:{value:baseT},inkT:{value:inkT},fogC:{value:new THREE.Color(scene.fog?scene.fog.color:0xffffff)},fN:{value:scene.fog?scene.fog.near:1e4},fF:{value:scene.fog?scene.fog.far:2e4}};
  const wShader=new THREE.ShaderMaterial({uniforms:WATER_U,
    vertexShader:`varying vec3 wp;varying float vd;void main(){vec4 w=modelMatrix*vec4(position,1.0);wp=w.xyz;vec4 mv=viewMatrix*w;vd=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float t;uniform sampler2D baseT,inkT;uniform vec3 fogC;uniform float fN,fF;varying vec3 wp;varying float vd;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){return 0.5*vn(p)+0.3*vn(p*2.03+7.1)+0.2*vn(p*4.01+3.7);}
      void main(){
        vec2 p=wp.xz;
        vec2 fl=vec2(fbm(p*0.045+vec2(t*0.035,0.0)),fbm(p*0.045+vec2(5.2,1.3)-vec2(0.0,t*0.03)))-0.5;
        vec2 q=p+fl*4.0;
        vec3 c1=texture2D(baseT,q/9.0+vec2(t*0.014,t*0.004)).rgb;
        vec3 c2=texture2D(baseT,(q+fl*2.0)/14.0+vec2(-t*0.009,t*0.011)+0.37).rgb;
        vec3 col=mix(c1,c2,0.45);
        float sw=fbm(p*0.022+vec2(t*0.018,-t*0.012));
        col*=0.93+0.14*sw;
        float r=vn(q*0.22+vec2(t*0.11,t*0.05))+vn(q*0.37-vec2(t*0.08,-t*0.06));
        float rib=pow(1.0-abs(sin(r*3.14159)),10.0);
        col+=vec3(0.85,0.97,0.98)*rib*0.13;
        /* owner (23:31): "in water have shimmer specs of light": two layers of twinkling specks, bright, seen well into the distance */
        float fd=clamp(1.0-vd/120.0,0.0,1.0);
        vec2 g=p*vec2(0.8,1.5)+fl*1.5;vec2 cell=floor(g);float hh=h21(cell);
        vec2 off=vec2(h21(cell+1.7),h21(cell+3.1))-0.5;vec2 f=fract(g)-0.5-off*0.55;
        float tw=pow(0.5+0.5*sin(t*(1.6+hh*2.6)+hh*40.0),6.0);
        float sp=smoothstep(0.2,0.0,length(f*vec2(0.45,1.8)))*step(0.5,hh)*tw;
        vec2 g2=p*vec2(3.4,5.6)-fl*2.0+vec2(t*0.05,0.0);vec2 cc2=floor(g2);float h2=h21(cc2+9.3);
        vec2 f2=fract(g2)-0.5-(vec2(h21(cc2+4.4),h21(cc2+7.7))-0.5)*0.6;
        float tw2=pow(0.5+0.5*sin(t*(2.4+h2*3.0)+h2*31.0),10.0);
        float sp2=smoothstep(0.12,0.0,length(f2*vec2(0.6,1.5)))*step(0.6,h2)*tw2;
        col+=vec3(1.0,0.99,0.93)*(sp*1.3+sp2*0.9)*fd;
        /* specks that stay a few pixels big at any distance: a screen-sized grid, anchored to the moving water so they glint and drift */
        vec2 sc=floor(gl_FragCoord.xy/vec2(5.0,3.0));float hs=h21(sc*0.37+floor(q*vec2(1.1,2.2))*1.7);
        float tw3=step(0.82,fract(hs*13.7+t*(0.55+hs)));
        col+=vec3(1.0,0.99,0.94)*step(0.975,hs)*tw3*0.75*clamp(1.0-vd/160.0,0.25,1.0);
        vec4 ink=texture2D(inkT,(q*0.85+p*0.15)/9.0+vec2(-t*0.012,cos(t*0.33)*0.015));
        col=mix(col,ink.rgb,ink.a*0.75);
        float fo=smoothstep(fN,fF,vd);
        gl_FragColor=vec4(mix(col,fogC,fo),1.0);
      }`});
  for(const [x0,x1,z0,z1] of areas){sheet(x0,x1,z0,z1,0,baseT,wShader)}
  PIER_V.water=WATER_U;''')
rep("  PIER_V.tex[1].offset.set(-t*0.012,Math.cos(t*0.33)*0.015);",
    "  PIER_V.tex[1].offset.set(-t*0.012,Math.cos(t*0.33)*0.015);\n  if(PIER_V.water)PIER_V.water.t.value=t;   /* WATER: the shader's clock */")
open(dst,'w').write(s);print('water in:',dst)
