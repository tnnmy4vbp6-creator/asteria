// Compare the public game and offline cache against the locally tested build.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../dist');
const read = file => fs.readFileSync(path.join(root, file));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const { version } = require('../package.json');
const base = new URL(process.argv[2] ||
  'https://tnnmy4vbp6-creator.github.io/asteria/jouer.html?v=' + version);
const entries = JSON.parse(read('sw.js').toString('utf8').match(/const files = (.*?);/)[1]);
let count = 0, bytes = 0;

async function verify(query) {
  const file = query.split('?')[0];
  const url = new URL(query, base);
  const expected = sha(read(file));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(20000),
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) throw Error(response.status + ' ' + response.statusText);
      const content = Buffer.from(await response.arrayBuffer());
      const actual = sha(content);
      if (actual !== expected) throw Error('SHA-256 ' + actual + ', attendu ' + expected);
      if (count < 2) console.log(url.href, response.status, content.length, actual);
      count++;
      bytes += content.length;
      return;
    } catch (error) {
      if (attempt === 3) throw Error(url.href + ' ' + error);
      await new Promise(resolve => setTimeout(resolve, 1400 * attempt));
    }
  }
}

async function run() {
  await verify(path.posix.basename(base.pathname) + base.search);
  await verify('sw.js');
  const pending = entries.slice();
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (pending.length) await verify(pending.shift());
  }));
  console.log('PASS', count, 'réponses HTTP vérifiées dont', entries.length,
    'ressources hors connexion.', bytes, 'octets.');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
