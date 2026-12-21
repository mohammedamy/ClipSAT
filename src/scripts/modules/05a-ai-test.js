var _csVerbalAr=function(v){var l='';try{l=localStorage.getItem('clipsat_exam_lang')||'';}catch(e){}if(l==='ar')return true;if(l==='en')return false;return !!(window.CSItemLocale&&window.CSItemLocale.isAr())||(document.documentElement&&document.documentElement.lang==='ar');};
/* AI-generated tests and full papers: the prompts, the AI calls, rendering and
   grading of AI questions, and the AI paths of genTest/genFullExam. Moved verbatim
   from 05-test-generator-and-ai-settings.js (ADR 0041). Ships first inside
   public/js/ai-exam.js, which 05's _ensureAIExam() loads the first time an AI test
   or paper is generated; 05 keeps the question-bank paths and hands the AI ones to
   window.CSAITest. */
(function(){
'use strict';

function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
window.esc = window.esc || esc;

function renderMathFigure(spec){ return (typeof window.renderMathFigure === 'function' ? window.renderMathFigure(spec) : (typeof window._renderFig === 'function' ? window._renderFig(spec) : '')); }

/* ── callAI — uses the shared Groq provider (same key/models as
   the Ask Mr. Mohamed chatbot) ── */
async function callAI(system, user){
  try{
    /* maxTokens was a flat 4096 — nowhere near enough for genFullExam's ask
       of up to 80 questions. This was originally tuned (7800, then a
       dynamic prompt-aware formula) against Groq's tight, fixed 8,000
       tokens-per-minute account cap, which charges prompt + completion
       TOGETHER — go over it and the whole request gets rejected outright
       ("Request too large… Limit 8000, Requested 8989"), confirmed via a
       live reproduction using the real examSystemPrompt() output.
       That hard 8K ceiling only applies to the personal-key path now
       (still Groq, calling directly from the browser with a visitor's own
       key — see callWithPersonalKey above). The default shared path
       proxies to OpenAI (pay-as-you-go, no such small fixed account-wide
       cap), so this ceiling is sized for a full ~80-question exam instead;
       a personal-key visitor whose own Groq account can't cover an
       unusually large request still gets Groq's own clean error back
       rather than a crash (see tryModel's error handling above).
       chars/3 is a deliberately conservative (over-)estimate of
       tokens-per-char for English+LaTeX text, so the budget still tracks
       actual prompt size rather than always maxing out; 2000 is a floor
       so an unusually long prompt still gets a shot at a partial answer. */
    var promptTokensEst = Math.ceil((system.length + user.length) / 3);
    var maxTokens = Math.max(2000, Math.min(16000, 17000 - promptTokensEst));
    return await window._openrouterChatMessages(
      [{role:'system',content:system},{role:'user',content:user}],
      {temperature:0.3, maxTokens:maxTokens, json:true}
    );
  }catch(err){
    if(err&&err.message==='NO_KEY') throw new Error('No AI key. Click ⚙ Configure AI below.');
    throw err;
  }
}

/* Independent re-solve call for the verifier (05b-ai-question-verifier.js):
   temperature 0, so the checker is as deterministic as the provider allows. */
function callAISolver(system, user){
  var promptTokensEst = Math.ceil((system.length + user.length) / 3);
  var maxTokens = Math.max(1500, Math.min(8000, 17000 - promptTokensEst));
  return window._openrouterChatMessages(
    [{role:'system',content:system},{role:'user',content:user}],
    {temperature:0, maxTokens:maxTokens, json:true}
  );
}
/* The exam's blueprint (05c), or a single-topic stand-in for pages without one. */
function examBlueprint(viewId, examName){
  var bp=(window.ClipSATBlueprints && (
    (examName && window.ClipSATBlueprints.get(examName)) ||
    (viewId && window.ClipSATBlueprints.get(viewId))
  )) || null;
  if(bp&&bp.topics&&bp.topics.length) return bp;
  var key=examName||viewId;
  var syl=examSyllabus(key);
  return {source:'No blueprint for this page; questions follow the course syllabus.',provisional:true,
    difficulty:{easy:30,medium:40,hard:30},order:'mixed',topics:[{name:syl,weight:1,desc:syl,bank:[]}]};
}
function assemblerProgress(out,label){
  return function(done,total,phase){
    out.innerHTML='<div class="ai-gen-loading"><div class="ai-spinner"></div><p>'+label+' — '+phase+' ('+done+'/'+total+' batches), '+
      'each question reviewed for its answer, topic, difficulty and clarity…</p></div>';
  };
}
/* Answer letters for an exam's MCQs: the paper spec's own letters, else the
   letters the generator is told to use (so a 4-option exam never shows "E"). */
function examLetters(viewId){
  var target=(window.ClipSATBlueprints&&window.ClipSATBlueprints.resolveKey)?window.ClipSATBlueprints.resolveKey(viewId):viewId;
  var sp=window.examSpecs&&(window.examSpecs[target]||window.examSpecs[viewId]);
  if(sp&&sp.letters) return sp.letters;
  var m=/must use letters \(([A-Z ]+)\)/.exec(examSystemPrompt(viewId));
  return m?m[1].split(' '):['A','B','C','D'];
}
/* "<exam name>. <syllabus description>" — the first sentence pair of
   examSystemPrompt, reused so the reviewer judges syllabus fit against
   exactly what the generator was told. */
function examSyllabus(examId){
  var target=(window.ClipSATBlueprints&&window.ClipSATBlueprints.resolveKey)?window.ClipSATBlueprints.resolveKey(examId):examId;
  var m=/^You are an expert exam writer for ([\s\S]*?)\n\n/.exec(examSystemPrompt(target));
  return m?m[1]:String(examId);
}

/* ── Exam prompt builder ────────────────────────────────────────── */
function examSystemPrompt(examId){
  var specs={
    ibsl:{name:'IB Mathematics: Analysis and Approaches SL',letters:'A B C D',desc:'IB Mathematics: Analysis and Approaches SL (guide for first assessment 2021): number and algebra, functions, geometry and trigonometry, statistics and probability, calculus. Papers 1 (no technology) and 2 (GDC) are written papers of short-response (Section A) and extended-response (Section B) questions with marks shown; there is NO multiple choice.'},
    'IB Math SL (AA)':{name:'IB Mathematics: Analysis and Approaches SL',letters:'A B C D',desc:'IB Mathematics: Analysis and Approaches SL: analytic proof, trigonometry, calculus, functions. Paper 1 (no calculator) and Paper 2 (GDC required). Structured questions with marks shown.'},
    'IB Math SL (AI)':{name:'IB Mathematics: Applications and Interpretation SL',letters:'A B C D',desc:'IB Mathematics: Applications and Interpretation SL: mathematical and statistical modeling, Voronoi diagrams, chi-square tests, bivariate data, exponential regression, financial mathematics. Calculator/GDC permitted throughout.'},
    ibhl:{name:'IB Mathematics: Analysis and Approaches HL',letters:'A B C D',desc:'IB Mathematics: Analysis and Approaches HL (guide for first assessment 2021): all SL topics plus proof by induction and contradiction, complex numbers, counting, partial fractions, 3D vectors, lines and planes, Bayes, continuous random variables, further calculus, differential equations and Maclaurin series. Papers 1 and 2 are written short- and extended-response questions; Paper 3 is two extended problem-solving questions; there is NO multiple choice.'},
    'IB Math HL (AA)':{name:'IB Mathematics: Analysis and Approaches HL',letters:'A B C D',desc:'IB Mathematics: Analysis and Approaches HL: rigorous proofs, vector planes in 3D, complex numbers, Maclaurin series, coupled differential equations. Written papers with marks shown.'},
    'IB Math HL (AI)':{name:'IB Mathematics: Applications and Interpretation HL',letters:'A B C D',desc:'IB Mathematics: Applications and Interpretation HL: graph theory and algorithms, matrices for transformations, Markov chains, Poisson and continuous distributions, nonlinear differential models.'},
    precalc:{name:'Pre-Calculus',letters:'A B C D',desc:'High school pre-calculus: trigonometry, unit circle, conic sections, vectors, polar coordinates, exponential/logarithmic functions, rational functions, sequences and series.'},
    appc:{name:'AP Precalculus',letters:'A B C D',desc:'College Board AP Precalculus: polynomial/rational functions, rates of change, exponential/logarithmic functions, sinusoidal functions, polar functions, parametric equations, vectors, matrices.'},
    apstats:{name:'AP Statistics',letters:'A B C D',desc:'College Board AP Statistics, revised five-unit course (May 2027 exam): exploring one-variable data and collecting data, probability, random variables and distributions, inference for proportions, inference for means, regression analysis. Four answer choices per MCQ. NOT assessed: transformations to achieve linearity, combining random variables, the geometric distribution, chi-square goodness of fit, inference for regression slopes.'},
    apchem:{name:'AP Chemistry',letters:'A B C D',desc:'College Board AP Chemistry (9 CED units): atomic structure & PES, VSEPR & bonding, IMFs & gas laws, stoichiometry & redox, kinetics, thermochemistry, equilibrium & Ksp, acids/bases/buffers, Gibbs free energy & electrochemistry. 60 MCQ + 7 FRQs; scientific/graphing calculator & periodic table allowed.'},
    apbio:{name:'AP Biology',letters:'A B C D',desc:'College Board AP Biology (8 CED units): chemistry of life, cell structure & water potential, enzymes & cellular energetics, signaling & cell cycle, Mendelian heredity & chi-square, gene expression & operons, natural selection & Hardy-Weinberg, ecology & logistic growth. 60 MCQ + 6 FRQs.'},
    igcsebio:{name:'Cambridge IGCSE Biology (0610)',letters:'A B C D',desc:'Cambridge International IGCSE Biology 0610 ONLY (Core & Extended): cells & microscopy, molecules & enzymes, plant/human nutrition, gas exchange, circulation, coordination, genetics & ecology. Calculator permitted.'},
    asbio:{name:'Cambridge AS Level Biology (9700)',letters:'A B C D',desc:'Cambridge International AS Level Biology 9700 ONLY (Papers 1–3 · Topics 1–11): TEM microscopy, biomolecules, Michaelis-Menten kinetics, fluid mosaic & water potential, mitosis, DNA, transport & immunity.'},
    a2bio:{name:'Cambridge A2 Level Biology (9700)',letters:'A B C D',desc:'Cambridge International A2 Level Biology 9700 ONLY (Papers 4–5 · Topics 12–19): respiration, photosynthesis, kidney/ADH homeostasis, synapses, dihybrid chi-square, Hardy-Weinberg, biodiversity & CRISPR.'},
    apphys1:{name:'AP Physics 1 (Algebra-Based)',letters:'A B C D',desc:'College Board AP Physics 1 (revised 2025-2026 8-unit CED including Unit 8 Fluids): kinematics, translational dynamics, work-energy-power, linear momentum, torque & rotational dynamics, rolling & angular momentum, oscillations (SHM), and fluids (buoyancy, continuity, Bernoulli). 40 MCQ + 4 FRQs.'},
    apphys2:{name:'AP Physics 2 (Algebra-Based)',letters:'A B C D',desc:'College Board AP Physics 2 (revised 2025-2026 CED Units 9-15 + Lab Linearization): thermodynamics, electrostatics, DC & RC circuits, magnetism & electromagnetic induction, geometric optics, wave & physical optics, modern & nuclear physics. 40 MCQ + 4 FRQs.'},
    apphyscm:{name:'AP Physics C: Mechanics',letters:'A B C D',desc:'College Board AP Physics C: Mechanics (revised 2025-2026 calculus-based CED): differential kinematics, drag differential equations, conservative work & potential wells, continuous center of mass, rotational inertia integrals & parallel-axis theorem, rolling, physical pendulum SHM, gravitation & Shell Theorem. 40 MCQ + 4 FRQs.'},
    apphyscem:{name:'AP Physics C: Electricity and Magnetism',letters:'A B C D',desc:'College Board AP Physics C: E&M (revised 2025-2026 calculus-based CED): continuous charge integration, Gauss law symmetry, electric potential gradients & conductors, capacitors & dielectrics, RC/RL/LC differential equations, Biot-Savart & Ampere law, Faraday induction & Maxwell equations. 40 MCQ + 4 FRQs.'},
    calculus:{name:'AP Calculus AB/BC',letters:'A B C D',desc:'US College Board exam. Cover: limits, derivatives, integrals, FTC, series (BC).'},
    algebra:{name:'Algebra',letters:'A B C D',desc:'High school algebra: linear equations, quadratics, systems, polynomials, inequalities.'},
    alg2:{name:'Algebra 2',letters:'A B C D',desc:'Algebra 2: complex numbers, polynomials, rational functions, conic sections, logarithms, sequences.'},
    apab:{name:'AP Calculus AB',letters:'A B C D',desc:'College Board AP Calculus AB: limits, derivatives, integrals, FTC, differential equations, areas, volumes.'},
    apbc:{name:'AP Calculus BC',letters:'A B C D',desc:'College Board AP Calculus BC: all AB topics plus sequences/series, Taylor, parametric, polar, integration techniques.'},
    igcse:{name:'Cambridge IGCSE Mathematics 0580 Extended',letters:'A B C D',desc:'Cambridge IGCSE 0580 Extended, 2025–2030 syllabus: number, algebra and graphs, coordinate geometry, geometry, mensuration, trigonometry, transformations and vectors, probability, statistics. Paper 2 non-calculator and Paper 4 calculator, 100 marks each, structured and unstructured questions with marks shown. Matrices and linear programming are NOT in this syllabus.'},
    geo:{name:'Geometry',letters:'A B C D',desc:'Euclidean geometry: triangles, circles, quadrilaterals, 3D solids, coordinate geometry, proofs.'},
    qudrat:{name:'GAT Qudrat Quantitative',letters:'A B C D',desc:'Saudi GAT Qudrat quantitative section (Qiyas): arithmetic, geometry, algebra, statistics and analysis; no calculator. Standard MCQ and quantitative comparison (A>B/B>A/Equal/Cannot determine). Bilingual Arabic/English.'},
    satrw:{name:'Digital SAT Reading & Writing',letters:'A B C D',desc:'College Board Digital SAT Reading & Writing (200-800): Words in Context, Text Structure & Cross-Text Connections, Central Ideas, Command of Textual/Quantitative Evidence, Standard English Sentence Boundaries/Forms, Transitions & Rhetorical Synthesis. Short 25-150 word passage per MCQ; strictly No Calculator.'},
    acter:{name:'ACT English & Reading',letters:'A B C D',desc:'Enhanced ACT English (50 Qs) & Reading (36 Qs): Clause boundaries, punctuation, concise diction, paragraph unity/transitions, key details, secondary word sense, POV & paired passages. Scale 1-36; zero negative marking; strictly No Calculator.'},
    estlw:{name:'EST I Literacy (Reading & Writing)',letters:'A B C D',desc:'Academic Assessment Ltd. EST I Literacy I (Reading: 52 Qs) & Literacy II (Writing: 44 Qs): Coupled evidence pairs, quantitative data synthesis, rhetoric, paired passages, transitions, subject-verb concord & punctuation. Scale 200-800; strictly No Calculator.'},
    step:{name:'STEP — English Proficiency (Qiyas)',letters:'A B C D',desc:'Saudi ETEC / Qiyas Standardized Test of English Proficiency (STEP): 100 MCQs in 165 min, Scale 0-100 (CEFR A2-C1), zero negative marking, strictly No Calculator. Four official domains: Reading Comprehension (40%), Structure & Grammar (30%), Listening Comprehension scripts (20%), and Compositional Analysis (10%).'},
    qudratv:{name:'GAT Qudrat Verbal (القدرات العامة اللفظي)',letters:'A B C D',desc:'Saudi ETEC / Qiyas GAT Verbal section (Qudrat Verbal): Verbal Analogies (التناظر اللفظي), Sentence Completion (إكمال الجمل), Contextual Error (الخطأ السياقي), Association & Odd-One-Out (المفردة الشاذة), Reading Comprehension (استيعاب المقروء), and Hijri Centuries/Decades. Strictly No Calculator. Write each question, all choices and the solution in ONE language only ('+(_csVerbalAr()?'Arabic (Modern Standard) ONLY - no English words':'English ONLY - no Arabic script')+'); never mix or translate inline.'},
    pgat:{name:'Post-Graduate Qudrat (PGAT · قدرات الجامعيين)',letters:'A B C D',desc:'Saudi ETEC / Qiyas Post-Graduate General Aptitude Test (PGAT): no calculator permitted. Covers Graduate Arithmetic/Ratios/Work Rates, Graduate Algebra & Identities, ~30% Quantitative Comparisons (A>B/B>A/Equal/Cannot determine), Syllogisms & Deductive Logic, Sequences & Matrix Patterns, Geometry & 3D Cube-Net Spatial Reasoning, and Data Interpretation/Counting. Bilingual Arabic/English.'},
    pgatv:{name:'PGAT Verbal & Critical Reasoning (قدرات الجامعيين اللفظي)',letters:'A B C D',desc:'Saudi ETEC / Qiyas Post-Graduate PGAT Verbal & Critical Reasoning CBT: Scholarly Analogies, Academic Sentence Completion, Scientific Contextual Error, Conceptual Outliers, Research Reading Comprehension, Critical Reasoning (Necessary Assumptions, Strengthen/Weaken, Paradox, Fallacies), and Verbal Deduction/Syllogisms. Write each question, all choices and the solution in ONE language only ('+(_csVerbalAr()?'Arabic (Modern Standard) ONLY - no English words':'English ONLY - no Arabic script')+'); never mix or translate inline.'},
    tahsili:{name:'SAAT Tahsili Mathematics',letters:'A B C D',desc:'Saudi SAAT Tahsili (Qiyas) mathematics, secondary curriculum, four-option MCQ, no calculator. Algebra: logic and sets, relations and functions, domain, even/odd functions, limits and continuity, increasing/decreasing and extreme values, average rate of change, parent functions and transformations, exponential and logarithmic functions, polynomials, rational and radical expressions, direct and inverse variation, matrices and determinants, complex numbers, arithmetic and geometric sequences and series, combinations and the binomial theorem, vectors (dot and cross product), polar coordinates and De Moivre. Geometry: angles and parallel lines, triangles, quadrilaterals, polygon angles, reflections, translations, rotations, dilations, circles, slope and linear equations, similarity, parabolas, ellipses, hyperbolas. Trigonometry: right-triangle trigonometry, laws of sines and cosines, identities and equations. Calculus: limits, derivatives, integrals. Statistics and probability: counting, permutations and combinations, geometric probability, expected value, probability, statistics, the normal distribution. Include Arabic question then English translation.'},
    tahphys:{name:'SAAT Tahsili Physics',letters:'A B C D',desc:'Saudi SAAT Tahsili (Qiyas) Physics, secondary curriculum, four-option MCQ, no calculator. Units: kinematics and vectors, Newton laws and gravitation, work energy and momentum, fluids and thermodynamics, waves sound and optics, electrostatics and electric fields, DC circuits and electromagnetism, quantum atomic and nuclear physics. Include Arabic question then English translation.'},
    tahchem:{name:'SAAT Tahsili Chemistry',letters:'A B C D',desc:'Saudi SAAT Tahsili (Qiyas) Chemistry, secondary curriculum, four-option MCQ, no calculator. Units: matter atomic structure and periodic trends, chemical bonding VSEPR and intermolecular forces, stoichiometry and mole calculations, gases solutions and colligative properties, thermochemistry rates and equilibrium, acids bases pH and titration, redox and electrochemistry, organic chemistry and biochemistry. Include Arabic question then English translation.'},
    tahbio:{name:'SAAT Tahsili Biology',letters:'A B C D',desc:'Saudi SAAT Tahsili (Qiyas) Biology, secondary curriculum, four-option MCQ, no calculator. Units: cell biology membranes and transport, cellular energy photosynthesis respiration mitosis and meiosis, genetics DNA replication and protein synthesis, classification viruses bacteria and fungi, plant structure hormones and reproduction, invertebrates vertebrates and animal behavior, human anatomy physiology and immunity, ecology energy pyramids and biomes. Include Arabic question then English translation.'},
    sat:{name:'Digital SAT Mathematics',letters:'A B C D',desc:'College Board Digital SAT Math: Algebra (35%: linear equations, linear functions, systems of two linear equations, linear inequalities), Advanced Math (35%: equivalent expressions, quadratic equations, vertex form, discriminant, exponential growth/decay, polynomials, radicals, rational expressions, nonlinear functions), Problem-Solving and Data Analysis (15%: ratios, rates, proportions, unit conversions, percentages, scatterplots, bar charts, mean, median, range, standard deviation, margin of error, two-way frequency tables, conditional probability), and Geometry and Trigonometry (15%: area, volume, lines, angles, similar/congruent triangles, right-triangle trigonometry and sin(x°)=cos(90°−x°), circles, arc length, sector area). MCQ (4 choices) plus SPR (student-produced response). STRICT EXCLUSIONS — NEVER INCLUDE: logarithms (log, ln), normal distribution (z-scores, empirical rule, bell curves), interquartile range (IQR, quartiles, box plots, cumulative frequency), advanced trigonometry (Law of Sines, Law of Cosines, sinusoidal graphs, amplitude/period/phase shift, sec/csc/cot, inverse trig, polar coordinates, double-angle identities), advanced probability (permutations, combinations, factorials, binomial/Poisson distributions, Bayes\' theorem, tree diagrams, Venn diagrams), complex/imaginary numbers (a+bi, i^2=-1), rational function asymptotes, or decorative non-essential figures when the question stem already provides the complete equation or values.'},
    act:{name:'ACT Mathematics',letters:'A B C D',desc:'Enhanced ACT Math (from September 2025): number and quantity, algebra, functions, geometry, statistics and probability, and integrating essential skills. 45 questions in 50 minutes, calculator allowed, 4 choices per MCQ.'},
    est:{name:'EST I Mathematics',letters:'A B C D',desc:'EST I (Academic Assessment Ltd.) Mathematics: a 20-question no-calculator section and a 38-question calculator section, all four-option multiple choice. Linear equations, inequalities and systems; quadratics, polynomials, rational and radical expressions; functions and graphs; exponents and exponential growth; ratios, rates, percentages and data in tables and charts; statistics and probability; geometry; right-triangle trigonometry and complex numbers.'},
    est2:{name:'EST II Mathematics Level 1',letters:'A B C D',desc:'EST II Mathematics Level 1 subject test: algebra and functions, plane, coordinate and solid geometry, trigonometry, sequences, statistics and probability. 50 multiple-choice questions in 60 minutes, calculator allowed.'},
    act2:{name:'ACT International Subject Test — Mathematics 1',letters:'A B C D',desc:'ACT International Subject Test Mathematics 1: about half Algebra II (equations, systems, polynomial, rational, exponential and logarithmic functions, counting, probability, statistics) and half precalculus (trigonometry, sequences and series, conics and coordinate geometry, limits). 50 questions in 60 minutes, calculator allowed.'},
    act2l2:{name:'ACT International Subject Test — Mathematics 2',letters:'A B C D',desc:'ACT International Subject Test Mathematics 2: about half Algebra II and half precalculus at the advanced level — complex numbers, matrices and vectors, sequences and series, advanced functions and equations, trigonometry and polar coordinates, limits. 50 multiple-choice questions in 60 minutes, calculator allowed.'},
    act2phys:{name:'ACT International Subject Test — Physics',letters:'A B C D',desc:'ACT® International Subject Test Physics: Two 45-minute sessions (38 + 38 = 76 questions, 1–36 score scale, calculator permitted). Kinematics, vectors, rotational dynamics, work & energy, waves & optics, electrostatics & DC circuits, electromagnetism, thermodynamics, and quantum/atomic physics.'},
    act2chem:{name:'ACT International Subject Test — Chemistry',letters:'A B C D',desc:'ACT® International Subject Test Chemistry: Two 45-minute sessions (38 + 38 = 76 questions, 1–36 score scale, calculator & Periodic Table permitted). Atomic theory, bonding & IMFs, reactions & stoichiometry, gases & solutions, kinetics, equilibrium, acids/bases/redox, and organic/nuclear labs.'},
    act2bio:{name:'ACT International Subject Test — Biology',letters:'A B C D',desc:'ACT® International Subject Test Biology: Two 45-minute sessions (38 + 38 = 76 questions, 1–36 score scale, strictly NO calculator). Biochemistry & cells, respiration & photosynthesis, Mendelian inheritance, gene expression & DNA, natural selection, organ systems & homeostasis, botany, and ecosystems.'},
    gmat:{name:'GMAT™ Focus Edition Quantitative Reasoning',letters:'A B C D E',desc:'GMAT™ Focus Edition Quantitative Reasoning: 21 Problem Solving multiple-choice questions (A–E) in 45 minutes, strictly NO calculator permitted (Section scale 60–90). Number properties, percents & ratios, exponents & roots, linear/quadratic algebra, inequalities & absolute value, functions, word problems, and counting/probability.'},
    gmatdi:{name:'GMAT™ Focus Edition Data Insights',letters:'A B C D E',desc:'GMAT™ Focus Edition Data Insights: 20 questions in 45 minutes with On-Screen Calculator permitted (Section scale 60–90). Data Sufficiency (Value & Yes/No with options A–E), Table Analysis, Graphics Interpretation, Two-Part Analysis, and Multi-Source Reasoning.'},
    gmatvr:{name:'GMAT™ Focus Edition Verbal Reasoning',letters:'A B C D E',desc:'GMAT™ Focus Edition Verbal Reasoning: 23 Critical Reasoning & Reading Comprehension questions (5 options A–E, NO Sentence Correction) in 45 minutes, NO calculator permitted (Section scale 60–90). Necessary/sufficient assumptions, strengthen/weaken/evaluate, paradox/flaws, boldface structure, main idea, and business/science inference.'},
    est2phys:{name:'EST II Physics Subject Test',letters:'A B C D',desc:'EST II Subject Test — Physics (Academic Assessment Ltd.): 60 multiple-choice questions in 60 minutes (200–800 scale, scientific calculator permitted). Mechanics, dynamics & gravitation, energy & momentum, waves & optics, electricity & circuits, magnetism & induction, thermal fluids, and modern/nuclear physics.'},
    est2chem:{name:'EST II Chemistry Subject Test',letters:'A B C D',desc:'EST II Subject Test — Chemistry (Academic Assessment Ltd.): 60 multiple-choice questions in 60 minutes (200–800 scale, scientific calculator & Periodic Table permitted). Atomic structure & periodicity, bonding & VSEPR, stoichiometry & moles, states/gases/solutions, thermochemistry & kinetics, equilibrium & acids-bases, redox/electrochemistry, and organic chemistry.'},
    est2bio:{name:'EST II Biology Subject Test',letters:'A B C D',desc:'EST II Subject Test — Biology (Academic Assessment Ltd.): 60 multiple-choice questions in 60 minutes (200–800 scale, strictly NO calculator). Cell biochemistry & membranes, bioenergetics & enzymes, cell division & genetics, molecular genetics & biotech, evolution & diversity, human physiology, plant systems, and ecology.'},
    est2l2:{name:'EST II Mathematics Level 2',letters:'A B C D',desc:'EST II Mathematics Level 2 subject test (Academic Assessment Ltd.): numbers and operations (complex numbers, matrices and determinants, vectors, sequences and series), algebra and functions (polynomial, rational, exponential, logarithmic, trigonometric, parametric and piecewise functions, introductory calculus, differential equations), coordinate geometry, plane and solid shapes, trigonometry, data analysis, statistics and probability. 50 multiple-choice questions in 60 minutes, calculator allowed, formula sheet provided.'},
    aslevel:{name:'Cambridge AS Level Mathematics 9709 Paper 1',letters:'A B C D',desc:'Cambridge International AS Level 9709 (2026–2027 syllabus) Paper 1 Pure Mathematics 1: quadratics, functions, coordinate geometry, circular measure, trigonometry, series, differentiation, integration. Structured questions with marks shown; no vectors, mechanics or statistics on this paper.'},
    'Cambridge AS Level — Paper 1 (Pure 1)':{name:'Cambridge AS Level 9709 Paper 1 (Pure 1)',letters:'A B C D',desc:'Cambridge International AS Level 9709 Paper 1 Pure Mathematics 1: quadratics, functions, coordinate geometry, circular measure, trigonometry, series, differentiation, integration. Structured questions with marks shown.'},
    'Cambridge AS Level — Paper 2 (Pure 2)':{name:'Cambridge AS Level 9709 Paper 2 (Pure 2)',letters:'A B C D',desc:'Cambridge International AS Level 9709 Paper 2 Pure Mathematics 2: algebra, logarithmic and exponential functions, trigonometry, differentiation, integration, numerical solutions.'},
    'Cambridge AS Level — Paper 4 (Mechanics)':{name:'Cambridge AS Level 9709 Paper 4 (Mechanics)',letters:'A B C D',desc:'Cambridge International AS Level 9709 Paper 4 Mechanics: forces and equilibrium, straight-line kinematics, Newton\'s laws of motion, energy, work and power. Take g = 9.8 m/s².'},
    'Cambridge AS Level — Paper 5 (Statistics 1)':{name:'Cambridge AS Level 9709 Paper 5 (Probability & Statistics 1)',letters:'A B C D',desc:'Cambridge International AS Level 9709 Paper 5: representation of data, permutations and combinations, probability, discrete random variables, the normal distribution.'},
    a2level:{name:'Cambridge A Level Mathematics 9709 P3',letters:'A B C D',desc:'Cambridge International A Level 9709 (2026–2027 syllabus) Paper 3 Pure Mathematics 3: algebra (modulus, polynomials, partial fractions, binomial for rational n), logarithmic and exponential functions, trigonometry, differentiation, integration, numerical solution of equations, vectors, differential equations, complex numbers. Structured questions with marks shown; no mechanics or statistics on this paper.'},
    'Cambridge A Level — Paper 3 (Pure 3)':{name:'Cambridge A Level 9709 Paper 3 (Pure 3)',letters:'A B C D',desc:'Cambridge International A Level 9709 Paper 3 Pure Mathematics 3: modulus, polynomials, partial fractions, exponentials and logarithms, advanced trigonometry, parametric/implicit differentiation, advanced integration, vectors in 3D, differential equations, complex numbers.'},
    'Cambridge A Level — Paper 4 (Mechanics)':{name:'Cambridge A Level 9709 Paper 4 (Mechanics)',letters:'A B C D',desc:'Cambridge International A Level 9709 Paper 4 Mechanics: forces and equilibrium, kinematics, Newton\'s laws of motion, energy, work and power. Take g = 9.8 m/s².'},
    'Cambridge A Level — Paper 6 (Statistics 2)':{name:'Cambridge A Level 9709 Paper 6 (Probability & Statistics 2)',letters:'A B C D',desc:'Cambridge International A Level 9709 Paper 6: Poisson distribution, continuous random variables, sampling and estimation, hypothesis testing.'},
    'Edexcel IGCSE (4MA1) — Paper 1H':{name:'Pearson Edexcel International GCSE (4MA1) Higher Tier Paper 1H',letters:'A B C D',desc:'Pearson Edexcel IGCSE 4MA1 Higher Tier: numbers, algebra, geometry, trigonometry, statistics, probability. Structured multi-part questions.'},
    'Edexcel IGCSE (4MA1) — Paper 2H':{name:'Pearson Edexcel International GCSE (4MA1) Higher Tier Paper 2H',letters:'A B C D',desc:'Pearson Edexcel IGCSE 4MA1 Higher Tier Paper 2H: numbers, algebra, coordinate geometry, mensuration, calculus basics, probability. Structured multi-part questions.'},
    'Edexcel IAL — Pure Mathematics 1 (WMA11)':{name:'Pearson Edexcel International A Level Pure 1 (WMA11)',letters:'A B C D',desc:'Edexcel IAL WMA11: algebra, quadratics, simultaneous equations, coordinate geometry, differentiation, integration.'},
    'Edexcel IAL — Pure Mathematics 2 (WMA12)':{name:'Pearson Edexcel International A Level Pure 2 (WMA12)',letters:'A B C D',desc:'Edexcel IAL WMA12: proof, circles, binomial expansion, arithmetic/geometric series, trigonometry, radians, integration.'},
    'Edexcel IAL — Pure Mathematics 3 (WMA13)':{name:'Pearson Edexcel International A Level Pure 3 (WMA13)',letters:'A B C D',desc:'Edexcel IAL WMA13: modulus functions, partial fractions, composite/inverse functions, exponentials and logarithms, differentiation, numerical methods.'},
    'Edexcel IAL — Pure Mathematics 4 (WMA14)':{name:'Pearson Edexcel International A Level Pure 4 (WMA14)',letters:'A B C D',desc:'Edexcel IAL WMA14: proof by contradiction, binomial with rational powers, integration by parts and substitution, differential equations, 3D vectors.'},
    'Edexcel IAL — Mechanics 1 (WME01)':{name:'Pearson Edexcel International A Level Mechanics 1 (WME01)',letters:'A B C D',desc:'Edexcel IAL WME01: kinematics, statics and equilibrium, Newton\'s laws, momentum, work and energy. g = 9.8 m/s².'},
    'Edexcel IAL — Statistics 1 (WST01)':{name:'Pearson Edexcel International A Level Statistics 1 (WST01)',letters:'A B C D',desc:'Edexcel IAL WST01: data representation, probability, discrete random variables, normal distribution, correlation and regression.'},
    'GAT Quantitative (English Medium)':{name:'GAT Quantitative (English Medium)',letters:'A B C D',desc:'Saudi GAT Quantitative section in pure English: arithmetic, geometry, algebra, data analysis. Quantitative comparison questions (A>B, B>A, Equal, Undetermined). No calculator.'},
    'SAAT Mathematics (English Medium)':{name:'SAAT Mathematics (English Medium)',letters:'A B C D',desc:'Saudi SAAT Mathematics section in pure English: secondary school algebra, geometry, trigonometry, calculus, and statistics. 4-choice MCQ. No calculator.'},
    'Mawhiba & Kangaroo Math Arabia (Senior)':{name:'Mawhiba & Kangaroo Math Arabia Competition',letters:'A B C D',desc:'Kangaroo Math / Mawhiba competition: clever logic puzzles, spatial geometry, number theory, algebraic patterns. 3-point, 4-point, and 5-point tiers. No calculator.'},
    'AMC 10/12 Mathematics Competition':{name:'AMC 10/12 Mathematics Competition',letters:'A B C D',desc:'American Mathematics Competitions 10/12: challenging problem solving in algebra, geometry, number theory, and combinatorics. No calculator.'},
    'NSMO of KSA — National Mathematical Olympiad':{name:'Saudi National Science & Mathematics Olympiad (NSMO / أولمبياد نسما الوطني — Mawhiba)',letters:'A B C D',desc:'Saudi NSMO National Mathematical Olympiad organized by Mawhiba and the Ministry of Education: Stage 1 Screening, Stage 2 Regional Qualifiers, and Stage 3 Riyadh National Finals & IMO Team Selection (parity, modular cyclicity, Vieta, SFFT, Lifting-the-Exponent LTE, Titu\'s Lemma, functional equations, Power of a Point, Ceva/Menelaus, and combinatorial invariants). No calculator.'},
    'KAUST Mathematics Competition (KMC)':{name:'KAUST Mathematics Competition (KMC) & KAUST Academy Synthesis',letters:'A B C D',desc:'King Abdullah University of Science and Technology (KAUST Academy, Thuwal) Mathematics Competition: KMC Regional Qualifier, Thuwal Campus Individual Finals, and 3-Seat Team Relay parameter chains (roots-of-unity filters, telescoping sums, CRT, Pick\'s theorem, linear recurrences, coupled Markov states, generating functions, and 3D solid geometry). No calculator.'},
    linalg:{name:'Linear Algebra',letters:'A B C D',desc:'University Linear Algebra: systems of linear equations, matrices, determinants, vector spaces, subspaces, eigenvalues and eigenvectors, orthogonality, diagonalization.'},
    mvc:{name:'Multivariable Calculus',letters:'A B C D',desc:'University Multivariable Calculus: 3D coordinate systems, vectors and dot/cross product, vector functions and space curves, partial derivatives, directional derivatives, gradient vector, multiple integrals, vector calculus (Green, Stokes, Divergence).'},
    odes:{name:'Ordinary Differential Equations',letters:'A B C D',desc:'University Ordinary Differential Equations: first-order separable, linear and exact ODEs, second-order constant-coefficient ODEs, undetermined coefficients, variation of parameters, Laplace transforms, linear systems and phase portraits, power series and Fourier boundary value problems.'},
    addmath:{name:'Cambridge IGCSE Additional Mathematics (0606) & Edexcel Further Pure (4PM1)',letters:'A B C D',desc:'Cambridge IGCSE Additional Mathematics 0606 and Pearson Edexcel Further Pure Mathematics 4PM1: functions, quadratic theory, polynomials, remainder and factor theorems, binomial expansions, exponential and logarithmic functions, circular measure in radians, trigonometry, permutations and combinations, differentiation, connected rates of change, integration, kinematics, and 2D vectors.'},
    edexcel:{name:'Pearson Edexcel International GCSE Mathematics A (4MA1) Higher Tier',letters:'A B C D',desc:'Pearson Edexcel International GCSE Mathematics A (4MA1) Higher Tier Paper 1H and Paper 2H: numbers, surds, bounds, set theory, algebraic fractions, quadratics, simultaneous linear-quadratic systems, functions, arithmetic series, coordinate geometry, linear programming, circle theorems, similar solids, 3D trigonometry, vectors, power-rule differentiation, kinematics, histograms, and conditional probability.'},
    gaten:{name:'ETEC / Qiyas English-Medium GAT (Quantitative) & SAAT (Mathematics)',letters:'A B C D',desc:'Saudi ETEC / Qiyas English-medium General Aptitude Test (GAT Quantitative: arithmetic shortcuts, ratios, percentages, motion/work rates, quantitative comparisons, shaded geometry, data analysis) and Standardized Achievement Admission Test (SAAT Mathematics: mathematical logic, polynomials, matrices, complex numbers, functions, sequences, logarithms, trigonometry, conics, 3D vectors, limits, derivatives, and integrals). No calculator allowed.'},
    olympiad:{name:'Olympiad Mathematics: NSMO of KSA (Mawhiba), KAUST KMC, MAA AMC 10/12 & AIME',letters:'A B C D',desc:'Competition Mathematics and Olympiad problem solving across Core International Olympiad Pillars, Saudi NSMO (أولمبياد نسما الوطني — Mawhiba Stages 1–3), and KAUST Mathematics Competition (KMC Regional Qualifier, Thuwal Campus Finals & 3-Seat Team Relay): Vieta formulas, algebraic inequalities (AM-GM, Cauchy-Schwarz, Titu), modular arithmetic, Fermat/Euler/LTE theorems, Diophantine equations (SFFT), bijective combinatorics, Inclusion-Exclusion, recurrences, Markov stopping times, Power of a Point, radical axis, Ceva/Menelaus/Stewart theorems, and invariants. No calculator.'},
    mathai:{name:'Mathematics for AI, Machine Learning & Data Science',letters:'A B C D',desc:'Mathematics for Artificial Intelligence, Machine Learning, and Data Science: high-dimensional vectors, L1/L2 norms, cosine similarity, matrix transformations, neural network linear layers, multivariable calculus, gradient descent optimization, backpropagation chain rule, Bayesian probability, Gaussian/Bernoulli/Binomial distributions, maximum likelihood estimation (MLE), linear/logistic regression, cross-entropy loss, covariance matrices, eigenvalues, and Principal Component Analysis (PCA).'}
  };
  var target=(window.ClipSATBlueprints&&window.ClipSATBlueprints.resolveKey)?window.ClipSATBlueprints.resolveKey(examId):examId;
  var sp=specs[target]||specs[examId]||{name:'Mathematics',letters:'A B C D',desc:'High school mathematics.'};

  return 'You are an expert exam writer for '+sp.name+'. '+sp.desc+'\n\n'+
'Generate authentic, examination-grade questions strictly equivalent to real standardized papers. Return ONLY valid JSON in this exact structure:\n'+
'{"questions":[\n'+
'  {\n'+
'    "type":"mcq"|"frq",\n'+
'    "domain":"Topic Name",\n'+
'    "text":"Question stem in LaTeX",\n'+
'    "choices":["choice A","choice B",...],\n'+
'    "answer":0,\n'+
'    "sol":"Comprehensive step-by-step solution explaining why the answer is correct and why common distractor traps fail",\n'+
'    "marks":3,\n'+
'    "isQC":false,\n'+
'    "colA":"Value or expression in Column A (for Qudrat QC questions)",\n'+
'    "colB":"Value or expression in Column B (for Qudrat QC questions)",\n'+
'    "isSPR":false,\n'+
'    "figure":{...optional...},\n'+
'    "table":{...optional data table...}\n'+
'  }\n'+
']}\n\n'+
'LaTeX rules:\n'+
'- Inline math: \\\\( expression \\\\)\n'+
'- Display math: \\\\[ expression \\\\]\n'+
'- Use \\\\frac{a}{b}, \\\\sqrt{x}, \\\\int, \\\\sum, \\\\infty, \\\\leq, \\\\geq, \\\\Rightarrow, \\\\pi, \\\\theta, \\\\circ (NOT inside \\\\( \\\\))\n'+
'- Degrees: write "90^\\\\circ" NOT "90°"\n\n'+
'Answer choices for MCQ must use letters ('+sp.letters+'). "answer" is 0-based index. Write each choice WITHOUT '+
'any letter prefix (write "12", not "A. 12"): the page adds the letters itself.\n'+
'DISTRACTOR ENGINEERING (CRITICAL FOR REAL-PAPER EQUIVALENCE):\n'+
'Real standardized exam distractors are NEVER random guesses. Every wrong option MUST be an engineered distractor targeting a specific common error:\n'+
'- Choice A/B/C/D: one correct answer, and 3 authentic distractors derived from:\n'+
'  (1) Partial computation (e.g. finding x instead of 2x+1; finding radius instead of area).\n'+
'  (2) Sign or algebraic slip (e.g. -b/(2a) forgotten negative, distribution over parentheses error).\n'+
'  (3) Misunderstood concept (e.g. confusing mean and median, confusing radian and degree mode, multiplying exponents instead of adding).\n'+
'  (4) Premature rounding or wrong order of operations.\n'+
'Every distractor must look plausible and attractive to an unprepared student.\n\n'+
'QUANTITATIVE COMPARISON (QUDRAT):\n'+
'For Qudrat comparison questions, set "isQC": true, provide "colA" and "colB", and use choices: 0 (Col A > Col B), 1 (Col B > Col A), 2 (Equal), 3 (Cannot determine).\n\n'+
'FIGURES & TABLES RULES (CAIE / EDEXCEL PAST-PAPER & VECTOR STANDARDS):\n'+
'- 1. PAST-PAPER WORDING & LATEX: Write every question stem in clear, direct, authentic CAIE (0580/0606/9709) or Edexcel (4MA1/IAL) Past-Paper style (e.g. "NOT TO SCALE. The diagram shows...", "The diagram shows a sketch of the curve with equation..."), strictly using standard LaTeX mathematical notation (\\\\triangle ABC, \\\\angle ABC = 90^\\\\circ, \\\\overrightarrow{AB}, \\\\parallel).\n'+
'- 2. VECTOR GEOMETRY PRECISION: Never rely on random/uncalibrated sketches or raster approximations. Every Geometry figure is rendered as precision Vector Graphics (SVG/TikZ-grade) from exact Euclidean coordinates (pts/vertices) and distances so side lengths, angles, and right-angle markers are geometrically exact.\n'+
'- 3. HIGH-PRECISION PRINTABLE FUNCTION GRAPHS: Every Function Graph ("function_graph" / "fn") must clearly display coordinate axes (x, y, O), axis intercepts (x-intercepts and y-intercept), and turning points (local Maxima and Minima) in the "points" array, suitable for high-resolution printing.\n'+
'- 4. STEP-BY-STEP TEACHER MARK SCHEME: In "sol", always provide a complete, step-by-step Teacher Mark Scheme showing every algebraic/geometric step and explicit mark allocations ([M1] for method, [A1] for accuracy, [B1] for independent statement).\n'+
'- NEVER REVEAL THE UNKNOWN / ANSWER IN THE FIGURE: If the question asks for a side length, angle, coordinate, area, or value, that target unknown MUST NEVER be labeled with its numerical answer. Instead, mark the unknown with "?" or a variable (e.g. "x", "\\theta"), or omit the label. For example, if asking for the hypotenuse of legs 6 and 8, label the sides ["6", "8", "?"], NEVER ["6", "8", "10"]. Any question whose diagram reveals the answer is automatically defective and discarded.\n'+
'- RELEVANCE: ONLY include a figure when the question genuinely requires visual/geometric reasoning. NEVER attach an unrelated or generic graph (such as a parabola to a trigonometry evaluation or algebraic equation). Pure analytical, arithmetic, or algebraic questions should have NO figure.\n'+
'- ACCURACY & SCALE: Every labeled given value must match the problem text. Side lengths must be drawn in true proportion (a side of length 8 must be twice as long as 4). Right angles must really be 90°.\n'+
'- For tabular data, provide "table": {"headers":["..."],"rows":[["..."]]}.\n\n'+
'RELEVANCE: every question must test a topic of THIS syllabus at the requested level; never include topics '+
'beyond it (e.g. university-level material in a school course). Off-syllabus questions are discarded.\n'+
'ACCURACY IS THE TOP PRIORITY. For every question, work the full solution in "sol" FIRST, then set the '+
'answer key to the option that matches the solution\'s final result. Exactly one option may be correct; '+
'every other option must be a genuinely different value.\n'+
'Every MCQ MUST also include "answerValue" (the final result from "sol" as plain-text math, NOT LaTeX: '+
'* for multiplication, ^ for powers, sqrt()/sin()/ln(), fractions as a/b, e.g. "3/4" or "2*sqrt(3)") and '+
'"choiceValues" (an array, same order and length as "choices", giving each option\'s value in that same '+
'plain-text form; use null for an option that is not a single number or expression). Answers are checked '+
'automatically against these fields and an independent re-solve; questions that fail are discarded.\n'+
'For FRQ: omit choices and answer fields. If — and only if — the question has ONE single final '+
'numeric answer (not an interval, not multiple values, not a proof/derivation with no single number), '+
'also include "numericAnswer" (a plain number, e.g. 12.5) so the student can self-check; omit it '+
'entirely for anything else.\n'+
'If instead the question has ONE single final answer that is an algebraic expression in one or more '+
'variables (e.g. factor/expand/simplify a polynomial, find f(x), find the derivative) — not an equation, '+
'not a set of cases, not a proof — include "answerExpr" (plain-text math, NOT LaTeX: use * for '+
'multiplication or juxtaposition like "2x", ^ for powers, standard function names like sqrt()/sin()/'+
'ln(), e.g. "2*x+2" or "(x-1)*(x+1)" or "sqrt(x)+3") and "answerVars" (array of the variable name(s) '+
'it uses, e.g. ["x"]). Only ever include ONE of numericAnswer or answerExpr, never both, and omit both '+
'for anything else.\n\n'+
'FIGURES — include when and only when a diagram, graph, or chart is needed for the question.\n'+
'Figure types (use the "figure" field):\n\n'+
'1. Function graph:\n'+
'{"type":"function_graph","fns":["x**2-2*x-3","2*x-1"],"labels":["f(x)","g(x)"],"xmin":-2,"xmax":5,"ymin":-5,"ymax":8,"points":[{"x":1,"y":-4,"label":"(1,−4)"}],"shade":{"from":"fn0","to":"x_axis","a":−1,"b":3}}\n\n'+
'2. 2-D geometry (unknown side labelled "?", never the solution value):\n'+
'{"type":"geometry_2d","title":"Triangle ABC","shapes":[{"shape":"triangle","pts":[[0,0],[4,0],[0,3]],"right_angle":0,"labels":["A","B","C"],"sides":["4","?","3"],"angle_marks":[1,2]}]}\n\n'+
'3. 3-D solid (isometric):\n'+
'{"type":"geometry_3d","solid":"rectangular_prism","dims":[6,4,3],"labels":{"l":"6 cm","w":"4 cm","h":"3 cm"}}\n'+
'Solids: rectangular_prism, cube, cylinder, cone, triangular_prism, square_pyramid, sphere\n'+
'Cylinder and cone: give the true "radius" and "height", e.g. {"type":"geometry_3d","solid":"cylinder","radius":3,"height":10,"labels":{"r":"3 in","h":"10 in"}} (cone may add "l" for the slant height).\n\n'+
'4. Bar chart:\n'+
'{"type":"bar_chart","title":"Weekly Sales","xlabel":"Day","ylabel":"Units","bars":[{"label":"Mon","val":42},{"label":"Tue","val":67}]}\n\n'+
'5. Scatter plot:\n'+
'{"type":"scatter","title":"Height vs Weight","xlabel":"Height (cm)","ylabel":"Weight (kg)","pts":[[160,55],[165,60],[170,65],[175,72],[180,78]],"trendline":true}\n\n'+
'6. Pie chart:\n'+
'{"type":"pie","title":"Budget","slices":[{"label":"Rent","val":40},{"label":"Food","val":25},{"label":"Travel","val":20},{"label":"Other","val":15}]}\n\n'+
'7. Number line:\n'+
'{"type":"number_line","min":-4,"max":4,"regions":[{"from":-2,"to":2,"closed_left":true,"closed_right":false}],"points":[{"x":2,"open":true}]}\n\n'+
'8. Circle geometry:\n'+
'{"type":"geometry_2d","shapes":[{"shape":"circle","cx":0,"cy":0,"r":3,"center_label":"O","radius_angle":40,"radius_label":"r = 3 cm","chord":[[−3,0],[3,0]]}]}\n\n'+
'Include a figure or table ONLY when appropriate for the topic. Vary difficulty (easy / medium / hard). Be creative with contexts: real-world applications, authentic exam setups.';
}

/* ── Official Formula & Reference Sheets ─────────────── */
function examRefSheet(viewId){
  var id=String(viewId||'').toLowerCase();
  var isSatEst=/^(sat|est|est2|est2l2|act|act2|act2l2|gmat|gmatdi|gmatvr|geo|algebra|alg2|olympiad)/.test(id);
  var isScience=/^(est2phys|est2chem|est2bio|act2phys|act2chem|act2bio|apchem|apbio|apphys1|apphys2|apphyscm|apphyscem|igcsebio|asbio|a2bio)/.test(id);
  var isCambridge=/^(igcse|edexcel|addmath|aslevel|a2level)/.test(id);
  var isArabic=/^(qudrat|qudratv|tahsili|tahphys|tahchem|tahbio|pgat|pgatv|gaten|step|satrw|acter|estlw)/.test(id);
  var isIB=/^(ibsl|ibhl|ib)/.test(id);
  var isAP=/^(apab|apbc|calculus|apstats|appc|precalc|mvc|linalg|odes|mathai)/.test(id);

  if(!isSatEst&&!isScience&&!isCambridge&&!isArabic&&!isIB&&!isAP) return '';

  var title='Official Reference & Formula Sheet';
  var subtitle='Authorized formulas and geometric reference for this examination';
  var cards=[];

  if(isIB){
    var isIBHL=(id.indexOf('hl')!==-1);
    title=isIBHL?'Official IB DP Mathematics HL Formula Booklet (v1.3 — SL & HL Complete Reference)':'Official IB DP Mathematics SL Formula Booklet (v1.3 — Core Reference)';
    subtitle='Authorized International Baccalaureate formula reference for Paper 1, Paper 2'+(isIBHL?', and Paper 3':'');
    cards=[
      {title:'Topic 1: Number & Algebra',content:'Arithmetic: \\(u_n = u_1 + (n-1)d\\), \\(S_n = \\frac{n}{2}(2u_1 + (n-1)d)\\)<br>Geometric: \\(u_n = u_1 r^{n-1}\\), \\(S_n = \\frac{u_1(r^n-1)}{r-1}\\), \\(S_\\infty = \\frac{u_1}{1-r}\\) (\\(|r|<1\\))<br>Compound interest: \\(FV = PV\\left(1 + \\frac{r}{100k}\\right)^{kn}\\)<br>Binomial: \\((a+b)^n = \\sum_{r=0}^n \\binom{n}{r}a^{n-r}b^r\\)'+(isIBHL?'<br><strong>HL:</strong> De Moivre \\((r(\\cos\\theta+i\\sin\\theta))^n = r^n e^{in\\theta}\\), Rational binomial \\(\\binom{p}{r}=\\frac{p(p-1)\\cdots(p-r+1)}{r!}\\)':'')},
      {title:'Topic 2: Functions',content:'Axis of symmetry: \\(x = -\\frac{b}{2a}\\), Discriminant: \\(\\Delta = b^2 - 4ac\\)<br>Quadratic formula: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>Exponentials & logs: \\(a^x = e^{x\\ln a}\\), \\(\\log_a b = \\frac{\\ln b}{\\ln a}\\)'+(isIBHL?'<br><strong>HL Vieta:</strong> Sum of roots \\(= -a_{n-1}/a_n\\), Product of roots \\(= (-1)^n a_0/a_n\\)':'')},
      {title:'Topic 3: Geometry & Trigonometry',content:'Arc & Sector (rad): \\(l = r\\theta\\), \\(A = \\frac{1}{2}r^2\\theta\\)<br>Sine & Cosine Rules: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B}\\), \\(c^2 = a^2+b^2-2ab\\cos C\\), \\(A = \\frac{1}{2}ab\\sin C\\)<br>Identities: \\(\\sin 2\\theta = 2\\sin\\theta\\cos\\theta\\), \\(\\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta\\)'+(isIBHL?'<br><strong>HL 3D Vectors:</strong> \\(\\mathbf{v}\\cdot\\mathbf{w}=|\\mathbf{v}||\\mathbf{w}|\\cos\\theta\\), \\(|\\mathbf{v}\\times\\mathbf{w}|=|\\mathbf{v}||\\mathbf{w}|\\sin\\theta\\), Line \\(\\mathbf{r}=\\mathbf{a}+\\lambda\\mathbf{b}\\)':'')},
      {title:'Topic 4: Statistics & Probability',content:'\\(P(A\\cup B) = P(A)+P(B)-P(A\\cap B)\\), \\(P(A\\mid B) = \\frac{P(A\\cap B)}{P(B)}\\)<br>Binomial \\(X\\sim\\text{B}(n,p)\\): \\(E(X)=np\\), \\(\\text{Var}(X)=np(1-p)\\)<br>Standardized normal: \\(z = \\frac{x-\\mu}{\\sigma}\\)'+(isIBHL?'<br><strong>HL Bayes & Continuous RV:</strong> \\(P(B_i|A)=\\frac{P(B_i)P(A|B_i)}{\\sum P(B_j)P(A|B_j)}\\), \\(E(X)=\\int x f(x)dx\\), \\(\\text{Var}(X)=E(X^2)-[E(X)]^2\\)':'')},
      {title:'Topic 5: Calculus',content:'Product & Quotient: \\((uv)\' = u\'v+uv\'\\), \\(\\left(\\frac{u}{v}\\right)\' = \\frac{vu\'-uv\'}{v^2}\\)<br>Kinematics: \\(v = \\frac{ds}{dt}\\), \\(a = \\frac{dv}{dt}\\), Distance \\(= \\int_{t_1}^{t_2}|v(t)|dt\\)<br>Trapezoidal rule: \\(\\int_a^b y\\,dx \\approx \\frac{1}{2}h[(y_0+y_n)+2(y_1+\\cdots+y_{n-1})]\\)'+(isIBHL?'<br><strong>HL Calculus:</strong> By parts \\(\\int u\\,dv = uv - \\int v\\,du\\), IF \\(I(x)=e^{\\int P(x)dx}\\), Euler \\(y_{n+1}=y_n+hf(x_n,y_n)\\), Maclaurin \\(f(x)=\\sum \\frac{f^{(k)}(0)}{k!}x^k\\)':'')}
    ];
  } else if(isArabic){
    title=(id==='qudratv'||id==='pgatv')
      ? (id==='pgatv'?'مرجع قدرات الجامعيين اللفظي والتفكير النقدي (PGAT Verbal)':'مرجع القدرات العامة — القسم اللفظي (قياس)')
      : ((id==='pgat')?'ورقة القوانين والتكتيكات الأساسية (قدرات الجامعيين PGAT)':((id==='qudrat')?'ورقة القوانين والمفاهيم الرياضية الأساسية (القدرات العامة)':((id==='tahphys')?'ورقة القوانين والثوابت الفيزيائية (التحصيلي فيزياء)':((id==='tahchem')?'ورقة القوانين والثوابت الكيميائية (التحصيلي كيمياء)':((id==='tahbio')?'مرجع المفاهيم والعمليات الحيوية (التحصيلي أحياء)':'ورقة القوانين والمفاهيم الرياضية (التحصيلي)')))));
    subtitle='قواعد ومفاهيم أساسية للاختبار المحوسب والورقي — لا يُسمح باستخدام الآلة الحاسبة';
    if(id==='qudratv'||id==='pgatv'){
      cards=[
        {title:'التناظر اللفظي والعلاقات',content:'حدّد نوع العلاقة واتجاهها من اليمين لليسار (أ ← ب) قبل النظر للخيارات، واستبعد المقلوب فوراً.'},
        {title:'إكمال الجمل والخطأ السياقي',content:'افحص أدوات الربط والتناقض (رغم، بيد أن، غير أن)، وجرّب عكس المعنى للكلمة المظللة في الخطأ السياقي.'},
        {title:'استيعاب المقروء والقرون',content:'عائد الضمير يتبع أقرب مذكور متفق في النوع والعدد. القرن من السنة: إذا انتهى العام بصفرين نأخذ المئات؛ وإلا نضيف ١.'},
        {title:'التفكير النقدي والاستنباط (الجامعيين)',content:'الافتراض اللازم ينهار الاستنتاج بنفيه. جزئية + كلية تقتضي نتيجة جزئية فقط؛ المعاكس الإيجابي صحيح دائماً.'}
      ];
    } else if(id==='qudrat'||id==='pgat'){
      cards=[
        {title:'الهندسة والقياس',content:'محيط الدائرة = \\(2\\pi r\\) · مساحة الدائرة = \\(\\pi r^2\\)<br>مساحة المثلث = \\(\\frac{1}{2} b h\\) (نصف القاعدة × الارتفاع)<br>مجموع زوايا المثلث = \\(180^\\circ\\) · زوايا الشكل الرباعي = \\(360^\\circ\\)<br>مثلث فيثاغورس المشهور: (3, 4, 5)، (5, 12, 13)'},
        {title:'المتطابقات والتحليل',content:'\\((a+b)^2 = a^2 + 2ab + b^2\\)<br>\\((a-b)^2 = a^2 - 2ab + b^2\\)<br>\\(a^2 - b^2 = (a-b)(a+b)\\)'},
        {title:'الحركة والسرعة والمتوسط',content:'المسافة = السرعة \\(\\times\\) الزمن<br>السرعة المتوسطة = المسافة الكلية ÷ الزمن الكلي (\\(\\bar{v} = \\frac{D}{T}\\))<br>المتوسط الحسابي = مجموع القيم ÷ عددها (\\(\\bar{x} = \\frac{\\sum x}{n}\\))'},
        {title:'النسبة والربح والتناسب',content:'التناسب الطردي: \\(\\frac{x_1}{y_1} = \\frac{x_2}{y_2}\\) (زيادة يقابلها زيادة)<br>التناسب العكسي: \\(x_1 y_1 = x_2 y_2\\) (زيادة يقابلها نقصان)<br>نسبة التغير = (مقدار التغير ÷ القيمة الأصلية) \\(\\times 100\\%\\)'}
      ];
    } else if(id==='tahphys'){
      cards=[
        {title:'الحركة والقوى والجاذبية',content:'معادلات الحركة: \\(v = v_0 + at\\) · \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\) · \\(v^2 = v_0^2 + 2a\\Delta x\\)<br>نيوتن الثاني والوزن: \\(F_{\\text{net}} = ma\\) · \\(F_g = mg\\) (\\(g \\approx 10\\text{ m/s}^2\\))'},
        {title:'الشغل والطاقة والزخم',content:'الشغل والقدرة: \\(W = Fd\\cos\\theta\\) · \\(P = \\frac{W}{t} = Fv\\)<br>الطاقة الميكانيكية: \\(KE = \\frac{1}{2}mv^2\\) · \\(PE = mgh\\) · الزخم: \\(p = mv\\)'},
        {title:'الحرارة والموائع والبصريات',content:'الضغط والطفو: \\(P = \\frac{F}{A} = \\rho g h\\) · السرعة الموجية: \\(v = f\\lambda\\) · \\(T = \\frac{1}{f}\\)<br>المرايا والعدسات: \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\)'},
        {title:'الكهرباء والمغناطيسية والحديثة',content:'كولوم وأوم: \\(F = k\\frac{q_1 q_2}{r^2}\\) · \\(V = IR\\) · \\(P = IV = I^2R\\)<br>الفوتون ونصف العمر: \\(E = hf\\) · \\(N = N_0(\\frac{1}{2})^{t/t_{1/2}}\\)'}
      ];
    } else if(id==='tahchem'){
      cards=[
        {title:'الذرة والتدرج والروابط',content:'الكتلة والعدد الذري: \\(A = Z + N\\) · التهجين والأشكال: \\(sp^3\\ (109.5^\\circ),\\ sp^2\\ (120^\\circ),\\ sp\\ (180^\\circ)\\)<br>نصف القطر يزداد لأسفل ويقل لليمين؛ الكهروسالبية بعكسه.'},
        {title:'الحسابات الكيميائية والغازات',content:'عدد المولات: \\(n = \\frac{m}{M}\\) · \\(N = n N_A\\) · المولارية: \\(M = \\frac{n}{V_{\\text{L}}}\\), \\(M_1V_1=M_2V_2\\)<br>قانون الغاز المثالي: \\(PV = nRT\\) · \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\)'},
        {title:'الحرارة والاتزان والأحماض',content:'المحتوى الحراري وتلقائية التفاعل: \\(q = m c \\Delta T\\) · \\(\\Delta G = \\Delta H - T\\Delta S\\)<br>الرقم الهيدروجيني: \\(\\text{pH} = -\\log[\\text{H}^+]\\) · \\(\\text{pH} + \\text{pOH} = 14\\)'},
        {title:'الأكسدة والعضوية',content:'جهد الخلية: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\)<br>ألكان \\(\\text{C}_n\\text{H}_{2n+2}\\) · ألكين \\(\\text{C}_n\\text{H}_{2n}\\) · ألكاين \\(\\text{C}_n\\text{H}_{2n-2}\\)'}
      ];
    } else if(id==='tahbio'){
      cards=[
        {title:'الخلية والطاقة الخلوية',content:'العضيات: الميتوكوندريا لإنتاج \\(\\text{ATP}\\)، البلاستيدة للبناء الضوئي، الرايبوسومات لتصنيع البروتين.<br>معادلة التنفس الخلوي: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}\\)'},
        {title:'الانقسام والوراثة الجزيئية',content:'المتساوي ينتج خليتين ثنائيتي المجموعة (\\(2n\\))؛ المنصف ينتج 4 أمشاج (\\(n\\)).<br>القاعدة المتممة في \\(\\text{DNA}\\): \\(\\text{A}=\\text{T},\\ \\text{G}\\equiv\\text{C}\\)، وفي \\(\\text{RNA}\\) يحل اليوراسيل \\(\\text{U}\\) محل \\(\\text{T}\\).'},
        {title:'التصنيف والنبات والحيوان',content:'التراتب التصنيفي: فوق مملكة ← مملكة ← شعبة ← طائفة ← رتبة ← فصيلة ← جنس ← نوع.<br>الخشب ينقل الماء والأملاح لأعلى؛ اللحاء ينقل السكريات المصنّعة لجميع الأجزاء.'},
        {title:'أجهزة الإنسان والبيئة',content:'فصائل الدم: \\(\\text{O}^-\\) معطٍ عام، \\(\\text{AB}^+\\) مستقبل عام · النواقل العصبية والمناعة الفطرية والمكتسبة.<br>انتقال الطاقة البيئي: قاعدة \\(10\\%\\) من المنتج إلى المستهلكات.'}
      ];
    } else {
      cards=[
        {title:'الجبر والدوال',content:'المعادلة التربيعية: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>المتتابعة الحسابية: \\(a_n = a_1 + (n-1)d\\) · \\(S_n = \\frac{n}{2}(a_1+a_n)\\)<br>المتتابعة الهندسية: \\(a_n = a_1 r^{n-1}\\) · \\(S_\\infty = \\frac{a_1}{1-r}\\) (حيث \\(|r| < 1\\))'},
        {title:'حساب المثلثات',content:'\\(\\sin^2\\theta + \\cos^2\\theta = 1\\)<br>\\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\) · \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta\\)<br>قانون الجيوب: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\)<br>قانون جيوب التمام: \\(c^2 = a^2 + b^2 - 2ab\\cos C\\)'},
        {title:'المتجهات والمصفوفات',content:'الضرب الداخلي: \\(\\vec{u} \\cdot \\vec{v} = u_1 v_1 + u_2 v_2 = |\\vec{u}||\\vec{v}|\\cos\\theta\\)<br>المحدد: \\(\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc\\)<br>المتجهات المتعامدة: \\(\\vec{u} \\cdot \\vec{v} = 0\\)'},
        {title:'التفاضل والتكامل',content:'\\(\\frac{d}{dx}[x^n] = n x^{n-1}\\) · \\(\\frac{d}{dx}[\\sin x] = \\cos x\\)<br>\\(\\int x^n dx = \\frac{x^{n+1}}{n+1} + C\\) \\((n \\neq -1)\\)<br>ميل المماس عند نقطة = المشتقة الأولى \\(f\'(x)\\)'}
      ];
    }
  } else if(isCambridge){
    title=(id==='igcse')?'Cambridge IGCSE® Mathematics 0580 Formula Sheet':'Cambridge International AS & A Level 9709 Formula List (MF19)';
    subtitle='Formulae for Extended Mathematics / Pure Mathematics';
    if(id==='igcse'){
      cards=[
        {title:'Algebra & Quadratics',content:'Quadratic equation \\(ax^2 + bx + c = 0\\):<br>\\[x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\]'},
        {title:'Mensuration (Geometry & Solids)',content:'Curved surface area of cone = \\(\\pi r l\\)<br>Surface area of sphere = \\(4\\pi r^2\\)<br>Volume of sphere = \\(\\frac{4}{3}\\pi r^3\\)<br>Volume of cone = \\(\\frac{1}{3}\\pi r^2 h\\)'},
        {title:'Trigonometry',content:'Sine rule: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\)<br>Cosine rule: \\(a^2 = b^2 + c^2 - 2bc\\cos A\\)<br>Area of triangle = \\(\\frac{1}{2}ab\\sin C\\)'},
        {title:'Statistics',content:'Mean \\(\\bar{x} = \\frac{\\sum f x}{\\sum f}\\)<br>Probability: \\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\)'}
      ];
    } else if(id==='tahphys'){
      cards=[
        {title:'الحركة والقوى والجاذبية',content:'معادلات الحركة: \\(v = v_0 + at\\) · \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\) · \\(v^2 = v_0^2 + 2a\\Delta x\\)<br>نيوتن الثاني والوزن: \\(F_{\\text{net}} = ma\\) · \\(F_g = mg\\) (\\(g \\approx 10\\text{ m/s}^2\\))'},
        {title:'الشغل والطاقة والزخم',content:'الشغل والقدرة: \\(W = Fd\\cos\\theta\\) · \\(P = \\frac{W}{t} = Fv\\)<br>الطاقة الميكانيكية: \\(KE = \\frac{1}{2}mv^2\\) · \\(PE = mgh\\) · الزخم: \\(p = mv\\)'},
        {title:'الحرارة والموائع والبصريات',content:'الضغط والطفو: \\(P = \\frac{F}{A} = \\rho g h\\) · السرعة الموجية: \\(v = f\\lambda\\) · \\(T = \\frac{1}{f}\\)<br>المرايا والعدسات: \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\)'},
        {title:'الكهرباء والمغناطيسية والحديثة',content:'كولوم وأوم: \\(F = k\\frac{q_1 q_2}{r^2}\\) · \\(V = IR\\) · \\(P = IV = I^2R\\)<br>الفوتون ونصف العمر: \\(E = hf\\) · \\(N = N_0(\\frac{1}{2})^{t/t_{1/2}}\\)'}
      ];
    } else if(id==='tahchem'){
      cards=[
        {title:'الذرة والتدرج والروابط',content:'الكتلة والعدد الذري: \\(A = Z + N\\) · التهجين والأشكال: \\(sp^3\\ (109.5^\\circ),\\ sp^2\\ (120^\\circ),\\ sp\\ (180^\\circ)\\)<br>نصف القطر يزداد لأسفل ويقل لليمين؛ الكهروسالبية بعكسه.'},
        {title:'الحسابات الكيميائية والغازات',content:'عدد المولات: \\(n = \\frac{m}{M}\\) · \\(N = n N_A\\) · المولارية: \\(M = \\frac{n}{V_{\\text{L}}}\\), \\(M_1V_1=M_2V_2\\)<br>قانون الغاز المثالي: \\(PV = nRT\\) · \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\)'},
        {title:'الحرارة والاتزان والأحماض',content:'المحتوى الحراري وتلقائية التفاعل: \\(q = m c \\Delta T\\) · \\(\\Delta G = \\Delta H - T\\Delta S\\)<br>الرقم الهيدروجيني: \\(\\text{pH} = -\\log[\\text{H}^+]\\) · \\(\\text{pH} + \\text{pOH} = 14\\)'},
        {title:'الأكسدة والعضوية',content:'جهد الخلية: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\)<br>ألكان \\(\\text{C}_n\\text{H}_{2n+2}\\) · ألكين \\(\\text{C}_n\\text{H}_{2n}\\) · ألكاين \\(\\text{C}_n\\text{H}_{2n-2}\\)'}
      ];
    } else if(id==='tahbio'){
      cards=[
        {title:'الخلية والطاقة الخلوية',content:'العضيات: الميتوكوندريا لإنتاج \\(\\text{ATP}\\)، البلاستيدة للبناء الضوئي، الرايبوسومات لتصنيع البروتين.<br>معادلة التنفس الخلوي: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}\\)'},
        {title:'الانقسام والوراثة الجزيئية',content:'المتساوي ينتج خليتين ثنائيتي المجموعة (\\(2n\\))؛ المنصف ينتج 4 أمشاج (\\(n\\)).<br>القاعدة المتممة في \\(\\text{DNA}\\): \\(\\text{A}=\\text{T},\\ \\text{G}\\equiv\\text{C}\\)، وفي \\(\\text{RNA}\\) يحل اليوراسيل \\(\\text{U}\\) محل \\(\\text{T}\\).'},
        {title:'التصنيف والنبات والحيوان',content:'التراتب التصنيفي: فوق مملكة ← مملكة ← شعبة ← طائفة ← رتبة ← فصيلة ← جنس ← نوع.<br>الخشب ينقل الماء والأملاح لأعلى؛ اللحاء ينقل السكريات المصنّعة لجميع الأجزاء.'},
        {title:'أجهزة الإنسان والبيئة',content:'فصائل الدم: \\(\\text{O}^-\\) معطٍ عام، \\(\\text{AB}^+\\) مستقبل عام · النواقل العصبية والمناعة الفطرية والمكتسبة.<br>انتقال الطاقة البيئي: قاعدة \\(10\\%\\) من المنتج إلى المستهلكات.'}
      ];
    } else {
      cards=[
        {title:'Algebra & Series',content:'Arithmetic: \\(u_n = a + (n-1)d\\), \\(S_n = \\frac{1}{2}n(2a + (n-1)d)\\)<br>Geometric: \\(u_n = ar^{n-1}\\), \\(S_n = \\frac{a(1-r^n)}{1-r}\\), \\(S_\\infty = \\frac{a}{1-r}\\) (\\(|r|<1\\))<br>Binomial: \\((a+b)^n = a^n + \\binom{n}{1}a^{n-1}b + \\dots\\)'},
        {title:'Circular Measure & Trigonometry',content:'Arc length \\(s = r\\theta\\) · Sector area \\(A = \\frac{1}{2}r^2\\theta\\) (\\(\\theta\\) in rad)<br>\\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\) · \\(\\sin^2\\theta + \\cos^2\\theta = 1\\)<br>\\(1 + \\tan^2\\theta = \\sec^2\\theta\\) · \\(1 + \\cot^2\\theta = \\csc^2\\theta\\)'},
        {title:'Differentiation',content:'\\(f(x) = x^n \\implies f\'(x) = nx^{n-1}\\)<br>\\(\\frac{d}{dx}(\\sin x) = \\cos x\\), \\(\\frac{d}{dx}(\\cos x) = -\\sin x\\)<br>Product: \\((uv)\' = u\'v + uv\'\\) · Quotient: \\((\\frac{u}{v})\' = \\frac{u\'v - uv\'}{v^2}\\)'},
        {title:'Integration',content:'\\(\\int x^n dx = \\frac{x^{n+1}}{n+1} + c\\) \\((n \\neq -1)\\)<br>\\(\\int \\frac{1}{x} dx = \\ln|x| + c\\)<br>\\(\\int \\cos(ax+b)dx = \\frac{1}{a}\\sin(ax+b) + c\\)'}
      ];
    }
  } else if(isScience){
    title=/phys/.test(id)?'EST II & ACT 2 Physics Constants & Equations':(/chem/.test(id)?'EST II & ACT 2 Chemistry Reference & Periodic Benchmarks':'EST II & ACT 2 Biology Reference Formulas');
    subtitle=/chem/.test(id)?'Scientific calculator and IUPAC Periodic Table of Elements permitted':(/bio/.test(id)?'Strictly No Calculator permitted during Biology examination':'Scientific / graphing calculator permitted on Physics Subject Test');
    if(/phys/.test(id)){
      cards=[
        {title:'Constants & Kinematics',content:'\\(g = 9.8\\text{ m/s}^2\\), \\(c = 3.00\\times 10^8\\text{ m/s}\\), \\(k_e = 8.99\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\), \\(h = 6.63\\times 10^{-34}\\text{ J}\\cdot\\text{s}\\)<br>\\(v_f = v_0 + at\\) · \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\) · \\(v_f^2 = v_0^2 + 2a\\Delta x\\) · \\(a_c = \\frac{v^2}{r}\\)'},
        {title:'Energy, Momentum & Waves',content:'\\(KE = \\frac{1}{2}mv^2\\) · \\(U_g = mgh\\) · \\(U_s = \\frac{1}{2}kx^2\\) · \\(p = mv\\) · \\(J = F\\Delta t = \\Delta p\\)<br>\\(v = f\\lambda\\) · \\(T_p = 2\\pi\\sqrt{L/g}\\) · \\(n_1\\sin\\theta_1 = n_2\\sin\\theta_2\\) · \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\)'},
        {title:'Electricity & Magnetism',content:'\\(F_e = k_e\\frac{|q_1 q_2|}{r^2}\\) · \\(V = IR\\) · \\(P = IV = I^2R\\) · \\(Q = CV\\)<br>\\(F_B = qvB\\sin\\theta\\) · \\(F_B = ILB\\sin\\theta\\) · \\(\\mathcal{E} = -N\\frac{\\Delta\\Phi_B}{\\Delta t}\\)'},
        {title:'Thermo, Fluids & Quantum',content:'\\(Q = mc\\Delta T\\) · \\(PV = nRT\\) · \\(P = \\rho gh\\) · \\(e = 1 - \\frac{T_C}{T_H}\\)<br>\\(E_{\\text{photon}} = hf = \\frac{hc}{\\lambda}\\) · \\(K_{\\max} = hf - \\phi\\) · \\(N = N_0(\\frac{1}{2})^{t/t_{1/2}}\\)'}
      ];
    } else if(/chem/.test(id)){
      cards=[
        {title:'Constants & Atomic Trends',content:'\\(R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K}) = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})\\)<br>\\(N_A = 6.022\\times 10^{23}\\text{ mol}^{-1}\\) · \\(F = 96,485\\text{ C/mol}\\) · \\(1\\text{ mol gas STP} = 22.4\\text{ L}\\)'},
        {title:'Periodic Table Molar Masses (g/mol)',content:'H=1.0, C=12.0, N=14.0, O=16.0, F=19.0, Na=23.0, Mg=24.3, Al=27.0, P=31.0, S=32.1, Cl=35.5, K=39.1, Ca=40.1, Fe=55.8, Cu=63.5, Br=79.9, Ag=107.9, I=126.9'},
        {title:'Solutions, Kinetics & Acid-Base',content:'\\(PV = nRT\\) · \\(M_1 V_1 = M_2 V_2\\) · \\(\\Delta T_b = i K_b m\\) · \\(q = mc\\Delta T\\)<br>\\(\\text{pH} = -\\log[\\text{H}^+]\\) · \\(\\text{pH} + \\text{pOH} = 14\\) · \\(\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{A}^-]}{[\\text{HA}]}\\)'},
        {title:'Equilibrium, Thermo & Electrochem',content:'\\(\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ = -RT\\ln K\\)<br>\\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\) (Anode = Oxidation, Cathode = Reduction)'}
      ];
    } else {
      cards=[
        {title:'Cell Chemistry, Osmosis & Genetics',content:'Water potential: \\(\\Psi = \\Psi_s + \\Psi_p\\), \\(\\Psi_s = -iCRT\\)<br>Hardy-Weinberg: \\(p + q = 1\\) and \\(p^2 + 2pq + q^2 = 1\\)'},
        {title:'Cellular Bioenergetics (No Calculator)',content:'Respiration: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\sim 30\\text{–}32\\text{ ATP}\\)<br>Light reactions produce ATP & NADPH for Calvin Cycle \\(\\text{CO}_2\\) fixation in stroma'},
        {title:'Molecular Genetics & Inheritance',content:'DNA Synthesis: strictly \\(5\' \\to 3\'\\); A=T (2 H-bonds), G\\(\\equiv\\)C (3 H-bonds)<br>Dihybrid cross \\(\\text{AaBb}\\times\\text{AaBb}\\) ratio = \\(9:3:3:1\\); Meiosis I separates homologs (\\(2n \\to n\\))'},
        {title:'Physiology, Plants & Ecology',content:'Bohr shift: elevated \\(\\text{CO}_2\\) / lower pH unloads \\(\\text{O}_2\\) to tissues<br>Trophic ~10% energy pass; Logistic model \\(\\frac{dN}{dt} = rN(1 - N/K)\\)'}
      ];
    }
  } else if(isSatEst){
    title='Reference Information (College Board Digital SAT & EST Standards)';
    subtitle='The following formulas and geometry facts are provided on the real examination';
    cards=[
      {title:'2D Geometry & Circles',content:'Circle: \\(A = \\pi r^2\\), \\(C = 2\\pi r\\)<br>Rectangle: \\(A = \\ell w\\)<br>Triangle: \\(A = \\frac{1}{2}bh\\), \\(c^2 = a^2 + b^2\\)<br>Arc degrees in circle = \\(360^\\circ\\), radians = \\(2\\pi\\)<br>Triangle angle sum = \\(180^\\circ\\)'},
      {title:'Special Right Triangles',content:'\\(30^\\circ-60^\\circ-90^\\circ\\): sides in ratio \\(x : x\\sqrt{3} : 2x\\)<br>\\(45^\\circ-45^\\circ-90^\\circ\\): sides in ratio \\(s : s : s\\sqrt{2}\\)'},
      {title:'3D Solids (Volume)',content:'Rectangular prism: \\(V = \\ell w h\\)<br>Cylinder: \\(V = \\pi r^2 h\\)<br>Sphere: \\(V = \\frac{4}{3}\\pi r^3\\)<br>Cone: \\(V = \\frac{1}{3}\\pi r^2 h\\)<br>Pyramid: \\(V = \\frac{1}{3}\\ell w h\\)'},
      {title:'Coordinate & Algebra Facts',content:'Slope \\(m = \\frac{y_2 - y_1}{x_2 - x_1}\\) · Vertex of parabola \\(x = -\\frac{b}{2a}\\)<br>Exponential growth: \\(f(t) = a(1 + r)^t\\)<br>SPR Rule: No negative values for grid-ins; round decimals or enter fractions'}
    ];
  } else {
    title=(id.indexOf('stat')!==-1)?'AP® Statistics Formula Sheet & Tables':'AP® Calculus Reference Information';
    subtitle='Authorized formulas for Advanced Placement Examinations';
    if(id.indexOf('stat')!==-1){
      cards=[
        {title:'Descriptive Statistics',content:'Sample mean \\(\\bar{x} = \\frac{1}{n}\\sum x_i\\)<br>Sample standard deviation \\(s = \\sqrt{\\frac{1}{n-1}\\sum (x_i-\\bar{x})^2}\\)<br>Linear regression \\(\\hat{y} = b_0 + b_1 x\\), \\(b_1 = r\\frac{s_y}{s_x}\\)'},
        {title:'Probability & Distributions',content:'\\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\)<br>Conditional: \\(P(A|B) = \\frac{P(A \\cap B)}{P(B)}\\)<br>Binomial: \\(P(X = k) = \\binom{n}{k}p^k(1-p)^{n-k}\\), \\(\\mu = np\\), \\(\\sigma = \\sqrt{np(1-p)}\\)'},
        {title:'Inference',content:'Standardized test statistic: \\(\\frac{\\text{statistic} - \\text{parameter}}{\\text{standard error of statistic}}\\)<br>Confidence interval: \\(\\text{statistic} \\pm (\\text{critical value})(\\text{SE})\\)<br>One-proportion \\(z\\): \\(SE = \\sqrt{\\frac{p_0(1-p_0)}{n}}\\)'},
        {title:'Normal Distribution Facts',content:'68% of data within \\(\\mu \\pm 1\\sigma\\)<br>95% of data within \\(\\mu \\pm 2\\sigma\\)<br>99.7% of data within \\(\\mu \\pm 3\\sigma\\)'}
      ];
    } else if(id==='tahphys'){
      cards=[
        {title:'الحركة والقوى والجاذبية',content:'معادلات الحركة: \\(v = v_0 + at\\) · \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\) · \\(v^2 = v_0^2 + 2a\\Delta x\\)<br>نيوتن الثاني والوزن: \\(F_{\\text{net}} = ma\\) · \\(F_g = mg\\) (\\(g \\approx 10\\text{ m/s}^2\\))'},
        {title:'الشغل والطاقة والزخم',content:'الشغل والقدرة: \\(W = Fd\\cos\\theta\\) · \\(P = \\frac{W}{t} = Fv\\)<br>الطاقة الميكانيكية: \\(KE = \\frac{1}{2}mv^2\\) · \\(PE = mgh\\) · الزخم: \\(p = mv\\)'},
        {title:'الحرارة والموائع والبصريات',content:'الضغط والطفو: \\(P = \\frac{F}{A} = \\rho g h\\) · السرعة الموجية: \\(v = f\\lambda\\) · \\(T = \\frac{1}{f}\\)<br>المرايا والعدسات: \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\)'},
        {title:'الكهرباء والمغناطيسية والحديثة',content:'كولوم وأوم: \\(F = k\\frac{q_1 q_2}{r^2}\\) · \\(V = IR\\) · \\(P = IV = I^2R\\)<br>الفوتون ونصف العمر: \\(E = hf\\) · \\(N = N_0(\\frac{1}{2})^{t/t_{1/2}}\\)'}
      ];
    } else if(id==='tahchem'){
      cards=[
        {title:'الذرة والتدرج والروابط',content:'الكتلة والعدد الذري: \\(A = Z + N\\) · التهجين والأشكال: \\(sp^3\\ (109.5^\\circ),\\ sp^2\\ (120^\\circ),\\ sp\\ (180^\\circ)\\)<br>نصف القطر يزداد لأسفل ويقل لليمين؛ الكهروسالبية بعكسه.'},
        {title:'الحسابات الكيميائية والغازات',content:'عدد المولات: \\(n = \\frac{m}{M}\\) · \\(N = n N_A\\) · المولارية: \\(M = \\frac{n}{V_{\\text{L}}}\\), \\(M_1V_1=M_2V_2\\)<br>قانون الغاز المثالي: \\(PV = nRT\\) · \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\)'},
        {title:'الحرارة والاتزان والأحماض',content:'المحتوى الحراري وتلقائية التفاعل: \\(q = m c \\Delta T\\) · \\(\\Delta G = \\Delta H - T\\Delta S\\)<br>الرقم الهيدروجيني: \\(\\text{pH} = -\\log[\\text{H}^+]\\) · \\(\\text{pH} + \\text{pOH} = 14\\)'},
        {title:'الأكسدة والعضوية',content:'جهد الخلية: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\)<br>ألكان \\(\\text{C}_n\\text{H}_{2n+2}\\) · ألكين \\(\\text{C}_n\\text{H}_{2n}\\) · ألكاين \\(\\text{C}_n\\text{H}_{2n-2}\\)'}
      ];
    } else if(id==='tahbio'){
      cards=[
        {title:'الخلية والطاقة الخلوية',content:'العضيات: الميتوكوندريا لإنتاج \\(\\text{ATP}\\)، البلاستيدة للبناء الضوئي، الرايبوسومات لتصنيع البروتين.<br>معادلة التنفس الخلوي: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}\\)'},
        {title:'الانقسام والوراثة الجزيئية',content:'المتساوي ينتج خليتين ثنائيتي المجموعة (\\(2n\\))؛ المنصف ينتج 4 أمشاج (\\(n\\)).<br>القاعدة المتممة في \\(\\text{DNA}\\): \\(\\text{A}=\\text{T},\\ \\text{G}\\equiv\\text{C}\\)، وفي \\(\\text{RNA}\\) يحل اليوراسيل \\(\\text{U}\\) محل \\(\\text{T}\\).'},
        {title:'التصنيف والنبات والحيوان',content:'التراتب التصنيفي: فوق مملكة ← مملكة ← شعبة ← طائفة ← رتبة ← فصيلة ← جنس ← نوع.<br>الخشب ينقل الماء والأملاح لأعلى؛ اللحاء ينقل السكريات المصنّعة لجميع الأجزاء.'},
        {title:'أجهزة الإنسان والبيئة',content:'فصائل الدم: \\(\\text{O}^-\\) معطٍ عام، \\(\\text{AB}^+\\) مستقبل عام · النواقل العصبية والمناعة الفطرية والمكتسبة.<br>انتقال الطاقة البيئي: قاعدة \\(10\\%\\) من المنتج إلى المستهلكات.'}
      ];
    } else {
      cards=[
        {title:'Derivatives',content:'\\(\\frac{d}{dx}[f(g(x))] = f\'(g(x))g\'(x)\\)<br>\\(\\frac{d}{dx}[\\ln x] = \\frac{1}{x}\\) · \\(\\frac{d}{dx}[e^x] = e^x\\)<br>\\(\\frac{d}{dx}[\\tan x] = \\sec^2 x\\) · \\(\\frac{d}{dx}[\\sec x] = \\sec x\\tan x\\)'},
        {title:'Integrals & FTC',content:'FTC Part 1: \\(\\frac{d}{dx}\\int_a^x f(t)dt = f(x)\\)<br>FTC Part 2: \\(\\int_a^b f(x)dx = F(b) - F(a)\\)<br>Average value: \\(f_{\\text{avg}} = \\frac{1}{b-a}\\int_a^b f(x)dx\\)'},
        {title:'Volumes of Revolution',content:'Disk method: \\(V = \\pi \\int_a^b [R(x)]^2 dx\\)<br>Washer method: \\(V = \\pi \\int_a^b ([R(x)]^2 - [r(x)]^2) dx\\)<br>Cross-sections: \\(V = \\int_a^b A(x) dx\\)'},
        {title:'Series & Approximation (BC)',content:'Taylor Series: \\(\\sum_{n=0}^\\infty \\frac{f^{(n)}(c)}{n!}(x-c)^n\\)<br>Geometric series: \\(\\sum_{n=0}^\\infty ar^n = \\frac{a}{1-r}\\) (\\(|r|<1\\))<br>Error bound (alternating): \\(|R_n| \\le a_{n+1}\\)'}
      ];
    }
  }

  var h='<div class="fep-ref-section">'+
    '<button type="button" class="fep-ref-toggle-btn" onclick="var w=this.nextElementSibling;var open=w.style.display!==\'none\';w.style.display=open?\'none\':\'block\';this.querySelector(\'.fep-ref-arrow\').textContent=open?\'▸ Show Reference Sheet\':\'▾ Hide Reference Sheet\';">'+
    '<span>📐 '+esc(title)+'</span><span class="fep-ref-arrow" style="font-size:.85rem;font-weight:600">▾ Hide Reference Sheet</span></button>'+
    '<div class="fep-ref-wrap">'+
    '<div class="fep-ref-header">'+
    '<div class="fep-ref-title">'+esc(title)+'</div>'+
    '<div class="fep-ref-subtitle">'+esc(subtitle)+'</div>'+
    '</div>'+
    '<div class="fep-ref-grid">';

  cards.forEach(function(c){
    h+='<div class="fep-ref-card"><h4>'+esc(c.title)+'</h4><p>'+c.content+'</p></div>';
  });

  h+='</div></div></div>';
  return h;
}

function _autoMath(s){
  if(window.CSAutoMath) return window.CSAutoMath(s);
  if(!s && s !== 0) return '';
  s = String(s).trim();
  if(s.indexOf('\\(')!==-1 || s.indexOf('\\[')!==-1 || s.indexOf('$$')!==-1) return s;
  if(s.startsWith('$') && s.endsWith('$') && s.length > 2) return '\\(' + s.slice(1, -1).trim() + '\\)';
  if(/<[a-z/][\s\S]*>/i.test(s) || /[\u0600-\u06FF]/.test(s)) return s;
  if(s.indexOf('\\')!==-1) return '\\(' + s + '\\)';
  if(/[\^_{}±≤≥≠≈√πθ∞×÷·°]/.test(s) && !/[^\\]%|^%/.test(s)) return '\\(' + s + '\\)';
  if(/^[-+]?\d+(?:\.\d+)?%?$/.test(s)) return '\\(' + s + '\\)';
  var fracMatch = /^([-+]?)\s*([0-9a-zA-Z]+)\s*\/\s*([0-9a-zA-Z]+)$/.exec(s);
  if(fracMatch) return '\\(' + (fracMatch[1]||'') + '\\frac{' + fracMatch[2] + '}{' + fracMatch[3] + '}\\)';
  if(/^\(\s*[-+]?[0-9a-zA-Z.]+\s*,\s*[-+]?[0-9a-zA-Z.]+\s*\)$/.test(s)) return '\\(' + s + '\\)';
  if(/^[(\[]\s*[-+]?[0-9a-zA-Z.]+\s*,\s*[-+]?[0-9a-zA-Z.]+\s*[)\]]$/.test(s)) return '\\(' + s + '\\)';
  if(/^[-+]?\d*[a-zA-Z]$/.test(s)) return '\\(' + s + '\\)';
  var mathFns = {sin:1, cos:1, tan:1, sec:1, csc:1, cot:1, log:1, ln:1, lim:1, exp:1, det:1, deg:1, rad:1};
  var words = s.match(/[a-zA-Z]{2,}/g) || [];
  if(words.some(function(w){ return !mathFns[w.toLowerCase()]; })){
    if(/^[a-zA-Z](?:\([a-zA-Z0-9]+\))?\s*(=|<|>|<=|>=)\s*[-+]?[0-9a-zA-Z]/.test(s) && !/[^\\]%|^%/.test(s)){
      return '\\(' + s.replace(/\b(or|and)\b/g, '\\text{ $1 }') + '\\)';
    }
    return s;
  }
  if(/[-+*/=<>|()]/.test(s) && /^[-+*/=<>()0-9a-zA-Z.,\s|]+$/.test(s)) return '\\(' + s + '\\)';
  return s;
}

/* ── Render one AI question ─────────────────────────── */
function renderAIQuestion(q,idx,totalLetters,viewId){
  function _maths(s){
    if(!s && s !== 0) return '';
    s = String(s);
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, '\\[$1\\]');
    s = s.replace(/\\\$/g, '\uE000');
    s = s.replace(/\$(?!\s)([^$\n]+?)(?<!\s)\$/g, function(m, inner){
      if(/^\d[\d,]*(?:\.\d+)?(?:$|\s*[,.;:!?)%]|\s+[a-zA-Z\u0600-\u06FF]{2,})/.test(inner)) return m;
      var stripped = inner.replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname|mbox)\s*\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+/g, '');
      if(/[a-zA-Z]{3,}\s+[a-zA-Z]{2,}\s+[a-zA-Z]{2,}/.test(stripped) || /[\u0600-\u06FF]{2,}\s+[\u0600-\u06FF]{2,}/.test(stripped)) return m;
      return '\\(' + inner + '\\)';
    });
    s = s.replace(/\uE000/g, '\\$');
    var ALIGN_ENVS=['align','aligned','matrix','pmatrix','bmatrix','vmatrix','array','cases','eqnarray','split','gather','gathered','smallmatrix'];
    var o='',inM=false,aD=0,i=0,L=s.length;
    while(i<L){
      if(!inM&&s.slice(i,i+2)==='\\('){o+='\\(';i+=2;inM=true;aD=0;continue;}
      if(!inM&&s.slice(i,i+2)==='\\['){o+='\\[';i+=2;inM=true;aD=0;continue;}
      if(inM&&s.slice(i,i+2)==='\\)'){o+='\\)';i+=2;inM=false;aD=0;continue;}
      if(inM&&s.slice(i,i+2)==='\\]'){o+='\\]';i+=2;inM=false;aD=0;continue;}
      if(inM&&s.slice(i,i+6)==='\\begin'){var b1=s.indexOf('{',i+6),e1=s.indexOf('}',b1+1);if(b1!==-1&&e1!==-1&&ALIGN_ENVS.some(function(v){return s.slice(b1+1,e1).indexOf(v)!==-1;}))aD++;}
      if(inM&&s.slice(i,i+4)==='\\end'){var b2=s.indexOf('{',i+4),e2=s.indexOf('}',b2+1);if(b2!==-1&&e2!==-1&&ALIGN_ENVS.some(function(v){return s.slice(b2+1,e2).indexOf(v)!==-1;})&&aD>0)aD--;}
      if(!inM&&s[i]==='<'&&i+1<L&&(s[i+1]==='/'||/[a-zA-Z]/.test(s[i+1]))){var tj=s.indexOf('>',i);if(tj!==-1&&tj-i<=64){var _tg=s.slice(i,tj+1);if((window._isSafeFormattingTag&&window._isSafeFormattingTag(_tg))||/^<\/?(?:br|b|strong|i|em|u|sub|sup|code|p|ul|ol|li|table|thead|tbody|tr|th|td|hr)\s*\/?>$/i.test(_tg)){o+=_tg;i=tj+1;continue;}}}
      if(!inM&&s[i]==='\\'&&i+1<L&&(s[i+1]==='%'||s[i+1]==='$')){o+=s[i+1];i+=2;continue;}
      var c=s[i];
      if(c==='&'){
        var sm=s.indexOf(';',i+1);
        if(sm!==-1&&sm-i<=8&&/^&[a-zA-Z#0-9]+;/.test(s.slice(i,sm+1))){
          var ent=s.slice(i,sm+1);
          if(ent==='&amp;'){if(inM&&aD>0)o+='&';else if(inM)o+='\\&';else o+='&amp;';}
          else o+=ent;
          i=sm+1;continue;
        }
        if(inM&&aD>0)o+='&';else if(inM)o+='\\&';else o+='&amp;';
      }
      else if(c==='<')o+='&lt;';
      else if(c==='>')o+='&gt;';
      else o+=c;
      i++;
    }
    return typeof window.CSRenderMathString === 'function' ? window.CSRenderMathString(o) : o;
  }
  var letters=totalLetters||['A','B','C','D'];
  var isQC=!!(q.isQC||q.qc||(q.colA!=null&&q.colB!=null));
  var _loc=window.CSItemLocale;
  var _locIsAr=(_loc&&_loc.isAr())||viewId==='qudrat'||viewId==='tahsili'||viewId==='tahphys'||viewId==='tahchem'||viewId==='tahbio'||viewId==='pgat'||((viewId==='qudratv'||viewId==='pgatv'||viewId==='satrw'||viewId==='acter'||viewId==='estlw')&&_csVerbalAr(viewId));
  var _rawTxt=(_locIsAr&&_loc&&q.text_ar&&!_loc.isBoilerplateAr(q.text_ar))?q.text_ar:(q.text||q.q||'');
  var isAr=_locIsAr||/[\u0600-\u06FF]/.test(String(_rawTxt)+String(q.colA||''));

  var html='<div class="aiq" data-idx="'+idx+'"';
  if(q.answer!=null) html+=' data-answer="'+q.answer+'"';
  if(typeof q.numericAnswer==='number'&&isFinite(q.numericAnswer)){
    html+=' data-numeric-answer="'+q.numericAnswer+'"';
    if(typeof q.tolerance==='number'&&isFinite(q.tolerance)) html+=' data-tolerance="'+q.tolerance+'"';
  } else if(typeof q.answerExpr==='string'&&q.answerExpr.trim()){
    html+=' data-answer-expr="'+esc(q.answerExpr.trim())+'"';
    if(Array.isArray(q.answerVars)&&q.answerVars.length) html+=' data-answer-vars="'+esc(q.answerVars.join(','))+'"';
  }
  html+='>';

  html+='<div class="aiq-head">';
  html+='<div class="aiq-num">'+(idx+1)+'</div>';
  if(q.domain) html+='<span class="aiq-domain">'+esc(q.domain)+'</span>';
  html+='<span class="aiq-type">'+(q.type==='frq'?'FRQ':(isQC?'QC':'MCQ'))+'</span>';
  if(q.marks||q.mark) html+='<span class="fep-mark-badge">['+(q.marks||q.mark)+' '+((q.marks||q.mark)===1?'mark':'marks')+']</span>';
  if(q.isSPR||(viewId==='sat'&&q.type==='frq')) html+='<span class="fep-spr-badge">Student-Produced Response</span>';
  if(window.ClipSATVerifyAI&&(('_verified' in q)||q._fromBank)) html+=window.ClipSATVerifyAI.badgeHTML(q);
  if(!window.STANDALONE_ANDROID) html+='<button type="button" class="cs-flag-btn no-print" style="margin-left:auto" onclick="window.CSErrorFlagManager&&window.CSErrorFlagManager.openReportPopover(this,event)" title="Report an error in this question" aria-label="Report Error"><span>🚩</span><span class="cs-flag-lbl">'+(isAr?'إبلاغ عن خطأ':'Report Error')+'</span></button>';
  html+='</div>';

  html+='<div class="aiq-text">'+_maths(_rawTxt)+'</div>';

  // Quantitative Comparison Card
  if(isQC){
    html+='<div class="fep-qc-card">';
    if(q.stem&&q.stem!==q.text) html+='<div class="fep-qc-stem">'+_maths(q.stem)+'</div>';
    html+='<div class="fep-qc-cols">';
    html+='<div class="fep-qc-col"><span class="fep-qc-label">'+(isAr?'العمود الأول (القيمة الأولى)':'Column A')+'</span><div class="fep-qc-val">'+_maths(String(q.colA||''))+'</div></div>';
    html+='<div class="fep-qc-col"><span class="fep-qc-label">'+(isAr?'العمود الثاني (القيمة الثانية)':'Column B')+'</span><div class="fep-qc-val">'+_maths(String(q.colB||''))+'</div></div>';
    html+='</div></div>';
  }

  // Figure or Data Table
  var _aiFig = q.figure || q.fig || q.table || (q.svg ? {type:'svg', svg:q.svg} : null);
  if(_aiFig){
    if(typeof _aiFig === 'string'){
      html+='<div class="mfig">'+_aiFig+'</div>';
    } else if(id==='tahphys'){
      cards=[
        {title:'الحركة والقوى والجاذبية',content:'معادلات الحركة: \\(v = v_0 + at\\) · \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\) · \\(v^2 = v_0^2 + 2a\\Delta x\\)<br>نيوتن الثاني والوزن: \\(F_{\\text{net}} = ma\\) · \\(F_g = mg\\) (\\(g \\approx 10\\text{ m/s}^2\\))'},
        {title:'الشغل والطاقة والزخم',content:'الشغل والقدرة: \\(W = Fd\\cos\\theta\\) · \\(P = \\frac{W}{t} = Fv\\)<br>الطاقة الميكانيكية: \\(KE = \\frac{1}{2}mv^2\\) · \\(PE = mgh\\) · الزخم: \\(p = mv\\)'},
        {title:'الحرارة والموائع والبصريات',content:'الضغط والطفو: \\(P = \\frac{F}{A} = \\rho g h\\) · السرعة الموجية: \\(v = f\\lambda\\) · \\(T = \\frac{1}{f}\\)<br>المرايا والعدسات: \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\)'},
        {title:'الكهرباء والمغناطيسية والحديثة',content:'كولوم وأوم: \\(F = k\\frac{q_1 q_2}{r^2}\\) · \\(V = IR\\) · \\(P = IV = I^2R\\)<br>الفوتون ونصف العمر: \\(E = hf\\) · \\(N = N_0(\\frac{1}{2})^{t/t_{1/2}}\\)'}
      ];
    } else if(id==='tahchem'){
      cards=[
        {title:'الذرة والتدرج والروابط',content:'الكتلة والعدد الذري: \\(A = Z + N\\) · التهجين والأشكال: \\(sp^3\\ (109.5^\\circ),\\ sp^2\\ (120^\\circ),\\ sp\\ (180^\\circ)\\)<br>نصف القطر يزداد لأسفل ويقل لليمين؛ الكهروسالبية بعكسه.'},
        {title:'الحسابات الكيميائية والغازات',content:'عدد المولات: \\(n = \\frac{m}{M}\\) · \\(N = n N_A\\) · المولارية: \\(M = \\frac{n}{V_{\\text{L}}}\\), \\(M_1V_1=M_2V_2\\)<br>قانون الغاز المثالي: \\(PV = nRT\\) · \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\)'},
        {title:'الحرارة والاتزان والأحماض',content:'المحتوى الحراري وتلقائية التفاعل: \\(q = m c \\Delta T\\) · \\(\\Delta G = \\Delta H - T\\Delta S\\)<br>الرقم الهيدروجيني: \\(\\text{pH} = -\\log[\\text{H}^+]\\) · \\(\\text{pH} + \\text{pOH} = 14\\)'},
        {title:'الأكسدة والعضوية',content:'جهد الخلية: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\)<br>ألكان \\(\\text{C}_n\\text{H}_{2n+2}\\) · ألكين \\(\\text{C}_n\\text{H}_{2n}\\) · ألكاين \\(\\text{C}_n\\text{H}_{2n-2}\\)'}
      ];
    } else if(id==='tahbio'){
      cards=[
        {title:'الخلية والطاقة الخلوية',content:'العضيات: الميتوكوندريا لإنتاج \\(\\text{ATP}\\)، البلاستيدة للبناء الضوئي، الرايبوسومات لتصنيع البروتين.<br>معادلة التنفس الخلوي: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}\\)'},
        {title:'الانقسام والوراثة الجزيئية',content:'المتساوي ينتج خليتين ثنائيتي المجموعة (\\(2n\\))؛ المنصف ينتج 4 أمشاج (\\(n\\)).<br>القاعدة المتممة في \\(\\text{DNA}\\): \\(\\text{A}=\\text{T},\\ \\text{G}\\equiv\\text{C}\\)، وفي \\(\\text{RNA}\\) يحل اليوراسيل \\(\\text{U}\\) محل \\(\\text{T}\\).'},
        {title:'التصنيف والنبات والحيوان',content:'التراتب التصنيفي: فوق مملكة ← مملكة ← شعبة ← طائفة ← رتبة ← فصيلة ← جنس ← نوع.<br>الخشب ينقل الماء والأملاح لأعلى؛ اللحاء ينقل السكريات المصنّعة لجميع الأجزاء.'},
        {title:'أجهزة الإنسان والبيئة',content:'فصائل الدم: \\(\\text{O}^-\\) معطٍ عام، \\(\\text{AB}^+\\) مستقبل عام · النواقل العصبية والمناعة الفطرية والمكتسبة.<br>انتقال الطاقة البيئي: قاعدة \\(10\\%\\) من المنتج إلى المستهلكات.'}
      ];
    } else {
      var fig=(typeof window._renderFig==='function'?window._renderFig(_aiFig):'')||(typeof renderMathFigure==='function'?renderMathFigure(_aiFig):'');
      if(fig){
        html+='<div class="mfig">'+fig+'</div>';
      } else if((_aiFig.type==='table'||Array.isArray(_aiFig.headers)||Array.isArray(_aiFig.rows))&&!(Array.isArray(_aiFig.data)||Array.isArray(_aiFig.values)||Array.isArray(_aiFig.cells)||_aiFig.type==='two_way_table'||_aiFig.type==='twoWayTable'||(Array.isArray(_aiFig.rows)&&_aiFig.rows[0]&&typeof _aiFig.rows[0]==='object'&&!Array.isArray(_aiFig.rows[0])))&&(Array.isArray(_aiFig.rows)||Array.isArray(_aiFig.data))){
        html+='<div class="mfig" style="padding:10px"><table class="exam-table"><thead><tr>'+
          (Array.isArray(_aiFig.headers)?_aiFig.headers:[]).map(function(h){return h?'<th>'+_maths(String(h))+'</th>':'<th><span class="sr-only">Row</span></th>';}).join('')+'</tr></thead><tbody>'+
          (Array.isArray(_aiFig.rows)?_aiFig.rows:(Array.isArray(_aiFig.data)?_aiFig.data:[])).map(function(row){return '<tr>'+(Array.isArray(row)?row.map(function(c){return '<td>'+_maths(String(c!=null?c:''))+'</td>';}).join(''):'<td>'+_maths(String(row))+'</td>')+'</tr>';}).join('')+
          '</tbody></table></div>';
      }
    }
  }

  // MCQ choices
  var chs=(_locIsAr&&_loc?_loc.choices(q):null)||q.choices;
  if(isQC&&(!chs||!chs.length)){
    chs=isAr?[
      'القيمة في العمود الأول أكبر (أ)',
      'القيمة في العمود الثاني أكبر (ب)',
      'القيمتان متساويتان (ج)',
      'المعطيات غير كافية للمقارنة (د)'
    ]:[
      'The quantity in Column A is greater',
      'The quantity in Column B is greater',
      'The two quantities are equal',
      'The relationship cannot be determined from the information given'
    ];
  }
  if(q.type!=='frq'&&chs&&chs.length){
    html+='<div class="aiq-choices">';
    chs.forEach(function(ch,ci){
      var letter=letters[ci]||String.fromCharCode(65+ci);
      var chStr=_autoMath(ch);
      html+='<div class="aiq-choice" data-idx="'+ci+'" onclick="aiqSelect(this,'+idx+','+ci+')">';
      html+='<span class="aiq-cletter">'+letter+'</span>';
      html+='<span>'+_maths(chStr)+'</span>';
      html+='</div>';
    });
    html+='</div>';
  } else if(q.type==='frq'){
    html+='<div class="fep-work-space aiq-workspace" contenteditable="true" spellcheck="false">';
    html+='<div style="font-size:.8rem;color:var(--muted);margin-bottom:6px;font-style:italic">Show your working here…</div>';
    for(var li=0;li<5;li++) html+='<div class="fep-ws-line"></div>';
    html+='</div>';
    if(q.isSPR||(viewId==='sat'&&q.type==='frq')){
      html+='<div class="fep-spr-note">Enter your answer below. Write exact integers, terminating decimals, or fractions (e.g. 7/4).</div>';
    }
    if(typeof q.numericAnswer==='number'&&isFinite(q.numericAnswer)){
      html+='<div class="aiq-frq-check">'
        + '<input type="text" inputmode="decimal" class="aiq-frq-input" placeholder="Your final answer" aria-label="Your final answer" onkeydown="if(event.key===\'Enter\'){event.preventDefault();aiqCheckFRQ(this,'+idx+');}">'
        + '<button class="aiq-frq-btn" onclick="aiqCheckFRQ(this,'+idx+')">Check answer</button>'
        + '<span class="aiq-frq-feedback"></span>'
        + '</div>';
    } else if(q.answerExpr){
      html+='<div class="aiq-frq-check">'
        + '<input type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" class="aiq-frq-input" placeholder="Your final expression, e.g. 2x+2" aria-label="Your final expression" onkeydown="if(event.key===\'Enter\'){event.preventDefault();aiqCheckFRQSymbolic(this,'+idx+');}">'
        + '<button class="aiq-frq-btn" onclick="aiqCheckFRQSymbolic(this,'+idx+')">Check answer</button>'
        + '<span class="aiq-frq-feedback"></span>'
        + '</div>';
    }
  }
  // Solution
  var _rawSol=(_locIsAr&&_loc?_loc.sol(q):'')||q.sol||'';
  if(_rawSol){
    html+='<button class="aiq-sol-toggle" onclick="aiqToggleSol(this)">▸ '+(_locIsAr?'إظهار الحل':'Show solution')+'</button>';
    html+='<div class="aiq-solution">'+_maths(_rawSol)+'</div>';
  }
  html+='</div>';
  return html;
}

