const assert = require('node:assert/strict'),
  fs = require('node:fs');
const { chromium, webkit } = require('playwright-core');
const [engine = 'chrome', url = 'http://localhost:8793/'] =
  process.argv.slice(2);
(async () => {
  fs.mkdirSync('.qa', { recursive: true });
  const browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({
          channel: process.env.CI ? undefined : 'chrome',
          args: ['--enable-unsafe-swiftshader'],
        });
  const ctx = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1024, height: 768 },
  });
  const p = await ctx.newPage(),
    errors = [];
  p.setDefaultTimeout(35000);
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.stack);
  });
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  const img = async (name) => {
    await p.waitForTimeout(235);
    await p.screenshot({
      path: '.qa/bay-' + engine + '-' + name + '.jpg',
      quality: 90,
    });
  };
  // Check composited pixels as well as WebGL. A surface can be rendered but invisible after rotation.
  const checkSurface = async (label) => {
    const { width, height } = p.viewportSize();
    const clip = {
      x: Math.floor(width * 0.24),
      y: Math.floor(height * 0.32),
      width: Math.floor(width * 0.2),
      height: Math.floor(height * 0.24),
    };
    const shot = await p.screenshot({ clip });
    const colors = await p.evaluate(async (png) => {
      const i = new Image();
      i.src = 'data:image/png;base64,' + png;
      await i.decode();
      const c = document.createElement('canvas');
      c.width = i.width;
      c.height = i.height;
      const g = c.getContext('2d');
      g.drawImage(i, 0, 0);
      const rgba = g.getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let j = 0; j < rgba.length; j += 4) {
        if (
          Math.abs(rgba[j] - 141) +
            Math.abs(rgba[j + 1] - 187) +
            Math.abs(rgba[j + 2] - 192) >
          40
        )
          count++;
      }
      return (count * 4) / rgba.length;
    }, shot.toString('base64'));
    assert(colors > 0.12, label + ' must show the terrain, ' + colors);
  };
  const tap = async (selector) => p.locator(selector).tap();
  const ready = async () => {
    await p.waitForSelector('#titleWild');
    await p.evaluate(() => {
      S.settings.sound = false;
      S.settings.music = false;
    });
  };
  const aim = async (x, y, z, yaw, pitch = 0) =>
    p.evaluate(
      ([x, y, z, yaw, pitch]) => {
        player.pos.set(x, y, z);
        player.yaw = yaw;
        player.pitch = pitch;
        player.velY = 0;
        stopInput();
        movePlayer(0);
        camera.updateMatrixWorld();
        updateHUD();
        updateTarget();
        return target;
      },
      [x, y, z, yaw, pitch],
    );
  const point = async (x, y, z) =>
    p.evaluate(
      (v) => {
        camera.updateMatrixWorld();
        const a = new THREE.Vector3(...v).project(camera);
        const x = Math.round(((a.x + 1) * innerWidth) / 2),
          y = Math.round(((1 - a.y) * innerHeight) / 2);
        const element = document.elementFromPoint(x, y);
        return {
          x,
          y,
          hit: getVoxelRay({ x, y }),
          surface: element?.tagName,
          item: element?.id,
        };
      },
      [x, y, z],
    );
  const hit = async (x, y, z, id) => {
    const at = await point(x, y, z);
    assert.equal(at.hit?.id, id, JSON.stringify(at));
    assert.equal(at.surface, 'CANVAS', JSON.stringify(at));
    await p.touchscreen.tap(at.x, at.y);
  };
  const travel = async (i) => {
    await tap('#atlasButton');
    await tap('[data-wild="' + i + '"]');
    await p.waitForFunction(() => !paused);
  };
  try {
    await p.goto(url);
    await ready();
    await img('title');
    await tap('#titleWild');
    await p.waitForFunction(
      () => !paused && nearObject?.name === 'Ilda' && world.dirty.size === 0,
    );
    assert(
      await p.evaluate(
        () =>
          !$('worldName').hidden &&
          parseFloat(getComputedStyle($('worldName')).fontSize) >= 20,
      ),
    );
    await img('arrival');
    await p.touchscreen.tap(512, 340);
    await p.waitForSelector('#bayRead');
    await img('brief');
    if (engine === 'chrome') {
      await tap('#bayRead');
      await p.waitForFunction(() => GamePlatform.audioStatus().speaking);
    }
    await tap('[data-wild="2"]');
    await p.waitForFunction(() => world.dirty.size === 0);
    await img('mine');
    const cdp = engine === 'chrome' ? await ctx.newCDPSession(p) : null;
    if (cdp) {
      const before = await p.evaluate(() => player.yaw);
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: 492, y: 350 }],
      });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 600, y: 340 }],
      });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      assert(
        await p.evaluate(
          (y) => Math.abs(player.yaw - y) > 0.1 && S.stats.mined === 0,
          before,
        ),
      );
    }
    // Position the camera in each aisle. Exercise the real aiming, dig and drop logic.
    for (const [id, n, angle] of [
      [247, 4, Math.PI / 2],
      [9, 2, -Math.PI / 2],
    ]) {
      for (let i = 0; i < n; i++) {
        const z = 106 + i,
          t = await aim(22.5, 5, z + 0.5, angle);
        assert.deepEqual([t?.id, t?.y, t?.z], [id, 6, z]);
        if (i === 0 && id === 247) {
          if (cdp) {
            const { x, y } = await point(20, 6.46, 106.78);
            await cdp.send('Input.dispatchTouchEvent', {
              type: 'touchStart',
              touchPoints: [{ x, y }],
            });
            await p.waitForFunction(() => crack?.visible);
            await p.waitForFunction(() => dragging?.dug);
            await p.waitForTimeout(500);
            await cdp.send('Input.dispatchTouchEvent', {
              type: 'touchEnd',
              touchPoints: [],
            });
          } else {
            const r = await p.locator('#touchMine').boundingBox();
            await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
            await p.mouse.down();
            await p.waitForFunction(() => S.inv.copperOre > 0);
            await p.mouse.up();
          }
          assert.equal(await p.evaluate(() => S.stats.mined), 1);
        } else await p.evaluate(() => mine(2));
        assert.equal(await p.evaluate((t) => world.get(t.x, t.y, t.z), t), 0);
      }
    }
    assert.deepEqual(
      await p.evaluate(() => [
        S.inv.copperOre,
        S.inv.coal,
        visualViewport.scale,
        getSelection().toString(),
      ]),
      [4, 2, 1, ''],
    );
    console.log(
      'PASS Ilda, map, gallery, actual ore drops, long press, no selection or zoom',
    );
    await tap('#atlasButton');
    await img('map');
    await tap('[data-wild="1"]');
    await p.waitForFunction(() => target?.id === 13 && !paused);
    await tap('#touchUse');
    await tap('#lotMore');
    await img('kiln');
    if (engine === 'chrome') {
      await tap('#readKiln');
      await p.waitForFunction(() => GamePlatform.audioStatus().speaking);
    }
    await tap('#fireKiln');
    assert.deepEqual(
      await p.evaluate(() => [S.inv.copperOre, S.inv.coal, S.inv.wire]),
      [0, 0, 8],
    );
    await tap('#kilnEquip');
    await travel(3);
    await hit(43.5, 5.48, 102, 249);
    assert(!(await p.evaluate(() => S.wilds.beacon)));
    for (const a of [44, 48, 45, 47, 46]) {
      await hit(a + 0.5, 5, 102.5, 32);
      assert.equal(await p.evaluate((a) => world.get(a, 5, 102), a), 248);
    }
    await p.waitForFunction(
      () =>
        S.wilds.beacon && exploration.beam.visible && world.dirty.size === 0,
    );
    assert.deepEqual(
      await p.evaluate(() => [
        S.inv.wire,
        S.practice['wild:power'].errors,
        S.practice['wild:power'].successes,
        S.inv.crystal,
      ]),
      [3, 1, 1, 3],
    );
    await img('lit');
    await p.evaluate(() => {
      target = getVoxelRay({ x: innerWidth / 2, y: innerHeight / 2 });
      if (target?.id !== 248)
        throw Error('centre misses wire ' + JSON.stringify(target));
      mine(2);
    });
    await p.waitForFunction(() => !exploration.beam.visible);
    await hit(46.5, 5, 102.5, 32);
    await p.waitForFunction(() => exploration.beam.visible);
    assert.deepEqual(
      await p.evaluate(() => [S.inv.wire, S.inv.crystal, validSave(S)]),
      [3, 3, true],
    );
    await p.evaluate(() => {
      player.pitch = 0.62;
      movePlayer(0);
      saveGame(false);
    });
    await p.waitForTimeout(400);
    await img('tower');
    console.log(
      'PASS camp furnace, insufficient circuit, five direct taps, rotary light, disconnect, repair and one-time reward',
    );
    if (engine === 'chrome') {
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await ctx.setOffline(true);
    }
    await p.reload();
    await ready();
    await tap('#titleWild');
    await p.waitForFunction(
      () =>
        S.wilds.beacon && exploration.beam.visible && world.dirty.size === 0,
    );
    assert.deepEqual(
      await p.evaluate(() => [
        world.get(19, 6, 106),
        S.inv.wire,
        world.get(46, 5, 102),
        validSave(S),
      ]),
      [0, 3, 248, true],
    );
    if (engine === 'chrome') await ctx.setOffline(false);
    console.log(
      'PASS reload with retained items and working lamp. Offline tested:',
      engine === 'chrome',
    );
    await tap('#boardBoat');
    await img('quay');
    await tap('#startBoat');
    for (const [stage, width, height] of [
      [0, 1024, 768],
      [1, 390, 720],
      [2, 844, 390],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(240);
      if (stage === 0 && engine === 'chrome') {
        await tap('#readMirror');
        await p.waitForFunction(() => GamePlatform.audioStatus().speaking);
      }
      await tap('#cargoHint');
      await tap('#testCargo');
      assert.equal(await p.evaluate(() => S.wilds.cargo), stage);
      const items = await p.evaluate(() => [...cargoMode.left].reverse());
      for (const [i, item] of items.entries()) {
        await tap('[data-cargo="' + item + '"]');
        await tap('#load-' + i);
      }
      await img('cargo' + stage);
      await tap('#testCargo');
      assert.equal(await p.evaluate(() => S.wilds.cargo), stage + 1);
      await tap('#nextBoat');
    }
    assert.deepEqual(
      await p.evaluate(() => [S.inv.plank, !!cargoMode, validSave(S)]),
      [12, false, true],
    );
    console.log(
      'PASS three mirrored loads in the rendered harbour with incorrect attempts and hints',
    );
    await p.setViewportSize({ width: 390, height: 720 });
    await travel(1);
    await p.waitForFunction(() => nearObject?.name === 'Ilda');
    await img('portrait');
    await checkSurface('Ilda');
    await tap('#touchUse');
    await img('story-phone');
    await tap('#modalClose');
    await tap('#bagButton');
    await tap('#manualCraft');
    const make = async (k, items) => {
      await p.selectOption('#workPlan', k);
      for (const [ingredient, slots] of Object.entries(items)) {
        await tap('[data-take="' + ingredient + '"]');
        for (const i of slots) await tap('[data-grid="' + i + '"]');
      }
      await tap('#assemble');
    };
    await make('plank', { wood: [4] });
    await make('stick', { plank: [2, 5] });
    assert.deepEqual(
      await p.evaluate(() => [S.inv.plank, S.inv.stick]),
      [14, 4],
    );
    await p.evaluate(() => give({ stone: 2 }));
    await make('hoe', { stone: [0, 1], stick: [4, 7] });
    await img('table');
    await tap('#takeTool');
    assert(
      await p.evaluate(() => S.hotbar[S.selected] === 'hoe' && S.inv.hoe === 1),
    );
    await p.evaluate(() => {
      S.time = 75;
    });
    const t = await aim(31.5, 5, 99.5, 0, -0.64);
    assert.equal(t?.id, 1, JSON.stringify(t));
    await tap('#touchUse');
    await tap('[data-sow="carrot"]');
    const key = [t.x, t.y, t.z].join(',');
    assert(await p.evaluate((k) => !!S.wilds.plots[k], key));
    const growth = await p.evaluate(
      ([t, k]) => {
        const q = S.wilds.plots[k];
        const a = q.age;
        farmTick(10);
        const dry = q.age - a;
        world.set(t.x, t.y + 3, t.z, 8, true);
        const b = q.age;
        farmTick(10);
        const covered = q.age - b;
        world.set(t.x, t.y + 3, t.z, 0, true);
        return [dry, covered];
      },
      [t, key],
    );
    assert.deepEqual(growth, [5, 0]);
    await tap('#touchUse');
    await p.evaluate(() => farmTick(70));
    await img('grown');
    await tap('#touchUse');
    assert.deepEqual(
      await p.evaluate(
        (k) => [S.inv.carrot, !!S.wilds.plots[k], S.stats.harvest],
        key,
      ),
      [4, false, 1],
    );
    await tap('#bagButton');
    await tap('#buildTab');
    await tap('#sortGear');
    await img('bag');
    await tap('[data-equip="carrot"]');
    await tap('[data-gear="7"]');
    assert(await p.evaluate(() => S.hotbar[7] === 'carrot'));
    if (cdp) {
      await tap('#bagButton');
      await tap('#buildTab');
      const from = await p.locator('[data-equip="pickaxe"] img').boundingBox();
      const to = await p.locator('[data-gear="1"]').boundingBox();
      const x = from.x + from.width / 2,
        y = from.y + from.height / 2;
      for (const [type, points] of [
        ['touchStart', [{ x, y }]],
        ['touchMove', [{ x: x + 14, y: y - 12 }]],
        ['touchMove', [{ x: to.x + 10, y: to.y + 20 }]],
        ['touchEnd', []],
      ]) {
        await cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: points,
        });
      }
      assert(await p.evaluate(() => S.hotbar[1] === 'pickaxe' && !paused));
    }
    console.log(
      'PASS workbench, shaped hoe, rain-free daylight, shaded plant, watering, harvest and inventory',
    );
    await tap('#atlasButton');
    await tap('#setWildMarker');
    await p.waitForFunction(() => !!S.wilds.marker && !paused);
    await p.evaluate(() => {
      S.time = 388;
      S.settings.peaceful = false;
      tickRoamers(0.1);
    });
    await p.waitForFunction(() =>
      exploration.roamers.some((a) => a.group.visible),
    );
    assert(
      await p.evaluate(() => {
        const a = exploration.roamers.find((a) => a.group.visible);
        repelWisp(a);
        const invisible = !a.group.visible && a.wait > 0;
        S.time = 75;
        S.settings.peaceful = true;
        tickRoamers(0.1);
        return invisible && exploration.roamers.every((a) => !a.group.visible);
      }),
    );
    await p.evaluate(() => {
      let ok = false;
      for (let a = -113; a >= -742 && !ok; a -= 27) {
        const c = wildColumn(a, 137, S.wilds.seed);
        if (c.h < 6 || c.type !== 1) continue;
        ok = wildArrive(a, c.h + 1, 137, 0, -0.15);
      }
      if (!ok) throw Error('Missing hillside');
    });
    await p.waitForFunction(
      () =>
        world.dirty.size === 0 &&
        exploration.herd?.some((a) => a?.group.visible),
    );
    await img('arrival-hills');
    const visible = await p.evaluate(() => {
      const gl = renderer.getContext();
      if (gl.isContextLost()) return 'context lost';
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      renderer.render(scene, camera);
      const pixels = new Uint8Array(4 * w);
      gl.readPixels(
        0,
        Math.floor(h * 0.38),
        w,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        pixels,
      );
      return [
        new Set(pixels.filter((v, i) => i % 4 === 0)).size,
        renderer.info.render.triangles,
      ];
    });
    assert(
      visible[0] > 8 && visible[1] > 2000,
      'rendered hillside ' + JSON.stringify(visible),
    );
    await p.waitForFunction(
      (counter) => frameCount >= counter + 12,
      await p.evaluate(() => frameCount),
    );
    await img('hills');
    await checkSurface('Prairie');
    const remote = await p.evaluate(() => {
      saveGame(false);
      return [
        Math.floor(player.pos.x),
        Math.floor(player.pos.z),
        S.wilds.marker,
      ];
    });
    await p.reload();
    await ready();
    await img('remote-menu');
    await tap('#titleWild');
    await p.waitForFunction(() => world.dirty.size === 0 && playing);
    assert.deepEqual(
      await p.evaluate(() => [
        Math.floor(player.pos.x),
        Math.floor(player.pos.z),
        S.wilds.marker,
      ]),
      remote,
    );
    assert(await p.evaluate(() => validSave(S) && S.wilds.cargo === 3));
    console.log('PASS night guards, herd, marker and save in a negative chunk');
    await tap('#pauseButton');
    await tap('#freeBuild');
    await p.waitForFunction(
      () => typeof profile !== 'undefined' && profile.mode === 'creative',
    );
    await ready();
    await tap('#titleWild');
    await tap('#flightToggle');
    await p.keyboard.down('Space');
    await p.waitForFunction(() => player.pos.y > 7);
    await p.keyboard.up('Space');
    await img('flight');
    assert(
      await p.evaluate(() => {
        const a = $('flyControls').getBoundingClientRect(),
          b = $('feedbackRail').getBoundingClientRect();
        return a.bottom <= b.top || a.right <= b.left;
      }),
    );
    await p.keyboard.down('Shift');
    await p.waitForFunction(() => player.pos.y < 6);
    await p.keyboard.up('Shift');
    await tap('#flightToggle');
    assert(
      await p.evaluate(
        () => S.creative && S.inv.lamp && !player.flying && validSave(S),
      ),
    );
    console.log('PASS creative profile, ascent and descent');
    // End of journey.
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log(
      await p
        .evaluate(() => [
          player.pos,
          player.yaw,
          player.pitch,
          nearObject?.name,
          target,
          S.inv,
          paused,
          $('modalBody').innerText.slice(0, 200),
        ])
        .catch(() => ''),
    );
    await img('error').catch(() => {});
    throw e;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
