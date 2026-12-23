#!/usr/bin/env python3
"""Esqueleto de animação do Dragão do Everheart.
A referência é UMA imagem estática (assets/images/dragao/dragao_alta.png, 736x914). Aqui ela é deformada por "ossos" suaves
(asa esquerda, asa direita, cabeça/pescoço, cauda, respiração do peito) para gerar QUADROS de animação reais, empacotados em
assets/images/dragao/dragao_sheet.png (+ dragao_clips.json). O jogo só escolhe os quadros; inclinação/avanço do corpo inteiro é feito em tempo real.
Uso: python3 tools/dragao_rig.py [--preview pasta]"""
import json,math,sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
SRC=os.path.join(ROOT,'assets','images','dragao','dragao_alta.png')
FW,FH=100,124                       # tamanho de cada quadro no jogo
im=Image.open(SRC).convert('RGBA');W,H=im.size
src=np.array(im).astype(np.float32)
PIV={'wl':(240,330),'wr':(480,330),'h':(300,335),'t':(560,560),'c':(330,560)}
def mask(polys,blur,grow=0):
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
    for p in polys:d.polygon(p,fill=255)
    b=np.array(m)>0
    if grow:b=ndi.binary_dilation(b,iterations=grow)     # margem: detalhes finos (pontas de asa, cauda) ficam com peso cheio e não se rasgam
    return ndi.gaussian_filter(b.astype(np.float32),blur)
M={
 'h':mask([[(195,25),(410,25),(445,170),(385,260),(335,360),(265,360),(225,290),(200,200)]],14,4),
 'wl':mask([[(175,0),(295,0),(258,48),(236,300),(214,350),(200,470),(150,560),(122,650),(116,830),(0,830),(0,0)]],16,10),
 'wr':mask([[(400,0),(736,0),(736,745),(682,745),(640,520),(560,432),(500,400),(470,330),(452,200),(402,60)]],16,10),
 't':mask([[(585,525),(705,525),(705,700),(642,722),(598,640)],[(400,742),(645,700),(622,782),(482,852),(322,914),(200,914),(160,862),(302,862),(342,822),(422,792)]],16,8),
}
_xr=np.clip((np.arange(W,dtype=np.float32)-300)/260,0,1);M['t']=M['t']*(_xr*_xr*(3-2*_xr))[None,:]   # a ponta da cauda se mexe e a base junto ao corpo não rasga
tot=sum(M.values());sc=np.maximum(1,tot)
Mn={k:v/sc for k,v in M.items()}
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
chest=np.exp(-(((xx-340)/150)**2+((yy-470)/190)**2))
def rot_disp(piv,deg):
    a=math.radians(deg);c,s=math.cos(a),math.sin(a);px,py=piv
    rx,ry=xx-px,yy-py
    return (c*rx-s*ry+px-xx),(s*rx+c*ry+py-yy)
def frame(wl=0,wr=0,h=0,hx=0,hy=0,t=0,br=0,t2=0):
    """wl/wr/h/t: ângulos em graus (positivo = sentido horário na tela). hx/hy: deslocamento da cabeça (px da imagem alta). br: respiração do peito (+ expande)."""
    dx=np.zeros((H,W),np.float32);dy=np.zeros((H,W),np.float32)
    for k,deg in (('wl',wl),('wr',wr),('h',h),('t',t)):
        if deg:
            ddx,ddy=rot_disp(PIV[k],deg);dx+=Mn[k]*ddx;dy+=Mn[k]*ddy
    dx+=Mn['h']*hx;dy+=Mn['h']*hy
    if br:
        dx+=br*chest*(xx-PIV['c'][0])*.06;dy+=br*chest*(yy-PIV['c'][1])*.06
    out=np.zeros_like(src)
    for ch in range(4):
        out[:,:,ch]=ndi.map_coordinates(src[:,:,ch],[yy-dy,xx-dx],order=1,mode='constant',cval=0)
    return out
def to_game(a):
    al=a[:,:,3:4]/255.0
    pm=np.dstack([a[:,:,:3]*al,a[:,:,3:4]]).astype(np.uint8)
    im2=Image.fromarray(pm,'RGBA').resize((FW,FH),Image.LANCZOS)
    b=np.array(im2).astype(np.float32);al2=b[:,:,3:4]/255
    rgb=np.where(al2>0,b[:,:,:3]/np.maximum(al2,1e-3),0).clip(0,255)
    return np.dstack([rgb,np.where(b[:,:,3:4]<110,0,255)]).astype(np.uint8)
S=math.sin;TAU=2*math.pi
def loop(n,f):return [f(i/n) for i in range(n)]
def ease(n,a,b):
    out=[]
    for i in range(n):
        k=i/(n-1);k=k*k*(3-2*k)
        out.append({key:a.get(key,0)+(b.get(key,0)-a.get(key,0))*k for key in set(a)|set(b)})
    return out
