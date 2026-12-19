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
