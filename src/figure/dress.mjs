import * as THREE from 'three';import {V,M,G,kit,RB,CY,tube,phone,hammer,hive,jar,pencil,lathe,pic,tex} from './props.mjs';import {mat} from './mats.mjs';import {bee} from './sets.mjs';
const print=(k,w,h,hang)=>{const g=G(M(RB(w+.05,h+.05,.012,.004),kit().paper));const s=M(new THREE.PlaneGeometry(w,h),pic(k,{r:.42,cc:.15,lit:.35}),[0,0,.0068]);s.castShadow=false;g.add(s);return g};
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export function camera(){const K=kit(),g=new THREE.Group();const body=mat({tex:'hide',color:'#24211f',b:'#6a625a',s:6,rough:.6,bump:.7,wear:0});const top=mat({kind:'plain',color:'#c9c4b8',rough:.38,metal:.6,s:12,env:1.3});
 g.add(M(RB(.36,.2,.13,.022,3),body));g.add(M(RB(.362,.052,.132,.018,3),top,[0,.112,0]));g.add(M(RB(.12,.05,.11,.014),top,[0,.152,0]));g.add(M(CY(.034,.034,.024,24),top,[.115,.15,0]),M(CY(.015,.015,.022,16),K.brass,[.052+.02,.148,.03]),M(CY(.026,.026,.022,24),K.black,[-.12,.149,0]));
 const L=new THREE.Group();L.rotation.x=Math.PI/2;L.position.set(.02,-.006,.06);L.add(M(lathe([[.02,0],[.092,0],[.095,.01],[.095,.045],[.088,.052],[.088,.09],[.092,.096],[.092,.125],[.084,.13],[.074,.128],[.07,.108],[0,.1]],48),K.black));L.add(M(CY(.0955,.0955,.008,48),K.brass,[0,.048,0]));
 L.add(M(new THREE.SphereGeometry(.09,32,12,0,Math.PI*2,0,.86),new THREE.MeshPhysicalMaterial({color:'#101a2c',roughness:.05,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.4}),[0,.052,0]));g.add(L);
 const fl=M(RB(.09,.034,.012,.004),new THREE.MeshStandardMaterial({color:'#fff6e0',emissive:'#fff1d0',emissiveIntensity:.15,roughness:.3}),[0,.153,.057]);g.add(fl);g.userData.flash=fl;return g}
function tripod(){const K=kit(),g=new THREE.Group();const top=V(0,.92,0);for(let i=0;i<3;i++){const a=i*2.094+.5,e=V(Math.sin(a)*.27,.01,Math.cos(a)*.27),m=top.clone().lerp(e,.5);const leg=(p,q,r,mt)=>{const d=q.clone().sub(p),o=M(CY(r,r,d.length(),12),mt);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.add(o)};leg(top,m,.021,K.walnut);leg(m,e,.014,K.maple);const c=M(CY(.025,.025,.03,14),K.brass);c.position.copy(m);g.add(c);g.add(M(new THREE.SphereGeometry(.02,12,8),K.rubber,[e.x,.018,e.z]))}
 g.add(M(CY(.05,.06,.05,20),K.black,[0,.94,0]),M(CY(.016,.016,.14,12),K.steel,[0,1.0,0]));
 // little film camera
 const c=new THREE.Group();c.position.set(0,1.15,0);c.rotation.y=-.25;c.add(M(RB(.15,.17,.28,.02),mat({kind:'plain',color:'#3c5a55',rough:.5,s:16,coat:.3})));const ln=M(lathe([[0,0],[.05,0],[.05,.06],[.06,.065],[.06,.1],[.045,.1],[.04,.085],[0,.085]],28),K.black,[0,0,.135],[Math.PI/2,0,0]);c.add(ln);
 for(const[z,r]of[[-.07,.085],[.085,.07]]){const R=M(CY(r,r,.036,32),K.black,[0,.085+r,z],[0,0,Math.PI/2]);c.add(R,M(CY(r*.35,r*.35,.042,20),K.brass,[0,.085+r,z],[0,0,Math.PI/2]));for(let i=0;i<5;i++){const a=i*1.2566;c.add(M(CY(r*.17,r*.17,.0375,12),K.maple,[0,.085+r+Math.sin(a)*r*.65,z+Math.cos(a)*r*.65],[0,0,Math.PI/2]))}}
 g.add(c);g.userData.reels=c;return g}
