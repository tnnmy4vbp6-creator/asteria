function legendSeen(id){
  if(!S.legends.seen.includes(id)) {
    S.legends.seen.push(id);
    saveGame(false);
  }
}
// Coordinates are cells in the shared world unless an island is named.
const beastBook={
  golem:['Golem d’ardoise',32,36,'Porte du village','Borin a retrouvé ses mains. Termine le géant en miroir et il viendra défendre le village.','Un axe de symétrie sépare deux moitiés qui se superposent en pliant.'],
  skeleton:['Squelette archer',64,24,'Ruines du désert','Il ajuste son arc. Une barrière sur le trajet peut arrêter sa flèche.','Regarde depuis le tireur pour voir si la cible est cachée.'],
  zombie:['Zombie des marais',45,65,'Prairie humide','Il marche vers les lumières éteintes. Les lanternes lui font reprendre son souffle.','Deux zones éclairées peuvent se recouvrir. Cherche les passages restés dans le noir.'],
  spider:['Araignée géante',17,39,'Forêt des murmures','Elle déploie ses huit pattes quand tu approches. Sa toile est pleine de formes.','Les araignées ont huit pattes. Les insectes adultes en ont six.'],
  witch:['Sorcière des fioles',24,90,'Bois de la baie','Sa grande fiole est graduée. Prépare les bonnes quantités pour sauver les semis.','Deux doses égales forment un double. Quatre petites doses peuvent en remplacer deux fois deux.'],
  brigand:['Brigand de cendre',57,31,'Dunes de l’est','Il aime les raccourcis et se trompe souvent de monnaie. Compte avec lui.','Ajoute la monnaie au prix payé. Tu dois retrouver la somme donnée.'],
  slime:['Lutin mousse',23,34,'Sentier de la mine','Regarde ses bonds. Le lutin cache un message dans leur ordre.','Un motif peut se répéter plusieurs fois. Cherche où recommence le premier groupe.'],
  watcher:['Veilleur des brumes',28,32,'Clairière du nord','Il garde les lettres de Yara et surveille les torches.','Relis ta phrase à voix haute. Le sujet et le verbe doivent s’accorder.'],
  wisp:['Rôdeur nocturne',40,89,'Route des lucioles','Au soleil il se repose dans son halo. La nuit il éclaire les traces de Malo.','Sur cette carte, le nord est en haut, le sud en bas, l’ouest à gauche et l’est à droite.'],
  ray:['Raie lumineuse',56,107,'Baie · lagon','Suis la lueur de ses ailes dans les eaux peu profondes.','Certains organismes marins produisent de la lumière. Cela s’appelle la bioluminescence.'],
  seahorse:['Hippocampe de verre',56,111,'Baie · herbiers','Une suite de signaux disparaît dans le courant. Mémorise son ordre.','L’hippocampe est un poisson. Sa queue peut s’accrocher à un support.'],
  turtle:['Tortue de corail',55,115,'Baie · plage sud','Une tortue s’est égarée parmi les déchets. Aide-la à retrouver sa nourriture.','Des tortues marines peuvent confondre un sac en plastique avec une méduse.'],
  mole:['Taupe sismique',22,109,'Galerie du cuivre','Elle creuse sous les poutres. Regarde ce que ses pattes font remonter.','Dans des couches que rien n’a bouleversées, celle du dessous est en général la plus ancienne.'],
  phoenix:['Phénix d’ambre',43,32,'Belvédère du portail','Son plumage s’ouvre quand tu l’approches. Protège la chaleur de son nid.','Quand deux objets se touchent, la chaleur passe du plus chaud au plus froid.'],
  dragon:['Dragon des braises',38,16,'Îles de braise','Auralis est prisonnier de trois entraves. Traverse le pont, refroidis la forge et active les balises.','En vol, north signifie nord, south signifie sud, east signifie est et west signifie ouest.'],
  horse:['Cheval',25,65,'Écurie de Dune','Approche avec une pomme pour gagner sa confiance et monter en selle.','Le cheval est un herbivore. Ses sabots portent le poids de son corps.'],
  wolf:['Loup',16,53,'Sous-bois','Tends la main à ce loup magique pour devenir son ami. Il te suivra dans la région.','Dans la nature, observe les animaux sauvages de loin.'],
  cow:['Vache',31,64,'Pré de Dune','Apporte un épi de blé pour faire avancer la vache.','La vache rumine. Elle remâche une partie de ce qu’elle a avalé.'],
  rabbit:['Lapin',30,52,'Potager de Lila','Si tu arrives en courant, il bondit plus loin. Une carotte le rassure.','Les longues oreilles du lapin l’aident à repérer les sons.'],
  fish:['Poisson',56,95,'Baie · rive nord','Observe sa nageoire quand il change de direction.','Les poissons utilisent leurs branchies pour prendre de l’oxygène dans l’eau.'],
  bird:['Oiseau',39,60,'Près du moulin','Quelques graines le font revenir dans le pré.','Les plumes des ailes aident les oiseaux à voler.']
};
const waterKin=new Set(['ray','turtle','seahorse','fish']);
const airKin=new Set(['wisp','phoenix','bird']);
let mountedHorse=null, guideLegend=null, heroRig=null;
function dragonInSky(){return typeof dragonMounted==='function'&&dragonMounted();}
function worldBeasts(){
  return interactive.filter(o=>o.kind==='beast');
}
function beastBody(id){
  const rig=makeLegendModel(id);
  return {kind:'beast', id, rig,group:rig.group,pos:rig.group.position, name:beastBook[id][0],
    nameHeight:rig.height+.23, radius:Math.max(rig.radius,({golem:1.04,cow:1,horse:1.21,wolf:.78,spider:1.16,phoenix:1.45,ray:1.27})[id]||0),tall:rig.height, transient:true,
    label:id==='horse'?'Monter à cheval':id==='wolf'?'Rencontrer le loup':'Observer · '+beastBook[id][0],
    turn:0, act:0, route:[]};
}
function waterSpot(x,z,o){
  for(let i=0;i<8;i++)for(let d=-i;d<=i;d++){
    const a=x+i,b=z+d;
    if(terrainHeight(world,a,b)>2||!bodyClear(a+.5,3.15,b+.5,o.radius,o.tall))continue;
    return new THREE.Vector3(a+.5,3.72-o.tall*.38,b+.5);
  }
}
function initBeasts(){
  for(const id of [...legendSpecies,...legendAnimals]){
    if(id==='dragon'||(living&&!['golem','horse','cow','rabbit','bird','wolf'].includes(id)))continue;
    const o=beastBody(id), [,x,z]=beastBook[id];
    const [a,b]=living?({golem:[40,40],horse:[18,48],cow:[16,50],rabbit:[48,53],bird:[31,52],wolf:[19,19]})[id]:[x,z];
    const foot=waterKin.has(id)?waterSpot(a,b,o):findStreetSpot(a,b,o,id==='mole'?5:null);
    if(!foot)continue;
    o.base=foot.clone();o.pos.copy(foot);
    o.group.rotation.y=(a%5-2)*.7;
    o.group.visible=false;
    scene.add(o.group);interactive.push(o);
  }
}
function creatureCall(id){
  if(!S.settings.sound)return;
  try{
    audioContext??=new (window.AudioContext||window.webkitAudioContext)();
    const idx=[...legendSpecies,...legendAnimals].indexOf(id);
    const ac=audioContext, t=ac.currentTime;
    for(let i=0;i<2+(idx%2);i++){
      const osc=ac.createOscillator(),gain=ac.createGain(),start=t+i*.135;
      osc.type=['sine','triangle','sine'][idx%3];
      const hz=[95,380,125,640,520,250,810,200,600,700,880,350,175,990,84,245,330,147,820,717,1200][idx]+i*27;
      osc.frequency.setValueAtTime(hz,start);
      osc.frequency.exponentialRampToValueAtTime(hz*(i%2?.62:1.55),start+.17);
      gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.048,start+.018);gain.gain.exponentialRampToValueAtTime(.001,start+.22);
      osc.connect(gain);gain.connect(ac.destination);osc.start(start);osc.stop(start+.23);
    }
  }catch{}
}
function tickBeasts(dt){
  let quota=1;
  for(const o of worldBeasts()){
    const id=o.id, p=o.pos;
    const d=p.distanceTo(player.pos);
    if(mountedHorse===o){
      p.copy(player.pos);o.group.rotation.y=player.yaw+Math.PI;
      o.rig.animate(elapsed,!!(keys.w||keys.z||keys.s||keys.a||keys.d||keys.q||Math.abs(stickInput.y)+Math.abs(stickInput.x)>.05),false);
      continue;
    }
    const follow=(id==='wolf'&&S.legends.wolf)||o.fed>elapsed;
    if(follow&&id==='wolf'&&d>23&&o.turn<elapsed) {
      const spot=findStreetSpot(player.pos.x+1,player.pos.z+2,o,Math.round(player.pos.y),2);
      if(spot)p.copy(spot);
      o.turn=elapsed+1;
    }
    o.group.visible=d<44;
    if(!o.group.visible)continue;
    const a=elapsed+(legendSpecies.indexOf(id)+2)*1.3;
    let moving=false;
    const fly=airKin.has(id), swim=waterKin.has(id);
    if(swim||fly){
      const spread=swim?.47:1.25, base=o.base;
      const x=base.x+Math.sin(a*.59)*spread,z=base.z+Math.cos(a*.75)*spread;
      const h=base.y+(swim?.09*Math.sin(a*1.6):(id==='bird'?1.5:1)+.33*Math.sin(a*1.4));
      if(!(o.hold>elapsed)&&bodyClear(x,h,z,o.radius,o.tall)&&(fly||terrainHeight(world,x,z)<=2)){
        o.group.rotation.y=Math.atan2(.59*Math.cos(a*.59),-.75*Math.sin(a*.75));p.set(x,h,z);moving=true;
      }
    }else{
      if(!settleActor(o)){
        const foot=findStreetSpot(o.base.x,o.base.z,o,o.base.y);
        if(foot)p.copy(foot);else {o.group.visible=false;continue;}
      }
      const flee=id==='rabbit'&&!follow&&d<2&&(o.hold||0)<elapsed;
      const rest=d<3.25&&!flee||o.hold>elapsed||id==='golem'&&!S.legends.lessons.golem?.round;
      if(!rest){
        if(quota&&o.turn<elapsed){
          quota--;
          o.turn=elapsed+(follow?1.2:flee?1.4:4+2*rand(p.x,p.z));
          const to=follow?[player.pos.x,player.pos.z]:flee?[2*p.x-player.pos.x,2*p.z-player.pos.z]:
            [o.base.x+Math.round(Math.sin(a)*2),o.base.z+Math.round(Math.cos(a)*2)];
          o.route=streetPath(p,to,o,130);
        }
        moving=walkRoute(o,follow?3.5:flee?2.45:.72,dt);
      }
    }
    if(d<3.4)o.group.rotation.y=Math.atan2(player.pos.x-p.x,player.pos.z-p.z);
    const golem=id==='golem'&&!S.legends.lessons.golem?.round;
    o.rig.animate(golem?0:a,moving&&!golem,d<3.2||o.act>elapsed);
    if(golem)o.route=[];
    if(d<2.8&&nearObject===o&&o.act<elapsed){
      o.act=elapsed+14;creatureCall(id);
    }
  }
}
function dismountHorse(){
  if(!mountedHorse)return;
  const horse=mountedHorse;
  mountedHorse=null;
  document.body.classList.remove('in-saddle');
  $('dismount').hidden=true;
  const spot=findStreetSpot(player.pos.x+2,player.pos.z,horse,Math.round(player.pos.y),3);
  if(spot)horse.pos.copy(spot);
  horse.base.copy(horse.pos);
  movePlayer(0);updateHUD();saveGame(false);
}
function rideHorse(o){
  const start=findStreetSpot(o.pos.x,o.pos.z,{radius:o.radius,tall:2.7},Math.round(o.pos.y),4);
  if(!start){closeModal();toast('Dégage un espace pour monter.');return;}
  if(!S.legends.horse && !S.creative && !spend({apple:1})){
    toast('Prends une pomme au marché ou cherche un pommier.');closeModal();return;
  }
  S.legends.horse=true;
  if(player.flying)toggleFlight();
  mountedHorse=o;
  player.pos.copy(start);player.velY=0;player.grounded=true;
  document.body.classList.add('in-saddle');$('dismount').hidden=false;
  closeModal();movePlayer(0);updateTarget();updateHUD();saveGame(false);
}
function legendParentAnimal(id){
  const food={rabbit:'carrot',cow:'wheat',bird:'seed',fish:'seed'}[id];
  return id==='wolf'?(S.legends.wolf?'Laisser le loup se reposer':'Tendre la main au loup'):id==='horse'?(S.legends.horse?'En selle !':'Offrir 1 pomme et monter'):'Nourrir · 1 '+itemName(food).toLowerCase();
}
function meetLegend(o){
  const id=o.id, [title,,,where,action,learn]=beastBook[id];
  legendSeen(id);guideLegend=null;
  creatureCall(id);
  const animal=legendAnimals.includes(id);
  modal(title,where.toLocaleUpperCase('fr-FR'),`<div class="l-profile"><img src="${legendPortrait(id)}" alt=""><div><h3>${animal?'Rencontre':lessonTitle(id)}</h3><p>${action}</p><p>${learn}</p></div></div>
    <div class="row"><button id="doLegend" class="primary">${animal?legendParentAnimal(id):'Relever le défi →'}</button>
    <button id="beastVoice" class="secondary">Écouter</button><button id="moreBeasts" class="secondary">Bestiaire</button></div>`);
  $('beastVoice').onclick=()=>speak(action+' '+learn);
  $('moreBeasts').onclick=()=>legendAtlas(animal?'fauna':'beasts');
  $('doLegend').onclick=()=>{
    if(!animal)return startLegendLesson(id);
    if(id==='horse')return rideHorse(o);
    if(id==='wolf'){
      S.legends.wolf=!S.legends.wolf; o.turn=0;
      toast(S.legends.wolf?'Le loup marche avec toi !':'Il reste ici. Retrouve-le sur la carte.');
    }else{
      const k={rabbit:'carrot',cow:'wheat',bird:'seed',fish:'seed'}[id];
      if(!S.creative&&!spend({[k]:1})){toast('Il te faut '+itemName(k).toLowerCase()+' dans ton sac.');closeModal();return;}
      o.fed=elapsed+35;o.act=elapsed+3;o.hold=elapsed+1;S.legends.supplies++;sfx('harvest');
      toast('Merci ! Une provision pour le marché.');
    }
    closeModal();saveGame(false);updateHUD();
  };
}


