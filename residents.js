// A mission pairs a villager with a habitat. Identical names in two scenes
// share friendships and tasks. A story remains available after the local quest.
const stories = {
  lila:['Lila','Botaniste','turtle','Quand j’étais petite, mon jardin est devenu un refuge pour les abeilles.','Protège les repas de la tortue. Je préparerai des graines pour Noé.','Les jeunes pousses attirent déjà des papillons.'],
  borin:['Borin','Forgeron','golem','Mon grand-père a dessiné un géant dans son carnet. Il manque la moitié du plan.','Construis le gardien en miroir. Il protégera les deux villages.','J’entends le pas du géant, même au fond de la forge !'],
  nora:['Nora','Cartographe','wisp','J’ai traversé la brume avant que le pont existe. Une lumière me suivait.','Retrouve le chemin du rôdeur pour que les voyageurs arrivent au marché.','Ton chemin figure sur ma nouvelle carte.'],
  soren:['Soren','Archéologue','mole','Ada et moi cherchons les traces du premier village dans la roche.','Examine les couches de la galerie avec la taupe.','Chaque objet a retrouvé sa place dans notre histoire.'],
  selene:['Sélène','Astronome','ray','J’adore observer les étoiles. Un soir, j’en ai vu sous la mer !','Étudie la lumière de la raie pour éclairer le mystère.','Quelle découverte ! La mer aussi a ses lumières.'],
  atlas:['Atlas','Gardien du portail','dragon','Je gardais les îles avec Auralis avant que les entraves ne se referment.','Apprends à guider le dragon en anglais pour l’aider à retrouver sa route.','Le dragon reconnaît tes appels.'],
  zoe:['Zoé','Mécanicienne','phoenix','Le moulin de ma famille a toujours distribué de l’eau au jardin de Lila.','Découvre comment le phénix résiste à la chaleur.','La roue tourne et la forge a de l’eau fraîche.'],
  elio:['Élio','Charpentier','spider','Mes poutres ont sauvé le toit de l’école pendant la dernière tempête.','Observe les formes de la toile pour renforcer la charpente.','Mes fermes de toit sont prêtes pour la prochaine tempête.'],
  tess:['Tess','Tailleuse de pierre','golem','J’ai découvert l’ardoise bleue que Borin utilise dans son atelier.','Assemble les pièces du golem pour vérifier ma taille de pierre.','Toutes les pièces sont à la bonne taille !'],
  noe:['Noé','Jardinier','witch','Je voyage du verger à la serre avec des sachets de graines de Lila.','Aide la sorcière à mesurer les doses de sa potion.','Maintenant je sais mesurer le mélange pour mes semis.'],
  mina:['Mina','Architecte','skeleton','La réserve du hameau est mon premier bâtiment. Je tiens à la protéger.','Teste des barrières sur le trajet des flèches.','Je peux abriter les voyageurs derrière le mur.'],
  eloi:['Éloi','Couvreur','slime','Depuis l’orage, j’assemble des tuiles en suivant les couleurs de la mousse.','Repère la suite des bonds du lutin et complète mon motif.','Mon toit a le rythme des bois.'],
  aina:['Aïna','Gardienne du fanal','seahorse','Ilda m’envoie des signaux depuis la baie. Je les apprends par cœur.','Mémorise le passage de l’hippocampe pour décoder son signal.','Les deux rives se comprennent de nouveau.'],
  ilda:['Ilda','Capitaine du phare','ray','Un banc de raies m’a guidée quand mon phare est tombé en panne.','Étudie la lumière des animaux marins.','Aïna peut distinguer le phare des lueurs du large.'],
  mila:['Mila','Cheffe de chantier','zombie','J’ai dormi sous la tente avant de bâtir cette vallée. Il nous faut un chemin sûr.','Sécurise le trajet vers les maisons en plaçant les lumières.','Les familles peuvent rentrer du port.'],
  sami:['Sami','Intendant du port','brigand','Oscar et moi échangeons le blé du port contre du bois.','Compte les pièces pour vérifier le prix du chargement.','Le compte est bon. Le bateau peut partir !'],
  june:['June','Guide bilingue','dragon','À mon arrivée, je ne savais dire que « hello ». Depuis, je guide tous les voyageurs.','Écoute les mots anglais du vol et indique la bonne direction.','Great job ! Tu peux me guider à ton tour.'],
  ada:['Ada','Paléontologue','mole','Une empreinte trouvée par Soren m’a donné envie de fouiller la vallée.','Replace les trouvailles de la taupe dans le bon ordre.','La roche raconte maintenant son histoire.'],
  tao:['Tao','Volcanologue','phoenix','Le premier phénix est né ici, près du cratère. Je veille sur son nid.','Découvre les secrets de la chaleur avec le phénix.','La température du nid est stable.'],
  yara:['Yara','Institutrice','watcher','Malo a trouvé une lettre devant l’école. La pluie a effacé des mots.','Remets la phrase en ordre pour prévenir les gardiens.','Les enfants lisent ton message à voix haute.'],
  malo:['Malo','Écolier explorateur','wisp','Un petit rôdeur a emporté ma boussole. Heureusement, j’ai dessiné le trajet !','Suis les indices sur la carte pour me guider.','Demain, j’emmène Inès sur ce sentier.'],
  ines:['Inès','Apprentie inventrice','skeleton','J’ai inventé une cible pour entraîner les gardiens sans blesser personne.','Repère le trajet de la flèche et protège la cible.','Je montrerai ton astuce à Borin.'],
  oscar:['Oscar','Marchand','brigand','Mon premier étal était une simple caisse prêtée par Sami.','Vérifie la monnaie du marché avant le départ des brigands.','La boutique peut préparer une nouvelle livraison.'],
  dune:['Dune','Éleveuse','slime','Les poulains s’entraînent à sauter en suivant un lutin de la prairie.','Trouve la règle de ses bonds pour préparer le parcours.','Les chevaux ont appris un nouveau pas.'],
  baya:['Baya','Naturaliste','turtle','Je suis venue étudier les tortues. Près du phare, j’en ai vu une en difficulté.','Aide la tortue à retrouver une mer sans déchets.','Les petites tortues retrouvent le chemin de la mer.']
};
const residentAnchors={
  yara:[27,41,0x327e83,0x964f43],malo:[31,44,0xd19340,0x338c8b],
  ines:[37,50,0x6474a3,0xe29e47],oscar:[42,40,0xa94e48,0x574644],
  dune:[25,63,0x4c8163,0xbe7938],baya:[50,108,0x33849a,0xe8c75e]
};
// Older saves may have no room for one or more building sites or the hamlet.
const residentFallbacks={
  elio:[32,56,0xb66b46,0x453c43],tess:[40,46,0x7189a5,0xd6b56e],
  noe:[24,51,0x7a9d57,0xdfb96a],mina:[36,40,0x457f91,0xd4bd85],
  eloi:[30,54,0xb67a4e,0xd4bd85],aina:[41,44,0x6977ac,0xd4bd85]
};
const valleyNames=['mila','sami','june','ada','tao'];
function residentId(actor){
  const first=actor.name?.split(' · ')[0];
  return first && legendPeople.find(k=>stories[k][0]===first);
}
function activeResident(id){
  return interactive.find(o=>o.citizen===id);
}
function townPhase(){
  const h=((S.time+180)%720)/30;
  return h<6||h>=19?'soir':h<12?'matin':h<15?'marché':'atelier';
}
function residentTarget(o,phase) {
  const i=legendPeople.indexOf(o.citizen), [x,z]=o.base;
  if (phase==='soir' && !living && x>=22 && x<=46 && z>30 && z<69) {
    const [hx,hz]=[[25,58],[27,58],[28,41],[39,53],[42,52],[41,53],[26,41],[25,40],[43,53],[28,39],[27,40],[28,57]][i%12];
    return [hx,hz];
  }
  if(phase==='marché'){
    if(living) return [32+i%6,36+i%3];
    if(z>80) return [30+i%6,97];
    if(x>=22&&x<48&&z>27&&z<69) return [37+i%7,42+Math.floor(i/7)];
    if(x<22&&z>50)return [14+i%3,73];
  }
  if(phase==='atelier') return [x+(i%2?2:-2),z+1];
  if(phase==='soir')return [x+1,z-2];
  return [x,z];
}
// Finite A* on actual supporting cells. Terrain height can be different on each
// side of a doorway. Only loaded, local destinations enter the search.
function walkingFloor(x,z,y,r=.29,height=2) {
  const a=Math.floor(x),b=Math.floor(z);
  if(!world.inBounds(a,1,b))return null;
  for(const h of [y,y+1,y-1]){
    if(h<2||h+height>=VH||!world.solid(a,h-1,b)||BLOCKS[world.get(a,h-1,b)]?.shape)continue;
    if(h<4&&terrainHeight(world,a,b)<3)continue;
    if(!bodyClear(x,h,z,r,height))continue;
    return h;
  }
  return null;
}
function bodyClear(x,y,z,r,h) {
  if(sceneryCollision(x,y,z)||livingCollision(x,y,z))return false;
  for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++)
    for(let b=Math.floor(z-r);b<=Math.floor(z+r);b++){
      if(!world.inBounds(a,1,b))return false;
      for(let j=Math.floor(y+.01);j<y+h-.01;j++)
        if(world.solid(a,j,b))return false;
    }
  return true;
}
function streetPath(pos,goal,body={},limit=480,blocked=()=>false){
  const r=body.radius||.29,h=body.tall||2;
  const [tx,tz]=goal.map(Math.floor), from=[Math.floor(pos.x),Math.round(pos.y),Math.floor(pos.z)];
  const score=(a,b)=>Math.abs(a-tx)+Math.abs(b-tz);
  const start={p:from,d:0,f:score(from[0],from[2])};
  let best=start;
  const open=[start],known=new Set([from.join('/')]);
  while(open.length&&known.size<limit) {
    let pick=0;
    for(let i=1;i<open.length;i++) if(open[i].f<open[pick].f)pick=i;
    const cur=open.splice(pick,1)[0], [x,y,z]=cur.p;
    if(score(x,z)<score(best.p[0],best.p[2])) best=cur;
    if (x===tx&&z===tz)break;
    for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
      const k=a+'/'+b;
      if(known.has(k)||blocked(a,b))continue;
      const floor=walkingFloor(a+.5,b+.5,y,r,h);
      if(floor===null||floor!==y&&!bodyClear(x+.5,Math.max(floor,y),z+.5,r,h))continue;
      known.add(k);
      open.push({p:[a,floor,b],prev:cur,d:cur.d+1,f:cur.d+1+score(a,b)*1.12});
    }
  }
  const route=[];
  for(let node=best;node.prev;node=node.prev)route.push([node.p[0]+.5,node.p[1],node.p[2]+.5]);
  return route.reverse();
}
function walkRoute(o,speed,dt){
  if(!o.route?.length)return false;
  const [x,h,z]=o.route[0], p=o.pos;
  const d=Math.hypot(x-p.x,z-p.z), a=Math.atan2(x-p.x,z-p.z);
  const s=Math.min(speed*dt,d), nx=p.x+s*Math.sin(a),nz=p.z+s*Math.cos(a);
  const y=walkingFloor(nx,nz,p.y,o.radius,o.tall);
  if(y===null || Math.abs(y-h)>1){o.route=[];return false;}
  p.set(nx,y,nz);
  o.group.rotation.y=a;
  if (d<=s+.001)o.route.shift();
  return true;
}
function settleActor(o){
  const {x,y,z}=o.pos;
  const floor=walkingFloor(x,z,y,o.radius,o.tall);
  if(floor!==null){o.pos.y=floor;return true;}
  for(let h=y-2;h>=2;h--){
    if(!bodyClear(x,h,z,o.radius,o.tall))break;
    if(world.solid(Math.floor(x),h-1,Math.floor(z))){o.pos.y=h;return true;}
  }
  return false;
}
function initResidents(){
  for(const [id,[x,z,coat,hat]] of Object.entries(residentAnchors)){
    if (living && ['baya','ines','malo'].includes(id))continue;
    const [a,b]=living?({yara:[23,33],oscar:[33,38],dune:[20,48]})[id]:[x,z];
    const o=humanoid({id,name:stories[id][0],x:a,z:b,coat,hat});
    Object.assign(o,{kind:'resident',label:'Parler à '+o.name});
    if(['malo','ines'].includes(id)) {o.group.scale.setScalar(.79);o.nameHeight=1.79;}
    const g=o.group;
    if(['yara','baya'].includes(id)){
      for(const side of [-1,1]){
        meshBox(g,side*.12,1.73,.269,.18,.018,.02,0xffdb94);
        meshBox(g,side*.25,1.41,-.09,.12,.46,.32,0x56352a);
      }
    }
    if(['dune','oscar'].includes(id))meshBox(g,0,1.94,0,.8,.07,.84,hat);
    if(id==='ines')meshBox(g,.16,2.1,0,.13,.22,.11,0x9fe5da);
    if(id==='malo'||id==='yara')meshBox(g,.29,.93,.238,.32,.38,.1,0x2d6177);
    if(living)batchRigidParts(g,[...o.arms,...o.legs]);
  }
  if(!living){
    const present=new Set(interactive.map(residentId));
    const occupied=(x,z)=>interactive.some(o=>o.pos&&Math.hypot(o.pos.x-x-.5,o.pos.z-z-.5)<1.5);
    for(const [id,[x,z,coat,hat]] of Object.entries(residentFallbacks)){
      if(present.has(id))continue;
      const spot=findStreetSpot(x,z,{},null,48,occupied);
      if(!spot)continue;
      const o=humanoid({id,name:stories[id][0],x:Math.floor(spot.x),z:Math.floor(spot.z),coat,hat});
      o.pos.copy(spot);
      Object.assign(o,{kind:'resident',label:'Parler à '+o.name});
    }
  }
  for(const o of interactive){
    const id=residentId(o);
    if(!id)continue;
    o.citizen=id;
    o.base=[Math.floor(o.pos.x),Math.floor(o.pos.z)];
    o.tall=id==='atlas'?2.9:o.group.scale.y*2;
    o.radius=.27*o.group.scale.x;
    o.nextRoute=0;
  }
}
function tickResidents(dt){
  const phase=world.festivalUntil>elapsed?'marché':townPhase();
  // Stagger searches so a change of time never triggers 25 routes in one frame.
  let quota=1;
  for (const o of interactive){
    if(!o.citizen||o.mobile)continue;
    const d=o.pos.distanceToSquared(player.pos);
    if(d>57*57){o.group.visible=false;continue;}
    o.group.visible=true;
    if(!bodyClear(o.pos.x,o.pos.y,o.pos.z,o.radius,o.tall) || !world.solid(Math.floor(o.pos.x),o.pos.y-1,Math.floor(o.pos.z))){
      if(!settleActor(o)){
        const spot=findStreetSpot(...o.base,o);
        if(spot)o.pos.copy(spot);else {o.group.visible=false;continue;}
      }
    }
    let moving=false;
    const wait=d<12.5 || o.hold>elapsed || (o.citizen==='zoe'&&S.mill.stage===0&&!S.millDismissed);
    if(wait)o.group.rotation.y=Math.atan2(player.pos.x-o.pos.x,player.pos.z-o.pos.z);
    else {
      if(quota && (o.phase!==phase || o.nextRoute<elapsed)){
        quota--;
        o.phase=phase;
        o.nextRoute=elapsed+12+legendPeople.indexOf(o.citizen)*.31;
        o.route=streetPath(o.pos,residentTarget(o,phase),o);
      }
      moving=walkRoute(o,1.35,dt);
      if(!moving&&o.route?.length===0)o.group.rotation.y=Math.atan2(player.pos.x-o.pos.x,player.pos.z-o.pos.z);
    }
    o.legs?.forEach((m,i)=>m.rotation.x=moving?Math.sin(elapsed*8+i*Math.PI)*.38:0);
    o.arms?.forEach((m,i)=>m.rotation.x=moving?-Math.sin(elapsed*8+i*Math.PI)*.25:Math.sin(elapsed*2+i)*.04);
  }
  const s=S.legends;
  const delta=S.stats.harvest-s.lastHarvest;
  if(delta>0)s.supplies=Math.min(999,s.supplies+delta);
  s.lastHarvest=S.stats.harvest;
}
function findStreetSpot(x,z,body={},prefer=null,range=7,blocked=null){
  for(let d=0;d<=range;d++)for(let dx=-d;dx<=d;dx++)for(let dz=-d;dz<=d;dz++){
    if(Math.max(Math.abs(dx),Math.abs(dz))!==d)continue;
    const a=Math.floor(x+dx), b=Math.floor(z+dz);
    if(!world.inBounds(a,1,b))continue;
    const h=prefer??(terrainHeight(world,a,b)+1);
    const y=walkingFloor(a+.5,b+.5,h,body.radius,body.tall);
    if(y!==null&&y>=3&&!blocked?.(a,b))return new THREE.Vector3(a+.5,y,b+.5);
  }
}


