# usage: python3 factory/build_inpage.py FILE.json [...]  (site root). Inserts quiz-agent in-page questions (groups[].end_word|end_card + quiz[]) into lessons/<page>.html
import sys,re,json,html,os
EN=re.compile(r"[A-Za-z][A-Za-z0-9'’\-\.]*(?:[ ,]+[A-Za-z][A-Za-z0-9'’\-\.]*)*")
def wrap(t):
    t=html.escape(t,quote=False)
    return EN.sub(lambda m:'<span class="en">'+m.group(0).rstrip(' ,.')+'</span>'+m.group(0)[len(m.group(0).rstrip(' ,.')):],t)
def qstep(q,p):
    qq='<div dir="ltr" style="text-align:left">'+wrap(q['q']['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(q['q']['ar'],quote=False)+'</div>'
    opts=['<div dir="ltr" style="text-align:left">'+wrap(o['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(o['ar'],quote=False)+'</div>' for o in q['opts']]
    assert len(q['opts'])==4 and 0<=q['ans']<4 and len(q['why'])==4
    ex=[html.escape(x,quote=False) for x in q['why']]
    return {'t':'mc','h':'','q':qq,'opts':opts,'ans':q['ans'],'why':ex[q['ans']],'ex':ex,'nq':1,'p':p}
by={}
for f in sys.argv[1:]:
    d=json.load(open(f,encoding='utf-8')); by.setdefault(d['page'],[]).extend(d['groups'])
for page,groups in by.items():
    path=f'lessons/{page}.html'; s=open(path,encoding='utf-8').read()
    a=s.find('window.STEPS=')+13; dec=json.JSONDecoder(); st,e=dec.raw_decode(s[a:])
    st=[x for x in st if x['t']!='mc']  # replace any earlier in-page questions
    part=next(x['p'] for x in st if x['t']=='learn')
    out=[];pos=0;gi=0;n=0
    marks=[]
    cur=0
    for g in groups:
        if g.get('end_card_id'):
            key=g['end_card_id']; idx=next((i for i in range(cur,len(st)) if st[i]['t']=='learn' and st[i]['a']==key),None)
        else:
            key=(g.get('end_word') or g.get('end_card')).strip()
            idx=next((i for i in range(cur,len(st)) if st[i]['t']=='learn' and st[i]['k'].strip()==key),None)
        assert idx is not None,(page,key)
        marks.append((idx,g)); cur=idx+1
    ins={idx:g for idx,g in marks}
    for i,x in enumerate(st):
        out.append(x)
        if i in ins:
            for q in ins[i]['quiz']: out.append(qstep(q,part)); n+=1
    for i,x in enumerate(out): x['i']=i
    js=json.dumps(out,ensure_ascii=False).replace('</','<\\/')
    s=s[:a]+js+s[a+e:]
    open(path,'w',encoding='utf-8').write(s); print(page,'groups',len(groups),'questions',n,'steps',len(out))
