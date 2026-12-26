/* Map and character art, drawn in code at one size: 24 art pixels to a tile, light from the top left.
   Every colour comes from one short list, shared with the icons and the bosses. */
const TS = 24, still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const C = { ink: PAL.K, red: PAL.R, red2: PAL.r, gold: PAL.Y, gold2: PAL.y, cream: PAL.T, white: '#ffffff', mint: PAL.G, mint2: PAL.g, sky: PAL.C, sky2: PAL.c, blue: PAL.B, blue2: PAL.b, wood: PAL.N, wood2: PAL.n, wood3: '#c98a52', stone: PAL.D, stone2: PAL.d, stone3: '#b9c0dc', orange: PAL.O, orange2: PAL.o,
  leaf: ['#1d5a4a', '#2c8059', '#46a566', '#7ccb74'], leafInk: '#173c3f', corn: ['#2c7a4a', '#46a566', '#7ccb74'],
  grass: ['#5fae5c', '#74c064', '#86cf70', '#9fdc80'], field: ['#7fae4a', '#97c457', '#a9d46a', '#bfe07f'], path: ['#c79a5e', '#dfbd80', '#f3dca6', '#fbeec8'], soil: ['#7d4c30', '#9a6540', '#b37f52'], wetSoil: ['#4c2c24', '#623a2b', '#774a34'], water: ['#2f7fc0', '#46a0e0', '#6fbff0', '#c9ecff'] };
const cache = {};
const make = (key, w, h, fn) => cache[key] ||= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(x, y, a, b); }); return c; })();
const rnd = (x, y, s = 0) => { let n = Math.imul(x + 374, 668265263) ^ Math.imul(y + 91, 374761393) ^ Math.imul(s + 7, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47;
const grid = (g, rows, ox, oy, pal, flip) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const f = pal[r[x]]; if (f) { g.fillStyle = f; g.fillRect(ox + (flip ? r.length - 1 - x : x), oy + y, 1, 1); } } });
const gridArt = (key, rows, pal = PAL) => make(key, Math.max(...rows.map(r => r.length)), rows.length, g => grid(g, rows, 0, 0, pal));

