import * as THREE from 'three';import {mat} from './mats.mjs';import {arm,stance,fwd} from './rig.mjs';import {V,M,G,kit,lathe,CY,tex} from './props.mjs';
export const CLOTH={
 denim:()=>mat({color:'#4a6489',b:'#c4d2e2',tex:'twill',s:4.2,bump:.55,wear:.5,dirt:.6,sheen:.35,sheenC:'#9db4d6'}),
 flannel:()=>mat({color:'#ece2cc',b:'#a8432e',c:'#5d2a1e',pat:'plaid',tex:'plain',s:5.5,bump:.5,wear:.12,dirt:.6,sheen:.7,sheenC:'#f0d9b8'}),
 boot:()=>mat({color:'#a0744c',b:'#dcb68c',tex:'hide',s:4.5,rough:.78,bump:.6,wear:.6,dirt:.8,sheen:.3,sheenC:'#d9b48c'}),
 sole:()=>mat({kind:'plain',color:'#e4d3ac',rough:.85,s:14,dirt:.4,wear:0}),
 leather:()=>mat({color:'#7c4a2a',b:'#d99a62',tex:'hide',s:3.6,rough:.5,bump:.45,wear:.55,dirt:.7,coat:.2}),
 chino:()=>mat({color:'#3f5a63',b:'#b9cdd2',tex:'twill',s:4.6,bump:.5,wear:.35,sheen:.35}),
 tee:()=>mat({color:'#ede3cf',tex:'plain',s:7,bump:.35,wear:0}),
 canvas:()=>mat({color:'#c3a877',b:'#efe0bd',tex:'plain',s:4.6,bump:.6,wear:.4,dirt:.65,sheen:.4,sheenC:'#e8d3a6'}),
 scarf:()=>mat({color:'#d99a2e',b:'#ffd98a',tex:'knit',s:3.2,bump:.9,wear:.1,dirt:.8,sheen:.9,sheenC:'#ffd98f'}),
 sneaker:()=>mat({color:'#e9e1d0',tex:'plain',s:6,bump:.4,wear:0,dirt:.7}),
 white:()=>mat({kind:'plain',color:'#f4eee0',rough:.8,s:14,wear:0,dirt:.4}),
 slate:()=>mat({color:'#4b4a4e',b:'#a9a6a6',tex:'twill',s:4.4,bump:.5,wear:.25,sheen:.3}),
 linen:()=>mat({color:'#efe7d6',b:'#fff',tex:'plain',s:5,bump:.55,wear:.05,dirt:.6,sheen:.5,sheenC:'#fff0d8'}),
 kerchief:()=>mat({color:'#b23e2c',b:'#e58a6c',tex:'plain',s:6,bump:.45,wear:.1,dirt:.7,sheen:.6,sheenC:'#f08a6a'}),
 apron:()=>mat({color:'#2f4a63',b:'#efe6d2',pat:'stripe',p:10.5,tex:'plain',s:5,bump:.5,wear:.06,dirt:.6,sheen:.3,sheenC:'#b9c9d8'}),
 plain:()=>mat({color:'#efe6d2',tex:'plain',s:6,bump:.5,wear:0,dirt:.6}),
 towel:()=>mat({color:'#f1e9d8',b:'#a8442f',pat:'towel',tex:'plain',s:4,bump:.8,wear:0,dirt:.6,sheen:.6,sheenC:'#fff'}),
 clog:()=>mat({color:'#3a322d',b:'#a08c78',tex:'hide',s:4,rough:.6,bump:.4,wear:.4,dirt:.6,coat:.2}),
 cork:()=>mat({kind:'plain',color:'#b88f5f',rough:.9,s:26,wear:0,dirt:.4}),
 cord:()=>mat({color:'#8a5e38',b:'#d8a878',tex:'cord',s:3.4,bump:.8,wear:.25,dirt:.6,sheen:.7,sheenC:'#d9a874'}),
 knit:()=>mat({color:'#e9dcc0',b:'#fff6e2',tex:'knit',s:2.9,bump:1.0,wear:.05,dirt:.75,sheen:.8,sheenC:'#fff1d8'}),
 shirtblue:()=>mat({color:'#8fb0c4',b:'#fff',tex:'plain',s:6,bump:.45,wear:0,dirt:.6,sheen:.3}),
 brogue:()=>mat({color:'#6b2f26',b:'#c98468',tex:'hide',s:5,rough:.42,bump:.3,wear:.35,dirt:.7,coat:.35}),
 limb:()=>mat({kind:'wood',color:'#e8c69a',b:'#c8996a',s:2.6,rough:.6,wear:.08,dirt:.5,coat:.12,coatR:.5,bump:.7}),
};
export async function decode(J){const z=Uint8Array.from(atob(J.data),c=>c.charCodeAt(0));const raw=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());let o=0;const out=[];
 const u16=n=>{const a=new Uint16Array(n);for(let i=0;i<n;i++)a[i]=raw[o+i]|raw[o+n+i]<<8;o+=n*2;return a},u8=n=>{const a=raw.slice(o,o+n);o+=n;return a};
 const un=(a,s,C)=>{const c=a.length/s,r=new C(a.length);for(let k=0;k<s;k++){let v=0;for(let i=0;i<c;i++){v+=a[k*c+i];r[i*s+k]=v;v=r[i*s+k]}}return r};
 for(const p of J.parts){const P=un(u16(p.v*3),3,Uint16Array),O=un(u8(p.v*2),2,Int8Array),E=un(u8(p.v*2),2,Uint8Array),nq=p.t/6,D=u16(nq*4),I=new Uint16Array(p.t),N=new Int8Array(p.v*3);
  for(let i=0,a=0;i<nq;i++){a=(a+D[i])&65535;const b=(a+D[nq+i])&65535,c=(a+D[nq*2+i])&65535,d=(a+D[nq*3+i])&65535;I.set([a,b,c,a,c,d],i*6)}
  for(let i=0;i<p.v;i++){let x=O[i*2]/60,y=O[i*2+1]/60,z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}const l=127/Math.hypot(x,y,z);N[i*3]=x*l;N[i*3+1]=y*l;N[i*3+2]=z*l;E[i*2]*=4;E[i*2+1]*=4}
  const f=new Float32Array(P.length),q=J.q||65535;for(let i=0;i<P.length;i++){const k=i%3;f[i]=p.b[k]+P[i]/q*(p.b[k+3]-p.b[k])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('aEx',new THREE.BufferAttribute(E,2,true));g.setIndex(new THREE.BufferAttribute(I,1));out.push({...p,g})}
 return out}
