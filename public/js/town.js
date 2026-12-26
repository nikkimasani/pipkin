/* The town and farm on a canvas: blended ground, things sorted by depth, and Pip's moves. */
const BLOCK = 'TFf_~IC';
const THEMES = { T: { ramp: C.grass, path: C.path }, F: { ramp: C.field, path: C.path }, I: { ramp: C.floor, path: C.plate, slab: 12, bare: 1 }, C: { ramp: C.grass, path: C.slab, slab: 12 } };
/* ---------- ground: worked out once per map, pixel by pixel ---------- */
function paintGround(at, x0, y0, W, H, theme) { // x0, y0: the top left corner, in art pixels
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], memo = {}, col = h => memo[h] ||= rgb(h);
  const soft = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; return (rnd(a, b, s) * (1 - u) + rnd(a + 1, b, s) * u) * (1 - v) + (rnd(a, b + 1, s) * (1 - u) + rnd(a + 1, b + 1, s) * u) * v; };
  const blend = (px, py, test) => { const x = px / TS - .5, y = py / TS - .5, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, m = (i, j) => test(at(i, j)) ? 1 : 0; return (m(a, b) * (1 - u) + m(a + 1, b) * u) * (1 - v) + (m(a, b + 1) * (1 - u) + m(a + 1, b + 1) * u) * v; };
  const { path, slab, bare } = theme, walk = k => !BLOCK.includes(k), wet = k => k === '~', dirt = k => k === 'w' || k === 'm', ramp = theme.ramp;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i + x0, y = j + y0, wob = (soft(x / 5, y / 5, 1) - .5) * (slab ? .02 : .17), p = blend(x + .5, y + .5, walk) + wob, q = blend(x + .5, y + .5, wet) + wob, s = blend(x + .5, y + .5, dirt) + wob * .6, n = rnd(x, y, 2), dt = dith(x, y); let f;
    if (q > .5) f = q < .57 ? C.water[3] : q < .68 ? C.water[2] : C.water[soft(x / 9, y / 6, 4) + dt * .2 > .5 ? 1 : 0];
    else if (q > .36) f = q > .45 ? C.path[1] : C.path[2];
    else if (p > .5 && s <= .5 && slab) { const u = ((x % slab) + slab) % slab, v = ((y % slab) + slab) % slab; f = p < .56 ? path[0] : u === 0 || v === 0 ? path[1] : u === 1 || v === 1 ? path[3] : n > .985 ? path[1] : bare && (u === 3 || u === 10) && (v === 3 || v === 10) ? path[0] : path[2]; }
    else if (s > .5) f = s < .57 ? C.soil[0] : C.soil[((y % 7) + 7) % 7 < 2 ? 0 : n > .9 ? 2 : ((y % 7) + 7) % 7 < 4 ? 2 : 1];
    else if (p > .5) f = p < .545 ? C.path[0] : p < .62 ? C.path[1] : n > .988 ? C.path[1] : n < .006 ? C.path[0] : C.path[soft(x / 14, y / 10, 3) + dt * .3 > .66 ? 3 : 2];
    else { const m = soft(x / 17, y / 13, 6) + dt * .22; f = p > .44 ? ramp[0] : ramp[m > .68 ? 3 : m > .36 ? 2 : 1]; if (n > .985) f = ramp[3]; if (p > .4 && n > .72) f = ramp[0]; }
    const [R, G, B] = col(f), o = (j * W + i) * 4; d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let j = 0; j < H; j += 6) for (let i = 0; i < W; i += 7) { const x = i + x0, y = j + y0; if (!bare && rnd(x, y, 8) > .8 && blend(x, y, walk) < .15 && blend(x, y, wet) < .1) { g.fillStyle = ramp[0]; g.fillRect(i, j, 1, 3); g.fillRect(i + 2, j + 1, 1, 2); g.fillStyle = ramp[3]; g.fillRect(i + 1, j - 1, 1, 3); } }
  return c;
}
const shade = (g, x, y, w, h = 5) => { g.fillStyle = '#1b2a4a3d'; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 1, w, h - 2); };

