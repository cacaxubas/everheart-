// Roda todos os testes simulados (teclado/mouse) e falha se algum reportar FALHOU/ERRO.
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
let ok=0,bad=0;
for(const f of fs.readdirSync(__dirname).filter(n=>/^\d\d_.*\.js$/.test(n)).sort()){
  const r=spawnSync('node',[path.join(__dirname,f)],{encoding:'utf8'});
  const out=(r.stdout||'')+(r.stderr||''),o=(out.match(/^OK /gm)||[]).length,b=(out.match(/^(FALHOU|ERRO)/gm)||[]).length+(r.status?1:0);
  ok+=o;bad+=b;console.log((b?'✗ ':'✓ ')+f+'  ('+o+' ok, '+b+' falhas)');
  if(b)console.log(out.split('\n').filter(l=>/FALHOU|ERRO/.test(l)).join('\n'));
}
console.log('\nTotal: '+ok+' verificações ok, '+bad+' falhas');process.exit(bad?1:0);
