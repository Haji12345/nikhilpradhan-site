import {min,max,abs,sin,cos,PI,pow,atan2,hypot,clamp,mix,ss,smin,smax,noise,cone,box,rect,ell,loft,crease,bump} from './sdf.mjs';
// ---------- shared body ----------
export const TORSO=[[1.0,.37,.27,0],[1.18,.385,.285,0],[1.4,.365,.265,.0],[1.62,.385,.27,.005],[1.85,.43,.285,.01],[2.04,.465,.27,0],[2.15,.44,.24,-.01],[2.25,.355,.215,-.015],[2.33,.285,.20,-.015],[2.42,.262,.19,-.015],[2.5,.255,.185,-.015]];
export const T=loft(TORSO,2.35);
export const torso=(x,y,z)=>smax(smax(T(x,y,z),y-2.42+.055*ss(0,.16,z),.03),1.0-y,.04);
export const legs=(spread=0,l=[0,0,0],r=[0,0,0],o={})=>{const lf=o.lift||[0,0];const HL=[-.19,1.12,0],HR=[.19,1.12,0],KL=o.KL||[-.225-spread+l[0]*.5,.66,.05+l[1]*.5+l[2]],KR=o.KR||[.225+spread+r[0]*.5,.66,.03+r[1]*.5+r[2]],AL=[-.25-spread*1.6+l[0],.16+lf[0],l[1]],AR=[.25+spread*1.6+r[0],.16+lf[1],r[1]];
 return{HL,HR,KL,KR,AL,AR,lf,d:(x,y,z,g=0)=>{const L=smin(cone(x,y,z,HL,KL,.205+g,.17+g),cone(x,y,z,KL,AL,.17+g,.165+g),.05),R=smin(cone(x,y,z,HR,KR,.205+g,.17+g),cone(x,y,z,KR,AR,.17+g,.165+g),.05);return min(L,R)}}};
export const trousers=(L,{g=0,top=1.36,amp=.02,hem=.17,seed=1,cuff=.0}={})=>(x,y,z)=>{
 const Y=y-(x<0?L.lf[0]:L.lf[1]);let l=L.d(x,y,z,g);const hip=smax(T(x,y,z)-.012-g,smax(1.0-y,y-top,.02),.03);let d=smin(l,hip,.12);
 if(d<.09){const s=x<0?seed:seed+4.3;const kz=ss(-.1,.12,z);
  d-=amp*crease(x,y,z,22,s,1.1)*(bump(Y,.32,.16)*1.1+bump(y,(x<0?L.KL:L.KR)[1]+.02,.15)*(1.0-kz*.45)+bump(y,1.03,.15)*.35+.2)*ss(hem+cuff,hem+cuff+.1,Y);
  d+=.007*bump(y,1.02,.06)*bump(abs(x)-.0,.0,.05);
  d-=.006*noise(x*4+s,y*3,z*4)}
 if(cuff){const c=smax(L.d(x,y,z,g+.042),smax(Y-hem-cuff,hem-Y,.025),.025);d=min(smax(d,hem+.03-Y,.02),c)}
 return smax(d,hem-Y,.02)};
export const boots=(L,{sole=.05,shaft=.2,wide=1}={})=>(x,y0,z)=>{let d=9;for(const[A,s]of[[L.AL,-1],[L.AR,1]]){const y=y0-A[1]+.16;const a=.22*s;let X=x-A[0],Z=z-A[2];const c=cos(a),n=sin(a);[X,Z]=[X*c-Z*n,X*n+Z*c];
  const toe=ell(X,y-.075,Z-.2,.125*wide,.105,.19),heel=ell(X,y-.09,Z+.02,.108*wide,.12,.13);let b=smin(toe,heel,.12);b=smin(b,cone(X,y,Z,[0,.1,0],[0,shaft+.08,-.005],.105,.12),.07);b=smax(b,.03-y,.02);
  b-=.007*pow(.5+.5*sin(Z*75),2)*bump(Z,.1,.05)*ss(.09,.13,y);d=min(d,b)}return d};
