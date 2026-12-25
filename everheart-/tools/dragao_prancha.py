#!/usr/bin/env python3
"""
Everheart - Dragao final: pipeline da PRANCHA DE ANIMACOES -> sprite sheet do jogo.

Entrada : assets/images/dragao/prancha_animacoes.png   (prancha original do usuario, 1536x1024)
Saida   : assets/images/dragao/dragao_prancha_sheet.png  (todos os quadros, recortes individuais, transparencia)
          assets/images/dragao/dragao_prancha.json       (clipes, retangulos, ancora, quadros intermediarios)

Etapas
  1. mascara do fundo (quase branco), remocao dos rotulos das linhas
  2. separacao dos quadros de cada animacao (componentes conexos / watershed; o Sopro usa sementes manuais)
  3. recorte de cada quadro com alfa suave e cor "descontaminada" (sem halo branco)
  4. alinhamento (chao + pes) entre quadros, sem NENHUMA mudanca de escala por quadro
  5. quadros intermediarios por fluxo optico (DIS) entre quadros vizinhos de cada clipe
  6. escala unica para o tamanho de jogo, empacotamento em uma folha + JSON

Uso:  python3 tools/dragao_prancha.py            (precisa de numpy, scipy, scikit-image, opencv e Pillow)
O jogo NUNCA mostra a prancha inteira: so os recortes individuais desta folha.
"""
import json, os, sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi
from skimage.segmentation import watershed

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'assets/images/dragao/prancha_animacoes.png')
OUT_PNG = os.path.join(ROOT, 'assets/images/dragao/dragao_prancha_sheet.png')
OUT_JSON = os.path.join(ROOT, 'assets/images/dragao/dragao_prancha.json')

SCALE = 0.65            # escala unica (prancha -> pixels do jogo 320x180)
CW, CH = 360, 220       # canvas de trabalho (pixels da prancha)
AX, GY = 160, 200       # ancora: x do tronco, y do chao (AX*SCALE e GY*SCALE inteiros)

# rotulos (caixas) a remover  x0,y0,x1,y1
LABELS = [(12,15,232,48),(784,15,952,48),(12,218,228,252),(784,218,998,252),(12,412,214,446),
          (942,412,1130,446),(12,604,280,638),(982,604,1144,638),(12,815,172,845),(658,815,745,845)]
# clipe : ((y0,y1), x0, x1, n_quadros)
ROWS = {'idle':((50,215),10,771,5),'walk':((50,215),782,1529,5),'garra':((255,405),15,767,4),
        'cauda':((255,405),783,1528,5),'sopro':((448,600),12,942,6),'rugido':((448,600),962,1532,4),
        'transf':((615,810),11,982,6),'dano':((615,810),986,1528,4),'atord':((858,1015),11,611,4),
        'morte':((858,1015),638,1524,6)}
# sementes manuais (x,y na prancha) - quadros colados que o algoritmo nao separa sozinho
SEEDS = {'sopro':[[(85,535)],[(225,540)],[(365,540)],[(515,545)],
                  [(700,552),(650,560),(745,558),(630,556)],[(855,545)]]}
# quadros descartados: Sopro 4 traz o feixe pintado por cima do corpo (o feixe e desenhado em codigo)
SKIP = {('sopro',4)}
# sequencias de reproducao (indices dos quadros originais); loop = ciclo fechado
# Entrada inteira = quadro do mesmo clipe; ('clipe',n) = quadro de outro clipe. Garra e Cauda abrem (e a Cauda fecha) na postura
# de repouso (idle 0), assim o dragao entra e sai dos golpes sem trocar de imagem de uma vez; atord_in/atord_out e rugido_out sao pontes.
IDLE0 = ('idle',0)
SEQ = {'idle':([0,1,2,3,4],True),'walk':([0,1,2,3,4],True),'garra':([IDLE0,0,1,2,3],False),
       'cauda':([IDLE0,0,1,2,3,4,IDLE0],False),'sopro':([0,1,2,3,5],False),'rugido':([0,1,2,3],False),
       'transf':([0,1,2,3,4,5],False),'dano':([0,1,2,3],False),'atord':([0,1,2,3],True),
       'morte':([0,1,2,3,4,5],False),
       'atord_in':([IDLE0,('atord',0)],False),'atord_out':([('atord',0),IDLE0],False),'rugido_out':([('rugido',3),IDLE0],False)}

