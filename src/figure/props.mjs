import * as THREE from 'three';import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';import {mat} from './mats.mjs';
export const V=(...a)=>new THREE.Vector3(...a);
export const M=(g,m,p,r)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(p)o.position.set(...p);if(r)o.rotation.set(...r);return o};
export const G=(...c)=>{const g=new THREE.Group();c.forEach(o=>o&&g.add(o));return g};
export const RB=(x,y,z,r=.012,s=2)=>new RoundedBoxGeometry(x,y,z,s,Math.min(r,x/2.01,y/2.01,z/2.01));
export const CY=(a,b,h,n=28)=>new THREE.CylinderGeometry(a,b,h,n);
export const lathe=(pts,n=56)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
export const tube=(pts,r,n=40,m=8,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed),n,r,m,closed);
let C;export const kit=()=>C||(C={
 maple:mat({kind:'wood',color:'#e6c79c',b:'#c49a66',s:3,rough:.6,coat:.12,coatR:.5}),
 oak:mat({kind:'wood',gx:1,color:'#b88a58',b:'#946539',s:1.5,rough:.55,coat:.3,coatR:.45}),
 walnut:mat({kind:'wood',color:'#7d5231',b:'#472a16',s:2.2,rough:.5,coat:.35,coatR:.4}),
 green:mat({kind:'wood',color:'#63b98a',b:'#4fa577',s:2.4,rough:.7,bump:1.4}),
 steel:mat({kind:'plain',color:'#d5d7d6',rough:.36,metal:.75,s:9,env:1.5}),
 iron:mat({kind:'plain',color:'#2c2c2e',rough:.5,metal:.6,s:12}),
 brass:mat({kind:'plain',color:'#e0b45c',rough:.34,metal:.8,s:12,env:1.5}),
 black:mat({kind:'plain',color:'#1b1a1a',rough:.48,s:20,coat:.3}),
 rubber:mat({kind:'plain',color:'#26221f',rough:.85,s:20}),
 paper:mat({kind:'plain',color:'#f3ecdc',rough:.95,s:22}),
 card:mat({kind:'plain',color:'#e6dac4',s:26,rough:.95,wear:0,dirt:0}),
 kraft:mat({kind:'plain',color:'#b98f61',rough:.95,s:28}),
 tarp:mat({color:'#cfc6b0',tex:'plain',s:6,rough:.7,bump:.4}),
 cotton:mat({color:'#f0e8d8',tex:'plain',s:7,bump:.6}),
 red:mat({kind:'plain',color:'#b8452f',rough:.6,s:10,coat:.2}),
 leather:mat({color:'#8a4f28',tex:'hide',s:3.4,rough:.6,bump:.5,coat:.12}),
});
export const tex={};export const loadTex=(k,src,srgb=true)=>new Promise(r=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;tex[k]=t;r(t)};i.onerror=()=>r(null);i.src=src});
export const pic=(k,o={})=>new THREE.MeshPhysicalMaterial({map:tex[k],roughness:o.r??.6,clearcoat:o.cc??0,clearcoatRoughness:.2,envMapIntensity:o.e??.7,...(o.lit?{emissive:'#ffffff',emissiveMap:tex[k],emissiveIntensity:o.lit}:{})});
export function jar(h=.42){const K=kit();const r=.105,g=new THREE.Group();
 const honey=new THREE.MeshPhysicalMaterial({color:'#5a2408',roughness:.12,clearcoat:1,clearcoatRoughness:.06,emissive:'#6b2a04',emissiveIntensity:.22});
 const glass=new THREE.MeshPhysicalMaterial({color:'#d9d2a8',roughness:.08,transparent:true,opacity:.42,clearcoat:1,clearcoatRoughness:.05});
 g.add(M(lathe([[0,0],[r*.9,0],[r*.985,.012],[r,.03],[r,.44],[r*.96,.462],[0,.462]]),honey));
 g.add(M(lathe([[r*1.005,.44],[r*1.0,.47],[r*.93,.492],[r*.76,.51],[r*.74,.545],[0,.545]]),glass));
 g.add(M(lathe([[0,.592],[r*.74,.592],[r*.8,.586],[r*.82,.572],[r*.82,.542],[r*.8,.535],[0,.535]]),K.black));
 const lb=new THREE.CylinderGeometry(r*1.012,r*1.012,.40,64,1,true,-Math.PI/2,Math.PI);const p=lb.attributes.position,u=lb.attributes.uv;for(let i=0;i<p.count;i++)u.setX(i,.5+p.getX(i)/(r*1.012)*.495);
 g.add(M(lb,new THREE.MeshPhysicalMaterial({map:tex.label,emissive:'#ffffff',emissiveMap:tex.label,emissiveIntensity:.22,roughness:.55,clearcoat:.35,clearcoatRoughness:.3}),[0,.236,0]));
 g.add(M(new THREE.CylinderGeometry(r*1.01,r*1.01,.33,40,1,true,Math.PI/2,Math.PI),K.paper,[0,.2,0]));
 g.scale.setScalar(h/.592);return g}
