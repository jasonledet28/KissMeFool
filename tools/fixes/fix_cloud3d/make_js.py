# Owner (21 Dec, 00:16): "sketch is not scratchy lines its the thick and thins of the same line": one solid line, width flowing smoothly.
# Builds cloud3d.js (the in-game cloud guy) from the style-test page's builder code: Sketch look (owner 21 Dec: "switch him"),
# with the game's fog added and the outline's screen width held only up to a middle distance.
s=open('/home/claude/cloud3d/index.html').read()
b=s[s.index("const INK=0x1f140c"):s.index("// ---- interaction ----")]
def R(a,c):
    global b
    assert b.count(a)==1,a[:60]; b=b.replace(a,c)
R("const SK={value:1};","const SK={value:1};const FOGU=()=>({fogC:{value:new THREE.Color(scene.fog?scene.fog.color:0xffffff)},fN:{value:scene.fog?scene.fog.near:1e4},fF:{value:scene.fog?scene.fog.far:2e4}});")
R("uniforms:{col:{value:new THREE.Color(c)},sk:SK},","uniforms:Object.assign({col:{value:new THREE.Color(c)},sk:SK},FOGU()),")
R("fragmentShader:'uniform vec3 col;uniform float sk;varying vec3 n;varying vec3 vp;","fragmentShader:'uniform vec3 col;uniform float sk;uniform vec3 fogC;uniform float fN,fF;varying vec3 n;varying vec3 vp;")
R("'gl_FragColor=vec4(c,1.0);}'","'gl_FragColor=vec4(mix(c,fogC,smoothstep(fN,fF,-vp.z)),1.0);}'")
R("uniforms:{w:{value:0.016},sk:SK},side:THREE.BackSide,","uniforms:Object.assign({w:{value:0.016},sk:SK},FOGU()),side:THREE.BackSide,")
R("p.xyz+=nn*ww*(-p.z)*0.25;gl_Position=projectionMatrix*p;}'","p.xyz+=nn*ww*min(-p.z,5.0)*0.25;vd=-p.z;gl_Position=projectionMatrix*p;}'")
R("vertexShader:'uniform float w;uniform float sk;","vertexShader:'uniform float w;uniform float sk;varying float vd;")
R("fragmentShader:'void main(){gl_FragColor=vec4(0.14,0.09,0.05,1.0);}'","fragmentShader:'uniform vec3 fogC;uniform float fN,fF;varying float vd;void main(){gl_FragColor=vec4(mix(vec3(0.14,0.09,0.05),fogC,smoothstep(fN,fF,vd)),1.0);}'")
R("const guy=new THREE.Group();scene.add(guy);","const guy=new THREE.Group();ROOT.add(guy);")
R("sh.position.y=0.002;scene.add(sh);","sh.position.y=0.004;ROOT.add(sh);")
R("const board=new THREE.Group();scene.add(board);","const board=new THREE.Group();ROOT.add(board);")
b=b.replace("sh.rotation.z=sg*0.12;","sh.rotation.z=sg*0.26;")
head=open('cloud3d.js').read()
pre=head[:head.index("  const ROOT=new THREE.Group();")]+"  const ROOT=new THREE.Group();ROOT.userData.isPerson=true;ROOT.name='cloud3d';\n"
post=head[head.index("  // into the game: his size"):]
open('cloud3d.js','w').write(pre+b+post)
print('cloud3d.js',len(pre+b+post))