def log(*a): print(*a, file=sys.stderr)

# ------------------------------------------------------------------ 1/2/3: recorte
def cut_frames():
    rgb = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
    m = rgb.min(axis=2) < 228
    for (x0,y0,x1,y1) in LABELS: m[y0-8:y1+8, x0-8:x1+8] = False
    frames = {}
    for k,((y0,y1),x0,x1,n) in ROWS.items():
        sub = m[y0:y1, x0:x1]
        ws = split_manual(sub,x0,y0,SEEDS[k]) if k in SEEDS else split_row(sub,n)
        for f in range(n):
            frames[(k,f)] = make_frame(rgb, ws, f, k, x0, y0, x1)
    return frames

def _fill_rest(sub, ws):
    rest = sub & (ws == 0)
    if rest.any():
        idx = ndi.distance_transform_edt(ws == 0, return_indices=True)[1]
        ws2 = ws[idx[0], idx[1]]
        ws[rest] = ws2[rest]
    return ws

def split_manual(sub,x0,y0,seeds):
    mk = np.zeros(sub.shape,int)
    for k,pts in enumerate(seeds):
        for (sx,sy) in pts:
            cy,cx = sy-y0, sx-x0
            mk[max(0,cy-3):cy+4, max(0,cx-3):cx+4] = k+1
    mk[~sub] = 0
    ws = watershed(-ndi.distance_transform_edt(sub), mk, mask=sub)
    return _fill_rest(sub, ws)

def split_row(sub,n,minbig=2500):
    lab,nl = ndi.label(sub)
    sizes = ndi.sum(sub,lab,range(1,nl+1))
    big = [i+1 for i,s in enumerate(sizes) if s >= minbig]
    markers = None
    if len(big) == n:
        markers = np.zeros_like(lab)
        for k,i in enumerate(big): markers[lab==i] = k+1
    else:
        e = sub.copy()
        for it in range(1,40):
            e = ndi.binary_erosion(e)
            l2,n2 = ndi.label(e); s2 = ndi.sum(e,l2,range(1,n2+1))
            bg = [i+1 for i,s in enumerate(s2) if s >= 400]
            if len(bg) == n:
                markers = np.zeros_like(l2)
                for k,i in enumerate(bg): markers[l2==i] = k+1
                break
        if markers is None: raise SystemExit('nao consegui separar os quadros')
    cs = [ndi.center_of_mass(markers==k+1)[1] for k in range(n)]
    remap = np.zeros(n+1,int)
    for new,old in enumerate(np.argsort(cs)): remap[old+1] = new+1
    markers = remap[markers]
    ws = watershed(-ndi.distance_transform_edt(sub), markers, mask=sub)
    return _fill_rest(sub, ws)

def make_frame(rgb, ws, f, k, x0, y0, x1):
    ys,xs = np.where(ws==f+1)
    pad = 4
    Y0 = max(0,ys.min()-pad); Y1 = ys.max()+1+pad; X0 = xs.min()-pad; X1 = xs.max()+1+pad
    gy0,gy1,gx0,gx1 = y0+Y0, y0+Y1, x0+X0, x0+X1
    crop = rgb[gy0:gy1, gx0:gx1]
    fmc = np.zeros((Y1-Y0, X1-X0), bool)
    sw = ws[Y0:Y1, max(X0,0):min(X1,x1-x0)] == f+1
    fmc[:sw.shape[0], (max(X0,0)-X0):(max(X0,0)-X0)+sw.shape[1]] = sw
    if (k,f) == ('sopro',3):       # tira restos claros do feixe do quadro vizinho
        gxx = np.arange(gx0,gx1)[None,:].repeat(gy1-gy0,0)
        wisp = (crop.min(axis=2) > 105) & (gxx >= 565)
        fmc &= ~ndi.binary_dilation(wisp, iterations=1)
        l3,n3 = ndi.label(fmc); sz = ndi.sum(fmc,l3,range(1,n3+1))
        fmc = (l3 == 1+int(np.argmax(sz)))
    mn0 = crop.min(axis=2)
    filled = ndi.binary_fill_holes(fmc); holes = filled & ~fmc
    hl,hn = ndi.label(holes)
    for i in range(1,hn+1):          # brilhos pequenos entram; vaos de fundo entre as patas ficam transparentes
        hm = hl==i; a = hm.sum()
        if a <= 6 or (a < 200 and mn0[hm].mean() < 222): fmc |= hm
    inner = ndi.binary_erosion(fmc, iterations=1)
    soft = np.clip((250-mn0)/50.0, 0, 1)
    ring = ndi.binary_dilation(fmc, iterations=1) & ~inner
    alpha = np.where(inner, 1.0, np.where(ring, soft, 0.0))
    idx = ndi.distance_transform_edt(~inner, return_indices=True)[1]
    col = np.where(inner[...,None], crop, crop[idx[0], idx[1]])
    rgba = np.dstack([col, alpha*255]).clip(0,255).astype(np.float32)
    return dict(im=rgba, gx=gx0, gy=gy0)

