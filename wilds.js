// The original 5 × 5 chunks keep their exact indices. Beyond them only
// edited voxels are stored, by chunk and local offset (including negatives).
const WILD_LIMIT = 1048576;
const BAY_ROUTES = [
  [1, 2, 1, 3],
  [3, 1, 2, 2, 1],
  [1, 3, 2, 1, 2, 3],
];
function bayMismatch(left, right) {
  return left.findIndex((k, i) => right[left.length - 1 - i] !== k);
}
const wildCore = (x, z) => x >= 0 && x < 80 && z >= 0 && z < 80;
const wildChunkKey = (x, z) => Math.floor(x / 16) + ',' + Math.floor(z / 16);
const wildOffset = (x, y, z) => (x & 15) + 16 * (z & 15) + 256 * y;
const wildID = (x, y, z) => 'w:' + x + ',' + y + ',' + z;
const sixSides = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 0, 1],
  [0, 0, -1],
  [0, 1, 0],
  [0, -1, 0],
];
function freshWilds() {
  return {
    seed: 41217 + profile.slot * 179 + (profile.mode === 'creative' ? 43 : 0),
    edits: {},
    plots: {},
    visited: [],
    beacon: false,
    guide: false,
    supplied: false,
    cargo: 0,
    camp: null,
    marker: null,
  };
}
function validWilds(v) {
  const obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const coord = (n) =>
    Number.isInteger(n) && n >= -WILD_LIMIT && n < WILD_LIMIT;
  const point = (p) =>
    Array.isArray(p) &&
    p.length === 3 &&
    p.every(coord) &&
    p[1] >= 1 &&
    p[1] < 30;
  if (
    !obj(v) ||
    !Number.isInteger(v.seed) ||
    v.seed < 1 ||
    v.seed > 2147483647 ||
    !obj(v.edits) ||
    !obj(v.plots) ||
    (v.cargo !== undefined &&
      (!Number.isInteger(v.cargo) ||
        v.cargo < 0 ||
        v.cargo > 3 ||
        (v.cargo > 0 && !v.beacon))) ||
    !['beacon', 'guide', 'supplied'].every((k) => typeof v[k] === 'boolean') ||
    ![v.camp, v.marker].every((p) => p === null || point(p)) ||
    !Array.isArray(v.visited) ||
    v.visited.length > 24 ||
    !v.visited.every((s) => typeof s === 'string' && s.length < 40)
  )
    return false;
  let count = 0;
  for (const [chunk, edits] of Object.entries(v.edits)) {
    const parts = chunk.split(',').map(Number);
    if (
      parts.length !== 2 ||
      parts.join(',') !== chunk ||
      !parts.every((n) => coord(n * 16)) ||
      wildCore(parts[0] * 16, parts[1] * 16) ||
      !obj(edits)
    )
      return false;
    for (const [k, id] of Object.entries(edits)) {
      if (
        ++count > 65000 ||
        !Number.isInteger(+k) ||
        String(+k) !== k ||
        +k < 256 ||
        +k >= 7680 ||
        !validBuildVoxel(id)
      )
        return false;
    }
  }
  return (
    Object.keys(v.plots).length <= 256 &&
    Object.entries(v.plots).every(([key, p]) => {
      const a = key.split(',').map(Number);
      return (
        point(a) &&
        a.join(',') === key &&
        obj(p) &&
        ['seed', 'carrot'].includes(p.seed) &&
        Number.isFinite(p.age) &&
        p.age >= 0 &&
        p.age <= 120 &&
        typeof p.wet === 'boolean'
      );
    })
  );
}
function wildHash(x, z, seed) {
  let n = Math.imul(x, 0x1f1f1f1f) ^ Math.imul(z, 0x79a31b65) ^ seed;
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function wildNoise(x, z, scale, seed) {
  const a = Math.floor(x / scale),
    b = Math.floor(z / scale);
  let u = x / scale - a,
    v = z / scale - b;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return (
    (wildHash(a, b, seed) * (1 - u) + wildHash(a + 1, b, seed) * u) * (1 - v) +
    (wildHash(a, b + 1, seed) * (1 - u) + wildHash(a + 1, b + 1, seed) * u) * v
  );
}
function wildColumn(x, z, seed) {
  const noise = (s, k) => wildNoise(x, z, s, seed + k);
  const hills = noise(36, 41),
    rain = noise(55, 23),
    heat = noise(72, 10);
  let h =
    4 +
    Math.floor(hills * 5 + noise(10, 11) * 3 + Math.max(0, hills - 0.52) * 22);
  let biome =
    h > 13
      ? 'Cimes d’opale'
      : rain < 0.29
        ? 'Dunes ambrées'
        : heat < 0.38
          ? 'Taïga bleue'
          : rain > 0.59
            ? 'Forêt des géants'
            : 'Hautes prairies';
  const river = Math.abs(noise(48, 725) - 0.47) * 58;
  if (river < 9) h = Math.min(h, Math.floor(1.5 + river * 1.12));
  if (noise(35, 91) < 0.19) h = Math.min(h, Math.floor(noise(35, 91) * 29) - 1);
  h = Math.max(1, Math.min(20, h));
  const edge = Math.max(-x, x - 79, -z, z - 79);
  if (edge <= 10) {
    const base = x >= 47 && x <= 53 ? 1 : 5;
    h = Math.round(base + ((h - base) * Math.max(0, edge - 1)) / 10);
    if (x >= 55) biome = 'Dunes ambrées';
  }
  // The expedition has a reliable route from the southern meadow, regardless of seed.
  const coast = Math.max(0, 12 - x, x - 56, 84 - z, z - 116);
  if (coast < 9) {
    const hill = Math.max(
      0,
      Math.min(7, 10 - Math.abs(x - 22), z - 101, 119 - z),
    );
    let local = 4 + hill;
    if (x >= 52 && z > 90) local = Math.max(1, 4 - Math.floor((x - 51) / 2));
    h = Math.round(local + ((h - local) * coast) / 9);
    biome = 'Baie des lucioles';
  }
  if (x >= 55 && x <= 66 && z >= 94 && z <= 116)
    h = Math.min(
      h,
      Math.max(1, Math.min(3, Math.max(x - 62, 98 - z, z - 112))),
    );
  if (Math.abs(x - 35) <= 2 && z >= 80 && z < 97) h = 4;
  if (h <= 3) biome = 'Eaux turquoise';
  let type =
    (h <= 4 && biome !== 'Baie des lucioles') || biome === 'Dunes ambrées'
      ? 6
      : biome === 'Cimes d’opale'
        ? 15
        : 1;
  if (
    biome === 'Baie des lucioles' &&
    ((Math.abs(x - 35) <= 1 && z <= 103) ||
      (z >= 99 && z <= 100 && x >= 22 && x <= 48))
  )
    type = 20;
  return { h, type, biome };
}
function wildReserved(x, y, z) {
  return (
    (x >= 54 && x <= 56 && z >= 99 && z <= 102 && y === 4) ||
    (x >= 57 && x <= 61 && z >= 97 && z <= 114 && y >= 3 && y <= 9) ||
    (y === 5 && z === 102 && (x === 43 || x === 49)) ||
    (x === 49 && z === 102 && y >= 6 && y <= 15) ||
    (x >= 43 && x <= 49 && z === 102 && y === 4) ||
    (z === 94 && x >= 31 && x <= 33 && (y === 4 || y === 5)) ||
    (x === 35 && z === 94 && y === 4)
  );
}
function wildTunnel(x, z, seed, h) {
  const y = 2 + Math.floor(5 * wildNoise(x, z, 19, seed + 117));
  const cave = Math.abs(wildNoise(x, z, 14, seed + 981) - 0.52) < 0.104;
  const mouth =
    cave &&
    h >= Math.max(5, y) &&
    h <= y + 4 &&
    !(x >= 9 && x <= 68 && z >= 78 && z <= 121) &&
    Math.max(-x, x - 79, -z, z - 79) > 9;
  return { caveY: y, cave, mouth };
}
function wildTree(x, z, seed, c) {
  if (x >= 51 && x <= 68 && z >= 93 && z <= 117) return false;
  if (
    (x === 40 && z === 96) ||
    (x === 28 && z === 88) ||
    (x === 24 && z === 96)
  )
    return true;
  if (
    x >= 11 &&
    x <= 55 &&
    z >= 78 &&
    z <= 118 &&
    !((x < 20 && z < 97) || (x > 39 && z < 93))
  )
    return false;
  if (x % 4 !== 0 || z % 4 !== 0 || c.h > 18 || c.h < 4 || c.type !== 1)
    return false;
  if (wildTunnel(x, z, seed, c.h).mouth) return false;
  return (
    wildHash(x, z, seed + 707) <
    (c.biome === 'Forêt des géants'
      ? 0.83
      : c.biome === 'Taïga bleue'
        ? 0.64
        : 0.29)
  );
}
function wildChunk(terrain, cx, cz) {
  const name = cx + ',' + cz;
  let chunk = terrain.wildChunks.get(name);
  if (chunk) return chunk;
  const data = new Uint8Array(16 * 16 * 30),
    heights = new Uint8Array(256),
    pines = new Uint8Array(256),
    seed = S.wilds.seed;
  const startX = cx * 16,
    startZ = cz * 16,
    trees = [];
  const set = (x, y, z, id) => {
    if (
      x >= startX &&
      x < startX + 16 &&
      z >= startZ &&
      z < startZ + 16 &&
      y >= 0 &&
      y < 30
    )
      data[wildOffset(x, y, z)] = id;
  };
  for (let x = startX; x < startX + 16; x++)
    for (let z = startZ; z < startZ + 16; z++) {
      const c = wildColumn(x, z, seed),
        { h, type } = c;
      heights[wildOffset(x, 0, z)] = h;
      pines[wildOffset(x, 0, z)] = c.biome === 'Taïga bleue' ? 1 : 0;
      const { caveY, cave, mouth } = wildTunnel(x, z, seed, h);
      for (let y = 0; y <= h; y++) {
        let id =
          y === 0 ? 19 : y === h ? type : y >= h - 2 ? (type === 6 ? 6 : 2) : 3;
        if (
          y === h &&
          h >= 2 &&
          h <= 4 &&
          type === 6 &&
          wildNoise(x, z, 6, seed + 21) > 0.68
        )
          id = 254;
        if (y > 0 && y < h - 1) {
          const ore = wildHash(x, z, seed + 952 * y);
          if (ore < 0.01 && y <= 4) id = 252;
          else if (ore < 0.035) id = 9;
          else if (ore < 0.062) id = 247;
          else if (ore < 0.086) id = 10;
          else if (ore < 0.099 && y <= 4) id = 11;
          else if (y < h - 4 && ore > 0.94) id = 29;
          if (
            cave &&
            y >= caveY &&
            y < caveY + 3 &&
            h > 6 &&
            !(x >= 11 && x <= 54 && z >= 84 && z <= 118)
          )
            id = 0;
        }
        // Where a tunnel meets a hillside it has a walk-in opening.
        if (mouth && y >= caveY) id = 0;
        set(x, y, z, id);
      }
      // A sheltered, walk-in seam. The two sides expose different ores.
      if (z >= 102 && z <= 114 && x >= 19 && x <= 25) {
        if (x >= 20 && x <= 24) for (let y = 5; y <= 8; y++) set(x, y, z, 0);
        else if (z >= 104) {
          set(x, 5, z, 3);
          set(x, 6, z, x === 19 ? (z < 110 ? 247 : 10) : z < 110 ? 9 : 11);
          set(x, 7, z, z === 113 ? 252 : 3);
        }
        set(x, 4, z, 3);
        if (z === 105 || z === 110 || z === 114) {
          if (x === 20 || x === 24) for (let y = 5; y < 9; y++) set(x, y, z, 4);
          else if (x > 20 && x < 24) set(x, 8, z, 7);
        }
        if (x === 21 && (z === 105 || z === 110)) set(x, 5, z, 21);
      }
    }
  for (let x = startX - 2; x < startX + 18; x++)
    for (let z = startZ - 2; z < startZ + 18; z++) {
      if (x % 4 || z % 4 || wildCore(x, z)) continue;
      const c = wildColumn(x, z, seed);
      if (!wildTree(x, z, seed, c)) continue;
      const pine = c.biome === 'Taïga bleue',
        h = c.biome === 'Forêt des géants' ? 7 : pine ? 6 : 4,
        base = c.h + 1;
      const tree = { x, z, y: base, top: base + h, crown: [] };
      for (let y = base; y <= base + h; y++) set(x, y, z, 4);
      for (let y = base + h - (pine ? 4 : 2); y <= base + h + 1; y++) {
        const radius =
          y === base + h + 1
            ? pine
              ? 0
              : 1
            : pine && y >= base + h - 1
              ? 1
              : 2;
        for (let dx = -radius; dx <= radius; dx++)
          for (let dz = -radius; dz <= radius; dz++) {
            if (
              (!dx && !dz && y <= base + h) ||
              Math.abs(dx) + Math.abs(dz) > radius + 1
            )
              continue;
            const a = x + dx,
              b = z + dz;
            if (wildCore(a, b)) continue;
            if (
              a >= startX &&
              a < startX + 16 &&
              b >= startZ &&
              b < startZ + 16 &&
              !data[wildOffset(a, y, b)]
            )
              set(a, y, b, 5);
            tree.crown.push([a, y, b]);
          }
      }
      if (x >= startX && x < startX + 16 && z >= startZ && z < startZ + 16)
        trees.push(tree);
    }
  // A windbreak with workstations, and a striped, hollow lighthouse.
  if (cx >= 1 && cx <= 3 && cz >= 5 && cz <= 7) {
    for (let x = 30; x <= 34; x++)
      for (let z = 92; z <= 95; z++) {
        set(x, 4, z, 7);
        set(x, 8, z, 28);
        if ((x === 30 || x === 34) && (z === 92 || z === 95))
          for (let y = 5; y < 8; y++) set(x, y, z, 4);
      }
    for (let x = 53; x <= 56; x++)
      for (let z = 99; z <= 102; z++) {
        set(x, 4, z, 27);
        if ((x === 53 || x === 56) && (z === 99 || z === 102)) {
          for (let y = 1; y <= 4; y++) set(x, y, z, 4);
          set(x, 5, z, 21);
        }
      }
    set(31, 5, 94, 12);
    set(32, 5, 94, 13);
    set(33, 5, 94, 14);
    set(30, 9, 92, 21);
    for (let x = 47; x <= 51; x++)
      for (let z = 102; z <= 106; z++) {
        for (let y = 5; y <= 13; y++) {
          if (x !== 47 && x !== 51 && z !== 102 && z !== 106) continue;
          if (z === 102 && x === 50 && y <= 6) continue;
          set(
            x,
            y,
            z,
            y === 12 ? 16 : y === 7 || y === 8 || y === 11 ? 31 : 30,
          );
        }
        set(x, 14, z, 28);
      }
    for (let x = 43; x <= 49; x++) {
      set(x, 4, 102, 32);
      set(x, 5, 102, 0);
    }
    // All five missing conductors lie on the exposed front ledge.
    set(43, 5, 102, 249);
    set(49, 5, 102, 250);
    for (let y = 6; y < 14; y++) set(49, y, 102, 33);
    set(49, 14, 102, 33);
    set(49, 15, 102, 250);
  }
  // Remote ruins and caches are reproducible, including after chunk eviction.
  if (
    Math.max(Math.abs(cx - 2), Math.abs(cz - 2)) > 5 &&
    wildHash(cx, cz, seed + 44) < 0.19
  ) {
    const x = startX + 8,
      z = startZ + 8,
      y = heights[136] + 1;
    if (y >= 6 && y <= 19) {
      for (let a = -3; a <= 3; a++)
        for (let b = -3; b <= 3; b++) {
          for (let i = 1; i < y; i++)
            if (i >= heights[wildOffset(x + a, 0, z + b)])
              set(x + a, i, z + b, 3);
          for (let i = y; i < 30; i++) set(x + a, i, z + b, 0);
          set(
            x + a,
            y - 1,
            z + b,
            Math.abs(a) + Math.abs(b) === 2
              ? 32
              : wildHash(a + cx, b + cz, seed) > 0.49
                ? 255
                : 8,
          );
          if (Math.abs(a) === 3 && Math.abs(b) === 3)
            for (
              let j = 0;
              j < 2 + Math.floor(wildHash(a + cx, b + cz, seed) * 4);
              j++
            )
              set(x + a, y + j, z + b, 30);
        }
      set(x, y, z, 14);
      set(x - 2, y, z, 21);
    }
  }
  for (const [i, id] of Object.entries(S.wilds.edits[name] || {})) data[i] = id;
  chunk = { data, heights, trees, pines };
  terrain.wildChunks.set(name, chunk);
  return chunk;
}
function wildGet(terrain, x, y, z) {
  return wildChunk(terrain, Math.floor(x / 16), Math.floor(z / 16)).data[
    wildOffset(x, y, z)
  ];
}
function wildSet(terrain, x, y, z, id, edit) {
  const chunk = wildChunk(terrain, Math.floor(x / 16), Math.floor(z / 16));
  const i = wildOffset(x, y, z);
  chunk.data[i] = id;
  if (edit) (S.wilds.edits[wildChunkKey(x, z)] ??= {})[i] = id;
}
function terrainHeight(terrain, x, z) {
  x = Math.floor(x);
  z = Math.floor(z);
  if (!terrain.wildChunks || wildCore(x, z)) return terrain.heights[x + 80 * z];
  return wildChunk(terrain, Math.floor(x / 16), Math.floor(z / 16)).heights[
    wildOffset(x, 0, z)
  ];
}
function settleWildTree(terrain, t) {
  if (t.id !== 4 && t.id !== 1) return 0;
  const chunk = wildChunk(terrain, Math.floor(t.x / 16), Math.floor(t.z / 16));
  const root = chunk.trees.find(
    (a) => a.x === t.x && a.z === t.z && a.y - 1 <= t.y && a.top >= t.y,
  );
  if (!root) return 0;
  let logs = 0;
  const original = (x, y, z) =>
    !Object.hasOwn(
      S.wilds.edits[wildChunkKey(x, z)] || {},
      wildOffset(x, y, z),
    );
  for (let y = t.y + 1; y <= root.top; y++)
    if (terrain.get(t.x, y, t.z) === 4 && original(t.x, y, t.z)) {
      terrain.set(t.x, y, t.z, 0, true);
      logs++;
    }
  for (const [x, y, z] of root.crown) {
    if (terrain.get(x, y, z) !== 5 || !original(x, y, z)) continue;
    let shared = false;
    for (let dx = -4; dx <= 4 && !shared; dx += 4)
      for (let dz = -4; dz <= 4; dz += 4) {
        if (!dx && !dz) continue;
        const a = root.x + dx,
          b = root.z + dz;
        if (wildCore(a, b) || Math.abs(a - x) > 2 || Math.abs(b - z) > 2)
          continue;
        const other = wildChunk(
          terrain,
          Math.floor(a / 16),
          Math.floor(b / 16),
        ).trees.find((o) => o.x === a && o.z === b);
        if (
          other &&
          terrain.get(a, other.top, b) === 4 &&
          other.crown.some((p) => p[0] === x && p[1] === y && p[2] === z)
        )
          shared = true;
      }
    if (!shared) terrain.set(x, y, z, 0, true);
  }
  return logs;
}

function miningSpeed(id) {
  if (S.creative) return 12;
  const k = S.hotbar[S.selected];
  if (
    S.inv[k] &&
    ((k === 'axe' && [4, 5, 7, 12, 14, 27, 28].includes(id)) ||
      (k === 'shovel' && [1, 2, 6, 15, 20, 254].includes(id)))
  )
    return 3.9;
  return 1 + (BLOCKS[id].tool ? S.tool * 0.52 : S.tool * 0.12);
}
function nearWildForge() {
  if (
    typeof world === 'undefined' ||
    !world.wildChunks ||
    typeof player === 'undefined'
  )
    return false;
  const { x, y, z } = player.pos;
  for (let a = Math.floor(x) - 4; a <= Math.floor(x) + 4; a++)
    for (let b = Math.floor(z) - 4; b <= Math.floor(z) + 4; b++)
      for (let c = Math.floor(y) - 2; c <= Math.floor(y) + 2; c++)
        if (
          Math.hypot(a + 0.5 - x, c - y, b + 0.5 - z) < 4.8 &&
          world.get(a, c, b) === 13
        )
          return true;
  return false;
}
function wildCircuit(nodes) {
  // Electricity can turn corners or climb, but cannot jump across a diagonal.
  const hot = new Set(),
    queue = [];
  for (const [key, id] of nodes)
    if (id === 251) {
      queue.push(key);
      hot.add(key);
    }
  for (let i = 0; i < queue.length; i++) {
    const [x, y, z] = queue[i].split(',').map(Number);
    for (const [dx, dy, dz] of sixSides) {
      const k = [x + dx, y + dy, z + dz].join(','),
        id = nodes.get(k);
      if (hot.has(k) || !(id === 248 || id === 250)) continue;
      hot.add(k);
      if (id === 248) queue.push(k);
    }
  }
  return hot;
}
function wildPowerMap() {
  const nodes = new Map();
  const add = (x, y, z, id) => {
    if (id >= 248 && id <= 251) nodes.set([x, y, z].join(','), id);
  };
  add(43, 5, 102, S.wilds.edits['2,6']?.[wildOffset(43, 5, 102)] ?? 249);
  add(49, 5, 102, 250);
  for (const [i, id] of Object.entries(S.edits))
    add(+i % 80, Math.floor(+i / 6400), Math.floor(+i / 80) % 80, id);
  for (const [key, edits] of Object.entries(S.wilds.edits)) {
    const [cx, cz] = key.split(',').map(Number);
    for (const [i, id] of Object.entries(edits))
      add(cx * 16 + (i & 15), i >> 8, cz * 16 + ((i >> 4) & 15), id);
  }
  const hot = wildCircuit(nodes);
  if (hot.has('49,5,102')) hot.add('49,15,102');
  return hot;
}
const workshopPlans = {
  goldblock: ['gold gold', 'gold gold'],
  plank: ['wood'],
  stick: ['plank', 'plank'],
  bench: ['plank plank', 'plank plank'],
  woodpick: ['plank plank plank', '. stick .', '. stick .'],
  stonepick: ['stone stone stone', '. stick .', '. stick .'],
  ironpick: ['iron iron iron', '. stick .', '. stick .'],
  crystalpick: ['crystal crystal crystal', '. stick .', '. stick .'],
  axe: ['stone stone', 'stone stick', '. stick'],
  shovel: ['stone', 'stick', 'stick'],
  hoe: ['stone stone', '. stick', '. stick'],
  furnace: ['stone stone stone', 'stone . stone', 'stone stone stone'],
  chest: ['plank plank plank', 'plank . plank', 'plank plank plank'],
  torch: ['coal', 'stick'],
  bed: ['wool wool wool', 'plank plank plank'],
  brick: ['stone stone', 'stone stone'],
  bread: ['wheat wheat wheat'],
  switch: ['. stick .', 'stone copperOre .'],
  lamp: ['glass crystal glass', '. wire .'],
};
function trimPlan(cells) {
  let rows = [];
  for (let i = 0; i < 9; i += 3) rows.push(cells.slice(i, i + 3));
  rows = rows.filter(
    (row, i) =>
      row.some(Boolean) ||
      (i === 1 && rows[0].some(Boolean) && rows[2].some(Boolean)),
  );
  if (!rows.length) return '';
  while (rows.every((r) => !r[0])) for (const row of rows) row.shift();
  while (rows.every((r) => !r.at(-1))) for (const row of rows) row.pop();
  return rows.map((row) => row.map((k) => k || '.').join(' ')).join('/');
}
function planCells(key) {
  const cells = Array(9).fill('');
  workshopPlans[key].forEach((row, z) =>
    row.split(' ').forEach((k, x) => {
      if (k !== '.') cells[z * 3 + x] = k;
    }),
  );
  return cells;
}
function planResult(cells) {
  const pattern = trimPlan(cells);
  if (!pattern) return null;
  for (const key of Object.keys(workshopPlans)) {
    const p = planCells(key),
      mirror = p.map((_, i) => p[Math.floor(i / 3) * 3 + 2 - (i % 3)]);
    if (pattern === trimPlan(p) || pattern === trimPlan(mirror))
      return RECIPES.find((r) => r.out === key);
  }
  return null;
}
