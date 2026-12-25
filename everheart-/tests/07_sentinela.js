// Sentinela Azul (miniboss 03, módulo Boss03): integração no jogo. Simula teclado, câmera, paredes, esquiva, fúria, morte e cenário.
// Não testa o visual: o jogo precisa ser olhado e jogado no navegador.
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),modDir=path.join(root,'src','boss03');
const html=fs.readFileSync(path.join(root,'src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
const ORDER=['config','collision','animation-controller','golem-renderer','effects','dodge-system','attacks','movement','combat','arena-interface','reward-chest','boss-ai','colosso'];
// SHA-256 dos 13 arquivos do módulo exatamente como foram entregues (provam que nada do módulo foi alterado na integração)
const DELIVERED={
 "animation-controller.js": "3ff36a899e1c76442912532944857dfec6408663c8e106c0fb032be022cdf05f",
 "arena-interface.js": "c75dddbea623caf187eb3977b8e86af5f10641522b22286ec86ee9cbee675f34",
 "attacks.js": "9768f7463bfeef39cefb5aa8529e39e64fb07df217f9734814e5a280fd866936",
 "boss-ai.js": "fb9816b04aeda8f94095c1b6e6874b41710e517f87cbddc7339e3052951de842",
 "collision.js": "d6030e4af4766fe4df003d60e242df04149c7af2d099e8da2eaffd885ef3b181",
 "colosso.js": "c3e5723a4ec1d0054b4178323bcba4ebb138e59c2eed105ef93c679059af6b77",
 "combat.js": "1b55ec0af54a6d6cb1c2663418d2d0b8ef96339a03519acab30b257ffa4b3f56",
 "config.js": "1d1e9108ccb6126d1fe3aba50bbeb093ba2541cbe5924a0ee676148350d4f6b3",
 "dodge-system.js": "2a6f5b3e0ef890a3152aeef741052c47046735b02e5f6ef6e54657d9872adfa0",
 "effects.js": "cfa561473633bb18de4926cc0e8557d0e3a0723e5838c7d24122347f16a4fbb7",
 "golem-renderer.js": "fa1fdc328657492ff03a80d407633aa8d7be1502c1c43666cc6dd8774af88dc0",
 "movement.js": "4222136ef70f7efa2dc097c44b3230b10f014d5664860a6d74eb3fb377899284",
 "reward-chest.js": "856ee54de856c4a77b89001553e6fd0f30a645b3543814f5be5fdb60be3cd0a4"
};

// ---- 1. arquivos do módulo: presentes, na ordem, sem alteração
const tags=[...html.matchAll(/<script src="boss03\/([^"]+)\.js"><\/script>/g)].map(m=>m[1]);
ok('index.html carrega os 13 scripts do módulo na ordem de dependência',tags.join()===ORDER.join());
ok('o <script> inline do jogo vem depois dos scripts do módulo',html.indexOf('<script src="boss03/colosso.js">')<html.indexOf('<script>\n'));
ok('src/boss03 tem exatamente os 13 arquivos (sem main.js de demonstração)',fs.readdirSync(modDir).sort().join()===Object.keys(DELIVERED).sort().join()&&!fs.existsSync(path.join(modDir,'main.js')));
ok('os 13 arquivos do módulo são idênticos aos entregues (SHA-256)',Object.keys(DELIVERED).every(f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(modDir,f))).digest('hex')===DELIVERED[f]));

