import './styles/tokens.css';
import './styles/main.css';
import { createAppController } from './logic/appController.js';
import { createTactileAudio } from './logic/tactileAudio.js';
import { createShareAdapter } from './logic/shareSimulator.js';
import { translate } from './i18n/i18n.js';
import { clearAndAppend, el } from './components/domHelpers.js';
import { createMotionFx } from './components/motionFx.js';
import { createStudioHeader } from './components/StudioHeader.js';
import { createStudioFooter } from './components/StudioFooter.js';
import { createExplorerView } from './components/ExplorerView.js';
import { createCompareView } from './components/CompareView.js';
import { createCaseStudioView } from './components/CaseStudioView.js';
import { createBlueprintView } from './components/BlueprintView.js';

function resolveWorkspaceKey(activeTab) {
  if (activeTab === 'compare' || activeTab === 'cases' || activeTab === 'blueprint') {
    return activeTab;
  }
  return 'explorer';
}

/**
 * Menginisialisasi aplikasi flagship Obsidian Editorial Studio pada root #app
 * dengan satu sumber state utama (appController) serta cleanup lengkap.
 */
export function bootstrapApp({
  documentObj = typeof document !== 'undefined' ? document : null,
  windowObj = typeof window !== 'undefined' ? window : null,
  navigatorObj = typeof navigator !== 'undefined' ? navigator : null
} = {}) {
  const controller = createAppController();
  const initialState = controller.getState();

  const AudioContextCtor = windowObj
    ? windowObj.AudioContext || windowObj.webkitAudioContext || null
    : null;
  const audio = createTactileAudio({ AudioContextCtor });

  const clipboard =
    navigatorObj && navigatorObj.clipboard ? navigatorObj.clipboard : null;
  const shareFn =
    navigatorObj && typeof navigatorObj.share === 'function'
      ? (data) => navigatorObj.share(data)
      : null;
  const shareAdapter = createShareAdapter({
    clipboard,
    shareFn,
    documentObj
  });

  if (!documentObj) {
    return Object.freeze({
      controller,
      audio,
      shareAdapter,
      rootElement: null,
      destroy: () => {
        audio.cleanup();
      }
    });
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

  if (!rootElement) {
    return Object.freeze({
      controller,
      audio,
      shareAdapter,
      rootElement: null,
      destroy: () => {
        audio.cleanup();
      }
    });
  }

  const shellEl = el(documentObj, 'div', { className: 'studio-shell' });
  const skipLink = el(documentObj, 'a', {
    className: 'skip-link',
    href: '#studio-main-content'
  });

  const header = createStudioHeader({
    documentObj,
    controller,
    audio,
    shareAdapter
  });

  const mainEl = el(documentObj, 'main', {
    id: 'studio-main-content',
    className: 'studio-main',
    tabindex: '-1'
  });

  const footer = createStudioFooter({
    documentObj,
    initialState
  });

  shellEl.append(skipLink, header.element, mainEl, footer.element);
  clearAndAppend(rootElement, shellEl);

  const views = {
    explorer: createExplorerView({ documentObj, windowObj, controller, audio }),
    compare: createCompareView({ documentObj, windowObj, controller, audio }),
    cases: createCaseStudioView({ documentObj, controller, audio }),
    blueprint: createBlueprintView({ documentObj, windowObj, controller, audio })
  };

  let mountedWorkspaceKey = null;

  const motionFx = createMotionFx(shellEl, { windowObj, documentObj });

  function syncDocumentChrome(state) {
    if (rootDoc) {
      rootDoc.lang = state.language;
      rootDoc.setAttribute('data-theme', state.theme);
    }
    if (documentObj.title !== undefined) {
      documentObj.title = `${translate('project.name', state.language)} — YM`;
    }
    skipLink.textContent = translate('ui.a11y.skipToContent', state.language);
    mainEl.setAttribute(
      'aria-label',
      translate('ui.a11y.workspaceRegion', state.language)
    );
  }

  function renderApp(state) {
    syncDocumentChrome(state);
    header.update(state);
    footer.update(state);

    const workspaceKey = resolveWorkspaceKey(state.activeTab);
    const activeView = views[workspaceKey];
    if (mountedWorkspaceKey !== workspaceKey) {
      mountedWorkspaceKey = workspaceKey;
      clearAndAppend(mainEl, activeView.element);
    }
    activeView.update(state);
    motionFx.refresh();
  }

  const unsubscribe = controller.subscribe((nextState) => {
    renderApp(nextState);
  });

  renderApp(initialState);

  function destroy() {
    unsubscribe();
    motionFx.destroy();
    header.destroy();
    footer.destroy();
    views.explorer.destroy();
    views.compare.destroy();
    views.cases.destroy();
    views.blueprint.destroy();
    audio.cleanup();
  }

  return Object.freeze({
    controller,
    audio,
    shareAdapter,
    rootElement,
    destroy
  });
}

if (typeof document !== 'undefined') {
  bootstrapApp();
}
