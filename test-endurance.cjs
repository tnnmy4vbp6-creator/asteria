// Run on a machine that can stay awake. Starts a fresh, isolated browser profile.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
const [url='http://127.0.0.1:8784/',minutes='30']=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
 const p=await b.newPage({viewport:{width:390,height:720},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 const start=Date.now();
 await p.goto(url);await p.locator('#playButton').tap({timeout:60000});
 await p.waitForFunction(()=>!!playing&&!paused&&worldBeasts().length>=20);
 console.log('readyMs',Date.now()-start);
 await p.evaluate(()=>{
   S.settings.sound=false;
   window.qaFrames=0;
   function sample(){window.qaFrames++;requestAnimationFrame(sample);}
   requestAnimationFrame(sample);
 });
 const origin=Date.now(),target=Number(minutes)*60000;
 let prev=origin,next=0;
 for(let n=0;Date.now()-origin<target;n++){
   const snapshot=await p.evaluate(n=>{
    const route=['golem','spider','turtle','mole','mila','sami','ada','wolf','phoenix','yara','borin','dune'];
    const zone=route[n%route.length];
    visitLegend(zone);
    if(n%3===0){legendAtlas('people');closeModal();}
    if(n%3===1){legendAtlas('beasts');closeModal();}
    if(n%3===2){requestResident('yara');closeModal();}
    camera.updateMatrixWorld();updateTarget();saveGame(false);
    const frames=window.qaFrames;window.qaFrames=0;
    return {zone,frames,heap:Math.round(performance.memory.usedJSHeapSize/1048576),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
      save:validSave(S)&&validSave(JSON.parse(localStorage.getItem(SAVE_KEY))),playing:playing&&!paused,context:!renderer.getContext().isContextLost()};
   },n);
   const now=Date.now();
   if(n)snapshot.fps=+(snapshot.frames*1000/(now-prev)).toFixed(1);
   console.log(JSON.stringify({sec:Math.round((now-origin)/1000),...snapshot,errors}));
   assert(snapshot.playing&&snapshot.save&&snapshot.context);
   assert.deepEqual(errors,[]);
   prev=now;next+=30000;
   await p.waitForTimeout(Math.max(100,origin+Math.min(target,next)-Date.now()));
 }
 await p.reload();await p.locator('#playButton').tap({timeout:60000});
 assert(await p.evaluate(()=>validSave(S)&&S.legends.friends.includes('yara')));
 assert.deepEqual(errors,[]);
 console.log('PASS duration seconds',Math.round((Date.now()-origin)/1000));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});

