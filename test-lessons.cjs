const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');

const { document } = parseHTML(
  '<html><body><div id="modal"><div id="modalBody"></div></div></body></html>',
);
let saved;
const ctx = vm.createContext({
  console,
  document,
  window: {},
  playing: false,
  paused: false,
  THREE: require('./three.min.js'),
  setTimeout() {},
  clearTimeout() {},
  localStorage: {
    getItem(key) {
      return saved && key === 'asteria-world-v2' ? JSON.stringify(saved) : null;
    },
    setItem(_, data) {
      saved = JSON.parse(data);
    },
  },
});
const run = (code) => vm.runInContext(code, ctx);
run(require('./content.cjs')());
for (const f of [
  'shapes',
  'restoration',
  'living-rules',
  'wilds',
  'data',
  'ui',
  'learning',
  'lessons',
])
  vm.runInContext(fs.readFileSync(f + '.js', 'utf8'), ctx, { filename: f + '.js' });
run('S.settings.sound=false');
const lessons = run('LEGEND_LESSONS');
let state = run('S');
function reload() {
  state = run('S = JSON.parse(localStorage.getItem(SAVE_KEY))');
  assert(run('validSave(S)'), 'saved progress can reopen');
}
const ids = [
  'golem',
  'skeleton',
  'zombie',
  'spider',
  'witch',
  'brigand',
  'slime',
  'watcher',
  'wisp',
  'ray',
  'seahorse',
  'turtle',
  'mole',
  'phoenix',
  'dragon',
];
assert.deepEqual([...lessons.ids], ids);
assert.deepEqual([...run('legendSpecies')], ids);
assert.throws(() => lessons.create('constructor', 1, 0));
assert.throws(() => lessons.create('golem', 6, 0));
assert.throws(() => lessons.create('golem', 1, 3));
const get = (id) => document.getElementById(id);
function tap(b, why) {
  assert(b, why + ' absent');
  assert(!b.disabled, why + ' disabled');
  b.click();
}
const move = (i, why) =>
  tap(document.querySelector('[data-lmove="' + i + '"]'), why + ' move ' + i);
