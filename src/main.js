import './styles/tokens.css';
import { createAppController } from './logic/appController.js';

/**
 * Entry point minimal Fase 1.
 * Menginisialisasi controller state serta atribut bahasa/tema awal pada dokumen
 * tanpa merakit antarmuka flagship Commit #2.
 *
 * @param {Document} [documentObj]
 * @returns {{ controller: object, rootElement: Element|null }}
 */
export function bootstrapApp(documentObj = typeof document !== 'undefined' ? document : null) {
  const controller = createAppController();
  const initialState = controller.getState();

  if (!documentObj) {
    return { controller, rootElement: null };
  }

  const rootDoc = documentObj.documentElement;
  if (rootDoc) {
    rootDoc.lang = initialState.language;
    rootDoc.setAttribute('data-theme', initialState.theme);
  }

  const rootElement =
    typeof documentObj.getElementById === 'function'
      ? documentObj.getElementById('app')
      : null;

  return { controller, rootElement };
}

if (typeof document !== 'undefined') {
  bootstrapApp(document);
}
