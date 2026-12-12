/**
 * Katalog Sembilan Desain Riset & Pemetaan Delapan Ancaman Validitas Internal.
 * Modul ini berdiri sebagai akar dependency satu arah (tidak mengimpor references.js).
 */

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const propNames = Object.getOwnPropertyNames(value);
  for (const name of propNames) {
    const prop = value[name];
    if (prop !== null && typeof prop === 'object') {
      deepFreeze(prop);
    }
  }
  return Object.freeze(value);
}

export const DESIGN_FAMILIES = Object.freeze([
  'pre-experimental',
  'quasi-experimental',
  'true-experimental'
]);

export const THREAT_IDS = Object.freeze([
  'history',
  'maturation',
  'testing',
  'instrumentation',
  'statistical-regression',
  'selection',
  'attrition',
  'selection-maturation'
]);

export const THREAT_STATUSES = Object.freeze([
  'controlled',
  'conditional',
  'vulnerable'
]);

/**
 * Makna simbol notasi Campbell-Stanley.
 * Catatan penting: O menandakan titik observasi/pengukuran hasil, BUKAN nama variabel terikat.
 * X menandakan perlakuan/intervensi, bukan simbol variabel terikat.
 */
export const NOTATION_SYMBOLS = deepFreeze({
  R: {
    symbol: 'R',
    meaningKey: 'notation.symbols.R.meaning',
    descriptionKey: 'notation.symbols.R.description'
  },
  NR: {
    symbol: 'NR',
    meaningKey: 'notation.symbols.NR.meaning',
    descriptionKey: 'notation.symbols.NR.description'
  },
  X: {
    symbol: 'X',
    meaningKey: 'notation.symbols.X.meaning',
    descriptionKey: 'notation.symbols.X.description'
  },
  O: {
    symbol: 'O',
    meaningKey: 'notation.symbols.O.meaning',
    descriptionKey: 'notation.symbols.O.description'
  }
});

const STATUS_MATRIX = {
  'one-shot-case': {
    history: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    maturation: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'conditional',
      refs: ['campbell-1957', 'campbell-stanley-1963']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'barnett-2005']
    },
    selection: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    attrition: {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'selection-maturation': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979']
    }
  },
  'one-group-pretest-posttest': {
    history: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    maturation: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'barnett-2005', 'shadish-2002']
    },
    selection: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    attrition: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'selection-maturation': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979']
    }
  },
  'static-group-comparison': {
    history: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979']
    },
    maturation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'barnett-2005']
    },
    selection: {
      status: 'vulnerable',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    attrition: {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'selection-maturation': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    }
  },
  'nonequivalent-control-group': {
    history: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    maturation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    testing: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'barnett-2005', 'shadish-2002']
    },
    selection: {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    attrition: {
      status: 'conditional',
      refs: ['cook-campbell-1979', 'shadish-2002']
    },
    'selection-maturation': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    }
  },
  'interrupted-time-series': {
    history: {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'bernal-2017']
    },
    maturation: {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'bernal-2017']
    },
    testing: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'bernal-2017']
    },
    'statistical-regression': {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'barnett-2005', 'bernal-2017']
    },
    selection: {
      status: 'conditional',
      refs: ['cook-campbell-1979', 'shadish-2002', 'bernal-2017']
    },
    attrition: {
      status: 'conditional',
      refs: ['cook-campbell-1979', 'shadish-2002']
    },
    'selection-maturation': {
      status: 'conditional',
      refs: ['cook-campbell-1979', 'shadish-2002']
    }
  },
  'counterbalanced-design': {
    history: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    maturation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'barnett-2005']
    },
    selection: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    },
    attrition: {
      status: 'conditional',
      refs: ['cook-campbell-1979', 'shadish-2002']
    },
    'selection-maturation': {
      status: 'vulnerable',
      refs: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002']
    }
  },
  'pretest-posttest-control': {
    history: {
      status: 'conditional',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    maturation: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'conditional',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'barnett-2005', 'shadish-2002']
    },
    selection: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    attrition: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018']
    },
    'selection-maturation': {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    }
  },
  'posttest-only-control': {
    history: {
      status: 'conditional',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    maturation: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'barnett-2005', 'shadish-2002']
    },
    selection: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    attrition: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018']
    },
    'selection-maturation': {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    }
  },
  'solomon-four-group': {
    history: {
      status: 'conditional',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    maturation: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    testing: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    instrumentation: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    },
    'statistical-regression': {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'barnett-2005', 'shadish-2002']
    },
    selection: {
      status: 'controlled',
      refs: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002']
    },
    attrition: {
      status: 'conditional',
      refs: ['campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018']
    },
    'selection-maturation': {
      status: 'controlled',
      refs: ['campbell-stanley-1963', 'shadish-2002']
    }
  }
};

