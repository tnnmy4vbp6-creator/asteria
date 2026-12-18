// The watch is opt-in. It borrows an open path, never writes to the voxel
// map and never uses a child's health or inventory as a failure counter.
let siege=null;
const watchLanes=['Gauche','Centre','Droite'];
const watchWaves=[
  [['zombie',0],['zombie',2]],
  [['skeleton',1],['zombie',2],['skeleton',0]],
  [['brigand',2],['zombie',0],['skeleton',1],['brigand',0]]
];
function summonGolem(){
  const o=worldBeasts().find(o=>o.id==='golem');
  if(o){
    o.act=elapsed+4;
    if(o.group.visible)spawnParticles(o.pos.x,o.pos.y+1,o.pos.z,0xffcb71);
  }
}
function defenseBook(){
  if(siege){
    modal('La veillée','LES TROIS CHEMINS',
      '<p>La partie est en pause. Tu peux reprendre ou modifier ton plan et recommencer. Tu gardes toutes tes affaires.</p>'+
      '<div class="row"><button id="keepWatch" class="primary">Reprendre</button><button id="leaveWatch" class="secondary">Arrêter la veillée</button></div>');
    $('keepWatch').onclick=closeModal;
    $('leaveWatch').onclick=()=>{stopDefense();legendTransit('village');};
    return;
  }
  const s=S.legends;
  const cells=Array.from({length:6},(_,i)=>'<button data-guard="'+i+'" aria-label="'+watchLanes[i%3]+(i<3?' devant':' derrière')+'"></button>').join('');
  modal('Défendre le village','UNE NUIT À TON RYTHME',
    '<div class="watch-plan"><div><b>Trois chemins mènent au village.</b><p>Tu as 4 planches. Touche une case pour y poser une lampe, puis un mur, puis pour la vider.</p>'+
    '<div class="watch-grid"><b>Gauche</b><b>Centre</b><b>Droite</b>'+cells+'</div><div class="watch-budget" role="status" id="watchBudget"></div></div>'+
    '<div><b>Prépare les trois vagues.</b><p>Les zombies arrivent à gauche et à droite. Une <strong>lampe</strong> les apaise. Elle coûte 1 planche.</p>'+
    '<p>Le premier archer vise le centre. Un <strong>mur</strong> arrête les flèches. Il coûte 2 planches.</p>'+
    '<p>Pour les brigands, approche-toi et touche la <strong>main</strong> ou appuie sur E. Le village a 3 boucliers.</p>'+
    (s.lessons.golem?.round?'<b>Le golem protège un passage par vague.</b>':'<button id="watchGolem" class="secondary">Réveiller le golem</button>')+
    '</div></div><div class="row"><button class="primary" id="startWatch">Commencer la veillée</button><button class="secondary" id="resetWatch">Effacer le plan</button></div>');
  const budget=()=>4-s.lit.length-2*s.walls.length;
  const paint=(msg='')=>{
    for(const b of document.querySelectorAll('[data-guard]')){
      const i=+b.dataset.guard, type=s.walls.includes(i)?2:s.lit.includes(i)?1:0;
      b.dataset.kind=type;
      b.innerHTML=['＋','☀ Lampe','▦ Mur'][type];
      b.setAttribute('aria-label',watchLanes[i%3]+(i<3?' devant, ':' derrière, ')+['vide','lampe','mur'][type]);
    }
    $('watchBudget').textContent=msg || 'Planches restantes · '+budget()+' sur 4';
    saveGame(false);
  };
  document.querySelectorAll('[data-guard]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.guard;
    if(s.walls.includes(i))s.walls=s.walls.filter(k=>k!==i);
    else if(s.lit.includes(i)){
      s.lit=s.lit.filter(k=>k!==i);
      if(budget()>=2)s.walls.push(i);
    }
    else if(budget()>=1)s.lit.push(i);
    else return paint('Plus de planches. Retire une lampe ou un mur.');
    paint();
  });
  $('resetWatch').onclick=()=>{s.lit=[];s.walls=[];paint();};
  if($('watchGolem'))$('watchGolem').onclick=()=>startLegendLesson('golem');
  $('startWatch').onclick=startDefense;
  paint();
}
function startDefense(){
  legendTransit('village');
  if(!wildArrive(36,5,92,0,-.12))return;
  player.pitch=-.37;
  const root=new THREE.Group();
  scene.add(root);
  const s=S.legends;
  siege={root,fov:camera.fov,wave:0,waiting:1,clock:0,delay:0,shield:3,enemies:[],arrows:[],aids:[],results:{lamp:0,wall:0,hero:0,golem:0,miss:0}};
  camera.fov=Math.max(camera.fov,Math.min(104,67/camera.aspect));
  camera.updateProjectionMatrix();movePlayer(0);
  const post=(x,y,z,w,h,d,color,lit=false)=>{
    const b=meshBox(root,x,y,z,w,h,d,color);
    if(lit){b.material.emissive.setHex(color);b.material.emissiveIntensity=.9;}
    return b;
  };
  for(const i of [...s.lit,...s.walls]){
    const lamp=s.lit.includes(i),x=33.5+i%3*3,z=i<3?87.5:89.5;
    const h=walkingFloor(x,z,5);
    if(!h)continue;
    const aid={lamp,lane:i%3,x,z,y:h,parts:[]};
    siege.aids.push(aid);
    const add=(...args)=>aid.parts.push(post(...args));
    if(lamp){
      add(x+(i%3===0?.85:-.85),h+.69,z,.13,1.38,.13,0x814729);
      add(x+(i%3===0?.85:-.85),h+1.47,z,.42,.49,.42,0xffbb39,true);
      add(x+(i%3===0?.85:-.85),h+1.76,z,.59,.12,.58,0x224448);
      add(x+(i%3===0?.85:-.85),h+1.9,z,.25,.18,.26,0x486873);
      const pool=post(x,h+.022,z,2.7,.03,2,0xffe994,true);
      pool.material.transparent=true;pool.material.opacity=.23;
      aid.parts.push(pool);
    }else{
      // Magic slats deliberately let players see through the barricade.
      for(const k of [-1,1])add(x+k,h+.74,z,.17,1.48,.21,0x805038);
      for(const y of [.35,.85,1.35])add(x,h+y,z,2.36,.16,.13,0x32b4ad,true);
    }
  }
  if(s.lessons.golem?.round){
    const ally=beastBody('golem');
    const p=findStreetSpot(39,90,ally,5,3);
    if(p){ally.pos.copy(p);ally.group.rotation.y=Math.PI;scene.add(ally.group);siege.ally=ally;}
  }
  document.body.classList.add('on-watch');
  $('endWatch').hidden=false;
  $('endWatch').onclick=defenseBook;
  $('toasts').replaceChildren();nextWave();updateTarget();updateHUD();
}
function stopDefense(){
  if(!siege)return;
  camera.fov=siege.fov;camera.updateProjectionMatrix();
  siege.root.removeFromParent();
  siege.root.traverse(m=>m.material?.dispose());
  for(const e of siege.enemies)e.group.removeFromParent();
  siege.ally?.group.removeFromParent();
  siege=null;
  document.body.classList.remove('on-watch');
  $('endWatch').hidden=true;
}
function nextWave(){
  const s=siege;
  s.wave++;s.clock=0;s.next=0;s.waiting=null;s.protected=!!s.ally;
  const lead=['Zombie · la lumière','Archer · les murs','Brigand · la main'][s.wave-1];
  toast(lead);
  spawnAttacker();
}
function spawnAttacker(){
  const s=siege;
  const [id,lane]=watchWaves[s.wave-1][s.next++];
  const enemy=beastBody(id),x=33+lane*3;
  const p=findStreetSpot(x,84,enemy,5,1);
  // A sealed lane built by the player is already defended.
  if(!p){s.results.wall++;return;}
  enemy.pos.copy(p);enemy.lane=lane;enemy.age=0;enemy.group.rotation.y=0;
  enemy.route=streetPath(p,[x,90],enemy,95);
  scene.add(enemy.group);s.enemies.push(enemy);legendSeen(id);
  creatureCall(id);
}
function defendEnemy(enemy,kind){
  const s=siege;
  if(enemy.done)return;
  enemy.done=true;
  enemy.group.removeFromParent();
  const p=enemy.pos;
  spawnParticles(p.x,p.y+.7,p.z,kind==='miss'?0xff7052:0xffdc67);
  s.results[kind]++;
  if(kind==='miss'){
    s.shield=Math.max(0,s.shield-1);
    toast('Un bouclier en moins. '+(enemy.id==='skeleton'?'Place un mur sur son chemin.':'Utilise la main quand il approche.'));
  }else if(kind==='golem'){
    s.ally.act=s.clock+1;
    s.ally.group.rotation.y=Math.atan2(p.x-s.ally.pos.x,p.z-s.ally.pos.z);
    s.protected=false;
    toast('Le golem protège le passage !');
  }
  sfx(kind==='miss'?'click':'harvest');
}
function defenseStatus(){
  $('clock').textContent='☾ Veillée';
  $('biome').textContent='LES TROIS CHEMINS';
  $('trackedName').textContent='Vague '+siege.wave+' / 3';
  $('trackedText').textContent=['Éclaire les chemins.','Arrête les flèches.','Repousse les brigands.'][siege.wave-1];
  $('waypointText').textContent='Boucliers  '+('◆ '.repeat(siege.shield)||'0');
  const p=weakestPath()?.pos;
  return {x:p?p.x-.5:36,z:p?p.z-.5:84,name:p?'À repousser':'Veillée'};
}
function weakestPath(){
  if(!siege)return null;
  let best=null,delta=Infinity;
  for(const e of siege.enemies){
    if(e.done||e.fired)continue;
    const d=e.pos.distanceTo(player.pos);
    if(d<delta){best=e;delta=d;}
  }
  return best;
}
function defensePrompt(){
  const o=weakestPath();
  return !o?'Observe les chemins':siege.delay>0?'Reprends ton souffle':o.pos.distanceTo(player.pos)<=6?'Repousser · '+watchLanes[o.lane]:'Approche-toi · '+watchLanes[o.lane];
}
function defensePulse(){
  if(siege.delay>0)return;
  const e=weakestPath();
  if(!e)return;
  if(e.pos.distanceTo(player.pos)>6)return toast('Avance vers le chemin de '+watchLanes[e.lane].toLowerCase()+'.');
  const target=e.pos.clone().add(new THREE.Vector3(0,.98,0));
  if(!clearSight(camera.position,target.sub(camera.position)))return toast('Contourne l’obstacle pour le voir.');
  siege.delay=1.1;
  defendEnemy(e,'hero');updateTarget();updateHUD();
}
function fireArrow(e){
  const s=siege;
  const wall=s.aids.find(a=>!a.lamp&&a.lane===e.lane);
  const from=e.pos.clone().add(new THREE.Vector3(0,1.3,0));
  const to=new THREE.Vector3(33.5+3*e.lane,6.1,91.3);
  const step=to.clone().sub(from);
  let impact=1;
  if(wall)impact=Math.max(0,Math.min(1,(wall.z-from.z)/step.z));
  for(let f=.04;f<impact;f+=.04){
    const p=from.clone().addScaledVector(step,f);
    if(world.solid(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))){impact=f;break;}
  }
  const arrow=meshBox(s.root,from.x,from.y,from.z,.09,.09,.79,0xffe690);
  arrow.material.emissive.setHex(0xffaf10);
  arrow.lookAt(to);
  s.arrows.push({arrow,from,step,impact,progress:0,e});
  e.fired=true;
}
function tickDefense(dt){
  const s=siege;
  if(!s)return;
  if(Math.hypot(player.pos.x-36.5,player.pos.z-88.5)>19){
    stopDefense();toast('Tu as quitté la veillée. Ton plan est conservé.');return;
  }
  s.clock+=dt;s.delay=Math.max(0,s.delay-dt);
  if(s.ally)s.ally.rig.animate(elapsed,false,s.ally.act>s.clock);
  if(s.waiting!==null){
    if((s.waiting-=dt)<=0)nextWave();
    return;
  }
  if(s.next<watchWaves[s.wave-1].length&&s.clock>=s.next*2.15)spawnAttacker();
  for(const a of s.aids){
    if(a.gone||world.solid(Math.floor(a.x),a.y-1,Math.floor(a.z)))continue;
    a.gone=true;
    for(const mesh of a.parts)mesh.visible=false;
  }
  s.aids=s.aids.filter(a=>!a.gone);
  for(const e of s.enemies){
    if(e.done||e.fired)continue;
    e.age+=dt;
    const archer=e.id==='skeleton',p=e.pos;
    const moving=!archer&&walkRoute(e,e.id==='brigand'?1.02:.74,dt);
    e.rig.animate(elapsed,moving,archer&&e.age>3);
    if(!settleActor(e)){defendEnemy(e,'wall');continue;}
    if(archer){
      if(e.age>=4.8)fireArrow(e);
      continue;
    }
    const contact=s.aids.find(a=>a.lane===e.lane&&p.z>=a.z-.75&&p.z<=a.z+.75);
    if(contact&&contact.lamp&&e.id==='zombie')defendEnemy(e,'lamp');
    else if(contact&&!contact.lamp&&e.id==='zombie')defendEnemy(e,'wall');
    else if(p.z>90||!e.route.length||e.age>13){
      defendEnemy(e,p.z<89.6?'wall':s.protected?'golem':'miss');
    }
  }
  for(const a of s.arrows){
    a.progress=Math.min(a.progress+dt*.88,a.impact);
    a.arrow.position.copy(a.from).addScaledVector(a.step,a.progress);
    if(a.progress>=a.impact){
      a.arrow.visible=false;
      defendEnemy(a.e,a.impact<1?'wall':s.protected?'golem':'miss');
    }
  }
  s.arrows=s.arrows.filter(a=>!a.e.done);
  s.enemies=s.enemies.filter(e=>!e.done);
  if(s.shield<=0)return finishWatch(false);
  if(!s.enemies.length&&s.next===watchWaves[s.wave-1].length){
    if(s.wave===watchWaves.length)return finishWatch(true);
    s.waiting=2;toast('Chemins dégagés ! Prépare la suite.');
  }
}
function finishWatch(won){
  const {results:r,shield}=siege;
  stopDefense();
  const s=S.legends;
  const first=won&&!s.chapters.includes('alliance');
  if(won)s.defenses++;
  if(first){s.chapters.push('alliance');s.coins+=5;S.xp+=25;}
  saveGame(false);updateHUD();updateTarget();
  const lesson=r.miss?'La lampe apaise les zombies. Le mur protège des flèches. Garde la main pour les brigands.':
    'Tu as protégé les trois passages. Pourrais-tu réussir avec une planche de moins ?';
  modal(won?'Les villages sont alliés !':'On change de stratégie ?','FIN DE LA VEILLÉE',
    '<div class="l-banner"><b>'+Math.max(0,shield)+' bouclier(s) sur 3</b><p>Arrêts par les lampes · '+r.lamp+'<br>Par les obstacles · '+r.wall+'<br>Par le golem · '+r.golem+'<br>Par toi · '+r.hero+'</p></div>'+
    '<p>'+lesson+(first?' Les habitants te donnent 5 pièces et 25 points d’expérience.':'')+'</p>'+
    '<div class="row"><button id="watchHome" class="primary">Retour au village</button><button id="watchRetry" class="secondary">Rejouer</button><button id="watchSchool" class="secondary">Essayer un défi</button></div>');
  $('watchRetry').onclick=defenseBook;
  $('watchSchool').onclick=()=>startLegendLesson(r.wall?'zombie':'skeleton');
  $('watchHome').onclick=()=>legendTransit('village');
}

