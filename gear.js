// Original in-world instruments, miniature inventory renders and workbench.
function paintTools(ctx) {
  for (let id = 39; id <= 45; id++)
    for (let f = 0; f < 3; f++) {
      const tile = (id - 1) * 3 + f,
        tx = (tile % 16) * 16,
        ty = Math.floor(tile / 16) * 16;
      const rect = (x, y, w, h, t) => {
        ctx.fillStyle = t;
        ctx.fillRect(tx + x, ty + y, w, h);
      };
      rect(0, 0, 16, 16, id === 39 ? '#79817f' : '#293e47');
      for (let i = 0; i < 80; i++)
        rect(
          Math.floor(rand(i, 5) * 15),
          Math.floor(rand(i, 9) * 15),
          2,
          1,
          i % 2 ? '#ffffff19' : '#10242c22',
        );
      if (id === 39) {
        for (const [x, y] of [
          [2, 4],
          [5, 2],
          [9, 9],
          [3, 12],
          [12, 4],
          [6, 8],
        ]) {
          rect(x - 1, y - 1, 4, 4, '#644739');
          rect(x, y, 3, 3, '#da8043');
          rect(x, y, 2, 1, '#ffd392');
          rect(x + 2, y + 2, 1, 1, '#5aa998');
        }
      } else {
        const gold = id === 44 ? '#ffe76e' : '#bf692e';
        for (const i of [1, 13])
          for (const j of [1, 13]) rect(i, j, 2, 2, '#ac9b78');
        if ([40, 44].includes(id)) {
          rect(0, 5, 16, 6, '#642f1c');
          rect(5, 0, 6, 16, '#642f1c');
          rect(0, 6, 16, 4, gold);
          rect(6, 0, 4, 16, gold);
          rect(0, 6, 16, 1, '#ffb26b');
          rect(6, 0, 1, 16, '#ffb26b');
          rect(5, 5, 6, 6, '#df9952');
          rect(6, 6, 4, 4, id === 44 ? '#fffbd0' : '#80472f');
        } else if (id === 41 || id === 43) {
          rect(3, 3, 10, 10, '#7c6136');
          rect(4, 4, 8, 8, '#1d3139');
          rect(6, id === 41 ? 7 : 4, 4, 5, id === 41 ? '#d45637' : '#73ed9c');
          rect(5, id === 41 ? 10 : 4, 6, 2, '#ffc675');
        } else {
          rect(2, 2, 12, 12, id === 45 ? '#ffcd68' : '#687570');
          rect(3, 3, 10, 10, id === 45 ? '#ffed97' : '#36566b');
          rect(6, 3, 4, 10, id === 45 ? '#fff9d1' : '#609ba0');
          rect(3, 6, 10, 4, id === 45 ? '#fff9d1' : '#609ba0');
        }
      }
    }
}
const gearIcons = new Map();
function pixelIcon(k) {
  if (k === 'pickaxe')
    k =
      ['hand', 'woodpick', 'stonepick', 'ironpick', 'crystalpick'][S.tool] ||
      'hand';
  const sprite = {
    axe: 'tool_stoneaxe',
    shovel: 'tool_stoneshovel',
    woodpick: 'tool_woodpick',
    stonepick: 'tool_stonepick',
    ironpick: 'tool_steelpick',
    stick: 'stick',
    copperOre: 'copper_lump',
    ironOre: 'iron_lump',
    coal: 'coal_lump',
    iron: 'steel_ingot',
    gold: 'gold_ingot',
    goldOre: 'gold_lump',
    clay: 'clay_lump',
  }[k];
  if (sprite)
    return (
      '<img alt="" class="voxel-icon" draggable="false" src="./assets/textures/' +
      sprite +
      '.png">'
    );
  let id = PLACE[k] || { crystal: 11 }[k];
  if (gearIcons.has(k)) return gearIcons.get(k);
  if (!atlas?.image) return '';
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (id && id !== 21) {
    const face = (f, m, shade) => {
      const tile = ((BLOCKS[id].texture || id) - 1) * 3 + f;
      g.save();
      g.setTransform(...m);
      g.drawImage(
        atlas.image,
        (tile % 16) * 16,
        Math.floor(tile / 16) * 16,
        16,
        16,
        0,
        0,
        16,
        16,
      );
      if (shade) {
        g.fillStyle = 'rgba(12,21,24,' + shade + ')';
        g.fillRect(0, 0, 16, 16);
      }
      g.restore();
    };
    face(1, [1.625, 0.86, 0, 1.9, 6, 18], 0.07);
    face(1, [1.625, -0.86, 0, 1.9, 32, 31.76], 0.3);
    face(0, [1.625, 0.86, -1.625, 0.86, 32, 4.24], 0);
  } else {
    g.scale(4, 4);
    const rect = (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    if (k === 'hand') {
      rect(4, 7, 8, 7, '#724634');
      rect(4, 5, 7, 7, '#d99964');
      rect(5, 3, 6, 5, '#ffcc91');
      rect(3, 6, 2, 4, '#e5a56d');
      rect(4, 12, 8, 3, '#50a18f');
    } else if (k === 'apple' || k === 'carrot' || k === 'bread') {
      if (k === 'apple') {
        rect(3, 6, 10, 7, '#a3312c');
        rect(4, 5, 8, 9, '#db4433');
        rect(5, 5, 5, 7, '#ff7041');
        rect(5, 6, 2, 2, '#ffe0a2');
        rect(7, 2, 1, 3, '#78442d');
        rect(8, 2, 4, 2, '#92d55d');
      } else if (k === 'bread') {
        rect(2, 7, 12, 5, '#af5a27');
        rect(3, 5, 10, 6, '#eea345');
        rect(4, 4, 8, 3, '#ffce79');
        for (let i = 0; i < 3; i++) rect(5 + i * 3, 5, 1, 3, '#bf7237');
      } else {
        for (let i = 0; i < 8; i++)
          rect(3 + i, 12 - i, 1 + Math.floor(i / 2), 2, '#fa842d');
        rect(11, 2, 2, 4, '#98ba4a');
        rect(13, 3, 2, 2, '#66983a');
      }
    } else if (k === 'torch') {
      rect(6, 6, 3, 9, '#713e26');
      rect(6, 8, 1, 6, '#ce914a');
      rect(5, 4, 5, 4, '#f77c2a');
      rect(6, 2, 3, 5, '#ffd25c');
      rect(7, 1, 1, 5, '#ffffc0');
    } else if (
      [
        'woodpick',
        'stonepick',
        'ironpick',
        'crystalpick',
        'axe',
        'hoe',
        'shovel',
        'stick',
      ].includes(k)
    ) {
      const steel =
        {
          woodpick: '#c6894b',
          stonepick: '#a5b3b0',
          ironpick: '#ebf2ed',
          crystalpick: '#76f5ec',
        }[k] || '#b7c8c0';
      for (let i = 0; i < 10; i++) {
        rect(2 + i, 12 - i, 2, 2, '#603923');
        rect(2 + i, 12 - i, 1, 1, '#dc9d54');
      }
      if (k === 'axe') {
        rect(5, 2, 7, 5, steel);
        rect(4, 3, 3, 5, '#e5eeeb');
        rect(6, 6, 3, 2, '#7d938d');
      } else if (k === 'shovel') {
        rect(9, 2, 5, 5, steel);
        rect(10, 2, 4, 1, '#fff');
      } else if (k !== 'stick') {
        for (const [x, y] of [
          [4, 2],
          [6, 2],
          [8, 3],
          [10, 4],
          [11, 5],
          ...(k !== 'hoe'
            ? [
                [12, 7],
                [13, 9],
                [13, 11],
              ]
            : []),
        ]) {
          rect(x, y, 2, 3, '#344442');
          rect(x, y, 2, 2, steel);
        }
      }
    } else return '';
  }
  const html =
    '<img class="voxel-icon" draggable="false" alt="" src="' +
    c.toDataURL() +
    '">';
  gearIcons.set(k, html);
  return html;
}
function gearBlock(id) {
  const g = new THREE.BoxGeometry(1, 1, 1),
    tex = BLOCKS[id].texture || id;
  for (let i = 0; i < 24; i++) {
    const f = Math.floor(i / 4),
      tile = (tex - 1) * 3 + (f === 2 ? 0 : f === 3 ? 2 : 1);
    const uv = g.attributes.uv;
    uv.setXY(
      i,
      ((tile % 16) + 0.01 + uv.getX(i) * 0.98) / 16,
      1 - (Math.floor(tile / 16) + 0.01 + (1 - uv.getY(i)) * 0.98) / 16,
    );
  }
  return new THREE.Mesh(
    g,
    new THREE.MeshLambertMaterial({
      map: atlas,
      transparent: id === 16,
      opacity: id === 16 ? 0.62 : 1,
    }),
  );
}
let gearKey = '',
  swingLeft = 0,
  crack = null,
  aimGhost = null;
function gearImpact(type, k) {
  swingLeft = 0.24;
  if (type === 'mine' && k && ITEMS[k]) {
    const el = $('pickup');
    el.innerHTML =
      itemIcon(k) +
      '<span>' +
      itemName(k) +
      ' · ' +
      (S.inv[k] || 0) +
      '</span>';
    el.hidden = false;
    clearTimeout(gearImpact.timer);
    gearImpact.timer = setTimeout(() => (el.hidden = true), 1700);
  }
}
function makeGear(k) {
  hand.clear();
  const g = new THREE.Group();
  const box = (x, y, z, w, h, d, c) => meshBox(g, x, y, z, w, h, d, c);
  box(0, -0.165, 0.045, 0.112, 0.23, 0.118, 0x29665f);
  box(0, -0.078, 0.038, 0.12, 0.034, 0.127, 0xe9ac53);
  box(0, -0.009, 0.03, 0.115, 0.118, 0.123, 0xd3986e);
  if (k === 'pickaxe')
    k =
      ['hand', 'woodpick', 'stonepick', 'ironpick', 'crystalpick'][S.tool] ||
      'hand';
  const id = PLACE[k];
  if (id && id !== 21) {
    const m = gearBlock(id);
    m.position.set(-0.018, 0.12, -0.064);
    m.scale.setScalar(0.207);
    m.rotation.set(0.21, -0.51, 0);
    g.add(m);
  } else if (k === 'torch') {
    box(0, 0.08, -0.035, 0.04, 0.32, 0.04, 0x965736);
    box(0, 0.24, -0.035, 0.064, 0.076, 0.064, 0xff9637);
    box(0, 0.28, -0.035, 0.044, 0.05, 0.044, 0xffef91);
  } else if (
    k.endsWith('pick') ||
    ['axe', 'shovel', 'hoe', 'stick'].includes(k)
  ) {
    const c =
      {
        woodpick: 0xbe8344,
        stonepick: 0x899f9b,
        ironpick: 0xd9e6ed,
        crystalpick: 0x4bf1de,
      }[k] || 0x9ca9a6;
    box(0, 0.105, -0.034, 0.037, 0.39, 0.044, 0x975731);
    box(0, 0.125, -0.059, 0.018, 0.32, 0.008, 0xb87d43);
    if (k === 'axe') {
      box(-0.046, 0.241, -0.044, 0.144, 0.103, 0.057, c);
      box(-0.12, 0.237, -0.044, 0.034, 0.139, 0.058, 0xd4e0dc);
    } else if (k === 'shovel') {
      box(0, 0.303, -0.038, 0.12, 0.114, 0.043, c);
      box(0, 0.365, -0.038, 0.078, 0.028, 0.041, 0xe4eeed);
    } else if (k !== 'stick') {
      box(
        k === 'hoe' ? -0.05 : 0,
        0.265,
        -0.04,
        k === 'hoe' ? 0.17 : 0.235,
        0.055,
        0.076,
        c,
      );
      for (const side of k === 'hoe' ? [-1] : [-1, 1]) {
        box(side * 0.122, 0.238, -0.04, 0.05, 0.053, 0.066, c);
        box(side * 0.15, 0.202, -0.04, 0.03, 0.054, 0.053, c);
      }
    }
    box(0, 0.236, -0.04, 0.05, 0.034, 0.086, 0xdba756);
  } else if (k === 'apple' || k === 'bread' || k === 'carrot') {
    const c = k === 'apple' ? 0xd8442c : k === 'bread' ? 0xe4a24e : 0xf28526;
    box(0, 0.095, -0.025, k === 'bread' ? 0.239 : 0.14, 0.125, 0.11, c);
    box(0, 0.163, -0.025, 0.095, 0.028, 0.091, c);
    if (k !== 'bread') box(0.024, 0.197, -0.025, 0.074, 0.042, 0.044, 0x6dad4a);
  }
  batchRigidParts(g);
  hand.add(g);
}

function updateGear(dt) {
  const k = S.builder.active ? S.builder.material : S.hotbar[S.selected],
    key = k + ':' + S.tool;
  if (gearKey !== key) {
    hand.traverse((o) => {
      if (o.geometry && o.geometry !== CUBE) o.geometry.dispose();
      if (o.material && o.material !== paintedSurface) o.material.dispose();
    });
    makeGear(k);
    gearKey = key;
  }
  swingLeft = Math.max(0, swingLeft - dt);
  const mining =
    (mouseDown || miningFinger !== null || dragging?.digging) && mineTime > 0;
  const swing = mining
    ? 0.5 - 0.5 * Math.cos(elapsed * 17)
    : Math.sin((swingLeft / 0.24) * Math.PI);
  const aspect = camera.aspect,
    walk =
      player.grounded &&
      (Math.abs(stickInput.x) + Math.abs(stickInput.y) > 0.05 ||
        keys.w ||
        keys.z ||
        keys.s ||
        keys.q ||
        keys.d ||
        keys.a);
  hand.position.set(
    Math.min(0.452, 0.36 * aspect) - swing * 0.09,
    -(aspect < 0.85 ? 0.17 : 0.255) +
      (walk ? 0.013 * Math.sin(elapsed * 9) : 0) -
      swing * 0.036,
    -0.74,
  );
  // Keep the first-person model inside the camera's collision radius.
  hand.position.multiplyScalar(0.23);
  hand.scale.setScalar(0.23 * Math.min(0.94, aspect * 0.73 + 0.22));
  hand.rotation.set(-0.31 - swing * 0.81, -0.24, -0.34 + swing * 0.44);
  if (!crack) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const texture = new THREE.CanvasTexture(c);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    crack = new THREE.Mesh(
      new THREE.BoxGeometry(1.007, 1.007, 1.007),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
  }
  if (crack.parent !== scene) scene.add(crack);
  crack.visible = !!(
    mining &&
    target &&
    world.get(target.x, target.y, target.z) === target.id &&
    !BLOCKS[target.id].shape &&
    target.id !== 21
  );
  if (!crack.visible) return;
  crack.position.set(target.x + 0.5, target.y + 0.5, target.z + 0.5);
  const step = Math.ceil((8 * mineTime) / BLOCKS[target.id].hard);
  if (crack.userData.step === step) return;
  crack.userData.step = step;
  const ctx = crack.material.map.image.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  for (let i = 0; i < 6; i++) {
    let x = 32,
      y = 32;
    for (let j = 0; j < step; j++) {
      const a = i * 1.047 + (rand(i, j) - 0.5) * 1.3;
      x += Math.cos(a) * 4;
      y += Math.sin(a) * 4;
      ctx.fillStyle = '#19282bd9';
      ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
      if (j % 3 === 2) ctx.fillRect(x - 4, y, 8, 2);
    }
  }
  crack.material.map.needsUpdate = true;
}
function showAim(best) {
  if (!aimGhost) {
    aimGhost = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.012, 1.012, 1.012)),
      new THREE.LineBasicMaterial({
        color: 0xb0ffe1,
        transparent: true,
        opacity: 0.94,
      }),
    );
  }
  if (aimGhost.parent !== scene) scene.add(aimGhost);
  const k = S.hotbar[S.selected],
    p = target?.prev;
  aimGhost.visible = !!(
    !S.builder.active &&
    p &&
    PLACE[k] &&
    (S.inv[k] || S.creative) &&
    world.get(p.x, p.y, p.z) === 0 &&
    !intersectsPlayer(p.x, p.y, p.z) &&
    p.y >= 1 &&
    p.y <= 25 &&
    !best
  );
  if (aimGhost.visible) aimGhost.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
  if (target && !best && BLOCKS[target.id].tool > S.tool && !S.creative)
    $('targetLabel').textContent = [
      '',
      'Pioche en bois requise',
      'Pioche en pierre requise',
      'Pioche en fer requise',
    ][BLOCKS[target.id].tool];
}
function equipQuick(k) {
  if (!S.inv[k] && !S.creative) return;
  let i = S.hotbar.indexOf(k);
  if (i < 0) {
    i = S.selected || 5;
    S.hotbar[i] = k;
  }
  selectSlot(i);
  closeModal();
  saveGame(false);
  updateHUD();
  toast(itemName(k) + ' en main.');
}

