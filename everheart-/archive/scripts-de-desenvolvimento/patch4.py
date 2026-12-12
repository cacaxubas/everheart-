import re
p='/mnt/user-data/outputs/runeterra_corrigido.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
# --- Shift: não ataca / guerreiro erra
rep("if(j&&!jPrev&&P.cd<=0){","if(j&&!jPrev&&P.cd<=0&&!P.crouch){")
rep("if(ad<28&&Math.abs(P.y-e.y)<30)hurt(spec.damage","if(ad<28&&Math.abs(P.y-e.y)<30&&!P.crouch)hurt(spec.damage")
rep("(desvia dos tiros)","(desvia dos tiros, mas não ataca)")
# --- cor do terreno da área segura
rep("if(v===1){R(x,y,T,T,'#705039');R(x,y,T,5,'#478d50');R(x+3,y+8,3,3,'#4f392b');}",
    "if(v===1){const t2=areaAt(c*T+8).type,sf=t2==='shop'||t2==='shopPath';R(x,y,T,T,sf?'#8a7658':'#705039');R(x,y,T,5,sf?'#e2c97a':'#478d50');R(x+3,y+8,3,3,sf?'#6a5a42':'#4f392b');}")
# --- obstáculos novos
new_layout="""/* ===== OBSTÁCULOS (regras) =====
   PULO: bloco sólido apoiado no chão (1 ou 2 blocos de altura). Não dá para passar por baixo.
   ABAIXAR: portão que vai do topo da tela até 10 px acima do chão. Só passa abaixado/deslizando.
   Onde: tutorial (ensina), transição e caminho da loja (pulo + abaixar), combate (só pulo).
   Livres: loja, arena do Gromp e caminho final. Espaço mínimo entre obstáculos: 4 blocos. */
const OBSTACLES=true;
const hintPts=[];
(function layoutObstacles(){if(!OBSTACLES)return;
 const jump=(a,col,hgt=1)=>{const c=Math.round(a.x1/T)+col;for(let i=0;i<hgt;i++)if(c>=0&&c<COLS)map[9-i][c]=2;};
 const gate=(a,col)=>BEAMS.push([a.x1+col*T,-40,20,190]);
 for(const a of areas){
  if(a.type==='tutorial'){jump(a,6);gate(a,11);jump(a,16,2);
   hintPts.push({x:a.x1+6*T-64,t:'ESPAÇO pula (de novo no ar: pulo duplo)'},{x:a.x1+11*T-64,t:'Segure SHIFT para passar por baixo'},{x:a.x1+16*T-64,t:'Bloco alto: use o pulo duplo'});}
  else if(a.type==='combat'){jump(a,2);}
  else if(a.type==='transition'||a.type==='shopPath'){jump(a,2);gate(a,6);}
 }
})();"""
s,k=re.subn(r"/\* Obstáculos organizados:.*?\}\)\(\);",lambda m:new_layout,s,count=1,flags=re.S);assert k==1
s,k=re.subn(r"^const OBSTACLES=false;.*?\n",'',s,count=1,flags=re.M)  # linha antiga, se sobrou
rep("patrolMin:a.x1+8,patrolMax:a.x2-24","patrolMin:a.x1+4*T,patrolMax:a.x2-24")
# desenho do portão: do topo até a base, igual à colisão
s,k=re.subn(r"^function drawBeams\(\).*$",lambda m:"function drawBeams(){for(const [bx,by,bw,bh] of BEAMS){const x=bx-cam;if(x>W||x+bw<0)continue;const bot=by+bh;R(x,0,bw,bot,'#60432d');for(let k=4;k<bw;k+=6)R(x+k,0,1,bot,'#4a3322');R(x,bot-6,bw,6,'#3d2a1b');R(x,bot-3,bw,3,'#4a9850');R(x-2,bot-8,2,8,'#3d2a1b');R(x+bw,bot-8,2,8,'#3d2a1b');}}",s,count=1,flags=re.M);assert k==1
# colisão vertical do portão: só "pousa" se vinha de cima (evita teleporte)
rep("if(dy>0){P.y=y-P.h;P.ground=true}else if(dy<0){P.y=y+h;P.vy=0}","if(dy>0){if(P.y+P.h-dy<=y+.5){P.y=y-P.h;P.ground=true}}else if(dy<0){P.y=y+h;P.vy=0}")
# dicas do tutorial
rep("function updateAreas(){const ca=currentArea();","function updateAreas(){const ca=currentArea();for(const h of hintPts)if(!h.done&&P.x>h.x&&P.x<h.x+70){h.done=true;sayToast(h.t,3);}")
open(p,'w',encoding='utf-8').write(s);print('ok',s.count('OBSTACLES='))
