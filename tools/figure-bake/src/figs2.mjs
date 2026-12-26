import {min,max,abs,sin,cos,PI,pow,atan2,hypot,mix,ss,smin,smax,noise,box,rect,ell,loft,crease} from './sdf.mjs';
import {T,torso,legs,trousers,boots,soles,sleeve,longSleeve,lowSleeve,forearm,hand,HANDS,collar,bodyFold} from './figs.mjs';
// ---------- 2 the photographer ----------
export const photographer=()=>{const L=legs(.03,[-.06,.30,.10],[.04,-.14,-.02]);const pants=trousers(L,{g:.0,top:1.3,amp:.028,seed:5,cuff:.07,hem:.2});
 const tee=(x,y,z)=>{let d=torso(x,y,z);d=smax(d,1.2-y,.02);d-=bodyFold(x,y,z,4,.01);return smax(d,-(hypot(x*.72,(z+.015)*1.08)-.152+max(2.24-y,0)*2),.012)};
 const J=loft([[1.02,.45,.335,0],[1.18,.44,.33,0],[1.4,.415,.305,0],[1.62,.425,.305,.005],[1.85,.462,.31,.01],[2.04,.485,.292,0],[2.15,.465,.262,-.01],[2.25,.385,.24,-.015],[2.33,.31,.222,-.015],[2.45,.29,.215,-.015]],2.35);
 const gap=(x,y,z)=>z<0?-1:mix(.10,.155,ss(1.1,1.9,y))+.05*ss(1.3,1.05,y)-abs(x);
 const jacket=(x,y,z)=>{let j=J(x,y,z);if(j>.22)return j;const f=bodyFold(x,y,z,8,.026)+.016*crease(x,y,z,26,3,1.6)*ss(1.5,1.2,y);j-=f;
  const sh=min(ell(x-.455,y-2.09,z,.17,.16,.165),ell(x+.455,y-2.09,z,.17,.16,.165));const o=smin(j,sh,.07);
  let d=smax(o,-(j+.04),.012);d=smax(d,smax(gap(x,y,z),smax(y-2.36,1.03-y,.02),.02),.02);
  const e=smax(smax(o-.014,abs(abs(x)-mix(.128,.183,ss(1.1,1.9,y))-.05*ss(1.3,1.05,y))-.026,.012),smax(smax(y-2.34,1.04-y,.01),-z,.01),.012);d=min(d,e);
  for(const s of[-1,1]){const p=smax(o-.026-.006*noise(x*8,y*8,s),smax(rect(x-s*.285,y-1.78,.09,.095,.02),-z,.01),.016),fl=smax(o-.038,smax(rect(x-s*.285,y-1.86,.096,.032,.014),-z,.01),.012),q=smax(o-.034-.008*noise(x*7,y*7,s+4),smax(rect(x-s*.29,y-1.28,.115,.125,.025),-z,.01),.018),f2=smax(o-.047,smax(rect(x-s*.29,y-1.395,.122,.036,.014),-z,.01),.012);d=min(d,p,fl,q,f2)}
  const hem=smax(smax(o-.012,abs(y-1.06)-.032,.012),gap(x,y,z),.012);return min(d,smax(hem,-(j+.04),.01))};
 const scarf=(x,y,z)=>{const loop=(cy,R,r,tx,tz,k,s)=>{const Z=(z+.012)*1.2,a=atan2(x,Z),q=hypot(x,Z)-R,Y=y-cy-tx*x-tz*Z,rr=r*(1+.13*sin(a*2+s)+.1*noise(a*1.6+s,s,0)),c=cos(.5),n=sin(.5),u=q*c-Y*n,v=q*n+Y*c;let d=hypot(u,v/1.28)-rr;return d-.013*sin(atan2(v,u)*5+a*2.2*k)*ss(0,.05,hypot(u,v))};
  let d=smin(loop(2.40,.262,.072,.06,-.14,1,0),loop(2.325,.288,.074,-.12,-.17,-1,2),.02);
  const tx=x+.14+.05*sin((y-1.9)*5),tz=z-.375+.03*sin((y-1.8)*7+1);let t=rect(tx,tz-.012*sin(tx*46),.088,.02,.02);t=smax(t,smax(y-2.33,1.72-y,.02),.02);
  const fr=smax(hypot((((tx+.088)%.03)+.03)%.03-.015,tz)-.009,max(abs(tx)-.085,y-1.73,1.63-y),.004);return min(smin(d,t,.05),fr)};
 const A=[-.2,-.66,-.2,.2,.19,.2],B=[-.17,-.46,-.17,.17,.17,.17],C=[-.11,-.46,-.11,.11,.11,.11],D=[-.2,-.4,-.1,.2,.06,.24];
 return{L,parts:[{n:'pants',m:'chino',f:pants,b:[-.6,.17,-.4,.58,1.32,.56],c:.0175},{n:'tee',m:'tee',f:tee,b:[-.52,1.17,-.32,.52,2.46,.34],c:.024},
 {n:'jacket',m:'canvas',f:jacket,b:[-.68,.99,-.42,.68,2.42,.44],c:.0165},{n:'scarf',m:'scarf',f:scarf,b:[-.44,1.6,-.42,.44,2.56,.48],c:.0145},
 {n:'boots',m:'sneaker',f:boots(L,{shaft:.12}),b:[-.62,0,-.36,.62,.3,.72],c:.018},{n:'soles',m:'white',f:soles(L,{h:.06,wide:1.05}),b:[-.62,-.02,-.36,.62,.08,.72],c:.016},
 {n:'sleeveL',m:'canvas',on:'Lup',f:longSleeve({seed:3,amp:.032}),b:A,c:.0165},{n:'sleeveR',m:'canvas',on:'Rup',f:longSleeve({seed:9,amp:.032}),b:A,c:.0165},
 {n:'lowL',m:'canvas',on:'Lfo',f:lowSleeve({seed:2,rib:1,amp:.026}),b:B,c:.016},{n:'lowR',m:'canvas',on:'Rfo',f:lowSleeve({seed:7,rib:1,amp:.026}),b:B,c:.016},
 {n:'foreL',m:'limb',on:'Lfo',f:forearm,b:C,c:.018},{n:'foreR',m:'limb',on:'Rfo',f:forearm,b:C,c:.018},
 {n:'handL',m:'limb',on:'Lha',f:hand({...HANDS.pinch,side:-1}),b:D,c:.0108},{n:'handR',m:'limb',on:'Rha',f:hand({...HANDS.hold,side:1}),b:D,c:.0108}],
 S:{L:[-.475,2.09,0],R:[.475,2.09,0]},thread:'#e9d8a8',
 pose:{L:{u:[-.52,-.82,.12],f:[-.42,.62,.55],p:[.35,-.1,.9],h:[-.18,.9,.4]},R:{u:[.42,-.85,.3],f:[-.78,.05,.6],p:[-.85,0,-.5],h:[-.5,.1,.85]}}}};
