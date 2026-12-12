import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const SRC_DIR = path.join(ROOT_DIR, 'src');

async function collectFiles(dir, { includeTests = false } = {}) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(full, { includeTests })));
    } else if (entry.isFile()) {
      const isTest = entry.name.endsWith('.test.js');
      if (includeTests || !isTest) {
        results.push(path.relative(ROOT_DIR, full).replace(/\\/g, '/'));
      }
    }
  }
  return results.sort();
}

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

test('zero-tracking audit: dynamically covers every production file under src/, index.html, vite.config.js, and package.json', async () => {
  const srcProductionFiles = await collectFiles(SRC_DIR, { includeTests: false });
  const productionFiles = [
    'index.html',
    'vite.config.js',
    'package.json',
    ...srcProductionFiles
  ];

  // Ensure key directories are covered
  assert.ok(productionFiles.some((f) => f === 'src/main.js'));
  assert.ok(productionFiles.some((f) => f.startsWith('src/components/')));
  assert.ok(productionFiles.some((f) => f.startsWith('src/styles/')));
  assert.ok(productionFiles.some((f) => f.startsWith('src/logic/')));
  assert.ok(productionFiles.some((f) => f.startsWith('src/i18n/')));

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

  for (const relPath of productionFiles) {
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

test('external resource audit: no external fonts, scripts, stylesheets, images, iframes, or CDNs across HTML and all CSS files', async () => {
  const indexHtml = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'index.html'), 'utf8'),
    '.html'
  );
  const cssFiles = (await collectFiles(path.join(SRC_DIR, 'styles'))).filter((f) =>
    f.endsWith('.css')
  );
  assert.ok(cssFiles.includes('src/styles/tokens.css'));
  assert.ok(cssFiles.includes('src/styles/main.css'));

  let combinedCss = '';
  for (const cssRel of cssFiles) {
    combinedCss +=
      '\n' +
      stripComments(await fs.readFile(path.join(ROOT_DIR, cssRel), 'utf8'), '.css');
  }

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

test('all production JS files forbid innerHTML, outerHTML, insertAdjacentHTML, and document.write', async () => {
  const jsFiles = (await collectFiles(SRC_DIR, { includeTests: false })).filter((f) =>
    f.endsWith('.js')
  );

  for (const relPath of jsFiles) {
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

test('pure logic and i18n modules avoid browser globals and restricted allowlist APIs', async () => {
  const pureFiles = (await collectFiles(SRC_DIR, { includeTests: false })).filter(
    (f) => f.startsWith('src/logic/') || f.startsWith('src/i18n/')
  );

  for (const relPath of pureFiles) {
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
    assert.equal(
      /\brequestAnimationFrame\b/.test(stripped),
      false,
      `requestAnimationFrame found in pure module ${relPath}`
    );
    assert.equal(
      /\bmatchMedia\b/.test(stripped),
      false,
      `matchMedia found in pure module ${relPath}`
    );
  }
});

test('Share data isolation and explicit user-gesture gating for audio, clipboard, share, and print', async () => {
  const shareFiles = ['src/logic/shareSimulator.js', 'src/components/StudioHeader.js'];
  const privateFieldNames = [
    'blueprintDraft',
    'buildBlueprintSnapshot',
    'studyTitle',
    'independentVariable',
    'dependentVariable',
    'mitigationPlan',
    'caseSelections'
  ];

  for (const relPath of shareFiles) {
    const stripped = stripComments(
      await fs.readFile(path.join(ROOT_DIR, relPath), 'utf8'),
      '.js'
    );
    for (const privField of privateFieldNames) {
      assert.equal(
        new RegExp(`\\b${privField}\\b`).test(stripped),
        false,
        `Private field ${privField} referenced in ${relPath}`
      );
    }
  }

  const headerSource = stripComments(
    await fs.readFile(path.join(ROOT_DIR, 'src/components/StudioHeader.js'), 'utf8'),
    '.js'
  );
  assert.match(headerSource, /copyBtn\.addEventListener\(\s*'click'/);
  assert.match(headerSource, /nativeShareBtn\.addEventListener\(\s*'click'/);
  assert.match(headerSource, /audioBtn\.addEventListener\(\s*'click'/);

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