class Stage {
  constructor(cv, rows, pos, d, opt = {}) {
    this.cv = cv; this.opt = opt; this.parts = []; this.set(rows, pos, d);
    const ro = new ResizeObserver(() => { if (cv.isConnected) this.fit(); else ro.disconnect(); }); ro.observe(cv.parentElement);
    const f = t => { if (!cv.isConnected) { ro.disconnect(); return; } const b = cv.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) this.draw(t); requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  set(rows, pos, d) {
    this.rows = rows.map(r => [...r]); this.d = d || {}; this.st = { open: {}, taken: {}, got: {}, wet: {}, picked: {}, fixed: {} };
    this.L = (rows.join('').match(/[TFIC]/) || ['T'])[0]; this.x = pos[0]; this.y = pos[1]; this.dir = 'e'; this.pose = ''; this.face = ''; this.phase = 0; this.parts = []; this.tEnd = 0; this.cheer = 0;
    // Noodle waits in a curl beside Pip, then follows the exact path she took
    const X = this.x * TS + 12, Y = this.y * TS + 21; this.trail = []; for (let i = 0; i < 44; i++) { const a = i / 7, r = 3 + i / 12; this.trail.push([X - 11 + Math.cos(a) * r * 1.4, Y - 1 + Math.sin(a) * r * .6]); } this.trail.reverse(); this.trail = this.trail.map(([a, b]) => [a, b]); this.lag = 0; this.fit();
  }
  at(x, y) { const r = this.rows[y]; return r?.[x] ?? this.L; }
  fit() { // whole-number zoom, so every art pixel is the same size; spare width shows more scenery
    const dpr = window.devicePixelRatio || 1, w = this.cv.parentElement.clientWidth; if (!w) return; const dev = Math.round(w * dpr);
    let lo = 99, hi = 0; this.rows.forEach(r => r.forEach((c, x) => { if (!BLOCK.includes(c)) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }));
    if (this.opt.full) { lo = 0; hi = this.rows[0].length - 1; }
    const need = (hi - lo + 1) * TS + 10, S = this.S = Math.max(1, Math.min(Math.floor(dev / need), Math.floor(62 * dpr / TS) || 1)), head = this.opt.head ?? 16;
    this.W = Math.ceil(dev / S); this.H = this.rows.length * TS + head; this.ox = Math.round(((lo + hi + 1) / 2) * TS - this.W / 2); this.oy = -head; this.dpr = dpr;
    if (this.cv.width !== dev || this.cv.height !== this.H * S) { this.cv.width = dev; this.cv.height = this.H * S; this.cv.style.width = dev / dpr + 'px'; this.cv.style.height = this.H * S / dpr + 'px'; }
    this.ground = paintGround((x, y) => this.at(x, y), this.ox, this.oy, this.W, this.H, THEMES[this.L]); this.scenery(); this.opt.placed?.(this);
  }
  css(x, y) { return [((x + .5) * TS - this.ox) * this.S / this.dpr, ((y + .5) * TS - this.oy) * this.S / this.dpr]; } // tile centre on the page
  scenery() { // everything that stays put, as {y: depth, draw}
    const out = this.items = [], taken = {}, put = (y, draw) => out.push({ y, draw });
    for (const [k, bx, by] of this.d.deco || []) {
      const [art, w] = BUILD[k], im = art(), X = bx * TS + (k === 'mill' ? 0 : 24) - (w >> 1) + (k === 'mill' ? 12 : 0), Y = (by + 1) * TS - 1; for (const n of k === 'mill' ? [0] : [0, 1]) taken[bx + n + ',' + by] = 1;
      put(Y, (g, t) => { shade(g, X + 5, Y - 4, w + 1, 7); g.drawImage(im, X, Y - im.height + 1); if (k === 'mill') g.drawImage(sails(Math.floor(t / 110) % 8), X + 16 - 23, Y - im.height + 15 - 23); else if (k !== 'barn' && t) for (let i = 0; i < 4; i++) { const a = ((t / 2600 + i / 4) % 1), s = 2 + Math.round(a * 3); g.fillStyle = `rgba(255,255,255,${(.75 * (1 - a)).toFixed(2)})`; g.fillRect(Math.round(X + 36 + Math.sin(a * 5 + i) * 3 + a * 7), Math.round(Y - im.height - a * 22), s, s); } });
    }
    for (let y = Math.floor(this.oy / TS); y <= this.rows.length; y++) for (let x = Math.floor(this.ox / TS); x <= Math.ceil((this.ox + this.W) / TS); x++) {
      const c = this.at(x, y), X = x * TS, Y = y * TS, h = rnd(x, y, 11), jx = Math.round((rnd(x, y, 12) - .5) * 5), key = x + ',' + y; if (taken[key]) continue;
      const low = 'XGHSRoabc'.includes(this.at(x, y - 1)) && 'TFC'.includes(c); // keep the view clear just below anything you need to see
      if (low) { const im = h > .5 ? flowers(Math.floor(h * 97) % 5) : bush(); put(Y + (h > .5 ? 6 : 20), g => g.drawImage(im, X, Y + (h > .5 ? 0 : 5))); continue; }
      if (c === 'T' || c === 'f') {
        if (c === 'f' || h > .87) { const im = flowers(Math.floor(h * 97) % 5); put(Y + 6, g => g.drawImage(im, X, Y)); continue; }
        const [im, base] = h < .56 ? [tree(Math.floor(h * 50) % 3), 23] : h < .7 ? [pine(), 23] : h < .8 ? [bush(), 21] : [rock(), 21], px = X + 12 - (im.width >> 1) + jx, by = Y + base - (h < .7 ? 1 : 2);
        put(by, g => { shade(g, px + 5, by - 4, im.width - 3, 6); g.drawImage(im, px, by - im.height + 1); }); continue;
      }
      if (c === 'I') {
        const under = !BLOCK.includes(this.at(x, y - 1)); if (h > .86 || (under && h > .5)) continue; const v = under ? 2 : Math.floor(h * 97) % 5, im = machine(v);
        put(Y + 22, (g, t) => { shade(g, X + 2, Y + 18, 25, 6); g.drawImage(im, X - 1, Y - 13); if (v === 0 && !under) g.drawImage(gear(Math.floor(t / 90) % 4), X + 9, Y - 13); if (v === 0 && Math.floor(t / 400 + x) % 2) { g.fillStyle = '#ffb3a8'; g.fillRect(X + 4, Y + 13, 1, 1); } }); continue;
      }
      if (c === 'C') {
        if (!BLOCK.includes(this.at(x, y - 1)) && h < .72) { const im = h < .4 ? bush() : flowers(Math.floor(h * 97) % 5), fl = h >= .4; put(Y + (fl ? 6 : 21), g => g.drawImage(im, X, fl ? Y : Y + 5)); continue; } // nothing tall in front of the street
        if (h < .5) { const im = flat(Math.floor(h * 97) % 4); put(Y + 22, g => { shade(g, X + 4, Y + 18, 26, 6); g.drawImage(im, X - 1, Y - 25); }); }
        else { const im = h < .62 ? tree(Math.floor(h * 50) % 3) : h < .72 ? lamp() : h < .78 ? mailbox() : h < .9 ? bush() : flowers(Math.floor(h * 97) % 5), fl = h >= .9; put(Y + (fl ? 6 : 21), g => { if (!fl) shade(g, X + 14 - (im.width >> 1), Y + 18, im.width, 5); g.drawImage(im, X + 12 - (im.width >> 1), fl ? Y : Y + 22 - im.height); }); } continue;
      }
      if (c === 'r') { put(Y + 16, (g, t) => { const ok = this.st.fixed[key]; shade(g, X + 4, Y + 16, 20, 5); g.drawImage(robot(ok ? 1 : 0, ok ? Math.floor(t / 260) % 2 : 0), X, Y - 11); if (!ok && t && Math.floor(t / 180 + x) % 7 === 0) { g.fillStyle = C.gold; g.fillRect(X + 3, Y - 8, 2, 1); g.fillRect(X + 20, Y - 4, 1, 2); } }); }
      if (c === 'F') {
        if (h > .84) { put(Y + 20, g => { shade(g, X + 3, Y + 17, 23, 6); g.drawImage(hay(), X, Y + 1); }); continue; }
        if (h > .74) { put(Y + 21, (g, t) => { shade(g, X + 7, Y + 19, 13, 4); g.drawImage(sunflower(Math.round(Math.sin(t / 900 + x) * 1.2)), X, Y - 11); }); continue; }
        put(Y + 22, (g, t) => { shade(g, X + 2, Y + 19, 25, 5); g.drawImage(cornArt(Math.round(Math.sin(t / 800 + x * .7 + y * .4) * 2)), X - 2, Y - 11); }); continue;
      }
      if (c === '_') { const k = this.d.pets?.[key]; put(Y + 18, (g, t) => { if (k) { const hop = Math.floor(t / 700 + x * .37) % 4 === 0 ? 1 : 0; shade(g, X + 5, Y + 13, 17, 4); g.drawImage(gridArt('pet' + k, PET[k]), X + 3, Y + 2 - hop); } g.fillStyle = C.ink; for (const a of [0, 19]) g.fillRect(X + a, Y + 10, 5, 13); g.fillRect(X, Y + 16, 24, 5); g.fillStyle = C.wood3; for (const a of [1, 20]) g.fillRect(X + a, Y + 11, 3, 11); g.fillRect(X, Y + 17, 24, 2); g.fillStyle = C.wood; g.fillRect(X, Y + 19, 24, 1); }); continue; }
      if (c === '~') { put(Y - 99, (g, t) => { const o = t / 700 + x * 1.7 + y; g.fillStyle = C.water[3]; for (const [a, b, w] of [[4, 7, 7], [13, 16, 6]]) { const k = Math.sin(o + a); if (k > -.3) g.fillRect(X + a + Math.round(k * 3), Y + b, w - (k < .2 ? 3 : 0), 1); } }); continue; }
      if (c === 'S' || c === 'R') put(Y + 5, g => { shade(g, X - 1, Y + 3, 15, 4); g.drawImage(signArt(), X - 5, Y - 16); });
      if (c === 'o') put(Y + 12, (g, t) => { if (this.st.taken[key]) return; const b = Math.round(Math.sin(t / 330 + x) * 1.5); shade(g, X + 6, Y + 18, 12, 3); g.drawImage(coinArt(Math.floor(t / 150) % 4), X + 5, Y + 2 + b); });
      if ('abc'.includes(c)) put(Y - 98, g => g.drawImage(bed(c), X, Y + 2));
      if ('abc'.includes(c)) put(Y + 9, g => { if (this.st.got[c]) { shade(g, X + 7, Y + 11, 16, 5); g.drawImage(crate(), X + 4, Y + 1); } });
      if (c === 'X') put(Y - 98, g => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? C.white : C.ink; g.fillRect(X + 2 + i * 4, Y + 11 + j * 4, 4, 4); } });
      if (c === 'X') put(Y + 9, (g, t) => { g.fillStyle = C.ink; g.fillRect(X + 1, Y - 12, 4, 24); g.fillStyle = C.wood3; g.fillRect(X + 2, Y - 11, 2, 22); for (let i = 0; i < 15; i++) { const o = Math.round(Math.sin(t / 210 - i * .45) * i / 9); g.fillStyle = '#0c4638'; g.fillRect(X + 5 + i, Y - 12 + o, 1, 12); if (i < 14) { g.fillStyle = Math.sin(t / 210 - i * .45) > .3 ? '#7fe0bd' : C.mint; g.fillRect(X + 5 + i, Y - 11 + o, 1, 8); g.fillStyle = C.mint2; g.fillRect(X + 5 + i, Y - 3 + o, 1, 2); } } });
      if (c === 'G' || c === 'H') put(Y + 10, (g, t, now) => {
        const k = this.st.open[c] ? Math.min(1, (now - this.st.open[c]) / 380) : 0, r = (a, b, w, h_, f) => { g.fillStyle = f; g.fillRect(X + a, Y + b, w, h_); }, up = this.at(x, y - 1), tall = !BLOCK.includes(up);
        const len = Math.round(16 * (1 - k)) + 2; shade(g, X + 2, Y + 20, 22, 4);
        for (let i = 0; i < 4; i++) { const a = 4 + Math.round(i * len / 4); if (len > 4 || i === 0) { r(a, 0, 4, 21, C.ink); r(a + 1, 1, 2, 19, C.red); r(a + 1, 1, 1, 19, '#ff9486'); } } r(4, 4, len, 4, C.ink); r(4, 5, len, 2, C.red2); r(4, 13, len, 4, C.ink); r(4, 14, len, 2, C.red2);
        for (const a of [-1, 20]) { r(a, -5, 5, 28, C.ink); r(a + 1, -4, 3, 26, C.wood); r(a + 1, -4, 1, 26, C.wood3); r(a, -7, 5, 3, C.gold); r(a, -8, 5, 1, C.ink); }
      });
      if (c === 'w') put(Y + 19, (g, t) => { const wet = this.st.wet[key]; if (wet) { g.fillStyle = '#3a1f2088'; g.fillRect(X + 2, Y + 2, 20, 20); g.fillRect(X + 1, Y + 4, 22, 16); } shade(g, X + 7, Y + 19, 12, 3); g.drawImage(wet ? sprout(1, Math.round(Math.sin(t / 700 + x))) : sprout(0), X, Y - 4); });
      if (c === 'm') put(Y + 19, g => { if (this.st.picked[key]) return; const q = Math.min(10, 4 + (this.d.crops?.[key] ?? 4) * .6 | 0); shade(g, X + 13 - q, Y + 18, q * 2 + 1, 4); g.drawImage(pumpkin(q), X, Y - 1); });
    }
    out.sort((a, b) => a.y - b.y);
  }
  drawPip(g, t, now) {
    const X = this.x * TS + 12, Y = this.y * TS + 21, snap = v => Math.round(v * this.S) / this.S; let { dir, pose, face } = this, f = 0, hop = 0;
    if (pose === 'walk') f = Math.floor(this.phase * 8) % 8;
    else if (pose === 'cheer') { hop = Math.abs(Math.sin((now - this.cheer) / 150)) * 7; face = 'happy'; }
    else if (!pose) { if (t) { f = Math.floor(t / 620) % 2; pose = 'breathe'; f = f ? 1 : 0; } if (!face && t % 3700 < 130) face = 'blink'; }
    if (face === 'talk' && Math.floor(now / 110) % 2) face = '';
    const d = pose === 'cheer' ? 'd' : dir === 'e' || dir === 'w' ? 's' : dir === 'n' ? 'n' : 'd', im = pipFrame(pipPal(), d, pose, f, face), x = snap(X), y = snap(Y - hop), left = dir === 'w' && d === 's';
    shade(g, x - 9, Math.round(Y) - 2, hop > 3 ? 17 : 20, 5);
    if (left) { g.save(); g.translate(x * 2, 0); g.scale(-1, 1); } g.drawImage(im, x - 20, y - 46); if (left) g.restore();
    if (pose === 'pour' && !this.tool) { const s = left ? -1 : 1; g.save(); g.translate(x + s * 17, y - 22); g.scale(-s, 1); g.rotate(-.0); g.drawImage(canArt(), -9, -4); g.restore(); }
    if (this.hold) g.drawImage(this.hold, x - 12, y - 66);
  }
  drawNoodle(g, t, part) { // body pieces sit along the trail, each a little behind the last
    const n = this.trail.length, gap = 3.4, get = i => this.trail[Math.max(0, n - 1 - Math.round(this.lag + i * gap))]; const seg = [];
    for (let i = 9; i >= 1; i--) { const p = get(i), q = get(i + 1); if (!p) continue; const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, w = Math.sin(t / 130 - i * .95) * (this.pose === 'walk' ? 2.4 : .5); seg.push([p[0] - dy / l * w, p[1] + dx / l * w * .7, i > 7 ? 1 : i > 5 ? 2 : 3]); }
    for (const [x, y, r] of seg) { g.fillStyle = '#0c4638'; g.fillRect(Math.round(x) - r - 1, Math.round(y) - r - 2, r * 2 + 2, r * 2 + 2); }
    seg.forEach(([x, y, r], i) => { const a = Math.round(x), b = Math.round(y); g.fillStyle = i % 2 ? PAL.G : '#35c99c'; g.fillRect(a - r, b - r - 1, r * 2, r * 2); g.fillStyle = PAL.g; g.fillRect(a - r, b + r - 2, r * 2, 1); });
    const h = get(0), a = Math.round(h[0]) - 6, b = Math.round(h[1]) - 11 + (Math.floor(t / 400) % 2 && this.pose !== 'walk' ? 1 : 0); g.drawImage(noodleHead(t % 4300 < 140 ? 1 : 0), a, b);
    const hat = HATS.find(x => x.id === S.look?.hat); if (hat?.art.length) g.drawImage(gridArt('hat' + hat.id, hat.art), a + 2, b - 3);
  }
  draw(now) {
    if (!this.ground) return; const g = this.cv.getContext('2d'), quiet = still(), t = quiet ? 0 : now, S = this.S; g.setTransform(S, 0, 0, S, -this.ox * S, -this.oy * S); g.imageSmoothingEnabled = false;
    g.drawImage(this.ground, this.ox, this.oy);
    const pipY = this.y * TS + 19, ny = this.trail[Math.max(0, this.trail.length - 1 - Math.round(this.lag))][1], extra = [{ y: Math.min(ny, ny > pipY + 2 ? ny : pipY - .2), draw: g2 => this.drawNoodle(g2, t) }, { y: pipY, draw: g2 => this.drawPip(g2, t, now) }].sort((a, b) => a.y - b.y); let k = 0;
    for (const o of this.items) { while (k < 2 && extra[k].y <= o.y) extra[k++].draw(g); o.draw(g, t, now); } while (k < 2) extra[k++].draw(g);
    this.parts = this.parts.filter(p => now < p.t0 + p.ms); for (const p of this.parts) { const a = (now - p.t0) / p.ms; if (a < 0) continue; g.fillStyle = p.f; g.fillRect(Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a + p.g * a * a), p.s, p.s); }
    if (!quiet && this.L !== 'I') { // cloud shadows and butterflies
      g.fillStyle = '#1b2a4a17'; for (let i = 0; i < 2; i++) { const w = this.W + 160, x = Math.round(this.ox - 90 + (t / 90 + i * w * .55) % w), y = Math.round(this.oy + this.H * (.12 + i * .48)); for (const [a, b, c, d] of [[14, 0, 44, 8], [4, 8, 72, 10], [0, 18, 84, 12], [12, 30, 56, 6]]) g.fillRect(x + a, y + b, c, d); }
      for (let i = 0; i < 3; i++) { const x = Math.round(this.ox + this.W * (.2 + .3 * i) + Math.sin(t / 2300 + i * 2) * 34 + Math.sin(t / 510 + i) * 5), y = Math.round(this.oy + this.H * (.3 + .2 * i) + Math.cos(t / 1900 + i * 3) * 26), open = Math.floor(t / 110 + i) % 2, f = [C.white, C.gold, C.sky][i]; g.fillStyle = C.ink; g.fillRect(x, y, 1, 3); g.fillStyle = f; if (open) { g.fillRect(x - 3, y - 1, 3, 2); g.fillRect(x + 1, y - 1, 3, 2); g.fillRect(x - 2, y + 1, 2, 1); g.fillRect(x + 1, y + 1, 2, 1); } else { g.fillRect(x - 1, y - 2, 1, 3); g.fillRect(x + 1, y - 2, 1, 3); } }
    }
  }
  spray(x, y, n, o) { const now = performance.now(); if (still()) return; for (let i = 0; i < n; i++) this.parts.push({ x, y, t0: now + i * (o.gap || 0), ms: o.ms, vx: (Math.random() - .5) * o.vx + (o.dx || 0), vy: o.vy * (.7 + Math.random() * .6), g: o.g, f: o.f[i % o.f.length], s: o.s || 1 + i % 2 }); }
  glide(x, y, ms, walk) {
    const x0 = this.x, y0 = this.y, note = () => { const p = [this.x * TS + 12, this.y * TS + 21], q = this.trail[this.trail.length - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]); for (let i = 1; i <= l; i++) this.trail.push([q[0] + (p[0] - q[0]) * i / l, q[1] + (p[1] - q[1]) * i / l]); if (l >= 1) this.lag = Math.min(19, this.lag + l * .8); if (this.trail.length > 400) this.trail.splice(0, 200); };
    return new Promise(ok => {
      if (ms < 20) { this.x = x; this.y = y; if (walk) note(); return ok(); }
      const now = performance.now(), t0 = walk && now - this.tEnd < 60 ? this.tEnd : now; this.tEnd = t0 + ms; let last = this.phase; const p0 = this.phase; // long walks keep one steady speed
      const f = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0) / ms)); this.x = x0 + (x - x0) * k; this.y = y0 + (y - y0) * k; if (walk) { this.phase = p0 + k * .5; note(); } k < 1 && this.cv.isConnected ? requestAnimationFrame(f) : ok(); }; f();
    });
  }
  async play(log, { line, bubble, alive }) {
    const wait = ms => new Promise(r => setTimeout(r, still() ? ms / 3 : ms)); let n = 0; const rush = Math.min(1, 30 / log.length), list = log.slice(0, 120), DIR = (dx, dy) => dx > 0 ? 'e' : dx < 0 ? 'w' : dy < 0 ? 'n' : 's'; // long runs play faster
    this.pose = ''; this.face = ''; this.cheer = 0; this.hold = null; this.phase = 0;
    for (let i = 0; i < list.length; i++) {
      const a = list[i]; if (!alive()) return; line(a.line);
      if (a.t === 'step') { this.dir = DIR(a.x - Math.round(this.x), a.y - Math.round(this.y)); if (!still()) this.pose = 'walk'; bubble(''); if (n++ % 1 === 0) Snd.play('step', n); await this.glide(a.x, a.y, still() ? 0 : 250 * rush, true); if (still()) await wait(150); const nx = list[i + 1]; if (!nx || !['step', 'coin'].includes(nx.t)) this.pose = ''; continue; }
      if (a.t === 'coin') { this.st.taken[a.x + ',' + a.y] = 1; Snd.play('coin'); this.spray(a.x * TS + 12, a.y * TS + 6, 8, { ms: 420, vx: 34, vy: -18, g: 16, f: [C.gold, C.cream] }); const nx = list[i + 1]; if (nx?.t !== 'step') this.pose = ''; continue; }
      if (a.t === 'bump') { this.dir = DIR(a.x - Math.round(this.x), a.y - Math.round(this.y)); Snd.play('bump'); const { x, y } = this; await this.glide(x + (a.x - x) * .3, y + (a.y - y) * .3, 90); this.face = 'ouch'; this.spray((this.x + .5) * TS, this.y * TS - 16, 6, { ms: 500, vx: 46, vy: -14, g: 20, f: [C.gold, C.white] }); await this.glide(x - (a.x - x) * .08, y - (a.y - y) * .08, 110); await this.glide(x, y, 80); await wait(350); }
      if (a.t === 'say' || a.t === 'read') { if (a.t === 'say') { this.face = 'talk'; } bubble(a.text.length > 70 ? a.text.slice(0, 68) + '…' : a.text, a.t); Snd.play('talk'); await wait(a.t === 'read' && log.length > 14 ? 650 : 1100); this.face = ''; }
      if (a.t === 'water') { const back = this.dir; if (this.dir === 'n' || this.dir === 's') this.dir = 'e'; this.pose = 'pour'; const s = this.dir === 'w' ? -1 : 1; Snd.play('water'); this.spray(this.x * TS + 12 + s * 26, this.y * TS + 1, 14, { ms: 330, gap: 22 * rush, vx: 8, vy: 3, dx: s * 3, g: 15, f: [C.sky, C.white, C.sky2] }); await wait(230 * rush); this.st.wet[a.key] = 1; await wait(200 * rush); this.pose = ''; this.dir = back; }
      if (a.t === 'fix') { this.tool = 1; this.pose = 'pour'; if (!'ew'.includes(this.dir)) this.dir = 'e'; this.spray(this.x * TS + 12, this.y * TS - 2, 12, { ms: 380, gap: 26 * rush, vx: 40, vy: -14, g: 22, f: [C.gold, C.white, C.orange] }); for (let k = 0; k < 3; k++) { Snd.play('bump'); await wait(110 * rush); } this.st.fixed[a.key] = 1; Snd.play('open'); this.pose = ''; this.tool = 0; await wait(180 * rush); }
      if (a.t === 'pick') { this.pose = 'pick'; await wait(170); this.st.picked[a.key] = 1; this.hold = pumpkin(8); this.pose = 'cheer'; this.cheer = performance.now(); Snd.play('coin'); await wait(480); this.hold = null; this.pose = ''; }
      if (a.t === 'open') { this.st.open[a.c] = performance.now(); Snd.play('open'); await wait(420); bubble(''); }
      if (a.t === 'drop') { bubble(`${a.text} here`); this.pose = 'pick'; await wait(200); const c = this.at(Math.round(this.x), Math.round(this.y)); this.st.got[c] = 1; Snd.play('open'); await wait(200); this.pose = ''; await wait(500); }
    }
    this.pose = '';
  }
  celebrate() { this.dir = 's'; this.cheer = performance.now(); this.pose = still() ? '' : 'cheer'; this.face = 'happy'; setTimeout(() => { if (this.pose === 'cheer') { this.pose = ''; this.face = ''; } }, 1900); }
}
/* Small chip sounds made on the spot. */
const Snd = {
  off: (() => { try { return localStorage.getItem('pipkin-mute') === '1'; } catch { return false; } })(),
  toggle() { this.off = !this.off; try { localStorage.setItem('pipkin-mute', this.off ? '1' : '0'); } catch {} this.play('coin'); },
  play(name, n = 0) {
    if (this.off) return;
    try {
      const C = this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (C.state === 'suspended') C.resume();
      const seq = { step: [[n % 2 ? 230 : 200, .04, 'triangle']], coin: [[988, .06], [1319, .14]], water: [[700, .03, 'triangle'], [560, .03, 'triangle'], [820, .05, 'triangle']], bump: [[120, .12, 'sawtooth']], talk: [[440, .04], [520, .04], [470, .05]], open: [[330, .07], [494, .12]], ok: [[523, .07], [659, .07], [784 + Math.min(n, 8) * 40, .13]], bad: [[220, .1], [165, .16]], hit: [[600, .04, 'sawtooth'], [300, .06, 'sawtooth'], [120, .14, 'sawtooth']], win: [[523, .1], [659, .1], [784, .1], [1047, .28]], buy: [[660, .06], [880, .1]] }[name];
      let t = C.currentTime + .01; for (const [f, d, w] of seq) { const o = C.createOscillator(), g = C.createGain(); o.type = w || 'square'; o.frequency.value = f; g.gain.setValueAtTime(.045, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(C.destination); o.start(t); o.stop(t + d + .02); t += d; }
    } catch {}
  },
};
function confetti() {
  if (still()) return; document.querySelector('.confetti')?.remove(); const b = document.createElement('div'); b.className = 'confetti'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ff5c4d', '#ffb938', '#1fb588', '#3f62d8', '#fff'][i % 5]};animation-delay:${(i * 53) % 500}ms"></i>`).join('');
  document.body.append(b); setTimeout(() => b.remove(), 2600);
}
