# Assets

O jogo desenha quase tudo (personagens, inimigos, cenários, baús, funko) **em código**, com retângulos de pixel, então não há spritesheets externos.

Única imagem usada pelo jogo:
- `images/cacau_retrato_no_jogo_130x140.png`: retrato da Cacau, **embutido em base64** dentro de `src/index.html` (constante `NPC_IMG`).
- `images/cacau_arte_original.png`: arte original completa enviada pela criadora.

Para trocar o retrato: converta a nova imagem para base64 (data URI) e substitua o valor de `NPC_IMG` no `src/index.html`.
Para o funko: coloque a imagem em `FUNKO_CFG.imgSrc`.