// Use a real enabled button for the wrong move, not just malformed input.
// The ordering games use the entire bank, so swap two legal cards instead.
function missesWithRealMoves(id, puzzle) {
  const a = puzzle.solution;
  if (id === 'mole' || id === 'phoenix') {
    return a.some((_, i) =>
      a.some((_, j) => {
        const swapped = [...a];
        [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
        return !puzzle.check(swapped);
      }),
    );
  }
  const choices = document.querySelectorAll('[data-lmove]:not(:disabled)');
  return [...choices].some((b) => {
    const token = Number(b.dataset.lmove);
    if (puzzle.toggle && a.includes(token)) return false;
    return !puzzle.check([...a.slice(0, -1), token]);
  });
}
const day = 86400000;
let wins = 0;
for (const id of ids) {
  const screens = new Set(),
    answers = new Set(),
    key = 'legend:' + id;
  assert.equal(ctx.skillTitle(key), ctx.lessonTitle(id));
  for (let level = 1; level <= 5; level++) {
    for (let v = 0; v < 3; v++) {
      const label = id + ' ' + level + '-' + v;
      const p = lessons.create(id, level, v),
        answer = p.solution;
      assert(p.check(answer), label + ' valid example');
      assert(!p.check(answer.slice(0, -1)), label + ' one move short');
      assert(!p.check([...answer, -999]), label + ' extra move');
      assert(!p.check([...answer.slice(0, -1), -999]), label + ' single erroneous move');
      assert(
        p.hints.length === 2 && new Set([...p.hints, p.explain]).size === 3,
        label + ' graded hints',
      );
      screens.add([p.story, p.orders, p.render([], p.memory)].join());
      answers.add((p.toggle ? [...answer].sort((a, b) => a - b) : answer).join());
      ctx.legendLesson(
        id,
        () => wins++,
        () => assert.fail('wrong callback'),
      );
      const s = state.legends.lessons[id];
      assert.equal(s.level, level, label + ' level');
      assert.equal(s.round % 3, v, label + ' variant');
      assert.equal(
        get('lessonPuzzle').innerHTML.includes('undefined'),
        false,
        label + ' initial view',
      );
      assert(get('lessonCheck').disabled, label + ' no empty attempt');
      if (p.memory) tap(get('lessonStart'), label + ' hide');
      for (const token of answer.slice(0, -1)) move(token, label);
      assert(missesWithRealMoves(id, p), label + ' rejects at least one legal near miss');
      move(answer.at(-1), label);
      tap(get('lessonCheck'), label + ' verify');
      assert(get('legendLesson').classList.contains('ls-solved'), label + ' through UI');
      const pStats = state.practice[key];
      assert.equal(pStats.level, s.level);
      assert.equal(pStats.next - pStats.last, [1, 2, 4, 7, 14][s.level - 1] * day);
      assert.equal(pStats.successes, s.round);
      assert.equal(pStats.errors, 0);
      assert.equal(s.solo, s.round);
      assert.equal(s.help, 0);
      assert.equal(saved.legends.lessons[id].round, s.round, label + ' saved');
      const old = wins;
      const next = get('lessonNext');
      next.click();
      next.click();
      assert.equal(wins, old + 1, 'Continue only once');
    }
  }
  assert.equal(screens.size, 15, id + ' distinct puzzles');
  assert.equal(answers.size, 15, id + ' distinct example actions');
}
assert.equal(wins, 225);
assert(run('validSave(S)'));
console.log(
  'PASS 225 distinct puzzles via actual modal buttons, solutions, near misses, 3 solo wins per level, review intervals and save checks',
);

const puzzle = (id, l = 1, v = 0) => lessons.create(id, l, v);
assert.match(puzzle('brigand').hints[0], /panier/);
assert(puzzle('brigand').check([1, 1, 1]), 'Other correct payments are valid');
assert(!puzzle('brigand', 5).check([20, 10, 2, 2, 1]), 'Minimum number required at level five');
assert(puzzle('witch', 2).check([3, 2, 2]), 'Order-independent ingredients');
assert(!puzzle('witch', 4).check([3, 3, 3, 3]), 'Right amount but not all fragrances');
assert(puzzle('skeleton').check([0, 5]), 'Different wall positions intercept both arrows');
assert(!puzzle('skeleton').check([0, 1]), 'Two walls on same beam');
assert(!puzzle('zombie').check([4]), 'End of path too far to light');
assert(puzzle('spider', 2).check([4, 1, 0, 3]), 'Reversed and rotated contour');
assert(!puzzle('spider', 2).check([0, 4, 1, 3]), 'Crossing thread');
assert(
  !puzzle('phoenix').check([-2, 3]),
  'Valid final temperature, invalid intermediate temperature',
);
for (let l = 1; l <= 5; l++)
  for (let v = 0; v < 3; v++) {
    const path = puzzle('wisp', l, v).solution;
    assert.equal(path.length, l + 1);
    let prev = 12;
    for (const [k, i] of puzzle('dragon', l, v).solution.entries()) {
      const next = prev + [-5, 1, 5, -1][i];
      assert.equal(next, path[k]);
      assert(next >= 0 && next < 25 && Math.abs((next % 5) - (prev % 5)) <= 1);
      prev = next;
    }
  }
console.log('PASS alternate solutions, wrong geometry, heat, light, money, mixture and paths');

const id = 'golem',
  key = 'legend:' + id;
let back = 0;
const earned = [];
const initialCoins = state.legends.coins;
const open = () =>
  ctx.legendLesson(
    id,
    () => wins++,
    () => back++,
    () => {
      earned.push(state.legends.lessons[id].round);
      state.legends.coins++;
    },
  );
open();
tap(get('lessonBack'), 'journal');
assert.equal(back, 1);
assert.equal(state.practice[key].attempts, 15);
open();
const p = puzzle(id, 5);
const fail = () => {
  move(p.solution[0], 'partial');
  tap(get('lessonCheck'), 'wrong');
  assert(get('lessonCheck').disabled, 'same attempt cannot be resubmitted');
  tap(get('lessonUndo'), 'undo');
};
fail();
assert(get('lessonFeedback').textContent.endsWith(p.hints[0]));
assert.equal(saved.legends.lessons[id].mistakes, 1);
tap(get('lessonBack'), 'journal after first error');
reload();
open();
fail();
assert(get('lessonFeedback').textContent.endsWith(p.hints[1]));
assert.equal(saved.legends.lessons[id].mistakes, 2);
fail();
assert(get('lessonFeedback').textContent.endsWith(p.explain));
assert.equal(saved.legends.lessons[id].mistakes, 2, 'adaptation count capped at two');
assert.equal(state.practice[key].errors, 3);
assert.equal(state.practice[key].next - state.practice[key].last, 600000);
assert.deepEqual(earned, [], 'no reward for errors or hints');
tap(get('lessonBack'), 'journal after multiple errors');
reload();
open();
for (const i of p.solution) move(i, 'after hints');
tap(get('lessonCheck'), 'verify');
assert.deepEqual(earned, [15], 'earned once before the round increments');
assert.equal(wins, 225, 'no navigation while reading feedback');
assert.equal(saved.legends.coins, initialCoins + 1, 'reward already saved before Continue');
assert.deepEqual(saved.legends.lessons[id], {
  round: 16,
  solo: 15,
  help: 1,
  level: 4,
  mistakes: 0,
  helped: false,
});
get('lessonCheck').click();
tap(get('lessonNext'), 'continue');
get('lessonNext').click();
assert.deepEqual(earned, [15], 'repeated checks and Continue cannot award again');
assert.equal(wins, 226);
assert.equal(state.practice[key].level, 4);
assert.equal(state.practice[key].next - state.practice[key].last, 600000);
open();
tap(get('lessonHint'), 'manual hint');
assert.equal(saved.legends.lessons[id].helped, true, 'manual hint immediately saved');
tap(get('lessonBack'), 'journal after a hint');
reload();
open();
for (const i of puzzle(id, 4, 1).solution) move(i, 'manual hint');
tap(get('lessonCheck'), 'verify');
assert.deepEqual(saved.legends.lessons[id], {
  round: 17,
  solo: 15,
  help: 2,
  level: 4,
  mistakes: 0,
  helped: false,
});
assert.equal(state.practice[key].errors, 3);
assert.equal(state.practice[key].next - state.practice[key].last, 600000);
reload();
open();
for (const i of puzzle(id, 4, 2).solution) move(i, 'solo after reload');
tap(get('lessonCheck'), 'verify');
assert.deepEqual(earned, [15, 16, 17]);
assert.equal(saved.legends.lessons[id].solo, 16, 'previous assistance cleared on success');
ctx.legendLesson('seahorse');
tap(get('lessonStart'), 'hide');
tap(get('lessonReplay'), 'review sequence');
assert.equal(saved.legends.lessons.seahorse.helped, true, 'memory replay saved');
assert(run('validSave(S)'));
console.log(
  'PASS saved reward before Continue, hints and mistakes across reloads, adaptive step back and ten-minute revisit',
);
