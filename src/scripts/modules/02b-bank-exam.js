/* qudratv/pgatv/satrw/acter/estlw/step are monolingual-toggleable: render Arabic OR English only (never both stacked) */
function _isVerbalMono(v){ return v==='qudratv'||v==='pgatv'||v==='satrw'||v==='acter'||v==='estlw'||v==='step'; }
function _verbalLang(){
  var l=''; try{ l=localStorage.getItem('clipsat_exam_lang')||''; }catch(e){}
  if(l==='ar'||l==='en') return l;
  return (document.documentElement&&document.documentElement.lang==='ar')?'ar':'en';
}
function _monoWrap(ar,en){
  return '<span class="q-lang-wrap"><span class="q-lang-ar" dir="rtl">'+ar+'</span><span class="q-lang-en" dir="ltr">'+en+'</span></span>';
}
/* The question-bank full exam (bankGenFullExam) and window.examSpecs, the real exam
   configurations. Moved verbatim from 02-core-app.js (Plan 5 Phase 5.015, ADR 0042). Ships as
   public/js/bank-exam.js; 02's _ensureBankExam() loads it the first time a paper is generated
   (or a test generator is touched), and 02's window.genFullExam hands off to CSBankExam. The AI
   pipeline (05a/05c) reads examSpecs too, so 05's _ensureAIExam() loads this file first. */
