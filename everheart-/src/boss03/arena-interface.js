/* INTERFACE DA ARENA + ARENA TEMPORÁRIA.
   O chefe só conversa com a arena por este contrato (nenhum cenário fica dentro da lógica do chefe).
   Para integrar ao Everheart: crie um objeto com os mesmos membros e passe em `new Colosso({ arena })`.

   CONTRATO (ArenaAdapter):
     groundY            número  y do chão (base 320x180) onde os pés do chefe e do jogador pisam
     left, right        números limites andáveis da arena
     fightLeft, fightRight  região de combate; se o jogador sair dela, o chefe desiste e volta para casa
     homeX              x do ponto inicial (onde fica a rocha)
     resolveX(oldX,newX,halfWidth) -> x permitido (respeita limites e obstáculos/paredes)
     draw(ctx, time)    desenha o cenário (coordenadas base 320x180; o ctx já está escalado) */
(function (B3) {
  'use strict';
  B3.ARENA_CONTRACT = ['groundY', 'left', 'right', 'fightLeft', 'fightRight', 'homeX', 'resolveX', 'draw'];
  B3.validateArena = function (a) { const miss = B3.ARENA_CONTRACT.filter(k => a[k] === undefined); if (miss.length) throw new Error('Arena sem: ' + miss.join(', ')); return true; };

  // ARENA TEMPORÁRIA — SUBSTITUIR PELA ARENA OFICIAL DO EVERHEART
  class TempArena {
    constructor() {
      this.groundY = 150; this.left = 8; this.right = 312; this.fightLeft = 56; this.fightRight = 312; this.homeX = 246;
      this.blockers = [];   // paredes/obstáculos: [{x0,x1}] (vazio na arena temporária; o contrato já suporta)
    }
    resolveX(oldX, newX, half) {
      let x = B3.clamp(newX, this.left + half, this.right - half);
      for (const b of this.blockers) {                       // não atravessa obstáculos
        if (oldX + half <= b.x0 && x + half > b.x0) x = b.x0 - half;
        if (oldX - half >= b.x1 && x - half < b.x1) x = b.x1 + half;
      }
      return x;
    }
    draw(ctx, time) {
      const W = 320, H = 180, g = this.groundY;
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0f1022'); gr.addColorStop(.7, '#1b1a38'); gr.addColorStop(1, '#232244'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#171630'; for (let i = 0; i < 9; i++) { const x = i * 40 + 6, h = 18 + (i * 37 % 26); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 18, 0); ctx.lineTo(x + 9, h); ctx.fill(); }   // estalactites
      ctx.fillStyle = '#1d1c3a'; for (let i = 0; i < 7; i++) { const x = i * 52 - 10; ctx.fillRect(x, 70 + (i % 3) * 8, 30, g - 70); }                                         // colunas ao fundo
      ctx.fillStyle = '#2a2748'; ctx.fillRect(0, g, W, H - g); ctx.fillStyle = '#3a3660'; ctx.fillRect(0, g, W, 2);
      ctx.fillStyle = '#211f3d'; for (let i = 0; i < 26; i++) ctx.fillRect((i * 13) % W, g + 6 + (i * 7) % 20, 8, 1);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '7px monospace'; ctx.fillText('ARENA TEMPORÁRIA (teste)', 6, 10);
      ctx.fillStyle = 'rgba(255,90,90,.35)'; ctx.fillRect(this.fightLeft - 1, g - 6, 1, 6);  // marca do limite de fuga
    }
  }
  B3.TempArena = TempArena;
})(globalThis.Boss03 = globalThis.Boss03 || {});
