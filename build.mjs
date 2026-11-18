// Génère dist/ (fichiers minifiés servis par jsDelivr) à partir de src/.
// Usage : npm run build
import { transform } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const banner = `/*! Vertical Films custom code v${pkg.version} — github.com/Cetezer44/vertical-film-custom-code-webflow */\n`;

// sortie -> sources concaténées dans l'ordre
const bundles = {
  'global.min.css': ['src/css/global.css', 'src/css/pages.css'],
  'secteur.min.css': ['src/css/secteur.css'],
  'global.min.js': ['src/js/global.js'],
  'home.min.js': ['src/js/home.js'],
  'projets.min.js': ['src/js/projets.js'],
  'projet.min.js': ['src/js/projet.js'],
  'secteur.min.js': ['src/js/secteur.js'],
};

await mkdir('dist', { recursive: true });

for (const [out, sources] of Object.entries(bundles)) {
  const isCss = out.endsWith('.css');
  const input = (await Promise.all(sources.map((f) => readFile(f, 'utf8')))).join('\n');
  const { code } = await transform(input, {
    loader: isCss ? 'css' : 'js',
    minify: true,
    legalComments: 'none',
    // global.min.css : l'imbrication CSS de pages.css est aplatie pour les navigateurs plus anciens
    target: out === 'global.min.css' ? ['chrome90', 'firefox88', 'safari14'] : isCss ? undefined : 'es2020',
  });
  await writeFile(`dist/${out}`, banner + code);
  console.log(`${out.padEnd(18)} ${String(input.length).padStart(6)} → ${String(code.length + banner.length).padStart(6)} octets`);
}
