/* Week 2: Loop Farm. Extra map letters: F corn and hay (blocked), w thirsty plant, m pumpkin, a/b/c places to drop things. */
const F8 = 'FFFFFFFF';
const strip = (gaps, end) => { let r = 'FS'; gaps.forEach(g => { r += '.'.repeat(g - 1) + 'w'; }); return (r + end).padEnd(8, 'F'); };
PUZZLES.push(
{ id: 'seeds', w: 1, lesson: 'lists', name: 'Three flower beds', story: 'Loop Farm is just past the town gates, and something has been chewing on it. The sign holds a list of seed bags. The list is a different length every day.',
  goal: 'Drop the first number at the red bed, the last number at the blue bed, and the total of all the bags at the green bed.',
  days: [[4, 7, 2], [9, 1, 3, 3, 5], [6, 8]].map(l => ({ rows: [F8, 'FS.ao.bF', 'FFFFFF.F', 'FX.c...F', F8], signs: { S: l }, need: { a: l[0], b: l[l.length - 1], c: l.reduce((x, y) => x + y) } })),
  cmds: ['pip.read()', 'pip.right()', 'pip.drop()', 'pip.down()', 'pip.left()'],
  start: 'import pip\n\nbags = pip.read()\npip.right(2)\n', hint: 'bags[0] is the first one, bags[-1] is always the last one however long the list is, and sum(bags) adds them all up.', par: 10,
  sol: 'import pip\nbags = pip.read()\npip.right(2)\npip.drop(bags[0])\npip.right(3)\npip.drop(bags[-1])\npip.down(2)\npip.left(3)\npip.drop(sum(bags))\npip.left(2)\n' },
{ id: 'rowwater', w: 1, lesson: 'for', name: 'Thirsty row', story: 'The plants come up in different spots every day. The sign gives a list of steps: how far to walk to reach the first thirsty plant, then the next one, and so on.',
  goal: 'Water every thirsty plant with `pip.water()`. The flag is one step past the last one.',
  days: [[2, 1, 2], [1, 3], [1, 1, 1, 2]].map(l => ({ rows: [F8, F8, strip(l, 'X'), F8, F8], signs: { S: l } })),
  cmds: ['pip.read()', 'for :', 'pip.right()', 'pip.water()'],
  start: 'import pip\n\ngaps = pip.read()\n', hint: 'for gap in gaps: then, indented, pip.right(gap) and pip.water(). The last pip.right(1) goes after the loop, with no indent.', par: 6,
  sol: 'import pip\ngaps = pip.read()\nfor gap in gaps:\n    pip.right(gap)\n    pip.water()\npip.right(1)\n' },
{ id: 'while', w: 1, lesson: 'range', name: 'No idea how long', story: 'There is no sign today, so nobody knows how long the rows are. Pip can look at the next tile, though. `pip.look("right")` gives back a word such as `"crop"`, `"path"`, `"fence"` or `"flag"`.',
  goal: 'Water the top row until the crops run out. Take one more step right, go down 2, then water your way back to the flag.',
  days: [4, 2, 3].map(n => ({ rows: [F8, ('FP' + 'w'.repeat(n) + 'o').padEnd(8, 'F'), ('F'.repeat(n + 2) + '.').padEnd(8, 'F'), ('FX' + 'w'.repeat(n) + '.').padEnd(8, 'F'), F8] })),
  cmds: ['while :', 'pip.look("right")', 'pip.look("left")', 'pip.right()', 'pip.left()', 'pip.water()', 'pip.down()'],
  start: 'import pip\n\nprint(pip.look("right"))\n', hint: 'while pip.look("right") == "crop": then, indented, pip.right(1) and pip.water(). The way back is the same loop with "left".', par: 10,
  sol: 'import pip\nwhile pip.look("right") == "crop":\n    pip.right(1)\n    pip.water()\npip.right(1)\npip.down(2)\nwhile pip.look("left") == "crop":\n    pip.left(1)\n    pip.water()\npip.left(1)\n' },
{ id: 'feeding', w: 1, lesson: 'dicts', name: 'Feeding time', story: 'The first sign holds a dictionary of how many scoops each animal eats. The animals swap pens every night, so read the sign on each pen to see who is in it. A visitor sometimes turns up who is not in the dictionary.',
  goal: 'The pens are 2 steps apart. At each one, read who lives there and `pip.drop()` the right number of scoops. Give visitors 1 scoop.',
  days: [['hen', 'pig', 'cow'], ['cow', 'goat', 'hen'], ['goat', 'cow', 'pig']].map((l, i) => { const f = [{ hen: 2, pig: 5, cow: 7 }, { hen: 3, pig: 4, cow: 8 }, { hen: 2, pig: 6, cow: 9 }][i]; return { rows: ['FFFFFFFFFF', 'FFF_F_F_FF', 'FS.a.b.cXF', 'FFFFFFFFFF', 'FFFFFFFFFF'], signs: { S: f, a: l[0], b: l[1], c: l[2] }, need: { a: f[l[0]] ?? 1, b: f[l[1]] ?? 1, c: f[l[2]] ?? 1 }, pets: { '3,1': l[0], '5,1': l[1], '7,1': l[2] } }; }),
  cmds: ['pip.read()', 'for :', 'pip.right()', 'pip.drop()', '.get()'],
  start: 'import pip\n\nscoops = pip.read()\nprint(scoops)\n', hint: 'for i in range(3): walk 2 right, animal = pip.read(), then pip.drop(scoops.get(animal, 1)). The 1 covers visitors.', par: 7,
  sol: 'import pip\nscoops = pip.read()\nfor i in range(3):\n    pip.right(2)\n    animal = pip.read()\n    pip.drop(scoops.get(animal, 1))\npip.right(1)\n' },
{ id: 'pumpkins', w: 1, lesson: 'patterns', name: 'Pumpkin picker', story: 'Five pumpkins, all different weights. `pip.read()` on a pumpkin tells you its weight. Pick the ones that weigh 5 or more and leave the small ones to grow.',
  goal: 'Pick the big ones with `pip.pick()`. Then stand next to the barn gate and report the count and total weight, like `3 pumpkins, 20 kilos`.',
  days: [[6, 2, 5, 9, 1], [3, 4, 8, 5, 5], [7, 1, 1, 2, 10]].map(l => { const big = l.filter(n => n >= 5); return { rows: ['FFFFFFFFF', 'FPmmmmm.F', 'FFFFFFF.F', 'FX..G.o.F', 'FFFFFFFFF'], crops: Object.fromEntries(l.map((n, i) => [`${i + 2},1`, n])), words: { G: `${big.length} pumpkins, ${big.reduce((a, b) => a + b)} kilos` } }; }),
  cmds: ['for :', 'pip.right()', 'pip.read()', 'if :', 'pip.pick()', 'pip.down()', 'pip.left()', 'pip.say()'],
  start: 'import pip\n\ncount = 0\ntotal = 0\n', hint: 'for i in range(5): step right, weight = pip.read(), and if weight >= 5: pick it, add 1 to count and add weight to total. After the loop: right 1, down 2, left 2, then say f"{count} pumpkins, {total} kilos".', par: 15,
  sol: 'import pip\ncount = 0\ntotal = 0\nfor i in range(5):\n    pip.right(1)\n    weight = pip.read()\n    if weight >= 5:\n        pip.pick()\n        count += 1\n        total += weight\npip.right(1)\npip.down(2)\npip.left(2)\npip.say(f"{count} pumpkins, {total} kilos")\npip.left(4)\n' },
);
BOSSES.push({ id: 'worm2', w: 1, name: 'Loopworm', art: 'WORM', win: 'The crops are safe, and the worm has gone to bother somebody else.', story: 'Loopworm eats crops in circles and never stops.', ouch: ['Ow, my tail!', 'I lost my place!', 'You made me stop!', 'Rude!', 'I was eating that!', 'Round and round and... out!'], rounds: [
  { say: 'I ate the last one. You will never find it!', want: 'Print the last crop, `kale`.', start: 'crops = ["corn", "peas", "kale"]\nprint(crops[3])', sol: 'crops = ["corn", "peas", "kale"]\nprint(crops[-1])', hint: 'Positions start at 0, so the third item is not at 3.' },
  { say: '4 bites, 5 bites, 6 bites. Only 6 count!', want: 'Add up every bite. Print `15`.', start: 'total = 0\nfor bites in [4, 5, 6]:\n    total = bites\nprint(total)', sol: 'total = 0\nfor bites in [4, 5, 6]:\n    total += bites\nprint(total)', hint: 'total is replaced on every trip. It should grow.' },
  { say: 'I NEVER stop munching!', want: 'Make him stop. Print `munch` 3 times, then `full`.', start: 'hunger = 3\nwhile hunger > 0:\n    print("munch")\nprint("full")', sol: 'hunger = 3\nwhile hunger > 0:\n    print("munch")\n    hunger -= 1\nprint("full")', hint: 'Nothing inside the loop changes hunger, so it is always above 0.' },
  { say: 'You missed row 5. You always miss row 5.', want: 'Print `row 1` up to `row 5`, one per line.', start: 'for i in range(1, 5):\n    print("row", i)', sol: 'for i in range(1, 6):\n    print("row", i)', hint: 'range stops just before the second number.' },
  { say: 'Oats? What oats? Hahaha!', want: 'Print `hay 4` and then `oats 0`, without changing the barn.', start: 'barn = {"hay": 4}\nfor item in ["hay", "oats"]:\n    print(item, barn[item])', sol: 'barn = {"hay": 4}\nfor item in ["hay", "oats"]:\n    print(item, barn.get(item, 0))', hint: 'Which dictionary action gives a backup value when the key is missing?' },
  { say: 'Enough! Feel my BIGGEST loop!', want: 'Find the biggest field. Print `Best: south with 9`.', start: 'fields = {"north": 4, "south": 9, "east": 7}\nbest = ""\nmost = 0\nfor name in fields.items():\n    if fields[name] < most:\n        best = name\n    most = fields[name]\nprint("Best: {best} with {most}")', sol: 'fields = {"north": 4, "south": 9, "east": 7}\nbest = ""\nmost = 0\nfor name in fields:\n    if fields[name] > most:\n        best = name\n        most = fields[name]\nprint(f"Best: {best} with {most}")', hint: 'There are four bugs: what the loop goes over, the direction of the comparison, how far one line is indented, and a missing letter in the last line.' },
] });
const FARM_DECO = { seeds: [['barn', 2, 0]], rowwater: [['mill', 2, 1], ['barn', 5, 0]], while: [['barn', 3, 0]], feeding: [['barn', 1, 0]], pumpkins: [['barn', 2, 0], ['mill', 7, 0]] };
PUZZLES.forEach(p => { if (p.w === 1) p.days.forEach(d => { d.deco = FARM_DECO[p.id]; }); });
