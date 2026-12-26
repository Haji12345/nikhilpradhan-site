// signed distance toolkit: every garment is sculpted here, then meshed offline
export const {min,max,abs,sqrt,sin,cos,PI,pow,floor,atan2,hypot,exp}=Math;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}, smax=(a,b,k)=>-smin(-a,-b,k);
const hsh=(x,y,z)=>{let n=(x*374761393+y*668265263+z*2147483647)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
export const noise=(x,y,z)=>{const X=floor(x),Y=floor(y),Z=floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
 const l=(z0)=>mix(mix(hsh(X,Y,z0),hsh(X+1,Y,z0),a),mix(hsh(X,Y+1,z0),hsh(X+1,Y+1,z0),a),b);return mix(l(Z),l(Z+1),c)*2-1};
export const cone=(x,y,z,A,B,r1,r2)=>{const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],px=x-A[0],py=y-A[1],pz=z-A[2];const h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return hypot(px-bx*h,py-by*h,pz-bz*h)-mix(r1,r2,h)};
export const box=(x,y,z,a,b,c,r)=>{const X=abs(x)-a+r,Y=abs(y)-b+r,Z=abs(z)-c+r;return hypot(max(X,0),max(Y,0),max(Z,0))+min(max(X,Y,Z),0)-r};
export const rect=(x,y,a,b,r)=>{const X=abs(x)-a+r,Y=abs(y)-b+r;return hypot(max(X,0),max(Y,0))+min(max(X,Y),0)-r};
export const ell=(x,y,z,a,b,c)=>{const k0=hypot(x/a,y/b,z/c),k1=hypot(x/a/a,y/b/b,z/c/c);return k1<1e-6?-min(a,b,c):k0*(k0-1)/k1};
// loft: keys [y, halfWidth, halfDepth, zCentre]
export const loft=(keys,n=2.3)=>{const N=keys.length;return(x,y,z)=>{
  let i=0;while(i<N-2&&y>keys[i+1][0])i++;const K=j=>keys[clamp(j,0,N-1)];const p0=K(i-1),p1=K(i),p2=K(i+1),p3=K(i+2);
  const t=clamp((y-p1[0])/(p2[0]-p1[0]));const cr=c=>{const v=p2[0]-p1[0],m1=(p2[c]-p0[c])/(p2[0]-p0[0])*v,m2=(p3[c]-p1[c])/(p3[0]-p1[0])*v,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[c]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[c]+(t3-t2)*m2};
  const a=cr(1),b=cr(2),zc=cr(3),X=abs(x)/a,Z=abs(z-zc)/b;const k=pow(pow(X,n)+pow(Z,n),1/n);if(k<1e-5)return-min(a,b);
  const g=hypot(pow(X/k,n-1)/a,pow(Z/k,n-1)/b);
  const sl=(p2[1]-p1[1])/(p2[0]-p1[0]);return(k-1)/g/sqrt(1+min(sl*sl,3)*(X*X/(X*X+Z*Z+1e-6)))}};
// cloth creases: ridges across the limb that start and stop
export const crease=(x,y,z,f,seed,slant=.6)=>{const w=noise(x*2.2+seed,y*2.2,z*2.2+seed);const r=sin((y+slant*x*.6+w*.12)*f+seed*3);const m=ss(-.15,.55,noise(x*3+seed*7,y*4.5,z*3-seed));return pow(.5+.5*r,2.2)*m};
export const bump=(y,c,w)=>exp(-(((y-c)/w)**2));
export function mesh(f,b,cell){ // naive surface nets
 const nx=Math.ceil((b[3]-b[0])/cell)+1,ny=Math.ceil((b[4]-b[1])/cell)+1,nz=Math.ceil((b[5]-b[2])/cell)+1;
 const D=new Float32Array(nx*ny*nz);let q=0;for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[q++]=f(b[0]+i*cell,b[1]+j*cell,b[2]+k*cell);
 const I=(i,j,k)=>i+nx*(j+ny*k),V=new Int32Array(D.length).fill(-1),P=[],T=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,sx=0,sy=0,sz=0;const c=[],HP=[];let neg=0;for(let e=0;e<8;e++){const v=D[I(i+(e&1),j+(e>>1&1),k+(e>>2&1))];c.push(v);if(v<0)neg++}if(!neg||neg==8)continue;
  for(let a=0;a<8;a++)for(let bit=1;bit<8;bit<<=1){if(a&bit)continue;const o=a|bit;if((c[a]<0)==(c[o]<0))continue;const t=c[a]/(c[a]-c[o]);const hx=(a&1)+(bit==1?t:0),hy=(a>>1&1)+(bit==2?t:0),hz=(a>>2&1)+(bit==4?t:0);sx+=hx;sy+=hy;sz+=hz;HP.push([hx,hy,hz]);n++}
  V[I(i,j,k)]=P.length/3;const mx=sx/n,my=sy/n,mz=sz/n;const L=.09;let A=L,B=0,C=0,E=L,F=0,H=L,u=0,v=0,w=0;for(const q of HP){const g=grad(f,b[0]+(i+q[0])*cell,b[1]+(j+q[1])*cell,b[2]+(k+q[2])*cell,cell*.18),r=g[0]*(q[0]-mx)+g[1]*(q[1]-my)+g[2]*(q[2]-mz);A+=g[0]*g[0];B+=g[0]*g[1];C+=g[0]*g[2];E+=g[1]*g[1];F+=g[1]*g[2];H+=g[2]*g[2];u+=g[0]*r;v+=g[1]*r;w+=g[2]*r}
  const c1=E*H-F*F,c2=C*F-B*H,c3=B*F-C*E,D2=A*c1+B*c2+C*c3;const cl=(v,m)=>Math.max(-.12,Math.min(1.12,v+m));
  P.push(b[0]+(i+cl((c1*u+c2*v+c3*w)/D2,mx))*cell,b[1]+(j+cl((c2*u+(A*H-C*C)*v+(B*C-A*F)*w)/D2,my))*cell,b[2]+(k+cl((c3*u+(B*C-A*F)*v+(A*E-B*B)*w)/D2,mz))*cell)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=D[I(i,j,k)]<0;
  const Q=(a,b2,c,d,fl)=>{if(a<0||b2<0||c<0||d<0)return;fl?T.push(a,b2,c,a,c,d):T.push(a,d,c,a,c,b2)};
  if(s!=(D[I(i+1,j,k)]<0))Q(V[I(i,j-1,k-1)],V[I(i,j,k-1)],V[I(i,j,k)],V[I(i,j-1,k)],s);
  if(s!=(D[I(i,j+1,k)]<0))Q(V[I(i-1,j,k-1)],V[I(i-1,j,k)],V[I(i,j,k)],V[I(i,j,k-1)],s);
  if(s!=(D[I(i,j,k+1)]<0))Q(V[I(i-1,j-1,k)],V[I(i,j-1,k)],V[I(i,j,k)],V[I(i-1,j,k)],s)}
 return{P,T}}
export const grad=(f,x,y,z,e=.006)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,c)||1;return[a/l,b/l,c/l]};
