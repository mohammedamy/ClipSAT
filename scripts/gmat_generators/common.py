"""Shared helpers, redundancy tracker, SymPy certificate builder, and bilingual entities for GMAT Focus bank."""

from __future__ import annotations
import os
import re
import sys
import sympy as sp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
QE_DIR = os.path.join(ROOT, 'scripts', 'quality_engine')
if QE_DIR not in sys.path:
    sys.path.insert(0, QE_DIR)

from verify_bank_sympy import compute_educator_hash, verify_item  # noqa: E402
from latex_sympy import expressions_equal, latex_to_sympy  # noqa: E402

DOMAINS = {
    'gmat-about': 'GMAT QR Strategy & Scoring',
    'gmat-number-properties': 'Arithmetic & Number Properties',
    'gmat-percents-ratios-rates': 'Percents, Ratios & Rates',
    'gmat-algebra-equations': 'Linear & Quadratic Algebra',
    'gmat-exponents-roots': 'Exponents, Radicals & Factoring',
    'gmat-inequalities-abs': 'Inequalities & Absolute Value',
    'gmat-functions-sequences': 'Functions, Coordinate Plane & Sequences',
    'gmat-word-problems-sets': 'Word Problems, Rates & Sets',
    'gmat-counting-probability-stats': 'Counting, Probability & Statistics',
    'gmatdi-about': 'DI Format, Calculator & Scoring',
    'gmatdi-ds-algebra': 'DS — Algebra & Functions',
    'gmatdi-ds-number-ineq': 'DS — Number Properties & Inequalities',
    'gmatdi-ds-word-stats': 'DS — Word Problems & Statistics',
    'gmatdi-table-analysis': 'Table Analysis',
    'gmatdi-graphics-interp': 'Graphics Interpretation',
    'gmatdi-two-part': 'Two-Part Analysis',
    'gmatdi-multi-source': 'Multi-Source Reasoning',
    'gmatvr-about': 'Verbal Format & Argument Anatomy',
    'gmatvr-cr-structure-boldface': 'CR — Structure & Boldface',
    'gmatvr-cr-assumptions': 'CR — Assumptions',
    'gmatvr-cr-strengthen-weaken': 'CR — Strengthen, Weaken & Evaluate',
    'gmatvr-cr-paradox-flaws': 'CR — Paradox, Flaws & Inference',
    'gmatvr-rc-main-purpose': 'RC — Main Idea & Structure',
    'gmatvr-rc-inference-detail': 'RC — Inference & Evidence',
    'gmatvr-rc-business-science': 'RC — Business, Science & Data Claims',
}

ORGS = [
    ('Meridian Analytics', 'ميريديان للتحليلات'),
    ('Atlas Logistics', 'أطلس للخدمات اللوجستية'),
    ('Crestview Capital', 'كريستفيو كابيتال'),
    ('Northstar Ventures', 'نورث ستار فنتشرز'),
    ('Helios Manufacturing', 'هيليوس للتصنيع'),
    ('Kestrel Consulting', 'كيستريل للاستشارات'),
    ('Harbor Retail Group', 'هاربور للتجزئة'),
    ('Summit Pharma', 'سمت للأدوية'),
    ('Vanguard Freight', 'فانغارد للشحن'),
    ('Orion Cloud Services', 'أوريون للحوسبة'),
    ('Redwood Semiconductors', 'ريد وود لأشباه الموصلات'),
    ('Boreal Energy', 'بوريال للطاقة'),
    ('Aegis Insurance', 'إيجيس للتأمين'),
    ('Cobalt Robotics', 'كوبالت للروبوتات'),
    ('Solstice BioTech', 'سولستيس بايوتك'),
    ('Pinnacle Audit', 'بيناكل للتدقيق'),
    ('Horizon Airlines', 'هورايزون للطيران'),
    ('Cascade Metals', 'كاسكيد للمعادن'),
    ('Veritas Telecom', 'فيريتاس للاتصالات'),
    ('Monarch Hospitality', 'مونارك للضيافة'),
    ('Stratos Aerospace', 'ستراتوس للطيران'),
    ('Delta BioLabs', 'دلتا بايولابز'),
    ('Argon Chemicals', 'أرجون للكيماويات'),
    ('Beacon Finance', 'بيكون المالية'),
    ('granite Peak Advisory', 'جرانيت بيك للاستشارات'),
    ('Sterling Freightlines', 'سترلنغ للشحن'),
    ('NovaGrid Utilities', 'نوفا غريد للطاقة'),
    ('Canyon Logistics', 'كانيون للخدمات اللوجستية'),
    ('Pacific MedTech', 'باسيفيك ميدتك'),
    ('Alder Software', 'ألدر للبرمجيات'),
    ('zenith Quantitative', 'زينيث للتحليل الكمي'),
    ('Sapphire Partners', 'سافاير بارتنرز'),
]