export const soles=(L,{h=.045,wide=1}={})=>(x,y0,z)=>{let d=9;for(const[A,s]of[[L.AL,-1],[L.AR,1]]){const y=y0-A[1]+.16;const a=.22*s;let X=x-A[0],Z=z-A[2];const c=cos(a),n=sin(a);[X,Z]=[X*c-Z*n,X*n+Z*c];
  const w=(Z>.1?.128:.11+.018*ss(-.05,.1,Z))*wide;const p=hypot(max(abs(X)-.02,0)/w*(w),max(Z-.23,-(Z+.0),0))-w+.012;d=min(d,smax(p,abs(y-h/2)-h/2,.014))}return d};
export const sleeve=({r1=.135,r2=.118,len=.42,amp=.03,seed=0,cuff=.09})=>(x,y,z)=>{ // rolled: upper arm only, local -y
 let d=cone(x,y,z,[0,.0,0],[0,-len,0],r1,r2);d-=amp*crease(x,y,z,31,seed,1.3)*(ss(-.1,-.3,y)*1.2+.5);d=smax(d,-len-y,.02);
 if(cuff){const R=r2+.028+.008*noise(atan2(x,z)*2+seed,y*20,1);const q=hypot(x,z);let c=rect(q-R+.018,y+len-cuff*.35,.02,cuff*.62,.018);let c2=rect(q-R+.008,y+len-cuff*.35-.012,.02,cuff*.36,.018);d=min(d,c,c2)}
 // hollow, so the wooden elbow sits inside
 return smax(d,-(hypot(x,z)-r2*.72+max(y+len-.12,0)*3),.012)};
export const longSleeve=({r1=.14,r2=.115,amp=.02,seed=0})=>(x,y,z)=>{let d=cone(x,y,z,[0,0,0],[0,-.5,0],r1,r2);if(d<.1)d-=amp*crease(x,y,z,34,seed,1.2)*(ss(-.2,-.42,y)+.3);return d};
export const lowSleeve=({r1=.115,r2=.09,amp=.018,seed=0,rib=0,len=.42})=>(x,y,z)=>{let d=cone(x,y,z,[0,0,0],[0,-len,0],r1,r2);if(d<.1)d-=amp*crease(x,y,z,36,seed,-1)*(bump(y,-.03,.12)+bump(y,-.36,.1)*.8);d=smax(d,-len-y,.02);
 if(rib){const q=hypot(x,z);d=min(d,rect(q-r2+.004,y+len-.035,.02,.055,.018))}return smax(d,-(hypot(x,z)-r2*.72+max(y+len-.06,0)*3),.01)};
export const forearm=(x,y,z)=>min(ell(x,y,z,.088,.088,.088),smax(cone(x,y,z,[0,-.05,0],[0,-.40,0],.078,.05),-.43-y,.02));
export const hand=({c=[.3,.3,.2],t=[.7,-.6,.35],t2=[.1,-.8,.55],side=1,sp=.0,s=1.28})=>{const seg=[];
 for(let i=0;i<4;i++){let a=0,x=(i-1.5)*.0355*side,y=-.148+abs(i-1.4)*.006-.006*(i==3),z=0;const k=[1,1.08,1.02,.84][3-i]||1,L=[.052*k,.038*k,.026*k],fx=(i-1.5)*sp*side;for(let j=0;j<3;j++){a+=c[j];const X=x+fx*L[j],Y=y-cos(a)*L[j],Z=z+sin(a)*L[j];seg.push([[x,y,z],[X,Y,Z],.0205-.0012*j,.0195-.0012*j]);x=X;y=Y;z=Z}}
 let q=[-.045*side,-.045,.008];const th=[[t,.06],[t2,.045]];const ts=[];for(const[d,l]of th){const m=hypot(...d),e=[q[0]-d[0]/m*l*side,q[1]+d[1]/m*l,q[2]+d[2]/m*l];ts.push([q,e,.026,.022]);q=e}
 return(X,Y,Z)=>{const x=X/s,y=Y/s,z=Z/s;let p=smin(box(x,y+.085,z,.072,.074,.03,.028),cone(x,y,z,[0,.02,0],[0,-.04,0],.04,.045),.03);let f=9;for(const g of seg)f=min(f,cone(x,y,z,...g));p=smin(p,f,.014);let u=9;for(const g of ts)u=min(u,cone(x,y,z,...g));return smin(p,u,.022)*s}};
