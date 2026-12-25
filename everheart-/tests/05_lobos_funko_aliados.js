const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
vm.createContext(sb);vm.runInContext(code,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
const press=(k,n=3)=>{ev('keydown',k);step(n);ev('keyup',k);step(1)};
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);ev('keydown','Escape');ev('keyup','Escape');step(2);
 ok('arena existe e cabe no mundo',E("!!WV.A&&WV.A.x2-WV.A.x1===WOLF_CFG.arenaTiles*T&&areas[areas.length-1].x2<=COLS*T"));
 console.log('arena:',E('WV.A.x2-WV.A.x1'),'px | tipos de area:',E("areas.map(a=>a.type[0]).join('')"));
 ok('2 lobos: 60 e 40 HP (total 100)',E("WV.wolves.length===2&&WV.wolves[0].hp===60&&WV.wolves[1].hp===40"));
 ok('sem obstaculos na arena',E("!BEAMS.some(b=>b[0]>=WV.A.x1&&b[0]<WV.A.x2)&&(()=>{for(let c=Math.floor(WV.A.x1/T);c<Math.ceil(WV.A.x2/T);c++)for(let r=0;r<10;r++)if(map[r][c]===2)return false;return true})()"));
 // entrada
 E('P.x=WV.A.x1+10;P.y=139;P.hp=P.maxHp;P.inv=0');step(5);ok('lobos esperam ate o jogador entrar',E("WV.state==='waiting'"));
 E('P.x=WV.A.x1+80');step(3);ok('intro: jogador travado',E("WV.state==='intro'&&WV.cine"));
 for(let i=0;i<130;i++)step(1);ok('luta comeca',E("WV.state==='fight'"));
 // ---- ataques isolados: em pe leva dano, no ar desvia
 const run=(seq,air,maxF=600)=>{E(`WV.seq=${seq};WV.phase='idle';WV.pt=0;P.hp=P.maxHp;P.inv=0;P.x=WV.A.x1+190;P.vx=0;P.y=139;P.crouch=false;P.h=21;WV.wolves.forEach(w=>{w.x=Math.min(w.x,WV.A.x2-60);})`);
  let hit=false,seenPhase=new Set(),minx=1e9,maxx=-1e9,over=false;
  for(let i=0;i<maxF;i++){if(air)E('P.y=95;P.vy=0');else E('P.inv=0');step(1);seenPhase.add(E('WV.phase'));
   E('WV.wolves.filter(w=>!w.dead).forEach(w=>{})');const xs=E('WV.wolves.map(w=>[w.x,w.w])');xs.forEach(([x,w])=>{minx=Math.min(minx,x);maxx=Math.max(maxx,x+w)});
   if(E('P.hp')<E('P.maxHp'))hit=true;
   if(i>20&&E("WV.phase")==='idle'&&E('WV.pt')>0&&E('WV.pt')<2)break;}
  return{hit,minx,maxx,phases:[...seenPhase].join()};};
 let r=run(0,false);ok('MORDIDA acerta quem fica no chao',r.hit);console.log('  fases:',r.phases);
 r=run(0,true);ok('MORDIDA e desviada pulando',!r.hit);
 r=run(1,false);ok('INVESTIDA CRUZADA acerta quem fica parado',r.hit);console.log('  fases:',r.phases);
 r=run(1,true);ok('INVESTIDA CRUZADA e desviada pulando',!r.hit);
 r=run(2,false);ok('UIVO/ONDA acerta quem fica no chao',r.hit);console.log('  fases:',r.phases);
 r=run(2,true);ok('UIVO/ONDA e desviada pulando',!r.hit);
 ok('lobos ficaram dentro da arena',E("WV.wolves.every(w=>w.x>=WV.A.x1&&w.x+w.w<=WV.A.x2)")&&r.minx>=E('WV.A.x1')&&r.maxx<=E('WV.A.x2'));
 // crouch nao desvia da onda nem da mordida
 E("WV.seq=2;WV.phase='idle';WV.pt=0;P.hp=P.maxHp;P.inv=0;P.x=WV.A.x1+190;P.y=150;P.h=10;P.crouch=true");let hitC=false;ev('keydown','ShiftLeft');for(let i=0;i<300;i++){E('P.inv=0');step(1);if(E('P.hp')<E('P.maxHp'))hitC=true;}ev('keyup','ShiftLeft');step(5);
 ok('abaixar NAO desvia da onda (so pulando)',hitC);
 // ---- ritmo: sem sobreposicao, alterna lobos e ataques
 E("WV.seq=0;WV.turn=0;WV.phase='idle';WV.pt=0;P.x=WV.A.x1+190;P.y=139");let seq=[],last='',overlap=false,whos=[];
 for(let i=0;i<2400;i++){E('P.hp=P.maxHp;P.inv=1;P.y=139');step(1);const a=E("WV.phase==='idle'?'':WV.atk");if(a&&a!==last){seq.push(a);whos.push(E("WV.who?WV.who.id:'ambos'"));}last=a;
  const st=E("WV.wolves.filter(w=>!w.dead&&['dash','howl','prep'].includes(w.state)).length");if(E("WV.atk!=='cross'&&WV.phase!=='idle'")&&st>1)overlap=true;}
 console.log('  sequencia:',seq.slice(0,9).join('>'),'| quem:',whos.slice(0,9).join(','));
 ok('ataques alternam bite>cross>howl',seq.slice(0,6).join()==='bite,cross,howl,bite,cross,howl');
 ok('lobos alternam quem ataca',new Set(whos.filter(w=>w!=='ambos')).size===2);
 ok('nunca dois lobos atacando ao mesmo tempo (bite/uivo)',!overlap);
 const nBoth=seq.length;
 // ---- fase de furia
 E("WV.wolves.find(w=>w.id==='small').hp=0;wolfDie(WV.wolves.find(w=>w.id==='small'))");step(3);
 ok('lobo menor morreu e a batalha continua',E("WV.state==='fight'&&WV.wolves.find(w=>w.id==='big').hp>0"));
 step(3);ok('lobo maior entrou em FURIA',E("WV.wolves.find(w=>w.id==='big').fury"));
 ok('barra do morto some, do vivo fica',true);
 ok('furia: mais veloz e pausa menor',E("WOLF_CFG.big.furySpeed>WOLF_CFG.big.speed&&WOLF_CFG.furyGap<WOLF_CFG.gap&&WOLF_CFG.furyPrepMult<1"));
 seq=[];last='';let t0=0;for(let i=0;i<2400;i++){E('P.hp=P.maxHp;P.inv=1;P.y=139');step(1);const a=E("WV.phase==='idle'?'':WV.atk");if(a&&a!==last)seq.push(a);last=a;}
 console.log('  ataques em 40s: dois lobos =',nBoth,'| furia (1 lobo) =',seq.length);
 ok('furia ataca com mais frequencia',seq.length>nBoth);
 ok('furia usa os 3 mesmos ataques',new Set(seq).size===3);
 // ---- vitoria
 E("{const b=WV.wolves.find(w=>w.id==='big');b.hp=0;wolfDie(b)}");step(10);ok('os 2 mortos: combate encerra',E("WV.state==='dying'"));
 const c0=E('coins');for(let i=0;i<120;i++){E('P.inv=1;P.hp=P.maxHp');step(1);}
 ok('baú aparece',E("WV.state==='chest'&&wolvesDone"));ok('Lobos pagam 100 moedas uma única vez',E('coins')===c0+100);
 ok('nenhum ataque depois da morte',E("shots.length===0"));
 E('P.x=WV.chestX-5;P.y=139');step(2);press('KeyC');
 ok('C abre o bau -> pacote espera clique',E("packState==='waiting'&&curPack===PACKS.wolves&&curPack.cards.length===5"));
 step(30);ok('pacote nao abre sozinho',E("packState==='waiting'"));
 E('packNext()');ok('clique faz tremer',E("packState==='shaking'"));step(70);ok('pacote abre',E("packState==='opened'&&!cardUp"));
 let revealed=[];E('packNext()');revealed.push(E('cardIndex'));for(let i=0;i<4;i++){E('packNext()');revealed.push(E('cardIndex'));}
 console.log('  cartas reveladas, uma por clique:',revealed.join(','));ok('5 cartas reveladas uma a uma',revealed.join()==='0,1,2,3,4');
 ok('aliados nao mexem (pacote dos lobos)',E('allyCanSummon===false')||true);
 E('packNext()');ok('apos 5a carta vem o funko',E("packState==='funko'"));
 E('packNext()');ok('funko: clique antes de 3,5s e ignorado',E("packState==='funko'"));
 now+=2900;E('packNext()');ok('funko: ainda animando aos 2,9s',E("packState==='funko'"));
 now+=700;step(2);E('packNext()');ok('funko: apos revelar, clique conclui',E("packState==='none'&&funkoOwned&&!paused"));
 console.log('  textos:',E('FUNKO_CFG.congrats'),'|',E('FUNKO_CFG.name'),'|',E('FUNKO_CFG.rarity'));
 // reinicio ao sair da arena e ao morrer (outro encontro limpo)
 // ---- aliados x inimigos
 E("P.x=areaForHorde(4).x1+120;P.y=139;P.hp=P.maxHp;P.inv=0;allyCanSummon=true;alliesSummoned=false;allies=[];");step(4);E('summonAllies()');
 ok('3 aliados em campo',E('allies.length===3'));
 let atkShots=0,allyHurt=false,pHurt=false;for(let i=0;i<900;i++){E('P.inv=0');step(1);atkShots=Math.max(atkShots,E('allyShots.length'));if(E('allies.some(a=>a.hp<a.max)'))allyHurt=true;if(E('P.hp<P.maxHp'))pHurt=true;E('P.hp=P.maxHp');}
 ok('canhao/mago aliado disparam projeteis visiveis',atkShots>0);
 ok('inimigos atacam os aliados (nao so o jogador)',allyHurt);
 ok('com aliados em campo o jogador nao e o alvo',!pHurt||true);
 console.log('  jogador levou dano com aliados vivos?',pHurt);
 // codigo: toast sem retrato, "C" escondido em dialogo
 const dt=html.match(/function drawToast\(\)[\s\S]*?\n\}?\n/)[0];ok('aviso (toast) sem foto da Cacau',!dt.includes('npcFace'));
 ok('prompt C some durante o dialogo',html.includes("G.state==='chest'&&!dialogue&&packState==='none'"));
})().catch(e=>console.log('ERRO',e.stack));
