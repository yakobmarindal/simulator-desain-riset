import { translate } from '../i18n/i18n.js';
import { buildSharePayload } from '../logic/shareSimulator.js';
import {
  clearAndAppend,
  createMonogramSvg,
  createUiIconSvg,
  el
} from './domHelpers.js';

const WORKSPACES = Object.freeze([
  { tabId: 'catalog', labelKey: 'ui.header.workspaces.explorer' },
  { tabId: 'compare', labelKey: 'ui.header.workspaces.compare' },
  { tabId: 'cases', labelKey: 'ui.header.workspaces.cases' },
  { tabId: 'blueprint', labelKey: 'ui.header.workspaces.blueprint' }
]);

function normalizeWorkspaceTab(activeTab) {
  if (activeTab === 'validity' || activeTab === 'references') {
    return 'catalog';
  }
  return activeTab;
}

export function createStudioHeader({
  documentObj,
  controller,
  audio,
  shareAdapter
}) {
  const headerEl = el(documentObj, 'header', { className: 'studio-header' });
  const innerEl = el(documentObj, 'div', { className: 'studio-header-inner' });
  headerEl.appendChild(innerEl);

  let currentState = controller.getState();
  let shareOpen = false;
  let shareStatusKey = '';
  let headerNoteKey = '';

  const brandWrap = el(documentObj, 'div', { className: 'brand-cluster' });
  const monogramBox = el(documentObj, 'span', { className: 'brand-monogram' });
  monogramBox.appendChild(createMonogramSvg(documentObj, 24));
  const brandText = el(documentObj, 'div', { className: 'brand-text' });
  const brandKicker = el(documentObj, 'span', { className: 'brand-kicker' });
  const brandTitle = el(documentObj, 'span', { className: 'brand-title' });
  brandText.append(brandKicker, brandTitle);
  brandWrap.append(monogramBox, brandText);

  const navEl = el(documentObj, 'nav', { className: 'workspace-nav' });
  const navButtons = new Map();
  for (const ws of WORKSPACES) {
    const btn = el(documentObj, 'button', {
      type: 'button',
      className: 'nav-tab-btn',
      dataset: { tab: ws.tabId }
    });
    btn.addEventListener('click', () => {
      const res = controller.setActiveTab(ws.tabId);
      if (res.changed && controller.getState().audioEnabled && audio) {
        audio.playProfile('select');
      }
    });
    navButtons.set(ws.tabId, btn);
    navEl.appendChild(btn);
  }

  const controlsWrap = el(documentObj, 'div', { className: 'studio-controls' });

  const langGroup = el(documentObj, 'div', {
    className: 'lang-group',
    role: 'group'
  });
  const langIdBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'lang-btn',
    textContent: 'ID',
    dataset: { lang: 'id' }
  });
  const langEnBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'lang-btn',
    textContent: 'EN',
    dataset: { lang: 'en' }
  });
  langIdBtn.addEventListener('click', () => {
    const res = controller.setLanguage('id');
    if (res.changed && controller.getState().audioEnabled && audio) {
      audio.playProfile('toggle');
    }
  });
  langEnBtn.addEventListener('click', () => {
    const res = controller.setLanguage('en');
    if (res.changed && controller.getState().audioEnabled && audio) {
      audio.playProfile('toggle');
    }
  });
  langGroup.append(langIdBtn, langEnBtn);

  const themeBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'control-btn'
  });
  themeBtn.addEventListener('click', () => {
    const nextTheme = controller.getState().theme === 'dark' ? 'light' : 'dark';
    const res = controller.setTheme(nextTheme);
    if (res.changed && controller.getState().audioEnabled && audio) {
      audio.playProfile('toggle');
    }
  });

  const audioBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'control-btn'
  });
  audioBtn.addEventListener('click', () => {
    headerNoteKey = '';
    const isCurrentlyEnabled = controller.getState().audioEnabled;
    if (!isCurrentlyEnabled) {
      if (!audio) {
        headerNoteKey = 'ui.header.audioUnavailable';
        render(controller.getState());
        return;
      }
      const enableResult = audio.enable();
      if (!enableResult.ok) {
        headerNoteKey = 'ui.header.audioUnavailable';
        render(controller.getState());
        return;
      }
      controller.setAudioEnabled(true);
      audio.playProfile('toggle');
    } else {
      if (audio) {
        audio.disable();
      }
      controller.setAudioEnabled(false);
    }
  });

  const shareToggleBtn = el(documentObj, 'button', {
    type: 'button',
    id: 'share-toggle-btn',
    className: 'control-btn',
    'aria-controls': 'share-panel',
    'aria-expanded': 'false'
  });

  // Non-modal Share disclosure panel
  const sharePanel = el(documentObj, 'section', {
    id: 'share-panel',
    className: 'share-panel',
    hidden: true
  });
  const sharePanelHead = el(documentObj, 'div', { className: 'share-panel-header' });
  const shareTitle = el(documentObj, 'h2', {
    id: 'share-panel-title',
    className: 'share-panel-title'
  });
  sharePanel.setAttribute('aria-labelledby', 'share-panel-title');

  const shareCloseIconBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'icon-btn'
  });
  shareCloseIconBtn.appendChild(createUiIconSvg(documentObj, 'close', 16));
  sharePanelHead.append(shareTitle, shareCloseIconBtn);

  const previewLabel = el(documentObj, 'label', {
    className: 'share-preview-label',
    for: 'share-preview-textarea'
  });
  const previewTextarea = el(documentObj, 'textarea', {
    id: 'share-preview-textarea',
    className: 'share-preview-textarea',
    readonly: true,
    rows: '6'
  });
  const privacyNote = el(documentObj, 'p', { className: 'share-privacy-note' });

  const shareActions = el(documentObj, 'div', { className: 'share-actions' });
  const copyBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'primary-btn'
  });
  const nativeShareBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'secondary-btn'
  });
  const closeBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'secondary-btn'
  });
  shareActions.append(copyBtn, nativeShareBtn, closeBtn);

  const shareStatus = el(documentObj, 'p', {
    className: 'share-status',
    role: 'status',
    'aria-live': 'polite'
  });

  sharePanel.append(
    sharePanelHead,
    previewLabel,
    previewTextarea,
    privacyNote,
    shareActions,
    shareStatus
  );

  function setShareOpen(nextOpen, { restoreFocus = false } = {}) {
    shareOpen = Boolean(nextOpen);
    if (shareOpen) {
      shareStatusKey = '';
      sharePanel.removeAttribute('hidden');
      shareToggleBtn.setAttribute('aria-expanded', 'true');
    } else {
      sharePanel.setAttribute('hidden', '');
      shareToggleBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus && typeof shareToggleBtn.focus === 'function') {
        shareToggleBtn.focus();
      }
    }
    if (controller.getState().audioEnabled && audio) {
      audio.playProfile('toggle');
    }
  }

  shareToggleBtn.addEventListener('click', () => {
    setShareOpen(!shareOpen, { restoreFocus: false });
    render(controller.getState());
  });

  shareCloseIconBtn.addEventListener('click', () => {
    setShareOpen(false, { restoreFocus: true });
    render(controller.getState());
  });

  closeBtn.addEventListener('click', () => {
    setShareOpen(false, { restoreFocus: true });
    render(controller.getState());
  });

  copyBtn.addEventListener('click', async () => {
    if (!shareAdapter) {
      shareStatusKey = 'ui.share.statusCopyFailed';
      render(controller.getState());
      return;
    }
    const lang = controller.getState().language;
    const result = await shareAdapter.copyInvite(lang);
    shareStatusKey = result.ok ? 'ui.share.statusCopied' : 'ui.share.statusCopyFailed';
    if (controller.getState().audioEnabled && audio) {
      audio.playProfile(result.ok ? 'select' : 'warning');
    }
    render(controller.getState());
  });

  nativeShareBtn.addEventListener('click', async () => {
    if (!shareAdapter) {
      shareStatusKey = 'ui.share.statusShareUnavailable';
      render(controller.getState());
      return;
    }
    const lang = controller.getState().language;
    const result = await shareAdapter.nativeShare(lang);
    if (result.ok) {
      shareStatusKey = 'ui.share.statusShared';
    } else if (result.status === 'cancelled') {
      shareStatusKey = 'ui.share.statusCancelled';
    } else if (result.status === 'unavailable') {
      shareStatusKey = 'ui.share.statusShareUnavailable';
    } else {
      shareStatusKey = 'ui.share.statusShareFailed';
    }
    if (controller.getState().audioEnabled && audio && result.ok) {
      audio.playProfile('controlled');
    }
    render(controller.getState());
  });

  function onDocumentKeyDown(event) {
    if (event.key === 'Escape' && shareOpen) {
      setShareOpen(false, { restoreFocus: true });
      render(controller.getState());
    }
  }

  documentObj.addEventListener('keydown', onDocumentKeyDown);

  controlsWrap.append(langGroup, themeBtn, audioBtn, shareToggleBtn);

  const headerNote = el(documentObj, 'p', {
    className: 'header-feedback',
    role: 'status',
    'aria-live': 'polite'
  });

  innerEl.append(brandWrap, navEl, controlsWrap, headerNote, sharePanel);

  function render(state) {
    currentState = state;
    const lang = state.language;
    const t = (key) => translate(key, lang);

    brandKicker.textContent = t('ui.header.studioTag');
    brandTitle.textContent = t('project.name');
    navEl.setAttribute('aria-label', t('ui.a11y.mainNavigation'));

    const activeWorkspace = normalizeWorkspaceTab(state.activeTab);
    for (const ws of WORKSPACES) {
      const btn = navButtons.get(ws.tabId);
      btn.textContent = t(ws.labelKey);
      if (ws.tabId === activeWorkspace) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    }

    langGroup.setAttribute('aria-label', t('ui.header.langLabel'));
    langIdBtn.setAttribute('aria-pressed', String(lang === 'id'));
    langEnBtn.setAttribute('aria-pressed', String(lang === 'en'));
    langIdBtn.setAttribute('aria-label', t('language.id'));
    langEnBtn.setAttribute('aria-label', t('language.en'));

    const isLight = state.theme === 'light';
    themeBtn.setAttribute('aria-pressed', String(isLight));
    themeBtn.setAttribute(
      'aria-label',
      isLight ? t('ui.header.themeToDark') : t('ui.header.themeToLight')
    );
    clearAndAppend(themeBtn, [
      createUiIconSvg(documentObj, isLight ? 'sun' : 'moon', 15),
      el(documentObj, 'span', {
        textContent: isLight ? t('theme.light') : t('theme.dark')
      })
    ]);

    audioBtn.setAttribute('aria-pressed', String(state.audioEnabled));
    audioBtn.setAttribute('aria-label', t('ui.header.audioToggleAria'));
    clearAndAppend(audioBtn, [
      createUiIconSvg(documentObj, state.audioEnabled ? 'audioOn' : 'audioOff', 15),
      el(documentObj, 'span', {
        textContent: state.audioEnabled ? t('ui.header.audioOn') : t('ui.header.audioOff')
      })
    ]);

    clearAndAppend(shareToggleBtn, [
      createUiIconSvg(documentObj, 'share', 15),
      el(documentObj, 'span', { textContent: t('ui.header.shareButton') })
    ]);

    shareTitle.textContent = t('ui.share.panelTitle');
    shareCloseIconBtn.setAttribute('aria-label', t('ui.a11y.closePanel'));
    previewLabel.textContent = t('ui.share.previewLabel');
    // Strictly populated from buildSharePayload(lang); never reads blueprintDraft
    const payload = buildSharePayload(lang);
    previewTextarea.value = payload.clipboardText;
    privacyNote.textContent = t('ui.share.privacyStatement');

    clearAndAppend(copyBtn, [
      createUiIconSvg(documentObj, 'copy', 15),
      el(documentObj, 'span', { textContent: t('ui.share.copyBtn') })
    ]);
    clearAndAppend(nativeShareBtn, [
      createUiIconSvg(documentObj, 'share', 15),
      el(documentObj, 'span', { textContent: t('ui.share.nativeShareBtn') })
    ]);
    closeBtn.textContent = t('ui.share.closeBtn');
    shareStatus.textContent = shareStatusKey ? t(shareStatusKey) : '';
    headerNote.textContent = headerNoteKey ? t(headerNoteKey) : '';
    headerNote.hidden = !headerNoteKey;
  }

  render(currentState);

  return Object.freeze({
    element: headerEl,
    update: render,
    isShareOpen: () => shareOpen,
    destroy: () => {
      documentObj.removeEventListener('keydown', onDocumentKeyDown);
    }
  });
}
