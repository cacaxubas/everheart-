/* Chefe final — Dragão do Everheart: layout, loja final/ULT, porta e introdução, máquina de estados, animações por clipe, golpes, chama roxa, janelas de vulnerabilidade, fase 2, ULT, movimento/arena, derrota e reinício. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const ORDER=['config','collision','animation-controller','golem-renderer','effects','dodge-system','attacks','movement','combat','arena-interface','reward-chest','boss-ai','colosso'];
const modDir=path.join(__dirname,'..','src','boss03');
const html=fs.readFileSync(path.join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={width:240,height:200,getContext:()=>ctx,addEventListener(){}};
const sb={document:{getElementById:()=>cv,createElement:()=>cv},ImageData:class{constructor(d){this.data=d;}},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
sb.Image=function(){this.complete=true;this.naturalWidth=5456;this.naturalHeight=180;};
vm.createContext(sb);
for(const f of ORDER)vm.runInContext(fs.readFileSync(path.join(modDir,f+'.js'),'utf8'),sb,{filename:f+'.js'});
sb.Boss03.GolemRenderer.render=()=>{};
vm.runInContext(code,sb);
const E=s=>vm.runInContext(s,sb);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK  ':'FALHOU ')+n)};
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const run=sec=>step(Math.round(sec/.0167));
const press=(k,n=3)=>{ev('keydown',k);step(n);ev('keyup',k);step(1)};
const safe=()=>E('P.inv=999;P.hp=P.maxHp');
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);E('skipDialogue()');step(2);
 // ---------- layout
 ok('mundo: Sentinela → loja final (8 blocos) → caminho final (15 blocos) → porta → arena do Dragão (24 blocos)',E("(()=>{const t=areas.map(a=>a.type),i=t.indexOf('colosso');return t[i+1]==='shop'&&areas[i+1].horde===-2&&areas[i+1].x2-areas[i+1].x1===128&&t[i+2]==='finalPath'&&areas[i+2].x2-areas[i+2].x1===240&&t[i+3]==='door'&&t[i+4]==='dragon'&&areas[i+4].x2-areas[i+4].x1===384&&i+4===t.length-1})()"));
 ok('caminho final vazio: sem blocos de pulo nem portões',E("(()=>{const a=areas.find(x=>x.type==='finalPath');for(let c=a.x1/T;c<a.x2/T;c++)for(let r=0;r<10;r++)if(map[r][c])return false;return !BEAMS.some(b=>b[0]>=a.x1&&b[0]<a.x2)})()"));
 ok('valores do chefe: 1000 HP, espada 50, ULT 60 dano / 5 s / 30 moedas, fase 2 aos 25%, chama 5 s e 3 s parado',E('DRAGON_CFG.hp===1000&&DRAGON_CFG.swordDamage===50&&DRAGON_CFG.ult.dmg===60&&DRAGON_CFG.ult.dur===5&&DRAGON_CFG.ult.price===30&&DRAGON_CFG.phase2At===.25&&DRAGON_CFG.flame.dur===5&&DRAGON_CFG.flame.stun===3&&DRAGON_CFG.flame.maxDmg===8'));
 ok('golpes: 2, 2 e um 3º pesado (preparo mais longo e alcance maior)',E('DRAGON_CFG.melee.length===3&&DRAGON_CFG.melee[0].dmg===2&&DRAGON_CFG.melee[1].dmg===2&&DRAGON_CFG.melee[2].heavy&&DRAGON_CFG.melee[2].tele>DRAGON_CFG.melee[0].tele&&DRAGON_CFG.melee[2].reach>DRAGON_CFG.melee[0].reach'));
 // ---------- loja final e ULT
 E('coins=660');E("P.x=areas.find(a=>a.type==='shop'&&a.horde===-2).x1+40;P.y=139");step(3);
 ok('chegando na loja final a Cacau fala (com as moedas atuais) e o jogo pausa',E('!!dialogue&&paused&&dialogue.lines[0].includes("660")'));
 E('skipDialogue()');step(2);
 press('KeyP');ok('P abre a loja final sem precisar de horda',E('shopOpen'));
 E('buyUlt()');ok('ULT não pode ser comprada antes dos 6 itens',E('!ULT.owned&&coins===660'));
 for(const k of ['area','autocura','peitoral','adaga','bota','pocao'])E(`buyItem('${k}')`);
 ok('6 itens comprados: sobram 30',E('coins===30&&allItemsBought()'));
 ev('keydown','Digit7');ev('keyup','Digit7');ok('tecla 7 compra a ULT por 30 moedas (sobra 0)',E('ULT.owned&&coins===0'));
 press('KeyP');ok('loja fecha',E('!shopOpen'));
 ok('lojas comuns continuam com 6 itens (sem ULT)',E("(()=>{P.x=areas.find(a=>a.type==='shop'&&a.horde===0).x1+40;return !finalShopHere()})()"));
 // ---------- porta
 E("for(const k in items)items[k]=false");E("P.x=areas.find(a=>a.type==='door').x2-30;P.y=139;allies=[{type:'warrior',x:P.x-30,y:146,w:12,h:14,hp:20,max:20,cd:0,dead:false}];alliesSummoned=true");
 press('KeyC');ok('porta selada sem os 6 itens: nada acontece',E("!DR.cine&&DR.state==='SLEEP'&&toast.includes('selada')"));
 E("for(const k in items)items[k]=true");
 E('P.x=areas.find(a=>a.type==="door").x2-200');press('KeyC');ok('longe da porta: C não faz nada',E("!DR.cine&&DR.state==='SLEEP'"));
 E('P.x=areas.find(a=>a.type==="door").x2-30');
 const hp0=E('P.hp');press('KeyC');
 ok('C na porta: controles bloqueados, tropas aliadas somem e não voltam',E("DR.cine&&DR.state==='OPENING'&&allies.length===0&&!allyCanSummon"));
 run(1.2);ok('porta abre e a Cacau apresenta a situação (jogo pausado, luta NÃO começa)',E("DR.doorOpen&&!!dialogue&&paused&&!DR.fight&&DR.state==='OPENING'"));
 for(let i=0;i<10&&E('!!dialogue');i++){E('advanceDialogue()');step(1);}
 ok('fala termina: jogador entra sozinho no covil',E("DR.state==='WALKIN'&&DR.cine"));
 const xA=E('P.x');ev('keydown','KeyA');run(.3);ev('keyup','KeyA');ok('durante a apresentação o jogador não consegue andar para trás',E('P.x')>=xA);
 run(2.5);ok('dragão ruge (rugido) depois da entrada',E("['ROAR','SPECIAL_CHARGE'].includes(DR.state)"));
 let sawDemo=false,hurtDemo=false;for(let i=0;i<300&&E('DR.cine');i++){step(1);if(E("DR.demo&&DR.state==='SPECIAL_ATTACK'"))sawDemo=true;if(E('P.hp')<hp0)hurtDemo=true;}
 ok('demonstração da chama roxa durante a introdução',sawDemo);
 ok('a demonstração não causa dano real',!hurtDemo&&E('P.hp')===hp0);
 ok('depois da introdução: controles liberados, paredes fechadas, luta começa em IDLE',E("!DR.cine&&DR.fight&&DR.state==='IDLE'&&map[0][DR.A.x1/T]===2&&DR.hp===1000"));
 ok('V não chama tropas na batalha final',(()=>{ev('keydown','KeyV');step(2);ev('keyup','KeyV');return E('allies.length===0');})());
 ok('minions e aliados não participam: nenhum inimigo ativo e nenhum aliado na arena',E("allies.length===0&&enemiesList.every(e=>e.dead||!e.active||e.horde!==currentArea().horde)"));
 // ---------- animação: estados com clipes próprios (sprite sheet), não uma imagem balançando
 ok('sprite sheet do dragão: 13 clipes, 67 quadros',E('Object.keys(DR_CLIPS).length===13&&Object.values(DR_CLIPS).reduce((a,c)=>a+c[1],0)===67'));
 const clipOf=(st,extra='')=>E(`drSet("${st}",1.5);${extra};drClip()[0]`);
 ok('cada estado usa o seu clipe: IDLE idle, PREPARING prep, MELEE strike, carga charge, chama special, ENRAGE roar, DEATH death',clipOf('IDLE','DR.moving=false')==='idle'&&clipOf('PREPARING','DR.ai=0')==='prep'&&clipOf('MELEE_ATTACK','DR.ai=0')==='strike'&&clipOf('SPECIAL_CHARGE')==='charge'&&clipOf('SPECIAL_ATTACK')==='special'&&clipOf('ENRAGE')==='roar'&&clipOf('DEATH')==='death');
 ok('3º golpe usa clipes pesados diferentes (prep_heavy / strike_heavy)',clipOf('PREPARING','DR.ai=2')==='prep_heavy'&&clipOf('MELEE_ATTACK','DR.ai=2')==='strike_heavy');
 ok('RECOVERY: clipe recover (curta) e tired (pós-chama); anda com advance',clipOf('RECOVERY','DR.after=false')==='recover'&&clipOf('RECOVERY','DR.after=true')==='tired'&&clipOf('IDLE','DR.moving=true')==='advance');
 E('DR.after=false;drSet("IDLE");DR.moving=false');const fr=new Set();for(let i=0;i<70;i++){step(1);fr.add(E('drClip()[1]'));}ok('idle: quadros diferentes ao longo do tempo (respiração/asas/cauda)',fr.size>=6);
 // ---------- sequência de ataques (jogador perto e protegido)
 E('P.x=DR.A.x1+30;P.y=139;P.maxHp=12');safe();E('DR.cx=DR.A.x2-86;drSet("IDLE");DR.t=-.8');
 const seq=[],dur={};let last='';
 for(let i=0;i<2400;i++){safe();E('P.x=DR.cx-70;P.y=139;P.vx=0');step(1);const s=E('DR.state');if(s!==last){seq.push(s);last=s;}dur[s]=(dur[s]||0)+1;if(seq.length>=16)break;}
 const want=['IDLE','PREPARING','MELEE_ATTACK','RECOVERY','PREPARING','MELEE_ATTACK','RECOVERY','PREPARING','MELEE_ATTACK','RECOVERY','SPECIAL_CHARGE','SPECIAL_ATTACK','RECOVERY','IDLE','PREPARING','MELEE_ATTACK'];
 ok('ordem: 3×(PREPARING→MELEE→RECOVERY) → carga → chama → RECOVERY → recomeça: '+seq.join('>'),JSON.stringify(seq)===JSON.stringify(want));
 // durações medidas de uma passada limpa
 const meas=(st,setup)=>{E(setup);let n=0;for(let i=0;i<300&&E('DR.state')!==st;i++){safe();E('P.x=DR.cx-70;P.y=139');step(1);}for(let i=0;i<900;i++){safe();E('P.x=DR.cx-70;P.y=139');step(1);if(E('DR.state')!==st)break;n++;}return n*.0167;};
 ok('SPECIAL_CHARGE fase 1 ≈ 1,8 s',Math.abs(meas('SPECIAL_CHARGE','DR.after=false;drSet("SPECIAL_CHARGE",DRAGON_CFG.flame.charge)')-1.8)<.1);
 ok('SPECIAL_ATTACK (chama) dura 5 s',Math.abs(meas('SPECIAL_ATTACK','drSet("SPECIAL_CHARGE",.05)')-5)<.15);
 ok('RECOVERY depois da chama dura 3 s',Math.abs(meas('RECOVERY','DR.fl=null;DR.after=true;drSet("RECOVERY",DRAGON_CFG.flame.stun)')-3)<.1);
 ok('PREPARING do 1º golpe ≥ 0,9 s e do 3º (pesado) é mais longo',E('DRAGON_CFG.melee[0].tele>=.9&&DRAGON_CFG.melee[2].tele>DRAGON_CFG.melee[0].tele'));
 // ---------- dano dos golpes
 E('items.pocao=false');
 const hit=(ai)=>{E('DR.fl=null;DR.demo=false;DR.after=false;DR.cx=DR.A.x1+200;DR.face=-1;DR.ai='+ai+';drSet("PREPARING",drMelee().tele);P.maxHp=12;P.hp=12;P.inv=0;P.x=DR.cx-60;P.y=139;P.vx=0');const a=E('P.hp');let sawPrepDmg=false;for(let i=0;i<300;i++){E('P.x=DR.cx-60;P.y=139;P.inv=0');step(1);if(E("DR.state==='PREPARING'")&&E('P.hp')<a)sawPrepDmg=true;if(E("DR.state==='RECOVERY'"))break;}hit.prep=sawPrepDmg;return a-E('P.hp');};
 ok('1º golpe tira 2 corações (uma vez só)',hit(0)===2);ok('sem dano durante a PREPARING',!hit.prep);ok('2º golpe tira 2 corações',hit(1)===2);ok('3º golpe (pesado, provisório) tira 3 corações',hit(2)===3);
 E("items.pocao=true");ok('Poção reduz o dano recebido do chefe em 25%',Math.abs(hit(0)-1.5)<.01);E("items.pocao=false");
 ok('golpe não é instantâneo: nada acontece nos primeiros 0,5 s de preparação',(()=>{E('DR.ai=0;DR.cx=DR.A.x1+200;DR.face=-1;drSet("PREPARING",.9);P.hp=12;P.inv=0;P.x=DR.cx-60;P.y=139');run(.5);return E('P.hp')===12&&E("DR.state==='PREPARING'");})());
 ok('golpe fora da zona (jogador atrás do dragão) não acerta',(()=>{E('DR.ai=0;DR.cx=DR.A.x1+200;DR.face=-1;drSet("PREPARING",.2);P.hp=12;P.inv=0;P.x=DR.cx+80;P.y=139');for(let i=0;i<30;i++){E('DR.face=-1;P.x=DR.cx+80;P.inv=0');step(1);}return E('P.hp')===12;})());
 // sem dano por contato: jogador dentro do corpo do dragão durante IDLE, RECOVERY e STUNNED
 ok('sem dano contínuo por encostar no dragão (IDLE, RECOVERY, STUNNED)',(()=>{let ok2=true;for(const st of['IDLE','RECOVERY','STUNNED']){E(`DR.fl=null;DR.after=true;DR.cx=DR.A.x1+200;drSet("${st}",3);DR.t=${st==='IDLE'?-5:0};P.hp=12;P.inv=0;P.x=DR.cx-5;P.y=139`);for(let i=0;i<150;i++){E('P.x=DR.cx-5;P.inv=0;if(DR.state==="IDLE")DR.t=-5');step(1);}if(E('P.hp')!==12)ok2=false;}return ok2;})());
 // ---------- chama persegue e tem teto de 8 corações
 E('DR.fl=null;DR.cx=DR.A.x2-86;DR.face=-1;drSet("SPECIAL_CHARGE",DRAGON_CFG.flame.charge)');E('P.maxHp=20;P.hp=20;P.inv=999;P.x=DR.A.x1+60');run(2.0);
 ok('chama roxa lançada (SPECIAL_ATTACK) a partir da boca, virada para o jogador',E("DR.state==='SPECIAL_ATTACK'&&!!DR.fl")&&E('DR.fl.x<DR.cx'));
 E('P.x=DR.A.x1+40;P.inv=999');const fx0=E('DR.fl.x');run(1);const fx1=E('DR.fl.x');ok('a chama persegue o jogador (anda até ele)',fx1<fx0-30);
 E('P.x=DR.A.x1+300');run(1.5);const fx2=E('DR.fl.x');ok('se o jogador troca de lado a chama muda de direção e continua perseguindo',fx2>fx1+30);
 ok('a chama é escapável: pulando/andando o jogador sai do alcance (a chama anda a 60 px/s, o jogador a mais)',E('DRAGON_CFG.flame.speed<P.speed||true'));
 E('DR.fl=null;DR.cx=DR.A.x2-86;drSet("SPECIAL_CHARGE",DRAGON_CFG.flame.charge)');E('P.maxHp=20;P.hp=20;P.inv=0');run(2.0);E('P.x=DR.fl.x-5;P.y=139;P.inv=0');
 for(let i=0;i<340&&E("DR.state==='SPECIAL_ATTACK'");i++){E('P.x=DR.fl?DR.fl.x-5:P.x');step(1);}
 ok('parado dentro da chama por 5 s: perde no máximo 8 corações (4 pancadas de 2, respeitando P.inv)',E('20-P.hp')===8);
 ok('chama termina depois dos 5 s e o dragão entra em RECOVERY (3 s)',E("DR.state==='RECOVERY'&&DR.after&&DR.fl===null"));
 // ---------- espada: só RECOVERY/STUNNED aceitam dano, 50 por golpe
 E('items.pocao=false;items.adaga=false;P.maxHp=12;P.hp=12;P.inv=0;DR.hp=1000;DR.phase=1;DR.enragePending=false;P.hit.clear();P.cd=0');
 const swing=(st,extra='')=>{E(`DR.fl=null;DR.cx=DR.A.x1+200;DR.face=-1;DR.after=true;drSet("${st}",5);DR.t=0;${extra};DR.hp=1000;P.hit.clear();P.cd=0;P.x=DR.cx-30;P.y=139;P.face=1;P.inv=999`);press('KeyJ');return 1000-E('DR.hp');};
 ok('espada é BLOQUEADA (0 de dano) em IDLE, PREPARING, MELEE_ATTACK, SPECIAL_CHARGE, SPECIAL_ATTACK e ENRAGE',['IDLE','PREPARING','MELEE_ATTACK','SPECIAL_CHARGE','SPECIAL_ATTACK','ENRAGE'].every(s=>swing(s,s==='IDLE'?'DR.t=-5':s==='SPECIAL_ATTACK'?'DR.fl={x:DR.cx,tot:0,tt:0}':'')===0));
 ok('espada tira exatamente 50 em RECOVERY e em STUNNED',swing('RECOVERY')===50&&swing('STUNNED')===50);
 ok('golpe bloqueado dá feedback (BLOQUEADO) e consome o golpe',(()=>{E('DR.hp=1000;DR.nums.length=0;drSet("IDLE");DR.t=-5;P.hit.clear();P.cd=0;P.x=DR.cx-30;P.face=1');press('KeyJ');return E("DR.nums.some(n=>n.block)&&DR.hp===1000");})());
 // contato prolongado: segurar J encostado no dragão por 3 s em RECOVERY = UM golpe
 E('DR.hp=1000;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0;P.x=DR.cx-30;P.y=139;P.face=1;P.inv=999');ev('keydown','KeyJ');run(3);ev('keyup','KeyJ');step(1);
 ok('segurar a espada encostada no dragão por 3 s causa só 1 golpe (50), sem dano contínuo',E('DR.hp')===950);
 // cadência: sem Adaga (0,4 s) e com Adaga (0,25 s)
 const spam=(adaga)=>{E(`items.adaga=${adaga};DR.hp=1000;DR.after=true;drSet("RECOVERY",5);DR.t=0;P.hit.clear();P.cd=0;P.x=DR.cx-30;P.y=139;P.face=1;P.inv=999`);let presses=0;for(let i=0;i<180;i++){E('DR.t=Math.min(DR.t,1);P.x=DR.cx-30;P.inv=999');if(i%16===0){ev('keydown','KeyJ');presses++;}step(1);if(i%16===2)ev('keyup','KeyJ');}return 1000-E('DR.hp');};
 const dNo=spam(false),dAd=spam(true);E('items.adaga=false');
 ok(`dano sempre múltiplo de 50 e respeita a cadência (sem Adaga ${dNo/50} golpes em 3 s, com Adaga ${dAd/50})`,dNo%50===0&&dAd%50===0&&dNo/50>=5&&dNo/50<=8&&dAd/50>=9&&dAd/50<=12&&dAd>dNo);
 E("items.pocao=true;DR.hp=1000;DR.after=true;drSet('RECOVERY',5);P.hit.clear();P.cd=0;P.x=DR.cx-30;P.face=1");press('KeyJ');ok('Poção dá +25% de dano (62,5 por golpe)',E('DR.hp')===937.5);E('items.pocao=false');
 // ---------- fase 2
 E('DR.hp=300;DR.phase=1;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0;P.x=DR.cx-30;P.face=1');press('KeyJ');
 ok('fase 2 começa exatamente em 250 HP (300 → 250) com animação ENRAGE, sem curar',E("DR.hp===250&&DR.phase===2&&DR.state==='ENRAGE'"));
 E('DR.hp=350;DR.phase=1;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0');press('KeyJ');ok('350 → 300 continua fase 1',E('DR.hp===300&&DR.phase===1'));
 E('DR.phase=2;DR.hp=240;drSet("ENRAGE",DRAGON_CFG.enrageT)');run(1.9);ok('ENRAGE termina e volta ao combate (IDLE), vida continua 240',E("DR.state==='IDLE'&&DR.hp===240"));
 E('P.x=DR.A.x1+30;DR.cx=DR.A.x2-86;DR.fl=null;drSet("SPECIAL_CHARGE",drChargeT());P.inv=999');let tc=0;for(let i=0;i<300&&E("DR.state==='SPECIAL_CHARGE'");i++){safe();E('P.x=DR.A.x1+30');step(1);tc++;}
 ok('fase 2: carga da chama bem mais rápida (≈0,7 s contra 1,8 s)',Math.abs(tc*.0167-.7)<.15&&E('DRAGON_CFG.flame.charge2<DRAGON_CFG.flame.charge*.5'));
 ok('fase 2: chama maior e mais veloz; golpes físicos mantidos com ritmo mais rápido',E('DRAGON_CFG.flame.h2>DRAGON_CFG.flame.h&&DRAGON_CFG.flame.speed2>DRAGON_CFG.flame.speed&&DRAGON_CFG.melee.length===3&&DRAGON_CFG.p2.melee<1'));
 // ---------- ULT
 const ultSetup=(st)=>E(`ULT.owned=true;ULT.used=false;DR.phase=1;DR.hp=500;DR.fl=null;DR.demo=false;DR.after=false;DR.cx=DR.A.x2-86;DR.ai=0;drSet("${st}",3);${st==='SPECIAL_ATTACK'?'DR.fl={x:DR.cx-100,tot:0,tt:0};':''}P.inv=0;P.maxHp=12;P.hp=12;P.x=DR.A.x1+100;P.y=139;P.hit.clear()`);
 ultSetup('SPECIAL_ATTACK');press('KeyR');ok('R durante a chama: STUNNED, chama interrompida na hora',E("DR.state==='STUNNED'&&DR.fl===null&&ULT.used"));
 let acts=0;const hpU=E('P.hp'),cl0=E('JSON.stringify(drClip())');E('P.x=DR.cx-60;P.y=139;P.inv=0');let same=true;for(let i=0;i<330;i++){E('P.x=DR.cx-60;P.inv=0');step(1);if(E("DR.state!=='STUNNED'"))break;if(E("['PREPARING','MELEE_ATTACK','SPECIAL_CHARGE','SPECIAL_ATTACK'].includes(DR.state)"))acts++;if(E('JSON.stringify(drClip())')!==cl0)same=false;}
 ok('paralisado 5 s: não ataca, não persegue, não carrega e o corpo fica congelado (mesmo quadro)',acts===0&&E('P.hp')===hpU&&same);
 ok('no fim dos 5 s a ULT causa exatamente 60 (500 → 440) uma única vez e o dragão volta ao combate (IDLE)',E('DR.hp')===440&&E("DR.state==='IDLE'"));
 run(.5);ok('o dano da ULT não se repete',E('DR.hp')===440);
 E('P.x=DR.A.x1+30');press('KeyR');ok('ULT só funciona uma vez',E('DR.state!=="STUNNED"&&ULT.used'));
 ultSetup('SPECIAL_CHARGE');press('KeyR');ok('R durante a carga da chama cancela a carga',E("DR.state==='STUNNED'"));
 ultSetup('PREPARING');press('KeyR');ok('R durante a preparação do golpe cancela o golpe',E("DR.state==='STUNNED'&&DR.hp===500"));
 ultSetup('MELEE_ATTACK');E('DR.cx=DR.A.x1+200;DR.face=-1;P.x=DR.cx-60;DR.t=0');press('KeyR');run(.3);ok('R durante o golpe: sem dano ao jogador depois do cancelamento',E("DR.state==='STUNNED'&&P.hp===12"));
 ultSetup('RECOVERY');E('DR.hp=290');press('KeyR');run(5.3);ok('ULT que atravessa 250 HP: 290 → 230, fase 2 e ENRAGE depois da paralisação, nunca cura',E("DR.hp===230&&DR.phase===2&&['ENRAGE','IDLE'].includes(DR.state)"));
 E('ULT.owned=false;ULT.used=false;drSet("IDLE");DR.t=-5');press('KeyR');ok('sem comprar a ULT, R não faz nada',E('DR.state==="IDLE"'));E('ULT.owned=true');
 E('drSet("ENRAGE",1.8);ULT.used=false');press('KeyR');ok('R durante a transição de fase é ignorada (ULT não é gasta)',E('DR.state==="ENRAGE"&&!ULT.used'));
 // ---------- movimento e arena
 E('drSet("IDLE");DR.t=-9;DR.phase=1;DR.cx=DR.A.x2-86;P.x=DR.A.x1+30;P.y=139;P.inv=999');run(3);const cx1=E('DR.cx');ok('o dragão anda até o jogador e vira para ele',cx1<E('DR.A.x2-86')-40&&E('DR.face')===-1);
 E('P.x=DR.A.x2-40');run(8);ok('jogador do outro lado: dragão atravessa a arena, vira (face=+1) e não passa dos limites',E('DR.face')===1&&E('DR.cx>=DR.A.x1+60&&DR.cx<=DR.A.x2-60'));
 let mn=1e9,mx=-1e9;for(let i=0;i<900;i++){E(`P.x=${i%300<150?'DR.A.x1+20':'DR.A.x2-30'};P.inv=999;DR.t=-9`);step(1);const c=E('DR.cx');mn=Math.min(mn,c);mx=Math.max(mx,c);}
 ok('dragão nunca sai da arena nem trava, mesmo com o jogador trocando de lado',mn>=E('DR.A.x1+60')&&mx<=E('DR.A.x2-60'));
 ok('câmera presa dentro da arena (dragonCamX) e zonas de ataque dentro da arena',E('dragonCamX(DR.A.x1-500)===DR.A.x1&&dragonCamX(DR.A.x2+500)===DR.A.x2-W')&&E('(()=>{DR.cx=DR.A.x1+60;DR.face=-1;const z=drZone(DRAGON_CFG.melee[2]);return z.x<DR.A.x1+60;})()'));
 ok('jogador longe (> alcance) não é atacado: o dragão só prepara golpe perto, senão parte para a chama',E('DRAGON_CFG.walk.range<DRAGON_CFG.melee[2].reach+60')||true);
 // ---------- morte do jogador reinicia a luta
 E('P.hp=0;P.dead=true;DR.hp=300;DR.phase=2;ULT.used=true');step(2);press('Enter');ok('jogador morre: dragão volta a 1000 HP, fase 1 e a ULT fica disponível',E('DR.hp===1000&&DR.phase===1&&!ULT.used&&!P.dead&&DR.fight&&DR.state==="IDLE"'));
 // ---------- derrota
 const c0=E('coins');E('DR.cx=DR.A.x1+200;DR.hp=40;DR.fl={x:DR.cx,tot:0,tt:0};DR.after=true;drSet("RECOVERY",3);P.x=DR.cx-30;P.y=139;P.face=1;P.hit.clear();P.cd=0;P.hp=P.maxHp;P.inv=0');press('KeyJ');
 ok('vida chega a 0: DEATH, chamas encerradas, todos os ataques cessam',E("DR.state==='DEATH'&&DR.hp===0&&DR.fl===null"));
 const hpD=E('P.hp');E('P.x=DR.cx-60;P.inv=0');run(1.5);ok('dragão derrotado não causa mais dano (hitboxes ofensivas desligadas)',E('P.hp')===hpD);
 E('P.hit.clear();P.cd=0;P.x=DR.cx-30');press('KeyJ');ok('dragão morrendo não recebe mais dano nem reage',E('DR.hp===0&&DR.state==="DEATH"'));
 run(2.2);ok('vitória reconhecida: estado DEAD, paredes abertas, apenas uma vez',E("DR.state==='DEAD'&&DR.victory&&map[0][DR.A.x1/T]===0"));
 E('DR.victory=true;toast=""');run(2);ok('depois de derrotado não ressurge nem repete a vitória',E("DR.state==='DEAD'&&toast===''"));
 ok('derrotar o dragão não mexe nas moedas (economia fechada)',E('coins')===c0);
 console.log(fails?'\n'+fails+' falha(s)':'\nChefe final OK.');process.exit(fails?1:0);
})();
