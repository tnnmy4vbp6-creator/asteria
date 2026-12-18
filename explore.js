// Life on the edge of the village. The active scene owns its meshes and lights.
let exploration = null;
const wildPlaces = [
  {
    name: 'Le village',
    x: 35,
    z: 59,
    yaw: 0,
    pitch: 0,
    text: 'Zoé et le moulin',
  },
  {
    name: 'Le camp de la baie',
    x: 33,
    z: 99,
    yaw: 0,
    pitch: -0.07,
    text: 'Établi, four et réserve',
  },
  {
    name: 'La galerie du cuivre',
    x: 22,
    z: 100,
    yaw: Math.PI,
    pitch: -0.08,
    text: 'À l’ouest du camp',
  },
  {
    name: 'Le phare éteint',
    x: 46,
    z: 98,
    yaw: Math.PI,
    pitch: -0.38,
    text: 'À l’est du camp',
  },
];
function wildRegion(x, z) {
  return wildCore(x, z)
    ? 'Village et alentours'
    : wildColumn(Math.floor(x), Math.floor(z), S.wilds.seed).biome;
}
function wildScenery(mesh, cx, cz) {
  if (wildCore(cx * 16, cz * 16)) return;
  const vertices = [],
    colors = [],
    plant = [],
    chunk = wildChunk(world, cx, cz);
  for (let a = 0; a < 16; a++)
    for (let b = 0; b < 16; b++) {
      const x = cx * 16 + a,
        z = cz * 16 + b,
        h = chunk.heights[a + b * 16];
      if (h <= 2) {
        if (world.solid(x, 3, z)) continue;
        const col = new THREE.Color(
          wildHash(x, z, 27) > 0.84 ? 0x62bbc5 : 0x449cab,
        );
        for (const [dx, dz] of [
          [0, 0],
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 1],
          [1, 0],
        ]) {
          vertices.push(x + dx, 3.85, z + dz);
          colors.push(col.r, col.g, col.b);
        }
      } else if (
        world.get(x, h, z) === 1 &&
        !world.get(x, h + 1, z) &&
        wildHash(x, z, S.wilds.seed + 87) > 0.85
      ) {
        const k = wildHash(z, x, 87);
        plant.push([x + 0.5, h + 1, z + 0.5, k]);
      }
    }
  if (vertices.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    mesh.add(new THREE.Mesh(g, exploration.sea));
  }
  if (plant.length) {
    const blades = new THREE.InstancedMesh(
      CUBE.clone(),
      exploration.grass,
      plant.length * 3,
    );
    const mat = new THREE.Matrix4(),
      col = new THREE.Color();
    plant.forEach(([x, y, z, k], i) => {
      for (let j = 0; j < 3; j++) {
        const petal = j === 2 && k > 0.6;
        const h = petal ? 0.14 : 0.18 + k * 0.21;
        mat.makeScale(petal ? 0.23 : 0.07, h, petal ? 0.2 : 0.105);
        mat.setPosition(
          x + (j - 1) * (petal ? 0 : 0.125),
          y + h / 2 + (petal ? 0.18 + k * 0.21 : 0),
          z,
        );
        blades.setMatrixAt(3 * i + j, mat);
        blades.setColorAt(
          3 * i + j,
          col.setHex(
            petal ? (k > 0.86 ? 0xf9bd50 : 0xffe6bc) : j ? 0x6da647 : 0x8db451,
          ),
        );
      }
    });
    mesh.add(blades);
  }
}
function initExploration() {
  exploration = {
    revision: -1,
    stream: -1,
    lightAt: new THREE.Vector3(1e4, 0, 1e4),
    plants: new Map(),
    grass: new THREE.MeshLambertMaterial(),
    sea: new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
    }),
    sky: null,
    weather: 0,
    timer: 0,
    levels: new Map(),
    wildlife: [],
    circuitDirty: true,
  };
  const beam = new THREE.Group();
  beam.position.set(49.5, 15.5, 102.5);
  for (const s of [-1, 1]) {
    const ray = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 0.32, 19, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe797,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    ray.position.x = s * 9.5;
    ray.rotation.z = (-s * Math.PI) / 2;
    beam.add(ray);
  }
  const lamp = new THREE.Mesh(
    CUBE,
    new THREE.MeshBasicMaterial({ color: 0xffed94 }),
  );
  lamp.scale.setScalar(1.04);
  beam.add(lamp);
  beam.visible = false;
  scene.add(beam);
  exploration.beam = beam;
  world.powered = wildPowerMap();
  initHarbour();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(123, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color() },
        rim: { value: new THREE.Color() },
        orb: { value: new THREE.Vector3() },
        light: { value: 1 },
      },
      vertexShader: `varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;uniform vec3 top,rim,orb;uniform float light;
      void main(){
        vec3 dir=normalize(v);float u=pow(clamp(dir.y*1.65,0.,1.),.66);
        vec3 c=mix(rim,top,u);
        float d=distance(dir,orb);
        c+=mix(vec3(.32,.43,.63),vec3(1.,.72,.34),light)*(.18*exp(-5.*d)+.42*exp(-17.*d));
        if(d<.058)c=mix(vec3(1.2,1.5,2.),vec3(3.8,3.1,1.75),light);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  sky.renderOrder = -100;
  sky.frustumCulled = false;
  scene.add(sky);
  exploration.sky = sky;
  for (const [x, z, type] of [
    [28, 91, 'sheep'],
    [39, 96, 'chicken'],
    [41, 92, 'pig'],
    [26, 99, 'chicken'],
    [39, 108, 'sheep'],
    [30, 103, 'slime'],
  ]) {
    const a = animal(type, x, z);
    if (a) exploration.wildlife.push(a);
  }
  const keeper = humanoid({
    id: 'ilda',
    name: 'Ilda',
    x: 33,
    z: 96,
    coat: 0x2a8589,
    hat: 0xde9749,
  });
  keeper.kind = 'ranger';
  keeper.label = 'Parler à Ilda';
  keeper.pos.y = 5;
  meshBox(keeper.group, 0, 1.23, 0.196, 0.48, 0.12, 0.08, 0xffcb69);
  // The brass lens above her visor matches the lantern on the tower.
  exploration.keeper = keeper;
  world.protected.add(world.index(33, 4, 96));
  // Shallow steps, windows and a pitched roof make the homes readable from a distance.
  for (const [x, z, w, d] of [
    [24, 37, 7, 7],
    [38, 49, 7, 7],
    [23, 55, 7, 6],
  ]) {
    const virgin = (a, y, b) => !Object.hasOwn(S.edits, world.index(a, y, b));
    for (let i = 0; i < 4; i++)
      for (let b = z - 1; b <= z + d; b++) {
        for (const [a, rot] of [
          [x - 1 + i, 3],
          [x + w - i, 1],
        ]) {
          if (!virgin(a, 9 + i, b) || ![7, 17].includes(world.get(a, 9 + i, b)))
            continue;
          world.set(
            a,
            9 + i,
            b,
            buildID(z === 55 ? 'darkwood' : 'terracotta', 'stairs', rot),
          );
        }
      }
    for (const a of [x + 1, x + w - 2]) {
      for (let y = 6; y < 8; y++)
        if (virgin(a, y, z + d - 1) && world.get(a, y, z + d - 1) === 7)
          world.set(a, y, z + d - 1, 16);
    }
  }
}
function updateSky() {
  if (!world.wildChunks || !exploration) return;
  const { sky } = exploration,
    u = sky.material.uniforms;
  const phase = typeof siege!=='undefined'&&siege ? .519 : playing ? (S.time % 720) / 720 : 0.19,
    altitude = Math.sin(phase * Math.PI * 2),
    light = Math.max(0, altitude);
  const sunset = Math.pow(1 - Math.min(1, Math.abs(altitude) * 2.5), 2);
  u.top.value
    .setHex(0x192947)
    .lerp(new THREE.Color(0x448ecc), Math.sqrt(light));
  u.rim.value
    .setHex(0x455b83)
    .lerp(new THREE.Color(0xc9e7f2), Math.min(1, light * 2.8))
    .lerp(new THREE.Color(0xf69456), sunset * 0.85);
  u.orb.value
    .set(Math.cos(phase * 2 * Math.PI), Math.abs(altitude), -0.47)
    .normalize();
  u.light.value = light > 0 ? 1 : 0;
  sky.position.copy(camera.position);
  scene.fog.color.copy(u.rim.value);
  const under =
    playing &&
    player.pos.y < terrainHeight(world, player.pos.x, player.pos.z) - 0.5 &&
    roofAt(Math.floor(player.pos.x), Math.floor(player.pos.z)) >
      player.pos.y + 2;
  const rain = playing && weatherAt(S.time, player.pos.x, player.pos.z);
  skyLight.intensity = (under ? 0.79 : 1.04 + light * 1.61) * (rain ? 0.87 : 1);
  sun.intensity = under ? 0.21 : (0.34 + 2.35 * light) * (rain ? 0.7 : 1);
  if (under) scene.fog.color.setHex(0x415565);
  const stars = scene.getObjectByName('stars');
  if (stars)
    stars.position.set(
      camera.position.x - 40,
      camera.position.y - 10,
      camera.position.z - 40,
    );
  if (!playing) {
    scene.fog.near = 31;
    scene.fog.far = 59;
  }
}
function wildBeacon() {
  const next = wildPowerMap(),
    old = world.powered || new Set();
  for (const set of [old, next])
    for (const key of set) {
      if (old.has(key) === next.has(key)) continue;
      const [x, , z] = key.split(',').map(Number);
      world.dirty.add(wildChunkKey(x, z));
    }
  world.powered = next;
  const on = next.has('49,5,102');
  exploration.beam.visible = on;
  if (on && !S.wilds.beacon) {
    S.wilds.beacon = true;
    S.wilds.guide = false;
    if (!S.creative) {
      S.xp += 80;
      give({ crystal: 3, glass: 8, emerald: 4 });
      S.journal.push('terrain:light');
      recordPractice('wild:power', true);
    }
    toast('Le phare brille ! Le bateau rejoint le quai.');
    updateHUD();
    sfx('success');
    saveGame(false);
  }
}
function wildPrompt(t) {
  if (!t || !world.wildChunks) return '';
  if (t.id === 249 || t.id === 251)
    return t.id === 249 ? 'Allumer le générateur' : 'Couper le courant';
  if (t.id === 248 || t.id === 250)
    return world.powered?.has([t.x, t.y, t.z].join(','))
      ? 'Courant présent'
      : 'Chercher la coupure';
  if (t.id === 12) return 'Assembler sur l’établi';
  if (t.id === 13) return 'Utiliser le four';
  if (t.id === 23) return 'Dormir et garder ce camp';
  if (t.id === 14) return 'Ouvrir le coffre';
  const plot = S.wilds.plots[[t.x, t.y, t.z].join(',')];
  if (plot)
    return plot.age >= 70
      ? 'Récolter'
      : !plot.wet
        ? 'Arroser la culture'
        : 'Observer la pousse';
  if ([1, 2].includes(t.id) && S.hotbar[S.selected] === 'hoe' && S.inv.hoe)
    return 'Planter ici';
  return '';
}
function wildInteract(t) {
  if (!t || !world.wildChunks) return false;
  const { id, x, y, z } = t,
    key = [x, y, z].join(',');
  if (id === 249 || id === 251) {
    world.set(x, y, z, id === 249 ? 251 : 249, true);
    wildBeacon();
    sfx('rotate');
    if (
      id === 249 &&
      !world.powered.has('49,5,102') &&
      x === 43 &&
      y === 5 &&
      z === 102
    ) {
      toast(
        'Le courant s’arrête au dernier bloc allumé. Relie les cinq cases au phare.',
      );
      if (!S.creative) recordPractice('wild:power', false);
    } else if (!(id === 249 && x === 43 && z === 102))
      toast(id === 249 ? 'Générateur allumé.' : 'Générateur éteint.');
    saveGame(false);
    return true;
  }
  if (id === 248 || id === 250) {
    toast(
      world.powered.has(key)
        ? 'Le courant arrive ici. Suis les bandes dorées.'
        : 'Ce bloc est éteint. Relie ses faces à un générateur allumé.',
    );
    return true;
  }
  if (id === 12) {
    openWorkbench();
    return true;
  }
  if (id === 13) {
    openKiln();
    return true;
  }
  if (id === 23) {
    S.wilds.camp = [x, y, z];
    return false;
  }
  if (
    id === 14 &&
    !wildCore(x, z) &&
    !Object.hasOwn(S.chests, world.index(x, y, z)) &&
    !Object.hasOwn(S.wilds.edits[wildChunkKey(x, z)] || {}, wildOffset(x, y, z))
  ) {
    S.chests[world.index(x, y, z)] =
      x === 33 && z === 94
        ? { carrot: 4, torch: 4, seed: 3 }
        : { emerald: 2, crystal: 1, carrot: 3, bread: 2 };
  }
  if (
    S.wilds.plots[key] ||
    ([1, 2].includes(id) && S.hotbar[S.selected] === 'hoe' && S.inv.hoe)
  ) {
    farmAction(t, key);
    return true;
  }
  return false;
}

function wildArrive(x, y, z, yaw = 0, pitch = -0.12) {
  if(typeof leaveSaddle==="function"){leaveSaddle();stopDefense();}
  for (let r = 0; r <= 5; r++)
    for (let dx = -r; dx <= r; dx++)
      for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const a = x + dx,
          b = z + dz;
        if (!world.inBounds(a, 1, b)) continue;
        for (const level of [y, y + 1, y - 1, world.top(a, b)]) {
          if (
            level < 2 ||
            level >= 28 ||
            !world.solid(a, level - 1, b) ||
            collision(a + 0.5, level, b + 0.5)
          )
            continue;
          player.pos.set(a + 0.5, level, b + 0.5);
          player.velY = 0;
          player.grounded = true;
          player.yaw = yaw;
          player.pitch = pitch;
          target = nearObject = null;
          outline.visible = false;
          S.builder.active = false;
          S.builder.project = -1;
          clearBuildPreview();
          stopInput();
          movePlayer(0);
          streamTerrain(true);
          for (const key of [...world.dirty]) {
            const [cx, cz] = key.split(',').map(Number);
            if (
              Math.hypot(cx - Math.floor(a / 16), cz - Math.floor(b / 16)) < 1.6
            ) {
              rebuildChunk(cx, cz);
              world.dirty.delete(key);
            }
          }
          closeModal();
          updateHUD();
          updateTarget();
          saveGame(false);
          return true;
        }
      }
  toast('Le chemin est encombré. Libère un passage autour du repère.');
  return false;
}
function campReturn() {
  const p = S.wilds.camp;
  if (!p || world.get(...p) !== 23) return false;
  S.health = 100;
  S.energy = Math.max(S.energy, 60);
  if (!wildArrive(p[0], p[1], p[2] + 1)) return false;
  toast('De retour près de ton lit. Tu gardes toutes tes affaires.');
  return true;
}
function goWild(i) {
  if (living) leaveLiving();
  if (ember) leaveEmber();
  const ready = i === 1 && (S.inv.copperOre || 0) >= 2 && S.inv.coal > 0;
  const p = ready ? { x: 32, z: 96, yaw: 0, pitch: -0.5 } : wildPlaces[i];
  S.wilds.guide = i !== 0 && !S.wilds.beacon;
  S.voyageGuide = false;
  $('toasts').replaceChildren();
  if (i && !S.wilds.supplied) {
    if (!S.inv.woodpick && !S.tool) give({ woodpick: 1 });
    give({ torch: 5, apple: 2, carrot: 2 });
    S.wilds.supplied = true;
  }
  if (wildArrive(p.x, 5, p.z, p.yaw, p.pitch)) {
    if (ready) toast('Touche le four pour faire fondre le cuivre.');
    else if (i === 1 && !S.wilds.beacon)
      toast('Aide Ilda à rallumer le phare.');
    if (i === 2)
      toast(
        'Entre dans la galerie. Cherche les taches orange du cuivre et le charbon noir.',
      );
    if (i === 3 && S.inv.wire) equipQuick('wire');
    if (i === 3 && !S.wilds.beacon)
      toast('Touche les cases bleues pour poser tes conducteurs.');
  }
}
function lighthouseBook() {
  if (S.wilds.beacon && world.powered?.has('49,5,102')) {
    if ((S.wilds.cargo || 0) < 3) {
      openCargoBoat();
      return;
    }
    modal(
      'La baie est éclairée',
      'ILDA · GARDIENNE DE LA BAIE',
      '<div class="bay-story"><div class="bay-light">' +
        itemIcon('lamp') +
        '</div><div><h3>« Le village a ses provisions ! »</h3><p>Grâce à toi, le bateau a fait trois traversées. Tu as relié les conducteurs, puis rangé les caisses en miroir.</p></div></div><p>Garde les cristaux de la baie. Avec deux verres, un cristal et un conducteur, fabrique deux lampes. Relie-les à un générateur pour éclairer ton abri.</p><div class="row"><button id="bayBack" class="primary">Retour au village</button><button id="bayReplay" class="secondary">Rejouer au quai</button><button id="bayTools" class="secondary">Ouvrir l’établi</button></div>',
    );
    $('bayBack').onclick = () => goWild(0);
    $('bayTools').onclick = openWorkbench;
    $('bayReplay').onclick = openCargoBoat;
    return;
  }
  const w = S.wilds,
    n = S.inv.wire || 0,
    powered = world.powered?.has('49,5,102');
  const gaps = Array.from(
    { length: 5 },
    (_, i) => world.get(44 + i, 5, 102) === 248,
  ).filter(Boolean).length;
  modal(
    powered ? 'La baie est éclairée' : 'Le phare des lucioles',
    'ILDA · GARDIENNE DE LA BAIE',
    `<div class="bay-story"><div class="bay-light">${itemIcon('lamp')}</div><div><h3>« Les bateaux cherchent le port. »</h3><p>Relie mon levier au phare avec cinq conducteurs. Tu peux aussi inventer un autre chemin.</p><button class="secondary" id="bayRead">Écouter Ilda</button></div></div>
    <div class="bay-route">
    <article><b>1 · À l’ouest, mine</b><p>Repère le cuivre orange et le charbon noir. Maintiens la pioche. Il faut 4 minerais et 2 charbons pour deux lots.</p><div class="bay-stock">${itemIcon('copperOre')} ${S.inv.copperOre || 0} / 4 · ${itemIcon('coal')} ${S.inv.coal || 0} / 2</div><button class="secondary" data-wild="2">Entrer dans la mine</button></article>
    <article><b>2 · Au camp, fabrique</b><p>Vise le four gris et touche la main. Chaque lot donne 4 conducteurs. Un seul lot suffira-t-il pour 5 cases ?</p><div class="bay-stock">${itemIcon('wire')} ${n} dans le sac</div><button class="secondary" data-wild="1">Rejoindre le camp</button></article>
    <article><b>3 · À l’est, construis</b><p>Pose les blocs sur la bande bleue. Ils doivent se toucher par une face. Vise le levier puis touche la main.</p><div class="bay-stock">${powered ? '☀ Phare allumé' : gaps + ' / 5 sur la bande'}</div><button class="primary" data-wild="3">Rejoindre le phare</button></article></div>
    <div class="row"><button id="bayBack" class="secondary">Retour au village</button><button class="secondary" id="bayEquip" ${n || S.creative ? '' : 'disabled'}>Prendre les conducteurs</button></div>`,
  );
  bindWildLinks();
  $('bayRead').onclick = () =>
    GamePlatform.voice('ilda', () =>
      speak(
        document.querySelector('.bay-story').innerText +
          ' ' +
          Array.from(document.querySelectorAll('.bay-route p'))
            .map((p) => p.textContent)
            .join(' '),
      ),
    );
  $('bayEquip').onclick = () => equipQuick('wire');
  $('bayBack').onclick = () => goWild(0);
}
function bindWildLinks() {
  document
    .querySelectorAll('[data-wild]')
    .forEach((b) => (b.onclick = () => goWild(+b.dataset.wild)));
}
function exploreHUD() {
  const { x, y, z } = player.pos,
    w = S.wilds;
  $('questTrack').classList.toggle('wild-mission', !!(w.guide && !w.beacon));
  if (!wildCore(x, z))
    $('biome').textContent = wildRegion(x, z).toLocaleUpperCase('fr');
  let dest = null;
  if (w.marker && !w.guide)
    dest = {
      x: w.marker[0],
      z: w.marker[2],
      name: 'Mon repère',
      action: 'Rejoins ton drapeau',
    };
  else if (w.guide && !w.beacon) {
    const missing = [44, 45, 46, 47, 48].filter(
      (a) => world.get(a, 5, 102) !== 248,
    ).length;
    const n = S.inv.wire || 0,
      batches = Math.max(0, Math.ceil((missing - n) / 4));
    let i = !batches
      ? 3
      : (S.inv.copperOre || 0) >= batches * 2 && (S.inv.coal || 0) >= batches
        ? 1
        : 2;
    dest = {
      ...wildPlaces[i],
      name: ['', 'Four', 'Mine', 'Phare'][i],
      action: [
        '',
        'Fondre le cuivre',
        'Trouver les filons',
        missing ? 'Relier le phare' : 'Actionner le levier',
      ][i],
    };
    $('trackedText').textContent =
      i === 2
        ? 'Cuivre ' +
          (S.inv.copperOre || 0) +
          ' / ' +
          batches * 2 +
          ' · Charbon ' +
          (S.inv.coal || 0) +
          ' / ' +
          batches
        : i === 1
          ? 'Fabrique ' +
            batches +
            ' lot' +
            (batches > 1 ? 's' : '') +
            ' de 4 conducteurs.'
          : missing + ' case' + (missing > 1 ? 's' : '') + ' à relier.';
  } else if (
    world.powered?.has('49,5,102') &&
    (w.cargo || 0) < 3 &&
    Math.hypot(x - 55, z - 101) < 35
  ) {
    dest = { x: 55, z: 101, name: 'Quai', action: 'Charger le bateau' };
  } else if (!wildCore(x, z))
    dest = { x: 35, z: 59, name: 'Village', action: 'Exploration libre' };
  const btn = $('boardBoat');
  btn.hidden = !(
    w.beacon &&
    world.powered?.has('49,5,102') &&
    Math.hypot(x - 55, z - 101) < 18 &&
    !S.builder.active &&
    (w.cargo || 0) < 3
  );
  if (!dest) return null;
  const dx = dest.x + 0.5 - x,
    dz = dest.z + 0.5 - z;
  const dir = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][
    (Math.round((Math.atan2(dx, -dz) * 4) / Math.PI) + 8) % 8
  ];
  $('trackedName').textContent = dest.action;
  if (!w.guide)
    $('trackedText').textContent =
      'Position · ' +
      Math.floor(x) +
      ' / ' +
      Math.floor(z) +
      ' · Alt. ' +
      Math.round(y);
  const distance = Math.round(Math.hypot(dx, dz));
  $('waypointText').textContent =
    dest.name +
    (distance <= 1 ? ' · Sur place' : ' · ' + distance + ' m · ' + dir);
  return dest;
}
function drawWildMap(canvas, large = false) {
  const g = canvas.getContext('2d'),
    size = canvas.width,
    range = large ? 144 : 68,
    px = Math.floor(player.pos.x),
    pz = Math.floor(player.pos.z);
  const a = px - range / 2,
    b = pz - range / 2,
    s = size / range;
  const key = [px, pz, range, S.wilds.seed].join('/');
  let base = exploration.map;
  if (!base || base.key !== key) {
    const c = document.createElement('canvas');
    c.width = c.height = range;
    const ctx = c.getContext('2d');
    for (let i = 0; i < range; i++)
      for (let j = 0; j < range; j++) {
        const x = a + i,
          z = b + j,
          core = wildCore(x, z);
        const info = core
          ? {
              h: world.heights[x + 80 * z],
              type: world.get(x, world.heights[x + 80 * z], z),
            }
          : wildColumn(x, z, S.wilds.seed);
        ctx.fillStyle =
          info.h <= 2
            ? '#46939f'
            : info.type === 20
              ? '#efd298'
              : info.type === 6
                ? '#d8b576'
                : info.type === 15
                  ? '#e1ebe4'
                  : info.h > 9
                    ? '#66825b'
                    : info.biome === 'Forêt des géants'
                      ? '#41735d'
                      : '#92ab6b';
        ctx.fillRect(i, j, 1, 1);
      }
    exploration.map = base = { key, c };
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(base.c, 0, 0, size, size);
  const draw = (x, z, name, color) => {
    const u = (x + 0.5 - a) * s,
      v = (z + 0.5 - b) * s;
    g.fillStyle = color;
    g.strokeStyle = '#112f32';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(u, v, large ? 7 : 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (large && u >= 0 && u < size && v > 0 && v < size) {
      g.font = 'bold 22px system-ui';
      g.textAlign = 'center';
      g.fillStyle = 'white';
      g.lineWidth = 6;
      const dx = name === 'Cuivre' ? -67 : name === 'Phare' ? 57 : 0;
      const tx = Math.max(65, Math.min(size - 65, u + dx)),
        ty = v + (name === 'Camp' ? -23 : 31);
      g.strokeText(name, tx, ty);
      g.fillText(name, tx, ty);
    }
  };
  wildPlaces.forEach((p, i) =>
    draw(p.x, p.z, ['Village', 'Camp', 'Cuivre', 'Phare'][i], '#ffda67'),
  );
  if (S.wilds.marker)
    draw(S.wilds.marker[0], S.wilds.marker[2], 'Repère', '#ff7c68');
  if (S.wilds.camp) draw(S.wilds.camp[0], S.wilds.camp[2], 'Lit', '#faeed1');
  g.save();
  g.translate(size / 2, size / 2);
  g.rotate(-player.yaw);
  g.lineWidth = 3;
  g.strokeStyle = '#153835';
  g.fillStyle = 'white';
  g.beginPath();
  g.moveTo(0, -12);
  g.lineTo(9, 10);
  g.lineTo(0, 5);
  g.lineTo(-9, 10);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  g.font = 'bold ' + (large ? 23 : 18) + 'px system-ui';
  g.textAlign = 'left';
  g.fillStyle = '#153835';
  g.fillText('N ↑', 8, 25);
}
function wildAtlas() {
  modal(
    'Les terres sauvages',
    'CARTE · NORD EN HAUT',
    `<div class="wild-atlas"><canvas class="map-large" id="wideMap" width="640" height="640"></canvas><div><h3>Ta position</h3>
  <p>Est ${Math.floor(player.pos.x)} · Sud ${Math.floor(player.pos.z)} · Altitude ${Math.round(player.pos.y)}</p>
  <p>Pose un drapeau ici. Même loin de chez toi, la boussole indiquera le chemin de retour.</p>
  <div class="row"><button class="primary" id="setWildMarker">Planter mon drapeau</button>${S.wilds.marker ? '<button class="secondary" id="clearWildMarker">Retirer le drapeau</button>' : ''}</div>
  <h3>Passages rapides</h3><div class="row">${wildPlaces.map((p, i) => `<button class="secondary" data-wild="${i}">${i === 3 ? 'Le phare' : p.name}</button>`).join('')}</div>
  ${S.wilds.marker ? '<button id="returnMarker" class="secondary">Rejoindre mon drapeau</button>' : ''}<p>Régions découvertes · ${S.wilds.visited.map(escapeHTML).join(' · ') || 'Astéria'}</p><button id="bayStory" class="secondary">La mission d’Ilda</button></div></div>`,
  );
  drawWildMap($('wideMap'), true);
  bindWildLinks();
  $('bayStory').onclick = lighthouseBook;
  $('setWildMarker').onclick = () => {
    S.wilds.guide = false;
    S.wilds.marker = [
      Math.floor(player.pos.x),
      Math.max(1, Math.min(29, Math.round(player.pos.y))),
      Math.floor(player.pos.z),
    ];
    closeModal();
    updateHUD();
    saveGame(false);
  };
  if (S.wilds.beacon && world.powered?.has('49,5,102')) {
    $('bayStory').textContent =
      S.wilds.cargo === 3
        ? 'Rejouer au quai'
        : 'Charger le bateau · ' + (S.wilds.cargo || 0) + ' / 3';
    $('bayStory').onclick = openCargoBoat;
  }
  if ($('returnMarker'))
    $('returnMarker').onclick = () => {
      S.wilds.guide = false;
      wildArrive(...S.wilds.marker);
    };
  if ($('clearWildMarker'))
    $('clearWildMarker').onclick = () => {
      S.wilds.marker = null;
      S.wilds.guide = !S.wilds.beacon && !wildCore(player.pos.x, player.pos.z);
      closeModal();
      updateHUD();
      saveGame(false);
    };
}

function farmAction(t, key) {
  const w = S.wilds,
    { x, y, z } = t,
    p = w.plots[key];
  if (p) {
    if (p.age >= 70) {
      const wheat = p.seed === 'seed';
      give(wheat ? { wheat: 2, seed: 2 } : { carrot: 3 });
      S.stats.harvest++;
      S.xp += 4;
      unplantAt(t);
      recordPractice('wild:grow', true);
      discoverWhilePlaying(wheat ? 'harvest' : 'carrot');
      sfx('harvest');
      toast(
        wheat ? 'Deux épis et deux graines.' : 'Trois carottes récoltées !',
      );
    } else if (!p.wet) {
      p.wet = true;
      toast('Sol arrosé. La pousse grandit deux fois plus vite.');
    } else
      toast(
        farmSun(x, y, z)
          ? 'Croissance · ' + Math.floor((100 * p.age) / 70) + ' %'
          : 'Il manque de la lumière. Dégage le ciel ou éclaire la culture.',
      );
    saveGame(false);
    updateHUD();
    return;
  }
  if (
    world.get(x, y + 1, z) ||
    protectedVoxel(t) ||
    Object.keys(w.plots).length >= 256
  ) {
    toast('Choisis une autre parcelle de terre libre.');
    return;
  }
  modal(
    'Ton potager',
    'CULTIVER EN PLEIN AIR',
    `<p>Plante en pleine terre. Arrose à la main ou reste près de l’eau. Les pousses ont besoin de lumière.</p><div class="row">${['seed', 'carrot'].map((k) => `<button class="primary" data-sow="${k}" ${S.inv[k] || S.creative ? '' : 'disabled'}>${itemIcon(k)} ${k === 'seed' ? 'Blé' : 'Carotte'} · ${S.inv[k] || 0}</button>`).join('')}</div>`,
  );
  document.querySelectorAll('[data-sow]').forEach(
    (b) =>
      (b.onclick = () => {
        if (w.plots[key] || world.get(x, y + 1, z)) return;
        const seed = b.dataset.sow;
        if (!S.creative && !spend({ [seed]: 1 })) return;
        w.plots[key] = { seed, age: 0, wet: false };
        refreshFarm(key);
        closeModal();
        saveGame(false);
        sfx('place');
        discoverWhilePlaying('seedling');
      }),
  );
}
function farmSun(x, y, z) {
  const phase = S.time % 720;
  if (nearestTorch({ x: x + 0.5, y: y + 1, z: z + 0.5 })) return true;
  if (phase >= 360) return false;
  for (let i = y + 2; i < 30; i++) {
    const id = world.get(x, i, z);
    if (id !== 0 && id !== 16 && id !== 21) return false;
  }
  return true;
}
function unplantAt(t) {
  if (!world.wildChunks) return;
  const key = [t.x, t.y, t.z].join(',');
  if (S.wilds.plots[key]) {
    delete S.wilds.plots[key];
    refreshFarm(key);
  }
}
function refreshFarm(key, show = true) {
  const p = S.wilds.plots[key],
    prev = exploration.plants.get(key);
  const step = p ? Math.min(3, Math.floor(p.age / 23.333)) : 0;
  if (prev && prev.userData.step === step && p && show) return;
  if (prev) {
    prev.removeFromParent();
    prev.traverse((o) => {
      if (o.geometry && o.geometry !== CUBE) o.geometry.dispose();
      if (o.material && o.material !== paintedSurface) o.material.dispose();
    });
    exploration.plants.delete(key);
  }
  if (!p || !show) return;
  const g = new THREE.Group(),
    [x, y, z] = key.split(',').map(Number);
  g.userData.step = step;
  g.position.set(x + 0.5, y + 1, z + 0.5);
  meshBox(g, 0, 0.026, 0, 0.99, 0.05, 0.99, 0x76513c);
  for (const a of [-0.23, 0.23])
    for (const b of [-0.23, 0.23]) {
      const wheat = p.seed === 'seed',
        h = 0.14 + step * (wheat ? 0.18 : 0.09);
      meshBox(
        g,
        a,
        0.05 + h / 2,
        b,
        0.11,
        h,
        0.1,
        step === 3 && wheat ? 0xf3bd48 : 0x70ae42,
      );
      if (step > 1)
        meshBox(
          g,
          a,
          wheat ? 0.05 + h : 0.12,
          b,
          0.19,
          0.16,
          0.17,
          wheat ? 0xe9ca67 : 0xde7527,
        );
      if (!wheat)
        for (const d of [-1, 1])
          meshBox(
            g,
            a + d * 0.065,
            0.05 + h * 0.79,
            b,
            0.08,
            h * 0.55,
            0.08,
            0x528137,
          ).rotation.z = -d * 0.43;
    }
  batchRigidParts(g);
  scene.add(g);
  exploration.plants.set(key, g);
}
function farmTick(dt) {
  for (const [key, p] of Object.entries(S.wilds.plots)) {
    const [x, y, z] = key.split(',').map(Number);
    if (Math.hypot(x - player.pos.x, z - player.pos.z) > 40) {
      refreshFarm(key, false);
      continue;
    }
    if (![1, 2].includes(world.get(x, y, z)) || world.get(x, y + 1, z)) {
      delete S.wilds.plots[key];
      refreshFarm(key);
      continue;
    }
    if (!p.wet) {
      p.wet = weatherAt(S.time, x, z) === 'Pluie' && roofAt(x, z) <= y + 1;
      if (y <= 5)
        for (let a = -2; a <= 2 && !p.wet; a++)
          for (let b = -2; b <= 2; b++)
            if (terrainHeight(world, x + a, z + b) <= 2) p.wet = true;
    }
    if (farmSun(x, y, z)) p.age = Math.min(70, p.age + dt * (p.wet ? 1 : 0.5));
    refreshFarm(key);
  }
}
function tickExploration(dt) {
  updateSky();
  const e = exploration;
  e.beam.rotation.y += dt * 0.78;
  animateHarbour(dt);
  if (
    e.revision !== (world.revision || 0) ||
    e.stream !== world.streamRevision ||
    e.lightAt.distanceToSquared(player.pos) > 49
  ) {
    if (e.revision !== (world.revision || 0)) {
      wildBeacon();
      e.revision = world.revision || 0;
    }
    e.stream = world.streamRevision;
    e.lightAt.copy(player.pos);
    refreshTorches();
    refreshHerd();
    const region = wildRegion(player.pos.x, player.pos.z);
    if (!S.wilds.visited.includes(region) && S.wilds.visited.length < 24)
      S.wilds.visited.push(region);
  }
  e.timer += dt;
  if (e.timer >= 0.5) {
    farmTick(e.timer);
    e.timer = 0;
  }
  tickRoamers(dt);
}

// Nocturnal guardians of the wilds. Ground movement uses the same occupied
// volume checks as the sheep and avoids stepping through walls or into water.
function tickRoamers(dt) {
  const e = exploration,
    night =
      S.time % 720 > 345 &&
      S.time % 720 < 713 &&
      !S.creative &&
      !S.settings.peaceful && !(typeof siege!=='undefined'&&siege);
  const away = !wildCore(player.pos.x, player.pos.z);
  e.roamers ??= [];
  if (!night || !away) {
    for (const a of e.roamers) a.group.visible = false;
    return;
  }
  if (!e.roamers.length) {
    for (let i = 0; i < 3; i++) {
      const group = new THREE.Group(),
        limbs = [];
      const coat = [0x516893, 0x645392, 0x456f75][i];
      meshBox(group, 0, 0.96, 0, 0.48, 0.76, 0.35, coat);
      meshBox(group, 0, 1.52, 0, 0.58, 0.52, 0.5, 0x26374a);
      meshBox(group, 0, 1.8, 0, 0.62, 0.12, 0.54, coat);
      meshBox(group, 0, 1.24, 0, 0.54, 0.11, 0.4, 0xc79954);
      for (const side of [-1, 1]) {
        meshBox(group, side * 0.14, 1.54, 0.257, 0.105, 0.07, 0.03, 0xffcf69);
        meshBox(group, side * 0.31, 1.06, 0.14, 0.15, 0.17, 0.55, coat);
        limbs.push(
          meshBox(group, side * 0.145, 0.29, 0, 0.2, 0.58, 0.25, 0x273c49),
        );
      }
      batchRigidParts(group, limbs);
      const a = {
        group,
        limbs,
        pos: group.position,
        type: 'wisp',
        kind: 'animal',
        angle: 0,
        cooldown: 0,
        turn: 0,
        wait: 0,
      };
      group.visible = false;
      scene.add(group);
      interactive.push(a);
      e.roamers.push(a);
    }
  }
  for (const [i, a] of e.roamers.entries()) {
    if (a.wait > 0) {
      a.wait -= dt;
      continue;
    }
    if (!a.group.visible || a.pos.distanceToSquared(player.pos) > 28 * 28) {
      const theta = player.yaw + i * 2.1,
        d = 12 + 2 * i;
      const x = Math.floor(player.pos.x - Math.sin(theta) * d),
        z = Math.floor(player.pos.z - Math.cos(theta) * d);
      const y = terrainHeight(world, x, z) + 1;
      if (
        y < 4 ||
        !world.solid(x, y - 1, z) ||
        !animalFits(a.type, x + 0.5, y, z + 0.5) ||
        nearestTorch({ x, y, z })
      ) {
        a.wait = 2;
        continue;
      }
      a.pos.set(x + 0.5, y, z + 0.5);
      a.group.visible = true;
    }
    a.cooldown = Math.max(0, a.cooldown - dt);
    const delta = player.pos.clone().sub(a.pos),
      dist = delta.length(),
      light = nearestTorch(a.pos);
    const sees = clearSight(
      a.pos.clone().add(new THREE.Vector3(0, 1.3, 0)),
      delta,
    );
    if (light) a.angle = Math.atan2(a.pos.x - light[0], a.pos.z - light[2]);
    else if (sees)
      a.angle = Math.atan2(delta.x, delta.z) + (a.cooldown > 0 ? Math.PI : 0);
    const blocked = nearestTorch(player.pos) || !sees;
    if (!blocked && !light && a.cooldown <= 0 && dist < 1.46) {
      a.cooldown = 4;
      S.health -= 6;
      toast('Un rôdeur ! Utilise la main ou pose une torche.');
      if (S.health <= 0) {
        spawn();
        return;
      }
    }
    const moved = walkAnimal(
      a,
      dt,
      light || a.cooldown > 0 ? 1.8 : blocked ? 0 : 0.88,
    );
    a.limbs.forEach(
      (leg, j) =>
        (leg.rotation.x = moved
          ? Math.sin(elapsed * 8 + j * Math.PI) * 0.52
          : 0),
    );
  }
}
function repelWisp(a) {
  a.group.visible = false;
  a.wait = 15;
  spawnParticles(a.pos.x, a.pos.y + 1, a.pos.z, '#8bd3e7');
  sfx('success');
  S.xp += 2;
  toast('Le rôdeur se dissipe. Une lampe allumée protège ton camp.');
}

// Reuse a small group of animals when a distant region scrolls into view.
function refreshHerd() {
  const herd = (exploration.herd ??= []),
    p = player.pos;
  const remote = (x, z) =>
    Math.max(-x, x - 79, -z, z - 79) > 18 && Math.hypot(x - 35, z - 101) > 35;
  for (const a of herd) {
    if (a && a.pos.distanceToSquared(p) > 32 ** 2) {
      a.group.visible = false;
      a.friendly = false;
      a.cooldown = 0;
    }
  }
  if (!remote(p.x, p.z)) return;
  const seed = S.wilds.seed;
  for (let i = 0; i < 5; i++) {
    let a = herd[i];
    if (a?.group.visible) continue;
    for (let n = 0; n < 16; n++) {
      const t =
        wildHash(Math.floor(p.x / 9) + n, Math.floor(p.z / 9), seed + i * 31) *
        Math.PI *
        2;
      const x = Math.floor(p.x + Math.cos(t) * (9 + i * 2)),
        z = Math.floor(p.z + Math.sin(t) * (9 + i * 2));
      if (!remote(x, z)) continue;
      const c = wildColumn(x, z, seed);
      if (
        c.h < 4 ||
        c.type === 6 ||
        !world.solid(x, c.h, z) ||
        herd.some(
          (b) =>
            b?.group.visible &&
            Math.hypot(x + 0.5 - b.pos.x, z + 0.5 - b.pos.z) < 2.5,
        )
      )
        continue;
      const type =
        a?.type || ['sheep', 'pig', 'chicken', 'sheep', 'chicken'][i];
      if (!animalFits(type, x + 0.5, c.h + 1, z + 0.5)) continue;
      if (!a) {
        a = animal(type, x, z);
        if (!a) continue;
        a.transient = true;
        herd[i] = a;
        batchRigidParts(a.group, a.limbs);
      }
      a.home.set(x + 0.5, c.h + 1, z + 0.5);
      a.pos.copy(a.home);
      a.group.visible = true;
      break;
    }
  }
}
