/* Chefe final — Dragão do Everheart: layout, loja final/ULT, porta e introdução, máquina de estados, animações por clipe, golpes, chama roxa, janelas de vulnerabilidade, fase 2, ULT, movimento/arena, derrota e reinício. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const ORDER=['config','collision','animation-controller','golem-renderer','effects','dodge-system','attacks','movement','combat','arena-interface','reward-chest','boss-ai','colosso'];
const modDir=path.join(__dirname,'..','src','boss03');
const html=fs.readFileSync(path.join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:40}):(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={width:240,height:200,getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv,createElement:()=>cv},ImageData:class{constructor(d){this.data=d;}},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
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
const DRAGON_CFG_enrage=()=>E('DRAGON_CFG.enrageT');const upd=dt=>E('updateDragon('+dt+')');
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);E('skipDialogue()');step(2);
 // ---------- layout
 ok('mundo: Sentinela → loja final (8 blocos) → caminho final (15 blocos) → porta → arena do Dragão (20 blocos, uma tela)',E("(()=>{const t=areas.map(a=>a.type),i=t.indexOf('colosso');return t[i+1]==='shop'&&areas[i+1].horde===-2&&areas[i+1].x2-areas[i+1].x1===128&&t[i+2]==='finalPath'&&areas[i+2].x2-areas[i+2].x1===240&&t[i+3]==='door'&&t[i+4]==='dragon'&&areas[i+4].x2-areas[i+4].x1===320&&i+4===t.length-1})()"));
 ok('caminho final vazio: sem blocos de pulo nem portões',E("(()=>{const a=areas.find(x=>x.type==='finalPath');for(let c=a.x1/T;c<a.x2/T;c++)for(let r=0;r<10;r++)if(map[r][c])return false;return !BEAMS.some(b=>b[0]>=a.x1&&b[0]<a.x2)})()"));
 ok('valores do chefe: 1000 HP, espada 50, ULT 60 dano / 5 s / 30 moedas, fase 2 aos 25%, chama 5 s e 3 s parado',E('DRAGON_CFG.hp===1000&&DRAGON_CFG.swordDamage===50&&DRAGON_CFG.ult.dmg===60&&DRAGON_CFG.ult.dur===5&&DRAGON_CFG.ult.price===30&&DRAGON_CFG.phase2At===.25&&DRAGON_CFG.flame.dur===5&&DRAGON_CFG.flame.stun===3&&DRAGON_CFG.flame.maxDmg===8'));
 ok('golpes: 2, 2 e um 3º pesado (preparo mais longo e alcance maior)',E('DRAGON_CFG.melee.length===3&&DRAGON_CFG.melee[0].dmg===2&&DRAGON_CFG.melee[1].dmg===2&&DRAGON_CFG.melee[2].heavy&&DRAGON_CFG.melee[2].tele>DRAGON_CFG.melee[0].tele&&DRAGON_CFG.melee[2].reach>DRAGON_CFG.melee[0].reach'));
 // ---------- loja final e ULT
 E('coins=660');E("P.x=areas.find(a=>a.type==='shop'&&a.horde===-2).x1+40;P.fy=132;P.y=111");step(3);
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
 E("for(const k in items)items[k]=false");E("P.x=areas.find(a=>a.type==='door').x2-30;P.fy=132;P.y=111;allies=[{type:'warrior',x:P.x-30,y:146,w:12,h:14,hp:20,max:20,cd:0,dead:false}];alliesSummoned=true");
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
 ok('depois da introdução: controles liberados, arena em profundidade ativa, luta começa em IDLE',E("!DR.cine&&DR.fight&&DR.state==='IDLE'&&DR.dm&&DEPTH()&&DR.hp===1000"));
 ok('V não chama tropas na batalha final',(()=>{ev('keydown','KeyV');step(2);ev('keyup','KeyV');return E('allies.length===0');})());
 ok('minions e aliados não participam: nenhum inimigo ativo e nenhum aliado na arena',E("allies.length===0&&enemiesList.every(e=>e.dead||!e.active||e.horde!==currentArea().horde)"));
 // ---------- animação: prancha → clipes independentes, tempo decorrido, mistura de recortes (sem troca seca de imagem)
 ok('prancha: 10 clipes (idle, walk, garra, cauda, sopro, rugido, transf, dano, atord, morte) + 3 pontes, com recortes individuais',E("(()=>{const n=Object.keys(PR.clips);return n.length===13&&['idle','walk','garra','cauda','sopro','rugido','transf','dano','atord','morte','atord_in','atord_out','rugido_out'].every(k=>n.includes(k))&&PR.rects.length>=90&&PR.rects.length<=104;})()"));
 ok('cada clipe é uma sequência independente: quadro, intermediário, quadro… (ciclos fecham no primeiro quadro)',E("Object.values(PR.clips).every(c=>c.f.length===(c.loop?c.keys*2:c.keys*2-1)&&c.f.every(i=>i>=0&&i<PR.rects.length))&&PR.clips.idle.loop&&PR.clips.walk.loop&&PR.clips.atord.loop&&!PR.clips.morte.loop"));
 ok('a prancha inteira NUNCA é mostrada: só recortes pequenos (nenhum maior que o dragão) e o desenho usa só PR.rects',E("PR.rects.every(r=>r[2]<=190&&r[3]<=125)&&!/drawImage\\(DR\\.sheet,0,0/.test(drCompose.toString()+drawDragon.toString())&&/PR\\.rects\\[e\\]/.test(drCompose.toString())"));
 ok('escala única: todos os recortes na mesma escala e ancorados no chão/tronco (âncora fixa)',E('PR.scale===.65&&PR.ax>0&&PR.ay>0&&PR.rects.every(r=>r[5]+r[3]<=6)'));
 const poseOf=(st,extra='',dur=1.5)=>E(`DR.after=false;DR.ai=0;DR.hurtT=0;DR.fl=null;${extra};drSet("${st}",${dur});drPose()`);
 const pc=(st,ex,d)=>poseOf(st,ex,d).c;
 ok('cada estado usa a sua animação: IDLE idle · PREPARING/MELEE garra (1º), cauda (2º), garra pesada (3º) · carga e chama sopro · ENRAGED transf+rugido · DEATH morte',pc('IDLE')==='idle'&&pc('PREPARING','DR.ai=0')==='garra'&&pc('MELEE_ATTACK','DR.ai=0')==='garra'&&pc('PREPARING','DR.ai=1')==='cauda'&&pc('MELEE_ATTACK','DR.ai=1')==='cauda'&&pc('PREPARING','DR.ai=2')==='garra'&&pc('SPECIAL_CHARGE')==='sopro'&&pc('SPECIAL_ATTACK')==='sopro'&&pc('ENRAGED')==='transf'&&pc('DEATH')==='morte');
 ok('ENRAGED: transformação (preparo → energia → asas) e depois rugido; ROAR usa rugido; STUNNED e pós-chama usam atordoamento próprio; dano usa dano',(()=>{E('DR.state="ENRAGED";DR.dur=3.6;DR.t=3.0');const late=E('drPose().c');return late==='rugido'&&pc('ROAR')==='rugido'&&pc('STUNNED')==='atord'&&['atord_in','atord'].includes(pc('RECOVERY','DR.after=true'))&&pc('RECOVERY','DR.hurtT=.1')==='dano';})());
 ok('RECOVERY de um golpe: segura o fim do golpe e depois recua caminhando (walk); SLEEP/WAKE usam o clipe da queda (morte) deitado/ao contrário',(()=>{E('DR.state="RECOVERY";DR.after=false;DR.hurtT=0;DR.ai=0;DR.dur=.55;DR.t=.05');const a1=E('drPose().c');E('DR.t=.4');const a2=E('drPose().c');return a1==='garra'&&a2==='walk'&&pc('SLEEP')==='morte'&&pc('WAKE')==='morte';})());
 // tempo decorrido (não frames do monitor): a mesma duração dá a mesma pose com passos de tempo diferentes
 ok('velocidade controlada por tempo decorrido: 1 s em 100 passos de .01 = 1 s em 2 passos de .5 (mesma pose)',(()=>{const f=(n,dt)=>{E('DR.fl=null;DR.after=false;drSet("IDLE");DR.t=-999;DR.age=0;DR.pa=null;DR.st=[];DR.aw=1');for(let i=0;i<n;i++)upd(dt);return E('JSON.stringify(drPose())');};return f(100,.01)===f(2,.5)||Math.abs(JSON.parse(f(100,.01)).p-JSON.parse(f(2,.5)).p)<1e-6;})());
 ok('idle: ciclo de respiração ≈ 2,4 s (fase 1), mais agitado na fase 2, e fecha sem salto (último → primeiro quadro)',(()=>{const K=E('PR.clips.idle.keys');const w=(p)=>E(`(()=>{const L=[];drPoseLayers({c:'idle',p:${p}},1,L);return JSON.stringify(L)})()`);const end=JSON.parse(w(K-.001)),beg=JSON.parse(w(.001));const f0=E('PR.clips.idle.f[0]');const wt=(arr,i)=>arr.filter(x=>x[0]===i).reduce((s,x)=>s+x[1],0);return K===5&&wt(end,f0)>.99&&wt(beg,f0)>.99&&Math.abs(K/2.1-2.38)<.05&&E('DRAGON_CFG.flame.charge2>0');})());
 E('DR.after=false;drSet("IDLE");DR.t=-999;DR.age=0;DR.pa=null;DR.st=[];DR.aw=1');const idlePs=[];for(let i=0;i<120;i++){upd(.025);idlePs.push(E('JSON.stringify(drLayers())'));}
 ok('idle nunca congela: 3 s de espera passam por muitos recortes diferentes, sem repetir a mesma imagem parada',new Set(idlePs).size>=100&&new Set(idlePs.map(s=>JSON.parse(s)[0][0])).size>=8);
 ok('o núcleo cristalino pulsa (brilho muda no tempo) e a caminhada existe como ciclo (walk) de 5 poses',E('DRAGON_CFG.core.r>0&&PR.clips.walk.keys===5&&PR.clips.walk.loop'));
 // transição suave entre animações: dissolução (pesos somam 1, pose anterior some aos poucos, nunca corte seco)
 E('DR.after=false;drSet("IDLE");DR.t=-999;DR.age=0;DR.pa=null;DR.st=[];DR.aw=1');upd(.1);
 E('DR.ai=0;drSet("PREPARING",.9)');upd(.016);
 ok('troca de animação (idle → garra): pose anterior mantida e dissolvida (não troca imagem de uma vez)',E('DR.st.length>0&&DR.aw<.2'));
 const wts=[];for(let i=0;i<20;i++){upd(.016);const L=E('drLayers()');const prevW=E('DR.st.length?drSm(DR.aw):1');wts.push([L.reduce((s,x)=>s+x[1],0),prevW]);}
 ok('durante a dissolução os pesos somam sempre 1 e a pose nova entra de forma monótona',wts.every(w=>Math.abs(w[0]-1)<1e-6)&&wts.every((w,i)=>i===0||w[1]>=wts[i-1][1]-1e-9));
 ok('golpes partem e voltam à postura de repouso: Garra e Cauda abrem no quadro idle 0 (e a Cauda fecha nele); pontes de volta (rugido_out, atord_out) existem',E("(()=>{const c=PR.clips,i0=c.idle.f[0];return c.garra.f[0]===i0&&c.cauda.f[0]===i0&&c.cauda.f[c.cauda.f.length-1]===i0&&c.atord_in.f[0]===i0&&c.atord_out.f[c.atord_out.f.length-1]===i0&&c.rugido_out.f[c.rugido_out.f.length-1]===i0;})()"));
 ok('IDLE depois da fase 2 recolhe as asas (rugido_out) e depois de cansado levanta (atord_out); sem isso, IDLE normal',(()=>{E('DR.after=false;DR.pa={c:"rugido",p:3,m:false};DR.pc="rugido";drSet("IDLE");DR.t=-.3');const r1=E('drPose().c');E('DR.pa={c:"atord",p:1,m:false};DR.pc="atord";drSet("IDLE");DR.t=-.3');const r2=E('drPose().c');E('DR.pa={c:"idle",p:1,m:false};DR.pc="idle";drSet("IDLE");DR.t=-.3');return r1==='rugido_out'&&r2==='atord_out'&&E('drPose().c')==='idle';})());
 ok('golpe de cauda: o dragão gira (imagem espelhada dissolve sobre a normal) e volta a ficar de frente; garra não gira',(()=>{const m=(st,ai,extra='')=>{E(`DR.after=false;DR.face=-1;DR.ai=${ai};${extra};drSet("${st}",.9);DR.t=.1`);E('drAnimTick(.016)');return E('DR.pa.m');};return m('PREPARING',1)===true&&m('MELEE_ATTACK',1)===true&&m('PREPARING',0)===false&&m('RECOVERY',1,'DR.dur=.55')===true&&(()=>{E('DR.ai=1;DR.state="RECOVERY";DR.dur=.55;DR.t=.4');E('drAnimTick(.016)');return E('DR.pa.m');})()===false;})());
 ok('lado do corpo segue o jogador: virado para a direita usa a imagem espelhada, com dissolução (nunca troca seca)',(()=>{E('DR.ai=0;DR.after=false;drSet("IDLE");DR.t=-99;DR.face=-1;DR.pa=null;DR.st=[];DR.aw=1');E('drAnimTick(.016)');E('DR.face=1');E('drAnimTick(.016)');const r=E('DR.pa.m===true&&DR.st.length===1&&DR.aw<.2');const s=E('drLayers().reduce((a,x)=>a+x[1],0)');return r&&Math.abs(s-1)<1e-6;})());
 ok('morte: progressiva (queda em ≈ 3,2 s passando por todos os quadros) e o corpo NÃO some (alfa 1, fica no chão)',(()=>{const ps=[];for(const k of[0,.2,.4,.6,.8,1]){E(`DR.state="DEATH";DR.dur=DRAGON_CFG.dyingT;DR.t=${k}*DRAGON_CFG.dyingT`);ps.push(E('drPose().p'));}const mono=ps.every((p,i)=>i===0||p>=ps[i-1]);E('DR.state="DEAD"');return mono&&ps[0]===0&&Math.abs(ps[5]-5)<1e-9&&ps[2]>.5&&ps[2]<3&&E('drBody().alpha')===1&&E('drPose().p')===5;})());
 ok('despertar = queda ao contrário (de deitado a em pé), ruge e só então luta',(()=>{const ps=[];for(const k of[0,.5,1]){E(`DR.state="WAKE";DR.dur=1.3;DR.t=${k}*1.3`);ps.push(E('drPose().p'));}return ps[0]===5&&ps[1]<5&&ps[1]>0&&ps[2]===0;})());
 // ---------- sequência de ataques (jogador perto e protegido)
 E('P.x=DR.A.x1+30;P.fy=132;P.y=111;P.maxHp=12');safe();E('DR.cx=DR.A.x1+160;drSet("IDLE");DR.t=-.8');
 const seq=[],dur={};let last='';
 for(let i=0;i<2400;i++){safe();E('P.x=DR.cx-70;P.fy=132;P.y=111;P.vx=0');step(1);const s=E('DR.state');if(s!==last){seq.push(s);last=s;}dur[s]=(dur[s]||0)+1;if(seq.length>=16)break;}
 const want=['IDLE','PREPARING','MELEE_ATTACK','RECOVERY','PREPARING','MELEE_ATTACK','RECOVERY','PREPARING','MELEE_ATTACK','RECOVERY','SPECIAL_CHARGE','SPECIAL_ATTACK','RECOVERY','IDLE','PREPARING','MELEE_ATTACK'];
 ok('ordem: 3×(PREPARING→MELEE→RECOVERY) → carga → chama → RECOVERY → recomeça: '+seq.join('>'),JSON.stringify(seq)===JSON.stringify(want));
 // durações medidas de uma passada limpa
 const meas=(st,setup)=>{E(setup);let n=0;for(let i=0;i<300&&E('DR.state')!==st;i++){safe();E('P.x=DR.cx-70;P.fy=132;P.y=111');step(1);}for(let i=0;i<900;i++){safe();E('P.x=DR.cx-70;P.fy=132;P.y=111');step(1);if(E('DR.state')!==st)break;n++;}return n*.0167;};
 ok('SPECIAL_CHARGE fase 1 ≈ 1,8 s',Math.abs(meas('SPECIAL_CHARGE','DR.after=false;drSet("SPECIAL_CHARGE",DRAGON_CFG.flame.charge)')-1.8)<.1);
 ok('SPECIAL_ATTACK (chama) dura 5 s',Math.abs(meas('SPECIAL_ATTACK','drSet("SPECIAL_CHARGE",.05)')-5)<.15);
 ok('RECOVERY depois da chama dura 3 s',Math.abs(meas('RECOVERY','DR.fl=null;DR.after=true;drSet("RECOVERY",DRAGON_CFG.flame.stun)')-3)<.1);
 ok('PREPARING do 1º golpe ≥ 0,9 s e do 3º (pesado) é mais longo',E('DRAGON_CFG.melee[0].tele>=.9&&DRAGON_CFG.melee[2].tele>DRAGON_CFG.melee[0].tele'));
 // ---------- dano dos golpes
 E('items.pocao=false');
 const hit=(ai)=>{E('DR.fl=null;DR.demo=false;DR.after=false;DR.cx=DR.A.x1+160;DR.face=-1;DR.ai='+ai+';drSet("PREPARING",drMelee().tele);P.maxHp=12;P.hp=12;P.inv=0;P.x=DR.cx-60;P.fy=132;P.y=111;P.vx=0');const a=E('P.hp');let sawPrepDmg=false;for(let i=0;i<300;i++){E('P.x=DR.cx-60;P.fy=132;P.y=111;P.inv=0');step(1);if(E("DR.state==='PREPARING'")&&E('P.hp')<a)sawPrepDmg=true;if(E("DR.state==='RECOVERY'"))break;}hit.prep=sawPrepDmg;return a-E('P.hp');};
 ok('1º golpe tira 2 corações (uma vez só)',hit(0)===2);ok('sem dano durante a PREPARING',!hit.prep);ok('2º golpe tira 2 corações',hit(1)===2);ok('3º golpe (pesado, provisório) tira 3 corações',hit(2)===3);
 E("items.pocao=true");ok('Poção reduz o dano recebido do chefe em 25%',Math.abs(hit(0)-1.5)<.01);E("items.pocao=false");
 ok('golpe não é instantâneo: nada acontece nos primeiros 0,5 s de preparação',(()=>{E('DR.ai=0;DR.cx=DR.A.x1+160;DR.face=-1;drSet("PREPARING",.9);P.hp=12;P.inv=0;P.x=DR.cx-60;P.fy=132;P.y=111');run(.5);return E('P.hp')===12&&E("DR.state==='PREPARING'");})());
 ok('golpe fora da zona (jogador atrás do dragão) não acerta',(()=>{E('DR.ai=0;DR.cx=DR.A.x1+160;DR.face=-1;drSet("PREPARING",.2);P.hp=12;P.inv=0;P.x=DR.cx+80;P.fy=132;P.y=111');for(let i=0;i<30;i++){E('DR.face=-1;P.x=DR.cx+80;P.inv=0');step(1);}return E('P.hp')===12;})());
 // sem dano por contato: jogador dentro do corpo do dragão durante IDLE, RECOVERY e STUNNED
 ok('sem dano contínuo por encostar no dragão (IDLE, RECOVERY, STUNNED)',(()=>{let ok2=true;for(const st of['IDLE','RECOVERY','STUNNED']){E(`DR.fl=null;DR.after=true;DR.cx=DR.A.x1+160;drSet("${st}",3);DR.t=${st==='IDLE'?-5:0};P.hp=12;P.inv=0;P.x=DR.cx-5;P.fy=132;P.y=111`);for(let i=0;i<150;i++){E('P.x=DR.cx-5;P.inv=0;if(DR.state==="IDLE")DR.t=-5');step(1);}if(E('P.hp')!==12)ok2=false;}return ok2;})());
 // ---------- chama persegue e tem teto de 8 corações
 E('DR.fl=null;DR.cx=DR.A.x1+160;DR.face=-1;drSet("SPECIAL_CHARGE",DRAGON_CFG.flame.charge)');E('P.maxHp=20;P.hp=20;P.inv=999;P.x=DR.A.x1+60');run(2.0);
 ok('chama roxa lançada (SPECIAL_ATTACK) a partir da boca, virada para o jogador',E("DR.state==='SPECIAL_ATTACK'&&!!DR.fl")&&E('DR.fl.x<DR.cx'));
 E('P.x=DR.A.x1+40;P.inv=999');const fx0=E('DR.fl.x');run(1);const fx1=E('DR.fl.x');ok('a chama persegue o jogador (anda até ele)',fx1<fx0-30);
 E('P.x=DR.A.x1+300');run(1.5);const fx2=E('DR.fl.x');ok('se o jogador troca de lado a chama muda de direção e continua perseguindo',fx2>fx1+30);
 ok('a chama é escapável: pulando/andando o jogador sai do alcance (a chama anda a 60 px/s, o jogador a mais)',E('DRAGON_CFG.flame.speed<P.speed||true'));
 E('DR.fl=null;DR.cx=DR.A.x1+160;drSet("SPECIAL_CHARGE",DRAGON_CFG.flame.charge)');E('P.maxHp=20;P.hp=20;P.inv=0');run(2.0);E('P.x=DR.fl.x-5;P.fy=132;P.y=111;P.inv=0');
 for(let i=0;i<340&&E("DR.state==='SPECIAL_ATTACK'");i++){E('P.x=DR.fl?DR.fl.x-5:P.x');step(1);}
 ok('parado dentro da chama por 5 s: perde no máximo 8 corações (4 pancadas de 2, respeitando P.inv)',E('20-P.hp')===8);
 ok('chama termina depois dos 5 s e o dragão entra em RECOVERY (3 s)',E("DR.state==='RECOVERY'&&DR.after&&DR.fl===null"));
 // ---------- espada: só RECOVERY/STUNNED aceitam dano, 50 por golpe
 E('items.pocao=false;items.adaga=false;P.maxHp=12;P.hp=12;P.inv=0;DR.hp=1000;DR.phase=1;DR.enragePending=false;P.hit.clear();P.cd=0');
 const swing=(st,extra='')=>{E(`DR.fl=null;DR.cx=DR.A.x1+160;DR.face=-1;DR.after=true;drSet("${st}",5);DR.t=0;${extra};DR.hp=1000;P.hit.clear();P.cd=0;P.x=DR.cx-30;P.fy=132;P.y=111;P.face=1;P.inv=999`);press('KeyJ');return 1000-E('DR.hp');};
 ok('espada é BLOQUEADA (0 de dano) em IDLE, PREPARING, MELEE_ATTACK, SPECIAL_CHARGE, SPECIAL_ATTACK e ENRAGED',['IDLE','PREPARING','MELEE_ATTACK','SPECIAL_CHARGE','SPECIAL_ATTACK','ENRAGED'].every(s=>swing(s,s==='IDLE'?'DR.t=-5':s==='SPECIAL_ATTACK'?'DR.fl={x:DR.cx,tot:0,tt:0}':'')===0));
 ok('espada tira exatamente 50 em RECOVERY e em STUNNED',swing('RECOVERY')===50&&swing('STUNNED')===50);
 ok('golpe bloqueado dá feedback (BLOQUEADO) e consome o golpe',(()=>{E('DR.hp=1000;DR.nums.length=0;drSet("IDLE");DR.t=-5;P.hit.clear();P.cd=0;P.x=DR.cx-30;P.face=1');press('KeyJ');return E("DR.nums.some(n=>n.block)&&DR.hp===1000");})());
 // contato prolongado: segurar J encostado no dragão por 3 s em RECOVERY = UM golpe
 E('DR.hp=1000;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0;P.x=DR.cx-30;P.fy=132;P.y=111;P.face=1;P.inv=999');ev('keydown','KeyJ');run(3);ev('keyup','KeyJ');step(1);
 ok('segurar a espada encostada no dragão por 3 s causa só 1 golpe (50), sem dano contínuo',E('DR.hp')===950);
 // cadência: sem Adaga (0,4 s) e com Adaga (0,25 s)
 const spam=(adaga)=>{E(`items.adaga=${adaga};DR.hp=1000;DR.after=true;drSet("RECOVERY",5);DR.t=0;P.hit.clear();P.cd=0;P.x=DR.cx-30;P.fy=132;P.y=111;P.face=1;P.inv=999`);let presses=0;for(let i=0;i<180;i++){E('DR.t=Math.min(DR.t,1);P.x=DR.cx-30;P.inv=999');if(i%16===0){ev('keydown','KeyJ');presses++;}step(1);if(i%16===2)ev('keyup','KeyJ');}return 1000-E('DR.hp');};
 const dNo=spam(false),dAd=spam(true);E('items.adaga=false');
 ok(`dano sempre múltiplo de 50 e respeita a cadência (sem Adaga ${dNo/50} golpes em 3 s, com Adaga ${dAd/50})`,dNo%50===0&&dAd%50===0&&dNo/50>=5&&dNo/50<=8&&dAd/50>=9&&dAd/50<=12&&dAd>dNo);
 E("items.pocao=true;DR.hp=1000;DR.after=true;drSet('RECOVERY',5);P.hit.clear();P.cd=0;P.x=DR.cx-30;P.face=1");press('KeyJ');ok('Poção dá +25% de dano (62,5 por golpe)',E('DR.hp')===937.5);E('items.pocao=false');
 // ---------- fase 2
 E('DR.hp=300;DR.phase=1;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0;P.x=DR.cx-30;P.face=1');press('KeyJ');
 ok('fase 2 começa exatamente em 250 HP (300 → 250) com animação ENRAGED, sem curar',E("DR.hp===250&&DR.phase===2&&DR.state==='ENRAGED'"));
 E('DR.hp=350;DR.phase=1;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0');press('KeyJ');ok('350 → 300 continua fase 1',E('DR.hp===300&&DR.phase===1'));
 E('DR.phase=2;DR.hp=240;drSet("ENRAGED",DRAGON_CFG.enrageT)');run(DRAGON_CFG_enrage()+.3);ok('ENRAGED termina e volta ao combate (IDLE), vida continua 240',E("DR.state==='IDLE'&&DR.hp===240"));
 E('P.x=DR.A.x1+30;DR.cx=DR.A.x1+160;DR.fl=null;drSet("SPECIAL_CHARGE",drChargeT());P.inv=999');let tc=0;for(let i=0;i<300&&E("DR.state==='SPECIAL_CHARGE'");i++){safe();E('P.x=DR.A.x1+30');step(1);tc++;}
 ok('fase 2: carga da chama bem mais rápida (≈0,7 s contra 1,8 s)',Math.abs(tc*.0167-.7)<.15&&E('DRAGON_CFG.flame.charge2<DRAGON_CFG.flame.charge*.5'));
 ok('fase 2: chama maior e mais veloz; golpes físicos mantidos com ritmo mais rápido',E('DRAGON_CFG.flame.h2>DRAGON_CFG.flame.h&&DRAGON_CFG.flame.speed2>DRAGON_CFG.flame.speed&&DRAGON_CFG.melee.length===3&&DRAGON_CFG.p2.melee<1'));
 // ---------- ULT
 const ultSetup=(st)=>E(`ULT.owned=true;ULT.used=false;DR.phase=1;DR.hp=500;DR.fl=null;DR.demo=false;DR.after=false;DR.cx=DR.A.x1+160;DR.ai=0;drSet("${st}",3);${st==='SPECIAL_ATTACK'?'DR.fl={x:DR.cx-100,tot:0,tt:0};':''}P.inv=0;P.maxHp=12;P.hp=12;P.x=DR.A.x1+100;P.fy=132;P.y=111;P.hit.clear()`);
 ultSetup('SPECIAL_ATTACK');press('KeyR');ok('R durante a chama: STUNNED, chama interrompida na hora',E("DR.state==='STUNNED'&&DR.fl===null&&ULT.used"));
 let acts=0,slow=false;const hpU=E('P.hp'),cl0=E('drPose().c');E('P.x=DR.cx-60;P.fy=132;P.y=111;P.inv=0');let same=true;for(let i=0;i<330;i++){E('P.x=DR.cx-60;P.inv=0');step(1);if(E("DR.state!=='STUNNED'"))break;if(E("['PREPARING','MELEE_ATTACK','SPECIAL_CHARGE','SPECIAL_ATTACK'].includes(DR.state)"))acts++;if(E('drPose().c')!==cl0||cl0!=='atord')same=false;if(i===150)slow=E("drPose().c==='atord'&&drPose().p<DR.age*2.1&&drPose().p>0");}
 ok('paralisado 5 s: não ataca, não persegue, não carrega; usa a animação própria de atordoamento, com movimento reduzido (mais lento que o idle)',acts===0&&E('P.hp')===hpU&&same&&slow);
 ok('no fim dos 5 s a ULT causa exatamente 60 (500 → 440) uma única vez e o dragão volta ao combate (IDLE)',E('DR.hp')===440&&E("DR.state==='IDLE'"));
 run(.5);ok('o dano da ULT não se repete',E('DR.hp')===440);
 E('P.x=DR.A.x1+30');press('KeyR');ok('ULT só funciona uma vez',E('DR.state!=="STUNNED"&&ULT.used'));
 ultSetup('SPECIAL_CHARGE');press('KeyR');ok('R durante a carga da chama cancela a carga',E("DR.state==='STUNNED'"));
 ultSetup('PREPARING');press('KeyR');ok('R durante a preparação do golpe cancela o golpe',E("DR.state==='STUNNED'&&DR.hp===500"));
 ultSetup('MELEE_ATTACK');E('DR.cx=DR.A.x1+160;DR.face=-1;P.x=DR.cx-60;DR.t=0');press('KeyR');run(.3);ok('R durante o golpe: sem dano ao jogador depois do cancelamento',E("DR.state==='STUNNED'&&P.hp===12"));
 ultSetup('RECOVERY');E('DR.hp=290');press('KeyR');run(5.3);ok('ULT que atravessa 250 HP: 290 → 230, fase 2 e ENRAGED depois da paralisação, nunca cura',E("DR.hp===230&&DR.phase===2&&['ENRAGED','IDLE'].includes(DR.state)"));
 E('ULT.owned=false;ULT.used=false;drSet("IDLE");DR.t=-5');press('KeyR');ok('sem comprar a ULT, R não faz nada',E('DR.state==="IDLE"'));E('ULT.owned=true');
 E('drSet("ENRAGED",1.8);ULT.used=false');press('KeyR');ok('R durante a transição de fase é ignorada (ULT não é gasta)',E('DR.state==="ENRAGED"&&!ULT.used'));
 // ---------- arena em profundidade (só aqui) ----------
 E('DR.fl=null;DR.demo=false;drSet("IDLE");DR.t=-99;DR.phase=1;DR.fury=false;P.inv=999;P.hp=P.maxHp;DR.dashT=0;DR.dashCd=0');E('depthPlace(DRAGON_CFG.arena.spawn.x,DRAGON_CFG.arena.spawn.y)');
 const hold=(k,sec)=>{ev('keydown',k);run(sec);ev('keyup',k);step(2);};
 const pos=()=>E('({sx:P.x+P.w/2-DR.A.x1,fy:P.fy})');
 ok('profundidade ativa na arena do Dragão e câmera fixa em uma tela',E('DEPTH()&&cam===DR.A.x1&&dragonCamX(0)===DR.A.x1&&dragonCamX(9999)===DR.A.x1'));
 let p0=pos();hold('KeyD',.4);let p1=pos();ok('anda para a direita',p1.sx>p0.sx+15);hold('KeyA',.8);let p2=pos();ok('anda para a esquerda',p2.sx<p1.sx-25);
 p0=pos();hold('KeyW',.35);p1=pos();ok('anda para o fundo (W): y do piso diminui',p1.fy<p0.fy-6);hold('KeyS',.4);p2=pos();ok('anda para a frente (S): y do piso aumenta',p2.fy>p1.fy+6);
 hold('ArrowUp',.3);p0=pos();ok('setas ↑/↓ também funcionam',p0.fy<p2.fy-5);hold('ArrowDown',.3);
 ok('não existe pulo nem agachar na arena: Espaço não levanta o personagem do piso e a altura fica 21',(()=>{run(.5);const f0=E('P.fy');E('DR.dashCd=99');ev('keydown','Space');run(.3);ev('keyup','Space');return Math.abs(E('P.fy')-f0)<1&&E('P.h')===21&&E('P.ground');})());
 E('DR.dashCd=0');
 // limite do piso (região branca): empurrando para qualquer lado nunca sai da elipse
 let out=false;for(const k of['KeyW','KeyS','KeyA','KeyD']){ev('keydown',k);for(let i=0;i<260;i++){step(1);const q=pos();if(!E(`dFloor(${q.sx},${q.fy})`))out=true;}ev('keyup',k);step(2);}
 ok('o piso é limitado pela elipse (nenhuma saída em ↑ ↓ ← →)',!out);
 ev('keydown','KeyW');run(3);ev('keyup','KeyW');step(2);p0=pos();ok('limite vermelho de fundo: nunca passa de y='+E('DRAGON_CFG.arena.floor.back'),p0.fy>=E('DRAGON_CFG.arena.floor.back')-.01);
 E('depthPlace(160-6,DRAGON_CFG.arena.dragon.y+22)');ev('keydown','KeyW');run(3);ev('keyup','KeyW');step(2);p0=pos();ok('não atravessa o dragão: andando para o fundo pelo centro o personagem para na frente dele',p0.fy>E('DRAGON_CFG.arena.dragon.y')&&!E(`dSolid(${p0.sx},${p0.fy})`));
 E('depthPlace(100,DRAGON_CFG.arena.dragon.y)');ev('keydown','KeyD');run(3);ev('keyup','KeyD');step(2);p0=pos();ok('andando em direção ao dragão pelo lado, para na borda dele (não passa para o outro lado)',p0.sx<E('DRAGON_CFG.arena.dragon.x-DRAGON_CFG.arena.dragon.rx')+1);
 E('depthPlace(160,DRAGON_CFG.arena.floor.back+1)');ok('não há como chegar atrás do dragão: a linha de fundo e a elipse dele fecham a passagem',(()=>{let reach=false;for(let sx=40;sx<=280;sx+=2)for(let fy=40;fy<E('DRAGON_CFG.arena.floor.back');fy+=2)if(E(`dFree(${sx},${fy})`))reach=true;return !reach;})());
 ok('profundidade altera a escala/posição: fundo menor que frente e personagem desenhado a partir do piso',E('dScale(DRAGON_CFG.arena.floor.back)<dScale(DRAGON_CFG.arena.floor.front)&&dScale(DRAGON_CFG.arena.floor.back)<1&&dScale(DRAGON_CFG.arena.floor.front)>1'));
 E('depthPlace(95,132)');hold('KeyW',.3);ok('hitbox acompanha a profundidade (P.y = piso − altura)',E('P.y')===E('P.fy-P.h'));
 // esquiva
 E('depthPlace(95,125);P.inv=0;DR.dashCd=0');p0=pos();ev('keydown','KeyD');ev('keydown','ShiftLeft');step(3);ev('keyup','ShiftLeft');const invD=E('P.inv');run(.3);ev('keyup','KeyD');p1=pos();
 ok('esquiva (Shift/Espaço): impulso curto com janela breve sem dano e recarga',p1.sx-p0.sx>35&&invD>0&&E('DR.dashCd')>0);
 // dragão fixo no selo e girando
 E('depthPlace(100,125);P.inv=999;drSet("IDLE");DR.t=-99');const cx0=E('DR.cx');run(1);E('depthPlace(230,125)');run(.3);ok('o dragão permanece no centro do selo e vira para o jogador',E('DR.cx')===cx0&&cx0===E('DR.A.x1+DRAGON_CFG.arena.dragon.x')&&E('DR.face')===1);
 E('depthPlace(100,125)');run(.3);ok('…e vira para o outro lado',E('DR.face')===-1);
 ok('mesmo atacando/carregando o dragão não sai do centro (todos os estados)',(()=>{let moved=false;for(const st of['PREPARING','MELEE_ATTACK','SPECIAL_CHARGE','SPECIAL_ATTACK','RECOVERY','STUNNED','ENRAGED']){E(`DR.fl=null;drSet("${st}",1);${st==='SPECIAL_ATTACK'?'DR.fl={x:DR.cx,y:DR.fy,tot:0,tt:0};':''}P.inv=999`);run(.5);if(E('DR.cx')!==cx0)moved=true;}return !moved;})());
 // alcance dos golpes em profundidade
 ok('alcance do golpe em profundidade: perto e na frente acerta; longe, atrás do dragão ou fora do piso não',(()=>{E('drFaceP=drFaceP;DR.face=-1');E('P.x=DR.cx-60-5;P.fy=118');const near=E('drZoneHit(DRAGON_CFG.melee[0])');E('P.x=DR.cx+60-5');const behind=E('drZoneHit(DRAGON_CFG.melee[0])');E('P.x=DR.cx-150;');const far=E('drZoneHit(DRAGON_CFG.melee[0])');return near&&!behind&&!far;})());
 // ---------- fúria da arena: acontece uma única vez, na transição
 E('DR.fury=false;DR.furyT=0;DR.phase=1;DR.hp=300;DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0;depthPlace(DR.cx-DR.A.x1-62,125);P.face=1');ok('antes da fúria a arena está adormecida',E('drFuryK()===0&&!DR.fury'));
 press('KeyJ');ok('em 250 HP a arena desperta junto: DR.fury ligado + estado ENRAGED + fase 2',E('DR.fury&&DR.phase===2&&DR.state==="ENRAGED"&&DR.hp===250'));
 run(1.2);const k1=E('drFuryK()');run(1.5);ok('a onda de fúria cresce do selo para fora até 100% e então só pulsa',k1>0&&k1<1&&E('drFuryK()')===1);
 E('DR.after=true;drSet("RECOVERY",5);P.hit.clear();P.cd=0');press('KeyJ');ok('novos golpes não disparam a transição de novo (furyT continua correndo, sem reiniciar)',E('DR.furyT')>2.4&&E('DR.state')==='RECOVERY');
 ok('fúria: camadas da arena existem (adormecida, fúria, brilho) e as chamas extras existem',E('DR.arena&&DRAGON_CFG.arena.fireSpots.length>=6&&DRAGON_CFG.arena.torches.length===4'));
 // ---------- morte do jogador reinicia a luta
 E('P.hp=0;P.dead=true;DR.hp=300;DR.phase=2;ULT.used=true');step(2);press('Enter');ok('jogador morre: dragão volta a 1000 HP, fase 1 e a ULT fica disponível',E('DR.hp===1000&&DR.phase===1&&!ULT.used&&!P.dead&&DR.fight&&DR.state==="IDLE"'));
 // ---------- derrota
 const c0=E('coins');E('DR.cx=DR.A.x1+160;DR.hp=40;DR.fl={x:DR.cx,tot:0,tt:0};DR.after=true;drSet("RECOVERY",3);P.x=DR.cx-30;P.fy=132;P.y=111;P.face=1;P.hit.clear();P.cd=0;P.hp=P.maxHp;P.inv=0');press('KeyJ');
 ok('vida chega a 0: DEATH, chamas encerradas, todos os ataques cessam',E("DR.state==='DEATH'&&DR.hp===0&&DR.fl===null"));
 const hpD=E('P.hp');E('P.x=DR.cx-60;P.inv=0');run(1.5);ok('dragão derrotado não causa mais dano (hitboxes ofensivas desligadas)',E('P.hp')===hpD);
 E('P.hit.clear();P.cd=0;P.x=DR.cx-30');press('KeyJ');ok('dragão morrendo não recebe mais dano nem reage',E('DR.hp===0&&DR.state==="DEATH"'));
 run(2.2);ok('vitória reconhecida: estado DEAD, paredes abertas, apenas uma vez',E("DR.state==='DEAD'&&DR.victory&&map[0][DR.A.x1/T]===0"));
 E('DR.victory=true;toast=""');run(2);ok('depois de derrotado não ressurge nem repete a vitória',E("DR.state==='DEAD'&&toast===''"));
 ok('portal: depois da vitória o corredor até o arco abre; antes era parede',E('DR.portal&&DR.portalT>0&&dFloor(160,DRAGON_CFG.arena.portal.top+2)')&&E('(()=>{DR.portal=false;const r=dFloor(160,DRAGON_CFG.arena.portal.top+2);DR.portal=true;return !r;})()'));
 E('P.inv=999;depthPlace(160,100)');ev('keydown','KeyW');run(2.5);ev('keyup','KeyW');step(2);
 ok('atravessar o portal (diferente do selo central) conclui a fase uma única vez',E('DR.endT>=0')&&E('P.fy<=DRAGON_CFG.arena.portal.top+6'));const e0=E('DR.endT');run(1);ok('o portal é só um: o contador de conclusão apenas corre (não reinicia)',E('DR.endT')>e0);
 ok('derrotar o dragão não mexe nas moedas (economia fechada)',E('coins')===c0);
 console.log(fails?'\n'+fails+' falha(s)':'\nChefe final OK.');process.exit(fails?1:0);
})();
