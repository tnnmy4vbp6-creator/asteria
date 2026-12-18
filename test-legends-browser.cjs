const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright-core');
const [engine='chrome',url='http://127.0.0.1:8784/']=process.argv.slice(2);
(async()=>{
 const browser=engine==='webkit'?await webkit.launch():await chromium.launch({channel:process.env.CI?undefined:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  fs.mkdirSync('.qa',{recursive:true});
  const p=await browser.newPage({viewport:{width:390,height:720},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  p.setDefaultTimeout(30000);
  const tap=sel=>p.locator(sel).first().tap();
  const ev=(fn,v)=>p.evaluate(fn,v);
  const shot=id=>p.screenshot({path:'.qa/legends-'+engine+'-'+id+'.jpg',quality:92});
  await p.goto(url);
  await p.waitForSelector('#titleBook');
  await p.evaluate(()=>{S.settings.sound=false;S.settings.music=false;});
  await p.waitForFunction(()=>!!heroRig);
  await shot('title');
  await tap('#titleBook');
  assert.equal(await p.locator('[data-entry]').count(),15);
  await p.waitForFunction(()=>[...document.querySelectorAll('[data-portrait]')].every(i=>i.naturalWidth));
  assert.match(await p.locator('#modalBody .modal-head .eyebrow').textContent(),/0 ÉTOILE SUR 15/);
  await shot('atlas');
  await tap('[data-filter=people]');
  assert.equal(await p.locator('[data-entry]').count(),25);
  assert.equal(await p.locator('#legendMap').getAttribute('data-markers'),'25');
  await tap('[data-entry=borin]');
  await tap('#findPerson');
  await p.waitForFunction(()=>nearObject?.citizen==='borin'&&!$('worldName').hidden);
  assert.equal(await p.locator('#worldName').textContent(),'Borin');
  await shot('borin');
  await tap('#touchUse');
  await tap('#residentAction');
  await p.waitForSelector('[data-creature=golem]');
  await shot('symmetry');
  const before=await ev(()=>[S.xp,S.legends.coins]);
  const solve=async()=>{
    const solution=await ev(()=>{
      const id=$('legendLesson').dataset.creature,t=S.legends.lessons[id];
      return LEGEND_LESSONS.create(id,t.level,t.round%3).solution;
    });
    for(const n of solution)await tap('[data-lmove="'+n+'"]');
    await tap('#lessonCheck');
    await p.waitForSelector('#lessonNext');
  };
  await tap('#lessonHint');await solve();
  await p.reload();await tap('#playButton');
  assert.deepEqual(await ev(()=>[S.xp,S.legends.coins,S.legends.lessons.golem.help,S.legends.quests.includes('borin'),S.journal.includes('legend:golem')]),[before[0]+12,before[1]+3,1,true,true]);
  await ev(()=>requestResident('borin'));await tap('#residentAction');await solve();await tap('#lessonNext');
  assert.deepEqual(await ev(()=>[S.xp,S.legends.coins]),[before[0]+12,before[1]+3]);
  await tap('#lContinue');
  console.log('PASS touch travel, personal mission, assisted reward on reload, no duplicate reward');
  await tap('#minimap');
  assert.match(await p.locator('#modalBody .modal-head .eyebrow').textContent(),/1 ÉTOILE SUR 15/);
  assert.match(await ev(()=>legendParent()),/1 habitant aidé sur 25/);
  await tap('[data-entry=golem]');await tap('#findCreature');
  await p.waitForFunction(()=>nearObject?.id==='golem');
  await shot('golem');
  await tap('#touchUse');await tap('#moreBeasts');await tap('[data-filter=fauna]');
  assert.equal(await p.locator('[data-entry]').count(),6);
  await tap('[data-entry=horse]');await tap('#findCreature');
  await p.waitForFunction(()=>nearObject?.id==='horse');
  await shot('horse');await tap('#touchUse');await tap('#doLegend');
  assert(await ev(()=>mountedHorse?.id==='horse'));
  const traveled=await ev(()=>{
    const from=player.pos.clone();
    for(let i=0;i<8;i++){
      player.yaw=Math.PI*i/4;keys.w=true;
      for(let j=0;j<20;j++)movePlayer(.025);
      keys.w=false;
      if(player.pos.distanceTo(from)>.75)break;
    }
    return player.pos.distanceTo(from);
  });
  assert(traveled>.75,'horse must leave the stable');
  await tap('#dismount');
  await ev(()=>visitLegend('wolf'));await tap('#touchUse');await tap('#doLegend');
  assert(await ev(()=>S.legends.wolf&&!mountedHorse));
  await ev(()=>{visitLegend('oscar');interact()});
  await tap('#residentShop');
  const value=await ev(()=>[S.inv.apple||0,S.legends.coins]);
  await tap('[data-shop="5"]');
  assert.deepEqual(await ev(()=>[S.inv.apple,S.legends.coins]),[value[0]+1,value[1]-2]);
  await tap('#modalClose');
  const balances=await ev(()=>{
    const {coins,supplies}=S.legends;
    try {
      return [0,1,2].map(n=>{
        S.legends.coins=n;S.legends.supplies=n;townShop();
        return document.querySelector('#modalBody .l-banner strong').textContent;
      });
    } finally {Object.assign(S.legends,{coins,supplies});closeModal();}
  });
  assert.deepEqual(balances,['0 pièce · 0 provision','1 pièce · 1 provision','2 pièces · 2 provisions']);
  console.log('PASS stable, saddle, wolf, market and French singular/plural forms');
  await p.setViewportSize({width:1024,height:768});
  const all=await ev(()=>[...legendSpecies.filter(id=>id!=='dragon'),...legendAnimals,...legendPeople]);
  assert.equal(all.length,45);
  for(const id of all){
    const value=await ev(id=>{
      visitLegend(id);
      camera.updateMatrixWorld();updateTarget();
      const o=nearObject,name=o?.name;
      const label=$('worldName'),size=parseFloat(getComputedStyle(label).fontSize);
      const rect=label.getBoundingClientRect();
      const success=!paused&&(o?.citizen||o?.id)===id&&o.group.visible&&!label.hidden&&label.textContent===name&&size>=18&&rect.x>=0&&rect.right<=innerWidth;
      if(!success)return {target:o?.citizen||o?.id,name,hidden:label.hidden,size,paused,pos:player.pos.toArray(),actual:resolveLegend(id)?.pos.toArray()};
      useAimedObject();
      const button=$(o.citizen?'residentAction':'doLegend');
      const ok=paused&&button&&button.isConnected;
      closeModal();
      return ok&&validSave(S);
    },id);
    assert.deepEqual(value,true,'destination '+id+' '+JSON.stringify(value));
    if(['ray','skeleton','phoenix','yara'].includes(id)){await p.waitForTimeout(300);await shot(id);}
  }
  assert(await ev(()=>S.legends.friends.length===25&&S.legends.seen.length===20));
  await ev(()=>legendAtlas('people'));await shot('people');
  console.log('PASS 45 encounters, 25 friends, readable names, menus, save validation');
  await p.setViewportSize({width:390,height:720});
  await tap('#lWatch');await tap('#resetWatch');
  await tap('#startWatch');
  await tap('#endWatch');await tap('#leaveWatch');
  assert(await ev(()=>!siege&&camera.fov===68&&!paused));
  const outcomes=await ev(()=>{
    const r={};
    const s=S.legends;
    const golem=s.lessons.golem;
    delete s.lessons.golem;
    const inv=JSON.stringify(S.inv),balance=s.coins;
    startDefense();
    for(let i=0;i<2000&&siege;i++)tickDefense(.04);
    r.stopped=!siege&&paused&&s.defenses===0&&s.coins===balance;
    r.intact=inv===JSON.stringify(S.inv);
    s.lessons.golem=golem;
    defenseBook();
    return r;
  });
  assert.deepEqual(outcomes,{stopped:true,intact:true});
  for(const n of [0,1,1,2])await tap('[data-guard="'+n+'"]');
  await tap('[data-guard="5"]');
  assert.deepEqual(await ev(()=>[S.legends.lit,S.legends.walls]),[[0,2],[1]]);
  await shot('plan');
  await tap('#startWatch');
  await p.waitForFunction(()=>siege?.wave===1&&siege.clock>2.25);
  await shot('watch');
  const results=await ev(()=>{
    const r=[];
    for(let n=0;n<2;n++){
      if(n)startDefense();
      const f=siege,initial=S.legends.coins;
      const waves=new Set();
      for(let i=0;i<2000&&siege;i++){
        waves.add(siege.wave);
        tickDefense(.04);
        if(siege?.wave===3&&weakestPath()?.pos.distanceTo(player.pos)<5)useAimedObject();
      }
      r.push([waves.size,S.legends.defenses,S.legends.coins-initial,f.results.lamp>0,f.results.wall>0,f.results.hero>0,f.results.golem>0,validSave(S)]);
    }
    return r;
  });
  assert.deepEqual(results,[[3,1,5,true,true,true,true,true],[3,2,0,true,true,true,true,true]]);
  await tap('#watchHome');
  console.log('PASS watch cancellation, loss, free building budget, three waves, lamp, wall, golem, hand and repeat');
  const stability=await ev(()=>{
    visitLegend('yara');
    const start=activeResident('oscar').pos.clone();
    const ids=new Set();
    S.time=207;
    player.pos.set(32.5,5,49.5);
    for(let i=0;i<160;i++){
      elapsed+=.09;
      tickResidents(.09);
      for(const o of interactive.filter(a=>a.citizen&&a.group.visible&&!a.mobile)){
        const {x,y,z}=o.pos;
        if(!world.solid(Math.floor(x),y-1,Math.floor(z))||!bodyClear(x,y,z,o.radius,o.tall))ids.add(o.citizen);
      }
    }
    return {blocked:[...ids],moved:start.distanceTo(activeResident('oscar').pos)>.4};
  });
  assert.deepEqual(stability,{blocked:[],moved:true});
  const invalid=await ev(()=>[
    {lit:[0,0]},{walls:[1],lit:[1]},{walls:[1,2,3],lit:[]},{friends:['nobody']},
    {lessons:{golem:{level:1,solo:0,round:0,help:0,mistakes:3}}}
  ].every(patch=>!validSave({...S,legends:{...S.legends,...patch}})));
  assert(invalid);
  await ev(()=>{
    for(const id of legendSpecies)if(id!=='zombie'&&!S.legends.lessons[id]?.round)
      S.legends.lessons[id]={round:1,solo:1,help:0,level:1};
    startLegendLesson('zombie');
  });
  const prizes=await ev(()=>[S.inv.crystal||0,S.inv.emerald||0]);
  await solve();await tap('#lessonNext');await tap('#lContinue');
  await p.waitForFunction(()=>world.pennants?.length===15);
  assert.deepEqual(await ev(()=>[starCount(),world.pennants.filter(g=>g.visible).length,S.legends.chapters.includes('festival'),S.inv.crystal,S.inv.emerald,validSave(S)]),[15,15,true,prizes[0]+3,prizes[1]+5,true]);
  await p.waitForTimeout(500);await shot('market');
  await ev(()=>legendAtlas('missions'));
  assert.match(await p.locator('#modalBody .modal-head .eyebrow').textContent(),/15 ÉTOILES SUR 15/);
  await tap('#modalClose');
  await ev(()=>{saveGame(false);});
  await p.reload();
  for(const [width,height] of [[320,568],[568,320],[390,720],[1024,768]]){
    await p.setViewportSize({width,height});await p.waitForSelector('#titleSchool');
    const rect=await ev(()=>[...document.querySelectorAll('#title button:not([hidden])')].filter(b=>{
      const r=b.getBoundingClientRect();
      return r.x<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth+1;
    }).map(b=>b.id));
    await shot('home-'+width);
    assert.deepEqual(rect,[],'layout '+width+' '+rect);
  }
  await tap('#playButton');
  assert.deepEqual(await ev(()=>[S.legends.friends.length,S.legends.defenses,S.legends.wolf,S.legends.horse,validSave(S)]),[25,2,true,true,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS working schedule, grounded residents, malformed saves, persisted world and 4 layouts');
  const villagers=await ev(()=>legendPeople.filter(id=>!valleyNames.includes(id)).sort());
  const villageRoster=()=>ev(()=>interactive.filter(o=>o.citizen).map(o=>o.citizen).sort());
  assert.equal(villagers.length,20);
  assert.deepEqual(await villageRoster(),villagers);
  const oldEdits=await ev(()=>{
    const s=freshState();
    delete s.legends;
    s.settings.sound=false;
    s.builder.sites=[-1,-1,-1,-1];
    s.restoration.site=-1;
    // A player's wall occupies Tess's preferred spot in the village.
    for(const y of [5,6])s.edits[world.index(40,y,46)]=7;
    // Let the terrain generator record detached trees before taking the snapshot.
    const current=S;
    try{S=s;new VoxelWorld();}finally{S=current;}
    if(!validSave(s))throw Error('invalid legacy fixture');
    localStorage.setItem(SAVE_KEY,JSON.stringify(s));
    replacingSave=true;
    return s.edits;
  });
  await p.reload();
  await tap('#playButton');
  await ev(async()=>{await sceneryReady;});
  assert(await ev(()=>builderSites.every(site=>!site)&&!restoration));
  assert.deepEqual(await villageRoster(),villagers);
  await ev(()=>legendAtlas('people'));
  assert.equal(await p.locator('#legendMap').getAttribute('data-markers'),'25');
  const people=await ev(()=>legendPeople);
  for(const id of people){
    const met=await ev(id=>{
      visitLegend(id);
      if(paused||nearObject?.citizen!==id||!nearObject.group.visible)return false;
      useAimedObject();
      const ok=paused&&!!$('residentAction')&&S.legends.friends.includes(id);
      closeModal();
      return ok;
    },id);
    assert(met,'legacy encounter '+id);
  }
  assert.deepEqual(await ev(()=>S.legends.friends),people);
  assert.deepEqual(await ev(()=>S.edits),oldEdits);
  assert(await ev(()=>world.get(40,5,46)===7&&world.get(40,6,46)===7&&validSave(S)));
  assert.deepEqual(errors,[]);
  console.log('PASS legacy world without building sites or hamlet, 25 pins and encounters, unchanged edits');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
