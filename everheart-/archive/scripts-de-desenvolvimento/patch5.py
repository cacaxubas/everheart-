import re
p='/mnt/user-data/outputs/runeterra_corrigido.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:90])
    s=s.replace(old,new)
def delline(pat):
    global s
    s,k=re.subn(pat+r".*\n","",s,flags=re.M);assert k>=1,pat
def subline(pat,new):
    global s
    s,k=re.subn(pat+r".*$",lambda m:new,s,count=1,flags=re.M);assert k==1,pat

# ===== A) minions: sem dano por encostar + ritmo 1-2-3 =====
rep("if(hitRect(P,e))hurt(spec.damage,Math.sign(dx)||1,e.type===2?'cannon':'normal');","")
rep("if(e.cd<=0&&ad<8*T){e.cd=2.5;shots.push({x:e.x+5,y:e.y+1,vx:e.dir*75,life:2,dmg:1,type:'mage'});}","")
rep("if(e.cd<=0&&ad<10*T){e.cd=4;shots.push({x:e.x+e.w/2,y:e.y+3,vx:e.dir*55,life:3,dmg:1.5,type:'cannon'});}","")
s,k=re.subn(r"if\(e\.type===0\)\{e\.dir=Math\.sign\(dx\)\|\|1;const stopD=16\+e\.slot\*13;.*?e\.wind=\.3;\}\}",
 lambda m:"if(e.type===0){e.dir=Math.sign(dx)||1;const stopD=14+e.slot*10;if(near&&ad>stopD){e.x=clamp(e.x+e.dir*spec.speed*dt,e.patrolMin,e.patrolMax);}}",s,count=1,flags=re.S);assert k==1
rep("if(e.stun>0)continue;","if(e.stun>0)continue;\n  atkFSM(e,spec,ad,dx,near,dt);if(e.st==='wind'||e.st==='recover')continue;")
rep("color:'#c0392b',coin:0","color:'#c0392b',coin:0,beat:.22,rec:.7,gap:.5")
rep("color:'#7d4bd1',coin:0","color:'#7d4bd1',coin:0,beat:.3,rec:.8,gap:1.2")
rep("color:'#8a8f9a',coin:0","color:'#8a8f9a',coin:0,beat:.4,rec:1,gap:1.5")
rep("e.stun=0;e.kb=0;}}","e.stun=0;e.kb=0;e.st='idle';e.beat=0;}}")
rep("if(e.type===0){if(e.wind>0)R(x+(e.dir>0?11:-7),y+3,5,2,'#ffd54a');if(e.atk>0)R(x+(e.dir>0?10:-12),y+4,12,3,'#ffe9a8');}",
"if(!e.dead){if(e.st==='wind'){for(let i=0;i<3;i++)R(x+e.w/2-6+i*5,y-12,4,4,i<=e.beat?(i===2?'#ff3b3b':'#ffb347'):'#4a3a3a');}else if(e.st==='recover'){for(let i=0;i<3;i++)R(x+e.w/2-6+i*5,y-12,4,4,'#8fe0ff');}}\n if(e.type===0&&e.atk>0){const len=12+e.slot*10;R(x+(e.dir>0?10:-len),y+4,len,3,'#ffe9a8');}")
rep("function updateEnemies(dt){","""/* Ataque dos minions em 3 tempos: 1-2-3 (bolinhas acima da cabeça) -> golpe -> recuperação (bolinhas azuis = hora de contra-atacar).
   Tempos em TYPES: beat (cada tempo), rec (recuperação), gap (pausa até o próximo ataque). */
let hintBeats=false;
function atkFSM(e,spec,ad,dx,near,dt){
 const stopD=14+e.slot*10,range=e.type===0?stopD+10:e.type===1?8*T:10*T;
 if(!e.st)e.st='idle';
 if(e.st==='idle'){if(e.cd<=0&&near&&ad<range){e.st='wind';e.beat=0;e.bt=spec.beat;e.dir=Math.sign(dx)||1;if(!hintBeats){hintBeats=true;sayToast('Cada ataque tem 3 tempos: desvie e contra-ataque!',3);}}}
 else if(e.st==='wind'){e.bt-=dt;if(e.bt<=0){e.beat++;if(e.beat>=3){e.st='recover';e.rt=spec.rec;e.atk=.18;
   if(e.type===0){if(ad<range&&Math.abs(P.y-e.y)<30&&!P.crouch)hurt(spec.damage,Math.sign(dx)||1);}
   else if(e.type===1)shots.push({x:e.x+5,y:e.y+1,vx:e.dir*75,life:2,dmg:spec.damage,type:'mage'});
   else shots.push({x:e.x+e.w/2,y:e.y+3,vx:e.dir*55,life:3,dmg:spec.damage,type:'cannon'});
  }else e.bt=spec.beat;}}
 else{e.rt-=dt;if(e.rt<=0){e.st='idle';e.cd=spec.gap;e.beat=0;}}
}
function updateEnemies(dt){""")

