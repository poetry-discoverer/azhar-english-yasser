# usage: python3 factory/build_azhar.py N   (run from site root). Builds lessons/azhar-NN.html from /downloads/azhar/lNN_voice/*.txt
import sys,re,json,html,hashlib,os,glob
N=int(sys.argv[1]); NN=f'{N:02d}'; LID=f'azhar-{NN}'
SRC='/downloads/azhar'; ROOT=os.getcwd()
BRAND='For You'
EN=re.compile(r"[A-Za-z][A-Za-z0-9'’\-\.]*(?:[ ,]+[A-Za-z][A-Za-z0-9'’\-\.]*)*")
def fixp(h):
    h=re.sub(r'</span>([?!]+)',r'\1</span>',h)
    h=re.sub(r'<span class="en">([A-Z][^<]*? [^<]*?)</span>\.(?=\s*(?:=|<|$|\())',r'<span class="en">\1.</span>',h)
    h=re.sub(r'\(<span class="en">([^<]*)</span>\)',r'<span class="en">(\1)</span>',h)
    return h
def wrap(t):
    t=html.escape(t,quote=False)
    return fixp(EN.sub(lambda m:'<span class="en">'+m.group(0).rstrip(' ,.')+'</span>'+m.group(0)[len(m.group(0).rstrip(' ,.')):],t))
def U(l):
    if re.search('[\u0600-\u06FF]',l): return '<div class="u">'+wrap(l)+'</div>'
    return '<div class="u" dir="ltr" style="text-align:left"><span class="en">'+html.escape(l,quote=False)+'</span></div>'
words={}
p=f'{SRC}/l{NN}_words_v2.txt'
if os.path.exists(p):
    for ln in open(p,encoding='utf-8'):
        f=ln.rstrip('\n').split('|')
        if len(f)>=4: words[f[0].strip()]=f
files=sorted(glob.glob(f'{SRC}/l{NN}_voice/*.txt'))
def key(f):
    b=os.path.basename(f)[4:-4]; return ('WDCSAEPFG'.index(b[0]) if b[0] in 'WDCSAEPFG' else 9, int(re.sub(r'\D','',b) or 0), b)
files.sort(key=key)
PART={'W':'w','G':'g','A':'v','S':'v','D':'v','F':'v','C':'x','E':'x','P':'x'}
PNAME={'w':('كلمات','🔤','الكلمات'),'g':('قواعد','📘','القواعد'),'v':('دراسة الكلمات','🧠','دراسة الكلمات'),'x':('تعبيرات وتراكيب','🧩','التعبيرات والتراكيب')}
PORDER='wgvx'
SEC={'W':'الجزء الأول: الكلمات 🔤','G':'الجزء التاني: القواعد 📘'}
steps=[];ids=[];last=None
for f in files:
    cid=os.path.basename(f)[:-4]; typ=cid[4]
    grp=PART.get(typ,'v')
    if grp!=last:
        steps.append({'t':'section','h':wrap(PNAME[grp][2]+' '+PNAME[grp][1]),'p':grp}); last=grp
    lines=[l.strip() for l in open(f,encoding='utf-8').read().split('\n') if l.strip()]
    tx=re.sub(r'\s+',' ',' '.join(lines))
    if typ=='W':
        w=words.get(lines[0].strip(),None)
        ip='' if True else ('<span class="ipa" dir="ltr" style="unicode-bidi:isolate;white-space:nowrap;margin-inline-start:.6em;opacity:.75">'+html.escape(w[2],quote=False)+'</span>') if w else ''
        h='<div class="lead" dir="ltr" style="text-align:left"><span class="en">'+html.escape(lines[0].strip(),quote=False)+'</span>'+ip+'</div>'+''.join(U(l) for l in lines[1:])
        en=' '.join(l for l in lines if re.search('[A-Za-z]',l) and not re.search('[\u0600-\u06FF]',l))
    else:
        h='<div class="lead">'+wrap(lines[0])+'</div>'+''.join(U(l) for l in lines[1:])
        en=' '.join(l for l in lines[1:] if re.search('[A-Za-z]',l) and not re.search('[\u0600-\u06FF]',l))
    steps.append({'k':lines[0].strip(),'p':grp,'t':'learn','h':h,'n':len(lines),'a':cid,'x':hashlib.md5(tx.encode()).hexdigest()[:8],'en':en}); ids.append(cid)
