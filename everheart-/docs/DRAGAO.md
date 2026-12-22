# Chefe final — Dragão do Everheart

Arte: dragão e caverna das referências enviadas (`assets/images/dragao/`: `dragao.png` 100x124 e `caverna_arena.png` 384x180 já no tamanho do jogo, ambos embutidos em base64 no `index.html`; as referências originais ficam na mesma pasta). A arte é uma pose única: as animações (espera, preparo, golpe, carga, chama, recuperação, paralisia, dano, derrota) são feitas por movimento, inclinação, tintas e efeitos. Se vierem poses separadas, basta trocar `drawDragon`/`drPose`.

## Valores (`DRAGON_CFG`)
- Vida 1000, espada 50 por golpe (Poção: +25% = 62,5 e -25% de dano recebido do chefe), ULT 60.
- Golpes: 2, 2 e um 3º pesado (**provisório**: 3 corações, preparo de 1,4 s, alcance maior). Aviso: zona vermelha no chão + inclinação do dragão antes de cada golpe.
- Depois dos 3 golpes: preparação visível (1,6 s) → carga da chama roxa (1,8 s) → chama persegue por 5 s (até 8 corações: pancadas de 2) → dragão parado 3 s → recomeça.
- Fase 2 aos 250 HP (25%): carga 0,7 s, chama maior/mais rápida/mais intensa, tom avermelhado. A vida não aumenta.
- ULT (tecla R, 1 vez, 30 moedas): paralisa 5 s (corta qualquer ataque), energia sombria no chão, +60 de dano no fim. Se o jogador morrer, a luta reinicia (1000 HP) e a ULT volta a ficar disponível.

## Fluxo
Sentinela → **loja final** (8 blocos, tecla P, 6 itens + ULT; Cacau comenta as moedas) → caminho final vazio de 15 blocos → porta (C; exige os 6 itens) → diálogo → jogador entra sozinho, dragão ruge e demonstra a chama (sem dano) → controles liberados, paredes fecham, tropas somem → luta. Vitória reconhecida uma vez; paredes abrem.

## Conflitos resolvidos com você
- 1000 HP/espada 50 (escolhido) em vez de 200/10; a fase 2 é 250 HP.
- A economia só fecha 660 depois da Sentinela, que fica depois da última loja de horda: por isso existe a loja final (sem ela não dá para comprar a Poção e a ULT).

Teste: `tests/12_dragao.js`. Backup: `archive/versoes-anteriores/11_antes_do_dragao.html`.
- Arquivo único (sem pastas): `node tools/build_arquivo_unico.js saida.html` embute a Sentinela (src/boss03) e o cenário; com `--dragao` gera uma versão de TESTE que começa na loja final com 660 moedas.
