/* Baú de recompensa + sistema de recompensas INDEPENDENTE.
   Nenhuma recompensa foi definida: o baú abre, executa a animação e chama deliver(), que hoje não entrega nada.
   Para definir depois:  boss.rewards.configure({ id, name, qty, type, icon, deliver(host){...} })  */
(function (B3) {
  'use strict';
  class RewardSystem {
    constructor() { this.reward = null; this.delivered = false; this.host = null; }
    configure(reward) { this.reward = reward; }           // {id,name,qty,type,icon,deliver(host)}
    deliver() {
      if (this.delivered) return false;                    // entrega única (anti-duplicação)
      this.delivered = true;
      if (this.reward && typeof this.reward.deliver === 'function') this.reward.deliver(this.host);
      if (this.host && this.host.onReward) this.host.onReward(this.reward);   // reward = null enquanto indefinida
      return true;
    }
  }
  class RewardChest {
    constructor(boss) { this.boss = boss; this.rewards = new RewardSystem(); this.rewards.host = boss.hooks; this.state = 'hidden'; this.t = 0; this.x = 0; this.used = false; }
    appear(x) { this.x = x; this.state = 'appearing'; this.t = 0; B3.Effects.burst(x, this.boss.arena.groundY - 6, 16, '#ffd54a', 110, .7, 80); B3.Sound.play('chime'); }
    near(px) { return this.state === 'closed' && !this.used && Math.abs(px - this.x) <= B3.CONFIG.chest.interactRange; }
    interact(px) {                                          // C: abre uma única vez
      if (!this.near(px)) return false; this.used = true; this.state = 'opening'; this.t = 0; B3.Sound.play('crack'); return true;
    }
    update(dt) {
      if (this.state === 'hidden') return; this.t += dt; const C = B3.CONFIG.chest;
      if (this.state === 'appearing' && this.t >= C.appear) { this.state = 'closed'; this.t = 0; this.boss.emit('chest_ready', {}); }
      else if (this.state === 'opening' && this.t >= C.open) { this.state = 'open'; this.t = 0; B3.Sound.play('chime'); B3.Effects.burst(this.x, this.boss.arena.groundY - 14, 18, '#ffd54a', 120, .8, 60); this.rewards.deliver(); this.boss.emit('chest_opened', {}); }
    }
    getState() { return { appeared: this.state !== 'hidden', opened: this.used }; }
    setState(s) { if (!s || !s.appeared) return; this.x = this.x || this.boss.x + B3.CONFIG.chest.offsetX; this.used = !!s.opened; this.state = s.opened ? 'open' : 'closed'; if (s.opened) this.rewards.delivered = true; }
    draw(ctx, time) {
      if (this.state === 'hidden') return; const g = this.boss.arena.groundY, C = B3.CONFIG.chest; let x = Math.round(this.x - 11), y = g, lid = 0, pop = 0;
      if (this.state === 'appearing') { const u = Math.min(1, this.t / C.appear); pop = (1 - u) * 26 * (1 - u); }
      if (this.state === 'opening') lid = Math.min(1, this.t / C.open); if (this.state === 'open') lid = 1;
      y -= Math.round(pop);
      ctx.fillStyle = '#12101c'; ctx.fillRect(x - 1, y - 14, 24, 15);                       // contorno
      ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x, y - 12, 22, 12); ctx.fillStyle = '#5a3418'; ctx.fillRect(x, y - 12, 22, 2); ctx.fillStyle = '#946032'; ctx.fillRect(x + 2, y - 9, 18, 1);
      ctx.fillStyle = '#aab0bd'; ctx.fillRect(x - 1, y - 5, 24, 3); ctx.fillRect(x + 9, y - 12, 4, 12);                   // cintas de ferro
      ctx.fillStyle = '#e5b94f'; ctx.fillRect(x - 1, y - 14 + 2, 3, 14); ctx.fillRect(x + 20, y - 12, 3, 12);              // cantoneiras douradas
      const ly = y - 17 - Math.round(lid * 7); ctx.fillStyle = '#12101c'; ctx.fillRect(x - 1, ly - 1, 24, 7); ctx.fillStyle = '#8a5a32'; ctx.fillRect(x, ly, 22, 5); ctx.fillStyle = '#9a6a3c'; ctx.fillRect(x + 1, ly, 20, 2); ctx.fillStyle = '#aab0bd'; ctx.fillRect(x + 9, ly, 4, 5);
      ctx.globalAlpha = .6 + .4 * Math.sin(time * 6); ctx.fillStyle = 'rgb(' + B3.CONFIG.colors.core.join(',') + ')'; ctx.fillRect(x + 10, y - 8, 2, 3); ctx.globalAlpha = 1;   // runa brilhante
      if (lid > 0) { ctx.globalAlpha = lid * .5; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x + 3, y - 20, 16, 5); ctx.globalAlpha = 1; }
    }
  }
  B3.RewardSystem = RewardSystem; B3.RewardChest = RewardChest;
})(globalThis.Boss03 = globalThis.Boss03 || {});