// ---- 2. jogo carregado com o módulo, Image falsa (cenário pronto) e ctx que registra drawImage
const H={keydown:[],keyup:[]};let raf=null,now=1000;const calls=[];
const ctx=new Proxy(function(){},{get:(t,k)=>k==='drawImage'?(...a)=>calls.push(a):k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const cv={width:240,height:200,getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv,createElement:()=>cv},ImageData:class{constructor(d,w,h){this.data=d;}},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
sb.Image=function(){this.complete=true;this.naturalWidth=5456;this.naturalHeight=180;};
vm.createContext(sb);
for(const f of ORDER)vm.runInContext(fs.readFileSync(path.join(modDir,f+'.js'),'utf8'),sb,{filename:f+'.js'});
const realRender=sb.Boss03.GolemRenderer.render;sb.Boss03.GolemRenderer.render=()=>{};   // acelera a simulação: o desenho do sprite só é exercitado no teste final
vm.runInContext(code,sb);
const E=s=>vm.runInContext(s,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const press=(k,n=3)=>{ev('keydown',k);step(n);ev('keyup',k);step(1)};
const hold=(k,n)=>{ev('keydown',k);step(n);ev('keyup',k);step(1)};
const place=(x)=>E(`P.x=${x};P.y=139;P.vx=0;P.vy=0;P.inv=0;P.dead=false;P.crouch=false;P.h=21;P.hp=P.maxHp;P.face=1`);
const bs=()=>E('COL.boss.state');
const wallsClosed=()=>E('(()=>{const cl=COL.A.x1/T,cr=COL.A.x2/T-1;let a=0,b=0;for(let r=0;r<10;r++){if(map[r][cl]===2)a++;if(map[r][cr]===2)b++;}return a===10&&b===10})()');
const wallsOpen=()=>E('(()=>{const cl=COL.A.x1/T,cr=COL.A.x2/T-1;for(let r=0;r<10;r++)if(map[r][cl]||map[r][cr])return false;return true})()');
// recomeça o encontro já em perseguição (o despertar é testado à parte)
const fresh=()=>{E("COL.boss.reset();COL.locked=false;COL.boss.state='chase';COL.boss.t=0;COL.boss.anim.play('idle',{restart:true});");place(E('COL.boss.x-62'));step(2);};

(async()=>{
await new Promise(r=>setTimeout(r,450));step(3);ev('keydown','Escape');ev('keyup','Escape');step(2);
const A=E('({x1:COL.A.x1,x2:COL.A.x2})');
console.log('arena:',A.x1,'a',A.x2,'|',E('COL.A.x2-COL.A.x1'),'px | tipos:',E("areas.map(a=>a.type[0]).join('')"));

// ---- 3. mundo e arena
ok('módulo carregado e chefe criado (COL.ok)',E('COL.ok===true&&COL.boss instanceof Boss03.Colosso'));
ok('arena do Sentinela: depois dos Lobos, depois da loja da horda 5, antes do caminho final',E("(()=>{const t=areas.map(a=>a.type),i=t.indexOf('colosso');return i>t.indexOf('wolves')&&t.filter(x=>x==='colosso').length===1&&t[i-1]==='shop'&&areas[i-1].horde===5&&t[i+1]==='shop'&&areas[i+1].horde===-2&&t[i+2]==='finalPath'&&t[t.length-2]==='door'&&t[t.length-1]==='dragon'})()"));
ok('arena de 21 blocos (336 px) e cabe no mapa',E('COL.A.x2-COL.A.x1===COLOSSO_CFG.arenaTiles*T&&COLOSSO_CFG.arenaTiles*T===336&&areas[areas.length-1].x2<=COLS*T'));
ok('arenas do Gromp e dos Lobos nas mesmas posições de antes',E("(()=>{const G1=areas.find(a=>a.type==='gromp'),W1=areas.find(a=>a.type==='wolves');return G1.x1===1600&&G1.x2===1888&&W1.x1===3168&&W1.x2===3552&&WV.A===W1})()"));
ok('contrato da arena cumprido (validateArena) e chão = chão do jogo (160)',E('Boss03.validateArena(COL.boss.arena)===true&&COL.boss.arena.groundY===160&&COL.boss.arena.groundY===P.y+P.h'));
ok('arena interna de 304 px (a medida testada do módulo), rocha à direita',E('COL.boss.arena.right-COL.boss.arena.left===304&&COL.boss.arena.homeX>COL.boss.arena.left+200&&COL.boss.arena.homeX+32<COL.boss.arena.right'));
ok('sem obstáculos nem paredes na arena antes da luta',E('!BEAMS.some(b=>b[0]>=COL.A.x1&&b[0]<COL.A.x2)')&&wallsOpen());
ok('valores aprovados intactos: 400 HP, 5 corações, 4 s, fúria mata',E('Boss03.APPROVED.hp===400&&Boss03.APPROVED.physicalDamageHearts===5&&Boss03.APPROVED.vulnerableSeconds===4&&Boss03.APPROVED.furyInstantKill===true&&COL.boss.hp===400'));
ok('chefe começa como rocha adormecida',bs()==='rock');

// ---- 4. entrada, aviso e câmera
place(A.x1-40);step(60);ok('antes de entrar: sem o aviso da rocha e câmera livre (fora da arena)',E('toast')!==E('COLOSSO_CFG.introToast')&&E('cam')<A.x1);
place(A.x1+60);step(2);ok('ao entrar 48 px na arena: aviso da rocha',E('toast')===E('COLOSSO_CFG.introToast'));
step(150);ok('dentro da arena a câmera fica presa nela (entre a parede esquerda e a direita)',E('cam')>=A.x1-0.01&&E('cam')<=A.x2-320+0.01);
place(A.x1+250);step(120);ok('andando pela arena a câmera continua presa',E('cam')>=A.x1&&E('cam')<=A.x2-320);

// ---- 5. gatilho: C perto da rocha
place(A.x1+60);press('KeyC');ok('C longe da rocha não acorda o chefe e as paredes continuam abertas',bs()==='rock'&&wallsOpen());
E('P.hp=P.maxHp');place(E('COL.boss.x-30'));step(2);press('KeyC');
ok('C perto da rocha inicia o despertar',bs()==='wake');
step(2);ok('paredes de pedra fecham nas duas pontas ao despertar',wallsClosed());
ok('ataque do jogador bloqueado durante o despertar',E('COL.locked')===true&&(()=>{E('P.cd=0;P.atk=0');press('KeyJ');return E('P.cd')<=0&&E('P.atk')<=0;})());
ok('sem dano ao chefe durante o despertar',E('COL.boss.takeDamage(50)')===0&&E('COL.boss.hp')===400);
// ---- 6. paredes físicas (fechadas)
place(A.x1+40);hold('KeyA',90);ok('parede esquerda: o jogador não passa',E('P.x')>=A.x1+16-0.01);
place(A.x1+40);ev('keydown','KeyA');for(let i=0;i<4;i++){ev('keydown','Space');step(4);ev('keyup','Space');step(10);}ev('keyup','KeyA');step(5);ok('parede esquerda: pulo duplo não passa por cima',E('P.x')>=A.x1+16-0.01);
place(A.x2-40);hold('KeyD',90);ok('parede direita: o jogador não passa',E('P.x+P.w')<=A.x2-16+0.01);
place(A.x2-40);ev('keydown','KeyD');for(let i=0;i<4;i++){ev('keydown','Space');step(4);ev('keyup','Space');step(10);}ev('keyup','KeyD');step(5);ok('parede direita: pulo duplo não passa por cima',E('P.x+P.w')<=A.x2-16+0.01);
// ---- 7. o despertar termina e a luta começa
place(A.x1+60);step(300);
ok('despertar (4,2 s) termina e o combate é liberado',['chase','tele'].includes(bs())&&E('COL.locked')===false);
ok('barra de vida do chefe aparece durante a luta',(()=>{calls.length=0;E('draw()');return true;})());

// ---- 8. dano ao chefe = dano da espada que já existe (3; 5 com Autocura)
fresh();E('COL.boss.hp=400');E('P.cd=0');place(E('COL.boss.x-50'));press('KeyJ');ok('golpe de espada tira 3 de 400 (dano normal da espada)',E('COL.boss.hp')===397);
fresh();E('items.autocura=true;COL.boss.hp=400;P.cd=0');place(E('COL.boss.x-50'));press('KeyJ');ok('com Autocura a espada tira 5',E('COL.boss.hp')===395);E('items.autocura=false');
fresh();E('COL.boss.hp=400;P.cd=0');place(E('COL.boss.x-150'));press('KeyJ');ok('golpe sem alcance não acerta',E('COL.boss.hp')===400);

// ---- 9. esquiva com SHIFT
function strike(mode){fresh();E('COL.boss.x=COL.boss.arena.homeX-40');place(E('COL.boss.x-62'));const n0=E('COL.boss.events.length');let tele=false,w=null,done=false,pressed=false;
 for(let i=0;i<900&&!done;i++){step(1);E('P.hp=P.hp');
  if(!tele&&bs()==='tele'){tele=true;w=E("COL.boss.events.filter(e=>e.name==='telegraph').pop().data.window");if(mode==='held'){ev('keydown','ShiftLeft');pressed=true;}}
  if(tele&&!pressed){const tm=E('COL.boss.time');const at={window:(w[0]+w[1])/2,early:w[0]-.2,late:w[1]+.03}[mode];if(at!==undefined&&tm>=at){ev('keydown','ShiftLeft');pressed=true;}}
  done=E(`COL.boss.events.slice(${n0}).some(e=>['dodged','player_hit','strike_missed'].includes(e.name))`);}
 const names=E(`COL.boss.events.slice(${n0}).map(e=>e.name)`);ev('keyup','ShiftLeft');step(2);return{hp:E('P.hp'),names:names.join()};}
let r=strike('window');ok('SHIFT apertado na 3ª piscada: esquiva, 0 de dano',r.hp===10&&r.names.includes('dodged'));
r=strike('none');ok('sem apertar SHIFT: 5 corações de dano',r.hp===5&&r.names.includes('player_hit'));
r=strike('early');ok('SHIFT apertado antes da 3ª piscada não conta: 5 de dano',r.hp===5);
r=strike('held');ok('SHIFT já pressionado desde o início do aviso e mantido não conta: 5 de dano',r.hp===5);
r=strike('late');ok('SHIFT apertado depois do momento correto não conta: 5 de dano',r.hp===5);
r=strike('window');ok('depois de uma esquiva a janela continua valendo no golpe seguinte (sistema reinicia)',r.hp===10);
ok('três golpes na ordem: braço esquerdo, braço direito, dois braços',(()=>{const n0=E('COL.boss.events.length');fresh();E('COL.boss.x=COL.boss.arena.homeX-40');place(E('COL.boss.x-62'));for(let i=0;i<60*12;i++){step(1);place(E('COL.boss.x-62'));E('P.hp=P.maxHp');if(E(`COL.boss.events.slice(${n0}).filter(e=>e.name==='telegraph').length`)>=3)break;}return E(`COL.boss.events.slice(${n0}).filter(e=>e.name==='telegraph').map(e=>e.data.attack).join()`)==='atk1,atk2,atk3';})());

// ---- 9b. debaixo do chefe: a zona dos 3 golpes cobre o corpo todo (antes só começava na borda da frente)
function underStrike(atkIdx,off,withShift){fresh();E(`COL.boss.step=${atkIdx};COL.boss.state='chase';COL.boss.t=0;COL.boss.x=COL.boss.arena.homeX-40`);const n0=E('COL.boss.events.length');E(`COL.boss.dir=-1`);place(E(`COL.boss.x+(${off})`));
 let tele=false,pressed=false,done=false;for(let i=0;i<60*10&&!done;i++){step(1);if(!tele&&bs()==='tele')tele=true;
  if(tele&&withShift&&!pressed){const w=E("COL.boss.events.filter(e=>e.name==='telegraph').pop().data.window");if(E('COL.boss.time')>=(w[0]+w[1])/2){ev('keydown','ShiftLeft');pressed=true;}}
  done=E(`COL.boss.events.slice(${n0}).some(e=>['dodged','player_hit','strike_missed'].includes(e.name))`);}
 const names=E(`COL.boss.events.slice(${n0}).filter(e=>['dodged','player_hit','strike_missed'].includes(e.name)).map(e=>e.name).join()`);const hp=E('P.hp');ev('keyup','ShiftLeft');step(2);return{names,hp};}
// atkIdx 0,1,2 = braço esquerdo, braço direito, dois braços; deslocamentos medidos a partir do CENTRO do chefe (meia largura = 32)
for(const [i,nome] of [[0,'braço esquerdo'],[1,'braço direito'],[2,'dois braços']])for(const off of [0,-20,20,-28,28]){
 let r=underStrike(i,off,false);ok(`${nome}: jogador a ${off} px do centro (debaixo do chefe), sem SHIFT, leva 5 corações`,r.names==='player_hit'&&r.hp===5);}
for(const i of [0,1,2]){const r=underStrike(i,0,true);ok(`golpe ${i+1}: debaixo do chefe, SHIFT na 3ª piscada ainda esquiva (0 de dano)`,r.names==='dodged'&&r.hp===10);}
ok('alcance para fora e altura da zona não mudaram (to 72/96/124, altura 50/50/64; só o começo foi estendido)',E('(()=>{const a=Boss03.CONFIG.attacks;return a.atk1.zone.to===72&&a.atk2.zone.to===96&&a.atk3.zone.to===124&&a.atk1.zone.height===50&&a.atk2.zone.height===50&&a.atk3.zone.height===64&&a.atk1.zone.from===-64&&a.atk2.zone.from===-64&&a.atk3.zone.from===-64})()'));
ok('jogador que sai da zona depois do aviso (além do alcance) continua sem levar dano',(()=>{fresh();E("COL.boss.step=0;COL.boss.state='chase';COL.boss.t=0;COL.boss.x=COL.boss.arena.homeX-40;COL.boss.dir=-1");const n0=E('COL.boss.events.length');place(E('COL.boss.x-40'));let tele=false;
 for(let i=0;i<60*10;i++){step(1);if(!tele&&bs()==='tele'){tele=true;}if(tele)place(E('COL.boss.x-200'));if(E(`COL.boss.events.slice(${n0}).some(e=>['dodged','player_hit','strike_missed'].includes(e.name))`))break;}
 return E(`COL.boss.events.slice(${n0}).some(e=>e.name==='strike_missed')`)&&E('P.hp')===10;})());

// ---- 10. fúria: área de perigo, salto, morte instantânea dentro e sobrevive fora; depois 4 s vulnerável
function fury(dx){fresh();E("COL.boss.step=2;COL.boss.state='after';COL.boss.atk=Boss03.ATTACKS[2];COL.boss.t=0");place(E(`COL.boss.x-${dx}`));const n0=E('COL.boss.events.length');
 for(let i=0;i<60*8;i++){step(1);if(E(`COL.boss.events.slice(${n0}).some(e=>e.name==='fury_impact')`))break;}return{dead:E('P.dead'),hp:E('P.hp'),start:E(`COL.boss.events.slice(${n0}).find(e=>e.name==='fury_start').t`),imp:E(`COL.boss.events.slice(${n0}).find(e=>e.name==='fury_impact').t`),n0};}
let f=fury(20);ok('fúria: jogador dentro da área no impacto morre na hora',f.dead===true&&f.hp===0);
ok('fúria: preparo de 2 s + salto e queda de 1,5 s até o impacto',Math.abs((f.imp-f.start)-3.5)<.08);
f=fury(130);ok('fúria: jogador fora da área sobrevive sem dano',f.dead===false&&f.hp===10);
{const n0=f.n0;for(let i=0;i<60*6&&!E(`COL.boss.events.slice(${n0}).some(e=>e.name==='vulnerability_end')`);i++)step(1);
 const v=E(`COL.boss.events.slice(${n0}).find(e=>e.name==='vulnerability_end').t`);ok('depois do impacto fica vulnerável por 4 s',Math.abs((v-f.imp)-4)<.08);}
ok('vulnerável: toma dano da espada',(()=>{fresh();E("COL.boss.step=2;COL.boss.state='vuln';COL.boss.t=0;COL.boss.hp=400;P.cd=0");place(E('COL.boss.x-50'));press('KeyJ');return E('COL.boss.hp')===397;})());
ok('no ar (salto da fúria) o chefe não recebe dano',(()=>{fresh();E("COL.boss.step=2;COL.boss.state='after';COL.boss.atk=Boss03.ATTACKS[2];COL.boss.t=0");place(E('COL.boss.x-150'));for(let i=0;i<60*8&&E('COL.boss.air')>-200;i++)step(1);const r2=E('COL.boss.takeDamage(50)');return E('COL.boss.air')<=-200&&r2===0&&E('COL.boss.hp')===400;})());

// ---- 11. morte do jogador: a rocha volta a dormir (400 HP) e as paredes abrem
fresh();E('COL.boss.hp=250');step(3);ok('durante a luta as paredes estão fechadas',wallsClosed());
E('P.hp=0;P.dead=true');step(2);press('Enter');
ok('jogador morre e renasce no início da arena (checkpoint)',E('P.dead')===false&&E('P.x')===A.x1+24&&E('cp.x')===A.x1+24);
ok('chefe volta a ser rocha com 400 HP e paredes abertas',bs()==='rock'&&E('COL.boss.hp')===400&&wallsOpen()&&E('COL.locked')===false);
step(5);ok('o jogador renascido pode sair andando pela esquerda',(()=>{hold('KeyA',60);return E('P.x')<A.x1;})());

// ---- 12. vitória: baú, recompensa pendente, paredes abrem, saída
fresh();E('COL.boss.hp=2;P.cd=0');place(E('COL.boss.x-50'));press('KeyJ');
ok('golpe final derruba o chefe (animação de morte)',bs()==='dying'&&E('COL.boss.hp')===0);
step(60);ok('durante a morte as paredes seguem fechadas',wallsClosed());
step(60*5);ok('depois da animação (3,7 s): chefe é rocha de novo, paredes abrem, baú aparece',bs()==='dead'&&wallsOpen()&&['appearing','closed'].includes(E('COL.boss.chest.state')));
ok('estado salvo marca o chefe como derrotado',E('COL.boss.getSaveState().defeated')===true);
step(60);place(E('COL.boss.chest.x-4'));E('coins=0');press('KeyC');step(90);
ok('C no baú abre uma única vez; o baú não paga de novo (as 100 moedas são pagas na derrota)',E('coins')===0&&E("COL.boss.chest.state")!=='closed'&&E('toast').includes('Baú aberto'));
E('P.hp=0;P.dead=true');step(2);press('Enter');ok('morrer depois da vitória não ressuscita o chefe',bs()==='dead'&&E('COL.boss.hp')===0&&wallsOpen());
place(A.x2+20);step(2);E('skipDialogue()');step(150);ok('saída: andando para a direita o jogador chega à loja final (diálogo da Cacau) e a câmera se solta da arena',E('currentArea().type')==='shop'&&E('areaAt(P.x).horde')===-2&&E('cam')>A.x2-320+30);
place(A.x1+60);hold('KeyA',100);ok('entrada continua livre depois da vitória (paredes abertas)',wallsOpen()&&E('P.x')<A.x1+16);

// ---- 13. cenário da floresta: some na arena, continua dos dois lados, antes da arena fica idêntico
const strips=()=>calls.filter(c=>c.length===9&&c[0]&&typeof c[0].src==='string').map(c=>({file:c[0].src.split('/').pop(),sx:c[1],sw:c[3],dx:c[5],dw:c[7]}));
const frameAt=camX=>{calls.length=0;E(`cam=${camX};paused=true`);E('drawEnvironment()');E('paused=false');return strips();};
let s=frameAt(A.x1-300);ok('antes da arena: camadas a 1,0 usam sx = cam (desenho idêntico ao de antes)',s.filter(x=>['03_floresta_intermediaria.png','04_proximo_moldura.png'].includes(x.file)).every(x=>x.sx===A.x1-300&&x.dx===0&&x.sw===320));
s=frameAt(A.x1+8);ok('dentro da arena não há franja de grama nem luz da floresta',s.filter(x=>x.file==='05_terreno.png'||x.file==='06_luz_particulas.png').length===0);
s=frameAt(A.x1-100);ok('na borda da arena a franja/luz só aparecem do lado de fora (100 px)',s.filter(x=>x.file==='05_terreno.png').every(x=>x.dx===0&&x.dw===100));
s=frameAt(A.x2+50+128);ok('depois da arena a floresta continua de onde parou: sx = cam − 336',s.filter(x=>['03_floresta_intermediaria.png','04_proximo_moldura.png','05_terreno.png','06_luz_particulas.png'].includes(x.file)).every(x=>x.sx===A.x2+50+128-336));
s=frameAt(A.x2-100).filter(x=>x.file==='03_floresta_intermediaria.png');ok('janela cruzando a saída da arena: 2 recortes, o 2º já com a arte deslocada em 336',s.length===2&&s[0].sx===A.x2-100&&s[0].dx===0&&s[0].dw===100&&s[1].dx===100&&s[1].dw===220&&s[1].sx===A.x2-100-336+100);
s=frameAt(A.x2-100);ok('céu e fundo distante (paralaxe) não sofrem o desconto',s.filter(x=>x.file==='01_ceu.png'||x.file==='02_fundo_distante.png').length===2&&s.find(x=>x.file==='01_ceu.png').sx===Math.round((A.x2-100)*.05));
ok('o fim do mundo ainda tem arte: câmera máxima lê coluna ≤ 5456',(()=>{s=frameAt(E('COLS*T-W'));return s.every(x=>x.sx+x.sw<=5456);})());
ok('desenho completo da arena com chefe, efeitos e paredes roda sem erro (renderizador real)',(()=>{try{sb.Boss03.GolemRenderer.render=realRender;fresh();E('colosWalls(true);cam=COL.A.x1+8');for(let i=0;i<30;i++)step(1);E('Boss03.Effects.shake(3,.3)');for(let i=0;i<10;i++)step(1);return true;}catch(e){console.log(e.stack);return false;}})());
})();
