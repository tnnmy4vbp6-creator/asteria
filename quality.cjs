// Run against an isolated server serving this exact distribution.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn,spawnSync}=require('node:child_process');
const version=require('./package.json').version;
const folder=path.resolve(__dirname,'.qa');
const report=path.join(folder,'quality-'+version+'.json');
function digest(){
 const hash=crypto.createHash('sha256');
 for(const name of [...fs.readdirSync('dist',{recursive:true}).map(n=>'dist/'+n.replaceAll('\\','/')),
  ...fs.readdirSync('.').filter(n=>n.match(/^(test-.+|quality)\.cjs$/))].sort()){
  if(fs.statSync(name).isFile())hash.update(name+'\0').update(fs.readFileSync(name));
 }
 return hash.digest('hex');
}
function passed(){
 return fs.existsSync(report)&&JSON.parse(fs.readFileSync(report)).sha256===digest();
}
module.exports={passed,digest};
async function run(){
 process.chdir(__dirname);
 fs.mkdirSync(folder,{recursive:true});
 if(fs.existsSync(path.join(folder,'browsers')))process.env.PLAYWRIGHT_BROWSERS_PATH??=path.join(folder,'browsers');
 const preliminary=process.argv.includes('--preliminary');
 const sha256=digest(),checks=[],failed=[];
 const reference=path.join(folder,'v31-reference');
 const server=spawn(process.execPath,['serve.cjs'],{env:{...process.env,PORT:'0'},windowsHide:true});
 try {
 const url=await new Promise((resolve,reject)=>{
  server.once('error',reject);server.once('exit',()=>reject(Error('serveur indisponible')));
  server.stdout.once('data',v=>resolve(String(v).trim().replace('localhost','127.0.0.1')));
 });
 function test(name,...args){
  const key=name+' '+(args.find(v=>v==='chrome'||v==='webkit')||'');
  console.log('RUN',key);
  const started=Date.now();
  const result=spawnSync(process.execPath,['test-'+name+'.cjs',...args],{windowsHide:true,stdio:'inherit',timeout:240000});
  if(result.status!==0){failed.push(key);console.error('FAIL',key,result.error||result.signal||result.status);}
  else checks.push({test:key.trim(),seconds:+((Date.now()-started)/1000).toFixed(2)});
 }
 for(const name of ['journey','living-platform'])test(name,url);
 for(const engine of ['chrome','webkit']){
  for(const name of ['browser','mobile-regressions'])test(name,url,engine);
  for(const name of ['touch-night','wilds-browser','living-browser','builder','restoration','temple','voyages','ember','lessons-browser','legends-browser']){
   if(preliminary&&['legends-browser','lessons-browser','ember'].includes(name))continue;
   if(preliminary&&engine==='webkit'&&!['touch-night'].includes(name))continue;
   test(name,engine,url);
  }
  test('atlas-upgrade',engine,reference);
 }
 if(failed.length)throw Error('Échecs '+failed.join(', '));
 if(!preliminary){
  if(sha256!==digest())throw Error('Les fichiers ont changé durant les tests');
  fs.writeFileSync(report,JSON.stringify({version,sha256,checks},null,2));
 }
 console.log('PASS',checks.length,'suites',sha256);
 }finally{server.kill();}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
