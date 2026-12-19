/* Colosso Rúnico — miniboss 03. Junta animação, IA, combate, movimento, esquiva, efeitos e baú.
   USO:  const boss = new Boss03.Colosso({ arena, hooks });  boss.update(dt);  boss.draw(ctx, time);  boss.interact();  boss.takeDamage(n); */
(function (B3) {
  'use strict';
  const C = B3.CONFIG, A = B3.APPROVED;
  const NOOP = () => {};
  class Colosso {
    constructor(o) {
      C.validate(); B3.validateArena(o.arena);
      this.arena = o.arena; this.cfg = C;
      this.hooks = Object.assign({ getPlayer: () => null, getPlayerSpeed: null, damageHearts: NOOP, instantKill: NOOP, setCombatLocked: NOOP, onDodgeSuccess: NOOP, onReward: NOOP, onEvent: NOOP }, o.hooks || {});
      this.anim = new B3.Animator(); this.dodge = new B3.DodgeSystem(C.dodge); this.dodge.onSuccess = () => { this.emit('dodge_success', {}); B3.Sound.play('dodge'); this.hooks.onDodgeSuccess(); };
      this.chest = new B3.RewardChest(this); this.rewards = this.chest.rewards; this.events = [];
      this.reset();
    }
    reset() {
      this.state = 'rock'; this.t = 0; this.time = 0; this.hp = A.hp; this.x = this.arena.homeX; this.dir = -1; this.renderDir = -1; this.turn = null; this.air = 0;
      this.step = 0; this.atk = null; this.zone = null; this.flash = { index: -1, alpha: 0 }; this.hurtT = 0; this.wakeStage = ''; this.dyingStage = ''; this.jumpPhase = '';
      this.dodge.disarm(); this.anim.play('rock_sleep', { restart: true }); B3.Effects.reset();
      this.chest.state = 'hidden'; this.chest.used = false; this.rewards.delivered = false;
    }
    emit(name, data) { this.events.push({ name, t: this.time, data }); this.hooks.onEvent(name, data); }
    play(name, o) { this.anim.play(name, o); }
    playerRect() { const p = this.hooks.getPlayer(); return p ? p.getRect() : { x: -999, y: 0, w: 10, h: 14 }; }
    playerCenterX() { const r = this.playerRect(); return r.x + r.w / 2; }
    outsideFight(pc) { return pc < this.arena.fightLeft || pc > this.arena.fightRight; }
    isCinematic() { return this.state === 'wake'; }
    isActive() { return ['chase', 'tele', 'after', 'fury', 'jump', 'vuln', 'pull'].indexOf(this.state) >= 0; }
    update(dt) {
      dt = Math.min(dt, .05); this.time += dt; this.t += dt; this.dodge.time = this.time;
      B3.BossAI.update(this, dt); this.anim.update(dt); this.chest.update(dt); B3.Effects.update(dt);
    }
    hurtbox() { return B3.Combat.hurtbox(this); }
    takeDamage(n) { return B3.Combat.damage(this, n); }
    startRetreat() { this.state = 'retreat'; this.t = 0; this.dodge.disarm(); this.atk = null; this.zone = null; this.flash = { index: -1, alpha: 0 }; this.emit('retreat', {}); }
    die() { this.state = 'dying'; this.t = 0; this.dyingStage = ''; this.dodge.disarm(); this.atk = null; this.zone = null; this.air = 0; this.flash = { index: -1, alpha: 0 }; this.hooks.setCombatLocked(false); B3.Effects.shake(5, .4); B3.Sound.play('roar'); this.emit('dying', {}); }
    // C: acorda a rocha ou abre o baú. Retorna true se consumiu a tecla.
    interact() {
      const px = this.playerCenterX();
      if (this.state === 'rock' && Math.abs(px - this.x) <= C.interactRange) { this.state = 'wake'; this.t = 0; this.wakeStage = ''; this.hooks.setCombatLocked(true); B3.Sound.play('rumble'); this.emit('wake_start', {}); return true; }
      if (this.chest.interact(px)) return true;
      return false;
    }
    showMarker() { const px = this.playerCenterX(); return (this.state === 'rock' && Math.abs(px - this.x) <= C.interactRange) || this.chest.near(px); }
    // persistência (conectar ao sistema de progresso do Everheart)
    getSaveState() { return { defeated: this.state === 'dead', chest: this.chest.getState() }; }
    setSaveState(s) { if (!s) return; if (s.defeated) { this.reset(); this.state = 'dead'; this.hp = 0; this.anim.play('rock_sleep', { restart: true }); this.chest.x = this.x + C.chest.offsetX; this.chest.setState(s.chest || { appeared: true, opened: false }); } }
    getRenderState() { const p = Object.assign({}, this.anim.pose); if (this.hurtT > 0) { const f = this.hurtT / .18; p.flash = Math.max(p.flash, f); p.tx -= 3 * f; } return { pose: p, sx: this.renderDir, frame: Math.floor(this.time * 30) }; }
    _sprite() {
      if (this._cv) return this._cv; if (typeof document === 'undefined') return null; const R = B3.GolemRenderer;
      this._cv = document.createElement('canvas'); this._cv.width = R.W; this._cv.height = R.H; this._cx = this._cv.getContext('2d'); this._buf = R.createBuffer(); return this._cv;
    }
    draw(ctx, time) {
      const R = B3.GolemRenderer, g = this.arena.groundY, cv = this._sprite();
      // sombra no chão (diminui quando ele sobe)
      const hi = Math.min(1, -this.air / C.fury.jumpHeight), sw = (this.state === 'rock' || this.state === 'dead' ? 40 : 36) * (1 - hi * .65);
      ctx.globalAlpha = .4 * (1 - hi * .6); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(this.x, g + 1, sw, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      if (cv) { R.render(this._buf, this.getRenderState()); this._cx.putImageData(new ImageData(this._buf.d, R.W, R.H), 0, 0); ctx.drawImage(cv, 0, 0, R.W, R.OY + 8, Math.round(this.x - R.OX), Math.round(g + this.air - R.OY), R.W, R.OY + 8); }   // recorta 8 px abaixo do chão: o punho fica enterrado
      this.chest.draw(ctx, time);
      B3.Effects.draw(ctx, g);
      // indicadores de perigo por cima de tudo (não somem atrás do personagem)
      if (this.state === 'tele' && this.zone) B3.Indicators.zone(ctx, this.zone, g, this.flash.alpha, this.flash.index === 2);
      if (this.state === 'fury' || this.state === 'jump') B3.Indicators.fury(ctx, this.x, g, C.fury.radius, time, this.state === 'fury' ? .6 + .4 * Math.min(1, this.t / A.timing.furyPrep) : 1);
      if (this.showMarker()) B3.Indicators.marker(ctx, this.chest.near(this.playerCenterX()) ? this.chest.x : this.x, g - (this.state === 'rock' ? 66 : 28), time);
    }
  }
  B3.Colosso = Colosso;
})(globalThis.Boss03 = globalThis.Boss03 || {});
