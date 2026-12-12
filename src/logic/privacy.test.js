import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');

const PRODUCTION_FILES = [
  'index.html',
  'vite.config.js',
  'package.json',
  'src/main.js',
  'src/styles/tokens.css',
  'src/i18n/i18n.js',
  'src/i18n/id.js',
  'src/i18n/en.js',
  'src/logic/references.js',
  'src/logic/designCatalog.js',
  'src/logic/validityEngine.js',
  'src/logic/caseStudio.js',
  'src/logic/blueprintSheet.js',
  'src/logic/tactileAudio.js',
  'src/logic/shareSimulator.js',
  'src/logic/appController.js'
];

const PURE_LOGIC_FILES = [
  'src/logic/references.js',
  'src/logic/designCatalog.js',
  'src/logic/validityEngine.js',
  'src/logic/caseStudio.js',
  'src/logic/blueprintSheet.js',
  'src/logic/tactileAudio.js',
  'src/logic/shareSimulator.js',
  'src/logic/appController.js',
  'src/i18n/i18n.js',
  'src/i18n/id.js',
  'src/i18n/en.js'
];

function stripComments(source, ext) {
  if (ext === '.html') {
    return source.replace(/<!--[\s\S]*?-->/g, '');
  }
  if (ext === '.css') {
    return source.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  if (ext === '.js') {
    return source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
  }
  return source;
}

test('zero-tracking audit: production files contain no persistent storage or network APIs', async () => {
  const forbiddenStoragePatterns = [
    /\blocalStorage\b/,
    /\bsessionStorage\b/,
    /\bdocument\.cookie\b/,
    /\bindexedDB\b/,
    /\bcaches\.open\b/,
    /\bCacheStorage\b/
  ];

  const forbiddenNetworkPatterns = [
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b/,
    /\bWebSocket\b/,
    /\bEventSource\b/,
    /\bnavigator\.sendBeacon\b/,
    /\bgoogle-analytics\b/i,
    /\bgtag\s*\(/,
    /\bplausible\b/i,
    /\bumami\b/i
  ];

  for (const relPath of PRODUCTION_FILES) {
    const absPath = path.join(ROOT_DIR, relPath);
    const raw = await fs.readFile(absPath, 'utf8');
    const stripped = stripComments(raw, path.extname(relPath));

    for (const pattern of forbiddenStoragePatterns) {
      assert.equal(
        pattern.test(stripped),
        false,
        `Forbidden storage API ${pattern} found in ${relPath}`
      );
    }

    for (const pattern of forbiddenNetworkPatterns) {
      assert.equal(
        pattern.test(stripped),
        false,
        `Forbidden network/tracking API ${pattern} found in ${relPath}`
      );
    }
  }
});

test('external resource audit: no external fonts, scripts, stylesheets, images, iframes, or CDNs', async () => {
  const indexHtml = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'index.html'), 'utf8'),
    '.html'
  );
  const tokensCss = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'src/styles/tokens.css'), 'utf8'),
    '.css'
  );

  assert.equal(/https?:\/\/fonts\.googleapis\.com/i.test(indexHtml + tokensCss), false);
  assert.equal(/https?:\/\/fonts\.gstatic\.com/i.test(indexHtml + tokensCss), false);
  assert.equal(/<script[^>]+src=["']https?:\/\//i.test(indexHtml), false);
  assert.equal(/<link[^>]+href=["']https?:\/\//i.test(indexHtml), false);
  assert.equal(/<iframe/i.test(indexHtml), false);
  assert.equal(/<img/i.test(indexHtml), false);
  assert.equal(/og:image/i.test(indexHtml), false);
  assert.equal(/@import\s+url\(/i.test(tokensCss), false);
  assert.equal(/url\(\s*['"]?https?:\/\//i.test(tokensCss), false);
});

test('pure logic and i18n modules avoid innerHTML, global DOM access, and browser globals on import', async () => {
  for (const relPath of PURE_LOGIC_FILES) {
    const raw = await fs.readFile(path.join(ROOT_DIR, relPath), 'utf8');
    const stripped = stripComments(raw, '.js');

    assert.equal(
      /\binnerHTML\b/.test(stripped),
      false,
      `innerHTML found in ${relPath}`
    );
    assert.equal(
      /\bouterHTML\b/.test(stripped),
      false,
      `outerHTML found in ${relPath}`
    );
    assert.equal(
      /\bdocument\s*\.\s*[A-Za-z_$]/.test(stripped),
      false,
      `Direct global document access found in ${relPath}`
    );
    assert.equal(
      /\bwindow\s*\.\s*[A-Za-z_$]/.test(stripped),
      false,
      `Direct global window access found in ${relPath}`
    );
    assert.equal(
      /\bnavigator\s*\.\s*[A-Za-z_$]/.test(stripped),
      false,
      `Direct global navigator access found in ${relPath}`
    );
  }
});

test('package.json has zero runtime dependencies and only Vite as direct devDependency', async () => {
  const pkgRaw = await fs.readFile(path.join(ROOT_DIR, 'package.json'), 'utf8');
  const pkg = JSON.parse(pkgRaw);

  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(Object.keys(pkg.devDependencies ?? {}), ['vite']);
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.license, 'MIT');
});
