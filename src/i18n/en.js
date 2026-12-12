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

const enDictionary = {
  project: {
    name: 'Interactive Research Design & Internal Validity Simulator',
    shortName: 'Research Design Simulator',
    creator: 'Yakob Yenbiser Marindal',
    ecosystem: 'YM — Yakob Yenbiser Marindal',
    portfolioPosition: 'Third project in the YM portfolio ecosystem',
    tagline: 'A quantitative psychological research methodology laboratory grounded in conceptual evidence and zero-tracking.',
    license: 'MIT License — Copyright (c) 2026 Yakob Yenbiser Marindal'
  },
  families: {
    'pre-experimental': {
      name: 'Pre-Experimental',
      description: 'Designs lacking random assignment and an adequate comparison group to separate treatment effects from alternative explanations.',
      methodologicalNote: 'Grouping under pre-experimental follows Campbell–Stanley (1963) conventions for instructional clarity; descriptive utility still depends on study context.'
    },
    'quasi-experimental': {
      name: 'Quasi-Experimental',
      description: 'Field or applied designs manipulating or observing an intervention without full random assignment of units across conditions.',
      methodologicalNote: 'Quasi-experimental designs are not automatically inferior for applied questions, but they require careful examination of equivalence assumptions and rival causal threats.'
    },
    'true-experimental': {
      name: 'True Experimental',
      description: 'Designs using random assignment (R) of participants to treatment and comparison conditions to balance baseline characteristics probabilistically.',
      methodologicalNote: 'Random assignment helps control baseline selection bias, yet it does not replace procedural controls over attrition, instrumentation, or external events.'
    }
  },
  designs: {
    'one-shot-case': {
      name: 'One-Shot Case Study',
      summary: 'A single group receives a treatment (X) followed by a single post-treatment observation (O1) with no pretest and no comparison group.',
      contextualNote: 'This design describes only post-treatment status and cannot isolate treatment impact from history, maturation, or selection.',
      assumptions: {
        a1: 'Interpreting O1 relies on an implicit external or historical benchmark, which is not equivalent to a concurrent comparison group.',
        a2: 'The absence of a pretest prevents direct observation of within-group change from baseline.'
      }
    },
    'one-group-pretest-posttest': {
      name: 'One-Group Pretest–Posttest Design',
      summary: 'A single group is measured before the treatment (O1), exposed to the treatment (X), and measured again (O2) without a comparison group.',
      contextualNote: 'The difference between O2 and O1 blends potential treatment effects with every rival process unfolding over the same interval.',
      assumptions: {
        a1: 'Change from O1 to O2 is assumed not to stem from external historical events or natural biological/psychological maturation.',
        a2: 'Measurement instruments, scoring standards, and participant familiarity with the test are assumed constant from O1 to O2.'
      }
    },
    'static-group-comparison': {
      name: 'Static-Group Comparison',
      summary: 'Two preexisting or naturally formed groups (NR) are compared at posttest (O1 and O2) without a pretest.',
      contextualNote: 'Differences between O1 and O2 may reflect preexisting baseline differences present before X occurred.',
      assumptions: {
        a1: 'Both groups are assumed comparable prior to X despite the absence of random assignment or pretest evidence.',
        a2: 'Participant retention and dropout patterns (attrition) are assumed equivalent across both groups.'
      }
    },
    'nonequivalent-control-group': {
      name: 'Nonequivalent Control Group Design',
      summary: 'Two intact groups (NR) complete both pretest and posttest, with one group receiving the treatment (X) and the other serving as comparison.',
      contextualNote: 'Without randomization, the pretest helps detect initial differences but does not eliminate selection–maturation interaction or statistical regression.',
      assumptions: {
        a1: 'Natural developmental trajectories (maturation) and external event exposure are assumed parallel across treatment and comparison groups.',
        a2: 'Selection into the treatment group was not triggered by extreme pretest scores prone to regression to the mean.',
        a3: 'Observations O1–O4 use equivalent instruments free from differential calibration drift between groups.'
      }
    },
    'interrupted-time-series': {
      name: 'Interrupted Time-Series Design',
      summary: 'A sequence of repeated observations before and after an intervention (O1–O4, X, O5–O8) on a single unit or population to examine shifts in level and slope.',
      contextualNote: 'Design strength depends on baseline series stability, absence of co-occurring events at X, and consistent archival recording.',
      assumptions: {
        a1: 'No other policy or external event coincides precisely with the onset of intervention X (co-intervention / history).',
        a2: 'Operational definitions, recording systems, and measurement instruments remain constant across O1–O8.',
        a3: 'Sufficient pre- and post-intervention time points exist to model baseline trend and seasonality reliably.'
      }
    },
    'counterbalanced-design': {
      name: 'Counterbalanced Design (Intact-Group Crossover)',
      summary: 'Two or more intact groups (NR) receive treatments in reversed sequences (e.g., X1 then X2 vs. X2 then X1) with repeated observations.',
      contextualNote: 'Classification under quasi-experimental follows Campbell–Stanley (1963) intact-group counterbalancing. The term counterbalancing alone does not establish presence or absence of random assignment and does not automatically eliminate carryover or selection–maturation threats.',
      assumptions: {
        a1: 'Carryover effects from the first treatment into the second period are assumed negligible or controlled through adequate washout.',
        a2: 'Methodological status must be evaluated against the actual condition-allocation mechanism, randomization status, group structure, and implementation context.',
        a3: 'Treatment order is assumed not to interact with preexisting characteristics of intact groups.'
      }
    },
    'pretest-posttest-control': {
      name: 'Pretest–Posttest Control Group Design',
      summary: 'Participants are randomly assigned (R) to experimental and control groups; both complete a pretest, only the experimental group receives X, and both complete a posttest.',
      contextualNote: 'Random assignment controls initial selection bias and differential regression, though pretest sensitization (testing × treatment interaction) remains relevant for reactive measures.',
      assumptions: {
        a1: 'Random assignment (R) is implemented with integrity, without allocation subversion or cross-group contamination.',
        a2: 'Administering pretest O1/O3 does not sensitize participants in a way that alters their response to X.',
        a3: 'Post-randomization attrition is minimal and does not differ systematically between experimental and control groups.'
      }
    },
    'posttest-only-control': {
      name: 'Posttest-Only Control Group Design',
      summary: 'Participants are randomly assigned (R) to an experimental group (X then O1) and a control group (no X then O2) without a pretest.',
      contextualNote: 'Omitting the pretest eliminates testing sensitization while relying on randomization to equate initial group distributions.',
      assumptions: {
        a1: 'Sample size and randomization procedure (R) are sufficient to balance baseline characteristics probabilistically across groups.',
        a2: 'Differential dropout (attrition) linked to receiving or not receiving X does not distort the final comparison.'
      }
    },
    'solomon-four-group': {
      name: 'Solomon Four-Group Design',
      summary: 'Participants are randomly assigned (R) to four groups—two receiving a pretest and two without—to isolate both the treatment effect and pretest sensitization.',
      contextualNote: 'The four-cell structure directly tests pretest × treatment interaction at the cost of larger sample requirements.',
      assumptions: {
        a1: 'Random allocation across all four groups occurs concurrently under equivalent field procedures.',
        a2: 'Subgroup sample sizes provide sufficient precision to examine main effects and pretest × treatment interaction.',
        a3: 'Local history and attrition remain comparable across all four randomized cells.'
      }
    }
  },
  threats: {
    history: {
      name: 'History',
      definition: 'External events occurring between initial and final measurements other than the experimental treatment X that can affect the outcome variable.',
      causalImpact: 'Creates a rival explanation that observed changes resulted from concurrent environmental events or parallel policies rather than X.',
      statusGuidance: {
        controlled: 'Occurs when an equivalent comparison group shares the same external timeline and setting, though group-specific local history must still be monitored.',
        conditional: 'A concurrent control group helps account for shared events, yet local history affecting only one group remains an active threat if group isolation is imperfect.',
        vulnerable: 'Without a concurrent comparison group or control over co-occurring events, external happenings between observations cannot be separated from X.'
      }
    },
    maturation: {
      name: 'Maturation',
      definition: 'Biological, developmental, fatigue, boredom, or experience-driven changes within participants over time unrelated to X.',
      causalImpact: 'Natural time-dependent progression can be mistaken for an intervention effect.',
      statusGuidance: {
        controlled: 'Randomized control groups or extended baseline time series separate natural participant progression from treatment effects.',
        conditional: 'Can be controlled when the comparison group exhibits a demonstrated developmental rate equivalent to the treatment group.',
        vulnerable: 'Without a comparison group or repeated baseline trajectory, aging, fatigue, or spontaneous change blends directly with X.'
      }
    },
    testing: {
      name: 'Testing (Pretest Effects)',
      definition: 'The influence of taking an initial measurement (O1) on subsequent scores through practice, memory, or heightened sensitivity to study goals.',
      causalImpact: 'Posttest shifts may stem from prior test exposure or pretest sensitization interacting with the treatment.',
      statusGuidance: {
        controlled: 'Either no pretest is given or randomized non-pretested groups isolate treatment impact from prior testing exposure.',
        conditional: 'A pretested comparison group controls the main practice effect of testing, but does not isolate pretest × treatment interaction.',
        vulnerable: 'Testing a single group repeatedly without an unpretested comparison leaves practice and reactivity effects confounded with X.'
      }
    },
    instrumentation: {
      name: 'Instrumentation',
      definition: 'Changes in measurement instruments, calibration, rater criteria, or recording procedures across time points or between groups.',
      causalImpact: 'Shifts in measurement standards appear indistinguishable from genuine changes in participants or units.',
      statusGuidance: {
        controlled: 'Single standardized measurement without calibration drift or with blinded raters preserves scale consistency.',
        conditional: 'Depends on rater blinding, instrument reliability, and uniform administration procedures across groups and time points.',
        vulnerable: 'Repeated measurement in a single group or long archival series is highly exposed to shifting recording definitions, rater drift, or ceiling/floor effects.'
      }
    },
    'statistical-regression': {
      name: 'Statistical Regression',
      definition: 'The tendency of groups selected on extreme initial scores to move toward the population mean on retesting due to random measurement error.',
      causalImpact: 'Apparent posttest improvement or decline occurs purely statistically without any causal effect of X.',
      statusGuidance: {
        controlled: 'Random assignment from the same pool distributes regression-to-the-mean tendencies symmetrically across both groups.',
        conditional: 'Risk persists if participants are recruited near extreme thresholds or if pretest reliability is low.',
        vulnerable: 'Selecting a group based on extreme scores without randomization makes natural regression toward the mean look like treatment impact.'
      }
    },
    selection: {
      name: 'Selection Bias',
      definition: 'Systematic baseline differences in participant characteristics between treated and comparison groups prior to treatment delivery.',
      causalImpact: 'Posttest differences may reflect preexisting group composition rather than the causal effect of X.',
      statusGuidance: {
        controlled: 'Random assignment (R) probabilistically balances both observed and unobserved baseline characteristics.',
        conditional: 'Either no separate control group exists or comparisons occur within the same unit, leaving composition stability dependent on sample retention.',
        vulnerable: 'Groups are formed naturally or selectively without randomization (NR), leaving initial group nonequivalence unresolved.'
      }
    },
    attrition: {
      name: 'Attrition (Experimental Mortality)',
      definition: 'Differential or selective loss of participants from study groups before final outcome measurement is completed.',
      causalImpact: 'When dropouts differ across groups, initial equivalence or cross-group comparability breaks down.',
      statusGuidance: {
        controlled: 'Achieved only when no meaningful participant loss occurs and all randomized units are measured completely.',
        conditional: 'Random assignment does not prevent post-allocation dropout; control depends on high, balanced retention and sensitivity analyses.',
        vulnerable: 'Without baseline records or balanced tracking across groups, remaining participants may represent a biased subset.'
      }
    },
    'selection-maturation': {
      name: 'Selection–Maturation Interaction',
      definition: 'A condition where groups differing initially (selection) also change or mature at different rates over time (maturation), mimicking a treatment effect.',
      causalImpact: 'Even when pretest means are close, diverging natural growth trajectories separate the groups by posttest without X.',
      statusGuidance: {
        controlled: 'Random assignment (R) equates groups at baseline and balances their expected average developmental trajectories.',
        conditional: 'Depends on having sufficient baseline time points to verify parallel pre-intervention trends.',
        vulnerable: 'In intact non-randomized groups (NR), differing natural rates of change across groups can appear as a spurious treatment effect.'
      }
    }
  },
  statuses: {
    controlled: {
      label: 'Controlled',
      operationalDefinition: 'The design provides structural mechanisms that constrain the threat under its stated assumptions.',
      interpretationNote: 'Not an absolute guarantee; still requires faithful field execution consistent with the design.'
    },
    conditional: {
      label: 'Conditional',
      operationalDefinition: 'The threat can be constrained, but outcome control depends on execution quality, measurement rigor, sample features, timing, or specific methodological assumptions.',
      interpretationNote: 'Researchers must verify supporting assumptions and report boundary conditions explicitly.'
    },
    vulnerable: {
      label: 'Vulnerable',
      operationalDefinition: 'The design lacks adequate structural mechanisms to constrain the threat in its baseline configuration.',
      interpretationNote: 'Requires design enhancements, supplementary data, or explicit inference caveats during reporting.'
    }
  },
  assessments: {
    'one-shot-case': {
      history: {
        rationale: 'Neither a baseline measurement nor a concurrent comparison group exists to separate external events preceding O1.',
        mechanism: 'Any environmental occurrence prior to post-treatment measurement merges directly with the presumed effect of X.',
        assumption: 'No relevant external event influenced the outcome other than X.',
        condition: 'Adding a comparison group or pre-intervention observations is required to evaluate history.'
      },
      maturation: {
        rationale: 'There is no untreated comparison group to reveal natural developmental change over time.',
        mechanism: 'Growth, spontaneous recovery, or fatigue prior to O1 appears indistinguishable from X.',
        assumption: 'Participant outcomes are assumed naturally static in the absence of X.',
        condition: 'Including a comparison group or repeated baseline series isolates maturation trends.'
      },
      testing: {
        rationale: 'Because no pretest is administered, repeated test practice on the same participants does not occur directly.',
        mechanism: 'Omitting a baseline observation avoids retesting effects while sacrificing baseline comparison.',
        assumption: 'O1 measurement is unaffected by prior screening or orientation procedures resembling a test.',
        condition: 'If participants underwent preparatory assessments before the study, testing reactivity may arise.'
      },
      instrumentation: {
        rationale: 'With a single observation point, within-group instrument drift across time points does not occur.',
        mechanism: 'Risk still emerges if rater standards shift relative to an external benchmark or raters are unblinded.',
        assumption: 'A single standardized instrument is used and raters remain unbiased by knowledge of X.',
        condition: 'Subjective scoring without blinding or shifting reference norms compromises O1 comparability.'
      },
      'statistical-regression': {
        rationale: 'Without a pretest or control group, participants recruited for extreme status may regress toward average levels by O1 and mimic an effect of X.',
        mechanism: 'Measurement error in initial eligibility criteria shifts toward the mean at O1.',
        assumption: 'Participants were not selected on transient extreme symptoms or scores.',
        condition: 'Recruiting on extreme cutoffs sharply increases vulnerability to statistical regression.'
      },
      selection: {
        rationale: 'Only one exposed group is observed with no comparison group to examine preexisting group differences.',
        mechanism: 'Characteristics of individuals who received or chose X serve as rival explanations for O1.',
        assumption: 'The observed group is assumed representative of an unexposed reference population.',
        condition: 'A randomized comparison group is needed to rule out selection bias.'
      },
      attrition: {
        rationale: 'No baseline roster or pretest exists to account for individuals who dropped out prior to O1.',
        mechanism: 'Participants measured at O1 may represent a selective subset of those initially exposed to X.',
        assumption: 'All individuals exposed to X completed O1 without selective loss.',
        condition: 'Tracking initial enrollment versus final measured sample clarifies attrition risk.'
      },
      'selection-maturation': {
        rationale: 'Without a comparison group or pretest, initial group characteristics and differential change rates cannot be separated.',
        mechanism: 'Participants selected into X may already be on a distinct natural trajectory.',
        assumption: 'Participation criteria do not interact with participants’ natural rate of change.',
        condition: 'An equivalent control group and repeated observations are needed to detect this interaction.'
      }
    },
    'one-group-pretest-posttest': {
      history: {
        rationale: 'All external events occurring between O1 and O2 affect the single group alongside X with no control group.',
        mechanism: 'Shifts from O1 to O2 may reflect concurrent social, institutional, or environmental events.',
        assumption: 'No event other than X influenced the outcome between O1 and O2.',
        condition: 'Short controlled intervals reduce exposure, though they cannot replace a concurrent control group.'
      },
      maturation: {
        rationale: 'Developmental change, recovery, or fatigue between O1 and O2 is completely confounded with X.',
        mechanism: 'The O2 − O1 gain captures both natural time progression and any treatment impact.',
        assumption: 'Participants undergo no meaningful biological or psychological change across the O1–O2 interval.',
        condition: 'Longer intervals or developing populations amplify maturation threats.'
      },
      testing: {
        rationale: 'Participants complete pretest O1 prior to posttest O2 on an identical or similar measure.',
        mechanism: 'Item familiarity, memory, or heightened awareness of study aims can alter O2 scores.',
        assumption: 'Taking O1 neither alters subsequent test performance nor sensitizes participants to X.',
        condition: 'Reactive cognitive or attitude tests make testing threats especially prominent.'
      },
      instrumentation: {
        rationale: 'Any shift in measurement tools, rater fatigue, or calibration between O1 and O2 directly alters the change score.',
        mechanism: 'Recording drift from pretest to posttest looks identical to a treatment effect.',
        assumption: 'Instrument calibration, test format, and rater criteria remain identical across O1 and O2.',
        condition: 'Observational measures scored by unblinded raters are highly susceptible to calibration drift.'
      },
      'statistical-regression': {
        rationale: 'If the single group was selected for extreme O1 scores, O2 will shift toward the mean regardless of X.',
        mechanism: 'Random measurement error at O1 regresses toward the population average upon retesting at O2.',
        assumption: 'The group was not selected based on extreme pretest values.',
        condition: 'Remedial interventions targeting lowest-scoring participants are especially prone to regression.'
      },
      selection: {
        rationale: 'With a single group, between-group selection does not apply directly, yet interpretability still depends on how that group was constituted.',
        mechanism: 'Baseline group composition shapes both responsiveness to X and generalizability of O2 − O1.',
        assumption: 'The single study group reflects the target population.',
        condition: 'Adding a comparison group shifts selection evaluation from within-group representativeness to between-group equivalence.'
      },
      attrition: {
        rationale: 'Pretest data identify who dropped out before O2, but no control group exists to compare dropout patterns.',
        mechanism: 'If participants with specific O1 profiles drop out disproportionately, the remaining O2 mean shifts artificially.',
        assumption: 'Participants completing O2 do not differ systematically from those lost after O1.',
        condition: 'Full retention or sensitivity analysis on dropouts limits distortion.'
      },
      'selection-maturation': {
        rationale: 'Without a comparison group, the selected group’s characteristics may interact with natural change during O1–O2.',
        mechanism: 'A selected subgroup may experience accelerated natural change following O1.',
        assumption: 'Group composition carries no distinctive maturation trajectory over the study window.',
        condition: 'A parallel comparison group is needed to test whether trajectories differ.'
      }
    },
    'static-group-comparison': {
      history: {
        rationale: 'A concurrent comparison group controls shared external events if measured simultaneously, but group-specific local history remains possible.',
        mechanism: 'Intact groups exposed to X may experience distinct contextual events relative to the comparison group.',
        assumption: 'Both groups experienced comparable external environments prior to O1 and O2.',
        condition: 'When groups come from different sites or times, local history threats increase.'
      },
      maturation: {
        rationale: 'Similar age or developmental composition over the same interval partially constrains shared maturation.',
        mechanism: 'Without randomization or pretest data, baseline developmental equivalence cannot be verified.',
        assumption: 'Both groups progressed at parallel developmental rates during exposure.',
        condition: 'Demographic or baseline experience differences undermine maturation equivalence.'
      },
      testing: {
        rationale: 'Neither group takes a pretest, eliminating direct practice or sensitization effects from initial testing.',
        mechanism: 'Participants are assessed only once at the end of the observation period (O1 and O2).',
        assumption: 'O1 and O2 represent participants’ first exposure to the study measure.',
        condition: 'Controlled status holds provided no hidden pre-screening test occurred.'
      },
      instrumentation: {
        rationale: 'Omitting a pretest prevents within-study temporal drift, yet measurement differences across treated and comparison groups can still occur.',
        mechanism: 'Unblinded observers or differing administration settings bias comparisons between O1 and O2.',
        assumption: 'Procedures, tools, and scoring criteria are uniform and blinded across both groups.',
        condition: 'Assessor blinding and standardized administration maintain measurement comparability.'
      },
      'statistical-regression': {
        rationale: 'Absence of extreme-score retesting reduces repeated-measure regression, though naturally formed groups may still originate from extreme subgroups.',
        mechanism: 'If exposure to X was triggered by prior extreme status, posttest comparisons remain biased.',
        assumption: 'Exposure to X did not result from selecting a group on extreme prior status.',
        condition: 'Groups formed around extreme clinical or academic standing without matched peers raise regression risk.'
      },
      selection: {
        rationale: 'Groups are formed without randomization (NR) and lack pretests, so O1 vs. O2 differences may reflect preexisting disparities.',
        mechanism: 'Factors leading individuals into group X also influence posttest scores.',
        assumption: 'No systematic baseline differences existed between groups prior to X.',
        condition: 'Without randomization, baseline equivalence remains structurally unverified.'
      },
      attrition: {
        rationale: 'Without a pretest or pre-exposure roster, selective dropout in either group goes undetected in O1 and O2.',
        mechanism: 'If burdened participants withdraw from X before O1, O1 reflects only remaining completers.',
        assumption: 'Retention rates and dropout profiles match across groups from the start of exposure.',
        condition: 'Documenting pre-exposure enrollment rosters is required to detect differential attrition.'
      },
      'selection-maturation': {
        rationale: 'Preexisting differences in intact groups (selection) may co-occur with diverging natural change rates (maturation).',
        mechanism: 'Without randomization or baseline trajectories, diverging time paths appear as an O1 − O2 difference.',
        assumption: 'Treatment and comparison groups share identical natural growth trajectories.',
        condition: 'Adding pretests and multiple baseline points helps assess growth parallelism.'
      }
    },
    'nonequivalent-control-group': {
      history: {
        rationale: 'A pretested comparison group filters shared external events, yet local history specific to one intact group can still occur.',
        mechanism: 'Classroom or site-level incidents in an NR group can shift outcomes in one group only.',
        assumption: 'Both intact groups share equivalent external environments between O1–O2 and O3–O4.',
        condition: 'Separate sites or schedules require active monitoring of local events.'
      },
      maturation: {
        rationale: 'The comparison group captures general time trends, yet non-random groups may still mature at unequal rates.',
        mechanism: 'Average change is observed in controls, but non-randomization prevents guaranteeing equal growth slopes.',
        assumption: 'Both groups share equal natural developmental rates over the study period.',
        condition: 'Close O1 and O3 similarity across demographically comparable groups reduces this threat.'
      },
      testing: {
        rationale: 'Both groups take the pretest so main practice effects appear in controls, yet pretest × treatment interaction remains unisolated.',
        mechanism: 'The pretest may sensitize treated participants differently to X than untreated controls.',
        assumption: 'Pretesting does not interact with X to shape posttest responsiveness.',
        condition: 'For reactive attitude or awareness measures, pretest sensitization may alter outcomes.'
      },
      instrumentation: {
        rationale: 'Uniform administration controls global drift via the comparison group, but group-specific observer bias remains possible.',
        mechanism: 'Assessors aware of treatment group status or differing testing conditions introduce measurement asymmetry.',
        assumption: 'Instruments remain equally calibrated and assessors remain consistent/blinded across groups and time.',
        condition: 'Standardized protocols and independent blinded scoring contain this threat.'
      },
      'statistical-regression': {
        rationale: 'In nonequivalent control designs, if the treatment group is selected on extreme pretest scores (e.g., remedial classes), regression operates asymmetrically.',
        mechanism: 'The extreme group regresses toward its own population mean at posttest while the comparison group does not, mimicking a treatment effect.',
        assumption: 'Group assignment did not rely on extreme pretest deviations from each group’s respective mean.',
        condition: 'Matching extreme scorers from distinct populations is highly vulnerable to artificial regression (Campbell & Stanley, 1963; Barnett et al., 2005).'
      },
      selection: {
        rationale: 'Because groups are non-randomized (NR), unmeasured baseline differences may persist even when pretest scores appear close.',
        mechanism: 'A single pretest captures one construct at one moment, not all motivational, contextual, or ability differences.',
        assumption: 'Relevant baseline differences between groups are adequately measured and modeled.',
        condition: 'Large initial gaps between O1 and O3 weaken outcome comparability.'
      },
      attrition: {
        rationale: 'Pretest data allow inspection of dropout characteristics across both groups, though differential attrition can still break comparability.',
        mechanism: 'Selective loss of participants from either intact group biases the O2 vs. O4 comparison.',
        assumption: 'Dropout rates and participant loss profiles do not differ materially between groups.',
        condition: 'Participant flow reporting and dropout sensitivity analyses are needed to assess risk.'
      },
      'selection-maturation': {
        rationale: 'A classic threat to nonequivalent control designs: groups differing at selection can change at different speeds from pretest to posttest.',
        mechanism: 'Even with similar O1 and O3 scores, one group’s faster natural growth separates O2 from O4 without any effect of X (fan-spread effect).',
        assumption: 'Growth trajectories of both groups would remain parallel in the absence of intervention.',
        condition: 'Adding multiple pre-intervention observations helps verify pre-existing trend parallelism.'
      }
    },
    'interrupted-time-series': {
      history: {
        rationale: 'This is the primary threat to a single interrupted time series: any external event or parallel policy coinciding with X appears indistinguishable from X.',
        mechanism: 'Without a comparison time series, co-occurring events at the interruption point cannot be separated.',
        assumption: 'No concurrent event or policy shift coincided with the introduction of X.',
        condition: 'Adding a comparison series or systematic event logs is strongly recommended (Lopez Bernal et al., 2017).'
      },
      maturation: {
        rationale: 'Repeated pre-intervention observations (O1–O4) reveal ongoing natural trends and cycles, preventing gradual maturation from being mistaken for an abrupt shift at X.',
        mechanism: 'Continuous developmental or secular trends are documented in the baseline and projected structurally.',
        assumption: 'Maturational changes are gradual and continuous rather than jumping abruptly exactly at X.',
        condition: 'Holds when sufficient baseline points exist and seasonal components are modeled appropriately.'
      },
      testing: {
        rationale: 'Repeated series often rely on non-reactive archival records, though direct repeated testing of participants can induce practice or fatigue effects.',
        mechanism: 'If active tests are repeatedly given to the same individuals across O1–O8, retesting effects may alter scores.',
        assumption: 'Observations are non-reactive (e.g., archival records) or testing effects stabilized across O1–O4.',
        condition: 'Introducing reactive instruments near X increases testing threat.'
      },
      instrumentation: {
        rationale: 'Changes in administrative coding, case definitions, or recording tools frequently accompany policy rollouts and mimic intervention effects.',
        mechanism: 'A step change from O4 to O5 may stem entirely from altered reporting rules or measurement tools.',
        assumption: 'Coding criteria, instruments, and reporting coverage remain constant from O1 through O8.',
        condition: 'Because policy reforms often revise data systems, auditing measurement definitions is essential.'
      },
      'statistical-regression': {
        rationale: 'A multi-point baseline distinguishes random spikes from trends, unless X was deliberately triggered by a transient extreme peak at O4.',
        mechanism: 'When an intervention is enacted specifically because O4 hit a temporary extreme, O5 naturally regresses toward baseline.',
        assumption: 'Intervention timing X was not chosen purely in reaction to an extreme single-point anomaly at O4.',
        condition: 'Evaluating longer baselines and excluding trigger-point artifacts helps assess regression.'
      },
      selection: {
        rationale: 'The observed unit or population typically remains consistent across time, though sudden shifts in population composition can still occur.',
        mechanism: 'Migration or eligibility changes near X alter the composition underlying O5–O8 relative to O1–O4.',
        assumption: 'Population or aggregate unit composition stays relatively stable across O1–O8.',
        condition: 'Monitoring demographic/composition indicators across all time points supports stability.'
      },
      attrition: {
        rationale: 'In aggregate series, attrition often manifests as changes in reporting units or denominator populations over time.',
        mechanism: 'Selective loss of reporting sites or subpopulations post-X distorts series levels.',
        assumption: 'Reporting coverage and population denominators do not shrink selectively after X.',
        condition: 'Tracking at-risk population denominators at each time point is required.'
      },
      'selection-maturation': {
        rationale: 'Unit composition is generally steady and trends are visible across O1–O4, yet abrupt cohort shifts altering slope remain possible.',
        mechanism: 'An influx of a new cohort with a distinct growth slope changes post-intervention trajectory.',
        assumption: 'No cohort shift altered the natural trend slope precisely at intervention onset.',
        condition: 'Analyzing stable subgroups or adding a comparison time series verifies trend stability.'
      }
    },
    'counterbalanced-design': {
      history: {
        rationale: 'Each group experiences all conditions in alternating periods so shared periodic events cut across conditions, yet period × treatment interaction remains possible.',
        mechanism: 'An external event during period 1 affecting X1 in G1 differently from X2 in G2 still biases comparisons.',
        assumption: 'External events in each period act additively across both treatments without interaction.',
        condition: 'Condition scheduling and concurrent events in each period require close tracking.'
      },
      maturation: {
        rationale: 'General time-order effects (practice, fatigue, boredom) are distributed across treatments, though asymmetric fatigue across conditions breaks symmetry.',
        mechanism: 'Time-related shifts from period 1 to period 2 must be equal across sequences to cancel out.',
        assumption: 'Order/maturation effects are additive and symmetric across X1→X2 and X2→X1 sequences.',
        condition: 'Balanced inter-period intervals and explicit order-effect checks are required.'
      },
      testing: {
        rationale: 'All participants complete repeated observations O1–O4, balancing main retesting effects yet leaving carryover between conditions possible.',
        mechanism: 'Prior exposure to measurement and initial condition X1 can alter responses to X2 in period 2.',
        assumption: 'Carryover and differential practice effects between conditions are absent.',
        condition: 'Adequate washout periods and sequence-effect analyses help detect carryover.'
      },
      instrumentation: {
        rationale: 'Parallel measurements across sequences mitigate single-period drift, though rater drift across periods or non-equivalent parallel forms poses risk.',
        mechanism: 'If period 1 and period 2 forms differ in difficulty or raters fatigue in later periods, estimates bias.',
        assumption: 'Parallel test forms and measurement calibration remain equivalent across periods.',
        condition: 'Assessor blinding to condition sequence and cross-period calibration must be maintained.'
      },
      'statistical-regression': {
        rationale: 'When groups are not chosen on extreme scores and all receive both conditions, asymmetric regression is reduced, though imbalanced initial intact groups remain a risk.',
        mechanism: 'Differences in measurement error variance between intact groups at period 1 can persist across comparisons.',
        assumption: 'Sequence groups were not formed on differing extreme baseline scores.',
        condition: 'Inspecting period-1 score distributions across sequences detects anomalies.'
      },
      selection: {
        rationale: 'Having each intact group experience every treatment buffers constant between-group differences; however, allocation of groups to sequences remains NR unless randomized.',
        mechanism: 'Stable baseline differences cancel across conditions provided they do not interact with sequence or period.',
        assumption: 'Intact group membership (selection) does not interact with treatment sequence.',
        condition: 'Design status must be verified from actual sequence allocation and group structure (Campbell & Stanley, 1963).'
      },
      attrition: {
        rationale: 'Repeated periods require sustained participation; dropout after period 1 selectively removes second-condition observations.',
        mechanism: 'If one initial treatment induces higher dropout before period 2, within-unit comparisons become biased.',
        assumption: 'Participant retention remains high and balanced across both sequences from period 1 to period 2.',
        condition: 'Evaluating dropout rates by initial condition is necessary before interpreting differences.'
      },
      'selection-maturation': {
        rationale: 'In non-randomized (NR) intact-group counterbalanced designs, groups G1 and G2 differing initially may also change or fatigue at different rates across periods.',
        mechanism: 'Interactions between intact group composition and time progression (selection × maturation) are not automatically removed by reversing treatment order.',
        assumption: 'Both intact groups exhibit uniform maturation and fatigue trajectories from period 1 to period 2.',
        condition: 'Randomizing sequence assignment and testing group × period interaction strengthen control.'
      }
    },
    'pretest-posttest-control': {
      history: {
        rationale: 'Random assignment over the same timeframe controls shared external events, yet group-specific local history (e.g., separate session incidents) remains possible.',
        mechanism: 'When treatments are delivered in separate group sessions, an event in the experimental session bypasses controls.',
        assumption: 'Both groups encounter equivalent external conditions aside from treatment X.',
        condition: 'Individual randomization in mixed sessions or uniform procedures limits local history.'
      },
      maturation: {
        rationale: 'Random assignment (R) draws experimental and control groups from the same pool with probabilistically equivalent natural progression over the study interval.',
        mechanism: 'Biological, fatigue, or time effects appear symmetrically in control observations O3–O4.',
        assumption: 'Measurement intervals O1–O2 and O3–O4 proceed simultaneously and uniformly.',
        condition: 'Control holds provided measurement schedules do not diverge between groups.'
      },
      testing: {
        rationale: 'Main pretest practice affects both groups equally so posttest differences cancel single-test effects, yet pretest × X interaction cannot be tested without unpretested groups.',
        mechanism: 'The pretest may sensitize participants to X so that treatment effects apply primarily to pretested individuals.',
        assumption: 'Pretesting does not induce sensitization that interacts with X.',
        condition: 'When pretest sensitization risk is high, posttest-only or Solomon four-group designs are preferable.'
      },
      instrumentation: {
        rationale: 'Identical procedures control general drift, but if raters or administrators know group assignment, instrumentation bias can still arise.',
        mechanism: 'Assessor expectations for the treatment group may shift O2 scoring relative to O4.',
        assumption: 'Assessors remain blinded to group allocation and instruments are identically standardized.',
        condition: 'Blinded data collection protocols keep instrumentation controlled.'
      },
      'statistical-regression': {
        rationale: 'Even if the overall sample was selected on extreme scores, random assignment (R) balances regression-to-the-mean rates across both groups.',
        mechanism: 'Statistical movement toward the mean occurs equivalently in treatment and control groups, preventing spurious group differences.',
        assumption: 'Random allocation is maintained without post-pretest switching between groups.',
        condition: 'Balanced retention preserves equal regression across groups.'
      },
      selection: {
        rationale: 'Random assignment (R) probabilistically balances both observed and unobserved baseline characteristics across experimental and control groups.',
        mechanism: 'No systematic selection process channels specific participant types solely into treatment or control.',
        assumption: 'Randomization is executed cleanly without researcher or participant allocation overrides.',
        condition: 'Allocation concealment safeguards randomization integrity.'
      },
      attrition: {
        rationale: 'Randomization guarantees equivalence only at allocation; differential dropout after learning group assignment or experiencing treatment burden breaks initial equivalence.',
        mechanism: 'Dropouts in group X may differ systematically from dropouts in the control group.',
        assumption: 'Attrition is low and dropout reasons are unrelated to treatment X.',
        condition: 'Reporting group-wise attrition and sensitivity analyses (e.g., intention-to-treat) is essential (Appelbaum et al., 2018).'
      },
      'selection-maturation': {
        rationale: 'Because random assignment equates initial group composition, expected natural developmental trajectories are likewise balanced.',
        mechanism: 'No systematic baseline group difference exists to interact with time.',
        assumption: 'Randomization succeeds and is not undermined by differential attrition over the interval.',
        condition: 'Large selective dropout could reintroduce compositional differences interacting with time.'
      }
    },
    'posttest-only-control': {
      history: {
        rationale: 'Concurrent randomized controls account for shared external events, while local events affecting a single group or session must still be prevented.',
        mechanism: 'Simultaneous comparison of O1 and O2 separates shared environmental changes from X.',
        assumption: 'Both groups experience equivalent external settings outside the manipulation of X.',
        condition: 'Parallel session timing under uniform environments minimizes local history.'
      },
      maturation: {
        rationale: 'Random assignment (R) balances baseline age, fatigue, and developmental status across both groups during the study window.',
        mechanism: 'Natural changes unfolding up to measurement are represented equally in O1 and O2.',
        assumption: 'Both groups are assessed over an identical duration following random allocation.',
        condition: 'Synchronized posttest timing preserves maturation control.'
      },
      testing: {
        rationale: 'Omitting the pretest completely removes practice and sensitization effects from initial testing on either treatment or posttest.',
        mechanism: 'O1 and O2 constitute participants’ first measurement exposure in the study.',
        assumption: 'No concealed pre-study assessment identical to the outcome test occurred.',
        condition: 'Full control over testing holds provided no reactive pre-screening occurred.'
      },
      instrumentation: {
        rationale: 'A single end-of-study measurement removes within-subject pre–post instrument drift, yet assessor bias or cross-group administration differences can still occur.',
        mechanism: 'Assessors aware of who received X may score O1 differently from O2.',
        assumption: 'A single calibrated instrument is used and assessors/administrators are blinded to condition.',
        condition: 'Rater blinding and standardized administration preserve measurement objectivity.'
      },
      'statistical-regression': {
        rationale: 'Random assignment (R) distributes regression-to-the-mean tendencies from any extreme eligibility criteria equally across experimental and control groups.',
        mechanism: 'Even when recruiting an extreme subpopulation prior to R, randomization divides regression evenly.',
        assumption: 'Randomization occurs after eligibility screening and prior to treatment delivery.',
        condition: 'Preserving R integrity before X maintains regression control.'
      },
      selection: {
        rationale: 'Random assignment (R) structurally balances baseline composition across experimental and control groups without requiring a pretest.',
        mechanism: 'Random allocation prevents baseline confounders from associating systematically with X.',
        assumption: 'Sample size is adequate for randomization to balance key covariates reliably.',
        condition: 'In very small samples, chance baseline imbalances can still occur and should be noted.'
      },
      attrition: {
        rationale: 'Without a pretest, characterizing mid-study dropouts is harder; differential attrition thus remains a key risk dependent on post-allocation tracking.',
        mechanism: 'If participants drop out after allocation before O1 or O2, less baseline information is available to diagnose bias.',
        assumption: 'Nearly all randomized participants complete final outcome measurement in both groups.',
        condition: 'Recording basic non-reactive baseline demographics at randomization and tracking attrition is recommended.'
      },
      'selection-maturation': {
        rationale: 'Random assignment equates group composition as well as expected natural developmental rates across both conditions.',
        mechanism: 'Absence of initial selection bias prevents systematic divergence in natural change rates.',
        assumption: 'Randomization holds and both groups are observed over identical intervals.',
        condition: 'Maintained provided differential attrition does not alter group composition.'
      }
    },
    'solomon-four-group': {
      history: {
        rationale: 'Parallel randomized controls across both pretested and unpretested conditions isolate shared external events, though local history within any one cell must still be prevented.',
        mechanism: 'If one of the four cells encounters a unique local incident during execution, its scores diverge.',
        assumption: 'All four randomized groups run concurrently under comparable environmental conditions.',
        condition: 'Synchronized execution and uniform operational settings preserve history control.'
      },
      maturation: {
        rationale: 'Random allocation across four cells distributes natural developmental progression evenly across all conditions.',
        mechanism: 'Pretested and unpretested control groups both reflect baseline maturation rates.',
        assumption: 'Execution intervals remain uniform across all four groups.',
        condition: 'Control holds when scheduling across the four cells is consistent.'
      },
      testing: {
        rationale: 'Combining two pretested and two unpretested groups enables direct estimation of both the main testing effect and the pretest × treatment interaction.',
        mechanism: 'Comparing O5 vs. O6 isolates X without pretest, while the full four-cell comparison isolates sensitization.',
        assumption: 'All four groups are equivalent through initial random assignment.',
        condition: 'Testing interaction effects requires adequate sample size within each cell.'
      },
      instrumentation: {
        rationale: 'Four parallel cells assist consistency checks, yet assessor blinding and uniform administration across all four groups remain necessary.',
        mechanism: 'Administrator fatigue or knowledge of four-cell membership can introduce scoring bias.',
        assumption: 'Instruments and scoring standards remain uniform and assessors are blinded to cell assignment.',
        condition: 'Standardized protocols across all four cells maintain instrumentation integrity.'
      },
      'statistical-regression': {
        rationale: 'Random allocation (R) across all four groups balances statistical regression tendencies across conditions.',
        mechanism: 'Any movement toward the population mean is distributed evenly across treated and control cells.',
        assumption: 'Randomization is completed cleanly before pretest or treatment assignment.',
        condition: 'Control holds provided no post-pretest reassignment occurs.'
      },
      selection: {
        rationale: 'Random assignment (R) across four cells balances baseline participant traits throughout the entire design.',
        mechanism: 'Random allocation prevents systematic initial differences among the four groups.',
        assumption: 'Randomization is applied uniformly with adequate cell counts.',
        condition: 'Allocation integrity and preventing cross-cell switching ensure selection control.'
      },
      attrition: {
        rationale: 'Despite strong true-experimental control, pretested cells carry higher measurement burden and may experience different attrition than unpretested cells.',
        mechanism: 'Differential participant loss across the four cells can distort cross-cell comparisons.',
        assumption: 'Retention remains high and balanced across all four cells.',
        condition: 'Tracking participant flow from randomization to analysis per cell must be reported (Appelbaum et al., 2018).'
      },
      'selection-maturation': {
        rationale: 'Random assignment across four cells equates initial profiles and natural developmental trajectories across all design cells.',
        mechanism: 'No preexisting selection disparity exists to interact differentially with time.',
        assumption: 'Randomization succeeds and cell composition stays intact through posttest.',
        condition: 'Maintained when cross-cell attrition is minimal and non-selective.'
      }
    }
  },
  cases: {
    fit: {
      optimal: {
        label: 'Optimal Fit',
        scopeNote: 'Indicates the best-aligned candidate given this scenario’s stated constraints, not a universal claim that the design is best everywhere or guarantees causal inference.'
      },
      acceptable: {
        label: 'Acceptable Fit (Conditional)',
        scopeNote: 'The design remains usable under parts of the scenario, but carries notable limitations or requires extra assumptions and mitigation.'
      },
      misaligned: {
        label: 'Misaligned',
        scopeNote: 'The design violates one or more primary constraints stated in the scenario.'
      }
    },
    'intact-classrooms': {
      title: 'Case Study 1: Intact Classrooms Without Randomization',
      scenario: 'A researcher evaluates a digital literacy module across two secondary schools. Principals do not permit shuffling students into new classes, so the researcher must use two preexisting classrooms (one receiving the new module, one using regular instruction) with measurements before and after the program.',
      context: 'Applied educational setting with intact groups, non-random assignment (NR), an available comparison group, and feasible pretesting.',
      decisionCriteria: 'Prioritize designs that accommodate intact groups without requiring prohibited randomization while retaining both a pretest and a comparison group to examine baseline differences.',
      overviewRationale: 'Because individual randomization is prohibited yet a comparison classroom and pretest are available, the Nonequivalent Control Group design matches field constraints while requiring vigilance against selection bias, statistical regression, and selection–maturation.',
      rationales: {
        optimal: 'The Nonequivalent Control Group design satisfies all scenario constraints: it uses intact classrooms (NR), retains a parallel comparison group, and includes a pretest to inspect baseline equivalence.',
        acceptable: 'This design can still operate without randomization, but omitting either the pretest or comparison group weakens evaluation of initial differences and concurrent events.',
        misaligned: 'This design requires random assignment (R), which is explicitly prohibited by school policy in this scenario.'
      },
      limitations: {
        optimal: 'Remains vulnerable to unmeasured baseline differences between classes, statistical regression if classes were chosen on extreme scores, and differing classroom growth rates (selection–maturation).',
        acceptable: 'Without a pretest or comparison group, posttest gaps are hard to separate from initial group disparities or concurrent school events.',
        misaligned: 'Conflict with the no-randomization constraint renders this design infeasible without changing institutional permissions.'
      },
      considerations: {
        optimal: 'Document demographic comparability across classrooms, inspect pretest equivalence, and avoid selecting classrooms based on extreme pretest scores.',
        acceptable: 'Consider adding extra baseline observations or a comparison group so selection and history threats do not dominate interpretation.',
        misaligned: 'Adopt a quasi-experimental design that respects intact classroom boundaries when individual or cluster randomization is unavailable.'
      }
    },
    'lab-pretest-sensitivity': {
      title: 'Case Study 2: Laboratory Experiment With Pretest Sensitivity',
      scenario: 'A social psychology researcher tests how message framing affects pro-environmental attitudes in a laboratory. Full random assignment is available, but administering a baseline attitude questionnaire (pretest) risks alerting participants to the hypothesis and altering their reactions to the message.',
      context: 'Laboratory setting with full random assignment (R), an available comparison group, and high sensitivity to pretest sensitization (testing).',
      decisionCriteria: 'Leverage random assignment to equate groups while eliminating or isolating interaction between pretesting and treatment exposure.',
      overviewRationale: 'With full randomization and high pretest sensitivity, omitting the pretest in the Posttest-Only Control Group design cleanly avoids sensitization, whereas Solomon Four-Group can be used if explicitly estimating pretest sensitization is desired.',
      rationales: {
        optimal: 'The Posttest-Only Control Group design uses random assignment (R) to balance initial status and omits the pretest, completely preventing testing sensitization.',
        acceptable: 'The Solomon Four-Group design also shields two unpretested cells while testing pretest × treatment interaction, though it requires four randomized cells and a much larger sample.',
        misaligned: 'This design is ill-suited to pretest sensitivity because it retains a reactive pretest that cues participants to hypotheses or forfeits available randomization.'
      },
      limitations: {
        optimal: 'Without a pretest, no individual baseline score is available for covariate adjustment or diagnosing dropout characteristics if attrition occurs.',
        acceptable: 'Larger sample requirements and four-group logistical overhead may exceed laboratory capacity.',
        misaligned: 'Hypothesis sensitization from pretesting or loss of randomized selection control undermines interpretability.'
      },
      considerations: {
        optimal: 'Ensure sample size supports effective randomization, collect non-reactive intake demographics at enrollment, and report attrition.',
        acceptable: 'Choose Solomon Four-Group only if quantifying pretest sensitization is an explicit study goal and sample resources permit.',
        misaligned: 'Use available laboratory randomization and drop reactive pretests when the goal is estimating an unsensitized treatment effect.'
      }
    },
    'policy-archival-time-series': {
      title: 'Case Study 3: Policy Evaluation Using Archival Time Series',
      scenario: 'A municipal health department enacts a city-wide advertising-hours restriction simultaneously across the entire municipality. No comparison city can be randomized or separated, but monthly archival behavioral records exist for several years before and after the regulation takes effect.',
      context: 'Public policy evaluation on a single population without randomization or a control group, with multi-year archival series available pre- and post-intervention.',
      decisionCriteria: 'Select a design that uses multiple pre- and post-intervention observations to distinguish historical trends from post-policy level or slope changes.',
      overviewRationale: 'When repeated archival observations exist for a single population without a control group, Interrupted Time-Series uses baseline trajectory O1–O4 to account for trends and maturation, while requiring careful checks on co-occurring events (history) and archival recording consistency (instrumentation).',
      rationales: {
        optimal: 'The Interrupted Time-Series design leverages repeated archival points before and after the policy (O1–O4, X, O5–O8) to separate ongoing baseline trends from shifts following the regulation.',
        acceptable: 'The One-Group Pretest–Posttest design reduces rich series data to a single pre and post point, discarding trend information and leaving findings exposed to maturation and regression.',
        misaligned: 'This design either discards available archival baseline data (One-Shot Case) or assumes randomization and control groups unavailable in a single-city policy.'
      },
      limitations: {
        optimal: 'Remains vulnerable to concurrent events or policies enacted alongside the regulation date (history) and shifts in archival recording definitions (instrumentation).',
        acceptable: 'Comparing only two points obscures seasonality and pre-existing trends already underway before policy onset.',
        misaligned: 'Incompatible with simultaneous city-wide implementation and available longitudinal archives.'
      },
      considerations: {
        optimal: 'Audit archival coding consistency across the entire window, log concurrent events around the interruption date, and model seasonal patterns (Lopez Bernal et al., 2017).',
        acceptable: 'Use the full available historical series rather than collapsing observations into a single pretest and posttest.',
        misaligned: 'When no comparison unit exists, build analysis around extended time-series modeling and recording-instrument audits.'
      }
    },
    'alternating-conditions-counterbalanced': {
      title: 'Case Study 4: Alternating Two Conditions (Counterbalanced)',
      scenario: 'A researcher compares two learning feedback methods (X1 and X2) across two preexisting participant groups without individual randomization. Each group can experience both methods in opposite order over two consecutive study periods, while pretesting is omitted to avoid participant fatigue.',
      context: 'Two intact groups (NR) without a pretest, each receiving both X1 and X2 in crossed sequence (X1→X2 and X2→X1).',
      decisionCriteria: 'Select a design delivering both treatments in counterbalanced order across available groups while inspecting potential carryover and selection–maturation.',
      overviewRationale: 'The Counterbalanced design matches the constraint of two intact groups receiving two conditions alternately without a pretest, though researchers must still examine carryover, order effects, and the exact allocation mechanism carefully.',
      rationales: {
        optimal: 'The Counterbalanced design fits the scenario structure where two intact groups each receive X1 and X2 in reversed sequence without pretesting.',
        acceptable: 'The Nonequivalent Control Group design can compare intact groups, but does not leverage alternating exposure to both conditions and typically relies on a pretest.',
        misaligned: 'This design fails to alternate both conditions within each group or presupposes random assignment (R) unavailable here.'
      },
      limitations: {
        optimal: 'Remains vulnerable to carryover effects from the first condition into the second and selection–maturation interaction if the two intact groups adapt at different rates.',
        acceptable: 'Sacrifices within-group condition comparison and increases measurement or equivalence burdens.',
        misaligned: 'Fails to satisfy either the alternating-condition goal or the non-randomization constraint.'
      },
      considerations: {
        optimal: 'Include an adequate washout interval between periods, test explicitly whether X1’s effect depends on sequence order, and document how sequence assignment occurred.',
        acceptable: 'If carryover cannot be prevented (e.g., permanent learning from X1), prefer a between-group comparison over alternating exposure.',
        misaligned: 'Do not assume that reversing treatment order automatically eliminates selection bias or order effects without empirical verification.'
      }
    }
  },
  comparison: {
    title: 'Cross-Design Threat Profile Comparison',
    orderDisclaimer: 'Categorical ordering (controlled -> conditional -> vulnerable) is strictly a display aid for threat-by-threat comparison, not an interval scale, composite score, or universal design ranking.',
    moreControlledInA: 'Categorically more controlled in Design A',
    moreControlledInB: 'Categorically more controlled in Design B',
    equalStatus: 'Equal categorical status',
    noUniversalWinner: 'Comparison does not produce a universal winning design; suitability depends on research questions, ethics, and field constraints.'
  },
  summary: {
    title: 'Threat Category Frequency Summary',
    controlledCount: 'Count of Controlled threats',
    conditionalCount: 'Count of Conditional threats',
    vulnerableCount: 'Count of Vulnerable threats',
    frequencyDisclaimer: 'This summary reports category frequencies across the eight internal validity threats only—never a validity score, causal quality index, or design effectiveness metric.'
  },
  blueprint: {
    title: 'Research Design Blueprint Sheet',
    fields: {
      studyTitle: 'Study Title',
      independentVariable: 'Independent Variable',
      dependentVariable: 'Dependent Variable',
      populationContext: 'Population & Study Context',
      activeDesignId: 'Active Research Design',
      mitigationPlan: 'Internal Validity Threat Mitigation Plan',
      additionalNotes: 'Additional Methodological Notes'
    },
    errors: {
      invalidDraftObject: 'Invalid blueprint draft object structure.',
      mustBeString: 'Blueprint field values must be strings.',
      unknownDesign: 'Selected research design ID was not found in the catalog.'
    },
    snapshotReadyNote: 'Print-ready data snapshot (in-memory). Not persisted in browser storage or transmitted to any server.'
  },
  notation: {
    title: 'Campbell–Stanley Design Notation',
    oVsDependentVariable: 'Important: Symbol O denotes an observation or measurement occasion for an outcome, NOT the dependent variable name. The dependent variable is recorded separately under dependentVariable.',
    symbols: {
      R: {
        meaning: 'Random Assignment (R)',
        description: 'Random allocation of participants to treatment or comparison groups.'
      },
      NR: {
        meaning: 'Non-Random Assignment (NR)',
        description: 'Group formation without randomization (intact or naturally occurring groups).'
      },
      X: {
        meaning: 'Treatment / Intervention (X)',
        description: 'Exposure to an experimental treatment, intervention, or independent variable manipulation.'
      },
      O: {
        meaning: 'Observation / Measurement (O)',
        description: 'Measurement occasion on an outcome variable (not the dependent variable symbol itself).'
      }
    },
    groups: {
      singleExposed: 'Single Exposed Group',
      singleGroup: 'Single Group',
      treatmentGroup: 'Treatment Group',
      comparisonGroup: 'Comparison Group',
      timeSeriesUnit: 'Time-Series Unit / Population',
      sequenceA: 'Sequence Group A (X1 -> X2)',
      sequenceB: 'Sequence Group B (X2 -> X1)',
      experimentalGroup: 'Experimental Group',
      controlGroup: 'Control Group',
      solomonPretestExp: 'Group 1 (Pretest + Treatment)',
      solomonPretestCtrl: 'Group 2 (Pretest + Control)',
      solomonNoPretestExp: 'Group 3 (No Pretest + Treatment)',
      solomonNoPretestCtrl: 'Group 4 (No Pretest + Control)'
    }
  },
  ethics: {
    educationalScope: 'This application is an educational tool for research methodology and does not replace researcher judgment or ethical review.',
    validityMatrixGuard: 'Categorical statuses (controlled, conditional, vulnerable) describe threat-control profiles based on design structure and stated assumptions—not validity scores or guarantees of valid causal inference.',
    blueprintDisclaimer: 'The blueprint sheet supports early methodological structuring and does not automatically certify statistical adequacy, ethics compliance, or study validity.'
  },
  audio: {
    label: 'Local Synthetic Audio Feedback',
    disabledDefault: 'Audio is OFF by default and only activates after explicit user action.',
    enabledActive: 'Local synthetic audio feedback is active via Web Audio API.',
    nonHapticNote: 'Feedback is synthesized locally via Web Audio oscillators, not physical device vibration or hardware haptics.',
    profiles: {
      select: 'Subtle mechanical click (selection)',
      controlled: 'Soft harmonic tone (controlled status)',
      warning: 'Low pulse (design vulnerability marker)',
      toggle: 'Interface state toggle feedback'
    }
  },
  share: {
    sectionTitle: 'Share Simulator (Zero-Tracking)',
    copyInvite: 'Copy Invite',
    nativeShare: 'Share',
    privacyNotice: 'Invitation text is static and never reads or includes your research blueprint draft.'
  },
  theme: {
    dark: 'Dark Obsidian',
    light: 'Light — Warm Alabaster',
    printNote: 'PDF print mode uses the Warm Alabaster palette with dark ink optimized for readability.'
  },
  tabs: {
    catalog: 'Design Catalog',
    validity: 'Validity Matrix',
    compare: 'Compare Designs',
    cases: 'Case Studio',
    blueprint: 'Blueprint Sheet',
    references: 'APA 7 References'
  },
  language: {
    id: 'Bahasa Indonesia',
    en: 'English'
  },
  ui: {
    a11y: {
      skipToContent: 'Skip to main content',
      mainNavigation: 'Workspace navigation',
      workspaceRegion: 'Active workspace',
      externalLinkNewTab: 'Opens DOI link in a new tab',
      closePanel: 'Close panel',
      notationDiagramLabel: 'Experimental design notation diagram',
      threatListLabel: 'List of eight internal validity threats',
      printDocumentLabel: 'Research Design Blueprint Sheet print preview'
    },
    header: {
      studioTag: 'Obsidian Editorial Studio',
      workspaces: {
        explorer: 'Design Explorer',
        compare: 'Compare',
        cases: 'Case Studio',
        blueprint: 'Blueprint Sheet'
      },
      themeLabel: 'Color theme',
      themeToLight: 'Switch to light Warm Alabaster theme',
      themeToDark: 'Switch to dark Obsidian theme',
      audioOff: 'Sound: Off',
      audioOn: 'Sound: On',
      audioUnavailable: 'Web Audio API is unavailable in this browser.',
      audioToggleAria: 'Toggle local synthetic audio feedback',
      shareButton: 'Share',
      langLabel: 'Language'
    },
    share: {
      panelTitle: 'Share Simulator',
      previewLabel: 'Public invitation message preview',
      privacyStatement: 'Sharing sends only the general application invitation—never questionnaire answers, scores, reflection notes, or your blueprint draft.',
      copyBtn: 'Copy',
      nativeShareBtn: 'Share',
      closeBtn: 'Close',
      statusCopied: 'Invitation copied to clipboard.',
      statusCopyFailed: 'Automatic copy is unavailable; please copy the text from the preview box.',
      statusShared: 'System share sheet completed.',
      statusCancelled: 'Sharing was cancelled by the user.',
      statusShareUnavailable: 'Web Share API is unavailable in this browser; please use Copy.',
      statusShareFailed: 'Unable to launch system share sheet; please use Copy.'
    },
    footer: {
      institution: 'Psychology, UNIMUDA Sorong',
      zeroTrackingBadge: 'Zero-Tracking',
      nonClinicalNotice: 'Non-clinical educational tool for research methodology. Not a psychological diagnostic instrument and not a substitute for ethics committee review.'
    },
    explorer: {
      heroKicker: 'Quantitative Methodology Laboratory',
      heroTitle: 'Explore Research Design Architecture & Internal Validity Threats',
      heroLead: 'Inspect how random assignment, comparison groups, and observation sequencing shape threat-control profiles without collapsing methodology into a single score.',
      heroCaption: 'Conceptual illustration of group assignment pathways, treatment (X), measurement occasions (O), and rival threats requiring contextual judgment.',
      heroSvgTitle: 'Conceptual Illustration of Experimental Design and Validity Threats',
      heroSvgDesc: 'Schematic diagram showing group assignment pathways to treatment and comparison conditions with separated observations and external threat vectors.',
      familyFilterLabel: 'Design Family Filter',
      allFamilies: 'All Families (9)',
      designCountSuffix: 'designs',
      badges: {
        random: 'R: Random',
        nonRandom: 'NR: Non-Random',
        singleGroup: 'Single Group',
        controlYes: 'Control: Yes',
        controlNo: 'Control: None',
        pretestYes: 'Pretest: Yes',
        pretestNo: 'Pretest: None'
      },
      catalogHeading: 'Nine-Design Catalog',
      notationHeading: 'Campbell–Stanley Notation Canvas',
      playFlow: 'Play Causal Flow',
      stopFlow: 'Stop Flow',
      flowIdleHint: 'Select any notation node via pointer or keyboard (Tab/Enter) to inspect its methodological role.',
      flowPhaseAssignment: 'Group Assignment Phase',
      flowPhaseStep: 'Notation Sequence Step',
      flowComplete: 'Design sequence walkthrough finished.',
      noPretestBadge: 'No Pretest',
      noRandomBadge: 'No Randomization',
      summaryHeading: 'Control Category Summary (8 Threats)',
      summaryAriaLabel: 'Proportional segmented bar of the eight internal validity threat statuses',
      threatsHeading: 'Eight Internal Validity Threats Matrix',
      threatsHint: 'Select any threat card to inspect its causal mechanism, control assumptions, and APA 7 references.',
      detailHeading: 'Deep Threat Analysis',
      detailMechanism: 'Causal Mechanism',
      detailRationale: 'Status Rationale',
      detailAssumption: 'Control Assumption',
      detailCondition: 'Conditions That Can Alter Status',
      detailRefs: 'Supporting Threat References',
      designRefsHeading: 'APA 7 References for Active Design',
      designAssumptionsHeading: 'Key Design Assumptions',
      designContextNoteHeading: 'Methodological Context Note',
      doiLinkLabel: 'DOI Link',
      openDoiLink: 'Open DOI link ↗',
      noDoiLabel: 'Book / non-DOI source',
      legendHeading: 'Symbol Legend & Variable Separation',
      gapLabel: 'No intervention during this interval',
      nodeTooltipDefault: 'Focus or activate a diagram node to inspect its step role.',
      stepRoles: {
        pretest: 'Baseline observation (pretest) prior to treatment',
        intervention: 'Delivery of experimental treatment / intervention (X)',
        posttest: 'Post-treatment outcome observation (posttest)',
        'no-intervention': 'Comparison group receives no intervention at this step',
        'no-pretest': 'Subgroup omits pretest to prevent testing sensitization',
        'baseline-series': 'Pre-intervention baseline series observation point',
        interruption: 'Point in time when intervention or policy (X) is introduced',
        'post-series': 'Repeated post-intervention observation point',
        'condition-1': 'Delivery of first treatment condition (X1)',
        'condition-2': 'Delivery of second treatment condition (X2)',
        'period-1': 'Outcome measurement in period one',
        'period-2': 'Outcome measurement in period two'
      }
    },
    compare: {
      title: 'Cross-Design Comparison Studio',
      subtitle: 'Compare notation structures, assumptions, and eight-threat profiles of two designs side by side without universal rankings.',
      selectA: 'Design A',
      selectB: 'Design B',
      swapBtn: 'Swap A ↔ B',
      diagramA: 'Design A Notation',
      diagramB: 'Design B Notation',
      structureHeading: 'Structural Profile & Category Summary',
      threatDiffHeading: 'Eight Internal Validity Threats Comparison',
      relationMoreA: 'More Controlled in A',
      relationMoreB: 'More Controlled in B',
      relationEqual: 'Equal Status',
      sameDesignBanner: 'Design A and Design B currently refer to the same design; select two distinct designs to examine profile differences.',
      assumptionsHeading: 'Assumption & Context Differences',
      structuralDiffHeading: 'Structural Mechanism Differences',
      diffRandom: 'Random assignment (R) difference',
      diffControl: 'Comparison group difference',
      diffPretest: 'Pretest presence difference',
      diffYes: 'Differs',
      diffNo: 'Same',
      guardHeading: 'Comparison Interpretation Guard'
    },
    caseStudio: {
      title: 'Methodological Case Studio',
      subtitle: 'Evaluate how candidate research designs fit real-world constraints and requirements across four realistic scenarios.',
      selectCaseLabel: 'Select Case Scenario',
      contextBadges: {
        'intact-classrooms': 'Intact Groups / Non-Randomized',
        'lab-pretest-sensitivity': 'Pretest Sensitivity',
        'policy-archival-time-series': 'Archival Time Series',
        'alternating-conditions-counterbalanced': 'Alternating Conditions'
      },
      scenarioHeading: 'Field Scenario',
      constraintsHeading: 'Case Constraints & Requirements',
      criteriaHeading: 'Decision Criteria',
      constraintLabels: {
        randomAssignmentAllowed: 'Random assignment (R)',
        intactGroups: 'Intact groups',
        hasComparisonGroup: 'Comparison group',
        pretestFeasible: 'Pretest feasible',
        singleArchivalSeries: 'Single archival series',
        withinSubjectsAlternating: 'Alternating conditions',
        pretestSensitivityHigh: 'High pretest sensitivity'
      },
      allowed: 'Permitted / Available',
      prohibited: 'Prohibited / Unavailable',
      yes: 'Yes',
      no: 'No',
      chooseDesignLabel: 'Select a Design for This Scenario',
      recommendedCandidatesNote: 'Scenario candidates appear first; all nine catalog designs remain selectable for comparison.',
      candidateDesignsGroup: 'Primary Scenario Candidates',
      allCatalogDesignsGroup: 'Other Catalog Designs',
      evaluationHeading: 'Design Fit Evaluation',
      fitLabels: {
        optimal: 'Optimal',
        acceptable: 'Acceptable',
        misaligned: 'Misaligned'
      },
      rationaleHeading: 'Selection Rationale',
      mainThreatsHeading: 'Key Threats in This Scenario',
      assumptionsHeading: 'Assumptions Required',
      limitationsHeading: 'Design Limitations',
      considerationsHeading: 'Methodological Considerations',
      referencesHeading: 'Case-Relevant References',
      loadToExplorer: 'Load into Explorer',
      applyToBlueprint: 'Apply to Blueprint Sheet',
      appliedFeedback: 'Design applied to blueprint sheet while preserving your existing draft.'
    },
    blueprint: {
      title: 'Research Design Blueprint Sheet & A4 Print',
      subtitle: 'Draft your study framework in browser memory with zero tracking, synchronized with the design catalog and ready for A4 PDF printing.',
      formHeading: 'Research Blueprint Form',
      previewHeading: 'Editorial Document Preview (A4 Print Target)',
      placeholders: {
        studyTitle: 'Example: Effects of an Emotion Regulation Module on Academic Well-Being',
        independentVariable: 'Example: Mindfulness-based emotion regulation training (vs. waitlist control)',
        dependentVariable: 'Example: Adaptive emotion regulation score on standardized scale (distinct from O)',
        populationContext: 'Example: First-year psychology undergraduates across two parallel classes',
        mitigationPlan: 'Example: Add double pre-intervention observations, rater blinding, and group-wise attrition tracking',
        additionalNotes: 'Additional field protocol, instrumentation, or ethics notes'
      },
      resetBtn: 'Reset Draft',
      printBtn: 'Print / Save A4 PDF',
      resetDone: 'Blueprint draft has been reset to defaults in memory.',
      resetAlreadyDefault: 'Blueprint draft is already at its initial default values.',
      completeBadge: 'Print-Ready (Complete)',
      incompleteBadge: 'Partial Draft',
      missingPrefix: 'Required fields missing:',
      vulnerableCueHeading: 'Vulnerable Threats in Active Design',
      noVulnerableCue: 'No threats are rated vulnerable in this design’s baseline configuration, though conditional threats still require active mitigation.',
      emptyFieldPlaceholder: '[Not specified yet]',
      printDocTitle: 'RESEARCH DESIGN BLUEPRINT SHEET',
      printCreatorLine: 'Interactive Research Design & Internal Validity Simulator — YM (Yakob Yenbiser Marindal)',
      printStudySection: '1. Study Identity & Research Variables',
      printDesignSection: '2. Selected Research Design & Family',
      printNotationSection: '3. Design Notation Diagram (Campbell–Stanley)',
      printThreatsSection: '4. Eight Internal Validity Threats Profile',
      printMitigationSection: '5. Mitigation Plan & Methodological Notes',
      printNotesSection: 'Additional Notes',
      printEthicsSection: '6. Interpretation Boundaries & Educational Ethics',
      printRefsSection: '7. Relevant Canonical APA 7 References',
      printTableCols: {
        threat: 'Validity Threat',
        status: 'Status',
        rationale: 'Design Rationale',
        assumption: 'Key Assumption'
      }
    }
  }
};

export default deepFreeze(enDictionary);