function film(k){ // a curl of film with real frames
 const t=canvasTex(1024,150,(x,w,h)=>{x.fillStyle='#1d1713';x.fillRect(0,0,w,h);const ks=['p-porec','p-tallinn','p-porec','p-sunset','p-porec'];ks.forEach((n,i)=>{const im=tex[n]?.image;if(im)x.drawImage(im,12+i*203,26,190,98)});x.fillStyle='#e9d9b8';for(let i=0;i<40;i++){x.fillRect(8+i*25.6,6,12,12);x.fillRect(8+i*25.6,132,12,12)}});
 const n=60,g=new THREE.PlaneGeometry(1,.15,n,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5;const a=u*2.4;p.setXYZ(i,-.42+u*.95,p.getY(i)+.085,Math.sin(u*9)*.045+u*.02)}g.computeVertexNormals();return M(g,new THREE.MeshPhysicalMaterial({map:t,side:THREE.DoubleSide,roughness:.3,clearcoat:.6}))}
function map(){const t=canvasTex(700,900,(x,w,h)=>{x.fillStyle='#efe4c8';x.fillRect(0,0,w,h);const g=(X,Y)=>Math.sin(X*.011+1.3)*Math.cos(Y*.009)+.6*Math.sin(X*.021-Y*.017)+.35*Math.sin(Y*.034+X*.008);
  const im=x.getImageData(0,0,w,h),d=im.data;for(let y=0;y<h;y++)for(let X=0;X<w;X++){const v=g(X,y),k=(y*w+X)*4,f=Math.abs((v*5.5)%1);const e=Math.min(f,1-f)/ (5.5*.03);const c=v>.5?[206,184,140]:v>-.2?[222,208,166]:[196,204,164];const n=Math.random()*8;for(let q=0;q<3;q++)d[k+q]=c[q]-n-(e<.55?34:0)}x.putImageData(im,0,0);
  x.strokeStyle='#6b4b2a';x.lineWidth=5;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#3a2a1c';x.font='44px "Young Serif",serif';x.fillText('Lachung',118,128);x.font='36px "Young Serif",serif';x.fillText('Nearest airport',330,832);
  x.font='58px "Young Serif",serif';x.fillStyle='#f6ecd4';x.fillRect(66,440,196,108);x.fillRect(440,330,206,108);x.fillStyle='#234a63';x.fillText('74 km',80,490);x.fillStyle='#a8362a';x.fillText('428 km',452,380);x.fillStyle='#3a2a1c';x.font='29px "Schibsted Grotesk",sans-serif';x.fillText('straight line',80,532);x.fillText('by road',452,422)});
 const K=kit(),g=new THREE.Group(),w=.74,h=.95;g.add(M(RB(w+.07,h+.07,.035,.01),K.walnut));const s=M(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.95}),[0,0,.0185]);s.castShadow=false;g.add(s);
 const P=(x,y,z=.034)=>V((x/700-.5)*w,(.5-y/900)*h,z);const a=P(150,165),b=P(530,770);
 const pin=(p,c)=>{g.add(M(new THREE.SphereGeometry(.024,18,12),mat({kind:'plain',color:c,rough:.3,coat:.8,s:9}),[p.x,p.y,.062]),M(CY(.004,.004,.05,8),K.steel,[p.x,p.y,.036],[Math.PI/2,0,0]))};pin(a,'#234a63');pin(b,'#234a63');
 g.add(M(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),2,.0055,8),mat({kind:'plain',color:'#234a63',rough:.9,s:60})));
 const rd=[[150,165],[250,190],[330,150],[420,210],[380,290],[290,300],[250,360],[330,400],[410,470],[520,500],[600,560],[560,640],[470,600],[390,590],[300,620],[210,590],[130,640],[150,720],[240,760],[330,710],[420,730],[530,770]];const c=new THREE.CatmullRomCurve3(rd.map(q=>P(q[0],q[1],.029)));
 g.add(M(new THREE.TubeGeometry(c,220,.0078,8),mat({kind:'plain',color:'#b8382a',rough:.9,s:60})));g.userData={a,b,c};
 {const t=new THREE.Group(),bd=mat({kind:'plain',color:'#3f6b58',rough:.4,coat:.6,s:9});t.add(M(RB(.085,.026,.046,.007),bd,[0,.02,0]),M(RB(.045,.026,.042,.007),K.paper,[-.008,.043,0]));for(const x of[-.027,.027])for(const z of[-.024,.024])t.add(M(CY(.012,.012,.01,14),K.black,[x,.008,z],[Math.PI/2,0,0]));t.scale.setScalar(1.25);g.add(t);const X=V(),Y=V(),Z=V(),mm=new THREE.Matrix4();g.userData.car=u=>{const q=c.getPointAt(u),d=c.getTangentAt(u);X.copy(d);Y.set(0,0,1);Z.crossVectors(X,Y).normalize();mm.makeBasis(X,Y,Z);t.quaternion.setFromRotationMatrix(mm);t.position.copy(q).add(V(0,0,.006))}}
 // easel
 const e=G(g);g.position.set(0,.83,.03);g.rotation.x=-.12;for(const s of[-1,1])e.add(M(RB(.04,1.42,.03,.008),K.maple,[s*.24,.69,-.015],[-.12,0,s*.09]));e.add(M(RB(.04,1.3,.03,.008),K.maple,[0,.63,-.2],[.2,0,0]));e.add(M(RB(.82,.035,.09,.01),K.maple,[0,.325,.1]));e.userData=g.userData;e.userData.map=g;return e}
