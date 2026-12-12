import re
p='/mnt/user-data/outputs/runeterra_corrigido.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:100])
    s=s.replace(old,new)

# ============ 1) aliados x inimigos ============
rep("const spec=TYPES[e.type],dx=(P.x+5)-(e.x+e.w/2),ad=Math.abs(dx),near=ad<260&&Math.abs(P.y-e.y)<45;",
    "const spec=TYPES[e.type],tg=pickTarget(e),dx=tg.x-(e.x+e.w/2),ad=Math.abs(dx),near=ad<260&&(!tg.isP||Math.abs(P.y-e.y)<45);")
rep("atkFSM(e,spec,ad,dx,near,dt);","atkFSM(e,spec,ad,dx,near,dt,tg);")
rep("function atkFSM(e,spec,ad,dx,near,dt){","""const ALLY_DMG_SCALE=4; // PROVISÓRIO: o dano dos inimigos (em corações) vezes isto = dano nos aliados (vida 25-30)
function pickTarget(e){const cx=e.x+e.w/2,al=allies.filter(a=>!a.dead&&Math.abs((a.x+6)-cx)<260);
 if(al.length){const ty=a=>a.type==='warrior'?0:a.type==='mage'?1:2,pref=al.filter(a=>ty(a)===e.type),pool=pref.length?pref:al;let b=pool[0];for(const a of pool)if(Math.abs(a.x-cx)<Math.abs(b.x-cx))b=a;return{x:b.x+6,isP:false,ally:b};}
 return{x:P.x+5,isP:true};}
function hitAlly(a,d){if(a.dead)return;a.hp-=d*ALLY_DMG_SCALE;a.flash=.12;puff(a.x+6,a.y+4,4,'#ff9a9a');if(a.hp<=0){a.hp=0;a.dead=true;puff(a.x+6,a.y+6,8,'#9ab8ff');}}
function allyDamage(t,d){if(t.dead)return;t.hp-=d;t.lastHitByAlly=true;t.flash=.12;puff(t.x+t.w/2,t.y+4,4,'#d9c2ff');if(t.hp<=0)enemyDrop(t);}
const allyShots=[];
function updateAllyShots(dt){for(let i=allyShots.length-1;i>=0;i--){const q=allyShots[i],t2=q.target;if(!t2||t2.dead){allyShots.splice(i,1);continue;}
 const tx=t2.x+t2.w/2,ty=t2.y+6,dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy);
 if(d<6){allyDamage(t2,q.dmg);allyShots.splice(i,1);continue;}q.x+=dx/d*q.v*dt;q.y+=dy/d*q.v*dt;}}
function atkFSM(e,spec,ad,dx,near,dt,tg){""")
rep("if(e.type===0){if(ad<range&&Math.abs(P.y-e.y)<30&&!P.crouch)hurt(spec.damage,Math.sign(dx)||1);}",
    "if(e.type===0){if(ad<range){if(!tg||tg.isP){if(Math.abs(P.y-e.y)<30&&!P.crouch)hurt(spec.damage,Math.sign(dx)||1);}else hitAlly(tg.ally,spec.damage);}}")
rep("const sa=areaAt(s.x).type;","const sa=areaAt(s.x).type;if(s.life>0&&!s.noAlly){for(const a of allies){if(!a.dead&&s.x>a.x&&s.x<a.x+12&&s.y>a.y&&s.y<a.y+14){hitAlly(a,s.dmg||1);s.life=0;break;}}}")
rep("const spec=ALLY_TYPES[a.type];a.cd-=dt;","const spec=ALLY_TYPES[a.type];a.cd-=dt;a.atk-=dt;a.flash-=dt;")
rep("target.hp-=spec.damage;target.lastHitByAlly=true;a.cd=spec.interval;puff(target.x+5,target.y,3,'#d9c2ff');if(target.hp<=0)enemyDrop(target);",
    "a.cd=spec.interval;a.atk=.25;a.face=Math.sign(dx)||1;if(a.type==='warrior')allyDamage(target,spec.damage);else{allyShots.push({x:a.x+6+a.face*6,y:a.y+(a.type==='cannon'?6:4),target,dmg:spec.damage,type:a.type,v:a.type==='cannon'?170:210});puff(a.x+6+a.face*8,a.y+6,3,a.type==='cannon'?'#ffd54a':'#6ad0ff');snd(a.type==='cannon'?110:480,.12,a.type==='cannon'?'sawtooth':'square');}")
rep("updateAllies(dt);","updateAllies(dt);updateAllyShots(dt);")
rep("drawMinionSprite(ty,x,y,f,'blue',false,t);R(a.x-cam,a.y-10,14,2,'#321d34');R(a.x-cam,a.y-10,14*a.hp/a.max,2,'#72d68b');}}",
    "drawMinionSprite(ty,x,y,f,'blue',a.flash>0,t);if(a.atk>0&&ty===0)R(a.x-cam+(f>0?12:-12),a.y+5,12,3,'#cfe6ff');R(a.x-cam,a.y-10,14,2,'#321d34');R(a.x-cam,a.y-10,14*a.hp/a.max,2,'#72d68b');}for(const q of allyShots){if(q.type==='cannon'){R(q.x-cam-3,q.y-3,6,6,'#2b2b33');R(q.x-cam-2,q.y-2,2,2,'#9a9aa8');}else{R(q.x-cam-2,q.y-2,5,5,'#6ad0ff');R(q.x-cam-1,q.y-1,3,3,'#fff');}}}")

