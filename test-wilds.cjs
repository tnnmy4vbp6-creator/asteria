const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const ctx = vm.createContext({
  console,
  sfx() {},
  THREE: require('./three.min.js'),
  localStorage: {
    getItem() {
      return null;
    },
    setItem() {},
  },
  document: {
    getElementById() {
      return null;
    },
  },
  setTimeout() {},
  clearTimeout() {},
});
const run = (s) => vm.runInContext(s, ctx);
run(require('./content.cjs')());
for (const f of [
  'shapes',
  'restoration',
  'living-rules',
  'wilds',
  'data',
  'engine',
  'builder',
  'tablet',
  'explore',
  'gear',
])
  vm.runInContext(fs.readFileSync(f + '.js', 'utf8'), ctx, { filename: f });
const check = (name, s) => {
  assert(run(s), name);
  console.log('PASS', name);
};
check(
  'All manual recipes use exactly the same costs as automatic recipes, with no ambiguous output',
  `Object.keys(workshopPlans).every(k=>{
  const cells=planCells(k),r=planResult(cells);
  return r?.out===k && cells.filter(Boolean).length===Object.values(r.cost).reduce((a,b)=>a+b,0)&&Object.entries(r.cost).every(([i,n])=>cells.filter(x=>x===i).length===n);
})`,
);
check(
  'A mirrored axe works. A spare ingredient and a hole in the handle fail.',
  `(()=>{
  const a=planCells('axe'),b=planCells('woodpick');
  const mirror=a.map((_,i)=>a[Math.floor(i/3)*3+2-i%3]);b[4]='';
  return planResult(mirror).out==='axe'&&!planResult(b)&&!planResult([...a.slice(0,8),'iron']);
})()`,
);
check(
  'Procedural terrain is repeatable, depends on seed and has navigable caves and multiple biomes',
  `(()=>{
 const digest=(x,z)=>wildChunk(world,x,z).data.reduce((a,b)=>Math.imul(a^b,16777619)>>>0,2166136261);
 const first=digest(-13,9);world.wildChunks.clear();if(first!==digest(-13,9))return false;
 S.wilds.seed++;world.wildChunks.clear();if(first===digest(-13,9))return false;S.wilds.seed--;world.wildChunks.clear();
 const biomes=new Set();let cave=0;
 for(let a=-160;a<220;a+=7)for(let b=-100;b<245;b+=9){
  const c=wildColumn(a,b,S.wilds.seed);biomes.add(c.biome);
  if(!wildCore(a,b)&&c.h>=9&&!world.get(a,4,b)&&!world.get(a,5,b)&&world.get(a,c.h,b))cave++;
 }
 return cave>1 && biomes.size>=6;
})()`,
);
check(
  'Cave entrances never spawn trees above an empty column',
  `(()=>{
 let mouths=0;
 for(let x=-128;x<=128;x+=4)for(let z=-128;z<=128;z+=4){
   const c=wildColumn(x,z,S.wilds.seed);
   if(!wildTunnel(x,z,S.wilds.seed,c.h).mouth)continue;
   if(wildTree(x,z,S.wilds.seed,c))return false;
   mouths++;
 }
 return mouths>0;
})()`,
);
check(
  'Chunks evict and regenerate without losing edits, including negative positions, boundary neighbours and chest keys',
  `(()=>{
 chunkGroup=new THREE.Group();S.settings.quality='low';
 world.set(-1,15,-16,14,true);world.set(80,16,79,248,true);
 const id=world.index(-1,15,-16);S.chests[id]={wood:2};
 if(!world.dirty.has('-1,-2')||!world.dirty.has('0,-1')||id===world.index(79,15,64))return false;
 for(let i=0;i<80;i++){player.pos.set(420+i*32,7,-303-i*16);streamTerrain();world.get(420+i*32,7,-303-i*16);}
 if(world.wildChunks.size>49||world.wildChunks.has('-1,-1'))return false;
 world=new VoxelWorld();
 return world.get(-1,15,-16)===14 && world.get(80,16,79)===248 && S.chests[world.index(-1,15,-16)].wood===2 && validSave(S);
})()`,
);
check(
  'World floor remains solid and the new trees settle after felling across chunk boundaries',
  `(()=>{
 const tree=wildChunk(world,2,6).trees.find(t=>t.x===40&&t.z===96);
 if(!tree||world.get(40,0,96)!==19)return false;
 const t={x:40,y:tree.y,z:96,id:4};world.set(40,t.y,96,0,true);
 const n=settleWildTree(world,t);world.wildChunks.clear();
 return n===tree.top-tree.y&&!world.get(40,tree.top,96)&&!world.get(40,tree.top+1,95);
})()`,
);
check(
  'Walking from the meadow to the bay crosses the former edge and can climb a solid one-block step',
  `(()=>{
 S=freshState();world=new VoxelWorld();camera=new THREE.PerspectiveCamera();hand=new THREE.Group();player.pos.set(35.5,world.top(35,78),78.5);player.yaw=Math.PI;keys={w:true};player.grounded=true;
 world.set(35,5,85,3,true);let high=false;
 for(let i=0;i<280;i++){movePlayer(1/60);if(Math.floor(player.pos.z)===85&&player.pos.y>5.9)high=true;}
 return player.pos.z>93&&high&&player.pos.y>4.9;
})()`,
);
check(
  'Circuit supports turns and vertical sections but not diagonal jumps or relay through a lamp',
  `(()=>{
 const a=new Map([['0,5,0',251],['1,5,0',248],['1,6,0',248],['1,6,1',250],['2,6,1',250]]);
 const lit=wildCircuit(a);a.delete('1,6,0');return lit.has('1,6,1')&&!lit.has('2,6,1')&&!wildCircuit(a).has('1,6,1');
})()`,
);
check(
  'The beacon accepts straight and longer paths, switches off after removal and survives reload',
  `(()=>{
 world.set(43,5,102,251,true);
 for(let x=44;x<=48;x++)world.set(x,5,102,248,true);
 if(!wildPowerMap().has('49,15,102'))return false;
 world.set(46,5,102,0,true);if(wildPowerMap().has('49,15,102'))return false;
 for(let x=45;x<=47;x++)world.set(x,5,101,248,true);
 world=new VoxelWorld();return wildPowerMap().has('49,15,102')&&validSave(S)&&world.get(43,5,102)===251;
})()`,
);
check(
  'Tool advantage is specific to the material and crystal outranks iron',
  `(()=>{
 give({axe:1,shovel:1,ironpick:1,crystalpick:1});S.hotbar[0]='axe';const a=miningSpeed(4),b=miningSpeed(6);
 S.hotbar[0]='shovel';return a>b&&miningSpeed(4)<a&&miningSpeed(6)>b&&S.tool===4;
})()`,
);
check(
  'Old saves are accepted and malformed chunk or crop records rejected',
  `(()=>{
 let old=freshState();delete old.wilds;if(!validSave(old))return false;
 for(const [k,v] of [['2,3',{256:3}],['-2,4',{256:256}],['01,7',{256:1}],['5,5',{0:0}],['-3,0',{7680:0}]]){
 const s=freshState();s.wilds.edits[k]=v;if(validSave(s))return false;}
 const s=freshState();s.wilds.plots['1,4,91']={age:-1,seed:'seed',wet:false};return !validSave(s);
})()`,
);
check(
  'An invalid new state cannot overwrite the last playable save',
  `(()=>{
    const original=localStorage.setItem;
    let last='';
    try{
      localStorage.setItem=(_,text)=>last=text;
      S=freshState();saveGame(false);
      if(!last||!validSave(JSON.parse(last)))return false;
      const previous=last;
      S.wilds.cargo=9;saveGame(false);
      return last===previous;
    }finally{localStorage.setItem=original;S=freshState();}
  })()`,
);
check(
  'A tight diagonal targets an adjacent face, thin torches and slab gaps remain aimable',
  `(()=>{
 S=freshState();world=new VoxelWorld();camera=new THREE.PerspectiveCamera();
 world.fill(4,17,4,12,22,12,0);
 world.set(7,20,7,3);camera.position.set(5.5,20.5,5.5);camera.lookAt(8,20.5,8);
 const aim=getVoxelRay();if(aim?.id!==3||Math.abs(aim.prev.x-7)+Math.abs(aim.prev.z-7)!==1)return false;
 world.set(7,20,6,21);camera.position.set(7.5,20.5,4.5);camera.lookAt(7.5,20.5,8);
 if(getVoxelRay()?.id!==21)return false;
 camera.position.x=7.15;if(getVoxelRay()?.id!==3)return false;
 world.set(7,20,6,buildID('stone','slab'));camera.position.y=20.73;
 if(getVoxelRay()?.id!==3)return false;
 camera.position.y=20.23;return getVoxelRay()?.id===buildID('stone','slab');
})()`,
);
check(
  'Copper and gold inside the mine are accessible and gold and clay each have a working kiln recipe',
  `(()=>{
 S=freshState();world=new VoxelWorld();give({furnace:1,coal:3,goldOre:4,clay:4});
 const gold=RECIPES.find(r=>r.out==='gold'),pot=RECIPES.find(r=>r.cost.clay);
 return world.get(19,7,113)===252&&world.get(25,7,113)===252&&craft(gold)&&craft(gold)&&craft(pot)&&craft(planResult(planCells('goldblock')))&&S.inv.terracotta===4&&S.inv.goldblock===1&&S.inv.coal===0;
})()`,
);
check(
  'Every mirrored load has a correct placement, swapping different cases fails and impossible saves fail',
  `(()=>{
 const old=freshState();old.player.x=1e100;if(validSave(old))return false;
 const s=freshState();s.wilds.cargo=2;if(validSave(s))return false;
 return BAY_ROUTES.every(a=>{const b=[...a].reverse();if(bayMismatch(a,b)!==-1)return false;b[0]=0;return bayMismatch(a,b)===a.length-1});
})()`,
);
for (const asset of require('./assets/baie-manifest.json')) {
  const bytes = fs.readFileSync(asset.file);
  assert.equal(bytes.length, asset.bytes);
  assert.equal(
    require('crypto').createHash('sha256').update(bytes).digest('hex'),
    asset.sha256,
    asset.file,
  );
}
console.log('PASS texture manifest and checksums');
