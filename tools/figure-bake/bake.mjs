import fs from 'node:fs';import zlib from 'node:zlib';import {mesh,grad} from './src/sdf.mjs';import {builder,STITCH} from './src/figs.mjs';import {photographer,cook,analyst} from './src/figs2.mjs';const FIGS={builder,photographer,cook,analyst};import {arm,inv,fwd} from '../../src/figure/rig.mjs';
const Q=2047;const only=process.argv[2]?.split(',');fs.mkdirSync('baked',{recursive:true});const t0=Date.now();
for(const[name,mk]of Object.entries(FIGS)){if(only&&!only.includes(name))continue;const F=mk();
 const M={};for(const s of['L','R']){const a=arm(F.S[s],F.pose[s]);M[s+'up']=a.up;M[s+'fo']=a.fo;M[s+'ha']=a.ha}
 const inb=(b,x,y,z,g)=>x>b[0]-g&&x<b[3]+g&&y>b[1]-g&&y<b[4]+g&&z>b[2]-g&&z<b[5]+g;
 const world=(x,y,z,r)=>{let d=Math.min(r,y);for(const p of F.parts){let q=p.on?inv(M[p.on],x,y,z):[x,y,z];if(!inb(p.b,...q,d))continue;const v=p.f(...q);if(v<d)d=v;if(d<0)return d}return d};
 const dirs=[];for(let i=0;i<14;i++){const h=1-(i+.5)/14*.92,a=i*2.39996,r=Math.sqrt(1-h*h);dirs.push([Math.cos(a)*r,Math.sin(a)*r,h])}
 const head=[],bufs=[];const st={};const SS=STITCH[name]?.()||{};
 for(const[pn,L]of Object.entries(SS)){const p=F.parts.find(q=>q.n==pn),out=[];for(const s of L){const P=s.pts,step=s.step||.029;let carry=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);for(let t=carry;t<l;t+=step){const c=a.map((v,k)=>v+(b[k]-v)*t/l);let q=c.map((v,k)=>v-s.d[k]*s.o),hit=0;for(let n=0;n<90;n++){const d=p.f(...q);if(d<.0015){hit=1;break}q=q.map((v,k)=>v+s.d[k]*Math.min(.03,d*.6));if(Math.hypot(...q.map((v,k)=>v-c[k]))>1.6)break}if(!hit)continue;const g=grad(p.f,...q,.01);out.push(...q.map(v=>+v.toFixed(3)),...g.map(v=>+v.toFixed(2)),...b.map((v,k)=>+((v-a[k])/l).toFixed(2)));carry=t+step-l}}}st[pn]=out}let vt=0;
 for(const p of F.parts){const{P,T}=mesh(p.f,p.b,p.c*(+process.env.K||1.2));const n=P.length/3;vt+=n;const pos=new Uint16Array(n*3),nor=new Int8Array(n*2),ex=new Uint8Array(n*2);const ext=[0,1,2].map(i=>p.b[i+3]-p.b[i]);
  for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];const g=grad(p.f,x,y,z,.007);const d0=p.f(x,y,z);if(Math.abs(d0)<p.c){x-=g[0]*d0*.8;y-=g[1]*d0*.8;z-=g[2]*d0*.8}
   pos[i*3]=Math.max(0,Math.min(1,(x-p.b[0])/ext[0]))*Q;pos[i*3+1]=Math.max(0,Math.min(1,(y-p.b[1])/ext[1]))*Q;pos[i*3+2]=Math.max(0,Math.min(1,(z-p.b[2])/ext[2]))*Q;{const s=Math.abs(g[0])+Math.abs(g[1])+Math.abs(g[2]);let u=g[0]/s,v=g[1]/s;if(g[2]<0){const a=(1-Math.abs(v))*(u<0?-1:1),b=(1-Math.abs(u))*(v<0?-1:1);u=a;v=b}nor[i*2]=Math.round(u*60);nor[i*2+1]=Math.round(v*60)}
   const m=p.on&&M[p.on];const w=m?fwd(m,x,y,z):[x,y,z],W=m?fwd([...m.slice(0,12),0,0,0,1],...g):g;
   const a=Math.abs(W[1])<.9?[0,1,0]:[1,0,0];let tx=[a[1]*W[2]-a[2]*W[1],a[2]*W[0]-a[0]*W[2],a[0]*W[1]-a[1]*W[0]];const l=Math.hypot(...tx);tx=tx.map(v=>v/l);const ty=[W[1]*tx[2]-W[2]*tx[1],W[2]*tx[0]-W[0]*tx[2],W[0]*tx[1]-W[1]*tx[0]];
   let occ=0,wt=0;for(const D of dirs){const dx=tx[0]*D[0]+ty[0]*D[1]+W[0]*D[2],dy=tx[1]*D[0]+ty[1]*D[1]+W[1]*D[2],dz=tx[2]*D[0]+ty[2]*D[1]+W[2]*D[2];let v=1;for(const h of[.03,.075,.16,.32]){const d=world(w[0]+dx*h+W[0]*.006,w[1]+dy*h+W[1]*.006,w[2]+dz*h+W[2]*.006,h);v=Math.min(v,Math.max(0,d/h)*.9+.1+h*.6)}const k=D[2];occ+=Math.min(1,v)*k;wt+=k}
   ex[i*2]=Math.round(Math.max(0,Math.min(1,occ/wt))*63);
   const h=.02,lap=(p.f(x+h,y,z)+p.f(x-h,y,z)+p.f(x,y+h,z)+p.f(x,y-h,z)+p.f(x,y,z+h)+p.f(x,y,z-h)-6*p.f(x,y,z))/h;ex[i*2+1]=Math.round(Math.max(0,Math.min(1,.5+lap*.25))*63)}
  const big=n>65535;if(big)throw Error('too big '+p.n+n);const idx=new Uint16Array(T);
  head.push({n:p.n,m:p.m,on:p.on,b:p.b.map(v=>+v.toFixed(4)),v:n,t:T.length});
  // delta-friendly planar layout
  const planar=(A,s)=>{const o=new A.constructor(A.length),c=A.length/s;for(let i=0;i<c;i++)for(let k=0;k<s;k++)o[k*c+i]=A[i*s+k]-(i?A[(i-1)*s+k]:0);return o};
  const nq=idx.length/6,di=new Uint16Array(nq*4);for(let i=0,pa=0;i<nq;i++){const o=i*6,a=idx[o];const q=[a,idx[o+1],idx[o+2],idx[o+5]];di[i]=a-pa;pa=a;for(let k=1;k<4;k++)di[nq*k+i]=q[k]-a}
  const by=A=>{const b=new Uint8Array(A.buffer);if(A.BYTES_PER_ELEMENT==1)return b;const o=new Uint8Array(b.length),h=b.length/2;for(let i=0;i<h;i++){o[i]=b[i*2];o[h+i]=b[i*2+1]}return o};
  for(const A of[planar(pos,3),planar(nor,2),planar(ex,2),di])bufs.push(Buffer.from(by(A)))}
 const raw=Buffer.concat(bufs),gz=zlib.gzipSync(raw,{level:9});
 const js=JSON.stringify({q:Q,st,parts:head,thread:F.thread,S:F.S,pose:F.pose,data:gz.toString('base64')});fs.writeFileSync(`baked/${name}.json`,js);fs.writeFileSync(`baked/${name}.js`,`(self.__F=self.__F||{})[${JSON.stringify(name)}]=${js}`);console.log(name,'verts',vt,'gz KB',gz.length>>10,'s',(Date.now()-t0)/1000)}
