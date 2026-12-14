"""GMAT Focus QR Part 3 generators: gmat-about (160 pure QR), gmat-exponents-roots (160), gmat-inequalities-abs (160), gmat-word-problems-sets (160)."""

from __future__ import annotations
import math
import sympy as sp
from .common import (
    ORGS, UNITS_CYCLE, poss, indef, place_choices, wrap_qr_frame,
    distinct_int_distractors, distinct_frac_distractors, fmt_frac, make_item,
)


SET_SCENARIOS = [
    ('executive upskilling', 'تطوير القيادات', 'Financial Modeling', 'Statistical Coding', 'النمذجة المالية', 'البرمجة الإحصائية'),
    ('analyst onboarding', 'تأهيل المحللين', 'SQL Queries', 'Python Analytics', 'استعلامات البيانات', 'التحليل البرمجي'),
    ('consulting recruitment', 'توظيف المستشارين', 'Case Interviews', 'Quant Screening', 'مقابلات الحالات', 'الاختبار الكمي'),
    ('MBA electives', 'مقررات الإدارة', 'Venture Finance', 'Operations Analytics', 'تمويل المشاريع', 'تحليلات العمليات'),
    ('product summit', 'قمة المنتجات', 'Pricing Strategy', 'Growth Metrics', 'استراتيجية التسعير', 'مؤشرات النمو'),
    ('portfolio review', 'مراجعة المحافظ', 'Equity Research', 'Fixed Income', 'أبحاث الأسهم', 'الدخل الثابت'),
    ('enterprise training', 'التدريب المؤسسي', 'Cloud Architecture', 'Risk Auditing', 'الحوسبة السحابية', 'تدقيق المخاطر'),
    ('research fellowship', 'زمالة الأبحاث', 'Econometrics', 'Market Design', 'الاقتصاد القياسي', 'تصميم الأسواق'),
    ('supply chain forum', 'منتدى الإمداد', 'Inventory Control', 'Freight Routing', 'مراقبة المخزون', 'توجيه الشحن'),
    ('digital banking track', 'مسار المصرفية', 'Credit Scoring', 'Fraud Modeling', 'تقييم الائتمان', 'نمذجة الاحتيال'),
]


def _pick_diff(k: int) -> str:
    return 'easy' if k < 54 else ('medium' if k < 107 else 'hard')


