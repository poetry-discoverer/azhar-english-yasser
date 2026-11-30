# run from site root: python3 factory/build_skills.py  (reads /downloads/azhar/skills/uN/*.txt, question JSONs in /downloads/azhar/skills/q/*.json, audio /tmp/sk/<id>.mp3)
import re,json,html,hashlib,os,glob,shutil
SRC='/downloads/azhar/skills'; BRAND='Azhar English for Yasser'
EN=re.compile(r"[A-Za-z][A-Za-z0-9'’\-\.]*(?:[ ,]+[A-Za-z][A-Za-z0-9'’\-\.]*)*")
def wrap(t):
    t=html.escape(t,quote=False)
    return EN.sub(lambda m:'<span class="en">'+m.group(0).rstrip(' ,.')+'</span>'+m.group(0)[len(m.group(0).rstrip(' ,.')):],t)
def U(l):
    if re.search('[\u0600-\u06FF]',l): return '<div class="u">'+wrap(l)+'</div>'
    return '<div class="u" dir="ltr" style="text-align:left"><span class="en">'+html.escape(l,quote=False)+'</span></div>'
def qstep(q):
    qq='<div dir="ltr" style="text-align:left">'+wrap(q['q']['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(q['q']['ar'],quote=False)+'</div>'
    opts=['<div dir="ltr" style="text-align:left">'+wrap(o['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(o['ar'],quote=False)+'</div>' for o in q['opts']]
    ex=[html.escape(x,quote=False) for x in q['why']]
    return {'t':'mc','h':'','q':qq,'opts':opts,'ans':q['ans'],'why':ex[q['ans']],'ex':ex,'nq':1}
Q={}
for f in glob.glob(f'{SRC}/q/*.json'):
    Q.update(json.load(open(f,encoding='utf-8'))['items'])
SK={'r':('قراءة','📖'),'l':('استماع','🎧'),'w':('كتابة','✍️')}
H0=open('factory/lesson_template.html',encoding='utf-8').read()
man=open('audio/manifest.js',encoding='utf-8').read(); m=json.loads(man[man.find('=')+1:].rstrip(';\n'))
pages={}
for f in sorted(glob.glob(f'{SRC}/u*/SK*.txt')):
    cid=os.path.basename(f)[:-4]; u=int(cid[2]); l=cid[4].lower()
    lines=[x.strip() for x in open(f,encoding='utf-8').read().split('\n') if x.strip()]
    tx=re.sub(r'\s+',' ',' '.join(lines))
    en=' '.join(x for x in lines[1:] if re.search('[A-Za-z]',x) and not re.search('[\u0600-\u06FF]',x))
    st=[{'t':'learn','h':'<div class="lead">'+wrap(lines[0])+'</div>'+''.join(U(x) for x in lines[1:]),'n':len(lines),'a':cid,'x':hashlib.md5(tx.encode()).hexdigest()[:8],'en':en}]
    st+=[qstep(q) for q in Q.get(cid,[])]
    a=f'/tmp/sk/{cid}.mp3'
    if not os.path.exists(a): print('NO AUDIO',cid); continue
    shutil.copy(a,f'audio/{cid}.mp3'); m['audio'][cid]=f'{cid}.mp3'
    pages.setdefault((u,l),[]).extend(st)
open('audio/manifest.js','w',encoding='utf-8').write('window.AUDIO_MANIFEST='+json.dumps(m)+';')
keys=sorted(pages); ids=[f'azhar-skills-u{u}-{l}' for u,l in keys]
os.makedirs('lessons',exist_ok=True)
for k,(u,l) in enumerate(keys):
    LID=ids[k]; st=pages[(u,l)]
    st=[{'t':'section','h':wrap(f'{SK[l][0]} {SK[l][1]}'),'p':l}]+st
    st.append({'t':'end','h':'','teaser':'تمرين المهارة اللي بعدها جاهز في صفحة المهارات','extra':''})
    for i,x in enumerate(st): x['i']=i
    js=json.dumps(st,ensure_ascii=False).replace('</','<\\/')
    TITLE=f'المهارات | الوحدة {u}: {SK[l][0]}'
    H=H0
    H=re.sub(r'<title>.*?</title>',f'<title>{html.escape(TITLE)} | {BRAND}</title>',H,count=1)
    H=re.sub(r'<h1>.*?</h1>',f'<h1>{html.escape(TITLE)}</h1>',H,count=1)
    H=re.sub(r'<div class="tags">.*?</div>',f'<div class="tags"><span class="tag">الوحدة {u}</span><span class="tag"><span class="em">{SK[l][1]}</span> {SK[l][0]}</span></div>',H,count=1,flags=re.S)
    H=H.replace('history-12',LID).replace('آداب الإنجليزية: قواعد وجرامر وشعر وأساطير',BRAND).replace('apple-mobile-web-app-title" content="آداب الإنجليزية"',f'apple-mobile-web-app-title" content="{BRAND}"').replace('content="آداب الإنجليزية"',f'content="{BRAND}"')
    a=H.find('window.STEPS=')+13;b=H.find(';</script>',a);H=H[:a]+js+H[b:]
    H=re.sub(r'<script>window\.ALL_IDS=.*?;</script>',lambda mm:'<script>window.ALL_IDS='+json.dumps(ids)+';</script>',H,count=1,flags=re.S)
    pv=ids[k-1] if k>0 else None; nx=ids[k+1] if k+1<len(ids) else None
    prev=f'<a class="btn ghost" href="{pv}.html"><span class="em">→</span> اللي قبله</a>' if pv else ''
    nxt=f'<a class="btn ghost" href="{nx}.html">اللي بعده <span class="em">←</span></a>' if nx else ''
    H=re.sub(r'<div class="navrow">.*?</div>',lambda mm:f'<div class="navrow">{prev}<a class="btn ghost" href="../track-skills.html">كل المهارات</a>{nxt}</div>',H,count=1,flags=re.S)
    open(f'lessons/{LID}.html','w',encoding='utf-8').write(H)
# track
rows=[];last=None
for k,(u,l) in enumerate(keys):
    if u!=last: rows.append(f'<div class="lesson-sep fade" style="font-weight:900;margin:18px 0 6px">الوحدة {u}</div>'); last=u
    i=ids[k]; rows.append(f'<div class="node-row fade"> <a class="node" data-id="{i}" href="lessons/{i}.html" aria-label="{SK[l][0]}"><span class="em">{SK[l][1]}</span></a> <div class="node-label">{SK[l][0]}<small>A1</small></div> </div>')
T=open('track-skills.html',encoding='utf-8').read()
GR=re.search(r'<style id="az-grid">.*?</style>',open('track-azhar.html',encoding='utf-8').read(),re.S).group(0)
T=re.sub(r'(?:<div class="overall.*?)?(?:<div class="plan-card|<div class="path">).*?</div></main>|<div class="overall.*?<div class="path">.*?</div>\n</main>',lambda mm:'<div class="overall fade" data-overall="'+','.join(ids)+'"> <div style="display:flex;justify-content:space-between;font-weight:900;margin-bottom:8px"><span>تقدمك</span><span><span data-count></span> · <span data-pct></span></span></div> <div class="bar"><i></i></div></div><div class="path">'+''.join(rows)+'</div></main>',T,count=1,flags=re.S)
T=re.sub(r'<span class="tag">قريبًا</span>',f'<span class="tag">{len(ids)} تمرين</span>',T)
T=re.sub(r'<script>window\.ALL_IDS=.*?;</script>','<script>window.ALL_IDS='+json.dumps(ids)+';</script>',T,count=1)
if 'az-grid' not in T: T=T.replace('</head>',GR+'</head>',1)
open('track-skills.html','w',encoding='utf-8').write(T)
print(len(ids),'skill pages')
