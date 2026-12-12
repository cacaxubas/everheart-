import re
s=open('orig.html',encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:60])
    s=s.replace(old,new)
def rx(pat,new):
    global s
    s2,k=re.subn(pat,lambda m:new,s,count=1,flags=re.S)
    assert k==1,pat
    s=s2
rep("COLS=220,ROWS=12","COLS=320,ROWS=12")
rep("let cursor=20*T;","let cursor=0;")
rx(r"function canStand\(\)\{.*?\n(?=function moveX)","function canStand(){const y=P.y-6,l=Math.floor(P.x/T),r=Math.floor((P.x+P.w-.01)/T),top=Math.floor(y/T),bot=Math.floor((P.y+P.h-.01)/T);for(let c=l;c<=r;c++)for(let q=top;q<=bot;q++)if(solid(c,q))return false;return !BEAMS.some(([x,yy,w,h])=>hitRect({x:P.x,y:y,w:P.w,h:14},{x,y:yy,w,h}));}\n")
rep("if(dy>0){P.y=y-P.h;P.ground=true}else{P.y=y+h;P.vy=0}","if(dy>0){P.y=y-P.h;P.ground=true}else if(dy<0){P.y=y+h;P.vy=0}")
rep("damage:1,color:'#c0392b'","damage:.5,color:'#c0392b'")
rep("damage:1.5,color:'#7d4bd1'","damage:1,color:'#7d4bd1'")
rep("damage:2,color:'#8a8f9a'","damage:1.5,color:'#8a8f9a'")
rep("dmg:1.5,type:'mage'","dmg:1,type:'mage'")
rep("dmg:2,type:'cannon'","dmg:1.5,type:'cannon'")
rep("hurt(s.dmg,s.vx>0?1:-1)","hurt(s.dmg,s.vx>0?1:-1,s.type==='cannon'?'cannon':'normal')")
rep("if(P.hp<=0){P.hp=0;P.dead=true;paused=true;}","if(P.hp<=0){P.hp=0;P.dead=true;}")
rx(r"function revive\(\)\{[^\n]*\n","function revive(){P.hp=P.maxHp;P.dead=false;P.x=cp.x;P.y=cp.y;P.vx=P.vy=0;P.inv=1.5;P.crouch=false;P.h=14;P.sl=0;paused=!!(dialogue||shopOpen);shots.length=0;for(const e of enemiesList)if(!e.dead&&e.active){e.hp=e.max;e.x=e.home;e.stun=0;e.kb=0;}}\n")
rep("if(a.type!=='shop'||shopPermanentlyClosed||!shopAreaActive){","if(a.type!=='shop'||!allHordeDead(a.horde)){")
rep("if(a.type==='shop'&&shopAreaActive&&P.x>a.x2-20){if(shopHorde===0||shopHorde===1||shopHorde===2||shopHorde===3||shopHorde===4){if(items[SHOP_ITEMS[shopHorde].id]){shopPermanentlyClosed=true;shopAreaActive=false;}}}","")
rep("updateGromp(dt);updateShopProgress();","updateGromp(dt);updateShopProgress();updateAreas();")
rep("/* ---------------- INPUT / INTERAÇÃO ---------------- */","const cp={x:40,y:146};\nfunction updateAreas(){const ca=currentArea();if(['combat','shop','gromp'].includes(ca.type))cp.x=ca.x1+24;if(ca.type==='combat'&&ca.horde>=0&&!completedHordes.has(ca.horde)){const es=hordeEnemies(ca.horde);if(es.length&&es.every(e=>!e.active))spawnHorde(ca.horde);}}\n/* ---------------- INPUT / INTERAÇÃO ---------------- */")
rep("if(packState==='waiting'){packState='open';return;}if(a.type==='door'","if(packState==='waiting'||packState==='open'){packNext();return;}if(a.type==='door'")
rx(r"addEventListener\('keydown',e=>\{if\(shopOpen&&e\.code\.startsWith.*?\n","addEventListener('keydown',e=>{if(shopOpen&&!e.repeat&&(e.code==='KeyP'||e.code==='Escape')){closeShop();pPrev=true;return;}if(shopOpen&&e.code.startsWith('Digit')){const n=Number(e.code.slice(5));if(n>=1&&n<=6)buyItem(SHOP_ITEMS[n-1].id);}if(dialogue&&!e.repeat&&e.code==='Space'){e.preventDefault();advanceDialogue();spacePrev=true;}if(dialogue&&!e.repeat&&e.code==='Escape'){skipDialogue();spacePrev=true;}});\n")
rx(r"cv\.addEventListener\('click'.*?\n","function packNext(){if(packState==='waiting'){packState='open';return;}if(packState==='open'){cardIndex++;if(cardIndex>=3){packState='none';allyCanSummon=true;startDialogue(['Prontinho! Sua habilidade de convocar tropas foi desbloqueada. Pressione V quando quiser chamá-las.']);}}}\ncv.addEventListener('click',packNext);\n")
rep("/* ---------------- PROGRESSION / AREAS ---------------- */","function skipDialogue(){if(!dialogue)return;const cb=dialogue.onDone;dialogue=null;paused=!!shopOpen;if(cb)cb();}\n/* ---------------- PROGRESSION / AREAS ---------------- */")
rep("fillText('ESPAÇO para continuar',194,164)","fillText('ESPAÇO continua · ESC pula',165,164)")
rep("de 3 — clique","de 3 — C ou clique")
rep("if(P.crouch){R(x+1,y+4,8,4,'#2e6fd6');R(x+1,y+1,8,4,'#f2c9a0');R(x,y,10,3,'#30232a');return;}",
"if(P.crouch&&P.sl>0){R(X(5,6),y+5,6,3,'#343044');R(X(10,2),y+5,2,3,'#222');R(X(0,6),y+2,6,5,'#2e6fd6');R(X(0,6),y+6,6,1,'#c9a227');R(X(0,4),y-1,4,4,'#f2c9a0');R(X(0,5),y-2,5,2,'#30232a');if(P.atk>0)R(f>0?x+10:x-10,y+3,10,2,'#e3e9f1');return;}\n if(P.crouch){R(X(2,6),y+7,6,1,'#343044');R(x+1,y+4,8,3,'#2e6fd6');R(x+1,y+6,8,1,'#c9a227');R(x+1,y,8,4,'#f2c9a0');R(x,y-1,10,2,'#30232a');if(P.atk>0)R(f>0?x+9:x-9,y+3,10,2,'#e3e9f1');else R(X(8,2),y+1,2,6,'#dfe8f0');return;}")
rep("if(P.dead){R(0,0,W,H,'#000c');","for(let i=0;i<3;i++){const sx=W-14-i*13;R(sx+3,152,2,9,'#4a4458');R(sx,159,8,2,'#4a4458');R(sx+3,161,2,4,'#4a4458');}\nif(P.dead){R(0,0,W,H,'#000c');")
rep("--mut:#b6adc5}","--mut:#b6adc5;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}")
rep("<title>Runeterra do Amor – Etapa 1</title>","<title>Runeterra do Amor – Etapa 1</title>\n<meta name=\"claude:search\" content=\"Jogo de plataforma 2D em pixel art jogado com o teclado no navegador. O jogador luta contra hordas de minions, compra itens na loja, enfrenta um monstro da selva e abre um pacote de cartas. Lembra os clássicos de plataforma estilo Super Mario com tema de MOBA.\">")
open('/mnt/user-data/outputs/runeterra_corrigido.html','w',encoding='utf-8').write(s)
print('ok',len(s))