function openWorkbench() {
  let selected = '',
    cells = Array(9).fill(''),
    guide = 'woodpick',
    guided = true;
  const keys = [
    ...new Set(
      Object.values(workshopPlans)
        .flat()
        .join(' ')
        .split(' ')
        .filter((k) => k !== '.'),
    ),
  ];
  modal(
    'L’établi',
    'ASSEMBLER · 3 × 3',
    `
    <div class="bench-shell">
    <div><label class="bench-label">Plan <select id="workPlan">${Object.keys(
      workshopPlans,
    )
      .map((k) => `<option value="${k}">${itemName(k)}</option>`)
      .join('')}</select></label>
    <div class="bench-board"><div id="workGrid"></div><div class="bench-out"><b>→</b><div id="workResult"></div></div></div>
    <div class="row"><button id="workHint" class="secondary">Masquer le modèle</button><button class="secondary" id="workClear">Vider</button></div></div>
    <div><h3>Dans le sac</h3><div id="workBag"></div><p id="workTip" aria-live="polite"></p><button class="primary" id="assemble">Assembler</button></div></div>
    <div class="row bench-foot"><button class="secondary" id="workList">Recettes rapides</button><button id="workDone" class="secondary">Retour au monde</button></div>`,
  );
  $('workPlan').value = guide;
  const show = () => {
    const result = planResult(cells),
      goal = planCells(guide);
    const available = (k) =>
      (S.inv[k] || 0) - cells.filter((x) => x === k).length;
    const bag = keys.filter((k) => S.inv[k] || goal.includes(k));
    if (!selected || !bag.includes(selected))
      selected =
        goal.find((k) => k && available(k) > 0) ||
        bag.find((k) => available(k) > 0) ||
        '';
    $('workGrid').innerHTML = cells
      .map(
        (k, i) =>
          `<button data-grid="${i}" aria-label="Case ${i + 1} · ${k ? itemName(k) : 'vide'}" class="${!k ? 'ghost-cell' : ''}">${k ? itemIcon(k) : guided && goal[i] ? itemIcon(goal[i]) : ''}</button>`,
      )
      .join('');
    $('workBag').innerHTML = bag
      .map(
        (k) =>
          `<button data-take="${k}" aria-pressed="${selected === k}" ${available(k) <= 0 ? 'disabled' : ''}>${itemIcon(k)} <span>${itemName(k)}</span> <b>${available(k)}</b></button>`,
      )
      .join('');
    $('workResult').innerHTML = result
      ? itemIcon(result.out) + '<strong>× ' + result.n + '</strong>'
      : '<b>?</b>';
    $('assemble').disabled = !result || !canCraft(result);
    $('assemble').textContent = result
      ? 'Fabriquer · ' + itemName(result.out)
      : 'Assembler';
    const missing = Object.entries(RECIPES.find((r) => r.out === guide).cost)
      .filter(([k, n]) => (S.inv[k] || 0) < n)
      .map(([k, n]) => n - (S.inv[k] || 0) + ' × ' + itemName(k));
    $('workTip').textContent =
      result && !canCraft(result)
        ? 'Fabrique d’abord une pioche en bois.'
        : result
          ? result.desc
          : missing.length
            ? 'Il te manque ' + missing.join(', ') + '.'
            : selected
              ? 'Choisis un matériau puis touche les cases. Touche à nouveau pour retirer. En main · ' +
                itemName(selected)
              : 'Ajoute du bois dans ton sac.';
    document.querySelectorAll('[data-take]').forEach(
      (b) =>
        (b.onclick = () => {
          selected = b.dataset.take;
          show();
        }),
    );
    document.querySelectorAll('[data-grid]').forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.grid;
          if (cells[i]) cells[i] = '';
          else if (selected && available(selected) > 0) cells[i] = selected;
          else {
            $('workTip').textContent =
              'Choisis une autre matière dans ton sac.';
            return;
          }
          sfx('place');
          show();
        }),
    );
    $('assemble').onclick = () => {
      if (!result || !craft(result)) return;
      sfx('success');
      recordPractice('wild:pattern', true);
      cells.fill('');
      selected = '';
      show();
      updateHUD();
      $('workTip').textContent =
        result.n + ' × ' + itemName(result.out) + ' dans ton sac !';
      if (
        [
          'axe',
          'shovel',
          'hoe',
          'torch',
          'bench',
          'chest',
          'furnace',
          'switch',
          'lamp',
          'bed',
        ].includes(result.out)
      ) {
        const take = document.createElement('button');
        take.className = 'secondary';
        take.id = 'takeTool';
        take.textContent = 'Prendre en main';
        take.onclick = () => equipQuick(result.out);
        $('workTip').append(' ', take);
      }
    };
  };
  $('workHint').onclick = () => {
    guided = !guided;
    $('workHint').textContent = guided
      ? 'Masquer le modèle'
      : 'Afficher le modèle';
    show();
  };
  $('workClear').onclick = () => {
    cells.fill('');
    show();
  };
  $('workList').onclick = () => inventory();
  $('workDone').onclick = closeModal;
  $('workPlan').onchange = () => {
    guide = $('workPlan').value;
    cells.fill('');
    selected = '';
    show();
  };
  show();
}
function openKiln() {
  const recipes = RECIPES.filter((r) => r.furnace);
  let recipe = recipes.find((r) => r.out === 'wire'),
    lots = 1;
  modal(
    'Le four',
    'MATIÈRE · COMBUSTIBLE · QUANTITÉS',
    `
    <div class="tabs" id="kilnTabs">${recipes.map((r) => `<button data-smelt="${r.out}">${itemIcon(r.out)} ${itemName(r.out)}</button>`).join('')}</div>
    <div id="kilnDisplay"></div>
    <div class="row"><button class="secondary" id="lotLess" aria-label="Un lot de moins">−</button><b id="lots"></b><button class="secondary" id="lotMore" aria-label="Un lot de plus">＋</button><button class="primary" id="fireKiln">Chauffer</button></div>
    <p id="kilnInfo" role="status"></p><div class="row"><button class="secondary" id="kilnEquip" hidden>Prendre en main</button><button class="secondary" id="readKiln">Écouter Ilda</button><button class="secondary" id="kilnBack">Fermer le four</button></div>`,
  );
  const paint = () => {
    document
      .querySelectorAll('[data-smelt]')
      .forEach((b) =>
        b.classList.toggle('active', b.dataset.smelt === recipe.out),
      );
    const cost = Object.entries(recipe.cost);
    $('kilnDisplay').innerHTML =
      cost
        .map(
          ([k, n]) =>
            `<div class="kiln-box ${S.inv[k] >= n * lots ? '' : 'shortage'}">${itemIcon(k)}<b>${n * lots} × ${itemName(k)}</b><small>Sac · ${S.inv[k] || 0}</small></div>`,
        )
        .join('<b>＋</b>') +
      `<b>→</b><div class="kiln-box output">${itemIcon(recipe.out)}<b>${recipe.n * lots} × ${itemName(recipe.out)}</b><small>Sac · ${S.inv[recipe.out] || 0}</small></div>`;
    $('lots').textContent = lots + (lots === 1 ? ' lot' : ' lots');
    $('lotLess').disabled = lots <= 1;
    $('lotMore').disabled = lots >= 8;
    $('fireKiln').disabled = !cost.every(
      ([k, n]) => (S.inv[k] || 0) >= n * lots,
    );
    $('kilnInfo').textContent =
      recipe.out === 'wire'
        ? 'Pour 5 cases, prépare assez de conducteurs. Observe le résultat quand tu ajoutes un lot.'
        : recipe.desc;
    $('readKiln').hidden = recipe.out !== 'wire';
    $('kilnEquip').hidden = !PLACE[recipe.out] || !S.inv[recipe.out];
  };
  $('lotLess').onclick = () => {
    lots = Math.max(1, lots - 1);
    paint();
  };
  $('lotMore').onclick = () => {
    lots = Math.min(8, lots + 1);
    paint();
  };
  document.querySelectorAll('[data-smelt]').forEach(
    (b) =>
      (b.onclick = () => {
        recipe = recipes.find((r) => r.out === b.dataset.smelt);
        lots = 1;
        paint();
      }),
  );
  $('fireKiln').onclick = () => {
    const cost = Object.fromEntries(
      Object.entries(recipe.cost).map(([k, n]) => [k, n * lots]),
    );
    if (!spend(cost)) return;
    give({ [recipe.out]: recipe.n * lots });
    S.xp += 3 * lots;
    S.stats.crafted += lots;
    sfx('success');
    if (recipe.out === 'wire' && lots >= 2) recordPractice('wild:forge', true);
    saveGame(false);
    updateHUD();
    paint();
    $('kilnInfo').textContent =
      lots +
      ' × ' +
      recipe.n +
      ' = ' +
      recipe.n * lots +
      ' · ' +
      itemName(recipe.out) +
      ' dans le sac.';
  };
  $('readKiln').onclick = () =>
    GamePlatform.voice('kiln', () => speak($('kilnInfo').textContent));
  $('kilnEquip').onclick = () => equipQuick(recipe.out);
  $('kilnBack').onclick = closeModal;
  paint();
}