export function hive(){const K=kit(),g=new THREE.Group();const w=.46,d=.4;
 g.add(M(RB(w+.12,.035,d+.14,.006),K.green,[.0,.105,.03]));
 for(const x of[-.17,.17])g.add(M(RB(.055,.09,d,.008),K.oak,[x,.045,0]));
 // two boxes of planks with a clay-coloured joint, as in the photo
 const planks=(y,h,sx)=>{for(const s of[-1,1]){g.add(M(RB(w*sx,h,.03,.007),K.green,[0,y,s*(d/2-.015)]));g.add(M(RB(.03,h,d-.062,.007),K.green,[s*(w*sx/2-.015),y,0]))}};
 planks(.215,.18,1);g.add(M(RB(w-.012,.02,d-.012,.004),K.leather,[0,.313,0]));planks(.405,.165,.985);
 g.add(M(RB(w+.05,.085,d+.06,.01),K.green,[0,.53,0]));
 g.add(M(RB(.13,.022,.02,.008),K.iron,[0,.14,d/2+.002]));g.add(M(CY(.011,.011,.01,14),K.iron,[.06,.535,d/2+.031],[Math.PI/2,0,0]));
 const rf=new THREE.BoxGeometry(w+.17,.022,d+.17,14,1,14),p=rf.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-Math.max(0,Math.abs(x)-.255)*.5-Math.max(0,Math.abs(z)-.225)*.5+Math.sin(x*19+z*7)*.004+Math.sin(z*23-x*5)*.003)}rf.computeVertexNormals();
 g.add(M(rf,K.tarp,[0,.59,0]));g.userData.top=.602;return g}
export function phone(){const K=kit(),g=new THREE.Group();g.add(M(RB(.235,.42,.022,.024,4),K.black));const s=M(new THREE.PlaneGeometry(.212,.371),new THREE.MeshBasicMaterial({map:tex.login,toneMapped:false,color:'#f2ede4'}),[0,-.003,.0116]);s.castShadow=false;g.add(s);return g}
export function hammer(){const K=kit(),g=new THREE.Group(); // handle along x, head at +x
 g.add(M(lathe([[0,-.27],[.021,-.265],[.024,-.2],[.019,-.05],[.0165,.12],[.018,.29],[0,.29]],18),K.maple,[0,0,0],[0,0,-Math.PI/2]));
 g.add(M(RB(.062,.075,.062,.012),K.steel,[.27,0,0]));g.add(M(CY(.034,.03,.07,22),K.steel,[.27,-.07,0]));g.add(M(CY(.037,.037,.022,22),K.steel,[.27,-.112,0]));
 for(const s of[-1,1]){const c=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(.27,.02,s*.013),V(.27,.12,s*.016),V(.215,.165,s*.026)),12,.0125,8);g.add(M(c,K.steel))}return g}
export function pencil(l=.3){const K=kit(),g=new THREE.Group();g.add(M(CY(.0125,.0125,l,6),mat({kind:'plain',color:'#d79a2b',rough:.4,coat:.5,s:9})));g.add(M(CY(.0125,.003,.04,6),K.maple,[0,-l/2-.02,0]));g.add(M(CY(.0036,.0008,.012,6),K.black,[0,-l/2-.037,0]));g.add(M(CY(.0135,.0135,.022,10),K.brass,[0,l/2+.008,0]));g.add(M(CY(.012,.012,.022,10),K.red,[0,l/2+.028,0]));return g}
