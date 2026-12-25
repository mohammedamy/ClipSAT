#!/usr/bin/env python3
"""
Compresses Book PDFs, builds editable Word (.docx) editions, generates `{track}-rules-atlas.json`,
and generates virtualized CBT shard packs in `public/downloads/{track}/bank-packs/cbt/`
for `gmat` (pure QR), `gmatdi`, `gmatvr`, `est2phys`, `est2chem`, `est2bio`, `act2phys`, `act2chem`, `act2bio`.

Run with `/usr/bin/python3` (has PyMuPDF `fitz`):
  /usr/bin/python3 scripts/compile_gmat_and_science_docx_and_cbt.py [--track gmat,gmatdi,gmatvr,...]
"""
import json
import os
import re
import shutil
import sys
import zipfile
import fitz

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

import build_est_act_docx as docx_mod
import build_est_act_cbt_packs as cbt_mod

TMP_DIR = "/tmp/clipsat_gmat_sci_books"
LOCAL_TPL_DOCX = os.path.join(ROOT, "public", "downloads", "est", "bank-packs", "EST_1_Math_Preparation_Book_ClipSAT.docx")

META = {
    "gmat": {
        "prefix": "GMAT_Focus_Math",
        "prepTitle": "GMAT™ Focus Quantitative Reasoning — Preparation Book (225 Qs)",
        "prepTitleAr": "GMAT™ Focus الاستدلال الكمي — كتاب التأسيس والشرح الكامل (٢٢٥ سؤالاً)",
        "prepSub": "9 chapters on Arithmetic, Algebra, Exponents, Inequalities & Word Problems + 225 unique Qs",
        "prepSubAr": "٩ فصول في الحساب والجبر والأسس والمتباينات والمسائل اللفظية مع ٢٢٥ سؤال تدريب",
        "examsTitle": "GMAT™ Focus Quantitative Reasoning — 20 Timed Tests (420 Qs)",
        "examsTitleAr": "GMAT™ Focus الاستدلال الكمي — ٢٠ اختباراً موقّتاً (٤٢٠ سؤالاً)",
        "examsSub": "Model Tests 1–20 (21 Problem Solving Qs · 45 min · Strictly No Calculator)",
        "examsSubAr": "النماذج ١–٢٠ (٢١ سؤالاً كمياً · ٤٥ دقيقة · بدون آلة حاسبة)",
    },
    "gmatdi": {
        "prefix": "GMAT_Focus_DI",
        "prepTitle": "GMAT™ Focus Data Insights — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "GMAT™ Focus تحليل البيانات — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters covering DS, Table Analysis, Graphics, Two-Part & Multi-Source + 200 unique Qs",
        "prepSubAr": "٨ فصول تغطي كفاية البيانات والجداول والرسوم والتحليل ثنائي الأجزاء مع ٢٠٠ سؤال تدريب",
        "examsTitle": "GMAT™ Focus Data Insights — 20 Timed Tests (400 Qs)",
        "examsTitleAr": "GMAT™ Focus تحليل البيانات — ٢٠ اختباراً موقّتاً (٤٠٠ سؤال)",
        "examsSub": "Model Tests 1–20 (20 Qs · 45 min · On-Screen Calculator Permitted)",
        "examsSubAr": "النماذج ١–٢٠ (٢٠ سؤالاً · ٤٥ دقيقة · الحاسبة على الشاشة متاحة)",
    },
    "gmatvr": {
        "prefix": "GMAT_Focus_VR",
        "prepTitle": "GMAT™ Focus Verbal Reasoning — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "GMAT™ Focus الاستدلال اللفظي — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters on Critical Reasoning & Reading Comprehension (No SC) + 200 unique Qs",
        "prepSubAr": "٨ فصول في التفكير النقدي واستيعاب المقروء مع ٢٠٠ سؤال تدريب",
        "examsTitle": "GMAT™ Focus Verbal Reasoning — 20 Timed Tests (460 Qs)",
        "examsTitleAr": "GMAT™ Focus الاستدلال اللفظي — ٢٠ اختباراً موقّتاً (٤٦٠ سؤالاً)",
        "examsSub": "Model Tests 1–20 (23 CR & RC Qs · 45 min · No Calculator)",
        "examsSubAr": "النماذج ١–٢٠ (٢٣ سؤالاً · ٤٥ دقيقة · بدون آلة حاسبة)",
    },
    "est2phys": {
        "prefix": "EST_2_Physics",
        "prepTitle": "EST II Physics — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار EST II الفيزياء — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters across Mechanics, Waves, Optics, Circuits, EM, Fluids & Modern Physics + 200 Qs",
        "prepSubAr": "٨ فصول تغطي الميكانيكا والموجات والدوائر والمغناطيسية والحديثة مع ٢٠٠ سؤال تدريب",
        "examsTitle": "EST II Physics — 20 Timed Practice Papers (800 Qs)",
        "examsTitleAr": "اختبار EST II الفيزياء — ٢٠ نموذج تدريب موقّت (٨٠٠ سؤال)",
        "examsSub": "20 Papers (40 unique Qs each · Scientific Calculator · 200–800 scale)",
        "examsSubAr": "٢٠ نموذجاً (٤٠ سؤالاً فريداً لكل نموذج · حاسبة علمية · مقياس ٢٠٠–٨٠٠)",
    },
    "est2chem": {
        "prefix": "EST_2_Chemistry",
        "prepTitle": "EST II Chemistry — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار EST II الكيمياء — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters covering Bonding, Stoichiometry, Kinetics, Equilibrium, Redox & Organic + 200 Qs",
        "prepSubAr": "٨ فصول تغطي الروابط والحساب الكيميائي والاتزان والعضوية مع ٢٠٠ سؤال تدريب",
        "examsTitle": "EST II Chemistry — 20 Timed Practice Papers (800 Qs)",
        "examsTitleAr": "اختبار EST II الكيمياء — ٢٠ نموذج تدريب موقّت (٨٠٠ سؤال)",
        "examsSub": "20 Papers (40 unique Qs each · Scientific Calculator & Periodic Table · 200–800)",
        "examsSubAr": "٢٠ نموذجاً (٤٠ سؤالاً فريداً لكل نموذج · حاسبة وجدول دوري · ٢٠٠–٨٠٠)",
    },
    "est2bio": {
        "prefix": "EST_2_Biology",
        "prepTitle": "EST II Biology — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار EST II الأحياء — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters covering Biochemistry, Energetics, Genetics, Biotech, Evolution & Ecology + 200 Qs",
        "prepSubAr": "٨ فصول في الكيمياء الحيوية والطاقة والوراثة والتقانة الحيوية والبيئة مع ٢٠٠ سؤال",
        "examsTitle": "EST II Biology — 20 Timed Practice Papers (800 Qs)",
        "examsTitleAr": "اختبار EST II الأحياء — ٢٠ نموذج تدريب موقّت (٨٠٠ سؤال)",
        "examsSub": "20 Papers (40 unique Qs each · No Calculator · 200–800 scale)",
        "examsSubAr": "٢٠ نموذجاً (٤٠ سؤالاً فريداً لكل نموذج · بدون آلة حاسبة · ٢٠٠–٨٠٠)",
    },
    "act2phys": {
        "prefix": "ACT_2_Physics",
        "prepTitle": "ACT 2 Physics — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار ACT 2 الفيزياء — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters matching ACT International Subject Test Physics (1–36) + 200 unique Qs",
        "prepSubAr": "٨ فصول متوافقة مع اختبار ACT الدولي في الفيزياء مع ٢٠٠ سؤال تدريبي",
        "examsTitle": "ACT 2 Physics — 20 Timed Session Papers (760 Qs)",
        "examsTitleAr": "اختبار ACT 2 الفيزياء — ٢٠ جلسة تدريبية موقّتة (٧٦٠ سؤالاً)",
        "examsSub": "20 Papers (38 Qs per 45-min Session · Calculator Permitted · 1–36 scale)",
        "examsSubAr": "٢٠ جلسة (٣٨ سؤالاً في ٤٥ دقيقة · حاسبة معتمدة · مقياس ١–٣٦)",
    },
    "act2chem": {
        "prefix": "ACT_2_Chemistry",
        "prepTitle": "ACT 2 Chemistry — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار ACT 2 الكيمياء — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters matching ACT International Subject Test Chemistry (1–36) + 200 unique Qs",
        "prepSubAr": "٨ فصول متوافقة مع اختبار ACT الدولي في الكيمياء مع ٢٠٠ سؤال تدريبي",
        "examsTitle": "ACT 2 Chemistry — 20 Timed Session Papers (760 Qs)",
        "examsTitleAr": "اختبار ACT 2 الكيمياء — ٢٠ جلسة تدريبية موقّتة (٧٦٠ سؤالاً)",
        "examsSub": "20 Papers (38 Qs per 45-min Session · Calculator & Periodic Table · 1–36)",
        "examsSubAr": "٢٠ جلسة (٣٨ سؤالاً في ٤٥ دقيقة · حاسبة وجدول دوري · ١–٣٦)",
    },
    "act2bio": {
        "prefix": "ACT_2_Biology",
        "prepTitle": "ACT 2 Biology — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار ACT 2 الأحياء — كتاب التأسيس والشرح الكامل (٢٠٠ سؤال)",
        "prepSub": "8 chapters matching ACT International Subject Test Biology (1–36) + 200 unique Qs",
        "prepSubAr": "٨ فصول متوافقة مع اختبار ACT الدولي في الأحياء مع ٢٠٠ سؤال تدريبي",
        "examsTitle": "ACT 2 Biology — 20 Timed Session Papers (760 Qs)",
        "examsTitleAr": "اختبار ACT 2 الأحياء — ٢٠ جلسة تدريبية موقّتة (٧٦٠ سؤالاً)",
        "examsSub": "20 Papers (38 Qs per 45-min Session · No Calculator · 1–36 scale)",
        "examsSubAr": "٢٠ جلسة (٣٨ سؤالاً في ٤٥ دقيقة · بدون حاسبة · ١–٣٦)",
    },
    "apchem": {
        "prefix": "AP_Chemistry",
        "prepTitle": "AP® Chemistry — Complete CED Preparation Book (225 Qs)",
        "prepTitleAr": "كيمياء AP® — كتاب التأسيس والشرح الشامل (٢٢٥ سؤالاً)",
        "prepSub": "9 College Board CED units covering PES, VSEPR, IMFs, Kinetics, Equilibrium, Buffers & Electrochem + 225 Qs",
        "prepSubAr": "٩ وحدات وفق منهج College Board (طيف PES والروابط والحركية والاتزان والأحماض والكهروكيمياء) مع ٢٢٥ سؤالاً",
        "examsTitle": "AP® Chemistry — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "كيمياء AP® — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 Core MCQs · 60 min · Calculator & Periodic Table · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٦٠ دقيقة · الحاسبة والجدول الدوري · مقياس AP ١–٥)",
    },
    "apbio": {
        "prefix": "AP_Biology",
        "prepTitle": "AP® Biology — Complete CED Preparation Book (200 Qs)",
        "prepTitleAr": "أحياء AP® — كتاب التأسيس والشرح الشامل (٢٠٠ سؤال)",
        "prepSub": "8 College Board CED units covering Water Potential, Energetics, Signaling, Heredity, Evolution & Ecology + 200 Qs",
        "prepSubAr": "٨ وحدات وفق منهج College Board (الجهد المائي والطاقة والإشارة الخلوية والوراثة والتطور والبيئة) مع ٢٠٠ سؤال",
        "examsTitle": "AP® Biology — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "أحياء AP® — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 Core MCQs · 60 min · Calculator & Formulas Sheet · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٦٠ دقيقة · الحاسبة وورقة القوانين · مقياس AP ١–٥)",
    },
    "apphys1": {
        "prefix": "AP_Physics_1",
        "prepTitle": "AP® Physics 1 — Complete Preparation Book incl. Fluids (200 Qs)",
        "prepTitleAr": "فيزياء AP® 1 — كتاب التأسيس الشامل مع وحدة الموائع (٢٠٠ سؤال)",
        "prepSub": "8 Revised 2025–2026 CED units (Kinematics, Dynamics, Energy, Momentum, Torque, Rolling, SHM & Fluids) + 200 Qs",
        "prepSubAr": "٨ وحدات وفق المنهج المحدّث ٢٠٢٥–٢٠٢٦ (الحركة والقوى والطاقة والزخم والدوران والموائع) مع ٢٠٠ سؤال",
        "examsTitle": "AP® Physics 1 — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "فيزياء AP® 1 — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 80 min Revised CED · Calculator & Equation Sheet · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٨٠ دقيقة · الحاسبة وورقة القوانين · مقياس AP ١–٥)",
    },
    "apphys2": {
        "prefix": "AP_Physics_2",
        "prepTitle": "AP® Physics 2 — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "فيزياء AP® 2 — كتاب التأسيس والشرح الشامل (٢٠٠ سؤال)",
        "prepSub": "Units 9–15 + Experimental Linearization (Thermo, Electrostatics, RC Circuits, Magnetism, Optics, Quantum) + 200 Qs",
        "prepSubAr": "الوحدات ٩–١٥ وتصميم التجارب (الحرارة والكهرباء الساكنة ودوائر RC والمغناطيسية والبصريات والكم) مع ٢٠٠ سؤال",
        "examsTitle": "AP® Physics 2 — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "فيزياء AP® 2 — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 80 min Revised CED · Calculator & Equation Sheet · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٨٠ دقيقة · الحاسبة وورقة القوانين · مقياس AP ١–٥)",
    },
    "apphyscm": {
        "prefix": "AP_Physics_C_Mech",
        "prepTitle": "AP® Physics C: Mechanics — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "فيزياء AP® C الميكانيكا — كتاب التأسيس الشامل (٢٠٠ سؤال)",
        "prepSub": "8 Calculus-Based chapters (Differential Kinematics, Drag ODEs, Potential Wells, CM/I Integrals, SHM, Orbits) + 200 Qs",
        "prepSubAr": "٨ فصول بالتفاضل والتكامل (الحركة التفاضلية ومعادلات المقاومة وبئر الجهد وتكاملات الكتلة والمدارات) مع ٢٠٠ سؤال",
        "examsTitle": "AP® Physics C: Mechanics — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "فيزياء AP® C الميكانيكا — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 80 min Revised CED · Calculator & Equation Sheet · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٨٠ دقيقة · الحاسبة وورقة القوانين · مقياس AP ١–٥)",
    },
    "apphyscem": {
        "prefix": "AP_Physics_C_EM",
        "prepTitle": "AP® Physics C: E&M — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "فيزياء AP® C الكهرباء والمغناطيسية — كتاب التأسيس (٢٠٠ سؤال)",
        "prepSub": "8 Calculus-Based chapters (Charge Integrals, Gauss, Conductors, Dielectrics, RC/RL/LC ODEs, Biot-Savart, Maxwell) + 200 Qs",
        "prepSubAr": "٨ فصول بالتفاضل والتكامل (تكاملات الشحنة وغاوس والموصلات والعوازل ودوائر RC/RL/LC وأمبير وماكسويل) مع ٢٠٠ سؤال",
        "examsTitle": "AP® Physics C: E&M — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "فيزياء AP® C الكهرباء والمغناطيسية — ٢٠ اختباراً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 80 min Revised CED · Calculator & Equation Sheet · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٨٠ دقيقة · الحاسبة وورقة القوانين · مقياس AP ١–٥)",
    },
    "apush": {
        "prefix": "AP_US_History",
        "prepTitle": "AP® U.S. History (APUSH) — Complete CED Preparation Book (225 Qs)",
        "prepTitleAr": "تاريخ الولايات المتحدة AP® — كتاب التأسيس والشرح الشامل (٢٢٥ سؤالاً)",
        "prepSub": "All 9 College Board CED Periods (1491–Present) with HIPP Sourcing, Chronology & 225 Unique Qs",
        "prepSubAr": "الفترات التسع المعتمدة من College Board (1491–الحاضر) مع تحليل HIPP و ٢٢٥ سؤالاً فريداً",
        "examsTitle": "AP® U.S. History (APUSH) — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "تاريخ الولايات المتحدة AP® — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 Core MCQs · 45 min · Strictly No Calculator · AP 1–5)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٤٥ دقيقة · بدون آلة حاسبة · مقياس AP ١–٥)",
    },
    "aqao": {
        "prefix": "AQA_GCSE_Math",
        "prepTitle": "GCE AQA O-Level / GCSE Math — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "رياضيات AQA للمستوى العادي GCSE / IGCSE — كتاب التأسيس الشامل (٢٠٠ سؤال)",
        "prepSub": "UK AQA 8300 + OxfordAQA 9260 & Revised 9233 (8 Chapters, Matrices & Intro Calculus + 200 Qs)",
        "prepSubAr": "AQA البريطانية 8300 وأوكسفورد AQA الدولية 9260 و9233 المعدّل مع ٢٠٠ سؤال",
        "examsTitle": "GCE AQA O-Level / GCSE Math — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "رياضيات AQA للمستوى العادي GCSE / IGCSE — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 90 min · 8300 P1 No-Calc / Calc Papers · Grades 9–1)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٩٠ دقيقة · درجات ٩–١)",
    },
    "aqaas": {
        "prefix": "AQA_AS_Math",
        "prepTitle": "GCE AQA AS Level Math — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "رياضيات AQA المستوى التكميلي AS — كتاب التأسيس الشامل (٢٠٠ سؤال)",
        "prepSub": "UK AQA AS 7356 + OxfordAQA 9660 & Revised 9760 Units 1–3 (Pure, Mech & Stats + 200 Qs)",
        "prepSubAr": "AQA AS 7356 وأوكسفورد AQA 9660 و9760 المعدّل (الوحدات 1–3) مع ٢٠٠ سؤال",
        "examsTitle": "GCE AQA AS Level Math — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "رياضيات AQA المستوى التكميلي AS — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 90 min · Calculator Permitted · Grades A–E)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ٩٠ دقيقة · بالحاسبة · درجات A–E)",
    },
    "aqaa2": {
        "prefix": "AQA_A2_Math",
        "prepTitle": "GCE AQA A2 Level Math — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "رياضيات AQA المستوى المتقدم A2 — كتاب التأسيس الشامل (٢٠٠ سؤال)",
        "prepSub": "UK AQA A-level 7357 + OxfordAQA 9660 & Revised 9760 Units 4–6 (Pure, Mech & Stats + 200 Qs)",
        "prepSubAr": "AQA A2 7357 وأوكسفورد AQA 9660 و9760 المعدّل (الوحدات 4–6) مع ٢٠٠ سؤال",
        "examsTitle": "GCE AQA A2 Level Math — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "رياضيات AQA المستوى المتقدم A2 — ٢٠ اختباراً موقّتاً (٨٠٠ سؤال)",
        "examsSub": "20 Disjoint Exams (40 MCQs · 120 min · Calculator Permitted · Grades A*–E)",
        "examsSubAr": "٢٠ نموذجاً فريداً (٤٠ سؤالاً · ١٢٠ دقيقة · بالحاسبة · درجات A*–E)",
    },
}


