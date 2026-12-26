// the farm that failed, as a tabletop: 240 hives on one board, then in seven village clusters
import * as THREE from 'three';import {M,G,kit,RB,CY,lathe} from './props.mjs';import {mat} from './mats.mjs';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const N=240,ease=t=>t<0?0:t>1?1:t*t*(3-2*t),rn=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)};
export function farm(){const K=kit(),g=new THREE.Group();
 const board=M(lathe([[0,0],[2.02,0],[2.06,.02],[2.06,.08],[2.03,.11],[0,.11]],110),K.oak);board.scale.set(1.12,1,.72);g.add(board);
 const felt=mat({color:'#7d8a58',b:'#b9c292',tex:'plain',s:3,bump:.8,wear:.12,sheen:.25,sheenC:'#b9c48c'});
 const f0=M(lathe([[0,.108],[1.88,.108],[1.9,.118],[1.88,.128],[0,.128]],90),felt);f0.scale.set(1.12,1,.72);g.add(f0);
 // terraces, cut like contour cards
 const terr=[];const layer=(x,z,r,h,sx,sz,sd)=>{const s=new THREE.Shape();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,q=r*(1+.10*Math.sin(a*3+sd)+.06*Math.sin(a*5+sd*2));i?s.lineTo(Math.cos(a)*q*sx,Math.sin(a)*q*sz):s.moveTo(Math.cos(a)*q*sx,Math.sin(a)*q*sz)}const e=new THREE.ExtrudeGeometry(s,{depth:h-.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:2});e.rotateX(-Math.PI/2);const m=M(e,felt);m.position.set(x,.13,z);g.add(m);terr.push(m);return m};
 const L=[];const hill=(x,z,R,n,sd)=>{for(let i=0;i<n;i++){const m=layer(x+i*.05*(sd%2?1:-1),z-i*.09,R*(1-i*.27),.11,1.25,.72,sd+i);m.userData.y=.13+i*.11;L.push(m)}};
 hill(-1.05,-.38,.95,3,1);hill(1.05,-.42,.98,3,2);
 const top=(x,z)=>{let h=.13;return h};
 // clusters: x, z, height of the terrace they sit on
 const C=[[-1.18,.62,.13],[.1,.86,.13],[1.3,.60,.13],[-1.62,-.16,.25],[-.86,-.60,.47],[1.72,-.2,.25],[.82,-.66,.47]];
 const mini=mergeGeometries([new THREE.BoxGeometry(.066,.062,.058).translate(0,.043,0),new THREE.BoxGeometry(.084,.01,.08).translate(0,.007,0),new THREE.BoxGeometry(.078,.016,.07).translate(0,.081,0)]);
 const roof=new THREE.BoxGeometry(.094,.009,.088).translate(0,.093,0);
 const gm=mat({kind:'plain',color:'#5fb888',rough:.75,s:20}),rm=mat({kind:'plain',color:'#e2dac6',rough:.9,s:20});
 const A=new THREE.InstancedMesh(mini,gm,N),B=new THREE.InstancedMesh(roof,rm,N);A.castShadow=B.castShadow=A.receiveShadow=B.receiveShadow=true;A.frustumCulled=B.frustumCulled=false;g.add(A,B);
 const from=[],to=[];for(let i=0;i<N;i++){const c=i%20,r=Math.floor(i/20);from.push([(c-9.5)*.148+(rn(i,1)-.5)*.018,.13,(r-5.5)*.158+(rn(i,2)-.5)*.018,(rn(i,3)-.5)*.25]);const k=i%7,q=Math.floor(i/7),row=Math.floor(q/7),cl=q%7;to.push([C[k][0]+(cl-3+(row%2?.5:0)-.2)*.131+(rn(i,4)-.5)*.03,C[k][2],C[k][1]+(row-1.6)*.125+(rn(i,9)-.5)*.03+.03,(rn(i,4)-.5)*.6])}
 // little wooden houses
 const hs=[];C.forEach(([x,z,y],k)=>{const h=new THREE.Group();h.add(M(RB(.15,.12,.12,.006),K.maple,[0,.06,0]));const sh=new THREE.Shape([new THREE.Vector2(-.105,0),new THREE.Vector2(.105,0),new THREE.Vector2(0,.085)]);const rf=new THREE.ExtrudeGeometry(sh,{depth:.17,bevelEnabled:false});rf.translate(0,0,-.085);const rr=M(rf,K.red,[0,.118,0]);h.add(rr);h.add(M(new THREE.BoxGeometry(.03,.06,.004),K.walnut,[.02,.03,.061]));h.scale.setScalar(1.5);h.userData.s=1.5;h.position.set(x+(k%2?.16:-.14),y,z-.36);h.rotation.y=(rn(k,9)-.5)*.9;g.add(h);hs.push(h)});
 // bees
 const NB=260,bg=new THREE.SphereGeometry(.0135,8,6);bg.scale(1.4,1,1);const bees=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:'#e8a92c',roughness:.6,emissive:'#7a4a08',emissiveIntensity:.4}),NB);bees.frustumCulled=false;g.add(bees);
 const O=new THREE.Object3D(),P={k:0,gone:0,vil:0,time:0};
 g.userData.set=(vil,gone,time)=>{ // vil 0..1 farm to villages, gone 0..1 bees leaving
  for(let i=0;i<N;i++){const d=rn(i,5)*.55,t=ease((vil-d)/.45),a=from[i],b=to[i];const hop=Math.sin(Math.PI*t)*(.35+rn(i,6)*.35);O.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+hop,a[2]+(b[2]-a[2])*t);O.rotation.set(0,a[3]+(b[3]-a[3])*t,Math.sin(Math.PI*t)*.5*(rn(i,7)-.5));O.scale.setScalar(1);O.updateMatrix();A.setMatrixAt(i,O.matrix);B.setMatrixAt(i,O.matrix)}
  A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true;
  terr.forEach((m,i)=>{const t=ease(vil*1.8-(i%3)*.15);m.position.y=-.02+(m.userData.y+.02)*t;m.scale.set(.6+.4*t,Math.max(.01,t),.6+.4*t);m.visible=t>.01});
  hs.forEach((h,i)=>{const t=ease(vil*2.4-1-i*.06);h.visible=t>.01;h.scale.setScalar(1.55*Math.max(.01,t)*(1+.18*Math.sin(Math.PI*t)))});
  for(let i=0;i<NB;i++){const h=i%N,a=from[h],b=to[h];const go=ease((gone-rn(i,8)*.5)/.5),back=ease(vil*2-1);const w=time*(1.2+rn(i,1))+i;const cx=a[0]+(b[0]-a[0])*back,cz=a[2]+(b[2]-a[2])*back,cy=a[1]+(b[1]-a[1])*back;
   const away=go*(1-back);const ang=rn(i,3)*1.6-.2;O.position.set(cx+Math.cos(w)*.05+Math.cos(ang)*away*5,cy+.15+rn(i,2)*.12+Math.sin(w*1.7)*.03+away*(1.4+rn(i,4)*1.8),cz+Math.sin(w)*.05-Math.sin(ang)*away*4);O.rotation.set(0,w,0);O.scale.setScalar(Math.max(.001,1-Math.pow(away,3)));O.updateMatrix();bees.setMatrixAt(i,O.matrix)}bees.instanceMatrix.needsUpdate=true};
 g.userData.set(0,0,0);return g}
