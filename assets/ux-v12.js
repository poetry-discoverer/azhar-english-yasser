(function(){
if(document.getElementById('lhead'))document.body.classList.add('az-lesson');
function fix(){document.querySelectorAll('.pl-audio.pl-yt').forEach(function(a){var r=a.querySelector('.pl-row');if(!r||r.querySelector('.ux-more'))return;var b=document.createElement('button');b.type='button';b.className='ux-more';b.setAttribute('aria-label','خيارات الصوت: السرعة والتقديم');b.textContent='⋯';b.onclick=function(){a.classList.toggle('more')};var p=r.querySelector('.pl-play');if(p&&p.nextSibling)r.insertBefore(b,p.nextSibling);else r.appendChild(b)})}
fix();var c=document.getElementById('player')||document.body;new MutationObserver(fix).observe(c,{childList:true,subtree:true});
})();