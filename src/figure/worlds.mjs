// A landscape for each character, cut from card and hung at the back of the same small theatre.
// Builder keeps hills() exactly as it was. The Photographer flies: Morocco, Cairo, Dahab, Strasbourg, Tallinn, Poreč. The Cook has an evening hillside town by a river. The Analyst has the land as a paper map.
// Every place owns two numbers that chase a target: X (how far along the journey it has slid) and one 0..1 "up" per piece (ground rises, landmarks unfold like a pop-up book).
// There is no from/to timeline, so go() can be called at any moment and the scenery simply heads somewhere else.
import * as THREE from 'three';import {V,M,G,kit,RB,CY,lathe,tube} from './props.mjs';import {mat} from './mats.mjs';import {hills,tail} from './sets.mjs';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const rn=(i,k)=>{const s=Math.sin(i*91.7+k*47.3)*43758.5;return s-Math.floor(s)};
// bg: sky and sweep. edge: the CSS --bg that fades in under the text. floor: the sheet of paper under the plinths. key/rim: light colours.
export const PLACES={
 himalaya:{bg:'#5c7d72',edge:'#3f5b52',floor:'#5c7d72',key:'#ffe9d2',rim:'#ffcf9b'},
 morocco:{label:'Morocco',bg:'#4c7193',edge:'#2f4a61',floor:'#b0774c',key:'#ffe4c4',rim:'#ffc383'},
 cairo:{label:'Cairo',bg:'#6d7472',edge:'#474d4a',floor:'#96805c',key:'#fff0da',rim:'#ffd9a4'},
 strasbourg:{label:'Strasbourg',bg:'#3d4f6b',edge:'#283650',floor:'#56617a',key:'#ffe8d2',rim:'#ffc890'},
 tallinn:{label:'Tallinn',bg:'#2f6673',edge:'#234c57',floor:'#a9b6b8',key:'#fdeadb',rim:'#ffd9b0'},
 dahab:{label:'Dahab',bg:'#93665f',edge:'#5f3f45',floor:'#b98a5e',key:'#ffe0c2',rim:'#ffb27a'},
 porec:{label:'Poreč',bg:'#2f6a8c',edge:'#234e6a',floor:'#b3a68e',key:'#fff1dc',rim:'#ffe2b4'},
 liege:{bg:'#8a5f38',edge:'#573a20',floor:'#7a6248',key:'#ffe3bf',rim:'#ffbe78'},
 map:{bg:'#735a6b',edge:'#4b3543',floor:'#8d7f78',key:'#ffecd8',rim:'#ffd2a4'}};
const HOME={builder:'himalaya',cook:'liege',analyst:'map'},TRIP=['morocco','cairo','dahab','strasbourg','tallinn','porec'];
// ---- card, scissors, glue
const cm={};const col=c=>cm[c]||=mat({kind:'plain',color:c,rough:1,s:7,wear:0,dirt:0});
let LM;const lit=()=>LM||=[['#ffc56e','#ff9d2e',1.05],['#ffd994','#ffb24a',1.25]].map(([c,e,i])=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i,roughness:.8}));
let SM;const shadeM=()=>SM||=new THREE.MeshBasicMaterial({color:'#120a08',transparent:true,opacity:.26,depthFunc:THREE.LessDepth});
const sh=pts=>pts instanceof THREE.Shape?pts:new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));
const ell=(x,y,a,b=a,r=0,n=26)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832,c=Math.cos(t)*a,s=Math.sin(t)*b;return[x+c*Math.cos(r)-s*Math.sin(r),y+c*Math.sin(r)+s*Math.cos(r)]});
const limb=(x0,y0,x1,y1,a,b=a)=>{const l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l;return[[x0+nx*a,y0+ny*a],[x0-nx*a,y0-ny*a],[x1-nx*b,y1-ny*b],[x1+nx*b,y1+ny*b]]};
const box=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
const arch=(x,y,w,h)=>{const p=[[x-w/2,y],[x+w/2,y]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;p.push([x+Math.cos(t)*w/2,y+h-w/2+Math.sin(t)*w/2])}return p};
// Cut: collects shapes by colour and height, and glues each pile into one mesh. Pieces marked sil also drop a soft shadow on whatever is behind.
class Cut{constructor(z){this.z=z;this.b=new Map;this.s=[]}
 add(c,pts,dz=0,o={}){const k=c+'|'+dz+'|'+(o.d??.05)+'|'+(o.b??.008);if(!this.b.has(k))this.b.set(k,{c,dz,d:o.d??.05,bv:o.b??.008,S:[]});this.b.get(k).S.push(sh(pts));if(o.sil)this.s.push(sh(pts));return this}
 mesh(){const g=new THREE.Group();for(const q of this.b.values()){const e=new THREE.ExtrudeGeometry(q.S,{depth:q.d,bevelEnabled:q.bv>0,bevelSize:q.bv,bevelThickness:q.bv,bevelSegments:1,curveSegments:14});const o=M(e,q.c[0]=='@'?lit()[+q.c[1]]:col(q.c));o.position.z=this.z+q.dz;o.castShadow=o.receiveShadow=false;g.add(o)}
  if(this.s.length){const o=new THREE.Mesh(new THREE.ShapeGeometry(this.s),shadeM());o.position.set(.10,-.07,this.z-.10);g.add(o)}return g}}
const smooth=(P,n=90)=>new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],0)),false,'centripetal').getPoints(n).map(p=>[p.x,p.y]);
const rough=(ys,am,sd,o=5,X=16)=>{for(let k=0;k<o;k++){const n=[];for(let i=0;i<ys.length-1;i++)n.push(ys[i],(ys[i]+ys[i+1])/2+(rn(i,sd+k)-.5)*am);n.push(ys.at(-1));ys=n;am*=.52}return ys.map((y,i)=>[-X+i/(ys.length-1)*2*X,y])};
const at=(P,x)=>{for(let i=1;i<P.length;i++)if(P[i][0]>=x){const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*t}return P.at(-1)[1]};
// glue a still group into one mesh per material, so a town costs a handful of draw calls
const glue=o=>{o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),B=new Map;o.traverse(m=>{if(!m.isMesh)return;let g=m.geometry.clone();if(g.index)g=g.toNonIndexed();for(const k in g.attributes)if(k!='position'&&k!='normal')g.deleteAttribute(k);g.applyMatrix4(inv.clone().multiply(m.matrixWorld));(B.get(m.material)||B.set(m.material,[]).get(m.material)).push(g);m.geometry.dispose()});
 const r=new THREE.Group();r.position.copy(o.position);r.scale.copy(o.scale);for(const[m,G2]of B){const q=M(mergeGeometries(G2),m);q.castShadow=q.receiveShadow=false;r.add(q)}return r};
// a place: ground sheets that slide and rise, landmarks that unfold
class Place{constructor(){this.g=new THREE.Group();this.it=[];this.idle=[];this.X=0;this.VX=0;this.TX=0;this.up=0;this.wait=0;this.g.visible=false}
 ground(z,pts,c,edge='#efe4cd',f=1,h=6){const s=new THREE.Shape(),[tl,tr]=tail(pts,-z);s.moveTo(...tl[0]);[...tl.slice(1),...pts,...tr].forEach(p=>s.lineTo(...p));const o=G(M(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),col(c),[0,0,z]));o.children[0].castShadow=false;
  if(edge){const e=M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],.03)),false,'catmullrom',.05),pts.length*2,.017,5),col(edge),[0,0,z]);e.castShadow=false;o.add(e);for(const q of[[...tl,pts[0]],[pts.at(-1),...tr]]){const t=M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(p=>V(p[0],p[1],.03)),false,'catmullrom',.05),q.length*2,.017,4),col(edge),[0,0,z]);t.castShadow=false;o.add(t)}}return this.put(o,{t:'g',f,h})}
 put(o,{t='g',f=1,h=6,d=0}={}){this.g.add(o);this.it.push({o,t,f,h,d,p:0,v:0,y:o.position.y});return o}
 pop(o,y0,z0,d=0,f=1){const g=new THREE.Group();g.position.set(0,y0,z0);o.position.x-=0;o.position.y-=y0;o.position.z-=z0;g.add(o);this.g.add(g);this.it.push({o:g,t:'p',f,d,p:0,v:0});return o}
 hang(o,d=.1,f=.9){return this.put(o,{t:'h',f,d,h:4})}
 show(){for(const i of this.it){const x=this.X*i.f;i.o.position.x=x;if(i.t=='p'){i.o.rotation.x=-(1-i.p)*1.5;i.o.visible=i.p>.02}else i.o.position.y=i.y+(i.t=='h'?1:-1)*i.h*(1-i.p)}}
 snap(on){this.X=this.TX=this.VX=0;this.up=on?1:0;this.wait=0;for(const i of this.it){i.p=this.up;i.v=0}this.g.visible=!!on;if(on)this.show()}
 step(dt){ // true while something still moves
  if(!this.g.visible&&!this.up)return false;if(this.wait>0){this.wait-=dt;return true}this.g.visible=true;let b=false;
  if(this.gone)this.VX+=(-36-this.VX)*1.9*dt;else this.VX+=((this.TX-this.X)*(this.slid?10:15)-this.VX*(this.slid?6.1:7.4))*dt;this.X+=this.VX*dt;if(Math.abs(this.TX-this.X)>.01||Math.abs(this.VX)>.02)b=true;else{this.X=this.TX;this.VX=0}
  this.age=this.up?(this.age||0)+(Math.abs(this.X)<11?dt:0):0;let vis=false;
  for(const i of this.it){const T=this.up&&(i.t=='g'&&this.slid?1:this.age>i.d)?1:0;if(this.slid&&i.t=='g'&&this.up){i.p=1;i.v=0}const k=T?(i.t=='p'?120:90):60,c=T?(i.t=='p'?11.5:15):15.5;i.v+=((T-i.p)*k-i.v*c)*dt;i.p+=i.v*dt;if(!T&&i.p<.004){i.p=0;i.v=0}if(Math.abs(T-i.p)>.002||Math.abs(i.v)>.01)b=true;else{i.p=T;i.v=0}if(i.p>.004)vis=true}
  if(!this.up&&(!vis||Math.abs(this.X)>62)){this.snap(0);return false}this.show();return b}}
