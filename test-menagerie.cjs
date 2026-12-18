const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const THREE = require('three');

const make = vm.runInNewContext(
  fs.readFileSync(__dirname + '/menagerie.js', 'utf8') + '\nmakeLegendModel',
  { THREE },
);
const ids = [
  'golem', 'skeleton', 'zombie', 'spider', 'witch', 'brigand', 'slime',
  'watcher', 'wisp', 'ray', 'seahorse', 'turtle', 'mole', 'phoenix',
  'horse', 'wolf', 'cow', 'rabbit', 'fish', 'bird',
];
assert.throws(() => make('unknown'), /Créature inconnue/);

function meshes(group) {
  const result = [];
  group.traverse(part => {
    if (part.isMesh) result.push(part);
  });
  return result;
}

for (const id of ids) {
  const { group, height, radius, animate } = make(id);
  assert(group.isGroup && height > 0 && radius > 0, id);
  const parts = meshes(group);
  const twin = make(id);
  const other = meshes(twin.group);
  assert(parts.length > 0 && parts.length <= 12, id + ' draw calls');
  assert.equal(parts.length, other.length);
  let triangles = 0;
  for (const [i, part] of parts.entries()) {
    assert.notEqual(part, other[i]);
    assert.equal(part.geometry, other[i].geometry);
    assert.equal(part.material, other[i].material);
    for (const attr of ['position', 'normal', 'color'])
      assert(part.geometry.getAttribute(attr).array.every(Number.isFinite), id);
    const vertexCount = part.geometry.getAttribute('position').count;
    assert(part.geometry.index.array.every(i => i < vertexCount), id + ' invalid index');
    triangles += part.geometry.index.count / 3;
  }
  assert(triangles < 2400, id + ' triangle count');

  const pose = () => {
    group.updateMatrixWorld(true);
    return parts.flatMap(part => part.matrixWorld.toArray());
  };
  animate(1.7, false, false);
  const idle = pose();
  animate(1.9, false, false);
  assert.notDeepEqual(pose(), idle, id + ' idle');
  animate(1.7, true, false);
  assert.notDeepEqual(pose(), idle, id + ' movement');
  animate(1.7, false, true);
  assert.notDeepEqual(pose(), idle, id + ' action');
  const extents = new THREE.Box3();
  for (let frame = 0; frame < 96; frame++) {
    animate(frame / 17, frame % 2 === 0, frame % 4 < 2);
    assert(pose().every(Number.isFinite), id + ' invalid transform');
    extents.union(new THREE.Box3().setFromObject(group, true));
  }
  assert(extents.min.y > -0.001, id + ' underground ' + extents.min.y);
  assert(extents.max.y < height + 0.18, id + ' height ' + extents.max.y);
  assert(extents.max.y > height * 0.8, id + ' height ' + extents.max.y);
  if (!['ray', 'fish', 'seahorse', 'bird', 'turtle', 'phoenix', 'watcher', 'wisp'].includes(id))
    assert(extents.min.y < .001, id + ' does not touch the ground');
  animate(1.7, false, false);
  assert.deepEqual(pose(), idle, id + ' animations must be deterministic');
  group.position.set(3, 5, 6);
  group.rotation.y = 1.4;
  animate(45, true, true);
  assert.deepEqual(group.position.toArray(), [3, 5, 6]);
  assert.equal(group.rotation.y, 1.4);
  console.log('PASS', id, parts.length + ' meshes,', triangles + ' triangles');
}
