// shared by the bake and the page: arm posing from directions
const n=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const UP=.5,FO=.44; // upper arm, forearm lengths
// column-major 4x4 with -y along d and +z near p
export const bone=(o,d,p)=>{const y=n(d).map(a=>-a);const x=n(cr(y,p)),z=cr(x,y);return[...x,0,...y,0,...z,0,...o,1]};
export const arm=(S,P)=>{const u=n(P.u),f=n(P.f),e=S.map((a,i)=>a+u[i]*UP),w=e.map((a,i)=>a+f[i]*FO);return{up:bone(S,u,P.pu||P.p),fo:bone(e,f,P.p),ha:bone(w,P.h?n(P.h):f,P.p),e,w}};
export const lerpPose=(a,b,t)=>{const L=k=>{const x=a[k]||(k=='pu'?a.p:a.f),y=b[k]||(k=='pu'?b.p:b.f);return x.map((v,i)=>v+(y[i]-v)*t)};return{u:L('u'),f:L('f'),p:L('p'),pu:L('pu'),h:L('h')}};
export const inv=(m,x,y,z)=>{const X=x-m[12],Y=y-m[13],Z=z-m[14];return[X*m[0]+Y*m[1]+Z*m[2],X*m[4]+Y*m[5]+Z*m[6],X*m[8]+Y*m[9]+Z*m[10]]};
export const fwd=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];

// the stance: hips slide, then the body rolls, bows and turns from the waist up
const st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export const stance=({hip=0,lean=0,bow=0,twist=0}={})=>{const PV=1.18;const mt=y=>{const s=st(.98,1.72,y),h=hip*st(.12,1.08,y);const a=lean*s,b=bow*s,c=twist*s,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
 // R = Rz(a) Rx(b) Ry(c), rows
 const r=[ca*cc-sa*sb*sc,-sa*cb,ca*sc+sa*sb*cc, sa*cc+ca*sb*sc,ca*cb,sa*sc-ca*sb*cc, -cb*sc,sb,cb*cc];
 return[r[0],r[3],r[6],0,r[1],r[4],r[7],0,r[2],r[5],r[8],0,h-r[1]*PV,PV-r[4]*PV,-r[7]*PV,1]};
 return{mt,pt:(x,y,z)=>fwd(mt(y),x,y,z),up:mt(9)}};
