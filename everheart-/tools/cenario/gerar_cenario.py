#!/usr/bin/env python3
"""Everheart — cenário de floresta antiga (original) em pixel art, EXTENDIDO para 5456x180.

Gera 6 camadas separadas (PNG RGBA 5456x180), o panorama achatado (só conferência) e o manifest.json.
Uso: python3 gerar_cenario.py [pasta_saida]

COMO FUNCIONA A EXTENSÃO
  Fase A  Reexecuta, com as mesmas sementes e na mesma ordem, o código aprovado do trecho original (x = 0..959),
          numa tela mais larga. Assim os elementos que atravessavam x=960 (copas, raízes, arbustos, raios de luz,
          neblina...) ganham sua continuação natural, e os 960 px originais saem IDÊNTICOS (conferido por SHA-256).
  Fase B  Desenha o trecho novo (x >= 960) com sementes próprias e fixas, sem tocar em x < 960.
  O gerador aborta se os pixels 0..959 de qualquer camada diferirem dos hashes aprovados (HASH_ORIGINAL).
Resultado 100% determinístico (sementes fixas). Python 3 + Pillow."""
import random, math, sys, os, json, hashlib
from PIL import Image, ImageDraw

W0, WE, H, GY = 960, 5456, 180, 160     # W0 = trecho aprovado; WE = largura nova; GY = linha do chão (y=160)
W = WE                                  # largura da tela usada por newl()/pt()
EXT_X0 = W0                             # a extensão começa em x=960 e termina em x=5455

# Hashes (SHA-256 dos pixels RGBA) dos 960 px aprovados — iguais aos do manifest original.
HASH_ORIGINAL = {
    '01_ceu':                   '0954d825524dc543319c9dff652e435705ab91135c741d420a3f04721c8229bf',
    '02_fundo_distante':        'e5f530a8117257934aebc8566011f2aaa1f09be3442d7f7f6e202a254a156b8e',
    '03_floresta_intermediaria': '0d4777dc2266c3951f70e6844a7d533d9b26a8c286e0a5e4fbee9431b142e2ac',
    '04_proximo_moldura':       '0f72d3a41123e1cf4a776bcdea4c84c068febee9285a191d624b9662219f7c8f',
    '05_terreno':               'a14ce9d726057c551ee7239f38a9e7ea77eccf911e1480a59be06c03e1d765e3',
    '06_luz_particulas':        'fcdffa3c88a41821ed53deff808bbf6011fe4199f562a0b842e29c5a913ef898',
}
HASH_PANORAMA_ORIGINAL = '5301211fee083b6e7257e7514234c87877371a573ca00b18c42a0796d727a6bd'

# Zonas reservadas do mundo (px de mundo, do addArea do jogo): sem elementos altos de primeiro plano.
# (nome, x1, x2, margem): na camada 3 nenhum tronco/ruína alta no miolo [x1+margem, x2-margem].
ZONAS_RESERVADAS = [
    ('loja_0', 720, 880, 30), ('loja_1', 1440, 1600, 30), ('gromp', 1600, 1888, 30), ('loja_2', 2288, 2448, 30),
    ('loja_3', 3008, 3168, 30), ('lobos', 3168, 3552, 30), ('loja_4', 3952, 4112, 30), ('loja_5', 4672, 4832, 30),
    ('porta_final', 5072, 5136, -24)]

def rgb(h,a=255): return (int(h[1:3],16),int(h[3:5],16),int(h[5:7],16),a)
def tone(h,f): c=rgb(h); return tuple(min(255,int(v*f)) for v in c[:3])+(255,)
BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def newl():
    im=Image.new('RGBA',(W,H),(0,0,0,0)); return im,ImageDraw.Draw(im)
def pt(d,x,y,c):
    if 0<=x<W and 0<=y<H: d.point((int(x),int(y)),fill=c)
def disc(d,cx,cy,r,c):
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=c)
def dith(x,y,t): return BAY[y%4][x%4]/16.0<t     # True onde o padrão "liga" (t de 0 a 1)

# ---------- PALETA ----------
SKY=['#16283a','#1d3447','#274456','#335767','#46707a','#6a9a92']
FAR=['#2b4452','#355464','#3f6370']
GR=['#0e2219','#153324','#1d4630','#2a5c38','#3d7a44','#58964f','#7db35e']
TR=['#1e1410','#2f2018','#443024','#5b4331','#7a5c43']
ST=['#252b31','#363e45','#4d575f','#6b777f','#8f9ba1']
CY,VI='#6ff2ff','#a97bff'