export const HANDS={show:{c:[.12,.2,.18],t:[.62,-.62,.3],t2:[-.15,-.55,.8],sp:.05},hold:{c:[.75,.95,.8],t:[.25,-.5,.75],t2:[-.75,-.35,.5]},grip:{c:[1.15,1.25,1.0],t:[.1,-.5,.8],t2:[-.9,-.3,.35]},rest:{c:[.32,.4,.3],t:[.45,-.8,.3],t2:[.1,-.95,.3]},fist:{c:[1.35,1.5,1.1],t:[0,-.45,.85],t2:[-1,-.15,.2]},pinch:{c:[.9,.8,.5],t:[.1,-.5,.9],t2:[-.5,-.6,.7]}};
export const collar=({R=.262,top=2.49,drop=.15,open=.42,th=.02,flare=.5,pt=.1})=>(x,y,z)=>{ // folded shirt collar with points
 const X=x,Z=(z+.012)*1.22,q=hypot(X,Z),a=abs(atan2(x,z));const front=ss(1.5,.3,a);const tp=top-.115*front;const low=tp-drop-pt*bump(a,open+.12,.34);
 const r=R+(tp-y)*flare+.004;const n=1/hypot(1,flare);let shell=abs(q-r)*n-th;let d=smax(shell,smax(y-tp,low-y,.02),.02);
 const edge=(open*(1+.0)+ (tp-y)*1.6-a)*q; // V opening
 const stand=smax(abs(q-R+.006)-.016,smax(y-tp+.004,2.3-y,.02),.02);
 return min(smax(d,edge,.02),smax(stand,(open*.8+(tp-y)*.8-a)*q,.02))};
const strip=(d,lo,hi,k=.012)=>smax(d,smax(lo,hi,k),k);
// panel sitting on a surface: base distance, lift, 2d mask distance
const panel=(d,lift,m,k=.014)=>smax(d-lift,m,k);
export const bodyFold=(x,y,z,s,a=.012)=>a*(crease(x,y,z,24,s,1.5)*ss(2.05,1.6,y)*ss(.1,.3,abs(x)+.05)*1.7+.5*noise(x*4+s,y*2.4,z*4));
const nub=(x,y,z)=>{};

