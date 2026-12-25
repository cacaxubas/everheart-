const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const H={keydown:[],keyup:[]};let raf=null,now=1000;
const ctx=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:10}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{} ,set:()=>true});
const cv={getContext:()=>ctx,addEventListener(){}};
const sb={Image:function(){this.src="";this.complete=false;},document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
vm.createContext(sb);vm.runInContext(code,sb);
const ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
const down=c=>ev('keydown',c),up=c=>ev('keyup',c);
const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
const E=s=>vm.runInContext(s,sb);
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
(async()=>{
 await new Promise(r=>setTimeout(r,450));step(3);
 ok('tutorial abre e pausa',E('!!dialogue&&paused'));
 down('Escape');up('Escape');step(2);ok('ESC pula o tutorial',E('!dialogue&&!paused'));
 ok('fim do mapa cabe no chão',E('areas[areas.length-1].x2<=COLS*T'));
 ok('area inicial = tutorial',E("currentArea().type==='tutorial'"));
 step(30);down('ShiftLeft');step(5);ok('abaixa',E('P.crouch'));up('ShiftLeft');step(5);ok('levanta de novo',E('!P.crouch&&P.h===21'));
 down('KeyD');step(120);up('KeyD');ok('anda sem erro',E('P.x>40'));
 E('P.x=areaForHorde(1).x1+30');step(5);ok('horda 2 ativa ao entrar',E('hordeEnemies(1).every(e=>e.active)'));
 E('hordeEnemies(0).forEach(e=>enemyDrop(e))');E('P.x=areas.find(a=>a.type==="shop"&&a.horde===0).x1+40');E('coins=500');step(3);
 down('KeyP');step(3);up('KeyP');ok('P abre a loja',E('shopOpen'));
 down('Digit1');up('Digit1');ok('compra item',E('items.area'));
 down('KeyP');up('KeyP');step(5);ok('P fecha a loja e nao reabre',E('!shopOpen'));
 E('hordeEnemies(1).forEach(e=>enemyDrop(e))');E('P.x=areas.find(a=>a.type==="shop"&&a.horde===1).x1+40');step(3);
 down('KeyP');step(3);up('KeyP');ok('2a loja abre (antes ficava trancada)',E('shopOpen'));down('Escape');up('Escape');step(2);ok('ESC fecha loja',E('!shopOpen'));
 E('P.x=areaForHorde(3).x1+20;P.inv=0');step(2);E('hurt(50,1)');step(2);ok('morre',E('P.dead'));down('Enter');step(3);up('Enter');ok('Enter revive',E('!P.dead&&P.hp===P.maxHp'));
 ok('moedas/itens mantidos ao morrer',E('coins>0&&items.area'));

 // ---- novos testes
 E('P.hp=P.maxHp;P.inv=0;shots.length=0');
 E('P.x=areaForHorde(2).x1+20;P.y=139');step(2);
 for(let i=0;i<500;i++){step(1);E('P.hp=P.maxHp;P.inv=0');}
 const ds=E('hordeEnemies(2).filter(e=>e.type===0).map(e=>Math.round(Math.abs(e.x-P.x)))');
 console.log('distancia dos guerreiros ao jogador apos 8s:',ds.join(','));
 ok('guerreiros chegam perto',ds.every(d=>d<60));
 const xs=E('hordeEnemies(2).map(e=>Math.round(e.x))');console.log('x dos inimigos',xs.join(','));
 ok('nao amontoam',E('hordeEnemies(2).every((a,i,arr)=>arr.every((b,j)=>i===j||Math.abs(a.x-b.x)>=8))'));
 E('P.hp=P.maxHp;P.inv=0;P.vx=0;P.x=areaForHorde(2).x1+100;P.crouch=false;P.h=21;P.y=139;shots.length=0;enemiesList.forEach(e=>{e.cd=99})');
 E("shots.push({x:P.x-6,y:149,vx:60,life:2,dmg:1,type:'mage'})");step(30);ok('tiro machuca em pe',E('P.hp<P.maxHp'));
 E('P.hp=P.maxHp;P.inv=0;shots.length=0;P.vx=0');down('ShiftLeft');step(4);
 E("shots.push({x:P.x-6,y:149,vx:60,life:2,dmg:1.5,type:'cannon'})");step(30);ok('Shift desvia do tiro',E('P.hp===P.maxHp&&P.crouch'));up('ShiftLeft');step(4);
 E('P.x=areas.find(a=>a.type==="shop"&&a.horde===0).x1+60;P.inv=0;P.hp=P.maxHp;P.y=139;P.vx=0');step(2);
 E("hurt(3,1)");ok('area segura nao machuca',E('P.hp===P.maxHp'));
 console.log('alcance da espada (px):',E("P.face=1,P.x,30"));
 

 // ---- obstáculos
 const gates=E('BEAMS.map(b=>({x:b[0],t:areaAt(b[0]).type,bot:b[1]+b[3]}))');
 ok('portoes so em tutorial/transicao/caminho da loja',gates.every(g=>['tutorial','transition','shopPath'].includes(g.t)));
 ok('portoes vao ate o topo e 10px acima do chao',E('BEAMS.every(b=>b[1]<=0&&b[1]+b[3]===150)'));
 const jb=E("(()=>{const r=[];for(let c=0;c<COLS;c++)if(map[9][c]===2)r.push(c*T);return r})()");
 const jt=jb.map(x=>E('areaAt('+x+').type'));
 ok('blocos de pulo nunca na loja/gromp/final',jt.every(t=>['tutorial','combat','transition','shopPath','door','dragon'].includes(t)));
 const all=[...jb,...gates.map(g=>g.x)].sort((a,b)=>a-b);let md=1e9;for(let i=1;i<all.length;i++)md=Math.min(md,all[i]-all[i-1]);
 console.log('menor distancia entre obstaculos (px):',md);ok('obstaculos nao se sobrepoem (>=48px)',md>=48);
 const g0=E('BEAMS[0][0]');
 E('P.hp=P.maxHp;P.inv=0;P.crouch=false;P.h=21;P.x='+(g0-50)+';P.y=139;P.vx=0');step(3);
 down('KeyD');step(160);up('KeyD');ok('em pe NAO passa pelo portao',E('P.x+P.w<='+g0+'+1'));
 E('P.x='+(g0-50)+';P.y=139;P.vx=0');down('ShiftLeft');step(5);down('KeyD');step(260);up('KeyD');up('ShiftLeft');ok('abaixado passa pelo portao',E('P.x>'+(g0+20)));
 step(20);
 E('P.crouch=false;P.h=21;P.x=40;P.y=139;P.vx=0');step(3);down('KeyD');step(200);ok('bloco de pulo barra quem so anda',E('P.x<96'));
 down('Space');step(12);up('Space');step(50);ok('pulando passa pelo bloco',E('P.x>112'));up('KeyD');
 // Shift: sem ataque e guerreiro erra
 E('P.crouch=false;P.h=21;P.x=areaForHorde(2).x1+100;P.y=139;P.vx=0;P.inv=0;P.hp=P.maxHp;P.atk=0;P.cd=0');down('ShiftLeft');step(5);down('KeyJ');step(2);up('KeyJ');ok('Shift nao deixa atacar',E('P.atk<=0'));
 E("enemiesList.forEach(e=>{e.cd=99;e.wind=0});const w=hordeEnemies(2).find(e=>e.type===0);w.x=P.x+22;w.wind=.02;w.hp=w.max;");step(4);ok('guerreiro erra quem esta abaixado',E('P.hp===P.maxHp'));
 console.log('mundo:',E('areas.length'),'areas, fim em',E('areas[areas.length-1].x2'),'px');
})().catch(e=>console.log('ERRO',e.message));