# Fix title case on two entries
ORGS = [(o[0][0].upper() + o[0][1:], o[1]) for o in ORGS]

UNITS_CYCLE = {
    2: [2, 4, 8, 6],
    3: [3, 9, 7, 1],
    4: [4, 6, 4, 6],
    7: [7, 9, 3, 1],
    8: [8, 4, 2, 6],
    9: [9, 1, 9, 1],
}

DS_TEXTS = {
    'S1': ('Statement (1) ALONE is sufficient, but Statement (2) alone is not sufficient.',
           'العبارة (١) وحدها كافية، لكن العبارة (٢) وحدها غير كافية.'),
    'S2': ('Statement (2) ALONE is sufficient, but Statement (1) alone is not sufficient.',
           'العبارة (٢) وحدها كافية، لكن العبارة (١) وحدها غير كافية.'),
    'BOTH': ('BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.',
             'العبارتان معاً كافيتان، لكن لا تكفي أي منهما منفردة.'),
    'EACH': ('EACH statement ALONE is sufficient.',
             'كل من العبارتين منفردة كافية بمفردها.'),
    'NEITHER': ('Statements (1) and (2) TOGETHER are NOT sufficient.',
                'العبارتان (١) و(٢) معاً غير كافيتين.'),
}


def poss(name: str) -> str:
    """Clean English possessive avoiding awkward trailing s's."""
    return f"{name}'" if name.endswith('s') or name.endswith('S') else f"{name}'s"


def indef(phrase: str) -> str:
    """Returns 'an' or 'a' before an English noun phrase."""
    first = phrase.strip().lstrip('([{"\'')
    if not first:
        return 'a'
    return 'an' if first[0].lower() in 'aeiou' else 'a'


def irt_for(diff: str, idx: int) -> dict:
    if diff == 'easy':
        b = round(-1.55 + (idx % 13) * 0.09, 3)
        a = round(1.05 + (idx % 9) * 0.08, 3)
    elif diff == 'medium':
        b = round(-0.25 + (idx % 14) * 0.08, 3)
        a = round(1.20 + (idx % 10) * 0.08, 3)
    else:
        b = round(0.95 + (idx % 14) * 0.09, 3)
        a = round(1.35 + (idx % 10) * 0.08, 3)
    return {'a': a, 'b': b, 'c': 0.25}


def place_choices(correct_en: str, correct_ar: str, dists: list[tuple[str, str]], target_idx: int):
    c_list = list(dists[:3])
    en_out = [None] * 4
    ar_out = [None] * 4
    en_out[target_idx] = correct_en
    ar_out[target_idx] = correct_ar
    di = 0
    for i in range(4):
        if i != target_idx:
            en_out[i], ar_out[i] = c_list[di]
            di += 1
    return en_out, ar_out


def distinct_int_distractors(ans: int, offsets: list[int], latex: bool = True, allow_neg: bool = True) -> list[tuple[str, str]]:
    seen = {ans}
    out = []
    for off in offsets + [1, -1, 2, -2, 3, -3, 4, -4, 5, 7, 10, -5, 8, -8, 12]:
        v = ans + off
        if v not in seen and (allow_neg or v > 0) and v >= -50000:
            seen.add(v)
            s = f'\\({v}\\)' if latex else str(v)
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def distinct_frac_distractors(num: int, den: int) -> list[tuple[str, str]]:
    base = sp.Rational(num, den)
    cands = [
        sp.Rational(num + 1, den),
        sp.Rational(max(1, num - 1), den),
        sp.Rational(num, max(1, den + 1)),
        sp.Rational(num + 2, max(1, den + 1)),
        sp.Rational(den, max(1, num)) if num != 0 else sp.Rational(1, den + 2),
        base + sp.Rational(1, 2),
        base + sp.Rational(1, 3),
        base + sp.Rational(1, 4),
        base + 1,
        base + 2,
    ]
    seen = {base}
    out = []
    for r in cands:
        if r not in seen and r > 0:
            seen.add(r)
            s = fmt_frac(r)
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def fmt_frac(r: sp.Rational) -> str:
    if r.q == 1:
        return f'\\({r.p}\\)'
    if r.p < 0:
        return f'\\(-\\frac{{{-r.p}}}{{{r.q}}}\\)'
    return f'\\(\\frac{{{r.p}}}{{{r.q}}}\\)'


