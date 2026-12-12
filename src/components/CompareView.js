import { translate } from '../i18n/i18n.js';
import { getAllDesigns, getDesignById } from '../logic/designCatalog.js';
import {
  compareDesigns,
  computeControlSummary
} from '../logic/validityEngine.js';
import { clearAndAppend, createUiIconSvg, el } from './domHelpers.js';
import { createNotationCanvas } from './NotationCanvas.js';

export function createCompareView({
  documentObj,
  windowObj = typeof window !== 'undefined' ? window : null,
  controller,
  audio = null
}) {
  const rootEl = el(documentObj, 'div', { className: 'workspace-stack' });

  // Header & Selectors
  const introCard = el(documentObj, 'section', { className: 'studio-card fx-spotlight' });
  const kicker = el(documentObj, 'p', { className: 'section-kicker' });
  const titleEl = el(documentObj, 'h1', { className: 'hero-title' });
  const subtitleEl = el(documentObj, 'p', { className: 'hero-lead' });

  const selectorsRow = el(documentObj, 'div', {
    className: 'compare-selectors',
    style: 'margin-top: 1rem;'
  });
  const groupA = el(documentObj, 'div', { className: 'field-group' });
  const labelA = el(documentObj, 'label', {
    className: 'field-label',
    for: 'compare-select-a'
  });
  const selectA = el(documentObj, 'select', {
    id: 'compare-select-a',
    className: 'studio-select'
  });
  groupA.append(labelA, selectA);

  const swapBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'secondary-btn'
  });

  const groupB = el(documentObj, 'div', { className: 'field-group' });
  const labelB = el(documentObj, 'label', {
    className: 'field-label',
    for: 'compare-select-b'
  });
  const selectB = el(documentObj, 'select', {
    id: 'compare-select-b',
    className: 'studio-select'
  });
  groupB.append(labelB, selectB);

  selectorsRow.append(groupA, swapBtn, groupB);

  const sameBanner = el(documentObj, 'p', {
    className: 'guard-banner',
    style: 'margin-top: 1rem;',
    hidden: true
  });

  introCard.append(kicker, titleEl, subtitleEl, selectorsRow, sameBanner);

  // Side-by-side Notation Diagrams
  const diagramsGrid = el(documentObj, 'section', { className: 'compare-diagrams-grid' });
  const cardA = el(documentObj, 'div', { className: 'studio-card fx-spotlight' });
  const cardAHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const cardASummary = el(documentObj, 'div', {
    className: 'badge-row',
    style: 'margin: 0.75rem 0;'
  });
  const canvasA = createNotationCanvas({
    documentObj,
    windowObj,
    audio,
    compact: true
  });
  cardA.append(cardAHeading, cardASummary, canvasA.element);

  const cardB = el(documentObj, 'div', { className: 'studio-card fx-spotlight' });
  const cardBHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const cardBSummary = el(documentObj, 'div', {
    className: 'badge-row',
    style: 'margin: 0.75rem 0;'
  });
  const canvasB = createNotationCanvas({
    documentObj,
    windowObj,
    audio,
    compact: true
  });
  cardB.append(cardBHeading, cardBSummary, canvasB.element);
  diagramsGrid.append(cardA, cardB);

  // Threat Comparison Table
  const tableCard = el(documentObj, 'section', { className: 'studio-card' });
  const tableHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const tableWrap = el(documentObj, 'div', {
    className: 'compare-table-wrap',
    style: 'margin-top: 0.75rem;'
  });
  const tableDisclaimer = el(documentObj, 'p', {
    className: 'guard-banner',
    style: 'margin-top: 0.75rem;'
  });
  tableCard.append(tableHeading, tableWrap, tableDisclaimer);

  // Assumptions & Structural Differences
  const diffCard = el(documentObj, 'section', { className: 'studio-card' });
  const diffHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const diffContent = el(documentObj, 'div', {
    className: 'compare-diagrams-grid',
    style: 'margin-top: 0.75rem;'
  });
  const guardCard = el(documentObj, 'div', {
    className: 'guard-banner',
    style: 'margin-top: 1rem;'
  });
  diffCard.append(diffHeading, diffContent, guardCard);

  rootEl.append(introCard, diagramsGrid, tableCard, diffCard);

  selectA.addEventListener('change', () => {
    const res = controller.selectDesign(selectA.value);
    if (res.changed && audio && audio.isEnabled()) {
      audio.playProfile('select');
    }
  });

  selectB.addEventListener('change', () => {
    const res = controller.setCompareDesign(selectB.value);
    if (res.changed && audio && audio.isEnabled()) {
      audio.playProfile('select');
    }
  });

  swapBtn.addEventListener('click', () => {
    const state = controller.getState();
    const prevA = state.selectedDesignId;
    const prevB = state.compareDesignId;
    controller.selectDesign(prevB);
    controller.setCompareDesign(prevA);
    if (audio && audio.isEnabled()) {
      audio.playProfile('toggle');
    }
  });

  function populateSelect(selectEl, selectedId, t) {
    const designs = getAllDesigns();
    clearAndAppend(
      selectEl,
      designs.map((design) =>
        el(documentObj, 'option', {
          value: design.id,
          textContent: `${t(design.nameKey)} (${t(`families.${design.family}.name`)})`
        })
      )
    );
    selectEl.value = selectedId;
  }

  function renderSummaryChips(host, designId, t) {
    const summary = computeControlSummary(designId);
    clearAndAppend(host, [
      el(documentObj, 'span', {
        className: 'status-chip status-controlled',
        textContent: `${t('statuses.controlled.label')}: ${summary.counts.controlled}`
      }),
      el(documentObj, 'span', {
        className: 'status-chip status-conditional',
        textContent: `${t('statuses.conditional.label')}: ${summary.counts.conditional}`
      }),
      el(documentObj, 'span', {
        className: 'status-chip status-vulnerable',
        textContent: `${t('statuses.vulnerable.label')}: ${summary.counts.vulnerable}`
      })
    ]);
  }

  function render(state) {
    const lang = state.language;
    const t = (key) => translate(key, lang);
    const idA = state.selectedDesignId;
    const idB = state.compareDesignId;
    const designA = getDesignById(idA);
    const designB = getDesignById(idB);
    const comparison = compareDesigns(idA, idB);

    kicker.textContent = t('ui.header.workspaces.compare');
    titleEl.textContent = t('ui.compare.title');
    subtitleEl.textContent = t('ui.compare.subtitle');
    labelA.textContent = t('ui.compare.selectA');
    labelB.textContent = t('ui.compare.selectB');

    clearAndAppend(swapBtn, [
      createUiIconSvg(documentObj, 'swap', 15),
      el(documentObj, 'span', { textContent: t('ui.compare.swapBtn') })
    ]);

    populateSelect(selectA, idA, t);
    populateSelect(selectB, idB, t);

    sameBanner.textContent = t('ui.compare.sameDesignBanner');
    sameBanner.hidden = !comparison.isSameDesign;

    cardAHeading.textContent = `${t('ui.compare.diagramA')}: ${t(designA.nameKey)}`;
    cardBHeading.textContent = `${t('ui.compare.diagramB')}: ${t(designB.nameKey)}`;
    renderSummaryChips(cardASummary, idA, t);
    renderSummaryChips(cardBSummary, idB, t);
    canvasA.update({ design: designA, language: lang });
    canvasB.update({ design: designB, language: lang });

    tableHeading.textContent = t('ui.compare.threatDiffHeading');
    const relationLabel = (relation) => {
      if (relation === 'more-controlled-in-a') {
        return t('ui.compare.relationMoreA');
      }
      if (relation === 'more-controlled-in-b') {
        return t('ui.compare.relationMoreB');
      }
      return t('ui.compare.relationEqual');
    };

    const tableEl = el(documentObj, 'table', { className: 'editorial-table' }, [
      el(documentObj, 'thead', {}, [
        el(documentObj, 'tr', {}, [
          el(documentObj, 'th', { textContent: t('ui.blueprint.printTableCols.threat') }),
          el(documentObj, 'th', { textContent: `${t('ui.compare.selectA')} (${t(designA.nameKey)})` }),
          el(documentObj, 'th', { textContent: `${t('ui.compare.selectB')} (${t(designB.nameKey)})` }),
          el(documentObj, 'th', { textContent: t('ui.compare.structureHeading') })
        ])
      ]),
      el(
        documentObj,
        'tbody',
        {},
        comparison.threatComparisons.map((row) =>
          el(documentObj, 'tr', {}, [
            el(documentObj, 'td', {}, [
              el(documentObj, 'strong', { textContent: t(`threats.${row.threatId}.name`) })
            ]),
            el(documentObj, 'td', {}, [
              el(documentObj, 'span', {
                className: `status-chip status-${row.statusA}`,
                textContent: t(`statuses.${row.statusA}.label`)
              }),
              el(documentObj, 'p', {
                className: 'threat-short-desc',
                style: 'margin-top: 0.35rem;',
                textContent: t(row.rationaleKeyA)
              })
            ]),
            el(documentObj, 'td', {}, [
              el(documentObj, 'span', {
                className: `status-chip status-${row.statusB}`,
                textContent: t(`statuses.${row.statusB}.label`)
              }),
              el(documentObj, 'p', {
                className: 'threat-short-desc',
                style: 'margin-top: 0.35rem;',
                textContent: t(row.rationaleKeyB)
              })
            ]),
            el(documentObj, 'td', {}, [
              el(documentObj, 'span', {
                className: 'meta-badge meta-badge-accent',
                textContent: relationLabel(row.categoricalRelation)
              })
            ])
          ])
        )
      )
    ]);

    clearAndAppend(tableWrap, tableEl);
    tableDisclaimer.textContent = t(comparison.presentationOrderDisclaimerKey);

    diffHeading.textContent = t('ui.compare.assumptionsHeading');
    const structDiff = comparison.assumptionDifferences.designAOnlyStructural;

    clearAndAppend(diffContent, [
      el(documentObj, 'div', { className: 'detail-block' }, [
        el(documentObj, 'p', {
          className: 'detail-block-title',
          textContent: `${t('ui.compare.selectA')}: ${t(designA.nameKey)}`
        }),
        el(documentObj, 'p', {
          className: 'threat-short-desc',
          textContent: t(comparison.assumptionDifferences.contextualNoteKeyA)
        }),
        el(
          documentObj,
          'ul',
          { className: 'apa-ref-list' },
          comparison.assumptionDifferences.assumptionsKeysA.map((key) =>
            el(documentObj, 'li', { className: 'apa-ref-item', textContent: t(key) })
          )
        )
      ]),
      el(documentObj, 'div', { className: 'detail-block' }, [
        el(documentObj, 'p', {
          className: 'detail-block-title',
          textContent: `${t('ui.compare.selectB')}: ${t(designB.nameKey)}`
        }),
        el(documentObj, 'p', {
          className: 'threat-short-desc',
          textContent: t(comparison.assumptionDifferences.contextualNoteKeyB)
        }),
        el(
          documentObj,
          'ul',
          { className: 'apa-ref-list' },
          comparison.assumptionDifferences.assumptionsKeysB.map((key) =>
            el(documentObj, 'li', { className: 'apa-ref-item', textContent: t(key) })
          )
        )
      ]),
      el(documentObj, 'div', { className: 'detail-block', style: 'grid-column: 1 / -1;' }, [
        el(documentObj, 'p', {
          className: 'detail-block-title',
          textContent: t('ui.compare.structuralDiffHeading')
        }),
        el(documentObj, 'div', { className: 'badge-row' }, [
          el(documentObj, 'span', {
            className: 'meta-badge',
            textContent: `${t('ui.compare.diffRandom')}: ${
              structDiff.randomAssignmentDifference ? t('ui.compare.diffYes') : t('ui.compare.diffNo')
            }`
          }),
          el(documentObj, 'span', {
            className: 'meta-badge',
            textContent: `${t('ui.compare.diffControl')}: ${
              structDiff.controlGroupDifference ? t('ui.compare.diffYes') : t('ui.compare.diffNo')
            }`
          }),
          el(documentObj, 'span', {
            className: 'meta-badge',
            textContent: `${t('ui.compare.diffPretest')}: ${
              structDiff.pretestDifference ? t('ui.compare.diffYes') : t('ui.compare.diffNo')
            }`
          })
        ])
      ])
    ]);

    guardCard.textContent = `${t('comparison.noUniversalWinner')} ${t('ethics.validityMatrixGuard')}`;
  }

  render(controller.getState());

  return Object.freeze({
    element: rootEl,
    update: render,
    destroy: () => {
      canvasA.destroy();
      canvasB.destroy();
    }
  });
}
