/* Runs Python in the page with Skulpt (MIT/PSF). Nothing is sent to a server. */
const Py = (() => {
  let loading, stopFlag = false;
  const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load Python')); document.head.append(s); });

  // Skulpt ships no json module, so this supplies loads() and dumps().
  const JSON_MODULE = `var $builtinmodule = function () {
    var m = {};
    m.JSONDecodeError = Sk.builtin.ValueError;
    m.loads = new Sk.builtin.func(function (s) {
      var v; try { v = JSON.parse(Sk.ffi.remapToJs(s)); } catch (e) { throw new Sk.builtin.ValueError("this text is not valid JSON"); }
      return Sk.ffi.remapToPy(v);
    });
    var dump = function (o, indent) {
      var enc = function (v, pad) {
        if (v === null || v === undefined) return "null";
        if (typeof v === "boolean" || typeof v === "number") return String(v);
        if (typeof v === "string") return JSON.stringify(v);
        var arr = Array.isArray(v), next = pad + " ".repeat(indent || 0);
        var parts = arr ? v.map(function (x) { return enc(x, next); }) : Object.keys(v).map(function (k) { return JSON.stringify(k) + ": " + enc(v[k], next); });
        var a = arr ? "[" : "{", b = arr ? "]" : "}";
        if (!parts.length) return a + b;
        return indent ? a + "\\n" + next + parts.join(",\\n" + next) + "\\n" + pad + b : a + parts.join(", ") + b;
      };
      return new Sk.builtin.str(enc(Sk.ffi.remapToJs(o), ""));
    };
    var dumps = function (o, indent) { return dump(o, indent && indent !== Sk.builtin.none.none$ ? Sk.ffi.remapToJs(indent) : 0); };
    dumps.co_varnames = ["obj", "indent"]; dumps.$defaults = [Sk.builtin.none.none$];
    m.dumps = new Sk.builtin.func(dumps);
    return m;
  };`;

  // `import pip` drives Pip in the town, `import home` drives the room. Both call the page's own object.
  const bridge = names => `var $builtinmodule = function () { var m = {}; ${JSON.stringify(names)}.forEach(function (n) { m[n] = new Sk.builtin.func(function () { var a = [].map.call(arguments, function (v) { return Sk.ffi.remapToJs(v); }), r; if (!globalThis.PyWorld) throw new Sk.builtin.RuntimeError("This only works in the town and in the room."); try { r = globalThis.PyWorld.call(n, a, globalThis.PyLine); } catch (e) { throw new Sk.builtin.RuntimeError(e.message); } return r === undefined ? Sk.builtin.none.none$ : Sk.ffi.remapToPy(r); }); }); return m; };`;

  function setup() {
    const f = Sk.builtinFiles.files;
    Object.keys(f).filter(k => /\/json(\/|\.)/.test(k)).forEach(k => delete f[k]);
    f['src/lib/json.js'] = JSON_MODULE;
    f['src/lib/pip.js'] = bridge(['right', 'left', 'up', 'down', 'say', 'read', 'drop', 'look', 'water', 'pick', 'fix']);
    f['src/lib/home.js'] = bridge(['light', 'wall', 'say', 'dance', 'feed', 'wait']);
  }
  function load() {
    return loading ||= (typeof Sk === 'undefined' ? add('vendor/skulpt.min.js').then(() => add('vendor/skulpt-stdlib.js')) : Promise.resolve())
      .then(setup).catch(e => { loading = null; throw e; });
  }
  async function run(code, { onOut, onInput, world, limit = 4000 } = {}) {
    await load();
    stopFlag = false; globalThis.PyWorld = world || null; let line = 0;
    let out = '';
    Sk.configure({
      output: t => { if (out.length < 20000) { out += t; onOut && onOut(t); } },
      read: f => { if (Sk.builtinFiles.files[f] === undefined) throw `File not found: '${f}'`; return Sk.builtinFiles.files[f]; },
      inputfun: p => onInput ? onInput(p) : Promise.resolve(''),
      inputfunTakesPrompt: true,
      __future__: Sk.python3, yieldLimit: 80, debugging: !!world, breakpoints: (f, l) => { if (f.includes('stdin')) line = globalThis.PyLine = l; return false; },
      execLimit: /\binput\s*\(/.test(code) ? Infinity : limit,
    });
    try {
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true), { '*': () => { if (stopFlag) throw new Error('stopped'); } });
      return { out };
    } catch (e) {
      if (stopFlag) return { out, stopped: true };
      const line = e.traceback && e.traceback.length ? e.traceback[e.traceback.length - 1].lineno : null;
      const type = e.tp$name || 'Error';
      const msg = e.args && e.args.v && e.args.v[0] ? String(e.args.v[0].v ?? '') : String(e.message || e);
      return { out, err: { type, msg, line, help: explain(type, msg) } };
    }
  }
  function explain(type, msg) {
    const q = (msg.match(/'([^']+)'/) || [])[1];
    switch (type) {
      case 'NameError': return `Python has never heard of ${q ? '`' + q + '`' : 'that name'}. Check the spelling, make sure you created it on an earlier line, and put quotes around it if it is meant to be text.`;
      case 'SyntaxError': return 'Python could not read this line. Look for a missing quote, bracket or colon, and check the line above it too.';
      case 'IndentationError': return 'The spaces at the start of the line are off. Lines inside an if, for or def sit 4 spaces in, and they all line up.';
      case 'TypeError': return 'Two things do not fit together, often text and a number. Use int() or str() to convert, and check how many inputs the function takes.';
      case 'ValueError': return 'The type is right but the value is not, such as turning a word into a number.';
      case 'KeyError': return 'That key is not in the dictionary. Check the spelling, or use .get() with a backup value.';
      case 'IndexError': return 'That position does not exist. Counting starts at 0, so the last item is at len minus 1.';
      case 'AttributeError': return 'That value has no such action. Check the name after the dot, and what type the value is.';
      case 'ZeroDivisionError': return 'Something was divided by zero. Check for zero before you divide.';
      case 'ImportError': case 'ModuleNotFoundError': case 'NotImplementedError': return 'This small in-browser Python has the common modules only, such as math, random, json, datetime and collections. Others need Python on a computer.';
      case 'TimeLimitError': return 'This ran too long, so it was stopped. A loop is probably never ending. Make sure something inside it changes.';
    }
    return 'Read the message, go to that line, and print the values just before it.';
  }
  return { load, run, stop: () => { stopFlag = true; } };
})();
if (typeof module !== 'undefined') module.exports = { Py };