// ---------- 1 the builder ----------
const builder=()=>{const L=legs(.03,[.03,-.02,.02],[.10,.34,0],{KR:[.335,.90,.40],lift:[0,.27]});const pants=trousers(L,{g:.012,top:1.42,amp:.03,seed:2,cuff:.09,hem:.15});
 const den=(x,y,z)=>{let d=pants(x,y,z);const t=T(x,y,z);if(t>.2&&d>.2)return min(t,d);
  const w=1.36+.02; // side line of the bib
  const bibF=smax(t-.034-bodyFold(x,y,z,3,.007),smax(max(abs(x)-mix(.36,.215,ss(1.4,1.93,y)),-z+.02),smax(y-1.97,1.3-y,.02),.02),.018);
  const bibB=smax(t-.032,smax(max(abs(x)-mix(.36,.12,ss(1.4,1.95,y)),z-.0),smax(y-1.97,1.3-y,.02),.02),.018);
  d=smin(d,min(bibF,bibB),.012);
  const sx=mix(.175,.262,ss(1.9,2.2,y))-(z<0?.09*ss(2.2,1.9,y):0);
  const st=smax(t-.046,smax(abs(abs(x)-sx)-.042,1.88-y,.01),.014);d=min(d,st);
  const hem=smax(t-.044,smax(rect(x,y-1.945,.222,.028,.01),-z,.01),.014);d=min(d,hem);
  const pk=smax(t-.052-.006*noise(x*8,y*8,3),smax(rect(x,y-1.71,.135,.115,.03),-z,.01),.016);d=min(d,pk);
  const fl=smax(t-.063,smax(rect(x,y-1.80,.14,.03,.012),-z,.01),.012);d=min(d,fl);
  // knee patches
  const lg=L.d(x,y,z,.012);const kp=smax(lg-.034,smax(x<0?rect(x+.262,y-.66,.1,.125,.03):rect(x-.335,y-.86,.1,.12,.03),-z,.01),.016);d=min(d,kp);
  // hip pockets
  const hp=smax(min(lg,t)-.036,smax(rect(x+.27,y-1.06,.095,.085,.03),-z+.03,.01),.016);return min(d,hp)};
 const shirt=(x,y,z)=>{let d=torso(x,y,z);d-=bodyFold(x,y,z,1,.014);
  const sh=min(ell(x-.44,y-2.09,z,.16,.15,.155),ell(x+.44,y-2.09,z,.16,.15,.155));d=smin(d,sh,.07);d=smax(d,1.3-y,.02);
  d=smax(d,-(hypot(x*.72,(z+.015)*1.08)-.152+max(2.24-y,0)*2),.012);d=smax(d,-max(abs(x)-(y-2.285)*1.05,-z),.012);
  const pl=smax(T(x,y,z)-.012,max(abs(x)-.034,-z,y-2.31),.008);return min(d,pl)};
 const belt=(x,y,z)=>{const t=T(x,y,z);const yy=y-1.30+x*.05;let d=smax(abs(t-.062)-.022,smax(abs(yy)-.052,-1,.01),.014);return d};
 const pouch=(x,y,z)=>{const p=(cx,cy,cz,a,w,h,dp)=>{let X=x-cx,Y=y-cy,Z=z-cz;const c=cos(a),s=sin(a);[X,Z]=[X*c-Z*s,X*s+Z*c];let d=box(X,Y,Z,w,h,dp,.03)-.006*noise(X*9,Y*9,Z*9);const hole=box(X,Y-h,Z,w-.02,h*.5,dp-.022,.02);d=smax(d,-hole,.012);const fl=box(X,Y-h*.12,Z-dp,w+.004,.016,.012,.01);return min(d,fl)};
  return min(p(-.375,1.13,.17,.75,.115,.13,.062),p(.40,1.15,.13,-.95,.1,.11,.058))};
 return{L,parts:[
 {n:'denim',m:'denim',f:den,b:[-.6,.1,-.42,.62,2.36,.68],c:.0165},
 {n:'shirt',m:'flannel',f:shirt,b:[-.64,1.28,-.34,.64,2.46,.36],c:.02},
 {n:'collar',m:'flannel',f:collar({top:2.47,open:.56,drop:.14,pt:.12,flare:.62}),b:[-.5,2.12,-.46,.5,2.56,.46],c:.0135},
 {n:'boots',m:'boot',f:boots(L),b:[-.62,.0,-.24,.62,.62,.74],c:.018},
 {n:'soles',m:'sole',f:soles(L),b:[-.62,-.02,-.24,.62,.35,.74],c:.016},
 {n:'belt',m:'leather',f:belt,b:[-.52,1.2,-.42,.52,1.4,.42],c:.015},
 {n:'pouch',m:'leather',f:pouch,b:[-.6,.95,-.1,.6,1.34,.42],c:.014},
 {n:'sleeveL',m:'flannel',on:'Lup',f:sleeve({seed:1}),b:[-.2,-.52,-.2,.2,.17,.2],c:.0155},
 {n:'sleeveR',m:'flannel',on:'Rup',f:sleeve({seed:6}),b:[-.2,-.52,-.2,.2,.17,.2],c:.0155},
 {n:'foreL',m:'limb',on:'Lfo',f:forearm,b:[-.11,-.46,-.11,.11,.11,.11],c:.015},
 {n:'foreR',m:'limb',on:'Rfo',f:forearm,b:[-.11,-.46,-.11,.11,.11,.11],c:.015},
 {n:'handL',m:'limb',on:'Lha',f:hand({...HANDS.show,side:-1}),b:[-.2,-.4,-.1,.2,.06,.24],c:.0105},
 {n:'handR',m:'limb',on:'Rha',f:hand({...HANDS.grip,side:1}),b:[-.2,-.4,-.1,.2,.06,.24],c:.0105}],
 S:{L:[-.46,2.09,0],R:[.46,2.09,0]},
 pose:{L:{u:[-.40,-.88,.16],f:[-.22,.62,.66],p:[.16,-.12,1],h:[.06,1,.12]},R:{u:[.5,-.85,.05],f:[.48,.24,.66],p:[-.78,.1,.62],h:[.62,.14,.78]}}}};

