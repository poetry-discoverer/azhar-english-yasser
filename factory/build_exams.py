# usage: python3 factory/build_exams.py   (site root). Adds quiz-agent exam JSONs to assets/exams.js + assets/lessonexam.json
import json,re,html,glob,os
EN=re.compile(r"[A-Za-z][A-Za-z0-9'’\-\.]*(?:[ ,]+[A-Za-z][A-Za-z0-9'’\-\.]*)*")
def wrap(t):
    t=html.escape(t,quote=False)
    return EN.sub(lambda m:'<span class="en">'+m.group(0).rstrip(' ,.')+'</span>'+m.group(0)[len(m.group(0).rstrip(' ,.')):],t)
def opt(o): return '<div dir="ltr" style="text-align:left">'+wrap(o['en'])+'</div><div class="ar-sub" dir="rtl">'+html.escape(o['ar'],quote=False)+'</div>'
def build(eid,scope,title,minutes,qs,page):
    items=[]
    for i,q in enumerate(qs,1):
        assert len(q['opts'])==4 and 0<=q['ans']<4 and len(q['why'])==4,(eid,i)
        items.append({'id':f'{eid}:q{i}','c':'azhar','l':page,'lt':title,'qh':q['q']['en'],'q':q['q']['ar'],'o':[opt(o) for o in q['opts']],'a':q['ans'],'ex':q['why']})
    return {'id':eid,'track':'azhar','scope':scope,'title':title,'minutes':minutes,'pass_percent':60,'back':'track-azhar.html','backT':'رجوع للكورس','items':items}
s=open('assets/exams.js',encoding='utf-8').read(); E=json.loads(s[s.find('=')+1:].rstrip(';\n'))
LE=json.load(open('assets/lessonexam.json',encoding='utf-8'))
def put(e):
    E[:]=[x for x in E if x['id']!=e['id']]; E.append(e)
def firstpage(n):
    for p in 'wgvx':
        if os.path.exists(f'lessons/azhar-{n:02d}-{p}.html'): return f'azhar-{n:02d}-{p}'
    return ''
def load(g):
    fs=glob.glob(f'/downloads/azhar_{g}-*.json')
    return json.load(open(fs[0],encoding='utf-8')) if fs else None
LESS=[(1,'u1_1A_lesson_exam'),(2,'u1_1B_lesson_exam'),(5,'L05_lesson_exam'),(6,'L06_lesson_exam'),(7,'L07_lesson_exam'),(8,'L08_lesson_exam'),(9,'L09_lesson_exam'),(10,'u4_L10_lesson_exam'),(11,'u4_L11_lesson_exam'),(12,'u4_L12_lesson_exam'),(13,'u5_L13_lesson_exam'),(14,'u5_L14_lesson_exam'),(15,'u5_L15_lesson_exam'),(16,'u6_L16_lesson_exam'),(17,'u6_L17_lesson_exam'),(18,'u6_L18_lesson_exam')]
for n,g in LESS:
    d=load(g)
    if not d: continue
    qs=d.get('questions') or d['quiz']; assert len(qs)==25,(g,len(qs))
    put(build(f'azhar-l{n}','lesson',f'امتحان الدرس {n} - Lesson {n} Exam',19,qs,firstpage(n)))
for n in range(1,19):
    for p in 'wgvx':
        if os.path.exists(f'lessons/azhar-{n:02d}-{p}.html') and any(e['id']==f'azhar-l{n}' for e in E): LE[f'azhar-{n:02d}-{p}']=f'azhar-l{n}'
for k in [k for k in LE if not os.path.exists(f'lessons/{k}.html')]: del LE[k]
for u in (3,4,5,6):
    d=load(f'u{u}_unit_exam')
    if d:
        qs=d.get('questions'); assert len(qs)==45,len(qs)
        put(build(f'azhar-u{u}','unit',f'امتحان الوحدة {u} - Unit {u} Exam',34,qs,''))
for r in (1,2):
    d=load(f'review{r}_exam')
    if d:
        qs=d['questions']; assert len(qs)==50,len(qs)
        put(build(f'azhar-r{r}','unit',f'امتحان المراجعة {r} - Review {r} Exam',38,qs,''))
ORD=['azhar-u1','azhar-u2','azhar-u3','azhar-r1','azhar-u4','azhar-u5','azhar-u6','azhar-r2']
E.sort(key=lambda e:(e['scope']!='lesson',int(re.sub(r'\D','',e['id'])) if e['scope']=='lesson' else ORD.index(e['id'])))
open('assets/exams.js','w',encoding='utf-8').write('window.EXAMS='+json.dumps(E,ensure_ascii=False)+';')
json.dump(LE,open('assets/lessonexam.json','w',encoding='utf-8'),ensure_ascii=False)
print([ (e['id'],len(e['items'])) for e in E])
