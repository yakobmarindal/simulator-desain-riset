import { translate } from '../i18n/i18n.js';
import { NOTATION_SYMBOLS } from '../logic/designCatalog.js';
import { clearAndAppend, el, svgEl } from './domHelpers.js';

function buildStepDescription(step, t) {
  if (step.kind === 'gap') {
    return t('ui.explorer.gapLabel');
  }
  const roleKey = step.role ? `ui.explorer.stepRoles.${step.role}` : '';
  const roleText = roleKey ? t(roleKey) : '';
  const symbolLabel = step.label || '';
  return roleText ? `${symbolLabel}: ${roleText}` : symbolLabel;
}

function buildAssignmentDescription(assignment, t) {
  if (assignment === 'R') {
    return `${t('notation.symbols.R.meaning')} — ${t('notation.symbols.R.description')}`;
  }
  if (assignment === 'NR') {
    return `${t('notation.symbols.NR.meaning')} — ${t('notation.symbols.NR.description')}`;
  }
  return '';
}

export function createNotationCanvas({
  documentObj,
  windowObj = typeof window !== 'undefined' ? window : null,
  audio = null,
  compact = false,
  printMode = false,
  onPlaybackChange = null
}) {
  const figureEl = el(documentObj, 'figure', {
    className: compact
      ? 'notation-canvas-figure notation-canvas-compact'
      : 'notation-canvas-figure'
  });

  const svgWrap = el(documentObj, 'div', { className: 'notation-svg-wrap' });
  const tooltipBar = !printMode
    ? el(documentObj, 'div', {
        className: 'notation-tooltip-bar',
        role: 'status',
        'aria-live': 'polite'
      })
    : null;
  const legendEl = !compact ? el(documentObj, 'div', { className: 'notation-legend' }) : null;
  const figcaptionEl = el(documentObj, 'figcaption', { className: 'sr-only' });

  figureEl.append(svgWrap);
  if (tooltipBar) {
    figureEl.append(tooltipBar);
  }
  if (legendEl) {
    figureEl.append(legendEl);
  }
  figureEl.append(figcaptionEl);

  let currentDesign = null;
  let currentLang = 'id';
  let selectedNodeId = null;
  let activeFlowPhase = null;
  let playbackTimerId = null;
  let isPlayingFlag = false;
  let lastAnimatedDesignId = null;
  const nodeGroupElements = new Map();

  function stopCausalFlow({ silent = false } = {}) {
    if (playbackTimerId !== null && windowObj && typeof windowObj.clearTimeout === 'function') {
      windowObj.clearTimeout(playbackTimerId);
    }
    playbackTimerId = null;
    const wasPlaying = isPlayingFlag;
    isPlayingFlag = false;
    activeFlowPhase = null;
    updateFlowHighlights();
    if (wasPlaying && !silent && tooltipBar && currentDesign) {
      tooltipBar.textContent = translate('ui.explorer.flowIdleHint', currentLang);
    }
    if (wasPlaying && typeof onPlaybackChange === 'function') {
      onPlaybackChange(false);
    }
  }

  function updateFlowHighlights() {
    for (const [nodeId, entry] of nodeGroupElements.entries()) {
      const isSelected = nodeId === selectedNodeId;
      const isFlowActive =
        activeFlowPhase !== null && entry.phaseKey === activeFlowPhase;
      const baseClass = 'notation-node-group';
      const classes = [baseClass];
      if (isSelected) {
        classes.push('is-selected');
      }
      if (isFlowActive) {
        classes.push('is-flow-active');
      }
      entry.group.setAttribute('class', classes.join(' '));
    }
  }

  function selectNode(nodeId, descriptionText, { triggerAudio = false } = {}) {
    selectedNodeId = nodeId;
    if (tooltipBar) {
      tooltipBar.textContent = descriptionText;
    }
    updateFlowHighlights();
    if (triggerAudio && audio && audio.isEnabled()) {
      audio.playProfile('select');
    }
  }

  function buildActualPhaseQueue(design) {
    const queue = [];
    const hasAssignment = design.notationRows.some(
      (row) => row.assignment === 'R' || row.assignment === 'NR'
    );
    if (hasAssignment) {
      const firstAssigned = design.notationRows.find(
        (row) => row.assignment === 'R' || row.assignment === 'NR'
      );
      queue.push({
        phaseKey: 'assignment',
        description: `${translate('ui.explorer.flowPhaseAssignment', currentLang)}: ${buildAssignmentDescription(
          firstAssigned.assignment,
          (k) => translate(k, currentLang)
        )}`
      });
    }

    const phaseIndices = Array.from(
      new Set(
        design.notationRows.flatMap((row) => row.steps.map((step) => step.phaseIndex))
      )
    ).sort((a, b) => a - b);

    for (const phaseIdx of phaseIndices) {
      const stepsInPhase = design.notationRows
        .map((row) => row.steps.find((s) => s.phaseIndex === phaseIdx))
        .filter(Boolean);
      const nonGapSteps = stepsInPhase.filter((s) => s.kind !== 'gap');
      const summaryParts = (nonGapSteps.length > 0 ? nonGapSteps : stepsInPhase).map(
        (step) => buildStepDescription(step, (k) => translate(k, currentLang))
      );
      const uniqueParts = Array.from(new Set(summaryParts));
      queue.push({
        phaseKey: `phase-${phaseIdx}`,
        hasTreatment: nonGapSteps.some((s) => s.kind === 'treatment'),
        description: `${translate('ui.explorer.flowPhaseStep', currentLang)} ${phaseIdx + 1}: ${uniqueParts.join(' · ')}`
      });
    }
    return queue;
  }

  function playCausalFlow() {
    if (!currentDesign || printMode) {
      return;
    }
    stopCausalFlow({ silent: true });

    const queue = buildActualPhaseQueue(currentDesign);
    if (queue.length === 0) {
      return;
    }

    isPlayingFlag = true;
    if (typeof onPlaybackChange === 'function') {
      onPlaybackChange(true);
    }

    const reducedMotion =
      windowObj &&
      typeof windowObj.matchMedia === 'function' &&
      windowObj.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepDelay = reducedMotion ? 450 : 900;

    let index = 0;

    const advance = () => {
      if (!isPlayingFlag) {
        return;
      }
      if (index >= queue.length) {
        activeFlowPhase = null;
        isPlayingFlag = false;
        updateFlowHighlights();
        if (tooltipBar) {
          tooltipBar.textContent = translate('ui.explorer.flowComplete', currentLang);
        }
        if (audio && audio.isEnabled()) {
          audio.playProfile('controlled');
        }
        if (typeof onPlaybackChange === 'function') {
          onPlaybackChange(false);
        }
        return;
      }

      const item = queue[index];
      activeFlowPhase = item.phaseKey;
      updateFlowHighlights();
      if (tooltipBar) {
        tooltipBar.textContent = item.description;
      }
      if (audio && audio.isEnabled()) {
        audio.playProfile(item.hasTreatment ? 'toggle' : 'select');
      }
      index += 1;

      if (windowObj && typeof windowObj.setTimeout === 'function') {
        playbackTimerId = windowObj.setTimeout(advance, stepDelay);
      } else {
        activeFlowPhase = null;
        isPlayingFlag = false;
      }
    };

    advance();
  }

  function render({ design, language }) {
    const designChanged = !currentDesign || currentDesign.id !== design.id;
    if (designChanged) {
      stopCausalFlow({ silent: true });
      selectedNodeId = null;
    }

    currentDesign = design;
    currentLang = language;
    const t = (key) => translate(key, language);

    nodeGroupElements.clear();

    const rows = design.notationRows;
    const maxStepIndex = Math.max(
      0,
      ...rows.flatMap((row) => row.steps.map((step) => step.phaseIndex))
    );
    const hasAssignment = rows.some((row) => row.assignment !== null);

    const leftLabelWidth = compact ? 148 : 204;
    const assignmentWidth = hasAssignment ? 62 : 16;
    const stepCount = maxStepIndex + 1;
    const stepSpacing = stepCount > 6 ? 60 : compact ? 70 : 90;
    const rowHeight = compact ? 54 : 62;
    const topPad = 24;
    const svgWidth = Math.max(
      480,
      leftLabelWidth + assignmentWidth + stepCount * stepSpacing + 40
    );
    const svgHeight = topPad * 2 + rows.length * rowHeight;

    const svgStroke = printMode ? '#111827' : 'var(--color-border-strong)';
    const textPrimary = printMode ? '#111827' : 'var(--color-text-primary)';
    const textMuted = printMode ? '#4B5563' : 'var(--color-text-muted)';
    const accentPrimary = printMode ? '#1D4ED8' : 'var(--color-accent-primary)';
    const accentSecondary = printMode ? '#B45309' : 'var(--color-accent-secondary)';
    const nodeFill = printMode ? '#FFFFFF' : 'var(--color-surface-elevated)';
    const treatmentFill = printMode ? '#FEF3C7' : 'var(--color-accent-secondary-soft)';
    const assignFill = printMode ? '#EFF6FF' : 'var(--color-accent-primary-soft)';

    const svgChildren = [];
    const flowPathsToAnimate = [];
    const srParts = [];

    rows.forEach((row, rowIndex) => {
      const cy = topPad + rowIndex * rowHeight + rowHeight / 2;
      const groupName = t(row.groupLabelKey);
      const startX = leftLabelWidth + assignmentWidth;
      const endX = leftLabelWidth + assignmentWidth + maxStepIndex * stepSpacing + 28;

      srParts.push(
        `${groupName}${row.assignment ? ` (${row.assignment})` : ''}: ${row.steps
          .map((s) => (s.kind === 'gap' ? t('ui.explorer.gapLabel') : s.label))
          .join(' -> ')}`
      );

      // Group label on the left (split long parenthetical labels onto 2 clean lines)
      const parenIdx = groupName.indexOf(' (');
      if (groupName.length > 22 && parenIdx > 0) {
        const line1 = groupName.slice(0, parenIdx);
        const line2 = groupName.slice(parenIdx + 1);
        svgChildren.push(
          svgEl(
            documentObj,
            'text',
            {
              x: '14',
              y: String(cy - 3),
              fill: textPrimary,
              'font-family': 'var(--font-sans)',
              'font-size': compact ? '10.5' : '12',
              'font-weight': '600'
            },
            [
              svgEl(documentObj, 'tspan', { x: '14', dy: '0', textContent: line1 }),
              svgEl(documentObj, 'tspan', {
                x: '14',
                dy: '14',
                'font-size': compact ? '9.5' : '11',
                fill: textMuted,
                textContent: line2
              })
            ]
          )
        );
      } else {
        svgChildren.push(
          svgEl(documentObj, 'text', {
            x: '14',
            y: String(cy + 4),
            fill: textPrimary,
            'font-family': 'var(--font-sans)',
            'font-size': compact ? '11' : '12.5',
            'font-weight': '600',
            textContent: groupName
          })
        );
      }

      // Horizontal baseline track line
      const pathLen = Math.max(80, endX - (hasAssignment ? leftLabelWidth + 24 : startX));
      const flowPath = svgEl(documentObj, 'path', {
        d: `M ${hasAssignment ? leftLabelWidth + 22 : startX - 10} ${cy} H ${endX}`,
        fill: 'none',
        stroke: svgStroke,
        'stroke-width': '1.8',
        'stroke-dasharray': String(pathLen),
        'stroke-dashoffset':
          !printMode && lastAnimatedDesignId !== design.id ? String(pathLen) : '0',
        class: 'notation-flow-path'
      });
      flowPathsToAnimate.push(flowPath);
      svgChildren.push(flowPath);

      // Assignment node (ONLY when row.assignment !== null)
      if (row.assignment === 'R' || row.assignment === 'NR') {
        const ax = leftLabelWidth + 18;
        const assignNodeId = `${row.groupId}-assign`;
        const assignDesc = `${groupName} — ${buildAssignmentDescription(row.assignment, t)}`;
        const assignGroup = svgEl(
          documentObj,
          'g',
          {
            class: 'notation-node-group',
            tabindex: printMode ? undefined : '0',
            role: printMode ? undefined : 'button',
            'aria-label': assignDesc
          },
          [
            svgEl(documentObj, 'circle', {
              cx: String(ax),
              cy: String(cy),
              r: '20',
              fill: 'none',
              stroke: 'transparent',
              'stroke-width': '2',
              class: 'notation-node-ring'
            }),
            svgEl(documentObj, 'rect', {
              x: String(ax - 16),
              y: String(cy - 15),
              width: '32',
              height: '30',
              rx: '7',
              fill: assignFill,
              stroke: accentPrimary,
              'stroke-width': '1.8',
              class: 'notation-node-shape'
            }),
            svgEl(documentObj, 'text', {
              x: String(ax),
              y: String(cy + 4),
              'text-anchor': 'middle',
              fill: textPrimary,
              'font-family': 'var(--font-mono)',
              'font-size': '12',
              'font-weight': '700',
              textContent: row.assignment
            })
          ]
        );

        if (!printMode) {
          const activateAssign = () => selectNode(assignNodeId, assignDesc, { triggerAudio: true });
          assignGroup.addEventListener('click', activateAssign);
          assignGroup.addEventListener('focus', () => selectNode(assignNodeId, assignDesc));
          assignGroup.addEventListener('mouseenter', () => selectNode(assignNodeId, assignDesc));
          assignGroup.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activateAssign();
            }
          });
        }

        nodeGroupElements.set(assignNodeId, {
          group: assignGroup,
          phaseKey: 'assignment'
        });
        svgChildren.push(assignGroup);
      }

      // Render actual steps from notationRows
      for (const step of row.steps) {
        const sx = startX + 24 + step.phaseIndex * stepSpacing;
        const stepNodeId = `${row.groupId}-step-${step.phaseIndex}`;
        const stepDesc = `${groupName} — ${buildStepDescription(step, t)}`;

        let shapeNode;
        if (step.kind === 'treatment') {
          shapeNode = svgEl(documentObj, 'rect', {
            x: String(sx - 18),
            y: String(cy - 17),
            width: '36',
            height: '34',
            rx: '8',
            fill: treatmentFill,
            stroke: accentSecondary,
            'stroke-width': '2',
            class: 'notation-node-shape'
          });
        } else if (step.kind === 'observation') {
          shapeNode = svgEl(documentObj, 'circle', {
            cx: String(sx),
            cy: String(cy),
            r: '18',
            fill: nodeFill,
            stroke: accentPrimary,
            'stroke-width': '1.8',
            class: 'notation-node-shape'
          });
        } else {
          // Explicit structural gap (e.g., control row without intervention or pretest)
          shapeNode = svgEl(documentObj, 'rect', {
            x: String(sx - 14),
            y: String(cy - 12),
            width: '28',
            height: '24',
            rx: '5',
            fill: nodeFill,
            stroke: textMuted,
            'stroke-dasharray': '3 3',
            'stroke-width': '1.4',
            class: 'notation-node-shape'
          });
        }

        const labelNode = svgEl(documentObj, 'text', {
          x: String(sx),
          y: String(cy + 4),
          'text-anchor': 'middle',
          fill: step.kind === 'gap' ? textMuted : textPrimary,
          'font-family': 'var(--font-mono)',
          'font-size': stepCount > 6 ? '11.5' : '12.5',
          'font-weight': '700',
          textContent: step.kind === 'gap' ? '—' : step.label
        });

        const stepGroup = svgEl(
          documentObj,
          'g',
          {
            class: 'notation-node-group',
            tabindex: printMode ? undefined : '0',
            role: printMode ? undefined : 'button',
            'aria-label': stepDesc
          },
          [
            svgEl(documentObj, 'circle', {
              cx: String(sx),
              cy: String(cy),
              r: '23',
              fill: 'none',
              stroke: 'transparent',
              'stroke-width': '2',
              class: 'notation-node-ring'
            }),
            shapeNode,
            labelNode
          ]
        );

        if (!printMode) {
          const activateStep = () => selectNode(stepNodeId, stepDesc, { triggerAudio: true });
          stepGroup.addEventListener('click', activateStep);
          stepGroup.addEventListener('focus', () => selectNode(stepNodeId, stepDesc));
          stepGroup.addEventListener('mouseenter', () => selectNode(stepNodeId, stepDesc));
          stepGroup.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activateStep();
            }
          });
        }

        nodeGroupElements.set(stepNodeId, {
          group: stepGroup,
          phaseKey: `phase-${step.phaseIndex}`
        });
        svgChildren.push(stepGroup);
      }
    });

    const svgRoot = svgEl(
      documentObj,
      'svg',
      {
        viewBox: `0 0 ${svgWidth} ${svgHeight}`,
        class: 'notation-svg',
        role: 'img',
        'aria-label': `${t('ui.a11y.notationDiagramLabel')}: ${t(design.nameKey)}`
      },
      svgChildren
    );

    clearAndAppend(svgWrap, svgRoot);

    if (!printMode && lastAnimatedDesignId !== design.id) {
      lastAnimatedDesignId = design.id;
      const animateDraw = () => {
        for (const p of flowPathsToAnimate) {
          p.setAttribute('stroke-dashoffset', '0');
        }
      };
      if (windowObj && typeof windowObj.requestAnimationFrame === 'function') {
        windowObj.requestAnimationFrame(animateDraw);
      } else {
        animateDraw();
      }
    }

    if (tooltipBar && !isPlayingFlag && !selectedNodeId) {
      tooltipBar.textContent = t('ui.explorer.nodeTooltipDefault');
    }

    if (legendEl) {
      const symbolItems = Object.values(NOTATION_SYMBOLS).map((sym) =>
        el(documentObj, 'div', { className: 'notation-legend-item' }, [
          el(documentObj, 'kbd', { className: 'symbol-kbd', textContent: sym.symbol }),
          el(documentObj, 'span', {
            textContent: `${t(sym.meaningKey)} — ${t(sym.descriptionKey)}`
          })
        ])
      );
      clearAndAppend(legendEl, symbolItems);
    }

    figcaptionEl.textContent = `${t(design.nameKey)}. ${srParts.join('; ')}. ${t('notation.oVsDependentVariable')}`;
    updateFlowHighlights();
  }

  return Object.freeze({
    element: figureEl,
    update: render,
    playCausalFlow,
    stopCausalFlow,
    isPlaying: () => isPlayingFlag,
    destroy: () => stopCausalFlow({ silent: true })
  });
}
