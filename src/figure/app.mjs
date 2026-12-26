import {Stage,ORDER} from './stage.mjs';import {players,cinema} from './players.mjs';import {VideoTexture} from 'three';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=document.body,can=$('#c'),still=$('#still'),live=$('#live'),tag=$('#tag');
const RM=matchMedia('(prefers-reduced-motion: reduce)');let cur='builder',stage=null,openK=null,opener=null;
const load=k=>new Promise((r,j)=>{if(self.__F?.[k])return r(self.__F[k]);const s=document.createElement('script');s.src='/figure/data/'+k+'.js';s.onload=()=>r(self.__F[k]);s.onerror=j;document.head.append(s)});
function layout(){const W=document.documentElement.clientWidth,H=$('#stage').clientHeight,wide=W>=900;let v;
 if(wide){const col=$('.col').getBoundingClientRect().width,m=parseFloat(getComputedStyle($('.col')).marginRight);const sw=W-col-m;B.style.setProperty('--fade',W-sw+'px');const ppu=Math.min(H*.196,sw/4.9);v={cx:sw*.475,by:H*.845,ppu};const dw=Math.min(W*.56,820),lw=W-dw;v.ox=lw*.5;v.opp=Math.min(lw/6.0,H*.15);v.oy=H*.60;v.opp2=Math.min(lw/3.7,H*.185);v.oy2=H*.80}
 else{const top=$('.lead').getBoundingClientRect().bottom+scrollY,room=Math.max(270,H-top-355);B.style.setProperty('--gap',room+'px');const ppu=Math.min(room/4.4,W/3.3);v={cx:W*.5,by:top+room-ppu*.5,ppu};const lh=H*.45;v.ox=W*.5;v.opp=Math.min(W/6.3,lh/6.9);v.oy=lh*.60;v.opp2=lh/4.9;v.oy2=lh*.86;if(W>=600){const b=H*.52;v.opp=Math.min(W/6.3,(b-10)/6.2);v.oy=b-8-v.opp*2.56}}
 Object.assign(v,{W,H,wide});const a=$('#prev').style,b=$('#next').style,off=$('.desk').offsetTop;const y=v.by-off-(wide?10:58),dx=wide?Math.min(v.ppu*1.62,v.cx-40):W/2-41;a.left=v.cx-dx-(wide?26:23)+'px';b.left=v.cx+dx-(wide?26:23)+'px';a.top=b.top=y+'px';
 if(stage?.R)stage.layout(v);const sw=v.ppu*5.6,sh=v.ppu*4.9;Object.assign(still.style,{width:sw+'px',height:sh+'px',left:v.cx-sw/2+'px',top:v.by-sh*.865+'px'});return v}
