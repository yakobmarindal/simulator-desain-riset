/**
 * Fitur Share Zero-Tracking (shareSimulator.js)
 *
 * Modul ini sengaja terisolasi total dari `blueprintSheet.js` dan `appController.js`
 * sehingga tidak pernah membaca maupun membagikan draf penelitian pengguna.
 */

export const CANONICAL_URL = 'https://simulator-desain-riset.netlify.app';

export const SUPPORTED_SHARE_LANGUAGES = Object.freeze(['id', 'en']);

const SHARE_COPY = Object.freeze({
  id: Object.freeze({
    title: 'Simulator Interaktif Desain Riset & Validitas Internal — YM',
    text: [
      '*Simulator Interaktif Desain Riset & Validitas Internal* (YM)',
      '',
      'Alat bantu edukasi metodologi penelitian psikologi kuantitatif (100% client-side, tanpa pelacakan):',
      '• Katalog 9 desain pra-eksperimen, kuasi-eksperimen, dan eksperimen murni (notasi Campbell–Stanley)',
      '• Evaluasi profil 8 ancaman validitas internal secara terstruktur',
      '• 4 studi kasus metodologis dan lembar rancangan riset in-memory',
      '',
      'Catatan: Aplikasi ini mendukung pemahaman metodologis, bukan penilaian otomatis yang menjamin validitas atau inferensi kausal.'
    ].join('\n')
  }),
  en: Object.freeze({
    title: 'Interactive Research Design & Internal Validity Simulator — YM',
    text: [
      '*Interactive Research Design & Internal Validity Simulator* (YM)',
      '',
      'Educational tool for quantitative psychological research methodology (100% client-side, zero-tracking):',
      '• Catalog of 9 pre-experimental, quasi-experimental, and true-experimental designs (Campbell–Stanley notation)',
      '• Structured evaluation across 8 internal validity threats',
      '• 4 methodological case studies and an in-memory research blueprint sheet',
      '',
      'Note: Designed to support methodological reasoning rather than automatically certify research validity or causal inference.'
    ].join('\n')
  })
});

function resolveLanguage(language) {
  return language === 'en' ? 'en' : 'id';
}

/**
 * Membangun payload undangan Share yang murni dan deterministik.
 * Hanya menerima bahasa dan tidak mengakses state rancangan pengguna.
 * @param {string} [language='id']
 * @returns {Readonly<{ title: string, text: string, url: string, clipboardText: string }>}
 */
export function buildSharePayload(language = 'id') {
  const lang = resolveLanguage(language);
  const template = SHARE_COPY[lang];
  const clipboardText = `${template.text}\n\n${CANONICAL_URL}`;

  return Object.freeze({
    title: template.title,
    text: template.text,
    url: CANONICAL_URL,
    clipboardText
  });
}

function tryDocumentFallbackCopy(documentObj, text) {
  if (
    !documentObj ||
    typeof documentObj.createElement !== 'function' ||
    !documentObj.body ||
    typeof documentObj.body.appendChild !== 'function' ||
    typeof documentObj.execCommand !== 'function'
  ) {
    return Object.freeze({ ok: false, method: 'none', status: 'unavailable' });
  }

  let textarea = null;
  try {
    textarea = documentObj.createElement('textarea');
    textarea.value = text;
    if (typeof textarea.setAttribute === 'function') {
      textarea.setAttribute('readonly', '');
    }
    if (textarea.style && typeof textarea.style === 'object') {
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      textarea.style.pointerEvents = 'none';
    }
    documentObj.body.appendChild(textarea);
    if (typeof textarea.focus === 'function') {
      textarea.focus();
    }
    if (typeof textarea.select === 'function') {
      textarea.select();
    }
    const copied = documentObj.execCommand('copy') === true;
    return Object.freeze({
      ok: copied,
      method: 'execCommand',
      status: copied ? 'copied' : 'failed'
    });
  } catch {
    return Object.freeze({ ok: false, method: 'execCommand', status: 'failed' });
  } finally {
    if (textarea && typeof documentObj.body.removeChild === 'function') {
      try {
        documentObj.body.removeChild(textarea);
      } catch {
        // Abaikan jika elemen sudah dilepas
      }
    }
  }
}

/**
 * Membuat adapter Share dengan dependency injection.
 * @param {{ clipboard?: object|null, shareFn?: Function|null, documentObj?: object|null }} [deps]
 * @returns {object}
 */
export function createShareAdapter({
  clipboard = null,
  shareFn = null,
  documentObj = null
} = {}) {
  async function copyInvite(language = 'id') {
    const payload = buildSharePayload(language);

    if (clipboard && typeof clipboard.writeText === 'function') {
      try {
        await clipboard.writeText(payload.clipboardText);
        return Object.freeze({
          ok: true,
          method: 'clipboard',
          status: 'copied',
          payload
        });
      } catch {
        // Lanjutkan ke fallback textarea sementara bila tersedia
      }
    }

    const fallback = tryDocumentFallbackCopy(documentObj, payload.clipboardText);
    return Object.freeze({
      ok: fallback.ok,
      method: fallback.method,
      status: fallback.status,
      payload
    });
  }

  async function nativeShare(language = 'id') {
    const payload = buildSharePayload(language);

    if (typeof shareFn !== 'function') {
      return Object.freeze({
        ok: false,
        status: 'unavailable',
        payload
      });
    }

    try {
      await shareFn({
        title: payload.title,
        text: payload.text,
        url: payload.url
      });
      return Object.freeze({
        ok: true,
        status: 'shared',
        payload
      });
    } catch (error) {
      if (error && error.name === 'AbortError') {
        return Object.freeze({
          ok: false,
          status: 'cancelled',
          payload
        });
      }
      return Object.freeze({
        ok: false,
        status: 'failed',
        payload
      });
    }
  }

  return Object.freeze({
    copyInvite,
    nativeShare
  });
}
