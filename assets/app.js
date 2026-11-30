const SITE={ls:'azharYasserV1',cn:'azhar-offline',sets:['all']};
// رحلة الشعر الإنجليزي — progress + gamification (local, private draft)
const LS_KEY = SITE.ls;
window.lsk=function(k){var n=LS_KEY+':'+k;try{if(localStorage.getItem(n)===null){var o=localStorage.getItem(k);if(o!==null)localStorage.setItem(n,o)}}catch(e){}return n};
function state(){ try{return JSON.parse(localStorage.getItem(LS_KEY))||{done:{},xp:0,answers:{}}}catch(e){return{done:{},xp:0,answers:{}}} }
function dayKey(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function touchStreak(s){ const t=dayKey(), y=dayKey(new Date(Date.now()-864e5)); const k=s.streak||(s.streak={n:0,last:'',best:0});
  if(k.last===t) return; k.n=(k.last===y)?k.n+1:1; k.last=t; k.best=Math.max(k.best||0,k.n); }
function levelOf(xp){ const L=Math.floor(Math.sqrt(Math.max(0,xp)/200))+1, lo=200*(L-1)*(L-1), hi=200*L*L; return {L,lo,hi,pct:Math.round((xp-lo)/(hi-lo)*100)}; }
const BADGES=[
 {id:'st3',e:'🔥',t:'٣ أيام ورا بعض',f:s=>(s.streak&&s.streak.best||0)>=3},
 {id:'st7',e:'🔥',t:'أسبوع كامل',f:s=>(s.streak&&s.streak.best||0)>=7},
 {id:'st30',e:'🔥',t:'٣٠ يوم متواصل',f:s=>(s.streak&&s.streak.best||0)>=30},
 {id:'xp100',e:'⭐',t:'١٠٠ نقطة',f:s=>(s.xp||0)>=100},
 {id:'xp500',e:'⭐',t:'٥٠٠ نقطة',f:s=>(s.xp||0)>=500},
 {id:'xp1000',e:'🌟',t:'١٠٠٠ نقطة',f:s=>(s.xp||0)>=1000},
 {id:'xp5000',e:'🏆',t:'٥٠٠٠ نقطة',f:s=>(s.xp||0)>=5000},
 {id:'ls1',e:'📘',t:'أول درس',f:s=>Object.keys(s.done||{}).length>=1},
 {id:'ls5',e:'📚',t:'٥ دروس',f:s=>Object.keys(s.done||{}).length>=5},
 {id:'ls10',e:'🎓',t:'١٠ دروس',f:s=>Object.keys(s.done||{}).length>=10},
 {id:'ls25',e:'🏅',t:'٢٥ درس',f:s=>Object.keys(s.done||{}).length>=25},
 {id:'lv5',e:'🚀',t:'مستوى ٥',f:s=>levelOf(s.xp||0).L>=5},
 {id:'lv10',e:'👑',t:'مستوى ١٠',f:s=>levelOf(s.xp||0).L>=10},
 {id:'goal',e:'🎯',t:'أول هدف يومي',f:s=>!!(s.daily&&s.daily.hit)||!!s.goalHit},
 {id:'exam',e:'🧪',t:'أول امتحان',f:s=>Object.keys(s.exams||{}).length>=1}
];
window.__toasts=window.__toasts||[];
function dailyAdd(s,d){ const t=dayKey(); if(!s.daily||s.daily.d!==t) s.daily={d:t,xp:0,hit:false}; s.daily.xp+=d; if(!s.daily.hit&&s.daily.xp>=(s.goal||200)){ s.daily.hit=true; s.goalHit=true; window.__toasts.push('🎯 خلصت هدف النهارده!'); } }
function awardBadges(s){ s.badges=s.badges||{}; BADGES.forEach(b=>{ if(!s.badges[b.id]&&b.f(s)){ s.badges[b.id]=Date.now(); window.__toasts.push(b.e+' وسام جديد: '+b.t); } }); }
function flushToasts(){ const q=window.__toasts.splice(0); if(!q.length) return; let box=document.getElementById('toasts'); if(!box){ box=document.createElement('div'); box.id='toasts'; box.setAttribute('role','status'); box.setAttribute('aria-live','polite'); document.body.appendChild(box); }
  q.forEach((m,i)=>setTimeout(()=>{ const d=document.createElement('div'); d.className='toast'; d.textContent=m; box.appendChild(d); setTimeout(()=>d.remove(),3800); },i*900)); }
function renderBadges(){ const el=document.getElementById('badges-list'); if(!el) return; const got=state().badges||{};
  el.innerHTML=BADGES.map(b=>'<div class="badge'+(got[b.id]?' on':'')+'" role="img" aria-label="'+b.t+(got[b.id]?'':' (لسه)')+'"><span class="be">'+b.e+'</span><span class="bt">'+b.t+'</span></div>').join(''); }
function a11y(){ try{bidiFix()}catch(e){}
  document.querySelectorAll('.bar:not([role]),.pl-bar:not([role])').forEach(b=>{ const i=b.querySelector('i'); b.setAttribute('role','progressbar'); b.setAttribute('aria-valuemin','0'); b.setAttribute('aria-valuemax','100'); b.setAttribute('aria-label','التقدم'); b.dataset.a11y='1'; });
  document.querySelectorAll('[role=progressbar][data-a11y]').forEach(b=>{ const i=b.querySelector('i'); if(i&&i.style.width) b.setAttribute('aria-valuenow',parseInt(i.style.width)||0); });
  document.querySelectorAll('.pill.xp:not([aria-label])').forEach(e=>e.setAttribute('aria-label','نقاط الخبرة'));
  const LAT=/[A-Za-z]/g, ARB=/[\u0600-\u06FF]/g;
  document.querySelectorAll('main div,main p,main li,main button,main span,main td,main h2,main h3').forEach(e=>{
    if(e.hasAttribute('lang')||e.children.length>0&&!/^(DIV|P|LI|BUTTON)$/.test(e.tagName)) return;
    if(e.children.length>0) return;
    const t=e.textContent||''; const l=(t.match(LAT)||[]).length, a=(t.match(ARB)||[]).length;
    if(l>=3&&a===0){ e.setAttribute('lang','en'); if(e.tagName!=='BUTTON'&&e.tagName!=='SPAN') e.setAttribute('dir','ltr'); }
  });
}

function bidiFix(){
  const T="[A-Za-z0-9'\u2019\\-\\.\\/]*", RUN=new RegExp("[A-Za-z]"+T+"(?:\\s+[A-Za-z0-9]"+T+")*(?:\\s*[\u060c,]\\s*[A-Za-z]"+T+"(?:\\s+[A-Za-z0-9]"+T+")*)*","g");
  const root=document.querySelector('main')||document.body; if(!root) return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentElement; if(!p||!/[A-Za-z]/.test(n.nodeValue)||!/[\u0600-\u06FF]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT; if(p.closest('script,style,textarea,input,#player,.en,bdi,[dir=ltr],[lang=en],code,pre')) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT; }});
  const L=[]; while(w.nextNode()) L.push(w.currentNode);
  L.forEach(n=>{ const t=n.nodeValue; let last=0, m, any=false; const f=document.createDocumentFragment(); RUN.lastIndex=0;
    while((m=RUN.exec(t))){ if(!/[\s\u060c,]/.test(m[0])) continue; any=true; if(m.index>last) f.appendChild(document.createTextNode(t.slice(last,m.index))); const b=document.createElement('bdi'); b.setAttribute('dir','ltr'); b.textContent=m[0].replace(/\s*\u060c\s*/g,', '); f.appendChild(b); last=m.index+m[0].length; }
    if(!any) return; if(last<t.length) f.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(f,n); });
}
let __a11yT=0; function a11yLater(){ clearTimeout(__a11yT); __a11yT=setTimeout(a11y,60); }
if(typeof MutationObserver!=='undefined') addEventListener('DOMContentLoaded',()=>{ a11y(); new MutationObserver(a11yLater).observe(document.body,{childList:true,subtree:true}); });

function save(s){ let prev=0,pst=null; try{ pst=JSON.parse(localStorage.getItem(LS_KEY))||{}; prev=pst.xp||0 }catch(e){} try{ window.PRAISE&&window.PRAISE(pst||{},s) }catch(e){} if((s.xp||0)>prev){ touchStreak(s); dailyAdd(s,(s.xp||0)-prev); } awardBadges(s); try{ localStorage.setItem(LS_KEY, JSON.stringify(s)); }catch(e){ console.warn("progress not saved (storage unavailable or full)",e); } }
function isDone(id){ return !!state().done[id]; }

function refreshHeader(){
  const s = state();
  document.querySelectorAll('.xp-val').forEach(el=>el.textContent = s.xp);
  { const k=s.streak||{n:0,last:''}, t=dayKey(), y=dayKey(new Date(Date.now()-864e5)); const live=(k.last===t||k.last===y)?k.n:0;
    document.querySelectorAll('.pill.streak').forEach(el=>{ el.innerHTML='<span class="em">🔥</span> '+(live?'<b>'+live+'</b> '+(live===1?'يوم':'أيام'):'ابدأ سلسلتك'); el.title=live?'سلسلة أيام متتالية. أفضل سلسلة: '+(k.best||live):'ذاكر النهارده وابدأ سلسلة أيام'; });
    const lv=levelOf(s.xp||0); let st=document.getElementById('lvstrip');
    if(!st){ const h=document.querySelector('header.topbar'); if(h){ st=document.createElement('div'); st.id='lvstrip'; st.className='lvstrip'; h.appendChild(st); } }
    if(st){ const g=s.goal||200, dx=(s.daily&&s.daily.d===dayKey())?s.daily.xp:0, dp=Math.min(1,dx/g), C=2*Math.PI*11, bp=(location.pathname.indexOf('/lessons/')>-1?'../':'')+'progress.html#badges', nb=Object.keys(s.badges||{}).length;
      const ring='<svg class="ring" width="30" height="30" viewBox="0 0 28 28" role="img" aria-label="الهدف اليومي: '+Math.min(dx,g)+' من '+g+' نقطة"><circle cx="14" cy="14" r="11" fill="none" stroke="#e0eaf2" stroke-width="4"/><circle cx="14" cy="14" r="11" fill="none" stroke="'+(dp>=1?'#35a672':'#5aa3d6')+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+(C*dp).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 14 14)"/>'+(dp>=1?'<text x="14" y="18.5" text-anchor="middle" font-size="12" fill="#35a672" font-weight="900">✓</text>':'')+'</svg>';
      st.innerHTML='<div class="wrap">'+ring+'<span class="lvn">مستوى '+lv.L+'</span><span class="lvbar" role="progressbar" aria-label="التقدم للمستوى التالي" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+lv.pct+'"><i style="width:'+lv.pct+'%"></i></span><span class="lvx">'+(s.xp||0)+' / '+lv.hi+'</span><a class="lvb" href="'+bp+'" aria-label="أوسمتي: '+nb+'">🏅 '+nb+'</a></div>'; } }
  flushToasts(); renderBadges(); a11y();
  document.querySelectorAll('[data-overall]').forEach(el=>{
    const ids = (el.getAttribute('data-overall')||'').split(',').filter(Boolean);
    const done = ids.filter(id=>s.done[id]).length;
    const pct = ids.length ? Math.round(done/ids.length*100) : 0;
    const bar = el.querySelector('.bar>i'); if(bar) bar.style.width = pct+'%';
    const lab = el.querySelector('[data-pct]'); if(lab) lab.textContent = pct+'%';
    const cnt = el.querySelector('[data-count]'); if(cnt) cnt.textContent = done+' من '+ids.length;
  });
}

function setupPath(){
  document.querySelectorAll('.node[data-id]').forEach(n=>{
    const id = n.dataset.id;
    if(isDone(id)){ n.classList.add('done'); n.innerHTML = '✓'; }
    try{ const S0=state(), np=(S0.np||{})[id]; if(np>1){ if(isDone(id)){ n.title='خلصت الدرس · '+np+' أجزاء'; n.setAttribute('aria-label','خلصت الدرس · '+np+' أجزاء'); } else { const pp=(S0.pp||{})[id]; if(pp>1&&n.getAttribute('href')&&!/part=/.test(n.getAttribute('href'))){ n.setAttribute('href',n.getAttribute('href')+'?part='+pp); n.title='كمّل من الجزء '+pp; } } } }catch(e){}
  });
  // first not-done node becomes "current"
  const nodes = [...document.querySelectorAll('.node[data-id]')];
  const cur = nodes.find(n=>!isDone(n.dataset.id));
  if(cur && !cur.classList.contains('locked')) cur.classList.add('current');
}

function setupComplete(){
  const btn = document.querySelector('[data-complete]');
  if(!btn) return;
  const id = btn.getAttribute('data-complete');
  if(isDone(id)){ btn.textContent='✅ الدرس متكمل — برافو!'; btn.classList.add('ghost'); }
  btn.addEventListener('click', ()=>{
    const s = state();
    if(!s.done[id]){ s.done[id]=Date.now(); s.xp += 10; save(s); }
    btn.textContent='✅ الدرس متكمل — برافو!'; btn.classList.add('ghost');
    refreshHeader(); confetti();
  });
}

function setupAnswers(){
  document.querySelectorAll('textarea[data-answer]').forEach(t=>{
    const id = t.getAttribute('data-answer');
    const s = state(); if(s.answers[id]) t.value = s.answers[id];
    t.addEventListener('input', ()=>{ const s2=state(); s2.answers[id]=t.value; save(s2); });
  });
}

function confetti(){
  const c = document.getElementById('confetti'); if(!c) return;
  const ctx = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight;
  const colors = ['#35a672','#5aa3d6','#ffc800','#8bc4f0','#e5595f'];
  const parts = Array.from({length:140},()=>({
    x: innerWidth/2 + (Math.random()-.5)*260, y: innerHeight*0.35,
    vx:(Math.random()-.5)*12, vy:-Math.random()*11-4, g:.32,
    s: Math.random()*8+4, col: colors[Math.floor(Math.random()*colors.length)],
    rot: Math.random()*6.28, vr:(Math.random()-.5)*.3, life: 110+Math.random()*40
  }));
  let frame=0;
  (function tick(){
    ctx.clearRect(0,0,c.width,c.height); frame++;
    let alive=false;
    for(const p of parts){ if(frame>p.life) continue; alive=true;
      p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.rot+=p.vr;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.fillStyle=p.col; ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.62); ctx.restore();
    }
    if(alive) requestAnimationFrame(tick); else ctx.clearRect(0,0,c.width,c.height);
  })();
}

