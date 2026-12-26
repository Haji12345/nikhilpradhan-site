import * as THREE from 'three';
const rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(77);
// height field -> packed texture: RG normal, B colour variation, A height
function pack(N,hf,k=1.6){const H=new Float32Array(N*N),C=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=hf(x,y);H[y*N+x]=r[0];C[y*N+x]=r[1]}
 const d=new Uint8Array(N*N*4),g=(x,y)=>H[((y+N)%N)*N+(x+N)%N];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=128+Math.max(-127,Math.min(127,(g(x-1,y)-g(x+1,y))*k*127));d[i+1]=128+Math.max(-127,Math.min(127,(g(x,y-1)-g(x,y+1))*k*127));d[i+2]=C[y*N+x]*255;d[i+3]=H[y*N+x]*255}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function weave(N,th,twill){const c=N/th,wa=Array.from({length:th},rnd),we=Array.from({length:th},rnd);const sl=Array.from({length:N},(_,i)=>0);return pack(N,(x,y)=>{
 const i=Math.floor(x/c),j=Math.floor(y/c),fx=(x/c-i)*2-1,fy=(y/c-j)*2-1;const warp=twill?((i+j)%3!==0):((i+j)%2===0);
 const across=warp?fx:fy,along=warp?fy:fx;const h=Math.sqrt(Math.max(0,1-across*across*.95))*(.78+.22*Math.cos(along*Math.PI*.5));const v=warp?wa[i]:we[j];const fuzz=rnd()*.16;
 return[Math.max(0,h*.85+fuzz-.04),(warp?.74:(twill?.98:.82))*(.82+.18*v)*(.72+.28*h)-fuzz*.25]})}
