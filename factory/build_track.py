# run from site root after building lessons: python3 factory/build_track.py
import re,json,os
t=json.load(open('factory/titles.json',encoding='utf-8'))
PN={'w':('كلمات','🔤'),'g':('قواعد','📘'),'v':('دراسة الكلمات','🧠'),'x':('تعبيرات وتراكيب','🧩')}
CSS='''<style id="az-grid">.path{display:grid!important;grid-template-columns:1fr 1fr;gap:12px;padding:0 4px}.path .lesson-sep{grid-column:1/-1}.path .node-row{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:120px;margin:0!important;padding:14px 8px;border-radius:18px;background:#fff;border:1px solid #d9e6ef;box-shadow:0 2px 8px rgba(40,90,130,.08);text-align:center}.path .node-row .node{margin:0!important}.path .node-label{font-weight:800;text-align:center;margin:0!important}</style>'''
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
H=re.sub(r'<div class="path">.*?</div>\n</main>',lambda m:'<div class="path">'+''.join(rows)+'</div>\n</main>',H,count=1,flags=re.S)
H=re.sub(r'data-overall="[^"]*"','data-overall="'+','.join(ids)+'"',H)
H=re.sub(r'<span class="tag">\d+ (?:دروس متاحة|درس متاح)</span>',f'<span class="tag">{nl} درس متاح</span>',H)
H=re.sub(r'<script>window\.ALL_IDS=.*?;</script>','<script>window.ALL_IDS='+json.dumps(ids)+';</script>',H,count=1)
H=H.replace('</head>',CSS+'</head>',1) if 'az-grid' not in H else H
open('track-azhar.html','w',encoding='utf-8').write(H)
print(nl,'lessons',len(ids),'parts')
