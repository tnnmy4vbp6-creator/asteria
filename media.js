const terrainSkins = {
  1: ['grass', 'grass_side', 'dirt'],
  2: 'dirt',
  3: 'stone',
  4: ['tree_top', 'tree', 'tree_top'],
  5: 'leaves',
  6: 'sand',
  7: 'wood',
  8: 'stone_brick',
  9: 'mineral_coal',
  10: 'mineral_iron',
  13:['furnace_top','furnace_front','furnace_side'],
  14:['chest_top','chest_front','chest_side'],
  27:'aspen_wood',28:'pine_wood',33:'copper_block',
  46:'mineral_gold',47:'gold_block',48:'clay',49:'mossycobble',
  50:['pine_tree_top','pine_tree','pine_tree_top'],51:'pine_needles',
  15: 'snow',
  17: 'brick',
  22: 'cactus_side',
  24: 'sandstone_brick',
  25: 'sandstone_block',
  26: 'desert_sandstone_block',
};
async function dressTerrain(texture) {
  const names = [...new Set(Object.values(terrainSkins).flat())];
  const images = new Map(
    await Promise.all(
      names.map(async (name) => {
        const image = new Image();
        image.src = './assets/textures/' + name + '.png';
        await image.decode();
        return [name, image];
      }),
    ),
  );
  const ctx = texture.image.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (const [key, skin] of Object.entries(terrainSkins)) {
    const id = Number(key);
    for (let face = 0; face < 3; face++) {
      const tile = (id - 1) * 3 + face,
        x = (tile % 16) * 16,
        y = Math.floor(tile / 16) * 16;
      if (id === 9 || id === 10 || id===46)
        ctx.drawImage(images.get('stone'), x, y, 16, 16);
      if (id === 1 && face === 1)
        ctx.drawImage(images.get('dirt'), x, y, 16, 16);
      ctx.drawImage(
        images.get(Array.isArray(skin) ? skin[face] : skin),
        x,
        y,
        16,
        16,
      );
    }
  }
  texture.needsUpdate = true;
  if(typeof gearIcons!=='undefined'){gearIcons.clear();updateHUD.barKey=null;}
}
let villageMusic;
function updateMusic(active) {
  if (!S.settings.music || !active) {
    villageMusic?.pause();
    return;
  }
  if (!villageMusic) {
    villageMusic = new Audio('./assets/music/port-town.ogg');
    villageMusic.loop = true;
    villageMusic.volume = 0.14;
  }
  villageMusic.play().catch(() => {});
}
const samples = new Map();
let stepVariant = 0;
function playSample(type) {
  const sounds = {
    mine: target?.id === 4 ? 'dig_choppy.1' : 'dig_cracky.1',
    place: 'place_node.1',
    click:'click_003',success:'confirmation_002',wrong:'error_006',open:'open_002',rotate:'switch_003',
    step: 'grass_footstep.' + (1 + (stepVariant % 2)),
  };
  const name = sounds[type];
  if (!name || typeof Audio === 'undefined') return false;
  const uiSound = ['click','success','wrong','open','rotate'].includes(type);
  if (type === 'step') stepVariant++;
  if (!samples.has(name))
    samples.set(name, new Audio('./assets/sounds/' + name + (uiSound ? '.wav' : '.ogg')));
  const a = samples.get(name);
  if (!a.canPlayType(uiSound ? 'audio/wav' : 'audio/ogg')) return false;
  a.volume = type === 'step' ? 0.17 : 0.35;
  a.currentTime = 0;
  a.play().catch(() => {});
  return true;
}
