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
        'hero.lede':'ClipSAT turns every topic into something you can watch move: 31 tracks, 306 chapters, 471 live explorers, 51,417 practice & CBT questions, and 774 printable PDFs — all free and live now.',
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
        'home.about.stat-years':'Years teaching','home.about.stat-tracks':'Curriculum tracks',
        'home.about.stat-chapters':'Chapters (612 pages)','home.about.stat-questions':'Verified & CBT questions',
        'home.about.stat-explorers':'Interactive explorers','home.about.stat-activities':'Interactive activities',
        'home.about.stat-pdfs':'Printable PDFs & books','home.about.stat-exams':'Full-length exam papers',
        'home.about.credentials':'B.Sc. Mathematics &amp; Education, Alexandria University · Diploma in Math Education, UMBC (USA) · Google Certified Educator · Microsoft Certified Innovator. Curricula ClipSAT covers: IGCSE · Cambridge A-Level · IB (SL/HL) · AP · Digital SAT &amp; ACT · EST II · Qudrat &amp; Tahsili · Olympiad (NSMO &amp; KAUST) · university-track math (Linear Algebra, ODEs, Multivariable Calculus). <a href="https://wa.me/966597688647" target="_blank" rel="noopener">1:1 tutoring on WhatsApp →</a>',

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
        'home.catalog.p':'All 31 tracks (306 chapters, 51,417 practice & CBT questions, 471 explorers, and 650 full-length exams) share the same structure — notes, visual explorers, CBT & adaptive practice, and printable PDFs.',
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
        'home.cat.edexcel-4ma1-f.ct':'EDEXCEL · FOUNDATION','home.cat.edexcel-4ma1-f.h3':'Edexcel 4MA1 Foundation (1F & 2F)','home.cat.edexcel-4ma1-f.p':'Grades 1–5 Foundation Tier: Paper 1F (Non-Calc), Paper 2F (Calc), PDFs & CBT.',
        'home.cat.edexcel-4ma1-h.ct':'EDEXCEL · HIGHER','home.cat.edexcel-4ma1-h.h3':'Edexcel 4MA1 Higher (1H & 2H)','home.cat.edexcel-4ma1-h.p':'Grades 4–9 Higher Tier: surds, bounds, 3D trig, vectors, calculus & Paper 1H/2H CBT.',
        'home.cat.edexcel-4xma1.ct':'EDEXCEL · MODULAR','home.cat.edexcel-4xma1.h3':'Edexcel Modular (4WM1 & 4WM2)','home.cat.edexcel-4xma1.p':'Modular Foundation 1F/2F & Higher 1H/2H units, 40 printable papers & CBT.',
        'home.cat.edexcel-4mb1.ct':'EDEXCEL · MATH B','home.cat.edexcel-4mb1.h3':'Edexcel Mathematics B (4MB1)','home.cat.edexcel-4mb1.p':'2×2 matrices, matrix transformations, factor theorem & Paper 1/2 CBT.',
        'home.cat.edexcel-4pm1.ct':'EDEXCEL · FURTHER PURE','home.cat.edexcel-4pm1.h3':'Edexcel Further Pure (4PM1)','home.cat.edexcel-4pm1.p':'Logs, binomial series, trig identities, calculus, 2D vectors & Paper 1/2 CBT.',        'home.cat.gaten.ct':'QIYAS · GAT & SAAT IN ENGLISH','home.cat.gaten.h3':'English GAT & SAAT',        'home.cat.gaten.p':'English-medium Quantitative Aptitude & Subject Achievement Test (Tahsili) for international school students in Saudi Arabia and the GCC applying to top STEM programs.',        'home.cat.olympiad.ct':'OLYMPIAD · NSMO OF KSA · KAUST KMC','home.cat.olympiad.h3':'Olympiad Math · NSMO & KAUST',        'home.cat.olympiad.p':'Full Olympiad curriculum with dedicated subsections for Saudi NSMO (Mawhiba Stages 1–3) and KAUST Mathematics Competition (KMC & Academy), alongside AMC 10/12, AIME, and IMO foundations.',        'home.cat.apab.ct':'COLLEGE BOARD · AP','home.cat.apab.h3':'AP Calculus AB',
        'home.cat.apab.p':'Units 1–8 at AP depth — limits through integrals, with exam-style multiple choice and free response.',
        'home.cat.apbc.ct':'COLLEGE BOARD · AP','home.cat.apbc.h3':'AP Calculus BC',
        'home.cat.apbc.p':'All of AB plus series, parametric and polar curves, and advanced integration techniques.',
        'home.cat.appc.ct':'AP · PRECALCULUS','home.cat.appc.h3':'AP Precalculus',
        'home.cat.appc.p':'College Board AP Precalculus: polynomial, rational, exponential, logarithmic, trigonometric, and sinusoidal functions — with full exam prep.',
        'home.cat.apstats.ct':'AP · STATISTICS','home.cat.apstats.h3':'AP Statistics',
        'home.cat.apstats.p':'Exploring data, sampling distributions, probability, inference — confidence intervals, hypothesis tests, regression — full College Board coverage.',
        'home.cat.igcse.ct':'CAMBRIDGE · IGCSE 0580','home.cat.igcse.h3':'IGCSE 0580',
        'home.cat.igcse.p':'Cambridge IGCSE Mathematics (0580) — Core and Extended across 10 chapters, 15 explorers, and a 1,511-question paper-style bank.',
        'home.cat.aslevel.ct':'CAMBRIDGE · AS LEVEL','home.cat.aslevel.h3':'AS Level',
        'home.cat.aslevel.p':'Pure Mathematics 1 with Mechanics & Probability & Statistics 1 — 20 chapters, 26 explorers, and 2,875 verified questions.',
        'home.cat.a2level.ct':'CAMBRIDGE · A2 LEVEL','home.cat.a2level.h3':'A2 Level',
        'home.cat.a2level.p':'Pure 2 & 3 with Mechanics & Probability & Statistics 2 — 16 chapters, 23 explorers, and 2,767 verified questions completing the full A Level.',        'home.cat.ibsl.ct':'IB · MATHEMATICS SL','home.cat.ibsl.h3':'IB Math SL (AA/AI)',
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
        'home.cat.qudrat.p':'The quantitative section of the General Aptitude Test — ratios, algebra, geometry, data, and quantitative comparisons across 9 chapters, 11 explorers, and 1,538 bilingual questions.',
        'home.cat.tahsili.ct':'QIYAS · SAAT (TAHSILI)','home.cat.tahsili.h3':'SAAT Tahsili Math',
        'home.cat.tahsili.p':'Achievement-test mathematics — high-school algebra, functions, sequences, trigonometry, vectors, and calculus across 10 chapters, 16 explorers, and 1,675 bilingual questions.',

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
        'home.res.h3-1':'Printable PDF packets','home.res.p1':'Download 774 print-ready PDFs (384 topic worksheets with answer keys plus 6 Digital SAT Practice & Key books), formatted cleanly with the ClipSAT letterhead.',
        'home.res.h3-2':'Native Word exports','home.res.p2':'Download a .docx version with real, editable equations — not images or plain-text LaTeX.',
        'home.res.h3-3':'Formula quick-reference','home.res.p3':'A collapsible sidebar surfaces the formulas for whichever chapter is open, so you never lose your place.',
        'home.res.h3-4':'Timed practice sets','home.res.p4':'Launch from 650 printable exam papers and 53+ CBT exam modes against the built-in countdown timer, same as test day.',
        'home.visitors.eyebrow':'Community',
        'home.visitors.h2':'Growing every day.',
        'home.visitors.p':'A live, public tally of visits to ClipSAT — privacy-first visit count, no tracking cookies required.',
        'home.visitors.note':'Counts one visit per browser tab, site-wide — see the <a href="/cookies/">Cookie Policy</a> for details.',

        'foot.explore':'Explore','foot.all-courses':'All courses',
        'foot.legal':'Legal','foot.about':'About','foot.trust':'Trust & Safety','foot.contact':'Contact','foot.pricing':'Plans & Pricing','foot.privacy':'Privacy Policy','foot.terms':'Terms of Service',
        'foot.cookies':'Cookie Policy','foot.rigor':'Rigor Standard','foot.free-tier':'Free-Tier Promise',
        'foot.report':'🐛 Report an error or suggestion',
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
        'privacy.updated':'Last updated October 16, 2026',
        'privacy.intro':'ClipSAT is an educational mathematics platform by Mr. Mohamed Abdallah. We believe in privacy by design, minimal data collection, and full transparency. This policy explains what data exists, how it is processed, and your rights, in compliance with the Saudi Personal Data Protection Law (PDPL) and international standards.',
        'privacy.h3-device':'What\'s stored on your device',
        'privacy.li-device1':'Progress, streaks, mistake log, and dark-mode preference are saved in your browser\'s local storage. They remain on your device by default and are not transmitted without your explicit action.',
        'privacy.li-device2':'If you use the ClipSAT AI Tutor, your questions are processed through a secure server proxy to generate mathematical explanations; prompts are not used to train public foundation models without consent.',
        'privacy.h3-cloud':'User Accounts & Cloud Sync',
        'privacy.cloud-intro':'ClipSAT offers optional user accounts and cloud synchronization backed by Supabase with Row Level Security (RLS) to keep your progress synced across devices.',
        'privacy.h3-counter':'Visitor counter & cookieless analytics',
        'privacy.counter':'The home page displays a live visit count stored in our Supabase backend. Each browser tab increments the shared counter at most once per session using session storage. Infrastructure providers process IP addresses strictly for operational routing, rate limiting, and security.',
        'privacy.h3-ads':'Advertising & cookies',        'privacy.ads':'ClipSAT may show student-safe, non-personalized ads (TFCD=1, NPA=1) served by Google AdSense after opt-in consent. You may manage advertising settings at <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google Ads Settings</a>.',
        'privacy.h3-forms':'Google Forms integration',
        'privacy.forms-intro':'Teachers can optionally connect a Google account to turn a ClipSAT-generated quiz into a Google Form. This is entirely opt-in:',
        'privacy.forms-li1':'ClipSAT requests only minimal permissions to create a Form and save question diagrams to a teacher\'s Google Drive (scoped strictly to files ClipSAT itself creates).',
        'privacy.forms-li2':'Question diagrams containing complex math are saved to the teacher\'s Google Drive with restricted permissions by default. Link-sharing is only enabled if the teacher explicitly opts in so Google Forms can display diagrams to students.',
        'privacy.forms-li3':'Google Forms creation runs directly from the browser; student Form responses are never stored by ClipSAT. When linked via Google Sign-In, the OAuth refresh token is encrypted inside Supabase Vault (pgsodium) and deleted immediately on account removal.',
        'privacy.forms-li4':'Any score results shown inside ClipSAT are fetched live from Google and not stored on ClipSAT servers.',
        'privacy.forms-li5':'Google\'s own Privacy Policy governs data once requests reach Google — see <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">policies.google.com/privacy</a>.',
        'privacy.forms-li6':'A teacher can revoke ClipSAT\'s access at any time from their <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener">Google Account permissions</a> page.',
        'privacy.h3-thirdparty':'Third-party links',
        'privacy.thirdparty':'External links take you to third-party services, each governed by its own privacy policy.',
        'privacy.h3-contact':'Contact',
        'privacy.contact-p':'Questions about this policy can be sent via email to <a href="mailto:support@clipsat.org">support@clipsat.org</a>, or via <a href="https://wa.me/966597688647" target="_blank" rel="noopener">WhatsApp</a> or <a href="https://t.me/ClipSAT22" target="_blank" rel="noopener">Telegram</a>.',
        'terms.h2':'Terms of Service',
        'terms.updated':'Last updated November 1, 2026',
        'terms.intro':'By accessing or using ClipSAT ("the Platform"), you agree to these Terms of Service. If you do not agree, please do not use the Platform.',
        'terms.free':'ClipSAT provides free access to foundational mathematics lessons, proofs, formula sheets, question banks, and interactive visualizers across all 31 curriculum tracks. Under our Free-Tier Promise, content that is free today will remain free and will never be moved behind a paywall.',
        'terms.h3-content':'4. Acceptable Use of Content & Copyright',
        'terms.content':'Study notes, dynamic explorers, and practice problems are provided for personal academic use and classroom teaching. Downloaded packets and worksheets may be printed for personal study or non-commercial classroom distribution; commercial resale or unauthorized redistribution is strictly prohibited.',
        'terms.h3-guarantee':'5. Educational Study Aid & No Guarantee of Scores',
        'terms.guarantee':'ClipSAT is an educational study aid designed to reinforce mathematical understanding. Use of the platform does not guarantee any specific examination score or percentile. Users should consult official exam bodies (Cambridge International, College Board, ACT, IB, or Qiyas) for authoritative syllabi and regulations.',
        'terms.h3-ai':'3. ClipSAT AI Tutor Disclaimer',
        'terms.ai':'The "ClipSAT AI Tutor" is an automated artificial intelligence assistant, not Mr. Mohamed Abdallah or a licensed human tutor. AI-generated explanations and math solutions may occasionally contain inaccuracies or omissions. The AI tutor is provided solely as a supplementary learning tool; you should independently verify important derivation steps, formulas, and final answers.',
        'terms.h3-paid':'2. ClipSAT Plus Subscriptions, Billing & 14-Day Refund Policy',
        'terms.paid':'ClipSAT Plus is an optional convenience tier offering cross-device cloud synchronization, expanded spaced-repetition synchronization, and a 10× expanded daily AI Tutor allowance (200 daily credits vs. 20 free daily credits).',
        'terms.h3-contact':'6. Contact & Support',
        'terms.contact-p':'Questions can be sent via email to <a href="mailto:support@clipsat.org">support@clipsat.org</a>, or via <a href="https://wa.me/966597688647" target="_blank" rel="noopener">WhatsApp</a> or <a href="https://t.me/ClipSAT22" target="_blank" rel="noopener">Telegram</a>.',
        'cookies.h2':'Cookie Policy',
        'cookies.updated':'Last updated November 1, 2026',
        'cookies.intro':'ClipSAT uses essential browser local storage for your learning progress, and with your consent, may load advertising or analytics cookies. This page explains what is stored, why, and how to manage your preferences.',
        'cookies.h3-stores':'Essential storage',
        'cookies.stores':'Your progress, streaks, mistake log, flashcard review schedule, and dark-mode preference are saved using your browser\'s local storage. This data stays on your device and can be cleared at any time from your browser settings.',
        'cookies.h3-counter':'Visitor counter',
        'cookies.counter':'The home page shows a live visit count stored in our Supabase backend. Each browser tab counts one visit using session storage (cleared automatically when the tab closes). No personal identifiers are stored.',
        'cookies.h3-embeds':'Third-party embeds',
        'cookies.embeds':'External links take you to third-party services, each governed by its own privacy and cookie policies.',
        'cookies.h3-changes':'If this changes',
        'cookies.changes':'If cookie practices change, this policy will be updated before changes take effect.',
        'cookies.h3-contact':'Contact',
        'cookies.contact-p':'Questions about this policy can be sent to <a href="mailto:support@clipsat.org">support@clipsat.org</a>, or via <a href="https://wa.me/966597688647" target="_blank" rel="noopener">WhatsApp</a> or <a href="https://t.me/ClipSAT22" target="_blank" rel="noopener">Telegram</a>.',
        /* Qudrat ch.1 "Arithmetic & Number Sense" — Pillar 4 Scale-phase pilot,
           first chapter of actual chapter CONTENT (not just site chrome) to be
           translated. Deliberately scoped to one chapter: chapter prose/proofs
           are exam-critical and need a subject-matter reviewer before this
           pattern is applied to the rest of Qudrat/Tahsili — see roadmap. */
        'qud.arith.title':'Arithmetic & Number Sense',
        'qud.arith.intro':'The foundation: order of operations, fractions, factors and multiples, and quick estimation.',
        'qud.arith.ref-label':'▲ Reference — Number facts',
        'qud.arith.ref-body':"Follow order of operations (brackets, powers, ×÷, +−). To compare fractions, cross-multiply or use a common denominator. A number's prime factorisation reveals its factors, GCD and LCM.",
        'qud.arith.card-order-t':'Order','qud.arith.card-order-b':'brackets → powers → ×÷ → +−',
        'qud.arith.card-compare-t':'Compare','qud.arith.card-percent-t':'Percent','qud.arith.card-average-t':'Average',
        'qud.arith.ex1a-label':'Worked example 1.A',
        'qud.arith.ex1a-p1':'Which is larger, \\( \\tfrac23 \\) or \\( \\tfrac35 \\)?',
        'qud.arith.ex1a-p2':'Cross-multiply: \\( 2\\times5=10 \\) versus \\( 3\\times3=9 \\). Since \\( 10>9 \\),',
        'qud.arith.ex1b-label':'Worked example 1.B',
        'qud.arith.ex1b-p1':'Find \\( 15\\% \\) of \\( 200 \\).',
        'qud.arith.practice-label':'Practice Problem',
        'qud.arith.practice-q':'What is \\(\\dfrac{5}{6}+\\dfrac{7}{9}-\\dfrac{1}{3}\\)?',
        'qud.arith.practice-solution':'LCD\\(=18:\\quad\\dfrac{15}{18}+\\dfrac{14}{18}-\\dfrac{6}{18}=\\dfrac{23}{18}=1\\dfrac{5}{18}.\\)',

        'ix.badge.mt':'Matching','ix.mt.allMatched':'🎉 All pairs matched!',
        'ix.badge.tf':'True / False','ix.tf.trueCorrect':'✓ True — ','ix.tf.falseCorrect':'✓ False — ','ix.tf.true':'True','ix.tf.false':'False',
        'ix.badge.sb':'Step Builder','ix.sb.hintPrefix':'Hint: ','ix.sb.checkAnswers':'Check Answers','ix.sb.showAnswers':'Show answers',
        'ix.sb.allCorrect':'✓ All {n} steps correct!','ix.sb.someCorrect':'{ok}/{total} correct. Hints: ','ix.sb.stepN':'Step {n}: ',
        'exp.interactive':'interactive','exp.viewAsData':'📊 View as data (non-visual equivalent)',
        'exp.quantity':'quantity','exp.value':'value',

        'qud.about.title':'Test format & strategy',
        'qud.about.intro':'The General Aptitude Test (GAT — <span dir="rtl">القدرات العامة</span>, "Qudrat") is administered by Qiyas. Alongside a verbal section it has a <strong>quantitative</strong> section that measures reasoning with numbers rather than memorised content.',
        'qud.about.expect-label':'What to expect',
        'qud.about.expect-body':'Questions are multiple choice and are answered <strong>without a calculator</strong>, so speed and clean mental methods matter as much as the mathematics. The quantitative material draws on arithmetic, algebra, geometry and data — at roughly a middle- to early-secondary level — plus a distinctive <strong>quantitative-comparison</strong> question type covered in Chapter 5.',
        'qud.about.map-label':'GAT Qudrat — Quantitative Section Map',
        'qud.about.map-th-chapter':'Chapter','qud.about.map-th-topics':'Topics tested','qud.about.map-th-share':'Typical share',
        'qud.about.map-r1-ch':'1 — Arithmetic','qud.about.map-r1-tp':'Operations, fractions, LCM/GCD, estimation',
        'qud.about.map-r2-ch':'2 — Ratios & %','qud.about.map-r2-tp':'Part:whole ratios, percentage change, proportions',
        'qud.about.map-r3-ch':'3 — Algebra','qud.about.map-r3-tp':'Linear equations, systems, expansion, substitution',
        'qud.about.map-r4-ch':'4 — Geometry','qud.about.map-r4-tp':'Perimeter, area, angles, triangles, circles',
        'qud.about.map-r5-ch':'5 — QC Questions','qud.about.map-r5-tp':'Compare Quantity A vs B; 4-choice response',
        'qud.about.map-r6-ch':'6 — Sequences','qud.about.map-r6-tp':'Arithmetic/geometric nth term, visual patterns',
        'qud.about.map-r7-ch':'7 — Data & Probability','qud.about.map-r7-tp':'Mean, median, mode; table reading; basic probability',
        'qud.about.map-footer':'<strong>Format:</strong> Multiple choice, no calculator. Questions are in Arabic. Key strategy: estimate first, test special values on QC questions.',
        'qud.about.card-format-t':'Format','qud.about.card-format-v':'multiple choice',
        'qud.about.card-calc-t':'Calculator','qud.about.card-calc-v':'not permitted',
        'qud.about.card-skills-t':'Skills','qud.about.card-skills-v':'arithmetic · algebra · geometry · data',
        'qud.about.card-sig-t':'Signature','qud.about.card-sig-v':'quantitative comparisons',
        'qud.about.habits-label':'▲ Three habits that save time',
        'qud.about.habits-body':'Estimate before computing; keep fractions instead of converting to decimals where possible; and on comparison questions, test convenient values (such as \\( 0 \\), \\( 1 \\), and a negative) before committing to an answer.',
        'qud.about.practice-label':'Practice Problem',
        'qud.about.practice-q':'A student answers 36 out of 45 questions correctly. What percentage is that?',

        'qud.ratio.title':'Ratios, Proportion & Percentages',
        'qud.ratio.intro':'Ratios share a quantity in parts; percentages express change. Both appear constantly on the test, often disguised in word problems.',
        'qud.ratio.ref-label':'▲ Reference — Ratio & percent',
        'qud.ratio.ref-body':'To split a total in ratio \\( a:b \\), there are \\( a+b \\) equal parts. Percentage change is \\( \\dfrac{\\text{new}-\\text{old}}{\\text{old}}\\times100\\% \\). A rise of \\( p\\% \\) then a fall of \\( p\\% \\) does <em>not</em> return to the start.',
        'qud.ratio.exp1-intro':'Adjust the two parts of the ratio below and watch how a total of 120 divides between them.',
        'qud.ratio.exp1-et':'⊙ Explorer · Sharing in a ratio',
        'qud.ratio.exp1-aria':'A bar of total 120 split between two parts of an adjustable ratio',
        'qud.ratio.exp1-caption':'The split of the total by the current ratio',
        'qud.ratio.exp1-ctrl-a':'Part <b>a =</b>','qud.ratio.exp1-ctrl-a-aria':'Part a',
        'qud.ratio.exp1-ctrl-b':'Part <b>b =</b>','qud.ratio.exp1-ctrl-b-aria':'Part b',
        'qud.ratio.exp1-readout-a':'first share','qud.ratio.exp1-readout-b':'second share',
        'qud.ratio.exp1-note':'Each part is \\( \\tfrac{120}{a+b} \\); the shares are \\( a \\) and \\( b \\) of those parts.',
        'qud.ratio.exp2-intro':'Now fix an original value of 80 and slide the new value to read the percentage change directly.',
        'qud.ratio.exp2-et':'⊙ Explorer · Percentage change',
        'qud.ratio.exp2-aria':'Two bars comparing an original value of 80 with an adjustable new value',
        'qud.ratio.exp2-caption':'Original and new values, and the percent change',
        'qud.ratio.exp2-ctrl-pre':'New value =','qud.ratio.exp2-ctrl-post':'(original 80)','qud.ratio.exp2-ctrl-aria':'New value',
        'qud.ratio.exp2-readout':'percentage change',
        'qud.ratio.exp2-note':'\\( \\dfrac{\\text{new}-80}{80}\\times100\\% \\). Equal bars mean \\( 0\\% \\) change.',
        'qud.ratio.card-share-t':'Share','qud.ratio.card-pctchange-t':'% change','qud.ratio.card-increase-t':'Increase','qud.ratio.card-decrease-t':'Decrease',
        'qud.ratio.ex2a-label':'Worked example 2.A',
        'qud.ratio.ex2a-p1':'Share \\( 150 \\) in the ratio \\( 2:3 \\).',
        'qud.ratio.ex2a-p2':'Five parts, each \\( 30 \\):',
        'qud.ratio.ex2b-label':'Worked example 2.B',
        'qud.ratio.ex2b-p1':'A price of \\( 100 \\) rises \\( 10\\% \\), then falls \\( 10\\% \\). Find the final price.',
        'qud.ratio.practice-label':'Practice Problem',
        'qud.ratio.practice-q':'A class has boys to girls in the ratio 3:5. If there are 40 girls, how many students in total?',
        'qud.ratio.practice-solution':'Total parts\\(=3+5=8.\\quad\\)Total students\\(=8\\times8=64.\\)',

        'qud.algebra.title':'Algebra Essentials',
        'qud.algebra.intro':'Linear equations, simple systems, expansion and substitution — the algebra that the quantitative section relies on.',
        'qud.algebra.ref-label':'▲ Reference — Working with unknowns',
        'qud.algebra.ref-body':'Solve a linear equation by isolating the variable. A system of two equations can be solved by elimination or substitution. Expand \\( (x+a)(x+b)=x^2+(a+b)x+ab \\).',
        'qud.algebra.card-linear-t':'Linear','qud.algebra.card-expand-t':'Expand',
        'qud.algebra.card-system-t':'System','qud.algebra.card-system-v':'eliminate or substitute',
        'qud.algebra.card-powers-t':'Powers',
        'qud.algebra.ex3a-label':'Worked example 3.A',
        'qud.algebra.ex3a-p1':'Solve \\( 2x+5=17 \\).',
        'qud.algebra.ex3b-label':'Worked example 3.B',
        'qud.algebra.ex3b-p1':'If \\( x+y=10 \\) and \\( x-y=4 \\), find \\( x \\).',
        'qud.algebra.ex3b-p2':'Add the equations: \\( 2x=14 \\).',
        'qud.algebra.practice-label':'Practice Problem',
        'qud.algebra.practice-q':'Solve: \\(2x+y=11\\) and \\(x-y=1.\\)',
        'qud.algebra.practice-solution1':'Add: \\(3x=12\\Rightarrow x=4.\\)',

        'rail.chapters':'Chapters','rail.practiceSet':'Practice set','rail.testGenerator':'Test generator','rail.downloads':'Downloads',
        'qud.rail.ratio':'Ratios & Percentages','qud.rail.geometry':'Geometry & Measurement',
        'qud.rail.compare':'Quantitative Comparisons','qud.rail.patterns':'Sequences & Patterns',
        'qud.rail.data':'Data & Probability','qud.rail.word':'Word Problems & Reasoning',
        'tah.rail.algebra':'Algebra & Equations','tah.rail.functions':'Functions',
        'tah.rail.sequences':'Sequences & Series','tah.rail.trig':'Trigonometry',
        'tah.rail.geometry':'Geometry & Coordinates','tah.rail.calc1':'Limits & Derivatives',
        'tah.rail.calc2':'Integration & Applications','tah.rail.explog':'Exponentials & Logarithms',
        'tah.rail.stats':'Statistics & Probability',

        'qud.geo.intro':'Angles, triangles, area, perimeter and volume — applied quickly, usually without a calculator.',
        'qud.geo.ref-label':'▲ Reference — Shapes & space',
        'qud.geo.ref-body':'Triangle angles sum to \\( 180^{\\circ} \\); a quadrilateral to \\( 360^{\\circ} \\). Pythagoras: \\( a^2+b^2=c^2 \\). Circle area \\( \\pi r^2 \\), circumference \\( 2\\pi r \\).',
        'qud.geo.card-triangle-t':'Triangle','qud.geo.card-triangle-v':'angles',
        'qud.geo.card-rect-t':'Rectangle','qud.geo.card-circle-t':'Circle','qud.geo.card-pyth-t':'Pythagoras',
        'qud.geo.ex4a-label':'Worked example 4.A',
        'qud.geo.ex4a-p1':'A right triangle has legs \\( 6 \\) and \\( 8 \\). Find the hypotenuse.',
        'qud.geo.ex4b-label':'Worked example 4.B',
        'qud.geo.ex4b-p1':'Find the area of a circle with \\( r=7 \\), taking \\( \\pi=\\tfrac{22}{7} \\).',
        'qud.geo.practice-label':'Practice Problem',
        'qud.geo.practice-q':'A rectangle has length \\((2x+3)\\) cm and width \\((x+1)\\) cm with perimeter 38 cm. Find the area.',
        'qud.geo.practice-solution2':'Length\\(=13\\) cm, Width\\(=6\\) cm. Area\\(=78\\) cm\\(^2.\\)',

        'qud.compare.intro':'The question type most associated with Qudrat: two quantities, <strong>A</strong> and <strong>B</strong>, and a single decision to make.',
        'qud.compare.def-label':'● The four responses',
        'qud.compare.def-body':'Choose: <strong>A &gt; B</strong>, <strong>A &lt; B</strong>, <strong>A = B</strong>, or <strong>cannot be determined</strong> — the last when the relationship changes depending on unknown values. Always test convenient numbers before deciding.',
        'qud.compare.exp-intro':'Here \\( A=2x \\) and \\( B=x+3 \\). Slide \\( x \\): notice the order of A and B <em>flips</em>, so with \\( x \\) unknown the honest answer is "cannot be determined".',
        'qud.compare.exp-et':'⊙ Explorer · A vs B',
        'qud.compare.exp-aria':'A number line comparing quantity A equals 2x with quantity B equals x plus 3',
        'qud.compare.exp-caption':'Quantity A and B at the current x, and how the relation changes across x',
        'qud.compare.exp-th-relation':'relation',
        'qud.compare.exp-ctrl-aria':'Value of x',
        'qud.compare.exp-readout-rel':'relationship',
        'qud.compare.exp-note':'They are equal at \\( x=3 \\); to the left \\( B \\) leads, to the right \\( A \\) leads.',
        'qud.compare.ex5a-label':'Worked example 5.A',
        'qud.compare.ex5a-p1':'<strong>A:</strong> \\( 25\\% \\) of \\( 80 \\). &nbsp; <strong>B:</strong> \\( 20 \\). Compare.',
        'qud.compare.ex5a-p2':'\\( 25\\% \\) of \\( 80=20 \\), so',
        'qud.compare.ex5b-label':'Worked example 5.B',
        'qud.compare.ex5b-p1':'<strong>A:</strong> \\( x \\). &nbsp; <strong>B:</strong> \\( x^{2} \\), for a real number \\( x \\). Compare.',
        'qud.compare.ex5b-p2':'If \\( x=\\tfrac12 \\) then \\( B&lt;A \\); if \\( x=2 \\) then \\( B&gt;A \\). Therefore',
        'qud.compare.strategy-label':'▲ Quantitative comparison strategy',
        'qud.compare.strategy-body':'Each QC question gives two quantities, A and B. You choose: A&gt;B, B&gt;A, A=B, or cannot be determined. Plug in special values (0, 1, −1, fractions) to test.',
        'qud.compare.card-s1-t':'Strategy 1','qud.compare.card-s1-v':'Simplify both columns algebraically before comparing',
        'qud.compare.card-s2-t':'Strategy 2','qud.compare.card-s2-v':'Plug in 0, 1, −1, ½ to check if relationship is constant',
        'qud.compare.card-s3-t':'Strategy 3','qud.compare.card-s3-v':'If a variable could make either column larger: "cannot determine"',
        'qud.compare.card-tip-t':'Geometry tip','qud.compare.card-tip-v':'Draw a diagram; do not assume figures are to scale',
        'qud.compare.ex-generic-label':'Worked example',
        'qud.compare.ex-generic-p1':'Column A: \\( x^2 \\). Column B: \\( x \\). Compare.',
        'qud.compare.ex-generic-p2':'If \\( x=2 \\): \\( 4&gt;2 \\). If \\( x=\\frac{1}{2} \\): \\( \\frac{1}{4}&lt;\\frac{1}{2} \\). If \\( x=0 \\): equal. → Cannot be determined.',
        'qud.compare.practice-label':'Practice Problem',
        'qud.compare.practice-q':'<strong>Quantity A:</strong> \\((x-3)^2\\) &nbsp; <strong>Quantity B:</strong> \\(x^2-6x+9\\) for any real \\(x\\). Compare.',
        'qud.compare.practice-solution1':'Expand A: \\((x-3)^2=x^2-6x+9.\\)',
        'qud.compare.practice-solution2':'<strong>A = B</strong> (always).',
        'nav.overview':'Overview','nav.signIn':'Sign in','nav.studyTools':'Study Tools',
        'nav.teacherSection':'Teacher & Classroom','nav.classroomView':'Classroom View',
        'nav.menu':'Menu','nav.close':'Close','nav.formulasUpper':'FORMULAS',
        'calc.loading':'Loading graphing calculator…',
        'Algebra':'Algebra','Calculus':'Calculus','Differentiation':'Differentiation',
        'Functions':'Functions','Geometry':'Geometry','Integration':'Integration',
        'Kinematics':'Kinematics','Mensuration':'Mensuration','Number':'Number',
        'Precalculus':'Precalculus','Probability':'Probability','Quadratics':'Quadratics',
        'Series':'Series','Statistics':'Statistics','Trigonometry':'Trigonometry','Vectors':'Vectors',
        'cookies.li-local':'<strong>Local Storage:</strong> Your chapter progress, study streaks, accuracy metrics, mistake log, flashcard review intervals, and dark-mode appearance preference are stored locally on your device. If you use cloud accounts, your secure authentication session token is also retained locally so you do not need to sign in on every visit. This data is never sold to third parties and can be cleared through your browser settings.',
        'cookies.li-session':'<strong>Session Storage:</strong> The home page visitor counter uses a temporary session key to ensure page navigation within a single tab does not inflate the public visitor tally. This value clears automatically when you close your browser tab.',
        'cookies.h3-consent':'2. Cookie Consent & Third-Party Cookies',
        'cookies.consent-body':'To help maintain free access to our mathematical resources, ClipSAT may serve contextual or relevant advertisements via Google Ads or measure aggregate usage via privacy-focused analytics:',
        'cookies.li-essential':'<strong>Essential Only:</strong> If you decline non-essential cookies on our consent banner, no advertising or cross-site tracking cookies are set. Only necessary storage for your learning tools remains active.',
        'cookies.li-accepted':'<strong>Accept All:</strong> If you accept cookies, Google AdSense may serve contextual, non-personalized advertisements configured with child-directed protections (<code>TFCD=1</code>, <code>NPA=1</code>) suitable for K-12 learners.',
        'cookies.li-controls':'<strong>Control & Withdraw Consent:</strong> You can change or revoke your consent anytime by clicking <button type="button" class="cookie-link-inline" onclick="window.openCookieConsent&&window.openCookieConsent()" style="background:none;border:none;color:var(--indigo);text-decoration:underline;cursor:pointer;font-size:inherit;padding:0">Cookie Settings</button> in the website footer.',
        'privacy.cloud-li1':'<strong>Authentication:</strong> Sign-in uses passwordless email magic links or one-time verification codes, or Google OAuth sign-in. We do not store plaintext passwords.',
        'privacy.cloud-li2':'<strong>Database & Row Level Security:</strong> Synchronized study records (such as completed lessons, mistake items, and spaced repetition schedules) are stored in a managed PostgreSQL database hosted by Supabase. Access is governed by strict database Row Level Security (RLS) policies, ensuring only your authenticated session can access or modify your personal records.',
        'privacy.cloud-li3':'<strong>Infrastructure & IP Logging:</strong> When your device connects to our cloud infrastructure or APIs (such as Supabase or Cloudflare), servers process your device\'s IP address and standard HTTP request headers as an inherent technical requirement of internet routing. These logs are maintained by our hosting processors strictly for security auditing, DDoS mitigation, and rate limiting, and are routinely purged after operational retention periods (typically up to 30 days). ClipSAT does not sell or cross-track IP logs.',
        'privacy.cloud-li4':'<strong>Account & Data Deletion:</strong> Signed-in users can permanently delete their cloud account and all synchronized records immediately from the Cloud Sync menu, or by emailing <a href="mailto:support@clipsat.org">support@clipsat.org</a>. Deletion requests are fulfilled immediately via self-service or within 30 days by email.',
        'privacy.h3-ai':'3. ClipSAT AI Tutor & Practice Generation',
        'privacy.ai-intro':'When you interact with the ClipSAT AI Tutor or generate AI practice questions:',
        'privacy.ai-li1':'<strong>Server-Side Proxy:</strong> All requests route through a secure server proxy (Supabase Edge Functions). Model provider API keys (Google Gemini, Groq, OpenAI, and OpenRouter for optional cloud voice narration) are secured server-side and never exposed to the client.',
        'privacy.ai-li2':'<strong>Data Protection & Rate Limits:</strong> Requests are gated behind authenticated user sessions, with server-side quotas, per-IP rate limiting, character length limits, and automated content safety filters to prevent abuse and protect student safety.',
        'privacy.ai-li3':'<strong>Pedagogical Purpose Limitation:</strong> Prompts and math questions are processed solely to generate pedagogical explanations and tailored practice exercises. Your questions are not used to train public foundation models without consent.',
        'privacy.ai-li4':'<strong>AI Disclaimer:</strong> Explanations are AI-generated and may occasionally contain inaccuracies. The AI Tutor is a supplemental study aid, not a human tutor or a substitute for teacher instruction.',
        'privacy.h3-cookies':'5. Advertising, Analytics & Cookie Consent',
        'privacy.cookies-body':'ClipSAT uses essential browser storage to save your learning progress. With your permission via our cookie consent banner, third-party advertising cookies (such as Google Ads) or analytics scripts may be loaded to support free access to our curriculum:',
        'privacy.cookies-li1':'<strong>Opt-In & Student-Safe Advertising:</strong> Non-essential advertising and analytics scripts are blocked until you click "Accept All" on the cookie consent banner. When enabled, Google AdSense is configured with child-directed treatment (<code>TFCD=1</code>) and non-personalized ads (<code>NPA=1</code>) to protect K-12 learners. If you choose "Essential Only", only necessary local storage is utilized.',
        'privacy.cookies-li2':'<strong>Changing Consent:</strong> You can change or revoke your cookie choices at any time by clicking <button type="button" class="cookie-link-inline" onclick="window.openCookieConsent&&window.openCookieConsent()" style="background:none;border:none;color:var(--indigo);text-decoration:underline;cursor:pointer;font-size:inherit;padding:0">Cookie Settings</button> in the site footer.',
        'privacy.cookies-li3':'You may also manage personalized advertising preferences directly at <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google Ads Settings</a>.',
        'privacy.h3-pdpl':'6. Saudi Personal Data Protection Law (PDPL) Compliance',
        'privacy.pdpl-intro':'For users in the Kingdom of Saudi Arabia, ClipSAT complies with the principles of the Personal Data Protection Law (Royal Decree No. M/19 and amended by Royal Decree No. M/148):',
        'privacy.pdpl-li1':'<strong>Fair and Lawful Processing:</strong> Personal data is processed fairly, lawfully, and transparently based on user consent.',
        'privacy.pdpl-li2':'<strong>Purpose Limitation:</strong> We collect and process data solely for providing educational content, tracking study progress, and powering interactive learning tools.',
        'privacy.pdpl-li3':'<strong>Data Minimization:</strong> We restrict collection to the minimum data strictly required to deliver our educational services.',
        'privacy.pdpl-li4':'<strong>User Rights:</strong> Under the PDPL, you have the right to be informed about the data collected, access your data, request corrections, request destruction or erasure of your data, and withdraw consent at any time.',
        'terms.h3-free':'1. Core Content & Free-Tier Promise',
        'terms.li-billing':'<strong>Billing:</strong> Subscriptions are billed in Saudi Riyals (SAR) on an annual (75 SAR/year) or monthly (15 SAR/month) basis.',
        'terms.li-refund':'<strong>14-Day Money-Back Guarantee:</strong> If you are not completely satisfied with ClipSAT Plus, you may cancel your subscription within fourteen (14) days of your initial purchase or renewal to receive a full refund, no questions asked. To request a refund, contact <a href="mailto:support@clipsat.org">support@clipsat.org</a> with your purchase details.',
        'terms.li-cancellation':'<strong>Cancellation & Reversion:</strong> You may cancel your subscription at any time. Upon expiration, your account seamlessly reverts to the permanent free tier with all your local progress intact.'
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
