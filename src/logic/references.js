import { getDesignById } from './designCatalog.js';

/**
 * Tujuh Referensi Kanonis APA 7.
 * Seluruh metadata dijaga persis sesuai spesifikasi proyek tanpa penambahan atau perubahan.
 */

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const propNames = Object.getOwnPropertyNames(value);
  for (const name of propNames) {
    const prop = value[name];
    if (prop !== null && typeof prop === 'object') {
      deepFreeze(prop);
    }
  }
  return Object.freeze(value);
}

const RAW_REFERENCES = [
  {
    id: 'campbell-1957',
    authors: 'Campbell, D. T.',
    year: 1957,
    title: 'Factors relevant to the validity of experiments in social settings',
    source: 'Psychological Bulletin',
    volume: '54',
    issue: '4',
    pages: '297–312',
    publisher: null,
    doi: 'https://doi.org/10.1037/h0040950',
    apa7: 'Campbell, D. T. (1957). Factors relevant to the validity of experiments in social settings. Psychological Bulletin, 54(4), 297–312. https://doi.org/10.1037/h0040950'
  },
  {
    id: 'campbell-stanley-1963',
    authors: 'Campbell, D. T., & Stanley, J. C.',
    year: 1963,
    title: 'Experimental and quasi-experimental designs for research',
    source: null,
    volume: null,
    issue: null,
    pages: null,
    publisher: 'Rand McNally',
    doi: null,
    apa7: 'Campbell, D. T., & Stanley, J. C. (1963). Experimental and quasi-experimental designs for research. Rand McNally.'
  },
  {
    id: 'cook-campbell-1979',
    authors: 'Cook, T. D., & Campbell, D. T.',
    year: 1979,
    title: 'Quasi-experimentation: Design & analysis issues for field settings',
    source: null,
    volume: null,
    issue: null,
    pages: null,
    publisher: 'Rand McNally',
    doi: null,
    apa7: 'Cook, T. D., & Campbell, D. T. (1979). Quasi-experimentation: Design & analysis issues for field settings. Rand McNally.'
  },
  {
    id: 'shadish-2002',
    authors: 'Shadish, W. R., Cook, T. D., & Campbell, D. T.',
    year: 2002,
    title: 'Experimental and quasi-experimental designs for generalized causal inference',
    source: null,
    volume: null,
    issue: null,
    pages: null,
    publisher: 'Houghton Mifflin',
    doi: null,
    apa7: 'Shadish, W. R., Cook, T. D., & Campbell, D. T. (2002). Experimental and quasi-experimental designs for generalized causal inference. Houghton Mifflin.'
  },
  {
    id: 'barnett-2005',
    authors: 'Barnett, A. G., van der Pols, J. C., & Dobson, A. J.',
    year: 2005,
    title: 'Regression to the mean: What it is and how to deal with it',
    source: 'International Journal of Epidemiology',
    volume: '34',
    issue: '1',
    pages: '215–220',
    publisher: null,
    doi: 'https://doi.org/10.1093/ije/dyh299',
    apa7: 'Barnett, A. G., van der Pols, J. C., & Dobson, A. J. (2005). Regression to the mean: What it is and how to deal with it. International Journal of Epidemiology, 34(1), 215–220. https://doi.org/10.1093/ije/dyh299'
  },
  {
    id: 'bernal-2017',
    authors: 'Lopez Bernal, J., Cummins, S., & Gasparrini, A.',
    year: 2017,
    title: 'Interrupted time series regression for the evaluation of public health interventions: A tutorial',
    source: 'International Journal of Epidemiology',
    volume: '46',
    issue: '1',
    pages: '348–355',
    publisher: null,
    doi: 'https://doi.org/10.1093/ije/dyw098',
    apa7: 'Lopez Bernal, J., Cummins, S., & Gasparrini, A. (2017). Interrupted time series regression for the evaluation of public health interventions: A tutorial. International Journal of Epidemiology, 46(1), 348–355. https://doi.org/10.1093/ije/dyw098'
  },
  {
    id: 'appelbaum-2018',
    authors: 'Appelbaum, M., Cooper, H., Kline, R. B., Mayo-Wilson, E., Nezu, A. M., & Rao, S. M.',
    year: 2018,
    title: 'Journal article reporting standards for quantitative research in psychology: The APA Publications and Communications Board task force report',
    source: 'American Psychologist',
    volume: '73',
    issue: '1',
    pages: '3–25',
    publisher: null,
    doi: 'https://doi.org/10.1037/amp0000191',
    apa7: 'Appelbaum, M., Cooper, H., Kline, R. B., Mayo-Wilson, E., Nezu, A. M., & Rao, S. M. (2018). Journal article reporting standards for quantitative research in psychology: The APA Publications and Communications Board task force report. American Psychologist, 73(1), 3–25. https://doi.org/10.1037/amp0000191'
  }
];

export const REFERENCES = deepFreeze(RAW_REFERENCES);

export const REFERENCE_IDS = Object.freeze(REFERENCES.map((ref) => ref.id));

const REFERENCE_BY_ID = Object.freeze(
  Object.fromEntries(REFERENCES.map((ref) => [ref.id, ref]))
);

/**
 * Mengembalikan seluruh tujuh referensi kanonis APA 7 dalam struktur beku.
 * @returns {readonly object[]}
 */
export function getAllReferences() {
  return REFERENCES;
}

/**
 * Mengembalikan satu referensi berdasarkan ID, atau null jika tidak ditemukan.
 * @param {string} referenceId
 * @returns {object|null}
 */
export function getReferenceById(referenceId) {
  if (typeof referenceId !== 'string' || !Object.hasOwn(REFERENCE_BY_ID, referenceId)) {
    return null;
  }
  return REFERENCE_BY_ID[referenceId];
}

/**
 * Mengembalikan daftar referensi unik sesuai urutan ID yang diberikan secara aman.
 * @param {readonly string[]} referenceIds
 * @returns {readonly object[]}
 */
export function getReferencesByIds(referenceIds) {
  if (!Array.isArray(referenceIds)) {
    return Object.freeze([]);
  }
  const seen = new Set();
  const collected = [];
  for (const id of referenceIds) {
    if (typeof id === 'string' && !seen.has(id) && Object.hasOwn(REFERENCE_BY_ID, id)) {
      seen.add(id);
      collected.push(REFERENCE_BY_ID[id]);
    }
  }
  return Object.freeze(collected);
}

/**
 * Mengembalikan referensi APA 7 yang dipetakan untuk sebuah designId.
 * Jika designId tidak dikenal, mengembalikan array beku kosong tanpa referensi palsu.
 * @param {string} designId
 * @returns {readonly object[]}
 */
export function getReferencesByDesign(designId) {
  const design = getDesignById(designId);
  if (!design) {
    return Object.freeze([]);
  }
  return getReferencesByIds(design.referenceIds);
}