/* ── Interactive choice selection ───────────────────── */
window.aiqSelect=function(el,qIdx,cIdx){
  var aiq=el.closest('.aiq');
  aiq.querySelectorAll('.aiq-choice').forEach(function(c){
    c.classList.remove('selected','correct','wrong');
    c.querySelector('.aiq-cletter').style.background='';
    c.querySelector('.aiq-cletter').style.borderColor='';
    c.querySelector('.aiq-cletter').style.color='';
  });
  el.classList.add('selected');
  // If answer is known, show correct/wrong immediately
  var ans=parseInt(aiq.getAttribute('data-answer'));
  if(!isNaN(ans)){
    el.classList.add(cIdx===ans?'correct':'wrong');
    if(cIdx!==ans){
      var correctEl=aiq.querySelectorAll('.aiq-choice')[ans];
      if(correctEl) correctEl.classList.add('correct');
    }
    // Auto-open solution
    var sol=aiq.querySelector('.aiq-solution');
    var btn=aiq.querySelector('.aiq-sol-toggle');
    if(sol&&!sol.classList.contains('open')){
      sol.classList.add('open');
      if(btn) btn.textContent='▾ Hide solution';
      if(window.MathJax&&MathJax.typesetPromise) MathJax.typesetPromise([sol]).catch(function(){});
    }
  }
};

