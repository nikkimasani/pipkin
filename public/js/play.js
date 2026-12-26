/* The game half of Pipkin: town, puzzles, boss and room. Uses the helpers in app.js. */
const pipPal = () => { const h = HOODS.find(x => x.id === S.look?.hood) || HOODS[0]; return { ...PAL, Y: h.a, y: h.b }; };
const pipSvg = (cls, label) => svgPix(PIP, cls, label, pipPal());
const noodleArt = () => { const h = HATS.find(x => x.id === S.look?.hat); return [...(h?.art || []), ...NOODLE]; };
const bits3 = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), starsOf = id => bits3(S.stars[id] || 0), pzStars = p => p.daily ? bits3(S.daily[p.daily] || 0) : p.custom ? 0 : starsOf(p.id), pzKey = p => 'pz-' + (p.daily || p.id);
const starRow = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">${icon('star')}</span>`).join('')}</span>`;
const coins = () => Math.max(0, Object.keys(S.done).length + Object.values(S.first).filter(Boolean).length + PUZZLES.reduce((a, p) => a + starsOf(p.id) * 10 + (S.loot[p.id] || 0) * 3, 0) + BOSSES.filter(beaten).length * 50 + BOSSES.filter(b => S.boss[b.id + 'R']).length * 15 + Object.keys(S.daily).length * 15 - [...SHOP, ...HOODS, ...HATS].reduce((a, i) => a + (S.own[i.id] ? i.price : 0), 0));
const inPlace = w => PUZZLES.filter(p => p.w === w);
const nextPuzzle = (w = here()) => inPlace(w).find(p => !starsOf(p.id));
const solved = (w = here()) => inPlace(w).filter(p => starsOf(p.id)).length;
const beaten = b => (S.boss[b.id] || 0) >= b.rounds.length;
const bossArt = b => ({ GLITCH, WORM, ROBO, MEGA })[b.art];
let place = null; // which map is showing; starts at the first one with a boss still standing
const here = () => place ?? Math.max(0, Math.min(S.plan?.start || 0, 1), BOSSES.findIndex(b => !beaten(b)) < 0 ? 3 : BOSSES.findIndex(b => !beaten(b)));
const coinIc = () => svgPix(['..YYYY..', '.YTTTYy.', 'YTYYYYyy', 'YTYYYYyy', 'YTYYYYyy', 'YYYYYYyy', '.YYYYyy.', '..yyyy..'], 'ic');

