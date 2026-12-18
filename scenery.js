let sceneryAnchors = [],
  sceneryColliders = [],
  sceneryReady = null,
  sceneryReport = null;
function dressVillageScenery() {
  const objects = [...restorationProps];
  const add = (name, x, z, size, y = null, yaw = 0) => {
    const gx = Math.floor(x),
      gz = Math.floor(z),
      base = world.top(gx, gz);
    if (y === null && world.get(gx, base, gz)) return;
    objects.push({
      name,
      x,
      z,
      y: y === null ? base : y,
      size,
      yaw,
      anchor:
        y === null ? [gx, base - 1, gz, world.get(gx, base - 1, gz)] : null,
    });
  };
  // A consistent small-prop layer complements the editable voxel architecture.
  const flowers = [
    'flower_redA',
    'flower_yellowA',
    'flower_purpleA',
    'grass_large',
    'plant_bushSmall',
    'plant_bushDetailed',
    'mushroom_redGroup',
    'mushroom_tanGroup',
    'rock_smallA',
    'rock_smallB',
  ];
  for (let x = 3; x < 78; x += 4)
    for (let z = 3; z < 78; z += 5) {
      if (rand(x, z, 451) < 0.64 || restorationReserved(x, 6, z)) continue;
      const y = world.top(x, z);
      if (
        world.get(x, y - 1, z) !== 1 ||
        world.get(x, y, z) ||
        interactive.some((o) => Math.hypot(o.pos.x - x, o.pos.z - z) < 2)
      )
        continue;
      const name = flowers[Math.floor(rand(x, z, 95) * flowers.length)];
      add(
        name,
        x + 0.5,
        z + 0.5,
        name.startsWith('plant') ? 0.7 : name.startsWith('rock') ? 0.4 : 0.45,
      );
    }
  // Inside buildings top() would place tools on the roof. Identify the
  // floor or counter and retain its original support in the anchor list.
  function inside(name,x,z,size){
    const a=Math.floor(x),b=Math.floor(z);
    for(const y of [6,5]){
      if(!world.solid(a,y-1,b)||world.get(a,y,b))continue;
      add(name,x,z,size,y);
      objects.at(-1).anchor=[a,y-1,b,world.get(a,y-1,b)];
      return;
    }
  }
  inside('workbench-anvil',41.5,51.5,1.1);
  inside('workbench-grind',39.5,52.5,.92);
  inside('bottle',41.5,39.5,.43);
  inside('bottle-large',42.5,39.5,.65);
  inside('bottle',28.5,38.5,.43);
  inside('bedroll-packed',23.5,62.5,.75);
  inside('tool-pickaxe', 39.8, 51.5, 0.65);
  inside('tool-axe', 26.5, 39.5, 0.7);
  inside('resource-wood', 28, 41, 1.3);
  add('log_stack', 22, 52, 1.4);
  add('bucket', 32, 47, 0.6);
  add('canoe', 52, 59, 2.8, 3.4);
  add('canoe_paddle', 52.2, 59, 1.5, 3.65);
  for (const [x, z] of [
    [49, 39],
    [50, 31],
    [51, 23],
  ])
    add('lily_small', x, z, 0.6, 3.42);
  // Anchored props use the same local, licensed models as the valley.
  for(const [name,x,z,size] of [
    ['tool-hammer',31.5,94.5,.65],['bucket',30.5,96.5,.55],
    ['log_stack',27.5,98.5,.95],['tool-pickaxe',25.5,101.5,.71],
    ['mushroom_redGroup',39.5,95.5,.39],['flower_redA',36.5,97.5,.46],
    ['flower_purpleA',38.5,98.5,.45],['flower_yellowA',29.5,97.5,.42],
    ['fish',54.5,99.5,.58],['fish-large',55.5,99.5,.79],
    ['lily_small',57.5,96.5,.58]
  ]){
    if(name==='lily_small')add(name,x,z,size,3.85);
    else {
      const y=name==='tool-hammer'?6:5;
      const base=world.get(Math.floor(x),y-1,Math.floor(z));
      if(![1,4,12,27].includes(base)||world.get(Math.floor(x),y,Math.floor(z)))continue;
      add(name,x,z,size);
    }
  }
  const parent = new THREE.Group();
  parent.name = 'village-licensed-props';
  scene.add(parent);
  sceneryReady = ForestFauna.dressVillageProps(objects, parent)
    .then((report) => {
      sceneryReport = report;
      sceneryColliders = report.colliders;
      sceneryAnchors = report.anchors;
      for (const a of sceneryAnchors)
        refreshSceneryAt(a.anchor[0], a.anchor[2]);
      return report;
    })
    .catch((e) => {
      console.error('Décors :', e);
      throw e;
    });
  sceneryReady.catch(() => {});
}
function sceneryCollision(x, y, z) {
  if (world.isEmber || world.isLiving) return false;
  return sceneryColliders.some(
    (b) =>
      x + 0.26 > b.min.x &&
      x - 0.26 < b.max.x &&
      y + 0.03 < b.max.y &&
      y + 1.72 > b.min.y &&
      z + 0.26 > b.min.z &&
      z - 0.26 < b.max.z,
  );
}
function refreshSceneryAt(x, z) {
  if (world.isEmber || world.isLiving) return;
  for (const a of sceneryAnchors) {
    const [gx, y, gz, id] = a.anchor;
    if (gx !== x || gz !== z) continue;
    const supported = world.get(gx, y, gz) === id && !world.get(gx, y + 1, gz);
    a.mesh.setMatrixAt(
      a.index,
      supported ? a.matrix : new THREE.Matrix4().makeScale(0, 0, 0),
    );
    a.mesh.instanceMatrix.needsUpdate = true;
  }
}