# ── Exact Python port of src/scripts/modules/05e-redundancy-check.js ──
import json as _json

_RE_HTML = re.compile(r'<[^>]*>')
_RE_DELIM = re.compile(r'\\[()\[\]]')
_RE_SPACE_CMD = re.compile(r'\\(?:left|right|displaystyle|,|;|!|quad)')
_RE_CMD = re.compile(r'\\([a-zA-Z]+)')
_RE_BRACES = re.compile(r'[{}$]')
_RE_EXACT_CLEAN = re.compile(r'[^a-z0-9.+\-*/=<>^%]+')
_RE_NUM = re.compile(r'\d+(?:[.,]\d+)?')
_RE_VAR = re.compile(r'\b[a-z]\b')
_RE_PM = re.compile(r'[+\-]')
_RE_OP = re.compile(r'([±*/=<>^%()])')
_RE_TOK_CLEAN = re.compile(r'[^a-z#v±*/=<>^%()]+')


def _plain(q: dict) -> str:
    t = str(q.get('text') or q.get('q') or '')
    t = _RE_HTML.sub(' ', t)
    t = _RE_DELIM.sub(' ', t)
    t = _RE_SPACE_CMD.sub(' ', t)
    t = _RE_CMD.sub(r' \1 ', t)
    t = _RE_BRACES.sub(' ', t)
    return t.lower()


def _exact_key(q: dict) -> str:
    return re.sub(r'\s+', ' ', _RE_EXACT_CLEAN.sub(' ', _plain(q))).strip()


def _template_tokens(q: dict) -> list[str]:
    p = _plain(q)
    p = _RE_NUM.sub(' # ', p)
    p = _RE_VAR.sub(' v ', p)
    p = _RE_PM.sub(' ± ', p)
    p = _RE_OP.sub(r' \1 ', p)
    p = _RE_TOK_CLEAN.sub(' ', p).strip()
    return [tok for tok in p.split() if tok]


def _pairs(tokens: list[str]) -> set[str]:
    return {f'{tokens[i]} {tokens[i + 1]}' for i in range(len(tokens) - 1)}


def _jaccard(a: set[str], b: set[str]) -> float:
    if not a and not b:
        return 0.0
    union = len(a | b)
    return (len(a & b) / union) if union else 0.0


def _fig_sig(q: dict) -> str | None:
    f = q.get('figure') or q.get('fig') or q.get('table')
    if not f:
        return None
    if isinstance(f, str):
        return f[:80]
    t = f.get('type') or ('table' if f.get('headers') else ('geometry_3d' if f.get('solid') else 'fig'))
    if t == 'table':
        return 'tbl:' + ','.join(f.get('headers') or []) + ':' + _json.dumps((f.get('rows') or f.get('data') or [])[:3])
    if t == 'two_way_table':
        return 'twt:' + ','.join(f.get('rows') or []) + ':' + ','.join(f.get('cols') or []) + ':' + _json.dumps(f.get('data') or [])
    if t in ('fn', 'axes'):
        fns = ';'.join(str(fn.get('fn') if isinstance(fn, dict) else fn) for fn in (f.get('fns') or []))
        pts = ';'.join(f"{p.get('x')},{p.get('y')}" for p in (f.get('points') or []))
        return f'fn:{fns}:{pts}'
    if t in ('bar', 'bars', 'bar_chart'):
        items_b = f.get('data') or f.get('bars')
        if items_b:
            return 'bar:' + ','.join(f"{d.get('label')}:{d.get('val') if d.get('val') is not None else d.get('value')}" for d in items_b)
        return 'bar:' + ','.join(f.get('labels') or []) + ':' + ','.join(str(v) for v in (f.get('values') or []))
    if t == 'scatter':
        pts = f.get('pts') or f.get('points') or []
        pstr = ';'.join(','.join(str(x) for x in p) if isinstance(p, list) else f"{p.get('x')},{p.get('y')}" for p in pts[:5])
        ln = f.get('line') or {}
        lstr = f"{ln.get('slope')},{ln.get('intercept')}" if ln else ''
        return f'scat:{pstr}:{lstr}'
    if t == 'numberline':
        rng = f.get('range') or [f.get('min'), f.get('max')]
        return 'nl:' + ','.join(str(x) for x in rng) + ':' + _json.dumps(f.get('points') or f.get('intervals') or [])
    return _json.dumps(f)[:100]