/* ---------- maps ---------- */
const TOWN = ['TTTTTTTT', 'T......T', 'TTTTTT.T', 'T......T', 'T.fTTTTT', 'T......T', 'TTTTTf.T', 'T......T', 'T.TTTTTT', 'T......T', 'TTTfTT.T', 'T~~T...T', 'T~~TTTTT'];
const FARM = ['FFFFFFFF', 'F......F', 'F.FFFFFF', 'F......F', 'FwwwFF.F', 'F......F', 'F.FFFwwF', 'F......F', 'FFmmFF.F', 'F......F', 'F.FFmmmF', 'F......F', 'FFFFFFFF'];
const PLACES = [
  { name: 'Indent Falls', kind: 'town', map: TOWN, pins: [[1, 1, 'room'], [4, 1, 0], [3, 3, 1], [4, 5, 2], [3, 7, 3], [3, 9, 4], [4, 11, 'boss']], deco: [['mint', 1, 2], ['bakery', 5, 4], ['red', 1, 6], ['blue', 5, 8], ['mint', 1, 10]], text: 'You move Pip by writing Python.', done: 'The town is safe. Loop Farm is next.' },
  { name: 'Loop Farm', kind: 'farm', map: FARM, pins: [[5, 1, 0], [3, 3, 1], [4, 5, 2], [3, 7, 3], [4, 9, 4], [4, 11, 'boss']], deco: [['barn', 2, 2], ['mill', 3, 6], ['red', 4, 8]], text: 'Rows, herds and harvests. Let loops do the walking.', done: 'The farm is safe. The Function Works is next.' },
  { name: 'Function Works', kind: 'workshop', map: TOWN.map(r => r.replace(/[Tf~]/g, 'I')), pins: [[4, 1, 0], [3, 3, 1], [4, 5, 2], [3, 7, 3], [3, 9, 4], [4, 11, 'boss']], deco: [['forge', 1, 2], ['forge', 5, 8]], text: 'Teach Pip a job once, then use it everywhere.', done: 'The robots are working. Data City is next.' },
  { name: 'Data City', kind: 'city', map: FARM.map(r => r.replace(/[Fwm]/g, 'C')), pins: [[5, 1, 0], [3, 3, 1], [4, 5, 2], [3, 7, 3], [4, 9, 4], [4, 11, 'boss']], deco: [['tower', 5, 4], ['tower', 2, 10], ['bakery', 2, 6]], text: 'Lists, orders and objects. Real data, with real junk in it.', done: 'You saved every place on the map. Try the daily puzzle, or make your own.' },
];
let G = null; // open game screen: {k:'puzzle'|'boss'|'room', ...}
VIEWS.play = () => {
  const w = here(), pl = PLACES[w], list = inPlace(w), b = BOSSES[w], n = solved(w), nx = nextPuzzle(w), won = beaten(b), ready = n >= 3;
  const pin = ([x, y, id]) => { const p = list[id], [ic, nm, a, v] = id === 'room' ? [svgPix(HOUSE, 'ic'), 'Home', 'room', ''] : id === 'boss' ? [svgPix(bossArt(b), 'ic'), won ? 'Beaten' : b.name, 'boss', b.id] : [starsOf(p.id) ? icon('check') : id + 1, p.name, 'puzzle', p.id];
    return `<button class="pin ${id === 'boss' && !ready ? 'off' : ''} ${p && p === nx ? 'now' : ''}" style="left:${(x + .5) / 8 * 100}%;top:${(y + .5) / 13 * 100}%" data-a="${a}" data-v="${v}"><b>${ic}</b><span>${nm}</span></button>`; };
  return `<main class="stack">${top_()}<div class="places">${PLACES.map((q, i) => `<button data-a="place" data-v="${i}" aria-pressed="${i === w}">Week ${i + 1}<b>${q.name}</b></button>`).join('')}</div><h1 tabindex="-1">${pl.name}</h1><p class="dim">${pl.text} ${nx ? `Solve the puzzles, then face ${b.name}.` : won ? pl.done : `Time to face ${b.name}.`}</p>
  <div class="townwrap"><div class="town"><canvas id="town" role="img" aria-label="Map of ${pl.name}"></canvas>${pl.pins.map(pin).join('')}</div>
  <div class="stack" style="align-content:start">${list.map(p => `<button class="opt" data-a="puzzle" data-v="${p.id}"><span class="grow">${p.name}<small>Uses ${esc(LESSONS.find(l => l.id === p.lesson).about.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()))}</small></span>${starRow(starsOf(p.id))}</button>`).join('')}
  <button class="opt ${ready ? '' : 'off'}" data-a="boss" data-v="${b.id}"><span class="tile">${svgPix(bossArt(b), 'ic')}</span><span class="grow">Boss: ${b.name}<small>${won ? 'Beaten. He is back with new bugs.' : ready ? 'Six pieces of broken code' : `Solve ${3 - n} more to unlock`}</small></span></button>
  <button class="opt" data-a="room"><span class="tile">${svgPix(HOUSE, 'ic')}</span><span class="grow">Pip's room<small>Spend your ${plural(coins(), 'coin')} and program the house</small></span></button><h2 style="margin-top:8px">Story</h2>${STORY.filter(s => s.open()).map(s => `<button class="opt" data-a="story" data-v="${s.id}"><span class="grow">${s.name}<small>${S.seen[s.id] ? 'Watch again' : 'New'}</small></span></button>`).join('')}</div></div>${dailyRow()}</main>`;
};
const HOUSE = ['.....RR.....', '....RRRR....', '...RRRRRR...', '..RRRRRRRR..', '.RRRRRRRRRR.', '..TTTTTTTT..', '..TCCTTNNT..', '..TCCTTNNT..', '..TTTTTNYT..', '..TTTTTNNT..', '..TTTTTNNT..'];
function afterRender() {
  document.querySelectorAll('.adv').forEach(c => new Adventure(c, c.dataset.sign));
  if ($('#room')) { const el = $('#room'), dpr = devicePixelRatio || 1, u = () => el.style.setProperty('--u', Math.max(1, Math.floor(el.clientWidth * dpr / 120)) / dpr + 'px'); u(); new ResizeObserver(u).observe(el); } // canvases need to be drawn after the HTML is in place
  const c = $('#town'); if (c) { const w = here(), pl = PLACES[w], k = nextPuzzle(w), pin = pl.pins.find(q => q[2] === (k ? inPlace(w).indexOf(k) : 'boss')); new Stage(c, pl.map, [pin[0] + (k ? -1.5 : 1.3), pin[1]], { deco: pl.deco, crops: { '2,8': 6, '3,8': 3, '4,10': 4, '5,10': 7, '6,10': 5 } }, { placed: s => document.querySelectorAll('.town .pin').forEach((e, n) => { const [a, b] = s.css(...pl.pins[n]); e.style.left = a + 'px'; e.style.top = b + 'px'; }) }); }
  if (G?.k === 'maker') makerWire();
  if (G?.k === 'puzzle') { const p = G.p, w = new World(p, G.day || 0); G.stage = new Stage($('#world'), p.days[G.day || 0].rows, [w.sx, w.sy], p.days[G.day || 0]); }
}

