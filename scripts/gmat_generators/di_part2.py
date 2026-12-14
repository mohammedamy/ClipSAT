"""GMAT Focus Data Insights generators (1,280 items across 8 chapters x 160 items).

Chapters (all calc=True, 54E / 53M / 53H per chapter, 40 each of 0..3 per chapter):
  1. gmatdi-about          (160): DI Format, Calculator & Scoring (>= 40 figs)
  2. gmatdi-ds-algebra     (160): DS — Algebra & Functions
  3. gmatdi-ds-number-ineq (160): DS — Number Properties & Inequalities
  4. gmatdi-ds-word-stats  (160): DS — Word Problems & Statistics (~40 figs)
  5. gmatdi-table-analysis (160): Table Analysis (100% table/two_way_table figs)
  6. gmatdi-graphics-interp(160): Graphics Interpretation (100% SVG figs)
  7. gmatdi-two-part       (160): Two-Part Analysis (~40-50 figs)
  8. gmatdi-multi-source   (160): Multi-Source Reasoning (>= 80 figs)
"""

from __future__ import annotations
import re
import sympy as sp
from .common import (
    ORGS,
    DS_TEXTS,
    TABLE_REGIONS,
    BAR_PERIODS,
    HIST_METRICS,
    SCATTER_METRICS,
    PLAN_PAIRS,
    poss,
    indef,
    place_choices,
    wrap_qr_frame,
    distinct_int_distractors,
    distinct_frac_distractors,
    fmt_frac,
    make_item,
    RedundancyTracker,
)

# ── Shared Domain Vocabularies & Validation Guards ────────────────────────────

_AR_IN_TEXT_RE = re.compile(r'\\text\{[^}]*[\u0600-\u06FF][^}]*\}')
_GLUED_LATIN_AR_RE = re.compile(r'[A-Za-z][\u0621-\u064A]|[\u0621-\u064A][A-Za-z]')
_GENERIC_CAP_RE = re.compile(r'^(?:Table\s*\d+|Figure\s*\d+|Data\s*Table)$', re.I)

DS_DI_CONTEXTS = [
    ('corporate earnings review', 'مراجعة الأرباح المؤسسية'),
    ('quarterly capacity audit', 'تدقيق السعة الربع سنوي'),
    ('supply-network modeling', 'نمذجة شبكة الإمداد'),
    ('portfolio allocation screen', 'فرز توزيع المحافظ'),
    ('pricing elasticity check', 'فحص مرونة التسعير'),
    ('regional throughput log', 'سجل الإنتاجية الإقليمية'),
    ('clinical cohort screening', 'فرز العينات السريرية'),
    ('treasury liquidity review', 'مراجعة سيولة الخزينة'),
    ('cloud utilization audit', 'تدقيق استخدام السحابة'),
    ('freight tariff calibration', 'معايرة تعرفات الشحن'),
]

SHORT_ORGS = [
    'Meridian', 'Atlas', 'Crestview', 'Northstar', 'Helios', 'Kestrel', 'Harbor', 'Summit',
    'Vanguard', 'Orion', 'Redwood', 'Boreal', 'Aegis', 'Cobalt', 'Solstice', 'Pinnacle',
    'Horizon', 'Cascade', 'Veritas', 'Monarch', 'Stratos', 'DeltaBio', 'Argon', 'Beacon',
    'Granite', 'Sterling', 'NovaGrid', 'Canyon', 'Pacific', 'Alder', 'Zenith', 'Sapphire',
]

BOX_METRICS_DI = [
    ('Return Spread (%)', 'Equity', 'percentage returns'),
    ('Delivery Lag (hr)', 'Express', 'transit hours'),
    ('Defect Index (pts)', 'Batch', 'quality scores'),
    ('Client Retention (%)', 'Tier-A', 'retention rates'),
    ('Server Load (%)', 'Cluster', 'CPU readings'),
    ('Claim Size (USD K)', 'Desk-B', 'settlement amounts'),
    ('Unit Margin (%)', 'Retail', 'margin percentages'),
    ('Wait Duration (min)', 'Queue', 'wait times'),
    ('Fuel Efficiency (mpg)', 'Fleet', 'mileage figures'),
    ('Output Yield (units)', 'Plant', 'shift outputs'),
]

VPAIR_POOL = [
    ('x', 'y'), ('u', 'v'), ('p', 'q'), ('m', 'n'),
    ('r', 's'), ('h', 'k'), ('w', 'z'), ('d', 't'),
]

ROLES_POOL = [
    ('Senior Analysts', 'Associates', 'المحللين الأقدم', 'المساعدين'),
    ('Lead Engineers', 'Technicians', 'المهندسين القياديين', 'الفنيين'),
    ('Strategy Managers', 'Consultants', 'مديري الاستراتيجية', 'المستشارين'),
    ('Data Scientists', 'Coordinators', 'علماء البيانات', 'المنسقين'),
    ('Audit Directors', 'Specialists', 'مديري التدقيق', 'المتخصصين'),
    ('Cloud Architects', 'Operators', 'مهندسي السحابة', 'المشغلين'),
    ('Supply Planners', 'Dispatchers', 'مخططي الإمداد', 'المرسلين'),
    ('Risk Officers', 'Researchers', 'مسؤولي المخاطر', 'الباحثين'),
]

SECTOR_GROUPS = [
    ('Alpha Desk', 'Beta Desk', 'مكتب ألفا', 'مكتب بيتا'),
    ('North Hub', 'South Hub', 'المحور الشمالي', 'المحور الجنوبي'),
    ('Core Cloud', 'Edge Cloud', 'السحابة الأساسية', 'السحابة الطرفية'),
    ('Direct Sales', 'Partner Sales', 'المبيعات المباشرة', 'مبيعات الشركاء'),
    ('Rail Freight', 'Air Freight', 'الشحن بالسكك', 'الشحن الجوي'),
    ('Fixed Income', 'Growth Equity', 'الدخل الثابت', 'أسهم النمو'),
    ('Hardware Unit', 'Services Unit', 'وحدة الأجهزة', 'وحدة الخدمات'),
    ('East Plant', 'West Plant', 'المصنع الشرقي', 'المصنع الغربي'),
]


def _pick_diff(k: int) -> str:
    return 'easy' if k < 54 else ('medium' if k < 107 else 'hard')


def _ds_choices(outcome: str, k: int, target_idx: int):
    all_keys = ['S1', 'S2', 'BOTH', 'EACH', 'NEITHER']
    false_keys = [x for x in all_keys if x != outcome]
    drop_i = k % len(false_keys)
    false_keys = [x for idx_f, x in enumerate(false_keys) if idx_f != drop_i]
    return place_choices(
        DS_TEXTS[outcome][0],
        DS_TEXTS[outcome][1],
        [(DS_TEXTS[fk][0], DS_TEXTS[fk][1]) for fk in false_keys],
        target_idx,
    )


def _wrap_ds_di_frame(var_i: int, org_en: str, ctx_en: str, qs: list[str], s1s: list[str], s2s: list[str]) -> str:
    """12 fresh Data Sufficiency frames tailored to Data Insights (distinct from di_part.py)."""
    n_q, n_1, n_2 = len(qs), len(s1s), len(s2s)
    q = qs[var_i % n_q].strip()
    s1 = s1s[(var_i + (var_i // n_q)) % n_1].strip()
    s2 = s2s[(var_i * 3 + (var_i // 2)) % n_2].strip()
    p_org = poss(org_en)
    m = var_i % 12
    q_lc = q[0].lower() + q[1:] if len(q) > 1 and not q.startswith('\\') else q
    if m == 0:
        lead = f'In {p_org} Data Insights {ctx_en} brief, {q_lc}'
    elif m == 1:
        lead = f'While auditing {p_org} {ctx_en} metrics, evaluate: {q}'
    elif m == 2:
        lead = f'A Data Insights prompt for {org_en} examines {indef(ctx_en)} {ctx_en}: {q}'
    elif m == 3:
        lead = f'Given the {ctx_en} specifications at {org_en}, {q_lc}'
    elif m == 4:
        lead = f'Consider {indef(ctx_en)} {ctx_en} dataset compiled by {org_en}. {q}'
    elif m == 5:
        lead = f'Checking sufficiency inside {p_org} {ctx_en} workbook: {q}'
    elif m == 6:
        lead = f'From {p_org} Data Insights {ctx_en} dossier, answer: {q}'
    elif m == 7:
        lead = f'To complete {indef(ctx_en)} {ctx_en} check for {org_en}, {q_lc}'
    elif m == 8:
        lead = f'Within {p_org} {ctx_en} model, determine sufficiency to answer: {q}'
    elif m == 9:
        lead = f'Suppose {org_en} runs {indef(ctx_en)} {ctx_en} screen. {q}'
    elif m == 10:
        lead = f'Assessing the facts provided for {p_org} {ctx_en}: {q}'
    else:
        lead = f'Under {p_org} Data Insights {ctx_en} rules, {q_lc}'
    return f'{lead}\n(1) {s1}\n(2) {s2}'


_DI_CTX = [
    ('Data Insights scorecard', 'analytical benchmark'),
    ('quarterly table inspection', 'operational digest'),
    ('multi-tab dossier', 'metrics summary'),
    ('visual dashboard audit', 'performance log'),
    ('resource-split schedule', 'capacity worksheet'),
    ('cohort comparison brief', 'budget tracker'),
    ('logistics telemetry sheet', 'throughput review'),
    ('financial variance report', 'margin ledger'),
]


def _wrap_di_frame(var_i: int, org_en: str, cond: str, ask: str) -> str:
    """16 fresh Data Insights sentence frames with low bigram overlap."""
    c_a, c_b = _DI_CTX[var_i % len(_DI_CTX)]
    p_org = poss(org_en)
    tail = ask.rstrip('?. ')
    c = cond.rstrip('. ')
    i = var_i % 16
    if i == 0:
        return f'Inside {p_org} {c_a}, {c}. What is {tail}?'
    if i == 1:
        return f'Reviewing {indef(c_b)} {c_b} from {org_en}, {c}. Determine {tail}.'
    if i == 2:
        return f'Given {c} in {p_org} {c_a}, compute {tail}.'
    if i == 3:
        return f'At {org_en}, {indef(c_b)} {c_b} records that {c}. Identify {tail}.'
    if i == 4:
        return f'According to {p_org} {c_a}, {c}; evaluate {tail}.'
    if i == 5:
        return f'Using {p_org} {c_b} inputs where {c}, find {tail}.'
    if i == 6:
        return f'In {indef(c_a)} {c_a} prepared by {org_en}, {c}. Calculate {tail}.'
    if i == 7:
        return f'Inspecting {p_org} {c_b}: {c}. Which value matches {tail}?'
    if i == 8:
        return f'Under {p_org} {c_a} parameters, {c}. Solve for {tail}.'
    if i == 9:
        return f'For {indef(c_b)} {c_b} run by {org_en}, {c}. Report {tail}.'
    if i == 10:
        return f'Evaluating {p_org} {c_a} figures where {c}, deduce {tail}.'
    if i == 11:
        return f'Consider {p_org} {c_b}: {c}. What equals {tail}?'
    if i == 12:
        return f'From {p_org} Data Insights {c_a}, {c}. Establish {tail}.'
    if i == 13:
        return f'When {c} across {p_org} {c_b}, what must be {tail}?'
    if i == 14:
        return f'Analyzing {indef(c_a)} {c_a} at {org_en}, note that {c}. Specify {tail}.'
    return f'Across {p_org} {c_b}, {c}. Select the exact value for {tail}.'


def _distinct_pair_distractors(lbl1: str, x: int, lbl2: str, y: int, cand_pairs: list[tuple[int, int]]) -> list[tuple[str, str]]:
    seen = {(x, y)}
    out = []
    fallback = [
        (y, x),
        (x + 1, max(1, y - 1)),
        (max(1, x - 1), y + 1),
        (x + 2, max(1, y - 2)),
        (max(1, x - 2), y + 2),
        (x + 3, max(1, y - 3)),
        (x + 1, y + 1),
        (max(1, x - 1), max(1, y - 1)),
    ]
    for cx, cy in cand_pairs + fallback:
        if (cx, cy) not in seen:
            seen.add((cx, cy))
            s = f'\\({lbl1} = {cx},\\; {lbl2} = {cy}\\)'
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def _fmt_cents(cents: int) -> str:
    if cents % 100 == 0:
        return f'\\({cents // 100}\\)'
    if cents % 10 == 0:
        return f'\\({cents / 100:.1f}\\)'
    return f'\\({cents / 100:.2f}\\)'


def _distinct_cents_distractors(cents: int, offsets: list[int], allow_neg: bool = False) -> list[tuple[str, str]]:
    seen = {cents}
    out = []
    for off in offsets + [25, -25, 50, -50, 75, -75, 100, -100, 150, -150]:
        v = cents + off
        if v not in seen and (allow_neg or v > 0):
            seen.add(v)
            s = _fmt_cents(v)
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def _check_bilingual_clean(s: str, label: str, qid: str) -> None:
    if not isinstance(s, str) or not s.strip():
        raise AssertionError(f'{qid}: empty {label}')
    if _AR_IN_TEXT_RE.search(s):
        raise AssertionError(f'{qid}: Arabic characters inside \\text{{}} in {label}: {s}')
    if _GLUED_LATIN_AR_RE.search(s):
        raise AssertionError(f'{qid}: glued Latin-Arabic characters in {label}: {s}')


def _emit(
    tracker: RedundancyTracker,
    idx: int,
    topic_id: str,
    subskill_num: int,
    diff: str,
    qe: str,
    qa: str,
    ch: list[str],
    cha: list[str],
    t_idx: int,
    se: str,
    sa: str,
    hints: list[str],
    hints_ar: list[str],
    cert: str | None = None,
    fig: dict | None = None,
) -> dict:
    qid = f'gmatdi-{idx:04d}'
    if fig is not None and fig.get('type') in ('table', 'two_way_table'):
        if 'table' not in qe.lower():
            raise AssertionError(f'{qid}: table/two_way_table stem missing "table" in EN text')
        if 'جدول' not in qa:
            raise AssertionError(f'{qid}: table/two_way_table stem missing "جدول" in AR text')
        cap = str(fig.get('caption') or '')
        if not cap or _GENERIC_CAP_RE.match(cap.strip()) or 'Matrix Structure' in cap:
            raise AssertionError(f'{qid}: invalid or generic table caption {cap!r}')

    _check_bilingual_clean(qa, 'text_ar', qid)
    _check_bilingual_clean(sa, 'sol_ar', qid)
    for hi, ha in enumerate(hints_ar):
        _check_bilingual_clean(ha, f'hints_ar[{hi}]', qid)
    for ci, ca in enumerate(cha):
        _check_bilingual_clean(ca, f'choices_ar[{ci}]', qid)

    item = make_item(
        idx=idx,
        topic_id=topic_id,
        subskill_num=subskill_num,
        difficulty=diff,
        calc=True,
        text_en=qe,
        text_ar=qa,
        choices=ch,
        choices_ar=cha,
        answer=t_idx,
        sol_en=se,
        sol_ar=sa,
        hints=hints,
        hints_ar=hints_ar,
        sympy_cert=cert,
        figure=fig,
        track_prefix='gmatdi',
    )
    if cert is not None and not item.get('sympy_verified'):
        raise AssertionError(f'{qid}: intended sympy_cert fell back to hash: {cert} vs {ch[t_idx]}')
    tracker.add(item)
    return item


# ══════════════════════════════════════════════════════════════════════════════
# 1. gmatdi-about (160 items): DI Format, Calculator & Scoring (>= 40 figures)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_about_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[(k * 5 + 3) % len(ORGS)]
        sub = k % 16
        vi = k // 16
        fig = None
        cert = None

        if sub == 0:
            # DI Section timing: 20 items in 45 min
            done_q = 4 + vi
            used_m = 10 + vi * 2
            rem_q = 20 - done_q
            rem_m = 45 - used_m
            sec_per_q = round((rem_m * 60) / rem_q)
            ans_s = f'\\({sec_per_q}\\)'
            dists = distinct_int_distractors(sec_per_q, [-25, 20, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {sec_per_q}'
            conds = [
                f'a candidate finishes {done_q} of 20 Data Insights questions in {used_m} minutes of the 45-minute block',
                f'after {used_m} minutes in the 20-question Data Insights section, {rem_q} items remain across {rem_m} minutes',
                f'an examinee reaches Data Insights prompt {done_q} of 20 using {used_m} of the 45 allotted minutes',
                f'with {rem_m} minutes left on the 45-minute Data Insights timer, {rem_q} of 20 items remain unsubmitted',
                f'a test-taker completes {done_q} Data Insights prompts in {used_m} minutes out of 45 total minutes',
            ]
            asks = [
                f'nearest whole seconds remaining per question over the last {rem_q} items',
                f'average seconds budget per remaining prompt across items {done_q + 1} to 20',
                f'rounded seconds-per-item pace available for the final {rem_q} questions',
                f'remaining time allowance in seconds per question',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في قسم تحليل البيانات لدى {org_ar} (٢٠ سؤالاً في ٤٥ دقيقة)، أنهى متقدم {done_q} أسئلة خلال {used_m} دقيقة. كم ثانية تقريباً تتبقى لكل سؤال من الأسئلة الـ {rem_q} المتبقية؟'
            se = f'Remaining time is \\({rem_m}\\text{{ min}} = {rem_m * 60}\\text{{ s}}\\) over \\({rem_q}\\) prompts: \\({rem_m * 60}/{rem_q} \\approx {sec_per_q}\\text{{ s/item}}\\).'
            sa = f'الوقت المتبقي {rem_m} دقيقة ({rem_m * 60} ثانية) موزعة على {rem_q} سؤالاً يعطي قرابة {sec_per_q} ثانية لكل سؤال.'

        elif sub == 1:
            # Bar chart of QR/VR/DI section scores (60-90) -> composite 205-805
            q_s = 71 + vi * 2
            v_s = 72 + ((vi * 3) % 17)
            d_s = 70 + ((vi * 5 + 3) % 19)
            sec_sum = q_s + v_s + d_s
            raw_tot = 205 + ((sec_sum - 180) / 90.0) * 600.0
            scaled = int(min(805, max(205, round((raw_tot - 5) / 10.0) * 10 + 5)))
            ans_s = f'\\({scaled}\\)'
            dists = distinct_int_distractors(scaled, [-20, 20, 40], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {scaled}'
            fig = {
                'type': 'bars',
                'title': f'{SHORT_ORGS[k % len(SHORT_ORGS)]} Focus Profile ({q_s}/{v_s}/{d_s})',
                'xlabel': 'Section',
                'ylabel': 'Scaled Score (60-90)',
                'bars': [
                    {'label': 'QR', 'value': q_s},
                    {'label': 'Verbal', 'value': v_s},
                    {'label': 'DI', 'value': d_s, 'highlight': True},
                ],
            }
            conds = [
                f'the score bar chart reports Quant = {q_s}, Verbal = {v_s}, and Data Insights = {d_s} on the 60-90 scale',
                f'bar heights plot QR {q_s}, Verbal {v_s}, and DI {d_s}, summing to {sec_sum} across the three 60-90 sections',
                f'section bars show Quant {q_s}, Verbal {v_s}, and highlighted DI {d_s} mapped linearly from 180-270 onto 205-805',
                f'recorded section marks of {q_s}, {v_s}, and {d_s} yield section sum {sec_sum} on the 60-90 scale',
                f'the diagnostic bars display QR {q_s}, Verbal {v_s}, and Data Insights {d_s} for total score projection',
            ]
            asks = [
                'projected GMAT Focus Total Score ending in 5',
                'corresponding composite score on the 205-805 scale',
                'overall total mark rounded to the nearest value ending in 5',
                'estimated composite score ending in 5 from the plotted sections',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يوضح الرسم البياني لدى {org_ar} درجات الأقسام: الكمي {q_s}، اللفظي {v_s}، وتحليل البيانات {d_s} على مقياس ٦٠–٩٠. ما الدرجة الكلية المتوقعة على مقياس ٢٠٥–٨٠٥؟'
            se = f'Section sum \\(= {q_s} + {v_s} + {d_s} = {sec_sum}\\); linear mapping \\(205 + \\frac{{{sec_sum}-180}}{{90}}\\times 600\\) rounds to {scaled}.'
            sa = f'مجموع الأقسام {sec_sum}، وبالتحويل الخطي إلى مقياس ٢٠٥–٨٠٥ تكون الدرجة الكلية قريبة من {scaled}.'

        elif sub == 2:
            # Official DI policy & 5 format rules (10 distinct items)
            rules = [
                ('governs calculator availability across the 20 Data Insights questions?', 'ما قاعدة استخدام الآلة الحاسبة في قسم تحليل البيانات المكون من ٢٠ سؤالاً؟', 'Built-in on-screen calculator on all 20 DI items', 'حاسبة مدمجة على الشاشة لجميع الأسئلة الـ ٢٠', [('Physical handheld calculator only', 'آلة حاسبة يدوية فقط'), ('Calculator disabled on Data Sufficiency', 'الحاسبة معطلة في كفاية البيانات'), ('Calculator permitted only on final 10 items', 'مسموحة في آخر ١٠ أسئلة فقط')], 'GMAC enables the on-screen calculator across all 5 DI formats including Data Sufficiency.', 'تتيح GMAC الآلة الحاسبة على الشاشة لجميع صيغ تحليل البيانات الخمس.'),
                ('caps answer revisions during Data Insights Bookmark and Review?', 'ما الحد الأقصى لتعديل الإجابات في مراجعة قسم تحليل البيانات؟', '\\(3\\) revised answers per section', '٣ إجابات معدلة كحد أقصى', [('\\(5\\) revised answers per section', '٥ إجابات معدلة كحد أقصى'), ('Unlimited revisions before timer ends', 'تعديلات غير محدودة قبل انتهاء الوقت'), ('\\(1\\) revised answer per section', 'إجابة واحدة معدلة فقط')], 'Bookmark & Review permits at most 3 answer edits after completing all 20 items.', 'يسمح نظام المراجعة بتعديل ٣ إجابات كحد أقصى بعد إنهاء القسم.'),
                ('lists all five question formats tested inside GMAT Focus Data Insights?', 'ما الصيغ الخمس الرسمية المختبرة داخل قسم تحليل البيانات؟', 'DS, Table Analysis, Graphics Interpretation, Two-Part, and MSR', 'كفاية البيانات، الجداول، الرسوم، التحليل ثنائي الأجزاء، ومتعدد المصادر', [('Problem Solving, Sentence Correction, and Reading', 'حل المشكلات وتصحيح الجمل والقراءة'), ('Essays, Data Sufficiency, and Geometry Proofs', 'المقالات وكفاية البيانات والهندسة'), ('Multiple Choice, Grid-In, and Analytical Writing', 'الاختيار والإدخال الرقمي والكتابة التحليلية')], 'Data Insights unites Data Sufficiency, Table Analysis, Graphics Interpretation, Two-Part Analysis, and Multi-Source Reasoning.', 'يجمع قسم تحليل البيانات بين الصيغ الخمس: كفاية البيانات، تحليل الجداول، تفسير الرسوم، التحليل ثنائي الأجزاء، والاستدلال متعدد المصادر.'),
                ('defines the official Data Insights score range and step size?', 'ما مدى سلم الدرجات الرسمي لقسم تحليل البيانات ومقدار الخطوة؟', '60 to 90 in 1-point increments', 'من ٦٠ إلى ٩٠ بخطوة نقطة واحدة', [('0 to 12 in 1-point increments', 'من صفر إلى ١٢'), ('6 to 51 in 1-point increments', 'من ٦ إلى ٥١'), ('200 to 800 in 10-point increments', 'من ٢٠٠ إلى ٨٠٠')], 'All three GMAT Focus sections use the 60-90 scale in 1-point steps.', 'تستخدم أقسام GMAT Focus الثلاثة المقياس ٦٠–٩٠ بخطوة نقطة واحدة.'),
                ('describes Table Analysis interactivity on the official GMAT Focus interface?', 'كيف يتفاعل المتقدم مع الجدول في أسئلة تحليل الجداول؟', 'Sort rows by one column at a time via dropdown', 'فرز الصفوف حسب عمود واحد في كل مرة', [('Run custom spreadsheet formulas in cells', 'كتابة معادلات جبرية في الخلايا'), ('Delete irrelevant rows permanently', 'حذف الصفوف غير المطلوبة'), ('Sort two columns simultaneously with pivot filters', 'فرز عمودين معاً بمرشحات محورية')], 'Table Analysis provides a single-column sort selector to order rows ascending.', 'يتيح تحليل الجداول فرز الصفوف تصاعدياً وفق عمود واحد كل مرة.'),
                ('must a candidate do before advancing past an item during the initial pass of DI?', 'ما الإجراء الإلزامي قبل الانتقال من سؤال إلى التالي في الحل الأول؟', 'Select an answer before clicking Next', 'تحديد إجابة قبل الضغط على التالي', [('Leave it blank and return later', 'تركه فارغاً والعودة لاحقاً'), ('Lock all 3 review edits first', 'تثبيت التعديلات الثلاثة أولاً'), ('Clear the on-screen calculator memory', 'مسح ذاكرة الآلة الحاسبة')], 'GMAT Focus requires choosing an answer to proceed; skipping blank is disallowed.', 'يتطلب النظام اختيار إجابة للمتابعة، ولا يسمح بتخطي السؤال فارغاً.'),
                ('makes Two-Part Analysis uniquely different from standard single-choice questions?', 'ما الذي يميز التحليل ثنائي الأجزاء عن الأسئلة الأحادية المعتادة؟', 'Two interdependent components must both be correct for full credit', 'يجب صحة الجزأين المترابطين معاً لنيل الدرجة', [('Partial credit is awarded for one correct column', 'تُمنح درجة جزئية لأحد العمودين'), ('Only one column can be selected per row', 'يُختار عمود واحد فقط'), ('Calculators are locked out on Two-Part prompts', 'تُمنع الحاسبة في هذا النوع')], 'No partial credit is granted in Two-Part Analysis; both selections must satisfy the constraints.', 'لا توجد درجة جزئية في التحليل ثنائي الأجزاء، بل يشترط صحة الاختيارين معاً.'),
                ('distinguishes Multi-Source Reasoning (MSR) prompts from single-table items?', 'ما السمة المميزة لأسئلة الاستدلال متعدد المصادر؟', 'Synthesizing 2 or 3 tabbed sources (memos, tables, charts) under one scenario', 'دمج مصدرين أو ثلاثة تبويبات من مذكرات وجداول ورسوم معاً', [('Solving unrelated pure algebra equations', 'حل معادلات جبرية منفصلة'), ('Writing a 300-word synthesis essay', 'كتابة مقال تحليلي من ٣٠٠ كلمة'), ('Using external industry knowledge outside the tabs', 'الاعتماد على معلومات خارجية من خارج التبويبات')], 'MSR requires combining information across 2-3 tabs without inventing outside assumptions.', 'يتطلب الاستدلال متعدد المصادر الربط بين ٢ إلى ٣ تبويبات دون افتراضات خارجية.'),
                ('explains why an "Always No" outcome in Data Sufficiency is sufficient?', 'لماذا تعد النتيجة "لا دائماً" كافية في أسئلة كفاية البيانات؟', 'It yields one deterministic answer (No) for every valid case', 'لأنها تعطي إجابة حتمية واحدة (لا) لجميع الحالات الممكنة', [('Because No answers receive half credit', 'لأن الإجابة بلا تنال نصف درجة'), ('Because Statement (2) overrides Statement (1)', 'لأن العبارة الثانية تلغي الأولى'), ('Only "Always Yes" counts as sufficient in DI', 'لأن نعم دائماً فقط هي الكافية')], 'In Yes/No DS, sufficiency means the question has a single unambiguous truth value—either Always Yes or Always No.', 'في أسئلة نعم/لا تكفي العبارة إذا أعطت جواباً قطعياً واحداً سواء كان نعم دائماً أو لا دائماً.'),
                ('penalizes a candidate most severely when the 45-minute DI clock expires?', 'ما التصرف الأشد خصماً للدرجة عند انتهاء وقت تحليل البيانات (٤٥ دقيقة)؟', 'Leaving remaining DI questions unanswered', 'ترك الأسئلة المتبقية دون إجابة', [('Using 2 of 3 allowed Bookmark edits', 'استخدام تعديلين من أصل ٣ تعديلات'), ('Completing Q20 with an educated guess', 'تخمين السؤال الأخير عند ضيق الوقت'), ('Sorting a table column multiple times', 'فرز أعمدة الجدول عدة مرات')], 'Unanswered prompts incur a heavy completion penalty compared to submitting educated guesses.', 'ترك الأسئلة دون إجابة يفرض عقوبة أكبر بكثير من التخمين المدروس عند انتهاء الوقت.'),
            ]
            tail_e, tail_a, ans_e, ans_a, d_list, se, sa = rules[vi]
            conds = [
                f'official GMAT Focus Data Insights briefing covers section administration protocol {chr(65 + vi)}',
                f'candidates review Data Insights exam rule {chr(65 + vi)} for the 20-item, 45-minute section',
                f'orientation handbook item {chr(65 + vi)} outlines official GMAC Data Insights policy',
                f'test-day guidelines specify Data Insights rule {chr(65 + vi)} on the computer-adaptive interface',
                f'exam preparation protocol {chr(65 + vi)} clarifies Data Insights administration rules',
            ]
            asks = [
                f'the accurate rule explaining what {tail_e}',
                f'which statement correctly specifies what {tail_e}',
                f'the official GMAC policy stating what {tail_e}',
                f'which option accurately describes what {tail_e}',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'ضمن الدليل الإرشادي لاختبار GMAT Focus لقسم تحليل البيانات لدى {org_ar}، {tail_a}'
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)

        elif sub == 3:
            # Two-way table of DI format time allocation (20 Qs total)
            n_ds = 5 + (vi % 3)
            n_tg = 7 + ((vi // 2) % 3)
            n_tm = 20 - n_ds - n_tg
            m_ds = 90 + (vi % 4) * 10
            m_tg = 120 + ((vi + 1) % 4) * 10
            m_tm = 150 + ((vi + 2) % 4) * 15
            tot_sec = n_ds * m_ds + n_tg * m_tg + n_tm * m_tm
            ans_s = f'\\({tot_sec}\\)'
            dists = distinct_int_distractors(tot_sec, [-120, 120, 240], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {tot_sec}'
            fig = {
                'type': 'two_way_table',
                'corner': 'DI Format',
                'rows': ['Data Sufficiency', 'Table & Graphics', 'TPA & MSR'],
                'cols': ['Item Count', 'Target Time (s/Q)'],
                'data': [[str(n_ds), str(m_ds)], [str(n_tg), str(m_tg)], [str(n_tm), str(m_tm)]],
                'caption': f'{org_en} DI Pacing Allocation Schedule',
            }
            conds = [
                f'the pacing table partitions 20 DI questions into {n_ds} DS, {n_tg} Table/Graphics, and {n_tm} TPA/MSR items at {m_ds} s, {m_tg} s, and {m_tm} s each',
                f'a study table schedules {n_ds} DS ({m_ds} s/Q), {n_tg} Table/GI ({m_tg} s/Q), and {n_tm} TPA/MSR ({m_tm} s/Q) prompts',
                f'the two-way pacing table pairs format counts ({n_ds}, {n_tg}, {n_tm}) with target seconds ({m_ds}, {m_tg}, {m_tm})',
                f'time-budget entries in the table assign {m_ds} s, {m_tg} s, and {m_tm} s across {n_ds}, {n_tg}, and {n_tm} items',
                f'the DI planning table logs target response durations across all 20 scheduled items',
            ]
            asks = [
                'total planned section time in seconds',
                'exact aggregate seconds budgeted across all 20 items',
                'summed pacing duration in seconds from the table',
                'combined time target in seconds for the 20-question set',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يوضح جدول توزيع الوقت لدى {org_ar} عدد أسئلة صيغ تحليل البيانات وزمن كل سؤال بالثانية. ما إجمالي الوقت المخطط له بالثانية لجميع الأسئلة الـ ٢٠؟'
            se = f'Multiply counts by seconds: \\({n_ds}({m_ds}) + {n_tg}({m_tg}) + {n_tm}({m_tm}) = {tot_sec}\\text{{ s}}\\).'
            sa = f'بضرب عدد كل صيغة في زمنها ثم الجمع نحصل على {tot_sec} ثانية.'

        elif sub == 4:
            # On-screen calculator sequential percent compounding (2 steps)
            base_v = 400 + vi * 50
            p1 = 10 + (vi % 4) * 5
            p2 = 20 - (vi % 3) * 5
            # Exact integer result: base_v * (100 + p1) * (100 - p2) / 10000
            # Ensure base_v divisible by 400 -> base_v = 400 * mult
            base_v = 400 * (2 + (vi % 5)) + (vi // 5) * 200
            num_val = base_v * (100 + p1) * (100 - p2)
            # Make sure divisible by 10000: if not, compute exact Rational
            r_ans = sp.Rational(num_val, 10000)
            ans_s = fmt_frac(r_ans) if r_ans.q != 1 else f'\\({r_ans.p}\\)'
            if r_ans.q == 1:
                dists = distinct_int_distractors(r_ans.p, [-20, 20, base_v * (p1 - p2) // 100 - r_ans.p if base_v * (p1 - p2) // 100 != 0 else 45], allow_neg=False)
            else:
                dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'an index starts at {base_v}, rises by {p1}% in Quarter 1, and then declines by {p2}% in Quarter 2 using the DI on-screen calculator',
                f'sequential updates raise baseline {base_v} by {p1}% before reducing the interim value by {p2}%',
                f'starting from {base_v}, an analyst applies a +{p1}% adjustment followed by a -{p2}% adjustment',
                f'baseline reading {base_v} experiences a {p1}% increase and subsequently a {p2}% decrease',
                f'a DI metric of {base_v} grows {p1}% and then contracts {p2}% over two periods',
            ]
            asks = [
                'exact resulting final value',
                'net adjusted figure after both percentage steps',
                'final calculator output after the two sequential changes',
                'exact end-of-period index value',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'بدأت قيمة مؤشر عند {base_v} لدى {org_ar}، ثم ارتفعت بنسبة {p1}% ثم انخفضت بنسبة {p2}%. باستخدام الحاسبة، ما القيمة النهائية الدقيقة؟'
            se = f'Multiply sequentially: \\({base_v} \\times {1 + p1/100:.2f} \\times {1 - p2/100:.2f} = {ans_s[2:-2]}\\).'
            sa = f'بضرب القيمة الابتدائية في معامل الزيادة ثم معامل النقصان نحصل على {ans_s}.'

        elif sub == 5:
            # Table of Bookmark & Review scores under 0..3 edits / blank penalties
            base_sc = 76 + (vi % 6)
            u_cnt = 1 + (vi % 4)
            pen = 2
            gain = 1 + (vi % 2)
            net_sc = base_sc - u_cnt * pen + gain
            ans_s = f'\\({net_sc}\\)'
            dists = distinct_int_distractors(net_sc, [-gain, u_cnt * pen, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_sc}'
            fig = {
                'type': 'table',
                'caption': f'{org_en} DI Review & Penalty Log',
                'headers': ['Metric', 'Points Impact'],
                'rows': [
                    ['Initial Pace Score', str(base_sc)],
                    [f'{u_cnt} Unanswered Penalty', str(-u_cnt * pen)],
                    ['Bookmark Review Recovery', f'+{gain}'],
                ],
            }
            conds = [
                f'the review table logs base score {base_sc}, a {u_cnt}-item timeout deduction of -{u_cnt * pen}, and a +{gain} Bookmark gain',
                f'scoring entries in the table combine pace {base_sc}, unanswered penalty -{u_cnt * pen}, and review edit gain +{gain}',
                f'the Data Insights scoring table lists initial mark {base_sc}, blank deduction -{u_cnt * pen}, and review boost +{gain}',
                f'according to the evaluation table, a {base_sc} baseline receives -{u_cnt * pen} for {u_cnt} blank items plus +{gain} from edits',
                f'table rows tally starting pace {base_sc} adjusted by -{u_cnt * pen} and +{gain}',
            ]
            asks = [
                'net final DI section score',
                'resulting scaled DI mark on the 60-90 scale',
                'adjusted Data Insights score after all table entries',
                'combined post-review DI score',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول التقييم لدى {org_ar} درجة البداية {base_sc} مع خصم -{u_cnt * pen} لترك {u_cnt} أسئلة وإضافة +{gain} من المراجعة. ما الدرجة النهائية؟'
            se = f'Combine table adjustments: \\({base_sc} - {u_cnt * pen} + {gain} = {net_sc}\\).'
            sa = f'بجمع تعديلات الجدول: \\({base_sc} - {u_cnt * pen} + {gain} = {net_sc}\\).'

        elif sub == 6:
            # Data Sufficiency orientation: distinguishing Value vs Yes/No traps
            scenarios = [
                ('determines whether \\(n\\) is even by showing \\(n = 2k + 1\\)', 'يُثبت أن \\(n = 2k + 1\\)', 'Always No, which IS sufficient', 'لا دائماً، وهي كافية تماماً', [('Insufficient because the answer is No', 'غير كافية لأن الإجابة لا'), ('Requires Statement (2) to confirm Yes', 'تحتاج العبارة الثانية لتأكيد نعم'), ('Indeterminate across odd integers', 'غير محددة للأعداد الفردية')], 'A statement proving the answer is Always No settles a Yes/No prompt definitively and is sufficient.', 'العبارة التي تثبت أن الإجابة لا دائماً تحسم سؤال نعم/لا وتعد كافية.'),
                ('asks "What is \\(x\\)?" and yields \\(x^2 = 16\\) from Statement (1)', 'يسأل عن قيمة \\(x\\) وتعطي العبارة \\(x^2 = 16\\)', 'Insufficient because \\(x\\) has two values (\\(4\\) and \\(-4\\))', 'غير كافية لأن للمتغير قيمتين (٤ و-٤)', [('Sufficient because \\(4\\) is positive', 'كافية لأن ٤ موجب'), ('Sufficient on Data Insights calculators', 'كافية عند استخدام الحاسبة'), ('Always Yes under GMAT rules', 'نعم دائماً حسب قواعد الاختبار')], 'Value Data Sufficiency demands one unique numerical value; two distinct solutions mean insufficient.', 'أسئلة القيمة في كفاية البيانات تتطلب قيمة عددية وحيدة، ووجود حلين يعني عدم الكفاية.'),
                ('asks "Is \\(y \\gt 5\\)?" when Statement (1) yields \\(y = 3\\) or \\(y = 8\\)', 'يسأل هل \\(y \\gt 5\\) وتعطي العبارة احتمالين ٣ أو ٨', 'Insufficient because both No and Yes remain possible', 'غير كافية لأن نعم ولا ممكنتان معاً', [('Sufficient because 8 exceeds 5', 'كافية لأن ٨ أكبر من ٥'), ('Sufficient when averaged to 5.5', 'كافية لأن المتوسط ٥.٥'), ('Sufficient if Statement (2) is ignored', 'كافية عند تجاهل العبارة الثانية')], 'If one allowed case gives No and another gives Yes, the statement is insufficient.', 'إذا سمحت العبارة بحالتي نعم ولا معاً فإنها غير كافية.'),
                ('asks "Is \\(p\\) prime?" when Statement (1) alone suffices and Statement (2) alone suffices', 'يسأل هل \\(p\\) أولي حيث كل عبارة وحدها كافية', 'Each statement ALONE is sufficient (D)', 'كل من العبارتين منفردة كافية بمفردها', [('Both statements TOGETHER are required (C)', 'العبارتان معاً مطلوبة'), ('Statement (1) ALONE suffices only (A)', 'العبارة الأولى وحدها كافية'), ('Neither statement is sufficient (E)', 'المعطيات غير كافية')], 'When S1 works independently and S2 works independently, the correct DS choice is Each statement ALONE.', 'عندما تكفي الأولى وحدها وتكفي الثانية وحدها فالاختيار الصحيح هو كل منهما منفردة كافية.'),
                ('asks what logical rule governs Statement (1) and Statement (2) in every valid Data Sufficiency item', 'ما القاعدة المنطقية الحاكمة لعبارتي كفاية البيانات؟', 'Statements (1) and (2) never contradict each other in a valid GMAT prompt', 'العبارتان (١) و(٢) لا تتناقضان أبداً في أي سؤال صحيح', [('Statement (2) overrides Statement (1) if they conflict', 'العبارة الثانية تلغي الأولى عند التعارض'), ('Contradictory statements default to Option E', 'التناقض يعني اختيار E دائماً'), ('Candidates pick the larger number', 'يختار المتقدم القيمة الأكبر')], 'Official GMAT DS statements are mathematically consistent whenever combined.', 'العبارتان في كفاية البيانات متسقتان رياضياً دائماً ولا تتناقضان.'),
            ]
            sc_e, sc_a, ans_e, ans_a, d_list, se, sa = scenarios[vi % 5]
            conds = [
                f'a Data Sufficiency orientation exercise {vi + 1} {sc_e}',
                f'during DI diagnostic drill {vi + 1}, an item {sc_e}',
                f'evaluating DS sufficiency logic case {vi + 1} that {sc_e}',
                f'a training checkpoint ({vi + 1}) checks a DS prompt that {sc_e}',
                f'under GMAC Data Sufficiency logic ({vi + 1}), a scenario {sc_e}',
            ]
            asks = [
                'correct sufficiency conclusion',
                'valid Data Sufficiency classification',
                'exact GMAC sufficiency verdict',
                'accurate logical evaluation',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في تمرين تأهيلي لكفاية البيانات لدى {org_ar} ({sc_a})، ما الحكم المنطقي الصحيح؟'
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)

        elif sub == 7:
            # Bar chart of DI 5-format scores / items -> total accurate or % difference
            v_ds = 2 + (vi % 4)
            v_ta = 2 + (vi // 4)
            v_gi = 3 + ((vi + 1) % 3)
            v_tp = 1 + ((vi + 2) % 3)
            v_ms = 2 + (vi % 2)
            tot_corr = v_ds + v_ta + v_gi + v_tp + v_ms
            pct_acc = tot_corr * 5  # out of 20 items -> *5 gives %!
            ans_s = f'\\({pct_acc}\\)'
            dists = distinct_int_distractors(pct_acc, [-10, 5, 15], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {pct_acc}'
            fig = {
                'type': 'bars',
                'title': f'{SHORT_ORGS[(k + 5) % len(SHORT_ORGS)]} DI Correct Counts ({v_ds}-{v_ta}-{v_gi}-{v_tp}-{v_ms})',
                'xlabel': 'DI Format',
                'ylabel': 'Correct Items',
                'bars': [
                    {'label': 'DS', 'value': v_ds},
                    {'label': 'TA', 'value': v_ta},
                    {'label': 'GI', 'value': v_gi},
                    {'label': 'TPA', 'value': v_tp},
                    {'label': 'MSR', 'value': v_ms},
                ],
            }
            conds = [
                f'the bar chart logs correct answers out of 20 total DI questions across DS ({v_ds}), TA ({v_ta}), GI ({v_gi}), TPA ({v_tp}), and MSR ({v_ms})',
                f'five format bars show {v_ds}, {v_ta}, {v_gi}, {v_tp}, and {v_ms} accurate responses across a 20-item DI section',
                f'diagnostic bars break down {tot_corr} correct DI items out of 20 across the five question formats',
                f'format accuracy bars tally {v_ds} DS, {v_ta} TA, {v_gi} GI, {v_tp} TPA, and {v_ms} MSR correct out of 20',
                f'a 20-question DI bar summary plots correct counts ({v_ds}, {v_ta}, {v_gi}, {v_tp}, {v_ms})',
            ]
            asks = [
                'overall accuracy percentage (omit % sign) across the 20 items',
                'exact integer percent of the 20 DI questions answered correctly',
                'total percentage score (written without %) on the 20-item set',
                'combined percent correct (no % symbol)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المخطط البياني لدى {org_ar} عدد الإجابات الصحيحة في صيغ تحليل البيانات الخمس من أصل ٢٠ سؤالاً. ما النسبة المئوية الإجمالية للإجابات الصحيحة (دون رمز ٪)؟'
            se = f'Sum correct items: \\({v_ds}+{v_ta}+{v_gi}+{v_tp}+{v_ms} = {tot_corr}\\); out of 20 gives \\({tot_corr}/20 = {pct_acc}\\%\\).'
            sa = f'مجموع الإجابات الصحيحة {tot_corr} من أصل ٢٠ أي بنسبة {pct_acc}%.'

        elif sub == 8:
            # Scatter plot: Time vs DI score trend line prediction / residual
            m_sl = 1 + (vi % 3)
            b_it = 35 + (vi * 2) % 15
            x_t = 25 + (vi % 5) * 3
            y_pred = m_sl * x_t + b_it
            delta = (2 + (vi % 4)) * (-1 if vi % 2 else 1)
            y_obs = y_pred + delta
            ans_s = f'\\({delta}\\)'
            dists = distinct_int_distractors(delta, [-2 * delta, -3, 4], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {delta}'
            fig = {
                'type': 'scatter',
                'title': f'{SHORT_ORGS[(k + 7) % len(SHORT_ORGS)]} Pace vs Score',
                'xlabel': 'Review Time (min)',
                'ylabel': 'DI Scaled Score',
                'points': [
                    {'x': 15, 'y': 15 * m_sl + b_it + 1},
                    {'x': 20, 'y': 20 * m_sl + b_it - 2},
                    {'x': x_t, 'y': y_obs},
                    {'x': x_t + 6, 'y': (x_t + 6) * m_sl + b_it + 2},
                    {'x': x_t + 10, 'y': (x_t + 10) * m_sl + b_it - 1},
                ],
                'line': {'m': m_sl, 'b': b_it, 'color': 'var(--fig-amber)', 'label': f'Trend {m_sl}x+{b_it}'},
            }
            conds = [
                f'a scatter plot fits trend \\(\\hat{{y}} = {m_sl}x + {b_it}\\) to DI score versus review minutes with observed point \\(({x_t}, {y_obs})\\)',
                f'trend line \\(\\hat{{y}} = {m_sl}x + {b_it}\\) models DI score while candidate \\(x = {x_t}\\) achieves actual score {y_obs}',
                f'in the pace scatter plot, linear model \\(\\hat{{y}} = {m_sl}x + {b_it}\\) compares against observed point \\(({x_t}, {y_obs})\\)',
                f'the diagnostic scatter fit \\(\\hat{{y}} = {m_sl}x + {b_it}\\) records an observed DI score of {y_obs} at \\(x = {x_t}\\) minutes',
                f'fitted line \\(\\hat{{y}} = {m_sl}x + {b_it}\\) deviates vertically from plotted coordinate \\(({x_t}, {y_obs})\\)',
            ]
            asks = [
                f'signed residual (Actual minus Predicted) at \\(x = {x_t}\\)',
                f'vertical prediction gap \\(y - \\hat{{y}}\\) for \\(x = {x_t}\\)',
                f'difference between observed {y_obs} and trend prediction at \\(x = {x_t}\\)',
                f'exact score residual at \\(x = {x_t}\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في مخطط الانتشار لدى {org_ar} بمعادلة اتجاه \\(\\hat{{y}} = {m_sl}x + {b_it}\\)، ما قيمة الباقي العمودي (الفعلي ناقص المتوقع) عند \\(x = {x_t}\\) إذا كانت النتيجة الفعلية {y_obs}؟'
            se = f'Predicted score is \\({m_sl}({x_t}) + {b_it} = {y_pred}\\); residual is \\({y_obs} - {y_pred} = {delta}\\).'
            sa = f'الدرجة المتوقعة {y_pred}، والباقي العمودي هو {y_obs} − {y_pred} = {delta}.'

        elif sub == 9:
            # Required DI score for target 205-805 composite
            goal = 575 + vi * 20
            sec_needed = round(180 + ((goal - 205) / 600.0) * 90)
            q_k, v_k = 74 + (vi % 8), 75 + ((vi * 2) % 8)
            d_need = sec_needed - q_k - v_k
            ans_s = f'\\({d_need}\\)'
            dists = distinct_int_distractors(d_need, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {d_need}'
            conds = [
                f'reaching composite {goal} requires 3-section sum {sec_needed}, with Quant = {q_k} and Verbal = {v_k}',
                f'target score {goal} corresponds to section sum {sec_needed} while QR equals {q_k} and Verbal equals {v_k}',
                f'an MBA applicant aiming for {goal} needs section sum {sec_needed} given QR {q_k} and Verbal {v_k}',
                f'composite benchmark {goal} demands sum {sec_needed} across QR ({q_k}), Verbal ({v_k}), and DI',
                f'achieving overall mark {goal} requires total section points {sec_needed} when QR = {q_k} and Verbal = {v_k}',
            ]
            asks = [
                'exact Data Insights section score needed',
                'required DI mark on the 60-90 scale',
                'target DI score balancing the sum',
                'minimum DI section score meeting the goal',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'لتحقيق مجموع أقسام {sec_needed} بدرجة كلية {goal} لدى {org_ar} مع {q_k} في الكمي و{v_k} في اللفظي، ما درجة تحليل البيانات المطلوبة؟'
            se = f'Subtract QR and Verbal from sum: \\({sec_needed} - {q_k} - {v_k} = {d_need}\\).'
            sa = f'بطرح الكمي واللفظي من {sec_needed} تكون درجة تحليل البيانات المطلوبة {d_need}.'

        elif sub == 10:
            # Calculator weighted average precision
            w1 = 35 + (vi % 5) * 5
            w2 = 100 - w1
            v1 = 60 + (vi % 7) * 4
            v2 = 84 + ((vi * 3) % 6) * 2
            num_w = w1 * v1 + w2 * v2
            r_ans = sp.Rational(num_w, 100)
            ans_s = _fmt_cents(num_w)
            dists = _distinct_cents_distractors(num_w, [-150, 150, 300], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'on-screen calculator weights Segment A ({w1}% weight, score {v1}) and Segment B ({w2}% weight, score {v2})',
                f'a composite DI index assigns {w1}% weight to metric {v1} and {w2}% weight to metric {v2}',
                f'weighted evaluation combines {w1}% at {v1} with {w2}% at {v2}',
                f'an analyst enters {w1}% of {v1} plus {w2}% of {v2} into the DI calculator',
                f'weights {w1}% and {w2}% pair with respective scores {v1} and {v2}',
            ]
            asks = [
                'exact weighted average score',
                'combined weighted index value',
                'calculated weighted mean',
                'resulting weighted score across both segments',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'باستخدام الحاسبة لدى {org_ar} لحساب المتوسط الموزون لوزن {w1}% عند القيمة {v1} ووزن {w2}% عند القيمة {v2}، ما النتيجة الدقيقة؟'
            se = f'Compute \\(\\frac{{{w1}({v1}) + {w2}({v2})}}{{100}} = {ans_s[2:-2]}\\).'
            sa = f'بجمع حواصل ضرب الأوزان في القيم والقسمة على ١٠٠ ينتج {ans_s}.'

        elif sub == 11:
            # Table Analysis orientation: sort ascending by column -> find median row
            rows_n = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon']
            margins = [14 + vi, 29 + vi, 19 + vi, 34 + vi, 24 + vi]
            # rotate assignment so median isn't always same row
            rot = vi % 5
            assigned = [margins[(i + rot) % 5] for i in range(5)]
            pairs_rm = sorted(zip(assigned, rows_n))
            med_row = pairs_rm[2][1]
            other_rows = [r for _, r in pairs_rm if r != med_row][:3]
            ch, cha = place_choices(med_row, med_row, [(r, r) for r in other_rows], t_idx)
            fig = {
                'type': 'table',
                'caption': f'{org_en} Five-Unit Margin Overview',
                'headers': ['Division', 'Margin (%)', 'Volume (USD M)'],
                'rows': [[rows_n[i], str(assigned[i]), str(20 + i * 5 + vi)] for i in range(5)],
            }
            conds = [
                f'the sortable Margin table lists five divisions across Margin (%) and Volume (USD M)',
                f'sorting the five-row performance table ascending by Margin (%) orders the divisions from lowest to highest margin',
                f'a candidate uses the single-column sort menu on the Margin (%) column of the table',
                f'the five-division table displays Margin (%) values {assigned} across Alpha through Epsilon',
                f'arranging the table rows in ascending order of Margin (%) places one division strictly at the median',
            ]
            asks = [
                'division occupying the exact median (3rd) position after sorting ascending by Margin (%)',
                'row located in the middle (median) rank when sorted by Margin (%)',
                'median division by Margin (%) in the table',
                'middle-ranked division once sorted by Margin (%)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في جدول الهوامش لدى {org_ar}، إذا رُتبت الصفوف الخمسة تصاعدياً حسب عمود الهامش، فأي قسم يحتل الترتيب الوسيط (الثالث)؟'
            se = f'Sorted margins ascending: {[(r, m) for m, r in pairs_rm]}; the 3rd (median) entry is {med_row}.'
            sa = f'بعد ترتيب قيم الهامش تصاعدياً يقع القسم {med_row} في المرتبة الثالثة (الوسيط).'

        elif sub == 12:
            # Bookmark & Review remaining seconds per flagged prompt (up to 3 edits)
            flagged = 2 + (vi % 2)
            rem_s = 120 + vi * 30
            per_f = rem_s // flagged
            ans_s = f'\\({per_f}\\)'
            dists = distinct_int_distractors(per_f, [-20, 20, 45], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {per_f}'
            conds = [
                f'after submitting Q20 with {rem_s} seconds left, an examinee reviews {flagged} bookmarked items (within the 3-edit cap)',
                f'{rem_s} seconds remain for Bookmark & Review across {flagged} flagged DI prompts',
                f'having finished all 20 DI items with {rem_s} seconds on the clock, a test-taker inspects {flagged} bookmarked answers',
                f'final review allocates {rem_s} remaining seconds evenly across {flagged} flagged items',
                f'before the 3-edit review window closes, {rem_s} seconds cover {flagged} flagged questions',
            ]
            asks = [
                f'exact seconds available per bookmarked prompt',
                f'equal review time in seconds for each of the {flagged} flagged items',
                f'seconds budget per flagged question',
                f'average review seconds per bookmarked item',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'بعد إنهاء السؤال العشرين لدى {org_ar} وتبقي {rem_s} ثانية لمراجعة {flagged} أسئلة مميزة بعلامة مرجعية، كم ثانية تتاح لكل سؤال مميز؟'
            se = f'Divide remaining review seconds evenly: \\({rem_s} / {flagged} = {per_f}\\text{{ s}}\\).'
            sa = f'بقسمة {rem_s} ثانية على {flagged} أسئلة نحصل على {per_f} ثانية لكل سؤال.'

        elif sub == 13:
            # Two-way table: Correct vs Incorrect x Calculator Used vs Mental
            c_calc = 8 + (vi % 4)
            i_calc = 2 + (vi % 3)
            c_ment = 5 + ((vi + 1) % 3)
            i_ment = 20 - c_calc - i_calc - c_ment
            tot_calc = c_calc + i_calc
            r_pct = sp.Rational(c_calc * 100, tot_calc)
            ans_s = fmt_frac(r_pct)
            dists = distinct_frac_distractors(r_pct.p, r_pct.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_pct.p}, {r_pct.q})'
            fig = {
                'type': 'two_way_table',
                'corner': 'Method',
                'rows': ['Calculator Used', 'Mental Math'],
                'cols': ['Correct', 'Incorrect'],
                'data': [[str(c_calc), str(i_calc)], [str(c_ment), str(i_ment)]],
                'caption': f'{org_en} DI Calculator Usage Matrix',
            }
            conds = [
                f'the two-way table classifies 20 DI responses by method (Calculator vs Mental Math) and accuracy',
                f'accuracy table counts show {c_calc} correct and {i_calc} incorrect among calculator-assisted items',
                f'the response table records {c_calc} right and {i_calc} wrong when the on-screen calculator was used',
                f'rows in the two-way table split 20 DI items into Calculator Used ({c_calc}, {i_calc}) and Mental Math ({c_ment}, {i_ment})',
                f'evaluating conditional accuracy inside the DI calculator usage table',
            ]
            asks = [
                'percentage of Calculator-Used items answered correctly (omit % sign)',
                'exact percent accuracy among responses using the calculator (without %)',
                'conditional percent correct for the Calculator Used row (drop %)',
                'percentage correct given Calculator Used (no % symbol)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يصنف الجدول المزدوج لدى {org_ar} إجابات الأسئلة الـ ٢٠ حسب استخدام الحاسبة وصحة الإجابة. ما النسبة المئوية للدقة بين الأسئلة التي استُخدمت فيها الحاسبة (دون رمز ٪)؟'
            se = f'Row total for Calculator Used is \\({c_calc} + {i_calc} = {tot_calc}\\); accuracy is \\(\\frac{{{c_calc}}}{{{tot_calc}}} \\times 100 = {ans_s[2:-2]}\\).'
            sa = f'إجمالي صف الحاسبة {tot_calc}، وبقسمة {c_calc} عليه وضرب الناتج في ١٠٠ نحصل على {ans_s}.'

        elif sub == 14:
            # Structural orientation: MSR vs TPA rules & outside assumptions
            tpa_msr_cases = [
                ('an MSR tab omits inflation rates while asking whether real profit grew', 'يغفل تبويب الاستدلال متعدد المصادر معدل التضخم عند السؤال عن الربح الحقيقي', 'The relationship cannot be inferred from the tabs alone', 'لا يمكن استنتاج العلاقة من التبويبات وحدها', [('Assume a standard 2% annual inflation rate', 'افتراض تضخم سنوي ٢٪'), ('Pick the larger nominal revenue figure', 'اختيار أكبر قيمة اسمية'), ('Select whichever tab was opened last', 'اختيار التبويب المفتوح أخيراً')], 'Never import external economic assumptions not printed in the MSR tabs.', 'يُمنع استيراد افتراضات خارجية غير واردة في التبويبات.'),
                ('a Two-Part Analysis table asks for integer (X, Y) maximizing profit within a single shared pool', 'يطلب التحليل ثنائي الأجزاء زوجاً (X, Y) يحقق أعلى ربح من قائمة مشتركة', 'Both X and Y can select the same value unless stated mutually exclusive', 'يمكن اختيار نفس القيمة لكل من X و Y ما لم يُمنع صراحة', [('X and Y must always be distinct options', 'يجب اختلاف X و Y دائماً'), ('X must always be numerically larger than Y', 'يجب أن يكون X أكبر من Y دائماً'), ('Only one column needs to satisfy the constraint', 'يكفي تحقق الشرط في عمود واحد')], 'Unless exclusivity is specified, the same option from a shared pool may satisfy both parts.', 'ما لم يُذكر المنع، يجوز تكرار القيمة في جزأي التحليل الثنائي.'),
                ('a Graphics Interpretation prompt displays a scatter plot with a dotted line of best fit', 'يعرض تفسير الرسوم مخطط انتشار مع خط اتجاه متقطع', 'Read axis units and scale carefully before substituting into the trend', 'اقرأ وحدات المحاور ومقياس الرسم بدقة قبل التعويض', [('Ignore axis multipliers such as ($000s)', 'تجاهل مضاعفات المحاور'), ('Assume every plotted point lies on the trend line', 'افتراض وقوع كل النقاط على خط الاتجاه'), ('Round all values to the nearest 100 upfront', 'تقريب كل القيم لأقرب ١٠٠ مسبقاً')], 'Axis labels often contain scale multipliers (e.g. 000s or %) that shift magnitudes.', 'غالباً ما تحمل المحاور مضاعفات قياس يجب الانتباه لها.'),
                ('an MSR prompt contains three tabs: Email, Schedule, and Chart', 'يحتوي سؤال الاستدلال متعدد المصادر على ثلاثة تبويبات: بريد وجدول ومخطط', 'Check exceptions or footnotes in the Email tab against numbers in the Table/Chart', 'تحقق من الاستثناءات في تبويب البريد ومطابقتها مع الجدول والمخطط', [('Read only the Chart tab to save time', 'قراءة تبويب المخطط فقط'), ('Ignore footnotes marked with an asterisk', 'تجاهل الحواشي والهوامش'), ('Assume Email policy overrides mathematical arithmetic', 'افتراض إلغاء الحسابات')], 'MSR traps routinely hide eligibility caps or exclusions inside the memo/email tab.', 'تخفي أسئلة متعدد المصادر شروط الأهلية أو الاستثناءات داخل المذكرة.'),
                ('a Table Analysis prompt asks whether "Yes" holds for a subset of rows', 'يسأل تحليل الجداول عن تحقق شرط لصفوف محددة', 'Filter only rows meeting the stated criterion before computing averages or shares', 'حصر الصفوف المحققة للشرط أولاً قبل حساب المتوسط أو النسبة', [('Average across all rows regardless of filter', 'أخذ متوسط جميع الصفوف'), ('Assume rows are already pre-sorted alphabetically', 'افتراض أن الصفوف مرتبة مسبقاً'), ('Weight every row equally when totals differ', 'مساواة أوزان الصفوف عند اختلاف الأحجام')], 'Sorting brings target rows together so you include strictly the qualifying subset.', 'يساعد الفرز على عزل الصفوف المؤهلة بدقة قبل الحساب.'),
            ]
            cs_e, cs_a, ans_e, ans_a, d_list, se, sa = tpa_msr_cases[vi % 5]
            conds = [
                f'in Data Insights strategy scenario {vi + 1}, {cs_e}',
                f'reviewing best practice {vi + 1} for DI question types where {cs_e}',
                f'a strategy drill ({vi + 1}) highlights a situation where {cs_e}',
                f'under DI test-taking methodology ({vi + 1}), {cs_e}',
                f'an analytical check ({vi + 1}) examines what applies when {cs_e}',
            ]
            asks = [
                'sound analytical rule to follow',
                'valid Data Insights interpretation principle',
                'recommended strategy guideline',
                'accurate methodological conclusion',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في استراتيجية حل أسئلة تحليل البيانات لدى {org_ar} عندما {cs_a}، ما القاعدة المنهجية السليمة؟'
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)

        else:
            # sub == 15: Bar chart exact percentage share of highlighted bar in 4-bar total
            b_labels, x_lbl, y_lbl, chart_t = BAR_PERIODS[vi % len(BAR_PERIODS)]
            v1 = 20 + vi * 3
            v2 = 30 + (vi % 4) * 5
            v3 = 25 + ((vi + 2) % 4) * 5
            v4 = 25 + ((vi + 1) % 5) * 4
            tot_b = v1 + v2 + v3 + v4
            r_pct = sp.Rational(v4 * 100, tot_b)
            ans_s = fmt_frac(r_pct)
            dists = distinct_frac_distractors(r_pct.p, r_pct.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_pct.p}, {r_pct.q})'
            fig = {
                'type': 'bars',
                'title': f'{SHORT_ORGS[(k + 9) % len(SHORT_ORGS)]} {chart_t} ({v1}-{v4})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [
                    {'label': b_labels[0], 'value': v1},
                    {'label': b_labels[1], 'value': v2},
                    {'label': b_labels[2], 'value': v3},
                    {'label': b_labels[3], 'value': v4, 'highlight': True},
                ],
            }
            conds = [
                f'the bar chart reports {y_lbl.lower()} of {v1}, {v2}, {v3}, and {v4} across {b_labels[0]} to {b_labels[3]}',
                f'four bars sum to {tot_b} total units, with {b_labels[3]} contributing {v4}',
                f'visualizing {chart_t.lower()}, bars record {v1}, {v2}, {v3}, and {v4} over the four {x_lbl.lower()}s',
                f'the {x_lbl.lower()} chart plots {v1}, {v2}, {v3}, and highlighted bar {b_labels[3]} ({v4})',
                f'bar heights across {b_labels[0]}-{b_labels[3]} measure {v1}, {v2}, {v3}, and {v4}',
            ]
            asks = [
                f'exact percentage share of {b_labels[3]} in the four-bar total (omit % sign)',
                f'percent of combined volume contributed by {b_labels[3]} (without %)',
                f'proportion out of 100 attributable to {b_labels[3]} (no % symbol)',
                f'percentage share represented by {b_labels[3]}',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'من المخطط البياني لدى {org_ar}، ما النسبة المئوية لحصة {b_labels[3]} ({v4}) من إجمالي الأعمدة الأربعة ({tot_b}) دون كتابة رمز ٪؟'
            se = f'Total across all 4 bars is \\({tot_b}\\); share is \\(\\frac{{{v4}}}{{{tot_b}}} \\times 100 = {ans_s[2:-2]}\\).'
            sa = f'المجموع {tot_b}، وبقسمة {v4} على المجموع وضرب الناتج في ١٠٠ نحصل على {ans_s}.'

        item = _emit(
            tracker, start_idx + k, 'gmatdi-about', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Recall official GMAT Focus Data Insights rules (20 items, 45 min, on-screen calculator, 3 edits).',
                'Check units, denominators, and rounding requirements carefully before clicking.',
                'Use the on-screen calculator strategically when precise multi-step fractions or percentages appear.',
            ],
            [
                'تذكر قواعد قسم تحليل البيانات الرسمية (٢٠ سؤالاً، ٤٥ دقيقة، آلة حاسبة مدمجة، ٣ تعديلات).',
                'تحقق بدقة من الوحدات والمقامات وشروط التقريب قبل تأكيد الإجابة.',
                'وظف الآلة الحاسبة على الشاشة للحسابات الدقيقة متعددة الخطوات.',
            ],
            cert, fig,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 2. gmatdi-ds-algebra (160 items): DS — Algebra & Functions (20 x 8)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_ds_algebra_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 20
        vi = k // 20
        v1, v2 = VPAIR_POOL[vi % len(VPAIR_POOL)]
        org_en, org_ar = ORGS[(k * 3 + 1) % len(ORGS)]
        ctx_en, _ctx_ar = DS_DI_CONTEXTS[(vi + sub) % len(DS_DI_CONTEXTS)]

        c_a = 2 + (vi % 4)
        c_b = 3 + ((vi + 1) % 5)
        val_t = 11 + vi * 3 + (sub % 5)

        if sub == 0:  # S1: Proportional linear combination with constant offset
            outcome = 'S1'
            mult = 2 + (vi % 3)
            shift = 4 + vi
            rhs = mult * val_t + shift
            qs = [
                f'For real quantities \\({v1}\\) and \\({v2}\\), what is the exact value of \\({c_a}{v1} + {c_b}{v2}\\)?',
                f'Can the linear sum \\({c_a}{v1} + {c_b}{v2}\\) be uniquely evaluated?',
                f'Find the unique real number equal to \\({c_a}{v1} + {c_b}{v2}\\).',
                f'Determine the numerical value of \\({c_a}{v1} + {c_b}{v2}\\).',
            ]
            s1s = [
                f'\\({mult * c_a}{v1} + {mult * c_b}{v2} + {shift} = {rhs}\\)',
                f'The scaled relationship obeys \\({mult}({c_a}{v1} + {c_b}{v2}) = {rhs - shift}\\).',
                f'Adding {shift} to \\({mult}\\) times \\(({c_a}{v1} + {c_b}{v2})\\) yields {rhs}.',
                f'Budget equation satisfies \\({mult * c_a}{v1} + {mult * c_b}{v2} = {rhs - shift}\\).',
            ]
            s2s = [
                f'\\({v1} - 2{v2} = {vi + 3}\\)',
                f'Difference condition gives \\({v1} = 2{v2} + {vi + 3}\\).',
                f'Linear offset satisfies \\({v1} - 2{v2} = {vi + 3}\\).',
                f'Variable spread fixes \\({v1} - 2{v2} = {vi + 3}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للمتغيرين الحقيقيين \\({v1}\\) و\\({v2}\\) لدى {org_ar}، ما قيمة \\({c_a}{v1} + {c_b}{v2}\\)؟\n(١) \\({mult * c_a}{v1} + {mult * c_b}{v2} + {shift} = {rhs}\\)\n(٢) \\({v1} - 2{v2} = {vi + 3}\\)'
            se = f'Subtract {shift} and divide Statement (1) by {mult} to get \\({c_a}{v1} + {c_b}{v2} = {val_t}\\) uniquely; Statement (2) leaves infinitely many solutions.'
            sa = f'بطرح {shift} والقسمة على {mult} في العبارة (١) نجد القيمة الوحيدة {val_t}، بينما (٢) غير كافية.'

        elif sub == 1:  # S1: Difference of squares cancellation for distinct variables
            outcome = 'S1'
            p_val = 9 + vi * 2
            q_val = 14 + vi * 3
            qs = [
                f'If \\({v1} \\neq {v2}\\) are real numbers, what is the value of \\({v1} + {v2}\\)?',
                f'For distinct reals \\({v1} \\neq {v2}\\), find the exact sum \\({v1} + {v2}\\).',
                f'Given \\({v1} \\neq {v2}\\), determine \\({v1} + {v2}\\) uniquely.',
                f'Can you fix \\({v1} + {v2}\\) given real numbers \\({v1} \\neq {v2}\\)?',
            ]
            s1s = [
                f'\\({v1}^2 - {v2}^2 = {p_val}({v1} - {v2})\\)',
                f'Squared gap satisfies \\({v1}^2 - {v2}^2 - {p_val}({v1} - {v2}) = 0\\).',
                f'Factoring relation gives \\({v1}^2 - {v2}^2 = {p_val}{v1} - {p_val}{v2}\\).',
                f'Algebraic identity holds: \\(({v1} - {v2})({v1} + {v2}) = {p_val}({v1} - {v2})\\).',
            ]
            s2s = [
                f'\\({v1}{v2} = {q_val}\\)',
                f'The product of \\({v1}\\) and \\({v2}\\) equals {q_val}.',
                f'Multiplying \\({v1}\\) by \\({v2}\\) produces {q_val}.',
                f'Product constraint reads \\({v1}{v2} = {q_val}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\neq {v2}\\) عددين حقيقيين، فما قيمة \\({v1} + {v2}\\)؟\n(١) \\({v1}^2 - {v2}^2 = {p_val}({v1} - {v2})\\)\n(٢) \\({v1}{v2} = {q_val}\\)'
            se = f'Since \\({v1} - {v2} \\neq 0\\), dividing Statement (1) by \\({v1} - {v2}\\) yields \\({v1} + {v2} = {p_val}\\) uniquely; Statement (2) fixes only product.'
            sa = f'بما أن \\({v1} \\neq {v2}\\) فإن القسمة على \\({v1} - {v2}\\) في (١) تعطي \\({v1} + {v2} = {p_val}\\) مباشرة.'

        elif sub == 2:  # S1: Vertex minimum of quadratic f(t) = (t - h)^2 + k
            outcome = 'S1'
            k_min = 5 + vi * 2
            h_shift = 3 + vi
            qs = [
                f'For real constants \\(a\\) and \\(b\\), the function \\(f({v1}) = ({v1} - a)^2 + b\\) is defined for all real \\({v1}\\). What is the minimum value of \\(f({v1})\\)?',
                f'What is the least possible output of \\(f({v1}) = ({v1} - a)^2 + b\\) across real \\({v1}\\)?',
                f'Find the exact minimum value attained by \\(f({v1}) = ({v1} - a)^2 + b\\).',
                f'Determine the global minimum of the parabola \\(f({v1}) = ({v1} - a)^2 + b\\).',
            ]
            s1s = [
                f'\\(b = {k_min}\\)',
                f'Constant shift \\(b\\) equals {k_min}.',
                f'The vertical constant is fixed at \\(b = {k_min}\\).',
                f'Parameter \\(b\\) takes the value {k_min}.',
            ]
            s2s = [
                f'\\(a = {h_shift}\\)',
                f'The horizontal shift satisfies \\(a = {h_shift}\\).',
                f'Axis of symmetry parameter equals \\(a = {h_shift}\\).',
                f'Parameter \\(a\\) is given as {h_shift}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'الدالة \\(f({v1}) = ({v1} - a)^2 + b\\) معرفة على جميع الأعداد الحقيقية. ما القيمة الصغرى للدالة \\(f({v1})\\)؟\n(١) \\(b = {k_min}\\)\n(٢) \\(a = {h_shift}\\)'
            se = f'Because \\(({v1} - a)^2 \\ge 0\\) with equality at \\({v1} = a\\), the minimum is simply \\(b = {k_min}\\); Statement (2) fixes only the axis \\({v1} = a\\).'
            sa = f'القيمة الصغرى للدالة التربيعية في صورة الرأس تساوي الثابت \\(b\\)، لذا تكفي العبارة (١) وحدها.'

        elif sub == 3:  # S1: Exponential ratio g(t+2)/g(t)
            outcome = 'S1'
            r_sq = 4 + vi
            g0 = 10 + vi * 5
            t0 = 2 + (vi % 4)
            qs = [
                f'Function \\(g(t) = A \\cdot B^t\\) has positive constants \\(A, B\\). What is the ratio \\(\\frac{{g({t0 + 2})}}{{g({t0})}}\\)?',
                f'For exponential model \\(g(t) = A \\cdot B^t\\) (\\(A, B \\gt 0\\)), evaluate \\(g({t0 + 2}) / g({t0})\\).',
                f'Determine the exact quotient \\(\\frac{{g({t0 + 2})}}{{g({t0})}}\\) where \\(g(t) = A \\cdot B^t\\) with \\(A, B \\gt 0\\).',
                f'Compute \\(\\frac{{g({t0 + 2})}}{{g({t0})}}\\) for positive-parameter exponential \\(g(t) = A \\cdot B^t\\).',
            ]
            s1s = [
                f'\\(\\frac{{g(5)}}{{g(3)}} = {r_sq}\\)',
                f'Model outputs satisfy \\(g(5) = {r_sq}\\, g(3)\\).',
                f'Two steps ahead multiply output by {r_sq}: \\(g(5)/g(3) = {r_sq}\\).',
                f'Ratio at \\(t=5\\) vs \\(t=3\\) equals {r_sq}.',
            ]
            s2s = [
                f'\\(g(0) = {g0}\\)',
                f'Initial value at \\(t = 0\\) equals {g0}.',
                f'Starting constant reads \\(A = g(0) = {g0}\\).',
                f'At \\(t = 0\\), function value is {g0}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كانت \\(g(t) = A \\cdot B^t\\) بثوابت موجبة، فما قيمة \\(\\frac{{g({t0 + 2})}}{{g({t0})}}\\)؟\n(١) \\(\\frac{{g(5)}}{{g(3)}} = {r_sq}\\)\n(٢) \\(g(0) = {g0}\\)'
            se = f'Note \\(g(t+2)/g(t) = B^2\\) for all \\(t\\). Statement (1) fixes \\(B^2 = {r_sq}\\) directly; Statement (2) fixes only \\(A\\).'
            sa = f'النسبة تساوي \\(B^2\\) لجميع قيم \\(t\\)، فالعبارة (١) تحددها مباشرة بقيمة {r_sq}.'

        elif sub == 4:  # S2: Dependent equation trap in stem
            outcome = 'S2'
            m1, m2 = 2 + (vi % 3), 3 + ((vi + 1) % 4)
            y_val = 4 + vi
            x_val = 5 + vi
            rhs_s = m1 * x_val + m2 * y_val
            qs = [
                f'If \\({m1}{v1} + {m2}{v2} = {rhs_s}\\), what is the exact value of \\({v1}\\)?',
                f'Given linear constraint \\({m1}{v1} + {m2}{v2} = {rhs_s}\\), find \\({v1}\\).',
                f'Assuming \\({m1}{v1} + {m2}{v2} = {rhs_s}\\), determine the value of \\({v1}\\).',
                f'Suppose \\({m1}{v1} + {m2}{v2} = {rhs_s}\\); evaluate \\({v1}\\) uniquely.',
            ]
            s1s = [
                f'\\({2 * m1}{v1} + {2 * m2}{v2} = {2 * rhs_s}\\)',
                f'Scaling by 2 gives \\({2 * m1}{v1} + {2 * m2}{v2} = {2 * rhs_s}\\).',
                f'Equivalent identity \\({2 * m1}{v1} + {2 * m2}{v2} - {2 * rhs_s} = 0\\) holds.',
                f'Doubled linear equation reads \\({2 * m1}{v1} + {2 * m2}{v2} = {2 * rhs_s}\\).',
            ]
            s2s = [
                f'\\({v2} = {y_val}\\)',
                f'Second variable equals \\({v2} = {y_val}\\).',
                f'Parameter \\({v2}\\) is fixed at {y_val}.',
                f'Observation fixes \\({v2} = {y_val}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({m1}{v1} + {m2}{v2} = {rhs_s}\\)، فما قيمة \\({v1}\\)؟\n(١) \\({2 * m1}{v1} + {2 * m2}{v2} = {2 * rhs_s}\\)\n(٢) \\({v2} = {y_val}\\)'
            se = f'Statement (1) merely doubles the given equation (redundant, still two unknowns). Statement (2) substitutes \\({v2} = {y_val}\\) to solve \\({v1} = {x_val}\\).'
            sa = f'العبارة (١) تكافئ المعطى دون معلومة جديدة، بينما تعوض العبارة (٢) \\({v2} = {y_val}\\) فتحدد \\({v1} = {x_val}\\).'

        elif sub == 5:  # S2: Parallel line slope in coordinate plane
            outcome = 'S2'
            px, py = 2 + vi, 5 + vi * 2
            a_l, b_l, c_l = 3 + (vi % 4), 2 + ((vi + 1) % 3), 12 + vi * 3
            qs = [
                f'In the coordinate plane, line \\(L\\) passes through \\(({px}, {py})\\). What is the slope of line \\(L\\)?',
                f'Line \\(L\\) in the plane contains point \\(({px}, {py})\\). Determine the slope of \\(L\\).',
                f'Passing through \\(({px}, {py})\\), line \\(L\\) lies in the \\(xy\\)-plane. Find its slope.',
                f'If line \\(L\\) goes through \\(({px}, {py})\\), what unique number equals its slope?',
            ]
            s1s = [
                f'Line \\(L\\) crosses the vertical axis at a positive \\(y\\)-intercept.',
                f'The \\(y\\)-intercept of line \\(L\\) is strictly greater than 0.',
                f'Line \\(L\\) intersects the positive \\(y\\)-axis.',
                f'At \\(x = 0\\), the \\(y\\)-coordinate on line \\(L\\) is positive.',
            ]
            s2s = [
                f'Line \\(L\\) is parallel to the line \\({a_l}x + {b_l}y = {c_l}\\).',
                f'Line \\(L\\) never intersects the line \\({a_l}x + {b_l}y = {c_l}\\).',
                f'In the \\(xy\\)-plane, \\(L\\) runs parallel to \\({a_l}x + {b_l}y = {c_l}\\).',
                f'Line \\(L\\) shares the exact direction of \\({a_l}x + {b_l}y = {c_l}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'في المستوى الإحداثي يمر المستقيم \\(L\\) بالنقطة \\(({px}, {py})\\). ما ميل المستقيم \\(L\\)؟\n(١) يقطع المحور الصادي في قيمة موجبة.\n(٢) يوازي المستقيم \\({a_l}x + {b_l}y = {c_l}\\).'
            se = f'Statement (1) permits infinitely many lines through \\(({px}, {py})\\) with positive intercepts. Statement (2) forces slope \\(-{a_l}/{b_l}\\).'
            sa = f'العبارة (١) تسمح بميول لانهائية، بينما التوازي في (٢) يحدد الميل \\(-{a_l}/{b_l}\\) بدقة.'

        elif sub == 6:  # S2: Quadratic two distinct real roots (c < 0 with a > 0)
            outcome = 'S2'
            a_lead = 1 + (vi % 4)
            qs = [
                f'If \\(b\\) and \\(c\\) are real constants, does \\({a_lead}{v1}^2 + b{v1} + c = 0\\) have two distinct real roots?',
                f'For real parameters \\(b\\) and \\(c\\), are there exactly two distinct real solutions to \\({a_lead}{v1}^2 + b{v1} + c = 0\\)?',
                f'Does quadratic equation \\({a_lead}{v1}^2 + b{v1} + c = 0\\) (real \\(b, c\\)) yield two distinct real roots?',
                f'Verify whether \\({a_lead}{v1}^2 + b{v1} + c = 0\\) admits two unequal real solutions.',
            ]
            s1s = [
                f'\\({a_lead} + b + c \\gt 0\\)',
                f'Evaluating the quadratic at \\({v1} = 1\\) gives a positive value.',
                f'The coefficient sum satisfies \\({a_lead} + b + c \\gt 0\\).',
                f'Inequality \\(b + c \\gt -{a_lead}\\) holds.',
            ]
            s2s = [
                f'\\(c \\lt 0\\)',
                f'Constant term \\(c\\) is strictly negative.',
                f'The \\(y\\)-intercept \\(c\\) lies strictly below 0.',
                f'Parameter \\(c\\) satisfies \\(c \\lt 0\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للثابتين الحقيقيين \\(b\\) و\\(c\\)، هل للمعادلة \\({a_lead}{v1}^2 + b{v1} + c = 0\\) جذران حقيقيان مختلفان؟\n(١) \\({a_lead} + b + c \\gt 0\\)\n(٢) \\(c \\lt 0\\)'
            se = f'Statement (1) allows 0, 1, or 2 roots. Statement (2) with positive leading coefficient {a_lead} forces discriminant \\(b^2 - 4({a_lead})c \\gt b^2 \\ge 0\\) (Always Yes).'
            sa = f'بما أن المعامل الرئيس موجب فإن \\(c \\lt 0\\) في (٢) يجعل المميز موجباً حتماً فيوجد جذران حقيقيان مختلفان دائماً.'

        elif sub == 7:  # S2: Rational simplification (x^2 - d^2)/(x + d)
            outcome = 'S2'
            d_c = 2 + vi
            m_sum = 10 + vi * 2
            n_diff = 4 + vi
            qs = [
                f'If \\({v1} \\neq -{d_c}\\), what is the value of \\(\\frac{{{v1}^2 - {d_c**2}}}{{{v1} + {d_c}}}\\)?',
                f'For real \\({v1} \\neq -{d_c}\\), evaluate \\(\\frac{{{v1}^2 - {d_c**2}}}{{{v1} + {d_c}}}\\).',
                f'Determine the numerical value of \\(\\frac{{{v1}^2 - {d_c**2}}}{{{v1} + {d_c}}}\\) given \\({v1} \\neq -{d_c}\\).',
                f'Assuming \\({v1} \\neq -{d_c}\\), find the exact quotient \\(\\frac{{{v1}^2 - {d_c**2}}}{{{v1} + {d_c}}}\\).',
            ]
            s1s = [
                f'\\({v1} + {d_c} = {m_sum}\\)',
                f'The denominator equals {m_sum}.',
                f'Sum \\({v1} + {d_c}\\) evaluates to {m_sum}.',
                f'Divisor satisfies \\({v1} + {d_c} = {m_sum}\\).',
            ]
            s2s = [
                f'\\({v1} - {d_c} = {n_diff}\\)',
                f'Difference \\({v1} - {d_c}\\) equals {n_diff}.',
                f'Subtracting {d_c} from \\({v1}\\) yields {n_diff}.',
                f'Linear expression \\({v1} - {d_c}\\) is {n_diff}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\neq -{d_c}\\)، فما قيمة \\(\\frac{{{v1}^2 - {d_c**2}}}{{{v1} + {d_c}}}\\)؟\n(١) \\({v1} + {d_c} = {m_sum}\\)\n(٢) \\({v1} - {d_c} = {n_diff}\\)'
            se = f'Factor numerator: \\(\\frac{{({v1}-{d_c})({v1}+{d_c})}}{{{v1}+{d_c}}} = {v1} - {d_c}\\). Only Statement (2) directly fixes \\({v1} - {d_c} = {n_diff}\\).'
            sa = f'بتحليل البسط والاختصار يصبح المقدار \\({v1} - {d_c}\\)، لذا تكفي العبارة (٢) وحدها.'

        elif sub == 8:  # BOTH: 2x2 Linear pricing system
            outcome = 'BOTH'
            p_ans = 12 + vi * 2
            q_ans = 7 + vi
            a1, b1 = 2 + (vi % 3), 3 + (vi % 2)
            a2, b2 = 3 + (vi % 2), 2 + ((vi + 1) % 3)
            if a1 * b2 == a2 * b1:
                b2 += 1
            t1 = a1 * p_ans + b1 * q_ans
            t2 = a2 * p_ans + b2 * q_ans
            qs = [
                f'What is the unit price \\({v1}\\) (in dollars) of License A when paired with License B at \\({v2}\\) dollars?',
                f'Determine the exact dollar value of \\({v1}\\) given license prices \\({v1}\\) and \\({v2}\\).',
                f'Find the cost \\({v1}\\) per seat for Tier A alongside Tier B costing \\({v2}\\) per seat.',
                f'Evaluate the price \\({v1}\\) from the two subscription invoices.',
            ]
            s1s = [
                f'{a1} Tier A licenses and {b1} Tier B licenses cost \\${t1} total.',
                f'Invoice equation reads \\({a1}{v1} + {b1}{v2} = {t1}\\).',
                f'Purchasing {a1} units at \\({v1}\\) and {b1} units at \\({v2}\\) totals \\${t1}.',
                f'Contract bundle ({a1} of A, {b1} of B) bills \\${t1}.',
            ]
            s2s = [
                f'{a2} Tier A licenses and {b2} Tier B licenses cost \\${t2} total.',
                f'Second invoice equation satisfies \\({a2}{v1} + {b2}{v2} = {t2}\\).',
                f'Buying {a2} units of A and {b2} units of B sums to \\${t2}.',
                f'Alternate package ({a2} of A, {b2} of B) totals \\${t2}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما سعر الرخصة الأولى \\({v1}\\) بالدولار مع الرخصة الثانية \\({v2}\\)؟\n(١) \\({a1}{v1} + {b1}{v2} = {t1}\\)\n(٢) \\({a2}{v1} + {b2}{v2} = {t2}\\)'
            se = f'Each statement leaves one linear equation in two variables; combined determinant \\({a1*b2 - a2*b1} \\neq 0\\) uniquely fixes \\({v1} = {p_ans}\\).'
            sa = f'كل عبارة تعطي معادلة بمجهولين، ومعاً يشكلان نظاماً خطياً مستقلاً يحدد \\({v1} = {p_ans}\\).'

        elif sub == 9:  # BOTH: Arithmetic sequence term
            outcome = 'BOTH'
            a1 = 4 + vi * 2
            d_seq = 3 + (vi % 5)
            m_pos = 3 + (vi % 3)
            val_m = a1 + (m_pos - 1) * d_seq
            n_hi, n_lo = 8 + (vi % 3), 4
            diff_val = (n_hi - n_lo) * d_seq
            target_n = 12 + vi
            qs = [
                f'In arithmetic sequence \\(a_1, a_2, a_3, \\dots\\), what is the exact value of \\(a_{{{target_n}}}\\)?',
                f'Find term \\(a_{{{target_n}}}\\) of the arithmetic progression \\(a_1, a_2, a_3, \\dots\\).',
                f'Determine the {target_n}th term \\(a_{{{target_n}}}\\) in arithmetic sequence \\(\\{{a_n\\}}\\).',
                f'Compute \\(a_{{{target_n}}}\\) for the arithmetic sequence \\(a_1, a_2, \\dots\\).',
            ]
            s1s = [
                f'\\(a_{{{m_pos}}} = {val_m}\\)',
                f'The term at index {m_pos} equals {val_m}.',
                f'Sequence entry \\(a_{{{m_pos}}}\\) is fixed at {val_m}.',
                f'At position {m_pos}, the sequence records {val_m}.',
            ]
            s2s = [
                f'\\(a_{{{n_hi}}} - a_{{{n_lo}}} = {diff_val}\\)',
                f'Terms at indices {n_hi} and {n_lo} differ by {diff_val}.',
                f'The gap between \\(a_{{{n_hi}}}\\) and \\(a_{{{n_lo}}}\\) equals {diff_val}.',
                f'Subtracting \\(a_{{{n_lo}}}\\) from \\(a_{{{n_hi}}}\\) gives {diff_val}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'في المتتابعة الحسابية \\(a_1, a_2, a_3, \\dots\\)، ما قيمة الحد \\(a_{{{target_n}}}\\)؟\n(١) \\(a_{{{m_pos}}} = {val_m}\\)\n(٢) \\(a_{{{n_hi}}} - a_{{{n_lo}}} = {diff_val}\\)'
            se = f'Statement (1) leaves common difference \\(d\\) free; (2) fixes \\(d = {diff_val}/{n_hi - n_lo} = {d_seq}\\) without an anchor. Together \\(a_{{{target_n}}}\\) is unique.'
            sa = f'العبارة (١) تحدد حداً دون الأساس، و(٢) تحدد الأساس {d_seq} دون نقطة مرجعية، ودمجهما يحدد الحد المطلوب.'

        elif sub == 10:  # BOTH: Positive geometric sequence term
            outcome = 'BOTH'
            r_geo = 2 + (vi % 4)
            g2_val = 5 + vi * 3
            qs = [
                f'All terms of geometric sequence \\(g_1, g_2, g_3, \\dots\\) are positive. What is \\(g_4\\)?',
                f'In a positive-term geometric progression \\(\\{{g_n\\}}\\), find the fourth term \\(g_4\\).',
                f'Given positive geometric sequence \\(g_1, g_2, g_3, \\dots\\), determine \\(g_4\\).',
                f'Evaluate \\(g_4\\) for the positive geometric sequence \\(g_1, g_2, \\dots\\).',
            ]
            s1s = [
                f'\\(g_2 = {g2_val}\\)',
                f'The second term equals {g2_val}.',
                f'Entry \\(g_2\\) takes value {g2_val}.',
                f'At index 2, the sequence value is {g2_val}.',
            ]
            s2s = [
                f'\\(\\frac{{g_5}}{{g_3}} = {r_geo**2}\\)',
                f'Dividing term 5 by term 3 yields {r_geo**2}.',
                f'Ratio \\(g_5 / g_3\\) equals {r_geo**2}.',
                f'Two-step geometric multiplier is {r_geo**2}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'جميع حدود المتتابعة الهندسية \\(g_1, g_2, g_3, \\dots\\) موجبة. ما قيمة \\(g_4\\)؟\n(١) \\(g_2 = {g2_val}\\)\n(٢) \\(\\frac{{g_5}}{{g_3}} = {r_geo**2}\\)'
            se = f'Statement (2) fixes positive \\(r^2 = {r_geo**2} \\implies r = {r_geo}\\); combined with (1) \\(g_4 = g_2 \\cdot r^2 = {g2_val * r_geo**2}\\).'
            sa = f'تحدد (٢) مربع النسبة \\(r^2 = {r_geo**2}\\) وبضربه في \\(g_2\\) من (١) ينتج \\(g_4\\) بدقة.'

        elif sub == 11:  # BOTH: Quadratic f(x) = a x^2 + b x + c with f(0) fixed
            outcome = 'BOTH'
            c0 = 4 + vi
            v1_o = 9 + vi * 2
            v2_o = 5 + vi
            qs = [
                f'For quadratic function \\(f({v1}) = a{v1}^2 + b{v1} + {c0}\\), what is the exact value of \\(f(2)\\)?',
                f'Given \\(f({v1}) = a{v1}^2 + b{v1} + {c0}\\) with real constants \\(a, b\\), determine \\(f(2)\\).',
                f'Evaluate \\(f(2)\\) for the parabola \\(f({v1}) = a{v1}^2 + b{v1} + {c0}\\).',
                f'Find \\(f(2)\\) for real parameters \\(a, b\\) in \\(f({v1}) = a{v1}^2 + b{v1} + {c0}\\).',
            ]
            s1s = [
                f'\\(f(1) = {v1_o}\\)',
                f'At \\({v1} = 1\\), the function outputs {v1_o}.',
                f'Evaluating at 1 yields \\(f(1) = {v1_o}\\).',
                f'Point \\((1, {v1_o})\\) lies on the curve.',
            ]
            s2s = [
                f'\\(f(-1) = {v2_o}\\)',
                f'At \\({v1} = -1\\), the function outputs {v2_o}.',
                f'Evaluating at -1 yields \\(f(-1) = {v2_o}\\).',
                f'Point \\((-1, {v2_o})\\) lies on the curve.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للدالة التربيعية \\(f({v1}) = a{v1}^2 + b{v1} + {c0}\\)، ما قيمة \\(f(2)\\)؟\n(١) \\(f(1) = {v1_o}\\)\n(٢) \\(f(-1) = {v2_o}\\)'
            se = f'Each statement yields one equation in \\((a, b)\\); together \\(a+b={v1_o-c0}\\) and \\(a-b={v2_o-c0}\\) solve uniquely for \\(a, b\\), fixing \\(f(2)\\).'
            sa = f'كل عبارة تعطي معادلة في \\(a\\) و\\(b\\)، وبدمجهما نجد الثابتين ونحسب \\(f(2)\\) بدقة.'

        elif sub == 12:  # EACH: Ratio u/v equivalence
            outcome = 'EACH'
            r_num = 3 + vi
            r_den = 2 + (vi % 3)
            k_sh = 4 + vi
            # (u + k_sh*v)/v = r_num/r_den + k_sh -> let r_den = 1 or multiply cleanly:
            # Simpler: ratio u/v = int_r = 3 + vi!
            int_r = 3 + vi
            m_val = int_r + k_sh
            c_sc = 2 + (vi % 4)
            qs = [
                f'If \\({v1}\\) and \\({v2}\\) are nonzero real numbers, what is the value of \\(\\frac{{{v1}}}{{{v2}}}\\)?',
                f'For nonzero reals \\({v1}\\) and \\({v2}\\), evaluate the ratio \\({v1}/{v2}\\).',
                f'Determine the unique quotient \\(\\frac{{{v1}}}{{{v2}}}\\) assuming \\({v1}{v2} \\neq 0\\).',
                f'Find the exact ratio \\(\\frac{{{v1}}}{{{v2}}}\\) for nonzero real numbers \\({v1}, {v2}\\).',
            ]
            s1s = [
                f'\\(\\frac{{{v1} + {k_sh}{v2}}}{{{v2}}} = {m_val}\\)',
                f'Quotient identity reads \\(({v1} + {k_sh}{v2}) / {v2} = {m_val}\\).',
                f'Dividing \\({v1} + {k_sh}{v2}\\) by \\({v2}\\) produces {m_val}.',
                f'Linear ratio satisfies \\(\\frac{{{v1} + {k_sh}{v2}}}{{{v2}}} = {m_val}\\).',
            ]
            s2s = [
                f'\\({c_sc}{v1} = {c_sc * int_r}{v2}\\)',
                f'Proportional equation holds: \\({c_sc}{v1} - {c_sc * int_r}{v2} = 0\\).',
                f'Scaled equality gives \\({c_sc}{v1} = {c_sc * int_r}{v2}\\).',
                f'Multiple relation equates \\({c_sc}{v1}\\) to \\({c_sc * int_r}{v2}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) و\\({v2}\\) عددين حقيقيين غير صفريين، فما قيمة \\(\\frac{{{v1}}}{{{v2}}}\\)؟\n(١) \\(\\frac{{{v1} + {k_sh}{v2}}}{{{v2}}} = {m_val}\\)\n(٢) \\({c_sc}{v1} = {c_sc * int_r}{v2}\\)'
            se = f'Statement (1) simplifies to \\({v1}/{v2} + {k_sh} = {m_val} \\implies {int_r}\\); Statement (2) divides by \\({c_sc}{v2}\\) to give \\({int_r}\\). Each alone suffices.'
            sa = f'كل من (١) و(٢) بمفردها تثبت أن النسبة تساوي {int_r} بدقة.'

        elif sub == 13:  # EACH: Linear function slope / difference f(x2) - f(x1)
            outcome = 'EACH'
            m_val = 2 + vi
            p_step = 3 + (vi % 4)
            dx_gap = 5 + vi
            qs = [
                f'For linear function \\(f\\), what is the exact difference \\(f({dx_gap + 2}) - f(2)\\)?',
                f'Given a linear function \\(f\\), determine \\(f({dx_gap + 2}) - f(2)\\).',
                f'If \\(f(t) = mt + b\\) is linear, evaluate \\(f({dx_gap + 2}) - f(2)\\).',
                f'Compute the change \\(f({dx_gap + 2}) - f(2)\\) for linear function \\(f\\).',
            ]
            s1s = [
                f'\\(f({p_step + 1}) - f(1) = {p_step * m_val}\\)',
                f'Over any {p_step}-unit increase in input, \\(f\\) rises by {p_step * m_val}.',
                f'Linear increment satisfies \\(f({p_step + 1}) - f(1) = {p_step * m_val}\\).',
                f'Output advances by {p_step * m_val} across a step of {p_step}.',
            ]
            s2s = [
                f'The line \\(y = f(x)\\) is perpendicular to \\(x + {m_val}y = {10 + vi}\\).',
                f'Graph \\(y = f(x)\\) meets \\(x + {m_val}y = {10 + vi}\\) at a 90-degree angle.',
                f'Perpendicularity holds against the line \\(x + {m_val}y = {10 + vi}\\).',
                f'The slope of \\(y = f(x)\\) is the negative reciprocal of the slope of \\(x + {m_val}y = {10 + vi}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للدالة الخطية \\(f\\)، ما قيمة \\(f({dx_gap + 2}) - f(2)\\)؟\n(١) \\(f({p_step + 1}) - f(1) = {p_step * m_val}\\)\n(٢) المستقيم \\(y = f(x)\\) عمودي على \\(x + {m_val}y = {10 + vi}\\).'
            se = f'Both (1) and (2) independently determine slope \\(m = {m_val}\\), hence \\(f({dx_gap+2}) - f(2) = {dx_gap} \\cdot {m_val} = {dx_gap * m_val}\\).'
            sa = f'كل من (١) و(٢) بمفردها تحدد الميل {m_val} ومن ثم قيمة الفرق المطلوب.'

        elif sub == 14:  # EACH: Completing square vs |a - b| for (a - b)^2
            outcome = 'EACH'
            d_val = 4 + vi
            qs = [
                f'For real numbers \\({v1}\\) and \\({v2}\\), what is the exact value of \\(({v1} - {v2})^2\\)?',
                f'Determine the numerical value of \\(({v1} - {v2})^2\\) for real \\({v1}, {v2}\\).',
                f'Compute \\(({v1} - {v2})^2\\) given real parameters \\({v1}\\) and \\({v2}\\).',
                f'Evaluate the squared difference \\(({v1} - {v2})^2\\).',
            ]
            s1s = [
                f'\\({v1}^2 + {v2}^2 = {d_val**2} + 2{v1}{v2}\\)',
                f'Identity satisfies \\({v1}^2 - 2{v1}{v2} + {v2}^2 = {d_val**2}\\).',
                f'Rearranged quadratic expression equals \\({v1}^2 + {v2}^2 - 2{v1}{v2} = {d_val**2}\\).',
                f'Algebraic relation gives \\({v1}^2 + {v2}^2 = 2{v1}{v2} + {d_val**2}\\).',
            ]
            s2s = [
                f'\\(|{v1} - {v2}| = {d_val}\\)',
                f'The absolute gap between \\({v1}\\) and \\({v2}\\) is {d_val}.',
                f'Distance \\(|{v1} - {v2}|\\) equals {d_val}.',
                f'Magnitude of difference is \\(|{v1} - {v2}| = {d_val}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعددين الحقيقيين \\({v1}\\) و\\({v2}\\)، ما قيمة \\(({v1} - {v2})^2\\)؟\n(١) \\({v1}^2 + {v2}^2 = {d_val**2} + 2{v1}{v2}\\)\n(٢) \\(|{v1} - {v2}| = {d_val}\\)'
            se = f'(1) is literally \\(({v1}-{v2})^2 = {d_val**2}\\); (2) gives \\(|{v1}-{v2}|^2 = ({v1}-{v2})^2 = {d_val**2}\\). Each alone suffices.'
            sa = f'العبارة (١) تعطي المربع الكامل مباشرة، و(٢) بالتربيع تعطي القيمة نفسها، فكل منهما كافية وحدها.'

        elif sub == 15:  # EACH: Double root square vs monotonic odd cube
            outcome = 'EACH'
            r0 = 3 + vi
            qs = [
                f'If \\({v1}\\) is a real number, what is the unique value of \\({v1}\\)?',
                f'Determine the single real number satisfying the constraints for \\({v1}\\).',
                f'Find the exact value of real variable \\({v1}\\).',
                f'Can real parameter \\({v1}\\) be uniquely evaluated?',
            ]
            s1s = [
                f'\\({v1}^2 - {2 * r0}{v1} + {r0**2} = 0\\)',
                f'Quadratic equation reads \\({v1}^2 + {r0**2} = {2 * r0}{v1}\\).',
                f'Factoring gives \\(({v1} - {r0})^2 = 0\\).',
                f'Polynomial identity \\({v1}^2 - {2 * r0}{v1} + {r0**2} = 0\\) holds.',
            ]
            s2s = [
                f'\\({v1}^3 = {r0**3}\\)',
                f'Cubing \\({v1}\\) produces {r0**3}.',
                f'Real cubic equation satisfies \\({v1}^3 - {r0**3} = 0\\).',
                f'Third power of \\({v1}\\) equals {r0**3}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً حقيقياً، فما قيمة \\({v1}\\)؟\n(١) \\({v1}^2 - {2 * r0}{v1} + {r0**2} = 0\\)\n(٢) \\({v1}^3 = {r0**3}\\)'
            se = f'(1) factors to \\(({v1}-{r0})^2 = 0 \\implies {v1} = {r0}\\); (2) has only one real cube root \\({v1} = {r0}\\). Each alone suffices.'
            sa = f'للعبارة (١) جذر مكرر وحيد هو {r0}، وللعبارة (٢) جذر تكعيبي حقيقي وحيد هو {r0}.'

        elif sub == 16:  # NEITHER: Symmetric sum & product asking for asymmetric x - y
            outcome = 'NEITHER'
            r_hi = 8 + vi * 2
            r_lo = 3 + vi
            s_sum = r_hi + r_lo
            p_prod = r_hi * r_lo
            qs = [
                f'For real numbers \\({v1}\\) and \\({v2}\\), what is the exact value of \\({v1} - {v2}\\)?',
                f'Determine the signed difference \\({v1} - {v2}\\) for real \\({v1}, {v2}\\).',
                f'Find the unique value of \\({v1} - {v2}\\) across real \\({v1}\\) and \\({v2}\\).',
                f'Compute \\({v1} - {v2}\\) from the symmetric equations below.',
            ]
            s1s = [
                f'\\({v1} + {v2} = {s_sum}\\)',
                f'The sum of \\({v1}\\) and \\({v2}\\) equals {s_sum}.',
                f'Adding \\({v1}\\) and \\({v2}\\) totals {s_sum}.',
                f'Linear sum reads \\({v1} + {v2} = {s_sum}\\).',
            ]
            s2s = [
                f'\\({v1}{v2} = {p_prod}\\)',
                f'The product \\({v1}{v2}\\) equals {p_prod}.',
                f'Multiplying \\({v1}\\) by \\({v2}\\) yields {p_prod}.',
                f'Product equation reads \\({v1}{v2} = {p_prod}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعددين الحقيقيين \\({v1}\\) و\\({v2}\\)، ما قيمة \\({v1} - {v2}\\)؟\n(١) \\({v1} + {v2} = {s_sum}\\)\n(٢) \\({v1}{v2} = {p_prod}\\)'
            se = f'Both \\(({r_hi}, {r_lo})\\) and \\(({r_lo}, {r_hi})\\) satisfy both statements, yielding two opposite signs \\(\\pm {r_hi - r_lo}\\). Neither together suffices.'
            sa = f'الزوجان \\(({r_hi}, {r_lo})\\) و\\(({r_lo}, {r_hi})\\) يحققان المعطيين بقيمتين مختلفتين للفرق، لذا المعطيات غير كافية.'

        elif sub == 17:  # NEITHER: Quadratic with two positive roots under loose upper bound
            outcome = 'NEITHER'
            r1 = 2 + vi
            r2 = 6 + vi
            cap_v = r2 + 4
            qs = [
                f'If \\({v1} \\gt 0\\), what is the exact value of \\({v1}\\)?',
                f'Given positive real number \\({v1}\\), determine \\({v1}\\) uniquely.',
                f'Find the unique positive value equal to \\({v1}\\).',
                f'Identify the single positive solution \\({v1}\\).',
            ]
            s1s = [
                f'\\({v1}^2 - {r1 + r2}{v1} + {r1 * r2} = 0\\)',
                f'Quadratic equation satisfies \\({v1}^2 + {r1 * r2} = {r1 + r2}{v1}\\).',
                f'\\({v1}\\) solves \\(({v1} - {r1})({v1} - {r2}) = 0\\).',
                f'Polynomial relation \\({v1}^2 - {r1 + r2}{v1} + {r1 * r2} = 0\\) holds.',
            ]
            s2s = [
                f'\\({v1} \\lt {cap_v}\\)',
                f'Upper bound satisfies \\({v1} \\lt {cap_v}\\).',
                f'Quantity \\({v1}\\) lies strictly below {cap_v}.',
                f'Inequality \\({v1} \\le {cap_v - 1}\\) holds.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\gt 0\\)، فما قيمة \\({v1}\\)؟\n(١) \\({v1}^2 - {r1 + r2}{v1} + {r1 * r2} = 0\\)\n(٢) \\({v1} \\lt {cap_v}\\)'
            se = f'Both positive roots \\({v1} = {r1}\\) and \\({v1} = {r2}\\) are strictly less than {cap_v}, leaving \\({v1}\\) non-unique even when combined.'
            sa = f'الجذران الموجبان {r1} و{r2} كلاهما يحقق المتباينة في (٢)، لذا المعطيات غير كافية.'

        elif sub == 18:  # NEITHER: Equivalent linear equation pair
            outcome = 'NEITHER'
            a_c, b_c = 2 + (vi % 3), 5 + (vi % 4)
            rhs_v = 17 + vi * 3
            k_mul = 3 + (vi % 3)
            qs = [
                f'For real numbers \\({v1}\\) and \\({v2}\\), what is the value of \\({v2}\\)?',
                f'Determine the unique real value of \\({v2}\\) given real \\({v1}, {v2}\\).',
                f'Find \\({v2}\\) from the two algebraic statements.',
                f'Can real variable \\({v2}\\) be uniquely solved?',
            ]
            s1s = [
                f'\\({a_c}{v1} + {b_c}{v2} = {rhs_v}\\)',
                f'Linear equation states \\({a_c}{v1} + {b_c}{v2} = {rhs_v}\\).',
                f'Weighted sum satisfies \\({a_c}{v1} + {b_c}{v2} - {rhs_v} = 0\\).',
                f'Constraint reads \\({a_c}{v1} + {b_c}{v2} = {rhs_v}\\).',
            ]
            s2s = [
                f'\\({k_mul * a_c}{v1} + {k_mul * b_c}{v2} = {k_mul * rhs_v}\\)',
                f'Scaled equation obeys \\({k_mul * a_c}{v1} + {k_mul * b_c}{v2} = {k_mul * rhs_v}\\).',
                f'Multiplying \\(({a_c}{v1} + {b_c}{v2})\\) by {k_mul} produces {k_mul * rhs_v}.',
                f'Second constraint is \\({k_mul * a_c}{v1} + {k_mul * b_c}{v2} - {k_mul * rhs_v} = 0\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعددين الحقيقيين \\({v1}\\) و\\({v2}\\)، ما قيمة \\({v2}\\)؟\n(١) \\({a_c}{v1} + {b_c}{v2} = {rhs_v}\\)\n(٢) \\({k_mul * a_c}{v1} + {k_mul * b_c}{v2} = {k_mul * rhs_v}\\)'
            se = f'Statement (2) is exactly {k_mul} times Statement (1), representing the same line with infinitely many \\(({v1}, {v2})\\) pairs.'
            sa = f'العبارة (٢) هي مضاعف مباشر للعبارة (١)، فيبقى للنظام عدد لانهائي من الحلول.'

        else:  # NEITHER: 3-parameter quadratic with only 2 points
            outcome = 'NEITHER'
            y1_v = 5 + vi * 2
            y2_v = 11 + vi * 3
            qs = [
                f'Quadratic \\(P({v1}) = a{v1}^2 + b{v1} + c\\) has real constants \\(a, b, c\\). What is \\(P(3)\\)?',
                f'For \\(P({v1}) = a{v1}^2 + b{v1} + c\\) with real \\(a, b, c\\), find \\(P(3)\\).',
                f'Determine the value of \\(P(3)\\) for polynomial \\(P({v1}) = a{v1}^2 + b{v1} + c\\).',
                f'Compute \\(P(3)\\) given quadratic \\(P({v1}) = a{v1}^2 + b{v1} + c\\).',
            ]
            s1s = [
                f'\\(P(1) = {y1_v}\\)',
                f'At \\({v1} = 1\\), output equals {y1_v}.',
                f'Constraint reads \\(a + b + c = {y1_v}\\).',
                f'Curve passes through \\((1, {y1_v})\\).',
            ]
            s2s = [
                f'\\(P(2) = {y2_v}\\)',
                f'At \\({v1} = 2\\), output equals {y2_v}.',
                f'Constraint reads \\(4a + 2b + c = {y2_v}\\).',
                f'Curve passes through \\((2, {y2_v})\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'كثيرة الحدود \\(P({v1}) = a{v1}^2 + b{v1} + c\\) ذات ثوابت حقيقية، ما قيمة \\(P(3)\\)؟\n(١) \\(P(1) = {y1_v}\\)\n(٢) \\(P(2) = {y2_v}\\)'
            se = 'Three unknowns (a, b, c) cannot be fixed by only two points: adding \\(t(x-1)(x-2)\\) shifts \\(P(3)\\) by \\(2t\\) freely.'
            sa = 'تحديد دالة تربيعية يتطلب ثلاث نقاط مستقلة؛ وجود نقطتين فقط يترك \\(P(3)\\) غير محدد.'

        ch, cha = _ds_choices(outcome, k, t_idx)
        item = _emit(
            tracker, start_idx + k, 'gmatdi-ds-algebra', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Analyze Statement (1) alone first without carrying anything over from Statement (2).',
                'Beware of dependent equations (scaled multiples) that look like a second independent constraint.',
                'Check whether an algebraic expression collapses cleanly into the target without solving individual variables.',
            ],
            [
                'اختبر العبارة (١) منفردة تماماً قبل النظر إلى العبارة (٢).',
                'احذر من المعادلات المعتمدة التي تمثل مضاعفاً للمعادلة الأولى دون معلومة جديدة.',
                'تحقق مما إذا كان المطلوب يختصر مباشرة دون الحاجة لحساب كل متغير بمفرده.',
            ],
            None, None,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 3. gmatdi-ds-number-ineq (160 items): DS — Number Properties & Inequalities
# ══════════════════════════════════════════════════════════════════════════════

def build_di_ds_number_ineq_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 20
        vi = k // 20
        v1, v2 = VPAIR_POOL[vi % len(VPAIR_POOL)]
        org_en, org_ar = ORGS[(k * 5 + 2) % len(ORGS)]
        ctx_en, _ctx_ar = DS_DI_CONTEXTS[(vi + sub + 3) % len(DS_DI_CONTEXTS)]

        if sub == 0:  # S1: n(n^2 - 1) divisible by 24 when n odd
            outcome = 'S1'
            lo_n = 1 + vi * 2
            qs = [
                f'If \\({v1}\\) is a positive integer greater than {lo_n}, is \\({v1}({v1}^2 - 1)\\) divisible by 24?',
                f'For positive integer \\({v1} \\gt {lo_n}\\), does 24 divide \\({v1}({v1}^2 - 1)\\) evenly?',
                f'Must \\({v1}({v1}^2 - 1)\\) be a multiple of 24 for integer \\({v1} \\gt {lo_n}\\)?',
                f'Given integer \\({v1} \\gt {lo_n}\\), is the product \\(({v1} - 1){v1}({v1} + 1)\\) divisible by 24?',
            ]
            s1s = [
                f'\\({v1}\\) is an odd integer.',
                f'Dividing \\({v1}\\) by 2 leaves remainder 1.',
                f'Integer \\({v1}\\) is not divisible by 2.',
                f'Parity of \\({v1}\\) is odd.',
            ]
            s2s = [
                f'\\({v1}\\) is divisible by 3.',
                f'3 is a factor of \\({v1}\\).',
                f'Integer \\({v1}\\) leaves zero remainder upon division by 3.',
                f'\\({v1}\\) is a multiple of 3.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\gt {lo_n}\\) عدداً صحيحاً، فهل يقبل \\({v1}({v1}^2 - 1)\\) القسمة على ٢٤؟\n(١) \\({v1}\\) عدد فردي.\n(٢) \\({v1}\\) يقبل القسمة على ٣.'
            se = f'Consecutive integers \\(({v1}-1){v1}({v1}+1)\\) always contain a multiple of 3. Statement (1) makes \\({v1}-1\\) and \\({v1}+1\\) consecutive even numbers (product divisible by 8), guaranteeing divisibility by 24.'
            sa = 'ثلاثة أعداد متتالية تحوي مضاعفاً للعدد ٣ دائماً؛ وفردية العدد في (١) تجعل المجاورين زوجيين متتاليين يقبل ضربهما القسمة على ٨ فالمقدار يقبل على ٢٤.'

        elif sub == 1:  # S1: Quadratic inequality (x - L)(x - U) < 0 vs |x - a| < r
            outcome = 'S1'
            a_mid = 6 + vi * 2
            r_rad = 3 + (vi % 3)
            lo_b, hi_b = a_mid - r_rad, a_mid + r_rad
            qs = [
                f'For real number \\({v1}\\), is \\(|{v1} - {a_mid}| \\lt {r_rad}\\)?',
                f'Does real \\({v1}\\) satisfy the absolute inequality \\(|{v1} - {a_mid}| \\lt {r_rad}\\)?',
                f'Is the distance between \\({v1}\\) and {a_mid} strictly less than {r_rad}?',
                f'Must real variable \\({v1}\\) obey \\(|{v1} - {a_mid}| \\lt {r_rad}\\)?',
            ]
            s1s = [
                f'\\(({v1} - {lo_b})({v1} - {hi_b}) \\lt 0\\)',
                f'Product \\(({v1} - {lo_b})({v1} - {hi_b})\\) is strictly negative.',
                f'Interval condition \\({lo_b} \\lt {v1} \\lt {hi_b}\\) holds.',
                f'Real value \\({v1}\\) lies strictly between {lo_b} and {hi_b}.',
            ]
            s2s = [
                f'\\({v1} \\lt {hi_b}\\)',
                f'Upper inequality \\({v1} \\lt {hi_b}\\) applies.',
                f'Quantity \\({v1}\\) is strictly less than {hi_b}.',
                f'Parameter \\({v1}\\) sits below {hi_b}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعدد الحقيقي \\({v1}\\)، هل \\(|{v1} - {a_mid}| \\lt {r_rad}\\)؟\n(١) \\(({v1} - {lo_b})({v1} - {hi_b}) \\lt 0\\)\n(٢) \\({v1} \\lt {hi_b}\\)'
            se = f'Statement (1) is equivalent to \\({lo_b} \\lt {v1} \\lt {hi_b}\\), which is identically \\(|{v1} - {a_mid}| \\lt {r_rad}\\) (Always Yes); Statement (2) allows \\({v1} \\ll {lo_b}\\).'
            sa = f'العبارة (١) تكافئ \\({lo_b} \\lt {v1} \\lt {hi_b}\\) أي \\(|{v1}-{a_mid}|\\lt {r_rad}\\) يقيناً، بينما (٢) غير محدودة من الأسفل.'

        elif sub == 2:  # S1: Remainder of n^2 mod 8 for odd integer
            outcome = 'S1'
            lo_i = 2 + vi
            qs = [
                f'If \\({v1}\\) is an integer greater than {lo_i}, what is the remainder when \\({v1}^2\\) is divided by 8?',
                f'For integer \\({v1} \\gt {lo_i}\\), evaluate \\({v1}^2 \\bmod 8\\).',
                f'Determine the unique remainder left when \\({v1}^2\\) is divided by 8 (integer \\({v1} \\gt {lo_i}\\)).',
                f'Find the integer remainder upon dividing \\({v1}^2\\) by 8 for integer \\({v1} \\gt {lo_i}\\).',
            ]
            s1s = [
                f'\\({v1}\\) is not divisible by 2.',
                f'Integer \\({v1}\\) has odd parity.',
                f'Dividing \\({v1}\\) by 2 leaves remainder 1.',
                f'\\({v1}\\) is an odd integer.',
            ]
            s2s = [
                f'\\({v1}\\) is divisible by 3.',
                f'3 divides integer \\({v1}\\) evenly.',
                f'\\({v1}\\) is a positive multiple of 3.',
                f'Dividing \\({v1}\\) by 3 leaves no remainder.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1} \\gt {lo_i}\\) عدداً صحيحاً، فما باقي قسمة \\({v1}^2\\) على ٨؟\n(١) \\({v1}\\) عدد فردي.\n(٢) \\({v1}\\) يقبل القسمة على ٣.'
            se = f'Every odd integer \\(2m + 1\\) has square \\(4m(m+1) + 1 \\equiv 1 \\pmod 8\\) because \\(m(m+1)\\) is even. Statement (2) allows \\({v1}=3\\) (rem 1) and \\({v1}=6\\) (rem 4).'
            sa = 'مربع أي عدد فردي يترك باقي ١ عند القسمة على ٨ دائماً، بينما (٢) تعطي بواقي مختلفة.'

        elif sub == 3:  # S1: Sign deduction via x^3 * y^4 < 0
            outcome = 'S1'
            qs = [
                f'If \\({v1}\\) and \\({v2}\\) are nonzero real numbers, is \\({v1} \\lt 0\\)?',
                f'Given nonzero real quantities \\({v1}\\) and \\({v2}\\), must \\({v1}\\) be negative?',
                f'For \\({v1} \\neq 0\\) and \\({v2} \\neq 0\\), is \\({v1}\\) strictly less than zero?',
                f'Verify whether nonzero real variable \\({v1}\\) is negative.',
            ]
            s1s = [
                f'\\({v1}^3 {v2}^4 \\lt 0\\)',
                f'Product \\({v1}^3 {v2}^4\\) is strictly negative.',
                f'Inequality \\({v1}^3 {v2}^4 \\lt 0\\) holds.',
                f'Term \\({v1}^3 {v2}^4\\) lies strictly below zero.',
            ]
            s2s = [
                f'\\({v1}{v2} \\lt 0\\)',
                f'Product \\({v1}{v2}\\) is strictly negative.',
                f'Variables \\({v1}\\) and \\({v2}\\) have opposite signs.',
                f'Inequality \\({v1}{v2} \\lt 0\\) holds.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) و\\({v2}\\) عددين حقيقيين غير صفريين، فهل \\({v1} \\lt 0\\)؟\n(١) \\({v1}^3 {v2}^4 \\lt 0\\)\n(٢) \\({v1}{v2} \\lt 0\\)'
            se = f'Because \\({v2}^4 \\gt 0\\), Statement (1) forces \\({v1}^3 \\lt 0 \\implies {v1} \\lt 0\\) (Always Yes). Statement (2) allows \\({v1} \\gt 0, {v2} \\lt 0\\).'
            sa = f'القوة الزوجية \\({v2}^4\\) موجبة حتماً فتفرض (١) سالبية \\({v1}\\) يقيناً، بينما (٢) تحدد اختلاف الإشارة فقط.'

        elif sub == 4:  # S2: Units digit of (base)^k via k mod 4
            outcome = 'S2'
            base_d = [17, 23, 37, 43, 57, 63, 77, 83][vi]
            rem4 = 1 + (vi % 3)
            qs = [
                f'If \\({v1}\\) is a positive integer, what is the units digit of \\({base_d}^{{{v1}}}\\)?',
                f'For positive integer exponent \\({v1}\\), find the ones digit of \\({base_d}^{{{v1}}}\\).',
                f'Determine the unique units digit of \\({base_d}^{{{v1}}}\\) where \\({v1}\\) is a positive integer.',
                f'What single digit appears in the units place of \\({base_d}^{{{v1}}}\\)?',
            ]
            s1s = [
                f'\\({v1}\\) is an odd integer.',
                f'Exponent \\({v1}\\) leaves remainder 1 when divided by 2.',
                f'\\({v1}\\) is not a multiple of 2.',
                f'Integer \\({v1}\\) has odd parity.',
            ]
            s2s = [
                f'Dividing \\({v1}\\) by 4 leaves remainder {rem4}.',
                f'\\({v1} = 4m + {rem4}\\) for some non-negative integer \\(m\\).',
                f'Remainder of \\({v1}\\) modulo 4 equals {rem4}.',
                f'Integer \\({v1}\\) takes form \\(4m + {rem4}\\) (\\(m \\ge 0\\)).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً صحيحاً موجباً، فما خانة الآحاد للعدد \\({base_d}^{{{v1}}}\\)؟\n(١) \\({v1}\\) عدد فردي.\n(٢) باقي قسمة \\({v1}\\) على ٤ هو {rem4}.'
            se = f'The units digits of powers of {base_d} cycle with period 4. Statement (2) fixes \\({v1} \\bmod 4 = {rem4}\\), locking the units digit uniquely; (1) leaves two odd phases.'
            sa = f'دورة خانة الآحاد للأساس {base_d} طولها ٤، لذا تحدد العبارة (٢) الباقي على ٤ فتكفي وحدها.'

        elif sub == 5:  # S2: Same-sign product ab > 0 via |a+b| = |a| + |b|
            outcome = 'S2'
            c_min = 2 + vi
            qs = [
                f'If \\({v1}{v2} \\neq 0\\), is \\({v1}{v2} \\gt 0\\)?',
                f'For nonzero real numbers \\({v1}\\) and \\({v2}\\), do \\({v1}\\) and \\({v2}\\) share the same sign?',
                f'Given \\({v1} \\neq 0\\) and \\({v2} \\neq 0\\), must the product \\({v1}{v2}\\) be positive?',
                f'Verify whether \\({v1}{v2} \\gt 0\\) for nonzero real \\({v1}, {v2}\\).',
            ]
            s1s = [
                f'\\({v1} + {v2} \\gt {c_min}\\)',
                f'Sum \\({v1} + {v2}\\) strictly exceeds {c_min}.',
                f'Adding \\({v1}\\) and \\({v2}\\) gives more than {c_min}.',
                f'Inequality \\({v1} + {v2} \\gt {c_min}\\) holds.',
            ]
            s2s = [
                f'\\(|{v1} + {v2}| = |{v1}| + |{v2}|\\)',
                f'Absolute sum equals sum of absolute values: \\(|{v1} + {v2}| = |{v1}| + |{v2}|\\).',
                f'Triangle inequality holds with equality: \\(|{v1} + {v2}| = |{v1}| + |{v2}|\\).',
                f'Magnitude identity \\(|{v1} + {v2}| - |{v1}| = |{v2}|\\) holds.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}{v2} \\neq 0\\)، فهل \\({v1}{v2} \\gt 0\\)؟\n(١) \\({v1} + {v2} \\gt {c_min}\\)\n(٢) \\(|{v1} + {v2}| = |{v1}| + |{v2}|\\)'
            se = f'Statement (1) permits opposite signs (e.g. \\({c_min + 5}\\) and \\(-1\\)). In (2), triangle equality holds for nonzero numbers iff both share the exact same sign (Always Yes).'
            sa = 'تسمح (١) بإشارتين مختلفتين، بينما تساوي متباينة المثلث في (٢) لعددين غير صفريين لا يتحقق إلا إذا اتحدت إشارتاهما.'

        elif sub == 6:  # S2: Modular sum divisibility by 6
            outcome = 'S2'
            r1_m = 1 + (vi % 5)
            r2_m = 6 - r1_m
            qs = [
                f'If \\({v1}\\) and \\({v2}\\) are positive integers, is \\({v1} + {v2}\\) divisible by 6?',
                f'For positive integers \\({v1}\\) and \\({v2}\\), does 6 divide \\({v1} + {v2}\\) without remainder?',
                f'Must the sum \\({v1} + {v2}\\) be a multiple of 6 for positive integers \\({v1}, {v2}\\)?',
                f'Determine whether 6 divides \\({v1} + {v2}\\) evenly.',
            ]
            s1s = [
                f'Both \\({v1}\\) and \\({v2}\\) are divisible by 3.',
                f'Each of \\({v1}\\) and \\({v2}\\) is a multiple of 3.',
                f'3 divides both \\({v1}\\) and \\({v2}\\) evenly.',
                f'Neither \\({v1}\\) nor \\({v2}\\) leaves a remainder when divided by 3.',
            ]
            s2s = [
                f'Dividing \\({v1}\\) by 6 leaves remainder {r1_m}, and dividing \\({v2}\\) by 6 leaves remainder {r2_m}.',
                f'\\({v1} = 6a + {r1_m}\\) and \\({v2} = 6b + {r2_m}\\) for non-negative integers \\(a, b\\).',
                f'Remainders modulo 6 are {r1_m} for \\({v1}\\) and {r2_m} for \\({v2}\\).',
                f'Written mod 6, \\({v1} \\equiv {r1_m}\\) and \\({v2} \\equiv {r2_m}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) و\\({v2}\\) عددين صحيحين موجبين، فهل يقبل \\({v1} + {v2}\\) القسمة على ٦؟\n(١) كلاهما يقبل القسمة على ٣.\n(٢) باقي قسمة \\({v1}\\) على ٦ هو {r1_m} وباقي \\({v2}\\) على ٦ هو {r2_m}.'
            se = f'Statement (1) fails for \\((3, 6)\\). Statement (2) yields \\(({r1_m} + {r2_m}) \\bmod 6 = 0\\) (Always Yes).'
            sa = f'تسمح (١) بمجموع فردي غير قابل على ٦، بينما مجموع الباقيين في (٢) يساوي ٦ فيقبل القسمة على ٦ دائماً.'

        elif sub == 7:  # S2: Prime exponent divisibility by 12 (n^2 vs n trap)
            outcome = 'S2'
            qs = [
                f'If \\({v1}\\) is a positive integer, is \\({v1}\\) divisible by 12?',
                f'For positive integer \\({v1}\\), must 12 divide \\({v1}\\) without remainder?',
                f'Is positive integer \\({v1}\\) necessarily a multiple of 12?',
                f'Verify whether 12 is a factor of positive integer \\({v1}\\).',
            ]
            s1s = [
                f'\\({v1}^2\\) is divisible by 36.',
                f'36 divides \\({v1}^2\\) evenly.',
                f'Square \\({v1}^2\\) leaves zero remainder upon division by 36.',
                f'\\({v1}^2\\) is a multiple of 36.',
            ]
            s2s = [
                f'\\({v1}\\) is divisible by 4, and \\({v1}^2\\) is divisible by 9.',
                f'4 divides \\({v1}\\) evenly, while 9 divides \\({v1}^2\\) evenly.',
                f'\\({v1}/4\\) is an integer and \\({v1}^2/9\\) is an integer.',
                f'Integer \\({v1}\\) carries factor 4 while \\({v1}^2\\) carries factor 9.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً صحيحاً موجباً، فهل يقبل القسمة على ١٢؟\n(١) \\({v1}^2\\) يقبل القسمة على ٣٦.\n(٢) \\({v1}\\) يقبل القسمة على ٤، و\\({v1}^2\\) يقبل القسمة على ٩.'
            se = f'Statement (1) only forces \\(6 \\mid {v1}\\) (fails for 6). Statement (2) forces \\(4 \\mid {v1}\\) and \\(3 \\mid {v1}\\), so \\(12 \\mid {v1}\\) (Always Yes).'
            sa = 'تثبت (١) قابلية القسمة على ٦ فقط، بينما تفرض (٢) القسمة على ٤ وعلى ٣ معاً أي على ١٢ يقيناً.'

        elif sub == 8:  # BOTH: Chinese Remainder Theorem mod 12 / 15 / 20 / 21
            outcome = 'BOTH'
            coprimes = [(3, 4), (3, 5), (4, 5), (3, 7), (4, 7), (5, 7), (3, 8), (5, 6)]
            p_m, q_m = coprimes[vi]
            mod_tot = p_m * q_m
            r_p = 1 + (vi % (p_m - 1))
            r_q = 1 + ((vi + 1) % (q_m - 1))
            qs = [
                f'What is the remainder when positive integer \\({v1}\\) is divided by {mod_tot}?',
                f'For positive integer \\({v1}\\), find the remainder \\({v1} \\bmod {mod_tot}\\).',
                f'Determine the unique remainder left upon dividing positive integer \\({v1}\\) by {mod_tot}.',
                f'Compute the integer remainder when positive integer \\({v1}\\) is divided by {mod_tot}.',
            ]
            s1s = [
                f'Dividing \\({v1}\\) by {p_m} leaves remainder {r_p}.',
                f'\\({v1} = {p_m}a + {r_p}\\) for some non-negative integer \\(a\\).',
                f'Remainder of \\({v1}\\) modulo {p_m} equals {r_p}.',
                f'Positive integer \\({v1}\\) takes form \\({p_m}a + {r_p}\\).',
            ]
            s2s = [
                f'Dividing \\({v1}\\) by {q_m} leaves remainder {r_q}.',
                f'\\({v1} = {q_m}b + {r_q}\\) for some non-negative integer \\(b\\).',
                f'Remainder of \\({v1}\\) modulo {q_m} equals {r_q}.',
                f'Positive integer \\({v1}\\) satisfies \\({v1} \\equiv {r_q} \\pmod{{{q_m}}}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما باقي قسمة العدد الصحيح الموجب \\({v1}\\) على {mod_tot}؟\n(١) باقي قسمته على {p_m} هو {r_p}.\n(٢) باقي قسمته على {q_m} هو {r_q}.'
            se = f'Neither modulus alone determines \\({v1} \\bmod {mod_tot}\\). Because \\(\\gcd({p_m}, {q_m}) = 1\\), combining both fixes a unique remainder modulo {mod_tot}.'
            sa = f'بما أن {p_m} و{q_m} أوليان نسبياً، فإن دمج الباقيين يحدد الباقي على {mod_tot} بشكل وحيد.'

        elif sub == 9:  # BOTH: Pinching integer inequality to 2 consecutive ints + parity
            outcome = 'BOTH'
            m_int = 7 + vi * 2
            lo_2 = 2 * m_int - 1
            hi_2 = 2 * (m_int + 1) + 1
            ask_even = (vi % 2 == 0)
            p_word = 'even' if ask_even else 'odd'
            p_ar = 'زوجي' if ask_even else 'فردي'
            qs = [
                f'If \\({v1}\\) is an integer, what is the exact value of \\({v1}\\)?',
                f'Determine the unique integer equal to \\({v1}\\).',
                f'Find the single integer value of \\({v1}\\) satisfying both constraints.',
                f'Which unique integer does \\({v1}\\) represent?',
            ]
            s1s = [
                f'\\({lo_2} \\lt 2{v1} \\lt {hi_2}\\)',
                f'Doubling \\({v1}\\) falls strictly between {lo_2} and {hi_2}.',
                f'Bounds hold: \\({lo_2 / 2} \\lt {v1} \\lt {hi_2 / 2}\\).',
                f'Scaled inequality reads \\({lo_2} \\lt 2{v1} \\lt {hi_2}\\).',
            ]
            s2s = [
                f'\\({v1}\\) is an {p_word} integer.',
                f'Integer \\({v1}\\) has {p_word} parity.',
                f'The parity of \\({v1}\\) is strictly {p_word}.',
                f'Dividing \\({v1}\\) by 2 leaves remainder {0 if ask_even else 1}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً صحيحاً، فما قيمة \\({v1}\\)؟\n(١) \\({lo_2} \\lt 2{v1} \\lt {hi_2}\\)\n(٢) \\({v1}\\) عدد {p_ar}.'
            se = f'Statement (1) restricts integer \\({v1}\\) to two consecutive integers \\(\\{{{m_int}, {m_int + 1}\\}}\\) of opposite parity; Statement (2) selects the unique {p_word} one.'
            sa = f'تحصر (١) العدد الصحيح في قيمتين متتاليتين \\(\\{{{m_int}, {m_int + 1}\\}}\\)، وتختار (٢) القيمة الـ {p_ar} الوحيدة.'

        elif sub == 10:  # BOTH: Absolute value equation + sign constraint
            outcome = 'BOTH'
            c_off = 2 + vi
            d_rad = c_off + 3 + (vi % 4)
            is_neg = (vi % 2 == 0)
            sign_e = f'\\({v1} \\lt 0\\)' if is_neg else f'\\({v1} \\gt 0\\)'
            sign_a = f'\\({v1} \\lt 0\\)' if is_neg else f'\\({v1} \\gt 0\\)'
            ans_pick = c_off - d_rad if is_neg else c_off + d_rad
            qs = [
                f'If \\({v1}\\) is a real number, what is the exact value of \\({v1}\\)?',
                f'Determine the unique real number \\({v1}\\).',
                f'Find the single value of real variable \\({v1}\\).',
                f'Compute \\({v1}\\) from the distance and sign facts.',
            ]
            s1s = [
                f'\\(|{v1} - {c_off}| = {d_rad}\\)',
                f'Distance from \\({v1}\\) to {c_off} equals {d_rad}.',
                f'Absolute value equation reads \\(|{v1} - {c_off}| = {d_rad}\\).',
                f'Magnitude condition satisfies \\(|{v1} - {c_off}| = {d_rad}\\).',
            ]
            s2s = [
                f'{sign_e}',
                f'Variable \\({v1}\\) is strictly {"negative" if is_neg else "positive"}.',
                f'Sign restriction gives {sign_e}.',
                f'Quantity \\({v1}\\) lies strictly to the {"left" if is_neg else "right"} of 0.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً حقيقياً، فما قيمة \\({v1}\\)؟\n(١) \\(|{v1} - {c_off}| = {d_rad}\\)\n(٢) {sign_a}'
            se = f'Statement (1) gives two roots ({c_off - d_rad} and {c_off + d_rad}) with opposite signs; Statement (2) selects {ans_pick} uniquely.'
            sa = f'للعبارة (١) حلان بأشارتين مختلفتين ({c_off - d_rad} و{c_off + d_rad})، وتحدد العبارة (٢) الحل الوحيد {ans_pick}.'

        elif sub == 11:  # BOTH: gcd(a,b) * lcm(a,b) = a*b
            outcome = 'BOTH'
            g_val = 3 + vi
            l_val = g_val * (6 + (vi % 5))
            qs = [
                f'For positive integers \\({v1}\\) and \\({v2}\\), what is the product \\({v1}{v2}\\)?',
                f'Find the exact product \\({v1} \\cdot {v2}\\) of positive integers \\({v1}\\) and \\({v2}\\).',
                f'Determine the numerical value of \\({v1}{v2}\\) for positive integers \\({v1}, {v2}\\).',
                f'Compute \\({v1}{v2}\\) using divisibility properties of positive integers \\({v1}, {v2}\\).',
            ]
            s1s = [
                f'The greatest common divisor of \\({v1}\\) and \\({v2}\\) is {g_val}.',
                f'\\(\\gcd({v1}, {v2}) = {g_val}\\)',
                f'Largest positive integer dividing both \\({v1}\\) and \\({v2}\\) equals {g_val}.',
                f'Greatest common factor of \\({v1}\\) and \\({v2}\\) is {g_val}.',
            ]
            s2s = [
                f'The least common multiple of \\({v1}\\) and \\({v2}\\) is {l_val}.',
                f'\\(\\operatorname{{lcm}}({v1}, {v2}) = {l_val}\\)',
                f'Smallest positive common multiple of \\({v1}\\) and \\({v2}\\) equals {l_val}.',
                f'Least common multiple of \\({v1}\\) and \\({v2}\\) is {l_val}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعددين الصحيحين الموجبين \\({v1}\\) و\\({v2}\\)، ما قيمة \\({v1}{v2}\\)؟\n(١) القاسم المشترك الأكبر لهما هو {g_val}.\n(٢) المضاعف المشترك الأصغر لهما هو {l_val}.'
            se = f'Neither GCD nor LCM alone fixes \\({v1}{v2}\\). Combined, \\({v1}{v2} = \\gcd \\times \\operatorname{{lcm}} = {g_val} \\times {l_val} = {g_val * l_val}\\).'
            sa = f'لا يكفي أي منهما بمفرده، وبدمجهما يكون حاصل الضرب مساوياً {g_val} × {l_val} = {g_val * l_val}.'

        elif sub == 12:  # EACH: Odd power x^5 > c^5 vs (x - c)^3 > 0
            outcome = 'EACH'
            c_bd = 2 + vi
            qs = [
                f'For real number \\({v1}\\), is \\({v1} \\gt {c_bd}\\)?',
                f'Must real variable \\({v1}\\) strictly exceed {c_bd}?',
                f'Verify whether \\({v1} \\gt {c_bd}\\) holds for real \\({v1}\\).',
                f'Is real number \\({v1}\\) strictly larger than {c_bd}?',
            ]
            s1s = [
                f'\\({v1}^5 \\gt {c_bd**5}\\)',
                f'Fifth power obeys \\({v1}^5 \\gt {c_bd**5}\\).',
                f'Odd exponent inequality \\({v1}^5 - {c_bd**5} \\gt 0\\) holds.',
                f'Raising \\({v1}\\) to power 5 exceeds {c_bd**5}.',
            ]
            s2s = [
                f'\\(({v1} - {c_bd})^3 \\gt 0\\)',
                f'Cube of difference satisfies \\(({v1} - {c_bd})^3 \\gt 0\\).',
                f'Third power \\(({v1} - {c_bd})^3\\) is strictly positive.',
                f'Shifted cubic reads \\(({v1} - {c_bd})^3 \\gt 0\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعدد الحقيقي \\({v1}\\)، هل \\({v1} \\gt {c_bd}\\)؟\n(١) \\({v1}^5 \\gt {c_bd**5}\\)\n(٢) \\(({v1} - {c_bd})^3 \\gt 0\\)'
            se = f'Odd powers preserve real inequalities strictly: both (1) and (2) independently force \\({v1} \\gt {c_bd}\\) (Always Yes).'
            sa = f'الأس الفردي يحفظ الترتيب الحقيقي بدقة، لذا تثبت كل عبارة بمفردها أن \\({v1} \\gt {c_bd}\\).'

        elif sub == 13:  # EACH: Coprime cancellation divisibility
            outcome = 'EACH'
            div_m, cop_k = [(15, 4), (21, 5), (14, 9), (35, 6), (10, 7), (22, 9), (33, 4), (26, 5)][vi]
            qs = [
                f'If \\({v1}\\) is a positive integer, is \\({v1}\\) divisible by {div_m}?',
                f'For positive integer \\({v1}\\), must {div_m} divide \\({v1}\\) evenly?',
                f'Is positive integer \\({v1}\\) a multiple of {div_m}?',
                f'Determine whether {div_m} is a divisor of positive integer \\({v1}\\).',
            ]
            s1s = [
                f'\\({cop_k}{v1}\\) is divisible by {div_m}.',
                f'{div_m} divides \\({cop_k}{v1}\\) with zero remainder.',
                f'Product \\({cop_k}{v1}\\) is a multiple of {div_m}.',
                f'Fraction \\(\\frac{{{cop_k}{v1}}}{{{div_m}}}\\) is an integer.',
            ]
            s2s = [
                f'\\({v1}\\) is divisible by {2 * div_m}.',
                f'Dividing \\({v1}\\) by {2 * div_m} leaves zero remainder.',
                f'\\({v1}\\) is a multiple of {2 * div_m}.',
                f'{2 * div_m} divides integer \\({v1}\\) evenly.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً صحيحاً موجباً، فهل يقبل القسمة على {div_m}؟\n(١) \\({cop_k}{v1}\\) يقبل القسمة على {div_m}.\n(٢) \\({v1}\\) يقبل القسمة على {2 * div_m}.'
            se = f'(1) Because \\(\\gcd({cop_k}, {div_m}) = 1\\), {div_m} must divide \\({v1}\\). (2) Any multiple of {2 * div_m} is also a multiple of {div_m}. Each alone suffices.'
            sa = f'في (١) لا قواسم مشتركة بين {cop_k} و{div_m} فيلزم القسمة على {div_m}، وفي (٢) كل مضاعف لـ {2*div_m} مضاعف لـ {div_m}.'

        elif sub == 14:  # EACH: Distance midpoint on number line
            outcome = 'EACH'
            a_pt = 4 + vi * 2
            b_pt = a_pt + 6 + (vi % 3) * 2
            qs = [
                f'On the number line, is real number \\({v1}\\) closer to {a_pt} than to {b_pt}?',
                f'Is the distance \\(|{v1} - {a_pt}|\\) strictly smaller than \\(|{v1} - {b_pt}|\\)?',
                f'Does real number \\({v1}\\) lie closer to {a_pt} than to {b_pt}?',
                f'Verify whether \\({v1}\\) sits strictly nearer to {a_pt} than to {b_pt}.',
            ]
            s1s = [
                f'\\(2{v1} \\lt {a_pt + b_pt}\\)',
                f'Inequality \\({v1} \\lt {(a_pt + b_pt) // 2}\\) holds.',
                f'Double \\({v1}\\) is strictly less than {a_pt + b_pt}.',
                f'Value \\({v1}\\) falls below the midpoint {(a_pt + b_pt) // 2}.',
            ]
            s2s = [
                f'\\({v1} \\lt {a_pt}\\)',
                f'Real number \\({v1}\\) lies strictly to the left of {a_pt}.',
                f'Bound \\({v1} \\lt {a_pt}\\) applies.',
                f'Quantity \\({v1}\\) is strictly smaller than {a_pt}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'على خط الأعداد، هل العدد الحقيقي \\({v1}\\) أقرب إلى {a_pt} منه إلى {b_pt}؟\n(١) \\(2{v1} \\lt {a_pt + b_pt}\\)\n(٢) \\({v1} \\lt {a_pt}\\)'
            se = f'Midpoint is {(a_pt + b_pt) // 2}; \\({v1}\\) is closer to {a_pt} iff \\({v1} \\lt {(a_pt + b_pt) // 2}\\). Both (1) and (2) imply this independently (Always Yes).'
            sa = f'نقطة المنتصف هي {(a_pt + b_pt) // 2}، وكل من (١) و(٢) بمفردها تفرض أن \\({v1}\\) أصغر منها.'

        elif sub == 15:  # EACH: Prime p >= 5 => p^2 mod 24 == 1
            outcome = 'EACH'
            k_min = 6 * (1 + (vi % 3)) + 1
            qs = [
                f'If \\({v1}\\) is a prime integer, what is the remainder when \\({v1}^2\\) is divided by 24?',
                f'For prime number \\({v1}\\), evaluate \\({v1}^2 \\bmod 24\\).',
                f'Determine the unique remainder left upon dividing \\({v1}^2\\) by 24 when \\({v1}\\) is prime.',
                f'Find \\({v1}^2 \\bmod 24\\) given prime integer \\({v1}\\).',
            ]
            s1s = [
                f'\\({v1} \\gt 3\\)',
                f'Prime \\({v1}\\) exceeds 3.',
                f'Inequality \\({v1} \\ge 5\\) holds.',
                f'Prime \\({v1}\\) is strictly greater than 3.',
            ]
            s2s = [
                f'\\({v1} = 6n + 1\\) for some positive integer \\(n \\ge {1 + (vi % 2)}\\).',
                f'Dividing \\({v1}\\) by 6 leaves remainder 1 (with \\({v1} \\ge {k_min}\\)).',
                f'Prime \\({v1}\\) is 1 more than a positive multiple of 6.',
                f'Integer \\({v1}\\) takes form \\(6n + 1\\) with integer \\(n \\ge 1\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً أولياً، فما باقي قسمة \\({v1}^2\\) على ٢٤؟\n(١) \\({v1} \\gt 3\\)\n(٢) \\({v1} = 6n + 1\\) لعدد صحيح موجب \\(n\\).'
            se = f'For every prime \\({v1} \\ge 5\\), \\({v1}\\) is odd (so \\(8 \\mid ({v1}^2-1)\\)) and not divisible by 3 (so \\(3 \\mid ({v1}^2-1)\\)), fixing \\({v1}^2 \\equiv 1 \\pmod{{24}}\\). Each alone enforces \\({v1} \\ge 5\\).'
            sa = 'لكل عدد أولي أكبر من ٣ يكون مربع العدد متطابقاً مع ١ بترديد ٢٤ دائماً، وكلتا العبارتين تضمنان أن الأولي أكبر من ٣.'

        elif sub == 16:  # NEITHER: Two distinct prime divisors of pq
            outcome = 'NEITHER'
            p_f, q_f = [(3, 5), (3, 7), (5, 7), (3, 11), (5, 11), (7, 11), (3, 13), (5, 13)][vi]
            prod_f = p_f * q_f
            qs = [
                f'If \\({v1}\\) is a positive integer, what is the exact value of \\({v1}\\)?',
                f'Determine the unique integer equal to positive divisor \\({v1}\\).',
                f'Find the single positive integer \\({v1}\\) satisfying both facts.',
                f'Identify the unique positive integer value of \\({v1}\\).',
            ]
            s1s = [
                f'\\({v1}\\) is a positive factor of {prod_f}.',
                f'Integer \\({v1}\\) divides {prod_f} evenly.',
                f'{prod_f} is a multiple of \\({v1}\\).',
                f'Fraction \\({prod_f} / {v1}\\) is a positive integer.',
            ]
            s2s = [
                f'\\({v1}\\) is a prime number.',
                f'Integer \\({v1}\\) has exactly two positive divisors.',
                f'\\({v1}\\) belongs to the set of prime integers.',
                f'Only 1 and \\({v1}\\) divide \\({v1}\\) evenly.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً صحيحاً موجباً، فما قيمة \\({v1}\\)؟\n(١) \\({v1}\\) أحد عوامل العدد {prod_f}.\n(٢) \\({v1}\\) عدد أولي.'
            se = f'Even combined, \\({v1}\\) can be either {p_f} or {q_f}, leaving \\({v1}\\) non-unique.'
            sa = f'حتى بعد الدمج يظل كل من {p_f} و{q_f} حلاً ممكناً، فالمعطيات غير كافية.'

        elif sub == 17:  # NEITHER: |x| = a and |y| = b asking x > y
            outcome = 'NEITHER'
            a_abs = 5 + vi * 2
            b_abs = 2 + vi
            qs = [
                f'For real numbers \\({v1}\\) and \\({v2}\\), is \\({v1} \\gt {v2}\\)?',
                f'Must real variable \\({v1}\\) strictly exceed \\({v2}\\)?',
                f'Verify whether \\({v1} \\gt {v2}\\) holds for real \\({v1}, {v2}\\).',
                f'Does \\({v1}\\) necessarily surpass \\({v2}\\)?',
            ]
            s1s = [
                f'\\(|{v1}| = {a_abs}\\)',
                f'Magnitude of \\({v1}\\) equals {a_abs}.',
                f'Absolute value \\(|{v1}|\\) is {a_abs}.',
                f'\\({v1}^2 = {a_abs**2}\\)',
            ]
            s2s = [
                f'\\(|{v2}| = {b_abs}\\)',
                f'Magnitude of \\({v2}\\) equals {b_abs}.',
                f'Absolute value \\(|{v2}|\\) is {b_abs}.',
                f'\\({v2}^2 = {b_abs**2}\\)',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعددين الحقيقيين \\({v1}\\) و\\({v2}\\)، هل \\({v1} \\gt {v2}\\)؟\n(١) \\(|{v1}| = {a_abs}\\)\n(٢) \\(|{v2}| = {b_abs}\\)'
            se = f'If \\({v1} = {a_abs}, {v2} = {b_abs}\\), answer is Yes; if \\({v1} = -{a_abs}, {v2} = {b_abs}\\), answer is No. Insufficient together.'
            sa = f'تسمح القيم المطلقة باختيار إشارة سالبة لـ \\({v1}\\) فتنقلب المتباينة، لذا المعطيات غير كافية.'

        elif sub == 18:  # NEITHER: x^2 < x across (-1, 1) excluding 0
            outcome = 'NEITHER'
            hi_v = 1 + (vi % 2)
            lo_v = -(1 + (vi % 3))
            qs = [
                f'For nonzero real number \\({v1}\\), is \\({v1}^2 \\lt {v1}\\)?',
                f'Given \\({v1} \\neq 0\\), must the square \\({v1}^2\\) be strictly less than \\({v1}\\)?',
                f'Does nonzero real \\({v1}\\) satisfy \\({v1}^2 \\lt {v1}\\)?',
                f'Is \\({v1}^2\\) strictly smaller than \\({v1}\\) for nonzero real \\({v1}\\)?',
            ]
            s1s = [
                f'\\({v1} \\lt {hi_v}\\)',
                f'Real number \\({v1}\\) lies strictly below {hi_v}.',
                f'Upper bound satisfies \\({v1} \\lt {hi_v}\\).',
                f'Inequality \\({v1} \\lt {hi_v}\\) holds.',
            ]
            s2s = [
                f'\\({v1} \\gt {lo_v}\\)',
                f'Real number \\({v1}\\) lies strictly above {lo_v}.',
                f'Lower bound satisfies \\({v1} \\gt {lo_v}\\).',
                f'Inequality \\({v1} \\gt {lo_v}\\) holds.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'للعدد الحقيقي غير الصفري \\({v1}\\)، هل \\({v1}^2 \\lt {v1}\\)؟\n(١) \\({v1} \\lt {hi_v}\\)\n(٢) \\({v1} \\gt {lo_v}\\)'
            se = f'Together \\({lo_v} \\lt {v1} \\lt {hi_v}\\): testing \\({v1} = 0.5\\) gives Yes (\\(0.25 \\lt 0.5\\)), whereas \\({v1} = -0.5\\) gives No (\\(0.25 \\gt -0.5\\)).'
            sa = 'تسمح الفترة بكل من 0.5 (نعم) و-0.5 (لا)، فالمعطيات غير كافية.'

        else:  # NEITHER: Mod 6 and redundant Mod 3 asking mod 12
            outcome = 'NEITHER'
            r_6 = 1 + (vi % 4)
            if r_6 == 3:
                r_6 = 4
            r_3 = r_6 % 3
            qs = [
                f'If \\({v1}\\) is a positive integer, what is the remainder when \\({v1}\\) is divided by 12?',
                f'For positive integer \\({v1}\\), find the exact remainder \\({v1} \\bmod 12\\).',
                f'Determine the unique remainder upon dividing positive integer \\({v1}\\) by 12.',
                f'Evaluate \\({v1} \\bmod 12\\) for positive integer \\({v1}\\).',
            ]
            s1s = [
                f'Dividing \\({v1}\\) by 6 leaves remainder {r_6}.',
                f'\\({v1} = 6a + {r_6}\\) for some non-negative integer \\(a\\).',
                f'Remainder of \\({v1}\\) modulo 6 equals {r_6}.',
                f'Integer \\({v1}\\) leaves remainder {r_6} upon division by 6.',
            ]
            s2s = [
                f'Dividing \\({v1}\\) by 3 leaves remainder {r_3}.',
                f'\\({v1} = 3b + {r_3}\\) for some non-negative integer \\(b\\).',
                f'Remainder of \\({v1}\\) modulo 3 equals {r_3}.',
                f'Integer \\({v1}\\) takes form \\(3b + {r_3}\\) (non-negative integer \\(b\\)).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'إذا كان \\({v1}\\) عدداً صحيحاً موجباً، فما باقي قسمته على ١٢؟\n(١) باقي قسمته على ٦ هو {r_6}.\n(٢) باقي قسمته على ٣ هو {r_3}.'
            se = f'Statement (2) is completely redundant with (1) since 3 divides 6; both \\({r_6}\\) and \\({r_6 + 6}\\) satisfy both statements with different remainders mod 12.'
            sa = f'العبارة (٢) مكررة ضمنياً من (١)، ويحققها العددان {r_6} و{r_6 + 6} ببواقي مختلفة عند القسمة على ١٢.'

        ch, cha = _ds_choices(outcome, k, t_idx)
        item = _emit(
            tracker, start_idx + k, 'gmatdi-ds-number-ineq', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Test boundary cases: negative numbers, 0, fractions in (0, 1), and prime 2.',
                'Distinguish clearly between divisibility of n and divisibility of n squared.',
                'Verify whether two modular statements share common divisors or are redundant.',
            ],
            [
                'اختبر الحالات الحدية: الأعداد السالبة، الصفر، الكسور بين ٠ و١، والعدد الأولي ٢.',
                'ميز بدقة بين قابلية قسمة العدد وقابلية قسمة مربعه.',
                'تحقق مما إذا كانت عبارتا البواقي مستقلتين أم إحداهما مكررة.',
            ],
            None, None,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 4. gmatdi-ds-word-stats (160 items): DS — Word Problems & Stats (40 figures)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_ds_word_stats_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    venn_pairs = [
        ('SQL', 'Python'), ('CFA', 'CPA'), ('Audit', 'Tax'), ('Cloud', 'Security'),
        ('Mandarin', 'Spanish'), ('Excel', 'Tableau'), ('R', 'Julia'), ('Ops', 'Finance'),
    ]
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 20
        vi = k // 20
        org_en, org_ar = ORGS[(k * 7 + 4) % len(ORGS)]
        ctx_en, _ctx_ar = DS_DI_CONTEXTS[(vi + sub + 5) % len(DS_DI_CONTEXTS)]
        fig = None

        if sub == 0:  # S1 + VENN figure: Percent overlap without headcount
            outcome = 'S1'
            set_a, set_b = venn_pairs[vi]
            p_a = 55 + (vi % 4) * 5
            p_b = 45 + ((vi + 1) % 4) * 5
            p_n = 5 + (vi % 3) * 5
            n_tot = 200 + vi * 40
            fig = {
                'type': 'venn',
                'title': f'{SHORT_ORGS[k % len(SHORT_ORGS)]}: {set_a} vs {set_b}',
                'setA': f'{set_a} ({p_a}%)',
                'setB': f'{set_b} ({p_b}%)',
                'textA': '?',
                'textB': '?',
                'both': '?',
            }
            qs = [
                f'The Venn diagram tracks staff skills where {p_a}% hold {set_a} and {p_b}% hold {set_b}. What percent hold both credentials?',
                f'In the Venn diagram, {p_a}% of staff know {set_a} and {p_b}% know {set_b}. What percentage know both?',
                f'Using the Venn diagram with {p_a}% in {set_a} and {p_b}% in {set_b}, find the percent belonging to both sets.',
                f'As represented in the Venn diagram, {p_a}% take {set_a} and {p_b}% take {set_b}; what percent are in both?',
            ]
            s1s = [
                f'Exactly {p_n}% of staff hold neither {set_a} nor {set_b}.',
                f'The proportion outside both sets in the diagram is {p_n}%.',
                f'Employees lacking both {set_a} and {set_b} represent {p_n}%.',
                f'Neither-set percentage stands at {p_n}%.',
            ]
            s2s = [
                f'Total workforce in the division equals {n_tot} employees.',
                f'There are {n_tot} salaried staff surveyed overall.',
                f'Combined headcount across the organization is {n_tot}.',
                f'Survey sample size totals {n_tot} workers.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يوضح مخطط فن لدى {org_ar} نسبتَي {set_a} ({p_a}%) و {set_b} ({p_b}%). ما النسبة المئوية للمشتركين في كليهما؟\n(١) {p_n}% لا يملكون أياً منهما.\n(٢) إجمالي الموظفين {n_tot} موظفاً.'
            se = f'Percentage overlap uses inclusion-exclusion on 100%: \\({p_a} + {p_b} + {p_n} - 100 = {p_a + p_b + p_n - 100}\\%\\). Headcount in (2) is irrelevant.'
            sa = 'تُحسب نسبة التقاطع بمبدأ التضمين والاستبعاد مباشرة من (١) دون الحاجة للعدد الكلي في (٢).'

        elif sub == 1:  # S1: Standard deviation shift invariance
            outcome = 'S1'
            shift_c = 5 + vi * 2
            sd_v = 4 + (vi % 4)
            mean_v = 50 + vi * 5
            qs = [
                f'Dataset T is created by adding {shift_c} to every observation in dataset S. What is the standard deviation of T?',
                f'Every number in list S increases by {shift_c} to form list T. Find the standard deviation of T.',
                f'If each measurement in dataset S shifts upward by +{shift_c} to yield T, what is the standard deviation of T?',
                f'Determine the standard deviation of dataset T formed by adding {shift_c} to all elements of S.',
            ]
            s1s = [
                f'The standard deviation of dataset S is {sd_v}.',
                f'Original list S has standard deviation {sd_v}.',
                f'Dispersion of S measured by standard deviation equals {sd_v}.',
                f'Dataset S exhibits a standard deviation of {sd_v}.',
            ]
            s2s = [
                f'The arithmetic mean of dataset S equals {mean_v}.',
                f'Average value across list S is {mean_v}.',
                f'Original dataset S has mean {mean_v}.',
                f'Mean reading of S stands at {mean_v}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'أُضيفت القيمة {shift_c} إلى كل عنصر في المجموعة S لتكوين T. ما الانحراف المعياري للمجموعة T؟\n(١) الانحراف المعياري للمجموعة S يساوي {sd_v}.\n(٢) المتوسط الحسابي للمجموعة S يساوي {mean_v}.'
            se = f'Adding a constant +{shift_c} shifts all points uniformly without changing spread, so \\(\\text{{SD}}(T) = \\text{{SD}}(S) = {sd_v}\\).'
            sa = 'إضافة ثابت لجميع القيم لا تغير التشتت، لذا يساوي الانحراف المعياري لـ T نظيره في S (العبارة ١ كافية وحدها).'

        elif sub == 2:  # S1: Mixture concentration ratio without volume
            outcome = 'S1'
            r1, r2 = 2 + (vi % 4), 3 + ((vi + 1) % 5)
            v_tot = 40 + vi * 10
            qs = [
                f'A chemical blend consists exclusively of solute X and water. What percent of the blend is solute X?',
                f'Find the percentage concentration of solute X in a mixture containing only solute X and water.',
                f'What share (in percent) of a binary solute-water mixture consists of solute X?',
                f'Determine the percent of solute X inside a tank holding solely solute X and water.',
            ]
            s1s = [
                f'Solute X and water are mixed in the ratio \\({r1}:{r2}\\).',
                f'Every {r1} liters of solute X correspond to {r2} liters of water.',
                f'Volume ratio of solute X to water equals \\({r1}\\) to \\({r2}\\).',
                f'The proportion of solute X to water is \\({r1}:{r2}\\).',
            ]
            s2s = [
                f'The finished mixture fills a {v_tot}-liter vessel.',
                f'Combined volume of solute X plus water totals {v_tot} liters.',
                f'Total batch volume equals {v_tot} liters.',
                f'The blend measures {v_tot} liters altogether.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يتكون مزيج من المذاب X والماء فقط. ما النسبة المئوية للمذاب X في المزيج؟\n(١) نسبة المذاب إلى الماء هي \\({r1}:{r2}\\).\n(٢) الحجم الكلي للمزيج {v_tot} لتراً.'
            se = f'Percent concentration depends solely on ratio: Statement (1) yields \\(\\frac{{{r1}}}{{{r1 + r2}}} \\times 100\\%\\); total volume in (2) gives no concentration.'
            sa = 'تركيز المزيج يعتمد على النسبة فقط في (١) دون الحاجة للحجم الإجمالي.'

        elif sub == 3:  # S1 + TWO_WAY_TABLE figure: Conditional fraction in a row
            outcome = 'S1'
            n1, n2 = 18 + vi * 2, 12 + vi
            ra, rb = 3 + (vi % 3), 2 + ((vi + 1) % 3)
            tot_all = 90 + vi * 10
            fig = {
                'type': 'two_way_table',
                'corner': 'Region',
                'rows': ['North Division', 'South Division'],
                'cols': ['Certified', 'Uncertified'],
                'data': [[str(n1), str(n2)], ['u', 'w']],
                'caption': f'{org_en} Certification Table',
            }
            qs = [
                f'In the two-way table, North Division counts are fixed while South Division counts are \\(u\\) and \\(w\\). What fraction of South Division staff are Certified?',
                f'Based on the certification table, what proportion of South Division personnel hold certification?',
                f'From the two-way table for {org_en}, determine what fraction of South Division workers are Certified.',
                f'Consulting the table, find the exact share of South Division employees classified as Certified.',
            ]
            s1s = [
                f'In South Division, the ratio \\(u : w\\) equals \\({ra} : {rb}\\).',
                f'South Division Certified to Uncertified staff split in ratio \\({ra}:{rb}\\).',
                f'Unknown counts satisfy \\(\\frac{{u}}{{w}} = \\frac{{{ra}}}{{{rb}}}\\).',
                f'Every {ra} Certified workers in South Division match {rb} Uncertified workers.',
            ]
            s2s = [
                f'Total employees across both divisions in the table equal {tot_all}.',
                f'Sum of all four interior cells in the table is {tot_all}.',
                f'Combined headcount across North and South equals {tot_all}.',
                f'Grand total staffing across the table stands at {tot_all}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يوضح جدول الشهادات لدى {org_ar} أعداد القسم الشمالي ومجهولَي القسم الجنوبي \\(u\\) و\\(w\\). ما الكسر الذي يمثل المعتمدين في القسم الجنوبي؟\n(١) نسبة \\(u:w\\) هي \\({ra}:{rb}\\).\n(٢) الإجمالي الكلي للجدول {tot_all} موظفاً.'
            se = f'Statement (1) gives \\(\\frac{{u}}{{u+w}} = \\frac{{{ra}}}{{{ra+rb}}}\\) immediately. Statement (2) fixes only \\(u+w\\), not the split.'
            sa = f'النسبة في (١) تحدد الكسر \\(\\frac{{{ra}}}{{{ra+rb}}}\\) مباشرة دون الحاجة لإجمالي القسم.'

        elif sub == 4:  # S2: Combined work rate given partial joint job
            outcome = 'S2'
            h_a = 6 + vi
            part_k = 3 + (vi % 4)
            t_hrs = 2 + (vi % 3)
            qs = [
                f'Working simultaneously at constant rates, Machines A and B complete a full order in how many hours?',
                f'How many hours do Machines A and B take working together to finish one entire batch?',
                f'Find the combined time in hours needed for Machines A and B working together to complete the job.',
                f'Determine total hours required when Machines A and B operate concurrently on the task.',
            ]
            s1s = [
                f'Machine A working alone completes the entire order in {h_a} hours.',
                f'Solo completion time for Machine A equals {h_a} hours.',
                f'Machine A operates at constant rate \\(1/{h_a}\\) job per hour.',
                f'Alone, Machine A needs {h_a} hours for the job.',
            ]
            s2s = [
                f'Working together, Machines A and B finish \\(\\frac{{1}}{{{part_k}}}\\) of the order in {t_hrs} hours.',
                f'In {t_hrs} hours of joint operation, both machines complete \\(1/{part_k}\\) of the task.',
                f'Combined output over {t_hrs} hours equals \\(\\frac{{1}}{{{part_k}}}\\) of the job.',
                f'Together they produce \\(\\frac{{1}}{{{part_k}}}\\) of one full batch every {t_hrs} hours.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'تعمل الآلتان A و B معاً بمعدلين ثابتين لدى {org_ar}. كم ساعة تستغرقان معاً لإنجاز العمل كاملاً؟\n(١) تنجز الآلة A وحدها العمل في {h_a} ساعات.\n(٢) تنجز الآلتان معاً \\(\\frac{{1}}{{{part_k}}}\\) من العمل في {t_hrs} ساعات.'
            se = f'Statement (1) omits Machine B. Statement (2) scales linearly: completing \\(1/{part_k}\\) in {t_hrs} hr means 1 full job takes \\({part_k * t_hrs}\\) hr.'
            sa = f'تغفل (١) معدل الآلة B، بينما تضاعف (٢) الزمن بمقدار {part_k} لإيجاد الزمن المشترك الكلي {part_k * t_hrs} ساعة.'

        elif sub == 5:  # S2 + BARS figure: 5-value median invariant when 5th value >= 4th
            outcome = 'S2'
            v1_b = 14 + vi * 2
            v2_b = v1_b + 6
            v3_b = v2_b + 8
            v4_b = v3_b + 9
            b_lbls, x_lbl, y_lbl, chart_t = BAR_PERIODS[vi % len(BAR_PERIODS)]
            fig = {
                'type': 'bars',
                'title': f'{SHORT_ORGS[(k + 2) % len(SHORT_ORGS)]} 4-Bar Log ({v1_b}-{v4_b})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [
                    {'label': b_lbls[0], 'value': v1_b},
                    {'label': b_lbls[1], 'value': v2_b},
                    {'label': b_lbls[2], 'value': v3_b},
                    {'label': b_lbls[3], 'value': v4_b},
                ],
            }
            qs = [
                f'The bar chart shows four recorded readings ({v1_b}, {v2_b}, {v3_b}, {v4_b}). If a fifth reading \\(m\\) is appended, what is the median of all five readings?',
                f'Combining a fifth measurement \\(m\\) with the four bars plotted ({v1_b}, {v2_b}, {v3_b}, {v4_b}), find the five-value median.',
                f'A fifth observation \\(m\\) joins the four values in the bar chart. What is the exact median of the five observations?',
                f'Determine the median across the four charted bars ({v1_b}, {v2_b}, {v3_b}, {v4_b}) plus one extra reading \\(m\\).',
            ]
            s1s = [
                f'\\(m \\gt {v1_b}\\)',
                f'The fifth reading strictly exceeds {v1_b}.',
                f'Additional observation satisfies \\(m \\ge {v1_b + 1}\\).',
                f'Value \\(m\\) is larger than {v1_b}.',
            ]
            s2s = [
                f'\\(m \\ge {v4_b}\\)',
                f'The fifth reading is at least as large as {v4_b}.',
                f'Inequality \\(m \\ge {v4_b}\\) holds.',
                f'Value \\(m\\) equals or exceeds the highest bar {v4_b}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يعرض المخطط البياني أربع قراءات ({v1_b}، {v2_b}، {v3_b}، {v4_b}). إذا أُضيفت قراءة خامسة \\(m\\)، فما وسيط القيم الخمس؟\n(١) \\(m \\gt {v1_b}\\)\n(٢) \\(m \\ge {v4_b}\\)'
            se = f'Statement (1) permits \\(m\\) to fall between {v2_b} and {v3_b}, changing the median. Statement (2) forces \\(m\\) into the top 2 slots, fixing the 3rd (median) entry at {v3_b}.'
            sa = f'تسمح (١) بتغير الوسيط، بينما تضع (٢) القيمة \\(m\\) في نهاية الترتيب فيثبت الوسيط عند {v3_b}.'

        elif sub == 6:  # S2: Weighted average ratio via combined mean
            outcome = 'S2'
            m_x = 70 + vi * 2
            m_y = m_x + 15
            m_c = m_x + 5 + (vi % 2) * 5
            tot_n = 120 + vi * 15
            qs = [
                f'Senior analysts average {m_x} points and junior analysts average {m_y} points. What is the ratio of senior to junior analysts?',
                f'Group X has arithmetic mean {m_x} and Group Y has mean {m_y}. Find the headcount ratio of X to Y.',
                f'Determine the exact ratio of members in Cohort A (mean {m_x}) to Cohort B (mean {m_y}).',
                f'With subgroup averages {m_x} and {m_y}, what is the ratio of the first group size to the second?',
            ]
            s1s = [
                f'Total combined staff across both groups equals {tot_n}.',
                f'Together both cohorts contain {tot_n} individuals.',
                f'Overall headcount stands at {tot_n}.',
                f'There are {tot_n} total members across both teams.',
            ]
            s2s = [
                f'The pooled arithmetic mean across both groups together is {m_c}.',
                f'Combined average across all members equals {m_c} points.',
                f'Overall weighted mean of both teams combined is {m_c}.',
                f'Pooling both cohorts yields an exact mean of {m_c}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'متوسط المجموعة الأولى {m_x} والثانية {m_y} لدى {org_ar}. ما نسبة عدد الأولى إلى الثانية؟\n(١) العدد الكلي للمجموعتين {tot_n}.\n(٢) المتوسط المجمع لهما معاً {m_c}.'
            se = f'Total headcount in (1) gives no split. Statement (2) fixes the seesaw ratio \\(( {m_y} - {m_c} ) : ( {m_c} - {m_x} )\\) uniquely.'
            sa = 'العدد الكلي في (١) لا يحدد النسبة، بينما يحدد المتوسط المجمع في (٢) النسبة بطريقة الميزان فوراً.'

        elif sub == 7:  # S2: Compound percent change without initial price
            outcome = 'S2'
            p0 = 15 + (vi % 4) * 5
            q0 = 10 + ((vi + 1) % 3) * 5
            base_p = 200 + vi * 50
            qs = [
                f'An equity index rose by \\(p\\%\\) in Year 1 and fell by \\(q\\%\\) in Year 2. What was the net percentage change over the two years?',
                f'After increasing \\(p\\%\\) and then decreasing \\(q\\%\\), what overall percentage change occurred?',
                f'Find the exact net percent change across a \\(p\\%\\) rise followed by a \\(q\\%\\) drop.',
                f'Determine the two-year net percentage change following a +{p0 if False else "p"}% gain and a -{q0 if False else "q"}% pullback.',
            ]
            # Avoid string issue in qs[3]: write cleanly
            qs[3] = 'Determine the two-year net percentage change following a \\(p\\%\\) gain and a \\(q\\%\\) pullback.'
            s1s = [
                f'The index opened Year 1 at \\${base_p}.',
                f'Initial baseline value was {base_p} points.',
                f'Starting level at the beginning of Year 1 equaled {base_p}.',
                f'Initial price stood at \\${base_p}.',
            ]
            s2s = [
                f'\\(p = {p0}\\) and \\(q = {q0}\\).',
                f'Annual changes were +{p0}% in Year 1 and -{q0}% in Year 2.',
                f'Growth rate equals {p0}% and decline rate equals {q0}%.',
                f'Parameters satisfy \\(p = {p0}\\) alongside \\(q = {q0}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ارتفع مؤشر بنسبة \\(p\\%\\) في السنة الأولى ثم انخفض بنسبة \\(q\\%\\) في الثانية لدى {org_ar}. ما صافي التغير المئوي؟\n(١) القيمة الابتدائية كانت {base_p}.\n(٢) \\(p = {p0}\\) و \\(q = {q0}\\).'
            se = f'Net percentage change \\((1 + p/100)(1 - q/100) - 1\\) cancels the initial base; only Statement (2) fixes both rates.'
            sa = 'التغير المئوي الصافي مستقل عن القيمة الابتدائية ويعتمد فقط على النسبتين في (٢).'

        elif sub == 8:  # BOTH + TWO_WAY_TABLE figure: Missing cell via row sum + ratio
            outcome = 'BOTH'
            ra, rb = 2 + (vi % 3), 3 + ((vi + 1) % 4)
            mult = 6 + vi * 2
            r1_sum = (ra + rb) * mult
            c_val, d_val = 14 + vi * 2, 19 + vi * 3
            fig = {
                'type': 'two_way_table',
                'corner': 'Quarter',
                'rows': ['Q1', 'Q2'],
                'cols': ['Domestic', 'Export'],
                'data': [['x', 'y'], [str(c_val), str(d_val)]],
                'caption': f'{org_en} Channel Shipment Table',
            }
            qs = [
                f'In the two-way table, Q1 Domestic and Export shipments are \\(x\\) and \\(y\\). What is the exact value of \\(x\\)?',
                f'From the shipment table, determine the Q1 Domestic count \\(x\\).',
                f'Find the missing Q1 Domestic entry \\(x\\) in the two-way table.',
                f'Consulting the two-way table for {org_en}, solve for Q1 Domestic volume \\(x\\).',
            ]
            s1s = [
                f'Combined Q1 shipments (\\(x + y\\)) equal {r1_sum}.',
                f'Total units in row Q1 of the table equal {r1_sum}.',
                f'Sum of Q1 Domestic and Export entries is {r1_sum}.',
                f'Row 1 sum satisfies \\(x + y = {r1_sum}\\).',
            ]
            s2s = [
                f'The ratio of \\(x\\) to \\(y\\) is \\({ra}:{rb}\\).',
                f'Q1 Domestic and Export units split in exact proportion \\({ra}:{rb}\\).',
                f'Entries satisfy \\(x / y = {ra} / {rb}\\).',
                f'Proportion of \\(x\\) to \\(y\\) equals \\({ra}\\) to \\({rb}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'في جدول الشحنات لدى {org_ar}، تبلغ مبيعات الربع الأول \\(x\\) و\\(y\\). ما قيمة \\(x\\)؟\n(١) مجموع مبيعات الربع الأول \\(x + y = {r1_sum}\\).\n(٢) النسبة \\(x : y = {ra} : {rb}\\).'
            se = f'Statement (1) gives sum {r1_sum}; Statement (2) gives ratio \\({ra}:{rb}\\). Together \\(x = {r1_sum} \\cdot \\frac{{{ra}}}{{{ra + rb}}} = {ra * mult}\\).'
            sa = f'تحدد (١) المجموع وتحدد (٢) النسبة، وبدمجهما نجد \\(x = {ra * mult}\\).'

        elif sub == 9:  # BOTH: Round-trip harmonic mean speed
            outcome = 'BOTH'
            v_out = 40 + vi * 5
            v_ret = 60 + vi * 5
            qs = [
                f'A freight courier drives from Hub A to Hub B and returns along the identical route. What is its average speed for the round trip?',
                f'Traveling along the exact same distance from Depot A to B and back, what is the average round-trip speed?',
                f'Find the overall average speed (in km/h) for a round trip between two hubs along the same road.',
                f'Determine the combined round-trip average speed between Depot A and Depot B.',
            ]
            s1s = [
                f'Outbound speed from Hub A to Hub B averaged {v_out} km/h.',
                f'On the first leg, the courier traveled at {v_out} km/h.',
                f'Speed from A to B was constant at {v_out} km/h.',
                f'Outbound transit averaged {v_out} km/h.',
            ]
            s2s = [
                f'Return speed from Hub B to Hub A averaged {v_ret} km/h.',
                f'On the return leg, the courier maintained {v_ret} km/h.',
                f'Speed from B back to A equaled {v_ret} km/h.',
                f'Inbound transit averaged {v_ret} km/h.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'سارت شاحنة من المركز A إلى B وعادت على المسار نفسه. ما متوسط السرعة للرحلة ذهاباً وإياباً؟\n(١) سرعة الذهاب {v_out} كم/س.\n(٢) سرعة العودة {v_ret} كم/س.'
            se = f'Round-trip harmonic mean \\(\\frac{{2 v_1 v_2}}{{v_1 + v_2}}\\) requires both leg speeds and cancels distance.'
            sa = 'المتوسط التوافقي للسرعة لا يعتمد على المسافة لكنه يتطلب سرعتي الذهاب والإياب معاً.'

        elif sub == 10:  # BOTH: Two draws without replacement (ratio + total)
            outcome = 'BOTH'
            r0, b0 = 2 + (vi % 3), 3 + ((vi + 1) % 3)
            k_scale = 2 + (vi // 2)
            n_tot = (r0 + b0) * k_scale
            qs = [
                f'A tray holds only red and blue chips. If two chips are drawn at random without replacement, what is the probability both are red?',
                f'Two chips are selected without replacement from a bin of solely red and blue chips. Find the probability both are red.',
                f'Drawing two items sequentially without replacement from a red-and-blue lot, what is P(both red)?',
                f'Determine the probability of drawing two red chips without replacement from a bin holding only red and blue chips.',
            ]
            s1s = [
                f'The ratio of red chips to blue chips is \\({r0}:{b0}\\).',
                f'Red and blue counts stand in proportion \\({r0}:{b0}\\).',
                f'Every {r0} red chips correspond to {b0} blue chips.',
                f'Initial count ratio equals \\({r0}\\) red to \\({b0}\\) blue.',
            ]
            s2s = [
                f'There are {n_tot} chips total in the tray.',
                f'Combined red and blue inventory equals {n_tot} chips.',
                f'Total chip count is {n_tot}.',
                f'The bin holds exactly {n_tot} chips altogether.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يحتوي وعاء على رقائق حمراء وزرقاء فقط. عند سحب رقيقتين دون إرجاع، ما احتمال أن تكونا حمراوين معاً؟\n(١) نسبة الحمراء إلى الزرقاء \\({r0}:{b0}\\).\n(٢) إجمالي الرقائق {n_tot}.'
            se = f'Without replacement, \\(\\frac{{R(R-1)}}{{N(N-1)}}\\) depends on actual counts, not ratio alone. Together \\(R = {r0 * k_scale}\\) and \\(N = {n_tot}\\) fix the probability.'
            sa = f'السحب دون إرجاع يتأثر بالعدد الفعلي وليس بالنسب فقط، وبدمج (١) و(٢) يتحدد العدد والاحتمال بدقة.'

        elif sub == 11:  # BOTH: Cost + net % margin -> dollar profit
            outcome = 'BOTH'
            cost_c = 80 + vi * 20
            mk_p = 25 + (vi % 3) * 10
            dc_p = 10 + (vi % 2) * 10
            qs = [
                f'An appliance bought at wholesale cost \\(C\\) is marked up and then discounted. What is the dollar profit earned per unit?',
                f'A retailer marks up wholesale cost \\(C\\) and applies one clearance discount. Find the unit profit in dollars.',
                f'Determine the exact dollar profit on an item purchased at cost \\(C\\), marked up, and then discounted.',
                f'Compute the dollar net profit per item after markup and subsequent discount.',
            ]
            s1s = [
                f'Wholesale cost \\(C\\) equals \\${cost_c}.',
                f'Each unit costs the retailer \\${cost_c}.',
                f'Original acquisition cost is \\${cost_c}.',
                f'Unit cost satisfies \\(C = \\${cost_c}\\).',
            ]
            s2s = [
                f'The item is marked up {mk_p}% above cost and then discounted {dc_p}% off the marked price.',
                f'Pricing applies a +{mk_p}% markup followed by a -{dc_p}% markdown.',
                f'Marked price is {100 + mk_p}% of cost, then reduced by {dc_p}%.',
                f'A {mk_p}% markup precedes a {dc_p}% sale reduction off list price.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يُشترى منتج بسعر جملة \\(C\\) ثم يُرفع سعره ويُخصم لاحقاً لدى {org_ar}. ما صافي الربح بالدولار؟\n(١) التكلفة \\(C = {cost_c}\\) دولاراً.\n(٢) يُرفع السعر بنسبة {mk_p}% ثم يُخصم {dc_p}%.'
            se = f'(1) omits percent margin; (2) omits dollar base. Combined: \\(\\text{{Profit}} = {cost_c} \\cdot [{(100+mk_p)/100:.2f} \\cdot {(100-dc_p)/100:.2f} - 1]\\) is unique.'
            sa = 'تحتاج قيمة الربح بالدولار إلى التكلفة الأصلية (١) ونسبتَي الزيادة والخصم (٢) معاً.'

        elif sub == 12:  # EACH: Mean of 7 consecutive integers via min or max
            outcome = 'EACH'
            n_seq = 7
            a_lo = 10 + vi * 3
            a_hi = a_lo + n_seq - 1
            qs = [
                f'What is the arithmetic mean of {n_seq} consecutive integers?',
                f'Find the exact average of a sequence of {n_seq} consecutive integers.',
                f'Determine the arithmetic mean across {n_seq} consecutive whole numbers.',
                f'Compute the average value of {n_seq} consecutive integers.',
            ]
            s1s = [
                f'The smallest of the {n_seq} integers is {a_lo}.',
                f'Minimum value in the consecutive list equals {a_lo}.',
                f'The sequence starts at {a_lo}.',
                f'First integer in the run is {a_lo}.',
            ]
            s2s = [
                f'The largest of the {n_seq} integers is {a_hi}.',
                f'Maximum value in the consecutive list equals {a_hi}.',
                f'The sequence ends at {a_hi}.',
                f'Final integer in the run is {a_hi}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ما المتوسط الحسابي لـ {n_seq} أعداد صحيحة متتالية؟\n(١) أصغرها يساوي {a_lo}.\n(٢) أكبرها يساوي {a_hi}.'
            se = f'Any single endpoint fixes all {n_seq} consecutive integers, giving mean \\({a_lo + 3}\\) independently.'
            sa = f'تحديد أي طرف في أعداد صحيحة متتالية يحدد السلسلة كلها ومتوسطها {a_lo + 3} مباشرة.'

        elif sub == 13:  # EACH: Fund ratio equivalence (Equities vs Bonds)
            outcome = 'EACH'
            r_eq = 3 + vi
            k_mul = 10 + vi * 5
            qs = [
                f'A portfolio divides capital solely between Equities and Bonds. What percentage of total capital sits in Equities?',
                f'Find the percent share allocated to Equities inside a fund restricted to Equities and Bonds.',
                f'Of all capital invested across Equities and Bonds only, what percent is held in Equities?',
                f'Determine the Equity allocation percentage in a two-asset portfolio of Equities and Bonds.',
            ]
            s1s = [
                f'Equities hold {r_eq} times as much capital as Bonds.',
                f'Capital in Equities equals \\({r_eq}\\) times capital in Bonds.',
                f'Equity funding stands at {r_eq} times Bond funding.',
                f'The dollar ratio of Equities to Bonds is \\({r_eq}:1\\).',
            ]
            s2s = [
                f'For every \\${k_mul} invested in Bonds, \\${k_mul * r_eq} is invested in Equities.',
                f'Bond holdings of \\${k_mul} correspond to \\${k_mul * r_eq} in Equities.',
                f'Allocation maintains \\${k_mul * r_eq} Equities per \\${k_mul} Bonds.',
                f'Ratio of Equities to Bonds matches \\${k_mul * r_eq} to \\${k_mul}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يوزع صندوق استثماري رأس ماله بين الأسهم والسندات فقط لدى {org_ar}. ما النسبة المئوية للأسهم؟\n(١) أموال الأسهم {r_eq} أمثال السندات.\n(٢) مقابل كل {k_mul} دولاراً في السندات يُستثمر {k_mul * r_eq} دولاراً في الأسهم.'
            se = f'Both statements fix the exact ratio \\({r_eq}:1\\), giving Equity share \\(\\frac{{{r_eq}}}{{{r_eq + 1}}} \\times 100\\%\\) independently.'
            sa = f'كلتا العبارتين تحددان النسبة \\({r_eq}:1\\) بمفردها، فتكفي كل منهما وحدها.'

        elif sub == 14:  # EACH + VENN figure: Union count n(A union B)
            outcome = 'EACH'
            set_a, set_b = venn_pairs[(vi + 2) % len(venn_pairs)]
            n_tot = 120 + vi * 10
            n_neither = 15 + vi * 2
            n_union = n_tot - n_neither
            n_a = 65 + vi * 5
            n_only_b = n_union - n_a
            fig = {
                'type': 'venn',
                'title': f'{SHORT_ORGS[(k + 4) % len(SHORT_ORGS)]} Cohort ({set_a}/{set_b})',
                'setA': set_a,
                'setB': set_b,
                'textA': '?',
                'textB': '?',
                'both': '?',
            }
            qs = [
                f'Among {n_tot} trainees in the Venn diagram, how many participate in at least one of {set_a} or {set_b}?',
                f'Out of {n_tot} trainees mapped in the Venn diagram, find the count belonging to {set_a} or {set_b} (or both).',
                f'Using the Venn diagram for {n_tot} participants, determine how many take {set_a}, {set_b}, or both.',
                f'For the {n_tot} staff shown in the Venn diagram, how many belong to the union of {set_a} and {set_b}?',
            ]
            s1s = [
                f'Exactly {n_neither} trainees participate in neither {set_a} nor {set_b}.',
                f'Count outside both circles in the diagram is {n_neither}.',
                f'Staff taking neither {set_a} nor {set_b} total {n_neither}.',
                f'Neither-program count equals {n_neither}.',
            ]
            s2s = [
                f'Exactly {n_a} trainees take {set_a}, and {n_only_b} take {set_b} without {set_a}.',
                f'Total in {set_a} is {n_a}, while {set_b}-only count equals {n_only_b}.',
                f'{set_a} enrolls {n_a} staff, and {n_only_b} belong exclusively to {set_b}.',
                f'Set {set_a} holds {n_a} members plus {n_only_b} exclusive to {set_b}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'من بين {n_tot} متدرباً في مخطط فن لدى {org_ar}، كم متدرباً يشارك في {set_a} أو {set_b} على الأقل؟\n(١) {n_neither} لا يشاركون في أي منهما.\n(٢) {n_a} في {set_a} و {n_only_b} في {set_b} فقط.'
            se = f'(1) subtracts neither: \\({n_tot} - {n_neither} = {n_union}\\). (2) adds set A and B-only: \\({n_a} + {n_only_b} = {n_union}\\). Each alone suffices.'
            sa = f'تطرح (١) من لا يشاركون من {n_tot}، وتجمع (٢) المجموعة الأولى مع المنفردين في الثانية، فكل منهما تعطي {n_union} وحدها.'

        elif sub == 15:  # EACH: Constant production rate equivalence
            outcome = 'EACH'
            r_hr = 40 + vi * 5
            k_hrs = 3 + (vi % 4)
            tot_u = r_hr * 12
            qs = [
                f'Operating at a constant hourly rate, how many hours does Printer P take to produce {tot_u} catalogs?',
                f'How many hours are required for Printer P to output {tot_u} catalogs at its constant rate?',
                f'At steady output speed, find the hours needed for Printer P to print {tot_u} catalogs.',
                f'Determine Printer P total hours to complete {tot_u} catalogs.',
            ]
            s1s = [
                f'Printer P outputs {r_hr} catalogs per hour.',
                f'Production rate equals {r_hr} catalogs each hour.',
                f'Hourly capacity stands at {r_hr} catalogs.',
                f'Printer P prints {r_hr} catalogs every 60 minutes.',
            ]
            s2s = [
                f'In {k_hrs} hours, Printer P completes {k_hrs * r_hr} catalogs.',
                f'A {k_hrs}-hour run produces exactly {k_hrs * r_hr} catalogs.',
                f'Over {k_hrs} hours at steady rate, output reaches {k_hrs * r_hr} catalogs.',
                f'Output during {k_hrs} hours totals {k_hrs * r_hr} catalogs.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'تعمل طابعة بمعدل ثابت لإنتاج {tot_u} كتيباً لدى {org_ar}. كم ساعة تستغرق؟\n(١) تنتج {r_hr} كتيباً في الساعة.\n(٢) تنتج {k_hrs * r_hr} كتيباً في {k_hrs} ساعات.'
            se = f'Both (1) and (2) fix hourly rate \\({r_hr}\\text{{ catalogs/hr}}\\), giving 12 hours independently.'
            sa = f'كل من (١) و(٢) بمفردها تحدد معدل الإنتاج ({r_hr} في الساعة) ومن ثم الزمن المطلوب.'

        elif sub == 16:  # NEITHER: Mean + Range on 4 distinct ints -> median not unique
            outcome = 'NEITHER'
            m_val = 10 + vi * 2
            rng_val = 8
            qs = [
                f'A list consists of 4 distinct positive integers. What is the median of the 4 integers?',
                f'Four different positive integers form a dataset. Find the exact median of the dataset.',
                f'Determine the unique median of a set of 4 distinct positive integers.',
                f'What single number equals the median of 4 unequal positive integers?',
            ]
            s1s = [
                f'The arithmetic mean of the 4 integers is {m_val}.',
                f'Sum of all 4 integers equals {4 * m_val}.',
                f'Average value across the 4 numbers is {m_val}.',
                f'The mean of the dataset stands at {m_val}.',
            ]
            s2s = [
                f'The range of the 4 integers is {rng_val}.',
                f'Difference between largest and smallest integers equals {rng_val}.',
                f'Max minus min across the 4 integers is {rng_val}.',
                f'Spread from min to max equals {rng_val}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'تتكون قائمة من ٤ أعداد صحيحة موجبة مختلفة. ما وسيطها؟\n(١) متوسطها الحسابي {m_val}.\n(٢) مداها {rng_val}.'
            se = f'Let \\(c = {m_val - 10}\\): both \\({{6+c, 9+c, 11+c, 14+c}}\\) (median {m_val}) and \\({{7+c, 8+c, 10+c, 15+c}}\\) (median {m_val - 1}) have mean {m_val} and range 8.'
            sa = 'توجد مجموعتان بأرقام مختلفة تحققان نفس المتوسط والمدى لكن بوسيطين مختلفين، لذا المعطيات غير كافية.'

        elif sub == 17:  # NEITHER: Percent increase comparison without base prices
            outcome = 'NEITHER'
            pa_pct = 20 + vi * 5
            pb_pct = 10 + vi * 2
            qs = [
                f'Last quarter both Product A and Product B increased in price. Did Product A increase by more dollars than Product B?',
                f'Both Product A and Product B experienced price hikes. Was the dollar increase on Product A strictly greater than on Product B?',
                f'Compare last quarter price hikes: did Product A rise by a larger dollar amount than Product B?',
                f'Did the absolute dollar price gain of Product A exceed that of Product B?',
            ]
            s1s = [
                f'Product A increased by {pa_pct}%, whereas Product B increased by {pb_pct}%.',
                f'Percentage gains were {pa_pct}% for Product A and {pb_pct}% for Product B.',
                f'Product A rose {pa_pct}% while Product B rose {pb_pct}%.',
                f'Relative markups equaled {pa_pct}% on A and {pb_pct}% on B.',
            ]
            s2s = [
                f'Prior to the increase, Product B had a higher price than Product A.',
                f'Before the hike, Product B cost strictly more than Product A.',
                f'Initial price of Product B exceeded the initial price of Product A.',
                f'Product A started cheaper than Product B before the price change.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'ارتفع سعر المنتجين A و B الربع الماضي لدى {org_ar}. هل كانت الزيادة بالدولار في المنتج A أكبر منها في B؟\n(١) ارتفع A بنسبة {pa_pct}% وارتفع B بنسبة {pb_pct}%.\n(٢) قبل الزيادة كان سعر B أعلى من سعر A.'
            se = f'Product A has the higher % rate ({pa_pct}% > {pb_pct}%), but Product B has the higher base price. Depending on actual prices, either dollar hike can dominate.'
            sa = 'نسبة زيادة A أكبر، لكن السعر الأساسي لـ B أعلى، ما يجعل الزيادة بالدولار غير محددة.'

        elif sub == 18:  # NEITHER: Venn overlap bounded only by inequality on neither
            outcome = 'NEITHER'
            n_staff = 80 + vi * 10
            c_a = 50 + vi * 5
            c_b = 45 + vi * 5
            cap_n = 4 + (vi % 4)
            qs = [
                f'Of {n_staff} analysts, {c_a} use Python and {c_b} use SQL. How many analysts use both?',
                f'Among {n_staff} staff ({c_a} in Python, {c_b} in SQL), determine the exact count using both tools.',
                f'Find the exact number of analysts using both Python and SQL out of {n_staff} total ({c_a} Python, {c_b} SQL).',
                f'How many of the {n_staff} analysts use both Python and SQL given {c_a} Python and {c_b} SQL users?',
            ]
            s1s = [
                f'At least 1 analyst uses neither Python nor SQL.',
                f'The count using neither language is strictly positive.',
                f'More than 0 analysts lack both Python and SQL.',
                f'At least one person is outside both groups.',
            ]
            s2s = [
                f'At most {cap_n} analysts use neither Python nor SQL.',
                f'Count outside both sets does not exceed {cap_n}.',
                f'No more than {cap_n} analysts use neither tool.',
                f'Neither-group count is capped at {cap_n}.',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'من بين {n_staff} محللاً لدى {org_ar} يستخدم {c_a} لغة Python و{c_b} لغة SQL. كم محللاً يستخدم اللغتين معاً؟\n(١) محلل واحد على الأقل لا يستخدم أياً منهما.\n(٢) لا يزيد عدد من لا يستخدمون أياً منهما عن {cap_n}.'
            se = f'Together, neither-count can be any integer from 1 through {cap_n}, shifting the overlap \\({c_a}+{c_b}+\\text{{neither}}-{n_staff}\\) across {cap_n} different answers.'
            sa = f'يبقى عدد غير المستخدمين ممكناً بين ١ و{cap_n}، فتختلف قيمة التقاطع تبعاً لذلك.'

        else:  # NEITHER: 3-part ratio without total dollars
            outcome = 'NEITHER'
            r1, r2, r3 = 2 + (vi % 3), 3 + ((vi + 1) % 3), 5 + (vi % 4)
            qs = [
                f'A grant is divided exclusively among Research, Marketing, and Operations. How many dollars does Operations receive?',
                f'Determine the dollar funding allocated to Operations out of a grant split among Research, Marketing, and Operations.',
                f'Find the exact dollar amount awarded to Operations from the three-team grant.',
                f'What is Operations dollar share in the Research-Marketing-Operations budget?',
            ]
            s1s = [
                f'Research and Marketing split funds in the ratio \\({r1}:{r2}\\).',
                f'Allocation ratio of Research to Marketing equals \\({r1}:{r2}\\).',
                f'Every \\${r1} in Research matches \\${r2} in Marketing.',
                f'Research to Marketing funding proportion is \\({r1}\\) to \\({r2}\\).',
            ]
            s2s = [
                f'Marketing and Operations split funds in the ratio \\({r2}:{r3}\\).',
                f'Allocation ratio of Marketing to Operations equals \\({r2}:{r3}\\).',
                f'Every \\${r2} in Marketing matches \\${r3} in Operations.',
                f'Marketing to Operations funding proportion is \\({r2}\\) to \\({r3}\\).',
            ]
            qe = _wrap_ds_di_frame(vi + sub * 3, org_en, ctx_en, qs, s1s, s2s)
            qa = f'يُوزع تمويل بين البحث والتسويق والعمليات لدى {org_ar}. كم دولاراً تحصل عليه العمليات؟\n(١) نسبة البحث إلى التسويق \\({r1}:{r2}\\).\n(٢) نسبة التسويق إلى العمليات \\({r2}:{r3}\\).'
            se = f'Combining both ratios determines the full ratio \\({r1}:{r2}:{r3}\\) and percentages, but without any dollar total or difference, dollar amounts remain unscaled.'
            sa = f'الدمج يحدد النسبة الكاملة \\({r1}:{r2}:{r3}\\) دون أي قيمة مالية مرجعية، فالمبلغ بالدولار غير محدد.'

        ch, cha = _ds_choices(outcome, k, t_idx)
        item = _emit(
            tracker, start_idx + k, 'gmatdi-ds-word-stats', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Distinguish between ratio/percentage questions (scale-free) and count/dollar questions (require a base).',
                'Check whether visual figures leave target unknowns symbolic before judging sufficiency.',
                'Test extreme values for median, standard deviation, and overlapping sets.',
            ],
            [
                'فرق بين أسئلة النسب (لا تحتاج لمجموع كلي) وأسئلة المبالغ والأعداد (تحتاج لقيمة مرجعية).',
                'تحقق من الخانات المجهولة في الجدول أو المخطط قبل الحكم على الكفاية.',
                'جرّب قيماً متطرفة عند اختبار الوسيط والانحراف المعياري والمجموعات المتداخلة.',
            ],
            None, fig,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 5. gmatdi-table-analysis (160 items): 100% table / two_way_table (16 x 10)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_table_analysis_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        org_en, org_ar = ORGS[(k * 7 + 1) % len(ORGS)]
        cert = None

        if sub == 0:
            # 5-row multi-column table: sort ascending by Margin (%) -> median value
            divs, corner, tbl_cap = TABLE_REGIONS[vi % len(TABLE_REGIONS)]
            ext_divs = divs + ['Export', 'Online']
            m_vals = [12 + vi, 18 + vi * 2, 25 + vi, 31 + vi * 2, 39 + vi]
            # distinct non-monotone assignment
            perm = [(i * 2 + vi) % 5 for i in range(5)]
            if len(set(perm)) < 5:
                perm = [(i + vi) % 5 for i in range(5)]
            assigned = [m_vals[p] for p in perm]
            med_val = sorted(assigned)[2]
            fig = {
                'type': 'table',
                'caption': f'{org_en} {tbl_cap} Margin Table',
                'headers': [corner, 'Revenue (USD M)', 'Operating Margin (%)', 'Staff Count'],
                'rows': [
                    [ext_divs[i], str(30 + i * 12 + vi), str(assigned[i]), str(80 + i * 25 + vi * 3)]
                    for i in range(5)
                ],
            }
            ans_s = f'\\({med_val}\\)'
            dists = distinct_int_distractors(med_val, [m_vals[1] - med_val, m_vals[3] - med_val, -4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {med_val}'
            conds = [
                f'the five-row {tbl_cap.lower()} table reports Operating Margin (%) alongside revenue and staff across five units',
                f'sorting the performance table by Operating Margin (%) arranges the five recorded margins {assigned}',
                f'table entries display five unit operating margins in percent alongside revenue and headcount',
                f'after sorting the table ascending by Operating Margin (%), the middle row identifies the median margin',
                f'the regional table tabulates five distinct Operating Margin (%) readings across {ext_divs[0]} through {ext_divs[4]}',
            ]
            asks = [
                'exact median Operating Margin (%) across the five rows (omit %)',
                'middle value of Operating Margin (%) once sorted (without %)',
                'median margin percentage shown in the table (drop % sign)',
                'exact 3rd-ranked Operating Margin (%) in the sorted table',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول الأداء لدى {org_ar} هامش التشغيل المئوي لخمس وحدات. بعد فرز الجدول تصاعدياً، ما القيمة الوسيطة لهامش التشغيل (دون رمز ٪)؟'
            se = f'Sort the 5 margins ascending: {sorted(assigned)}. The 3rd (median) entry is {med_val}.'
            sa = f'بترتيب قيم الهامش الخمس تصاعدياً {sorted(assigned)} يكون الوسيط هو {med_val}.'

        elif sub == 1:
            # Dual-threshold conditional filter sum across 5 supplier rows
            lead_cap = 6 + (vi % 3)
            def_cap = 4
            sup_names = ['Apex', 'Beacon', 'Crest', 'Delta', 'Echo']
            leads = [4, 7, 5, 9, 6]
            defs = [2, 3, 5, 1, 3]
            units = [120 + vi * 10, 150 + vi * 15, 90 + vi * 10, 200 + vi * 20, 140 + vi * 10]
            # shift pattern slightly with vi
            if vi % 2 == 1:
                leads[1] = 5
                defs[2] = 2
            qual_sum = sum(units[i] for i in range(5) if leads[i] <= lead_cap and defs[i] <= def_cap)
            fig = {
                'type': 'table',
                'caption': f'{org_en} Supplier Compliance Schedule',
                'headers': ['Supplier', 'Lead Time (days)', 'Defect Rate (%)', 'Annual Units'],
                'rows': [
                    [sup_names[i], str(leads[i]), str(defs[i]), str(units[i])]
                    for i in range(5)
                ],
            }
            ans_s = f'\\({qual_sum}\\)'
            dists = distinct_int_distractors(qual_sum, [-100, 110, 220], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {qual_sum}'
            conds = [
                f'the supplier table tracks lead time, defect rate, and annual units across five vendors',
                f'filtering the table for Lead Time at most {lead_cap} days AND Defect Rate at most {def_cap}% isolates qualifying vendors',
                f'procurement screens the vendor table for rows meeting both Lead Time <= {lead_cap} days and Defect Rate <= {def_cap}%',
                f'table entries list five suppliers evaluated against max lead time {lead_cap} days and max defect rate {def_cap}%',
                f'two simultaneous filters on the supplier table require Lead Time <= {lead_cap} days and Defect Rate <= {def_cap}%',
            ]
            asks = [
                'combined Annual Units supplied by all qualifying vendors',
                'sum of Annual Units across rows passing both table criteria',
                'total Annual Units from vendors satisfying both thresholds',
                'aggregate Annual Units for the filtered subset',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يوضح جدول الموردين لدى {org_ar} مدة التوريد ونسبة العيوب والوحدات السنوية. ما مجموع الوحدات السنوية للموردين الذين لا تتجاوز مدة توريدهم {lead_cap} أيام ولا تتجاوز عيوبهم {def_cap}% معاً؟'
            qual_names = [sup_names[i] for i in range(5) if leads[i] <= lead_cap and defs[i] <= def_cap]
            se = f'Qualifying rows meeting both filters ({qual_names}) sum to {qual_sum} Annual Units.'
            sa = f'الصفوف المحققة للشرطين معاً تعطي مجموع وحدات سنوية قدره {qual_sum}.'

        elif sub == 2:
            # Two-way table weighted margin ($M)
            rows_lbl, corner_lbl, tbl_cap = TABLE_REGIONS[(vi + 2) % len(TABLE_REGIONS)]
            u1 = 20 + (vi % 5) * 5
            u2 = 30 + ((vi + 1) % 4) * 5
            u3 = 100 - u1 - u2
            m1 = 16 + (vi % 5) * 2
            m2 = 24 + ((vi + 2) % 4) * 2
            m3 = 12 + ((vi + 1) % 6) * 2
            w_num = u1 * m1 + u2 * m2 + u3 * m3
            r_ans = sp.Rational(w_num, 100)
            fig = {
                'type': 'two_way_table',
                'corner': corner_lbl,
                'rows': rows_lbl,
                'cols': ['Volume Share (%)', 'Unit Profit ($)'],
                'data': [[str(u1), str(m1)], [str(u2), str(m2)], [str(u3), str(m3)]],
                'caption': f'{org_en} {tbl_cap} Weighted Profit',
            }
            ans_s = _fmt_cents(w_num)
            dists = _distinct_cents_distractors(w_num, [-150, 150, 300], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            conds = [
                f'the two-way table lists Volume Share (%) and Unit Profit ($) across {rows_lbl[0]}, {rows_lbl[1]}, and {rows_lbl[2]}',
                f'table entries show volume weights ({u1}%, {u2}%, {u3}%) summing to 100% with profits \\${m1}, \\${m2}, and \\${m3}',
                f'weighted contribution across the table multiplies each share in {rows_lbl} by its unit profit',
                f'from the {tbl_cap.lower()} table, unit profits of {m1}, {m2}, and {m3} carry shares {u1}%, {u2}%, and {u3}%',
                f'the table records portfolio shares summing to 100% paired with dollar unit profits',
            ]
            asks = [
                'overall weighted average unit profit in dollars',
                'exact weighted mean profit ($) across all three rows',
                'composite profit per unit in dollars from the table',
                'weighted dollar unit profit',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض الجدول المزدوج لدى {org_ar} حصة الحجم المئوية وربح الوحدة بالدولار. ما المتوسط الموزون لربح الوحدة بالدولار؟'
            se = f'Weighted mean \\(= \\frac{{{u1}({m1}) + {u2}({m2}) + {u3}({m3})}}{{100}} = {ans_s[2:-2]}\\).'
            sa = f'بضرب كل حصة في ربحها والقسمة على ١٠٠ ينتج {ans_s}.'

        elif sub == 3:
            # Categorical sort tie-break: sort ascending by Risk Score, tiebreak descending by ROI %
            projs = ['Atlas', 'Boreal', 'Cobalt', 'Delta', 'Everest']
            risks = [3, 2, 2, 4, 1]
            rois = [18 + vi, 22 + vi, 27 + vi, 15 + vi, 14 + vi]
            budgets = [120 + vi * 5, 95 + vi * 5, 110 + vi * 5, 80 + vi * 5, 140 + vi * 5]
            ordered = sorted(range(5), key=lambda i: (risks[i], -rois[i]))
            rank_pos = 1 if vi % 2 == 0 else 2  # 2nd or 3rd place
            rank_lbl = '2nd' if rank_pos == 1 else '3rd'
            rank_ar = 'الثاني' if rank_pos == 1 else 'الثالث'
            ans_proj = projs[ordered[rank_pos]]
            other_projs = [projs[i] for i in ordered if projs[i] != ans_proj][:3]
            ch, cha = place_choices(ans_proj, ans_proj, [(p, p) for p in other_projs], t_idx)
            fig = {
                'type': 'table',
                'caption': f'{org_en} Capital Project Screening Table',
                'headers': ['Project', 'Risk Score', 'ROI (%)', 'Budget (USD K)'],
                'rows': [
                    [projs[i], str(risks[i]), str(rois[i]), str(budgets[i])]
                    for i in range(5)
                ],
            }
            conds = [
                f'the screening table ranks projects primarily ascending by Risk Score, breaking ties descending by ROI (%)',
                f'sorting the project table from lowest to highest Risk Score and placing higher ROI (%) first on ties',
                f'under the multi-level sort policy on the project table (lowest Risk Score first, highest ROI on ties)',
                f'five candidate initiatives appear in the capital table with Risk Score, ROI (%), and Budget (USD K)',
                f'ordering the table rows by ascending Risk Score with descending ROI (%) tiebreak',
            ]
            asks = [
                f'project sitting in the {rank_lbl} position under this sorting order',
                f'initiative ranked {rank_lbl} when sorted as specified in the table',
                f'project occupying rank {rank_pos + 1} in the sorted table',
                f'{rank_lbl}-ranked project after applying both sort rules',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يرتب جدول المشاريع لدى {org_ar} المشاريع تصاعدياً حسب درجة المخاطرة، وعند التساوي تنازلياً حسب العائد. أي مشروع يحتل المركز {rank_ar}؟'
            se = f'Ordered by (Risk ascending, ROI descending): {[projs[i] for i in ordered]}; the {rank_lbl} project is {ans_proj}.'
            sa = f'الترتيب الكامل حسب الشرطين يجعل المشروع {ans_proj} في المركز {rank_ar}.'

        elif sub == 4:
            # Two-way contingency matrix 3x3: conditional percentage
            a1, a2, a3 = 18 + vi * 2, 4 + (vi % 3), 2 + (vi % 2)
            b1, b2, b3 = 22 + vi, 6 + (vi % 3), 3
            c1, c2, c3 = 14 + vi, 5, 1 + (vi % 2)
            row_tot = a1 + a2 + a3
            r_pct = sp.Rational(a1 * 100, row_tot)
            ans_s = fmt_frac(r_pct)
            dists = distinct_frac_distractors(r_pct.p, r_pct.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_pct.p}, {r_pct.q})'
            fig = {
                'type': 'two_way_table',
                'corner': 'Mode',
                'rows': ['Air Express', 'Ocean Freight', 'Rail Carrier'],
                'cols': ['On-Time', 'Delayed', 'Damaged'],
                'data': [[str(a1), str(a2), str(a3)], [str(b1), str(b2), str(b3)], [str(c1), str(c2), str(c3)]],
                'caption': f'{org_en} Freight Delivery Status Matrix',
            }
            conds = [
                f'the delivery matrix table classifies shipments by mode (Air, Ocean, Rail) and status (On-Time, Delayed, Damaged)',
                f'Air Express rows in the two-way table list {a1} On-Time, {a2} Delayed, and {a3} Damaged consignments',
                f'conditional transit outcomes appear across the 3x3 logistics table',
                f'in the freight table, Air Express totals {row_tot} shipments with {a1} arriving On-Time',
                f'evaluating conditional on-time rate for Air Express inside the shipment table',
            ]
            asks = [
                'percentage of Air Express shipments arriving On-Time (omit %)',
                'exact percent On-Time among Air Express consignments (without %)',
                'conditional On-Time rate (no % sign) for the Air Express row',
                'Air Express On-Time percentage (drop %)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يصنف الجدول المزدوج للشحن لدى {org_ar} الشحنات حسب الوسيلة والحالة. ما النسبة المئوية للشحنات الجوية التي وصلت في الموعد (دون رمز ٪)؟'
            se = f'Air Express total is \\({a1}+{a2}+{a3} = {row_tot}\\); On-Time % is \\(\\frac{{{a1}}}{{{row_tot}}} \\times 100 = {ans_s[2:-2]}\\).'
            sa = f'إجمالي الشحن الجوي {row_tot}، ونسبة الالتزام بالموعد هي {ans_s}.'

        elif sub == 5:
            # Table: Mean minus Median across 5 numeric entries (exact integer/half)
            vals_5 = [20 + vi * 2, 24 + vi * 2, 28 + vi * 2, 34 + vi * 2, 44 + vi * 2]
            # sum = 150 + 10*vi -> mean = 30 + 2*vi, median = 28 + 2*vi -> mean - median = 2!
            # Vary spread with vi so diff changes!
            vals_5 = [18 + vi * 2, 22 + vi * 2, 26 + vi * 2, 34 + vi * 2, 45 + (vi % 4) * 5 + vi * 2]
            tot_5 = sum(vals_5)
            med_5 = sorted(vals_5)[2]
            r_diff = sp.Rational(tot_5, 5) - med_5
            ans_s = fmt_frac(r_diff)
            dists = distinct_frac_distractors(r_diff.p, r_diff.q) if r_diff.q != 1 else distinct_int_distractors(r_diff.p, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_diff.p}, {r_diff.q})'
            branches = ['Centerville', 'Oakridge', 'Fairview', 'Lakeside', 'Westport']
            fig = {
                'type': 'table',
                'caption': f'{org_en} Branch Quarterly Sales Table',
                'headers': ['Branch', 'Sales (USD K)', 'Growth (%)', 'NPS'],
                'rows': [
                    [branches[i], str(vals_5[i]), str(6 + i * 2 + vi), str(58 + i * 3)]
                    for i in range(5)
                ],
            }
            conds = [
                f'the branch table reports Sales (USD K) of {vals_5} across five retail locations',
                f'comparing center measures on the Sales (USD K) column of the five-branch table',
                f'the table lists Sales (USD K) values {vals_5} alongside growth and NPS metrics',
                f'sorting the Sales (USD K) column in the table separates median {med_5} from the five-branch average',
                f'evaluating skewness on the Sales (USD K) column inside the branch performance table',
            ]
            asks = [
                'exact amount by which the arithmetic mean exceeds the median of Sales (USD K)',
                'difference (Mean minus Median) across the five Sales (USD K) entries',
                'positive gap between average Sales (USD K) and median Sales (USD K)',
                'mean minus median for the Sales (USD K) column in the table',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول الفروع لدى {org_ar} المبيعات بآلاف الدولارات. بكم يزيد المتوسط الحسابي للمبيعات عن الوسيط في الجدول؟'
            se = f'Mean \\(= {tot_5}/5 = {sp.Rational(tot_5, 5)}\\); Median \\(= {med_5}\\); Difference \\(= {ans_s[2:-2]}\\).'
            sa = f'المتوسط الحسابي {tot_5/5} والوسيط {med_5}، والفرق بينهما {ans_s}.'

        elif sub == 6:
            # Audit compliance statement evaluation (Which statement is TRUE from table?)
            pass_r = [92 + (vi % 3), 85, 94 + (vi % 2), 88, 91]
            waits = [3, 2, 5, 4, 2]
            costs = [42 + vi, 38 + vi, 55 + vi, 46 + vi, 39 + vi]
            facs = ['Lab A', 'Lab B', 'Lab C', 'Lab D', 'Lab E']
            n_pass90 = sum(1 for p in pass_r if p >= 90)
            n_both = sum(1 for p, w in zip(pass_r, waits) if p >= 90 and w <= 3)
            ans_e = f'Exactly {n_both} facilities achieve Pass Rate >= 90% and Wait Time <= 3 hr'
            ans_a = f'حقق {n_both} مراكز بالضبط معدل نجاح لا يقل عن ٩٠٪ وزمن انتظار لا يتجاوز ٣ ساعات'
            d_list = [
                ('All five facilities keep Cost/Sample strictly under $40', 'جميع المراكز الخمسة تقل تكلفتها عن ٤٠ دولاراً'),
                (f'Exactly {n_pass90 - 1} facilities achieve Pass Rate >= 90%', f'حقق {n_pass90 - 1} مراكز فقط معدل نجاح ٩٠٪ فأكثر'),
                ('The facility with the lowest cost also has the highest pass rate', 'المركز الأقل تكلفة يحقق أعلى معدل نجاح'),
            ]
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)
            fig = {
                'type': 'table',
                'caption': f'{org_en} Clinical Lab Quality Table',
                'headers': ['Facility', 'Pass Rate (%)', 'Wait Time (hr)', 'Cost/Sample ($)'],
                'rows': [
                    [facs[i], str(pass_r[i]), str(waits[i]), str(costs[i])]
                    for i in range(5)
                ],
            }
            conds = [
                f'the clinical quality table benchmarks five labs across Pass Rate (%), Wait Time (hr), and Cost/Sample ($)',
                f'auditors verify multi-column assertions against the five-facility lab table',
                f'comparing Pass Rate, Wait Time, and Cost/Sample across all five rows of the clinical table',
                f'the compliance table records performance metrics across Lab A through Lab E',
                f'checking threshold statements across every facility listed in the lab table',
            ]
            asks = [
                'statement strictly supported as TRUE by the table data',
                'assertion verified as accurate across the five table rows',
                'statement matching every figure in the clinical table',
                'true conclusion directly implied by the table',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يُقارن جدول جودة المختبرات لدى {org_ar} خمسة مراكز في النجاح والانتظار والتكلفة. أي عبارة صحيحة تماماً وفق بيانات الجدول؟'
            se = f'Lab A ({pass_r[0]}%, 3 hr) and Lab E ({pass_r[4]}%, 2 hr) meet Pass Rate >= 90% and Wait <= 3 hr (Lab C has Wait 5 hr), giving {n_both}.'
            sa = f'المعملان A و E فقط يحققان الشرطين معاً (معدل نجاح >= 90% وزمن <= 3 ساعات)، والبقية تخالف أحد الشرطين.'

        elif sub == 7:
            # Output per Staff ratio extremum difference (max ratio - min ratio)
            staff_c = [10, 12, 15, 20, 8]
            ratios = [14 + vi, 19 + vi, 11 + vi, 16 + vi, 22 + vi]
            outputs = [staff_c[i] * ratios[i] for i in range(5)]
            gap_r = max(ratios) - min(ratios)
            ans_s = f'\\({gap_r}\\)'
            dists = distinct_int_distractors(gap_r, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {gap_r}'
            units_n = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Omega']
            fig = {
                'type': 'table',
                'caption': f'{org_en} Productivity Per Staff Table',
                'headers': ['Unit', 'Output (USD K)', 'Staff', 'Power (MWh)'],
                'rows': [
                    [units_n[i], str(outputs[i]), str(staff_c[i]), str(110 + i * 15 + vi)]
                    for i in range(5)
                ],
            }
            conds = [
                f'the productivity table tabulates Output (USD K) and Staff across five operating units',
                f'computing Output per Staff (USD K/employee) for every row in the efficiency table',
                f'five organizational units report total Output (USD K), headcount, and power usage in the table',
                f'ranking rows in the table by the derived ratio Output (USD K) divided by Staff',
                f'the efficiency table contrasts Output (USD K) against Staff size across Alpha through Omega',
            ]
            asks = [
                'difference (USD K/staff) between the highest and lowest Output-per-Staff ratios',
                'range of Output-per-Staff (USD K per employee) across the five rows',
                'gap separating maximum and minimum Output/Staff in the table',
                'exact spread (USD K/person) between top and bottom efficiency ratios',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول الإنتاجية لدى {org_ar} الإنتاج بالألف دولار وعدد الموظفين لخمس وحدات. ما الفرق بين أعلى وأدنى إنتاجية للموظف الواحد؟'
            se = f'Output/Staff values are {ratios}; range is \\({max(ratios)} - {min(ratios)} = {gap_r}\\).'
            sa = f'نسب الإنتاجية لكل موظف هي {ratios}، والفرق بين الأكبر والأصغر {gap_r}.'

        elif sub == 8:
            # Two-way table Target vs Actual shortfall/surplus across 4 quarters
            t_q = [40 + vi * 2, 45 + vi * 2, 50 + vi * 2, 55 + vi * 2]
            a_q = [t_q[0] + 4, t_q[1] - 3, t_q[2] + 6, t_q[3] - 2]
            net_g = sum(a_q) - sum(t_q)
            ans_s = f'\\({net_g}\\)'
            dists = distinct_int_distractors(net_g, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_g}'
            fig = {
                'type': 'two_way_table',
                'corner': 'Quarter',
                'rows': ['Q1', 'Q2', 'Q3', 'Q4'],
                'cols': ['Target (USD M)', 'Actual (USD M)'],
                'data': [[str(t_q[i]), str(a_q[i])] for i in range(4)],
                'caption': f'{org_en} Target vs Actual Revenue Table',
            }
            conds = [
                f'the quarterly revenue table compares Target (USD M) against Actual (USD M) across Q1 through Q4',
                f'two-way table cells list planned targets {t_q} alongside realized results {a_q}',
                f'net full-year variance equals Actual sum minus Target sum across all four rows of the table',
                f'evaluating cumulative target beating across Q1-Q4 in the financial table',
                f'the quarterly comparison table logs four pairs of Target and Actual figures in millions',
            ]
            asks = [
                'cumulative net surplus (USD M) of Actual over Target across all four quarters',
                'aggregate Actual minus Target total (USD M) in the table',
                'full-year dollar surplus (USD M) across Q1 to Q4',
                'net positive variance (USD M) summed over the four rows',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يقارن الجدول المزدوج لدى {org_ar} الإيرادات المستهدفة والفعلية للأرباع الأربعة. ما صافي الفائض الإجمالي للفعلي عن المستهدف بالمليون دولار؟'
            se = f'Sum quarterly gaps \\((+4) + (-3) + (+6) + (-2) = {net_g}\\) million dollars.'
            sa = f'بجمع الفروق للأرباع الأربعة ينتج فائض صافي قدره {net_g} مليون دولار.'

        elif sub == 9:
            # 4-row portfolio table: net return = sum(alloc * (ret - fee) / 100)
            al = [30, 25, 25, 20]
            rets = [10 + vi, 8 + (vi % 3), 14 + vi, 6 + (vi % 4)]
            fees = [2, 1, 3, 1]
            net_num = sum(al[i] * (rets[i] - fees[i]) for i in range(4))
            r_ans = sp.Rational(net_num, 100)
            ans_s = _fmt_cents(net_num)
            dists = _distinct_cents_distractors(net_num, [-100, 100, 200], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            classes = ['Equities', 'Bonds', 'Real Assets', 'Cash Plus']
            fig = {
                'type': 'table',
                'caption': f'{org_en} Portfolio Net Return Table',
                'headers': ['Asset Class', 'Allocation (%)', 'Gross Return (%)', 'Fee (%)'],
                'rows': [[classes[i], str(al[i]), str(rets[i]), str(fees[i])] for i in range(4)],
            }
            conds = [
                f'the asset table records portfolio weights totaling 100%, gross annual returns, and expense fees',
                f'computing net portfolio return (Gross Return minus Fee weighted by Allocation) from the table',
                f'four asset rows in the fund table pair allocations {al} with gross returns {rets} and fees {fees}',
                f'after deducting each row fee from its gross return, the table weights net returns across 100%',
                f'the portfolio allocation table breaks out gross yield and fee percentage across four asset classes',
            ]
            asks = [
                'exact net portfolio return percentage (omit % sign)',
                'weighted average net return (%) after fees (without %)',
                'net annual return in percent across the four table classes (drop %)',
                'portfolio net yield percentage (no % symbol)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول المحفظة لدى {org_ar} نسب التوزيع والعائد الإجمالي والرسوم. ما صافي العائد المرجح للمحفظة بالنسب المئوية (دون رمز ٪)؟'
            se = f'Net returns are {[rets[i]-fees[i] for i in range(4)]}%; weighted sum is \\({net_num}/100 = {ans_s[2:-2]}\\).'
            sa = f'بطرح الرسوم من العائد لكل فئة ثم حساب المتوسط المرجح نحصل على {ans_s}.'

        elif sub == 10:
            # Composite score sorting: Score = A + 2*B -> find 2nd highest vendor
            v_names = ['Nova', 'Orion', 'Pulse', 'Quorum', 'Relay']
            s_a = [40 + vi, 35 + vi, 48 + vi, 30 + vi, 42 + vi]
            s_b = [20, 26, 15, 29, 22]
            comps = [s_a[i] + 2 * s_b[i] for i in range(5)]
            ranked = sorted(range(5), key=lambda i: -comps[i])
            ans_v = v_names[ranked[1]]
            other_vs = [v_names[i] for i in ranked if v_names[i] != ans_v][:3]
            ch, cha = place_choices(ans_v, ans_v, [(v, v) for v in other_vs], t_idx)
            fig = {
                'type': 'table',
                'caption': f'{org_en} Vendor Composite Evaluation Table',
                'headers': ['Vendor', 'Quality Score (A)', 'Speed Score (B)', 'Lead Days'],
                'rows': [[v_names[i], str(s_a[i]), str(s_b[i]), str(5 + i)] for i in range(5)],
            }
            conds = [
                f'the evaluation table scores five vendors using composite rule \\(S = A + 2B\\)',
                f'ranking the vendor table descending by weighted index \\(A + 2B\\) identifies the top performers',
                f'procurement grades rows in the table via formula \\(\\text{{Score}} = A + 2B\\)',
                f'five vendors in the benchmark table hold distinct pairs of Quality (A) and Speed (B)',
                f'applying weighted composite \\(A + 2B\\) across every row of the vendor table',
            ]
            asks = [
                'vendor finishing strictly 2nd highest in composite score',
                'runner-up vendor when ranked descending by \\(A + 2B\\)',
                'second-ranked vendor under the composite table rule',
                'vendor in position 2 from highest to lowest composite score',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يُقيّم جدول الموردين لدى {org_ar} خمسة موردين بالمعادلة المركبة \\(A + 2B\\). أي مورد يحتل المركز الثاني تنازلياً؟'
            se = f'Composite scores: {[(v_names[i], comps[i]) for i in ranked]}; 2nd place is {ans_v}.'
            sa = f'بحساب الدرجة المركبة لكل صف يكون المورد {ans_v} في المركز الثاني.'

        elif sub == 11:
            # Clinical trial two-way table: Treatment % improved - Control % improved
            tr_imp = 32 + vi * 2
            tr_no = 50 - tr_imp
            ct_imp = 18 + vi
            ct_no = 50 - ct_imp
            diff_pp = (tr_imp - ct_imp) * 2  # both out of 50 -> *2 gives exact % points!
            ans_s = f'\\({diff_pp}\\)'
            dists = distinct_int_distractors(diff_pp, [-6, 6, 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {diff_pp}'
            fig = {
                'type': 'two_way_table',
                'corner': 'Cohort',
                'rows': ['Treatment (N=50)', 'Control (N=50)'],
                'cols': ['Improved', 'No Change'],
                'data': [[str(tr_imp), str(tr_no)], [str(ct_imp), str(ct_no)]],
                'caption': f'{org_en} Clinical Efficacy Trial Table',
            }
            conds = [
                f'the clinical table splits 100 participants evenly into 50 Treatment and 50 Control subjects',
                f'two-way trial table counts show {tr_imp} of 50 Improved in Treatment versus {ct_imp} of 50 Improved in Control',
                f'evaluating percentage-point treatment advantage inside the clinical outcomes table',
                f'both rows of the efficacy table contain 50 patients classified into Improved or No Change',
                f'comparing improvement percentages between Treatment and Control groups in the table',
            ]
            asks = [
                'percentage-point difference (Treatment % minus Control %)',
                'number of percentage points by which Treatment improvement exceeds Control',
                'excess improvement rate in percentage points from the table',
                'difference in improvement percentages (omit % sign)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يقارن جدول التجربة السريرية لدى {org_ar} مجموعتَي العلاج والضبط (٥٠ مشاركاً لكل منهما). كم نقطة مئوية تزيد نسبة التحسن في العلاج عن الضبط؟'
            se = f'Treatment rate \\(= {tr_imp}/50 = {2*tr_imp}\\%\\), Control rate \\(= {ct_imp}/50 = {2*ct_imp}\\%\\); difference is {diff_pp} percentage points.'
            sa = f'نسبة التحسن في العلاج {2*tr_imp}% وفي الضبط {2*ct_imp}%، والفرق {diff_pp} نقطة مئوية.'

        elif sub == 12:
            # Supply chain landed cost table for Q units under handling cap
            ports = ['Savannah', 'Rotterdam', 'Busan', 'Jebel Ali', 'Singapore']
            tariffs = [300 + vi * 20, 250 + vi * 20, 400 + vi * 20, 200 + vi * 20, 350 + vi * 20]
            freights = [12, 14, 9, 15, 11]
            handlings = [180, 240, 150, 260, 170]
            h_cap = 200
            q_ord = 50 + vi * 10
            # Qualifying ports: Savannah (180), Busan (150), Singapore (170)
            qual_costs = [tariffs[i] + handlings[i] + freights[i] * q_ord for i in range(5) if handlings[i] <= h_cap]
            min_cost = min(qual_costs)
            ans_s = f'\\({min_cost}\\)'
            dists = distinct_int_distractors(min_cost, [-100, 100, 250], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {min_cost}'
            fig = {
                'type': 'table',
                'caption': f'{org_en} Port Landed Cost Table',
                'headers': ['Port', 'Base Tariff ($)', 'Freight ($/unit)', 'Handling ($)'],
                'rows': [[ports[i], str(tariffs[i]), str(freights[i]), str(handlings[i])] for i in range(5)],
            }
            conds = [
                f'the port table lists Base Tariff, Freight per unit, and fixed Handling fee for five ports',
                f'for an order of {q_ord} units at a port whose Handling fee does not exceed \\${h_cap} in the table',
                f'selecting the lowest total landed cost in the table (Base + Handling + Freight * {q_ord}) among ports with Handling <= \\${h_cap}',
                f'screening the logistics table for ports capped at \\${h_cap} handling on a {q_ord}-unit shipment',
                f'total shipment cost from the port table equals Base Tariff + Handling + {q_ord} times Freight rate',
            ]
            asks = [
                f'minimum total dollar cost across qualifying ports in the table',
                f'lowest landed cost in dollars meeting the \\${h_cap} handling limit',
                f'cheapest qualifying port bill in dollars for {q_ord} units',
                f'exact dollar expense of the optimal qualifying port',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول الموانئ لدى {org_ar} الرسوم والشحن والمناولة. لشحنة من {q_ord} وحدة عبر ميناء لا تتجاوز مناولته {h_cap} دولاراً، ما أقل تكلفة إجمالية بالدولار؟'
            se = f'Qualifying ports (Handling <= {h_cap}) yield costs {qual_costs}; minimum is {min_cost}.'
            sa = f'الموانئ التي لا تتجاوز مناولتها {h_cap} تعطي تكاليف إجمالية أقلها {min_cost} دولاراً.'

        elif sub == 13:
            # 4-row YoY table: exact % growth from 2022 to 2024 for specified line
            lines_p = ['Cloud Core', 'Analytics', 'Security', 'Edge AI']
            v22 = [80 + vi * 10, 120 + vi * 10, 100 + vi * 10, 60 + vi * 10]
            pcts = [25, 40, 50, 75]
            v24 = [v22[i] * (100 + pcts[i]) // 100 for i in range(4)]
            v23 = [(v22[i] + v24[i]) // 2 for i in range(4)]
            pick_i = vi % 4
            ans_pct = pcts[pick_i]
            ans_s = f'\\({ans_pct}\\)'
            dists = distinct_int_distractors(ans_pct, [-10, 10, 20], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans_pct}'
            fig = {
                'type': 'table',
                'caption': f'{org_en} Multi-Year Product Revenue Table',
                'headers': ['Product Line', '2022 (USD M)', '2023 (USD M)', '2024 (USD M)'],
                'rows': [[lines_p[i], str(v22[i]), str(v23[i]), str(v24[i])] for i in range(4)],
            }
            conds = [
                f'the multi-year revenue table logs 2022, 2023, and 2024 figures (USD M) across four product lines',
                f'{lines_p[pick_i]} expands from \\${v22[pick_i]}M in 2022 to \\${v24[pick_i]}M in 2024 in the table',
                f'comparing 2022 baseline against 2024 revenue for {lines_p[pick_i]} inside the revenue table',
                f'the multi-year table tracks annual sales (USD M) for Cloud Core, Analytics, Security, and Edge AI',
                f'reading the {lines_p[pick_i]} row from the product table over 2022-2024',
            ]
            asks = [
                f'exact percentage growth of {lines_p[pick_i]} from 2022 to 2024 (omit %)',
                f'two-year percent increase for {lines_p[pick_i]} (without % sign)',
                f'total percentage rise of {lines_p[pick_i]} across 2022-2024 (drop %)',
                f'percent expansion of {lines_p[pick_i]} over the two-year span',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض جدول الإيرادات متعدد السنوات لدى {org_ar} مبيعات أربعة خطوط. ما النسبة المئوية لنمو {lines_p[pick_i]} من ٢٠٢٢ إلى ٢٠٢٤ (دون رمز ٪)؟'
            se = f'Percent rise for {lines_p[pick_i]}: \\(\\frac{{{v24[pick_i]} - {v22[pick_i]}}}{{{v22[pick_i]}}} \\times 100 = {ans_pct}\\%\\).'
            sa = f'الزيادة النسبية من {v22[pick_i]} إلى {v24[pick_i]} تساوي {ans_pct}%.'

        elif sub == 14:
            # Row-filtered mean across category X
            stores = ['Store 1', 'Store 2', 'Store 3', 'Store 4', 'Store 5']
            cats = ['Flagship', 'Express', 'Flagship', 'Express', 'Flagship']
            profs = [60 + vi * 3, 28 + vi * 2, 72 + vi * 3, 34 + vi * 2, 84 + vi * 3]
            mean_f = (profs[0] + profs[2] + profs[4]) // 3
            ans_s = f'\\({mean_f}\\)'
            dists = distinct_int_distractors(mean_f, [-8, 8, -14], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {mean_f}'
            fig = {
                'type': 'table',
                'caption': f'{org_en} Store Format Profit Table',
                'headers': ['Store', 'Format', 'Monthly Profit (USD K)', 'Area (sq ft)'],
                'rows': [[stores[i], cats[i], str(profs[i]), str(2400 + i * 400)] for i in range(5)],
            }
            conds = [
                f'the store table groups five locations into Flagship and Express formats alongside monthly profit (USD K)',
                f'filtering the table strictly to Flagship format stores isolates three monthly profit entries',
                f'calculating subgroup average monthly profit across Flagship rows only in the store table',
                f'the performance table differentiates Flagship and Express outlets across five rows',
                f'selecting only Flagship rows from the store profit table',
            ]
            asks = [
                'arithmetic mean Monthly Profit (USD K) among Flagship stores only',
                'average monthly profit (USD K) across the Flagship category in the table',
                'mean profit (USD K) of the three Flagship rows',
                'exact average Monthly Profit (USD K) for Flagship locations',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يصنف جدول المتاجر لدى {org_ar} الفروع إلى Flagship و Express مع الربح الشهري. ما متوسط الربح الشهري (بالألف دولار) لفروع Flagship فقط؟'
            se = f'Flagship profits are {profs[0]}, {profs[2]}, and {profs[4]}; mean is \\(({profs[0]}+{profs[2]}+{profs[4]})/3 = {mean_f}\\).'
            sa = f'أرباح فروع Flagship الثلاثة هي {profs[0]} و{profs[2]} و{profs[4]}، ومتوسطها {mean_f}.'

        else:
            # Tiered tax / marginal fee bracket table
            b1_lim = 20000 + vi * 2000
            b2_lim = 50000 + vi * 4000
            r1, r2, r3 = 10, 20, 30
            tax_b1 = b1_lim * r1 // 100
            tax_b2 = tax_b1 + (b2_lim - b1_lim) * r2 // 100
            inc = b2_lim + 10000 + vi * 5000
            tot_tax = tax_b2 + (inc - b2_lim) * r3 // 100
            ans_s = f'\\({tot_tax}\\)'
            dists = distinct_int_distractors(tot_tax, [-1000, 1000, inc * r3 // 100 - tot_tax], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {tot_tax}'
            fig = {
                'type': 'table',
                'caption': f'{org_en} Marginal Bracket Fee Table',
                'headers': ['Bracket Range ($)', 'Base Tax ($)', 'Marginal Rate (%)'],
                'rows': [
                    [f'0 to {b1_lim:,}', '0', f'{r1}'],
                    [f'{b1_lim:,} to {b2_lim:,}', f'{tax_b1:,}', f'{r2}'],
                    [f'Over {b2_lim:,}', f'{tax_b2:,}', f'{r3}'],
                ],
            }
            conds = [
                f'the marginal fee table assesses {r1}% up to \\${b1_lim:,}, {r2}% up to \\${b2_lim:,}, and {r3}% on excess above \\${b2_lim:,}',
                f'an entity reports taxable volume of \\${inc:,} under the progressive bracket table',
                f'applying the marginal tax table (Base Tax plus Marginal Rate on excess) to \\${inc:,}',
                f'from the bracket schedule table, income \\${inc:,} falls into the Over \\${b2_lim:,} tier',
                f'progressive table rates apply incrementally up to total volume \\${inc:,}',
            ]
            asks = [
                f'exact total dollar fee owed on \\${inc:,}',
                f'total progressive tax in dollars from the table',
                f'exact dollar charge on \\${inc:,} under marginal brackets',
                f'cumulative fee in dollars due for \\${inc:,}',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يحدد جدول الشرائح التصاعدي لدى {org_ar} الضريبة الأساسية والمعدل الحدي لكل شريحة. ما إجمالي الضريبة المستحقة بالدولار على دخل قدره {inc:,} دولاراً؟'
            se = f'Base tax through \\${b2_lim:,} is \\${tax_b2:,}; excess \\${inc - b2_lim:,} taxed at {r3}% adds \\${(inc - b2_lim) * r3 // 100:,}, totaling \\${tot_tax:,}.'
            sa = f'الضريبة الأساسية حتى {b2_lim:,} هي {tax_b2:,}، ويُفرض {r3}% على الفائض فيصبح المجموع {tot_tax:,} دولاراً.'

        item = _emit(
            tracker, start_idx + k, 'gmatdi-table-analysis', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Identify which single column to mentally sort or filter before running calculations.',
                'Verify whether the prompt asks for a conditional row share, weighted average, or absolute total.',
                'Check marginal vs flat rates carefully when reading bracketed schedules.',
            ],
            [
                'حدد العمود المطلوب فرزه أو تصفيته قبل إجراء أي حسابات.',
                'تأكد مما إذا كان المطلوب نسبة شرطية أم متوسطاً مرجحاً أم مجموعاً كلياً.',
                'انتبه للفروق الحدية عند التعامل مع جداول الشرائح التدريجية.',
            ],
            cert, fig,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 6. gmatdi-graphics-interp (160 items): 100% SVG (bars, scatter, boxplot, hist, fn)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_graphics_interp_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        org_en, org_ar = ORGS[(k * 11 + 2) % len(ORGS)]
        s_org = SHORT_ORGS[(k * 3 + 1) % len(SHORT_ORGS)]
        cert = None

        if sub == 0:  # BARS: ratio of highlighted bar to sum of remaining bars
            b_lbls, x_lbl, y_lbl, chart_t = BAR_PERIODS[vi % len(BAR_PERIODS)]
            v1 = 22 + vi * 3
            v2 = 28 + (vi % 4) * 4
            v3 = 34 + ((vi + 1) % 3) * 5
            v4 = 40 + vi * 2
            rest_sum = v1 + v2 + v3
            r_ans = sp.Rational(v4, rest_sum)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            fig = {
                'type': 'bars',
                'title': f'{s_org} {chart_t} Mix ({v1}/{v2}/{v3}/{v4})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [
                    {'label': b_lbls[0], 'value': v1},
                    {'label': b_lbls[1], 'value': v2},
                    {'label': b_lbls[2], 'value': v3},
                    {'label': b_lbls[3], 'value': v4, 'highlight': True},
                ],
            }
            conds = [
                f'the bar chart plots {y_lbl.lower()} at {v1}, {v2}, {v3}, and highlighted {v4} across {b_lbls[0]}-{b_lbls[3]}',
                f'comparing final bar {b_lbls[3]} ({v4}) to the sum of the first three bars ({v1}, {v2}, {v3})',
                f'the {x_lbl.lower()} bar diagram displays four values: {v1}, {v2}, {v3}, and {v4}',
                f'bar heights in the graph stand at {v1}, {v2}, {v3}, and {v4} across {b_lbls[0]} to {b_lbls[3]}',
                f'evaluating the ratio of highlighted {b_lbls[3]} against the other three bars combined',
            ]
            asks = [
                f'exact simplified ratio of {b_lbls[3]} to the sum of the other three bars',
                f'fraction equal to {b_lbls[3]} divided by the combined first three bars',
                f'exact quotient of {v4} over ({v1} + {v2} + {v3})',
                f'simplified fraction comparing {b_lbls[3]} to the remaining three bars',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يوضح المخطط البياني لدى {org_ar} القيم {v1} و{v2} و{v3} و{v4}. ما النسبة المبسطة للقيمة الأخيرة ({v4}) إلى مجموع القيم الثلاث الأولى؟'
            se = f'Sum of first three bars is \\({v1}+{v2}+{v3}={rest_sum}\\); ratio is \\({v4}/{rest_sum} = {ans_s[2:-2]}\\).'
            sa = f'مجموع الأعمدة الثلاثة الأولى {rest_sum}، وتبسيط الكسر يعطي {ans_s}.'

        elif sub == 1:  # SCATTER: best-fit prediction residual
            x_lbl, y_lbl, scat_t = SCATTER_METRICS[vi % len(SCATTER_METRICS)]
            m_sl = 2 + (vi % 4)
            b_it = 12 + vi * 3
            x_t = 14 + vi * 2
            y_pred = m_sl * x_t + b_it
            delta = (3 + (vi % 5)) * (-1 if vi % 2 else 1)
            y_obs = y_pred + delta
            ans_s = f'\\({delta}\\)'
            dists = distinct_int_distractors(delta, [-2 * delta, -4, 5], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {delta}'
            fig = {
                'type': 'scatter',
                'title': f'{s_org} {scat_t} (x={x_t})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'points': [
                    {'x': 6 + vi, 'y': (6 + vi) * m_sl + b_it + 2},
                    {'x': 10 + vi, 'y': (10 + vi) * m_sl + b_it - 3},
                    {'x': x_t, 'y': y_obs},
                    {'x': x_t + 5, 'y': (x_t + 5) * m_sl + b_it + 1},
                    {'x': x_t + 9, 'y': (x_t + 9) * m_sl + b_it - 2},
                ],
                'line': {'m': m_sl, 'b': b_it, 'color': 'var(--fig-amber)', 'label': f'Fit {m_sl}x+{b_it}'},
            }
            conds = [
                f'the scatter graph fits trend \\(\\hat{{y}} = {m_sl}x + {b_it}\\) with observed point \\(({x_t}, {y_obs})\\)',
                f'regression line \\(\\hat{{y}} = {m_sl}x + {b_it}\\) models {scat_t.lower()} while observation at \\(x = {x_t}\\) sits at {y_obs}',
                f'in the scatter plot, actual value \\(y = {y_obs}\\) at \\(x = {x_t}\\) compares against trend \\(\\hat{{y}} = {m_sl}x + {b_it}\\)',
                f'plotted observation \\(({x_t}, {y_obs})\\) deviates vertically from best-fit line \\(\\hat{{y}} = {m_sl}x + {b_it}\\)',
                f'the scatter regression model \\(\\hat{{y}} = {m_sl}x + {b_it}\\) predicts {y_lbl.lower()} at \\(x = {x_t}\\) vs actual {y_obs}',
            ]
            asks = [
                f'signed residual (Observed minus Predicted) at \\(x = {x_t}\\)',
                f'vertical prediction error \\(y - \\hat{{y}}\\) when \\(x = {x_t}\\)',
                f'actual minus predicted value at \\(x = {x_t}\\)',
                f'regression residual corresponding to \\(x = {x_t}\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في مخطط الانتشار لدى {org_ar} بخط اتجاه \\(\\hat{{y}} = {m_sl}x + {b_it}\\)، ما قيمة الباقي العمودي (الفعلي ناقص المتوقع) عند \\(x = {x_t}\\) إذا كانت القيمة الفعلية {y_obs}؟'
            se = f'Predicted \\(\\hat{{y}} = {m_sl}({x_t}) + {b_it} = {y_pred}\\); residual \\(= {y_obs} - {y_pred} = {delta}\\).'
            sa = f'القيمة المتوقعة {y_pred}، والباقي يساوي {y_obs} − {y_pred} = {delta}.'

        elif sub == 2:  # BOXPLOT: IQR vs Full Range ratio
            box_title, box_lbl, unit_desc = BOX_METRICS_DI[vi]
            b_min = 6 + vi
            q1 = b_min + 7 + (vi % 3)
            med = q1 + 6 + (vi % 4)
            q3 = med + 7 + (vi % 3)
            b_max = q3 + 9 + (vi % 4)
            iqr_v = q3 - q1
            rng_v = b_max - b_min
            r_ans = sp.Rational(iqr_v, rng_v)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            fig = {
                'type': 'boxplot',
                'title': f'{s_org}: {box_title}',
                'boxes': [{'label': box_lbl, 'min': b_min, 'q1': q1, 'med': med, 'q3': q3, 'max': b_max}],
            }
            conds = [
                f'the box plot displays five-number spread [{b_min}, {q1}, {med}, {q3}, {b_max}] for {unit_desc}',
                f'quartile box [{q1}, {q3}] sits inside full range [{b_min}, {b_max}] on the {box_lbl} diagram',
                f'the box-and-whisker diagram plots minimum {b_min}, quartiles {q1} and {q3}, median {med}, and maximum {b_max}',
                f'comparing middle-50% IQR spread against total range on the {box_lbl} box plot',
                f'five percentiles summarize {unit_desc} with quartiles {q1} and {q3} and extremes {b_min} and {b_max}',
            ]
            asks = [
                'exact ratio of interquartile range (IQR) to full range (Max - Min)',
                'simplified fraction IQR / Range from the box plot',
                'proportion of total range occupied by the central IQR box',
                'quotient (Q3 - Q1) divided by (Max - Min)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'من المخطط الصندوقي لدى {org_ar} ({box_lbl})، ما النسبة المبسطة للمدى الربيعي (IQR) إلى المدى الكلي (الأكبر − الأصغر)؟'
            se = f'IQR \\(= {q3} - {q1} = {iqr_v}\\); Range \\(= {b_max} - {b_min} = {rng_v}\\); ratio \\(= {ans_s[2:-2]}\\).'
            sa = f'المدى الربيعي {iqr_v} والمدى الكلي {rng_v}، ونسبتهما المبسطة هي {ans_s}.'

        elif sub == 3:  # HISTOGRAM: cumulative % in target tail
            metric_lbl, hist_t, bin_lbls, cut_lbl = HIST_METRICS[vi % len(HIST_METRICS)]
            c1 = 5 + vi
            c2 = 10 + (vi % 4)
            c3 = 12 + ((vi + 2) % 5)
            c4 = 50 - c1 - c2 - c3
            upper = (vi % 2 == 0)
            cnt_q = (c3 + c4) if upper else (c1 + c2)
            pct = cnt_q * 2
            ans_s = f'\\({pct}\\)'
            dists = distinct_int_distractors(pct, [-6, 6, 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {pct}'
            fig = {
                'type': 'histogram',
                'title': f'{s_org} {hist_t} ({c1}-{c2}-{c3}-{c4})',
                'bins': [
                    {'label': bin_lbls[0], 'count': c1},
                    {'label': bin_lbls[1], 'count': c2},
                    {'label': bin_lbls[2], 'count': c3},
                    {'label': bin_lbls[3], 'count': c4},
                ],
            }
            cond_e = f'at least {cut_lbl}' if upper else f'strictly under {cut_lbl}'
            cond_a = '٣٠ فأكثر' if upper else 'أقل من ٣٠'
            conds = [
                f'the 50-observation histogram groups {metric_lbl.lower()} into four contiguous bins of width 10',
                f'histogram bin counts ({c1}, {c2}, {c3}, {c4}) summarize 50 sampled {metric_lbl.lower()} values',
                f'four equal-width frequency bars cover 50 total measurements of {metric_lbl.lower()}',
                f'the frequency histogram displays counts {c1}, {c2}, {c3}, and {c4} across intervals 10-19 to 40-49',
                f'analyzing tail concentration on the 50-item {hist_t.lower()} histogram',
            ]
            asks = [
                f'percentage of all 50 observations measuring {cond_e} (omit %)',
                f'exact percent of readings falling {cond_e} (without % sign)',
                f'proportion out of 100 matching {cond_e} (no %)',
                f'percent share of observations recording {cond_e}',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يُظهر المدرج التكراري ٥٠ قراءة لدى {org_ar}. ما النسبة المئوية للقراءات التي سجلت {cond_a} (دون رمز ٪)؟'
            se = f'Sum qualifying bins: \\({cnt_q} / 50 = {pct}\\%\\).'
            sa = f'عدد القراءات المحققة للشرط {cnt_q} من أصل ٥٠، أي {pct}%.'

        elif sub == 4:  # FN: Linear revenue vs cost graph intersection
            x_int = 8 + vi * 2
            m_rev = 14 + (vi % 4) * 2
            m_cost = 6 + (vi % 3) * 2
            fixed_c = (m_rev - m_cost) * x_int
            ans_s = f'\\({x_int}\\)'
            dists = distinct_int_distractors(x_int, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {x_int}'
            y_max = max(m_rev * (x_int + 4), m_cost * (x_int + 4) + fixed_c) + 20
            fig = {
                'type': 'fn',
                'title': f'{s_org} Revenue & Cost Graph',
                'xrange': [0, x_int + 6],
                'yrange': [0, y_max],
                'fns': [
                    {'fn': f'{m_rev}*x', 'label': 'Revenue R(x)'},
                    {'fn': f'{m_cost}*x + {fixed_c}', 'label': 'Cost C(x)', 'dashed': '4,3'},
                ],
                'points': [{'x': 0, 'y': fixed_c, 'label': f'Fixed {fixed_c}'}],
            }
            conds = [
                f'the coordinate graph plots linear revenue function \\(R(x) = {m_rev}x\\) and cost function \\(C(x) = {m_cost}x + {fixed_c}\\)',
                f'two lines on the function graph represent revenue \\(R(x) = {m_rev}x\\) and expense \\(C(x) = {m_cost}x + {fixed_c}\\)',
                f'the plotted curves \\(R(x) = {m_rev}x\\) and \\(C(x) = {m_cost}x + {fixed_c}\\) intersect at the break-even quantity',
                f'visualizing break-even where graphed functions \\(R(x) = {m_rev}x\\) and \\(C(x) = {m_cost}x + {fixed_c}\\) cross',
                f'on the function graph, linear curve \\(R(x) = {m_rev}x\\) meets \\(C(x) = {m_cost}x + {fixed_c}\\) at one point',
            ]
            asks = [
                'exact break-even quantity \\(x\\) where the two graphed functions intersect',
                'value of \\(x\\) at the intersection of Revenue and Cost curves',
                'horizontal coordinate \\(x\\) where \\(R(x) = C(x)\\) on the graph',
                'quantity \\(x\\) equating revenue and cost on the graph',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يمثل الرسم البياني دالتَي الإيراد \\(R(x) = {m_rev}x\\) والتكلفة \\(C(x) = {m_cost}x + {fixed_c}\\) لدى {org_ar}. عند أي كمية \\(x\\) يتقاطع المنحنيان؟'
            se = f'Set \\({m_rev}x = {m_cost}x + {fixed_c} \\implies {m_rev - m_cost}x = {fixed_c} \\implies x = {x_int}\\).'
            sa = f'بمساواة الدالتين \\({m_rev}x = {m_cost}x + {fixed_c}\\) ينتج \\(x = {x_int}\\).'

        elif sub == 5:  # BARS: Arithmetic mean across 5 bars
            b1 = 16 + vi * 2
            b2 = 24 + vi * 2
            b3 = 30 + vi * 2
            b4 = 36 + vi * 2
            b5 = 44 + vi * 2 + (vi % 3) * 5
            tot_5 = b1 + b2 + b3 + b4 + b5
            r_mean = sp.Rational(tot_5, 5)
            ans_s = fmt_frac(r_mean) if r_mean.q != 1 else f'\\({r_mean.p}\\)'
            dists = distinct_frac_distractors(r_mean.p, r_mean.q) if r_mean.q != 1 else distinct_int_distractors(r_mean.p, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_mean.p}, {r_mean.q})'
            fig = {
                'type': 'bars',
                'title': f'{s_org} 5-Day Throughput ({b1}-{b5})',
                'xlabel': 'Day',
                'ylabel': 'Orders',
                'bars': [
                    {'label': 'Mon', 'value': b1},
                    {'label': 'Tue', 'value': b2},
                    {'label': 'Wed', 'value': b3},
                    {'label': 'Thu', 'value': b4},
                    {'label': 'Fri', 'value': b5},
                ],
            }
            conds = [
                f'the five-day bar chart plots daily orders Mon ({b1}) through Fri ({b5})',
                f'five vertical bars record order volumes {b1}, {b2}, {b3}, {b4}, and {b5} across the workweek',
                f'daily dispatch bars span from {b1} on Monday up to {b5} on Friday',
                f'evaluating average daily volume across the five plotted weekday bars',
                f'the weekly bar graph shows {b1}, {b2}, {b3}, {b4}, and {b5} orders from Mon to Fri',
            ]
            asks = [
                'exact arithmetic mean daily orders across the five days',
                'five-day average volume shown by the bars',
                'mean orders per weekday from Mon to Fri',
                'exact average bar height across all five days',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المخطط البياني لدى {org_ar} عدد الطلبات خلال خمسة أيام عمل ({b1}، {b2}، {b3}، {b4}، {b5}). ما المتوسط اليومي للطلبات؟'
            se = f'Sum five bars: \\({tot_5} / 5 = {ans_s[2:-2]}\\).'
            sa = f'مجموع الأيام الخمسة {tot_5}، وبقسمته على ٥ نحصل على {ans_s}.'

        elif sub == 6:  # SCATTER: Count points passing dual threshold (x >= X0 and y >= Y0)
            x_lbl, y_lbl, scat_t = SCATTER_METRICS[(vi + 2) % len(SCATTER_METRICS)]
            x0_cut = 20 + vi * 2
            y0_cut = 50 + vi * 3
            pts_list = [
                {'x': x0_cut - 6, 'y': y0_cut + 8},
                {'x': x0_cut + 2, 'y': y0_cut - 5},
                {'x': x0_cut + 4, 'y': y0_cut + 6},
                {'x': x0_cut + 9, 'y': y0_cut + 14},
                {'x': x0_cut + 12, 'y': y0_cut + (3 if vi % 2 == 0 else -4)},
            ]
            cnt_pass = sum(1 for p in pts_list if p['x'] >= x0_cut and p['y'] >= y0_cut)
            ans_s = f'\\({cnt_pass}\\)'
            dists = distinct_int_distractors(cnt_pass, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {cnt_pass}'
            fig = {
                'type': 'scatter',
                'title': f'{s_org} {scat_t} Thresholds ({x0_cut}/{y0_cut})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'points': pts_list,
            }
            conds = [
                f'five points are plotted on the {scat_t.lower()} scatter diagram at {[(p["x"], p["y"]) for p in pts_list]}',
                f'screening plotted coordinates on the scatter chart for both \\(x \\ge {x0_cut}\\) and \\(y \\ge {y0_cut}\\)',
                f'the scatter diagram graphs five observations comparing {x_lbl.lower()} against {y_lbl.lower()}',
                f'filtering the five scatter points against minimum bounds \\(x \\ge {x0_cut}\\) and \\(y \\ge {y0_cut}\\)',
                f'plotted coordinates on the scatter graph lie across distinct quadrants relative to \\(({x0_cut}, {y0_cut})\\)',
            ]
            asks = [
                f'number of plotted points satisfying BOTH \\(x \\ge {x0_cut}\\) and \\(y \\ge {y0_cut}\\)',
                f'count of scatter points meeting both thresholds \\({x0_cut}\\) and \\({y0_cut}\\)',
                f'how many observations meet \\(x \\ge {x0_cut}\\) and \\(y \\ge {y0_cut}\\) simultaneously',
                f'exact count of qualifying points in the scatter plot',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض مخطط الانتشار لدى {org_ar} خمس نقاط. كم نقطة تحقق الشرطين معاً \\(x \\ge {x0_cut}\\) و \\(y \\ge {y0_cut}\\)؟'
            se = f'Check each point against \\(x \\ge {x0_cut}\\) and \\(y \\ge {y0_cut}\\): {cnt_pass} points qualify.'
            sa = f'بفحص النقاط الخمس مقابل الشرطين معاً نجد {cnt_pass} نقاط محققة للشرطين.'

        elif sub == 7:  # DUAL BOXPLOT: Median difference between two groups
            box_title, _lbl, unit_desc = BOX_METRICS_DI[(vi + 3) % len(BOX_METRICS_DI)]
            g1, g2, g1_ar, g2_ar = SECTOR_GROUPS[vi % len(SECTOR_GROUPS)]
            m1_min = 12 + vi
            m1_q1 = m1_min + 8
            m1_med = m1_q1 + 9 + (vi % 4)
            m1_q3 = m1_med + 8
            m1_max = m1_q3 + 10
            m2_min = 10 + vi
            m2_q1 = m2_min + 6
            m2_med = m2_q1 + 5 + (vi % 3)
            m2_q3 = m2_med + 7
            m2_max = m2_q3 + 9
            med_gap = abs(m1_med - m2_med)
            ans_s = f'\\({med_gap}\\)'
            dists = distinct_int_distractors(med_gap, [-2, 2, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {med_gap}'
            fig = {
                'type': 'boxplot',
                'title': f'{s_org}: {g1} vs {g2} {box_title}',
                'boxes': [
                    {'label': g1, 'min': m1_min, 'q1': m1_q1, 'med': m1_med, 'q3': m1_q3, 'max': m1_max},
                    {'label': g2, 'min': m2_min, 'q1': m2_q1, 'med': m2_med, 'q3': m2_q3, 'max': m2_max},
                ],
            }
            conds = [
                f'the comparative box plot displays {unit_desc} distributions for {g1} and {g2}',
                f'two side-by-side box plots compare {g1} (median {m1_med}) against {g2} (median {m2_med})',
                f'comparing five-number summaries across {g1} and {g2} in the grouped box plot',
                f'the stacked box diagram plots quartiles and medians for {g1} alongside {g2}',
                f'inspecting center differences between {g1} and {g2} in the comparative box plot',
            ]
            asks = [
                f'absolute difference between the median of {g1} and the median of {g2}',
                f'positive gap separating the two plotted medians',
                f'difference in median {box_title.lower()} between {g1} and {g2}',
                f'exact distance between {g1} median and {g2} median',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يقارن المخطط الصندوقي المزدوج لدى {org_ar} توزيعَي {g1_ar} و {g2_ar}. ما الفرق المطلق بين وسيطَي المجموعتين؟'
            se = f'{g1} median is {m1_med} and {g2} median is {m2_med}; difference is \\(|{m1_med} - {m2_med}| = {med_gap}\\).'
            sa = f'وسيط المجموعة الأولى {m1_med} والثانية {m2_med}، والفرق المطلق بينهما {med_gap}.'

        elif sub == 8:  # HISTOGRAM: Weighted midpoint mean estimate
            # Clean intervals 0-10, 10-20, 20-30, 30-40 -> midpoints 5, 15, 25, 35; total = 40
            f1 = 6 + (vi % 4)
            f2 = 12 + ((vi + 1) % 5)
            f3 = 14 - (vi % 3)
            f4 = 40 - f1 - f2 - f3
            sum_m = 5 * f1 + 15 * f2 + 25 * f3 + 35 * f4
            r_mean = sp.Rational(sum_m, 40)
            ans_s = fmt_frac(r_mean) if r_mean.q != 1 else f'\\({r_mean.p}\\)'
            dists = distinct_frac_distractors(r_mean.p, r_mean.q) if r_mean.q != 1 else distinct_int_distractors(r_mean.p, [-3, 3, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_mean.p}, {r_mean.q})'
            fig = {
                'type': 'histogram',
                'title': f'{s_org} Duration Bins ({f1}/{f2}/{f3}/{f4})',
                'bins': [
                    {'label': '0-10', 'count': f1},
                    {'label': '10-20', 'count': f2},
                    {'label': '20-30', 'count': f3},
                    {'label': '30-40', 'count': f4},
                ],
            }
            conds = [
                f'a 40-item histogram bins values into 0-10 ({f1}), 10-20 ({f2}), 20-30 ({f3}), and 30-40 ({f4})',
                f'using class midpoints 5, 15, 25, and 35 to approximate the mean across 40 histogram records',
                f'four equal-width histogram classes hold frequencies {f1}, {f2}, {f3}, and {f4} totaling 40',
                f'estimating the grouped arithmetic mean from bin midpoints (5, 15, 25, 35) in the histogram',
                f'the histogram summarizes 40 measurements across intervals [0-10] to [30-40]',
            ]
            asks = [
                'estimated mean computed from the four bin midpoints',
                'exact midpoint-weighted average across the 40 observations',
                'grouped arithmetic mean using bin midpoints 5, 15, 25, and 35',
                'estimated sample average from the histogram midpoints',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يصنف المدرج التكراري لدى {org_ar} ٤٠ قراءة ضمن الفئات (0-10، 10-20، 20-30، 30-40). ما المتوسط التقديري باستخدام مراكز الفئات (٥، ١٥، ٢٥، ٣٥)؟'
            se = f'Weighted sum \\(= 5({f1})+15({f2})+25({f3})+35({f4}) = {sum_m}\\); divided by 40 gives \\({ans_s[2:-2]}\\).'
            sa = f'مجموع حواصل ضرب مراكز الفئات في التكرارات {sum_m}، وبقسمته على ٤٠ ينتج {ans_s}.'

        elif sub == 9:  # FN: Parabolic profit curve maximum
            a_p = 1 + (vi % 3)
            h_v = 5 + vi
            k_max = 80 + vi * 15
            ans_s = f'\\({k_max}\\)'
            dists = distinct_int_distractors(k_max, [-15, 15, h_v - k_max], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {k_max}'
            fig = {
                'type': 'fn',
                'title': f'{s_org} Quadratic Profit Curve (h={h_v})',
                'xrange': [0, 2 * h_v + 2],
                'yrange': [0, k_max + 25],
                'fns': [{'fn': f'-{a_p}*(x - {h_v})**2 + {k_max}', 'label': 'Profit P(x)'}],
                'vlines': [{'x': h_v, 'label': f'Peak x={h_v}', 'dash': '4,3'}],
            }
            conds = [
                f'the parabolic function graph models net profit \\(P(x) = -{a_p}(x - {h_v})^2 + {k_max}\\) with dashed axis at \\(x = {h_v}\\)',
                f'a downward-opening parabola \\(P(x) = -{a_p}(x - {h_v})^2 + {k_max}\\) is plotted on the function graph',
                f'the profit curve \\(P(x) = -{a_p}(x - {h_v})^2 + {k_max}\\) attains its vertex peak at \\(x = {h_v}\\)',
                f'inspecting the quadratic curve \\(P(x) = -{a_p}(x - {h_v})^2 + {k_max}\\) on the graph',
                f'the graphed function \\(P(x) = -{a_p}(x - {h_v})^2 + {k_max}\\) peaks at the vertical dashed line',
            ]
            asks = [
                'maximum profit value attained by the graphed function',
                'exact peak y-coordinate of the profit curve',
                'highest output \\(P(x)\\) reached at the vertex on the graph',
                'global maximum value of \\(P(x)\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المنحنى البياني لدالة الربح \\(P(x) = -{a_p}(x - {h_v})^2 + {k_max}\\) لدى {org_ar} قمة القطع المكافئ عند \\(x = {h_v}\\). ما القيمة العظمى للربح؟'
            se = f'At vertex \\(x = {h_v}\\), the squared term vanishes, leaving maximum profit \\(P({h_v}) = {k_max}\\).'
            sa = f'عند الرأس \\(x = {h_v}\\) ينعدم الحد المربع وتكون القيمة العظمى للربح هي {k_max}.'

        elif sub == 10:  # BARS: Target surplus/deficit across 4 bars
            b_lbls, x_lbl, y_lbl, chart_t = BAR_PERIODS[(vi + 2) % len(BAR_PERIODS)]
            tgt_bar = 45 + vi * 3
            vals_b = [tgt_bar - 4, tgt_bar + 7, tgt_bar - 2, tgt_bar + 5 + (vi % 4)]
            net_diff = sum(vals_b) - 4 * tgt_bar
            ans_s = f'\\({net_diff}\\)'
            dists = distinct_int_distractors(net_diff, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_diff}'
            fig = {
                'type': 'bars',
                'title': f'{s_org} Quota Gap ({vals_b[0]}-{vals_b[3]})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [{'label': b_lbls[i], 'value': vals_b[i]} for i in range(4)],
            }
            conds = [
                f'the bar chart plots actuals {vals_b} against a constant benchmark quota of {tgt_bar} per bar',
                f'four consecutive bars ({vals_b}) compare against a target of {tgt_bar} units per {x_lbl.lower()}',
                f'evaluating net surplus above {tgt_bar} per period across the four charted bars',
                f'actual volumes {vals_b} in the bar diagram stack against a flat {tgt_bar}-unit quota',
                f'comparing the four-bar sum in the graph against four periods at {tgt_bar} each',
            ]
            asks = [
                f'net combined surplus above the {tgt_bar}-per-period target across all four bars',
                f'sum of (Actual minus {tgt_bar}) across the four bars',
                f'total cumulative excess over quota {4 * tgt_bar}',
                f'net surplus units across the four plotted bars',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المخطط البياني لدى {org_ar} النتائج {vals_b} مقارنة بهدف ثابت قدره {tgt_bar} لكل فترة. ما صافي الفائض الإجمالي فوق الهدف عبر الفترات الأربع؟'
            se = f'Sum bar values: \\({sum(vals_b)} - 4({tgt_bar}) = {net_diff}\\).'
            sa = f'مجموع الأعمدة {sum(vals_b)} ناقص إجمالي الهدف {4 * tgt_bar} يعطي فائضاً قدره {net_diff}.'

        elif sub == 11:  # SCATTER: Mean of y after removing the highest-x outlier
            x_lbl, y_lbl, scat_t = SCATTER_METRICS[(vi + 4) % len(SCATTER_METRICS)]
            y_core = [20 + vi * 2, 24 + vi * 2, 28 + vi * 2, 32 + vi * 2]
            y_out = 8 + vi
            pts_sc = [
                {'x': 10 + vi, 'y': y_core[0]},
                {'x': 15 + vi, 'y': y_core[1]},
                {'x': 20 + vi, 'y': y_core[2]},
                {'x': 25 + vi, 'y': y_core[3]},
                {'x': 45 + vi, 'y': y_out},
            ]
            mean_trimmed = sum(y_core) // 4
            ans_s = f'\\({mean_trimmed}\\)'
            dists = distinct_int_distractors(mean_trimmed, [-4, 4, (sum(y_core) + y_out) // 5 - mean_trimmed], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {mean_trimmed}'
            fig = {
                'type': 'scatter',
                'title': f'{s_org} Outlier Check ({y_out} at x={45 + vi})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'points': pts_sc,
            }
            conds = [
                f'five scatter observations plot coordinates {[(p["x"], p["y"]) for p in pts_sc]}',
                f'removing the lone extreme rightmost observation at \\(x = {45 + vi}\\) (with \\(y = {y_out}\\)) leaves four core points',
                f'the scatter graph contains four tightly clustered points and one rightmost outlier at \\(({45 + vi}, {y_out})\\)',
                f'excluding the highest-x outlier from the five-point scatter diagram',
                f'recomputing average y-value across the four remaining points after dropping \\(({45 + vi}, {y_out})\\)',
            ]
            asks = [
                'arithmetic mean of y across the four remaining points after removing the rightmost outlier',
                'trimmed mean y-value excluding the point with largest x-coordinate',
                'average y across the four core scatter observations',
                'mean y-coordinate once the highest-x point is omitted',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض مخطط الانتشار لدى {org_ar} خمس نقاط إحداها شاذة عند أقصى اليمين \\(({45 + vi}, {y_out})\\). ما متوسط قيمة \\(y\\) للنقاط الأربع المتبقية بعد حذف النقطة الأعلى في \\(x\\)؟'
            se = f'Remaining y values are {y_core}; average is \\({sum(y_core)} / 4 = {mean_trimmed}\\).'
            sa = f'بعد استبعاد النقطة الأعلى في \\(x\\) يكون متوسط قيم \\(y\\) الأربع المتبقية {mean_trimmed}.'

        elif sub == 12:  # BOXPLOT: Signed skewness offset (Q3 - Med) - (Med - Q1)
            box_title, box_lbl, unit_desc = BOX_METRICS_DI[(vi + 5) % len(BOX_METRICS_DI)]
            b_min = 10 + vi
            q1 = b_min + 6
            med = q1 + 5 + (vi % 3)
            q3 = med + 11 + (vi % 4)
            b_max = q3 + 8
            skew_d = (q3 - med) - (med - q1)
            ans_s = f'\\({skew_d}\\)'
            dists = distinct_int_distractors(skew_d, [-3, 3, -skew_d if skew_d != 0 else 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {skew_d}'
            fig = {
                'type': 'boxplot',
                'title': f'{s_org} Skewness ({q1}-{med}-{q3})',
                'boxes': [{'label': box_lbl, 'min': b_min, 'q1': q1, 'med': med, 'q3': q3, 'max': b_max}],
            }
            conds = [
                f'the box plot records five-number summary [{b_min}, {q1}, {med}, {q3}, {b_max}] for {unit_desc}',
                f'comparing upper half-box width (\\(Q_3 - \\text{{Med}}\\)) against lower half-box width (\\(\\text{{Med}} - Q_1\\))',
                f'quartile box [{q1}, {q3}] is divided unevenly by median {med} on the {box_lbl} plot',
                f'measuring right-skew inside the central box of the {box_lbl} box plot',
                f'asymmetry between quartiles {q1}, {med}, and {q3} appears in the plotted box diagram',
            ]
            asks = [
                'exact difference \\((Q_3 - \\text{Med}) - (\\text{Med} - Q_1)\\)',
                'amount by which upper box width exceeds lower box width',
                'positive quartile skewness gap \\((Q_3 - \\text{Med}) - (\\text{Med} - Q_1)\\)',
                'width difference between upper and lower halves of the IQR box',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'من المخطط الصندوقي لدى {org_ar}، بكم يزيد نصف الصندوق العلوي \\((Q_3 - \\text{{Med}})\\) عن نصف الصندوق السفلي \\((\\text{{Med}} - Q_1)\\)؟'
            se = f'Upper half \\(= {q3} - {med} = {q3 - med}\\); lower half \\(= {med} - {q1} = {med - q1}\\); difference \\(= {skew_d}\\).'
            sa = f'عرض النصف العلوي {q3 - med} والسفلي {med - q1}، والفرق بينهما {skew_d}.'

        elif sub == 13:  # HISTOGRAM: Identify bin containing the median (categorical)
            metric_lbl, hist_t, _b, _c = HIST_METRICS[(vi + 1) % len(HIST_METRICS)]
            b_lbls = ['[0, 9]', '[10, 19]', '[20, 29]', '[30, 39]', '[40, 49]']
            if vi % 2 == 0:
                cnts = [5 + (vi % 3), 12 + (vi % 4), 16, 10, 8 - (vi % 3)]
                med_bin = '[20, 29]'
            else:
                cnts = [8 + (vi // 2), 18 + (vi % 3), 12 - (vi % 3), 8, 5 - (vi // 2)]
                med_bin = '[10, 19]'
            tot_h = sum(cnts)  # 51
            other_bins = [b for b in b_lbls if b != med_bin][:3]
            ch, cha = place_choices(med_bin, med_bin, [(b, b) for b in other_bins], t_idx)
            fig = {
                'type': 'histogram',
                'title': f'{s_org} Median Bin ({cnts[0]}-{cnts[1]}-{cnts[2]})',
                'bins': [{'label': b_lbls[i], 'count': cnts[i]} for i in range(5)],
            }
            conds = [
                f'the 51-observation histogram groups {metric_lbl.lower()} across five bins from [0, 9] to [40, 49]',
                f'cumulative frequencies across bins ({cnts}) locate the 26th ordered reading out of 51',
                f'five histogram intervals hold counts {cnts} summing to {tot_h} total observations',
                f'determining which bin captures the exact median (26th value) in the {hist_t.lower()} histogram',
                f'reading cumulative bar heights {cnts} from left to right on the 51-sample histogram',
            ]
            asks = [
                'class interval containing the exact median observation',
                'histogram bin holding the 26th ordered reading',
                'interval within which the sample median falls',
                'exact histogram class containing the median',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المدرج التكراري لدى {org_ar} ٥١ قراءة موزعة على خمس فئات. أي فئة تحتوي على الوسيط (القراءة السادسة والعشرين)؟'
            se = f'Median of {tot_h} items is the {(tot_h + 1) // 2}th item; cumulative counts place item 26 inside {med_bin}.'
            sa = f'الوسيط لـ {tot_h} قراءة هو القراءة رقم {(tot_h + 1) // 2}، وبالتكرار التراكمي تقع ضمن الفئة {med_bin}.'

        elif sub == 14:  # FN: Exponential growth curve f(x) = a * (1.2)^x or (1.5)^x
            a0 = 100 + vi * 20
            rate_p = 20 if vi % 2 == 0 else 50
            mult_f = sp.Rational(100 + rate_p, 100)
            y2_val = int(a0 * (mult_f ** 2))
            diff_y = y2_val - a0
            ans_s = f'\\({diff_y}\\)'
            dists = distinct_int_distractors(diff_y, [-16, 16, 32], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {diff_y}'
            fig = {
                'type': 'fn',
                'title': f'{s_org} Exponential Curve ({a0}, {rate_p}%)',
                'xrange': [0, 4],
                'yrange': [0, int(a0 * (mult_f ** 4)) + 40],
                'fns': [{'fn': f'{a0}*({1 + rate_p/100})**x', 'label': 'Index y(x)'}],
                'points': [{'x': 0, 'y': a0, 'label': f'Start {a0}'}],
            }
            conds = [
                f'the exponential function graph plots \\(y(x) = {a0}({1 + rate_p/100:.2f})^x\\) over \\(x \\in [0, 4]\\)',
                f'graphed growth curve \\(y(x) = {a0}({1 + rate_p/100:.2f})^x\\) advances from \\(x = 0\\) to \\(x = 2\\)',
                f'evaluating two-period vertical increase \\(y(2) - y(0)\\) along the graphed exponential curve',
                f'the coordinate graph tracks compound function \\(y(x) = {a0}({1 + rate_p/100:.2f})^x\\)',
                f'reading growth over two units of \\(x\\) on the exponential curve \\(y(x) = {a0}({1 + rate_p/100:.2f})^x\\)',
            ]
            asks = [
                'exact net increase \\(y(2) - y(0)\\) from the graphed function',
                'vertical rise between \\(x = 0\\) and \\(x = 2\\) on the curve',
                'difference \\(y(2) - y(0)\\) for the plotted exponential function',
                'exact two-period gain shown by the function graph',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يمثل المنحنى البياني الدالة الأسية \\(y(x) = {a0}({1 + rate_p/100:.2f})^x\\) لدى {org_ar}. ما مقدار الزيادة الصافية \\(y(2) - y(0)\\)؟'
            se = f'Evaluate \\(y(2) = {a0} \\cdot ({1 + rate_p/100:.2f})^2 = {y2_val}\\), so \\(y(2) - y(0) = {y2_val} - {a0} = {diff_y}\\).'
            sa = f'قيمة الدالة عند \\(x = 2\\) هي {y2_val}، وبذلك تكون الزيادة {y2_val} − {a0} = {diff_y}.'

        else:  # sub == 15: BARS: Largest step-to-step percentage increase
            b_lbls, x_lbl, y_lbl, chart_t = BAR_PERIODS[(vi + 4) % len(BAR_PERIODS)]
            v1 = 40 + vi * 5
            v2 = v1 + 10
            v3 = v2 * 3 // 2  # +50% jump!
            if (v2 * 3) % 2 != 0:
                v2 += 1
                v3 = v2 * 3 // 2
            v4 = v3 + 12
            # check step jumps: v1->v2 is ~20-25%, v2->v3 is 50%, v3->v4 < 25%
            ans_pct = 50
            ans_s = f'\\({ans_pct}\\)'
            dists = distinct_int_distractors(ans_pct, [-15, 10, 25], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans_pct}'
            fig = {
                'type': 'bars',
                'title': f'{s_org} Step Jump ({v1}-{v2}-{v3}-{v4})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [
                    {'label': b_lbls[0], 'value': v1},
                    {'label': b_lbls[1], 'value': v2},
                    {'label': b_lbls[2], 'value': v3, 'highlight': True},
                    {'label': b_lbls[3], 'value': v4},
                ],
            }
            conds = [
                f'the bar chart tracks sequential values {v1}, {v2}, {v3}, and {v4} across {b_lbls[0]} through {b_lbls[3]}',
                f'four consecutive bars climb from {v1} to {v2} to {v3} and {v4} with one steepest step jump',
                f'comparing period-over-period percentage growth rates across the four bars ({v1}, {v2}, {v3}, {v4})',
                f'in the {x_lbl.lower()} bar chart, consecutive transitions display differing relative growth',
                f'identifying the maximum consecutive percentage jump across the four charted bars',
            ]
            asks = [
                'largest consecutive period-over-period percentage increase (omit %)',
                'maximum single-step percent jump across adjacent bars (without %)',
                'highest step percentage rise between adjacent bars (drop %)',
                'greatest relative growth rate (%) from one bar to the next',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المخطط البياني لدى {org_ar} القيم المتتابعة {v1} و{v2} و{v3} و{v4}. ما أكبر نسبة زيادة مئوية متتالية بين فترتين متجاورتين (دون رمز ٪)؟'
            se = f'Transitions: {v1}->{v2} (~{(v2-v1)*100//v1}%), {v2}->{v3} (= 50%), {v3}->{v4} (~{(v4-v3)*100//v3}%). Largest is 50%.'
            sa = f'أكبر قفزة نسبية متتالية هي من {v2} إلى {v3} بنسبة ٥٠٪.'

        item = _emit(
            tracker, start_idx + k, 'gmatdi-graphics-interp', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Read axis labels, units, and interval boundaries carefully before calculating.',
                'Distinguish absolute vertical differences from percentage changes or slope ratios.',
                'For box plots and histograms, track exact quartile and cumulative count positions.',
            ],
            [
                'اقرأ تسميات المحاور والوحدات وحدود الفئات بدقة قبل البدء بالحساب.',
                'فرق بين الفرق المطلق والنسبة المئوية أو الميل عند قراءة المنحنيات.',
                'في المخططات الصندوقية والمدرجات التكرارية تتبع مواقع الربيعيات والتكرار التراكمي بدقة.',
            ],
            cert, fig,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 7. gmatdi-two-part (160 items): Two-Part Analysis (50 figures, 16 x 10)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_two_part_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        org_en, org_ar = ORGS[(k * 3 + 5) % len(ORGS)]
        s_org = SHORT_ORGS[(k * 5 + 3) % len(SHORT_ORGS)]
        r_hi, r_lo, r_hi_ar, r_lo_ar = ROLES_POOL[vi % len(ROLES_POOL)]
        p_a, p_b = PLAN_PAIRS[vi % len(PLAN_PAIRS)]
        fig = None

        if sub == 0:
            # Linear sprint staffing budget & total hours (X, Y)
            tot_h = 10 + (vi % 6)
            x_v = 3 + (vi % 4)
            if x_v == tot_h - x_v:
                x_v += 1
            y_v = tot_h - x_v
            r_x = 130 + 10 * (vi % 5)
            r_y = 80 + 10 * ((vi + 1) % 4)
            budget = r_x * x_v + r_y * y_v
            ans_s = f'\\(X = {x_v},\\; Y = {y_v}\\)'
            dists = _distinct_pair_distractors('X', x_v, 'Y', y_v, [(y_v, x_v), (x_v + 1, max(1, y_v - 1)), (max(1, x_v - 1), y_v + 1)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a sprint assigns \\(X\\) hours to {r_hi} at \\${r_x}/hr and \\(Y\\) hours to {r_lo} at \\${r_y}/hr totaling {tot_h} hours and \\${budget:,}',
                f'billing {tot_h} total project hours for \\${budget:,} combines \\(X\\) {r_hi} hrs (\\${r_x}/hr) with \\(Y\\) {r_lo} hrs (\\${r_y}/hr)',
                f'exact fee \\${budget:,} over {tot_h} hours splits between \\(X\\) hours at \\${r_x}/hr and \\(Y\\) hours at \\${r_y}/hr',
                f'two-part staffing allocates \\(X\\) hrs of {r_hi} (\\${r_x}/hr) plus \\(Y\\) hrs of {r_lo} (\\${r_y}/hr) for {tot_h} hrs at \\${budget:,}',
                f'labor mix constraints impose \\(X + Y = {tot_h}\\) hours and \\({r_x}X + {r_y}Y = {budget:,}\\)',
            ]
            asks = [
                'ordered integer hour pair \\((X, Y)\\)',
                'two-part staffing allocation \\(X\\) and \\(Y\\)',
                'valid solution pair \\((X, Y)\\) meeting both totals',
                'exact coupled hours \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يخصص مشروع لدى {org_ar} عدد \\(X\\) ساعة لفريق {r_hi_ar} بسعر {r_x} دولاراً و\\(Y\\) ساعة لفريق {r_lo_ar} بسعر {r_y} دولاراً بمجموع {tot_h} ساعات وتكلفة {budget:,} دولاراً. اختر الزوج \\((X, Y)\\).'
            se = f'Substitute \\(Y = {tot_h} - X\\) into \\({r_x}X + {r_y}({tot_h} - X) = {budget:,}\\) to obtain \\(X = {x_v},\\; Y = {y_v}\\).'
            sa = f'بالتعويض \\(Y = {tot_h} - X\\) في معادلة التكلفة نحصل على الزوج \\(({x_v}, {y_v})\\).'

        elif sub == 1:  # TWO_WAY_TABLE: Crate split (A, B) meeting units & cost
            q_tot = 20 + vi * 2
            a_u = 7 + (vi % 5)
            if a_u == q_tot - a_u:
                a_u += 1
            b_u = q_tot - a_u
            ca = 24 + (vi % 4) * 3
            cb = 15 + (vi % 3) * 2
            c_tot = ca * a_u + cb * b_u
            fig = {
                'type': 'two_way_table',
                'corner': 'Depot',
                'rows': [p_a, p_b],
                'cols': ['Cost/Crate ($)', 'Transit (hr)', 'Daily Cap'],
                'data': [[str(ca), str(4 + vi % 3), str(q_tot)], [str(cb), str(6 + vi % 3), str(q_tot)]],
                'caption': f'{org_en} Two-Depot Dispatch Table',
            }
            ans_s = f'\\(A = {a_u},\\; B = {b_u}\\)'
            dists = _distinct_pair_distractors('A', a_u, 'B', b_u, [(b_u, a_u), (a_u + 1, max(1, b_u - 1)), (max(1, a_u - 1), b_u + 1)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'the dispatch table charges \\${ca}/crate from {p_a} and \\${cb}/crate from {p_b} for {q_tot} crates costing \\${c_tot:,}',
                f'shipping {q_tot} total crates (\\(A\\) from {p_a}, \\(B\\) from {p_b}) under the table rates hits exact bill \\${c_tot:,}',
                f'from the two-depot table, dispatching \\(A\\) crates via {p_a} and \\(B\\) via {p_b} totals {q_tot} crates and \\${c_tot:,}',
                f'table rates (\\${ca} and \\${cb}) combine for {q_tot} crates and total expense \\${c_tot:,}',
                f'matching the table cost schedule for {q_tot} total crates with exact total \\${c_tot:,}',
            ]
            asks = [
                'ordered crate allocation pair \\((A, B)\\)',
                'two-part shipment counts \\(A\\) and \\(B\\)',
                'valid pair \\((A, B)\\) satisfying total crates and table cost',
                'exact coupled crate volumes \\(A\\) and \\(B\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يوضح جدول الشحن لدى {org_ar} تكلفة الصندوق بين {p_a} ({ca} دولاراً) و {p_b} ({cb} دولاراً). لشحن {q_tot} صندوقاً بتكلفة إجمالية {c_tot:,} دولاراً، اختر الزوج \\((A, B)\\).'
            se = f'Solve \\(A + B = {q_tot}\\) and \\({ca}A + {cb}B = {c_tot:,}\\): \\(({ca - cb})A = {c_tot - cb * q_tot} \\implies A = {a_u},\\; B = {b_u}\\).'
            sa = f'بحل نظام المعادلتين من بيانات الجدول نحصل على \\(A = {a_u}\\) و \\(B = {b_u}\\).'

        elif sub == 2:  # Compound sequential rate & derived KPI pair (r, s)
            r_p = [10, 20, 25, 30, 40, 50, 10, 20, 25, 30][vi]
            fac = sp.Rational(100 + r_p, 100) ** 2
            pct_2yr = (fac - 1) * 100
            p2_str = f'{float(pct_2yr):.2f}' if pct_2yr.q != 1 else str(pct_2yr.p)
            mult_s = 2 + (vi % 3)
            off_s = 5 + vi * 2
            s_v = mult_s * r_p + off_s
            ans_s = f'\\(r = {r_p},\\; s = {s_v}\\)'
            dists = [
                (f'\\(r = {r_p + 5},\\; s = {mult_s * (r_p + 5) + off_s}\\)', f'\\(r = {r_p + 5},\\; s = {mult_s * (r_p + 5) + off_s}\\)'),
                (f'\\(r = {max(5, r_p - 5)},\\; s = {mult_s * max(5, r_p - 5) + off_s}\\)', f'\\(r = {max(5, r_p - 5)},\\; s = {mult_s * max(5, r_p - 5) + off_s}\\)'),
                (f'\\(r = {r_p + 10},\\; s = {mult_s * (r_p + 10) + off_s}\\)', f'\\(r = {r_p + 10},\\; s = {mult_s * (r_p + 10) + off_s}\\)'),
            ]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'revenue compounds by \\(r\\%\\) each year for two years matching {p2_str}% cumulative growth while \\(s = {mult_s}r + {off_s}\\)',
                f'two consecutive annual increases of \\(r\\%\\) yield {p2_str}% net gain alongside \\(s = {mult_s}r + {off_s}\\)',
                f'compounding at steady rate \\(r\\%\\) over two years produces {p2_str}% total growth and target \\(s = {mult_s}r + {off_s}\\)',
                f'output grows \\(r\\%\\) twice sequentially to achieve +{p2_str}% overall while \\(s - {mult_s}r = {off_s}\\)',
                f'annual rate \\(r\\%\\) compounds over 2 periods to {p2_str}% cumulative rise paired with \\(s = {mult_s}r + {off_s}\\)',
            ]
            asks = [
                'consistent two-part values \\((r, s)\\)',
                'ordered pair \\(r\\) and \\(s\\) satisfying both conditions',
                'valid coupled pair \\((r, s)\\)',
                'exact parameters \\(r\\) and \\(s\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'ينمو الإيراد بنسبة \\(r\\%\\) سنوياً لعامين متتاليين بإجمالي نمو {p2_str}% مع تحقق \\(s = {mult_s}r + {off_s}\\) لدى {org_ar}. اختر الزوج \\((r, s)\\).'
            se = f'Take square root: \\(1 + r/100 = \\sqrt{{{float(fac):.4f}}} = {1 + r_p/100:.2f} \\implies r = {r_p}\\), and \\(s = {mult_s}({r_p}) + {off_s} = {s_v}\\).'
            sa = f'بأخذ الجذر التربيعي لمعامل النمو ينتج \\(r = {r_p}\\) وبالتعويض ينتج \\(s = {s_v}\\).'

        elif sub == 3:  # BARS: Rebalancing Q1 + X and Q4 + Y to hit target sum and ratio
            b_lbls, x_lbl, y_lbl, chart_t = BAR_PERIODS[(vi + 1) % len(BAR_PERIODS)]
            b1, b2, b3, b4 = 20 + vi * 2, 30 + vi, 35 + vi, 25 + vi * 2
            x_add = 5 + (vi % 4) * 2
            y_add = 8 + ((vi + 1) % 3) * 2
            if x_add == y_add:
                y_add += 3
            new_b1 = b1 + x_add
            new_b4 = b4 + y_add
            new_tot = new_b1 + b2 + b3 + new_b4
            gap_b = new_b1 - new_b4
            fig = {
                'type': 'bars',
                'title': f'{s_org} Baseline {chart_t} ({b1}-{b4})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [
                    {'label': b_lbls[0], 'value': b1, 'highlight': True},
                    {'label': b_lbls[1], 'value': b2},
                    {'label': b_lbls[2], 'value': b3},
                    {'label': b_lbls[3], 'value': b4, 'highlight': True},
                ],
            }
            ans_s = f'\\(X = {x_add},\\; Y = {y_add}\\)'
            dists = _distinct_pair_distractors('X', x_add, 'Y', y_add, [(y_add, x_add), (x_add + 2, max(1, y_add - 2)), (max(1, x_add - 2), y_add + 2)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'the bar chart shows {b_lbls[0]}={b1}, {b_lbls[1]}={b2}, {b_lbls[2]}={b3}, {b_lbls[3]}={b4}; adding \\(X\\) to {b_lbls[0]} and \\(Y\\) to {b_lbls[3]} makes total {new_tot} and \\((b_1+X)-(b_4+Y) = {gap_b}\\)',
                f'adjusting plotted {b_lbls[0]} ({b1}) by +\\(X\\) and {b_lbls[3]} ({b4}) by +\\(Y\\) hits total {new_tot} with revised gap {gap_b}',
                f'from the four bars ({b1}, {b2}, {b3}, {b4}), increments \\(X\\) on {b_lbls[0]} and \\(Y\\) on {b_lbls[3]} yield sum {new_tot} and difference {gap_b}',
                f'boosting {b_lbls[0]} by \\(X\\) and {b_lbls[3]} by \\(Y\\) on the bar chart raises total to {new_tot} while \\(({b1}+X) - ({b4}+Y) = {gap_b}\\)',
                f'two-part bar revisions (\\(+X\\) to {b_lbls[0]}, \\(+Y\\) to {b_lbls[3]}) achieve grand total {new_tot} and spread {gap_b}',
            ]
            asks = [
                'ordered adjustment pair \\((X, Y)\\)',
                'two-part increments \\(X\\) and \\(Y\\)',
                'valid pair \\((X, Y)\\) meeting both target conditions',
                'exact bar adjustments \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المخطط القيم ({b1}، {b2}، {b3}، {b4}) لدى {org_ar}. بإضافة \\(X\\) للأول و\\(Y\\) للرابع ليصبح الإجمالي {new_tot} والفرق بين المعدلين {gap_b}، اختر \\((X, Y)\\).'
            se = f'From total: \\(X + Y = {x_add + y_add}\\); from revised difference: \\(X - Y = {x_add - y_add}\\); solving gives \\(X={x_add},\\; Y={y_add}\\).'
            sa = f'من المجموع نجد \\(X+Y={x_add+y_add}\\) ومن الفرق نجد \\(X-Y={x_add-y_add}\\) وبجمعهما ينتج \\(({x_add}, {y_add})\\).'

        elif sub == 4:  # Sequential machine work hours (X, Y)
            tot_t = 9 + (vi % 5)
            x_h = 3 + (vi % 4)
            if x_h == tot_t - x_h:
                x_h += 1
            y_h = tot_t - x_h
            r1_u = 45 + (vi % 4) * 5
            r2_u = 25 + (vi % 3) * 5
            tot_w = r1_u * x_h + r2_u * y_h
            ans_s = f'\\(X = {x_h},\\; Y = {y_h}\\)'
            dists = _distinct_pair_distractors('X', x_h, 'Y', y_h, [(y_h, x_h), (x_h + 1, max(1, y_h - 1)), (max(1, x_h - 1), y_h + 1)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'Machine 1 runs \\(X\\) hours at {r1_u} units/hr and Machine 2 runs \\(Y\\) hours at {r2_u} units/hr for {tot_t} total hours and {tot_w} units',
                f'producing {tot_w} items over {tot_t} combined machine hours splits \\(X\\) hr on Line 1 ({r1_u}/hr) and \\(Y\\) hr on Line 2 ({r2_u}/hr)',
                f'sequential shifts last {tot_t} hours total (\\(X\\) at {r1_u}/hr plus \\(Y\\) at {r2_u}/hr) delivering {tot_w} units',
                f'two-part production pairs \\(X\\) hrs at {r1_u} units/hr with \\(Y\\) hrs at {r2_u} units/hr yielding {tot_w} units in {tot_t} hrs',
                f'constraints fix total run time \\(X + Y = {tot_t}\\) hr and total output \\({r1_u}X + {r2_u}Y = {tot_w}\\) units',
            ]
            asks = [
                'ordered hour pair \\((X, Y)\\)',
                'two-part runtime allocation \\(X\\) and \\(Y\\)',
                'valid runtime pair \\((X, Y)\\)',
                'exact machine hours \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'تعمل الآلة الأولى \\(X\\) ساعة بمعدل {r1_u} وحدة/س والثانية \\(Y\\) ساعة بمعدل {r2_u} وحدة/س بإجمالي {tot_t} ساعات و{tot_w} وحدة لدى {org_ar}. اختر \\((X, Y)\\).'
            se = f'Solve \\(X + Y = {tot_t}\\) and \\({r1_u}X + {r2_u}Y = {tot_w}\\): \\(X = {x_h},\\; Y = {y_h}\\).'
            sa = f'بحل معادلتَي الزمن والإنتاج معاً نحصل على \\(X = {x_h}\\) و \\(Y = {y_h}\\).'

        elif sub == 5:  # Mixture blend (X, Y)
            w1, w2 = 2 + (vi % 2), 1 + ((vi + 1) % 3)
            if w1 == w2:
                w2 += 1
            step_v = 5 + (vi % 4) * 5
            c_lo = 15 + (vi % 3) * 5
            c_hi = c_lo + (w1 + w2) * 5
            x_v, y_v = w1 * step_v, w2 * step_v
            v_tot = x_v + y_v
            c_t = (c_lo * x_v + c_hi * y_v) // v_tot
            ans_s = f'\\(X = {x_v},\\; Y = {y_v}\\)'
            dists = _distinct_pair_distractors('X', x_v, 'Y', y_v, [(y_v, x_v), (x_v + 5, max(5, y_v - 5)), (max(5, x_v - 5), y_v + 5)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'mixing \\(X\\) kg of {c_lo}% alloy with \\(Y\\) kg of {c_hi}% alloy creates {v_tot} kg at {c_t}% concentration',
                f'a {v_tot}-kg batch at {c_t}% purity blends \\(X\\) kg of {c_lo}% stock with \\(Y\\) kg of {c_hi}% stock',
                f'two-part formulation combines \\(X\\) kg ({c_lo}%) and \\(Y\\) kg ({c_hi}%) into {v_tot} kg averaging {c_t}%',
                f'mass balance requires \\(X + Y = {v_tot}\\) kg yielding {c_t}% from {c_lo}% and {c_hi}% components',
                f'blending {c_lo}% (\\(X\\) kg) with {c_hi}% (\\(Y\\) kg) satisfies total {v_tot} kg and target {c_t}%',
            ]
            asks = [
                'ordered kilogram pair \\((X, Y)\\)',
                'valid component masses \\(X\\) and \\(Y\\)',
                'two-part blend quantities \\((X, Y)\\)',
                'exact mass assignment \\((X, Y)\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'لتحضير {v_tot} كجم بتركيز {c_t}% لدى {org_ar}، نخلط \\(X\\) كجم بتركيز {c_lo}% مع \\(Y\\) كجم بتركيز {c_hi}%. اختر \\((X, Y)\\).'
            se = f'Seesaw inverse distances give ratio \\(X:Y = {w1}:{w2}\\) of {v_tot} kg, yielding \\(X = {x_v},\\; Y = {y_v}\\).'
            sa = f'بتوزيع {v_tot} كجم بالنسبة العكسية \\({w1}:{w2}\\) ينتج \\(X = {x_v}\\) و \\(Y = {y_v}\\).'

        elif sub == 6:  # Logical scheduling / assignment pair (Categorical TPA)
            logic_cases = [
                ('Modules M1, M2, M3, M4 occupy Slots 1-4: M2 precedes M4, M1 sits in Slot 1 or 2, and M3 immediately follows M1', 'تشغل الوحدات M1 إلى M4 الفترات 1-4: M2 تسبق M4، و M1 في 1 أو 2، و M3 تلي M1 مباشرة', 'Slot 2 = M1, Slot 4 = M4', 'الفترة ٢ = M1، الفترة ٤ = M4', [('Slot 2 = M4, Slot 4 = M1', 'الفترة ٢ = M4، الفترة ٤ = M1'), ('Slot 1 = M3, Slot 4 = M2', 'الفترة ١ = M3، الفترة ٤ = M2'), ('Slot 3 = M2, Slot 4 = M3', 'الفترة ٣ = M2، الفترة ٤ = M3')], 'If M1 = 1 then M3 = 2 and (M2, M4) = (3, 4); if M1 = 2 then M3 = 3 leaving M2 = 1 and M4 = 4. Specifically Slot 2 = M1 and Slot 4 = M4 satisfies all rules.', 'بالتحقق من القواعد نجد أن الترتيب (M2, M1, M3, M4) يحقق جميع الشروط معاً.'),
                ('Auditors A, B, C, D cover Shifts 1-4: B works before D, C must be Shift 3, and A cannot work Shift 1', 'يغطي المدققون A, B, C, D المناوبات 1-4: B قبل D، و C في المناوبة ٣، و A لا يعمل في ١', 'Shift 1 = B, Shift 2 = A', 'المناوبة ١ = B، المناوبة ٢ = A', [('Shift 1 = A, Shift 3 = D', 'المناوبة ١ = A، المناوبة ٣ = D'), ('Shift 2 = C, Shift 4 = B', 'المناوبة ٢ = C، المناوبة ٤ = B'), ('Shift 3 = B, Shift 4 = A', 'المناوبة ٣ = B، المناوبة ٤ = A')], 'Since Shift 3 = C and A != 1, testing shifts shows Shift 1 = B, Shift 2 = A, Shift 3 = C, Shift 4 = D satisfies every rule.', 'بوضع C في ٣ واستبعاد A من ١ يحقق الترتيب (B, A, C, D) جميع القيود.'),
                ('Servers S1-S4 run in Priority 1-4: S4 precedes S2, S1 is strictly after S3, and S3 is Priority 2', 'تعمل الخوادم S1-S4 بالأولوية 1-4: S4 قبل S2، و S1 بعد S3، و S3 في الأولوية ٢', 'Priority 1 = S4, Priority 2 = S3', 'الأولوية ١ = S4، الأولوية ٢ = S3', [('Priority 1 = S1, Priority 2 = S4', 'الأولوية ١ = S1، الأولوية ٢ = S4'), ('Priority 2 = S2, Priority 4 = S4', 'الأولوية ٢ = S2، الأولوية ٤ = S4'), ('Priority 3 = S4, Priority 4 = S3', 'الأولوية ٣ = S4، الأولوية ٤ = S3')], 'Priority 2 = S3 leaves S4 before S2 and S1 after S3; placing (S4, S3, S1, S2) or (S4, S3, S2, S1) fixes Priority 1 = S4 and Priority 2 = S3.', 'ثبات S3 في ٢ وإجبار S1 بعد S3 يثبت S4 في ١ و S3 في ٢ حتماً.'),
                ('Teams Alpha, Beta, Gamma, Delta sit in Lanes 1-4: Gamma is immediately left of Delta, Beta is in Lane 4, and Alpha is not next to Gamma', 'تجلس الفرق الأربعة في المسارات 1-4: غاما يسار دلتا مباشرة، بيتا في المسار ٤، وألفا لا تجاور غاما', 'Lane 1 = Alpha, Lane 3 = Delta', 'المسار ١ = Alpha، المسار ٣ = Delta', [('Lane 1 = Gamma, Lane 4 = Alpha', 'المسار ١ = Gamma، المسار ٤ = Alpha'), ('Lane 2 = Alpha, Lane 3 = Gamma', 'المسار ٢ = Alpha، المسار ٣ = Gamma'), ('Lane 1 = Beta, Lane 2 = Delta', 'المسار ١ = Beta، المسار ٢ = Delta')], 'With Beta in 4 and (Gamma, Delta) adjacent, only (1,2) or (2,3) remain; placing Gamma=2, Delta=3 keeps Alpha=1 away from Gamma.', 'بوضع Beta في ٤ و (Gamma, Delta) في ٢ و ٣ ينعزل Alpha في ١ دون مجاورة Gamma.'),
                ('Reports R1, R2, R3, R4 publish on Days 1-4: R1 is Day 1, R3 is exactly 2 days after R1, and R2 precedes R4', 'تُنشر التقارير R1-R4 في الأيام 1-4: R1 في اليوم ١، و R3 بعد R1 بيومين، و R2 يسبق R4', 'Day 2 = R2, Day 3 = R3', 'اليوم ٢ = R2، اليوم ٣ = R3', [('Day 2 = R4, Day 3 = R3', 'اليوم ٢ = R4، اليوم ٣ = R3'), ('Day 2 = R3, Day 4 = R2', 'اليوم ٢ = R3، اليوم ٤ = R2'), ('Day 1 = R2, Day 4 = R1', 'اليوم ١ = R2، اليوم ٤ = R1')], 'R1 = Day 1 forces R3 = Day 3, leaving Days 2 and 4; since R2 precedes R4, R2 = Day 2 and R4 = Day 4 uniquely.', 'كون R1 في ١ يضع R3 في ٣، وبما أن R2 يسبق R4 يتحدد R2 في ٢ و R4 في ٤.'),
            ]
            lc_e, lc_a, ans_e, ans_a, d_list, se, sa = logic_cases[vi % 5]
            tag_num = vi + 1
            conds = [
                f'scheduling logic puzzle case {tag_num} states that {lc_e}',
                f'under operational constraint set {tag_num}, {lc_e}',
                f'validating workflow sequencing rule {tag_num} where {lc_e}',
                f'logical constraint review {tag_num}: {lc_e}',
                f'assigning two positions under rule {tag_num} given that {lc_e}',
            ]
            asks = [
                'consistent two-part assignment pair',
                'coupled slot-and-item pair guaranteed to satisfy all rules',
                'valid two-part scheduling selection',
                'correct paired assignment from the constraints',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'في مسألة ترتيب منطقي لدى {org_ar} ({lc_a})، اختر الزوج الصحيح المتوافق مع جميع القيود.'
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)

        elif sub == 7:  # TABLE: Retail shelf space & profit pair (X, Y)
            sp_x, sp_y = 2, 3
            x_u = 10 + vi * 2
            y_u = 8 + vi
            if x_u == y_u:
                x_u += 2
            tot_sp = sp_x * x_u + sp_y * y_u
            pr_x, pr_y = 14 + (vi % 3) * 2, 18 + (vi % 4) * 2
            tot_pr = pr_x * x_u + pr_y * y_u
            fig = {
                'type': 'table',
                'caption': f'{org_en} Shelf Space & Profit Table',
                'headers': ['Product', 'Shelf Space (sq ft)', 'Unit Profit ($)', 'Min Stock'],
                'rows': [
                    ['Model X', str(sp_x), str(pr_x), '5'],
                    ['Model Y', str(sp_y), str(pr_y), '5'],
                ],
            }
            ans_s = f'\\(X = {x_u},\\; Y = {y_u}\\)'
            dists = _distinct_pair_distractors('X', x_u, 'Y', y_u, [(y_u, x_u), (x_u + 3, max(1, y_u - 2)), (max(1, x_u - 3), y_u + 2)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'the product table assigns Model X ({sp_x} sq ft, \\${pr_x} profit) and Model Y ({sp_y} sq ft, \\${pr_y} profit) using {tot_sp} sq ft and \\${tot_pr:,} profit',
                f'stocking \\(X\\) units of Model X and \\(Y\\) units of Model Y from the table fills {tot_sp} sq ft and generates \\${tot_pr:,} profit',
                f'consulting the merchandising table, {tot_sp} sq ft of shelf space and \\${tot_pr:,} profit require \\(X\\) of Model X and \\(Y\\) of Model Y',
                f'table specifications pair shelf demand ({sp_x} and {sp_y} sq ft) with profits (\\${pr_x} and \\${pr_y}) totaling {tot_sp} sq ft and \\${tot_pr:,}',
                f'matching both shelf area {tot_sp} sq ft and profit \\${tot_pr:,} in the product table',
            ]
            asks = [
                'ordered unit pair \\((X, Y)\\)',
                'two-part inventory quantities \\(X\\) and \\(Y\\)',
                'valid unit pair \\((X, Y)\\) meeting space and profit',
                'exact stock counts \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يوضح جدول المنتجات لدى {org_ar} مساحة العرض والربح لكل من X و Y. لشغل {tot_sp} قدماً مربعاً وتحقيق ربح {tot_pr:,} دولاراً، اختر الزوج \\((X, Y)\\).'
            se = f'Solve \\({sp_x}X + {sp_y}Y = {tot_sp}\\) and \\({pr_x}X + {pr_y}Y = {tot_pr:,}\\): \\(X = {x_u},\\; Y = {y_u}\\).'
            sa = f'بحل نظام المساحة والربح من الجدول ينتج \\(X = {x_u}\\) و \\(Y = {y_u}\\).'

        elif sub == 8:  # Integer product A*B and difference of squares A^2 - B^2 -> (A, B)
            b_v = 5 + vi * 2
            d_gap = 2 + (vi % 4)
            a_v = b_v + d_gap
            s_sum = a_v + b_v
            d_sq = a_v**2 - b_v**2
            ans_s = f'\\(A = {a_v},\\; B = {b_v}\\)'
            dists = _distinct_pair_distractors('A', a_v, 'B', b_v, [(b_v, a_v), (a_v + 1, max(1, b_v - 1)), (max(1, a_v - 1), b_v + 1)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'positive integers \\(A\\) and \\(B\\) satisfy both \\(A + B = {s_sum}\\) and \\(A^2 - B^2 = {d_sq}\\)',
                f'two-part constraints impose linear sum \\(A + B = {s_sum}\\) and square difference \\(A^2 - B^2 = {d_sq}\\)',
                f'integer parameters \\((A, B)\\) fulfill sum {s_sum} alongside \\(A^2 - B^2 = {d_sq}\\)',
                f'candidate positive integers \\(A, B\\) obey \\(A + B = {s_sum}\\) and \\(A^2 - B^2 = {d_sq}\\)',
                f'system conditions fix \\(A + B = {s_sum}\\) together with \\(A^2 - B^2 = {d_sq}\\)',
            ]
            asks = [
                'unique positive integer pair \\((A, B)\\)',
                'ordered values \\(A\\) and \\(B\\)',
                'two-part solution \\((A, B)\\)',
                'exact positive pair \\(A\\) and \\(B\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يحقق العددان الصحيحان الموجبان \\(A\\) و \\(B\\) معاً \\(A + B = {s_sum}\\) و \\(A^2 - B^2 = {d_sq}\\) لدى {org_ar}. اختر الزوج \\((A, B)\\).'
            se = f'Factor \\(A^2 - B^2 = (A+B)(A-B) = {d_sq}\\); dividing by {s_sum} gives \\(A - B = {d_gap}\\), so \\(A = {a_v},\\; B = {b_v}\\).'
            sa = f'بقسمة {d_sq} على {s_sum} نجد \\(A - B = {d_gap}\\)، ومنها \\(A = {a_v}\\) و \\(B = {b_v}\\).'

        elif sub == 9:  # BARS: Portfolio split (X, Y) from bar chart returns
            r_list = [4, 7 + (vi % 3), 10 + (vi % 3), 13]
            x_k = 30 + vi * 5
            y_k = 20 + (vi % 4) * 5
            if x_k == y_k:
                x_k += 10
            tot_k = x_k + y_k
            inc_tot = (r_list[0] * x_k + r_list[2] * y_k) / 100.0
            # Make income clean integer ($K): choose x_k, y_k multiples of 25 or adjust rates:
            r1_i = 4
            r3_i = 12 + (vi % 3) * 4
            x_k = 25 * (2 + (vi % 3))
            y_k = 25 * (1 + ((vi + 1) % 3))
            if x_k == y_k:
                x_k += 25
            tot_k = x_k + y_k
            inc_k = (r1_i * x_k + r3_i * y_k) // 100
            fig = {
                'type': 'bars',
                'title': f'{s_org} Asset Yield (%) ({r1_i}-{r3_i})',
                'xlabel': 'Asset',
                'ylabel': 'Annual Return (%)',
                'bars': [
                    {'label': 'Bonds', 'value': r1_i, 'highlight': True},
                    {'label': 'REITs', 'value': 7 + vi},
                    {'label': 'Equities', 'value': r3_i, 'highlight': True},
                    {'label': 'Venture', 'value': r3_i + 4 + (vi // 3)},
                ],
            }
            ans_s = f'\\(X = {x_k},\\; Y = {y_k}\\)'
            dists = _distinct_pair_distractors('X', x_k, 'Y', y_k, [(y_k, x_k), (x_k + 25, max(25, y_k - 25)), (max(25, x_k - 25), y_k + 25)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'the bar chart sets Bonds at {r1_i}% and Equities at {r3_i}%; investing \\(X\\) (USD K) in Bonds and \\(Y\\) (USD K) in Equities totals \\${tot_k}K and earns \\${inc_k}K/yr',
                f'allocating \\(X\\) (USD K) to Bonds ({r1_i}%) and \\(Y\\) (USD K) to Equities ({r3_i}%) from the bar chart yields \\${inc_k}K on \\${tot_k}K total',
                f'using plotted returns {r1_i}% (Bonds) and {r3_i}% (Equities), \\${tot_k}K invested generates \\${inc_k}K annual return',
                f'two-part allocation \\((X, Y)\\) in USD K splits \\${tot_k}K between Bonds ({r1_i}%) and Equities ({r3_i}%) for \\${inc_k}K income',
                f'matching the bar chart yields {r1_i}% and {r3_i}% across \\(X + Y = {tot_k}\\) thousand dollars earning \\${inc_k}K',
            ]
            asks = [
                'ordered investment pair \\((X, Y)\\) in thousands of dollars',
                'two-part capital split \\(X\\) and \\(Y\\)',
                'valid portfolio allocation \\((X, Y)\\)',
                'exact USD K amounts \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يعرض المخطط عوائد الأصول لدى {org_ar}: السندات {r1_i}% والأسهم {r3_i}%. باستثمار \\(X\\) ألفاً في السندات و\\(Y\\) ألفاً في الأسهم بإجمالي {tot_k} ألفاً وعائد سنوي {inc_k} ألفاً، اختر \\((X, Y)\\).'
            se = f'Solve \\(X + Y = {tot_k}\\) and \\({r1_i/100:.2f}X + {r3_i/100:.2f}Y = {inc_k}\\): \\(X = {x_k},\\; Y = {y_k}\\).'
            sa = f'بحل نظام رأس المال والعائد السنوي من المخطط نجد \\(X = {x_k}\\) و \\(Y = {y_k}\\).'

        elif sub == 10:  # Highway + City speed-time split (X, Y)
            tot_t = 6 + (vi % 4)
            x_hr = 2 + (vi % 3)
            if x_hr == tot_t - x_hr:
                x_hr += 1
            y_hr = tot_t - x_hr
            v_hwy = 90 + (vi % 3) * 10
            v_cty = 40 + (vi % 3) * 5
            tot_km = v_hwy * x_hr + v_cty * y_hr
            ans_s = f'\\(X = {x_hr},\\; Y = {y_hr}\\)'
            dists = _distinct_pair_distractors('X', x_hr, 'Y', y_hr, [(y_hr, x_hr), (x_hr + 1, max(1, y_hr - 1)), (max(1, x_hr - 1), y_hr + 1)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'a courier drives \\(X\\) hours on highways at {v_hwy} km/h and \\(Y\\) hours on city roads at {v_cty} km/h covering {tot_km} km in {tot_t} hours',
                f'total route distance {tot_km} km over {tot_t} hours combines {v_hwy} km/h highway driving (\\(X\\) hr) and {v_cty} km/h city driving (\\(Y\\) hr)',
                f'two-leg transit of {tot_km} km in {tot_t} hours pairs \\(X\\) highway hours at {v_hwy} km/h with \\(Y\\) city hours at {v_cty} km/h',
                f'distance equation \\({v_hwy}X + {v_cty}Y = {tot_km}\\) accompanies total time \\(X + Y = {tot_t}\\) hours',
                f'splitting {tot_t} travel hours into highway (\\(X\\) hr at {v_hwy} km/h) and city (\\(Y\\) hr at {v_cty} km/h) covers {tot_km} km',
            ]
            asks = [
                'ordered driving-hour pair \\((X, Y)\\)',
                'two-part leg durations \\(X\\) and \\(Y\\)',
                'valid hour pair \\((X, Y)\\)',
                'exact time split \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'تقطع مركبة {tot_km} كم خلال {tot_t} ساعات لدى {org_ar}: \\(X\\) ساعة على الطريق السريع بسرعة {v_hwy} كم/س و\\(Y\\) ساعة داخل المدينة بسرعة {v_cty} كم/س. اختر \\((X, Y)\\).'
            se = f'Substitute \\(Y = {tot_t} - X\\) into \\({v_hwy}X + {v_cty}({tot_t} - X) = {tot_km}\\): \\(X = {x_hr},\\; Y = {y_hr}\\).'
            sa = f'بالتعويض في معادلة المسافة الكلية نحصل على \\(X = {x_hr}\\) و \\(Y = {y_hr}\\).'

        elif sub == 11:  # Portfolio project constraint pair (Included, Excluded)
            bud_cap = 100 + vi * 10
            c_a = 45 + vi * 5
            c_b = 50 + vi * 5
            c_c = 60 + vi * 5
            c_d = 40 + vi * 5
            ans_e = 'Must Include = Project A, Must Exclude = Project C'
            ans_a = 'يجب تضمين المشروع A، ويجب استبعاد المشروع C'
            d_list = [
                ('Must Include = Project C, Must Exclude = Project A', 'يجب تضمين المشروع C، ويجب استبعاد المشروع A'),
                ('Must Include = Project B, Must Exclude = Project D', 'يجب تضمين المشروع B، ويجب استبعاد المشروع D'),
                ('Must Include = Project C, Must Exclude = Project B', 'يجب تضمين المشروع C، ويجب استبعاد المشروع B'),
            ]
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)
            conds = [
                f'budget cap \\${bud_cap}K funds two projects from A (\\${c_a}K), B (\\${c_b}K), C (\\${c_c}K), D (\\${c_d}K), where A is mandatory and B or D must join A',
                f'choosing exactly two projects within \\${bud_cap}K from A (\\${c_a}K), B (\\${c_b}K), C (\\${c_c}K), D (\\${c_d}K) when Project A is required',
                f'two projects must be selected under max spend \\${bud_cap}K, requiring Project A (\\${c_a}K) alongside one other from B (\\${c_b}K), C (\\${c_c}K), or D (\\${c_d}K)',
                f'capital limit \\${bud_cap}K forces selecting Project A (\\${c_a}K) plus one compatible partner among B (\\${c_b}K), C (\\${c_c}K), D (\\${c_d}K)',
                f'project selection requires Project A (\\${c_a}K) and stays within \\${bud_cap}K across candidates B (\\${c_b}K), C (\\${c_c}K), D (\\${c_d}K)',
            ]
            asks = [
                'guaranteed two-part status (Must Include, Must Exclude)',
                'pair naming the mandatory inclusion and forced exclusion',
                'valid (Included, Excluded) project decision pair',
                'coupled selection pair required by the budget cap',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'بميزانية قصوى {bud_cap} ألف دولار لدى {org_ar} لاختيار مشروعين مع إلزامية المشروع A ({c_a} ألفاً) من بين B ({c_b}) و C ({c_c}) و D ({c_d})، أي زوج اختيار صحيح؟'
            se = f'Since A is mandatory (\\${c_a}K) and \\${c_a}K + \\${c_c}K = \\${c_a + c_c}K \\gt \\${bud_cap}K, Project A must be included and Project C must be excluded.'
            sa = f'لأن A إلزامي ومجموع تكلفته مع C يتجاوز الميزانية {bud_cap} ألفاً، فيجب تضمين A واستبعاد C.'

        elif sub == 12:  # TWO_WAY_TABLE: Standard vs Premium license pair (X, Y)
            n_seats = 30 + vi * 5
            x_std = 12 + vi * 2
            if x_std >= n_seats - 4:
                x_std = n_seats // 2 + 2
            if x_std == n_seats - x_std:
                x_std += 2
            y_prm = n_seats - x_std
            p_std = 20 + (vi % 3) * 5
            p_prm = 45 + (vi % 4) * 5
            tot_bill = p_std * x_std + p_prm * y_prm
            fig = {
                'type': 'two_way_table',
                'corner': 'Tier',
                'rows': ['Standard', 'Premium'],
                'cols': ['License ($/mo)', 'Support ($/mo)'],
                'data': [[str(p_std), '0'], [str(p_prm), 'Include']],
                'caption': f'{org_en} Software Licensing Table',
            }
            ans_s = f'\\(X = {x_std},\\; Y = {y_prm}\\)'
            dists = _distinct_pair_distractors('X', x_std, 'Y', y_prm, [(y_prm, x_std), (x_std + 2, max(1, y_prm - 2)), (max(1, x_std - 2), y_prm + 2)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'the licensing table sets Standard at \\${p_std}/mo and Premium at \\${p_prm}/mo; {n_seats} total seats (\\(X\\) Standard, \\(Y\\) Premium) bill \\${tot_bill:,}/mo',
                f'provisioning {n_seats} seats across Standard (\\${p_std}) and Premium (\\${p_prm}) from the table totals \\${tot_bill:,}/mo',
                f'per the software pricing table, \\(X\\) Standard and \\(Y\\) Premium licenses sum to {n_seats} seats and \\${tot_bill:,}/mo',
                f'monthly contract \\${tot_bill:,} across {n_seats} users combines \\(X\\) Standard (\\${p_std}) and \\(Y\\) Premium (\\${p_prm}) in the table',
                f'table rates \\${p_std} and \\${p_prm} satisfy {n_seats} seats and \\${tot_bill:,} monthly spend',
            ]
            asks = [
                'ordered license pair \\((X, Y)\\)',
                'two-part seat counts \\(X\\) and \\(Y\\)',
                'valid pair \\((X, Y)\\) matching seats and table rates',
                'exact Standard and Premium counts \\((X, Y)\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'يحدد جدول الرخص لدى {org_ar} سعر القياسي {p_std} دولاراً والمميز {p_prm} دولاراً. لتغطية {n_seats} مستخدماً بفاتورة {tot_bill:,} دولاراً، اختر الزوج \\((X, Y)\\).'
            se = f'Solve \\(X + Y = {n_seats}\\) and \\({p_std}X + {p_prm}Y = {tot_bill:,}\\): \\(X = {x_std},\\; Y = {y_prm}\\).'
            sa = f'بحل نظام عدد المقاعد والفاتورة من الجدول ينتج \\(X = {x_std}\\) و \\(Y = {y_prm}\\).'

        elif sub == 13:  # Mean & Median shift pair (X between b and c, Y > d)
            a_l = 10 + vi * 2
            b_l = a_l + 6
            x_new = b_l + 4  # strictly between b and c!
            c_l = x_new + 6
            d_l = c_l + 8
            y_new = d_l + 10 + (vi % 3) * 4
            # Adjust y_new so 6-item sum divisible by 6!
            s6 = a_l + b_l + x_new + c_l + d_l + y_new
            rem6 = s6 % 6
            if rem6 != 0:
                y_new += (6 - rem6)
            s6 = a_l + b_l + x_new + c_l + d_l + y_new
            mu_6 = s6 // 6
            med_6 = (x_new + c_l) // 2
            ans_s = f'\\(X = {x_new},\\; Y = {y_new}\\)'
            dists = _distinct_pair_distractors('X', x_new, 'Y', y_new, [(y_new, x_new), (x_new + 2, max(1, y_new - 2)), (max(1, x_new - 2), y_new + 2)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'appending \\(X\\) (with \\({b_l} \\lt X \\lt {c_l}\\)) and \\(Y\\) (with \\(Y \\gt {d_l}\\)) to [{a_l}, {b_l}, {c_l}, {d_l}] yields 6-item median {med_6} and mean {mu_6}',
                f'inserting \\(X\\) between {b_l} and {c_l} plus \\(Y \\gt {d_l}\\) into list [{a_l}, {b_l}, {c_l}, {d_l}] produces median {med_6} and average {mu_6}',
                f'expanding [{a_l}, {b_l}, {c_l}, {d_l}] with \\({b_l} \\lt X \\lt {c_l}\\) and \\(Y \\gt {d_l}\\) achieves new median {med_6} and new mean {mu_6}',
                f'six-value list [{a_l}, {b_l}, \\(X\\), {c_l}, {d_l}, \\(Y\\)] has median {med_6} and arithmetic mean {mu_6}',
                f'two new entries \\(X\\) in ({b_l}, {c_l}) and \\(Y \\gt {d_l}\\) adjust [{a_l}, {b_l}, {c_l}, {d_l}] to median {med_6} and mean {mu_6}',
            ]
            asks = [
                'ordered integer pair \\((X, Y)\\)',
                'two-part added values \\(X\\) and \\(Y\\)',
                'valid pair \\((X, Y)\\) fixing both median and mean',
                'exact integers \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'أُضيف العددان \\(X\\) (بين {b_l} و{c_l}) و\\(Y\\) (أكبر من {d_l}) إلى القائمة [{a_l}, {b_l}, {c_l}, {d_l}] لدى {org_ar} ليصبح الوسيط {med_6} والمتوسط {mu_6}. اختر \\((X, Y)\\).'
            se = f'Sorted 6-list puts \\(X\\) and {c_l} in the middle: \\((X+{c_l})/2 = {med_6} \\implies X = {x_new}\\); total sum \\(6({mu_6}) = {s6}\\) fixes \\(Y = {y_new}\\).'
            sa = f'الوسيط يحدد \\(X = {x_new}\\) من موقعيهما الأوسطين، ثم المجموع الكلي {s6} يحدد \\(Y = {y_new}\\).'

        elif sub == 14:  # Break-even price & volume (p, q)
            q_v = 20 + vi * 5
            p_v = 30 + vi * 5
            if p_v == q_v:
                p_v += 5
            # Pick d_drop and dq so p_v * q_v == (p_v - d) * (q_v + dq):
            # Take factor k_f = 5: p_v = 5*(6+vi), q_v = 5*(4+vi) -> wait: scale (p_v - d) = p_v * 4/5, (q_v + dq) = q_v * 5/4!
            p_v = 25 + vi * 5
            q_v = 16 + vi * 4
            d_drop = p_v // 5
            dq_add = q_v // 4
            # Wait: check (p_v - p_v/5) * (q_v + q_v/4) = (4/5 p)(5/4 q) = p*q!
            # Ensure p_v % 5 == 0 and q_v % 4 == 0 -> BOTH are ALWAYS divisible by 5 and 4!
            rev_r = p_v * q_v
            ans_s = f'\\(p = {p_v},\\; q = {q_v}\\)'
            dists = _distinct_pair_distractors('p', p_v, 'q', q_v, [(q_v, p_v), (p_v + 5, max(4, q_v - 4)), (max(5, p_v - 5), q_v + 4)])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'selling \\(q\\) units at \\$p each earns \\${rev_r:,}, while cutting price by \\${d_drop} requires selling \\({dq_add}\\) more units for the same \\${rev_r:,}',
                f'total revenue \\${rev_r:,} holds both at (\\(p\\), \\(q\\)) and at reduced price \\(p - {d_drop}\\) with higher volume \\(q + {dq_add}\\)',
                f'constant revenue \\${rev_r:,} satisfies \\(p \\cdot q = {rev_r:,}\\) and \\((p - {d_drop})(q + {dq_add}) = {rev_r:,}\\)',
                f'a \\${d_drop} price reduction needs +{dq_add} extra units to preserve identical revenue \\${rev_r:,}',
                f'price \\(p\\) and baseline quantity \\(q\\) generate \\${rev_r:,} before and after a -\\${d_drop} / +{dq_add} unit shift',
            ]
            asks = [
                'ordered baseline pair \\((p, q)\\)',
                'two-part price and quantity \\(p\\) and \\(q\\)',
                'valid revenue pair \\((p, q)\\)',
                'exact baseline price \\(p\\) and volume \\(q\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'بيع \\(q\\) وحدة بسعر \\(p\\) دولاراً يحقق إيراداً {rev_r:,} دولاراً لدى {org_ar}، وعند خفض السعر {d_drop} دولارات يلزم بيع {dq_add} وحدة إضافية للإيراد نفسه. اختر \\((p, q)\\).'
            se = f'Expanding \\((p-{d_drop})(q+{dq_add}) = pq\\) gives \\({dq_add}p - {d_drop}q = {d_drop*dq_add}\\); substituting \\(pq = {rev_r:,}\\) solves \\(p = {p_v},\\; q = {q_v}\\).'
            sa = f'بفك معادلة الإيراد المساوي وربطها بحاصل الضرب {rev_r:,} نحصل على \\(p = {p_v}\\) و \\(q = {q_v}\\).'

        else:  # sub == 15: Sequential discount X then tax Y
            list_p = 200 + vi * 50
            disc_p = 20 if vi % 2 == 0 else 10
            tax_p = 10 if vi % 3 == 0 else 5
            x_disc = list_p * (100 - disc_p) // 100
            y_fin = x_disc * (100 + tax_p) // 100
            # Note: (100 - 20) * (100 + 10) or * (100 + 5): with list_p = 200, 250, 300... check divisibility by 100
            # Make list_p = 200 * (1 + (vi % 4)) + (vi // 4) * 200 -> always multiple of 200 so *0.8*1.05 = integer!
            list_p = 200 * (1 + vi)
            x_disc = list_p * (100 - disc_p) // 100
            y_fin = x_disc * (100 + tax_p) // 100
            ans_s = f'\\(X = {x_disc},\\; Y = {y_fin}\\)'
            dists = _distinct_pair_distractors('X', x_disc, 'Y', y_fin, [(y_fin, x_disc), (x_disc + 20, y_fin + 20), (max(10, x_disc - 20), max(10, y_fin - 20))])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            conds = [
                f'an item listed at \\${list_p:,} receives a {disc_p}% discount to reach pre-tax price \\(X\\), followed by {tax_p}% sales tax on \\(X\\) yielding final price \\(Y\\)',
                f'applying a {disc_p}% markdown to \\${list_p:,} produces \\(X\\), and adding {tax_p}% tax to \\(X\\) gives final bill \\(Y\\)',
                f'two-step checkout from \\${list_p:,} subtracts {disc_p}% (giving \\(X\\)) then adds {tax_p}% tax (giving \\(Y\\))',
                f'discounted subtotal \\(X\\) is {disc_p}% below \\${list_p:,}, and final total \\(Y\\) is {tax_p}% above \\(X\\)',
                f'starting at list price \\${list_p:,}, a {disc_p}% reduction yields \\(X\\) before {tax_p}% tax yields \\(Y\\)',
            ]
            asks = [
                'ordered dollar pair \\((X, Y)\\)',
                'two-part values (Pre-Tax \\(X\\), Final \\(Y\\))',
                'valid pair \\((X, Y)\\) for subtotal and final checkout price',
                'exact dollar pair \\(X\\) and \\(Y\\)',
            ]
            qe = _wrap_di_frame(vi * 3 + sub, org_en, conds[vi % 5], asks[(vi + vi // 5) % 4])
            qa = f'سلعة سعرها الأصلي {list_p:,} دولاراً لدى {org_ar} تحصل على خصم {disc_p}% ليصبح السعر \\(X\\)، ثم تضاف ضريبة {tax_p}% ليصبح السعر النهائي \\(Y\\). اختر \\((X, Y)\\).'
            se = f'Discounted price \\(X = {list_p} \\times {1 - disc_p/100:.2f} = {x_disc}\\); after {tax_p}% tax, \\(Y = {x_disc} \\times {1 + tax_p/100:.2f} = {y_fin}\\).'
            sa = f'السعر بعد الخصم \\(X = {x_disc}\\)، وبعد إضافة الضريبة يصبح \\(Y = {y_fin}\\).'

        item = _emit(
            tracker, start_idx + k, 'gmatdi-two-part', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Set up two independent equations or logical rules linking both unknown parts.',
                'Check variable order (X, Y) carefully so you never swap the two columns.',
                'Back-substitute your chosen pair into BOTH requirements before submitting.',
            ],
            [
                'كوّن معادلتين أو قيدين مستقلين يربطان الجزأين المجهولين معاً.',
                'تأكد من ترتيب الزوج (X, Y) حتى لا تنعكس القيمتان.',
                'عوّض الزوج المختار في كلتا العلاقتين للتحقق التام قبل التأكيد.',
            ],
            None, fig,
        )
        items.append(item)
    return items


# ══════════════════════════════════════════════════════════════════════════════
# 8. gmatdi-multi-source (160 items): MSR Dual-Tab Synthesis (>= 80 figs, 16x10)
# ══════════════════════════════════════════════════════════════════════════════

def build_di_multi_source_160(start_idx: int, ans_targets: list[int], tracker: RedundancyTracker) -> list[dict]:
    items = []
    for k in range(160):
        diff = _pick_diff(k)
        t_idx = ans_targets[k]
        sub = k % 16
        vi = k // 16
        org_en, org_ar = ORGS[(k * 9 + 7) % len(ORGS)]
        s_org = SHORT_ORGS[(k * 7 + 5) % len(SHORT_ORGS)]
        p_a, p_b = PLAN_PAIRS[(vi + 3) % len(PLAN_PAIRS)]
        fig = None
        cert = None

        if sub == 0:  # TWO_WAY_TABLE: Break-even shift after Source A discount on fixed fee
            dc = [5, 6, 7, 9][vi % 4]
            u_new = 32 + vi * 4
            f2 = 400 + vi * 60
            f1_adj = f2 + dc * u_new
            f1_raw = (f1_adj * 5) // 4
            c1 = 16 + (vi % 5)
            c2 = c1 + dc
            fig = {
                'type': 'two_way_table',
                'corner': 'Carrier',
                'rows': [p_a, p_b],
                'cols': ['Fixed Fee ($)', 'Unit Rate ($)'],
                'data': [[str(f1_raw), str(c1)], [str(f2), str(c2)]],
                'caption': f'{org_en} Dual-Source Carrier Table',
            }
            ans_s = f'\\({u_new}\\)'
            dists = distinct_int_distractors(u_new, [-8, 8, (f1_raw - f2) // dc - u_new], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {u_new}'
            sa_vars = [
                f'[Source A — Procurement Memo] Effective next month, {p_a} reduces its Fixed Fee by 20% while keeping Unit Rate unchanged.',
                f'[Source A — Rate Update] Negotiators at {org_en} secured a 20% waiver on {poss(p_a)} Fixed Fee; unit rates remain fixed.',
                f'[Source A — Policy Brief] {p_a} grants a 20% Fixed Fee discount next quarter with no change to per-unit fees.',
                f'[Source A — Contract Addendum] A 20% credit lowers {poss(p_a)} Fixed Fee while {p_b} rates and all unit prices hold steady.',
            ]
            sb_vars = [
                f'[Source B — Rate Table] The rate table lists {p_a} (\\${f1_raw} + \\${c1}/unit) and {p_b} (\\${f2} + \\${c2}/unit).',
                f'[Source B — Cost Table] Baseline pricing in the table sets {p_a} at \\${f1_raw} setup + \\${c1}/unit vs {p_b} at \\${f2} + \\${c2}/unit.',
                f'[Source B — Tariff Table] The comparison table records {p_a} fixed \\${f1_raw} (\\${c1}/unit) alongside {p_b} fixed \\${f2} (\\${c2}/unit).',
                f'[Source B — Schedule Table] Baseline costs in the table show \\${f1_raw} + \\${c1}/unit ({p_a}) and \\${f2} + \\${c2}/unit ({p_b}).',
            ]
            asks = [
                f'What is the NEW break-even quantity \\(Q\\) equating {p_a} and {p_b}?',
                f'At how many units \\(Q\\) do {p_a} and {p_b} cost the same after Source A takes effect?',
                f'Find the updated indifference volume \\(Q\\) combining both sources.',
                f'Compute the revised break-even unit count \\(Q\\).',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — مذكرة] تخفض {p_a} رسمها الثابت بنسبة ٢٠٪ مع بقاء سعر الوحدة ثابتاً.\n[المصدر ب — جدول الأسعار] يوضح الجدول لدى {org_ar} الرسوم الثابتة وسعر الوحدة لـ {p_a} و {p_b}. عند أي كمية \\(Q\\) تتعادل التكلفة الجديدة؟'
            se = f'Adjusted {p_a} fixed fee is \\(0.8({f1_raw}) = \\${f1_adj}\\); break-even \\(Q = \\frac{{{f1_adj} - {f2}}}{{{dc}}} = {u_new}\\).'
            sa = f'الرسوم الثابتة بعد خصم ٢٠٪ هي {f1_adj}، وبقسمة فرق الثابت على فرق الوحدة ({dc}) نحصل على {u_new} وحدة.'

        elif sub == 1:  # TABLE: Cross-tab SLA penalty excluding scheduled maintenance
            cap_min = 30
            pen1 = 250 + vi * 50
            pen2 = 2 * pen1
            durs = [42 + vi + (20 if vi % 4 == 2 else 0), 68 + vi, 21 + (vi % 5), 51 + vi]
            sched = ['No', 'Yes', 'No', 'No']
            if vi % 2 == 1:
                durs[1] = 33 + vi
                sched[1] = 'No'
                sched[3] = 'Yes'
            # Tier: > 60 -> pen2, > 30 and <= 60 -> pen1; waived if Scheduled == Yes
            tot_pen = 0
            for d_m, sc in zip(durs, sched):
                if sc == 'Yes':
                    continue
                if d_m > 60:
                    tot_pen += pen2
                elif d_m > cap_min:
                    tot_pen += pen1
            fig = {
                'type': 'table',
                'caption': f'{org_en} Monthly Outage Incident Table',
                'headers': ['Incident', 'Duration (min)', 'Scheduled Maint?', 'Severity'],
                'rows': [[f'Event {i + 1}', str(durs[i]), sched[i], 'Tier-1' if durs[i] > 40 else 'Minor'] for i in range(4)],
            }
            ans_s = f'\\({tot_pen}\\)'
            dists = distinct_int_distractors(tot_pen, [-pen1, pen1, pen2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {tot_pen}'
            sa_vars = [
                f'[Source A — SLA Policy] Unscheduled outages over 30 min incur \\${pen1} (or \\${pen2} if > 60 min); scheduled maintenance is exempt.',
                f'[Source A — Service Rules] Penalties apply solely to unscheduled events: \\${pen1} for 31-60 min and \\${pen2} above 60 min.',
                f'[Source A — Contract Memo] Scheduled maintenance carries zero penalty, while unscheduled outages pay \\${pen1} (>30 min) or \\${pen2} (>60 min).',
                f'[Source A — Credit Terms] SLA credits equal \\${pen1} (31-60 min) and \\${pen2} (>60 min), waived on scheduled maintenance.',
            ]
            sb_vars = [
                f'[Source B — Incident Table] The outage table logs four events with durations {durs} minutes and scheduled flags {sched}.',
                f'[Source B — Outage Log Table] Four monthly incidents appear in the table with durations {durs} and maintenance status {sched}.',
                f'[Source B — Operations Table] Recorded durations and scheduled maintenance flags in the table are {list(zip(durs, sched))}.',
                f'[Source B — Audit Table] The monitoring table summarizes four outage rows alongside durations and maintenance indicators.',
            ]
            asks = [
                'What is the total net dollar SLA penalty owed?',
                'Compute the exact payable penalty in dollars across all qualifying events.',
                'Find the net dollar SLA credit after excluding exempt maintenance.',
                'Calculate total SLA fines in dollars based on both tabs.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — سياسة الخدمة] يُفرض {pen1} دولاراً لتوقف غير مجدول بين ٣١–٦٠ دقيقة و{pen2} فوق ٦٠ دقيقة، وتُعفى الصيانة المجدولة.\n[المصدر ب — جدول الحوادث] يوضح الجدول لدى {org_ar} أربعة توقفات. ما إجمالي الغرامات المستحقة بالدولار؟'
            se = f'Filter Scheduled = No and duration > 30 min, then sum tier fines to get \\${tot_pen:,}.'
            sa = f'باستبعاد الصيانة المجدولة وتطبيق الشرائح على الأحداث غير المجدولة يكون المجموع {tot_pen:,} دولاراً.'

        elif sub == 2:  # Two-tab dual-condition rebate (no figure)
            min_q = 150 + vi * 10
            max_day = 15
            ord_q = min_q + (20 if vi % 2 == 0 else -10)
            pay_day = 10 if vi % 3 != 0 else 20
            unit_p = 15 + (vi % 5) * 2
            disc_p = 20
            eligible = (ord_q >= min_q) and (pay_day <= max_day)
            gross = ord_q * unit_p
            net_bill = gross * (100 - disc_p) // 100 if eligible else gross
            ans_s = f'\\({net_bill}\\)'
            alt_bill = gross if eligible else gross * (100 - disc_p) // 100
            dists = distinct_int_distractors(net_bill, [alt_bill - net_bill if alt_bill != net_bill else 150, -100, 200], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_bill}'
            sa_vars = [
                f'[Source A — Rebate Policy] At {org_en}, a {disc_p}% bulk credit applies ONLY if order quantity >= {min_q} AND payment settles within {max_day} days.',
                f'[Source A — Terms Sheet] Orders must reach at least {min_q} units and clear payment within {max_day} days to earn the {disc_p}% discount.',
                f'[Source A — Finance Memo] Both thresholds ({min_q}+ units AND <= {max_day} days settlement) are mandatory for the {disc_p}% rebate.',
                f'[Source A — Credit Guideline] Failing either minimum {min_q} units or {max_day}-day payment forfeits the {disc_p}% invoice reduction.',
            ]
            sb_vars = [
                f'[Source B — Order Log] Client ordered {ord_q} units at \\${unit_p}/unit and settled payment on day {pay_day}.',
                f'[Source B — Invoice Record] The invoice records {ord_q} units priced at \\${unit_p} each, paid {pay_day} days after billing.',
                f'[Source B — Ledger Tab] Recorded shipment equals {ord_q} units (\\${unit_p} list price) with cash received on day {pay_day}.',
                f'[Source B — Transaction Tab] Purchase batch contains {ord_q} units at \\${unit_p} settled in {pay_day} days.',
            ]
            asks = [
                'What is the exact net dollar invoice total?',
                'Compute the final payable amount in dollars.',
                'Determine the dollar charge owed after testing eligibility.',
                'Calculate the net bill in dollars across both tabs.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — الشروط] يمنح {org_ar} خصماً {disc_p}% فقط إذا كانت الكمية >= {min_q} والسداد خلال <= {max_day} يوماً.\n[المصدر ب — السجل] شملت الفاتورة {ord_q} وحدة بسعر {unit_p} دولاراً وسُددت في اليوم {pay_day}. ما صافي الفاتورة؟'
            se = f'Gross = \\({ord_q} \\times {unit_p} = \\${gross:,}\\). Eligibility is {eligible} -> net bill = \\${net_bill:,}.'
            sa = f'المبلغ الإجمالي {gross:,}، وبالتحقق من الشرطين معاً يكون صافي الفاتورة {net_bill:,} دولاراً.'

        elif sub == 3:  # BARS: Directive target gap vs bar chart actuals
            b_lbls, x_lbl, y_lbl, chart_t = BAR_PERIODS[(vi + 3) % len(BAR_PERIODS)]
            min_q_t = 35 + vi * 2
            sum_t = 180 + vi * 8
            b_vals = [min_q_t - 4, min_q_t + 6, min_q_t + 9, min_q_t + 5]
            tot_act = sum(b_vals)
            gap_sum = sum_t - tot_act
            ans_s = f'\\({gap_sum}\\)'
            dists = distinct_int_distractors(gap_sum, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {gap_sum}'
            fig = {
                'type': 'bars',
                'title': f'{s_org} MSR {chart_t} ({b_vals[0]}-{b_vals[3]})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'bars': [{'label': b_lbls[i], 'value': b_vals[i]} for i in range(4)],
            }
            sa_vars = [
                f'[Source A — Executive Directive] {org_en} mandates a four-period cumulative target of {sum_t} units (and floor {min_q_t}/period).',
                f'[Source A — Operations Target] Four-bar cumulative quota equals {sum_t} units with each period benchmarked at {min_q_t}.',
                f'[Source A — Board Memo] Combined volume across all four intervals must reach {sum_t} units.',
                f'[Source A — Quota Policy] Senior planners enforce an aggregate horizon goal of {sum_t} units.',
                f'[Source A — Capacity Brief] Regional throughput is budgeted to achieve {sum_t} total units (at least {min_q_t} per slot).',
                f'[Source A — Budget Allocation] Quarterly planning calls for {sum_t} shipped units overall, averaging above {min_q_t} each window.',
                f'[Source A — Dispatch Charter] Target cumulative output across the 4 plotted segments stands at {sum_t} units.',
            ]
            sb_vars = [
                f'[Source B — Bar Chart] Actual outputs across {b_lbls} read {b_vals}.',
                f'[Source B — Performance Chart] Plotted bars report {b_vals} over the four {x_lbl.lower()}s.',
                f'[Source B — Dispatch Graph] Vertical series displays segment quantities {b_vals}.',
                f'[Source B — Volume Bars] Recorded columns measure {b_vals[0]}, {b_vals[1]}, {b_vals[2]}, and {b_vals[3]}.',
                f'[Source B — Telemetry Plot] Reported {y_lbl.lower()} figures equal {b_vals[0]}, {b_vals[1]}, {b_vals[2]}, and {b_vals[3]}.',
                f'[Source B — Operational Log] Observed outputs across the four periods reached {b_vals[0]} + {b_vals[1]} + {b_vals[2]} + {b_vals[3]}.',
            ]
            asks = [
                f'By how many units does actual total output fall short of the {sum_t}-unit target?',
                f'Compute the exact cumulative shortfall below {sum_t}.',
                f'How many additional units were needed to hit {sum_t}?',
                f'Find the deficit separating realized total from {sum_t}.',
                f'Determine how far combined realized output trails the {sum_t}-unit mandate.',
                f'What unmet volume gap separates the four-period sum from {sum_t}?',
                f'Calculate the remaining unit deficiency required to fulfill the {sum_t}-unit benchmark.',
            ]
            qe = f'{sa_vars[vi % 7]}\n{sb_vars[(vi + vi // 7) % 6]}\n{asks[(vi * 3 + vi // 6) % 7]}'
            qa = f'[المصدر أ — التوجيه] يحدد {org_ar} هدفاً إجمالياً قدره {sum_t} وحدة عبر الفترات الأربع.\n[المصدر ب — المخطط البياني] تسجل الأعمدة {b_vals}. ما مقدار العجز عن الهدف الإجمالي؟'
            se = f'Sum of bars = \\({tot_act}\\); shortfall below {sum_t} = \\({sum_t} - {tot_act} = {gap_sum}\\).'
            sa = f'مجموع الأعمدة {tot_act}، والعجز عن الهدف {sum_t} يساوي {gap_sum}.'

        elif sub == 4:  # TABLE: Disallowed travel expense above per-unit cap
            cap_u = 120 + vi * 10
            trips = [4, 6, 5, 3]
            spends = [cap_u * 4 + 60, cap_u * 6 - 40, cap_u * 5 + 110, cap_u * 3 - 20]
            # Excess only when spend > trips * cap_u!
            disallowed = 60 + 110
            fig = {
                'type': 'table',
                'caption': f'{org_en} Travel Expense Audit Table',
                'headers': ['Team', 'Trips', 'Actual Spend ($)', 'Status'],
                'rows': [
                    ['Audit', str(trips[0]), str(spends[0]), 'Filed'],
                    ['Sales', str(trips[1]), str(spends[1]), 'Filed'],
                    ['Tech', str(trips[2]), str(spends[2]), 'Filed'],
                    ['Ops', str(trips[3]), str(spends[3]), 'Filed'],
                ],
            }
            ans_s = f'\\({disallowed}\\)'
            dists = distinct_int_distractors(disallowed, [-50, 50, 100], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {disallowed}'
            sa_vars = [
                f'[Source A — Finance Policy] Travel reimbursement caps each trip at \\${cap_u}; excess spend above (Trips * \\${cap_u}) per team is disallowed.',
                f'[Source A — Expense Rules] Maximum allowable allowance equals \\${cap_u} per trip evaluated per team (unused caps do not transfer).',
                f'[Source A — Audit Guideline] Any team spend exceeding \\${cap_u} per trip is flagged as disallowed excess without cross-team netting.',
                f'[Source A — Reimbursement Memo] Teams are audited individually at a strict \\${cap_u}/trip ceiling.',
            ]
            sb_vars = [
                f'[Source B — Expense Table] The expense table lists Trips {trips} and Actual Spend {spends} across four teams.',
                f'[Source B — Ledger Table] Four teams appear in the table with trip counts {trips} and spend {spends}.',
                f'[Source B — Claim Table] Actual spends in the table compare against trip counts across Audit, Sales, Tech, and Ops.',
                f'[Source B — Finance Table] Recorded team trips and dollars spent appear in the expense table.',
            ]
            asks = [
                'What is the total disallowed excess spend in dollars across all four teams?',
                'Compute combined excess spend exceeding the per-team cap.',
                'Find total disallowed dollars across teams violating the trip ceiling.',
                'Sum all individual team excesses above \\${cap_u}/trip.',
            ]
            asks[3] = f'Sum all individual team excesses above \\${cap_u}/trip.'
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — السياسة المالية] الحد الأقصى للسفر {cap_u} دولاراً للرحلة لكل فريق دون ترحيل الفائض.\n[المصدر ب — جدول المصروفات] يوضح الجدول لدى {org_ar} الرحلات والإنفاق الفعلي للفرق الأربعة. ما إجمالي المصروفات المرفوضة بالدولار؟'
            se = f'Audit excess = \\${spends[0] - trips[0]*cap_u} (60); Sales = \\$0; Tech = \\${spends[2] - trips[2]*cap_u} (110); Ops = \\$0. Total = \\${disallowed}.'
            sa = f'تجاوز فريق التدقيق بمقدار ٦٠ وفريق التقنية بمقدار ١١٠، فيكون إجمالي المرفوض {disallowed} دولاراً.'

        elif sub == 5:  # SCATTER: Engineering tolerance |y - y_hat| > tol
            x_lbl, y_lbl, scat_t = SCATTER_METRICS[(vi + 1) % len(SCATTER_METRICS)]
            m_s = 3 + (vi % 3)
            b_s = 10 + vi * 2
            tol = 4
            pts_sc = [
                {'x': 4 + vi, 'y': (4 + vi) * m_s + b_s + 2},
                {'x': 8 + vi, 'y': (8 + vi) * m_s + b_s - 6},  # > tol
                {'x': 12 + vi, 'y': (12 + vi) * m_s + b_s + 5},  # > tol
                {'x': 16 + vi, 'y': (16 + vi) * m_s + b_s - 3},
                {'x': 20 + vi, 'y': (20 + vi) * m_s + b_s + (7 if vi % 2 == 0 else 1)},
            ]
            cnt_trig = 3 if vi % 2 == 0 else 2
            ans_s = f'\\({cnt_trig}\\)'
            dists = distinct_int_distractors(cnt_trig, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {cnt_trig}'
            fig = {
                'type': 'scatter',
                'title': f'{s_org} Calibration ({m_s}x+{b_s})',
                'xlabel': x_lbl,
                'ylabel': y_lbl,
                'points': pts_sc,
                'line': {'m': m_s, 'b': b_s, 'color': 'var(--fig-amber)', 'label': f'Spec {m_s}x+{b_s}'},
            }
            sa_vars = [
                f'[Source A — Engineering Spec] Expected performance follows \\(\\hat{{y}} = {m_s}x + {b_s}\\); trials with \\(|y - \\hat{{y}}| \\gt {tol}\\) require recalibration.',
                f'[Source A — QA Standard] Any point deviating vertically by more than {tol} units from \\(\\hat{{y}} = {m_s}x + {b_s}\\) triggers recalibration.',
                f'[Source A — Tolerance Memo] Baseline formula \\(\\hat{{y}} = {m_s}x + {b_s}\\) sets strict error tolerance \\(|y - \\hat{{y}}| \\le {tol}\\).',
                f'[Source A — Calibration Rule] Observations outside \\(\\pm {tol}\\) around \\(\\hat{{y}} = {m_s}x + {b_s}\\) fail QA tolerance.',
            ]
            sb_vars = [
                f'[Source B — Scatter Plot] Five trial readings are plotted at {[(p["x"], p["y"]) for p in pts_sc]}.',
                f'[Source B — Telemetry Plot] The scatter diagram graphs five observed points against the fitted line.',
                f'[Source B — Trial Graph] Plotted coordinates {[(p["x"], p["y"]) for p in pts_sc]} appear alongside the spec line.',
                f'[Source B — Measurement Scatter] Five empirical coordinates sit on the {scat_t.lower()} scatter plot.',
            ]
            asks = [
                'How many plotted trials trigger recalibration?',
                'Count the number of observations failing the tolerance rule.',
                'How many points deviate by strictly more than 4 units?',
                'Find the exact count of out-of-tolerance points.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — المواصفات] الخط المعياري \\(\\hat{{y}} = {m_s}x + {b_s}\\) ويتطلب الانحراف المطلق الأكبر من {tol} إعادة معايرة.\n[المصدر ب — مخطط الانتشار] يوضح المخطط ٥ نقاط لدى {org_ar}. كم نقطة تتطلب إعادة المعايرة؟'
            se = f'Evaluate \\(|y - ({m_s}x + {b_s})|\\) for each point: {cnt_trig} points exceed {tol}.'
            sa = f'بحساب الفرق العمودي عن الخط المعياري عند كل نقطة نجد أن {cnt_trig} نقاط تتجاوز {tol}.'

        elif sub == 6:  # Qualitative Cross-Source Discrepancy Resolution (no figure)
            g_n = 14 + vi * 2
            g_s = 19 + vi * 2
            c_n = 4 + (vi % 3)
            c_s = 8 + (vi % 3)
            ans_e = 'Region North had lower churn, whereas Region South achieved higher unit growth'
            ans_a = 'حققت المنطقة الشمالية معدلاً أقل للفقد، بينما حققت الجنوبية نمواً أعلى في الوحدات'
            d_list = [
                ('Region North outperformed Region South in both unit growth and churn reduction', 'تفوقت المنطقة الشمالية على الجنوبية في النمو وخفض الفقد معاً'),
                ('Region South experienced strictly lower churn than Region North', 'سجلت المنطقة الجنوبية فقداً أقل من الشمالية'),
                ('Both regions recorded identical unit growth and identical churn rates', 'تطابقت المنطقتان في النمو ومعدل الفقد'),
            ]
            ch, cha = place_choices(ans_e, ans_a, d_list, t_idx)
            sa_vars = [
                f'[Source A — Marketing Press Release] "Last quarter, Region North led {org_en} across all core KPIs, while churn stayed minimal company-wide."',
                f'[Source A — Executive Summary] "Strong execution propelled Region North to top overall performance with uniformly low attrition."',
                f'[Source A — Regional Briefing] "Management praised Region North as the unmatched leader in both expansion and retention."',
                f'[Source A — Newsletter] "Region North outpaced every peer division across growth and customer stability."',
            ]
            sb_vars = [
                f'[Source B — Internal Audit] Verified metrics show Region North ({g_n}% unit growth, {c_n}% churn) vs Region South ({g_s}% unit growth, {c_s}% churn).',
                f'[Source B — Audit Ledger] Audited records log {g_n}% growth and {c_n}% churn for North against {g_s}% growth and {c_s}% churn for South.',
                f'[Source B — Compliance Data] Actual KPIs stand at North: +{g_n}% units / {c_n}% churn; South: +{g_s}% units / {c_s}% churn.',
                f'[Source B — Verified Stats] Hard data confirm North ({g_n}% growth, {c_n}% churn) and South ({g_s}% growth, {c_s}% churn).',
            ]
            asks = [
                'Which conclusion accurately reconciles Source A against Source B?',
                'Which statement is strictly true according to the audited data?',
                'Which summary accurately separates fact from Source A spin?',
                'Select the accurate comparison supported by Source B.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — بيان صحفي] أشاد {org_ar} بتصدر المنطقة الشمالية في كل المؤشرات.\n[المصدر ب — التدقيق الداخلي] سجلت الشمالية نمواً {g_n}% وفقداً {c_n}% مقابل نمو {g_s}% وفقد {c_s}% للجنوبية. أي استنتاج دقيق؟'
            se = f'Source B contradicts North leading growth ({g_s}% > {g_n}%), while confirming North led retention ({c_n}% < {c_s}%).'
            sa = f'تظهر بيانات التدقيق أن الجنوبية أعلى نمواً ({g_s}% مقابل {g_n}%) بينما الشمالية أقل فقداً ({c_n}% مقابل {c_s}%).'

        elif sub == 7:  # TWO_WAY_TABLE: Import tariff on Region B only -> total profit
            duty_p = 10 + (vi % 3) * 5
            c_a, p_a_u, q_a = 40, 70 + vi * 2, 10
            c_b, p_b_u, q_b = 60, 95 + vi * 2, 10
            landed_b = c_b * (100 + duty_p) // 100
            prof_tot = q_a * (p_a_u - c_a) + q_b * (p_b_u - landed_b)
            fig = {
                'type': 'two_way_table',
                'corner': 'Origin',
                'rows': ['Domestic Zone', 'Imported Zone'],
                'cols': ['Base Cost ($)', 'Sell Price ($)', 'Units'],
                'data': [[str(c_a), str(p_a_u), str(q_a)], [str(c_b), str(p_b_u), str(q_b)]],
                'caption': f'{org_en} Tariff & Margin Table',
            }
            ans_s = f'\\({prof_tot}\\)'
            dists = distinct_int_distractors(prof_tot, [c_b * duty_p * q_b // 100, -50, 80], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {prof_tot}'
            sa_vars = [
                f'[Source A — Customs Bulletin] A {duty_p}% import duty applies exclusively to Base Cost of Imported Zone units (Domestic Zone is exempt).',
                f'[Source A — Trade Notice] Imported Zone shipments incur a {duty_p}% customs surcharge on Base Cost; Domestic goods pay zero duty.',
                f'[Source A — Tariff Memo] Add {duty_p}% to Base Cost for Imported Zone items only before calculating net unit margin.',
                f'[Source A — Import Rule] Customs levies {duty_p}% on Imported Zone Base Cost while exempting Domestic Zone supply.',
            ]
            sb_vars = [
                f'[Source B — Margin Table] The cost table lists Domestic ({c_a} cost, {p_a_u} sell, {q_a} units) and Imported ({c_b} cost, {p_b_u} sell, {q_b} units).',
                f'[Source B — Trade Table] Baseline prices and volumes appear in the trade table across Domestic and Imported origins.',
                f'[Source B — Unit Table] The two-way table tracks unit costs, retail prices, and quantities for both origins.',
                f'[Source B — Ledger Table] Pre-tariff costs and selling prices are tabulated across 10 Domestic and 10 Imported units.',
            ]
            asks = [
                'What is total post-tariff net profit in dollars?',
                'Compute combined dollar profit across both zones after customs duty.',
                'Find total net profit ($) combining the bulletin and the table.',
                'Calculate aggregate post-tariff dollar earnings.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — نشرة جمركية] تُفرض تعرفة {duty_p}% على التكلفة الأساسية للواردات فقط دون المحلي.\n[المصدر ب — جدول التكلفة والبيع] يوضح الجدول لدى {org_ar} التكاليف والأسعار والكميات. ما إجمالي صافي الربح بعد التعرفة بالدولار؟'
            se = f'Imported landed cost = \\({c_b}({1 + duty_p/100:.2f}) = \\${landed_b}\\); total profit = \\({q_a}({p_a_u - c_a}) + {q_b}({p_b_u - landed_b}) = \\${prof_tot}\\).'
            sa = f'تكلفة الوحدة المستوردة بعد التعرفة {landed_b} دولاراً، وبجمع ربح المنطقتين ينتج {prof_tot} دولاراً.'

        elif sub == 8:  # TABLE: Clinical cohort eligibility sum
            age_min = 40 + (vi % 3) * 5
            bio_max = 120 + (vi % 4) * 10
            cohorts = ['Group I', 'Group II', 'Group III', 'Group IV', 'Group V']
            cnts = [25 + vi * 2, 30 + vi * 2, 20 + vi * 2, 35 + vi * 2, 15 + vi * 2]
            ages = [age_min + 4, age_min - 3, age_min + 7, age_min + 2, age_min + 8]
            bios = [bio_max - 10, bio_max - 15, bio_max + 12, bio_max - 5, bio_max - 20]
            elig = sum(cnts[i] for i in range(5) if ages[i] >= age_min and bios[i] <= bio_max)
            fig = {
                'type': 'table',
                'caption': f'{org_en} Clinical Screening Cohort Table',
                'headers': ['Cohort', 'Subjects', 'Min Age (yr)', 'Max Biomarker'],
                'rows': [[cohorts[i], str(cnts[i]), str(ages[i]), str(bios[i])] for i in range(5)],
            }
            ans_s = f'\\({elig}\\)'
            dists = distinct_int_distractors(elig, [-20, 20, 35], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {elig}'
            sa_vars = [
                f'[Source A — Trial Protocol] Eligible cohorts must meet BOTH Min Age >= {age_min} yr AND Max Biomarker <= {bio_max}.',
                f'[Source A — Inclusion Rules] Study admission requires every subject in a cohort to be at least {age_min} years old with biomarker at most {bio_max}.',
                f'[Source A — Medical Memo] Exclude any cohort whose Min Age falls below {age_min} or whose Max Biomarker exceeds {bio_max}.',
                f'[Source A — Screening Policy] Dual eligibility rule enforces Min Age >= {age_min} and Max Biomarker <= {bio_max}.',
            ]
            sb_vars = [
                f'[Source B — Cohort Table] Five candidate groups appear in the table with counts {cnts}, ages {ages}, and biomarkers {bios}.',
                f'[Source B — Screening Table] Cohort counts, minimum ages, and peak biomarker values are tabulated across Group I-V.',
                f'[Source B — Patient Table] The screening table details candidate cohort metrics across all five groups.',
                f'[Source B — Study Table] Demographic and biomarker data for five cohorts are summarized in the table.',
            ]
            asks = [
                'How many total subjects across qualifying cohorts are eligible?',
                'Sum the subject counts of every cohort passing both protocol rules.',
                'Find total eligible participants from the table.',
                'Compute combined eligible enrollment across all qualifying groups.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — البروتوكول] تشترط الأهلية ألا يقل العمر الأدنى عن {age_min} وألا يتجاوز المؤشر الحيوي {bio_max}.\n[المصدر ب — جدول المجموعات] يوضح الجدول لدى {org_ar} بيانات خمس مجموعات. ما إجمالي المشاركين المؤهلين؟'
            se = f'Groups I ({cnts[0]}), IV ({cnts[3]}), and V ({cnts[4]}) pass both criteria; sum = {elig}.'
            sa = f'المجموعات الأولى والرابعة والخامسة تحقق الشرطين معاً بإجمالي {elig} مشاركاً.'

        elif sub == 9:  # BARS: Plant line upgrade (+p%) & maintenance (-q%) -> new total output
            b1, b2, b3, b4 = 40 + vi * 5, 60 + vi * 5, 50 + vi * 5, 70 + vi * 5
            # Ensure b1 divisible by 10 and b2 divisible by 10 -> always true! (40+5*vi: adjust step 10!)
            b1, b2, b3, b4 = 40 + vi * 10, 60 + vi * 10, 50 + vi * 10, 70 + vi * 10
            p_up = 20
            q_dn = 10
            new_tot = b1 * (100 - q_dn) // 100 + b2 * (100 + p_up) // 100 + b3 + b4
            ans_s = f'\\({new_tot}\\)'
            dists = distinct_int_distractors(new_tot, [-10, 10, 20], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {new_tot}'
            fig = {
                'type': 'bars',
                'title': f'{s_org} Line Capacity ({b1}-{b4})',
                'xlabel': 'Production Line',
                'ylabel': 'Units / Shift',
                'bars': [
                    {'label': 'Line 1', 'value': b1},
                    {'label': 'Line 2', 'value': b2, 'highlight': True},
                    {'label': 'Line 3', 'value': b3},
                    {'label': 'Line 4', 'value': b4},
                ],
            }
            sa_vars = [
                f'[Source A — Operations Email] During upgrades, Line 1 drops {q_dn}% while Line 2 rises {p_up}%; Lines 3 and 4 hold constant.',
                f'[Source A — Plant Memo] Expect a {q_dn}% dip on Line 1 alongside a {p_up}% boost on Line 2, with Lines 3 and 4 unchanged.',
                f'[Source A — Shift Directive] Line 1 runs at -{q_dn}% and Line 2 runs at +{p_up}% while Lines 3-4 keep baseline pace.',
                f'[Source A — Engineering Update] Temporary schedules reduce Line 1 by {q_dn}% and expand Line 2 by {p_up}%.',
            ]
            sb_vars = [
                f'[Source B — Output Bar Chart] Baseline outputs plot as Line 1 ({b1}), Line 2 ({b2}), Line 3 ({b3}), and Line 4 ({b4}).',
                f'[Source B — Capacity Chart] The bar chart reports baseline capacities {b1}, {b2}, {b3}, and {b4} across the four lines.',
                f'[Source B — Facility Bars] Pre-upgrade shift outputs appear on the chart as {b1}, {b2}, {b3}, and {b4}.',
                f'[Source B — Line Graph] Baseline bar heights read {b1}, {b2}, {b3}, and {b4} units/shift.',
            ]
            asks = [
                'What is the new combined shift output across all four lines?',
                'Compute total updated production across Lines 1 through 4.',
                'Find the revised four-line total units per shift.',
                'Calculate total adjusted output combining both tabs.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — بريد العمليات] ينخفض الخط الأول {q_dn}% ويرتفع الثاني {p_up}% مع ثبات الثالث والرابع.\n[المصدر ب — المخطط البياني] يوضح المخطط الإنتاج الأساسي للخطوط الأربعة ({b1}، {b2}، {b3}، {b4}) لدى {org_ar}. ما الإجمالي الجديد؟'
            se = f'Line 1 becomes {b1*(100-q_dn)//100}, Line 2 becomes {b2*(100+p_up)//100}; total = {new_tot}.'
            sa = f'يصبح الخط الأول {b1*(100-q_dn)//100} والثاني {b2*(100+p_up)//100}، فيبلغ المجموع {new_tot}.'

        elif sub == 10:  # Cloud tiered billing + annual prepay discount on base fee only (no figure)
            base_f = 500 + vi * 50
            g_lim = 20 + vi * 2
            rate_ex = 15 + (vi % 4) * 5
            g_used = g_lim + 8 + (vi % 5) * 2
            disc_base = 20
            net_bill = base_f * (100 - disc_base) // 100 + (g_used - g_lim) * rate_ex
            ans_s = f'\\({net_bill}\\)'
            full_disc = (base_f + (g_used - g_lim) * rate_ex) * (100 - disc_base) // 100
            dists = distinct_int_distractors(net_bill, [full_disc - net_bill if full_disc != net_bill else -80, 100, -50], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_bill}'
            sa_vars = [
                f'[Source A — Cloud Pricing] Base plan is \\${base_f}/mo up to {g_lim} TB plus \\${rate_ex}/TB excess; annual prepay discounts the Base plan ONLY by {disc_base}%.',
                f'[Source A — Billing Terms] Annual prepay cuts the \\${base_f} base retainer by {disc_base}%, while overage above {g_lim} TB bills full \\${rate_ex}/TB.',
                f'[Source A — Contract Note] Base tier (\\${base_f} for {g_lim} TB) gets {disc_base}% off on annual prepay; excess TB at \\${rate_ex}/TB is never discounted.',
                f'[Source A — Tariff Brief] {disc_base}% annual prepay credit reduces only the \\${base_f} base fee; {rate_ex}/TB overage beyond {g_lim} TB stays full price.',
            ]
            sb_vars = [
                f'[Source B — Usage Log] Under annual prepay, {org_en} consumed {g_used} TB during the billing period.',
                f'[Source B — Telemetry Tab] Monthly metered usage on an annual-prepay account totaled {g_used} TB.',
                f'[Source B — Account Summary] Enrolled in annual prepay, the account recorded {g_used} TB of storage.',
                f'[Source B — Metered Log] Total consumption on the annual-prepay plan reached {g_used} TB.',
            ]
            asks = [
                'What is the exact net dollar charge for the period?',
                'Compute the final bill in dollars applying the base-only credit.',
                'Find total payable dollars across both sources.',
                'Calculate the net invoice amount in dollars.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — التسعير] الباقة الأساسية {base_f} دولاراً حتى {g_lim} تيرابايت و{rate_ex} دولاراً للتيرابايت الإضافي، مع خصم {disc_base}% على الباقة الأساسية فقط.\n[المصدر ب — الاستهلاك] استهلك {org_ar} مقدار {g_used} تيرابايت. ما الفاتورة الصافية بالدولار؟'
            se = f'Discounted base = \\${base_f*(100-disc_base)//100}; overage = \\({g_used - g_lim} \\times {rate_ex} = \\${(g_used - g_lim)*rate_ex}\\); total = \\${net_bill}.'
            sa = f'الرسوم الأساسية بعد خصم ٢٠٪ تساوي {base_f*(100-disc_base)//100} مضافاً إليها رسوم الزيادة ليصبح المجموع {net_bill} دولاراً.'

        elif sub == 11:  # TABLE: HR Bonus eligibility synthesis across 4 divisions
            g_min = 12
            r_min = 88
            bonus = 200 + vi * 50
            divs_n = ['North', 'South', 'East', 'West']
            staff = [10 + vi, 15 + vi, 20 + vi, 12 + vi]
            grs = [15, 10, 14, 18]
            rets = [90, 92, 85, 91]
            if vi % 2 == 1:
                grs[2] = 16
                rets[2] = 89
            elig_staff = sum(staff[i] for i in range(4) if grs[i] >= g_min and rets[i] >= r_min)
            tot_bonus = elig_staff * bonus
            fig = {
                'type': 'table',
                'caption': f'{org_en} Division Bonus Eligibility Table',
                'headers': ['Division', 'Staff', 'Growth (%)', 'Retention (%)'],
                'rows': [[divs_n[i], str(staff[i]), str(grs[i]), str(rets[i])] for i in range(4)],
            }
            ans_s = f'\\({tot_bonus}\\)'
            dists = distinct_int_distractors(tot_bonus, [-bonus * 5, bonus * 5, bonus * 10], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {tot_bonus}'
            sa_vars = [
                f'[Source A — HR Policy] Every employee in a division achieving Growth >= {g_min}% AND Retention >= {r_min}% receives a \\${bonus} bonus.',
                f'[Source A — Compensation Memo] Divisions meeting both {g_min}%+ growth and {r_min}%+ retention award \\${bonus} per staff member.',
                f'[Source A — Bonus Rules] Dual threshold (Growth >= {g_min}% and Retention >= {r_min}%) unlocks a \\${bonus}/person payout.',
                f'[Source A — Incentive Brief] Staff earn \\${bonus} each only if their division hits >= {g_min}% growth and >= {r_min}% retention.',
            ]
            sb_vars = [
                f'[Source B — Division Table] The performance table lists Staff {staff}, Growth {grs}%, and Retention {rets}% across four divisions.',
                f'[Source B — HR Table] Headcounts, growth rates, and retention scores appear across North, South, East, and West in the table.',
                f'[Source B — Metrics Table] Four divisions report headcount, growth %, and retention % in the evaluation table.',
                f'[Source B — KPI Table] Divisional staff sizes and dual KPI scores are tabulated across all four regions.',
            ]
            asks = [
                'What is the total dollar bonus payout across eligible divisions?',
                'Compute combined bonus dollars awarded under both tabs.',
                'Find total HR bonus disbursement in dollars.',
                'Calculate aggregate dollar payout to qualifying staff.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — سياسة الحوافز] يُمنح {bonus} دولاراً لكل موظف في أي قسم يحقق نمواً >= {g_min}% واستبقاءً >= {r_min}%.\n[المصدر ب — جدول الأقسام] يوضح الجدول لدى {org_ar} بيانات أربعة أقسام. ما إجمالي الحوافز المستحقة بالدولار؟'
            se = f'Eligible staff total {elig_staff}; payout = \\({elig_staff} \\times {bonus} = \\${tot_bonus:,}\\).'
            sa = f'عدد الموظفين المؤهلين {elig_staff}، وبضربه في {bonus} يكون الإجمالي {tot_bonus:,} دولاراً.'

        elif sub == 12:  # SCATTER: Revenue target gap at highest price point
            p_hi = 60 + vi * 5
            q_hi = 40 + (vi % 4) * 5
            rev_obs = p_hi * q_hi
            gap_r = 350 + vi * 50
            r_tgt = rev_obs + gap_r
            ans_s = f'\\({gap_r}\\)'
            dists = distinct_int_distractors(gap_r, [-200, 200, 400], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {gap_r}'
            pts_el = [
                {'x': 25 + vi * 2, 'y': 95 - vi},
                {'x': 35 + vi * 2, 'y': 78 - vi},
                {'x': 45 + vi * 2, 'y': 62 - vi},
                {'x': 52 + vi * 2, 'y': 50 - vi},
                {'x': p_hi, 'y': q_hi},
            ]
            fig = {
                'type': 'scatter',
                'title': f'{s_org} Demand Scatter (Max P={p_hi})',
                'xlabel': 'Unit Price ($)',
                'ylabel': 'Units Sold',
                'points': pts_el,
            }
            sa_vars = [
                f'[Source A — Pricing Memo] {org_en} sets a target product-line revenue of \\${r_tgt:,} and tests its highest observed price tier.',
                f'[Source A — Revenue Target] Finance benchmarks every observed price-volume pair against a \\${r_tgt:,} revenue goal.',
                f'[Source A — Strategy Brief] At the highest price point plotted, actual revenue (Price * Units) is compared to \\${r_tgt:,}.',
                f'[Source A — Target Notice] Management evaluates the revenue shortfall below \\${r_tgt:,} at the maximum plotted price.',
            ]
            sb_vars = [
                f'[Source B — Demand Scatter Plot] Five observed (Price, Units) points plot at {[(p["x"], p["y"]) for p in pts_el]}.',
                f'[Source B — Price-Volume Plot] The scatter diagram shows highest price \\${p_hi} achieving {q_hi} units sold.',
                f'[Source B — Elasticity Scatter] Five price-demand coordinates appear on the scatter plot with rightmost point \\(({p_hi}, {q_hi})\\).',
                f'[Source B — Market Scatter] Plotted observations track Units Sold across prices up to \\${p_hi} ({q_hi} units).',
            ]
            asks = [
                f'By how many dollars does actual revenue at price \\${p_hi} fall below \\${r_tgt:,}?',
                f'Compute the revenue shortfall (\\${r_tgt:,} minus Price*Units) at the highest price point.',
                f'Find the exact dollar gap below \\${r_tgt:,} for the \\${p_hi} point.',
                f'Calculate target revenue minus realized revenue at \\$({p_hi}, {q_hi})\\).',
            ]
            asks[3] = f'Calculate target revenue minus realized revenue at \\(({p_hi}, {q_hi})\\).'
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — المذكرة] يستهدف {org_ar} إيراداً قدره {r_tgt:,} دولاراً.\n[المصدر ب — مخطط الانتشار] أعلى سعر مسجل هو {p_hi} دولاراً بكمية {q_hi} وحدة. ما مقدار العجز عن الإيراد المستهدف بالدولار؟'
            se = f'Actual revenue at \\${p_hi} = \\({p_hi} \\times {q_hi} = \\${rev_obs:,}\\); shortfall below \\${r_tgt:,} = \\${gap_r:,}.'
            sa = f'الإيراد الفعلي {rev_obs:,}، والعجز عن الهدف {r_tgt:,} يساوي {gap_r:,} دولاراً.'

        elif sub == 13:  # TWO_WAY_TABLE: Break-even shift after variable cost drop + fixed tooling fee
            p_sell = 50 + vi * 5
            v_old = 30 + vi * 2
            m_old = p_sell - v_old
            dv = 5
            m_new = m_old + dv
            # Make both m_old and m_new clean divisors of F_old and F_new!
            q_old = 20 + vi * 2
            f_old = m_old * q_old
            q_new = q_old + 5 + (vi % 4)
            f_new = m_new * q_new
            df = f_new - f_old
            dq_shift = q_new - q_old
            fig = {
                'type': 'two_way_table',
                'corner': 'Cost Line',
                'rows': ['Current Spec'],
                'cols': ['Price ($/unit)', 'Var Cost ($/unit)', 'Fixed Cost ($)'],
                'data': [[str(p_sell), str(v_old), str(f_old)]],
                'caption': f'{org_en} Break-Even Baseline Table',
            }
            ans_s = f'\\({dq_shift}\\)'
            dists = distinct_int_distractors(dq_shift, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {dq_shift}'
            sa_vars = [
                f'[Source A — Tooling Memo] A \\${df:,} tooling upgrade trims Variable Cost by \\${dv}/unit while keeping Price fixed.',
                f'[Source A — Production Update] Spending \\${df:,} extra on fixed tooling lowers variable unit cost by \\${dv}.',
                f'[Source A — Engineering Memo] Adding \\${df:,} to Fixed Cost reduces Variable Cost by \\${dv}/unit at identical selling price.',
                f'[Source A — Cost Revision] New tooling adds \\${df:,} fixed overhead and cuts variable spend by \\${dv}/unit.',
            ]
            sb_vars = [
                f'[Source B — Cost Table] The baseline table lists Selling Price \\${p_sell}, Variable Cost \\${v_old}/unit, and Fixed Cost \\${f_old:,}.',
                f'[Source B — Baseline Table] Current figures in the cost table stand at \\${p_sell} price, \\${v_old} variable, and \\${f_old:,} fixed.',
                f'[Source B — Unit Table] The two-way table summarizes baseline price \\${p_sell}, variable \\${v_old}, and fixed \\${f_old:,}.',
                f'[Source B — Schedule Table] Baseline break-even metrics appear in the cost table.',
            ]
            asks = [
                'By how many units does the break-even volume increase (New minus Old)?',
                'Compute the net change in break-even units from baseline to upgraded tooling.',
                'Find how many more units are needed to break even after the shift.',
                'Calculate New break-even quantity minus Old break-even quantity.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — مذكرة] إضافة تكلفة ثابتة {df:,} دولاراً تخفض التكلفة المتغيرة بمقدار {dv} دولارات للوحدة.\n[المصدر ب — جدول التكلفة] يوضح الجدول لدى {org_ar} السعر والتكلفة المتغيرة والثابتة الحالية. بكم وحدة تزيد نقطة التعادل الجديدة عن القديمة؟'
            se = f'Old break-even = \\({f_old}/{m_old} = {q_old}\\); New break-even = \\({f_new}/{m_new} = {q_new}\\); increase = {dq_shift} units.'
            sa = f'نقطة التعادل القديمة {q_old} والجديدة {q_new}، فالزيادة تساوي {dq_shift} وحدة.'

        elif sub == 14:  # Compliance fine timeline + exemption check (no figure)
            d_max = 14
            fine_day = 150 + vi * 50
            days_taken = d_max + 4 + (vi % 5)
            exempt = (vi % 4 == 3)
            late_days = days_taken - d_max
            net_fine = 0 if exempt else late_days * fine_day
            if net_fine == 0:
                # keep allow_neg=False with positive options -> actually if exempt=True, 0 is fine, use explicit dists!
                ans_s = '\\(0\\)'
                dists = [(f'\\({late_days * fine_day}\\)', f'\\({late_days * fine_day}\\)'), (f'\\({fine_day}\\)', f'\\({fine_day}\\)'), (f'\\({(late_days + 1) * fine_day}\\)', f'\\({(late_days + 1) * fine_day}\\)')]
            else:
                ans_s = f'\\({net_fine}\\)'
                dists = distinct_int_distractors(net_fine, [-fine_day, fine_day, days_taken * fine_day - net_fine], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {net_fine}'
            ex_txt = 'approved for a full regulatory waiver' if exempt else 'not granted any waiver'
            ex_ar = 'حصل على إعفاء تنظيمي كامل' if exempt else 'لم يحصل على أي إعفاء'
            sa_vars = [
                f'[Source A — Compliance Notice] Filings resolved past {d_max} days incur \\${fine_day}/day late fee for each excess day unless an approved waiver applies.',
                f'[Source A — Regulatory Rule] Absent a formal waiver, remediation exceeding {d_max} days bills \\${fine_day} per overdue day.',
                f'[Source A — Penalty Policy] Each day beyond the {d_max}-day grace window costs \\${fine_day}, waived only with official exemption.',
                f'[Source A — Legal Brief] Overdue remediation beyond {d_max} days triggers \\${fine_day}/day fines unless formally waived.',
            ]
            sb_vars = [
                f'[Source B — Remediation Log] {org_en} completed remediation in {days_taken} days and was {ex_txt}.',
                f'[Source B — Filing Record] Completion occurred on day {days_taken}, and the record shows the filing was {ex_txt}.',
                f'[Source B — Audit Log] Total turnaround stood at {days_taken} days; the entity was {ex_txt}.',
                f'[Source B — Case Summary] Resolution took {days_taken} days, and management was {ex_txt}.',
            ]
            asks = [
                'What is the exact total dollar penalty owed?',
                'Compute the final fine in dollars under both sources.',
                'Find the payable compliance fee in dollars.',
                'Calculate total late penalties due in dollars.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — إشعار الامتثال] غرامة التأخير بعد {d_max} يوماً هي {fine_day} دولاراً لليوم ما لم يوجد إعفاء.\n[المصدر ب — السجل] أنهى {org_ar} المعالجة في {days_taken} يوماً و{ex_ar}. ما الغرامة المستحقة بالدولار؟'
            se = 'Approved waiver reduces penalty to \\$0.' if exempt else f'Overdue days = \\({days_taken} - {d_max} = {late_days}\\); fine = \\({late_days} \\times {fine_day} = \\${net_fine:,}\\).'
            sa = 'الإعفاء المعتمد يلغي الغرامة فتصبح ٠.' if exempt else f'أيام التأخير {late_days} والغرامة تساوي {net_fine:,} دولاراً.'

        else:  # sub == 15: TABLE: Multi-Source Weighted Quality Index difference
            w1, w2, w3 = 50, 30, 20
            a_sc = [80 + vi, 70 + vi, 90]
            b_sc = [72 + vi, 80 + vi, 75]
            idx_a = (w1 * a_sc[0] + w2 * a_sc[1] + w3 * a_sc[2])
            idx_b = (w1 * b_sc[0] + w2 * b_sc[1] + w3 * b_sc[2])
            gap_cents = idx_a - idx_b  # in hundredths of a point -> e.g. 100 -> 1.00!
            # Compute exact Rational difference: (idx_a - idx_b) / 100
            r_ans = sp.Rational(gap_cents, 100)
            ans_s = _fmt_cents(gap_cents)
            dists = _distinct_cents_distractors(gap_cents, [-100, 100, 200], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
            fig = {
                'type': 'table',
                'caption': f'{org_en} Vendor Weighted Rubric Table',
                'headers': ['Vendor', 'Accuracy', 'Speed', 'Reliability'],
                'rows': [
                    [p_a, str(a_sc[0]), str(a_sc[1]), str(a_sc[2])],
                    [p_b, str(b_sc[0]), str(b_sc[1]), str(b_sc[2])],
                ],
            }
            sa_vars = [
                f'[Source A — Scoring Rubric] Vendor index weights Accuracy {w1}%, Speed {w2}%, and Reliability {w3}%.',
                f'[Source A — Evaluation Policy] Weighted quality score equals 0.50(Accuracy) + 0.30(Speed) + 0.20(Reliability).',
                f'[Source A — Procurement Guide] Composite score combines Accuracy ({w1}%), Speed ({w2}%), and Reliability ({w3}%).',
                f'[Source A — Weighting Memo] Judges apply {w1}%/{w2}%/{w3}% weights across Accuracy, Speed, and Reliability.',
            ]
            sb_vars = [
                f'[Source B — Vendor Table] The benchmark table scores {p_a} ({a_sc}) and {p_b} ({b_sc}).',
                f'[Source B — Benchmark Table] Raw vendor metrics appear in the table across Accuracy, Speed, and Reliability.',
                f'[Source B — Comparison Table] The two-vendor table reports raw ratings {a_sc} for {p_a} and {b_sc} for {p_b}.',
                f'[Source B — Evaluation Table] Unweighted component scores for {p_a} and {p_b} sit in the benchmark table.',
            ]
            asks = [
                f'By how many index points does {p_a} exceed {p_b}?',
                f'Compute the weighted score gap ({p_a} minus {p_b}) from both tabs.',
                f'Find the exact difference between {poss(p_a)} and {poss(p_b)} weighted scores.',
                f'Calculate how many weighted points higher {p_a} scores than {p_b}.',
            ]
            qe = f'{sa_vars[vi % 4]}\n{sb_vars[(vi + vi // 4) % 4]}\n{asks[(vi * 3 + vi // 2) % 4]}'
            qa = f'[المصدر أ — المعايير] الأوزان المعتمدة: الدقة {w1}%، السرعة {w2}%، والموثوقية {w3}%.\n[المصدر ب — جدول التقييم] يوضح الجدول درجات {p_a} و {p_b} لدى {org_ar}. بكم نقطة موزونة يتفوق {p_a} على {p_b}؟'
            se = f'{p_a} weighted score = {idx_a/100:.1f}; {p_b} weighted score = {idx_b/100:.1f}; difference = {ans_s[2:-2]}.'
            sa = f'الدرجة الموزونة للأول {idx_a/100:.1f} وللثاني {idx_b/100:.1f}، والفارق {ans_s}.'

        item = _emit(
            tracker, start_idx + k, 'gmatdi-multi-source', (k % 6) + 1, diff,
            qe, qa, ch, cha, t_idx, se, sa,
            [
                'Cross-check every policy condition or exception in Source A against raw numbers in Source B.',
                'Do not import assumptions not stated in either tab.',
                'Verify whether discounts, duties, or caps apply per-item, base-only, or conditionally.',
            ],
            [
                'طابق كل شرط أو استثناء في المصدر (أ) مع الأرقام الخام في المصدر (ب).',
                'لا تفترض أي معلومات خارجية غير مذكورة في التبويبين.',
                'تحقق مما إذا كانت الخصومات أو التعرفات تسري على الأساس فقط أم بشروط محددة.',
            ],
            cert, fig,
        )
        items.append(item)
    return items
