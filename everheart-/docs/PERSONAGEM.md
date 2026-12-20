# Personagem: cavaleiro de armadura azul e prata (só aparência)

Referência: cavaleiro chibi de tabardo azul, armadura prata e espadão sobre o ombro. **Olhos castanhos** e **cabelo cacheado** (as duas trocas pedidas). Poses guiadas pela prancha (corrida, golpe normal, golpe de cima para baixo, vitória).

## O que NÃO mudou
Hitbox (10x14, 8 ao abaixar), física, velocidade, pulo, dano, alcance da espada, controles, HUD. O bloco "PERSONAGEM" em `src/index.html` só **lê** o estado de `P` e desenha; `tests/08_personagem.js` confere isso.

## Como funciona
- **Esqueleto**: quadril, ombro, cabeça, duas pernas, dois braços e a espada. Pernas e braços usam cinemática inversa (joelho e cotovelo dobram sozinhos).
- **Poses**: parado, correr (ciclo contínuo de 8 fases, ~38 px por ciclo), subir/apex/cair, abaixar, deslizar, golpe, golpe no ar, dano, vitória, caído.
- **Transições suaves**: cada parâmetro da pose segue o alvo por uma mola criticamente amortecida (parte com velocidade zero), então nada "pula" entre poses. O golpe parte da pose em que o personagem está. Virar de lado é gradual (~0,1 s). Cabelo e saia do tabardo balançam com o movimento.
- **Contorno escuro de 1 px**: o personagem é desenhado numa tela auxiliar e contornado. Se o navegador não tiver essa tela, desenha direto, sem contorno.

## Mapeamento da prancha
| Prancha | No jogo |
|---|---|
| Running (8 quadros) | correr (ciclo de 8 fases) |
| Regular Slash | tecla J no chão |
| Downward Slash | tecla J no ar |
| Victory | ao derrotar um chefe (cancela ao mexer) |
| Backward Kick, Downward Stab | **não implementados**: não existem como mecânica no jogo |

## Onde ajustar (`src/index.html`, bloco PERSONAGEM)
- `KN_C`: cores (olhos `eye/eyeL/eyeD`, cabelo `hair*`, tabardo `blue*`, armadura `sil*`, contorno `line`).
- `KN_P`, `KN_SLASH`, `KN_AIRSLASH`: poses e quadros-chave.
- `rate` em `knUpdate`: quanto maior, mais rápida a resposta (menor suavidade).
- `knHair`: lista `T` dos cachos `[dx, dy, raio, atraso]`.

## Revisão 2 (pedido do usuário)
- **Hitbox 21 px**: `P.h` passou de 14 para 21 (largura continua 10). Pés continuam na linha 160 (`P.y` inicial/spawn/checkpoint 139).
- **Agachar**: hitbox 10 px (antes 8) — o portão de madeira tem só 10 px de vão (de y 150 a 160), então 10 é o máximo que passa sem mexer no level. `canStand()` e o deslocamento (11 px) foram ajustados.
- **Espada**: pixel art entregue pelo usuário (92x92 → reduzida para 28x27, 12 cores), girada pela pose; movimentos mantidos. No repouso fica sobre as costas (ângulo de desenho −0,95 rad suavizado por `swF`, só visual); rastro do golpe ajustado ao comprimento novo.
- **Pele negra**: `skin #6f4630`, sombra `#4a2c1e`, luz `#8e5c3f`; olhos castanhos com esclera branca para aparecerem na pele escura.
- Testes: 273 verificações (08 passou a checar pele, sprite da espada e hitbox 21/10).

## Revisão 3: tudo de perfil
- Rosto de perfil (como na referência enviada): rosto na metade da frente da cabeça, nariz e queixo saindo no contorno, orelha atrás, **um olho só e pequeno** (pálpebra, branco 1 px e íris castanha 1×2 px). O olho de dois lados foi removido.
- Cabelo virou uma "touca" de cachos para trás e para cima (deixa a testa e o rosto à mostra); tons mais escuros que a pele para o rosto não se misturar (`hair #251815`, pele `#8b5a3a`).
- Corpo de lado: tronco e saia mais estreitos (4 px), pernas no mesmo eixo, ombreira menor. Todas as poses e transições da prancha foram mantidas (só o desenho mudou).