# ------------------------------------------------------------------ 4: alinhamento
def sig(pm):
    a = pm[...,3]/255.0
    un = pm[...,:3]/np.maximum(a[...,None],1e-3)
    l = (0.3*un[...,0]+0.59*un[...,1]+0.11*un[...,2])/255.0
    return (a*0.6 + a*l*0.4).astype(np.float32)

def place(rgba, dx, dy):
    M = np.float32([[1,0,dx],[0,1,dy]])
    pm = rgba.copy(); pm[...,:3] *= pm[...,3:]/255.0
    return cv2.warpAffine(pm, M, (CW,CH), flags=cv2.INTER_LINEAR, borderValue=0)   # premultiplicado, alfa 0..255

def align(frames):
    base = {}
    for k,(_,_,_,n) in ROWS.items():
        bots = []
        for f in range(n):
            fr = frames[(k,f)]; a = fr['im'][...,3] > 128
            bots.append(fr['gy'] + np.where(a.any(axis=1))[0].max())
        base[k] = int(np.median(bots))
    def init(k,fr):
        a = fr['im'][...,3] > 128; xs = np.where(a)[1]
        return AX - (fr['gx']+xs.mean()) + fr['gx'], GY - base[k] + fr['gy']
    ref = frames[('idle',0)]
    ox,oy = init('idle',ref); refimg = place(ref['im'],ox,oy); refsig = sig(refimg)
    ys,xs = np.where(refimg[...,3] > 128)
    bx0,bx1 = xs.min(), xs.max(); W = bx1-bx0
    tx0,tx1 = int(bx0+.28*W)-15, int(bx0+.70*W)+15
    R = 40
    canvases = {}
    for k,(_,_,_,n) in ROWS.items():
        prev = refsig
        for f in range(n):
            if (k,f) in SKIP: continue
            fr = frames[(k,f)]
            ox,oy = init(k,fr)
            s = sig(place(fr['im'],ox,oy))
            tpl = prev[GY-30:GY+1, tx0:tx1]
            sea = s[GY-33:GY+4, tx0-R:tx1+R]
            r = cv2.matchTemplate(sea.astype(np.float32), tpl.astype(np.float32), cv2.TM_CCOEFF_NORMED)
            _,mx,_,loc = cv2.minMaxLoc(r); px,py = loc
            sxx = 0.0
            if 0 < px < r.shape[1]-1:
                a_,b_,c_ = r[py,px-1], r[py,px], r[py,px+1]; den = a_-2*b_+c_
                sxx = 0.5*(a_-c_)/den if abs(den) > 1e-9 else 0
            sx = -((px+sxx)-R); sy = float(np.clip(-(py-3), -1.5, 1.5))
            img = place(fr['im'], ox+sx, oy+sy)
            canvases[(k,f)] = img
            prev = sig(img)
            log('  alinhado %s %d  corr %.2f  dx %.1f' % (k,f,mx,sx))
    return canvases

