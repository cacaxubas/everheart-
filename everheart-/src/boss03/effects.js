/* Efeitos visuais (partículas, ondas, tremor), indicadores de perigo, marcador "!" e sons (WebAudio, sem arquivos). */
(function (B3) {
  'use strict';
  const parts = [], rings = []; let shakeT = 0, shakeDur = 1, shakeAmp = 0;
  const Effects = {
    reset() { parts.length = 0; rings.length = 0; shakeT = 0; },
    count() { return parts.length; },
    burst(x, y, n, col, spd, life, grav) {
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = spd * (.3 + Math.random());
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * .5, life: life * (.6 + Math.random() * .6), t: 0, c: col, g: grav === undefined ? 260 : grav, s: 1 + ((Math.random() * 2) | 0) }); }
    },
    ring(x, y, maxR, dur, col) { rings.push({ x, y, maxR, dur, t: 0, c: col }); },
    shake(amp, dur) { shakeAmp = amp; shakeT = dur; shakeDur = dur; },
    shakeOffset() { if (shakeT <= 0) return [0, 0]; const a = shakeAmp * (shakeT / shakeDur); return [(Math.random() - .5) * 2 * a, (Math.random() - .5) * 2 * a]; },
    update(dt) {
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.life) parts.splice(i, 1); }
      for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > rings[i].dur) rings.splice(i, 1); }
      if (shakeT > 0) shakeT -= dt;
    },
    draw(ctx, groundY) {
      for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
      ctx.globalAlpha = 1;
      for (const r of rings) { const u = r.t / r.dur, R = r.maxR * u; ctx.globalAlpha = 1 - u; ctx.strokeStyle = r.c; ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(r.x, groundY - 2, R, Math.max(2, R * .12), 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  };
  // ---- indicadores de perigo (desenhados por cima do chefe e do jogador, com contraste forte)
  const Indicators = {
    zone(ctx, z, groundY, alpha, strong) {
      const w = z.x1 - z.x0, red = B3.CONFIG.colors.danger;
      ctx.globalAlpha = .12; ctx.strokeStyle = red; ctx.lineWidth = 1; ctx.strokeRect(z.x0 + .5, groundY - 3.5, w, 8);             // contorno discreto sempre visível
      if (alpha > 0) {
        ctx.globalAlpha = Math.min(1, alpha); ctx.fillStyle = red; ctx.fillRect(z.x0, groundY - 3, w, 7);
        ctx.globalAlpha = Math.min(1, alpha) * .22; ctx.fillRect(z.x0, groundY - z.height, w, z.height);                          // coluna da área atingida
        if (strong) { ctx.globalAlpha = 1; ctx.fillStyle = '#fff3b0'; ctx.fillRect(z.x0, groundY - 1, w, 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(z.x0 + 1, groundY - z.height + 1, w - 2, z.height + 2); }
      }
      ctx.globalAlpha = 1;
    },
    fury(ctx, x, groundY, r, t, alpha) {
      const red = B3.CONFIG.colors.danger, pulse = .5 + .5 * Math.sin(t * 14);
      ctx.globalAlpha = (.22 + .18 * pulse) * alpha; ctx.fillStyle = red; ctx.beginPath(); ctx.ellipse(x, groundY - 1, r, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = .9 * alpha; ctx.strokeStyle = pulse > .5 ? '#fff3b0' : red; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, groundY - 1, r, 13, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    },
    marker(ctx, x, y, t) { const b = Math.round(Math.sin(t * 8) * 1.5); ctx.fillStyle = '#1b1220'; ctx.fillRect(x - 3, y + b - 1, 6, 12); ctx.fillStyle = '#ffd54a'; ctx.fillRect(x - 2, y + b, 4, 7); ctx.fillRect(x - 2, y + b + 9, 4, 2); }
  };
  // ---- sons (gerados; sem arquivos de áudio)
  const Sound = {
    ac: null, on: true,
    _ctx() { if (this.ac) return this.ac; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null; try { this.ac = new A(); } catch (e) { return null; } return this.ac; },
    tone(f, d, type, vol, f2) { const ac = this._ctx(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, ac.currentTime); if (f2) o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + d); g.gain.value = vol || .05; o.connect(g); g.connect(ac.destination); o.start(); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.stop(ac.currentTime + d); },
    noise(d, vol, f) { const ac = this._ctx(); if (!ac) return; const n = ac.sampleRate * d, buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = buf; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f || 600; const g = ac.createGain(); g.gain.value = vol || .08; g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start(); },
    play(name) { if (!this.on) return; try { switch (name) {
      case 'rumble': this.noise(1.2, .1, 180); break; case 'crack': this.noise(.12, .08, 3000); break; case 'thud': this.tone(90, .35, 'sine', .12, 38); this.noise(.25, .09, 260); break;
      case 'impact': this.tone(70, .6, 'sine', .16, 28); this.noise(.5, .14, 400); break; case 'hit': this.tone(180, .12, 'sawtooth', .06, 70); break;
      case 'warn': this.tone(520, .06, 'square', .04); break; case 'warn3': this.tone(880, .1, 'square', .06); break; case 'whoosh': this.noise(.3, .06, 1200); break;
      case 'dodge': this.tone(660, .12, 'triangle', .06, 990); break; case 'chime': this.tone(880, .25, 'triangle', .06, 1320); break; case 'roar': this.tone(120, .8, 'sawtooth', .09, 60); this.noise(.6, .08, 500); break;
    } } catch (e) { /* sem áudio */ } }
  };
  B3.Effects = Effects; B3.Indicators = Indicators; B3.Sound = Sound;
})(globalThis.Boss03 = globalThis.Boss03 || {});
