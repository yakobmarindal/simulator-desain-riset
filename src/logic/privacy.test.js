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
  'src/styles/main.css',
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
  'src/logic/appController.js',
  'src/components/domHelpers.js',
  'src/components/motionFx.js',
  'src/components/StudioHeader.js',
  'src/components/StudioFooter.js',
  'src/components/NotationCanvas.js',
  'src/components/ExplorerView.js',
  'src/components/CompareView.js',
  'src/components/CaseStudioView.js',
  'src/components/BlueprintView.js'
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

const UI_FILES = [
  'src/main.js',
  'src/components/domHelpers.js',
  'src/components/motionFx.js',
  'src/components/StudioHeader.js',
  'src/components/StudioFooter.js',
  'src/components/NotationCanvas.js',
  'src/components/ExplorerView.js',
  'src/components/CompareView.js',
  'src/components/CaseStudioView.js',
  'src/components/BlueprintView.js'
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
    /\bCacheStorage\b/,
    /\bnavigator\.serviceWorker\b/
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
  const mainCss = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'src/styles/main.css'), 'utf8'),
    '.css'
  );

  const combinedCss = tokensCss + '\n' + mainCss;

  assert.equal(/https?:\/\/fonts\.googleapis\.com/i.test(indexHtml + combinedCss), false);
  assert.equal(/https?:\/\/fonts\.gstatic\.com/i.test(indexHtml + combinedCss), false);
  assert.equal(/<script[^>]+src=["']https?:\/\//i.test(indexHtml), false);
  assert.equal(/<link[^>]+href=["']https?:\/\//i.test(indexHtml), false);
  assert.equal(/rel=["'](?:preconnect|dns-prefetch|prefetch)["']/i.test(indexHtml), false);
  assert.equal(/<iframe/i.test(indexHtml), false);
  assert.equal(/<img/i.test(indexHtml), false);
  assert.equal(/og:image/i.test(indexHtml), false);
  assert.equal(/@import\s+url\(/i.test(combinedCss), false);
  assert.equal(/url\(\s*['"]?https?:\/\//i.test(combinedCss), false);
});

test('UI and pure logic modules forbid innerHTML, outerHTML, insertAdjacentHTML, and document.write', async () => {
  for (const relPath of [...PURE_LOGIC_FILES, ...UI_FILES]) {
    const raw = await fs.readFile(path.join(ROOT_DIR, relPath), 'utf8');
    const stripped = stripComments(raw, '.js');

    assert.equal(/\binnerHTML\b/.test(stripped), false, `innerHTML found in ${relPath}`);
    assert.equal(/\bouterHTML\b/.test(stripped), false, `outerHTML found in ${relPath}`);
    assert.equal(
      /\binsertAdjacentHTML\b/.test(stripped),
      false,
      `insertAdjacentHTML found in ${relPath}`
    );
    assert.equal(
      /\bdocument\s*\.\s*write\b/.test(stripped),
      false,
      `document.write found in ${relPath}`
    );
  }
});

test('pure logic and i18n modules avoid browser globals on import', async () => {
  for (const relPath of PURE_LOGIC_FILES) {
    const raw = await fs.readFile(path.join(ROOT_DIR, relPath), 'utf8');
    const stripped = stripComments(raw, '.js');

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

test('UI modules gate audio, clipboard, share, and print behind explicit user interaction handlers', async () => {
  const headerSource = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'src/components/StudioHeader.js'), 'utf8'),
    '.js'
  );
  assert.equal(/blueprintDraft/.test(headerSource), false);
  assert.equal(/buildBlueprintSnapshot/.test(headerSource), false);

  const blueprintSource = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'src/components/BlueprintView.js'), 'utf8'),
    '.js'
  );
  assert.match(blueprintSource, /printBtn\.addEventListener\(\s*'click'/);

  const mainSource = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'src/main.js'), 'utf8'),
    '.js'
  );
  assert.equal(/audio\.enable\s*\(/.test(mainSource), false);
  assert.equal(/copyInvite\s*\(/.test(mainSource), false);
  assert.equal(/nativeShare\s*\(/.test(mainSource), false);
  assert.equal(/\.print\s*\(/.test(mainSource), false);
});

test('package.json has zero runtime dependencies and only Vite as direct devDependency', async () => {
  const pkgRaw = await fs.readFile(path.join(ROOT_DIR, 'package.json'), 'utf8');
  const pkg = JSON.parse(pkgRaw);

  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(Object.keys(pkg.devDependencies ?? {}), ['vite']);
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.license, 'MIT');
});