function toggleFlight() {
  if (!world.wildChunks || !S.creative) return;
  player.flying = !player.flying;
  player.velY = 0;
  player.grounded = false;
  keys.descend = false;
  $('flightToggle').setAttribute('aria-pressed', String(player.flying));
  $('flyDown').hidden = !player.flying;
  toast(player.flying ? '↑ Monter · ↓ Descendre' : 'Retour au sol.');
}
function wireFlight() {
  const controls = document.createElement('div');
  controls.id = 'flyControls';
  controls.innerHTML =
    '<button id="flightToggle" aria-pressed="false" aria-label="Vol libre">Vol</button><button id="flyDown" hidden aria-label="Descendre">↓</button>';
  $('hud').append(controls);
  if (!S.creative) {
    controls.hidden = true;
    return;
  }
  $('flightToggle').onclick = toggleFlight;
  $('flyDown').onpointerdown = (e) => {
    e.preventDefault();
    keys.descend = true;
    e.target.setPointerCapture(e.pointerId);
  };
  $('flyDown').onpointerup =
    $('flyDown').onpointercancel =
    $('flyDown').onlostpointercapture =
      () => (keys.descend = false);
}

function updateDirectDig() {
  if (
    !world.wildChunks ||
    !dragging ||
    dragging.type !== 'touch' ||
    dragging.moved ||
    dragging.dug ||
    dragging.digging ||
    miningFinger !== null ||
    S.builder.active
  )
    return;
  if (performance.now() - dragging.started >= 310) {
    dragging.digging = true;
    mineTime = 0;
  }
}
function tappedActor(point, reach) {
  const ray = new THREE.Ray(camera.position, aimDirection(point));
  let actor = null;
  for (const a of interactive) {
    if (
      !a.group?.visible || a===mountedHorse ||
      (!a.name && a.kind !== 'animal') ||
      a.pos.distanceToSquared(player.pos) > 3.3 ** 2
    )
      continue;
    const r = a.radius || (a.name ? 0.39 : Math.min(0.62, animalRadius(a.type))),
      h = a.tall || (a.name
        ? 2.16
        : a.type === 'wisp' || a.type === 'watcher'
          ? 1.86
          : a.type === 'chicken'
            ? 0.98
            : 1.26);
    const box = new THREE.Box3(
      a.pos.clone().add(new THREE.Vector3(-r, 0, -r)),
      a.pos.clone().add(new THREE.Vector3(r, h, r)),
    );
    const p = ray.intersectBox(box, new THREE.Vector3());
    if (p && p.distanceTo(camera.position) < reach) {
      reach = p.distanceTo(camera.position);
      actor = a;
    }
  }
  return actor;
}
function tapTerrain(point) {
  if (paused || !playing) return;
  const hit = getVoxelRay(point),
    k = S.hotbar[S.selected];
  const actor = tappedActor(point, hit?.d ?? 5.6);
  if (actor) {
    nearObject = actor;
    target = null;
    interact();
    return;
  }
  if (!hit) return;
  // Interact with a tapped station unless explicitly extending the copper path.
  const prompt = wildPrompt(hit);
  if (prompt && !(k === 'wire' && hit.id === 248)) {
    target = hit;
    nearObject = null;
    interact();
    return;
  }
  if (PLACE[k] && (S.inv[k] || S.creative)) {
    target = hit;
    placeBlock();
    return;
  }
  $('targetLabel').textContent = BLOCKS[hit.id].name;
}

