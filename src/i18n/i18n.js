import idDictionary from './id.js';
import enDictionary from './en.js';

/**
 * Sistem i18n dwibahasa in-memory (Bahasa Indonesia default, Inggris sekunder).
 * Tidak menggunakan penyimpanan persisten (localStorage/sessionStorage/Cookies/IndexedDB).
 */

export const SUPPORTED_LANGUAGES = Object.freeze(['id', 'en']);

export const DEFAULT_LANGUAGE = 'id';

export const DICTIONARIES = Object.freeze({
  id: idDictionary,
  en: enDictionary
});

/**
 * Menormalkan kode bahasa dan melakukan fallback aman ke `'id'`.
 * @param {string} [language]
 * @returns {'id'|'en'}
 */
export function normalizeLanguage(language) {
  return language === 'en' ? 'en' : DEFAULT_LANGUAGE;
}

function resolvePath(tree, key) {
  if (typeof key !== 'string' || key.length === 0) {
    return undefined;
  }
  const segments = key.split('.');
  let current = tree;
  for (const segment of segments) {
    if (
      current === null ||
      typeof current !== 'object' ||
      !Object.hasOwn(current, segment)
    ) {
      return undefined;
    }
    current = current[segment];
  }
  return current;
}

/**
 * Mengumpulkan seluruh leaf key bertipe primitif dalam kamus secara deterministik.
 * @param {object} [dictionary]
 * @param {string} [prefix]
 * @returns {readonly string[]}
 */
export function getLeafKeys(dictionary = idDictionary, prefix = '') {
  const keys = [];
  if (!dictionary || typeof dictionary !== 'object') {
    return Object.freeze(keys);
  }
  for (const prop of Object.keys(dictionary)) {
    const fullKey = prefix ? `${prefix}.${prop}` : prop;
    const value = dictionary[prop];
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...getLeafKeys(value, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return Object.freeze(keys);
}

/**
 * Memeriksa apakah suatu leaf key tersedia sebagai string tidak kosong.
 * @param {string} key
 * @param {string} [language='id']
 * @returns {boolean}
 */
export function hasKey(key, language = DEFAULT_LANGUAGE) {
  const lang = normalizeLanguage(language);
  const resolved = resolvePath(DICTIONARIES[lang], key);
  return typeof resolved === 'string' && resolved.length > 0;
}

/**
 * Mengambil terjemahan untuk key tertentu dengan fallback ke kamus `'id'`
 * dan mengembalikan key apa adanya jika key tidak ditemukan.
 * @param {string} key
 * @param {string} [language='id']
 * @returns {string}
 */
export function translate(key, language = DEFAULT_LANGUAGE) {
  if (typeof key !== 'string' || key.length === 0) {
    return '';
  }
  const lang = normalizeLanguage(language);
  const localized = resolvePath(DICTIONARIES[lang], key);
  if (typeof localized === 'string') {
    return localized;
  }
  const fallback = resolvePath(DICTIONARIES[DEFAULT_LANGUAGE], key);
  if (typeof fallback === 'string') {
    return fallback;
  }
  return key;
}

/**
 * Membuat pengelola state bahasa in-memory yang deterministik.
 * @param {string} [initialLanguage='id']
 * @returns {object}
 */
export function createI18n(initialLanguage = DEFAULT_LANGUAGE) {
  let currentLanguage = normalizeLanguage(initialLanguage);

  return Object.freeze({
    getLanguage: () => currentLanguage,
    setLanguage: (nextLanguage) => {
      currentLanguage = normalizeLanguage(nextLanguage);
      return currentLanguage;
    },
    t: (key) => translate(key, currentLanguage),
    has: (key) => hasKey(key, currentLanguage)
  });
}
