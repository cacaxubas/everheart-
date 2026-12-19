/* Movimentação: caminhada a 60% da velocidade do jogador, giro, perseguição e limites da arena. */
(function (B3) {
  'use strict';
  const C = B3.CONFIG;
  const Movement = {
    speed(b) { const ps = b.hooks.getPlayerSpeed ? b.hooks.getPlayerSpeed() : C.playerWalkSpeed; return B3.APPROVED.walkSpeedRatio * ps; },
    walkToward(b, tx, speed, dt) {                       // retorna true se saiu do lugar
      const d = tx - b.x, step = Math.sign(d) * Math.min(Math.abs(d), speed * dt), nx = b.arena.resolveX(b.x, b.x + step, C.body.halfWidth);
      const moved = Math.abs(nx - b.x) > 1e-6; b.x = nx; return moved;
    },
    faceToward(b, tx) {
      const want = Math.sign(tx - b.x) || b.dir;
      if (want !== b.dir && !b.turn) { b.turn = { from: b.dir, to: want, t: 0 }; b.anim.play(want < 0 ? 'turn_left' : 'turn_right', { duration: C.turn.time, blend: .05, restart: true }); }
    },
    updateTurn(b, dt) {
      if (!b.turn) return; b.turn.t += dt; const u = Math.min(1, b.turn.t / C.turn.time);
      b.renderDir = b.turn.from + (b.turn.to - b.turn.from) * u; if (u >= 1) { b.dir = b.turn.to; b.renderDir = b.dir; b.turn = null; }
    }
  };
  B3.Movement = Movement;
})(globalThis.Boss03 = globalThis.Boss03 || {});
