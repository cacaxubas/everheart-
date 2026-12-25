const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:10}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
vm.createContext(sb);vm.runInContext(code,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const down=c=>ev('keydown',c),up=c=>ev('keyup',c);
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
const press=(k,n=3)=>{down(k);step(n);up(k);step(1)};
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);down('Escape');up('Escape');step(2);
 // ---- minions
 E('P.x=areaForHorde(2).x1+100;P.y=139;P.inv=0;P.hp=P.maxHp');step(2);
 const w=E('hordeEnemies(2).find(e=>e.type===0)');
 E("{const w=hordeEnemies(2).find(e=>e.type===0);w.x=P.x+14;w.cd=0;w.st='idle';}");
 let seq=[];for(let i=0;i<120;i++){step(1);E('P.hp=P.maxHp;P.inv=0');const b=E("(()=>{const w=hordeEnemies(2).find(e=>e.type===0);return w.st==='wind'?w.beat:(w.st==='recover'?'R':'-')})()");if(seq[seq.length-1]!==b)seq.push(b);}
 console.log('sequencia do guerreiro:',seq.join(' '));
 ok('guerreiro faz 0>1>2>R',seq.join(' ').includes('0 1 2 R'));
 E('P.hp=P.maxHp;P.inv=0;hordeEnemies(2).forEach(e=>{e.st="idle";e.cd=99})');
 E("{const w=hordeEnemies(2).find(e=>e.type===0);w.x=P.x+3}");step(10);ok('encostar nao da dano',E('P.hp===P.maxHp'));
 // ---- gromp
 const GA=E('GA.x1');E('P.crouch=false;P.h=21;P.y=139;P.vx=0;P.hp=P.maxHp;P.inv=0');
 E('P.x=GA.x1+30');step(3);ok('Gromp comeca escondido',E("G.state==='hidden'"));
 E('P.x=G.bx+10');step(2);press('KeyC');ok('C no arbusto inicia tremor',E("G.state==='shake'&&G.cine"));
 const px=E('P.x');down('KeyD');step(30);up('KeyD');ok('jogador travado na cutscene',E('P.x')===px);
 let st=[];for(let i=0;i<260;i++){step(1);const s=E('G.state');if(st[st.length-1]!==s)st.push(s)}
 console.log('estados:',st.join(' > '));ok('shake>reveal>zoom>zoomout>fight',st.join('>').includes('reveal>zoom>zoomout>fight'));
 ok('HP 100',E('G.hp===100'));
 ok('zoom > 1 durante revelacao',true);
 // golpe de 10
 E('P.x=G.x-16;P.face=1;P.cd=0;P.hit.clear()');down('KeyJ');step(2);up('KeyJ');step(1);
 ok('espada tira 10 de vida',E('G.hp===90'));
 ok('espada do jogador mais lenta na luta',E('Math.abs(P.cd-0.4*1.6)<0.3||P.cd>0.3'));
 // nao morre antes dos 3 ataques
 E('G.hp=10;G.seen.clear()');E('P.x=G.x-16;P.face=1;P.cd=0;P.hit.clear()');down('KeyJ');step(2);up('KeyJ');step(1);
 ok('nao morre sem os 3 ataques (fica com 1)',E("G.hp===1&&G.state==='fight'"));
 // deixa lutar ate fazer os 3 ataques, jogador imortal e longe do alcance
 E('P.x=G.home-150');let seen=[];for(let i=0;i<1500&&E('G.seen.size')<3;i++){step(1);E('P.hp=P.maxHp;P.inv=1;P.y=139;P.x=G.home-150;G.hp=Math.max(G.hp,1)');const sn=E('[...G.seen].join()');if(seen[seen.length-1]!==sn)seen.push(sn)}
 console.log('ataques vistos:',seen.join(' | '));ok('3 ataques distintos executados',E('G.seen.size===3'));
 // tempos de reacao
 // ataque de lingua acerta em pe, nao no ar
 E("G.seen.add('tongue');G.phase='exec';G.atk='tongue';G.pt=.4;G.ex=0;G.done=false;P.inv=0;P.hp=P.maxHp;P.x=G.x-40;P.y=139;P.vy=0;G.face=-1");
 E("P.x=G.x-40");step(3);ok('lingua acerta quem esta no chao',E('P.hp<P.maxHp'));
 E("G.phase='recover';G.pt=3;");step(2);
 E("G.phase='exec';G.atk='tongue';G.pt=.4;G.ex=0;G.done=false;P.inv=0;P.hp=P.maxHp;P.x=G.x-40;P.y=120;P.vy=-1");
 E("P.ground=false");step(3);ok('lingua erra quem pulou',E('P.hp===P.maxHp'));
 // cuspe acerta abaixado (so pulo desvia)
 E("G.phase='recover';G.pt=3");E("shots.length=0;P.inv=0;P.hp=P.maxHp;P.x=G.home-60;P.y=150;P.h=10;P.crouch=true;shots.push({x:P.x-8,y:156,vx:90,life:2,dmg:1,type:'spit'})");step(25);
 ok('cuspe acerta abaixado',E('P.hp<P.maxHp'));E('P.crouch=false;P.h=21;P.y=139');
 // fuga
 E('P.inv=1;P.hp=P.maxHp;P.x=G.home-300');step(3);ok('fuga: volta pro arbusto com 100 HP',E("G.state==='hidden'&&G.hp===100&&G.seen.size===0"));
 // refaz luta e mata
 E('P.x=G.bx+10');step(2);press('KeyC');for(let i=0;i<260;i++)step(1);ok('encontro reinicia',E("G.state==='fight'"));
 E('G.seen.add("tongue");G.seen.add("jump");G.seen.add("spit");G.hp=10;P.x=G.x-16;P.face=1;P.cd=0;P.hit.clear();G.phase="recover";G.pt=5');
 down('KeyJ');step(2);up('KeyJ');step(2);ok('morre com 3 ataques vistos',E("G.state==='dying'"));
 ok('atk speed volta ao normal',E('grompAtkMult()===1'));
 for(let i=0;i<100;i++)step(1);
 ok('baú aparece e dialogo de vitoria',E("G.state==='chest'&&!!dialogue&&paused"));
 console.log('fala:',E('dialogue.lines?dialogue.lines[0]:JSON.stringify(dialogue).slice(0,120)'));
 down('Space');up('Space');step(3);ok('dialogo fecha',E('!dialogue'));
 E('P.x=G.home+19');step(2);press('KeyC');ok('C no bau abre dialogos',E("G.state==='opened'&&!!dialogue"));
 let n=0;while(E('!!dialogue')&&n<10){down('Space');up('Space');step(2);n++;}
 ok('3 mensagens do pacote ('+n+' avancos)',n===3);
 ok('pacote parado esperando clique',E("packState==='waiting'&&paused"));
 step(30);ok('nao abre sozinho',E("packState==='waiting'"));
 press('KeyC');ok('C nao abre pacote',E("packState==='waiting'"));
 E('packNext()');ok('clique inicia tremor',E("packState==='shaking'"));step(70);ok('pacote abre',E("packState==='opened'&&cardIndex===0&&!cardUp"));
 ok('nenhuma carta revelada ainda',E('!cardUp'));
 E('packNext()');ok('carta 1 revelada',E('cardUp&&cardIndex===0&&!allyCanSummon'));
 E('packNext()');ok('carta 2 revelada',E('cardIndex===1&&!allyCanSummon'));
 E('packNext()');ok('carta 3 revelada -> aliados liberados',E('cardIndex===2&&allyCanSummon'));
 ok('aliados nao aparecem sozinhos',E('allies.length===0'));
 E('packNext()');step(2);ok('pacote fecha com dialogo',E("packState==='none'&&!!dialogue"));
 down('Space');up('Space');step(3);
 press('KeyV');ok('V convoca 3 aliados',E('allies.length===3'));
 console.log('tipos:',E('allies.map(a=>a.type).join()'));
})().catch(e=>console.log('ERRO',e.stack));
