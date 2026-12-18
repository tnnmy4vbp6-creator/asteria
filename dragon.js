// Auralis. Each rigid part is batched in its joint's own coordinate system.
// The title, the naturalist's book and the adventure share this same rig.
function dragonJoint(parent, x, y, z) {
  const part = new THREE.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}
function dragonRod(parent, a, b, size, color) {
  const from = new THREE.Vector3(...a),
    to = new THREE.Vector3(...b);
  const mid = from.clone().lerp(to, 0.5);
  const bone = meshBox(
    parent,
    mid.x,
    mid.y,
    mid.z,
    size,
    from.distanceTo(to) + 0.05,
    size,
    color,
  );
  bone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  return bone;
}
function dragonWing(root, side) {
  const arm = dragonJoint(root, side * 0.83, 0.56, -0.8);
  const tip = dragonJoint(arm, side * 2.45, 0.65, -1.08);
  const indigo = 0x203455,
    gold = 0xf5a546,
    teal = 0x2cabac;
  // Fan of flight fingers. Two folds, with a bright edge and a scalloped web.
  function web(parent, points, hub) {
    const xyz = [],
      rgb = [];
    function vertex(p, color) {
      xyz.push(side * p[0], p[1], p[2]);
      rgb.push(...new THREE.Color(color).toArray());
    }
    const mirror = ([x, y, z]) => [x * side, y, z];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      const fold = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.17, (a[2] + b[2]) / 2 - 0.42];
      for (const [u, v] of [
        [a, fold],
        [fold, b],
      ]) {
        vertex(hub, 0x992d54);
        vertex(u, 0xff8736);
        vertex(v, 0xffcd6a);
        dragonRod(parent, mirror(u), mirror(v), 0.085, 0xc05842);
      }
    }
    for (const [i, p] of points.entries()) {
      dragonRod(parent, mirror(hub), mirror(p), i === 0 ? 0.31 : 0.15, indigo);
      if (i === 0)
        dragonRod(parent, mirror(hub), mirror([p[0], p[1] + 0.12, p[2] - 0.1]), 0.18, teal);
      meshBox(parent, ...mirror(p), 0.21, 0.2, 0.3, gold).rotation.x = 0.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    geo.computeVertexNormals();
    parent.add(
      new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
          roughness: 0.8,
          emissive: 0x53150b,
        }),
      ),
    );
    batchRigidParts(parent);
  }
  web(
    arm,
    [
      [0, 0, 0],
      [0.18, -0.34, 2.77],
      [1.5, -0.4, 3.54],
      [2.45, -0.3, 2.92],
    ],
    [2.45, 0.65, -1.08],
  );
  for (let i = 0; i < 3; i++) {
    const x = 0.38 + i * 0.41;
    meshBox(
      arm,
      side * x,
      x * 0.32 + 0.09,
      -x * 0.45,
      0.45,
      0.26,
      0.56,
      i === 1 ? gold : teal,
    ).rotation.z = side * 0.28;
  }
  dragonRod(tip, [0, 0, 0], [0.42 * side, 0.61, -0.58], 0.24, gold);
  web(
    tip,
    [
      [4.25, -0.65, 1.02],
      [3.55, -0.84, 2.79],
      [2.25, -1.08, 4.35],
      [0.92, -1.12, 4.68],
      [0, -0.95, 4],
    ],
    [0, 0, 0],
  );
  batchRigidParts(arm);
  return { arm, tip, side };
}
function makeDragonModel() {
  const root = new THREE.Group();
  const rig = { root, wings: [], eyes: [], legs: [], tail: [], neck: [], locks: [] };
  const navy = 0x14334f,
    ocean = 0x156c84,
    teal = 0x21a8a4,
    mint = 0x7de2c7,
    peach = 0xffc575,
    cream = 0xffedb5,
    amber = 0xe8812a,
    ink = 0x111f38;
  const box = meshBox;
  // Deep chest, overlapping rows of scales, and the long ventral shield.
  box(root, 0, 0.03, 0.02, 2.06, 1.72, 3.5, navy);
  box(root, 0, 0.13, -0.78, 2.32, 1.64, 1.91, ocean);
  box(root, 0, 0.24, 1.77, 1.66, 1.24, 1.3, ocean);
  for (let i = 0; i < 6; i++) {
    const width = 1.6 - 0.064 * i,
      z = -1.52 + i * 0.62;
    box(root, 0, -0.78 + i * 0.046, z, width, 0.51, 0.73, i % 2 ? peach : cream).rotation.x =
      0.16;
    box(root, 0, 0.84, z, width, 0.38, 0.78, i % 2 ? ocean : teal).rotation.x = 0.2;
    for (const s of [-1, 1]) {
      box(
        root,
        s * (1.12 - 0.05 * i),
        0.27,
        z,
        0.31,
        0.92,
        0.78,
        i % 2 ? ocean : teal,
      ).rotation.x = 0.36;
      box(
        root,
        s * (1.17 - 0.05 * i),
        -0.17,
        z,
        0.18,
        0.43,
        0.48,
        i % 2 ? mint : teal,
      ).rotation.x = 0.75;
    }
    if (i > 3) box(root, 0, 1.2, z, 0.36, 0.78, 0.46, amber).rotation.x = 0.58;
  }
  const neck = dragonJoint(root, 0, 0.12, -1.37);
  let link = neck;
  for (let i = 0; i < 3; i++) {
    rig.neck.push(link);
    const w = 1.44 - i * 0.14;
    box(link, 0, 0, -0.38, w, w, 0.99, i % 2 ? ocean : teal);
    box(link, 0, -w * 0.44, -0.38, w * 0.75, 0.34, 0.94, i % 2 ? cream : peach);
    box(link, 0, w * 0.53, -0.3, 0.33, 0.68, 0.48, amber).rotation.x = 0.66;
    for (const s of [-1, 1])
      box(link, s * w * 0.5, 0.1, -0.28, 0.19, 0.54, 0.56, i % 2 ? teal : ocean).rotation.x =
        0.7;
    batchRigidParts(link);
    link = dragonJoint(link, 0, 0, -0.74);
  }
  const head = (rig.head = link),
    jaw = (rig.jaw = dragonJoint(head, 0, -0.24, -0.35));
  box(head, 0, 0.17, -0.37, 2, 1.49, 1.66, ocean);
  box(head, 0, 0.85, -0.46, 1.5, 0.4, 1.41, teal);
  box(head, 0, 0.41, -1.26, 0.94, 0.71, 0.58, teal);
  box(head, 0, -0.1, -1.62, 1.38, 0.49, 1.06, teal);
  box(head, 0, -0.025, -1.93, 1.31, 0.34, 0.59, mint);
  box(head, 0, -0.29, -1.71, 1.37, 0.13, 1, ink);
  box(jaw, 0, -0.35, -1.03, 1.33, 0.35, 1.72, peach);
  box(jaw, 0, -0.13, -1.06, 1.31, 0.16, 1.56, 0x762640);
  box(jaw, 0, -0.04, -1.32, 0.82, 0.09, 0.9, 0xec6a72);
  rig.throat = box(jaw, 0, -0.02, -0.64, 0.8, 0.42, 0.76, 0xff6821);
  rig.throat.material.emissive.setHex(0xff7416);
  box(head, 0, 1, -1.16, 0.41, 0.42, 0.28, peach).rotation.z = Math.PI / 4;
  for (const s of [-1, 1]) {
    const eye = dragonJoint(head, s * 0.733, 0.49, -1.24);
    eye.rotation.y = -s * 0.32;
    box(eye, 0, 0, 0, 0.64, 0.65, 0.23, ink);
    box(eye, 0, 0.01, -0.086, 0.53, 0.54, 0.18, 0xffbf39);
    box(eye, -s * 0.05, -0.015, -0.162, 0.24, 0.46, 0.13, ink);
    box(eye, -0.073, 0.126, -0.237, 0.153, 0.164, 0.045, 0xfffef3);
    box(eye, s * 0.16, -0.145, -0.191, 0.096, 0.082, 0.043, cream);
    batchRigidParts(eye);
    rig.eyes.push(eye);
    box(head, s * 0.75, 0.91, -1.14, 0.78, 0.22, 0.52, mint).rotation.z = s * 0.19;
    box(head, s * 0.43, -0.028, -2.201, 0.21, 0.128, 0.12, ink);
    for (let i = 0; i < 3; i++) {
      box(head, s * 0.605, -0.405, -2 + i * 0.33, 0.135, i === 0 ? 0.315 : 0.2, 0.139, cream);
      box(
        head,
        s * 1.04,
        0.24 + i * 0.23,
        -0.76 + i * 0.24,
        0.18,
        0.26,
        0.25,
        mint,
      ).rotation.x = 0.75;
      const frill = box(
        head,
        s * (1.11 + 0.08 * i),
        0.08 + i * 0.18,
        0.18 + i * 0.22,
        0.43,
        0.53,
        1.49,
        i === 1 ? amber : teal,
      );
      frill.rotation.set(0.16 + i * 0.25, s * 0.66, 0);
    }
    // Swept, segmented horns terminate in a pale cap.
    for (const [x, y, z, w, h, color] of [
      [0.67, 1, 0.04, 0.48, 0.74, amber],
      [0.82, 1.43, 0.4, 0.36, 0.72, peach],
      [0.94, 1.78, 0.74, 0.24, 0.62, cream],
    ]) {
      const horn = box(head, s * x, y, z, w, h, w, color);
      horn.rotation.set(0.74, 0, -s * 0.27);
    }
    for (const z of [-1.12, 1.22]) {
      const leg = dragonJoint(root, s * 0.88, -0.25, z);
      const paw = dragonJoint(leg, 0, -1.53, 0.1);
      box(leg, 0, -0.21, 0.06, 0.73, 0.92, 0.83, ocean).rotation.x = -0.25;
      box(leg, 0, -0.99, 0.16, 0.51, 0.98, 0.59, navy).rotation.x = 0.18;
      box(leg, 0, -1.38, 0.11, 0.62, 0.3, 0.7, teal);
      box(paw, 0, -0.14, -0.2, 0.73, 0.42, 0.92, ocean);
      for (const x of [-0.25, 0, 0.25])
        box(paw, x, -0.21, -0.74, 0.19, 0.21, 0.47, cream).rotation.x = -0.33;
      batchRigidParts(paw);
      batchRigidParts(leg);
      rig.legs.push({ leg, paw, side: s });
    }
    rig.wings.push(dragonWing(root, s));
  }
  batchRigidParts(jaw);
  batchRigidParts(head);
  link = dragonJoint(root, 0, 0.1, 2.05);
  for (let i = 0; i < 8; i++) {
    const a = 1.28 - i * 0.128;
    rig.tail.push(link);
    box(link, 0, 0, 0.39, a, a * 0.81, 0.98, i % 2 ? ocean : teal);
    box(link, 0, -a * 0.36, 0.39, a * 0.75, a * 0.2, 0.87, peach);
    box(link, 0, a * 0.57, 0.39, a * 0.36, 0.54, 0.37, i % 2 ? peach : amber).rotation.x =
      0.61;
    if (i === 7) {
      box(link, 0, 0, 1.05, 0.81, 0.22, 0.81, amber).rotation.y = 0.785;
      box(link, 0, 0.03, 1.06, 0.53, 0.25, 0.53, peach).rotation.y = 0.785;
    }
    batchRigidParts(link);
    if (i < 7) link = dragonJoint(link, 0, 0, 0.81);
  }
  // Two wing manacles and a gorget. The large fronts glow on the beat.
  for (const s of [-1, 1, 0]) {
    const lock = dragonJoint(
      s ? rig.wings[s === -1 ? 0 : 1].arm : neck,
      s * 1.55,
      s ? 0.44 : 0,
      s ? -0.68 : -0.32,
    );
    if (s) lock.rotation.set(0.13, -s * 1.09, s * 0.3);
    const size = s ? 0.65 : 1.04;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(size, 0.13, 5, 10),
      new THREE.MeshStandardMaterial({ color: 0x694e87, emissive: 0x301540 }),
    );
    lock.add(ring);
    const gem = box(lock, 0, -size, -0.16, 0.69, 0.69, 0.36, 0xd398ff);
    gem.rotation.z = Math.PI / 4;
    gem.material.emissive.setHex(0x9a48ef);
    for (const [x, y] of [
      [-0.27, 0],
      [0.27, 0],
      [0, 0.27],
      [0, -0.27],
    ])
      box(lock, x, -size + y, -0.31, 0.23, 0.23, 0.11, peach).rotation.z = Math.PI / 4;
    box(lock, 0, -size, -0.38, 0.138, 0.3, 0.1, ink);
    batchRigidParts(lock, [gem]);
    rig.locks.push({ lock, ring, gem });
  }
  const rider = (rig.rider = dragonJoint(root, 0, 1.06, 0.37));
  box(rider, 0, 0, 0, 1.82, 0.38, 1.25, 0x8e4538);
  box(rider, 0, 0.49, 0, 0.72, 0.83, 0.49, 0x275b72);
  box(rider, 0, 0.93, 0, 0.9, 0.18, 0.6, amber);
  box(rider, 0, 1.34, 0, 0.81, 0.81, 0.82, 0xdb9562);
  box(rider, 0, 1.63, 0.02, 0.94, 0.49, 0.93, navy);
  box(rider, 0, 1.34, 0.4, 0.8, 0.51, 0.19, navy);
  box(rider, 0, 0.69, 0.36, 0.5, 0.49, 0.16, peach);
  for (const s of [-1, 1]) {
    box(rider, s * 0.59, 0.15, -0.09, 0.34, 0.34, 0.73, ink);
    box(rider, s * 0.82, -0.09, -0.29, 0.34, 0.74, 0.4, ink);
    dragonRod(rider, [s * 0.43, 0.79, 0], [s * 0.54, 0.5, -0.65], 0.255, teal);
    box(rider, s * 0.54, 0.49, -0.7, 0.26, 0.25, 0.24, peach);
  }
  batchRigidParts(rider);
  batchRigidParts(root);
  poseDragon(rig);
  return rig;
}
function poseDragon(
  rig,
  t = 0,
  { hits = 0, open = false, breath = 0, ground = 0, riding = false, bank = 0 } = {},
) {
  const flap = Math.sin(t * 3.86),
    sway = Math.sin(t * 1.85);
  rig.rider.visible = riding;
  rig.neck.forEach((joint, i) => {
    joint.rotation.x = [0.62, 0.26, -0.45][i] + sway * 0.046 - breath * 0.14;
    joint.rotation.y = Math.sin(t * 1.2 - i * 0.31) * 0.047 - bank * 0.18;
  });
  rig.head.rotation.set(
    -0.74 + Math.cos(t * 2.5) * 0.056 - breath * 0.12,
    0.085 * sway,
    -0.08 * sway,
  );
  rig.jaw.rotation.x = -0.03 - 0.053 * (1 + sway) - breath * 0.59;
  rig.throat.material.emissiveIntensity = 0.1 + breath * 2;
  for (const eye of rig.eyes)
    eye.scale.y = 0.09 + 0.91 * Math.min(1, Math.abs(((t + 1.3) % 4.7) - 2.35) * 9);
  rig.tail.forEach((joint, i) => {
    joint.rotation.y = Math.sin(t * 2.37 - i * 0.54) * 0.146 + 0.13 * ground - bank * 0.25;
    joint.rotation.x = (i === 0 ? 0.27 : -0.04) + Math.cos(t * 2 - i * 0.49) * 0.045;
  });
  for (const { leg, paw, side } of rig.legs) {
    leg.rotation.x = (-0.8 + 0.11 * side * sway) * (1 - ground);
    paw.rotation.x = -leg.rotation.x * 0.48;
  }
  for (const { side, arm, tip } of rig.wings) {
    arm.rotation.z = side * ((0.15 + 0.48 * flap) * (1 - ground) + ground * 0.98);
    arm.rotation.y = -side * (0.04 + ground * 0.58);
    tip.rotation.z =
      side * ((0.22 + 0.48 * Math.sin(t * 3.86 - 0.84)) * (1 - ground) - ground * 1.66);
    tip.rotation.y = -side * (ground * 1.06 + 0.06);
  }
  rig.locks.forEach(({ lock, ring, gem }, i) => {
    lock.visible = hits <= i;
    if (!lock.visible) return;
    const ready = open && i === hits;
    const color = ready ? 0x24f7d8 : 0xb668ff;
    ring.material.emissive.setHex(color);
    ring.material.emissiveIntensity = ready ? 1.4 : 0.6;
    gem.material.emissive.setHex(color);
    gem.material.emissiveIntensity = 1.1 + 0.4 * Math.sin(t * 6 + i);
  });
}
function dragonMounted() {
  return !!ember?.flight;
}

