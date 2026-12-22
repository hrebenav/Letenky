(()=>{
const $=s=>document.querySelector(s),WD=['ne','po','út','st','čt','pá','so'];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('my26-'+k))||d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem('my26-'+k,JSON.stringify(v))}catch(e){}};
let added=load('added',{}),done=load('done',{});
const links=a=>(a||[]).map(([t,u],i)=>`<a class="btn ${i?'':'pri'}" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('');
const dt=s=>new Date(s+'T12:00:00Z'),nice=s=>{const d=dt(s);return `${WD[d.getUTCDay()]} ${d.getUTCDate()}. ${d.getUTCMonth()+1}.`};

// Dnešek podle Prahy do odletu, potom podle Malajsie. ?den=2026-12-30 slouží k vyzkoušení.
const inTz=z=>new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const test=new URLSearchParams(location.search).get('den'),prg=inTz('Europe/Prague');
const today=/^\d{4}-\d\d-\d\d$/.test(test||'')?test:prg<='2026-12-25'?prg:inTz('Asia/Kuala_Lumpur');
const cur=DAYS.find(x=>x.d===today);

function now(){
  const left=Math.round((dt(DAYS[0].d)-dt(today))/864e5);let h;
  if(cur){h=`<small>Dnes, ${nice(cur.d)}</small><p class="big">${cur.t}</p><p>${cur.s}</p>${cur.n?`<p class="muted">Spíte: ${cur.n}</p>`:''}${cur.w?`<p class="warn">${cur.w}</p>`:''}<div class="acts"><a class="btn pri" href="#${cur.d}">Celý den</a></div>`}
  else if(left>0){const w=left===1?'Zítra letíte':left<5?`Za ${left} dny letíte`:`Za ${left} dní letíte`;
    h=`<p class="big">${w}</p><p>Pátek 25. 12., 10:30 z Prahy</p>${done.mdac?'':'<p class="warn"><b>Od 23. 12. vyplňte kartu MDAC.</b> Bez ní vás do Malajsie nemusí pustit. <a href="#zaridit">Co zařídit</a></p>'}`}
  else h='<p class="big">Už jste doma</p><p>Program zůstává níže na památku.</p>';
  $('#now').innerHTML=`<div class="now">${h}</div>`;
}
function days(){
  const open=new Set([...document.querySelectorAll('.day[open]')].map(e=>e.id));if(cur&&!open.size)open.add(cur.d);
  let h='',b='';
  for(const x of DAYS){const B=BLOCKS[x.b];
    if(x.b!==b){b=x.b;h+=`<div class="block" id="b-${b}" style="--c:${B.c}"><h2>${B.t}</h2>${B.w?`<span>${B.w}</span>`:''}</div>`}
    const d=dt(x.d),mine=TIPS.filter(t=>added[t.id]===x.d);
    h+=`<details class="day${x===cur?' today':''}" id="${x.d}" style="--c:${B.c}"${open.has(x.d)?' open':''}><summary><span class="date"><b>${d.getUTCDate()}</b>${WD[d.getUTCDay()]}</span><span><h3>${x.t}</h3><small>${x.s}${mine.length?`, tipy: ${mine.length}`:''}</small></span></summary>
    <div class="in"><ul>${x.li.map(l=>`<li>${l}</li>`).join('')}</ul>${x.w?`<p class="warn">${x.w}</p>`:''}
    ${mine.map(t=>`<div class="added"><a href="${gm(t.q)}" target="_blank" rel="noopener">${t.t}</a><button data-rm="${t.id}" aria-label="Odebrat ${t.t}">✕</button></div>`).join('')}
    ${x.n?`<p class="muted" style="margin-top:8px">Noc: ${x.n}</p>`:''}<div class="acts">${links(x.a)}${x.tips?`<a class="btn" href="#tipy" data-place="${x.tips}">Tipy na tento den</a>`:''}</div></div></details>`}
  $('#days').innerHTML=h;
}
let place='kl';
function tips(){
  $('#places').innerHTML=Object.entries(PL).map(([k,v])=>`<button data-place="${k}" aria-pressed="${k===place}">${v[0]}</button>`).join('');
  const fit={kl:['kl'],lgk:['lgk'],pen:['pen','lgk'],road:['open'],sin:['sin']}[place];
  const opts=DAYS.filter(x=>fit.includes(x.b)&&(place!=='pen'||x.d>='2027-01-02'));
  $('#tips').innerHTML=TIPS.filter(t=>t.b===place).map(t=>`<article class="card" style="--c:${PL[t.b][1]}">${t.img?`<img src="${t.img}" alt="${t.alt}" loading="lazy" width="960" height="540">`:''}<h3>${t.t}</h3><p>${t.p}</p><div class="acts"><a class="btn" href="${gm(t.q)}" target="_blank" rel="noopener">Mapa</a><select data-tip="${t.id}" aria-label="Přidat ${t.t} ke dni"><option value="">Přidat ke dni</option>${opts.map(x=>`<option value="${x.d}"${added[t.id]===x.d?' selected':''}>${nice(x.d)}</option>`).join('')}</select></div></article>`).join('');
}
function badge(){const n=TODO[0].i.filter(x=>!done[x.id]).length;$('#left').textContent=n||'';}
function todo(){
  const row=(id,t,p,a,s)=>`<label class="task${s?' s':''}"><input type="checkbox" data-id="${id}"${done[id]?' checked':''}><span><b>${t}</b>${p?`<span>${p}</span>`:''}${a?` <a href="${a[1]}" target="_blank" rel="noopener">${a[0]}</a>`:''}</span></label>`;
  $('#todo').innerHTML=TODO.map(g=>`<h3 class="sub">${g.t}</h3><div class="card">${g.i.map(x=>row(x.id,x.t,x.p,x.a)).join('')}</div>`).join('')+`<h3 class="sub">Balení</h3><div class="card">${PACK.map(x=>row('p:'+x,x,'',null,1)).join('')}</div>`;
}
$('#flights').innerHTML=FLIGHTS.map(f=>`<div class="card"><h4>${f.d}</h4><div class="fl"><div><b>${f.f[0]}</b><small>${f.f[1]}</small></div><i></i><div><b>${f.to[0]}</b><small>${f.to[1]}</small></div></div><p class="muted">${f.n}</p></div>`).join('');
$('#stays').innerHTML=STAYS.map(s=>`<div class="card"><span class="state${s.ask?' ask':''}">${s.ask||s.ok}</span><h4>${s.n}</h4><p><b>${s.w}</b></p><p>${s.p}</p>${s.pr?`<p class="muted">${s.pr}</p>`:''}<div class="acts">${links(s.a)}</div></div>`).join('');
$('#costs').innerHTML=`<table class="cost">${COSTS.map(c=>`<tr><td>${c[0]}</td><td>${c[1]}</td></tr>`).join('')}</table><p class="muted" style="margin-top:8px">Ceny na osobu podle chatu.</p>`;
$('#facts').innerHTML=FACTS.map(f=>`<div class="card"><h3>${f.t}</h3><ul>${f.l.map(l=>`<li>${l}</li>`).join('')}</ul></div>`).join('');

// Mapa
const K=360/5.8,P=(x,y)=>[(x-98.9)*K,(7.1-y)*K].map(v=>+v.toFixed(1));
const pt={kl:P(101.69,3.14),lgk:P(99.78,6.35),pen:P(100.3,5.4),cam:P(101.38,4.47),ipoh:P(101.08,4.6),sin:P(103.83,1.35),mel:P(102.25,2.19)};
const arc=(a,b,k)=>`M${a}Q${(a[0]+b[0])/2+k} ${(a[1]+b[1])/2} ${b}`;
const pin=(p,c,n,s,go,dx,an,up=0)=>`<a href="#${go}" aria-label="${n}, ${s}"><rect x="${p[0]-22}" y="${p[1]-22}" width="44" height="44" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${c}" stroke="var(--card)" stroke-width="2.5"/><text x="${p[0]+dx}" y="${p[1]+1-up}" text-anchor="${an}">${n}</text><text class="sm" x="${p[0]+dx}" y="${p[1]+15-up}" text-anchor="${an}">${s}</text></a>`;
$('#map').innerHTML=`<path d="${SHAPES.Indonesia}${SHAPES.Thailand}" fill="var(--land2)"/><path d="${SHAPES.Malaysia}${SHAPES.Singapore}" fill="var(--land)"/>
<text class="sm" x="292" y="20" text-anchor="middle">Jihočínské moře</text><text class="sm" x="52" y="262" text-anchor="middle">Sumatra</text>
<g fill="none" stroke-width="3" stroke-linecap="round"><path d="${arc(pt.kl,pt.lgk,-72)}" stroke="var(--lgk)"/><path d="${arc(pt.lgk,pt.pen,-14)}" stroke="var(--lgk)"/><path d="M${pt.pen}L${pt.ipoh}L${pt.cam}L${pt.kl}" stroke="var(--open)" stroke-dasharray="1 7"/><path d="M${pt.kl}L${pt.mel}" stroke="var(--kl)" stroke-dasharray="1 7"/><path d="${arc(pt.kl,pt.sin,34)}" stroke="var(--open)" stroke-dasharray="1 7"/></g>
${pin(pt.lgk,'var(--lgk)','Langkawi','28. 12. – 2. 1.','b-lgk',-1,'middle').replace(/(<text[^>]*y=")([\d.]+)/g,(m,a,y)=>a+(+y-31))}${pin(pt.pen,'var(--pen)','Penang','2.–4. 1.','b-pen',12,'start',12)}${pin(pt.cam,'var(--open)','Cameron Highlands','4.–5. 1.','b-open',12,'start')}${pin(pt.ipoh,'var(--open)','Ipoh','','2027-01-04',-12,'end',-3)}${pin(pt.mel,'var(--kl)','Melaka','27. 12.','2026-12-27',-12,'end')}${pin(pt.kl,'var(--kl)','Kuala Lumpur','26.–28. 12.','b-kl',12,'start',10)}${pin(pt.sin,'var(--open)','Singapur','6.–8. 1.','b-sin',-10,'end')}`;

function route(){
  const h=location.hash.slice(1),views=['plan','spani','tipy','zaridit','info'],v=views.includes(h)?h:'plan';
  views.forEach(x=>{$('#'+x).hidden=x!==v});
  document.querySelectorAll('.tabs a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const t=h&&v==='plan'&&h!=='plan'&&document.getElementById(h);
  if(t){if(t.open===false)t.open=true;t.scrollIntoView({block:'start'})}else scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('click',e=>{
  const p=e.target.closest('[data-place]'),r=e.target.closest('[data-rm]'),a=e.target.closest('a[href^="#"]');
  if(p){place=p.dataset.place;tips()}
  if(r){delete added[r.dataset.rm];save('added',added);days();tips()}
  if(a&&(a.getAttribute('href')===location.hash))route(); // klepnutí na stejný odkaz podruhé
});
document.addEventListener('change',e=>{
  const {id,tip}=e.target.dataset;
  if(id){e.target.checked?done[id]=1:delete done[id];save('done',done);badge();now()}
  if(tip){e.target.value?added[tip]=e.target.value:delete added[tip];save('added',added);days()}
});
const conv=()=>{const n=parseFloat($('#myr').value.replace(/\s/g,'').replace(',','.'));$('#czk').textContent=isFinite(n)?Math.round(n*RATE).toLocaleString('cs')+' Kč':'–'};
$('#myr').addEventListener('input',conv);
now();days();tips();todo();badge();conv();route();addEventListener('hashchange',route);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