const m4=a=>new THREE.Matrix4().fromArray(a);
export async function makeFigure(J,SW){const parts=await decode(J),root=new THREE.Group(),b={},W=stance(SW),up=new THREE.Group();up.matrixAutoUpdate=false;up.matrix=m4(W.up);root.add(up);for(const k of['Lup','Lfo','Lha','Rup','Rfo','Rha']){b[k]=new THREE.Group();b[k].matrixAutoUpdate=false;up.add(b[k])}
 const turn=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z];
 for(const p of parts)if(!p.on){const P=p.g.attributes.position.array,N=p.g.attributes.normal.array;for(let i=0;i<P.length;i+=3){const m=W.mt(P[i+1]),q=fwd(m,P[i],P[i+1],P[i+2]),n=turn(m,N[i],N[i+1],N[i+2]);P.set(q,i);N[i]=n[0];N[i+1]=n[1];N[i+2]=n[2]}
  }
 const ms={};for(const p of parts){const key=p.m+(p.on?'|':'');const mm=ms[key]||=(CLOTH[p.m]||CLOTH.denim)();mm.defines.BAKED=1;if(p.on)mm.defines.LIMB=1;const o=new THREE.Mesh(p.g,mm);o.castShadow=o.receiveShadow=true;o.name=p.n;(p.on?b[p.on]:root).add(o)}
 for(const[pn,A]of Object.entries(J.st||{})){const n=A.length/9,im=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.0036,.0125,3,6),mat({kind:'plain',color:J.thread||'#e2a04a',rough:.8,s:30}),n),m=new THREE.Matrix4();for(let i=0;i<n;i++){const o=i*9;let N=V(A[o+3],A[o+4],A[o+5]),D=V(A[o+6],A[o+7],A[o+8]),Q=[A[o],A[o+1],A[o+2]];if(!parts.find(p=>p.n==pn).on){const w=W.mt(Q[1]);Q=fwd(w,...Q);N=V(...turn(w,...N));D=V(...turn(w,...D))}D.addScaledVector(N,-D.dot(N)).normalize();const X=D.clone().cross(N);m.makeBasis(X,D,N);m.setPosition(Q[0]+N.x*.0015,Q[1]+N.y*.0015,Q[2]+N.z*.0015);im.setMatrixAt(i,m)}im.receiveShadow=true;const pp=parts.find(p=>p.n==pn);(pp.on?b[pp.on]:root).add(im)}
 const F={root,b,J,mats:ms,up,W,pin(o){o.updateMatrix();const m=m4(W.mt(o.position.y)).multiply(o.matrix);m.decompose(o.position,o.quaternion,o.scale);root.add(o);return o},setPose(s,P){const a=arm(J.S[s],P);b[s+'up'].matrix=m4(a.up);b[s+'fo'].matrix=m4(a.fo);b[s+'ha'].matrix=m4(a.ha);for(const k of['up','fo','ha'])b[s+k].matrixWorldNeedsUpdate=true}};
 F.setPose('L',J.pose.L);F.setPose('R',J.pose.R);
 F.knob=G(M(lathe([[0,2.36],[.17,2.36],[.17,2.41],[.10,2.44],[.066,2.49],[.062,2.54],[.095,2.57],[.10,2.585],[.075,2.60],[.10,2.65],[.118,2.71],[.10,2.78],[.05,2.822],[0,2.83]]),kit().maple));up.add(F.knob);
 return F}