// ---- pieces
const cloudShape=()=>{const s=new THREE.Shape();s.moveTo(-.85,0);s.bezierCurveTo(-1.05,.3,-.7,.46,-.5,.36);s.bezierCurveTo(-.42,.72,.12,.74,.2,.44);s.bezierCurveTo(.42,.66,.86,.44,.72,.16);s.bezierCurveTo(.98,.14,.94,0,.8,0);s.lineTo(-.85,0);return s};
function camel(C,x,y,s,c='#4a2519',rug='#c9482f'){const q=p=>p.map(([a,b])=>[x+a*s,y+b*s]);const o={sil:0,b:.006};C.add(c,q(ell(0,.62,.36,.17)),0,o).add(c,q(ell(-.02,.80,.17,.16)),0,o).add(c,q(limb(.27,.62,.50,.80,.10,.06)),0,o).add(c,q(limb(.47,.74,.54,1.02,.065,.05)),0,o).add(c,q(ell(.62,1.03,.13,.058,-.12)),0,o).add(c,q([[.52,1.05],[.56,1.14],[.6,1.05]]),0,o).add(c,q(limb(-.35,.68,-.44,.42,.02,.012)),0,o);
 for(const[a,b]of[[-.27,-.34],[-.17,-.13],[.17,.12],[.27,.33]])C.add(c,q(limb(a,.58,(a+b)/2-.01,.3,.07,.035)),0,o).add(c,q(limb((a+b)/2-.01,.3,b,-.03,.035,.034)),0,o);C.add(rug,q([[-.17,.60],[.15,.60],[.13,.90],[-.03,.985],[-.17,.9]]),.03,{b:.004,d:.04})}
function palm(z,x,y,h,s=1,lean=.12){const C=new Cut(z);let px=x,py=y;const n=7;for(let i=1;i<=n;i++){const t=i/n,nx=x+lean*h*t*t,ny=y+h*t;C.add(i%2?'#6d4527':'#7c5230',limb(px,py,nx,ny+.02,.085*s*(1-t*.35)+.012,.07*s*(1-t*.35)),0,{sil:1});px=nx;py=ny}
 const f=(a,l,c,dz)=>{const P=[],Q=[];for(let i=0;i<=9;i++){const t=i/9,X=Math.cos(a)*l*t,Y=Math.sin(a)*l*t-l*.62*t*t;const w=.13*s*Math.sin(Math.PI*(.12+.88*t))+.008;P.push([px+X,py+Y+w*.35]);Q.unshift([px+X+(i%2?.02:0),py+Y-w*(i%2?1.25:.45)])}C.add(c,[...P,...Q],dz,{b:.004,d:.025,sil:dz==0})};
 [[-.15,.8],[3.29,.8],[.35,.95],[2.8,.95],[.95,.85],[2.2,.85],[1.57,.7]].forEach(([a,l],i)=>f(a,l*s,i%2?'#4f6b41':'#5f7d4a',i*.028));for(const q of[-.06,.05,0])C.add('#b8752e',ell(px+q*s,py-.1*s-Math.abs(q)*.3,.05*s),.22,{d:.03});return C.mesh()}
// rows of waves: z, height, crest, spacing, colour, foam, parallax
function sea(P,rows){rows.forEach(([z,y,a,w,c,e,f],i)=>{const p=[];for(let x=-16;x<=16;x+=w/12){const u=((x+i*.4)/w)%1,t=Math.abs(((u+1)%1)*2-1);p.push([x,y+a*(1.7*Math.pow(t,2.4)-.7)+.03*Math.sin(x*.7+i*2)])}const o=P.ground(z,p,c,e,f);P.idle.push(T=>{const q=Math.sin(T*(.55+i*.12)+i*1.9)*.2,r=Math.cos(T*(.55+i*.12)*2+i)*.025;for(const m of o.children){m.position.x=q;m.position.y=r}})})}
function gulls(P,L,c,z){const bz=new THREE.Group(),bd=L.map(([x,y,s],i)=>{const g=new THREE.Group();for(const q of[-1,1])g.add(new Cut(0).add(c,[[0,0],[q*.16,.06],[q*.3,-.02],[q*.15,.01]],0,{b:0,d:.015}).mesh());g.position.set(x,y,z);g.scale.setScalar(s);bz.add(g);return[g,x,y,i]});P.hang(bz,.4);P.idle.push(T=>{for(const[g,x,y,i]of bd){g.position.set(x+Math.sin(T*.23+i*2)*.25,y+Math.sin(T*.5+i)*.05,z);const a=Math.sin(T*5+i*2)*.5*(.4+.6*Math.max(0,Math.sin(T*.6+i)));g.children[0].rotation.z=-a;g.children[1].rotation.z=a}})}
// a gabled house: wall, roof, windows that are lit when somebody is home
function house(C,x,y,w,h,r,o){const dz=o.dz||0;C.add(o.wall,box(x,y,w,h),dz,{sil:1}).add(o.wall,[[x-w/2,y+h-.01],[x+w/2,y+h-.01],[x,y+h+r]],dz,{sil:1});
 const e=.07;if(o.side)C.add(o.roof,[[x-w/2-e,y+h-.03],[x+w/2+e,y+h-.03],[x+w/2-.07,y+h+r],[x-w/2+.07,y+h+r]],dz+.05,{sil:1});else for(const s of[-1,1])C.add(o.roof,limb(x+s*(w/2+e),y+h-e*r/(w/2),x-s*.012,y+h+r+.02,.042),dz+.05,{sil:1});
 if(o.chim){const cx=x+o.chim*w*.3,cy=y+h+(o.side?r*.7:r*.35);C.add(o.roof2||o.roof,box(cx,cy,.11,.36),dz-.01,{sil:1}).add(o.cap||o.wall,box(cx,cy+.35,.15,.04),dz-.01)}
 const n=o.cols||2,m=o.rows||2;for(let a=0;a<n;a++)for(let b=0;b<m;b++){const wx=x+(a-(n-1)/2)*w*.86/n,wy=y+h*(.12+.86*b/m)+.04,ww=Math.min(.15,w*.5/n),wh=Math.min(.2,h*.55/m);const on=rn(a+b*7+x*13,o.sd||1)<(o.lit??.6);C.add(on?(rn(a,b+x)>.5?'@0':'@1'):o.dark||'#3c3431',box(wx,wy,ww,wh),dz+.035,{b:0,d:.03});if(o.frame&&on)C.add(o.frame,box(wx,wy,.014,wh),dz+.05,{b:0,d:.02}).add(o.frame,box(wx,wy+wh*.5,ww,.014),dz+.05,{b:0,d:.02})}}
