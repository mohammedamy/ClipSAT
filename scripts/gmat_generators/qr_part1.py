"""GMAT Focus QR Part 1 generators: gmat-about (40), gmat-number-properties (165), gmat-percents-ratios-rates (165)."""

from __future__ import annotations
import math
import sympy as sp
from .common import (
    ORGS, UNITS_CYCLE,
    poss, indef, place_choices, wrap_qr_frame,
    distinct_int_distractors, distinct_frac_distractors, fmt_frac, make_item,
)

RATE_SETTINGS = [
    ('logistics hub', 'مركز لوجستي', 'freight pallets', 'منصات شحن'),
    ('solar plant', 'محطة شمسية', 'megawatt blocks', 'وحدات طاقة'),
    ('research lab', 'مختبر أبحاث', 'assay batches', 'دفعات فحص'),
    ('fulfillment center', 'مستودع تجهيز', 'parcel crates', 'صناديق طرود'),
    ('financial desk', 'مكتب مالي', 'audit portfolios', 'محافظ تدقيق'),
    ('automated refinery', 'مصفاة آلية', 'chemical drums', 'براميل معالجة'),
    ('telecom exchange', 'مقسم اتصالات', 'fiber trunks', 'حزم ألياف'),
    ('cloud cluster', 'عنقود سحابي', 'compute nodes', 'عقد معالجة'),
]


