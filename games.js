/* Games for Azhar English. Reads window.GAMEDATA {audioBase,praise[],words[{en,ar,clip}],lessons{id:{title,words[]}},external[]}. Text-only (no pictures): English word big, Arabic gloss small, one play button. */
(function(){
const D=window.GAMEDATA,A=document.getElementById('app');
const SHOTM=/[?&]shot=/.test(location.search);
const $=s=>document.querySelector(s),E=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},pick=(a,n)=>shuf(a).slice(0,n);
const K=k=>'yg-'+k;
function stars(){return +(localStorage.getItem(K('stars'))||0)}
function best(){try{return JSON.parse(localStorage.getItem(K('best'))||'{}')}catch(e){return {}}}
function addStars(n,g,sc){localStorage.setItem(K('stars'),stars()+n);const b=best();if(sc>(b[g]||0)){b[g]=sc;localStorage.setItem(K('best'),JSON.stringify(b))}$('#stars').textContent=stars()}
let cur=null;const ctx={lesson:null};
let CUR=null;const TM=new Set();
function stopA(){TM.forEach(clearTimeout);TM.clear();if(CUR){try{CUR.pause()}catch(e){}CUR=null}}
function later(f,ms){const t=setTimeout(()=>{TM.delete(t);f()},ms);TM.add(t)}
function say(id){if(!id)return;stopA();try{CUR=new Audio(D.audioBase+id+'.mp3');CUR.play().catch(()=>{})}catch(e){}}
function sfx(ok){try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=ok?660:200;g.gain.value=.08;o.start();o.stop(c.currentTime+(ok?.15:.25))}catch(e){}}
function praise(ok){if(ok&&D.praise&&D.praise.length&&!SHOTM){later(()=>{stopA();try{CUR=new Audio(D.praise[rnd(D.praise.length)]);CUR.play().catch(()=>{})}catch(e){}},200)}}
function pts(t){const p=$('#pts');p.innerHTML='<div>'+E(t)+'</div>';setTimeout(()=>p.innerHTML='',1100)}
function pool(){const l=ctx.lesson&&D.lessons[ctx.lesson];if(l){const s=new Set(l.words);const w=D.words.filter(x=>s.has(x.en));if(w.length>=6)return w}return D.words}
const SAME={};[['attract','grab'],['maintain','preserve'],['affordable','accessible'],['equitable','fair'],['cancel','eliminate'],['enroll','record'],['monitor','observe'],['catchy','eye-catching'],['act','react'],['lack','shortage'],['trigger','spark'],['emotions','feelings'],['honest','sincere'],['faithfully','sincerely'],['exact','subtle']].forEach(pr=>{(SAME[pr[0]]=SAME[pr[0]]||new Set).add(pr[1]);(SAME[pr[1]]=SAME[pr[1]]||new Set).add(pr[0])});
const ARN=a=>a.replace(/[\u064B-\u0652\u0670]/g,'').replace(/[،,\-\/|؛:()"'\.\[\]!؟?]/g,' ').replace(/\s+/g,' ').trim();
const ARCONF=(a,b)=>{a=ARN(a);b=ARN(b);if(!a||!b)return false;if(a===b)return true;const A=new Set(a.split(' ')),B=new Set(b.split(' '));let inter=0;A.forEach(x=>{if(B.has(x))inter++});return inter/Math.max(A.size,B.size)>=0.5};
function opts(t,n,P){const sx=SAME[t.en];return shuf([t,...pick(P.filter(w=>w.en!==t.en&&!ARCONF(w.ar,t.ar)&&!(sx&&sx.has(w.en))),n-1)])}
const playBtn=(w,label)=>`<button class="play" data-g="hear" data-clip="${w.clip}">🔊 ${label||'اسمع'}</button>`;
const tb=t=>`<div class="tbar"><b>${t}</b><button data-g="hub">⬅ الألعاب</button></div>`;
const GAMES=[
['speed','⚡','سرعة السمع','اسمع الكلمة واختارها قبل ما الوقت يخلص'],
['meaning','🧠','اختار المعنى','شوف الكلمة واختار معناها'],
['memory','🃏','لعبة الذاكرة','طابق الكلمة بمعناها'],
['pop','🎈','فرقع البالونة','اسمع وفرقع الكلمة الصح'],
['build','🔤','ركّب الكلمة','رتّب الحروف وكوّن الكلمة'],
['board','🎲','لوحة المفاجآت','جاوب واختار مربع: نقط، سرقة، تبديل، قنبلة']];
let H=null;
function hub(){stopA();
 const b=best(),ls=Object.entries(D.lessons);
 A.innerHTML=`<h1>ألعاب</h1><p class="sub">العب وراجع الكلمات اللي اتعلمتها. مفيش استعجال.</p>
 <div class="sec">ألعابنا</div>
 <select data-g="lesson"><option value="">كل الكلمات (${D.words.length})</option>${ls.map(([id,l])=>`<option value="${id}" ${ctx.lesson===id?'selected':''}>${E(l.title)}</option>`).join('')}</select>
 <div class="grid" style="margin-top:10px">${GAMES.map(g=>`<button class="gc" data-g="play" data-game="${g[0]}"><div class="ic">${g[1]}</div><div class="t">${g[2]}</div><div class="d">${g[3]}</div>${b[g[0]]?`<div class="b">أحسن نتيجة ${b[g[0]]}</div>`:''}</button>`).join('')}</div>
 <div class="sec" style="margin-top:22px">ألعاب جاهزة برّه الموقع</div><div class="ext">${D.external.map(x=>`<a href="${x.url}" target="_blank" rel="noopener"><b>${E(x.name)}</b><span>${E(x.ar)}</span><i>فتح ↗</i></a>`).join('')}</div>`;
 H=null;
}
function finish(g,sc,max,extra){
 const r=max?sc/max:1,st=r>=.9?3:r>=.6?2:1;addStars(st,g,sc);
 A.innerHTML=`<div class="win"><div class="cup">🏆</div><h2>برافو عليك!</h2><div class="stars">${[1,2,3].map(i=>`<span class="${i<=st?'':'off'}">★</span>`).join('')}</div><div class="resbox"><div class="resn">${E(extra)}</div><div class="resb">أحسن نتيجة ليك في اللعبة دي: ${best()[g]||sc}</div></div>
 <button class="btn" data-g="again" data-game="${g}">العب تاني</button><button class="btn ghost" data-g="hub">كل الألعاب</button></div>`;
}
function sel(cls,el,right){document.querySelectorAll('.opt').forEach(o=>{if(right(o))o.classList.add('right');else if(o===el)o.classList.add('wrong');else o.classList.add('dim')})}
const enOpt=o=>`<button class="opt" data-g="ans" data-en="${E(o.en)}"><span class="en">${E(o.en)}</span><span class="ar">${E(o.ar)}</span></button>`;
function speed(){
 const P=pool(),N=Math.min(8,P.length),qs=pick(P,N),T=SHOTM?99:10000;let i=0,sc=0,st=0,ok=0,t0,tm;
 function q(){clearTimeout(tm);if(i>=N)return finish('speed',sc,N*1000,`${ok} من ${N} صح · ${sc} نقطة`);
  const w=qs[i],os=opts(w,4,P);
  A.innerHTML=tb('سرعة السمع')+`<div class="hud"><span>سؤال ${i+1}/${N}</span><span>🔥 ${st}</span><span>${sc} نقطة</span></div><div class="timeb"><i id="tb"></i></div>
  <div class="q">${playBtn(w,'اسمع الكلمة')}<div class="sub" style="margin:8px 0 0">اختار الكلمة اللي سمعتها</div></div><div class="opts">${os.map(enOpt).join('')}</div>`;
  H=(a,el)=>{if(a==='hear'){say(el.dataset.clip);return}if(a==='ans'&&!$('.opts').dataset.d)done(el.dataset.en===w.en,el)};
  t0=Date.now();say(w.clip);const b=$('#tb');
  if(SHOTM)b.style.width='60%';else{b.style.transition=`width ${T}ms linear`;requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.width='0%'));tm=setTimeout(()=>done(false,null),T)}
  function done(r,el){clearTimeout(tm);$('.opts').dataset.d=1;const left=Math.max(0,T-(Date.now()-t0));
   if(r){st++;ok++;const g=500+Math.round(500*left/T)+Math.min(st-1,5)*50;sc+=g;pts('+'+g+(st>2?' 🔥':''))}else st=0;
   sel('',el,o=>o.dataset.en===w.en);sfx(r);praise(r);i++;setTimeout(q,1600)}}
 q();
}
function meaning(){
 const P=pool(),N=Math.min(8,P.length),qs=pick(P,N);let i=0,sc=0;
 function q(){if(i>=N)return finish('meaning',sc,N,`${sc} من ${N} صح`);
  const w=qs[i],os=opts(w,4,P);
  A.innerHTML=tb('اختار المعنى')+`<div class="hud"><span>${i+1}/${N}</span><span>${sc} صح</span></div>
  <div class="q"><div class="big">${E(w.en)}</div>${playBtn(w)}<div class="sub" style="margin:8px 0 0">إيه معنى الكلمة دي؟</div></div>
  <div class="opts">${os.map(o=>`<button class="opt" data-g="ans" data-en="${E(o.en)}"><span class="ar2">${E(o.ar)}</span></button>`).join('')}</div>`;
  H=(a,el)=>{if(a==='hear'){say(el.dataset.clip);return}if(a!=='ans'||$('.opts').dataset.d)return;$('.opts').dataset.d=1;
   const r=el.dataset.en===w.en;if(r)sc++;sel('',el,o=>o.dataset.en===w.en);sfx(r);praise(r);say(w.clip);i++;setTimeout(q,r?1500:2400)};
 }
 q();
}
function memory(){
 const P=pool(),n=Math.min(6,P.length),ws=pick(P,n),cards=shuf(ws.flatMap(w=>[{k:w.en,t:'e',w},{k:w.en,t:'a',w}]));let op=[],m=0,mv=0,lock=false;
 const draw=()=>{A.innerHTML=tb('لعبة الذاكرة')+`<div class="tip">اقلب كارتين. لو الكلمة ومعناها، هيفضلوا مفتوحين.</div><div class="hud"><span>حركات ${mv}</span><span>${m}/${n}</span></div>
  <div class="mem">${cards.map((c,i)=>`<button class="mc ${c.on?'on':''} ${c.m?'ok':''}" data-g="flip" data-i="${i}">${c.on||c.m?(c.t==='e'?`<span class="e">${E(c.w.en)}</span>`:`<span class="a">${E(c.w.ar)}</span>`):'؟'}</button>`).join('')}</div>`};
 H=(a,el)=>{if(a!=='flip'||lock)return;const c=cards[+el.dataset.i];if(c.on||c.m)return;c.on=1;op.push(+el.dataset.i);if(c.t==='e')say(c.w.clip);draw();
  if(op.length===2){mv++;lock=true;const[x,y]=op.map(k=>cards[k]);setTimeout(()=>{if(x.k===y.k&&x.t!==y.t){x.m=y.m=1;m++;sfx(1);praise(1)}else sfx(0);x.on=y.on=0;op=[];lock=false;if(m===n)finish('memory',Math.max(0,300-mv*10)+n*50,n*50+300,`خلصتها في ${mv} حركة`);else draw()},1000)}};
 draw();if(SHOTM){const a=cards[0],b=cards.find((c,i)=>i&&c.k===a.k);a.m=b.m=1;m=1;cards.find(c=>!c.m).on=1;draw()}
}
function pop(){
 const P=pool(),N=6,qs=pick(P,N),cols=['#4b92c4','#35a672','#e5a02c','#8a6bd1','#e5595f'];let i=0,sc=0;
 function q(){if(i>=N)return finish('pop',sc,N,`${sc} من ${N} من أول محاولة`);
  const w=qs[i],os=opts(w,5,P);let tried=0;
  A.innerHTML=tb('فرقع البالونة')+`<div class="hud"><span>${i+1}/${N}</span><span>${sc} صح</span></div><div class="q">${playBtn(w,'اسمع الكلمة')}<div class="sub" style="margin:8px 0 0">فرقع البالونة اللي عليها الكلمة</div></div>
  <div class="sky">${os.map((o,k)=>`<button class="bal" data-g="ans" data-en="${E(o.en)}" style="background:${cols[k]};right:${2+k*19}%;animation-duration:${SHOTM?0:9+k*1.3}s;animation-delay:${-k*1.7}s;${SHOTM?`bottom:${25+(k%3)*22}%`:''}">${E(o.en)}</button>`).join('')}</div>`;
  H=(a,el)=>{if(a==='hear'){say(w.clip);return}if(a!=='ans')return;el.classList.add('pop');
   if(el.dataset.en===w.en){sfx(1);praise(1);if(!tried)sc++;i++;setTimeout(q,1000)}else{tried=1;sfx(0);say(w.clip)}};say(w.clip)}
 q();
}
function build(){
 const P=pool().filter(w=>/^[a-z]{3,9}$/.test(w.en)),N=Math.min(5,P.length),qs=pick(P,N);let i=0,sc=0;
 function q(){if(i>=N)return finish('build',sc,N,`${sc} من ${N} من غير غلط`);
  const w=qs[i],ch=w.en.split(''),tl=shuf(ch.map((c,k)=>({c,k})));let got=[],err=0;
  const draw=()=>{A.innerHTML=tb('ركّب الكلمة')+`<div class="hud"><span>${i+1}/${N}</span><span>${sc} صح</span></div>
   <div class="q"><div class="big" style="font-size:24px;direction:rtl">${E(w.ar)}</div>${playBtn(w)}</div>
   <div class="slots">${ch.map((c,k)=>`<span class="slot ${got[k]!=null?'full':''}">${got[k]!=null?tl.find(t=>t.k===got[k]).c:''}</span>`).join('')}</div>
   <div class="tiles">${tl.map(t=>`<button class="tile ${got.includes(t.k)?'used':''}" data-g="tile" data-k="${t.k}">${t.c}</button>`).join('')}</div><button class="btn ghost" data-g="undo">امسح حرف</button>`};
  H=(a,el)=>{if(a==='hear'){say(w.clip);return}if(a==='undo'){got.pop();draw();return}if(a!=='tile')return;const k=+el.dataset.k,t=tl.find(x=>x.k===k);
   if(t.c===ch[got.length]){got.push(k);draw();if(got.length===ch.length){sfx(1);praise(1);say(w.clip);if(!err)sc++;i++;setTimeout(q,1400)}}else{err++;sfx(0);el.classList.add('err');setTimeout(()=>el.classList.remove('err'),400)}};
  draw();if(SHOTM){got=[tl.find(t=>t.c===ch[0]).k];draw()}}
 q();
}
function board(mode){
 if(!mode){A.innerHTML=tb('لوحة المفاجآت')+`<div class="tip">جاوب صح واختار مربع. فيه نقط، وسرقة، وتبديل، وقنبلة! العب ضد الكمبيوتر أو ضد صاحبك.</div>
  <button class="btn" data-g="mode" data-m="pc">العب ضد الكمبيوتر 🤖</button><button class="btn blue" data-g="mode" data-m="two">لاعبين على نفس الموبايل 👥</button>`;
  H=(a,el)=>{if(a==='mode')board(el.dataset.m)};return}
 const P=pool(),nm=mode==='pc'?['انت','الكمبيوتر']:['لاعب ١','لاعب ٢'],ks=shuf(['+100','+100','+200','+200','+300','+300','x2','steal','steal','swap','bomb','bomb']).map(k=>({k,o:0}));
 const lab=k=>({'+100':'+١٠٠','+200':'+٢٠٠','+300':'+٣٠٠',x2:'ضعف ×٢',steal:'سرقة',swap:'تبديل',bomb:'قنبلة'})[k];
 let sc=[0,0],tn=0,left=12,qu=null;
 const head=(m)=>`${tb('لوحة المفاجآت')}<div class="score"><div class="${tn===0?'on':''}"><small>${nm[0]}</small><b>${sc[0]}</b></div><div class="${tn===1?'on':''}"><small>${nm[1]}</small><b>${sc[1]}</b></div></div>${m?`<div class="msg">${E(m)}</div>`:''}`;
 const grid=m=>{A.innerHTML=head(m)+`<div class="bgrid">${ks.map((c,i)=>`<button class="bsq ${c.o?'open '+(/^\+|x2/.test(c.k)?'good':'bad'):''}" data-g="sq" data-i="${i}">${c.o?lab(c.k):i+1}</button>`).join('')}</div>`};
 const ask=()=>{if(left<=0)return end();const w=pick(P,1)[0];qu={w,os:opts(w,3,P)};
  A.innerHTML=head('')+`<div class="q"><b>دور ${E(nm[tn])}</b><div style="height:8px"></div>${playBtn(w,'اسمع الكلمة')}</div><div class="opts">${qu.os.map(enOpt).join('')}</div>`;say(w.clip);
  if(mode==='pc'&&tn===1)setTimeout(()=>res(Math.random()<.65),1600)};
 function res(r,el){document.querySelectorAll('.opt').forEach(o=>{o.style.pointerEvents='none';if(o.dataset.en===qu.w.en)o.classList.add('right');else if(el&&o===el)o.classList.add('wrong');else o.classList.add('dim')});sfx(r);
  setTimeout(()=>{qu=null;if(!r){tn=1-tn;grid(nm[1-tn]+' غلط. الدور على '+nm[tn]+'.');setTimeout(ask,1300);return}
   if(mode==='pc'&&tn===1){grid(nm[1]+' جاوب صح وبيختار مربع...');setTimeout(()=>rev(pick(ks.map((c,i)=>i).filter(i=>!ks[i].o),1)[0]),800);return}
   grid('صح! '+nm[tn]+'، اختار مربع.')},1400)}
 function rev(i){const c=ks[i];if(c.o)return;c.o=1;left--;const me=tn,ot=1-tn;let m;
  if(c.k[0]==='+'){sc[me]+=+c.k.slice(1);m=nm[me]+' خد '+c.k.slice(1)+' نقطة!'}else if(c.k==='x2'){sc[me]*=2;m=nm[me]+' ضاعف نقطه!'}
  else if(c.k==='steal'){const t=Math.min(150,sc[ot]);sc[ot]-=t;sc[me]+=t;m=nm[me]+' سرق '+t+' نقطة من '+nm[ot]+'!'}
  else if(c.k==='swap'){[sc[0],sc[1]]=[sc[1],sc[0]];m='تبديل! النقط اتبدلت.'}else{sc[me]=Math.max(0,sc[me]-150);m='قنبلة! '+nm[me]+' خسر ١٥٠ نقطة.'}
  sfx(c.k[0]==='+'||c.k==='x2'||c.k==='steal');tn=ot;grid(m);setTimeout(ask,1900)}
 function end(){const w=sc[0]===sc[1]?-1:sc[0]>sc[1]?0:1;addStars(w<=0?3:1,'board',sc[0]);
  A.innerHTML=`<div class="win"><div class="cup">${w===1&&mode==='pc'?'💪':'🏆'}</div><h2>${w<0?'تعادل!':E(nm[w])+' كسب!'}</h2><p class="sub">${nm[0]}: ${sc[0]} · ${nm[1]}: ${sc[1]}</p><button class="btn" data-g="again" data-game="board">العب تاني</button><button class="btn ghost" data-g="hub">كل الألعاب</button></div>`}
 H=(a,el)=>{if(a==='hear'){say(el.dataset.clip);return}
  if(a==='ans'){if(mode==='pc'&&tn===1)return;res(el.dataset.en===qu.w.en,el)}
  if(a==='sq'){if(qu||(mode==='pc'&&tn===1))return;rev(+el.dataset.i)}};
 if(SHOTM){sc=[300,150];ks[1].o=ks[4].o=ks[7].o=1;left=9;grid('صح! انت، اختار مربع.');return}
 ask();
}
const RUN={speed,meaning,memory,pop,build,board:()=>board(SHOTM?'pc':undefined)};
function play(id){stopA();cur=id;H=null;RUN[id]();window.scrollTo(0,0)}
function route(){const m=location.hash.match(/^#\/game\/([a-z]+)(?:\/(.+))?$/);if(m&&RUN[m[1]]){if(m[2])ctx.lesson=m[2];play(m[1])}else hub()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-g]');if(!el||el.tagName==='SELECT')return;const a=el.dataset.g;
 if(a==='hub'){location.hash='#/games';return}if(a==='play'){location.hash='#/game/'+el.dataset.game;return}if(a==='again'){play(el.dataset.game);return}if(H)H(a,el)});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.g==='lesson')ctx.lesson=e.target.value||null});
window.addEventListener('hashchange',route);
$('#stars').textContent=stars();
const S=new URLSearchParams(location.search).get('shot');
if(S==='hub')hub();else if(S&&RUN[S.replace('g-','')])play(S.replace('g-',''));else route();
})();