// Slot swaps are always available as two taps as well as a direct drag.
function chooseGearItem(key) {
  const area = $('itemAction');
  document
    .querySelectorAll('[data-equip]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.equip === key)),
    );
  area.innerHTML =
    '<b>' +
    itemName(key) +
    '</b> · Touche une case de la barre.' +
    (['apple', 'carrot', 'bread'].includes(key)
      ? ' <button class="secondary" id="eatItem">Manger</button>'
      : '') +
    ' <button class="secondary" id="equipItem">Équiper ici</button>';
  $('gearBar').dataset.item = key;
  $('equipItem').onclick = () => gearSlot(S.selected);
  if ($('eatItem'))
    $('eatItem').onclick = () => {
      eat(key);
      inventory('build');
    };
}
function gearSlot(slot) {
  const k = $('gearBar').dataset.item;
  if (!k) {
    S.selected = slot;
    updateHUD();
    inventory('build');
    return;
  }
  if (!S.inv[k] && k !== 'pickaxe') return;
  const from = S.hotbar.indexOf(k);
  if (from !== -1) S.hotbar[from] = S.hotbar[slot];
  S.hotbar[slot] = k;
  selectSlot(slot);
  closeModal();
  updateHUD();
  toast(itemName(k) + ' équipé.');
}
function gearBar() {
  const area = $('itemAction'),
    bag = $('modalBody').querySelector('.inventory');
  if (!area || !bag) return;
  const dock = document.createElement('div');
  dock.className = 'gear-dock';
  const note = bag.previousElementSibling;
  note.textContent =
    'Choisis un objet, puis touche sa case. Tu peux aussi le faire glisser sur la barre.';
  dock.innerHTML =
    '<div id="gearBar">' +
    S.hotbar
      .map(
        (k, i) =>
          '<button data-gear="' +
          i +
          '" aria-label="Case ' +
          (i + 1) +
          ' · ' +
          itemName(k) +
          '" aria-pressed="' +
          (i === S.selected) +
          '">' +
          itemIcon(k) +
          '<b>' +
          (i + 1) +
          '</b></button>',
      )
      .join('') +
    '</div>';
  dock.append(area);
  bag.before(dock);
  const tool = document.createElement('button');
  tool.className = 'inv-item';
  tool.dataset.equip = 'pickaxe';
  tool.innerHTML = itemIcon('pickaxe') + '<small>Meilleure pioche</small>';
  bag.prepend(tool);
  const sort = document.createElement('button');
  sort.textContent = 'Trier par quantité';
  sort.className = 'secondary';
  sort.id = 'sortGear';
  let byCount = false;
  sort.onclick = () => {
    byCount = !byCount;
    sort.textContent = byCount ? 'Trier par nom' : 'Trier par quantité';
    const list = [...bag.querySelectorAll('[data-equip]')];
    list.sort((a, b) =>
      byCount
        ? (S.inv[b.dataset.equip] || 0) - (S.inv[a.dataset.equip] || 0)
        : itemName(a.dataset.equip).localeCompare(
            itemName(b.dataset.equip),
            'fr',
          ),
    );
    bag.append(...list);
  };
  area.append(sort);
  for (const b of dock.querySelectorAll('[data-gear]'))
    b.onclick = () => gearSlot(+b.dataset.gear);
  // A native fling on the icon can swallow the following tap, even in the map.
  // Leave the rest of each card available for vertical scrolling.
  bag.addEventListener(
    'touchmove',
    (e) => {
      if (
        e.cancelable &&
        e.target.closest('[data-equip] .voxel-icon,[data-equip] .item-icon')
      )
        e.preventDefault();
    },
    { passive: false },
  );
  for (const b of bag.querySelectorAll('[data-equip]')) {
    let drag = null;
    const finish = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const at = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest('[data-gear]'),
        moving = !!drag.icon;
      drag.icon?.remove();
      drag = null;
      if (e.type === 'pointerup' && moving && at) {
        $('gearBar').dataset.item = b.dataset.equip;
        gearSlot(+at.dataset.gear);
      }
    };
    b.onpointerdown = (e) => {
      if (drag || !e.isPrimary || e.button !== 0) return;
      b.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    b.onpointermove = (e) => {
      if (e.pointerId !== drag?.id) return;
      if (!drag.icon && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9)
        return;
      if (!drag.icon) {
        const icon = (drag.icon = document.createElement('div'));
        icon.className = 'gear-drag';
        icon.innerHTML = itemIcon(b.dataset.equip);
        dock.append(icon);
      }
      drag.icon.style.left = e.clientX + 'px';
      drag.icon.style.top = e.clientY + 'px';
    };
    b.onpointercancel = b.onpointerup = b.onlostpointercapture = finish;
  }
}