# ---------- 1. CÉU (função só de x,y: contínua por construção) ----------
def sky():
    im,d=newl()
    for y in range(0,GY+20):
        t=min(1,y/150)*(len(SKY)-1); i=int(t); fr=t-i
        for x in range(W):
            k=min(len(SKY)-1,i+(1 if dith(x,y,fr) else 0)); pt(d,x,y,rgb(SKY[k]))
    return im

# ---------- ÁRVORES / FORMAS (idênticas ao código aprovado) ----------
def trunk(d,x,base,top,w0,rng,cols,lean=0,wob=3,roots=4):
    ph=rng.random()*6; pts=[]
    for y in range(base,top-1,-1):
        t=(base-y)/max(1,base-top); cx=x+math.sin(t*5+ph)*wob+lean*t
        w=w0*(1-.3*t)*(1+.12*math.sin(t*11+ph*2))+ (max(0,.25-t)*w0*1.1)   # alargamento na base
        xl,xr=int(cx-w/2),int(cx+w/2)
        for xx in range(xl,xr+1):
            u=(xx-xl)/max(1,xr-xl)
            c=cols[3] if u<.28 else cols[2] if u<.7 else cols[1]
            if (xx*7+y//3*13)%11==0: c=cols[1] if u<.7 else cols[0]      # rachaduras da casca
            if u<.35 and (xx*3+y)%17==0: c=cols[4]
            pt(d,xx,y,c)
        for xx in (xl-1,xr+1): pt(d,xx,y,cols[0])
        pts.append((cx,y,w))
    for i in range(roots):                                              # raízes expostas
        s=-1 if i%2==0 else 1; ln=rng.randint(10,30); w=w0
        for k in range(ln*2):
            u=k/(ln*2); rx=x+s*(w*.3+u*(w*.35+ln)); ry=base-14*(1-u)**2*1.2-1+u*3
            r=max(1,int(4.5*(1-u)+1)); disc(d,rx,ry,r,cols[2]); pt(d,rx-1,ry-1,cols[3])
    return pts
def moss(d,pts,rng,n=14):
    for _ in range(n):
        cx,y,w=rng.choice(pts[len(pts)//5:]); xx=int(cx-w/2)+rng.randint(0,3)
        for k in range(rng.randint(2,5)): pt(d,xx+k//2,y+k,rgb(GR[rng.choice([3,4,4,5])]))
def blob(d,cx,cy,r,cols,rng):
    disc(d,cx,cy,r,cols[0]); disc(d,cx-r*.12,cy-r*.18,r*.82,cols[1]); disc(d,cx-r*.28,cy-r*.36,r*.5,cols[2])
    for _ in range(int(r*1.6)):                                         # folhas soltas na borda
        a=rng.random()*6.28; rr=r*(1+rng.random()*.18); x,y=cx+math.cos(a)*rr,cy+math.sin(a)*rr
        c=cols[2] if (math.sin(a)<0 and math.cos(a)<.3) else cols[0]
        d.rectangle([x,y,x+1,y+1],fill=c)
    for _ in range(int(r*.9)):                                          # pontinhos de luz e sombra dentro
        a=rng.random()*6.28; rr=rng.random()*r*.8; x,y=cx+math.cos(a)*rr,cy+math.sin(a)*rr
        pt(d,x,y,cols[3] if y<cy else cols[0])
def canopy(d,cx,cy,style,cols,rng,sc=1.0):
    n={'wide':9,'tall':8,'droop':8}[style]
    for i in range(n):
        if style=='wide': bx,by,r=cx+rng.randint(-46,46)*sc,cy+rng.randint(-8,16)*sc,rng.randint(12,22)*sc
        elif style=='tall': bx,by,r=cx+rng.randint(-24,24)*sc,cy+rng.randint(-34,22)*sc,rng.randint(11,18)*sc
        else: bx,by,r=cx+rng.randint(-38,38)*sc,cy+rng.randint(-6,12)*sc,rng.randint(12,19)*sc
        blob(d,bx,by,r,cols,rng)
        if style=='droop' or rng.random()<.35:                           # cipós pendurados
            vx=bx+rng.randint(-8,8); vl=rng.randint(18,48)
            for k in range(vl): pt(d,vx+int(math.sin(k/5)*1.5),by+r*.7+k,cols[0])
            for k in range(3,vl,6): d.rectangle([vx+2,by+r*.7+k,vx+3,by+r*.7+k+1],fill=cols[1])
PAL_C={'a':[rgb(GR[1]),rgb(GR[2]),rgb(GR[4]),rgb(GR[5])],
       'b':[rgb(GR[0]),rgb(GR[1]),rgb(GR[3]),rgb(GR[4])],
       'c':[rgb(GR[1]),rgb(GR[3]),rgb(GR[5]),rgb(GR[6])]}
def column(d,x,base,h,w,broken,rng):
    for y in range(base,base-h,-1):
        for xx in range(w):
            u=xx/w; c=rgb(ST[3]) if u<.3 else rgb(ST[2]) if u<.75 else rgb(ST[1])
            if y%9==0: c=rgb(ST[1])
            pt(d,x+xx,y,c)
        pt(d,x-1,y,rgb(ST[0])); pt(d,x+w,y,rgb(ST[0]))
    top=base-h
    if broken:
        for xx in range(w): pt(d,x+xx,top-rng.randint(0,3),rgb(ST[2]))
    else: d.rectangle([x-2,top-3,x+w+1,top],fill=rgb(ST[3]))
    for xx in range(-1,w+1): pt(d,x+xx,top-1,rgb(GR[4]))
    for _ in range(h//4): pt(d,x+rng.randint(0,w-1),base-rng.randint(0,h),rgb(GR[3]))
def arch(d,x,base,w,h,rng):
    column(d,x,base,h,7,False,rng); column(d,x+w,base,h,7,False,rng)
    for k in range(0,w+8):                                              # arco
        t=k/(w+7); y=base-h-4-int(math.sin(t*math.pi)*9)
        for yy in range(5): pt(d,x+k-1,y+yy,rgb(ST[3 if yy<2 else 2]))
    for k in range(2,w+6,3): pt(d,x+k,base-h-9,rgb(GR[4]))
def stairs(d,x,base,n,rng):
    for i in range(n):
        d.rectangle([x+i*9,base-(i+1)*5,x+n*9+8,base-i*5],fill=rgb(ST[2])); d.rectangle([x+i*9,base-(i+1)*5,x+i*9+8,base-(i+1)*5+1],fill=rgb(ST[4]))
        for xx in range(x+i*9,x+i*9+9,2): pt(d,xx,base-(i+1)*5-1,rgb(GR[4]))
def glyph(d,x,y,c=CY):                                                  # inscrição geométrica original
    for p in [(0,0),(1,1),(2,2),(1,3),(0,4),(2,0),(2,4)]: pt(d,x+p[0],y+p[1],rgb(c))
def bush(d,x,y,r,rng,cols):
    for i in range(5): blob(d,x+rng.randint(-r,r),y-rng.randint(0,r//2),rng.randint(r//2+3,r),cols,rng)
def fern(d,x,y,rng,ln=20):
    for a in [-1.2,-.7,-.25,.25,.7,1.2]:
        px_,py_=x,y
        for k in range(ln):
            t=k/ln; px_+=math.sin(a)*1.3*(1-t*.3); py_-=math.cos(a)*1.1*(1-t*.9)-t*t*.9
            pt(d,px_,py_,rgb(GR[4]));
            if k%2==0: pt(d,px_-1,py_+1,rgb(GR[3])); pt(d,px_+1,py_+1,rgb(GR[3]))
def rock(d,x,y,w,h,rng):
    d.ellipse([x,y-h,x+w,y+2],fill=rgb(ST[1])); d.ellipse([x+1,y-h+1,x+w-2,y-1],fill=rgb(ST[2])); d.ellipse([x+2,y-h+2,x+w//2,y-h//2],fill=rgb(ST[3]))
    for k in range(w//2): pt(d,x+3+k,y-h+rng.randint(0,2),rgb(GR[rng.choice([3,4,5])]))
def glow(d,x,y,c):
    for r,a in [(5,30),(3,60)]:
        for yy in range(-r,r+1):
            for xx in range(-r,r+1):
                if xx*xx+yy*yy<=r*r and dith(x+xx,y+yy,.6): pt(d,x+xx,y+yy,rgb(c,a))
    d.rectangle([x,y,x+1,y+1],fill=rgb(c))

def _ramp(x):
    """0 até x=960 e sobe suavemente (C1) até 1 em x=1660: variação extra do relevo só no trecho novo."""
    t=(x-W0)/700.0
    if t<=0: return 0.0
    t=min(1.0,t); return t*t*(3-2*t)

# ---------- 2. FUNDO DISTANTE ----------
def far():
    im,d=newl(); rng=random.Random(11)
    for x in range(W):                                                  # cordilheira / formações rochosas (função de x)
        r=_ramp(x)
        y1=int((104-28*math.sin(x/70+1)-16*math.sin(x/23)-8*math.sin(x/9.5))-r*(11*math.sin(x/131+2)+7*math.sin(x/41+.5)))
        d.line([x,y1,x,GY],fill=rgb(FAR[0]))
        y2=int((122-14*math.sin(x/53+3)-9*math.sin(x/17))-r*(8*math.sin(x/97+1)+5*math.sin(x/29)))
        d.line([x,y2,x,GY],fill=rgb(FAR[1]))
    for sx,sh in [(120,60),(410,72),(690,66),(880,56)]:                 # espiras de rocha (aprovadas)
        for y in range(sh):
            w=int(9*(1-y/sh)+1+ (y%7==0)); d.line([sx-w,GY-20-y,sx+w+ (y%5==0),GY-20-y],fill=rgb(FAR[0]))
    FC=[rgb(FAR[0]),rgb(FAR[1]),rgb(FAR[1]),rgb(FAR[2]),rgb(FAR[2])]
    FB=[rgb(FAR[0]),rgb(FAR[1]),rgb(FAR[2]),rgb(FAR[2])]
    for i,x in enumerate(range(30,W0,70)):                              # árvores gigantes distantes (aprovadas)
        x+=rng.randint(-18,18); tw=rng.randint(6,11); top=rng.randint(-4,30)
        trunk(d,x,GY,top,tw,rng,FC,lean=rng.randint(-6,6),wob=2,roots=2)
        for k in range(3): blob(d,x+rng.randint(-26,26),top+rng.randint(0,20),rng.randint(13,22),FB,rng)
    for x,w,hh in [(250,28,34),(560,24,28),(790,30,36)]:                # ruínas distantes escondidas (aprovadas)
        for k in range(3): column(d,x+k*w//2-6,GY-6,hh-k*7,5,k==1,rng)
        for xx in range(x-6,x+w+8): pt(d,xx,GY-hh-5,rgb(FAR[2]))
    # ---- Fase B: trecho novo (x >= 960), semente própria ----
    rb=random.Random(1011)
    sx=1200
    while sx<WE-30:                                                     # espiras de rocha
        sh=rb.randint(52,76)
        for y in range(sh):
            w=int(9*(1-y/sh)+1+ (y%7==0)); d.line([sx-w,GY-20-y,sx+w+ (y%5==0),GY-20-y],fill=rgb(FAR[0]))
        sx+=rb.randint(280,430)
    for x in range(1010,WE+60,70):                                      # árvores gigantes distantes
        x+=rb.randint(-18,18); x=max(x,1030); tw=rb.randint(6,11); top=rb.randint(-4,30)
        trunk(d,x,GY,top,tw,rb,FC,lean=rb.randint(-6,6),wob=2,roots=2)
        for k in range(3): blob(d,x+rb.randint(-26,26),top+rb.randint(0,20),rb.randint(13,22),FB,rb)
    rx=1260
    while rx<WE-60:                                                     # ruínas distantes escondidas
        w,hh=rb.randint(22,32),rb.randint(26,38)
        for k in range(3): column(d,rx+k*w//2-6,GY-6,hh-k*7,5,k==1,rb)
        for xx in range(rx-6,rx+w+8): pt(d,xx,GY-hh-5,rgb(FAR[2]))
        rx+=rb.randint(360,520)
    for y in range(80,GY):                                              # névoa (função de x,y: contínua)
        for x in range(W):
            if dith(x,y,max(0,min(.28,(y-90)/90*.32))*(.6+.4*math.sin(x/60+y/9))): pt(d,x,y,rgb('#8fb5b0',55))
    return im

# ---------- 3. FLORESTA INTERMEDIÁRIA ----------
TREES=[ # x, topo, largura, estilo, copa, inclinação, ondulação, raízes  (as 9 árvores aprovadas)
 (35,-10,30,'wide','a',-6,4,5),(150,12,20,'tall','b',8,5,4),(262,-6,26,'droop','c',-10,3,5),(380,20,17,'tall','a',6,6,3),
 (490,-12,32,'wide','b',4,4,6),(610,8,22,'droop','a',-8,5,4),(720,-2,28,'wide','c',10,3,5),(835,16,18,'tall','b',-5,6,3),(925,-8,27,'droop','a',6,4,5)]
STY={'wide':dict(w=(26,32),top=(-12,-2)),'tall':dict(w=(17,22),top=(8,20)),'droop':dict(w=(22,28),top=(-8,-2))}
def _no_miolo(x):
    """Se x cai no miolo de uma zona reservada, devolve o fim desse miolo; senão devolve x."""
    # folga de 22 px = meia largura máxima do tronco + inclinação/raízes: o corpo do tronco fica fora do miolo
    for _,a,b,m in ZONAS_RESERVADAS:
        if a+m-22<x<b-m+22: return b-m+22
    return x
def _em_zona(x,folga=10):
    return any(a-folga<=x<=b+folga for _,a,b,_m in ZONAS_RESERVADAS)
def trees_ext(r):
    out=[]; x=1070; prev=['droop','wide']                               # a última árvore aprovada é 'droop'
    while True:
        x2=_no_miolo(x)
        while x2!=x: x=x2; x2=_no_miolo(x)
        if x>WE-90: break
        st=r.choice([s for s in STY if s!=prev[-1]]); prev.append(st)
        w=r.randint(*STY[st]['w']); top=r.randint(*STY[st]['top'])
        out.append((x,top,w,st,r.choice('abc'),r.randint(-10,10),r.randint(3,6),r.randint(3,6)))
        x+=r.randint(100,128)
    return out
def mid():
    im,d=newl(); rng=random.Random(23)
    def plant_tree(i,t,rg):
        x,top,w,st,pc,ln,wb,rt=t
        f=.8+.2*((i*5)%4)/3
        cols=[tone(TR[k],f) for k in range(5)]
        pts=trunk(d,x,GY-2,top,w,rg,cols,ln,wb,rt); moss(d,pts,rg)
        pal=[tuple(int(v*(.85+.15*f)) for v in c[:3])+(255,) for c in PAL_C[pc]]
        canopy(d,x+ln*.6,top+6,st,pal,rg)
    for i,t in enumerate(TREES): plant_tree(i,t,rng)                    # árvores aprovadas
    # ruínas entre as árvores (poucas; a floresta domina) — aprovadas
    arch(d,205,GY-1,34,34,rng); stairs(d,330,GY-1,5,rng)
    column(d,448,GY-1,40,8,True,rng); column(d,462,GY-1,26,8,True,rng)
    column(d,640,GY-1,46,9,False,rng); column(d,668,GY-1,30,8,True,rng); arch(d,770,GY-1,28,30,rng)
    for x,y in [(232,GY-52),(657,GY-30),(452,GY-30)]: glyph(d,x,y,CY if x!=657 else VI)
    for x in range(0,W0,38):                                            # arbustos, samambaias e pedras (aprovados)
        xx=x+rng.randint(-12,12); k=rng.random()
        if k<.4: bush(d,xx,GY-2,rng.randint(9,15),rng,PAL_C[rng.choice('abc')])
        elif k<.75: fern(d,xx,GY-1,rng,rng.randint(14,24))
        else: rock(d,xx,GY-1,rng.randint(12,24),rng.randint(7,13),rng)
    for x in range(10,W0,90):                                           # plantas luminosas (aprovadas)
        x+=rng.randint(0,60); y=GY-rng.randint(8,26)
        for k in range(y,GY-1): pt(d,x,k,rgb(GR[3]))
        glow(d,x,y,CY if rng.random()<.6 else VI)
    # ---- Fase B: trecho novo (x >= 960), semente própria ----
    rb=random.Random(2023)
    tl=trees_ext(rb)
    for j,t in enumerate(tl): plant_tree(len(TREES)+j,t,rb)
    for a,b in zip(tl,tl[1:]):                                          # ruínas só entre árvores e fora das zonas reservadas
        c=(a[0]+b[0])//2
        if b[0]-a[0]<100 or _em_zona(c,26) or rb.random()>=.55: continue
        kind=rb.choice(['arch','stairs','cols'])
        if kind=='arch':
            arch(d,c-17,GY-1,34,rb.randint(30,34),rb); glyph(d,c+10,GY-52,CY if rb.random()<.6 else VI)
        elif kind=='stairs': stairs(d,c-22,GY-1,4,rb)
        else:
            column(d,c-14,GY-1,rb.randint(36,48),8,True,rb); column(d,c+2,GY-1,rb.randint(24,32),8,True,rb)
            glyph(d,c-10,GY-30,CY if rb.random()<.6 else VI)
    for x in range(1030,WE,38):                                         # arbustos, samambaias e pedras
        xx=x+rb.randint(-12,12); k=rb.random()
        if k<.4: bush(d,xx,GY-2,rb.randint(9,15),rb,PAL_C[rb.choice('abc')])
        elif k<.75: fern(d,xx,GY-1,rb,rb.randint(14,24))
        else: rock(d,xx,GY-1,rb.randint(12,24),rb.randint(7,13),rb)
    for x in range(1000,WE,90):                                         # plantas luminosas
        x+=rb.randint(0,60); y=GY-rb.randint(8,26)
        for k in range(y,GY-1): pt(d,x,k,rgb(GR[3]))
        glow(d,x,y,CY if rb.random()<.6 else VI)
    return im

# ---------- 4. PRÓXIMO / MOLDURA (teto contínuo; troncos altos só nas pontas do mundo) ----------
def _tronco_moldura(d,x0,s,ferns=True):
    for y in range(0,GY-4):
        w=14+int(4*math.sin(y/9))+max(0,(y-130)//2)
        d.line([x0,y,x0+s*w,y],fill=rgb(TR[1])); d.line([x0+s*(w//3),y,x0+s*w,y],fill=rgb(TR[0])); pt(d,x0+s*w,y,rgb(TR[0]))
def near():
    im,d=newl(); rng=random.Random(37)
    cols=[rgb(GR[0]),rgb(GR[1]),rgb(GR[3]),rgb(GR[4])]
    for x in range(-10,W0,64):                                          # folhagem pendente no teto (aprovada)
        x+=rng.randint(0,40); blob(d,x,rng.randint(-4,6),rng.randint(16,26),cols,rng)
        vx=x+rng.randint(-10,10)
        for k in range(rng.randint(14,44)): pt(d,vx+int(math.sin(k/4)*1.5),14+k,cols[0]); pt(d,vx+1,14+k,cols[1])
    for x0,s in [(0,1),(W0-1,-1)]:                                      # troncos de moldura do trecho aprovado
        _tronco_moldura(d,x0,s)
        for k in range(8): fern(d,x0+s*(18+k*3),GY+2,rng,12)
    # ---- Fase B ----
    rb=random.Random(3037)
    for x in range(1014,WE+64,64):                                      # folhagem pendente no teto (continua por todo o mundo)
        x+=rb.randint(0,40); blob(d,x,rb.randint(-4,6),rb.randint(16,26),cols,rb)
        vx=x+rb.randint(-10,10)
        for k in range(rb.randint(14,44)): pt(d,vx+int(math.sin(k/4)*1.5),14+k,cols[0]); pt(d,vx+1,14+k,cols[1])
    # O tronco aprovado em x=940..959 termina exatamente em x=959. Para não haver corte vertical, ele é
    # completado por reflexo em x=960 (um tronco grande inteiro). Ficará à frente apenas no miolo [940..~1000].
    _tronco_moldura(d,W0,1)
    for k in range(8): fern(d,W0+17+k*3,GY+2,rb,12)
    # Extremidade final do mundo (mesmo desenho do tronco direito aprovado)
    _tronco_moldura(d,WE-1,-1)
    for k in range(8): fern(d,WE-1-(18+k*3),GY+2,rb,12)
    return im

# ---------- 5. TERRENO (linha de chão contínua em y=160) ----------
def ground():
    im,d=newl(); rng=random.Random(51)
    for y in range(GY,H):
        for x in range(W):
            t=(y-GY)
            if t==0: c=GR[6]
            elif t<3: c=GR[5] if dith(x,y,.35) else GR[4]
            elif t<6: c=TR[3] if dith(x,y,.5) else TR[2]
            else: c=TR[2] if dith(x,y,max(.1,1-t/22)) else TR[1]
            pt(d,x,y,rgb(c))
    for x in range(W):                                                  # franja de grama (máx. 2 px acima da linha)
        if (x*13+x//5)%4==0: pt(d,x,GY-1,rgb(GR[5]))
        if (x*7)%11==0: pt(d,x,GY-2,rgb(GR[6]))
    for _ in range(46):                                                 # pedras e fragmentos enterrados (aprovados)
        x,y,w=rng.randint(0,W0-10),rng.randint(GY+6,H-5),rng.randint(5,11)
        d.ellipse([x,y,x+w,y+w//2+2],fill=rgb(ST[1])); d.ellipse([x+1,y,x+w-2,y+w//2],fill=rgb(ST[3]))
    for _ in range(26):                                                 # raízes pequenas sob a superfície (aprovadas)
        x=rng.randint(0,W0-30); y=GY+rng.randint(3,9)
        for k in range(rng.randint(14,30)): pt(d,x+k,y+int(math.sin(k/4+x)*1.5),rgb(TR[4])); pt(d,x+k,y+1+int(math.sin(k/4+x)*1.5),rgb(TR[1]))
    for _ in range(70):                                                 # musgo (aprovado)
        x=rng.randint(0,W0-1); pt(d,x,GY+rng.randint(2,4),rgb(GR[3]))
    # ---- Fase B: mesma densidade por pixel, só em x >= 965 ----
    rb=random.Random(5051); fx=(WE-W0)/W0
    for _ in range(int(46*fx)):
        x,y,w=rb.randint(965,WE-12),rb.randint(GY+6,H-5),rb.randint(5,11)
        d.ellipse([x,y,x+w,y+w//2+2],fill=rgb(ST[1])); d.ellipse([x+1,y,x+w-2,y+w//2],fill=rgb(ST[3]))
    for _ in range(int(26*fx)):
        x=rb.randint(965,WE-31); y=GY+rb.randint(3,9)
        for k in range(rb.randint(14,30)): pt(d,x+k,y+int(math.sin(k/4+x)*1.5),rgb(TR[4])); pt(d,x+k,y+1+int(math.sin(k/4+x)*1.5),rgb(TR[1]))
    for _ in range(int(70*fx)):
        x=rb.randint(965,WE-1); pt(d,x,GY+rb.randint(2,4),rgb(GR[3]))
    return im

# ---------- 6. LUZ E PARTÍCULAS ----------
def _raio(d,x0,w,sl):
    for y in range(0,GY):
        for xx in range(int(x0+y*sl),int(x0+y*sl)+w):
            f=(1-y/GY)*.55*(1-abs((xx-(x0+y*sl+w/2))/(w/2))*.7)
            if dith(xx,y,f): pt(d,xx,y,rgb('#e2f3a8',58))
def _particula(d,x,y,c):
    d.rectangle([x,y,x+1,y+1],fill=rgb(c,230)); pt(d,x-1,y,rgb(c,60)); pt(d,x+2,y+1,rgb(c,60))
def light():
    im,d=newl(); rng=random.Random(63)
    for x0 in [40,170,330,470,640,780,900]:                             # raios de luz atravessando as copas (aprovados)
        w=rng.randint(10,22); sl=rng.uniform(.28,.5); _raio(d,x0,w,sl)
    for _ in range(90):                                                 # partículas mágicas discretas (aprovadas)
        x,y=rng.randint(0,W0-1),rng.randint(30,GY-6); c=rng.choice([CY,CY,VI,'#e9f5b8'])
        _particula(d,x,y,c)
    # ---- Fase B ----
    rb=random.Random(4049); x0=1040
    while x0<WE:
        w=rb.randint(10,22); sl=rb.uniform(.28,.5); _raio(d,x0,w,sl); x0+=rb.randint(110,180)
    for _ in range(int(90*(WE-W0)/W0)):
        x,y=rb.randint(965,WE-4),rb.randint(30,GY-6); c=rb.choice([CY,CY,VI,'#e9f5b8'])
        _particula(d,x,y,c)
    return im
# Observação: _raio/_particula reproduzem, linha a linha, as operações do gerador aprovado (mesma ordem de sorteios).

LAYERS=[('01_ceu',sky),('02_fundo_distante',far),('03_floresta_intermediaria',mid),('04_proximo_moldura',near),('05_terreno',ground),('06_luz_particulas',light)]
FINALIDADE={
 '01_ceu':'Camada 1 — céu em faixas com dithering (opaca, cobre a tela inteira).',
 '02_fundo_distante':'Camada 2 — cordilheira, espiras de rocha, árvores gigantes distantes, ruínas escondidas e névoa (alfa).',
 '03_floresta_intermediaria':'Camada 3 — floresta principal: árvores, copas, cipós, raízes, ruínas, arbustos, samambaias, pedras e plantas luminosas.',
 '04_proximo_moldura':'Camada 4 — moldura: folhagem contínua no teto e cipós; troncos altos só nas pontas (x=0 e x=5455) e o tronco de reflexo na junção x≈940..1000. Livre na faixa jogável.',
 '05_terreno':'Camada 5 — terreno: grama, terra, pedras e raízes. Linha de chão contínua em y=160. Só tem pixels de y=160 para baixo (e uma franja de até 2 px acima).',
 '06_luz_particulas':'Camada 6 — raios de luz e partículas mágicas, translúcidos (sobreposição).'}
def sha(b): return hashlib.sha256(b).hexdigest()

if __name__=='__main__':
    OUT=sys.argv[1] if len(sys.argv)>1 else '.'
    os.makedirs(OUT,exist_ok=True); comp=Image.new('RGBA',(W,H),(0,0,0,255)); arqs=[]
    for name,fn in LAYERS:
        im=fn(); assert im.size==(WE,H)
        h960=sha(im.crop((0,0,W0,H)).tobytes())
        if h960!=HASH_ORIGINAL[name]: sys.exit(f'ERRO: {name}: os pixels x=0..959 NÃO conferem com o cenário aprovado ({h960})')
        p=os.path.join(OUT,name+'.png'); im.save(p); comp=Image.alpha_composite(comp,im)
        arqs.append(dict(arquivo=name+'.png',sha256=sha(open(p,'rb').read()),finalidade=FINALIDADE[name],largura=WE,altura=H,modo='RGBA',
            bytes=os.path.getsize(p),sha256_pixels_rgba=sha(im.tobytes()),sha256_pixels_rgba_x0_959=h960,x0_959_identico_ao_aprovado=True))
    if sha(comp.crop((0,0,W0,H)).tobytes())!=HASH_PANORAMA_ORIGINAL: sys.exit('ERRO: panorama x=0..959 não confere com o aprovado')
    p=os.path.join(OUT,'panoramica_5456x180.png'); comp.save(p)
    arqs.append(dict(arquivo='panoramica_5456x180.png',sha256=sha(open(p,'rb').read()),
        finalidade='Composição achatada 1× das 6 camadas na ordem 01→06. Só referência/conferência; NÃO usar no jogo no lugar das camadas.',
        largura=WE,altura=H,modo='RGBA',bytes=os.path.getsize(p),sha256_pixels_rgba=sha(comp.tobytes()),
        sha256_pixels_rgba_x0_959=HASH_PANORAMA_ORIGINAL,x0_959_identico_ao_aprovado=True))
    man=dict(projeto='Everheart',cenario='Floresta antiga (original, inspirada em atmosfera de selva de fantasia) — EXTENSÃO 5456x180',
        base_jogo='320x180',panorama=f'{WE}x{H} (trecho aprovado x=0..959 + extensão x=960..{WE-1})',mundo_jogavel_px=5440,
        linha_do_chao_y=GY,ordem_de_baixo_para_cima=[n for n,_ in LAYERS],
        zonas_reservadas=[dict(nome=n,x1=a,x2=b,miolo_livre=[a+m,b-m]) for n,a,b,m in ZONAS_RESERVADAS],
        arquivos=arqs,
        nota_integridade='sha256 = bytes do arquivo (varia com a versão do Pillow); sha256_pixels_rgba = hash dos pixels RGBA (independe da compressão do PNG). '
                         'sha256_pixels_rgba_x0_959 = hash apenas das colunas x=0..959, idêntico ao manifest do cenário aprovado.')
    json.dump(man,open(os.path.join(OUT,'manifest.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=2)
    print('ok',OUT)