function buildThreatAssessments(designId) {
  const matrixForDesign = STATUS_MATRIX[designId];
  return THREAT_IDS.map((threatId) => {
    const entry = matrixForDesign[threatId];
    return {
      threatId,
      status: entry.status,
      rationaleKey: `assessments.${designId}.${threatId}.rationale`,
      causalMechanismKey: `assessments.${designId}.${threatId}.mechanism`,
      assumptionKey: `assessments.${designId}.${threatId}.assumption`,
      modifyingConditionKey: `assessments.${designId}.${threatId}.condition`,
      referenceIds: [...entry.refs]
    };
  });
}

function makeStep(kind, label, phaseIndex, role = null) {
  return {
    kind,
    label,
    phaseIndex,
    role
  };
}

function makeNotationRow(groupId, groupLabelKey, assignment, steps) {
  return {
    groupId,
    groupLabelKey,
    assignment,
    steps
  };
}

const RAW_DESIGNS = [
  {
    id: 'one-shot-case',
    nameKey: 'designs.one-shot-case.name',
    summaryKey: 'designs.one-shot-case.summary',
    family: 'pre-experimental',
    hasRandomAssignment: false,
    hasControlGroup: false,
    hasPretest: false,
    notationSummary: 'X   O1',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.singleExposed', null, [
        makeStep('treatment', 'X', 0, 'intervention'),
        makeStep('observation', 'O1', 1, 'posttest')
      ])
    ],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.one-shot-case.assumptions.a1',
      'designs.one-shot-case.assumptions.a2'
    ],
    contextualNoteKey: 'designs.one-shot-case.contextualNote',
    threatAssessments: buildThreatAssessments('one-shot-case')
  },
  {
    id: 'one-group-pretest-posttest',
    nameKey: 'designs.one-group-pretest-posttest.name',
    summaryKey: 'designs.one-group-pretest-posttest.summary',
    family: 'pre-experimental',
    hasRandomAssignment: false,
    hasControlGroup: false,
    hasPretest: true,
    notationSummary: 'O1   X   O2',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.singleGroup', null, [
        makeStep('observation', 'O1', 0, 'pretest'),
        makeStep('treatment', 'X', 1, 'intervention'),
        makeStep('observation', 'O2', 2, 'posttest')
      ])
    ],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002', 'barnett-2005', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.one-group-pretest-posttest.assumptions.a1',
      'designs.one-group-pretest-posttest.assumptions.a2'
    ],
    contextualNoteKey: 'designs.one-group-pretest-posttest.contextualNote',
    threatAssessments: buildThreatAssessments('one-group-pretest-posttest')
  },
  {
    id: 'static-group-comparison',
    nameKey: 'designs.static-group-comparison.name',
    summaryKey: 'designs.static-group-comparison.summary',
    family: 'pre-experimental',
    hasRandomAssignment: false,
    hasControlGroup: true,
    hasPretest: false,
    notationSummary: 'NR: X  O1 | NR: -  O2',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.treatmentGroup', 'NR', [
        makeStep('treatment', 'X', 0, 'intervention'),
        makeStep('observation', 'O1', 1, 'posttest')
      ]),
      makeNotationRow('G2', 'notation.groups.comparisonGroup', 'NR', [
        makeStep('gap', null, 0, 'no-intervention'),
        makeStep('observation', 'O2', 1, 'posttest')
      ])
    ],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.static-group-comparison.assumptions.a1',
      'designs.static-group-comparison.assumptions.a2'
    ],
    contextualNoteKey: 'designs.static-group-comparison.contextualNote',
    threatAssessments: buildThreatAssessments('static-group-comparison')
  },
  {
    id: 'nonequivalent-control-group',
    nameKey: 'designs.nonequivalent-control-group.name',
    summaryKey: 'designs.nonequivalent-control-group.summary',
    family: 'quasi-experimental',
    hasRandomAssignment: false,
    hasControlGroup: true,
    hasPretest: true,
    notationSummary: 'NR: O1  X  O2 | NR: O3  -  O4',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.treatmentGroup', 'NR', [
        makeStep('observation', 'O1', 0, 'pretest'),
        makeStep('treatment', 'X', 1, 'intervention'),
        makeStep('observation', 'O2', 2, 'posttest')
      ]),
      makeNotationRow('G2', 'notation.groups.comparisonGroup', 'NR', [
        makeStep('observation', 'O3', 0, 'pretest'),
        makeStep('gap', null, 1, 'no-intervention'),
        makeStep('observation', 'O4', 2, 'posttest')
      ])
    ],
    referenceIds: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'barnett-2005', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.nonequivalent-control-group.assumptions.a1',
      'designs.nonequivalent-control-group.assumptions.a2',
      'designs.nonequivalent-control-group.assumptions.a3'
    ],
    contextualNoteKey: 'designs.nonequivalent-control-group.contextualNote',
    threatAssessments: buildThreatAssessments('nonequivalent-control-group')
  },
  {
    id: 'interrupted-time-series',
    nameKey: 'designs.interrupted-time-series.name',
    summaryKey: 'designs.interrupted-time-series.summary',
    family: 'quasi-experimental',
    hasRandomAssignment: false,
    hasControlGroup: false,
    hasPretest: true,
    notationSummary: 'O1 O2 O3 O4  X  O5 O6 O7 O8',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.timeSeriesUnit', null, [
        makeStep('observation', 'O1', 0, 'baseline-series'),
        makeStep('observation', 'O2', 1, 'baseline-series'),
        makeStep('observation', 'O3', 2, 'baseline-series'),
        makeStep('observation', 'O4', 3, 'baseline-series'),
        makeStep('treatment', 'X', 4, 'interruption'),
        makeStep('observation', 'O5', 5, 'post-series'),
        makeStep('observation', 'O6', 6, 'post-series'),
        makeStep('observation', 'O7', 7, 'post-series'),
        makeStep('observation', 'O8', 8, 'post-series')
      ])
    ],
    referenceIds: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'bernal-2017', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.interrupted-time-series.assumptions.a1',
      'designs.interrupted-time-series.assumptions.a2',
      'designs.interrupted-time-series.assumptions.a3'
    ],
    contextualNoteKey: 'designs.interrupted-time-series.contextualNote',
    threatAssessments: buildThreatAssessments('interrupted-time-series')
  },
  {
    id: 'counterbalanced-design',
    nameKey: 'designs.counterbalanced-design.name',
    summaryKey: 'designs.counterbalanced-design.summary',
    family: 'quasi-experimental',
    hasRandomAssignment: false,
    hasControlGroup: true,
    hasPretest: false,
    notationSummary: 'NR: X1 O1 X2 O2 | NR: X2 O3 X1 O4',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.sequenceA', 'NR', [
        makeStep('treatment', 'X1', 0, 'condition-1'),
        makeStep('observation', 'O1', 1, 'period-1'),
        makeStep('treatment', 'X2', 2, 'condition-2'),
        makeStep('observation', 'O2', 3, 'period-2')
      ]),
      makeNotationRow('G2', 'notation.groups.sequenceB', 'NR', [
        makeStep('treatment', 'X2', 0, 'condition-2'),
        makeStep('observation', 'O3', 1, 'period-1'),
        makeStep('treatment', 'X1', 2, 'condition-1'),
        makeStep('observation', 'O4', 3, 'period-2')
      ])
    ],
    referenceIds: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.counterbalanced-design.assumptions.a1',
      'designs.counterbalanced-design.assumptions.a2',
      'designs.counterbalanced-design.assumptions.a3'
    ],
    contextualNoteKey: 'designs.counterbalanced-design.contextualNote',
    threatAssessments: buildThreatAssessments('counterbalanced-design')
  },
  {
    id: 'pretest-posttest-control',
    nameKey: 'designs.pretest-posttest-control.name',
    summaryKey: 'designs.pretest-posttest-control.summary',
    family: 'true-experimental',
    hasRandomAssignment: true,
    hasControlGroup: true,
    hasPretest: true,
    notationSummary: 'R: O1  X  O2 | R: O3  -  O4',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.experimentalGroup', 'R', [
        makeStep('observation', 'O1', 0, 'pretest'),
        makeStep('treatment', 'X', 1, 'intervention'),
        makeStep('observation', 'O2', 2, 'posttest')
      ]),
      makeNotationRow('G2', 'notation.groups.controlGroup', 'R', [
        makeStep('observation', 'O3', 0, 'pretest'),
        makeStep('gap', null, 1, 'no-intervention'),
        makeStep('observation', 'O4', 2, 'posttest')
      ])
    ],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002', 'barnett-2005', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.pretest-posttest-control.assumptions.a1',
      'designs.pretest-posttest-control.assumptions.a2',
      'designs.pretest-posttest-control.assumptions.a3'
    ],
    contextualNoteKey: 'designs.pretest-posttest-control.contextualNote',
    threatAssessments: buildThreatAssessments('pretest-posttest-control')
  },
  {
    id: 'posttest-only-control',
    nameKey: 'designs.posttest-only-control.name',
    summaryKey: 'designs.posttest-only-control.summary',
    family: 'true-experimental',
    hasRandomAssignment: true,
    hasControlGroup: true,
    hasPretest: false,
    notationSummary: 'R: X  O1 | R: -  O2',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.experimentalGroup', 'R', [
        makeStep('treatment', 'X', 0, 'intervention'),
        makeStep('observation', 'O1', 1, 'posttest')
      ]),
      makeNotationRow('G2', 'notation.groups.controlGroup', 'R', [
        makeStep('gap', null, 0, 'no-intervention'),
        makeStep('observation', 'O2', 1, 'posttest')
      ])
    ],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.posttest-only-control.assumptions.a1',
      'designs.posttest-only-control.assumptions.a2'
    ],
    contextualNoteKey: 'designs.posttest-only-control.contextualNote',
    threatAssessments: buildThreatAssessments('posttest-only-control')
  },
  {
    id: 'solomon-four-group',
    nameKey: 'designs.solomon-four-group.name',
    summaryKey: 'designs.solomon-four-group.summary',
    family: 'true-experimental',
    hasRandomAssignment: true,
    hasControlGroup: true,
    hasPretest: true,
    notationSummary: 'R: O1 X O2 | R: O3 - O4 | R: - X O5 | R: - - O6',
    notationRows: [
      makeNotationRow('G1', 'notation.groups.solomonPretestExp', 'R', [
        makeStep('observation', 'O1', 0, 'pretest'),
        makeStep('treatment', 'X', 1, 'intervention'),
        makeStep('observation', 'O2', 2, 'posttest')
      ]),
      makeNotationRow('G2', 'notation.groups.solomonPretestCtrl', 'R', [
        makeStep('observation', 'O3', 0, 'pretest'),
        makeStep('gap', null, 1, 'no-intervention'),
        makeStep('observation', 'O4', 2, 'posttest')
      ]),
      makeNotationRow('G3', 'notation.groups.solomonNoPretestExp', 'R', [
        makeStep('gap', null, 0, 'no-pretest'),
        makeStep('treatment', 'X', 1, 'intervention'),
        makeStep('observation', 'O5', 2, 'posttest')
      ]),
      makeNotationRow('G4', 'notation.groups.solomonNoPretestCtrl', 'R', [
        makeStep('gap', null, 0, 'no-pretest'),
        makeStep('gap', null, 1, 'no-intervention'),
        makeStep('observation', 'O6', 2, 'posttest')
      ])
    ],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018'],
    assumptionsKeys: [
      'designs.solomon-four-group.assumptions.a1',
      'designs.solomon-four-group.assumptions.a2',
      'designs.solomon-four-group.assumptions.a3'
    ],
    contextualNoteKey: 'designs.solomon-four-group.contextualNote',
    threatAssessments: buildThreatAssessments('solomon-four-group')
  }
];