const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.08});
document.querySelectorAll('.fade').forEach(el=>io.observe(el));

refreshHeader(); setupPath(); setupComplete(); setupAnswers();

// reveal fallback: never leave content hidden (headless/no-observer cases)
setTimeout(function(){ document.querySelectorAll('.fade:not(.in)').forEach(function(el){ el.classList.add('in'); }); }, 700);

document.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('.node-row');if(!r||e.target.closest("a,button"))return;var a=r.querySelector('a.node');if(a)location.href=a.href;});

;window.CHIP=(function(){
var ctx=null;
function on(){try{var s=state();return s.mute!==true&&s.nosfx!==true}catch(e){return true}}
function ac(){if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ctx&&ctx.state==='suspended')try{ctx.resume()}catch(e){}return ctx}
function k(){try{return(window.CHIP&&CHIP.voice&&CHIP.voice())?0.45:1}catch(e){return 1}}
function n(f,t0,d,type,vol,to){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0,v=(vol||.08)*k();
o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.linearRampToValueAtTime(to,t+d);
g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d*.55);g.gain.linearRampToValueAtTime(0.0001,t+d);
o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03)}
var X={
click:function(){n(1400,0,.03,'square',.045)},
jump:function(){n(260,0,.13,'square',.08,640)},
right:function(){n(988,0,.07,'square',.09);n(1319,.07,.36,'square',.09)},
wrong:function(){n(150,0,.08,'square',.11,95);n(82,.08,.14,'triangle',.22)},
xp:function(){n(1760,0,.04,'square',.035)},
power:function(){[523,659,784,1047,1319,1568,2093,2637].forEach(function(f,i){n(f,i*.05,.06,'square',.07)})},
combo:function(c){var s=Math.pow(1.06,Math.min(c||3,8)-3);[523,659,784,1047,1319,1568].forEach(function(f,i){n(f*s,i*.05,.07,'square',.075);n(f*s/2,i*.05,.07,'triangle',.12)})},
done:function(){[[392,0,.1],[523,.12,.1],[659,.24,.1],[784,.36,.22],[659,.62,.1],[784,.74,.1],[1047,.86,.6]].forEach(function(a){n(a[0],a[1],a[2],'square',.08)});
[[196,0,.34],[262,.36,.22],[330,.62,.2],[392,.86,.6]].forEach(function(a){n(a[0],a[1],a[2],'triangle',.2)});n(2093,1.0,.3,'square',.04)}};
var C={on:on,ac:ac,voice:null};
Object.keys(X).forEach(function(nm){C[nm]=function(a){if(!on())return;try{X[nm](a)}catch(e){}}});
function pill(){var st=document.querySelector('.stats');if(!st||document.getElementById('sfxp'))return;var p=document.createElement('button');p.type='button';p.id='sfxp';p.className='pill sfxp';p.setAttribute('role','button');p.setAttribute('aria-label','مؤثرات الصوت');p.style.cursor='pointer';
function lab(){var s=state();p.setAttribute('aria-pressed',s.nosfx===true?'false':'true');p.setAttribute('aria-label',s.nosfx===true?'تشغيل المؤثرات الصوتية':'إيقاف المؤثرات الصوتية');p.innerHTML='<span class="em">'+(s.nosfx===true?'🔇':'🔊')+'</span>'}lab();
p.addEventListener('click',function(e){e.stopPropagation();var s=state();s.nosfx=s.nosfx!==true;save(s);lab();if(s.nosfx!==true){ac();X.right()}});st.insertBefore(p,st.firstChild)}
function ready(f){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()}
ready(function(){pill();document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.btn,a.card,a.node,.node-label');if(t&&!t.closest('#player,#qz'))C.click()},true)});
return C})();

;(function(){try{var s=document.currentScript;if(!s)return;var b=s.src.replace(/app\.js.*$/,'');var l=document.createElement('link');l.rel='stylesheet';l.href=b+'search.css';document.head.appendChild(l);var j=document.createElement('script');j.src=b+'search.js';document.head.appendChild(j)}catch(e){}})();

/* per-lesson full MP3 is a static file linked under the PDF button (mp3-link) */

/* update banner: when a newer version of the app is installed, offer one tap to reload */
(function(){
  if(!('serviceWorker' in navigator)||!navigator.serviceWorker.controller) return;
  var shown=false, first=0;
  try{ first=+localStorage.getItem('azharYasserFirstVisit')||0; if(!first) localStorage.setItem('azharYasserFirstVisit',String(Date.now())); }catch(e){}
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(shown) return; shown=true;
    if(!first || Date.now()-first<600000) return; /* no update banner during the first 10 minutes of a new profile */
    var b=document.createElement('button'); b.type='button'; b.className='swbar';
    b.textContent='🔄 في تحديث جديد للموقع · اضغط هنا';
    var anchor=document.querySelector('header')||document.body.firstElementChild;
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
    b.onclick=function(){ location.reload(); };
    setTimeout(function(){ if(b.parentNode) b.remove(); },12000);
  });
  try{ navigator.serviceWorker.getRegistration().then(function(r){ if(r) r.update(); }); }catch(e){}
})();

