import { translate } from '../i18n/i18n.js';
import {
  DESIGN_FAMILIES,
  getAllDesigns,
  getDesignById
} from '../logic/designCatalog.js';
import { getReferencesByIds } from '../logic/references.js';
import {
  computeControlSummary,
  evaluateDesign
} from '../logic/validityEngine.js';
import {
  clearAndAppend,
  createHeroIllustrationSvg,
  createThreatIconSvg,
  createUiIconSvg,
  el,
  svgEl
} from './domHelpers.js';
import { createNotationCanvas } from './NotationCanvas.js';

export function createExplorerView({
  documentObj,
  windowObj = typeof window !== 'undefined' ? window : null,
  controller,
  audio = null
}) {
  const rootEl = el(documentObj, 'div', { className: 'explorer-bento' });

  let selectedFamily = 'all';
  let selectedThreatId = 'history';
  let lastState = controller.getState();

  // 1. Hero Studio Banner
  const heroCard = el(documentObj, 'section', {
    className: 'studio-card fx-spotlight hero-banner'
  });
  const heroCopy = el(documentObj, 'div', { className: 'hero-copy' });
  const heroKicker = el(documentObj, 'p', { className: 'section-kicker' });
  const heroTitle = el(documentObj, 'h1', { className: 'hero-title' });
  const heroLead = el(documentObj, 'p', { className: 'hero-lead' });
  const heroGuard = el(documentObj, 'p', { className: 'guard-banner' });
  heroCopy.append(heroKicker, heroTitle, heroLead, heroGuard);

  const heroVisual = el(documentObj, 'div', { className: 'hero-visual' });
  const heroSvgHost = el(documentObj, 'div');
  const heroCaption = el(documentObj, 'p', { className: 'hero-caption' });
  heroVisual.append(heroSvgHost, heroCaption);
  heroCard.append(heroCopy, heroVisual);

  // 2. Family Filter & Nine-Design Catalog
  const catalogCard = el(documentObj, 'section', {
    className: 'studio-card fx-spotlight catalog-panel'
  });
  const catalogHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const familyBar = el(documentObj, 'div', {
    className: 'family-filter-bar',
    role: 'group'
  });
  const familyNote = el(documentObj, 'p', { className: 'threat-short-desc' });
  const designList = el(documentObj, 'div', { className: 'design-cards-list' });
  catalogCard.append(catalogHeading, familyBar, familyNote, designList);

  // 3. Stage Column: Kinetic Notation Canvas + Summary
  const stageCol = el(documentObj, 'div', { className: 'stage-column' });
  const stageCard = el(documentObj, 'section', {
    className: 'studio-card fx-spotlight'
  });
  const stageHeader = el(documentObj, 'div', { className: 'notation-stage-header' });
  const stageTitleWrap = el(documentObj, 'div');
  const stageKicker = el(documentObj, 'p', { className: 'section-kicker' });
  const stageTitle = el(documentObj, 'h2', { className: 'editorial-heading' });
  const stageBadges = el(documentObj, 'div', { className: 'badge-row' });
  stageTitleWrap.append(stageKicker, stageTitle, stageBadges);

  const playFlowBtn = el(documentObj, 'button', {
    type: 'button',
    className: 'primary-btn fx-magnetic'
  });

  const notationCanvas = createNotationCanvas({
    documentObj,
    windowObj,
    audio,
    onPlaybackChange: () => render(lastState)
  });

  playFlowBtn.addEventListener('click', () => {
    if (notationCanvas.isPlaying()) {
      notationCanvas.stopCausalFlow();
    } else {
      notationCanvas.playCausalFlow();
    }
    render(lastState);
  });

  stageHeader.append(stageTitleWrap, playFlowBtn);

  const stageSummaryText = el(documentObj, 'p', { className: 'hero-lead' });
  const oClarification = el(documentObj, 'p', { className: 'guard-banner' });
  stageCard.append(
    stageHeader,
    stageSummaryText,
    notationCanvas.element,
    oClarification
  );

  // Control Summary Card
  const summaryCard = el(documentObj, 'section', {
    className: 'studio-card fx-spotlight'
  });
  const summaryHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const summarySvgHost = el(documentObj, 'div');
  const summaryCounts = el(documentObj, 'div', { className: 'summary-counts-row' });
  const summaryDisclaimer = el(documentObj, 'p', { className: 'guard-banner' });
  summaryCard.append(summaryHeading, summarySvgHost, summaryCounts, summaryDisclaimer);

  stageCol.append(stageCard, summaryCard);

  // 4. Eight Threats Grid & Deep Threat Analysis Panel
  const threatsRow = el(documentObj, 'section', { className: 'threats-bento-row' });
  const threatsPanel = el(documentObj, 'div', { className: 'studio-card fx-spotlight' });
  const threatsHeading = el(documentObj, 'h2', { className: 'editorial-heading' });
  const threatsHint = el(documentObj, 'p', { className: 'threat-short-desc' });
  const threatsGrid = el(documentObj, 'div', {
    className: 'threats-grid',
    role: 'group'
  });
  threatsPanel.append(threatsHeading, threatsHint, threatsGrid);

  const detailPanel = el(documentObj, 'aside', {
    className: 'studio-card-solid',
    'aria-live': 'polite'
  });
  const detailContent = el(documentObj, 'div');
  detailPanel.appendChild(detailContent);
  threatsRow.append(threatsPanel, detailPanel);

  // 5. Design Assumptions + APA 7 References
  const refsRow = el(documentObj, 'section', { className: 'references-bento-row' });
  const assumptionsCard = el(documentObj, 'div', { className: 'studio-card' });
  const refsCard = el(documentObj, 'div', { className: 'studio-card' });
  refsRow.append(assumptionsCard, refsCard);

  rootEl.append(heroCard, catalogCard, stageCol, threatsRow, refsRow);

  function renderSummaryBarSvg(summary, t) {
    const total = summary.totalThreats || 8;
    const width = 400;
    const wCtrl = (summary.counts.controlled / total) * width;
    const wCond = (summary.counts.conditional / total) * width;
    const wVuln = (summary.counts.vulnerable / total) * width;

    const svg = svgEl(documentObj, 'svg', {
      viewBox: `0 0 ${width} 24`,
      class: 'summary-bar-svg',
      role: 'img',
      'aria-label': t('ui.explorer.summaryAriaLabel')
    });

    let xCursor = 0;
    const segments = [
      { w: wCtrl, fill: 'var(--color-status-controlled)' },
      { w: wCond, fill: 'var(--color-status-conditional)' },
      { w: wVuln, fill: 'var(--color-status-vulnerable)' }
    ];
    for (const seg of segments) {
      if (seg.w > 0) {
        svg.appendChild(
          svgEl(documentObj, 'rect', {
            x: String(xCursor),
            y: '2',
            width: String(seg.w),
            height: '20',
            rx: '3',
            fill: seg.fill
          })
        );
        xCursor += seg.w;
      }
    }
    return svg;
  }

  function renderReferenceItems(refs, t) {
    return el(
      documentObj,
      'ul',
      { className: 'apa-ref-list' },
      refs.map((ref) => {
        const item = el(documentObj, 'li', { className: 'apa-ref-item' }, [
          el(documentObj, 'p', { textContent: ref.apa7 })
        ]);
        if (ref.doi) {
          const doiLink = el(
            documentObj,
            'a',
            {
              className: 'apa-doi-link',
              href: ref.doi,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `${t('ui.explorer.doiLinkLabel')}: ${ref.doi} (${t('ui.a11y.externalLinkNewTab')})`
            },
            [
              el(documentObj, 'span', { textContent: ref.doi }),
              createUiIconSvg(documentObj, 'external', 12)
            ]
          );
          item.appendChild(doiLink);
        } else {
          item.appendChild(
            el(documentObj, 'p', {
              className: 'threat-short-desc',
              textContent: t('ui.explorer.noDoiLabel')
            })
          );
        }
        return item;
      })
    );
  }

  function render(state) {
    lastState = state;
    const lang = state.language;
    const t = (key) => translate(key, lang);
    const activeDesign =
      getDesignById(state.selectedDesignId) || getAllDesigns()[0];
    const evaluation = evaluateDesign(activeDesign.id);
    const summary = computeControlSummary(activeDesign.id);

    // 1. Hero
    heroKicker.textContent = t('ui.explorer.heroKicker');
    heroTitle.textContent = t('ui.explorer.heroTitle');
    heroLead.textContent = t('ui.explorer.heroLead');
    heroGuard.textContent = t('ethics.validityMatrixGuard');
    heroCaption.textContent = t('ui.explorer.heroCaption');
    clearAndAppend(
      heroSvgHost,
      createHeroIllustrationSvg(
        documentObj,
        t('ui.explorer.heroSvgTitle'),
        t('ui.explorer.heroSvgDesc')
      )
    );

    // 2. Family filter + 9 design cards
    catalogHeading.textContent = t('ui.explorer.catalogHeading');
    familyBar.setAttribute('aria-label', t('ui.explorer.familyFilterLabel'));

    const allDesigns = getAllDesigns();
    const filterButtons = [
      { id: 'all', label: t('ui.explorer.allFamilies') },
      ...DESIGN_FAMILIES.map((famId) => ({
        id: famId,
        label: `${t(`families.${famId}.name`)} (${
          allDesigns.filter((d) => d.family === famId).length
        })`
      }))
    ];

    clearAndAppend(
      familyBar,
      filterButtons.map((fb) => {
        const btn = el(documentObj, 'button', {
          type: 'button',
          className: 'filter-pill',
          'aria-pressed': String(selectedFamily === fb.id),
          textContent: fb.label
        });
        btn.addEventListener('click', () => {
          selectedFamily = fb.id;
          if (audio && audio.isEnabled()) {
            audio.playProfile('select');
          }
          render(lastState);
        });
        return btn;
      })
    );

    familyNote.textContent =
      selectedFamily === 'all'
        ? t('families.quasi-experimental.methodologicalNote')
        : t(`families.${selectedFamily}.methodologicalNote`);

    const visibleDesigns =
      selectedFamily === 'all'
        ? allDesigns
        : allDesigns.filter((d) => d.family === selectedFamily);

    clearAndAppend(
      designList,
      visibleDesigns.map((design) => {
        const isSelected = design.id === activeDesign.id;
        const assignBadgeText = design.hasRandomAssignment
          ? t('ui.explorer.badges.random')
          : design.hasControlGroup
            ? t('ui.explorer.badges.nonRandom')
            : t('ui.explorer.badges.singleGroup');

        const cardBtn = el(
          documentObj,
          'button',
          {
            type: 'button',
            className: isSelected ? 'design-card-btn fx-tilt' : 'design-card-btn',
            'aria-pressed': String(isSelected)
          },
          [
            el(documentObj, 'div', { className: 'design-card-top' }, [
              el(documentObj, 'span', {
                className: 'design-card-title',
                textContent: t(design.nameKey)
              }),
              el(documentObj, 'span', {
                className: 'meta-badge',
                textContent: t(`families.${design.family}.name`)
              })
            ]),
            el(documentObj, 'span', {
              className: 'design-notation-pill',
              textContent: design.notationSummary
            }),
            el(documentObj, 'div', { className: 'badge-row' }, [
              el(documentObj, 'span', {
                className: design.hasRandomAssignment
                  ? 'meta-badge meta-badge-accent'
                  : 'meta-badge',
                textContent: assignBadgeText
              }),
              el(documentObj, 'span', {
                className: 'meta-badge',
                textContent: design.hasControlGroup
                  ? t('ui.explorer.badges.controlYes')
                  : t('ui.explorer.badges.controlNo')
              }),
              el(documentObj, 'span', {
                className: 'meta-badge',
                textContent: design.hasPretest
                  ? t('ui.explorer.badges.pretestYes')
                  : t('ui.explorer.badges.pretestNo')
              })
            ])
          ]
        );

        cardBtn.addEventListener('click', () => {
          const res = controller.selectDesign(design.id);
          if (res.changed && audio && audio.isEnabled()) {
            audio.playProfile('select');
          }
        });
        return cardBtn;
      })
    );

    // 3. Stage & NotationCanvas
    stageKicker.textContent = `${t('ui.explorer.notationHeading')} · ${t(`families.${activeDesign.family}.name`)}`;
    stageTitle.textContent = t(activeDesign.nameKey);
    clearAndAppend(stageBadges, [
      el(documentObj, 'span', {
        className: 'meta-badge meta-badge-accent',
        textContent: activeDesign.hasRandomAssignment
          ? t('ui.explorer.badges.random')
          : t('ui.explorer.badges.nonRandom')
      }),
      el(documentObj, 'span', {
        className: 'meta-badge',
        textContent: activeDesign.hasControlGroup
          ? t('ui.explorer.badges.controlYes')
          : t('ui.explorer.badges.controlNo')
      }),
      el(documentObj, 'span', {
        className: 'meta-badge',
        textContent: activeDesign.hasPretest
          ? t('ui.explorer.badges.pretestYes')
          : t('ui.explorer.badges.pretestNo')
      })
    ]);

    const playing = notationCanvas.isPlaying();
    playFlowBtn.setAttribute('aria-pressed', String(playing));
    clearAndAppend(playFlowBtn, [
      createUiIconSvg(documentObj, playing ? 'stop' : 'play', 15),
      el(documentObj, 'span', {
        textContent: playing ? t('ui.explorer.stopFlow') : t('ui.explorer.playFlow')
      })
    ]);

    stageSummaryText.textContent = t(activeDesign.summaryKey);
    oClarification.textContent = t('notation.oVsDependentVariable');
    notationCanvas.update({ design: activeDesign, language: lang });

    // 4. Categorical Control Summary
    summaryHeading.textContent = t('ui.explorer.summaryHeading');
    clearAndAppend(summarySvgHost, renderSummaryBarSvg(summary, t));
    clearAndAppend(summaryCounts, [
      el(documentObj, 'span', {
        className: 'status-chip status-controlled',
        textContent: `${t('statuses.controlled.label')}: ${summary.counts.controlled}/8`
      }),
      el(documentObj, 'span', {
        className: 'status-chip status-conditional',
        textContent: `${t('statuses.conditional.label')}: ${summary.counts.conditional}/8`
      }),
      el(documentObj, 'span', {
        className: 'status-chip status-vulnerable',
        textContent: `${t('statuses.vulnerable.label')}: ${summary.counts.vulnerable}/8`
      })
    ]);
    summaryDisclaimer.textContent = t(summary.disclaimerKey);

    // 5. Eight Threats Grid
    threatsHeading.textContent = t('ui.explorer.threatsHeading');
    threatsHint.textContent = t('ui.explorer.threatsHint');
    threatsGrid.setAttribute('aria-label', t('ui.a11y.threatListLabel'));

    clearAndAppend(
      threatsGrid,
      evaluation.threats.map((assessment) => {
        const isActive = assessment.threatId === selectedThreatId;
        const card = el(
          documentObj,
          'button',
          {
            type: 'button',
            className: 'threat-card-btn',
            'aria-pressed': String(isActive)
          },
          [
            el(documentObj, 'div', { className: 'threat-card-head' }, [
              el(documentObj, 'div', { className: 'threat-title-wrap' }, [
                createThreatIconSvg(documentObj, assessment.threatId, 18),
                el(documentObj, 'span', {
                  className: 'threat-name',
                  textContent: t(`threats.${assessment.threatId}.name`)
                })
              ]),
              el(documentObj, 'span', {
                className: `status-chip status-${assessment.status}`,
                textContent: t(`statuses.${assessment.status}.label`)
              })
            ]),
            el(documentObj, 'p', {
              className: 'threat-short-desc',
              textContent: t(`threats.${assessment.threatId}.definition`)
            })
          ]
        );

        card.addEventListener('click', () => {
          selectedThreatId = assessment.threatId;
          if (audio && audio.isEnabled()) {
            const profile =
              assessment.status === 'controlled'
                ? 'controlled'
                : assessment.status === 'vulnerable'
                  ? 'warning'
                  : 'select';
            audio.playProfile(profile);
          }
          render(lastState);
        });
        return card;
      })
    );

    // 6. Deep Threat Detail Panel
    const activeThreat =
      evaluation.threatMap[selectedThreatId] || evaluation.threats[0];
    const threatRefs = getReferencesByIds(activeThreat.referenceIds);

    clearAndAppend(detailContent, [
      el(documentObj, 'p', {
        className: 'section-kicker',
        textContent: t('ui.explorer.detailHeading')
      }),
      el(documentObj, 'h3', {
        className: 'editorial-heading',
        textContent: t(`threats.${activeThreat.threatId}.name`)
      }),
      el(documentObj, 'div', { className: 'badge-row', style: 'margin-top: 0.5rem;' }, [
        el(documentObj, 'span', {
          className: `status-chip status-${activeThreat.status}`,
          textContent: t(`statuses.${activeThreat.status}.label`)
        })
      ]),
      el(documentObj, 'div', { className: 'detail-list' }, [
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.explorer.detailMechanism')
          }),
          el(documentObj, 'p', { textContent: t(activeThreat.causalMechanismKey) })
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.explorer.detailRationale')
          }),
          el(documentObj, 'p', { textContent: t(activeThreat.rationaleKey) })
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.explorer.detailAssumption')
          }),
          el(documentObj, 'p', { textContent: t(activeThreat.assumptionKey) })
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.explorer.detailCondition')
          }),
          el(documentObj, 'p', { textContent: t(activeThreat.modifyingConditionKey) })
        ]),
        el(documentObj, 'div', { className: 'detail-block' }, [
          el(documentObj, 'p', {
            className: 'detail-block-title',
            textContent: t('ui.explorer.detailRefs')
          }),
          renderReferenceItems(threatRefs, t)
        ])
      ])
    ]);

    // 7. Design Assumptions + APA 7 References
    clearAndAppend(assumptionsCard, [
      el(documentObj, 'p', {
        className: 'section-kicker',
        textContent: t('ui.explorer.designContextNoteHeading')
      }),
      el(documentObj, 'h2', {
        className: 'editorial-heading',
        textContent: t('ui.explorer.designAssumptionsHeading')
      }),
      el(documentObj, 'p', {
        className: 'guard-banner',
        style: 'margin-top: 0.75rem;',
        textContent: t(activeDesign.contextualNoteKey)
      }),
      el(
        documentObj,
        'ul',
        { className: 'apa-ref-list' },
        evaluation.assumptionsKeys.map((aKey) =>
          el(documentObj, 'li', { className: 'apa-ref-item', textContent: t(aKey) })
        )
      )
    ]);

    clearAndAppend(refsCard, [
      el(documentObj, 'p', {
        className: 'section-kicker',
        textContent: t('tabs.references')
      }),
      el(documentObj, 'h2', {
        className: 'editorial-heading',
        textContent: t('ui.explorer.designRefsHeading')
      }),
      renderReferenceItems(evaluation.references, t)
    ]);
  }

  render(lastState);

  return Object.freeze({
    element: rootEl,
    update: render,
    destroy: () => notationCanvas.destroy()
  });
}