// The mount is transient. A save only records the opened sky chests, never
// an airborne pose. Returning, falling or reloading uses the arena checkpoint.
const dragonCaches = [
  { id: 'forge', label: 'La forge', x: 38.5, y: 19, z: 39 },
  { id: 'portail', label: 'Le portail', x: 38.5, y: 19, z: 63 },
  { id: 'aiguille', label: 'L’aiguille', x: 60.5, y: 22, z: 41 },
];
function makeDragonCaches() {
  ember.caches = dragonCaches.map((site) => {
    const anchor = dragonJoint(scene, site.x, site.y, site.z);
    const chest = dragonJoint(anchor, 0, 0, 0);
    meshBox(chest, 0, 0, 0, 1.9, 1.33, 1.4, 0x9b472a);
    for (const s of [-1, 1]) meshBox(chest, s * 0.67, 0, 0, 0.2, 1.45, 1.54, 0xffc248);
    meshBox(chest, 0, 0.16, 0, 2, 0.15, 1.51, 0x503439);
    for (const s of [-1, 1]) meshBox(chest, 0, 0.11, s * 0.75, 0.34, 0.48, 0.16, 0xffce52);
    batchRigidParts(chest);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.13, 4, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd568 }),
    );
    anchor.add(halo);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      meshBox(
        anchor,
        Math.sin(a) * 3,
        Math.cos(a) * 3,
        0,
        0.42,
        0.42,
        0.36,
        0xffdd85,
      ).rotation.z = Math.PI / 4;
    }
    batchRigidParts(anchor);
    anchor.visible = false;
    return { anchor, site, chest };
  });
}
function dragonTreasure() {
  return ember.caches.find((c) => !S.legends.treasures.includes(c.site.id));
}
// The dragon and the centre of each ring need the same clearance, including
// the wing tips. A saved tower can be taller than the manual flight ceiling.
function dragonClearance(cx, cz) {
  let safe = 15;
  for (let x = Math.max(0, cx - 7); x <= Math.min(VW - 1, cx + 7); x++)
    for (let z = Math.max(0, cz - 7); z <= Math.min(VD - 1, cz + 7); z++)
      for (let y = VH - 1; y > safe - 5; y--) {
        if (world.get(x, y, z)) {
          safe = y + 5;
          break;
        }
      }
  return safe;
}
function mountDragon() {
  if (!ember || S.ember.hits !== 3 || dragonMounted()) return;
  closeModal();
  legendSeen('dragon');
  $('toasts').replaceChildren();
  document.body.classList.add('dragon-flight');
  const controls = document.createElement('div');
  controls.id = 'dragonFlight';
  controls.innerHTML = `
    <div id="dragonCompass" aria-live="polite"></div>
    <div class="dragon-altitude"><button id="dragonUp" title="Monter (Espace)">↑ Monter</button><button id="dragonDown" title="Descendre (Maj)">↓ Descendre</button></div>
    <button id="dragonLand" title="Retour à l’arène (E)">Atterrir</button>
    <div class="dragon-keys">Flèches · Piloter &nbsp; Espace / Maj · Altitude &nbsp; E · Atterrir</div>`;
  $('hud').append(controls);
  for (const [id, key] of [
    ['dragonUp', ' '],
    ['dragonDown', 'shift'],
  ]) {
    const b = $(id);
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      keys[key] = true;
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        () => {
          keys[key] = false;
        };
  }
  $('dragonLand').onclick = landDragon;
  // Recheck on each take-off. A player may build or remove a tower between flights.
  for (const { site, anchor } of ember.caches) {
    anchor.position.y = Math.max(
      site.y,
      dragonClearance(Math.floor(site.x), Math.floor(site.z)),
    );
  }
  ember.flight = { height: 19, bank: 0, speed: 0, age: 0, landing: null };
  player.pos.set(38.5, 8.15, 13);
  player.velY = 0;
  player.yaw = Math.PI;
  player.pitch = 0;
  ember.dragon.position.copy(player.pos);
  ember.dragon.rotation.set(0, player.yaw, 0, 'YXZ');
  dragonMove(0);
  animateDragon(0, false);
  updateHUD();
  sfx('jump');
}
function landDragon() {
  if (!dragonMounted() || ember.flight.landing) return;
  stopInput();
  const from = player.pos.clone(),
    to = new THREE.Vector3(38.5, 8.15, 13);
  ember.flight.landing = {
    from,
    to,
    t: 0,
    duration: Math.min(7, 3 + from.distanceTo(to) / 16),
  };
  $('dragonLand').disabled = true;
  $('dragonLand').textContent = 'Retour…';
  sfx('open');
}
function endDragonFlight() {
  if (!dragonMounted()) return;
  ember.flight = null;
  stopInput();
  $('dragonFlight')?.remove();
  document.body.classList.remove('dragon-flight');
  for (const c of ember.caches) c.anchor.visible = false;
  hand.visible = true;
}
function dragonHeading(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
function dragonMove(dt) {
  if (!dragonMounted()) return false;
  const f = ember.flight,
    p = player.pos;
  const clamp = THREE.MathUtils.clamp;
  const landing = f.landing;
  f.age += dt;
  if (landing) {
    // Smooth recall from anywhere, then a short vertical glide onto the basalt.
    const u = Math.min(1, (landing.t += dt) / landing.duration);
    const progress = THREE.MathUtils.smoothstep(u, 0.13, 0.74);
    const { from, to } = landing;
    p.lerpVectors(from, to, progress);
    const cruise = Math.max(from.y, VH + 4);
    p.y =
      from.y +
      (cruise - from.y) * THREE.MathUtils.smoothstep(u, 0, 0.25) -
      (cruise - to.y) * THREE.MathUtils.smoothstep(u, 0.68, 1);
    const toward = Math.atan2(from.x - to.x, from.z - to.z);
    const yaw = u < 0.56 ? toward : Math.PI;
    player.yaw += dragonHeading(yaw - player.yaw) * Math.min(1, dt * 4);
    f.bank *= Math.exp(-dt * 3);
    f.speed = 0;
    if (u >= 1) {
      emberCheckpoint();
      updateHUD();
      saveGame(false);
      toast('Au sol ! Avec la main, tu peux repartir en vol.');
      return true;
    }
  } else {
    const turn = clamp(
      +!!(keys.arrowleft || keys.a || keys.q) -
        (keys.arrowright || keys.d ? 1 : 0) -
        stickInput.x,
      -1,
      1,
    );
    const power = clamp(
      (keys.w || keys.z || keys.arrowup ? 1 : 0) -
        (keys.s || keys.arrowdown ? 1 : 0) -
        stickInput.y,
      -1,
      1,
    );
    const vertical = (keys[' '] ? 1 : 0) - (keys.shift ? 1 : 0);
    f.speed += (power * 9.5 - f.speed) * Math.min(1, dt * 4.8);
    f.bank += (turn * 0.42 - f.bank) * Math.min(1, dt * 4);
    f.height = clamp(f.height + vertical * dt * 7, 15, 32);
    player.yaw += turn * dt * 1.35;
    p.x = clamp(p.x - Math.sin(player.yaw) * f.speed * dt, 6, 74);
    p.z = clamp(p.z - Math.cos(player.yaw) * f.speed * dt, 6, 74);
    // Blocks cannot change during flight. Scan only on entering a new cell.
    const cx = Math.floor(p.x),
      cz = Math.floor(p.z);
    if (cx !== f.cx || cz !== f.cz) {
      f.cx = cx;
      f.cz = cz;
      f.clearance = dragonClearance(cx, cz);
      // Start climbing before the ring even when the obstacle is on its far side.
      for (const { site, anchor } of ember.caches) {
        if (
          anchor.position.y > site.y &&
          Math.abs(cx - Math.floor(site.x)) <= 7 &&
          Math.abs(cz - Math.floor(site.z)) <= 7
        )
          f.clearance = Math.max(f.clearance, anchor.position.y);
      }
    }
    p.y += (Math.max(f.height, f.clearance) - p.y) * Math.min(1, dt * 2.35);
    for (const c of ember.caches) {
      if (S.legends.treasures.includes(c.site.id)) continue;
      if (p.distanceTo(c.anchor.position) < 4.4) {
        S.legends.treasures.push(c.site.id);
        give({ emerald: 2 });
        c.anchor.visible = false;
        sfx('success');
        toast(c.site.label + ' · +2 émeraudes !');
        saveGame(false);
        updateHUD();
      }
    }
  }
  ember.dragon.position.copy(p);
  ember.dragon.rotation.set(
    clamp((Math.max(f.height, f.clearance) - p.y) * 0.055, -0.26, 0.3),
    player.yaw,
    f.bank,
    'YXZ',
  );
  const back = clamp(12.5 / camera.aspect, 11, 18);
  camera.position.set(
    p.x + Math.sin(player.yaw) * back,
    p.y + back * 0.56,
    p.z + Math.cos(player.yaw) * back,
  );
  camera.rotation.set(-0.42, player.yaw, f.bank * 0.13, 'YXZ');
  hand.visible = false;
  nearObject = target = null;
  outline.visible = false;
  const next = dragonTreasure();
  let label = 'Tous les coffres sont ouverts !';
  if (landing) label = 'Retour guidé vers l’arène';
  else if (next) {
    const c = next.anchor.position;
    const ang = dragonHeading(Math.atan2(p.x - c.x, p.z - c.z) - player.yaw);
    const distance = Math.round(Math.hypot(p.x - c.x, p.z - c.z));
    const arrow = distance < 2 ? '' : Math.abs(ang) < 0.21 ? '↑ ' : ang > 0 ? '↶ ' : '↷ ';
    // Don't ask for an impossible descent while clearing an obstacle.
    const alt =
      p.y > c.y + 3 && f.clearance <= c.y + 3 && f.height > c.y + 3
        ? ' · Descends'
        : p.y < c.y - 3 && Math.max(f.height, f.clearance) < c.y - 3
          ? ' · Monte'
          : '';
    // Keep the approach to a high ring visible on a narrow phone.
    const range = alt && innerWidth < 500 ? '' : ' · ' + distance + ' m';
    label = arrow + next.site.label + range + alt;
  }
  if ($('dragonCompass').textContent !== label) $('dragonCompass').textContent = label;
  return true;
}

// The protection, prisms and nests remain in the arena after each lesson.
// Reconstruct them from the saved ray/lock state instead of writing to S.edits.
const dragonLanes = [34.5, 38.5, 42.5];
const dragonWallZ = 17.75;
const dragonColors = [0x4988ff, 0xffcb35, 0xfb5041];
function dragonArena() {
  const rig = (ember.rig = makeDragonModel());
  ember.dragon = rig.root;
  ember.dragon.position.set(38.5, 12, 10);
  ember.dragon.rotation.order = 'YXZ';
  ember.dragon.rotation.y = Math.PI;
  scene.add(rig.root);
  const city = dragonJoint(scene, 0, 0, 0);
  for (let i = 0; i < 60; i++) {
    const angle = i * 2.4,
      d = 48 + rand(i, 67) * 17;
    const h = 5 + rand(i, 85) * 12;
    const x = 38 + Math.sin(angle) * d,
      z = 38 + Math.cos(angle) * d;
    meshBox(city, x, h / 2, z, 7, h, 7, 0x443353);
    meshBox(city, x, h, z, 4, 3.8, 4, 0x644359);
    if (i % 3 === 0) meshBox(city, x, h + 2, z, 1.3, 5, 1.3, 0xdc653f);
  }
  for (const [x, z, r] of [
    [38.5, 13, 9.5],
    [38.5, 13, 9.88],
    [38.5, 13, 4.2],
  ]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.18, 12),
      new THREE.MeshBasicMaterial({ color: 0xc78152 }),
    );
    ring.position.set(x, 6.021, z);
    ring.rotation.x = -Math.PI / 2;
    city.add(ring);
  }
  for (let i = 0; i < 180; i++) {
    const x = rand(i, 13) * 94 - 7,
      z = rand(i, 12) * 94 - 7;
    meshBox(
      city,
      x,
      2.127,
      z,
      0.28 + rand(i, 11) * 1.6,
      0.02,
      0.29,
      i % 3 ? 0xff7c30 : 0xffcd6f,
    );
  }
  batchRigidParts(city);
  // A soft violet sky fading into the gold of the horizon.
  const sky = new THREE.SphereGeometry(102, 32, 18);
  const colors = [];
  for (let i = 0; i < sky.attributes.position.count; i++) {
    const h = sky.attributes.position.getY(i) / 102;
    const c = new THREE.Color(0xf19a69).lerp(
      new THREE.Color(0x483a6b),
      THREE.MathUtils.smoothstep(h, -0.16, 0.33),
    );
    c.lerp(new THREE.Color(0x171732), THREE.MathUtils.smoothstep(h, 0.28, 0.84));
    colors.push(...c.toArray());
  }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ember.sky = new THREE.Mesh(
    sky,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  ember.sky.renderOrder = -10;
  scene.add(ember.sky);
  const stars = dragonJoint(ember.sky, 0, 0, 0);
  for (let i = 0; i < 220; i++) {
    const a = rand(i, 82) * Math.PI * 2,
      b = rand(i, 81) * 1.3 + 0.21;
    const d = 93 * Math.cos(b),
      sz = 0.1 + rand(i, 67) * 0.32;
    meshBox(stars, d * Math.sin(a), 93 * Math.sin(b), d * Math.cos(a), sz, sz, sz, 0xffe6a8);
  }
  batchRigidParts(stars);
  stars.children[0].material = new THREE.MeshBasicMaterial({
    color: 0xffe8c1,
    fog: false,
    depthWrite: false,
  });
  stars.children[0].renderOrder = -9;
  ember.lanes = dragonLanes.map((x, i) => {
    const lane = dragonJoint(scene, x, 6.02, dragonWallZ);
    const wall = dragonJoint(lane, 0, 0, 0);
    for (let a = -1; a <= 1; a++) {
      meshBox(wall, a * 1.04, 0.56, 0, 1.02, 1.1, 0.81, 0x346978);
      meshBox(wall, a * 1.04, 1.14, 0, 1.03, 0.22, 0.85, 0x84e8c8);
      meshBox(wall, a * 1.04, 0.64, 0.41, 0.42, 0.42, 0.11, 0xf6be58).rotation.z = 0.785;
    }
    batchRigidParts(wall);
    const nest = dragonJoint(lane, 0, 0, 3.55);
    meshBox(nest, 0, 0.08, 0, 2.11, 0.16, 1.72, 0x7d4637);
    for (const s of [-1, 1]) {
      meshBox(nest, 0, 0.28, s * 0.8, 2.15, 0.42, 0.28, 0xc17c3e);
      meshBox(nest, s * 0.95, 0.28, 0, 0.24, 0.42, 1.6, 0xe29b54);
    }
    batchRigidParts(nest);
    nest.scale.setScalar(0.91);
    const egg = dragonJoint(nest, 0, 0.62, 0);
    meshBox(egg, 0, 0, 0, 0.92, 0.89, 0.92, 0xffdab1);
    meshBox(egg, 0, 0.61, 0, 0.68, 0.44, 0.68, 0xffe5b3);
    meshBox(egg, 0, 0.16, 0, 0.95, 0.18, 0.95, 0xe3955a);
    batchRigidParts(egg);
    const hatch = dragonJoint(nest, 0, 0.78, 0);
    meshBox(hatch, 0, 0.2, 0, 1.16, 1.14, 0.91, 0x41bdb4);
    meshBox(hatch, 0, 0.07, 0.5, 0.75, 0.49, 0.5, 0xa9dca0);
    for (const s of [-1, 1]) {
      meshBox(hatch, 0.38 * s, 0.42, 0.47, 0.21, 0.27, 0.12, 0x1d2541);
      meshBox(hatch, 0.4 * s, 0.88, -0.08, 0.22, 0.58, 0.21, 0xffd163).rotation.z = -s * 0.35;
      meshBox(hatch, 0.64 * s, 0.13, 0, 0.5, 0.42, 0.3, 0xfc8b38).rotation.z = s * 0.62;
    }
    batchRigidParts(hatch);
    const base = dragonJoint(lane, 0, 0, -2.36);
    meshBox(base, 0, 0.17, 0, 1.21, 0.34, 1.21, 0x604a64);
    meshBox(base, 0, 0.39, 0, 1, 0.14, 1, 0xffbe5c);
    batchRigidParts(base);
    const prism = emberPart(base, 0, 1.25, 0, 0.88, 1.24, 0.88, dragonColors[i], true);
    prism.rotation.z = 0.51;
    const feed = Array.from({ length: 5 }, (_, j) => {
      const crystal = emberPart(
        nest,
        -0.9 + j * 0.45,
        0.68,
        0.99,
        0.29,
        0.29,
        0.29,
        0x58ede4,
        true,
      );
      crystal.rotation.z = 0.785;
      return crystal;
    });
    const path = emberPart(lane, 0, 0.04, -1.5, 0.27, 0.04, 9.6, 0xff932d, true);
    const pole = emberPart(lane, 0, 1.67, -6.4, 0.51, 3.34, 0.5, 0xff7832, true);
    const beam = emberPart(lane, 0, 0, 0, 0.1, 0.1, 0.1, 0x66ffe0, true);
    return { wall, nest, egg, hatch, prism, feed, path, pole, beam };
  });
  ember.warnings = Array.from({ length: 5 }, () => {
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0, 2.5, 32),
      new THREE.MeshBasicMaterial({
        color: 0xff7638,
        transparent: true,
        opacity: 0.43,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const rim = new THREE.Mesh(
      new THREE.RingGeometry(2.27, 2.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xffcf5a, side: THREE.DoubleSide }),
    );
    disc.add(rim);
    disc.rotation.x = -Math.PI / 2;
    disc.visible = false;
    scene.add(disc);
    return disc;
  });
  ember.warning = ember.warnings[0];
  ember.flames = Array.from({ length: 24 }, (_, i) => {
    const p = emberPart(scene, 0, 0, 0, 0.4, 0.4, 0.4, i % 2 ? 0xfc561a : 0xffcb49, true);
    p.visible = false;
    return p;
  });
  ember.shards = Array.from({ length: 13 }, (_, i) => {
    const chip = emberPart(scene, 0, 0, 0, 0.2, 0.3, 0.2, i % 3 ? 0x46dfbd : 0xffedaa, true);
    chip.visible = false;
    return chip;
  });
  makeDragonCaches();
  dragonProps();
}
function dragonProps(task = null) {
  const stage = S.ember.hits + (S.ember.charged ? 1 : 0);
  ember.lanes.forEach((lane, i) => {
    const { wall, egg, hatch, prism, feed, path, pole, beam } = lane;
    wall.visible = task?.walls ? task.walls[i] : stage > 0 && i !== 2;
    egg.visible = stage < 3;
    hatch.visible = stage >= 3;
    prism.visible = task?.prisms ? i < task.prisms : stage >= 2;
    feed.forEach((c, j) => (c.visible = task?.counts ? j < task.counts[i] : false));
    path.visible = pole.visible = !!task?.walls && i !== 2;
    if (path.visible) {
      path.scale.z = wall.visible ? 6.3 : 9.6;
      path.position.z = wall.visible ? -3.15 : -1.5;
    }
    beam.visible = false;
  });
}
function dragonProtected(x, z) {
  return (
    z >= dragonWallZ &&
    ember.lanes.some(({ wall }, i) => wall.visible && Math.abs(dragonLanes[i] - x) < 1.64)
  );
}
function dragonCue(open) {
  if (!S.settings.sound) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const start = audioContext.currentTime;
    for (const [i, hz] of (open ? [523, 659, 784] : [122, 98, 73]).entries()) {
      const tone = audioContext.createOscillator(),
        gain = audioContext.createGain(),
        t = start + i * 0.13;
      tone.type = open ? 'sine' : 'triangle';
      tone.frequency.setValueAtTime(hz, t);
      tone.frequency.exponentialRampToValueAtTime(hz * (open ? 1.02 : 0.68), t + 0.45);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(open ? 0.055 : 0.12, t + 0.037);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      tone.connect(gain);
      gain.connect(audioContext.destination);
      tone.start(t);
      tone.stop(t + 0.6);
    }
  } catch {
    /* Silent devices still have the countdown and rings. */
  }
}
function dragonPoseAt(time, combat, dt) {
  const s = S.ember,
    phase = ember.bossTime % 12,
    t = time * 0.36,
    rig = ember.rig;
  let bank = 0,
    ground = 0,
    breath = 0;
  if (dragonMounted()) {
    const f = ember.flight;
    bank = f.bank;
    ground = 1 - THREE.MathUtils.smoothstep(player.pos.y, 8.15, 12);
  } else {
    const landed = s.hits === 3,
      attacking = combat && phase < 4,
      open = combat && emberVulnerable();
    const diving = attacking ? THREE.MathUtils.smoothstep(phase, 1, 3) : 0;
    const sign = s.hits === 1 ? -1 : 1;
    const dest = new THREE.Vector3(
      38.5 + Math.sin(t) * 10,
      14.4 + Math.sin(2 * t) * 2.1,
      13 + Math.cos(t) * 6,
    );
    let yaw = Math.atan2(-Math.cos(t), Math.sin(t) * 0.62),
      pitch = 0.11 * Math.cos(2 * t);
    bank = -0.36;
    if (landed) {
      dest.set(38.5, 8.15, 10.6);
      yaw = Math.PI;
      pitch = bank = 0;
    } else if (open || attacking) {
      const offset = attacking ? sign * (1 - diving) * 6 : Math.sin(time * 0.72) * 1.55;
      const altitude = attacking ? 15 - 5 * diving : 10.8 + 0.28 * Math.sin(time * 2.9);
      dest.set(38.5 + offset, altitude, 7.15 + diving * 2.5);
      const aim = attacking ? ember.warning.position : player.pos;
      yaw = Math.atan2(dest.x - aim.x, dest.z - aim.z);
      pitch = attacking ? -0.22 * diving : 0;
      bank = attacking ? -sign * 0.35 * (1 - diving) : 0.045 * Math.sin(time * 2);
      breath = attacking ? THREE.MathUtils.smoothstep(phase, 0.7, 2.65) : 0;
    }
    const a = Math.min(1, dt * 3);
    rig.root.position.lerp(dest, a);
    rig.root.rotation.y += dragonHeading(yaw - rig.root.rotation.y) * a;
    rig.root.rotation.x += (pitch - rig.root.rotation.x) * a;
    rig.root.rotation.z += (bank - rig.root.rotation.z) * a;
    if (landed) ground = 1 - THREE.MathUtils.smoothstep(rig.root.position.y, 8.15, 10.8);
  }
  poseDragon(rig, time, {
    hits: s.hits,
    open: combat && emberVulnerable(),
    bank,
    breath,
    ground,
    riding: dragonMounted(),
  });
}
function animateDragon(dt, combat) {
  ember.sky.position.copy(camera.position);
  const s = S.ember;
  if (combat) ember.bossTime += dt;
  const phase = ember.bossTime % 12,
    cycle = Math.floor(ember.bossTime / 12);
  const quantity = 1 + s.hits * 2;
  if (combat && ember.cycle !== cycle) {
    ember.cycle = cycle;
    ember.fired = false;
    ember.chimed = false;
    ember.warnings.forEach((ring, i) => {
      const [x, z] = [
        [0, 0],
        [4, 0],
        [-4, 0],
        [0, 4],
        [0, -4],
      ][i];
      ring.position.set(player.pos.x + x, 6.045 + i * 0.004, player.pos.z + z);
    });
    dragonCue(false);
  }
  ember.warnings.forEach((ring, i) => {
    ring.visible = combat && phase < 4 && i < quantity;
    ring.material.opacity = phase < 3 ? 0.36 + 0.16 * Math.sin(phase * 11) : 0.78;
  });
  if (combat && phase >= 3 && !ember.fired) {
    ember.fired = true;
    const p = player.pos,
      hit = ember.warnings
        .slice(0, quantity)
        .some((ring) => Math.hypot(p.x - ring.position.x, p.z - ring.position.z) < 2.5);
    if (hit && !s.assisted && !dragonProtected(p.x, p.z)) {
      S.health -= 18;
      sfx('wrong');
      if (S.health <= 0) {
        S.health = 100;
        emberCheckpoint();
        toast('Tu reprends des forces. Tes progrès sont gardés.');
      } else toast('Sors des cercles orange ou rejoins un mur bleu.');
      updateHUD();
    }
  }
  if (combat && emberVulnerable() && !ember.chimed) {
    ember.chimed = true;
    dragonCue(true);
  }
  if (combat) {
    const cue = phase < 4 ? 'breath' : emberVulnerable() && s.charged ? 'ready' : 'wait';
    const prompt = $('interactPrompt');
    if (prompt.dataset.cue !== cue) prompt.dataset.cue = cue;
  } else if ($('interactPrompt').dataset.cue) delete $('interactPrompt').dataset.cue;
  dragonPoseAt(ember.time, combat, dt);
  const age = ember.time - ember.shotAt;
  ember.shards.forEach((chip, i) => {
    chip.visible = age < 0.8 && !dragonMounted();
    if (!chip.visible) return;
    const a = (2 * Math.PI * i) / ember.shards.length;
    const r = age * 3.1;
    chip.position.copy(ember.impact);
    chip.position.x += Math.cos(a) * r;
    chip.position.y += Math.sin(a) * r + 2 * age - 4 * age * age;
    chip.position.z += Math.sin(2 * a) * r;
    chip.scale.setScalar(0.32 * (1 - age / 0.8));
    chip.rotation.set(i, age * 8, age * 6);
  });
  const mouth = ember.rig.head.localToWorld(new THREE.Vector3(0, -0.52, -2.19));
  ember.flames.forEach((flame, i) => {
    flame.visible = combat && phase >= 3 && phase < 4;
    if (!flame.visible) return;
    const target = ember.warnings[i % quantity].position.clone();
    if (dragonProtected(target.x, target.z)) target.set(target.x, 7.19, dragonWallZ);
    const a = ((i + 0.3) / 24 + phase * 2) % 1;
    flame.position.lerpVectors(mouth, target, a);
    flame.position.y += Math.sin(a * Math.PI) * 0.52;
    flame.scale.setScalar(0.36 + a * 0.94);
    flame.rotation.set(ember.time + i, ember.time * 2, 0);
  });
  ember.lanes.forEach(({ prism, beam, hatch }, i) => {
    prism.rotation.y += dt * 1.25;
    hatch.position.y = 0.79 + Math.sin(ember.time * 2 + i) * 0.15;
    beam.visible = combat && prism.visible && emberVulnerable();
    if (beam.visible) {
      const from = prism.getWorldPosition(new THREE.Vector3());
      const to = ember.rig.locks[s.hits].gem.getWorldPosition(new THREE.Vector3());
      beam.position.copy(beam.parent.worldToLocal(from.clone().lerp(to, 0.5)));
      beam.scale.set(0.045, 0.045, from.distanceTo(to));
      beam.lookAt(to);
    }
  });
  for (const { site, anchor, chest } of ember.caches) {
    anchor.visible = dragonMounted() && !S.legends.treasures.includes(site.id);
    if (!anchor.visible) continue;
    chest.rotation.y = ember.time * 0.9;
    anchor.rotation.y = Math.atan2(player.pos.x - site.x, player.pos.z - site.z);
    chest.position.y = Math.sin(ember.time * 2) * 0.34;
  }
}

