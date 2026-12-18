// Run after npm run build, against the same server as test-wilds-browser.cjs.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright-core');
const [engine = 'chrome', url = 'http://127.0.0.1:8767/'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync('.qa', { recursive: true });
  const browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({
          channel: process.env.CI ? undefined : 'chrome',
          args: ['--enable-unsafe-swiftshader'],
        });
  try {
    const page = await browser.newPage({
      viewport: { width: 1024, height: 768 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (err) => {
      errors.push(err.message);
      console.error(err.stack);
    });
    page.setDefaultTimeout(18000);
    await page.goto(url);
    const tap = (selector) => page.locator(selector).tap();
    await page.waitForSelector('#playButton');
    await page.evaluate(() => {
      S.settings.sound = false;
      S.settings.music = false;
    });
    await tap('#playButton');
    const ids = await page.evaluate(() => LEGEND_LESSONS.ids);
    assert.equal(ids.length, 15);
    async function open(id, level = 1, v = 0) {
      return page.evaluate(
        ({ id, level, v }) => {
          const count = (level - 1) * 3 + v;
          S.legends.lessons[id] = { round: count, level, solo: count, help: 0 };
          legendLesson(id, closeModal, closeModal);
          return LEGEND_LESSONS.create(id, level, v).solution;
        },
        { id, level, v },
      );
    }
    const screen = (id) => page.screenshot({ path: '.qa/lessons-' + engine + '-' + id + '.png' });
    const move = (i) => tap('[data-lmove="' + i + '"]');
    for (const id of ids) {
      const answer = await open(id, 5, 2);
      if (id === 'seahorse') await tap('#lessonStart');
      if (['golem', 'dragon', 'turtle'].includes(id)) await screen('tablet-' + id);
      if (id === 'dragon') {
        const spoken = await page.evaluate(() => {
          const calls = [];
          const real = speak;
          speak = (text, lang) => calls.push([text, lang]);
          try {
            $('lessonRead').click();
            $('lessonEnglish').click();
            $('lessonEnglish').click();
          } finally {
            speak = real;
          }
          return calls;
        });
        assert.deepEqual(
          spoken.map(([, lang]) => lang),
          ['fr-FR', 'en-GB', 'en-GB'],
        );
        assert.deepEqual(spoken[1], spoken[2]);
      }
      for (const token of answer) await move(token);
      await tap('#lessonCheck');
      await page.waitForSelector('#lessonNext');
      await tap('#lessonNext');
      assert(
        await page.evaluate(
          (id) =>
            validSave(S) &&
            S.legends.lessons[id].round === 15 &&
            S.practice['legend:' + id].successes === 1,
          id,
        ),
        id + ' valid save',
      );
    }
    console.log(
      'PASS ' +
        engine +
        ' tablet touch play, all 15 level-five missions, replay languages and save validation',
    );
    await page.setViewportSize({ width: 390, height: 700 });
    const answer = await open('golem');
    await move(answer[0]);
    await tap('#lessonCheck');
    await tap('#lessonHint');
    await screen('phone-hint');
    await tap('#lessonReset');
    for (const token of answer) await move(token);
    await tap('#lessonCheck');
    await tap('#lessonNext');
    assert(
      await page.evaluate(
        () => S.legends.lessons.golem.help === 1 && S.practice['legend:golem'].errors === 1,
      ),
    );
    await open('dragon', 5, 0);
    await screen('phone-dragon');
    await tap('#lessonBack');
    await page.waitForSelector('#modal.hidden', { state: 'attached' });
    for (const [width, height] of [
      [320, 568],
      [390, 700],
      [740, 390],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height });
      const issues = await page.evaluate(() => {
        const issues = [];
        for (const id of LEGEND_LESSONS.ids) {
          S.legends.lessons[id] = { round: 14, solo: 14, help: 0, level: 5 };
          legendLesson(id, closeModal, closeModal);
          $('lessonStart')?.click();
          const stage = $('lessonPuzzle'),
            body = $('modalBody');
          if (body.scrollWidth > body.clientWidth + 1 || stage.scrollWidth > stage.clientWidth + 1)
            issues.push([id, 'horizontal overflow', stage.scrollWidth, stage.clientWidth]);
          for (const b of stage.querySelectorAll('button:not(:disabled)')) {
            const r = b.getBoundingClientRect();
            if (r.width < 36 || r.height < 36) issues.push([id, 'small', r.width, r.height]);
          }
        }
        closeModal();
        return issues;
      });
      assert.deepEqual(issues, [], width + 'px ' + JSON.stringify(issues));
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS ' + engine + ' hints, undo, journal, phone portrait and landscape, tablet layouts',
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