function show(k){cur=k;B.dataset.who=k;$$('#pick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));$$('.sheet').forEach(s=>s.hidden=s.dataset.k!==k);tag.classList.remove('swing');void tag.offsetWidth;tag.classList.add('swing');live.textContent='The '+k+' selected.';if(!still.classList.contains('gone'))still.src='/figure/assets/still-'+k+'.webp'}
function choose(k){point(null);if(k===cur){stage?.signature();return}show(k);stage?.go(ORDER.indexOf(k));scene()}
// the page edge takes the colour of the place, and the card says where we are
const fly=$('#fly'),place=$('#fly-place');
function scene(){if(!stage)return;const u=stage.hills.userData;B.style.setProperty('--bg',u.edge(cur));const p=u.place();if(p&&place.textContent!==p)place.textContent=p}
function flyOn(){if(!stage||cur!=='photographer')return;stage.nextPlace();scene()}
fly.onclick=flyOn;
const by=d=>choose(ORDER[(ORDER.indexOf(cur)+d+4)%4]);
$$('#pick button').forEach(b=>b.onclick=()=>choose(b.dataset.k));$('#prev').onclick=()=>by(-1);$('#next').onclick=()=>by(1);
addEventListener('keydown',e=>{if(openK||e.altKey||e.ctrlKey||e.metaKey)return;const inP=e.target.closest?.('#pick');const d=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:inP&&e.key=='ArrowDown'?1:inP&&e.key=='ArrowUp'?-1:0;if(!d)return;e.preventDefault();by(d);if(inP)$(`#pick [data-k=${cur}]`).focus()});
// opened pages
// The builder tells two stories. The diorama follows the one being read; each plays through once by itself, and stops for good when a step is pressed.
// at: when each step starts, in seconds after the one before
const TALES={farm:{at:[0,3.2,3.8]},hotels:{at:[0,3.4,4.8,7.2]}};let tale=null,timer=0;
for(const k in TALES){const T=TALES[k];T.b=$$(`.steps[data-story=${k}] button`);T.n=0;T.done=false;T.b.forEach((b,i)=>b.onclick=()=>{T.done=true;if(tale!==k)enter(k);hush();step(k,i)})}
function step(k,n){const T=TALES[k];T.n=n;T.b.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));if(k==='farm')stage?.story(n);else stage?.hotelStep(n)}
function hush(){clearTimeout(timer);timer=0}
// on a small screen the next step can sit below the fold: bring it up, but only for someone who is still looking at the one before it
let touched=0;for(const e of['wheel','touchmove','keydown'])addEventListener(e,()=>touched=performance.now(),{passive:true,capture:true});
function follow(T){const p=T.b[0].closest('.page').getBoundingClientRect(),a=T.b[T.n].getBoundingClientRect(),b=T.b[T.n+1].getBoundingClientRect(),d=b.bottom+14-p.bottom;if(d>0&&a.top>p.top&&a.bottom<=p.bottom+4&&performance.now()-touched>1200)T.b[0].closest('.page').scrollBy({top:d,behavior:'smooth'})}
function enter(k){hush();tale=k;const T=TALES[k];stage?.show(k);step(k,T.n);const next=()=>{if(T.done||RM.matches||T.n>=T.b.length-1)return;timer=setTimeout(()=>{follow(T);step(k,T.n+1);next()},T.at[T.n+1]*1000)};next()}
function leave(){hush();tale=null;for(const k in TALES){TALES[k].n=0;TALES[k].done=false}}
// the little cinema shows a real film, but only while the hotels are in front and its screen is lit
const cine=cinema();let film=null,lit=false;cine.video.addEventListener('playing',()=>{if(film||!stage)return;film=new VideoTexture(cine.video);stage.hotels.userData.setVideo(film)});
function screen(s){const on=openK==='builder'&&tale==='hotels'&&s.hp>.4;if(on!==lit){lit=on;cine.on(on)}}
let roam=0;const pages=players({onScene:(k,d)=>{if(d.id==='d-builder'){if(TALES[k])enter(k)}else if(d.id==='d-photographer'){clearTimeout(roam);roam=setTimeout(()=>{if(openK==='photographer'&&stage){stage.flyTo(k);scene()}},260)}}});
let popped=false;if(history.state?.page)history.replaceState(null,'');
function openPage(k,from){if(k!==cur)choose(k);opener=from;openK=k;if(history.state?.page)history.replaceState({page:k},'');else history.pushState({page:k},'');const d=$('#d-'+k);if(k=='builder'){leave();step('hotels',0);step('farm',0)}B.classList.add('opened');stage?.setOpen(true,k);d.showModal();$('.page',d).scrollTop=0}
$$('[data-open]').forEach(b=>b.onclick=()=>openPage(b.dataset.open,b));
$$('dialog').forEach(d=>{$('.shut',d).onclick=()=>d.close();d.addEventListener('wheel',e=>{if(e.target===d)$('.page',d).scrollBy(0,e.deltaY)},{passive:true});if(d.id==='d-builder'){const on=e=>e.target===d&&stage?.screenAt?.(e.clientX,e.clientY);d.addEventListener('pointermove',e=>d.classList.toggle('hand',!!on(e)));d.addEventListener('click',e=>{if(on(e))pages.film('builder','f-website')})}
d.addEventListener('close',()=>{openK=null;if(!popped&&!d.dataset.next&&history.state?.page)history.back();popped=false;leave();clearTimeout(roam);if(stage)screen(stage);B.classList.remove('opened');stage?.setOpen(false);const n=d.dataset.next;delete d.dataset.next;if(n){choose(n);openPage(n,$(`[data-open=${n}]`))}else(opener&&opener.offsetParent?opener:$(`#pick [data-k=${cur}]`)).focus()})});
// the browser's Back button closes an open page. Closing it any other way takes that history step away again
addEventListener('popstate',()=>{if(openK){popped=true;$('#d-'+openK).close()}});
$$('[data-swap]').forEach(b=>b.onclick=()=>{const d=b.closest('dialog');d.dataset.next=b.dataset.swap;d.close()});
// drag to turn, swipe to change, tap to choose
let p0=null;can.addEventListener('pointerdown',e=>{p0={x:e.clientX,y:e.clientY,t:performance.now()};can.setPointerCapture(e.pointerId);can.classList.add('drag')});
can.addEventListener('pointermove',e=>{if(!p0||!stage)return;if(RM.matches)return;stage.dragT=Math.max(-1.1,Math.min(1.1,(e.clientX-p0.x)/170));stage.kick()});
const up=e=>{can.classList.remove('drag');if(!p0)return;const dx=e.clientX-p0.x,dt=performance.now()-p0.t,m=Math.hypot(dx,e.clientY-p0.y);p0=null;if(stage){stage.dragT=0;stage.kick()}if(e.type=='pointercancel')return;if(m<7){const k=stage?.R&&stage.pick(e.clientX,e.clientY+scrollY);if(k==='photographer'&&k===cur)flyOn();else if(k)choose(k)}else if(e.type=='pointerup'&&Math.abs(dx)>46&&(e.pointerType=='touch'||Math.abs(dx)/dt>.28))by(dx<0?1:-1)};
can.addEventListener('pointerup',up);can.addEventListener('pointercancel',up);
can.addEventListener('pointermove',e=>{if(p0||e.pointerType!='mouse'||!stage?.R||openK)return;point(stage.pick(e.clientX,e.clientY+scrollY))});can.addEventListener('pointerleave',()=>point(null));
function point(k){const h=k&&k!==cur?k:null;can.classList.toggle('hit',!!k);$$('#pick button').forEach(b=>b.classList.toggle('near',b.dataset.k===h));stage?.hover(h)}
$$('#pick button').forEach(b=>{b.onpointerenter=e=>{if(e.pointerType=='mouse'&&b.dataset.k!==cur)stage?.hover?.(b.dataset.k)};b.onpointerleave=()=>stage?.hover?.(null)});
document.addEventListener('visibilitychange',()=>stage?.kick());
function fallback(){can.style.display='none';still.classList.remove('gone');B.classList.add('flat');still.alt='Nikhil as a small handmade figure in the chosen outfit';show(cur);stage=null}
const flash=$('#flash');
(async()=>{layout();let gl=null;try{const t=document.createElement('canvas');gl=t.getContext('webgl2');gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 if(!gl||typeof DecompressionStream=='undefined')return fallback();
 const data={};ORDER.forEach(k=>data[k]=()=>load(k));
 try{const s=new Stage(can,data,self.__T,{reduced:RM.matches,small:innerWidth<900,onLand:k=>{s.signature()},onFrame:s=>{const f=RM.matches?0:(s.flashK||0)*.55;s.flashK=0;screen(s);if(+flash.style.opacity!==f)flash.style.opacity=f}});s.wide=innerWidth>=900;await s.init();for(const k of ORDER.slice(1)){await new Promise(r=>setTimeout(r,16));await s.add(k)}await s.warm();stage=s;can.stage=s;layout();B.classList.add('live');s.landed=1;await new Promise(r=>{let n=0;const f=()=>++n>3?r():requestAnimationFrame(f);f()});can.classList.add('on');still.classList.add('gone');
  {const more=()=>{if(!s.hills.userData.travelling()&&!s.hills.userData.later()){s.ready();return}setTimeout(more,500)};setTimeout(more,1500)}
  if(cur!=='builder')s.go(ORDER.indexOf(cur));scene();if(openK){s.setOpen(true,openK);if(tale)enter(tale)}
  new IntersectionObserver(e=>{s.paused=!e[0].isIntersecting;s.kick()}).observe($('#stage'));
  can.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  RM.addEventListener('change',()=>{s.reduced=RM.matches;s.kick();if(RM.matches)hush()})}catch(e){console.warn(e);fallback()}})();
// a link such as /#d-builder opens that page
{const k=location.hash.replace('#d-','');if(ORDER.includes(k)&&!openK)openPage(k,null)}
let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});document.fonts?.ready.then(layout);
