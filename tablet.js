let stickInput = { x: 0, y: 0 };
let stickController=null;
function wireGameTouches() {
  const taps = new Map();
  const options = { capture: true, passive: false };
  const actionAt = (el) => el?.closest('#hud button, #interactPrompt, #minimap');
  document.addEventListener('touchstart', (e) => {
    if (!playing || paused) return;
    // Claim gameplay touches before iOS can combine them into a page gesture.
    // The stick, camera and held tools continue to use their pointer events.
    if (e.cancelable) e.preventDefault();
    for (const t of e.changedTouches) {
      const action = actionAt(t.target);
      taps.set(t.identifier, { action, x: t.clientX, y: t.clientY });
    }
  }, options);
  document.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      const tap = taps.get(t.identifier);
      if (!tap) continue;
      if (e.cancelable) e.preventDefault();
      if (Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 14) tap.action = null;
    }
  }, options);
  function finish(e) {
    for (const t of e.changedTouches) {
      const tap = taps.get(t.identifier);
      if (!tap) continue;
      taps.delete(t.identifier);
      if (e.cancelable) e.preventDefault();
      if (e.type === 'touchcancel' || !playing || paused || !tap.action) continue;
      const action = actionAt(document.elementFromPoint(t.clientX, t.clientY));
      // An inventory update can replace the button under a finger.
      const sameSlot = action?.dataset.slot !== undefined && action.dataset.slot === tap.action.dataset.slot;
      if ((action === tap.action || sameSlot) && action.onclick) action.click();
    }
  }
  document.addEventListener('touchend', finish, options);
  document.addEventListener('touchcancel', finish, options);
  window.addEventListener('blur', () => taps.clear());
}
function wireStick() {
  if(typeof GamePlatform!=='undefined'){stickController=GamePlatform.joystick($('joystick'),(x,y)=>{stickInput=playing&&!paused?{x,y}:{x:0,y:0};});return;}
  const base = $('joystick'),
    thumb = base.firstElementChild;
  let owner = null;
  function move(e) {
    if (e.pointerId !== owner) return;
    const rect = base.getBoundingClientRect();
    let x = (e.clientX - rect.left - rect.width / 2) / (rect.width * 0.35);
    let y = (e.clientY - rect.top - rect.height / 2) / (rect.height * 0.35);
    const len = Math.max(1, Math.hypot(x, y));
    x /= len;
    y /= len;
    stickInput = { x, y };
    thumb.style.transform = 'translate(' + x * 29 + 'px,' + y * 29 + 'px)';
  }
  function release() {
    owner = null;
    stickInput = { x: 0, y: 0 };
    thumb.style.transform = '';
  }
  base.onpointerdown = (e) => {
    if (owner !== null) return;
    e.preventDefault();
    owner = e.pointerId;
    base.setPointerCapture(owner);
    move(e);
  };
  base.onpointermove = move;
  base.onlostpointercapture = release;
  base.onpointercancel = release;
  base.onpointerup = (e) => {
    if (e.pointerId === owner) release();
  };
  window.addEventListener('blur', release);
}
function streamTerrain(force = false, focus = player.pos) {
  const cx = Math.floor(focus.x / 16),
    cz = Math.floor(focus.z / 16);
  if (!Number.isSafeInteger(cx) || !Number.isSafeInteger(cz)) return;
  const radius = world.isEmber ? 6 : 2;
  const stamp = [cx, cz, radius, !!world.wildChunks].join('/');
  if (!force && streamTerrain.last === stamp) return;
  streamTerrain.last = stamp;
  const wanted = new Set();
  for(let x=cx-radius;x<=cx+radius;x++){
    for(let z=cz-radius;z<=cz+radius;z++){
      if(!world.inBounds(x*16,0,z*16))continue;
      if (Math.hypot(x - cx, z - cz) > radius + 0.45) continue;
      const key = x + ',' + z;
      wanted.add(key);
      if (!chunkMeshes.has(key)) world.dirty.add(key);
    }
  }
  for (const [key, mesh] of chunkMeshes) {
    if (wanted.has(key)) continue;
    chunkGroup.remove(mesh);
    mesh.geometry.dispose();
    for(const o of mesh.children){o.geometry?.dispose();o.dispose?.();}
    chunkMeshes.delete(key);
  }
  if(world.wildChunks){
    for(const key of world.wildChunks.keys()){
      const [x,z]=key.split(',').map(Number);
      if(Math.abs(x-cx)>radius+1||Math.abs(z-cz)>radius+1)world.wildChunks.delete(key);
    }
    for(const key of world.dirty)if(!wanted.has(key))world.dirty.delete(key);
    world.dirty=new Set([...world.dirty].sort((a,b)=>{
      const distance=k=>{const [x,z]=k.split(',').map(Number);return Math.hypot(x-cx,z-cz);};
      return distance(a)-distance(b);
    }));
    world.streamRevision=(world.streamRevision||0)+1;
  }
  streamTerrain.wanted = wanted;
}
function graphicsTier() {
  if (S.settings.quality !== 'auto') return S.settings.quality;
  return matchMedia('(pointer: coarse)').matches ? 'low' : 'medium';
}

let sampleSeconds = 0,
  sampleFrames = 0;
function adaptResolution(dt) {
  if (stableSurface() || S.settings.quality !== 'auto' || graphicsTier() !== 'low' || dt > 0.25)
    return;
  sampleSeconds += dt;
  sampleFrames++;
  if (sampleSeconds < 2.5) return;
  const fps = sampleFrames / sampleSeconds;
  if (fps < 27 && renderer.getPixelRatio() > 0.65)
    renderer.setPixelRatio(Math.max(0.65, renderer.getPixelRatio() - 0.12));
  sampleSeconds = 0;
  sampleFrames = 0;
}
