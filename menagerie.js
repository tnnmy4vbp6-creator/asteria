// Animaux et gardiens d’Astéria. Repère des sculptures en centimètres, museau vers +Z.
// Le groupe extérieur reste à la disposition du jeu (sol, cap et changement d’échelle).
var makeLegendModel = (() => {
  const sides = [-1, 1], sin = Math.sin, cos = Math.cos, diamond = Math.PI / 4;
  const ink = 0x202035, cream = 0xfff0cc, gold = 0xffbd42, brass = 0xb86b28;
  // Le bit au-dessus du RVB choisit le matériau lumineux, même sans soleil.
  const shine = color => color | 0x1000000;
  const ice = shine(0x84fffa), honey = shine(0xffdf64), pearl = shine(0xfffbe0);
  const clay = new THREE.MeshLambertMaterial({ vertexColors: true });
  const light = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const cube = new THREE.BoxGeometry(), crystal = new THREE.OctahedronGeometry(0.5);
  const cache = new Map();

  function joint(parent, x = 0, y = 0, z = 0) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  // Les petits volumes d'une même articulation sont soudés en un seul maillage
  // par matériau. Seuls les pivots sont propres à chaque animal.
  function box(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, shape = cube) {
    (g.userData.blocks ??= []).push({ color, x, y, z, w, h, d, rx, ry, rz, shape });
  }

  function jewel(g, color, x, y, z, w, h, d) {
    box(g, color, x, y, z, w, h, d, 0, diamond, 0, crystal);
  }

  function beam(g, color, x, y, z, xx, yy, zz, width, depth = width) {
    const dy = yy - y, dx = xx - x, dz = zz - z;
    box(g, color, (x + xx) / 2, (y + yy) / 2, (z + zz) / 2,
      width, Math.hypot(dx, dy, dz) + 0.3, depth, Math.atan2(dz, dy),
      0, -Math.atan2(dx, Math.hypot(dy, dz)));
  }

  function merge(blocks) {
    const p = [], n = [], c = [], indices = [];
    const vertex = new THREE.Vector3(), color = new THREE.Color();
    const transform = new THREE.Matrix4(), normal = new THREE.Matrix3();
    const euler = new THREE.Euler();
    for (const {color: tint, x, y, z, w, h, d, rx, ry, rz, shape} of blocks) {
      transform.makeRotationFromEuler(euler.set(rx, ry, rz));
      transform.scale(vertex.set(w, h, d)).setPosition(x, y, z);
      normal.getNormalMatrix(transform);
      color.setHex(tint & 0xffffff);
      const offset = p.length / 3;
      const attrs = shape.attributes;
      for (let i = 0; i < attrs.position.count; i++) {
        vertex.fromBufferAttribute(attrs.position, i).applyMatrix4(transform);
        p.push(vertex.x, vertex.y, vertex.z);
        vertex.fromBufferAttribute(attrs.normal, i).applyNormalMatrix(normal);
        n.push(vertex.x, vertex.y, vertex.z);
        c.push(color.r, color.g, color.b);
      }
      const count = shape.index ? shape.index.count : attrs.position.count;
      for (let i = 0; i < count; i++)
        indices.push(offset + (shape.index ? shape.index.getX(i) : i));
    }
    const geometry = new THREE.BufferGeometry();
    for (const [name, values] of [['position', p], ['normal', n], ['color', c]])
      geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    return geometry;
  }

  function assemble(id, group) {
    const parts = [];
    group.traverse(part => {
      if (part.userData.blocks) parts.push(part);
    });
    if (!cache.has(id)) {
      cache.set(id, parts.map(part => [clay, light].flatMap(material => {
        const blocks = part.userData.blocks.filter(b => (b.color > 0xffffff) === (material === light));
        return blocks.length ? [[merge(blocks), material]] : [];
      })));
    }
    const assets = cache.get(id);
    parts.forEach((part, i) => {
      delete part.userData.blocks;
      for (const [geometry, material] of assets[i]) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = material === clay;
        part.add(mesh);
      }
    });
  }

  function eyes(g, x, y, z, size, iris = ink) {
    for (const s of sides) {
      box(g, iris, s*x, y, z, size*.78, size, size*.34);
      box(g, 0xfff9df, s*x - size*.12, y + size*.22, z + size*.18, size*.28, size*.29, size*.1);
    }
  }

  function step(leg, hip, halfDepth, centerZ, angle, lift = 0) {
    // L’axe de la jambe passe derrière le centre de la semelle. Le talon
    // et la pointe touchent le sol à des distances différentes du pivot.
    const tilt = sin(angle);
    leg.rotation.x = angle;
    leg.position.y = hip * cos(angle) + halfDepth * Math.abs(tilt) + centerZ * tilt + lift;
  }

  function golem(g) {
    const body = joint(g, 0, 133), head = joint(body, 0, 62, 5);
    const core = joint(body, 0, 5, 39), arms = [], legs = [];
    const stone = 0x536985, edge = 0x8cabc2, slate = 0x33425f, dark = 0x222c48;
    box(body, slate, 0, -48, 0, 82, 25, 55);
    box(body, brass, 0, -37, 0, 87, 9, 59);
    box(body, stone, 0, -24, 0, 91, 19, 63);
    box(body, dark, 0, 7, 0, 100, 54, 64);
    box(body, edge, 0, 31, -2, 114, 13, 69);
    box(body, slate, 0, 5, 33, 40, 40, 10, 0, 0, diamond);
    box(body, gold, 0, 5, 38, 34, 34, 6, 0, 0, diamond);
    box(body, dark, 0, 5, 41, 28, 28, 6, 0, 0, diamond);
    jewel(core, shine(0x19e8e1), 0, 0, 6, 44, 44, 27);
    jewel(core, pearl, 0, 2, 12, 19, 26, 13);
    box(head, slate, 0, 1, 0, 70, 49, 53);
    box(head, dark, 0, 1, 26, 65, 20, 7);
    box(head, stone, 0, 19, 0, 78, 20, 63);
    box(head, edge, 0, 29, -1, 61, 8, 48);
    box(head, stone, 0, -13, 26, 46, 15, 11);
    box(head, brass, 0, 19, 32, 16, 16, 5, 0, 0, diamond);
    box(head, ice, 0, 19, 35, 9, 9, 3, 0, 0, diamond);
    for (const s of sides) {
      box(head, ice, s*16, 1, 30, 13, 8, 4, 0, 0, s*.12);
      box(head, edge, s*21, 12, 33, 26, 6, 6, 0, 0, s*.1);
      box(head, stone, s*35, -6, 18, 12, 24, 26);
      box(head, gold, s*36, -4, 32, 4, 11, 3);
      box(head, brass, s*40, 11, -7, 12, 24, 18);
      box(head, gold, s*43, 26, -8, 10, 19, 13, -.15, 0, -s*.23);
      box(body, stone, 40*s, 4, 33, 24, 49, 9);
      box(body, edge, 41*s, 22, 38, 24, 11, 6);
      box(body, ice, s*39, 8, 38, 13, 4, 3);
      box(body, ice, s*35, 0, 38, 4, 14, 3);
      const arm = joint(body, s*74, 19);
      arms.push(arm);
      box(arm, dark, 0, -28, 0, 31, 67, 35);
      box(arm, slate, 0, 0, 0, 47, 42, 59);
      box(arm, stone, 0, 6, 0, 51, 35, 64);
      box(arm, edge, 0, 23, 0, 42, 10, 54);
      box(arm, brass, 0, 8, 32, 29, 6, 4);
      box(arm, gold, 0, 8, 35, 10, 10, 4, 0, 0, diamond);
      box(arm, brass, 0, -34, 0, 45, 10, 53);
      box(arm, stone, 0, -60, 2, 49, 44, 56);
      box(arm, edge, 0, -45, 2, 53, 12, 58);
      box(arm, ice, 0, -57, 30, 29, 4, 3);
      for (const i of [-1, 0, 1]) box(arm, slate, i*15, -83, 7, 13, 19, 45);
      box(arm, slate, -s*23, -73, 16, 13, 19, 22);
      const leg = joint(g, s*26, 83);
      legs.push(leg);
      box(leg, dark, 0, -29, 0, 32, 62, 37);
      box(leg, slate, 0, -56, 1, 44, 48, 51);
      box(leg, stone, 0, -41, 5, 42, 26, 53);
      box(leg, brass, 0, -56, 2, 45, 7, 54);
      box(leg, stone, 0, -70, 6, 48, 18, 66);
      box(leg, dark, 0, -79, 6, 49, 8, 67);
      for (const i of sides) box(leg, edge, i*11, -67, 38, 18, 13, 7);
    }
    box(arms[0], 0x52855a, 2, 29, -6, 36, 7, 40);
    box(arms[0], 0x72b65c, -11, 25, 16, 21, 7, 27);
    for (let i = 0; i < 3; i++)
      jewel(arms[1], i === 1 ? ice : 0x41bdbb, i*12-12, 35, 6-i*5, 18, i === 1 ? 46 : 31, 23);
    return {
      height: 2.4, radius: .82,
      animate(t, moving, acting) {
        const stride = moving ? sin(t*5) : 0;
        body.position.y = 133 + 1.8*sin(t*2) + 3*stride*stride;
        head.rotation.y = .17*sin(t*1.6);
        core.scale.setScalar(1 + .11*sin(t*4));
        for (let i = 0; i < 2; i++) {
          const phase = stride*sides[i];
          step(legs[i], 83, 33.5, 6, phase*.32, Math.max(0, phase)*4);
          arms[i].rotation.x = acting ? -1.35 - .5*sin(t*9+i) : -.1 - phase*.38;
          arms[i].rotation.z = sides[i]*(.08 + .04*sin(t*2));
        }
      },
    };
  }

  // Les quatre voyageurs partagent le rythme de marche, chacun garde sa tenue,
  // son visage et son geste. L’objet tenu tourne autour du poignet.
  function traveller(g, id) {
    const body = joint(g), head = joint(body, 0, 144, 3);
    const arms = sides.map(s => joint(body, s*35, 108));
    const legs = sides.map(s => joint(g, s*15, 58));
    const hand = joint(arms[0], 0, -49);
    const archer = id === 'skeleton', marsh = id === 'zombie', mage = id === 'witch';
    const pants = mage ? 0x372853 : marsh ? 0x306057 : 0x343448;
    const leather = 0x754133, cuff = 0xad6140;
    const bone = 0xfbe9c8, shade = 0xc49b7b;
    const sleeve = mage ? 0x814abb : marsh ? 0x82a14e : 0x49405a;
    const skin = mage ? 0xcc7b54 : marsh ? 0x7dc776 : 0x423744;
    for (let i = 0; i < 2; i++) {
      const leg = legs[i], arm = arms[i];
      if (archer) {
        box(leg, bone, 0, -11, 0, 11, 26, 13);
        box(leg, shade, 0, -25, 0, 15, 9, 15);
        for (const s of sides) box(leg, bone, s*4, -38, 0, 5, 23, 8);
        box(leg, leather, 0, -49, 0, 16, 11, 18);
        box(leg, gold, 0, -44, 0, 17, 4, 19);
        box(leg, ink, 0, -54, 4, 20, 8, 29);
        box(arm, bone, 0, -12, 0, 11, 22, 12);
        box(arm, shade, 0, -24, 0, 15, 11, 16);
        box(arm, bone, 0, -35, 0, 10, 23, 11);
        box(arm, leather, 0, -36, 0, 15, 13, 16);
        box(arm, 0x22b3bc, 0, -42, 0, 17, 5, 17);
        box(arm, bone, 0, -50, 0, 16, 13, 16);
      } else {
        box(leg, pants, 0, -17, 0, 24, 42, 25);
        box(leg, leather, 0, -41, 0, 23, 26, 27);
        box(leg, cuff, 0, -32, 0, 26, 9, 28);
        box(leg, gold, 6, -32, 14, 6, 6, 3);
        box(leg, 0x472d2f, 0, -50, 5, 25, 13, 35);
        box(leg, ink, 0, -56, 5, 26, 4, 36);
        box(arm, sleeve, 0, -11, 0, 21, 33, 25);
        box(arm, marsh ? 0x607238 : mage ? 0xa664df : 0x68576b, 0, 0, 0, 24, 15, 28);
        box(arm, marsh ? skin : mage ? 0x562f85 : leather, 0, -35, 0, 19, 25, 21);
        box(arm, mage ? gold : marsh ? 0xddd2a4 : cuff, 0, -40, 0, 22, 7, 24);
        box(arm, skin, 0, -51, 0, 17, 17, 20);
        box(arm, skin, -sides[i]*8, -50, 6, 6, 10, 8);
      }
    }
    if (!archer) {
      box(body, pants, 0, 63, 0, 51, 18, 30);
      box(body, sleeve, 0, 95, 0, 49, 49, 33);
      box(body, leather, 0, 73, 0, 55, 11, 36);
      box(body, gold, 0, 73, 19, 14, 12, 4);
      box(body, leather, 0, 73, 22, 8, 5, 3);
      box(head, skin, 0, 0, 0, 54, 47, 46);
      box(head, skin, 0, -20, 1, 41, 13, 40);
    }
    if (archer) {
      // Plastron d'os, écharpe et carquois de flèches à plumes bleues.
      box(body, bone, 0, 90, 0, 11, 68, 13);
      box(body, shade, 0, 63, 0, 43, 13, 23);
      box(body, leather, 0, 67, 1, 46, 9, 28);
      box(body, gold, 0, 67, 16, 11, 10, 4);
      for (let i = 0; i < 3; i++) {
        const w = 34 + i*6;
        box(body, bone, 0, 81+i*12, 12, w, 7, 8);
        for (const s of sides) box(body, shade, s*(w/2-3), 81+i*12, 0, 7, 6, 23);
      }
      box(body, bone, 0, 96, 16, 8, 37, 5);
      box(body, bone, 0, 112, 0, 70, 11, 17);
      box(body, leather, 17, 104, -21, 19, 46, 19, 0, 0, -.32);
      box(body, brass, 24, 124, -21, 21, 8, 21, 0, 0, -.32);
      for (let i = 0; i < 3; i++) {
        const x = 33 + i*7, y = 142 + (i%2)*10;
        beam(body, gold, 20+i*4, 119, -21, x, y, -21, 3);
        box(body, 0x22c9cd, x, y, -21, 6, 13, 6, 0, 0, -.32);
      }
      box(body, 0xc33438, 0, 116, 0, 56, 13, 42);
      box(body, 0xf25936, 0, 121, 3, 58, 9, 44);
      box(body, 0xd33839, 19, 103, 21, 14, 30, 7, 0, 0, .28);
      box(body, gold, 21, 112, 25, 8, 8, 4, 0, 0, diamond);
      box(head, bone, 0, 5, 0, 58, 43, 46);
      box(head, bone, 0, -14, 0, 48, 16, 40);
      box(head, ink, 0, -16, 22, 35, 9, 4);
      box(head, bone, 0, -21, 15, 37, 6, 17);
      for (const x of [-12, -4, 4, 12]) box(head, bone, x, -14, 23, 6, 7, 4);
      for (const s of sides) {
        box(head, ink, s*15, 1, 23, 19, 15, 5);
        box(head, ink, s*15, 1, 23, 14, 20, 4);
        box(head, ice, s*14, 1, 26, 6, 9, 3);
        box(head, pearl, s*14-1, 3, 28, 3, 3, 1);
      }
      box(head, 0x764a38, 0, -8, 24, 6, 5, 3);
      box(head, 0x136b79, 0, 18, -1, 62, 11, 51);
      box(head, 0x19b0b5, 0, 25, -3, 60, 9, 49);
      box(head, 0x148b97, 0, 31, -5, 46, 7, 38);
      box(head, gold, -19, 19, 26, 9, 9, 4, 0, 0, diamond);
      box(head, 0xf65a32, -25, 32, -8, 9, 22, 10, -.25, 0, .36);
      box(head, gold, -29, 42, -11, 7, 9, 9, -.25, 0, .36);
      // Arc recourbé et corde tendue.
      box(hand, leather, 0, 0, 4, 8, 27, 8);
      for (const s of sides) {
        beam(hand, 0xc3772b, 0, 10*s, 4, -3, 37*s, 2, 7);
        beam(hand, 0xe9a94c, -3, 36*s, 2, 6, 53*s, -11, 6);
        beam(hand, brass, 6, 52*s, -11, 10, 58*s, -22, 5);
        box(hand, gold, 0, 12*s, 4, 9, 7, 9);
        box(hand, 0x3cd8c2, 10, 58*s, -22, 6, 7, 7);
      }
      box(hand, cream, 10, 0, -22, 1.6, 116, 1.6);
    } else if (marsh) {
      // Jardinier des roseaux, salopette rapiécée et nénuphar sur la tête.
      box(body, 0x276975, 0, 86, 16, 39, 19, 7);
      for (const s of sides) {
        box(body, 0x2d8790, 17*s, 101, 17, 8, 35, 6);
        box(body, gold, 17*s, 92, 21, 6, 6, 3);
        box(body, 0x276975, 16*s, 98, -17, 8, 44, 5, 0, 0, s*.24);
      }
      box(body, 0xe28a39, 9, 83, 20, 10, 10, 3, 0, 0, .21);
      box(legs[0], 0xb8834c, 0, -19, 13, 17, 13, 4, 0, 0, -.19);
      for (const s of sides) {
        box(head, 0x479353, 14*s, -1, 23, 19, 16, 5);
        box(head, honey, 14*s, -2, 26, 13, 10, 3);
        box(head, ink, 14*s, -2, 28, 5, 8, 2);
        box(head, 0x296047, 14*s, 8, 25, 19, 5, 6, 0, 0, -s*.12);
        box(head, 0x97e088, 22*s, -10, 25, 5, 4, 3);
        box(head, 0x4c9f61, s*29, -1, -3, 8, 12, 14);
      }
      box(head, 0x31543d, 0, -15, 23, 23, 5, 4);
      box(head, cream, -7, -15, 26, 6, 6, 3);
      box(head, 0x216345, 0, 21, -2, 59, 12, 51);
      box(head, 0x498c42, -19, 13, 23, 14, 15, 7);
      box(head, 0x337044, 24, 9, 9, 12, 26, 19);
      box(head, 0x67b24d, 3, 28, -2, 66, 6, 50, 0, .15);
      box(head, 0x87d151, 15, 29, 14, 32, 6, 25, 0, -.21);
      for (let i = 0; i < 3; i++) {
        const x = -17-i*8, y = 42 + (i%2)*8;
        beam(head, 0x90b837, -18, 28, -9, x, y, -12, 3);
        box(head, i === 1 ? 0xc67134 : 0x9a4e28, x, y, -12, 5, 13, 6);
      }
      flower(head, 16, 34, 9, 0xff5d8a);
    } else if (mage) {
      // Manteau évasé, tresses cuivrées, croissant d’or, fiole à bulles.
      box(body, 0x602c89, 0, 58, 0, 61, 25, 39);
      box(body, 0x7837ab, 0, 43, 0, 70, 14, 45);
      box(body, 0xe5a34d, 0, 37, 0, 71, 4, 46);
      box(body, 0x3c285b, 0, 79, -21, 62, 79, 10, .1);
      box(body, 0x20a5a9, 0, 113, 1, 59, 15, 42);
      box(body, gold, 0, 106, 23, 16, 16, 5, 0, 0, diamond);
      box(body, ice, 0, 106, 27, 9, 9, 4, 0, 0, diamond);
      for (const s of sides) {
        box(body, 0x23bdad, s*18, 68, 22, 10, 11, 9);
        box(body, 0xc3ffeb, s*18, 75, 22, 6, 5, 6);
        box(body, brass, s*18, 79, 22, 7, 4, 7);
        box(head, 0x9e3f2a, s*25, -2, 0, 12, 44, 45);
        for (let i = 0; i < 4; i++)
          box(head, i%2 ? 0xdf5627 : 0xf77a32, s*(24-i%2*4), -9-i*11, 19, 13, 14, 13, 0, 0, s*(i%2 ? .35 : -.35));
        box(head, 0x159897, s*20, -40, 19, 14, 6, 14);
        box(head, 0xf27957, s*17, -10, 23, 9, 5, 3);
      }
      eyes(head, 12, 0, 24, 10);
      box(head, 0x872d32, 0, -14, 24, 10, 3, 3);
      box(head, 0x9e3f2a, 0, 16, -2, 56, 16, 54);
      box(head, 0xf77a32, -10, 11, 24, 26, 10, 6, 0, 0, -.18);
      box(head, 0x422564, 0, 21, -1, 98, 7, 72);
      box(head, 0x7443ad, 0, 25, -1, 78, 6, 79);
      box(head, 0x6935a2, -1, 36, -4, 58, 20, 56);
      box(head, 0x19929b, -1, 33, -4, 60, 9, 58);
      box(head, 0x824ac8, -7, 50, -6, 43, 16, 43, 0, 0, .15);
      box(head, 0x673c9f, -21, 61, -8, 30, 14, 28, 0, 0, .34);
      box(head, 0x4c287b, -38, 69, -8, 21, 10, 18, 0, 0, .16);
      box(head, honey, -48, 64, -8, 9, 9, 9, 0, 0, diamond);
      for (const s of sides) box(head, gold, 5, 34 + s*8, 27, 12, 5, 6);
      box(head, gold, -2, 34, 27, 6, 16, 6);
      box(head, honey, 11, 34, 27, 6, 6, 5, 0, 0, diamond);
      box(hand, 0x65364b, 0, 9, 7, 7, 31, 7);
      box(hand, gold, 0, 22, 7, 23, 6, 23);
      box(hand, 0xbc48b6, 0, 32, 7, 24, 16, 24);
      box(hand, shine(0xff5dda), 0, 35, 7, 25, 9, 25);
      box(hand, 0xd0fafd, 0, 43, 7, 19, 7, 19);
      box(hand, 0x84b7d6, 0, 49, 7, 11, 9, 11);
      box(hand, brass, 0, 54, 7, 13, 5, 13);
      box(hand, pearl, -7, 35, 20, 4, 8, 3);
      box(hand, pearl, -2, 41, 19, 4, 4, 3);
      for (let i = 0; i < 3; i++) box(hand, ink, 7, 27+i*5, 20, i===1 ? 4 : 7, 2, 2);
    } else {
      // Le brigand des cendres porte des lunettes de fournaise et une lanterne.
      box(body, 0x392e3c, 0, 92, -20, 54, 58, 13);
      box(body, leather, 0, 95, 19, 11, 57, 6, 0, 0, -.75);
      for (let i = 0; i < 3; i++) box(body, gold, -10+i*8, 84+i*9, 23, 5, 5, 3);
      box(body, cuff, 21, 68, 20, 18, 20, 11);
      box(body, leather, 21, 73, 25, 20, 11, 5);
      box(body, gold, 21, 71, 29, 6, 6, 3);
      box(body, 0xd03928, 0, 114, 1, 59, 13, 44);
      box(body, 0xf3552b, 18, 101, 21, 17, 23, 7, 0, 0, .3);
      box(head, 0x745144, 0, 1, 15, 53, 23, 19);
      box(head, 0x302b3e, 0, 14, -2, 61, 32, 52);
      box(head, 0x625466, 0, 28, -3, 51, 10, 46);
      box(head, 0xad302c, 0, -13, 15, 59, 19, 26);
      box(head, 0xee4322, 0, -9, 19, 61, 9, 22);
      box(head, 0xd53522, 0, -22, 23, 27, 14, 12, 0, 0, .17);
      box(head, gold, 0, 19, 27, 50, 5, 5);
      for (const s of sides) {
        box(head, 0x302b3e, s*22, 33, 4, 14, 18, 15, 0, 0, -s*.22);
        box(head, 0xe5663c, s*22, 35, 12, 7, 10, 4, 0, 0, -s*.22);
        box(head, ink, s*13, 2, 24, 21, 14, 6);
        box(head, honey, s*13, 2, 28, 10, 6, 3, 0, 0, s*.17);
        box(head, brass, s*15, 21, 28, 22, 19, 8);
        box(head, gold, s*15, 21, 32, 19, 17, 5);
        box(head, 0x6f251a, s*15, 21, 35, 15, 13, 4);
        box(head, 0xff772c, s*15-2, 23, 38, 8, 5, 3, 0, 0, .43);
      }
      box(hand, brass, 0, -9, 5, 6, 22, 7);
      box(hand, gold, 0, -18, 5, 21, 6, 21);
      box(hand, shine(0xff7c1d), 0, -31, 5, 18, 21, 18);
      box(hand, honey, 0, -32, 14, 9, 13, 4, 0, 0, diamond);
      for (const s of sides) box(hand, brass, s*10, -31, 13, 4, 23, 6);
      box(hand, brass, 0, -43, 5, 24, 6, 23);
    }
    return {
      height: mage ? 2.19 : marsh ? 2.02 : 1.9, radius: mage ? .51 : .48,
      animate(t, moving, acting) {
        const stride = moving ? sin(t*(marsh ? 5 : 8)) : 0;
        body.position.y = sin(t*2.7) + 2.3*stride*stride;
        body.rotation.y = stride*.12;
        head.rotation.y = .17*sin(t*1.9) - body.rotation.y*.7;
        head.rotation.z = marsh ? -.15 + .09*sin(t*3) : .04*sin(t*2);
        head.rotation.x = acting ? -.13 + .08*sin(t*10) : .04*sin(t*2.7);
        for (let i = 0; i < 2; i++) {
          const phase = stride*sides[i];
          step(legs[i], 58, archer ? 14.5 : 18, archer ? 4 : 5,
            phase*(mage ? .28 : .48), Math.max(0, phase)*4);
          const arm = arms[i];
          arm.rotation.z = sides[i]*((archer && !i ? .4 : .13) + (acting ? .18 : 0));
          if (marsh) arm.rotation.x = -1.2 - phase*.26 - (acting ? .48 : .12*sin(t*3+i));
          else if (i === 0) arm.rotation.x = (acting ? -1.6 - .3*sin(t*7) : (archer ? -.94 : -.52) - phase*.22);
          else arm.rotation.x = acting ? -.97 - .32*sin(t*8) : -.15 - phase*.46;
        }
        hand.rotation.x = -arms[0].rotation.x;
        hand.rotation.y = archer ? .12 : 0;
        hand.rotation.z = archer ? 1.05 : 0;
      },
    };
  }

  function flower(g, x, y, z, color) {
    for (const s of sides) {
      box(g, color, x+s*6, y, z, 8, 7, 8, 0, 0, s*.4);
      box(g, color, x, y, z+s*6, 8, 7, 8, -s*.4);
    }
    box(g, gold, x, y+4, z, 7, 6, 7);
  }

  function spider(g) {
    const body = joint(g, 0, 49), head = joint(body, 0, -1, 41);
    const shell = 0x403561, fur = 0x695293, feet = 0x28213f, amber = 0xff7c28;
    box(body, feet, 0, 0, -3, 70, 39, 77);
    box(body, shell, 0, 9, -35, 83, 51, 74);
    box(body, fur, 0, 31, -39, 67, 19, 57);
    box(body, 0x846bb0, 0, 41, -38, 51, 7, 37);
    box(body, amber, 0, 45, -38, 20, 3, 20, 0, diamond);
    box(body, honey, 0, 47, -38, 10, 3, 10, 0, diamond);
    box(head, shell, 0, 0, 0, 79, 45, 50);
    box(head, fur, 0, 21, -2, 67, 11, 40);
    box(head, feet, 0, -1, 22, 61, 36, 16);
    for (const s of sides) {
      box(body, amber, s*39, 15, -37, 10, 16, 43);
      box(body, 0xfeb647, s*29, 34, -42, 8, 15, 25);
      box(head, fur, s*38, 13, 4, 17, 13, 26, 0, 0, s*.55);
      box(head, 0xff6820, s*15, 1, 31, 23, 25, 9);
      box(head, honey, s*15, 1, 35, 17, 20, 5);
      box(head, ink, s*15, 2, 38, 12, 16, 4);
      box(head, pearl, s*15-2, 6, 40, 6, 6, 2);
      box(head, honey, s*33, 6, 25, 8, 9, 6);
      box(head, amber, s*25, 20, 24, 8, 7, 6);
      box(head, fur, s*13, -17, 33, 17, 15, 17, 0, 0, s*.24);
      box(head, cream, s*10, -24, 36, 8, 10, 7, 0, 0, -s*.12);
    }
    const legs = [];
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const z = i*22-32;
        const leg = joint(g, s*23, 0, z);
        const x = s*(i===0 || i===3 ? 52 : 69), y = i%2 ? 61 : 69, dz = z*1.04;
        beam(leg, shell, 0, 48, 0, x, y, dz, 14);
        box(leg, fur, x, y, dz, 17, 16, 18);
        beam(leg, feet, x, y, dz, x*1.29, 12, dz*1.54, 11);
        box(leg, amber, x*1.09, y-15, dz*1.15, 14, 8, 16, 0, 0, s*.27);
        box(leg, feet, x*1.29, 7, dz*1.54, 10, 14, 13);
        legs.push(leg);
      }
    }
    return {
      height: .99, radius: .94,
      animate(t, moving, acting) {
        const wobble = sin(t*3);
        body.position.y = 49 + wobble*2;
        head.rotation.x = acting ? -.42*sin(t*9) : .1*wobble;
        head.position.z = acting ? 52 + 6*sin(t*9) : 41;
        for (let i = 0; i < legs.length; i++) {
          const phase = t*10 + (i%2)*Math.PI + (i>=4 ? Math.PI : 0);
          legs[i].scale.x = acting ? 1.10 : 1;
          legs[i].position.y = moving ? Math.max(0, sin(phase))*14 : 0;
          legs[i].rotation.y = moving ? .26*cos(phase) : .018*wobble;
        }
      },
    };
  }

  function slime(g) {
    const body = joint(g), sprout = joint(body, -6, 68, 0);
    box(body, 0x287a5b, 0, 8, 0, 85, 16, 75);
    box(body, 0x3dbe73, 0, 30, 0, 96, 42, 86);
    box(body, 0x62db7d, 0, 51, 0, 88, 23, 77);
    box(body, 0x8be980, 0, 65, 0, 69, 12, 64);
    box(body, 0x83dc59, 0, 71, -3, 52, 5, 47);
    for (const s of sides) {
      box(body, 0x247661, s*21, 33, 43, 19, 25, 6);
      box(body, 0xff9780, s*33, 23, 44, 11, 6, 3);
      box(body, 0xb6ffa5, s*34, 55, 39, 9, 8, 3);
      box(body, 0x8ee784, s*48, 35, -7, 4, 12, 12);
      box(body, 0x85e286, s*48, 23, 6, 4, 7, 7);
      box(body, 0x348b4d, s*9, 78, -8, 21, 9, 18, 0, s*.3, s*.53);
    }
    eyes(body, 21, 34, 48, 19);
    box(body, ink, 0, 24, 44, 12, 5, 4);
    box(body, 0xdefec3, -18, 57, 39, 13, 6, 4);
    box(sprout, 0x38803f, 0, 12, 0, 5, 25, 6);
    box(sprout, 0x9ccc2e, -10, 16, 0, 19, 7, 12, 0, 0, -.49);
    flower(sprout, 0, 26, 0, 0xfff9d6);
    return {
      height: 1.07, radius: .47,
      animate(t, moving, acting) {
        const hop = moving ? Math.max(0, sin(t*8)) : 0;
        const squash = 1 + .047*sin(t*3) + .05*hop - (acting ? .18 + .09*sin(t*10) : 0);
        const spread = 1/Math.sqrt(squash);
        body.position.y = hop*12;
        body.scale.set(spread, squash, spread);
        sprout.rotation.z = .35*sin(t*4);
      },
    };
  }

  function watcher(g) {
    const body = joint(g, 0, 92), head = joint(body, 0, 47, 2), pupil = joint(head, 0, 0, 34);
    const dusk = 0x29284b, blue = 0x46458a, lilac = 0x9186ee, cyan = 0x19cdc9;
    const arms = [];
    box(body, dusk, 0, -9, 0, 48, 65, 34);
    box(body, blue, 0, -37, -2, 61, 29, 42);
    box(body, dusk, 0, -54, -3, 52, 13, 38);
    box(body, gold, 0, 9, 5, 65, 12, 35);
    box(body, blue, 0, 17, 5, 72, 12, 39);
    box(body, gold, 0, -5, 23, 27, 27, 6, 0, 0, diamond);
    box(body, dusk, 0, -5, 26, 21, 21, 6, 0, 0, diamond);
    jewel(body, ice, 0, -5, 30, 30, 29, 16);
    jewel(body, shine(0x5bbeeb), 0, -68, -1, 32, 30, 25);
    for (const s of sides) {
      box(body, dusk, s*20, -40, -21, 16, 63, 16, .15, 0, s*.14);
      box(body, lilac, s*19, -36, 20, 6, 26, 5);
      box(body, cyan, s*19, -45, 22, 10, 9, 5, 0, 0, diamond);
      const arm = joint(body, s*47, 0);
      arms.push(arm);
      box(arm, blue, 0, -10, 0, 18, 42, 24, 0, 0, s*.14);
      box(arm, dusk, 0, 10, 0, 24, 24, 32);
      box(arm, lilac, 0, 23, 0, 21, 7, 29);
      box(arm, gold, 0, 6, 0, 25, 5, 34);
      box(arm, gold, s*3, -25, 0, 21, 6, 28);
      jewel(arm, ice, s*6, -40, 0, 24, 19, 24);
    }
    box(head, dusk, 0, 0, 0, 70, 47, 51);
    box(head, blue, 0, 21, -2, 79, 17, 51);
    box(head, lilac, 0, 30, -4, 54, 7, 40);
    box(head, gold, 0, 0, 26, 34, 34, 6, 0, 0, diamond);
    box(head, ink, 0, 0, 29, 28, 28, 4, 0, 0, diamond);
    box(head, ice, 0, 0, 31, 38, 15, 4);
    box(head, ice, 0, 0, 31, 25, 24, 4);
    box(pupil, 0x37295c, 0, 0, 0, 12, 22, 5);
    box(pupil, pearl, -4, 5, 3, 6, 6, 4);
    for (const s of sides) {
      box(head, lilac, s*26, 14, 26, 31, 9, 10, 0, 0, s*.36);
      box(head, blue, s*32, -6, 19, 13, 26, 24);
      box(head, brass, s*43, 18, -3, 12, 13, 19);
      box(head, gold, s*49, 28, -3, 10, 28, 14, 0, 0, -s*.32);
      box(head, honey, s*53, 44, -3, 8, 13, 9);
    }
    return {
      height: 1.98, radius: .55,
      animate(t, moving, acting) {
        body.position.y = 92 + 6*sin(t*2.7);
        body.rotation.x = moving ? .14 : 0;
        head.rotation.y = .3*sin(t*1.8);
        pupil.position.x = 5*sin(t*3.2);
        pupil.scale.y = acting ? .6 : 1;
        for (let i = 0; i < 2; i++) {
          arms[i].position.y = 4*cos(t*3+i*2);
          arms[i].rotation.x = acting ? -1.6 : -.17 + .13*sin(t*3+i);
          arms[i].rotation.z = sides[i]*(.08 + .11*sin(t*2.7));
        }
      },
    };
  }

  function wisp(g) {
    const body = joint(g, 0, 54), wings = [], sparks = joint(body);
    box(body, 0x2063af, 0, 0, 0, 41, 37, 32);
    box(body, 0x288edd, 0, 17, 0, 35, 11, 28);
    box(body, 0x102856, 0, 0, 13, 34, 23, 11);
    box(body, 0x4abde6, 0, -18, 0, 31, 12, 26);
    box(body, 0x93edf9, 0, -25, -5, 22, 11, 18);
    jewel(body, ice, 0, -35, -7, 16, 19, 15);
    box(body, honey, 0, 14, 19, 7, 7, 5, 0, 0, diamond);
    for (const s of sides) {
      box(body, ice, s*8, 0, 20, 6, 11, 4);
      beam(body, 0x429cdf, s*9, 18, 1, s*18, 31, -4, 4);
      box(body, honey, s*18, 31, -4, 7, 7, 7, 0, 0, diamond);
      const wing = joint(body, s*15, 0, -5);
      wings.push(wing);
      box(wing, 0x725cf0, s*14, 10, 0, 31, 17, 8, 0, 0, s*.61);
      box(wing, 0x4cd4ff, s*21, 13, 0, 24, 13, 10, 0, 0, s*.61);
      box(wing, ice, s*27, 18, 0, 12, 7, 11, 0, 0, s*.61);
      box(wing, 0x9f7bef, s*11, -9, 0, 21, 12, 6, 0, 0, -s*.48);
      box(wing, shine(0xebbcff), s*17, -12, 0, 10, 6, 7, 0, 0, -s*.48);
      box(sparks, pearl, s*36, s*18, 0, 5, 5, 5, 0, 0, diamond);
      box(sparks, ice, s*29, -23, 0, 3, 3, 3);
    }
    return {
      height: .94, radius: .32,
      animate(t, moving, acting) {
        body.position.y = 54 + 4*sin(t*3.2);
        body.rotation.x = moving ? .25 : 0;
        body.rotation.z = .09*sin(t*4);
        sparks.rotation.y = t*2;
        sparks.scale.setScalar(acting ? 1.5 : 1);
        wings[0].rotation.y = -.51*sin(t*18);
        wings[1].rotation.y = -wings[0].rotation.y;
      },
    };
  }

  function mole(g) {
    const body = joint(g, 0, 52), head = joint(body, 0, 21, 20), paws = [];
    const fur = 0x58414a, pink = 0xf8837d, metal = 0x52667c;
    box(body, fur, 0, -6, -6, 79, 60, 69);
    box(body, 0x896050, 0, -13, 25, 52, 36, 15);
    box(body, 0x275873, 0, -19, 0, 82, 29, 67);
    box(body, 0x844931, 0, -24, 0, 84, 11, 71);
    box(body, gold, 0, -24, 36, 15, 12, 5);
    box(body, 0x78422d, 0, -24, 39, 8, 6, 4);
    box(head, fur, 0, 0, 0, 68, 47, 51);
    box(head, 0x886553, 0, -12, 26, 46, 22, 17);
    box(head, pink, 0, -8, 36, 27, 16, 11);
    box(head, 0xffbaa1, -6, -5, 42, 9, 5, 4);
    box(head, 0xd38123, 0, 21, 1, 82, 9, 64);
    box(head, 0xffb52f, 0, 29, -4, 66, 14, 49);
    box(head, gold, 0, 37, -4, 44, 7, 36);
    box(head, metal, 0, 30, 27, 22, 20, 14);
    box(head, honey, 0, 30, 35, 16, 14, 6);
    box(head, pearl, -2, 31, 39, 9, 9, 4);
    for (const s of sides) {
      box(head, brass, s*18, 6, 27, 27, 23, 10);
      box(head, ink, s*18, 6, 32, 20, 17, 7);
      box(head, ice, s*18-3, 8, 36, 8, 5, 3, 0, 0, .45);
      box(head, brass, s*33, 6, 0, 7, 10, 53);
      box(body, 0x337791, s*26, -4, 30, 12, 35, 12);
      box(body, gold, s*26, -10, 37, 7, 7, 5);
      box(g, fur, s*23, 11, 1, 28, 22, 45);
      box(g, 0xb77b5d, s*23, 8, 20, 29, 14, 21);
      const paw = joint(body, s*40, 2, 7);
      paws.push(paw);
      box(paw, fur, s*7, -13, 5, 23, 32, 37);
      box(paw, pink, s*9, -22, 24, 33, 23, 29);
      box(paw, 0xffb297, s*9, -27, 39, 34, 17, 17);
      for (const i of [-1, 0, 1]) box(paw, cream, s*9+i*11, -35, 47, 9, 16, 17, -.25);
    }
    return {
      height: 1.16, radius: .53,
      animate(t, moving, acting) {
        const dig = sin(t*(acting ? 11 : 6));
        body.position.y = 52 + 1.7*sin(t*3.2);
        body.rotation.y = moving ? .17*dig : .04*dig;
        head.rotation.y = .17*sin(t*2.4);
        for (let i = 0; i < 2; i++) {
          paws[i].rotation.x = acting ? -.7 + sides[i]*dig*.7 : -.15 + sides[i]*dig*.12;
          paws[i].rotation.z = sides[i]*(moving ? .21 : .08);
        }
      },
    };
  }

  function ray(g) {
    const body = joint(g, 0, 50), wings = [], tail = joint(body, 0, 0, -49);
    const ocean = 0x116caa, deep = 0x1e4582, aqua = 0x13b7c9;
    box(body, 0x93f1ee, 0, -6, 8, 77, 17, 91);
    box(body, deep, 0, 1, 0, 76, 17, 112);
    box(body, ocean, 0, 10, 4, 65, 12, 89);
    box(body, aqua, 0, 16, -5, 28, 8, 55);
    box(body, 0xcdf9f9, 0, -7, 54, 51, 10, 9);
    box(body, deep, 0, -5, 58, 23, 3, 5);
    eyes(body, 21, 4, 57, 14);
    for (const s of sides) {
      box(body, aqua, s*42, 2, 49, 17, 19, 42, -.14, -s*.16);
      box(body, ice, s*41, 6, 70, 13, 12, 11);
      box(body, ice, s*18, 16, 23, 11, 3, 10, 0, diamond);
      box(body, 0x20dbcd, s*21, 17, -4, 7, 3, 7);
      box(body, ice, s*19, 16, -23, 6, 3, 6);
      const wing = joint(body, s*34, 1, -3);
      wings.push(wing);
      for (let i = 0; i < 6; i++) {
        const x = s*(7 + i*14), z = 6 - i*6, d = 94-i*13;
        box(wing, i<2 ? ocean : i<4 ? deep : 0x227ab6, x, 0, z, 14, 17-i*2, d);
        box(wing, i%2 ? ice : aqua, x, .8, z+d/2, 13, 13-i, 9);
        box(wing, i%2 ? aqua : ice, x, 9-i, z+11-i*2, 7, 3, 8, 0, diamond);
        if (i<4) box(wing, 0x18aaca, x, 9-i, z-20, 6, 3, 6);
      }
    }
    box(tail, deep, 0, 0, -12, 33, 14, 34);
    box(tail, ocean, 0, 0, -34, 15, 11, 33);
    box(tail, aqua, 0, 0, -59, 7, 7, 37);
    box(tail, ice, 0, 0, -80, 14, 6, 14, 0, diamond);
    return {
      height: .79, radius: .83,
      animate(t, moving, acting) {
        const wave = sin(t*(moving ? 5 : 2.4));
        body.position.y = 50 + 4*wave;
        body.rotation.x = acting ? -.14 : .035*cos(t*2.7);
        wings[0].rotation.z = -.3*wave;
        wings[1].rotation.z = .3*wave;
        tail.rotation.y = .3*cos(t*3);
        tail.rotation.x = .13*wave;
      },
    };
  }

  function seahorse(g) {
    const body = joint(g, 0, 67), head = joint(body, 0, 26, 4);
    const fin = joint(body, 0, 1, -21), tail = joint(body, 0, -25, -5);
    const jade = 0x1ebab8, glass = 0x58e6e1, sea = 0x23879e, shell = 0xfe7597;
    box(body, sea, 0, -5, -4, 31, 41, 36);
    box(body, glass, 0, -9, 6, 32, 32, 35);
    box(body, jade, 0, 12, -9, 26, 27, 25);
    for (let i = 0; i < 4; i++)
      box(body, i%2 ? 0xffc096 : cream, 0, 4-i*8, 23, 18, 7, 9);
    for (const s of sides) {
      box(body, ice, s*16, -7, 13, 3, 16, 5);
      box(body, shell, s*19, -6, 1, 10, 20, 13, -.5, 0, s*.24);
      box(body, 0xffb0b3, s*19, -2, 4, 11, 6, 11, -.5);
      box(head, ice, s*18, 3, -6, 4, 12, 5);
      box(head, shell, s*14, 19, -3, 7, 17, 8, -.23, 0, -s*.27);
      jewel(head, 0xffc6ae, s*16, 28, -5, 15, 15, 14);
      box(head, shell, s*14, -5, 14, 7, 4, 5);
    }
    box(head, jade, 0, 1, -1, 36, 27, 36);
    box(head, glass, 0, 3, 7, 37, 25, 27);
    box(head, sea, 0, -9, 22, 16, 14, 30, .27);
    box(head, jade, 0, -13, 34, 13, 11, 25, .27);
    box(head, cream, 0, -16, 45, 17, 14, 8, .27);
    box(head, sea, 0, -16, 49, 10, 7, 3, .27);
    box(head, 0xffa272, 0, 19, -7, 12, 13, 12);
    jewel(head, honey, 0, 31, -8, 18, 25, 18);
    eyes(head, 11, 5, 21, 11);
    for (let i = 0; i < 5; i++) {
      const z = (2 - Math.abs(2-i))*6;
      box(fin, i%2 ? 0xffa999 : shell, 0, 16-i*8, -z/2, 9, 8, 12+z);
    }
    // Queue en spirale dans le plan du dos et du museau.
    box(tail, jade, 0, -6, 0, 23, 18, 22);
    box(tail, sea, 0, -19, -6, 17, 15, 22);
    box(tail, jade, 0, -24, -23, 13, 11, 29);
    box(tail, glass, 0, -14, -36, 12, 24, 10);
    box(tail, ice, 0, -3, -30, 9, 7, 17);
    return {
      height: 1.37, radius: .34,
      animate(t, moving, acting) {
        body.position.y = 67 + 4*sin(t*2.6);
        body.rotation.x = moving ? .17 : .04*sin(t*2.3);
        head.rotation.y = .21*sin(t*2.1);
        head.rotation.x = acting ? -.4 : .05*sin(t*3);
        fin.rotation.y = .56*sin(t*17);
        tail.rotation.x = .2*cos(t*3.4);
      },
    };
  }

  function turtle(g) {
    const body = joint(g, 0, 32), head = joint(body, 0, 2, 54), flippers = [];
    const jade = 0x3eac88, skin = 0x8cdf9d, coral = 0xea5545, pink = 0xff8a66;
    box(body, 0xffda92, 0, -8, 0, 79, 24, 93);
    box(body, 0xf69a47, 0, 1, 0, 98, 13, 98);
    box(body, 0xffcb67, 0, 3, 0, 85, 10, 109);
    box(body, 0x994538, 0, 13, 0, 84, 19, 87);
    box(body, 0xab3f33, 0, 20, 0, 63, 16, 67);
    for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
      const y = 31 - (Math.abs(x)+Math.abs(z))*4;
      box(body, (x+z)%2 ? 0xda4133 : coral, x*27, y, z*28, 25, 12, 26);
      box(body, (x+z)%2 ? pink : 0xffb05c, x*27, y+5, z*28, 16, 5, 16);
    }
    box(body, jade, 0, -7, -54, 18, 16, 26);
    for (const s of sides) {
      const x = s*19;
      box(body, coral, x, 48, -17, 9, 30, 10);
      box(body, pink, x, 63, -17, 10, 8, 11);
      box(body, coral, x+s*7, 50, -17, 17, 7, 8);
      box(body, pink, x+s*15, 56, -17, 7, 14, 9);
      box(body, 0x37a185, s*10, 43, -4, 17, 10, 11, 0, 0, s*.65);
      box(head, 0x257561, s*23, 0, 0, 5, 8, 10);
      box(head, 0x257561, s*22, 12, -5, 5, 6, 7);
      box(head, 0xf69672, s*18, -4, 25, 8, 4, 4);
      for (const front of [true, false]) {
        const fin = joint(body, s*33, -10, front ? 30 : -29);
        flippers.push(fin);
        const length = front ? 41 : 31;
        box(fin, jade, s*15, 0, 0, 34, 15, 25);
        box(fin, skin, s*(length-5), 0, 0, 19, 11, 19);
        box(fin, jade, s*(length-6), 6, 4, 8, 4, 8);
        box(fin, 0x287d66, s*19, 8, -2, 9, 4, 10);
      }
    }
    box(head, jade, 0, 4, 0, 46, 34, 44);
    box(head, skin, 0, -8, 3, 43, 16, 45);
    box(head, cream, 0, -15, 3, 31, 7, 39);
    box(head, 0x255447, 0, -8, 26, 16, 3, 3);
    eyes(head, 14, 6, 23, 13);
    return {
      height: 1.02, radius: .67,
      animate(t, moving, acting) {
        const swing = sin(t*(moving ? 5 : 2));
        body.position.y = 32 + 2*sin(t*2);
        head.position.z = acting ? 35 : 54;
        head.rotation.y = .22*cos(t*2);
        for (let i = 0; i < 4; i++) {
          const s = i < 2 ? -1 : 1;
          flippers[i].rotation.y = s*(i%2 ? .54 : -.42) + s*swing*.36;
          flippers[i].rotation.z = s*(-.12 + .14*swing);
        }
      },
    };
  }

  function fish(g) {
    const body = joint(g, 0, 38), tail = joint(body, 0, 0, -29);
    const blue = 0x135fc7, aqua = 0x11c6d9, orange = 0xff7726;
    box(body, blue, 0, 0, 0, 25, 37, 43);
    box(body, aqua, 0, 0, 19, 24, 28, 17);
    box(body, 0xffba39, 0, -1, 26, 21, 22, 12);
    box(body, orange, 0, -5, 33, 10, 6, 6);
    box(body, blue, 0, 0, -23, 18, 23, 22);
    box(body, gold, 0, 16, -4, 9, 18, 27, .16);
    box(body, orange, 0, 22, -9, 6, 12, 24, .26);
    box(body, 0xf5ebca, 0, -16, 1, 17, 10, 32);
    for (const s of sides) {
      box(body, 0xfee768, 0, 0, s*13, 27, 38, 6);
      box(body, ice, s*13, 9, -2, 4, 5, 9);
      box(body, gold, s*15, -3, 4, 7, 10, 18, -.35, -s*.5);
      box(body, ink, s*11, 5, 24, 6, 11, 10);
      box(body, cream, s*14, 7, 28, 3, 4, 4);
      box(tail, orange, 0, s*7, -11, 10, 13, 25, s*.48);
      box(tail, gold, 0, s*13, -19, 11, 12, 10, s*.48);
    }
    return {
      height: .69, radius: .32,
      animate(t, moving, acting) {
        const wave = sin(t*(moving ? 12 : 5));
        body.position.y = 38 + 2*sin(t*3);
        body.rotation.y = .11*wave;
        body.rotation.x = acting ? -.28 : 0;
        tail.rotation.y = .53*wave;
      },
    };
  }

  function phoenix(g) {
    const body = joint(g, 0, 94), head = joint(body, 0, 28, 29);
    const wings = [], tail = joint(body, 0, -4, -30);
    const fire = 0xff6823, rust = 0xc52b22, copper = 0xe94a1e;
    box(body, rust, 0, -1, -3, 54, 45, 70);
    box(body, fire, 0, 6, 6, 56, 42, 55);
    box(body, gold, 0, 2, 28, 38, 37, 26);
    box(body, cream, 0, 4, 39, 22, 32, 12);
    box(body, honey, 0, 4, 45, 12, 12, 5, 0, 0, diamond);
    box(head, copper, 0, 0, -4, 51, 41, 49);
    box(head, fire, 0, 5, 6, 49, 40, 42);
    box(head, gold, 0, -5, 32, 20, 12, 23);
    box(head, brass, 0, -12, 37, 17, 7, 14);
    box(head, 0xffd350, 0, -10, 43, 13, 12, 8);
    box(head, 0xffa122, 0, 29, -7, 16, 23, 36, .51);
    box(head, honey, 0, 40, -21, 10, 13, 32, .51);
    eyes(head, 14, 4, 27, 13);
    for (const s of sides) {
      box(head, gold, s*15, 13, 28, 22, 6, 9, 0, 0, s*.24);
      box(head, cream, s*19, -6, 26, 12, 6, 7);
      box(head, rust, s*24, 13, -17, 13, 18, 41, .47, -s*.16);
      box(head, gold, s*28, 21, -28, 9, 11, 25, .48, -s*.16);
      box(body, brass, s*15, -28, 0, 11, 19, 13, -.36);
      box(body, gold, s*15, -35, 3, 14, 8, 21);
      const wing = joint(body, s*23, 9, 0);
      wings.push(wing);
      for (let i = 0; i < 7; i++) {
        const x = s*(10+i*15), y = i*i*.84, z = 20-i*4;
        const length = 65 + i*2;
        // Rémiges décalées, bord d’attaque ambré, pointes incandescentes.
        box(wing, i%2 ? rust : copper, x, y, z-length/2, 18, 10, length, .02, -s*.17);
        box(wing, fire, x, y+5, z-14, 17, 10, 39);
        box(wing, gold, x, y+8, z+3, 16, 12, 21);
        box(wing, honey, x, y+9, z+14, 15, 8, 8);
        box(wing, i%2 ? 0xfe9321 : gold, x+s*8, y+1, z-length, 13, 8, 22, .02, -s*.24);
        if (i%2 === 0)
          box(wing, honey, x+s*11, y+1, z-length-13, 10, 6, 13, 0, -s*.24);
      }
    }
    for (let i = -2; i <= 2; i++) {
      const length = 97 - Math.abs(i)*16, a = -.19*i;
      box(tail, i%2 ? copper : rust, i*13, i*i, -length/2, 19, 11, length, 0, a);
      box(tail, i%2 ? gold : fire, i*13, i*i+5, -length/2, 11, 6, length-1, 0, a);
      box(tail, honey, i*13 - sin(a)*length/2, i*i+3, -length, 13, 9, 23, 0, a);
    }
    return {
      height: 1.98, radius: .78,
      animate(t, moving, acting) {
        const beat = sin(t*(moving ? 6.6 : 4.5));
        body.position.y = 94 - 6*beat;
        body.rotation.x = moving ? .13 : 0;
        head.rotation.y = .22*sin(t*1.9);
        head.rotation.x = acting ? -.42 + .08*sin(t*11) : .05*sin(t*3);
        tail.rotation.x = -.35 + .21*sin(t*3.1);
        tail.rotation.y = .11*cos(t*2.7);
        wings[0].scale.x = wings[1].scale.x = acting ? 1.14 : 1;
        wings[0].rotation.z = -.5*beat;
        wings[1].rotation.z = .5*beat;
      },
    };
  }

  function bird(g) {
    const body = joint(g, 0, 36), head = joint(body, 0, 16, 19), wings = [];
    box(body, 0x13688f, 0, 0, -3, 36, 32, 45);
    box(body, 0xec6517, 0, 1, 13, 34, 29, 28);
    box(body, cream, 0, -8, 21, 27, 15, 14);
    box(body, 0x1e4a75, 0, 4, -35, 25, 10, 33, .28);
    box(body, 0x18bace, 0, 9, -35, 12, 6, 29, .28);
    box(head, 0x1699b2, 0, 0, 0, 37, 31, 32);
    box(head, 0x16c6c1, 0, 14, -3, 30, 8, 30);
    box(head, 0x14bbc3, 0, 18, -12, 14, 8, 23, .36);
    box(head, 0x166381, 0, 0, 15, 38, 14, 7);
    box(head, gold, 0, -5, 22, 14, 9, 16);
    box(head, 0xf37826, 0, -10, 21, 12, 5, 15);
    eyes(head, 11, 2, 19, 11);
    for (const s of sides) {
      box(head, cream, s*17, -8, 6, 8, 8, 15);
      box(body, brass, s*9, -19, 0, 5, 10, 6);
      box(body, gold, s*9, -24, 2, 7, 4, 12);
      const wing = joint(body, s*15, 5, 0);
      wings.push(wing);
      for (let i = 0; i < 4; i++) {
        const x = s*(5+i*9);
        box(wing, i%2 ? 0x227eaf : 0x175c96, x, 0, -i*5, 9, 8, 36-i*4);
        box(wing, 0x16c5cc, x, 3, 9-i*6, 10, 7, 17);
        box(wing, cream, x, 1, -15-i*3, 10, 7, 7);
      }
    }
    return {
      height: .81, radius: .31,
      animate(t, moving, acting) {
        const beat = sin(t*(moving ? 14 : 8));
        body.position.y = 36 - 3*beat;
        body.rotation.x = moving ? .13 : 0;
        head.rotation.z = .13*sin(t*3.8);
        head.rotation.y = .24*sin(t*3);
        head.rotation.x = acting ? .6 : 0;
        wings[0].rotation.z = -.63*beat;
        wings[1].rotation.z = .63*beat;
      },
    };
  }

  function quadruped(g, id) {
    const horse = id === 'horse', cow = id === 'cow';
    const hip = horse ? 83 : cow ? 58 : 44;
    const spread = horse ? 22 : cow ? 24 : 15;
    const span = horse ? 48 : cow ? 42 : 29;
    const width = horse ? 17 : cow ? 21 : 12;
    const hide = horse ? 0xb25b32 : cow ? 0xffe6bb : 0x8299b2;
    const sock = horse ? 0xffdea7 : cow ? 0x995134 : 0xe7eeed;
    const body = joint(g), legs = [];
    for (const s of sides) for (const end of sides) {
      const leg = joint(g, s*spread, hip, end*span);
      legs.push(leg);
      box(leg, hide, 0, -hip*.17, 0, width+4, hip*.5, width+7);
      box(leg, cow && s*end===1 ? hide : sock, 0, -hip*.64, 0, width-2, hip*.53, width-1);
      box(leg, hide, 0, -hip*.45, 0, width+1, hip*.18, width+4);
      box(leg, horse || cow ? 0x392c32 : 0xe3e9ee, 0, -hip+(horse ? 6 : 5), 3, width+3, 10, width+8);
      if (horse) {
        box(leg, 0x793f30, 0, -hip+14, 0, width, 9, width+1);
        box(leg, ink, 0, -hip+2, 3, width+4, 4, width+9);
      }
    }
    const {head, tail} = (horse ? saddleHorse : cow ? cowWithBell : wolf)(body, hide);
    return {
      height: horse ? 1.99 : cow ? 1.37 : 1.1,
      radius: horse ? .87 : cow ? .74 : .53,
      animate(t, moving, acting) {
        const stride = moving ? sin(t*(cow ? 6 : horse ? 8.5 : 10)) : 0;
        body.position.y = .8*sin(t*3) + stride*stride*(horse ? 3 : 2);
        for (let i = 0; i < 4; i++) {
          const phase = i===0 || i===3 ? stride : -stride;
          step(legs[i], hip, horse ? 13 : width/2+4, 3,
            phase*(cow ? .33 : .48), Math.max(0, phase)*4);
        }
        head.rotation.y = .15*sin(t*1.7);
        head.rotation.x = (horse ? .19 : 0) + .05*sin(t*2.7) + .06*stride
          + (acting ? .42 + .12*sin(t*8) : 0);
        tail.rotation.y = (cow || horse ? .2 : .41)*sin(t*(acting ? 11 : 4));
        tail.rotation.z = .13*sin(t*3.1);
        tail.rotation.x = (horse ? -.27 : cow ? -.1 : .24) + .14*stride;
      },
    };
  }

  function saddleHorse(body, chestnut) {
    const flax = 0xf1ba6d, auburn = 0x86412d, tack = 0x482933, pad = 0x178b91;
    const head = joint(body, 0, 159, 78), tail = joint(body, 0, 111, -63);
    box(body, chestnut, 0, 93, -3, 63, 55, 127);
    box(body, chestnut, 0, 99, -46, 68, 51, 45);
    box(body, 0xd88748, 0, 82, 44, 60, 42, 42);
    box(body, auburn, 0, 118, 47, 45, 69, 43, .43);
    box(body, chestnut, 0, 130, 59, 43, 76, 43, .43);
    for (let i = 0; i < 5; i++) {
      box(body, i%2 ? 0xe59a4a : flax, -5, 119+i*12, 21+i*6, 40, 18, 19, .45);
      box(body, i%2 ? flax : 0xe59a4a, 18, 116+i*12, 27+i*6, 13, 30, 20, .45);
    }
    box(head, chestnut, 0, 0, 1, 45, 43, 51);
    box(head, chestnut, 0, -7, 24, 39, 38, 41);
    box(head, cream, 0, 6, 34, 13, 29, 24);
    box(head, 0xd69868, 0, -17, 43, 40, 25, 30);
    box(head, 0xb56a4c, 0, -26, 42, 33, 13, 26);
    box(head, auburn, 0, -24, 57, 28, 4, 4);
    box(head, tack, 0, -9, 40, 43, 32, 7);
    box(head, tack, 0, 7, -5, 48, 27, 8);
    box(head, flax, 0, 22, 1, 29, 12, 52);
    box(head, flax, -7, 15, 23, 16, 20, 12, 0, 0, -.26);
    box(head, 0xe39c4d, 6, 19, 24, 12, 18, 10, 0, 0, .22);
    for (const s of sides) {
      box(head, auburn, s*16, 27, -7, 12, 24, 15, -.17, 0, -s*.12);
      box(head, 0xffb779, s*16, 31, 1, 7, 13, 5, -.17, 0, -s*.12);
      box(head, ink, s*21, 4, 16, 8, 13, 12);
      box(head, cream, s*24, 7, 19, 4, 5, 5);
      box(head, auburn, s*12, -14, 58, 8, 6, 5);
      beam(head, tack, s*22, -1, -6, s*22, -14, 41, 5);
      box(head, gold, s*23, -10, 38, 7, 12, 12);
      box(head, gold, s*24, 2, -4, 6, 10, 11);
      // Tapis tissé et étriers.
      box(body, pad, s*32, 107, -8, 9, 37, 65);
      box(body, gold, s*33, 91, -8, 10, 6, 66);
      box(body, 0xb63d24, s*37, 105, -24, 5, 13, 13, diamond);
      box(body, gold, s*39, 105, -24, 4, 7, 7, diamond);
      box(body, tack, s*37, 100, 4, 7, 48, 8);
      for (const k of sides) box(body, brass, s*38, 78, 4+k*6, 7, 13, 4);
      box(body, gold, s*38, 71, 4, 8, 5, 18);
      box(body, 0xffd69a, s*34, 103, -51, 3, 11, 11);
      box(body, 0xe9974f, s*34, 90, -44, 3, 6, 6);
      box(body, 0xe9974f, s*34, 94, -59, 3, 7, 7);
    }
    box(body, pad, 0, 123, -8, 73, 9, 66);
    box(body, tack, 0, 129, -8, 58, 10, 53);
    box(body, 0x995033, 0, 135, -8, 52, 6, 49);
    box(body, 0x754028, 0, 138, -34, 56, 13, 8);
    box(body, 0x754028, 0, 137, 17, 39, 11, 9);
    box(tail, 0xe29b51, 0, -11, -7, 19, 32, 18);
    box(tail, flax, 0, -36, -12, 26, 38, 23);
    box(tail, 0xe6a45e, 0, -60, -16, 22, 29, 19);
    box(tail, cream, -4, -71, -18, 13, 18, 13);
    return {head, tail};
  }

  function cowWithBell(body, hide) {
    const spot = 0x95462b, rose = 0xfb9485, milk = 0xfff2d5;
    const head = joint(body, 0, 94, 60), tail = joint(body, 0, 93, -54);
    box(body, hide, 0, 73, 0, 73, 62, 111);
    box(body, milk, 0, 56, 1, 64, 40, 94);
    box(body, spot, 0, 90, -32, 74, 30, 36);
    box(body, spot, 0, 78, -42, 55, 31, 29);
    box(body, spot, 0, 95, 31, 74, 20, 34);
    box(body, 0x199393, 0, 78, 51, 66, 49, 17);
    box(body, gold, 0, 55, 64, 17, 16, 14);
    box(body, 0xe88e28, 0, 48, 64, 21, 7, 17);
    box(body, brass, 0, 45, 65, 9, 8, 9);
    box(head, hide, 0, 0, 0, 58, 49, 43);
    box(head, spot, -15, 10, 5, 31, 31, 35);
    box(head, spot, 8, 21, -2, 19, 11, 37);
    box(head, rose, 0, -14, 23, 52, 22, 24);
    box(head, 0xffb594, 0, -8, 25, 53, 12, 22);
    box(head, 0x9c433a, 0, -20, 35, 18, 3, 3);
    for (const s of sides) {
      box(head, 0x95412f, s*12, -11, 36, 8, 7, 4);
      box(head, spot, s*36, 12, 0, 21, 12, 21, 0, 0, -s*.24);
      box(head, rose, s*37, 10, 9, 14, 7, 7, 0, 0, -s*.24);
      box(head, 0xcc9559, s*23, 27, -3, 13, 13, 14, 0, 0, -s*.43);
      box(head, cream, s*27, 35, -3, 9, 12, 12, 0, 0, -s*.15);
      box(body, spot, s*36, 79, -17, 4, 24, 23);
      box(body, spot, s*36, 74, 34, 4, 26, 18);
      box(body, spot, s*36, 61, 10, 4, 13, 13);
    }
    eyes(head, 15, 7, 24, 13);
    box(tail, hide, 0, -20, -7, 9, 47, 9, .18);
    box(tail, spot, 0, -47, -11, 15, 21, 15);
    return {head, tail};
  }

  function wolf(body, fur) {
    const ruff = 0xc3d1d9, dark = 0x485676, snow = 0xf5eddb;
    const head = joint(body, 0, 69, 39), tail = joint(body, 0, 59, -35);
    box(body, fur, 0, 53, 0, 42, 40, 77);
    box(body, dark, 0, 69, -1, 36, 15, 68);
    box(body, ruff, 0, 43, 3, 36, 28, 65);
    box(body, ruff, 0, 58, 26, 55, 46, 34);
    box(body, snow, 0, 51, 36, 39, 34, 21);
    box(body, 0xcc492d, 0, 54, 35, 50, 9, 28);
    box(body, gold, 0, 49, 50, 11, 11, 6, 0, 0, diamond);
    box(head, fur, 0, 5, 3, 49, 36, 39);
    box(head, dark, 0, 16, 2, 43, 16, 36);
    box(head, snow, 0, -6, 22, 30, 18, 32);
    box(head, 0x342b38, 0, -11, 35, 21, 4, 9);
    box(head, snow, 0, -14, 29, 23, 8, 18);
    box(head, ink, 0, 0, 38, 17, 10, 12);
    box(head, 0x808698, -4, 3, 44, 5, 3, 3);
    for (const s of sides) {
      box(head, ruff, s*20, -4, 9, 18, 19, 31, 0, 0, s*.24);
      box(head, snow, s*17, -8, 19, 15, 14, 19, 0, 0, -s*.23);
      box(head, dark, s*15, 10, 21, 19, 11, 8, 0, 0, s*.23);
      box(head, snow, s*16, 15, 24, 12, 5, 5, 0, 0, s*.2);
      box(head, dark, s*17, 27, -6, 16, 21, 14, 0, 0, -s*.17);
      box(head, 0xe4a089, s*17, 28, 2, 9, 13, 6, 0, 0, -s*.17);
      box(head, dark, s*19, 39, -6, 10, 10, 12);
    }
    eyes(head, 14, 6, 25, 11);
    box(tail, dark, 0, 6, -12, 20, 21, 34, .41);
    box(tail, fur, 0, 16, -30, 24, 26, 33, .54);
    box(tail, snow, 0, 27, -46, 20, 21, 22, .58);
    return {head, tail};
  }

  function rabbit(g) {
    const body = joint(g), head = joint(body, 0, 40, 17), ears = [];
    const snow = 0xffefda, taupe = 0xd8afa4, blush = 0xff9095;
    box(body, taupe, 0, 22, -9, 36, 33, 38);
    box(body, snow, 0, 24, 4, 32, 32, 27);
    box(body, snow, 0, 27, -29, 18, 17, 16);
    box(head, snow, 0, 2, 0, 38, 32, 32);
    box(head, taupe, 11, 13, 4, 17, 14, 25);
    box(head, snow, 0, -7, 16, 30, 15, 13);
    box(head, ink, 0, -8, 23, 3, 6, 3);
    box(head, blush, 0, -4, 24, 7, 5, 6);
    eyes(head, 11, 3, 17, 9);
    for (const s of sides) {
      box(head, blush, s*15, -5, 20, 8, 4, 4);
      box(body, snow, s*11, 9, 14, 10, 18, 13);
      box(body, snow, s*16, 15, -12, 15, 24, 24);
      box(body, taupe, s*17, 4, -6, 14, 8, 26);
      const ear = joint(head, s*10, 14, -3);
      ears.push(ear);
      box(ear, s>0 ? taupe : snow, 0, 15, 0, 12, 32, 10);
      box(ear, s>0 ? taupe : snow, 0, 31, 0, 9, 8, 8);
      box(ear, blush, 0, 17, 5, 6, 24, 4);
    }
    return {
      height: .93, radius: .29,
      animate(t, moving, acting) {
        body.position.y = moving ? 16*Math.max(0, sin(t*9)) : 0;
        head.rotation.x = acting ? .6 + .17*sin(t*9) : .06*sin(t*3);
        head.rotation.y = .18*sin(t*2.3);
        ears[0].rotation.z = .18 + .14*sin(t*4);
        ears[1].rotation.z = -.37 + .24*cos(t*4);
        ears[0].rotation.x = moving ? -.66 : -.12;
        ears[1].rotation.x = moving ? -.94 : -.29;
      },
    };
  }

  const makers = {
    horse: quadruped, cow: quadruped, wolf: quadruped, rabbit,
    phoenix, bird,
    ray, seahorse, turtle, fish,
    spider, slime, watcher, wisp, mole,
    golem, skeleton: traveller, zombie: traveller, witch: traveller, brigand: traveller,
  };
  return function makeLegendModel(id) {
    if (!Object.hasOwn(makers, id)) throw new RangeError('Créature inconnue : ' + id);
    const group = new THREE.Group();
    group.name = 'asteria-' + id;
    const stage = joint(group);
    stage.scale.setScalar(.01);
    const model = makers[id](stage, id);
    assemble(id, group);
    model.animate(0, false, false);
    return { group, ...model };
  };
})();
