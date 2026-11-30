"""GMAT Focus Data Insights generators: gmat-data-sufficiency (165), gmat-table-graphics-di (165), gmat-two-part-msr (165)."""

from __future__ import annotations
import math
import sympy as sp
from .common import (
    ORGS, DS_TEXTS, TABLE_REGIONS, BAR_PERIODS, HIST_METRICS, SCATTER_METRICS, PLAN_PAIRS,
    poss, indef, place_choices, wrap_qr_frame,
    distinct_int_distractors, distinct_frac_distractors, fmt_frac, make_item,
)

DS_CONTEXTS = [
    ('corporate financial audit', 'تدقيق مالي'),
    ('supply-chain optimization', 'تحسين سلسلة الإمداد'),
    ('quantitative admissions check', 'فحص كمي للقبول'),
    ('algorithmic risk screen', 'فرز مخاطر كمي'),
    ('quarterly pricing calibration', 'معايرة تسعير ربع سنوية'),
    ('capacity planning review', 'مراجعة تخطيط السعة'),
    ('portfolio variance test', 'اختبار تباين المحفظة'),
    ('compliance verification', 'تحقق الامتثال'),
]

BOX_SCHEMAS = [
    ('Annual Return Dispersion (%)', 'Equity Fund', 'basis-point returns'),
    ('Order Fulfillment Lead Times (hr)', 'Express Hub', 'delivery transit hours'),
    ('Unit Manufacturing Variance (pts)', 'Assembly Batch', 'tolerance deviation scores'),
    ('Monthly Client Retention (%)', 'Enterprise Tier', 'cohort retention percentages'),
    ('Server CPU Utilization (%)', 'Cluster Node', 'peak utilization readings'),
    ('Daily Claims Settlement ($K)', 'Regional Desk', 'daily payout amounts'),
]


def _ds_choices(outcome: str, k: int, target_idx: int):
    all_keys = ['S1', 'S2', 'BOTH', 'EACH', 'NEITHER']
    false_keys = [x for x in all_keys if x != outcome]
    drop_i = k % len(false_keys)
    false_keys = [x for idx_f, x in enumerate(false_keys) if idx_f != drop_i]
    return place_choices(
        DS_TEXTS[outcome][0], DS_TEXTS[outcome][1],
        [(DS_TEXTS[fk][0], DS_TEXTS[fk][1]) for fk in false_keys],
        target_idx,
    )