// Render portraits with the same meshes as the game. One shared offscreen
// drawing buffer; cards use cached transparent PNGs, not extra WebGL contexts.
const portraitCache = new Map();
let portraitStudio;
function legendPortrait(id){
  if(portraitCache.has(id))return portraitCache.get(id);
  if(!portraitStudio){
    const studio=new THREE.Scene(), cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
    const light=new THREE.DirectionalLight(0xffefd7,2.1);light.position.set(-5,8,6);
    studio.add(light,new THREE.HemisphereLight(0xe4f7ff,0xfeb48b,2.5));
    const buffer=new THREE.WebGLRenderTarget(176,176,{colorSpace:THREE.SRGBColorSpace});
    const c=document.createElement('canvas');c.width=c.height=176;
    portraitStudio={studio,cam,buffer,c};
  }
  const {studio,cam,buffer,c}=portraitStudio;
  let group;
  if(id==='dragon'){
    if(!heroRig)heroRig=makeDragonModel();
    group=heroRig.root;
    poseDragon(heroRig,0,{hits:3});group.rotation.set(0,2.45,0);
  }else{
    group=makeLegendModel(id).group;
    group.rotation.y=-.55;
  }
  group.position.set(0,0,0);studio.add(group);group.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(group,true),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const half=Math.max(size.x,size.y+.18*size.z)*.54;
  cam.left=-half;cam.right=half;cam.bottom=-half;cam.top=half;
  cam.position.copy(center).add(new THREE.Vector3(0,5,24));cam.lookAt(center);cam.updateProjectionMatrix();
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),color=renderer.getClearColor(new THREE.Color());
  const ctx=c.getContext('2d'), data=ctx.createImageData(176,176), bytes=new Uint8Array(data.data.length);
  try{
    renderer.setRenderTarget(buffer);renderer.setClearColor(0,0);renderer.render(studio,cam);
    renderer.readRenderTargetPixels(buffer,0,0,176,176,bytes);
    for(let i=0;i<176;i++)data.data.set(bytes.subarray((175-i)*704,(176-i)*704),i*704);
    ctx.putImageData(data,0,0);
  }finally{renderer.setRenderTarget(old);renderer.setClearColor(color,alpha);studio.remove(group);}
  portraitCache.set(id,c.toDataURL());return portraitCache.get(id);
}
function legendSky(){
  if(!heroRig){heroRig=makeDragonModel();scene.add(heroRig.root);}
  const g=heroRig.root,wide=innerWidth>innerHeight*1.1,t=elapsed*.49;
  if(g.parent!==scene)scene.add(g);
  poseDragon(heroRig,elapsed,{hits:3,bank:.11*Math.cos(t)});
  const front=new THREE.Vector3();camera.getWorldDirection(front);
  const right=front.clone().cross(camera.up).normalize(),up=right.clone().cross(front).normalize();
  const distance=wide?16:Math.max(16,12*innerHeight/innerWidth);
  g.position.copy(camera.position).addScaledVector(front,distance)
    .addScaledVector(right,wide?distance*camera.aspect*(innerHeight<541?-.42:.285):0)
    .addScaledVector(up,distance*(wide?(innerHeight<541?-.14:.10):.23)+.4*Math.sin(t));
  g.rotation.set(.16,(wide?1.65:2.08)+.22*Math.sin(t),-.12+.08*Math.sin(t));
  g.scale.setScalar(wide?(innerHeight<541?.58:.76):.8);
}
function townAtlasLinks(){
  if(!$('modalBody').querySelector('.modal-content')||$('linkLegends'))return;
  const n=document.createElement('div');n.className='legend-quick';
  n.innerHTML='<button id="linkLegends">✦ Carte des légendes</button><button id="linkBestiary">Bestiaire</button><button id="linkWatch">Défendre le village</button>';
  $('modalBody').querySelector('.modal-content').prepend(n);
  $('linkLegends').onclick=()=>legendAtlas('people');
  $('linkBestiary').onclick=()=>legendAtlas('beasts');
  $('linkWatch').onclick=()=>defenseBook();
}
function leaveSaddle(){if(mountedHorse)dismountHorse();guideLegend=null;}
function legendTransit(which){
  leaveSaddle();
  if(typeof stopDefense==='function')stopDefense();
  if(which==='dragon'){
    if(ember)emberJournal();else emberIntro();
    return;
  }
  if(which==='valley'){
    if(ember)leaveEmber();
    if(!living)enterLiving();
    else livingJournal();
    return;
  }
  if(ember)leaveEmber();
  if(living)leaveLiving();
  if(which==='village')goWild(0);
  if(which==='bay')goWild(1);
}
function resolveLegend(id){
  if (id==='dragon'&&ember) return {pos:ember.dragon.position,group:ember.dragon};
  const pool=ember?emberVillage.interactive:interactive;
  const isResident=legendPeople.includes(id);
  const match=o=>isResident?o.citizen===id:o.kind==='beast'&&o.id===id;
  return pool.find(match)||livingVillage?.interactive?.find(match);
}
function aimArrival(o){
  const pos=o.pos;
  const swim=waterKin.has(o.id);
  for(const [a,b] of [[0,3],[3,0],[-3,0],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2],[0,2],[2,0],[-2,0],[0,-2],[1,2],[-1,2],[2,1],[-2,-1]]){
    const x=Math.floor(pos.x)+a+.5,z=Math.floor(pos.z)+b+.5;
    const floor=swim?world.top(x,z):walkingFloor(x,z,Math.round(pos.y));
    if(Math.hypot(pos.x-x,pos.z-z)>3.23||!floor||floor<2||Math.abs(floor-pos.y)>2.9||collision(x,floor,z))continue;
    const aim=pos.clone();aim.y+=o.nameHeight*.68;
    const origin=new THREE.Vector3(x,floor+1.62,z),v=aim.sub(origin);
    if(!clearSight(origin,v))continue;
    if(interactive.some(i=>i!==o&&i.group?.visible&&i.pos&&Math.hypot(i.pos.x-x,i.pos.z-z)<.59))continue;
    player.pos.set(x,floor,z);player.grounded=true;player.velY=0;
    player.yaw=Math.atan2(-v.x,-v.z);player.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z));
    o.hold=elapsed+7;o.group.visible=true;o.group.rotation.y=player.yaw;
    S.builder.active=false;S.builder.project=-1;clearBuildPreview();stopInput();
    movePlayer(0);streamTerrain(true);
    for(const key of [...world.dirty]){
      const [cx,cz]=key.split(',').map(Number);
      if(Math.hypot(cx-Math.floor(x/16),cz-Math.floor(z/16))<1.6){
        rebuildChunk(cx,cz);world.dirty.delete(key);
      }
    }
    $('toasts').replaceChildren();closeModal();camera.updateMatrixWorld();updateHUD();updateTarget();saveGame(false);return true;
  }
  return false;
}
function visitLegend(id){
  if(id==='dragon'){legendTransit('dragon');return;}
  leaveSaddle();stopDefense();
  if(ember)leaveEmber();
  const here=resolveLegend(id);
  if(!here&&valleyNames.includes(id))enterLiving();
  else if(living&&!interactive.includes(here))leaveLiving();
  const o=resolveLegend(id);
  if(o){
    S.voyageGuide=false;guideLegend=id;
    if(aimArrival(o))return;
    if(wildArrive(Math.floor(o.pos.x),Math.round(o.pos.y),Math.floor(o.pos.z)+3))return;
  }
  modal('Le chemin est bloqué','AUTRE PASSAGE','<p>Tu peux dégager le chemin en jeu ou retrouver la mission depuis le carnet.</p><button class="primary" id="byBook">Ouvrir la mission</button>');
  $('byBook').onclick=()=>stories[id]?requestResident(id):legendSpecies.includes(id)?startLegendLesson(id):legendAtlas('fauna');
}
function legendStatus(n,distance){
  if(typeof defenseStatus==='function'&&siege)return defenseStatus();
  const o=guideLegend?resolveLegend(guideLegend):null;
  if(!o||!interactive.includes(o)||S.builder.active||livingFocus||restorationMode||S.voyageGuide)return null;
  const d=Math.hypot(o.pos.x-player.pos.x,o.pos.z-player.pos.z);
  if(d>18){guideLegend=null;return null;}
  $('trackedName').textContent=o.name;
  $('trackedText').textContent=o.citizen?stories[o.citizen][1]:beastBook[o.id][3];
  $('waypointText').textContent=d<3.3?'Touche la main pour interagir.':Math.round(d)+' m';
  return {x:Math.floor(o.pos.x),z:Math.floor(o.pos.z),name:o.name};
}
function starCount(){return legendSpecies.filter(id=>S.legends.lessons[id]?.round).length;}
function startLegendLesson(id,friend){
  const s=S.legends;
  const first=!s.lessons[id]?.round;
  const earned=friend&&!s.quests.includes(friend);
  const total=starCount()+Number(first),bonus=total===15&&!s.chapters.includes('festival');
  legendLesson(id,()=>{
    updateHUD();sfx('success');
    const next=legendSpecies.find(k=>!s.lessons[k]?.round);
    modal(bonus?'La fête des deux villages':friend?stories[friend][0]+' te remercie':beastBook[id][0],
      'LE RÉVEIL DES LÉGENDES · '+total+' / 15',
      `<div class="l-banner"><b>${bonus?'Les quinze étoiles brillent de nouveau !':friend?stories[friend][5]:beastBook[id][5]}</b>
      <p>${first?'Une étoile s’allume sur la carte. + 1 pièce. ':''}${earned?'+ 2 pièces pour ton aide. ':''}${id==='golem'?'Le golem protège le village pendant les veillées.':''}${bonus?'La fête commence au marché. Tu gagnes trois cristaux et cinq émeraudes.':''}</p></div>
      <div class="row"><button id="lContinue" class="primary">${bonus?"Rejoindre la fête":"Reprendre le jeu"}</button><button id="lNext" class="secondary">${next?'Trouver '+beastBook[next][0]:'Revoir les missions'}</button><button class="secondary" id="lReturnBook">Carte</button></div>`);
    $('lContinue').onclick=bonus?celebrateMarket:closeModal;
    $('lNext').onclick=()=>next?visitLegend(next):legendAtlas('missions');
    $('lReturnBook').onclick=()=>legendAtlas('beasts');
  },()=>friend?requestResident(friend):legendAtlas('missions'),()=>{
    if(earned){s.quests.push(friend);s.coins+=2;}
    if(first){S.xp+=12;s.coins+=1;}
    if(id==='golem')summonGolem();
    if(bonus){s.chapters.push('festival');give({crystal:3,emerald:5});}
    if(!S.journal.includes('legend:'+id))S.journal.push('legend:'+id);
    S.notes['legend:'+id]=beastBook[id][5];
  });
}
const mapFilters={people:'Habitants',beasts:'Bestiaire',fauna:'Animaux',missions:'Missions',shops:'Commerces',materials:'Ressources'};
const guidePlaces={
  school:['École de Yara',27,41,()=>visitLegend('yara'),'Langues et logique'],
  forge:['Forge de Borin',41,52,()=>visitLegend('borin'),'Outils et gardien'],
  shop:['Marché d’Oscar',42,40,()=>townShop(),'Acheter et livrer'],
  stable:['Écurie de Dune',25,65,()=>visitLegend('horse'),'Monter à cheval'],
  depot:['Entrepôt de Sami',14,61,()=>visitLegend('sami'),'Port de la vallée'],
  stone:['Carrière de Tess',3,49,()=>visitLegend('tess'),'Ardoise et calcaire'],
  mine:['Mine du village',15,30,()=>legendResource(15,4,32),'Fer et cristaux bruts'],
  copper:['Galerie du cuivre',22,100,()=>{legendTransit('bay');goWild(2);},'Cuivre et charbon'],
  orchard:['Verger de Noé',67,38,()=>visitLegend('noe'),'Bois et pommes'],
  grain:['Champs de Lila',28,51,()=>visitLegend('lila'),'Graines et blé'],
  metal:['Four du camp',33,96,()=>legendTransit('bay'),'Transformer les minerais']
};
function legendResource(x,y,z){legendTransit('village');wildArrive(x,y,z);}
function legendAtlas(filter='beasts'){
  if(!playing)beginPlay();
  const s=S.legends,mission=filter==='missions',people=filter==='people',animal=filter==='fauna',beasts=filter==='beasts';
  const review=legendSpecies.filter(id=>S.practice['legend:'+id]?.next<=Date.now());
  const labels=people?legendPeople:animal?legendAnimals:beasts||mission?legendSpecies:Object.keys(guidePlaces).slice(...(filter==='shops'?[0,5]:[5]));
  const stars=starCount();
  const count=people?s.friends.length:mission?stars:labels.filter(k=>s.seen.includes(k)).length;
  const story=stars===15?'Les quinze étoiles sont allumées. Fais découvrir les légendes à tous les habitants.':!s.lessons.golem?.round?'Les étoiles du village ont disparu. Commence chez Borin ou assemble le golem pour protéger les maisons.':!s.defenses?'Ton gardien est réveillé. Lance une veillée quand tu es prêt.':'Les villages se sont alliés. Trouve les étoiles et libère Auralis sur les îles.';
  const rows=labels.map((id,i)=>{
    const task=s.lessons[id],o=resolveLegend(id), seen=s.seen.includes(id);
    const name=people?stories[id][0]:beastBook[id]?beastBook[id][0]:guidePlaces[id][0];
    const desc=people?stories[id][1]:mission?lessonTitle(id):beastBook[id]?beastBook[id][3]:guidePlaces[id][4];
    const badge=people?s.quests.includes(id)?'★':s.friends.includes(id)?'✓':'':review.includes(id)?'↻':task?.round?'★':seen?'✓':'';
    const portrait=beastBook[id]?`<img data-portrait="${id}" alt="" class="${!seen&&!mission?'l-shade':''}">`:'';
    const idx=String(i+1).padStart(2,'0');
    return `<button data-entry="${id}" class="l-entry"><small>${idx}</small>${portrait}<span><b>${name}</b><em>${desc}</em></span><i>${badge||'›'}</i></button>`;
  }).join('');
  modal('L’atlas des légendes','LES DEUX VILLAGES · '+countFr(stars,'ÉTOILE','ÉTOILES')+' SUR 15',
   `<div class="l-atlas"><div class="l-tabs">${Object.entries(mapFilters).map(([id,title])=>`<button aria-pressed="${filter===id}" data-filter="${id}">${title}</button>`).join('')}</div>
    <div class="l-body"><div><div class="l-plot"><canvas id="legendMap" width="640" height="432" aria-label="Le village, la baie, la vallée et les îles"></canvas></div>
    <div class="l-travel"><button data-land="village">Astéria</button><button data-land="valley">La vallée</button><button data-land="bay">La baie</button><button data-land="dragon">Le dragon</button></div>
    <div class="l-banner ${mission?'':'l-wide'}"><b>Le réveil des légendes</b><p>${story}</p></div>
    <div class="legend-quick"><button id="localChart">Carte locale</button><button id="lWatch">Défendre le village</button></div></div>
    <div class="l-results"><h3>${mapFilters[filter]} ${people||mission||beasts||animal?count+' / '+labels.length:''}</h3>
    <p>${mission?'Choisis un défi. ↻ indique une notion à revoir.':people?'Touche un prénom pour suivre sa mission.':beasts||animal?'Touche un portrait pour découvrir son habitat.':'Choisis une étape pour t’y rendre.'}</p>
    <div class="l-list">${rows}</div></div></div></div>`);
  const select=id=>{
    if(people)return residentCard(id);
    if(mission)return startLegendLesson(id);
    if(guidePlaces[id])return guidePlaces[id][3]();
    return beastCard(id);
  };
  document.querySelectorAll('[data-entry]').forEach(b=>b.onclick=()=>select(b.dataset.entry));
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>legendAtlas(b.dataset.filter));
  document.querySelectorAll('[data-land]').forEach(b=>b.onclick=()=>legendTransit(b.dataset.land));
  $('localChart').onclick=showMap;$('lWatch').onclick=()=>defenseBook();
  drawLegendMap(labels,select);
  const token=modalToken, images=Array.from(document.querySelectorAll('[data-portrait]'));
  function paint(){
    if(token!==modalToken||!images.length)return;
    const img=images.shift();
    img.src=legendPortrait(img.dataset.portrait);
    if(images.length)requestAnimationFrame(paint);
  }
  if(images.length)requestAnimationFrame(paint);
}
function residentCard(id){
  const [name,role,task,story,goal,thanks]=stories[id];
  const s=S.legends,done=s.quests.includes(id);
  const where=valleyNames.includes(id)?'Vallée des inventeurs':id==='ilda'||id==='baya'?'Baie des lucioles':id==='mina'||id==='eloi'||id==='aina'?'Deux rives':'Astéria';
  modal(name,role.toUpperCase()+' · '+where.toUpperCase(),`<div class="l-banner"><b>${beastBook[task][0]}</b><p>${done?thanks:story+' '+goal}</p></div>
    <div class="row"><button class="primary" id="findPerson">Rejoindre ${name}</button><button class="secondary" id="missionPerson">Mission personnelle</button><button class="secondary" id="backPerson">Habitants</button></div>`);
  $('findPerson').onclick=()=>visitLegend(id);
  $('missionPerson').onclick=()=>requestResident(id);
  $('backPerson').onclick=()=>legendAtlas('people');
}
function beastCard(id){
  const [name,,,where,clue,info]=beastBook[id], seen=S.legends.seen.includes(id);
  modal(name,where.toUpperCase(),`<div class="l-profile"><img class="${seen?'':'l-shade'}" src="${legendPortrait(id)}" alt=""><div><h3>${seen?'Dans ton carnet':'Sur sa piste'}</h3><p>${clue}</p>${seen?'<p>'+info+'</p>':''}</div></div>
   <div class="row"><button id="findCreature" class="primary">${id==='dragon'?'Vers le portail':'Rejoindre la créature'} →</button>
    ${legendSpecies.includes(id)?'<button id="beastLesson" class="secondary">Défi de la légende</button>':''}<button id="backCreature" class="secondary">Retour</button></div>`);
  $('findCreature').onclick=()=>visitLegend(id);
  if($('beastLesson'))$('beastLesson').onclick=()=>startLegendLesson(id);
  $('backCreature').onclick=()=>legendAtlas(legendAnimals.includes(id)?'fauna':'beasts');
}


