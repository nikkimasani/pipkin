/* The town: puzzle maps, and the rules for what Pip can do. No drawing here.
   Map letters: T tree, . path, P start, S/R signs, G/H gates, a/b porches, o coin, ~ water, X finish.
   `days` lists the versions of a map; a solution has to work on every one. */
const PUZZLES = [
{ id: 'gate', lesson: 'print', name: 'The two gates', story: 'Glitch, a bug the size of a bus, has muddled Indent Falls and locked its gates. They open for good manners. Stand next to one and say its words.',
  goal: 'Say `Good morning` at the first gate and `Open up` at the second. Get to the flag.',
  days: [{ rows: ['TTTTTTTT', 'TP.G..oT', 'TTTTTT.T', 'TX..H..T', 'TTTTTTTT'], words: { G: 'Good morning', H: 'Open up' } }],
  cmds: ['pip.right()', 'pip.left()', 'pip.down()', 'pip.say("")'],
  start: 'import pip\n\npip.right(1)\n', hint: 'pip.right(1) puts Pip beside the first gate. Then pip.say("Good morning"), pip.right(4), pip.down(2), and on to the second gate.', par: 8,
  sol: 'import pip\npip.right(1)\npip.say("Good morning")\npip.right(4)\npip.down(2)\npip.left(1)\npip.say("Open up")\npip.left(4)\n' },
{ id: 'delivery', lesson: 'vars', name: 'Bakery run', story: 'The bakery moves every day, thanks to Glitch. The sign always tells you how far to walk along the street, and it is the same distance back along the lane.',
  goal: 'Read the sign, go that many steps right, down 2, then the same number left. Your code has to work on all three days.',
  days: [4, 2, 5].map(n => ({ rows: ['TTTTTTTT', 'TS' + '.'.repeat(n - 1) + 'o' + 'T'.repeat(6 - n), 'T'.repeat(n + 1) + '.' + 'T'.repeat(6 - n), 'TX' + '.'.repeat(n) + 'T'.repeat(6 - n), 'TTTTTTTT'], signs: { S: n } })),
  cmds: ['pip.read()', 'pip.right()', 'pip.down()', 'pip.left()'],
  start: 'import pip\n\nsteps = pip.read()\nprint(steps)\n', hint: 'steps already holds the number. Use the name in place of a number: pip.right(steps).', par: 5,
  sol: 'import pip\nsteps = pip.read()\npip.right(steps)\npip.down(2)\npip.left(steps)\n' },
{ id: 'apples', lesson: 'nums', name: 'Apple crates', story: 'The sign says how many apples came in today. A crate holds 6. Grandma wants the full crates, and the kids next door get the loose apples.',
  goal: 'At the red porch, `pip.drop()` the number of full crates. At the blue porch, drop the number of loose apples. Then reach the flag.',
  days: [20, 33, 12].map(n => ({ rows: ['TTTTTTTT', 'TSo.aTTT', 'TTTT.TTT', 'TTTT.obT', 'TTTTTT.T', 'TTTTTTXT'], signs: { S: n }, need: { a: Math.floor(n / 6), b: n % 6 } })),
  cmds: ['pip.read()', 'pip.right()', 'pip.down()', 'pip.drop()'],
  start: 'import pip\n\napples = pip.read()\n', hint: 'Full crates are apples // 6 and loose apples are apples % 6. You can put the math right inside pip.drop().', par: 8,
  sol: 'import pip\napples = pip.read()\npip.right(3)\npip.drop(apples // 6)\npip.down(2)\npip.right(2)\npip.drop(apples % 6)\npip.down(2)\n' },
{ id: 'letters', lesson: 'fstr', name: 'The fussy doorman', story: 'The first sign holds a name, but Glitch smudged it with extra spaces and wild capitals. The second sign holds a number of letters. The doorman wants a proper announcement.',
  goal: 'Next to the gate, say a line like `Mia has 3 letters`, with the name cleaned up. `.title()` fixes the capitals.',
  days: [['  mIA ', 3], ['OMAR', 12], [' ada l ', 1]].map(([w, n]) => ({ rows: ['TTTTTTTT', 'TS.oTTTT', 'TTT.TTTT', 'TTTR.G.T', 'TTTTTT.T', 'TTTTTTXT'], signs: { S: w, R: n }, words: { G: `${w.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase())} has ${n} letters` } })),
  cmds: ['pip.read()', 'pip.right()', 'pip.down()', 'pip.say()', '.strip().title()'],
  start: 'import pip\n\nname = pip.read()\n', hint: 'Clean it as you read: name = pip.read().strip().title(). Read the second sign when you get there, then say f"{name} has {count} letters".', par: 9,
  sol: 'import pip\nname = pip.read().strip().title()\npip.right(2)\npip.down(2)\ncount = pip.read()\npip.right(1)\npip.say(f"{name} has {count} letters")\npip.right(2)\npip.down(2)\n' },
{ id: 'flood', lesson: 'ifs', name: 'High water', story: 'The river changes every day. At level 5 or more the low road floods, so take the hill. Below 5 the hill gate stays shut, so take the low road.',
  goal: 'Read the river level, then choose the right road. One program for all four days.',
  days: [7, 3, 5, 4].map(n => ({ rows: ['TTTTTTTT', n >= 5 ? 'TT..o..T' : 'TTG....T', 'TS.TTT.X', n >= 5 ? 'TT.~~~.T' : 'TT..o..T', 'TTTTTTTT'], signs: { S: n } })),
  cmds: ['pip.read()', 'if :', 'else:', 'pip.right()', 'pip.up()', 'pip.down()'],
  start: 'import pip\n\nlevel = pip.read()\npip.right(1)\n', hint: 'if level >= 5: go up 1, right 4, down 1. else: go down 1, right 4, up 1. The last pip.right(1) is the same for both roads, so it can sit after the if.', par: 12,
  sol: 'import pip\nlevel = pip.read()\npip.right(1)\nif level >= 5:\n    pip.up(1)\n    pip.right(4)\n    pip.down(1)\nelse:\n    pip.down(1)\n    pip.right(4)\n    pip.up(1)\npip.right(1)\n' },
];
const BOSS = { id: 'glitch1', w: 0, name: 'Glitch', art: 'GLITCH', win: 'The road out of Indent Falls is open, and Loop Farm is at the end of it.', ouch: ['Ow!', 'Hey, no fair!', 'My beautiful bug!', 'Argh!', 'Stop fixing things!', 'Nooooo!'], story: 'Glitch is blocking the road out of town, and he fights with broken code. Fix each piece to land a hit.', rounds: [
  { say: 'You cannot even PRINT!', want: 'Make it print `Go away`.', start: 'Print("Go away")', sol: 'print("Go away")', hint: 'Python cares about capital letters.' },
  { say: 'I have 10 lives. Or is it "10"?', want: 'Make it print `7`.', start: 'hp = "10"\nprint(hp - 3)', sol: 'hp = 10\nprint(hp - 3)', hint: 'The quotes make 10 text, and you cannot subtract from text.' },
  { say: 'My name is {name}. Fear it!', want: 'Make it print `Glitch is losing`.', start: 'name = "Glitch"\nprint("{name} is losing")', sol: 'name = "Glitch"\nprint(f"{name} is losing")', hint: 'Which letter goes before the quotes so the braces work?' },
  { say: 'Seven shield? Not enough!', want: 'A shield of 7 should be enough. Make it print `blocked`.', start: 'shield = 7\nif shield > 7:\n    print("blocked")\nelse:\n    print("ouch")', sol: 'shield = 7\nif shield >= 7:\n    print("blocked")\nelse:\n    print("ouch")', hint: '7 is not greater than 7. Which comparison also allows equal?' },
  { say: 'Share your loot. I dare you.', want: 'Split 47 coins between 5 friends. Print `9` each, then `2` left over.', start: 'coins = 47\nprint(coins / 5)\nprint(coins // 5)', sol: 'coins = 47\nprint(coins // 5)\nprint(coins % 5)', hint: 'Whole shares come from //. What is left comes from %.' },
  { say: 'Fine! ALL MY BUGS AT ONCE!', want: 'Double the attack, then take off the armor. Make it print `Final blow: 19`.', start: 'attack = "12"\narmor = 5\nshield_up = False\n\nif shield_up = False:\n    attack = attack * 2\nprint("Final blow: {attack + armor}")', sol: 'attack = 12\narmor = 5\nshield_up = False\n\nif shield_up == False:\n    attack = attack * 2\nprint(f"Final blow: {attack - armor}")', hint: 'There are four bugs: the quotes on line 1, the = in the if, the missing f, and the wrong sign in the last line.' },
] };
const DECO = { gate: [['mint', 4, 0]], delivery: [['bakery', 2, 0]], apples: [['red', 5, 0]], letters: [['blue', 5, 1], ['mint', 0, 3]], flood: [['blue', 4, 0]] };
PUZZLES.forEach(p => { p.w = 0; p.days.forEach(d => { d.deco = DECO[p.id]; }); });
const BOSSES = [BOSS];
const ALLOW = '.PSRabcwmXor';
class World {
  constructor(p, day) {
    const d = p.days[day]; this.d = d; this.rows = d.rows.map(r => [...r]); this.log = []; this.open = {}; this.got = {}; this.coins = 0; this.taken = {}; this.wet = {}; this.picked = {}; this.fixed = {}; this.fail = null;
    this.rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'P' || (c === 'S' && !d.rows.join('').includes('P'))) [this.x, this.y] = [x, y]; }));
    this.sx = this.x; this.sy = this.y;
  }
  at(x, y) { return this.rows[y]?.[x] || 'T'; }
  stop(msg) { this.fail = msg; const e = new Error(msg); e.world = true; throw e; }
  add(a) { if (this.log.length > 300) this.stop('Pip is worn out. That was more than 300 moves.'); this.log.push(a); }
  move(dx, dy, n, line) {
    if (n === undefined) n = 1;
    if (typeof n !== 'number' || !Number.isInteger(n)) this.stop(`Steps must be a whole number, and this got ${typeof n === 'string' ? `the text "${n}"` : n}.`);
    if (n < 0) this.stop('Steps cannot be negative. Use the opposite direction.');
    for (let i = 0; i < n; i++) {
      const x = this.x + dx, y = this.y + dy, c = this.at(x, y), shut = 'GH'.includes(c) && !this.open[c];
      if (shut || !(ALLOW + 'GH').includes(c)) { this.add({ t: 'bump', x, y, line }); this.stop(shut ? 'The gate is shut. Stand next to it and say the right words first.' : c === '~' ? 'Splash. That road is flooded.' : `Pip walked into ${{ F: 'the corn', _: 'the corn', I: 'a machine', C: 'a building' }[c] || 'a tree'}. Count the steps on the map again.`); }
      this.x = x; this.y = y; this.add({ t: 'step', x, y, dx, line });
      if (c === 'o' && !this.taken[x + ',' + y]) { this.taken[x + ',' + y] = 1; this.coins++; this.add({ t: 'coin', x, y, line }); }
    }
  }
  call(name, a, line) {
    const D = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
    if (D[name]) return this.move(...D[name], a[0], line);
    if (name === 'say') {
      if (!a.length) this.stop('Pip needs something to say. Put text in the brackets.');
      const text = String(a[0]); this.add({ t: 'say', text, line });
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = this.at(this.x + dx, this.y + dy); if (this.d.words?.[c] && !this.open[c]) { if (text === this.d.words[c]) { this.open[c] = 1; this.add({ t: 'open', c, line }); } else this.stop(`The gate did not open. Pip said "${text}", and it is listening for something else. Check capitals, spaces and spelling.`); } }
      return;
    }
    if (name === 'look') {
      if (!D[a[0]]) this.stop('Tell Pip which way to look: "right", "left", "up" or "down".');
      const c = this.at(this.x + D[a[0]][0], this.y + D[a[0]][1]);
      return { T: 'tree', F: 'fence', _: 'fence', I: 'wall', C: 'wall', r: 'robot', '~': 'water', w: 'crop', m: 'crop', X: 'flag' }[c] || ('GH'.includes(c) && !this.open[c] ? 'gate' : 'path');
    }
    const c = this.at(this.x, this.y), key = this.x + ',' + this.y;
    if (name === 'water') { if (c !== 'w') this.stop('There is nothing to water on this tile.'); this.wet[key] = 1; return this.add({ t: 'water', key, line }); }
    if (name === 'fix') { if (c !== 'r') this.stop('There is no robot on this tile to fix.'); this.fixed[key] = 1; return this.add({ t: 'fix', key, line }); }
    if (name === 'pick') {
      if (c !== 'm') this.stop('There is nothing to pick on this tile.');
      if (this.d.crops[key] < (this.d.min ?? 5)) this.stop(`That pumpkin only weighs ${this.d.crops[key]}. Leave the small ones to grow.`);
      this.picked[key] = 1; return this.add({ t: 'pick', key, line });
    }
    if (name === 'read') { const v = c === 'm' ? this.d.crops[key] : this.d.signs?.[c]; if (v === undefined) this.stop('There is no sign here to read. Pip has to be standing on it.'); this.add({ t: 'read', text: JSON.stringify(v), line }); return v; }
    if (name === 'drop') {
      const n = a[0], w = this.d.need?.[c]; if (w === undefined) this.stop('There is no place here to drop things.');
      this.add({ t: 'drop', text: String(n), line });
      if (n !== w) this.stop(`That spot wanted a different number, and Pip dropped ${n}. ${typeof n === 'number' && !Number.isInteger(n) ? 'Use whole crates only.' : 'Check the math.'}`);
      this.got[c] = 1;
    }
  }
  result() {
    if (this.fail) return this.fail;
    if (this.at(this.x, this.y) !== 'X') return 'Pip stopped before the flag.';
    if (Object.keys(this.d.need || {}).some(k => !this.got[k])) return 'Pip reached the flag, but one drop-off is still waiting.';
    let off = 0; this.rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'r' && !this.fixed[x + ',' + y]) off++; }));
    if (off) return `Pip reached the flag, but ${off} robot${off > 1 ? 's are' : ' is'} still broken.`;
    let dry = 0; this.rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'w' && !this.wet[x + ',' + y]) dry++; }));
    if (dry) return `Pip reached the flag, but ${dry} plant${dry > 1 ? 's are' : ' is'} still thirsty.`;
    if (Object.entries(this.d.crops || {}).some(([k, n]) => n >= (this.d.min ?? 5) && !this.picked[k])) return 'Pip reached the flag, but left a big pumpkin behind.';
    return null;
  }
}
const codeLines = c => c.split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length;
/* Runs the code on every day. Stops at the first day that fails. */
async function solve(p, code) {
  let first;
  for (let i = 0; i < p.days.length; i++) {
    const w = new World(p, i), r = await Py.run(code, { world: w, limit: 2000 });
    if (!first) first = { w, r, day: i };
    const msg = r.stopped ? 'Stopped.' : w.fail || (r.err ? null : w.result());
    if (msg || r.err) return { ok: false, w, r, day: i, msg };
  }
  const miss = (p.need || []).find(([re]) => !re.test(code)); if (miss) return { ok: false, ...first, msg: miss[1], close: true };
  return { ok: true, ...first };
}
if (typeof module !== 'undefined') module.exports = { PUZZLES, BOSS, World, solve, codeLines };
