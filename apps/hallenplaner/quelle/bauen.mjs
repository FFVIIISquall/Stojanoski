import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['app.js'], bundle: true, minify: true, format: 'iife', write: false, charset: 'utf8', legalComments: 'inline' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('seite.html', 'utf8')
  .replace('/*STIL*/', () => readFileSync('stil.css', 'utf8'))
  .replace('/*SKRIPT*/', () => js);
writeFileSync('../index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