# ------------------------------------------------------------------ 5: intermediarios (fluxo optico)
def gray_of(pm):
    a = pm[...,3:]/255.0
    comp = pm[...,:3] + (1-a)*128.0          # composto sobre cinza medio
    g = (0.3*comp[...,0]+0.59*comp[...,1]+0.11*comp[...,2])
    return np.clip(g,0,255).astype(np.uint8)

def inbetween(A, B, t=0.5):
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    ga, gb = gray_of(A), gray_of(B)
    fab = dis.calc(ga, gb, None)      # A(x) <-> B(x+fab)
    fba = dis.calc(gb, ga, None)
    ys,xs = np.mgrid[0:CH,0:CW].astype(np.float32)
    def warp(img, fx, fy):
        return cv2.remap(img, xs+fx, ys+fy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    wa = warp(A, -t*fab[...,0], -t*fab[...,1])
    wb = warp(B, -(1-t)*fba[...,0], -(1-t)*fba[...,1])
    return (1-t)*wa + t*wb

# ------------------------------------------------------------------ 6: escala + empacotamento
def to_game(pm):
    """canvas premultiplicado (CW x CH) -> RGBA reto, escalado, recortado; devolve (img, ox, oy)"""
    sw, sh = int(round(CW*SCALE)), int(round(CH*SCALE))
    small = cv2.resize(pm, (sw,sh), interpolation=cv2.INTER_AREA)
    a = small[...,3]
    ys,xs = np.where(a > 6)
    x0,x1,y0,y1 = max(xs.min()-1,0), min(xs.max()+2,sw), max(ys.min()-1,0), min(ys.max()+2,sh)
    c = small[y0:y1, x0:x1]
    al = c[...,3:]/255.0
    rgb = np.where(al > 1e-3, c[...,:3]/np.maximum(al,1e-3), 0)
    rgba = np.dstack([rgb.clip(0,255), c[...,3]]).astype(np.uint8)
    ax, gy = AX*SCALE, GY*SCALE
    return rgba, int(round(x0-ax)), int(round(y0-gy))

def main():
    log('1) recortando quadros...')
    frames = cut_frames()
    log('2) alinhando...')
    canv = align(frames)
    log('3) intermediarios e escala...')
    entries = []       # (png rgba, ox, oy)
    clips = {}; cache = {}
    def add(pm):
        entries.append(to_game(pm)); return len(entries)-1
    for k,(seq,loop) in SEQ.items():
        ids = []
        keys_ = [f if isinstance(f,tuple) else (k,f) for f in seq]
        pms = [canv[q] for q in keys_]
        for i,pm in enumerate(pms):
            if keys_[i] not in cache: cache[keys_[i]] = add(pm)      # o mesmo quadro (ex.: idle 0) vale para todos os clipes que o usam
            ids.append(cache[keys_[i]])
            nxt = pms[i+1] if i+1 < len(pms) else (pms[0] if loop else None)
            if nxt is not None: ids.append(add(inbetween(pm, nxt, 0.5)))
        clips[k] = dict(loop=loop, f=ids, keys=len(seq))
        log('  clipe', k, len(ids), 'entradas')
    # empacotamento em prateleiras
    maxw = 1536
    x = y = rowh = 0; rects = []
    for img,ox,oy in entries:
        h,w = img.shape[:2]
        if x+w+2 > maxw: x = 0; y += rowh+2; rowh = 0
        rects.append([x,y,w,h,ox,oy]); x += w+2; rowh = max(rowh,h)
    H = y+rowh+2
    sheet = np.zeros((H,maxw,4),np.uint8)
    for (img,ox,oy),(rx,ry,w,h,_,_) in zip(entries,rects): sheet[ry:ry+h, rx:rx+w] = img
    # PNG de 256 cores com transparencia (3-4x menor que RGBA; o jogo embute a folha em base64)
    Image.fromarray(sheet,'RGBA').quantize(256, method=Image.FASTOCTREE, dither=Image.NONE).save(OUT_PNG, optimize=True)
    json.dump(dict(scale=SCALE, anchor=[AX*SCALE, GY*SCALE], sheet=[maxw,H], rects=rects, clips=clips),
              open(OUT_JSON,'w'), separators=(',',':'))
    log('ok:', OUT_PNG, sheet.shape, len(entries), 'entradas;', OUT_JSON)

if __name__ == '__main__':
    main()