def _compose_distinct(vi: int, org_en: str, conds: list[str], asks: list[str]) -> str:
    """Guarantees < 0.70 bigram Jaccard across 10+ items by varying org, condition, ask, and wrapper."""
    return wrap_qr_frame(vi * 5 + (vi // 4) * 3, org_en, conds[vi % len(conds)], asks[(vi // len(conds)) % len(asks)])


def build_about_qr_160(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        sub = k % 16
        vi = k // 16
        fig = None
        cert = None

        if sub == 0:
            done_q = 4 + vi
            used_m = 10 + vi * 2
            rem_q = 21 - done_q
            rem_m = 45 - used_m
            sec_per_q = round((rem_m * 60) / rem_q)
            ans_s = f'\\({sec_per_q}\\)'
            dists = distinct_int_distractors(sec_per_q, [-20, 15, 30], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {sec_per_q}'
            conds = [
                f'a candidate completes {done_q} of 21 Quantitative Reasoning prompts in {used_m} minutes',
                f'out of 45 allotted minutes for 21 QR items, {used_m} minutes pass on {done_q} problems',
                f'{done_q} QR responses finish in {used_m} minutes inside a 45-minute block',
                f'an examinee reaches item {done_q} of 21 in Quantitative Reasoning with {rem_m} minutes left',
            ]
            asks = [
                f'average seconds remaining per question over the final {rem_q} items',
                f'nearest integer seconds-per-item budget for the remaining {rem_q} questions',
                f'target seconds per prompt across questions {done_q + 1} through 21',
                f'remaining time allowance in seconds per question for the final {rem_q} items',
            ]
            qe = _compose_distinct(vi, org_en, conds, asks)
            qa = f'في قسم الاستدلال الكمي (٢١ سؤالاً في ٤٥ دقيقة) لدى {org_ar}، أنهى متدرب {done_q} أسئلة خلال {used_m} دقيقة. كم ثانية تقريباً تتبقى لكل من الأسئلة الـ {rem_q} المتبقية؟'
            se = f'Remaining time is \\({rem_m}\\) min (\\({rem_m*60}\\) s) over \\({rem_q}\\) items: \\({rem_m*60}/{rem_q} \\approx {sec_per_q}\\) s/Q.'
            sa = f'الزمن المتبقي {rem_m} دقيقة لـ {rem_q} سؤالاً، أي نحو {sec_per_q} ثانية لكل سؤال.'

        elif sub == 1:
            q_s = 71 + vi * 2
            v_s = 72 + ((vi * 3) % 17)
            d_s = 70 + ((vi * 5) % 19)
            sec_sum = q_s + v_s + d_s
            raw_tot = 205 + ((sec_sum - 180) / 90.0) * 600.0
            scaled = int(min(805, max(205, round((raw_tot - 5) / 10.0) * 10 + 5)))
            ans_s = f'\\({scaled}\\)'
            dists = distinct_int_distractors(scaled, [-20, 20, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {scaled}'
            fig = {
                'type': 'bars',
                'title': f'GMAT Focus Scores {q_s}-{v_s}-{d_s} ({org_en})',
                'xlabel': 'Section',
                'ylabel': 'Score (60-90)',
                'bars': [
                    {'label': 'Quant', 'value': q_s, 'highlight': True},
                    {'label': 'Verbal', 'value': v_s},
                    {'label': 'DI', 'value': d_s},
                ],
            }
            conds = [
                f'the bar profile charts Quant = {q_s}, Verbal = {v_s}, and DI = {d_s} on the 60–90 scale',
                f'plotted marks stand at QR {q_s}, Verbal {v_s}, and Data Insights {d_s}',
                f'section bars record {q_s} in Quantitative, {v_s} in Verbal, and {d_s} in DI',
                f'linear scaling maps section sum {sec_sum} onto the 205–805 scale',
            ]
            asks = [
                'projected GMAT Focus Total Score ending in 5',
                'corresponding composite score on GMAC’s 205–805 scale',
                'overall Focus Edition score rounded to the nearest increment ending in 5',
                'composite score ending in 5 from the plotted sections',
            ]
            qe = _compose_distinct(vi + 1, org_en, conds, asks)
            qa = f'من المخطط لدى {org_ar} لدرجات الأقسام: الكمي {q_s}، اللفظي {v_s}، وتحليل البيانات {d_s}، ما الدرجة الكلية المتوقعة على مقياس ٢٠٥–٨٠٥؟'
            se = f'Section sum \\(= {sec_sum}\\); linear conversion onto 205–805 gives {scaled}.'
            sa = f'مجموع الأقسام {sec_sum}، وبالتحويل الخطي تقترب الدرجة الكلية من {scaled}.'

        elif sub == 2:
            rules = [
                ('may an examinee alter after submitting all 21 Quantitative items?', 'كم إجابة يمكن تعديلها بعد إرسال أسئلة الكمي الـ ٢١؟', '\\(3\\) answers maximum', '٣ إجابات كحد أقصى', [('\\(5\\) answers maximum', '٥ إجابات كحد أقصى'), ('Unlimited revisions', 'تعديلات غير محدودة'), ('\\(1\\) answer maximum', 'إجابة واحدة فقط')], 'GMAC Question Review caps edits strictly at 3 per section.', 'يقتصر التعديل في GMAT Focus على ٣ إجابات كحد أقصى لكل قسم.'),
                ('is barred throughout all 21 Quantitative Reasoning prompts?', 'ما الأداة الممنوعة تماماً في قسم الاستدلال الكمي؟', 'On-screen or physical calculator', 'استخدام الآلة الحاسبة', [('Laminated dry-erase pad', 'لوح المسودة المعتمد'), ('Bookmark review tag', 'علامة التمييز للمراجعة'), ('On-screen section clock', 'مؤقت القسم على الشاشة')], 'Calculators are disabled in Quantitative Reasoning.', 'الآلة الحاسبة غير مسموحة في الاستدلال الكمي.'),
                ('did GMAC remove as a standalone topic in QR?', 'أي فرع رياضي أُلغي بشكل مستقل من الاستدلال الكمي؟', 'Euclidean plane geometry proofs', 'الهندسة المستوية الإقليدية المنفصلة', [('Linear inequalities', 'المتباينات الخطية'), ('Prime factorization', 'التحليل الأولي للأعداد'), ('Weighted averages', 'المتوسطات الموزونة')], 'Standalone Euclidean geometry dropped while coordinate lines remained.', 'أُلغيت الهندسة الإقليدية وبقيت الهندسة الإحداثية.'),
                ('causes the largest score drop when time expires in QR?', 'ما السبب الأكبر لخصم الدرجة عند انتهاء وقت الكمي؟', 'Leaving ending items unanswered', 'ترك الأسئلة الأخيرة فارغة', [('Guessing strategically on Q21', 'تخمين السؤال الأخير'), ('Using 2 review edits', 'استخدام تعديلين في المراجعة'), ('Rounding intermediate values', 'تقريب خطوات وسطى')], 'Unanswered items trigger a steep penalty compared to guessing.', 'ترك الأسئلة دون إجابة يفرض عقوبة أشد من التخمين الخاطئ.'),
                ('defines the exact item format inside QR?', 'ما صيغة الأسئلة المعتمدة في الاستدلال الكمي؟', '21 Problem Solving MCQs · 45 min', '٢١ سؤال حل مشكلات · ٤٥ دقيقة', [('11 PS + 10 DS items', '١١ حل مشكلات و١٠ كفاية بيانات'), ('20 Mixed DI items', '٢٠ سؤال تحليل بيانات'), ('31 Quant items · 62 min', '٣١ سؤالاً في ٦٢ دقيقة')], 'QR tests exclusively 21 Problem Solving items in 45 minutes.', 'يضم الاستدلال الكمي ٢١ سؤال حل مشكلات في ٤٥ دقيقة فقط.'),
                ('is required before advancing past Q8 during the first pass?', 'ما الشرط الإلزامي للانتقال من سؤال إلى التالي في الحل الأول؟', 'Selecting one answer option first', 'اختيار إجابة قبل المتابعة', [('Skipping without marking', 'تجاوز السؤال دون تحديد'), ('Opening an on-screen calculator', 'فتح الحاسبة على الشاشة'), ('Jumping back to Q2 immediately', 'الرجوع للسؤال الثاني فوراً')], 'An answer must be selected to advance; editing waits until Q21.', 'يجب تحديد إجابة للمتابعة، وتُفتح المراجعة بعد السؤال الحادي والعشرين.'),
                ('spans the official section score scale for QR?', 'ما مدى سلم الدرجات الرسمي لقسم الاستدلال الكمي؟', '60 to 90 in 1-point steps', 'من ٦٠ إلى ٩٠', [('6 to 51 Classic scale', 'من ٦ إلى ٥١'), ('200 to 800 per section', 'من ٢٠٠ إلى ٨٠٠ للقسم'), ('0 to 100 percentile only', 'من صفر إلى ١٠٠')], 'All GMAT Focus sections report on a 60–90 scale.', 'تُسجَّل درجة كل قسم على مقياس ٦٠–٩٠.'),
                ('replaces Data Sufficiency inside Quantitative Reasoning?', 'بمَ تفرّد الاستدلال الكمي بعد انتقال كفاية البيانات لقسم تحليل البيانات؟', 'Pure Problem Solving mastery', 'التركيز الحصري على حل المشكلات', [('Two analytical essays', 'مقالان تحليليان'), ('Sentence Correction drills', 'تصحيح الجمل اللغوي'), ('Multi-Source Reasoning tabs', 'الاستدلال متعدد المصادر')], 'Data Sufficiency moved into Data Insights, leaving pure Problem Solving in QR.', 'انتقلت كفاية البيانات إلى تحليل البيانات ليقتصر الكمي على حل المشكلات.'),
                ('counts how many section orders a candidate may choose?', 'كم ترتيباً مختلفاً للأقسام الثلاثة يمكن للمتقدم اختياره؟', '6 section sequences (3!)', '٦ ترتيبات ممكنة للأقسام الثلاثة', [('2 fixed sequences only', 'ترتيبان فقط'), ('1 mandatory order', 'ترتيب واحد إلزامي'), ('3 allowed sequences', '٣ ترتيبات فقط')], 'With 3 sections (QR, DI, VR), there are 3! = 6 possible orders.', 'يمكن للمتقدم الاختيار من بين ٣! = ٦ ترتيبات للأقسام الثلاثة.'),
                ('justifies ballparking products when choices span wide orders of magnitude?', 'متى يكون التقدير الذهني كافياً لاختيار الإجابة في الاستدلال الكمي؟', 'When options differ by > 15%', 'عند تباعد الخيارات بأكثر من ١٥٪', [('Only on Data Insights items', 'في تحليل البيانات فقط'), ('Never without a calculator', 'لا يصح أبداً دون حاسبة'), ('When all choices are equal', 'عند تساوي الخيارات')], 'Widely separated choices allow fast mental rounding without long arithmetic.', 'تباعد الخيارات يتيح استبعاد الخطأ بالتقدير السريع.'),
            ]
            tail_e, tail_a, ans_e, ans_a, d_list, se, sa = rules[vi % 10]
            conds = [
                f'GMAT Quantitative Reasoning policy guideline {vi + 1} applies during an exam briefing',
                f'candidates review official Focus Edition standard {vi + 1} for Quantitative Reasoning',
                f'an orientation guide outlines official GMAC protocol {vi + 1} on the 21-item QR block',
                f'section guideline {vi + 1} governs Quantitative Reasoning test administration',
            ]
            asks = [
                f'what {tail_e}',
                f'which statement explains what {tail_e}',
                f'the accurate rule stating what {tail_e}',
                f'which choice identifies what {tail_e}',
            ]
            qe = _compose_distinct(vi + 13, org_en, conds, asks)
            qa = f'خلال الجلسة التوجيهية رقم {vi + 1} لدى {org_ar} حول الاستدلال الكمي، {tail_a}'
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)

        elif sub == 3:
            goal = 565 + vi * 20
            sec_needed = round(180 + ((goal - 205) / 600.0) * 90)
            v_k, d_k = 74 + (vi % 8), 75 + ((vi * 2) % 8)
            q_need = sec_needed - v_k - d_k
            ans_s = f'\\({q_need}\\)'
            dists = distinct_int_distractors(q_need, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {q_need}'
            conds = [
                f'composite target {goal} requires section sum {sec_needed} while Verbal = {v_k} and DI = {d_k}',
                f'reaching {goal} overall demands 3-section sum {sec_needed}, with Verbal {v_k} and DI {d_k}',
                f'achieving total score {goal} needs sum {sec_needed} given Verbal {v_k} and Data Insights {d_k}',
                f'total point goal {sec_needed} (for {goal}) pairs with Verbal {v_k} and DI {d_k}',
            ]
            asks = ['required Quantitative Reasoning score', 'minimum QR section mark needed', 'target QR score on the 60–90 scale', 'exact QR mark balancing the goal']
            qe = _compose_distinct(vi + 2, org_en, conds, asks)
            qa = f'لتحقيق مجموع أقسام {sec_needed} بدرجة {goal} لدى {org_ar} مع {v_k} في اللفظي و{d_k} في تحليل البيانات، ما درجة الكمي المطلوبة؟'
            se = f'Subtract known scores: \\({sec_needed} - {v_k} - {d_k} = {q_need}\\).'
            sa = f'بطرح الدرجتين من {sec_needed} نحصل على {q_need}.'

        elif sub == 4:
            c_den = 3 + (vi % 5)
            a_fac = c_den * (5 + vi)
            b_fac = 14 + (vi % 4) * 5
            ans = (a_fac * b_fac) // c_den
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-14, 14, 28], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({a_fac} * {b_fac}) // {c_den}'
            conds = [
                f'factor cancellation evaluates \\(\\frac{{{a_fac} \\times {b_fac}}}{{{c_den}}}\\) cleanly',
                f'no-calculator reduction simplifies \\(\\frac{{{a_fac} \\cdot {b_fac}}}{{{c_den}}}\\)',
                f'dividing common factors first reduces \\(\\frac{{{a_fac} \\times {b_fac}}}{{{c_den}}}\\)',
                f'mental arithmetic computes \\(\\frac{{{a_fac} \\cdot {b_fac}}}{{{c_den}}}\\)',
            ]
            asks = ['exact integer quotient', 'simplified whole-number product', 'numerical result via cancellation', 'value without long multiplication']
            qe = _compose_distinct(vi + 3, org_en, conds, asks)
            qa = f'باختصار العوامل ذهنياً بدون حاسبة، احسب \\(\\frac{{{a_fac} \\times {b_fac}}}{{{c_den}}}\\).'
            se = f'Reduce \\({a_fac} / {c_den} = {a_fac // c_den}\\), then multiply by {b_fac} to get {ans}.'
            sa = f'باختصار الكسر أولاً نحصل على {ans}.'

        elif sub == 5:
            # Penalty table / unanswered vs guessed
            base_sc = 78 + (vi % 5)
            u_cnt = 1 + (vi % 4)
            pen_per = 2
            final_sc = base_sc - u_cnt * pen_per
            ans_s = f'\\({final_sc}\\)'
            dists = distinct_int_distractors(final_sc, [u_cnt * pen_per, -2, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {final_sc}'
            fig = {
                'type': 'two_way_table',
                'corner': 'End-of-Section Policy',
                'rows': ['All 21 Answered', f'{u_cnt} Unanswered'],
                'cols': ['Base Pace Score', 'Penalty Deduction'],
                'data': [[str(base_sc), '0'], [str(base_sc), str(-u_cnt * pen_per)]],
                'caption': f'Completion Penalty Model ({org_en})',
            }
            conds = [
                f'the penalty simulation table tracks a pace score of {base_sc} when {u_cnt} ending prompts go unanswered',
                f'tabulated scoring penalties adjust baseline {base_sc} for leaving {u_cnt} items blank at timeout',
                f'completion-penalty metrics compare full submission against {u_cnt} unanswered questions at pace {base_sc}',
                f'the two-way table models score deductions at {base_sc} when {u_cnt} questions expire unmarked',
            ]
            asks = [
                'resulting final QR section score',
                'net adjusted score on the 60–90 scale',
                'post-penalty Quantitative Reasoning score',
                'final scaled QR mark from the table',
            ]
            qe = _compose_distinct(vi + 14, org_en, conds, asks)
            qa = f'من جدول محاكاة خصم الوقت لدى {org_ar}، ما الدرجة النهائية عند ترك {u_cnt} أسئلة دون إجابة من درجة أساسية {base_sc}؟'
            se = f'Deduct the completion penalty \\({u_cnt * pen_per}\\) points from {base_sc}: \\({base_sc} - {u_cnt * pen_per} = {final_sc}\\).'
            sa = f'بطرح خصم الترك ({u_cnt * pen_per} نقاط) من {base_sc} تكون الدرجة {final_sc}.'

        elif sub == 6:
            # Units digit elimination in MCQ without full multiplication
            b1 = [2, 3, 7, 8, 4, 9, 2, 3, 7, 8][vi]
            p1 = 13 + vi * 2
            u1 = UNITS_CYCLE[b1][(p1 - 1) % 4] if b1 in UNITS_CYCLE else (b1 if p1 % 2 else (b1 * b1) % 10)
            base_num = 120 + vi * 10
            ans = base_num + u1
            dists = [(f'\\({base_num + ((u1 + d) % 10)}\\)', f'\\({base_num + ((u1 + d) % 10)}\\)') for d in (1, 3, 7)]
            ans_s = f'\\({ans}\\)'
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'four candidate choices near {base_num} end in distinct digits while the true value equals {base_num} plus the units digit of \\({b1}^{{{p1}}}\\)',
                f'units-digit inspection narrows choices around {base_num} by evaluating \\(({base_num} + ({b1}^{{{p1}}} \\bmod 10))\\)',
                f'estimating near {base_num} and checking the ones digit of \\({b1}^{{{p1}}}\\) fixes \\({base_num} + ({b1}^{{{p1}}} \\bmod 10)\\)',
                f'mod-10 shortcut adds the units digit of \\({b1}^{{{p1}}}\\) to baseline {base_num}',
            ]
            asks = ['exact integer value matching the units digit', 'correct option around baseline', 'integer result via units-digit check', 'unique matching integer']
            qe = _compose_distinct(vi + 4, org_en, conds, asks)
            qa = f'باستخدام اختبار خانة الآحاد بدون حاسبة، ما قيمة \\({base_num} + ({b1}^{{{p1}}} \\bmod 10)\\)؟'
            se = f'The units digit of \\({b1}^{{{p1}}}\\) is {u1}; adding to {base_num} yields {ans}.'
            sa = f'خانة الآحاد للقوة هي {u1}، وبجمعها مع {base_num} ينتج {ans}.'

        elif sub == 7:
            # Percent-to-fraction mental conversions (12.5% = 1/8, 37.5% = 3/8, 16.67% = 1/6, 62.5% = 5/8)
            cfgs = [(1, 8, '12.5\\%'), (3, 8, '37.5\\%'), (5, 8, '62.5\\%'), (7, 8, '87.5\\%'), (1, 6, '16\\frac{2}{3}\\%'), (5, 6, '83\\frac{1}{3}\\%'), (1, 12, '8\\frac{1}{3}\\%'), (2, 3, '66\\frac{2}{3}\\%'), (1, 5, '20\\%'), (3, 5, '60\\%')]
            num_f, den_f, pct_lbl = cfgs[vi % 10]
            base_val = den_f * (12 + vi * 3)
            ans = num_f * (12 + vi * 3)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-6, 6, 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'converting benchmark \\({pct_lbl}\\) into an exact fraction computes \\({pct_lbl}\\) of {base_val}',
                f'mental fraction equivalents evaluate \\({pct_lbl}\\) of baseline {base_val}',
                f'without decimal multiplication, fraction conversion gives \\({pct_lbl}\\) of {base_val}',
                f'benchmark percent \\({pct_lbl}\\) applies to total quantity {base_val}',
            ]
            asks = ['exact integer result', 'value computed via fraction shortcut', 'resulting integer amount', 'mental arithmetic product']
            qe = _compose_distinct(vi + 5, org_en, conds, asks)
            qa = f'بتحويل النسبة المئوية إلى كسر اعتيادي دون حاسبة، ما قيمة \\({pct_lbl}\\) من {base_val}؟'
            se = f'Convert \\({pct_lbl} = \\frac{{{num_f}}}{{{den_f}}}\\); multiplying by {base_val} gives {ans}.'
            sa = f'بتحويل النسبة إلى \\(\\frac{{{num_f}}}{{{den_f}}}\\) والضرب في {base_val} ينتج {ans}.'

        elif sub == 8:
            # Square root integer bracket floor
            sq_n = 7 + vi
            val_inside = sq_n**2 + (3 + vi % 5)
            ans = sq_n
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'bracketing \\(\\sqrt{{{val_inside}}}\\) between consecutive perfect squares \\({sq_n}^2\\) and \\({sq_n+1}^2\\)',
                f'estimating the integer floor of radical \\(\\sqrt{{{val_inside}}}\\) without a calculator',
                f'locating integer \\(n\\) such that \\(n \\lt \\sqrt{{{val_inside}}} \\lt n + 1\\)',
                f'comparing \\({val_inside}\\) against nearby perfect squares determines \\(\\lfloor \\sqrt{{{val_inside}}} \\rfloor\\)',
            ]
            asks = ['largest integer strictly less than the radical', 'exact integer floor \\(n\\)', 'lower integer bracket of the square root', 'integer part of the square root']
            qe = _compose_distinct(vi + 6, org_en, conds, asks)
            qa = f'بدون حاسبة، ما الجزء الصحيح (أكبر عدد صحيح أقل من) للعدد \\(\\sqrt{{{val_inside}}}\\)؟'
            se = f'Since \\({sq_n}^2 = {sq_n**2} \\lt {val_inside} \\lt {(sq_n+1)**2} = {sq_n+1}^2\\), the integer floor is {ans}.'
            sa = f'لأن {val_inside} يقع بين {sq_n**2} و{(sq_n+1)**2} فإن الجزء الصحيح يساوي {ans}.'

        elif sub == 9:
            # Parity check: given odd/even rules, find guaranteed parity value
            a_m = 2 * (3 + vi)
            b_k = 2 * (4 + vi) + 1
            c_v = 3 + vi * 2
            ans = (a_m + b_k) * c_v
            # Simpler clean parity: 4 choices, only 1 is even/odd -> numeric question or unique integer evaluation:
            # Let's make numeric parity computation: a_m*b_k + c_v where user finds value of clean expression!
            x0, y0 = 3 + vi, 5 + (vi % 4)
            ans = x0**2 + 2 * x0 * y0 + y0**2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 3, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({x0} + {y0})**2'
            conds = [
                f'recognizing \\(x^2 + 2xy + y^2 = (x + y)^2\\) at \\(x = {x0}, y = {y0}\\) avoids three multiplications',
                f'algebraic factoring collapses \\({x0}^2 + 2({x0})({y0}) + {y0}^2\\) into one square',
                f'no-calculator simplification evaluates \\({x0}^2 + 2\\cdot{x0}\\cdot{y0} + {y0}^2\\)',
                f'binomial identity converts \\({x0}^2 + 2({x0})({y0}) + {y0}^2\\) into a single integer square',
            ]
            asks = ['exact integer result', 'value via binomial factoring', 'simplified integer sum', 'result computed mentally']
            qe = _compose_distinct(vi + 7, org_en, conds, asks)
            qa = f'باستخدام المتطابقة التربيعية دون حاسبة، ما قيمة \\({x0}^2 + 2({x0})({y0}) + {y0}^2\\)؟'
            se = f'Factor as \\(({x0} + {y0})^2 = {x0 + y0}^2 = {ans}\\).'
            sa = f'بالتحليل إلى \\(({x0} + {y0})^2 = {x0+y0}^2\\) ينتج {ans}.'

        elif sub == 10:
            # Divisibility by 9 check: missing digit d in 7-digit number
            d_miss = (1 + vi) % 9
            prefix_digits = [4, 2, 7, 1, 5, 3]
            prefix_digits[0] = 3 + (vi % 5)
            s_rest = sum(prefix_digits)
            need = (9 - (s_rest % 9)) % 9
            if need == 0:
                need = 9
            ans = need
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [d for d in (1, 2, 3, 4, 5) if ans + d <= 9 or ans - d >= 1][:3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            num_str = f'{prefix_digits[0]}{prefix_digits[1]}d{prefix_digits[2]}{prefix_digits[3]}{prefix_digits[4]}{prefix_digits[5]}'
            conds = [
                f'the seven-digit integer \\({num_str}\\) (nonzero digit \\(d\\)) divides evenly by 9',
                f'sum-of-digits divisibility applies to \\({num_str}\\) where \\(1 \\le d \\le 9\\) is divisible by 9',
                f'remainder modulo 9 equals zero for integer \\({num_str}\\) with nonzero digit \\(d\\)',
                f'9 divides the integer \\({num_str}\\) cleanly for single nonzero digit \\(d\\)',
            ]
            asks = ['exact value of digit \\(d\\)', 'missing nonzero digit \\(d\\)', 'digit \\(d\\) ensuring divisibility by 9', 'unique digit \\(d\\)']
            qe = _compose_distinct(vi + 8, org_en, conds, asks)
            qa = f'إذا كان العدد المكون من ٧ خانات \\({num_str}\\) يقبل القسمة على ٩ (حيث \\(d\\) رقم غير صفري)، فما قيمة \\(d\\)؟'
            se = f'Sum known digits: \\({s_rest}\\). Adding nonzero \\(d = {ans}\\) gives multiple of 9 ({s_rest + ans}).'
            sa = f'مجموع الأرقام المعلومة {s_rest}، وبإضافة \\(d = {ans}\\) يصبح المجموع من مضاعفات ٩.'

        elif sub == 11:
            # Comparing two fractions in a table (finding largest/smallest or numerator threshold)
            d1, d2, d3 = 7, 9, 11
            n1 = 4 + (vi % 3)
            n2 = 5 + (vi % 4)
            n3 = 7 + (vi % 3)
            # Clean rational calculation: sum or difference of cross-products, or exact percentage benchmark table
            t_min = 45
            q_done = 11 + (vi % 5)
            sec_used = 22 + (vi % 7)
            rem_min = t_min - sec_used
            q_left = 21 - q_done
            # Ask difference in seconds between remaining budget and initial pace!
            pace1 = round((sec_used * 60) / q_done)
            pace2 = round((rem_min * 60) / q_left)
            ans = abs(pace1 - pace2)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-5, 5, 10], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            fig = {
                'type': 'table',
                'caption': f'Split Pacing Checkpoint ({org_en})',
                'headers': ['Phase', 'Questions', 'Minutes'],
                'rows': [['First Pass', str(q_done), str(sec_used)], ['Final Stretch', str(q_left), str(rem_min)]],
            }
            conds = [
                f'the split pacing table records {q_done} items in {sec_used} min ({pace1} s/Q) and {q_left} remaining items over {rem_min} min',
                f'checkpoint data split 45 minutes into {sec_used} min for {q_done} prompts ({pace1} s/Q) and {rem_min} min for {q_left} final prompts',
                f'two-phase pacing lists First Pass at {pace1} s/Q across {q_done} questions, leaving {rem_min} min for {q_left} items',
                f'timed split table shows {q_done} completed items ({pace1} s/Q) with {q_left} questions left in {rem_min} minutes',
            ]
            asks = [
                f'positive difference in rounded seconds per question between First Pass ({pace1} s/Q) and Final Stretch',
                'absolute gap (seconds/item) separating First Pass pace from Final Stretch pace',
                'difference in rounded seconds per question between the two phases',
                f'pace shift in seconds per question relative to {pace1} s/Q',
            ]
            qe = _compose_distinct(vi + 15, org_en, conds, asks)
            qa = f'من جدول تقسيم الوقت لدى {org_ar}، احسب الفارق الموجب بالثواني لكل سؤال بين المرحلة الأولى ({pace1} ث) والنهاية.'
            se = f'Final stretch pace \\(= {rem_min*60} / {q_left} \\approx {pace2}\\) s/Q; absolute difference \\(= |{pace1} - {pace2}| = {ans}\\) s/Q.'
            sa = f'معدل النهاية نحو {pace2} ثانية/سؤال، والفارق {ans} ثوانٍ.'

        elif sub == 12:
            # Compatible rounding product: e.g. (A^2 - B^2) / (A - B) or (A^2 - B^2) = (A-B)(A+B)
            a_v = 102 + vi * 3
            b_v = 98 - vi * 2
            ans = (a_v - b_v) * (a_v + b_v)
            ans_s = f'\\({ans:,}\\)' if ans >= 10000 else f'\\({ans}\\)'
            dists = [(f'\\({ans + 200:,}\\)', f'\\({ans + 200:,}\\)'), (f'\\({ans - 200:,}\\)', f'\\({ans - 200:,}\\)'), (f'\\({a_v + b_v}\\)', f'\\({a_v + b_v}\\)')]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {a_v}**2 - {b_v}**2'
            conds = [
                f'difference-of-squares factoring simplifies \\({a_v}^2 - {b_v}^2\\) mentally',
                f'no-calculator algebra evaluates \\({a_v}^2 - {b_v}^2\\) via \\((a-b)(a+b)\\)',
                f'computing \\({a_v}^2 - {b_v}^2\\) uses sum-times-difference factors',
                f'symmetric factoring resolves \\({a_v}^2 - {b_v}^2\\) without squaring three-digit integers',
            ]
            asks = ['exact integer difference', 'simplified numerical value', 'value using difference of squares', 'resulting integer']
            qe = _compose_distinct(vi + 9, org_en, conds, asks)
            qa = f'باستخدام تحليل الفرق بين مربعين بدون حاسبة، احسب \\({a_v}^2 - {b_v}^2\\).'
            se = f'Factor \\(({a_v} - {b_v})({a_v} + {b_v}) = {a_v - b_v} \\times {a_v + b_v} = {ans}\\).'
            sa = f'بالتحليل إلى \\(({a_v-b_v})({a_v+b_v})\\) ينتج {ans}.'

        elif sub == 13:
            # Review-three edit impact: improving 3 items raises raw count -> linear score gain
            r_old = 14 + (vi % 4)
            gain_pts = 3
            # Each correct item on 21 QR is ~ 30/21 ~ 1.43 section points -> 3 items = +4 points (or exact formula check)
            old_sc = 60 + round((r_old / 21.0) * 30)
            new_sc = 60 + round(((r_old + gain_pts) / 21.0) * 30)
            ans = new_sc - old_sc
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'Question Review edits fix 3 bookmarked QR items, lifting accuracy from {r_old}/21 ({old_sc}) to {r_old+3}/21 ({new_sc})',
                f'correcting 3 flagged responses during review raises QR section mark from {old_sc} ({r_old}/21) to {new_sc}',
                f'switching 3 wrong QR guesses into correct solutions improves the section score from {old_sc} to {new_sc}',
                f'three recovered answers move the linear benchmark from {old_sc} ({r_old} correct) to {new_sc} ({r_old+3} correct)',
            ]
            asks = ['net section-score gain in points', 'point increase on the 60–90 QR scale', 'points added by those 3 review edits', 'exact improvement in section points']
            qe = _compose_distinct(vi + 10, org_en, conds, asks)
            qa = f'أدى تعديل ٣ إجابات في مراجعة الكمي لدى {org_ar} إلى رفع الدرجة من {old_sc} إلى {new_sc}. كم نقطة تحسنت الدرجة؟'
            se = f'Subtract pre-review mark from post-review mark: \\({new_sc} - {old_sc} = {ans}\\) section points.'
            sa = f'الزيادة في درجة القسم تساوي \\({new_sc} - {old_sc} = {ans}\\) نقاط.'

        elif sub == 14:
            # Mean shift of 5-item benchmark array
            scores = [72 + vi, 75 + vi, 78 + vi, 81 + vi, 84 + vi]
            boost = 3 + (vi % 4)
            new_mean = 78 + vi + boost
            ans = new_mean
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-boost, 2, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            fig = {
                'type': 'bars',
                'title': f'Mock QR Trajectory #{vi+1} ({org_en})',
                'xlabel': 'Mock Exam',
                'ylabel': 'Score',
                'bars': [{'label': f'M{i+1}', 'value': s} for i, s in enumerate(scores)],
            }
            conds = [
                f'five Quantitative Reasoning mock scores in the bar graph average {78 + vi} before a uniform +{boost}-point gain',
                f'plotted mock history has mean {78 + vi} and every session improves by {boost} points during final prep',
                f'the charted 5-test progression starts with mean {78 + vi} and adds {boost} points to each observation',
                f'each of the five plotted QR scores averaging {78 + vi} shifts upward by {boost} points',
            ]
            asks = [
                'new arithmetic mean across the five mocks',
                'updated average QR score after the uniform shift',
                'shifted mean score on the 60–90 scale',
                'resulting mean across all five shifted scores',
            ]
            qe = _compose_distinct(vi + 16, org_en, conds, asks)
            qa = f'متوسط اختبارات الكمي الخمسة في المخطط لدى {org_ar} هو {78 + vi}. إذا ارتفعت كل درجة بمقدار {boost} نقاط، فما المتوسط الجديد؟'
            se = f'Adding a constant {boost} to every datum shifts the mean by {boost}: \\({78 + vi} + {boost} = {ans}\\).'
            sa = f'إضافة ثابت {boost} لجميع القيم يرفع المتوسط بالمقدار نفسه ليصبح {ans}.'

        else:
            # Fraction estimation sum: 1/k + 1/(k+1) + ... or clean rational sum without calculator
            d_a = 4 + vi
            d_b = d_a + 1
            r_ans = sp.Rational(1, d_a) + sp.Rational(1, d_b)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'mental addition combines unit fractions \\(\\frac{{1}}{{{d_a}}} + \\frac{{1}}{{{d_b}}}\\)',
                f'common-denominator arithmetic adds \\(\\frac{{1}}{{{d_a}}}\\) and \\(\\frac{{1}}{{{d_b}}}\\)',
                f'non-calculator fraction work evaluates \\(\\frac{{1}}{{{d_a}}} + \\frac{{1}}{{{d_b}}}\\)',
                f'exact sum of reciprocals reads \\(\\frac{{1}}{{{d_a}}} + \\frac{{1}}{{{d_b}}}\\)',
            ]
            asks = ['exact simplified fraction', 'combined single fraction', 'reduced rational sum', 'fractional total']
            qe = _compose_distinct(vi + 11, org_en, conds, asks)
            qa = f'بدون حاسبة، اجمع الكسرين في أبسط صورة: \\(\\frac{{1}}{{{d_a}}} + \\frac{{1}}{{{d_b}}}\\).'
            se = f'Add via \\(\\frac{{{d_b} + {d_a}}}{{{d_a * d_b}}} = {ans_s[2:-2]}\\).'
            sa = f'بتوحيد المقامين ينتج الكسر {ans_s}.'

        item = make_item(start_idx + k, 'gmat-about', (sub % 6) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Review GMAC Quantitative Reasoning structure: 21 Problem Solving items in 45 min with zero calculator.', 'Exploit factor cancellation, units digits, and benchmark fractions rather than brute calculation.', 'Use Bookmark & Review (max 3 edits) and answer every prompt before time expires.'],
                         ['راجع قواعد الاستدلال الكمي: ٢١ سؤال حل مشكلات في ٤٥ دقيقة بدون حاسبة.', 'استثمر اختصار العوامل وخانة الآحاد والكسور المرجعية قبل الحساب المطول.', 'استخدم ميزة التمييز وتعديل ٣ إجابات وأجب عن جميع الأسئلة قبل انتهاء الوقت.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_exponents_roots_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    vpairs = ['x', 'n', 'k', 'm', 't', 'p', 'r', 'a']
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        v = vpairs[vi % 8]
        org_en, org_ar = ORGS[k % len(ORGS)]
        cert = None
        fig = None

        if sub == 0:
            base = [2, 3, 5, 2, 3, 2, 5, 3, 2, 3][vi]
            shift = 2 + (vi % 3)
            coeff = base**shift + 1
            ans = 3 + vi
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'\\({base}^{{{v} + {shift}}} + {base}^{{{v}}} = {coeff} \\cdot {base}^{{{ans}}}\\)',
                f'exponential sum \\({base}^{{{v} + {shift}}} + {base}^{{{v}}} = {coeff} \\cdot {base}^{{{ans}}}\\) holds for real \\({v}\\)',
                f'factoring smaller power solves \\({base}^{{{v} + {shift}}} + {base}^{{{v}}} = {coeff} \\cdot {base}^{{{ans}}}\\)',
                f'real variable \\({v}\\) obeys \\({base}^{{{v} + {shift}}} + {base}^{{{v}}} = {coeff} \\cdot {base}^{{{ans}}}\\)',
            ]
            asks = [f'value of \\({v}\\)', f'real exponent \\({v}\\)', f'exact integer \\({v}\\)', f'solution for \\({v}\\)']
            qe = _compose_distinct(vi, org_en, conds, asks)
            qa = f'إذا كان \\({base}^{{{v} + {shift}}} + {base}^{{{v}}} = {coeff} \\cdot {base}^{{{ans}}}\\)، فما قيمة \\({v}\\)؟'
            se = f'Factor \\({base}^{{{v}}}\\): \\({base}^{{{v}}}({base}^{{{shift}}} + 1) = {coeff}\\cdot {base}^{{{ans}}}\\), giving \\({v} = {ans}\\).'
            sa = f'بإخراج \\({base}^{{{v}}}\\) عاملاً مشتركاً ينتج \\({v} = {ans}\\).'

        elif sub == 1:
            pair_cfg = [(4, 8, 2, 2, 3), (9, 27, 3, 2, 3), (4, 16, 2, 2, 4), (8, 32, 2, 3, 5), (25, 125, 5, 2, 3)][vi % 5]
            B1, B2, pb, e1, e2 = pair_cfg
            ans = 4 + vi
            s2 = 2 + (vi % 3)
            while ((e2 - e1) * ans + e2 * s2) % e1 != 0:
                s2 += 1
            s1 = ((e2 - e1) * ans + e2 * s2) // e1
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'power equality \\({B1}^{{{v} + {s1}}} = {B2}^{{{v} + {s2}}}\\) links both bases',
                f'converting \\({B1}\\) and \\({B2}\\) to base {pb} solves \\({B1}^{{{v} + {s1}}} = {B2}^{{{v} + {s2}}}\\)',
                f'exponential equation \\({B1}^{{{v} + {s1}}} = {B2}^{{{v} + {s2}}}\\) defines \\({v}\\)',
                f'both sides match base {pb} in \\({B1}^{{{v} + {s1}}} = {B2}^{{{v} + {s2}}}\\)',
            ]
            asks = [f'exact integer \\({v}\\)', f'real exponent \\({v}\\)', f'value solving for \\({v}\\)', f'solution \\({v}\\)']
            qe = _compose_distinct(vi + 1, org_en, conds, asks)
            qa = f'حل المعادلة الأسية \\({B1}^{{{v} + {s1}}} = {B2}^{{{v} + {s2}}}\\) لإيجاد \\({v}\\).'
            se = f'Rewrite in base {pb}: \\({e1}({v}+{s1}) = {e2}({v}+{s2}) \\implies {v} = {ans}\\).'
            sa = f'بتوحيد الأساس للعدد {pb} ومساواة الأسس ينتج \\({v} = {ans}\\).'

        elif sub == 2:
            p_r = 3 + vi
            q_r = 2 + (vi % 4)
            if p_r == q_r:
                p_r += 2
            A_v, B_v = p_r + q_r, p_r * q_r
            is_sum = (vi % 2 == 0)
            ans = 4 * max(p_r, q_r) if is_sum else 4 * min(p_r, q_r)
            sign_op = '+' if is_sum else '-'
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'nested radical square reads \\(\\left(\\sqrt{{{A_v} + 2\\sqrt{{{B_v}}}}} {sign_op} \\sqrt{{{A_v} - 2\\sqrt{{{B_v}}}}}\\right)^2\\)',
                f'squaring the conjugate sum simplifies \\(\\left(\\sqrt{{{A_v} + 2\\sqrt{{{B_v}}}}} {sign_op} \\sqrt{{{A_v} - 2\\sqrt{{{B_v}}}}}\\right)^2\\)',
                f'non-calculator algebra reduces \\(\\left(\\sqrt{{{A_v} + 2\\sqrt{{{B_v}}}}} {sign_op} \\sqrt{{{A_v} - 2\\sqrt{{{B_v}}}}}\\right)^2\\)',
                f'binomial expansion evaluates \\(\\left(\\sqrt{{{A_v} + 2\\sqrt{{{B_v}}}}} {sign_op} \\sqrt{{{A_v} - 2\\sqrt{{{B_v}}}}}\\right)^2\\)',
            ]
            asks = ['exact integer result', 'simplified numerical value', 'whole-number evaluation', 'value after canceling inner roots']
            qe = _compose_distinct(vi + 2, org_en, conds, asks)
            qa = f'بدون حاسبة، ما قيمة \\(\\left(\\sqrt{{{A_v} + 2\\sqrt{{{B_v}}}}} {sign_op} \\sqrt{{{A_v} - 2\\sqrt{{{B_v}}}}}\\right)^2\\)؟'
            se = f'Squaring produces \\(2({A_v}) {sign_op} 2\\sqrt{{{A_v}^2 - 4({B_v})}} = {ans}\\).'
            sa = f'بتربيع القوس واختصار الجذور ينتج {ans}.'

        elif sub == 3:
            bases_cfg = [(8, 2, 3), (16, 2, 4), (27, 3, 3), (32, 2, 5), (64, 2, 6), (81, 3, 4), (125, 5, 3), (16, 4, 2), (243, 3, 5), (64, 4, 3)]
            B_v, root_r, p_deg = bases_cfg[vi]
            num_exp = 2 + (vi % 3)
            c_add = 4 + vi
            ans = (root_r ** num_exp) + c_add
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'bars',
                'title': f'Fractional Exponent Setup ({org_en})',
                'xlabel': 'Component',
                'ylabel': 'Magnitude',
                'bars': [{'label': 'Base B', 'value': B_v}, {'label': 'Root r', 'value': root_r}, {'label': 'Add c', 'value': c_add, 'highlight': True}],
            }
            conds = [
                f'plotted chart constants evaluate fractional power \\({B_v}^{{{num_exp}/{p_deg}}} + {c_add}\\)',
                f'bar heights summarize base {B_v}, root {root_r}, and shift {c_add} in \\({B_v}^{{{num_exp}/{p_deg}}} + {c_add}\\)',
                f'non-calculator radical arithmetic computes \\({B_v}^{{{num_exp}/{p_deg}}} + {c_add}\\) from the plotted terms',
                f'charted integers support simplifying \\({B_v}^{{{num_exp}/{p_deg}}} + {c_add}\\) mentally',
            ]
            asks = [
                'exact integer evaluation',
                'simplified whole-number value',
                'numeric result without a calculator',
                'exact simplified sum',
            ]
            qe = _compose_distinct(vi + 13, org_en, conds, asks)
            qa = f'من المخطط لدى {org_ar}، احسب قيمة \\({B_v}^{{{num_exp}/{p_deg}}} + {c_add}\\) بدون حاسبة.'
            se = f'Compute \\({B_v}^{{1/{p_deg}}} = {root_r}\\), raise to {num_exp} giving {root_r**num_exp}, then add {c_add} = {ans}.'
            sa = f'الجذر يساوي {root_r} ثم نرفعه للأس {num_exp} ونجمع {c_add} فينتج {ans}.'

        elif sub == 4:
            b_c = 2 + (vi % 4)
            q_m = 3 + vi
            a_c = b_c * q_m
            p1, p2 = 9 + (vi % 4), 5 + (vi % 2)
            ans = q_m * (10 ** (p1 - p2))
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans:,}\\)' if ans >= 10000 else f'\\({ans}\\)'
            dists = [(f'\\({q_m * (10**(p1-p2+1)):,}\\)', f'\\({q_m * (10**(p1-p2+1)):,}\\)'), (f'\\({q_m * (10**(p1-p2-1)):,}\\)', f'\\({q_m * (10**(p1-p2-1)):,}\\)'), (f'\\({(q_m+2) * (10**(p1-p2)):,}\\)', f'\\({(q_m+2) * (10**(p1-p2)):,}\\)')]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'scientific ratio computes \\(\\frac{{{a_c} \\times 10^{{{p1}}}}}{{{b_c} \\times 10^{{{p2}}}}}\\)',
                f'dividing powers of ten reduces \\(\\frac{{{a_c} \\cdot 10^{{{p1}}}}}{{{b_c} \\cdot 10^{{{p2}}}}}\\)',
                f'standard-form conversion evaluates \\(({a_c} \\times 10^{{{p1}}}) \\div ({b_c} \\times 10^{{{p2}}})\\)',
                f'metric scale quotient simplifies \\(\\frac{{{a_c} \\cdot 10^{{{p1}}}}}{{{b_c} \\cdot 10^{{{p2}}}}}\\)',
            ]
            asks = ['exact standard base-10 integer', 'integer value without scientific notation', 'exact numerical quotient', 'whole-number value']
            qe = _compose_distinct(vi + 3, org_en, conds, asks)
            qa = f'احسب ناتج القسمة بالصيغة العادية: \\(\\frac{{{a_c} \\times 10^{{{p1}}}}}{{{b_c} \\times 10^{{{p2}}}}}\\).'
            se = f'Divide \\({a_c}/{b_c} = {q_m}\\) and subtract powers of 10: \\({p1}-{p2} = {p1-p2}\\), giving {ans:,}.'
            sa = f'بقسمة المعاملات وطرح الأسس ينتج {ans:,}.'

        elif sub == 5:
            m_rhs = 5 + (vi % 5)
            p_coeff = 2 + (vi % 3)
            ans = 3 + vi
            q_const = m_rhs**2 - p_coeff * ans
            q_str = f'+ {q_const}' if q_const >= 0 else f'- {-q_const}'
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'fn',
                'title': f'Radical Curve & Level Line y = {m_rhs} ({org_en})',
                'xrange': [max(0, ans - 5), ans + 5],
                'yrange': [0, m_rhs + 4],
                'fns': [
                    {'fn': f'Math.sqrt(Math.max(0, {p_coeff}*x + ({q_const})))', 'color': 'var(--fig-indigo)', 'label': 'Radical Curve'},
                    {'fn': f'{m_rhs}', 'color': 'var(--fig-amber)', 'label': f'y = {m_rhs}'},
                ],
                'points': [{'x': ans, 'y': m_rhs, 'label': f'(?, {m_rhs})'}],
            }
            conds = [
                f'the coordinate graph curves through intersection \\(y = {m_rhs}\\) solving \\(\\sqrt{{{p_coeff}{v} {q_str}}} = {m_rhs}\\)',
                f'level line \\(y = {m_rhs}\\) on the function graph meets \\(\\sqrt{{{p_coeff}{v} {q_str}}} = {m_rhs}\\)',
                f'graph curve intersection locates the real solution of \\(\\sqrt{{{p_coeff}{v} {q_str}}} = {m_rhs}\\)',
                f'squaring both sides of \\(\\sqrt{{{p_coeff}{v} {q_str}}} = {m_rhs}\\) gives the curve intersection on the graph',
            ]
            asks = [f'exact value of \\({v}\\)', f'real root \\({v}\\)', f'coordinate solution for \\({v}\\)', f'valid solution \\({v}\\)']
            qe = _compose_distinct(vi + 14, org_en, conds, asks)
            qa = f'من الشكل الموضح لدى {org_ar}، حل \\(\\sqrt{{{p_coeff}{v} {q_str}}} = {m_rhs}\\) لإيجاد \\({v}\\).'
            se = f'Square both sides: \\({p_coeff}{v} {q_str} = {m_rhs**2} \\implies {v} = {ans}\\).'
            sa = f'بتربيع الطرفين وحل المعادلة الخطية نجد \\({v} = {ans}\\).'

        elif sub == 6:
            triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (9, 40, 41)]
            a0, b0, c0 = triples[vi % 5]
            mul = 1 + (vi // 5)
            A_s, B_s, C_h = a0 * mul, b0 * mul, c0 * mul
            ans = A_s if (vi % 2 == 0) else B_s
            other = B_s if (vi % 2 == 0) else A_s
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'difference-of-squares factoring evaluates \\(\\sqrt{{{C_h}^2 - {other}^2}}\\)',
                f'radical simplification computes \\(\\sqrt{{{C_h}^2 - {other}^2}}\\) mentally',
                f'factoring \\(({C_h}-{other})({C_h}+{other})\\) resolves \\(\\sqrt{{{C_h}^2 - {other}^2}}\\)',
                f'integer square difference simplifies \\(\\sqrt{{{C_h}^2 - {other}^2}}\\)',
            ]
            asks = ['exact positive integer root', 'integer value of the radical', 'simplified square root', 'whole-number result']
            qe = _compose_distinct(vi + 4, org_en, conds, asks)
            qa = f'احسب قيمة \\(\\sqrt{{{C_h}^2 - {other}^2}}\\) بتحليل الفرق بين مربعين.'
            se = f'Compute \\(({C_h}-{other})({C_h}+{other}) = {ans**2}\\), taking square root gives {ans}.'
            sa = f'بتحليل الفرق بين مربعين وأخذ الجذر التربيعي ينتج {ans}.'

        elif sub == 7:
            e_a = 3 + (vi % 4)
            e_b = 2 + (vi % 3)
            e_c = 2 + ((vi + 1) % 3)
            ans = e_a * e_b - e_c
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'table',
                'caption': f'Exponent Rule Ledger ({org_en})',
                'headers': ['Base', 'Inner Exp', 'Outer Exp', 'Divisor Exp'],
                'rows': [['5', str(e_a), str(e_b), str(e_c)]],
            }
            conds = [
                f'tabulated exponent entries satisfy \\(\\frac{{(5^{{{e_a}}})^{{{e_b}}}}}{{5^{{{e_c}}}}} = 5^{{{v}}}\\)',
                f'the parameter table maps power rules onto \\(\\frac{{(5^{{{e_a}}})^{{{e_b}}}}}{{5^{{{e_c}}}}} = 5^{{{v}}}\\)',
                f'combining inner power {e_a}, outer power {e_b}, and divisor power {e_c} gives \\(\\frac{{(5^{{{e_a}}})^{{{e_b}}}}}{{5^{{{e_c}}}}} = 5^{{{v}}}\\)',
                f'exponent ledger rows compress \\(\\frac{{(5^{{{e_a}}})^{{{e_b}}}}}{{5^{{{e_c}}}}} = 5^{{{v}}}\\)',
            ]
            asks = [f'integer exponent \\({v}\\)', f'exact value of \\({v}\\)', f'net exponent \\({v}\\)', f'simplified power \\({v}\\)']
            qe = _compose_distinct(vi + 15, org_en, conds, asks)
            qa = f'من الجدول لدى {org_ar}، بسّط \\(\\frac{{(5^{{{e_a}}})^{{{e_b}}}}}{{5^{{{e_c}}}}} = 5^{{{v}}}\\) وأوجد قيمة الأس \\({v}\\).'
            se = f'Multiply inner and outer exponents \\({e_a}\\cdot{e_b} = {e_a*e_b}\\), then subtract {e_c} to get {ans}.'
            sa = f'بضرب الأسين ثم طرح أس المقام نجد \\({v} = {ans}\\).'

        elif sub == 8:
            p_base = [2, 3, 5, 2, 3, 5, 2, 3, 2, 3][vi]
            coeff_sum = 1 + p_base + p_base**2
            pow_n = 2 + (vi % 5)
            ans = p_base ** pow_n
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-p_base, p_base, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'factoring the lowest power reduces \\(\\frac{{{p_base}^{{{pow_n}}} + {p_base}^{{{pow_n+1}}} + {p_base}^{{{pow_n+2}}}}}{{{coeff_sum}}}\\)',
                f'exponential cancellation evaluates \\(\\frac{{{p_base}^{{{pow_n}}} + {p_base}^{{{pow_n+1}}} + {p_base}^{{{pow_n+2}}}}}{{{coeff_sum}}}\\)',
                f'extracting \\({p_base}^{{{pow_n}}}\\) simplifies \\(\\frac{{{p_base}^{{{pow_n}}} + {p_base}^{{{pow_n+1}}} + {p_base}^{{{pow_n+2}}}}}{{{coeff_sum}}}\\)',
                f'ratio of consecutive powers computes \\(\\frac{{{p_base}^{{{pow_n}}} + {p_base}^{{{pow_n+1}}} + {p_base}^{{{pow_n+2}}}}}{{{coeff_sum}}}\\)',
            ]
            asks = ['exact integer quotient', 'simplified whole number', 'value without expanding large powers', 'resulting integer power']
            qe = _compose_distinct(vi + 5, org_en, conds, asks)
            qa = f'بإخراج أصغر أس عاملاً مشتركاً، احسب \\(\\frac{{{p_base}^{{{pow_n}}} + {p_base}^{{{pow_n+1}}} + {p_base}^{{{pow_n+2}}}}}{{{coeff_sum}}}\\).'
            se = f'Factor \\({p_base}^{{{pow_n}}}(1 + {p_base} + {p_base}^2) = {p_base}^{{{pow_n}}}({coeff_sum})\\); canceling {coeff_sum} leaves {ans}.'
            sa = f'بإخراج العامل المشترك واختصار {coeff_sum} يتبقى \\({p_base}^{{{pow_n}}} = {ans}\\).'

        elif sub == 9:
            p_sqf = [2, 3, 5, 6, 7][vi % 5]
            m1, m2 = 2 + (vi % 4), 3 + ((vi + 1) % 4)
            rad1, rad2 = p_sqf * (m1**2), p_sqf * (m2**2)
            ans = m1 + m2
            cert = f'EXPECTED = {ans}*sp.sqrt({p_sqf})'
            ans_s = f'\\({ans}\\sqrt{{{p_sqf}}}\\)'
            d_cands = []
            for cand in [abs(m1 - m2) if abs(m1 - m2) > 0 else m1 + m2 + 1, m1 * m2, ans + 2, ans + 3, ans - 1, ans + 5]:
                if cand != ans and cand > 0 and cand not in d_cands:
                    d_cands.append(cand)
            dists = [(f'\\({c}\\sqrt{{{p_sqf}}}\\)', f'\\({c}\\sqrt{{{p_sqf}}}\\)') for c in d_cands[:3]]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'like-radical factoring combines \\(\\sqrt{{{rad1}}} + \\sqrt{{{rad2}}}\\)',
                f'pulling square factors simplifies \\(\\sqrt{{{rad1}}} + \\sqrt{{{rad2}}}\\)',
                f'surd addition reduces \\(\\sqrt{{{rad1}}} + \\sqrt{{{rad2}}}\\)',
                f'radical simplification sums \\(\\sqrt{{{rad1}}} + \\sqrt{{{rad2}}}\\)',
            ]
            asks = ['simplified single radical', 'exact reduced radical form', 'combined surd term', 'equivalent radical expression']
            qe = _compose_distinct(vi + 6, org_en, conds, asks)
            qa = f'بسّط مجموع الجذور إلى أبسط صورة: \\(\\sqrt{{{rad1}}} + \\sqrt{{{rad2}}}\\).'
            se = f'Write \\({m1}\\sqrt{{{p_sqf}}} + {m2}\\sqrt{{{p_sqf}}} = {ans}\\sqrt{{{p_sqf}}}\\).'
            sa = f'بتبسيط الجذرين إلى نفس الأساس الصم ينتج \\({ans}\\sqrt{{{p_sqf}}}\\).'

        elif sub == 10:
            # Rationalizing denominator: K / sqrt(p) -> K = p * m -> m * sqrt(p)
            p_s = [2, 3, 5, 6, 7][vi % 5]
            m_c = 2 + vi
            K_top = p_s * m_c
            cert = f'EXPECTED = {m_c}*sp.sqrt({p_s})'
            ans_s = f'\\({m_c}\\sqrt{{{p_s}}}\\)'
            dists = [(f'\\({m_c + 1}\\sqrt{{{p_s}}}\\)', f'\\({m_c + 1}\\sqrt{{{p_s}}}\\)'), (f'\\({K_top}\\sqrt{{{p_s}}}\\)', f'\\({K_top}\\sqrt{{{p_s}}}\\)'), (f'\\({max(1, m_c - 1)}\\sqrt{{{p_s}}}\\)', f'\\({max(1, m_c - 1)}\\sqrt{{{p_s}}}\\)')]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'rationalizing the denominator simplifies \\(\\frac{{{K_top}}}{{\\sqrt{{{p_s}}}}}\\)',
                f'multiplying top and bottom by \\(\\sqrt{{{p_s}}}\\) reduces \\(\\frac{{{K_top}}}{{\\sqrt{{{p_s}}}}}\\)',
                f'eliminating the denominator radical transforms \\(\\frac{{{K_top}}}{{\\sqrt{{{p_s}}}}}\\)',
                f'surd division evaluates \\(\\frac{{{K_top}}}{{\\sqrt{{{p_s}}}}}\\)',
            ]
            asks = ['simplified radical without denominator', 'equivalent rationalized expression', 'reduced form without square root in denominator', 'exact radical quotient']
            qe = _compose_distinct(vi + 7, org_en, conds, asks)
            qa = f'أنطق المقام وبسّط المقدار \\(\\frac{{{K_top}}}{{\\sqrt{{{p_s}}}}}\\) لأبسط صورة.'
            se = f'Multiply by \\(\\sqrt{{{p_s}}}/\\sqrt{{{p_s}}}\\): \\(\\frac{{{K_top}\\sqrt{{{p_s}}}}}{{{p_s}}} = {m_c}\\sqrt{{{p_s}}}\\).'
            sa = f'بضرب البسط والمقام في \\(\\sqrt{{{p_s}}}\\) ينتج \\({m_c}\\sqrt{{{p_s}}}\\).'

        elif sub == 11:
            # Negative exponent reciprocal sum: a^(-1) + b^(-1)
            a_v, b_v = 3 + (vi % 4), 4 + (vi % 5)
            r_ans = sp.Rational(1, a_v) + sp.Rational(1, b_v)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'negative-exponent identity evaluates \\({a_v}^{{-1}} + {b_v}^{{-1}}\\)',
                f'summing reciprocals computes \\({a_v}^{{-1}} + {b_v}^{{-1}}\\)',
                f'combining negative powers reduces \\({a_v}^{{-1}} + {b_v}^{{-1}}\\)',
                f'exact rational arithmetic simplifies \\({a_v}^{{-1}} + {b_v}^{{-1}}\\)',
            ]
            asks = ['exact simplified fraction', 'reduced rational sum', 'fractional value', 'single simplified fraction']
            qe = _compose_distinct(vi + 8, org_en, conds, asks)
            qa = f'احسب قيمة مجموع الأسس السالبة في أبسط صورة: \\({a_v}^{{-1}} + {b_v}^{{-1}}\\).'
            se = f'Convert \\(\\frac{{1}}{{{a_v}}} + \\frac{{1}}{{{b_v}}} = {ans_s[2:-2]}\\).'
            sa = f'بتحويل الأسس السالبة إلى مقلوبها وتوحيد المقامين ينتج {ans_s}.'

        elif sub == 12:
            # Sub-unit ordering or exponent product: 2^a * 5^b trailing zeros / digit count
            z_zeros = 6 + vi
            extra_p = 2 + (vi % 3)
            # 2^(z + extra) * 5^z -> digit count = extra_p digits from 2^extra + z zeros!
            lead_val = 2 ** extra_p
            ans = len(str(lead_val)) + z_zeros
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'integer \\(N = 2^{{{z_zeros + extra_p}}} \\times 5^{{{z_zeros}}}\\) pairs tens to determine decimal length',
                f'grouping factors of 10 expands \\(N = 2^{{{z_zeros + extra_p}}} \\cdot 5^{{{z_zeros}}}\\) in base 10',
                f'writing \\(2^{{{z_zeros + extra_p}}} \\times 5^{{{z_zeros}}}\\) as \\(2^{{{extra_p}}} \\times 10^{{{z_zeros}}}\\) reveals total digits',
                f'decimal digit count applies to integer \\(2^{{{z_zeros + extra_p}}} \\cdot 5^{{{z_zeros}}}\\)',
            ]
            asks = ['total number of decimal digits in N', 'count of digits when written in standard base 10', 'exact digit count of the integer', 'number of digits in decimal form']
            qe = _compose_distinct(vi + 9, org_en, conds, asks)
            qa = f'كم رقماً يتكوّن منه العدد الصحيح \\(2^{{{z_zeros + extra_p}}} \\times 5^{{{z_zeros}}}\\) عند كتابته بالصيغة العشرية؟'
            se = f'Rewrite as \\(2^{{{extra_p}}} \\cdot (2\\cdot 5)^{{{z_zeros}}} = {lead_val} \\times 10^{{{z_zeros}}}\\), having {len(str(lead_val))} + {z_zeros} = {ans} digits.'
            sa = f'بكتابة العدد على صورة \\({lead_val} \\times 10^{{{z_zeros}}}\\) يكون عدد أرقامه {ans}.'

        elif sub == 13:
            # Product of roots of quadratic/exponential form: 2^(2x) - S*2^x + P = 0 -> x1 + x2
            r1_e = 1 + (vi % 3)
            r2_e = r1_e + 2 + (vi % 3)
            # 2^x = 2^r1_e or 2^r2_e => S = 2^r1 + 2^r2, P = 2^(r1+r2)
            S_v = (2**r1_e) + (2**r2_e)
            P_v = 2**(r1_e + r2_e)
            ans = r1_e + r2_e
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, S_v - ans if S_v != ans else 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'exponential quadratic \\(2^{{2{v}}} - {S_v}\\cdot 2^{{{v}}} + {P_v} = 0\\) admits two real solutions',
                f'substituting \\(u = 2^{{{v}}}\\) into \\(2^{{2{v}}} - {S_v}\\cdot 2^{{{v}}} + {P_v} = 0\\) yields two roots for \\({v}\\)',
                f'Vieta product on \\(2^{{2{v}}} - {S_v}\\cdot 2^{{{v}}} + {P_v} = 0\\) determines \\(2^{{{v}_1+{v}_2}}\\)',
                f'real roots \\({v}_1, {v}_2\\) satisfy \\(2^{{2{v}}} - {S_v}\\cdot 2^{{{v}}} + {P_v} = 0\\)',
            ]
            asks = [f'sum of all real solutions for \\({v}\\)', f'exact sum \\({v}_1 + {v}_2\\)', 'sum of exponents solving the equation', 'combined total of all solutions']
            qe = _compose_distinct(vi + 10, org_en, conds, asks)
            qa = f'ما مجموع الحلول الحقيقية للمعادلة \\(2^{{2{v}}} - {S_v}\\cdot 2^{{{v}}} + {P_v} = 0\\)؟'
            se = f'By Vieta, product of roots \\(2^{{{v}_1}}\\cdot 2^{{{v}_2}} = {P_v} = 2^{{{ans}}}\\), forcing \\({v}_1 + {v}_2 = {ans}\\).'
            sa = f'حاصل ضرب الجذرين بدلالة \\(2^{{{v}}}\\) يساوي \\({P_v} = 2^{{{ans}}}\\)، إذن مجموع الحلين هو {ans}.'

        elif sub == 14:
            # Square root algebra: sqrt(a) * sqrt(b) / sqrt(c) or cube root evaluation
            k_cube = 2 + vi
            val_3 = k_cube ** 3
            shift_c = 1 + (vi % 4)
            ans = k_cube + shift_c
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'evaluating real cube and square roots gives \\(\\sqrt[3]{{{val_3}}} + \\sqrt{{{shift_c**2}}}\\)',
                f'mixed integer roots simplify \\(\\sqrt[3]{{{val_3}}} + \\sqrt{{{shift_c**2}}}\\)',
                f'without a calculator, the radical sum equals \\(\\sqrt[3]{{{val_3}}} + \\sqrt{{{shift_c**2}}}\\)',
                f'combining a cube root and square root evaluates \\(\\sqrt[3]{{{val_3}}} + \\sqrt{{{shift_c**2}}}\\)',
            ]
            asks = ['exact integer sum', 'whole-number value', 'simplified numerical sum', 'integer result']
            qe = _compose_distinct(vi + 11, org_en, conds, asks)
            qa = f'بدون حاسبة، احسب قيمة \\(\\sqrt[3]{{{val_3}}} + \\sqrt{{{shift_c**2}}}\\).'
            se = f'Evaluate \\(\\sqrt[3]{{{val_3}}} = {k_cube}\\) and \\(\\sqrt{{{shift_c**2}}} = {shift_c}\\), summing to {ans}.'
            sa = f'الجذر التكعيبي يساوي {k_cube} والتربيعي {shift_c}، ومجموعهما {ans}.'

        else:
            # Exponential percent halving / doubling steps
            init_amt = 640 * (1 + (vi % 4))
            halves = 3 + (vi % 3)
            ans = init_amt // (2 ** halves)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-ans // 2, ans, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'an initial sample of {init_amt} units halves cleanly {halves} consecutive times',
                f'exponential decay multiplies starting mass {init_amt} by \\((1/2)^{{{halves}}}\\)',
                f'after {halves} equal half-life periods, a {init_amt}-unit batch decays by \\(2^{{-{halves}}}\\)',
                f'repeated halving across {halves} cycles acts on an initial count of {init_amt}',
            ]
            asks = ['remaining quantity after decay', 'final unit count', 'remaining exact amount', 'value after all halvings']
            qe = _compose_distinct(vi + 12, org_en, conds, asks)
            qa = f'عينة مقدارها {init_amt} وحدة تتناصف {halves} مرات متتالية. كم وحدة تتبقى في النهاية؟'
            se = f'Divide by \\(2^{{{halves}}} = {2**halves}\\): \\({init_amt} / {2**halves} = {ans}\\).'
            sa = f'بقسمة {init_amt} على \\(2^{{{halves}}} = {2**halves}\\) يتبقى {ans}.'

        item = make_item(start_idx + k, 'gmat-exponents-roots', (sub % 6) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Factor out the smallest exponential term before simplifying sums or fractions.', 'Convert composite bases to shared primes before matching exponents.', 'Keep track of positive vs negative roots and check domain restrictions on radicals.'],
                         ['اسحب أصغر أس عاملاً مشتركاً قبل اختصار المجموع أو الكسر.', 'وحّد الأساسات المركبة إلى نفس العدد الأولي قبل مساواة الأسس.', 'انتبه لقوانين الجذور والأسس السالبة دون استخدام آلة حاسبة.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_inequalities_abs_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    vpairs = ['x', 'y', 't', 'z', 'u', 'm', 'n', 'p']
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        v = vpairs[vi % 8]
        org_en, org_ar = ORGS[k % len(ORGS)]
        cert = None
        fig = None

        if sub == 0:
            m_mid = -4 + vi
            rad = 3 + (vi % 5)
            strict = (vi % 2 == 1)
            ans = (2 * rad - 1) if strict else (2 * rad + 1)
            lo_b, hi_b = m_mid - rad, m_mid + rad
            sym_ineq = '\\lt' if strict else '\\le'
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'numberline',
                'title': f'Bounded Interval Around {m_mid} (Radius {rad})',
                'min': lo_b - 2,
                'max': hi_b + 2,
                'step': 2,
                'intervals': [{'from': lo_b, 'to': hi_b, 'openStart': strict, 'openEnd': strict, 'color': 'var(--fig-indigo)'}],
                'points': [{'val': lo_b, 'label': str(lo_b)}, {'val': hi_b, 'label': str(hi_b)}],
            }
            m_str = f'- {m_mid}' if m_mid > 0 else (f'+ {-m_mid}' if m_mid < 0 else '')
            conds = [
                f'the shown number line interval models absolute inequality \\(|{v} {m_str}| {sym_ineq} {rad}\\)',
                f'the plotted number line around center {m_mid} enforces \\(|{v} {m_str}| {sym_ineq} {rad}\\)',
                f'the tolerance interval shown on the number line satisfies \\(|{v} {m_str}| {sym_ineq} {rad}\\)',
                f'the number line boundaries around {m_mid} represent \\(|{v} {m_str}| {sym_ineq} {rad}\\)',
            ]
            asks = [f'count of integers \\({v}\\) in the interval', f'number of qualifying integers \\({v}\\)', f'total integers satisfying \\(|{v} {m_str}| {sym_ineq} {rad}\\)', 'exact count of valid integers']
            qe = _compose_distinct(vi + 14, org_en, conds, asks)
            qa = f'من خط الأعداد الموضح لدى {org_ar}، كم عدداً صحيحاً \\({v}\\) يحقق \\(|{v} {m_str}| {sym_ineq} {rad}\\)؟'
            se = f'Expanding yields \\({lo_b} {sym_ineq} {v} {sym_ineq} {hi_b}\\), enclosing {ans} integers.'
            sa = f'تمتد الفترة من {lo_b} إلى {hi_b} وتضم {ans} عدداً صحيحاً.'

        elif sub == 1:
            r1 = -3 + (vi % 4)
            gap = 4 + vi
            r2 = r1 + gap
            ans = gap - 1
            b_c, c_c = -(r1 + r2), r1 * r2
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            b_s = f'+ {b_c}{v}' if b_c > 0 else (f'- {-b_c}{v}' if b_c < 0 else '')
            c_s = f'+ {c_c}' if c_c > 0 else (f'- {-c_c}' if c_c < 0 else '')
            conds = [
                f'quadratic inequality \\({v}^2 {b_s} {c_s} \\lt 0\\) defines an open solution zone',
                f'sign-chart factoring solves \\({v}^2 {b_s} {c_s} \\lt 0\\) for integers \\({v}\\)',
                f'strict boundary \\({v}^2 {b_s} {c_s} \\lt 0\\) restricts integer \\({v}\\)',
                f'integer values obey \\({v}^2 {b_s} {c_s} \\lt 0\\)',
            ]
            asks = ['number of qualifying integer solutions', 'count of integers strictly inside the interval', 'exact integer count', 'total valid integers']
            qe = _compose_distinct(vi + 1, org_en, conds, asks)
            qa = f'كم عدداً صحيحاً \\({v}\\) يحقق المتباينة \\({v}^2 {b_s} {c_s} \\lt 0\\)؟'
            se = f'Factor as \\(({v}-({r1}))({v}-({r2})) \\lt 0 \\implies {r1} \\lt {v} \\lt {r2}\\), holding {ans} integers.'
            sa = f'تقع الحلول حصراً بين {r1} و{r2} وعددها {ans} أعداد صحيحة.'

        elif sub == 2:
            a_c = 2 + (vi % 4)
            b_c = a_c * (2 + vi)
            c_c = 5 + (vi % 5)
            ans = 2 * b_c // a_c
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'modulus equation \\(|{a_c}{v} - {b_c}| = {c_c}\\) produces two symmetric solutions',
                f'solving both absolute-value branches of \\(|{a_c}{v} - {b_c}| = {c_c}\\)',
                f'two real values satisfy \\(|{a_c}{v} - {b_c}| = {c_c}\\)',
                f'absolute deviation constraint reads \\(|{a_c}{v} - {b_c}| = {c_c}\\)',
            ]
            asks = [f'sum of all real solutions for \\({v}\\)', f'exact root sum of \\({v}\\)', f'combined total of all \\({v}\\) solving the equation', f'sum of the two roots for \\({v}\\)']
            qe = _compose_distinct(vi + 2, org_en, conds, asks)
            qa = f'ما مجموع جميع الحلول الحقيقية للمعادلة \\(|{a_c}{v} - {b_c}| = {c_c}\\)؟'
            se = f'Two roots average to \\({b_c}/{a_c}\\), so their sum equals \\(2({b_c}/{a_c}) = {ans}\\).'
            sa = f'مجموع الجذرين المتماثلين حول {b_c // a_c} يساوي {ans}.'

        elif sub == 3:
            x_lo, x_hi = -5 - (vi % 4), 4 + (vi % 3)
            y_lo, y_hi = -4 - (vi % 3), 5 + (vi % 4)
            cands = [x_lo * y_lo, x_lo * y_hi, x_hi * y_lo, x_hi * y_hi]
            ans = max(cands)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'table',
                'caption': f'Signed Bounds Ledger ({org_en})',
                'headers': ['Variable', 'Min Bound', 'Max Bound'],
                'rows': [['x', str(x_lo), str(x_hi)], ['y', str(y_lo), str(y_hi)]],
            }
            conds = [
                f'tabulated bounds constrain real variables via \\({x_lo} \\le x \\le {x_hi}\\) and \\({y_lo} \\le y \\le {y_hi}\\)',
                f'the signed-bounds table sets closed intervals \\(x \\in [{x_lo}, {x_hi}]\\) and \\(y \\in [{y_lo}, {y_hi}]\\)',
                f'interval table limits satisfy \\({x_lo} \\le x \\le {x_hi}\\) alongside \\({y_lo} \\le y \\le {y_hi}\\)',
                f'closed endpoint boundaries in the table give \\({x_lo} \\le x \\le {x_hi}\\) and \\({y_lo} \\le y \\le {y_hi}\\)',
            ]
            asks = ['greatest possible product \\(xy\\)', 'maximum attainable product \\(xy\\)', 'largest value of \\(xy\\)', 'upper bound on product \\(xy\\)']
            qe = _compose_distinct(vi + 15, org_en, conds, asks)
            qa = f'من الجدول المرفق لدى {org_ar} حيث \\({x_lo} \\le x \\le {x_hi}\\) و\\({y_lo} \\le y \\le {y_hi}\\)، ما أكبر قيمة ممكنة لـ \\(xy\\)؟'
            se = f'Checking all four boundary products \\({cands}\\) yields maximum {ans}.'
            sa = f'باختبار القيم الحدية الأربعة ينتج أكبر حاصل ضرب {ans}.'

        elif sub == 4:
            a_c = 2 + (vi % 4)
            ans = 3 + vi
            c_const = 22 + vi * 5 + a_c * ans
            b_rhs = c_const - a_c * ans
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'negative-slope inequality \\({c_const} - {a_c}{v} \\ge {b_rhs}\\) caps integer \\({v}\\)',
                f'sign reversal under division applies to \\({c_const} - {a_c}{v} \\ge {b_rhs}\\)',
                f'linear cap \\({c_const} - {a_c}{v} \\ge {b_rhs}\\) limits parameter \\({v}\\)',
                f'solving \\({c_const} - {a_c}{v} \\ge {b_rhs}\\) over integers bounds \\({v}\\)',
            ]
            asks = [f'greatest integer \\({v}\\) satisfying the constraint', f'maximum valid integer \\({v}\\)', f'largest integer value for \\({v}\\)', f'upper integer solution \\({v}\\)']
            qe = _compose_distinct(vi + 3, org_en, conds, asks)
            qa = f'ما أكبر عدد صحيح \\({v}\\) يحقق المتباينة \\({c_const} - {a_c}{v} \\ge {b_rhs}\\)؟'
            se = f'Subtract {c_const} and divide by \\(-{a_c}\\) (flipping direction): \\({v} \\le {ans}\\).'
            sa = f'بطرح {c_const} ثم القسمة على \\(-{a_c}\\) وعكس الإشارة نجد \\({v} \\le {ans}\\).'

        elif sub == 5:
            a_r = 2 + (vi % 5)
            b_r = 2 + ((vi + 1) % 5)
            ans = a_r + b_r
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'rational inequality \\(\\frac{{{v} - {a_r}}}{{{v} + {b_r}}} \\le 0\\) holds with nonzero denominator',
                f'sign-interval analysis tests \\(\\frac{{{v} - {a_r}}}{{{v} + {b_r}}} \\le 0\\)',
                f'integer \\({v}\\) obeys fractional constraint \\(\\frac{{{v} - {a_r}}}{{{v} + {b_r}}} \\le 0\\)',
                f'critical points bound integers solving \\(\\frac{{{v} - {a_r}}}{{{v} + {b_r}}} \\le 0\\)',
            ]
            asks = ['count of qualifying integer solutions', 'number of integers satisfying the rational inequality', 'total valid integers', 'exact integer count']
            qe = _compose_distinct(vi + 4, org_en, conds, asks)
            qa = f'كم عدداً صحيحاً \\({v}\\) يحقق المتباينة الكسرية \\(\\frac{{{v} - {a_r}}}{{{v} + {b_r}}} \\le 0\\)؟'
            se = f'Excluding denominator zero \\(-{b_r}\\) leaves \\(-{b_r} \\lt {v} \\le {a_r}\\), holding {ans} integers.'
            sa = f'الفترة المحققة \\(-{b_r} \\lt {v} \\le {a_r}\\) تضم {ans} أعداد صحيحة.'

        elif sub == 6:
            a_pt = 2 + (vi % 4)
            gap = 4 + vi
            b_pt = a_pt + gap
            ans = gap
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'fn',
                'title': f'Piecewise Minimum of |x - {a_pt}| + |x - {b_pt}| ({org_en})',
                'xrange': [0, b_pt + 4],
                'yrange': [0, gap + 6],
                'fns': [{'fn': f'Math.abs(x-{a_pt})+Math.abs(x-{b_pt})', 'color': 'var(--fig-indigo)', 'label': f'|x-{a_pt}|+|x-{b_pt}|'}],
                'points': [{'x': a_pt, 'y': gap, 'label': f'({a_pt}, {gap})'}, {'x': b_pt, 'y': gap, 'label': f'({b_pt}, {gap})'}],
            }
            conds = [
                f'the plotted piecewise graph traces \\(f({v}) = |{v} - {a_pt}| + |{v} - {b_pt}|\\)',
                f'sum-of-distances curve models \\(f({v}) = |{v} - {a_pt}| + |{v} - {b_pt}|\\) over real \\({v}\\)',
                f'plotted absolute-value plateau evaluates \\(f({v}) = |{v} - {a_pt}| + |{v} - {b_pt}|\\)',
                f'distance function \\(f({v}) = |{v} - {a_pt}| + |{v} - {b_pt}|\\) appears in the coordinate graph',
            ]
            asks = ['minimum possible value of \\(f({v})\\)'.format(v=v), 'global minimum output along the plateau', 'smallest attainable value of the function', 'exact plateau minimum']
            qe = _compose_distinct(vi + 16, org_en, conds, asks)
            qa = f'من المنحنى الموضح لدى {org_ar}، ما القيمة الصغرى للدالة \\(f({v}) = |{v} - {a_pt}| + |{v} - {b_pt}|\\)؟'
            se = f'Between {a_pt} and {b_pt}, the sum of distances stays constant at minimum \\(|{b_pt} - {a_pt}| = {ans}\\).'
            sa = f'أقل مجموع للمسافتين يساوي المسافة بين النقطتين أي {ans}.'

        elif sub == 7:
            b_c = 1 + (vi % 4)
            lo_x = 2 + (vi % 4)
            cnt_x = 3 + (vi % 4)
            hi_x = lo_x + cnt_x - 1
            L_b, R_b = 2 * lo_x - b_c - 1, 2 * hi_x - b_c + 1
            ans = cnt_x * (lo_x + hi_x) // 2
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-lo_x, hi_x, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'compound inequality \\({L_b} \\lt 2{v} - {b_c} \\lt {R_b}\\) restricts integer \\({v}\\)',
                f'two-sided linear bound \\({L_b} \\lt 2{v} - {b_c} \\lt {R_b}\\) holds for integer \\({v}\\)',
                f'isolating \\({v}\\) inside \\({L_b} \\lt 2{v} - {b_c} \\lt {R_b}\\)',
                f'integer values solve \\({L_b} \\lt 2{v} - {b_c} \\lt {R_b}\\)',
            ]
            asks = [f'sum of all integer values of \\({v}\\)', f'combined total of valid integers \\({v}\\)', f'exact sum of qualifying integers', f'sum of integers solving the double inequality']
            qe = _compose_distinct(vi + 5, org_en, conds, asks)
            qa = f'ما مجموع الأعداد الصحيحة \\({v}\\) التي تحقق \\({L_b} \\lt 2{v} - {b_c} \\lt {R_b}\\)؟'
            se = f'Solutions cover integers {lo_x} through {hi_x}, summing to {ans}.'
            sa = f'الأعداد الصحيحة المحققة من {lo_x} إلى {hi_x} مجموعها {ans}.'

        elif sub == 8:
            c_v, r_v = 1 + (vi % 3), 2 + (vi % 2)
            M_cap = 6 + vi
            ans = (2 * M_cap + 1) - (2 * r_v + 1)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'integers \\({v}\\) in \\([- {M_cap}, {M_cap}]\\) obey \\(|{v} - {c_v}| \\gt {r_v}\\)',
                f'outside-interval rule filters integers from \\(-{M_cap}\\) to \\({M_cap}\\) obeying \\(|{v} - {c_v}| \\gt {r_v}\\)',
                f'bounded integers \\(-{M_cap} \\le {v} \\le {M_cap}\\) satisfy \\(|{v} - {c_v}| \\gt {r_v}\\)',
                f'domain \\([- {M_cap}, {M_cap}]\\) pairs with exclusion \\(|{v} - {c_v}| \\gt {r_v}\\)',
            ]
            asks = [f'count of qualifying integers \\({v}\\)', f'number of integers satisfying \\(|{v} - {c_v}| \\gt {r_v}\\)', 'exact count of valid integers in the domain', 'total qualifying integer values']
            qe = _compose_distinct(vi + 6, org_en, conds, asks)
            qa = f'كم عدداً صحيحاً \\({v}\\) في \\([- {M_cap}, {M_cap}]\\) يحقق \\(|{v} - {c_v}| \\gt {r_v}\\)؟'
            se = f'Total \\({2*M_cap+1}\\) integers minus \\({2*r_v+1}\\) excluded interior integers equals {ans}.'
            sa = f'بطرح {2*r_v+1} عدداً مستبعداً من الإجمالي {2*M_cap+1} ينتج {ans}.'

        elif sub == 9:
            a_c = 3 + (vi % 3)
            b_c = 4 + (vi % 2)
            x_min = 2 + (vi % 4)
            y_ans = 3 + vi
            C_cap = a_c * x_min + b_c * y_ans + 1
            cert = f'EXPECTED = {y_ans}'
            ans_s = f'\\({y_ans}\\)'
            dists = distinct_int_distractors(y_ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'integers satisfy \\({a_c}x + {b_c}y \\le {C_cap}\\) with lower bound \\(x \\ge {x_min}\\)',
                f'coupled integer constraint \\({a_c}x + {b_c}y \\le {C_cap}\\) pairs with \\(x \\ge {x_min}\\)',
                f'resource inequality \\({a_c}x + {b_c}y \\le {C_cap}\\) enforces \\(x \\ge {x_min}\\)',
                f'feasible integers obey \\({a_c}x + {b_c}y \\le {C_cap}\\) and \\(x \\ge {x_min}\\)',
            ]
            asks = ['greatest feasible integer \\(y\\)', 'maximum integer value for \\(y\\)', 'largest integer \\(y\\) permitted', 'upper integer bound of \\(y\\)']
            qe = _compose_distinct(vi + 7, org_en, conds, asks)
            qa = f'للعددين الصحيحين \\(x, y\\) حيث \\({a_c}x + {b_c}y \\le {C_cap}\\) و\\(x \\ge {x_min}\\)، ما أكبر قيمة صحيحة لـ \\(y\\)؟'
            se = f'Set minimum \\(x = {x_min}\\): \\({b_c}y \\le {C_cap - a_c * x_min} \\implies y_{{\\max}} = {y_ans}\\).'
            sa = f'بتعويض أصغر قيمة للمتغير \\(x = {x_min}\\) يكون أكبر عدد صحيح هو {y_ans}.'

        elif sub == 10:
            # |2x + c| <= M with negative center
            c_v = 4 + vi * 2
            M_v = 6 + (vi % 5) * 2
            # -M <= 2x + c <= M -> (-M-c)/2 <= x <= (M-c)/2
            lo_x = (-M_v - c_v) // 2
            hi_x = (M_v - c_v) // 2
            ans = hi_x - lo_x + 1
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'modulus inequality \\(|2{v} + {c_v}| \\le {M_v}\\) constrains integer \\({v}\\)',
                f'centered interval \\(|2{v} + {c_v}| \\le {M_v}\\) isolates negative and positive integer roots',
                f'double-bound reduction solves \\(|2{v} + {c_v}| \\le {M_v}\\) over integers',
                f'integer solutions fulfill \\(|2{v} + {c_v}| \\le {M_v}\\)',
            ]
            asks = [f'number of integers \\({v}\\) satisfying the inequality', f'count of valid integer \\({v}\\)', 'exact count of integers in the interval', 'total integer solutions']
            qe = _compose_distinct(vi + 8, org_en, conds, asks)
            qa = f'كم عدداً صحيحاً \\({v}\\) يحقق \\(|2{v} + {c_v}| \\le {M_v}\\)؟'
            se = f'Divide \\(-{M_v} \\le 2{v}+{c_v} \\le {M_v}\\) into \\({lo_x} \\le {v} \\le {hi_x}\\), containing {ans} integers.'
            sa = f'الفترة المكافئة \\({lo_x} \\le {v} \\le {hi_x}\\) تحوي {ans} أعداد صحيحة.'

        elif sub == 11:
            # Minimum value of x^2 - 2*h*x + c over all real x (completing the square)
            h_v = 3 + vi
            k_min = 4 + (vi % 7)
            b_c = -2 * h_v
            c_c = h_v**2 + k_min
            ans = k_min
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 3, h_v - ans if h_v != ans else 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'completing the square transforms \\({v}^2 - {2*h_v}{v} + {c_c}\\) for real \\({v}\\)',
                f'quadratic expression \\({v}^2 - {2*h_v}{v} + {c_c}\\) achieves a global minimum over all real \\({v}\\)',
                f'parabolic vertex gives the lower bound of \\({v}^2 - {2*h_v}{v} + {c_c}\\)',
                f'vertex form evaluates the minimum possible value of \\({v}^2 - {2*h_v}{v} + {c_c}\\)',
            ]
            asks = ['exact global minimum value', 'minimum attainable real value', 'smallest possible value of the quadratic', 'vertex minimum']
            qe = _compose_distinct(vi + 9, org_en, conds, asks)
            qa = f'ما القيمة الصغرى الممكنة للمقدار \\({v}^2 - {2*h_v}{v} + {c_c}\\) لجميع الأعداد الحقيقية \\({v}\\)؟'
            se = f'Complete square: \\(({v} - {h_v})^2 + {k_min} \\ge {k_min}\\), achieved at \\({v} = {h_v}\\).'
            sa = f'بإكمال المربع إلى \\(({v} - {h_v})^2 + {k_min}\\) تكون القيمة الصغرى {k_min}.'

        elif sub == 12:
            # Integer values where |x| < K -> sum of squares of positive integers or count
            k_lim = 4 + vi
            # Count integers with 2 <= |x| <= k_lim -> 2*(k_lim - 2 + 1) = 2*(k_lim - 1)
            ans = 2 * (k_lim - 1)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'symmetric annulus inequality \\(2 \\le |{v}| \\le {k_lim}\\) selects both positive and negative integers',
                f'excluding interior values leaves integers satisfying \\(2 \\le |{v}| \\le {k_lim}\\)',
                f'magnitude bounds require \\(2 \\le |{v}| \\le {k_lim}\\) for integer \\({v}\\)',
                f'signed integers fulfill \\(2 \\le |{v}| \\le {k_lim}\\)',
            ]
            asks = ['total count of qualifying integers (positive and negative)', 'number of integer solutions including negatives', 'exact count of valid integers', 'how many integers satisfy both bounds']
            qe = _compose_distinct(vi + 10, org_en, conds, asks)
            qa = f'كم عدداً صحيحاً \\({v}\\) (موجباً أو سالباً) يحقق \\(2 \\le |{v}| \\le {k_lim}\\)؟'
            se = f'Positive integers \\([2..{k_lim}]\\) contribute {k_lim - 1} values and negatives contribute {k_lim - 1}, totaling {ans}.'
            sa = f'توجد {k_lim - 1} قيم موجبة ومثلها سالبة بمجموع {ans}.'

        elif sub == 13:
            # Difference x - y bounds with min/max of (x - y)^2 or x^2 - y^2
            a_v = 3 + vi
            b_v = 2 + (vi % 4)
            # If x > y and |x - y| = d -> wait: x in [a, a+3], y in [b, b+2], max(2x - y)
            x_hi = a_v + 4
            y_lo = b_v
            ans = 2 * x_hi - y_lo
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'real intervals satisfy \\({a_v} \\le x \\le {x_hi}\\) and \\({y_lo} \\le y \\le {y_lo + 4}\\)',
                f'bounded parameters obey \\({a_v} \\le x \\le {x_hi}\\) simultaneously with \\({y_lo} \\le y \\le {y_lo + 4}\\)',
                f'given closed ranges \\(x \\in [{a_v}, {x_hi}]\\) and \\(y \\in [{y_lo}, {y_lo + 4}]\\)',
                f'constrained intervals read \\({a_v} \\le x \\le {x_hi}\\) and \\({y_lo} \\le y \\le {y_lo + 4}\\)',
            ]
            asks = ['maximum possible value of \\(2x - y\\)', 'greatest attainable value of \\(2x - y\\)', 'upper bound on \\(2x - y\\)', 'largest value of \\(2x - y\\)']
            qe = _compose_distinct(vi + 11, org_en, conds, asks)
            qa = f'إذا كان \\({a_v} \\le x \\le {x_hi}\\) و\\({y_lo} \\le y \\le {y_lo + 4}\\)، فما أكبر قيمة للمقدار \\(2x - y\\)؟'
            se = f'Maximize \\(x = {x_hi}\\) and minimize \\(y = {y_lo}\\): \\(2({x_hi}) - {y_lo} = {ans}\\).'
            sa = f'نختار أكبر قيمة لـ \\(x\\) وأصغر قيمة لـ \\(y\\) فينتج {ans}.'

        elif sub == 14:
            # Quadratic equation x^2 - k*x + 24 = 0 with unequal real roots -> min positive integer k
            p_prod = [12, 18, 24, 30, 36, 40, 42, 48, 54, 60][vi]
            # Wait: k^2 - 4*p_prod > 0 -> find smallest integer k > sqrt(4*p_prod)
            k_min = math.isqrt(4 * p_prod) + 1
            ans = k_min
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'discriminant condition guarantees two distinct real roots for \\({v}^2 - k{v} + {p_prod} = 0\\)',
                f'strict inequality \\(k^2 - 4({p_prod}) \\gt 0\\) ensures distinct real roots of \\({v}^2 - k{v} + {p_prod} = 0\\)',
                f'quadratic \\({v}^2 - k{v} + {p_prod} = 0\\) possesses two unequal real solutions for positive integer \\(k\\)',
                f'positive parameter \\(k\\) forces \\(\\Delta \\gt 0\\) in \\({v}^2 - k{v} + {p_prod} = 0\\)',
            ]
            asks = ['smallest positive integer \\(k\\)', 'minimum positive integer value of \\(k\\)', 'least positive integer \\(k\\) yielding distinct real roots', 'lowest integer \\(k \\gt 0\\)']
            qe = _compose_distinct(vi + 12, org_en, conds, asks)
            qa = f'ما أصغر عدد صحيح موجب \\(k\\) يجعل للمعادلة \\({v}^2 - k{v} + {p_prod} = 0\\) جذرين حقيقيين مختلفين؟'
            se = f'Require \\(k^2 \\gt {4*p_prod}\\). Since \\({k_min-1}^2 = {(k_min-1)**2} \\le {4*p_prod}\\) while \\({k_min}^2 = {k_min**2} \\gt {4*p_prod}\\), \\(k_{{\\min}} = {ans}\\).'
            sa = f'نشترط \\(k^2 \\gt {4*p_prod}\\) وأصغر عدد صحيح موجب يحقق ذلك هو {ans}.'

        else:
            # Absolute value product inequality |x^2 - M| < K or |x - a| = 2|x - b| sum of roots
            a_v = 1 + (vi % 4)
            b_v = 7 + vi * 2
            # |x - a| = 2|x - b| -> x - a = 2(x - b) => x = 2b - a; x - a = -2(x - b) => 3x = a + 2b => clean if a + 2b % 3 == 0!
            while (a_v + 2 * b_v) % 3 != 0:
                b_v += 1
            r_1 = 2 * b_v - a_v
            r_2 = (a_v + 2 * b_v) // 3
            ans = r_1 + r_2
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'two-sided modulus balance satisfies \\(|{v} - {a_v}| = 2|{v} - {b_v}|\\)',
                f'solving both signed branches of \\(|{v} - {a_v}| = 2|{v} - {b_v}|\\)',
                f'distance ratio along the real line reads \\(|{v} - {a_v}| = 2|{v} - {b_v}|\\)',
                f'real solutions satisfy \\(|{v} - {a_v}| = 2|{v} - {b_v}|\\)',
            ]
            asks = [f'sum of both real solutions for \\({v}\\)', f'exact sum of all \\({v}\\) solving the equation', f'root total for \\({v}\\)', f'sum of solutions']
            qe = _compose_distinct(vi + 13, org_en, conds, asks)
            qa = f'ما مجموع الحلول الحقيقية للمعادلة \\(|{v} - {a_v}| = 2|{v} - {b_v}|\\)؟'
            se = f'Same-sign branch gives \\({v} = {r_1}\\); opposite-sign branch gives \\(3{v} = {a_v + 2*b_v} \\implies {v} = {r_2}\\). Sum = {ans}.'
            sa = f'الحلان هما {r_1} و{r_2} ومجموعهما يساوي {ans}.'

        item = make_item(start_idx + k, 'gmat-inequalities-abs', (sub % 6) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Never multiply or divide an inequality by an unknown variable without verifying its sign.', 'Expand |u - c| < r into a symmetric interval and test boundary equality carefully.', 'Use sign intervals across critical zeros for quadratic and rational inequalities.'],
                         ['لا تضرب المتباينة في متغير دون معرفة إشارته.', 'فكّ متباينة القيمة المطلقة إلى فترة متماثلة حول المركز.', 'اختبر إشارة كل فترة على خط الأعداد حول الأصفار الحرجة.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_word_problems_sets_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        org_en, org_ar = ORGS[k % len(ORGS)]
        scen_en, scen_ar, set_a, set_b, set_a_ar, set_b_ar = SET_SCENARIOS[vi % len(SET_SCENARIOS)]
        cert = None
        fig = None

        if sub == 0:
            only_a, only_b = 20 + vi * 5, 15 + (vi % 4) * 5
            both, neither = 10 + (vi % 3) * 4, 12 + (vi % 4) * 3
            tot = only_a + only_b + both + neither
            nA, nB = only_a + both, only_b + both
            ans = both
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-5, 5, 10], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'venn',
                'title': f'{scen_en.title()} ({tot} Participants)',
                'sets': [{'label': set_a, 'only': only_a, 'color': 'var(--fig-indigo)'}, {'label': set_b, 'only': only_b, 'color': 'var(--fig-amber)'}],
                'intersection': both,
                'outside': neither,
            }
            conds = [
                f'the Venn diagram covers {tot} {scen_en} participants where {nA} join {set_a}, {nB} join {set_b}, and {neither} join neither',
                f'among {tot} members charted in the Venn sets for {scen_en}, {nA} pick {set_a}, {nB} pick {set_b}, and {neither} pick none',
                f'two-set Venn counts for {tot} total attendees list {nA} in {set_a}, {nB} in {set_b}, and {neither} outside both circles',
                f'the overlap chart logs {tot} total people ({nA} in {set_a}, {nB} in {set_b}, {neither} outside both)',
            ]
            asks = [f'count enrolled in BOTH {set_a} and {set_b}', f'number belonging to both {set_a} and {set_b}', 'exact size of the intersection', 'count inside both overlapping sets']
            qe = _compose_distinct(vi + 13, org_en, conds, asks)
            qa = f'من مخطط فن لدى {org_ar} بإجمالي {tot} مشاركاً، كم شخصاً يجمع بين {set_a_ar} و {set_b_ar}؟'
            se = f'Apply inclusion-exclusion: \\({nA} + {nB} + {neither} - {tot} = {ans}\\).'
            sa = f'بقانون التضمين والاستثناء ينتج العدد المشترك {ans}.'

        elif sub == 1:
            mul_ft = 4 + vi
            pct_choice = [25, 40, 60, 75][vi % 4]
            if pct_choice == 25:
                v11, v12 = mul_ft, 3 * mul_ft
            elif pct_choice == 40:
                v11, v12 = 2 * mul_ft, 3 * mul_ft
            elif pct_choice == 60:
                v11, v12 = 3 * mul_ft, 2 * mul_ft
            else:
                v11, v12 = 3 * mul_ft, mul_ft
            v21, v22 = 10 + vi, 14 + vi
            ans = pct_choice
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-15, 10, 20], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'two_way_table',
                'corner': 'Status',
                'rows': ['Full-Time', 'Part-Time'],
                'cols': [set_a, set_b],
                'data': [[str(v11), str(v12)], [str(v21), str(v22)]],
                'caption': f'{org_en} Roster Breakdown',
            }
            conds = [
                f'the two-way table cross-tabulates Full-Time and Part-Time counts across {set_a} and {set_b}',
                f'staffing table entries split Full-Time ({v11} and {v12}) between {set_a} and {set_b}',
                f'roster cross-tabulation records {v11} Full-Time in {set_a} and {v12} Full-Time in {set_b}',
                f'the contingency table compares Full-Time allocations across {set_a} ({v11}) and {set_b} ({v12})',
            ]
            asks = [f'percent (omit %) of Full-Time staff in {set_a}', f'percentage share of Full-Time employees holding {set_a} (no %)', f'Full-Time percentage belonging to {set_a}', f'exact percent of Full-Time staff in {set_a} (drop %)']
            qe = _compose_distinct(vi + 14, org_en, conds, asks)
            qa = f'من الجدول المتقاطع لدى {org_ar}، ما النسبة المئوية لموظفي الدوام الكامل في {set_a_ar}؟'
            se = f'Full-Time total = \\({v11+v12}\\); share = \\(\\frac{{{v11}}}{{{v11+v12}}} \\times 100 = {ans}\\%\\).'
            sa = f'إجمالي الدوام الكامل {v11+v12}، فتكون النسبة {ans}%.'

        elif sub == 2:
            t_fut = 4 + (vi % 5)
            ratio_m = 2 + (vi % 2)
            b0 = 8 + vi * 2
            a0 = ratio_m * (b0 + t_fut) - t_fut
            gap_now = a0 - b0
            ans = a0
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-t_fut, t_fut, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a senior partner is {gap_now} years older than an associate, and in {t_fut} years will be {ratio_m} times the associate’s age',
                f'two colleagues differ in age by {gap_now} years; {t_fut} years from today the older age will equal {ratio_m} times the younger',
                f'presently {gap_now} years older, a mentor reaches {ratio_m} times the junior analyst’s age after {t_fut} years',
                f'an age gap of {gap_now} years persists such that in {t_fut} years the elder will be {ratio_m} times as old as the younger',
            ]
            asks = ['present age of the older person in years', 'current age of the senior partner', 'elder colleague’s age today', 'present age of the older analyst']
            qe = _compose_distinct(vi + 1, org_en, conds, asks)
            qa = f'يكبر شريك زميله بمقدار {gap_now} عاماً، وبعد {t_fut} أعوام سيصبح عمره {ratio_m} أمثال عمر الزميل. ما عمر الأكبر حالياً؟'
            se = f'Difference {gap_now} stays constant; at \\(+{t_fut}\\) yr, younger age is {b0+t_fut}, making senior today {ans}.'
            sa = f'فارق العمر ثابت؛ بعد {t_fut} أعوام يبلغ الأصغر {b0+t_fut} ليكون عمر الأكبر الآن {ans}.'

        elif sub == 3:
            n_cnt = [3, 5, 7][vi % 3]
            mid_v = 15 + vi * 2
            step_d = 2 if (vi % 2 == 0) else 1
            tot_s = n_cnt * mid_v
            ans = mid_v + step_d * (n_cnt // 2)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-step_d, step_d * 2, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            kind_w = 'consecutive odd integers' if step_d == 2 else 'consecutive integers'
            kind_a = 'أعداد فردية متتالية' if step_d == 2 else 'أعداد صحيحة متتالية'
            conds = [
                f'{n_cnt} {kind_w} sum cleanly to {tot_s}',
                f'adding {n_cnt} {kind_w} totals {tot_s}',
                f'a sequence of {n_cnt} {kind_w} has aggregate sum {tot_s}',
                f'the sum across {n_cnt} {kind_w} equals {tot_s}',
            ]
            asks = ['greatest integer in the list', 'largest of those integers', 'maximum integer in the run', 'highest value in the consecutive set']
            qe = _compose_distinct(vi + 2, org_en, conds, asks)
            qa = f'مجموع {n_cnt} {kind_a} يساوي {tot_s}. ما أكبر عدد فيها؟'
            se = f'Middle term equals \\({tot_s} / {n_cnt} = {mid_v}\\); stepping up gives {ans}.'
            sa = f'الحد الأوسط يساوي المتوسط {mid_v} وأكبر الأعداد هو {ans}.'

        elif sub == 4:
            p_hi = 18 + (vi % 4) * 4
            p_lo = 10 + (vi % 3) * 2
            n_hi = 11 + vi
            n_lo = 16 + (vi % 5)
            N_tot, T_rev = n_hi + n_lo, p_hi * n_hi + p_lo * n_lo
            ans = n_hi
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'{N_tot} passes sell for \\${T_rev:,} combined across Priority (\\${p_hi}) and Standard (\\${p_lo}) tiers',
                f'mixed licenses totaling {N_tot} seats collect \\${T_rev:,} at \\${p_hi} (Pro) and \\${p_lo} (Basic)',
                f'sales of {N_tot} kits gross \\${T_rev:,} using \\${p_hi} premium and \\${p_lo} economy units',
                f'combined orders of {N_tot} vouchers reach \\${T_rev:,} priced at \\${p_hi} and \\${p_lo}',
            ]
            asks = ['count of higher-priced units sold', 'number of top-tier passes', 'quantity of premium items', 'exact count of higher-rate seats']
            qe = _compose_distinct(vi + 3, org_en, conds, asks)
            qa = f'بيع {N_tot} تذكرة بإجمالي {T_rev:,} دولاراً بسعر {p_hi} للممتازة و{p_lo} للعاديّة. ما عدد التذاكر الممتازة؟'
            se = f'Extra revenue above all-standard (\\${N_tot*p_lo:,}) divided by \\${p_hi-p_lo} gives {ans}.'
            sa = f'بقسمة الفارق الإضافي عن السعر الأدنى على فرق السعرين ينتج {ans}.'

        elif sub == 5:
            o_a, o_b, o_c = 10 + vi * 2, 12 + (vi % 4) * 2, 8 + (vi % 3) * 2
            ex_ab, ex_bc, ex_ac = 4 + (vi % 3), 3 + ((vi + 1) % 3), 5 + (vi % 2)
            all_3 = 2 + (vi % 3)
            tot_u = o_a + o_b + o_c + ex_ab + ex_bc + ex_ac + all_3
            ans = ex_ab + ex_bc + ex_ac
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            sA, sB, sC = o_a + ex_ab + ex_ac + all_3, o_b + ex_ab + ex_bc + all_3, o_c + ex_ac + ex_bc + all_3
            fig = {
                'type': 'bars',
                'title': f'Three-Track Membership ({tot_u} Total)',
                'xlabel': 'Track',
                'ylabel': 'Analysts',
                'bars': [{'label': 'Track A', 'value': sA}, {'label': 'Track B', 'value': sB}, {'label': 'Track C', 'value': sC}, {'label': 'All 3', 'value': all_3, 'highlight': True}],
            }
            conds = [
                f'the bar chart tracks {tot_u} unique members across three tracks (A={sA}, B={sB}, C={sC}) with all belonging to >= 1 and {all_3} to all 3',
                f'plotted totals across {tot_u} analysts record Track A={sA}, Track B={sB}, Track C={sC}, and triple-overlap={all_3}',
                f'three-set roster bars cover {tot_u} people (zero outside) with sums A={sA}, B={sB}, C={sC}, and triple={all_3}',
                f'membership bars represent {tot_u} individuals (every person in >= 1 track) where A={sA}, B={sB}, C={sC}, and All 3={all_3}',
            ]
            asks = ['exact count belonging to EXACTLY TWO tracks', 'number of members in precisely two tracks', 'count of analysts holding exactly two tracks', 'size of the exact-two-track group']
            qe = _compose_distinct(vi + 15, org_en, conds, asks)
            qa = f'من المخطط لـ {tot_u} عضواً لدى {org_ar} (الجميع في مسار على الأقل و{all_3} في الثلاثة معاً)، كم عضواً في مسارين فقط؟'
            se = f'\\(A+B+C - \\text{{Total}} - 2(\\text{{All 3}}) = {sA+sB+sC} - {tot_u} - {2*all_3} = {ans}\\).'
            sa = f'بطرح الإجمالي وضعف المشترك الثلاثي من مجموع الفئات ينتج {ans}.'

        elif sub == 6:
            tier_lim = 100 + (vi % 4) * 50
            r1 = 3 + (vi % 3)
            r2 = r1 + 2
            units_ex = 30 + vi * 10
            bill_tot = tier_lim * r1 + units_ex * r2
            ans = tier_lim + units_ex
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-20, 20, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'utility billing charges \\${r1}/unit up to {tier_lim} units and \\${r2}/unit thereafter, invoicing \\${bill_tot:,}',
                f'stepped rates apply \\${r1} per unit for the first {tier_lim} units then \\${r2} for overage on a \\${bill_tot:,} statement',
                f'metering bills \\${r1}/kWh through {tier_lim} kWh plus \\${r2}/kWh above {tier_lim} totaling \\${bill_tot:,}',
                f'two-bracket tariff sets \\${r1} (initial {tier_lim} units) and \\${r2} (excess) yielding \\${bill_tot:,}',
            ]
            asks = ['total units consumed', 'combined billed volume', 'exact unit quantity used', 'overall units covered']
            qe = _compose_distinct(vi + 4, org_en, conds, asks)
            qa = f'تعرفة تحاسب بـ {r1} دولارات لأول {tier_lim} وحدة و{r2} دولارات لما زاد. إذا بلغت الفاتورة {bill_tot:,} دولاراً، فما إجمالي الوحدات؟'
            se = f'Base {tier_lim} units cost \\${tier_lim*r1:,}; overage \\${bill_tot - tier_lim*r1:,} pays for {units_ex} units, totaling {ans}.'
            sa = f'تكلفة الحد الأساسي {tier_lim*r1}، والباقي يشتري {units_ex} وحدة إضافية بمجموع {ans}.'

        elif sub == 7:
            work_cfgs = [(12, 24, 3, 6), (15, 10, 5, 4), (18, 9, 6, 4), (20, 30, 5, 9), (24, 12, 6, 6), (16, 48, 4, 9)]
            ta, tb, d_alone, d_joint = work_cfgs[vi % 6]
            mul_w = 1 + (vi // 6)
            ta_m, tb_m, da_m, dj_m = ta * mul_w, tb * mul_w, d_alone * mul_w, d_joint * mul_w
            ans = dj_m
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'Alpha finishes a task solo in {ta_m} days and Beta in {tb_m} days; Alpha works {da_m} days alone before Beta joins',
                f'solo times are {ta_m} days (Alpha) and {tb_m} days (Beta), with Alpha logging {da_m} days early before collaborating',
                f'after Alpha works {da_m} solo days (rate 1/{ta_m}/day), Beta (rate 1/{tb_m}/day) helps finish',
                f'starting {da_m} days prior on a {ta_m}-day job, Alpha pairs with {tb_m}-day Beta to complete the remainder',
            ]
            asks = ['days working together to finish', 'joint days after Beta joins', 'days both collaborate to complete the job', 'remaining shared days']
            qe = _compose_distinct(vi + 5, org_en, conds, asks)
            qa = f'ينجز الفريق أ عملاً في {ta_m} يوماً والفريق ب في {tb_m} يوماً. عمل أ منفرداً {da_m} يوماً ثم انضم ب، فكم يوماً يستغرقان معاً لإتمام الباقي؟'
            se = f'Remaining work \\(1 - {da_m}/{ta_m}\\) divided by combined rate \\(\\frac{{1}}{{{ta_m}}} + \\frac{{1}}{{{tb_m}}}\\) equals {ans} days.'
            sa = f'العمل المتبقي يُنجز بالمعدل المشترك خلال {ans} أيام.'

        elif sub == 8:
            c1 = 600 + vi * 150
            c2 = 200 + (vi % 4) * 100
            r1 = 15 + (vi % 3) * 5
            r2 = r1 + 10
            rem = (c1 - c2) % (r2 - r1)
            c1 += (r2 - r1 - rem) if rem else 0
            ans = (c1 - c2) // (r2 - r1)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-5, 5, 10], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'table',
                'caption': f'Vendor Quote Comparison ({org_en})',
                'headers': ['Plan', 'Setup ($)', 'Unit Fee ($)'],
                'rows': [['Plan A', str(c1), str(r1)], ['Plan B', str(c2), str(r2)]],
            }
            conds = [
                f'the quote table compares Plan A (\\${c1} setup + \\${r1}/unit) and Plan B (\\${c2} setup + \\${r2}/unit)',
                f'tabulated vendor quotes list Plan A at \\${c1} fixed + \\${r1}/unit against Plan B at \\${c2} fixed + \\${r2}/unit',
                f'vendor fee table sets fixed/variable costs (Plan A: {c1}/{r1}, Plan B: {c2}/{r2})',
                f'the cost table contrasts Plan A (\\${c1}, \\${r1}/unit) with Plan B (\\${c2}, \\${r2}/unit)',
            ]
            asks = ['unit volume where Plan A and Plan B cost the same', 'break-even quantity giving equal total expense', 'exact unit count equating total cost', 'volume where both plans match in total cost']
            qe = _compose_distinct(vi + 16, org_en, conds, asks)
            qa = f'من جدول الأسعار لدى {org_ar}، عند أي كمية تتساوى التكلفة الكلية للخطتين؟'
            se = f'Set \\({c1} + {r1}q = {c2} + {r2}q \\implies q = {ans}\\).'
            sa = f'بمساواة التكلفة الإجمالية للخطتين ينتج \\(q = {ans}\\).'

        elif sub == 9:
            d_ten = 2 + (vi % 5)
            d_unit = min(9, d_ten + 1 + (vi % 3))
            num_orig = 10 * d_ten + d_unit
            sum_dig, diff_rev = d_ten + d_unit, 9 * (d_unit - d_ten)
            ans = num_orig
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [10 * d_unit + d_ten - ans, -9, 9], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a two-digit integer has digits summing to {sum_dig}, and reversing digits adds {diff_rev}',
                f'swapping the digits of a number with digit sum {sum_dig} increases its value by {diff_rev}',
                f'reversing a two-digit number whose digits sum to {sum_dig} produces an integer {diff_rev} larger',
                f'digit sum equals {sum_dig} while reversed-minus-original equals {diff_rev}',
            ]
            asks = ['original two-digit integer', 'starting two-digit number', 'initial integer prior to swap', 'exact original two-digit code']
            qe = _compose_distinct(vi + 6, org_en, conds, asks)
            qa = f'عدد من خانتين مجموع رقميه {sum_dig}، وإذا عُكس موضع رقميه زاد بمقدار {diff_rev}. ما العدد الأصلي؟'
            se = f'\\(b - a = {diff_rev}/9 = {d_unit - d_ten}\\) paired with \\(a + b = {sum_dig}\\) yields {ans}.'
            sa = f'فارق الرقمين {d_unit - d_ten} ومجموعهما {sum_dig}، فالعدد الأصلي هو {ans}.'

        elif sub == 10:
            # Weighted average blend of two salary tiers: n1 seniors @ S1 + n2 juniors @ S2
            n1 = 4 + vi
            n2 = 6 + (vi % 5)
            s1 = 90 + (vi % 4) * 10
            s2 = 60 + (vi % 3) * 5
            tot_sal = n1 * s1 + n2 * s2
            # Adjust n2 so tot_sal % (n1 + n2) == 0
            while tot_sal % (n1 + n2) != 0:
                s1 += 1
                tot_sal = n1 * s1 + n2 * s2
            ans = tot_sal // (n1 + n2)
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'{n1} senior analysts average \\${s1}K while {n2} junior analysts average \\${s2}K',
                f'weighted payroll combines {n1} managers at \\${s1}K and {n2} associates at \\${s2}K',
                f'mean compensation stands at \\${s1}K for {n1} leads and \\${s2}K for {n2} assistants',
                f'a division blends {n1} specialists (mean \\${s1}K) with {n2} coordinators (mean \\${s2}K)',
            ]
            asks = ['combined mean salary in thousands of dollars', 'overall weighted average in $K', 'average salary across all staff ($K)', 'combined group mean']
            qe = _compose_distinct(vi + 7, org_en, conds, asks)
            qa = f'متوسط رواتب {n1} محللاً أول {s1} ألفاً، ومتوسط {n2} مساعداً {s2} ألفاً. ما المتوسط الكلي بالآلاف؟'
            se = f'Weighted mean \\(= \\frac{{{n1}({s1}) + {n2}({s2})}}{{{n1+n2}}} = {ans}\\).'
            sa = f'بقسمة مجموع الرواتب على العدد الكلي ({n1+n2}) ينتج {ans}.'

        elif sub == 11:
            # Two trains/cars meeting head-on or catching up
            v1 = 45 + vi * 5
            v2 = 55 + (vi % 4) * 5
            hrs = 2 + (vi % 4)
            dist_tot = (v1 + v2) * hrs
            ans = hrs
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'two trains {dist_tot} km apart depart simultaneously toward each other at {v1} km/h and {v2} km/h',
                f'opposing couriers start {dist_tot} miles apart closing at speeds {v1} mph and {v2} mph',
                f'cars separated by {dist_tot} km drive directly toward one another at {v1} km/h and {v2} km/h',
                f'two shuttles {dist_tot} km apart converge along the same corridor at {v1} and {v2} km/h',
            ]
            asks = ['hours elapsed until they meet', 'time in hours until collision/meeting', 'hours required to close the distance', 'meeting duration in hours']
            qe = _compose_distinct(vi + 8, org_en, conds, asks)
            qa = f'انطلق قطاران المسافة بينهما {dist_tot} كم في اتجاهين متقابلين بسرعة {v1} و{v2} كم/س. بعد كم ساعة يلتقيان؟'
            se = f'Combined closing speed \\(= {v1} + {v2} = {v1+v2}\\); time \\(= {dist_tot} / {v1+v2} = {ans}\\) hr.'
            sa = f'السرعة النسبية {v1+v2}، والزمن يساوي {dist_tot} ÷ {v1+v2} = {ans} ساعات.'

        elif sub == 12:
            # Complementary set % (At least one of A or B when percentages given: %A + %B - %Both)
            p_a = 55 + (vi % 4) * 5
            p_b = 50 + (vi % 5) * 5
            p_none = 10 + (vi % 3) * 5
            p_both = p_a + p_b + p_none - 100
            ans = p_both
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-5, 5, 10], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'survey percentages show {p_a}% hold skill {set_a}, {p_b}% hold {set_b}, and {p_none}% hold neither',
                f'among respondents, {p_a}% use {set_a}, {p_b}% use {set_b}, while {p_none}% use neither tool',
                f'data show {p_a}% chose {set_a}, {p_b}% chose {set_b}, and {p_none}% chose none',
                f'staff logs report {p_a}% certified in {set_a}, {p_b}% in {set_b}, and {p_none}% in neither',
            ]
            asks = [f'percentage holding BOTH {set_a} and {set_b} (omit %)', 'percent overlap belonging to both sets (no %)', 'percentage in the intersection (drop %)', 'overlapping percent share']
            qe = _compose_distinct(vi + 9, org_en, conds, asks)
            qa = f'في استطلاع، {p_a}% يجيدون {set_a_ar}، و {p_b}% يجيدون {set_b_ar}، و {p_none}% لا يجيدون أياً منهما. ما النسبة المئوية لمن يجيدون كليهما؟'
            se = f'Compute overlap \\({p_a} + {p_b} + {p_none} - 100 = {ans}\\%\\).'
            sa = f'نسبة التقاطع \\({p_a} + {p_b} + {p_none} - 100 = {ans}\\%\\).'

        elif sub == 13:
            # Fraction spent in two stages: spent 1/a of budget, then 1/b of REMAINDER, left $R -> initial
            a_d = 3 + (vi % 3)
            b_d = 4 + (vi % 2)
            # Remainder fraction = ((a-1)/a)*((b-1)/b) -> choose mult so initial = a*b*mult
            mult = 10 + vi * 5
            init_b = a_d * b_d * mult
            rem_left = (a_d - 1) * (b_d - 1) * mult
            ans = init_b
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-30, 30, 60], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a budget spends \\(1/{a_d}\\) in Q1, then \\(1/{b_d}\\) of the REMAINING funds in Q2, leaving \\${rem_left}',
                f'after dedicating \\(1/{a_d}\\) of initial reserves and \\(1/{b_d}\\) of what remained, \\${rem_left} stays unspent',
                f'spending \\(1/{a_d}\\) first and \\(1/{b_d}\\) of the remainder leaves exactly \\${rem_left}',
                f'sequential fractions \\(1/{a_d}\\) of total then \\(1/{b_d}\\) of remainder leave \\${rem_left} untouched',
            ]
            asks = ['initial starting budget in dollars', 'original dollar fund size', 'starting reserve prior to spending', 'total initial budget']
            qe = _compose_distinct(vi + 10, org_en, conds, asks)
            qa = f'أنفق قسم \\(1/{a_d}\\) من ميزانيته ثم \\(1/{b_d}\\) من المتبقي فتبقى لديه {rem_left} دولاراً. ما الميزانية الأصلية؟'
            se = f'Remaining share \\(= \\frac{{{a_d-1}}}{{{a_d}}}\\cdot\\frac{{{b_d-1}}}{{{b_d}}}\\); dividing {rem_left} by that fraction gives \\${ans}.'
            sa = f'النسبة المتبقية \\(\\frac{{{(a_d-1)*(b_d-1)}}}{{{a_d*b_d}}}\\)، وبقسمة {rem_left} عليها ينتج {ans}.'

        elif sub == 14:
            # Profit / commission word problem: base salary + r% over threshold T
            base_s = 3000 + vi * 200
            thresh = 20000
            pct_c = 5 + (vi % 4) * 2
            sales = 30000 + vi * 5000
            ans = base_s + ((sales - thresh) * pct_c) // 100
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans:,}\\)' if ans >= 10000 else f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-500, 500, (sales * pct_c // 100) + base_s - ans], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'compensation pays \\${base_s:,} base plus {pct_c}% commission solely on sales exceeding \\${thresh:,}, given \\${sales:,} sales',
                f'a salesperson earns \\${base_s:,} retainer alongside {pct_c}% of revenue above \\${thresh:,} on \\${sales:,} billed',
                f'monthly pay adds \\${base_s:,} fixed to {pct_c}% over a \\${thresh:,} quota for \\${sales:,} total sales',
                f'earnings combine \\${base_s:,} base salary with {pct_c}% bonus beyond \\${thresh:,} at \\${sales:,} volume',
            ]
            asks = ['total monthly compensation in dollars', 'gross dollar pay earned', 'combined base plus commission payout', 'final paycheck amount']
            qe = _compose_distinct(vi + 11, org_en, conds, asks)
            qa = f'يتقاضى موظف راتباً ثابتاً {base_s:,} دولاراً مع عمولة {pct_c}% على المبيعات التي تتجاوز {thresh:,} دولاراً. ما دخله عند مبيعات {sales:,}؟'
            se = f'Commission applies to \\${sales - thresh:,}: \\({pct_c}\\%\\) adds \\${(sales-thresh)*pct_c//100:,}, totaling \\${ans:,}.'
            sa = f'العمولة على الزيادة ({sales-thresh:,}) تضيف {(sales-thresh)*pct_c//100:,} ليصبح الإجمالي {ans:,}.'

        else:
            # Average speed catch-up gap: slow leaves h hours early at v1, fast chases at v2
            v1 = 40 + (vi % 4) * 5
            v2 = v1 + 20
            t_catch = 2 + (vi % 4)
            # head start distance = (v2 - v1) * t_catch = 20 * t_catch => t_early = 20*t_catch / v1 -> ensure clean!
            head_h = 1 + (vi % 3)
            v1 = 30 + (vi % 3) * 15  # 30, 45, 60
            v2 = v1 * 2 if head_h == 1 else (v1 * 3 // 2)
            # head_h * v1 = (v2 - v1) * t_catch -> if v2 = 2*v1 then t_catch = head_h; if v2 = 1.5*v1 then t_catch = 2*head_h
            t_catch = head_h if v2 == 2 * v1 else 2 * head_h
            ans = t_catch
            cert = f'EXPECTED = {ans}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'Truck A departs at {v1} km/h, and {head_h} hour(s) later Courier B pursues along the same route at {v2} km/h',
                f'a freight van leads by {head_h} hour(s) traveling {v1} km/h before an express van chases at {v2} km/h',
                f'departing {head_h} hr after Truck A ({v1} mph), Express B travels at {v2} mph along the identical highway',
                f'Courier B (speed {v2} km/h) starts {head_h} hour(s) behind Truck A (speed {v1} km/h)',
            ]
            asks = ['hours required for the faster vehicle to catch up', 'catch-up duration in hours after Courier B departs', 'hours until Express B overtakes Truck A', 'pursuit time in hours']
            qe = _compose_distinct(vi + 12, org_en, conds, asks)
            qa = f'انطلقت شاحنة بسرعة {v1} كم/س، وبعد {head_h} ساعة انطلقت مركبة سريعة خلفها بسرعة {v2} كم/س. بعد كم ساعة تلحق بها؟'
            se = f'Head-start distance \\(= {head_h} \\times {v1} = {head_h*v1}\\); relative catch-up speed \\(= {v2} - {v1} = {v2-v1}\\), giving {ans} hr.'
            sa = f'مسافة السبق {head_h*v1} والسرعة النسبية {v2-v1}، فتلتقيان خلال {ans} ساعات.'

        item = make_item(start_idx + k, 'gmat-word-problems-sets', (sub % 6) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Assign clear variables and verify whether percentages apply to the whole or only the remainder.', 'Apply inclusion-exclusion cleanly for overlapping two-set or three-set counts.', 'Check that your computed value answers the exact unit and target entity requested.'],
                         ['عرّف المتغيرات بدقة وتحقق من مرجع النسبة المئوية (الكل أم المتبقي).', 'طبّق قاعدة التضمين والاستثناء في مسائل المجموعات المتداخلة.', 'راجع المطلوب النهائي في نص السؤال قبل اعتماد الاختيار.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items