// ---------- 3 the cook ----------
export const cook=()=>{const L=legs(-.02,[-.05,.10,.04],[.05,-.10,.0]);const pants=trousers(L,{g:.012,top:1.38,amp:.026,seed:11,hem:.15});
 const shirt=(x,y,z)=>{let d=torso(x,y,z);d-=bodyFold(x,y,z,6,.02);const sh=min(ell(x-.44,y-2.09,z,.16,.15,.155),ell(x+.44,y-2.09,z,.16,.15,.155));d=smin(d,sh,.07);d=smax(d,1.3-y,.02);
  d=smax(d,-(hypot(x*.72,(z+.015)*1.08)-.152+max(2.24-y,0)*2),.012);const pl=smax(T(x,y,z)-.012,max(abs(x)-.034,-z,y-2.36),.008);
  const Z=(z+.012)*1.2,q=hypot(x,Z),st=smax(abs(q-.262)-.018,smax(y-2.455+.12*ss(1.4,.2,abs(atan2(x,z))),2.27-y,.02),.02);return min(d,pl,st)};
 const kerchief=(x,y,z)=>{const Z=(z+.012)*1.2,a=atan2(x,Z),q=hypot(x,Z)-.285,Y=y-2.325+.16*Z,w=.045+.012*sin(a*3);let d=hypot(q,Y/1.35)-w;d-=.008*sin(a*9+Y*50);const k=ell(x-.03,y-2.235,z-.325,.06,.052,.045);
  const tl=(s,l)=>{const px=x-.03,py=y-2.22,A=s*.55,rx=px*cos(A)+py*sin(A),ry=-px*sin(A)+py*cos(A),wd=.02+.36*max(0,-ry);return smax(abs(z-.335-.05*ry-.012*sin(rx*40))-.013,smax(abs(rx)-wd,max(ry,-ry-l),.01),.012)};
  return smin(min(d,tl(1,.2),tl(-1,.17)),k,.015)};
 const SK=loft([[.58,.47,.40,.02],[.8,.455,.385,.02],[1.05,.44,.36,.01],[1.25,.42,.32,0],[1.42,.40,.30,0]],2.4);
 const apron=(x,y,z)=>{const t=T(x,y,z),wave=(.012+.03*ss(1.2,.6,y))*sin(x*17+1.2*sin(x*5+y*2))+.006*noise(x*5,y*4,2);
  const top=smax(abs(t-.036-bodyFold(x,y,z,5,.008))-.018,smax(max(abs(x)-mix(.41,.225,ss(1.42,1.98,y)),-z+.03),smax(y-2.02,1.36-y,.02),.02),.015);
  const s=SK(x,y,z)-wave,sk=smax(abs(s)-.018,smax(max(abs(x)-.415,-z+.02),smax(y-1.4,.6-y,.015),.02),.015);
  let d=smin(top,sk,.03);d=min(d,smax(s-.036,smax(rect(x,y-1.08,.2,.12,.03),-z,.01),.016),smax(t-.066,smax(rect(x,y-1.995,.222,.024,.01),-z,.01),.012));
  const sx=mix(.19,.225,ss(2,2.2,y));return min(d,smax(t-.04,smax(abs(abs(x)-sx)-.026,smax(2-y,-z-.05,.01),.01),.012))};
 const tie=(x,y,z)=>{const t=T(x,y,z);let d=smax(abs(t-.066)-.016,abs(y-1.385-.01*sin(x*9))-.026,.012);const k=ell(x-.1,y-1.37,z-.37,.045,.036,.034);
  const l=(cx,cy,a,b,A)=>{const X=x-cx,Y=y-cy,u=X*cos(A)+Y*sin(A),v=-X*sin(A)+Y*cos(A);return smax(abs(hypot(u/a,v/b)-1)*b-.013,abs(z-.375)-.022,.01)};
  const tail=(A,L)=>{const X=x-.1,Y=y-1.36,u=X*cos(A)+Y*sin(A),v=-X*sin(A)+Y*cos(A);return smax(rect(u,v+L/2,.02,L/2,.008),abs(z-.38+.03*Y)-.011,.008)};
  return min(d,k,l(.175,1.375,.07,.04,-.25),l(.03,1.36,.06,.036,.3),tail(.3,.26),tail(-.12,.3))};
 const towel=(x,y,z)=>{const cx=.30+.02*sin(y*6),t=smin(T(x,y,z),ell(x-.44,y-2.09,z,.16,.15,.155),.07);let d=abs(t-.066-.012*sin((x-cx)*48)*ss(2.2,1.9,y)-.01*sin(y*13))-.018;return smax(d,smax(abs(x-cx)-.115,z>0?1.62-y:1.8-y,.02),.016)};
 const A=[-.2,-.52,-.2,.2,.17,.2],C=[-.11,-.46,-.11,.11,.11,.11],D=[-.2,-.4,-.1,.2,.06,.24];
 return{L,parts:[{n:'pants',m:'slate',f:pants,b:[-.55,.12,-.38,.55,1.4,.38],c:.0195},{n:'shirt',m:'linen',f:shirt,b:[-.64,1.28,-.34,.64,2.5,.36],c:.0185},{n:'kerchief',m:'kerchief',f:kerchief,b:[-.4,1.98,-.36,.4,2.52,.42],c:.0128},
 {n:'apron',m:'apron',f:apron,b:[-.5,.56,-.1,.5,2.36,.5],c:.0165},{n:'tie',m:'plain',f:tie,b:[-.5,1.02,-.4,.5,1.45,.44],c:.0135},{n:'towel',m:'towel',f:towel,b:[.14,1.58,-.36,.5,2.36,.42],c:.0145},
 {n:'boots',m:'clog',f:boots(L,{shaft:.1}),b:[-.62,0,-.32,.62,.3,.54],c:.018},{n:'soles',m:'cork',f:soles(L,{h:.055}),b:[-.62,-.02,-.32,.62,.08,.54],c:.016},
 {n:'sleeveL',m:'linen',on:'Lup',f:sleeve({seed:4}),b:A,c:.0165},{n:'sleeveR',m:'linen',on:'Rup',f:sleeve({seed:8}),b:A,c:.0165},
 {n:'foreL',m:'limb',on:'Lfo',f:forearm,b:C,c:.016},{n:'foreR',m:'limb',on:'Rfo',f:forearm,b:C,c:.016},
 {n:'handL',m:'limb',on:'Lha',f:hand({...HANDS.grip,side:-1}),b:D,c:.0108},{n:'handR',m:'limb',on:'Rha',f:hand({...HANDS.grip,side:1}),b:D,c:.0108}],
 S:{L:[-.46,2.09,0],R:[.46,2.09,0]},thread:'#fff3dc',
 pose:{L:{u:[-.36,-.92,.1],f:[-.25,.08,.9],p:[0,1,.12],h:[.6,.02,.8]},R:{u:[.55,-.8,.1],f:[.3,.72,.4],p:[-.8,.1,.5],h:[.3,.35,.85]}}}};
