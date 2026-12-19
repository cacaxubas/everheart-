# Cenário da floresta (integração)

Cenário original em pixel art, 6 camadas PNG RGBA de **5456 × 180** (= `WORLD_END`), em `assets/images/cenario/`.
O trecho x = 0…959 é o cenário aprovado, byte a byte; x = 960…5455 é a extensão. Detalhes do pacote: `assets/images/cenario/README.md` e `manifest.json`.
O gerador (determinístico) está em `tools/cenario/gerar_cenario.py` (`python3 gerar_cenario.py pasta_saida`; aborta se os 960 px aprovados divergirem).

## Como o jogo desenha (tudo em `src/index.html`, bloco `CENÁRIO DA FLORESTA`)
Ordem aprovada, de baixo para cima:

| Camada | Arquivo | Velocidade da paralaxe | Onde é desenhada |
|---|---|---|---|
| 01 | `01_ceu.png` | 0,05 | `bg()` |
| 02 | `02_fundo_distante.png` | 0,2 | `bg()` |
| 03 | `03_floresta_intermediaria.png` | 1,0 | `bg()` |
| 04 | `04_proximo_moldura.png` | 1,0 | `bg()` (atrás de tiles, inimigos e jogador) |
| 05 | `05_terreno.png` | 1,0 | só a franja de grama (linhas y=158..159), logo depois de `tiles()` |
| 06 | `06_luz_particulas.png` | 1,0 | no fim de `drawEnvironment()`, à frente do jogador |

- Camadas 03–06 a 1,0 mantêm a arte alinhada ao mundo (zonas reservadas e arenas coincidem). Os últimos 16 px (5440–5455) ficam sem uso: a câmera termina em `COLS×T` = 5440.
- O chão físico continua sendo o de **tiles** (`tiles()`), com as cores especiais da loja e dos Lobos. O PNG do terreno só contribui com a franja de grama de até 2 px acima de y=160.
- A franja **não** aparece em `shop`, `shopPath` e `wolves` (`SCN_CFG.noFringeTypes`); aparece em `tutorial`, `combat`, `transition`, `gromp` e `finalPath`.
- **Lobos:** a arena mantém o cenário próprio (`drawWolfBg`/`drawWolfFront`), que cobre as camadas 01–04; a camada 06 e a franja são recortadas fora da arena (`SCN_CFG.hideTypes`). Ao sair da arena, a floresta volta.
- **Gromp:** não tem cenário próprio; a floresta fica visível durante toda a arena, sem recortes.
- As imagens são carregadas por `new Image()` (caminho relativo `../assets/images/cenario/`). Enquanto não estiverem prontas, ou se alguma falhar, o jogo usa o fundo antigo (`bgLegado()`), e os testes em Node (sem `Image`) também.
- Desenho sem suavização, em inteiros (`Math.round(cam × velocidade)`), com `drawImage` de fatias de 320 × 180.

## Parâmetros
`SCN_CFG` (`dir`, `artW`, `layers` = [arquivo, velocidade], `hideTypes`, `noFringeTypes`, `fringeY`, `fringeH`).

## Pontos de atenção conhecidos
- O tronco de moldura aprovado em x ≈ 940–959 foi completado por reflexo em x = 960 (camada 4, x ≈ 910–1007). Se atrapalhar a jogabilidade, a opção é recortá-lo em tempo de execução (os PNGs não mudam).
- A camada 06 é desenhada à frente do jogador. Se atrapalhar a leitura de projéteis, a alternativa é desenhá-la antes das entidades (a decisão de ordem é do projeto).
- As ruínas de pedra decorativas (colunas, arcos, escadas) têm cor parecida com os blocos de obstáculo do jogo; não têm colisão.

## Testes
`tests/06_cenario.js`: formato e SHA-256 dos PNGs, ordem das camadas, paralaxe, franja, recorte dos Lobos, Gromp visível e fallback. Não substitui conferir o resultado no navegador.
