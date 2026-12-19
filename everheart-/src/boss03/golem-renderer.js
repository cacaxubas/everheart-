/* Renderizador do golem em pixel art. Funciona SEM DOM (só um buffer RGBA), então roda no navegador e em Node (exportação de sprites/testes).
   Cada quadro é desenhado em código: formas com contorno de 1 px, sombreamento em 4 tons, textura de pedra, musgo e brilho da cor do núcleo. */
(function (B3) {
  'use strict';
  const W = 240, H = 200, OX = 120, OY = 160, S0 = 1.3;   // S0 = escala do corpo (colosso)      // buffer do sprite; (OX,OY) = ponto do chão sob o corpo
  const PAL = { ol: [21, 18, 31], sh: [43, 39, 64], md: [68, 62, 98], lt: [106, 99, 144], hi: [143, 136, 184], ms: [39, 64, 47], mm: [61, 106, 69], ml: [95, 154, 92] };
  const LX = -.55, LY = -.83;

  function createBuffer() { return { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) }; }
  function put(b, x, y, c, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; b.d[i] = c[0]; b.d[i + 1] = c[1]; b.d[i + 2] = c[2]; b.d[i + 3] = a === undefined ? 255 : a; }
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function vnoise(x, y, s, cell) {
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell), fx = x / cell - gx, fy = y / cell - gy;
    const a = hash(gx, gy, s), b = hash(gx + 1, gy, s), c = hash(gx, gy + 1, s), d = hash(gx + 1, gy + 1, s);
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const sdEll = (cx, cy, rx, ry, p) => (x, y) => { const ax = Math.abs((x - cx) / rx), ay = Math.abs((y - cy) / ry); return (Math.pow(Math.pow(ax, p) + Math.pow(ay, p), 1 / p) - 1) * Math.min(rx, ry); };
  const sdCap = (ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-6; return (x, y) => { let t = ((x - ax) * dx + (y - ay) * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(ax + dx * t - x, ay + dy * t - y) - r; }; };

  function fill(b, sdf, x0, y0, x1, y1, o) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W - 1, Math.ceil(x1)); y1 = Math.min(H - 1, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + .5, py = y + .5, d = sdf(px, py); if (d > 1) continue;
      if (d > 0) { put(b, x, y, PAL.ol); continue; }
      let gx = sdf(px + 1, py) - sdf(px - 1, py), gy = sdf(px, py + 1) - sdf(px, py - 1); const gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl;
      const lit = gx * LX + gy * LY, edge = -d, lx = x - o.ox | 0, ly = y - o.oy | 0;
      let v = lit * .9 + (hash(lx, ly, o.seed) - .5) * .5; if (edge > 3.5) v -= .1;
      if (edge < 1.6 && lit > .25) v += .5; if (edge < 1.6 && lit < -.3) v -= .3;
      let c = v > .62 ? PAL.hi : v > .3 ? PAL.lt : v > -.15 ? PAL.md : PAL.sh;
      const mo = vnoise(lx, ly, o.seed + 7, 5); if (mo > .64 && edge > 1 && lit < .6) c = lit > .25 ? PAL.ml : mo > .8 ? PAL.mm : PAL.ms;
      const h = hash(lx, ly, o.seed + 3); if (edge > 1.5) { if (h > .965) c = PAL.sh; else if (h < .02) c = PAL.lt; }
      put(b, x, y, c);
    }
  }
  const ell = (b, cx, cy, rx, ry, seed, p) => fill(b, sdEll(cx, cy, rx, ry, p || 2.4), cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, { seed, ox: cx, oy: cy });
  const cap = (b, ax, ay, bx, by, r, seed) => fill(b, sdCap(ax, ay, bx, by, r), Math.min(ax, bx) - r - 2, Math.min(ay, by) - r - 2, Math.max(ax, bx) + r + 2, Math.max(ay, by) + r + 2, { seed, ox: ax, oy: ay });
  function blend(b, x, y, c, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; if (!b.d[i + 3]) return; for (let k = 0; k < 3; k++) b.d[i + k] = b.d[i + k] * (1 - a) + c[k] * a; }
  function line(b, x0, y0, x1, y1, c, a) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let n = 0; n < 400; n++) { blend(b, x0, y0, c, a); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function halo(b, cx, cy, r, inten, col) {
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, Math.ceil(cx + r)); x++) {
      const d = Math.hypot(x + .5 - cx, y + .5 - cy) / r; if (d >= 1) continue; const a = Math.pow(1 - d, 2) * inten, i = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) b.d[i + k] = Math.min(255, b.d[i + k] + col[k] * a); b.d[i + 3] = Math.max(b.d[i + 3], Math.min(255, a * 230));
    }
  }
  const CHUNKS = [
    { x: 0, y: -24, rx: 28, ry: 22, dx: 0, dy: -20 }, { x: -22, y: -12, rx: 18, ry: 12, dx: -28, dy: -4 }, { x: 22, y: -14, rx: 20, ry: 13, dx: 30, dy: -4 },
    { x: -6, y: -40, rx: 16, ry: 11, dx: -12, dy: -30 }, { x: 12, y: -36, rx: 14, ry: 10, dx: 18, dy: -26 }, { x: -32, y: -4, rx: 11, ry: 6, dx: -38, dy: 2 }, { x: 32, y: -5, rx: 12, ry: 6, dx: 38, dy: 2 }
  ];
  const CRACKS = [[-14, -30, -4, -22], [-4, -22, 4, -30], [4, -30, 12, -20], [-22, -10, -14, -18], [14, -12, 24, -18], [-6, -40, 2, -32], [6, -8, 12, -2]];

  // estado: { pose, sx (direção, -1..1, fracionário no giro), frame }
  function render(buf, s) {
    buf.d.fill(0);
    const p = s.pose, sx = s.sx, k = Math.max(0, p.body), c = p.collapse, asx = Math.max(.14, Math.abs(sx));
    const core = B3.CONFIG ? B3.CONFIG.colors.core : [89, 255, 207];
    const fr = s.frame | 0, jx = p.shake ? Math.round((hash(fr, 1, 9) - .5) * 2 * p.shake) : 0, jy = p.shake ? Math.round((hash(fr, 2, 9) - .5) * p.shake) : 0;
    const J = (x, y) => [OX + jx + x * (1 + .5 * c) * sx * k * S0, OY + jy + y * (1 - .85 * c) * k * S0];
    // ---- rocha (disfarce / pilha final)
    if (p.rock > .02) {
      for (let i = 0; i < CHUNKS.length; i++) {
        const ch = CHUNKS[i], sp = p.split, r = p.rock;
        const RS = 1.3, cx = OX + jx + (ch.x * r + ch.dx * sp * .6) * RS, cy = OY + jy + (ch.y + ch.dy * sp * .35) * r * RS;
        ell(buf, cx, cy, ch.rx * r * RS, ch.ry * r * RS, 20 + i, 2.3);
      }
      if (p.crack > .02) { const a = Math.min(1, p.crack) * (.4 + .6 * Math.max(.25, p.glow + .4)); CRACKS.forEach((l) => { const x0 = OX + jx + l[0] * p.rock * 1.3, y0 = OY + jy + l[1] * p.rock * 1.3, x1 = OX + jx + l[2] * p.rock * 1.3, y1 = OY + jy + l[3] * p.rock * 1.3; line(buf, x0, y0, x1, y1, core, a); halo(buf, (x0 + x1) / 2, (y0 + y1) / 2, 8, a * .5, core); }); }
    }
    if (k > .03) {
      const sc = (x, y) => J(x, y);
      const rad = (v) => v * k * S0, rx_ = (v) => Math.max(1.5, v * k * S0 * asx);
      const tx = p.tx, ty = p.ty;
      const sL = [tx + 13, ty - 9], sR = [tx - 9, ty - 9], hL = [tx + 6, ty + 15], hR = [tx - 8, ty + 15];
      const leg = (h, f) => [h[0] + (f[0] - h[0]) * p.legGrow, h[1] + (f[1] - h[1]) * p.legGrow];
      const arm = (s0, h) => [s0[0] + (h[0] - s0[0]) * p.armGrow, s0[1] + (h[1] - s0[1]) * p.armGrow];
      const joint2 = (a, bb, forward, r1, r2, seed) => {
        const dx = bb[0] - a[0], dy = bb[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = dy / l, ny = -dx / l;
        if (forward) { if (nx < 0) { nx = -nx; ny = -ny; } } else if (ny < 0) { nx = -nx; ny = -ny; }
        const e = [(a[0] + bb[0]) / 2 + nx * l * .18, (a[1] + bb[1]) / 2 + ny * l * .18];
        const A = sc(a[0], a[1]), E = sc(e[0], e[1]), Bq = sc(bb[0], bb[1]);
        cap(buf, A[0], A[1], E[0], E[1], rad(r1), seed); cap(buf, E[0], E[1], Bq[0], Bq[1], rad(r2), seed + 1); return Bq;
      };
      const legsOn = p.legGrow > .05, armsOn = p.armGrow > .05;
      const fL = leg(hL, [p.fLx, p.fLy]), fR = leg(hR, [p.fRx, p.fRy]);
      // ordem: perna longe, braço longe, tronco, perna perto, cabeça, braço perto
      if (legsOn) { const f = joint2(hR, fR, true, 10, 9, 40); ell(buf, f[0], f[1] + rad(1), rx_(13), rad(6), 44, 2.2); }
      if (armsOn) { const hh = arm(sR, [p.aRx, p.aRy]); const q = sc(sR[0], sR[1]); ell(buf, q[0], q[1], rx_(11), rad(11), 50, 2.2); const e = joint2(sR, hh, false, 9, 9.5, 52); ell(buf, e[0], e[1], rx_(10), rad(10), 56, 2.3); runes(buf, sc, sR, hh, p.glow, core, rad, 1); }
      const T = sc(tx, ty); ell(buf, T[0], T[1], rx_(p.trx + 3), rad(p.try + 3), 1, 3);
      // ombros/rochas decorativas e cristas de pedra
      const tp = sc(tx - 4, ty - p.try + 2); ell(buf, tp[0], tp[1], rx_(9), rad(5), 61, 2.2); const tp2 = sc(tx + 8, ty - p.try + 1); ell(buf, tp2[0], tp2[1], rx_(7), rad(4), 62, 2.2);
      if (legsOn) { const f = joint2(hL, fL, true, 11, 10, 30); ell(buf, f[0], f[1] + rad(1), rx_(14), rad(6), 34, 2.2); }
      const Hd = sc(p.hx, p.hy + 4); ell(buf, Hd[0], Hd[1], rx_(p.hdx + 4), rad(p.hdy + 2), 3, 3);
      const br = sc(p.hx - 3, p.hy - p.hdy + 1); ell(buf, br[0], br[1], rx_(7), rad(3), 63, 2.2);
      // núcleo e rachaduras do peito
      const CC = sc(tx - 2, ty - 6), inten = .25 + .75 * p.glow;
      CRACKS_T.forEach((l) => { const a = sc(tx - 2 + l[0], ty - 6 + l[1]), bq = sc(tx - 2 + l[2], ty - 6 + l[3]); line(buf, a[0], a[1], bq[0], bq[1], core, .35 + .6 * p.glow); });
      const sdC = sdEll(CC[0], CC[1], Math.max(1.5, 7 * k * S0 * asx), 8 * k * S0, 1.5);
      for (let y = Math.floor(CC[1] - 12); y <= Math.ceil(CC[1] + 12); y++) for (let x = Math.floor(CC[0] - 12); x <= Math.ceil(CC[0] + 12); x++) {
        const d = sdC(x + .5, y + .5); if (d > 1) continue; if (d > 0) { put(buf, x, y, PAL.ol); continue; }
        const f = Math.min(1, -d / 4), cc = core.map((v, i) => Math.round(v * (.28 + .72 * inten) * (.75 + .25 * f) + (i === 0 ? 20 : 0) * f)); put(buf, x, y, cc);
      }
      halo(buf, CC[0], CC[1], 20 * k * S0 / 1.3, .55 * inten, core);
      const E = sc(p.hx + 6, p.hy - 1); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) put(buf, E[0] + i * (sx < 0 ? -1 : 1), E[1] + j, core.map(v => Math.round(v * (.5 + .5 * inten)))); halo(buf, E[0], E[1], 7 * k, .5 * inten, core);
      if (armsOn) { const hh = arm(sL, [p.aLx, p.aLy]); const q = sc(sL[0], sL[1]); ell(buf, q[0], q[1], rx_(13), rad(12), 70, 2.2); const e = joint2(sL, hh, false, 10.5, 11, 72); ell(buf, e[0], e[1], rx_(12), rad(12), 76, 2.3); runes(buf, sc, sL, hh, p.glow, core, rad, 0); }
    }
    if (p.flash > .01) for (let i = 0; i < buf.d.length; i += 4) if (buf.d[i + 3]) for (let q = 0; q < 3; q++) buf.d[i + q] += (255 - buf.d[i + q]) * p.flash;
    return buf;
  }
  const b_ = (b) => b;
  const CRACKS_T = [[-9, -7, -3, -2], [9, -9, 4, -3], [-6, 9, -2, 3], [10, 8, 4, 3], [-2, -14, 0, -8]];
  function runes(buf, sc, a, h, glow, core, rad, style) {
    const al = .25 + .75 * glow;
    for (let n = 0; n < 3; n++) { const t = .35 + n * .2, x = a[0] + (h[0] - a[0]) * t, y = a[1] + (h[1] - a[1]) * t, P0 = sc(x, y);
      if (style === 0) line(buf, P0[0] - 2, P0[1], P0[0] + 2, P0[1], core, al); else { line(buf, P0[0] - 2, P0[1] - 1, P0[0], P0[1] + 1, core, al); line(buf, P0[0], P0[1] + 1, P0[0] + 2, P0[1] - 1, core, al); } }
  }
  B3.GolemRenderer = { W, H, OX, OY, createBuffer, render };
})(globalThis.Boss03 = globalThis.Boss03 || {});
