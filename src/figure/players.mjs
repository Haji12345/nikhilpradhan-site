// Films, slideshow and jump links inside the opened pages.
// const pages = players({onScene:(scene,dialog)=>{}}); it watches the <dialog> elements itself, so opening and closing need no extra calls.
// Silent films play while they are on screen and rest when they are not. Films with sound wait for a click, one at a time.
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY=svg('M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z'),PAUSE=svg('M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z');
const button=(cls,html,label)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=html;if(label)b.setAttribute('aria-label',label);return b};
export function players({onScene}={}){
 const RM=matchMedia('(prefers-reduced-motion: reduce)'),calm=()=>RM.matches||navigator.connection?.saveData===true,all=[],pages=new Map();
 const quiet=()=>all.forEach(p=>p.sync());
 $$('dialog').forEach(d=>{const page=d.querySelector('.page');if(!page)return;const items=[],secs=$$('[data-scene]',page),links=$$('[data-jump]',page),two=page.querySelector('.two');let scene=null,want=null;
  const io=new IntersectionObserver(es=>es.forEach(e=>{const p=items.find(p=>p.el===e.target);if(p){p.seen=e.isIntersecting&&e.intersectionRatio>=.35;p.sync()}}),{root:page,threshold:[0,.35,.6]});
  const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const v=e.target.querySelector('video');if(v?.dataset.poster){v.poster=v.dataset.poster;delete v.dataset.poster}if(v&&v.preload==='none')v.preload=e.target.dataset.film==='silent'?'auto':'metadata'}}),{root:page,rootMargin:'350px 0px'});
  // films
  $$('[data-film]',page).forEach(f=>{const v=f.querySelector('video'),reel=f.querySelector('.reel'),name=f.querySelector('figcaption b')?.textContent||'film',p={el:f,seen:false,stop(){}};
   if(f.dataset.film==='silent'){
    v.controls=false;v.muted=true;v.loop=true;let user=null; // null: by itself, true: asked to play, false: asked to stop
    const b=button('hold',PLAY);reel.append(b);const draw=()=>{const on=!v.paused;b.innerHTML=on?PAUSE:PLAY;b.setAttribute('aria-label',(on?'Pause: ':'Play: ')+name)};
    p.sync=()=>{const go=d.open&&p.seen&&!document.hidden&&(user??!calm());if(go&&v.paused)v.play().catch(draw);else if(!go&&!v.paused)v.pause()};
    b.onclick=()=>{user=v.paused;p.sync()};v.onclick=()=>b.click();v.addEventListener('play',draw);v.addEventListener('pause',draw);draw();
    p.stop=()=>{user=null;p.seen=false;v.pause();if(v.readyState)v.currentTime=0};
   }else{
    v.controls=false;const b=button('start',PLAY+'<span>Play<i> with sound</i></span>','Play with sound: '+name);reel.append(b);
    const reset=()=>{b.hidden=false;v.controls=false;const f=document.activeElement===v;v.load();if(f)b.focus()};
    b.onclick=()=>{b.hidden=true;v.controls=true;v.play().then(()=>v.focus({preventScroll:true})).catch(reset)};
    v.addEventListener('play',()=>all.forEach(o=>{if(o.video&&o.video!==v)o.video.pause()}));v.addEventListener('ended',reset);
    p.video=v;p.sync=()=>{if(!v.paused&&(!d.open||!p.seen&&p.was))v.pause();p.was=p.seen};
    p.stop=()=>{p.seen=p.was=false;v.pause();if(b.hidden)reset()};
   }
   items.push(p);all.push(p);io.observe(f);near.observe(f)});
  // slideshow
  $$('[data-slides]',page).forEach(f=>{const s=$$('.slide',f);if(s.length<2)return;f.classList.add('live');let n=0,t=0,user=null;const p={el:f,seen:false};
   const show=i=>{n=(i+s.length)%s.length;s.forEach((x,j)=>{x.classList.toggle('now',j===n);x.setAttribute('aria-hidden',j!==n)});if(f.querySelector('.cap'))f.querySelector('.cap').textContent=(n+1)+' of '+s.length+'. '+s[n].dataset.name},on=()=>d.open&&p.seen&&!document.hidden&&(user??!calm());
   const cap=document.createElement('span');cap.className='cap';cap.setAttribute('aria-live','off');f.querySelector('figcaption b').after(cap);const row=document.createElement('div');row.className='turns';const a=button('turn way',svg('M14.5 5 8 12l6.5 7'),'Previous photo'),b=button('turn',PAUSE),c=button('turn way',svg('m9.5 5 6.5 7-6.5 7'),'Next photo');row.append(a,b,c);f.querySelector('figcaption').append(row);
   const all4=()=>$$('img',f).forEach(i=>i.loading='eager'); // the turned-away photos are needed as soon as the first one is near
   p.sync=()=>{const go=on();if(go&&!t)t=setInterval(()=>show(n+1),4200);else if(!go&&t){clearInterval(t);t=0}const w=user??!calm();b.innerHTML=w?PAUSE:PLAY;b.setAttribute('aria-label',w?'Pause the photos':'Play the photos')};
   a.onclick=()=>{user=false;cap.setAttribute('aria-live','polite');show(n-1);p.sync()};c.onclick=()=>{user=false;cap.setAttribute('aria-live','polite');show(n+1);p.sync()};b.onclick=()=>{user=!(user??!calm());p.sync()};
   p.stop=()=>{user=null;p.seen=false;p.sync();show(0)};show(0);p.sync();items.push(p);all.push(p);io.observe(f);const w=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){all4();w.disconnect()}},{root:page,rootMargin:'350px 0px'});w.observe(f)});
  // which section is being read
  const tell=k=>{if(k===scene)return;scene=k;d.dataset.now=k||'';links.forEach(a=>a.dataset.jump===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(k)onScene?.(k,d)};
  const top=el=>el.getBoundingClientRect().top-page.getBoundingClientRect().top;
  let hold=0;const read=()=>{if(!d.open||!secs.length)return;two?.classList.toggle('stuck',page.scrollTop>20&&top(two)<=2);if(performance.now()<hold)return;const line=page.clientHeight*.42;let k=secs[0].dataset.scene;for(const s of secs)if(top(s)<=line)k=s.dataset.scene;if(page.scrollTop+page.clientHeight>=page.scrollHeight-4)k=secs.at(-1).dataset.scene;tell(k)};
  let raf=0;page.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(read)},{passive:true});
  const jump=(k,smooth=!RM.matches)=>{const s=secs.find(s=>s.dataset.scene===k);if(!s)return;tell(k);hold=performance.now()+(smooth?900:60);s.scrollIntoView({behavior:smooth?'smooth':'instant',block:'start'});s.querySelector('h3')?.focus({preventScroll:true});setTimeout(read,smooth?920:80)};
  links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();jump(a.dataset.jump)}));
  // a picture in the film strip goes straight to its film
  const film=(id,smooth=!RM.matches)=>{const f=page.querySelector('#'+id);if(!f)return;const s=f.closest('[data-scene]');if(s)tell(s.dataset.scene);hold=performance.now()+(smooth?1100:60);const y=page.scrollTop+top(f)-(two?.offsetHeight||0)-26;page.scrollTo({top:y,behavior:smooth?'smooth':'instant'});f.focus({preventScroll:true});setTimeout(read,smooth?1120:80)};
  $$('[data-film-link]',page).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();film(a.getAttribute('href').slice(1))}));
  // Every way of closing a dialog changes its open attribute, and so does every way of opening it.
  new MutationObserver(()=>{if(d.open){scene=null;if(want){const k=want;want=null;requestAnimationFrame(()=>jump(k,false))}else read();items.forEach(p=>{io.unobserve(p.el);io.observe(p.el)});quiet()}else{items.forEach(p=>p.stop());scene=null}}).observe(d,{attributes:true,attributeFilter:['open']});
  pages.set(d.id,{jump,film,ask:k=>want=k})});
 // a data-swap button can also say where to land in the next page
 $$('[data-swap][data-to]').forEach(b=>b.addEventListener('click',()=>pages.get('d-'+b.dataset.swap)?.ask(b.dataset.to),true));
 document.addEventListener('visibilitychange',quiet);RM.addEventListener('change',quiet);
 return{film:(who,id)=>pages.get('d-'+who)?.film(id),jump:(who,scene)=>pages.get('d-'+who)?.jump(scene),stop:()=>all.forEach(p=>p.stop())}}

// The film for the diorama's cinema screen. const cine=cinema(); then
// t=new THREE.VideoTexture(cine.video); t.colorSpace=THREE.SRGBColorSpace; cine.video.onplaying=()=>hotels.userData.setVideo(t);
// cine.on(true) when the hotels scene shows and the screen is lit, cine.on(false) when it leaves or the page closes. With reduced motion it never plays, so the screen keeps its still.
export function cinema(src='/figure/media/cinema-loop.mp4'){const RM=matchMedia('(prefers-reduced-motion: reduce)'),v=document.createElement('video');let want=false;
 Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none'});v.setAttribute('playsinline','');
 const sync=()=>{if(want&&!RM.matches&&!document.hidden){if(!v.src)v.src=src;v.play().catch(()=>{})}else v.pause()};
 document.addEventListener('visibilitychange',sync);RM.addEventListener('change',sync);return{video:v,on:x=>{want=!!x;sync()}}}