# ============ 2) bug do "C" e toast sem foto ============
rep("if(G.state==='chest'&&Math.abs(P.x+5-(G.home+19))<40){u.textAlign","if(G.state==='chest'&&!dialogue&&packState==='none'&&Math.abs(P.x+5-(G.home+19))<40){u.textAlign")
s,k=re.subn(r"function drawToast\(\)\{.*?u\.textBaseline='top';\}\n",lambda m:"""function drawToast(){if(!toast||toastT<=0||shopOpen||dialogue||packState!=='none')return;
 u.font='8px Verdana,Tahoma,sans-serif';const tw=Math.min(290,Math.ceil(u.measureText(toast).width)+16),x0=Math.round(160-tw/2),y0=26,sc=u.shadowColor;
 u.shadowColor='transparent';u.fillStyle='#171222';u.fillRect(x0,y0,tw,20);u.fillStyle='#59456d';u.fillRect(x0+1,y0+1,tw-2,18);u.fillStyle='#211b2b';u.fillRect(x0+2,y0+2,tw-4,16);u.shadowColor=sc;
 u.fillStyle='#fff';u.textBaseline='middle';u.textAlign='center';u.fillText(toast,160,y0+10);u.textBaseline='top';u.textAlign='left';}
""",s,count=1,flags=re.S);assert k==1

# ============ 3) LOBOS ============
rep("const areas=[];let cursor=0;","""/* ================= LOBOS — segundo miniboss: TODOS os valores ficam aqui =================
   PROVISÓRIO = ainda não definido por você. Distâncias em pixels (1 bloco = 16 px). */
const WOLF_CFG={
 arenaTiles:24,            // PROVISÓRIO: largura da arena (24 blocos = 384 px; a tela mostra 320)
 margin:6,                 // folga das bordas da arena onde os lobos podem andar
 triggerX:56,              // PROVISÓRIO: a luta começa quando o jogador entra 56 px na arena
 leaveMargin:0,            // sair da arena reinicia o encontro
 introTime:1.8, startGap:1.2, gap:1.1, furyGap:.55,   // PROVISÓRIO: pausa antes do 1º ataque / entre ataques / na fúria
 furyPrepMult:.8, furyRecoverMult:.7,                 // PROVISÓRIO: na fúria preparo e recuperação ficam mais curtos
 swordDamage:10,           // PROVISÓRIO (mesmo valor do Gromp)
 rewardCoins:0,            // PENDENTE: recompensa em moedas ainda não definida
 startBig:60, startSmall:20,                          // distância do lado direito da arena onde cada lobo começa
 big:{hp:60,w:34,h:20,speed:48,furySpeed:90,standoff:96,furyStandoff:56,dmg:{bite:1.5,cross:1.5,howl:1}},     // PROVISÓRIO (vida 60 proposta)
 small:{hp:40,w:26,h:15,speed:75,furySpeed:125,standoff:70,furyStandoff:44,dmg:{bite:1,cross:1,howl:1}},      // PROVISÓRIO (vida 40 proposta)
 bite:{prep:.9,speed:300,reach:190,recover:1.1,furySpeedMult:1.25},       // ataque 1: mordida com avanço (pular)
 cross:{prep:.7,run:230,speed:250,stagger:.6,passGap:.7,recover:1.3},     // ataque 2: investida cruzada (pular); prep = tempo de rosnado depois que chegam às pontas
 howl:{prep:1.2,exec:.6,speed:100,life:3.2,recover:1.2}                   // ataque 3: uivo + onda no chão (pular)
};
const FUNKO_CFG={congrats:'Parabéns, você adquiriu um funko pra sua coleção',name:'Funko pop: Homem Aranha',rarity:'RARO',imgSrc:''}; // imgSrc: coloque aqui a sua imagem (data URI/URL) para trocar a arte provisória
const areas=[];let cursor=0;""")
rep(" else if(h<5)addArea('transition',-1,TRANS);"," else if(h===3)addArea('wolves',-1,WOLF_CFG.arenaTiles*T);\n else if(h<5)addArea('transition',-1,TRANS);")
rep("COLS=320,ROWS=12","COLS=340,ROWS=12")
rep("['combat','shop','gromp'].includes(ca.type)","['combat','shop','gromp','wolves'].includes(ca.type)")
rep("if(grompInteract())return;","if(grompInteract()||wolvesInteract())return;")
rep("if(G.cine){grompCine(dt);return;}","if(G.cine){grompCine(dt);return;}\n if(WV.cine){wolvesCine(dt);return;}")
rep("updateGromp(dt);updateShopProgress();","updateGromp(dt);updateWolves(dt);updateShopProgress();")
rep("grompTryHit(hb);","grompTryHit(hb);wolvesTryHit(hb);")
rep("grompReset();for(const e of enemiesList)","grompReset();wolvesReset();for(const e of enemiesList)")
rep("drawGromp();drawAllies();","drawGromp();drawWolves();drawAllies();")
rep("drawGrompUI();drawDialogue();","drawGrompUI();drawWolvesUI();drawDialogue();")
rep("function drawEnvironment(){bg();tiles();","function drawEnvironment(){bg();drawWolfBg();tiles();drawWolfFront();")
rep("cam=Math.max(0,Math.min(COLS*T-W,cam));","cam=Math.max(0,Math.min(COLS*T-W,cam));if(WV.active())cam=Math.max(WV.A.x1,Math.min(WV.A.x2-W,cam));")
rep("cam=clamp(cam,0,COLS*T-W);","cam=clamp(cam,0,COLS*T-W);if(WV.active())cam=clamp(cam,WV.A.x1,WV.A.x2-W);")
rep("if(s.type==='spit'){R(s.x-cam-4","if(s.type==='wave'){drawWave(s);}else if(s.type==='spit'){R(s.x-cam-4")
# chão da arena (verde-azulado / roxo)
rep("const t2=areaAt(c*T+8).type,sf=t2==='shop'||t2==='shopPath';R(x,y,T,T,sf?'#8a7658':'#705039');R(x,y,T,5,sf?'#e2c97a':'#478d50');R(x+3,y+8,3,3,sf?'#6a5a42':'#4f392b');",
    "const t2=areaAt(c*T+8).type,sf=t2==='shop'||t2==='shopPath',wf=t2==='wolves';R(x,y,T,T,sf?'#8a7658':wf?'#352e4d':'#705039');R(x,y,T,5,sf?'#e2c97a':wf?'#3b7a66':'#478d50');R(x+3,y+8,3,3,sf?'#6a5a42':wf?'#251f3b':'#4f392b');")

