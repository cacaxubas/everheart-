# Sentinela Azul (Azuporã): miniboss 03, último do Mundo 1

Progressão: Gromp → Lobos → **Sentinela Azul**. A arena fica depois da loja da horda 5 e antes do caminho final.

## O que é o módulo
O chefe é o módulo `Boss03` entregue pronto (nome interno "Colosso Rúnico"), copiado **sem alteração** para `src/boss03/` (13 arquivos; `tests/07_sentinela.js` confere o SHA-256 de cada um). Sprites e animações de referência exportados estão em `assets/miniboss-03/`; a documentação original do módulo está em `docs/boss03/`. A arte é desenhada em código pelo próprio módulo, então não há imagem para carregar.

## Valores aprovados (ficam em `src/boss03/config.js`, congelados)
400 HP · 3 golpes físicos (braço esquerdo, braço direito, dois braços) · 3 piscadas de aviso, esquiva só com **aperto** de SHIFT na 3ª piscada · golpe mal esquivado = 5 corações · fúria depois dos 3 golpes: área de perigo, salto, morte instantânea na área · 4 s vulnerável depois do impacto.

## Como a luta funciona no jogo
1. Entrar na arena mostra o aviso da rocha.
2. **C** perto da rocha acorda o chefe (4,2 s; ataque do jogador bloqueado) e **duas paredes de pedra** fecham as pontas da arena. Não dá para fugir nem pulando.
3. O chefe segue o jogador e repete: golpe 1 → golpe 2 → golpe 3 → fúria → vulnerável.
4. Jogador morre: a rocha volta a dormir com 400 HP, as paredes abrem, o jogador renasce no início da arena.
5. Chefe derrotado: as paredes abrem, o baú aparece (C abre uma vez). **Recompensa: 100 moedas, pagas uma única vez na derrota** (`COLOSSO_CFG.rewardCoins = 100`, ver `docs/ECONOMIA.md`; o módulo não entrega nada fictício).

A zona dos 3 golpes cobre também o espaço debaixo do chefe: ela começa na borda de trás do corpo (`zone.from = -2 × meia largura`, ajustado em `src/index.html`, sem editar `src/boss03/`). Alcance para fora, altura, tempos e dano seguem os valores aprovados. A fúria já é um raio a partir do centro.

O dano do jogador ao chefe usa a espada que já existe (3, ou 5 com Autocura). SHIFT continua abaixando como antes; cada aperto de SHIFT também é enviado para a esquiva do chefe.

## Onde ajustar (em `src/index.html`)
- `COLOSSO_CFG`: tamanho da arena (21 blocos = 336 px), posição da rocha, aviso de entrada, recompensa.
- Bloco "SENTINELA AZUL: ligação do módulo": arena, paredes, ganchos do jogo.
- Cenário: `SCN_CFG.hideTypes/noFringeTypes/skipTypes` incluem `colosso`. A floresta some dentro da arena e a arte continua de onde parou na saída (`scnOff`).
- Mundo: `COLS` 340 → 361. Tudo antes da arena ficou idêntico; só o caminho final e a porta andaram 336 px.

## Pendências
- Recompensa do baú.
- Sons: o módulo usa sons gerados próprios (respeitam a tecla M).
- A arena é provisória em arte (fundo de caverna do módulo); o chão e a posição são os finais.