function magnifier(){const K=kit(),g=new THREE.Group();g.add(M(lathe([[0,-.2],[.022,-.195],[.027,-.12],[.02,0],[.017,.06],[.021,.07],[0,.07]],20),K.walnut,[0,0,0],[0,0,-Math.PI/2]));g.add(M(CY(.013,.013,.06,12),K.brass,[.09,0,0],[0,0,Math.PI/2]));g.add(M(new THREE.TorusGeometry(.125,.014,12,48),K.brass,[.245,0,0]));
 const gl=M(new THREE.SphereGeometry(.122,36,16),new THREE.MeshPhysicalMaterial({color:'#eaf6fb',roughness:.02,transparent:true,opacity:.2,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2}),[.245,0,0]);gl.scale.z=.13;gl.castShadow=false;g.add(gl);return g}
function notebook(c,w=.3,h=.4,t=.05){const K=kit(),g=new THREE.Group();const m=mat({tex:'hide',color:c,b:'#fff',s:6,rough:.7,bump:.4,wear:.2});g.add(M(RB(w,t,h,.006),K.paper),M(RB(w+.02,.012,h+.02,.005),m,[0,t/2+.004,0]),M(RB(w+.02,.012,h+.02,.005),m,[0,-t/2-.004,0]),M(RB(.014,t+.014,h+.02,.006),m,[-w/2-.004,0,0]));g.add(M(RB(.012,t+.026,h+.024,.004),K.black,[w/2-.05,0,0]));return g}
export const dress={builder(F){const K=kit(),r=F.root,A={};
 const ph=phone();ph.position.set(0,-.215,.055);ph.rotation.z=Math.PI;F.b.Lha.add(ph);A.phone=ph;
 const hm=hammer();hm.position.set(.06,-.185,.085);hm.scale.setScalar(1.25);F.b.Rha.add(hm);A.hammer=hm;
 F.pin(M(RB(.12,.1,.018,.008),K.brass,[0,1.302,.35]));F.pin(M(RB(.075,.055,.012,.004),K.leather,[0,1.302,.356]));
 for(const s of[-1,1]){F.up.add(M(RB(.085,.075,.02,.008),K.brass,[s*.176,1.945,.327],[-.12,s*.2,0]));F.up.add(M(CY(.017,.02,.014,16),K.brass,[s*.176,1.945,.341],[Math.PI/2,0,0]))}
 for(const y of[2.10,2.225])F.up.add(M(CY(.018,.018,.01,18),K.maple,[0,y,y>2.2?.222:.262],[Math.PI/2-.35,0,0]));
 const pc=pencil(.26);pc.position.set(-.41,1.29,.2);pc.rotation.z=.16;F.pin(pc);
 const rl=M(RB(.03,.34,.012,.003),mat({kind:'plain',color:'#e3b04a',rough:.6,s:20}),[-.34,1.3,.215],[0,.6,-.1]);F.pin(rl);
 const h=hive();h.position.set(-.70,0,.02);h.rotation.y=.34;h.scale.setScalar(.94);r.add(h);A.hive=h;const j=jar(.46);j.position.set(-.68,.566,.05);j.rotation.y=.12;r.add(j);A.jar=j;
 // a crate for the boot, slatted, with rope handles
 const cr=new THREE.Group();cr.add(M(RB(.50,.025,.44,.006),K.oak,[0,.2475,0]));for(const y of[.065,.17]){for(const z of[-1,1])cr.add(M(RB(.50,.085,.022,.006),K.maple,[0,y,z*.21]));for(const x of[-1,1])cr.add(M(RB(.022,.085,.40,.006),K.maple,[x*.239,y,0]))}for(const x of[-1,1])for(const z of[-1,1])cr.add(M(RB(.035,.23,.035,.005),K.oak,[x*.215,.12,z*.185]));cr.add(M(RB(.44,.2,.38,.004),K.walnut,[0,.115,0]));cr.position.set(.47,0,.43);cr.rotation.y=.2;r.add(cr);
 // the one bee that never left
 const be=bee(.95);r.add(be);A.bee=(T,still)=>{const a=still?.9:T*1.15,x=-.70+Math.cos(a)*.40,z=.10+Math.sin(a)*.34;be.position.set(x,.98+Math.sin(a*2.3)*.09,z);be.rotation.set(0,-a-Math.PI/2+Math.PI,Math.sin(a*3)*.12);be.userData.w.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.75+.5*Math.sin(T*46)*(still?0:1)))};F.props=A},
