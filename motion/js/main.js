{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t*t*(3-2*t);
const span=(p,a,b)=>ease(clamp((p-a)/(b-a)));
const lerp=(a,b,t)=>a+(b-a)*t;

const stage=$('stage'),scene=$('scene'),copy=$('copy');
$('yr').textContent=new Date().getFullYear();

const rwrap=$('restaurants'),rsticky=$('rsticky'),rnow=$('rnow');
const panels=[...document.querySelectorAll('.panel')],dots=[...document.querySelectorAll('.dot')];
const cwrap=$('contact'),csticky=$('csticky');
let top=0,runway=1,rtop=0,rrun=1,ctop=0,crun=1,queued=false,active=-1;
/* sy chases the real scroll position a little behind it, so wheel notches and touch flicks glide instead of stepping */
let sy=scrollY,last=0;
function measure(){
  top=stage.getBoundingClientRect().top+scrollY;
  runway=Math.max(1,stage.offsetHeight-scene.parentElement.offsetHeight);
  rtop=rwrap.getBoundingClientRect().top+scrollY;
  rrun=Math.max(1,rwrap.offsetHeight-rsticky.offsetHeight);
  ctop=cwrap.getBoundingClientRect().top+scrollY;
  crun=Math.max(1,cwrap.offsetHeight-csticky.offsetHeight);
}

function render(now){
  queued=false;
  if(reduce){sy=scrollY}
  else{
    const dt=Math.min(64,last?now-last:16);last=now;
    sy+=(scrollY-sy)*(1-Math.exp(-dt/110));
    if(Math.abs(scrollY-sy)<.3){sy=scrollY;last=0}else queue();
  }
  const p=reduce?0:clamp((sy-top)/runway);
  const W=scene.clientWidth,H=scene.clientHeight;
  const st=scene.style;
  st.setProperty('--p',p.toFixed(4));
  const dusk=span(p,.08,.46),night=span(p,.44,.84);
  st.setProperty('--dusk',dusk.toFixed(4));          /* day -> sunset */
  st.setProperty('--night',night.toFixed(4));        /* sunset -> full night, Strip blazing */
  st.setProperty('--ink-t',span(p,.3,.4).toFixed(4));
  st.setProperty('--hl-out',span(p,.7,.88).toFixed(4));
  const c=span(p,.64,.9);
  st.setProperty('--copy',c.toFixed(4));
  copy.classList.toggle('on',c>.6);
  renderRestaurants();
  painter.hero(p,dusk,night);
  /* closing scene: golden hour to bright day */
  const cc=ease(clamp((sy-ctop+innerHeight*.35)/(crun+innerHeight*.35)));
  csticky.style.setProperty('--c',cc.toFixed(4));
  painter.close(reduce?1:cc);
}
/* Scene 2: q (0 to 1) is how far through the concourse we are; each panel owns an equal slice of it.
   A panel is fully visible in the middle of its slice, slides in from the right and out to the left. */
function renderRestaurants(){
  if(reduce)return;
  const n=panels.length,q=clamp((sy-rtop)/rrun);
  rsticky.style.setProperty('--q',q.toFixed(4));
  painter.hall(q);
  let now=clamp(Math.floor(q*n),0,n-1);
  panels.forEach((el,i)=>{
    const x=q*n-(i+.5);
    el.style.setProperty('--o',clamp((.5-Math.abs(x))/.12).toFixed(3));
    el.style.setProperty('--x',(-x*70).toFixed(1)+'px');
  });
  if(now!==active){
    active=now;rnow.textContent='0'+(now+1);
    dots.forEach((d,i)=>{d.classList.toggle('on',i===now);d.setAttribute('aria-current',i===now?'true':'false')});
  }
}
dots.forEach((d,i)=>d.addEventListener('click',()=>{
  scrollTo({top:rtop+((i+.5)/panels.length)*rrun,behavior:reduce?'auto':'smooth'});
}));

/* Scenery is painted onto one canvas per depth group instead of a stack of full-screen <img> layers.
   Chrome could not keep a dozen huge image layers rasterized while scrolling, so it briefly showed the layer behind
   and then popped the front one back in. Drawing them ourselves each frame keeps every layer in step.
   Each layer's motion is the same as the CSS it replaces: cover-fit pinned to the bottom, translateY then scale
   around the bottom-centre. */
const painter=(()=>{
  const off={hero(){},hall(){},close(){}};
  const test=document.createElement('canvas');
  if(!test.getContext||!test.getContext('2d'))return off;
  const imgOf=(root,sel)=>root.querySelector(sel);
  const all=[...document.querySelectorAll('.layer img,.rlayer img,.clayer img')];
  all.forEach(i=>{i.loading='eager';i.decoding='sync'});
  function group(host,firstLayer,z,layers){
    const c=document.createElement('canvas');c.className='paint';c.style.zIndex=z;c.setAttribute('aria-hidden','true');
    host.insertBefore(c,firstLayer);
    return {c,ctx:c.getContext('2d',{alpha:true}),layers,key:'',host};
  }
  const sc=document.getElementById('scene'),hs=document.getElementById('rsticky'),cs=document.getElementById('csticky');
  const L=(root,sel)=>root.querySelector(sel);
  const heroBack=group(sc,L(sc,'.sky'),0,[]),heroFront=group(sc,L(sc,'.mountains'),4,[]);
  const hallBack=group(hs,L(hs,'.r-out'),0,[]),hallFront=group(hs,L(hs,'.r-floor'),3,[]);
  const closeBack=group(cs,L(cs,'.c-sky'),0,[]),closeFront=group(cs,L(cs,'.c-mountains'),2,[]);
  const groups=[heroBack,heroFront,hallBack,hallFront,closeBack,closeFront];
  [sc,hs,cs].forEach(h=>h.classList.add('painted'));
  all.forEach(i=>{if(!i.complete)i.addEventListener('load',()=>{groups.forEach(g=>g.key='');queue()},{once:true})});
  const ready=i=>i&&i.complete&&i.naturalWidth>0;
  function size(g){
    const r=g.host.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);
    const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(g.c.width!==w||g.c.height!==h){g.c.width=w;g.c.height=h;g.key=''}
    return r;
  }
  /* draw one picture: alpha, ty = shift down as a share of height, k = scale around bottom-centre, px = cover x-position */
  function draw(ctx,W,H,img,a,ty,k,px){
    if(a<=.002||!ready(img))return;
    const iw=img.naturalWidth,ih=img.naturalHeight,s0=Math.max(W/iw,H/ih);
    const dw=iw*s0*k,dh=ih*s0*k;
    const dx=W/2+((W-iw*s0)*px-W/2)*k,dy=H+((H-ih*s0)-H)*k+ty*H;
    ctx.globalAlpha=Math.min(1,a);ctx.drawImage(img,dx,dy,dw,dh);
  }
  function paint(g,key,fn){
    const r=size(g);
    if(r.bottom<0||r.top>innerHeight)return;           /* off screen: skip */
    if(g.key===key)return;g.key=key;
    const ctx=g.ctx,W=g.c.width,H=g.c.height;
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
    fn(ctx,W,H);ctx.globalAlpha=1;
  }
  const H3=(root,cls)=>{const d=L(root,cls);return [d.querySelector('img:not(.d):not(.n)'),d.querySelector('img.d'),d.querySelector('img.n')]};
  const sky=[L(sc,'.sky img'),L(sc,'.skydusk img'),L(sc,'.skynight img')];
  const land=[['.mountains',.06,.07],['.city',.08,.15],['.airport',.12,.34]].map(([c,t,k])=>({im:H3(sc,c),t,k}));
  const hallOut=L(hs,'.r-out img'),hallStruct=L(hs,'.r-struct img'),hallFloor=L(hs,'.r-floor img');
  const cSky=[L(cs,'.c-sky img:not(.top)'),L(cs,'.c-sky img.top')];
  const cLand=[['.c-mountains',.03,.05],['.c-city',.05,.10],['.c-airport',.08,.22]].map(([c,t,k])=>({im:[L(cs,c+' img:not(.top)'),L(cs,c+' img.top')],t,k}));
  return {
    hero(p,dusk,night){
      const key=p.toFixed(4)+dusk.toFixed(3)+night.toFixed(3);
      const ks=1+p*.05;
      paint(heroBack,key,(x,W,H)=>{draw(x,W,H,sky[0],1,0,ks,.5);draw(x,W,H,sky[1],dusk,0,ks,.5);draw(x,W,H,sky[2],night,0,ks,.5)});
      paint(heroFront,key,(x,W,H)=>land.forEach(l=>{
        const ty=(1-p)*l.t,k=1+p*l.k;
        draw(x,W,H,l.im[0],1,ty,k,.5);draw(x,W,H,l.im[1],dusk,ty,k,.5);draw(x,W,H,l.im[2],night,ty,k,.5);
      }));
    },
    hall(q){
      const key=q.toFixed(4),px=innerWidth<=820?.72:.5;
      paint(hallBack,key+px,(x,W,H)=>{draw(x,W,H,hallOut,1,0,1+q*.07,px);draw(x,W,H,hallStruct,1,0,1+q*.16,px)});
      paint(hallFront,key+px,(x,W,H)=>{
        draw(x,W,H,hallFloor,1,0,1+q*.22,px);
        /* the old CSS dimmed the floor with brightness(.72): darken only the floor's own pixels */
        x.globalAlpha=1;x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,0,W,H);
      });
    },
    close(c){
      const key=c.toFixed(4),px=innerWidth<=700?.6:.5;
      paint(closeBack,key,(x,W,H)=>{draw(x,W,H,cSky[0],1,0,1,.5);draw(x,W,H,cSky[1],c,0,1,.5)});
      paint(closeFront,key+px,(x,W,H)=>cLand.forEach(l=>{
        const ty=(1-c)*l.t,k=1+c*l.k;draw(x,W,H,l.im[0],1,ty,k,px);draw(x,W,H,l.im[1],c,ty,k,px);
      }));
    }
  };
})();
function queue(){if(!queued){queued=true;requestAnimationFrame(render)}}