def wrap_ds_frame(var_i: int, org_en: str, ctx_en: str, qs: list[str], s1s: list[str], s2s: list[str]) -> str:
    """Renders 12 distinct natural Data Sufficiency frames combining 4x4x4 stem/statement paraphrases."""
    q = qs[var_i % len(qs)].strip()
    s1 = s1s[(var_i // 2) % len(s1s)].strip()
    s2 = s2s[(var_i + var_i // 4) % len(s2s)].strip()
    p_org = poss(org_en)
    m = var_i % 12
    q_lc = q[0].lower() + q[1:] if len(q) > 1 and not q.startswith('\\') else q
    if m == 0:
        lead = f'During {indef(ctx_en)} {ctx_en} for {org_en}, {q_lc}'
    elif m == 1:
        lead = f'Within {p_org} {ctx_en} log, answer the following: {q}'
    elif m == 2:
        lead = f'Reviewing {p_org} records in {indef(ctx_en)} {ctx_en}, {q_lc}'
    elif m == 3:
        lead = f'Evaluating metrics inside a {ctx_en} model at {org_en}: {q}'
    elif m == 4:
        lead = f'Under {p_org} quantitative review constraints: {q}'
    elif m == 5:
        lead = f'An analyst conducting {indef(ctx_en)} {ctx_en} asks: {q}'
    elif m == 6:
        lead = f'Determine sufficiency for {org_en} given the question: {q}'
    elif m == 7:
        lead = f'Testing data sufficiency across {p_org} {ctx_en}: {q}'
    elif m == 8:
        lead = f'Consult the two statements below for {org_en} to answer: {q}'
    elif m == 9:
        lead = f'For {indef(ctx_en)} {ctx_en} benchmark run by {org_en}, {q_lc}'
    elif m == 10:
        lead = f'In preparing {p_org} {ctx_en} report, {q_lc}'
    else:
        lead = f'Using only the mathematical facts provided for {org_en}: {q}'
    return f'{lead}\n(1) {s1}\n(2) {s2}'


def build_ds_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    # 21 distinct Data Sufficiency mathematical trap archetypes, balanced cleanly over S1/S2/BOTH/EACH/NEITHER
    vpairs = [('x', 'y'), ('u', 'v'), ('a', 'b'), ('p', 'q'), ('m', 'n'), ('r', 's'), ('c', 'd'), ('j', 'k')]
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        sub = k % 21
        var_i = k // 21
        v1, v2 = vpairs[var_i % 8]
        org_en, org_ar = ORGS[k % len(ORGS)]
        ctx_en, _ctx_ar = DS_CONTEXTS[var_i % len(DS_CONTEXTS)]

        n1 = 2 + (var_i % 5)
        n2 = 3 + (k % 6)
        val_k = 10 + (var_i * 3) + (k % 7)

        if sub == 0:  # S1: Linear combination C-trap
            outcome = 'S1'
            qs = [
                f'Given variables \\({v1}\\) and \\({v2}\\), what is the exact numerical value of \\({n1}{v1} + {n2}{v2}\\)?',
                f'Can you uniquely determine the weighted linear sum \\({n1}{v1} + {n2}{v2}\\)?',
                f'Find the unique value matching the expression \\({n1}{v1} + {n2}{v2}\\).',
                f'For real allocations \\({v1}\\) and \\({v2}\\), evaluate \\({n1}{v1} + {n2}{v2}\\).',
            ]
            s1s = [
                f'The scaled total satisfies \\({2*n1}{v1} + {2*n2}{v2} = {2*val_k}\\).',
                f'Twice the target combination obeys \\({2*n1}{v1} + {2*n2}{v2} = {2*val_k}\\).',
                f'Resource constraint equation: \\({2*n1}{v1} + {2*n2}{v2} = {2*val_k}\\).',
                f'Linear equation holds: \\({2*n1}{v1} + {2*n2}{v2} = {2*val_k}\\).',
            ]
            s2s = [
                f'\\({v1} - {v2} = {var_i + 2}\\)',
                f'The variable gap equals \\({v1} - {v2} = {var_i + 2}\\).',
                f'Variable difference fulfills \\({v1} - {v2} = {var_i + 2}\\).',
                f'Exactly \\({v1} - {v2} = {var_i + 2}\\) separates the two allocations.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما قيمة \\({n1}{v1} + {n2}{v2}\\)؟\n(١) \\({2*n1}{v1} + {2*n2}{v2} = {2*val_k}\\)\n(٢) \\({v1} - {v2} = {var_i + 2}\\)'
            se = f'Dividing Statement (1) by 2 immediately gives \\({n1}{v1} + {n2}{v2} = {val_k}\\) uniquely, while Statement (2) leaves infinitely many sums.'
            sa = f'بقسمة العبارة (١) على ٢ نحصل على القيمة الوحيدة {val_k}، بينما (٢) غير كافية.'

        elif sub == 1:  # S1: Consecutive product divisible by 6
            outcome = 'S1'
            lo_b = 5 + var_i * 4 + (k % 3)
            qs = [
                f'If integer \\({v1} \\gt {lo_b}\\), is the product \\({v1}({v1} + 1)\\) evenly divisible by 6?',
                f'For integer index \\({v1} \\gt {lo_b}\\), does 6 divide \\({v1}({v1} + 1)\\) without remainder?',
                f'Suppose integer \\({v1}\\) exceeds {lo_b}; is \\({v1}({v1} + 1)\\) a multiple of 6?',
                f'When \\({v1}\\) is an integer larger than {lo_b}, must \\({v1}({v1} + 1)\\) be divisible by 6?',
            ]
            s1s = [
                f'\\({v1}\\) is a multiple of 3.',
                f'3 divides \\({v1}\\) evenly.',
                f'The integer \\({v1}\\) carries a factor of 3.',
                f'Division of \\({v1}\\) by 3 leaves zero remainder.',
            ]
            s2s = [
                f'\\({v1}\\) is an even integer.',
                f'2 divides \\({v1}\\) evenly.',
                f'Index \\({v1}\\) has parity even.',
                f'\\({v1}\\) equals twice some positive integer.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان العدد الصحيح \\({v1} \\gt {lo_b}\\)، فهل يقبل \\({v1}({v1}+1)\\) القسمة على ٦؟\n(١) \\({v1}\\) مضاعف للعدد ٣.\n(٢) \\({v1}\\) عدد زوجي.'
            se = 'Consecutive integers are always even. Adding divisibility by 3 in (1) guarantees divisibility by 6 (Always Yes), whereas (2) fails when not divisible by 3.'
            sa = 'حاصل ضرب متتاليين زوجي دائماً؛ العبارة (١) تضيف قابلية القسمة على ٣ فتكفي وحدها.'

        elif sub == 2:  # S1: Ratio-only sufficiency
            outcome = 'S1'
            r_a, r_b = 2 + (var_i % 5), 3 + (k % 6)
            cnt_b = (var_i + 4) * 15
            qs = [
                f'Among full-time employees at {org_en}, what percentage hold engineering credentials?',
                f'What percent of {poss(org_en)} permanent workforce possess engineering degrees?',
                f'Determine the share (in percent) of full-time staff holding engineering degrees.',
                f'Of all salaried personnel recorded here, what proportion expressed as a percent have engineering degrees?',
            ]
            s1s = [
                f'The ratio of engineering degree holders to non-holders equals \\({r_a}:{r_b}\\).',
                f'Engineering graduates compare to non-engineering colleagues in exact ratio \\({r_a}:{r_b}\\).',
                f'Holders vs. non-holders split in the proportion \\({r_a}\\) to \\({r_b}\\).',
                f'Every \\({r_a}\\) engineering degree holders match \\({r_b}\\) staff without engineering degrees.',
            ]
            s2s = [
                f'Exactly {cnt_b} employees do not hold an engineering degree.',
                f'Personnel lacking an engineering degree total {cnt_b} individuals.',
                f'There are {cnt_b} full-time workers without engineering degrees.',
                f'Headcount outside the engineering-degree group stands at {cnt_b}.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما النسبة المئوية لحاملي الشهادات الهندسية في {org_ar}؟\n(١) نسبتهم إلى غير الحاملين هي \\({r_a}:{r_b}\\).\n(٢) عدد غير الحاملين يساوي {cnt_b}.'
            se = f'Percent requires only ratio: Statement (1) yields \\(\\frac{{{r_a}}}{{{r_a+r_b}}}\\) immediately without headcounts; (2) omits total.'
            sa = 'النسبة المئوية تُحسب مباشرة من النسبة في العبارة (١) دون الحاجة للعدد الإجمالي.'

        elif sub == 3:  # S1: Average of three variables given scaled sum
            outcome = 'S1'
            avg_t = 12 + var_i * 3 + (k % 4)
            sum3 = avg_t * 3
            c1 = 2 + (var_i % 3)
            qs = [
                f'What is the arithmetic mean of the three real values \\({v1}\\), \\({v2}\\), and \\(z\\)?',
                f'Find the exact simple average across \\({v1}, {v2}, z\\).',
                f'Compute the unweighted mean of variables \\({v1}\\), \\({v2}\\), and \\(z\\).',
                f'Determine the arithmetic average \\(({v1} + {v2} + z)/3\\).',
            ]
            s1s = [
                f'\\({c1}{v1} + {c1}{v2} + {c1}z = {c1 * sum3}\\)',
                f'Uniformly scaled inputs sum via \\({c1}({v1} + {v2} + z) = {c1 * sum3}\\)',
                f'Multiplying each of \\({v1}, {v2}, z\\) by {c1} sums to {c1 * sum3}.',
                f'The linear combination satisfies \\({c1}{v1} + {c1}{v2} + {c1}z = {c1 * sum3}\\).',
            ]
            s2s = [
                f'\\({v1} = {val_k}\\) and \\({v2} = {val_k + 4}\\)',
                f'First two readings are fixed at \\({v1} = {val_k}\\) and \\({v2} = {val_k + 4}\\).',
                f'Observed individual metrics equal \\({v1} = {val_k}\\) alongside \\({v2} = {val_k + 4}\\).',
                f'Individual values satisfy \\({v1} = {val_k}\\) while \\({v2} = {val_k + 4}\\).',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما المتوسط الحسابي للأعداد \\({v1}\\) و\\({v2}\\) و\\(z\\)؟\n(١) \\({c1}{v1}+{c1}{v2}+{c1}z={c1*sum3}\\)\n(٢) \\({v1}={val_k}\\) و\\({v2}={val_k+4}\\)'
            se = f'Statement (1) divides by \\({3*c1}\\) directly to fix mean \\(= {avg_t}\\); Statement (2) leaves \\(z\\) unknown.'
            sa = f'بقسمة (١) على \\({3*c1}\\) نحصل على المتوسط {avg_t} مباشرة.'

        elif sub == 4:  # S1: Always NO parity product
            outcome = 'S1'
            m_odd = 3 + 2 * (var_i % 3)
            qs = [
                f'If \\({v1}, {v2}, z\\) are integers with \\({v1} \\gt {var_i + 1}\\), is the product \\({v1}{v2}z\\) an odd integer?',
                f'For integers \\({v1}, {v2}, z\\) exceeding {var_i + 1}, must \\({v1}{v2}z\\) be odd?',
                f'Assume \\({v1}, {v2}, z\\) are integer parameters with \\({v1} \\gt {var_i + 1}\\). Does \\({v1}{v2}z\\) evaluate to an odd integer?',
                f'With integer inputs \\({v1} \\gt {var_i + 1}\\), \\({v2}\\), and \\(z\\), is \\({v1}{v2}z\\) odd?',
            ]
            s1s = [
                f'\\({v1} + {v2}\\) is an odd integer.',
                f'The sum \\({v1} + {v2}\\) leaves remainder 1 mod 2.',
                f'Adding \\({v1}\\) and \\({v2}\\) produces an odd total.',
                f'Quantities \\({v1}\\) and \\({v2}\\) sum to an odd number.',
            ]
            s2s = [
                f'\\({m_odd}{v2} + z\\) is even.',
                f'Expression \\({m_odd}{v2} + z\\) is divisible by 2.',
                f'Linear sum \\({m_odd}{v2} + z\\) has even parity.',
                f'Sum \\({m_odd}{v2} + z\\) evaluates to an even integer.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كانت \\({v1}, {v2}, z\\) أعداداً صحيحة، فهل \\({v1}{v2}z\\) فردي؟\n(١) \\({v1}+{v2}\\) فردي.\n(٢) \\({m_odd}{v2}+z\\) زوجي.'
            se = 'Statement (1) forces opposite parities (at least one even factor), making product ALWAYS even (deterministic No!). Statement (2) permits both odd/even products.'
            sa = 'العبارة (١) تفرض وجود عدد زوجي واحد على الأقل، فالناتج زوجي دائماً (لا دائماً) لذا تكفي وحدها.'

        elif sub == 5:  # S2: Positive sign vs squared trap
            outcome = 'S2'
            thresh = 8 + var_i * 2 + (k % 5)
            qs = [
                f'For real quantities \\({v1}\\) and \\({v2}\\), is \\({v1} \\gt {v2}\\)?',
                f'Does real number \\({v1}\\) strictly exceed \\({v2}\\)?',
                f'Is the inequality \\({v1} \\gt {v2}\\) necessarily true for real \\({v1}, {v2}\\)?',
                f'Compare real variables \\({v1}\\) and \\({v2}\\): must \\({v1}\\) be strictly larger than \\({v2}\\)?',
            ]
            s1s = [
                f'\\({v1}^2 \\gt {v2}^2\\)',
                f'The square \\({v1}^2\\) strictly exceeds \\({v2}^2\\).',
                f'Squared magnitude obeys \\({v1}^2 \\gt {v2}^2\\).',
                f'Comparing squares yields \\({v1}^2 \\gt {v2}^2\\).',
            ]
            s2s = [
                f'\\({v1} \\gt {thresh}\\) and \\({v2} \\lt {thresh - 2}\\)',
                f'Bounds guarantee \\({v1}\\) exceeds {thresh} while \\({v2}\\) stays below {thresh - 2}.',
                f'Parameter \\({v1} \\gt {thresh}\\) simultaneously with \\({v2} \\lt {thresh - 2}\\).',
                f'Interval conditions state \\({v1} \\gt {thresh}\\) and \\({v2} \\lt {thresh - 2}\\).',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'لعددين حقيقيين \\({v1}, {v2}\\)، هل \\({v1} \\gt {v2}\\)؟\n(١) \\({v1}^2 \\gt {v2}^2\\)\n(٢) \\({v1} \\gt {thresh}\\) و\\({v2} \\lt {thresh-2}\\)'
            se = f'Statement (1) fails when \\({v1} \\lt 0 \\lt {v2}\\). Statement (2) strictly orders \\({v1} \\gt {thresh} \\gt {thresh-2} \\gt {v2}\\) (Always Yes).'
            sa = 'العبارة (١) تفشل مع القيم السالبة، بينما العبارة (٢) تحسم الترتيب يقيناً.'

        elif sub == 6:  # S2: Odd power preserves sign
            outcome = 'S2'
            bd = 2 + (var_i % 5)
            qs = [
                f'Is real number \\({v1}\\) strictly greater than {bd}?',
                f'Does real parameter \\({v1}\\) exceed threshold {bd}?',
                f'Must \\({v1} \\gt {bd}\\) hold for the real number \\({v1}\\)?',
                f'Verify whether real input \\({v1}\\) sits strictly above {bd}.',
            ]
            s1s = [
                f'\\({v1}^2 \\gt {bd**2}\\)',
                f'Squaring \\({v1}\\) gives \\({v1}^2 \\gt {bd**2}\\).',
                f'Second power condition reads \\({v1}^2 \\gt {bd**2}\\).',
                f'Quadratic bound satisfies \\({v1}^2 \\gt {bd**2}\\).',
            ]
            s2s = [
                f'\\({v1}^3 \\gt {bd**3}\\)',
                f'Cubing \\({v1}\\) produces \\({v1}^3 \\gt {bd**3}\\).',
                f'Third power inequality states \\({v1}^3 \\gt {bd**3}\\).',
                f'Odd exponent constraint reads \\({v1}^3 \\gt {bd**3}\\).',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'هل العدد الحقيقي \\({v1}\\) أكبر تماماً من {bd}؟\n(١) \\({v1}^2 \\gt {bd**2}\\)\n(٢) \\({v1}^3 \\gt {bd**3}\\)'
            se = f'Statement (1) allows negative values \\({v1} \\lt -{bd}\\); Statement (2) cubic monotonicity forces \\({v1} \\gt {bd}\\).'
            sa = f'القوة الزوجية في (١) تحتمل السالب، بينما التكعيبية في (٢) تحفظ الإشارة وتفرض \\({v1} \\gt {bd}\\).'

        elif sub == 7:  # S2: Even prime vs odd integer algebraic form
            outcome = 'S2'
            c_even = 6 + 2 * (var_i % 6)
            qs = [
                f'If \\({v1}\\) is an integer greater than 1, is \\({v1}\\) an odd integer?',
                f'Given positive integer \\({v1} \\gt 1\\), must \\({v1}\\) have odd parity?',
                f'Is the integer \\({v1} \\ge 2\\) necessarily odd?',
                f'For an integer \\({v1} \\gt 1\\), does dividing \\({v1}\\) by 2 leave remainder 1?',
            ]
            s1s = [
                f'\\({v1}\\) is a prime integer.',
                f'Integer \\({v1}\\) has exactly two positive divisors.',
                f'\\({v1}\\) belongs to the set of prime numbers.',
                f'Only 1 and \\({v1}\\) divide \\({v1}\\) evenly.',
            ]
            s2s = [
                f'\\({v1} = {c_even}n + 1\\) for some integer \\(n\\).',
                f'There exists an integer \\(n\\) making \\({v1} = {c_even}n + 1\\).',
                f'Value \\({v1}\\) takes the exact algebraic form \\({c_even}n + 1\\) (integer \\(n\\)).',
                f'Dividing \\({v1}\\) by {c_even} leaves remainder 1.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\gt 1\\) صحيحاً موجباً، فهل \\({v1}\\) عدد فردي؟\n(١) \\({v1}\\) عدد أولي.\n(٢) \\({v1} = {c_even}n + 1\\) حيث \\(n\\) صحيح.'
            se = f'Statement (1) includes prime 2 (even) vs 3 (odd). Statement (2) adds 1 to even \\({c_even}n\\), forcing \\({v1}\\) strictly odd (Always Yes).'
            sa = f'العبارة (١) تشمل الأولي ٢ الزوجي، بينما العبارة (٢) تعطي عدداً فردياً دائماً.'

        elif sub == 8:  # S2: Fixed percentage discount recovery
            outcome = 'S2'
            disc = 20 + 5 * (var_i % 4)
            saved = 18 + var_i * 6 + (k % 3) * 3
            qs = [
                f'A server unit at {org_en} receives a single percentage discount. What was its original list price?',
                f'Determine the exact pre-discount sticker price of an enterprise appliance sold after one markdown.',
                f'Following one promotional markdown, what was the initial list price of the hardware rack?',
                f'Compute the original price before a single percentage reduction was applied.',
            ]
            s1s = [
                f'After the discount, the sale price falls below \\$900.',
                f'The final discounted invoice stays strictly under \\$900.',
                f'Customers pay less than \\$900 after the promotional cut.',
                f'Discounted checkout cost is capped strictly below \\$900.',
            ]
            s2s = [
                f'A {disc}% markdown lowers the price by exactly \\${saved}.',
                f'Applying the {disc}% discount cuts the list price by \\${saved}.',
                f'The {disc}% price reduction equals a dollar savings of \\${saved}.',
                f'Total rebate from the {disc}% cut amounts to exactly \\${saved}.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'خضع جهاز لخصم مئوي واحد لدى {org_ar}. ما سعره الأصلي قبل الخصم؟\n(١) السعر بعد الخصم أقل من ٩٠٠ دولار.\n(٢) خصم {disc}% يوفر {saved} دولاراً بالضبط.'
            se = f'Statement (1) gives only an upper bound. Statement (2) yields \\({disc}\\% \\cdot P = {saved}\\), determining original price uniquely.'
            sa = f'العبارة (١) تعطي متباينة فقط، بينما (٢) تحدد السعر الأصلي بقسمة {saved} على {disc}%.'

        elif sub == 9:  # BOTH: Ratio + item addition fixes system
            outcome = 'BOTH'
            tot_add = 10 + var_i * 3
            final_tot = tot_add + (n1 + n2) * 4
            qs = [
                f'A storage crate contains solely scanners and label printers. How many scanners are currently inside?',
                f'Find the current count of scanners in a bin stocking only scanners and printers.',
                f'Determine the exact number of scanners held in an inventory bin limited to scanners and printers.',
                f'How many scanners currently sit inside a supply crate holding exclusively scanners and printers?',
            ]
            s1s = [
                f'Currently the ratio of scanners to printers is \\({n1}:{n2}\\).',
                f'Scanners and printers stand in an initial ratio of \\({n1}\\) to \\({n2}\\).',
                f'Present inventory counts maintain exact proportion \\({n1}:{n2}\\).',
                f'The initial bin ratio of scanners over printers equals \\({n1}/{n2}\\).',
            ]
            s2s = [
                f'Adding {tot_add} extra scanners brings the total items inside to {final_tot}.',
                f'Placing {tot_add} additional scanners into the bin raises total hardware count to {final_tot}.',
                f'If {tot_add} more scanners were inserted, combined units would total {final_tot}.',
                f'After appending {tot_add} scanners, the crate would hold {final_tot} devices overall.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يحتوي صندوق على ماسحات وطابعات فقط. ما عدد الماسحات حالياً؟\n(١) النسبة الحالية بينهما \\({n1}:{n2}\\).\n(٢) إضافة {tot_add} ماسحات تجعل الإجمالي {final_tot}.'
            se = 'Statement (1) gives only a ratio without totals; (2) gives total count without ratio. Together two linear equations fix scanners uniquely.'
            sa = 'كل عبارة وحدها تعطي معادلة ناقصة، ودمجهما يحدد عدد الماسحات بشكل وحيد.'

        elif sub == 10:  # BOTH: Remainder mod 6
            outcome = 'BOTH'
            qs = [
                f'What is the remainder when positive integer \\({v1}\\) is divided by 6?',
                f'Evaluate \\({v1} \\bmod 6\\) for positive integer \\({v1}\\).',
                f'Determine the exact integer remainder upon dividing positive integer \\({v1}\\) by 6.',
                f'Find the unique remainder left when positive integer \\({v1}\\) is divided by 6.',
            ]
            s1s = [
                f'\\({v1}\\) is evenly divisible by 3.',
                f'3 is a factor of positive integer \\({v1}\\).',
                f'Dividing \\({v1}\\) by 3 leaves no remainder.',
                f'Integer \\({v1}\\) is a positive multiple of 3.',
            ]
            s2s = [
                f'\\({v1}\\) leaves remainder 1 upon division by 2.',
                f'Positive integer \\({v1}\\) is an odd number.',
                f'Dividing \\({v1}\\) by 2 gives an integer quotient with remainder 1.',
                f'Parity of integer \\({v1}\\) is strictly odd.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما باقي قسمة العدد الصحيح الموجب \\({v1}\\) على ٦؟\n(١) \\({v1}\\) يقبل القسمة على ٣.\n(٢) باقي قسمة \\({v1}\\) على ٢ هو ١.'
            se = 'Stmt (1) allows remainders 0 or 3 mod 6; (2) allows 1, 3, or 5 mod 6. Combined: odd multiples of 3 ALWAYS leave remainder 3 mod 6.'
            sa = 'المضاعف الفردي للعدد ٣ يترك باقياً وحيداً مقداره ٣ عند القسمة على ٦، لذا العبارتان معاً كافيتان.'

        elif sub == 11:  # BOTH: (x - y)(x + y) > 0 sign deduction
            outcome = 'BOTH'
            qs = [
                f'For real numbers \\({v1}\\) and \\({v2}\\), is \\({v1} + {v2} \\gt 0\\)?',
                f'Is the sum \\({v1} + {v2}\\) strictly positive for real values \\({v1}, {v2}\\)?',
                f'Must real quantities \\({v1}\\) and \\({v2}\\) satisfy \\({v1} + {v2} \\gt 0\\)?',
                f'Verify whether \\({v1} + {v2}\\) exceeds zero.',
            ]
            s1s = [
                f'\\({v1} \\gt {v2}\\)',
                f'Real value \\({v1}\\) strictly exceeds \\({v2}\\).',
                f'Difference \\({v1} - {v2}\\) is strictly positive.',
                f'Inequality \\({v1} - {v2} \\gt 0\\) holds.',
            ]
            s2s = [
                f'\\({v1}^2 \\gt {v2}^2\\)',
                f'Squared comparison satisfies \\({v1}^2 - {v2}^2 \\gt 0\\).',
                f'The square of \\({v1}\\) exceeds the square of \\({v2}\\).',
                f'Magnitude relation \\(|{v1}| \\gt |{v2}|\\) holds.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعددين الحقيقيين \\({v1}\\) و\\({v2}\\)، هل \\({v1} + {v2} \\gt 0\\)؟\n(١) \\({v1} \\gt {v2}\\)\n(٢) \\({v1}^2 \\gt {v2}^2\\)'
            se = f'Neither alone locks signs. Together \\(({v1}-{v2})({v1}+{v2}) \\gt 0\\) and \\({v1}-{v2} \\gt 0\\) strictly force \\({v1}+{v2} \\gt 0\\).'
            sa = f'دمج العبارتين يجعل \\({v1}-{v2}\\gt 0\\) و\\(({v1}-{v2})({v1}+{v2})\\gt 0\\) مما يثبت أن \\({v1}+{v2}\\gt 0\\).'

        elif sub == 12:  # BOTH: Weighted two-group average
            outcome = 'BOTH'
            m1, m2 = 72 + (var_i % 6), 86 + (k % 5)
            qs = [
                f'Operations and Finance report distinct mean scores at {org_en}. What is the combined mean across both departments?',
                f'Determine the overall weighted average audit score pooling Operations and Finance.',
                f'Find the pooled arithmetic average score combining Operations and Finance staff.',
                f'What single combined average rating represents all employees in Operations and Finance?',
            ]
            s1s = [
                f'Operations averages {m1} and Finance averages {m2}.',
                f'Subgroup means stand at {m1} for Operations and {m2} for Finance.',
                f'Mean scores are {m1} in Operations and {m2} in Finance.',
                f'Operations scored a mean of {m1}, whereas Finance averaged {m2}.',
            ]
            s2s = [
                f'Operations employs twice as many staff members as Finance.',
                f'Headcount in Operations equals 2 times headcount in Finance.',
                f'The staffing ratio of Operations to Finance is strictly \\(2:1\\).',
                f'Two-thirds of the combined group works in Operations.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما المتوسط المجمع لقسمي العمليات والمالية لدى {org_ar}؟\n(١) متوسط العمليات {m1} والمالية {m2}.\n(٢) عدد موظفي العمليات ضعف موظفي المالية.'
            se = f'Combined mean depends on both group averages AND relative weights; together \\(\\frac{{2({m1}) + 1({m2})}}{{3}}\\) evaluates uniquely.'
            sa = 'حساب المتوسط الموزون يحتاج المتوسطات الفردية وأوزانها النسبية، وهو ما يتوفر عند دمج العبارتين.'

        elif sub == 13:  # EACH: Parity deduction equivalence
            outcome = 'EACH'
            odd1 = 2 * n1 - 1
            odd2 = 2 * n2 + 1
            qs = [
                f'If integer \\({v1} \\gt {var_i + 3}\\), is \\({v1}\\) an odd integer?',
                f'For an integer \\({v1}\\) exceeding {var_i + 3}, does \\({v1}\\) leave remainder 1 upon division by 2?',
                f'Must integer \\({v1} \\gt {var_i + 3}\\) be odd?',
                f'Verify whether integer \\({v1} \\ge {var_i + 4}\\) is odd or even.',
            ]
            s1s = [
                f'\\({v1} + {odd1}\\) is an even integer.',
                f'Adding {odd1} to \\({v1}\\) produces an even sum.',
                f'The shifted integer \\({v1} + {odd1}\\) is divisible by 2.',
                f'Sum \\({v1} + {odd1}\\) has even parity.',
            ]
            s2s = [
                f'\\({odd2}{v1}\\) is an odd integer.',
                f'Multiplying \\({v1}\\) by {odd2} gives an odd product.',
                f'Integer product \\({odd2}{v1}\\) is not divisible by 2.',
                f'Scaling \\({v1}\\) by {odd2} preserves odd parity.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\gt {var_i + 3}\\) عدداً صحيحاً، فهل \\({v1}\\) فردي؟\n(١) \\({v1}+{odd1}\\) زوجي.\n(٢) \\({odd2}{v1}\\) فردي.'
            se = f'(1) Odd + {odd1} = Even forces \\({v1}\\) odd. (2) Odd multiple of \\({v1}\\) is odd iff \\({v1}\\) is odd. Each alone suffices.'
            sa = 'كل من العبارتين (١) و(٢) بمفردها تثبت أن المتغير فردي يقيناً.'

        elif sub == 14:  # EACH: Reciprocal / cubic monotonic order
            outcome = 'EACH'
            qs = [
                f'If \\({v1}\\) and \\({v2}\\) are strictly positive real numbers, is \\({v1} \\gt {v2}\\)?',
                f'Given positive reals \\({v1} \\gt 0\\) and \\({v2} \\gt 0\\), must \\({v1}\\) exceed \\({v2}\\)?',
                f'Compare positive real quantities \\({v1}\\) and \\({v2}\\): is \\({v1} \\gt {v2}\\)?',
                f'For positive scalars \\({v1}\\) and \\({v2}\\), does \\({v1} \\gt {v2}\\) hold?',
            ]
            s1s = [
                f'\\(\\frac{{1}}{{{v1}}} \\lt \\frac{{1}}{{{v2}}}\\)',
                f'The reciprocal of \\({v1}\\) is strictly less than the reciprocal of \\({v2}\\).',
                f'Unit fraction inequality reads \\({v1}^{{-1}} \\lt {v2}^{{-1}}\\).',
                f'Inverting reverses comparison: \\(\\frac{{1}}{{{v1}}} \\lt \\frac{{1}}{{{v2}}}\\).',
            ]
            s2s = [
                f'\\({v1}^3 \\gt {v2}^3\\)',
                f'Cubing preserves comparison: \\({v1}^3 - {v2}^3 \\gt 0\\).',
                f'The cube of \\({v1}\\) strictly exceeds the cube of \\({v2}\\).',
                f'Third-power inequality gives \\({v1}^3 \\gt {v2}^3\\).',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) و\\({v2}\\) عددين حقيقيين موجبين، هل \\({v1} \\gt {v2}\\)؟\n(١) \\(\\frac{{1}}{{{v1}}} \\lt \\frac{{1}}{{{v2}}}\\)\n(٢) \\({v1}^3 \\gt {v2}^3\\)'
            se = 'For positive numbers, smaller reciprocal forces larger number in (1), and odd cubes preserve order in (2). Each alone suffices.'
            sa = f'للأعداد الموجبة كل من مقلوب الكسر في (١) والتكعيب في (٢) يثبت \\({v1} \\gt {v2}\\) بمفرده.'

        elif sub == 15:  # EACH: Equivalent linear sum
            outcome = 'EACH'
            sum_t = 14 + var_i * 4 + (k % 3) * 2
            qs = [
                f'What is the exact value of \\({v1} + {v2}\\)?',
                f'Determine the combined sum \\({v1} + {v2}\\) uniquely.',
                f'Evaluate the numerical sum \\({v1} + {v2}\\) of real parameters \\({v1}\\) and \\({v2}\\).',
                f'Compute \\({v1} + {v2}\\) from the linear constraints.',
            ]
            s1s = [
                f'\\(2{v1} + 2{v2} = {2 * sum_t}\\)',
                f'Doubling both terms produces \\(2{v1} + 2{v2} = {2 * sum_t}\\).',
                f'Scaled equation gives \\(2({v1} + {v2}) = {2 * sum_t}\\).',
                f'Twice the sum equals {2 * sum_t}.',
            ]
            s2s = [
                f'\\(\\frac{{{v1} + {v2}}}{{2}} = {sum_t // 2}\\)',
                f'The arithmetic mean of \\({v1}\\) and \\({v2}\\) is {sum_t // 2}.',
                f'Half of the sum fulfills \\(({v1} + {v2}) / 2 = {sum_t // 2}\\).',
                f'Mean relation fixes \\(\\frac{{{v1} + {v2}}}{{2}} = {sum_t // 2}\\).',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما قيمة \\({v1} + {v2}\\)؟\n(١) \\(2{v1} + 2{v2} = {2 * sum_t}\\)\n(٢) \\(\\frac{{{v1} + {v2}}}{{2}} = {sum_t // 2}\\)'
            se = f'Statement (1) divides by 2 to give {sum_t}; Statement (2) multiplies by 2 to give {sum_t}. Each statement alone fixes \\({v1} + {v2}\\).'
            sa = f'كل عبارة وحدها تعطي المجموع {sum_t} مباشرة بالقسمة أو الضرب في ٢.'

        elif sub == 16:  # EACH: Evenness from square vs odd linear expression
            outcome = 'EACH'
            qs = [
                f'Given positive integer \\({v1}\\), is \\({v1}\\) divisible by 2?',
                f'Must positive integer \\({v1}\\) be an even number?',
                f'Determine whether positive integer \\({v1}\\) leaves remainder 0 mod 2.',
                f'For positive integer \\({v1}\\), is 2 a factor of \\({v1}\\)?',
            ]
            s1s = [
                f'\\({v1}^2\\) is an even integer.',
                f'The square \\({v1}^2\\) is divisible by 2.',
                f'Integer \\({v1}^2\\) has even parity.',
                f'2 divides \\({v1}^2\\) with zero remainder.',
            ]
            s2s = [
                f'\\(3{v1} + 5\\) is an odd integer.',
                f'Expression \\(3{v1} + 5\\) evaluates to an odd integer.',
                f'The linear combination \\(3{v1} + 5\\) is not divisible by 2.',
                f'Parity of \\(3{v1} + 5\\) is strictly odd.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعدد الصحيح الموجب \\({v1}\\)، هل \\({v1}\\) زوجي؟\n(١) \\({v1}^2\\) عدد زوجي.\n(٢) \\(3{v1}+5\\) عدد فردي.'
            se = '(1) An integer square is even iff the integer is even. (2) Subtracting odd 5 from odd makes 3*even, forcing even. Each alone suffices.'
            sa = 'العبارة (١) تفرض زوجية العدد، والعبارة (٢) تجعل 3 أمثال العدد زوجياً، فكل منهما كافية وحدها.'

        elif sub == 17:  # NEITHER: Multi-prime open interval
            outcome = 'NEITHER'
            p_ranges = [(10, 14), (16, 20), (22, 30), (40, 48), (58, 62), (70, 74), (100, 108), (12, 18)]
            p_lo, p_hi = p_ranges[var_i % 8]
            qs = [
                f'What is the exact numerical value of the prime integer \\({v1}\\)?',
                f'Identify the unique prime number equal to \\({v1}\\).',
                f'Determine which single prime integer \\({v1}\\) represents.',
                f'Find the unique prime \\({v1}\\) pinned down by the constraints.',
            ]
            s1s = [
                f'\\({p_lo} \\lt {v1} \\lt {p_hi}\\)',
                f'Prime \\({v1}\\) lies strictly between {p_lo} and {p_hi}.',
                f'Open interval bounds state \\({p_lo} \\lt {v1} \\lt {p_hi}\\).',
                f'\\({v1}\\) exceeds {p_lo} while remaining less than {p_hi}.',
            ]
            s2s = [
                f'\\({v1}\\) is an odd integer.',
                f'Integer \\({v1}\\) is not divisible by 2.',
                f'Remainder when dividing \\({v1}\\) by 2 equals 1.',
                f'\\({v1}\\) belongs strictly to the odd integers.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما قيمة العدد الأولي \\({v1}\\)؟\n(١) \\({p_lo} \\lt {v1} \\lt {p_hi}\\)\n(٢) \\({v1}\\) عدد فردي.'
            se = f'At least two distinct odd primes lie strictly between \\({p_lo}\\) and \\({p_hi}\\), leaving \\({v1}\\) non-unique even when combined.'
            sa = 'حتى بعد الجمع يظل أكثر من عدد أولي فردي داخل الفترة، لذا المعطيات غير كافية.'

        elif sub == 18:  # NEITHER: x^y = 1 with even prime y=2
            outcome = 'NEITHER'
            qs = [
                f'If \\({v1}\\) and \\({v2}\\) are integers, what is the unique value of \\({v1}\\)?',
                f'Find the exact integer value of base \\({v1}\\) given integers \\({v1}, {v2}\\).',
                f'Can integer \\({v1}\\) be uniquely identified when paired with integer \\({v2}\\)?',
                f'Compute integer \\({v1}\\) from the exponential facts below.',
            ]
            s1s = [
                f'\\({v1}^{{{v2}}} = 1\\)',
                f'Raising \\({v1}\\) to the power \\({v2}\\) evaluates to 1.',
                f'Power identity \\({v1}^{{{v2}}} = 1\\) holds.',
                f'Base \\({v1}\\) and exponent \\({v2}\\) satisfy \\({v1}^{{{v2}}} = 1\\).',
            ]
            s2s = [
                f'\\({v2}\\) is a prime number less than 10.',
                f'Exponent \\({v2}\\) is a single-digit prime integer.',
                f'\\({v2} \\in \\{{2, 3, 5, 7\\}}\\).',
                f'Integer \\({v2}\\) is prime and strictly under 10.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}, {v2}\\) عددين صحيحين، فما قيمة \\({v1}\\)؟\n(١) \\({v1}^{{{v2}}} = 1\\)\n(٢) \\({v2}\\) عدد أولي أصغر من ١٠.'
            se = f'Prime \\({v2} = 2\\) permits both \\({v1} = 1\\) and \\({v1} = -1\\) satisfying \\({v1}^2 = 1\\), so combined statements remain insufficient.'
            sa = 'العدد الأولي ٢ زوجي، لذا يحقق كل من ١ و-١ المعادلة عندما يساوي الأس ٢، فتبقى غير كافية.'

        elif sub == 19:  # NEITHER: x/y > 0 with x^2 y > 0 and x + y > c
            outcome = 'NEITHER'
            c_min = (var_i % 3) + 1
            qs = [
                f'If \\({v1}{v2} \\neq 0\\), is \\(\\frac{{{v1}}}{{{v2}}} \\gt 0\\)?',
                f'Given nonzero real numbers \\({v1}\\) and \\({v2}\\), do they share the same algebraic sign?',
                f'For nonzero reals \\({v1}\\) and \\({v2}\\), must quotient \\(\\frac{{{v1}}}{{{v2}}}\\) be positive?',
                f'Assuming \\({v1} \\neq 0\\) and \\({v2} \\neq 0\\), is \\(\\frac{{{v1}}}{{{v2}}} \\gt 0\\) always true?',
            ]
            s1s = [
                f'\\({v1}^2 {v2} \\gt 0\\)',
                f'Product \\({v1}^2 {v2}\\) is strictly positive.',
                f'Inequality \\({v1}^2 {v2} \\gt 0\\) holds.',
                f'The term \\({v1}^2 {v2}\\) exceeds zero.',
            ]
            s2s = [
                f'\\({v1} + {v2} \\gt {c_min}\\)',
                f'Sum \\({v1} + {v2}\\) strictly exceeds {c_min}.',
                f'Adding \\({v1}\\) and \\({v2}\\) yields a result above {c_min}.',
                f'Constraint \\({v1} + {v2} \\gt {c_min}\\) applies.',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}{v2} \\neq 0\\)، هل \\(\\frac{{{v1}}}{{{v2}}} \\gt 0\\)؟\n(١) \\({v1}^2{v2} \\gt 0\\)\n(٢) \\({v1}+{v2} \\gt {c_min}\\)'
            se = f'(1) forces \\({v2} \\gt 0\\) only; adding (2) still permits \\(({v1}, {v2}) = (-1, 10)\\) (negative quotient) vs \\((5, 10)\\) (positive quotient).'
            sa = 'تثبت (١) إيجابية المقام فقط، وحتى مع (٢) يمكن أن يكون البسط موجباً أو سالباً.'

        else:  # NEITHER: Multiplying inequality by unknown variable >= 0 zero-trap
            outcome = 'NEITHER'
            d_gap = 1 + var_i
            qs = [
                f'For real numbers \\({v1}, {v2}, z\\), is \\({v1}z \\gt {v2}z\\)?',
                f'Does scaling inequality check \\({v1}z \\gt {v2}z\\) hold for real \\({v1}, {v2}, z\\)?',
                f'Is \\({v1}z\\) strictly greater than \\({v2}z\\) for real scalars \\({v1}, {v2}, z\\)?',
                f'Verify whether \\({v1}z \\gt {v2}z\\) must be true across real \\({v1}, {v2}, z\\).',
            ]
            s1s = [
                f'\\({v1} - {v2} \\gt {d_gap}\\)',
                f'Difference \\({v1} - {v2}\\) exceeds {d_gap}.',
                f'Value \\({v1}\\) lies more than {d_gap} units above \\({v2}\\).',
                f'Inequality \\({v1} - {v2} \\gt {d_gap}\\) holds.',
            ]
            s2s = [
                f'\\(z \\ge 0\\)',
                f'Scalar \\(z\\) is non-negative.',
                f'Variable \\(z\\) satisfies \\(z \\ge 0\\).',
                f'Multiplier \\(z\\) cannot be negative (\\(z \\ge 0\\)).',
            ]
            qe = wrap_ds_frame(var_i + sub * 2, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للأعداد الحقيقية \\({v1}, {v2}, z\\)، هل \\({v1}z \\gt {v2}z\\)؟\n(١) \\({v1} - {v2} \\gt {d_gap}\\)\n(٢) \\(z \\ge 0\\)'
            se = 'Even together, \\(z = 0\\) produces equality \\(0 \\gt 0\\) (No), whereas \\(z = 1\\) produces True (Yes); boundary 0 defeats sufficiency.'
            sa = 'عند الجمع يظل \\(z = 0\\) ممكناً مما يعطي المساواة لا التباين التام، لذا فالمعطيات غير كافية.'

        ch, cha = _ds_choices(outcome, k, t_idx)
        item = make_item(start_idx + k, 'gmat-data-sufficiency', (k % 5) + 1, diff, True, qe, qa, ch, cha, t_idx, se, sa,
                         ['Test Statement (1) completely independently before peeking at Statement (2).', 'Check negative integers, zero, and fractions unless explicitly excluded.', 'On Yes/No DS, verify whether BOTH Yes and No cases can arise simultaneously.'],
                         ['اختبر العبارة (١) بمعزل تام عن العبارة (٢).', 'افحص الأعداد السالبة والصفر والكسور ما لم تُستبعد صراحة.', 'في أسئلة نعم/لا تحقق من إمكانية تحقق الحالتين معاً.'],
                         None, None)
        tracker.add(item)
        items.append(item)
    return items


def build_di_table_graph_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    # ALL 165 items carry unique figures across 5 visual modalities (zero duplicate figSig & 36+ wording variants/family!)
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 5
        var_i = k // 5
        cert = None

        if fam == 0:
            # Two-way table weighted profit ($M) on 100M total revenue across rotating TABLE_REGIONS
            rows_lbl, corner_lbl, tbl_cap = TABLE_REGIONS[var_i % len(TABLE_REGIONS)]
            r_a, r_b, r_c = rows_lbl
            u1 = 15 + (k % 6) * 5
            u2 = 25 + ((k // 6) % 6) * 5
            u3 = 100 - u1 - u2
            m1 = 18 + (var_i % 6) * 2
            m2 = 22 + ((var_i + 1) % 5) * 2
            m3 = 14 + ((var_i + 2) % 7) * 2
            w_num = u1 * m1 + u2 * m2 + u3 * m3
            r_ans = sp.Rational(w_num, 100)
            fig = {
                'type': 'two_way_table',
                'corner': corner_lbl,
                'rows': rows_lbl,
                'cols': ['Revenue ($M)', 'Profit Margin (%)'],
                'data': [[str(u1), str(m1)], [str(u2), str(m2)], [str(u3), str(m3)]],
                'caption': f'{org_en} {tbl_cap}',
            }
            ans_s = f'\\({float(r_ans):.2f}\\)' if w_num % 100 != 0 else f'\\({w_num // 100}\\)'
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            dists = []
            for off in (-45, 45, 90):
                v = sp.Rational(w_num + off, 100)
                s_v = f'\\({float(v):.2f}\\)' if (w_num + off) % 100 != 0 else f'\\({(w_num + off) // 100}\\)'
                dists.append((s_v, s_v))
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'total company revenue stands at \\$100M across {r_a}, {r_b}, and {r_c} in {poss(org_en)} {tbl_cap.lower()}',
                f'table cells list revenue shares and operating profit margins for {r_a}, {r_b}, and {r_c} totaling \\$100M',
                f'three segments ({r_a}, {r_b}, {r_c}) contribute \\${u1}M, \\${u2}M, and \\${u3}M under respective margins {m1}%, {m2}%, and {m3}%',
                f'the regional table tracks {u1}, {u2}, and {u3} million dollars across {r_a}, {r_b}, and {r_c}',
                f'combined turnover equals \\$100M distributed across {corner_lbl.lower()} tiers {r_a}, {r_b}, and {r_c}',
                f'financial ledger breaks \\$100M revenue into {r_a}, {r_b}, and {r_c} profit margins',
            ]
            asks = [
                f'aggregate profit in millions of dollars summed across all three {corner_lbl.lower()} entries',
                f'total operating earnings ($M) computed by multiplying each revenue by its margin',
                f'combined corporate profit ($M) from the weighted breakdown',
                f'overall net profit in \\$M across {r_a}, {r_b}, and {r_c}',
                f'exact dollar profit (millions) produced by all three segments',
                f'weighted profit contribution in millions of dollars',
            ]
            qe = wrap_qr_frame(var_i * 3, org_en, conds[var_i % 6], asks[(var_i // 6) % 6])
            qa = f'استناداً إلى جدول {org_ar} بإجمالي إيرادات ١٠٠ مليون دولار، ما إجمالي الربح الموزون بالمليون دولار؟'
            se = f'Compute \\(\\frac{{{u1}({m1}) + {u2}({m2}) + {u3}({m3})}}{{100}} = {ans_s[2:-2]}\\).'
            sa = f'نضرب إيراد كل منطقة في هامشها ثم نقسم على ١٠٠ فينتج {ans_s}.'

        elif fam == 1:
            # Bar chart percent increase between first and fourth bars across rotating BAR_PERIODS
            b_labels, x_lbl, y_lbl, chart_t = BAR_PERIODS[var_i % len(BAR_PERIODS)]
            lbl1, lbl2, lbl3, lbl4 = b_labels
            q1 = 40 + (var_i % 12) * 5
            gain = 6 + (k % 11) * 3
            q2 = q1 + max(2, gain // 3)
            q3 = q1 + max(4, (2 * gain) // 3)
            q4 = q1 + gain
            r_pct = sp.Rational(gain * 100, q1)
            ans_s = fmt_frac(r_pct)
            dists = distinct_frac_distractors(r_pct.p, r_pct.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_pct.p}, {r_pct.q})'
            fig = {
                'type': 'bars',
                'title': f'{org_en} {chart_t}',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [
                    {'label': lbl1, 'value': q1},
                    {'label': lbl2, 'value': q2},
                    {'label': lbl3, 'value': q3},
                    {'label': lbl4, 'value': q4, 'highlight': True},
                ],
            }
            conds = [
                f'the bar chart tracks {y_lbl.lower()} rising from {q1} at {lbl1} up to {q4} at {lbl4}',
                f'{chart_t.lower()} bars move from {lbl1} ({q1}) across {lbl2} and {lbl3} to {lbl4} ({q4})',
                f'comparing initial bar {lbl1} against highlighted final bar {lbl4} in the {x_lbl.lower()} graph',
                f'measured {y_lbl.lower()} expands from {lbl1} to {lbl4} across four consecutive {x_lbl.lower()} bars',
                f'bar heights plot {q1}, {q2}, {q3}, and {q4} over {lbl1} through {lbl4}',
                f'throughput rises steadily from {lbl1} baseline {q1} to {lbl4} peak {q4}',
            ]
            asks = [
                f'exact percentage growth (no % sign) from {lbl1} to {lbl4}',
                f'fractional or integer percent by which {lbl4} exceeds {lbl1}',
                f'relative percentage increase between {lbl1} and {lbl4} (omit % symbol)',
                f'percent expansion from {lbl1} to {lbl4} written without %',
                f'net percent rise separating {lbl4} from {lbl1}',
                f'exact percentage change over the full span {lbl1} to {lbl4}',
            ]
            qe = wrap_qr_frame(var_i * 3 + 1, org_en, conds[var_i % 6], asks[(var_i // 6) % 6])
            qa = f'استناداً إلى مخطط {org_ar}، ما النسبة المئوية لزيادة {lbl4} ({q4}) عن {lbl1} ({q1})؟'
            se = f'Percent increase \\(= \\frac{{{q4} - {q1}}}{{{q1}}} \\times 100 = \\frac{{{gain*100}}}{{{q1}}} = {ans_s[2:-2]}\\).'
            sa = f'الزيادة {gain} على الأساس {q1} تعطي نسبة {ans_s}.'

        elif fam == 2:
            # Scatterplot residual across rotating SCATTER_METRICS
            x_lbl, y_lbl, scat_t = SCATTER_METRICS[var_i % len(SCATTER_METRICS)]
            m_sl = 2 + (var_i % 4)
            b_it = 10 + ((k * 3) % 15)
            x_t = 12 + (var_i % 7) * 2
            y_pred = m_sl * x_t + b_it
            delta = (3 + (k % 6)) * (-1 if var_i % 2 else 1)
            y_obs = y_pred + delta
            ans_s = f'\\({delta}\\)'
            dists = distinct_int_distractors(delta, [-2 * delta if delta != 0 else -4, -3, 4], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {delta}'
            fig = {
                'type': 'scatter',
                'title': f'{org_en} {scat_t}',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'points': [
                    {'x': 4, 'y': 4 * m_sl + b_it + 1},
                    {'x': 8, 'y': 8 * m_sl + b_it - 2},
                    {'x': x_t, 'y': y_obs},
                    {'x': x_t + 6, 'y': (x_t + 6) * m_sl + b_it + 2},
                ],
                'line': {'m': m_sl, 'b': b_it, 'color': 'var(--fig-amber)', 'label': f'y = {m_sl}x + {b_it}'},
            }
            conds = [
                f'scatter regression line \\(\\hat{{y}} = {m_sl}x + {b_it}\\) predicts {y_lbl.lower()} from {x_lbl.lower()}, while observed reading at \\(x = {x_t}\\) is \\(y = {y_obs}\\)',
                f'trend line \\(\\hat{{y}} = {m_sl}x + {b_it}\\) fits the {scat_t.lower()} plot containing observed coordinate \\(({x_t}, {y_obs})\\)',
                f'observed point \\(({x_t}, {y_obs})\\) deviates vertically from regression fit \\(\\hat{{y}} = {m_sl}x + {b_it}\\)',
                f'fitted model \\(\\hat{{y}} = {m_sl}x + {b_it}\\) compares against observed observation \\(y = {y_obs}\\) at \\(x = {x_t}\\)',
                f'under the best-fit trend \\(\\hat{{y}} = {m_sl}x + {b_it}\\), the trial at \\(x = {x_t}\\) records actual {y_lbl.lower()} \\({y_obs}\\)',
                f'actual measurement \\(y = {y_obs}\\) occurs at \\(x = {x_t}\\) alongside linear regression \\(\\hat{{y}} = {m_sl}x + {b_it}\\)',
            ]
            asks = [
                f'signed vertical residual (Actual minus Predicted) at \\(x = {x_t}\\)',
                f'exact prediction error \\(y - \\hat{{y}}\\) when \\(x = {x_t}\\)',
                f'vertical gap separating observed {y_obs} from line value at \\(x = {x_t}\\)',
                f'regression residual (Observed minus Expected) for the \\(x = {x_t}\\) point',
                f'difference between actual {y_obs} and fitted prediction at \\(x = {x_t}\\)',
                f'vertical residual corresponding to \\(x = {x_t}\\)',
            ]
            qe = wrap_qr_frame(var_i * 3 + 2, org_en, conds[var_i % 6], asks[(var_i // 6) % 6])
            qa = f'في شكل الانتشار بمعادلة خط الاتجاه \\(\\hat{{y}} = {m_sl}x + {b_it}\\)، احسب الباقي العمودي عند \\(x = {x_t}\\) إذا كانت القيمة الفعلية {y_obs}.'
            se = f'Predicted \\(\\hat{{y}} = {m_sl}({x_t}) + {b_it} = {y_pred}\\). Residual \\(= {y_obs} - {y_pred} = {delta}\\).'
            sa = f'القيمة المتوقعة {y_pred}، والباقي يساوي الفعلي ناقص المتوقع أي {delta}.'

        elif fam == 3:
            # Histogram target-tail percentage across rotating HIST_METRICS
            metric_lbl, hist_t, bin_lbls, cut_lbl = HIST_METRICS[var_i % len(HIST_METRICS)]
            c1 = 4 + (var_i % 7)
            c2 = 9 + ((var_i + 2) % 8)
            c3 = 12 + ((var_i // 5) % 7)
            c4 = 50 - c1 - c2 - c3
            ask_upper = (var_i % 2 == 0)
            num_h = (c3 + c4) if ask_upper else (c1 + c2)
            pct = num_h * 2
            ans_s = f'\\({pct}\\)'
            dists = distinct_int_distractors(pct, [-6, 6, 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {pct}'
            fig = {
                'type': 'histogram',
                'title': f'{org_en} {hist_t} (N = 50)',
                'bins': [
                    {'label': bin_lbls[0], 'count': c1},
                    {'label': bin_lbls[1], 'count': c2},
                    {'label': bin_lbls[2], 'count': c3},
                    {'label': bin_lbls[3], 'count': c4},
                ],
            }
            cond_e = f'at least {cut_lbl}' if ask_upper else f'strictly below {cut_lbl}'
            cond_a = '٣٠ فأكثر' if ask_upper else 'أقل من ٣٠'
            conds = [
                f'histogram bars group 50 observations of {metric_lbl.lower()} into four intervals of width 10',
                f'fifty sampled records partition across bins 10-19, 20-29, 30-39, and 40-49 for {hist_t.lower()}',
                f'the frequency distribution summarizes 50 measurements by {metric_lbl.lower()}',
                f'bin frequencies {c1}, {c2}, {c3}, and {c4} sum to 50 total entries in {poss(org_en)} {hist_t.lower()}',
                f'four equal-width frequency bins cover all 50 observations of {metric_lbl.lower()}',
                f'a 50-sample empirical histogram displays counts across 10-19, 20-29, 30-39, and 40-49',
            ]
            asks = [
                f'percentage of all 50 readings measuring {cond_e} (omit % sign)',
                f'percent share (written without %) recording {cond_e}',
                f'proportion out of 100 falling in bins {cond_e}',
                f'exact percentage (integer only) meeting {cond_e}',
                f'percent of observations whose value is {cond_e}',
                f'numeric percentage (drop %) matching {cond_e}',
            ]
            qe = wrap_qr_frame(var_i * 3 + 3, org_en, conds[var_i % 6], asks[(var_i // 6) % 6])
            qa = f'يوضح المدرج التكراري ٥٠ قراءة لدى {org_ar}. ما النسبة المئوية للقراءات التي سجلت {cond_a}؟'
            se = f'Count qualifying bars: \\({num_h} / 50 = {pct}\\%\\).'
            sa = f'عدد العناصر المحققة للشرط {num_h} من ٥٠، أي {pct}%.'

        else:
            # Box plot IQR or full range across rotating BOX_SCHEMAS
            box_title, box_lbl, unit_desc = BOX_SCHEMAS[var_i % len(BOX_SCHEMAS)]
            b_min = 4 + (var_i % 6)
            q1 = b_min + 6 + (k % 5)
            med = q1 + 6 + (var_i % 4)
            q3 = med + 7 + (k % 6)
            b_max = q3 + 8 + (var_i % 5)
            ask_iqr = (var_i % 2 == 0)
            ans = (q3 - q1) if ask_iqr else (b_max - b_min)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, (b_max - b_min) - ans if ask_iqr else (q3 - q1) - ans], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            fig = {
                'type': 'boxplot',
                'title': f'{org_en} {box_title}',
                'boxes': [{'label': box_lbl, 'min': b_min, 'q1': q1, 'med': med, 'q3': q3, 'max': b_max}],
            }
            metric_e = 'interquartile range (IQR = Q3 - Q1)' if ask_iqr else 'full statistical range (Max - Min)'
            metric_a = 'المدى الربيعي (IQR)' if ask_iqr else 'المدى الكلي (الأكبر - الأصغر)'
            conds = [
                f'a five-number summary box plot displays {unit_desc} for {box_lbl}',
                f'the whisker-and-box diagram marks minimum {b_min}, quartiles {q1} and {q3}, median {med}, and max {b_max}',
                f'spread statistics for {box_lbl} {unit_desc} appear across the plotted box plot',
                f'five key percentiles summarize {poss(org_en)} {box_title.lower()} distribution',
                f'box plot endpoints span from {b_min} up to {b_max} with middle box [{q1}, {q3}]',
                f'distribution summary plots quartiles and extremes of {unit_desc}',
            ]
            asks = [
                f'exact {metric_e}',
                f'spread width measured by the {metric_e}',
                f'numerical distance defining the {metric_e}',
                f'difference equal to the {metric_e}',
                f'value of the {metric_e} shown on the box plot',
                f'dispersion metric corresponding to the {metric_e}',
            ]
            qe = wrap_qr_frame(var_i * 3 + 4, org_en, conds[var_i % 6], asks[(var_i // 6) % 6])
            qa = f'من المخطط الصندوقي أعلاه لـ {org_ar}، احسب {metric_a}.'
            se = f'Read endpoints from the box plot: \\({q3 if ask_iqr else b_max} - {q1 if ask_iqr else b_min} = {ans}\\).'
            sa = f'بطرح القيمتين المقابلتين من المخطط الصندوقي ينتج {ans}.'

        item = make_item(start_idx + k, 'gmat-table-graphics-di', fam + 1, diff, True, qe, qa, ch, cha, t_idx, se, sa,
                         ['Extract exact numerical values directly from the figure or table cells.', 'Check denominator scope (row total vs grand total) carefully.', 'Verify with the on-screen calculator rules for Data Insights.'],
                         ['استخرج القيم الدقيقة مباشرة من الجدول أو الرسم البياني.', 'تحقق من المقام المطلوب (إجمالي الصف أم الإجمالي الكلي).', 'راجع النتائج بالتقدير الذهني السريع مع الحاسبة.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def distinct_pair_distractors(lbl1: str, x: int, lbl2: str, y: int, cand_pairs: list[tuple[int, int]]) -> list[tuple[str, str]]:
    seen = {(x, y)}
    out = []
    fallback = [(y, x), (x + 1, max(1, y - 1)), (max(1, x - 1), y + 1), (x + 2, max(1, y - 2)), (max(1, x - 2), y + 2), (x + 3, max(1, y - 3)), (x + 1, y + 1)]
    for cx, cy in cand_pairs + fallback:
        if (cx, cy) not in seen:
            seen.add((cx, cy))
            s = f'\\({lbl1} = {cx},\\; {lbl2} = {cy}\\)'
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def build_tpa_msr_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    # 11 rich Two-Part Analysis & Multi-Source Reasoning archetypes (~15 each with rotating schemas & 4x4 framing)
    roles_pairs = [
        ('Senior Architects', 'Analysts'), ('Lead Engineers', 'Technicians'),
        ('Project Managers', 'Associates'), ('Tax Consultants', 'Auditors'),
        ('Principal Scientists', 'Lab Assistants'), ('Operations Leads', 'Coordinators'),
        ('Strategy Directors', 'Research Fellows'), ('Portfolio Managers', 'Quants'),
    ]
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        sub = k % 11
        var_i = k // 11
        r_hi_lbl, r_lo_lbl = roles_pairs[var_i % len(roles_pairs)]
        p_a, p_b = PLAN_PAIRS[var_i % len(PLAN_PAIRS)]
        fig = None
        cert = None

        if sub == 0:
            # Two-part staffing hours (X, Y)
            tot_h = 8 + (var_i % 6)
            x_v = 3 + (k % 5)
            if x_v >= tot_h:
                x_v = tot_h - 2
            y_v = tot_h - x_v
            if x_v == y_v:
                x_v += 1
                y_v -= 1
            r_x = 120 + 10 * (var_i % 5)
            r_y = 70 + 10 * (k % 4)
            budget = r_x * x_v + r_y * y_v
            ans_en = f'\\(X = {x_v},\\; Y = {y_v}\\)'
            dists = distinct_pair_distractors('X', x_v, 'Y', y_v, [(y_v, x_v), (x_v + 1, max(1, y_v - 1)), (max(1, x_v - 1), y_v + 1), (x_v + 2, max(1, y_v - 2))])
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            conds = [
                f'\\(X\\) hours for {r_hi_lbl} at \\${r_x}/hr and \\(Y\\) hours for {r_lo_lbl} at \\${r_y}/hr total {tot_h} billed hours and \\${budget:,}',
                f'staffing allocates \\(X\\) {r_hi_lbl} hours (\\${r_x}/hr) plus \\(Y\\) {r_lo_lbl} hours (\\${r_y}/hr), summing to {tot_h} hr and \\${budget:,}',
                f'combined billing of \\${budget:,} across {tot_h} total hours splits between {r_hi_lbl} (\\(X\\) hr at \\${r_x}) and {r_lo_lbl} (\\(Y\\) hr at \\${r_y})',
                f'two-tier labor mix pairs \\(X\\) hrs of {r_hi_lbl} (\\${r_x}/hr) with \\(Y\\) hrs of {r_lo_lbl} (\\${r_y}/hr) for {tot_h} hrs costing \\${budget:,}',
            ]
            asks = [
                f'ordered integer hour pair \\((X, Y)\\)',
                f'two-part allocation \\((X, Y)\\) meeting both constraints',
                f'valid solution pair \\(X\\) and \\(Y\\)',
                f'pair \\((X, Y)\\) balancing hours and cost',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'تخصص {org_ar} عدد \\(X\\) ساعة بسعر {r_x} دولاراً و\\(Y\\) ساعة بسعر {r_y} دولاراً بمجموع {tot_h} ساعات وتكلفة {budget:,} دولاراً. اختر الزوج \\((X, Y)\\).'
            se = f'Substitute \\(Y = {tot_h} - X\\) into \\({r_x}X + {r_y}({tot_h} - X) = {budget:,}\\) to solve \\(X = {x_v}, Y = {y_v}\\).'
            sa = f'بالتعويض \\(Y = {tot_h} - X\\) في معادلة الميزانية نحصل على \\((X, Y) = ({x_v}, {y_v})\\).'

        elif sub == 1:
            # MSR Cost table vendor break-even quantity (unique table figure!)
            dc_v = 4 + (var_i % 6)
            u_be = 35 + 5 * (var_i % 15) + (k % 3) * 5
            f2 = 350 + 50 * (k % 8)
            f1 = f2 + dc_v * u_be
            c1 = 15 + (var_i % 6)
            c2 = c1 + dc_v
            fig = {
                'type': 'two_way_table',
                'corner': 'Option',
                'rows': [p_a, p_b],
                'cols': ['Fixed Setup ($)', 'Unit Rate ($)', 'Min Units'],
                'data': [[str(f1), str(c1), '10'], [str(f2), str(c2), '1']],
                'caption': f'{org_en} Multi-Source Rate Comparison',
            }
            ans_s = f'\\({u_be}\\)'
            dists = distinct_int_distractors(u_be, [-10, 10, 20], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {u_be}'
            conds = [
                f'vendor table compares fixed and unit fees between {p_a} (\\${f1} + \\${c1}/unit) and {p_b} (\\${f2} + \\${c2}/unit)',
                f'schedule sets {p_a} at \\${f1} setup plus \\${c1}/unit against {p_b} at \\${f2} setup plus \\${c2}/unit',
                f'procurement compares contract tiers {p_a} and {p_b} across fixed setup vs marginal per-unit pricing',
                f'total contract expense depends on fixed overhead plus unit volume \\(Q\\) across {p_a} and {p_b}',
            ]
            asks = [
                f'exact break-even quantity \\(Q\\) equating total costs for {p_a} and {p_b}',
                f'order size \\(Q\\) at which both pricing options yield the identical bill',
                f'unit volume \\(Q\\) where {p_a} and {p_b} cost the same total dollars',
                f'indifference quantity \\(Q\\) between the two vendor schedules',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'من جدول الأسعار المعروض لـ {org_ar}، عند أي كمية \\(Q\\) تتساوى التكلفة الإجمالية بين {p_a} و {p_b}؟'
            se = f'Equate total expenses: \\(\\Delta F / \\Delta c = \\frac{{{f1} - {f2}}}{{{dc_v}}} = {u_be}\\) units.'
            sa = f'بقسمة فارق التكلفة الثابتة على فارق تكلفة الوحدة ينتج {u_be} وحدة.'

        elif sub == 2:
            # MSR Discount minimum-threshold eligibility check
            min_q = 160 + 10 * (var_i % 6)
            ord_q = min_q - (15 + (k % 3) * 5)
            unit_p = 12 + (var_i % 7)
            disc_p = 15 + 5 * (k % 2)
            ans = ord_q * unit_p
            ans_s = f'\\({ans}\\)'
            disc_val = int(round(ans * (100 - disc_p) / 100.0))
            dists = distinct_int_distractors(ans, [disc_val - ans if disc_val != ans else -150, unit_p * 15, -unit_p * 10], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'Tab A restricts a {disc_p}% bulk rebate strictly to single orders of {min_q} or more units, while Tab B prices units at \\${unit_p} and logs an order of {ord_q} units',
                f'policy limits a {disc_p}% discount to batches \\(\\ge {min_q}\\) units; unit rate is \\${unit_p}, and the client purchases {ord_q} units',
                f'two source tabs list list price \\${unit_p}/unit alongside a {disc_p}% rebate requiring at least {min_q} units, applied to an order of {ord_q} units',
                f'purchasing memo specifies a {disc_p}% volume credit only at {min_q}+ units while the invoice orders {ord_q} units at \\${unit_p} each',
            ]
            asks = [
                f'net dollar invoice total for ordering {ord_q} units',
                f'exact final bill in dollars after testing rebate eligibility',
                f'amount owed in dollars for the {ord_q}-unit order',
                f'total dollar payment required by both tabs',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'يسري خصم {disc_p}% فقط عند طلب {min_q} وحدة على الأقل، وسعر الوحدة {unit_p} دولاراً. ما فاتورة {ord_q} وحدة؟'
            se = f'Because \\({ord_q} \\lt {min_q}\\), the {disc_p}% rebate is ineligible; bill equals \\({ord_q} \\times {unit_p} = \\${ans:,}\\).'
            sa = f'لأن {ord_q} أقل من الحد الأدنى {min_q} لا يسري الخصم وتبلغ الفاتورة {ans:,} دولاراً.'

        elif sub == 3:
            # Two-Part Difference of squares (X, Y)
            y_v = 4 + (var_i % 9)
            diff_xy = 2 + (k % 5)
            x_v = y_v + diff_xy
            s_sum = x_v + y_v
            d_sq = x_v**2 - y_v**2
            ans_en = f'\\(X = {x_v},\\; Y = {y_v}\\)'
            dists = [
                (f'\\(X = {y_v},\\; Y = {x_v}\\)', f'\\(X = {y_v},\\; Y = {x_v}\\)'),
                (f'\\(X = {x_v + 2},\\; Y = {max(1, y_v - 2)}\\)', f'\\(X = {x_v + 2},\\; Y = {max(1, y_v - 2)}\\)'),
                (f'\\(X = {x_v + 1},\\; Y = {max(1, y_v - 1)}\\)', f'\\(X = {x_v + 1},\\; Y = {max(1, y_v - 1)}\\)'),
            ]
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            conds = [
                f'positive integer pair \\((X, Y)\\) satisfies both \\(X + Y = {s_sum}\\) and \\(X^2 - Y^2 = {d_sq}\\)',
                f'candidate table entries \\(X\\) and \\(Y\\) fulfill sum \\(X + Y = {s_sum}\\) alongside square difference \\(X^2 - Y^2 = {d_sq}\\)',
                f'system restrictions impose \\(X + Y = {s_sum}\\) together with \\(X^2 - Y^2 = {d_sq}\\) over positive integers',
                f'two positive counts \\(X, Y\\) satisfy linear sum {s_sum} and difference of squares {d_sq}',
            ]
            asks = [
                f'valid ordered pair \\((X, Y)\\)',
                f'unique two-part choice \\(X\\) and \\(Y\\)',
                f'positive integer solution \\((X, Y)\\)',
                f'exact ordered values \\(X\\) and \\(Y\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'من القائمة المرشحة اختر العددين الموجبين \\((X, Y)\\) بحيث \\(X + Y = {s_sum}\\) و\\(X^2 - Y^2 = {d_sq}\\).'
            se = f'Divide \\(X^2 - Y^2 = (X+Y)(X-Y)\\) by \\({s_sum}\\) to get \\(X - Y = {diff_xy}\\), yielding \\(X={x_v}, Y={y_v}\\).'
            sa = f'بقسمة الفرق بين مربعين على {s_sum} نحصل على \\(X-Y={diff_xy}\\) ومنها \\((X, Y) = ({x_v}, {y_v})\\).'

        elif sub == 4:
            # Break-even unit volume overhead / margin
            price = 40 + 5 * (var_i % 6)
            var_c = 15 + 5 * (k % 4)
            margin = price - var_c
            v_be = 40 + 5 * (var_i % 10)
            fixed = margin * v_be
            ans_s = f'\\({v_be}\\)'
            dists = distinct_int_distractors(v_be, [-10, 10, 15], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {v_be}'
            conds = [
                f'unit price is \\${price}, direct variable cost is \\${var_c}/unit, and fixed quarterly overhead is \\${fixed:,}',
                f'each module sells for \\${price}, incurs \\${var_c} marginal manufacturing cost, and carries \\${fixed:,} fixed expenses',
                f'revenue of \\${price}/unit offsets \\${var_c}/unit variable spending plus \\${fixed:,} fixed overhead',
                f'unit contribution margin derives from \\${price} selling price minus \\${var_c} unit cost against \\${fixed:,} fixed cost',
            ]
            asks = [
                f'exact sales volume breaking even at zero net profit',
                f'minimum whole units required to cover both variable and fixed costs',
                f'break-even quantity in units',
                f'number of modules reaching exact cost-revenue parity',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'يباع منتج بسعر {price} دولاراً بتكلفة متغيرة {var_c} دولاراً وتكلفة ثابتة {fixed:,} دولاراً. ما حجم نقطة التعادل؟'
            se = f'Unit contribution margin \\(= {price} - {var_c} = \\${margin}\\); break-even volume \\(= {fixed} / {margin} = {v_be}\\) units.'
            sa = f'هامش المساهمة {margin}، وبقسمة التكلفة الثابتة عليه نحصل على {v_be} وحدة.'

        elif sub == 5:
            # Two-Part mixture blend quantities (X, Y)
            w_lo, w_hi = 2 + (var_i % 2), 1 + ((var_i + 1) % 3)
            if w_lo == w_hi:
                w_hi += 1
            step_v = 5 + (k % 4) * 5
            c_lo = 20
            c_hi = c_lo + (w_lo + w_hi) * 5
            X_q, Y_q = w_lo * step_v, w_hi * step_v
            V_tot = X_q + Y_q
            c_t = (c_lo * X_q + c_hi * Y_q) // V_tot
            ans_en = f'\\(X = {X_q},\\; Y = {Y_q}\\)'
            dists = distinct_pair_distractors('X', X_q, 'Y', Y_q, [(Y_q, X_q), (X_q + 5, max(5, Y_q - 5)), (max(5, X_q - 5), Y_q + 5), (X_q + 10, max(5, Y_q - 10))])
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            conds = [
                f'blending \\(X\\) L of {c_lo}% solution with \\(Y\\) L of {c_hi}% solution yields {V_tot} L at {c_t}% strength',
                f'target batch equals {V_tot} L of {c_t}% reagent formed from {c_lo}% (volume \\(X\\)) and {c_hi}% (volume \\(Y\\)) stocks',
                f'two-part formulation combines \\(X\\) liters of {c_lo}% blend and \\(Y\\) liters of {c_hi}% blend into {V_tot} L averaging {c_t}%',
                f'mass balance requires \\(X + Y = {V_tot}\\) liters mixing {c_lo}% and {c_hi}% inputs to hit {c_t}%',
            ]
            asks = [
                f'ordered liter pair \\((X, Y)\\)',
                f'valid component volumes \\(X\\) and \\(Y\\)',
                f'two-part blend quantities \\((X, Y)\\)',
                f'exact volume assignment \\((X, Y)\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'لتحضير {V_tot} لتراً بتركيز {c_t}%، نخلط \\(X\\) لتراً بتركيز {c_lo}% مع \\(Y\\) لتراً بتركيز {c_hi}%. اختر \\((X, Y)\\).'
            se = f'Inverse seesaw distance ratio from {c_t}% gives \\(X:Y = {w_lo}:{w_hi}\\) out of {V_tot} L, yielding \\(X={X_q}, Y={Y_q}\\).'
            sa = f'توزيع {V_tot} لتراً بالنسبة العكسية \\({w_lo}:{w_hi}\\) يعطي \\(({X_q}, {Y_q})\\).'

        elif sub == 6:
            # Multi-period compound growth TPA pair
            r_pct = [10, 20, 25, 30, 40, 50][var_i % 6]
            offset_y = 12 + (k % 5) * 3
            s_val = r_pct + offset_y
            factor = sp.Rational(100 + r_pct, 100) ** 2
            pct_2yr = (factor - 1) * 100
            p2_str = f'{float(pct_2yr):.2f}' if pct_2yr.q != 1 else str(pct_2yr.p)
            ans_en = f'\\(r = {r_pct},\\; s = {s_val}\\)'
            r_alt = r_pct + 10
            if r_alt == r_pct + 5:
                r_alt = r_pct + 15
            dists = [
                (f'\\(r = {r_pct + 5},\\; s = {s_val + 5}\\)', f'\\(r = {r_pct + 5},\\; s = {s_val + 5}\\)'),
                (f'\\(r = {max(2, r_pct - 5)},\\; s = {s_val - (r_pct - max(2, r_pct - 5))}\\)', f'\\(r = {max(2, r_pct - 5)},\\; s = {s_val - (r_pct - max(2, r_pct - 5))}\\)'),
                (f'\\(r = {r_alt},\\; s = {s_val + (r_alt - r_pct)}\\)', f'\\(r = {r_alt},\\; s = {s_val + (r_alt - r_pct)}\\)'),
            ]
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            conds = [
                f'output grows \\(r\\%\\) annually over two consecutive years for a {p2_str}% cumulative rise while \\(s = r + {offset_y}\\)',
                f'two-year compounded growth of \\(r\\%\\) per annum produces a {p2_str}% net gain alongside secondary metric \\(s = r + {offset_y}\\)',
                f'metric expands by \\(r\\%\\) twice sequentially matching {p2_str}% total growth, with \\(s\\) exceeding \\(r\\) by {offset_y}',
                f'compounding at steady rate \\(r\\%\\) across 2 years achieves {p2_str}% expansion while \\(s - r = {offset_y}\\)',
            ]
            asks = [
                f'consistent two-part values \\((r, s)\\)',
                f'valid ordered pair \\(r\\) and \\(s\\)',
                f'pair \\((r, s)\\) solving both conditions',
                f'joint parameters \\((r, s)\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'نما الناتج بنسبة \\(r\\%\\) عامين متتاليين بإجمالي {p2_str}% وكان \\(s = r + {offset_y}\\). أوجد \\((r, s)\\).'
            se = f'Take square root: \\(1 + r/100 = \\sqrt{{{float(factor):.4f}}} = {1 + r_pct/100:.2f} \\implies r = {r_pct}\\), so \\(s = {s_val}\\).'
            sa = f'بأخذ الجذر التربيعي لمعامل النمو السنوي ينتج \\(r = {r_pct}\\) ومنها \\(s = {s_val}\\).'

        elif sub == 7:
            # MSR Dual-source SLA uptime rebate
            base_fee = 2000 + 250 * (var_i % 6)
            rebate_pct = 10 + 5 * (k % 3)
            outage_min = 45 + 15 * (var_i % 4)
            cap_min = 30
            net_bill = base_fee * (100 - rebate_pct) // 100
            ans_s = f'\\({net_bill}\\)'
            dists = distinct_int_distractors(net_bill, [base_fee - net_bill, -100, 150], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_bill}'
            conds = [
                f'Tab A fixes monthly cloud retainer at \\${base_fee:,}, Tab B grants a {rebate_pct}% SLA credit if downtime exceeds {cap_min} min, and March outage lasted {outage_min} min',
                f'contract billing charges \\${base_fee:,}/mo with a {rebate_pct}% SLA deduction triggered above {cap_min} outage minutes, given {outage_min} recorded outage minutes',
                f'two source memos set base fee \\${base_fee:,} and credit rule ({rebate_pct}% off when monthly downtime exceeds {cap_min} min) against actual downtime of {outage_min} min',
                f'monthly fee \\${base_fee:,} qualifies for a {rebate_pct}% SLA discount whenever outages surpass {cap_min} min; current log shows {outage_min} min',
            ]
            asks = [
                f'final net invoice amount in dollars',
                f'adjusted dollar charge due for the month',
                f'payable fee after applying any eligible SLA rebate',
                f'net dollar statement after credit evaluation',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'الرسوم الشهرية {base_fee:,} دولاراً، ويُخصم {rebate_pct}% إذا تجاوز التوقف {cap_min} دقيقة. ما الفاتورة الصافية عند توقف دام {outage_min} دقيقة؟'
            se = f'Since \\({outage_min} \\gt {cap_min}\\), apply the {rebate_pct}% SLA rebate: \\({base_fee:,} \\times {1 - rebate_pct/100:.2f} = \\${net_bill:,}\\).'
            sa = f'لأن {outage_min} يتجاوز {cap_min} يسري خصم {rebate_pct}% لتصبح الفاتورة {net_bill:,} دولاراً.'

        elif sub == 8:
            # Two-Part algebraic sum & product pair (A, B)
            a_v = 6 + (var_i % 8)
            b_v = 3 + (k % 5)
            if a_v == b_v:
                a_v += 2
            prod_v = a_v * b_v
            diff_v = a_v - b_v
            ans_en = f'\\(A = {a_v},\\; B = {b_v}\\)'
            dists = [
                (f'\\(A = {b_v},\\; B = {a_v}\\)', f'\\(A = {b_v},\\; B = {a_v}\\)'),
                (f'\\(A = {a_v + 1},\\; B = {max(1, b_v - 1)}\\)', f'\\(A = {a_v + 1},\\; B = {max(1, b_v - 1)}\\)'),
                (f'\\(A = {a_v + 2},\\; B = {b_v + 2}\\)', f'\\(A = {a_v + 2},\\; B = {b_v + 2}\\)'),
            ]
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            conds = [
                f'positive integers \\(A\\) and \\(B\\) satisfy both \\(A \\cdot B = {prod_v}\\) and \\(A - B = {diff_v}\\)',
                f'integer pair \\((A, B)\\) fulfills product {prod_v} simultaneously with difference \\(A - B = {diff_v}\\)',
                f'constraints require positive factors \\(A, B\\) multiplying to {prod_v} while differing by {diff_v}',
                f'coupled integer rules state \\(AB = {prod_v}\\) and \\(A = B + {diff_v}\\)',
            ]
            asks = [
                f'unique positive ordered pair \\((A, B)\\)',
                f'two-part integer answer \\(A\\) and \\(B\\)',
                f'valid values \\((A, B)\\)',
                f'exact factor pair \\((A, B)\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'اختر زوج الأعداد الصحيحة الموجبة \\((A, B)\\) الذي يحقق معاً \\(A \\cdot B = {prod_v}\\) و\\(A - B = {diff_v}\\).'
            se = f'Factor {prod_v} into pairs differing by {diff_v}: unique solution is \\(A = {a_v}, B = {b_v}\\).'
            sa = f'بتحليل {prod_v} إلى عاملين فرقهما {diff_v} نجد الزوج \\(({a_v}, {b_v})\\).'

        elif sub == 9:
            # MSR Freight Tiered Weight Table surcharge
            flat_f = 80 + 10 * (var_i % 5)
            lim_kg = 25 + 5 * (k % 4)
            rate_ex = 4 + (var_i % 4)
            wt = lim_kg + 12 + (k % 7)
            tot_cost = flat_f + (wt - lim_kg) * rate_ex
            ans_s = f'\\({tot_cost}\\)'
            dists = distinct_int_distractors(tot_cost, [-rate_ex * 5, rate_ex * 5, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {tot_cost}'
            conds = [
                f'Courier Tab 1 sets \\${flat_f} flat up to {lim_kg} kg plus \\${rate_ex}/kg overweight surcharge, and Tab 2 logs {wt} kg parcel mass',
                f'freight tariff charges \\${flat_f} base coverage through {lim_kg} kg and \\${rate_ex} per additional kg on a {wt} kg crate',
                f'shipping rules bill \\${flat_f} for the initial {lim_kg} kg plus \\${rate_ex}/kg overage applied to a {wt} kg shipment',
                f'rate card imposes \\${flat_f} base charge up to {lim_kg} kg with \\${rate_ex}/kg excess fee for a {wt} kg consignment',
            ]
            asks = [
                f'total freight charge in dollars',
                f'exact dollar shipping invoice',
                f'combined base plus overweight fee in dollars',
                f'payable courier cost for {wt} kg',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'رسوم الشحن {flat_f} دولاراً حتى وزن {lim_kg} كجم مضافاً إليها {rate_ex} دولارات لكل كيلوجرام إضافي. ما تكلفة شحنة وزنها {wt} كجم؟'
            se = f'Excess weight \\(= {wt} - {lim_kg} = {wt - lim_kg}\\) kg. Bill \\(= {flat_f} + {wt-lim_kg}({rate_ex}) = \\${tot_cost}\\).'
            sa = f'الوزن الزائد {wt - lim_kg} كجم يضيف {(wt-lim_kg)*rate_ex} دولاراً ليصبح الإجمالي {tot_cost}.'

        else:
            # MSR Profit at V + bonus units above break-even
            price = 50 + 5 * (var_i % 5)
            v_cost = 25 + 5 * (k % 3)
            margin = price - v_cost
            v_be = 40 + 10 * (var_i % 6)
            fixed = margin * v_be
            extra = 15 + 5 * (k % 4)
            target_q = v_be + extra
            net_p = extra * margin
            ans_s = f'\\({net_p}\\)'
            dists = distinct_int_distractors(net_p, [-margin * 5, margin * 5, fixed], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_p}'
            conds = [
                f'product sells for \\${price}/unit with \\${v_cost}/unit variable expense, \\${fixed:,} fixed overhead, and {target_q} units sold',
                f'pricing sheet sets revenue at \\${price}/unit against \\${v_cost}/unit direct cost and \\${fixed:,} overhead across {target_q} units',
                f'income schedule lists \\${price} unit price, \\${v_cost} variable cost, and \\${fixed:,} fixed cost at sales volume {target_q}',
                f'total production of {target_q} units generates \\${price} each with \\${v_cost} variable outlay and \\${fixed:,} fixed overhead',
            ]
            asks = [
                f'net operating profit in dollars',
                f'resulting bottom-line dollar profit',
                f'net gain in dollars after deducting variable and fixed costs',
                f'exact dollar profit earned on {target_q} units',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 5, org_en, conds[var_i % 4], asks[(var_i // 4) % 4])
            qa = f'منتج سعر بيعه {price} دولاراً وتكلفته المتغيرة {v_cost} دولاراً والثابتة {fixed:,} دولاراً. ما صافي الربح عند بيع {target_q} وحدة؟'
            se = f'Contribution margin \\(= \\${margin}\\); revenue minus costs at {target_q} units yields \\({target_q}({margin}) - {fixed:,} = \\${net_p:,}\\).'
            sa = f'هامش الوحدة {margin}؛ بصافي المبيعات بعد خصم الثابت نحصل على ربح {net_p:,} دولاراً.'

        item = make_item(start_idx + k, 'gmat-two-part-msr', (sub % 5) + 1, diff, True, qe, qa, ch, cha, t_idx, se, sa,
                         ['Read every tab/condition threshold before computing totals.', 'Use contribution margin or seesaw ratios to link both unknown parts.', 'Substitute candidate pairs back into BOTH constraints simultaneously.'],
                         ['تحقق من شروط الحد الأدنى والاستثناءات في كل تبويب.', 'استخدم هامش المساهمة أو نسب الخلط لربط المتغيرين.', 'تحقق من تحقيق الزوج المختار لكلتا المعادلتين معاً.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items
