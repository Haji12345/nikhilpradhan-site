import * as THREE from 'three';import {M} from './props.mjs';
const PCF=n=>THREE.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture[\s\S]*?\) \* 0\.2;/,`shadow=0.;for(int i=0;i<${n};i++){vec2 o=vogelDiskSample(i,${n},phi)*radius;shadow+=texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z-length(o)*.35));}shadow/=${n}.;`);
export function studio(R,S,col,taps=20){THREE.ShaderChunk.shadowmap_pars_fragment=PCF(taps);
 const e=new THREE.Scene();const bx=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(...p);e.add(m)};
 e.add(new THREE.Mesh(new THREE.BoxGeometry(24,16,24),new THREE.MeshBasicMaterial({color:new THREE.Color('#9c9080').multiplyScalar(.5),side:THREE.BackSide})));
 bx('#ffe6c4',9,[-8,5,6],[.5,6,5]);bx('#ffeeda',5,[0,7.6,1],[7,.3,5]);bx('#cfe0ff',2.2,[10,2,3],[.4,7,6]);bx('#ffd3a0',7,[8,4,-9],[4,6,.4]);bx('#c98f5a',.8,[0,-7.6,0],[20,.3,20]);
 const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(e,.03).texture;
 THREE.ShaderChunk.opaque_fragment+='\n{vec3 c=max(gl_FragColor.rgb,0.);float sC=.76,de=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p>=sC){float dd=1.-sC;float np=1.-dd*dd/(p+dd-sC);c*=np/p;float g=1.-1./(de*(p-np)+1.);c=mix(c,vec3(np),g);}c=clamp(c,0.,1.);gl_FragColor.rgb=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}';S.environmentIntensity=.55;
 const k=new THREE.DirectionalLight('#ffe9d2',2.7);k.position.set(-4.6,7.2,6.4);k.target.position.set(0,1.4,0);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-4.6,right:4.8,top:4.9,bottom:-3.6,near:1,far:26});k.shadow.radius=11;k.shadow.bias=-.0004;k.shadow.normalBias=.02;S.add(k,k.target);
 const r=new THREE.DirectionalLight('#ffcf9b',1.1);r.position.set(5,4.5,-6);S.add(r);
 // paper sweep
 const pr=[];for(let i=0;i<=90;i++){const t=i/90;if(t<.4)pr.push([12-t/.4*22,0]);else if(t<.7){const a=(t-.4)/.3*Math.PI/2;pr.push([-10-Math.sin(a)*5,5-Math.cos(a)*5])}else pr.push([-15,5+(t-.7)/.3*14])}
 const g=new THREE.PlaneGeometry(90,1,1,90),p=g.attributes.position;for(let i=0;i<p.count;i++){const j=Math.floor(i/2);p.setXYZ(i,(i%2?1:-1)*45,pr[j][1],pr[j][0])}g.computeVertexNormals();
 const sw=M(g,new THREE.MeshStandardMaterial({color:col,roughness:1,side:THREE.DoubleSide,envMapIntensity:.8}));sw.castShadow=false;sw.renderOrder=5;S.add(sw);return{key:k,sweep:sw,rim:r}}
