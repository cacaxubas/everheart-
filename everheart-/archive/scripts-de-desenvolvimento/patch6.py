import re
p='/mnt/user-data/outputs/runeterra_corrigido.html'
s=open(p,encoding='utf-8').read()
b64=open('/home/claude/cacau.b64').read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:90])
    s=s.replace(old,new)
def subline(pat,new):
    global s
    s,k=re.subn(pat+r".*$",lambda m:new,s,count=1,flags=re.M);assert k==1,pat

# 1) texto do tutorial
rep("símbolo (ilustração do símbolo !), você","símbolo !, você")

# 2) aliados: depois de derrotar o par, vão atrás do inimigo mais próximo (sem limite de alcance dentro da arena)
subline(r"^function allyTarget\(a\)","function allyTarget(a){const want=a.type==='warrior'?0:a.type==='mage'?1:2;const ok=e=>e.horde===currentHorde&&playerInCombat();return nearestEnemy(a.x+6,e=>ok(e)&&e.type===want)||nearestEnemy(a.x+6,ok);}")

# 3) Cacau: retrato nos avisos e diálogos
NPC="""/* ---- NPC Cacau: retrato ao lado de todas as mensagens ---- */
const NPC_NAME='Cacau';
const NPC_IMG=(typeof Image!=='undefined')?Object.assign(new Image(),{src:'data:image/png;base64,"""+b64+"""'}):null;
function npcFace(x,y,w,h){if(NPC_IMG&&NPC_IMG.complete&&NPC_IMG.naturalWidth){const sc=u.shadowColor;u.shadowColor='transparent';u.drawImage(NPC_IMG,x,y,w,h);u.shadowColor=sc;}}
function drawDialogue(){if(!dialogue)return;
 R(52,104,264,68,'#171222');R(54,106,260,64,'#59456d');R(56,108,256,60,'#211b2b');
 R(4,116,50,56,'#171222');R(5,117,48,54,'#59456d');R(7,119,44,50,'#2b2140');
 R(56,97,42,11,'#171222');R(57,98,40,10,'#59456d');R(58,99,38,8,'#211b2b');
 npcFace(7,119,44,50);
 u.textBaseline='top';u.textAlign='left';u.font='bold 8px Verdana,Tahoma,sans-serif';u.fillStyle='#e5c9ff';u.fillText(NPC_NAME,63,99);
 u.font='8px Verdana,Tahoma,sans-serif';u.fillStyle='#fff';wrapText(dialogue.lines[dialogue.index]||'',62,114,244,11);
 u.font='7px Verdana,Tahoma,sans-serif';u.fillStyle='#e5c9ff';u.textAlign='right';u.fillText('ESPAÇO continua · ESC pula',308,160);u.textAlign='left';}
function drawToast(){if(!toast||toastT<=0||shopOpen||dialogue||packState!=='none')return;
 u.font='8px Verdana,Tahoma,sans-serif';const tw=Math.min(262,Math.ceil(u.measureText(toast).width)+14),W2=tw+30,x0=Math.round(160-W2/2),y0=26,sc=u.shadowColor;
 u.shadowColor='transparent';u.fillStyle='#171222';u.fillRect(x0,y0,W2,30);u.fillStyle='#59456d';u.fillRect(x0+1,y0+1,W2-2,28);u.fillStyle='#211b2b';u.fillRect(x0+2,y0+2,W2-4,26);u.fillStyle='#2b2140';u.fillRect(x0+3,y0+3,24,24);u.shadowColor=sc;
 npcFace(x0+3,y0+3,24,24);u.fillStyle='#fff';u.textBaseline='middle';u.textAlign='left';u.fillText(toast,x0+32,y0+17);u.textBaseline='top';}
"""
subline(r"^function drawDialogue\(\)",NPC)
s,k=re.subn(r"if\(toastT>0&&!shopOpen\)\{[^}]*\}","",s,count=1);assert k==1
rep("drawShopUI();drawPackUI();}","drawShopUI();drawPackUI();drawToast();}")

