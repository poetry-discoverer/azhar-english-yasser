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
# (file glob, exam kind, number)
for n,g in [(1,'u1_1A'),(2,'u1_1B'),(7,'u3_3A'),(8,'u3_3B'),(9,'u3_3C'),(10,'u4_L10'),(11,'u4_L11'),(12,'u4_L12')]:
    fs=glob.glob(f'/downloads/azhar_{g}_lesson_exam-*.json')
    if not fs: continue
    d=json.load(open(fs[0],encoding='utf-8')); qs=d.get('questions') or d['quiz']; assert len(qs)==25,(g,len(qs))
    put(build(f'azhar-l{n}','lesson',f'امتحان الدرس {n} - Lesson {n} Exam',19,qs,f'azhar-{n:02d}-w'))
    for p in 'wgvx':
        if os.path.exists(f'lessons/azhar-{n:02d}-{p}.html'): LE[f'azhar-{n:02d}-{p}']=f'azhar-l{n}'
for u in (3,):
    fs=glob.glob(f'/downloads/azhar_u{u}_unit_exam-*.json')
    if fs:
        d=json.load(open(fs[0],encoding='utf-8')); qs=d.get('questions') or d['quiz']; assert len(qs)==45,len(qs)
        put(build(f'azhar-u{u}','unit',f'امتحان الوحدة {u} - Unit {u} Exam',34,qs,''))
E.sort(key=lambda e:(e['scope']!='lesson',int(re.sub(r'\D','',e['id']))))
open('assets/exams.js','w',encoding='utf-8').write('window.EXAMS='+json.dumps(E,ensure_ascii=False)+';')
json.dump(LE,open('assets/lessonexam.json','w',encoding='utf-8'),ensure_ascii=False)
print([ (e['id'],len(e['items'])) for e in E])
