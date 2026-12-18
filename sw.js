const prefix = 'asteria:' + new URL(self.registration.scope).pathname + ':';
const cacheName = prefix + "7ef193c22beadb";
const files = ["assets/baie-manifest.json","assets/icons/icon-192.png","assets/icons/icon-512.png","assets/icons/kenney/audioOn.png","assets/icons/kenney/checkmark.png","assets/icons/kenney/exit.png","assets/icons/kenney/home.png","assets/icons/kenney/next.png","assets/icons/kenney/question.png","assets/icons/kenney/return.png","assets/icons/kenney/target.png","assets/icons/kenney/wrench.png","assets/kenney-manifest.json","assets/models/Fox.glb","assets/models/brume.glb","assets/models/kenney/Textures/colormap.png","assets/models/kenney/barrel-open.glb","assets/models/kenney/barrel.glb","assets/models/kenney/bedroll-packed.glb","assets/models/kenney/bottle-large.glb","assets/models/kenney/bottle.glb","assets/models/kenney/box-open.glb","assets/models/kenney/box.glb","assets/models/kenney/bucket.glb","assets/models/kenney/campfire-pit.glb","assets/models/kenney/canoe.glb","assets/models/kenney/canoe_paddle.glb","assets/models/kenney/chest.glb","assets/models/kenney/crop_carrot.glb","assets/models/kenney/crop_pumpkin.glb","assets/models/kenney/fish-large.glb","assets/models/kenney/fish.glb","assets/models/kenney/flower_purpleA.glb","assets/models/kenney/flower_redA.glb","assets/models/kenney/flower_yellowA.glb","assets/models/kenney/grass_large.glb","assets/models/kenney/lily_small.glb","assets/models/kenney/log_stack.glb","assets/models/kenney/mushroom_redGroup.glb","assets/models/kenney/mushroom_tanGroup.glb","assets/models/kenney/plant_bushDetailed.glb","assets/models/kenney/plant_bushSmall.glb","assets/models/kenney/pot_small.glb","assets/models/kenney/resource-planks.glb","assets/models/kenney/resource-wood.glb","assets/models/kenney/rock-a.glb","assets/models/kenney/rock-b.glb","assets/models/kenney/rock-c.glb","assets/models/kenney/rock_smallA.glb","assets/models/kenney/rock_smallB.glb","assets/models/kenney/signpost.glb","assets/models/kenney/tent-canvas.glb","assets/models/kenney/tool-axe.glb","assets/models/kenney/tool-hammer.glb","assets/models/kenney/tool-pickaxe.glb","assets/models/kenney/tree_cone.glb","assets/models/kenney/tree_default.glb","assets/models/kenney/tree_oak.glb","assets/models/kenney/workbench-anvil.glb","assets/models/kenney/workbench-grind.glb","assets/models/kenney/workbench.glb","assets/music/port-town.ogg","assets/sounds/click_003.wav","assets/sounds/confirmation_002.wav","assets/sounds/dig_choppy.1.ogg","assets/sounds/dig_cracky.1.ogg","assets/sounds/error_006.wav","assets/sounds/grass_footstep.1.ogg","assets/sounds/grass_footstep.2.ogg","assets/sounds/open_002.wav","assets/sounds/place_node.1.ogg","assets/sounds/switch_003.wav","assets/textures/aspen_wood.png","assets/textures/brick.png","assets/textures/brume.png","assets/textures/cactus_side.png","assets/textures/chest_front.png","assets/textures/chest_side.png","assets/textures/chest_top.png","assets/textures/clay.png","assets/textures/clay_lump.png","assets/textures/coal_lump.png","assets/textures/copper_block.png","assets/textures/copper_lump.png","assets/textures/desert_sandstone_block.png","assets/textures/dirt.png","assets/textures/furnace_front.png","assets/textures/furnace_side.png","assets/textures/furnace_top.png","assets/textures/gold_block.png","assets/textures/gold_ingot.png","assets/textures/gold_lump.png","assets/textures/grass.png","assets/textures/grass_side.png","assets/textures/iron_lump.png","assets/textures/leaves.png","assets/textures/mineral_coal.png","assets/textures/mineral_gold.png","assets/textures/mineral_iron.png","assets/textures/mossycobble.png","assets/textures/pine_needles.png","assets/textures/pine_tree.png","assets/textures/pine_tree_top.png","assets/textures/pine_wood.png","assets/textures/sand.png","assets/textures/sandstone_block.png","assets/textures/sandstone_brick.png","assets/textures/snow.png","assets/textures/steel_ingot.png","assets/textures/stick.png","assets/textures/stone.png","assets/textures/stone_brick.png","assets/textures/tool_steelpick.png","assets/textures/tool_stoneaxe.png","assets/textures/tool_stonepick.png","assets/textures/tool_stoneshovel.png","assets/textures/tool_woodpick.png","assets/textures/tree.png","assets/textures/tree_top.png","assets/textures/wood.png","assets/voices/ambient-forest.wav","assets/voices/ambient-village.wav","assets/voices/ambient-volcano.wav","assets/voices/arrived.wav","assets/voices/building.wav","assets/voices/cargo.wav","assets/voices/forest.wav","assets/voices/forward.wav","assets/voices/fossils.wav","assets/voices/grammar.wav","assets/voices/ilda.wav","assets/voices/kiln.wav","assets/voices/left.wav","assets/voices/manifest.json","assets/voices/mirror.wav","assets/voices/right.wav","assets/voices/volcano.wav","assets/voices/welcome.wav","batching.js?rev=4ad906cbdc74","builder.js?rev=8f2012a82360","content.js?rev=f7cd48fb67ba","data.js?rev=77777f3fbf3f","defense.js?rev=64f21bcd9490","dragon.css?rev=96d395cad0c8","dragon.js?rev=92bf1cd3941f","ember.js?rev=13bcc88796af","engine.js?rev=3bde004ffd89","explore.js?rev=1e658cf62d9f","fauna.js?rev=39dafafe8682","field.js?rev=2886f8c6dbeb","gear.js?rev=2c888f7260f1","harbour.js?rev=54b6d97c1ac2","index.html","jouer.html","learning.js?rev=77cb3a62bcb5","legends.css?rev=aad0438578d3","legends.js?rev=5a65ae125052","lessons.css?rev=4a7d7841f46f","lessons.js?rev=329166884d99","licenses/Fox.md","licenses/Kenney-characters.txt","licenses/Kenney-icons.txt","licenses/Kenney-nature.txt","licenses/Kenney-sounds.txt","licenses/Kenney-survival.txt","licenses/Minetest-credits.md","licenses/Minetest-media.txt","licenses/Three.js-LICENSE.txt","licenses/Voices.md","licenses/howler.txt","licenses/nipplejs.txt","licenses/piper-ljspeech-model.txt","licenses/piper-siwis-model.txt","living-rules.js?rev=b9902dd2f9cf","living-ui.js?rev=a63e1afe8856","living-world.js?rev=d51c48eecf48","main.js?rev=21f029571f18","manifest.webmanifest","media.js?rev=db8d72ba2611","menagerie.js?rev=cf8a14b38315","mill.js?rev=a5fb6122b235","platform.js?rev=600b4e9bcea4","profiles.js?rev=a5d0cdfd92f6","residents.js?rev=f2f4abae2c85","restoration.js?rev=1cdbc94c698d","scenery.js?rev=b9bf9c52e2e7","shapes.js?rev=0612fb5fc8be","style.css?rev=feddf6403706","tablet.js?rev=15afa803dd43","temple.js?rev=de5d62b7b7a7","three.min.js?rev=170c6789f432","ui.js?rev=257287177124","voyage.js?rev=a31e84df41fa","weather.js?rev=729226950779","wilds.js?rev=d6e057544a9a"];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          files.map((file) => new Request(file, { cache: 'reload' })),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  if (
    event.request.method !== 'GET' ||
    !event.request.url.startsWith(self.registration.scope)
  )
    return;
  const entry = new URL(event.request.url).pathname.slice(
    new URL(self.registration.scope).pathname.length,
  );
  if (
    event.request.mode === 'navigate' &&
    ['', 'jouer.html', 'index.html'].includes(entry)
  ) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(event.request, { cache: 'no-cache' });
          if (response.ok) return response;
        } catch {
          /* The installed edition can run offline. */
        }
        return (
          (await (
            await caches.open(cacheName)
          ).match(new URL('index.html', self.registration.scope))) ||
          Response.error()
        );
      })(),
    );
    return;
  }
  const key = event.request;
  event.respondWith(
    caches
      .open(cacheName)
      .then(async (cache) => (await cache.match(key)) || fetch(event.request)),
  );
});