# 4) minions originais: inimigos vermelhos / aliados azuis
SPR="""/* Sprites originais dos minions. type: 0 guerreiro (martelo), 1 mago (cajado), 2 canhão (carrinho). team: 'red' inimigo, 'blue' aliado */
function drawMinionSprite(type,x,y,f,team,flash,a){
 const red=team==='red',m=flash?'#fff':(red?'#c0392b':'#2f6fd6'),d=flash?'#fff':(red?'#7e231c':'#1d4590'),pl=flash?'#fff':'#9aa0ad',pd='#6c7280',W0=type===2?16:12;
 const X=(dx,w)=>f>0?x+dx:x+W0-dx-w,st=Math.floor(a*6)%2;
 if(type===0){
  R(X(2,3),y+9,3,3,d);R(X(7,3),y+9-st,3,3+st,d);R(X(1,10),y+4,10,6,m);R(X(1,10),y+9,10,1,d);
  R(X(0,4),y+3,4,4,pl);R(X(8,4),y+3,4,4,pl);R(X(0,4),y+6,4,1,pd);
  R(X(2,8),y-2,8,6,pl);R(X(3,6),y,6,2,'#1b1b24');R(X(5,2),y-4,2,2,m);R(X(2,8),y+3,8,1,pd);
  R(X(11,1),y-3,1,11,'#6b4a2f');R(X(9,5),y-6,5,4,pl);R(X(9,5),y-6,5,1,'#c5cad6');
 }else if(type===1){
  R(X(2,3),y+10,3,2,d);R(X(7,3),y+10,3,2,d);R(X(1,10),y+3,10,8,m);R(X(1,10),y+9,10,2,d);
  R(X(2,8),y-3,8,7,d);R(X(3,6),y-1,6,4,'#16121c');R(X(4,1),y+1,1,1,'#ffe27a');R(X(7,1),y+1,1,1,'#ffe27a');
  R(X(11,1),y-5,1,15,'#6b4a2f');R(X(10,3),y-9,3,4,flash?'#fff':(red?'#ff6a5c':'#6ad0ff'));R(X(11,1),y-8,1,1,'#fff');
 }else{
  R(X(1,6),y+8,6,6,'#2b313b');R(X(2,4),y+9,4,4,pd);R(X(9,6),y+8,6,6,'#2b313b');R(X(10,4),y+9,4,4,pd);
  R(X(2,12),y+4,12,6,m);R(X(2,12),y+9,12,1,d);R(X(4,8),y-1,8,6,pl);R(X(5,6),y+1,6,2,'#1b1b24');
  R(X(11,7),y+2,7,5,'#3a4350');R(X(16,2),y+2,2,5,'#14171d');R(X(11,7),y+2,7,1,'#556070');
 }
}
function drawEnemy(e){"""
s,k=re.subn(r"if\(e\.type===0\)\{R\(x\+2,y\+8,3,4,'#382b29'\).*?R\(x\+6,y\+1,2,2,'#ffd54a'\);\}",lambda m:"drawMinionSprite(e.type,x,y,e.dir>0?1:-1,'red',e.flash>0,t);",s,count=1,flags=re.S);assert k==1
rep("function drawEnemy(e){",SPR)
subline(r"^function drawAllies\(\)","function drawAllies(){for(const a of allies){if(a.dead)continue;const ty=a.type==='warrior'?0:a.type==='mage'?1:2,f=a.target?(Math.sign(a.target.x-a.x)||1):(P.x>a.x?1:-1),x=Math.round(a.x-cam)-(ty===2?2:0),y=Math.round(a.y)+(ty===2?0:2);drawMinionSprite(ty,x,y,f,'blue',false,t);R(a.x-cam,a.y-10,14,2,'#321d34');R(a.x-cam,a.y-10,14*a.hp/a.max,2,'#72d68b');}}")
rep("R(x,y-6,e.w,3,'#351c2b');R(x,y-6,e.w*e.hp/e.max,3,'#e34b58');","R(x,y-9,e.w,3,'#351c2b');R(x,y-9,e.w*e.hp/e.max,3,'#e34b58');")
rep(",y-12,4,4,",",y-16,4,4,",2)

# 5) Gromp: sapo marrom com cogumelos (original)
rep("c=fl?'#fff':'#4f8f45',c2=fl?'#fff':'#437a3c'","c=fl?'#fff':'#8a5a35',c2=fl?'#fff':'#74482b'")
rep("fl?'#fff':'#b7cf78'","fl?'#fff':'#d2a977'")
s=s.replace("'#386b32'","'#5a371f'")
rep("R(x+8,y+sq,6,4,'#79b85a');R(x+22,y+1+sq,5,3,'#79b85a');R(x+15,y-1+sq,4,3,'#6aa84c');",
    "R(x+7,y-3+sq,8,4,'#8a5bd6');R(x+9,y+1+sq,3,2,'#d9c9f2');R(x+21,y-1+sq,6,3,'#5f7fd6');R(x+14,y-6+sq,6,4,'#b58cff');R(x+16,y-2+sq,2,2,'#d9c9f2');")

# 6) loja: praça de pedra, criatura dorminhoca, barris e cristal
rep("if(sx<-60||sx>W+60)continue;g.save();g.translate(0,16);","""if(sx<-110||sx>W+110)continue;const cx=sx+19;
  R(cx-70,160,140,5,'#9aa59a');for(let k=-70;k<70;k+=12)R(cx+k,160,1,5,'#6f7b70');R(cx-16,160,32,5,'#b3bdb2');R(cx-8,161,16,3,'#7fb5a0');R(cx-2,160,4,5,'#e8f0d8');
  R(cx-68,126,50,34,'#7a5636');R(cx-72,138,10,22,'#6a4a2e');R(cx-66,120,12,8,'#7a5636');R(cx-64,116,5,6,'#6a4a2e');
  R(cx-48,132,26,20,'#8c6642');R(cx-44,140,10,1,'#2a1a14');R(cx-30,140,6,1,'#2a1a14');R(cx-26,148,8,3,'#c99a7a');
  R(cx-60,112,30,12,'#5a4a7a');R(cx-58,108,10,6,'#c9a227');R(cx-44,110,12,5,'#8b5d38');
  R(cx+36,148,10,12,'#7a4f2d');R(cx+36,151,10,1,'#c9a227');R(cx+36,156,10,1,'#c9a227');R(cx+48,152,8,8,'#6a4326');R(cx+48,155,8,1,'#c9a227');
  R(cx+62,140,3,20,'#4a4458');R(cx+59,126,9,14,'#4fc3e8');R(cx+61,128,3,6,'#b8f0ff');
  g.save();g.translate(0,16);""")
open(p,'w',encoding='utf-8').write(s);print('ok',len(s))