photographer(F){const K=kit(),r=F.root,A={};const c=camera();c.position.set(.02,1.67,.475);c.rotation.set(-.06,-.04,.03);F.up.add(c);A.cam=c;
 for(const s of[-1,1])F.up.add(M(tube(s<0?[[-.17,1.77,.45],[-.22,1.95,.36],[-.27,2.14,.26],[-.29,2.29,.05]]:[[.2,1.77,.45],[.24,1.95,.36],[.28,2.14,.26],[.29,2.29,.05]],.013,30,8),K.leather));
 const p=print('p-car',.42,.28);p.position.set(.02,-.33,.06);p.rotation.set(0,0,Math.PI+.1);F.b.Lha.add(p);A.print=p;
 const t=tripod();t.position.set(.84,0,.02);t.rotation.y=-.45;t.scale.setScalar(1.08);r.add(t);A.tri=t;const be=bee(.62);be.position.set(.03,1.43,.12);be.rotation.set(0,.7,0);t.add(be);A.bee=(T,still)=>{const w=still?0:Math.max(0,Math.sin(T*.7)-.86)*7;be.userData.w.forEach((o,i)=>o.rotation.x=(i?1:-1)*(1.15-.5*w*(.5+.5*Math.sin(T*50))))};
 const st=(k,w,h,x,z,ry)=>{const o=print(k,w,h);const q=G(o,M(RB(w*.6,.05,.07,.008),K.maple,[0,.025,0]));o.position.set(0,h/2+.045,0);o.rotation.x=-.09;q.position.set(x,0,z);q.rotation.y=ry;r.add(q)};
 st('p-sunset',.34,.226,-.70,.22,.32);
 const f=film();f.position.set(.40,0,.78);f.scale.setScalar(.9);f.rotation.y=-.18;r.add(f);F.props=A},