;(function(){
var TG=100,last=0;
var Q=[
["A journey of a thousand miles begins with a single step.","رحلة الألف ميل بتبدأ بخطوة واحدة.","Lao Tzu"],
["Genius is one per cent inspiration, ninety-nine per cent perspiration.","العبقرية واحد في المية إلهام وتسعة وتسعين في المية عرق وشغل.","Thomas Edison"],
["Education is the most powerful weapon which you can use to change the world.","التعليم أقوى سلاح تقدر تغيّر بيه العالم.","Nelson Mandela"],
["The beautiful thing about learning is that no one can take it away from you.","أجمل حاجة في التعلم إن محدش يقدر ياخده منك.","B. B. King"],
["The more that you read, the more things you will know. The more that you learn, the more places you'll go.","كل ما تقرا أكتر هتعرف حاجات أكتر، وكل ما تتعلم أكتر هتروح أماكن أكتر.","Dr. Seuss"],
["Fall seven times, stand up eight.","وقع سبع مرات، وقف تمانية.","Japanese proverb"],
["Success is the sum of small efforts, repeated day in and day out.","النجاح هو مجموع مجهودات صغيرة بتتكرر كل يوم.","Robert Collier"],
["He who strives, finds.","من جدّ وجد.","مثل عربي"]];
var P=['🎉 برافو عليك!','👏 شغل ممتاز!','🔥 كمّل كده!','⭐ أحسنت!'];
function base(){return location.pathname.indexOf('/lessons/')>-1?'../':''}
function st(){try{return JSON.parse(localStorage.getItem(LS_KEY))||{}}catch(e){return {}}}
function tgt(x){var n=(Math.floor((x||0)/TG)+1)*TG;document.querySelectorAll('.pill.xp').forEach(function(p){var t=p.querySelector('.tgt');if(!t){t=document.createElement('span');t.className='tgt';p.appendChild(t)}t.textContent='🎯'+n;t.title='الهدف الجاي: '+n+' نقطة'})}
function snd(){try{if(window.CHIP&&CHIP.on&&!CHIP.on())return;var n,L=0;try{L=+localStorage.getItem(lsk('praiseLast'))||0}catch(e){/* storage blocked or full: keep going without saving */}do{n=1+Math.floor(Math.random()*20)}while(n===L);try{localStorage.setItem(lsk('praiseLast'),n)}catch(e){/* storage blocked or full: keep going without saving */}var a=new Audio(base()+'assets/praise/praise-'+(n<10?'0':'')+n+'.mp3');a.volume=.9;var p=a.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function show(kind,xp){
 if(Date.now()-last<8000)return;last=Date.now();
 var q=Q[Math.floor(Math.random()*Q.length)],h=(kind==='exam'&&window.__lastPct!=null)?(window.__lastPct<50?'📚 محتاج مراجعة':window.__lastPct<85?'💪 كويس، كمّل':'🎉 ممتاز!'):P[Math.floor(Math.random()*P.length)];
 var msg=kind==='lesson'?'خلّصت الدرس! 🏁':kind==='exam'?'خلّصت الامتحان! 📝':'وصلت '+xp+' نقطة! 🎯';
 var d=document.createElement('div');d.className='praise';d.setAttribute('role','status');d.setAttribute('aria-live','polite');
 d.innerHTML='<button type="button" class="px" aria-label="إغلاق">×</button><div class="ph">'+h+'</div><div class="pm">'+msg+'</div><div class="pq" dir="ltr">“'+q[0]+'”</div><div class="pa">'+q[1]+'</div><div class="pw">— '+q[2]+'</div>';
 var conf=document.createElement('div');conf.className='pconf';conf.setAttribute('aria-hidden','true');
 ['🎉','⭐','✨','🎊','🌟','💫'].forEach(function(e,i){for(var j=0;j<2;j++){var s=document.createElement('span');s.textContent=e;s.style.left=(8+((i*2+j)*7.5))+'%';s.style.animationDelay=(j*.12+i*.05)+'s';conf.appendChild(s)}});
 (function(){var pl=function(){var rs=document.getElementById('qagain'),qz=document.getElementById('qz');if(rs&&qz){d.classList.add('inline');qz.insertBefore(d,qz.firstChild)}else{document.body.appendChild(conf);document.body.appendChild(d)}};if(kind==='exam'||kind==='points'){setTimeout(pl,400)}else pl()})();
 var rm=function(){try{d.remove();conf.remove()}catch(e){}};d.querySelector('.px').onclick=rm;setTimeout(rm,kind==='exam'?5200:6500);if(!(kind==='exam'&&window.__lastPct<50))snd();}
window.PRAISE=function(p,s){
 try{tgt(s.xp);
 var kd=Object.keys(s.done||{}).length>Object.keys(p.done||{}).length;
 var ke=JSON.stringify(s.exams||{})!==JSON.stringify(p.exams||{})&&Object.keys(s.exams||{}).length>=Object.keys(p.exams||{}).length&&Object.keys(s.exams||{}).length>0;
 var km=Math.floor((s.xp||0)/TG)>Math.floor((p.xp||0)/TG)&&(s.xp||0)>(p.xp||0);
 if(kd)show('lesson');else if(ke)show('exam');else if(km)show('points',Math.floor(s.xp/TG)*TG);}catch(e){}};
function r(){tgt(st().xp);if(/[?&]praisedemo/.test(location.search))setTimeout(function(){show('points',100)},1200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',r);else r();
})();


/* basmala-on-entry + credit */
(function(){try{
var base='';try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
var p=location.pathname;
function credit(){var f=document.querySelector('.footer');if(!f||f.querySelector('.bsm-credit'))return;var c=document.createElement('div');c.className='bsm-credit';c.setAttribute('style','margin-top:6px;font-size:.8rem;opacity:.75');c.textContent='\u0628\u0633\u0645\u0644\u0629 \u0628\u0635\u0648\u062A \u0645\u0634\u0627\u0631\u064A \u0627\u0644\u0639\u0641\u0627\u0633\u064A - everyayah.com';f.appendChild(c)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',credit);else credit();
if(!/(\/|index\.html|offline\.html|studied\.html|progress\.html|review\.html|exam\.html|exams\.html|glossary\.html|track-[^\/]*\.html|module[^\/]*\.html|lessons\/[^\/]*\.html)$/.test(p))return;
var EV=['pointerdown','touchstart','keydown','click'];
function run(){if(window.__wlcSplash)return;var MAIN=/(\/|index\.html|track-[^\/]*\.html|modules[^\/]*\.html)$/.test(p);var a=new Audio(base+(MAIN?'basmala.mp3':'salawat.mp3'));a.preload='auto';var done=false;
function off(){done=true;EV.forEach(function(t){document.removeEventListener(t,go,true)})}
function go(){if(done)return;var q;try{q=a.play()}catch(e){off();return}if(q&&q.then)q.then(off).catch(function(){});else off()}
function arm(){EV.forEach(function(t){document.addEventListener(t,go,true)})}
var q;try{q=a.play()}catch(e){q=null}
if(q&&q.then){q.then(function(){done=true}).catch(arm)}else if(!q){arm()}}
setTimeout(run,60);
}catch(e){}})();

/* force-download */
(function(){try{
var RX=/\.(pdf|xlsx|mp3|zip|docx)(\?|#|$)/i;
function fix(a){if(!a||a.dataset.dlx)return;var h=a.getAttribute('href')||'';if(!RX.test(h))return;a.dataset.dlx='1';a.setAttribute('download','');if(a.getAttribute('target')==='_blank')a.removeAttribute('target');
if(/\.(pdf|xlsx)(\?|#|$)/i.test(h)&&!a.classList.contains('vw')){var b=document.createElement('a');b.className=a.className.replace(/\bmp3-link\b/,'')+' vw';b.dataset.dlx='1';var u=new URL(h,location.href).href;b.href=/\.xlsx/i.test(h)?'https://docs.google.com/viewer?url='+encodeURIComponent(u):u;b.target='_blank';b.rel='noopener';if(a.getAttribute('dir'))b.setAttribute('dir',a.getAttribute('dir'));b.setAttribute('style',(a.getAttribute('style')||'')+';margin-inline-start:8px');b.textContent='\uD83D\uDC41 \u0641\u062A\u062D';a.parentNode.insertBefore(b,a.nextSibling)}}
function all(r){[].forEach.call((r||document).querySelectorAll('a.pdf-link,a.course-pdf,a.course-audio,a.course-sheet,a.mp3-link,a.mm-link'),fix)}
function go(){all();new MutationObserver(function(m){all()}).observe(document.body,{childList:true,subtree:true})}
if(document.body)go();else addEventListener('DOMContentLoaded',go);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.pdf-link');if(a)fix(a)},true);
}catch(e){}})();

/* alhamdulillah-on-completion (Alafasy, ignores mute, silent on failure) */
(function(){try{
var base='';try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
var last=0,aud=null;
function hamd(){try{var n=Date.now();if(n-last<9000)return;last=n;if(!aud){aud=new Audio(base+'alhamdulillah.mp3');aud.preload='auto'}aud.currentTime=0;var q=aud.play();if(q&&q.catch)q.catch(function(){})}catch(e){}}
window.__hamd=hamd;
function hit(nd){try{if(!nd||nd.nodeType!==1)return false;
if(nd.id==='plfin'||(nd.querySelector&&nd.querySelector('#plfin')))return true;
var s=nd.querySelectorAll?nd.querySelectorAll('div[style*="font-size:64px"]'):[];
for(var i=0;i<s.length;i++){if(/%/.test(s[i].textContent))return true}
if(nd.getAttribute&&/font-size:64px/.test(nd.getAttribute('style')||'')&&/%/.test(nd.textContent))return true}catch(e){}return false}
function start(){try{
new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){if(hit(a[j])){hamd();return}}}}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',function(e){try{var t=e.target;if(t&&t.closest&&(t.closest('#plfin')||t.closest('[data-complete]')))hamd()}catch(x){}},true);
}catch(e){}}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
function cr(){var c=document.querySelector('.bsm-credit');if(c&&c.textContent.indexOf('\u0627\u0644\u062D\u0645\u062F')<0)c.textContent='\u0627\u0644\u0628\u0633\u0645\u0644\u0629 \u0648\u00AB\u0627\u0644\u062D\u0645\u062F \u0644\u0644\u0647 \u0631\u0628 \u0627\u0644\u0639\u0627\u0644\u0645\u064A\u0646\u00BB \u0628\u0635\u0648\u062A \u0645\u0634\u0627\u0631\u064A \u0627\u0644\u0639\u0641\u0627\u0633\u064A - everyayah.com'}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',function(){setTimeout(cr,0)});else setTimeout(cr,0);
}catch(e){}})();

/* alhamdulillah-on-exit (best effort: mobile browsers may block audio once hidden) */
(function(){try{
var base='';try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
var ex=null,fired=0;
var lk=0;['click','pointerdown','touchstart','keydown'].forEach(function(ev){document.addEventListener(ev,function(){lk=Date.now()},true)});
function go(){try{var n=Date.now();if(n-lk<3000)return;if(n-fired<4000)return;fired=n;if(!ex){ex=new Audio(base+'alhamdulillah.mp3')}ex.currentTime=0;var q=ex.play();if(q&&q.catch)q.catch(function(){})}catch(e){}}
function pre(){try{if(!ex){ex=new Audio(base+'alhamdulillah.mp3');ex.preload='auto';ex.load()}}catch(e){}}
setTimeout(pre,1500);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')go()});
}catch(e){}})();

/* salawat on PDF open/download and external links (plays on the click itself, never blocks navigation) */
(function(){try{
var base='';try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
var a=null,t0=0;
function sal(){try{var n=Date.now();if(n-t0<1500)return;t0=n;if(!a){a=new Audio(base+'salawat.mp3');a.preload='auto'}a.currentTime=0;var q=a.play();if(q&&q.catch)q.catch(function(){})}catch(e){}}
document.addEventListener('click',function(e){try{var l=e.target&&e.target.closest&&e.target.closest('a[href]');if(!l)return;var h=l.getAttribute('href')||'';if(/^(#|javascript:|mailto:|tel:)/i.test(h))return;var u=new URL(l.href,location.href);
var ext=u.origin!==location.origin;var file=/\.(pdf|xlsx|zip)(\?|#|$)/i.test(u.pathname)||/viewer|docs\.google\.com/.test(u.href);
if(ext||file)sal()}catch(x){}},true);
function cr(){var f=document.querySelector('.footer');if(!f||f.querySelector('.sal-credit'))return;var c=document.createElement('div');c.className='sal-credit';c.setAttribute('style','margin-top:4px;font-size:.8rem;opacity:.75');c.textContent='\u0627\u0644\u0635\u0644\u0627\u0629 \u0639\u0644\u0649 \u0627\u0644\u0646\u0628\u064A - archive.org';f.appendChild(c)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',function(){setTimeout(cr,50)});else setTimeout(cr,50);
}catch(e){}})();

/* alhamdulillah on return to home (flag survives the navigation; home page plays it instead of the basmala) */
(function(){try{
var base='';try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
var root=new URL(base+'../',location.href).pathname;
function isHome(p){return p===root||p===root+'index.html'}
var onHome=isHome(location.pathname);
if(onHome){var fl=null;try{fl=sessionStorage.getItem('hamdHome');sessionStorage.removeItem('hamdHome')}catch(e){/* storage blocked or full: keep going without saving */}
if(fl&&Date.now()-(+fl)<15000){window.__wlcSplash=true;var go=function(){try{var a=new Audio(base+'alhamdulillah.mp3');var q=a.play();if(q&&q.catch)q.catch(function(){arm()})}catch(e){}};
var EVS=['pointerdown','touchstart','keydown','click'],armed=false;
function arm(){if(armed)return;armed=true;var f=function(){EVS.forEach(function(t){document.removeEventListener(t,f,true)});try{new Audio(base+'alhamdulillah.mp3').play().catch(function(){})}catch(e){}};EVS.forEach(function(t){document.addEventListener(t,f,true)})}
go()}}
else document.addEventListener('click',function(e){try{var l=e.target&&e.target.closest&&e.target.closest('a[href]');if(!l)return;var u=new URL(l.href,location.href);if(u.origin===location.origin&&isHome(u.pathname)&&!l.hasAttribute('download')&&l.target!=='_blank'){try{sessionStorage.setItem('hamdHome',String(Date.now()))}catch(x){/* storage blocked or full: keep going without saving */}}}catch(x){}},true);
}catch(e){}})();

/* clip queue guard: our four clips never overlap; a clip requested while another plays is skipped (basmala->salawat chains run on 'ended') */
(function(){try{var P=HTMLMediaElement.prototype,op=P.play,cur=null;
P.play=function(){try{var s=this.currentSrc||this.src||'';if(!/\/(praise-\d+|basmala|salawat|alhamdulillah|welcome-\d)\.mp3/.test(s)&&!this.__nc){var V=window.__voices=window.__voices||[];if(V.indexOf(this)<0)V.push(this);V.forEach(function(x){if(x!==this&&!x.paused){try{x.pause()}catch(e){}}},this);try{[].forEach.call(document.querySelectorAll('audio'),function(x){if(x!==this&&!x.paused)try{x.pause()}catch(e){}},this)}catch(e){}}if(/\/praise-\d+\.mp3/.test(s)){var LC=window.__lastClip;if((cur&&!cur.ended&&!cur.paused&&cur.currentTime>0)||(LC&&Date.now()-LC.t<1200)||(window.__praiseCur&&window.__praiseCur!==this&&!window.__praiseCur.ended&&!window.__praiseCur.paused)){return Promise.resolve()}window.__praiseCur=this}if(/\/(basmala|salawat|alhamdulillah)\.mp3/.test(s)){
if(cur&&cur!==this&&!cur.ended&&!cur.paused&&cur.currentTime>0){return Promise.resolve()}
var nm=(s.match(/\/(basmala|salawat|alhamdulillah)\.mp3/)||[])[1],L=window.__lastClip;
if(nm==='alhamdulillah'&&L&&(L.n==='basmala'||L.n==='salawat')&&Date.now()-L.t<8000){return Promise.resolve()}
window.__lastClip={n:nm,t:Date.now()};if(!this.__lt){this.__lt=1;this.addEventListener('ended',function(){window.__lastClip={n:nm,t:Date.now()}})}
cur=this;if(/\/(basmala|alhamdulillah)\.mp3/.test(s)&&!this.__ch&&!this.__nc){this.__ch=1;var base=s.replace(/[^\/]*$/,'');this.addEventListener('ended',function(){try{var z=new Audio(base+'salawat.mp3');var q=z.play();if(q&&q.catch)q.catch(function(){})}catch(e){}})}}}catch(e){}return op.apply(this,arguments)}}catch(e){}})();

/* deep search: card-level passages (lesson text, examples, questions, answers), shown under the normal results */
(function(){try{
var base='';try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
var root=base.replace(/assets\/$/,'');
function norm(s){s=String(s||'').toLowerCase().replace(/[\u064b-\u0652\u0670\u0640]/g,'');return s.replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647')}
function toks(q){return norm(q).split(/[^a-z0-9\u0600-\u06ff]+/).filter(function(w){return w.length>1}).map(function(w){return w.length>3&&w.indexOf('\u0627\u0644')===0?w.slice(2):w})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var LT={learn:'\u0634\u0631\u062D',mc:'\u0633\u0624\u0627\u0644',tf:'\u0635\u062D/\u063A\u0644\u0637',recall:'\u062A\u0630\u0643\u0651\u0631',write:'\u0643\u062A\u0627\u0628\u0629'};
var TW={learn:1,mc:.85,tf:.8,recall:.7,write:.7};
var data={},loaded={},loading=false,ready=false;
function scopeK(){var f=location.pathname.split('/').pop()||'index.html',m=f.match(/^track-(.+)\.html$/);if(m)return m[1]==='mythology'?'myth':m[1];if(/^modules?-tefl/.test(f))return 'tefl';if(/\/lessons\//.test(location.pathname))return f.replace('.html','').split('-')[0];return null}
function add(src,ok,no){var s=document.createElement('script');s.src=base+src;s.onload=ok;s.onerror=no;document.head.appendChild(s)}
function load(cb){if(ready)return cb();if(loading){setTimeout(function(){load(cb)},150);return}loading=true;
add('deep-meta.js',function(){var K=window.DEEP_KEYS||[],SK=scopeK(),need=(SK&&K.indexOf(SK)>-1)?[SK]:K,left=need.length;if(!left){loading=false;ready=true;return cb()}
need.forEach(function(k){add('deep-'+k+'.js',function(){if(--left===0){need.forEach(function(x){var d=(window.DEEP||{})[x];if(d){d.P.forEach(function(p){p.n=norm(p.x);p.nh=norm(p.h)});data[x]=d}});ready=true;loading=false;cb()}},function(){if(--left===0){ready=true;loading=false;cb()}})})},function(){loading=false;ready=true;cb()})}
function find(q){var ts=toks(q);if(!ts.length)return [];var nq=norm(q).replace(/\s+/g,' ').trim(),out=[],need=Math.max(1,Math.ceil(ts.length*.6));
Object.keys(data).forEach(function(k){var d=data[k];d.P.forEach(function(p){var hit=0,sc=0;for(var i=0;i<ts.length;i++){var pos=p.n.indexOf(ts[i]);if(pos>-1){hit++;sc+=3;if(pos<40)sc+=1;if(p.nh.indexOf(ts[i])>-1)sc+=1.5;if(p.n.indexOf(ts[i],pos+1)>-1)sc+=.5}else if(d.T[p.i]&&norm(d.T[p.i]).indexOf(ts[i])>-1){hit++;sc+=1.5}}
if(hit<need)return;if(hit===ts.length)sc+=4;if(ts.length>1&&p.n.indexOf(nq)>-1)sc+=8;sc*=TW[p.t]||.8;if(hit<ts.length)sc*=.4;out.push({p:p,s:sc,T:d.T[p.i]})})});
out.sort(function(a,b){return b.s-a.s});var per={},res=[];for(var i=0;i<out.length&&res.length<8;i++){var o=out[i];per[o.p.i]=(per[o.p.i]||0)+1;if(per[o.p.i]<=2)res.push(o)}return {ts:ts,res:res,total:out.length}}
function snippet(p,ts){var n=p.n,x=p.x,pos=-1;for(var i=0;i<ts.length;i++){var q=n.indexOf(ts[i]);if(q>-1&&(pos<0||q<pos))pos=q}if(pos<0)pos=0;var a=Math.max(0,pos-45),b=Math.min(x.length,a+170);a=Math.max(0,Math.min(a,b-170));
var seg=x.slice(a,b),nseg=n.slice(a,b),marks=[];ts.forEach(function(t){var from=0,q;while((q=nseg.indexOf(t,from))>-1){marks.push([q,q+t.length]);from=q+t.length}});marks.sort(function(u,v){return u[0]-v[0]});var h='',last=0;marks.forEach(function(m){if(m[0]<last)return;h+=esc(seg.slice(last,m[0]))+'<mark>'+esc(seg.slice(m[0],m[1]))+'</mark>';last=m[1]});h+=esc(seg.slice(last));return (a?'\u2026 ':'')+h+(b<x.length?' \u2026':'')}
var wrap,inp,box,busy=false,cur='';
function render(){var q=inp.value.trim();cur=q;var old=box.querySelector('#srdeep');if(old)old.remove();if(!q||q.length<2)return;
load(function(){if(inp.value.trim()!==q)return;var r=find(q);var old2=box.querySelector('#srdeep');if(old2)old2.remove();if(!r.res.length)return;
var h='<div id="srdeep"><div class="sr-h">\u062C\u0648\u0647 \u0627\u0644\u062F\u0631\u0648\u0633 \u2022 \u0646\u062A\u0627\u064A\u062C \u0628\u0627\u0644\u062A\u0641\u0627\u0635\u064A\u0644'+(r.total>r.res.length?' ('+r.total+')':'')+'</div>';
r.res.forEach(function(o){var p=o.p;h+='<a class="sr-it sr-deep" href="'+root+'lessons/'+p.i+'.html#s='+p.s+'&q='+encodeURIComponent(r.ts.join(' '))+'"><b>'+esc(o.T||p.i)+'</b><span class="sr-k">'+(p.h?esc(p.h)+' \u00B7 ':'')+(LT[p.t]||'')+'</span><small>'+snippet(p,r.ts)+'</small></a>'});
h+='</div>';busy=true;var em=box.querySelector('.sr-empty');if(em&&em.textContent.indexOf('\u0645\u0641\u064A\u0634')>-1)em.remove();var hs=[].slice.call(box.querySelectorAll('.sr-h')).filter(function(e){return e.textContent.indexOf('\u0645\u0631\u062A\u0628\u0637\u0629')>-1})[0];if(hs)hs.insertAdjacentHTML('beforebegin',h);else box.insertAdjacentHTML('beforeend',h);box.style.display='block';busy=false})}
function init(){inp=document.getElementById('srq');box=document.getElementById('srbox');if(!inp||!box||inp.__deep)return false;inp.__deep=1;
var t;inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(render,120)});inp.addEventListener('focus',function(){load(function(){})});
new MutationObserver(function(){if(busy)return;if(inp.value.trim()&&!box.querySelector('#srdeep'))render()}).observe(box,{childList:true});
var st=document.createElement('style');st.textContent='.sr-deep mark{background:#fff1a8;color:inherit;border-radius:3px;padding:0 1px}.sr-deep small{display:block;line-height:1.7;white-space:normal}';document.head.appendChild(st);return true}
var tries=0,iv=setInterval(function(){if(init()||++tries>40)clearInterval(iv)},250);
}catch(e){}})();

/* jump-to-match: highlight search words inside the opened lesson card */
(function(){try{var m=location.hash.match(/[#&]q=([^&]+)/);if(!m||!/\/lessons\//.test(location.pathname))return;
var q=decodeURIComponent(m[1]);
function norm(s){s=String(s||'').toLowerCase().replace(/[\u064b-\u0652\u0670\u0640]/g,'');return s.replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647')}
var ts=norm(q).split(/[^a-z0-9\u0600-\u06ff]+/).filter(function(w){return w.length>1}).map(function(w){return w.length>3&&w.indexOf('\u0627\u0644')===0?w.slice(2):w});if(!ts.length)return;
var busy=false,done=0;
function run(){if(busy)return;var P=document.getElementById('player');if(!P)return;busy=true;
try{var w=document.createTreeWalker(P,NodeFilter.SHOW_TEXT,null),nodes=[],n;while(n=w.nextNode()){if(n.parentNode.closest&&n.parentNode.closest('mark.srhit,button,script,style'))continue;nodes.push(n)}
var first=null;nodes.forEach(function(n){var t=n.nodeValue,nt=norm(t);if(nt.length!==t.length)return;var marks=[];ts.forEach(function(x){var f=0,i;while((i=nt.indexOf(x,f))>-1){marks.push([i,i+x.length]);f=i+x.length}});if(!marks.length)return;marks.sort(function(a,b){return a[0]-b[0]});var fr=document.createDocumentFragment(),last=0;marks.forEach(function(k){if(k[0]<last)return;fr.appendChild(document.createTextNode(t.slice(last,k[0])));var el=document.createElement('mark');el.className='srhit';el.setAttribute('style','background:#fff1a8;color:inherit;border-radius:3px;padding:0 1px');el.textContent=t.slice(k[0],k[1]);fr.appendChild(el);if(!first)first=el;last=k[1]});fr.appendChild(document.createTextNode(t.slice(last)));n.parentNode.replaceChild(fr,n)});
if(first){done=1;first.scrollIntoView({block:'center',behavior:'smooth'})}}catch(e){}
busy=false}
var mo=new MutationObserver(function(){if(!done&&!busy)setTimeout(run,60)});
function start(){var P=document.getElementById('player');if(!P){setTimeout(start,200);return}mo.observe(P,{childList:true,subtree:true});run();setTimeout(function(){mo.disconnect()},8000)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
}catch(e){}})();

/* header: collapse on scroll down, return on scroll up; quick exit button in the home header */
(function(){try{
var tb=null,last=0,tk=false;
function init(){tb=document.querySelector('.topbar');if(!tb)return;last=window.pageYOffset||0;
addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){tk=false;var y=window.pageYOffset||0,d=y-last;
if(y<24){tb.classList.remove('tb-hide');last=y}else if(d>2){tb.classList.add('tb-hide');last=y}else if(d<-60){tb.classList.remove('tb-hide');last=y}})},{passive:true});}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',function(){setTimeout(init,200)});else setTimeout(init,200);
}catch(e){}})();

/* font/zoom settings: A- / A+ / reset on the home page, remembered, applied on every page */
(function(){try{
var K=lsk('site_zoom'),z=Math.min(1.4,parseFloat(localStorage.getItem(K))||1);
function ap(){document.documentElement.style.zoom=z===1?'':String(z)}
ap();
function init(){var p=location.pathname,home=/\/(index\.html)?$/.test(p)&&!/\/lessons\//.test(p);
var tb=document.querySelector('.topbar .wrap');if(!tb||document.getElementById('zbtn'))return;
var b=document.createElement('button');b.id='zbtn';b.type='button';b.textContent='\u2699\uFE0F Aa';b.className='pill';b.setAttribute('aria-label','\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A');
b.setAttribute('style','white-space:nowrap;flex:none;cursor:pointer;font:inherit;font-weight:800;font-size:.9rem');
var pn=document.createElement('div');pn.id='zpanel';pn.hidden=true;
pn.setAttribute('style','flex:1 1 100%;order:9;display:none;gap:8px;align-items:center;justify-content:center;padding:8px 0;flex-wrap:wrap');
function mk(t,f){var x=document.createElement('button');x.type='button';x.textContent=t;x.setAttribute('style','min-width:56px;padding:8px 14px;border-radius:12px;border:2px solid #e0eaf2;background:#fff;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer');x.addEventListener('click',function(){f();z=Math.round(Math.max(.8,Math.min(1.4,z))*100)/100;try{localStorage.setItem(K,String(z))}catch(e){/* storage blocked or full: keep going without saving */}ap();lb.textContent=Math.round(z*100)+'%'});return x}
var lb=document.createElement('span');lb.style.cssText='font-weight:800;min-width:48px;text-align:center';lb.textContent=Math.round(z*100)+'%';
pn.appendChild(mk('A\u2212',function(){z-=.1}));pn.appendChild(lb);pn.appendChild(mk('A+',function(){z+=.1}));pn.appendChild(mk('\u21BA \u0627\u0644\u0623\u0635\u0644',function(){z=1}));
b.addEventListener('click',function(){var o=pn.style.display==='none';pn.style.display=o?'flex':'none'});
var st=document.querySelector('.topbar .stats');(st||tb).appendChild(b);tb.appendChild(pn)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',function(){setTimeout(init,220)});else setTimeout(init,220);
}catch(e){}})();

/* salawat loop: while no audio is playing (lesson audio, clips or page with no audio), play the short salawat every 60 seconds. Lesson audio that is playing is never interrupted. Goes through the single clip queue. */
(function(){try{if(window.__salLoop)return;window.__salLoop=1;
var P=HTMLMediaElement.prototype,prev=P.play,on=[],base='';
try{var sc=[].slice.call(document.scripts).filter(function(x){return /assets\/app\.js/.test(x.src)})[0];base=sc.src.replace(/app\.js.*$/,'')}catch(e){}
if(!base)return;
function rm(e){var i=on.indexOf(e);if(i>-1)on.splice(i,1)}
function add(e){if(on.indexOf(e)<0)on.push(e)}
P.play=function(){var e=this;try{if(!e.__sl){e.__sl=1;['pause','ended','emptied','error'].forEach(function(n){e.addEventListener(n,function(){rm(e)})});['playing'].forEach(function(n){e.addEventListener(n,function(){add(e)})})}}catch(x){}return prev.apply(this,arguments)};
function busy(){for(var i=on.length-1;i>=0;i--){var e=on[i];if(!e||e.paused||e.ended)on.splice(i,1)}return on.length>0}
var z=null;
setInterval(function(){try{if(document.visibilityState==='hidden')return;if(busy())return;if(!z){z=new Audio(base+'salawat.mp3');z.preload='auto'}z.currentTime=0;var q=z.play();if(q&&q.catch)q.catch(function(){})}catch(e){}},60000);
}catch(e){}})();

/*hl3*/ (function(){ try{ var a=document.querySelector('.topbar .logo'); if(!a||a.dataset.hl) return; var im=a.querySelector('img'); var src=im?im.getAttribute('src'):''; if(!src){var sc0=[...document.scripts].find(function(x){return /assets\/app\.js/.test(x.src)}); src=(sc0?sc0.src.replace(/app\.js.*$/,''):'assets/')+'icons/lit2-128.png';} a.dataset.hl='1';
  a.innerHTML='<span class="hl-t hl-l">Azhar English</span><img class="hl-i" src="'+src.replace(/icons\/[^\/]*$/,'icons/logo-header.png')+'" alt="" width="128" height="128"><span class="hl-t hl-r">For You</span>';
  var l=document.createElement('link'); l.rel='stylesheet'; var sc=[...document.scripts].find(function(x){return /assets\/app\.js/.test(x.src)}); l.href=(sc?sc.src.replace(/app\.js.*$/,''):'assets/')+'header.css?v=hl6'; document.head.appendChild(l); }catch(e){} })();
/*ui-v4*/
/* ============================================================
   Azhar English for Yasser — UI v4 behaviour layer  (2026-11-29)
   One entry point: loads ui-v4.css last, then does 4 small,
   reversible DOM fixes. Every block is wrapped in try/catch, so a
   failure in one never blocks the others or the page.
   Add with ONE line at the end of the page templates:
     <script src="assets/ui-v4.js" defer></script>
   (or append this file's contents to the end of assets/app.js)
   ============================================================ */
(function () {
  'use strict';
  var V = '4c';
  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/ui-v4\.js/.test(x.src) || /assets\/app\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/(ui-v4|app)\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  /* 1 ─ load the stylesheet LAST so it beats header.css (injected at runtime) */
  function loadCSS() {
    return; /* folded into ui.css */
    var l = document.createElement('link');
    l.id = 'ui-v4-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui-v4.css?v=' + V;
    document.head.appendChild(l);
  }

  /* 2 ─ header logo image is empty on exam.html (src="") → restore it */
  function fixLogo() {
    var img = document.querySelector('header.topbar .hl-i');
    if (img && !img.getAttribute('src')) img.setAttribute('src', B + 'icons/lit2-128.png');
  }

  /* 4 ─ bidi: keep Latin runs in Arabic headings as one LTR unit,
         so "الأفعال الشاذة (Irregular Verbs)" stops breaking as
         "(Irregular" / "Verbs)" and the colon lands correctly. */
  function esc(t) { return t.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function isolate(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|BDI|TEXTAREA|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('.en,bdi')) return NodeFilter.FILTER_REJECT;
        return /[A-Za-z]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var t = node.nodeValue, out = '', last = 0, m;
      var re = /\(([A-Za-z][^()]{0,60})\)|([A-Za-z][A-Za-z0-9'\u2019\-]*(?:[ ,&\/\-]+[A-Za-z0-9'\u2019\-]+)*)/g;
      while ((m = re.exec(t))) {
        out += esc(t.slice(last, m.index));
        if (m[1] !== undefined) out += '<bdi class="nowrap">(' + esc(m[1]) + ')</bdi>';
        else out += '<bdi>' + esc(m[2]) + '</bdi>';
        last = m.index + m[0].length;
      }
      if (!last) return;
      out += esc(t.slice(last));
      var span = document.createElement('span');
      span.className = 'v4-bi';
      span.innerHTML = out;
      node.parentNode.replaceChild(span, node);
    });
  }
  function bidi() {
    var sel = ['h1', 'h2', '.course-h', '.node-label', '.lesson-head h1', '.card h2', '.plan-card h3', '.lesson-head .tags'];
    document.querySelectorAll(sel.join(',')).forEach(function (el) {
      try { isolate(el); } catch (e) {}
    });
  }

  /* 5 ─ lesson resources: 9 ragged "حمّل / فتح" boxes → one aligned list.
         Each download keeps its href and label; its "فتح" button moves
         to the end of the same row. Nothing is removed or reordered. */
  function resources() {
    var head = document.getElementById('lhead');
    if (!head) return;
    var kids = [].slice.call(head.children).filter(function (el) {
      return el.tagName === 'A' && el.classList.contains('pdf-link');
    });
    if (kids.length < 3) return;
    var list = document.createElement('div');
    list.className = 'res-list';
    kids.forEach(function (a) {
      if (a.classList.contains('vw')) return;
      var row = document.createElement('div');
      row.className = 'res-row';
      var lbl = document.createElement('a');
      lbl.className = 'rl';
      lbl.href = a.getAttribute('href') || '#';
      if (a.hasAttribute('download')) lbl.setAttribute('download', '');
      if (a.getAttribute('target')) lbl.setAttribute('target', a.getAttribute('target'));
      if (a.getAttribute('rel')) lbl.setAttribute('rel', a.getAttribute('rel'));
      lbl.innerHTML = a.innerHTML;
      row.appendChild(lbl);
      var nxt = a.nextElementSibling;
      if (nxt && nxt.tagName === 'A' && nxt.classList.contains('vw')) {
        var vw = document.createElement('a');
        vw.className = 'vw';
        vw.href = nxt.getAttribute('href') || '#';
        if (nxt.getAttribute('target')) vw.setAttribute('target', nxt.getAttribute('target'));
        if (nxt.getAttribute('rel')) vw.setAttribute('rel', nxt.getAttribute('rel'));
        vw.textContent = 'فتح';
        row.appendChild(vw);
        head.removeChild(nxt);
      }
      list.appendChild(row);
      head.removeChild(a);
    });
    var anchor = head.querySelector('.tags');
    if (anchor && anchor.nextSibling) head.insertBefore(list, anchor.nextSibling);
    else head.appendChild(list);
  }

  function boot() {
    try { loadCSS(); } catch (e) {}
    try { fixLogo(); } catch (e) {}
    try { bidi(); } catch (e) {}
    try { resources(); } catch (e) {}
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/*ui-v4-courserow*/ (function(){ function fix(){ try{ document.querySelectorAll('a.vw').forEach(function(v){ var a=v.previousElementSibling; if(!a||!a.classList.contains('pdf-link')||v.closest('.res-row')||v.closest('#lhead')) return; var row=document.createElement('div'); row.className='res-row'; a.parentNode.insertBefore(row,a); a.classList.add('rl'); a.removeAttribute('style'); v.removeAttribute('style'); row.appendChild(a); row.appendChild(v); }); }catch(e){} }
  [300,900,2000,4000].forEach(function(t){ setTimeout(fix,t); }); })();

/*calm-sounds*/ (function(){ try{ var P=HTMLMediaElement.prototype, op=P.play, VOL=0.45, FADE=1800;
 P.play=function(){ var e=this, s=''; try{ s=e.currentSrc||e.src||''; }catch(x){}
  if(/\/(basmala|salawat|alhamdulillah|welcome-\d)\.mp3/.test(s)){
   try{ if(e.__cf){clearInterval(e.__cf);} e.volume=0; var t0=Date.now();
    e.__cf=setInterval(function(){ var k=Math.min(1,(Date.now()-t0)/FADE); try{ e.volume=VOL*k*k*(3-2*k); }catch(x){} if(k>=1||e.paused||e.ended){ clearInterval(e.__cf); try{ if(!e.paused&&!e.ended)e.volume=VOL; }catch(x){} } },40);
   }catch(x){}
  }
  return op.apply(this,arguments); };
 }catch(e){} })();

/*ui-v5*/
/* ============================================================
   Azhar English for Yasser — UI v5 behaviour layer (2026-11-29)
   Adds ui-v5.css after ui-v4.css and flags the quiz view.
   Load with ONE line after ui-v4.js:
     <script src="assets/ui-v5.js" defer></script>
   ============================================================ */
(function () {
  'use strict';
  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/ui-v[0-9]\.js/.test(x.src) || /assets\/app\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/ui-v[0-9]\.js.*$/, '').replace(/app\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  function css() {
    return; /* folded into ui.css */
    var l = document.createElement('link');
    l.id = 'ui-v5-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui-v5.css?v=5e';
    document.head.appendChild(l);
  }

  /* a quiz is on screen → let the header scroll away so the question
     gets the whole viewport (the header itself is untouched) */
  function quizMode() {
    var on = false;
    function check() {
      var now = !!document.querySelector('.pl-card, .pl-q');
      if (now !== on) { on = now; document.body.classList.toggle('v5-quiz', now); }
    }
    check();
    try {
      new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  function boot() {
    try { css(); } catch (e) {}
    try { quizMode(); } catch (e) {}
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/*ui-v6*/
/* ============================================================
   Azhar English for Yasser — UI v6 behaviour (2026-11-29)
   1. loads ui-v6.css last
   2. checks splash-mark.png exists (falls back to the old tile)
   3. keeps the splash short: closes itself after 9s unless tapped
      (the app's own 45s timer stays as a last resort)
   Load with one line after ui-v5.js:
     <script src="assets/ui-v6.js" defer></script>
   ============================================================ */
(function () {
  'use strict';
  var KEEP_MS = 9000;

  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/ui-v[0-9]\.js/.test(x.src) || /assets\/app\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/ui-v[0-9]\.js.*$/, '').replace(/app\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  function css() {
    return; /* folded into ui.css */
    var l = document.createElement('link');
    l.id = 'ui-v6-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui-v6.css?v=6';
    document.head.appendChild(l);
  }

  /* app.js builds the splash on load, so wait for it */
  function onSplash(fn) {
    var tries = 0;
    (function look() {
      var w = document.getElementById('wlc');
      if (w) { fn(w); return; }
      if (++tries > 60) return;
      setTimeout(look, 100);
    })();
  }

  function checkMark(w) {
    var img = new Image();
    img.onerror = function () { w.classList.add('v6-no-mark'); };
    img.src = B + 'splash-mark.png?v=6';
  }

  function keepShort(w) {
    var t0 = Date.now();
    (function watch() {
      if (!document.body.contains(w)) return;
      if (Date.now() - t0 > KEEP_MS) {
        var btn = w.querySelector('button');
        if (btn) btn.click(); else w.click();
        return;
      }
      setTimeout(watch, 400);
    })();
  }

  function boot() {
    try { css(); } catch (e) {}
    onSplash(function (w) {
      try { checkMark(w); } catch (e) {}
      try { keepShort(w); } catch (e) {}
    });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/*ui-v7*/
/* ============================================================
   Azhar English for Yasser — UI v7 behaviour (2026-11-29)
   1. loads ui-v7.css last
   2. rebuilds every resource row as:  title · [معاينة] · [⬇ download]
      — the row itself no longer downloads, the purple icon button does
      — "فتح" becomes "معاينة" everywhere it appears
   Load with one line after ui-v6.js:
     <script src="assets/ui-v7.js" defer></script>
   ============================================================ */
(function () {
  'use strict';

  var DL = '<svg class="v7-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v10.6"/><path d="M7.7 9.9 12 14.2l4.3-4.3"/><path d="M4.6 19h14.8"/></svg>';
  var EYE = '<svg class="v7-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.4 12S6 5.7 12 5.7 21.6 12 21.6 12 18 18.3 12 18.3 2.4 12 2.4 12Z"/><circle cx="12" cy="12" r="2.7"/></svg>';

  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/(ui-v[0-9]|app)\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/ui-v[0-9]\.js.*$/, '').replace(/app\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  function css() {
    return; /* folded into ui.css */
    var l = document.createElement('link');
    l.id = 'ui-v7-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui-v7.css?v=75';
    document.head.appendChild(l);
  }

  function preview(a) {
    if (a.dataset.v7) return;
    a.classList.add('pv');
    a.innerHTML = EYE + '<span>معاينة</span>';
    a.setAttribute('aria-label', 'معاينة');
    a.setAttribute('title', 'معاينة');
    a.dataset.v7 = '1';
  }

  function build(row) {
    if (!row || row.dataset.v7) return;
    var lbl = row.querySelector('a.rl') || row.querySelector('a.pdf-link');
    if (!lbl) return;

    var t = document.createElement('span');
    t.className = 'rl-t';
    t.innerHTML = lbl.innerHTML;
    if (lbl.getAttribute('dir')) t.setAttribute('dir', lbl.getAttribute('dir'));

    var dl = document.createElement('a');
    dl.className = 'dl';
    dl.href = lbl.getAttribute('href') || '#';
    dl.setAttribute('download', '');
    dl.setAttribute('rel', 'noopener');
    dl.setAttribute('aria-label', 'تحميل');
    dl.setAttribute('title', 'تحميل');
    dl.innerHTML = DL;

    var pv = row.querySelector('a.vw');
    if (!pv && /\.mp3(\?|#|$)/i.test(lbl.getAttribute('href') || '')) pv = makePreview(lbl);
    lbl.parentNode.replaceChild(t, lbl);

    if (pv) preview(pv);

    row.appendChild(dl);          /* last in DOM = leftmost in RTL */
    row.dataset.v7 = '1';
  }

  var FILE_RX = /\.(pdf|xlsx|docx|pptx|zip|rar|mp3|m4a|wav|ogg|png|jpe?g|webp)(\?|#|$)/i;
  function isFile(a) {
    var h = a.getAttribute('href') || '';
    return a.hasAttribute('download') || FILE_RX.test(h);
  }
  function makePreview(a) {
    var h = a.getAttribute('href') || '';
    if (!h) return null;
    var v = document.createElement('a');
    v.className = 'vw';
    v.href = /\.xlsx/i.test(h) ? 'https://docs.google.com/viewer?url=' + encodeURIComponent(new URL(h, location.href).href) : h;
    if (a.classList.contains('mp3-link') || /\.mp3(\?|#|$)/i.test(h)) {
      /* audio-only preview, played inside the page (Omar 10:28) */
      v.href = '#'; v.setAttribute('role', 'button'); v.dataset.mp3 = h;
      v.addEventListener('click', function (e) {
        e.preventDefault();
        var row = v.closest('.res-row'), box = row && row.nextElementSibling;
        if (box && box.classList.contains('pv-audio')) { var au0 = box.querySelector('audio'); if (au0) au0.pause(); box.remove(); return; }
        [].forEach.call(document.querySelectorAll('audio'), function (x) { try { x.pause(); } catch (er) {} });
        box = document.createElement('div'); box.className = 'pv-audio'; box.setAttribute('dir', 'ltr');
        var au = document.createElement('audio'); au.preload = 'metadata'; au.src = v.dataset.mp3;
        function fm(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
        box.innerHTML = '<div class="pa-top"><button type="button" class="pa-play" aria-label="تشغيل">\u25B6\uFE0E</button><button type="button" class="pa-b" data-d="-10" aria-label="رجوع 10 ثواني">\u202A-10\u202C</button><button type="button" class="pa-b" data-d="10" aria-label="تقدم 10 ثواني">+10</button><span class="pa-time">0:00 / 0:00</span></div><input class="pa-seek" type="range" min="0" max="1000" value="0" aria-label="تقديم وترجيع"><div class="pa-sp"></div>';
        box.appendChild(au);
        var pl = box.querySelector('.pa-play'), sk = box.querySelector('.pa-seek'), tm = box.querySelector('.pa-time'), sp = box.querySelector('.pa-sp'), drag = false;
        [0.5, 0.8, 1, 1.5, 2].forEach(function (r) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'pa-s' + (r === 1 ? ' on' : ''); b.textContent = r + '\u00D7';
          b.addEventListener('click', function () { au.playbackRate = r; [].forEach.call(sp.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); });
          sp.appendChild(b);
        });
        pl.addEventListener('click', function () { if (au.paused) au.play().catch(function () {}); else au.pause(); });
        [].forEach.call(box.querySelectorAll('.pa-b'), function (b) { b.addEventListener('click', function () { au.currentTime = Math.max(0, Math.min(au.duration || 1e9, au.currentTime + (+b.dataset.d))); }); });
        au.addEventListener('play', function () { pl.textContent = '\u275A\u275A'; pl.setAttribute('aria-label', 'إيقاف مؤقت'); });
        au.addEventListener('pause', function () { pl.textContent = '\u25B6\uFE0E'; pl.setAttribute('aria-label', 'تشغيل'); });
        function upd() { if (!drag && au.duration) sk.value = Math.round(au.currentTime / au.duration * 1000); tm.textContent = fm(au.currentTime) + ' / ' + fm(au.duration); }
        au.addEventListener('timeupdate', upd); au.addEventListener('loadedmetadata', upd);
        sk.addEventListener('input', function () { drag = true; if (au.duration) { au.currentTime = sk.value / 1000 * au.duration; } });
        sk.addEventListener('change', function () { drag = false; });
        row.parentNode.insertBefore(box, row.nextSibling);
        au.play().catch(function () {});
      });
      a.parentNode.insertBefore(v, a.nextSibling);
      return v;
    }
    v.setAttribute('target', '_blank');
    v.setAttribute('rel', 'noopener');
    a.parentNode.insertBefore(v, a.nextSibling);
    return v;
  }

  function run() {
    /* rows already built by app.js / ui-v4.js */
    [].forEach.call(document.querySelectorAll('.res-row'), build);

    /* a file link that never got a row (pages with few resources, extras pages) */
    [].forEach.call(document.querySelectorAll('a.pdf-link'), function (a) {
      if (a.closest('.res-row') || a.dataset.v7) return;
      if (!isFile(a)) return;                       /* "رجوع للكورس" stays a plain link */
      var v = a.nextElementSibling;
      if (!v || v.tagName !== 'A' || !v.classList.contains('vw')) v = makePreview(a);
      if (!v) return;
      var row = document.createElement('div');
      row.className = 'res-row';
      a.parentNode.insertBefore(row, a);
      a.classList.add('rl');
      a.removeAttribute('style');
      v.removeAttribute('style');
      row.appendChild(a);
      row.appendChild(v);
      build(row);
    });

    [].forEach.call(document.querySelectorAll('button.pdf-link'), function (b) {
      if (b.closest('.res-row') || b.dataset.v7) return;
      var row = document.createElement('div');
      row.className = 'res-row';
      b.parentNode.insertBefore(row, b);
      var t = document.createElement('span');
      t.className = 'rl-t';
      t.textContent = 'الدرس أوفلاين';
      b.removeAttribute('style');
      b.classList.add('dlx');
      row.appendChild(t);
      row.appendChild(b);
      row.dataset.v7 = '1';
    });

    [].forEach.call(document.querySelectorAll('.res-row .appendix, .res-row details.mm'), function (d) {
      var row = d.closest('.res-row');
      if (row && row.parentNode) row.parentNode.insertBefore(d, row.nextSibling);
    });

    /* any preview link still standing on its own */
    [].forEach.call(document.querySelectorAll('a.vw'), preview);
  }

  function boot() {
    try { css(); } catch (e) {}
    run();
    [400, 900, 1600, 2600, 4200, 6500].forEach(function (t) {
      setTimeout(function () { try { run(); } catch (e) {} }, t);
    });
    try {
      var tm = null;
      new MutationObserver(function () {
        clearTimeout(tm);
        tm = setTimeout(function () { try { run(); } catch (e) {} }, 120);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/*ui-v9*/
/* ============================================================
   Azhar English for Yasser — UI v9 behaviour (2026-11-29)
   1. loads ui-v9.css last (v8 is superseded)
   2. runs the entrance: fade + 8px rise, staggered 40ms, capped at 180ms
   3. flattens any leftover shelf shadow the older sheets force with ids
   Load with one line after ui-v7.js (and instead of ui-v8.js):
     <script src="assets/ui-v9.js" defer></script>
   ============================================================ */
(function () {
  'use strict';

  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/(ui-v[0-9]|app)\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/ui-v[0-9]\.js.*$/, '').replace(/app\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  function css() {
    return; /* folded into ui.css */
    var l = document.createElement('link');
    l.id = 'ui-v9-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui-v9.css?v=9';
    document.head.appendChild(l);
  }

  /* shelf shadows: the older sheets set them with ids and !important, so
     an inline !important is the only thing that wins. Inset shadows are
     left alone — some blocks paint their fill with one. */
  function flatten() {
    var all = document.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) {
      var el = all[i], cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      if (cs.boxShadow && cs.boxShadow !== 'none' && !/inset/i.test(cs.boxShadow)) {
        el.style.setProperty('box-shadow', 'none', 'important');
      }
      if (cs.textShadow && cs.textShadow !== 'none') el.style.setProperty('text-shadow', 'none', 'important');
      if (cs.animationName && cs.animationName !== 'none') el.style.setProperty('animation', 'none', 'important');
    }
  }

  function reduce() {
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* the entrance: hide, then reveal next frame with a small stagger */
  function entrance() {
    var els = [].slice.call(document.querySelectorAll('.fade'));
    if (!els.length) return;
    if (reduce()) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    document.documentElement.classList.add('v9');
    els.forEach(function (el, i) {
      el.classList.remove('in');
      el.style.setProperty('--v9-d', Math.min(i * 40, 180) + 'ms');
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        els.forEach(function (el) { el.classList.add('in'); });
      });
    });
  }

  /* the splash: gentle fade in, and no float on the mark */
  function splash() {
    var w = document.getElementById('wlc');
    if (!w) return;
    if (!reduce()) {
      w.style.opacity = '0';
      requestAnimationFrame(function () { w.style.opacity = '1'; });
    }
    [].forEach.call(w.querySelectorAll('.star,img,.flare,.ring'), function (el) {
      el.style.animation = 'none';
    });
  }

  function boot() {
    try { css(); } catch (e) {}
    try { flatten(); } catch (e) {}
    try { entrance(); } catch (e) {}
    try { splash(); } catch (e) {}
    [200, 700, 1600, 3000].forEach(function (t) {
      setTimeout(function () {
        try { flatten(); } catch (e) {}
      }, t);
    });
    /* late .fade blocks (player builds its card after load) */
    setTimeout(function () {
      [].forEach.call(document.querySelectorAll('.fade:not(.in)'), function (el) {
        el.style.setProperty('--v9-d', '0ms');
        el.classList.add('in');
      });
    }, 1200);
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/*ui-v9b: entrance for JS-built pages (exam, review, studied)*/
(function(){
  if(document.querySelector('.fade')&&document.documentElement.classList.contains('v9'))return;
  try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;}catch(e){}
  var done=false;
  function go(root){
    var els=[].slice.call(root.querySelectorAll('.lesson-head,.plan-card,.card')).filter(function(e){return !e.classList.contains('fade');});
    if(!els.length||done)return; done=true;
    document.documentElement.classList.add('v9');
    els.forEach(function(el,i){el.classList.add('fade');el.style.setProperty('--v9-d',Math.min(i*40,180)+'ms');});
    requestAnimationFrame(function(){requestAnimationFrame(function(){els.forEach(function(el){el.classList.add('in');});});});
  }
  function boot(){
    var m=document.querySelector('main');if(!m)return;
    if(m.querySelector('.lesson-head,.plan-card')){go(m);return;}
    var o=new MutationObserver(function(){if(m.querySelector('.lesson-head,.plan-card')){o.disconnect();go(m);}});
    o.observe(m,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();

/*ui-v10*/
/* ============================================================
   Azhar English for Yasser — ui-v10 behaviour (2026-11-29)  ·  polish pass
   1. loads ui-v10.css after everything else
   2. swaps the phone's 3D emoji for flat stroke icons (Lucide, ISC)
   3. runs a quieter entrance: fade + 6px rise, 180ms, 30ms stagger
   Load with one line after ui-v9.js:
     <script src="assets/ui-v10.js" defer></script>
   ============================================================ */
(function () {
  'use strict';

  var ICONS = {"file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />", "puzzle": "<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\" />", "link": "<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\" /> <path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\" />", "languages": "<path d=\"m5 8 6 6\" /> <path d=\"m4 14 6-6 2-3\" /> <path d=\"M2 5h12\" /> <path d=\"M7 2h1\" /> <path d=\"m22 22-5-10-5 10\" /> <path d=\"M14 18h6\" />", "brain": "<path d=\"M12 18V5\" /> <path d=\"M15 13a4.17 4.17 0 01-3-4 4.17 4.17 0 01-3 4\" /> <path d=\"M17.707 6.294A3 3 0 1012 5a3 3 0 10-5.707 1.294\" /> <path d=\"M17.996 5.125a4 4 0 012.526 5.77\" /> <path d=\"M18 18a4 4 0 002-7.465\" /> <path d=\"M19.967 17.482a4 4 0 11-7.967.517 4 4 0 11-7.967-.517\" /> <path d=\"M6 18a4 4 0 01-2-7.465\" /> <path d=\"M6.004 5.125a4 4 0 00-2.526 5.77\" />", "flame": "<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />", "star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" />", "heart": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />", "library": "<path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" />", "book-open": "<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\" />", "notebook-pen": "<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" /> <path d=\"M2 6h4\" /> <path d=\"M2 10h4\" /> <path d=\"M2 14h4\" /> <path d=\"M2 18h4\" /> <path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />", "pen-tool": "<path d=\"m18 13-.654-4.736a4 4 0 00-2.756-3.266l-9.163-2.9a2 2 0 00-2.017.493l-.82.819a2 2 0 00-.492 2.017l2.9 9.163a4 4 0 003.266 2.756L13 18\" /> <path d=\"M18.648 12.352a1.205 1.205 0 011.704 0l1.296 1.296a1.205 1.205 0 010 1.704l-6.296 6.296a1.205 1.205 0 01-1.704 0l-1.296-1.296a1.205 1.205 0 010-1.704z\" /> <path d=\"m3 3 6.586 6.586\" /> <circle cx=\"11\" cy=\"11\" r=\"2\" />", "scroll-text": "<path d=\"M15 12h-5\" /> <path d=\"M15 8h-5\" /> <path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "landmark": "<path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" />", "book": "<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\" />", "headphones": "<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16 9-5.5 5.5L8 12\" />", "drama": "<path d=\"M10 11h.01\" /> <path d=\"M14 6h.01\" /> <path d=\"M18 6h.01\" /> <path d=\"M6.5 13.1h.01\" /> <path d=\"M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3\" /> <path d=\"M17.4 9.9c-.8.8-2 .8-2.8 0\" /> <path d=\"M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7\" /> <path d=\"M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4\" />", "search": "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />", "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /> <path d=\"M2 12h20\" />", "compass": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" />", "repeat": "<path d=\"m17 2 4 4-4 4\" /> <path d=\"M3 11v-1a4 4 0 0 1 4-4h14\" /> <path d=\"m7 22-4-4 4-4\" /> <path d=\"M21 13v1a4 4 0 0 1-4 4H3\" />", "scale": "<path d=\"M12 3v18\" /> <path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\" /> <path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\" /> <path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\" /> <path d=\"M7 21h10\" />", "zap": "<path d=\"M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z\" />", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />", "map": "<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />", "pen-line": "<path d=\"M13 21h8\" /> <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />", "volume-2": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <path d=\"M16 9a5 5 0 0 1 0 6\" /> <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" />", "download": "<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />", "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />", "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" />", "lightbulb": "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />", "paperclip": "<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\" />", "crown": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />", "trophy": "<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\" /> <path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\" /> <path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\" /> <path d=\"M4 22h16\" /> <path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\" /> <path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\" />", "rocket": "<path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\" /> <path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09\" /> <path d=\"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z\" /> <path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05\" />", "tag": "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "trending-up": "<path d=\"M16 7h6v6\" /> <path d=\"m22 7-8.5 8.5-5-5L2 17\" />", "clapperboard": "<path d=\"m12.296 3.464 3.02 3.956\" /> <path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\" /> <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" /> <path d=\"m6.18 5.276 3.1 3.899\" />", "message-circle": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />", "shuffle": "<path d=\"m18 14 4 4-4 4\" /> <path d=\"m18 2 4 4-4 4\" /> <path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\" /> <path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\" /> <path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\" />", "scissors": "<circle cx=\"6\" cy=\"6\" r=\"3\" /> <path d=\"M8.12 8.12 12 12\" /> <path d=\"M20 4 8.12 15.88\" /> <circle cx=\"6\" cy=\"18\" r=\"3\" /> <path d=\"M14.8 14.8 20 20\" />", "palette": "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\" /> <circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "flask-conical": "<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\" /> <path d=\"M6.453 15h11.094\" /> <path d=\"M8.5 2h7\" />", "leaf": "<path d=\"M11 20a10 10 0 0010-10 25.9 25.9 0 00-1.04-7.281 1 1 0 00-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0011 20\" /> <path d=\"M2 21a5 5 0 012.911-4.544C7.613 15.212 8.351 15.24 11 13\" />", "tree-deciduous": "<path d=\"M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z\" /> <path d=\"M12 19v3\" />", "pin": "<path d=\"M12 17v5\" /> <path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\" />", "calendar": "<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />", "graduation-cap": "<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" /> <path d=\"M22 10v6\" /> <path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />", "bell": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />", "flag": "<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\" />", "mic": "<path d=\"M12 19v3\" /> <path d=\"M19 10v2a7 7 0 0 1-14 0v-2\" /> <rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\" />", "smartphone": "<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\" /> <path d=\"M12 18h.01\" />", "eye": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "x-circle": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m15 9-6 6\" /> <path d=\"m9 9 6 6\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "arrow-left": "<path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" />", "bird": "<path d=\"M16 7h.01\" /> <path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\" /> <path d=\"m20 7 2 .5-2 .5\" /> <path d=\"M10 18v3\" /> <path d=\"M14 17.75V21\" /> <path d=\"M7 18a6 6 0 0 0 3.84-10.61\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <path d=\"m7.5 4.27 9 5.15\" />", "medal": "<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\" /> <path d=\"M11 12 5.12 2.2\" /> <path d=\"m13 12 5.88-9.8\" /> <path d=\"M8 7h8\" /> <circle cx=\"12\" cy=\"17\" r=\"5\" /> <path d=\"M12 18v-2h-.5\" />", "lock": "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />", "check": "<path d=\"M20 6 9 17l-5-5\" />", "settings": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "party-popper": "<path d=\"M10 2.015a3 3 0 01.836 3.216\" /> <path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\" /> <path d=\"M15 2h.01\" /> <path d=\"M21 16h.01\" /> <path d=\"M22 11.764a3 3 0 00-4.246.247\" /> <path d=\"M22 7h.01\" /> <path d=\"M3.828 15.828 8.13 20.13\" /> <path d=\"m5.46 11.462 7.001 7\" /> <path d=\"M6 3h.01\" /> <path d=\"M6.591 8.465a1 1 0 011.585-.249l7.595 7.454a1 1 0 01-.341 1.646l-12.134 4.68A1 1 0 012 20.713L6.54 8.579z\" />", "clipboard-list": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"M12 11h4\" /> <path d=\"M12 16h4\" /> <path d=\"M8 11h.01\" /> <path d=\"M8 16h.01\" />", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />", "image": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />", "music": "<path d=\"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19\" /> <circle cx=\"18\" cy=\"16\" r=\"3\" /> <circle cx=\"6\" cy=\"19\" r=\"3\" />", "skip-forward": "<path d=\"M21 4v16\" /> <path d=\"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z\" />", "pause": "<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" /> <rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />", "play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />", "refresh-cw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" />", "plus": "<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />", "info": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 16v-4\" /> <path d=\"M12 8h.01\" />", "circle-help": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5\" /> <path d=\"M12 17h.01\" />", "triangle-alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />", "feather": "<path d=\"M14.086 18.412A2 2 0 0112.67 19H5v-7.672a2 2 0 01.586-1.414L11.75 3.75a6 6 0 118.49 8.49z\" /> <path d=\"M16 8 2 22\" /> <path d=\"M17.488 15H9\" />", "circle-dot": "<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />", "crosshair": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <line x1=\"22\" x2=\"18\" y1=\"12\" y2=\"12\" /> <line x1=\"6\" x2=\"2\" y1=\"12\" y2=\"12\" /> <line x1=\"12\" x2=\"12\" y1=\"6\" y2=\"2\" /> <line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"18\" />"};
  var MAP = {"📄": "file-text", "📊": "chart-column", "🧩": "puzzle", "🔗": "link", "🔤": "languages", "🧠": "brain", "🔥": "flame", "⭐": "star", "💚": "heart", "📚": "library", "📖": "book-open", "📝": "notebook-pen", "🖋": "pen-tool", "📜": "scroll-text", "🏛": "landmark", "📘": "book", "🎯": "crosshair", "🎧": "headphones", "✅": "circle-check", "🎭": "drama", "🔍": "search", "🌍": "globe", "🧭": "compass", "🔁": "repeat", "⚖": "scale", "⚡": "zap", "✏": "pencil", "🗺": "map", "✍": "pen-line", "🔊": "volume-2", "📥": "download", "💾": "save", "✨": "sparkles", "💡": "lightbulb", "📎": "paperclip", "👑": "crown", "🏆": "trophy", "🚀": "rocket", "🏷": "tag", "📈": "trending-up", "🎬": "clapperboard", "💬": "message-circle", "🔀": "shuffle", "✂": "scissors", "🎨": "palette", "🧪": "flask-conical", "🌿": "leaf", "🌳": "tree-deciduous", "📌": "pin", "📅": "calendar", "🕐": "clock", "🎓": "graduation-cap", "🔔": "bell", "🏁": "flag", "🎤": "mic", "📱": "smartphone", "👀": "eye", "❌": "x-circle", "✖": "x", "⬅": "arrow-left", "←": "arrow-left", "🦉": "bird", "📦": "package", "🏅": "medal", "🔒": "lock", "✔": "check", "⚙": "settings", "🎉": "party-popper", "📋": "clipboard-list", "🔖": "bookmark", "🖼": "image", "🎵": "music", "⏭": "skip-forward", "⏸": "pause", "▶": "play", "🔄": "refresh-cw", "➕": "plus", "ℹ": "info", "❓": "circle-help", "⚠": "triangle-alert", "🌙": "moon", "☀": "sun", "🪶": "feather", "🔎": "search", "🖊": "pen-line", "🗒": "notebook-pen", "📕": "book", "📗": "book", "📙": "book", "📓": "notebook-pen", "🎞": "clapperboard", "🎦": "clapperboard", "📹": "clapperboard", "🔉": "volume-2", "⏱": "clock", "🧾": "file-text", "🖇": "paperclip", "📑": "file-text", "🔐": "lock", "🕹": "play", "💻": "smartphone", "📲": "smartphone", "🛠": "settings", "🔧": "settings", "🪄": "sparkles", "🌞": "sun", "🌟": "star", "☑": "circle-check", "➡": "arrow-left", "🔼": "plus", "🔽": "download", "📶": "chart-column", "🕒": "clock", "⬇": "download", "⬆": "plus", "▶️": "play", "⏩": "skip-forward", "🆕": "sparkles"};

  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/(ui-v[0-9]|app)\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/ui-v[0-9]\.js.*$/, '').replace(/app\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  function css() {
    if (document.getElementById('ui-v10-css')) return;
    var l = document.createElement('link');
    l.id = 'ui-v10-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui.css?v=15';
    document.head.appendChild(l);
  }

  function svgFor(slug) {
    var body = ICONS[slug];
    if (!body) return '';
    return '<svg class="i10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /* longest-first so a two-codepoint emoji wins over its first codepoint */
  var KEYS = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; });

  function clean(s) { return (s || '').replace(/\uFE0F/g, '').trim(); }

  function slugOf(text) {
    var t = clean(text);
    for (var i = 0; i < KEYS.length; i++) {
      if (t === clean(KEYS[i])) return MAP[KEYS[i]];
    }
    return null;
  }

  /* an emoji at the very start of a label, e.g. "📖 ارجع لنص الدرس" */
  function splitLead(text) {
    var t = clean(text);
    for (var i = 0; i < KEYS.length; i++) {
      var k = clean(KEYS[i]);
      if (k && t.indexOf(k) === 0) return { slug: MAP[KEYS[i]], rest: t.slice(k.length).trim() };
    }
    return null;
  }

  function iconOnly(el) {
    if (!el || el.getAttribute('data-i10')) return;
    if (el.children.length) {
      /* a wrapper that already holds our svg is done */
      if (el.querySelector('svg.i10')) { el.setAttribute('data-i10', '1'); return; }
      return;
    }
    var slug = slugOf(el.textContent);
    if (!slug) return;
    el.innerHTML = svgFor(slug);
    el.setAttribute('data-i10', '1');
  }

  function leadIcon(el) {
    if (!el || el.getAttribute('data-i10')) return;
    if (el.children.length) {
      var first = el.firstElementChild;
      if (first && (first.classList.contains('em') || first.tagName === 'SVG')) { el.setAttribute('data-i10', '1'); return; }
      return;
    }
    var hit = splitLead(el.textContent);
    if (!hit) return;
    el.innerHTML = '<span class="em">' + svgFor(hit.slug) + '</span>' + (hit.rest ? ' ' + hit.rest.replace(/[<>&]/g, function (c) {
      return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c];
    }) : '');
    el.setAttribute('data-i10', '1');
  }

  var ONLY = '.em,.sr-ic,.media-card .ic,.lesson-head .emoji,.node';
  var LEAD = '.rl-t,summary,.pl-btn2,.pl-next,.btn,.tag,.lvb,.tgt,.pdf-link,.res-row .dl,.res-row .dlx,.res-row .pv';

  function iconize(root) {
    var i, els;
    try {
      els = (root || document).querySelectorAll(ONLY);
      for (i = 0; i < els.length; i++) iconOnly(els[i]);
      els = (root || document).querySelectorAll(LEAD);
      for (i = 0; i < els.length; i++) leadIcon(els[i]);
      els = (root || document).querySelectorAll(LTRSEL);
      for (i = 0; i < els.length; i++) ltrRun(els[i]);
    } catch (e) {}
  }


  /* Arabic rows carry English terms; keep each Latin run in one piece so a
     line break never splits "(1 MB)" or "MP3" in the middle */
  var LTRRE = /\([^()]*[A-Za-z0-9][^()]*\)|[A-Za-z0-9][A-Za-z0-9 .:\/+\-'&]*[A-Za-z0-9]|[A-Za-z0-9]/g;
  var LTRSEL = '.rl-t,.card .sub,.media-card .d,.node-label small,.sr-it small';

  function ltrRun(el) {
    if (!el || el.getAttribute('data-ltr')) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var changed = false;
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i].nodeValue;
      if (!t || !/[A-Za-z]/.test(t)) continue;
      if (t.parentNode && t.parentNode.closest && t.parentNode.closest('bdi')) continue;
      LTRRE.lastIndex = 0;
      var m, last = 0, frag = document.createDocumentFragment(), hit = false;
      while ((m = LTRRE.exec(t))) {
        if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
        var b = document.createElement('bdi');
        b.setAttribute('dir', 'ltr');
        b.style.whiteSpace = 'nowrap';
        b.textContent = m[0];
        frag.appendChild(b);
        last = m.index + m[0].length;
        hit = true;
      }
      if (!hit) continue;
      if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
      nodes[i].parentNode.replaceChild(frag, nodes[i]);
      changed = true;
    }
    if (changed) el.setAttribute('data-ltr', '1');
  }


  /* no gradients, no gloss: flatten every surface gradient except the few
     places that are meant to be soft bands */
  var SKIP = '.bar>i,.hero,#wlc,body,svg,.ring,.overall,.pill,.tag,.lvl,.em,.card .icon,.card .icon *';

  function firstColor(img) {
    var m = img.match(/rgba?\([^)]+\)/);
    return m ? m[0] : null;
  }

  function flattenGradients() {
    var els = document.querySelectorAll('a,button,div,section,header,span,li,summary');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      if (!cs.backgroundImage || cs.backgroundImage === 'none' || cs.backgroundImage.indexOf('gradient') < 0) continue;
      if (el.getAttribute('data-flat')) continue;
      /* gradient text (the header wordmark) is not a surface */
      if (/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || '')) continue;
      if (cs.webkitTextFillColor && /rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTextFillColor)) continue;
      try { if (el.matches(SKIP)) continue; } catch (e) {}
      var r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;
      var white = /rgba?\(\s*255,\s*255,\s*255/.test(cs.color);
      el.style.setProperty('background-image', 'none', 'important');
      if (white && r.height > 40 && r.width > 200) {
        el.style.setProperty('background-color', '#eaf4fc', 'important');
        el.style.setProperty('color', '#37729c', 'important');
        el.style.setProperty('box-shadow', 'none', 'important');
      } else {
        var c = firstColor(cs.backgroundImage);
        if (c) el.style.setProperty('background-color', c, 'important');
      }
      el.setAttribute('data-flat', '1');
    }
  }

  function reduce() {
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function entrance() {
    var els = [].slice.call(document.querySelectorAll('.fade'));
    if (!els.length) return;
    if (reduce()) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    document.documentElement.classList.add('v10');
    els.forEach(function (el, i) {
      el.classList.remove('in');
      el.style.setProperty('--v10-d', Math.min(i * 30, 120) + 'ms');
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        els.forEach(function (el) { el.classList.add('in'); });
      });
    });
  }

  /* late blocks: the player builds its card after load, app.js rewrites
     the header pills — keep both the icons and the reveal up to date */
  var t = 0;
  function later() {
    clearTimeout(t);
    t = setTimeout(function () {
      iconize(document.body);
      flattenGradients();
      [].forEach.call(document.querySelectorAll('.fade:not(.in)'), function (el) {
        el.style.setProperty('--v10-d', '0ms');
        el.classList.add('in');
      });
    }, 140);
  }

  function start() {
    css();
    document.documentElement.classList.add('v10');
    iconize(document.body);
    entrance();
    flattenGradients();
    later();
    setTimeout(later, 600);
    setTimeout(later, 1600);
    setTimeout(later, 3000);
    if (typeof MutationObserver !== 'undefined') {
      try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/*ui-v11*/
/* ============================================================
   Azhar English for Yasser — ui-v11 behaviour (2026-11-29)
   1. loads ui-v11.css after ui-v10.css
   2. marks the daily-goal card so the band and the card read as one system
   3. keeps the header pills live when app.js rewrites them
   Load with one line after ui-v10.js:
     <script src="assets/ui-v11.js" defer></script>
   ============================================================ */
(function () {
  'use strict';

  function base() {
    try {
      var s = [].slice.call(document.scripts).filter(function (x) { return /assets\/(ui-v[0-9]|app)\.js/.test(x.src); })[0];
      if (s && s.src) return s.src.replace(/ui-v[0-9]\.js.*$/, '').replace(/app\.js.*$/, '');
    } catch (e) {}
    return 'assets/';
  }
  var B = base();

  function css() {
    return; /* folded into ui.css */
    var l = document.createElement('link');
    l.id = 'ui-v11-css';
    l.rel = 'stylesheet';
    l.href = B + 'ui.css?v=15';
    document.head.appendChild(l);
  }

  /* the level strip is built by app.js after load; give it the band look
     and a short label so it reads as the goal, not as a stray bar */
  function strip() {
    var st = document.getElementById('lvstrip');
    if (!st || st.getAttribute('data-v11')) return;
    st.setAttribute('data-v11', '1');
    st.setAttribute('aria-label', 'هدف اليوم والمستوى');
  }

  function goalCard() {
    var o = document.querySelector('.overall');
    if (!o || o.getAttribute('data-v11')) return;
    o.setAttribute('data-v11', '1');
    o.setAttribute('role', 'group');
  }


  /* one colour per section */
  
function band(){
  document.querySelectorAll('.lesson-head').forEach(function(h){
    var rows=h.querySelectorAll('.res-row, a.pdf-link, .res-list');
    var y=300;
    if(rows.length){
      var hb=h.getBoundingClientRect().top;
      var t=Math.round(rows[0].getBoundingClientRect().top - hb) - 8;
      if(t>40) y=t;
    }
    if(h.id==='lhead'&&/\/lessons\//.test(location.pathname)){ h.style.setProperty('background-image','none','important'); h.style.setProperty('background-color','#37729c','important'); h.style.setProperty('color','#fff','important'); return; }
    h.style.setProperty('--v11band', y+'px');
    /* the flattening passes wrote inline !important backgrounds; the band has
       to be written inline too or it can never win */
    var g='linear-gradient(#4b92c4 0 '+y+'px,#f6fafc '+y+'px 100%)';
    h.style.setProperty('background-image', g, 'important');
    h.style.setProperty('background-color', '#4b92c4', 'important');
    h.style.setProperty('color', '#fff', 'important');
    h.querySelectorAll('h1, .emoji, .tags, .tag').forEach(function(el){
      el.style.setProperty('color', '#fff', 'important');
    });
  });
}

function accents() {
    var cols = ['green', 'blue', 'purple', 'gold'];
    [].forEach.call(document.querySelectorAll('.course'), function (c, i) {
      if (!c.getAttribute('data-accent')) c.setAttribute('data-accent', cols[i % 4]);
    });
  }

  /* the flame only moves when a streak is actually running */
  function streakLive() {
    [].forEach.call(document.querySelectorAll('.pill.streak'), function (p) {
      var b = p.querySelector('b');
      var on = !!(b && parseInt(b.textContent, 10) > 0);
      p.classList.toggle('live', on);
    });
  }

  function floatXp(anchor, text) {
    if (!anchor) return;
    var r = anchor.getBoundingClientRect();
    var el = document.createElement('div');
    el.className = 'v11-xpfloat';
    el.textContent = text;
    el.style.left = Math.max(8, r.left + r.width / 2 - 26) + 'px';
    el.style.top = (r.top - 4) + 'px';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1000);
  }

  /* every XP gain pops the pill and floats the number */
  function watchXp() {
    var v = document.querySelector('.pill.xp .xp-val');
    if (!v || v.getAttribute('data-v11')) return;
    v.setAttribute('data-v11', '1');
    var last = parseInt(v.textContent, 10) || 0;
    try {
      new MutationObserver(function () {
        var now = parseInt(v.textContent, 10) || 0;
        if (now === last) return;
        var d = now - last; last = now;
        var pill = v.closest('.pill');
        if (pill) {
          pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
          setTimeout(function () { pill.classList.remove('pop'); }, 620);
        }
        if (d > 0) floatXp(pill, '+' + d + ' XP');
      }).observe(v, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }

  /* level up: the strip celebrates once */
  function watchLevel() {
    var lv = document.querySelector('#lvstrip .lvn');
    if (!lv || lv.getAttribute('data-v11')) return;
    lv.setAttribute('data-v11', '1');
    var last = lv.textContent;
    try {
      new MutationObserver(function () {
        if (lv.textContent === last) return;
        last = lv.textContent;
        var s = document.getElementById('lvstrip');
        if (s) { s.classList.add('levelup'); setTimeout(function () { s.classList.remove('levelup'); }, 720); }
      }).observe(lv, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }

  function start() {
    css();
    document.documentElement.classList.add('v11');
    strip(); goalCard(); band(); accents(); streakLive(); watchXp(); watchLevel();
    try{window.addEventListener('load',band);window.addEventListener('resize',band);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(band);if(window.ResizeObserver){var ro=new ResizeObserver(function(){band()});document.querySelectorAll('.lesson-head h1').forEach(function(h){ro.observe(h)})}}catch(e){}
    [300, 900, 1800, 3200].forEach(function (t) { setTimeout(function () { strip(); goalCard(); band(); accents(); streakLive(); watchXp(); watchLevel(); }, t); });
    if (typeof MutationObserver !== 'undefined') {
      try {
        var t = 0;
        new MutationObserver(function () {
          clearTimeout(t);
          t = setTimeout(function () { strip(); goalCard(); band(); accents(); streakLive(); }, 120);
        }).observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();


;(function(){
if(!/\/lessons\//.test(location.pathname)) return;
function build(){
  var h=document.getElementById('lhead'); if(!h) return;
  var d=document.querySelector('details.accx');
  if(!d){ d=document.createElement('details'); d.className='accx'; var s=document.createElement('summary'); s.innerHTML='<span class="em">📎</span> ملحقات الدرس <small>(أوفلاين)</small>'; d.appendChild(s);
    d.addEventListener('toggle',function(){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} }); }
  var moved=0; [].slice.call(h.children).forEach(function(c){
    if(c===d||c.classList.contains('emoji')||c.tagName==='H1'||c.tagName==='P'||c.classList.contains('tags')||c.classList.contains('h1-en')||c.classList.contains('lh-ring')||c.classList.contains('lh-att')||c.classList.contains('lh-mute')) return;
    d.appendChild(c); moved++; });
  if(moved&&!d.parentNode) h.parentNode.insertBefore(d,h.nextSibling); if(d.parentNode&&d.previousElementSibling!==h&&d.closest('#lhead')) h.parentNode.insertBefore(d,h.nextSibling); try{ [].forEach.call(document.querySelectorAll('#lhead .res-list'),function(e){ if(!e.children.length) e.remove(); }); var ns=document.querySelector('.nosound'); if(ns&&d.querySelector('summary')&&!d.querySelector('.atc-soon')){ ns.remove(); var ch=document.createElement('span'); ch.className='atc-n atc-soon'; ch.textContent='الصوت قريبًا'; d.querySelector('summary').appendChild(ch); } }catch(e){} if(d.parentNode){ document.body.classList.add('atc-on'); if(!d.__m){ d.__m=1; var sm=d.querySelector('summary'); if(sm&&!sm.querySelector('.atc-n')){ var n=d.querySelectorAll('a').length; if(n>0){ var c=document.createElement('span'); c.className='atc-n'; c.textContent=n+' ملفات'; sm.appendChild(c); } } try{ if(localStorage.getItem(lsk('atcOpen'))==='1') d.open=true; }catch(e){/* storage blocked or full: keep going without saving */} d.addEventListener('toggle',function(){ try{ localStorage.setItem(lsk('atcOpen'),d.open?'1':'0'); }catch(e){/* storage blocked or full: keep going without saving */} }); } }
}
function go(){ build(); var h=document.getElementById('lhead'); if(h&&window.MutationObserver){ new MutationObserver(function(){ build(); }).observe(h,{childList:true}); } }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();

;(function(){ function tbh(){ var h=document.querySelector('header.topbar'); if(h) document.documentElement.style.setProperty('--tbh',h.offsetHeight+'px'); } window.addEventListener('load',tbh); window.addEventListener('resize',tbh); setInterval(tbh,1500); })();

;(function(){ if(!/\/lessons\//.test(location.pathname)) return;
function fixNav(){ var n=document.querySelector('.navrow'); if(!n||n.getAttribute('data-nv3')) return; n.setAttribute('data-nv3','1');
  var kids=[].slice.call(n.children); var links=kids.filter(function(x){return x.tagName==='A';});
  var hasPrev=links.some(function(x){return /قبله/.test(x.textContent);}), hasNext=links.some(function(x){return /بعده/.test(x.textContent);});
  function dis(t,arrow,first){ var s=document.createElement('a'); s.className='btn ghost nv-dis'; s.setAttribute('aria-disabled','true'); s.tabIndex=-1; s.innerHTML=first?'<span class="em">→</span> '+t:t+' <span class="em">←</span>'; return s; }
  [].forEach.call(n.querySelectorAll(':scope>span:empty'),function(x){ x.remove(); });
  if(!hasPrev) n.insertBefore(dis('الدرس اللي قبله',null,true),n.firstChild);
  if(!hasNext) n.appendChild(dis('الدرس اللي بعده',null,false));
  [].forEach.call(n.querySelectorAll('a.btn'),function(x){ if(!x.textContent.trim()) x.textContent='كل دروس الكورس'; }); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fixNav); else fixNav(); window.addEventListener('load',fixNav); })();

;(function(){ /* safety net: stylesheet missing or stale -> clear caches and reload once */
function ok(){ try{ return getComputedStyle(document.documentElement).getPropertyValue('--css-ok').trim()==='1'; }catch(e){ return true; } }
function heal(){ if(ok()) { try{ sessionStorage.removeItem('cssHeal'); }catch(e){/* storage blocked or full: keep going without saving */} return; }
  try{ if(sessionStorage.getItem('cssHeal')) return; sessionStorage.setItem('cssHeal','1'); }catch(e){ return; }
  var p=[]; try{ if(navigator.serviceWorker) p.push(navigator.serviceWorker.getRegistrations().then(function(rs){ var base=location.origin+location.pathname.replace(/^(\/[^\/]+\/).*$/,'$1'); return Promise.all(rs.filter(function(r){ return r.scope.indexOf(base)===0; }).map(function(r){ return r.unregister(); })); })); }catch(e){}
  try{ if(window.caches) p.push(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf("azhar-")===0 && !/offline/.test(k); }).map(function(k){ return caches.delete(k); })); })); }catch(e){}
  Promise.all(p).catch(function(){}).then(function(){ location.reload(); }); }
window.addEventListener('load',function(){ setTimeout(heal,1800); });
})();

;(function(){ /* in-page confirm + toast (no browser dialogs) */
var st=document.createElement('style'); st.textContent='.icf-ov{position:fixed;inset:0;background:rgba(30,25,70,.45);z-index:500;display:flex;align-items:flex-end;justify-content:center;padding:12px}.icf{background:#fff;border-radius:20px;padding:18px;width:100%;max-width:440px;box-shadow:0 10px 40px rgba(0,0,0,.25);text-align:center;font-weight:800;font-size:1.05rem;line-height:1.7;color:#2e2766}.icf-b{display:flex;gap:10px;margin-top:14px}.icf-b button{flex:1;min-height:48px;border:0;border-radius:14px;font:inherit;font-weight:800;cursor:pointer}.icf-y{background:#6a5ad6;color:#fff}.icf-n{background:#e4e0f2;color:#44379c}.itoast{position:fixed;left:12px;right:12px;bottom:16px;z-index:400;background:#2e2766;color:#fff;border-radius:14px;padding:12px 14px;text-align:center;font-weight:800}';
document.head.appendChild(st);
window.inConfirm=function(msg,yes,no,cb){ var o=document.createElement('div'); o.className='icf-ov'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true');
 var b=document.createElement('div'); b.className='icf'; var p=document.createElement('div'); p.textContent=msg; var r=document.createElement('div'); r.className='icf-b';
 var y=document.createElement('button'); y.type='button'; y.className='icf-y'; y.textContent=yes||'تمام'; var n=document.createElement('button'); n.type='button'; n.className='icf-n'; n.textContent=no||'لأ';
 r.appendChild(y); r.appendChild(n); b.appendChild(p); b.appendChild(r); o.appendChild(b); document.body.appendChild(o);
 function close(){ try{o.remove()}catch(e){} } y.onclick=function(){ close(); cb&&cb(); }; n.onclick=close; o.onclick=function(e){ if(e.target===o) close(); }; try{ n.focus(); }catch(e){} };
window.inToast=function(msg){ var t=document.createElement('div'); t.className='itoast'; t.setAttribute('role','status'); t.textContent=msg; document.body.appendChild(t); setTimeout(function(){ try{t.remove()}catch(e){} },2500); };
})();

;(function(){ /* hide an Arabic option line that only repeats the English one */
function fix(r){ try{ (r||document).querySelectorAll('.bi-oe').forEach(function(e){ var a=e.nextElementSibling; if(a&&a.classList.contains('bi-oa')&&!a.dataset.dup){ a.dataset.dup='1'; if(e.textContent.trim().toLowerCase()===a.textContent.trim().toLowerCase()) a.classList.add('bi-dup'); } }); }catch(x){} }
var t=0; function sched(){ if(t) return; t=setTimeout(function(){ t=0; fix(document); },30); }
new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true}); fix(document);
var st=document.createElement('style'); st.textContent='.bi-dup{display:none!important}'; document.head.appendChild(st);
})();
