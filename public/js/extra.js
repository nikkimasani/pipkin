/* Added to every lesson: a walkthrough you step through line by line (before the
   harder tasks) and a challenge at the end. Ids are fixed, so saved progress stays put. */
const trace = (title, text, code) => ({ k: 'trace', title, text, code });
const EXTRA = {
print: [trace('Watch the order', 'Python reads one line, does it, then moves to the next. An empty `print()` leaves a blank line. Put a comma between two values to print them with a space between.', T`print("Shopping list")
print()
print("eggs", 12)
print("rice", 1)`),
 write('Print this receipt exactly. The blank line counts, and both prices must be numbers with no quotes around them.\n`Corner Cafe` · blank line · `latte 5` · `bagel 4`', '', T`print("Corner Cafe")
print()
print("latte", 5)
print("bagel", 4)`, 'You need four print lines. The second one has empty brackets. For the prices, use a comma: print("latte", 5).', '', [[/,\s*5/, 'Print latte and the number 5 with a comma between them.']])],
vars: [trace('Values change, names stay', 'Watch the box on the right side change. In `total = total + price`, Python works out the right side first with the old value, then stores the result. `total += price` means the same thing.', T`total = 0
price = 8
total = total + price
price = 5
total += price
print(total)`),
 write('You start with `50` coins. You buy a hat for `12`, then find `7`, then spend half of everything you have. Update one variable called `coins` at each step and print it at the end.', T`coins = 50
`, T`coins = 50
coins -= 12
coins += 7
coins = coins / 2
print(coins)`, 'Three updates: coins -= 12, coins += 7, then coins = coins / 2. Print once, at the end.', '', [[/coins\s*(=\s*coins|[-+*\/]{1,2}=)/, 'Update coins from its own old value.']])],
nums: [trace('Divide, keep, carry on', '`//` and `%` work as a pair. Use `//` to take out the big units and `%` to keep what is left, then do it again for the next size down.', T`minutes = 200
hours = minutes // 60
left = minutes % 60
halves = left // 30
print(hours, halves, left % 30)`),
 write('A cash machine pays out `$187` using as few notes as it can: twenties, then fives, then ones. Print the three counts on one line: `9 1 2`.', T`amount = 187
`, T`amount = 187
twenties = amount // 20
amount = amount % 20
fives = amount // 5
ones = amount % 5
print(twenties, fives, ones)`, 'Twenties: amount // 20. Then set amount = amount % 20 and do the same again with 5.', '', [[/\/\//, 'Use // to count the notes.'], [/%/, 'Use % for what is left.']])],
fstr: [trace('Clean first, then build', 'Each text action gives back a new piece of text. The original does not change unless you store the result. `.title()` makes Each Word Start Big, and `len()` counts characters.', T`raw = "  ada LOVELACE "
name = raw.strip()
name = name.title()
size = len(name)
print(f"{name} has {size} characters")`),
 write('Make a login name from any full name: the first letter plus the last name, all lowercase, then `@pipkin.dev`. For `" Grace HOPPER "` print `ghopper@pipkin.dev`. Position `[0]` works on text, and `.split()` cuts a name into words.', T`full = " Grace HOPPER "
`, T`full = " Grace HOPPER "
words = full.lower().split()
print(f"{words[0][0]}{words[1]}@pipkin.dev")`, 'words = full.lower().split() gives you the two words. Then join words[0][0] and words[1] in an f-string.', '', [[/full\s*[.\[]/, 'Build it from the full variable, so it would work for any name.']])],
ifs: [trace('Only one branch runs', 'Follow the arrow. Python checks each condition in turn, takes the first one that is true, and skips the rest. Order matters: put the strictest check first.', T`speed = 82
limit = 60
over = speed - limit
if over > 30:
    fine = 300
elif over > 10:
    fine = 120
else:
    fine = 0
print(fine)`),
 write('Work out a ticket price. Under 5 is free. Under 13 or over 64 costs `8`. Everyone else pays `15`. On a `"Tue"`, any price is `3` less, but never below 0. Print the price for this person.', T`age = 70
day = "Tue"
`, T`age = 70
day = "Tue"
if age < 5:
    price = 0
elif age < 13 or age > 64:
    price = 8
else:
    price = 15
if day == "Tue" and price > 0:
    price -= 3
print(price)`, 'First an if, elif, else that sets price. Then a separate if for Tuesday that takes off 3 when price is above 0.', '', [[/elif/, 'Use elif for the middle case.'], [/\b(and|max|or)\b/, 'You need to join conditions with and / or.']])],
lists: [trace('Change a list in place', 'You can replace an item by its position, add with `.append()`, and take one out with `.pop()`. Watch the list itself change.', T`queue = ["Ana", "Ben", "Chi"]
queue[1] = "Bo"
queue.append("Dev")
first = queue.pop(0)
print(first, "left")
print(queue)`),
 write('Drop the highest and lowest scores, then print the average of the rest, rounded to 1 decimal.', T`scores = [8.5, 6.0, 9.5, 7.0, 8.0]
`, T`scores = [8.5, 6.0, 9.5, 7.0, 8.0]
scores.sort()
middle = scores[1:-1]
print(round(sum(middle) / len(middle), 1))`, 'scores.sort() puts them in order. Then scores[1:-1] is everything except the two ends.')],
for: [trace('One trip per item', 'Watch `n` take each value in turn while `total` remembers. The last line runs once, after the loop has finished.', T`total = 0
for n in [4, 6, 1]:
    if n > 3:
        total += n
print(total)`),
 write('FizzBuzz, the classic interview question. For each number print `Fizz` if it divides by 3, `Buzz` if it divides by 5, `FizzBuzz` if it divides by both, or the number itself.', T`for n in [1, 3, 5, 9, 10, 15]:
    print(n)`, T`for n in [1, 3, 5, 9, 10, 15]:
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)`, 'n % 3 == 0 means n divides by 3. Check for both first, or it stops at Fizz too early.')],
range: [trace('Loop until it is done', 'Before every trip Python checks the `while` condition again. The loop ends the first time it is false.', T`plants = 3
days = 0
while plants < 20:
    plants = plants * 2
    days += 1
print(days, plants)`),
 write('Start with any number. If it is even, halve it. If it is odd, triple it and add 1. Repeat until you reach 1. Print how many steps it takes from `6`.', T`n = 6
steps = 0
`, T`n = 6
steps = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = n * 3 + 1
    steps += 1
print(steps)`, 'while n != 1: then an if/else on n % 2, then steps += 1. Use // so n stays a whole number.', '', [[/while/, 'Use a while loop.']])],
dicts: [trace('Count with a dictionary', 'The first time a letter appears, `.get()` gives the backup, 0. After that it gives the count so far.', T`counts = {}
for letter in "noon":
    counts[letter] = counts.get(letter, 0) + 1
print(counts)`),
 write('Work out the bill. Print the total cost of the order. Anything that is not on the menu costs nothing, but print `no pizza` for it as you go.', T`menu = {"taco": 3, "soup": 5, "tea": 2}
order = ["taco", "taco", "pizza", "tea"]
`, T`menu = {"taco": 3, "soup": 5, "tea": 2}
order = ["taco", "taco", "pizza", "tea"]
total = 0
for item in order:
    if item in menu:
        total += menu[item]
    else:
        print("no", item)
print(total)`, 'Loop over order. "item in menu" is true when the key exists. Otherwise print("no", item).', '', [[/\bfor\b/, 'Loop over the order.']])],
patterns: [trace('A loop inside a loop', 'For each trip of the outer loop, the inner loop runs from start to finish.', T`pairs = []
for a in [1, 2]:
    for b in ["x", "y"]:
        pairs.append(f"{a}{b}")
print(pairs)`),
 write('Find the first pair of prices that adds up to exactly `50`, and print them on one line. Look at each price with the ones after it.', T`prices = [10, 35, 20, 15, 30]
target = 50
`, T`prices = [10, 35, 20, 15, 30]
target = 50
found = False
for i in range(len(prices)):
    for j in range(i + 1, len(prices)):
        if prices[i] + prices[j] == target and not found:
            print(prices[i], prices[j])
            found = True`, 'Use two loops over positions: i in range(len(prices)) and j in range(i + 1, len(prices)). Keep a found flag so you print one pair only.', '', [[/for[\s\S]+for/, 'You need a loop inside a loop.']])],
funcs: [trace('Follow the call', 'When a function is called, Python jumps in, runs it with its own private names, and brings the answer back to the line that called it.', T`def fee(amount):
    cost = amount * 0.1
    return cost + 1

total = fee(50)
print(total)`),
 write('Write `password_ok(pw)`. Return `True` only when it has at least 8 characters, contains a digit, and is not `"password1"`. `ch.isdigit()` tells you if one character is a digit.', '', T`def password_ok(pw):
    if len(pw) < 8 or pw == "password1":
        return False
    for ch in pw:
        if ch.isdigit():
            return True
    return False`, 'Return False early for the bad cases. Then loop over the characters and return True as soon as one is a digit.', '\nprint(password_ok("short1"), password_ok("password1"), password_ok("longenough"), password_ok("sunny days 7"))')],
args: [trace('Functions can call functions', 'Break a job into small functions. Each one does one thing, and one of them puts the pieces together.', T`def clean(text):
    return text.strip().lower()

def tag(text, mark="#"):
    return mark + clean(text)

print(tag(" Houston "))
print(tag("Nikki", "@"))`),
 write('Write `price(amount, discount=0, members=False)`. Take the discount percentage off, then take 5 more off for members. Never go below 0. Return the result rounded to 2 decimals.', '', T`def price(amount, discount=0, members=False):
    total = amount * (1 - discount / 100)
    if members:
        total -= 5
    return round(max(total, 0), 2)`, 'amount * (1 - discount / 100) takes off the percentage. max(total, 0) stops it going below zero.', '\nprint(price(80))\nprint(price(80, 25))\nprint(price(80, discount=25, members=True))\nprint(price(4, members=True) == 0)')],
errors: [trace('Where Python jumps', 'The moment a line in `try` fails, the rest of `try` is skipped and Python lands in the matching `except`.', T`results = []
for text in ["8", "x", "0"]:
    try:
        n = int(text)
        results.append(24 / n)
    except ValueError:
        results.append("not a number")
    except ZeroDivisionError:
        results.append("no zero")
print(results)`),
 write('Write `safe_get(data, key, position)`. Return `data[key][position]`. If the key is missing return `"no key"`, and if the position is out of range return `"no item"`.', '', T`def safe_get(data, key, position):
    try:
        return data[key][position]
    except KeyError:
        return "no key"
    except IndexError:
        return "no item"`, 'One try with two excepts: KeyError for a missing key and IndexError for a bad position.', '\nd = {"a": [1, 2]}\nprint(safe_get(d, "a", 1), safe_get(d, "b", 0), safe_get(d, "a", 9))')],
parse: [trace('From one line to real data', 'Split into parts, clean each part, then convert the ones that are numbers. Most data work is these three moves.', T`line = "Ana ; 31 ; Houston"
parts = line.split(";")
name = parts[0].strip()
age = int(parts[1])
city = parts[2].strip()
print(f"{name} from {city} turns {age + 1}")`),
 write('Read this server log. Print how many lines are `ERROR`, then the message of the last error.', T`log = """09:01 INFO started
09:04 ERROR disk full
09:05 INFO retry
09:09 ERROR no reply"""
`, T`log = """09:01 INFO started
09:04 ERROR disk full
09:05 INFO retry
09:09 ERROR no reply"""
count = 0
last = ""
for line in log.split("\n"):
    time, level, message = line.split(" ", 2)
    if level == "ERROR":
        count += 1
        last = message
print(count)
print(last)`, 'line.split(" ", 2) cuts at the first two spaces only, so the message stays in one piece.', '', [[/split/, 'Split the log into lines.']])],
mods: [trace('Save the pieces you need', 'A module is a box of tools. `Counter` from `collections` does the counting pattern for you in one line.', T`from collections import Counter
votes = ["taco", "soup", "taco"]
tally = Counter(votes)
winner = tally.most_common(1)[0]
print(winner[0], winner[1])`),
 write('Write `distance(x1, y1, x2, y2)` that returns the straight-line distance between two points, rounded to 2 decimals. Square both differences, add them, and take the square root.', T`import math
`, T`import math
def distance(x1, y1, x2, y2):
    return round(math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2), 2)`, 'math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2), then round it.', '\nprint(distance(0, 0, 3, 4))\nprint(distance(1, 2, 4, 9))')],
comp: [trace('The long way first', 'This loop and the one-liner under it build the same list. Step through the loop, then compare.', T`words = ["sun", "moonlight", "sky"]
short = []
for w in words:
    if len(w) < 5:
        short.append(w.upper())
same = [w.upper() for w in words if len(w) < 5]
print(short == same)`),
 write('Flatten the grid into one list of the even numbers only, using one comprehension with two `for` parts. Then print the list and its sum.', T`grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
`, T`grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
evens = [n for row in grid for n in row if n % 2 == 0]
print(evens)
print(sum(evens))`, 'Read it like nested loops: [n for row in grid for n in row if n % 2 == 0].', '', [[/\[.+for.+for.+\]/s, 'Use one comprehension with two for parts.']])],
sort: [trace('What the key does', 'Python works out the key for each item, sorts by the keys, and hands back the original items.', T`def last_letter(word):
    return word[-1]

words = ["kiwi", "plum", "pea"]
keys = [last_letter(w) for w in words]
result = sorted(words, key=last_letter)
print(keys)
print(result)`),
 write('Rank the players by score, highest first. If the scores tie, sort those names A to Z. Print one per line, like `1. Ben 90`. A key can be a pair: `(-score, name)`.', T`players = [("Zoe", 75), ("Ben", 90), ("Ana", 75)]
`, T`players = [("Zoe", 75), ("Ben", 90), ("Ana", 75)]
ranked = sorted(players, key=lambda p: (-p[1], p[0]))
for i, p in enumerate(ranked, 1):
    print(f"{i}. {p[0]} {p[1]}")`, 'key=lambda p: (-p[1], p[0]) puts big scores first and breaks ties by name.')],
json: [trace('Walk down the layers', 'Give each layer a name as you go down. It is easier to read, and easier to fix, than one long line.', T`import json
reply = '{"user": {"name": "Mia", "pets": ["cat", "fish"]}}'
data = json.loads(reply)
user = data["user"]
pets = user["pets"]
print(user["name"], "has", len(pets), "pets")`),
 write('This is a week of weather from an API. Print the hottest day and its high, like `Wed 88`, then a list of the days with rain.', T`import json
reply = '{"days": [{"day": "Mon", "high": 81, "rain": true}, {"day": "Tue", "high": 79, "rain": false}, {"day": "Wed", "high": 88, "rain": true}]}'
`, T`import json
reply = '{"days": [{"day": "Mon", "high": 81, "rain": true}, {"day": "Tue", "high": 79, "rain": false}, {"day": "Wed", "high": 88, "rain": true}]}'
days = json.loads(reply)["days"]
hot = sorted(days, key=lambda d: d["high"])[-1]
print(hot["day"], hot["high"])
print([d["day"] for d in days if d["rain"]])`, 'Load it and take ["days"]. Sort by d["high"] and use the last one. Then use a comprehension for rain.', '', [[/loads/, 'Use json.loads() to read the reply.']])],
classes: [trace('One object, changing over time', 'Watch the object remember its own numbers between calls.', T`class Jar:
    def __init__(self, size):
        self.size = size
        self.beans = 0

    def add(self, n):
        self.beans = min(self.beans + n, self.size)

jar = Jar(10)
jar.add(7)
jar.add(6)
print(jar.beans)`),
 write('Build a `Pet` class. It starts with a name and `energy = 5`. `play()` costs 2 energy and returns `"<name> plays"`, or `"<name> is too tired"` when energy is below 2. `nap()` adds 3 energy, up to a maximum of 5.', '', T`class Pet:
    def __init__(self, name):
        self.name = name
        self.energy = 5

    def play(self):
        if self.energy < 2:
            return f"{self.name} is too tired"
        self.energy -= 2
        return f"{self.name} plays"

    def nap(self):
        self.energy = min(self.energy + 3, 5)`, 'In play(), check for low energy first and return early. In nap(), min(self.energy + 3, 5) keeps it at 5.', '\np = Pet("Noodle")\nfor i in range(3):\n    print(p.play())\np.nap()\nprint(p.energy, p.play())\np.nap()\np.nap()\nprint(p.energy)')],
debug: [trace('Spot the moment it goes wrong', 'This should give the biggest number, but it gives 0. Step through and watch `best`. The clue is in the very first comparison.', T`def biggest(nums):
    best = 0
    for n in nums:
        if n > best:
            best = n
    return best

print(biggest([-5, -2, -9]))`),
 write('Final challenge. This has three bugs. It should return the average of the valid scores (0 to 100), and `0` if there are none.', T`def class_average(scores):
    total = 0
    count = 0
    for s in scores:
        if s > 0 and s < 100:
            total += s
        count += 1
    return total / count

print(class_average([100, 0, 50, 999]))`, T`def class_average(scores):
    total = 0
    count = 0
    for s in scores:
        if s >= 0 and s <= 100:
            total += s
            count += 1
    if count == 0:
        return 0
    return total / count

print(class_average([100, 0, 50, 999]))`, 'Do 0 and 100 count as valid? Which scores should add to count? And what happens when there are no valid scores?', '\nprint(class_average([200, -5]))\nprint(class_average([80, 90, 101]))')],
};
/* Challenges are graded again with these starting values, so typing in the answer does not pass. */
const ALTS = {
  vars: ['coins = 50', ['coins = 21', 'coins = 90']], nums: ['amount = 187', ['amount = 64', 'amount = 103']], fstr: ['full = " Grace HOPPER "', ['full = "Alan TURING"']],
  ifs: ['age = 70\nday = "Tue"', ['age = 3\nday = "Tue"', 'age = 13\nday = "Mon"', 'age = 12\nday = "Tue"', 'age = 64\nday = "Tue"']], lists: ['scores = [8.5, 6.0, 9.5, 7.0, 8.0]', ['scores = [1, 9, 4, 4]']],
  for: ['[1, 3, 5, 9, 10, 15]', ['[30, 7, 25, 6]']], range: ['n = 6', ['n = 1', 'n = 7']], dicts: ['order = ["taco", "taco", "pizza", "tea"]', ['order = ["soup", "cake"]']], patterns: ['prices = [10, 35, 20, 15, 30]', ['prices = [25, 5, 45, 25]']],
  comp: ['grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]', ['grid = [[2], [3, 10]]']], sort: ['players = [("Zoe", 75), ("Ben", 90), ("Ana", 75)]', ['players = [("Lu", 5), ("Al", 5), ("Bo", 9)]']],
};
for (const id in EXTRA) { const [t, c] = EXTRA[id]; t.id = id + 'T'; c.id = id + 'C'; c.hard = true; if (ALTS[id]) c.alts = ALTS[id]; }
if (typeof module !== 'undefined') module.exports = { EXTRA };
