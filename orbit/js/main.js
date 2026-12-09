{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const APPLY='https://form.jotform.com/220324901155142';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const logos=['portofsubs','popeyes','gab','tcby','mrsfields'];
/* orbit */
const box=document.getElementById('orbit');
const chips=logos.map(n=>{const d=document.createElement('div');d.className='chip';d.innerHTML=`<img src="../assets/img/${n}.png" alt="">`;box.appendChild(d);return d});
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
const ro=new ResizeObserver(place);ro.observe(box);
/* marquee */
const words=['FRESH SUBS','LOUISIANA CHICKEN','BAGELS','FROZEN YOGURT','WARM COOKIES','COFFEE','SINCE 1993'];
const line=words.map(w=>`<span>${w}</span><span>✦</span>`).join('');
document.getElementById('m1').innerHTML=line+line;
document.getElementById('m2').innerHTML=line+line;
/* map */
const stores=[
 {gate:'B25',name:'Port of Subs',more:'Plus TCBY and Mrs. Fields in the B gates',x:200,y:160},
 {gate:'C23',name:'Popeyes Louisiana Kitchen',more:'C concourse',x:400,y:150},
 {gate:'D4',name:'Port of Subs',more:'D gates, by tram',x:552,y:150},
 {gate:'D50',name:'Port of Subs',more:'D gates, by tram',x:690,y:300},
 {gate:'D',name:'Great American Bagel',more:'Plus TCBY and Mrs. Fields in the D gates',x:552,y:300}];
document.getElementById('pins').innerHTML=stores.map((s,i)=>`<g class="pin" id="pin${i}" style="--i:${i}"><circle class="halo" cx="${s.x}" cy="${s.y}" r="12" fill="#E4111A" opacity=".5"/><path class="dot" d="M${s.x} ${s.y+4} c-14 -16 -16 -22 -16 -30 a16 16 0 0 1 32 0 c0 8 -2 14 -16 30z" fill="#E4111A" stroke="#fff" stroke-width="3"/><circle cx="${s.x}" cy="${s.y-26}" r="5" fill="#fff"/><text x="${s.x+22}" y="${s.y-18}">${esc(s.gate)}</text></g>`).join('');
const list=document.getElementById('stores');
list.innerHTML=stores.map((s,i)=>`<button class="store" type="button" data-i="${i}"><b>${esc(s.gate)}</b><span>${esc(s.name)}<small>${esc(s.more)}</small></span></button>`).join('');
function pick(i){list.querySelectorAll('.store').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));document.querySelectorAll('.pin').forEach((p,k)=>p.classList.toggle('on',k===i))}
list.addEventListener('click',e=>{const b=e.target.closest('.store');if(b)pick(+b.dataset.i)});
list.addEventListener('mouseover',e=>{const b=e.target.closest('.store');if(b)pick(+b.dataset.i)});
/* jobs */
const ic={a:'<path d="M3 11h18M5 11V7a7 7 0 0 1 14 0v4M4 11l1 9h14l1-9"/>',b:'<path d="M8 3v18M16 3v18M3 8h18M3 16h18"/>',c:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',d:'<path d="M12 2l3 6 6 1-4.5 4.5 1 6.5L12 17l-5.5 3 1-6.5L3 9l6-1z"/>',e:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>'};
const jobs=[['Fast Food Worker','Take orders, prepare food and keep the line moving.','a'],['Porter','Keep dining areas and kitchens clean and stocked.','b'],['Fast Food Lead / Supervisor','Run shifts, coach the crew and handle guest issues.','c'],['Fast Food Manager','Lead a location: staffing, inventory and food safety.','d'],['Office Administrator','Support payroll, scheduling and office operations.','e']];
document.getElementById('jobs').innerHTML=jobs.map(j=>`<article class="job"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[j[2]]}</svg></div><h3>${esc(j[0])}</h3><p>${esc(j[1])}</p><a class="btn red" href="${APPLY}">Apply</a></article>`).join('');
/* reveal: map draw + timeline fill */
const mapbox=document.getElementById('mapbox'),tl=document.getElementById('tl');
const go=()=>{mapbox.classList.add('go');tl.style.setProperty('--w','100%')};
if(reduce||!('IntersectionObserver' in window)){go()}else{
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(e.target===mapbox)mapbox.classList.add('go');else tl.style.setProperty('--w','100%')}),{threshold:.35});
 io.observe(mapbox);io.observe(tl);
 const fallback=setTimeout(go,8000);
}
document.getElementById('yr').textContent=new Date().getFullYear();
}