function knit(N,cols,rows){const cw=N/cols,ch=N/rows;return pack(N,(x,y)=>{const i=Math.floor(x/cw),fx=(x/cw-i);const side=fx<.5?-1:1,u=(fx<.5?fx:fx-.5)*4-1;const yy=y/ch+(side<0?fx*1.15:(1-fx)*1.15);const v=(yy-Math.floor(yy))*2-1;const s=1-v*v*.95,w=1-u*u*.9;const h=Math.sqrt(Math.max(0,s*w));const ply=.12*Math.sin((v*1.5+u*side*2.4)*4);return[Math.max(0,Math.min(1,h*.82+ply*h+rnd()*.1)),.55+.4*h+rnd()*.06]},2)}
function cordT(N,w){const c=N/w;return pack(N,(x,y)=>{const f=(x/c-Math.floor(x/c))*2-1;const h=Math.sqrt(Math.max(0,1-f*f*.98));return[h*.85+rnd()*.12,.5+.45*h+rnd()*.08]},1.8)}
function hide(N,n){const P=Array.from({length:n},()=>[rnd()*N,rnd()*N,rnd()]);return pack(N,(x,y)=>{let a=1e9,b=1e9;for(const p of P){let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);dx=Math.min(dx,N-dx);dy=Math.min(dy,N-dy);const d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}const e=Math.min(1,(Math.sqrt(b)-Math.sqrt(a))/5);return[.35+.5*e+rnd()*.08,.8+.16*e]},1.2)}
let TX;export const textures=()=>TX||(TX={twill:weave(256,48,1),plain:weave(256,40,0),knit:knit(256,12,18),cord:cordT(128,12),hide:hide(192,420)});
const GL=`
varying vec3 vP;varying vec3 vN0;varying vec2 vEx;uniform mat3 normalMatrix;uniform sampler2D tTex;uniform float uS,uBump,uWear,uDirt,uP;uniform vec3 cB,cC;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*n3(p)+.3*n3(p*2.1+3.)+.2*n3(p*4.3+7.);}
float B1(float f,float a,float b){return smoothstep(a-.008,a+.008,f)*smoothstep(b+.008,b-.008,f);}
vec4 gT;vec3 gN;
void tri(){vec3 w=pow(abs(vN0),vec3(5.));w/=w.x+w.y+w.z;vec3 q=vP*uS;vec4 a=texture2D(tTex,q.zy),b=texture2D(tTex,q.xz),c=texture2D(tTex,q.xy);gT=a*w.x+b*w.y+c*w.z;
 vec2 na=(a.xy*2.-1.)*uBump,nb=(b.xy*2.-1.)*uBump,nc=(c.xy*2.-1.)*uBump;gN=normalize(vec3(0.,na.y,na.x)*w.x+vec3(nb.x,0.,nb.y)*w.y+vec3(nc.xy,0.)*w.z+normalize(vN0));}
vec3 plaid(vec3 base,vec2 p){float a=smoothstep(.36,.4,abs(fract(p.x)-.5)*1.)*.0;vec2 f=fract(p);vec2 s=smoothstep(.0,.02,f-.08)*smoothstep(.0,.02,.46-f);vec2 t=smoothstep(.0,.012,f-.68)*smoothstep(.0,.012,.73-f);vec3 c=mix(base,cB,(s.x+s.y)*.42);return mix(c,cC,max(t.x,t.y)*.75);}
`;
export function mat(o){const m=new THREE.MeshPhysicalMaterial({color:o.color,roughness:o.rough??.9,metalness:o.metal??0,sheen:o.sheen??0,sheenColor:new THREE.Color(o.sheenC??o.color),sheenRoughness:.55,clearcoat:o.coat??0,clearcoatRoughness:o.coatR??.35,envMapIntensity:o.env??1});
 const t=textures();const U={tTex:{value:t[o.tex||'plain']},uS:{value:o.s??5},uBump:{value:o.bump??.5},uWear:{value:o.wear??.25},uDirt:{value:o.dirt??.5},uP:{value:o.p??11},cB:{value:new THREE.Color(o.b??'#fff')},cC:{value:new THREE.Color(o.c??'#000')}};
 m.defines={...m.defines,['K_'+(o.kind||'cloth').toUpperCase()]:1};if(o.baked)m.defines.BAKED=1;if(o.gx)m.defines.W_X=1;if(o.pat)m.defines['P_'+o.pat.toUpperCase()]=1;
 m.customProgramCacheKey=()=>JSON.stringify(m.defines);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vN0;varying vec2 vEx;\n#ifdef BAKED\nattribute vec2 aEx;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN0=normal;\n#ifdef BAKED\nvEx=clamp(aEx,0.,1.);\n#else\nvEx=vec2(1.,.5);\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL).replace('#include <color_fragment>',`#include <color_fragment>
  vec2 vE=clamp(vEx,0.,1.);vec3 base=diffuseColor.rgb;float wearK=0.;gN=normalize(vN0);
  #ifdef K_WOOD
   
#ifdef W_X
vec3 q=vP.yxz*uS;
#else
vec3 q=vP*uS;
#endif
float wob=fb(q*vec3(1.6,.35,1.6));float r=length(q.xz*vec2(1.,1.25)+vec2(.9,.35)+wob*.55);float ring=fract(r*4.6);ring=smoothstep(0.,.75,ring)*(1.-smoothstep(.82,1.,ring));float fib=n3(q*vec3(26.,1.6,26.));
   base=mix(base,cB,ring*.55+fib*.28);base*=.93+.12*n3(q*vec3(60.,3.,60.));gN=normalize(gN+uBump*.12*vec3(fib-.5,0.,ring-.5));
  #elif defined(K_PLAIN)
   base*=.92+.14*fb(vP*uS);
  #else
   tri();
   #ifdef P_PLAID
    
#ifdef LIMB
 vec2 pq=vec2(atan(vP.x,vP.z)*.135,vP.y);
#else
 vec2 pq=vec2(atan(vP.x,vP.z*1.25+.16)*.43,vP.y);
#endif
 base=plaid(base,pq*5.6+vec2(.21,.1));
   #endif
   #ifdef P_STRIPE
    float px=atan(vP.x,vP.z+.55)*.92;float f=abs(fract(px*uP)-.5);base=mix(base,cB,smoothstep(.27,.29,f));
   #endif
   #ifdef P_TOWEL
    float fy=fract(vP.y*2.6+.1);base=mix(base,cB,B1(fy,.62,.68)+B1(fy,.72,.83)+B1(fy,.87,.93));
   #endif
   base*=mix(.62,1.3,gT.b);base*=.9+.2*n3(vP*11.);
  #endif
  float cv=(vE.y-.5)*2.;float nz=n3(vP*62.);
  base=mix(base,cC2,0.);
  base=mix(base,base*1.0+(cB*.55+.1)*uWear,smoothstep(.12,.7,cv)*smoothstep(.25,.62,nz)*step(.001,uWear));
  base*=1.-uDirt*(smoothstep(-.05,-.8,cv)*.55+pow(1.-vE.x,1.6)*.35);
  diffuseColor.rgb=base;`.replace('base=mix(base,cC2,0.);','')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normalMatrix*gN)*faceDirection;')
  .replace('#include <aomap_fragment>','float AO=clamp(vEx.x,0.,1.);reflectedLight.indirectDiffuse*=AO*AO;reflectedLight.indirectSpecular*=AO*AO;reflectedLight.directDiffuse*=mix(.35,1.,smoothstep(.1,.75,AO));reflectedLight.directSpecular*=AO;\n#ifdef USE_SHEEN\nsheenSpecularIndirect*=AO;\n#endif')};
 return m}