# quizzes: /downloads/azhar/quiz/lNN_*.json (quiz agent format: groups[].cards + groups[].quiz)
def qstep(q):
    qq='<div dir="ltr" style="text-align:left">'+wrap(q['q']['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(q['q']['ar'],quote=False)+'</div>'
    opts=['<div dir="ltr" style="text-align:left">'+wrap(o['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(o['ar'],quote=False)+'</div>' for o in q['opts']]
    ex=[html.escape(x,quote=False) for x in q['why']]
    return {'t':'mc','h':'','q':qq,'opts':opts,'ans':q['ans'],'why':ex[q['ans']],'ex':ex,'nq':1}
firstline={}
for s_ in steps:
    if s_['t']=='learn': firstline[s_['k']]=s_['a']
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
    if s_['t']=='learn' and s_['a'] in ins:
        for q_ in ins[s_['a']]: q_['p']=s_['p']
        out+=ins[s_['a']]
steps=out
allt=json.load(open('factory/titles.json',encoding='utf-8'))
TOP=allt.get(str(N),f'الدرس {N}')
parts=[p for p in PORDER if any(x.get('p')==p for x in steps)]
H0=open('factory/lesson_template.html',encoding='utf-8').read()
def pid(n,p): return f'azhar-{n:02d}-{p}'
def allparts():
    r=[]
    for k in sorted(allt,key=int):
        n=int(k)
        for p in PORDER:
            if os.path.exists(f'lessons/{pid(n,p)}.html') or (n==N and p in parts): r.append(pid(n,p))
    return r
LIDS=allparts()
for p in parts:
    LID=pid(N,p)
    st=[dict(x) for x in steps if x.get('p')==p]
    st.append({'t':'end','h':'','teaser':'','extra':''})
    for i_,x in enumerate(st): x['i']=i_
    js=json.dumps(st,ensure_ascii=False).replace('</','<\\/')
    H=H0
    TITLE=f'{TOP} | {PNAME[p][0]}'
    H=re.sub(r'<title>.*?</title>',f'<title>{html.escape(TITLE)} | {BRAND}</title>',H,count=1)
    H=re.sub(r'<h1>.*?</h1>',f'<h1>{html.escape(TITLE)}</h1>',H,count=1)
    H=re.sub(r'<div class="tags">.*?</div>',f'<div class="tags"><span class="tag">الدرس {N}</span><span class="tag"><span class="em">{PNAME[p][1]}</span> {PNAME[p][0]}</span></div>',H,count=1,flags=re.S)
    H=H.replace('history-12',LID).replace('آداب الإنجليزية: قواعد وجرامر وشعر وأساطير',BRAND).replace('apple-mobile-web-app-title" content="آداب الإنجليزية"',f'apple-mobile-web-app-title" content="{BRAND}"').replace('content="آداب الإنجليزية"',f'content="{BRAND}"')
    a=H.find('window.STEPS=')+13;b=H.find(';</script>',a);H=H[:a]+js+H[b:]
    H=re.sub(r'<script>window\.ALL_IDS=.*?;</script>',lambda m:'<script>window.ALL_IDS='+json.dumps(LIDS)+';</script>',H,count=1,flags=re.S)
    k=parts.index(p)
    pv=(pid(N,parts[k-1]) if k>0 else None); nx=(pid(N,parts[k+1]) if k+1<len(parts) else (LIDS[LIDS.index(LID)+1] if LID in LIDS and LIDS.index(LID)+1<len(LIDS) else None))
    prev=f'<a class="btn ghost" href="{pv}.html"><span class="em">→</span> الجزء اللي قبله</a>' if pv else ''
    nxt=f'<a class="btn ghost" href="{nx}.html">'+('الجزء اللي بعده' if k+1<len(parts) else 'الدرس اللي بعده')+' <span class="em">←</span></a>' if nx else ''
    H=re.sub(r'<div class="navrow">.*?</div>',lambda m:f'<div class="navrow">{prev}<a class="btn ghost" href="../track-azhar.html">كل دروس الكورس</a>{nxt}</div>',H,count=1,flags=re.S)
    os.makedirs('lessons',exist_ok=True); open(f'lessons/{LID}.html','w',encoding='utf-8').write(H)
    print('built',LID)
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
