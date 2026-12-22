'use strict';
const platformManifest = require('./platformManifest');

module.exports = function () {
  const pm = platformManifest();
  const qQ = (pm.tracksById.qudrat && pm.tracksById.qudrat.bankQuestionsFmt) || '2,040';
  const qCh = (pm.tracksById.qudrat && pm.tracksById.qudrat.chapters) || 9;
  const qExp = (pm.tracksById.qudrat && pm.tracksById.qudrat.explorers) || 11;
  const tQ = (pm.tracksById.tahsili && pm.tracksById.tahsili.bankQuestionsFmt) || '2,087';
  const tCh = (pm.tracksById.tahsili && pm.tracksById.tahsili.chapters) || 10;
  const sQ = (pm.tracksById.sat && pm.tracksById.sat.bankQuestionsFmt) || '1,605';
  const sCh = (pm.tracksById.sat && pm.tracksById.sat.chapters) || 11;
  const iQ = (pm.tracksById.igcse && pm.tracksById.igcse.bankQuestionsFmt) || '1,511';
  const iCh = (pm.tracksById.igcse && pm.tracksById.igcse.chapters) || 10;
  const iWs = (pm.tracksById.igcse && pm.tracksById.igcse.worksheetsEn) || 10;
  const iEx = (pm.tracksById.igcse && pm.tracksById.igcse.examsEn) || 40;
  const iTot = iWs + iEx;
  return {
    qudrat: [
      {
        q: {
          en: 'Is a calculator permitted on the Saudi GAT (Qudrat) Quantitative section?',
          ar: 'هل يُسمح باستخدام الآلة الحاسبة في الاختبار الكمي للقدرات العامة (قياس)؟'
        },
        a: {
          en: `No. Both the paper-based and computer-based (CBT) GAT Qudrat exams prohibit calculators completely. ClipSAT trains mental estimation, fraction shortcuts, and Quantitative Comparison strategies without a calculator across ${qCh} bilingual chapters and ${qQ} verified items.`,
          ar: `لا، يُمنع استخدام الآلة الحاسبة تمامًا في اختبار القدرات العامة (الورقي والمحوسب). يدرّبك ClipSAT على التقدير الذهني واختصارات الكسور والمقارنات الكمية بدون حاسبة عبر ${qCh} فصول ثنائية اللغة و${qQ} سؤال موثق.`
        }
      },
      {
        q: {
          en: 'How many questions, printable worksheets, and CBT mock papers are free on ClipSAT Qudrat?',
          ar: 'كم عدد الأسئلة وأوراق العمل ونماذج الاختبارات المحوسبة المتاحة مجانًا في مسار القدرات؟'
        },
        a: {
          en: `All ${qCh} interactive chapters, ${qExp} live canvas explorers, ${qQ} adaptive bank questions, 7 preparation books, and full timed CBT mock exams (including 40s/Q pacing and Quantitative Comparison drills) are free forever with zero curriculum paywalls.`,
          ar: `جميع الفصول الـ ${qCh} التفاعلية، و${qExp} مستكشفًا بصريًا، و${qQ} سؤال موثق، و7 كتب تدريبية، ونماذج الاختبارات المحاكية (CBT) متاحة مجانًا للأبد دون أي حجب للمنهج.`
        }
      },
      {
        q: {
          en: 'What makes Quantitative Comparison (قارن بين القيمة الأولى والثانية) questions easier?',
          ar: 'ما هي أفضل استراتيجية لحل أسئلة المقارنة الكمية في القدرات؟'
        },
        a: {
          en: 'Test strategic values (zero, positive fractions, integers greater than 1, and negatives) or simplify both quantities algebraically before computing. ClipSAT Chapter 5 isolates every classic comparison trap with worked examples and SymPy-verified banks.',
          ar: 'جرّب قيمًا اختبارية ذكية (الصفر، الكسور الموجبة، الأعداد الصحيحة الأكبر من 1، والأعداد السالبة) أو بسّط الطرفين جبريًا قبل الحساب. يغطي الفصل الخامس في ClipSAT كل أنماط المقارنات الكمية بأمثلة محلولة.'
        }
      }
    ],
    tahsili: [
      {
        q: {
          en: 'What does SAAT Tahsili Math cover and is a calculator allowed?',
          ar: 'ماذا يغطي اختبار التحصيلي العلمي (قسم الرياضيات) وهل الحاسبة مسموحة؟'
        },
        a: {
          en: 'Tahsili Math assesses three years of Saudi high-school mathematics (Grades 10–12): algebra, functions, sequences, trigonometry, vectors, conics, limits, derivatives, and integrals — all strictly without a calculator. ClipSAT covers all 10 chapters alongside dedicated SAAT Physics, Chemistry, and Biology tracks.',
          ar: 'يقيس التحصيلي العلمي مناهج الصفوف الثانوية الثلاثة (الجبر، الدوال، المتتاليات، المثلثات، المتجهات، القطوع، النهايات، المشتقات، والتكامل) بدون آلة حاسبة. يغطي ClipSAT جميع الفصول العشرة إلى جانب مسارات الفيزياء والكيمياء والأحياء.'
        }
      },
      {
        q: {
          en: 'Are bilingual SAAT Tahsili PDF books and CBT simulations included free?',
          ar: 'هل تتوفر كتب التحصيلي PDF ونماذج المحاكاة المحوسبة مجانًا؟'
        },
        a: {
          en: `Yes. Students can practice ${tQ} verified bilingual Math items across ${tCh} chapters, download 4 structured preparation books plus topic worksheets and answer keys, and sit timed CBT papers directly in their browser or offline in the Android app.`,
          ar: `نعم، تتوفر ${tQ} مسألة موثقة باللغتين عبر ${tCh} فصول، و4 كتب تحضيرية قابلة للطباعة مع أوراق عمل ومفاتيح حلول، ونماذج محاكاة موقوتة مجانًا في الموقع والتطبيق.`
        }
      },
      {
        q: {
          en: 'Does ClipSAT also prepare students for SAAT Physics, Chemistry, and Biology?',
          ar: 'هل يغطي ClipSAT أقسام الفيزياء والكيمياء والأحياء في التحصيلي أيضًا؟'
        },
        a: {
          en: 'Yes — ClipSAT includes full dedicated SAAT Tahsili Physics (1,280 items), Chemistry (1,280 items), and Biology (1,280 items) tracks with bilingual notes, visual labs, formula reference sheets, and CBT simulations.',
          ar: 'نعم، يوفر ClipSAT مسارات متكاملة للتحصيلي في الفيزياء والكيمياء والأحياء (1,280 سؤالًا موثقًا لكل مادة) مع شروحات ثنائية اللغة وأوراق قوانين ومحاكاة CBT.'
        }
      }
    ],
    sat: [
      {
        q: {
          en: 'Does ClipSAT match the current College Board Digital SAT adaptive math format?',
          ar: 'هل يتطابق مسار Digital SAT على ClipSAT مع تنسيق College Board التكيفي الحديث؟'
        },
        a: {
          en: 'Yes. Digital SAT Math features two 35-minute adaptive modules totaling 44 questions across Algebra, Advanced Math, Problem-Solving & Data Analysis, and Geometry & Trigonometry, with built-in Desmos graphing calculator support.',
          ar: 'نعم، يتطابق المسار مع وحدتي الاختبار التكيفيتين (44 سؤالًا في 70 دقيقة) عبر المجالات الأربعة الرسمية، مع دعم استراتيجيات الآلة الحاسبة البيانية Desmos.'
        }
      },
      {
        q: {
          en: 'How many SAT Math questions and printable books does ClipSAT offer?',
          ar: 'كم عدد أسئلة Digital SAT وكتب التدريب المتاحة في ClipSAT؟'
        },
        a: {
          en: `ClipSAT includes ${sCh} comprehensive chapters, 18 live explorers, ${sQ} adaptive chapter bank questions, 2,095 tiered Easy/Medium/Hard & Desmos SAT Suite CBT items, and printable PDF/Word course packs — free forever.`,
          ar: `يضم المسار ${sCh} فصلًا، و18 مستكشفًا تفاعليًا، و${sQ} سؤالًا في البنك التكيفي، إضافة إلى 2,095 سؤالًا متدرج الصعوبة وتكتيكات Desmos، وحزم كتب PDF قابلة للطباعة مجانًا.`
        }
      },
      {
        q: {
          en: 'Does ClipSAT also include Digital SAT Reading & Writing?',
          ar: 'هل يشمل ClipSAT قسم القراءة والكتابة الإنجليزية (Reading & Writing) لـ SAT الرقمي؟'
        },
        a: {
          en: 'Yes! ClipSAT offers a full Digital SAT Reading & Writing (SAT-RW) track covering Craft & Structure, Information & Ideas, Standard English Conventions, and Expression of Ideas across 8 chapters and 1,280 verified items.',
          ar: 'نعم، يتوفر مسار متكامل لقسم القراءة والكتابة لـ SAT الرقمي عبر 8 فصول و1,280 سؤالًا تدريبيًا مع اختبارات محاكاة.'
        }
      }
    ],
    igcse: [
      {
        q: {
          en: 'Which Cambridge IGCSE Mathematics (0580) papers are covered on ClipSAT?',
          ar: 'ما هي أوراق كامبريدج IGCSE 0580 التي يغطيها مسار ClipSAT؟'
        },
        a: {
          en: 'ClipSAT covers the complete 2025–2027 Cambridge 0580 syllabus for both Core and Extended tiers — including the non-calculator Paper 1 / Paper 2 rules and calculator Paper 3 / Paper 4 across 10 chapters, 15 explorers, and 1,511 verified questions.',
          ar: 'يغطي المسار المنهج الكامل لكامبريدج 0580 (الأساسي Core والموسّع Extended) بما يشمل أوراق بدون حاسبة (Paper 1/2) وأوراق بالحاسبة (Paper 3/4) عبر 10 فصول، و15 مستكشفًا، و1,511 سؤالًا موثقًا.'
        }
      },
      {
        q: {
          en: 'How many printable worksheets and full exam papers are in IGCSE 0580?',
          ar: 'كم عدد أوراق العمل ونماذج الاختبارات المتوفرة لـ IGCSE 0580؟'
        },
        a: {
          en: `The IGCSE 0580 library ships ${iWs} topical worksheets with worked answer keys alongside ${iEx} Cambridge 0580 Core & Extended printable exam papers and CBT simulator modes (${iTot} downloadable items total).`,
          ar: `تحتوي مكتبة IGCSE 0580 على ${iWs} أوراق عمل موضوعية بمفاتيح الحل إلى جانب ${iEx} نموذج اختبار كامبريدج 0580 للطباعة والمحاكاة الإلكترونية (${iTot} عنصرًا للتحميل).`
        }
      },
      {
        q: {
          en: 'Are Additional Mathematics (0606) and Edexcel IGCSE (4MA1) available too?',
          ar: 'هل يتوفر مسار الرياضيات الإضافية (0606) وإدكسل الدولية (4MA1) أيضًا؟'
        },
        a: {
          en: 'Yes — dedicated hubs for Additional Mathematics (0606 / 4PM1) and Pearson Edexcel IGCSE Math (4MA1 Foundation/Higher, Modular 4XMA1, and Math B 4MB1) link directly from the course tree.',
          ar: 'نعم، تتوفر بوابات مخصصة للرياضيات الإضافية (0606 / 4PM1) ورياضيات إدكسل الدولية (4MA1 الأساسي والمتقدم، المعياري، ورياضيات B).'
        }
      }
    ],
    calculator: [
      {
        q: {
          en: 'Does ClipSAT Exam Mode match the Digital SAT and AP Bluebook graphing calculator?',
          ar: 'هل يطابق وضع الاختبار في حاسبة ClipSAT آلة Desmos المعتمدة في SAT الرقمي واختبارات AP؟'
        },
        a: {
          en: 'Yes. Exam Mode enables the official restricted-function configuration (disabling image uploads, notes, folders, and extra menus while keeping graphing, intersections, extrema, sliders, and regression tables) so you can rehearse under real test-day rules.',
          ar: 'نعم، يفعّل وضع الاختبار الإعدادات المقيّدة الرسمية (تعطيل الصور والملاحظات والمجلدات مع إبقاء الرسم البياني ونقاط التقاطع والقيم العظمى وجداول الانحدار) للتدريب ببيئة مطابقة ليوم الاختبار.'
        }
      },
      {
        q: {
          en: 'Which probability distributions are supported in the Statistical Distributions Suite?',
          ar: 'ما هي التوزيعات الإحصائية المدعومة في حزمة التوزيعات؟'
        },
        a: {
          en: 'The built-in Distributions tab computes exact probabilities, critical cutoffs, z-scores, and shaded SVG curves for Normal CDF, Inverse Normal (invNorm), Binomial B(n, p), Poisson Po(λ), Student’s t(df), and Chi-Square χ²(df) — aligned with AP Statistics, Cambridge 9709 S1/S2, and IB Math AA/AI.',
          ar: 'تحسب حزمة التوزيعات الاحتمالات والقيم الحرجة والمنحنيات المظللة للتوزيع الطبيعي (Normal CDF) والطبيعي العكسي (invNorm) وذو الحدين B(n, p) وبواسون Po(λ) وتوزيع ستيودنت t ومربع كاي χ² بما يتوافق مع AP Statistics و Cambridge 9709 و IB.'
        }
      },
      {
        q: {
          en: 'Which standardized exams allow a graphing calculator versus strictly non-calculator testing?',
          ar: 'ما الاختبارات التي تسمح بالآلة الحاسبة البيانية وما الاختبارات التي تمنعها؟'
        },
        a: {
          en: 'Digital SAT Math, ACT Math, AP Calculus AB/BC (calculator sections), AP Precalculus, AP Statistics, and IB Math Paper 2/3 permit graphing calculators, whereas Saudi GAT Qudrat, SAAT Tahsili, GMAT Focus Quantitative Reasoning, and Cambridge IGCSE Paper 1/2 are strictly non-calculator.',
          ar: 'تسمح اختبارات SAT الرقمي و ACT و AP Calculus و AP Statistics و IB Paper 2/3 بالحاسبة البيانية، بينما تمنع اختبارات القدرات العامة والتحصيلي السعودي و GMAT الكمي وأوراق كامبريدج IGCSE 1/2 استخدام الحاسبة.'
        }
      }
    ]
  };
};
