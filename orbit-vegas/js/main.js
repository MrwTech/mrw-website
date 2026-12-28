{
const TZ='America/Los_Angeles';
const APPLY='https://form.jotform.com/220324901155142';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stores=[['B25','PORT OF SUBS','B'],['C23','POPEYES','C'],['D4','PORT OF SUBS','D'],['D50','PORT OF SUBS','D'],['D','GREAT AMERICAN BAGEL','D']];
const brands=[
 {img:'portofsubs.png',name:'Port of Subs',desc:'Sliced-fresh subs, salads and breakfast sandwiches.',gates:['B25','D4','D50']},
 {img:'popeyes.png',name:'Popeyes Louisiana Kitchen',desc:'Louisiana-style fried chicken and the famous sandwich.',gates:['C23']},
 {img:'gab.png',name:'Great American Bagel',desc:'Fresh-baked bagels and coffee for early flights.',gates:['D gates']},
 {img:'tcby.png',name:'TCBY',desc:'Frozen yogurt with toppings before takeoff.',gates:['B gates','D gates']},
 {img:'mrsfields.png',name:'Mrs. Fields',desc:'Warm cookies and brownies to take on board.',gates:['B gates','D gates']}];
const jobs=[['Fast Food Worker','Take orders, prepare food and keep the line moving.'],['Porter','Keep dining areas and kitchens clean and stocked.'],['Fast Food Manager','Lead a location: staffing, inventory and food safety.'],['Office Administrator','Support payroll, scheduling and office operations.']];
const hour=()=>+new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',timeZone:TZ}).format(new Date());
const status=()=>hour()>=4?'OPEN':'4AM';
const pad=(s,n)=>(s+' '.repeat(n)).slice(0,n);
const W=[4,20,1,4];
const lines=stores.map(s=>[pad(s[0],W[0]),pad(s[1],W[1]),pad(s[2],W[2]),pad(status(),W[3])]);
const cell=(ch,cls)=>`<span class="c ${cls}">${ch===' '?'&nbsp;':esc(ch)}</span>`;
document.getElementById('flaps').innerHTML=lines.map(l=>`<div class="frow" role="row">${l.map((t,i)=>`<span class="cells col${i+1}" role="cell" aria-label="${esc(t.trim())}">${[...t].map(ch=>cell(ch,i===0&&ch!==' '?'r':i===3?'g':'')).join('')}</span>`).join('')}</div>`).join('');
const CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function flip(){
 if(reduce)return;
 document.querySelectorAll('#flaps .frow').forEach((row,ri)=>{
  row.querySelectorAll('.c').forEach((c,ci)=>{
   const fin=c.textContent; if(fin.trim()===''||fin===' ')return;
   let n=6+((ci*7+ri*3)%9);
   const t=setInterval(()=>{c.textContent=--n>0?CH[(Math.random()*CH.length)|0]:fin; if(n<=0)clearInterval(t)},55);
  });
 });
}
flip();const flipTimer=setInterval(flip,15000);
const bag=(b,i,d)=>`<article class="bag${d?' dup':''}" style="--t:${[-2,1.5,-1,2,-1.5][i%5]}deg"${d?' aria-hidden="true"':''}><div class="food"><img src="../assets/photos/${esc(b.img.replace('.png','-food.webp'))}" alt="${d?'':'Food from '+esc(b.name)}" loading="lazy" decoding="async"></div><div class="lg"><img src="../assets/img/${esc(b.img)}" alt="${d?'':esc(b.name)+' logo'}"></div><h3>${esc(b.name)}</h3><p>${esc(b.desc)}</p><div class="tags">${b.gates.map(g=>`<span class="tag${g.length<5?' r':''}">${esc(g.length<5?'GATE '+g:g.toUpperCase())}</span>`).join('')}</div></article>`;
document.getElementById('track').innerHTML=brands.map((b,i)=>bag(b,i,false)).join('')+brands.map((b,i)=>bag(b,i,true)).join('');
document.getElementById('passes').innerHTML=jobs.map((j,i)=>`<div class="pass"><div class="m"><small>NOW BOARDING · SEAT ${String.fromCharCode(65+i)}${12+i*3}</small><h3>${esc(j[0])}</h3><p>${esc(j[1])}</p></div><div class="stub"><div class="bars" aria-hidden="true">${'<i></i>'.repeat(14)}</div><a class="btn red" href="${APPLY}">Apply</a></div></div>`).join('');
/* hero orbit */
const box=document.getElementById('orbit');
const chips=['portofsubs','popeyes','gab','tcby','mrsfields'].map(n=>{const d=document.createElement('div');d.className='chip';d.innerHTML=`<img src="../assets/img/${n}.png" alt="">`;box.appendChild(d);return d});
let ang=0,paused=false,last=performance.now();
box.addEventListener('mouseenter',()=>paused=true);box.addEventListener('mouseleave',()=>paused=false);
function place(){
 const W=box.clientWidth,H=box.clientHeight,rx=W*.40,ry=H*.17,cx=W/2,cy=H/2,tilt=-12*Math.PI/180;
 chips.forEach((c,i)=>{
  const a=ang+i*2*Math.PI/chips.length,x0=Math.cos(a)*rx,y0=Math.sin(a)*ry;
  const x=cx+x0*Math.cos(tilt)-y0*Math.sin(tilt),y=cy+x0*Math.sin(tilt)+y0*Math.cos(tilt);
  const depth=(Math.sin(a)+1)/2,s=.72+.38*depth;
  c.style.transform=`translate(${x-c.offsetWidth/2}px,${y-c.offsetHeight/2}px) scale(${s.toFixed(3)})`;
  c.style.zIndex=depth>.5?3:1;c.style.opacity=(.6+.4*depth).toFixed(2);
 });
}
function loop(now){if(!paused)ang+=(now-last)*0.00035;last=now;place();requestAnimationFrame(loop)}
place();
if(!reduce)requestAnimationFrame(loop);
new ResizeObserver(place).observe(box);
const clock=document.getElementById('clock');
const tick=()=>{clock.textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:TZ})};
tick();const clockTimer=setInterval(tick,30000);
document.getElementById('yr').textContent=new Date().getFullYear();
if(!reduce&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,to=+el.dataset.n,suf=el.dataset.s||'',from=to>1000?1900:0,t0=performance.now();
  const step=now=>{const p=Math.min(1,(now-t0)/1200),v=Math.round(from+(to-from)*(1-(1-p)**3));el.textContent=v+suf;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.6});
 document.querySelectorAll('[data-n]').forEach(el=>io.observe(el));
}
}

