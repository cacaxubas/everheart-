# Tipografia da Fase 1 – Pixelify Sans

- Todo o texto do jogo (canvas da interface, HTML do menu, pausa, coleção) usa **Pixelify Sans**.
- A fonte está embutida em `src/index.html` como `@font-face` base64 (`font-display:block`); o arquivo original fica em `assets/fonts/PixelifySans-Medium.ttf` (licença OFL em `PixelifySans-OFL.txt`).
- Só a versão Medium estava disponível: serve como "regular". Negrito no canvas = traço duplo deslocado (o negrito sintético fechava o "C" de "Cacau"); no HTML o negrito é sintético. Com um `PixelifySans-Bold.ttf`, basta embutir um segundo `@font-face` com `font-weight:700`.
- O jogo só mostra a tela de jogo depois de `document.fonts.load` (limite de 2,5 s).
- Descrições da loja acima de 256 px de largura caem para 7 px (ex.: Autocura).
- Fallback depois da Pixelify Sans: Verdana/sans-serif.
- Teste: `tests/10_fonte.js`. Backup anterior: `archive/versoes-anteriores/08_antes_da_fonte.html`.