def patch_header_xml(docx_path: str, header_title: str) -> None:
    tmp_out = docx_path + ".hdr.docx"
    with zipfile.ZipFile(docx_path, "r") as zin, zipfile.ZipFile(tmp_out, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename == "word/header1.xml":
                xml_txt = data.decode("utf-8")
                xml_txt = xml_txt.replace("EST I Mathematics: Complete Preparation Edition", docx_mod.xml_esc(header_title))
                xml_txt = xml_txt.replace("Qudrat 1 GAT: Quantitative", docx_mod.xml_esc(header_title))
                data = xml_txt.encode("utf-8")
            zout.writestr(item, data)
    shutil.move(tmp_out, docx_path)


def compress_pdf_inplace(pdf_path: str) -> float:
    doc = fitz.open(pdf_path)
    tmp_pdf = pdf_path + ".tmp.pdf"
    doc.save(tmp_pdf, garbage=4, deflate=True, use_objstms=1)
    doc.close()
    shutil.move(tmp_pdf, pdf_path)
    return os.path.getsize(pdf_path) / (1024 * 1024)


def main():
    tracks = list(META.keys())
    if "--track" in sys.argv:
        ti = sys.argv.index("--track")
        if ti + 1 < len(sys.argv):
            tracks = [t.strip() for t in sys.argv[ti + 1].split(",") if t.strip()]

    with zipfile.ZipFile(LOCAL_TPL_DOCX, "r") as ztpl:
        tpl_files = {n: ztpl.read(n) for n in ztpl.namelist()}
    merged_styles = tpl_files["word/styles.xml"]
    media_bytes = {}
    png_cache = {}

    for track in tracks:
        meta = META[track]
        data = json.load(open(os.path.join(TMP_DIR, f"{track}.json"), "r", encoding="utf-8"))
        fig_map = data["figMap"]
        for _fk, _fv in fig_map.items():
            raw_svg = _fv.get("svg") or ""
            if raw_svg and not _fv.get("isTable"):
                m = re.search(r"<svg\b[\s\S]*?</svg>", raw_svg, flags=re.IGNORECASE)
                if m:
                    raw_svg = m.group(0)
                _fv["svg"] = cbt_mod._resolve_svg_css_vars(raw_svg)

        prep_book = data["prepBook"]
        exams_book = data["examsBook"]
        out_dir = os.path.join(ROOT, "public", "downloads", track, "bank-packs")
        cbt_dir = os.path.join(out_dir, "cbt")
        if os.path.isdir(cbt_dir):
            shutil.rmtree(cbt_dir)
        os.makedirs(cbt_dir, exist_ok=True)

        file_names = {}
        for key, book_obj, suffix in (
            ("prep", prep_book, "Preparation_Book_ClipSAT"),
            ("exams", exams_book, "20_Practice_Exams_ClipSAT"),
        ):
            pdf_name = f"{meta['prefix']}_{suffix}.pdf"
            docx_name = f"{meta['prefix']}_{suffix}.docx"
            pdf_path = os.path.join(out_dir, pdf_name)
            docx_path = os.path.join(out_dir, docx_name)
            pdf_mb = compress_pdf_inplace(pdf_path)
            docx_mod.build_docx_file(book_obj, fig_map, docx_path, tpl_files, merged_styles, media_bytes)
            patch_header_xml(docx_path, book_obj["headerTitle"])
            docx_mb = os.path.getsize(docx_path) / (1024 * 1024)
            print(f"  ✓ [{track}] {pdf_name} ({pdf_mb:.2f} MB) + {docx_name} ({docx_mb:.2f} MB)")
            file_names[key] = (pdf_name, docx_name)

        rules_atlas = []
        prep_chapters = []
        prep_items = []
        prep_idx = 0
        for ch in prep_book["chapters"]:
            ch_num = ch["chNum"]
            ch_title = ch["title"]
            ch_rules = ch.get("rules") or []
            first_rule_title = ch_rules[0]["label"] if ch_rules else f"Chapter {ch_num} Core Rules"
            first_rule_body = cbt_mod.md_to_html(ch_rules[0]["body"]) if ch_rules else ""
            for r_i, r in enumerate(ch_rules):
                rules_atlas.append({
                    "id": f"{track}-ch{ch_num}-r{r_i + 1}",
                    "chapter": ch_title,
                    "title": r["label"],
                    "body": cbt_mod.md_to_html(r["body"]),
                })
            prep_chapters.append({"idx": ch_num, "title": ch_title, "title_ar": ch_title})
            for qi, q in enumerate(ch["practiceQuestions"]):
                rendered = cbt_mod.rasterize_svg(q.get("figId"), fig_map, png_cache)
                stem_html = cbt_mod.md_to_html(q["text"])
                fig_obj = None
                if rendered and rendered.get("isTable"):
                    stem_html += rendered["html"]
                elif rendered:
                    fig_obj = {"src": rendered["src"], "w": rendered["w"], "h": rendered["h"]}
                prep_items.append({
                    "idx": prep_idx,
                    "id": q["id"],
                    "qLabel": f"Ch{ch_num}-Q{qi + 1}",
                    "chapter": ch_title,
                    "chapter_ar": ch_title,
                    "section": q.get("difficulty", "medium").title(),
                    "ruleId": f"{track}-ch{ch_num}-r1" if ch_rules else "",
                    "domain": q.get("domain") or "Core Concepts",
                    "difficulty": q.get("difficulty") or "medium",
                    "text": stem_html,
                    "choices": [cbt_mod.md_to_html(c) for c in q["choices"]],
                    "answer": int(q.get("answer", 0)),
                    "sol": cbt_mod.md_to_html(q.get("sol") or ""),
                    "isQC": False,
                    "rule_title": first_rule_title if ch_rules else "",
                    "rule_body": first_rule_body if ch_rules else "",
                    "fig": fig_obj,
                })
                prep_idx += 1

        exams_chapters = []
        exams_items = []
        ex_idx = 0
        for ex in exams_book["exams"]:
            ex_num = ex["examNum"]
            ex_title = ex["title"]
            exams_chapters.append({"idx": ex_num, "title": ex_title, "title_ar": f"النموذج {ex_num}"})
            for qi, q in enumerate(ex["questions"]):
                rendered = cbt_mod.rasterize_svg(q.get("figId"), fig_map, png_cache)
                stem_html = cbt_mod.md_to_html(q["text"])
                fig_obj = None
                if rendered and rendered.get("isTable"):
                    stem_html += rendered["html"]
                elif rendered:
                    fig_obj = {"src": rendered["src"], "w": rendered["w"], "h": rendered["h"]}
                exams_items.append({
                    "idx": ex_idx,
                    "id": q["id"],
                    "qLabel": f"T{ex_num}-Q{qi + 1}",
                    "chapter": ex_title,
                    "chapter_ar": f"النموذج {ex_num}",
                    "section": q.get("sectionTag") or "Timed Model Test",
                    "ruleId": "",
                    "domain": q.get("domain") or "Core Concepts",
                    "difficulty": q.get("difficulty") or "medium",
                    "text": stem_html,
                    "choices": [cbt_mod.md_to_html(c) for c in q["choices"]],
                    "answer": int(q.get("answer", 0)),
                    "sol": cbt_mod.md_to_html(q.get("sol") or ""),
                    "isQC": False,
                    "rule_title": "",
                    "rule_body": "",
                    "fig": fig_obj,
                })
                ex_idx += 1

        with open(os.path.join(cbt_dir, f"{track}-rules-atlas.json"), "w", encoding="utf-8") as f:
            json.dump({"track": track, "rules": rules_atlas}, f, ensure_ascii=False, separators=(",", ":"))

        prep_summary = cbt_mod.build_pack_shards(
            track, "prep", meta["prepTitle"], meta["prepTitleAr"], meta["prepSub"], meta["prepSubAr"],
            "course", file_names["prep"][0], file_names["prep"][1], prep_chapters, prep_items, cbt_dir
        )
        exams_summary = cbt_mod.build_pack_shards(
            track, "exams", meta["examsTitle"], meta["examsTitleAr"], meta["examsSub"], meta["examsSubAr"],
            "tests", file_names["exams"][0], file_names["exams"][1], exams_chapters, exams_items, cbt_dir
        )
        manifest = {
            "track": track,
            "totalQuestions": prep_summary["total"] + exams_summary["total"],
            "totalFigures": prep_summary["figCount"] + exams_summary["figCount"],
            "totalRules": len(rules_atlas),
            "packs": [prep_summary, exams_summary],
        }
        with open(os.path.join(cbt_dir, "packs-manifest.json"), "w", encoding="utf-8") as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
        print(f"  ✓ [{track}] CBT shards built: {manifest['totalQuestions']} Qs, {manifest['totalFigures']} figures, {manifest['totalRules']} rules")


if __name__ == "__main__":
    main()
