const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const esbuild = require('esbuild');
process.chdir(__dirname);
const dir = 'dist';
const read = (p) => fs.readFileSync(p, 'utf8');
const scripts = {
  THREE: 'three.min.js',
  LIVINGRULES: 'living-rules.js',
  LIVINGWORLD: 'living-world.js',
  LIVINGUI: 'living-ui.js',
  WILDS: 'wilds.js',
  HARBOUR: 'harbour.js',
  EXPLORE: 'explore.js',
  GEAR: 'gear.js',
  DATA: 'data.js',
  SHAPES: 'shapes.js',
  RESTORATION:'restoration.js',
  SCENERY:'scenery.js',
  PROFILES: 'profiles.js',
  ENGINE: 'engine.js',
  UI: 'ui.js',
  LEARNING: 'learning.js',
  VOYAGE: 'voyage.js',
  DRAGON: 'dragon.js',
  EMBER: 'ember.js',
  MENAGERIE: 'menagerie.js',
  LESSONS: 'lessons.js',
  RESIDENTS: 'residents.js',
  DEFENSE: 'defense.js',
  LEGENDS: 'legends.js',
  BUILDER: 'builder.js',
  MEDIA: 'media.js',
  TEMPLE: 'temple.js',
  WEATHER: 'weather.js',
  MILL: 'mill.js',
  BATCHING: 'batching.js',
  FIELD: 'field.js',
  TABLET: 'tablet.js',
  MAIN: 'main.js',
};
async function build() {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of ['assets', 'licenses'])
    fs.cpSync(name, path.join(dir, name), { recursive: true });
  for (const name of [
    'manifest.webmanifest',
    'style.css', 'lessons.css', 'dragon.css', 'legends.css',
    ...Object.values(scripts),
  ])
    fs.copyFileSync(name, path.join(dir, name));
  await esbuild.build({
    absWorkingDir: __dirname,
    entryPoints: ['fauna.mjs'],
    outfile: dir + '/fauna.js',
    bundle: true,
    format: 'iife',
    globalName: 'ForestFauna',
    minify: true,
    plugins: [
      {
        name: 'reuse-engine',
        setup(build) {
          build.onResolve({ filter: /^three$/ }, () => ({
            path: 'three',
            namespace: 'global',
          }));
          build.onLoad({ filter: /.*/, namespace: 'global' }, () => ({
            contents: 'module.exports=globalThis.THREE',
          }));
        },
      },
    ],
  });
  await esbuild.build({entryPoints:['platform.mjs'],outfile:dir+'/platform.js',bundle:true,format:'iife',globalName:'GamePlatform',minify:true});
  fs.writeFileSync(dir + '/content.js', require('./content.cjs')());
  let html = read('shell.html').replace(
    '<style>/*STYLE*/</style>',
    ['style','lessons','dragon','legends'].map(file=>'<link rel="stylesheet" href="./'+file+'.css">').join(''),
  );
  for (const [key, file] of Object.entries(scripts)) {
    html = html.replace(
      '<script>/*' + key + '*/</script>',
      (key === 'SHAPES' ? '<script src="./content.js"></script>' : '') +
        (key === 'MAIN' ? '<script src="./fauna.js"></script><script src="./platform.js"></script>' : '') +
        '<script src="./' +
        file +
        '"></script>',
    );
  }
  const versioned = new Map();
  html = html
    .replace(
      /(src|href)="\.\/([\w.-]+\.(?:css|js))"/g,
      (_, attribute, file) => {
        const hash = createHash('sha256')
          .update(fs.readFileSync(path.join(dir, file)))
          .digest('hex')
          .slice(0, 12);
        const url = file + '?rev=' + hash;
        versioned.set(file, url);
        return attribute + '="./' + url + '"';
      },
    )
    .replace('{{VERSION}}', require('./package.json').version);
  for (const entry of ['index.html', 'jouer.html'])
    fs.writeFileSync(path.join(dir, entry), html);
  fs.writeFileSync(dir + '/.nojekyll', '');
  function files(folder) {
    return fs
      .readdirSync(folder, { withFileTypes: true })
      .filter((e) => !e.name.startsWith('.'))
      .flatMap((e) =>
        e.isDirectory()
          ? files(path.join(folder, e.name))
          : [path.join(folder, e.name)],
      );
  }
  const urls = files(dir)
    .map((p) => path.relative(dir, p).replaceAll('\\', '/'))
    .filter((x) => !['sw.js', '.nojekyll'].includes(x))
    .sort();
  const digest = createHash('sha256');
  for (const url of urls) {
    digest.update(url);
    digest.update(fs.readFileSync(path.join(dir, url)));
  }
  const sw = read('worker.js')
    .replace('VERSION_TOKEN', JSON.stringify(digest.digest('hex').slice(0, 14)))
    .replace(
      'FILES_TOKEN',
      JSON.stringify(urls.map((url) => versioned.get(url) || url)),
    );
  fs.writeFileSync(dir + '/sw.js', sw);
  console.log(
    urls.length +
      ' fichiers, cache ' +
      urls.reduce((n, x) => n + fs.statSync(path.join(dir, x)).size, 0) +
      ' octets',
  );
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