WOLVES=r'''/* ================= LOBOS: estado, ataques, fúria, morte e recompensa ================= */
const WV={A:areas.find(a=>a.type==='wolves'),state:'waiting',t:0,cine:false,phase:'idle',pt:0,seq:0,turn:0,atk:'',who:null,wolves:[],dashes:[],ex:0,ready:false,biteDist:0,chestX:0,done:false,seen:new Set(),
 active(){return this.state==='intro'||this.state==='fight';}};
let funkoOwned=false,funkoT=0,wolvesDone=false;
function wolvesInit(){const A=WV.A,c=WOLF_CFG,mk=(id,off)=>{const d=c[id];return{id,w:d.w,h:d.h,x:A.x2-off-d.w,y:160-d.h,hp:d.hp,max:d.hp,face:-1,dir:-1,state:'idle',flash:0,kb:0,dead:false,die:0,fury:false,anim:0};};
 WV.wolves=[mk('big',c.startBig),mk('small',c.startSmall)];WV.state='waiting';WV.cine=false;WV.phase='idle';WV.atk='';WV.who=null;WV.dashes=[];WV.seq=0;WV.turn=0;WV.seen.clear();}
if(WV.A)wolvesInit();
function wolvesReset(){if(!WV.A||!['waiting','intro','fight'].includes(WV.state))return;for(let i=shots.length-1;i>=0;i--)if(shots[i].type==='wave')shots.splice(i,1);wolvesInit();}
const wAlive=()=>WV.wolves.filter(w=>!w.dead);
const wRect=w=>({x:w.x,y:w.y,w:w.w,h:w.h});
const wMinX=()=>WV.A.x1+WOLF_CFG.margin, wMaxX=w=>WV.A.x2-WOLF_CFG.margin-w.w;
function wolvesInteract(){if(WV.state==='chest'&&Math.abs(P.x+5-WV.chestX)<40){WV.state='opened';curPack=PACKS.wolves;cardIndex=0;cardUp=false;packState='waiting';paused=true;return true;}return false;}
function wolvesCine(dt){updateWolves(dt);parts.forEach(q=>{q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;});for(let i=parts.length-1;i>=0;i--)if(parts[i].t>parts[i].life)parts.splice(i,1);}
function wolfDie(w){w.dead=true;w.die=1.2;w.state='dead';for(let i=0;i<10;i++)parts.push({x:w.x+w.w/2,y:w.y+8,vx:(Math.random()-.5)*90,vy:-Math.random()*60,t:0,life:.6,s:3,c:'#b58cff'});snd(90,.4,'sawtooth');
 if(WV.who===w||WV.dashes.some(d=>d.w===w)){WV.phase='idle';WV.pt=WOLF_CFG.gap;WV.dashes=[];WV.who=null;}}
function wolvesTryHit(hb){if(WV.state!=='fight')return;for(const w of WV.wolves){if(w.dead||P.hit.has(w)||!hitRect(hb,wRect(w)))continue;P.hit.add(w);w.hp=Math.max(0,w.hp-WOLF_CFG.swordDamage);w.flash=.12;
 if(w.state==='idle'||w.state==='walk'||w.state==='recover')w.kb=P.face*60;
 for(let i=0;i<5;i++)parts.push({x:w.x+w.w/2,y:w.y+8,vx:(Math.random()-.5)*80,vy:-Math.random()*50,t:0,life:.25,s:2,c:'#fff3a0'});snd(240,.08);if(w.hp<=0)wolfDie(w);}}
function wolfIdle(w,dt){const c=WOLF_CFG,d=c[w.id],sp=w.fury?d.furySpeed:d.speed,so=w.fury?d.furyStandoff:d.standoff,pc=P.x+5,side=w.id==='big'?1:-1;
 let tx=pc+side*so-w.w/2;tx=Math.max(wMinX(),Math.min(wMaxX(w),tx));const dx=tx-w.x;w.face=pc>w.x+w.w/2?1:-1;
 if(Math.abs(dx)>4){w.x+=Math.sign(dx)*Math.min(Math.abs(dx),sp*dt);w.state='walk';}else w.state='idle';
 for(const o of WV.wolves)if(o!==w&&!o.dead){const ov=(w.x+w.w/2)-(o.x+o.w/2);if(Math.abs(ov)<(w.w+o.w)/2+4)w.x+=(Math.sign(ov)||(w.id==='big'?1:-1))*50*dt;}
 w.x=Math.max(wMinX(),Math.min(wMaxX(w),w.x));}
function wolvesAtkStep(dt){const c=WOLF_CFG,al=wAlive(),fu=al.length===1,pm=fu?c.furyPrepMult:1,rm=fu?c.furyRecoverMult:1,pc=P.x+5;
 if(WV.phase==='idle'){WV.pt-=dt;if(WV.pt>0)return;
  const order=['bite','cross','howl'];WV.atk=order[WV.seq%3];WV.seq++;
  if(WV.atk!=='cross'){WV.turn++;WV.who=al[WV.turn%al.length];WV.who.dir=Math.sign(pc-(WV.who.x+WV.who.w/2))||1;WV.who.face=WV.who.dir;WV.who.state=WV.atk==='howl'?'howl':'prep';WV.pt=c[WV.atk].prep*pm;}
  else{WV.who=null;WV.ready=false;WV.pt=c.cross.prep*pm;for(const w of al)w.state='walk';WV.crossT=al.map(w=>({w,tx:(al.length===2)?(w.id==='small'?wMinX():wMaxX(w)):(pc>(WV.A.x1+WV.A.x2)/2?wMinX():wMaxX(w))}));}
  WV.phase='prep';return;}
 if(WV.phase==='prep'){
  if(WV.atk==='cross'){let all=true;for(const q of WV.crossT){const w=q.w,dx=q.tx-w.x;if(Math.abs(dx)>3){all=false;w.x+=Math.sign(dx)*Math.min(Math.abs(dx),c.cross.run*dt);w.face=Math.sign(dx);w.state='walk';}else{w.state='prep';w.face=w.x<(WV.A.x1+WV.A.x2)/2-w.w/2?1:-1;}}
   if(!all)return;}
  WV.pt-=dt;if(WV.pt>0)return;
  WV.phase='exec';WV.ex=0;WV.done=false;WV.biteDist=0;
  if(WV.atk==='bite'){WV.who.state='dash';snd(130,.25,'sawtooth');}
  else if(WV.atk==='howl'){WV.pt=c.howl.exec;}
  else{WV.dashes=[];const q=WV.crossT;
   if(q.length===2){const sm=q.find(z=>z.w.id==='small'),bg=q.find(z=>z.w.id==='big');WV.dashes.push({w:sm.w,dir:1,t0:0,st:0,hit:false},{w:bg.w,dir:-1,t0:c.cross.stagger*(1),st:0,hit:false});}
   else{const w=q[0].w,d1=w.x<(WV.A.x1+WV.A.x2)/2?1:-1;WV.dashes.push({w,dir:d1,t0:0,st:0,hit:false},{w,dir:-d1,t0:1e9,st:0,hit:false,after:true});}}
  return;}
 if(WV.phase==='exec'){WV.ex+=dt;
  if(WV.atk==='bite'){const w=WV.who,b=c.bite,sp=b.speed*(fu?b.furySpeedMult:1),mv=sp*dt;w.x+=w.dir*mv;WV.biteDist+=mv;
   const lo=wMinX(),hi=wMaxX(w);let stop=false;if(w.x<=lo){w.x=lo;stop=true;}if(w.x>=hi){w.x=hi;stop=true;}
   if(!WV.done&&hitRect(P,wRect(w))){WV.done=true;hurt(c[w.id].dmg.bite,w.dir);}
   if(stop||WV.biteDist>=b.reach){w.state='recover';WV.phase='recover';WV.pt=b.recover*rm;}return;}
  if(WV.atk==='howl'){const w=WV.who;WV.pt-=dt;if(!WV.done){WV.done=true;snd(160,.6,'sawtooth');shots.push({x:w.x+(w.dir>0?w.w:0),y:154,vx:w.dir*c.howl.speed,life:c.howl.life,dmg:c[w.id].dmg.howl,type:'wave',noAlly:true});}
   if(WV.pt<=0){w.state='recover';WV.phase='recover';WV.pt=c.howl.recover*rm;}return;}
  // cross
  let pending=false;for(const d of WV.dashes){const w=d.w;if(w.dead){d.st=2;continue;}
   if(d.st===0){pending=true;if(WV.ex>=d.t0){d.st=1;w.state='dash';w.dir=d.dir;w.face=d.dir;snd(130,.25,'sawtooth');}}
   else if(d.st===1){pending=true;const sp=c.cross.speed*(fu?c.bite.furySpeedMult:1);w.x+=d.dir*sp*dt;const lo=wMinX(),hi=wMaxX(w);
    if(!d.hit&&hitRect(P,wRect(w))){d.hit=true;hurt(c[w.id].dmg.cross,d.dir);}
    if((d.dir>0&&w.x>=hi)||(d.dir<0&&w.x<=lo)){w.x=Math.max(lo,Math.min(hi,w.x));w.state='recover';d.st=2;const nx=WV.dashes.find(z=>z.after&&z.st===0);if(nx)nx.t0=WV.ex+c.cross.passGap;}}}
  if(!pending){WV.phase='recover';WV.pt=c.cross.recover*rm;}return;}
 if(WV.phase==='recover'){WV.pt-=dt;if(WV.pt<=0){for(const w of al)if(w.state==='recover'||w.state==='prep'||w.state==='howl')w.state='idle';WV.phase='idle';WV.pt=fu?c.furyGap:c.gap;WV.who=null;WV.dashes=[];}}
}
function updateWolves(dt){const A=WV.A,c=WOLF_CFG;if(!A)return;
 for(const w of WV.wolves){w.flash-=dt;w.anim+=dt;if(w.dead)w.die-=dt;}
 const inA=currentArea()===A,st=WV.state;WV.t+=dt;
 if(st==='waiting'){if(inA&&P.x>A.x1+c.triggerX){WV.state='intro';WV.t=0;WV.cine=true;snd(150,.4,'sawtooth');}}
 else if(st==='intro'){for(const w of wAlive()){w.face=P.x>w.x?1:-1;w.state='prep';}if(WV.t>=c.introTime){WV.state='fight';WV.cine=false;WV.phase='idle';WV.pt=c.startGap;for(const w of wAlive())w.state='idle';}}
 else if(st==='fight'){
  if(!inA){wolvesReset();sayToast('Os lobos recuaram.',2.2);return;}
  const al=wAlive();
  if(!al.length){WV.state='dying';WV.t=0;shots.length=0;return;}
  if(al.length===1&&!al[0].fury){al[0].fury=true;sayToast('O lobo restante enfureceu!',2.5);snd(110,.5,'sawtooth');WV.phase='idle';WV.pt=c.furyGap;WV.who=null;WV.dashes=[];al[0].state='idle';}
  for(const w of al){if(Math.abs(w.kb)>5){const nx=w.x+w.kb*dt;w.x=Math.max(wMinX(),Math.min(wMaxX(w),nx));w.kb*=.85;}else w.kb=0;}
  for(const w of al){const busy=(WV.who===w&&WV.phase!=='idle')||(WV.atk==='cross'&&WV.phase!=='idle'&&(WV.phase!=='recover'||true)&&WV.crossT&&WV.crossT.some(q=>q.w===w));
   if(!busy&&(w.state==='idle'||w.state==='walk'||w.state==='recover'&&WV.phase==='idle'))wolfIdle(w,dt);}
  wolvesAtkStep(dt);
  for(let i=shots.length-1;i>=0;i--){const q=shots[i];if(q.type==='wave'&&(q.x<A.x1||q.x>A.x2))q.life=0;}
 }
 else if(st==='dying'){if(WV.t>=1.4){WV.state='chest';WV.chestX=(A.x1+A.x2)/2;wolvesDone=true;coins+=c.rewardCoins;for(let i=0;i<12;i++)parts.push({x:WV.chestX+(Math.random()-.5)*30,y:150,vx:(Math.random()-.5)*50,vy:-30-Math.random()*40,t:0,life:.8,s:3,c:'#e5b94f'});sayToast('A passagem foi liberada!',3);snd(900,.3);}}
}
/* ---- desenho: lobos ---- */
function drawWolf(w){
 if(w.dead&&!(w.die>0))return;
 const f=w.face,k=w.id==='big'?1:.76,S=v=>Math.round(v*k),x0=w.x-cam,y0=w.y,fl=w.flash>0,fu=w.fury;
 const fur=fl?'#fff':(w.id==='big'?'#6d7a96':'#8d78b5'),dk=fl?'#fff':(w.id==='big'?'#454f6b':'#5e4a80'),bl=fl?'#fff':(w.id==='big'?'#a3afc9':'#cbbbe6'),eye=fu?'#ff3b3b':'#ffd24a';
 const X=(dx,wd)=>f>0?x0+S(dx):x0+w.w-S(dx)-Math.max(1,S(wd));
 const B=(dx,dy,wd,hd,c)=>R(X(dx,wd),y0+S(dy),Math.max(1,S(wd)),Math.max(1,S(hd)),c);
 if(w.dead){g.globalAlpha=Math.max(0,w.die/1.2);B(3,12,26,8,fur);B(3,12,26,2,dk);B(24,10,10,9,fur);B(32,14,6,4,bl);B(36,14,2,2,'#111');B(29,13,3,1,'#111');B(0,16,6,3,dk);B(10,18,3,2,dk);g.globalAlpha=1;return;}
 const st=w.state,cr=st==='prep'?5:st==='recover'?3:0,howl=st==='howl',dash=st==='dash',bt=6+cr,bob=(st==='idle'&&Math.floor(t*3)%2)?1:0,ph=Math.floor(w.anim*10)%2,wag=Math.floor(t*6)%2;
 if(dash){const bx=f>0?x0-10:x0+w.w+2;R(bx,y0+S(6),10,1,'#ffffff88');R(bx+2,y0+S(11),8,1,'#ffffff66');R(bx,y0+S(15),9,1,'#ffffff55');}
 B(0,bt-1+wag,7,3,dk);B(1,bt+1,5,3,fur);
 const lg=20-(bt+8);
 if(dash){B(0,bt+7,8,3,dk);B(5,bt+9,6,3,dk);B(24,bt+6,8,3,dk);B(29,bt+8,7,3,dk);}
 else{const a=st==='walk'?ph*2:0;B(6,bt+8,4,lg-a,dk);B(12,bt+8,4,lg-(2-a),dk);B(19,bt+8,4,lg-(2-a),dk);B(24,bt+8,4,lg-a,dk);}
 B(5,bt+bob,23,9,fur);B(5,bt+bob,23,2,dk);B(9,bt+7+bob,15,2,bl);B(22,bt-1+bob,9,10,fur);
 const hy=(howl?-5:bt-5)+(dash?3:0)+bob;
 B(26,hy,9,8,fur);B(33,hy+3,5,4,bl);B(37,hy+3,2,2,'#111');B(27,hy-3,3,4,dk);B(31,hy-3,3,4,dk);B(31,hy+2,2,2,eye);B(30,hy+1,4,1,'#1a1a22');
 if(st==='prep'||dash||howl||fu){B(33,hy+7,1,2,'#fff');B(36,hy+7,1,2,'#fff');}
 if(howl){B(33,hy+6,5,3,'#2a0a2a');B(26,hy-2,13,1,'#b58cff');B(24,hy+8,2,2,'#b58cff');}
 if(st==='prep')B(30,hy+1,4,4,'#ffffff66');
 if(fu){g.globalAlpha=.55;B(6,bt-4,20,3,'#ff3b3b');B(10,bt-7,10,3,'#ff7a3b');g.globalAlpha=1;}
 if(st==='recover'&&Math.floor(t*8)%2)B(34,hy+8,2,2,'#8fe0ff'); // ofegante
}
function drawWave(s){const x=s.x-cam,d=s.vx>0?1:-1,Q=(dx,y,w,h,c)=>R(d>0?x+dx:x-dx-w,y,w,h,c);
 Q(-16,151,5,9,'#3a2a7a');Q(-11,149,6,11,'#5a45c8');Q(-5,147,6,13,'#8f7bff');Q(1,149,5,11,'#d9ccff');Q(5,153,3,7,'#fff');}
function drawChestFancy(cx,opened){const x=Math.round(cx-11-cam),lid=opened?6:0;
 R(x,148,22,12,'#7a4a2a');R(x,148,22,2,'#5a3418');R(x-1,156,24,4,'#aab0bd');R(x+9,148,4,12,'#aab0bd');
 R(x,145-lid,22,5,'#8a5a32');R(x+1,143-lid,20,3,'#9a6a3c');R(x+9,143-lid,4,8,'#aab0bd');R(x-1,145-lid,3,15,'#e5b94f');R(x+20,145-lid,3,15,'#e5b94f');
 g.globalAlpha=.6+.4*Math.sin(t*6);R(x+9,152,4,4,'#b58cff');g.globalAlpha=1;
 if(!opened)for(let i=0;i<4;i++){const a=t*3+i*1.6;R(x+11+Math.cos(a)*16,150+Math.sin(a*1.3)*8-4,2,2,'#ffe27a');}}
function drawWolves(){
 if(!WV.A)return;const c=WOLF_CFG;
 // sinais de perigo (telegraph)
 if(WV.state==='fight'&&WV.phase==='prep'){const pu=.25+.2*Math.sin(t*16);
  if(WV.atk==='bite'&&WV.who){const w=WV.who,d=w.dir,x0=d>0?w.x+w.w:w.x-c.bite.reach;g.globalAlpha=pu;R(x0-cam,152,c.bite.reach,8,'#ff2a2a');g.globalAlpha=1;
   for(let i=0;i<4;i++){const ax=d>0?w.x+w.w+14+i*(c.bite.reach/4):w.x-14-i*(c.bite.reach/4);R(ax-cam,155,3,2,'#ffb0a0');}}
  if(WV.atk==='cross'&&WV.crossT){g.globalAlpha=pu;R(WV.A.x1-cam,152,WV.A.x2-WV.A.x1,8,'#ff9a2a');g.globalAlpha=1;
   for(const q of WV.crossT){const w=q.w,d=w.x<(WV.A.x1+WV.A.x2)/2-w.w/2?1:-1,bx=(d>0?w.x+w.w+6:w.x-14)-cam;for(let i=0;i<3;i++){const o=i*5*d+(Math.floor(t*10)%3)*2*d;R(bx+o,150,3,2,'#ffd54a');R(bx+o+d,152,3,2,'#ffd54a');R(bx+o,154,3,2,'#ffd54a');}}}
  if(WV.atk==='howl'&&WV.who){const w=WV.who,cx=w.x+w.w/2-cam,hy=w.y-6;for(let i=0;i<3;i++){const r=((t*34+i*12)%36)+6;g.globalAlpha=Math.max(0,.7-r/50);R(cx-r,hy-r/2,2*r,1,'#b58cff');R(cx-r,hy+r/2,2*r,1,'#b58cff');R(cx-r,hy-r/2,1,r,'#b58cff');R(cx+r-1,hy-r/2,1,r,'#b58cff');}g.globalAlpha=1;}}
 for(const w of WV.wolves){drawWolf(w);if(WV.state!=='waiting'&&!w.dead&&WV.state!=='dying'||(WV.state==='waiting'&&!w.dead)){R(w.x-cam,w.y-10,w.w,3,'#251528');R(w.x-cam,w.y-10,Math.round(w.w*w.hp/w.max),3,w.fury?'#ff5a5a':'#b56cff');}}
 if(WV.state==='chest'||WV.state==='opened')drawChestFancy(WV.chestX,WV.state==='opened');
}
function drawWolvesUI(){if(WV.state==='chest'&&!dialogue&&packState==='none'&&Math.abs(P.x+5-WV.chestX)<40){u.textAlign='center';u.textBaseline='top';u.font='bold 9px Verdana,Tahoma,sans-serif';u.fillStyle='#ffe27a';u.fillText('C',WV.chestX-cam,128);u.textAlign='left';}}
/* ---- arena: floresta misteriosa (só decoração, sem colisão) ---- */
function drawWolfBg(){const A=WV.A;if(!A)return;const x0=Math.max(0,A.x1-cam),x1=Math.min(W,A.x2-cam);if(x1<=x0)return;
 g.save();g.beginPath();g.rect(x0,0,x1-x0,H);g.clip();
 const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#14152e');gr.addColorStop(.6,'#262752');gr.addColorStop(1,'#1d3a3c');g.fillStyle=gr;g.fillRect(x0,0,x1-x0,H);
 R(250-((cam*.05)%40),18,14,14,'#c9d2ff');R(253-((cam*.05)%40),19,10,10,'#14152e');
 for(let L=0;L<2;L++){const sp=L?58:44,par=L?.55:.3,top=L?64:84,cs=L?['#1d4a46','#24605a','#2f3f7a']:['#16303a','#1d4048','#2a2a5a'];
  for(let i=-1;i<9;i++){const x=Math.round(i*sp-((cam*par)%sp));R(x+10,top,L?7:5,100,L?'#15112a':'#10102a');for(let q=0;q<5;q++)R(x+13-(L?24-q*4:18-q*3)/2,top-q*(L?10:8)+4,L?24-q*4:18-q*3,L?11:9,cs[(i+q+4)%3]);}}
 g.globalAlpha=.18;R(0,120,W,14,'#9ab8ff');R(0,138,W,10,'#b58cff');g.globalAlpha=1;
 for(let i=0;i<14;i++){const fx=((i*61+t*7)%W),fy=70+((i*37)%70)+Math.sin(t*2+i)*5;g.globalAlpha=.5+.5*Math.sin(t*4+i);R(fx,fy,2,2,i%2?'#c9a8ff':'#8fffd0');}g.globalAlpha=1;
 g.restore();}
function drawWolfFront(){const A=WV.A;if(!A)return;const c0=Math.max(0,Math.floor((A.x1-cam)/16)),c1=Math.min(W/16+1,Math.ceil((A.x2-cam)/16));
 for(let c=Math.floor(A.x1/16);c<Math.ceil(A.x2/16);c++){const x=c*16-cam;if(x<-16||x>W)continue;const sd=(c*37)%11;
  if(sd<3){R(x+3,157,2,3,'#2a4a3c');R(x+4,155,2,2,'#3b7a66');}                       // capim
  if(sd===4){R(x+2,157,3,3,'#8c8aa8');R(x+3,156,2,1,'#b3b1cc');}                     // pedrinha
  if(sd===6){R(x+5,158,3,2,'#e9dcff');R(x+4,156,5,2,'#9a6bff');g.globalAlpha=.4+.3*Math.sin(t*3+c);R(x+3,155,7,1,'#c9a8ff');g.globalAlpha=1;} // cogumelo luminoso
  if(sd===8){R(x,160,10,2,'#3a2a2a');R(x+8,159,6,2,'#2c2020');}}}                    // raízes na superfície
'''
# =============== 4) pacote generalizado + funko ===============
PACK=r'''/* ---- Pacotes de cartas (Gromp: 3 cartas / Lobos: 5 cartas). Um clique abre, depois uma carta por clique ---- */
const WOLF_CARDS=[1,2,3,4,5].map(n=>({title:'Carta '+(n+3),text:''}));  // fotos e textos reais entram aqui depois
const PACKS={gromp:{cards:PACK_CARDS,unlock:true,onDone:()=>startDialogue(['Prontinho! Sua habilidade de convocar tropas foi desbloqueada. Pressione V quando quiser chamá-las.'])},
             wolves:{cards:WOLF_CARDS,unlock:false,onDone:()=>startFunko()}};
let curPack=PACKS.gromp;
const FUNKO_IMG=(typeof Image!=='undefined'&&FUNKO_CFG.imgSrc)?Object.assign(new Image(),{src:FUNKO_CFG.imgSrc}):null;
function startFunko(){packState='funko';funkoT=performance.now();paused=true;snd(400,.2);}
function packNext(){const now=performance.now(),last=curPack.cards.length-1;
 if(packState==='waiting'){packState='shaking';packT=now;snd(220,.4,'sawtooth');}
 else if(packState==='opened'){
  if(!cardUp){cardUp=true;flipT=now;snd(700,.1);if(last===0&&curPack.unlock)allyCanSummon=true;}
  else if(cardIndex<last){cardIndex++;flipT=now;snd(700,.1);if(cardIndex===last&&curPack.unlock)allyCanSummon=true;}   // aliados só liberam ao revelar a última carta do 1º pacote
  else{packState='none';paused=false;if(curPack.onDone)curPack.onDone();}
 }
 else if(packState==='funko'&&now-funkoT>3500){packState='none';paused=false;funkoOwned=true;sayToast('Funko adicionado à sua coleção!',3);}}
function cardBack(x,y,w){R(x,y,w,96,'#e9d7a4');R(x+2,y+2,w-4,92,'#4d2f7a');if(w>12)heart(x+w/2-3,y+44,'#e8404f');}
function cardFace(i,x,y,w){const cd=curPack.cards[i];R(x,y,w,96,'#e9d7a4');R(x+2,y+2,w-4,92,'#2b2140');if(w<50)return;
 R(x+5,y+14,w-10,44,'#4d4058');
 u.textAlign='center';u.textBaseline='top';u.font='bold 8px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.fillText(cd.title,x+w/2,y+4);
 u.font='7px Verdana,Tahoma,sans-serif';u.fillStyle='#b9aecb';u.fillText('foto do casal',x+w/2,y+34);u.fillStyle='#fff';u.fillText(cd.text||'(texto em breve)',x+w/2,y+64);u.textAlign='left';}
function drawFunkoBox(x,y,a){ // caixinha colecionável (arte PROVISÓRIA e original; troque por FUNKO_CFG.imgSrc)
 g.globalAlpha=a;
 if(FUNKO_IMG&&FUNKO_IMG.complete&&FUNKO_IMG.naturalWidth){g.drawImage(FUNKO_IMG,x-4,y,64,76);g.globalAlpha=1;return;}
 R(x,y,56,76,'#e9e6f2');R(x+2,y+2,52,72,'#4b3a7a');R(x+3,y+3,50,10,'#6a5aa8');heart(x+24,y+5,'#ffd54a');
 R(x+6,y+16,44,42,'#1d1830');R(x+18,y+18,4,6,'#8f7bb8');R(x+34,y+18,4,6,'#8f7bb8');R(x+17,y+22,22,16,'#b9a7d9');R(x+21,y+28,4,4,'#111');R(x+31,y+28,4,4,'#111');R(x+26,y+34,4,2,'#111');
 R(x+21,y+40,14,12,'#6d7a96');R(x+19,y+52,8,4,'#454f6b');R(x+29,y+52,8,4,'#454f6b');R(x+8,y+18,3,32,'#ffffff22');
 R(x+6,y+62,44,9,'#f6f2d8');R(x+9,y+64,16,2,'#4b3a7a');R(x+9,y+67,28,2,'#6a5aa8');g.globalAlpha=1;}
function drawPackUI(){
 if(packState==='none')return;
 const now=performance.now();R(0,0,W,H,'#000b');
 u.textAlign='center';u.textBaseline='top';u.fillStyle='#fff';
 if(packState==='funko'){
  const e=now-funkoT,bx=132,by0=30;let by=by0,sh=0,wrap=1,boxA=0,flash=0;
  if(e<800){const k=e/800;by=-90+(by0+90)*(1-Math.pow(1-k,3));}
  else if(e<2800){const k=(e-800)/2000;sh=Math.sin(now/28)*(1+k*3.5);}
  else if(e<3400){const k=(e-2800)/600;wrap=1-k;boxA=Math.min(1,k*1.5);flash=Math.max(0,1-k*2);}
  else{wrap=0;boxA=1;}
  if(boxA>0)drawFunkoBox(bx,by0,boxA);
  if(wrap>0){const x=bx+sh,y=by,sp=e>=2800?(1-wrap)*46:0;g.globalAlpha=wrap;
   R(x-sp,y,28,76,'#c93d5a');R(x+28+sp,y,28,76,'#c93d5a');R(x+25-sp,y,3,76,'#f3d36b');R(x+28+sp,y,3,76,'#f3d36b');R(x-sp,y+33,28,6,'#f3d36b');R(x+28+sp,y+33,28,6,'#f3d36b');
   R(x+14,y-8,12,9,'#f3d36b');R(x+30,y-8,12,9,'#f3d36b');R(x+24,y-3,8,6,'#e0a82e');g.globalAlpha=1;}
  if(flash>0){g.globalAlpha=flash*.8;R(0,0,W,H,'#fff');g.globalAlpha=1;}
  if(e>=3400){
   for(let i=0;i<10;i++){const a=now/500+i*.63,r=36+((now/40+i*9)%14);g.globalAlpha=.5+.5*Math.sin(now/120+i);R(160+Math.cos(a)*r-1,68+Math.sin(a)*r*.8-1,2,2,'#ffe27a');}g.globalAlpha=1;
   u.font='8px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.fillText(FUNKO_CFG.congrats,160,112);
   u.font='bold 9px Verdana,Tahoma,sans-serif';u.fillText(FUNKO_CFG.name,160,124);
   const ou=u.shadowColor,ob=u.shadowBlur,ox=u.shadowOffsetX,oy=u.shadowOffsetY;u.font='bold 12px Verdana,Tahoma,sans-serif';
   u.shadowColor='#ffcf3a';u.shadowBlur=10+6*Math.sin(now/180);u.shadowOffsetX=0;u.shadowOffsetY=0;u.fillStyle='#ffcf3a';u.fillText(FUNKO_CFG.rarity,160,137);
   u.shadowBlur=0;u.fillStyle='rgba(255,246,190,'+(.35+.35*Math.sin(now/150))+')';u.fillText(FUNKO_CFG.rarity,160,137);
   u.shadowColor=ou;u.shadowBlur=ob;u.shadowOffsetX=ox;u.shadowOffsetY=oy;
   u.font='7px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.fillText('Clique para continuar',160,158);}
 }else if(packState==='waiting'||packState==='shaking'){
  const sh=packState==='shaking'?Math.sin(now/22)*(1.5+(now-packT)/300):0,x=125+sh,y=40;
  R(x,y,70,96,'#d8a83f');R(x+3,y+3,64,90,'#a6539d');R(x+3,y+36,64,12,'#f1d37b');heart(x+31,y+14,'#e8404f');
  u.font='bold 11px Verdana,Tahoma,sans-serif';u.fillText('TCG',160+sh,y+36);
  u.font='7px Verdana,Tahoma,sans-serif';u.fillText('Runeterra do Amor',160+sh,y+62);
  if(packState==='waiting')u.fillText('Clique no pacote para abrir',160,144);
 }else{
  const n=curPack.cards.length;
  for(let i=n-1;i>=cardIndex;i--){const d=Math.min(i-cardIndex,4),top=i===cardIndex,y=40-d*2,x=125+d*4;let face=false,w=70;
   if(top&&cardUp){const k=Math.min(1,(now-flipT)/300);if(k<.5)w=70*(1-2*k);else{face=true;w=70*(2*k-1);}}
   w=Math.max(2,Math.round(w));const xx=x+(70-w)/2;if(face)cardFace(i,xx,y,w);else cardBack(xx,y,w);}
  u.font='7px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';u.textAlign='center';
  u.fillText(!cardUp?'Clique na carta para revelar':cardIndex<n-1?'Clique para a próxima carta':'Clique para continuar',160,144);
 }
 u.textAlign='left';
}
'''
s,k=re.subn(r"/\* ---- Pacote de cartas: clique do mouse abre.*?u\.textAlign='left';\n\}\n",lambda m:WOLVES+PACK,s,count=1,flags=re.S);assert k==1
open(p,'w',encoding='utf-8').write(s);print('ok',len(s))