# ===== B) Gromp: remove o antigo =====
for pat in [r"^function triggerGromp",r"^function startGrompFight",r"^function grompHit",r"^function updateGromp",r"^function drawGromp\(\)",r"^function drawPack\(\)",r"^function checkHordeProgress"]:
    delline(pat)

GROMP=r'''/* ================= GROMP — primeiro miniboss =================
   Todos os parâmetros do Gromp ficam aqui. "PROVISÓRIO" = valor que ainda não foi definido por você. */
const GROMP_CFG={
 hp:100, swordDamage:10,                       // definidos
 playerCdMult:1.6,                             // PROVISÓRIO: espada do jogador mais lenta durante a luta (multiplica o intervalo entre golpes)
 fleeDistance:230,                             // PROVISÓRIO: distância (px) do ponto inicial que conta como fuga
 interactRange:60,                             // distância para aparecer o ! e usar C no arbusto
 startDelay:1.2, gap:1.0,                      // PROVISÓRIO: pausa antes do 1º ataque e entre ataques
 tongue:{prep:1.0,exec:.35,recover:1.2,dmg:1,reach:76},   // prep ~1s definido; o resto PROVISÓRIO
 jump:{prep:1.3,exec:.5,recover:1.3,dmg:1.5,zone:64},     // PROVISÓRIO
 spit:{prep:1.2,exec:.25,recover:1.2,dmg:1,speed:90},     // PROVISÓRIO
 hints:{tongue:'Pressione ESPAÇO para pular e desviar!',jump:'Saia da área vermelha!',spit:'Pule para desviar do cuspe!'} // só na 1ª luta; 2 últimas são sugestão minha
};
const VICTORY_LINES=['Olha só! Você conseguiu derrotar o Gromp! Até que você não é tão ruim assim, amor... Hihihi.'];
const CHEST_LINES=['Ebaaa! Você encontrou um pacote de cartas!','Esses são pacotinhos de cartas TCG colecionáveis! Cada pacote pode guardar cartas diferentes, então você pode ir juntando sua própria coleção ao longo da aventura!','Elas são referências a nós, e você deve guardar direitinho no bolso pra me mostrar sua coleção depois, agora abre e veja o que você ganhou!'];
const PACK_CARDS=[{title:'Carta 1',text:''},{title:'Carta 2',text:''},{title:'Carta 3',text:''}]; // fotos e textos reais entram aqui depois
const GA=areas.find(a=>a.type==='gromp');
const G={state:'hidden',bx:GA.x1+232,home:GA.x1+196,x:GA.x1+196,y:130,w:34,h:30,hp:GROMP_CFG.hp,face:-1,phase:'idle',pt:0,t:0,atk:'',seen:new Set(),hinted:{},flash:0,cine:false,fighting:false,squash:0,tongueLen:0,zc:0,arenaL:GA.x1+12,arenaR:GA.x2-46};
let packState='none',cardIndex=0,cardUp=false,packT=0,flipT=0,grompDone=false;
const bushC=()=>G.bx+14, nearBush=()=>Math.abs(P.x+5-bushC())<GROMP_CFG.interactRange;
function grompReset(){if(!['hidden','shake','reveal','zoom','zoomout','fight'].includes(G.state))return;
 G.state='hidden';G.hp=GROMP_CFG.hp;G.x=G.home;G.y=130;G.phase='idle';G.atk='';G.seen.clear();G.fighting=false;G.cine=false;G.squash=0;G.tongueLen=0;shots.length=0;}
function grompInteract(){const a=currentArea();
 if(G.state==='hidden'&&a.type==='gromp'&&nearBush()){G.state='shake';G.t=0;G.cine=true;snd(180,.2,'sawtooth');return true;}
 if(G.state==='chest'&&Math.abs(P.x+5-(G.home+19))<40){G.state='opened';startDialogue(CHEST_LINES,()=>{packState='waiting';paused=true;});return true;}
 return false;}
function grompZoom(){const k=G.t;if(G.state==='reveal')return 1+.6*Math.min(1,k/.7);if(G.state==='zoom')return 1.6;if(G.state==='zoomout')return 1.6-.6*Math.min(1,k/.5);return 1;}
function grompCine(dt){updateGromp(dt);parts.forEach(q=>{q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=50*dt;});for(let i=parts.length-1;i>=0;i--)if(parts[i].t>parts[i].life)parts.splice(i,1);
 const target=P.x+P.w/2-W/2;cam+=(target-cam)*Math.min(1,dt*5);cam=Math.max(0,Math.min(COLS*T-W,cam));}
function grompAtkMult(){return G.fighting?GROMP_CFG.playerCdMult:1;}
function grompTryHit(hb){if(!G.fighting||P.hit.has(G))return;if(!hitRect(hb,{x:G.x,y:G.y,w:G.w,h:G.h}))return;
 P.hit.add(G);G.flash=.12;G.hp=Math.max(G.seen.size<3?1:0,G.hp-GROMP_CFG.swordDamage);  // não morre antes de ter feito os 3 ataques
 for(let i=0;i<5;i++)parts.push({x:G.x+17,y:G.y+12,vx:(Math.random()-.5)*80,vy:-Math.random()*50,t:0,life:.25,s:2,c:'#fff3a0'});snd(260,.08);
 if(G.hp<=0){G.hp=0;G.state='dying';G.fighting=false;G.phase='idle';G.pt=0;G.squash=0;shots.length=0;}}
function fightStep(dt){
 const C=GROMP_CFG,pc=P.x+5;
 if(Math.abs(pc-(G.home+17))>C.fleeDistance){grompReset();sayToast('O Gromp voltou para o arbusto.',2.5);return;}
 if(!(G.phase==='exec'&&G.atk==='jump'))G.face=pc>G.x+17?1:-1;
 G.squash=0;
 if(G.phase==='idle'){
  if(Math.abs(G.x-G.home)>8)G.x+=Math.sign(G.home-G.x)*40*dt;
  G.pt-=dt;
  if(G.pt<=0){const order=['tongue','jump','spit'],un=order.filter(a=>!G.seen.has(a));
   G.atk=un.length?un[0]:order[Math.floor(Math.random()*3)];G.phase='prep';G.pt=C[G.atk].prep;
   G.zc=clamp(pc,G.arenaL+C.jump.zone/2,G.arenaR+G.w-C.jump.zone/2);
   if(!G.hinted[G.atk]){G.hinted[G.atk]=1;sayToast(C.hints[G.atk],C[G.atk].prep+.3);}}
 }else if(G.phase==='prep'){
  G.pt-=dt;if(G.atk==='jump')G.squash=5;
  if(G.pt<=0){G.phase='exec';G.pt=C[G.atk].exec;G.ex=0;G.done=false;G.seen.add(G.atk);if(G.atk==='jump'){G.sx=G.x;G.tx=clamp(G.zc-17,G.arenaL,G.arenaR);}}
 }else if(G.phase==='exec'){
  G.ex+=dt;G.pt-=dt;const A=C[G.atk];
  if(G.atk==='tongue'){G.tongueLen=A.reach*Math.min(1,G.ex/.12);const r={x:G.face>0?G.x+G.w:G.x-G.tongueLen,y:150,w:G.tongueLen,h:10};if(!G.done&&hitRect(P,r)){G.done=true;hurt(A.dmg,G.face);}}
  else if(G.atk==='jump'){const k=Math.min(1,G.ex/A.exec);G.x=G.sx+(G.tx-G.sx)*k;G.y=130-48*Math.sin(Math.PI*k);
   if(G.pt<=0){G.y=130;for(let i=0;i<10;i++)parts.push({x:G.x+17+(Math.random()-.5)*30,y:158,vx:(Math.random()-.5)*60,vy:-Math.random()*25,t:0,life:.5,s:3,c:'#cdbf93'});snd(100,.2,'sawtooth');
    if(Math.abs(pc-G.zc)<C.jump.zone/2&&P.y+P.h>=148)hurt(A.dmg,pc>G.x+17?1:-1);}}
  else if(!G.done){G.done=true;shots.push({x:G.face>0?G.x+G.w:G.x,y:156,vx:G.face*A.speed,life:2.5,dmg:A.dmg,type:'spit',purple:true});}
  if(G.pt<=0){G.phase='recover';G.pt=A.recover;G.tongueLen=0;}
 }else{G.pt-=dt;if(G.pt<=0){G.phase='idle';G.pt=C.gap;G.atk='';}}
}
function updateGromp(dt){
 G.t+=dt;G.flash-=dt;const s=G.state;
 if(s==='shake'){if(Math.random()<.6)parts.push({x:G.bx+4+Math.random()*20,y:142,vx:(Math.random()-.5)*60,vy:-30-Math.random()*40,t:0,life:.8,s:3,c:'#5fb04a'});if(G.t>=1){G.state='reveal';G.t=0;snd(300,.2);}}
 else if(s==='reveal'){const k=Math.min(1,G.t/.7),sx=G.bx-10;G.x=sx+(G.home-sx)*k;G.y=130-46*Math.sin(Math.PI*k);
  if(G.t>=.7){G.x=G.home;G.y=130;G.state='zoom';G.t=0;for(let i=0;i<10;i++)parts.push({x:G.x+17+(Math.random()-.5)*30,y:158,vx:(Math.random()-.5)*60,vy:-Math.random()*25,t:0,life:.5,s:3,c:'#79b85a'});snd(120,.25,'sawtooth');}}
 else if(s==='zoom'){if(G.t>=.9){G.state='zoomout';G.t=0;}}
 else if(s==='zoomout'){if(G.t>=.5){G.state='fight';G.cine=false;G.fighting=true;G.phase='idle';G.pt=GROMP_CFG.startDelay;}}
 else if(s==='fight')fightStep(dt);
 else if(s==='dying'){G.pt+=dt;if(G.pt>=1.4){G.state='chest';grompDone=true;startDialogue(VICTORY_LINES);}}
}
function drawGromp(){
 const C=GROMP_CFG,st=G.state,bx=G.bx-cam+(st==='shake'?Math.sin(G.t*60)*2:0);
 R(bx,146,28,14,'#2f7d3a');R(bx+3,139,14,12,'#3f9a48');R(bx+14,141,12,11,'#357f3f');R(bx+6,144,3,3,'#6fc76a');R(bx+19,146,3,3,'#6fc76a');
 if(st==='hidden'&&nearBush()){const b=Math.sin(t*8)*1.5;R(bx+12,121+b,4,10,'#e83b3b');R(bx+12,133+b,4,4,'#e83b3b');}
 if(st==='chest'||st==='opened'){const cx=G.home+10-cam;R(cx,150,18,10,'#8b5d38');R(cx,st==='opened'?141:146,18,st==='opened'?5:6,'#a87a48');R(cx+7,146,4,14,'#e5b94f');R(cx+8,151,2,3,'#222');}
 if(!['reveal','zoom','zoomout','fight','dying'].includes(st))return;
 if(st==='fight'&&G.atk==='jump'&&(G.phase==='prep'||G.phase==='exec')){const zx=G.zc-C.jump.zone/2-cam;g.globalAlpha=.35+.25*Math.sin(t*14);R(zx,150,C.jump.zone,10,'#ff2a2a');g.globalAlpha=1;R(zx,158,C.jump.zone,2,'#ff2a2a');}
 const prep=st==='fight'&&G.phase==='prep',f=G.face,k=st==='dying'?Math.min(1,G.pt/1.4):0,sq=G.squash+k*12;
 const x=G.x-cam+(prep&&G.atk==='jump'?Math.sin(t*70)*1.5:0)+(st==='dying'?Math.sin(t*50)*2:0),y=G.y,fl=G.flash>0,c=fl?'#fff':'#4f8f45',c2=fl?'#fff':'#437a3c';
 if(st==='dying')g.globalAlpha=1-k*.6;
 R(x+2,y+10+sq,30,20-sq,c);R(x,y+16+sq,34,14-sq,c2);R(x+8,y+22+sq,18,8-sq,fl?'#fff':'#b7cf78');
 R(x+5,y+2+sq,10,10,'#e8dc8a');R(x+19,y+2+sq,10,10,'#e8dc8a');R(x+(f>0?10:7),y+5+sq,4,5,'#211a28');R(x+(f>0?24:21),y+5+sq,4,5,'#211a28');
 R(x+4,y+14+sq,3,3,'#386b32');R(x+27,y+18+sq,3,3,'#386b32');R(x+14,y+13+sq,3,3,'#386b32');
 R(x+8,y+sq,6,4,'#79b85a');R(x+22,y+1+sq,5,3,'#79b85a');R(x+15,y-1+sq,4,3,'#6aa84c');
 if(prep&&G.atk==='spit'){R(x-3,y+16+sq,3,8,c);R(x+34,y+16+sq,3,8,c);}
 let mouth='#2a1a2a';const bl=Math.floor(t*10)%2;
 if(prep&&G.atk==='tongue')mouth=bl?'#ff9bbd':'#ff4f86';
 if(prep&&G.atk==='spit')mouth=bl?'#d9a8ff':'#a45bff';
 R(x+6,y+19+sq,22,3,mouth);
 if(prep&&G.atk==='tongue')R(f>0?x+26:x+2,y+22+sq,6,3,'#ff4f86');
 if(st==='fight'&&G.phase==='exec'&&G.atk==='tongue'&&G.tongueLen>0){R(f>0?x+34:x-G.tongueLen,152,G.tongueLen,6,'#e8607a');R(f>0?x+34+G.tongueLen-6:x-G.tongueLen,150,6,10,'#ff7aa8');}
 g.globalAlpha=1;
}
function drawGrompUI(){
 if(['fight','dying','zoom','zoomout'].includes(G.state)){R(100,6,120,6,'#251528');R(101,7,Math.round(118*G.hp/GROMP_CFG.hp),4,'#b56cff');
  u.textAlign='center';u.textBaseline='top';u.font='bold 8px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.fillText('GROMP',160,14);u.textAlign='left';}
 if(G.state==='chest'&&Math.abs(P.x+5-(G.home+19))<40){u.textAlign='center';u.textBaseline='top';u.font='bold 9px Verdana,Tahoma,sans-serif';u.fillStyle='#ffe27a';u.fillText('C',G.home+19-cam,128);u.textAlign='left';}
}
/* ---- Pacote de cartas: clique do mouse abre, depois uma carta por clique ---- */
function packNext(){const now=performance.now();
 if(packState==='waiting'){packState='shaking';packT=now;snd(220,.4,'sawtooth');}
 else if(packState==='opened'){
  if(!cardUp){cardUp=true;flipT=now;snd(700,.1);}
  else if(cardIndex<2){cardIndex++;flipT=now;snd(700,.1);if(cardIndex===2)allyCanSummon=true;}  // aliados só liberam ao revelar a 3ª carta
  else{packState='none';paused=false;startDialogue(['Prontinho! Sua habilidade de convocar tropas foi desbloqueada. Pressione V quando quiser chamá-las.']);}
 }}
function cardBack(x,y,w){R(x,y,w,96,'#e9d7a4');R(x+2,y+2,w-4,92,'#4d2f7a');if(w>12)heart(x+w/2-3,y+44,'#e8404f');}
function cardFace(i,x,y,w){const cd=PACK_CARDS[i];R(x,y,w,96,'#e9d7a4');R(x+2,y+2,w-4,92,'#2b2140');if(w<50)return;
 R(x+5,y+14,w-10,44,'#4d4058');
 u.textAlign='center';u.textBaseline='top';u.font='bold 8px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.fillText(cd.title,x+w/2,y+4);
 u.font='7px Verdana,Tahoma,sans-serif';u.fillStyle='#b9aecb';u.fillText('foto do casal',x+w/2,y+34);u.fillStyle='#fff';u.fillText(cd.text||'(texto em breve)',x+w/2,y+64);u.textAlign='left';}
function drawPackUI(){
 if(packState==='none')return;
 const now=performance.now();R(0,0,W,H,'#000b');
 u.textAlign='center';u.textBaseline='top';u.fillStyle='#fff';
 if(packState==='waiting'||packState==='shaking'){
  const sh=packState==='shaking'?Math.sin(now/22)*(1.5+(now-packT)/300):0,x=125+sh,y=40;
  R(x,y,70,96,'#d8a83f');R(x+3,y+3,64,90,'#a6539d');R(x+3,y+36,64,12,'#f1d37b');heart(x+31,y+14,'#e8404f');
  u.font='bold 11px Verdana,Tahoma,sans-serif';u.fillText('TCG',160+sh,y+36);
  u.font='7px Verdana,Tahoma,sans-serif';u.fillText('Runeterra do Amor',160+sh,y+62);
  if(packState==='waiting')u.fillText('Clique no pacote para abrir',160,144);
 }else{
  for(let i=2;i>=cardIndex;i--){const d=i-cardIndex,top=d===0,y=40-d*3,x=125+d*5;let face=false,w=70;
   if(top&&cardUp){const k=Math.min(1,(now-flipT)/300);if(k<.5)w=70*(1-2*k);else{face=true;w=70*(2*k-1);}}
   w=Math.max(2,Math.round(w));const xx=x+(70-w)/2;if(face)cardFace(i,xx,y,w);else cardBack(xx,y,w);}
  u.font='7px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.textAlign='center';
  u.fillText(!cardUp?'Clique na carta para revelar':cardIndex<2?'Clique para a próxima carta':'Clique para continuar',160,144);
 }
 u.textAlign='left';
}
'''
subline(r"^let gromp=null",GROMP)
subline(r"^function interact\(\)","function interact(){const a=currentArea();if(grompInteract())return;if(a.type==='door'&&allItemsBought()){sayToast('A porta final será ativada em uma próxima atualização.',3);}}")
s,k=re.subn(r"^function packNext\(\)\{if\(packState==='waiting'\).*\n","",s,flags=re.M);assert k==1
s,k=re.subn(r"^function drawPackUI\(\)\{(?!\n).*\n(?=)","",s,flags=re.M)  # versão antiga (uma linha)
subline(r"^function draw\(\)","function draw(){const z=grompZoom();if(z>1.001){g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-(G.x+17-cam),-(G.y+15));drawEnvironment();g.restore();}else drawEnvironment();drawHUD();drawGrompUI();drawDialogue();drawShopUI();drawPackUI();}")
rep("P.cd=items.adaga?.25:.4;","P.cd=(items.adaga?.25:.4)*grompAtkMult();")
rep("if(grompState==='fight'&&gromp&&hitRect(hb,gromp))grompHit();","grompTryHit(hb);")
rep("if(paused)return;\n const want=","if(paused)return;\n if(G.cine){grompCine(dt);return;}\n const want=")
rep("shots.length=0;for(const e of enemiesList)","shots.length=0;grompReset();for(const e of enemiesList)")
rep("uiReset();draw();","if(packState==='shaking'&&performance.now()-packT>900){packState='opened';cardIndex=0;cardUp=false;}uiReset();draw();")
rep("for(const s of shots){R(s.x-cam-2,s.y-2,5,5,s.type==='cannon'?'#d5d8e2':s.purple?'#a45bff':'#8fe0ff');}",
    "for(const s of shots){if(s.type==='spit'){R(s.x-cam-4,s.y-3,9,6,'#7d2fd6');R(s.x-cam-2,s.y-2,5,3,'#c79bff');}else R(s.x-cam-2,s.y-2,5,5,s.type==='cannon'?'#d5d8e2':s.purple?'#a45bff':'#8fe0ff');}")
open(p,'w',encoding='utf-8').write(s);print('ok',len(s))