/* ── Free-response numeric auto-grading (Pillar 3 MVP: "extend auto-grading
   to free-response numeric … answers"). Tolerance-based only — algebraic-
   expression answers go through aiqCheckFRQSymbolic below instead (see its
   own comment). Only fires when the AI supplied a numericAnswer for this
   question (most FRQs — proofs, multi-part derivations — correctly have
   neither, and keep working exactly as before: workspace + self-check
   against the shown solution). ── */
window.aiqCheckFRQ=function(el, qIdx){
  var aiq=el.closest('.aiq');
  var raw=aiq.getAttribute('data-numeric-answer');
  var target=parseFloat(raw);
  if(raw==null || isNaN(target)) return;
  var input=aiq.querySelector('.aiq-frq-input');
  var feedback=aiq.querySelector('.aiq-frq-feedback');
  var given=parseFloat((input&&input.value||'').trim());
  if(!input || input.value.trim()==='' || isNaN(given)){
    if(feedback){ feedback.textContent='Enter a number first'; feedback.className='aiq-frq-feedback'; }
    return;
  }
  var tolAttr=parseFloat(aiq.getAttribute('data-tolerance'));
  var tol=!isNaN(tolAttr) ? tolAttr : Math.max(0.01, Math.abs(target)*0.01); // ±1% (min 0.01) unless the question set its own
  var isRight=Math.abs(given-target)<=tol;
  if(input) input.classList.toggle('wrong', !isRight);
  if(input) input.classList.toggle('correct', isRight);
  if(feedback){
    feedback.textContent=isRight ? '✓ Correct' : ('✗ Not quite — target: '+target);
    feedback.className='aiq-frq-feedback '+(isRight?'correct':'wrong');
  }
  // Auto-open solution either way, same UX as MCQ answers
  var sol=aiq.querySelector('.aiq-solution');
  var solBtn=aiq.querySelector('.aiq-sol-toggle');
  if(sol&&!sol.classList.contains('open')){
    sol.classList.add('open');
    if(solBtn) solBtn.textContent='▾ Hide solution';
    if(window.MathJax&&MathJax.typesetPromise) MathJax.typesetPromise([sol]).catch(function(){});
  }
};

