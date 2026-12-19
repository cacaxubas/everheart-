# Referência das mecânicas

## Ciclo do chefe
```
rock --C--> wake (4,2 s, combate do jogador bloqueado) --> chase
chase --(perto)--> [aviso 1 (1,5 s) -> golpe esq. -> 1,2 s] -> [aviso 2 (1,5 s) -> golpe dir. -> 1,2 s] -> [aviso 3 (1,8 s) -> golpe 2 braços -> 1,0 s]
      -> fúria: preparação 2,0 s -> salto+impacto 1,5 s (INSTANT KILL na área) -> vulnerável 4,0 s -> recupera (0,7 s) -> volta ao 1º golpe
chase/after --(jogador sai da região de combate)--> retreat -> reform -> rock (recupera 400 HP)
qualquer estado atingível --(HP 0)--> dying (3,7 s) -> dead (rocha) -> baú
```
## Aprovados (não alterar)
HP 400 · golpe físico 5 corações · fúria = morte instantânea · vulnerabilidade 4 s · caminhada 60% da velocidade do jogador · 3 piscadas por aviso · tabela de tempos (1,5/1,2/1,5/1,2/1,8/1,0/2,0/1,5).

## Esquiva (SHIFT)
- Antes de cada golpe, uma faixa vermelha no chão (e coluna translúcida) marca a região. Pisca 3×: moderada (35%), maior (65%), **muito forte (100%, branco-quente com contorno)**. Entre as piscadas fica só um contorno discreto.
- Só vale um **aperto** de SHIFT dentro da janela. Segurar desde antes, apertar antes ou depois: não conta.
- **Janela (PROVISÓRIA, configurável):** de 0,10 s antes do início da 3ª piscada até 0,10 s depois do seu fim. Com `flash[2] = {from:.34,to:.12}` → de impacto−0,44 s até impacto−0,02 s (**0,42 s**).
- Acertou: `dodge_success`, o jogador abaixa e o golpe não causa dano. Errou: 5 corações + impacto visual/sonoro.
- A zona atinge o jogador em qualquer altura (pular não substitui a esquiva).

## Fúria
Preparação: núcleo brilha no máximo, corpo vibra, área de perigo (elipse vermelha de raio **78 px**, PROVISÓRIO) aparece no chão e **fica até o impacto**. O chefe salta (330 px, totalmente fora da tela), sombra encolhe; cai e causa onda de choque, pedras e energia. **Colisão = raio real**, medido do centro do jogador ao centro do chefe, qualquer altura. Depois, punho preso no chão por 4,0 s: não ataca, não persegue, pode ser atingido. (No ar não pode ser atingido.)

## Dano ao chefe
`boss.takeDamage(n)`. Recebe dano em perseguição, avisos, intervalos, fúria (no chão), vulnerabilidade e recuperação. **Não** recebe durante despertar, no ar, retorno à rocha, morte.

## Fuga
Se o centro do jogador sair de `[fightLeft, fightRight]` quando o chefe não está no meio de um golpe/fúria: ele volta a 100% da velocidade de caminhada ao ponto inicial (invulnerável), recupera 400 HP, vira rocha de novo (precisa de C).

## Morte
`death` (1,0 s, núcleo apaga) → `crumble` (1,3 s, desmorona) → `to_rock` (1,4 s, pedras voltam a se juntar). Encerra qualquer aviso/golpe imediatamente. Depois aparece o baú (0,6 s de animação), com `!`.
