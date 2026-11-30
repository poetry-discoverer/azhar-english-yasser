# usage: python3 factory/build_azhar.py N   (run from site root). Builds lessons/azhar-NN.html from /downloads/azhar/lNN_voice/*.txt
import sys,re,json,html,hashlib,os,glob
N=int(sys.argv[1]); NN=f'{N:02d}'; LID=f'azhar-{NN}'
SRC='/downloads/azhar'; ROOT=os.getcwd()
BRAND='Azhar English for Yasser'
EN=re.compile(r"[A-Za-z][A-Za-z0-9'’\-\.]*(?:[ ,]+[A-Za-z][A-Za-z0-9'’\-\.]*)*")
def wrap(t):
    t=html.escape(t,quote=False)
    return EN.sub(lambda m:'<span class="en">'+m.group(0).rstrip(' ,.')+'</span>'+m.group(0)[len(m.group(0).rstrip(' ,.')):],t)
words={}
p=f'{SRC}/l{NN}_words_v2.txt'
if os.path.exists(p):
    for ln in open(p,encoding='utf-8'):
        f=ln.rstrip('\n').split('|')
        if len(f)>=4: words[f[0].strip()]=f
files=sorted(glob.glob(f'{SRC}/l{NN}_voice/*.txt'))
def key(f):
    b=os.path.basename(f)[4:-4]; return ('WDCSAEPFG'.index(b[0]) if b[0] in 'WDCSAEPFG' else 9, b)
files.sort(key=key)
SEC={'W':'الجزء الأول: الكلمات 🔤','G':'الجزء التاني: القواعد 📘'}
steps=[];ids=[];last=None
for f in files:
    cid=os.path.basename(f)[:-4]; typ=cid[4]
    grp='W' if typ=='W' else ('G' if typ=='G' else 'S')
    if grp!=last:
        steps.append({'t':'section','h':wrap({'W':SEC['W'],'G':SEC['G'],'S':'الجزء التاني: دراسة الكلمات 🧠'}[grp])}); last=grp
    lines=[l.strip() for l in open(f,encoding='utf-8').read().split('\n') if l.strip()]
    tx=re.sub(r'\s+',' ',' '.join(lines))
    if typ=='W':
        w=words.get(lines[0].strip(),None)
        lead=lines[0]+('  '+w[2] if w else '')
        h='<div class="lead">'+wrap(lead)+'</div>'+''.join('<div class="u">'+wrap(l)+'</div>' for l in lines[1:])
        en=' '.join(l for l in lines if re.search('[A-Za-z]',l) and not re.search('[\u0600-\u06FF]',l))
    else:
        h='<div class="lead">'+wrap(lines[0])+'</div>'+''.join('<div class="u">'+wrap(l)+'</div>' for l in lines[1:])
        en=' '.join(l for l in lines[1:] if re.search('[A-Za-z]',l) and not re.search('[\u0600-\u06FF]',l))
    steps.append({'t':'learn','h':h,'n':len(lines),'a':cid,'x':hashlib.md5(tx.encode()).hexdigest()[:8],'en':en}); ids.append(cid)
# quizzes: /downloads/azhar/quiz/lNN_*.json (quiz agent format: groups[].cards + groups[].quiz)
def qstep(q):
    qq=wrap(q['q']['en'])+'<br><span class="ar-sub" dir="rtl">'+html.escape(q['q']['ar'],quote=False)+'</span>'
    opts=[wrap(o['en'])+'<br><span class="ar-sub" dir="rtl">'+html.escape(o['ar'],quote=False)+'</span>' for o in q['opts']]
    ex=[html.escape(x,quote=False) for x in q['why']]
    return {'t':'mc','h':'','q':qq,'opts':opts,'ans':q['ans'],'why':ex[q['ans']],'ex':ex,'nq':1}
firstline={}
for s_ in steps:
    if s_['t']=='learn': firstline[re.sub(r'<[^>]+>','',s_['h'].split('</div>')[0]).split('  ')[0].replace('&#x27;',"'").strip()]=s_['a']
