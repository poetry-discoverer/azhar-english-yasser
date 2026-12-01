/* VoiceCompare v1: record yourself, then compare with the original by ear.
   - Recording stays in the browser (getUserMedia + MediaRecorder). Nothing is uploaded.
   - No scoring, no speech recognition. The child compares by listening.
   - Brand-color agnostic: colors come from CSS variables (see vc.css).
   Usage:
     VoiceCompare.mount(hostEl, {
       original: 'audio/clip.mp3' | function(){ return url },   // required
       onSkip: function(){ ... go to next card ... },           // optional; shows the Skip button
       stopOthers: function(){ ... stop the page audio ... },   // optional
       rate: 1,                                                  // playback rate for the original
       maxMs: 8000,                                              // auto-stop
       text: { ...Arabic overrides... }                          // optional
     });  // returns {destroy()}. A new mount() destroys the previous one.
*/
(function(g){
  'use strict';
  var T={rec:'سجّل صوتك',stop:'وقّف',mine:'صوتي',orig:'الأصلي',both:'الاتنين ورا بعض',again:'سجّل تاني',skip:'تخطي',
    hint:'اسمع الأصلي، وبعدين سجّل صوتك وقارن بودنك.',recording:'بيسجّل… اتكلم دلوقتي',done:'تمام. اسمع صوتك واسمع الأصلي وقارن.',
    privacy:'التسجيل بيفضل على جهازك بس. مفيش حاجة بتترفع.',
    denied:'الميكروفون مش متاح دلوقتي. مفيش مشكلة، كمّل من غير تسجيل.',
    missing:'الجهاز ده مفيهوش ميكروفون أو المتصفح مش بيدعم التسجيل. مفيش مشكلة، كمّل.',
    insecure:'التسجيل بيشتغل بس على صفحة آمنة (https). مفيش مشكلة، كمّل.',
    fail:'حصلت مشكلة في التسجيل. جرّب تاني أو كمّل.',cont:'كمّل',noorig:'الصوت الأصلي مش متاح دلوقتي.'};
  var current=null;
  function pickMime(){
    var c=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];
    if(!g.MediaRecorder||!MediaRecorder.isTypeSupported) return '';
    for(var i=0;i<c.length;i++){ if(MediaRecorder.isTypeSupported(c[i])) return c[i]; }
    return '';
  }
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function btn(cls,label,icon){ var b=el('button','vc-btn '+cls); b.type='button'; if(icon){ var i=el('span','vc-ic',icon); i.setAttribute('aria-hidden','true'); b.appendChild(i); } b.appendChild(el('span','vc-lb',label)); return b; }
  function canRecord(){ return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&g.MediaRecorder); }
  function mount(host,o){
    if(!host) return {destroy:function(){}};
    if(current) current.destroy();
    o=o||{}; var L={}; for(var k in T) L[k]=(o.text&&o.text[k])||T[k];
    var root=el('div','vc'); root.setAttribute('dir','rtl'); root.setAttribute('role','group'); root.setAttribute('aria-label','تسجيل ومقارنة الصوت');
    var status=el('div','vc-status',L.hint); status.setAttribute('aria-live','polite');
    var row=el('div','vc-row'); var row2=el('div','vc-row vc-row2');
    var note=el('div','vc-note',L.privacy);
    root.appendChild(status); root.appendChild(row); root.appendChild(row2); root.appendChild(note);
    host.appendChild(root);
    var st={rec:null,stream:null,chunks:[],blob:null,url:null,timer:null,tick:null,mine:null,orig:null,seq:0,dead:false,t0:0};
    function origUrl(){ return typeof o.original==='function'?o.original():o.original; }
    function stopPlay(){ st.seq++; [st.mine,st.orig].forEach(function(a){ if(a){ try{a.pause()}catch(e){} } }); setPlaying(''); }
    function setPlaying(w){ root.setAttribute('data-playing',w); }
    function releaseStream(){ if(st.stream){ st.stream.getTracks().forEach(function(t){ try{t.stop()}catch(e){} }); st.stream=null; } }
    function stopRec(){ clearTimeout(st.timer); clearInterval(st.tick); if(st.rec&&st.rec.state!=='inactive'){ try{st.rec.stop()}catch(e){} } }
    function skip(){ stopRec(); stopPlay(); releaseStream(); var f=o.onSkip; destroy(); if(f) f(); }
    function mkSkip(){ if(!o.onSkip) return null; var b=btn('vc-skip',L.skip,'⏭'); b.onclick=skip; return b; }
    function clear(){ row.textContent=''; row2.textContent=''; }
    function render(mode,msg){
      clear(); root.setAttribute('data-mode',mode);
      var s=mkSkip();
      if(mode==='idle'||mode==='again'){
        status.textContent=mode==='idle'?L.hint:L.done;
        if(mode==='again'){
          var bm=btn('vc-mine',L.mine,'▶'); bm.onclick=function(){ playMine(); };
          var bo=btn('vc-orig',L.orig,'🔊'); bo.onclick=function(){ playOrig(); };
          var bb=btn('vc-both',L.both,'🔁'); bb.onclick=function(){ playBoth(); };
          row.appendChild(bm); row.appendChild(bo); row.appendChild(bb);
        } else {
          var bo2=btn('vc-orig',L.orig,'🔊'); bo2.onclick=function(){ playOrig(); }; row.appendChild(bo2);
        }
        var r=btn('vc-rec',mode==='again'?L.again:L.rec,'🎤'); r.onclick=start; row2.appendChild(r);
        if(s) row2.appendChild(s);
      } else if(mode==='recording'){
        status.textContent=L.recording;
        var sp=btn('vc-stop',L.stop,'⏹'); sp.onclick=stopRec; row.appendChild(sp);
        var tm=el('span','vc-time','0'); tm.setAttribute('aria-hidden','true'); row.appendChild(tm); st.tm=tm;
        if(s) row2.appendChild(s);
      } else if(mode==='error'){
        status.textContent=msg||L.fail;
        if(o.onSkip){ var c=btn('vc-cont',L.cont,'➡'); c.onclick=skip; row.appendChild(c); }
        var o2=btn('vc-orig',L.orig,'🔊'); o2.onclick=function(){ playOrig(); }; row2.appendChild(o2);
      }
    }
    function audioOf(kind,url){
      var a=st[kind]; if(!a){ a=new Audio(); a.preload='auto'; st[kind]=a; }
      a.onended=null; a.onerror=null; a.src=url; return a;
    }
    function quiet(){ if(o.stopOthers){ try{ o.stopOthers(); }catch(e){} } }
    function playOrig(done){
      stopPlay(); quiet(); var u=origUrl(); if(!u){ status.textContent=L.noorig; return; }
      var a=audioOf('orig',u); a.playbackRate=o.rate||1; setPlaying('orig'); var my=st.seq;
      a.onended=function(){ if(my===st.seq){ setPlaying(''); if(done) done(); } };
      a.onerror=function(){ setPlaying(''); status.textContent=L.noorig; };
      var p=a.play(); if(p&&p.catch) p.catch(function(){ setPlaying(''); });
    }
    function playMine(done){
      if(!st.url) return; stopPlay(); quiet();
      var a=audioOf('mine',st.url); a.playbackRate=1; setPlaying('mine'); var my=st.seq;
      a.onended=function(){ if(my===st.seq){ setPlaying(''); if(done) done(); } };
      var p=a.play(); if(p&&p.catch) p.catch(function(){ setPlaying(''); });
    }
    function playBoth(){
      playOrig(function(){ setTimeout(function(){ if(!st.dead) playMine(); },350); });
    }
    function start(){
      stopPlay(); quiet();
      if(!canRecord()){ render('error',(g.isSecureContext===false)?L.insecure:L.missing); return; }
      if(g.isSecureContext===false){ render('error',L.insecure); return; }
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
        if(st.dead){ stream.getTracks().forEach(function(t){t.stop()}); return; }
        st.stream=stream; st.chunks=[];
        var mt=pickMime(), rec;
        try{ rec=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream); }catch(e){ releaseStream(); render('error',L.fail); return; }
        st.rec=rec;
        rec.ondataavailable=function(e){ if(e.data&&e.data.size) st.chunks.push(e.data); };
        rec.onerror=function(){ releaseStream(); render('error',L.fail); };
        rec.onstop=function(){
          clearTimeout(st.timer); clearInterval(st.tick); releaseStream();
          if(st.dead) return;
          if(!st.chunks.length){ render('error',L.fail); return; }
          if(st.url){ try{URL.revokeObjectURL(st.url)}catch(e){} }
          st.blob=new Blob(st.chunks,{type:rec.mimeType||mt||'audio/webm'}); st.url=URL.createObjectURL(st.blob);
          render('again'); playBoth();
        };
        rec.start(); st.t0=Date.now(); render('recording');
        st.tick=setInterval(function(){ if(st.tm) st.tm.textContent=String(Math.floor((Date.now()-st.t0)/1000)); },250);
        st.timer=setTimeout(stopRec,o.maxMs||8000);
      }).catch(function(err){
        var n=err&&err.name;
        render('error',(n==='NotFoundError'||n==='OverconstrainedError')?L.missing:L.denied);
      });
    }
    function destroy(){
      if(st.dead) return; st.dead=true; stopRec(); stopPlay(); releaseStream();
      [st.mine,st.orig].forEach(function(a){ if(a){ try{ a.removeAttribute('src'); a.load(); }catch(e){} } });
      if(st.url){ try{URL.revokeObjectURL(st.url)}catch(e){} st.url=null; }
      if(root.parentNode) root.parentNode.removeChild(root);
      if(current===api) current=null;
    }
    var api={destroy:destroy,root:root};
    current=api;
    render(canRecord()?'idle':'error',canRecord()?null:((g.isSecureContext===false)?L.insecure:L.missing));
    return api;
  }
  g.VoiceCompare={mount:mount,destroy:function(){ if(current) current.destroy(); },supported:canRecord};
})(window);
