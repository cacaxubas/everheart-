# Everheart — cenário da floresta, EXTENSÃO 5456 × 180

Cenário original em pixel art (atmosfera de floresta antiga e mágica; nenhum asset de outro jogo foi copiado).
Esta entrega **estende** o cenário aprovado de 960 × 180 até **5456 × 180** (`WORLD_END` do jogo). Nenhuma integração foi feita; o código do jogo não foi acessado nem alterado.

## Preservação do trecho aprovado
- Os pixels x = 0 … 959 de cada camada são **idênticos** aos PNGs aprovados. Conferência: `sha256_pixels_rgba_x0_959` de cada camada no `manifest.json` é igual ao `sha256_pixels_rgba` do manifest original.
- A extensão ocupa x = 960 … 5455. Nada foi redimensionado, repetido ou espelhado para preencher o mapa.
- O `gerar_cenario.py` **aborta** se as colunas 0..959 de qualquer camada divergirem dos hashes aprovados.

## Arquivos
| Arquivo | Dimensão | Finalidade |
|---|---|---|
| `01_ceu.png` | 5456×180 | Céu em faixas com dithering. Opaco, cobre a tela toda. |
| `02_fundo_distante.png` | 5456×180 | Cordilheira, rochas, árvores gigantes distantes, ruínas escondidas, névoa (semitransparente). |
| `03_floresta_intermediaria.png` | 5456×180 | Floresta principal: árvores, copas, cipós, raízes, ruínas, arbustos, samambaias, pedras, plantas luminosas. |
| `04_proximo_moldura.png` | 5456×180 | Moldura: folhagem contínua no teto e cipós; troncos altos só nas pontas do mundo (x=0 e x=5455) + tronco de junção (ver abaixo). |
| `05_terreno.png` | 5456×180 | Chão: grama, terra, pedras, raízes. Linha de chão contínua em y=160. |
| `06_luz_particulas.png` | 5456×180 | Raios de luz e partículas mágicas, translúcidos. Sobreposição. |
| `panoramica_5456x180.png` | 5456×180 | Composição achatada 1× (só conferência). **Não usar no jogo no lugar das camadas.** |
| `gerar_cenario.py` | — | Gera tudo de forma determinística (sementes fixas), verifica os 960 px aprovados e escreve o manifest. |
| `manifest.json` | — | Dimensões, modo, SHA-256 do arquivo, SHA-256 dos pixels e SHA-256 do trecho x=0..959 de cada arquivo; zonas reservadas. |

## Como gerar
```
python3 gerar_cenario.py pasta_saida     # Python 3 + Pillow
```
Reproduz as 6 camadas, o panorama e o manifest. O hash dos **pixels** é o que vale (o hash do arquivo PNG pode variar com a versão do Pillow).

## Composição (de baixo para cima)
1. `01_ceu` → 2. `02_fundo_distante` → 3. `03_floresta_intermediaria` → 4. `04_proximo_moldura` → 5. `05_terreno` → 6. `06_luz_particulas`

- Composição normal com alfa (source-over). Camadas 02, 03, 04 e 06 têm transparência: não pré-multiplicar nem achatar.
- Sem suavização: `image-rendering: pixelated` / `imageSmoothingEnabled = false`.
- Todas as camadas alinhadas em y=0; o chão está em **y = 160**.
- Terreno acompanha o mundo (velocidade 1,0). Paralaxe das demais camadas fica a cargo da integração.
- O cenário não cria obstáculos físicos: é só decoração.

## Como a extensão foi feita (continuidade)
1. **Fase A:** o código aprovado do trecho 0..959 é reexecutado (mesmas sementes e mesma ordem de sorteios) numa tela mais larga. Elementos que cruzavam x=960 (copas, raízes, arbustos, raios de luz, partículas, neblina, pedras) ganham sua continuação natural.
2. **Fase B:** o trecho novo (x ≥ 960) usa sementes próprias e fixas e não toca em x < 960.
3. Céu, relevo distante, névoa, terreno e franja de grama são funções de (x, y) e continuam sem emenda. O relevo distante recebe uma variação extra que começa em zero em x=960 (continuidade C1).

## Zonas reservadas (px de mundo)
Lojas: 720–880, 1440–1600, 2288–2448, 3008–3168, 3952–4112, 4672–4832 · Gromp: 1600–1888 · Lobos: 3168–3552 · Porta final: 5072–5136.
- Camada 4: nenhum pixel entre y=64 e y=159 nessas zonas (só folhagem de teto e cipós).
- Camada 3: sem ruínas e sem troncos no miolo das zonas (margem de 30 px em cada lado; porta com margem externa de 24 px). Só vegetação baixa (arbustos, samambaias, pedras, plantas).
- A loja de 720–880 está dentro do trecho aprovado (imutável): a camada 4 ali está livre, mas a camada 3 mantém as árvores aprovadas. As regras acima valem para as zonas do trecho novo (a partir de 1440).
- Dentro das arenas do Gromp e dos Lobos o jogo desenha o cenário próprio da arena; esta arte fica oculta ali pela integração.

## Ponto de atenção para a integração
O trecho aprovado contém um **tronco de moldura** na borda direita (x≈940–959, camada 4). Como essa região é imutável, em x=960 ele foi **completado por reflexo** (tronco grande inteiro em x≈910–1007). Ele é o único elemento alto de primeiro plano no interior do mundo; fica na área `transition` (880–1040), fora das zonas reservadas. A camada 4 continua sendo desenhada atrás do personagem, conforme a ordem aprovada. Se a integração preferir, esse tronco pode ser recortado do desenho em tempo de execução.

Não existem arquivos editáveis de editor (Aseprite/PSD): o `gerar_cenario.py` é a fonte editável.
