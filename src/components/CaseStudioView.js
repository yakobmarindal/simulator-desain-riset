import { translate } from '../i18n/i18n.js';
import {
  evaluateCaseChoice,
  getAllCases,
  getCaseById
} from '../logic/caseStudio.js';
import { getAllDesigns, getDesignById } from '../logic/designCatalog.js';
import { getReferencesByIds } from '../logic/references.js';
import {
  clearAndAppend,
  createCaseIconSvg,
  el
} from './domHelpers.js';

export function createCaseStudioView({
  documentObj,
  controller,
  audio = null
}) {
  const rootEl = el(documentObj, 'div', { className: 'workspace-stack' });
  const cases = getAllCases();
  let activeCaseId = cases[0].id;
  let lastFeedbackKey = '';

  const headerCard = el(documentObj, 'section', { className: 'studio-card fx-spotlight' });
  const kicker = el(documentObj, 'p', { className: 'section-kicker' });
  const titleEl = el(documentObj, 'h1', { className: 'hero-title' });
  const subtitleEl = el(documentObj, 'p', { className: 'hero-lead' });
  const caseTabsGrid = el(documentObj, 'div', {
    className: 'case-tabs-grid',
    role: 'group',
    style: 'margin-top: 1rem;'
  });
  headerCard.append(kicker, titleEl, subtitleEl, caseTabsGrid);

  const mainGrid = el(documentObj, 'section', { className: 'case-main-grid' });
  const scenarioCard = el(documentObj, 'article', { className: 'studio-card fx-spotlight' });
  const evaluationCard = el(documentObj, 'article', {
    className: 'studio-card-solid',
    'aria-live': 'polite'
  });
  mainGrid.append(scenarioCard, evaluationCard);

  rootEl.append(headerCard, mainGrid);

  function render(state) {
    const lang = state.language;
    const t = (key) => translate(key, lang);
    const activeCase = getCaseById(activeCaseId) || cases[0];
    const selectedDesignId =
      state.caseSelections[activeCase.id] || activeCase.candidateDesignIds[0];
    const evaluation = evaluateCaseChoice(activeCase.id, selectedDesignId);

    kicker.textContent = t('ui.header.workspaces.cases');
    titleEl.textContent = t('ui.caseStudio.title');
    subtitleEl.textContent = t('ui.caseStudio.subtitle');
    caseTabsGrid.setAttribute('aria-label', t('ui.caseStudio.selectCaseLabel'));

    clearAndAppend(
      caseTabsGrid,
      cases.map((caseItem) => {
        const isActive = caseItem.id === activeCase.id;
        const btn = el(
          documentObj,
          'button',
          {
            type: 'button',
            className: 'case-selector-btn',
            'aria-pressed': String(isActive)
          },
          [
            el(documentObj, 'div', { className: 'threat-title-wrap' }, [
              createCaseIconSvg(documentObj, caseItem.id, 38),
              el(documentObj, 'span', {
                className: 'meta-badge meta-badge-accent',
                textContent: t(`ui.caseStudio.contextBadges.${caseItem.id}`)
              })
            ]),
            el(documentObj, 'span', {
              className: 'threat-name',
              textContent: t(caseItem.titleKey)
            })
          ]
        );
        btn.addEventListener('click', () => {
          activeCaseId = caseItem.id;
          lastFeedbackKey = '';
          if (audio && audio.isEnabled()) {
            audio.playProfile('select');
          }
          render(controller.getState());
        });
        return btn;
      })
    );

    // Scenario & Constraints
    const constraintItems = Object.entries(activeCase.constraints).map(([key, val]) => {
      const valueText =
        key === 'randomAssignmentAllowed'
          ? val
            ? t('ui.caseStudio.allowed')
            : t('ui.caseStudio.prohibited')
          : val
            ? t('ui.caseStudio.yes')
            : t('ui.caseStudio.no');
      return el(documentObj, 'li', { className: 'constraint-item' }, [
        el(documentObj, 'span', { textContent: t(`ui.caseStudio.constraintLabels.${key}`) }),
        el(documentObj, 'strong', { textContent: valueText })
      ]);
    });

    const designSelectLabel = el(documentObj, 'label', {
      className: 'field-label',
      for: 'case-design-select',
      textContent: t('ui.caseStudio.chooseDesignLabel')
    });
    const designSelect = el(documentObj, 'select', {
      id: 'case-design-select',
      className: 'studio-select'
    });

    const candidateGroup = el(documentObj, 'optgroup', {
      label: t('ui.caseStudio.candidateDesignsGroup')
    });
    const otherGroup = el(documentObj, 'optgroup', {
      label: t('ui.caseStudio.allCatalogDesignsGroup')
    });

    for (const design of getAllDesigns()) {
      const opt = el(documentObj, 'option', {
        value: design.id,
        textContent: `${t(design.nameKey)} (${design.notationSummary})`
      });
      if (activeCase.candidateDesignIds.includes(design.id)) {
        candidateGroup.appendChild(opt);
      } else {
        otherGroup.appendChild(opt);
      }
    }
    designSelect.append(candidateGroup, otherGroup);
    designSelect.value = selectedDesignId;

    designSelect.addEventListener('change', () => {
      lastFeedbackKey = '';
      const nextDesignId = designSelect.value;
      const res = controller.updateCaseSelection(activeCase.id, nextDesignId);
      if (res.changed && audio && audio.isEnabled()) {
        const nextEval = evaluateCaseChoice(activeCase.id, nextDesignId);
        const profile =
          nextEval.fit === 'optimal'
            ? 'controlled'
            : nextEval.fit === 'misaligned'
              ? 'warning'
              : 'select';
        audio.playProfile(profile);
      }
    });

    clearAndAppend(scenarioCard, [
      el(documentObj, 'div', { className: 'threat-title-wrap' }, [
        createCaseIconSvg(documentObj, activeCase.id, 44),
        el(documentObj, 'div', {}, [
          el(documentObj, 'span', {
            className: 'meta-badge meta-badge-accent',
            textContent: t(`ui.caseStudio.contextBadges.${activeCase.id}`)
          }),
          el(documentObj, 'h2', {
            className: 'editorial-heading',
            style: 'margin-top: 0.35rem;',
            textContent: t(activeCase.titleKey)
          })
        ])
      ]),
      el(documentObj, 'div', { className: 'detail-block', style: 'margin-top: 1rem;' }, [
        el(documentObj, 'p', {
          className: 'detail-block-title',
          textContent: t('ui.caseStudio.scenarioHeading')
        }),
        el(documentObj, 'p', { textContent: t(activeCase.scenarioKey) }),
        el(documentObj, 'p', {
          className: 'threat-short-desc',
          style: 'margin-top: 0.5rem;',
          textContent: t(activeCase.contextKey)
        })
      ]),
      el(documentObj, 'p', {
        className: 'detail-block-title',
        style: 'margin-top: 1rem;',
        textContent: t('ui.caseStudio.constraintsHeading')
      }),
      el(documentObj, 'ul', { className: 'constraints-list' }, constraintItems),
      el(documentObj, 'div', { className: 'detail-block' }, [
        el(documentObj, 'p', {
          className: 'detail-block-title',
          textContent: t('ui.caseStudio.criteriaHeading')
        }),
        el(documentObj, 'p', { textContent: t(activeCase.decisionCriteria) })
      ]),
      el(documentObj, 'div', { className: 'field-group', style: 'margin-top: 1rem;' }, [
        designSelectLabel,
        designSelect,
        el(documentObj, 'p', {
          className: 'threat-short-desc',
          textContent: t('ui.caseStudio.recommendedCandidatesNote')
        })
      ])
    ]);

    // Evaluation Output
    const chosenDesign = getDesignById(selectedDesignId);
    const refs = getReferencesByIds(evaluation.referenceIds);

    const loadExplorerBtn = el(documentObj, 'button', {
      type: 'button',
      className: 'secondary-btn',
      textContent: t('ui.caseStudio.loadToExplorer')
    });
    loadExplorerBtn.addEventListener('click', () => {
      controller.selectDesign(selectedDesignId);
      controller.setActiveTab('catalog');
      if (audio && audio.isEnabled()) {
        audio.playProfile('select');
      }
    });

    const applyBlueprintBtn = el(documentObj, 'button', {
      type: 'button',
      className: 'primary-btn fx-magnetic',
      textContent: t('ui.caseStudio.applyToBlueprint')
    });
    applyBlueprintBtn.addEventListener('click', () => {
      controller.updateBlueprintDraft({ activeDesignId: selectedDesignId });
      lastFeedbackKey = 'ui.caseStudio.appliedFeedback';
      controller.setActiveTab('blueprint');
      if (audio && audio.isEnabled()) {
        audio.playProfile('toggle');
      }
    });

    clearAndAppend(evaluationCard, [
      el(documentObj, 'p', {
        className: 'section-kicker',
        textContent: t('ui.caseStudio.evaluationHeading')
      }),
      el(documentObj, 'div', { className: 'threat-card-head' }, [
        el(documentObj, 'h2', {
          className: 'editorial-heading',
          textContent: t(chosenDesign.nameKey)
        }),
        el(documentObj, 'span', {
          className: `fit-badge fit-${evaluation.fit}`,
          textContent: t(`ui.caseStudio.fitLabels.${evaluation.fit}`)
        })
      ]),
      el(documentObj, 'p', {
        className: 'guard-banner',
        style: 'margin-top: 0.75rem;',
        textContent: t(evaluation.rationale.fitScopeNoteKey)
      }),
      el(documentObj, 'div', { className: 'detail-list' }, [
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.caseStudio.rationaleHeading')
          }),
          el(documentObj, 'p', { textContent: t(evaluation.rationale.key) })
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.caseStudio.mainThreatsHeading')
          }),
          el(
            documentObj,
            'ul',
            { className: 'apa-ref-list' },
            evaluation.mainThreats.map((mt) =>
              el(documentObj, 'li', { className: 'apa-ref-item' }, [
                el(documentObj, 'div', { className: 'threat-card-head' }, [
                  el(documentObj, 'strong', { textContent: t(`threats.${mt.threatId}.name`) }),
                  el(documentObj, 'span', {
                    className: `status-chip status-${mt.status}`,
                    textContent: t(`statuses.${mt.status}.label`)
                  })
                ]),
                el(documentObj, 'p', {
                  className: 'threat-short-desc',
                  style: 'margin-top: 0.35rem;',
                  textContent: t(mt.rationaleKey)
                })
              ])
            )
          )
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.caseStudio.assumptionsHeading')
          }),
          el(
            documentObj,
            'ul',
            { className: 'apa-ref-list' },
            evaluation.assumptions.map((aKey) =>
              el(documentObj, 'li', { className: 'apa-ref-item', textContent: t(aKey) })
            )
          )
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.caseStudio.limitationsHeading')
          }),
          el(
            documentObj,
            'ul',
            { className: 'apa-ref-list' },
            evaluation.limitations.map((lKey) =>
              el(documentObj, 'li', { className: 'apa-ref-item', textContent: t(lKey) })
            )
          )
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.caseStudio.considerationsHeading')
          }),
          el(
            documentObj,
            'ul',
            { className: 'apa-ref-list' },
            evaluation.suggestedConsiderations.map((cKey) =>
              el(documentObj, 'li', { className: 'apa-ref-item', textContent: t(cKey) })
            )
          )
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.caseStudio.referencesHeading')
          }),
          el(
            documentObj,
            'ul',
            { className: 'apa-ref-list' },
            refs.map((ref) => {
              const li = el(documentObj, 'li', { className: 'apa-ref-item' }, [
                el(documentObj, 'p', { textContent: ref.apa7 })
              ]);
              if (ref.doi) {
                li.appendChild(
                  el(
                    documentObj,
                    'a',
                    {
                      className: 'apa-doi-link no-print',
                      href: ref.doi,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      'aria-label': `${t('ui.explorer.openDoiLink')}: ${ref.doi} (${t('ui.a11y.externalLinkNewTab')})`
                    },
                    [el(documentObj, 'span', { textContent: t('ui.explorer.openDoiLink') })]
                  )
                );
              }
              return li;
            })
          )
        ])
      ]),
      el(documentObj, 'div', { className: 'blueprint-actions', style: 'margin-top: 1rem;' }, [
        loadExplorerBtn,
        applyBlueprintBtn
      ]),
      lastFeedbackKey
        ? el(documentObj, 'p', {
            className: 'share-status',
            role: 'status',
            'aria-live': 'polite',
            textContent: t(lastFeedbackKey)
          })
        : null
    ]);
  }

  render(controller.getState());

  return Object.freeze({
    element: rootEl,
    update: render,
    destroy: () => {}
  });
}