/* ---------- screens ---------- */
const head = (title, extra = '') => `<div class="phead"><button class="x" data-a="gclose" aria-label="Back to the map">✕</button><h1 tabindex="-1" style="font-size:22px" class="grow">${title}</h1>${extra}</div>`;
function gameView() { return { puzzle: puzzleView, boss: bossView, room: roomView, story: storyView, maker: makerView }[G.k](); }
function puzzleView() {
  const p = G.p, l = LESSONS.find(x => x.id === p.lesson);
  return `<div class="play">${head(esc(p.name), p.custom ? '' : starRow(pzStars(p)))}<div class="pz"><div class="stack" style="align-content:start;gap:12px"><div class="world"><canvas id="world" role="img" aria-label="Puzzle map"></canvas><div id="bub" class="bub" hidden></div>${p.days.length > 1 ? `<div class="days" id="days">${p.days.map((_, i) => `<i class="${i === 0 ? 'on' : ''}">Day ${i + 1}</i>`).join('')}</div>` : ''}</div><p>${fmt(p.story)}</p><p><b style="font-weight:600">${fmt(p.goal)}</b></p>${p.days[0].signs?.S !== undefined ? '<p class="dim sm">Pip starts on the first sign, so <code>pip.read()</code> works right away. It gives you what the sign says.</p>' : ''}</div>
  <div class="stack" style="align-content:start;gap:12px">${!l || lessonDone(l) ? '' : `<button class="opt" data-a="lesson" data-v="${l.id}"><span>New to this? Learn it first<small>Lesson: ${l.name}</small></span></button>`}<div class="keys" aria-label="Commands">${p.cmds.map(k => `<button type="button" data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div>${editor(G.code)}
  <div class="wrap"><button class="btn" data-a="grun" id="runb">Run</button><button class="btn alt mini" data-a="ghint">Hint</button><button class="link sm" data-a="greset">Reset code</button></div><div id="hint">${G.hint ? `<p class="card">${fmt(p.hint)}</p>` : ''}</div><div id="out" role="status"></div></div></div></div>`;
}
function bossView() {
  const B = G.b, n = G.rs.length, i = G.i, r = G.rs[i];
  if (i >= n) return `<main class="stack center" style="padding-top:30px"><div class="row" style="align-items:end">${pipSvg('pip" style="height:204px')}${svgPix(noodleArt(), '" style="width:84px')}</div><h1 tabindex="-1">You beat ${B.name}${G.re ? ' again' : ''}</h1><p>${G.re ? 'New bugs, same result.' : B.win} ${G.first ? 'You found a chest with 50 coins.' : G.re1 ? 'You found 15 coins.' : ''}</p><p class="dim">${G.miss ? `${plural(G.miss, 'miss').replace('misss', 'misses')} along the way.` : 'A perfect fight, with no misses.'}</p>${G.re ? '' : `<button class="btn wide" data-a="story" data-v="${STORY[B.w + 1].id}">See what happens next</button>`}<button class="btn ${G.re ? '' : 'alt'} wide" data-a="room">Spend coins in Pip's room</button><button class="btn alt wide" data-a="gclose">Back to the map</button></main>`;
  return `<div class="play">${head('Boss: ' + B.name)}<div class="pz"><div class="arena" id="arena" data-w="${B.w}"><div class="hp"><span>${B.name}</span>${blocks(n - i, n)}</div><div class="bossay" id="bsay">${esc(r.say)}</div>${pipSvg('ap')}${svgPix(bossArt(B), 'gl', B.name)}</div>
  <div class="stack" style="gap:12px;align-content:start"><h2>${fmt(r.want)}</h2>${editor(G.code)}<div class="wrap"><button class="btn" data-a="grun" id="runb">Attack</button><button class="btn alt mini" data-a="ghint">Hint</button><button class="link sm" data-a="greset">Reset code</button></div><div id="hint">${G.hint ? `<p class="card">${fmt(r.hint)}</p>` : ''}</div><div id="out" role="status"></div></div></div></div>`;
}
const ROOMCODE = 'import home\n\nhome.wall("peach")\nhome.say("Welcome in!")\n\nfor i in range(3):\n    home.light("off")\n    home.light("on")\n\nhome.dance()\nhome.feed()\n';
const WALLS = { peach: '#ffd9c2', blue: '#bcdcff', mint: '#c4f0dc', pink: '#ffcfe0', yellow: '#ffe9a8', purple: '#dccbff', night: '#3a3f73' };
function roomHtml() {
  const has = SHOP.filter(i => S.own[i.id] && !S.look.hide?.[i.id]);
  return `<div class="floor"></div><div class="rwin"></div>${has.map(i => `<div class="it" style="left:${i.x}%;bottom:${100 - i.y}%;width:calc(var(--u) * ${Math.max(...i.art.map(r => r.length)) * (i.id === 'hen' ? 1 : 2)});z-index:${i.z}">${svgPix(i.art)}</div>`).join('')}<div class="it rp" style="left:47%;bottom:5%;width:calc(var(--u) * 24);z-index:3">${pipSvg('', 'Pip')}</div><div class="it rn" style="left:64%;bottom:5%;width:calc(var(--u) * 12);z-index:3">${svgPix(noodleArt(), '', 'Noodle')}</div><div class="dark"></div><div class="bub" id="bub" style="left:47%;top:30%" hidden></div>`;
}
function roomView() {
  const c = coins(), card = (i, kind, art) => { const own = i.price === 0 || S.own[i.id], on = kind === 'item' ? own && !S.look.hide?.[i.id] : (S.look[kind] || (kind === 'hood' ? 'Y' : 'none')) === i.id;
    return `<button class="shop ${on ? 'on' : ''}" data-a="buy" data-v="${kind}:${i.id}" ${!own && c < i.price ? 'disabled' : ''}><span class="art">${art}</span><b>${i.name}</b><span class="sm dim">${own ? on ? (kind === 'item' ? 'In the room' : 'Wearing') : (kind === 'item' ? 'Stored' : 'Owned') : i.price + ' coins'}</span></button>`; };
  return `<div class="play">${head("Pip's room", `<span class="stat">${coinIc()}${c}</span>`)}<div class="pz"><div class="stack" style="align-content:start"><div class="room" id="room" style="--wall:${WALLS[S.look.wall] || WALLS.peach}">${roomHtml()}</div>
  <h2>Program the house</h2><p class="dim">Try <code>home.light("off")</code>, <code>home.wall("mint")</code>, <code>home.say("hi")</code>, <code>home.dance()</code>, <code>home.feed()</code> and <code>home.wait(1)</code>. Loops and ifs work here too.</p>${editor(S.look.code || ROOMCODE)}<div><button class="btn" data-a="grun" id="runb">Run</button></div><div id="out" role="status"></div></div>
  <div class="stack" style="align-content:start"><h2>For the room</h2><div class="shopg">${SHOP.map(i => card(i, 'item', svgPix(i.art))).join('')}</div><h2>Pip's hoodie</h2><div class="shopg">${HOODS.map(i => card(i, 'hood', svgPix(PIP.slice(0, 24), '', '', { ...PAL, Y: i.a, y: i.b }))).join('')}</div><h2>Noodle's hat</h2><div class="shopg">${HATS.map(i => card(i, 'hat', svgPix([...i.art, ...NOODLE]))).join('')}</div><p class="dim sm">Earn coins from tasks, stars and bosses.</p></div></div></div>`;
}
class Home { // records what the house was told to do
  constructor() { this.log = []; }
  call(n, a, line) {
    const bad = m => { throw new Error(m); }; if (this.log.length > 200) bad('That is over 200 commands. Give the house a rest.');
    if (n === 'light' && !['on', 'off'].includes(a[0])) bad('The light understands "on" or "off".');
    if (n === 'wall' && !WALLS[a[0]]) bad('The walls come in ' + Object.keys(WALLS).join(', ') + '.');
    this.log.push([n, a[0], line]);
  }
}

