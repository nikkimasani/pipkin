/* The side-on adventure picture on the start and Learn screens. Drawn in code, same art size as the maps. */
const ROCKS = [['#d9a66a', '#b98050', '#8f5c3e'], ['#c08c5c', '#9c6a48', '#754a38'], ['#8d7aa6', '#6f5d8c', '#53446f'], ['#7a6896', '#5e4e7a', '#443861']];
function stones(g, W, H, inside, seed) { // a wall of fitted stones wherever inside(x, y) is true
  const cw = 10, ch = 8, pt = (i, j) => [i * cw + (rnd(i, j, seed) * .7 + .15) * cw + (j & 1) * 5, j * ch + (rnd(i, j, seed + 1) * .6 + .2) * ch];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!inside(x, y)) continue; let a = 99, b = 99, c = null; const I = Math.floor(x / cw), J = Math.floor(y / ch);
    for (let j = J - 1; j <= J + 1; j++) for (let i = I - 2; i <= I + 1; i++) { const [px, py] = pt(i, j), d = Math.max(Math.abs(x - px) * .8, Math.abs(y - py)) + Math.hypot(x - px, y - py) * .35; if (d < a) { b = a; a = d; c = [i, j, px, py]; } else if (d < b) b = d; }
    const r = ROCKS[Math.floor(rnd(c[0], c[1], seed + 2) * 4)], l = (c[2] - x) * .1 + (c[3] - y) * .14; g.fillStyle = b - a < 1 ? '#2b2140' : r[l > .28 + dith(x, y) * .3 ? 0 : l > -.35 + dith(x, y) * .3 ? 1 : 2]; g.fillRect(x, y, 1, 1); }
}
function turf(g, x0, x1, y, seed, deep = 6) { // grass that hangs over the edge
  for (let x = x0; x < x1; x++) { const d = deep + Math.round(Math.sin(x * .55 + seed) * 1.6 + rnd(x, seed) * 3.4), top = y - (rnd(x, seed, 3) > .72 ? 2 : rnd(x, seed, 3) > .4 ? 1 : 0); for (let j = top; j < y + d; j++) { const k = j - y; g.fillStyle = j === y + d - 1 ? C.leafInk : k < 1 ? '#c3ea7e' : k < 3 ? (dith(x, j) > .1 ? '#a4db68' : '#86c957') : k < 5 ? '#5fae4c' : '#2f8049'; g.fillRect(x, j, 1, 1); } }
}
const leafy = (key, w, h, balls) => make(key, w, h, g => puff(g, balls, ['#1d5a4a', '#2c8050', '#4aa853', '#7ccb5c', '#b3e06c'], C.leafInk, w, h));
const cluster = (cx, cy, rx, ry, n, r, s) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + .5) / n); return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, r * (.8 + rnd(i, s) * .4), rnd(i, s, 1) * 2 + (cy - (cy + Math.sin(a) * ry * q)) * .06]; });
const bigTree = () => make('bigtree', 92, 104, (g, r) => {
  for (let y = 48; y < 104; y++) { const k = y > 90 ? (y - 90) * 1.1 : y < 62 ? (62 - y) * .7 : 0, w = 8 + k; for (let x = Math.round(46 - w); x <= 46 + w; x++) { const e = x === Math.round(46 - w) || x === Math.floor(46 + w), v = Math.sin(x * 1.1 + Math.sin(y * .14) * 2) + dith(x, y) * .7; r(x, y, 1, 1, e ? '#3b2126' : x > 46 + w * .35 ? '#5f3625' : v > .45 ? '#c98a52' : v > -.4 ? '#9a5b34' : '#6d3d24'); } }
  for (const [x, s] of [[34, -1], [58, 1]]) for (let i = 0; i < 14; i++) { r(x + s * i - 1, 62 - i, 5, 4, '#3b2126'); r(x + s * i, 62 - i, 3, 3, '#9a5b34'); }
  g.drawImage(leafy('treetop', 92, 72, [...cluster(46, 37, 36, 27, 34, 8, 5)]), 0, 0);
});
const shrub = v => leafy('shrub' + v, 40, 24, cluster(20, 13, 13, 6, 10, 5, 20 + v));
const isle = (w, h, v) => make(`isle${w}${v}`, w, h + 14, g => { const e = y => (w / 2 - 2) * (1 - (y / h) ** 1.7); const inside = (x, y) => { const k = y - 12; return k >= 0 && k < h && Math.abs(x + .5 - w / 2 - Math.sin(k * .3) * 1.5) < e(k) + (rnd(Math.floor(x / 5), v, 9) - .5) * 7 * (k / h); }; const c = document.createElement('canvas'); c.width = w; c.height = h + 14; stones(c.getContext('2d'), w, h + 14, inside, v); for (const [a, b] of [[1, 0], [-1, 0], [0, 1]]) { g.drawImage(c, a, b); } g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2b2140'; g.fillRect(0, 0, w, h + 14); g.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0); turf(g, 1, w - 1, 12, v, 5); });
const castle = () => make('castle', 78, 82, (g, r) => {
  const wall = (x, y, w, h) => { r(x, y, w, h, C.ink); r(x + 1, y + 1, w - 2, h - 1, '#e9dff0'); r(x + 1, y + 1, 2, h - 1, C.white); r(x + w - Math.ceil(w * .32), y + 1, Math.ceil(w * .32) - 1, h - 1, '#b7a8cc'); for (let j = 3; j < h - 2; j += 5) for (let i = 2 + (j % 2) * 3; i < w - 3; i += 6) r(x + i, y + j, 3, 1, '#cdbfdc'); };
  const cone = (x, y, w, h) => { for (let i = 0; i < h; i++) { const k = (i + 1) / h * w / 2; r(Math.round(x - k) - 1, y + i, Math.round(k * 2) + 2, 1, C.ink); r(Math.round(x - k), y + i, Math.round(k * 2), 1, C.red); r(Math.round(x - k), y + i, Math.max(1, Math.round(k * .5)), 1, '#ff9486'); r(Math.round(x + k * .35), y + i, Math.max(0, Math.round(k * .65)), 1, C.red2); } r(Math.round(x - w / 2) - 2, y + h, w + 4, 2, C.ink); };
  const slit = (x, y) => { r(x, y, 3, 6, C.ink); r(x + 1, y + 1, 1, 4, C.gold); };
  const tower = (x, y, w, h, rh) => { wall(x, y, w, h); cone(x + w / 2, y - rh, w + 3, rh); slit(x + (w >> 1) - 1, y + 7); };
  tower(30, 24, 15, 58, 18); tower(12, 40, 12, 42, 15); tower(55, 34, 13, 48, 16); wall(4, 58, 70, 24); for (let x = 4; x < 72; x += 8) { r(x, 54, 5, 6, C.ink); r(x + 1, 55, 3, 5, '#e9dff0'); }
  tower(1, 56, 11, 26, 12); tower(66, 54, 11, 28, 13); r(31, 63, 15, 19, C.ink); r(33, 62, 11, 2, C.ink); r(32, 65, 13, 17, C.wood2); for (let x = 33; x < 45; x += 3) r(x, 65, 1, 17, C.wood); slit(21, 65); slit(53, 65);
});
const chest = () => make('chest', 32, 25, (g, r) => { r(1, 1, 30, 24, C.ink); r(0, 3, 32, 21, C.ink); r(2, 2, 28, 9, '#b86d3a'); r(2, 2, 28, 2, '#e0985a'); r(2, 13, 28, 10, '#9a5b34'); for (let y = 6; y < 23; y += 4) r(2, y, 28, 1, C.wood2); r(1, 11, 30, 3, C.gold2); r(1, 11, 30, 1, C.gold); for (const x of [2, 27]) { r(x, 2, 3, 21, C.gold2); r(x, 2, 1, 21, C.gold); } r(12, 9, 8, 9, C.ink); r(13, 10, 6, 7, C.gold); r(15, 12, 2, 3, C.ink); });
const puffCloud = v => make('cloud' + v, 50, 20, g => { const c = make('cl' + v, 50, 20, h => puff(h, cluster(25, 13, 17, 4, 9, 5.5, 40 + v), ['#c9dcf7', '#e6effd', C.white], '#c9dcf7', 50, 20)); g.drawImage(c, 0, 0); g.clearRect(0, 17, 50, 3); });

class Adventure {
  constructor(cv, sign) {
    this.cv = cv; this.sign = sign; this.H = 184; this.x = 70; this.dir = 1; this.trail = []; this.last = 0;
    const ro = new ResizeObserver(() => { if (cv.isConnected) this.fit(); else ro.disconnect(); }); ro.observe(cv.parentElement);
    const f = t => { if (!cv.isConnected) return; const b = cv.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight && this.W) this.draw(t); requestAnimationFrame(f); }; requestAnimationFrame(f); cv.onclick = () => { this.jump = performance.now(); Snd.play('step'); };
  }
  fit() {
    const dpr = devicePixelRatio || 1, w = this.cv.parentElement.clientWidth; if (!w) return; const dev = Math.round(w * dpr), S = this.S = Math.max(1, Math.floor(dev / 196)); this.S = Math.min(S, Math.max(1, Math.round(2.6 * dpr))); this.W = Math.ceil(dev / this.S);
    this.cv.width = dev; this.cv.height = this.H * this.S; this.cv.style.width = dev / dpr + 'px'; this.cv.style.height = this.H * this.S / dpr + 'px'; const { W, H } = this, G = this.G = 146, a = this.a = 38, b = this.b = 84;
    const back = this.back = document.createElement('canvas'); back.width = W; back.height = H; let g = back.getContext('2d'); const sky = ['#6fa0ee', '#82b0f3', '#98c1f7', '#b3d3fa', '#cfe4fc'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = sky[Math.max(0, Math.min(4, Math.floor(y / H * 5.4 + dith(x, y) * .9)))]; g.fillRect(x, y, 1, 1); }
    for (let x = -10; x < W; x += 34) { g.globalAlpha = .55; g.drawImage(puffCloud(x & 3), x, G - 14 - (x * 7 & 7)); } g.globalAlpha = 1;
    const fr = this.front = document.createElement('canvas'); fr.width = W; fr.height = H; g = fr.getContext('2d');
    stones(g, W, H, (x, y) => y > G + 2 && (x < a || x > b), 3); g.fillStyle = '#2b2140'; g.fillRect(a - 1, G, 1, H); g.fillRect(b + 1, G, 1, H);
    for (let y = H - 15; y < H; y++) for (let x = a; x <= b; x++) { g.fillStyle = C.water[y < H - 14 ? 3 : (y - H + 15) / 5 + dith(x, y) > 1.6 ? 0 : 1]; g.fillRect(x, y, 1, 1); }
    turf(g, 0, a + 2, G, 1, 7); turf(g, b - 1, W, G, 2, 7); g.drawImage(shrub(1), a - 26, H - 17); g.drawImage(shrub(2), b + 6, H - 15); g.drawImage(shrub(3), W - 44, H - 18);
    for (const x of [a - 3, b - 1]) { g.fillStyle = C.ink; g.fillRect(x, G - 17, 6, 21); g.fillStyle = C.wood; g.fillRect(x + 1, G - 16, 4, 19); g.fillStyle = C.wood3; g.fillRect(x + 1, G - 16, 1, 19); g.fillStyle = C.gold; g.fillRect(x + 1, G - 17, 4, 2); }
    this.dipAt = x => x > a && x < b ? Math.round(Math.sin((x - a) / (b - a) * Math.PI) * 5) : 0;
    for (let x = a; x < b; x++) { const d = this.dipAt(x); g.fillStyle = C.ink; g.fillRect(x, G - 1 + d, 1, 6); g.fillStyle = (x - a) % 6 === 0 ? C.wood2 : C.wood3; g.fillRect(x, G + d, 1, 2); g.fillStyle = C.wood; g.fillRect(x, G + 2 + d, 1, 2); if (x % 9 === 0) { g.fillStyle = C.wood2; g.fillRect(x, G - 11 + d, 1, 11); } g.fillStyle = C.wood2; g.fillRect(x, G - 12 + Math.round(d * 1.3), 1, 2); }
  }
  draw(now) {
    const g = this.cv.getContext('2d'), quiet = still(), t = quiet ? 0 : now, { W, H, G, S } = this, bob = (p, a = 2) => Math.round(Math.sin(t / 1500 + p) * a); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(this.back, 0, 0);
    [[0, 14, 95], [1, 42, 70], [2, 26, 120], [3, 60, 85]].forEach(([v, y, sp], i) => { const span = W + 60; g.drawImage(puffCloud(v), Math.round((t / sp + i * span / 4 + 20) % span) - 55, y); });
    const small = [[W * .05, 74, 34, 24, 1], [W * .8, 30, 40, 30, 2], [W * .7, 98, 30, 22, 3]]; for (const [x, y, w, h, v] of small) { const Y = y + bob(v * 2); g.drawImage(isle(w, h, v), Math.round(x), Y); g.drawImage(shrub(v), Math.round(x + w / 2 - 20), Y - 7); }
    const cx = Math.round(W * (W > 260 ? .4 : .44)) - 52, cy = 100 + bob(0, 1.5); // castle island with its waterfall
    g.drawImage(isle(104, 38, 7), cx, cy);
    const fx = cx + 71; for (let y = cy + 13; y < G + 4; y++) for (let x = fx; x < fx + 11; x++) { const n = rnd(x, Math.floor((y - t / 26) / 4), 7), far = (y - cy) / 46; if (far > .75 && dith(x, y) + .47 < (far - .75) * 3) continue; g.fillStyle = x === fx || x === fx + 10 ? '#6fbff0' : n > .7 ? C.white : n > .35 ? '#c9ecff' : '#8fd0f7'; g.fillRect(x, y, 1, 1); }
    g.drawImage(castle(), cx + 10, cy - 66); g.drawImage(shrub(4), cx - 6, cy - 5); g.drawImage(shrub(5), cx + 78, cy - 6);
    for (let i = 0; i < 13; i++) { const o = Math.round(Math.sin(t / 190 - i * .5) * i / 8); g.fillStyle = C.ink; g.fillRect(cx + 48 + i, cy - 74 + o, 1, 8); if (i < 12) { g.fillStyle = C.gold; g.fillRect(cx + 48 + i, cy - 73 + o, 1, 6); } } g.fillStyle = C.ink; g.fillRect(cx + 47, cy - 75, 1, 16);
    g.fillStyle = '#ffffffb0'; for (let i = 0; i < 9; i++) { const a = (t / 1400 + i / 9) % 1, s = 2 + Math.round(a * 3); g.globalAlpha = .7 * (1 - a); g.fillRect(Math.round(fx + 5 + Math.sin(i * 2.4) * 12 * a) - 2, Math.round(G - 2 - a * 9), s, s); } g.globalAlpha = 1;
    g.drawImage(bigTree(), W - 66, G - 101); g.drawImage(this.front, 0, 0);
    for (let i = 0; i < 5; i++) { const k = (t / 60 + i * 11) % 44; g.fillStyle = C.water[3]; g.fillRect(this.a + 1 + Math.round(k), H - 11 + (i * 5) % 9, Math.min(5, this.b - this.a - 1 - k), 1); }
    const sx = this.b + 14; g.fillStyle = C.ink; g.fillRect(sx + 18, G - 34, 6, 36); g.fillStyle = C.wood; g.fillRect(sx + 19, G - 33, 4, 34); g.fillStyle = C.wood3; g.fillRect(sx + 19, G - 33, 1, 34); g.fillStyle = C.ink; g.fillRect(sx, G - 29, 43, 15); g.fillStyle = '#9a5b34'; g.fillRect(sx + 1, G - 28, 41, 13); g.fillStyle = '#c98a52'; g.fillRect(sx + 1, G - 28, 41, 2); g.fillStyle = C.wood2; g.fillRect(sx + 1, G - 17, 41, 2); tiny(g, this.sign, sx + 22, G - 24);
    g.drawImage(chest(), 2, G - 23); const cb = Math.round(Math.sin(t / 330) * 2); g.drawImage(coinArt(Math.floor(t / 150) % 4), 11, G - 44 + cb);
    // Pip strolls between the chest and the tree, with Noodle behind
    const dt = Math.min(50, now - this.last); this.last = now; const L = 46, R = Math.max(L + 60, W - 50); if (!quiet) { this.x += this.dir * dt * .024; if (this.x > R) this.dir = -1; if (this.x < L) this.dir = 1; }
    this.trail.push(this.x); if (this.trail.length > 400) this.trail.splice(0, 100); const y = x => G + 2 + this.dipAt(x), ph = this.x / 24;
    for (let pass = 0; pass < 2; pass++) for (let i = 8; i >= 1; i--) { const x = this.nx(i), r = i > 6 ? 1 : i > 4 ? 2 : 3, Y = Math.round(y(x) - r - Math.max(0, Math.sin(ph * 9 - i)) * 2); g.fillStyle = pass ? (i % 2 ? PAL.G : '#35c99c') : '#0c4638'; const e = pass ? 0 : 1; g.fillRect(Math.round(x) - r - e, Y - r - e, (r + e) * 2, (r + e) * 2); }
    const hx = this.nx(0); g.drawImage(noodleHead(t % 4300 < 140 ? 1 : 0), Math.round(hx) - 6, Math.round(y(hx)) - 12);
    const j = this.jump ? Math.min(1, (now - this.jump) / 520) : 1, hop = Math.sin(j * Math.PI) * 18, im = pipFrame(pipPal(), 's', quiet ? '' : 'walk', Math.floor(((ph % 1) + 1) % 1 * 8), t % 3700 < 130 ? 'blink' : ''), px = Math.round(this.x), py = Math.round(y(this.x) - hop) + 1;
    if (this.dir < 0) { g.save(); g.translate(px * 2, 0); g.scale(-1, 1); } g.drawImage(im, px - 20, py - 46); if (this.dir < 0) g.restore();
  }
  nx(i) { const want = 17 + i * 3.4; let d = 0, k = this.trail.length - 1, x = this.trail[k] ?? this.x; while (k > 0 && d < want) { d += Math.abs(this.trail[k] - this.trail[k - 1]); x = this.trail[--k]; } return d < want ? x - this.dir * (want - d) : x; }
}
/* Tiny letters for signs, 3 x 5 pixels each. */
const GLYPH = { W: ['101', '101', '111', '111', '101'], E: ['111', '100', '110', '100', '111'], K: ['101', '101', '110', '101', '101'], G: ['111', '100', '101', '101', '111'], O: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'], 3: ['110', '001', '010', '001', '110'], 4: ['101', '101', '111', '001', '001'], ' ': ['000', '000', '000', '000', '000'] };
function tiny(g, text, cx, y) { g.fillStyle = '#fff1d6'; let x = Math.round(cx - text.length * 2); for (const ch of text) { (GLYPH[ch] || GLYPH[' ']).forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') g.fillRect(x + i, y + j, 1, 1); })); x += 4 + (ch === ' ' ? -1 : 0); } }
