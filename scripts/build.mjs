import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const banner = `/*! Practice Lens ${version} | Based on Quizizz-cheat by gbaranski and contributors | GPL-3.0-or-later | See LICENSE */`;
const result = await build({
  entryPoints: ['src/index.ts'], bundle: true, write: false, format: 'iife',
  target: ['es2022'], minify: false, legalComments: 'inline', banner: { js: banner },
  define: { PRACTICE_LENS_VERSION: JSON.stringify(version) },
});
const bundle = result.outputFiles[0].text;
const metadata = `// ==UserScript==
// @name         Practice Lens for Wayground
// @name:es      Practice Lens para Wayground
// @namespace    https://github.com/thejackgr2006/quizizz-cheat-updated
// @version      ${version}
// @description  Review public Wayground (formerly Quizizz) practice quizzes with answer highlighting.
// @description:es Resalta las respuestas disponibles en cuestionarios públicos de práctica de Wayground (antes Quizizz).
// @author       thejackgr2006, gbaranski and contributors
// @license      GPL-3.0-or-later
// @match        https://wayground.com/*
// @match        https://*.wayground.com/*
// @match        https://quizizz.com/*
// @match        https://*.quizizz.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
`;
await mkdir('dist', { recursive: true });
await writeFile('dist/bundle.js', bundle);
await writeFile('dist/quizizz-cheat.user.js', metadata + bundle);
await writeFile('scripts/tampermonkey-alternative-method.js', metadata + bundle);
console.log(`Built bundle + self-contained userscript (${Buffer.byteLength(bundle)} bytes).`);