cook(F){const K=kit(),r=F.root,A={};
 const pan=new THREE.Group(),in_=new THREE.Group();pan.add(in_);const ir=mat({kind:'plain',color:'#33312f',rough:.42,metal:.35,s:26,env:1.4});
 in_.add(M(lathe([[0,0],[.2,0],[.215,.008],[.25,.07],[.256,.072],[.258,.066],[.226,-.006],[.205,-.018],[0,-.018]],56),ir,[0,0,0],[Math.PI/2,0,0]));in_.position.set(-.56,0,0);
 pan.add(M(RB(.3,.03,.022,.01),ir,[-.21,0,.045],[0,.1,0]));pan.add(M(lathe([[0,-.13],[.018,-.127],[.024,-.06],[.019,.08],[.022,.13],[0,.135]],18),K.walnut,[.0,0,.03],[0,.1,-Math.PI/2]));pan.position.set(0,-.185,.07);F.b.Lha.add(pan);A.pan=pan;
 const sp=new THREE.Group();sp.add(M(lathe([[0,-.25],[.017,-.247],[.018,-.1],[.014,.2],[.016,.3],[0,.3]],14),K.maple,[0,0,0],[0,0,-Math.PI/2]));const bw=M(new THREE.SphereGeometry(.1,28,18),K.maple,[.37,0,0]);bw.scale.set(1.05,.62,.22);sp.add(bw);sp.position.set(.02,-.185,.085);sp.rotation.x=1.2;F.b.Rha.add(sp);A.spoon=sp;
 // chopping block with the honey on it
 const b=new THREE.Group();b.add(M(RB(.52,.1,.42,.02),K.oak,[0,.62,0]));for(const x of[-1,1])for(const z of[-1,1])b.add(M(CY(.026,.02,.6,14),K.walnut,[x*.19,.3,z*.14],[z*.07,0,-x*.07]));b.add(M(RB(.4,.03,.03,.008),K.walnut,[0,.24,.155]));b.position.set(.80,0,-.05);b.rotation.y=-.1;b.scale.setScalar(.95);r.add(b);
 const j=jar(.46);j.position.set(.69,.637,-.02);j.rotation.y=.28;r.add(j);A.jar=j;const be=bee(.7);be.position.set(.70,1.145,.0);be.rotation.y=.8;r.add(be);A.bee=(T,still)=>{const w=still?0:Math.max(0,Math.sin(T*.8+1)-.8)*5;be.rotation.y=.8+(still?0:Math.sin(T*.35)*.7);be.userData.w.forEach((o,i)=>o.rotation.x=(i?1:-1)*(1.15-.5*w*(.5+.5*Math.sin(T*50))))};
 const bowl=M(lathe([[0,.012],[.05,.012],[.06,0],[.07,0],[.075,.014],[.13,.085],[.135,.1],[.128,.1],[.07,.026],[0,.022]],40),mat({kind:'plain',color:'#e9dfca',rough:.4,coat:.6,s:16}),[.92,.637,-.02]);r.add(bowl);
 // buttons
 F.props=A},
