// Tipografia da Fase 1: Pixelify Sans em tudo (checagem estática + medições em navegador real, se houver Playwright).
const fs=require('fs'),path=require('path');
const ok=(n,c)=>console.log((c?'OK  ':'FALHOU ')+n);
const html=fs.readFileSync(path.join(__dirname,'..','src','index.html'),'utf8');
const css=html.slice(html.indexOf('<style>'),html.indexOf('</style>'));
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
ok('fonte embutida (@font-face base64) e arquivo/licença guardados em assets/fonts',/@font-face\{font-family:"Pixelify Sans";src:url\(data:font\/ttf;base64,[A-Za-z0-9+\/=]{20000,}\)/.test(css)&&fs.existsSync(path.join(__dirname,'..','assets','fonts','PixelifySans-Medium.ttf'))&&fs.existsSync(path.join(__dirname,'..','assets','fonts','PixelifySans-OFL.txt')));
const fonts=[...code.matchAll(/\.font='([^']*)'/g)].map(m=>m[1]);
ok('todas as '+fonts.length+' fontes do canvas são Pixelify Sans ("bold" só em títulos/nomes)',fonts.length>=19&&fonts.every(f=>/^(bold )?\d+px "Pixelify Sans",/.test(f)));
ok('nenhuma fonte antiga (Verdana/Tahoma/monospace) como primeira opção no canvas',!fonts.some(f=>/^(bold )?\d+px (Verdana|Tahoma|monospace|sans-serif)/.test(f)));
const fams=[...css.matchAll(/font(?:-family)?:[^;}]*/g)].map(m=>m[0]).filter(f=>/[a-z]"|[A-Za-z]{4,}/.test(f)&&!/font-(size|weight|style|display)/.test(f));
ok('CSS: sem DotGothic16, sem fonte do Google e página/menus em Pixelify Sans',!/DotGothic16|fonts\.googleapis/.test(html)&&/body\{[^}]*font-family:"Pixelify Sans"/.test(css)&&/#ov\{[^}]*font-family:"Pixelify Sans"/.test(css));
ok('negrito: impressão dupla mantém o "C" aberto (fillText embrulhado)',/u\.fillText=function\(t,x,y,mw\)\{const f=this\.font;if\(typeof f==='string'&&f\.indexOf\('bold '\)===0\)/.test(code));
ok('INICIAR espera a fonte carregar (document.fonts.load, com limite de 2,5 s) antes de mostrar o jogo',/function startGame\(\)\{fontsReady\(\)\.then/.test(code)&&/document\.fonts\.load\('500 8px "Pixelify Sans"'\)/.test(code)&&/setTimeout\(r,2500\)/.test(code));
let chromium;try{({chromium}=require('playwright'));}catch(e){console.log('PULADO (medições em navegador): playwright não instalado');process.exit(0);}
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:980,height:600}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file://'+path.join(__dirname,'..','src','index.html')+'#jogar');await p.waitForTimeout(1200);
 ok('fonte carregada no navegador antes de o jogo aparecer (regular e negrito)',await p.evaluate(()=>document.fonts.check('8px "Pixelify Sans"')&&document.fonts.check('bold 8px "Pixelify Sans"')&&MENU.screen==='play'));
 const m=await p.evaluate(()=>{const T=[];u.font='8px "Pixelify Sans",Verdana,sans-serif';
  // limites das interfaces (em unidades do jogo 320x180)
  T.push(['descrições da loja cabem na caixa (até x=297)',SHOP_ITEMS.every(it=>{u.font=u.measureText(it.desc).width>256?'7px "Pixelify Sans"':'8px "Pixelify Sans"';return 40+u.measureText(it.desc).width<=297;})]);
  u.font='8px "Pixelify Sans"';T.push(['nomes dos itens não encostam no preço (x=218)',SHOP_ITEMS.every((it,i)=>32+u.measureText((i+1)+'. '+it.name).width<218)]);
  T.push(['rodapé da loja cabe',32+u.measureText('Pressione 1–6 para comprar · ESC/P para fechar').width<296]);
  u.font='bold 10px "Pixelify Sans"';T.push(['título da loja + "Moedas" não se sobrepõem',34+u.measureText('LOJA DE RUNETERRA').width<225]);
  u.font='bold 8px "Pixelify Sans"';T.push(['nome "Cacau" cabe na etiqueta (38 px)',u.measureText(NPC_NAME).width<=36]);
  u.font='7px "Pixelify Sans"';T.push(['dica "ESPAÇO continua · ESC pula" cabe na caixa de diálogo',308-u.measureText('ESPAÇO continua · ESC pula').width>=62]);
  u.font='8px "Pixelify Sans"';let big=0;const re=/sayToast\(\s*(?:'([^']*)'|`([^`]*)`)/g;
  return {T,tw:u.measureText('Pressione ESPAÇO para pular e desviar!').width};});
 for(const [n,c] of m.T)ok(n,c);
 // diálogo mais longo do jogo cabe em, no máximo, 4 linhas dentro da caixa (altura útil ~39 px, linha 9,5 – arte nova da caixa)
 const lin=await p.evaluate(()=>{u.font='8px "Pixelify Sans"';const all=[...TUTORIAL_LINES,...CHEST_LINES].filter(x=>typeof x==='string');let mx=0;for(const t of all){let line='',n=1;for(const w of t.split(' ')){const test=line?line+' '+w:w;if(u.measureText(test).width>DLG_BOX.tw&&line){n++;line=w;}else line=test;}mx=Math.max(mx,n);}return mx;});
 ok('nenhuma fala do tutorial/baú passa de 4 linhas na caixa da Cacau (cabe sem cortar): máx '+lin,lin<=4);
 ok('caixa de diálogo usa a arte nova (PNG embutido, plaquinha Cacau na imagem)',await p.evaluate(()=>NPC_IMG.naturalWidth===948&&NPC_IMG.naturalHeight===367&&DLG_BOX.ty+4*DLG_BOX.lh<=DLG_BOX.y+DLG_BOX.h-10));
 ok('nenhum erro de JavaScript',errs.length===0);
 await b.close();})().catch(e=>{console.log('ERRO '+e.message);process.exit(1);});
