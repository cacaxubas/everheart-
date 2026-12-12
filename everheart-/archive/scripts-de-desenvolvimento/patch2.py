p='/mnt/user-data/outputs/runeterra_corrigido.html'
s=open(p,encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:70])
    s=s.replace(old,new)
# 1) obstáculos: removidos do mapa fixo, colocados por área
rep("const PLATS=[[14,8,4],[28,7,3],[32,5,3],[47,8,4],[52,6,3],[70,8,4],[75,6,4],[105,8,4],[145,8,4]];\nconst WALLS=[[37,9],[58,9],[58,8],[83,9],[83,8],[83,7]];\nPLATS.forEach(([c,r,w])=>{for(let i=0;i<w;i++)if(c+i<COLS)map[r][c+i]=2;});\nWALLS.forEach(([c,r])=>map[r][c]=2);\nconst BEAMS=[[500,128,44,22],[952,128,40,22],[1250,128,40,22]];",
"const BEAMS=[]; /* obstáculos são colocados por área em layoutObstacles(), logo depois de montar as áreas */")
rep("const WORLD_END=cursor+W;",
"""const WORLD_END=cursor+W;
/* Obstáculos organizados: só em combate (1 plataforma), transição e caminho final (troncos + blocos).
   Loja, caminho da loja, Gromp e tutorial ficam livres. */
(function layoutObstacles(){
 const blk=(c,r)=>{if(c>=0&&c<COLS)map[r][c]=2;};
 const log=(x,w=48)=>BEAMS.push([Math.round(x),128,w,22]);
 for(const a of areas){const c0=Math.round(a.x1/T);
  if(a.type==='combat'){for(let i=0;i<4;i++)blk(c0+6+i,7);}
  else if(a.type==='transition'){log(a.x1+4*T);blk(c0+8,9);}
  else if(a.type==='finalPath'){log(a.x1+3*T);blk(c0+9,9);blk(c0+9,8);log(a.x1+11*T);}
 }
})();""")
# cordas nos troncos (ficam "pendurados")
rep("R(x,by,bw,bh,'#60432d');","R(x+6,0,1,by,'#8a6a4a');R(x+bw-8,0,1,by,'#8a6a4a');R(x,by,bw,bh,'#60432d');")
# 2) loja fixa no centro da área da loja, apoiada no chão
rep("function drawShop(){const a=currentArea();if(a.type!=='shop'&&a.type!=='shopPath')return;const x=a.type==='shop'?a.x1+24:a.x2-30;const sx=x-cam;if(sx<-50||sx>W+50)return;",
    "function drawShop(){for(const a of areas){if(a.type!=='shop')continue;const sx=a.x1+(a.x2-a.x1)/2-19-cam;if(sx<-60||sx>W+60)continue;g.save();g.translate(0,16);")
rep("R(sx+15,104,8,7,'#e6c98c');}","R(sx+15,104,8,7,'#e6c98c');g.restore();}}")
# 3) inventário menor e proporcional (11px, abaixo do personagem)
rep("for(let i=0;i<6;i++){const x=W/2-51+i*17;R(x,151,16,16,'#ffffff66');R(x+1,152,14,14,items[SHOP_ITEMS[i].id]?'#b28b43':'#241d2e');}",
    "for(let i=0;i<6;i++){const x=W/2-38+i*13;R(x,167,11,11,'#ffffff66');R(x+1,168,9,9,items[SHOP_ITEMS[i].id]?'#b28b43':'#241d2e');}")
rep("R(sx+3,152,2,9,'#4a4458');R(sx,159,8,2,'#4a4458');R(sx+3,161,2,4,'#4a4458');",
    "R(sx+3,166,2,7,'#4a4458');R(sx,171,8,2,'#4a4458');R(sx+3,173,2,4,'#4a4458');")
open(p,'w',encoding='utf-8').write(s)
print('ok')
