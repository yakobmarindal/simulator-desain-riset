import { translate } from '../i18n/i18n.js';
import {
  buildBlueprintSnapshot,
  createInitialBlueprintState,
  DEFAULT_BLUEPRINT_DESIGN_ID,
  validateBlueprintDraft
} from '../logic/blueprintSheet.js';
import { getAllDesigns } from '../logic/designCatalog.js';
import {
  clearAndAppend,
  createMonogramSvg,
  createUiIconSvg,
  el
} from './domHelpers.js';
import { createNotationCanvas } from './NotationCanvas.js';

export function createBlueprintView({
  documentObj,
  windowObj = typeof window !== 'undefined' ? window : null,
  controller,
  audio = null
}) {
  const rootEl = el(documentObj, 'div', { className: 'workspace-stack' });
  let resetStatusKey = '';

  const pageHeader = el(documentObj, 'section', {
    className: 'studio-card fx-spotlight blueprint-page-header no-print'
  });
  const kicker = el(documentObj, 'p', { className: 'section-kicker' });
  const pageTitle = el(documentObj, 'h1', { className: 'hero-title' });
  const pageSubtitle = el(documentObj, 'p', { className: 'hero-lead' });
  pageHeader.append(kicker, pageTitle, pageSubtitle);

  const layoutGrid = el(documentObj, 'div', { className: 'blueprint-layout' });

  // Left Column: Stable Form Inputs (never torn down on keystroke so focus stays intact)
  const formColumn = el(documentObj, 'section', {
    className: 'studio-card blueprint-form-column no-print'
  });
  const formHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const oNote = el(documentObj, 'p', {
    className: 'guard-banner',
    style: 'margin-top: 0.75rem;'
  });

  const formEl = el(documentObj, 'form', {
    className: 'blueprint-form',
    style: 'margin-top: 1rem;'
  });
  formEl.addEventListener('submit', (e) => e.preventDefault());

  function makeInputGroup(fieldName, tagName) {
    const inputId = `blueprint-field-${fieldName}`;
    const labelEl = el(documentObj, 'label', {
      className: 'field-label',
      for: inputId
    });
    const controlEl = el(documentObj, tagName, {
      id: inputId,
      name: fieldName,
      className:
        tagName === 'select'
          ? 'studio-select'
          : tagName === 'textarea'
            ? 'studio-textarea'
            : 'studio-input'
    });
    if (tagName === 'input') {
      controlEl.setAttribute('type', 'text');
    }

    const eventName = tagName === 'select' ? 'change' : 'input';
    controlEl.addEventListener(eventName, () => {
      resetStatusKey = '';
      controller.updateBlueprintDraft({ [fieldName]: controlEl.value });
      if (tagName === 'select' && audio && audio.isEnabled()) {
        audio.playProfile('select');
      }
    });

    const wrap = el(documentObj, 'div', { className: 'field-group' }, [
      labelEl,
      controlEl
    ]);
    return { wrap, labelEl, controlEl };
  }

  const titleField = makeInputGroup('studyTitle', 'input');
  const ivField = makeInputGroup('independentVariable', 'input');
  const dvField = makeInputGroup('dependentVariable', 'input');
  const popField = makeInputGroup('populationContext', 'input');
  const designField = makeInputGroup('activeDesignId', 'select');
  const mitigationField = makeInputGroup('mitigationPlan', 'textarea');
  const notesField = makeInputGroup('additionalNotes', 'textarea');

  const vulnerableCueBox = el(documentObj, 'div', { className: 'detail-block' });
  const actionsRow = el(documentObj, 'div', { className: 'blueprint-actions' });
  const resetBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'secondary-btn'
  });
  const printBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'primary-btn fx-magnetic'
  });
  const statusBanner = el(documentObj, 'p', {
    className: 'share-status',
    role: 'status',
    'aria-live': 'polite'
  });

  actionsRow.append(resetBtn, printBtn);
  formEl.append(
    titleField.wrap,
    ivField.wrap,
    dvField.wrap,
    popField.wrap,
    designField.wrap,
    vulnerableCueBox,
    mitigationField.wrap,
    notesField.wrap,
    actionsRow,
    statusBanner
  );
  formColumn.append(formHeading, oNote, formEl);

  resetBtn.addEventListener('click', () => {
    const defaults = createInitialBlueprintState({
      activeDesignId: DEFAULT_BLUEPRINT_DESIGN_ID
    });
    const res = controller.updateBlueprintDraft(defaults);
    resetStatusKey = res.changed
      ? 'ui.blueprint.resetDone'
      : 'ui.blueprint.resetAlreadyDefault';
    if (audio && audio.isEnabled()) {
      audio.playProfile('toggle');
    }
    render(controller.getState());
  });

  printBtn.addEventListener('click', () => {
    if (audio && audio.isEnabled()) {
      audio.playProfile('select');
    }
    if (windowObj && typeof windowObj.print === 'function') {
      windowObj.print();
    }
  });

  // Right Column: Live Editorial Preview & Print Sheet
  const previewColumn = el(documentObj, 'section', {
    className: 'workspace-stack'
  });
  const previewBar = el(documentObj, 'div', {
    className: 'studio-card no-print threat-card-head'
  });
  const previewHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const completenessBadge = el(documentObj, 'span', { className: 'fit-badge' });
  previewBar.append(previewHeading, completenessBadge);

  const printSheet = el(documentObj, 'article', {
    className: 'blueprint-print-sheet'
  });
  const printNotationCanvas = createNotationCanvas({
    documentObj,
    windowObj,
    printMode: true
  });

  previewColumn.append(previewBar, printSheet);
  layoutGrid.append(formColumn, previewColumn);
  rootEl.append(pageHeader, layoutGrid);

  function syncFieldValue(controlEl, nextValue) {
    if (controlEl.value !== nextValue) {
      controlEl.value = nextValue;
    }
  }

  function render(state) {
    const lang = state.language;
    const t = (key) => translate(key, lang);
    const draft = state.blueprintDraft;
    const validation = validateBlueprintDraft(draft);
    const snapshot = buildBlueprintSnapshot(draft);

    kicker.textContent = t('ui.header.workspaces.blueprint');
    pageTitle.textContent = t('ui.blueprint.title');
    pageSubtitle.textContent = t('ui.blueprint.subtitle');

    formHeading.textContent = t('ui.blueprint.formHeading');
    oNote.textContent = t('notation.oVsDependentVariable');

    titleField.labelEl.textContent = t('blueprint.fields.studyTitle');
    titleField.controlEl.setAttribute('placeholder', t('ui.blueprint.placeholders.studyTitle'));
    syncFieldValue(titleField.controlEl, draft.studyTitle);

    ivField.labelEl.textContent = t('blueprint.fields.independentVariable');
    ivField.controlEl.setAttribute('placeholder', t('ui.blueprint.placeholders.independentVariable'));
    syncFieldValue(ivField.controlEl, draft.independentVariable);

    dvField.labelEl.textContent = t('blueprint.fields.dependentVariable');
    dvField.controlEl.setAttribute('placeholder', t('ui.blueprint.placeholders.dependentVariable'));
    syncFieldValue(dvField.controlEl, draft.dependentVariable);

    popField.labelEl.textContent = t('blueprint.fields.populationContext');
    popField.controlEl.setAttribute('placeholder', t('ui.blueprint.placeholders.populationContext'));
    syncFieldValue(popField.controlEl, draft.populationContext);

    designField.labelEl.textContent = t('blueprint.fields.activeDesignId');
    clearAndAppend(
      designField.controlEl,
      getAllDesigns().map((design) =>
        el(documentObj, 'option', {
          value: design.id,
          textContent: `${t(design.nameKey)} (${t(`families.${design.family}.name`)})`
        })
      )
    );
    syncFieldValue(designField.controlEl, draft.activeDesignId);

    mitigationField.labelEl.textContent = t('blueprint.fields.mitigationPlan');
    mitigationField.controlEl.setAttribute(
      'placeholder',
      t('ui.blueprint.placeholders.mitigationPlan')
    );
    syncFieldValue(mitigationField.controlEl, draft.mitigationPlan);

    notesField.labelEl.textContent = t('blueprint.fields.additionalNotes');
    notesField.controlEl.setAttribute(
      'placeholder',
      t('ui.blueprint.placeholders.additionalNotes')
    );
    syncFieldValue(notesField.controlEl, draft.additionalNotes);

    const vulnerableThreats = snapshot.threatProfile.filter(
      (th) => th.status === 'vulnerable'
    );
    clearAndAppend(vulnerableCueBox, [
      el(documentObj, 'p', {
        className: 'detail-block-title',
        textContent: t('ui.blueprint.vulnerableCueHeading')
      }),
      vulnerableThreats.length > 0
        ? el(
            documentObj,
            'div',
            { className: 'badge-row' },
            vulnerableThreats.map((vt) =>
              el(documentObj, 'span', {
                className: 'status-chip status-vulnerable',
                textContent: t(`threats.${vt.threatId}.name`)
              })
            )
          )
        : el(documentObj, 'p', {
            className: 'threat-short-desc',
            textContent: t('ui.blueprint.noVulnerableCue')
          })
    ]);

    clearAndAppend(resetBtn, [
      createUiIconSvg(documentObj, 'reset', 15),
      el(documentObj, 'span', { textContent: t('ui.blueprint.resetBtn') })
    ]);
    clearAndAppend(printBtn, [
      createUiIconSvg(documentObj, 'print', 15),
      el(documentObj, 'span', { textContent: t('ui.blueprint.printBtn') })
    ]);

    statusBanner.textContent = resetStatusKey
      ? t(resetStatusKey)
      : validation.isCompleteForPrint
        ? t('blueprint.snapshotReadyNote')
        : `${t('ui.blueprint.missingPrefix')} ${validation.missingFields
            .map((f) => t(`blueprint.fields.${f}`))
            .join(', ')}`;

    previewHeading.textContent = t('ui.blueprint.previewHeading');
    completenessBadge.className = validation.isCompleteForPrint
      ? 'fit-badge fit-optimal'
      : 'fit-badge fit-acceptable';
    completenessBadge.textContent = validation.isCompleteForPrint
      ? t('ui.blueprint.completeBadge')
      : t('ui.blueprint.incompleteBadge');

    // Update print sheet preview from frozen snapshot
    const emptyText = t('ui.blueprint.emptyFieldPlaceholder');
    const activeDesignObj = getAllDesigns().find((d) => d.id === snapshot.activeDesign.id);
    printNotationCanvas.update({ design: activeDesignObj, language: lang });

    printSheet.setAttribute('aria-label', t('ui.a11y.printDocumentLabel'));
    clearAndAppend(printSheet, [
      // 1 & 2. YM Identity + Creator + Product
      el(documentObj, 'header', { className: 'print-sheet-header' }, [
        el(documentObj, 'div', {}, [
          el(documentObj, 'p', {
            className: 'section-kicker',
            textContent: `${t('project.ecosystem')} · ${t('ui.footer.institution')}`
          }),
          el(documentObj, 'h2', {
            className: 'print-doc-title',
            textContent: t('ui.blueprint.printDocTitle')
          }),
          el(documentObj, 'p', {
            className: 'threat-short-desc',
            textContent: t('ui.blueprint.printCreatorLine')
          })
        ]),
        createMonogramSvg(documentObj, 30)
      ]),

      // 3 & 4. Study Title, Variables, Population Context
      el(documentObj, 'section', { className: 'print-section' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printStudySection')
        }),
        el(documentObj, 'div', { className: 'print-kv-grid' }, [
          el(documentObj, 'div', { className: 'print-kv-item', style: 'grid-column: 1 / -1;' }, [
            el(documentObj, 'span', {
              className: 'print-kv-label',
              textContent: t('blueprint.fields.studyTitle')
            }),
            el(documentObj, 'strong', {
              textContent: snapshot.studyTitle || emptyText
            })
          ]),
          el(documentObj, 'div', { className: 'print-kv-item' }, [
            el(documentObj, 'span', {
              className: 'print-kv-label',
              textContent: t('blueprint.fields.independentVariable')
            }),
            el(documentObj, 'span', {
              textContent: snapshot.independentVariable || emptyText
            })
          ]),
          el(documentObj, 'div', { className: 'print-kv-item' }, [
            el(documentObj, 'span', {
              className: 'print-kv-label',
              textContent: t('blueprint.fields.dependentVariable')
            }),
            el(documentObj, 'span', {
              textContent: snapshot.dependentVariable || emptyText
            })
          ]),
          el(documentObj, 'div', { className: 'print-kv-item', style: 'grid-column: 1 / -1;' }, [
            el(documentObj, 'span', {
              className: 'print-kv-label',
              textContent: t('blueprint.fields.populationContext')
            }),
            el(documentObj, 'span', {
              textContent: snapshot.populationContext || emptyText
            })
          ])
        ])
      ]),

      // 5. Selected Design
      el(documentObj, 'section', { className: 'print-section' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printDesignSection')
        }),
        el(documentObj, 'p', {}, [
          el(documentObj, 'strong', { textContent: t(snapshot.activeDesign.nameKey) }),
          el(documentObj, 'span', {
            textContent: ` — ${t(`families.${snapshot.activeDesign.family}.name`)} (${snapshot.activeDesign.notationSummary})`
          })
        ]),
        el(documentObj, 'p', {
          className: 'threat-short-desc',
          textContent: t(snapshot.activeDesign.contextualNoteKey)
        })
      ]),

      // 6. High-Contrast SVG Notation Diagram
      el(documentObj, 'section', { className: 'print-section' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printNotationSection')
        }),
        printNotationCanvas.element,
        el(documentObj, 'p', {
          className: 'threat-short-desc',
          textContent: t(snapshot.notationClarificationKey)
        })
      ]),

      // 7. Eight Internal Validity Threats Table
      el(documentObj, 'section', { className: 'print-section print-section-table' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printThreatsSection')
        }),
        el(documentObj, 'div', { className: 'compare-table-wrap' }, [
          el(documentObj, 'table', { className: 'editorial-table' }, [
            el(documentObj, 'thead', {}, [
              el(documentObj, 'tr', {}, [
                el(documentObj, 'th', { textContent: t('ui.blueprint.printTableCols.threat') }),
                el(documentObj, 'th', { textContent: t('ui.blueprint.printTableCols.status') }),
                el(documentObj, 'th', { textContent: t('ui.blueprint.printTableCols.rationale') }),
                el(documentObj, 'th', { textContent: t('ui.blueprint.printTableCols.assumption') })
              ])
            ]),
            el(
              documentObj,
              'tbody',
              {},
              snapshot.threatProfile.map((th) =>
                el(documentObj, 'tr', {}, [
                  el(documentObj, 'td', { textContent: t(`threats.${th.threatId}.name`) }),
                  el(documentObj, 'td', {}, [
                    el(documentObj, 'span', {
                      className: `status-chip status-${th.status}`,
                      textContent: t(`statuses.${th.status}.label`)
                    })
                  ]),
                  el(documentObj, 'td', { textContent: t(th.rationaleKey) }),
                  el(documentObj, 'td', { textContent: t(th.assumptionKey) })
                ])
              )
            )
          ])
        ])
      ]),

      // 8. User Mitigation Plan & Notes
      el(documentObj, 'section', { className: 'print-section' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printMitigationSection')
        }),
        el(documentObj, 'p', { textContent: snapshot.mitigationPlan || emptyText }),
        snapshot.additionalNotes
          ? el(documentObj, 'p', {
              className: 'threat-short-desc',
              textContent: `${t('ui.blueprint.printNotesSection')}: ${snapshot.additionalNotes}`
            })
          : null
      ]),

      // 9. Educational Boundaries & Ethics Disclaimer
      el(documentObj, 'section', { className: 'print-section' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printEthicsSection')
        }),
        el(documentObj, 'p', {
          className: 'guard-banner',
          textContent: `${t(snapshot.interpretationDisclaimerKey)} ${t('ui.footer.nonClinicalNotice')}`
        })
      ]),

      // 10. Relevant APA 7 References
      el(documentObj, 'section', { className: 'print-section' }, [
        el(documentObj, 'h3', {
          className: 'print-section-title',
          textContent: t('ui.blueprint.printRefsSection')
        }),
        el(
          documentObj,
          'ul',
          { className: 'apa-ref-list' },
          snapshot.references.map((ref) =>
            el(documentObj, 'li', { className: 'apa-ref-item', textContent: ref.apa7 })
          )
        )
      ])
    ]);
  }

  render(controller.getState());

  return Object.freeze({
    element: rootEl,
    update: render,
    destroy: () => printNotationCanvas.destroy()
  });
}