/* ---------- actions ---------- */
const bubble = (t, near) => { const b = $('#bub'); if (!b) return; b.hidden = !t; b.textContent = t; if (near) { const w = near.cv.clientWidth, half_ = b.offsetWidth / 2 + 6, [x, y] = near.css(near.x, near.y), top = y - 34 * near.S / near.dpr, low = top - b.offsetHeight < 2; b.style.left = Math.min(w - half_, Math.max(half_, x)) + 'px'; b.classList.toggle('low', low); b.style.top = (low ? y + 14 * near.S / near.dpr : top) + 'px'; } };
const lineMark = n => { const e = $('.ed'), t = $('#code'); if (!e) return; let m = e.querySelector('.nowline'); if (!m) { m = document.createElement('div'); m.className = 'nowline'; e.prepend(m); } m.hidden = !n; if (n) { const y = 14 + (n - 1) * 24; if (y - t.scrollTop > t.clientHeight - 40 || y < t.scrollTop) t.scrollTop = y - 40; m.style.top = y - t.scrollTop + 'px'; } };
const countDay = () => { S.days[dayKey()] = today() + 1; };
Object.assign(act, {
  puzzle(v) { if (v.startsWith('mine-') && !S.mine[v.slice(5)]) return act.maker(); const p = v === 'daily' ? daily(dayKey()) : v.startsWith('mine-') ? minePuzzle(v.slice(5)) : PUZZLES.find(x => x.id === v); P = null; if (p.w !== undefined) place = p.w; G = { k: 'puzzle', p, code: S.code[pzKey(p)] ?? p.start, hint: false, day: 0 }; render(); Py.load().catch(() => {}); },
  place(v) { place = +v; if (view === 'play') render('#none'); else go('play'); },
  boss(v) { const b = BOSSES.find(x => x.id === v) || BOSSES[here()]; if (solved(b.w) < 3) { Snd.play('bad'); return; } P = null; place = b.w; const re = beaten(b); G = { k: 'boss', b, re, rs: re && (S.boss[b.id + 'R'] || 0) % 2 === 0 ? b.again : b.rounds, i: re ? 0 : S.boss[b.id] || 0, miss: 0 }; bossCode(); render(); Py.load().catch(() => {}); },
  room() { P = null; G = { k: 'room' }; render(); Py.load().catch(() => {}); },
  gclose() { Py.stop(); const p = G?.p, mk = G?.k === 'maker'; if (p?.custom) return act.maker(p.id.slice(5)); G = null; sub = null; view = p?.daily ? 'learn' : mk ? 'projects' : 'play'; render(); },
  ghint() { G.hint = true; $('#hint').innerHTML = `<p class="card">${fmt(G.k === 'boss' ? G.rs[G.i].hint : G.p.hint)}</p>`; },
  greset() { if (G.k === 'boss') bossCode(); else { G.code = G.p.start; delete S.code[pzKey(G.p)]; save(); } render('#none'); },
  mute() { Snd.toggle(); render('#none'); },
  async grun() {
    if (running) return; running = true; const g = G, b = $('#runb'), out = $('#out'); b.disabled = true; out.innerHTML = '';
    try { await ({ puzzle: runPuzzle, boss: runBoss, room: runRoom })[g.k](g, out); }
    catch { if (out.isConnected) out.innerHTML = '<p class="err">Python did not load. Check your connection and try again.</p>'; }
    running = false; if (b.isConnected) { b.disabled = false; lineMark(0); }
  },
  buy(v) {
    const [kind, id] = v.split(':'), i = { item: SHOP, hood: HOODS, hat: HATS }[kind].find(x => x.id === id), own = i.price === 0 || S.own[id];
    if (!own) { if (coins() < i.price) return; S.own[id] = 1; Snd.play('buy'); if (kind !== 'item') S.look[kind] = id; }
    else if (kind === 'item') { S.look.hide = { ...S.look.hide, [id]: S.look.hide?.[id] ? 0 : 1 }; Snd.play('step'); } else { S.look[kind] = id; Snd.play('step'); }
    save(); render('#none');
  },
});
function bossCode() { G.code = G.rs[G.i].start; G.hint = false; }
async function runPuzzle(g, out) {
  const p = g.p, res = await solve(p, g.code); if (G !== g) return;
  const show = i => { g.day = i; const w = new World(p, i); g.stage.set(p.days[i].rows, [w.sx, w.sy], p.days[i]); document.querySelectorAll('#days i').forEach((e, k) => { e.className = k === i ? 'on' : k < i ? 'ok' : ''; }); };
  show(res.day); $('#world').scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
  if (res.day > 0) out.innerHTML = `<p class="card">It worked on day 1. Watch what happens on day ${res.day + 1}, when the sign is different.</p>`;
  await g.stage.play(res.w.log, { line: lineMark, bubble: t => bubble(t, g.stage), alive: () => G === g && g.stage.cv.isConnected }); if (G !== g) return;
  const printed = res.r.out ? `<div class="out" style="margin-top:12px"><h3>Output</h3><pre>${esc(res.r.out)}</pre></div>` : '';
  if (!res.ok) { Snd.play('bad'); const e = res.r.err; out.innerHTML = `<div class="card bad"><h3>${res.close ? 'So close' : res.day ? `Day ${res.day + 1} went wrong` : 'Not there yet'}</h3>${res.w.fail || !e ? `<p>${esc(res.msg)}${e?.line ? ` That was line ${e.line}.` : ''}</p>` : errHtml(res.r)}</div>${printed}`; out.scrollIntoView({ block: 'nearest' }); return; }
  bubble(''); const n = codeLines(g.code), bits = 1 | (n <= p.par ? 2 : 0) | (g.hint ? 0 : 4), was = (p.daily ? S.daily[p.daily] : S.stars[p.id]) || 0, before = coins(), main = !p.daily && !p.custom;
  if (!was && !p.custom) countDay(); if (p.daily) S.daily[p.daily] = was | bits; if (main) { S.stars[p.id] = was | bits; S.loot[p.id] = Math.max(S.loot[p.id] || 0, res.w.coins); } save(); Snd.play('win'); confetti(); g.stage.celebrate();
  const li = (ok, t) => `<li class="${ok ? '' : 'off'}">${icon('star')}<span>${t}</span></li>`, nx = main && nextPuzzle(p.w), got = coins() - before;
  if (!p.custom) $('.phead .stars').outerHTML = starRow(pzStars(p));
  out.innerHTML = `<div class="card good"><h2>${p.days.length > 1 ? `Works on all ${p.days.length} days` : 'Solved'}</h2>${p.custom ? '' : `<ul class="won">${li(1, 'Solved it')}${li(bits & 2, bits & 2 ? `Short code: ${n} lines` : `Short code: yours is ${n} lines, aim for ${p.par}`)}${li(bits & 4, bits & 4 ? 'No hint used' : 'No hint: reopen the puzzle to try for this one')}</ul>`}${got ? `<p class="stat">${coinIc()}+${got}</p>` : ''}<div class="wrap" style="margin-top:12px">${nx ? `<button class="btn" data-a="puzzle" data-v="${nx.id}">Next: ${nx.name}</button>` : main ? `<button class="btn" data-a="boss" data-v="${BOSSES[p.w].id}">Face ${BOSSES[p.w].name}</button>` : ''}<button class="btn alt mini" data-a="gclose">${main ? 'Back to the map' : 'Done'}</button></div></div>${printed}`;
  out.scrollIntoView({ block: 'nearest' });
}
async function runBoss(g, out) {
  const B = g.b, r = g.rs[g.i], a = await Py.run(g.code, { limit: 1500 }), m = await Py.run(r.sol); if (G !== g) return;
  const ar = $('#arena'), hit = !a.err && !a.stopped && norm(a.out) === norm(m.out), pause = ms => new Promise(k => setTimeout(k, still() ? 300 : ms));
  ar.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' }); ar.className = 'arena ' + (hit ? 'hit' : 'miss');
  if (!hit) { g.miss++; Snd.play('bad'); $('#bsay').textContent = ['Ha! Missed me.', 'Is that all?', 'Tickles!'][g.miss % 3]; out.innerHTML = `<div class="card bad">${a.err || a.stopped ? errHtml(a) : `<div class="cmp"><div>You got<pre class="snip">${esc(norm(a.out)) || '(nothing)'}</pre></div><div>Needed<pre class="snip">${esc(norm(m.out))}</pre></div></div>`}</div>`; await pause(700); if (ar.isConnected) ar.className = 'arena'; return; }
  Snd.play('hit'); $('#bsay').textContent = B.ouch[g.i]; out.innerHTML = '<p class="card good">Direct hit.</p>'; await pause(1100); if (G !== g) return;
  g.i++; const best_ = S.boss[B.id] || 0; if (g.re) { if (g.i === g.rs.length) { const k = B.id + 'R'; g.re1 = !S.boss[k]; S.boss[k] = (S.boss[k] || 0) + 1; countDay(); } } else if (g.i > best_) { S.boss[B.id] = g.i; countDay(); g.first = g.i === B.rounds.length; } save();
  if (g.i < g.rs.length) bossCode(); else { place = null; Snd.play('win'); confetti(); } render();
}
async function runRoom(g, out) {
  const h = new Home(), r = await Py.run($('#code').value, { world: h }); if (G !== g) return;
  const room = $('#room'), pause = ms => new Promise(k => setTimeout(k, ms)); room.scrollIntoView({ block: 'nearest' }); room.classList.remove('lightsoff');
  for (const [n, v, line] of h.log) {
    if (G !== g || !room.isConnected) return; lineMark(line); bubble('');
    if (n === 'light') { room.classList.toggle('lightsoff', v === 'off'); Snd.play('step'); await pause(300); }
    if (n === 'wall') { room.style.setProperty('--wall', WALLS[v]); S.look.wall = v; save(); await pause(300); }
    if (n === 'say') { bubble(String(v ?? '')); Snd.play('talk'); await pause(1200); }
    if (n === 'dance' || n === 'feed') { const e = room.querySelector(n === 'dance' ? '.rp' : '.rn'); e.classList.add('jig'); Snd.play(n === 'dance' ? 'win' : 'coin'); if (n === 'feed') bubble('Noodle is happy'); await pause(1000); e.classList.remove('jig'); }
    if (n === 'wait') await pause(Math.min(5, Math.max(0, Number(v) || 0)) * 1000);
  }
  bubble(''); if (r.err || r.stopped || r.out) out.innerHTML = outBox(r);
}
