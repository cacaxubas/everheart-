# Efeitos

Todos os efeitos são desenhados em código (nenhum arquivo de imagem), em `src/effects.js`:
partículas de pedra e energia (`Effects.burst`), onda de choque no chão (`Effects.ring`), tremor de tela (`Effects.shake`),
indicador de golpe com 3 piscadas (`Indicators.zone`), área de perigo da fúria (`Indicators.fury`) e marcador `!` (`Indicators.marker`).
Cores: perigo = vermelho `CONFIG.colors.danger`; energia do golem = `CONFIG.colors.core` (mint). São cores diferentes de propósito, para o aviso nunca ser confundido com o brilho do chefe.
