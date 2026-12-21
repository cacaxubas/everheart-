/* Chefe final — Dragão do Everheart: layout, loja final/ULT, porta e introdução, ataques, chama roxa, fase 2, ULT, derrota e reinício. */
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
 press('KeyC');ok('porta selada sem os 6 itens: nada acontece',E("!DR.cine&&DR.state==='sleep'&&toast.includes('selada')"));
 E("for(const k in items)items[k]=true");
 E('P.x=areas.find(a=>a.type==="door").x2-200');press('KeyC');ok('longe da porta: C não faz nada',E("!DR.cine&&DR.state==='sleep'"));
 E('P.x=areas.find(a=>a.type==="door").x2-30');
 const hp0=E('P.hp');press('KeyC');
 ok('C na porta: controles bloqueados, tropas aliadas somem e não voltam',E("DR.cine&&DR.state==='opening'&&allies.length===0&&!allyCanSummon"));
 run(1.2);ok('porta abre e a Cacau apresenta a situação (jogo pausado, luta NÃO começa)',E("DR.doorOpen&&!!dialogue&&paused&&!DR.fight&&DR.state==='opening'"));
 for(let i=0;i<10&&E('!!dialogue');i++){E('advanceDialogue()');step(1);}
 ok('fala termina: jogador entra sozinho no covil',E("DR.state==='walkin'&&DR.cine"));
 const xA=E('P.x');ev('keydown','KeyA');run(.3);ev('keyup','KeyA');ok('durante a apresentação o jogador não consegue andar para trás',E('P.x')>=xA);
 run(2.5);ok('dragão ruge (rugido) depois da entrada',E("['roar','charge'].includes(DR.state)"));
 let sawDemo=false,hurtDemo=false;for(let i=0;i<300&&E('DR.cine');i++){step(1);if(E("DR.demo&&DR.state==='flame'"))sawDemo=true;if(E('P.hp')<hp0)hurtDemo=true;}
 ok('demonstração da chama roxa durante a introdução',sawDemo);
 ok('a demonstração não causa dano real',!hurtDemo&&E('P.hp')===hp0);
 ok('depois da introdução: controles liberados, paredes fechadas, luta começa em idle',E("!DR.cine&&DR.fight&&DR.state==='idle'&&map[0][DR.A.x1/T]===2&&DR.hp===1000"));
 ok('V não chama tropas na batalha final',(()=>{ev('keydown','KeyV');step(2);ev('keyup','KeyV');return E('allies.length===0');})());
 // ---------- sequência de ataques (jogador longe e protegido)
 E('P.x=DR.A.x1+30;P.y=139;P.maxHp=12');safe();
 const seq=[];let last='',tflame=0,tstun=0,tcharge=0;const times={};
 for(let i=0;i<1800;i++){safe();E('P.x=DR.A.x1+30');step(1);const s=E('DR.state');if(s!==last){seq.push(s);if(last)times[last]=(times[last]||[]);last=s;}if(s==='flame')tflame++;if(s==='stun')tstun++;if(s==='charge')tcharge++;if(seq.length>=16)break;}
 const want=['idle','tele','strike','rec','tele','strike','rec','tele','strike','rec','rest','charge','flame','stun','idle','tele'];
 ok('ordem: 3 golpes → preparação (rest) → carga → chama → parado → recomeça: '+seq.slice(0,16).join('>'),JSON.stringify(seq.slice(0,16))===JSON.stringify(want));
 ok('chama dura 5 s',Math.abs(tflame*.0167-5)<.15);ok('dragão parado 3 s depois da chama',Math.abs(tstun*.0167-3)<.15);ok('carga da fase 1 ≈ 1,8 s',Math.abs(tcharge*.0167-1.8)<.15);
 // ---------- dano dos golpes
 E('items.pocao=false');
 const hit=(ai)=>{E('DR.fl=null;DR.demo=false;DR.ai='+ai+';drSet("tele");P.maxHp=12;P.hp=12;P.inv=0;P.x=DR.cx-30-30;P.y=139;P.vx=0');const a=E('P.hp');for(let i=0;i<200;i++){E('P.x=DR.cx-60;P.y=139;P.inv=Math.min(P.inv,0)');step(1);if(E("DR.state==='rec'"))break;}return a-E('P.hp');};
 ok('1º golpe tira 2 corações',hit(0)===2);ok('2º golpe tira 2 corações',hit(1)===2);ok('3º golpe (pesado, provisório) tira 3 corações',hit(2)===3);
 E("items.pocao=true");ok('Poção reduz o dano recebido do chefe em 25%',Math.abs(hit(0)-1.5)<.01);E("items.pocao=false");
 ok('golpe tem aviso: fica 0,9 s em preparo antes de bater',E('DRAGON_CFG.melee[0].tele>=.9'));
 E('P.x=DR.A.x1+30;P.inv=0');E('DR.ai=0;drSet("tele")');let danoNoAviso=false;const h0=E('P.hp');run(.5);if(E('P.hp')<h0)danoNoAviso=true;ok('sem dano durante o aviso e longe da zona',!danoNoAviso);
 // ---------- chama persegue e tem teto de 8 corações
 E('DR.fl=null;drSet("charge")');E('P.maxHp=20;P.hp=20;P.inv=0;P.x=DR.A.x1+60');run(2.0);
 ok('chama roxa lançada em direção ao jogador',E("DR.state==='flame'&&!!DR.fl"));
 E('P.x=DR.A.x1+40;P.inv=999');const fx0=E('DR.fl.x');run(1);const fx1=E('DR.fl.x');ok('a chama persegue o jogador (anda até ele)',fx1<fx0-30);
 E('P.x=DR.A.x1+300');run(1.5);const fx2=E('DR.fl.x');ok('se o jogador troca de lado a chama muda de direção e continua perseguindo',fx2>fx1+30);
 // parado dentro da chama: no máximo 8 corações
 E('DR.fl=null;drSet("charge")');E('P.maxHp=20;P.hp=20;P.inv=0');run(2.0);E('P.x=DR.fl.x-5;P.y=139;P.inv=0');const hpS=E('P.hp');
 for(let i=0;i<340&&E("DR.state==='flame'");i++){E('P.x=DR.fl?DR.fl.x-5:P.x');step(1);}
 ok('parado dentro da chama por 5 s: perde no máximo 8 corações (4 pancadas de 2)',E('20-P.hp')===8);
 ok('chama termina depois dos 5 s e o dragão fica parado 3 s',E("DR.state==='stun'&&DR.fl===null"));
 // ---------- espada, fase 2
 E('P.maxHp=12;P.hp=12;P.inv=0;drSet("stun");DR.hp=1000;DR.phase=1;P.hit.clear()');E('P.x=DR.cx-60;P.y=139;P.face=1');press('KeyJ');
 ok('espada normal tira 50 HP por golpe',E('DR.hp')===950);
 E("items.pocao=true;P.hit.clear();P.cd=0");press('KeyJ',3);ok('Poção dá +25% de dano (62,5 por golpe)',E('DR.hp')===887.5);E('items.pocao=false');
 E('DR.hp=290;DR.phase=1;P.hit.clear();P.cd=0');press('KeyJ');ok('fase 2 só aos 25% (250 HP): 290 → 240 entra em fúria',E('DR.hp')===240&&E('DR.phase')===2);
 E('P.x=DR.A.x1+30;DR.fl=null;drSet("charge");P.inv=999');let tc=0;for(let i=0;i<300&&E("DR.state==='charge'");i++){safe();E('P.x=DR.A.x1+30');step(1);tc++;}
 ok('fase 2: carga da chama bem mais rápida (≈0,7 s contra 1,8 s)',Math.abs(tc*.0167-.7)<.15&&E('DRAGON_CFG.flame.charge2<DRAGON_CFG.flame.charge*.5'));
 ok('fase 2: chama maior e mais veloz (h2 > h, speed2 > speed)',E('DRAGON_CFG.flame.h2>DRAGON_CFG.flame.h&&DRAGON_CFG.flame.speed2>DRAGON_CFG.flame.speed'));
 ok('vida do dragão não foi aumentada na fase 2',E('DR.hp<=240'));
 // ---------- ULT
 E('ULT.used=false;DR.phase=1;DR.hp=500;drSet("flame");DR.fl={x:DR.cx-100,tot:0,tt:0};P.inv=0;P.hp=P.maxHp;P.x=DR.A.x1+100');
 press('KeyR');ok('R na luta: dragão paralisa, chama interrompida na hora',E("DR.state==='para'&&DR.fl===null&&ULT.used"));
 let strikes=0,hpU=E('P.hp');E('P.x=DR.cx-60;P.y=139;P.inv=0');for(let i=0;i<340;i++){E('P.x=DR.cx-60');step(1);if(E("['tele','strike','charge','flame'].includes(DR.state)"))strikes++;if(E("DR.state!=='para'"))break;}
 ok('paralisado: não ataca, não persegue e não solta habilidade (5 s)',strikes===0&&E('P.hp')===hpU);
 ok('no fim dos 5 s a ULT causa 60 de dano (500 → 440) e o dragão volta a agir',E('DR.hp')===440&&E("DR.state==='idle'"));
 E('P.x=DR.A.x1+30');press('KeyR');ok('ULT só funciona uma vez',E('DR.state!=="para"&&ULT.used'));
 // ULT sem ter comprado
 E('ULT.owned=false;ULT.used=false;drSet("idle")');press('KeyR');ok('sem comprar a ULT, R não faz nada',E('DR.state==="idle"'));E('ULT.owned=true');
 // ---------- morte do jogador reinicia a luta
 E('P.hp=0;P.dead=true;DR.hp=300;ULT.used=true');step(2);press('Enter');ok('jogador morre: dragão volta a 1000 HP, fase 1 e a ULT fica disponível',E('DR.hp===1000&&DR.phase===1&&!ULT.used&&!P.dead&&DR.fight'));
 // ---------- derrota
 const c0=E('coins');E('DR.hp=40;drSet("idle");P.x=DR.cx-60;P.y=139;P.face=1;P.hit.clear();P.cd=0;P.hp=P.maxHp;P.inv=0');press('KeyJ');
 ok('vida chega a 0: animação de derrota e todos os ataques cessam',E("DR.state==='dying'&&DR.hp===0&&DR.fl===null"));
 const hpD=E('P.hp');E('P.x=DR.cx-60;P.inv=0');run(1.5);ok('dragão derrotado não causa mais dano',E('P.hp')===hpD);
 run(2.2);ok('vitória reconhecida: estado dead, paredes abertas, apenas uma vez',E("DR.state==='dead'&&DR.victory&&map[0][DR.A.x1/T]===0"));
 E('DR.victory=true;toast=""');run(2);ok('depois de derrotado não ressurge nem repete a vitória',E("DR.state==='dead'&&toast===''"));
 ok('derrotar o dragão não mexe nas moedas (economia fechada)',E('coins')===c0);
 console.log(fails?'\n'+fails+' falha(s)':'\nChefe final OK.');process.exit(fails?1:0);
})();
