const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, webkit } = require('playwright-core');
const [engine = 'chrome', url = 'http://localhost:8775/'] = process.argv.slice(2);
async function run() {
  const browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({
          channel: 'chrome',
          args: ['--enable-unsafe-swiftshader'],
        });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 720 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('pageerror', console.error);
    page.setDefaultTimeout(30_000);
    const tap = (id) => page.locator(id).tap({ force: engine === 'webkit' });
    const capture = (name) =>
      page.screenshot({
        path: '.qa/ember-' + name + '-' + engine + '.jpg',
        animations: 'disabled',
      });
    await page.goto(url);
    await page.locator('#titleEmber').tap({ force: engine === 'webkit' });
    await page.locator('#enterEmber').tap({ force: engine === 'webkit' });
    await page.waitForFunction(() => ember && world.dirty.size === 0);
    fs.mkdirSync('.qa', { recursive: true });
    await page.screenshot({ path: '.qa/ember-entry-' + engine + '.jpg' });
    assert.equal(await page.evaluate(() => validSave(S)), true);
    const village = await page.evaluate(() => ({
      data: Array.from(emberVillage.world.data),
      edits: JSON.stringify(S.edits),
      player: JSON.stringify(S.player),
    }));
    async function face(id) {
      await page.evaluate((id) => {
        const o = interactive.find((o) => o.kind === 'ember' && o.id === id);
        const offset = [
          [0, 2.2],
          [2.2, 0],
          [0, -2.2],
          [-2.2, 0],
        ].find(([dx, dz]) => !collision(o.pos.x + dx, 6, o.pos.z + dz));
        if (!offset) throw Error('No reachable side of ' + id);
        player.pos.copy(o.pos);
        player.pos.x += offset[0];
        player.pos.z += offset[1];
        player.velY = 0;
        player.yaw = Math.atan2(offset[0], offset[1]);
        player.pitch = 0;
        movePlayer(0);
        camera.updateMatrixWorld();
        updateTarget();
        if (nearObject !== o) throw Error('Wrong interaction ' + id + ': ' + nearObject?.id);
      }, id);
    }
    const hand = () => page.locator('#touchUse').tap({ force: engine === 'webkit' });
    async function number(n) {
      await page.locator('#numberInput').fill(String(n));
      await page.locator('#numberForm button').tap({ force: engine === 'webkit' });
    }
    await face('bridge');
    await hand();
    await number(9);
    assert.equal(await page.evaluate(() => S.ember.bridge), 0);
    await number(18);
    await page.locator('#nextChallenge').tap({ force: engine === 'webkit' });
    for (let i = 0; i < 3; i++)
      await page.locator('#emberRow').tap({ force: engine === 'webkit' });
    // Close halfway, reload and finish the same construction without duplicate rewards.
    await page.locator('#modalClose').tap({ force: engine === 'webkit' });
    await page.reload();
    await page.locator('#playButton').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.bridge), 3);
    await face('bridge');
    await hand();
    for (let i = 0; i < 3; i++)
      await page.locator('#emberRow').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.bridge), 6);
    assert(
      await page.evaluate(() => {
        player.pos.set(36.5, 6, 55.5);
        player.yaw = 0;
        keys.w = true;
        for (let i = 0; i < 120; i++) movePlayer(0.025);
        keys.w = false;
        return player.pos.z < 48 && player.pos.y >= 5.9;
      }),
      'bridge must be physically walkable',
    );
    await face('forge');
    await hand();
    await page.locator('[data-valve="1"]').tap({ force: engine === 'webkit' });
    await page.locator('#emberCool').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.cooled), false);
    await page.locator('[data-valve="1"]').tap({ force: engine === 'webkit' });
    await page.locator('[data-valve="0"]').tap({ force: engine === 'webkit' });
    await page.locator('[data-valve="2"]').tap({ force: engine === 'webkit' });
    await page.locator('#emberCool').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.cooled), true);
    await face('south');
    await hand();
    assert.equal(await page.evaluate(() => S.ember.route), 0);
    for (const id of ['north', 'east', 'west']) {
      await face(id);
      await hand();
    }
    assert.equal(await page.evaluate(() => S.ember.route), 3);
    const directions = await page.evaluate(() => S.practice['ember:route']);
    assert.equal(await page.evaluate(() => world.get(38, 6, 29)), 0);
    assert(
      await page.evaluate(() => {
        player.pos.set(38.5, 6, 31.5);
        player.yaw = 0;
        keys.w = true;
        for (let i = 0; i < 55; i++) movePlayer(0.025);
        keys.w = false;
        return player.pos.z < 29 && player.pos.y >= 5.9;
      }),
      'gate must be physically walkable',
    );
    assert(
      await page.evaluate(() => {
        S.ember.assisted = false;
        S.health = 100;
        player.pos.set(38.5, 6, 25.5);
        ember.bossTime = 1;
        ember.cycle = -1;
        animateEmber(0);
        ember.bossTime = 3;
        animateEmber(0);
        const damage = S.health === 82;
        S.health = 100;
        ember.bossTime = 13;
        ember.cycle = -1;
        animateEmber(0);
        player.pos.x += 4;
        ember.bossTime = 15;
        animateEmber(0);
        const dodge = S.health === 100;
        S.ember.assisted = true;
        ember.bossTime = 25;
        ember.cycle = -1;
        animateEmber(0);
        ember.bossTime = 27;
        animateEmber(0);
        return damage && dodge && S.health === 100;
      }),
      'telegraphed damage, dodge and assisted mode',
    );
    // Build with the ordinary placement control. Realm edits must not enter the village log.
    await page.evaluate(() => {
      player.pos.set(30.5, 6, 44.5);
      give({ stone: 2 });
      S.selected = 3;
      S.hotbar[3] = 'stone';
      target = { id: 18, x: 31, y: 5, z: 44, prev: { x: 31, y: 6, z: 44 } };
      placeBlock();
      if (world.get(31, 6, 44) !== 3) throw Error('Construction failed');
    });
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => {
        emberCheckpoint();
        updateTarget();
      });
      await hand();
      await page.waitForSelector('#dragonTask');
      await page.waitForFunction(
        () => document.querySelector('#modalBody').scrollWidth <= innerWidth,
      );
      await capture('task-' + i);
      assert.equal(await page.evaluate(() => S.legends.seen.includes('dragon')), true);
      if (i === 0) {
        await tap('[data-wall="2"]');
        await tap('#dragonCheck');
        assert.equal(await page.evaluate(() => S.ember.charged), false);
        await tap('[data-wall="2"]');
        await tap('[data-wall="0"]');
        await tap('[data-wall="1"]');
        await page.waitForFunction(() => ember.lanes[1].wall.visible);
        await capture('walls');
        await tap('#dragonCheck');
      } else if (i === 1) {
        await tap('#dragonCheck');
        await tap('[data-prism="1"]');
        assert.equal(await page.evaluate(() => S.ember.charged), false);
        for (const j of [0, 1, 2]) await tap('[data-prism="' + j + '"]');
        assert.deepEqual(await page.evaluate(() => S.practice['ember:route']), directions);
        assert(
          await page.evaluate(() => {
            const colors = S.practice['ember:colors'];
            return (
              colors.errors === 1 &&
              colors.successes === 1 &&
              S.journal.includes('ember:colors') &&
              S.notes['ember:colors'].includes('yellow')
            );
          }),
          'colour instructions have a separate journal and learning history',
        );
      } else {
        await tap('[data-feed="0"]');
        await tap('#dragonCheck');
        assert.equal(await page.evaluate(() => S.ember.charged), false);
        await tap('[data-take="0"]');
        for (const j of [0, 1, 2, 0, 1, 2]) await tap('[data-feed="' + j + '"]');
        await page.waitForFunction(() =>
          ember.lanes.every((l) => l.feed.filter((c) => c.visible).length === 2),
        );
        await capture('nests');
        await tap('#dragonCheck');
        await tap('[data-word="2"]');
        await tap('[data-word="1"]');
        assert.equal(await page.evaluate(() => S.ember.charged), false);
        for (const j of [3, 0]) await tap('[data-word="' + j + '"]');
      }
      await tap('#dragonResume');
      assert.equal(await page.evaluate(() => S.ember.charged), true);
      if (i === 0)
        assert(
          await page.evaluate(() => {
            player.pos.set(38.5, 6, 25.5);
            player.pitch = -1;
            movePlayer(0);
            ember.bossTime = 1;
            emberShoot();
            const shield = S.ember.hits === 0 && S.ember.charged;
            ember.bossTime = 5;
            emberShoot();
            return shield && S.ember.hits === 0 && S.ember.charged;
          }),
          'closed shield and missed aim must not consume a charge',
        );
      if (i === 0) {
        await page.reload();
        await page.locator('#playButton').tap({ force: engine === 'webkit' });
        assert.equal(await page.evaluate(() => S.ember.charged), true);
        assert.equal(await page.evaluate(() => world.get(31, 6, 44)), 3);
        assert(
          await page.evaluate(() => {
            S.ember.assisted = false;
            S.health = 100;
            ember.bossTime = 0;
            ember.cycle = -1;
            animateEmber(0);
            ember.bossTime = 3;
            animateEmber(0);
            S.ember.assisted = true;
            return S.health === 100 && ember.lanes[1].wall.visible;
          }),
          'physical defence protects at the checkpoint after reload',
        );
      }
      await page.evaluate(() => {
        player.pos.set(38.5, 6, 25.5);
        player.velY = 0;
        ember.bossTime = 5;
        animateEmber(1);
        movePlayer(0);
        const v = ember.dragon.position.clone().sub(camera.position);
        player.yaw = Math.atan2(-v.x, -v.z);
        player.pitch = Math.atan2(v.y, Math.hypot(v.x, v.z));
        movePlayer(0);
        camera.updateMatrixWorld();
        updateTarget();
      });
      if (i === 0) {
        await page.waitForFunction(() => world.dirty.size === 0);
        await page.screenshot({ path: '.qa/ember-dragon-' + engine + '.jpg' });
      }
      assert.equal(
        await page.evaluate(() => ember.rig.locks.filter((l) => l.lock.visible).length),
        3 - i,
      );
      await hand();
      if ((await page.evaluate(() => S.ember.hits)) !== i + 1)
        console.log(
          await page.evaluate(() => ({
            stage: S.ember,
            phase: ember.bossTime,
            near: nearObject?.id,
            pitch: player.pitch,
            toast: $('toasts').textContent,
            paused,
          })),
        );
      assert.equal(
        await page.evaluate(() => S.ember.hits),
        i + 1,
        'a charged aimed ray breaks one seal',
      );
    }
    assert.equal(await page.evaluate(() => validSave(S)), true);
    const xp = await page.evaluate(() => S.xp);
    await page.locator('#emberStay').tap({ force: engine === 'webkit' });
    await hand();
    await page.locator('#emberStay').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.xp), xp, 'victory cannot pay twice');
    assert(
      await page.evaluate(() =>
        ['science', 'route', 'colors', 'grammar', 'problem'].every((k) => {
          const stats = S.practice['ember:' + k];
          return stats.errors > 0 && stats.successes > 0;
        }),
      ),
    );
    await hand();
    await tap('#dragonRide');
    await page.waitForFunction(() => dragonMounted() && player.pos.y > 18);
    assert(await page.evaluate(() => !S.creative && ember.rig.rider.visible));
    await capture('flight');
    const before = await page.evaluate(() => S.inv.emerald || 0);
    // Keep an actual keyboard key held while advancing physics deterministically.
    await page.keyboard.down('ArrowUp');
    await page.evaluate(() => {
      for (let i = 0; i < 80; i++) movePlayer(0.032);
    });
    await page.keyboard.up('ArrowUp');
    assert.deepEqual(await page.evaluate(() => S.legends.treasures), ['forge']);
    assert.equal(await page.evaluate(() => S.inv.emerald), before + 2);
    const heading = await page.evaluate(() => player.yaw);
    await page.keyboard.down('ArrowLeft');
    await page.evaluate(() => movePlayer(0.03));
    await page.keyboard.up('ArrowLeft');
    assert((await page.evaluate(() => player.yaw)) > heading);
    await tap('#dragonLand');
    await page.evaluate(() => {
      for (let i = 0; i < 280 && dragonMounted(); i++) movePlayer(0.032);
    });
    assert(
      await page.evaluate(
        () => !dragonMounted() && Math.abs(player.pos.y - 6) < 0.04 && hand.visible,
      ),
    );
    await tap('#questButton');
    await tap('#dragonRide');
    await page.waitForFunction(() => player.pos.y > 18);
    if (engine === 'chrome') {
      const session = await page.context().newCDPSession(page);
      const touch = (type, ...touchPoints) =>
        session.send('Input.dispatchTouchEvent', { type, touchPoints });
      const center = async (id) => {
        const { x, y, width, height } = await page.locator(id).boundingBox();
        return { x: x + width / 2, y: y + height / 2 };
      };
      const stick = await center('#joystick'),
        up = await center('#dragonUp');
      await touch('touchStart', stick);
      await touch('touchMove', { x: stick.x, y: stick.y - 51 });
      await page.waitForFunction(() => stickInput.y < -0.8);
      await page.evaluate(() => {
        for (let i = 0; i < 95; i++) movePlayer(0.032);
      });
      await touch('touchEnd');
      assert(await page.evaluate(() => player.pos.z >= 36));
      await touch('touchStart', up);
      await page.waitForFunction(() => keys[' '] && ember.flight.height > 19);
      await touch('touchEnd');
      await page.waitForFunction(() => !keys[' ']);
    } else {
      await page.keyboard.down('ArrowUp');
      await page.evaluate(() => {
        for (let i = 0; i < 80; i++) movePlayer(0.032);
      });
      await page.keyboard.up('ArrowUp');
    }
    assert.equal(
      await page.evaluate(() => S.inv.emerald),
      before + 2,
      'no duplicate treasure',
    );
    await page.reload();
    await tap('#playButton');
    assert(
      await page.evaluate(
        () =>
          !dragonMounted() &&
          Math.abs(player.pos.y - 6) < 0.04 &&
          S.legends.treasures.includes('forge'),
      ),
    );
    await hand();
    await tap('#dragonRide');
    await tap('#questButton');
    await tap('#emberHome');
    assert(await page.evaluate(() => !dragonMounted() && !$('dragonFlight') && hand.visible));
    assert.deepEqual(
      await page.evaluate(() => ({
        data: Array.from(world.data),
        edits: JSON.stringify(S.edits),
        player: JSON.stringify(S.player),
      })),
      village,
      'village must be unchanged after the expedition',
    );
    // Old saves still load. Completed expeditions survive a reload and a new crossing.
    await page.reload();
    await page.locator('#titleEmber').tap({ force: engine === 'webkit' });
    await page.locator('#enterEmber').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.hits), 3);
    assert.equal(await page.evaluate(() => world.get(31, 6, 44)), 3);
    // Load the same completed adventure as a pre-4.0 export. Auralis is
    // already free, but there is no record of a flight or a sky chest yet.
    // Build a high tower directly under the first chest before the reload.
    await page.evaluate(() => {
      for (let y = 6; y <= 25; y++) world.set(38, y, 39, 3, true);
      saveGame(false);
      const old = JSON.parse(localStorage.getItem(SAVE_KEY));
      delete old.legends;
      delete old.practice['ember:colors'];
      delete old.notes['ember:colors'];
      old.journal = old.journal.filter((id) => id !== 'ember:colors');
      replacingSave = true;
      localStorage.setItem(SAVE_KEY, JSON.stringify(old));
    });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.context().setOffline(true);
    await page.reload();
    await page.locator('#playButton').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.hits), 3, 'realm resumes offline');
    assert.deepEqual(await page.evaluate(() => S.legends.treasures), []);
    await hand();
    await tap('#dragonRide');
    assert(await page.evaluate(() => dragonMounted() && S.legends.seen.includes('dragon')));
    await page.waitForFunction(() => player.pos.y > 18);
    assert(
      await page.evaluate(
        () =>
          world.get(38, 25, 39) === 3 &&
          ember.caches[0].anchor.position.y === 30 &&
          $('dragonCompass').textContent.includes('Monte'),
      ),
      'the chest and compass both follow the player-built tower',
    );
    for (const [width, height] of [
      [320, 568],
      [844, 390],
      [390, 720],
    ]) {
      await page.setViewportSize({ width, height });
      assert(
        await page.evaluate(() => {
          const controls = [
            'dragonUp',
            'dragonDown',
            'dragonLand',
            'joystick',
            'dragonCompass',
          ].map($);
          const bounds = controls.map((el) => el.getBoundingClientRect());
          return bounds.every(
            (b, i) =>
              b.left >= 0 &&
              b.top >= 0 &&
              b.bottom <= innerHeight &&
              b.right <= innerWidth &&
              (i >= 3 ||
                (b.height >= 44 && controls[i].scrollWidth <= controls[i].clientWidth)) &&
              bounds
                .slice(i + 1)
                .every(
                  (r) =>
                    r.left >= b.right ||
                    r.right <= b.left ||
                    r.top >= b.bottom ||
                    r.bottom <= b.top,
                ),
          );
        }),
        'legible flight controls at ' + width + ' × ' + height,
      );
    }
    await capture('tower');
    const startingEmeralds = await page.evaluate(() => S.inv.emerald);
    // Fly the whole route with turn and forward inputs, without repositioning
    // the player or overriding the normal height and pickup calculations.
    for (const id of ['forge', 'portail', 'aiguille']) {
      assert(
        await page.evaluate((id) => {
          const target = ember.caches.find((c) => c.site.id === id).anchor.position;
          for (let i = 0; i < 270 && !S.legends.treasures.includes(id); i++) {
            const diff = dragonHeading(
              Math.atan2(player.pos.x - target.x, player.pos.z - target.z) - player.yaw,
            );
            keys.arrowleft = diff > 0.03;
            keys.arrowright = diff < -0.03;
            keys.arrowup = Math.abs(diff) < 0.15;
            movePlayer(0.032);
          }
          keys.arrowup = keys.arrowleft = keys.arrowright = false;
          return S.legends.treasures.includes(id) && player.pos.distanceTo(target) < 4.4;
        }, id),
        'sky chest reachable in flight: ' + id,
      );
    }
    assert.equal(await page.evaluate(() => S.inv.emerald), startingEmeralds + 6);
    assert.deepEqual(
      await page.evaluate(() => JSON.parse(localStorage.getItem(SAVE_KEY)).legends.treasures),
      ['forge', 'portail', 'aiguille'],
    );
    assert.equal(
      await page.locator('#dragonCompass').textContent(),
      'Tous les coffres sont ouverts !',
    );
    await page.keyboard.press('e');
    await page.evaluate(() => {
      for (let i = 0; i < 280 && dragonMounted(); i++) movePlayer(0.032);
    });
    assert(await page.evaluate(() => !dragonMounted() && validSave(S)));
    assert.equal(
      await page.evaluate(() => S.xp),
      xp,
      'old victory reopens the mount without replaying rewards',
    );
    await page.context().setOffline(false);
    await face('return');
    await hand();
    assert.equal(await page.evaluate(() => ember === null), true, 'physical return portal');
    await page.locator('#questButton').tap({ force: engine === 'webkit' });
    await page.locator('#questEmber').tap({ force: engine === 'webkit' });
    await page.locator('#enterEmber').tap({ force: engine === 'webkit' });
    assert.equal(await page.evaluate(() => S.ember.hits), 3);
    const exported = await page.evaluate(() => JSON.stringify(S));
    assert.equal(
      await page.evaluate((raw) => {
        const s = JSON.parse(raw);
        delete s.ember;
        return validSave(s);
      }, exported),
      true,
    );
    assert.equal(
      await page.evaluate((raw) => {
        const s = JSON.parse(raw);
        s.ember.hits = 99;
        return validSave(s);
      }, exported),
      false,
    );
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator('#questButton').tap({ force: engine === 'webkit' });
    await page.screenshot({
      path: '.qa/ember-journal-landscape-' + engine + '.jpg',
      animations: 'disabled',
    });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      engine +
        ': portal, physical bridge/gate, errors and learning, three live arena tasks, flight, landing and sky chests, construction, reload, rewards, village integrity and mobile layout PASS',
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
