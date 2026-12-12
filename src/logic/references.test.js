import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  REFERENCES,
  REFERENCE_IDS,
  getAllReferences,
  getReferenceById,
  getReferencesByIds,
  getReferencesByDesign
} from './references.js';
import { DESIGN_IDS } from './designCatalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('references stores exact 7 canonical reference IDs and metadata verbatim', () => {
  const expectedIds = [
    'campbell-1957',
    'campbell-stanley-1963',
    'cook-campbell-1979',
    'shadish-2002',
    'barnett-2005',
    'bernal-2017',
    'appelbaum-2018'
  ];
  assert.deepEqual(REFERENCE_IDS, expectedIds);
  assert.equal(getAllReferences().length, 7);

  assert.equal(
    getReferenceById('campbell-1957').apa7,
    'Campbell, D. T. (1957). Factors relevant to the validity of experiments in social settings. Psychological Bulletin, 54(4), 297–312. https://doi.org/10.1037/h0040950'
  );
  assert.equal(
    getReferenceById('campbell-stanley-1963').apa7,
    'Campbell, D. T., & Stanley, J. C. (1963). Experimental and quasi-experimental designs for research. Rand McNally.'
  );
  assert.equal(getReferenceById('campbell-stanley-1963').doi, null);
  assert.equal(
    getReferenceById('cook-campbell-1979').apa7,
    'Cook, T. D., & Campbell, D. T. (1979). Quasi-experimentation: Design & analysis issues for field settings. Rand McNally.'
  );
  assert.equal(
    getReferenceById('shadish-2002').apa7,
    'Shadish, W. R., Cook, T. D., & Campbell, D. T. (2002). Experimental and quasi-experimental designs for generalized causal inference. Houghton Mifflin.'
  );
  assert.equal(
    getReferenceById('barnett-2005').doi,
    'https://doi.org/10.1093/ije/dyh299'
  );
  assert.equal(
    getReferenceById('bernal-2017').doi,
    'https://doi.org/10.1093/ije/dyw098'
  );
  assert.equal(
    getReferenceById('appelbaum-2018').doi,
    'https://doi.org/10.1037/amp0000191'
  );
});

test('references data and returned arrays are deeply frozen (immutable)', () => {
  assert.equal(Object.isFrozen(REFERENCES), true);
  assert.equal(Object.isFrozen(REFERENCE_IDS), true);
  for (const ref of REFERENCES) {
    assert.equal(Object.isFrozen(ref), true);
  }
  assert.throws(() => {
    REFERENCES.push({ id: 'fake-ref' });
  }, TypeError);
  assert.throws(() => {
    REFERENCES[0].year = 2099;
  }, TypeError);
});

test('getReferencesByDesign returns deterministic mapped references and safe empty array for unknown IDs', () => {
  for (const designId of DESIGN_IDS) {
    const first = getReferencesByDesign(designId);
    const second = getReferencesByDesign(designId);
    assert.equal(Object.isFrozen(first), true);
    assert.deepEqual(first, second);
    assert.ok(first.length >= 4);
    for (const ref of first) {
      assert.ok(REFERENCE_IDS.includes(ref.id));
    }
  }

  for (const invalidId of ['nonexistent', '', null, undefined, 123, '__proto__']) {
    const res = getReferencesByDesign(invalidId);
    assert.equal(Object.isFrozen(res), true);
    assert.deepEqual(res, []);
    assert.equal(getReferenceById(invalidId), null);
  }
});

test('getReferencesByIds deduplicates and ignores unknown IDs without inventing metadata', () => {
  const list = getReferencesByIds(['campbell-1957', 'unknown-id', 'campbell-1957', 'bernal-2017']);
  assert.equal(Object.isFrozen(list), true);
  assert.deepEqual(
    list.map((r) => r.id),
    ['campbell-1957', 'bernal-2017']
  );
  assert.deepEqual(getReferencesByIds('not-an-array'), []);
});

test('one-way dependency check: designCatalog.js must not import references.js', async () => {
  const catalogSource = await fs.readFile(path.join(__dirname, 'designCatalog.js'), 'utf8');
  const codeOnly = catalogSource
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  assert.equal(/references\.js/.test(codeOnly), false);
});