def build_about_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    pacing_contexts = [
        ('morning diagnostic drill', 'تدريب صباحي تشخيصي', 18, 9),
        ('evening timed sprint', 'جلسة توقيت مسائية', 24, 11),
        ('adaptive benchmark module', 'وحدة قياس تكيّفية', 15, 7),
        ('mock Quantitative trial', 'محاكاة قسم كمي', 27, 13),
        ('mixed Data Insights set', 'مجموعة تحليل بيانات', 30, 14),
        ('final pacing rehearsal', 'مراجعة توقيت نهائية', 21, 10),
        ('timed quantitative checkpoint', 'نقطة فحص كمية', 16, 8),
        ('executive prep block', 'حصة إعداد متقدمة', 25, 12),
        ('afternoon simulation round', 'جولة محاكاة مسائية', 12, 5),
        ('section recovery session', 'جلسة ضبط الإيقاع', 33, 15),
    ]
    for k in range(40):
        diff = 'easy' if k < 14 else ('medium' if k < 27 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 4
        vi = k // 4
        fig = None

        if fam == 0:
            ctx_en, ctx_ar, used_m, done_q = pacing_contexts[vi % len(pacing_contexts)]
            is_qr = (vi % 2 == 0)
            total_q = 21 if is_qr else 20
            sec_name_en = 'Quantitative Reasoning' if is_qr else 'Data Insights'
            sec_name_ar = 'الاستدلال الكمي' if is_qr else 'تحليل البيانات'
            rem_q = total_q - done_q
            rem_m = 45 - used_m
            sec_per_q = round((rem_m * 60) / rem_q)
            ans_s = f'\\({sec_per_q}\\)'
            dists = distinct_int_distractors(sec_per_q, [-20, 15, 30], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a candidate at {org_en} completes {done_q} of {total_q} {sec_name_en} items in {used_m} minutes',
                f'out of 45 allotted minutes across {total_q} items in {sec_name_en}, {used_m} minutes pass on {done_q} problems during {indef(ctx_en)} {ctx_en}',
                f'{done_q} responses are submitted in {used_m} minutes inside {poss(org_en)} 45-minute {sec_name_en} block ({total_q} total)',
                f'an examinee reaches item {done_q} of {total_q} in {sec_name_en} with {rem_m} minutes left on the clock',
            ]
            asks = [
                f'average seconds remaining per question over the final {rem_q} questions',
                f'exact pacing allowance (nearest integer seconds/item) for the remaining {rem_q} items',
                f'target number of seconds each of the remaining {rem_q} prompts receives',
                f'remaining budget per item in seconds for questions {done_q + 1} through {total_q}',
            ]
            qe = wrap_qr_frame(vi + 1, org_en, conds[vi % 4], asks[(vi // 2) % 4])
            qa = f'في {ctx_ar} لمجموعة {org_ar} ضمن قسم {sec_name_ar} ({total_q} سؤالاً في ٤٥ دقيقة)، أنهى متدرب {done_q} سؤالاً في {used_m} دقيقة. كم ثانية تقريباً تتبقى لكل من الأسئلة الـ {rem_q} المتبقية؟'
            se = f'Remaining time equals \\(45 - {used_m} = {rem_m}\\) minutes (\\({rem_m*60}\\) seconds) for \\({rem_q}\\) remaining items: \\({rem_m*60} \\div {rem_q} \\approx {sec_per_q}\\) seconds/Q.'
            sa = f'الوقت المتبقي {rem_m} دقيقة لـ {rem_q} سؤالاً، أي نحو {sec_per_q} ثانية لكل سؤال.'
            cert = f'EXPECTED = {sec_per_q}'

        elif fam == 1:
            q_s = 74 + (k % 15)
            v_s = 76 + ((k * 3) % 13)
            d_s = 75 + ((k * 5) % 14)
            sec_sum = q_s + v_s + d_s
            raw_tot = 205 + ((sec_sum - 180) / 90.0) * 600.0
            scaled = int(min(805, max(205, round((raw_tot - 5) / 10.0) * 10 + 5)))
            ans_s = f'\\({scaled}\\)'
            dists = distinct_int_distractors(scaled, [-20, 20, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'bars',
                'title': f'Scores {q_s}/{v_s}/{d_s} ({org_en})',
                'xlabel': 'Section',
                'ylabel': 'Score (60-90)',
                'bars': [
                    {'label': 'Quant', 'value': q_s},
                    {'label': 'Verbal', 'value': v_s},
                    {'label': 'Data Insights', 'value': d_s, 'highlight': True},
                ],
            }
            conds = [
                f'a candidate scores Quantitative {q_s}, Verbal {v_s}, and Data Insights {d_s} on the plotted bar summary',
                f'the illustrated profile lists three 60–90 section marks ({q_s}, {v_s}, and {d_s}) for an applicant',
                f'section scores from the figure stand at {q_s} (QR), {v_s} (VR), and {d_s} (DI)',
                f'a linear map converts section sums on [180, 270] onto [205, 805] for marks {q_s}, {v_s}, {d_s}',
            ]
            asks = [
                'projected GMAT Focus Total Score rounded to the nearest value ending in 5',
                'corresponding composite score on GMAC’s 205–805 scale',
                'expected overall Focus Edition score',
                'composite score ending in 5 from the three charted sections',
            ]
            qe = wrap_qr_frame(vi + 3, org_en, conds[vi % 4], asks[(vi // 2) % 4])
            qa = f'يوضح المخطط درجات متقدم لدى {org_ar}: الكمي {q_s}، اللفظي {v_s}، وتحليل البيانات {d_s}. ما الدرجة الكلية المتوقعة على المقياس ٢٠٥–٨٠٥؟'
            se = f'Section sum \\(= {q_s} + {v_s} + {d_s} = {sec_sum}\\); mapping linearly onto 205–805 yields {scaled}.'
            sa = f'مجموع الأقسام {sec_sum} وبالتحويل الخطي تقترب الدرجة الكلية من {scaled}.'
            cert = f'EXPECTED = {scaled}'

        elif fam == 2:
            policy_cases = [
                ('may an examinee revise after submitting all 21 Quantitative items before closing the section?', 'بكم إجابة يسمح النظام بتعديلها بعد إنهاء قسم الاستدلال الكمي؟', '\\(3\\) answers maximum', '٣ إجابات كحد أقصى', [('\\(5\\) answers maximum', '٥ إجابات كحد أقصى'), ('Unlimited changes within time', 'تعديلات غير محدودة'), ('\\(1\\) change per section', 'تعديل واحد فقط')], 'GMAC limits Question Review edits strictly to 3 answers per section.', 'يقتصر التعديل في GMAT Focus على ٣ إجابات كحد أقصى لكل قسم.'),
                ('is available exclusively inside Data Insights rather than Quantitative Reasoning?', 'ما الأداة أو الصيغة المتاحة حصرياً في قسم تحليل البيانات دون الكمي؟', 'On-screen calculator & Data Sufficiency', 'الحاسبة على الشاشة وكفاية البيانات', [('Printable geometry formula sheet', 'ورقة قوانين هندسة مستوية'), ('Two-hour essay workspace', 'مساحة كتابة مقال تحليلي'), ('Negative multiple-choice guessing deduction', 'خصم نقاط إضافي على التخمين الخاطئ')], 'Data Insights includes the on-screen calculator and Data Sufficiency; QR has neither.', 'يجمع قسم تحليل البيانات بين الحاسبة على الشاشة وأسئلة كفاية البيانات.'),
                ('carries the steepest scoring penalty when the 45-minute QR timer runs out?', 'ما التصرف الذي يفرض أكبر عقوبة على الدرجة عند انتهاء وقت الكمي؟', 'Leaving the final 3 items blank', 'ترك الأسئلة الثلاثة الأخيرة دون إجابة', [('Submitting rapid educated guesses', 'إرسال تخمينات سريعة مدروسة'), ('Editing 2 bookmarked items', 'تعديل سؤالين مميزين بعلامة'), ('Skipping break periods between sections', 'تخطي الاستراحة بين الأقسام')], 'GMAC penalizes unanswered items severely compared to wrong guesses.', 'تُعاقَب الأسئلة المتروكة فارغة بشدة أكبر من الإجابات المخمنة.'),
                ('did GMAC remove completely from Quantitative Reasoning in GMAT Focus Edition?', 'أي فرع رياضي أُلغي بشكل منفصل من قسم الكمي في GMAT Focus؟', 'Standalone Euclidean plane geometry', 'الهندسة الإقليدية المستوية المنفصلة', [('Coordinate plane slope problems', 'معادلات الميل والخط المستقيم'), ('Two-set Venn overlap counts', 'أشكال فن وتقاطع المجموعات'), ('Prime factorization and remainders', 'التحليل الأولي وبواقي القسمة')], 'Standalone plane geometry dropped from QR, while coordinate geometry remained.', 'أُلغيت الهندسة المستوية المنفصلة بينما بقيت الهندسة الإحداثية.'),
                ('best describes when a Quantitative item stalls past 2 minutes 30 seconds?', 'ما القرار التكتيكي الأفضل عند تعثر سؤال كمي لأكثر من دقيقتين ونصف؟', 'Eliminate outliers, guess, bookmark & move on', 'استبعاد الخيارات البعيدة والتخمين والتمييز والانتقال', [('Spend 5 full minutes to ensure 100%', 'إنفاق ٥ دقائق كاملة لضمان الدرجة'), ('Leave it blank and submit empty section', 'ترك السؤال فارغاً دون تحديد أي خيار'), ('Reset the computer exam software timer', 'محاولة إعادة ضبط مؤقت الاختبار')], 'Stalling jeopardizes section completion and harms adaptive recovery.', 'إضاعة الوقت على سؤال واحد يهدد إنهاء القسم بالكامل.'),
                ('correctly pairs section item count and timing for Data Insights?', 'ما العدد الرسمي للأسئلة والزمن في قسم تحليل البيانات؟', '20 questions · 45 minutes', '٢٠ سؤالاً · ٤٥ دقيقة', [('21 questions · 45 minutes', '٢١ سؤالاً · ٤٥ دقيقة'), ('23 questions · 45 minutes', '٢٣ سؤالاً · ٤٥ دقيقة'), ('31 questions · 62 minutes', '٣١ سؤالاً · ٦٢ دقيقة')], 'Data Insights contains 20 items over 45 minutes (2.25 min/Q).', 'يضم قسم تحليل البيانات ٢٠ سؤالاً في ٤٥ دقيقة.'),
                ('reflects a valid GMAT Focus Total Score increment?', 'أي مما يلي يمثل درجة كلية صالحة وفق مقياس GMAT Focus الرسمي؟', '685 (always ends in 5 on 205–805)', '685 (تنتهي دائماً بالرقم ٥ بين ٢٠٥ و٨٠٥)', [('700 (ends in zero on Classic GMAT)', '700 (من المقياس القديم الذي ينتهي بصفر)'), ('195 (below official 205 floor)', '195 (أقل من الحد الأدنى ٢٠٥)'), ('820 (exceeds official 805 ceiling)', '820 (أعلى من الحد الأقصى ٨٠٥)')], 'Official GMAT Focus Total Scores run 205 to 805 in 10-point increments ending in 5.', 'تمتد الدرجة الكلية في النظام الجديد من ٢٠٥ إلى ٨٠٥ وتنتهي بالرقم ٥ دائماً.'),
                ('must stay fixed once an examinee answers a question and advances during the first pass?', 'ما القاعدة الصارمة للتنقل قبل الوصول إلى شاشة مراجعة القسم؟', 'Backtracking waits until all questions finish', 'العودة والتعديل يتمان بعد إنهاء جميع أسئلة القسم', [('Questions can be skipped without selecting any choice', 'يمكن تخطي أي سؤال دون اختيار إجابة'), ('Review allows infinite edits across every question', 'تسمح المراجعة بتعديل جميع الأسئلة بلا حد'), ('Calculators unlock for QR questions 15–21', 'تُفتح الآلة الحاسبة لآخر ٧ أسئلة في الكمي')], 'An answer must be selected to advance; editing (up to 3) unlocks after completing the final item.', 'يجب اختيار إجابة للانتقال، وتُفتح المراجعة لتعديل حتى ٣ أسئلة بعد آخر سؤال.'),
                ('is true regarding the GMAT Focus Section Order selector?', 'ما الصحيح حول اختيار ترتيب الأقسام أثناء جلسة GMAT Focus؟', 'Any of the 6 permutations of QR, DI, Verbal', 'أي ترتيب من التباديل الستة للأقسام الثلاثة', [('Always fixed as Verbal first only', 'ترتيب ثابت يبدأ باللفظي فقط دائماً'), ('Always fixed as DI before QR', 'يجب بدء تحليل البيانات قبل الكمي دائماً'), ('Candidate chooses only between 2 fixed orders', 'يقتصر الاختيار على ترتيبين فقط')], 'GMAT Focus lets test-takers pick any of the 3! = 6 section sequences.', 'يختار المتقدم أي ترتيب من التباديل الستة الممكنة للأقسام الثلاثة.'),
                ('summarizes score calculation differences for Multi-Source Reasoning vs QR?', 'ما السمة المميزة لحساب الدرجات في أسئلة تحليل البيانات متعددة الأجزاء؟', 'All sub-prompts must be right for credit', 'تتطلب الإجابة الصحيحة إتقان جميع الأجزاء المرتبطة بالسؤال', [('Partial credit is awarded per column automatically', 'تُمنح درجة جزئية تلقائياً لكل عمود'), ('Wrong guesses subtract 0.25 penalty points', 'تُخصم ربع نقطة لكل تخمين خاطئ'), ('Calculators are disabled during MSR tabs', 'تُعطل الحاسبة في تبويبات MSR')], 'Multi-part DI items require getting every component within the question right; no partial credit.', 'لا تمنح GMAC نقاطاً جزئية داخل السؤال الواحد متعدد الأجزاء.'),
            ]
            p_en, p_ar, ans_en, ans_ar, dist_list, se, sa = policy_cases[vi % len(policy_cases)]
            ch, cha = place_choices(ans_en, ans_ar, dist_list, t_idx)
            qe = f'During {poss(org_en)} GMAT Focus orientation briefing, which response accurately answers: Which option {p_en}'
            qa = f'خلال الجلسة التعريفية لدى {org_ar} لاختبار GMAT Focus، {p_ar}'
            cert = None

        else:
            goal = min(755, 555 + vi * 20)
            sec_needed = round(180 + ((goal - 205) / 600.0) * 90)
            q_known = 76 + (k % 8)
            v_known = 77 + (vi % 7)
            di_needed = sec_needed - q_known - v_known
            ans_s = f'\\({di_needed}\\)'
            dists = distinct_int_distractors(di_needed, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a candidate wants a combined 3-section sum of {sec_needed} (targeting {goal}) and records {q_known} in QR and {v_known} in Verbal',
                f'advisors set a goal total of {goal} (requiring {sec_needed} section points) while QR equals {q_known} and Verbal equals {v_known}',
                f'to hit composite score {goal} via sum {sec_needed}, an applicant starts with Quantitative {q_known} and Verbal {v_known}',
                f'the required sum across three GMAT Focus sections is {sec_needed} for {goal} overall, given QR = {q_known} and VR = {v_known}',
            ]
            asks = [
                'Data Insights section score needed to achieve that target',
                'minimum DI score completing the composite goal',
                'required third section score on the 60–90 scale',
                'exact Data Insights mark balancing the target sum',
            ]
            qe = wrap_qr_frame(vi + 7, org_en, conds[vi % 4], asks[(vi // 2) % 4])
            qa = f'لبلوغ مجموع أقسام قدره {sec_needed} لتحقيق درجة {goal} في استشارات {org_ar}، إذا حصل متقدم على {q_known} في الكمي و{v_known} في اللفظي، فما درجة تحليل البيانات المطلوبة؟'
            se = f'Subtract known scores from {sec_needed}: \\({sec_needed} - {q_known} - {v_known} = {di_needed}\\).'
            sa = f'نطرح الدرجتين من المجموع المطلوب: {di_needed}.'
            cert = f'EXPECTED = {di_needed}'

        item = make_item(start_idx + k, 'gmat-about', fam + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Review official GMAC Focus 45-min section structure.', 'Distinguish QR (21 Qs, No Calc) from DI (20 Qs, Calc).', 'Apply linear score scaling or pacing subtraction carefully.'],
                         ['راجع هيكل 45 دقيقة المعتمد من GMAC.', 'فرّق بين الكمي (٢١ بدون حاسبة) وتحليل البيانات (٢٠ بالحاسبة).', 'طبّق التحويل الخطي أو طرح الزمن بدقة.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_num_prop_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        sub = k % 21
        var_i = k // 21
        org_en, org_ar = ORGS[k % len(ORGS)]
        cert = None
        fig = None

        if sub == 0:
            b1 = [2, 3, 7, 8, 2, 3, 7, 8][var_i % 8]
            b2 = [7, 8, 3, 2, 9, 4, 2, 3][var_i % 8]
            e1, e2 = 17 + k, 23 + 2 * var_i
            u1, u2 = UNITS_CYCLE[b1][(e1 - 1) % 4], UNITS_CYCLE[b2][(e2 - 1) % 4]
            ans = (u1 * u2) % 10
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [d for d in range(1, 10) if d != ans][:3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({b1}**{e1} * {b2}**{e2}) % 10'
            qe = [
                f'Without a calculator, find the units digit of the integer product \\({b1}^{{{e1}}} \\times {b2}^{{{e2}}}\\).',
                f'What numeral occupies the ones place when \\({b1}^{{{e1}}} \\cdot {b2}^{{{e2}}}\\) is expanded in base 10?',
                f'Compute the remainder modulo 10 of the exponential product \\({b1}^{{{e1}}} \\cdot {b2}^{{{e2}}}\\).',
                f'A benchmark code at {org_en} equals \\({b1}^{{{e1}}} \\times {b2}^{{{e2}}}\\). Which digit appears at its rightmost position?',
                f'Determine the terminating units digit produced by multiplying \\({b1}^{{{e1}}}\\) and \\({b2}^{{{e2}}}\\).',
                f'Identify the final decimal digit of \\({b1}^{{{e1}}} \\times {b2}^{{{e2}}}\\) using exponent cycles.',
                f'Suppose \\(K = {b1}^{{{e1}}} \\cdot {b2}^{{{e2}}}\\). What is the value of \\(K \\bmod 10\\)?',
                f'Evaluate the ones digit resulting from \\(({b1}^{{{e1}}})({b2}^{{{e2}}})\\).',
            ][var_i % 8]
            qa = f'بدون آلة حاسبة، ما خانة الآحاد للعدد \\({b1}^{{{e1}}} \\times {b2}^{{{e2}}}\\)؟'
            se = f'Units cycle of {b1} at {e1} gives {u1}; cycle of {b2} at {e2} gives {u2}; \\(({u1}\\cdot{u2})\\bmod 10 = {ans}\\).'
            sa = f'آحاد القوتين {u1} و{u2} وحاصل ضربهما ينتهي بالرقم {ans}.'

        elif sub == 1:
            e1, e2 = 21 + var_i * 4 + (k % 3), 16 + var_i * 5 + ((k + 1) % 3)
            b1, b2, op = [(4, 9, '+'), (7, 3, '+'), (8, 2, '+'), (9, 4, '+'), (7, 2, '-'), (3, 7, '+'), (8, 4, '-'), (2, 9, '+')][var_i % 8]
            u1, u2 = UNITS_CYCLE[b1][(e1 - 1) % 4], UNITS_CYCLE[b2][(e2 - 1) % 4]
            ans = (u1 + u2) % 10 if op == '+' else (u1 - u2) % 10
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [d for d in (2, 3, 5, 7, 1) if (ans + d) % 10 != ans][:3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({b1}**{e1} {"+" if op=="+" else "-"} {b2}**{e2}) % 10'
            op_w = 'sum' if op == '+' else 'difference'
            qe = [
                f'What is the rightmost digit of \\({b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\)?',
                f'Compute the units digit for the integer {op_w} \\({b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\).',
                f'When expanded completely, what digit stands in the ones place of \\({b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\)?',
                f'By reducing exponents modulo 4, evaluate \\(({b1}^{{{e1}}} {op} {b2}^{{{e2}}}) \\bmod 10\\).',
                f'Find the final integer digit produced by \\({b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\).',
                f'Which digit terminates the integer value of \\({b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\)?',
                f'Let \\(M = {b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\). What is the units digit of positive integer \\(M\\)?',
                f'Determine the last decimal digit when \\({b2}^{{{e2}}}\\) is {"added to" if op=="+" else "subtracted from"} \\({b1}^{{{e1}}}\\).',
            ][var_i % 8]
            qa = f'ما خانة الآحاد للمقدار \\({b1}^{{{e1}}} {op} {b2}^{{{e2}}}\\)؟'
            se = f'\\({b1}^{{{e1}}}\\) ends in {u1} and \\({b2}^{{{e2}}}\\) ends in {u2}; \\(({u1} {op} {u2}) \\bmod 10 = {ans}\\).'
            sa = f'آحاد القوتين {u1} و{u2}، وبإجراء العملية نحصل على الآحاد {ans}.'

        elif sub == 2:
            n_val = 45 + var_i * 15 + (k % 7) * 2
            ans = sum(n_val // (5 ** p) for p in range(1, 5))
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sum({n_val} // (5**j) for j in range(1, 6))'
            qe = [
                f'How many consecutive zeros appear at the right end of \\({n_val}!\\)?',
                f'Determine the exact count of trailing zeros in the decimal expansion of \\({n_val}!\\).',
                f'What is the largest integer \\(z\\) such that \\(10^z\\) divides \\({n_val}!\\) with zero remainder?',
                f'Compute the terminating-zero multiplicity of factorial \\({n_val}!\\).',
                f'In base 10, with how many consecutive zero digits does \\({n_val}!\\) conclude?',
                f'If \\({n_val}! = K \\cdot 10^z\\) where integer \\(K\\) is not divisible by 10, find \\(z\\).',
                f'Count all factors of 10 contained inside the prime factorization of \\({n_val}!\\).',
                f'Find the highest exponent on base 10 dividing \\({n_val}!\\) maximally.',
            ][var_i % 8]
            qa = f'كم صفراً متتالياً ينتهي به العدد \\({n_val}!\\)؟'
            se = f'Count powers of 5 via Legendre: \\(\\lfloor {n_val}/5 \\rfloor + \\lfloor {n_val}/25 \\rfloor + \\dots = {ans}\\).'
            sa = f'مجموع أجزاء القسمة الصحيحة للعدد {n_val} على قوى العدد ٥ يساوي {ans}.'

        elif sub == 3:
            cfg_list = [(28, 3, '3'), (32, 2, '2'), (40, 7, '7'), (25, 6, '6 = 2\\cdot 3'), (30, 12, '12 = 2^2\\cdot 3'), (36, 15, '15 = 3\\cdot 5'), (34, 18, '18 = 2\\cdot 3^2'), (42, 14, '14 = 2\\cdot 7')]
            n_val, base_c, desc = cfg_list[var_i % 8]
            n_val += (k % 3)
            facs = sp.factorint(base_c)
            ans = min(sum(n_val // (p ** j) for j in range(1, 7)) // e for p, e in facs.items())
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 2, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = [
                f'What is the greatest integer \\(m\\) such that \\({base_c}^m\\) divides \\({n_val}!\\)?',
                f'Find the maximum positive integer exponent \\(m\\) making \\(\\frac{{{n_val}!}}{{{base_c}^m}}\\) an integer.',
                f'If \\({base_c}^m\\) is a factor of \\({n_val}!\\), what is the largest possible value of integer \\(m\\)?',
                f'Determine how many times \\({base_c}\\) divides evenly into \\({n_val}!\\).',
                f'Compute the highest power of \\({base_c}\\) contained in the product \\({n_val}!\\).',
                f'Given \\({n_val}!\\) is divisible by \\({base_c}^m\\), identify the maximum integer \\(m\\).',
                f'What upper bound constrains integer \\(m\\) when \\({base_c}^m \\mid {n_val}!\\)?',
                f'Evaluate the largest exponent \\(m\\) dividing \\({n_val}!\\) cleanly by \\({base_c}^m\\).',
            ][var_i % 8]
            qa = f'ما أكبر عدد صحيح \\(m\\) بحيث يقسم \\({base_c}^m\\) المضروب \\({n_val}!\\) دون باقٍ؟'
            se = f'Factor \\({desc}\\), count limiting prime exponents in \\({n_val}!\\) with Legendre’s formula, yielding \\(m = {ans}\\).'
            sa = f'بحساب قوى العوامل الأولية للعدد {base_c} داخل \\({n_val}!\\) نجد \\(m = {ans}\\).'

        elif sub == 4:
            exps_pool = [(2, 3, 1), (3, 2, 1), (4, 1, 1), (2, 2, 2), (3, 1, 2), (5, 1, 1), (2, 4, 1), (1, 3, 2)]
            a, b, c = exps_pool[var_i % 8]
            p_set = [(2, 3, 5), (2, 3, 7), (2, 5, 7), (2, 3, 5)][k % 4]
            N_val = (p_set[0] ** a) * (p_set[1] ** b) * (p_set[2] ** c)
            ans = (a + 1) * (b + 1) * (c + 1)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({a}+1)*({b}+1)*({c}+1)'
            qe = [
                f'How many distinct positive integer divisors divide \\(N = {N_val:,}\\) evenly?',
                f'Count every positive factor (including 1 and itself) of the integer \\({N_val:,}\\).',
                f'When \\({N_val:,}\\) is completely factored, how many positive integers divide it?',
                f'Find the total divisor count \\(d({N_val:,})\\) across all positive integer factors.',
                f'An inventory batch contains \\({N_val:,}\\) units. In how many ways can it be split into equal positive integer groups?',
                f'Determine the exact cardinality of positive divisors of \\({N_val:,}\\).',
                f'Let \\(S\\) be the set of all positive factors of \\({N_val:,}\\). How many elements belong to \\(S\\)?',
                f'Calculate how many unique positive integers satisfy \\(k \\mid {N_val:,}\\).',
            ][var_i % 8]
            qa = f'كم قاسماً صحيحاً موجباً يمتلكه العدد \\({N_val:,}\\)؟'
            se = f'Factorize \\({N_val:,} = {p_set[0]}^{a} \\cdot {p_set[1]}^{b} \\cdot {p_set[2]}^{c}\\); multiplying (exponent+1) factors gives {ans}.'
            sa = f'بالتحليل الأولي وضرب (كل أس + ١) نحصل على {ans} قاسماً موجباً.'

        elif sub == 5:
            e2, e3, e5 = 3 + (var_i % 4), 2 + (var_i % 3), 1 + (var_i % 2)
            N_val = (2 ** e2) * (3 ** e3) * (5 ** e5)
            ask_even = (var_i % 2 == 1)
            ans = e2 * (e3 + 1) * (e5 + 1) if ask_even else (e3 + 1) * (e5 + 1)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            kw, ka = ('even', 'زوجياً') if ask_even else ('odd', 'فردياً')
            qe = [
                f'How many positive divisors of \\({N_val:,}\\) are {kw} integers?',
                f'Among all positive factors of \\({N_val:,}\\), count how many are {kw}.',
                f'Determine the exact number of {kw} positive integers dividing \\({N_val:,}\\).',
                f'Which count represents every {kw} factor inside the positive divisor set of \\({N_val:,}\\)?',
                f'Split the factors of \\({N_val:,}\\) by parity: how many are {kw}?',
                f'Compute how many {kw} positive factors divide \\({N_val:,}\\) with remainder zero.',
                f'Consider all integers \\(d \\gt 0\\) dividing \\({N_val:,}\\); how many satisfy \\(d\\) is {kw}?',
                f'Count exclusively the {kw} positive integer divisors of \\({N_val:,}\\).',
            ][var_i % 8]
            qa = f'كم قاسماً موجباً {ka} يمتلكه العدد \\({N_val:,}\\)؟'
            se = f'Factorize \\({N_val:,} = 2^{e2}\\cdot 3^{e3}\\cdot 5^{e5}\\); {"require >= 1 factor of 2" if ask_even else "drop all factors of 2"} to get {ans}.'
            sa = f'بتحليل العدد وحساب العوامل المطلوبة نجد {ans}.'

        elif sub == 6:
            g = 6 + var_i * 2
            c1, c2 = [(3, 5), (4, 7), (5, 8), (3, 7), (5, 9), (7, 10), (4, 9), (6, 11)][var_i % 8]
            A, B = g * c1, g * c2
            lcm_v = g * c1 * c2
            ans = lcm_v if var_i % 2 == 0 else A + B
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-g, g, 2 * g], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            if var_i % 2 == 0:
                conds = [f'two numbers {A} and {B} have greatest common divisor {g}', f'integer pair \\(({A}, {B})\\) has \\(\\gcd = {g}\\)']
                asks = ['their least common multiple', 'the exact value of \\(\\operatorname{lcm}\\)']
                qe = wrap_qr_frame(var_i, org_en, conds[var_i % 2], asks[(var_i // 2) % 2])
                qa = f'العددان {A} و{B} قاسمهما المشترك الأكبر {g}. ما مضاعفهما المشترك الأصغر؟'
                se = f'\\(\\operatorname{{lcm}} = ({A}\\cdot {B}) / {g} = {ans}\\).'
                sa = f'المضاعف المشترك الأصغر يساوي {ans}.'
            else:
                conds = [f'positive integers in ratio \\({c1}:{c2}\\) multiply to {A*B:,} with \\(\\operatorname{{lcm}} = {lcm_v}\\)', f'two multiples of {g} satisfy \\(xy = {A*B:,}\\) and \\(\\operatorname{{lcm}}(x, y) = {lcm_v}\\)']
                asks = ['the sum of the two integers', 'total value \\(x + y\\)']
                qe = wrap_qr_frame(var_i + 1, org_en, conds[var_i % 2], asks[(var_i // 2) % 2])
                qa = f'عددان حاصل ضربهما {A*B:,} ومضاعفهما المشترك {lcm_v} ونسبتهما \\({c1}:{c2}\\). ما مجموعهما؟'
                se = f'\\(\\gcd = {A*B} / {lcm_v} = {g}\\); numbers are {A} and {B}, sum = {ans}.'
                sa = f'القاسم {g} والعددان {A} و{B} ومجموعهما {ans}.'

        elif sub == 7:
            t1, t2 = [(12, 18), (15, 25), (14, 21), (16, 24), (18, 30), (20, 28), (24, 36), (10, 35)][var_i % 8]
            ans = math.lcm(t1, t2)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-t1, t2, t1 * t2 - ans if t1 * t2 != ans else 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            place, place_ar, _, _ = RATE_SETTINGS[var_i % len(RATE_SETTINGS)]
            conds = [
                f'Beacon A flashes every {t1} minutes and Beacon B flashes every {t2} minutes at {org_en}',
                f'Machine Alpha runs {t1}-minute cycles while Machine Beta runs {t2}-minute cycles inside a {place}',
                f'two synchronized bells ring at intervals of {t1} min and {t2} min starting at 08:00',
                f'telemetry logs arrive every {t1} minutes from Channel 1 and every {t2} minutes from Channel 2',
            ]
            asks = [
                'minutes elapsed until the next simultaneous event',
                'shortest positive interval between simultaneous triggers',
                'least common waiting time in minutes for both signals to align',
                'minimum time until both schedules coincide again',
            ]
            qe = wrap_qr_frame(var_i + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'يرسل جهاز أول إشارة كل {t1} دقيقة والثاني كل {t2} دقيقة. بعد كم دقيقة يتزامنان مجدداً؟'
            se = f'Simultaneous recurrence equals \\(\\operatorname{{lcm}}({t1}, {t2}) = {ans}\\) minutes.'
            sa = f'يتزامنان عند المضاعف المشترك الأصغر {ans} دقيقة.'

        elif sub == 8:
            mod_m = [7, 9, 11, 13, 8, 10, 12, 15][var_i % 8]
            r1 = 2 + (var_i % (mod_m - 2))
            r2 = 3 + ((k * 2) % (mod_m - 3))
            c_m = 2 + (var_i % 3)
            ans = (r1 * r1 + c_m * r2) % mod_m
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [1, 2, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({r1}**2 + {c_m}*{r2}) % {mod_m}'
            qe = [
                f'Positive integers \\(p\\) and \\(q\\) leave remainders {r1} and {r2}, respectively, when divided by {mod_m}. Find the remainder of \\(p^2 + {c_m}q\\) modulo {mod_m}.',
                f'When \\(m\\) is divided by {mod_m}, the remainder is {r1}; when \\(n\\) is divided by {mod_m}, the remainder is {r2}. Evaluate \\((m^2 + {c_m}n) \\bmod {mod_m}\\).',
                f'Suppose integer \\(a \\equiv {r1} \\pmod{{{mod_m}}}\\) and integer \\(b \\equiv {r2} \\pmod{{{mod_m}}}\\). What remainder appears when \\(a^2 + {c_m}b\\) is divided by {mod_m}?',
                f'Given remainders {r1} and {r2} upon division of integers \\(u, v\\) by {mod_m}, determine the remainder of \\(u^2 + {c_m}v\\) divided by {mod_m}.',
                f'If dividing \\(x\\) by {mod_m} leaves {r1} and dividing \\(y\\) by {mod_m} leaves {r2}, what is the remainder when \\(x^2 + {c_m}y\\) is divided by {mod_m}?',
                f'Under modulus {mod_m}, let \\(s\\) leave remainder {r1} and \\(t\\) leave remainder {r2}. Compute the remainder of \\(s^2 + {c_m}t\\) divided by {mod_m}.',
                f'Without solving for integers \\(c, d\\), given remainders {r1} and {r2} mod {mod_m}, evaluate the remainder of \\(c^2 + {c_m}d\\) divided by {mod_m}.',
                f'Integers \\(j, k\\) yield remainders {r1} and {r2} mod {mod_m}. Find the exact remainder when \\(j^2 + {c_m}k\\) is divided by {mod_m}.',
            ][var_i % 8]
            qa = f'باقي قسمة عددين على {mod_m} هو {r1} و{r2}. ما باقي قسمة مربع الأول مضافاً إليه {c_m} أمثال الثاني على {mod_m}؟'
            se = f'Substitute remainders: \\(({r1}^2 + {c_m}\\cdot {r2}) \\bmod {mod_m} = {ans}\\).'
            sa = f'بالتعويض بالبواقي نحصل على {ans}.'

        elif sub == 9:
            crt_cases = [(5, 2, 7, 3, 20), (6, 4, 5, 3, 50), (4, 1, 7, 2, 30), (5, 4, 8, 3, 40), (6, 5, 7, 4, 50), (3, 2, 8, 5, 35), (5, 3, 9, 7, 40), (4, 3, 9, 2, 55)]
            m1, r1, m2, r2, lo = crt_cases[var_i % 8]
            n_cur = r1
            while n_cur <= lo or (n_cur % m2) != r2:
                n_cur += m1
            ans = n_cur
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-m1, m2, math.lcm(m1, m2)], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'integer \\(N \\gt {lo}\\) leaves remainder {r1} mod {m1} and remainder {r2} mod {m2}',
                f'a batch size exceeds {lo} and gives remainder {r1} divided by {m1} plus remainder {r2} divided by {m2}',
                f'whole number \\(K\\) above {lo} splits into groups of {m1} with {r1} left over and groups of {m2} with {r2} left over',
                f'\\(P \\gt {lo}\\) satisfies \\(P \\equiv {r1} \\pmod{{{m1}}}\\) jointly with \\(P \\equiv {r2} \\pmod{{{m2}}}\\)',
            ]
            asks = ['smallest qualifying integer', 'least valid solution', 'minimum integer meeting both remainders', 'lowest qualifying value']
            qe = wrap_qr_frame(var_i + 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ما أصغر عدد صحيح أكبر من {lo} يترك باقياً {r1} عند القسمة على {m1} وباقياً {r2} عند القسمة على {m2}؟'
            se = f'Enumerate \\({m1}k + {r1} \\gt {lo}\\); {ans} first yields remainder {r2} mod {m2}.'
            sa = f'أصغر عدد يحقق الشرطين فوق {lo} هو {ans}.'

        elif sub == 10:
            m_val = [5, 6, 7, 8, 9, 11, 12, 13][var_i % 8]
            neg_num = -(17 + var_i * 11 + k % 5)
            ans = neg_num % m_val
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [d for d in (-ans, 1, 2, 3, -1) if d != 0][:3], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({neg_num}) % {m_val}'
            conds = [
                f'remainders satisfy \\(0 \\le r \\lt m\\) when negative integer {neg_num} is divided by {m_val}',
                f'GMAT division rules assign a unique non-negative remainder for {neg_num} divided by {m_val}',
                f'{neg_num} is written as \\(q({m_val}) + r\\) with \\(0 \\le r \\lt {m_val}\\)',
                f'dividing negative {neg_num} modulo positive {m_val} yields integer quotient plus least non-negative remainder',
            ]
            asks = ['exact non-negative remainder \\(r\\)', 'value of \\(r\\)', 'unique positive/zero remainder', 'standard division remainder']
            qe = wrap_qr_frame(var_i + 4, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'وفق تعريف القسمة بأن الباقي غير سالب، ما باقي قسمة {neg_num} على {m_val}؟'
            se = f'\\({neg_num} = ({neg_num // m_val})({m_val}) + {ans}\\), so \\(r = {ans}\\).'
            sa = f'الباقي غير السالب هو {ans}.'

        elif sub == 11:
            good_pool = [
                ('\\frac{21}{28}', '3/4'), ('\\frac{35}{56}', '5/8'), ('\\frac{63}{75}', '21/25'), ('\\frac{45}{36}', '5/4'),
                ('\\frac{77}{140}', '11/20'), ('\\frac{27}{45}', '3/5'), ('\\frac{21}{32}', '21/32'), ('\\frac{56}{80}', '7/10'),
                ('\\frac{33}{55}', '3/5'), ('\\frac{39}{65}', '3/5'),
            ]
            # Wait pick 8 extra strictly distinct fractions for variations 0..7!
            good_8 = [
                ('\\frac{21}{28}', '3/4'), ('\\frac{35}{56}', '5/8'), ('\\frac{63}{75}', '21/25'), ('\\frac{45}{36}', '5/4'),
                ('\\frac{77}{140}', '11/20'), ('\\frac{27}{45}', '3/5'), ('\\frac{21}{32}', '21/32'), ('\\frac{56}{80}', '7/10'),
            ]
            bad_8 = [
                ('\\frac{14}{21}', '2/3'), ('\\frac{25}{30}', '5/6'), ('\\frac{15}{28}', '15/28'), ('\\frac{19}{24}', '19/24'),
                ('\\frac{11}{35}', '11/35'), ('\\frac{22}{45}', '22/45'), ('\\frac{17}{36}', '17/36'), ('\\frac{13}{22}', '13/22'),
            ]
            ask_term = (var_i % 2 == 0)
            ans_f, red_s = (good_8[var_i % 8] if ask_term else bad_8[var_i % 8])
            wr_pool = bad_8 if ask_term else good_8
            d_fs = [wr_pool[(var_i + j) % 8][0] for j in range(1, 4)]
            ch, cha = place_choices(f'\\({ans_f}\\)', f'\\({ans_f}\\)', [(f'\\({x}\\)', f'\\({x}\\)') for x in d_fs], t_idx)
            qe = [
                f'Which fraction converts into a finite terminating decimal after cancellation of common factors?',
                f'Once reduced completely, which expression below yields an exact finite decimal?',
                f'Select the candidate fraction producing a repeating, non-terminating decimal expansion.',
                f'Identify which rational value below terminates completely with zero repeating block.',
                f'When converted to decimal notation, which fraction never terminates?',
                f'Among the four listed ratios, pick the sole expression possessing a terminating decimal form.',
                f'Which fraction retains a prime factor other than 2 or 5 in its reduced denominator?',
                f'Determine which unreduced fraction reduces cleanly to a denominator formed solely from powers of 2 and 5.',
            ][var_i % 8]
            # Make sure prompt matches ask_term parity!
            if ask_term:
                qe = [
                    'Which fraction converts into a finite terminating decimal after reducing to lowest terms?',
                    'Once common factors cancel, which fraction yields an exact finite decimal?',
                    'Identify the rational expression below that terminates with zero repeating digits.',
                    'Among these four candidates, pick the sole ratio whose reduced denominator divides a power of 10.',
                ][(var_i // 2) % 4]
                qa = 'أي كسر من الآتي يعطي كسراً عشرياً منتهياً بعد الاختزال؟'
                se = f'Reducing \\({ans_f}\\) yields \\({red_s}\\), containing only factors of 2 and 5.'
            else:
                qe = [
                    'Which rational number below generates an infinitely repeating decimal?',
                    'Select the sole fraction whose reduced denominator retains a prime factor besides 2 and 5.',
                    'Identify the ratio among the four choices that produces a non-terminating decimal expansion.',
                    'When reduced completely, which candidate refuses to terminate in base 10?',
                ][(var_i // 2) % 4]
                qa = 'أي كسر من الآتي يعطي كسراً عشرياً دورياً غير منتهٍ؟'
                se = f'Lowest terms of \\({ans_f}\\) is \\({red_s}\\), leaving a prime other than 2 or 5 in the denominator.'
            sa = f'بعد اختزال الكسر يتبين أن الإجابة {ans_f}.'

        elif sub == 12:
            cnt = 3 + (var_i % 3)
            ans = math.factorial(cnt)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [ans * 2 - ans, -max(2, ans // 3), max(4, ans // 2)], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            w_cnt = {3: 'three', 4: 'four', 5: 'five'}[cnt]
            qe = [
                f'Every product of {w_cnt} consecutive integers is guaranteed to divide by what greatest fixed integer?',
                f'Find the largest constant dividing the product of any {cnt} consecutive whole numbers without exception.',
                f'Let \\(P\\) equal the product of {cnt} adjacent integers. Identify the greatest constant divisor of \\(P\\).',
                f'Across every run of {w_cnt} sequential integers, what greatest factor divides their product?',
                f'Evaluate the largest constant integer dividing \\(n(n+1)\\cdots(n+{cnt-1})\\) for all integers \\(n\\).',
                f'Which greatest divisor unconditionally divides every {cnt}-term consecutive integer product?',
                f'Compute the greatest universal factor common to all products of {cnt} consecutive positive integers.',
                f'Determine the maximum integer \\(d\\) always satisfying \\(d \\mid \\prod_{{j=0}}^{{{cnt-1}}}(k+j)\\).',
            ][var_i % 8]
            qa = f'ما أكبر عدد صحيح ثابت يقسم دائماً حاصل ضرب {cnt} أعداد متتالية؟'
            se = f'Every product of {cnt} consecutive integers divides evenly by \\({cnt}! = {ans}\\).'
            sa = f'حاصل ضرب {cnt} أعداد متتالية يقبل القسمة على \\({cnt}! = {ans}\\).'

        elif sub == 13:
            is_cube = (var_i % 2 == 1)
            p1, p2, p3 = [(2, 3, 5), (2, 3, 7), (3, 5, 7), (2, 5, 11)][var_i % 4]
            if not is_cube:
                e1, e2, e3 = 2 + (var_i % 2), 1 + ((var_i + 1) % 2), 1
                num = (p1 ** e1) * (p2 ** e2) * (p3 ** e3)
                ans = (p1 if e1 % 2 else 1) * (p2 if e2 % 2 else 1) * (p3 if e3 % 2 else 1)
                pwr_w, pwr_ar = 'perfect square', 'مربعاً كاملاً'
            else:
                num = (p1 ** 2) * p2
                ans = p1 * (p2 ** 2)
                pwr_w, pwr_ar = 'perfect cube', 'مكعباً كاملاً'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-max(2, ans // 2), p1 * p2, ans + p1], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'the product \\({num:,}k\\) must become {indef(pwr_w)} {pwr_w}',
                f'positive multiplier \\(k\\) scales \\({num:,}\\) into {indef(pwr_w)} exact {pwr_w}',
                f'we seek an integer \\(k \\gt 0\\) making \\({num:,}k\\) a true {pwr_w}',
                f'every prime exponent of \\({num:,}k\\) becomes a multiple of {3 if is_cube else 2}',
            ]
            asks = ['smallest positive integer \\(k\\)', 'minimal integer factor \\(k\\)', 'least positive whole number \\(k\\)', 'minimum multiplier \\(k\\)']
            qe = wrap_qr_frame(var_i + 5, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ما أصغر عدد صحيح موجب \\(k\\) يجعل \\({num:,}k\\) {pwr_ar}؟'
            se = f'Factorize \\({num:,}\\) and complete missing prime exponents to multiples of {3 if is_cube else 2}: \\(k = {ans}\\).'
            sa = f'بإكمال الأسس في تحليل العدد نحصل على \\(k = {ans}\\).'

        elif sub == 14:
            d_gap = 2 + (var_i % 6)
            t_dig = min(9, d_gap + 2 + (k % 2))
            u_dig = t_dig - d_gap
            diff_val = 9 * d_gap
            ans = 10 * t_dig + u_dig
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-9, 9, 10 * u_dig + t_dig - ans], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            sum_d = t_dig + u_dig
            conds = [
                f'a two-digit integer has digit sum {sum_d} and decreases by {diff_val} when its digits reverse',
                f'reversing the digits of a 2-digit number (digits summing to {sum_d}) yields a number {diff_val} smaller',
                f'units and tens digits sum to {sum_d}, while swapping them reduces value by {diff_val}',
                f'two-digit number \\(10t + u\\) has \\(t + u = {sum_d}\\) and drops by {diff_val} upon reversal',
            ]
            asks = ['the original two-digit integer', 'value of the starting number', 'exact original integer', 'base-10 number prior to reversal']
            qe = wrap_qr_frame(var_i + 6, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'عدد من خانتين مجموع رقميه {sum_d}، وعند عكس رقميه ينقص {diff_val}. ما العدد الأصلي؟'
            se = f'\\(9(t - u) = {diff_val} \\implies t - u = {d_gap}\\); combined with \\(t + u = {sum_d}\\) yields {ans}.'
            sa = f'الفرق بين الرقمين {d_gap} ومجموعهما {sum_d}، فالعدد الأصلي {ans}.'

        elif sub == 15:
            use_9 = (var_i % 2 == 0)
            d1, d2, d3 = 3 + (var_i % 5), 4 + (k % 4), 2 + ((k + 1) % 6)
            if use_9:
                x_dig = (9 - ((d1 + d2 + d3) % 9)) % 9
                mod_txt, mod_val = '9', 9
            else:
                rhs = (d1 + d2 - d3) % 11
                if rhs == 10:
                    d3 = (d3 + 2) % 9
                    rhs = (d1 + d2 - d3) % 11
                x_dig, mod_txt, mod_val = rhs, '11', 11
            disp = f'{d1}x{d2}{d3}'
            ans = x_dig
            ans_s = f'\\({ans}\\)'
            dists = [(f'\\({v}\\)', f'\\({v}\\)') for v in [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] if v != ans and abs(v - ans) <= 4][:3]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'four-digit integer \\({disp}\\) with hidden digit \\(x\\) is divisible by {mod_txt}',
                f'missing numeral \\(x\\) inside base-10 integer \\({disp}\\) makes it a multiple of {mod_txt}',
                f'inserting single digit \\(x\\) produces \\({disp}\\), leaving zero remainder mod {mod_txt}',
                f'\\({disp}\\) divides evenly by {mod_txt} for a unique digit \\(x \\in \\{{0..9\\}}\\)',
            ]
            asks = ['exact value of digit \\(x\\)', 'missing digit \\(x\\)', 'single digit solving divisibility', 'numeral \\(x\\)']
            qe = wrap_qr_frame(var_i + 7, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا قبل العدد \\({disp}\\) القسمة على {mod_txt}، فما قيمة الرقم \\(x\\)؟'
            se = f'Applying mod-{mod_val} digit test determines \\(x = {ans}\\) uniquely.'
            sa = f'بتطبيق قاعدة قابلية القسمة على {mod_val} نجد \\(x = {ans}\\).'

        elif sub == 16:
            ans_expr = ['x^3 \\lt x^2 \\lt x \\lt \\sqrt{x}', 'x^2 \\lt x \\lt \\sqrt{x} \\lt 1/x', 'x^4 \\lt x^2 \\lt x \\lt 1/x', 'x^3 \\lt x \\lt \\sqrt{x} \\lt 1/x^2'][var_i % 4]
            wrongs = [
                ['\\sqrt{x} \\lt x \\lt x^2 \\lt x^3', 'x \\lt x^2 \\lt x^3 \\lt \\sqrt{x}', 'x^2 \\lt x^3 \\lt \\sqrt{x} \\lt x'],
                ['1/x \\lt \\sqrt{x} \\lt x \\lt x^2', 'x \\lt x^2 \\lt 1/x \\lt \\sqrt{x}', '\\sqrt{x} \\lt x^2 \\lt x \\lt 1/x'],
                ['1/x \\lt x \\lt x^2 \\lt x^4', 'x^2 \\lt x^4 \\lt x \\lt 1/x', 'x \\lt x^4 \\lt \\sqrt{x} \\lt 1/x'],
                ['x \\lt x^3 \\lt \\sqrt{x} \\lt 1/x^2', '1/x^2 \\lt x \\lt x^3 \\lt \\sqrt{x}', '\\sqrt{x} \\lt x \\lt x^3 \\lt 1/x^2'],
            ][var_i % 4]
            x_test = ['0.25', '0.16', '0.09', '0.5', '0.36', '0.04', '0.64', '0.2'][var_i % 8]
            ch, cha = place_choices(f'\\({ans_expr}\\)', f'\\({ans_expr}\\)', [(f'\\({w}\\)', f'\\({w}\\)') for w in wrongs], t_idx)
            qe = [
                f'Suppose real number \\(x = {x_test}\\) lies in \\((0, 1)\\). Which ascending inequality is true?',
                f'Order the quantities strictly from smallest to greatest when \\(x = {x_test}\\).',
                f'For fraction \\(x = {x_test}\\), identify the valid rising inequality chain.',
                f'At \\(x = {x_test}\\), which ranking moves monotonically from least to maximum?',
                f'Compare powers and roots at \\(x = {x_test}\\): select the exact increasing chain.',
                f'Evaluate sub-unit ordering for \\(x = {x_test}\\): pick the true strict inequality.',
                f'Between 0 and 1, test \\(x = {x_test}\\) to determine which ascending ranking holds.',
                f'Which inequality correctly sequences powers and reciprocals of \\(x = {x_test}\\)?',
            ][var_i % 8]
            qa = f'للكسر \\(x = {x_test}\\) المحصور بين ٠ و١، أي ترتيب تصاعدي صحيح؟'
            se = f'On \\((0,1)\\), higher powers shrink while roots and reciprocals exceed \\(x\\): \\({ans_expr}\\).'
            sa = f'الترتيب التصاعدي الصحيح هو \\({ans_expr}\\).'

        elif sub == 17:
            a_c = 2 + (var_i % 3)
            center = 3 + (var_i % 5)
            b_c = a_c * center
            c_rad = 2 * a_c + a_c * ((var_i % 4) + 1)
            r1, r2 = (b_c + c_rad) // a_c, (b_c - c_rad) // a_c
            ask_prod = (var_i % 2 == 1)
            ans = r1 * r2 if ask_prod else (r1 + r2)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-a_c, a_c, 2 * center if ask_prod else 5], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            ask_w = 'product' if ask_prod else 'sum'
            conds = [
                f'real variable \\(x\\) satisfies \\(|{a_c}x - {b_c}| = {c_rad}\\)',
                f'distance constraint \\(|{a_c}x - {b_c}| = {c_rad}\\) yields two distinct real solutions',
                f'absolute value equation \\(|{a_c}x - {b_c}| = {c_rad}\\) splits into two linear branches',
                f'all real roots satisfy \\(|{a_c}x - {b_c}| = {c_rad}\\)',
            ]
            asks = [f'{ask_w} of both solutions', f'exact {ask_w} of all real roots', f'combined {ask_w} across solutions', f'numerical {ask_w} of the root pair']
            qe = wrap_qr_frame(var_i + 8, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أوجد {"حاصل ضرب" if ask_prod else "مجموع"} حلول المعادلة \\(|{a_c}x - {b_c}| = {c_rad}\\)؟'
            se = f'Roots are {r1} and {r2}, giving {ask_w} {ans}.'
            sa = f'الحلان هما {r1} و{r2} والنتيجة {ans}.'

        elif sub == 18:
            p1, p2, p3 = [(2, 3, 11), (2, 5, 13), (3, 5, 11), (2, 7, 13), (3, 7, 11), (2, 3, 17), (5, 7, 11), (2, 5, 19)][var_i % 8]
            N_val = (p1 ** 2) * p2 * p3
            ans = p1 + p2 + p3
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [p1, -p1, p2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sum(sp.factorint({N_val}).keys())'
            conds = [
                f'integer \\({N_val:,}\\) decomposes uniquely into prime divisors',
                f'the complete prime factorization of \\({N_val:,}\\) exposes its prime factors',
                f'we inspect every prime dividing \\({N_val:,}\\) with zero remainder',
                f'distinct prime numbers factor into \\({N_val:,}\\)',
            ]
            asks = ['sum of all distinct prime divisors', 'total obtained by adding unique prime factors', 'sum across distinct primes dividing the number', 'combined sum of unique prime factors']
            qe = wrap_qr_frame(var_i + 9, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ما مجموع العوامل الأولية المختلفة للعدد \\({N_val:,}\\)؟'
            se = f'Primes dividing \\({N_val:,}\\) are \\({p1}, {p2}, {p3}\\), summing to {ans}.'
            sa = f'العوامل الأولية المختلفة هي {p1} و{p2} و{p3} ومجموعها {ans}.'

        elif sub == 19:
            parity_cases = [
                ('If \\(m\\) is odd and \\(n\\) is even, which expression MUST be odd?', 'إذا كان \\(m\\) فردياً و\\(n\\) زوجياً، فأي مقدار يجب أن يكون فردياً؟', '\\(3m + n^2\\)', ['\\(2m + 3n\\)', '\\(m(n + 2)\\)', '\\(m^2 - 1\\)'], 'Odd + Even = Odd, forcing \\(3m + n^2\\) odd.'),
                ('If integer \\(k\\) is odd, which expression below is guaranteed even?', 'إذا كان \\(k\\) فردياً، فأي مقدار زوجي دائماً؟', '\\(k^2 + k\\)', ['\\(3k + 2\\)', '\\(k^2 + 2\\)', '\\(5k - 4\\)'], '\\(k(k+1)\\) multiplies consecutive integers, guaranteed even.'),
                ('Given \\(a - b\\) is odd for integers \\(a, b\\), which expression MUST be even?', 'إذا كان \\(a - b\\) فردياً، فأي مقدار زوجي دائماً؟', '\\(ab\\)', ['\\(a + b\\)', '\\(a^2 + b^2\\)', '\\(3a + 5b\\)'], 'Opposite parities force one factor even, making \\(ab\\) even.'),
                ('If \\(x^2 + 1\\) is even for integer \\(x\\), which expression MUST be odd?', 'إذا كان \\(x^2 + 1\\) زوجياً، فأي مقدار فردي دائماً؟', '\\(4x^2 + x\\)', ['\\(x^2 - 1\\)', '\\(3x + 3\\)', '\\(x(x+2)\\)'], '\\(x\\) must be odd, so even \\(4x^2\\) + odd \\(x\\) is odd.'),
                ('If integer \\(p\\) is a prime greater than 2, which quantity is NEVER odd?', 'إذا كان \\(p\\) أولياً أكبر من ٢، فأي قيمة زوجية دائماً؟', '\\(p^2 - 1\\)', ['\\(p^2 + 2\\)', '\\(3p\\)', '\\(p^3 + p + 1\\)'], 'Every odd square minus 1 is even.'),
                ('If \\(5u + 3v\\) is even for integers \\(u, v\\), what parity must \\(u + v\\) have?', 'إذا كان \\(5u + 3v\\) زوجياً، فما طبيعة \\(u + v\\) دائماً؟', 'Always even (matching parity)', ['Always odd', 'Divisible by 5', 'Zero only'], '\\(u\\) and \\(v\\) share parity, forcing \\(u+v\\) even.'),
                ('Let \\(n\\) be an even integer; which formula produces a multiple of 8?', 'إذا كان \\(n\\) زوجياً، فأي صيغة تقبل القسمة على ٨ دائماً؟', '\\(n(n + 2)(n + 4)\\)', ['\\(n(n + 1)\\)', '\\(n^2 + 2\\)', '\\(2n + 4\\)'], 'Three consecutive even integers supply factors of 2, 4, and 2.'),
                ('For integers \\(x, y\\), if \\(xy\\) is odd, which value is strictly odd?', 'إذا كان \\(xy\\) فردياً، فأي عبارة فردية حتماً؟', '\\(x^2 + y + 1\\)', ['\\(x + y\\)', '\\(x^2 - y^2\\)', '\\(3x + 5y\\)'], 'Both \\(x, y\\) are odd, so Odd + Odd + 1 = Odd.'),
            ]
            qe, qa, ans_e, wr_list, se = parity_cases[var_i % 8]
            ch, cha = place_choices(ans_e, ans_e, [(w, w) for w in wr_list], t_idx)
            sa = se

        else:
            ea, eb = [(14, 10), (12, 9), (15, 11), (13, 9), (16, 12), (11, 8), (18, 14), (10, 7)][var_i % 8]
            val = (2 ** ea) * (5 ** eb)
            ask_cnt = (var_i % 2 == 0)
            ans = len(str(val)) if ask_cnt else sum(int(d) for d in str(val))
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'exponential product \\(2^{{{ea}}} \\times 5^{{{eb}}}\\) is expanded in standard base-10 notation',
                f'integer \\(N = 2^{{{ea}}} \\cdot 5^{{{eb}}}\\) is expressed as a single decimal string',
                f'powers of 10 group inside \\(2^{{{ea}}} \\times 5^{{{eb}}}\\) before decimal expansion',
                f'standard decimal digits represent the full value of \\(2^{{{ea}}} \\cdot 5^{{{eb}}}\\)',
            ]
            asks = ['total number of digits' if ask_cnt else 'sum of all digits', 'decimal length' if ask_cnt else 'total digit sum']
            qe = wrap_qr_frame(var_i + 10, org_en, conds[var_i % 4], asks[(var_i // 2) % 2])
            qa = f'عند كتابة \\(2^{{{ea}}} \\times 5^{{{eb}}}\\) بالصيغة العشرية، ما {"عدد الأرقام" if ask_cnt else "مجموع الأرقام"}؟'
            se = f'Factor \\(10^{{{eb}}}\\) leaving \\(2^{{{ea - eb}}} = {2**(ea-eb)}\\); answer = {ans}.'
            sa = f'بتجميع \\(10^{{{eb}}}\\) يتبقى \\(2^{{{ea-eb}}}\\) والنتيجة {ans}.'

        item = make_item(start_idx + k, 'gmat-number-properties', (sub % 8) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Factor integers completely into prime powers first.', 'Check parity, modular remainders, and small numerical cases.', 'Reduce fractions or align exponents before computing.'],
                         ['ابدأ بالتحليل إلى العوامل الأولية.', 'تحقق من البواقي والزوجية والحالات الخاصة.', 'اختصر الكسور أو وحّد الأسس قبل الحساب.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_pct_rates_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        sub = k % 21
        var_i = k // 21
        org_en, org_ar = ORGS[k % len(ORGS)]
        place_en, place_ar, unit_en, unit_ar = RATE_SETTINGS[var_i % len(RATE_SETTINGS)]
        cert = None
        fig = None

        if sub == 0:
            up = [20, 25, 40, 50, 60, 80, 30, 10][var_i % 8]
            dn = [10, 20, 25, 10, 25, 25, 20, 10][var_i % 8]
            net = sp.Rational((100 + up) * (100 - dn), 100) - 100
            ans_s = f'\\({net.p}\\%\\)' if net.q == 1 else f'\\({float(net):.1f}\\%\\)'
            n_int = int(net) if net.q == 1 else round(float(net), 1)
            dists = [(f'\\({n_int + d}\\%\\)', f'\\({n_int + d}\\%\\)') for d in (-4, 4, 8)]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = [
                f'{org_en} marks an item up {up}% over wholesale cost, then offers a {dn}% clearance discount. Find the net percentage gain.',
                f'Following a {up}% tariff jump, {org_en} slashes prices by {dn}%. What signed overall percent change remains?',
                f'An equity share rises {up}% in Year 1 before falling {dn}% in Year 2. Compute the net cumulative percent change.',
                f'A portfolio climbs {up}% in Q1 and contracts {dn}% in Q2. Express the net two-quarter return as a percentage.',
                f'Revenue jumps {up}% above baseline, then dips {dn}% below that peak. What net percent over baseline survives?',
                f'Applying sequential shifts of \\(+{up}\\%\\) and \\(-{dn}\\%\\) yields what cumulative percentage change?',
                f'Supply fees climb {up}%, then drop {dn}% under a revised contract. What net percent change from original cost occurs?',
                f'Unit costs climb {up}% and process upgrades later trim {dn}% off the elevated price. Calculate the net percent difference.',
            ][var_i % 8]
            qa = f'ارتفعت القيمة {up}% ثم انخفضت {dn}%. ما صافي التغير المئوي؟'
            se = f'Multiply decimal factors \\((1+{up}/100)(1-{dn}/100)\\) to obtain net adjustment {ans_s[2:-2]}.'
            sa = f'بضرب معاملَي التغير نحصل على {ans_s}.'

        elif sub == 1:
            pct_r = [20, 25, 10, 40, 15, 30, 50, 25][var_i % 8]
            is_tax = (var_i % 2 == 1)
            mult = sp.Rational(100 + pct_r if is_tax else 100 - pct_r, 100)
            orig = [150, 240, 180, 320, 400, 260, 140, 360][var_i % 8] + (k % 3) * 20
            final_p = int(orig * mult)
            ans_s = f'\\(\\${orig}\\)'
            dists = [(f'\\(\\${orig + off}\\)' if orig + off > 0 else '\\(\\$99\\)', f'\\(\\${orig + off}\\)') for off in (-20, 25, 45)]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = (
                [f'including a {pct_r}% tax surcharge lifts a bill to \\${final_p}', f'adding {pct_r}% service levy produces a \\${final_p} total', f'an invoice after {pct_r}% markup stands at \\${final_p}', f'a fee after rising {pct_r}% reaches \\${final_p}']
                if is_tax else
                [f'a {pct_r}% clearance discount leaves a sale price of \\${final_p}', f'trimming price by {pct_r}% produces a \\${final_p} ticket', f'after reducing list price by {pct_r}%, an item sells for \\${final_p}', f'a {pct_r}% markdown sets retail cost at \\${final_p}']
            )
            asks = ['original price before the adjustment', 'starting baseline dollar figure', 'initial pre-adjustment amount', 'base list price']
            qe = wrap_qr_frame(var_i + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بعد {"إضافة" if is_tax else "خصم"} {pct_r}% أصبح المبلغ {final_p} دولاراً. ما السعر الأصلي؟'
            se = f'Divide \\({final_p}\\) by \\({float(mult):.2f}\\): \\(\\${orig}\\).'
            sa = f'بقسمة {final_p} على {float(mult):.2f} ينتج \\(\\${orig}\\).'

        elif sub == 2:
            mk = [25, 50, 60, 100, 20, 40, 150, 300][var_i % 8]
            r_mar = sp.Rational(mk * 100, 100 + mk)
            ans_s = fmt_frac(r_mar)
            dists = distinct_frac_distractors(r_mar.p, r_mar.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_mar.p}, {r_mar.q})'
            conds = [f'goods are marked up {mk}% over wholesale cost', f'retail selling price sits {mk}% above purchase cost', f'gross markup equals {mk}% of unit cost', f'merchants apply a {mk}% cost markup']
            asks = ['gross profit margin over selling price (omitting %)', 'profit as a percent of retail price (omit %)', 'margin percentage relative to revenue (no % sign)', 'share of selling price representing profit']
            qe = wrap_qr_frame(var_i + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'عند بيع سلعة بزيادة {mk}% فوق التكلفة، ما هامش الربح المئوي من سعر البيع؟'
            se = f'Set cost = 100, price = {100+mk}; margin \\(= \\frac{{{mk}}}{{{100+mk}}} \\times 100 = {ans_s[2:-2]}\\).'
            sa = f'الهامش من سعر البيع يساوي {ans_s}.'

        elif sub == 3:
            r_int = [5, 10, 8, 6, 12, 4, 15, 20][var_i % 8]
            P_base = 10000 if r_int % 2 == 1 else 20000
            spread = (P_base * (r_int ** 2)) // 10000
            ans_s = f'\\({spread}\\)'
            dists = distinct_int_distractors(spread, [-10, 10, 25], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {P_base} * ({r_int}**2) // 10000'
            conds = [
                f'two \\${P_base:,} deposits earn {r_int}% annually over 2 years—one simple, one annually compounded',
                f'a \\${P_base:,} principal invests at {r_int}% simple vs {r_int}% compound interest for 24 months',
                f'{org_en} compares 2-year simple vs annual compound interest on \\${P_base:,} at {r_int}% per year',
                f'identical \\${P_base:,} notes run 2 years at {r_int}% under annual compounding vs simple yield',
            ]
            asks = ['dollar gap by which compound exceeds simple', 'extra interest earned under compounding', '2-year dollar spread between accounts', 'difference in accrued dollars']
            qe = wrap_qr_frame(var_i + 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أودع {P_base:,} دولاراً عامين بفائدة {r_int}% سنوياً بسيطاً مقابل مركب سنوياً. ما الفرق بالدولار؟'
            se = f'2-year compound advantage \\(= {P_base} \\times ({r_int}/100)^2 = \\${spread}\\).'
            sa = f'الفرق يساوي فائدة الفائدة \\(\\${spread}\\).'

        elif sub == 4:
            a1, b1, b2, c2 = [(2, 3, 4, 5), (3, 4, 6, 7), (4, 5, 10, 3), (3, 2, 5, 4), (5, 4, 6, 5), (2, 5, 3, 4), (3, 5, 2, 7), (4, 3, 5, 2)][var_i % 8]
            g_b = math.lcm(b1, b2)
            A_p, B_p, C_p = a1 * (g_b // b1), g_b, c2 * (g_b // b2)
            unit_m = 3 + (k % 5)
            ans = A_p * unit_m
            C_tot = C_p * unit_m
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-unit_m, unit_m, 2 * unit_m], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'Alpha to Beta equals \\({a1}:{b1}\\) and Beta to Gamma equals \\({b2}:{c2}\\), with {C_tot} Gamma items',
                f'ratios stand at \\(A:B = {a1}:{b1}\\) and \\(B:C = {b2}:{c2}\\) while \\(C = {C_tot}\\)',
                f'a {place_en} holds {C_tot} Gamma units alongside \\(A:B = {a1}:{b1}\\) and \\(B:C = {b2}:{c2}\\)',
                f'three counts satisfy \\(A/B = {a1}/{b1}\\), \\(B/C = {b2}/{c2}\\), and \\(C = {C_tot}\\)',
            ]
            asks = ['exact Alpha count', 'number of Alpha units', 'quantity \\(A\\)', 'value of Alpha stock']
            qe = wrap_qr_frame(var_i + 4, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'نسبة ألفا إلى بيتا \\({a1}:{b1}\\) وبيتا إلى جاما \\({b2}:{c2}\\). إذا كان جاما {C_tot}، فما عدد ألفا؟'
            se = f'Scale pivot Beta to {g_b}: \\(A:B:C = {A_p}:{B_p}:{C_p}\\); scale {unit_m} gives {ans}.'
            sa = f'بتوحيد النسبة عند {g_b} نجد ألفا يساوي {ans}.'

        elif sub == 5:
            r1a = 2 + (var_i % 3)
            r1b = max(r1a + 2, 3 + ((var_i + 1) % 4))
            r2a, r2b = r1a + 2, r1b + 2
            mult = 4 + (k % 6)
            added = 2 * mult
            ans = (r1a + r1b) * mult
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-mult, mult, 2 * mult], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'two teams start in ratio \\({r1a}:{r1b}\\) and shift to \\({r2a}:{r2b}\\) after adding {added} staff to both teams',
                f'adding {added} to each term changes \\({r1a}:{r1b}\\) cleanly into \\({r2a}:{r2b}\\)',
                f'division sizes originally stand at \\({r1a}:{r1b}\\) before both increase equally by {added}, yielding \\({r2a}:{r2b}\\)',
                f'a cohort ratio of \\({r1a}:{r1b}\\) adjusts to \\({r2a}:{r2b}\\) when {added} members join each side',
            ]
            asks = ['original combined count', 'initial sum of both groups', 'total before additions', 'starting total headcount']
            qe = wrap_qr_frame(var_i + 5, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'النسبة بين مجموعتين \\({r1a}:{r1b}\\) وبعد إضافة {added} لكل منهما أصبحت \\({r2a}:{r2b}\\). ما المجموع الأصلي؟'
            se = f'Equal +2 shift maps to {added} units (\\(m={mult}\\)), giving original total {ans}.'
            sa = f'الزيادة بمقدار جزأين تعادل {added}، فالمجموع الأصلي {ans}.'

        elif sub == 6:
            c1, c2 = 10 + 5 * (var_i % 3), 40 + 5 * ((var_i + 1) % 4)
            v1, v2 = 20 + 5 * (var_i % 4), 30 - 5 * (var_i % 4)
            res = sp.Rational(c1 * v1 + c2 * v2, v1 + v2)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'{v1} L of a {c1}% mixture is combined with {v2} L of a {c2}% mixture',
                f'a technician blends {v1} L at {c1}% strength into {v2} L at {c2}% strength',
                f'{v1} L holding {c1}% solute merges with {v2} L holding {c2}% solute',
                f'two solutions ({v1} L @ {c1}% and {v2} L @ {c2}%) mix uniformly',
            ]
            asks = ['final concentration percent (omit %)', 'resulting percent strength without %', 'blended concentration percentage', 'weighted percent strength of mix']
            qe = wrap_qr_frame(var_i + 6, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'خُلط {v1} لتراً بتركيز {c1}% مع {v2} لتراً بتركيز {c2}%. ما التركيز الناتج؟'
            se = f'\\(\\frac{{{v1}({c1}) + {v2}({c2})}}{{{v1 + v2}}} = {ans_s[2:-2]}\\).'
            sa = f'المتوسط الموزون للتركيز يساوي {ans_s}.'

        elif sub == 7:
            c1 = [10, 12, 15, 20, 16, 18, 25, 24][var_i % 8]
            c2 = [25, 30, 25, 50, 40, 30, 50, 40][var_i % 8]
            V_f = 20 + 4 * (var_i % 6)
            while (V_f * c2) % c1 != 0:
                V_f += 1
            V1 = (V_f * c2) // c1
            evap = V1 - V_f
            ans_s = f'\\({evap}\\)'
            dists = distinct_int_distractors(evap, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {evap}'
            conds = [
                f'{V1} liters of {c1}% brine loses pure water by boiling until concentration rises to {c2}%',
                f'evaporating pure water concentrates a {V1}-L tank from {c1}% salt up to {c2}% salt',
                f'a {c1}% saline batch of {V1} L shrinks via pure-water evaporation to reach {c2}%',
                f'{c1}% solution totaling {V1} L must become {c2}% by evaporating water alone',
            ]
            asks = ['liters of water evaporated', 'volume boiled off in liters', 'water removed in liters', 'exact liters evaporated']
            qe = wrap_qr_frame(var_i + 7, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'محلول حجمه {V1} لتراً بتركيز {c1}%. كم لتراً من الماء يُبخّر ليصبح التركيز {c2}%؟'
            se = f'Invariant salt: \\({c1}\\%({V1}) = {c2}\\% V_f \\implies V_f = {V_f}\\), so {evap} L evaporated.'
            sa = f'بثبات الملح يكون الحجم النهائي {V_f} والمتبخر {evap} لتراً.'

        elif sub == 8:
            t1, t2 = [(4, 12), (6, 12), (6, 3), (10, 15), (12, 24), (8, 24), (5, 20), (6, 18)][var_i % 8]
            n_orders = 1 + (k % 3)
            r_ans = sp.Rational(n_orders * t1 * t2, t1 + t2)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'Unit A finishes one job in {t1} hr and Unit B finishes one job in {t2} hr working simultaneously',
                f'two processors complete a single {unit_en} run individually in {t1} hr and {t2} hr',
                f'hourly work rates equal \\(1/{t1}\\) and \\(1/{t2}\\) jobs/hr across parallel machines',
                f'Alpha completes 1 order per {t1} hr while Beta finishes 1 order per {t2} hr together',
            ]
            asks = [f'hours required for {n_orders} full job(s)', f'combined completion time in hours for {n_orders} order(s)', f'elapsed hours to produce {n_orders} batch(es)', f'total hours needed jointly for {n_orders} run(s)']
            qe = wrap_qr_frame(var_i + 8, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تُنهي آلة عملاً في {t1} ساعة وأخرى في {t2} ساعة. كم ساعة تستغرقان معاً لإنجاز {n_orders} طلبات؟'
            se = f'Combined rate \\(= \\frac{{1}}{{{t1}}} + \\frac{{1}}{{{t2}}}\\); time for {n_orders} runs equals {ans_s[2:-2]} hr.'
            sa = f'بجمع المعدلين وقسمة {n_orders} عليه ينتج {ans_s} ساعة.'

        elif sub == 9:
            t1 = 6 + 2 * (var_i % 4)
            t2 = t1 * 2
            together_h = 2 if (k % 2 == 0 and t1 >= 8) else 1
            rem_f = sp.Rational(1) - together_h * (sp.Rational(1, t1) + sp.Rational(1, t2))
            ans_r = rem_f * t1
            ans_s = fmt_frac(ans_r)
            dists = distinct_frac_distractors(ans_r.p, ans_r.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({ans_r.p}, {ans_r.q})'
            conds = [
                f'Printer X (alone {t1} hr) and Printer Y (alone {t2} hr) run jointly for {together_h} hr before Y halts',
                f'machines taking {t1} hr and {t2} hr solo cooperate {together_h} hr, then the slower unit stops',
                f'after working together {together_h} hr at individual rates \\(1/{t1}\\) and \\(1/{t2}\\), only the faster unit continues',
                f'both lines run {together_h} hr toward a contract solo rates finish in {t1} hr and {t2} hr before Line 2 pauses',
            ]
            asks = ['extra hours needed by the solo machine to finish', 'remaining hours for Unit X alone', 'additional solo hours to complete the job', 'time left for the faster printer']
            qe = wrap_qr_frame(var_i + 9, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تنجز \\(X\\) عملاً في {t1} ساعة و \\(Y\\) في {t2} ساعة؛ عملتا {together_h} ساعة ثم توقفت \\(Y\\). كم ساعة إضافية تحتاجها \\(X\\)؟'
            se = f'Remaining share \\(= 1 - {together_h}(\\frac{{1}}{{{t1}}}+\\frac{{1}}{{{t2}}}) = {rem_f}\\); multiplying by {t1} gives {ans_s[2:-2]} hr.'
            sa = f'العمل المتبقي {rem_f} وتُنجزه X في {ans_s} ساعة.'

        elif sub == 10:
            f_h = 4 + (var_i % 5)
            d_h = f_h + 4 + ((var_i + 1) % 3)
            r_ans = sp.Rational(f_h * d_h, d_h - f_h)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'inflow pipe fills a tank in {f_h} hr while an open drain empties a full tank in {d_h} hr',
                f'intake runs at \\(1/{f_h}\\) tank/hr concurrently with a drain releasing \\(1/{d_h}\\) tank/hr',
                f'starting empty with fill ({f_h} hr) and drain ({d_h} hr) valves open simultaneously',
                f'pump refills in {f_h} hr against an unsealed leak emptying in {d_h} hr',
            ]
            asks = ['hours required to fill the vat completely', 'net fill duration in hours', 'total hours to reach capacity', 'time until full tank']
            qe = wrap_qr_frame(var_i + 10, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'صمام تعبئة يملأ خزاناً في {f_h} ساعات ومصرف يفرغه في {d_h} ساعات. كم ساعة تلزم لملئه معاً؟'
            se = f'Net rate \\(= \\frac{{1}}{{{f_h}}} - \\frac{{1}}{{{d_h}}}\\); inverting gives {ans_s[2:-2]} hr.'
            sa = f'صافي المعدل \\(\\frac{{1}}{{{f_h}}}-\\frac{{1}}{{{d_h}}}\\) والزمن الكلي {ans_s} ساعة.'

        elif sub == 11:
            m1, d1 = [(6, 10), (8, 12), (10, 9), (12, 15), (9, 12), (15, 8), (14, 10), (16, 12)][var_i % 8]
            m2 = [10, 12, 15, 18, 12, 10, 20, 24][var_i % 8]
            if (2 * m1 * d1) % m2 != 0:
                m2 = m1
            d2 = (2 * m1 * d1) // m2
            ans_s = f'\\({d2}\\)'
            dists = distinct_int_distractors(d2, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {d2}'
            conds = [
                f'{m1} technicians build 1 lot in {d1} days at constant individual output',
                f'{m1} identical machines finish 1 batch over {d1} full days',
                f'equal-rate crews of {m1} assemble one shipment in {d1} days',
                f'{m1} analysts process one portfolio in {d1} days working uniformly',
            ]
            asks = [f'days needed by {m2} workers for DOUBLE that output', f'elapsed days for {m2} units to complete 2 lots', f'time in days for {m2} technicians to produce twice the batch', f'days required when scaling to {m2} workers for 2x load']
            qe = wrap_qr_frame(var_i + 11, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ينجز {m1} فنيين دفعة واحدة في {d1} يوماً. كم يوماً يحتاج {m2} فنيين لإنجاز ضعف الكمية؟'
            se = f'\\(2 \\times {m1} \\times {d1} \\div {m2} = {d2}\\) days.'
            sa = f'بقسمة \\(2 \\times {m1} \\times {d1}\\) على {m2} ينتج {d2} يوماً.'

        elif sub == 12:
            v1, v2 = [(30, 60), (40, 60), (20, 30), (30, 70), (50, 75), (45, 90), (24, 40), (36, 54)][var_i % 8]
            r_ans = sp.Rational(2 * v1 * v2, v1 + v2)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            dist_leg = math.lcm(v1, v2)
            conds = [
                f'a courier drives {dist_leg} miles outbound at {v1} mph and returns {dist_leg} miles at {v2} mph',
                f'outbound transit covers {dist_leg} miles at {v1} mph while the same-distance return runs at {v2} mph',
                f'equal legs of {dist_leg} miles are traveled at constant speeds {v1} mph out and {v2} mph back',
                f'a round trip traverses {dist_leg} miles each way at {v1} mph going and {v2} mph returning',
            ]
            asks = ['round-trip harmonic average speed (mph)', 'overall average speed in mph', 'mean speed across total distance and total time', 'true average velocity for the 2-leg journey']
            qe = wrap_qr_frame(var_i + 12, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تقطع مركبة {dist_leg} ميلاً ذهاباً بسرعة {v1} وإياباً بسرعة {v2}. ما متوسط السرعة؟'
            se = f'Harmonic mean \\(= \\frac{{2({v1})({v2})}}{{{v1}+{v2}}} = {ans_s[2:-2]}\\) mph.'
            sa = f'المتوسط التوافقي للسرعتين يساوي {ans_s}.'

        elif sub == 13:
            v_slow = 40 + 5 * (var_i % 5)
            v_diff = 10 + 5 * ((var_i + 1) % 3)
            v_fast = v_slow + v_diff
            head_h = [1.5, 2.0, 1.0, 2.5, 0.5, 1.5, 2.0, 1.0][var_i % 8]
            t_catch = sp.Rational(int(v_slow * head_h), v_diff)
            ans_s = fmt_frac(t_catch)
            dists = distinct_frac_distractors(t_catch.p, t_catch.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({t_catch.p}, {t_catch.q})'
            conds = [
                f'Truck A starts at {v_slow} mph and Truck B follows {head_h} hr later at {v_fast} mph',
                f'a slow convoy leaves at {v_slow} mph followed {head_h} hr later on the same route at {v_fast} mph',
                f'giving {head_h} hr head start at {v_slow} mph, a second vehicle chases at {v_fast} mph',
                f'two vehicles run identically oriented paths: first at {v_slow} mph, second departing {head_h} hr later at {v_fast} mph',
            ]
            asks = ['hours on the road until the faster vehicle catches up', 'catch-up duration in hours for Truck B', 'chase time until overtaking', 'elapsed hours from second departure to tie']
            qe = wrap_qr_frame(var_i + 13, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'انطلقت مركبة بسرعة {v_slow} وبعد {head_h} ساعة انطلقت ثانية خلفها بسرعة {v_fast}. متى تلحق بها؟'
            se = f'Head-start distance \\({int(v_slow*head_h)}\\) divided by closing speed {v_diff} gives {ans_s[2:-2]} hr.'
            sa = f'بقسمة مسافة السبق على فارق السرعة {v_diff} ينتج {ans_s} ساعة.'

        elif sub == 14:
            v1, v2 = 45 + 5 * (var_i % 4), 55 + 5 * ((var_i + 2) % 4)
            t_meet = 2 + (var_i % 3) + sp.Rational(1, 2) * (k % 2)
            D_tot = int((v1 + v2) * t_meet)
            ans_s = fmt_frac(t_meet)
            dists = distinct_frac_distractors(t_meet.p, t_meet.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({t_meet.p}, {t_meet.q})'
            conds = [
                f'two trains separated by {D_tot} miles head directly toward each other at {v1} mph and {v2} mph',
                f'vehicles at stations {D_tot} miles apart approach simultaneously at {v1} mph and {v2} mph',
                f'starting {D_tot} miles apart, westbound ({v1} mph) and eastbound ({v2} mph) units converge',
                f'combined closure speed sums {v1} mph and {v2} mph across an initial gap of {D_tot} miles',
            ]
            asks = ['hours elapsed until both meet', 'time to rendezvous in hours', 'meeting time from departure', 'exact hours until passing']
            qe = wrap_qr_frame(var_i + 14, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'قطاران بينهما {D_tot} ميلاً يتحركان نحو بعضهما بسرعتي {v1} و{v2} ميلاً/ساعة. بعد كم ساعة يلتقيان؟'
            se = f'Divide {D_tot} by sum speed {v1+v2}: {ans_s[2:-2]} hr.'
            sa = f'بقسمة {D_tot} على مجموع السرعتين ينتج {ans_s} ساعة.'

        elif sub == 15:
            train_l = 120 + 30 * (var_i % 5)
            tunnel_l = 380 + 50 * ((var_i + 1) % 6)
            tot_m = train_l + tunnel_l
            spd_ms = 20 + 5 * (var_i % 3)
            r_ans = sp.Rational(tot_m, spd_ms)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'a {train_l}-meter train travels at {spd_ms} m/s through a {tunnel_l}-meter tunnel',
                f'freight convoy of length {train_l} m moving at {spd_ms} m/s crosses a {tunnel_l}-m bridge completely',
                f'front locomotive enters a {tunnel_l}-m underpass with a {train_l}-m train at constant {spd_ms} m/s',
                f'total tail-exit distance sums {train_l} m train plus {tunnel_l} m tunnel at {spd_ms} m/s',
            ]
            asks = ['seconds from entry until the rear car exits', 'complete clearance time in seconds', 'total transit duration in seconds', 'exact seconds to clear completely']
            qe = wrap_qr_frame(var_i + 15, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'قطار طوله {train_l} متراً بسرعة {spd_ms} م/ث يعبر نفقاً طوله {tunnel_l} متراً. كم ثانية للعبور الكامل؟'
            se = f'Clearance distance \\(= {train_l}+{tunnel_l} = {tot_m}\\) m; divided by {spd_ms} m/s = {ans_s[2:-2]} s.'
            sa = f'المسافة الكلية {tot_m} متراً والزمن {ans_s} ثانية.'

        elif sub == 16:
            thresh = 10000 + 2000 * (var_i % 4)
            r_lo, r_hi = 4 + (var_i % 3), 8 + (var_i % 3)
            sales = thresh + 5000 + 2500 * (k % 3)
            comm = (thresh * r_lo + (sales - thresh) * r_hi) // 100
            ans_s = f'\\({comm}\\)'
            dists = distinct_int_distractors(comm, [-150, 150, 300], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {comm}'
            conds = [
                f'sales pay {r_lo}% on the initial \\${thresh:,} and {r_hi}% beyond \\${thresh:,} across \\${sales:,} revenue',
                f'a {r_lo}% baseline rate covers up to \\${thresh:,} while {r_hi}% covers excess sales out of \\${sales:,}',
                f'two-bracket commission pays {r_lo}% on the first \\${thresh:,} then {r_hi}% above that on \\${sales:,}',
                f'monthly gross \\${sales:,} splits at \\${thresh:,} under {r_lo}% lower and {r_hi}% upper commission rates',
            ]
            asks = ['total dollar commission earned', 'payout in dollars', 'combined bracket bonus ($)', 'net sales commission']
            qe = wrap_qr_frame(var_i, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'عمولة {r_lo}% على أول {thresh:,} دولار و{r_hi}% على ما زاد عنها لمبيعات {sales:,} دولاراً. ما العمولة الكلية؟'
            se = f'\\({r_lo}\\%({thresh}) + {r_hi}\\%({sales-thresh}) = \\${comm}\\).'
            sa = f'مجموع الشريحتين يساوي {comm} دولاراً.'

        elif sub == 17:
            p_old = [4, 5, 8, 10, 6, 12, 15, 20][var_i % 8]
            pt_gain = [2, 3, 2, 5, 3, 6, 3, 5][var_i % 8]
            r_rel = sp.Rational(pt_gain * 100, p_old)
            ans_s = fmt_frac(r_rel)
            dists = distinct_frac_distractors(r_rel.p, r_rel.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_rel.p}, {r_rel.q})'
            conds = [
                f'annual default incidence moves from {p_old}% to {p_old + pt_gain}% (+{pt_gain} percentage points)',
                f'tax rate climbs from {p_old}% up to {p_old + pt_gain}% year-over-year',
                f'error rate increases by {pt_gain} percentage points off an initial {p_old}%',
                f'share shifts from {p_old}% last term to {p_old + pt_gain}% this term',
            ]
            asks = ['relative percentage increase (without %)', 'percent change relative to starting rate', 'proportional rise (omit % sign)', 'relative percentage growth']
            qe = wrap_qr_frame(var_i + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ارتفعت النسبة من {p_old}% إلى {p_old + pt_gain}%. ما الزيادة النسبية المئوية؟'
            se = f'Relative rise \\(= \\frac{{{pt_gain}}}{{{p_old}}} \\times 100 = {ans_s[2:-2]}\\).'
            sa = f'الزيادة النسبية تساوي {ans_s}.'

        elif sub == 18:
            p_up = [8, 12, 20, 14, 10, 15, 25, 16][var_i % 8]
            s_dn = [10, 20, 20, 5, 10, 15, 25, 20][var_i % 8]
            pct_u = (sp.Rational(100 + p_up, 100 - s_dn) - 1) * 100
            ans_s = fmt_frac(pct_u)
            dists = distinct_frac_distractors(pct_u.p, pct_u.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({pct_u.p}, {pct_u.q})'
            conds = [
                f'box price rises {p_up}% while net weight per box shrinks {s_dn}%',
                f'package fee increases {p_up}% alongside a {s_dn}% reduction in volume',
                f'a vendor boosts sticker price {p_up}% and trims container size {s_dn}%',
                f'unit quantity falls {s_dn}% even as cost increases {p_up}%',
            ]
            asks = ['percentage gain in price per kilogram (no %)', 'effective percent jump in unit rate', 'percent rise per unit mass (omit %)', 'relative increase in unit cost']
            qe = wrap_qr_frame(var_i + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ارتفع السعر {p_up}% ونقص الوزن {s_dn}%. ما زيادة سعر الكيلوجرام؟'
            se = f'Unit price ratio \\(\\frac{{{100+p_up}}}{{{100-s_dn}}}\\), yielding gain {ans_s[2:-2]}.'
            sa = f'معامل السعر الجديد يعطي زيادة {ans_s}.'

        elif sub == 19:
            a, b, c = [(3, 5, 7), (2, 5, 8), (4, 5, 6), (3, 4, 8), (1, 3, 6), (2, 7, 9), (3, 6, 7), (4, 7, 9)][var_i % 8]
            step_v = 12 + (k % 5) * 3
            tot_d = (a + b + c) * step_v
            ans = (c - a) * step_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-step_v, step_v, 2 * step_v], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'\\${tot_d:,} divides among three partners in proportion \\({a}:{b}:{c}\\)',
                f'capital pool \\${tot_d:,} splits by parts \\({a}:{b}:{c}\\)',
                f'three shares totaling \\${tot_d:,} sit in ratio \\({a}:{b}:{c}\\)',
                f'a grant of \\${tot_d:,} allocates in exact proportion \\({a}:{b}:{c}\\)',
            ]
            asks = ['dollar gap between largest and smallest shares', 'amount separating top and bottom allocations', 'difference in dollars between extreme shares', 'spread between highest and lowest payouts']
            qe = wrap_qr_frame(var_i + 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'قُسّم {tot_d:,} دولاراً بنسبة \\({a}:{b}:{c}\\). ما الفرق بين أكبر وأصغر حصة؟'
            se = f'One part equals {step_v}; gap of ({c}-{a}) parts = \\${ans}.'
            sa = f'قيمة الجزء {step_v} والفارق {ans}.'

        else:
            r_inc = [25, 50, 60, 100, 20, 40, 200, 300][var_i % 8]
            t_save = sp.Rational(r_inc * 100, 100 + r_inc)
            ans_s = fmt_frac(t_save)
            dists = distinct_frac_distractors(t_save.p, t_save.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({t_save.p}, {t_save.q})'
            conds = [
                f'line speed accelerates by {r_inc}% for the same fixed order',
                f'hourly throughput rises {r_inc}% at constant total workload',
                f'output rate climbs {r_inc}% via automation upgrades',
                f'efficiency scales processing speed upward by {r_inc}%',
            ]
            asks = ['percent reduction in total duration (omit %)', 'fractional percent time saved', 'percentage drop in completion time', 'relative decrease in required time (no % sign)']
            qe = wrap_qr_frame(var_i + 4, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'زادت سرعة الإنتاج {r_inc}% لنفس العمل. ما نسبة الوفر في الزمن؟'
            se = f'Time factor = \\(\\frac{{100}}{{{100+r_inc}}}\\), saving {ans_s[2:-2]}.'
            sa = f'الزمن الجديد يقل بنسبة {ans_s}.'

        item = make_item(start_idx + k, 'gmat-percents-ratios-rates', (sub % 7) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Convert percent changes directly into decimal or rational multipliers.', 'Write rates as Work/Time or Distance/Time before combining.', 'Keep the starting baseline cleanly in the denominator.'],
                         ['حوّل النسب المئوية إلى معاملات ضرب عشرية أو كسرية.', 'اكتب المعدلات بصيغة العمل على الزمن قبل الجمع.', 'تأكد من القسمة على القيمة الأساسية الصحيحة.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items
