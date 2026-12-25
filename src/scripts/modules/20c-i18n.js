(function(){window.i18n = (function(){
    var _strings = {
      en: {
        'nav.home':'Home','nav.glossary':'Glossary','glossary.title':'Bilingual Math Glossary','nav.formulas':'Formulas','formula.title':'Official Reference & Formula Sheets','formula.print':'Print','nav.mistakes':'Mistakes','nav.whats-new':"What's New?",
        'quiz.generate':'Generate Quiz','quiz.level':'Level','quiz.count':'Questions',
        'quiz.chapterQuiz':'Chapter Quiz',
        'quiz.mixed':'Mixed','quiz.easy':'Easy','quiz.medium':'Medium','quiz.hard':'Hard',
        'ix.head':'Interactive Practice','ix.badge.qc':'Quick Check','ix.badge.sr':'Worked Example','ix.badge.fn':'Explorer',
        'ix.tryAgain':'Try again','ix.correct':'✓ Correct! ','ix.incorrect':'✗ Not quite. ',
        'ix.sr.showFirst':'Show first step ▸','ix.sr.showNext':'Show next step ▸ ({n}/{m})','ix.sr.restart':'↺ Restart','ix.sr.showAll':'Reveal all steps','ix.sr.predictPrompt':'Think: what is the next step?',
        'ix.badge.mt':'Matching','ix.mt.allMatched':'All pairs matched!',
        'ix.badge.tf':'True / False','ix.tf.trueCorrect':'✓ True — ','ix.tf.falseCorrect':'✓ False — ','ix.tf.true':'True','ix.tf.false':'False',
        'ix.badge.sb':'Step Builder','ix.sb.hintPrefix':'Hint: ','ix.sb.checkAnswers':'Check Answers','ix.sb.showAnswers':'Show answers','ix.sb.allCorrect':'✓ All {n} steps correct!','ix.sb.someCorrect':'{ok}/{total} correct. Hints: ','ix.sb.stepN':'Step {n}: ',
        'ix.badge.num':'Numeric Entry','ix.num.check':'Check Answer','ix.num.showSol':'Show Solution','ix.num.hintPrefix':'Hint: ','ix.num.correct':'✓ Correct!','ix.num.incorrect':'✗ Incorrect. ','ix.num.close':'Almost! Check precision or rounding. ',
        'ix.badge.ord':'Order the Steps','ix.ord.check':'Check Order','ix.ord.allCorrect':'✓ Steps are in the correct sequence!','ix.ord.someCorrect':'{n} of {total} steps in the correct position.','ix.ord.showCorrect':'Show Correct Order','ix.ord.moveUp':'Move Up','ix.ord.moveDown':'Move Down',
        'ix.badge.cat':'Categorize','ix.cat.check':'Check Categories','ix.cat.allCorrect':'✓ All items correctly categorized!','ix.cat.someCorrect':'{n} of {total} items correctly placed.','ix.cat.showCorrect':'Show Correct Placement',
        'ix.mp.toggle':'Math Keyboard','ix.mp.hide':'Hide Keyboard',
        'ix.mp.tab123':'123 & Algebra','ix.mp.tabFunc':'Functions & Trig','ix.mp.tabSym':'Symbols & Calculus',
        'ix.mp.preview':'Math Preview:','ix.mp.previewEmpty':'Type or tap keys below',
        'ix.mp.check':'Check','ix.mp.clear':'Clear','ix.mp.backspace':'Backspace',
        'ix.mp.left':'Move left','ix.mp.right':'Move right','ix.mp.close':'Close keyboard',
        'ix.badge.gp':'Graph Plotter','ix.gp.check':'Check Points','ix.gp.clear':'Clear Points','ix.gp.showSol':'Show Target Points',
        'ix.gp.allCorrect':'✓ All key features accurately plotted!','ix.gp.someCorrect':'{n} of {total} features placed correctly.',
        'ix.gp.hint':'Tap or click on the grid to plot points. Click an existing point to remove it.',
        'ix.badge.se':'Spot the Error','ix.se.check':'Check Step','ix.se.showSol':'Reveal Flaw & Solution','ix.se.stepN':'Step {n}: ',
        'ix.se.noError':'✓ No Error: The solution is mathematically sound',
        'ix.se.correctFlaw':'✓ Correct! You spotted the flaw in Step {n}.',
        'ix.se.incorrect':'✗ Not quite. The selected step is valid. Check again!',
        'ix.se.whyPrompt':'Why is this step invalid?',
        'ix.badge.ms':'Examiner Mode','ix.ms.openRubric':'Open Official Mark Scheme & Rubric','ix.ms.hideRubric':'Hide Mark Scheme',
        'ix.ms.totalMarks':'Total: {n} marks','ix.ms.score':'Earned: {earned} / {total} marks ({pct}%)','ix.ms.grade':'Projected: {grade}',
        'ix.ms.examinerTip':'Examiner Report & Common Mistakes:',
        'mistake.empty':'No mistakes yet — keep it up.',
        'mistake.quiz-me':'Quiz Me On Mistakes','mistake.clear':'Clear All',
        'mistake.explain':'Explain this',
        'daily.goal-met':'Goal met!','daily.streak':'{n} day streak',
        'weak.heading':'Focus areas','weak.quiz-all':'Quiz me on mistakes',
        'teacher.on':'Teacher Mode ON','teacher.pdf':'PDF','teacher.word':'Word','teacher.off':'Off',
        'solution.show':'Show solution','solution.hide':'Hide solution',
        'fc.title':'Active Recall Deck','fc.btnText':'Cards','fc.scopeChapter':'Current Lesson',
        'fc.scopeAll':'All Lessons','fc.modeDue':'Due Only','fc.modePractice':'Practice All',
        'fc.due':'Due','fc.mastered':'Mastered','fc.cardOf':'Card {current} of {total}',
        'fc.flipHint':'Click or press Space to reveal','fc.flipBackHint':'Click to flip back',
        'fc.answerTag':'ANSWER / RECALL','fc.review':'Still Learning','fc.master':'Mastered',
        'fc.allCaughtUp':'All Caught Up!','fc.doneDesc':'You have reviewed all scheduled cards for this section.',
        'fc.practiceAll':'Study All Cards Anyway','fc.resetDeck':'Reset Deck Progress',
        'fc.emptyDeck':'Open a lesson to load its active recall flashcards.',
        'fc.filterAll':'All','fc.filterFormulas':'Formulas','fc.filterDefs':'Definitions',
        'fc.filterTheorems':'Theorems & Rules','fc.filterExamples':'Examples & Problems',
        'fc.filterStarred':'Starred','fc.filterCustom':'My Cards',
        'fc.reverseMode':'Reverse Q&A','fc.reverseModeTag':'REVERSE: RECALL CONCEPT',
        'fc.starCard':'Star card','fc.unstarCard':'Unstar card',
        'fc.addCardBtn':'Add Card','fc.addCardTitle':'Create Custom Flashcard',
        'fc.frontPlaceholder':'Front: Question, concept, or formula name...',
        'fc.backPlaceholder':'Back: Answer, equation, or detailed explanation...',
        'fc.tagSelect':'Category:','fc.tagFormula':'Formula','fc.tagDef':'Definition',
        'fc.tagThm':'Theorem / Rule','fc.tagCustom':'Custom',
        'fc.saveBtn':'Save Card','fc.cancelBtn':'Cancel','fc.deleteCustom':'Delete custom card',
        'fc.currentLessonOpt':'Current Lesson','fc.allLessonsOpt':'All Lessons in Track',
        'fc.starredOpt':'Starred Cards Only',
        'fc.textSizeToggle':'Toggle Text Size',
        /* Site chrome — Pillar 4 Scale-phase pilot (see below). Deliberately
           NOT extended to chapter prose/proofs/question banks: that's
           exam-critical mathematical content needing a subject-matter
           reviewer, not a bulk pass — matches the roadmap's "don't dilute
           the proof-and-explorer bar" rule. */
        'cookie.banner.text':'We use essential browser storage for your study progress and settings. With your consent, we also load cookies for non-personalized ads and analytics to keep ClipSAT’s core curriculum free forever.',
        'cookie.banner.privacyLink':'Privacy Policy',
        'cookie.banner.accept':'Accept All',
        'cookie.banner.essential':'Essential Only',
        'foot.cookieSettings':'Cookie Settings',
        'foot.tagline':'Comprehensive Math, Sciences & Language prep aligned with Saudi national exams (Qudrat, Tahsili) and international tracks (AP, Cambridge, IB, SAT, ACT, EST, GMAT) — by Mr. Mohamed Abdallah.',
        'search.placeholder':'Search {tracks} tracks · {questions} Qs…',
        'nav.progress':'Progress','nav.teacher':'Teacher','nav.support':'Support',
        'nav.calculator':'Calculator','nav.more':'More','nav.whiteboard':'Whiteboard',
        'nav.whats-new-label':"What's New",'nav.share-classroom':'Share to Classroom',
        'syllabus.reviewed':'Official Syllabus Verified',
        'syllabus.lastReview':'Last reviewed against official syllabus:',
        'syllabus.standardLink':'Standards & Rigor ↗',
        'diagnostic.btn':'Take Free Diagnostic Assessment',
        'diagnostic.title':'Diagnostic Assessment',
        'diagnostic.finish':'Submit Diagnostic',
        'diagnostic.results':'Diagnostic Results',
        'diagnostic.weakAreas':'Priority Focus Areas',
        'diagnostic.studyPath':'Recommended Study Path',
        'diagnostic.whatsappCta':'Discuss Plan on WhatsApp with Mr. Mohamed',
        'diagnostic.reviewSolutions':'Review Questions & Solutions',
        'hero.h1':'STEM &amp; Verbal you can <span class="q1">see</span> —<br>built for the <span class="q2">exam</span>.',
        'hero.lede':'ClipSAT turns Math, Sciences, English R&W & Qiyas Verbal into something you can watch move: {tracks} tracks, {chapters} chapters ({pages} EN & AR pages), {questions} verified questions, {activities} interactive activities, {worksheets} topic worksheets, {pdfs} printable PDFs & {exams} timed exam papers. Core curriculum free forever · Optional ClipSAT Plus (cloud sync & 200 daily AI Tutor credits).',
        'hero.cta-calc':'Find My Pathway <span class="arr">→</span>',
        'hero.cta-algebra':'Explore Tracks',
        'hero.fig-title':'Calculus preview · drag the point',
        'hero.chip-slope':'Slope:','hero.chip-area':'Area:',
        'hero.toggle-area':'Show area','hero.toggle-tan':'Show tangent',
        'hero.fig-hint':'Indigo tangent = the derivative · amber region = the integral',

        /* Home page — full-page translation (every band below the hero:
           Egypt promo, about-the-educator, results, testimonials, course
           catalog, both interactive explorers, "four ways in", the
           deep-content math sample, and resources). EN entries match the
           raw home.html verbatim, same convention as contact/privacy/terms/
           cookies above — _applyToDOM() always runs the swap, in either
           locale. Dynamically-generated JS strings inside the two
           explorers' "view as data" accessibility panels (derivDataDesc /
           riemannDataDesc, built from live slider values) are NOT covered
           here — same scope boundary as everywhere else on the site where a
           number-driven sentence is assembled in JS rather than static HTML. */
        'home.egypt.link-aria':'Visit ClipSAT for Egypt (opens in a new tab)',
        'home.egypt.flag-aria':'Egyptian flag',
        'home.egypt.for-egypt':'for Egypt',
        'home.egypt.eyebrow':'Sister site',
        'home.egypt.h2':"Studying Egypt's national curriculum?",
        'home.egypt.p':'ClipSAT for Egypt is a companion site built for students on Egypt\'s national math curriculum — the same read‑it, see‑it, practice‑it approach as ClipSAT, tailored to Egypt.',
        'home.egypt.cta':'Visit ClipSAT for Egypt',

        'home.about.eyebrow':'About the educator',
        'home.about.h2':"Taught by someone who's spent a career watching students get stuck in the exact same places.",
        'home.about.p1':'Mr. Mohamed Abdallah holds a <strong>B.Sc. in Mathematics &amp; Education</strong> from the Faculty of Education, Alexandria University, Egypt, and a <strong>Diploma in Math Education</strong> from the University of Maryland, Baltimore County (UMBC), USA, where he completed the Egyptian Mathematics and Science Teacher-Scholar Program. He is a Google Certified Educator and Microsoft Certified Innovator, holds a Saudi Teaching License in Mathematics with a 96% score, and in 2023 won Egypt\'s first Global Certificate in Mathematics competition for adults.',
        'home.about.p2':'In <strong>33+ years</strong> teaching mathematics — including as Head of Mathematics at Asia International School in Al Khobar and currently at Edugates International School in Jeddah — across Cambridge IGCSE/GCSE and AS/A-Level, the IB Diploma (SL/HL), AP Calculus AB/BC and AP Statistics, the Digital SAT and ACT, the EST II subject tests, and the Saudi national exams GAT Qudrat and SAAT Tahsili, he has led curriculum design, teacher mentoring, and data-driven intervention programs that raised student achievement by 15%.',
        'home.about.p3':'That breadth across curricula is the real asset: the algebra mistake that trips up a Digital SAT student is the same one that trips up an AP Calculus student a year later, and teaching every level at once makes those patterns hard to miss.',
        'home.about.p4':'ClipSAT grew directly out of that classroom experience. Every explorer on this site exists because a verbal explanation of "the tangent line\'s slope approaches the derivative" wasn\'t landing — but dragging a point and watching it happen always did. The same philosophy shapes every track: read the idea in plain language, watch it move, practice it until it\'s automatic, then keep a clean copy for review before the exam.',
        'home.about.stat-years':'Years teaching','home.about.stat-tracks':'Curriculum tracks',
        'home.about.stat-chapters':'Chapters ({pages} pages)','home.about.stat-questions':'Verified & CBT questions',
        'home.about.stat-explorers':'Topic worksheets','home.about.stat-activities':'Interactive activities',
        'home.about.stat-pdfs':'Printable PDFs & books','home.about.stat-exams':'Full-length exam papers',
        'home.about.credentials':'B.Sc. Mathematics &amp; Education, Alexandria University · Diploma in Math Education, UMBC (USA) · Google Certified Educator · Microsoft Certified Innovator. Curricula ClipSAT covers: IGCSE · Edexcel · Cambridge A-Level · IB (MYP/AA/AI) · AP · Digital SAT &amp; ACT · GMAT Focus · EST II · Qudrat (Quant &amp; Verbal), PGAT (Quant &amp; Verbal) &amp; Tahsili · Olympiad (NSMO &amp; KAUST) · university-track math (Linear Algebra, ODEs, Multivariable Calculus, Math for AI). <a href="https://wa.me/966597688647" target="_blank" rel="noopener">1:1 tutoring on WhatsApp →</a>',

        'home.results.eyebrow':'Real results',
        'home.results.h2':'Students who worked the material, not just watched it.',
        'home.results.p':"A sample of real outcomes from Mr. Mohamed's classroom, first names only.",
        'home.results.card1-label':'on the AP Exam',
        'home.results.card1-names':'Omar, Salma, Noor, Yasmeen, Mohamed, and more — perfect 5s on AP Calculus AB/BC.',
        'home.results.card2-label':'Cambridge Mathematics',
        'home.results.card2-names':'Nadine, Yousf, Nour, Haya, and more — A and A* grades across IGCSE, AS-Level, and A2-Level.',
        'home.results.card3-label':'on ACT Math',
        'home.results.card3-names':'Mohamed and Shereen — a perfect score on ACT Math.',

        'home.testi.eyebrow':'Testimonials','home.testi.h2':'What families say.',
        'home.testi.p1':'Mr. Mohamed Abdallah is an exceptional mathematics teacher who delivers outstanding results. Under his guidance, our students have achieved remarkable success: Omar, Salma, Noor, Yasmeen, Mohamed, and many more students scored a perfect 5 in AP Calculus AB/BC. Nadine, Yousf, Nour, Haya, and a long list of others earned A and A* grades in IGCSE Mathematics (AS and A2 levels). Mohamed and Shereen achieved an impressive 36 in ACT Math.',
        'home.testi.p2':"Mr. Mohamed's teaching style is clear, engaging, and highly effective. He breaks down complex topics like calculus, trigonometry, quadratics, and integrals into understandable concepts and provides excellent revision sheets, practice problems, and targeted exam strategies. His dedication and expertise helped our children not only master the material but also build confidence for top university placements.",
        'home.testi.p3':'We highly recommend Mr. Mohamed Abdallah for any student aiming for excellence in IGCSE, AP, or ACT mathematics. He is truly one of the best math tutors in Jeddah!',
        'home.testi.attr':'— Satisfied Parents & Students, Jeddah International Schools',
        'home.catalog.eyebrow':'Course catalog','home.catalog.h2':'Every track ClipSAT covers.',
        'home.catalog.p':'All {tracks} curriculum tracks ({chapters} chapters, {questions} verified questions, {activities} interactive activities, and {pdfs} printable PDFs) share the same structure — notes, visual explorers, CBT & adaptive practice, and printable worksheets.',
        'home.cat.calculus.ct':'MATH · DIFFERENTIAL & INTEGRAL','home.cat.calculus.h3':'Calculus',        'home.cat.calculus.p':'Limits, derivatives, integrals, and the Fundamental Theorem — with interactive tangent and area explorers.',
        'home.cat.algebra.ct':'MATH · FOUNDATIONS','home.cat.algebra.h3':'Algebra',
        'home.cat.algebra.p':'Linear equations, quadratics, exponents and polynomials — with live line and parabola explorers.',
        'home.cat.alg2.ct':'MATH · ALGEBRA II','home.cat.alg2.h3':'Algebra 2',
        'home.cat.alg2.p':'Functions, quadratics & complex numbers, polynomials, rationals, exp/log, radicals, series and conics — 11 chapters, 19 explorers, and 1,732 verified questions.',        'home.cat.geo.ct':'MATH · EUCLIDEAN GEOMETRY','home.cat.geo.h3':'Geometry',
        'home.cat.geo.p':'Proof and reasoning, parallel lines, triangles and congruence, similarity, right-triangle trigonometry, circles, and area & volume — 11 chapters, 14 explorers, and 1,831 verified questions.',        'home.cat.precalc.ct':'HIGH SCHOOL · PRECALCULUS','home.cat.precalc.h3':'Pre-Calculus',
        'home.cat.precalc.p':'Trigonometry, conic sections, vectors, polar & parametric coordinates, and limits — the essential bridge from Algebra 2 to Calculus.',
        'home.cat.linalg.ct':'UNIVERSITY · LINEAR ALGEBRA','home.cat.linalg.h3':'Linear Algebra',
        'home.cat.linalg.p':'Vectors, systems of equations, matrices, determinants, subspaces, eigenvalues, orthogonality and SVD — every theorem proved in full across eight chapters.',
        'home.cat.mvc.ct':'UNIVERSITY · MULTIVARIABLE CALCULUS','home.cat.mvc.h3':'Multivariable Calculus',
        'home.cat.mvc.p':'3D vectors, space curves, partial derivatives, gradients, Lagrange multipliers, multiple integrals and vector calculus (Green, Stokes, Divergence) — eight complete chapters.',
        'home.cat.odes.ct':'UNIVERSITY · DIFFERENTIAL EQUATIONS','home.cat.odes.h3':'Differential Equations',
        'home.cat.odes.p':'First-order and second-order ODEs, Laplace transforms, linear systems & phase portraits, power series and Fourier boundary value problems — nine rigorous chapters.',        'home.cat.mathai.ct':'STEM · AI & DATA SCIENCE','home.cat.mathai.h3':'Math for AI & Data Science',        'home.cat.mathai.p':"Vectors, embeddings, matrices, gradient descent, Bayes' theorem, distributions, regression and PCA — eight chapters with interactive cosine similarity and loss landscape explorers.",
        'home.cat.addmath.ct':'CAMBRIDGE & EDEXCEL · 0606 / 4PM1','home.cat.addmath.h3':'Additional Mathematics (0606 / 4PM1)',        'home.cat.addmath.p':'Functions, quadratics, polynomials, logs, circular measure, permutations, rates of change, kinematics and 2D vectors — eight chapters bridging IGCSE to A-Level & IB HL.',        'home.cat.edexcel.ct':'EDEXCEL · 4MA1 / 4XMA1 / 4MB1 / 4PM1','home.cat.edexcel.h3':'Pearson Edexcel IGCSE Math',
        'home.cat.edexcel.p':'All Edexcel IGCSE specifications: Linear 4MA1 (Foundation 1F/2F & Higher 1H/2H), Modular 4WM1/4WM2, Math B (4MB1 Matrices & Factor Theorem), and Further Pure 4PM1.',
        'home.cat.gaten.ct':'QIYAS · GAT & SAAT IN ENGLISH','home.cat.gaten.h3':'English GAT & SAAT',        'home.cat.gaten.p':'English-medium Quantitative Aptitude & Subject Achievement Test (Tahsili) for international school students in Saudi Arabia and the GCC applying to top STEM programs.',        'home.cat.olympiad.ct':'OLYMPIAD · NSMO OF KSA · KAUST KMC','home.cat.olympiad.h3':'Olympiad Math · NSMO & KAUST',        'home.cat.olympiad.p':'Full Olympiad curriculum with dedicated subsections for Saudi NSMO (Mawhiba Stages 1–3) and KAUST Mathematics Competition (KMC & Academy), alongside AMC 10/12, AIME, and IMO foundations.',        'home.cat.apab.ct':'COLLEGE BOARD · AP','home.cat.apab.h3':'AP Calculus AB',
        'home.cat.apab.p':'Units 1–8 at AP depth — limits through integrals, with exam-style multiple choice and free response.',
        'home.cat.apbc.ct':'COLLEGE BOARD · AP','home.cat.apbc.h3':'AP Calculus BC',
        'home.cat.apbc.p':'All of AB plus series, parametric and polar curves, and advanced integration techniques.',
        'home.cat.appc.ct':'AP · PRECALCULUS','home.cat.appc.h3':'AP Precalculus',
        'home.cat.appc.p':'College Board AP Precalculus: polynomial, rational, exponential, logarithmic, trigonometric, and sinusoidal functions — with full exam prep.',
        'home.cat.apstats.ct':'AP · STATISTICS','home.cat.apstats.h3':'AP Statistics',
        'home.cat.apstats.p':'Exploring data, sampling distributions, probability, inference — confidence intervals, hypothesis tests, regression — full College Board coverage.',
        'home.cat.apchem.ct':'AP · CHEMISTRY','home.cat.apchem.h3':'AP Chemistry',
        'home.cat.apchem.p':'9 College Board CED units: Atomic Structure & PES, Bonding, IMFs, Kinetics, Thermodynamics, Equilibrium, Buffers & Electrochemistry — 1,368 items + 72 FRQs.',
        'home.cat.apbio.ct':'AP · BIOLOGY','home.cat.apbio.h3':'AP Biology',
        'home.cat.apbio.p':'8 College Board CED units: Biochemistry, Water Potential, Enzymes, Cell Signaling, Chi-Square Heredity, Gene Expression, Hardy-Weinberg & Ecology — 1,344 items + 64 FRQs.',
        'home.cat.apphys1.ct':'AP · PHYSICS 1','home.cat.apphys1.h3':'AP Physics 1 (Algebra-Based)',
        'home.cat.apphys1.p':'Revised 2025–2026 8-unit CED: Kinematics, Dynamics, Work-Energy, Momentum, Torque, Rolling, SHM & Unit 8 Fluids — 1,344 items + 64 FRQs.',
        'home.cat.apphys2.ct':'AP · PHYSICS 2','home.cat.apphys2.h3':'AP Physics 2 (Algebra-Based)',
        'home.cat.apphys2.p':'Revised 2025–2026 CED Units 9–15 + Lab Linearization: Thermodynamics, Electrostatics, RC Circuits, Induction, Geometric & Wave Optics, Modern Physics — 1,344 items.',
        'home.cat.apphyscm.ct':'AP · PHYSICS C: MECH','home.cat.apphyscm.h3':'AP Physics C: Mechanics',
        'home.cat.apphyscm.p':'Calculus-based Mechanics (2025–2026 CED): Differential Kinematics, Drag ODEs, Potential Wells, Continuous Center of Mass, Rotational Inertia, Physical Pendulums & Orbits — 1,344 items.',
        'home.cat.apphyscem.ct':'AP · PHYSICS C: E&M','home.cat.apphyscem.h3':'AP Physics C: Electricity & Magnetism',
        'home.cat.apphyscem.p':'Calculus-based E&M (2025–2026 CED): Continuous Charge Integration, Gauss’s Law, Conductors & Dielectrics, RC/RL/LC ODEs, Biot-Savart, Ampère & Maxwell’s Equations — 1,344 items.',
        'home.cat.apush.ct':'AP · U.S. HISTORY','home.cat.apush.h3':'AP U.S. History (APUSH)',
        'home.cat.apush.p':'All 9 College Board CED Periods (1491–Present): Indigenous Americas, Revolution & Constitution, Civil War, Gilded Age, New Deal, Cold War & Globalization — 1,476 items + 72 SAQ/DBQ/LEQ FRQs.',
        'home.cat.igcse.ct':'CAMBRIDGE · IGCSE 0580','home.cat.igcse.h3':'IGCSE 0580',
        'home.cat.igcse.p':'Cambridge IGCSE Mathematics (0580) — Core and Extended across 10 chapters, 15 explorers, and a 1,511-question paper-style bank.',
        'home.cat.igcsebio.ct':'CAMBRIDGE ONLY · IGCSE 0610','home.cat.igcsebio.h3':'Cambridge IGCSE Biology (0610)','home.cat.igcsebio.p':'CAIE 0610 ONLY — 8 chapters, 4K scientific micrographs, 8 labs & 1,280 verified items.',
        'home.cat.asbio.ct':'CAMBRIDGE ONLY · AS 9700','home.cat.asbio.h3':'Cambridge AS Biology (9700)','home.cat.asbio.p':'CAIE 9700 AS ONLY (Topics 1–11): TEM cells, enzymes, membranes, DNA & immunity — 1,280 items.',
        'home.cat.a2bio.ct':'CAMBRIDGE ONLY · A2 9700','home.cat.a2bio.h3':'Cambridge A2 Biology (9700)','home.cat.a2bio.p':'CAIE 9700 A2 ONLY (Topics 12–19): respiration, kidney, synapses, HWE & CRISPR — 1,280 items.',
        'home.cat.aqao.ct':'AQA · 8300 · 9260 · 9233','home.cat.aqao.h3':'GCE AQA O-Level / GCSE Math','home.cat.aqao.p':'UK GCSE 8300 (P1 No-Calc, P2/P3 Calc) + OxfordAQA 9260 & revised 9233 — 8 ch, 9 labs, 1,440 items.',
        'home.cat.aqaas.ct':'AQA · 7356 · 9660 · 9760 AS','home.cat.aqaas.h3':'GCE AQA AS Level Math','home.cat.aqaas.p':'UK AQA AS 7356 + OxfordAQA 9660 & revised 9760 Units 1–3 — Pure, Mech & Stats, 1,440 items.',
        'home.cat.aqaa2.ct':'AQA · 7357 · 9660 · 9760 A2','home.cat.aqaa2.h3':'GCE AQA A2 Level Math','home.cat.aqaa2.p':'UK AQA A-level 7357 + OxfordAQA 9660 & revised 9760 Units 4–6 — 8 ch, 9 labs, 1,440 items.',
        'home.cat.aslevel.ct':'A.S. · CAMBRIDGE 9709 & EDEXCEL IAL','home.cat.aslevel.h3':'AS Level Math (P1, P2, M, S1)',
        'home.cat.aslevel.p':'Pure 1, Pure 2, Mechanics (WME01) & Statistics 1 (WST01) — 21 chapters and 3,205 verified questions.',
        'home.cat.a2level.ct':'AL2 · CAMBRIDGE 9709 & EDEXCEL IAL','home.cat.a2level.h3':'A2 Level Math (P3, P4, M, S2)',
        'home.cat.a2level.p':'Pure 3 & IAL P3/P4, Mechanics (M2) & Statistics 2 (WST02) — 17 chapters and 2,949 verified questions.',        'home.cat.ibsl.ct':'IB · MATHEMATICS SL','home.cat.ibsl.h3':'IB Math SL (AA/AI)',
        'home.cat.ibsl.p':'IB Mathematics Standard Level covering algebra, functions, trigonometry, statistics and calculus for both Analysis & Approaches and Applications & Interpretation.',        'home.cat.ibhl.ct':'IB · MATHEMATICS HL','home.cat.ibhl.h3':'IB Math HL (AA/AI)',
        'home.cat.ibhl.p':'IB Mathematics Higher Level — all SL topics plus complex numbers, proof, 3D vectors, advanced calculus, differential equations and (AI HL) matrices and graph theory.',
        'home.cat.sat.ct':'COLLEGE BOARD · DIGITAL SAT','home.cat.sat.h3':'Digital SAT Math',
        'home.cat.sat.p':'The four math domains with Desmos tactics — 11 chapters, 18 explorers, 3,700 questions (1,605 adaptive bank + 2,095 SAT Suite CBT items), and 6 printable practice books.',        'home.cat.act.ct':'ACT · MATHEMATICS','home.cat.act.h3':'ACT Math',
        'home.cat.act.p':'All 45 questions in 50 minutes of the enhanced ACT — pre-algebra through trigonometry across 9 chapters, 14 explorers, and 1,397 verified questions.',
        'home.cat.act2.ct':'ACT · SUBJECT TEST','home.cat.act2.h3':'ACT 2 Math Level 1',
        'home.cat.act2.p':'Deep-dive ACT practice — advanced algebra, functions, coordinate geometry and trigonometry with timed section strategy and full-length drills.',
        'home.cat.act2l2.ct':'ACT · SUBJECT TEST','home.cat.act2l2.h3':'ACT 2 Math Level 2',
        'home.cat.act2l2.p':'The advanced AIST Math 2 test — complex numbers, matrices and vectors, advanced functions, limits, and polar/trigonometric precalculus.',
        'home.cat.act2phys.ct':'ACT · SUBJECT TEST','home.cat.act2phys.h3':'ACT 2 Physics',
        'home.cat.act2phys.p':'ACT® International Subject Test Physics (Two 45-min Sessions · 76 Qs · 1–36 Scale · Calculator) — Kinematics, Rotational Forces, Waves, Optics, Circuits, Electromagnetism & Quantum.',
        'home.cat.act2chem.ct':'ACT · SUBJECT TEST','home.cat.act2chem.h3':'ACT 2 Chemistry',
        'home.cat.act2chem.p':'ACT® International Subject Test Chemistry (Two 45-min Sessions · 76 Qs · 1–36 Scale · Calculator & Periodic Table) — Atomic Theory, Bonding, Stoichiometry, Equilibrium, Acids/Redox & Lab.',
        'home.cat.act2bio.ct':'ACT · SUBJECT TEST','home.cat.act2bio.h3':'ACT 2 Biology',
        'home.cat.act2bio.p':'ACT® International Subject Test Biology (Two 45-min Sessions · 76 Qs · 1–36 Scale · No Calculator) — Biochemistry, Cellular Respiration, Mendelian Genetics, DNA, Organ Systems & Ecosystems.',
        'home.cat.gmat.ct':'GMAC · QUANTITATIVE REASONING','home.cat.gmat.h3':'GMAT™ Focus Quantitative Reasoning',
        'home.cat.gmat.p':'GMAT™ Focus Edition Quantitative Reasoning (21 Problem Solving Qs · 45 min · Strictly No Calculator · 60–90 Scale) — Arithmetic, Number Properties, Algebra, Inequalities, Exponents & Counting.',
        'home.cat.gmatdi.ct':'GMAC · DATA INSIGHTS','home.cat.gmatdi.h3':'GMAT™ Focus Data Insights',
        'home.cat.gmatdi.p':'GMAT™ Focus Edition Data Insights (20 Qs · 45 min · On-Screen Calculator · 60–90 Scale) — Data Sufficiency, Table Analysis, Graphics Interpretation, Two-Part Analysis & Multi-Source Reasoning.',
        'home.cat.gmatvr.ct':'GMAC · VERBAL REASONING','home.cat.gmatvr.h3':'GMAT™ Focus Verbal Reasoning',
        'home.cat.gmatvr.p':'GMAT™ Focus Edition Verbal Reasoning (23 CR/RC Qs · 45 min · No Sentence Correction · 60–90 Scale) — Assumptions, Strengthen/Weaken, Paradox/Flaws, Boldface Structure & Reading Inference.',
        'home.cat.est.ct':'EST I · EGYPT','home.cat.est.h3':'EST Math',
        'home.cat.est.p':'The Electronic Scholastic Test — algebra, functions, geometry and data analysis, for American Diploma students seeking Egyptian university admission.',
        'home.cat.est2.ct':'EST II · LEVEL 1','home.cat.est2.h3':'EST 2 Math Level 1',
        'home.cat.est2l2.ct':'EST II · LEVEL 2','home.cat.est2l2.h3':'EST 2 Math Level 2',
        'home.cat.est2l2.p':'The advanced EST II component — complex numbers, matrices and vectors, sequences and series, and an introduction to calculus.',
        'home.cat.est2.p':'Advanced EST — extended content covering trigonometry, sequences, logarithms and introductory calculus for the second-level paper.',
        'home.cat.est2phys.ct':'EST II · SUBJECT TEST','home.cat.est2phys.h3':'EST 2 Physics',
        'home.cat.est2phys.p':'EST II Physics Subject Test (60 Qs · 60 min · 200–800 Scale · Scientific Calculator) — Mechanics, Gravitation, Energy, Waves & Optics, Circuits, Induction, Thermal & Modern Physics.',
        'home.cat.est2chem.ct':'EST II · SUBJECT TEST','home.cat.est2chem.h3':'EST 2 Chemistry',
        'home.cat.est2chem.p':'EST II Chemistry Subject Test (60 Qs · 60 min · 200–800 Scale · Calc & Periodic Table) — Atomic Trends, Bonding, Stoichiometry, Gases, Kinetics, Equilibrium, Redox & Organic.',
        'home.cat.est2bio.ct':'EST II · SUBJECT TEST','home.cat.est2bio.h3':'EST 2 Biology',
        'home.cat.est2bio.p':'EST II Biology Subject Test (60 Qs · 60 min · 200–800 Scale · No Calculator) — Cell Biochemistry, Enzymes & Energetics, Inheritance, Biotech, Evolution, Human Physiology & Ecology.',
        'home.cat.satrw.ct':'SAT · READING & WRITING','home.cat.satrw.h3':'Digital SAT Reading & Writing',
        'home.cat.satrw.p':'Bluebook R&W (54 Qs · 64 min) — Words in Context, Craft, Info & Evidence Charts, Conventions & Transitions across 8 chapters & 1,280 items.',
        'home.cat.acter.ct':'ACT · ENGLISH & READING','home.cat.acter.h3':'ACT English & Reading',
        'home.cat.acter.p':'Enhanced ACT English (50 Qs · 35m) & Reading (36 Qs · 40m) — Conciseness, Punctuation, Production, Craft & Paired Texts across 8 chapters.',
        'home.cat.estlw.ct':'EST I · LITERACY (R&W)','home.cat.estlw.h3':'EST I Literacy (Reading & Writing)',
        'home.cat.estlw.p':'EST Literacy I (52 Qs) & Literacy II (44 Qs) — Coupled evidence, quantitative graphs, rhetoric, concord & punctuation across 8 chapters & 1,280 items.',
        'home.cat.qudrat.ct':'QIYAS · GAT (QUDRAT)','home.cat.qudrat.h3':'GAT Qudrat Math',
        'home.cat.qudrat.p':'The quantitative section of the General Aptitude Test — ratios, algebra, geometry, data, and quantitative comparisons across 9 chapters, 11 explorers, and 2,040 bilingual questions.',
        'home.cat.qudratv.ct':'QIYAS · GAT VERBAL','home.cat.qudratv.h3':'GAT Qudrat Verbal',
        'home.cat.qudratv.p':'Saudi ETEC / Qiyas GAT Verbal section — Analogies, Sentence Completion, Contextual Error, Odd-One-Out, Passages & Hijri Centuries across 8 chapters and 1,280 bilingual items.',
        'home.cat.step.ct':'QIYAS · STEP ENGLISH PROFICIENCY','home.cat.step.h3':'STEP — English Proficiency (Qiyas)',
        'home.cat.step.p':'Saudi ETEC / Qiyas STEP (0–100 · CEFR A2–C1) — Reading (40%), Grammar (30%), Listening with audio (20%), Compositional Analysis (10%) across 8 chapters & 1,280 items.',
        'home.cat.pgat.ct':'QIYAS · POST-GRADUATE (PGAT)','home.cat.pgat.h3':'Post-Graduate Qudrat (PGAT)',
        'home.cat.pgat.p':'Saudi ETEC / Qiyas graduate exam — Quantitative Comparisons, Deductive Logic & Syllogisms, Sequences & Matrices, Spatial 3D Cube Nets & Data across 8 chapters and 1,280 bilingual questions.',
        'home.cat.pgatv.ct':'QIYAS · PGAT VERBAL & CRITICAL','home.cat.pgatv.h3':'PGAT Verbal & Critical Reasoning',
        'home.cat.pgatv.p':'Graduate ETEC / Qiyas Verbal & Logic — Epistemic Analogies, Scholarly Context Error, Research Passages, Negation Test & Syllogisms across 8 chapters and 1,280 items.',
        'home.cat.tahsili.ct':'QIYAS · SAAT (TAHSILI)','home.cat.tahsili.h3':'SAAT Tahsili Math',
        'home.cat.tahsili.p':'Achievement-test mathematics — high-school algebra, functions, sequences, trigonometry, vectors, and calculus across 10 chapters, 16 explorers, and 2,087 bilingual questions.',
        'home.cat.tahphys.ct':'QIYAS · SAAT PHYSICS','home.cat.tahphys.h3':'SAAT Tahsili Physics',
        'home.cat.tahphys.p':'Saudi ETEC / Qiyas SAAT Physics — Mechanics, Energy, Thermodynamics, Waves & Optics, Electrostatics, Circuits & Nuclear across 8 chapters and 1,280 bilingual items.',
        'home.cat.tahchem.ct':'QIYAS · SAAT CHEMISTRY','home.cat.tahchem.h3':'SAAT Tahsili Chemistry',
        'home.cat.tahchem.p':'Saudi ETEC / Qiyas SAAT Chemistry — Atomic Trends, VSEPR Bonding, Stoichiometry, Gas/Solutions, Equilibrium, Acids & Organic across 8 chapters and 1,280 items.',
        'home.cat.tahbio.ct':'QIYAS · SAAT BIOLOGY','home.cat.tahbio.h3':'SAAT Tahsili Biology',
        'home.cat.tahbio.p':'Saudi ETEC / Qiyas SAAT Biology — Cells, Bioenergetics, Genetics/DNA, Microbes Taxonomy, Botany, Zoology, Physiology & Ecology across 8 chapters and 1,280 items.',

        'home.explorers.eyebrow':'See it before you solve it','home.explorers.h2':'Two instruments, not two pictures.',
        'home.explorers.p':"These aren't screenshots — drag them, type into them, break them. Pick a function, then watch the definitions from the textbook stop being definitions.",
        'home.deriv.title':'Derivative & Tangent Explorer',        'home.deriv.canvas-aria':'A curve with a draggable point, its tangent line, and a secant line that converges to the tangent as h approaches zero',
        'home.deriv.caption':'Sampled points across the current view: the curve, its tangent line at a, and the secant line through a and a+h',
        'home.deriv.th-tangent':'tangent y','home.deriv.th-secant':'secant y',
        'home.deriv.lbl-point':'Point','home.deriv.aria-a':'Value of a',
        'home.deriv.lbl-secant':'Secant offset','home.deriv.aria-h':'Secant offset h',
        'home.deriv.hint-secant':'(drag to 0 to watch the secant become the tangent)',
        'home.deriv.readout-secant':'secant slope (h ≠ 0)','home.deriv.readout-deriv':'f′(a) — exact derivative',
        'home.riemann.title':'Riemann Sum & Definite Integral Explorer',        'home.riemann.canvas-aria':'A curve over an interval, approximated by rectangles or trapezoids whose count and rule can be changed',
        'home.riemann.caption':"Every subinterval of the current partition: its bounds, the sample point the current rule uses, the height sampled there, and that shape's area",
        'home.riemann.th-sample':'sample x*','home.riemann.th-area':'area',
        'home.riemann.lbl-interval':'Interval','home.riemann.hint-interval':'(drag the handles on the plot, or type below)',
        'home.riemann.aria-a':'Left endpoint a','home.riemann.aria-b':'Right endpoint b',
        'home.riemann.lbl-partitions':'Partitions','home.riemann.aria-n':'Number of partitions n',
        'home.riemann.ctrl-rule':'rule','home.riemann.rule-aria':'Choose a Riemann sum rule',
        'home.riemann.rule-left':'Left','home.riemann.rule-right':'Right','home.riemann.rule-mid':'Midpoint','home.riemann.rule-trap':'Trapezoidal',
        'home.riemann.readout-approx':'approximation','home.riemann.readout-exact':'exact value ∫ f(x) dx',
        'home.exp.ctrl-function':'function','home.exp.radios-aria':'Choose a function','home.exp.reset':'↺ Reset to default',

        'home.tools.eyebrow':'How each subject works','home.tools.h2':'Four ways in.',
        'home.tools.p':'Every topic pairs the same four study tools, so students always know where to look.',
        'home.tools.n1':'01 · Read','home.tools.h3-1':'Notes & theory','home.tools.p1':'Definitions and theorems set in clean typography, numbered for easy reference.',        'home.tools.n2':'02 · See','home.tools.h3-2':'Visual explorers','home.tools.p2':'Drag a slider and watch a tangent tilt or an area converge in real time.',
        'home.tools.n3':'03 · Practice','home.tools.h3-3':'Problems & solutions','home.tools.p3':'Graded problem sets with full worked solutions hidden until you want them.',        'home.tools.n4':'04 · Keep','home.tools.h3-4':'Downloads','home.tools.p4':'Print a clean PDF packet, or request a native Word version with editable equations.',

        'home.res.eyebrow':'Resources & downloads','home.res.h2':'Take it with you.',        'home.res.p':'Everything below is real and working today — not a roadmap.',
        'home.res.h3-1':'Printable PDF packets','home.res.p1':'Download {pdfs} print-ready PDFs across {worksheets} topic worksheets with answer keys plus preparation books, formatted cleanly with the ClipSAT letterhead.',
        'home.res.h3-2':'Native Word exports','home.res.p2':'Download a .docx version with real, editable equations — not images or plain-text LaTeX.',
        'home.res.h3-3':'Formula quick-reference','home.res.p3':'A collapsible sidebar surfaces the formulas for whichever chapter is open, so you never lose your place.',
        'home.res.h3-4':'Timed practice sets','home.res.p4':'Launch from {exams} printable exam papers and {tracks} official CBT exam modes against the built-in countdown timer, same as test day.',
        'home.visitors.eyebrow':'Community',
        'home.visitors.h2':'Growing every day.',
        'home.visitors.p':'A live, public tally of visits to ClipSAT — privacy-first visit count, no tracking cookies required.',
        'home.visitors.note':'Counts one visit per browser tab, site-wide — see the <a href="/cookies/">Cookie Policy</a> for details.',

        'foot.explore':'Explore','foot.all-courses':'All courses','foot.curricula':'Curricula','foot.tools':'Study & Tools',
        'foot.legal':'About & Legal','foot.about':'About','foot.trust':'Trust & Safety','foot.contact':'Contact','foot.pricing':'Plans & Pricing','foot.privacy':'Privacy Policy','foot.terms':'Terms of Service',
        'foot.cookies':'Cookie Policy','foot.rigor':'Rigor Standard','foot.free-tier':'Free-Tier Promise',
        'foot.report':'Report an error or suggestion',
        'foot.note':'© 2026 ClipSAT · Independent educator platform by Mr. Mohamed Abdallah (Math, Sciences & Language Prep). Not affiliated with College Board (SAT®/AP®), ACT®, GMAC™, IBO®, Cambridge, Pearson Edexcel, or ETEC/Qiyas.',
        'nav.about':'About','nav.trust':'Trust & Safety',
        /* Static legal/contact prose (contact.*, privacy.*, terms.*, cookies.*) is
           already rendered verbatim in English HTML (and reloaded from /ar/ on switch);
           _applyToDOM preserves el._i18nOrigHtml when switching back to 'en'. */
        'calc.page.h1':'Graphing, 3D, Scientific, Geometry & Exam-Mode Calculator',
        'calc.page.lede':'This is the real Desmos calculator, not a lookalike — the same engine the digital SAT, many AP exams, and most U.S. state tests actually hand students. Switch modes below: full Graphing, 3D, and Geometry calculators for coursework, a Scientific calculator for quick computation, or Exam Mode, a restricted skin matching what you get on test day (no images, no notes, no extra menus).',
        'calc.mode.graphing':'Graphing','calc.mode.threeD':'3D','calc.mode.3d':'3D','calc.mode.scientific':'Scientific','calc.mode.geometry':'Geometry','calc.mode.exam':'Exam Mode','calc.mode.distributions':'Distributions',
        'calc.openExternal':'Open in a tab','calc.loadingExam':'Loading Exam Mode…',
        'calc.presets.toggle':'Presets','calc.presets.heading':'Curriculum Presets',
        'calc.presets.info':'Select any preset to auto-switch mode and copy its equations ready to paste.',
        'calc.presets.apply':'Apply Preset','calc.presets.copy':'Copy equations',
        'calc.presets.copiedToast':'Copied {n} expressions! Paste (Ctrl+V) into Desmos.',
        'calc.presets.close':'Close presets',
        'calc.presets.cat.all':'All','calc.presets.cat.stats_regression':'Stats & Regression','calc.presets.cat.calculus':'Calculus',
        'calc.presets.cat.solid_3d':'3D Solid','calc.presets.cat.statics_dynamics':'Applied',
        'calc.presets.cat.scientific':'Scientific',
        'exp.interactive':'interactive','exp.viewAsData':'View as data (non-visual equivalent)',
        'exp.quantity':'quantity','exp.value':'value',
        'rail.chapters':'Chapters','rail.practiceSet':'Practice set','rail.testGenerator':'Test generator','rail.downloads':'Downloads',
        'nav.overview':'Overview','nav.signIn':'Sign in','nav.studyTools':'Study Tools',
        'nav.teacherSection':'Teacher & Classroom','nav.classroomView':'Classroom View',
        'nav.menu':'Menu','nav.close':'Close','nav.formulasUpper':'FORMULAS',
        'calc.loading':'Loading graphing calculator…',
        'Algebra':'Algebra','Calculus':'Calculus','Differentiation':'Differentiation',
        'Functions':'Functions','Geometry':'Geometry','Integration':'Integration',
        'Kinematics':'Kinematics','Mensuration':'Mensuration','Number':'Number',
        'Precalculus':'Precalculus','Probability':'Probability','Quadratics':'Quadratics',
        'Series':'Series','Statistics':'Statistics','Trigonometry':'Trigonometry','Vectors':'Vectors'
      }
    };

    if(typeof window !== 'undefined' && window.__CS_AR_STRINGS){
      _strings.ar = window.__CS_AR_STRINGS;
    }

    var _savedLoc = '';
    try { _savedLoc = localStorage.getItem('clipsat_locale') || ''; } catch(e){}
    var _locale = window.CLIPSAT_LOCALE || _savedLoc || 'en';

    /* The Arabic strings ship as their own file, public/js/i18n-ar.js (20e-i18n-ar.js),
       loaded the first time Arabic is needed rather than with every page (ADR 0040).
       Until it arrives t() falls back to English. */
    var _pending = {};
    if(window.__CS_AR_STRINGS) _strings.ar = window.__CS_AR_STRINGS;
    function _addStrings(loc, dict){ _strings[loc] = dict; }
    function _ensureStrings(loc){
      if(_strings[loc]) return Promise.resolve();
      if(_pending[loc]) return _pending[loc];
      _pending[loc] = new Promise(function(resolve){
        var s = document.createElement('script');
        s.src = '/js/i18n-' + loc + '.js?v=20261223f';
        s.onload = function(){ resolve(); };
        s.onerror = function(){ _pending[loc] = null; resolve(); }; // stay in English text; a later toggle retries
        document.head.appendChild(s);
      });
      return _pending[loc];
    }
    if(_locale !== 'en') _ensureStrings(_locale); // start early for a saved Arabic locale

    function _injectPlatformStats(str){
      if(typeof str !== 'string' || str.indexOf('{') === -1) return str;
      var st = (typeof window !== 'undefined' && window.CLIPSAT_STATS) ? window.CLIPSAT_STATS : null;
      if(!st) return str;
      var map = {
        tracks: String(st.tracks != null ? st.tracks : 63),
        hubs: String(st.hubs != null ? st.hubs : 80),
        chapters: String(st.chapters != null ? st.chapters : 571),
        pages: String(st.pagesFmt || st.pages || '1,142'),
        questions: String(st.questions || '95,935'),
        activities: String(st.activities || '5,714'),
        worksheets: String(st.worksheets != null ? st.worksheets : 899),
        pdfs: String(st.pdfs || '1,798'),
        exams: String(st.exams || '1,439'),
        explorers: String(st.explorers != null ? st.explorers : ''),
        updated: _locale === 'ar' ? (st.updatedAr || '25 ديسمبر 2026') : (st.updatedEn || 'December 25, 2026')
      };
      return str.replace(/\{(tracks|hubs|chapters|pages|questions|activities|worksheets|pdfs|exams|explorers|updated)\}/g, function(_, k){ return map[k]; });
    }

    function t(key, vars){
      var d = _strings[_locale];
      var str = (d && Object.prototype.hasOwnProperty.call(d, key))
        ? d[key]
        : (Object.prototype.hasOwnProperty.call(_strings.en, key)
          ? _strings.en[key]
          : (typeof vars === 'string' ? vars : key));
      str = _injectPlatformStats(str);
      if(vars && typeof vars === 'object') Object.keys(vars).forEach(function(k){ str=str.replace('{'+k+'}',vars[k]); });
      return str;
    }

    var RTL_SCOPE_SELECTOR = 'header.site, .hero, footer.site, #cs-breadcrumb, #flashcards-sidebar, #mock-exam-overlay, #chatPanel, .ch-quiz-wrap, #cs-quiz-modal, .downloads-block, .tg-wrap, #qud-arithmetic .i18n-content, #qud-about .i18n-content, #qud-ratio .i18n-content, #qud-algebra .i18n-content, #qud-geometry .i18n-content, #qud-compare .i18n-content, #view-contact, #view-privacy, #view-terms, #view-cookies, #view-calculator, #view-pricing, #view-trust, #view-about, #view-home';

    function setLocale(loc, _isBoot){
      var prevLoc = _locale;
      _locale = loc;
      try { localStorage.setItem('clipsat_locale', loc); } catch(e){}
      var btn=document.getElementById('i18n-toggle-btn');
      if(!_isBoot && btn && loc !== prevLoc){
        var targetUrl = loc === 'ar' ? btn.getAttribute('data-ar-url') : btn.getAttribute('data-en-url');
        if(targetUrl && window.location && window.location.pathname !== targetUrl){
          window.location.href = targetUrl;
          return Promise.resolve();
        }
      }
      document.documentElement.lang = loc;
      document.documentElement.dir = (loc === 'ar') ? 'rtl' : 'ltr';
      document.body.classList.toggle('rtl', loc==='ar');
      document.querySelectorAll(RTL_SCOPE_SELECTOR).forEach(function(el){
        el.dir = loc==='ar' ? 'rtl' : 'ltr';
      });
      if(btn){
        var ico = window.csIcon ? window.csIcon('globe', 15) : '';
        btn.innerHTML = ico + '<span>' + (loc==='ar' ? 'EN' : 'عربي') + '</span>';
        btn.title = loc==='ar' ? 'Switch to English' : 'Switch to Arabic';
        btn.setAttribute('aria-label', loc==='ar' ? 'EN — Switch to English' : 'عربي — Switch to Arabic');
      }
      _applyToDOM(null, Boolean(_isBoot && window.CLIPSAT_LOCALE && window.CLIPSAT_LOCALE === loc));
      return _ensureStrings(loc).then(function(){
        if(_locale !== loc) return;
        if(loc !== 'en') _applyToDOM(null, Boolean(_isBoot && window.CLIPSAT_LOCALE === 'ar'));
        if(window.ClipSATIX)window.ClipSATIX.refreshAll();
        if(window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise();
      });
    }

    function getLocale(){ return _locale; }

    function _hasKey(loc, key){
      return !!(_strings[loc] && Object.prototype.hasOwnProperty.call(_strings[loc], key));
    }

    function _applyToDOM(scopeRoot, skipBilingualCrawl){
      var root = (scopeRoot && scopeRoot.querySelectorAll) ? scopeRoot : document;
      root.querySelectorAll('[data-i18n]').forEach(function(el){
        var key = el.getAttribute('data-i18n');
        if(key && key.charAt(0) === '['){
          var closeIdx = key.indexOf(']');
          if(closeIdx > 1){
            var attrName = key.slice(1, closeIdx);
            var realKey = key.slice(closeIdx + 1);
            if(_hasKey(_locale, realKey) || _hasKey('en', realKey)) el.setAttribute(attrName, t(realKey));
            return;
          }
        }
        if(el._i18nOrigHtml === undefined) el._i18nOrigHtml = el.innerHTML;
        if(_hasKey(_locale, key)){
          el._i18nSwapped = true;
          el.textContent = t(key);
        } else if(_locale === 'en' && el._i18nSwapped){
          el._i18nSwapped = false;
          el.innerHTML = el._i18nOrigHtml;
        }
      });
      root.querySelectorAll('[data-i18n-html]').forEach(function(el){
        var key = el.getAttribute('data-i18n-html');
        if(el._i18nOrigHtml === undefined) el._i18nOrigHtml = el.innerHTML;
        if(_hasKey(_locale, key)){
          el._i18nSwapped = true;
          var raw = t(key);
          el.innerHTML = typeof window.CSRenderMathString === 'function' ? window.CSRenderMathString(raw) : raw;
        } else if(_locale === 'en' && el._i18nSwapped){
          el._i18nSwapped = false;
          el.innerHTML = el._i18nOrigHtml;
        }
      });
      root.querySelectorAll('[data-i18n-attr]').forEach(function(el){
        var spec=el.getAttribute('data-i18n-attr').split(':');
        if(_hasKey(_locale, spec[1]) || _hasKey('en', spec[1])){
          el.setAttribute(spec[0], t(spec[1]));
        }
      });
      if(!skipBilingualCrawl){
        root.querySelectorAll('[data-bilingual]').forEach(function(el){
          var en = el.querySelector(':scope > .i18n-en');
          var ar = el.querySelector(':scope > .i18n-ar');
          if(!en) return;
          var showAr = _locale === 'ar' && !!ar;
          en.hidden = showAr;
          if(ar) ar.hidden = !showAr;
        });
        root.querySelectorAll('[data-bilingual-attrs]').forEach(function(el){
          el.getAttribute('data-bilingual-attrs').split(',').forEach(function(attr){
            var en = el.getAttribute('data-'+attr+'-en');
            var ar = el.getAttribute('data-'+attr+'-ar');
            var val = (_locale === 'ar' && ar) ? ar : en;
            if(val != null) el.setAttribute(attr, val);
          });
        });
      }
      try {
        document.dispatchEvent(new CustomEvent('clipsat:locale-changed', { detail: { locale: _locale } }));
      } catch(e){}
    }

    if(!window.STANDALONE_ANDROID){ _strings.en['foot.paypal']='☕ Support via PayPal'; }
    if(document.readyState==='loading'){
      document.addEventListener('DOMContentLoaded', function(){ setLocale(_locale, true); });
    } else {
      setLocale(_locale, true);
    }

    return {t:t, setLocale:setLocale, getLocale:getLocale, _addStrings:_addStrings, _applyToDOM:_applyToDOM};
  }());


  /* ── TITLE + META INJECTOR ── */
  })();
