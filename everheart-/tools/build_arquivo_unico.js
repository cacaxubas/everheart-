/* Gera UM arquivo HTML autossuficiente (módulo da Sentinela + 6 camadas do cenário embutidos) para testar/enviar o jogo sem a pasta do repositório.
   Uso: node tools/build_arquivo_unico.js saida.html [--dragao]
   --dragao: versão de TESTE que começa na loja final com 660 moedas (para ver o Dragão rápido). Não altera src/. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');let h=fs.readFileSync(path.join(root,'src','index.html'),'utf8');
const out=process.argv[2]||'everheart_arquivo_unico.html',dragao=process.argv.includes('--dragao');
h=h.replace(/<script src="boss03\/([\w-]+\.js)"><\/script>/g,(m,f)=>'<script>'+fs.readFileSync(path.join(root,'src','boss03',f),'utf8').replace(/<\/script>/g,'<\\/script>')+'</script>');
const dir=path.join(root,'assets','images','cenario'),map={};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.png')))map[f]='data:image/png;base64,'+fs.readFileSync(path.join(dir,f)).toString('base64');
h=h.replace("{src:SCN_CFG.dir+L[0]}","{src:SCN_IMGS[L[0]]||SCN_CFG.dir+L[0]}").replace("const SCN_IMG=","const SCN_IMGS="+JSON.stringify(map)+";\nconst SCN_IMG=");
if(dragao){const i=h.lastIndexOf('requestAnimationFrame(frame)');
 // TESTE: começa na loja final com 660 moedas (o resto do fluxo é o normal: comprar os 6 itens + ULT, porta C, intro, luta)
 h=h.replace(/<\/script>\s*<\/body>/,"</script>\n<script>(function(){const a=areas.find(x=>x.type==='shop'&&x.horde===-2);coins=660;P.x=a.x1+30;P.y=139;P.maxHp=Math.max(P.maxHp,10);P.hp=P.maxHp;})();</script>\n</body>");}
fs.writeFileSync(out,h);console.log('ok',out,(h.length/1024).toFixed(0)+' KB');