// Constructed with the same editable voxels as the landscape. Never overwrite
// existing work, including air left by an excavation on an earlier save.
function legendBuildings(){
  const edits=living?S.living.edits:S.edits;
  function site(x,z,w,d,build){
    for(let i=x;i<x+w;i++)for(let j=z;j<z+d;j++){
      if(!world.solid(i,4,j))return;
      for(let y=5;y<12;y++) if(world.solid(i,y,j)&&!Object.hasOwn(edits,world.index(i,y,j)))return;
    }
    const add=(a,h,b,k)=>{
      const x1=x+a, y1=h+5, z1=z+b;
      if(!Object.hasOwn(edits,world.index(x1,y1,z1)))world.set(x1,y1,z1,k);
    };
    build(add);
  }
  const school=(add)=>{
    for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      const side=i===0||i===6, end=j===0||j===5;
      if((side||end)&&!(j===5&&i===3))for(let h=0;h<3;h++)
        add(i,h,j,side&&end?4:h===1?16:7);
      add(i,3,j,17);
      if(i>0&&i<6)add(i,4,j,17);
      if(i>1&&i<5)add(i,5,j,17);
    }
    add(1,0,1,12);add(5,0,1,14);add(3,6,2,21);
  };
  if(living){
    site(20,29,7,6,school);
    site(30,33,5,3,add=>{
      for(let x=0;x<5;x++)for(let z=0;z<3;z++){
        add(x,3,z,x%2?15:17);
        if((x===0||x===4)&&z===0)for(let y=0;y<3;y++)add(x,y,z,4);
        if(z===1)add(x,0,z,7);
      }
    });
  }
  const [x,z]=living?[16,44]:[22,61];
  site(x,z,5,5,add=>{
    for(let a=0;a<5;a++)for(let b=0;b<5;b++){
      if((a===0||a===4)&&b===0)for(let h=0;h<3;h++)add(a,h,b,4);
      if(b<=1)add(a,3,b,7);
      if(b===0||a===0||a===4)add(a,0,b,4);
    }
  });
  const [sx,sz]=living?[23.5,30.05]:[27.5,38.05];
  // Painted lesson board and an open book on a ledge.
  const g=new THREE.Group();
  scene.add(g);
  meshBox(g,0,1.52,0,2.4,1.16,.11,0x966437);
  meshBox(g,0,1.52,.07,2.22,.97,.05,0x154444);
  for(const [x,y,w,h] of [[-.8,1.5,.09,.38],[-.65,1.5,.09,.38],[-.29,1.5,.27,.078],[-.29,1.5,.08,.28],[.07,1.5,.09,.38],[.39,1.57,.23,.06],[.39,1.43,.23,.06],[.7,1.5,.09,.38],[.85,1.5,.09,.38],[1,1.5,.09,.38]])meshBox(g,x,y,.107,w,h,.03,0xffdb94);
  g.position.set(sx,5,sz);batchRigidParts(g);
  const marker={kind:'service',id:'school',pos:g.position,group:g,label:'École · Choisir une mission',anchor:[Math.floor(sx),6,Math.floor(sz)-1]};
  interactive.push(marker);
  world.lessonBoard=marker;
}
function legendParent(){
  const rows=Object.entries(S.legends.lessons).map(([id,t])=>{
    const p=S.practice['legend:'+id];
    return '<tr><th>'+lessonTitle(id)+'</th><td>'+t.solo+'</td><td>'+t.help+'</td><td>'+(p?.errors||0)+'</td><td>'+t.level+'/5</td></tr>';
  });
  return '<h3>Le réveil des légendes</h3><p>'+countFr(S.legends.quests.length,'habitant aidé','habitants aidés')+' sur 25. Les paliers indiquent la progression dans le jeu.</p>'+
    (rows.length?'<div class="table-scroll"><table><thead><tr><th>Mission</th><th>Seul</th><th>Aidé</th><th>Erreurs</th><th>Palier</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>':'<p>Les premières missions se trouvent dans le bestiaire et à l’école.</p>');
}
function townShop(message=''){
  const s=S.legends;
  const items=[['Vendre 1 provision',1,0,{},2],['Acheter 6 planches',0,3,{plank:6}],['Acheter 3 torches',0,2,{torch:3}],['Commander 1 lingot',0,6,{iron:1}],['Déposer 1 pomme',0,0,{},0],['Acheter 1 pomme',0,2,{apple:1}]];
  modal('Le marché d’Oscar','LES DEUX VILLAGES',`<div class="l-banner"><strong>${countFr(s.coins,'pièce')} · ${countFr(s.supplies,'provision')}</strong><p>Une récolte ajoute une provision. Les livraisons de Sami en apportent deux. Tu peux aussi déposer des pommes.</p></div><p role="status">${message||'Je donne deux pièces pour une provision. Que veux-tu échanger ?'}</p><div class="l-list">${items.map(([name,food,cost],i)=>`<button data-shop="${i}" ${(s.supplies<food||s.coins<cost||i===4&&!S.inv.apple)?'disabled':''}><b>${name}</b><span>${i===0?'+ 2 pièces':i===4?'+ 1 provision':cost+' pièces'}</span></button>`).join('')}</div><button id="cashLesson" class="secondary">Rendre la monnaie avec Oscar</button>`);
  $('cashLesson').onclick=()=>requestResident('oscar');
  document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{
    if(!b.isConnected)return;
    const i=+b.dataset.shop,[name,food,cost,loot,earn=0]=items[i];
    if(s.supplies<food||s.coins<cost||i===4&&!S.inv.apple)return;
    if(i===4){S.inv.apple--;s.supplies++;}
    s.supplies-=food;s.coins+=earn-cost;give(loot);
    sfx('success');saveGame(false);updateHUD();townShop(name+' · échange effectué.');
  });
}
function requestResident(id){
  const [name,job,skill,story,goal,thanks]=stories[id];
  const s=S.legends,done=s.quests.includes(id);
  if(!s.friends.includes(id)){s.friends.push(id);saveGame(false);}
  const line=done?thanks:story+' '+goal;
  modal(name,job.toLocaleUpperCase('fr-FR')+' · '+(done?'AMI DU VILLAGE':'MISSION PERSONNELLE'),
    `<div class="l-banner"><b>${beastBook[skill][0]}</b><p>« ${line} »</p></div>
    <div class="row"><button id="residentAction" class="primary">${done?'Rejouer':'Aider '+name} →</button><button class="secondary" id="residentVoice">Écouter</button></div>
    <p>${lessonTitle(skill)} · ${done?'Mission accomplie':'Récompense de la mission · 2 pièces'}</p>
    <div class="row"><button class="secondary" id="residentVisit">Trouver la créature</button>
    ${['oscar','sami'].includes(id)?'<button id="residentShop" class="secondary">Ouvrir la boutique</button>':''}
    ${['yara','malo','ines'].includes(id)?'<button id="residentSchool" class="secondary">École des légendes</button>':''}
    ${id==='dune'?'<button id="toStable" class="secondary">Rejoindre le cheval</button>':''}</div>`);
  $('residentVoice').onclick=()=>speak(line);
  $('residentAction').onclick=()=>startLegendLesson(skill,id);
  $('residentVisit').onclick=()=>visitLegend(skill);
  if($('residentShop'))$('residentShop').onclick=()=>townShop();
  if($('residentSchool'))$('residentSchool').onclick=()=>legendAtlas('missions');
  if($('toStable'))$('toStable').onclick=()=>visitLegend('horse');
}
function personalLink(o){
  if(!o?.citizen||$('modal').classList.contains('hidden')||$('friendLink')||!$('modalBody').querySelector('.modal-content'))return;
  const b=document.createElement('button');
  b.id='friendLink';b.className='secondary';
  b.textContent='✦ '+stories[o.citizen][0]+' · '+(S.legends.quests.includes(o.citizen)?'Revoir la légende':'Mission des légendes');
  b.onclick=()=>requestResident(o.citizen);
  $('modalBody').querySelector('.modal-content').prepend(b);
}