/* ---------- plants and rocks ---------- */
function puff(g, balls, ramp, ink, w, h) { // lit clusters of balls with a dithered edge between tones
  const on = (x, y) => balls.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = null, z = -1; for (const b of balls) { const d = b[2] ** 2 - (x - b[0]) ** 2 - (y - b[1]) ** 2; if (d >= 0 && Math.sqrt(d) + (b[3] || 0) > z) { z = Math.sqrt(d) + (b[3] || 0); best = b; } }
    if (best) { const l = ((best[0] - x) * .55 + (best[1] - y) * .85) / best[2], i = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + .72) * ramp.length / 1.6 + dith(x, y) * .55))); g.fillStyle = ramp[i]; g.fillRect(x, y, 1, 1); }
    else if (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1)) { g.fillStyle = ink; g.fillRect(x, y, 1, 1); }
  }
}
const TREE = [[[13, 13, 9], [7, 16, 6, 1], [19, 16, 6, 1], [12, 8, 7, 2]], [[13, 11, 10], [8, 17, 6, 1], [18, 17, 6, 2]], [[13, 9, 7, 2], [8, 14, 6, 1], [18, 13, 6], [13, 18, 7, 1]]];
const leaves = v => TREE[v].flatMap(([x, y, r], k) => Array.from({ length: 7 }, (_, i) => { const a = i * 2.4 + k, q = Math.sqrt((i + .3) / 7) * (r - 3); return [x + Math.cos(a) * q, y + Math.sin(a) * q, 3.4 + rnd(i, k, v) * 1.2, rnd(i, v, k) * 2]; }));
const tree = v => make('tree' + v, 27, 34, (g, r) => { r(10, 22, 7, 11, C.ink); r(11, 22, 5, 10, C.wood); r(14, 22, 2, 10, C.wood2); r(9, 31, 9, 2, C.ink); r(10, 30, 7, 2, C.wood2); puff(g, leaves(v), C.leaf, C.leafInk, 27, 26); });
const pine = () => make('pine', 23, 36, (g, r) => { r(9, 29, 5, 6, C.ink); r(10, 29, 3, 5, C.wood); for (const [top, n, w] of [[17, 12, 10], [10, 11, 8], [2, 11, 6]]) for (let i = 0; i < n; i++) { const k = Math.max(1, Math.round(w * (i + 1) / n)); r(11 - k - 1, top + i, k * 2 + 3, 1, C.leafInk); r(11 - k, top + i, k * 2 + 1, 1, C.leaf[1]); r(11 - k, top + i, Math.ceil(k * .8), 1, C.leaf[i < n * .6 ? 3 : 2]); if (i > n - 4) r(11 - k, top + i, k * 2 + 1, 1, C.leaf[0]); } });
const bush = () => make('bush', 24, 17, g => { puff(g, [[7, 10, 6], [16, 10, 6, 1], [12, 7, 6, 2]], C.leaf, C.leafInk, 24, 17); for (const [x, y] of [[6, 8], [12, 5], [17, 9], [11, 11]]) { g.fillStyle = C.red; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffb3a8'; g.fillRect(x, y, 1, 1); } });
const rock = () => make('rock', 22, 16, g => puff(g, [[8, 9, 6], [14, 9, 6, 1], [11, 6, 5, 2]], [C.stone2, C.stone, C.stone3, '#dfe4f5'], C.ink, 22, 16));
const FLOW = [[C.red, 4, 5], [C.white, 14, 3], [C.gold, 9, 12], [C.white, 3, 15], [C.red, 17, 13]];
const flowers = v => make('flow' + v, 24, 24, (g, r) => FLOW.forEach(([f, x, y], i) => { if ((i + v) % 5 === 4) return; const c = [C.red, C.white, C.gold, C.sky][(i + v) % 4]; r(x + 1, y + 4, 1, 4, C.leaf[1]); r(x + 2, y + 6, 2, 1, C.leaf[2]); r(x, y + 1, 3, 3, c); r(x + 1, y, 1, 5, c); r(x - 1, y + 2, 5, 1, c); r(x + 1, y + 2, 1, 1, c === C.gold ? C.orange2 : C.gold); }));
const cornArt = f => make('corn' + f, 28, 34, (g, r) => { // the tops lean by f pixels
  for (const [x, top, s] of [[5, 5, 0], [13, 2, 1], [21, 6, 0]]) for (let y = 33; y >= top; y--) {
    const k = Math.round(f * ((33 - y) / 30) ** 2), X = x + k; r(X - 1, y, 4, 1, C.corn[0]); r(X, y, 2, 1, C.corn[1]); r(X, y, 1, 1, C.corn[2]);
    const leaf = (at, dir) => { const i = y - at; if (i >= 0 && i < 6) { const l = 5 - i; const sx = dir > 0 ? X + 2 : X - l - 1; r(sx - 1 + (dir > 0), y, l + 1, 1, C.corn[0]); r(sx + (dir > 0 ? 0 : 1), y, l, 1, i < 2 ? C.corn[2] : C.corn[1]); } }; leaf(18 + s * 2, 1); leaf(14 + s, -1); leaf(24, -1);
    if (y >= top && y < top + 9) { r(X - 2, y, 6, 1, C.gold2); r(X - 1, y, 4, 1, (y + s) % 2 ? C.gold : '#ffd45e'); r(X - 1, y, 1, 1, C.cream); if (y > top + 5) { r(X - 2, y, 2, 1, C.corn[1]); r(X + 2, y, 2, 1, C.corn[0]); } }
  } });
const hay = () => make('hay', 24, 21, (g, r) => { r(1, 3, 22, 17, C.ink); r(3, 1, 18, 3, C.ink); r(2, 4, 20, 15, C.gold2); r(3, 2, 18, 12, '#f2c14e'); r(3, 2, 18, 2, C.cream); for (let i = 0; i < 26; i++) r(3 + Math.floor(rnd(i, 1) * 16), 4 + Math.floor(rnd(i, 2) * 13), 3, 1, rnd(i, 3) > .5 ? C.gold2 : '#ffd97a'); for (const x of [7, 15]) { r(x, 2, 2, 17, C.red2); r(x, 2, 1, 17, C.red); } });
const sunflower = f => make('sun' + f, 24, 34, (g, r) => { for (let y = 14; y < 33; y++) { const k = Math.round(f * (33 - y) / 22); r(10 + k, y, 4, 1, C.leafInk); r(11 + k, y, 2, 1, C.corn[1]); } r(4, 22, 7, 4, C.leafInk); r(5, 22, 6, 3, C.corn[1]); r(13, 18, 7, 4, C.leafInk); r(13, 18, 6, 3, C.corn[2]); const X = 12 + f; puff(g, [[X, 3, 3], [X, 15, 3], [X - 6, 9, 3], [X + 6, 9, 3], [X - 4, 5, 3], [X + 4, 5, 3], [X - 4, 13, 3], [X + 4, 13, 3], [X, 9, 6]], [C.gold2, C.gold, '#ffd45e'], '#8a5210', 24, 20); puff(g, [[X, 9, 4]], [C.wood2, C.wood], C.wood2, 24, 20); });

/* ---------- buildings ---------- */
const window_ = (r, x, y) => { r(x, y, 8, 8, C.ink); r(x + 1, y + 1, 6, 6, C.sky); r(x + 1, y + 1, 3, 2, C.white); r(x + 4, y + 1, 1, 6, C.wood); r(x + 1, y + 4, 6, 1, C.wood); r(x - 1, y + 8, 10, 2, C.wood2); };
function roof(r, x, y, w, h, a, b, c) { for (let i = 0; i < h; i++) { const k = Math.round((h - i) * .45); r(x + k - 1, y + i, w - k * 2 + 2, 1, C.ink); r(x + k, y + i, w - k * 2, 1, i % 4 === 3 ? c : i < 2 ? a : b); if (i % 4 !== 3) for (let j = (i >> 2) % 2 * 3; j < w; j += 6) if (j > k && j < w - k) r(x + j, y + i, 1, 1, c); } r(x - 1, y + h, w + 2, 1, C.ink); }
const house = (kind) => make('house' + kind, 48, 46, (g, r) => {
  const [a, b, c, wall] = { bakery: ['#ffd97a', C.gold, C.gold2, '#fff1d6'], red: ['#ff9486', C.red, C.red2, '#fff1d6'], blue: ['#8fa9ff', C.blue, C.blue2, '#ffe9cf'], mint: ['#7fe0bd', C.mint, C.mint2, '#fff1d6'] }[kind];
  r(34, 1, 7, 12, C.ink); r(35, 2, 5, 11, C.stone); r(35, 2, 2, 11, C.stone3);
  r(4, 20, 40, 25, C.ink); r(5, 21, 38, 23, wall); r(5, 21, 38, 3, '#d9b98c'); r(36, 24, 7, 20, '#ecd3ab'); r(5, 40, 38, 4, C.stone); for (let x = 5; x < 43; x += 7) r(x, 40, 1, 4, C.stone2);
  roof(r, 1, 6, 46, 16, a, b, c); r(19, 28, 11, 17, C.ink); r(20, 29, 9, 15, C.wood); r(20, 29, 3, 15, C.wood3); r(26, 36, 2, 2, C.gold); window_(r, 8, 27); window_(r, 32, 27);
  if (kind === 'bakery') { r(4, 23, 40, 5, C.ink); for (let i = 0; i < 38; i++) r(5 + i, 23, 1, 4, (i >> 2) % 2 ? C.white : C.red); r(15, 9, 19, 9, C.ink); r(16, 10, 17, 7, C.cream); r(19, 11, 11, 5, C.orange2); r(20, 11, 9, 4, C.orange); r(22, 11, 1, 3, C.cream); r(25, 11, 1, 3, C.cream); }
});
const barn = () => make('barn', 52, 50, (g, r) => {
  r(4, 18, 44, 31, C.ink); r(5, 19, 42, 29, C.red); for (let x = 10; x < 47; x += 5) r(x, 19, 1, 29, C.red2); r(40, 19, 7, 29, C.red2);
  for (let i = 0; i < 20; i++) { const k = i < 9 ? 16 - Math.round(i * 1.1) : 6 - Math.round((i - 9) * .6); r(k, i + 1, 52 - k * 2, 1, C.ink); r(k + 2, i + 1, 48 - k * 2, 1, i % 4 === 3 ? C.stone2 : i < 2 ? C.stone3 : C.stone); }
  r(20, 11, 12, 9, C.white); r(21, 12, 10, 7, C.wood2); r(25, 12, 2, 7, '#f2c14e'); r(16, 27, 21, 22, C.white); r(18, 29, 17, 20, C.red2); for (let i = 0; i < 17; i++) { r(18 + i, 29 + i, 2, 2, C.white); r(33 - i, 29 + i, 2, 2, C.white); } r(26, 29, 1, 20, C.ink);
});
const mill = () => make('mill', 32, 54, (g, r) => { for (let i = 0; i < 38; i++) { const k = Math.round(8 - i * .14); r(k - 1, 15 + i, 34 - k * 2, 1, C.ink); r(k, 15 + i, 32 - k * 2, 1, '#fff1d6'); r(22 + Math.round(i * .1), 15 + i, 3, 1, '#ecd3ab'); if (i > 30) r(k, 15 + i, 32 - k * 2, 1, i % 4 ? C.stone : C.stone2); } for (let i = 0; i < 11; i++) { r(15 - i, 5 + i, i * 2 + 3, 1, C.ink); r(16 - i, 5 + i, i * 2 + 1, 1, i < 3 ? '#8fa9ff' : C.blue); } window_(r, 12, 23); r(11, 37, 10, 16, C.ink); r(12, 38, 8, 15, C.wood); r(12, 38, 3, 15, C.wood3); });
const sails = f => make('sails' + f, 46, 46, g => { const a0 = f * Math.PI / 16; for (let y = 0; y < 46; y++) for (let x = 0; x < 46; x++) { const X = x - 22.5, Y = y - 22.5; for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2, u = X * Math.cos(a) + Y * Math.sin(a), v = -X * Math.sin(a) + Y * Math.cos(a); if (u > 0 && u < 22 && Math.abs(v) < 1) { g.fillStyle = C.wood2; g.fillRect(x, y, 1, 1); } else if (u > 6 && u < 22 && v >= 1 && v < 7) { g.fillStyle = u > 20.8 || v > 5.8 || u < 7.2 ? C.ink : Math.floor(u) % 5 === 0 ? C.stone3 : C.white; g.fillRect(x, y, 1, 1); } } if (X * X + Y * Y < 7) { g.fillStyle = C.ink; g.fillRect(x, y, 1, 1); } } });
const BUILD = { bakery: [() => house('bakery'), 48], red: [() => house('red'), 48], blue: [() => house('blue'), 48], mint: [() => house('mint'), 48], barn: [barn, 52], mill: [mill, 32] };

/* ---------- things on the path ---------- */
const signArt = () => make('sign', 20, 23, (g, r) => { r(8, 12, 5, 11, C.ink); r(9, 12, 3, 10, C.wood); r(9, 12, 1, 10, C.wood3); r(0, 1, 20, 13, C.ink); r(1, 2, 18, 11, C.wood3); r(1, 2, 18, 1, '#e6b27c'); r(1, 11, 18, 2, C.wood); r(4, 5, 11, 1, C.wood2); r(4, 8, 8, 1, C.wood2); });
const coinArt = f => make('coin' + f, 14, 15, (g, r) => { const w = [5, 4, 2, 4][f]; for (let y = 0; y < 13; y++) { const k = Math.round(w * Math.sqrt(1 - ((y - 6) / 6.8) ** 2)); r(7 - k - 1, y + 1, k * 2 + 2, 1, '#8a5210'); if (y > 0 && y < 12) { r(7 - k, y + 1, k * 2, 1, C.gold); if (w > 2) { r(7 + k - 2, y + 1, 2, 1, C.gold2); r(7 - k, y + 1, 1, 1, C.cream); if (y > 3 && y < 9) r(6, y + 1, 2, 1, C.gold2); } } } });
const crate = () => make('crate', 16, 15, (g, r) => { r(0, 0, 16, 15, C.ink); r(1, 1, 14, 13, C.wood3); r(1, 1, 14, 1, '#e6b27c'); r(1, 5, 14, 1, C.wood); r(1, 9, 14, 1, C.wood); r(1, 1, 2, 13, C.wood); r(13, 1, 2, 13, C.wood); for (let i = 0; i < 10; i++) r(3 + i, 2 + i, 2, 2, C.wood); });
const bed = (k) => make('bed' + k, 24, 20, (g, r) => { const [a, b, c] = { a: ['#ff9486', C.red, C.red2], b: ['#8fa9ff', C.blue, C.blue2], c: ['#7fe0bd', C.mint, C.mint2] }[k]; r(1, 1, 22, 18, C.ink); r(2, 2, 20, 16, c); r(3, 3, 18, 13, b); r(3, 3, 18, 2, a); for (let x = 5; x < 20; x += 4) r(x, 7, 2, 6, a); r(2, 17, 20, 1, c); });
const pumpkin = q => make('pump' + q, 24, 24, (g, r) => { const h = Math.round(q * .85), y = 21 - h; puff(g, [[12 - q * .5, y, h, 0], [12 + q * .5, y, h, 0], [12, y, h, 1]], [C.orange2, C.orange, '#ffb164'], '#7a3a10', 24, 24); r(11, y - h - 2, 3, 4, C.leafInk); r(11, y - h - 2, 2, 3, C.corn[1]); r(14, y - h, 3, 2, C.corn[1]); });
const sprout = (wet, f = 0) => make('sprout' + wet + f, 24, 26, (g, r) => {
  if (!wet) { r(11, 14, 3, 9, C.leafInk); r(12, 14, 1, 8, '#a89a48'); r(5, 15, 7, 4, C.leafInk); r(6, 16, 6, 2, '#c9b458'); r(13, 17, 7, 4, C.leafInk); r(13, 18, 6, 2, '#c9b458'); return; }
  r(11 + f, 6, 3, 8, C.leafInk); r(11, 13, 3, 10, C.leafInk); r(12 + f, 7, 1, 7, C.corn[1]); r(12, 13, 1, 9, C.corn[1]); for (const [x, y, d] of [[3, 10, -1], [13, 8, 1], [4, 16, -1], [13, 15, 1]]) { r(x, y, 9, 5, C.leafInk); r(x + 1, y + 1, 7, 3, C.corn[1]); r(x + 1, y + 1, 5, 1, C.corn[2]); } puff(g, [[12 + f, 5, 4]], [C.red2, C.red, '#ff9486'], '#7a1f2a', 24, 12); });
const PET = {
  hen: ['.......RR.........', '......RRRR........', '......KKKK........', '.....KWWWWK.......', '.....KWKWWK....KK.', '....YYWWWWK...KWWK', '....YYWWWWWKKKWWWK', '.....RKWWWWWWWWWWK', '.....RKWWWWWWWWDWK', '......KWWDDDDWWDK.', '......KWWWDDWWWDK.', '.......KWWWWWDDK..', '........KKKKKKK...', '.........y..y.....', '........yy.yy.....'],
  pig: ['..................', '..KK..KK..........', '.KqKKKKqK.........', '.KQQQQQQKKKKKKK...', 'KQQKQQKQQQQQQQQK.K', 'KQQKQQKQQQQQQQQQKq', 'KqqqqqQQQQQQQQQQqK', 'KqKqKqQQQQQQQQQQK.', 'KqqqqqQQQQQQQQQQK.', '.KQQQQQQQQQQQQqqK.', '..KKQQQQQQQQqqqK..', '...KqQKKKKKqQKqK..', '...KqqK...KqqKqK..', '...KKKK...KKKKKK..', '..................'],
  cow: ['.D......D.........', '.KD.KK.DK.........', '..KKWWKK..........', '.KWWWWWWKKKKKKKK..', 'KKWKWWKWKWWKKKWWK.', '.KWKWWKWWWWKKKKWWK', '.KWWWWWWWWWWKKWWWK', 'KQQQQQQQKWWWWWWWDK', 'KQKQQKQQKWKKWWWWDK', '.KqqqqqKWKKKKWWDK.', '..KKKKKWWWKKWWDDK.', '...KWWKKKKKKWWKDK.', '...KWWK....KWWKDK.', '...KKKK....KKKKKK.', '..................'],
  goat: ['.D...D............', '.DD..DD...........', '..DKKKD...........', '.KKTTTKK..........', 'KTTTTTTTKKKKKKKK..', '.KTKTTKTTTTTTTTTK.', '.KTKTTKTTTTTTTTTTK', '.KTTTTTTTTTTTTTTTK', '.KyyTTTTTTTTTTTTyK', '..KKTTTTTTTTTTTyK.', '...WWKTTTTTTTyyK..', '...WKTTKKKKKTTKK..', '...WKTTK...KTTKyK.', '....KKKK...KKKKKK.', '..................'],
};

/* ---------- Pip ---------- */
const HEAD_F = PIP.slice(0, 16), half = a => a.map(r => r + [...r].reverse().join(''));
const HEAD_B = half(['...KKKK.....', '..KHHHHK....', '.KHhhHHHKKKK', '.KHhHHHKHHHH', '.KHHHHKHhhhh', '..KHHKHhHHHH', '...KKKHHHHHH', '....KHHHHHHH', '...KHHHHHHHH', '...KRHHHHHHH', '...RRHHhHHHH', '...RRHHhHHHH', '...KRHHHHHHH', '....KHHHHHHH', '.....KHHHHHH', '......KKKSSS']);
const HEAD_S = ['......KKKK..............', '.....KHHHHK...KKKK......', '....KHhhHHHKKKHHHHK.....', '....KHhHHHKHHHHhHHK.....', '....KHHHHKHhhhhHHHHK....', '.....KHHKHhHHHHHHHHHK...', '......KKHHHHHHHHHHHHK...', '......KHHHHHHHHHHSSSK...', '......KHHHHHHHHSSSSSSK..', '......KHHHRRRHHSSSSSSK..', '......KHHRRRRRSSSSWESK..', '......KHHRrrRRSSSSEESK..', '......KHHHRRRHSSSSSSSSK.', '.......KHHHHHSSSPPSSSK..', '........KHHHSSSSSSMMK...', '.........KKKSSSSSSKK....'];
const TORSO = half(['......KKyKss', '....KKYYyyyy', '....KYYYYWYY', '....KYYYYWYY', '....KYYYYYYY', '....KYYYyyyy', '....KYYyYYYY', '....KYYyYYYY', '....Kyyyyyyy']);
const TORSO_B = half(['......KKYYYY', '....KKYYYYYY', '....KYYyyyyy', '....KYYYyyyy', '....KYYYYyyy', '....KYYYYYYY', '....KYYYYYYY', '....KYYYYYYY', '....Kyyyyyyy']);
const TORSO_S = ['.........KyYYyyK........', '........KYYYYYyyK.......', '.......KYYYYYYYYWK......', '.......KYYYYYYYYWK......', '.......KYYYYYYYYYK......', '.......KyYYYYYYyyK......', '.......KyYYYYYyYYK......', '.......KyYYYYYyYYK......', '.......Kyyyyyyyyyk......'.replace('k', 'K')];
const ARM = ['.KKK', 'KYYK', 'KYYK', 'KYyK', 'KYyK', 'KSSK', 'KSsK', '.KK.'], ARM_UP = [...ARM].reverse();
const LEG = ['KBBBBBBB', 'KBBBBBBK', 'KBBBBBK.', 'KbBBBBK.', 'KbBBBBK.', 'KRRRRRK.', 'KRRRRRRK', 'KWWWWWWK', 'KKKKKKKK'].map(r => r.padEnd(8, '.'));
const LEG_S = ['KBBBBBK..', 'KBBBBBK..', 'KBBBBBK..', 'KbBBBBK..', 'KbBBBBK..', 'KRRRRRKK.', 'KRRRRRRRK', 'KWWWWWWWK', 'KKKKKKKKK'];
/* A frame is 40 x 48, with Pip's feet at (20, 46). f counts 0 to 7 through one full stride. */
function pipFrame(pal, dir, pose, f, face) {
  return make(`pip${pal.Y}|${dir}|${pose}|${f}|${face}`, 40, 48, g => {
    const walk = pose === 'walk', a = f / 8 * Math.PI * 2, sw = walk ? Math.sin(a) : 0, lift = walk ? Math.round(Math.abs(Math.cos(a)) * 1.4) : pose === 'breathe' ? -f : 0, crouch = pose === 'pick' ? 4 : 0;
    const X = 8, Y = 13, up = Y - lift + crouch, dark = { ...pal, Y: pal.y, B: pal.b, R: pal.r, S: pal.s, W: pal.D };
    const legF = (side, s) => { const rise = walk ? Math.max(0, Math.round(s * 3)) : 0, y = Y + 25 - rise; grid(g, crouch ? LEG.slice(crouch) : LEG, X + (side ? 12 : 4), y + (crouch || 0), pal, side); };
    if (dir === 's') {
      const sx = k => Math.round(k * 4), leg = (k, p, fwd) => { const ang = Math.sin(a + k), rise = walk ? Math.max(0, Math.round(Math.cos(a + k) * 3)) : 0; grid(g, crouch ? LEG_S.slice(crouch) : LEG_S, X + 8 + sx(walk ? ang : 0) + (walk ? 0 : fwd), Y + 25 - rise + crouch, p); };
      const arm = (k, p) => { const d = walk ? Math.round(Math.sin(a + k) * 3) : 0; if (pose === 'pour' || pose === 'pick') { grid(g, ['.KKKKKK.', 'KYYYYSSK', 'KyyyySSK', '.KKKKKK.'], X + 12, up + 18, p); return; } if (pose === 'cheer') { grid(g, ARM_UP, X + 10, up + 9, p); return; } ARM.forEach((r, i) => grid(g, [r], X + 10 + Math.round(d * i / 7), up + 17 + i - (Math.abs(d) > 1 && i > 5 ? 1 : 0), p)); };
      if (walk) arm(Math.PI, dark); leg(Math.PI, dark, 2); leg(0, pal, -1); grid(g, TORSO_S, X, up + 16, pal); grid(g, HEAD_S, X, up, pal); arm(0, pal);
      if (face === 'blink') { g.fillStyle = pal.S; g.fillRect(X + 18, up + 10, 2, 1); } if (face === 'ouch') { g.fillStyle = pal.S; g.fillRect(X + 18, up + 10, 2, 2); g.fillStyle = pal.E; g.fillRect(X + 17, up + 11, 3, 1); g.fillRect(X + 18, up + 10, 1, 1); } if (face === 'talk') { g.fillStyle = pal.M; g.fillRect(X + 18, up + 13, 2, 2); }
      return;
    }
    legF(0, sw); legF(1, -sw);
    const back = dir === 'n', armY = s => up + 17 + Math.round(-s * 2);
    const arms = () => { if (pose === 'cheer') { grid(g, ARM_UP, X, up + 9, pal); grid(g, ARM_UP, X + 20, up + 9, pal, true); } else if (pose === 'pick') { grid(g, ARM, X + 3, up + 19, pal); grid(g, ARM, X + 17, up + 19, pal, true); } else { grid(g, ARM, X + 1, armY(-sw), pal); grid(g, ARM, X + 19, armY(sw), pal, true); } };
    grid(g, back ? TORSO_B : TORSO, X, up + 16, pal); if (pose !== 'cheer') arms(); grid(g, back ? HEAD_B : HEAD_F, X, up, pal); if (pose === 'cheer') arms();
    if (!back) {
      const L = X + 7, R = X + 15, y = up + 10; g.fillStyle = pal.S;
      if (face === 'blink') { g.fillRect(L, y, 2, 1); g.fillRect(R, y, 2, 1); }
      if (face === 'happy' || face === 'ouch') { g.fillRect(L, y, 2, 2); g.fillRect(R, y, 2, 2); g.fillStyle = pal.E; for (const x of [L, R]) { if (face === 'happy') { g.fillRect(x, y, 2, 1); g.fillRect(x - 1, y + 1, 1, 1); g.fillRect(x + 2, y + 1, 1, 1); } else g.fillRect(x - 1, y + 1, 4, 1); } }
      if (face === 'talk' || face === 'happy') { g.fillStyle = pal.M; g.fillRect(X + 10, up + 13, 4, 2); g.fillStyle = pal.Q; g.fillRect(X + 11, up + 14, 2, 1); }
    }
  });
}
const canArt = () => make('can', 18, 14, (g, r) => { r(5, 3, 11, 10, C.ink); r(6, 4, 9, 8, C.blue); r(6, 4, 3, 8, '#8fa9ff'); r(6, 10, 9, 2, C.blue2); r(15, 1, 2, 8, C.ink); r(8, 0, 8, 2, C.ink); for (let i = 0; i < 5; i++) r(1 + i, 6 + (4 - i) - 1, 2, 3, C.ink); for (let i = 0; i < 4; i++) r(2 + i, 9 - i, 1, 1, C.sky); r(0, 8, 2, 5, C.ink); });
const noodleHead = f => make('nh' + f, 13, 11, (g, r) => { const k = '#0c4638'; r(2, 0, 9, 1, k); r(1, 1, 11, 9, k); r(0, 3, 13, 5, k); r(2, 1, 9, 8, PAL.G); r(1, 3, 11, 5, PAL.G); r(2, 1, 6, 1, '#7fe0bd'); r(1, 7, 11, 1, PAL.g); r(2, 8, 9, 1, PAL.g); if (f === 1) { r(3, 5, 2, 1, k); r(8, 5, 2, 1, k); } else { r(3, 3, 3, 3, C.white); r(8, 3, 3, 3, C.white); r(4, 4, 2, 2, C.ink); r(9, 4, 2, 2, C.ink); } r(6, 10, 1, 1, C.red); });

/* ---------- workshop and city ---------- */
Object.assign(C, { floor: ['#33364f', '#40445f', '#4a4f6d', '#565c7e'], plate: ['#666d8f', '#98a0c0', '#b9c0dc', '#d5daee'], slab: ['#8b839c', '#b3abc2', '#d3cbdc', '#e6deed'] });
const robot = (ok, f) => make('robot' + ok + f, 24, 30, (g, r) => { const y = ok ? f : 0, a = ok ? C.stone3 : '#8a8696', b = ok ? C.stone : '#6c687a', d = ok ? C.stone2 : '#524e60';
  r(11, 1 + y, 2, 5, C.ink); r(10, y, 4, 3, C.ink); r(11, 1 + y, 2, 1, ok ? C.mint : C.red2); r(4, 5 + y, 16, 12, C.ink); r(5, 6 + y, 14, 10, b); r(5, 6 + y, 14, 2, a); r(6, 8 + y, 12, 6, '#1a1730');
  if (ok) { r(8, 10 + y, 2, 2, '#7fe0bd'); r(14, 10 + y, 2, 2, '#7fe0bd'); r(10, 12 + y, 4, 1, '#7fe0bd'); } else for (const x of [7, 13]) { r(x, 9, 1, 1, C.red); r(x + 2, 9, 1, 1, C.red); r(x + 1, 10, 1, 1, C.red); r(x, 11, 1, 1, C.red); r(x + 2, 11, 1, 1, C.red); }
  r(6, 17 + y, 12, 9 - y, C.ink); r(7, 18 + y, 10, 7 - y, b); r(9, 20 + y, 2, 2, C.red); r(13, 20 + y, 2, 2, C.gold); const h = ok ? 16 : 19; r(2, h + y, 4, 7, C.ink); r(3, h + 1 + y, 2, 5, d); r(18, h + y, 4, 7, C.ink); r(19, h + 1 + y, 2, 5, d); r(6, 25, 5, 5, C.ink); r(13, 25, 5, 5, C.ink); r(7, 26, 3, 3, d); r(14, 26, 3, 3, d); });
const gear = f => make('gear' + f, 17, 17, g => { for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const d = Math.hypot(x - 8, y - 8), a = Math.atan2(y - 8, x - 8) + f * Math.PI / 16, R = Math.cos(a * 8) > 0 ? 8.2 : 6; if (d < R) { g.fillStyle = d > R - 1.3 ? C.ink : d < 2 ? C.ink : d < 3.4 ? C.stone2 : x + y < 15 ? C.gold : C.gold2; g.fillRect(x, y, 1, 1); } } });
const machine = v => make('mach' + v, 26, 36, (g, r) => {
  if (v === 0) { r(1, 8, 24, 27, C.ink); r(2, 9, 22, 25, C.stone); r(2, 9, 22, 3, C.stone3); r(19, 9, 5, 25, C.stone2); r(4, 14, 13, 8, C.ink); r(5, 15, 11, 6, '#17324a'); for (let i = 0; i < 5; i++) r(6 + i * 2, 19 - [1, 3, 2, 4, 1][i], 1, [1, 3, 2, 4, 1][i] + 1, C.mint); for (const [x, f] of [[4, C.red], [8, C.gold], [12, C.mint]]) { r(x, 25, 3, 3, C.ink); r(x + 1, 26, 1, 1, f); } r(2, 31, 22, 3, C.stone2); r(6, 2, 5, 7, C.ink); r(7, 3, 3, 6, C.stone2); }
  if (v === 1) { r(1, 2, 24, 33, C.ink); r(2, 3, 22, 31, C.wood2); for (const y of [4, 14, 24]) { r(3, y, 20, 8, '#3b2530'); r(2, y + 8, 22, 2, C.wood3); } for (const [x, y, w, h, f] of [[4, 6, 6, 6, C.red], [11, 7, 4, 5, C.gold], [16, 5, 6, 7, C.blue], [4, 17, 5, 5, C.mint], [10, 15, 7, 7, C.wood3], [18, 18, 4, 4, C.red], [4, 26, 8, 6, C.stone], [14, 27, 7, 5, C.orange]]) { r(x, y, w, h, C.ink); r(x + 1, y + 1, w - 2, h - 2, f); } }
  if (v === 2) { for (const [x, f] of [[1, C.red], [13, C.blue]]) { r(x, 13, 12, 22, C.ink); r(x + 1, 14, 10, 20, f); r(x + 1, 14, 3, 20, '#ffffff44'); r(x + 1, 19, 10, 2, C.ink); r(x + 1, 27, 10, 2, C.ink); r(x + 2, 14, 8, 2, C.stone3); } }
  if (v === 3) { for (const [x, y] of [[0, 20], [11, 20], [5, 6]]) { g.drawImage(crate(), x, y); } }
  if (v === 4) { for (const [x, t] of [[3, 0], [15, 5]]) { r(x, t, 8, 35 - t, C.ink); r(x + 1, t, 6, 34 - t, C.stone); r(x + 1, t, 2, 34 - t, C.stone3); for (const y of [9, 22]) { r(x - 1, y, 10, 4, C.ink); r(x, y + 1, 8, 2, C.stone2); } } r(9, 14, 8, 6, C.ink); r(9, 15, 8, 4, C.gold2); } });
const forge = () => make('forge', 52, 56, (g, r) => { r(8, 0, 11, 24, C.ink); r(9, 1, 9, 23, '#9a6a5e'); for (let y = 2; y < 22; y += 4) r(9, y, 9, 1, '#6f4540'); r(2, 18, 48, 37, C.ink); r(3, 19, 46, 35, '#8a5a52'); for (let y = 19; y < 54; y += 5) for (let x = 3 + (y % 2) * 4; x < 48; x += 9) r(x, y, 1, 5, '#6f4540'); for (let y = 23; y < 54; y += 5) r(3, y, 46, 1, '#6f4540'); r(3, 19, 46, 3, C.stone); r(12, 30, 28, 24, C.ink); r(14, 32, 24, 22, '#3a1520'); r(16, 42, 20, 12, C.red2); r(18, 45, 16, 9, C.orange); r(21, 48, 10, 6, C.gold); r(14, 24, 24, 4, C.ink); r(15, 25, 22, 2, C.gold); });
const flat = v => make('flat' + v, 26, 48, (g, r) => { const [a, b, c] = [[C.red, C.red2, '#ff9486'], ['#e8b04a', '#b98030', '#ffd97a'], [C.mint, C.mint2, '#7fe0bd'], ['#8f7fd6', '#6252a6', '#b9adf0']][v]; r(1, 5, 24, 42, C.ink); r(2, 6, 22, 40, a); r(19, 6, 5, 40, b); r(0, 3, 26, 5, C.ink); r(1, 4, 24, 3, c); for (const y of [11, 22]) for (const x of [4, 14]) { r(x, y, 7, 8, C.ink); r(x + 1, y + 1, 5, 6, (x + y + v) % 3 ? C.sky : C.gold); r(x + 1, y + 1, 2, 2, C.white); r(x - 1, y + 8, 9, 1, c); } r(9, 34, 8, 13, C.ink); r(10, 35, 6, 11, C.wood); r(14, 40, 1, 2, C.gold); r(2, 32, 22, 2, b); });
const tower = () => make('tower', 46, 76, (g, r) => { r(20, 0, 3, 10, C.ink); r(21, 1, 1, 9, C.stone3); r(4, 8, 38, 67, C.ink); r(5, 9, 36, 65, '#4a7fc4'); r(33, 9, 8, 65, '#355f9c'); for (let y = 12; y < 62; y += 8) for (let x = 8; x < 38; x += 8) { const on = rnd(x, y, 3); r(x, y, 6, 5, on > .7 ? C.gold : '#a9d8ff'); r(x, y, 6, 1, C.white); } r(5, 9, 36, 2, '#8fc0f5'); r(14, 63, 18, 12, C.ink); r(16, 65, 6, 10, C.sky); r(24, 65, 6, 10, C.sky); r(11, 60, 24, 4, C.ink); r(12, 61, 22, 2, C.red); });
const lamp = () => make('lamp', 12, 38, (g, r) => { r(5, 8, 3, 29, C.ink); r(6, 8, 1, 28, C.stone2); r(3, 35, 7, 3, C.ink); r(2, 0, 9, 10, C.ink); r(3, 2, 7, 6, C.gold); r(4, 3, 3, 4, C.cream); r(4, 0, 5, 2, C.stone2); });
const mailbox = () => make('mail', 14, 20, (g, r) => { r(5, 12, 4, 8, C.ink); r(6, 12, 2, 7, C.stone2); r(1, 1, 12, 12, C.ink); r(2, 2, 10, 10, C.blue); r(2, 2, 10, 2, '#8fa9ff'); r(4, 6, 6, 2, C.ink); r(11, 3, 2, 4, C.red); });
Object.assign(BUILD, { forge: [forge, 52], tower: [tower, 46] });