const B={
 himalaya(P){const h=hills();P.hills=h;P.put(h,{t:'g',h:6.4});P.tint=c=>h.userData.tint(c);P.idle.push(T=>h.userData.drift(T));P.lay=w=>{h.scale.y=w?1:.8;h.userData.clouds(w)}},
 morocco(P){
  P.put(new Cut(-12.9).add('#f0a75c',ell(2.15,3.62,.82,.82,0,60),0,{b:.012}).add('#f6bf78',ell(2.15,3.62,.62,.62,0,60),.05,{b:.008}).mesh(),{f:.7,h:5,d:.25});
  P.ground(-12.5,smooth([[-16,2.6],[-11,3.0],[-7,2.5],[-4.6,2.9],[-2.2,2.45],[.4,2.75],[3,2.5],[7,2.35],[11,2.6],[16,2.2]]),'#b57350','#d9a378',.8);
  // the great dune: a knife edge, one side in the light and one in shadow, with a caravan going up it
  const cr=smooth([[-16,1.2],[-6,1.3],[-1.6,1.9],[.2,2.62],[1.3,2.94],[2.4,3.18],[3.3,3.5],[4.25,4.02],[5.2,3.32],[6.6,2.62],[9,2.15],[12,2.3],[16,1.9]],140);P.ground(-11.3,cr,'#d8935a','#f3cf9c',.92);
  const pk=cr.reduce((a,b)=>b[1]>a[1]?b:a),R=[...cr.filter(p=>p[0]>=pk[0]),...tail(cr,11.3)[1]],S=smooth([[pk[0],pk[1]],[4.0,3.5],[4.5,2.9],[3.7,2.2],[4.4,1.4],[3.6,.4],[3.8,-1]],40);P.put(new Cut(-11.22).add('#a35f3c',[...S.reverse(),...R],0,{b:0,d:.02}).mesh(),{f:.92});
  const cv=new Cut(-11.15);[[1.25,.62],[2.12,.68],[3.02,.62]].forEach(([x,s])=>camel(cv,x,at(cr,x)-.02,s));cv.add('#c9482f',limb(1.62,3.5,1.87,3.55,.008),.01,{b:0}).add('#c9482f',limb(2.52,3.75,2.78,3.8,.008),.01,{b:0});const cg=P.pop(cv.mesh(),2.9,-11.15,.42,.92);P.idle.push(T=>{cg.rotation.z=Math.sin(T*1.6)*.006});
  // kasbah
  const K=new Cut(-10.7),a='#a9502f',b='#bf633a',c='#d07c4c',dk='#451a14',hi='#e6a274';const tower=(x,w,h,m,dz,n=3)=>{const y=.7,t=w*.07;K.add(m,[[x-w/2,y],[x+w/2,y],[x+w/2-t,h],[x-w/2+t,h]],dz,{sil:1});const W=w-2*t;for(let i=0;i<n;i++){const cx=x-W/2+W*(i+.5)/n,q=W/n*.62;K.add(m,box(cx,h-.01,q,.09),dz,{sil:1}).add(m,box(cx,h+.07,q*.5,.07),dz,{sil:1})}
   for(let i=0;i<n;i++)K.add(hi,ell(x-W/2+W*(i+.5)/n,h-.15,.05,.065,0,4),dz+.04,{b:0,d:.02});K.add(hi,box(x,h-.29,W*.94,.022),dz+.04,{b:0,d:.02});for(let r=0;r<3;r++){const wy=h-.62-r*.46;if(wy<1.2)break;for(const s of w>.62?[-1,0,1]:[-1,1])K.add(dk,r==0&&w>.62?arch(x+s*w*.25,wy,.085,.2):box(x+s*w*(w>.62?.25:.19),wy,.055,.15),dz+.04,{b:0,d:.02})}};
  tower(-3.0,1.5,3.35,a,-.14,5);tower(-4.05,.66,3.05,b,0);tower(-3.35,.62,3.72,c,.06);tower(-2.5,.68,4.02,b,0);tower(-1.75,.6,3.2,c,.08);tower(-2.95,.74,2.55,b,.18,4);tower(-1.15,.56,2.6,a,-.05);tower(-4.75,.62,2.5,a,.05);K.add(dk,arch(-2.95,1.0,.3,.62),.24,{b:0,d:.02});P.pop(K.mesh(),.9,-10.7,.18);
  const p1=P.pop(palm(-10.15,-1.52,.8,1.75,.92,-.10),.8,-10.15,.42),p2=P.pop(palm(-10.0,-4.35,.7,1.55,.8,.08),.7,-10.0,.5),p3=P.pop(palm(-10.1,5.4,.6,1.3,.8,-.08),.6,-10.1,.5);P.idle.push(T=>{p1.rotation.z=Math.sin(T*.9)*.006;p2.rotation.z=Math.sin(T*.8+1)*.006;p3.rotation.z=Math.sin(T*.8+2)*.006});
  P.ground(-9.4,smooth([[-16,1.5],[-9,1.05],[-5,1.42],[-2,.95],[1.2,1.22],[4,.85],[7,1.25],[11,.9],[16,1.4]]),'#c17d4a','#eec08a',1.12)},
 cairo(P){
  P.put(new Cut(-13).add('#c9b58c',ell(-1.75,3.78,.42,.42,0,50),0).mesh(),{f:.7,h:5,d:.25});
  P.ground(-12.5,rough([2.0,2.2,1.9,2.15,2.0,2.2,1.95,2.1,1.9],.16,11,4),'#8c8569','#b9ac86',.8);
  const Py=new Cut(-11.6);const pyr=(x,w,h,k,dz,cap)=>{const y=.6,L=x-w,R=x+w,T=[x+w*.05,h],bx=x+w*k;Py.add('#d3af75',[[L,y],[bx,y],T],dz,{sil:1,b:.006}).add('#93744b',[[bx,y],[R,y],T],dz,{sil:1,b:.006});for(let i=1;i<8;i++){const t=i/8.4,q=(a,b)=>a+(b-a)*t,yy=q(y,h);Py.add('#b8945d',limb(q(L,T[0]),yy,q(bx,T[0]),yy,.011),dz+.045,{b:0,d:.02}).add('#7c603c',limb(q(bx,T[0]),yy,q(R,T[0]),yy,.011),dz+.045,{b:0,d:.02})}
   if(cap){const t=.80,q=(a,b)=>a+(b-a)*t,yy=q(y,h);Py.add('#ecd6a8',[[q(L,T[0])-.03,yy],[q(L+(bx-L)*.35,T[0]),yy-.09],[q(L+(bx-L)*.6,T[0]),yy+.03],[q(bx,T[0]),yy-.06],[T[0],h+.01]],dz+.055,{b:.004,d:.02}).add('#b3966a',[[q(bx,T[0]),yy-.06],[q((bx+R)/2,T[0]),yy+.04],[q(R,T[0])+.03,yy],[T[0],h+.01]],dz+.055,{b:.004,d:.02})}};
  pyr(5.7,1.3,2.15,.35,-.1);pyr(1.35,1.5,3.4,.4,-.25);pyr(3.25,2.35,4.3,.38,0,1);P.pop(Py.mesh(),.6,-11.6,.16,.95);
  // the old city: domes, flat roofs and a minaret
  const C=new Cut(-10.8),s1='#b79a6e',s2='#a3855b',s3='#c9ae82',dk='#3d3527';const blk=(x,w,h,m,dz)=>{C.add(m,box(x,.5,w,h-.5),dz,{sil:1}).add(s3,box(x,h-.03,w+.05,.06),dz+.02,{b:.004});for(let r=0;r<4;r++)for(let i=0;i<Math.round(w/.24);i++){const yy=h-.32-r*.36;if(yy<1)break;C.add(rn(i+r*5,x)<.2?'@0':dk,(r%2?box:arch)(x-w/2+(i+.5)*w/Math.round(w/.24),yy,.085,.17),dz+.04,{b:0,d:.02})}};
  blk(-4.5,.95,2.65,s2,-.06);blk(-3.75,.7,2.15,s1,.08);blk(-1.1,.8,2.35,s1,-.04);blk(-1.75,.62,2.7,s2,-.1);
  C.add(s3,box(-2.35,.5,1.15,2.0),0,{sil:1});for(let i=0;i<7;i++)C.add(s3,[[-2.92+i*.19,2.49],[-2.79+i*.19,2.49],[-2.85+i*.19,2.64]],0,{b:.004});C.add(s2,box(-2.35,2.5,.68,.2),-.04,{sil:1});const D=[];for(let i=0;i<=20;i++){const t=i/20*Math.PI;D.push([-2.35+Math.cos(t)*.36*(1+.08*Math.sin(t)),2.7+Math.pow(Math.sin(t),.85)*.5+(i==10?.08:0)])}C.add('#8a9a86',D,0,{sil:1}).add('#d9b36a',limb(-2.35,3.2,-2.35,3.42,.014),0).add('#d9b36a',ell(-2.35,3.46,.045),0);for(const q of[-.36,0,.36])C.add(dk,arch(-2.35+q,1.45,.18,.6),.05,{b:0,d:.02});
  const mx=-3.18;C.add(s3,box(mx,.5,.44,2.05),.14,{sil:1}).add(s1,box(mx,2.55,.6,.07),.2,{sil:1}).add(s1,box(mx,2.62,.52,.05),.17).add(s3,box(mx,2.6,.33,.74),.14,{sil:1}).add(s1,box(mx,3.32,.48,.06),.2,{sil:1}).add(s3,box(mx,3.38,.22,.4),.14,{sil:1}).add(s1,box(mx,3.76,.32,.05),.18).add(s3,ell(mx,3.93,.12,.17),.14,{sil:1}).add('#d9b36a',limb(mx,4.05,mx,4.3,.014),.14).add('#d9b36a',[...ell(mx,4.34,.06,.06,0,16)],.14);for(const[y,h]of[[1.7,.42],[2.8,.36],[3.47,.2]])C.add(dk,arch(mx,y,.11,h),.2,{b:0,d:.02});for(let i=0;i<4;i++)C.add(s2,box(mx,.95+i*.17,.42,.05),.2,{b:0,d:.02});P.pop(C.mesh(),.8,-10.8,.3);
  // birds over the sand
  const bd=[];const bz=new THREE.Group();[[.95,4.15,.9],[1.45,4.35,.7],[4.75,4.1,.6]].forEach(([x,y,s],i)=>{const g=new THREE.Group();for(const q of[-1,1]){const w=new Cut(0).add('#33302a',[[0,0],[q*.16,.06],[q*.3,-.02],[q*.15,.01]],0,{b:0,d:.015}).mesh();g.add(w)}g.position.set(x,y,-10.6);g.scale.setScalar(s);bz.add(g);bd.push([g,x,y,i])});P.hang(bz,.4);P.idle.push(T=>{for(const[g,x,y,i]of bd){g.position.set(x+Math.sin(T*.23+i*2)*.25,y+Math.sin(T*.5+i)*.05,-10.6);const a=Math.sin(T*5+i*2)*.5*(.4+.6*Math.max(0,Math.sin(T*.6+i)));g.children[0].rotation.z=-a;g.children[1].rotation.z=a}});
  const p=P.pop(palm(-10.1,-4.55,.7,1.4,.75,.07),.7,-10.1,.5);P.idle.push(T=>{p.rotation.z=Math.sin(T*.9)*.006});
  P.ground(-9.4,smooth([[-16,1.0],[-9,1.2],[-4,.95],[0,1.25],[3.4,.95],[7,1.1],[16,.9]]),'#ab8d5e','#dcc391',1.12)},
 strasbourg(P){
  const st=new THREE.Group();[[-1.35,4.05,.11],[1.0,4.2,.1],[2.62,4.28,.085],[4.45,3.95,.11]].forEach(([x,y,r],i)=>{const p=[];for(let k=0;k<10;k++){const a=k*Math.PI/5+Math.PI/2,q=k%2?r*.45:r;p.push([Math.cos(a)*q,Math.sin(a)*q])}const g=new Cut(0).add('#e8c987',p,0,{b:.005,d:.02}).mesh();g.add(M(CY(.005,.005,3,5),kit().cotton,[0,1.5+r,.01]));g.position.set(x,y,-11.9);st.add(g);P.idle.push(T=>{g.rotation.z=Math.sin(T*.5+i*1.7)*.05})});P.hang(st,.2,.8);P.lay=w=>{P.g.scale.set(w?1:.98,w?1:.86,1);st.visible=w};
  const F=new Cut(-12.4);for(let i=0;i<58;i++){const x=-14+i*.86+rn(i,3)*.3,w=.8+rn(i,5)*.4,h=1.6+rn(i,8)*.55-(x>5?.25:0);house(F,x,.4,w,h,.55+rn(i,2)*.25,{wall:'#4b5c77',roof:'#394861',dark:'#2f3c53',lit:.3,rows:3,cols:2,sd:i,chim:i%3?0:1,side:i%4==1})}P.put(F.mesh(),{f:.8});
  // the cathedral: a flat broad front, and only the one spire
  const C=new Cut(-11.2),a='#a8705f',b='#bf8672',d='#6e4442',x0=-2.75;C.add(a,box(x0,.4,1.5,2.35),0,{sil:1});for(const s of[-1,0,1])C.add(b,box(x0+s*.5,.4,.34,2.42),.05);for(const s of[-.75,-.25,.25,.75])C.add(d,box(x0+s,.4,.06,2.5),.1,{b:.004}).add(b,[[x0+s-.05,2.9],[x0+s+.05,2.9],[x0+s,3.12]],.1,{b:.004});
  C.add(d,ell(x0,2.1,.27,.27,0,36),.12,{b:.004}).add('@0',ell(x0,2.1,.225,.225,0,36),.155,{b:0,d:.02});for(let i=0;i<8;i++){const t=i*Math.PI/8;C.add(d,limb(x0-Math.cos(t)*.22,2.1-Math.sin(t)*.22,x0+Math.cos(t)*.22,2.1+Math.sin(t)*.22,.009),.18,{b:0,d:.012})}C.add(b,ell(x0,2.1,.07),.19,{b:0,d:.012});for(const s of[-1,1])C.add('@0',arch(x0+s*.5,1.75,.11,.6),.11,{b:0,d:.02}).add(d,arch(x0+s*.5,2.5,.13,.22),.11,{b:0,d:.02});
  C.add(a,box(x0+.5,2.7,.44,.12),.02,{sil:1});const tx=x0-.5;C.add(a,box(tx,2.7,.46,.72),.0,{sil:1});for(const s of[-1,1])C.add(b,box(tx+s*.21,2.7,.07,.86),.05).add(b,[[tx+s*.21-.05,3.55],[tx+s*.21+.05,3.55],[tx+s*.21,3.78]],.05,{b:.004});for(const s of[-.5,.5])C.add('@0',arch(tx+s*.2,2.82,.1,.46),.05,{b:0,d:.02});C.add(a,[[tx-.21,3.4],[tx+.21,3.4],[tx+.012,4.42],[tx-.012,4.42]],0,{sil:1});for(let i=0;i<5;i++){const y=3.5+i*.155,w=.17*(1-i*.17);C.add(b,limb(tx-w-.03,y,tx+w+.03,y,.013),.05,{b:.003,d:.03})}C.add(d,limb(tx-.13,3.46,tx,4.2,.01),.05,{b:0,d:.02}).add(d,limb(tx+.13,3.46,tx,4.2,.01),.05,{b:0,d:.02}).add('#e0b45c',ell(tx,4.44,.03),0);P.pop(C.mesh(),.6,-11.2,.16,.92);
  // timbered houses
  const H=new Cut(-10.6),tb='#4a2f22';const col3=['#e3c9a0','#c98a72','#d9b27a','#b9c0ae','#d7a98e'];const timb=(x,w,h,r,i,dz)=>{const y=.5,wall=col3[i%5];house(H,x,y,w,h,r,{wall,roof:'#7a3f33',dark:'#4a4f5c',lit:.75,rows:3,cols:w>.95?3:2,sd:i+4,dz,chim:i%2?1:-1,roof2:'#5e342c',frame:tb});const o={b:.003,d:.025},z=dz+.05;for(const s of[-1,1])H.add(tb,box(x+s*(w/2-.03),y,.05,h),z,o);for(let k=0;k<=3;k++)H.add(tb,box(x,y+h*k/3-.02,w,.045),z,o);const c=w>.95?3:2;for(let k=1;k<c;k++)H.add(tb,box(x+(k/c-.5)*w*.9,y,.04,h),z,o);for(const k of[1,2])for(const s of[-1,1])H.add(tb,limb(x+s*(w/2-.04),y+h*k/3,x+s*(w/2-.2),y+h*(k+1)/3,.018),z,o);H.add(tb,box(x,y+h+r*.42,w*.52,.04),z,o).add(tb,box(x,y+h,.045,r*.85),z,o);for(const s of[-1,1])H.add(tb,limb(x+s*w*.3,y+h,x,y+h+r*.42,.018),z,o);H.add('@1',box(x-w*.13,y+h+.09,.1,.13),z,{b:0,d:.02}).add('@1',box(x+w*.13,y+h+.09,.1,.13),z,{b:0,d:.02})};
  timb(1.15,.92,1.75,.92,0,0);timb(2.12,1.05,2.05,1.08,1,.12);timb(3.12,.9,1.85,.9,2,-.02);timb(4.1,1.06,2.2,1.05,3,.1);timb(5.1,.95,1.45,.8,4,0);timb(-4.35,.95,1.8,.9,2,.1);timb(-1.35,.95,1.6,.85,4,.14);timb(6.1,1,1.2,.7,1,0);timb(7.1,1,1.1,.7,0,.06);timb(-5.4,.95,1.55,.85,1,0);P.pop(H.mesh(),.7,-10.6,.32);
  // lights on a string, all the way across
  const L=new THREE.Group(),bulbs=[];const wire=(x0,y0,x1,y1,sag,z,n)=>{const f=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t-sag*4*t*(1-t),z];L.add(M(tube(Array.from({length:14},(_,i)=>f(i/13)),.011,50,5),col('#2b2420')));for(let i=0;i<n;i++){const q=f((i+.5)/n);bulbs.push([q[0],q[1]-.06,q[2]])}};wire(-6.2,3.55,-.6,3.75,.62,-9.9,17);wire(-.6,3.75,4.75,3.6,.55,-9.9,16);
  const im=[0,1].map(q=>{const S=bulbs.filter((_,i)=>i%2==q),m=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,12,9),new THREE.MeshStandardMaterial({color:'#ffd48a',emissive:'#ffb040',emissiveIntensity:1.4}),S.length);S.forEach((p,i)=>m.setMatrixAt(i,new THREE.Matrix4().makeTranslation(...p)));m.frustumCulled=false;L.add(m);return m});P.hang(L,.55,1.05);P.idle.push(T=>im.forEach((m,i)=>{m.material.emissiveIntensity=1.35+.45*Math.sin(T*1.5+i*Math.PI)}));
  P.ground(-9.4,rough([1.0,.95,1.05,.92,1.0,.95,1.05,.95,1.0],.05,5,3),'#46536c','#8796ab',1.12)},
 tallinn(P){
  P.ground(-12.6,rough([2.3,2.7,2.4,2.8,2.5,2.65,2.3,2.4,2.2],.3,17),'#5f8a92','#b9cdcc',.8);
  // a church needle far off
  const C=new Cut(-12.0);C.add('#8c8f8c',box(2.95,.5,.5,2.55),0,{sil:1}).add('#4f6b66',[[2.66,3.03],[3.24,3.03],[2.975,4.42],[2.925,4.42]],.02,{sil:1}).add('#8c8f8c',box(3.75,.5,1.2,1.75),-.02,{sil:1}).add('#8a4236',[[3.1,2.23],[4.42,2.23],[4.2,2.8],[3.2,2.8]],0,{sil:1}).add('#40474a',arch(2.95,2.3,.14,.45),.05,{b:0,d:.02});P.pop(C.mesh(),.6,-12,.12,.85);
  // the town wall, with a tiled walk on top
  const W=new Cut(-11.1);W.add('#a49c8c',box(13,.3,58,1.62),0,{sil:1});for(let i=0;i<92;i++)W.add('#5b5650',arch(-14.7+i*.62,1.38,.22,.34),.05,{b:0,d:.015});for(let i=0;i<90;i++){const x=-14.8+rn(i,1)*29.6;W.add(i%2?'#b3ab9a':'#938b7c',box(x,.5+rn(i,2)*.75,.16+rn(i,4)*.12,.07),.05,{b:0,d:.012})}W.add('#94443a',[[-16,1.9],[42,1.9],[42,2.16],[-16,2.16]],.06,{sil:1});for(let i=0;i<189;i++)W.add('#7a352e',box(-14.8+i*.3,1.9,.03,.26),.11,{b:0,d:.012});P.put(W.mesh(),{f:.95});
  // round towers, truly round
  const tw=(x,r,h,rh,z,d)=>{const g=new THREE.Group(),st=col('#b6ad9b'),rf=col('#a8483a'),rf2=col('#873529'),dk=col('#3b3734');g.add(M(CY(r*.96,r*1.02,h,36),st,[0,h/2,0]),M(CY(r*1.1,r*.96,.12,36),st,[0,h-.02,0]),M(CY(r*1.1,r*1.1,.2,36),st,[0,h+.13,0]));
   g.add(M(lathe([[0,rh],[.02,rh-.02],[r*.5,rh*.46],[r*1.0,rh*.09],[r*1.24,0],[r*1.2,-.03],[0,-.03]],40),rf,[0,h+.24,0]));for(const[q,k]of[[.98,.105],[.74,.27],[.49,.47],[.25,.72]])g.add(M(new THREE.TorusGeometry(r*q+.008,.012,5,40),rf2,[0,h+.24+rh*k,0],[Math.PI/2,0,0]));g.add(M(CY(.008,.008,.24,6),kit().iron,[0,h+rh+.32,0]));const fl=M(new THREE.ConeGeometry(.045,.17,3),rf2,[.085,h+rh+.38,0],[0,0,-Math.PI/2]);g.add(fl);
   for(const a of[-.62,0,.62]){g.add(M(RB(.075,.12,.05,.004),dk,[Math.sin(a)*r*1.08,h+.12,Math.cos(a)*r*1.08],[0,a,0]));if(h>1.7)g.add(M(RB(.055,.2,.05,.004),a&&rn(x,a)<.5?dk:lit()[a?1:0],[Math.sin(a)*r*.96,h*.72,Math.cos(a)*r*.96],[0,a,0]))}for(let i=0;i<16;i++){const a=-1.2+rn(i,x)*2.4,y=.3+rn(i,x+3)*(h-.6);g.add(M(RB(.12,.055,.03,.004),col(i%2?'#a39a88':'#c4bba8'),[Math.sin(a)*r*.985,y,Math.cos(a)*r*.985],[0,a,0]))}
   g.position.set(x,.35,z);P.pop(G(glue(g)),.4,z,d)};
  tw(-2.75,.62,2.25,1.36,-10.6,.16);tw(-4.25,.5,1.75,1.15,-10.5,.28);tw(-1.35,.42,1.6,1.0,-10.7,.36);tw(1.75,.55,2.1,1.35,-10.6,.3);tw(4.1,.6,2.25,1.4,-10.5,.42);tw(7.2,.5,1.3,.9,-10.6,.5);
  // bare trees
  const br=mat({kind:'plain',color:'#33292a',rough:1,s:10,wear:0,dirt:0});const tree=(x,y,z,s,sd,d)=>{const g=new THREE.Group();let n=0;const go=(px,py,a,l,r,k)=>{const b=a+(rn(n++,sd)-.5)*.5,mx=px+Math.cos(a)*l*.5,my=py+Math.sin(a)*l*.5,ex=mx+Math.cos(b)*l*.55,ey=my+Math.sin(b)*l*.55;g.add(M(tube([[px,py,0],[mx,my,(rn(n,sd)-.5)*.1],[ex,ey,0]],r,6,5),br));if(k){go(ex,ey,b+.38+rn(n,sd+1)*.25,l*.74,r*.66,k-1);go(ex,ey,b-.38-rn(n,sd+2)*.25,l*.76,r*.66,k-1);if(k>2)go(mx,my,b+(rn(n,sd+4)>.5?.9:-.9),l*.55,r*.5,k-2)}};go(0,0,Math.PI/2,.85,.05,4);g.scale.setScalar(s);g.position.set(x,y,z);const q=P.pop(G(glue(g)),y,z,d);P.idle.push(T=>{q.rotation.z=Math.sin(T*.7+sd)*.004})};
  tree(-3.55,.8,-9.9,1.0,3,.5);tree(2.85,.8,-9.9,1.08,8,.56);tree(5.6,.6,-9.9,.8,5,.6);
  P.ground(-9.4,smooth([[-16,1.2],[-9,.9],[-4.4,1.12],[-1,.85],[2.6,1.1],[6,.85],[10,1.05],[16,.9]]),'#c3cdcc','#f2f2e8',1.12)},
 // ---- the sea: rows of cut waves, each rocking on its own beat, as in a toy theatre
 dahab(P){
  P.put(new Cut(-13).add('#f2a45a',ell(-2.05,2.72,.86,.86,0,60),0,{b:.012}).add('#f9c27c',ell(-2.05,2.72,.64,.64,0,60),.05,{b:.008}).mesh(),{f:.7,h:5,d:.25});
  P.ground(-12.6,rough([1.8,1.95,2.1,1.95,2.3,2.15,2.55,2.4,2.7],.3,31),'#86505f','#dda08c',.8);
  P.ground(-11.8,rough([1.35,1.5,1.3,1.45,1.7,2.35,2.75,3.35,2.9],.42,9),'#54354a','#b9717c',.88);
  sea(P,[[-11.1,1.52,.05,.62,'#2b5673','#8fb4bd',.93],[-10.6,1.30,.075,.8,'#33708a','#dfe8dc',.98],[-10.1,1.02,.09,.98,'#4c919b','#f3efe0',1.04]]);
  // a white outrigger, pulled up on nothing but water
  {const C=new Cut(0);C.add('#f4ecda',[[-.62,.10],[.70,.14],[.92,.34],[.62,.27],[-.52,.24],[-.80,.32]],0,{sil:1}).add('#c9482f',[[-.60,.155],[.76,.20],[.79,.235],[-.63,.19]],.05,{b:0,d:.02}).add('#d9b184',limb(-.35,.24,-.42,-.02,.016),.06,{b:.003}).add('#d9b184',limb(.35,.24,.30,-.02,.016),.06,{b:.003}).add('#e8dcc2',limb(-.72,-.02,.62,.0,.035,.03),.09,{b:.006}).add('#6d4527',limb(.02,.24,.0,1.5,.018,.012),-.02,{sil:1}).add('#f1e2c0',[[.03,.42],[.04,1.44],[.62,.52]],-.03,{sil:1}).add('#2f6f97',[[.035,.72],[.036,.86],[.47,.76],[.535,.65]],.025,{b:0,d:.015});const g=C.mesh();g.position.set(1.25,1.42,-10.78);g.scale.setScalar(1.75);const b=P.pop(G(g),1.3,-10.78,.42,.96);P.idle.push(T=>{g.rotation.z=Math.sin(T*1.1)*.05;g.position.y=.12+Math.sin(T*.9+1)*.035})}
  // straw parasols
  const straw=(x,y,z,h,r,sd,d)=>{const C=new Cut(z),a=['#d8b173','#c79a59','#e6c78d'];C.add('#8a5f38',box(x,y,.075,h),0,{sil:1}).add('#6d4527',box(x+.022,y,.02,h),.05,{b:0,d:.02});
   const roof=(y0,R,H,dz)=>{const n=26,P1=[],o=[];for(let i=0;i<=n;i++){const t=i/n*2-1;o.push([x+t*R,y0+H*(1-Math.pow(Math.abs(t),1.25))])}for(let i=n*2;i>=0;i--){const t=i/n-1;P1.push([x+t*R*1.0,y0-.10-(i%2?.055:0)-rn(i,sd)*.03+.05*t*t])}C.add(a[0],[...o,...P1],dz,{sil:1,b:.006});
    for(let k=1;k<5;k++){const q=k/5,Y=y0+H*(1-q)*.94-.05*q,w=R*Math.pow(q,.8);C.add(k%2?a[1]:a[2],limb(x-w*.97,Y-.02,x+w*.97,Y-.02,.012),dz+.05,{b:0,d:.012})}for(let i=0;i<30;i++){const t=rn(i,sd+1)*2-1,q=.25+rn(i,sd+2)*.7,X=x+t*R*q*.95,Y=y0+H*(1-Math.pow(Math.abs(t*q),1.25))*(.35+.5*rn(i,sd+3));C.add(i%2?a[1]:a[2],limb(X,Y,X+t*.06,Y-.13,.006),dz+.055,{b:0,d:.01})}};
   roof(y+h-.08,r,r*.52,.06);roof(y+h+r*.36,r*.36,r*.36,.12);C.add('#8a5f38',box(x,y+h+r*.68,.05,.14),.08,{b:.004});const g=P.pop(C.mesh(),y,z,d,1.08);P.idle.push(T=>{g.rotation.z=Math.sin(T*.8+sd)*.005})};
  straw(-2.75,.7,-9.75,2.15,1.12,3,.22);straw(-4.7,.7,-9.9,1.7,.95,8,.32);straw(4.55,.7,-9.75,2.0,1.1,5,.38);
  // the yellow van, parked behind the beach
  {const C=new Cut(-9.62),y=.78,x=6.3,q=p=>p.map(([a,b])=>[x+a,y+b]);C.add('#e3a321',q([[-.72,.1],[.74,.1],[.78,.52],[-.74,.52]]),0,{sil:1}).add('#f3ead6',q([[-.74,.5],[.78,.5],[.70,.9],[.58,.98],[-.6,.98],[-.7,.9]]),0,{sil:1}).add('#f7f0df',q([[-.74,.485],[.79,.485],[.79,.53],[-.74,.53]]),.05,{b:.003,d:.02});for(const a of[-.5,-.12,.26])C.add('#34566a',q(box(a,.6,.30,.25)),.05,{b:.004,d:.02});C.add('#34566a',q([[.50,.6],[.72,.6],[.66,.85],[.50,.85]]),.05,{b:.004,d:.02}).add('#c68a14',q(box(.02,.13,.012,.36)),.05,{b:0,d:.01}).add('#c68a14',q(box(.42,.13,.012,.36)),.05,{b:0,d:.01}).add('#f7f0df',q(ell(.71,.36,.05,.06)),.06,{b:.004,d:.02}).add('#d9d2c0',q(box(.02,.06,1.56,.055)),.05,{b:.004});for(const a of[-.42,.44])C.add('#2a2320',q(ell(a,.10,.165)),.07,{b:.006}).add('#e9e0cc',q(ell(a,.10,.075)),.12,{b:.004,d:.02});P.pop(C.mesh(),.7,-9.62,.5,1.08)}
  P.ground(-9.4,smooth([[-16,.85],[-9,.7],[-4,.92],[0,.74],[3.4,.9],[7,.7],[16,.8]]),'#c4935f','#f0d2a0',1.12)},
 porec(P){
  const cl=[];[[-4.4,4.0,1.0],[1.25,4.15,.8],[4.6,3.75,1.15]].forEach(([x,y,s],i)=>{const g=G(M(new THREE.ExtrudeGeometry(cloudShape(),{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:1}),col('#f1e6cf')));for(const q of[-.35,.4])g.add(M(CY(.006,.006,5,6),kit().cotton,[q,2.9,.015]));g.children.forEach(o=>o.castShadow=false);g.position.set(x,y,-12.3+i*.1);g.scale.setScalar(s);cl.push(g)});const cg=G(...cl);P.hang(cg,.2,.8);P.idle.push(T=>cl.forEach((c,i)=>{c.position.x=[-4.4,1.25,4.6][i]+Math.sin(T*.13+i*2)*.15;c.rotation.z=Math.sin(T*.4+i)*.012}));P.lay=w=>{P.g.scale.set(w?1:.98,w?1:.86,1);cg.visible=w};
  P.ground(-12.7,smooth([[-16,1.9],[-9,2.15],[-5,1.95],[-1,2.05],[3,2.3],[7,2.05],[11,2.25],[16,1.9]]),'#4f7f7a','#9dbdaa',.8);
  // the old town on its tongue of land
  const Y=x=>1.28+.62*Math.exp(-((x-1.1)**2)/9)+.12*Math.sin(x*1.3);const wl=['#ead8ba','#dfc09b','#f1e5ce','#d8b394','#e8cba8'],rf=['#c2543a','#b0452f','#cf6748','#a63f2c'];
  const L=new Cut(-11.75),lp=[];for(let i=0;i<=40;i++){const x=-6.4+i*.33,e=Math.min(1,(i+.5)/5,(41-i)/5);lp.push([x,-.2+(Y(x)+.15)*Math.sin(e*1.5708)])}L.add('#6f8d5a',[...lp,[6.8,-1],[-6.4,-1]],0,{sil:1});P.put(L.mesh(),{f:.92});
  const row=(z,x0,x1,dy,n,sd,d)=>{const C=new Cut(z);let x=x0,i=0;while(x<x1){const w=.5+rn(i,sd)*.36,h=.5+rn(i,sd+2)*.42,r=.2+rn(i,sd+3)*.14,cx=x+w/2;if(!(Math.abs(cx+2.55)<n))house(C,cx,Y(cx)+dy-1,w-.015,h+1,r,{wall:wl[(i*3+sd)%5],roof:rf[(i*7+sd)%4],dark:'#55707a',lit:.14,rows:4,cols:w>.68?3:2,sd:sd+i,chim:rn(i,sd+6)>.5?1:-1,side:rn(i,sd+5)>.38,dz:(i%3)*.05,cap:'#a8663f'});x+=w;i++}P.pop(C.mesh(),.4,z,d,.95)};
  row(-11.5,-4.9,5.6,.42,.0,4,.14);
  // the bell tower: a plain square shaft, an open top, and a stone point
  {const C=new Cut(-11.2),s='#efe4cc',s2='#d8c6a4',k='#4d5f66',x=-2.55;C.add(s,box(x,.4,.62,2.75),0,{sil:1}).add(s2,box(x+.2,.4,.2,2.75),.045,{b:0,d:.012});for(const y of[1.75,2.4,3.12])C.add(s2,box(x,y,.70,.055),.05,{b:.004});C.add(s,box(x,3.15,.60,.52),0,{sil:1});for(const q of[-.17,0,.17])C.add(k,arch(x+q,3.22,.105,.34),.05,{b:0,d:.02});C.add(s2,box(x,3.66,.72,.06),.05,{b:.004}).add(s,[[x-.31,3.72],[x+.31,3.72],[x+.012,4.52],[x-.012,4.52]],0,{sil:1}).add(s2,[[x+.05,3.72],[x+.31,3.72],[x+.012,4.52]],.05,{b:0,d:.012}).add('#e0b45c',limb(x,4.5,x,4.72,.012),0).add('#e0b45c',ell(x,4.58,.035),.01);for(const y of[2.0,2.68])C.add(k,arch(x,y,.09,.24),.05,{b:0,d:.02});
   // the basilica beside it
   house(C,x+1.0,.4,1.15,1.75,.36,{wall:'#ead8ba',roof:rf[0],dark:'#55707a',lit:0,rows:1,cols:1,sd:3,dz:.06});for(const q of[-.3,0,.3])C.add(k,arch(x+1.0+q,1.5,.13,.36),.12,{b:0,d:.02});C.add(k,ell(x+1.0,2.17,.09),.12,{b:0,d:.02});P.pop(C.mesh(),.5,-11.2,.24,.96)}
  row(-10.95,-5.5,6.2,-.10,.98,27,.32);
  // cypresses and round pines
  {const C=new Cut(-10.8);for(const[x,h]of[[-4.0,1.15],[-3.72,.85],[.35,1.0],[3.3,1.25],[3.6,.9],[5.7,1.0]]){const y=Y(x)-.35,p=[];for(let i=0;i<=16;i++){const t=i/16;p.push([x+.13*Math.sin(Math.PI*Math.pow(t,.62))*(1+.1*(i%2)),y+h*t])}for(let i=16;i>=0;i--){const t=i/16;p.push([x-.13*Math.sin(Math.PI*Math.pow(t,.62))*(1+.1*(i%2)),y+h*t])}C.add(x>0?'#3e6a49':'#4a7650',p,0,{sil:1})}P.pop(C.mesh(),.8,-10.8,.44,.98)}
  sea(P,[[-10.5,1.02,.045,.66,'#2f8796','#a9d3cd',1],[-10.0,.86,.07,.84,'#4ba5a8','#e6f0e2',1.06]]);
  // two sailing boats
  const boat=(x,y,z,s,c,d,sd)=>{const C=new Cut(0);C.add('#f4ecda',[[-.44,.0],[.40,.0],[.60,.2],[-.52,.2]],0,{sil:1}).add(c,[[-.505,.145],[.56,.145],[.60,.2],[-.52,.2]],.05,{b:0,d:.02}).add('#6d4527',box(.02,.18,.028,1.75),-.01,{sil:1}).add('#f6eedb',[[-.02,.30],[-.02,1.86],[-.62,.34]],.02,{sil:1}).add(c,[[-.02,.86],[-.02,1.08],[-.32,.86]].map(p=>p),.07,{b:0,d:.012}).add('#ecdcba',[[.07,.30],[.06,1.62],[.50,.32]],.03,{sil:1});const g=C.mesh();g.position.set(x,y,z);g.scale.setScalar(s);P.pop(G(g),y-.1,z,d,1.03);const y0=g.position.y;P.idle.push(T=>{g.rotation.z=Math.sin(T*1.05+sd)*.055;g.position.y=y0+Math.sin(T*.9+sd*2)*.03;g.position.x=x+Math.sin(T*.16+sd)*.12})};
  boat(2.45,.98,-10.2,1.18,'#c9482f',.5,1);boat(-4.55,.94,-10.25,.95,'#2f6f97',.58,3);
  gulls(P,[[.7,3.35,.8],[1.15,3.55,.6],[-3.6,4.15,.6]],'#f4ecda',-10.6);
  P.ground(-9.4,rough([.78,.74,.8,.75,.79,.74,.8,.76,.78],.03,5,3),'#cbbd9f','#efe4cd',1.12);const Q=new Cut(-9.36);for(let r=0;r<2;r++)for(let i=0;i<64;i++)Q.add((i+r)%3?'#b9a987':'#d8cbaf',box(-15+i*.62+(r%2)*.3,.12+r*.27,.58,.24),0,{b:.004,d:.014});P.put(Q.mesh(),{f:1.12})},
 liege(P){
  P.put(new Cut(-13.1).add('#d08a45',ell(3.1,3.35,.7,.7,0,60),0).mesh(),{f:.7,h:5,d:.2});
  // the hill in three steps, each with its own row of roofs
  const row=(z,Y,n,sd,wall,roof,f,lt)=>{const C=new Cut(z);let x=-15;const tops=[];let i=0;while(x<15){const w=.52+rn(i,sd)*.3,y=Y(x),h=.62+rn(i,sd+2)*.42,r=.3+rn(i,sd+3)*.22,side=rn(i,sd+5)>.55,ch=rn(i,sd+6)>.45?1:-1;const cx=x+w/2;if(!(n&&Math.abs(cx+2.6)<n)){house(C,cx,y-1.2,w-.02,h+1.2,r,{wall:wall[i%wall.length],roof:roof[(i*7)%roof.length],dark:'#2a1c18',lit:cx>5.2?.12:lt,rows:4,cols:w>.68?3:2,sd:sd+i,chim:ch,side,dz:(i%3)*.05,cap:'#a8663f'});tops.push([cx+ch*w*.3,y+h+(side?r*.7:r*.35)+.4])}x+=w;i++}P.put(C.mesh(),{f});return tops};
  const H=(a,b,k)=>x=>b+a*Math.exp(-((x+2.6)**2)/7.5)+k*Math.exp(-((x-4.6)**2)/3);
  P.ground(-12.7,smooth([[-16,2.0],[-8,2.6],[-4.9,3.35],[-2.7,3.72],[-.5,3.3],[2,2.6],[6,2.3],[10,2.0],[16,1.7]]),'#7d5148','#b57b5c',.8);
  const t1=row(-12.3,H(1.0,1.95,.35),0,3,['#6f4a48','#7a5049','#664446'],['#54373c','#5e3c3c','#4b333a'],.82,.5);
  const t2=row(-11.6,H(.85,1.3,.3),.24,21,['#604047','#6d4745','#573b45'],['#432c38','#4d3037','#3b2a36'],.9,.6);
  const t3=row(-10.8,H(.7,.62,.25),.27,42,['#50364a','#5d3c43','#694641','#48334a'],['#33243a','#402a36','#2c2338'],1,.75);
  // the long stairs, straight up the middle of the hill
  const S=new Cut(-10.75);for(let i=0;i<30;i++){const t=i/29,y=.9+t*2.75,w=.40-.24*t;S.add(i%2?'#d9b184':'#b98a60',box(-2.6,y,w,.098),-t*1.75,{b:.004,d:.05})}for(const s of[-1,1])for(let i=0;i<5;i++){const t=.1+i*.2;S.add('@1',ell(-2.6+s*(.235-.13*t),1.0+t*2.75+.12,.035),-t*1.75+.08,{b:0,d:.03})}P.pop(S.mesh(),.9,-10.75,.3,.95);
  // a slate spire on the right bank
  const C=new Cut(-11.2);C.add('#5c3f49',box(2.15,.4,.52,2.6),0,{sil:1}).add('#7a5049',box(2.15,2.98,.6,.07),.03).add('#2f2a40',[[1.88,3.05],[2.42,3.05],[2.36,3.2],[2.22,3.36],[2.27,3.5],[2.19,3.66],[2.16,4.2],[2.14,4.2],[2.11,3.66],[2.03,3.5],[2.08,3.36],[1.94,3.2]],0,{sil:1}).add('#e0b45c',ell(2.15,4.24,.035),0).add('@0',arch(2.02,2.45,.11,.36),.05,{b:0,d:.02}).add('@0',arch(2.28,2.45,.11,.36),.05,{b:0,d:.02}).add('#d9b184',ell(2.15,2.2,.12),.05,{b:0,d:.02});P.pop(C.mesh(),.6,-11.2,.34,.95);
  // river and bridge
  const wv=M(new THREE.PlaneGeometry(62,2.6),col('#3f5b66'),[14,.012,-9.1],[-Math.PI/2,0,0]);wv.castShadow=false;const rv=G(wv);for(let i=0;i<46;i++){const o=M(RB(.3+rn(i,4)*.6,.006,.03,.002),i%3?col('#6d8b90'):lit()[0],[-13+rn(i,1)*26,.02,-10.1+rn(i,2)*2.2]);o.castShadow=false;rv.add(o)}P.put(glue(rv),{h:.4,f:1.1});
  const s=new THREE.Shape();const X=16,XR=42,y1=1.62;s.moveTo(-X,-.6);s.lineTo(-X,y1);s.lineTo(XR,y1);s.lineTo(XR,-.6);for(let x=XR-.7;x>-X+2;x-=2.6){s.lineTo(x,-.6);s.lineTo(x,.12);for(let i=1;i<14;i++){const t=i/14*Math.PI;s.lineTo(x-1.08+Math.cos(t)*1.08,.12+Math.sin(t)*1.06)}s.lineTo(x-2.16,.12);s.lineTo(x-2.16,-.6)}s.lineTo(-X,-.6);const bz=new Cut(-9.35).add('#9c7a62',s,0,{sil:1,d:.12}).add('#c9a27e',box(13,1.6,58,.07),.05,{d:.12});for(let i=0;i<96;i++)bz.add('#8a5d40',box(-15.6+i*.6,1.67,.05,.13),.06);bz.add('#8a5d40',box(13,1.79,58,.035),.06);const lm=[];for(let x=-12.2;x<41;x+=2.6)bz.add('#2f2623',box(x,1.67,.035,.5),.1,{b:.003}).add('@1',ell(x,2.24,.075,.09),.09,{b:.01}).add('#2f2623',[[x-.07,2.32],[x+.07,2.32],[x,2.39]],.1,{b:.003});P.put(bz.mesh(),{f:1.12});
  // smoke from the chimneys nearest the figure
  const src=[...t3.filter(p=>p[0]>-4.4&&p[0]<-1.1||p[0]>3.2&&p[0]<4.8).slice(0,4).map(p=>[...p,-10.75]),...t2.filter(p=>p[0]>.9&&p[0]<1.7).slice(0,1).map(p=>[...p,-11.55]),];const pg=new THREE.ExtrudeGeometry(cloudShape(),{depth:.03,bevelEnabled:false}),sm=new THREE.Group(),pf=[];src.forEach((p,k)=>{for(let i=0;i<4;i++){const o=M(pg,col(i%2?'#c9a27c':'#d8b590'));o.castShadow=false;sm.add(o);pf.push([o,p,k,i])}});P.put(sm,{f:1});const puff=T=>{for(const[o,p,k,i]of pf){const u=((T*.10+k*.31+i/4)%1+1)%1,s=(.05+.15*u)*Math.min(1,u*9)*Math.min(1,(1-u)*4)+.0001;o.position.set(p[0]+Math.sin(u*4+k)*.07+u*.22,p[1]+u*.82,p[2]+i*.012);o.scale.setScalar(s);o.rotation.z=Math.sin(u*5+i)*.2}};puff(3.3);P.idle.push(puff)},
 map(P){
  // hills built the way a relief model is: one sheet for each height, stacked
  const T=['#6f8466','#8a9a6c','#abb07a','#cdbf85','#dcb478','#cf9560','#efe2c6'];
  P.ground(-12.7,smooth([[-16,2.2],[-10,2.7],[-6,2.35],[-1,2.8],[2,2.45],[6,2.55],[10,2.3],[16,2.1]]),'#8b8478','#c9bda3',.8);
  const hill=(cx,cy,z,W,Hh,n,sd,f,d,flat)=>{const C=new Cut(z);let top;for(let k=0;k<n;k++){const t=k/n,w=W*Math.pow(1-t,.86),y1=cy+Hh*(1-t*.0)-(flat?t*.0:0),pts=[];const top0=cy+Hh*(1-Math.pow(t,1.15)*.0);const N=64;for(let i=0;i<N;i++){const a=i/N*6.2832,wob=1+.07*Math.sin(a*3+sd+t*2)+.045*Math.sin(a*5+sd*2.3-t*3)+.02*Math.sin(a*9+sd);let x=Math.cos(a)*w*wob,y=Math.sin(a)*Hh*(1-t)*wob;if(flat&&y>0)y=Math.min(y,Hh*(1-t)*.8);pts.push([cx+x+W*.10*t*Math.sin(sd),cy+y+Hh*t*.42*(flat?.3:1)])}C.add(T[Math.min(k,6)],pts,k*.075,{b:.012,d:.055,sil:1})}P.pop(C.mesh(),.6,z,d,f)};
  hill(-2.85,1.7,-11.9,2.6,2.55,7,1.3,.9,.12);hill(6.7,.9,-12.1,2.8,1.75,4,2.6,.86,.2);hill(-6.6,1.0,-11.7,2.6,2.0,5,.4,.9,.2);
  // the table-top on the right carries the airstrip
  const A=new Cut(-11.3),fl=(k,w,y)=>{const p=[];for(let i=0;i<=40;i++){const t=i/40;const x=-w+2*w*t,e=Math.pow(Math.abs(t*2-1),9);p.push([3.0+x*(1+.03*Math.sin(t*9+k)),y-e*(1.0+.2*Math.sin(k*2+t*2))-.03*Math.sin(t*14+k*1.7)])}p.push([3.0+w*1.06,-1],[3.0-w*1.06,-1]);A.add(T[k],p,(5-k)*.075,{b:.012,d:.06,sil:1})};
  A.add(T[4],[[1.15,3.3],[4.85,3.3],[4.45,3.66],[1.6,3.66]],-.06,{sil:1,b:.012});fl(5,2.0,3.33);fl(4,2.1,3.08);fl(3,2.22,2.8);fl(2,2.36,2.48);fl(1,2.55,2.1);fl(0,2.75,1.6);
  A.add('#565458',[[1.42,3.36],[4.56,3.36],[4.28,3.57],[1.76,3.57]],.02,{b:.004,d:.03});for(let i=0;i<8;i++){const x=1.86+i*.34;A.add('#f3ead6',[[x,3.448],[x+.17,3.448],[x+.165,3.478],[x+.008,3.478]],.05,{b:0,d:.015})}for(let i=0;i<3;i++)for(const s of[0,1]){const x=s?4.3:1.62,y=3.39+i*.05;A.add('#f3ead6',[[x,y],[x+.1,y],[x+.1,y+.022],[x,y+.022]],.05,{b:0,d:.015})}P.pop(A.mesh(),.6,-11.3,.24,.94);
  // windsock
  const ws=new THREE.Group();ws.add(M(CY(.016,.02,.95,8),kit().maple,[0,.475,0]));const sk=new THREE.Group();sk.position.set(0,.9,0);const seg=[];let par=sk;for(let i=0;i<5;i++){const r=.105-i*.014,g=new THREE.Group();g.position.x=i?.115:.01;g.add(M(CY(r-.014,r,.115,16),col(i%2?'#f3ead6':'#c9402c'),[.057,0,0],[0,0,-Math.PI/2]));par.add(g);seg.push(g);par=g}ws.add(sk);ws.position.set(4.02,3.5,-11.2);P.pop(G(ws),3.4,-11.2,.55,.94);P.idle.push(t=>{sk.rotation.y=.35+Math.sin(t*.5)*.3;seg.forEach((g,i)=>{g.rotation.z=-.10-i*.035+Math.sin(t*3.1-i*.8)*.075})});seg.forEach((g,i)=>g.rotation.z=-.1-i*.035);
  // the red road winds; the blue line does not
  const road=(p,m,r,z)=>{const o=M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>V(...q))),220,r,7),m);o.castShadow=false;return o};const red=mat({kind:'plain',color:'#c23a28',rough:.8,s:12,wear:0,dirt:0}),blue=mat({kind:'plain',color:'#2f6f9e',rough:.7,s:12,wear:0,dirt:0});
  const a=[-2.95,3.42,-11.15],b=[1.62,3.52,-11.1];const rd=road([a,[-2.35,3.2,-11.15],[-3.3,2.95,-11.15],[-3.75,2.6,-11.15],[-2.6,2.62,-11.1],[-1.7,2.72,-11.1],[-1.5,2.3,-11.0],[-2.5,2.05,-10.95],[-1.8,1.75,-10.9],[-.4,1.95,-10.8],[.2,2.5,-10.8],[.75,2.1,-10.75],[1.1,2.55,-10.8],[.7,2.95,-10.85],[1.3,3.15,-10.9],b],red,.042);P.pop(G(rd),1.6,-10.9,.42,.95);
  P.pop(G(M(tube([[a[0],a[1]+.42,a[2]+.1],[b[0],b[1]+.42,b[2]+.1]],.024,4,7),blue)),2.6,-11,.62,.95);
  const pin=(x,y,z,c,d,s=1)=>{const g=G(M(CY(.013,.006,.42,8),kit().steel,[0,.21,0]),M(new THREE.SphereGeometry(.105,20,14),mat({kind:'plain',color:c,rough:.3,coat:.8,s:10}),[0,.46,0]));g.scale.setScalar(s);g.position.set(x,y,z);g.children.forEach(o=>o.castShadow=false);P.pop(G(g),y,z,d,.95)};pin(a[0],a[1]-.04,a[2]+.1,'#c23a28',.5,1.05);pin(b[0],b[1]-.04,b[2]+.1,'#2f6f9e',.58,1.05);pin(-4.15,2.35,-10.9,'#d99a2e',.66,.8);
  // folded sheet in front, with a printed grid that runs on across the floor
  P.ground(-9.4,rough([1.15,.9,1.2,.95,1.1,.85,1.15,.9,1.1],.10,9,3),'#a9a184','#e6dabd',1.12);const C=new Cut(-9.36);for(const[x,y,w]of[[-3.4,.35,1.2],[-.4,.3,1.1],[2.6,.3,1.3],[6,.3,1.4],[-7,.35,1.3]])for(let k=0;k<3;k++){const e=ell(x+k*.07,y+k*.05,w*(1-k*.27),.52*(1-k*.27),.04,40);C.add('#c4ba98',e,k*.02,{b:0,d:.012}).add('#a9a184',ell(x+k*.07,y+k*.05,w*(1-k*.27)-.03,.52*(1-k*.27)-.03,.04,40),k*.02+.006,{b:0,d:.012})}P.put(C.mesh(),{f:1.12});
  const gr=new THREE.Group(),gm=col('#a89a90'),ln=(w,d,x,z)=>{const o=M(new THREE.BoxGeometry(w,.004,d),gm,[x,.004,z]);o.castShadow=false;gr.add(o)};for(let x=-14;x<=30;x+=1.4)ln(.022,16,x,-1.4);for(let z=-9;z<=6.4;z+=1.4)ln(46,.022,8,z);P.put(glue(gr),{f:1.2,h:.3})}};