export const DESIGN_CATALOG = deepFreeze(RAW_DESIGNS);

export const DESIGN_IDS = Object.freeze(DESIGN_CATALOG.map((design) => design.id));

const DESIGN_BY_ID = Object.freeze(
  Object.fromEntries(DESIGN_CATALOG.map((design) => [design.id, design]))
);

/**
 * Mengembalikan objek desain yang dibekukan untuk designId yang valid, atau null jika tidak ditemukan.
 * @param {string} designId
 * @returns {object|null}
 */
export function getDesignById(designId) {
  if (typeof designId !== 'string' || !Object.hasOwn(DESIGN_BY_ID, designId)) {
    return null;
  }
  return DESIGN_BY_ID[designId];
}

/**
 * Mengembalikan daftar seluruh sembilan desain riset (beku).
 * @returns {readonly object[]}
 */
export function getAllDesigns() {
  return DESIGN_CATALOG;
}

/**
 * Menyaring desain berdasarkan rumpun desain yang valid.
 * @param {string} familyId
 * @returns {readonly object[]}
 */
export function getDesignsByFamily(familyId) {
  if (typeof familyId !== 'string' || !DESIGN_FAMILIES.includes(familyId)) {
    return Object.freeze([]);
  }
  return Object.freeze(DESIGN_CATALOG.filter((design) => design.family === familyId));
}