if(!reduce){
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',()=>{measure();queue()});
  addEventListener('load',()=>{measure();queue()});
}
/* fade and slide text in once as it scrolls into view */
const rv=[...document.querySelectorAll('.rv')];
if(reduce||!('IntersectionObserver' in window)){rv.forEach(e=>e.classList.add('seen'))}
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});rv.forEach(e=>io.observe(e))}
measure();render(0);
/* decode every scene picture up front, so the first sunset or concourse frame doesn't stall while images unpack */
addEventListener('load',()=>{
  document.querySelectorAll('.scene img,.rlayer img,.clayer img').forEach(img=>{
    img.loading='eager';
    if(img.decode)img.decode().catch(()=>{});
  });
});
}

/* ---------- Find us map, open-now badge and story counters ---------- */
{
const reduce2=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stores=[
 {gate:'B25',name:'Port of Subs',more:'Plus TCBY and Mrs. Fields in the B gates',x:236,y:360},
 {gate:'C23',name:'Popeyes Louisiana Kitchen',more:'C gates',x:556,y:432},
 {gate:'D4',name:'Port of Subs',more:'D gates, by tram',x:792,y:272},
 {gate:'D50',name:'Port of Subs',more:'D gates, by tram',x:1000,y:362},
 {gate:'D',name:'Great American Bagel',more:'Plus TCBY and Mrs. Fields in the D gates',x:866,y:322}];
const pins=document.getElementById('pins'),list=document.getElementById('stores'),mapbox=document.getElementById('mapbox');
if(pins&&list){
 pins.innerHTML=stores.map((s,i)=>`<g class="pin" style="--i:${i}"><circle class="halo" cx="${s.x}" cy="${s.y}" r="16" fill="#E4111A" opacity=".5"/><path class="dot" d="M${s.x} ${s.y+5} c-20 -22 -22 -31 -22 -42 a22 22 0 0 1 44 0 c0 11 -2 20 -22 42z" fill="#E4111A" stroke="#fff" stroke-width="4"/><circle cx="${s.x}" cy="${s.y-36}" r="7" fill="#fff"/><text x="${s.x+28}" y="${s.y-26}">${esc(s.gate)}</text></g>`).join('');
 list.innerHTML=stores.map((s,i)=>`<button class="store" type="button" data-i="${i}"><b>${esc(s.gate)}</b><span>${esc(s.name)}<small>${esc(s.more)}</small></span></button>`).join('');
 const pick=i=>{list.querySelectorAll('.store').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));pins.querySelectorAll('.pin').forEach((p,k)=>p.classList.toggle('on',k===i))};
 list.addEventListener('click',e=>{const b=e.target.closest('.store');if(b)pick(+b.dataset.i)});
 list.addEventListener('mouseover',e=>{const b=e.target.closest('.store');if(b)pick(+b.dataset.i)});
}
/* open now: every location is open 4 a.m. to midnight, Las Vegas time */
const badge=document.getElementById('opennow');
const vegasHour=()=>+new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',timeZone:'America/Los_Angeles'}).format(new Date());
const setOpen=()=>{if(!badge)return;const open=vegasHour()>=4;badge.textContent=open?'Open now':'Opens at 4 a.m.';badge.classList.toggle('yes',open);badge.classList.toggle('no',!open)};
setOpen();setInterval(setOpen,60000);
/* pins drop in and numbers count up once they scroll into view */
const counters=[...document.querySelectorAll('[data-n]')];
if(reduce2||!('IntersectionObserver' in window)){mapbox&&mapbox.classList.add('go')}
else{
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target;
  if(el===mapbox){el.classList.add('go');return}
  const to=+el.dataset.n,suf=el.dataset.s||'',from=to>1000?1900:0,t0=performance.now();
  const step=now=>{const p=Math.min(1,(now-t0)/1200),v=Math.round(from+(to-from)*(1-(1-p)**3));el.textContent=v+suf;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.4});
 if(mapbox)io.observe(mapbox);counters.forEach(el=>io.observe(el));
}
}

/* ---------- mission quote word reveal ---------- */
{
const q=document.querySelector('.mband .mission blockquote'),fig=q&&q.closest('.mission');
if(q){
  const text=q.textContent;q.setAttribute('aria-label',text);
  q.innerHTML=text.split(/(\s+)/).map((t,i)=>/\s/.test(t)?t:`<span class="w" aria-hidden="true" style="--k:${i/2|0}">${t}</span>`).join('');
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)fig.classList.add('seen');
  else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){fig.classList.add('seen');io.disconnect()}}),{threshold:.5});io.observe(fig)}
}
}
