(function(){window.i18n = (function(){
    var _strings = {
      en: {
        'nav.home':'Home','nav.glossary':'Glossary','glossary.title':'Bilingual Math Glossary','nav.formulas':'Formulas','formula.title':'Official Reference & Formula Sheets','nav.mistakes':'Mistakes','nav.whats-new':"What's New?",
        'quiz.generate':'Generate Quiz','quiz.level':'Level','quiz.count':'Questions',
        'quiz.chapterQuiz':'Chapter Quiz',
        'quiz.mixed':'Mixed','quiz.easy':'Easy','quiz.medium':'Medium','quiz.hard':'Hard',
        'ix.head':'Interactive Practice','ix.badge.qc':'Quick Check','ix.badge.sr':'Worked Example','ix.badge.fn':'Explorer',
        'ix.tryAgain':'Try again','ix.correct':'✓ Correct! ','ix.incorrect':'✗ Not quite. ',
        'ix.sr.showFirst':'Show first step ▸','ix.sr.showNext':'Show next step ▸ ({n}/{m})','ix.sr.restart':'↺ Restart','ix.sr.showAll':'Reveal all steps','ix.sr.predictPrompt':'Think: what is the next step?',
        'ix.badge.mt':'Matching','ix.mt.allMatched':'🎉 All pairs matched!',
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
        'ix.badge.ms':'Examiner Mode','ix.ms.openRubric':'📋 Open Official Mark Scheme & Rubric','ix.ms.hideRubric':'Hide Mark Scheme',
        'ix.ms.totalMarks':'Total: {n} marks','ix.ms.score':'Earned: {earned} / {total} marks ({pct}%)','ix.ms.grade':'Projected: {grade}',
        'ix.ms.examinerTip':'💡 Examiner Report & Common Mistakes:',
        'mistake.empty':'🎉 No mistakes yet! Keep it up.',
        'mistake.quiz-me':'🔁 Quiz Me On Mistakes','mistake.clear':'🗑 Clear All',
        'mistake.explain':'🤖 Explain this',
        'daily.goal-met':'✓ Goal met!','daily.streak':'{n} day streak',
        'weak.heading':'⚠ Focus areas','weak.quiz-all':'🔁 Quiz me on mistakes',
        'teacher.on':'📐 Teacher Mode ON','teacher.pdf':'📄 PDF','teacher.word':'📝 Word','teacher.off':'✕ Off',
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
        'fc.currentLessonOpt':'📍 Current Lesson','fc.allLessonsOpt':'🌐 All Lessons in Track',
        'fc.starredOpt':'⭐ Starred Cards Only',
        'fc.textSizeToggle':'Toggle Text Size',
        /* Site chrome — Pillar 4 Scale-phase pilot (see below). Deliberately
           NOT extended to chapter prose/proofs/question banks: that's
           exam-critical mathematical content needing a subject-matter
           reviewer, not a bulk pass — matches the roadmap's "don't dilute
           the proof-and-explorer bar" rule. */
        'cookie.banner.text':'We use essential browser storage for your math progress and settings. With your consent, we also load cookies for advertising and analytics to keep ClipSAT 100% free.',
        'cookie.banner.privacyLink':'Privacy Policy',
        'cookie.banner.accept':'Accept All',
        'cookie.banner.essential':'Essential Only',
        'foot.cookieSettings':'Cookie Settings',
        'foot.tagline':'Comprehensive, exam-aligned mathematics for Saudi national exams (Qudrat, Tahsili) and international tracks (AP, Cambridge, IB, SAT, ACT) — taught by Mr. Mohamed Abdallah.',
        'search.placeholder':'Search topics…',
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
        'hero.h1':'Math you can <span class="q1">see</span> —<br>built for the <span class="q2">exam</span>.',
        'hero.lede':'ClipSAT turns every topic into something you can watch move: 35 tracks (52 exam & unit hubs), 345 chapters, 510 live explorers, 78,510 practice & CBT questions, 926 printable PDFs, and 950 full-length exam papers — all free and live now.',
        'hero.cta-calc':'Start with Calculus <span class="arr">→</span>',
        'hero.cta-algebra':'Explore Algebra',
        'hero.fig-title':'Calculus preview · drag the point',
        'hero.chip-slope':'slope','hero.chip-area':'area',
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
        'home.about.stat-years':'Years teaching','home.about.stat-tracks':'Tracks (52 exam hubs)',
        'home.about.stat-chapters':'Chapters (690 pages)','home.about.stat-questions':'Verified & CBT questions',
        'home.about.stat-explorers':'Interactive explorers','home.about.stat-activities':'Interactive activities',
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
        'home.catalog.p':'All 35 curriculum tracks and 17 exam-paper hubs (345 chapters, 78,510 practice & CBT questions, 510 live explorers, and 950 full-length exam papers) share the same structure — notes, square-lattice visual explorers, CBT & adaptive practice, and printable PDFs.',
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
        'home.cat.igcse.ct':'CAMBRIDGE · IGCSE 0580','home.cat.igcse.h3':'IGCSE 0580',
        'home.cat.igcse.p':'Cambridge IGCSE Mathematics (0580) — Core and Extended across 10 chapters, 15 explorers, and a 1,511-question paper-style bank.',
        'home.cat.aslevel.ct':'A.S. · CAMBRIDGE 9709 & EDEXCEL IAL','home.cat.aslevel.h3':'AS Level Math (P1, P2, M, S1)',
        'home.cat.aslevel.p':'Pure 1, Pure 2, Mechanics (WME01) & Statistics 1 (WST01) — 21 chapters and 2,995 verified questions.',
        'home.cat.a2level.ct':'AL2 · CAMBRIDGE 9709 & EDEXCEL IAL','home.cat.a2level.h3':'A2 Level Math (P3, P4, M, S2)',
        'home.cat.a2level.p':'Pure 3 & IAL P3/P4, Mechanics (M2) & Statistics 2 (WST02) — 17 chapters and 2,887 verified questions.',        'home.cat.ibsl.ct':'IB · MATHEMATICS SL','home.cat.ibsl.h3':'IB Math SL (AA/AI)',
        'home.cat.ibsl.p':'IB Mathematics Standard Level covering algebra, functions, trigonometry, statistics and calculus for both Analysis & Approaches and Applications & Interpretation.',        'home.cat.ibhl.ct':'IB · MATHEMATICS HL','home.cat.ibhl.h3':'IB Math HL (AA/AI)',
        'home.cat.ibhl.p':'IB Mathematics Higher Level — all SL topics plus complex numbers, proof, 3D vectors, advanced calculus, differential equations and (AI HL) matrices and graph theory.',
        'home.cat.sat.ct':'COLLEGE BOARD · DIGITAL SAT','home.cat.sat.h3':'Digital SAT Math',
        'home.cat.sat.p':'The four math domains with Desmos tactics — 11 chapters, 18 explorers, 3,700 questions (1,605 adaptive bank + 2,095 SAT Suite CBT items), and 6 printable practice books.',        'home.cat.act.ct':'ACT · MATHEMATICS','home.cat.act.h3':'ACT Math',
        'home.cat.act.p':'All 45 questions in 50 minutes of the enhanced ACT — pre-algebra through trigonometry across 9 chapters, 14 explorers, and 1,247 verified questions.',
        'home.cat.act2.ct':'ACT · SUBJECT TEST','home.cat.act2.h3':'ACT 2 Math Level 1',
        'home.cat.act2.p':'Deep-dive ACT practice — advanced algebra, functions, coordinate geometry and trigonometry with timed section strategy and full-length drills.',
        'home.cat.act2l2.ct':'ACT · SUBJECT TEST','home.cat.act2l2.h3':'ACT 2 Math Level 2',
        'home.cat.act2l2.p':'The advanced AIST Math 2 test — complex numbers, matrices and vectors, advanced functions, limits, and polar/trigonometric precalculus.',
        'home.cat.gmat.ct':'GMAC · GRADUATE ADMISSIONS','home.cat.gmat.h3':'GMAT™ Focus Edition Math & Data Insights',
        'home.cat.gmat.p':'Graduate Management Admission Test — Quantitative Reasoning (No Calculator) and Data Insights (Data Sufficiency, Table Analysis, Graphics Interpretation, Two-Part & Multi-Source Reasoning).',
        'home.cat.est.ct':'EST I · EGYPT','home.cat.est.h3':'EST Math',
        'home.cat.est.p':'The Electronic Scholastic Test — algebra, functions, geometry and data analysis, for American Diploma students seeking Egyptian university admission.',
        'home.cat.est2.ct':'EST II · LEVEL 1','home.cat.est2.h3':'EST 2 Math Level 1',
        'home.cat.est2l2.ct':'EST II · LEVEL 2','home.cat.est2l2.h3':'EST 2 Math Level 2',
        'home.cat.est2l2.p':'The advanced EST II component — complex numbers, matrices and vectors, sequences and series, and an introduction to calculus.',
        'home.cat.est2.p':'Advanced EST — extended content covering trigonometry, sequences, logarithms and introductory calculus for the second-level paper.',
        'home.cat.qudrat.ct':'QIYAS · GAT (QUDRAT)','home.cat.qudrat.h3':'GAT Qudrat Math',
        'home.cat.qudrat.p':'The quantitative section of the General Aptitude Test — ratios, algebra, geometry, data, and quantitative comparisons across 9 chapters, 11 explorers, and 1,900 bilingual questions.',
        'home.cat.qudratv.ct':'QIYAS · GAT VERBAL','home.cat.qudratv.h3':'GAT Qudrat Verbal',
        'home.cat.qudratv.p':'Saudi ETEC / Qiyas GAT Verbal section (القدرات اللفظي) — Analogies, Sentence Completion, Contextual Error, Odd-One-Out, Passages & Hijri Centuries across 8 chapters and 1,280 bilingual items.',
        'home.cat.pgat.ct':'QIYAS · POST-GRADUATE (PGAT)','home.cat.pgat.h3':'Post-Graduate Qudrat (PGAT)',
        'home.cat.pgat.p':'Saudi ETEC / Qiyas graduate exam (قدرات الجامعيين كمي) — Quantitative Comparisons, Deductive Logic & Syllogisms, Sequences & Matrices, Spatial 3D Cube Nets & Data across 8 chapters and 1,280 bilingual questions.',
        'home.cat.pgatv.ct':'QIYAS · PGAT VERBAL & CRITICAL','home.cat.pgatv.h3':'PGAT Verbal & Critical Reasoning',
        'home.cat.pgatv.p':'Graduate ETEC / Qiyas Verbal & Logic (قدرات الجامعيين اللفظي) — Epistemic Analogies, Scholarly Context Error, Research Passages, Negation Test & Syllogisms across 8 chapters and 1,280 items.',
        'home.cat.tahsili.ct':'QIYAS · SAAT (TAHSILI)','home.cat.tahsili.h3':'SAAT Tahsili Math',
        'home.cat.tahsili.p':'Achievement-test mathematics — high-school algebra, functions, sequences, trigonometry, vectors, and calculus across 10 chapters, 16 explorers, and 2,000 bilingual questions.',
        'home.cat.tahphys.ct':'QIYAS · SAAT PHYSICS','home.cat.tahphys.h3':'SAAT Tahsili Physics',
        'home.cat.tahphys.p':'Saudi ETEC / Qiyas SAAT Physics — Mechanics, Energy, Thermodynamics, Waves & Optics, Electrostatics, Circuits & Nuclear across 8 chapters and 1,280 bilingual items.',
        'home.cat.tahchem.ct':'QIYAS · SAAT CHEMISTRY','home.cat.tahchem.h3':'SAAT Tahsili Chemistry',
        'home.cat.tahchem.p':'Saudi ETEC / Qiyas SAAT Chemistry — Atomic Trends, VSEPR Bonding, Stoichiometry, Gas/Solutions, Equilibrium, Acids & Organic across 8 chapters and 1,280 items.',
        'home.cat.tahbio.ct':'QIYAS · SAAT BIOLOGY','home.cat.tahbio.h3':'SAAT Tahsili Biology',
        'home.cat.tahbio.p':'Saudi ETEC / Qiyas SAAT Biology — Cells, Bioenergetics, Genetics/DNA, Microbes Taxonomy, Botany, Zoology, Physiology & Ecology across 8 chapters and 1,280 items.',

        'home.explorers.eyebrow':'See it before you solve it','home.explorers.h2':'Two instruments, not two pictures.',
        'home.explorers.p':"These aren't screenshots — drag them, type into them, break them. Pick a function, then watch the definitions from the textbook stop being definitions.",
        'home.deriv.title':'📐 Derivative & Tangent Explorer',        'home.deriv.canvas-aria':'A curve with a draggable point, its tangent line, and a secant line that converges to the tangent as h approaches zero',
        'home.deriv.caption':'Sampled points across the current view: the curve, its tangent line at a, and the secant line through a and a+h',
        'home.deriv.th-tangent':'tangent y','home.deriv.th-secant':'secant y',
        'home.deriv.lbl-point':'point','home.deriv.aria-a':'Value of a',
        'home.deriv.lbl-secant':'secant offset','home.deriv.aria-h':'Secant offset h',
        'home.deriv.hint-secant':'(drag to 0 to watch the secant become the tangent)',
        'home.deriv.readout-secant':'secant slope (h ≠ 0)','home.deriv.readout-deriv':'f′(a) — exact derivative',
        'home.riemann.title':'∫ Riemann Sum & Definite Integral Explorer',        'home.riemann.canvas-aria':'A curve over an interval, approximated by rectangles or trapezoids whose count and rule can be changed',
        'home.riemann.caption':"Every subinterval of the current partition: its bounds, the sample point the current rule uses, the height sampled there, and that shape's area",
        'home.riemann.th-sample':'sample x*','home.riemann.th-area':'area',
        'home.riemann.lbl-interval':'interval','home.riemann.hint-interval':'(drag the handles on the plot, or type below)',
        'home.riemann.aria-a':'Left endpoint a','home.riemann.aria-b':'Right endpoint b',
        'home.riemann.lbl-partitions':'partitions','home.riemann.aria-n':'Number of partitions n',
        'home.riemann.ctrl-rule':'rule','home.riemann.rule-aria':'Choose a Riemann sum rule',
        'home.riemann.rule-left':'Left','home.riemann.rule-right':'Right','home.riemann.rule-mid':'Midpoint','home.riemann.rule-trap':'Trapezoidal',
        'home.riemann.readout-approx':'approximation','home.riemann.readout-exact':'exact value ∫ f(x) dx',
        'home.exp.ctrl-function':'function','home.exp.radios-aria':'Choose a function','home.exp.reset':'↺ Reset to default',

        'home.tools.eyebrow':'How each subject works','home.tools.h2':'Four ways in.',
        'home.tools.p':'Every topic pairs the same four study tools, so students always know where to look.',
        'home.tools.n1':'01 · Read','home.tools.h3-1':'Notes & theory','home.tools.p1':'Definitions and theorems set in clean typography, numbered for easy reference.',        'home.tools.n2':'02 · See','home.tools.h3-2':'Visual explorers','home.tools.p2':'Drag a slider and watch a tangent tilt or an area converge in real time.',
        'home.tools.n3':'03 · Practice','home.tools.h3-3':'Problems & solutions','home.tools.p3':'Graded problem sets with full worked solutions hidden until you want them.',        'home.tools.n4':'04 · Keep','home.tools.h3-4':'Downloads','home.tools.p4':'Print a clean PDF packet, or request a native Word version with editable equations.',

        'home.deep.eyebrow':'A sample of the rigor','home.deep.h2':'Three ideas, done properly.',
        'home.deep.p':'Every chapter on ClipSAT follows this same shape — definition, theorem, proof, worked example — not just answers.',
        'home.deep.copy-latex':'📋 Copy LaTeX','home.deep.proof-label':'Proof','home.deep.example-label':'Worked example','home.deep.remark-label':'◆ Remark',
        'home.deep.h3-1':'1 · The Fundamental Theorem of Calculus',
        'home.deep.def1-label':'● Definition — Antiderivative',
        'home.deep.def1-body':'A function \\( F \\) is an <strong>antiderivative</strong> of \\( f \\) on an interval if \\( F\'(x)=f(x) \\) for every \\( x \\) in that interval.',
        'home.deep.thm1-label':'▲ Theorem — Fundamental Theorem of Calculus (evaluation form)',
        'home.deep.thm1-body':'If \\( f \\) is continuous on \\( [a,b] \\) and \\( F \\) is <em>any</em> antiderivative of \\( f \\), then \\[ \\int_a^b f(x)\\,dx = F(b)-F(a). \\]',
        'home.deep.pf1-body':"Let \\( G(x)=\\int_a^x f(t)\\,dt \\). The theorem's first part (not restated here) gives \\( G'(x)=f(x) \\), so \\( G \\) is also an antiderivative of \\( f \\). Two antiderivatives of the same function differ by a constant, so \\( F(x)=G(x)+C \\) for some \\( C \\). Then \\[ F(b)-F(a) = \\big(G(b)+C\\big)-\\big(G(a)+C\\big) = G(b)-G(a) = \\int_a^b f(t)\\,dt - \\int_a^a f(t)\\,dt = \\int_a^b f(t)\\,dt, \\] since \\( \\int_a^a f(t)\\,dt=0 \\).",
        'home.deep.ex1-body':'Evaluate \\( \\displaystyle\\int_1^3 (3x^2-1)\\,dx \\). An antiderivative of \\( 3x^2-1 \\) is \\( F(x)=x^3-x \\). So the integral equals \\[ F(3)-F(1) = (27-3)-(1-1) = 24-0 = 24. \\]',
        'home.deep.rmk1-body':'This is exactly what the Riemann Sum explorer above is showing you converge to as \\( n\\to\\infty \\) — and \\( F\'(x)=f(x) \\) is exactly the tangent-slope statement from the Derivative explorer, run in reverse.',
        'home.deep.h3-2':'2 · Completing the Square & the Quadratic Formula',        'home.deep.def2-label':'● Definition — Perfect-square trinomial',
        'home.deep.def2-body':'For a real number \\( p \\), the trinomial \\( x^2+2px+p^2 \\) factors as \\( (x+p)^2 \\). "Completing the square" means adding the right constant to a quadratic expression so it takes this form.',
        'home.deep.thm2-label':'▲ Theorem — The Quadratic Formula',
        'home.deep.thm2-body':'For \\( a\\neq 0 \\), the solutions of \\( ax^2+bx+c=0 \\) are \\[ x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}. \\]',
        'home.deep.pf2-body':'Divide by \\( a \\): \\( x^2+\\tfrac{b}{a}x+\\tfrac{c}{a}=0 \\), so \\( x^2+\\tfrac{b}{a}x=-\\tfrac{c}{a} \\). Add \\( \\left(\\tfrac{b}{2a}\\right)^2 \\) to both sides to complete the square on the left: \\[ x^2+\\frac{b}{a}x+\\left(\\frac{b}{2a}\\right)^2 = \\left(\\frac{b}{2a}\\right)^2-\\frac{c}{a}. \\] The left side is \\( \\left(x+\\tfrac{b}{2a}\\right)^2 \\); the right side simplifies to \\( \\tfrac{b^2-4ac}{4a^2} \\). Taking square roots, \\( x+\\tfrac{b}{2a} = \\pm\\tfrac{\\sqrt{b^2-4ac}}{2a} \\), so \\( x = \\tfrac{-b\\pm\\sqrt{b^2-4ac}}{2a} \\).',
        'home.deep.ex2-body':'Solve \\( 2x^2+8x-10=0 \\) by completing the square. Divide by 2: \\( x^2+4x-5=0 \\Rightarrow x^2+4x=5 \\). Add \\( 2^2=4 \\): \\( x^2+4x+4=9 \\Rightarrow (x+2)^2=9 \\Rightarrow x+2=\\pm3 \\Rightarrow x=1 \\) or \\( x=-5 \\).',
        'home.deep.rmk2-body':'The quantity under the root, \\( b^2-4ac \\), is the <strong>discriminant</strong>: positive gives two real roots, zero gives one repeated root, negative gives two complex roots.',
        'home.deep.h3-3':'3 · The Unit Circle & Exact Trigonometric Values',        'home.deep.def3-label':'● Definition — Sine and cosine on the unit circle',
        'home.deep.def3-body':'Let \\( \\theta \\) be an angle measured counterclockwise from the positive \\( x \\)-axis, and let \\( P=(x,y) \\) be the point where its terminal side meets the unit circle \\( x^2+y^2=1 \\). Define \\( \\cos\\theta = x \\) and \\( \\sin\\theta = y \\).',
        'home.deep.thm3-label':'▲ Theorem — Pythagorean identity',
        'home.deep.thm3-body':'For every angle \\( \\theta \\), \\[ \\sin^2\\theta + \\cos^2\\theta = 1. \\]',
        'home.deep.pf3-body':'By definition, \\( P=(\\cos\\theta,\\sin\\theta) \\) lies on the unit circle, which is exactly the set of points satisfying \\( x^2+y^2=1 \\). Substituting gives \\( \\cos^2\\theta+\\sin^2\\theta=1 \\).',
        'home.deep.ex3-body':'Find the exact values of \\( \\sin\\frac{\\pi}{3} \\) and \\( \\cos\\frac{\\pi}{3} \\) (60°). A 30–60–90 triangle with hypotenuse 1 has legs \\( \\tfrac12 \\) (opposite 30°) and \\( \\tfrac{\\sqrt3}{2} \\) (opposite 60°), so \\( \\cos\\frac{\\pi}{3}=\\tfrac12 \\) and \\( \\sin\\frac{\\pi}{3}=\\tfrac{\\sqrt3}{2} \\). Check: \\( \\left(\\tfrac12\\right)^2+\\left(\\tfrac{\\sqrt3}{2}\\right)^2=\\tfrac14+\\tfrac34=1 \\). ✓',
        'home.deep.rmk3-body':'Since adding a full turn returns \\( P \\) to the same point, \\( \\sin(\\theta+2\\pi)=\\sin\\theta \\) and \\( \\cos(\\theta+2\\pi)=\\cos\\theta \\) — both functions are periodic with period \\( 2\\pi \\).',

        'home.res.eyebrow':'Resources & downloads','home.res.h2':'Take it with you.',        'home.res.p':'Everything below is real and working today — not a roadmap.',
        'home.res.h3-1':'Printable PDF packets','home.res.p1':'Download 926 print-ready PDFs (447 topic worksheets with answer keys plus 32 Preparation & 20-Exam Practice Books), formatted cleanly with the ClipSAT letterhead.',
        'home.res.h3-2':'Native Word exports','home.res.p2':'Download a .docx version with real, editable equations — not images or plain-text LaTeX.',
        'home.res.h3-3':'Formula quick-reference','home.res.p3':'A collapsible sidebar surfaces the formulas for whichever chapter is open, so you never lose your place.',
        'home.res.h3-4':'Timed practice sets','home.res.p4':'Launch from 950 printable exam papers and 56+ official CBT exam modes against the built-in countdown timer, same as test day.',
        'home.visitors.eyebrow':'Community',
        'home.visitors.h2':'Growing every day.',
        'home.visitors.p':'A live, public tally of visits to ClipSAT — privacy-first visit count, no tracking cookies required.',
        'home.visitors.note':'Counts one visit per browser tab, site-wide — see the <a href="/cookies/">Cookie Policy</a> for details.',

        'foot.explore':'Explore','foot.all-courses':'All courses',
        'foot.legal':'Legal','foot.about':'About','foot.trust':'Trust & Safety','foot.contact':'Contact','foot.pricing':'Plans & Pricing','foot.privacy':'Privacy Policy','foot.terms':'Terms of Service',
        'foot.cookies':'Cookie Policy','foot.rigor':'Rigor Standard','foot.free-tier':'Free-Tier Promise',
        'foot.report':'🐛 Report an error or suggestion',
        'foot.note':'© 2026 ClipSAT · Independent educator platform by Mr. Mohamed Abdallah. Not affiliated with College Board (SAT®/AP®), ACT®, GMAC™, IBO®, Cambridge, Pearson Edexcel, or ETEC/Qiyas.',
        'nav.about':'About','nav.trust':'Trust & Safety',
        /* Contact / Privacy / Terms / Cookies pages — none of these had any
           Arabic support at all before (no data-i18n anywhere in their
           source), so the footer's language toggle silently left them in
           English even when every other page switched. EN entries here
           intentionally match the raw HTML verbatim — _applyToDOM() always
           runs the swap, in either locale, so a missing/mismatched EN
           value would blank these out on first load in English too, not
           just fail to translate. */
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
        'contact.h1':'Contact',
        'contact.lede':'For questions about ClipSAT, tutoring, or anything else',
        'contact.p1':'Stuck on a specific problem right now? The <strong>"ClipSAT AI Tutor"</strong> chat button on every page is the fastest way to get unstuck — it\'s an AI math assistant trained to walk through your exact question.',
        'contact.p2':'For everything else — tutoring, feedback, corrections, or just to say hello — reach Mr. Mohamed Abdallah directly:',
        'contact.p3':'Found a bug, a math error, or have a suggestion? Email <a href="mailto:support@clipsat.org">support@clipsat.org</a> or <a href="mailto:admin@clipsat.org">admin@clipsat.org</a> — every page also has a "Report an error or suggestion" link in the footer.',
        'contact.p4':'WhatsApp and Telegram are available as optional direct channels for tutoring inquiries. Professional support and error reports are handled primarily via email.',
        'privacy.h2':'Privacy Policy',
        'privacy.updated':'Last updated December 6, 2026',
        'privacy.intro':'ClipSAT is an educational mathematics platform founded by Mr. Mohamed Abdallah, serving students preparing for Saudi national examinations (GAT Qudrat, SAAT Tahsili, PGAT) and international curricula (AP, Cambridge IGCSE/A-Level, Edexcel, IB, SAT, ACT, GMAT, and university mathematics). We believe in privacy by design, minimal data collection, and full transparency. This policy explains what data exists, how it is processed, and your rights, in compliance with applicable standards including the Saudi Personal Data Protection Law (PDPL), GDPR/COPPA, Google API Services User Data Policy, and Google AdSense requirements.',
        'privacy.h3-device':'1. What\'s Stored Locally on Your Device',
        'privacy.li-device1':'<strong>Study Progress &amp; Preferences:</strong> Your completed chapters, accuracy statistics, streak counts, mistake log, flashcard review schedule, and dark-mode setting are stored directly in your browser\'s local storage (<code>localStorage</code>). This data remains on your device by default and is never transmitted to our servers without your explicit action.',
        'privacy.li-device2':'<strong>Clearing Local Data:</strong> You can reset your local study data at any time from within the platform (via the Progress or Mistake reset buttons) or by clearing your browser\'s site data.',
        'privacy.h3-cloud':'2. User Accounts, Cloud Sync &amp; Third-Party Processors',
        'privacy.cloud-intro':'To enable cross-device synchronization between your phone, tablet, and computer, ClipSAT offers an optional account system (ClipSAT Free and ClipSAT Plus) powered by Supabase Inc.:',
        'privacy.h3-counter':'7. Visitor Counter &amp; Cookieless Analytics',
        'privacy.counter':'The home page displays an aggregate, live visit count stored in our Supabase database. Each browser tab increments the shared counter at most once per session using session storage. ClipSAT also uses privacy-first analytics to record aggregate educational interactions (such as diagnostic test completions and feature usage) without tracking personal browsing histories across other sites.',
        'privacy.h3-forms':'4. Google Forms Integration, Drive Permissions & Google API Limited Use Disclosure',
        'privacy.forms-intro':'Educators may optionally connect Google to export ClipSAT quizzes to their Google Forms account directly in the browser with minimal incremental scopes:',
        'privacy.forms-li1':'<strong>Minimal Incremental Scopes:</strong> Optional Google Sign-In uses basic profile scopes (<code>openid</code>, <code>email</code>, <code>profile</code>). Exporting a Form requests <code>https://www.googleapis.com/auth/forms.body</code> solely to create the quiz; <code>https://www.googleapis.com/auth/drive.file</code> is requested only when diagrams are opted in, limited strictly to ClipSAT-created PNGs. Existing Drive files and Form responses are never accessed.',
        'privacy.forms-li2':'<strong>Restricted Sharing & Opt-In Diagrams:</strong> Unchecking diagrams skips Google Drive and exports plain text via <code>forms.body</code>. When enabled, only ClipSAT\'s new PNGs become link-viewable so Google Forms can display diagrams.',
        'privacy.forms-li3':'<strong>In-Memory Tokens:</strong> Forms/Drive OAuth tokens (~1h) stay strictly in volatile browser memory — never saved in <code>localStorage</code>, cookies, or ClipSAT servers.',
        'privacy.forms-limited-use':'<strong>Limited Use Policy:</strong> ClipSAT\'s use and transfer of Google API data adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener">Google API Services User Data Policy</a>, including Limited Use.',
        'privacy.forms-no-ai-training':'<strong>No AI/ML Training:</strong> ClipSAT never uses, transfers, or retains Google Workspace API data (Forms or Drive) to train or improve AI/ML models.',
        'privacy.forms-li4':'<strong>Disconnect & Guardian Consent:</strong> Revoke active tokens anytime from the export panel, <a href="/account/">Account Settings</a>, or <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener">Google Account permissions</a>. Users under 13 need parent/school permission for Cloud Sync.',
        'privacy.h3-contact':'8. Contact &amp; Privacy Requests',
        'privacy.contact-p':'If you have any questions about this privacy policy, data practices, or wish to exercise your data rights under the Saudi PDPL or GDPR, please contact our support team at <a href="mailto:support@clipsat.org">support@clipsat.org</a>. You may also contact us via <a href="https://wa.me/966597688647" target="_blank" rel="noopener">WhatsApp (+966 59 768 8647)</a> or <a href="https://t.me/ClipSAT22" target="_blank" rel="noopener">Telegram (@ClipSAT22)</a>.',
        'terms.h2':'Terms of Service',
        'terms.updated':'Last updated December 2, 2026',
        'terms.intro':'By accessing or using ClipSAT ("the Platform"), you agree to these Terms of Service. If you do not agree, please do not use the Platform.',
        'terms.free':'ClipSAT provides free access to foundational mathematics and Qiyas verbal lessons, proofs, formula sheets, question banks, and interactive visualizers across all 35 curriculum tracks. Under our Free-Tier Promise, content that is free today will remain free and will never be moved behind a paywall.',
        'terms.h3-content':'4. Acceptable Use of Content & Copyright',
        'terms.content':'Study notes, dynamic explorers, and practice problems are provided for personal academic use and classroom teaching. Downloaded packets and worksheets may be printed for personal study or non-commercial classroom distribution; commercial resale or unauthorized redistribution is strictly prohibited.',
        'terms.h3-guarantee':'5. Educational Study Aid, Trademarks & Non-Affiliation',
        'terms.guarantee':'ClipSAT is an independent educational study aid designed to reinforce mathematical understanding and does not guarantee any specific examination score or percentile. SAT® and AP® are registered trademarks of the College Board; ACT® is a trademark of ACT, Inc.; GMAT™ is a trademark of GMAC; IB® is a trademark of the International Baccalaureate Organization; IGCSE® is a trademark of Cambridge University Press & Assessment; Edexcel® is a trademark of Pearson Education; and Qudrat, Tahsili, and PGAT are administered by ETEC/Qiyas — none of which are affiliated with, sponsor, or endorse ClipSAT. Users should always consult official exam bodies for authoritative syllabi and regulations.',
        'terms.h3-ai':'3. ClipSAT AI Tutor Disclaimer',
        'terms.ai':'The "ClipSAT AI Tutor" is an automated artificial intelligence assistant, not Mr. Mohamed Abdallah or a licensed human tutor. AI-generated explanations and math solutions may occasionally contain inaccuracies or omissions. The AI tutor is provided solely as a supplementary learning tool; you should independently verify important derivation steps, formulas, and final answers.',
        'terms.h3-paid':'2. ClipSAT Plus Subscriptions, Billing & 14-Day Refund Policy',
        'terms.paid':'ClipSAT Plus is an optional convenience tier offering cross-device cloud synchronization, expanded spaced-repetition synchronization, and a 10× expanded daily AI Tutor allowance (200 daily credits vs. 20 free daily credits).',
        'terms.h3-contact':'6. Contact & Support',
        'terms.contact-p':'Questions can be sent via email to <a href="mailto:support@clipsat.org">support@clipsat.org</a>, or via <a href="https://wa.me/966597688647" target="_blank" rel="noopener">WhatsApp (+966 59 768 8647)</a> or <a href="https://t.me/ClipSAT22" target="_blank" rel="noopener">Telegram (@ClipSAT22)</a>.',
        'cookies.h2':'Cookie Policy',
        'cookies.updated':'Last updated December 2, 2026',
        'cookies.intro':'ClipSAT is committed to privacy and data transparency. This policy explains what browser storage mechanisms and cookies are used on ClipSAT, why they are used, and how you can manage your preferences, in alignment with our <a href="/privacy/">Privacy Policy</a>.',
        'cookies.h3-stores':'1. Essential Local & Session Storage',
        'cookies.stores':'By default, ClipSAT relies on browser <strong>local storage</strong> and <strong>session storage</strong> rather than third-party tracking cookies:',
        'cookies.h3-contact':'3. Contact & Inquiries',
        'cookies.contact-p':'Questions regarding our cookie practices or browser storage can be sent directly to <a href="mailto:support@clipsat.org">support@clipsat.org</a>, or via <a href="https://wa.me/966597688647" target="_blank" rel="noopener">WhatsApp (+966 59 768 8647)</a> or <a href="https://t.me/ClipSAT22" target="_blank" rel="noopener">Telegram (@ClipSAT22)</a>.',
        'exp.interactive':'interactive','exp.viewAsData':'📊 View as data (non-visual equivalent)',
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

    var _savedLoc = '';
    try { _savedLoc = localStorage.getItem('clipsat_locale') || ''; } catch(e){}
    var _locale = window.CLIPSAT_LOCALE || _savedLoc || 'en';

    /* The Arabic strings ship as their own file, public/js/i18n-ar.js (20e-i18n-ar.js),
       loaded the first time Arabic is needed rather than with every page (ADR 0040).
       Until it arrives t() falls back to English. */
    var _pending = {};
    function _addStrings(loc, dict){ _strings[loc] = dict; }
    function _ensureStrings(loc){
      if(_strings[loc]) return Promise.resolve();
      if(_pending[loc]) return _pending[loc];
      _pending[loc] = new Promise(function(resolve){
        var s = document.createElement('script');
        s.src = '/js/i18n-' + loc + '.js';
        s.onload = function(){ resolve(); };
        s.onerror = function(){ _pending[loc] = null; resolve(); }; // stay in English text; a later toggle retries
        document.head.appendChild(s);
      });
      return _pending[loc];
    }
    if(_locale !== 'en') _ensureStrings(_locale); // start early for a saved Arabic locale

    function t(key, vars){
      var str = (_strings[_locale]||_strings.en)[key] || key;
      if(vars) Object.keys(vars).forEach(function(k){ str=str.replace('{'+k+'}',vars[k]); });
      return str;
    }

    /* Containers actually translated so far — must stay in exact sync with
       the `body.rtl ...{direction:rtl}` selectors in the CSS block above
       ("RTL / ARABIC" comment). Setting `dir` here (not just CSS `direction`)
       matters for the Unicode Bidi Algorithm on real Arabic text runs, not
       just visual alignment. Deliberately NOT html/body-level — the rest of
       each track's chapter content is untranslated English and must stay LTR. */
    var RTL_SCOPE_SELECTOR = 'header.site, .hero, footer.site, #qud-arithmetic .i18n-content, #qud-about .i18n-content, #qud-ratio .i18n-content, #qud-algebra .i18n-content, #qud-geometry .i18n-content, #qud-compare .i18n-content, #view-contact, #view-privacy, #view-terms, #view-cookies, #view-calculator, #view-pricing, #view-trust, #view-about, #view-home';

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
      if(window.CLIPSAT_LOCALE === 'ar'){
        document.documentElement.dir = (loc === 'ar') ? 'rtl' : 'ltr';
      }
      document.body.classList.toggle('rtl', loc==='ar');
      document.querySelectorAll(RTL_SCOPE_SELECTOR).forEach(function(el){
        el.dir = loc==='ar' ? 'rtl' : 'ltr';
      });
      if(btn){
        btn.textContent = loc==='ar' ? '🌐 EN' : '🌐 عربي';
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
          el.textContent = t(key);
        } else if(_locale === 'en'){
          el.innerHTML = el._i18nOrigHtml;
        }
      });
      root.querySelectorAll('[data-i18n-html]').forEach(function(el){
        var key = el.getAttribute('data-i18n-html');
        if(el._i18nOrigHtml === undefined) el._i18nOrigHtml = el.innerHTML;
        if(_hasKey(_locale, key)){
          var raw = t(key);
          el.innerHTML = typeof window.CSRenderMathString === 'function' ? window.CSRenderMathString(raw) : raw;
        } else if(_locale === 'en'){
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

    if(document.readyState==='loading'){
      document.addEventListener('DOMContentLoaded', function(){ setLocale(_locale, true); });
    } else {
      setLocale(_locale, true);
    }

    return {t:t, setLocale:setLocale, getLocale:getLocale, _addStrings:_addStrings, _applyToDOM:_applyToDOM};
  }());


  /* ── TITLE + META INJECTOR ── */
  })();
