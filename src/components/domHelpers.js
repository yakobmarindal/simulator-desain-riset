/**
 * Utilitas DOM & SVG Lokal untuk Obsidian Editorial Studio.
 * Seluruh node dibuat melalui DOM API & createElementNS tanpa HTML string injection.
 */

export const SVG_NS = 'http://www.w3.org/2000/svg';

export function el(doc, tag, attrs = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) {
      continue;
    }
    if (key === 'className') {
      node.className = value;
    } else if (key === 'textContent') {
      node.textContent = String(value);
    } else if (key === 'value') {
      node.value = String(value);
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dKey, dVal] of Object.entries(value)) {
        if (dVal !== undefined && dVal !== null) {
          node.setAttribute(`data-${dKey}`, String(dVal));
        }
      }
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }

  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(doc.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function svgEl(doc, tag, attrs = {}, children = []) {
  const node = doc.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) {
      continue;
    }
    if (key === 'textContent') {
      node.textContent = String(value);
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(doc.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function clearAndAppend(container, nodes) {
  const list = Array.isArray(nodes) ? nodes : [nodes];
  const filtered = list.filter(Boolean);
  if (typeof container.replaceChildren === 'function') {
    container.replaceChildren(...filtered);
    return;
  }
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  for (const item of filtered) {
    container.appendChild(item);
  }
}

export function createMonogramSvg(doc, size = 24) {
  return svgEl(
    doc,
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 32 32',
      fill: 'none',
      'aria-hidden': 'true'
    },
    [
      svgEl(doc, 'rect', {
        x: '2',
        y: '2',
        width: '28',
        height: '28',
        rx: '7',
        stroke: 'currentColor',
        'stroke-width': '1.8'
      }),
      svgEl(doc, 'path', {
        d: 'M7.5 9.5L12 16.5V22.5M16.5 9.5L12 16.5',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }),
      svgEl(doc, 'path', {
        d: 'M17.5 22.5V9.5L21 15.5L24.5 9.5V22.5',
        stroke: 'var(--color-accent-secondary, #F59E0B)',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      })
    ]
  );
}

export function createUiIconSvg(doc, name, size = 16) {
  const baseAttrs = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.9',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true'
  };

  const paths = {
    sun: [
      svgEl(doc, 'circle', { cx: '12', cy: '12', r: '4' }),
      svgEl(doc, 'path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41' })
    ],
    moon: [
      svgEl(doc, 'path', { d: 'M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z' })
    ],
    audioOn: [
      svgEl(doc, 'polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }),
      svgEl(doc, 'path', { d: 'M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14' })
    ],
    audioOff: [
      svgEl(doc, 'polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }),
      svgEl(doc, 'path', { d: 'M22 9l-6 6M16 9l6 6' })
    ],
    share: [
      svgEl(doc, 'circle', { cx: '18', cy: '5', r: '3' }),
      svgEl(doc, 'circle', { cx: '6', cy: '12', r: '3' }),
      svgEl(doc, 'circle', { cx: '18', cy: '19', r: '3' }),
      svgEl(doc, 'path', { d: 'M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98' })
    ],
    play: [svgEl(doc, 'polygon', { points: '6 4 20 12 6 20 6 4' })],
    stop: [svgEl(doc, 'rect', { x: '6', y: '6', width: '12', height: '12', rx: '2' })],
    print: [
      svgEl(doc, 'polyline', { points: '6 9 6 2 18 2 18 9' }),
      svgEl(doc, 'path', { d: 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2' }),
      svgEl(doc, 'rect', { x: '6', y: '14', width: '12', height: '8' })
    ],
    reset: [
      svgEl(doc, 'path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }),
      svgEl(doc, 'polyline', { points: '3 3 3 8 8 8' })
    ],
    copy: [
      svgEl(doc, 'rect', { x: '9', y: '9', width: '13', height: '13', rx: '2' }),
      svgEl(doc, 'path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' })
    ],
    close: [svgEl(doc, 'path', { d: 'M18 6L6 18M6 6l12 12' })],
    swap: [
      svgEl(doc, 'path', { d: 'M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16' })
    ],
    external: [
      svgEl(doc, 'path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3' })
    ]
  };

  return svgEl(doc, 'svg', baseAttrs, paths[name] || paths.share);
}

export function createThreatIconSvg(doc, threatId, size = 18) {
  const attrs = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.8',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    class: 'threat-icon',
    'aria-hidden': 'true'
  };

  const icons = {
    history: [
      svgEl(doc, 'circle', { cx: '12', cy: '12', r: '9' }),
      svgEl(doc, 'polyline', { points: '12 7 12 12 15.5 14' })
    ],
    maturation: [
      svgEl(doc, 'path', { d: 'M4 19L10 13L14 15L20 7' }),
      svgEl(doc, 'polyline', { points: '15 7 20 7 20 12' })
    ],
    testing: [
      svgEl(doc, 'rect', { x: '4', y: '3', width: '16', height: '18', rx: '2' }),
      svgEl(doc, 'path', { d: 'M8 8h8M8 12h8M8 16h5' })
    ],
    instrumentation: [
      svgEl(doc, 'path', { d: 'M3 12h18' }),
      svgEl(doc, 'path', { d: 'M6 9v6M10 10v4M14 8v8M18 10v4' })
    ],
    'statistical-regression': [
      svgEl(doc, 'path', { d: 'M4 5c4 0 5 7 8 7s4-7 8-7' }),
      svgEl(doc, 'line', { x1: '3', y1: '12', x2: '21', y2: '12', 'stroke-dasharray': '2 2' }),
      svgEl(doc, 'path', { d: 'M12 19v-4M9 17l3-2 3 2' })
    ],
    selection: [
      svgEl(doc, 'circle', { cx: '8', cy: '9', r: '3' }),
      svgEl(doc, 'circle', { cx: '16', cy: '9', r: '3' }),
      svgEl(doc, 'path', { d: 'M3 19c0-2.5 2.2-4 5-4M11 19c0-2.5 2.2-4 5-4 2.8 0 5 1.5 5 4' })
    ],
    attrition: [
      svgEl(doc, 'path', { d: 'M4 7h10l2 5-2 5H4' }),
      svgEl(doc, 'path', { d: 'M17 12h4M19 10l2 2-2 2' })
    ],
    'selection-maturation': [
      svgEl(doc, 'path', { d: 'M4 17C8 15 13 11 20 6' }),
      svgEl(doc, 'path', { d: 'M4 17C9 17 14 16 20 14' })
    ]
  };

  return svgEl(doc, 'svg', attrs, icons[threatId] || icons.history);
}

export function createHeroIllustrationSvg(doc, titleText, descText) {
  const titleId = 'hero-svg-title';
  const descId = 'hero-svg-desc';
  return svgEl(
    doc,
    'svg',
    {
      viewBox: '0 0 420 210',
      class: 'hero-svg',
      role: 'img',
      'aria-labelledby': `${titleId} ${descId}`
    },
    [
      svgEl(doc, 'title', { id: titleId, textContent: titleText }),
      svgEl(doc, 'desc', { id: descId, textContent: descText }),
      // Layer 1: Background frame & guide line
      svgEl(doc, 'g', { class: 'hero-svg-bg' }, [
        svgEl(doc, 'rect', {
          x: '8',
          y: '8',
          width: '404',
          height: '194',
          rx: '14',
          fill: 'var(--color-hero-canvas-bg)',
          stroke: 'var(--color-border-default)',
          'stroke-width': '1.2'
        }),
        svgEl(doc, 'line', {
          x1: '24',
          y1: '105',
          x2: '396',
          y2: '105',
          stroke: 'var(--color-border-subtle)',
          'stroke-dasharray': '4 4'
        })
      ]),
      // Layer 2: Connector paths & rival threat vector (strictly below opaque nodes)
      svgEl(doc, 'g', { class: 'hero-svg-connectors' }, [
        svgEl(doc, 'path', {
          d: 'M88 96 C118 70, 128 60, 156 60 H332',
          fill: 'none',
          stroke: 'var(--color-hero-connector-primary)',
          'stroke-width': '2.2'
        }),
        svgEl(doc, 'path', {
          d: 'M88 114 C118 140, 128 150, 156 150 H332',
          fill: 'none',
          stroke: 'var(--color-hero-connector-secondary)',
          'stroke-width': '1.9',
          'stroke-dasharray': '5 4'
        }),
        svgEl(doc, 'path', {
          d: 'M254 18V36',
          stroke: 'var(--color-status-conditional)',
          'stroke-width': '1.8',
          'stroke-dasharray': '3 2'
        }),
        svgEl(doc, 'polygon', {
          points: '250,34 258,34 254,40',
          fill: 'var(--color-status-conditional)'
        })
      ]),
      // Layer 3: Opaque theme-responsive node shapes (masking connector lines cleanly)
      svgEl(doc, 'g', { class: 'hero-svg-nodes' }, [
        svgEl(doc, 'circle', {
          cx: '64',
          cy: '105',
          r: '27',
          'data-hero-node': 'assignment',
          fill: 'var(--color-hero-node-r-bg)',
          stroke: 'var(--color-hero-connector-primary)',
          'stroke-width': '2'
        }),
        svgEl(doc, 'circle', {
          cx: '176',
          cy: '60',
          r: '15',
          'data-hero-node': 'O1',
          fill: 'var(--color-surface-elevated)',
          stroke: 'var(--color-border-strong)',
          'stroke-width': '1.6'
        }),
        svgEl(doc, 'rect', {
          x: '234',
          y: '43',
          width: '40',
          height: '34',
          rx: '8',
          'data-hero-node': 'X',
          fill: 'var(--color-hero-node-x-bg)',
          stroke: 'var(--color-accent-secondary)',
          'stroke-width': '2'
        }),
        svgEl(doc, 'circle', {
          cx: '332',
          cy: '60',
          r: '15',
          'data-hero-node': 'O2',
          fill: 'var(--color-surface-elevated)',
          stroke: 'var(--color-hero-connector-primary)',
          'stroke-width': '2'
        }),
        svgEl(doc, 'circle', {
          cx: '176',
          cy: '150',
          r: '15',
          'data-hero-node': 'O3',
          fill: 'var(--color-surface-elevated)',
          stroke: 'var(--color-border-strong)',
          'stroke-width': '1.6'
        }),
        svgEl(doc, 'circle', {
          cx: '332',
          cy: '150',
          r: '15',
          'data-hero-node': 'O4',
          fill: 'var(--color-surface-elevated)',
          stroke: 'var(--color-border-strong)',
          'stroke-width': '1.6'
        })
      ]),
      // Layer 4: Foreground node labels & schematic caption (strictly above nodes)
      svgEl(doc, 'g', { class: 'hero-svg-labels' }, [
        svgEl(doc, 'text', {
          x: '64',
          y: '109',
          'text-anchor': 'middle',
          fill: 'var(--color-hero-node-r-text)',
          'font-family': 'var(--font-mono)',
          'font-size': '11.5',
          'font-weight': '700',
          textContent: 'R / NR'
        }),
        svgEl(doc, 'text', {
          x: '176',
          y: '64',
          'text-anchor': 'middle',
          fill: 'var(--color-text-primary)',
          'font-family': 'var(--font-mono)',
          'font-size': '12',
          'font-weight': '600',
          textContent: 'O1'
        }),
        svgEl(doc, 'text', {
          x: '254',
          y: '65',
          'text-anchor': 'middle',
          fill: 'var(--color-hero-node-x-text)',
          'font-family': 'var(--font-mono)',
          'font-size': '14',
          'font-weight': '700',
          textContent: 'X'
        }),
        svgEl(doc, 'text', {
          x: '332',
          y: '64',
          'text-anchor': 'middle',
          fill: 'var(--color-text-primary)',
          'font-family': 'var(--font-mono)',
          'font-size': '12',
          'font-weight': '600',
          textContent: 'O2'
        }),
        svgEl(doc, 'text', {
          x: '176',
          y: '154',
          'text-anchor': 'middle',
          fill: 'var(--color-text-primary)',
          'font-family': 'var(--font-mono)',
          'font-size': '12',
          'font-weight': '600',
          textContent: 'O3'
        }),
        svgEl(doc, 'text', {
          x: '332',
          y: '154',
          'text-anchor': 'middle',
          fill: 'var(--color-text-primary)',
          'font-family': 'var(--font-mono)',
          'font-size': '12',
          'font-weight': '600',
          textContent: 'O4'
        }),
        svgEl(doc, 'text', {
          x: '210',
          y: '188',
          'text-anchor': 'middle',
          fill: 'var(--color-text-secondary)',
          'font-family': 'var(--font-mono)',
          'font-size': '10',
          'font-weight': '500',
          textContent: 'O = Observation · X = Intervention · Δ ≠ Automatic Proof'
        })
      ])
    ]
  );
}

export function createCaseIconSvg(doc, caseId, size = 44) {
  const attrs = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    'aria-hidden': 'true'
  };

  const frame = svgEl(doc, 'rect', {
    x: '2',
    y: '2',
    width: '44',
    height: '44',
    rx: '10',
    fill: 'var(--color-surface-subtle)',
    stroke: 'var(--color-border-default)',
    'stroke-width': '1.4'
  });

  const artwork = {
    'intact-classrooms': [
      svgEl(doc, 'rect', { x: '9', y: '13', width: '12', height: '22', rx: '3', stroke: 'var(--color-accent-primary)', 'stroke-width': '1.8' }),
      svgEl(doc, 'rect', { x: '27', y: '13', width: '12', height: '22', rx: '3', stroke: 'var(--color-accent-secondary)', 'stroke-width': '1.8' }),
      svgEl(doc, 'path', { d: 'M12 20h6M12 25h6M30 20h6M30 25h6', stroke: 'currentColor', 'stroke-width': '1.5' })
    ],
    'lab-pretest-sensitivity': [
      svgEl(doc, 'circle', { cx: '24', cy: '24', r: '12', stroke: 'var(--color-accent-primary)', 'stroke-width': '1.8' }),
      svgEl(doc, 'circle', { cx: '24', cy: '24', r: '5', stroke: 'var(--color-accent-secondary)', 'stroke-width': '1.8' }),
      svgEl(doc, 'path', { d: 'M24 8v4M24 36v4M8 24h4M36 24h4', stroke: 'currentColor', 'stroke-width': '1.6' })
    ],
    'policy-archival-time-series': [
      svgEl(doc, 'path', { d: 'M9 31l7-4 6 2 7-11 10-3', stroke: 'var(--color-accent-primary)', 'stroke-width': '2', 'stroke-linecap': 'round' }),
      svgEl(doc, 'line', { x1: '24', y1: '10', x2: '24', y2: '38', stroke: 'var(--color-accent-secondary)', 'stroke-width': '1.8', 'stroke-dasharray': '3 3' })
    ],
    'alternating-conditions-counterbalanced': [
      svgEl(doc, 'path', { d: 'M10 17h26M31 12l5 5-5 5', stroke: 'var(--color-accent-primary)', 'stroke-width': '1.8', 'stroke-linecap': 'round' }),
      svgEl(doc, 'path', { d: 'M38 31H12M17 26l-5 5 5 5', stroke: 'var(--color-accent-secondary)', 'stroke-width': '1.8', 'stroke-linecap': 'round' })
    ]
  };

  return svgEl(doc, 'svg', attrs, [frame, ...(artwork[caseId] || artwork['intact-classrooms'])]);
}