CLIPS={}
# espera: respiração, cabeça, asas e cauda (ciclo de 8)
CLIPS['idle']=loop(8,lambda p:dict(br=S(p*TAU),wl=-5*S(p*TAU),wr=5*S(p*TAU+.4),h=3*S(p*TAU+1),hy=3*S(p*TAU),t=4*S(p*TAU-1)))
# avanço (andando/pairando para perto do jogador): asas batem mais forte
CLIPS['advance']=loop(6,lambda p:dict(br=.6*S(p*TAU),wl=-12*S(p*TAU),wr=12*S(p*TAU+.3),h=-4+4*S(p*TAU),hx=-10,t=-5*S(p*TAU)))
IDLE=dict(wl=0,wr=0)
# preparação do golpe leve: cabeça recua, asas sobem, cauda se arma
CLIPS['prep']=ease(5,IDLE,dict(wl=-13,wr=13,h=9,hx=22,hy=-14,t=6,br=.8))
CLIPS['prep_heavy']=ease(6,IDLE,dict(wl=-22,wr=22,h=14,hx=34,hy=-26,t=8,br=1.2))
# golpe: cabeça e asas avançam
CLIPS['strike']=ease(3,dict(wl=-13,wr=13,h=9,hx=22,hy=-14,t=6),dict(wl=10,wr=-10,h=-16,hx=-48,hy=16,t=-7,br=-.5))
CLIPS['strike_heavy']=ease(3,dict(wl=-22,wr=22,h=14,hx=34,hy=-26,t=8),dict(wl=18,wr=-18,h=-24,hx=-64,hy=30,t=-9,br=-.8))
# carga da chama: cabeça erguida, asas abertas tremendo
CLIPS['charge']=loop(6,lambda p:dict(wl=-16+3*S(p*TAU*2),wr=16-3*S(p*TAU*2+1),h=13+2*S(p*TAU*2),hx=14,hy=-30,t=7,br=1.4+.5*S(p*TAU*2)))
# chama lançada: pescoço para frente e para baixo, asas para trás
CLIPS['special']=loop(4,lambda p:dict(wl=7+3*S(p*TAU),wr=-7-3*S(p*TAU+1),h=-9+2*S(p*TAU),hx=-26,hy=14,t=-4+2*S(p*TAU),br=-.3))
# recuperação curta: sai da postura ofensiva
CLIPS['recover']=ease(4,dict(wl=10,wr=-10,h=-16,hx=-40,hy=14,t=-7),dict(wl=2,wr=-2,h=0,hx=0,hy=0,t=0))
# cansado (recuperação longa, vulnerável): cabeça baixa, asas caídas, respiração pesada
CLIPS['tired']=loop(6,lambda p:dict(wl=12+2*S(p*TAU),wr=-12-2*S(p*TAU),h=-12,hx=-12,hy=26,t=-6,br=.9*S(p*TAU)))
CLIPS['hurt']=ease(2,IDLE,dict(wl=-9,wr=9,h=11,hx=26,hy=-8,t=5,br=-1))
CLIPS['roar']=loop(6,lambda p:dict(wl=-20+4*S(p*TAU*2),wr=20-4*S(p*TAU*2+.5),h=16+3*S(p*TAU*3),hx=10,hy=-34,t=8,br=1.8))
SLP=dict(wl=32,wr=-32,h=-30,hx=-26,hy=54,t=-12)
CLIPS['sleep']=loop(4,lambda p:dict(SLP,br=1.1*S(p*TAU)))      # adormecido: asas recolhidas, cabeça baixa, respiração lenta
CLIPS['wake']=ease(5,SLP,dict(wl=-20,wr=20,h=16,hx=10,hy=-34,t=8,br=1.8))   # desperta: levanta o corpo, abre as asas e ergue a cabeça
CLIPS['death']=ease(8,dict(wl=-5,wr=5),dict(wl=34,wr=-34,h=-30,hx=-26,hy=54,t=-12,br=-1.2))
order=list(CLIPS);frames=[];index={}
for name in order:
    index[name]=[len(frames),len(CLIPS[name])]
    for prm in CLIPS[name]:frames.append(to_game(frame(**prm)))
n=len(frames);cols=10;rows=(n+cols-1)//cols
sheet=np.zeros((rows*FH,cols*FW,4),np.uint8)
for i,f in enumerate(frames):r,c=divmod(i,cols);sheet[r*FH:(r+1)*FH,c*FW:(c+1)*FW]=f
sh=Image.fromarray(sheet,'RGBA')
q=sh.quantize(colors=160,method=Image.FASTOCTREE,dither=Image.NONE)
out=os.path.join(ROOT,'assets','images','dragao')
q.save(os.path.join(out,'dragao_sheet.png'),optimize=True)
json.dump({'fw':FW,'fh':FH,'cols':cols,'clips':index},open(os.path.join(out,'dragao_clips.json'),'w'))
print(n,'quadros',sh.size,os.path.getsize(os.path.join(out,'dragao_sheet.png'))//1024,'KB')
if '--preview' in sys.argv:
    pd=sys.argv[sys.argv.index('--preview')+1];os.makedirs(pd,exist_ok=True)
    for name in ('idle','prep_heavy','strike_heavy','charge','special','tired','roar','death'):
        s0,cnt=index[name];pick=[s0,s0+cnt//2,s0+cnt-1]
        row=Image.new('RGBA',(FW*3*3,FH*3),(60,100,120,255))
        for j,k in enumerate(pick):
            r,c=divmod(k,cols);fr=q.convert('RGBA').crop((c*FW,r*FH,(c+1)*FW,(r+1)*FH)).resize((FW*3,FH*3),Image.NEAREST)
            row.alpha_composite(fr,(j*FW*3,0))
        row.convert('RGB').save(os.path.join(pd,name+'.png'))