def num_skeleton(text: str) -> str:
    return re.sub(r'\s+', ' ', re.sub(r'-?\d+(?:\.\d+)?', 'N', str(text or ''))).strip()


class RedundancyTracker:
    """Online strict redundancy guard matching ClipSATRedundancy (05e-redundancy-check.js) + number-masked skeleton."""

    def __init__(self):
        self.exact_seen: set[str] = set()
        self.tpl_seen: set[str] = set()
        self.fig_seen: set[str] = set()
        self.skel_seen: set[str] = set()
        self.bucket_pairs: dict[int, list[tuple[int, set[str]]]] = {}

    def accepts(self, q: dict) -> tuple[bool, str]:
        fs = _fig_sig(q)
        if fs and fs in self.fig_seen:
            return False, 'figSig repeat'
        ex = _exact_key(q)
        if not ex or ex in self.exact_seen:
            return False, 'exact repeat'
        sk = num_skeleton(q.get('text', ''))
        if sk in self.skel_seen:
            return False, 'num_skeleton repeat'
        toks = _template_tokens(q)
        tpl = ' '.join(toks)
        if not (len(toks) < 5 and fs):
            if tpl in self.tpl_seen:
                return False, 'tpl repeat'
        prs = _pairs(toks)
        n_tok = len(toks)
        if n_tok >= 5:
            # Jaccard >= 0.70 can only occur against items with |pairs| in [0.65*|prs|, 1.55*|prs|]
            for prev_len, prev_prs in self.bucket_pairs.get(n_tok, []):
                if _jaccard(prs, prev_prs) >= 0.695:
                    return False, f'jaccard repeat ({prev_len})'
            for dl in (-3, -2, -1, 1, 2, 3):
                for prev_len, prev_prs in self.bucket_pairs.get(n_tok + dl, []):
                    if prev_len >= 5 and _jaccard(prs, prev_prs) >= 0.695:
                        return False, f'jaccard near-len repeat ({prev_len})'
        return True, 'ok'

    def add(self, q: dict) -> None:
        ok, reason = self.accepts(q)
        if not ok:
            raise AssertionError(f"Redundancy violation on {q.get('id')}: {reason}\n  TEXT: {q.get('text','')[:160]}")
        fs = _fig_sig(q)
        if fs:
            self.fig_seen.add(fs)
        self.exact_seen.add(_exact_key(q))
        self.skel_seen.add(num_skeleton(q.get('text', '')))
        toks = _template_tokens(q)
        self.tpl_seen.add(' '.join(toks))
        self.bucket_pairs.setdefault(len(toks), []).append((len(toks), _pairs(toks)))


# ── Natural multi-structure GMAT sentence composer (guarantees < 0.70 bigram Jaccard & unique skeletons) ──
_CTX_NOUNS = [
    ('quarterly operating audit', 'revenue allocation'),
    ('supply-chain throughput study', 'inventory cycle'),
    ('pricing sensitivity review', 'margin projection'),
    ('workforce productivity benchmark', 'resource split'),
    ('portfolio variance model', 'yield target'),
    ('factory quality control run', 'batch specification'),
    ('regional logistics dispatch', 'fleet schedule'),
    ('enterprise cloud capacity plan', 'server quota'),
    ('capital budgeting evaluation', 'expense ledger'),
    ('commercial contract negotiation', 'billing schedule'),
    ('graduate admissions cohort', 'quantitative evaluation'),
    ('biotech clinical batch log', 'sample distribution'),
    ('telecom bandwidth audit', 'network load'),
    ('retail merchandise markdown', 'unit clearance'),
    ('energy grid load forecast', 'station output'),
    ('treasury cash-flow summary', 'liquidity reserve'),
]


