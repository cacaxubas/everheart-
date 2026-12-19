/* Sistema de esquiva com SHIFT.
   Regra: só vale um APERTO (borda de descida da tecla) dentro da janela da 3ª piscada.
   Segurar SHIFT desde antes NÃO conta (não gera novo evento). Antes ou depois da janela, não conta. */
(function (B3) {
  'use strict';
  class DodgeSystem {
    constructor(cfg) { this.cfg = cfg; this.time = 0; this.win = null; this.onSuccess = null; this.lastPress = -1; }
    arm(t0, t1) { this.win = { t0, t1, success: false }; }           // janela absoluta (relógio do jogo)
    disarm() { this.win = null; }
    press(at) {                                                        // chamado a cada APERTO de SHIFT
      const t = at === undefined ? this.time : at; this.lastPress = t; const w = this.win;
      if (w && !w.success && t >= w.t0 && t <= w.t1) { w.success = true; if (this.onSuccess) this.onSuccess(); return true; }
      return false;
    }
    consume() { const ok = !!(this.win && this.win.success); this.win = null; return ok; }
    isWindowOpen() { return !!this.win && this.time >= this.win.t0 && this.time <= this.win.t1; }
    bindKeyboard(target, codes) { codes = codes || ['ShiftLeft', 'ShiftRight']; target.addEventListener('keydown', (e) => { if (!e.repeat && codes.indexOf(e.code) >= 0) this.press(); }); }
  }
  B3.DodgeSystem = DodgeSystem;
})(globalThis.Boss03 = globalThis.Boss03 || {});