ins={}
for qf in sorted(glob.glob(f'{SRC}/quiz/l{NN}_*.json')):
    d=json.load(open(qf,encoding='utf-8'))
    for g in d['groups']:
        last=g['cards'][-1]['word'].strip()
        aid=firstline.get(html.unescape(last)) or firstline.get(last)
        assert aid,('no card for',last)
        ins.setdefault(aid,[]).extend(qstep(q) for q in g['quiz'])
out=[]
for s_ in steps:
    out.append(s_)
    if s_['t']=='learn' and s_['a'] in ins: out+=ins[s_['a']]
steps=out
teaser='الدرس اللي بعده بيجيلك كمان شوية' if N<18 else 'مبروك! خلصت كل الدروس'
steps.append({'t':'end','h':'','teaser':teaser,'extra':''})
for i,s in enumerate(steps): s['i']=i
js=json.dumps(steps,ensure_ascii=False).replace('</','<\\/')
H=open('factory/lesson_template.html',encoding='utf-8').read()
TITLE=json.load(open('factory/titles.json',encoding='utf-8'))[str(N)]
H=re.sub(r'<title>.*?</title>',f'<title>{html.escape(TITLE)} | {BRAND}</title>',H,count=1)
H=re.sub(r'<h1>.*?</h1>',f'<h1>{html.escape(TITLE)}</h1>',H,count=1)
H=re.sub(r'<div class="tags">.*?</div>',f'<div class="tags"><span class="tag">الدرس {N}</span><span class="tag"><span class="em">🔤</span> كلمات وقواعد</span></div>',H,count=1,flags=re.S)
H=H.replace('history-12',LID).replace('آداب الإنجليزية: قواعد وجرامر وشعر وأساطير',BRAND).replace('apple-mobile-web-app-title" content="آداب الإنجليزية"',f'apple-mobile-web-app-title" content="{BRAND}"').replace('content="آداب الإنجليزية"',f'content="{BRAND}"')
i=H.find('window.STEPS=')+13;j=H.find(';</script>',i);H=H[:i]+js+H[j:]
allids=json.load(open('factory/titles.json',encoding='utf-8'))
LIDS=[f'azhar-{int(k):02d}' for k in sorted(allids,key=int)]
H=re.sub(r'<script>window\.ALL_IDS=.*?;</script>',lambda m:'<script>window.ALL_IDS='+json.dumps(LIDS)+';</script>',H,count=1,flags=re.S)
prev=f'<a class="btn ghost" href="azhar-{N-1:02d}.html"><span class="em">→</span> الدرس اللي قبله</a>' if f'{N-1}' in allids and N>1 and os.path.exists(f'lessons/azhar-{N-1:02d}.html') else ''
nxt=f'<a class="btn ghost" href="azhar-{N+1:02d}.html">الدرس اللي بعده <span class="em">←</span></a>' if os.path.exists(f'lessons/azhar-{N+1:02d}.html') else ''
H=re.sub(r'<div class="navrow">.*?</div>',lambda m:f'<div class="navrow">{prev}<a class="btn ghost" href="../track-azhar.html">كل دروس الكورس</a>{nxt}</div>',H,count=1,flags=re.S)
os.makedirs('lessons',exist_ok=True); open(f'lessons/{LID}.html','w',encoding='utf-8').write(H)
# audio
os.makedirs('audio',exist_ok=True)
man=open('audio/manifest.js',encoding='utf-8').read()
m=json.loads(man[man.find('=')+1:].rstrip(';\n'))
import shutil
miss=[]
for cid in ids:
    s=f'/tmp/a1/l{NN}a/{cid}.mp3'
    if os.path.exists(s): shutil.copy(s,f'audio/{cid}.mp3'); m['audio'][cid]=f'{cid}.mp3'
    else: miss.append(cid)
open('audio/manifest.js','w',encoding='utf-8').write('window.AUDIO_MANIFEST='+json.dumps(m)+';')
print(LID,'cards',len(ids),'steps',len(steps),'missing audio',miss)
