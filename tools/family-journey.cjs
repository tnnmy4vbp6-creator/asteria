// Follow a new family from the title through feedback and an offline reload.
// Only use visible touch controls. Do not set or inspect game state.
const { webkit, chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { version } = require('../package.json');
process.chdir(path.join(__dirname, '..'));
fs.mkdirSync('.qa', { recursive: true });
if (fs.existsSync('.qa/browsers'))
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= path.resolve('.qa/browsers');
const [engine = 'chrome', url = 'http://127.0.0.1:8767/jouer.html?v=' + version] =
  process.argv.slice(2);
const host = url.startsWith('https:') ? 'pages' : 'pc';

async function run() {
  const browser = engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const context = await browser.newContext({
      hasTouch: true, viewport: { width: 390, height: 695 },
      isMobile: true, deviceScaleFactor: 2, locale: 'fr-FR',
    });
    const page = await context.newPage();
    const errors = [];
    page.setDefaultTimeout(45000);
    page.on('pageerror', err => { errors.push(err.message); console.error(err.message); });
    page.on('console', message => {
      if (message.type() === 'error') console.error(message.text().slice(0, 200));
    });
    page.on('response', r => { if (r.status() >= 400) errors.push([r.status(), r.url()]); });
    const tap = selector => page.locator(selector).first().tap();
    const shot = id => page.screenshot({
      path: '.qa/famille-' + host + '-' + engine + '-' + id + '.jpg',
      quality: 92, scale: 'css',
    });
    const assertText = async (selector, re) =>
      assert.match(await page.locator(selector).first().innerText(), re);
    async function checkTitle() {
      await page.locator('#titleBook:visible, #startupError').first().waitFor({ state: 'visible' });
      if (await page.locator('#startupError').count()) {
        await shot('erreur');
        throw Error('Démarrage impossible. ' + await page.locator('#startupError').innerText());
      }
      assert((await page.locator('.edition').innerText()).includes(version));
    }
    async function readParent() {
      await assertText('#modalBody', /1 habitant aidé sur 25/);
      const row = page.locator('#modalBody tbody tr').filter({ hasText: 'Symétrie · Golem' }).first();
      const values = await row.locator('td').allTextContents();
      assert.deepEqual(values, ['0', '1', '1', '1/5']);
      return values;
    }

    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await checkTitle();
    await tap('#titleBook');
    await tap('[data-filter=people]');
    await tap('[data-entry=borin]');
    await tap('#findPerson');
    await page.locator('#worldName').waitFor({ state: 'visible' });
    await assertText('#worldName', /^Borin$/);
    await tap('#touchUse');
    await tap('#residentAction');
    await assertText('#modalBody h2', /golem/);

    // Copy the bottom stone to the wrong side, then move it one cell.
    for (const cell of [0, 1, 3]) await tap('[data-lmove="' + cell + '"]');
    await tap('#lessonCheck');
    await assertText('#lessonFeedback', /Essaie encore.*ligne/);
    await shot('indice');
    await tap('[data-lmove="3"]');
    await tap('[data-lmove="2"]');
    await tap('#lessonCheck');
    await assertText('#lessonFeedback', /Bravo.*distance/);
    await tap('#lessonNext');
    await assertText('#modalBody', /Le golem protège le village/);
    await tap('#lContinue');
    await tap('#pauseButton');
    await tap('#parentMenu');
    console.log(engine, 'aide du miroir, correction puis bilan', await readParent());
    await shot('parent');
    await tap('#modalClose');

    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 90000 });
    await context.setOffline(true);
    await page.reload();
    await checkTitle();
    await tap('#playButton');
    await tap('#pauseButton');
    await tap('#parentMenu');
    console.log(engine, 'après reprise hors connexion', await readParent());
    await tap('#modalClose');
    await tap('#minimap');
    await tap('[data-filter=people]');
    assert.equal(await page.locator('[data-entry=borin] i').first().textContent(), '★');
    await assertText('#modalBody .modal-head .eyebrow', /1 ÉTOILE SUR 15/);
    await shot('etoile');
    assert.deepEqual(errors, []);
    console.log('PASS famille', engine, url, 'tactile, indice, correction, bilan, étoile et reprise hors ligne');
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