// Cartographic overview. The bay shares coordinates with the village.
// The valley and the islands are distinct worlds, each with a separate inset.
// An unloaded world has no actors. Its pins use the same arrival cells as
// the authored village, then follow each live resident as the clock advances.
const valleyArrivals={mila:[33,50],sami:[14,61],june:[14,18],ada:[62,18],tao:[63,61]};
function drawLegendMap(labels,select){
  const c=$('legendMap'),g=c.getContext('2d'),pins=[];
  const project=(x,z,realm)=>realm==='isles'?[435+x*2.15,244+z*2.1]:
    realm==='valley'?[435+x*2.15,24+z*2.1]:[24+x*4.68,27+z*3.23];
  const view=ember?'isles':living?'valley':'main';
  g.fillStyle='#275864';g.fillRect(0,0,640,432);
  for(let i=0;i<220;i++){
    g.fillStyle=i%2?'#356472':'#39717b';g.fillRect(rand(i,5)*638,rand(i,18)*430,10,2);
  }
  for(const [realm,w,h] of [['main',82,120],['valley',80,80],['isles',80,80]]){
    const [ox,oz]=project(0,0,realm),[ex,ez]=project(w,h,realm);
    for(let x=0;x<w;x+=2)for(let z=0;z<h;z+=2){
      let color='';
      if(realm==='main'){
        const data=(ember?emberVillage.world:living?livingVillage.world:world);
        const ht=z<80&&x<80?data.heights[x+80*z]:wildColumn(x,z,S.wilds.seed).h;
        if(ht>2)color=ht>=9?'#d9d4b8':x>=54&&z<84?'#e1bd7c':z<21?'#bed5bb':x<23?'#56876d':z<80?'#83ae72':'#9bbe7e';
        if(ht>2&&rand(x,z)>.85)color=x<23?'#40705a':'#739c64';
        if(x===34&&z>=16&&z<=98||z===44&&x>=22&&x<47)color='#e4cf91';
      }else if(realm==='valley')color=x<20&&z>62?'':x>55&&z>46?'#b5855a':x<29&&z<30?'#487763':'#a0b96f';
      else if(Math.hypot((x-40)*1.44,z-40)<37)color=rand(x,z)<.18?'#c06d54':'#87576a';
      if(color){g.fillStyle=color;g.fillRect(ox+(ex-ox)*x/w,oz+(ez-oz)*z/h,Math.ceil(2*(ex-ox)/w+.5),Math.ceil(2*(ez-oz)/h+.5));}
    }
    const label=realm==='main'?'Astéria':realm==='valley'?'Vallée':'Îles de braise';
    g.textAlign='left';g.font='800 21px system-ui';g.fillStyle='#fff4c9';
    g.fillText(label,ox,oz-4);
  }
  g.fillStyle='#183f44';g.fillRect(38,279,92,32);
  g.fillStyle='#fff4c9';g.fillText('La baie',44,302);g.fillText('N ↑',359,23);
  function pin(id,i,x,z,realm){
    const [a,b]=project(x,z,realm);let px=a,py=b;
    for(let k=1;k<120&&pins.some(m=>Math.hypot(m.x-px,m.y-py)<31);k++){
      px=Math.max(16,Math.min(624,a+Math.cos(k*2.4)*14*Math.sqrt(k)));
      py=Math.max(23,Math.min(414,b+Math.sin(k*2.4)*14*Math.sqrt(k)));
    }
    const active=S.legends.seen.includes(id)||S.legends.friends.includes(id)||S.legends.lessons[id]?.round;
    g.strokeStyle='#23433b';g.lineWidth=2;g.beginPath();g.moveTo(a,b);g.lineTo(px,py);g.stroke();
    g.beginPath();g.arc(px,py,15,0,2*Math.PI);g.fillStyle=active?'#ffe08c':'#183f44';g.fill();
    g.strokeStyle='#f9e6aa';g.stroke();g.font='800 17px system-ui';g.textAlign='center';g.fillStyle=active?'#173840':'#fff4c9';
    g.fillText(i+1,px,py+6);
    if(S.legends.lessons[id]?.round||S.legends.quests.includes(id)){
      g.font='900 22px system-ui';g.fillStyle='#ffde71';g.strokeStyle='#624437';g.lineWidth=3;
      g.strokeText('★',px+12,py-5);g.fillText('★',px+12,py-5);
    }
    pins.push({id,x:px,y:py});
  }
  labels.forEach((id,i)=>{
    const o=resolveLegend(id);
    const realm=id==='dragon'?'isles':valleyNames.includes(id)||id==='depot'||living&&interactive.includes(o)?'valley':'main';
    const dest=o?[o.pos.x,o.pos.z]:valleyArrivals[id]||beastBook[id]?.slice(1,3)||guidePlaces[id]?.slice(1,3);
    if(dest)pin(id,i,...dest,realm);
  });
  c.dataset.markers=pins.length;
  const [a,b]=project(player.pos.x,player.pos.z,view);
  if((view!=='main'||wildCore(player.pos.x,player.pos.z)||player.pos.z<120&&player.pos.z>0&&player.pos.x<81&&player.pos.x>0)){
    g.save();g.translate(a,b);g.rotate(-player.yaw);
    g.fillStyle='#ff8958';g.strokeStyle='white';g.lineWidth=2;g.beginPath();
    g.moveTo(0,-14);g.lineTo(9,8);g.lineTo(0,4);g.lineTo(-9,8);g.closePath();g.fill();g.stroke();g.restore();
  }
  c.onclick=e=>{
    const rect=c.getBoundingClientRect(),x=(e.clientX-rect.left)*640/rect.width,y=(e.clientY-rect.top)*432/rect.height;
    const dist=o=>Math.hypot(x-o.x,y-o.y);
    const chosen=pins.sort((a,b)=>dist(a)-dist(b))[0];
    if(chosen&&dist(chosen)<30)select(chosen.id);
  };
}
function legendStep(dt){
  if(ember)return;
  tickResidents(dt);tickBeasts(dt);marketStars();
  if(typeof tickDefense==='function')tickDefense(dt);
  const chalk=world.lessonBoard;
  if(chalk)chalk.group.visible=world.solid(...chalk.anchor)&&!world.solid(chalk.anchor[0],6,chalk.anchor[2]+1);
}
function tickSaddle(){
  if(!mountedHorse)return;
  const h=mountedHorse;
  h.pos.copy(player.pos);h.group.rotation.y=player.yaw+Math.PI;
  camera.position.y=player.pos.y+2.35;hand.visible=false;
  $('dismount').hidden=false;
}
function legendControls(){
  $('titleVillage').onclick=()=>{beginPlay();legendTransit('village');};
  $('titleSchool').onclick=()=>legendAtlas('missions');
  $('titleBook').onclick=()=>legendAtlas();
  $('titleDefense').onclick=()=>{beginPlay();defenseBook();};
  $('minimap').setAttribute('role','button');
  $('minimap').setAttribute('aria-label','Atlas et bestiaire');
  $('minimap').tabIndex=0;
  $('minimap').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();legendAtlas();}};
  $('minimap').onclick=()=>legendAtlas();
  $('dismount').onclick=dismountHorse;
  $('atlasButton').onclick=showMap;
  const btn=$('playButton');
  btn.hidden=!hasSavedWorld;
  if(!hasSavedWorld){
    // Retain the established play control for first-time keyboard and touch users.
    btn.hidden=false;
    btn.textContent='Village d’Astéria';
    $('titleVillage').hidden=true;
    btn.classList.add('origin-choice');
  }
  $('titleLiving').textContent='Vallée des inventeurs';
  $('titleLiving').classList.add('origin-choice');
  $('titleVillage').classList.add('origin-choice');
  $('titleWild').textContent='Terres sauvages';
}