// ---- the plane: turned wood, card wings, a propeller that spins
function plane(){const K=kit(),g=new THREE.Group(),cr=mat({kind:'plain',color:'#f1e2c0',rough:.7,s:14,coat:.2,wear:0,dirt:0}),rd=mat({kind:'plain',color:'#c2412c',rough:.5,s:10,coat:.4,wear:0,dirt:0}),nv=mat({kind:'plain',color:'#2d4a5e',rough:.35,s:10,coat:.6});
 g.add(M(lathe([[0,-.86],[.05,-.84],[.085,-.6],[.15,-.2],[.19,.15],[.195,.42],[.175,.58],[0,.6]],36),rd,[0,0,0],[0,0,-Math.PI/2]),M(CY(.178,.196,.10,32),cr,[.5,0,0],[0,0,-Math.PI/2]),M(lathe([[0,.12],[.03,.11],[.06,.05],[.07,0],[0,0]],20),K.brass,[.6,0,0],[0,0,-Math.PI/2]));
 g.add(M(RB(.46,.045,2.15,.02,3),cr,[.12,.10,0]));for(const s of[-1,1])g.add(M(RB(.47,.05,.22,.02),rd,[.12,.10,s*.86]),M(RB(.05,.2,.03,.008),K.maple,[.18,-.12,s*.17],[s*-.5,0,0]),M(CY(.085,.085,.05,24),K.rubber,[.18,-.24,s*.23],[Math.PI/2,0,0]),M(CY(.035,.035,.06,16),K.maple,[.18,-.24,s*.23],[Math.PI/2,0,0]));
 g.add(M(RB(.24,.03,.8,.014),cr,[-.72,.04,0]));const f=new THREE.Shape();f.moveTo(-.16,0);f.lineTo(.17,0);f.quadraticCurveTo(.02,.1,-.02,.34);f.quadraticCurveTo(-.1,.38,-.18,.33);f.lineTo(-.16,0);g.add(M(new THREE.ExtrudeGeometry(f,{depth:.03,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),rd,[-.69,.06,-.015]));
 const cp=M(new THREE.SphereGeometry(.14,24,16),nv,[.10,.12,0]);cp.scale.set(1.45,.78,.86);g.add(cp);const rim=M(new THREE.TorusGeometry(.105,.018,8,28),K.leather,[.08,.215,0],[Math.PI/2,0,0]);rim.scale.set(1.25,1,1);g.add(rim);
 // the seat: a jacket collar, a scarf that streams behind, and a place for the head
 const sk=mat({color:'#d99a2e',b:'#ffd98a',tex:'knit',s:3.2,bump:.9,wear:.1,dirt:.4,sheen:.9,sheenC:'#ffd98f'}),st=mat({color:'#c3a877',b:'#efe0bd',tex:'plain',s:4.6,bump:.6});g.add(M(CY(.075,.10,.12,20),st,[.08,.25,0]));const wr=M(new THREE.TorusGeometry(.075,.036,10,24),sk,[.08,.325,0],[Math.PI/2,0,.15]);g.add(wr);
 const tail2=[];let par=g;for(let i=0;i<8;i++){const q=new THREE.Group();q.position.set(i?-.105:.0,i?0:.33,i?0:.03);q.add(M(RB(.118,.085-.002*i,.02,.009),sk,[-.055,0,0]));par.add(q);tail2.push(q);par=q}for(let k=-2;k<=2;k++)par.add(M(RB(.06,.009,.009,.003),sk,[-.135,k*.016,0]));g.userData.scarf=tail2;const seat=new THREE.Group();seat.position.set(.08,.34,0);g.add(seat);g.userData.seat=seat;for(const s of[-1,1])for(const x of[-.2,-.36])g.add(M(CY(.034,.034,.02,16),cr,[x,.03,s*(.155+x*.12)],[Math.PI/2,0,0]));
 const pr=new THREE.Group();for(const a of[0,Math.PI/2])pr.add(M(RB(.02,.62,.07,.01),K.maple,[0,0,0],[a,.0,0]));pr.position.x=.64;g.add(pr);g.userData.prop=pr;return g}
export function worlds(o={}){const W=new THREE.Group(),P={};let wide=true,half=5,pilot=null,who=o.start||'builder',ti=0,cur=null,trip=null,flights=0,tintC=new THREE.Color(PLACES.himalaya.bg);
 const placeOf=n=>n=='photographer'?TRIP[ti]:HOME[n]||(PLACES[n]?n:'himalaya');
 const layP=(k,p)=>{if(p.lay)p.lay(wide);else p.g.scale.set(wide?1:.98,wide?1:.86,1)};
 const get=k=>{if(!P[k]){const p=P[k]=new Place;B[k](p);W.add(p.g);layP(k,p);p.snap(0)}return P[k]};
 // the sheet on the floor takes the colour of the place. It is put away for the Builder.
 const fm=new THREE.MeshStandardMaterial({color:PLACES.himalaya.bg,roughness:1,envMapIntensity:.8}),fl=M(new THREE.PlaneGeometry(90,30),fm,[0,.0015,5.6],[-Math.PI/2,0,0]);fl.castShadow=false;fl.visible=false;W.add(fl);
 // the flight: plane, stitched trail and clouds. Built on first use or by warm().
 let F=null;const flight=()=>{if(F)return F;const g=new THREE.Group(),pl=plane();if(pilot)pl.userData.seat.add(pilot);pl.traverse(q=>q.castShadow=false);g.add(pl);const N=54,tr=new THREE.InstancedMesh(RB(.13,.022,.022,.008),col('#f3e6cb'),N);tr.frustumCulled=false;g.add(tr);const cg=new THREE.ExtrudeGeometry(cloudShape(),{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:1});
  // x at mid-flight, y, z, size, speed
  const cl=[[-2,3.6,-8.6,1.5,17,.42],[3.5,2.6,-8,1.9,19,.6],[-4,1.7,-5.2,1.35,21,.5],[4,4.3,-7,1.2,16,.72],[1,.9,-5,1.7,23,.86],[-1,3.3,-9,1.7,16,.95],[-1,.12,2.1,.95,26,.62],[5,3.0,-6,1.1,20,1.05],[0,.9,-7.6,3.7,34,.50],[3,2.5,-8.7,2.7,31,.52]].map(([x,y,z,s,v,t])=>[x,y,z,s,v*.72,t*1.5+.12]).map(c=>{const m=M(cg,col(c[2]>-7?'#f4ead5':'#e6d6ba'));m.castShadow=false;m.scale.setScalar(c[3]);g.add(m);return{m,c}});
  g.visible=false;W.add(g);return F={g,pl,tr,cl,N,m4:new THREE.Matrix4,q:new THREE.Quaternion,s:new THREE.Vector3}};
 const curve=()=>new THREE.CatmullRomCurve3((wide?[[-7.0,2.3,-5.4],[-4.4,2.7,-4.4],[-2.3,2.95,-3.2],[-.5,3.0,-1.9],[1.0,2.9,-.9],[2.1,3.2,-.8],[3.1,4.4,-1.1],[4.2,7.0,-1.5]]:[[-half*1.45-1.2,2.2,-5],[-half*.95,2.7,-4.4],[-half*.5,3.05,-3],[half*.06,3.1,-1.7],[half*.55,2.95,-.8],[half+.1,3.2,-.5],[half+2.2,4.0,-.9]]).map(p=>V(...p)),false,'centripetal');
 const qz=new THREE.Quaternion,zA=V(0,0,1);const Tm=3.1;const pose=()=>{const f=F,t=trip.t,u=clamp((t-.05)/(Tm-.1)),uu=clamp(u+.085*Math.sin(u*6.2832));const c=trip.c,p=c.getPointAt(uu),d=c.getTangentAt(uu);
  f.pl.position.copy(p);f.pl.position.y+=Math.sin(t*9)*.03;const yaw=Math.atan2(-d.z,d.x),pit=Math.asin(clamp(d.y,-1,1));const bank=.17+.13*Math.sin(t*2.3); // the near wing stays low, so it never hides the pilot
  f.pl.rotation.set(bank,yaw,pit,'YZX');f.pl.scale.setScalar(wide?1.05:half>3?.9:.72);if(pilot){pilot.quaternion.copy(f.pl.quaternion).invert().multiply(qz.setFromAxisAngle(zA,pit*.45+Math.sin(t*3.1)*.05))}f.pl.userData.scarf.forEach((q,i)=>{q.rotation.z=(i?.0:.12)+Math.sin(t*11-i*.85)*(.10+.035*i);q.rotation.y=Math.sin(t*7-i*.6)*.10});f.pl.userData.prop.rotation.x=t*31;
  for(let i=0;i<f.N;i++){const q=i/(f.N-1),k=clamp((uu-.055-q)*14)*clamp((q-uu*1.28+.42)*7);if(k<.01){f.m4.makeScale(0,0,0)}else{const a=c.getPointAt(q),b=c.getTangentAt(q);f.q.setFromUnitVectors(V(1,0,0),b);f.m4.compose(a,f.q,f.s.set(k*(wide?1:.8),k,k))}f.tr.setMatrixAt(i,f.m4)}f.tr.instanceMatrix.needsUpdate=true;
  for(const{m,c:[x,y,z,s,v,t0]}of f.cl){const X=x-(t-t0-.45)*v;m.position.set(X,y*(wide?1:.9),z);m.rotation.z=Math.sin(t*3+x)*.04;m.visible=X>-20&&X<20}};
 const start=()=>{flight();trip={t:0,v:1,c:curve()};flights++;F.g.visible=true;pose()};
 const stop=()=>{trip=null;if(F)F.g.visible=false};
 const head=(k,{instant,fly}={})=>{const p=get(k);if(instant){for(const q in P)P[q].snap(q==k);cur=k;stop();fm.color.set(PLACES[k].floor);fl.visible=k!='himalaya';return}
  const was=cur;cur=k;for(const q in P){const e=P[q];if(q==k||(!e.g.visible&&!e.up))continue;if(e.wait>0&&!e.g.visible){e.snap(0);continue}e.up=fly?1:0;e.gone=!!fly;if(fly)e.slid=1;else{e.TX=e.X}}
  const fresh=!p.g.visible;p.up=1;p.gone=false;p.TX=0;if(fresh){p.age=0;p.VX=0;if(fly){p.X=38;p.slid=1;p.wait=.5}else{p.X=0;p.slid=0;p.wait=was?.2:0}for(const i of p.it){i.p=0;i.v=0}}else p.wait=0;
  if(fly){if(trip){trip.again=trip.t>1.1;trip.v=2.2}else start()}else if(trip){trip.v=3.4;trip.again=false}};
 const U=W.userData;
 U.go=(n,q={})=>{if(!q.instant&&n==who&&cur==placeOf(n))return false;const k=placeOf(n);who=n;if(!q.instant&&k==cur)return false;head(k,{instant:q.instant,fly:n=='photographer'});return true};
 U.next=(q={})=>{ti=(ti+1)%TRIP.length;if(who=='photographer')head(TRIP[ti],{instant:q.instant,fly:true});return PLACES[TRIP[ti]].label};
 // fly straight to a named place; false when it is not on the route or already there
 U.to=(k,q={})=>{const i=TRIP.indexOf(k);if(i<0||i==ti&&(who!='photographer'||cur==k))return false;ti=i;if(who=='photographer')head(k,{instant:q.instant,fly:true});return true};
 U.place=()=>who=='photographer'?PLACES[TRIP[ti]].label:null;U.labels=()=>TRIP.map(k=>PLACES[k].label);
 U.look=n=>PLACES[placeOf(n||who)];U.bg=n=>U.look(n).bg;U.edge=n=>U.look(n).edge;
 U.tint=c=>{tintC.copy(c);if(cur=='himalaya')P.himalaya.tint(c)};
 U.pilot=o=>{pilot=o;if(F)F.pl.userData.seat.add(o)};
 // true while somebody is up there; the big head waits until the plane has left the picture
 U.airborne=()=>!!trip&&(trip.again||trip.t<Tm*.9);
 U.layout=(w,h=half)=>{wide=w;half=h;for(const k in P)layP(k,P[k]);if(trip)trip.c=curve()};
 U.travelling=()=>!!trip||Object.values(P).some(p=>p.wait>0||p.busy);
 // how fast colours should follow: slower in the air than for a plain change of scene
 U.rate=()=>trip&&who=='photographer'?2.4:5;
 const fc=new THREE.Color;
 U.update=(dt,time)=>{const still=time==null;if(still){if(trip||Object.keys(P).some(k=>k!=cur&&P[k].g.visible)||P[cur].wait>0||P[cur].busy)head(cur,{instant:true});return false}
  let b=false;for(const k in P){const p=P[k];p.busy=p.step(dt);if(p.gone&&p.X<-25)p.up=0;if(p.gone&&p.X<-62)p.snap(0),p.gone=false,p.busy=false;b=p.busy||b;if(p.g.visible)for(const f of p.idle)f(time)}
  fc.set(PLACES[cur].floor);if(cur=='himalaya')fc.copy(tintC);const e=Math.min(1,dt*U.rate());fm.color.lerp(fc,e);const dd=Math.abs(fm.color.r-fc.r)+Math.abs(fm.color.g-fc.g)+Math.abs(fm.color.b-fc.b);if(dd>.004)b=true;else fm.color.copy(fc);fl.visible=cur!='himalaya'||dd>.004;
  if(trip){b=true;trip.t+=dt*trip.v;if(trip.t>=Tm){const again=trip.again;stop();if(again)start()}else pose()}return b};
 // build the rest once the first frame is up. warm() does one piece per call and returns true while there is more to do.
 U.warm=()=>{for(const k of['morocco','cairo','strasbourg','tallinn','liege','map'])if(!P[k]){get(k);return true}if(!F){flight();return true}return false};
 // the two seaside places are further along the route, so they are built once the page is quiet
 U.later=()=>{for(const k of TRIP)if(!P[k]){get(k);return true}return false};
 // show everything for one compile, then put it back
 U.reveal=on=>{for(const k in P)P[k].g.visible=on?true:(k==cur||P[k].up>0);if(F)F.g.visible=on||!!trip};
 head(placeOf(who),{instant:true});return W}