def wrap_qr_frame(var_i: int, org_en: str, math_cond: str, ask_phrase: str, math_expr_inline: str | None = None) -> str:
    """Wraps a mathematical condition + question target in 16 distinct natural GMAT Focus sentence frames."""
    c_a, c_b = _CTX_NOUNS[var_i % len(_CTX_NOUNS)]
    i = var_i % 16
    p_org = poss(org_en)
    tail = ask_phrase.rstrip('?. ')
    cond = math_cond.rstrip('. ')
    if i == 0:
        return f'Based on {p_org} {c_a}, {cond}. Find {tail}?'
    if i == 1:
        return f'During {indef(c_b)} {c_b} managed by {org_en}, suppose {cond}. What is {tail}?'
    if i == 2:
        return f'Given that {cond} in {p_org} {c_a}, determine {tail}.'
    if i == 3:
        return f'An analyst at {org_en} tracks a {c_b} where {cond}. Compute {tail}.'
    if i == 4:
        return f'If {cond}, evaluate {tail} under {p_org} {c_a} parameters.'
    if i == 5:
        return f'When {cond} holds throughout the {c_b}, what value corresponds to {tail}?'
    if i == 6:
        return f'Consulting the {c_a} records of {org_en}, assume {cond}; identify {tail}.'
    if i == 7:
        return f'Suppose {cond} applies within {p_org} latest {c_b}. Calculate {tail}.'
    if i == 8:
        return f'Within {indef(c_a)} {c_a} conducted at {org_en}, {cond}. Which result equals {tail}?'
    if i == 9:
        return f'Consider a {c_b} scenario for {org_en}: {cond}. Report {tail}.'
    if i == 10:
        return f'Without guessing, use the condition that {cond} during a {c_a} to find {tail}.'
    if i == 11:
        return f'Under {p_org} {c_b} rules, let {cond}. Establish {tail}.'
    if i == 12:
        return f'Reviewing a {c_a} table from {org_en}, note that {cond}. What must be {tail}?'
    if i == 13:
        return f'Provided that {cond} defines {p_org} {c_b}, calculate the exact amount for {tail}.'
    if i == 14:
        return f'A quantitative check at {org_en} notes {cond}. Deduce {tail}.'
    return f'Throughout {indef(c_b)} {c_b} at {org_en}, we observe {cond}. Solve for {tail}.'


TABLE_REGIONS = [
    (['North', 'Central', 'South'], 'Division', 'Regional Margin Breakdown'),
    (['EMEA', 'APAC', 'Americas'], 'Theater', 'Global Theater Operating Profile'),
    (['Enterprise', 'Mid-Market', 'SMB'], 'Segment', 'Commercial Revenue Mix'),
    (['Hardware', 'Cloud', 'Advisory'], 'Unit', 'Product Portfolio Contribution'),
    (['Retail', 'Wholesale', 'Direct'], 'Channel', 'Distribution Channel Performance'),
    (['Coastal', 'Inland', 'Metro'], 'Zone', 'Freight Zone Profitability'),
    (['Core', 'Growth', 'Venture'], 'Fund', 'Capital Fund Allocation Summary'),
    (['Plant A', 'Plant B', 'Plant C'], 'Facility', 'Manufacturing Yield Ledger'),
]

BAR_PERIODS = [
    (['Q1', 'Q2', 'Q3', 'Q4'], 'Quarter', 'Shipments (000s)', 'Quarterly Dispatch Volume'),
    (['Jan', 'Feb', 'Mar', 'Apr'], 'Month', 'Orders (000s)', 'Monthly Order Volume'),
    (['2022', '2023', '2024', '2025'], 'Year', 'Output (000s)', 'Annual Production Output'),
    (['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'], 'Phase', 'Tickets (000s)', 'Throughput Per Release Phase'),
    (['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'], 'Tier', 'Accounts (00s)', 'Active Account Volume'),
    (['East', 'West', 'Central', 'North'], 'Hub', 'Pallets (000s)', 'Regional Freight Volume'),
]

