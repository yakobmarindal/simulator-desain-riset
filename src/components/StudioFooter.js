import { translate } from '../i18n/i18n.js';
import { createMonogramSvg, el } from './domHelpers.js';

export function createStudioFooter({ documentObj, initialState }) {
  const footerEl = el(documentObj, 'footer', { className: 'studio-footer' });
  const innerEl = el(documentObj, 'div', { className: 'studio-footer-inner' });

  const identityEl = el(documentObj, 'div', { className: 'footer-identity' });
  const monogramWrap = el(documentObj, 'span', { className: 'brand-monogram' });
  monogramWrap.appendChild(createMonogramSvg(documentObj, 22));

  const identityText = el(documentObj, 'div');
  const creatorLine = el(documentObj, 'p', {
    className: 'brand-title',
    textContent: 'Yakob Yenbiser Marindal'
  });
  const institutionLine = el(documentObj, 'p', {
    className: 'meta-badge-row'
  });
  identityText.append(creatorLine, institutionLine);
  identityEl.append(monogramWrap, identityText);

  const noticesEl = el(documentObj, 'div', { className: 'footer-notices' });
  const badgeRow = el(documentObj, 'div', { className: 'badge-row' });
  const zeroTrackingBadge = el(documentObj, 'span', {
    className: 'meta-badge meta-badge-accent'
  });
  const licenseBadge = el(documentObj, 'span', { className: 'meta-badge' });
  badgeRow.append(zeroTrackingBadge, licenseBadge);

  const nonClinicalNote = el(documentObj, 'p');
  const scopeNote = el(documentObj, 'p');
  noticesEl.append(badgeRow, nonClinicalNote, scopeNote);

  innerEl.append(identityEl, noticesEl);
  footerEl.appendChild(innerEl);

  function render(state) {
    const lang = state.language;
    const t = (key) => translate(key, lang);
    creatorLine.textContent = t('project.creator');
    institutionLine.textContent = `${t('ui.footer.institution')} · ${t('project.portfolioPosition')}`;
    zeroTrackingBadge.textContent = t('ui.footer.zeroTrackingBadge');
    licenseBadge.textContent = t('project.license');
    nonClinicalNote.textContent = t('ui.footer.nonClinicalNotice');
    scopeNote.textContent = t('ethics.educationalScope');
  }

  render(initialState);

  return Object.freeze({
    element: footerEl,
    update: render,
    destroy: () => {}
  });
}