export const EARS={};
export function headCard(H){const W=.84,h=W*H.h/H.w,cx=.592,cy=.93; // pivot in the neck
 const pt=([x,y])=>[(x-cx)*W,(cy-y)*h],shape=o=>new THREE.Shape(o.map(p=>new THREE.Vector2(...pt(p))));const sh=shape(H.outline);
 const g=new THREE.Group();const T=.052;
 const slab=(t,z,m,b=.004)=>{const ex=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:true,bevelThickness:b,bevelSize:b*.7,bevelSegments:2,curveSegments:1});ex.translate(0,0,z);return M(ex,m)};
 // three layers of board, so the cut edge reads as card
 g.add(slab(.016,T/2-.019,kit().card),slab(.014,-.004,kit().kraft,.001),slab(.018,-T/2,kit().card));
 const U={m:{value:tex.head},dip:{value:new THREE.Vector2(.06,.17)},warm:{value:new THREE.Vector3(1,.972,.93)}};
 const flat=o=>{const f=new THREE.ShapeGeometry(shape(o)),p=f.attributes.position,u=f.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/W+cx,1-(cy-p.getY(i)/h));return f};
 // the photograph itself: unlit. One even warm tint, and a shadow only where the collar meets the neck
 const fm=new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform vec2 dip;uniform vec3 warm;varying vec2 u;void main(){vec3 c=texture2D(m,u).rgb*warm;c*=mix(.36,1.,smoothstep(dip.x,dip.y,u.y));gl_FragColor=vec4(oetf(c),0.);}'.replace('void main','vec3 oetf(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}void main')});
 const face=new THREE.Mesh(flat(H.outline),fm);face.position.z=T/2+.0065;g.add(face);
 const ear=new THREE.Mesh(flat(H.ear),fm);ear.position.z=T/2+.037;ear.visible=false;g.add(ear);
 const bb=new THREE.ShapeGeometry(sh);const bi=bb.index.array;for(let i=0;i<bi.length;i+=3){const t=bi[i];bi[i]=bi[i+2];bi[i+2]=t}bb.computeVertexNormals();const bm=M(bb,kit().kraft);bm.position.z=-T/2-.0055;g.add(bm);
 g.add(M(CY(.022,.022,.5,14),kit().maple,[0,-.2,-.05]));
 g.userData={h,W,U,ear,pt,T};return g}
