// Cenário da floresta: arquivos (dimensões/hashes), ordem das camadas, paralaxe, franja e recortes. Não testa o visual.
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),dir=path.join(root,'assets','images','cenario');
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
const names=['01_ceu','02_fundo_distante','03_floresta_intermediaria','04_proximo_moldura','05_terreno','06_luz_particulas'];

// ---- 1. arquivos: PNG RGBA 8 bits 5456x180 e SHA-256 igual ao manifest
const man=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
for(const n of names){
  const f=path.join(dir,n+'.png');if(!fs.existsSync(f)){ok(n+' existe',false);continue;}
  const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20),depth=b[24],ct=b[25];
  const e=man.arquivos.find(x=>x.arquivo===n+'.png');
  ok(n+': 5456x180 RGBA 8 bits',w===5456&&h===180&&depth===8&&ct===6);
  ok(n+': SHA-256 confere com o manifest',!!e&&crypto.createHash('sha256').update(b).digest('hex')===e.sha256);
  ok(n+': trecho x=0..959 marcado como idêntico ao aprovado',!!e&&e.x0_959_identico_ao_aprovado===true);
}
ok('manifest: ordem das camadas',JSON.stringify(man.ordem_de_baixo_para_cima)===JSON.stringify(names));

// ---- 2. jogo carregado com Image falsa (imagens "prontas") e ctx que registra drawImage
const html=fs.readFileSync(path.join(root,'src','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
function boot(withImages){
  const calls=[];let raf=null,now=1000;const H={keydown:[],keyup:[]};
  const ctx=new Proxy(function(){},{get:(t,k)=>k==='drawImage'?(...a)=>calls.push(a):k==='measureText'?()=>({width:10}):k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
  const cv={getContext:()=>ctx,addEventListener(){}};
  const sb={document:{getElementById:()=>cv},addEventListener:(t,f)=>H[t]&&H[t].push(f),performance:{now:()=>now},requestAnimationFrame:f=>{raf=f},setTimeout:()=>0,window:{},Math,Set,Array,Number,Object,console};
  if(withImages)sb.Image=function(){this.complete=true;this.naturalWidth=5456;this.naturalHeight=180;};
  vm.createContext(sb);vm.runInContext(code,sb);
  return {calls,E:s=>vm.runInContext(s,sb)};
}
const {calls,E}=boot(true);
const srcOf=im=>im&&im.src;
const stripsOf=()=>calls.filter(c=>c.length===9);
function frameAt(camX){calls.length=0;E(`cam=${camX};paused=true`);E('drawEnvironment()');return stripsOf().map(c=>({file:srcOf(c[0]).split('/').pop(),sx:c[1],sy:c[2],sw:c[3],sh:c[4],dx:c[5],dw:c[7]}));}

// camada na ordem aprovada, paralaxe 0,05 / 0,2 / 1 / 1 / 1 / 1
let f=frameAt(1000);
ok('6 chamadas de camada (4 fundos, franja, luz)',f.length>=6);
ok('ordem: 01,02,03,04 antes da franja 05 e da luz 06',f.slice(0,4).map(x=>x.file).join()==='01_ceu.png,02_fundo_distante.png,03_floresta_intermediaria.png,04_proximo_moldura.png'&&f.some(x=>x.file==='05_terreno.png')&&f[f.length-1].file==='06_luz_particulas.png');
ok('paralaxe: céu 0,05 (cam 1000 → sx 50)',f[0].sx===50);
ok('paralaxe: fundo 0,2 (cam 1000 → sx 200)',f[1].sx===200);
ok('floresta, moldura e luz a 1,0 (sx = cam)',f[2].sx===1000&&f[3].sx===1000&&f[f.length-1].sx===1000);
ok('as camadas 01-04 cobrem a tela inteira (0..320)',f.slice(0,4).every(x=>x.dx===0&&x.sw===320&&x.sh===180));
ok('camadas 01 e 02 usam só o início da arte (nunca passam do fim)',frameAt(5120).slice(0,2).every(x=>x.sx+x.sw<=5456));
ok('em cam=5120 as camadas a 1,0 mostram a arte x=5120..5439 (16 px finais sem uso)',(()=>{const g=frameAt(5120);return g[2].sx===5120&&g[2].sx+320===5440;})());
ok('em cam=0 tudo começa na coluna 0',frameAt(0).every(x=>x.sx===0));

// franja: só linhas y=158..159, velocidade 1,0, e nunca em loja/caminho da loja/lobos
const fr=n=>frameAt(n).filter(x=>x.file==='05_terreno.png');
f=fr(200);ok('franja usa só y=158..159 da camada 05',f.length>0&&f.every(x=>x.sy===158&&x.sh===2));
ok('franja a 1,0 em área comum (tutorial)',f.every(x=>x.sx===200));
const A=t=>E(`areas.filter(a=>a.type==="${t}")`);
const shop=A('shop')[1],sp=A('shopPath')[1],wolves=A('wolves')[0],gromp=A('gromp')[0];
// janela de 320 px totalmente dentro do caminho da loja + loja → nenhuma franja
f=fr(sp.x1);ok('sem franja em shopPath/shop (janela = shopPath+shop)',f.length===0);
f=fr(sp.x1+20);ok('shop termina em x2: a franja volta 20 px depois, só no trecho seguinte',f.length===1&&f[0].dx===300&&f[0].dw===20);
f=fr(wolves.x1+20);ok('sem franja na arena dos Lobos',f.length===0);
// janela cruzando a fronteira combat→shopPath: franja só no trecho de combate
const combat=E('areaForHorde(1)');
f=fr(sp.x1-100);ok('na fronteira combat→shopPath a franja termina onde começa o caminho da loja',f.length===1&&f[0].dx===0&&f[0].dw===100);
// Gromp: floresta e franja continuam visíveis (decisão 2)
f=frameAt(gromp.x1+10);ok('Gromp: as 6 camadas continuam visíveis na arena',['01_ceu.png','02_fundo_distante.png','03_floresta_intermediaria.png','04_proximo_moldura.png','05_terreno.png','06_luz_particulas.png'].every(n=>f.some(x=>x.file===n)));
ok('Gromp: luz inteira, sem recorte',f.filter(x=>x.file==='06_luz_particulas.png').every(x=>x.dx===0&&x.dw===320));
// Lobos: luz recortada fora da arena
f=frameAt(wolves.x1-100).filter(x=>x.file==='06_luz_particulas.png');
ok('Lobos: luz só até a borda da arena',f.length===1&&f[0].dx===0&&f[0].dw===100);
f=frameAt(wolves.x1+20).filter(x=>x.file==='06_luz_particulas.png');ok('Lobos: nenhuma luz dentro da arena',f.length===0);
f=frameAt(wolves.x2-100).filter(x=>x.file==='06_luz_particulas.png');
ok('Lobos: a luz volta ao sair da arena',f.length===1&&f[0].dx===100&&f[0].dw===220);

// ---- 3. fallback: sem imagens, desenha o fundo antigo e nenhuma camada
const b2=boot(false);b2.E('cam=1000;paused=true');b2.E('drawEnvironment()');
ok('sem imagens: nenhuma camada desenhada (fundo antigo)',b2.calls.filter(c=>c.length===9).length===0);

// ---- 4. mundo e câmera intactos
ok('mundo: COLS e WORLD_END inalterados',E('COLS')===340&&E('WORLD_END')===5456);