analyst(F){const K=kit(),r=F.root,A={};const m=map();m.position.set(.92,0,-.36);m.rotation.y=-.5;m.scale.setScalar(1.16);r.add(m);A.map=m;
 const mg=magnifier();mg.position.set(.03,-.185,.085);mg.rotation.x=1.05;mg.scale.setScalar(1.12);F.b.Rha.add(mg);A.mag=mg;
 const pr=mat({kind:'plain',color:'#e6d6ae',rough:.95,s:20});pr.side=THREE.DoubleSide;const pt=new THREE.Group();pt.add(M(lathe([[0,.01],[.115,0],[.13,.015],[.135,.3],[.125,.3],[.118,.03],[0,.03]],40),mat({kind:'plain',color:'#3f5a63',rough:.4,coat:.5,s:14})));
 for(const[x,z,l,a,b,c]of[[-.04,.02,.86,.10,.06,K.red],[.05,-.03,.98,-.12,-.06,K.green],[.03,.06,.70,-.05,.13,K.red]]){const q=new THREE.Group();q.add(M(new THREE.CylinderGeometry(.045,.045,l,26,1,true),pr),M(new THREE.CylinderGeometry(.026,.026,l+.003,20,1,true),pr,[0,0,.006]),M(CY(.0475,.0475,.022,26),c,[0,l*.22,0]));q.position.set(x,l/2+.03,z);q.rotation.set(b,0,a);pt.add(q)}pt.position.set(-.72,0,-.28);r.add(pt);A.roll=pt;
 // an open notebook, half filled
 const nb=new THREE.Group();const pg=canvasTex(256,340,(x,w,h)=>{x.fillStyle='#f6eedb';x.fillRect(0,0,w,h);x.strokeStyle='#4a4038';x.lineWidth=4;x.lineCap='round';for(let i=0;i<8;i++){x.beginPath();const e=w-34-(i==7?110:i%3*16);for(let a=30;a<e;a+=7)x.lineTo(a,48+i*32+Math.sin(a*.4+i*2)*2.6);x.stroke()}});const pm=new THREE.MeshStandardMaterial({map:pg,roughness:.95});const cv=mat({tex:'hide',color:'#a8442f',b:'#fff',s:6,rough:.7,bump:.4,wear:.2});
 for(const q of[-1,1]){const h=new THREE.Group();h.add(M(RB(.25,.33,.014,.005),cv,[q*.128,0,-.012]),M(RB(.232,.31,.02,.004),K.paper,[q*.12,0,.004]));const f=M(new THREE.PlaneGeometry(.226,.304),pm,[q*.12,0,.0147]);f.castShadow=false;h.add(f);h.rotation.y=-q*.22;nb.add(h)}
 F.b.Lha.add(nb);nb.position.set(.03,-.20,.085);nb.rotation.set(-.25,0,Math.PI-.25);A.nb=nb;
 const be=bee(.8);be.position.set(.63,1.98,-1.30);A.bee=(T,still)=>{m.userData.car(still?.36:(T*.012+.2)%1);be.userData.w.forEach((o,i)=>o.rotation.x=(i?1:-1)*(1.2-(still?0:.25*Math.max(0,Math.sin(T*.9)))))};
 [['#3f5a63',-.50,.05,.62,.25],['#a8442f',-.485,.115,.61,.12],['#d99a2e',-.5,.18,.62,.38]].forEach(([c,x,y,z,ry],i)=>{const n=notebook(c,.36-i*.03,.26-i*.02,.045);n.position.set(x,y-.012,z);n.rotation.y=ry;r.add(n)});
 F.props=A}};
// the pencil runs along the temple and tucks behind the real ear, which is cut free of the card
export const headExtras=c=>{const p=pencil(.37),{pt,T}=c.userData;const a=pt([.925,.475]);p.position.set(a[0]+.050,a[1]-.045,T/2+.0195);p.rotation.set(0,0,Math.PI+.52);return p};
