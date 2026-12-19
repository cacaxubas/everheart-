# Áudio

Sem arquivos de áudio de propósito: os efeitos sonoros são gerados em tempo real (WebAudio) por `Boss03.Sound` (`src/effects.js`):
`rumble, crack, thud, impact, hit, warn, warn3, whoosh, dodge, chime, roar`.
Para usar arquivos do Everheart, troque o corpo de `Sound.play(name)` mantendo os mesmos nomes. Desligar: `Boss03.Sound.on = false`.