/* ---------- Vegas sky test: paint the Strip on one fixed canvas ---------- */
{
const cv=document.getElementById('vegas');
const ctx=cv&&cv.getContext&&cv.getContext('2d');
if(ctx){
  const im={};document.querySelectorAll('.vegas-src img').forEach(i=>{im[i.dataset.k]=i;if(!i.complete)i.addEventListener('load',()=>{last='';queue()},{once:true})});
  const reduce3=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ok=i=>i&&i.complete&&i.naturalWidth>0;
  const clamp=v=>Math.max(0,Math.min(1,v)),span=(v,a,b)=>clamp((v-a)/(b-a));
  function draw(c,W,H,img,a,ty,k){
    if(a<=.002||!ok(img))return;
    const iw=img.naturalWidth,ih=img.naturalHeight,s0=Math.max(W/iw,H/ih);
    c.globalAlpha=Math.min(1,a);
    c.drawImage(img,W/2+((W-iw*s0)*.5-W/2)*k,H+((H-ih*s0)-H)*k+ty*H,iw*s0*k,ih*s0*k);
  }
  let last='',raf=0;
  function size(){const d=Math.min(devicePixelRatio||1,1.25),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;last=''}}
  function paint(){
    raf=0;size();
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const p=reduce3?0:clamp(scrollY/max);
    const dusk=span(p,.12,.5),night=span(p,.45,.85);
    const key=p.toFixed(4);if(key===last)return;last=key;
    const W=cv.width,H=cv.height;ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
    const ks=1+p*.02;
    draw(ctx,W,H,im.sky,1,0,ks);draw(ctx,W,H,im.sky_d,dusk,0,ks);draw(ctx,W,H,im.sky_n,night,0,ks);
    [['mtn',.03,.02],['city',.04,.05],['apt',.06,.10]].forEach(([n,t,k])=>{
      const ty=(1-p)*t,kk=1+p*k;
      draw(ctx,W,H,im[n],1,ty,kk);draw(ctx,W,H,im[n+'_d'],dusk,ty,kk);draw(ctx,W,H,im[n+'_n'],night,ty,kk);
    });
    ctx.globalAlpha=1;
  }
  const queue=()=>{if(!raf)raf=requestAnimationFrame(paint)};
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
  queue();
}
}

/* back-to-top button */
{
const b=document.getElementById('totop');
if(b){
  const upd=()=>b.classList.toggle('show',scrollY>innerHeight*1.2);
  addEventListener('scroll',upd,{passive:true});upd();
  b.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});b.blur()});
}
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
const counters=[];
if(reduce2||!('IntersectionObserver' in window)){mapbox&&mapbox.classList.add('go')}
else{
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target;
  if(el===mapbox){el.classList.add('go');return}
  const to=+el.dataset.n,suf=el.dataset.s||'',from=to>1000?1900:0,t0=performance.now();
  const step=now=>{const p=Math.min(1,(now-t0)/1200),v=Math.round(from+(to-from)*(1-(1-p)**3));el.textContent=v+suf;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.4});
 if(mapbox)io.observe(mapbox);counters.forEach(el=>io.observe(el));
}
}

