# Builds cloud3d.js (the in-game cloud guy) from the style-test page's builder code, adding fog and the game hookup.
import re
s=open('/home/claude/cloud3d/index.html').read()
b=s[s.index("const INK=0x1f140c"):s.index("// ---- interaction ----")]
def R(a,c):
    global b
    assert b.count(a)==1,a[:60]; b=b.replace(a,c)
R("""const toon=(c)=>new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(c)}},
  vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',""",
"""const FOGU=()=>({fogC:{value:new THREE.Color(scene.fog?scene.fog.color:0xffffff)},fN:{value:scene.fog?scene.fog.near:1e4},fF:{value:scene.fog?scene.fog.far:2e4}});
const toon=(c)=>new THREE.ShaderMaterial({uniforms:Object.assign({col:{value:new THREE.Color(c)}},FOGU()),
  vertexShader:'varying vec3 n;varying float vd;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vd=-mv.z;gl_Position=projectionMatrix*mv;}',""")
b=b.replace("fragmentShader:'uniform vec3 col;varying vec3 n;","fragmentShader:'uniform vec3 col;uniform vec3 fogC;uniform float fN,fF;varying vec3 n;varying float vd;")
b=b.replace("c*=1.0-h(floor(gl_FragCoord.xy*0.5))*0.04;gl_FragColor=vec4(c,1.0);}'","c*=1.0-h(floor(gl_FragCoord.xy*0.5))*0.04;gl_FragColor=vec4(mix(c,fogC,smoothstep(fN,fF,vd)),1.0);}'")
i=b.index("const outM=");j=b.index("});",i)+3
b=b[:i]+"""const outM=new THREE.ShaderMaterial({uniforms:Object.assign({w:{value:0.022}},FOGU()),side:THREE.BackSide,
  vertexShader:'uniform float w;varying float vd;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vec3 nn=normalize(normalMatrix*normal);p.xyz+=nn*w;vd=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 fogC;uniform float fN,fF;varying float vd;void main(){gl_FragColor=vec4(mix(vec3(0.12,0.08,0.05),fogC,smoothstep(fN,fF,vd)),1.0);}'});"""+b[j:]
R("const guy=new THREE.Group();scene.add(guy);","const guy=new THREE.Group();ROOT.add(guy);")
R("sh.position.y=0.002;scene.add(sh);","sh.position.y=0.004;ROOT.add(sh);")
R("const board=new THREE.Group();scene.add(board);","const board=new THREE.Group();ROOT.add(board);")
head=open('cloud3d.js').read()
pre=head[:head.index("  const ROOT=new THREE.Group();")]+"  const ROOT=new THREE.Group();ROOT.userData.isPerson=true;ROOT.name='cloud3d';\n"
post=head[head.index("  // into the game: his size"):]
open('cloud3d.js','w').write(pre+b+post)
print('cloud3d.js',len(pre+b+post))