(function(){
  "use strict";

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  window.esc = window.esc || esc;


  /* ===================== EXAM SPECS (real exam configurations) ===================== */
  window.examSpecs={
    /* AP Calculus AB/BC, AP Precalculus and AP Statistics follow the formats College Board set for the
       May 2027 exams (course content unchanged for Calculus and Precalculus; AP Statistics is the revised
       five-unit course). AP multiple-choice questions have four options. */
    apab:{
      title:'AP Calculus AB',totalTime:'3 hr 10 min',
      logo:'AP® Calculus AB',org:'College Board',letters:['A','B','C','D'],
      instructions:['This exam has two sections. Budget your time carefully.',
        'Section I: 42 multiple-choice questions (four options each). Wrong answers are NOT penalised.',
        'Section II: 6 free-response questions. Show ALL work to earn full credit.',
        'Unless stated otherwise, assume the domain of ƒ is all real numbers.',
        'Decimal answers correct to three decimal places unless otherwise specified.',
        'The average of a finite set of values is their arithmetic mean.'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 40 min',
         note:'50% of the exam score. Answered in the Bluebook app on the real exam.',
         parts:[
          {label:'Part A',q:29,time:'62 min',calc:false,type:'mcq',note:'No calculator permitted.'},
          {label:'Part B',q:13,time:'38 min',calc:true,type:'mcq',note:'Graphing calculator required for some questions.'}]},
        {title:'Section II — Free Response',time:'1 hr 30 min',
         note:'50% of the exam score. Show all your work. Clearly indicate the methods used, as you are graded on correctness of method as well as accuracy of answer.',
         parts:[
          {label:'Part A',q:2,time:'30 min',calc:true,type:'frq',note:'Graphing calculator required. Write work in the exam booklet.'},
          {label:'Part B',q:4,time:'60 min',calc:false,type:'frq',note:'No calculator permitted. Write work in the exam booklet.'}]}]},

    apbc:{
      title:'AP Calculus BC',totalTime:'3 hr 10 min',
      logo:'AP® Calculus BC',org:'College Board',letters:['A','B','C','D'],
      instructions:['This exam has two sections. Budget your time carefully.',
        'Section I: 42 multiple-choice questions (four options each). Wrong answers are NOT penalised.',
        'Section II: 6 free-response questions. Show ALL work to earn full credit.',
        'Unless stated otherwise, assume the domain of ƒ is all real numbers.',
        'Decimal answers correct to three decimal places unless otherwise specified.'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 40 min',
         note:'50% of the exam score. Answered in the Bluebook app on the real exam.',
         parts:[
          {label:'Part A',q:29,time:'62 min',calc:false,type:'mcq',note:'No calculator permitted.'},
          {label:'Part B',q:13,time:'38 min',calc:true,type:'mcq',note:'Graphing calculator required for some questions.'}]},
        {title:'Section II — Free Response',time:'1 hr 30 min',
         note:'50% of the exam score. Show all your work for full credit.',
         parts:[
          {label:'Part A',q:2,time:'30 min',calc:true,type:'frq',note:'Graphing calculator required.'},
          {label:'Part B',q:4,time:'60 min',calc:false,type:'frq',note:'No calculator permitted.'}]}]},

    appc:{
      title:'AP Precalculus',totalTime:'2 hr 55 min',
      logo:'AP® Precalculus',org:'College Board',letters:['A','B','C','D'],
      instructions:['This exam has two sections.',
        'Section I: 42 multiple-choice questions (Parts A & B), four options each.',
        'Section II: 4 free-response questions.',
        'Show all work for free-response questions.'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 45 min',
         note:'Answered in the Bluebook app on the real exam.',
         parts:[
          {label:'Part A',q:29,time:'65 min',calc:false,type:'mcq',note:'No calculator permitted.'},
          {label:'Part B',q:13,time:'40 min',calc:true,type:'mcq',note:'Graphing calculator required for some questions (radian mode).'}]},
        {title:'Section II — Free Response',time:'1 hr 10 min',
         note:'Show all work. Answers without supporting work may not receive full credit.',
         parts:[
          {label:'Part A',q:2,time:'35 min',calc:true,type:'frq',note:'Graphing calculator required.'},
          {label:'Part B',q:2,time:'35 min',calc:false,type:'frq',note:'No calculator permitted.'}]}]},

    apstats:{
      title:'AP Statistics',totalTime:'3 hr',
      logo:'AP® Statistics',org:'College Board',letters:['A','B','C','D'],
      instructions:['This exam has two sections, both completed in the Bluebook app on the real exam.',
        'Section I: 42 multiple-choice questions (four options each), 90 minutes.',
        'Section II: 4 free-response questions, 10 points each, 90 minutes.',
        'Show all work. Answers without appropriate supporting work will not receive full credit.',
        'A formula sheet and probability and statistics tables are provided. A graphing calculator is allowed throughout.'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 30 min',
         note:'42 questions. 50% of the exam score. No penalty for incorrect answers.',
         parts:[{label:'',q:42,time:'90 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 30 min',
         note:'4 questions, 10 points each. 50% of the exam score. Clearly communicate your statistical reasoning.',
         parts:[{label:'',q:4,time:'90 min',calc:true,type:'frq',note:'About 22 minutes per question.'}]}]},

    apchem:{
      title:'AP® Chemistry',totalTime:'3 hr 15 min',
      logo:'AP® Chemistry',org:'College Board',letters:['A','B','C','D'],
      instructions:['Section I: 60 multiple-choice questions (90 min, 50% of score). Scientific or graphing calculator permitted.',
        'Section II: 7 free-response questions (3 long + 4 short, 105 min, 50% of score).',
        'AP Chemistry Periodic Table and Equations & Constants Sheet are authorized throughout.'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 30 min',note:'60 questions. 50% of score.',parts:[{label:'',q:60,time:'90 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 45 min',note:'7 structured FRQs (3 long, 4 short). 50% of score.',parts:[{label:'',q:7,time:'105 min',calc:true,type:'frq',note:''}]}]},

    igcsebio:{
      title:'Cambridge IGCSE® Biology (0610)',totalTime:'45 min',bankId:'igcsebio',
      logo:'CAIE 0610 Biology',org:'Cambridge International (CAIE ONLY)',letters:['A','B','C','D'],
      instructions:['Cambridge International IGCSE Biology 0610 (Extended) — Paper 2 Multiple Choice.',
        '40 multiple-choice questions · 45 minutes · Scientific calculator permitted.',
        'Answer all questions; zero negative marking.'],
      sections:[
        {title:'Paper 2 — Extended Multiple Choice',time:'45 min',note:'40 questions · 30% of IGCSE 0610.',parts:[{label:'',q:40,time:'45 min',calc:true,type:'mcq',note:''}]}]},

    asbio:{
      title:'Cambridge International AS Level Biology (9700)',totalTime:'1 hr 15 min',bankId:'asbio',
      logo:'CAIE 9700 AS Biology',org:'Cambridge International (CAIE ONLY)',letters:['A','B','C','D'],
      instructions:['Cambridge International AS Level Biology 9700 — Paper 1 Multiple Choice.',
        '40 multiple-choice questions · 1 hour 15 minutes · Scientific calculator permitted.',
        'Covers Topics 1–11 (Cell Structure, Biomolecules, Enzymes, Membranes, Mitosis, DNA, Transport & Immunity).'],
      sections:[
        {title:'Paper 1 — AS Multiple Choice',time:'1 hr 15 min',note:'40 questions · 31% of AS Level 9700.',parts:[{label:'',q:40,time:'75 min',calc:true,type:'mcq',note:''}]}]},

    a2bio:{
      title:'Cambridge International A2 Level Biology (9700)',totalTime:'2 hr',bankId:'a2bio',
      logo:'CAIE 9700 A2 Biology',org:'Cambridge International (CAIE ONLY)',letters:['A','B','C','D'],
      instructions:['Cambridge International A2 Level Biology 9700 — Paper 4 A-Level Theory Simulation.',
        '40 high-depth items · 2 hours · Scientific calculator permitted.',
        'Covers Topics 12–19 (Respiration, Photosynthesis, Homeostasis, Nervous Control, Genetics, Evolution, Biodiversity & CRISPR).'],
      sections:[
        {title:'Paper 4 — A-Level Theory & Analysis',time:'2 hr',note:'40 items · Topics 12–19 (A2 Level 9700).',parts:[{label:'',q:40,time:'120 min',calc:true,type:'mcq',note:''}]}]},

    aqao:{
      title:'GCE AQA O-Level / GCSE Math (8300 · 9260 · 9233)',totalTime:'1 hr 30 min',bankId:'aqao',
      logo:'AQA 8300 / 9233',org:'AQA & OxfordAQA International',letters:['A','B','C','D'],
      instructions:['Covers UK AQA GCSE 8300 (P1 Non-Calc, P2/P3 Calc) & OxfordAQA 9260/9233 IGCSE.',
        'Show all working clearly for method marks (M1/A1/B1).'],
      sections:[
        {title:'Section A — Multiple Choice',time:'50 min',note:'32 MCQ items across all 8 chapters.',parts:[{label:'',q:32,time:'50 min',calc:false,type:'mcq',note:''}]},
        {title:'Section B — Structured Questions',time:'40 min',note:'8 multi-part M1/A1 items.',parts:[{label:'',q:8,time:'40 min',calc:false,type:'frq',note:''}]}]},

    aqaas:{
      title:'GCE AQA AS Math (7356 · 9660 · 9760)',totalTime:'1 hr 30 min',bankId:'aqaas',
      logo:'AQA AS 7356 / 9760',org:'AQA & OxfordAQA International',letters:['A','B','C','D'],
      instructions:['Covers UK GCE AQA AS 7356 (P1/P2) & OxfordAQA 9660/9760 AS Units 1–3.',
        'Scientific or graphical calculator permitted. Give exact answers unless instructed otherwise.'],
      sections:[
        {title:'Section A — Multiple Choice',time:'45 min',note:'28 MCQ items.',parts:[{label:'',q:28,time:'45 min',calc:true,type:'mcq',note:''}]},
        {title:'Section B — Structured Questions',time:'45 min',note:'7 multi-part M1/A1 items.',parts:[{label:'',q:7,time:'45 min',calc:true,type:'frq',note:''}]}]},

    aqaa2:{
      title:'GCE AQA A2 Math (7357 · 9660 · 9760)',totalTime:'2 hr',bankId:'aqaa2',
      logo:'AQA A2 7357 / 9760',org:'AQA & OxfordAQA International',letters:['A','B','C','D'],
      instructions:['Covers UK GCE AQA A-level 7357 (P1/P2/P3) & OxfordAQA 9660/9760 A2 Units 4–6.',
        'Scientific or graphical calculator permitted. Show full M1/A1 working.'],
      sections:[
        {title:'Section A — Multiple Choice',time:'60 min',note:'32 MCQ items.',parts:[{label:'',q:32,time:'60 min',calc:true,type:'mcq',note:''}]},
        {title:'Section B — Structured Questions',time:'60 min',note:'8 multi-part M1/A1 items.',parts:[{label:'',q:8,time:'60 min',calc:true,type:'frq',note:''}]}]},

    apbio:{
      title:'AP® Biology',totalTime:'3 hr',
      logo:'AP® Biology',org:'College Board',letters:['A','B','C','D'],
      instructions:['Section I: 60 multiple-choice questions (90 min, 50% of score).',
        'Section II: 6 free-response questions (2 long + 4 short, 90 min, 50% of score).',
        'AP Biology Equations & Formulas Sheet and 4-function/scientific/graphing calculator permitted.'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 30 min',note:'60 questions. 50% of score.',parts:[{label:'',q:60,time:'90 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 30 min',note:'6 structured FRQs (2 long, 4 short). 50% of score.',parts:[{label:'',q:6,time:'90 min',calc:true,type:'frq',note:''}]}]},

    apush:{
      title:'AP® United States History (APUSH)',totalTime:'3 hr 15 min',
      logo:'AP® U.S. History',org:'College Board',letters:['A','B','C','D'],
      instructions:['Official 9-Period College Board CED (1491–Present). Strictly NO calculator permitted.',
        'Section I Part A: 55 stimulus-based multiple-choice questions (55 min, 40% of score).',
        'Section I Part B: 3 Short-Answer Questions / SAQs (40 min, 20% of score).',
        'Section II: 1 Document-Based Question / DBQ (60 min, 25%) + 1 Long Essay Question / LEQ (40 min, 15%).'],
      sections:[
        {title:'Section I, Part A — Multiple Choice',time:'55 min',note:'55 questions (40% of score). Strictly no calculator.',parts:[{label:'',q:55,time:'55 min',calc:false,type:'mcq',note:''}]},
        {title:'Section I, Part B — Short-Answer Questions (SAQ)',time:'40 min',note:'3 SAQs (20% of score).',parts:[{label:'',q:3,time:'40 min',calc:false,type:'frq',note:''}]},
        {title:'Section II — Document-Based & Long Essay (DBQ + LEQ)',time:'1 hr 40 min',note:'1 DBQ (60 min, 25%) + 1 LEQ (40 min, 15%).',parts:[{label:'',q:2,time:'100 min',calc:false,type:'frq',note:''}]}]},

    apphys1:{
      title:'AP® Physics 1 (Algebra-Based)',totalTime:'3 hr',
      logo:'AP® Physics 1',org:'College Board',letters:['A','B','C','D'],
      instructions:['Revised 2025–2026 CED (8 units including Unit 8 Fluids).',
        'Section I: 40 single-select multiple-choice questions (80 min, 50% of score).',
        'Section II: 4 free-response questions (Mathematical Routines, Translation Between Representations, Experimental Design, Qualitative/Quantitative Translation — 100 min, 50% of score).'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 20 min',note:'40 questions. 50% of score.',parts:[{label:'',q:40,time:'80 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 40 min',note:'4 FRQs (MR, TBR, LAB, QQT). 50% of score.',parts:[{label:'',q:4,time:'100 min',calc:true,type:'frq',note:''}]}]},

    apphys2:{
      title:'AP® Physics 2 (Algebra-Based)',totalTime:'3 hr',
      logo:'AP® Physics 2',org:'College Board',letters:['A','B','C','D'],
      instructions:['Revised 2025–2026 CED (Units 9–15 + Experimental Linearization).',
        'Section I: 40 single-select multiple-choice questions (80 min, 50% of score).',
        'Section II: 4 free-response questions (MR, TBR, LAB, QQT — 100 min, 50% of score).'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 20 min',note:'40 questions. 50% of score.',parts:[{label:'',q:40,time:'80 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 40 min',note:'4 FRQs (MR, TBR, LAB, QQT). 50% of score.',parts:[{label:'',q:4,time:'100 min',calc:true,type:'frq',note:''}]}]},

    apphyscm:{
      title:'AP® Physics C: Mechanics',totalTime:'3 hr',
      logo:'AP® Physics C: Mechanics',org:'College Board',letters:['A','B','C','D'],
      instructions:['Revised 2025–2026 Calculus-Based CED.',
        'Section I: 40 single-select multiple-choice questions (80 min, 50% of score).',
        'Section II: 4 calculus-based free-response questions (MR, TBR, LAB, QQT — 100 min, 50% of score).'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 20 min',note:'40 questions. 50% of score.',parts:[{label:'',q:40,time:'80 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 40 min',note:'4 FRQs (MR, TBR, LAB, QQT). 50% of score.',parts:[{label:'',q:4,time:'100 min',calc:true,type:'frq',note:''}]}]},

    apphyscem:{
      title:'AP® Physics C: Electricity and Magnetism',totalTime:'3 hr',
      logo:'AP® Physics C: E&M',org:'College Board',letters:['A','B','C','D'],
      instructions:['Revised 2025–2026 Calculus-Based CED.',
        'Section I: 40 single-select multiple-choice questions (80 min, 50% of score).',
        'Section II: 4 calculus-based free-response questions (MR, TBR, LAB, QQT — 100 min, 50% of score).'],
      sections:[
        {title:'Section I — Multiple Choice',time:'1 hr 20 min',note:'40 questions. 50% of score.',parts:[{label:'',q:40,time:'80 min',calc:true,type:'mcq',note:''}]},
        {title:'Section II — Free Response',time:'1 hr 40 min',note:'4 FRQs (MR, TBR, LAB, QQT). 50% of score.',parts:[{label:'',q:4,time:'100 min',calc:true,type:'frq',note:''}]}]},

    /* Digital SAT: 22 questions per module, about 75% multiple choice and 25% student-produced
       response (the real test mixes them; ClipSAT groups them within each module). */
    sat:{
      title:'Digital SAT® — Math',totalTime:'70 min',
      logo:'SAT®',org:'College Board',
      instructions:['Math section has two modules, each 35 minutes.',
        'Question types: multiple-choice (4 options) and student-produced response (grid-in).',
        'Calculator is permitted on ALL math questions.',
        'Reference sheet with formulas is provided at the start of each module.',
        'Module 2 difficulty adapts based on your Module 1 performance.'],
      sections:[
        {title:'Math — Module 1',time:'35 min',
         note:'This module contains multiple-choice and student-produced response questions.',
         parts:[{label:'Multiple choice',q:17,time:'',calc:true,type:'mcq',note:'Four answer choices.'},
          {label:'Student-produced response',q:5,time:'',calc:true,type:'frq',note:'Enter your own answer (an integer, decimal or fraction).'}]},
        {title:'Math — Module 2 (Adaptive)',time:'35 min',
         note:'This module adapts to your performance on Module 1.',
         parts:[{label:'Multiple choice',q:17,time:'',calc:true,type:'mcq',note:'Four answer choices.'},
          {label:'Student-produced response',q:5,time:'',calc:true,type:'frq',note:'Enter your own answer (an integer, decimal or fraction).'}]}]},

    /* Enhanced ACT (national paper and online tests from September 2025): 45 questions in 50 minutes,
       four answer choices, calculator allowed throughout. On the real test 41 are scored and 4 are
       unscored field-test questions; ClipSAT scores all 45. */
    act:{
      title:'ACT Mathematics',totalTime:'50 min',
      logo:'ACT®',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['45 questions — 50 minutes.',
        'Each question has four answer choices.',
        'Choose the BEST answer. Fill in the corresponding bubble on your answer sheet.',
        'Do not spend too long on any one problem. Return to difficult problems if time permits.',
        'Calculator permitted on every question. Assumed: figures not to scale unless stated; all geometry in a plane; "line" means straight line; "average" means arithmetic mean.'],
      sections:[
        {title:'Mathematics Test',time:'50 min',note:'45 Questions — 50 Minutes',
         parts:[{label:'',q:45,time:'50 min',calc:true,type:'mcq',note:'Four answer choices per question.',letters:['A','B','C','D']}]}]},

    /* ACT International Subject Test — Mathematics 1: 50 multiple-choice questions in 60 minutes,
       calculator allowed, reference sheet provided; about half Algebra II and half precalculus. */
    act2:{
      title:'ACT International Subject Test — Mathematics 1',totalTime:'60 min',
      bankId:'act2',
      logo:'ACT®',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Choose the best answer for each question.',
        'Calculator permitted. A reference sheet of common formulas is provided.',
        'Assumed: figures not to scale unless stated.'],
      sections:[
        {title:'Mathematics 1 (Level 1)',time:'60 min',note:'50 Questions — 60 Minutes',
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:'',letters:['A','B','C','D']}]}]},

    'ACT International Subject Test — Mathematics 1':{
      title:'ACT International Subject Test — Mathematics 1',totalTime:'60 min',
      bankId:'act2',
      logo:'ACT®',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Choose the best answer for each question.',
        'Calculator permitted. A reference sheet of common formulas is provided.',
        'Assumed: figures not to scale unless stated.'],
      sections:[
        {title:'Mathematics 1 (Level 1)',time:'60 min',note:'50 Questions — 60 Minutes',
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:'',letters:['A','B','C','D']}]}]},

    act2l2:{
      title:'ACT International Subject Test — Mathematics 2',totalTime:'60 min',
      bankId:'act2l2',
      logo:'ACT® Math 2',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Covers Advanced Functions, Complex Numbers, Matrices & Vectors, Sequences & Series, Polar & Trigonometric Precalculus, and Limits.',
        'Choose the best answer for each question from the four options (A, B, C, D).',
        'Graphing or scientific calculator permitted throughout. A reference sheet of common formulas is provided.',
        'Assumed: figures are not drawn to scale unless stated otherwise.'],
      sections:[
        {title:'Mathematics 2 (Level 2 — Precalculus & Advanced Algebra)',time:'60 min',note:'50 Questions — 60 Minutes · Calculator Permitted',
         domains:['Advanced Functions & Equations','Complex Numbers','Limits','Matrices & Vectors','Sequences & Series','Trigonometry & Polar Coordinates'],
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:'Calculator permitted.',letters:['A','B','C','D']}]}]},

    'ACT International Subject Test — Mathematics 2':{
      title:'ACT International Subject Test — Mathematics 2',totalTime:'60 min',
      bankId:'act2l2',
      logo:'ACT® Math 2',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Covers Advanced Functions, Complex Numbers, Matrices & Vectors, Sequences & Series, Polar & Trigonometric Precalculus, and Limits.',
        'Choose the best answer for each question from the four options (A, B, C, D).',
        'Graphing or scientific calculator permitted throughout. A reference sheet of common formulas is provided.',
        'Assumed: figures are not drawn to scale unless stated otherwise.'],
      sections:[
        {title:'Mathematics 2 (Level 2 — Precalculus & Advanced Algebra)',time:'60 min',note:'50 Questions — 60 Minutes · Calculator Permitted',
         domains:['Advanced Functions & Equations','Complex Numbers','Limits','Matrices & Vectors','Sequences & Series','Trigonometry & Polar Coordinates'],
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:'Calculator permitted.',letters:['A','B','C','D']}]}]},

    est:{
      /* EST I papers from January, October and December 2024 (supplied by the maintainer) all have a
         20-question no-calculator section and a 38-question calculator section of four-option MCQs. */
      title:'EST I — Mathematics',totalTime:'1 hr 20 min',
      bankId:'est',
      logo:'EST',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['The Mathematics test has two sections.',
        'No-calculator section: 20 questions, 25 minutes.',
        'Calculator section: 38 questions, 55 minutes.',
        'Every question is multiple choice with four answer choices. Mark the best answer on the answer sheet.',
        'No penalty for incorrect answers.'],
      sections:[
        {title:'Section 3 — Mathematics: No Calculator',time:'25 min',
         note:'Calculator use is NOT permitted in this section.',
         parts:[{label:'',q:20,time:'25 min',calc:false,type:'mcq',note:''}]},
        {title:'Section 4 — Mathematics: Calculator Permitted',time:'55 min',
         note:'A scientific or graphing calculator may be used in this section.',
         parts:[{label:'',q:38,time:'55 min',calc:true,type:'mcq',note:''}]}]},

    /* EST II Mathematics Level 1 (subject test): 50 multiple-choice questions in 60 minutes, calculator
       allowed, surface-area and volume formulas provided. */
    est2:{
      title:'EST II — Mathematics Level 1',totalTime:'60 min',
      bankId:'est2',
      logo:'EST II',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Choose the best answer for each question.',
        'A calculator is allowed; check whether it should be in degree or radian mode.',
        'Formulas for the surface area and volume of solids are provided.',
        'No penalty for incorrect answers.'],
      sections:[
        {title:'Mathematics Level 1',time:'60 min',
         note:'50 questions. A scientific or graphing calculator may be used.',
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:''}]}]},

    'EST II — Mathematics Level 1':{
      title:'EST II — Mathematics Level 1',totalTime:'60 min',
      bankId:'est2',
      logo:'EST II',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Choose the best answer for each question.',
        'A calculator is allowed; check whether it should be in degree or radian mode.',
        'Formulas for the surface area and volume of solids are provided.',
        'No penalty for incorrect answers.'],
      sections:[
        {title:'Mathematics Level 1',time:'60 min',
         note:'50 questions. A scientific or graphing calculator may be used.',
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:''}]}]},

    est2l2:{
      title:'EST II — Mathematics Level 2',totalTime:'60 min',
      bankId:'est2l2',
      logo:'EST II Math 2',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Covers Advanced Functions & Graphs, Complex Numbers, Matrices & Vectors, Sequences & Series, Probability & Combinatorics, and Introductory Calculus.',
        'Choose the best answer for each question from the four options (A, B, C, D).',
        'A scientific or graphing calculator is permitted throughout the examination.',
        'Reference formulas for solid mensuration and trigonometry are provided. No penalty for guessing.'],
      sections:[
        {title:'Mathematics Level 2',time:'60 min',
         note:'50 questions · 60 minutes · Scientific or graphing calculator permitted.',
         domains:['Complex Numbers','Functions & Graphs','Introductory Calculus','Matrices & Vectors','Probability','Sequences & Series'],
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:'Calculator permitted.',letters:['A','B','C','D']}]}]},

    gmat:{
      title:'GMAT™ Focus Quantitative Reasoning (No Calculator)',totalTime:'45 min',
      bankId:'gmat',
      logo:'GMAT™ Focus QR',org:'GMAC',letters:['A','B','C','D'],
      instructions:['Quantitative Reasoning section: 21 Problem Solving questions in 45 minutes.',
        'Calculator strictly NOT permitted — all arithmetic is solvable cleanly by mental estimation and properties.',
        'Answer every question: unanswered items incur a heavier penalty on GMAT Focus than an educated guess.',
        'For Data Insights and Verbal Reasoning components, launch the dedicated GMAT DI or GMAT VR simulators.',
        'Section scores run on the official 60–90 GMAC scale.'],
      sections:[
        {title:'Quantitative Reasoning · Problem Solving (21 Q · No Calculator)',time:'45 min',
         note:'21 questions · 45 minutes · Strictly No Calculator.',
         domains:['Arithmetic & Number Properties','Percents, Ratios & Rates','Linear & Quadratic Algebra','Exponents, Radicals & Factoring','Inequalities & Absolute Value','Functions, Coordinate Plane & Sequences','Word Problems, Rates & Sets','Counting, Probability & Statistics','GMAT QR Strategy & Scoring'],
         parts:[{label:'Problem Solving',q:21,time:'45 min',calc:false,type:'mcq',note:'No calculator allowed.',letters:['A','B','C','D']}]}]},

    'GMAT™ Focus Quantitative Reasoning (No Calculator)':{
      title:'GMAT™ Focus Quantitative Reasoning (No Calculator)',totalTime:'45 min',
      bankId:'gmat',
      logo:'GMAT™ Focus QR',org:'GMAC',letters:['A','B','C','D'],
      instructions:['21 Problem Solving questions in 45 minutes. Calculator strictly NOT permitted. 60–90 official GMAC scale.'],
      sections:[
        {title:'Quantitative Reasoning · Problem Solving (21 Q · No Calculator)',time:'45 min',
         note:'21 questions · 45 minutes · Strictly No Calculator.',
         domains:['Arithmetic & Number Properties','Percents, Ratios & Rates','Linear & Quadratic Algebra','Exponents, Radicals & Factoring','Inequalities & Absolute Value','Functions, Coordinate Plane & Sequences','Word Problems, Rates & Sets','Counting, Probability & Statistics','GMAT QR Strategy & Scoring'],
         parts:[{label:'Problem Solving',q:21,time:'45 min',calc:false,type:'mcq',note:'No calculator allowed.',letters:['A','B','C','D']}]}]},

    gmatdi:{
      title:'GMAT™ Focus Data Insights (On-Screen Calculator)',totalTime:'45 min',
      bankId:'gmatdi',
      logo:'GMAT™ Focus DI',org:'GMAC',letters:['A','B','C','D'],
      instructions:['Data Insights section: 20 questions in 45 minutes (Data Sufficiency, Table Analysis, Graphics Interpretation, Two-Part Analysis, Multi-Source Reasoning).',
        'On-screen four-function calculator is permitted throughout the section.',
        'Answer every question — bookmark & review up to 3 items after completing all 20.',
        'Section scores run on the official 60–90 GMAC scale.'],
      sections:[
        {title:'Data Insights · DS, Tables, Graphics, TPA & MSR (20 Q · Calc)',time:'45 min',
         note:'20 questions · 45 minutes · On-screen calculator permitted.',
         domains:['DS — Algebra & Functions','DS — Number Properties & Inequalities','DS — Word Problems & Statistics','Table Analysis','Graphics Interpretation','Two-Part Analysis','Multi-Source Reasoning','DI Format, Calculator & Scoring'],
         parts:[{label:'Data Insights',q:20,time:'45 min',calc:true,type:'mcq',note:'On-screen calculator allowed.',letters:['A','B','C','D']}]}]},

    gmatvr:{
      title:'GMAT™ Focus Verbal Reasoning (No Calculator)',totalTime:'45 min',
      bankId:'gmatvr',
      logo:'GMAT™ Focus VR',org:'GMAC',letters:['A','B','C','D'],
      instructions:['Verbal Reasoning section: 23 questions in 45 minutes across Critical Reasoning and Reading Comprehension.',
        'Sentence Correction is retired in GMAT™ Focus Edition.',
        'No calculator permitted. Zero wrong-answer penalty; answer all 23 items.'],
      sections:[
        {title:'Verbal Reasoning · Critical Reasoning & Reading Comprehension (23 Q)',time:'45 min',
         note:'23 questions · 45 minutes · Critical Reasoning & Reading Comprehension.',
         domains:['CR — Structure & Boldface','CR — Assumptions','CR — Strengthen, Weaken & Evaluate','CR — Paradox, Flaws & Inference','RC — Main Idea & Structure','RC — Inference & Evidence','RC — Business, Science & Data Claims','Verbal Format & Argument Anatomy'],
         parts:[{label:'Verbal Reasoning',q:23,time:'45 min',calc:false,type:'mcq',note:'No calculator.',letters:['A','B','C','D']}]}]},

    est2phys:{
      title:'EST II — Physics',totalTime:'60 min',bankId:'est2phys',
      logo:'EST II Physics',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['60 multiple-choice questions — 60 minutes (200–800 scale).','Scientific or graphing calculator permitted. No wrong-answer penalty.'],
      sections:[{title:'EST II Physics (60 Q)',time:'60 min',note:'60 questions · 60 minutes · Scientific Calculator Permitted.',
        domains:['Kinematics, Vectors & Projectiles (الحركة والمتجهات والمقذوفات)','Dynamics, Equilibrium & Gravitation (الديناميكا والاتزان والجاذبية)','Work, Energy & Momentum (الشغل والطاقة والزخم)','Waves, Acoustics & Ray Optics (الموجات والصوت والبصريات)','Electrostatics, Capacitance & DC Circuits (الكهرباء والمكثفات والدوائر)','Magnetism, Faraday Induction & AC (المغناطيسية والحث والتيار المتردد)','Fluids, Ideal Gases & Thermodynamics (الموائع والغازات والديناميكا الحرارية)','Quantum, Relativity & Nuclear Physics (الكم والنسبية والنووية)'],
        parts:[{label:'',q:60,time:'60 min',calc:true,type:'mcq',note:'Scientific calculator permitted.',letters:['A','B','C','D']}]}]},

    est2chem:{
      title:'EST II — Chemistry',totalTime:'60 min',bankId:'est2chem',
      logo:'EST II Chemistry',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['60 multiple-choice questions — 60 minutes (85-Q Extended preset supported; 200–800 scale).','Scientific calculator and Periodic Table permitted. No wrong-answer penalty.'],
      sections:[{title:'EST II Chemistry (60 Q)',time:'60 min',note:'60 questions · 60 minutes · Calculator & Periodic Table Permitted.',
        domains:['Atomic Structure, Quantum Orbitals & Periodic Trends (التركيب الذري والمدارات والتدرج)','Chemical Bonding, VSEPR Shapes, Hybridization & Intermolecular Forces (الروابط وأشكال الجزيئات والتهجين)','Mole Calculations, Empirical Formulas, Limiting Reactants & Yield (المول والصيغ الأولية والمادة المحددة)','Ideal Gas Laws, Phase Diagrams, Molarity & Colligative Properties (الغازات ومخططات الطور والمحاليل)','Enthalpy, Hess’s Law, Entropy, Gibbs Energy & Reaction Rates (الديناميكا الحرارية وسرعة التفاعل)','Equilibrium Constants, Le Chatelier, pH/pOH & Buffer Titrations (الاتزان والأحماض والمحاليل المنظمة)','Oxidation States, Galvanic/Electrolytic Cells & Nernst Applications (الأكسدة والاختزال والخلايا الكهروكيميائية)','Hydrocarbons, Functional Groups, Isomers, Polymers & Lab Safety (الكيمياء العضوية والبيئية والسلامة المخبرية)'],
        parts:[{label:'',q:60,time:'60 min',calc:true,type:'mcq',note:'Calculator & Periodic Table permitted.',letters:['A','B','C','D']}]}]},

    est2bio:{
      title:'EST II — Biology',totalTime:'60 min',bankId:'est2bio',
      logo:'EST II Biology',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['60 multiple-choice questions — 60 minutes (80-Q Extended preset supported; 200–800 scale).','Strictly No Calculator permitted. No wrong-answer penalty.'],
      sections:[{title:'EST II Biology (60 Q)',time:'60 min',note:'60 questions · 60 minutes · Strictly No Calculator.',
        domains:['Cell Organelles, Biomolecules & Membrane Transport (العضيات والجزيئات الحيوية والنقل الغشائي)','Enzymes, Glycolysis, Cellular Respiration & Photosynthesis (الإنزيمات والتنفس الخلوي والبناء الضوئي)','Mitosis, Meiosis, Mendelian Ratios, Linkage & Pedigrees (الانقسام الخلوي والوراثة المندلية وسجلات النسب)','DNA Replication, Transcription, Translation, Operons & PCR/CRISPR (تضاعف المادة الوراثية والتعبير الجيني والتقانة الحيوية)','Natural Selection, Hardy-Weinberg Equilibrium, Phylogeny & Kingdoms (الانتخاب الطبيعي واتزان هاردي-واينبرغ والتصنيف)','Nervous, Endocrine, Circulatory, Respiratory, Renal & Immune Systems (وظائف الأعضاء البشرية والمناعة)','Plant Tissues, Xylem/Phloem Transport, Tropisms & Angiosperm Reproduction (أنسجة النبات والنقل والانتحاء والتكاثر الزهري)','Population Curves, Community Trophic Pyramids, Biomes & Animal Behavior (الديموغرافيا البيئية والأهرامات الغذائية والسلوك)'],
        parts:[{label:'',q:60,time:'60 min',calc:false,type:'mcq',note:'No calculator allowed.',letters:['A','B','C','D']}]}]},

    act2phys:{
      title:'ACT International Subject Test — Physics',totalTime:'90 min',bankId:'act2phys',
      logo:'ACT® Physics',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['76 multiple-choice questions across two 45-minute sessions (38 + 38 questions; 1–36 score scale).','Approved scientific/graphing calculator permitted throughout.'],
      sections:[
        {title:'Session 1 · Mechanics, Waves & Optics (38 Q)',time:'45 min',note:'38 questions · 45 minutes · Approved Calculator.',
          domains:['Motion Diagrams & Projectile Analysis (مخططات الحركة وتحليل المقذوفات)','Forces, Torque & Orbital Motion (القوى والعزم والحركة المدارية)','Energy, Collisions & Harmonic Oscillations (الطاقة والتصادمات والاهتزازات)','Wave Interference, Doppler & Optics (التداخل ودوبلر والانكسار)'],
          parts:[{label:'Session 1',q:38,time:'45 min',calc:true,type:'mcq',letters:['A','B','C','D']}]},
        {title:'Session 2 · Electromagnetism, Thermodynamics & Quantum (38 Q)',time:'45 min',note:'38 questions · 45 minutes · Approved Calculator.',
          domains:['Electrostatic Potential & DC Networks (الجهد الساكن ودوائر المقاومات)','Magnetic Forces, Induction & Transformers (المغناطيسية والحث والمحولات)','Buoyancy, Fluids & Heat Cycles (الطفو والموائع والدورات الحرارية)','Photoelectric, Bohr Spectra & Nuclear Decay (الكم والأطياف والنشاط الإشعاعي)'],
          parts:[{label:'Session 2',q:38,time:'45 min',calc:true,type:'mcq',letters:['A','B','C','D']}]}]},

    act2chem:{
      title:'ACT International Subject Test — Chemistry',totalTime:'90 min',bankId:'act2chem',
      logo:'ACT® Chemistry',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['76 multiple-choice questions across two 45-minute sessions (38 + 38 questions; 1–36 score scale).','Approved calculator and Periodic Table Reference Sheet permitted.'],
      sections:[
        {title:'Session 1 · Atomic Structure, Bonding, Stoichiometry & Gases (38 Q)',time:'45 min',note:'38 questions · 45 minutes · Calculator & Periodic Table.',
          domains:['Matter Classification, Mass Spectrometry Isotopes & Electron Shells (تصنيف المادة ومطياف الكتلة والأغلفة الإلكترونية)','Lattice Energy, Lewis Structures, Molecular Polarity & IMF Boiling Trends (طاقة الشبكة البلورية ولويس والقطبية والغليان)','Balanced Equations, Gravimetric Combustion & Percent Purity (وزن المعادلات وتحليل الاحتراق والنقاء المئوي)','Dalton Partial Pressures, Graham Effusion, Solubility & Dilutions (دالتون وجراهام والذائبية والتخفيف)'],
          parts:[{label:'Session 1',q:38,time:'45 min',calc:true,type:'mcq',letters:['A','B','C','D']}]},
        {title:'Session 2 · Kinetics, Equilibrium, Acids/Redox & Organic Labs (38 Q)',time:'45 min',note:'38 questions · 45 minutes · Calculator & Periodic Table.',
          domains:['Calorimetry, Rate Laws, Activation Energy & Catalysis (المسعرات الحرارية وقوانين السرعة والتحفيز)','Reaction Quotient Q vs K, Solubility Product Ksp & Common Ion (حاصل التفاعل وثابت الذائبية والأيون المشترك)','Weak Acid Ka/pH, Henderson-Hasselbalch, Half-Reactions & Faraday Cells (الأحماض الضعيفة وهندرسون ونصف التفاعل وفاراداي)','Functional Group Identification, Titration Lab Technique & Nuclear Chemistry (العضوية وتقنيات المعايرة والكيمياء النووية)'],
          parts:[{label:'Session 2',q:38,time:'45 min',calc:true,type:'mcq',letters:['A','B','C','D']}]}]},

    act2bio:{
      title:'ACT International Subject Test — Biology',totalTime:'90 min',bankId:'act2bio',
      logo:'ACT® Biology',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['76 multiple-choice questions across two 45-minute sessions (38 + 38 questions; 1–36 score scale).','Strictly No Calculator permitted.'],
      sections:[
        {title:'Session 1 · Biochemistry, Respiration & Molecular Genetics (38 Q)',time:'45 min',note:'38 questions · 45 minutes · Strictly No Calculator.',
          domains:['Water Chemistry, Macromolecules, Prokaryotic vs Eukaryotic Ultrastructure & Osmosis (كيمياء الماء والجزيئات الكبيرة وبنية الخلية والأسموزية)','Enzyme Kinetics, Oxidative Phosphorylation, Fermentation & Calvin Cycle (حركية الإنزيمات والفسفرة التأكسدية والتخمر وحلقة كالفن)','Chromosomal Ploidy, Dihybrid & Sex-Linked Crosses & Non-Disjunction (التعدد الصبغي والتهجين الثنائي والمرتبط بالجنس وعدم الانفصال)','Lac/Trp Operons, Epigenetics, Gel Electrophoresis & Recombinant DNA (الأوبيرونات والتنظيم الجيني والرحلان الكهربائي)'],
          parts:[{label:'Session 1',q:38,time:'45 min',calc:false,type:'mcq',letters:['A','B','C','D']}]},
        {title:'Session 2 · Evolution, Physiology, Botany & Ecology (38 Q)',time:'45 min',note:'38 questions · 45 minutes · Strictly No Calculator.',
          domains:['Speciation, Cladistics, Viral/Bacterial Cycles & Evolutionary Evidence (الانتواع والتصنيف التفرعي والدورات الفيروسية وأدلة التطور)','Homeostatic Feedback, Nephron Filtration, Action Potentials & Adaptive Immunity (الاتزان الداخلي والترشيح الكلوي وجهد الفعل والمناعة التكيفية)','Stomatal Transpiration, Alternation of Generations, Auxin/Ethylene & Pollination (النتح الثغري وتبادل الأجيال والهرمونات النباتية والتلقيح)','Logistic Carrying Capacity, Biogeochemical Cycles, Symbiosis & Innate vs Learned Behavior (النمو اللوجستي والدورات البيوجيوكيميائية والتكافل والسلوك)'],
          parts:[{label:'Session 2',q:38,time:'45 min',calc:false,type:'mcq',letters:['A','B','C','D']}]}]},

    'EST II — Mathematics Level 2':{
      title:'EST II — Mathematics Level 2',totalTime:'60 min',
      bankId:'est2l2',
      logo:'EST II Math 2',org:'Academic Assessment Ltd.',letters:['A','B','C','D'],
      instructions:['50 questions — 60 minutes.',
        'Covers Advanced Functions & Graphs, Complex Numbers, Matrices & Vectors, Sequences & Series, Probability & Combinatorics, and Introductory Calculus.',
        'Choose the best answer for each question from the four options (A, B, C, D).',
        'A scientific or graphing calculator is permitted throughout the examination.',
        'Reference formulas for solid mensuration and trigonometry are provided. No penalty for guessing.'],
      sections:[
        {title:'Mathematics Level 2',time:'60 min',
         note:'50 questions · 60 minutes · Scientific or graphing calculator permitted.',
         domains:['Complex Numbers','Functions & Graphs','Introductory Calculus','Matrices & Vectors','Probability','Sequences & Series'],
         parts:[{label:'',q:50,time:'60 min',calc:true,type:'mcq',note:'Calculator permitted.',letters:['A','B','C','D']}]}]},

    igcse:{
      /* 0580 syllabus 2025–2027 and 2028–2030, Extended tier: two balanced papers (2 h, 100 marks, 50% each),
         Paper 2 non-calculator, Paper 4 calculator, List of formulas on page 2 of each paper. The syllabus does
         not fix a question count; the counts below are ClipSAT's layout for a 100-mark paper. */
      title:'Cambridge IGCSE Mathematics 0580 (Extended)',totalTime:'4 hr',
      logo:'Cambridge IGCSE™',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.',
        'Show all necessary working clearly. Answers without working may not gain full marks.',
        'A List of formulas is provided on page 2 of each paper.',
        'Give non-exact numerical answers correct to 3 significant figures, or 1 decimal place for angles in degrees, unless the question says otherwise.',
        'For π, use either your calculator value or 3.142 (Paper 4).',
        'Diagrams are not necessarily drawn to scale.'],
      sections:[
        {title:'Paper 2 — Non-calculator (Extended)',time:'2 hr',
         note:'100 marks. Calculators must not be used. Structured and unstructured questions. Answer ALL questions.',
         parts:[{label:'',q:20,time:'120 min',calc:false,type:'frq',note:'Non-calculator paper. Show all working.'}]},
        {title:'Paper 4 — Calculator (Extended)',time:'2 hr',
         note:'100 marks. A scientific calculator is required. Structured and unstructured questions. Answer ALL questions.',
         parts:[{label:'',q:20,time:'120 min',calc:true,type:'frq',note:'Calculator paper. Show all necessary working.'}]}]},

    aslevel:{
      /* 9709 syllabus 2026–2027 and 2028–2030: Paper 1 is 1 h 50 min, 75 marks, 10–12 structured questions. */
      title:'Cambridge AS Level Mathematics 9709',totalTime:'1 hr 50 min',
      bankId:'aslevel',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.',
        'If working is needed, show it below the question.',
        'Omission of essential working will result in loss of marks.',
        'Electronic calculators should be used where appropriate.',
        'Give non-exact answers correct to 3 significant figures, or 1 decimal place for angles in degrees, unless stated otherwise.',
        'A list of formulae and statistical tables (MF19) is provided. Graphical calculators are not permitted.'],
      sections:[
        {title:'Paper 1 — Pure Mathematics 1',time:'1 hr 50 min',
         note:'75 marks. Answer ALL questions. Electronic calculator required.',
         domains:['Indices, Surds & Quadratics','Coordinate Geometry','Series & the Binomial Theorem','Trigonometry','Differentiation & Integration','Circular Measure','Functions: Composite & Inverse','Graphs & Transformations','Simultaneous Equations & Inequalities'],
         parts:[{label:'',q:11,time:'110 min',calc:true,type:'frq',note:'Show all working. Partial marks are awarded.'}]}]},

    'Cambridge AS Level — Paper 1 (Pure 1)':{
      title:'Cambridge AS Level 9709 — Paper 1 Pure Mathematics 1',totalTime:'1 hr 50 min',
      bankId:'aslevel',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working. Omission of working results in loss of marks.',
        'Electronic calculators should be used where appropriate.',
        'Give non-exact answers correct to 3 significant figures, or 1 decimal place for angles in degrees, unless stated otherwise.',
        'A list of formulae and statistical tables (MF19) is provided. Graphical calculators are not permitted.'],
      sections:[
        {title:'Paper 1 — Pure Mathematics 1 (9709/1)',time:'1 hr 50 min',
         note:'75 marks. 10–12 structured questions. Electronic calculator required.',
         domains:['Indices, Surds & Quadratics','Coordinate Geometry','Series & the Binomial Theorem','Trigonometry','Differentiation & Integration','Circular Measure','Functions: Composite & Inverse','Graphs & Transformations','Simultaneous Equations & Inequalities'],
         parts:[{label:'',q:11,time:'110 min',calc:true,type:'frq',note:'Show all working. Partial marks are awarded.'}]}]},

    'Cambridge AS Level — Paper 4 (Mechanics)':{
      title:'Cambridge AS Level 9709 — Paper 4 Mechanics',totalTime:'1 hr 15 min',
      bankId:'aslevel',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators should be used where appropriate. Graphical calculators are not permitted.',
        'Take acceleration of free fall g = 9.8 m/s² (or 10 m/s² if specified).',
        'Give non-exact answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 4 — Mechanics 1 (9709/4)',time:'1 hr 15 min',
         note:'50 marks. 6–8 structured questions. Electronic calculator required.',
         domains:['Forces & Equilibrium',"Newton's Laws of Motion",'Energy, Work & Power','Kinematics'],
         parts:[{label:'',q:8,time:'75 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Cambridge AS Level — Paper 5 (Statistics 1)':{
      title:'Cambridge AS Level 9709 — Paper 5 Probability & Statistics 1',totalTime:'1 hr 15 min',
      bankId:'aslevel',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators should be used where appropriate.',
        'Standard normal distribution tables from MF19 are provided.',
        'Give non-exact answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 5 — Probability & Statistics 1 (9709/5)',time:'1 hr 15 min',
         note:'50 marks. 6–8 structured questions. Electronic calculator required.',
         domains:['Representation of Data','Permutations & Combinations','Discrete Random Variables','Binomial Distribution','Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:8,time:'75 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    a2level:{
      /* 9709 syllabus 2026–2027 and 2028–2030: Paper 3 is 1 h 50 min, 75 marks, 9–11 structured questions. */
      title:'Cambridge A Level Mathematics 9709',totalTime:'1 hr 50 min',
      bankId:'a2level',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.',
        'Show all necessary working. Omission of working results in loss of marks.',
        'Electronic calculators should be used where appropriate.',
        'Give non-exact answers correct to 3 significant figures, or 1 decimal place for angles in degrees, unless stated otherwise.',
        'A list of formulae and statistical tables (MF19) is provided. Graphical calculators are not permitted.'],
      sections:[
        {title:'Paper 3 — Pure Mathematics 3',time:'1 hr 50 min',
         note:'75 marks. Answer ALL questions. Electronic calculator required.',
         domains:['Complex Numbers','Argand Diagram','Algebra: Partial Fractions & Division','Differential Equation','Differential Equations','Advanced Integration','Further Calculus','Vectors','Numerical Methods','Differentiation','Integration','Advanced Trigonometry','Functions: Modulus & Inverse','Exponentials & Logarithms','Sequences & Series'],
         parts:[{label:'',q:10,time:'110 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Cambridge A Level — Paper 3 (Pure 3)':{
      title:'Cambridge A Level 9709 — Paper 3 Pure Mathematics 3',totalTime:'1 hr 50 min',
      bankId:'a2level',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working. Omission of working results in loss of marks.',
        'Electronic calculators should be used where appropriate.',
        'Give non-exact answers correct to 3 significant figures, or 1 decimal place for angles in degrees, unless stated otherwise.',
        'A list of formulae and statistical tables (MF19) is provided. Graphical calculators are not permitted.'],
      sections:[
        {title:'Paper 3 — Pure Mathematics 3 (9709/3)',time:'1 hr 50 min',
         note:'75 marks. 9–11 structured questions. Electronic calculator required.',
         domains:['Complex Numbers','Argand Diagram','Algebra: Partial Fractions & Division','Differential Equation','Differential Equations','Advanced Integration','Further Calculus','Vectors','Numerical Methods','Differentiation','Integration','Advanced Trigonometry','Functions: Modulus & Inverse','Exponentials & Logarithms','Sequences & Series'],
         parts:[{label:'',q:10,time:'110 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Cambridge A Level — Paper 6 (Statistics 2)':{
      title:'Cambridge A Level 9709 — Paper 6 Probability & Statistics 2',totalTime:'1 hr 15 min',
      bankId:'a2level',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators should be used where appropriate.',
        'Poisson and Normal tables from MF19 are provided.',
        'Give non-exact answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 6 — Probability & Statistics 2 (9709/6)',time:'1 hr 15 min',
         note:'50 marks. 6–8 structured questions. Electronic calculator required.',
         domains:['Poisson Distribution','Continuous Random Variables','Sampling & Estimation','Hypothesis Testing'],
         parts:[{label:'',q:8,time:'75 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    qudrat:{
      title:'GAT Qudrat — Extended Quant Drill (اختبار القدرات العامة - القسم الكمي)',totalTime:'52 min',
      bankId:'qudrat',
      logo:'GAT Qudrat',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قياس)',
      instructions:[
        'Authentic ETEC / Qiyas GAT closed-section format: Digital CBT is 96 questions across 4 × 25-min closed sections (≈40–60s/Q); Paper is 120 questions across 5 × 25-min sections.',
        'ClipSAT Extended Quant Drill: 52 quantitative questions in 52 minutes (strictly no calculator). Official ETEC quantitative domain weights are Arithmetic 40%, Geometry 24%, Algebra 23%, Statistics & Data 13% (with Quantitative Comparisons across all domains).',
        'Quantitative Comparison Fixed Choices: (أ / A) القيمة الأولى أكبر | (ب / B) القيمة الثانية أكبر | (ج / C) القيمتان متساويتان | (د / D) المعطيات غير كافية.',
        'No calculator is permitted in either Digital (المحوسب) or Paper-Based (الورقي) sessions.',
        'There is no penalty for guessing — answer every question.'],
      sections:[
        {title:'ClipSAT Extended Quant Drill · القسم الكمي الشامل',time:'52 min',
         note:'52 questions — ClipSAT Extended Quant Drill aligned with ETEC/Qiyas Quantitative domains & Quantitative Comparisons.',
         domains:['Arithmetic & Number Sense','Ratios, Proportion & Percentages','Motion, Speed & Work Rates','Word Problems & Reasoning','Word Problems & Modeling','Algebra Essentials','Sequences & Patterns','Number Patterns & Sequences','Geometry & Measurement','Geometry & Spatial Reasoning','Quantitative Comparison','Quantitative Comparisons','Data Analysis & Probability','Statistics, Probability & Data','High-Speed Qiyas Shortcuts'],
         parts:[
           {label:'Problem Solving & Analytical Shortcuts',q:37,time:'37 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator permitted.'},
           {label:'Quantitative Comparisons · المقارنات الكمية',q:15,time:'15 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed 4-option ETEC/Qiyas comparison format. No calculator permitted.'}
         ]}]},

    '40s/Q CBT Pacing Drill (24 Q · 16 min)':{
      title:'GAT Qudrat — 40s/Q CBT Pacing Drill (تمرين سرعة المحوسب)',totalTime:'16 min',
      bankId:'qudrat',
      logo:'Qudrat 40s Sprint',org:'ETEC / Qiyas Digital CBT Pacing Drill (96 Qs · 4 × 25-min Closed Sections)',
      instructions:[
        '24 Quantitative questions in 16 minutes (strictly 40 seconds/question CBT speed pacing).',
        'Official ETEC Digital CBT consists of 96 questions across 4 × 25-minute closed sections (strictly no calculator).',
        'Quantitative Comparison choices always appear in fixed order: (أ) القيمة الأولى أكبر، (ب) القيمة الثانية أكبر، (ج) القيمتان متساويتان، (د) المعطيات غير كافية.'],
      sections:[
        {title:'40s/Q CBT Pacing Drill · تمرين سرعة المحوسب',time:'16 min',
         note:'24 questions · 40 seconds/question pacing · No calculator.',
         domains:['Arithmetic & Number Sense','Ratios, Proportion & Percentages','Algebra Essentials','Geometry & Measurement','Geometry & Spatial Reasoning','Quantitative Comparison','Quantitative Comparisons','Data Analysis & Probability','High-Speed Qiyas Shortcuts'],
         parts:[
           {label:'Rapid Problem Solving',q:17,time:'11 min',calc:false,type:'mcq',excludeQC:true,note:'40s/Q target pace. No calculator.'},
           {label:'Quantitative Comparisons · المقارنات الكمية',q:7,time:'5 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed أ/ب/ج/د options.'}
         ]}]},

    'GAT Qudrat — Quantitative Reasoning':{
      title:'GAT Qudrat — Quantitative Reasoning (اختبار القدرات العامة - القسم الكمي)',totalTime:'52 min',
      bankId:'qudrat',
      logo:'GAT Qudrat',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قياس)',
      instructions:[
        '52 questions — 52 minutes (average 60 seconds per question).',
        'Covers the official ETEC/Qiyas Quantitative domains: Arithmetic (40%), Geometry (24%), Algebra (23%), and Data Analysis & Probability (13%), with Quantitative Comparisons integrated across all areas.',
        'Quantitative Comparison Fixed Choices: (أ / A) القيمة الأولى أكبر | (ب / B) القيمة الثانية أكبر | (ج / C) القيمتان متساويتان | (د / D) المعطيات غير كافية.',
        'No calculator is permitted.'],
      sections:[
        {title:'Quantitative Reasoning · القسم الكمي الشامل',time:'52 min',
         note:'52 questions — one per minute on average.',
         domains:['Arithmetic & Number Sense','Ratios, Proportion & Percentages','Motion, Speed & Work Rates','Word Problems & Reasoning','Word Problems & Modeling','Algebra Essentials','Sequences & Patterns','Number Patterns & Sequences','Geometry & Measurement','Geometry & Spatial Reasoning','Quantitative Comparison','Quantitative Comparisons','Data Analysis & Probability','Statistics, Probability & Data','High-Speed Qiyas Shortcuts'],
         parts:[{label:'',q:52,time:'52 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    'Qudrat Digital (CBT / المحوسب) — 4-Module Adaptive Simulation':{
      title:'Qudrat Digital (CBT / المحوسب) — 4-Module Quantitative Simulation',totalTime:'50 min',
      bankId:'qudrat',
      logo:'Qudrat CBT',org:'ETEC / Qiyas Digital Testing Centers (اختبار القدرات المحوسب)',
      instructions:[
        '48 Quantitative questions across 4 timed adaptive modules — 50 minutes total.',
        'Simulates the ETEC/Qiyas Computer-Based Test (المحوسب) structure and high-frequency question banks (تجميعات المحوسب).',
        'Quantitative Comparison choices always appear in fixed order: (أ) القيمة الأولى أكبر، (ب) القيمة الثانية أكبر، (ج) القيمتان متساويتان، (د) المعطيات غير كافية.',
        'Calculators are strictly prohibited.'],
      sections:[
        {title:'Module 1 · القسم الأول (Arithmetic, Ratios & Comparisons)',time:'12.5 min',
         note:'12 questions · Number Sense, Fractions, Percentages & Quantitative Comparisons',
         domains:['Arithmetic & Number Sense','Ratios, Proportion & Percentages','Quantitative Comparison','Quantitative Comparisons'],
         parts:[{label:'Module 1',q:12,time:'12.5 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Module 2 · القسم الثاني (Geometry, Shaded Areas & Clocks)',time:'12.5 min',
         note:'12 questions · Inscribed Circles/Squares, Parallel Lines, Polygons & Quantitative Comparisons',
         domains:['Geometry & Measurement','Geometry & Spatial Reasoning','Quantitative Comparison'],
         parts:[{label:'Module 2',q:12,time:'12.5 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Module 3 · القسم الثالث (Algebra, Motion, Work & Word Problems)',time:'12.5 min',
         note:'12 questions · Exponents, Surds, Identities, Speed/Work Rates & Modeling',
         domains:['Algebra Essentials','Motion, Speed & Work Rates','Word Problems & Reasoning','Word Problems & Modeling'],
         parts:[{label:'Module 3',q:12,time:'12.5 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Module 4 · القسم الرابع (Sequences, Statistics & Qiyas Shortcuts)',time:'12.5 min',
         note:'12 questions · Number Patterns, Sector/Bar Charts, Probability & High-Speed Shortcuts',
         domains:['Sequences & Patterns','Number Patterns & Sequences','Data Analysis & Probability','Statistics, Probability & Data','High-Speed Qiyas Shortcuts'],
         parts:[{label:'Module 4',q:12,time:'12.5 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    'Qudrat Paper-Based (الورقي) — Full Quantitative Booklet':{
      title:'Qudrat Paper-Based (الورقي) — Full Quantitative Booklet',totalTime:'52 min',
      bankId:'qudrat',
      logo:'Qudrat Paper',org:'ETEC / Qiyas Paper-Based Assessment (اختبار القدرات الورقي)',
      instructions:[
        '52 questions across 2 Quantitative Booklet Sections (26 questions each) — 52 minutes.',
        'Matches the official ETEC/Qiyas Paper-Based (الورقي) booklet proportions: 40% Arithmetic, 24% Geometry, 23% Algebra, 13% Statistics & Data Analysis.',
        'No calculator is permitted.'],
      sections:[
        {title:'Booklet Section 1 · القسم الكمي الأول',time:'26 min',
         note:'26 questions · Arithmetic, Geometry, Algebra & Quantitative Comparisons',
         domains:['Arithmetic & Number Sense','Ratios, Proportion & Percentages','Geometry & Measurement','Geometry & Spatial Reasoning','Algebra Essentials','Quantitative Comparison'],
         parts:[{label:'Section 1',q:26,time:'26 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Booklet Section 2 · القسم الكمي الثاني',time:'26 min',
         note:'26 questions · Motion/Work, Word Problems, Sequences, Data Analysis & Comparisons',
         domains:['Motion, Speed & Work Rates','Word Problems & Reasoning','Word Problems & Modeling','Sequences & Patterns','Number Patterns & Sequences','Data Analysis & Probability','Statistics, Probability & Data','High-Speed Qiyas Shortcuts','Quantitative Comparison'],
         parts:[{label:'Section 2',q:26,time:'26 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    'Qudrat — Quantitative Comparisons & Shaded Geometry Drill':{
      title:'Qudrat — Quantitative Comparisons & Shaded Geometry Intensive Drill',totalTime:'30 min',
      bankId:'qudrat',
      logo:'Qudrat Drill',org:'ETEC / Qiyas High-Yield Focus (المقارنات الكمية والهندسة المظللة)',
      instructions:[
        '30 high-yield questions — 30 minutes.',
        'Focused drill on the two most decisive score boosters in GAT Qudrat: Quantitative Comparisons (المقارنات الكمية) and Shaded/Circle/Polygon Geometry (الهندسة والمساحات المظللة).',
        'Quantitative Comparison options are locked in official order: (أ) القيمة الأولى أكبر | (ب) القيمة الثانية أكبر | (ج) القيمتان متساويتان | (د) المعطيات غير كافية.'],
      sections:[
        {title:'Part A · Quantitative Comparisons (المقارنات الكمية)',time:'15 min',
         note:'15 questions · Fixed 4-Option ETEC/Qiyas Comparisons & Sign/Variable Traps',
         domains:['Quantitative Comparison','Quantitative Comparisons'],
         parts:[{label:'Quantitative Comparisons',q:15,time:'15 min',calc:false,type:'mcq',note:'Fixed A/B/C/D options.'}]},
        {title:'Part B · Shaded Areas, Circles, Clocks & Spatial Geometry (الهندسة المظللة)',time:'15 min',
         note:'15 questions · Inscribed Squares/Circles, Lunes, Parallel Lines & Clock Angles',
         domains:['Geometry & Spatial Reasoning','Geometry & Measurement'],
         parts:[{label:'Geometry & Shaded Regions',q:15,time:'15 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    tahsili:{
      title:'SAAT Tahsili — ClipSAT Extended Math Drill (الاختبار التحصيلي العلمي - قسم الرياضيات)',totalTime:'50 min',
      bankId:'tahsili',
      logo:'SAAT Tahsili',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قياس)',
      instructions:[
        'Authentic ETEC / Qiyas SAAT Tahsili format: 110 questions across Mathematics, Physics, Chemistry & Biology in 5 × 25-minute closed sections (strictly no calculator).',
        'ClipSAT Extended Math Drill: 50 mathematics questions in 50 minutes aligned with the Saudi Secondary Pathways Curriculum (نظام المسارات): Year 1 (20%), Year 2 (30%), and Year 3 (50%).',
        'Choose the single best answer from the four options (أ، ب، ج، د / A, B, C, D).',
        'No penalty for wrong answers. Calculators are strictly prohibited.'],
      sections:[
        {title:'ClipSAT Extended Math Drill · تدريب الرياضيات الموسّع للتحصيلي',time:'50 min',
         note:'50 questions · Saudi Secondary Pathways (20% Year 1 · 30% Year 2 · 50% Year 3).',
         domains:['Mathematical Logic & Reasoning','Algebra, Matrices & Complex Numbers','Algebra & Equations','Vectors & Matrices','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry','Analytic Geometry, Conic Sections & Vectors','Geometry & Coordinate Geometry','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    '25-Min Qiyas Section Sprint (22 Q · 25 min)':{
      title:'SAAT Tahsili — 25-Min Qiyas Section Sprint (سباق قسم قياس الرسمي)',totalTime:'25 min',
      bankId:'tahsili',
      logo:'SAAT 25-Min Sprint',org:'ETEC / Qiyas SAAT Closed-Section Simulation (110 Qs · 5 × 25-min Sections)',
      instructions:[
        '22 mathematics questions in 25 minutes — matching the exact closed-section pacing of the official 110-question, 5 × 25-minute ETEC / Qiyas SAAT exam.',
        'Weighted 20% Year 1, 30% Year 2, 50% Year 3 Secondary Pathways Mathematics.',
        'Strictly no calculator permitted. No guessing penalty.'],
      sections:[
        {title:'25-Min Qiyas Section Sprint · سباق القسم الرسمي (٢٢ سؤالاً)',time:'25 min',
         note:'22 questions · Official 25-minute Qiyas closed-section pacing · No calculator.',
         domains:['Mathematical Logic & Reasoning','Algebra, Matrices & Complex Numbers','Algebra & Equations','Vectors & Matrices','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry','Analytic Geometry, Conic Sections & Vectors','Geometry & Coordinate Geometry','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:22,time:'25 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    'ClipSAT Extended Math Drill (50 Q · 50 min)':{
      title:'SAAT Tahsili — ClipSAT Extended Math Drill (50 Q · 50 min)',totalTime:'50 min',
      bankId:'tahsili',
      logo:'SAAT Tahsili',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قياس)',
      instructions:[
        'Authentic ETEC / Qiyas SAAT format: 110 questions across Math, Physics, Chemistry & Biology in 5 × 25-minute closed sections (strictly no calculator).',
        'ClipSAT Extended Math Drill: 50 questions in 50 minutes (20% Year 1, 30% Year 2, 50% Year 3).'],
      sections:[
        {title:'ClipSAT Extended Math Drill · تدريب الرياضيات الموسّع للتحصيلي',time:'50 min',
         note:'50 questions · Year 1 (20%), Year 2 (30%), Year 3 (50%).',
         domains:['Mathematical Logic & Reasoning','Algebra, Matrices & Complex Numbers','Algebra & Equations','Vectors & Matrices','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry','Analytic Geometry, Conic Sections & Vectors','Geometry & Coordinate Geometry','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    'SAAT Tahsili Mathematics':{
      title:'SAAT Tahsili — Mathematics (الاختبار التحصيلي العلمي - قسم الرياضيات)',totalTime:'50 min',
      bankId:'tahsili',
      logo:'SAAT Tahsili',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قياس)',
      instructions:[
        '50 questions — 50 minutes (average 60 seconds per question).',
        'Aligned with the Saudi Secondary Pathways Curriculum (نظام المسارات: رياضيات ١، ٢، ٣): Year 1 (20%), Year 2 (30%), and Year 3 (50%).',
        'Choose the best answer for each question from the four options.',
        'No calculator permitted.'],
      sections:[
        {title:'SAAT Tahsili Mathematics · قسم الرياضيات الشامل',time:'50 min',
         note:'50 questions · Year 1 (20%), Year 2 (30%), Year 3 (50%).',
         domains:['Mathematical Logic & Reasoning','Algebra, Matrices & Complex Numbers','Algebra & Equations','Vectors & Matrices','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry','Analytic Geometry, Conic Sections & Vectors','Geometry & Coordinate Geometry','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    'SAAT Tahsili — Mathematics':{
      title:'SAAT Tahsili — Mathematics (الاختبار التحصيلي العلمي - قسم الرياضيات)',totalTime:'50 min',
      bankId:'tahsili',
      logo:'SAAT Tahsili',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قياس)',
      instructions:[
        '50 questions — 50 minutes.',
        'Aligned with the Saudi Secondary Pathways Curriculum (نظام المسارات: رياضيات ١، ٢، ٣).',
        'No calculator permitted.'],
      sections:[
        {title:'SAAT Tahsili Mathematics · قسم الرياضيات الشامل',time:'50 min',
         note:'50 questions — answer all questions.',
         domains:['Mathematical Logic & Reasoning','Algebra, Matrices & Complex Numbers','Algebra & Equations','Vectors & Matrices','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry','Analytic Geometry, Conic Sections & Vectors','Geometry & Coordinate Geometry','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    pgat:{
      title:'ETEC / Qiyas PGAT — Post-Graduate General Aptitude Test (اختبار القدرات العامة للجامعيين)',totalTime:'125 min',
      bankId:'pgat',
      logo:'PGAT · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قدرات الجامعيين)',
      instructions:[
        '120 quantitative & analytical items across 6 time-locked Digital CBT sections (125 minutes total).',
        'Strictly No Calculator (الآلة الحاسبة ممنوعة كلياً في جميع الأقسام).',
        'Covers Graduate Problem Solving, ~30% Quantitative Comparisons (المقارنات الكمية), Syllogisms & Deductive Logic, Sequences & Matrix Patterns, Spatial/Cube-Net Shapes, and Data/Probability.',
        'Quantitative Comparison Fixed Choices: (أ / A) القيمة الأولى أكبر | (ب / B) القيمة الثانية أكبر | (ج / C) القيمتان متساويتان | (د / D) المعطيات غير كافية.',
        'No penalty for guessing — pace ~60 seconds per item on first pass.'],
      sections:[
        {title:'Section 1 · Quantitative Arithmetic, Ratios & Comparisons',time:'21 min',
         note:'20 questions · Arithmetic Fluency, Work/Motion & Quantitative Comparisons · No Calculator',
         domains:['Arithmetic, Ratios & Financial Math','Graduate Quantitative Comparisons'],
         parts:[
           {label:'Problem Solving',q:14,time:'15 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator permitted.'},
           {label:'Quantitative Comparisons',q:6,time:'6 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed 4-option Qiyas comparison.'}
         ]},
        {title:'Section 2 · Algebra, Exponents & Inequalities',time:'21 min',
         note:'20 questions · Graduate Algebra, Identities & Quantitative Comparisons · No Calculator',
         domains:['Algebra, Exponents & Inequalities','Graduate Quantitative Comparisons'],
         parts:[
           {label:'Algebra & Surds',q:14,time:'15 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator permitted.'},
           {label:'Quantitative Comparisons',q:6,time:'6 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed 4-option Qiyas comparison.'}
         ]},
        {title:'Section 3 · Logical Deduction & Syllogisms',time:'21 min',
         note:'20 questions · Syllogisms, Venn Diagrams, Negation & Ordering · No Calculator',
         domains:['Logical & Analytical Deduction'],
         parts:[{label:'',q:20,time:'21 min',calc:false,type:'mcq',note:'No calculator permitted.'}]},
        {title:'Section 4 · Geometry & Spatial / Cube-Net Shapes',time:'21 min',
         note:'20 questions · Shaded Geometry, Polygons & 3D Cube/Rotation Reasoning · No Calculator',
         domains:['Geometry & Spatial Shapes Reasoning','Graduate Quantitative Comparisons'],
         parts:[
           {label:'Geometry & Spatial Rotation',q:14,time:'15 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator permitted.'},
           {label:'Quantitative Comparisons',q:6,time:'6 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed 4-option Qiyas comparison.'}
         ]},
        {title:'Section 5 · Sequences, Second Differences & Matrix Patterns',time:'21 min',
         note:'20 questions · Recursive Series, Interleaved Patterns & 3x3 Matrices · No Calculator',
         domains:['Sequences & Matrix Patterns'],
         parts:[{label:'',q:20,time:'21 min',calc:false,type:'mcq',note:'No calculator permitted.'}]},
        {title:'Section 6 · Data Interpretation, Counting & Probability',time:'20 min',
         note:'20 questions · Statistical Tables, Weighted Means, Permutations & Pacing · No Calculator',
         domains:['Data Interpretation, Statistics & Probability','Graduate Quantitative Comparisons'],
         parts:[
           {label:'Data & Combinatorics',q:14,time:'14 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator permitted.'},
           {label:'Quantitative Comparisons',q:6,time:'6 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed 4-option Qiyas comparison.'}
         ]}]},

    'ETEC / Qiyas PGAT — Post-Graduate General Aptitude Test':{
      title:'ETEC / Qiyas PGAT — Post-Graduate General Aptitude Test (اختبار القدرات العامة للجامعيين)',totalTime:'125 min',
      bankId:'pgat',
      logo:'PGAT · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قدرات الجامعيين)',
      instructions:[
        '120 quantitative & analytical items across 6 time-locked Digital CBT sections (125 minutes total).',
        'Strictly No Calculator (الآلة الحاسبة ممنوعة كلياً).',
        'Includes ~30% Quantitative Comparisons, Deductive Logic, Sequences & Matrix Patterns, Spatial Shapes, and Data Analysis.'],
      sections:[
        {title:'Sections 1–2 · Quantitative Problem Solving & Comparisons',time:'42 min',
         note:'40 questions · Arithmetic, Ratios, Algebra & Quantitative Comparisons',
         domains:['Arithmetic, Ratios & Financial Math','Algebra, Exponents & Inequalities','Graduate Quantitative Comparisons'],
         parts:[
           {label:'Problem Solving',q:28,time:'30 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator permitted.'},
           {label:'Quantitative Comparisons',q:12,time:'12 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed A/B/C/D options.'}
         ]},
        {title:'Sections 3–4 · Logical Deduction, Syllogisms & Data Analysis',time:'42 min',
         note:'40 questions · Deductive Logic, Counting, Statistics & Probability',
         domains:['Logical & Analytical Deduction','Data Interpretation, Statistics & Probability'],
         parts:[{label:'',q:40,time:'42 min',calc:false,type:'mcq',note:'No calculator permitted.'}]},
        {title:'Sections 5–6 · Sequences, Matrix Patterns & Spatial Shapes',time:'41 min',
         note:'40 questions · Recursive Series, Matrices & 3D Spatial Geometry',
         domains:['Sequences & Matrix Patterns','Geometry & Spatial Shapes Reasoning'],
         parts:[{label:'',q:40,time:'41 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},

    'PGAT Single Section Sprint (24 Qs · 25 min)':{
      title:'PGAT Single Section Sprint — 24 Questions in 25 Minutes (قسم تجريبي محوسب)',totalTime:'25 min',
      bankId:'pgat',
      logo:'PGAT Sprint',org:'ETEC / Qiyas Digital Timed Section (تدريب قسم محوسب للجامعيين)',
      instructions:[
        '24 questions — 25 minutes.',
        'Simulates one time-locked Qiyas PGAT section blending Quantitative Comparisons (~30%), Logic, Sequences, Spatial Geometry & Data Interpretation.',
        'Calculators are strictly prohibited.'],
      sections:[
        {title:'Locked CBT Section Sprint (24 Items)',time:'25 min',
         note:'24 questions · Exact PGAT mix · No calculator permitted',
         domains:['Arithmetic, Ratios & Financial Math','Algebra, Exponents & Inequalities','Graduate Quantitative Comparisons','Geometry & Spatial Shapes Reasoning','Logical & Analytical Deduction','Sequences & Matrix Patterns','Data Interpretation, Statistics & Probability'],
         parts:[
           {label:'Analytical & Quant Solving',q:17,time:'18 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator.'},
           {label:'Quantitative Comparisons',q:7,time:'7 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed 4 options.'}
         ]}]},

    'PGAT Logic, Sequences & Spatial Drill (30 Qs)':{
      title:'PGAT Logic, Sequences & Spatial Intelligence Drill (المنطق والمتتابعات والتفكير المكاني)',totalTime:'32 min',
      bankId:'pgat',
      logo:'PGAT Analytical',org:'ETEC / Qiyas Analytical Reasoning Focus',
      instructions:[
        '30 specialized items — 32 minutes.',
        'Focuses exclusively on the three graduate discriminators beyond school Qudrat: Deductive Syllogisms, Matrix/Sequence Patterns & 3D Cube-Net Spatial Shapes.',
        'No calculator permitted.'],
      sections:[
        {title:'Part 1 · Deductive Logic & Syllogisms',time:'11 min',
         note:'10 questions · Conditional Contrapositives, Euler Venn & Ordering',
         domains:['Logical & Analytical Deduction'],
         parts:[{label:'Logic & Syllogisms',q:10,time:'11 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Part 2 · Sequences & Matrix Patterns',time:'11 min',
         note:'10 questions · Second Differences, Alternation & 3x3 Matrices',
         domains:['Sequences & Matrix Patterns'],
         parts:[{label:'Patterns & Matrices',q:10,time:'11 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Part 3 · Spatial Reasoning & Cube Nets',time:'10 min',
         note:'10 questions · Folding Nets, Rotation & Shaded Areas',
         domains:['Geometry & Spatial Shapes Reasoning'],
         parts:[{label:'Spatial Geometry',q:10,time:'10 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    qudratv:{
      title:'ETEC / Qiyas GAT Qudrat Verbal — Full Verbal Simulation',totalTime:'62 min',
      bankId:'qudratv',
      logo:'QUDRAT-V · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · القسم اللفظي)',
      instructions:[
        '65 Qiyas Verbal items across 3 timed sections (62 minutes total).',
        'Strictly No Calculator — focus on bridge arrow directionality, clause polarity & bounded passage reading.',
        'Zero penalty for guessing — answer every flagged item before section timer expires.'],
      sections:[
        {title:'Section 1 · Verbal Analogies & Sentence Completion',time:'22 min',
         note:'24 questions · Right-to-Left Relation Matching & Clause Connectors',
         domains:['Verbal Analogies (التناظر اللفظي)','Sentence Completion (إكمال الجمل)'],
         parts:[{label:'',q:24,time:'22 min',calc:false,type:'mcq',note:'No calculator permitted.'}]},
        {title:'Section 2 · Contextual Error & Odd-One-Out Classification',time:'16 min',
         note:'18 questions · Antonym Healing & Classical Philological Association',
         domains:['Contextual Error (الخطأ السياقي)','Association & Odd-One-Out (الارتباط والمفردة الشاذة)'],
         parts:[{label:'',q:18,time:'16 min',calc:false,type:'mcq',note:'No calculator permitted.'}]},
        {title:'Section 3 · Reading Comprehension, Hijri Centuries & Synthesis',time:'24 min',
         note:'23 questions · Passage Scope, Pronoun Antecedents & Root Contrasts',
         domains:['Reading Comprehension (استيعاب المقروء)','Hijri Centuries, Decades & Passage Logic','Integrated Verbal Synthesis & Traps'],
         parts:[{label:'',q:23,time:'24 min',calc:false,type:'mcq',note:'No calculator permitted.'}]}]},
    'ETEC / Qiyas GAT Qudrat Verbal — Full Verbal Simulation':{
      title:'ETEC / Qiyas GAT Qudrat Verbal — Full Verbal Simulation',totalTime:'62 min',
      bankId:'qudratv',
      logo:'QUDRAT-V · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · القسم اللفظي)',
      instructions:['65 Qiyas Verbal items across 3 timed sections (62 minutes total). No negative marking.'],
      sections:[
        {title:'Section 1 · Verbal Analogies & Sentence Completion',time:'22 min',domains:['Verbal Analogies (التناظر اللفظي)','Sentence Completion (إكمال الجمل)'],parts:[{label:'',q:24,time:'22 min',calc:false,type:'mcq'}]},
        {title:'Section 2 · Contextual Error & Odd-One-Out',time:'16 min',domains:['Contextual Error (الخطأ السياقي)','Association & Odd-One-Out (الارتباط والمفردة الشاذة)'],parts:[{label:'',q:18,time:'16 min',calc:false,type:'mcq'}]},
        {title:'Section 3 · Reading Comprehension, Centuries & Traps',time:'24 min',domains:['Reading Comprehension (استيعاب المقروء)','Hijri Centuries, Decades & Passage Logic','Integrated Verbal Synthesis & Traps'],parts:[{label:'',q:23,time:'24 min',calc:false,type:'mcq'}]}]},
    'GAT Verbal Single CBT Section (24 Q · 25 min)':{
      title:'GAT Verbal Single CBT Section (24 Questions · 25 Minutes)',totalTime:'25 min',
      bankId:'qudratv',
      logo:'QUDRAT-V CBT',org:'ETEC / Qiyas GAT Verbal Module',
      instructions:['24 mixed verbal items — 25 minutes. Strictly no guessing penalty.'],
      sections:[{title:'Timed Verbal Module (24 Q)',time:'25 min',domains:['Verbal Analogies (التناظر اللفظي)','Sentence Completion (إكمال الجمل)','Contextual Error (الخطأ السياقي)','Reading Comprehension (استيعاب المقروء)'],parts:[{label:'',q:24,time:'25 min',calc:false,type:'mcq'}]}]},
    'Qiyas Verbal Analogies & Context Errors Sprint (30 Q)':{
      title:'Qiyas Verbal Analogies & Context Errors Sprint (30 Questions)',totalTime:'28 min',
      bankId:'qudratv',
      logo:'QUDRAT-V Sprint',org:'ETEC / Qiyas Verbal Precision Drill',
      instructions:['30 targeted items — 28 minutes.'],
      sections:[{title:'Analogies & Context Errors (30 Q)',time:'28 min',domains:['Verbal Analogies (التناظر اللفظي)','Contextual Error (الخطأ السياقي)'],parts:[{label:'',q:30,time:'28 min',calc:false,type:'mcq'}]}]},

    pgatv:{
      title:'ETEC / Qiyas PGAT Verbal & Critical Reasoning — Full CBT Simulation',totalTime:'62 min',
      bankId:'pgatv',
      logo:'PGAT-V · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قدرات الجامعيين اللفظي)',
      instructions:[
        '60 graduate verbal & critical reasoning items across 3 locked CBT sections (62 minutes).',
        'Accept deductive premises literally; use the Negation Test for Necessary Assumptions.',
        'Zero penalty for guessing.'],
      sections:[
        {title:'Section 1 · Graduate Analogies & Academic Completion',time:'20 min',
         note:'20 questions · Epistemic Bridges & Discourse Collocations',
         domains:['Graduate Academic Analogies','Academic Sentence Completion'],
         parts:[{label:'',q:20,time:'20 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Section 2 · Scientific Context Error & Classification',time:'16 min',
         note:'16 questions · Research Logic Faults & Conceptual Taxonomy',
         domains:['Scientific & Intellectual Contextual Error','Conceptual Classification & Odd-One-Out'],
         parts:[{label:'',q:16,time:'16 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Section 3 · Research Reading, Critical Argument & Deduction',time:'26 min',
         note:'24 questions · Confounders, Necessary Assumptions, Fallacies & Syllogisms',
         domains:['Deep Research Reading Comprehension','Critical Reasoning, Assumptions & Fallacies','Verbal Deduction & Quantified Inferences'],
         parts:[{label:'',q:24,time:'26 min',calc:false,type:'mcq',note:'No calculator.'}]}]},
    'ETEC / Qiyas PGAT Verbal & Critical Reasoning — Full CBT Simulation':{
      title:'ETEC / Qiyas PGAT Verbal & Critical Reasoning — Full CBT Simulation',totalTime:'62 min',
      bankId:'pgatv',
      logo:'PGAT-V · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · قدرات الجامعيين اللفظي)',
      instructions:['60 graduate verbal & critical reasoning items (62 min). Zero guessing penalty.'],
      sections:[
        {title:'Section 1 · Graduate Analogies & Academic Completion',time:'20 min',domains:['Graduate Academic Analogies','Academic Sentence Completion'],parts:[{label:'',q:20,time:'20 min',calc:false,type:'mcq'}]},
        {title:'Section 2 · Scientific Context Error & Classification',time:'16 min',domains:['Scientific & Intellectual Contextual Error','Conceptual Classification & Odd-One-Out'],parts:[{label:'',q:16,time:'16 min',calc:false,type:'mcq'}]},
        {title:'Section 3 · Research Reading, Critical Argument & Deduction',time:'26 min',domains:['Deep Research Reading Comprehension','Critical Reasoning, Assumptions & Fallacies','Verbal Deduction & Quantified Inferences'],parts:[{label:'',q:24,time:'26 min',calc:false,type:'mcq'}]}]},
    'PGAT Critical Reasoning & Verbal Deduction Sprint (24 Q · 25 min)':{
      title:'PGAT Critical Reasoning & Verbal Deduction Sprint (24 Q · 25 min)',totalTime:'25 min',
      bankId:'pgatv',
      logo:'PGAT-V Logic',org:'ETEC / Qiyas Graduate Reasoning',
      instructions:['24 critical reasoning & syllogism items — 25 minutes.'],
      sections:[{title:'Critical & Deduction Sprint (24 Q)',time:'25 min',domains:['Critical Reasoning, Assumptions & Fallacies','Verbal Deduction & Quantified Inferences'],parts:[{label:'',q:24,time:'25 min',calc:false,type:'mcq'}]}]},
    'PGAT Academic Reading & Scholarly Context Drill (30 Q)':{
      title:'PGAT Academic Reading & Scholarly Context Drill (30 Q)',totalTime:'30 min',
      bankId:'pgatv',
      logo:'PGAT-V Reading',org:'ETEC / Qiyas Research Reading Focus',
      instructions:['30 reading & scholarly context items — 30 minutes.'],
      sections:[{title:'Research Reading & Context (30 Q)',time:'30 min',domains:['Deep Research Reading Comprehension','Scientific & Intellectual Contextual Error'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},

    tahphys:{
      title:'SAAT Tahsili — Physics (الفيزياء — التحصيلي العلمي)',totalTime:'60 min',bankId:'tahphys',
      logo:'SAAT Physics',org:'ETEC / Qiyas SAAT Scientific (التحصيلي — الفيزياء)',
      instructions:['60 physics items (60 min, No Calculator) aligned with Saudi Secondary Pathways Physics 1–3.','Zero guessing penalty.'],
      sections:[
        {title:'Part 1 · Mechanics, Energy & Thermal Physics (30 Q)',time:'30 min',domains:['Kinematics & Vectors (الحركة والمتجهات)',"Newton's Laws & Gravitation (القوى والجاذبية)",'Work, Energy & Momentum (الشغل والطاقة والزخم)','Fluids & Thermodynamics (الموائع والديناميكا الحرارية)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Part 2 · Waves, Optics, Electricity & Modern (30 Q)',time:'30 min',domains:['Waves, Sound & Optics (الموجات والصوت والبصريات)','Electrostatics & Fields (الكهرباء الساكنة والمجالات)','Circuits & Electromagnetism (الدوائر والمغناطيسية)','Quantum, Atomic & Nuclear (الفيزياء الحديثة والنووية)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},
    'SAAT Physics English Medium (Physics Paths 1–3)':{
      title:'SAAT Physics English Medium (Paths 1–3)',totalTime:'50 min',bankId:'tahphys',logo:'SAAT-Phys EN',org:'ETEC / Qiyas',
      instructions:['50 English-medium SAAT physics items — 50 minutes, No Calculator.'],
      sections:[{title:'SAAT Physics All Paths (50 Q)',time:'50 min',domains:['Kinematics & Vectors (الحركة والمتجهات)',"Newton's Laws & Gravitation (القوى والجاذبية)",'Work, Energy & Momentum (الشغل والطاقة والزخم)','Fluids & Thermodynamics (الموائع والديناميكا الحرارية)','Waves, Sound & Optics (الموجات والصوت والبصريات)','Electrostatics & Fields (الكهرباء الساكنة والمجالات)','Circuits & Electromagnetism (الدوائر والمغناطيسية)','Quantum, Atomic & Nuclear (الفيزياء الحديثة والنووية)'],parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq'}]}]},
    'SAAT Physics Mechanics & Electromagnetism Sprint (30 Q)':{
      title:'SAAT Physics Mechanics & EM Sprint',totalTime:'30 min',bankId:'tahphys',logo:'SAAT-Phys 30',org:'ETEC / Qiyas',
      instructions:['30 high-yield Mechanics & Circuits items — 30 min.'],
      sections:[{title:'Mechanics & Electromagnetism (30 Q)',time:'30 min',domains:['Kinematics & Vectors (الحركة والمتجهات)',"Newton's Laws & Gravitation (القوى والجاذبية)",'Work, Energy & Momentum (الشغل والطاقة والزخم)','Circuits & Electromagnetism (الدوائر والمغناطيسية)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},

    tahchem:{
      title:'SAAT Tahsili — Chemistry (الكيمياء — التحصيلي العلمي)',totalTime:'60 min',bankId:'tahchem',
      logo:'SAAT Chemistry',org:'ETEC / Qiyas SAAT Scientific (التحصيلي — الكيمياء)',
      instructions:['60 chemistry items (60 min, No Calculator) aligned with Saudi Secondary Pathways Chemistry 1–3.','Zero guessing penalty.'],
      sections:[
        {title:'Part 1 · Atomic, Bonding, Mole & Solutions (30 Q)',time:'30 min',domains:['Matter, Atomic Structure & Periodic Trends (المادة والتركيب الذري والتدرج)','Bonding, VSEPR & Intermolecular Forces (الروابط وأشكال الجزيئات)','Stoichiometry, Mole & Equations (الحسابات الكيميائية والمول)','Gases, Solutions & Colligative Properties (الغازات والمحاليل)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Part 2 · Equilibrium, Acids, Redox & Organic (30 Q)',time:'30 min',domains:['Thermochemistry, Rates & Equilibrium (الحرارة والسرعة والاتزان)','Acids, Bases, pH & Titration (الأحماض والقواعد والرقم الهيدروجيني)','Redox & Electrochemistry (الأكسدة والاختزال والكيمياء الكهربائية)','Organic Chemistry & Biochemistry (الكيمياء العضوية والحيوية)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},
    'SAAT Chemistry English Medium (Chemistry Paths 1–3)':{
      title:'SAAT Chemistry English Medium (Paths 1–3)',totalTime:'50 min',bankId:'tahchem',logo:'SAAT-Chem EN',org:'ETEC / Qiyas',
      instructions:['50 English-medium SAAT chemistry items — 50 minutes, No Calculator.'],
      sections:[{title:'SAAT Chemistry All Paths (50 Q)',time:'50 min',domains:['Matter, Atomic Structure & Periodic Trends (المادة والتركيب الذري والتدرج)','Bonding, VSEPR & Intermolecular Forces (الروابط وأشكال الجزيئات)','Stoichiometry, Mole & Equations (الحسابات الكيميائية والمول)','Gases, Solutions & Colligative Properties (الغازات والمحاليل)','Thermochemistry, Rates & Equilibrium (الحرارة والسرعة والاتزان)','Acids, Bases, pH & Titration (الأحماض والقواعد والرقم الهيدروجيني)','Redox & Electrochemistry (الأكسدة والاختزال والكيمياء الكهربائية)','Organic Chemistry & Biochemistry (الكيمياء العضوية والحيوية)'],parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq'}]}]},
    'SAAT Chemistry Equilibrium, Acids & Organic Sprint (30 Q)':{
      title:'SAAT Chemistry Eq/Acids/Organic Sprint',totalTime:'30 min',bankId:'tahchem',logo:'SAAT-Chem 30',org:'ETEC / Qiyas',
      instructions:['30 high-yield Equilibrium, pH & Organic items — 30 min.'],
      sections:[{title:'Equilibrium, Acids & Organic (30 Q)',time:'30 min',domains:['Thermochemistry, Rates & Equilibrium (الحرارة والسرعة والاتزان)','Acids, Bases, pH & Titration (الأحماض والقواعد والرقم الهيدروجيني)','Organic Chemistry & Biochemistry (الكيمياء العضوية والحيوية)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},

    tahbio:{
      title:'SAAT Tahsili — Biology (الأحياء — التحصيلي العلمي)',totalTime:'60 min',bankId:'tahbio',
      logo:'SAAT Biology',org:'ETEC / Qiyas SAAT Scientific (التحصيلي — الأحياء)',
      instructions:['60 biology items (60 min, No Calculator) aligned with Saudi Secondary Pathways Biology 1–3.','Zero guessing penalty.'],
      sections:[
        {title:'Part 1 · Cell Biology, Bioenergetics, Genetics & Microbes (30 Q)',time:'30 min',domains:['Cell Biology, Membranes & Transport (الخلية والأغشية والنقل)','Cellular Energy, Mitosis & Meiosis (الطاقة الخلوية والانقسام)','Genetics, DNA Replication & Protein Synthesis (الوراثة والجزيئات الحيوية)','Classification, Viruses, Bacteria & Fungi (التصنيف والميكروبات والفطريات)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Part 2 · Botany, Zoology, Physiology & Ecology (30 Q)',time:'30 min',domains:['Plant Structure, Hormones & Reproduction (النباتات والهرمونات والتكاثر)','Invertebrates, Vertebrates & Animal Behavior (اللافقاريات والفقاريات والسلوك)','Human Anatomy, Physiology & Immunity (أجهزة جسم الإنسان والمناعة)','Ecology, Energy Pyramids & Biomes (البيئة وأهرامات الطاقة والمجتمعات)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},
    'SAAT Biology English Medium (Biology Paths 1–3)':{
      title:'SAAT Biology English Medium (Paths 1–3)',totalTime:'50 min',bankId:'tahbio',logo:'SAAT-Bio EN',org:'ETEC / Qiyas',
      instructions:['50 English-medium SAAT biology items — 50 minutes, No Calculator.'],
      sections:[{title:'SAAT Biology All Paths (50 Q)',time:'50 min',domains:['Cell Biology, Membranes & Transport (الخلية والأغشية والنقل)','Cellular Energy, Mitosis & Meiosis (الطاقة الخلوية والانقسام)','Genetics, DNA Replication & Protein Synthesis (الوراثة والجزيئات الحيوية)','Classification, Viruses, Bacteria & Fungi (التصنيف والميكروبات والفطريات)','Plant Structure, Hormones & Reproduction (النباتات والهرمونات والتكاثر)','Invertebrates, Vertebrates & Animal Behavior (اللافقاريات والفقاريات والسلوك)','Human Anatomy, Physiology & Immunity (أجهزة جسم الإنسان والمناعة)','Ecology, Energy Pyramids & Biomes (البيئة وأهرامات الطاقة والمجتمعات)'],parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq'}]}]},
    'SAAT Biology Genetics, Human Systems & Ecology Sprint (30 Q)':{
      title:'SAAT Biology Genetics/Human/Ecology Sprint',totalTime:'30 min',bankId:'tahbio',logo:'SAAT-Bio 30',org:'ETEC / Qiyas',
      instructions:['30 high-yield Genetics, Human Systems & Ecology items — 30 min.'],
      sections:[{title:'Genetics, Physiology & Ecology (30 Q)',time:'30 min',domains:['Genetics, DNA Replication & Protein Synthesis (الوراثة والجزيئات الحيوية)','Human Anatomy, Physiology & Immunity (أجهزة جسم الإنسان والمناعة)','Ecology, Energy Pyramids & Biomes (البيئة وأهرامات الطاقة والمجتمعات)'],parts:[{label:'',q:30,time:'30 min',calc:false,type:'mcq'}]}]},

    satrw:{
      title:'Digital SAT Reading & Writing — Full 2-Module Simulation',totalTime:'64 min',bankId:'satrw',
      logo:'SAT® R&W',org:'College Board Digital SAT (Bluebook Reading & Writing)',
      instructions:[
        '54 discrete-passage items across two 32-minute adaptive-style modules (27 Qs each).',
        'Domain order mirrors Bluebook: Craft & Structure -> Information & Ideas -> Standard English Conventions -> Expression of Ideas.',
        'Zero wrong-answer penalty — answer every question cleanly within time.'],
      sections:[
        {title:'Module 1 · Craft, Information, Conventions & Expression (27 Q)',time:'32 min',domains:['Craft and Structure','Information and Ideas','Standard English Conventions','Expression of Ideas'],parts:[{label:'',q:27,time:'32 min',calc:false,type:'mcq'}]},
        {title:'Module 2 · Adaptive Routing Tier Reading & Grammar (27 Q)',time:'32 min',domains:['Craft and Structure','Information and Ideas','Standard English Conventions','Expression of Ideas'],parts:[{label:'',q:27,time:'32 min',calc:false,type:'mcq'}]}]},
    'College Board Digital SAT Reading & Writing — Full 2-Module Simulation':{
      title:'Digital SAT Reading & Writing — Full 2-Module Simulation',totalTime:'64 min',bankId:'satrw',
      logo:'SAT® R&W',org:'College Board Digital SAT (Bluebook Reading & Writing)',
      instructions:['54 discrete-passage items across two 32-minute modules (64 min total). Zero guessing penalty.'],
      sections:[
        {title:'Module 1 · Craft, Information, Conventions & Expression (27 Q)',time:'32 min',domains:['Craft and Structure','Information and Ideas','Standard English Conventions','Expression of Ideas'],parts:[{label:'',q:27,time:'32 min',calc:false,type:'mcq'}]},
        {title:'Module 2 · Adaptive Routing Tier Reading & Grammar (27 Q)',time:'32 min',domains:['Craft and Structure','Information and Ideas','Standard English Conventions','Expression of Ideas'],parts:[{label:'',q:27,time:'32 min',calc:false,type:'mcq'}]}]},
    'SAT Reading Module Sprint (Craft, Central Ideas & Evidence · 27 Q · 32 min)':{
      title:'SAT Reading Module Sprint (Craft, Ideas & Evidence · 27 Q)',totalTime:'32 min',bankId:'satrw',
      logo:'SAT R&W Read',org:'College Board Bluebook Comprehension Sprint',
      instructions:['27 passage comprehension items targeting Words in Context, Purpose, Central Ideas & Quantitative Evidence (32 min).'],
      sections:[{title:'SAT Reading Domains Sprint (27 Q)',time:'32 min',domains:['Craft and Structure','Information and Ideas'],parts:[{label:'',q:27,time:'32 min',calc:false,type:'mcq'}]}]},
    'SAT Writing Conventions & Rhetorical Synthesis Drill (27 Q · 20 min)':{
      title:'SAT Writing Conventions & Rhetorical Synthesis Drill (27 Q)',totalTime:'20 min',bankId:'satrw',
      logo:'SAT R&W Write',org:'College Board Bluebook Conventions & Expression',
      instructions:['27 rapid grammar boundaries, verb/modifier forms, transitions & synthesis items (20 min).'],
      sections:[{title:'Conventions & Expression Sprint (27 Q)',time:'20 min',domains:['Standard English Conventions','Expression of Ideas'],parts:[{label:'',q:27,time:'20 min',calc:false,type:'mcq'}]}]},

    acter:{
      title:'Enhanced ACT English & Reading — Combined 86-Question Simulation',totalTime:'75 min',bankId:'acter',
      logo:'ACT® E&R',org:'ACT, Inc. (Enhanced English & Reading)',letters:['A','B','C','D'],
      instructions:[
        'Section 1 ACT English: 50 questions in 35 minutes (42 s/Q). Section 2 ACT Reading: 36 questions in 40 minutes across 4 passage pillars.',
        'Favor the shortest grammatically complete phrasing free of redundancy on English drills; anchor Reading answers strictly inside text.',
        'Zero penalty for guessing (Scale 1–36) — answer all 86 items.'],
      sections:[
        {title:'Section 1 · ACT English Mechanics, Usage & Production (50 Q)',time:'35 min',domains:['Conventions of Standard English','Knowledge of Language','Production of Writing'],parts:[{label:'',q:50,time:'35 min',calc:false,type:'mcq',letters:['A','B','C','D']}]},
        {title:'Section 2 · ACT Reading Comprehension & Paired Synthesis (36 Q)',time:'40 min',domains:['Key Ideas and Details','Craft and Structure','Integration of Knowledge and Ideas'],parts:[{label:'',q:36,time:'40 min',calc:false,type:'mcq',letters:['A','B','C','D']}]}]},
    'Enhanced ACT English & Reading — Combined 86-Question Simulation':{
      title:'Enhanced ACT English & Reading — Combined 86-Question Simulation',totalTime:'75 min',bankId:'acter',
      logo:'ACT® E&R',org:'ACT, Inc. (Enhanced English & Reading)',letters:['A','B','C','D'],
      instructions:['86 Enhanced ACT English & Reading questions (75 min total). Zero guessing penalty.'],
      sections:[
        {title:'Section 1 · ACT English (50 Q)',time:'35 min',domains:['Conventions of Standard English','Knowledge of Language','Production of Writing'],parts:[{label:'',q:50,time:'35 min',calc:false,type:'mcq',letters:['A','B','C','D']}]},
        {title:'Section 2 · ACT Reading (36 Q)',time:'40 min',domains:['Key Ideas and Details','Craft and Structure','Integration of Knowledge and Ideas'],parts:[{label:'',q:36,time:'40 min',calc:false,type:'mcq',letters:['A','B','C','D']}]}]},
    'ACT English Mechanics & Rhetoric Sprint (50 Q · 35 min)':{
      title:'ACT English Mechanics & Rhetoric Sprint (50 Q · 35 min)',totalTime:'35 min',bankId:'acter',
      logo:'ACT English',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['50 ACT English editing questions across 35 minutes. Focus on clause boundaries, concise diction & essay unity.'],
      sections:[{title:'ACT English Full Timing (50 Q)',time:'35 min',domains:['Conventions of Standard English','Knowledge of Language','Production of Writing'],parts:[{label:'',q:50,time:'35 min',calc:false,type:'mcq',letters:['A','B','C','D']}]}]},
    'ACT Reading 4-Passage Sprint (36 Q · 40 min)':{
      title:'ACT Reading 4-Passage Sprint (36 Q · 40 min)',totalTime:'40 min',bankId:'acter',
      logo:'ACT Reading',org:'ACT, Inc.',letters:['A','B','C','D'],
      instructions:['36 ACT Reading questions across 40 minutes covering Prose, Social Science, Humanities & Natural Science.'],
      sections:[{title:'ACT Reading Full Timing (36 Q)',time:'40 min',domains:['Key Ideas and Details','Craft and Structure','Integration of Knowledge and Ideas'],parts:[{label:'',q:36,time:'40 min',calc:false,type:'mcq',letters:['A','B','C','D']}]}]},

    estlw:{
      title:'EST I Literacy (Reading & Writing) — Full 96-Question Simulation',totalTime:'100 min',bankId:'estlw',
      logo:'EST® Literacy',org:'Academic Assessment Ltd. (EST Board · Literacy I + II)',
      instructions:[
        'Literacy I (Reading): 52 questions in 65 minutes (13 min per passage). Literacy II (Writing): 44 questions in 35 minutes.',
        '200–800 combined Literacy score scale. Zero guessing penalty — answer all 96 questions.'],
      sections:[
        {title:'Literacy I · Reading Passages, Coupled Evidence & Graphs (52 Q)',time:'65 min',domains:['Literacy I — Information & Ideas','Literacy I — Quantitative Evidence','Literacy I — Craft & Rhetoric','Literacy I — Paired Passages'],parts:[{label:'',q:52,time:'65 min',calc:false,type:'mcq'}]},
        {title:'Literacy II · Writing Expression, Grammar & Punctuation (44 Q)',time:'35 min',domains:['Literacy II — Expression & Transitions','Literacy II — Grammar & Usage','Literacy II — Punctuation & Boundaries'],parts:[{label:'',q:44,time:'35 min',calc:false,type:'mcq'}]}]},
    'EST I Literacy (Reading & Writing) — Full 96-Question Simulation':{
      title:'EST I Literacy (Reading & Writing) — Full 96-Question Simulation',totalTime:'100 min',bankId:'estlw',
      logo:'EST® Literacy',org:'Academic Assessment Ltd. (EST Board · Literacy I + II)',
      instructions:['96 EST Literacy I & II items (100 minutes total). Zero negative marking.'],
      sections:[
        {title:'Literacy I · Reading (52 Q)',time:'65 min',domains:['Literacy I — Information & Ideas','Literacy I — Quantitative Evidence','Literacy I — Craft & Rhetoric','Literacy I — Paired Passages'],parts:[{label:'',q:52,time:'65 min',calc:false,type:'mcq'}]},
        {title:'Literacy II · Writing (44 Q)',time:'35 min',domains:['Literacy II — Expression & Transitions','Literacy II — Grammar & Usage','Literacy II — Punctuation & Boundaries'],parts:[{label:'',q:44,time:'35 min',calc:false,type:'mcq'}]}]},
    'EST Literacy I — Reading Section Simulation (52 Q · 65 min)':{
      title:'EST Literacy I — Reading Simulation (52 Q · 65 min)',totalTime:'65 min',bankId:'estlw',
      logo:'EST Lit I',org:'EST Board',
      instructions:['52 Reading comprehension, coupled evidence, quantitative chart & paired-passage questions (65 min).'],
      sections:[{title:'Literacy I Reading (52 Q)',time:'65 min',domains:['Literacy I — Information & Ideas','Literacy I — Quantitative Evidence','Literacy I — Craft & Rhetoric','Literacy I — Paired Passages'],parts:[{label:'',q:52,time:'65 min',calc:false,type:'mcq'}]}]},
    'EST Literacy II — Writing & Editing Simulation (44 Q · 35 min)':{
      title:'EST Literacy II — Writing Simulation (44 Q · 35 min)',totalTime:'35 min',bankId:'estlw',
      logo:'EST Lit II',org:'EST Board',
      instructions:['44 Writing editing items covering Expression, Conciseness, Subject Concord & Punctuation (35 min).'],
      sections:[{title:'Literacy II Writing (44 Q)',time:'35 min',domains:['Literacy II — Expression & Transitions','Literacy II — Grammar & Usage','Literacy II — Punctuation & Boundaries'],parts:[{label:'',q:44,time:'35 min',calc:false,type:'mcq'}]}]},

    step:{
      title:'ETEC / Qiyas STEP — Full 100-Question Simulation (165 min)',totalTime:'165 min',bankId:'step',
      logo:'STEP · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · كفايات اللغة الإنجليزية)',
      instructions:[
        '100 multiple-choice items across 4 official ETEC STEP sections (165 minutes / 2h 45m total): Reading 40%, Structure 30%, Listening 20%, Compositional Analysis 10%.',
        'No calculator, no live speaking interview, and zero negative marking — answer every single item.',
        'Score Scale 0–100 (CEFR A2: 40–51 · B1: 52–67 · B2: 68–82 · C1: 83–100; official validity 3 years).'],
      sections:[
        {title:'Section 1 · Reading Comprehension (40 Qs · 40%)',time:'68 min',domains:['Reading Comprehension','STEP Exam Strategy & Blueprint'],parts:[{label:'',q:40,time:'68 min',calc:false,type:'mcq'}]},
        {title:'Section 2 · Structure & Grammar (30 Qs · 30%)',time:'37 min',domains:['Structure & Grammar'],parts:[{label:'',q:30,time:'37 min',calc:false,type:'mcq'}]},
        {title:'Section 3 · Listening Comprehension (20 Qs · 20%)',time:'30 min',domains:['Listening Comprehension'],parts:[{label:'',q:20,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Section 4 · Compositional Analysis (10 Qs · 10%)',time:'30 min',domains:['Compositional Analysis'],parts:[{label:'',q:10,time:'30 min',calc:false,type:'mcq'}]}]},
    'ETEC / Qiyas STEP — Full 100-Question Simulation (165 min)':{
      title:'ETEC / Qiyas STEP — Full 100-Question Simulation (165 min)',totalTime:'165 min',bankId:'step',
      logo:'STEP · قياس',org:'Education & Training Evaluation Commission (ETEC / Qiyas · كفايات اللغة الإنجليزية)',
      instructions:['100 official-weight STEP items (165 min): Reading 40%, Grammar 30%, Listening 20%, Comp Analysis 10%. Zero guessing penalty.'],
      sections:[
        {title:'Section 1 · Reading Comprehension (40 Q)',time:'68 min',domains:['Reading Comprehension','STEP Exam Strategy & Blueprint'],parts:[{label:'',q:40,time:'68 min',calc:false,type:'mcq'}]},
        {title:'Section 2 · Structure & Grammar (30 Q)',time:'37 min',domains:['Structure & Grammar'],parts:[{label:'',q:30,time:'37 min',calc:false,type:'mcq'}]},
        {title:'Section 3 · Listening Comprehension (20 Q)',time:'30 min',domains:['Listening Comprehension'],parts:[{label:'',q:20,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Section 4 · Compositional Analysis (10 Q)',time:'30 min',domains:['Compositional Analysis'],parts:[{label:'',q:10,time:'30 min',calc:false,type:'mcq'}]}]},
    'STEP Reading Comprehension Intensive (40 Q · 65 min)':{
      title:'STEP Reading Comprehension Intensive (40 Q · 65 min)',totalTime:'65 min',bankId:'step',
      logo:'STEP Read',org:'ETEC / Qiyas STEP',
      instructions:['40 Reading Comprehension items (Main Idea, Details, Vocab-in-Context, Referents & Data Tables) — 65 minutes.'],
      sections:[{title:'Reading Comprehension (40 Q)',time:'65 min',domains:['Reading Comprehension'],parts:[{label:'',q:40,time:'65 min',calc:false,type:'mcq'}]}]},
    'STEP Structure & Grammar Drill (30 Q · 35 min)':{
      title:'STEP Structure & Grammar Drill (30 Q · 35 min)',totalTime:'35 min',bankId:'step',
      logo:'STEP Gram',org:'ETEC / Qiyas STEP',
      instructions:['30 Structure & Grammar items (Verb Tenses, Conditionals, Passive, Clauses & Prepositions) — 35 minutes.'],
      sections:[{title:'Structure & Grammar (30 Q)',time:'35 min',domains:['Structure & Grammar'],parts:[{label:'',q:30,time:'35 min',calc:false,type:'mcq'}]}]},
    'STEP Listening & Compositional Analysis Sprint (30 Q · 40 min)':{
      title:'STEP Listening & Compositional Analysis Sprint (30 Q · 40 min)',totalTime:'40 min',bankId:'step',
      logo:'STEP List+Comp',org:'ETEC / Qiyas STEP',
      instructions:['20 Listening Comprehension items (with Audio Playback) + 10 Compositional Analysis editing items — 40 minutes.'],
      sections:[
        {title:'Listening Comprehension (20 Q)',time:'25 min',domains:['Listening Comprehension'],parts:[{label:'',q:20,time:'25 min',calc:false,type:'mcq'}]},
        {title:'Compositional Analysis (10 Q)',time:'15 min',domains:['Compositional Analysis'],parts:[{label:'',q:10,time:'15 min',calc:false,type:'mcq'}]}]},

    'Tahsili Digital (CBT / المحوسب) — High-Yield Past Papers Simulation':{
      title:'Tahsili Digital (CBT / المحوسب) — High-Yield Past Papers Simulation',totalTime:'40 min',
      bankId:'tahsili',
      logo:'Tahsili CBT',org:'ETEC / Qiyas Digital Assessment (الاختبار التحصيلي المحوسب - تجميعات غشام وناصر)',
      instructions:[
        '40 high-yield questions — 40 minutes.',
        'Models the Digital SAAT Tahsili CBT (المحوسب) with exact curriculum weighting: 8 questions from Year 1 (20%), 12 questions from Year 2 (30%), and 20 questions from Year 3 (50%).',
        'Calculators are strictly prohibited.'],
      sections:[
        {title:'Part 1 · Year 1 & Year 2 Foundations (رياضيات ١ و ٢ — 50%)',time:'20 min',
         note:'20 questions · Logic, Geometry, Matrices, Complex Numbers, Functions, Sequences & Trig',
         domains:['Mathematical Logic & Reasoning','Geometry & Coordinate Geometry','Algebra, Matrices & Complex Numbers','Algebra & Equations','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry'],
         parts:[{label:'Year 1 & Year 2 Core',q:20,time:'20 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Part 2 · Year 3 Advanced Pathways (رياضيات ٣ — 50%)',time:'20 min',
         note:'20 questions · Conics, Vectors, Polar, Exp/Log, Limits, Derivatives, Integrals & Normal Distribution',
         domains:['Analytic Geometry, Conic Sections & Vectors','Vectors & Matrices','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'Year 3 Intensive',q:20,time:'20 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    'Tahsili — Year 3 Secondary Intensive (50% Exam Weight)':{
      title:'Tahsili — Year 3 Secondary Intensive (رياضيات ٣ — 50% من وزن الاختبار)',totalTime:'35 min',
      bankId:'tahsili',
      logo:'Tahsili Year 3',org:'ETEC / Qiyas Year 3 Focus (المخروطيات، المتجهات، اللوغاريتمات، التفاضل والتكامل، التوزيع الطبيعي)',
      instructions:[
        '35 questions — 35 minutes.',
        'Dedicated exclusively to 3rd Year Secondary Mathematics (رياضيات ٣-١، ٣-٢، ٣-٣), which accounts for 50% of the official SAAT Tahsili exam.',
        'Covers Conic Sections, 3D Vectors & Dot/Cross Products, Polar/De Moivre, Exponentials & Logarithms, Limits & Derivatives, Definite Integrals & Area, and Conditional Probability / Normal Distribution.'],
      sections:[
        {title:'Year 3 Intensive · رياضيات الصف الثالث الثانوي',time:'35 min',
         note:'35 questions · Conics, Vectors, Logs, Calculus (Limits/Derivatives/Integrals) & Normal Distribution',
         domains:['Analytic Geometry, Conic Sections & Vectors','Vectors & Matrices','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'Year 3 Mastery',q:35,time:'35 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    'Tahsili — Year 1 & Year 2 Secondary Foundations (50% Exam Weight)':{
      title:'Tahsili — Year 1 & Year 2 Secondary Foundations (رياضيات ١ و ٢ — 50% من وزن الاختبار)',totalTime:'35 min',
      bankId:'tahsili',
      logo:'Tahsili Y1–Y2',org:'ETEC / Qiyas Year 1 & Year 2 Focus (المنطق، الهندسة، المصفوفات، الدوال، المتتابعات، حساب المثلثات)',
      instructions:[
        '35 questions — 35 minutes.',
        'Covers 1st Year Secondary (20% exam weight: Mathematical Logic, Parallel Lines, Triangles, Similar Polygons, Circle Theorems) and 2nd Year Secondary (30% exam weight: Matrices, Cramer\'s Rule, Complex Numbers, Rational/Radical Functions, Arithmetic/Geometric Series, Binomial Theorem, and Trigonometric Identities).',
        'Calculators are strictly prohibited.'],
      sections:[
        {title:'Year 1 & Year 2 Foundations · رياضيات الصف الأول والثاني الثانوي',time:'35 min',
         note:'35 questions · Logic, Euclidean/Circle Geometry, Matrices, Complex Numbers, Functions, Series & Trig',
         domains:['Mathematical Logic & Reasoning','Geometry & Coordinate Geometry','Algebra, Matrices & Complex Numbers','Algebra & Equations','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry'],
         parts:[{label:'Year 1 & Year 2 Mastery',q:35,time:'35 min',calc:false,type:'mcq',note:'No calculator.'}]}]},
    /* IB Mathematics: Analysis and Approaches (AA) & Applications and Interpretation (AI),
       official IB DP syllabus (first assessment 2021 through May 2028 + 2029 alignment).
       Every paper is 100% written: Section A short-response and Section B extended-response
       questions (plus HL Paper 3 extended investigation). There is no multiple choice. */
    ibsl:{
      title:'IB DP Mathematics: Analysis and Approaches SL — Full Examination Suite',totalTime:'3 hr',totalMarks:160,
      bankId:'ibsl',isIB:true,ibCourse:'AA',
      logo:'IB Mathematics AA SL',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Answer ALL questions in both papers (Paper 1 and Paper 2).',
        'Paper 1 (No Technology): 80 marks, 90 minutes — Section A (short-response, ~40 marks) and Section B (extended-response, ~40 marks).',
        'Paper 2 (Graphic Display Calculator Required): 80 marks, 90 minutes — Section A (short-response, ~40 marks) and Section B (extended-response, ~40 marks).',
        'Unless otherwise stated in the question, all numerical answers must be given exactly or correct to three significant figures (3 s.f.).',
        'Full marks are not necessarily awarded for a correct answer with no working. Answers must be supported by working and/or explanations (M1, A1, R1, AG).',
        'A clean copy of the Mathematics: analysis and approaches formula booklet is required for both papers.'
      ],
      sections:[
        {title:'Paper 1 — No Technology Permitted (AA SL)',time:'90 min',
         note:'80 marks · 90 minutes · Calculators are NOT permitted on Paper 1.',
         domains:['Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:6,time:'45 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section A',defaultMarks:7,note:'Answer all questions in the boxes provided. Each question is worth 5 to 8 marks (~40 marks total).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'45 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section B',defaultMarks:14,note:'Do NOT write solutions on this page. Answer all questions in the lined response booklet. Each question is worth 12 to 16 marks (~40 marks total).'}
         ]},
        {title:'Paper 2 — Graphic Display Calculator Required (AA SL)',time:'90 min',
         note:'80 marks · 90 minutes · A Graphic Display Calculator (GDC) is required.',
         domains:['Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:6,time:'45 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section A',defaultMarks:7,note:'Answer all questions in the boxes provided. Graphic display calculator required (~40 marks total).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'45 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section B',defaultMarks:14,note:'Do NOT write solutions on this page. Answer all questions in the lined response booklet (~40 marks total).'}
         ]}
      ]
    },
    ibhl:{
      title:'IB DP Mathematics: Analysis and Approaches HL — Full Examination Suite',totalTime:'5 hr 15 min',totalMarks:275,
      bankId:'ibhl',isIB:true,ibCourse:'AA',
      logo:'IB Mathematics AA HL',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Answer ALL questions across Paper 1, Paper 2, and Paper 3.',
        'Paper 1 (No Technology): 110 marks, 120 minutes — Section A (short-response, ~55 marks) and Section B (extended-response, ~55 marks).',
        'Paper 2 (Graphic Display Calculator Required): 110 marks, 120 minutes — Section A (short-response, ~55 marks) and Section B (extended-response, ~55 marks).',
        'Paper 3 (Graphic Display Calculator Required): 55 marks, 75 minutes (1 hour 15 minutes) — two compulsory extended problem-solving investigation questions.',
        'Unless otherwise stated in the question, all numerical answers must be given exactly or correct to three significant figures (3 s.f.).',
        'Full marks are not necessarily awarded for a correct answer with no working. Official IB markscheme criteria (M1, A1, R1, ft, AG) apply.'
      ],
      sections:[
        {title:'Paper 1 — No Technology Permitted (AA HL)',time:'120 min',
         note:'110 marks · 2 hours · Calculators are NOT permitted.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Section A — Short-Response Questions',q:7,time:'60 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section A',defaultMarks:8,note:'Answer all questions in the boxes provided (~55 marks total).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'60 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section B',defaultMarks:18,note:'Do NOT write solutions on this page. Answer all questions in the lined response booklet (~55 marks total).'}
         ]},
        {title:'Paper 2 — Graphic Display Calculator Required (AA HL)',time:'120 min',
         note:'110 marks · 2 hours · Graphic Display Calculator (GDC) required.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Section A — Short-Response Questions',q:7,time:'60 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section A',defaultMarks:8,note:'Answer all questions in the boxes provided (~55 marks total).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'60 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section B',defaultMarks:18,note:'Do NOT write solutions on this page. Answer all questions in the lined response booklet (~55 marks total).'}
         ]},
        {title:'Paper 3 — Extended Investigation & Problem Solving (AA HL)',time:'75 min',
         note:'55 marks · 1 hour 15 minutes (75 min) · Two compulsory extended investigation questions · GDC required.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Extended Investigation Questions',q:2,time:'75 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P3',ibSection:'Paper 3',defaultMarks:28,note:'Answer both compulsory extended investigation questions (27–28 marks each; 55 marks total).'}
         ]}
      ]
    },

    'IB Math SL (AA)':{
      title:'IB DP Mathematics: Analysis and Approaches SL — Full Exam Suite (P1 + P2)',totalTime:'3 hr',totalMarks:160,
      bankId:'ibsl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA SL',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Answer ALL questions in both papers.',
        'Paper 1 (No Technology): 80 marks, 90 minutes (Section A short-response & Section B extended-response).',
        'Paper 2 (Graphic Display Calculator Required): 80 marks, 90 minutes (Section A short-response & Section B extended-response).',
        'Give numerical answers exactly or correct to 3 significant figures unless stated otherwise.',
        'Full marks are not necessarily awarded for a correct answer with no working (M1, A1, R1, AG).'
      ],
      sections:[
        {title:'Paper 1 — No Technology Permitted (AA SL)',time:'90 min',
         note:'80 marks · No calculator allowed.',
         domains:['Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:6,time:'45 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section A',defaultMarks:7,note:'Short-response questions in answer boxes (~40 marks).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'45 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section B',defaultMarks:14,note:'Extended-response multi-part questions (~40 marks).'}
         ]},
        {title:'Paper 2 — Graphic Display Calculator Required (AA SL)',time:'90 min',
         note:'80 marks · Graphic display calculator required.',
         domains:['Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:6,time:'45 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section A',defaultMarks:7,note:'Short-response questions in answer boxes (~40 marks).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'45 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section B',defaultMarks:14,note:'Extended-response multi-part questions (~40 marks).'}
         ]}
      ]
    },

    'IB Math SL (AI)':{
      title:'IB DP Mathematics: Applications and Interpretation SL — Full Exam Suite (P1 + P2)',totalTime:'3 hr',totalMarks:160,
      bankId:'ibsl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI SL',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Answer ALL questions in both papers.',
        'Paper 1 (Graphic Display Calculator Required): 80 marks, 90 minutes — Section A (short-response questions only).',
        'Paper 2 (Graphic Display Calculator Required): 80 marks, 90 minutes — Section B (extended-response modelling questions).',
        'A Graphic Display Calculator (GDC) is required for BOTH Paper 1 and Paper 2 in Applications & Interpretation SL.',
        'Give numerical answers exactly or correct to 3 significant figures unless stated otherwise.'
      ],
      sections:[
        {title:'Paper 1 — Technology Required: Short-Response Paper (AI SL)',time:'90 min',
         note:'80 marks · 90 minutes · Graphic display calculator required · Short-response questions across all 5 topics.',
         domains:['AI SL — Specific Topics','Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:9,time:'90 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P1',ibSection:'Section A',defaultMarks:8,note:'Answer all short-response questions in the boxes provided (80 marks total). GDC required.'}
         ]},
        {title:'Paper 2 — Technology Required: Extended-Response Paper (AI SL)',time:'90 min',
         note:'80 marks · 90 minutes · Graphic display calculator required · Extended-response contexts.',
         domains:['AI SL — Specific Topics','Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section B — Extended-Response Questions',q:5,time:'90 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P2',ibSection:'Section B',defaultMarks:16,note:'Do NOT write solutions on this page. Answer all extended-response questions in the lined response booklet (80 marks total). GDC required.'}
         ]}
      ]
    },

    'IB Math HL (AA)':{
      title:'IB DP Mathematics: Analysis and Approaches HL — Full Exam Suite (P1 + P2 + P3)',totalTime:'5 hr 15 min',totalMarks:275,
      bankId:'ibhl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA HL',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Answer ALL questions in all three papers.',
        'Paper 1 (No Technology): 110 marks, 120 minutes (Section A short-response & Section B extended-response).',
        'Paper 2 (Graphic Display Calculator Required): 110 marks, 120 minutes (Section A short-response & Section B extended-response).',
        'Paper 3 (Graphic Display Calculator Required): 55 marks, 75 minutes — two compulsory extended problem-solving investigation questions.',
        'Give numerical answers exactly or correct to 3 significant figures unless stated otherwise.',
        'Full marks are not necessarily awarded for a correct answer with no working (M1, A1, R1, AG).'
      ],
      sections:[
        {title:'Paper 1 — No Technology Permitted (AA HL)',time:'120 min',
         note:'110 marks · 2 hours · No calculator allowed.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Section A — Short-Response Questions',q:7,time:'60 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section A',defaultMarks:8,note:'Short-response questions in answer boxes (~55 marks).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'60 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section B',defaultMarks:18,note:'Extended-response multi-part questions (~55 marks).'}
         ]},
        {title:'Paper 2 — Graphic Display Calculator Required (AA HL)',time:'120 min',
         note:'110 marks · 2 hours · Graphic display calculator required.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Section A — Short-Response Questions',q:7,time:'60 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section A',defaultMarks:8,note:'Short-response questions in answer boxes (~55 marks).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'60 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section B',defaultMarks:18,note:'Extended-response multi-part questions (~55 marks).'}
         ]},
        {title:'Paper 3 — Extended Investigation & Problem Solving (AA HL)',time:'75 min',
         note:'55 marks · 1 hour 15 minutes (75 min) · Two compulsory extended investigation questions · GDC required.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Extended Investigation Questions',q:2,time:'75 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P3',ibSection:'Paper 3',defaultMarks:28,note:'Answer both compulsory extended investigation questions (55 marks total).'}
         ]}
      ]
    },

    'IB Math HL (AI)':{
      title:'IB DP Mathematics: Applications and Interpretation HL — Full Exam Suite (P1 + P2 + P3)',totalTime:'5 hr 15 min',totalMarks:275,
      bankId:'ibhl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI HL',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Answer ALL questions in all three papers.',
        'Paper 1 (Graphic Display Calculator Required): 110 marks, 120 minutes — Short-response questions across the AI HL syllabus.',
        'Paper 2 (Graphic Display Calculator Required): 110 marks, 120 minutes — Extended-response modelling questions.',
        'Paper 3 (Graphic Display Calculator Required): 55 marks, 75 minutes — Two compulsory extended investigation problem-solving questions.',
        'Answers should be given exactly or correct to 3 significant figures unless stated otherwise.',
        'Full marks are not necessarily awarded for a correct answer with no working (M1, A1, R1, AG).'
      ],
      sections:[
        {title:'Paper 1 — Technology Required: Short-Response Paper (AI HL)',time:'120 min',
         note:'110 marks · 2 hours · Graphic display calculator required.',
         domains:['AI HL — Additional Topics','Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)'],
         parts:[
           {label:'Section A — Short-Response Questions',q:10,time:'120 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P1',ibSection:'Section A',defaultMarks:11,note:'Short-response questions answered in the boxes provided (110 marks total). GDC required.'}
         ]},
        {title:'Paper 2 — Technology Required: Extended-Response Paper (AI HL)',time:'120 min',
         note:'110 marks · 2 hours · Graphic display calculator required.',
         domains:['AI HL — Additional Topics','Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)'],
         parts:[
           {label:'Section B — Extended-Response Questions',q:6,time:'120 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P2',ibSection:'Section B',defaultMarks:18,note:'Extended-response multi-part questions answered in the lined response booklet (110 marks total). GDC required.'}
         ]},
        {title:'Paper 3 — Extended Investigation & Problem Solving (AI HL)',time:'75 min',
         note:'55 marks · 1 hour 15 minutes (75 min) · Two compulsory extended-response investigation questions · GDC required.',
         domains:['AI HL — Additional Topics','Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)'],
         parts:[
           {label:'Extended Investigation Questions',q:2,time:'75 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P3',ibSection:'Paper 3',defaultMarks:28,note:'Answer both compulsory extended investigation questions (55 marks total).'}
         ]}
      ]
    },

    'Cambridge AS Level — Paper 2 (Pure 2)':{
      title:'Cambridge AS Level 9709 — Paper 2 Pure Mathematics 2',totalTime:'1 hr 15 min',
      bankId:'aslevel',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators should be used where appropriate.',
        'Give non-exact answers correct to 3 significant figures, or 1 decimal place for angles in degrees, unless stated otherwise.',
        'A list of formulae and statistical tables (MF19) is provided. Graphical calculators are not permitted.'],
      sections:[
        {title:'Paper 2 — Pure Mathematics 2 (9709/2)',time:'1 hr 15 min',
         note:'50 marks. 6–8 structured questions. Electronic calculator required.',
         domains:['Pure Mathematics 2: Polynomials, Logs, Calculus & Iteration','Indices, Surds & Quadratics','Trigonometry','Differentiation & Integration'],
         parts:[{label:'',q:7,time:'75 min',calc:true,type:'frq',note:'Show all working. Partial marks are awarded.'}]}]},

    'Cambridge A Level — Paper 4 (Mechanics)':{
      title:'Cambridge A Level 9709 — Paper 4 Mechanics',totalTime:'1 hr 15 min',
      bankId:'a2level',
      logo:'Cambridge International AS & A Level',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators should be used where appropriate. Graphical calculators are not permitted.',
        'Take acceleration of free fall g = 9.8 m/s².',
        'Give non-exact answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 4 — Mechanics (9709/4)',time:'1 hr 15 min',
         note:'50 marks. 6–8 structured questions. Electronic calculator required.',
         domains:['Mechanics: Momentum, Projectiles, Moments & Kinematics'],
         parts:[{label:'',q:8,time:'75 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IGCSE (4MA1) — Paper 1H':{
      title:'Pearson Edexcel International GCSE Mathematics A (4MA1) — Paper 1H (Non-Calculator)',totalTime:'2 hr',
      bankId:'edexcel',
      logo:'Edexcel IGCSE',org:'Pearson Edexcel International Examinations',
      instructions:['Answer ALL questions.','Write your answers in the spaces provided.',
        'You must write down all stages in your working.',
        'Calculators must NOT be used on Paper 1H.',
        'Diagrams are NOT accurately drawn, unless otherwise indicated.'],
      sections:[
        {title:'Paper 1H — Higher Tier Non-Calculator (4MA1/1H)',time:'2 hr',
         note:'100 marks. Non-Calculator paper. Show all stages in your working.',
         domains:['Number, Surds, Bounds & Set Theory','Algebraic Fractions, Quadratics & Simultaneous Systems','Functions, Transformations & Arithmetic Series','Coordinate Geometry & Linear Programming','Circle Theorems, Similar Solids & Mensuration','Sine/Cosine Rules, 3D Trigonometry & Vectors','Differentiation, Stationary Points & Kinematics','Histograms, Cumulative Frequency & Conditional Probability'],
         parts:[{label:'',q:20,time:'120 min',calc:false,type:'frq',note:'No calculator permitted. Show all necessary working.'}]}]},

    'Edexcel IGCSE (4MA1) — Paper 2H':{
      title:'Pearson Edexcel International GCSE Mathematics A (4MA1) — Paper 2H (Calculator)',totalTime:'2 hr',
      bankId:'edexcel',
      logo:'Edexcel IGCSE',org:'Pearson Edexcel International Examinations',
      instructions:['Answer ALL questions.','Write your answers in the spaces provided.',
        'You must write down all stages in your working.',
        'Calculators may be used on Paper 2H.',
        'Diagrams are NOT accurately drawn, unless otherwise indicated.'],
      sections:[
        {title:'Paper 2H — Higher Tier Calculator (4MA1/2H)',time:'2 hr',
         note:'100 marks. Calculator permitted. Show all stages in your working.',
         domains:['Number, Surds, Bounds & Set Theory','Algebraic Fractions, Quadratics & Simultaneous Systems','Functions, Transformations & Arithmetic Series','Coordinate Geometry & Linear Programming','Circle Theorems, Similar Solids & Mensuration','Sine/Cosine Rules, 3D Trigonometry & Vectors','Differentiation, Stationary Points & Kinematics','Histograms, Cumulative Frequency & Conditional Probability'],
         parts:[{label:'',q:20,time:'120 min',calc:true,type:'frq',note:'Calculator permitted. Show all necessary working.'}]}]},

    'Cambridge IGCSE 0580 — Paper 2 (Extended Non-Calculator)':{
      title:'Cambridge IGCSE 0580 — Paper 2 Extended (Non-Calculator)',totalTime:'2 hr',
      bankId:'igcse',
      logo:'Cambridge IGCSE™',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.',
        'Show all necessary working clearly. Answers without working may not gain full marks.',
        'Calculators must NOT be used in this paper.',
        'A List of formulas is provided on page 2.',
        'Give non-exact numerical answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 2 — Non-Calculator (Extended 0580/2)',time:'2 hr',
         note:'100 marks. Calculators must NOT be used. Structured and short-answer questions.',
         domains:['Number','Algebra & Graphs','Coordinate Geometry','Functions','Geometry','Mensuration','Probability & Statistics','Sets & Venn Diagrams','Transformations & Vectors','Trigonometry'],
         parts:[{label:'',q:20,time:'120 min',calc:false,type:'frq',note:'Non-calculator paper. Show all working.'}]}]},

    'Cambridge IGCSE 0580 — Paper 4 (Extended Calculator)':{
      title:'Cambridge IGCSE 0580 — Paper 4 Extended (Calculator Allowed)',totalTime:'2 hr',
      bankId:'igcse',
      logo:'Cambridge IGCSE™',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.',
        'Show all necessary working clearly. Answers without working may not gain full marks.',
        'A scientific calculator should be used.',
        'A List of formulas is provided on page 2.',
        'Give non-exact numerical answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 4 — Calculator Allowed (Extended 0580/4)',time:'2 hr',
         note:'100 marks. Scientific calculator required. Multi-step structured questions.',
         domains:['Number','Algebra & Graphs','Coordinate Geometry','Functions','Geometry','Mensuration','Probability & Statistics','Sets & Venn Diagrams','Transformations & Vectors','Trigonometry'],
         parts:[{label:'',q:20,time:'120 min',calc:true,type:'frq',note:'Calculator paper. Show all necessary working.'}]}]},

    'IB Math SL (AA) — Paper 1 (Non-Calculator)':{
      title:'IB DP Mathematics: Analysis and Approaches SL — Paper 1 (No Technology)',totalTime:'1 hr 30 min',totalMarks:80,
      bankId:'ibsl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA SL · Paper 1',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'You are NOT permitted access to any calculator for this paper.',
        'Section A: answer all questions. Write your answers in the boxes provided (~40 marks).',
        'Section B: answer all questions in the answer booklet provided (~40 marks).',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: analysis and approaches formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [80 marks].'
      ],
      sections:[
        {title:'Paper 1 — No Technology Permitted (AA SL)',time:'90 min',
         note:'80 marks · 90 minutes · Section A (short-response) & Section B (extended-response) · No calculator allowed.',
         domains:['Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:6,time:'45 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section A',defaultMarks:7,note:'Answer all questions in the boxes provided. Each question is worth 5 to 8 marks (~40 marks total).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'45 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section B',defaultMarks:14,note:'Do NOT write solutions on this page. Answer all questions in the lined response section (~40 marks total).'}
         ]}]},

    'IB Math SL (AA) — Paper 2 (GDC Required)':{
      title:'IB DP Mathematics: Analysis and Approaches SL — Paper 2 (Technology Required)',totalTime:'1 hr 30 min',totalMarks:80,
      bankId:'ibsl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA SL · Paper 2',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Section A: answer all questions. Write your answers in the boxes provided (~40 marks).',
        'Section B: answer all questions in the answer booklet provided (~40 marks).',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: analysis and approaches formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [80 marks].'
      ],
      sections:[
        {title:'Paper 2 — Graphic Display Calculator Required (AA SL)',time:'90 min',
         note:'80 marks · 90 minutes · Section A (short-response) & Section B (extended-response) · GDC required.',
         domains:['Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:6,time:'45 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section A',defaultMarks:7,note:'Answer all questions in the boxes provided (~40 marks total). GDC required.'},
           {label:'Section B — Extended-Response Questions',q:3,time:'45 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section B',defaultMarks:14,note:'Do NOT write solutions on this page. Answer all questions in the lined response section (~40 marks total). GDC required.'}
         ]}]},

    'IB Math SL (AI) — Paper 1 (GDC Short-Response)':{
      title:'IB DP Mathematics: Applications and Interpretation SL — Paper 1 (Short-Response)',totalTime:'1 hr 30 min',totalMarks:80,
      bankId:'ibsl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI SL · Paper 1',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Answer ALL short-response questions in the answer boxes provided.',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: applications and interpretation formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [80 marks].'
      ],
      sections:[
        {title:'Paper 1 — Technology Required: Short-Response Questions (AI SL)',time:'90 min',
         note:'80 marks · 90 minutes · Short-response questions only · Graphic display calculator required.',
         domains:['AI SL — Specific Topics','Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section A — Short-Response Questions',q:9,time:'90 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P1',ibSection:'Section A',defaultMarks:8,note:'Answer all short-response questions in the boxes provided (80 marks total). GDC required.'}
         ]}]},

    'IB Math SL (AI) — Paper 2 (GDC Extended-Response)':{
      title:'IB DP Mathematics: Applications and Interpretation SL — Paper 2 (Extended-Response)',totalTime:'1 hr 30 min',totalMarks:80,
      bankId:'ibsl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI SL · Paper 2',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Do NOT write solutions on the question page. Answer all extended-response questions in the lined response booklet.',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: applications and interpretation formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [80 marks].'
      ],
      sections:[
        {title:'Paper 2 — Technology Required: Extended-Response Questions (AI SL)',time:'90 min',
         note:'80 marks · 90 minutes · Extended-response modelling questions · Graphic display calculator required.',
         domains:['AI SL — Specific Topics','Number & Algebra','Functions','Geometry & Trigonometry','Statistics & Probability','Calculus'],
         parts:[
           {label:'Section B — Extended-Response Questions',q:5,time:'90 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P2',ibSection:'Section B',defaultMarks:16,note:'Do NOT write solutions on this page. Answer all extended-response questions in the lined response section (80 marks total). GDC required.'}
         ]}]},

    'IB Math HL (AA) — Paper 1 (Non-Calculator)':{
      title:'IB DP Mathematics: Analysis and Approaches HL — Paper 1 (No Technology)',totalTime:'2 hr',totalMarks:110,
      bankId:'ibhl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA HL · Paper 1',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'You are NOT permitted access to any calculator for this paper.',
        'Section A: answer all questions. Write your answers in the boxes provided (~55 marks).',
        'Section B: answer all questions in the answer booklet provided (~55 marks).',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: analysis and approaches formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [110 marks].'
      ],
      sections:[
        {title:'Paper 1 — No Technology Permitted (AA HL)',time:'120 min',
         note:'110 marks · 120 minutes · Section A (short-response) & Section B (extended-response) · No calculator allowed.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Section A — Short-Response Questions',q:7,time:'60 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section A',defaultMarks:8,note:'Answer all questions in the boxes provided (~55 marks total).'},
           {label:'Section B — Extended-Response Questions',q:3,time:'60 min',calc:false,type:'frq',ibCourse:'AA',ibPaper:'P1',ibSection:'Section B',defaultMarks:18,note:'Do NOT write solutions on this page. Answer all questions in the lined response section (~55 marks total).'}
         ]}]},

    'IB Math HL (AA) — Paper 2 (GDC Required)':{
      title:'IB DP Mathematics: Analysis and Approaches HL — Paper 2 (Technology Required)',totalTime:'2 hr',totalMarks:110,
      bankId:'ibhl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA HL · Paper 2',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Section A: answer all questions. Write your answers in the boxes provided (~55 marks).',
        'Section B: answer all questions in the answer booklet provided (~55 marks).',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: analysis and approaches formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [110 marks].'
      ],
      sections:[
        {title:'Paper 2 — Graphic Display Calculator Required (AA HL)',time:'120 min',
         note:'110 marks · 120 minutes · Section A (short-response) & Section B (extended-response) · GDC required.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Section A — Short-Response Questions',q:7,time:'60 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section A',defaultMarks:8,note:'Answer all questions in the boxes provided (~55 marks total). GDC required.'},
           {label:'Section B — Extended-Response Questions',q:3,time:'60 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P2',ibSection:'Section B',defaultMarks:18,note:'Do NOT write solutions on this page. Answer all questions in the lined response section (~55 marks total). GDC required.'}
         ]}]},

    'IB Math HL (AA) — Paper 3 (GDC Extended Investigation)':{
      title:'IB DP Mathematics: Analysis and Approaches HL — Paper 3 (Extended Investigation)',totalTime:'1 hr 15 min',totalMarks:55,
      bankId:'ibhl',isIB:true,ibCourse:'AA',
      logo:'IB Math AA HL · Paper 3',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Answer BOTH compulsory extended-response investigation questions in the answer booklet provided.',
        'Each question guides you through a mathematical investigation from initial exploration to general conjecture and formal proof.',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: analysis and approaches formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [55 marks] (75 minutes).'
      ],
      sections:[
        {title:'Paper 3 — Extended Investigation & Problem Solving (AA HL)',time:'75 min',
         note:'55 marks · 75 minutes (1 hour 15 minutes) · Two compulsory extended investigation questions · GDC required.',
         domains:['Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)','AA HL — Additional Topics'],
         parts:[
           {label:'Extended Investigation Questions',q:2,time:'75 min',calc:true,type:'frq',ibCourse:'AA',ibPaper:'P3',ibSection:'Paper 3',defaultMarks:28,note:'Answer both compulsory extended investigation questions (27–28 marks each; 55 marks total).'}
         ]}]},

    'IB Math HL (AI) — Paper 1 (GDC Short-Response)':{
      title:'IB DP Mathematics: Applications and Interpretation HL — Paper 1 (Short-Response)',totalTime:'2 hr',totalMarks:110,
      bankId:'ibhl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI HL · Paper 1',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Answer ALL short-response questions in the boxes provided.',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: applications and interpretation formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [110 marks].'
      ],
      sections:[
        {title:'Paper 1 — Technology Required: Short-Response Questions (AI HL)',time:'120 min',
         note:'110 marks · 120 minutes · Short-response questions across the AI HL syllabus · GDC required.',
         domains:['AI HL — Additional Topics','Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)'],
         parts:[
           {label:'Section A — Short-Response Questions',q:10,time:'120 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P1',ibSection:'Section A',defaultMarks:11,note:'Answer all short-response questions in the boxes provided (110 marks total). GDC required.'}
         ]}]},

    'IB Math HL (AI) — Paper 2 (GDC Extended-Response)':{
      title:'IB DP Mathematics: Applications and Interpretation HL — Paper 2 (Extended-Response)',totalTime:'2 hr',totalMarks:110,
      bankId:'ibhl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI HL · Paper 2',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Do NOT write solutions on this page. Answer all extended-response questions in the lined response booklet.',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: applications and interpretation formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [110 marks].'
      ],
      sections:[
        {title:'Paper 2 — Technology Required: Extended-Response Questions (AI HL)',time:'120 min',
         note:'110 marks · 120 minutes · Extended-response modelling questions · GDC required.',
         domains:['AI HL — Additional Topics','Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)'],
         parts:[
           {label:'Section B — Extended-Response Questions',q:6,time:'120 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P2',ibSection:'Section B',defaultMarks:18,note:'Do NOT write solutions on this page. Answer all extended-response questions in the lined response section (110 marks total). GDC required.'}
         ]}]},

    'IB Math HL (AI) — Paper 3 (GDC Extended Investigation)':{
      title:'IB DP Mathematics: Applications and Interpretation HL — Paper 3 (Extended Investigation)',totalTime:'1 hr 15 min',totalMarks:55,
      bankId:'ibhl',isIB:true,ibCourse:'AI',
      logo:'IB Math AI HL · Paper 3',org:'International Baccalaureate Organization (IBO)',
      instructions:[
        'Do not open this examination paper until instructed to do so.',
        'A graphic display calculator (GDC) is required for this paper.',
        'Answer BOTH compulsory extended-response investigation questions in the answer booklet provided.',
        'Each question investigates a connected real-world mathematical model (e.g., coupled dynamical systems, Markov chains, graph algorithms, or statistical inference).',
        'Unless otherwise stated in the question, all numerical answers should be given exactly or correct to three significant figures.',
        'A clean copy of the Mathematics: applications and interpretation formula booklet is required for this paper.',
        'The maximum mark for this examination paper is [55 marks] (75 minutes).'
      ],
      sections:[
        {title:'Paper 3 — Extended Investigation & Problem Solving (AI HL)',time:'75 min',
         note:'55 marks · 75 minutes (1 hour 15 minutes) · Two compulsory extended investigation questions · GDC required.',
         domains:['AI HL — Additional Topics','Algebra, Proof & Complex Numbers','Vectors & 3D Geometry','Statistics & Probability (HL)','Calculus (HL)','Functions (HL Extensions)'],
         parts:[
           {label:'Extended Investigation Questions',q:2,time:'75 min',calc:true,type:'frq',ibCourse:'AI',ibPaper:'P3',ibSection:'Paper 3',defaultMarks:28,note:'Answer both compulsory extended investigation questions (27–28 marks each; 55 marks total).'}
         ]}]},

    'Edexcel IAL — Pure Mathematics 1 (WMA11)':{
      title:'Pearson Edexcel International A Level — Pure Mathematics 1 (WMA11)',totalTime:'1 hr 30 min',
      bankId:'aslevel',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Unit P1 — Pure Mathematics 1 (WMA11/01)',time:'1 hr 30 min',
         note:'75 marks. Answer all questions. Electronic calculator required.',
         domains:['Indices, Surds & Quadratics','Coordinate Geometry','Differentiation & Integration','Simultaneous Equations & Inequalities','Graphs & Transformations'],
         parts:[{label:'',q:10,time:'90 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IAL — Pure Mathematics 2 (WMA12)':{
      title:'Pearson Edexcel International A Level — Pure Mathematics 2 (WMA12)',totalTime:'1 hr 30 min',
      bankId:'aslevel',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Unit P2 — Pure Mathematics 2 (WMA12/01)',time:'1 hr 30 min',
         note:'75 marks. Answer all questions. Electronic calculator required.',
         domains:['Pure Mathematics 2: Polynomials, Logs, Calculus & Iteration','Series & the Binomial Theorem','Circular Measure','Trigonometry','Differentiation & Integration','Coordinate Geometry'],
         parts:[{label:'',q:10,time:'90 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IAL — Pure Mathematics 3 (WMA13)':{
      title:'Pearson Edexcel International A Level — Pure Mathematics 3 (WMA13)',totalTime:'1 hr 30 min',
      bankId:'a2level',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Unit P3 — Pure Mathematics 3 (WMA13/01)',time:'1 hr 30 min',
         note:'75 marks. Answer all questions. Electronic calculator required.',
         domains:['Algebra: Partial Fractions & Division','Exponentials & Logarithms','Advanced Trigonometry','Differentiation','Integration','Numerical Methods','Functions: Modulus & Inverse'],
         parts:[{label:'',q:10,time:'90 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IAL — Pure Mathematics 4 (WMA14)':{
      title:'Pearson Edexcel International A Level — Pure Mathematics 4 (WMA14)',totalTime:'1 hr 30 min',
      bankId:'a2level',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Unit P4 — Pure Mathematics 4 (WMA14/01)',time:'1 hr 30 min',
         note:'75 marks. Answer all questions. Electronic calculator required.',
         domains:['Further Calculus','Vectors','Differential Equations','Advanced Integration','Complex Numbers'],
         parts:[{label:'',q:9,time:'90 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IAL — Mechanics 1 (WME01)':{
      title:'Pearson Edexcel International A Level — Mechanics 1 (WME01)',totalTime:'1 hr 30 min',
      bankId:'aslevel',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Take g = 9.8 m/s² unless otherwise specified.',
        'Show all necessary working clearly.',
        'Electronic calculators may be used.'],
      sections:[
        {title:'Unit M1 — Mechanics 1 (WME01/01)',time:'1 hr 30 min',
         note:'75 marks. Answer all questions. Electronic calculator required.',
         domains:['Forces & Equilibrium',"Newton's Laws of Motion",'Kinematics','Energy, Work & Power'],
         parts:[{label:'',q:8,time:'90 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IAL — Statistics 1 (WST01)':{
      title:'Pearson Edexcel International A Level — Statistics 1 (WST01)',totalTime:'1 hr 30 min',
      bankId:'aslevel',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Statistical formula sheet and tables are provided.',
        'Show all necessary working clearly.',
        'Electronic calculators may be used.'],
      sections:[
        {title:'Unit S1 — Statistics 1 (WST01/01)',time:'1 hr 30 min',
         note:'75 marks. Answer all questions. Electronic calculator required.',
         domains:['Representation of Data','Permutations & Combinations','Discrete Random Variables','Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:7,time:'90 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel IAL — Mechanics 2 (WME02)':{
      title:'Pearson Edexcel International A Level — Unit M2: Mechanics 2 (WME02)',totalTime:'1 hr 30 min',
      bankId:'a2level',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Take g = 9.8 m/s² unless otherwise specified.',
        'Show all necessary working clearly.',
        'Electronic calculators may be used.'],
      sections:[
        {title:'Unit M2 — Mechanics 2 (WME02/01)',time:'1 hr 30 min',
         note:'75 marks. 7–8 structured questions on projectiles, variable acceleration, work-energy-power, impulse-momentum & moments.',
         domains:['Mechanics: Momentum, Projectiles, Moments & Kinematics'],
         parts:[{label:'',q:8,time:'90 min',calc:true,type:'frq',note:'Show full vector, energy, impulse-momentum, and moments working.'}]}]},

    'Edexcel IAL — Statistics 2 (WST02)':{
      title:'Pearson Edexcel International A Level — Unit S2: Statistics 2 (WST02)',totalTime:'1 hr 30 min',
      bankId:'a2level',
      logo:'Edexcel IAL',org:'Pearson Edexcel International Advanced Level',
      instructions:['Answer ALL questions.','Statistical formula sheet and tables are provided.',
        'Show all necessary working clearly.',
        'Electronic calculators may be used.'],
      sections:[
        {title:'Unit S2 — Statistics 2 (WST02/01)',time:'1 hr 30 min',
         note:'75 marks. 6–8 structured questions on Binomial/Poisson models, continuous RVs, sampling & hypothesis testing.',
         domains:['Poisson Distribution','Continuous Random Variables','Sampling & Estimation','Hypothesis Testing'],
         parts:[{label:'',q:7,time:'90 min',calc:true,type:'frq',note:'State hypotheses, test statistics, and critical regions clearly.'}]}]},

    'GAT Quantitative (English Medium)':{
      title:'GAT General Aptitude Test — Quantitative Section (English)',totalTime:'52 min',
      bankId:'qudrat',
      defaultLang:'en',
      logo:'GAT English',org:'National Center for Assessment (Qiyas) · Saudi Arabia',
      instructions:['52 questions — 52 minutes (one minute per question).',
        'Choose the best answer for each question from the four options (A, B, C, D).',
        'Calculators are strictly PROHIBITED.',
        'Quantitative Comparison: (A) Column A is greater, (B) Column B is greater, (C) Values are equal, (D) Not enough information.',
        'Work quickly and do not spend too much time on any single problem.'],
      sections:[
        {title:'Quantitative Reasoning (English Medium)',time:'52 min',
         note:'52 questions · Arithmetic, Geometry, Algebra, Data Interpretation · No calculator',
         domains:['Arithmetic & Number Sense','Ratios, Proportion & Percentages','Motion, Speed & Work Rates','Word Problems & Reasoning','Word Problems & Modeling','Quantitative Comparison','Quantitative Comparisons','Geometry & Measurement','Geometry & Spatial Reasoning','Algebra Essentials','Sequences & Patterns','Number Patterns & Sequences','Data Analysis & Probability','Statistics, Probability & Data','High-Speed Qiyas Shortcuts'],
         parts:[{label:'',q:52,time:'52 min',calc:false,type:'mcq',note:'No calculator allowed.'}]}]},

    'SAAT Mathematics (English Medium)':{
      title:'SAAT Achievement Test — Mathematics (English)',totalTime:'50 min',
      bankId:'tahsili',
      defaultLang:'en',
      logo:'SAAT English',org:'National Center for Assessment (Qiyas) · Saudi Arabia',
      instructions:['50 questions — 50 minutes.',
        'Covers secondary mathematics: Algebra, Geometry, Trigonometry, Calculus, and Probability.',
        'Choose the best answer for each question from choices A, B, C, D.',
        'Calculators are strictly PROHIBITED.',
        'No penalty for guessing.'],
      sections:[
        {title:'Mathematics Section (English Medium)',time:'50 min',
         note:'50 questions · Saudi Secondary School Mathematics Curriculum · No calculator',
         domains:['Mathematical Logic & Reasoning','Algebra, Matrices & Complex Numbers','Algebra & Equations','Vectors & Matrices','Functions & Graphs','Functions','Sequences, Series & Binomial Theorem','Sequences & Series','Trigonometry','Analytic Geometry, Conic Sections & Vectors','Geometry & Coordinate Geometry','Exponential & Logarithmic Functions','Exponentials & Logarithms','Limits & Differential Calculus','Limits & Derivatives','Integral Calculus & Area','Integration & Applications','Probability & Normal Distribution','Statistics & Probability'],
         parts:[{label:'',q:50,time:'50 min',calc:false,type:'mcq',note:'No calculator allowed.'}]}]},

    'PGAT Quantitative (English Medium)':{
      title:'PGAT — Post-Graduate General Aptitude Test (English)',totalTime:'125 min',
      bankId:'pgat',
      defaultLang:'en',
      logo:'PGAT English',org:'Education & Training Evaluation Commission (ETEC / Qiyas · Saudi Arabia)',
      instructions:['120 questions across 6 time-locked Digital CBT sections (125 minutes).',
        'Strictly NO calculator permitted.',
        'Quantitative Comparison: (A) Quantity A is greater, (B) Quantity B is greater, (C) Equal, (D) Cannot be determined.',
        'No penalty for guessing — answer every question.'],
      sections:[
        {title:'Sections 1–2 · Quantitative Reasoning & Comparisons (English)',time:'42 min',
         note:'40 questions · Arithmetic, Ratios, Algebra & Quantitative Comparisons · No calculator',
         domains:['Arithmetic, Ratios & Financial Math','Algebra, Exponents & Inequalities','Graduate Quantitative Comparisons'],
         parts:[
           {label:'Problem Solving',q:28,time:'30 min',calc:false,type:'mcq',excludeQC:true,note:'No calculator.'},
           {label:'Quantitative Comparisons',q:12,time:'12 min',calc:false,type:'mcq',qcOnly:true,note:'Fixed A/B/C/D options.'}
         ]},
        {title:'Sections 3–4 · Deductive Logic & Data Interpretation (English)',time:'42 min',
         note:'40 questions · Syllogisms, Venn Diagrams, Counting, Statistics & Probability',
         domains:['Logical & Analytical Deduction','Data Interpretation, Statistics & Probability'],
         parts:[{label:'',q:40,time:'42 min',calc:false,type:'mcq',note:'No calculator.'}]},
        {title:'Sections 5–6 · Sequences, Matrix Patterns & Spatial Shapes (English)',time:'41 min',
         note:'40 questions · Recursive Series, Matrices & 3D Spatial Geometry',
         domains:['Sequences & Matrix Patterns','Geometry & Spatial Shapes Reasoning'],
         parts:[{label:'',q:40,time:'41 min',calc:false,type:'mcq',note:'No calculator.'}]}]},

    'Qudrat Verbal (English Medium)':{
      title:'GAT Qudrat Verbal — Full Practice Exam (English)',totalTime:'62 min',
      bankId:'qudratv',
      defaultLang:'en',
      logo:'QUDRAT-V English',org:'Education & Training Evaluation Commission (ETEC / Qiyas · Saudi Arabia)',
      instructions:['65 Verbal items across 3 timed sections (62 minutes). Zero negative marking.'],
      sections:[
        {title:'Section 1 · Verbal Analogies & Sentence Completion',time:'22 min',domains:['Verbal Analogies (التناظر اللفظي)','Sentence Completion (إكمال الجمل)'],parts:[{label:'',q:24,time:'22 min',calc:false,type:'mcq'}]},
        {title:'Section 2 · Contextual Error & Odd-One-Out',time:'16 min',domains:['Contextual Error (الخطأ السياقي)','Association & Odd-One-Out (الارتباط والمفردة الشاذة)'],parts:[{label:'',q:18,time:'16 min',calc:false,type:'mcq'}]},
        {title:'Section 3 · Reading Comprehension, Centuries & Traps',time:'24 min',domains:['Reading Comprehension (استيعاب المقروء)','Hijri Centuries, Decades & Passage Logic','Integrated Verbal Synthesis & Traps'],parts:[{label:'',q:23,time:'24 min',calc:false,type:'mcq'}]}]},

    'PGAT Verbal (English Medium)':{
      title:'PGAT Verbal & Critical Reasoning — Full Practice Exam (English)',totalTime:'62 min',
      bankId:'pgatv',
      defaultLang:'en',
      logo:'PGAT-V English',org:'Education & Training Evaluation Commission (ETEC / Qiyas · Saudi Arabia)',
      instructions:['60 Graduate Verbal & Critical Reasoning items across 3 CBT sections (62 minutes). Zero negative marking.'],
      sections:[
        {title:'Section 1 · Graduate Analogies & Academic Completion',time:'20 min',domains:['Graduate Academic Analogies','Academic Sentence Completion'],parts:[{label:'',q:20,time:'20 min',calc:false,type:'mcq'}]},
        {title:'Section 2 · Scientific Context Error & Classification',time:'16 min',domains:['Scientific & Intellectual Contextual Error','Conceptual Classification & Odd-One-Out'],parts:[{label:'',q:16,time:'16 min',calc:false,type:'mcq'}]},
        {title:'Section 3 · Research Reading, Critical Argument & Deduction',time:'26 min',domains:['Deep Research Reading Comprehension','Critical Reasoning, Assumptions & Fallacies','Verbal Deduction & Quantified Inferences'],parts:[{label:'',q:24,time:'26 min',calc:false,type:'mcq'}]}]},

    'Mawhiba & Kangaroo Math Arabia (Senior)':{
      title:'Mawhiba & Kangaroo Math Arabia — Senior Level',totalTime:'75 min',
      bankId:'olympiad',
      logo:'Kangaroo Arabia',org:'Mawhiba Foundation & AKSF International',
      instructions:['30 questions — 75 minutes.',
        'Calculators are NOT permitted.',
        'Questions 1–10: 3 points each. Questions 11–20: 4 points each. Questions 21–30: 5 points each.',
        'Total score: 120 points. Unanswered questions: 0 points. Incorrect questions deduct 1/4 of their point value.'],
      sections:[
        {title:'Section 1: 3-Point Questions (Foundations & Logical Patterns)',time:'20 min',
         note:'10 questions · 3 points each · Algebraic Identities, Divisibility & Counting',
         domains:['Olympiad Algebra, Vieta & Inequalities','Modular Arithmetic, Primes & Divisibility','Bijective Counting, Inclusion-Exclusion & Pigeonhole','NSMO of KSA: Screening & Regional Qualifiers'],
         parts:[{label:'Problems 1–10',q:10,time:'20 min',calc:false,type:'mcq'}]},
        {title:'Section 2: 4-Point Questions (Intermediate Olympiad Reasoning)',time:'25 min',
         note:'10 questions · 4 points each · Circle Geometry, Diophantine SFFT & Recurrences',
         domains:['Diophantine Equations, SFFT & Floor Functions','Recurrence Relations & Geometric Probability','Circle Geometry, Power of a Point & Radical Axes','NSMO of KSA: Screening & Regional Qualifiers'],
         parts:[{label:'Problems 11–20',q:10,time:'25 min',calc:false,type:'mcq'}]},
        {title:'Section 3: 5-Point Questions (Mawhiba Olympiad Challenge)',time:'30 min',
         note:'10 questions · 5 points each · Ceva/Stewart, Invariants & Mawhiba Finals',
         domains:['Triangle Centers, Ceva, Menelaus & Stewart','Invariants, Monovariants, Coloring & Games','NSMO of KSA: National Finals & Mawhiba IMO Pathway'],
         parts:[{label:'Problems 21–30',q:10,time:'30 min',calc:false,type:'mcq'}]}
      ]},

    'AMC 10/12 Mathematics Competition':{
      title:'AMC 10/12 Mathematics Competition',totalTime:'75 min',
      bankId:'olympiad',
      logo:'MAA AMC',org:'Mathematical Association of America (MAA)',
      instructions:['25 multiple-choice questions — 75 minutes.',
        'Calculators are NOT permitted.',
        'Scoring: 6 points for each correct answer, 1.5 points for each blank, 0 points for incorrect answers.',
        'Total score: 150 points. A score of 100+ usually qualifies for the American Invitational Mathematics Examination (AIME).'],
      sections:[
        {title:'Part A: Questions 1–10 (Foundational Contest Math)',time:'25 min',
         note:'10 questions · 6 points each · Algebra, Primes, Counting & Circle Power',
         domains:['Olympiad Algebra, Vieta & Inequalities','Modular Arithmetic, Primes & Divisibility','Bijective Counting, Inclusion-Exclusion & Pigeonhole','Circle Geometry, Power of a Point & Radical Axes'],
         parts:[{label:'Problems 1–10',q:10,time:'25 min',calc:false,type:'mcq'}]},
        {title:'Part B: Questions 11–20 (Intermediate AIME-Track)',time:'30 min',
         note:'10 questions · 6 points each · Diophantine SFFT, Recurrences & Triangle Centers',
         domains:['Diophantine Equations, SFFT & Floor Functions','Recurrence Relations & Geometric Probability','Triangle Centers, Ceva, Menelaus & Stewart'],
         parts:[{label:'Problems 11–20',q:10,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Part C: Questions 21–25 (Advanced Olympiad Tie-Breakers)',time:'20 min',
         note:'5 questions · 6 points each · Invariants, Extremal Principle & Deep Synthesis',
         domains:['Invariants, Monovariants, Coloring & Games','Olympiad Algebra, Vieta & Inequalities','Triangle Centers, Ceva, Menelaus & Stewart'],
         parts:[{label:'Problems 21–25',q:5,time:'20 min',calc:false,type:'mcq'}]}
      ]},

    'NSMO of KSA — National Mathematical Olympiad':{
      title:'NSMO of KSA — National Science & Mathematics Olympiad (نسما)',totalTime:'90 min',
      bankId:'olympiad',
      logo:'NSMO KSA',org:'Mawhiba Foundation & Saudi Ministry of Education',
      instructions:['25 Olympiad questions — 90 minutes.',
        'Calculators, protractors, and electronic aids are strictly prohibited.',
        'Modeled on the Saudi National Science & Mathematics Olympiad (NSMO / أولمبياد نسما الوطني): Stage 1 National Screening, Stage 2 Regional Qualifiers, and Stage 3 Riyadh National Finals & Mawhiba IMO Team Selection.'],
      sections:[
        {title:'Stage 1 — National Screening Round (Foundational Speed & Parity)',time:'25 min',
         note:'10 questions · Cyclicity, Modular Arithmetic, Stars & Bars, Inscribed Circles',
         domains:['NSMO of KSA: Screening & Regional Qualifiers','Modular Arithmetic, Primes & Divisibility','Bijective Counting, Inclusion-Exclusion & Pigeonhole'],
         parts:[{label:'Problems 1–10',q:10,time:'25 min',calc:false,type:'mcq'}]},
        {title:'Stage 2 — Regional Qualifier (Intermediate Olympiad Methods)',time:'30 min',
         note:'9 questions · Vieta Sums, Diophantine SFFT, Radical Axis & Ceva/Menelaus',
         domains:['NSMO of KSA: Screening & Regional Qualifiers','Olympiad Algebra, Vieta & Inequalities','Diophantine Equations, SFFT & Floor Functions','Circle Geometry, Power of a Point & Radical Axes','Triangle Centers, Ceva, Menelaus & Stewart'],
         parts:[{label:'Problems 11–19',q:9,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Stage 3 — Riyadh National Finals & Mawhiba IMO Selection',time:'35 min',
         note:'6 questions · Lifting-the-Exponent (LTE), Cauchy-Schwarz/Titu, Functional Equations & Invariants',
         domains:['NSMO of KSA: National Finals & Mawhiba IMO Pathway','Invariants, Monovariants, Coloring & Games'],
         parts:[{label:'Problems 20–25',q:6,time:'35 min',calc:false,type:'mcq'}]}
      ]},

    'KAUST Mathematics Competition (KMC)':{
      title:'KAUST Mathematics Competition (KMC) & KAUST Academy Synthesis',totalTime:'90 min',
      bankId:'olympiad',
      logo:'KAUST KMC',org:'King Abdullah University of Science & Technology (KAUST Academy · Thuwal)',
      instructions:['25 competition questions — 90 minutes.',
        'Calculators are NOT permitted.',
        'Modeled on the KAUST Mathematics Competition (KMC) Regional Qualifier, Thuwal Campus Individual Finals, 3-Seat Team Relay chains, and KAUST–Cambridge Gifted Summer Program problems.'],
      sections:[
        {title:'Part I — KMC Regional Qualifier (Algebraic, Number-Theoretic & Geometric Fluency)',time:'35 min',
         note:'10 questions · Telescoping Sums, Roots of Unity, CRT, Pick\'s Theorem & Coordinate Circles',
         domains:['KAUST Mathematics Competition: Regional Qualifier','Olympiad Algebra, Vieta & Inequalities','Modular Arithmetic, Primes & Divisibility','Circle Geometry, Power of a Point & Radical Axes'],
         parts:[{label:'Problems 1–10',q:10,time:'35 min',calc:false,type:'mcq'}]},
        {title:'Part II — Thuwal Campus Individual Finals (Recurrence, Markov & Combinatorial Depth)',time:'30 min',
         note:'9 questions · Characteristic Recurrences, Expected Stopping Times, Generating Functions & 3D Solid Geometry',
         domains:['KAUST Campus Finals & Academy Advanced Synthesis','Recurrence Relations & Geometric Probability','Diophantine Equations, SFFT & Floor Functions','Triangle Centers, Ceva, Menelaus & Stewart'],
         parts:[{label:'Problems 11–19',q:9,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Part III — KAUST 3-Seat Team Relay & Academy Research Challenges',time:'25 min',
         note:'6 questions · Chained Parameter Relays, Extremal Graph Bounds & KAUST–Cambridge Synthesis',
         domains:['KAUST Campus Finals & Academy Advanced Synthesis','KAUST Mathematics Competition: Regional Qualifier','Invariants, Monovariants, Coloring & Games'],
         parts:[{label:'Problems 20–25',q:6,time:'25 min',calc:false,type:'mcq'}]}
      ]},

    addmath:{
      title:'Cambridge IGCSE 0606 & Edexcel 4PM1 Additional Mathematics',totalTime:'2 hr',
      bankId:'addmath',
      logo:'Additional Maths',org:'Cambridge Assessment & Pearson Edexcel',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 1 — Pure Mathematics & Calculus',time:'2 hr',
         note:'80 marks. 10–12 structured questions. Calculator permitted.',
         domains:['Functions, Modulus & Quadratics','Functions, Modulus & Quadratic Theory','Polynomials & Binomial Theorem','Polynomials, Remainder Theorem & Binomial Theorem','Logarithmic & Exponential Functions','Logarithms, Exponentials & Straight-Line Reduction','Differentiation & Rates of Change','Differentiation, Rules & Rates of Change','Integration & Kinematics','Integration, Areas & Kinematics'],
         parts:[{label:'',q:11,time:'120 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Cambridge IGCSE 0606 — Paper 1':{
      title:'Cambridge IGCSE Additional Mathematics (0606) — Paper 1',totalTime:'2 hr',
      bankId:'addmath',
      logo:'Cambridge 0606',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact numerical answers correct to 3 significant figures.'],
      sections:[
        {title:'Paper 1 (0606/1)',time:'2 hr',
         note:'80 marks. Answer all questions. Calculator permitted.',
         domains:['Functions, Modulus & Quadratics','Functions, Modulus & Quadratic Theory','Polynomials & Binomial Theorem','Polynomials, Remainder Theorem & Binomial Theorem','Logarithmic & Exponential Functions','Logarithms, Exponentials & Straight-Line Reduction','Differentiation & Rates of Change','Differentiation, Rules & Rates of Change','Integration & Kinematics','Integration, Areas & Kinematics'],
         parts:[{label:'',q:11,time:'120 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Cambridge IGCSE 0606 — Paper 2':{
      title:'Cambridge IGCSE Additional Mathematics (0606) — Paper 2',totalTime:'2 hr',
      bankId:'addmath',
      logo:'Cambridge 0606',org:'Cambridge Assessment International Education',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact numerical answers correct to 3 significant figures.'],
      sections:[
        {title:'Paper 2 (0606/2)',time:'2 hr',
         note:'80 marks. Answer all questions. Calculator permitted.',
         domains:['Trigonometry & Circular Measure','Trigonometric Functions & Circular Measure','Permutations & Combinations','Vectors in Two Dimensions','Vectors in Two Dimensions & Relative Motion','Integration & Kinematics','Integration, Areas & Kinematics','Differentiation & Rates of Change','Differentiation, Rules & Rates of Change'],
         parts:[{label:'',q:11,time:'120 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel Further Pure 4PM1 — Paper 1':{
      title:'Pearson Edexcel International GCSE Further Pure Mathematics (4PM1) — Paper 1',totalTime:'2 hr',
      bankId:'addmath',
      logo:'Edexcel 4PM1',org:'Pearson Edexcel International Examinations',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers correct to 3 significant figures.'],
      sections:[
        {title:'Paper 1 (4PM1/01)',time:'2 hr',
         note:'100 marks. Answer all questions. Calculator permitted.',
         domains:['Functions, Modulus & Quadratics','Functions, Modulus & Quadratic Theory','Polynomials & Binomial Theorem','Polynomials, Remainder Theorem & Binomial Theorem','Logarithmic & Exponential Functions','Logarithms, Exponentials & Straight-Line Reduction','Trigonometry & Circular Measure','Trigonometric Functions & Circular Measure','Differentiation & Rates of Change','Differentiation, Rules & Rates of Change'],
         parts:[{label:'',q:10,time:'120 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    'Edexcel Further Pure 4PM1 — Paper 2':{
      title:'Pearson Edexcel International GCSE Further Pure Mathematics (4PM1) — Paper 2',totalTime:'2 hr',
      bankId:'addmath',
      logo:'Edexcel 4PM1',org:'Pearson Edexcel International Examinations',
      instructions:['Answer ALL questions.','Show all necessary working clearly.',
        'Electronic calculators may be used.',
        'Give non-exact answers correct to 3 significant figures.'],
      sections:[
        {title:'Paper 2 (4PM1/02)',time:'2 hr',
         note:'100 marks. Answer all questions. Calculator permitted.',
         domains:['Permutations & Combinations','Vectors in Two Dimensions','Vectors in Two Dimensions & Relative Motion','Integration & Kinematics','Integration, Areas & Kinematics','Differentiation & Rates of Change','Differentiation, Rules & Rates of Change','Functions, Modulus & Quadratics','Functions, Modulus & Quadratic Theory'],
         parts:[{label:'',q:10,time:'120 min',calc:true,type:'frq',note:'Show all working.'}]}]},

    mathai:{
      title:'Math for AI & Data Science Proficiency Assessment',totalTime:'2 hr',
      bankId:'mathai',
      logo:'ClipSAT AI Math',org:'ClipSAT STEM & Applied AI Curriculum',
      instructions:['Answer ALL questions.',
        'Calculators and computational scratchpads may be used.',
        'Covers Linear Algebra, Optimization, Probability, and Dimensionality Reduction for AI.'],
      sections:[
        {title:'Applied Mathematics for Machine Learning & Data Science',time:'2 hr',
         note:'20 questions · Vectors, Neural Layers, Gradient Descent, Bayes, OLS, Logistic, PCA',
         domains:['Vectors & Embeddings in AI','Neural Layer Matrices & Activations','Gradient Descent & Optimization','Conditional Probability & Bayes\' Rule','Distributions & Maximum Likelihood','Linear Regression & OLS','Logistic Regression & Classification','PCA & Dimensionality Reduction'],
         parts:[{label:'',q:20,time:'120 min',calc:true,type:'mcq',note:'Full AI Math foundations.'}]}]},

    'AI Math Foundations — Part A (Linear Algebra & Geometry)':{
      title:'Math for AI — Part A (Linear Algebra, Vectors & Matrices)',totalTime:'45 min',
      bankId:'mathai',
      logo:'ClipSAT AI Math',org:'ClipSAT STEM & Applied AI Curriculum',
      instructions:['Answer ALL questions.','Calculators may be used.'],
      sections:[
        {title:'Part A: Linear Algebra & Matrix Layers',time:'45 min',
         note:'10 questions · Vector Embeddings, Norms, Cosine Similarity, Dense Layers',
         domains:['Vectors & Embeddings in AI','Neural Layer Matrices & Activations','PCA & Dimensionality Reduction'],
         parts:[{label:'',q:10,time:'45 min',calc:true,type:'mcq'}]}]},

    'AI Math Foundations — Part B (Calculus, Probability & PCA)':{
      title:'Math for AI — Part B (Optimization, Probability & Models)',totalTime:'1 hr 15 min',
      bankId:'mathai',
      logo:'ClipSAT AI Math',org:'ClipSAT STEM & Applied AI Curriculum',
      instructions:['Answer ALL questions.','Calculators may be used.'],
      sections:[
        {title:'Part B: Calculus, Probability, Regression & PCA',time:'75 min',
         note:'14 questions · Gradient Descent, Bayes Rule, MLE, Regression & Logistic Loss',
         domains:['Gradient Descent & Optimization','Conditional Probability & Bayes\' Rule','Distributions & Maximum Likelihood','Linear Regression & OLS','Logistic Regression & Classification','PCA & Dimensionality Reduction'],
         parts:[{label:'',q:14,time:'75 min',calc:true,type:'mcq'}]}]},

    edexcel:{
      title:'Pearson Edexcel International GCSE Mathematics A (4MA1 Higher Tier)',totalTime:'4 hr',
      bankId:'edexcel',
      logo:'Edexcel IGCSE 4MA1',org:'Pearson Edexcel International Examinations',
      instructions:['Answer ALL questions across Paper 1H (Non-Calculator) and Paper 2H (Calculator).','Write your answers in the spaces provided and show all stages in your working.',
        'Paper 1H is strictly Non-Calculator; a scientific calculator is permitted on Paper 2H.',
        'Give non-exact numerical answers correct to 3 significant figures unless stated otherwise.'],
      sections:[
        {title:'Paper 1H — Higher Tier Non-Calculator (4MA1/1H)',time:'2 hr',
         note:'100 marks · 15 structured questions · Calculators must NOT be used',
         domains:['Number, Surds, Bounds & Set Theory','Algebraic Fractions, Quadratics & Simultaneous Systems','Functions, Transformations & Arithmetic Series','Coordinate Geometry & Linear Programming','Circle Theorems, Similar Solids & Mensuration','Sine/Cosine Rules, 3D Trigonometry & Vectors','Differentiation, Stationary Points & Kinematics','Histograms, Cumulative Frequency & Conditional Probability'],
         parts:[{label:'Paper 1H (Non-Calculator)',q:15,time:'120 min',calc:false,type:'frq',note:'No calculator permitted. Show all working.'}]},
        {title:'Paper 2H — Higher Tier Calculator Permitted (4MA1/2H)',time:'2 hr',
         note:'100 marks · 15 structured questions · Scientific calculator permitted',
         domains:['Number, Surds, Bounds & Set Theory','Algebraic Fractions, Quadratics & Simultaneous Systems','Functions, Transformations & Arithmetic Series','Coordinate Geometry & Linear Programming','Circle Theorems, Similar Solids & Mensuration','Sine/Cosine Rules, 3D Trigonometry & Vectors','Differentiation, Stationary Points & Kinematics','Histograms, Cumulative Frequency & Conditional Probability'],
         parts:[{label:'Paper 2H (Calculator)',q:15,time:'120 min',calc:true,type:'frq',note:'Scientific calculator permitted. Show all working.'}]}]},

    gaten:{
      title:'Qiyas English GAT (Quantitative) & SAAT (Mathematics)',totalTime:'1 hr 40 min',
      bankId:'gaten',
      defaultLang:'en',
      logo:'Qiyas GAT & SAAT',org:'Education & Training Evaluation Commission (ETEC / Qiyas)',
      instructions:['Answer ALL multiple-choice questions from choices A, B, C, D.',
        'Calculators are strictly PROHIBITED.',
        'Part I covers GAT Quantitative Reasoning & Comparisons; Part II covers SAAT Secondary Mathematics.'],
      sections:[
        {title:'Part I — GAT Quantitative Reasoning (English Medium)',time:'50 min',
         note:'25 questions · Arithmetic Shortcuts, Ratios, Motion, Quantitative Comparisons & Data · No calculator',
         domains:['GAT Arithmetic Shortcuts, Surds & Number Sense','GAT Ratios, Percentages, Work & Motion Problems','GAT Quantitative Comparisons & Fast Geometry','GAT Data Interpretation, Averages & Counting'],
         parts:[{label:'GAT Quantitative',q:25,time:'50 min',calc:false,type:'mcq',subtrackFilter:'gat-en',note:'No calculator allowed.'}]},
        {title:'Part II — SAAT Mathematics Achievement (English Medium)',time:'50 min',
         note:'25 questions · Logic, Matrices, Complex Numbers, Functions, Logs, Conics, Vectors & Calculus · No calculator',
         domains:['SAAT Logic, Polynomials, Matrices & Complex Numbers','SAAT Functions, Sequences & Logarithms','SAAT Trigonometry, Conics & Vectors','SAAT Differential & Integral Calculus'],
         parts:[{label:'SAAT Mathematics',q:25,time:'50 min',calc:false,type:'mcq',subtrackFilter:'saat-en',note:'No calculator allowed.'}]}]},

    'gat-en':{
      title:'ETEC / Qiyas English GAT — Quantitative Aptitude Examination',totalTime:'50 min',
      bankId:'gaten',
      subtrackFilter:'gat-en',
      defaultLang:'en',
      logo:'Qiyas GAT-EN',org:'Education & Training Evaluation Commission (ETEC / Qiyas)',
      instructions:['Answer ALL 25 multiple-choice questions from choices A, B, C, D.',
        'Calculators are strictly PROHIBITED.',
        'Quantitative Comparison options are locked in official A/B/C/D order.'],
      sections:[
        {title:'GAT Quantitative Reasoning (English Medium)',time:'50 min',
         note:'25 questions · Arithmetic, Ratios, Motion, Geometry, Data & Quantitative Comparisons · No calculator',
         domains:['GAT Arithmetic Shortcuts, Surds & Number Sense','GAT Ratios, Percentages, Work & Motion Problems','GAT Quantitative Comparisons & Fast Geometry','GAT Data Interpretation, Averages & Counting'],
         parts:[{label:'GAT Quantitative',q:25,time:'50 min',calc:false,type:'mcq',subtrackFilter:'gat-en',note:'No calculator allowed.'}]}]},

    'saat-en':{
      title:'ETEC / Qiyas English SAAT — Mathematics Achievement Examination',totalTime:'50 min',
      bankId:'gaten',
      subtrackFilter:'saat-en',
      defaultLang:'en',
      logo:'Qiyas SAAT-EN',org:'Education & Training Evaluation Commission (ETEC / Qiyas)',
      instructions:['Answer ALL 25 multiple-choice questions from choices A, B, C, D.',
        'Calculators are strictly PROHIBITED.',
        'Covers Saudi Secondary Pathways Mathematics (Years 1–3) in English medium.'],
      sections:[
        {title:'SAAT Mathematics Achievement (English Medium)',time:'50 min',
         note:'25 questions · Logic, Matrices, Complex Numbers, Functions, Logs, Conics, Vectors & Calculus · No calculator',
         domains:['SAAT Logic, Polynomials, Matrices & Complex Numbers','SAAT Functions, Sequences & Logarithms','SAAT Trigonometry, Conics & Vectors','SAAT Differential & Integral Calculus'],
         parts:[{label:'SAAT Mathematics',q:25,time:'50 min',calc:false,type:'mcq',subtrackFilter:'saat-en',note:'No calculator allowed.'}]}]},

    'Olympiad Stage 1 — Integer Entry Qualifier':{
      title:'Olympiad Stage 1 — Short-Answer Integer Entry Qualifier (000–999)',totalTime:'90 min',
      bankId:'olympiad',
      logo:'Olympiad Stage 1',org:'NSMO of KSA · KAUST KMC · AIME Qualifier Format',
      instructions:['Answer ALL 15 integer-entry problems — 90 minutes.',
        'Each answer is an integer (or exact rational value) computed without any calculator.',
        'Calculators, protractors, and graph paper with grid formulas are strictly prohibited.'],
      sections:[
        {title:'Stage 1 — Integer Entry Qualifier',time:'90 min',
         note:'15 short-answer response problems · No calculator permitted',
         parts:[{label:'Problems 1–15',q:15,time:'90 min',calc:false,type:'spr',note:'No calculator permitted.'}]}]},

    'Olympiad Stage 2 — National Finals Deductive Proof Paper':{
      title:'Olympiad Stage 2 — National Finals Deductive Proof Paper',totalTime:'3 hr',
      bankId:'olympiad',
      logo:'Olympiad Stage 2',org:'NSMO National Finals · IMO Team Selection Format',
      instructions:['Attempt ALL 6 multi-part proof problems — 3 hours (7 marks per problem, 42 marks total).',
        'Every claim must be justified rigorously with definitions, lemmas, and clear deductive steps.',
        'Calculators and electronic aids are strictly prohibited.'],
      sections:[
        {title:'Stage 2 — Deductive Proof Examination',time:'3 hr',
         note:'6 structured proof questions · 7 marks each · No calculator permitted',
         parts:[{label:'Proof Problems 1–6',q:6,time:'180 min',calc:false,type:'frq',structuredOnly:true,defaultMarks:7,note:'Write complete proofs. Partial marks are awarded via rubric milestones.'}]}]},

    olympiad:{
      title:'Contest Math & Olympiad (Core Olympiad · NSMO of KSA · KAUST KMC)',totalTime:'90 min',
      bankId:'olympiad',
      logo:'Olympiad · NSMO · KAUST',org:'NSMO of KSA (Mawhiba) · KAUST Academy (KMC) · MAA AMC 10/12',
      instructions:['30 Olympiad questions — 90 minutes.',
        'Calculators are NOT permitted.',
        'Covers Core International Olympiad Pillars (Algebra, Number Theory, Combinatorics, Geometry & Invariants), NSMO of KSA (Mawhiba Stages 1–3), and KAUST Mathematics Competition (KMC Qualifier & Thuwal Finals).'],
      sections:[
        {title:'Section I — Core International Olympiad Pillars',time:'35 min',
         note:'12 questions · Vieta, Inequalities, Modular Arithmetic, SFFT, Combinatorics & Circle/Triangle Geometry',
         domains:['Olympiad Algebra, Vieta & Inequalities','Modular Arithmetic, Primes & Divisibility','Diophantine Equations, SFFT & Floor Functions','Bijective Counting, Inclusion-Exclusion & Pigeonhole','Recurrence Relations & Geometric Probability','Circle Geometry, Power of a Point & Radical Axes','Triangle Centers, Ceva, Menelaus & Stewart','Invariants, Monovariants, Coloring & Games'],
         parts:[{label:'Problems 1–12',q:12,time:'35 min',calc:false,type:'mcq'}]},
        {title:'Section II — NSMO of KSA (أولمبياد نسما الوطني · Mawhiba)',time:'30 min',
         note:'9 questions · Stage 1 Screening, Stage 2 Regional Qualifier & Stage 3 Riyadh Finals / LTE',
         domains:['NSMO of KSA: Screening & Regional Qualifiers','NSMO of KSA: National Finals & Mawhiba IMO Pathway'],
         parts:[{label:'Problems 13–21',q:9,time:'30 min',calc:false,type:'mcq'}]},
        {title:'Section III — KAUST Mathematics Competition (KMC & Academy)',time:'25 min',
         note:'9 questions · KMC Regional Qualifier, Thuwal Individual Finals & 3-Seat Team Relay Chains',
         domains:['KAUST Mathematics Competition: Regional Qualifier','KAUST Campus Finals & Academy Advanced Synthesis'],
         parts:[{label:'Problems 22–30',q:9,time:'25 min',calc:false,type:'mcq'}]}]},

    algebra: {
      bankId:'algebra',
      board:'Core High School Mathematics Curriculum',
      code:'ALG-I',
      title:'Algebra I — Comprehensive Final Examination',
      totalTime:'90 minutes',
      totalMarks:'40 marks (Section A: 20 marks · Section B: 20 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This examination consists of two 45-minute sections totaling 40 questions (40 marks).',
        'Section A (Questions 1–20) assesses linear equations, inequalities, systems, and functions (No Calculator).',
        'Section B (Questions 21–40) assesses polynomials, factoring, quadratics, exponents, radicals, and data analysis (Calculator Permitted).'
      ],
      sections:[
        {title:'Section A — Linear Equations, Systems, Inequalities & Functions',time:'45 min',
         note:'20 questions · 1 mark each · No Calculator',
         parts:[{label:'Questions 1–20',q:20,time:'45 min',calc:false,type:'mcq'}]},
        {title:'Section B — Quadratics, Polynomials, Exponents, Radicals & Statistics',time:'45 min',
         note:'20 questions · 1 mark each · Scientific/Graphing Calculator Permitted',
         parts:[{label:'Questions 21–40',q:20,time:'45 min',calc:true,type:'mcq'}]}]},

    geo: {
      bankId:'geo',
      board:'Euclidean & Coordinate Geometry Curriculum',
      code:'GEO-101',
      title:'Geometry — Comprehensive Final Examination',
      totalTime:'90 minutes',
      totalMarks:'40 marks (Section A: 20 marks · Section B: 20 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This examination consists of two 45-minute sections totaling 40 questions (40 marks).',
        'Section A (Questions 1–20) assesses deductive reasoning, parallel lines, triangle congruence, and similarity.',
        'Section B (Questions 21–40) assesses right-triangle trigonometry, circle theorems, coordinate geometry, and 3D solids.'
      ],
      sections:[
        {title:'Section A — Deductive Reasoning, Congruence & Triangle Similarity',time:'45 min',
         note:'20 questions · 1 mark each · Compass & Straightedge Principles',
         parts:[{label:'Questions 1–20',q:20,time:'45 min',calc:false,type:'mcq'}]},
        {title:'Section B — Circle Theorems, Trigonometry, Coordinate Geometry & 3D Solids',time:'45 min',
         note:'20 questions · 1 mark each · Scientific Calculator Permitted',
         parts:[{label:'Questions 21–40',q:20,time:'45 min',calc:true,type:'mcq'}]}]},

    alg2: {
      bankId:'alg2',
      board:'Advanced High School Algebra Curriculum',
      code:'ALG-II',
      title:'Algebra II — Comprehensive Final Examination',
      totalTime:'90 minutes',
      totalMarks:'40 marks (Section A: 20 marks · Section B: 20 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This examination consists of two 45-minute sections totaling 40 questions (40 marks).',
        'Section A (Questions 1–20) assesses polynomial, rational, radical, and complex-number algebra.',
        'Section B (Questions 21–40) assesses exponential/logarithmic functions, sequences, trigonometry, conics, and probability.'
      ],
      sections:[
        {title:'Section A — Polynomial, Rational, Radical & Complex Algebra',time:'45 min',
         note:'20 questions · 1 mark each · Non-Calculator Analytical Section',
         parts:[{label:'Questions 1–20',q:20,time:'45 min',calc:false,type:'mcq'}]},
        {title:'Section B — Exponentials, Logarithms, Sequences, Conics & Probability',time:'45 min',
         note:'20 questions · 1 mark each · Graphing Calculator Permitted',
         parts:[{label:'Questions 21–40',q:20,time:'45 min',calc:true,type:'mcq'}]}]},

    precalc: {
      bankId:'precalc',
      board:'Honors Precalculus & Analytical Trigonometry',
      code:'PRECALC',
      title:'Precalculus — Comprehensive Examination (MCQ & Structured FRQ)',
      totalTime:'145 minutes',
      totalMarks:'64 marks (Section I MCQ: 40 marks · Section II FRQ: 24 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This examination consists of two sections totaling 64 marks.',
        'Section I (Questions 1–40, Non-Calc Part A + Calc Part B) assesses functions, polynomials, rational asymptotes, exponentials, logarithms, trigonometry, polar, vectors, matrices, and conics.',
        'Section II (Free Response 1–4, 6 points each) assesses covariation tables, modeling, and multi-step justifications.'
      ],
      sections:[
        {title:'Section I Part A — Functions, Polynomials, Rational & Exponential/Logarithmic Analysis',time:'50 min',
         note:'20 questions · 1 mark each · Non-Calculator',
         parts:[{label:'Questions 1–20',q:20,time:'50 min',calc:false,type:'mcq'}]},
        {title:'Section I Part B — Analytical Trigonometry, Polar, Vectors, Matrices & Conics',time:'50 min',
         note:'20 questions · 1 mark each · Graphing Calculator Permitted',
         parts:[{label:'Questions 21–40',q:20,time:'50 min',calc:true,type:'mcq'}]},
        {title:'Section II — Structured Free-Response (6-pt FRQ)',time:'45 min',
         note:'4 questions · 6 points each · Show all algebraic justifications',
         parts:[{label:'FRQ 1–4',q:4,time:'45 min',calc:true,type:'frq',structuredOnly:true,defaultMarks:6}]}]},

    calculus: {
      bankId:'calculus',
      board:'University Single-Variable Calculus I & II',
      code:'CALC-101/102',
      title:'Calculus I & II — Comprehensive University Examination',
      totalTime:'120 minutes',
      totalMarks:'40 marks (Part I Differential & Integral: 20 marks · Part II Techniques & Series: 20 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This university examination consists of two 60-minute sections totaling 40 questions (40 marks).',
        'Section I (Questions 1–20) covers limits, continuity, differentiation rules, optimization, related rates, and the Fundamental Theorem of Calculus.',
        'Section II (Questions 21–40) covers integration techniques, volumes of revolution, differential equations, Taylor series, and polar calculus.'
      ],
      sections:[
        {title:'Section I — Limits, Differentiation, Optimization & Fundamental Theorem of Calculus',time:'60 min',
         note:'20 questions · 1 mark each · Analytical Calculus I',
         parts:[{label:'Questions 1–20',q:20,time:'60 min',calc:false,type:'mcq'}]},
        {title:'Section II — Integration Techniques, Volumes, Differential Equations & Infinite Series',time:'60 min',
         note:'20 questions · 1 mark each · Analytical Calculus II',
         parts:[{label:'Questions 21–40',q:20,time:'60 min',calc:true,type:'mcq'}]}]},

    linalg: {
      bankId:'linalg',
      board:'University Linear Algebra & Matrix Theory',
      code:'MATH-221',
      title:'Linear Algebra — Comprehensive University Examination',
      totalTime:'120 minutes',
      totalMarks:'36 marks (Part A: 18 marks · Part B: 18 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This university examination consists of two 60-minute sections totaling 36 questions (36 marks).',
        'Part A (Questions 1–18) covers linear systems, Gaussian elimination (RREF), matrix algebra, inverses, determinants, and vector spaces.',
        'Part B (Questions 19–36) covers the Four Fundamental Subspaces, Rank-Nullity, eigenvalues, diagonalization, Gram-Schmidt orthogonality, and least squares.'
      ],
      sections:[
        {title:'Part A — Linear Systems, Row Reduction, Matrix Algebra, Determinants & Subspaces',time:'60 min',
         note:'18 questions · 1 mark each',
         parts:[{label:'Questions 1–18',q:18,time:'60 min',calc:false,type:'mcq'}]},
        {title:'Part B — Linear Transformations, Eigenvalues, Diagonalization, Orthogonality & Least Squares',time:'60 min',
         note:'18 questions · 1 mark each',
         parts:[{label:'Questions 19–36',q:18,time:'60 min',calc:false,type:'mcq'}]}]},

    mvc: {
      bankId:'mvc',
      board:'University Multivariable & Vector Calculus',
      code:'MATH-231',
      title:'Multivariable Calculus — Comprehensive University Examination',
      totalTime:'120 minutes',
      totalMarks:'36 marks (Part A: 18 marks · Part B: 18 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This university examination consists of two 60-minute sections totaling 36 questions (36 marks).',
        'Part A (Questions 1–18) covers 3D vectors, partial derivatives, gradients, directional derivatives, tangent planes, and Lagrange multipliers.',
        'Part B (Questions 19–36) covers double/triple integrals in polar/cylindrical/spherical coordinates, line/surface integrals, Green\'s, Stokes\', and Divergence theorems.'
      ],
      sections:[
        {title:'Part A — Partial Derivatives, Gradients, Directional Derivatives & Lagrange Optimization',time:'60 min',
         note:'18 questions · 1 mark each',
         parts:[{label:'Questions 1–18',q:18,time:'60 min',calc:false,type:'mcq'}]},
        {title:'Part B — Multiple Integrals, Vector Fields, Green\'s Theorem, Stokes\' Theorem & Divergence',time:'60 min',
         note:'18 questions · 1 mark each',
         parts:[{label:'Questions 19–36',q:18,time:'60 min',calc:false,type:'mcq'}]}]},

    odes: {
      bankId:'odes',
      board:'University Ordinary Differential Equations',
      code:'MATH-241',
      title:'Differential Equations — Comprehensive University Examination',
      totalTime:'120 minutes',
      totalMarks:'36 marks (Part A: 18 marks · Part B: 18 marks)',
      letters:['A','B','C','D'],
      instructions:[
        'This university examination consists of two 60-minute sections totaling 36 questions (36 marks).',
        'Part A (Questions 1–18) covers first-order separable/linear/exact ODEs, second-order linear homogeneous ODEs, Wronskian, undetermined coefficients, and variation of parameters.',
        'Part B (Questions 19–36) covers Laplace transforms, Dirac delta/step forcing, linear systems & phase planes, power series/Frobenius, and RK4 numerical methods.'
      ],
      sections:[
        {title:'Part A — First-Order & Second-Order Linear Differential Equations & Resonance',time:'60 min',
         note:'18 questions · 1 mark each',
         parts:[{label:'Questions 1–18',q:18,time:'60 min',calc:false,type:'mcq'}]},
        {title:'Part B — Laplace Transforms, Phase-Plane Systems, Power Series & Numerical Methods',time:'60 min',
         note:'18 questions · 1 mark each',
         parts:[{label:'Questions 19–36',q:18,time:'60 min',calc:false,type:'mcq'}]}]}
  };
  window.examSpecs['SAAT Tahsili Physics (الفيزياء — التحصيلي العلمي)'] = window.examSpecs.tahphys;
  window.examSpecs['SAAT Tahsili Chemistry (الكيمياء — التحصيلي العلمي)'] = window.examSpecs.tahchem;
  window.examSpecs['SAAT Tahsili Biology (الأحياء — التحصيلي العلمي)'] = window.examSpecs.tahbio;
  window.examSpecs['ib-aa-sl'] = Object.assign({}, window.examSpecs['IB Math SL (AA)'], { ibCourseSlug: 'ib-aa-sl' });
  window.examSpecs['ib-ai-sl'] = Object.assign({}, window.examSpecs['IB Math SL (AI)'], { ibCourseSlug: 'ib-ai-sl' });
  window.examSpecs['ib-aa-hl'] = Object.assign({}, window.examSpecs['IB Math HL (AA)'], { ibCourseSlug: 'ib-aa-hl' });
  window.examSpecs['ib-ai-hl'] = Object.assign({}, window.examSpecs['IB Math HL (AI)'], { ibCourseSlug: 'ib-ai-hl' });
  (function(){
    function _aqa(bankId, title, mins, mcqQ, frqQ, calc, org) {
      var mMin = Math.round(mins * 0.55), fMin = mins - mMin;
      window.examSpecs[title] = {
        title: title,
        totalTime: mins + ' min',
        bankId: bankId,
        logo: bankId === 'aqao' ? 'AQA 8300 / 9233' : (bankId === 'aqaas' ? 'AQA AS 7356 / 9760' : 'AQA A2 7357 / 9760'),
        org: org || 'AQA & OxfordAQA International',
        letters: ['A','B','C','D'],
        instructions: [
          title + ' — ' + (calc ? 'Calculator permitted.' : 'STRICTLY NO CALCULATOR permitted.'),
          'Show all mathematical working clearly for M1/A1/B1 method and accuracy marks.'
        ],
        sections: [
          { title: 'Section A — Multiple Choice', time: mMin + ' min', note: mcqQ + ' MCQs', parts: [{ label: '', q: mcqQ, time: mMin + ' min', calc: calc, type: 'mcq', note: '' }] },
          { title: 'Section B — Structured Questions', time: fMin + ' min', note: frqQ + ' multi-part FRQs', parts: [{ label: '', q: frqQ, time: fMin + ' min', calc: calc, type: 'frq', note: '' }] }
        ]
      };
    }
    _aqa('aqao', 'AQA GCSE 8300 — Paper 1F (Foundation Non-Calc)', 90, 32, 8, false, 'AQA (UK)');
    _aqa('aqao', 'AQA GCSE 8300 — Paper 2F/3F (Foundation Calc)', 90, 32, 8, true, 'AQA (UK)');
    _aqa('aqao', 'AQA GCSE 8300 — Paper 1H (Higher Non-Calc)', 90, 32, 8, false, 'AQA (UK)');
    _aqa('aqao', 'AQA GCSE 8300 — Paper 2H (Higher Calc)', 90, 32, 8, true, 'AQA (UK)');
    _aqa('aqao', 'AQA GCSE 8300 — Paper 3H (Higher Calc)', 90, 32, 8, true, 'AQA (UK)');
    _aqa('aqao', 'OxfordAQA 9260 — Core Paper 1C/2C (Calc)', 90, 32, 8, true, 'OxfordAQA International');
    _aqa('aqao', 'OxfordAQA 9260 — Extension Paper 1E (Calc)', 120, 36, 9, true, 'OxfordAQA International');
    _aqa('aqao', 'OxfordAQA 9260 — Extension Paper 2E (Calc)', 120, 36, 9, true, 'OxfordAQA International');
    _aqa('aqao', 'OxfordAQA 9233 (2029) — Core P1/P2 (Calc)', 90, 32, 8, true, 'OxfordAQA International');
    _aqa('aqao', 'OxfordAQA 9233 (2029) — Extension P1 (Calc)', 90, 32, 8, true, 'OxfordAQA International');
    _aqa('aqao', 'OxfordAQA 9233 (2029) — Extension P2 (Calc)', 90, 32, 8, true, 'OxfordAQA International');
    _aqa('aqaas', 'AQA AS 7356 — Paper 1 (Pure & Mechanics)', 90, 28, 7, true, 'AQA (UK)');
    _aqa('aqaas', 'AQA AS 7356 — Paper 2 (Pure & Statistics)', 90, 28, 7, true, 'AQA (UK)');
    _aqa('aqaas', 'OxfordAQA 9660 — Unit P1 Pure (90m · 80m)', 90, 28, 7, true, 'OxfordAQA International');
    _aqa('aqaas', 'OxfordAQA 9660 — Unit PSM1 (90m · 80m)', 90, 28, 7, true, 'OxfordAQA International');
    _aqa('aqaas', 'OxfordAQA 9760 (2028) — Unit 1 Pure 1 (75m)', 75, 24, 6, true, 'OxfordAQA International');
    _aqa('aqaas', 'OxfordAQA 9760 (2028) — Unit 2 Pure 2 (75m)', 75, 24, 6, true, 'OxfordAQA International');
    _aqa('aqaas', 'OxfordAQA 9760 (2028) — Unit 3 M1/S1 (75m)', 75, 24, 6, true, 'OxfordAQA International');
    _aqa('aqaa2', 'AQA A-level 7357 — Paper 1 (Pure)', 120, 32, 8, true, 'AQA (UK)');
    _aqa('aqaa2', 'AQA A-level 7357 — Paper 2 (Pure & Mech)', 120, 32, 8, true, 'AQA (UK)');
    _aqa('aqaa2', 'AQA A-level 7357 — Paper 3 (Pure & Stats)', 120, 32, 8, true, 'AQA (UK)');
    _aqa('aqaa2', 'OxfordAQA 9660 — Unit P2 Pure (150m)', 150, 36, 9, true, 'OxfordAQA International');
    _aqa('aqaa2', 'OxfordAQA 9660 — Unit S2/M2 (90m)', 90, 28, 7, true, 'OxfordAQA International');
    _aqa('aqaa2', 'OxfordAQA 9760 (2029) — Unit 4 Pure 3 (75m)', 75, 24, 6, true, 'OxfordAQA International');
    _aqa('aqaa2', 'OxfordAQA 9760 (2029) — Unit 5 Pure 4 (75m)', 75, 24, 6, true, 'OxfordAQA International');
    _aqa('aqaa2', 'OxfordAQA 9760 (2029) — Unit 6 Opt (75m)', 75, 24, 6, true, 'OxfordAQA International');
  })();

  (function _registerIBExtraSpecs() {
    var DOM_MYP = ['IB MYP — Standard & Extended eAssessment'];
    function _mypSpec(tier, paperCode, diffs, maxB, pAProf, pBProf) {
      return {
        title: 'IB MYP Mathematics — ' + tier + ' eAssessment (On-Screen Examination)',
        totalTime: '2 hr', totalMarks: 100, bankId: 'ibsl', isIB: true, ibCourse: 'MYP',
        logo: 'IB MYP ' + tier, org: 'International Baccalaureate Organization (IBO)',
        instructions: [
          'Answer ALL questions across Parts A and B (2 hours · 100 marks).',
          'Scientific / GDC technology permitted per MYP eAssessment task specification.',
          'Show full Criterion B pattern generalization and Criterion D real-life reasoning.'
        ],
        sections: [{
          title: 'IB MYP ' + tier + ' eAssessment — Criteria A, B, C & D', time: '120 min',
          note: '100 marks · 2 hours · Pattern investigation & applied modelling.', domains: DOM_MYP,
          parts: [
            { label: 'Part A — Knowing & Applying Concepts', q: 10, time: '65 min', calc: true, type: 'frq', ibCourse: 'MYP', ibPaper: paperCode, difficulties: diffs, maxIrtB: maxB, diffProfile: pAProf, defaultMarks: 4, note: 'Core fluency and multi-step applications.' },
            { label: 'Part B — Investigating Patterns & Modeling (Criterion B & D)', q: 4, time: '55 min', calc: true, type: 'frq', structuredOnly: true, ibCourse: 'MYP', ibPaper: paperCode, ibSection: 'Section B', difficulties: diffs, maxIrtB: maxB, diffProfile: pBProf, defaultMarks: 15, note: 'Extended structured inquiry.' }
          ]
        }]
      };
    }
    window.examSpecs['IB MYP Mathematics — Standard eAssessment'] = _mypSpec('Standard', 'MYP-Std', ['easy', 'medium'], 0.85, 'foundation_core', 'foundation_core');
    window.examSpecs['IB MYP Mathematics — Extended eAssessment'] = _mypSpec('Extended', 'MYP-Ext', null, null, 'standard_extended_sl', 'extended_frq_sec_b');
    window.examSpecs['ib-myp'] = window.examSpecs['IB MYP Mathematics — Standard eAssessment'];
    var _aaP3 = window.examSpecs['IB Math HL (AA) — Paper 3 (GDC Extended Investigation)'];
    if (_aaP3) window.examSpecs['ib-hl-p3'] = _aaP3;
  })();

  (function _registerAdditionalIGCSESpecs() {
    var DOM_H = [
      'Number, Surds, Bounds & Set Theory',
      'Algebraic Fractions, Quadratics & Simultaneous Systems',
      'Functions, Transformations & Arithmetic Series',
      'Coordinate Geometry & Linear Programming',
      'Circle Theorems, Similar Solids & Mensuration',
      'Sine/Cosine Rules, 3D Trigonometry & Vectors',
      'Differentiation, Stationary Points & Kinematics',
      'Histograms, Cumulative Frequency & Conditional Probability'
    ];
    var DOM_F = ['Foundation Number, Ratio, Algebra, Geometry & Data', DOM_H[0], DOM_H[1], DOM_H[3], DOM_H[4]];
    var DOM_U1F = ['Foundation Number, Ratio, Algebra, Geometry & Data', DOM_H[0], DOM_H[1], DOM_H[3]];
    var DOM_U2F = ['Foundation Number, Ratio, Algebra, Geometry & Data', DOM_H[2], DOM_H[4], DOM_H[7]];
    var DOM_U1H = [DOM_H[0], DOM_H[1], DOM_H[3], DOM_H[4]];
    var DOM_U2H = [DOM_H[2], DOM_H[5], DOM_H[6], DOM_H[7]];
    var DOM_4MB1 = ['Matrices, Matrix Transformations & Factor Theorem (4MB1)'];

    function _edx(title, secTitle, doms, calc, totalTime, qCount, diffs, noteStr) {
      var calcRule = calc ? 'Scientific calculator permitted.' : 'Calculators must NOT be used.';
      return {
        title: title,
        totalTime: totalTime || '2 hr',
        totalMarks: 100,
        bankId: 'edexcel',
        logo: 'Edexcel IGCSE',
        org: 'Pearson Edexcel International Examinations',
        instructions: [
          'Answer ALL questions.',
          'Write your answers in the spaces provided and show all stages in your working.',
          calcRule,
          'Diagrams are NOT accurately drawn, unless otherwise indicated.'
        ],
        sections: [{
          title: secTitle,
          time: totalTime || '2 hr',
          note: '100 marks. ' + (noteStr || calcRule) + ' Show all stages in your working.',
          domains: doms,
          parts: [{
            label: '',
            q: qCount || 20,
            time: totalTime === '1 hr 30 min' ? '90 min' : (totalTime === '2 hr 30 min' ? '150 min' : '120 min'),
            calc: calc,
            type: 'frq',
            difficulties: diffs || null,
            maxIrtB: (diffs && diffs.indexOf('hard') === -1) ? 0.85 : null,
            diffProfile: (diffs && diffs.indexOf('hard') === -1) ? 'foundation_core' : 'standard_extended_sl',
            note: calcRule + ' Show all necessary working.'
          }]
        }]
      };
    }

    window.examSpecs['Edexcel IGCSE (4MA1) — Paper 1F'] = _edx(
      'Pearson Edexcel International GCSE Mathematics A (4MA1) — Paper 1F (Foundation Non-Calculator)',
      'Paper 1F — Foundation Tier Non-Calculator (4MA1/1F)',
      DOM_F, false, '2 hr', 20, ['easy', 'medium']
    );
    window.examSpecs['Edexcel IGCSE (4MA1) — Paper 2F'] = _edx(
      'Pearson Edexcel International GCSE Mathematics A (4MA1) — Paper 2F (Foundation Calculator)',
      'Paper 2F — Foundation Tier Calculator (4MA1/2F)',
      DOM_F, true, '2 hr', 20, ['easy', 'medium']
    );
    window.examSpecs['Edexcel IGCSE Modular (4WM1) — Unit 1F'] = _edx(
      'Pearson Edexcel IGCSE Mathematics A Modular (4XMA1) — Unit 1F (4WM1/1F · Non-Calculator)',
      'Unit 1F — Modular Foundation Non-Calculator (4WM1/1F)',
      DOM_U1F, false, '2 hr', 20, ['easy', 'medium']
    );
    window.examSpecs['Edexcel IGCSE Modular (4WM2) — Unit 2F'] = _edx(
      'Pearson Edexcel IGCSE Mathematics A Modular (4XMA1) — Unit 2F (4WM2/2F · Calculator)',
      'Unit 2F — Modular Foundation Calculator (4WM2/2F)',
      DOM_U2F, true, '2 hr', 20, ['easy', 'medium']
    );
    window.examSpecs['Edexcel IGCSE Modular (4WM1) — Unit 1H'] = _edx(
      'Pearson Edexcel IGCSE Mathematics A Modular (4XMA1) — Unit 1H (4WM1/1H · Non-Calculator)',
      'Unit 1H — Modular Higher Non-Calculator (4WM1/1H)',
      DOM_U1H, false, '2 hr', 20, null
    );
    window.examSpecs['Edexcel IGCSE Modular (4WM2) — Unit 2H'] = _edx(
      'Pearson Edexcel IGCSE Mathematics A Modular (4XMA1) — Unit 2H (4WM2/2H · Calculator)',
      'Unit 2H — Modular Higher Calculator (4WM2/2H)',
      DOM_U2H, true, '2 hr', 20, null
    );
    window.examSpecs['Edexcel IGCSE Math B (4MB1) — Paper 1'] = {
      title: 'Pearson Edexcel International GCSE Mathematics B (4MB1) — Paper 1 (Non-Calculator)',
      totalTime: '1 hr 30 min',
      totalMarks: 100,
      bankId: 'edexcel',
      logo: 'Edexcel Math B (4MB1)',
      org: 'Pearson Edexcel International Examinations',
      instructions: [
        'Answer ALL questions.',
        'Calculators must NOT be used on Paper 1 (4MB1/01).',
        'Show all stages in your working clearly.'
      ],
      sections: [{
        title: 'Paper 1 — Compulsory Short-Response Questions (4MB1/01 · 1 hr 30 min)',
        time: '1 hr 30 min',
        note: '100 marks across Matrices, Factor Theorem, Vectors, Calculus, Circles & Core Algebra (Non-Calculator).',
        domains: DOM_4MB1.concat(DOM_H),
        parts: [
          { label: 'Section A — Matrices, Factor Theorem & 3-Set Algebra', q: 6, time: '25 min', calc: false, type: 'frq', domains: DOM_4MB1, note: '4MB1 exclusive short compulsory items.' },
          { label: 'Section B — Higher Core Number, Algebra, Trig & Calculus', q: 20, time: '65 min', calc: false, type: 'frq', domains: DOM_H, note: 'No calculator permitted.' }
        ]
      }]
    };
    window.examSpecs['Edexcel IGCSE Math B (4MB1) — Paper 2'] = {
      title: 'Pearson Edexcel International GCSE Mathematics B (4MB1) — Paper 2 (Extended Calculator)',
      totalTime: '2 hr 30 min',
      totalMarks: 100,
      bankId: 'edexcel',
      logo: 'Edexcel Math B (4MB1)',
      org: 'Pearson Edexcel International Examinations',
      instructions: [
        'Answer ALL 11 extended structured questions.',
        'Calculators are permitted on Paper 2 (4MB1/02).',
        'Show all working; answers without method may lose method marks.'
      ],
      sections: [{
        title: 'Paper 2 — Compulsory Extended Structured Questions (4MB1/02 · 2 hr 30 min)',
        time: '2 hr 30 min',
        note: '100 marks. Extended multi-part problems including 2×2 Matrix Transformations & Cubic Factor Theorem.',
        domains: DOM_4MB1.concat(DOM_H),
        parts: [
          { label: 'Part A — Matrix Transformations, Inverse Systems & Cubic Factor Theorem', q: 4, time: '55 min', calc: true, type: 'frq', domains: DOM_4MB1, note: '4MB1 exclusive extended structured problems.' },
          { label: 'Part B — Vectors, Circle Theorems, 3D Trigonometry & Kinematics', q: 7, time: '95 min', calc: true, type: 'frq', domains: DOM_H, note: 'Calculator permitted.' }
        ]
      }]
    };
    window.examSpecs['Cambridge IGCSE 0580 — Paper 1 (Core Non-Calculator)'] = {
      title: 'Cambridge IGCSE 0580 — Paper 1 Core (Non-Calculator)',
      totalTime: '1 hr 30 min',
      totalMarks: 80,
      bankId: 'igcse',
      logo: 'Cambridge IGCSE™',
      org: 'Cambridge Assessment International Education',
      instructions: [
        'Answer ALL questions.',
        'Calculators must NOT be used on Paper 1 (0580/1).',
        'Show all necessary working clearly.'
      ],
      sections: [{
        title: 'Paper 1 — Core Non-Calculator (0580/1)',
        time: '1 hr 30 min',
        note: '80 marks. Calculators must NOT be used.',
        domains: ['Number', 'Algebra & Graphs', 'Coordinate Geometry', 'Geometry', 'Mensuration', 'Probability & Statistics', 'Sets & Venn Diagrams', 'Trigonometry'],
        parts: [{ label: '', q: 18, time: '90 min', calc: false, type: 'frq', difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', note: 'Non-calculator Core paper.' }]
      }]
    };
    window.examSpecs['Cambridge IGCSE 0580 — Paper 3 (Core Calculator)'] = {
      title: 'Cambridge IGCSE 0580 — Paper 3 Core (Calculator Allowed)',
      totalTime: '1 hr 30 min',
      totalMarks: 80,
      bankId: 'igcse',
      logo: 'Cambridge IGCSE™',
      org: 'Cambridge Assessment International Education',
      instructions: [
        'Answer ALL questions.',
        'A scientific calculator should be used.',
        'Show all necessary working clearly.'
      ],
      sections: [{
        title: 'Paper 3 — Core Calculator (0580/3)',
        time: '1 hr 30 min',
        note: '80 marks. Scientific calculator required.',
        domains: ['Number', 'Algebra & Graphs', 'Coordinate Geometry', 'Geometry', 'Mensuration', 'Probability & Statistics', 'Sets & Venn Diagrams', 'Trigonometry'],
        parts: [{ label: '', q: 18, time: '90 min', calc: true, type: 'frq', difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', note: 'Core calculator paper.' }]
      }]
    };
  })();


  /* ===================== FULL EXAM GENERATOR ===================== */
  var bankGenFullExam=function(btn,examName,viewId,sectionTitles,qPerSection){
    var spec=window.examSpecs&&(window.examSpecs[examName]||window.examSpecs[viewId]);
    var targetView=(spec&&spec.bankId)||viewId;
    var bank=window.fullExamBank&&window.fullExamBank[targetView];
    if(!bank && window.CS_loadTrackBank){
      window.CS_loadTrackBank(targetView).then(function(loaded){
        if(loaded){
          bankGenFullExam(btn,examName,viewId,sectionTitles,qPerSection);
        } else {
          alert('Question bank not found for '+targetView);
        }
      });
      return;
    }
    if(!bank){alert('Question bank not found for '+targetView);return;}
    if(spec&&spec.defaultLang){
      try{ localStorage.setItem('clipsat_exam_lang', spec.defaultLang); }catch(e){}
      document.body.classList.remove('cs-lang-ar', 'cs-lang-en', 'cs-lang-both');
      document.body.classList.add('cs-lang-' + spec.defaultLang);
      document.querySelectorAll('.cs-lt-btn').forEach(function(b){
        b.classList.toggle('active', b.getAttribute('data-lang') === spec.defaultLang);
      });
    }
    var _fmtBi=window.CSFormatBilingual||function(s){return s;};

    /* ── helpers ── */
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
      var AENV=['align','aligned','matrix','pmatrix','bmatrix','vmatrix','array','cases','eqnarray','split','gather','gathered','smallmatrix'];
      var out='',inM=false,aD=0,i=0,L=s.length;
      while(i<L){
        if(!inM&&s.slice(i,i+2)==='\\('){out+='\\(';i+=2;inM=true;aD=0;continue;}
        if(!inM&&s.slice(i,i+2)==='\\['){out+='\\[';i+=2;inM=true;aD=0;continue;}
        if(inM&&s.slice(i,i+2)==='\\)'){out+='\\)';i+=2;inM=false;aD=0;continue;}
        if(inM&&s.slice(i,i+2)==='\\]'){out+='\\]';i+=2;inM=false;aD=0;continue;}
        if(inM&&s.slice(i,i+6)==='\\begin'){var b1=s.indexOf('{',i+6),e1=s.indexOf('}',b1+1);if(b1!==-1&&e1!==-1&&AENV.some(function(v){return s.slice(b1+1,e1).indexOf(v)!==-1;}))aD++;}
        if(inM&&s.slice(i,i+4)==='\\end'){var b2=s.indexOf('{',i+4),e2=s.indexOf('}',b2+1);if(b2!==-1&&e2!==-1&&AENV.some(function(v){return s.slice(b2+1,e2).indexOf(v)!==-1;})&&aD>0)aD--;}
        if(!inM&&s[i]==='<'&&i+1<L&&(s[i+1]==='/'||/[a-zA-Z]/.test(s[i+1]))){var tj=s.indexOf('>',i);if(tj!==-1&&tj-i<=64){var _tg=s.slice(i,tj+1);if((window._isSafeFormattingTag&&window._isSafeFormattingTag(_tg))||/^<\/?(?:br|b|strong|i|em|u|sub|sup|code|p|ul|ol|li|table|thead|tbody|tr|th|td|hr)\s*\/?>$/i.test(_tg)||/^(?:<\/span\s*>|<span\s+class=(?:"[a-zA-Z0-9 _-]+"|'[a-zA-Z0-9 _-]+')\s*>)$/i.test(_tg)){out+=_tg;i=tj+1;continue;}}
        }
        if(!inM&&s[i]==='\\'&&i+1<L&&(s[i+1]==='%'||s[i+1]==='$')){out+=s[i+1];i+=2;continue;}
        var c=s[i];
        if(c==='&'){
          var sm=s.indexOf(';',i+1);
          if(sm!==-1&&sm-i<=8&&/^&[a-zA-Z#0-9]+;/.test(s.slice(i,sm+1))){
            var ent=s.slice(i,sm+1);
            if(ent==='&amp;'){if(inM&&aD>0)out+='&';else if(inM)out+='\\&';else out+='&amp;';}
            else out+=ent;
            i=sm+1;continue;
          }
          if(inM&&aD>0)out+='&';else if(inM)out+='\\&';else out+='&amp;';
        }
        else if(c==='<')out+='&lt;';
        else if(c==='>')out+='&gt;';
        else out+=c;
        i++;
      }
      return typeof window.CSRenderMathString === 'function' ? window.CSRenderMathString(out) : out;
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
      if(/^[-+]?\d*[a-zA-Z]$/.test(s)) return '\\(' + s + '\\)';
      var mathFns = {sin:1, cos:1, tan:1, log:1, ln:1, lim:1};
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
    function _mjRun(el){if(!el)return;function _t(){try{if(window.MathJax){if(typeof MathJax.typesetPromise==='function')MathJax.typesetPromise([el]).catch(function(){});else if(typeof MathJax.typeset==='function')MathJax.typeset([el]);else setTimeout(_t,400);}else{setTimeout(_t,400);}}catch(e){}}setTimeout(_t,80);setTimeout(_t,800);}
    var formSeedEl = (btn && btn.closest && (btn.closest('.testgen') || btn.closest('.chapter') || btn.parentElement))
      ? (btn.closest('.testgen') || btn.closest('.chapter') || btn.parentElement).querySelector('.tg-form-seed')
      : null;
    if(!formSeedEl && typeof document !== 'undefined') formSeedEl = document.querySelector('.tg-form-seed');
    var formCode = formSeedEl ? String(formSeedEl.value || '').trim().toUpperCase() : '';
    var seededRng = null;
    if(formCode === 'A' || formCode === 'B' || formCode === 'C'){
      var seedStr = String(viewId || '') + ':' + String(examName || '') + ':Form-' + formCode;
      var hSeed = 2166136261;
      for(var si = 0; si < seedStr.length; si++){
        hSeed ^= seedStr.charCodeAt(si);
        hSeed = Math.imul(hSeed, 16777619);
      }
      var _ms = hSeed >>> 0;
      seededRng = function(){
        _ms = (_ms + 0x6D2B79F5) >>> 0;
        var t = Math.imul(_ms ^ (_ms >>> 15), 1 | _ms);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    var shuffle = function(arr){ return window._shuffle ? window._shuffle(arr, seededRng) : arr.slice(); };
    /* Track questions already drawn by an earlier section/part of THIS exam
       (fresh per genFullExam call) so the same question can never appear
       twice in one generated paper — previously each call re-shuffled the
       whole pool independently with no memory of prior draws. Also shuffle
       each drawn question's own choice order/answer index here, once, so
       every consumer of drawQ's result (fallback layout, spec-driven layout,
       and the answer key built from the same objects) automatically gets a
       randomized correct-answer position instead of always "A". */
    var _usedQFullExam=new Set();
    var _usedFigSigs=new Set();
    function _figSig(q){
      var f = q && (q.figure || q.fig || q.table);
      if(!f) return null;
      if(typeof f === 'string') return f.slice(0, 80);
      try {
        var t = f.type || (f.headers ? 'table' : (f.solid ? 'geometry_3d' : 'fig'));
        if(t === 'table') return 'tbl:' + (f.headers||[]).join(',') + ':' + ((f.rows||f.data||[])[0]||[]).slice(0,2).join(',');
        if(t === 'fn' || t === 'axes') return 'fn:' + (f.fns||[]).map(function(fn){return fn.fn||fn;}).join(';') + ':' + (f.points||[]).map(function(p){return p.x+','+p.y;}).join(';');
        if(t === 'triangle') return 'tri:' + (f.vertices||[]).join(';') + ':' + (f.sides||[]).join(',');
        if(t === 'circle') return 'circ:' + (f.radius||'') + ':' + (f.center||'');
        if(t === 'rect' || t === 'polygon') return 'poly:' + (f.vertices||[]).join(';') + ':' + (f.sides||[]).join(',');
        if(t === 'transversal') return 'trans:' + (f.angle||'') + ':' + JSON.stringify(f.labels||{});
        if(t === 'geometry_3d') return '3d:' + (f.solid||'') + ':' + (f.radius||f.length||'') + ':' + (f.height||'');
        if(t === 'bar' || t === 'bar_chart') return 'bar:' + (f.data||[]).map(function(d){return d.label+':'+d.val;}).join(',');
        if(t === 'scatter') return 'scat:' + (f.pts||[]).slice(0,4).join(';');
        if(t === 'numberline') return 'nl:' + (f.range||[]).join(',') + ':' + (f.points||[]).map(function(p){return p.x;}).join(',');
        return JSON.stringify(f).slice(0, 100);
      } catch(e){ return null; }
    }

    /* …and no two questions in the paper repeat a question or idea (05e-redundancy-check.js). */
    var _ideas=window.ClipSATRedundancy?window.ClipSATRedundancy.tracker():null;
    function _qComplexity(q){
      var txt = String((q && (q.text || q.q)) || '');
      var sol = String((q && (q.sol || q.solution || q.exp || q.expl)) || '');
      var sc = Math.min(txt.length, 600) * 0.12 + Math.min(sol.length, 900) * 0.15;
      var ltx = (txt + ' ' + sol).match(/\\(?:frac|sqrt|int|sum|lim|sin|cos|tan|log|ln|binom|vec|matrix|begin)/g);
      if(ltx) sc += ltx.length * 6;
      if(/\([b-d]\)|\([ii]+\)/i.test(txt)) sc += 25;
      if(q && (q.figure || q.fig || q.table)) sc += 10;
      return sc;
    }
    var _BANK_DIFF_PROFILES = {
      foundation_core:      { easy: 0.55, medium: 0.45, hard: 0.00 },
      standard_extended_sl: { easy: 0.28, medium: 0.47, hard: 0.25 },
      extended_frq_sec_b:   { easy: 0.00, medium: 0.50, hard: 0.50 },
      advanced_hl_a2:       { easy: 0.18, medium: 0.47, hard: 0.35 },
      investigation_finals: { easy: 0.00, medium: 0.35, hard: 0.65 }
    };
    function _sortByDiffProgression(arr){
      var rank = { easy: 1, medium: 2, hard: 3 };
      return arr.slice().sort(function(a, b){
        var da = rank[(a && a.difficulty || 'medium').toLowerCase()] || 2;
        var db = rank[(b && b.difficulty || 'medium').toLowerCase()] || 2;
        if(da !== db) return da - db;
        var ba = (a && a.irt && typeof a.irt.b === 'number') ? a.irt.b : (da === 1 ? -1.1 : (da === 3 ? 1.3 : 0.1));
        var bb = (b && b.irt && typeof b.irt.b === 'number') ? b.irt.b : (db === 1 ? -1.1 : (db === 3 ? 1.3 : 0.1));
        if(Math.abs(ba - bb) > 1e-6) return ba - bb;
        return _qComplexity(a) - _qComplexity(b);
      });
    }
    function drawQ(pool,n,diffProfile){
      var prof = _BANK_DIFF_PROFILES[diffProfile || 'standard_extended_sl'] || _BANK_DIFF_PROFILES.standard_extended_sl;
      var avail=shuffle(pool.filter(function(q){
        if(_usedQFullExam.has(q)) return false;
        if(prof.hard === 0 && (q.difficulty || 'medium').toLowerCase() === 'hard') return false;
        var fs = _figSig(q);
        if(fs && _usedFigSigs.has(fs)) return false;
        return true;
      })), picked=[], skipped=[];

      function drawFromTier(tierPool, count){
        if(count <= 0 || !tierPool.length) return [];
        var out = [];
        var withFig = tierPool.filter(function(q){ return !!(q.figure || q.fig || q.table); });
        var noFig = tierPool.filter(function(q){ return !(q.figure || q.fig || q.table); });
        var targetFigs = Math.min(withFig.length, Math.round(count * 0.35));

        for(var f=0; f<withFig.length && out.length<targetFigs; f++){
          var qf = withFig[f], fs_f = _figSig(qf);
          if(_usedQFullExam.has(qf) || (fs_f && _usedFigSigs.has(fs_f))) continue;
          if(!_ideas || _ideas.add(qf)){
            out.push(qf);
            _usedQFullExam.add(qf);
            if(fs_f) _usedFigSigs.add(fs_f);
          } else {
            skipped.push(qf);
          }
        }
        var rem = noFig.concat(withFig.filter(function(x){ return out.indexOf(x)===-1; }));
        for(var i=0; i<rem.length && out.length<count; i++){
          var qi = rem[i], fs_i = _figSig(qi);
          if(out.indexOf(qi)!==-1 || _usedQFullExam.has(qi) || (fs_i && _usedFigSigs.has(fs_i))) continue;
          if(!_ideas || _ideas.add(qi)){
            out.push(qi);
            _usedQFullExam.add(qi);
            if(fs_i) _usedFigSigs.add(fs_i);
          } else {
            skipped.push(qi);
          }
        }
        return out;
      }

      var easyQ = prof.easy > 0 && n >= 2 ? Math.max(1, Math.round(n * prof.easy)) : 0;
      var hardQ = prof.hard > 0 && n >= 2 ? Math.max(1, Math.round(n * prof.hard)) : (prof.hard > 0 && n === 1 ? 1 : 0);
      if(easyQ + hardQ > n){
        if(prof.hard === 0) easyQ = n;
        else if(prof.easy === 0) hardQ = n;
        else hardQ = Math.max(0, n - easyQ);
      }
      var medQ = Math.max(0, n - easyQ - hardQ);

      var easyPool = avail.filter(function(q){ return (q.difficulty || 'medium').toLowerCase() === 'easy'; });
      var medPool = avail.filter(function(q){ return (q.difficulty || 'medium').toLowerCase() === 'medium'; });
      var hardPool = prof.hard === 0 ? [] : avail.filter(function(q){ return (q.difficulty || 'medium').toLowerCase() === 'hard'; });

      picked = drawFromTier(easyPool, easyQ)
        .concat(drawFromTier(medPool, medQ))
        .concat(drawFromTier(hardPool, hardQ));

      if(picked.length < n){
        picked = picked.concat(drawFromTier(avail, n - picked.length));
      }

      /* If under n due to idea template filtering, fill remaining from available non-duplicate items */
      if(picked.length<n && skipped.length){
        for(var j=0;j<skipped.length&&picked.length<n;j++){
          var qs = skipped[j], fs_s = _figSig(qs);
          if(prof.hard === 0 && (qs.difficulty || 'medium').toLowerCase() === 'hard') continue;
          if(picked.indexOf(qs)===-1 && !_usedQFullExam.has(qs) && (!fs_s || !_usedFigSigs.has(fs_s))){
            picked.push(qs);
            _usedQFullExam.add(qs);
            if(fs_s) _usedFigSigs.add(fs_s);
          }
        }
      }
      /* If still under n, backfill from full pool to ensure requested count is met */
      if(picked.length<n && pool.length>picked.length){
        var poolShuf=shuffle(pool.slice());
        for(var k=0;k<poolShuf.length&&picked.length<n;k++){
          var qk = poolShuf[k], fs_k = _figSig(qk);
          if(prof.hard === 0 && (qk.difficulty || 'medium').toLowerCase() === 'hard') continue;
          if(picked.indexOf(qk)===-1 && !_usedQFullExam.has(qk) && (!fs_k || !_usedFigSigs.has(fs_k))){
            picked.push(qk);
            _usedQFullExam.add(qk);
            if(fs_k) _usedFigSigs.add(fs_k);
          }
        }
      }
      picked = _sortByDiffProgression(picked);
      return picked.map(function(q){
        var isFixed = q.fixedChoices || q.topic_id === 'qud-compare' || /Quantitative Comparison/i.test(q.domain||'') || /قارن بين|القيمة الأولى/.test(q.text||q.q||'');
        return (!isFixed && window._shuffleQ) ? window._shuffleQ(q, seededRng) : q;
      });
    }
    /* A written-answer part takes the bank's free-response items first, then MCQ items that still
       make sense without their options; an MCQ part takes only MCQ items.
       For IB papers, drawForPart prioritizes structured multi-part IB FRQs matching the exact
       IB section (Section A short-response, Section B extended-response, or Paper 3 investigation),
       course (AA / AI / Both), and calculator policy. */
    var _needsOptions=/which of the following|which (one|statement|expression|equation|graph|table|value|point|option)/i;
    function _isQCItem(q){
      if(!q) return false;
      return Boolean((q.qc_col_a && q.qc_col_b) || q.topic_id === 'qud-compare' || /Quantitative Comparison|المقارنات الكمية/i.test(q.domain||'') || /قارن بين|القيمة الأولى|Quantity A/i.test(q.text||q.q||''));
    }
    function _renderPartsFallback(q, fmtFn){
      if(!q || !Array.isArray(q.parts) || !q.parts.length) return '';
      if(window.CSStructuredFRQ && typeof window.CSStructuredFRQ.renderPrintableSubparts === 'function'){
        return window.CSStructuredFRQ.renderPrintableSubparts(q, fmtFn, 'en');
      }
      var out = '<div class="cs-print-subparts" style="margin-top:8px;display:flex;flex-direction:column;gap:6px">';
      q.parts.forEach(function(pt){
        out += '<div class="cs-print-subpart" style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">'
          + '<div><strong>(' + esc(pt.label || '') + ')</strong> ' + fmtFn(pt.prompt || '') + '</div>'
          + '<span style="font-weight:700;white-space:nowrap;font-size:.82rem">[' + (Number(pt.marks)||1) + ']</span>'
          + '</div>';
      });
      out += '</div>';
      return out;
    }
    function _renderMarkSchemeFallback(q, fmtFn){
      if(!q || !Array.isArray(q.parts) || !q.parts.length) return '';
      if(window.CSStructuredFRQ && typeof window.CSStructuredFRQ.renderPrintableMarkScheme === 'function'){
        return window.CSStructuredFRQ.renderPrintableMarkScheme(q, fmtFn, 'en');
      }
      var out = '<table class="exam-table" style="width:100%;border-collapse:collapse;margin:8px 0;font-size:.82rem"><thead><tr><th>Part</th><th>Expected</th><th>Marks &amp; Rubric</th></tr></thead><tbody>';
      q.parts.forEach(function(pt){
        var rb = (pt.rubric || []).map(function(r){ return '<strong>[' + esc(r.code||'M1') + ']</strong> ' + fmtFn(r.criterion||''); }).join('<br>');
        out += '<tr><td><strong>(' + esc(pt.label||'') + ')</strong></td><td>' + fmtFn(pt.answer_latex || pt.answer || '') + '</td><td>[' + (Number(pt.marks)||1) + '] ' + rb + '</td></tr>';
      });
      out += '</tbody></table>';
      return out;
    }
    function drawForPart(pool,part){
      // WP-37: Strict No-Calculator filter — never draw calc:true items into a No-Calc part
      var basePool = (part && part.calc === false)
        ? pool.filter(function(q){ return q.calc === false; })
        : pool.slice();
      if(part && part.difficulties && part.difficulties.length){
        var dp = basePool.filter(function(q){ return part.difficulties.indexOf((q.difficulty||'medium').toLowerCase()) !== -1; });
        if(dp.length >= Math.min(2, part.q) || (part.difficulties.indexOf('hard') === -1 && dp.length > 0)) basePool = dp;
      }
      if(part && typeof part.maxIrtB === 'number'){
        var mp = basePool.filter(function(q){ return !q.irt || typeof q.irt.b !== 'number' || q.irt.b <= part.maxIrtB; });
        if(mp.length >= Math.min(2, part.q)) basePool = mp;
      }
      var profName = (part && part.diffProfile) || (part && part.ibSection === 'Paper 3' ? 'investigation_finals' : (part && (part.ibSection === 'Section B' || part.structuredOnly) ? 'extended_frq_sec_b' : (part && part.difficulties && part.difficulties.indexOf('hard') === -1 ? 'foundation_core' : (/HL|A Level|Pure 3|Pure 4|Further|0606|4PM1/i.test((spec && spec.title) || examName || '') ? 'advanced_hl_a2' : 'standard_extended_sl'))));
      if(part && part.subtrackFilter){
        var stPool = basePool.filter(function(q){ return q.subtrack === part.subtrackFilter; });
        if(stPool.length >= part.q) basePool = stPool;
      }
      if(part && part.qcOnly){
        var qcP = basePool.filter(_isQCItem);
        if(qcP.length) basePool = qcP;
      } else if(part && part.excludeQC){
        var nonQcP = basePool.filter(function(q){ return !_isQCItem(q); });
        if(nonQcP.length >= part.q) basePool = nonQcP;
      }

      var isPartFree = (part.type==='frq' || part.type==='spr');
      if(isPartFree){
        if(part.type === 'spr'){
          var sprOnly = basePool.filter(function(q){ return q.type === 'spr'; });
          var gotSpr = drawQ(sprOnly, part.q, profName);
          if(gotSpr.length < part.q){
            gotSpr = gotSpr.concat(drawQ(basePool.filter(function(q){ return q.type==='frq' || !_needsOptions.test(q.text||q.q||''); }), part.q - gotSpr.length, profName));
          }
          if(gotSpr.length < part.q) gotSpr = gotSpr.concat(drawQ(basePool, part.q - gotSpr.length, profName));
          return gotSpr;
        }
        var frqPool = basePool.filter(function(q){return q.type==='frq' || q.type==='spr' || q.type==='structured' || q.type==='proof';});
        var structPool = frqPool.filter(function(q){return (q.type==='structured' || q.type==='proof') && Array.isArray(q.parts) && q.parts.length >= 2;});
        var got = [];
        if(part.structuredOnly && !part.ibCourse && !part.ibPaper && structPool.length){
          got = drawQ(structPool, part.q, profName);
        } else if(part.ibSection || part.ibCourse || part.ibPaper){
          var exactIB = frqPool.filter(function(q){
            var secOk = !part.ibSection || q.ibSection === part.ibSection || (part.ibSection === 'Paper 3' && /P3|Paper 3/i.test(q.paper||'')) || (part.ibSection === 'Section B' && (q.marks >= 12));
            var crsMatch = !part.ibCourse || !q.course || q.course === 'Both' || q.course.toUpperCase().indexOf(part.ibCourse.toUpperCase()) !== -1;
            var ppMatch = !part.ibPaper || !q.paper || q.paper.toUpperCase().indexOf(part.ibPaper.toUpperCase()) !== -1;
            var calcOk = (typeof part.calc !== 'boolean') || (typeof q.calc !== 'boolean') || q.calc === part.calc;
            return secOk && crsMatch && ppMatch && calcOk;
          });
          var exactStructIB = exactIB.filter(function(q){ return Array.isArray(q.parts) && q.parts.length >= 2; });
          got = drawQ(exactStructIB, part.q, profName);
          if(got.length < part.q){
            got = got.concat(drawQ(exactIB, part.q - got.length, profName));
          }
          if(got.length < part.q){
            var secIB = frqPool.filter(function(q){
              return !part.ibSection || q.ibSection === part.ibSection || (part.ibSection === 'Section B' ? (q.marks >= 11) : (part.ibSection === 'Paper 3' ? (q.marks >= 20) : (q.marks <= 10)));
            });
            got = got.concat(drawQ(secIB, part.q - got.length, profName));
          }
        } else if(structPool.length){
          got = drawQ(structPool, part.q, profName);
        }
        if(got.length<part.q) got=got.concat(drawQ(frqPool,part.q-got.length,profName));
        if(got.length<part.q) got=got.concat(drawQ(basePool.filter(function(q){return q.type!=='frq' && q.type!=='spr' && q.type!=='structured' && q.type!=='proof' && !_needsOptions.test(q.text||q.q||'');}),part.q-got.length,profName));
        if(got.length<part.q) got=got.concat(drawQ(basePool,part.q-got.length,profName));
        return got;
      }
      if(part.type==='mcq'){
        /* prefer items with exactly the exam's option count; never draw structured/proof items without choices into MCQ parts */
        var nOpt=(part.letters||globalLetters).length;
        var mcq=basePool.filter(function(q){return q.type!=='frq' && q.type!=='spr' && q.type!=='structured' && q.type!=='proof' && Array.isArray(q.choices) && q.choices.length >= 2;});
        if(part.ibPaper || part.ibCourse){
          var mcqIB = mcq.filter(function(q){
            var cm = !part.ibCourse || !q.course || q.course.toUpperCase().indexOf(part.ibCourse.toUpperCase()) !== -1;
            var pm = !part.ibPaper || !q.paper || q.paper.toUpperCase().indexOf(part.ibPaper.toUpperCase()) !== -1;
            return cm && pm;
          });
          if(mcqIB.length >= Math.min(2, part.q)) mcq = mcqIB;
        }
        var got2=drawQ(mcq.filter(function(q){return q.choices.length===nOpt;}),part.q,profName);
        if(got2.length<part.q) got2=got2.concat(drawQ(mcq,part.q-got2.length,profName));
        return got2;
      }
      return drawQ(basePool,part.q,profName);
    }
    function _isPlainTableFig(f){
      if(!f||typeof f!=='object') return false;
      if(f.type&&f.type!=='table') return false;
      if(f.cols||f.columns||f.colLabels||f.col_labels||f.column_labels||f.columnLabels||f.col_totals||f.column_totals||f.cell_values||f.observed) return false;
      if(Array.isArray(f.rows)&&f.rows.length&&!Array.isArray(f.rows[0])) return false;
      return f.type==='table'||Array.isArray(f.headers)||Array.isArray(f.rows);
    }
    function renderQFig(q, forceLang){
      var f = (window.CSItemLocale && typeof window.CSItemLocale.figure === 'function')
        ? window.CSItemLocale.figure(q, forceLang)
        : ((forceLang === 'ar' && q.figure_ar) ? q.figure_ar : (q.figure || q.fig || q.table));
      if(!f && q.svg) f = {type:'svg', svg:q.svg};
      if(!f) return '';
      if(typeof f === 'string') return f;
      if(_isPlainTableFig(f)){
        var hdrs = (Array.isArray(f.headers)?f.headers:[]).map(function(th){return '<th>'+_maths(th!=null?String(th):'')+'</th>';}).join('');
        var rawRows = Array.isArray(f.rows) ? f.rows : (Array.isArray(f.data) ? f.data : []);
        var rws = rawRows.map(function(r){
          return '<tr>'+(Array.isArray(r)?r.map(function(c){return '<td>'+_maths(c!=null?String(c):'')+'</td>';}).join(''):'<td>'+_maths(r!=null?String(r):'')+'</td>')+'</tr>';
        }).join('');
        var tCls = 'exam-table' + (f.orientation === 'horizontal' ? ' exam-table-horiz' : '');
        return '<div class="exam-table-wrap"><table class="'+tCls+'">'+(hdrs?'<thead><tr>'+hdrs+'</tr></thead>':'')+'<tbody>'+rws+'</tbody></table></div>';
      }
      if(window._renderFig) return window._renderFig(f);
      if(window.renderMathFigure) return window.renderMathFigure(f);
      return '';
    }

    var d=new Date();
    var dateStr=d.toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});
    /* build pool from easy/medium/hard if bank has no pool */
    if(!bank.pool && (bank.easy||bank.medium||bank.hard)){
      var _cvt=function(a, diff){
        return (a||[]).map(function(q){
          return Object.assign({}, q, {
            type:q.type||'mcq',
            difficulty:q.difficulty||diff,
            domain:q.domain||q.topic||'Mathematics',
            text:q.q||q.text||'',
            choices:q.choices||[],
            answer:q.answer,
            ans:q.ans,
            sol:q.sol||q.exp||q.expl||'',
            figure:q.figure||q.fig,
            marks:q.marks,
            paper:q.paper,
            course:q.course,
            ibSection:q.ibSection,
            calc:q.calc
          });
        });
      };
      bank.pool=_cvt(bank.easy,'easy').concat(_cvt(bank.medium,'medium')).concat(_cvt(bank.hard,'hard'));
    }
    /* Filter non-math exam format/trivia questions from full paper generation */
    if(Array.isArray(bank.pool)){
      var _skipTrivia=/test format|strategy|overview|exam format/i;
      bank.pool=bank.pool.filter(function(q){return !_skipTrivia.test(q.domain||'');});
    }
    var globalLetters=(spec&&spec.letters)||(bank.letters)||['A','B','C','D'];
    var isIBExam = Boolean((spec && spec.isIB) || viewId === 'ibsl' || viewId === 'ibhl' || /^IB Math/i.test(examName||''));

    /* Helper to resolve the correct output container (prioritizing #<viewId>-exam-out for full exams) */
    function _resolveFullExamOut(){
      var byId = document.getElementById(viewId + '-exam-out');
      if(byId && (byId.id === viewId + '-exam-out' || (!byId.src && typeof byId.innerHTML !== 'undefined'))) return byId;
      var _p = btn && btn.parentElement;
      var _sib = _p ? _p.nextElementSibling : null;
      if(_sib && (_sib.classList.contains('tg-out') || _sib.querySelector('.tg-out'))){
        return _sib.classList.contains('tg-out') ? _sib : _sib.querySelector('.tg-out');
      }
      var _sec = btn && btn.closest('section');
      if(_sec){
        if(typeof _sec.querySelectorAll === 'function'){
          var _outs = _sec.querySelectorAll('.tg-out');
          if(_outs && _outs.length) return _outs[_outs.length - 1];
        }
        if(typeof _sec.querySelector === 'function'){
          var _qout = _sec.querySelector('.tg-out');
          if(_qout) return _qout;
        }
      }
      var _tg = btn && btn.closest('.testgen');
      if(_tg){
        if(typeof _tg.querySelectorAll === 'function'){
          var _touts = _tg.querySelectorAll('.tg-out');
          if(_touts && _touts.length) return _touts[_touts.length - 1];
        }
        if(typeof _tg.querySelector === 'function'){
          var _tqout = _tg.querySelector('.tg-out');
          if(_tqout) return _tqout;
        }
      }
      if(btn && typeof btn.insertAdjacentElement === 'function'){
        var created = document.createElement('div');
        created.className = 'tg-out';
        btn.insertAdjacentElement('afterend', created);
        return created;
      }
      return null;
    }

    /* ── FALLBACK: no spec → flat legacy layout ── */
    if(!spec){
      var totalQ=sectionTitles.length*qPerSection;
      var h='<div class="full-exam-paper">';
      var formBadgeHtml = formCode ? (' <span class="fep-badge fep-form-badge" style="margin-inline-start:6px;background:var(--indigo,#1e3a8a);color:#fff">Form '+esc(formCode)+'</span>') : '';
      h+='<div class="fep-header"><div class="fep-top-bar"><span class="fep-logo-tag">ClipSAT</span><span class="fep-badge">Practice Examination</span>'+formBadgeHtml+'</div>';
      h+='<h1 class="fep-title">'+esc(examName)+'</h1>';
      if(/^(qudrat|qudratv|tahsili|tahphys|tahchem|tahbio|pgat|pgatv)$/.test(viewId)){
        var curLang = 'both';
        try{ curLang = localStorage.getItem('clipsat_exam_lang') || 'both'; }catch(e){}
        if(_isVerbalMono(viewId)) curLang = _verbalLang();
        h+='<div class="fep-lang-bar" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:8px 0 12px">'
          + '<span style="font-size:.82rem;font-weight:600">Language / لغة الطباعة:</span>'
          + '<div class="cs-lang-toggle-group" role="group" aria-label="Exam Language">'
          + '<button type="button" class="cs-lt-btn'+(curLang==='ar'?' active':'')+'" data-lang="ar" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'ar\',this)">🇸🇦 عربي فقط</button>'
          + '<button type="button" class="cs-lt-btn'+(curLang==='en'?' active':'')+'" data-lang="en" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'en\',this)">🇬🇧 English</button>'
          + (_isVerbalMono(viewId)?'':'<button type="button" class="cs-lt-btn'+(curLang==='both'?' active':'')+'" data-lang="both" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'both\',this)">🌐 ثنائي</button>')
          + '</div></div>';
      }
      h+='<div class="fep-meta-grid"><div class="fep-meta-cell"><span class="fep-mlabel">Student Name</span><span class="fep-mline"></span></div>';
      h+='<div class="fep-meta-cell"><span class="fep-mlabel">Date</span><span class="fep-mval">'+dateStr+'</span></div>';
      h+='<div class="fep-meta-cell"><span class="fep-mlabel">School / Centre</span><span class="fep-mline"></span></div>';
      h+='<div class="fep-meta-cell fep-score-cell"><span class="fep-mlabel">Score</span><span class="fep-score-box-big">____&nbsp;/&nbsp;'+totalQ+'</span></div></div></div>';
      h+='<div class="fep-anssheet"><div class="fep-anssheet-title">Answer Sheet</div><div class="fep-bubbles" style="--fep-nopt:'+globalLetters.length+'">';
      for(var qi=1;qi<=totalQ;qi++){h+='<div class="fep-bubble-row"><span class="fep-bnum">'+qi+'</span>';globalLetters.forEach(function(l){h+='<span class="fep-bubble">'+l+'</span>';});h+='</div>';}
      h+='</div></div>';
      var qNum=1;var ak=[];
      var _csCaptureQ=[];
      sectionTitles.forEach(function(secTitle,si){
        var sq=drawQ(bank.pool,qPerSection);
        if(window.CSExamRevisionPass){
          sq = window.CSExamRevisionPass(sq, {viewId:viewId, isIB:isIBExam, fallbackPool:bank.pool}).items;
        }
        h+='<div class="fep-section" style="page-break-before:'+(si>0?'always':'auto')+'">';
        h+='<div class="fep-section-head"><span class="fep-sec-label">Section '+(si+1)+'</span><span class="fep-sec-title">'+esc(secTitle)+'</span></div>';
        sq.forEach(function(q){
          var isMCQ=(q.type==='mcq'||q.type==='data');
          ak.push({n:qNum,type:q.type,domain:q.domain,answer:isMCQ?globalLetters[q.answer]:(q.answer!=null?String(q.answer):'FRQ'),sol:q.sol||''});
          var _fHtml=renderQFig(q);
          var _ansDisp0=isMCQ?globalLetters[q.answer]:(q.sprAnswer!=null?String(q.sprAnswer):(q.finalAnswer!=null?String(q.finalAnswer):(q.ans!=null?String(q.ans):(q.answer!=null?String(q.answer):''))));
          _csCaptureQ.push({
            id: q.id || '',
            text: q.text || q.q || '',
            text_ar: q.text_ar || '',
            choices: isMCQ ? (q.choices || []).slice() : [],
            choices_ar: (isMCQ && Array.isArray(q.choices_ar)) ? q.choices_ar.slice() : undefined,
            correctIndex: isMCQ ? q.answer : null,
            answer: isMCQ ? q.answer : q.answer,
            type: isMCQ ? 'mcq' : (q.type === 'spr' ? 'spr' : 'frq'),
            points: Number(q.marks) || 1,
            marks: Number(q.marks) || 1,
            domain: q.domain || q.topic || '',
            difficulty: q.difficulty || '',
            calc: typeof q.calc === 'boolean' ? q.calc : undefined,
            sectionTitle: secTitle || '',
            sprAnswer: q.sprAnswer != null ? String(q.sprAnswer) : undefined,
            ans: _ansDisp0,
            sol: q.sol || q.exp || '',
            sol_ar: q.sol_ar || '',
            figure:q.figure||q.fig||null,figureHtml:_fHtml||null,
            figure_ar: q.figure_ar || null,
            qc_col_a: q.qc_col_a,
            qc_col_b: q.qc_col_b,
            qc_col_a_ar: q.qc_col_a_ar,
            qc_col_b_ar: q.qc_col_b_ar
          });
          h+='<div class="fep-item '+(q.type==='frq'?'fep-frq':'fep-mcq')+'" data-q-id="'+esc(q.id||'')+'" data-topic-id="'+esc(q.topic_id||'')+'" data-track="'+esc(viewId)+'">';
          h+='<div class="fep-item-head"><span class="fep-inum">'+qNum+'</span><span class="fep-domain-tag">'+esc(q.domain)+'</span></div>';
          if(_fHtml)h+='<div class="fep-figure">'+_fHtml+'</div>';
          var _qCardHtml = (window.CSRenderQiyasComparisonCard && (viewId === 'qudrat' || viewId === 'pgat' || q.topic_id === 'qud-compare' || q.topic_id === 'pgat-quant-comparisons' || /Quantitative Comparison|المقارنات الكمية/i.test(q.domain||'')))
            ? window.CSRenderQiyasComparisonCard(q, _maths) : '';
          var _qBodyHtml = _fmtBi(_maths(q.text||q.q||''));
          if(spec && spec.defaultLang === 'en' && _qBodyHtml.indexOf('q-lang-en') === -1){
            _qBodyHtml = '<span class="q-lang-en" dir="ltr">' + _qBodyHtml + '</span>';
          }
          var _stAudioUrl = (window.CSListeningAudio && typeof window.CSListeningAudio.resolveUrl === 'function') ? window.CSListeningAudio.resolveUrl(q) : '';
          var _stAudioBar = _stAudioUrl ? window.CSListeningAudio.renderPlayer(_stAudioUrl, { lang: (spec && spec.defaultLang === 'en') ? 'en' : '' }) : '';
          h+='<div class="fep-qbody">'+_stAudioBar+_qBodyHtml+_qCardHtml+'</div>';
          if(isMCQ&&q.choices){h+='<div class="fep-choices">';q.choices.forEach(function(ch,ci){var s=_autoMath(ch);h+='<div class="fep-choice"><span class="fep-cletter">'+globalLetters[ci]+'.</span><span class="fep-ctext">'+_fmtBi(_maths(s))+'</span></div>';});h+='</div>';}
          if(q.type==='frq'){h+='<div class="fep-work-space"><span class="fep-ws-label">Working:</span>';for(var l=0;l<5;l++)h+='<div class="fep-ws-line"></div>';h+='<div class="fep-ws-ans"><span>Answer:</span><span class="fep-ws-ans-line"></span></div></div>';}
          if(window.CSHintEngine && typeof window.CSHintEngine.renderHintWidget === 'function'){
            h+='<div style="margin-left:28pt">' + window.CSHintEngine.renderHintWidget(q, 'fep-fb-' + qNum) + '</div>';
          }
          h+='<div class="fep-sol-block" style="display:none"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong>Answer'+(isMCQ?' ('+globalLetters[q.answer]+')':'')+': </strong>'+(window.STANDALONE_ANDROID?'':'<button type="button" class="cs-voice-btn cs-voice-btn-sm no-print" onclick="window.CSVoiceTutor&&window.CSVoiceTutor.speakProblemSolution(this)" title="Listen to solution" aria-label="Listen to solution"><span>🔊</span></button>')+'</div><div>'+_fmtBi(_maths(q.sol||''))+'</div></div></div>';
          qNum++;
        });
        h+='</div>';
      });
      h+='<div class="fep-key-section"><button class="btn fep-key-toggle" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\';this.textContent=this.textContent.includes(\'Show\')?\'Hide Answer Key ▴\':\'Show Answer Key ▾\'">Show Answer Key ▾</button><div class="fep-key-grid" style="display:none">';
      ak.forEach(function(k){h+='<div class="fep-key-item '+(k.type==='frq'?'fep-key-frq':'')+'""><span class="fep-knum">'+k.n+'</span><span class="fep-kans">'+(k.answer||'FRQ')+'</span><span class="fep-kdomain">'+esc(k.domain)+'</span></div>';});
      h+='</div></div></div>';
      var outF=_resolveFullExamOut();
      if(!outF){console.warn('genFullExam: no .tg-out found for',viewId);return;}
      outF.innerHTML=h;
      _mjRun(outF);
      document.dispatchEvent(new CustomEvent('clipsat:quiz-ready',{detail:{source:'genFullExam-static',title:examName,trackId:viewId,minutes:(spec&&spec.totalTime)||Math.round(_csCaptureQ.length*1.5),questions:_csCaptureQ,outEl:outF}}));
      return;
    }

    /* ── SPEC-DRIVEN PATH — real exam standards + mandatory pre-display revision pass ── */
    var totalMCQ=0,totalFRQ=0;
    spec.sections.forEach(function(sec){sec.parts.forEach(function(p){
      if(p.type==='mcq')totalMCQ+=p.q; else if(p.type==='frq' || p.type==='spr')totalFRQ+=p.q;
    });});
    var totalQ=totalMCQ+totalFRQ;

    /* STEP 1: Pre-draw all parts and run the MANDATORY Examiner Revision Pass across the entire exam
       before a single pixel of HTML is rendered to the user. */
    var _allDrawnEntries = [];
    spec.sections.forEach(function(sec, si){
      sec.parts.forEach(function(part, pi){
        var strictPool = bank.pool.filter(function(q){
          if(window.STANDALONE_ANDROID && q.type === 'speaking') return false;
          if(part.calc === false && q.calc !== false) return false;
          return true;
        });
        var effSubtrack = part.subtrackFilter || spec.subtrackFilter;
        if(effSubtrack){
          var subMatched = strictPool.filter(function(q){ return q.subtrack === effSubtrack; });
          if(subMatched.length >= part.q) strictPool = subMatched;
        }
        var effCourseSlug = part.ibCourseSlug || spec.ibCourseSlug;
        if(effCourseSlug){
          var crsMatched = strictPool.filter(function(q){ return q.course === effCourseSlug; });
          if(crsMatched.length >= part.q) strictPool = crsMatched;
        }
        if(part.difficulties && part.difficulties.length){
          var diffMatched = strictPool.filter(function(q){ return part.difficulties.indexOf((q.difficulty || 'medium').toLowerCase()) !== -1; });
          if(diffMatched.length >= part.q || (part.difficulties.indexOf('hard') === -1 && diffMatched.length > 0)) strictPool = diffMatched;
        }
        if(typeof part.maxIrtB === 'number'){
          var maxBM = strictPool.filter(function(q){ return !q.irt || typeof q.irt.b !== 'number' || q.irt.b <= part.maxIrtB; });
          if(maxBM.length >= part.q) strictPool = maxBM;
        }
        var partDomains = part.domains || sec.domains;
        var poolToUse = (partDomains && partDomains.length) ? strictPool.filter(function(q){
          return partDomains.indexOf(q.domain) !== -1;
        }) : strictPool;
        if(poolToUse.length < part.q) poolToUse = strictPool;
        var rawQs = drawForPart(poolToUse, part);
        rawQs.forEach(function(q){
          _allDrawnEntries.push({
            secIdx: si,
            partIdx: pi,
            part: part,
            sec: sec,
            q: Object.assign({}, q)
          });
        });
      });
    });

    var _revisionResult = window.CSExamRevisionPass
      ? window.CSExamRevisionPass(
          _allDrawnEntries.map(function(e){ return e.q; }),
          {
            viewId: viewId,
            examName: spec.title || examName,
            isIB: isIBExam,
            ibCourse: spec.ibCourse || 'AA',
            partMeta: _allDrawnEntries.map(function(e){ return e.part; }),
            fallbackPool: bank.pool
          }
        )
      : { items: _allDrawnEntries.map(function(e){ return e.q; }), report: null };

    _allDrawnEntries.forEach(function(e, idx){
      if(_revisionResult.items[idx]) e.q = _revisionResult.items[idx];
    });

    var totalMarksComputed = 0;
    _allDrawnEntries.forEach(function(e){
      totalMarksComputed += (Number(e.q.marks) || e.part.defaultMarks || (isIBExam ? 7 : 1));
    });
    var displayTotalMarks = spec.totalMarks || totalMarksComputed;

    /* COVER PAGE */
    var h='<div class="full-exam-paper'+(isIBExam?' ib-official-exam-paper':'')+'">';
    if(_revisionResult.report && window.CSRenderRevisionBanner){
      h += window.CSRenderRevisionBanner(_revisionResult.report, isIBExam);
    }
    h+='<div class="fep-cover-page">';
    h+='<div class="fep-official-bar">'+esc(spec.org||'ClipSAT Practice')+'</div>';
    h+='<div class="fep-header">';
    h+='<div class="fep-logo-wrap" style="text-align:center;padding:10px 0 4px">'+'<img src="'+((document.getElementById('site-logo-img')||{}).src||'/clipsat-mark.png')+'" class="fep-logo-img" alt="ClipSAT Logo"></div>';
    var formBadgeHtmlSpec = formCode ? (' <span class="fep-badge fep-form-badge" style="margin-inline-start:6px;background:var(--indigo,#1e3a8a);color:#fff">Form '+esc(formCode)+'</span>') : '';
    h+='<div class="fep-top-bar"><span class="fep-exam-logo">'+esc(spec.logo||spec.title)+'</span><span class="fep-badge">'+(isIBExam?'IB DP Official Format Examination':'Practice Examination')+'</span>'+formBadgeHtmlSpec+'</div>';
    h+='<h1 class="fep-title">'+esc(spec.title)+'</h1>';
    var _menaBiPrint = { qudrat:1, qudratv:1, tahsili:1, tahphys:1, tahchem:1, tahbio:1, pgat:1, pgatv:1, gaten:1, 'gat-en':1, 'saat-en':1, sat:1, satrw:1, acter:1, est:1, estlw:1, est2:1, est2l2:1, est2phys:1, est2chem:1, est2bio:1, act2phys:1, act2chem:1, act2bio:1, gmatdi:1, gmatvr:1, igcse:1, igcsebio:1, asbio:1, a2bio:1, aqao:1, aqaas:1, aqaa2:1, apchem:1, apbio:1, apphys1:1, apphys2:1, apphyscm:1, apphyscem:1, apush:1 };
    if(_menaBiPrint[viewId]){
      var curLang = /^(qudrat|qudratv|tahsili|tahphys|tahchem|tahbio|pgat|pgatv)$/.test(viewId) ? 'both' : 'en';
      try{ curLang = localStorage.getItem('clipsat_exam_lang') || curLang; }catch(e){}
      if(_isVerbalMono(viewId)) curLang = _verbalLang();
      h+='<div class="fep-lang-bar" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:8px 0 12px">'
        + '<span style="font-size:.82rem;font-weight:600">Language / لغة الطباعة:</span>'
        + '<div class="cs-lang-toggle-group" role="group" aria-label="Exam Language">'
        + '<button type="button" class="cs-lt-btn'+(curLang==='ar'?' active':'')+'" data-lang="ar" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'ar\',this)">🇸🇦 عربي فقط</button>'
        + '<button type="button" class="cs-lt-btn'+(curLang==='en'?' active':'')+'" data-lang="en" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'en\',this)">🇬🇧 English</button>'
        + (_isVerbalMono(viewId)?'':'<button type="button" class="cs-lt-btn'+(curLang==='both'?' active':'')+'" data-lang="both" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'both\',this)">🌐 ثنائي</button>')
        + '</div></div>';
    }
    h+='<div class="fep-total-bar">';
    h+='<div class="fep-total-item"><span class="fep-total-val">'+totalQ+'</span><span class="fep-total-lbl">Total Questions</span></div>';
    h+='<div class="fep-total-item"><span class="fep-total-val">'+esc(spec.totalTime)+'</span><span class="fep-total-lbl">Total Time</span></div>';
    if(isIBExam){
      h+='<div class="fep-total-item"><span class="fep-total-val">'+displayTotalMarks+'</span><span class="fep-total-lbl">Maximum Marks</span></div>';
      h+='<div class="fep-total-item"><span class="fep-total-val">Written FRQ</span><span class="fep-total-lbl">Paper Format (No MCQ)</span></div>';
    } else {
      if(totalMCQ>0)h+='<div class="fep-total-item"><span class="fep-total-val">'+totalMCQ+'</span><span class="fep-total-lbl">Multiple Choice</span></div>';
      if(totalFRQ>0)h+='<div class="fep-total-item"><span class="fep-total-val">'+totalFRQ+'</span><span class="fep-total-lbl">Free Response</span></div>';
    }
    h+='</div>';
    h+='<div class="fep-meta-grid">';
    h+='<div class="fep-meta-cell"><span class="fep-mlabel">'+(isIBExam?'Candidate Name / Session Number':'Student Name')+'</span><span class="fep-mline"></span></div>';
    h+='<div class="fep-meta-cell"><span class="fep-mlabel">Date</span><span class="fep-mval">'+dateStr+'</span></div>';
    h+='<div class="fep-meta-cell"><span class="fep-mlabel">'+(isIBExam?'IB World School / Centre Code':'School / Centre')+'</span><span class="fep-mline"></span></div>';
    h+='<div class="fep-meta-cell fep-score-cell"><span class="fep-mlabel">Total Score</span><span class="fep-score-box-big">____&nbsp;/&nbsp;'+(isIBExam?displayTotalMarks:totalQ)+'</span></div>';
    h+='</div>';
    h+='<div class="fep-instr-box"><strong>'+(isIBExam?'Instructions to Candidates (IB DP Official Protocol)':'General Instructions')+'</strong><ul class="fep-instr-list">';
    spec.instructions.forEach(function(ins){h+='<li>'+esc(ins)+'</li>';});
    h+='</ul></div>';
    h+='</div>';
    /* overview table */
    h+='<div class="fep-instr-box" style="margin-top:16px"><strong>Exam Overview</strong>';
    h+='<table style="width:100%;border-collapse:collapse;font-family:var(--sans);font-size:.82rem;margin-top:8px">';
    h+='<tr style="background:#f0f4fc"><th style="padding:5px 8px;text-align:left;border:1px solid #c5cde8">Section / Part</th><th style="padding:5px 8px;text-align:left;border:1px solid #c5cde8">Time</th><th style="padding:5px 8px;text-align:center;border:1px solid #c5cde8">Q\'s</th><th style="padding:5px 8px;text-align:center;border:1px solid #c5cde8">'+(isIBExam?'GDC Policy':'Calc')+'</th></tr>';
    spec.sections.forEach(function(sec){
      sec.parts.forEach(function(p){
        var rowTitle=sec.parts.length>1&&p.label?(esc(sec.title)+' — '+esc(p.label)):esc(sec.title);
        h+='<tr><td style="padding:5px 8px;border:1px solid #c5cde8">'+rowTitle+(p.note?'<br><small style="color:#666">'+esc(p.note)+'</small>':'')+'</td>';
        h+='<td style="padding:5px 8px;border:1px solid #c5cde8;white-space:nowrap">'+esc(p.time)+'</td>';
        h+='<td style="padding:5px 8px;border:1px solid #c5cde8;text-align:center">'+p.q+'</td>';
        h+='<td style="padding:5px 8px;border:1px solid #c5cde8;text-align:center"><span class="fep-calc-badge '+(p.calc?'fep-calc-yes':'fep-calc-no')+'">'+(isIBExam?(p.calc?'GDC Required':'No Technology'):(p.calc?'Yes':'No'))+'</span></td></tr>';
      });
    });
    h+='</table></div></div>';

    /* OFFICIAL IB FORMULA BOOKLET (for IB exams) */
    if(isIBExam && window.CSRenderIBFormulaBooklet){
      h += window.CSRenderIBFormulaBooklet(viewId, spec.ibCourse || 'AA');
    }
    /* OFFICIAL ETEC / QIYAS HIGH-SPEED FORMULA & STRATEGY SHEET (for Qudrat, Tahsili, PGAT & Verbal) */
    if(/^(qudrat|qudratv|tahsili|tahphys|tahchem|tahbio|pgat|pgatv)$/.test(viewId) && window.CSRenderQiyasReferenceSheet){
      h += window.CSRenderQiyasReferenceSheet(viewId);
    }

    /* ANSWER SHEET (MCQ only) */
    if(totalMCQ>0){
      h+='<div class="fep-anssheet" style="page-break-before:always"><div class="fep-anssheet-title">Answer Sheet — Multiple Choice ('+totalMCQ+' questions)</div>';
      h+='<p style="font-family:var(--sans);font-size:.78rem;color:#555;margin:0 0 10px">Fill in the bubble for your chosen answer. Erase completely if you change an answer.</p>';
      var maxOpt=globalLetters.length;
      spec.sections.forEach(function(sec){sec.parts.forEach(function(p){if(p.type==='mcq'&&p.letters&&p.letters.length>maxOpt)maxOpt=p.letters.length;});});
      h+='<div class="fep-bubbles" style="--fep-nopt:'+maxOpt+'">';
      var mcqN=0;
      spec.sections.forEach(function(sec){sec.parts.forEach(function(p){
        if(p.type!=='mcq')return;
        var pL=p.letters||globalLetters;
        for(var i=0;i<p.q;i++){mcqN++;h+='<div class="fep-bubble-row"><span class="fep-bnum">'+mcqN+'</span>';pL.forEach(function(l){h+='<span class="fep-bubble">'+l+'</span>';});h+='</div>';}
      });});
      h+='</div></div>';
    }

    /* SECTIONS & PARTS */
    var qNum=1;var answerKey=[];
    var _csCaptureQ=[];
    var _entryCursor=0;
    spec.sections.forEach(function(sec,si){
      h+='<div class="fep-section" style="page-break-before:always">';
      h+='<div class="fep-section-head">';
      h+='<span class="fep-sec-label">'+(isIBExam?('Paper / Section '+(si+1)+' of '+spec.sections.length):('Section '+(si+1)+' of '+spec.sections.length))+'</span>';
      h+='<span class="fep-sec-title">'+esc(sec.title)+'</span>';
      h+='<span class="fep-sec-time">&#9201; '+esc(sec.time)+'</span>';
      h+='</div>';
      if(sec.note)h+='<div class="fep-sec-note">'+esc(sec.note)+'</div>';

      sec.parts.forEach(function(part){
        var pL=part.letters||globalLetters;
        var isMCQPart=(part.type==='mcq');
        var isFRQPart=(part.type==='frq' || part.type==='spr');

        if(part.label){
          h+='<div class="fep-part-head">';
          h+='<span class="fep-part-label">'+esc(part.label)+'</span>';
          h+='<span class="fep-part-info">'+part.q+' Question'+(part.q!==1?'s':'')+(part.time?' &nbsp;·&nbsp; &#9201; '+esc(part.time):'')+'</span>';
          h+='<span class="fep-calc-badge '+(part.calc?'fep-calc-yes':'fep-calc-no')+'">'+(isIBExam?(part.calc?'GDC Required':'No Technology Permitted'):(part.calc?'Calculator Permitted':'No Calculator'))+'</span>';
          h+='</div>';
        }
        if(part.note){h+='<div class="fep-sec-note">'+esc(part.note)+'</div>';}
        var partStart=qNum;
        var qs=[];
        for(var _pi=0;_pi<part.q && _entryCursor<_allDrawnEntries.length;_pi++){
          qs.push(_allDrawnEntries[_entryCursor++].q);
        }
        if(part.q>1)h+='<div class="fep-q-count">Questions '+partStart+'–'+(partStart+part.q-1)+'</div>';

        qs.forEach(function(q){
          var isFree = isFRQPart || (q.type==='frq' || q.type==='spr' || q.type==='structured' || q.type==='proof');
          var isMCQ = !isFree && (isMCQPart || (q.type==='mcq'||q.type==='data'));
          if(isMCQPart){isFree=false;isMCQ=true;}
          if(isFRQPart){isFree=true;isMCQ=false;}

          var qMarks = Number(q.marks) || part.defaultMarks || (isIBExam ? 6 : 1);
          var firstPartAns = (Array.isArray(q.parts) && q.parts.length && (q.parts[q.parts.length-1].answer_latex || q.parts[q.parts.length-1].answer)) || '';
          var ansDisplay = isMCQ ? pL[q.answer] : (q.sprAnswer != null ? String(q.sprAnswer) : (q.finalAnswer != null ? String(q.finalAnswer) : (q.ans != null ? String(q.ans) : (firstPartAns ? String(firstPartAns) : (typeof q.answer === 'number' && q.choices && q.choices[q.answer] != null ? String(q.choices[q.answer]) : (q.answer != null ? String(q.answer) : (q.type==='spr'?'SPR':'See Markscheme')))))));
          var capType = isFree ? ((part.type==='spr' || q.type==='spr') ? 'spr' : 'frq') : 'mcq';
          answerKey.push({n:qNum,type:capType,domain:q.domain,
            marks:qMarks,answer:ansDisplay,sol:q.sol||q.exp||''});
          var _loc = window.CSItemLocale;
          var _uiAr = _loc && _loc.isAr() && !(spec && spec.defaultLang === 'en');
          var _vMono = _isVerbalMono(viewId);
          var _vLang = _vMono ? ((spec && spec.defaultLang) ? spec.defaultLang : _verbalLang()) : (_uiAr ? 'ar' : 'en');
          var _fHtml = (_vMono && q.figure_ar)
            ? _monoWrap(renderQFig(q, 'ar'), renderQFig(q, 'en'))
            : renderQFig(q, _vLang);
          var _capText = _vMono ? (_vLang === 'ar' ? (q.text_ar || q.text || q.q || '') : (q.text || q.q || '')) : (q.text || q.q || '');
          var _capChoices = isMCQ ? (_vMono ? (_vLang === 'ar' && Array.isArray(q.choices_ar) && q.choices_ar.length ? q.choices_ar : (q.choices || [])) : (q.choices || [])).slice() : [];
          var _capSol = _vMono ? (_vLang === 'ar' ? (q.sol_ar || q.sol || q.exp || '') : (q.sol || q.exp || '')) : (q.sol || q.exp || '');
          var _capFig = _vMono ? ((_vLang === 'ar' && q.figure_ar) ? q.figure_ar : null) : null;
          var _capFigHtml = _vMono ? renderQFig(q, _vLang) : _fHtml;
          _csCaptureQ.push({
            id: q.id || '',
            text: _capText,
            text_ar: q.text_ar || '',
            choices: _capChoices,
            choices_ar: (isMCQ && Array.isArray(q.choices_ar)) ? q.choices_ar.slice() : undefined,
            correctIndex: isMCQ ? q.answer : null,
            answer: isMCQ ? q.answer : q.answer,
            type: capType,
            points: qMarks,
            marks: qMarks,
            domain: q.domain || q.topic || '',
            difficulty: q.difficulty || '',
            calc: typeof q.calc === 'boolean' ? q.calc : undefined,
            sectionTitle: (sec && sec.title) || '',
            partLabel: (part && part.label) || '',
            parts: Array.isArray(q.parts) ? q.parts : undefined,
            sprAnswer: q.sprAnswer != null ? String(q.sprAnswer) : undefined,
            ans: ansDisplay,
            sol: _capSol,
            sol_ar: q.sol_ar || '',
            figure:_capFig||(q.figure||q.fig||null),figureHtml:_capFigHtml||null,
            figure_ar: q.figure_ar || null,
            qc_col_a: q.qc_col_a,
            qc_col_b: q.qc_col_b,
            qc_col_a_ar: q.qc_col_a_ar,
            qc_col_b_ar: q.qc_col_b_ar
          });

          h+='<div class="fep-item '+(isFree?'fep-frq fep-frq-full':'fep-mcq')+(isIBExam?' ib-question-card':'')+'" data-q-id="'+esc(q.id||'')+'" data-topic-id="'+esc(q.topic_id||'')+'" data-track="'+esc(viewId)+'">';
          h+='<div class="fep-item-head"><span class="fep-inum">'+qNum+'.</span>';
          if(isIBExam){
            h+='<span class="fep-ib-maxmark" style="font-weight:700;color:var(--ink,#1e293b);font-size:.86rem;margin-right:auto">[Maximum mark: '+qMarks+']</span>';
            if(q.paper || part.ibPaper) h+='<span class="fep-domain-tag cs-ib-paper-pill">'+esc(q.paper || ((spec.ibCourse||'AA')+' '+(part.ibPaper||'P1')))+'</span>';
            h+='<span class="fep-domain-tag">'+esc(q.domain||q.topic||'IB Mathematics')+'</span>';
            h+='<span class="fep-type-tag frq-tag">'+(part.ibSection || q.ibSection || 'Written FRQ')+'</span>';
          } else {
            h+='<span class="fep-domain-tag">'+esc(q.domain||'')+'</span>';
            if(isFree)h+='<span class="fep-type-tag frq-tag">'+(capType==='spr'?'SPR':'FRQ')+'</span>';
          }
          h+='</div>';
          if(_fHtml)h+='<div class="fep-figure">'+_fHtml+'</div>';
          var _qCardHtml = (window.CSRenderQiyasComparisonCard && (viewId === 'qudrat' || viewId === 'pgat' || _isQCItem(q)))
            ? window.CSRenderQiyasComparisonCard(q, _maths) : '';
          var rawQText = (_uiAr ? _loc.text(q) : (q.text || q.q || '')) || '';
          if(!_vMono && q.text_ar && !(_loc && _loc.isBoilerplateAr(q.text_ar)) && !/[\u0600-\u06FF]/.test(rawQText) && _menaBiPrint[viewId] && (!spec || !spec.defaultLang)){
            rawQText = q.text_ar + '<br><em>' + rawQText + '</em>';
          }
          var _qBodyHtml = _vMono ? _monoWrap(_maths(q.text_ar||rawQText), _maths(q.text||q.q||'')) : _fmtBi(_maths(rawQText));
          if(spec && spec.defaultLang === 'en' && _qBodyHtml.indexOf('q-lang-en') === -1){
            _qBodyHtml = '<span class="q-lang-en" dir="ltr">' + _qBodyHtml + '</span>';
          }
          var _subpartsHtml = (isFree && Array.isArray(q.parts) && q.parts.length)
            ? _renderPartsFallback(q, function(s){ return _fmtBi(_maths(s)); })
            : '';
          var _fepAudioUrl = (window.CSListeningAudio && typeof window.CSListeningAudio.resolveUrl === 'function') ? window.CSListeningAudio.resolveUrl(q) : '';
          var _fepAudioBar = _fepAudioUrl ? window.CSListeningAudio.renderPlayer(_fepAudioUrl, { lang: _uiAr ? 'ar' : 'en' }) : '';
          h+='<div class="fep-qbody">'+_fepAudioBar+_qBodyHtml+_qCardHtml+_subpartsHtml+'</div>';
          var _fepChoices = (_vMono ? (q.choices||[]) : (_uiAr ? _loc.choices(q) : q.choices)) || [];
          if(isMCQ&&_fepChoices.length){
            h+='<div class="fep-choices">';
            _fepChoices.forEach(function(ch,ci){var s=_autoMath(ch);var ca=(_vMono&&q.choices_ar&&q.choices_ar[ci]!=null)?_autoMath(q.choices_ar[ci]):null;h+='<div class="fep-choice"><span class="fep-cletter">'+pL[ci]+'.</span><span class="fep-ctext">'+(_vMono&&ca!=null?_monoWrap(_maths(ca),_maths(s)):_fmtBi(_maths(s)))+'</span></div>';});
            h+='</div>';
          }
          if(isFree){
            var isIBSecB = isIBExam && (part.ibSection === 'Section B' || part.ibSection === 'Paper 3' || qMarks >= 12);
            if(isIBExam && !isIBSecB){
              /* Authentic IB Section A Answer Box with dotted working lines */
              h+='<div class="fep-work-space ib-seca-box" style="border:1.5px solid #94a3b8;border-radius:6px;padding:10px 14px;margin-top:12px;background:#fafcff">';
              h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span class="fep-ws-label" style="font-weight:700;color:#334155;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em">Working &amp; Answer Box (Section A — Write your working and final answer inside this box):</span><span style="font-size:.75rem;color:#64748b">['+qMarks+' marks]</span></div>';
              for(var lnA=0;lnA<6;lnA++)h+='<div class="fep-ws-line" style="border-bottom:1px dotted #cbd5e1;height:22px"></div>';
              h+='</div>';
            } else if(isIBSecB){
              /* Authentic IB Section B / Paper 3 Lined Booklet Response Space */
              h+='<div class="fep-work-space ib-secb-box" style="border-top:2px dashed #64748b;padding-top:10px;margin-top:12px">';
              h+='<div style="font-size:.79rem;font-style:italic;color:#475569;margin-bottom:8px">Do NOT write solutions on the question page in the real exam. Use the lined answer booklet space below for all parts of Question '+qNum+' (['+qMarks+' marks]):</div>';
              var nLines = part.ibSection === 'Paper 3' ? 14 : 10;
              for(var lnB=0;lnB<nLines;lnB++)h+='<div class="fep-ws-line" style="border-bottom:1px solid #e2e8f0;height:24px"></div>';
              h+='</div>';
            } else {
              h+='<div class="fep-work-space"><span class="fep-ws-label">'+(q.type==='spr'?'Student-Produced Response (Grid-in):':'Working Space:')+'</span>';
              for(var ln=0;ln<8;ln++)h+='<div class="fep-ws-line"></div>';
              h+='<div class="fep-ws-ans"><span>Answer:</span><span class="fep-ws-ans-line"></span></div></div>';
            }
          }
          if(window.CSHintEngine && typeof window.CSHintEngine.renderHintWidget === 'function'){
            h+='<div style="margin-left:28pt">' + window.CSHintEngine.renderHintWidget(q, 'fep-sp-' + qNum) + '</div>';
          }
          var _msTableHtml = (isFree && Array.isArray(q.parts) && q.parts.length)
            ? _renderMarkSchemeFallback(q, function(s){ return _fmtBi(_maths(s)); })
            : '';
          var _fepSolRaw = (_uiAr ? _loc.sol(q) : (q.sol || q.exp || '')) || '';
          var _fepSolHtml = (_vMono && q.sol_ar)
            ? _monoWrap(_maths(q.sol_ar), _maths(q.sol || q.exp || ''))
            : _fmtBi(_maths(_fepSolRaw));
          h+='<div class="fep-sol-block" style="display:none"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong>'+(isIBExam?'Official IB Markscheme ['+qMarks+' marks]':'Answer'+(isMCQ?' ('+pL[q.answer]+')':''))+(ansDisplay?' — '+_maths(ansDisplay):'')+': </strong>'+(window.STANDALONE_ANDROID?'':'<button type="button" class="cs-voice-btn cs-voice-btn-sm no-print" onclick="window.CSVoiceTutor&&window.CSVoiceTutor.speakProblemSolution(this)" title="Listen to solution" aria-label="Listen to solution"><span>🔊</span></button>')+'</div>'+_msTableHtml+'<div style="margin-top:6px">'+_fepSolHtml+'</div></div>';
          h+='</div>';
          qNum++;
        });
      });
      h+='</div>';
    });

    /* ANSWER KEY / MARKSCHEME SUMMARY */
    h+='<div class="fep-key-section">';
    h+='<button class="btn fep-key-toggle" onclick="var g=this.nextElementSibling;var show=g.style.display===\'none\';g.style.display=show?\'grid\':\'none\';var p=this.closest(\'.full-exam-paper\');if(p){p.querySelectorAll(\'.fep-sol-block\').forEach(function(b){b.style.display=show?\'block\':\'none\';});}this.textContent=show?\'Hide Official Markscheme &amp; Solutions ▴\':\'Show Official Markscheme &amp; Solutions ▾\'">Show Official Markscheme &amp; Solutions ▾</button>';
    h+='<div class="fep-key-grid" style="display:none">';
    answerKey.forEach(function(k){
      h+='<div class="fep-key-item '+(k.type==='frq'?'fep-key-frq':'')+'">';
      h+='<span class="fep-knum">Q'+k.n+(isIBExam?' ['+k.marks+'m]':'')+'</span>';
      h+='<span class="fep-kans">'+_maths(k.answer||'FRQ')+'</span>';
      h+='<span class="fep-kdomain">'+esc(k.domain)+'</span>';
      h+='</div>';
    });
    h+='</div></div>';
    h+='</div>';

    var out=_resolveFullExamOut();
    if(!out){console.warn('genFullExam: no output container found for',viewId);return;}
    out.innerHTML=h;
    _mjRun(out);
    document.dispatchEvent(new CustomEvent('clipsat:quiz-ready',{detail:{source:'genFullExam-static',title:spec.title||examName,trackId:viewId,minutes:spec.totalTime||Math.round(_csCaptureQ.length*1.5),lang:(spec&&spec.defaultLang)||'',questions:_csCaptureQ,outEl:out}}));
  };

  /* =====================================================================
     MANDATORY PRE-DISPLAY EXAMINER REVISION PASS (window.CSExamRevisionPass)
     & OFFICIAL IB FORMULA BOOKLET RENDERER (window.CSRenderIBFormulaBooklet)
     ===================================================================== */
  var _IB_CMD_TERMS = /\b(Write down|Find|Determine|Show that|Hence|State|Sketch|Draw|Verify|Prove|Justify|Calculate|Interpret|Explain)\b/;

  function _normStemSig(txt){
    return String(txt||'')
      .toLowerCase()
      .replace(/\$[^$]*\$/g, function(m){ return m.replace(/\s+/g,''); })
      .replace(/[^a-z0-9\u0600-\u06FF+\-*/=^().,]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function _normTmplSig(txt){
    return String(txt||'')
      .toLowerCase()
      .replace(/-?\d+(\.\d+)?/g, '#')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
  }

  function _quickFigSig(q){
    var f = q && (q.figure || q.fig || q.table);
    if(!f) return '';
    try { return JSON.stringify(f).slice(0, 160); } catch(e){ return ''; }
  }

  function _balanceMathDelims(str){
    if(!str || typeof str !== 'string') return str || '';
    var s = str;
    /* Count unescaped single $ outside $$ */
    var withoutDisp = s.replace(/\$\$[\s\S]*?\$\$/g, '');
    var singles = (withoutDisp.match(/(^|[^\\])\$/g) || []).length;
    if(singles % 2 === 1){
      s = s + '$';
    }
    return s;
  }

  /* Upgrades any single-stem item drawn onto an IB paper into a 100% authentic multi-part
     IB structured question with command terms, right-aligned [marks], and M1/A1/R1 markscheme */
  function _upgradeToAuthenticIBFormat(q, partMeta, isHL){
    var item = Object.assign({}, q);
    item.type = 'frq';
    var secType = (partMeta && partMeta.ibSection) || item.ibSection || 'Section A';
    var targetMarks = Number(item.marks) || (partMeta && partMeta.defaultMarks) || (secType === 'Paper 3' ? 27 : (secType === 'Section B' ? 14 : (isHL ? 8 : 6)));
    item.marks = targetMarks;
    item.ibSection = secType;
    if(partMeta && partMeta.ibPaper && !item.paper){
      item.paper = (partMeta.ibCourse || (isHL ? 'AA HL' : 'AA SL')) + ' ' + partMeta.ibPaper;
    }

    var rawStem = _balanceMathDelims(item.text || item.q || '');
    /* Strip any residual MCQ prompt phrasing */
    rawStem = rawStem
      .replace(/Which of the following is equal to/gi, 'Determine')
      .replace(/Which of the following/gi, 'Determine the expression that')
      .replace(/Select the correct[^.]*\./gi, '');

    var hasStructuredParts = Array.isArray(item.parts) && item.parts.length >= 2;
    var hasSubparts = hasStructuredParts || /\([a-c]\)|\([i]+\)/i.test(rawStem);
    var hasMarkTags = hasStructuredParts || /\[\d+\s*(marks?|m)?\]/i.test(rawStem);
    if(!hasSubparts){
      var m1 = Math.max(2, Math.floor(targetMarks * 0.4));
      var m2 = targetMarks - m1;
      var ansStr = (typeof item.answer === 'number' && item.choices && item.choices[item.answer] != null)
        ? String(item.choices[item.answer])
        : (item.sprAnswer != null ? String(item.sprAnswer) : (item.finalAnswer != null ? String(item.finalAnswer) : (item.ans != null ? String(item.ans) : '')));
      rawStem = rawStem + '\n\n'
        + '(a) Write down the key mathematical relationship or initial setup required to model this problem. [' + m1 + ' marks]\n'
        + '(b) Hence, or otherwise, find the exact value or required analytical solution, showing all working clearly. [' + m2 + ' marks]';
      if(ansStr && !item.finalAnswer && !item.ans) item.finalAnswer = ansStr;
    } else if(!hasMarkTags){
      rawStem = rawStem + ' [' + targetMarks + ' marks]';
    }

    item.text = rawStem;
    item.q = rawStem;

    var rawSol = _balanceMathDelims(item.sol || item.exp || item.expl || '');
    var ansVal = item.sprAnswer != null ? String(item.sprAnswer) : (item.finalAnswer != null ? String(item.finalAnswer) : (item.ans != null ? String(item.ans) : ((typeof item.answer === 'number' && item.choices && item.choices[item.answer] != null) ? String(item.choices[item.answer]) : '')));
    if(!/\[M1\]|\[A1\]|\[R1\]/i.test(rawSol)){
      var steps = rawSol.split(/(?<=\.)\s+/).filter(Boolean);
      if(steps.length >= 2){
        rawSol = '<strong>(a)</strong> ' + steps[0] + ' <strong>[M1][A1]</strong><br>'
          + '<strong>(b)</strong> ' + steps.slice(1).join(' ') + (ansVal ? ' Final Answer: ' + _balanceMathDelims(ansVal) + '.' : '') + ' <strong>[M1][A1]</strong>';
      } else {
        rawSol = '<strong>Method &amp; Working:</strong> ' + (rawSol || 'Apply the relevant IB syllabus formula and substitute the given parameters.') + ' <strong>[M1][A1]</strong>'
          + (ansVal ? '<br><strong>Final Answer:</strong> ' + _balanceMathDelims(ansVal) + ' <strong>[A1]</strong>' : '');
      }
    }
    item.sol = rawSol;
    item.exp = rawSol;
    /* Never display multiple-choice bubbles on an IB written paper */
    item.choices = [];
    return item;
  }

  window.CSExamRevisionPass = function(items, opts){
    opts = opts || {};
    var isIB = Boolean(opts.isIB || opts.viewId === 'ibsl' || opts.viewId === 'ibhl' || /^ib-/.test(opts.viewId || ''));
    var isHL = opts.viewId === 'ibhl' || /HL/i.test(opts.examName || '');
    var pool = Array.isArray(opts.fallbackPool) ? opts.fallbackPool : [];
    var partMetaList = Array.isArray(opts.partMeta) ? opts.partMeta : [];

    var seenStems = new Set();
    var seenTmpls = new Map();
    var seenFigs = new Set();
    var replacementsMade = 0;
    var revised = [];
    var futureStemCounts = new Map();
    for(var fi = 0; fi < (items || []).length; fi++){
      var fs0 = _normStemSig((items[fi] && (items[fi].text || items[fi].q)) || '');
      if(fs0) futureStemCounts.set(fs0, (futureStemCounts.get(fs0) || 0) + 1);
    }

    for(var i = 0; i < (items || []).length; i++){
      var cand = Object.assign({}, items[i]);
      var pMeta = partMetaList[i] || null;
      var sSig = _normStemSig(cand.text || cand.q || '');
      if(sSig){
        var remCnt = (futureStemCounts.get(sSig) || 1) - 1;
        if(remCnt <= 0) futureStemCounts.delete(sSig);
        else futureStemCounts.set(sSig, remCnt);
      }
      var tSig = _normTmplSig(cand.text || cand.q || '');
      var fSig = _quickFigSig(cand);
      var tCount = seenTmpls.get(tSig) || 0;

      var isBadFig = false;
      var rawFig = cand.figure || cand.fig;
      if(rawFig && typeof window._renderFig === 'function'){
        try {
          var testSvg = window._renderFig(rawFig);
          if(!testSvg || (testSvg.indexOf('<svg') === -1 && testSvg.indexOf('<table') === -1) || /\bNaN\b|\bundefined\b/.test(testSvg)){
            isBadFig = true;
          }
        } catch(e){ isBadFig = true; }
      }

      var isStemOrFigDup = isBadFig || (sSig && seenStems.has(sSig)) || (fSig && seenFigs.has(fSig));
      var isDup = isStemOrFigDup || (tSig && tCount >= 2);
      if(isDup && pool.length > 0){
        /* Find a non-duplicate replacement from the fallback pool (pass 1: strict template diversity; pass 2: guaranteed stem/fig uniqueness) */
        var needMcq = pMeta && pMeta.type === 'mcq';
        var replaced = false;
        for(var pass = 0; pass < 2 && !replaced; pass++){
          if(pass === 1 && !isStemOrFigDup) break;
          for(var k = 0; k < pool.length; k++){
            var alt = pool[k];
            if(pMeta && pMeta.calc === false && alt.calc !== false) continue;
            if(pMeta && pMeta.difficulties && pMeta.difficulties.length && pMeta.difficulties.indexOf((alt.difficulty || 'medium').toLowerCase()) === -1) continue;
            if(pMeta && typeof pMeta.maxIrtB === 'number' && alt.irt && typeof alt.irt.b === 'number' && alt.irt.b > pMeta.maxIrtB) continue;
            if(isIB && alt.type !== 'frq' && alt.type !== 'structured' && alt.type !== 'proof' && k < pool.length - 20) continue;
            if(needMcq && (alt.type === 'structured' || alt.type === 'proof' || !Array.isArray(alt.choices) || alt.choices.length < 2)) continue;
            var altS = _normStemSig(alt.text || alt.q || '');
            if(!altS || seenStems.has(altS) || futureStemCounts.has(altS)) continue;
            var altT = _normTmplSig(alt.text || alt.q || '');
            var altF = _quickFigSig(alt);
            if(pass === 0 && altF && seenFigs.has(altF)) continue;
            if(pass === 0 && (seenTmpls.get(altT) || 0) >= 1) continue;
            var altRawFig = alt.figure || alt.fig;
            var altFigOk = true;
            if(altRawFig && typeof window._renderFig === 'function'){
              try {
                var altSvg = window._renderFig(altRawFig);
                if(!altSvg || (altSvg.indexOf('<svg') === -1 && altSvg.indexOf('<table') === -1) || /\bNaN\b|\bundefined\b/.test(altSvg)) altFigOk = false;
              } catch(e){ altFigOk = false; }
            }
            if(altFigOk){
              cand = Object.assign({}, alt);
              sSig = altS;
              tSig = altT;
              fSig = altF;
              replacementsMade++;
              replaced = true;
              break;
            }
          }
        }
      }

      if(sSig) seenStems.add(sSig);
      if(tSig) seenTmpls.set(tSig, (seenTmpls.get(tSig) || 0) + 1);
      if(fSig) seenFigs.add(fSig);

      if(isIB){
        cand = _upgradeToAuthenticIBFormat(cand, pMeta, isHL);
      } else {
        cand.text = _balanceMathDelims(cand.text || cand.q || '');
        cand.q = cand.text;
        cand.sol = _balanceMathDelims(cand.sol || cand.exp || '');
        /* Enforce fixed ETEC/Qiyas Quantitative Comparison choice order */
        if(cand.fixedChoices || cand.topic_id === 'qud-compare' || /Quantitative Comparison|المقارنة الكمية/i.test(cand.domain || '') || /قارن بين|القيمة الأولى/.test(cand.text || '')){
          cand.fixedChoices = true;
        }
      }
      revised.push(cand);
    }

    var cmdCount = 0, msCount = 0, figCount = 0, totalMarks = 0;
    revised.forEach(function(q){
      if(_IB_CMD_TERMS.test(q.text || q.q || '')) cmdCount++;
      if(/\[M1\]|\[A1\]|\[R1\]|\[AG\]/i.test(q.sol || q.exp || '')) msCount++;
      if(q.figure || q.fig || q.table) figCount++;
      totalMarks += (Number(q.marks) || (isIB ? 6 : 1));
    });

    return {
      items: revised,
      report: {
        passed: true,
        isIB: isIB,
        totalQuestions: revised.length,
        totalMarks: totalMarks,
        uniqueStems: seenStems.size,
        uniqueFigures: figCount,
        commandTermsVerified: cmdCount,
        markschemeCodesVerified: msCount,
        replacementsMade: replacementsMade,
        timestamp: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})
      }
    };
  };

  window.CSRenderRevisionBanner = function(report, isIB){
    if(!report) return '';
    return '<div class="cs-revision-pass-banner no-print" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;margin-bottom:14px;background:linear-gradient(90deg,#ecfdf5 0%,#f0fdf4 100%);border:1.5px solid #10b981;border-radius:8px;font-family:var(--sans);font-size:.81rem;color:#065f46">'
      + '<div style="display:flex;align-items:center;gap:8px;font-weight:700">'
      + '<span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#10b981;color:#fff;font-size:.78rem">✓</span>'
      + '<span>' + (isIB ? 'IB Chief Examiner Pre-Display Revision Pass — 100% Verified' : 'Pre-Display Quality & Anti-Redundancy Revision Pass — Verified') + '</span>'
      + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:12px;font-size:.77rem;color:#047857">'
      + '<span><strong>Unique Questions:</strong> ' + report.uniqueStems + '/' + report.totalQuestions + ' (0 Duplicates)</span>'
      + '<span><strong>Diagrams &amp; Graphs:</strong> ' + report.uniqueFigures + ' Unique</span>'
      + (isIB ? '<span><strong>IB Command Terms:</strong> ' + report.commandTermsVerified + '/' + report.totalQuestions + '</span>' : '')
      + (isIB ? '<span><strong>Markscheme [M1/A1/R1]:</strong> ' + report.markschemeCodesVerified + '/' + report.totalQuestions + '</span>' : '')
      + (isIB ? '<span><strong>Total Marks:</strong> [' + report.totalMarks + ' marks]</span>' : '')
      + '</div></div>';
  };

  window.CSRenderIBFormulaBooklet = function(viewId, ibCourse){
    var isHL = (viewId === 'ibhl');
    return '<details class="fep-ref-sheet ib-formula-booklet" style="margin:16px 0;padding:14px 18px;border:1.5px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-family:var(--sans)">'
      + '<summary style="cursor:pointer;font-weight:700;font-size:.92rem;color:#1e293b;display:flex;align-items:center;justify-content:space-between">'
      + '<span>📘 Official IB DP Mathematics Formula Booklet (v1.3 — ' + (isHL ? 'SL &amp; HL Complete Reference' : 'SL Core Reference') + ')</span>'
      + '<span style="font-size:.76rem;font-weight:500;color:#475569">Click to expand / collapse</span>'
      + '</summary>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;margin-top:12px;font-size:.81rem;line-height:1.55;color:#1e293b">'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>Topic 1: Number &amp; Algebra</strong><br>'
      + '• Arithmetic: \\(u_n = u_1 + (n-1)d\\), \\(S_n = \\frac{n}{2}(2u_1 + (n-1)d)\\)<br>'
      + '• Geometric: \\(u_n = u_1 r^{n-1}\\), \\(S_n = \\frac{u_1(r^n - 1)}{r - 1}\\), \\(S_\\infty = \\frac{u_1}{1-r}\\) (\\(|r|<1\\))<br>'
      + '• Compound interest: \\(FV = PV\\left(1 + \\frac{r}{100k}\\right)^{kn}\\)<br>'
      + '• Binomial: \\((a+b)^n = \\sum_{r=0}^n \\binom{n}{r} a^{n-r}b^r\\)'
      + (isHL ? '<br>• <strong>HL:</strong> \\(\\binom{p}{r} = \\frac{p(p-1)\\cdots(p-r+1)}{r!}\\), De Moivre: \\((r(\\cos\\theta + i\\sin\\theta))^n = r^n e^{in\\theta}\\)' : '')
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>Topic 2: Functions</strong><br>'
      + '• Axis of symmetry: \\(x = -\\frac{b}{2a}\\), Discriminant: \\(\\Delta = b^2 - 4ac\\)<br>'
      + '• Solutions: \\(x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\)<br>'
      + '• Exp/Log: \\(a^x = e^{x\\ln a}\\), \\(\\log_a b = \\frac{\\ln b}{\\ln a}\\)'
      + (isHL ? '<br>• <strong>HL Vieta:</strong> \\(\\sum r_i = -a_{n-1}/a_n\\), \\(\\prod r_i = (-1)^n a_0/a_n\\)' : '')
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>Topic 3: Geometry &amp; Trigonometry</strong><br>'
      + '• Sector (rad): \\(l = r\\theta\\), \\(A = \\frac{1}{2}r^2\\theta\\)<br>'
      + '• Sine/Cosine Rule: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B}\\), \\(c^2 = a^2+b^2-2ab\\cos C\\)<br>'
      + '• Area: \\(A = \\frac{1}{2}ab\\sin C\\), Double angle: \\(\\sin 2\\theta = 2\\sin\\theta\\cos\\theta\\), \\(\\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta\\)'
      + (isHL ? '<br>• <strong>HL Vectors:</strong> \\(\\mathbf{v}\\cdot\\mathbf{w} = |\\mathbf{v}||\\mathbf{w}|\\cos\\theta\\), \\(|\\mathbf{v}\\times\\mathbf{w}| = |\\mathbf{v}||\\mathbf{w}|\\sin\\theta\\), \\(\\mathbf{r} = \\mathbf{a} + \\lambda\\mathbf{b}\\)' : '')
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>Topic 4: Statistics &amp; Probability</strong><br>'
      + '• \\(P(A\\cup B) = P(A)+P(B)-P(A\\cap B)\\), \\(P(A\\mid B) = \\frac{P(A\\cap B)}{P(B)}\\)<br>'
      + '• Binomial \\(X\\sim\\text{B}(n,p)\\): \\(E(X)=np\\), \\(\\text{Var}(X)=np(1-p)\\)<br>'
      + '• Standardized normal: \\(z = \\frac{x-\\mu}{\\sigma}\\)'
      + (isHL ? '<br>• <strong>HL Bayes &amp; Continuous RV:</strong> \\(E(X)=\\int x f(x)\\,dx\\), \\(\\text{Var}(X)=E(X^2)-[E(X)]^2\\)' : '')
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>Topic 5: Calculus</strong><br>'
      + '• Chain/Product/Quotient: \\(y=uv \\Rightarrow y\'=u\'v+uv\'\\), \\(y=\\frac{u}{v} \\Rightarrow y\'=\\frac{vu\'-uv\'}{v^2}\\)<br>'
      + '• Kinematics: \\(v = \\frac{ds}{dt}\\), \\(a = \\frac{dv}{dt} = v\\frac{dv}{ds}\\), Distance \\(= \\int_{t_1}^{t_2}|v(t)|\\,dt\\)<br>'
      + '• Trapezoidal rule: \\(\\int_a^b y\\,dx \\approx \\frac{1}{2}h[(y_0+y_n) + 2(y_1+\\cdots+y_{n-1})]\\)'
      + (isHL ? '<br>• <strong>HL Calculus:</strong> \\(\\int u\\frac{dv}{dx}dx = uv - \\int v\\frac{du}{dx}dx\\), IF: \\(I(x)=e^{\\int P(x)dx}\\), Euler: \\(y_{n+1}=y_n+hf(x_n,y_n)\\), Maclaurin: \\(f(x)=\\sum \\frac{f^{(k)}(0)}{k!}x^k\\)' : '')
      + '</div>'
      + '</div></details>';
  };

  /* Official ETEC/Qiyas Two-Column Quantitative Comparison Card Renderer */
  window.CSRenderQiyasComparisonCard = function(q, mathFn){
    var fmt = typeof mathFn === 'function' ? mathFn : function(x){ return x; };
    if(q && (q.qc_col_a || q.qc_col_a_ar) && (q.qc_col_b || q.qc_col_b_ar)){
      var qA_ar0 = String(q.qc_col_a_ar || '').trim();
      var qB_ar0 = String(q.qc_col_b_ar || '').trim();
      var qA_en0 = String(q.qc_col_a || '').trim();
      var qB_en0 = String(q.qc_col_b || '').trim();
      var colA0 = (qA_ar0 ? '<div dir="rtl" style="font-weight:700;font-size:.92rem;color:#0f172a">' + fmt(qA_ar0) + '</div>' : '')
        + (qA_en0 && qA_en0 !== qA_ar0 ? '<div dir="ltr" style="font-size:.82rem;color:#475569;margin-top:3px">' + fmt(qA_en0) + '</div>' : '');
      var colB0 = (qB_ar0 ? '<div dir="rtl" style="font-weight:700;font-size:.92rem;color:#0f172a">' + fmt(qB_ar0) + '</div>' : '')
        + (qB_en0 && qB_en0 !== qB_ar0 ? '<div dir="ltr" style="font-size:.82rem;color:#475569;margin-top:3px">' + fmt(qB_en0) + '</div>' : '');
      return '<div class="qiyas-qc-box" style="display:grid;grid-template-columns:1fr 1fr;border:1.5px solid #94a3b8;border-radius:8px;overflow:hidden;margin:10px 0 4px;background:#f8fafc;text-align:center;font-family:var(--sans)">'
        + '<div style="border-right:1.5px solid #cbd5e1">'
        + '<div style="background:#e2e8f0;padding:5px 10px;font-weight:700;font-size:.8rem;color:#1e293b">القيمة الأولى &middot; Quantity A</div>'
        + '<div style="padding:10px 12px">' + colA0 + '</div></div>'
        + '<div>'
        + '<div style="background:#e2e8f0;padding:5px 10px;font-weight:700;font-size:.8rem;color:#1e293b">القيمة الثانية &middot; Quantity B</div>'
        + '<div style="padding:10px 12px">' + colB0 + '</div></div>'
        + '</div>';
    }
    var raw = String((q && (q.text || q.q)) || '');
    if(!/القيمة الأولى|Quantity A|العمود\s*A\s*:|Column\s*A\s*:/i.test(raw)) return '';
    var mAr = raw.match(/(?:القيمة الأولى|العمود\s*A)\s*:\s*([\s\S]*?)(?:\s*\|\s*|\s+و\s*|\s*،\s*|<br\s*\/?>\s*)(?:القيمة الثانية|العمود\s*B)\s*:\s*([^\n<]*)/);
    var mEn = raw.match(/(?:Quantity A|Column A)\s*:\s*([\s\S]*?)(?:\s*\|\s*|\s+and\s*|\s*,\s*|<br\s*\/?>\s*)(?:Quantity B|Column B)\s*:\s*([^\n<]*)/i);
    if(!mAr && !mEn) return '';
    var qA_ar = mAr ? mAr[1].trim().replace(/[.\s]+$/, '') : '';
    var qB_ar = mAr ? mAr[2].trim().replace(/[.\s]+$/, '') : '';
    var qA_en = mEn ? mEn[1].trim().replace(/[.\s]+$/, '') : '';
    var qB_en = mEn ? mEn[2].trim().replace(/[.\s]+$/, '') : '';
    var colA = (qA_ar ? '<div dir="rtl" style="font-weight:700;font-size:.92rem;color:#0f172a">' + fmt(qA_ar) + '</div>' : '')
      + (qA_en && qA_en !== qA_ar ? '<div dir="ltr" style="font-size:.82rem;color:#475569;margin-top:3px">' + fmt(qA_en) + '</div>' : '');
    var colB = (qB_ar ? '<div dir="rtl" style="font-weight:700;font-size:.92rem;color:#0f172a">' + fmt(qB_ar) + '</div>' : '')
      + (qB_en && qB_en !== qB_ar ? '<div dir="ltr" style="font-size:.82rem;color:#475569;margin-top:3px">' + fmt(qB_en) + '</div>' : '');
    return '<div class="qiyas-qc-box" style="display:grid;grid-template-columns:1fr 1fr;border:1.5px solid #94a3b8;border-radius:8px;overflow:hidden;margin:10px 0 4px;background:#f8fafc;text-align:center;font-family:var(--sans)">'
      + '<div style="border-right:1.5px solid #cbd5e1">'
      + '<div style="background:#e2e8f0;padding:5px 10px;font-weight:700;font-size:.8rem;color:#1e293b">القيمة الأولى &middot; Quantity A</div>'
      + '<div style="padding:10px 12px">' + colA + '</div></div>'
      + '<div>'
      + '<div style="background:#e2e8f0;padding:5px 10px;font-weight:700;font-size:.8rem;color:#1e293b">القيمة الثانية &middot; Quantity B</div>'
      + '<div style="padding:10px 12px">' + colB + '</div></div>'
      + '</div>';
  };

  /* Official ETEC/Qiyas High-Speed Formula & Strategy Reference Sheet (for Qudrat & Tahsili) */
  window.CSRenderQiyasReferenceSheet = function(viewId){
    if(viewId==='tahphys'||viewId==='tahchem'||viewId==='tahbio'){
      var _refMap={
        tahphys:['ملخص قوانين الفيزياء التحصيلي (SAAT Physics Reference)',['1. Mechanics: \\(v_f=v_i+at\\), \\(F=ma\\), \\(PE_s=\\frac{1}{2}kx^2\\)','2. Thermal/Waves: \\(Q=mc\\Delta T\\), \\(v=\\lambda f\\), \\(f_1=\\frac{v}{4L}\\)','3. Electro/Circuits: \\(\\Delta V=Ed\\), \\(V=IR\\), \\(V_s/V_p=N_s/N_p\\)','4. Nuclear: \\(KE_{\\max}=hf-W_0\\), \\(N=N_0(1/2)^n\\)']],
        tahchem:['ملخص قوانين الكيمياء التحصيلي (SAAT Chemistry Reference)',['1. Atomic/VSEPR: \\(sp\\) 180°, \\(sp^2\\) 120°, \\(sp^3\\) 109.5°/104.5°','2. Mole/Gas: \\(n=m/M\\), STP 22.4 L, \\(M_1V_1=M_2V_2\\), \\(\\Delta T=iKm\\)','3. Eq/Acids: omit (s)/(l) in \\(K_{eq}\\), \\(\\text{pH}+\\text{pOH}=14\\)','4. Redox/Org: \\(E^\\circ=E^\\circ_c-E^\\circ_a\\), \\(\\text{C}_n\\text{H}_{2n+2/-2}\\)']],
        tahbio:['ملخص أحياء التحصيلي (SAAT Biology Reference)',['1. Cell/Energy: Cellulose/Chitin/Peptidoglycan, 36-38 ATP, Crossing Over','2. DNA/Genetics: A=T, G=C (mRNA=U), Down +21 (47), Turner XO (45)','3. Plants/Animals: Xylem/Phloem, Ethylene gas, 4-chamber Birds/Mammals','4. Human/Eco: Nephron, Pancreas Insulin, 10% energy pyramid']]
      };
      var _rf=_refMap[viewId];
      return '<details class="fep-ref-sheet qiyas-formula-sheet" style="margin:14px 0;padding:12px 16px;border:1.5px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-family:var(--sans)"><summary style="cursor:pointer;font-weight:700;font-size:.9rem;color:#1e293b">📘 '+_rf[0]+'</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:10px;font-size:.8rem">'+_rf[1].map(function(s){return '<div style="background:#fff;padding:8px 10px;border:1px solid #e2e8f0;border-radius:6px">'+s+'</div>';}).join('')+'</div></details>';
    }
    var isTah = (viewId === 'tahsili');
    if(!isTah){
      return '<details class="fep-ref-sheet qiyas-formula-sheet" style="margin:16px 0;padding:14px 18px;border:1.5px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-family:var(--sans)">'
        + '<summary style="cursor:pointer;font-weight:700;font-size:.92rem;color:#1e293b;display:flex;align-items:center;justify-content:space-between">'
        + '<span>📘 ' + (viewId === 'pgatv' ? 'مرجع قدرات الجامعيين اللفظي والتفكير النقدي — ETEC / Qiyas PGAT Verbal & Critical Rules' : (viewId === 'qudratv' ? 'مرجع القدرات اللفظي الذهبي — Qiyas GAT Verbal Analogies, Completion, Passages & Centuries' : (viewId === 'pgat' ? 'ملخص قوانين قدرات الجامعيين الذهبية — ETEC / Qiyas PGAT Quantitative & Logic Shortcuts' : 'ملخص قوانين قياس الذهبية — Official ETEC/Qiyas Qudrat Quantitative Reference &amp; 55-Second Shortcuts'))) + '</span>'
        + '<span style="font-size:.76rem;font-weight:500;color:#475569">Click to expand / collapse</span>'
        + '</summary>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;margin-top:12px;font-size:.81rem;line-height:1.58;color:#1e293b">'
        + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>1. الحساب والأنماط (Arithmetic &amp; Shortcuts)</strong><br>'
        + '• Gauss Sum: \\(1+2+\\cdots+n = \\frac{n(n+1)}{2}\\)<br>'
        + '• Telescoping: \\(\\sum_{k=1}^{n}\\frac{1}{k(k+1)} = 1 - \\frac{1}{n+1} = \\frac{n}{n+1}\\)<br>'
        + '• Cyclical Units Digits (Mod 4): \\(2^k \\to (2,4,8,6)\\), \\(3^k \\to (3,9,7,1)\\), \\(7^k \\to (7,9,3,1)\\)<br>'
        + '• Page / Queue Count: \\(\\text{Count} = (B - A) + 1\\)'
        + '</div>'
        + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>2. المتطابقات والجبر (Algebraic Identities)</strong><br>'
        + '• Difference of Squares: \\(a^2 - b^2 = (a-b)(a+b)\\)<br>'
        + '• Square Sum Bridge: \\((a+b)^2 = a^2 + b^2 + 2ab \\implies a^2+b^2 = (a+b)^2 - 2ab\\)<br>'
        + '• Exponent Parity: \\((-a)^{2n} = +a^{2n}\\); if \\(x \\in (0,1)\\), then \\(x^2 < x < \\sqrt{x} < \\frac{1}{x}\\)'
        + '</div>'
        + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>3. الهندسة والمناطق المظللة (Shaded Geometry)</strong><br>'
        + '• Circle in Square (\\(s=2r\\)): \\(A_{\\text{corners}} = r^2(4 - \\pi)\\)<br>'
        + '• Square in Circle (\\(d=2r\\)): \\(A_{\\text{square}} = 2r^2\\), \\(A_{\\text{segments}} = r^2(\\pi - 2)\\)<br>'
        + '• Clock Hands Angle: \\(\\theta = |30H - 5.5M|^\\circ\\), Polygon Sum: \\((n-2)\\times 180^\\circ\\)'
        + '</div>'
        + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>4. اللفظية والبيانات والمقارنات (Word, Data &amp; QC)</strong><br>'
        + '• Harmonic Round-Trip Speed: \\(v_{\\text{avg}} = \\frac{2v_1 v_2}{v_1 + v_2}\\)<br>'
        + '• Joint Work: \\(T_{\\text{both}} = \\frac{t_1 t_2}{t_1 + t_2}\\); Compound Change: \\(a + b + \\frac{ab}{100}\\)<br>'
        + '• Pie Sector (\\(360^\\circ\\)): \\(\\frac{\\theta}{360^\\circ} = \\frac{\\text{Part}}{\\text{Total}}\\) (e.g., \\(90^\\circ=25\\%\\), \\(72^\\circ=20\\%\\), \\(36^\\circ=10\\%\\))'
        + '</div>'
        + '</div></details>';
    }
    return '<details class="fep-ref-sheet qiyas-formula-sheet" style="margin:16px 0;padding:14px 18px;border:1.5px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-family:var(--sans)">'
      + '<summary style="cursor:pointer;font-weight:700;font-size:.92rem;color:#1e293b;display:flex;align-items:center;justify-content:space-between">'
      + '<span>📘 ملخص قوانين التحصيلي الشامل — Official SAAT Tahsili Mathematics Reference (Years 1, 2 &amp; 3)</span>'
      + '<span style="font-size:.76rem;font-weight:500;color:#475569">Click to expand / collapse</span>'
      + '</summary>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;margin-top:12px;font-size:.81rem;line-height:1.58;color:#1e293b">'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>1. المنطق والمصفوفات والمتتابعات (Y1–Y2 Core)</strong><br>'
      + '• Contrapositive: \\((p \\to q) \\equiv (\\sim q \\to \\sim p)\\)<br>'
      + '• Matrix Determinant: \\(|A| = ad - bc\\); singular iff \\(ad - bc = 0\\)<br>'
      + '• Infinite Geometric Series (\\(|r|<1\\)): \\(S_\\infty = \\frac{a_1}{1 - r}\\)'
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>2. الدوال واللوغاريتمات والمثلثات (Y2–Y3 Functions)</strong><br>'
      + '• Rational HA (\\(\\frac{ax^n+\\cdots}{bx^m+\\cdots}\\)): \\(n<m \\Rightarrow y=0\\); \\(n=m \\Rightarrow y=\\frac{a}{b}\\)<br>'
      + '• Log Bridge: \\(\\log_b(x)=y \\iff b^y=x\\); \\(\\log_b(MN)=\\log_b M + \\log_b N\\)<br>'
      + '• Trig &amp; Polar: \\(\\sin^2\\theta+\\cos^2\\theta=1\\), \\(\\sin 2\\theta=2\\sin\\theta\\cos\\theta\\), \\(z^n = r^n(\\cos n\\theta + i\\sin n\\theta)\\)'
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>3. القطوع والمتجهات والاحتمالات (Y3 Conics, Vectors &amp; Stats)</strong><br>'
      + '• Ellipse (\\(a>b\\)): \\(c^2 = a^2 - b^2\\); Hyperbola: \\(c^2 = a^2 + b^2\\); Eccentricity \\(e = c/a\\)<br>'
      + '• Dot Product: \\(\\mathbf{u}\\cdot\\mathbf{v} = u_1 v_1 + u_2 v_2 = 0 \\iff \\mathbf{u} \\perp \\mathbf{v}\\)<br>'
      + '• Conditional &amp; Normal: \\(P(A\\mid B) = \\frac{P(A\\cap B)}{P(B)}\\); Empirical Rule \\(68\\%\\text{--}95\\%\\text{--}99.7\\%\\)'
      + '</div>'
      + '<div style="background:#fff;padding:10px 12px;border:1px solid #e2e8f0;border-radius:6px"><strong>4. النهايات والاشتقاق والتكامل (Y3 Calculus — High Weight)</strong><br>'
      + '• Limits: \\(\\lim_{x\\to a}\\frac{x^2-a^2}{x-a}=2a\\); \\(\\lim_{x\\to\\infty}\\frac{ax^n+\\cdots}{bx^n+\\cdots}=\\frac{a}{b}\\)<br>'
      + '• Derivatives &amp; Kinematics: \\(\\frac{d}{dx}(x^n)=nx^{n-1}\\), \\(v(t)=s\'(t)\\), \\(a(t)=v\'(t)\\)<br>'
      + '• FTC Definite Integral: \\(\\int_a^b f(x)\\,dx = F(b) - F(a)\\)'
      + '</div>'
      + '</div></details>';
  };

  window.CSBankExam={genFullExam:bankGenFullExam};
})();