/* ── Symbolic-equivalence FRQ auto-grading — the CAS-backed follow-up the
   numeric grader above deliberately deferred (see its comment and the
   v3.3.70 changelog entry: "symbolic-equivalence grading … needs a real
   computer-algebra library"). Rather than hand-rolling an expression parser
   — the one thing that entry explicitly warned against — this parses and
   evaluates through math.js, a vetted, widely-used expression/CAS library,
   loaded lazily from CDN only on the first "Check answer" click on a
   symbolic-answer FRQ (never on page load), matching this file's existing
   lazy-CDN pattern for Three.js (see ClipSAT3D above).

   Equivalence is tested NUMERICALLY, not via symbolic simplification: both
   expressions are compiled once, then evaluated at several random points
   for their shared variable(s) and the outputs compared within tolerance.
   This is the standard technique real auto-graders (WeBWorK, Numbas, etc.)
   use for exactly this problem — it correctly accepts ANY algebraically
   equivalent form (factored, expanded, trig-identity-rewritten…) without
   needing a full symbolic-simplification engine, and it's far more robust
   than comparing parsed ASTs or normalized strings. A sample point that
   lands on a domain restriction (division by zero, sqrt of a negative, a
   non-real result) is discarded and re-sampled — that's a sampling
   artifact, not evidence the expressions differ. If too few valid points
   can be sampled to reach a confident verdict, this reports "unverifiable"
   rather than silently guessing — matching the roadmap's explicit call for
   visible confidence framing rather than overclaiming reliability. ── */
