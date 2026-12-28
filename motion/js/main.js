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
  /* skip drawing pictures that are fully hidden: fewer full-screen layers for the graphics chip each frame */
  setFlag(scene,'no-base',dusk>.999||night>.999);
  setFlag(scene,'no-dusk',dusk<.001||night>.999);
  setFlag(scene,'no-night',night<.001);
  st.setProperty('--ink-t',span(p,.3,.4).toFixed(4));
  st.setProperty('--hl-out',span(p,.7,.88).toFixed(4));
  const c=span(p,.64,.9);
  st.setProperty('--copy',c.toFixed(4));
  copy.classList.toggle('on',c>.6);
  renderRestaurants();
  /* closing scene: golden hour to bright day */
  const cc=ease(clamp((sy-ctop+innerHeight*.35)/(crun+innerHeight*.35)));
  csticky.style.setProperty('--c',cc.toFixed(4));
  setFlag(csticky,'no-top',cc<.001);
  setFlag(csticky,'no-under',cc>.999);
}
/* Scene 2: q (0 to 1) is how far through the concourse we are; each panel owns an equal slice of it.
   A panel is fully visible in the middle of its slice, slides in from the right and out to the left. */
function renderRestaurants(){
  if(reduce)return;
  const n=panels.length,q=clamp((sy-rtop)/rrun);
  rsticky.style.setProperty('--q',q.toFixed(4));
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
const flags=new Map();
function setFlag(el,name,on){const k=el.id+name;if(flags.get(k)!==on){flags.set(k,on);el.classList.toggle(name,on)}}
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
