// The shuttle is a real object in the bay, shared by exploration and the loading view.
let cargoMode = null;
const cargoNames = ['vide', 'Citrouille', 'Poisson', 'Bûches'];
const cargoColors = [0x9f754e, 0xe68c32, 0x378ca9, 0x618350];
function initHarbour() {
  const boat = new THREE.Group(),
    deck = new THREE.Group(),
    sail = new THREE.Group();
  scene.add(boat);
  boat.add(deck, sail);
  const piece = (g, x, y, z, w, h, d, c) => meshBox(g, x, y, z, w, h, d, c);
  piece(boat, 0, 0.1, 0, 3.8, 0.63, 6.1, 0x56352a);
  piece(boat, 0, 0.5, 0, 4, 0.45, 6.3, 0x9a5635);
  for (const s of [-1, 1]) {
    piece(boat, s * 1.95, 0.8, 0, 0.16, 0.31, 6.4, 0x29697b);
    piece(boat, s * 1.95, 0.98, 0, 0.17, 0.08, 6.44, 0xeab958);
    piece(boat, 0, 0.57, s * 3.31, 3.4, 0.51, 0.36, 0x77412c);
    piece(boat, 0, 0.62, s * 3.64, 2.7, 0.48, 0.34, 0x246072);
    piece(boat, 0, 0.77, s * 3.9, 1.9, 0.26, 0.23, 0xe8a451);
  }
  for (let i = 0; i < 13; i++)
    piece(
      boat,
      0,
      0.72,
      (i - 6) * 0.48,
      3.76,
      0.11,
      0.46,
      i % 2 ? 0xb18455 : 0xd19c63,
    );
  piece(boat, 0, 0.79, 0, 0.09, 0.07, 6.19, 0xffd264);
  piece(sail, 0, 3.15, -1, 0.16, 5.08, 0.16, 0x744629);
  for (let i = 0; i < 5; i++) {
    const w = 2.96 - 0.47 * i;
    piece(
      sail,
      0.09,
      2.43 + i * 0.51,
      -0.89 + Math.sin(i * 0.78) * 0.28,
      w,
      0.515,
      0.12,
      i === 1 || i === 3 ? 0x398ba3 : 0xffe6bc,
    );
  }
  piece(sail, 0.5, 5.33, -1, 0.96, 0.53, 0.1, 0xe96545);
  batchRigidParts(boat);
  batchRigidParts(sail);
  boat.position.set(59.5, 3.89, S.wilds.beacon ? 101 : 109);
  Object.assign(exploration, { boat, deck, sail });
  $('boardBoat').onclick = openCargoBoat;
}
function animateHarbour(dt) {
  const { boat, beam } = exploration;
  boat.visible = beam.visible;
  if (!boat.visible) return;
  boat.position.z = Math.max(101, boat.position.z - dt * 1.7);
  boat.position.y = 3.92 + Math.sin(elapsed * 1.4) * 0.045;
  boat.rotation.z = Math.sin(elapsed * 1.5) * 0.021;
}
function clearCargoDeck() {
  const deck = exploration.deck;
  deck.traverse((o) => {
    if (o.geometry && o.geometry !== CUBE) o.geometry.dispose();
    if (o.material && o.material !== paintedSurface) o.material.dispose();
  });
  deck.clear();
}
function loadPosition(i, right) {
  const n = cargoMode.left.length;
  const cols = n === 5 ? 1 : 2,
    rows = n / cols;
  const k = right ? n - 1 - i : i;
  return new THREE.Vector3(
    (right ? 1 : -1) * ((k % cols) * 0.89 + (cols === 1 ? 0.79 : 0.51)),
    0.85,
    (Math.floor(k / cols) - (rows - 1) / 2) * (cols === 1 ? 1.06 : 1.55),
  );
}
function redrawCargo() {
  clearCargoDeck();
  const m = cargoMode,
    deck = exploration.deck;
  for (const right of [false, true])
    for (const [i, item] of (right ? m.right : m.left).entries()) {
      const p = loadPosition(i, right);
      meshBox(
        deck,
        p.x,
        0.804,
        p.z,
        0.821,
        0.056,
        0.865,
        right ? 0x584736 : 0x405e60,
      );
      if (item) {
        meshBox(deck, p.x, 0.994, p.z, 0.73, 0.341, 0.76, cargoColors[item]);
        meshBox(deck, p.x, 1.179, p.z, 0.75, 0.062, 0.76, cargoColors[item]);
        for (const s of [-1, 1])
          meshBox(
            deck,
            p.x + s * 0.305,
            1.21,
            p.z,
            0.049,
            0.043,
            0.762,
            0xffdf9a,
          );
        const mark = (x, z, w, d, c) =>
          meshBox(deck, p.x + x, 1.238, p.z + z, w, 0.04, d, c);
        if (item === 1) {
          mark(0, 0, 0.36, 0.38, 0xffc553);
          mark(0, -0.17, 0.08, 0.14, 0x35683c);
        }
        if (item === 2) {
          mark(0, 0.01, 0.221, 0.32, 0xb2f2ef);
          mark(0, 0.186, 0.31, 0.11, 0xdaf8ff);
          mark(-0.047, -0.09, 0.049, 0.06, 0x204664);
        }
        if (item === 3)
          for (const z of [-0.16, 0, 0.16]) mark(0, z, 0.43, 0.089, 0xf3cb8b);
      }
      if (right) {
        const b = $('load-' + i);
        b.setAttribute(
          'aria-label',
          'Case ' + (m.left.length - i) + ' · ' + cargoNames[item],
        );
        b.classList.toggle('filled', !!item);
        b.textContent = item ? '' : '+';
      }
    }
  batchRigidParts(deck);
}
function cargoMessage(s) {
  $('loadText').textContent = s;
}
function openCargoBoat() {
  if (!world.wildChunks || !world.powered?.has('49,5,102')) return;
  // Bring surrounding terrain into view before switching to the deck camera.
  if (!wildArrive(55, 5, 100, -Math.PI / 2, -0.18)) return;
  if ((S.wilds.cargo || 0) === 0) exploration.boat.position.z = 109;
  stopInput();
  paused = true;
  hand.visible = outline.visible = false;
  if (aimGhost) aimGhost.visible = false;
  if (crack) crack.visible = false;
  document.body.classList.add('boarding');
  const view = $('cargoView');
  view.hidden = false;
  const i = Math.min(2, S.wilds.cargo || 0),
    left = BAY_ROUTES[i];
  cargoMode = {
    camera: new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 122),
    left,
    right: left.map(() => 0),
    stage: i,
    selected: 1,
    intro: true,
    roll: 0,
    success: false,
  };
  view.innerHTML = `<div class="deck-note"><button id="leaveBoat" aria-label="Retour au quai">×</button><small>ILDA · LE RETOUR AU PORT</small><p id="loadText" role="status">Ta lumière guide le bateau. Il apporte des provisions au village !</p></div><div class="deck-buttons"><button id="startBoat">Charger la cale →</button></div>`;
  $('leaveBoat').onclick = leaveCargoBoat;
  $('startBoat').onclick = () => {
    cargoMode.intro = false;
    exploration.sail.visible = false;
    exploration.boat.position.set(59.5, 3.92, 101);
    exploration.boat.rotation.z = 0;
    view.querySelector('small').textContent =
      'SYMÉTRIE' + ' · TRAVERSÉE ' + (i + 1) + ' / 3';
    view.querySelector('.deck-buttons').innerHTML =
      `<div class="deck-tools">${[1, 2, 3].map((k) => '<button data-cargo="' + k + '" aria-pressed="' + (k === 1) + '"><i></i>' + cargoNames[k] + '</button>').join('')}</div><div class="deck-tools"><button id="readMirror">Écouter</button><button id="cargoHint">Indice</button><button id="testCargo">Tester le bateau</button></div>`;
    view.insertAdjacentHTML(
      'beforeend',
      left
        .map(
          (k, j) => '<button class="cargo-spot" id="load-' + j + '"></button>',
        )
        .join(''),
    );
    cargoMessage(
      'Choisis une caisse et touche une case à droite. Reproduis le côté gauche comme dans un miroir.',
    );
    document.querySelectorAll('[data-cargo]').forEach(
      (b) =>
        (b.onclick = () => {
          cargoMode.selected = +b.dataset.cargo;
          document
            .querySelectorAll('[data-cargo]')
            .forEach((v) => v.setAttribute('aria-pressed', String(v === b)));
        }),
    );
    left.forEach(
      (v, j) =>
        ($('load-' + j).onclick = () => {
          const m = cargoMode;
          if (m.success) return;
          m.right[j] = m.right[j] === m.selected ? 0 : m.selected;
          redrawCargo();
          sfx('place');
          cargoMessage(
            m.right.every(Boolean)
              ? 'Tout est chargé. Vérifie que les caisses se font face, puis teste le bateau.'
              : 'La ligne jaune est l’axe du miroir. Touche une caisse pour la remplacer ou la retirer.',
          );
          view.querySelector('.clue')?.classList.remove('clue');
        }),
    );
    $('readMirror').onclick = () =>
      GamePlatform.voice('mirror', () => speak($('loadText').textContent));
    $('cargoHint').onclick = () => checkCargo(true);
    $('testCargo').onclick = () => checkCargo(false);
    redrawCargo();
    cargoFrame(0);
  };
  cargoFrame(0);
}
function checkCargo(hint) {
  const m = cargoMode;
  if (m.success) return;
  const missing = bayMismatch(m.left, m.right);
  document.querySelector('.cargo-spot.clue')?.classList.remove('clue');
  if (missing >= 0) {
    $('load-' + (m.left.length - 1 - missing)).classList.add('clue');
    if (!hint) {
      recordPractice('wild:load', false);
      m.roll = 0.78;
    }
    cargoMessage(
      hint
        ? 'Case dorée · regarde à la même distance de la ligne jaune. Il faut une caisse de ' +
            cargoNames[m.left[missing]].toLowerCase() +
            '.'
        : 'Regarde la case dorée. La caisse en face doit avoir la même couleur, à la même distance du centre.',
    );
    return;
  }
  GamePlatform.stopVoice();
  m.success = true;
  const done = (S.wilds.cargo || 0) > m.stage;
  if (!done) {
    S.wilds.cargo = m.stage + 1;
    if (!S.creative) {
      if (!S.journal.includes('terrain:mirror'))
        S.journal.push('terrain:mirror');
      S.xp += 25;
      give({ emerald: 2, plank: 4 });
      recordPractice('wild:load', true);
    }
    saveGame(false);
    sfx('success');
  }
  cargoMessage(
    'Les deux côtés se reflètent autour de l’axe jaune. ' +
      (m.stage < 2
        ? 'Le village reçoit ses provisions !'
        : 'Les trois traversées sont terminées !'),
  );
  document.querySelectorAll('.cargo-spot').forEach((b) => b.remove());
  document.querySelector('.deck-buttons').innerHTML =
    m.stage < 2
      ? '<button id="nextBoat">Traversée suivante →</button>'
      : '<button id="nextBoat">Retour au quai</button>';
  $('nextBoat').onclick = () => {
    leaveCargoBoat();
    if (m.stage < 2) {
      openCargoBoat();
      $('startBoat').click();
    }
  };
}
function cargoFrame(dt) {
  const m = cargoMode,
    { boat, beam } = exploration,
    c = m.camera;
  c.aspect = innerWidth / innerHeight;
  beam.rotation.y += dt * 0.78;
  if (m.intro) {
    animateHarbour(dt);
    c.position.set(61.5, 9.3, 84.5);
    c.lookAt(54.5, 9.1, 102.5);
    c.fov = c.aspect < 0.9 ? 85 : 55;
  } else {
    m.roll = Math.max(0, m.roll - dt);
    boat.rotation.z = 0.074 * Math.sin(m.roll * 10) * m.roll;
    const wide = innerHeight <= 520 && innerWidth > innerHeight;
    const top = wide
      ? 6
      : $('loadText').parentElement.getBoundingClientRect().bottom + 3;
    const bottom = wide
      ? innerHeight - 6
      : document.querySelector('.deck-buttons').getBoundingClientRect().top - 3;
    const scale = Math.min(
      (bottom - top) / (m.left.length === 5 ? 6.2 : 5.2),
      innerWidth / (wide ? 9.8 : 5.15),
    );
    const distance = Math.max(4, (innerHeight / Math.max(20, scale)) * 0.98);
    c.position.set(59.5, 5.14 + distance, 101.001);
    c.lookAt(59.5, 5.14, 101);
    c.fov =
      (2 *
        Math.atan(innerHeight / (2 * distance * Math.max(20, scale))) *
        180) /
      Math.PI;
    c.setViewOffset(
      innerWidth,
      innerHeight,
      0,
      (innerHeight - top - bottom) / 2,
      innerWidth,
      innerHeight,
    );
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    boat.updateMatrixWorld(true);
    if (!m.success)
      m.right.forEach((k, i) => {
        const v = loadPosition(i, true);
        v.y = 1.22;
        const p = boat.localToWorld(v).project(c),
          el = $('load-' + i);
        el.style.left = ((p.x + 1) * innerWidth) / 2 + 'px';
        el.style.top = ((1 - p.y) * innerHeight) / 2 + 'px';
        el.style.width = el.style.height =
          Math.max(25, Math.min(89, scale * 0.819)) + 'px';
      });
  }
  c.updateProjectionMatrix();
}
function leaveCargoBoat() {
  if (!cargoMode) return;
  GamePlatform.stopVoice();
  clearCargoDeck();
  exploration.sail.visible = true;
  $('cargoView').hidden = true;
  $('cargoView').replaceChildren();
  document.body.classList.remove('boarding');
  cargoMode = null;
  paused = false;
  movePlayer(0);
  updateHUD();
  updateTarget();
  saveGame(false);
}