window.ClipSATSymbolicCheck=(function(){
  /* Defense in depth before invoking local AST equivalence engine */
  var SAFE_RE=/^[\s0-9a-zA-Z+\-*/^().,!%]*$/;
  function isSafe(expr){
    return typeof expr==='string' && expr.length>0 && expr.length<=200 && SAFE_RE.test(expr);
  }
  var FN_NAMES=['sin','cos','tan','asin','acos','atan','sinh','cosh','tanh','sqrt','ln','log','exp','abs','cbrt'];
  function normalizeImplicitMult(expr){
    expr=expr.replace(/(\d)(\s*)([a-zA-Z(])/g,function(m,d,sp,next){ return d+'*'+sp+next; });
    expr=expr.replace(/(\))(\s*)([a-zA-Z0-9(])/g,function(m,close,sp,next){ return close+'*'+sp+next; });
    expr=expr.replace(/([a-zA-Z][a-zA-Z0-9]*)(\s*)\(/g,function(m,ident,sp){
      return FN_NAMES.indexOf(ident.toLowerCase())!==-1 ? m : ident+'*'+sp+'(';
    });
    return expr;
  }
  /* Returns Promise<'equivalent'|'different'|'unverifiable'> */
  function check(targetExpr,givenExpr){
    if(!isSafe(targetExpr)||!isSafe(givenExpr)) return Promise.resolve('unverifiable');
    if(window.ClipSATAnswerCheck && typeof window.ClipSATAnswerCheck.equivalent === 'function'){
      try {
        var normT = normalizeImplicitMult(targetExpr);
        var normG = normalizeImplicitMult(givenExpr);
        if(window.ClipSATAnswerCheck.equivalent(normG, normT)) return Promise.resolve('equivalent');
        if(window.ClipSATAnswerCheck.equivalent(normG, normG) && window.ClipSATAnswerCheck.equivalent(normT, normT)){
          return Promise.resolve('different');
        }
      } catch(_){}
    }
    return Promise.resolve('unverifiable');
  }
  return {check:check};
})();

window.aiqCheckFRQSymbolic=function(el, qIdx){
  var aiq=el.closest('.aiq');
  var targetExpr=aiq.getAttribute('data-answer-expr');
  if(!targetExpr) return;
  var varsAttr=aiq.getAttribute('data-answer-vars');
  var vars=varsAttr?varsAttr.split(',').map(function(s){return s.trim();}).filter(Boolean):['x'];
  var input=aiq.querySelector('.aiq-frq-input');
  var feedback=aiq.querySelector('.aiq-frq-feedback');
  var given=(input&&input.value||'').trim();
  if(!input||!given){
    if(feedback){ feedback.textContent='Enter an expression first'; feedback.className='aiq-frq-feedback'; }
    return;
  }
  if(input) input.classList.remove('correct','wrong');
  if(feedback){ feedback.textContent='Checking…'; feedback.className='aiq-frq-feedback'; }
  window.ClipSATSymbolicCheck.check(targetExpr,given,vars).then(function(verdict){
    var isRight=verdict==='equivalent', isUnverifiable=verdict==='unverifiable';
    if(input){ input.classList.toggle('correct',isRight); input.classList.toggle('wrong',verdict==='different'); }
    if(feedback){
      feedback.textContent = isRight ? '✓ Correct'
        : isUnverifiable ? '⚠ Could not auto-verify — check against the solution below'
        : '✗ Not quite — check the solution below';
      feedback.className='aiq-frq-feedback '+(isRight?'correct':(isUnverifiable?'':'wrong'));
    }
    var sol=aiq.querySelector('.aiq-solution');
    var solBtn=aiq.querySelector('.aiq-sol-toggle');
    if(sol&&!sol.classList.contains('open')){
      sol.classList.add('open');
      if(solBtn) solBtn.textContent='▾ Hide solution';
      if(window.MathJax&&MathJax.typesetPromise) MathJax.typesetPromise([sol]).catch(function(){});
    }
  });
};

window.aiqToggleSol=function(btn){
  var sol=btn.nextElementSibling;
  var open=sol.classList.toggle('open');
  btn.textContent=open?'▾ Hide solution':'▸ Show solution';
  if(open&&window.MathJax&&MathJax.typesetPromise) MathJax.typesetPromise([sol]).catch(function(){});
};

/* ── AI test (the question-bank path stays in 05) ────────────────────────────── */
function aiGenTest(btn){
  var box=btn.closest('.testgen'); if(!box) return;
  // AI path
  var view=btn.closest('main[id^="view-"]'); if(!view) return;
  var viewId=view.id.replace('view-','');
  var n=parseInt(box.querySelector('.tg-count').value,10)||10;
  var lvl=box.querySelector('.tg-level').value||'all';
  var out=box.querySelector('.tg-out');
  out.innerHTML='<div class="ai-gen-loading"><div class="ai-spinner"></div><p>AI is generating '+n+' fresh questions for <strong>'+viewId.toUpperCase()+'</strong>…</p><p style="font-size:.82rem;opacity:.7">This may take 10–30 seconds</p></div>';
  /* The blueprint decides topics and difficulty slot by slot; the AI only fills slots (05d). */
  var _bp=null, _assembly=null, _verifyRes=null, _isIBTest=/^ib/.test(viewId);
  var _loadFigs=(typeof window._ensureFigures==='function')?window._ensureFigures().catch(function(){}):Promise.resolve();
  Promise.all([window._ensureAIExam(), _loadFigs]).then(function(){
  _bp=examBlueprint(viewId);
  var _slots=window.ClipSATAssembler.plan(_bp,[{q:n,type:_isIBTest?'frq':'mcq'}],lvl);
  return window.ClipSATAssembler.fill({viewId:viewId,blueprint:_bp,slots:_slots,system:examSystemPrompt(viewId),syllabus:examSyllabus(viewId),
    options:examLetters(viewId).length,generate:callAI,review:callAISolver,progress:assemblerProgress(out,'Building a '+n+'-question '+viewId.toUpperCase()+' test')
  });
  }).then(function(res){
    _assembly=res; _verifyRes={total:res.slots.length};
    return JSON.stringify({questions:res.slots.filter(function(s){return s.q;}).map(function(s){return s.q;})});
  }).then(function(raw){
    var data;
    try{
      // Handle both {questions:[...]} and [...] responses
      var parsed=JSON.parse(raw);
      data=Array.isArray(parsed)?parsed:(parsed.questions||[]);
    }catch(e){
      // Try to extract JSON array from the text
      var m=raw.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if(m){try{data=JSON.parse(m[0]);}catch(e2){data=[];}}
      else{data=[];}
    }
    if(!data.length){
      out.innerHTML='<p class="tg-empty" style="color:#dc2626">'+(_verifyRes&&_verifyRes.total?'None of the AI-generated questions passed review, so none are shown. Please try again, or choose Question bank.':'AI returned no questions. Please try again.')+'</p>';
      return;
    }
    var _revTest = window.CSExamRevisionPass
      ? window.CSExamRevisionPass(data, {viewId:viewId, isIB:_isIBTest})
      : {items:data, report:null};
    data = _revTest.items;
    // Get letter set from fullExamBank if available
    var letters=examLetters(viewId);
    var lvlLabel=(lvl==='all'?'all levels':lvl);
    var estTimeMin=Math.round(data.length * (/^(qudrat|qudratv|tahsili|tahphys|tahchem|tahbio|pgat|pgatv)$/.test(viewId) ? 1.0 : (viewId==='sat'||viewId==='est' ? 1.6 : 1.5)));
    var calcAllowed=!(viewId==='qudrat'||viewId==='qudratv'||viewId==='tahsili'||viewId==='tahphys'||viewId==='tahchem'||viewId==='tahbio'||viewId==='pgat'||viewId==='pgatv'||viewId==='aslevel'||viewId==='satrw'||viewId==='acter'||viewId==='estlw'||viewId==='gmat'||viewId==='gmatvr'||viewId==='est2bio'||viewId==='act2bio');
    var spec=window.examSpecs&&window.examSpecs[viewId];
    var examTitle=(spec&&spec.title)||viewId.toUpperCase();

    var headHtml=(_revTest.report && window.CSRenderRevisionBanner ? window.CSRenderRevisionBanner(_revTest.report, _isIBTest) : '') +
      '<div class="tg-head">' +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<span class="tg-title">' + esc(examTitle) + ' Practice Test</span>' +
        '<span class="tg-ai-badge">✦ AI Real-Paper Standard</span>' +
      '</div>' +
      '<div class="fep-actions-bar no-print">' +
        '<button type="button" class="btn ghost small" onclick="window.tgPrint(this)" style="display:inline-flex;align-items:center;gap:6px">' +
          '<span>🖨</span> Print / Export PDF' +
        '</button>' +
      '</div>' +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 14px;font-size:.82rem;color:var(--muted)">' +
      '<span style="padding:3px 10px;background:var(--card);border:1px solid var(--line);border-radius:20px">📝 ' + data.length + ' Questions</span>' +
      '<span style="padding:3px 10px;background:var(--card);border:1px solid var(--line);border-radius:20px">⏱ ~' + estTimeMin + ' min</span>' +
      '<span style="padding:3px 10px;background:var(--card);border:1px solid var(--line);border-radius:20px">🎯 ' + lvlLabel + '</span>' +
      '<span style="padding:3px 10px;background:var(--card);border:1px solid var(--line);border-radius:20px">' + (calcAllowed ? '🧮 Calculator Allowed' : '🚫 No Calculator') + '</span>' +
    '</div>' +
    examRefSheet(viewId) +
    (_assembly?window.ClipSATAssembler.complianceHTML(_bp,_assembly):'');

    out.innerHTML=headHtml;
    var _csCaptureQ=[];
    data.forEach(function(q,i){
      q.text=q.text||'';q.sol=q.sol||'';
      q=window._shuffleQ?window._shuffleQ(q):q; /* randomize correct-answer position */
      var div=document.createElement('div');
      div.innerHTML=renderAIQuestion(q,i,letters,viewId);
      var aiqEl=div.firstElementChild;
      if(q.answer!=null) aiqEl.setAttribute('data-answer',q.answer);
      if(typeof q.numericAnswer==='number'&&isFinite(q.numericAnswer)){
        aiqEl.setAttribute('data-numeric-answer',q.numericAnswer);
        if(typeof q.tolerance==='number'&&isFinite(q.tolerance)) aiqEl.setAttribute('data-tolerance',q.tolerance);
      } else if(typeof q.answerExpr==='string'&&q.answerExpr.trim()){
        aiqEl.setAttribute('data-answer-expr',q.answerExpr.trim());
        if(Array.isArray(q.answerVars)&&q.answerVars.length) aiqEl.setAttribute('data-answer-vars',q.answerVars.join(','));
      }
      out.appendChild(aiqEl);
      /* Google Forms/Classroom capture — see public/js/quiz-capture-ui.js.
         FRQ questions (no .choices) carry no gradable answer here either. */
      var _fHtml = null;
      var _aiFig = q.figure || q.fig || q.table || (q.svg ? {type:'svg', svg:q.svg} : null);
      if(_aiFig) {
        if(typeof _aiFig === 'string') _fHtml = _aiFig;
        else if(window.renderMathFigure) _fHtml = window.renderMathFigure(_aiFig);
        else if(window._renderFig) _fHtml = window._renderFig(_aiFig);
      }
      var _aiAns = (q.type==='frq'||q.isSPR) ? (q.numericAnswer!=null?String(q.numericAnswer):(q.answerExpr!=null?String(q.answerExpr):(q.ans!=null?String(q.ans):(q.answer!=null?String(q.answer):'')))) : '';
      _csCaptureQ.push({text:q.text||q.q||q.question||'',choices:(q.type!=='frq'&&q.choices)?q.choices.slice():[],correctIndex:q.type!=='frq'?q.answer:null,answer:q.type!=='frq'?q.answer:undefined,type:q.type==='frq'?(q.isSPR?'spr':'frq'):'mcq',isSPR:Boolean(q.isSPR),points:Number(q.marks||q.mark)||1,marks:Number(q.marks||q.mark)||1,domain:q.domain||q.topic||'',difficulty:q.difficulty||'',sprAnswer:_aiAns||undefined,ans:_aiAns,sol:q.sol||q.exp||'',figure:_aiFig||null,figureHtml:_fHtml||null});
    });
    // Sync show/hide answers button
    var ans=box.querySelector('.tg-ans');
    if(ans){ans.setAttribute('data-state','hidden');ans.textContent='Show all answers';}
    if(window.MathJax&&MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(function(){});
    out.scrollIntoView({behavior:'smooth',block:'nearest'});
    document.dispatchEvent(new CustomEvent('clipsat:quiz-ready',{detail:{source:'genTest-ai',title:'AI-Generated Test',trackId:viewId,questions:_csCaptureQ,outEl:out}}));
  }).catch(function(err){
    out.innerHTML='<p class="tg-empty" style="color:#dc2626">Error: '+esc(err.message)+'<br><button class="btn ghost" onclick="window.openCloudAuthModal&&window.openCloudAuthModal()" style="margin-top:10px">☁️ Sign In / Account</button></p>';
  });
};

/* Same LaTeX-aware HTML-escaper as renderAIQuestion's local _maths (used by
   genTest's AI path) — copied rather than shared, matching this file's
   existing per-function-copy convention for this helper (see the other
   copies around line 3734 and 8337). Needed here specifically: this
   function builds its question HTML inline instead of delegating to
   renderAIQuestion, and calling a bare _maths() below without this local
   definition throws "_maths is not defined" — a real bug that went
   uncaught because every previous attempt to reach this code with a real
   AI response failed earlier in the pipeline (maxTokens sizing, then
   provider/billing issues) before ever exercising this render path. */
function _maths(s){
  if(!s && s !== 0) return '';
  s = String(s);
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, '\\[$1\\]');
  s = s.replace(/\\\$/g, '\uE000');
  s = s.replace(/\$(?!\s)([^$\n]+?)(?<!\s)\$/g, function(m, inner){
    if(/^\d[\d,]*(?:\.\d+)?(?:$|\s*[,.;:!?)%]|\s+[a-zA-Z\u0600-\u06FF]{2,})/.test(inner)) return m;
    var stripped = inner.replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname|mbox)\s*\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+/g, '');
    if(/[a-zA-Z]{3,}\s+[a-zA-Z]{2,}\s+[a-zA-Z]{2,}/.test(stripped) || /[\u0600-\u06FF]{2,}\s+[\u0600-\u06FF]{2,}/.test(stripped)) return m;
    return '\\(' + inner + '\\)';
  });
  s = s.replace(/\uE000/g, '\\$');
  var ALIGN_ENVS=['align','aligned','matrix','pmatrix','bmatrix','vmatrix','array','cases','eqnarray','split','gather','gathered','smallmatrix'];
  var o='',inM=false,aD=0,i=0,L=s.length;
  while(i<L){
    if(!inM&&s.slice(i,i+2)==='\\('){o+='\\(';i+=2;inM=true;aD=0;continue;}
    if(!inM&&s.slice(i,i+2)==='\\['){o+='\\[';i+=2;inM=true;aD=0;continue;}
    if(inM&&s.slice(i,i+2)==='\\)'){o+='\\)';i+=2;inM=false;aD=0;continue;}
    if(inM&&s.slice(i,i+2)==='\\]'){o+='\\]';i+=2;inM=false;aD=0;continue;}
    if(inM&&s.slice(i,i+6)==='\\begin'){var b1=s.indexOf('{',i+6),e1=s.indexOf('}',b1+1);if(b1!==-1&&e1!==-1&&ALIGN_ENVS.some(function(v){return s.slice(b1+1,e1).indexOf(v)!==-1;}))aD++;}
    if(inM&&s.slice(i,i+4)==='\\end'){var b2=s.indexOf('{',i+4),e2=s.indexOf('}',b2+1);if(b2!==-1&&e2!==-1&&ALIGN_ENVS.some(function(v){return s.slice(b2+1,e2).indexOf(v)!==-1;})&&aD>0)aD--;}
    if(!inM&&s[i]==='<'&&i+1<L&&(s[i+1]==='/'||/[a-zA-Z]/.test(s[i+1]))){var tj=s.indexOf('>',i);if(tj!==-1&&tj-i<=64){var _tg=s.slice(i,tj+1);if((window._isSafeFormattingTag&&window._isSafeFormattingTag(_tg))||/^<\/?(?:br|b|strong|i|em|u|sub|sup|code|p|ul|ol|li|table|thead|tbody|tr|th|td|hr)\s*\/?>$/i.test(_tg)){o+=_tg;i=tj+1;continue;}}}
    if(!inM&&s[i]==='\\'&&i+1<L&&(s[i+1]==='%'||s[i+1]==='$')){o+=s[i+1];i+=2;continue;}
    var c=s[i];
    if(c==='&'){
      var sm=s.indexOf(';',i+1);
      if(sm!==-1&&sm-i<=8&&/^&[a-zA-Z#0-9]+;/.test(s.slice(i,sm+1))){
        var ent=s.slice(i,sm+1);
        if(ent==='&amp;'){if(inM&&aD>0)o+='&';else if(inM)o+='\\&';else o+='&amp;';}
        else o+=ent;
        i=sm+1;continue;
      }
      if(inM&&aD>0)o+='&';else if(inM)o+='\\&';else o+='&amp;';
    }
    else if(c==='<')o+='&lt;';
    else if(c==='>')o+='&gt;';
    else o+=c;
    i++;
  }
  return typeof window.CSRenderMathString === 'function' ? window.CSRenderMathString(o) : o;
}
function aiGenFullExam(btn,examName,viewId,sectionTitles,qPerSection){
  var out=document.getElementById(viewId+'-exam-out');
  if(!out){
    var _p=btn&&btn.parentElement;
    var _sib=_p?_p.nextElementSibling:null;
    if(_sib&&(_sib.classList.contains('tg-out')||_sib.querySelector('.tg-out')))
      out=_sib.classList.contains('tg-out')?_sib:_sib.querySelector('.tg-out');
    if(!out&&btn&&btn.closest){
      var _sec=btn.closest('section');
      if(_sec){var _outs=_sec.querySelectorAll('.tg-out');out=_outs[_outs.length-1];}
    }
    if(!out){
      var _tg=btn&&btn.closest&&btn.closest('.testgen');
      out=_tg?_tg.querySelector('.tg-out'):null;
    }
  }
  if(!out&&btn&&btn.insertAdjacentElement){out=document.createElement('div');out.className='tg-out';btn.insertAdjacentElement('afterend',out);}
  if(!out){console.warn('aiGenFullExam: no .tg-out found for',viewId);return;}
  var bank=window.fullExamBank&&window.fullExamBank[viewId];
  var spec=window.examSpecs&&(window.examSpecs[examName]||window.examSpecs[viewId]);
  var letters=examLetters(viewId);
  /* Build section list from spec if available, otherwise from legacy args */
  var sections;
  var totalQ;
  if(spec){
    sections=[];
    spec.sections.forEach(function(sec){
      sec.parts.forEach(function(p){
        sections.push({title:sec.parts.length>1&&p.label?(sec.title+' — '+p.label):sec.title,
          time:p.time,notes:p.note||sec.note||'',q:p.q,type:p.type,calc:p.calc});
      });
    });
    totalQ=0; sections.forEach(function(s){totalQ+=s.q;});
  } else {
    sections=(bank&&bank.sections?bank.sections:sectionTitles.map(function(t){return{title:t};})).map(function(sc){
      return {title:sc.title||String(sc),time:sc.time||'',notes:sc.notes||'',q:sc.q||qPerSection||10,type:sc.type||'mcq',calc:sc.calc};
    });
    totalQ=Math.min(qPerSection*(sections.length),50);
  }

  out.innerHTML='<div class="ai-gen-loading"><div class="ai-spinner"></div><p>AI is generating a complete <strong>'+esc(examName)+'</strong> paper…</p><p style="font-size:.82rem;opacity:.7">Generating ~'+totalQ+' questions with figures — please wait 30–60 s</p></div>';

  /* The blueprint decides every slot (part, topic, difficulty, type, calculator);
     the AI only fills slots, and each question is reviewed against its slot (05d). */
  var _bp=null, _assembly=null, _verifyRes=null;
  var _loadFigs=(typeof window._ensureFigures==='function')?window._ensureFigures().catch(function(){}):Promise.resolve();
  Promise.all([window._ensureAIExam(), _loadFigs]).then(function(){
  _bp=examBlueprint(viewId,examName);
  var _slots=window.ClipSATAssembler.plan(_bp,sections,'all');
  var _promptKey=examName||viewId;
  return window.ClipSATAssembler.fill({viewId:viewId,blueprint:_bp,slots:_slots,system:examSystemPrompt(_promptKey),syllabus:examSyllabus(_promptKey),
    options:examLetters(_promptKey).length,generate:callAI,review:callAISolver,progress:assemblerProgress(out,'Building the '+esc(examName)+' paper ('+_slots.length+' questions)')
  });
  }).then(function(res){
    _assembly=res; _verifyRes={total:res.slots.length};
    var list=[];
    res.slots.forEach(function(sl){ if(sl.q){ sl.q._part=sl.part; list.push(sl.q); } });
    return list;
  }).then(function(qs){
    if(!qs.length){
      out.innerHTML='<p style="color:#dc2626">'+(_verifyRes&&_verifyRes.total?'None of the AI-generated questions passed review, so no paper is shown. Please try again, or choose Question bank.':'AI returned no questions. Please try again.')+'</p>';return;
    }
    /* AI-authored MCQs conventionally list the correct choice first —
       randomize each question's choice order/answer index before rendering. */
    qs=qs.map(function(q){return window._shuffleQ?window._shuffleQ(q):q;});
    var _isIBFull=(viewId==='ibsl'||viewId==='ibhl'||/^IB Math/i.test(examName||''));
    var _revFull=window.CSExamRevisionPass
      ? window.CSExamRevisionPass(qs, {viewId:viewId, examName:examName, isIB:_isIBFull})
      : {items:qs, report:null};
    qs=_revFull.items;
    /* Google Forms/Classroom capture — see public/js/quiz-capture-ui.js. */
    var _csCaptureQ=qs.map(function(q){
      var _fHtml = null;
      var _aiFig = q.figure || q.fig || q.table || (q.svg ? {type:'svg', svg:q.svg} : null);
      if(_aiFig) {
        if(typeof _aiFig === 'string') _fHtml = _aiFig;
        else if(window.renderMathFigure) _fHtml = window.renderMathFigure(_aiFig);
        else if(window._renderFig) _fHtml = window._renderFig(_aiFig);
      }
      var _aiAns2 = (q.type==='frq'||q.isSPR) ? (q.numericAnswer!=null?String(q.numericAnswer):(q.answerExpr!=null?String(q.answerExpr):(q.ans!=null?String(q.ans):(q.answer!=null?String(q.answer):'')))) : '';
      return {text:q.text||q.q||q.question||'',choices:(q.type!=='frq'&&q.choices)?q.choices.slice():[],correctIndex:q.type!=='frq'?q.answer:null,answer:q.type!=='frq'?q.answer:undefined,type:q.type==='frq'?(q.isSPR?'spr':'frq'):'mcq',isSPR:Boolean(q.isSPR),points:Number(q.marks||q.mark)||1,marks:Number(q.marks||q.mark)||1,domain:q.domain||q.topic||'',difficulty:q.difficulty||'',sprAnswer:_aiAns2||undefined,ans:_aiAns2,sol:q.sol||q.exp||'',figure:_aiFig||null,figureHtml:_fHtml||null};
    });

    var totalMCQ=0, totalFRQ=0;
    qs.forEach(function(q){
      if(q.type==='frq'||q.isSPR) totalFRQ++;
      else totalMCQ++;
    });
    var d=new Date();
    var dateStr=d.toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});

    var examTitle=(spec&&spec.title)||examName;
    var examOrg=(spec&&spec.org)||(
      /qudrat|qudratv|tahsili|tahphys|tahchem|tahbio|pgat|pgatv/.test(viewId)?'المركز الوطني للقياس (Qiyas) · Saudi Arabia':
      /gmat/.test(viewId)?'GMAC™ Graduate Management Admission Council':
      /sat|ap/.test(viewId)?'College Board Advanced Testing Standards':
      /igcse|aslevel|a2level/.test(viewId)?'Cambridge Assessment International Education':
      /est/.test(viewId)?'Egyptian Scholastic Test (Academic Assessment Ltd.)':
      /act/.test(viewId)?'ACT, Inc. Assessment Standards':
      /ib/.test(viewId)?'International Baccalaureate Organization':'ClipSAT Examination Board'
    );
    var totalTimeStr=(spec&&spec.totalTime)||(Math.round(qs.length*1.5)+' min');
    var logoTag=(spec&&spec.logo)||examTitle;

    var html='<div class="full-exam-paper">';
    if(_revFull && _revFull.report && window.CSRenderRevisionBanner){
      html += window.CSRenderRevisionBanner(_revFull.report, _isIBFull);
    }

    // Action bar (Print + Help)
    html+='<div class="fep-actions-bar no-print">' +
      '<button type="button" class="btn primary small" onclick="window.tgPrint(this)" style="display:inline-flex;align-items:center;gap:6px">' +
        '<span>🖨</span> Print Full Examination (PDF)' +
      '</button>' +
      '<span style="font-size:.82rem;color:var(--muted)">Matches 100% real-paper format, cover sheet, reference tables &amp; bubble sheets</span>' +
    '</div>';

    // Official Cover Page
    html+='<div class="fep-cover-page">';
    html+='<div class="fep-official-bar">'+esc(examOrg)+'</div>';
    html+='<div class="fep-header">';
    html+='<div class="fep-logo-wrap" style="text-align:center;padding:10px 0 4px">' +
      '<img src="'+(document.getElementById('site-logo-img')||{src:'img/logo.png'}).src+'" class="fep-logo-img" alt="ClipSAT Logo" onerror="this.style.display=\'none\'">' +
    '</div>';
    html+='<div class="fep-top-bar"><span class="fep-exam-logo">'+esc(logoTag)+'</span><span class="fep-badge">Official Standard Practice Exam</span></div>';
    html+='<h1 class="fep-title">'+esc(examTitle)+'</h1>';

    html+='<div class="fep-total-bar">';
    html+='<div class="fep-total-item"><span class="fep-total-val">'+qs.length+'</span><span class="fep-total-lbl">Total Questions</span></div>';
    html+='<div class="fep-total-item"><span class="fep-total-val">'+esc(totalTimeStr)+'</span><span class="fep-total-lbl">Total Time</span></div>';
    if(totalMCQ>0) html+='<div class="fep-total-item"><span class="fep-total-val">'+totalMCQ+'</span><span class="fep-total-lbl">Multiple Choice</span></div>';
    if(totalFRQ>0) html+='<div class="fep-total-item"><span class="fep-total-val">'+totalFRQ+'</span><span class="fep-total-lbl">Free Response / SPR</span></div>';
    html+='</div>';

    html+='<div class="fep-meta-grid">';
    html+='<div class="fep-meta-cell"><span class="fep-mlabel">Candidate Name</span><span class="fep-mline"></span></div>';
    html+='<div class="fep-meta-cell"><span class="fep-mlabel">Date</span><span class="fep-mval">'+dateStr+'</span></div>';
    html+='<div class="fep-meta-cell"><span class="fep-mlabel">Centre / School Code</span><span class="fep-mline"></span></div>';
    html+='<div class="fep-meta-cell fep-score-cell"><span class="fep-mlabel">Score Obtained</span><span class="fep-score-box-big">____&nbsp;/&nbsp;'+qs.length+'</span></div>';
    html+='</div>';

    var instructions=(spec&&spec.instructions)||[
      'Write your name, centre number, and candidate details in the spaces at the top of this page.',
      'Answer all questions. Check that you have all pages of this examination.',
      'For multiple-choice questions, mark your answer clearly on the answer sheet provided.',
      'For free-response questions, show all necessary working clearly. Marks may be awarded for correct methodology.',
      'Give non-exact numerical answers correct to 3 significant figures unless a different degree of accuracy is specified.',
      'Check whether calculators are permitted or prohibited for each specific section.'
    ];
    html+='<div class="fep-instr-box"><strong>Instructions to Candidates</strong><ul class="fep-instr-list">';
    instructions.forEach(function(ins){ html+='<li>'+esc(ins)+'</li>'; });
    html+='</ul></div>';

    html+='<div class="fep-instr-box" style="margin-top:16px"><strong>Examination Structure &amp; Timing</strong>';
    html+='<table style="width:100%;border-collapse:collapse;font-family:var(--sans);font-size:.82rem;margin-top:8px">';
    html+='<tr style="background:#f0f4fc"><th style="padding:6px 10px;text-align:left;border:1px solid #c5cde8">Section / Module</th><th style="padding:6px 10px;text-align:left;border:1px solid #c5cde8">Time Allowed</th><th style="padding:6px 10px;text-align:center;border:1px solid #c5cde8">Questions</th><th style="padding:6px 10px;text-align:center;border:1px solid #c5cde8">Calculator</th></tr>';
    sections.forEach(function(sec, sIdx){
      var secQs = qs.filter(function(q){ return q._part === sIdx; });
      var qCount = secQs.length || sec.q || 0;
      var calcBool = sec.calc !== false;
      html+='<tr>' +
        '<td style="padding:6px 10px;border:1px solid #c5cde8"><strong>'+esc(sec.title)+'</strong>'+(sec.notes?'<br><small style="color:var(--muted)">'+esc(sec.notes)+'</small>':'')+'</td>' +
        '<td style="padding:6px 10px;border:1px solid #c5cde8;white-space:nowrap">'+esc(sec.time||'Standard')+'</td>' +
        '<td style="padding:6px 10px;border:1px solid #c5cde8;text-align:center">'+qCount+'</td>' +
        '<td style="padding:6px 10px;border:1px solid #c5cde8;text-align:center"><span class="fep-calc-badge '+(calcBool?'fep-calc-yes':'fep-calc-no')+'">'+(calcBool?'Permitted':'Prohibited')+'</span></td>' +
      '</tr>';
    });
    html+='</table></div>';
    html+='</div></div>'; // end fep-header, end fep-cover-page

    // Formula & Reference Sheet
    html+=examRefSheet(viewId);

    // Compliance HTML
    if(_assembly) html+=window.ClipSATAssembler.complianceHTML(_bp,_assembly);

    // Bubble sheet for MCQ
    if(totalMCQ>0){
      html+='<div class="fep-anssheet" style="page-break-before:always"><div class="fep-anssheet-title">Answer Sheet — Multiple Choice ('+totalMCQ+' questions)</div><div class="fep-bubbles" style="--fep-nopt:'+letters.length+'">';
      var bNum=0;
      qs.forEach(function(q){
        if(q.type==='frq'||q.isSPR) return;
        bNum++;
        html+='<div class="fep-bubble-row"><span class="fep-bnum">'+bNum+'</span>';
        letters.forEach(function(l){html+='<div class="fep-bubble">'+l+'</div>';});
        html+='</div>';
      });
      html+='</div></div>';
    }

    // Sections
    var qi=0;
    sections.forEach(function(sec,si){
      var secQs=qs.filter(function(q){ return q._part===si; });
      if(!secQs.length) return;
      var calcBool=sec.calc!==false;
      html+='<div class="fep-section" style="page-break-before:'+(si>0?'always':'auto')+'">';
      html+='<div class="fep-section-head">' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<span>'+esc(sec.title)+'</span>' +
          '<span class="fep-calc-badge '+(calcBool?'fep-calc-yes':'fep-calc-no')+'">'+(calcBool?'🧮 Calculator Permitted':'🚫 No Calculator')+'</span>' +
        '</div>' +
        (sec.time?'<span style="font-size:.85rem;color:var(--muted);font-weight:600">⏱ '+esc(sec.time)+'</span>':'') +
      '</div>';
      if(sec.notes) html+='<p style="font-size:.85rem;color:var(--muted);margin:0 0 16px;font-style:italic">'+esc(sec.notes)+'</p>';
      secQs.forEach(function(q,qsi){
        qi++;
        var itemAttrs=' data-idx="'+qi+'"';
        if(q.answer!=null) itemAttrs+=' data-answer="'+q.answer+'"';
        if(typeof q.numericAnswer==='number'&&isFinite(q.numericAnswer)){
          itemAttrs+=' data-numeric-answer="'+q.numericAnswer+'"';
          if(typeof q.tolerance==='number'&&isFinite(q.tolerance)) itemAttrs+=' data-tolerance="'+q.tolerance+'"';
        } else if(typeof q.answerExpr==='string'&&q.answerExpr.trim()){
          itemAttrs+=' data-answer-expr="'+esc(q.answerExpr.trim())+'"';
          if(Array.isArray(q.answerVars)&&q.answerVars.length) itemAttrs+=' data-answer-vars="'+esc(q.answerVars.join(','))+'"';
        }
        var isQC=!!(q.isQC||q.qc||(q.colA!=null&&q.colB!=null));
        var _loc2=window.CSItemLocale;
        var _locIsAr2=(_loc2&&_loc2.isAr())||viewId==='qudrat'||viewId==='tahsili'||viewId==='tahphys'||viewId==='tahchem'||viewId==='tahbio'||viewId==='pgat'||((viewId==='qudratv'||viewId==='pgatv'||viewId==='satrw'||viewId==='acter'||viewId==='estlw')&&_csVerbalAr(viewId));
        var _pStem=(_locIsAr2&&_loc2&&q.text_ar&&!_loc2.isBoilerplateAr(q.text_ar))?q.text_ar:String(q.text||q.q||q.question||'');
        var isAr=_locIsAr2||/[\u0600-\u06FF]/.test(_pStem+String(q.colA||''));

        html+='<div class="fep-item aiq"'+itemAttrs+'>';
        html+='<div class="fep-item-head">';
        html+='<span class="fep-inum">'+qi+'</span>';
        html+='<span class="fep-domain-tag">'+esc(q.domain||'')+'</span>';
        if(q.marks||q.mark) html+='<span class="fep-mark-badge">['+(q.marks||q.mark)+' '+((q.marks||q.mark)===1?'mark':'marks')+']</span>';
        if(q.isSPR||(viewId==='sat'&&q.type==='frq')) html+='<span class="fep-spr-badge">Student-Produced Response</span>';
        if((('_verified' in q)||q._fromBank)&&window.ClipSATVerifyAI) html+=window.ClipSATVerifyAI.badgeHTML(q);
        html+='</div>';

        var _pFig = q.figure || q.fig || q.table || (q.svg ? {type:'svg', svg:q.svg} : null);
        if(_pFig){
          var pfig = '';
          if(typeof _pFig === 'string') pfig = _pFig;
          else pfig = (typeof window._renderFig === 'function' ? window._renderFig(_pFig) : '') || (typeof renderMathFigure === 'function' ? renderMathFigure(_pFig) : '');
          if(!pfig && (_pFig.type === 'table' || Array.isArray(_pFig.headers) || Array.isArray(_pFig.rows)) && !(Array.isArray(_pFig.data) || Array.isArray(_pFig.values) || Array.isArray(_pFig.cells) || _pFig.type === 'two_way_table' || _pFig.type === 'twoWayTable' || (Array.isArray(_pFig.rows) && _pFig.rows[0] && typeof _pFig.rows[0] === 'object' && !Array.isArray(_pFig.rows[0])))){
            pfig = '<table class="exam-table"><thead><tr>'+
              (Array.isArray(_pFig.headers)?_pFig.headers:[]).map(function(h){return h?'<th>'+_maths(String(h))+'</th>':'<th><span class="sr-only">Row label</span></th>';}).join('')+'</tr></thead><tbody>'+
              (Array.isArray(_pFig.rows)?_pFig.rows:(Array.isArray(_pFig.data)?_pFig.data:[])).map(function(row){return '<tr>'+(Array.isArray(row)?row.map(function(c){return '<td>'+_maths(String(c!=null?c:''))+'</td>';}).join(''):'<td>'+_maths(String(row))+'</td>')+'</tr>';}).join('')+
              '</tbody></table>';
          }
          if(pfig) html+='<div class="mfig fep-figure">'+pfig+'</div>';
        }

        html+='<div class="fep-qbody aiq-text">'+_maths(_pStem)+'</div>';

        // Quantitative Comparison Card
        if(isQC){
          html+='<div class="fep-qc-card">';
          if(q.stem&&q.stem!==q.text) html+='<div class="fep-qc-stem">'+_maths(q.stem)+'</div>';
          html+='<div class="fep-qc-cols">';
          html+='<div class="fep-qc-col"><span class="fep-qc-label">'+(isAr?'العمود الأول (القيمة الأولى)':'Column A')+'</span><div class="fep-qc-val">'+_maths(String(q.colA||''))+'</div></div>';
          html+='<div class="fep-qc-col"><span class="fep-qc-label">'+(isAr?'العمود الثاني (القيمة الثانية)':'Column B')+'</span><div class="fep-qc-val">'+_maths(String(q.colB||''))+'</div></div>';
          html+='</div></div>';
        }

        var chs=(isAr&&_loc2?_loc2.choices(q):null)||q.choices;
        if(isQC&&(!chs||!chs.length)){
          chs=isAr?[
            'القيمة في العمود الأول أكبر (أ)',
            'القيمة في العمود الثاني أكبر (ب)',
            'القيمتان متساويتان (ج)',
            'المعطيات غير كافية للمقارنة (د)'
          ]:[
            'The quantity in Column A is greater',
            'The quantity in Column B is greater',
            'The two quantities are equal',
            'The relationship cannot be determined from the information given'
          ];
        }

        if(q.type!=='frq'&&chs){
          html+='<div class="fep-choices aiq-choices">';
          chs.forEach(function(ch,ci){
            var letter=letters[ci]||String.fromCharCode(65+ci);
            var s=_autoMath(ch);
            html+='<div class="fep-choice aiq-choice" data-idx="'+ci+'" onclick="aiqSelect(this,'+qi+','+ci+')">';
            html+='<span class="fep-cletter aiq-cletter">'+letter+'</span>';
            html+='<span class="fep-ctext">'+_maths(s)+'</span></div>';
          });
          html+='</div>';
        } else if(id==='tahphys'){
      cards=[
        {title:'الحركة والقوى والجاذبية',content:'معادلات الحركة: \\(v = v_0 + at\\) · \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\) · \\(v^2 = v_0^2 + 2a\\Delta x\\)<br>نيوتن الثاني والوزن: \\(F_{\\text{net}} = ma\\) · \\(F_g = mg\\) (\\(g \\approx 10\\text{ m/s}^2\\))'},
        {title:'الشغل والطاقة والزخم',content:'الشغل والقدرة: \\(W = Fd\\cos\\theta\\) · \\(P = \\frac{W}{t} = Fv\\)<br>الطاقة الميكانيكية: \\(KE = \\frac{1}{2}mv^2\\) · \\(PE = mgh\\) · الزخم: \\(p = mv\\)'},
        {title:'الحرارة والموائع والبصريات',content:'الضغط والطفو: \\(P = \\frac{F}{A} = \\rho g h\\) · السرعة الموجية: \\(v = f\\lambda\\) · \\(T = \\frac{1}{f}\\)<br>المرايا والعدسات: \\(\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}\\)'},
        {title:'الكهرباء والمغناطيسية والحديثة',content:'كولوم وأوم: \\(F = k\\frac{q_1 q_2}{r^2}\\) · \\(V = IR\\) · \\(P = IV = I^2R\\)<br>الفوتون ونصف العمر: \\(E = hf\\) · \\(N = N_0(\\frac{1}{2})^{t/t_{1/2}}\\)'}
      ];
    } else if(id==='tahchem'){
      cards=[
        {title:'الذرة والتدرج والروابط',content:'الكتلة والعدد الذري: \\(A = Z + N\\) · التهجين والأشكال: \\(sp^3\\ (109.5^\\circ),\\ sp^2\\ (120^\\circ),\\ sp\\ (180^\\circ)\\)<br>نصف القطر يزداد لأسفل ويقل لليمين؛ الكهروسالبية بعكسه.'},
        {title:'الحسابات الكيميائية والغازات',content:'عدد المولات: \\(n = \\frac{m}{M}\\) · \\(N = n N_A\\) · المولارية: \\(M = \\frac{n}{V_{\\text{L}}}\\), \\(M_1V_1=M_2V_2\\)<br>قانون الغاز المثالي: \\(PV = nRT\\) · \\(\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}\\)'},
        {title:'الحرارة والاتزان والأحماض',content:'المحتوى الحراري وتلقائية التفاعل: \\(q = m c \\Delta T\\) · \\(\\Delta G = \\Delta H - T\\Delta S\\)<br>الرقم الهيدروجيني: \\(\\text{pH} = -\\log[\\text{H}^+]\\) · \\(\\text{pH} + \\text{pOH} = 14\\)'},
        {title:'الأكسدة والعضوية',content:'جهد الخلية: \\(E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}\\)<br>ألكان \\(\\text{C}_n\\text{H}_{2n+2}\\) · ألكين \\(\\text{C}_n\\text{H}_{2n}\\) · ألكاين \\(\\text{C}_n\\text{H}_{2n-2}\\)'}
      ];
    } else if(id==='tahbio'){
      cards=[
        {title:'الخلية والطاقة الخلوية',content:'العضيات: الميتوكوندريا لإنتاج \\(\\text{ATP}\\)، البلاستيدة للبناء الضوئي، الرايبوسومات لتصنيع البروتين.<br>معادلة التنفس الخلوي: \\(\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{ATP}\\)'},
        {title:'الانقسام والوراثة الجزيئية',content:'المتساوي ينتج خليتين ثنائيتي المجموعة (\\(2n\\))؛ المنصف ينتج 4 أمشاج (\\(n\\)).<br>القاعدة المتممة في \\(\\text{DNA}\\): \\(\\text{A}=\\text{T},\\ \\text{G}\\equiv\\text{C}\\)، وفي \\(\\text{RNA}\\) يحل اليوراسيل \\(\\text{U}\\) محل \\(\\text{T}\\).'},
        {title:'التصنيف والنبات والحيوان',content:'التراتب التصنيفي: فوق مملكة ← مملكة ← شعبة ← طائفة ← رتبة ← فصيلة ← جنس ← نوع.<br>الخشب ينقل الماء والأملاح لأعلى؛ اللحاء ينقل السكريات المصنّعة لجميع الأجزاء.'},
        {title:'أجهزة الإنسان والبيئة',content:'فصائل الدم: \\(\\text{O}^-\\) معطٍ عام، \\(\\text{AB}^+\\) مستقبل عام · النواقل العصبية والمناعة الفطرية والمكتسبة.<br>انتقال الطاقة البيئي: قاعدة \\(10\\%\\) من المنتج إلى المستهلكات.'}
      ];
    } else {
          html+='<div class="fep-work-space aiq-workspace" contenteditable="true" spellcheck="false">';
          html+='<div style="font-size:.8rem;color:var(--muted);margin-bottom:6px;font-style:italic">Show your working here…</div>';
          for(var li=0;li<6;li++) html+='<div class="fep-ws-line"></div>';
          html+='</div>';
          if(q.isSPR||(viewId==='sat'&&q.type==='frq')){
            html+='<div class="fep-spr-note">Enter your answer below. Write exact integers, terminating decimals, or fractions (e.g. 7/4).</div>';
          }
          if(typeof q.numericAnswer==='number'&&isFinite(q.numericAnswer)){
            html+='<div class="aiq-frq-check">'
              + '<input type="text" inputmode="decimal" class="aiq-frq-input" placeholder="Your final answer" aria-label="Your final answer" onkeydown="if(event.key===\'Enter\'){event.preventDefault();aiqCheckFRQ(this,'+qi+');}">'
              + '<button class="aiq-frq-btn" onclick="aiqCheckFRQ(this,'+qi+')">Check answer</button>'
              + '<span class="aiq-frq-feedback"></span>'
              + '</div>';
          } else if(q.answerExpr){
            html+='<div class="aiq-frq-check">'
              + '<input type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" class="aiq-frq-input" placeholder="Your final expression, e.g. 2x+2" aria-label="Your final expression" onkeydown="if(event.key===\'Enter\'){event.preventDefault();aiqCheckFRQSymbolic(this,'+qi+');}">'
              + '<button class="aiq-frq-btn" onclick="aiqCheckFRQSymbolic(this,'+qi+')">Check answer</button>'
              + '<span class="aiq-frq-feedback"></span>'
              + '</div>';
          }
        }
        html+='</div>';
      });
      html+='</div>';
    });

    // Answer key & Solutions
    html+='<div class="fep-key-section"><div style="font-weight:700;font-size:1rem;color:var(--indigo,#1e3a6e);padding:14px 18px;border-bottom:1px solid var(--line);cursor:pointer;display:flex;justify-content:space-between;align-items:center" onclick="this.nextElementSibling.classList.toggle(\'open\')">Official Worked Solutions &amp; Marking Scheme <span>▸</span></div>';
    html+='<div style="display:none" class="fep-key-grid open">';
    qs.forEach(function(q,qi2){
      var _lSol=(window.CSItemLocale&&window.CSItemLocale.isAr())?window.CSItemLocale.sol(q):(q.sol||'');
      if(_lSol){
        var markTxt = (q.marks||q.mark)?' ['+(q.marks||q.mark)+' marks]':'';
        html+='<div class="fep-sol-block"><strong>Q'+(qi2+1)+(q.type!=='frq'&&q.answer!=null?' ['+letters[q.answer||0]+']':' [FRQ]')+markTxt+' — '+esc(q.domain||'')+'</strong><div>'+_maths(_lSol)+'</div></div>';
      }
    });
    html+='</div></div>';
    html+='</div>';

    out.innerHTML=html;
    if(window.MathJax&&MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(function(){});
    out.scrollIntoView({behavior:'smooth',block:'start'});
    document.dispatchEvent(new CustomEvent('clipsat:quiz-ready',{detail:{source:'genFullExam-ai',title:examName,trackId:viewId,minutes:totalTimeStr,questions:_csCaptureQ,outEl:out}}));
  }).catch(function(err){
    out.innerHTML='<p style="color:#dc2626">Error: '+esc(err.message)+'<br><button class="btn ghost" onclick="window.openCloudAuthModal&&window.openCloudAuthModal()" style="margin-top:10px">☁️ Sign In / Account</button></p>';
  });
};


window.CSAITest={genTest:aiGenTest, genFullExam:aiGenFullExam};
})();