// Every earned star adds a small pennant to the real market canopy.
// Remove the decoration as soon as the supporting block is mined.
function marketStars(){
  if(ember||living)return;
  const n=starCount();
  if(!world.pennants && !n)return;
  if(!world.pennants){
    world.pennants=[];
    for(let i=0;i<15;i++){
      const g=new THREE.Group(),color=[0x4ab79f,0xf5c245,0xed7662,0x699cdf,0xdd8bb8][i%5];
      g.position.set(39.4+i*.37,8.05,42.01);
      meshBox(g,0,-.17,0,.32,.44,.038,color);
      meshBox(g,0,-.44,0,.23,.11,.038,color);
      meshBox(g,0,-.54,0,.12,.1,.038,color);
      meshBox(g,0,-.22,.024,.13,.13,.024,0xffedb5).rotation.z=Math.PI/4;
      batchRigidParts(g);
      scene.add(g);world.pennants.push(g);
    }
  }
  world.pennants.forEach((g,i)=>{
    const x=Math.floor(g.position.x);
    g.visible=i<n&&world.solid(x,8,41)&&!world.solid(x,8,42)&&!world.solid(x,7,42);
    if(g.visible)g.rotation.x=-.17-.15*Math.sin(elapsed*3+i*.55);
  });
  if(n===15&&Math.hypot(player.pos.x-41.5,player.pos.z-44)<9&&elapsed>(world.confetti||0)){
    spawnParticles(39+rand(Math.floor(elapsed),3)*5,8,42.5,[0xffd26c,0x84f7dc,0xfe937d][Math.floor(elapsed)%3]);
    world.confetti=elapsed+1.25;
  }
}
function celebrateMarket(){
  legendTransit('village');
  if(wildArrive(41,5,46,0,.18)){
    world.festivalUntil=elapsed+75;
    marketStars();toast('Quinze fanions pour tes quinze étoiles !');
  }
}