// top-stitching: paths drawn on the front (or side) and dropped onto the cloth
const rr=(cx,cy,w,h,o={})=>{const p=[];const c=.02;const q=[[-w,h-c],[-w,-h+c],[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c]];if(o.top!==0)q.push([w-c,h],[-w+c,h],[-w,h-c]);return q.map(([a,b])=>[cx+a,cy+b])};
export const STITCH={builder:()=>{const S=[];const F=(pts)=>S.push({d:[0,0,-1],o:.7,pts:pts.map(([x,y])=>[x,y,0])});
 F(rr(0,1.71,.118,.098,{top:0}));F([[-.125,1.782],[.125,1.782]]);F([[-.2,1.93],[.2,1.93]]);F([[-.2,1.96],[.2,1.96]]);
 for(const s of[-1,1]){F(s<0?rr(-.262,.66,.086,.111):rr(.335,.86,.086,.106));F([[s*.33,1.42],[s*.27,1.62],[s*.222,1.8],[s*.2,1.9]]);{const hy=s<0?.215:.485,hx=s<0?-.27:.40;F([[hx,hy],[hx-.17,hy]]);F([[hx,hy],[hx+.14,hy]])}
  if(s<0)F(rr(s*.27,1.06,.08,.07,{top:0}));for(const e of[-.03,.03])F([[s*(.176+e*.8),1.99],[s*(.2+e*.8),2.1]]);
  if(s<0)S.push({d:[-s,0,0],o:.9,pts:[[0,1.24,.012],[0,.9,.012],[0,.6,.03],[0,.27,.01]]});if(s<0)S.push({d:[-s,0,0],o:.9,pts:[[0,1.24,-.012],[0,.9,-.012],[0,.6,.006],[0,.27,-.014]]})}
 F([[0,1.22],[0,1.0]]);F([[.05,1.22],[.045,1.07],[.0,1.0]]);return{denim:S}},
 photographer:()=>{const S=[];const F=pts=>S.push({d:[0,0,-1],o:.7,pts:pts.map(([x,y])=>[x,y,0])});for(const s of[-1,1]){F(rr(s*.285,1.78,.077,.082,{top:0}));F([[s*.285-.08,1.845],[s*.285+.08,1.845]]);F(rr(s*.29,1.28,.1,.11,{top:0}));F([[s*.29-.105,1.375],[s*.29+.105,1.375]]);F([[s*.205,2.1],[s*.2,1.85],[s*.17,1.4],[s*.175,1.2],[s*.21,1.1]])}return{jacket:S}},
 cook:()=>{const S=[];const F=pts=>S.push({d:[0,0,-1],o:.8,pts:pts.map(([x,y])=>[x,y,0])});F(rr(0,1.08,.185,.105,{top:0}));F([[-.2,1.98],[.2,1.98]]);F([[-.39,.635],[.39,.635]]);F([[0,1.18],[0,.98]]);return{apron:S}}};
export {builder};