// A live view of the same arena, with the combat clock stopped. The portion
// of the canvas not occupied by the controls is the camera's framing guide.
function dragonWorkshop() {
  const stage = S.ember.hits;
  const titles = ['Protège les œufs', 'Aligne les cristaux', 'Nourris les petits'];
  const token = modal(
    titles[stage],
    'AURALIS · ENTRAVE ' + (stage + 1) + ' SUR 3',
    '<div class="dragon-task" id="dragonTask"></div>',
  );
  const task = $('dragonTask'),
    realm = ember;
  const lessonCamera = new THREE.PerspectiveCamera(49, 1, 0.1, 150);
  let previous = 0;
  let taskProps = {};
  function render(now) {
    if (modalToken !== token || realm !== ember) {
      if (realm === ember) dragonProps();
      return;
    }
    requestAnimationFrame(render);
    if (now - previous < 55) return;
    previous = now;
    const rect = $('modalBody').getBoundingClientRect();
    const side =
      rect.left > innerWidth * 0.3 && rect.top < innerHeight * 0.28 && innerHeight <= 540;
    const w = side ? rect.left : innerWidth,
      h = Math.max(1, side ? innerHeight : rect.top);
    const d = Math.max(15.5, (16.3 * h) / w);
    const z = dragonWallZ + (stage === 1 ? -2.65 : stage === 2 ? 1.55 : -1.4);
    lessonCamera.position.set(38.5, 6.5 + d * 0.76, z + d * 0.65);
    lessonCamera.lookAt(38.5, 6.5, z);
    lessonCamera.setViewOffset(w, h, 0, 0, innerWidth, innerHeight);
    const visible = hand.visible;
    hand.visible = outline.visible = false;
    for (const obj of [...ember.flames, ...ember.warnings, ...ember.shards])
      obj.visible = false;
    for (const bolt of ember.bolts) bolt.mesh.visible = false;
    ember.dragon.visible = false;
    dragonProps(taskProps);
    poseDragon(ember.rig, now * 0.001, { hits: S.ember.hits });
    ember.lanes.forEach(({ prism, hatch }, i) => {
      prism.rotation.y = now * 0.0018;
      hatch.position.y = 0.79 + Math.sin(now * 0.002 + i) * 0.15;
    });
    renderer.render(scene, lessonCamera);
    ember.dragon.visible = true;
    for (const bolt of ember.bolts) bolt.mesh.visible = true;
    hand.visible = visible;
  }
  requestAnimationFrame(render);
  function layout(instruction, controls, action) {
    task.innerHTML = `<p>${instruction}</p>${controls}
      <div id="dragonFeedback" role="status"></div>
      <div class="dragon-row"><button class="secondary" id="dragonHint">Indice</button>
      <button class="primary" id="dragonCheck">${action}</button></div>`;
    $('modalBody').scrollTop = 0;
  }
  function feedback(text) {
    $('dragonFeedback').textContent = text;
  }
  function error(id, text) {
    feedback(text);
    sfx('wrong');
    recordPractice(id, false);
  }
  function learn(id, text) {
    if (!S.journal.includes(id)) S.journal.push(id);
    S.notes[id] = text;
    recordPractice(id, true);
  }
  function ready(id, text) {
    if (S.ember.charged || modalToken !== token) return;
    S.ember.charged = true;
    learn(id, text);
    sfx('success');
    taskProps = {};
    dragonProps();
    // Everyone can now see the target from this protected launch point.
    emberCheckpoint();
    ember.bossTime = 0;
    ember.cycle = -1;
    updateHUD();
    task.innerHTML = `<div class="dragon-ready"><b>✦ Rayon chargé !</b>
      <p>${text}</p></div><p>Vise Auralis. Quand l’anneau devient turquoise, touche la main pour le briser.</p>
      <button class="primary" id="dragonResume">Retour dans l’arène</button>`;
    $('modalBody').scrollTop = 0;
    $('dragonResume').onclick = closeModal;
  }
  if (stage === 0) {
    const walls = (taskProps.walls = [false, false, false]);
    layout(
      'Deux traits orange montrent le trajet du feu. Place un mur sur chaque trajet. Touche à nouveau pour le retirer.',
      '<div class="dragon-row">' +
        ['Gauche', 'Milieu', 'Droite']
          .map((l, i) => `<button data-wall="${i}" aria-pressed="false">${l}</button>`)
          .join('') +
        '</div>',
      'Tester les murs',
    );
    task.querySelectorAll('[data-wall]').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (!walls[i] && walls.filter(Boolean).length === 2) {
            feedback('Tu as deux murs. Touche un mur pour le déplacer.');
            return;
          }
          walls[i] = !walls[i];
          b.setAttribute('aria-pressed', String(walls[i]));
          feedback(walls.filter(Boolean).length + ' / 2 murs posés');
          sfx('place');
        }),
    );
    $('dragonHint').onclick = () =>
      feedback('Suis les traits avec ton doigt. Que se passe-t-il devant le mur bleu ?');
    $('dragonCheck').onclick = () => {
      if (!walls[0] || !walls[1])
        return error(
          'ember:science',
          'Le feu passe encore ! Regarde quel œuf est au bout d’un trait.',
        );
      ready(
        'ember:science',
        'Un mur coupe le trajet du feu. Tu peux te mettre à l’abri derrière les murs bleus.',
      );
    };
  }
  if (stage === 1) {
    const line = 'Blue on the left. Yellow in the middle. Red on the right.';
    let n = 0;
    taskProps.prisms = 0;
    layout(
      'Écoute ou lis. Pose les couleurs de gauche à droite.',
      `<blockquote lang="en">${line}</blockquote>
      <div class="dragon-row">${[2, 0, 1].map((i) => `<button data-prism="${i}">${['◆ Bleu', '★ Jaune', '● Rouge'][i]}</button>`).join('')}</div>`,
      'Écouter',
    );
    function play() {
      speak(line, 'en-GB');
    }
    $('dragonCheck').onclick = play;
    $('dragonHint').onclick = () =>
      feedback(
        'Left = gauche. Middle = milieu. Right = droite. Blue = bleu, yellow = jaune, red = rouge.',
      );
    task.querySelectorAll('[data-prism]').forEach(
      (b) =>
        (b.onclick = () => {
          if (Number(b.dataset.prism) !== n)
            return error(
              'ember:colors',
              'Écoute encore le mot « ' + ['blue', 'yellow', 'red'][n] + ' ».',
            );
          b.disabled = true;
          taskProps.prisms = ++n;
          sfx('place');
          feedback(n + ' / 3 cristaux alignés');
          if (n === 3)
            ready(
              'ember:colors',
              'Bleu (blue) à gauche, jaune (yellow) au milieu, rouge (red) à droite. Les rayons montrent où viser.',
            );
        }),
    );
    if (S.settings.sound && 'speechSynthesis' in window) play();
  }
  if (stage === 2) {
    const counts = (taskProps.counts = [0, 0, 0]),
      each = S.settings.difficulty,
      total = 3 * each;
    const left = () => total - counts.reduce((sum, n) => sum + n, 0);
    layout(
      `Partage les <b>${total} cristaux</b> entre les trois nids. Chacun doit en recevoir autant.`,
      '<div class="dragon-row dragon-nests">' +
        counts
          .map(
            (_, i) =>
              `<div><b>Nid ${i + 1} · <span id="dragonCount${i}">0</span></b><div><button data-feed="${i}" aria-label="Ajouter au nid ${i + 1}">+</button><button data-take="${i}" aria-label="Retirer du nid ${i + 1}">−</button></div></div>`,
          )
          .join('') +
        '</div>',
      'Vérifier le partage',
    );
    const refresh = () => {
      feedback('Réserve · ' + left() + ' / ' + total);
      counts.forEach((value, i) => ($('dragonCount' + i).textContent = value));
    };
    refresh();
    task.querySelectorAll('[data-feed],[data-take]').forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.feed ?? b.dataset.take);
          if (b.hasAttribute('data-feed')) {
            if (!left() || counts[i] >= 5) {
              feedback('Retire un cristal avec le bouton −.');
              return;
            }
            counts[i]++;
          } else counts[i] = Math.max(0, counts[i] - 1);
          sfx('place');
          refresh();
        }),
    );
    $('dragonHint').onclick = () =>
      feedback('Donne un cristal à chaque nid et recommence jusqu’à vider ta réserve.');
    $('dragonCheck').onclick = () => {
      if (counts.some((n) => n !== each))
        return error(
          'ember:problem',
          left()
            ? 'Il reste des cristaux à partager.'
            : 'Compare les trois nids. Retire un cristal du plus rempli.',
        );
      learn(
        'ember:problem',
        `${total} cristaux pour trois nids, cela fait ${each} par nid. ${each} + ${each} + ${each} = ${total}.`,
      );
      sfx('success');
      $('modalBody').querySelector('h2').textContent = 'Réveille les petits';
      layout(
        `${each} par nid, bravo ! Remets les mots en ordre. Choisis le verbe qui va avec les petits.`,
        '<div class="dragon-words">' +
          ['leurs ailes.', 'déploie', 'Les petits', 'déploient']
            .map((l, i) => `<button data-word="${i}">${l}</button>`)
            .join('') +
          '</div>',
        'Écouter la phrase',
      );
      const words = ['Les petits', 'déploient', 'leurs ailes.'];
      const ids = [2, 3, 0];
      let n = 0;
      $('dragonCheck').onclick = () => speak(words.join(' '));
      $('dragonHint').onclick = () =>
        feedback('Les petits, c’est « ils ». Le verbe finit par -ent.');
      task.querySelectorAll('[data-word]').forEach(
        (b) =>
          (b.onclick = () => {
            if (Number(b.dataset.word) !== ids[n])
              return error(
                'ember:grammar',
                [
                  'Commence par la majuscule.',
                  'Ils sont plusieurs. Regarde la fin du verbe.',
                  'Termine avec le point.',
                ][n],
              );
            b.disabled = true;
            sfx('place');
            feedback(words.slice(0, ++n).join(' '));
            if (n === 3)
              ready(
                'ember:grammar',
                'Les petits déploient leurs ailes. Avec « ils », le verbe déployer finit par -ent.',
              );
          }),
      );
    };
  }
}