// ---------- 4 the analyst ----------
export const analyst=()=>{const L=legs(-.02,[-.10,-.12,.0],[.06,.16,.06]);const pants=trousers(L,{g:.0,top:1.22,amp:.026,seed:17,cuff:.07,hem:.17});
 const JT=loft([[1.06,.435,.33,0],[1.2,.45,.345,0],[1.4,.43,.325,0],[1.62,.43,.315,.005],[1.85,.462,.315,.01],[2.04,.485,.295,0],[2.15,.462,.262,-.01],[2.25,.38,.235,-.015],[2.33,.31,.216,-.015],[2.42,.288,.205,-.015]],2.3);
 const sq=v=>v*v,cable=(x,y)=>{const c=(cx,p)=>{const X=x-cx,s=.034*sin(y*26+p);return max(0,1-sq((X-s)/.026))*(.6+.4*cos(y*26+p))+max(0,1-sq((X+s)/.026))*(.6-.4*cos(y*26+p))};return c(0,0)+c(.19,1.5)*.9+c(-.19,1.5)*.9+.5*max(0,1-sq((abs(abs(x)-.095))/.012))};
 const jumper=(x,y,z)=>{let d=JT(x,y,z);if(d>.2)return d;d-=bodyFold(x,y,z,12,.022);const sh=min(ell(x-.455,y-2.08,z,.172,.165,.17),ell(x+.455,y-2.08,z,.172,.165,.17));d=smin(d,sh,.08);
  if(z>0)d-=.017*cable(x,y)*ss(1.24,1.32,y)*ss(2.3,2.2,y);
  const a=atan2(x,z),rib=.007*sin(a*46);d=smin(d,smax(JT(x,1.2,z)+.02-rib,abs(y-1.15)-.075,.02),.025);d=smax(d,1.10-y,.02);d=smax(d,y-2.38+.10*ss(0,.18,z),.02);
  const Z=(z+.012)*1.2,ny=2.33-.12*ss(1.5,.1,abs(a)),nk=hypot(hypot(x,Z)-.285,(y-ny)/1.3)-.036-.005*sin(a*40);d=min(d,nk);
  return smax(d,-(hypot(x*.72,(z+.015)*1.08)-.165+max(2.2-y,0)*2),.012)};
 const A=[-.21,-.68,-.21,.21,.2,.21],B=[-.19,-.46,-.19,.19,.19,.19],C=[-.11,-.46,-.11,.11,.11,.11],D=[-.2,-.4,-.1,.2,.06,.24];
 return{L,parts:[{n:'pants',m:'cord',f:pants,b:[-.6,.14,-.4,.6,1.32,.44],c:.0195},{n:'jumper',m:'knit',f:jumper,b:[-.68,1.03,-.42,.68,2.42,.42],c:.0158},{n:'collar',m:'shirtblue',f:collar({R:.248,top:2.5,drop:.13,open:.34,pt:.07,flare:.42}),b:[-.46,2.18,-.42,.46,2.58,.42],c:.0135},
 {n:'boots',m:'brogue',f:boots(L,{shaft:.1}),b:[-.62,0,-.34,.62,.3,.6],c:.018},{n:'soles',m:'cork',f:soles(L),b:[-.62,-.02,-.34,.62,.07,.6],c:.016},
 {n:'sleeveL',m:'knit',on:'Lup',f:longSleeve({seed:13,amp:.032,r1:.15,r2:.13}),b:A,c:.0165},{n:'sleeveR',m:'knit',on:'Rup',f:longSleeve({seed:19,amp:.032,r1:.15,r2:.13}),b:A,c:.0165},
 {n:'lowL',m:'knit',on:'Lfo',f:lowSleeve({seed:12,rib:1,amp:.026,r1:.13,r2:.095}),b:B,c:.016},{n:'lowR',m:'knit',on:'Rfo',f:lowSleeve({seed:15,rib:1,amp:.026,r1:.13,r2:.095}),b:B,c:.016},
 {n:'foreL',m:'limb',on:'Lfo',f:forearm,b:C,c:.018},{n:'foreR',m:'limb',on:'Rfo',f:forearm,b:C,c:.018},
 {n:'handL',m:'limb',on:'Lha',f:hand({...HANDS.hold,side:-1}),b:D,c:.0108},{n:'handR',m:'limb',on:'Rha',f:hand({...HANDS.grip,side:1}),b:D,c:.0108}],
 S:{L:[-.47,2.08,0],R:[.47,2.08,0]},thread:'#d8c39a',
 pose:{L:{u:[-.36,-.92,.12],f:[.42,-.02,.75],p:[-.2,.95,-.2],h:[.75,0,.6]},R:{u:[.5,-.84,.08],f:[.12,.72,.5],p:[-.8,.1,.55],h:[.28,.4,.85]}}}};
