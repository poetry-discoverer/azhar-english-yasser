# run from site root after building lessons: python3 factory/build_track.py
import re,json,os
t=json.load(open('factory/titles.json',encoding='utf-8'))
PN={'w':('كلمات','🔤'),'g':('قواعد','📘'),'v':('دراسة الكلمات','🧠'),'x':('تعبيرات وتراكيب','🧩')}
rows=[];ids=[];nl=0
for k in sorted(t,key=int):
    n=int(k);ps=[p for p in 'wgvx' if os.path.exists(f'lessons/azhar-{n:02d}-{p}.html')]
    if not ps: continue
    nl+=1
    rows.append(f'<div class="lesson-sep fade" style="font-weight:900;margin:18px 0 6px">{t[k]}</div>')
    for p in ps:
        i=f'azhar-{n:02d}-{p}';ids.append(i)
        rows.append(f'<div class="node-row fade"> <a class="node" data-id="{i}" href="lessons/{i}.html" aria-label="{PN[p][0]}"><span class="em">{PN[p][1]}</span></a> <div class="node-label">{PN[p][0]}<small>A1</small></div> </div>')
H=open('track-azhar.html',encoding='utf-8').read()
H=re.sub(r'<div class="path">.*?</div> </div>\n</main>',lambda m:'<div class="path">'+''.join(rows)+'</div>\n</main>',H,count=1,flags=re.S)
H=re.sub(r'data-overall="[^"]*"','data-overall="'+','.join(ids)+'"',H)
H=re.sub(r'<span class="tag">\d+ درس متاح</span>',f'<span class="tag">{nl} درس متاح</span>',H)
H=re.sub(r'<script>window\.ALL_IDS=.*?;</script>','<script>window.ALL_IDS='+json.dumps(ids)+';</script>',H,count=1)
open('track-azhar.html','w',encoding='utf-8').write(H)
print(nl,'lessons',len(ids),'parts')
