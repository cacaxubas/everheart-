// Personagem (cavaleiro azul e prata, olhos castanhos, cabelo cacheado): só aparência. Confere que hitbox/física não mudaram,
// que todos os estados desenham sem erro (com e sem a tela auxiliar do contorno) e que as transições são suaves.
// Não testa o visual: o jogo precisa ser olhado no navegador.
const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
function boot(withOffscreen){
  const H={keydown:[],keyup:[]};let raf=null,now=1000;const calls=[];
  const ctx=new Proxy(function(){},{get:(t,k)=>k==='drawImage'?(...a)=>calls.push(a):k==='measureText'?()=>({width:40}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
  const cv={width:96,height:72,getContext:()=>ctx,addEventListener(){}};
  const doc={getElementById:()=>cv};if(withOffscreen)doc.createElement=()=>({width:0,height:0,getContext:()=>ctx});
  const sb={Image:function(){this.src="";this.complete=false;},document:doc,addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout,window:{},Math,Set,Array,Number,Object,console};
  vm.createContext(sb);vm.runInContext(code,sb);
  const E=s=>vm.runInContext(s,sb),ev=(t,c)=>H[t].forEach(f=>f({code:c,repeat:false,preventDefault(){}}));
  const step=n=>{for(let i=0;i<n;i++){now+=16.7;const f=raf;raf=null;f(now)}};
  return{E,ev,step,calls};
}
(async()=>{
const {E,ev,step}=boot(true);
await new Promise(r=>setTimeout(r,450));step(3);ev('keydown','Escape');ev('keyup','Escape');step(2);
const place=x=>E(`P.x=${x};P.y=139;P.vx=0;P.vy=0;P.inv=99;P.hp=P.maxHp;P.dead=false;P.crouch=false;P.h=21;P.sl=0;P.face=1`);
const hold=(k,n)=>{ev('keydown',k);step(n);ev('keyup',k);step(1)};

// ---- 1. hitbox, física e controles intactos
ok('hitbox do jogador agora é 10x21 (altura do desenho)',E('P.w===10&&P.h===21'));
place(110);step(30);ok('parado no chão: pés na linha do chão (y+h = 160)',E('P.ground&&P.y+P.h===160'));
ev('keydown','Space');step(3);ok('pulo continua com a mesma força (vy inicial perto de -255)',E('P.vy<-190&&P.vy>-256'));ev('keyup','Space');
step(80);place(5350);step(5);ev('keydown','KeyD');step(60);ok('velocidade máxima de corrida continua 95 px/s',E('Math.abs(P.vx)<=95.01&&Math.abs(P.vx)>90'));ev('keyup','KeyD');step(20);
step(40);place(110);step(5);ev('keydown','ShiftLeft');step(6);ok('abaixar reduz a hitbox para 10 de altura (cabe sob o portão de 10 px)',E('P.crouch&&P.h===10'));ev('keyup','ShiftLeft');step(10);
ok('desenho não altera o estado do jogador (x, y, hp)',(()=>{place(110);step(10);const a=E('[P.x,P.y,P.hp,P.vx,P.vy]').join();E('drawPlayer();drawPlayer()');return E('[P.x,P.y,P.hp,P.vx,P.vy]').join()===a;})());

// ---- 2. aparência: olhos castanhos, cabelo escuro, tabardo azul, armadura prata
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const C=E('KN_C');
const brown=(h,min)=>{const [r,g,b]=hex(h);return r>g&&g>b&&r-b>=min;};
ok('olhos castanhos (miolo e brilho em marrom vivo, cílios em marrom escuro; nunca verde/azul)',brown(C.eye,60)&&brown(C.eyeL,60)&&brown(C.eyeD,10));
const lum=h=>{const [r,g,b]=hex(h);return(.299*r+.587*g+.114*b)/255;};
ok('pele negra: tons de marrom escuro (luminância < 0.42 na pele, < 0.3 na sombra)',brown(C.skin,25)&&brown(C.skinD,15)&&lum(C.skin)<.42&&lum(C.skinD)<.3&&lum(C.skinL)<.5);
ok('espada em pixel art entregue pelo usuário: sprite 28x27 com 27 linhas, 12 cores, ponta e cabo nos cantos opostos',E('KN_SW.rows.length===27&&KN_SW.rows.every(r=>r.length===28)&&KN_SW.cols.length===12')&&E('KN_SW.rows[0].slice(-2)!==".."&&KN_SW.rows[26].slice(0,2)!==".."'));
ok('sprite da espada é criado na tela auxiliar (e cai no desenho antigo sem ela)',E('!!knSwordSprite()'));
const faceSrc=html.slice(html.indexOf('function knFace'),html.indexOf('/* ---- personagem completo'));
ok('rosto de PERFIL: um olho só (sem laço de dois olhos), pequeno (íris 1 px de largura), com nariz e queixo no contorno',!/for\(const ex of/.test(faceSrc)&&/knR\(X\+3,Y\+1\.5,1,2,KN_C\.eye\)/.test(faceSrc)&&/nariz/.test(faceSrc)&&/queixo/.test(faceSrc));
ok('cabelo escuro de tom castanho-preto',[C.hair,C.hairD,C.hairM,C.hairL].every(h=>brown(h,4))&&hex(C.hairD).every(v=>v<45)&&hex(C.hair).every(v=>v<90));
ok('tabardo azul e armadura prata',hex(C.blue)[2]>hex(C.blue)[0]+60&&[C.sil,C.silL,C.silD].every(c=>{const v=hex(c);return Math.abs(v[0]-v[2])<45;}));
ok('cabelo cacheado: 11 tufos de trás/topo + franja de 3 cachos (cada um com aro escuro)',/const T=\[(\[[^\]]+\],?\s*){11}\];/.test(html.slice(html.indexOf('function knHair'),html.indexOf('function knFace')))&&(html.slice(html.indexOf('function knFringe'),html.indexOf('function knFace')).match(/\[-?[\d.]+,-?[\d.]+,[\d.]+\]/g)||[]).length===3);

// ---- 3. todos os estados desenham sem erro (com tela auxiliar e sem ela)
function estados(b,nome){const {E,ev,step}=b;const pl=x=>E(`P.x=${x};P.y=139;P.vx=0;P.vy=0;P.inv=99;P.hp=P.maxHp;P.dead=false;P.crouch=false;P.h=21;P.sl=0;P.face=1`);let erro=null;
 try{pl(110);step(20);                                               // parado
  ev('keydown','KeyD');step(30);ev('keyup','KeyD');step(20);          // correr e parar
  ev('keydown','Space');step(4);ev('keyup','Space');step(70);         // pulo completo
  ev('keydown','KeyJ');step(3);ev('keyup','KeyJ');step(30);           // golpe no chão
  ev('keydown','Space');step(4);ev('keyup','Space');step(8);ev('keydown','KeyJ');step(3);ev('keyup','KeyJ');step(60);   // golpe no ar
  pl(110);step(5);ev('keydown','KeyD');step(15);ev('keydown','ShiftLeft');step(20);ev('keyup','ShiftLeft');ev('keyup','KeyD');step(30);   // deslize e agachar
  pl(110);step(5);E('P.hp-=2');step(20);                              // dano
  E('grompDone=true');step(60);                                       // vitória
  E('P.dead=true;P.hp=0');step(40);                                   // caído
 }catch(e){erro=e.stack;}
 ok('todos os estados desenham sem erro '+nome,erro===null);if(erro)console.log(erro);}
estados({E,ev,step},'(com tela auxiliar e contorno)');
const b2=boot(false);await new Promise(r=>setTimeout(r,450));b2.step(3);b2.ev('keydown','Escape');b2.ev('keyup','Escape');b2.step(2);estados(b2,'(sem tela auxiliar: desenho direto)');
ok('sem tela auxiliar o jogo continua desenhando o personagem (fallback)',b2.E('knCanvas()')===false);
ok('com tela auxiliar o contorno é usado',E('knCanvas()!==false'));

// ---- 4. suavidade: grava a pose a cada quadro numa sequência corrida → parar → golpe → pulo → virar
const b=boot(true);await new Promise(r=>setTimeout(r,450));b.step(3);b.ev('keydown','Escape');b.ev('keyup','Escape');b.step(2);
b.E('globalThis.REC=[];');const rec=()=>b.E('REC.push(Object.assign({},KN.cur,{fx:KN.fx,run:KN.run,vic:KN.vic}))');
const stepR=n=>{for(let i=0;i<n;i++){b.step(1);rec();}};
b.E('P.x=5350;P.y=139;P.inv=99;');stepR(20);b.ev('keydown','KeyD');stepR(45);b.ev('keyup','KeyD');stepR(25);
b.ev('keydown','KeyJ');stepR(3);b.ev('keyup','KeyJ');stepR(40);
b.ev('keydown','Space');stepR(4);b.ev('keyup','Space');stepR(55);
b.ev('keydown','KeyA');stepR(10);b.ev('keyup','KeyA');stepR(20);
const R=b.E('REC'),keys=b.E('KN_KEYS');let mxPx=0,mxSw=0,qual='';
for(let i=1;i<R.length;i++)for(const k of keys){const d=Math.abs(R[i][k]-R[i-1][k]);if(k==='swa'){if(d>mxSw)mxSw=d;}else if(k==='eye'||k==='swF'||k==='two'||k==='trail'){}else if(d>mxPx){mxPx=d;qual=k;}}
console.log('maior variação entre quadros: '+mxPx.toFixed(2)+' px ('+qual+'), espada '+mxSw.toFixed(2)+' rad');
ok('nenhuma junta anda mais de 2,5 px de um quadro para o outro (sem "pulos" entre poses)',mxPx<2.5);
ok('a espada nunca gira mais de 0,45 rad (26°) por quadro',mxSw<.45);
let flips=0;for(let i=1;i<R.length;i++)if(R[i].fx*R[i-1].fx<0)flips++;
const turn=R.filter(r=>Math.abs(r.fx)<.95&&Math.abs(r.fx)>.05).length;
ok('virar de lado é gradual: o corpo passa por posições intermediárias ('+turn+' quadros)',turn>=2);
ok('a espada volta para o ombro depois do golpe (camada de trás; mola decai abaixo de 0,5)',R.slice(-60).every(r=>r.swF<.5));
ok('o ciclo de corrida avança com a velocidade e é contínuo',R.some(r=>r.run>.3)&&(()=>{let mx=0;for(let i=1;i<R.length;i++){let d=Math.abs(R[i].run-R[i-1].run);if(d>.5)d=1-d;mx=Math.max(mx,d);}return mx<.1;})());
ok('pés se alternam na corrida (um à frente, outro atrás)',R.some(r=>r.ffx>3&&r.bfx<-3)&&R.some(r=>r.ffx<-3&&r.bfx>3));
ok('no pulo as pernas recolhem (pé levantado) e na queda a pose muda',R.some(r=>r.ffy>2.5)&&R.some(r=>r.hbx<4&&r.hby<-1));

// ---- 5. eventos: dano, vitória
const c=boot(true);await new Promise(r=>setTimeout(r,450));c.step(3);c.ev('keydown','Escape');c.ev('keyup','Escape');c.step(2);
c.E('P.x=110;P.y=139;P.inv=99;');c.step(30);c.E('P.hp-=1');c.step(4);
ok('ao levar dano o personagem recua e fecha os olhos',c.E('KN.hurt>0&&KN.cur.eye<.7&&KN.cur.lean<0'));
c.step(60);ok('depois do dano volta ao normal (olhos abertos)',c.E('KN.hurt===0&&KN.cur.eye>.6'));
c.E('grompDone=true');c.step(40);ok('derrotar um chefe dispara a pose de vitória (espada para o alto)',c.E('KN.vic>0&&KN.cur.hfy<-3&&KN.cur.swF>.5'));
c.ev('keydown','KeyD');c.step(10);ok('qualquer movimento cancela a vitória',c.E('KN.vic===0'));
})();