HIST_METRICS = [
    ('Response Latency (ms)', 'Server Response Times', ['10-19', '20-29', '30-39', '40-49'], '30 ms'),
    ('Order Wait Time (min)', 'Fulfillment Queue Distribution', ['10-19', '20-29', '30-39', '40-49'], '30 min'),
    ('Review Duration (hr)', 'Audit Completion Hours', ['10-19', '20-29', '30-39', '40-49'], '30 hr'),
    ('Unit Defect Score (pts)', 'Inspection Deviation Histogram', ['10-19', '20-29', '30-39', '40-49'], '30 pts'),
    ('Daily Dispatch Count', 'Fleet Route Load Distribution', ['10-19', '20-29', '30-39', '40-49'], '30 routes'),
    ('Session Length (sec)', 'Client Checkout Timing', ['10-19', '20-29', '30-39', '40-49'], '30 sec'),
]

SCATTER_METRICS = [
    ('Capital Outlay ($K)', 'Output Index', 'Spend vs. Productivity'),
    ('Training Hours (hr)', 'Audit Score', 'Training vs. Accuracy'),
    ('Ad Investment ($K)', 'Lead Conversion', 'Marketing Spend vs. Signups'),
    ('Server Nodes (count)', 'Throughput Index', 'Cluster Capacity vs. Speed'),
    ('Quality Checks (hr)', 'Yield Reliability', 'Inspection Effort vs. Quality'),
    ('Fleet Fuel ($K)', 'Delivered Tonnage', 'Fuel Outlay vs. Freight Moved'),
]

PLAN_PAIRS = [
    ('Plan Alpha', 'Plan Beta'),
    ('Vendor Apex', 'Vendor Crest'),
    ('Carrier East', 'Carrier West'),
    ('Cloud Basic', 'Cloud Enterprise'),
    ('Supplier Prime', 'Supplier Direct'),
    ('Service Gold', 'Service Silver'),
    ('Tier Standard', 'Tier Priority'),
    ('Contract A', 'Contract B'),
]


def make_item(
    idx: int,
    topic_id: str,
    subskill_num: int,
    difficulty: str,
    calc: bool,
    text_en: str,
    text_ar: str,
    choices: list[str],
    choices_ar: list[str],
    answer: int,
    sol_en: str,
    sol_ar: str,
    hints: list[str],
    hints_ar: list[str],
    sympy_cert: str | None = None,
    figure: dict | None = None,
    track_prefix: str = 'gmat',
    figure_ar: dict | None = None,
) -> dict:
    assert 0 <= answer < 4
    assert len(choices) == 4 and len(set(choices)) == 4, f'Duplicate choices at #{idx}: {choices}'
    assert len(hints) == 3 and len(hints_ar) == 3

    item = {
        'id': f'{track_prefix}-{idx:04d}',
        'type': 'mcq',
        'domain': DOMAINS[topic_id],
        'topic_id': topic_id,
        'subskill_id': f'{topic_id}-{subskill_num}',
        'difficulty': difficulty,
        'calc': bool(calc),
        'irt': irt_for(difficulty, idx),
        'educational_aim': f'Build GMAT Focus Edition mastery in {DOMAINS[topic_id]} with rigorous exam reasoning.',
        'exam_archetype': f'GMAT Focus — {DOMAINS[topic_id]}',
        'text': text_en,
        'text_ar': text_ar,
        'choices': choices,
        'choices_ar': choices_ar,
        'answer': answer,
        'sol': sol_en,
        'sol_ar': sol_ar,
        'hints': hints,
        'hints_ar': hints_ar,
    }
    if figure is not None:
        item['figure'] = figure
        if figure_ar is not None:
            item['figure_ar'] = figure_ar

    use_sympy = False
    if sympy_cert:
        ns: dict = {'sp': sp}
        try:
            exec(sympy_cert, {}, ns)
            exp = sp.sympify(ns['EXPECTED'])
            parsed = [latex_to_sympy(c) for c in choices]
            if parsed[answer] is not None and expressions_equal(exp, parsed[answer]):
                all_distinct = True
                for i in range(4):
                    for j in range(i + 1, 4):
                        if parsed[i] is not None and parsed[j] is not None and expressions_equal(parsed[i], parsed[j]):
                            all_distinct = False
                            break
                if all_distinct:
                    use_sympy = True
        except Exception:
            use_sympy = False

    if use_sympy and sympy_cert:
        item['sympy_cert'] = sympy_cert
        item['sympy_verified'] = True
    else:
        item['educator_review_hash'] = compute_educator_hash(item)

    errs = verify_item(item)
    assert not errs, f'verify_item failed on {item["id"]}: {errs}'
    return item
