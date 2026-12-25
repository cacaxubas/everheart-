#!/usr/bin/env python3
"""Embute a folha de recortes do dragao (dragao_prancha_sheet.png + dragao_prancha.json, gerados por tools/dragao_prancha.py)
dentro de src/index.html (o jogo e um arquivo unico). Troca SO a linha `sheet:` do objeto DR e a constante `const PR=`."""
import json, base64, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDX = os.path.join(ROOT, 'src/index.html')
d = json.load(open(os.path.join(ROOT, 'assets/images/dragao/dragao_prancha.json')))
r = d['rects']
minx = min(a[4] for a in r); maxx = max(a[4]+a[2] for a in r); miny = min(a[5] for a in r); maxy = max(a[5]+a[3] for a in r)
half = max(-minx, maxx) + 2
PR = dict(scale=d['scale'], bw=2*half, bh=-miny+maxy+4, ax=half, ay=-miny+1, rects=r, clips=d['clips'])
b64 = base64.b64encode(open(os.path.join(ROOT, 'assets/images/dragao/dragao_prancha_sheet.png'), 'rb').read()).decode()
lines = open(IDX, encoding='utf-8').read().split('\n')
i = [k for k,l in enumerate(lines) if l.startswith(" sheet:(typeof Image!=='undefined')?Object.assign(new Image(),{src:'data:image/png;base64,")]
j = [k for k,l in enumerate(lines) if l.startswith('const PR={')]
if len(i) != 1 or len(j) != 1: sys.exit('nao achei as linhas sheet:/const PR= (i=%s j=%s)' % (i, j))
lines[i[0]] = " sheet:(typeof Image!=='undefined')?Object.assign(new Image(),{src:'data:image/png;base64," + b64 + "'}):null,"
lines[j[0]] = "const PR=" + json.dumps(PR, separators=(',',':')) + ";   // prancha de animações do dragão (assets/images/dragao/prancha_animacoes.png → tools/dragao_prancha.py): recortes [x,y,w,h,ox,oy] + clipes {loop,f:[recortes],keys}"
open(IDX, 'w', encoding='utf-8').write('\n'.join(lines))
print('ok: folha embutida (%d KB base64), %d recortes, %d clipes' % (len(b64)//1024, len(r), len(d['clips'])))
