# Assets

- `sprites/`    : folhas de sprites PNG (uma por animação, quadros lado a lado, 240x180 por quadro, origem do chão em x=120,y=160).
- `animations/` : metadados JSON de cada animação (nome, nº no briefing, duração, loop, quadros, fps).
- `effects/`    : nota sobre os efeitos (são desenhados em código).
- `audio/`      : vazio de propósito. Os sons são gerados em código (WebAudio) por `src/effects.js` → `Boss03.Sound`, sem arquivos.

**Importante:** os PNGs são EXPORTADOS do mesmo renderizador usado no jogo (`node tools/export-spritesheets.js`).
O módulo funciona sem eles (renderiza em tempo real); eles servem para o Claude 01 usar como spritesheets se preferir.
