/* ═══════════════════════════════════════════════════════════════════════════
   16b-syllabus-maps.js — Static Exam Track Syllabus Maps (window.SM)
   Deferred into study-hub-extras.js right before its consumer (16-enhancement-features.js)
   to keep public/js/engine.js compact (< 350 KB raw, < 115 KB gzip).
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  "use strict";
  if (!window.SM || typeof window.SM.register !== "function") return;
/* ── Register all exam track syllabus maps ── */
  (function(){
    var R=window.SM.register.bind(window.SM);

    R({viewId:'sat', name:'Digital SAT Math', topics:[
      {id:'sat-algebra',   label:'Algebra',                    tags:['linear','inequality','system','slope'],        examWeight:35, chapterId:'sat-linear'},
      {id:'sat-advanced',  label:'Advanced Math',              tags:['quadratic','polynomial','rational','radical'],  examWeight:35, chapterId:'sat-quad'},
      {id:'sat-problem',   label:'Problem-Solving & Data',     tags:['ratio','percent','statistics','data'],          examWeight:15, chapterId:'sat-data'},
      {id:'sat-geometry',  label:'Geometry & Trigonometry',    tags:['circle','triangle','trig','geometry'],          examWeight:15, chapterId:'sat-geo'}
    ]});

    R({viewId:'est', name:'EST I Math', topics:[
      {id:'est-number',    label:'Number & Operations',        tags:['number','integer','fraction'],                  examWeight:20, chapterId:'est-about'},
      {id:'est-algebra',   label:'Algebra',                    tags:['linear','quadratic','equation'],                examWeight:30, chapterId:'est-algebra'},
      {id:'est-functions', label:'Functions',                  tags:['function','domain','range','composite'],        examWeight:25, chapterId:'est-functions'},
      {id:'est-geometry',  label:'Geometry & Measurement',     tags:['geometry','area','volume','trig'],              examWeight:25, chapterId:'est-geometry'}
    ]});

    R({viewId:'act', name:'ACT Math', topics:[
      {id:'act-prepre',    label:'Preparing for HS Math',      tags:['number','fraction','integer'],                  examWeight:20, chapterId:'act-numbers'},
      {id:'act-essential', label:'Essential Skills',           tags:['ratio','percent','proportion'],                  examWeight:15, chapterId:'act-about'},
      {id:'act-algebra',   label:'Algebra',                    tags:['linear','quadratic','polynomial'],              examWeight:15, chapterId:'act-algebra'},
      {id:'act-functions', label:'Functions',                  tags:['function','exponential','logarithm'],           examWeight:15, chapterId:'act-functions'},
      {id:'act-geometry',  label:'Geometry',                   tags:['geometry','circle','triangle'],                 examWeight:20, chapterId:'act-planegeo'},
      {id:'act-stats',     label:'Statistics & Probability',   tags:['statistics','probability','data'],              examWeight:15, chapterId:'act-stats'}
    ]});

    R({viewId:'igcse', name:'Cambridge IGCSE 0580', topics:[
      {id:'igcse-number',  label:'Number',                     tags:['number','fraction','percentage','ratio'],       examWeight:30, chapterId:'ig-number'},
      {id:'igcse-algebra', label:'Algebra & Graphs',           tags:['algebra','quadratic','function','graph'],       examWeight:30, chapterId:'ig-algebra'},
      {id:'igcse-geometry',label:'Geometry',                   tags:['geometry','circle','angle','construction'],     examWeight:20, chapterId:'ig-geometry'},
      {id:'igcse-stats',   label:'Statistics & Probability',   tags:['statistics','probability','data'],              examWeight:20, chapterId:'ig-stats'}
    ]});

    R({viewId:'igcsebio', name:'Cambridge IGCSE Biology (0610)', topics:[
      {id:'igb-cells', label:'Cells & Osmosis', tags:['cell','osmosis'], examWeight:25, chapterId:'igb-cells'},
      {id:'igb-enzymes', label:'Molecules & Enzymes', tags:['enzyme','food-test'], examWeight:25, chapterId:'igb-enzymes'},
      {id:'igb-circ', label:'Circulation & Gas', tags:['heart','alveoli'], examWeight:25, chapterId:'igb-circ'},
      {id:'igb-repro', label:'Genetics & Ecology', tags:['dna','ecology'], examWeight:25, chapterId:'igb-repro'}
    ]});

    R({viewId:'asbio', name:'Cambridge AS Biology (9700)', topics:[
      {id:'asb-cells', label:'TEM & Biomolecules', tags:['tem','glucose'], examWeight:25, chapterId:'asb-cells'},
      {id:'asb-enzymes', label:'Enzymes & Membranes', tags:['km','water-potential'], examWeight:25, chapterId:'asb-enzymes'},
      {id:'asb-mitosis', label:'Mitosis & DNA', tags:['mitosis','dna'], examWeight:25, chapterId:'asb-mitosis'},
      {id:'asb-mammals', label:'Transport & Immunity', tags:['bohr','immunity'], examWeight:25, chapterId:'asb-mammals'}
    ]});

    R({viewId:'a2bio', name:'Cambridge A2 Biology (9700)', topics:[
      {id:'a2b-resp', label:'Respiration & Photo', tags:['rq','calvin'], examWeight:25, chapterId:'a2b-resp'},
      {id:'a2b-homeo', label:'Kidney & Synapses', tags:['nephron','synapse'], examWeight:25, chapterId:'a2b-homeo'},
      {id:'a2b-inherit', label:'Genetics & HWE', tags:['chi-square','hwe'], examWeight:25, chapterId:'a2b-inherit'},
      {id:'a2b-biotech', label:'Biodiversity & CRISPR', tags:['simpson','crispr'], examWeight:25, chapterId:'a2b-biotech'}
    ]});

    R({viewId:'aqao', name:'GCE AQA O/GCSE & OxfordAQA Math (8300 · 9260 · 9233)', topics:[
      {id:'aqao-u1', label:'Number, Surds & Bounds', tags:['surds','bounds'], examWeight:13, chapterId:'aqao-u1'},
      {id:'aqao-u2', label:'Algebra, Quadratics & Proof', tags:['algebra','quadratics'], examWeight:15, chapterId:'aqao-u2'},
      {id:'aqao-u3', label:'Ratio, Proportion & Rates', tags:['ratio','proportion'], examWeight:12, chapterId:'aqao-u3'},
      {id:'aqao-u4', label:'Functions, Sequences & Graphs', tags:['functions','sequences'], examWeight:13, chapterId:'aqao-u4'},
      {id:'aqao-u5', label:'Geometry, Circles & Mensuration', tags:['circles','mensuration'], examWeight:13, chapterId:'aqao-u5'},
      {id:'aqao-u6', label:'Trig, Bearings & Vectors', tags:['trigonometry','vectors'], examWeight:12, chapterId:'aqao-u6'},
      {id:'aqao-u7', label:'Matrices & Intro Calculus', tags:['matrices','calculus'], examWeight:10, chapterId:'aqao-u7'},
      {id:'aqao-u8', label:'Probability & Stats Diagrams', tags:['probability','histograms'], examWeight:12, chapterId:'aqao-u8'}
    ]});

    R({viewId:'aqaas', name:'GCE AQA AS & OxfordAQA AS Math (7356 · 9660 · 9760)', topics:[
      {id:'aqaas-u1', label:'Proof, Algebra & Quadratics', tags:['proof','quadratics'], examWeight:12, chapterId:'aqaas-u1'},
      {id:'aqaas-u2', label:'Polynomials & Graphs', tags:['polynomials','transformations'], examWeight:12, chapterId:'aqaas-u2'},
      {id:'aqaas-u3', label:'Coordinate Geometry & Circles', tags:['circles','lines'], examWeight:12, chapterId:'aqaas-u3'},
      {id:'aqaas-u4', label:'Binomial & Series', tags:['binomial','series'], examWeight:12, chapterId:'aqaas-u4'},
      {id:'aqaas-u5', label:'Trigonometry & Radians', tags:['trigonometry','radians'], examWeight:13, chapterId:'aqaas-u5'},
      {id:'aqaas-u6', label:'Exponentials & Logarithms', tags:['exponentials','logs'], examWeight:12, chapterId:'aqaas-u6'},
      {id:'aqaas-u7', label:'AS Calculus', tags:['differentiation','integration'], examWeight:14, chapterId:'aqaas-u7'},
      {id:'aqaas-u8', label:'AS Stats & Mechanics', tags:['statistics','mechanics'], examWeight:13, chapterId:'aqaas-u8'}
    ]});

    R({viewId:'aqaa2', name:'GCE AQA A2 & OxfordAQA A2 Math (7357 · 9660 · 9760)', topics:[
      {id:'aqaa2-u1', label:'Proof, Partial Fractions & Functions', tags:['partial-fractions','modulus'], examWeight:12, chapterId:'aqaa2-u1'},
      {id:'aqaa2-u2', label:'Parametrics & Series', tags:['parametric','binomial'], examWeight:12, chapterId:'aqaa2-u2'},
      {id:'aqaa2-u3', label:'Advanced Trigonometry', tags:['harmonic','identities'], examWeight:12, chapterId:'aqaa2-u3'},
      {id:'aqaa2-u4', label:'Advanced Differentiation', tags:['implicit','chain-rule'], examWeight:13, chapterId:'aqaa2-u4'},
      {id:'aqaa2-u5', label:'Advanced Integration & ODEs', tags:['integration','odes'], examWeight:14, chapterId:'aqaa2-u5'},
      {id:'aqaa2-u6', label:'2D & 3D Vectors', tags:['vectors','3d'], examWeight:11, chapterId:'aqaa2-u6'},
      {id:'aqaa2-u7', label:'A2 Probability & Inference', tags:['normal','hypothesis'], examWeight:13, chapterId:'aqaa2-u7'},
      {id:'aqaa2-u8', label:'A2 Mechanics & Dynamics', tags:['projectiles','moments'], examWeight:13, chapterId:'aqaa2-u8'}
    ]});

    R({viewId:'aslevel', name:'Cambridge AS Level 9709', topics:[
      {id:'as-pure1',      label:'Pure Mathematics 1',         tags:['functions','coordinate','sequence','trig','calculus'],  examWeight:40, chapterId:'as-algebra'},
      {id:'as-mech',       label:'Mechanics',                  tags:['forces','kinematics','newton','energy'],               examWeight:30, chapterId:'as-mechanics'},
      {id:'as-stats',      label:'Statistics',                 tags:['probability','distribution','binomial','normal'],      examWeight:30, chapterId:'as-stats'}
    ]});

    R({viewId:'a2level', name:'Cambridge A2 Level 9709', topics:[
      {id:'a2-pure3',      label:'Pure Mathematics 3',         tags:['complex','differential','integration','vector'],       examWeight:40, chapterId:'a2l-functions'},
      {id:'a2-mech',       label:'Mechanics',                  tags:['circular','momentum','rigid'],                         examWeight:30, chapterId:'a2l-mechanics'},
      {id:'a2-stats',      label:'Statistics',                 tags:['poisson','hypothesis','chi','regression'],             examWeight:30, chapterId:'a2l-poisson'}
    ]});

    R({viewId:'ibsl', name:'IB DP Mathematics SL (AA & AI)', topics:[
      {id:'ibsl-t1',       label:'Topic 1: Number & Algebra',          tags:['sequences','binomial','logarithm','amortization','proof'],      examWeight:14, chapterId:'ibsl-t1'},
      {id:'ibsl-t2',       label:'Topic 2: Functions',                 tags:['function','inverse','exponential','quadratic','modelling'],     examWeight:16, chapterId:'ibsl-t2'},
      {id:'ibsl-t3',       label:'Topic 3: Geometry & Trigonometry',   tags:['circle','trig','sine-rule','cosine-rule','voronoi'],            examWeight:16, chapterId:'ibsl-t3'},
      {id:'ibsl-t4',       label:'Topic 4: Statistics & Probability',  tags:['statistics','normal','binomial','regression','conditional'],    examWeight:18, chapterId:'ibsl-t4'},
      {id:'ibsl-t5',       label:'Topic 5: Calculus',                  tags:['derivative','integral','kinematics','optimization','trapezoid'],examWeight:18, chapterId:'ibsl-t5'},
      {id:'ibsl-ai',       label:'AI SL Extensions (Voronoi, Chi-Sq & t-Test)', tags:['voronoi','chi-squared','t-test','spearman'],          examWeight:9,  chapterId:'ibsl-ai'},
      {id:'ibsl-aa',       label:'AA SL Analytical Proofs, Exact Trig & Kinematics', tags:['binomial','proof','exact-trig','kinematics'],    examWeight:9,  chapterId:'ibsl-aa'}
    ]});

    R({viewId:'ibhl', name:'IB DP Mathematics HL (AA & AI)', topics:[
      {id:'ibhl-t1',       label:'Topic 1: Number & Algebra (Complex & Matrices)', tags:['complex','induction','de-moivre','matrix','eigenvalue'], examWeight:15, chapterId:'ibhl-t1'},
      {id:'ibhl-t2',       label:'Topic 2: Functions (Polynomials & Rational)',    tags:['rational','odd-even','transformation','vieta','modulus'],examWeight:13, chapterId:'ibhl-t2'},
      {id:'ibhl-t3',       label:'Topic 3: Geometry, Trig & 3D Vectors',           tags:['vector3d','planes','cross-product','trig-identities'],  examWeight:15, chapterId:'ibhl-t3'},
      {id:'ibhl-t4',       label:'Topic 4: Statistics & Probability Distributions',tags:['bayes','continuous-rv','poisson','chi-squared'],        examWeight:15, chapterId:'ibhl-t4'},
      {id:'ibhl-t5',       label:'Topic 5: HL Calculus & Differential Equations',  tags:['limits','differential-equations','maclaurin','euler'],  examWeight:22, chapterId:'ibhl-t5'},
      {id:'ibhl-aa',       label:'AA HL Deep Dive (Proofs, Series & ODEs)',        tags:['induction','maclaurin','integrating-factor'],           examWeight:10, chapterId:'ibhl-aa'},
      {id:'ibhl-aihl',     label:'AI HL Extensions (Graph Theory, Phase Portraits & Markov)', tags:['graph-theory','markov','coupled-ode','phase-portrait'], examWeight:10, chapterId:'ibhl-aihl'}
    ]});

    R({viewId:'appc', name:'AP Precalculus', topics:[
      {id:'appc-u1',       label:'Polynomial & Rational Functions',  tags:['polynomial','rational','rate-of-change'],        examWeight:18, chapterId:'appc-u1'},
      {id:'appc-u1b',      label:'Rational Asymptotes & Polynomial Inequalities', tags:['asymptote','end-behavior','inequality'], examWeight:14, chapterId:'appc-u1b'},
      {id:'appc-u2',       label:'Exponential & Logarithmic',        tags:['exponential','logarithm','half-life'],           examWeight:16, chapterId:'appc-u2'},
      {id:'appc-u2b',      label:'Logarithmic Modeling & Semi-Log Linearization', tags:['semi-log','residual','logistic'],   examWeight:12, chapterId:'appc-u2b'},
      {id:'appc-u3',       label:'Trigonometric & Polar',            tags:['sinusoidal','polar','trig'],                     examWeight:16, chapterId:'appc-u3'},
      {id:'appc-u3b',      label:'Polar Roses, Limacons & Complex Polar Form', tags:['polar-graph','de-moivre','complex'],   examWeight:12, chapterId:'appc-u3b'},
      {id:'appc-u4',       label:'Functions Involving Parameters',   tags:['parametric','vector','implicit'],                examWeight:12, chapterId:'appc-u4'}
    ]});

    R({viewId:'apstats', name:'AP Statistics', topics:[
      {id:'aps-explore',   label:'Exploring One- & Two-Variable Data', tags:['distribution','summary','graph'],              examWeight:16, chapterId:'aps-u1'},
      {id:'aps-collect',   label:'Collecting Data (Sampling & Design)', tags:['sampling','experiment','bias'],               examWeight:12, chapterId:'aps-u2'},
      {id:'aps-prob',      label:'Probability & Random Variables',   tags:['probability','normal','binomial','geometric'],   examWeight:16, chapterId:'aps-u3'},
      {id:'aps-inference', label:'Sampling Distributions & CI',      tags:['confidence','sampling-distribution','clt'],      examWeight:14, chapterId:'aps-u4'},
      {id:'aps-u5',        label:'Inference for Categorical Data (Proportions)', tags:['z-test','proportion','p-value'],     examWeight:14, chapterId:'aps-u5'},
      {id:'aps-u6',        label:'Inference for Quantitative Data (Means)', tags:['t-test','paired','degrees-of-freedom'],   examWeight:14, chapterId:'aps-u6'},
      {id:'aps-u7',        label:'Chi-Square Tests & Inference for Slopes', tags:['chi-square','slope-inference','gof'],     examWeight:14, chapterId:'aps-u7'}
    ]});

    R({viewId:'apchem', name:'AP Chemistry', topics:[
      {id:'apchem-u1', label:'Atomic Structure & Properties', tags:['pes','moles'], examWeight:8, chapterId:'apchem-u1'},
      {id:'apchem-u2', label:'Compound Structure & Properties', tags:['vsepr','bonding'], examWeight:8, chapterId:'apchem-u2'},
      {id:'apchem-u3', label:'IMFs, Gases & Solutions', tags:['imf','gas'], examWeight:20, chapterId:'apchem-u3'},
      {id:'apchem-u4', label:'Chemical Reactions & Stoich', tags:['stoich','redox'], examWeight:8, chapterId:'apchem-u4'},
      {id:'apchem-u5', label:'Chemical Kinetics', tags:['rate','order'], examWeight:8, chapterId:'apchem-u5'},
      {id:'apchem-u6', label:'Thermochemistry', tags:['enthalpy','hess'], examWeight:8, chapterId:'apchem-u6'},
      {id:'apchem-u7', label:'Chemical Equilibrium', tags:['keq','ksp'], examWeight:8, chapterId:'apchem-u7'},
      {id:'apchem-u8', label:'Acids, Bases & Buffers', tags:['ph','titration'], examWeight:14, chapterId:'apchem-u8'},
      {id:'apchem-u9', label:'Thermodynamics & Electrochem', tags:['gibbs','nernst'], examWeight:18, chapterId:'apchem-u9'}
    ]});
    R({viewId:'apbio', name:'AP Biology', topics:[
      {id:'apbio-u1', label:'Chemistry of Life', tags:['water','macromolecules'], examWeight:10, chapterId:'apbio-u1'},
      {id:'apbio-u2', label:'Cell Structure & Osmosis', tags:['water-potential','membrane'], examWeight:12, chapterId:'apbio-u2'},
      {id:'apbio-u3', label:'Cellular Energetics', tags:['enzyme','atp'], examWeight:14, chapterId:'apbio-u3'},
      {id:'apbio-u4', label:'Cell Comm & Cell Cycle', tags:['signaling','mitosis'], examWeight:12, chapterId:'apbio-u4'},
      {id:'apbio-u5', label:'Heredity & Chi-Square', tags:['meiosis','chi-square'], examWeight:10, chapterId:'apbio-u5'},
      {id:'apbio-u6', label:'Gene Expression & Operons', tags:['dna','operon'], examWeight:14, chapterId:'apbio-u6'},
      {id:'apbio-u7', label:'Natural Selection & HWE', tags:['evolution','hwe'], examWeight:16, chapterId:'apbio-u7'},
      {id:'apbio-u8', label:'Ecology & Populations', tags:['logistic','trophic'], examWeight:12, chapterId:'apbio-u8'}
    ]});
    R({viewId:'apush', name:'AP U.S. History', topics:[
      {id:'apush-u1', label:'Period 1 (1491–1607): Indigenous Americas & Contact', tags:['columbian-exchange','encomienda'], examWeight:5, chapterId:'apush-u1'},
      {id:'apush-u2', label:'Period 2 (1607–1754): Colonial Societies', tags:['mercantilism','great-awakening'], examWeight:7, chapterId:'apush-u2'},
      {id:'apush-u3', label:'Period 3 (1754–1800): Revolution & Constitution', tags:['constitution','federalism'], examWeight:12, chapterId:'apush-u3'},
      {id:'apush-u4', label:'Period 4 (1800–1848): Democracy, Market & Reform', tags:['market-revolution','jacksonian'], examWeight:13, chapterId:'apush-u4'},
      {id:'apush-u5', label:'Period 5 (1844–1877): Civil War & Reconstruction', tags:['civil-war','reconstruction'], examWeight:13, chapterId:'apush-u5'},
      {id:'apush-u6', label:'Period 6 (1865–1898): Gilded Age & Industrialization', tags:['gilded-age','populism'], examWeight:13, chapterId:'apush-u6'},
      {id:'apush-u7', label:'Period 7 (1890–1945): Progressivism, New Deal & World Wars', tags:['progressivism','new-deal','wwii'], examWeight:15, chapterId:'apush-u7'},
      {id:'apush-u8', label:'Period 8 (1945–1980): Cold War & Civil Rights', tags:['cold-war','civil-rights'], examWeight:15, chapterId:'apush-u8'},
      {id:'apush-u9', label:'Period 9 (1980–Present): Conservative Shift & Globalization', tags:['reaganomics','globalization'], examWeight:7, chapterId:'apush-u9'}
    ]});
    R({viewId:'apphys1', name:'AP Physics 1', topics:[
      {id:'apphys1-u1', label:'Kinematics', tags:['projectile','motion'], examWeight:12, chapterId:'apphys1-u1'},
      {id:'apphys1-u2', label:'Force & Translational Dynamics', tags:['newton','friction'], examWeight:20, chapterId:'apphys1-u2'},
      {id:'apphys1-u3', label:'Work, Energy & Power', tags:['work','energy'], examWeight:20, chapterId:'apphys1-u3'},
      {id:'apphys1-u4', label:'Linear Momentum', tags:['impulse','collision'], examWeight:12, chapterId:'apphys1-u4'},
      {id:'apphys1-u5', label:'Torque & Rotational Dynamics', tags:['torque','inertia'], examWeight:12, chapterId:'apphys1-u5'},
      {id:'apphys1-u6', label:'Rotational Energy & Momentum', tags:['rolling','ang-mom'], examWeight:8, chapterId:'apphys1-u6'},
      {id:'apphys1-u7', label:'Oscillations (SHM)', tags:['shm','pendulum'], examWeight:6, chapterId:'apphys1-u7'},
      {id:'apphys1-u8', label:'Fluids (Unit 8)', tags:['buoyancy','bernoulli'], examWeight:10, chapterId:'apphys1-u8'}
    ]});
    R({viewId:'apphys2', name:'AP Physics 2', topics:[
      {id:'apphys2-u1', label:'Thermodynamics (Unit 9)', tags:['pv','carnot'], examWeight:16, chapterId:'apphys2-u1'},
      {id:'apphys2-u2', label:'Electrostatics (Unit 10)', tags:['coulomb','capacitor'], examWeight:16, chapterId:'apphys2-u2'},
      {id:'apphys2-u3', label:'DC & RC Circuits (Unit 11)', tags:['kirchhoff','rc'], examWeight:16, chapterId:'apphys2-u3'},
      {id:'apphys2-u4', label:'Magnetism & EM Induction', tags:['lorentz','faraday'], examWeight:14, chapterId:'apphys2-u4'},
      {id:'apphys2-u5', label:'Geometric Optics (Unit 13)', tags:['lens','mirror'], examWeight:12, chapterId:'apphys2-u5'},
      {id:'apphys2-u6', label:'Waves & Physical Optics', tags:['interference','snell'], examWeight:12, chapterId:'apphys2-u6'},
      {id:'apphys2-u7', label:'Modern Physics (Unit 15)', tags:['photoelectric','nuclear'], examWeight:10, chapterId:'apphys2-u7'},
      {id:'apphys2-u8', label:'Experimental Linearization', tags:['lab','slope'], examWeight:4, chapterId:'apphys2-u8'}
    ]});
    R({viewId:'apphyscm', name:'AP Physics C: Mechanics', topics:[
      {id:'apphyscm-u1', label:'Calculus Kinematics', tags:['derivative','integral'], examWeight:14, chapterId:'apphyscm-u1'},
      {id:'apphyscm-u2', label:'Dynamics & Drag ODEs', tags:['drag','ode'], examWeight:20, chapterId:'apphyscm-u2'},
      {id:'apphyscm-u3', label:'Work & Potential Wells', tags:['work','potential'], examWeight:16, chapterId:'apphyscm-u3'},
      {id:'apphyscm-u4', label:'Momentum & Continuous CM', tags:['cm','impulse'], examWeight:12, chapterId:'apphyscm-u4'},
      {id:'apphyscm-u5', label:'Torque & Rotational Inertia', tags:['inertia','parallel-axis'], examWeight:12, chapterId:'apphyscm-u5'},
      {id:'apphyscm-u6', label:'Rolling & Angular Momentum', tags:['rolling','ang-mom'], examWeight:10, chapterId:'apphyscm-u6'},
      {id:'apphyscm-u7', label:'SHM & Physical Pendulums', tags:['shm','pendulum'], examWeight:8, chapterId:'apphyscm-u7'},
      {id:'apphyscm-u8', label:'Gravitation & Shell Theorem', tags:['kepler','orbit'], examWeight:8, chapterId:'apphyscm-u8'}
    ]});
    R({viewId:'apphyscem', name:'AP Physics C: E&M', topics:[
      {id:'apphyscem-u1', label:'Charge Integration & E-Field', tags:['coulomb','rod'], examWeight:14, chapterId:'apphyscem-u1'},
      {id:'apphyscem-u2', label:'Gauss Law & Symmetry', tags:['gauss','flux'], examWeight:14, chapterId:'apphyscem-u2'},
      {id:'apphyscem-u3', label:'Electric Potential & Conductors', tags:['potential','gradient'], examWeight:12, chapterId:'apphyscem-u3'},
      {id:'apphyscem-u4', label:'Capacitors & Dielectrics', tags:['capacitor','dielectric'], examWeight:12, chapterId:'apphyscem-u4'},
      {id:'apphyscem-u5', label:'DC & RC Differential Equations', tags:['rc','kirchhoff'], examWeight:14, chapterId:'apphyscem-u5'},
      {id:'apphyscem-u6', label:'Biot-Savart & Ampere Law', tags:['ampere','magnetic'], examWeight:14, chapterId:'apphyscem-u6'},
      {id:'apphyscem-u7', label:'Faraday Induction & RL ODEs', tags:['faraday','rl'], examWeight:12, chapterId:'apphyscem-u7'},
      {id:'apphyscem-u8', label:'LC Oscillations & Maxwell', tags:['lc','maxwell'], examWeight:8, chapterId:'apphyscem-u8'}
    ]});

    R({viewId:'qudrat', name:'Qudrat (GAT — قدرات كمي · ClipSAT Practice Weights; Official ETEC: 40% Arith · 24% Geo · 23% Alg · 13% Data)', topics:[
      {id:'qud-arithmetic', label:'Arithmetic & Number Sense',         tags:['number','fraction','divisibility','lcm'],        examWeight:14, chapterId:'qud-arithmetic'},
      {id:'qud-ratio',      label:'Ratios, Proportions & Percentages', tags:['ratio','percent','zakat','discount'],            examWeight:12, chapterId:'qud-ratio'},
      {id:'qud-algebra',    label:'Algebra, Exponents & Radicals',     tags:['equation','inequality','exponent','radical'],    examWeight:14, chapterId:'qud-algebra'},
      {id:'qud-geometry',   label:'Geometry & Shaded Regions',         tags:['geometry','shaded','circle','triangle','area'],  examWeight:18, chapterId:'qud-geometry'},
      {id:'qud-word',       label:'Word Problems, Motion & Work',      tags:['motion','speed','work','age','mixture'],         examWeight:12, chapterId:'qud-word'},
      {id:'qud-compare',    label:'Quantitative Comparison (المقارنات)', tags:['comparison','compare','quantity'],              examWeight:12, chapterId:'qud-compare'},
      {id:'qud-patterns',   label:'Sequences, Clock Angles & Cycles',  tags:['pattern','sequence','clock','calendar'],         examWeight:6,  chapterId:'qud-patterns'},
      {id:'qud-data',       label:'Statistics, Pie/Bar Charts & Prob', tags:['statistics','probability','pie','bar','mean'],   examWeight:6,  chapterId:'qud-data'},
      {id:'qud-strategy',   label:'High-Speed Qiyas Shortcuts',        tags:['shortcut','backsolve','plug-in','mental'],       examWeight:6,  chapterId:'qud-about'}
    ]});

    R({viewId:'tahsili', name:'Tahsili (SAAT — تحصيلي رياضيات)', topics:[
      {id:'tah-logic',      label:'Y1: Logic, Reasoning & Proof',      tags:['logic','contrapositive','polygon','similarity'], examWeight:8,  chapterId:'tah-about'},
      {id:'tah-algebra',    label:'Y2: Matrices, Determinants & Complex', tags:['matrix','determinant','cramer','complex'],    examWeight:12, chapterId:'tah-algebra'},
      {id:'tah-functions',  label:'Y2/Y3: Polynomial, Rational & Inverse', tags:['polynomial','rational','asymptote','domain'],examWeight:10, chapterId:'tah-functions'},
      {id:'tah-sequences',  label:'Y2: Sequences, Series & Binomial',  tags:['arithmetic','geometric','infinite','binomial'],  examWeight:8,  chapterId:'tah-sequences'},
      {id:'tah-trig',       label:'Y2/Y3: Trigonometry & Identities',  tags:['trig','sine-law','cosine-law','double-angle'],   examWeight:10, chapterId:'tah-trig'},
      {id:'tah-geometry',   label:'Y1/Y3: Conic Sections, Vectors & Polar', tags:['conic','ellipse','hyperbola','vector','polar'],examWeight:14, chapterId:'tah-geometry'},
      {id:'tah-explog',     label:'Y3: Exponential & Logarithmic',     tags:['exponential','logarithm','change-of-base'],      examWeight:8,  chapterId:'tah-explog'},
      {id:'tah-calc1',      label:'Y3: Limits & Differential Calculus',tags:['limit','derivative','tangent','critical-point'], examWeight:12, chapterId:'tah-calc1'},
      {id:'tah-calc2',      label:'Y3: Integral Calculus & Area',      tags:['integral','antiderivative','area','ftc'],        examWeight:10, chapterId:'tah-calc2'},
      {id:'tah-stats',      label:'Y2/Y3: Probability & Normal Dist',  tags:['probability','conditional','binomial','normal'], examWeight:8,  chapterId:'tah-stats'}
    ]});

    R({viewId:'precalc', name:'Precalculus', topics:[
      {id:'pc-functions',  label:'Functions',                  tags:['function','composition','inverse'],                    examWeight:25, chapterId:'pc-rational'},
      {id:'pc-trig',       label:'Trigonometry',               tags:['trig','unit-circle','identities'],                    examWeight:30, chapterId:'pc-trig'},
      {id:'pc-advanced',   label:'Advanced Topics',            tags:['complex','polar','conics','vectors'],                  examWeight:45, chapterId:'pc-polar'}
    ]});

    R({viewId:'addmath', name:'Additional Mathematics', topics:[
      {id:'am-functions', label:'Functions & Quadratics', tags:['function','modulus','inverse','quadratic'], examWeight:25, chapterId:'am-functions-quadratics'},
      {id:'am-calc', label:'Calculus & Rates', tags:['differentiation','integration','rates','chain-rule'], examWeight:35, chapterId:'am-differentiation-rates'},
      {id:'am-trig', label:'Trigonometry & Circular Measure', tags:['radian','sector','trig','identity'], examWeight:20, chapterId:'am-trigonometry-circular'},
      {id:'am-vectors', label:'Vectors & Kinematics', tags:['vector','dot-product','kinematics','velocity'], examWeight:20, chapterId:'am-vectors-2d'}
    ]});

    R({viewId:'mathai', name:'Math for AI & Data Science', topics:[
      {id:'ai-vectors', label:'Vectors & Embeddings', tags:['vector','norm','embedding','cosine'], examWeight:25, chapterId:'ai-vectors-embeddings'},
      {id:'ai-matrices', label:'Matrices & Neural Layers', tags:['matrix','activation','relu','dense'], examWeight:25, chapterId:'ai-matrices-linear-layers'},
      {id:'ai-optimization', label:'Gradient Descent & Loss', tags:['gradient','loss','optimization','descent'], examWeight:25, chapterId:'ai-gradient-descent'},
      {id:'ai-probability', label:'Probability, Bayes & PCA', tags:['bayes','mle','regression','pca'], examWeight:25, chapterId:'ai-probability-bayes'}
    ]});

    R({viewId:'edexcel', name:'Pearson Edexcel IGCSE (4MA1 · 4XMA1 · 4MB1)', topics:[
      {id:'edx-foundation', label:'Foundation Core: Number, Ratio, Algebra, Geometry & Data', tags:['percentage','ratio','polygon','bearing','SOHCAHTOA'], examWeight:18, chapterId:'edx-foundation-core'},
      {id:'edx-number', label:'Number, Surds, Bounds & Set Theory', tags:['surds','bounds','sets','venn'], examWeight:14, chapterId:'edx-number-surds-sets'},
      {id:'edx-algebra', label:'Algebraic Fractions, Quadratics & Series', tags:['algebra','quadratic','functions','sequences'], examWeight:28, chapterId:'edx-algebra-quadratics'},
      {id:'edx-geometry', label:'Circle Theorems, 3D Trig & Vectors', tags:['circle','trigonometry','vectors','mensuration'], examWeight:22, chapterId:'edx-geometry-circles'},
      {id:'edx-calc-stats', label:'Differentiation, Kinematics & Histograms', tags:['differentiation','kinematics','histogram','probability'], examWeight:10, chapterId:'edx-calculus-kinematics'},
      {id:'edx-4mb1-matrices', label:'Matrices, Matrix Transformations & Factor Theorem (4MB1)', tags:['matrix','determinant','inverse','factor-theorem','4mb1'], examWeight:8, chapterId:'edx-matrices-factor-4mb1'}
    ]});

    R({viewId:'gaten', name:'English GAT & SAAT (Qiyas)', topics:[
      {id:'ge-gat-quant', label:'GAT Arithmetic Shortcuts, Ratios & Motion', tags:['arithmetic','ratios','work','motion'], examWeight:30, chapterId:'ge-arithmetic-shortcuts'},
      {id:'ge-gat-qc', label:'GAT Quantitative Comparisons & Data', tags:['comparison','geometry','statistics','counting'], examWeight:20, chapterId:'ge-quant-comparisons'},
      {id:'ge-saat-alg', label:'SAAT Logic, Matrices, Functions & Logs', tags:['matrices','complex','rational','logarithms'], examWeight:25, chapterId:'ge-saat-algebra-matrices'},
      {id:'ge-saat-calc', label:'SAAT Conics, Vectors & Calculus', tags:['conics','vectors','limits','derivatives','integrals'], examWeight:25, chapterId:'ge-saat-calculus'}
    ]});

    R({viewId:'olympiad', name:'Contest Math & Olympiad (NSMO & KAUST)', topics:[
      {id:'ol-alg-nt', label:'Olympiad Algebra, Vieta & Number Theory', tags:['vieta','inequalities','modular','diophantine'], examWeight:20, chapterId:'ol-algebraic-techniques'},
      {id:'ol-combo', label:'Bijective Counting, Recurrences & Probability', tags:['combinatorics','pigeonhole','recurrence','probability'], examWeight:15, chapterId:'ol-combinatorics-counting'},
      {id:'ol-geom', label:'Olympiad Circle Geometry, Ceva & Stewart', tags:['circles','power-of-point','ceva','stewart'], examWeight:15, chapterId:'ol-euclidean-circles'},
      {id:'ol-inv', label:'Invariants, Monovariants & Combinatorial Games', tags:['invariants','coloring','extremal','games'], examWeight:10, chapterId:'ol-invariants-extremal'},
      {id:'ol-nsmo', label:'NSMO of KSA (Mawhiba Stages 1–3 & IMO Pathway)', tags:['nsmo','mawhiba','lte','functional-equations'], examWeight:20, chapterId:'ol-nsmo-stage1-2'},
      {id:'ol-kaust', label:'KAUST Mathematics Competition (KMC & Academy)', tags:['kaust','kmc','roots-of-unity','relay','markov'], examWeight:20, chapterId:'ol-kaust-kmc-qualifier'}
    ]});

    R({viewId:'act2', name:'ACT Subject Test Math 1', topics:[
      {id:'act2-alg', label:'Algebra, Functions & Systems', tags:['algebra','quadratic','polynomial','system'], examWeight:40, chapterId:'act2-algebra'},
      {id:'act2-geo', label:'Plane, Coordinate & 3D Geometry', tags:['geometry','coordinate','circle','triangle'], examWeight:35, chapterId:'act2-planegeo'},
      {id:'act2-trig-stat', label:'Trigonometry, Statistics & Probability', tags:['trigonometry','statistics','probability'], examWeight:25, chapterId:'act2-trig'}
    ]});

    R({viewId:'gmat', name:'GMAT™ Focus Quantitative Reasoning', topics:[
      {id:'gmat-arith-pct', label:'Number Properties, Percents & Exponents', tags:['number-properties','percents','exponents','radicals'], examWeight:35, chapterId:'gmat-number-properties'},
      {id:'gmat-alg-ineq', label:'Linear & Quadratic Algebra, Inequalities & Absolute Value', tags:['algebra','inequalities','absolute-value'], examWeight:35, chapterId:'gmat-algebra-equations'},
      {id:'gmat-word-prob', label:'Word Problems, Functions, Counting & Probability', tags:['word-problems','rates','functions','combinatorics','probability'], examWeight:30, chapterId:'gmat-word-problems-sets'}
    ]});

    R({viewId:'gmatdi', name:'GMAT™ Focus Data Insights', topics:[
      {id:'gmatdi-ds', label:'Data Sufficiency (Algebra, Number Props & Word Problems)', tags:['data-sufficiency','algebra','number-properties','statistics'], examWeight:35, chapterId:'gmatdi-ds-algebra'},
      {id:'gmatdi-tab-gfx', label:'Table Analysis & Graphics Interpretation', tags:['table-analysis','graphics','charts'], examWeight:35, chapterId:'gmatdi-table-analysis'},
      {id:'gmatdi-tpa-msr', label:'Two-Part Analysis & Multi-Source Reasoning', tags:['two-part','msr','tradeoffs'], examWeight:30, chapterId:'gmatdi-two-part'}
    ]});

    R({viewId:'gmatvr', name:'GMAT™ Focus Verbal Reasoning', topics:[
      {id:'gmatvr-cr-core', label:'Critical Reasoning: Assumptions, Strengthen, Weaken & Evaluate', tags:['assumptions','strengthen','weaken','evaluate'], examWeight:45, chapterId:'gmatvr-cr-assumptions'},
      {id:'gmatvr-cr-logic', label:'Critical Reasoning: Structure, Boldface, Paradox & Flaws', tags:['boldface','paradox','flaws','inference'], examWeight:20, chapterId:'gmatvr-cr-paradox-flaws'},
      {id:'gmatvr-rc', label:'Reading Comprehension: Main Idea, Inference & Evidence', tags:['reading','main-idea','inference','structure'], examWeight:35, chapterId:'gmatvr-rc-main-purpose'}
    ]});

    R({viewId:'est2phys', name:'EST II Physics', topics:[
      {id:'est2phys-mech', label:'Mechanics, Dynamics & Energy', tags:['kinematics','dynamics','energy','momentum'], examWeight:38, chapterId:'est2phys-mechanics-kinematics'},
      {id:'est2phys-em-wv', label:'Waves, Optics, Electricity & Magnetism', tags:['waves','optics','circuits','magnetism'], examWeight:40, chapterId:'est2phys-electricity-circuits'},
      {id:'est2phys-th-md', label:'Thermal Fluids & Modern Physics', tags:['thermal','fluids','modern','nuclear'], examWeight:22, chapterId:'est2phys-thermal-fluids'}
    ]});

    R({viewId:'est2chem', name:'EST II Chemistry', topics:[
      {id:'est2chem-at-st', label:'Atomic Structure, Bonding, Stoichiometry & Gases', tags:['atomic','bonding','stoichiometry','gases'], examWeight:42, chapterId:'est2chem-atomic-periodic'},
      {id:'est2chem-eq-ac', label:'Thermochemistry, Kinetics & Acid-Base Equilibrium', tags:['thermochemistry','kinetics','equilibrium','acids'], examWeight:36, chapterId:'est2chem-equilibrium-acids-bases'},
      {id:'est2chem-rx-og', label:'Redox, Electrochemistry & Organic Chemistry', tags:['redox','electrochemistry','organic'], examWeight:22, chapterId:'est2chem-redox-electrochemistry'}
    ]});

    R({viewId:'est2bio', name:'EST II Biology', topics:[
      {id:'est2bio-cell-gn', label:'Cell Biochemistry, Energetics & Genetics', tags:['cells','enzymes','genetics','biotech'], examWeight:45, chapterId:'est2bio-cell-biochemistry'},
      {id:'est2bio-ev-ph', label:'Evolution, Physiology & Plant Systems', tags:['evolution','physiology','plants'], examWeight:35, chapterId:'est2bio-human-physiology'},
      {id:'est2bio-ecol', label:'Ecology, Population Dynamics & Behavior', tags:['ecology','populations','behavior'], examWeight:20, chapterId:'est2bio-ecology-behavior'}
    ]});

    R({viewId:'act2phys', name:'ACT 2 Physics', topics:[
      {id:'act2phys-mech', label:'Kinematics, Rotational Forces, Work & Waves', tags:['kinematics','rotational','energy','waves','optics'], examWeight:50, chapterId:'act2phys-kinematics-vectors'},
      {id:'act2phys-em-qm', label:'Electrostatics, Magnetism, Thermodynamics & Quantum', tags:['circuits','electromagnetism','thermodynamics','quantum'], examWeight:50, chapterId:'act2phys-electrostatics-dc'}
    ]});

    R({viewId:'act2chem', name:'ACT 2 Chemistry', topics:[
      {id:'act2chem-mat-rx', label:'Atomic Theory, Bonding, Stoichiometry & Solutions', tags:['matter','bonding','stoichiometry','gases'], examWeight:50, chapterId:'act2chem-matter-atomic-theory'},
      {id:'act2chem-eq-og', label:'Energetics, Equilibrium, Acid-Base Redox & Labs', tags:['kinetics','equilibrium','acids','organic','lab'], examWeight:50, chapterId:'act2chem-chemical-equilibrium'}
    ]});

    R({viewId:'act2bio', name:'ACT 2 Biology', topics:[
      {id:'act2bio-cell-gn', label:'Biochemistry, Respiration, Inheritance & Gene Expression', tags:['biochemistry','respiration','mendelian','dna'], examWeight:50, chapterId:'act2bio-biochemistry-cells'},
      {id:'act2bio-sys-ec', label:'Evolution, Organ Systems, Botany & Ecosystems', tags:['evolution','homeostasis','botany','ecosystems'], examWeight:50, chapterId:'act2bio-organ-systems-homeostasis'}
    ]});

    R({viewId:'pgat', name:'Post-Graduate Qudrat (PGAT · قدرات الجامعيين)', topics:[
      {id:'pgat-arith-alg', label:'Arithmetic, Ratios, Algebra & Mental Speed', tags:['arithmetic','ratios','work','motion','exponents','surds'], examWeight:25, chapterId:'pgat-arithmetic-ratios'},
      {id:'pgat-qc', label:'Graduate Quantitative Comparisons (المقارنات الكمية)', tags:['comparison','qc','inequalities','powers'], examWeight:28, chapterId:'pgat-quant-comparisons'},
      {id:'pgat-logic-seq', label:'Deductive Logic, Syllogisms, Sequences & Matrices', tags:['logic','syllogism','venn','sequences','matrices'], examWeight:27, chapterId:'pgat-logic-deduction'},
      {id:'pgat-spatial-data', label:'Spatial Geometry, Cube Nets & Data Analysis', tags:['spatial','cube-net','geometry','statistics','probability'], examWeight:20, chapterId:'pgat-geometry-spatial'}
    ]});

    R({viewId:'satrw', name:'Digital SAT Reading & Writing', topics:[
      {id:'satrw-craft', label:'Words in Context & Structure/Purpose', tags:['vocabulary','structure','cross-text'], examWeight:28, chapterId:'satrw-words-context'},
      {id:'satrw-info', label:'Central Ideas, Evidence & Inferences', tags:['central-idea','evidence','charts'], examWeight:26, chapterId:'satrw-central-ideas'},
      {id:'satrw-conv', label:'Standard English Conventions', tags:['boundaries','semicolons','verbs','modifiers'], examWeight:26, chapterId:'satrw-conventions-bounds'},
      {id:'satrw-expr', label:'Expression: Transitions & Synthesis', tags:['transitions','synthesis'], examWeight:20, chapterId:'satrw-rhetorical-trans'}
    ]});

    R({viewId:'step', name:'STEP — English Proficiency (Qiyas)', topics:[
      {id:'step-read', label:'Reading Comprehension (40%)', tags:['main-idea','details','vocab','referents','tables'], examWeight:40, chapterId:'step-reading-main'},
      {id:'step-gram', label:'Structure & Grammar (30%)', tags:['tenses','conditionals','passive','clauses','prepositions'], examWeight:30, chapterId:'step-grammar-verbs'},
      {id:'step-list', label:'Listening Comprehension (20%)', tags:['dialogues','idioms','announcements','lectures'], examWeight:20, chapterId:'step-listening-dialog'},
      {id:'step-comp', label:'Compositional Analysis (10%)', tags:['punctuation','error-id','transitions','unity'], examWeight:10, chapterId:'step-comp-analysis'}
    ]});

    R({viewId:'acter', name:'ACT English & Reading', topics:[
      {id:'acter-eng', label:'Sentence Structure, Punctuation & Style', tags:['clauses','commas','conciseness','organization'], examWeight:58, chapterId:'acter-sentence-struct'},
      {id:'acter-read', label:'Key Ideas, Craft, POV & Paired Texts', tags:['reading','tone','pov','paired-passages'], examWeight:42, chapterId:'acter-key-ideas'}
    ]});

    R({viewId:'estlw', name:'EST I Literacy (Reading & Writing)', topics:[
      {id:'estlw-lit1', label:'Literacy I: Reading, Coupled Evidence & Charts', tags:['reading','evidence','rhetoric','paired'], examWeight:54, chapterId:'estlw-reading-ideas'},
      {id:'estlw-lit2', label:'Literacy II: Expression, Concord & Punctuation', tags:['transitions','agreement','punctuation'], examWeight:46, chapterId:'estlw-writing-expression'}
    ]});

    R({viewId:'qudratv', name:'GAT Qudrat Verbal (القدرات اللفظي)', topics:[
      {id:'qudv-an-cp', label:'Verbal Analogies & Completion', tags:['analogies','completion'], examWeight:35, chapterId:'qudv-analogies'},
      {id:'qudv-cx-od', label:'Contextual Error & Odd-One-Out', tags:['contextual-error','odd-word'], examWeight:25, chapterId:'qudv-context-error'},
      {id:'qudv-rd', label:'Reading Comprehension Passages', tags:['reading'], examWeight:25, chapterId:'qudv-reading-comp'},
      {id:'qudv-ct-rv', label:'Hijri Centuries & Root Synthesis', tags:['centuries','review'], examWeight:15, chapterId:'qudv-centuries-dates'}
    ]});

    R({viewId:'pgatv', name:'PGAT Verbal & Critical (قدرات الجامعيين اللفظي)', topics:[
      {id:'pgatv-an-cp', label:'Graduate Analogies & Completion', tags:['analogies','completion'], examWeight:25, chapterId:'pgatv-analogies'},
      {id:'pgatv-cx-od', label:'Scholarly Context Error & Outliers', tags:['contextual-error','odd-word'], examWeight:20, chapterId:'pgatv-context-error'},
      {id:'pgatv-rd', label:'Deep Research Reading Comprehension', tags:['reading'], examWeight:25, chapterId:'pgatv-reading-comp'},
      {id:'pgatv-cr-dd', label:'Critical Reasoning & Deduction', tags:['critical-reasoning','deduction'], examWeight:30, chapterId:'pgatv-critical-arg'}
    ]});

    R({viewId:'tahphys', name:'SAAT Tahsili Physics (الفيزياء — التحصيلي)', topics:[
      {id:'tphy-mech', label:'Kinematics, Newton Laws & Energy', tags:['kinematics','forces','energy','momentum'], examWeight:40, chapterId:'tphy-kinematics'},
      {id:'tphy-th-wv', label:'Fluids, Thermo, Waves & Optics', tags:['thermo','optics','waves','sound'], examWeight:25, chapterId:'tphy-waves'},
      {id:'tphy-em-md', label:'Electrostatics, Circuits & Nuclear', tags:['electrostatics','circuits','nuclear','quantum'], examWeight:35, chapterId:'tphy-circuits'}
    ]});

    R({viewId:'tahchem', name:'SAAT Tahsili Chemistry (الكيمياء — التحصيلي)', topics:[
      {id:'tche-at-st', label:'Atomic Trends, Bonding & Stoichiometry', tags:['atomic','bonding','vsepr','mole'], examWeight:38, chapterId:'tche-atomic'},
      {id:'tche-gs-eq', label:'Gases, Solutions, Thermo & Equilibrium', tags:['gases','molarity','equilibrium','kinetics'], examWeight:30, chapterId:'tche-gases'},
      {id:'tche-ac-og', label:'Acids/pH, Redox Cells & Organic', tags:['acids','ph','redox','organic'], examWeight:32, chapterId:'tche-organic'}
    ]});

    R({viewId:'tahbio', name:'SAAT Tahsili Biology (الأحياء — التحصيلي)', topics:[
      {id:'tbio-cl-gn', label:'Cell Transport, Bioenergetics & Genetics', tags:['cells','osmosis','atp','dna'], examWeight:38, chapterId:'tbio-cells'},
      {id:'tbio-tx-pl', label:'Microbes Taxonomy, Plants & Zoology', tags:['taxonomy','viruses','plants','animals'], examWeight:32, chapterId:'tbio-microbes'},
      {id:'tbio-hm-ec', label:'Human Physiology, Immunity & Ecology', tags:['human','immunity','ecology','biomes'], examWeight:30, chapterId:'tbio-human'}
    ]});

    R({viewId:'act2l2', name:'ACT Subject Test Math 2', topics:[
      {id:'act2l2-alg', label:'Complex Numbers, Matrices & Sequences', tags:['complex','matrix','vector','sequence'], examWeight:30, chapterId:'act2l2-complex'},
      {id:'act2l2-fn-trig', label:'Advanced Functions, Trig & Polar', tags:['functions','trigonometry','polar','limits'], examWeight:35, chapterId:'act2l2-trig-polar'},
      {id:'act2l2-conic-stat', label:'Conic Sections, 3D Geometry & Statistics', tags:['conics','3d-geometry','probability','regression'], examWeight:35, chapterId:'act2l2-conics-3d-stats'}
    ]});

    R({viewId:'est2', name:'EST II Math Level 1', topics:[
      {id:'est2-alg', label:'Algebra & Functions', tags:['algebra','functions','polynomial','system'], examWeight:42, chapterId:'est2-algebra'},
      {id:'est2-geo', label:'Coordinate, Plane & Solid Geometry', tags:['geometry','coordinate','solid','trig'], examWeight:36, chapterId:'est2-geometry'},
      {id:'est2-stat', label:'Statistics, Counting & Probability', tags:['statistics','probability','counting'], examWeight:22, chapterId:'est2-stats'}
    ]});

    R({viewId:'est2l2', name:'EST II Math Level 2', topics:[
      {id:'est2l2-alg', label:'Complex Numbers, Sequences & Functions', tags:['complex','sequence','functions','matrix'], examWeight:38, chapterId:'est2l2-complex'},
      {id:'est2l2-calc-stat', label:'Limits, Probability & Normal Distribution', tags:['limits','calculus','probability','statistics'], examWeight:32, chapterId:'est2l2-intro-calculus'},
      {id:'est2l2-trig-conic', label:'Trigonometry, Polar & Conic Sections', tags:['trigonometry','polar','conics','vectors'], examWeight:30, chapterId:'est2l2-trig-polar-conics'}
    ]});

    R({viewId:'apab', name:'AP Calculus AB', topics:[
      {id:'apab-lim', label:'Limits & Continuity', tags:['limits','continuity','ivt'], examWeight:12, chapterId:'apab-u1'},
      {id:'apab-diff', label:'Differentiation & Applications', tags:['derivative','chain-rule','implicit','optimization','related-rates'], examWeight:43, chapterId:'apab-u2'},
      {id:'apab-int', label:'Integration, Differential Equations & Accumulation', tags:['integral','ftc','ode','area','volume'], examWeight:45, chapterId:'apab-u6'}
    ]});

    R({viewId:'apbc', name:'AP Calculus BC', topics:[
      {id:'apbc-int', label:'Advanced Integration & Logistic ODEs', tags:['ibp','partial-fractions','improper','logistic','euler'], examWeight:35, chapterId:'apbc-c1'},
      {id:'apbc-param', label:'Parametric, Polar & Vector Calculus', tags:['parametric','polar','vector','arc-length'], examWeight:30, chapterId:'apbc-c3'},
      {id:'apbc-series', label:'Infinite Sequences, Taylor & Maclaurin Series', tags:['series','convergence','taylor','maclaurin','lagrange'], examWeight:35, chapterId:'apbc-c6'}
    ]});

    R({viewId:'algebra', name:'Algebra I', topics:[
      {id:'alg1-lin', label:'Linear Equations, Inequalities & Systems', tags:['linear','inequality','system','slope'], examWeight:40, chapterId:'ag-linear'},
      {id:'alg1-quad', label:'Polynomials, Factoring & Quadratics', tags:['polynomial','factoring','quadratic','discriminant'], examWeight:35, chapterId:'ag-quadratics'},
      {id:'alg1-exp', label:'Exponents, Radicals & Data', tags:['exponent','radical','rational','statistics'], examWeight:25, chapterId:'ag-exponents'}
    ]});

    R({viewId:'geo', name:'Euclidean & Coordinate Geometry', topics:[
      {id:'geo-tri', label:'Congruence, Similarity & Right Triangles', tags:['triangle','congruence','similarity','pythagorean','trig'], examWeight:40, chapterId:'geo-triangles'},
      {id:'geo-circ', label:'Polygons, Circles & Arc/Sector Measure', tags:['polygon','circle','chord','tangent','sector'], examWeight:35, chapterId:'geo-circles'},
      {id:'geo-3d', label:'Coordinate Geometry, Transformations & 3D Solids', tags:['coordinate','transformation','volume','surface-area'], examWeight:25, chapterId:'geo-solids'}
    ]});

    R({viewId:'alg2', name:'Algebra II', topics:[
      {id:'alg2-poly', label:'Polynomial, Rational & Radical Functions', tags:['polynomial','rational','radical','complex'], examWeight:40, chapterId:'a2-polynomials'},
      {id:'alg2-exp', label:'Exponential, Logarithmic & Sequences', tags:['exponential','logarithm','sequence','series'], examWeight:30, chapterId:'a2-exponential'},
      {id:'alg2-trig', label:'Trigonometry, Conics, Matrices & Probability', tags:['trigonometry','conics','matrices','probability'], examWeight:30, chapterId:'a2-trig'}
    ]});

    R({viewId:'calculus', name:'University Calculus I–II', topics:[
      {id:'calc-diff', label:'Limits, Derivatives & Applications', tags:['limit','derivative','optimization','related-rates'], examWeight:35, chapterId:'ch-derivatives'},
      {id:'calc-int', label:'Definite/Indefinite Integrals & Applications', tags:['integral','ftc','volume','techniques'], examWeight:35, chapterId:'ch-integrals'},
      {id:'calc-series', label:'Infinite Series, Parametric/Polar & ODEs', tags:['series','taylor','parametric','polar','ode'], examWeight:30, chapterId:'ch-series'}
    ]});

    R({viewId:'linalg', name:'Linear Algebra', topics:[
      {id:'la-sys', label:'Vectors, Linear Systems, RREF & Matrices', tags:['vector','rref','matrix','inverse','determinant'], examWeight:35, chapterId:'la-systems'},
      {id:'la-sub', label:'Vector Spaces, Subspaces & Linear Transformations', tags:['subspace','basis','dimension','rank-nullity','transformation'], examWeight:30, chapterId:'la-vectorspaces'},
      {id:'la-eig', label:'Eigenvalues, Diagonalization, Orthogonality & SVD', tags:['eigenvalue','eigenvector','gram-schmidt','least-squares'], examWeight:35, chapterId:'la-eigen'}
    ]});

    R({viewId:'mvc', name:'Multivariable Calculus', topics:[
      {id:'mvc-diff', label:'Partial Derivatives, Gradients & Lagrange Multipliers', tags:['partial','gradient','directional','hessian','lagrange'], examWeight:35, chapterId:'mvc-partials'},
      {id:'mvc-mult', label:'Double & Triple Integrals (Polar, Cylindrical, Spherical)', tags:['double-integral','triple-integral','jacobian','spherical'], examWeight:30, chapterId:'mvc-double-integrals'},
      {id:'mvc-vec', label:'Vector Fields, Line/Surface Integrals, Green, Stokes & Divergence', tags:['line-integral','greens-theorem','stokes','divergence'], examWeight:35, chapterId:'mvc-surface-divergence-stokes'}
    ]});

    R({viewId:'odes', name:'Differential Equations', topics:[
      {id:'ode-1st', label:'First-Order Separable, Linear & Exact ODEs', tags:['separable','integrating-factor','exact','autonomous'], examWeight:25, chapterId:'ode-separable'},
      {id:'ode-2nd', label:'Second-Order Linear ODEs, Resonance & Variation of Parameters', tags:['characteristic','undetermined','variation-of-parameters','wronskian'], examWeight:30, chapterId:'ode-second-order'},
      {id:'ode-adv', label:'Laplace Transforms, Linear Systems, Series & Numerical ODEs', tags:['laplace','phase-plane','power-series','runge-kutta'], examWeight:45, chapterId:'ode-laplace-transforms'}
    ]});
  }());
})();
