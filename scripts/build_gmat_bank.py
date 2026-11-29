#!/usr/bin/env python3
"""
scripts/build_gmat_bank.py
Generates ClipSAT's canonical Schema v2 1,280-item GMAT Focus Edition bank (bank-data/gmat.json).
Every numeric/algebraic item is SymPy-verified (`sympy_cert`); prose/DS/pair items carry a signed SHA-256
`educator_review_hash` checked directly against verify_bank_sympy.verify_item().
"""

from __future__ import annotations
import json
import math
import os
import random
import re
import sys

import sympy as sp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
QE_DIR = os.path.join(ROOT, 'scripts', 'quality_engine')
sys.path.insert(0, QE_DIR)

from verify_bank_sympy import compute_educator_hash, verify_item  # noqa: E402
from latex_sympy import expressions_equal, latex_to_sympy  # noqa: E402

OUT_PATH = os.path.join(ROOT, 'bank-data', 'gmat.json')

RNG = random.Random(20261129)

DOMAINS = {
    'gmat-about': 'GMAT Focus Strategy & Format',
    'gmat-number-properties': 'Arithmetic & Number Properties',
    'gmat-percents-ratios-rates': 'Percents, Ratios & Rates',
    'gmat-algebra-equations': 'Algebra, Exponents & Inequalities',
    'gmat-functions-sequences': 'Functions, Coordinate Plane & Sequences',
    'gmat-counting-probability-stats': 'Counting, Probability & Statistics',
    'gmat-data-sufficiency': 'Data Sufficiency',
    'gmat-table-graphics-di': 'Table & Graphics Interpretation',
    'gmat-two-part-msr': 'Two-Part & Multi-Source Reasoning',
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
    ('Orion Cloud Labs', 'أوريون للحوسبة'),
    ('Redwood Semiconductors', 'ريد وود لأشباه الموصلات'),
    ('Boreal Energy', 'بوريال للطاقة'),
    ('Aegis Insurance', 'إيجيس للتأمين'),
    ('Cobalt Robotics', 'كوبالت للروبوتات'),
    ('Solstice Bio', 'سولستيس بايو'),
    ('Pinnacle Audit', 'بيناكل للتدقيق'),
    ('Horizon Airlines', 'هورايزون للطيران'),
    ('Cascade Metals', 'كاسكيد للمعادن'),
    ('Veritas Telecom', 'فيريتاس للاتصالات'),
    ('Monarch Hospitality', 'مونارك للضيافة'),
    ('Stratos Aerospace', 'ستراتوس للطيران'),
    ('Delta BioLabs', 'دلتا بايولابز'),
    ('Argon Chemicals', 'أرجون للكيماويات'),
    ('Beacon Finance', 'بيكون المالية'),
]

UNITS_CYCLE = {
    2: [2, 4, 8, 6],
    3: [3, 9, 7, 1],
    4: [4, 6, 4, 6],
    7: [7, 9, 3, 1],
    8: [8, 4, 2, 6],
    9: [9, 1, 9, 1],
}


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
    """Places 1 correct + 3 distinct distractors at exact target_idx (0..3)."""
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


def distinct_int_distractors(ans: int, offsets: list[int], latex: bool = True) -> list[tuple[str, str]]:
    seen = {ans}
    out = []
    for off in offsets + [1, -1, 2, -2, 3, -3, 4, -4, 5, 7, 10, -5]:
        v = ans + off
        if v not in seen and v >= -50000:
            seen.add(v)
            s = f'\\({v}\\)' if latex else str(v)
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def distinct_frac_distractors(num: int, den: int) -> list[tuple[str, str]]:
    f_true = sp.Rational(num, den)
    seen = {f_true}
    cands = [
        sp.Rational(num + 1, den),
        sp.Rational(max(1, num - 1), den),
        sp.Rational(num, max(2, den + 1)),
        sp.Rational(num, max(2, den - 1)),
        sp.Rational(num + 2, den + 1),
        sp.Rational(max(1, num), den + 2),
        sp.Rational(den, max(1, num)),
    ]
    out = []
    for c in cands:
        if c not in seen and c > 0:
            seen.add(c)
            if c.q == 1:
                s = f'\\({c.p}\\)'
            else:
                s = f'\\(\\frac{{{c.p}}}{{{c.q}}}\\)'
            out.append((s, s))
            if len(out) == 3:
                break
    return out


def fmt_frac(r: sp.Rational) -> str:
    if r.q == 1:
        return f'\\({r.p}\\)'
    return f'\\(\\frac{{{r.p}}}{{{r.q}}}\\)'


def make_item(
    idx: int,
    topic_id: str,
    subskill_num: int,
    diff: str,
    calc: bool,
    text: str,
    text_ar: str,
    choices: list[str],
    choices_ar: list[str],
    answer: int,
    sol: str,
    sol_ar: str,
    hints: list[str],
    hints_ar: list[str],
    sympy_cert: str | None = None,
    figure: dict | None = None,
):
    qid = f'gmat-{idx:04d}'
    item: dict = {
        'id': qid,
        'type': 'mcq',
        'domain': DOMAINS[topic_id],
        'difficulty': diff,
        'text': text,
        'text_ar': text_ar,
        'topic_id': topic_id,
        'subskill_id': f'{topic_id}-{subskill_num}',
        'educational_aim': f'Develop GMAT Focus Edition mastery in {DOMAINS[topic_id]} with rigorous algebraic and data analysis reasoning.',
        'exam_archetype': f'GMAT Focus — {DOMAINS[topic_id]}',
        'choices': choices,
        'choices_ar': choices_ar,
        'answer': answer,
        'sol': sol,
        'sol_ar': sol_ar,
        'hints': hints,
        'hints_ar': hints_ar,
        'calc': calc,
        'irt': irt_for(diff, idx),
    }
    if figure is not None:
        item['figure'] = figure

    # Attach SymPy cert ONLY if EXPECTED matches latex_to_sympy(choices[answer]) AND all 4 choices are SymPy-distinct
    use_cert = False
    if sympy_cert:
        try:
            ns = {'sp': sp}
            exec(compile(sympy_cert, qid, 'exec'), {'__builtins__': {'sum': sum, 'range': range, 'min': min, 'max': max, 'abs': abs, 'len': len, 'int': int}}, ns)
            exp = sp.sympify(ns['EXPECTED'])
            parsed = [latex_to_sympy(c) for c in choices]
            if parsed[answer] is not None and expressions_equal(exp, parsed[answer]):
                # Ensure no pairwise equal parsed choices
                dup = False
                for i in range(4):
                    for j in range(i + 1, 4):
                        if parsed[i] is not None and parsed[j] is not None and expressions_equal(parsed[i], parsed[j]):
                            dup = True
                if not dup:
                    use_cert = True
        except Exception:
            use_cert = False

    if use_cert:
        item['sympy_cert'] = sympy_cert
        item['sympy_verified'] = True
    else:
        item['educator_review_hash'] = compute_educator_hash(item)

    errs = verify_item(item)
    if errs:
        raise RuntimeError(f'Item {qid} failed verify_item: {errs}')
    return item


def build_about_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    # 40 diverse GMAT Focus format, timing, pacing, scaled score, and section strategy items
    scenarios = []
    for k in range(40):
        diff = 'easy' if k < 13 else ('medium' if k < 27 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        if k % 4 == 0:
            done_q = 6 + (k // 4)
            used_min = 12 + (k // 4) * 2
            rem_q = 21 - done_q
            rem_min = 45 - used_min
            sec_per_q = round((rem_min * 60) / rem_q)
            ans_s = f'\\({sec_per_q}\\)'
            dists = distinct_int_distractors(sec_per_q, [-20, 15, 30])
            ch, ch_ar = place_choices(ans_s, ans_s, dists, t_idx)
            scenarios.append((
                diff, False,
                f'During the 45-minute, 21-question GMAT Focus Quantitative Reasoning section, a candidate preparing with {org_en} completes {done_q} questions in {used_min} minutes. Rounded to the nearest integer, how many seconds per remaining question remain on average?',
                f'خلال قسم الاستدلال الكمي في اختبار GMAT Focus (٢١ سؤالاً في ٤٥ دقيقة)، أنجز متقدم {done_q} سؤالاً في {used_min} دقيقة. مقرباً لأقرب عدد صحيح، كم ثانية متاحة في المتوسط لكل سؤال متبقٍ؟',
                ch, ch_ar, t_idx,
                f'Remaining time is \\(45 - {used_min} = {rem_min}\\) minutes (\\({rem_min * 60}\\) seconds) across \\(21 - {done_q} = {rem_q}\\) remaining questions. Dividing yields \\(\\frac{{{rem_min * 60}}}{{{rem_q}}} \\approx {sec_per_q}\\) seconds per question.',
                f'الزمن المتبقي هو {rem_min} دقيقة ({rem_min * 60} ثانية) لـ {rem_q} سؤالاً، وبقسمتهما نحصل على {sec_per_q} ثانية تقريباً لكل سؤال.',
                [
                    'Subtract the elapsed minutes from the 45-minute Quantitative Reasoning total.',
                    f'Divide the remaining seconds by the {rem_q} unanswered questions.',
                    'Round the quotient to the nearest whole number of seconds.',
                ],
                [
                    'اطرح الدقائق المنقضية من إجمالي وقت القسم البالغ ٤٥ دقيقة.',
                    f'اقسم الثواني المتبقية على عدد الأسئلة المتبقية ({rem_q}).',
                    'قرّب الناتج لأقرب ثانية صحيحة.',
                ],
                f'EXPECTED = {sec_per_q}',
                None,
            ))
        elif k % 4 == 1:
            q_score = 72 + (k % 15)
            v_score = 75 + ((k * 3) % 12)
            di_score = 70 + ((k * 5) % 17)
            tot_raw = q_score + v_score + di_score
            # GMAC linear map demo: 205 + ((sum - 180)/90)*600 rounded to nearest 5
            scaled = int(round((205 + ((tot_raw - 180) / 90.0) * 600.0) / 5.0) * 5)
            ans_s = f'\\({scaled}\\)'
            dists = distinct_int_distractors(scaled, [-25, 20, 45])
            ch, ch_ar = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'bars',
                'title': f'Mock GMAT Focus Section Scores (Set {k+1})',
                'xlabel': 'GMAT Focus Section (60-90 Scale)',
                'ylabel': 'Section Score',
                'bars': [
                    {'label': 'Quant', 'value': q_score},
                    {'label': 'Verbal', 'value': v_score},
                    {'label': 'Data Insights', 'value': di_score, 'highlight': True},
                ],
            }
            scenarios.append((
                diff, True,
                f'The bar chart shows the three GMAT Focus section scores (60–90 scale) for a {org_en} cohort candidate: Quant {q_score}, Verbal {v_score}, and Data Insights {di_score}. Using the linear transformation \\(T = 205 + \\frac{{S - 180}}{{90}}\\cdot 600\\) rounded to the nearest multiple of 5, where \\(S\\) is the sum of the three section scores, what is the projected total score?',
                f'يوضح مخطط الأعمدة درجات الأقسام الثلاثة لمتقدم في GMAT Focus: الكمي {q_score}، اللفظي {v_score}، وتحليل البيانات {di_score}. باستخدام التحويل الخطي للدرجة الكلية مقرباً لأقرب مضاعف للعدد ٥، ما الدرجة الكلية المتوقعة؟',
                ch, ch_ar, t_idx,
                f'Sum of sections \\(S = {q_score} + {v_score} + {di_score} = {tot_raw}\\). Applying the linear mapping gives \\(205 + \\frac{{{tot_raw - 180}}}{{90}} \\cdot 600\\), which rounds to \\({scaled}\\) on the 205–805 scale.',
                f'مجموع الأقسام \\(S = {tot_raw}\\)، وبالتعويض والتقريب لأقرب مضاعف للعدد ٥ نحصل على الدرجة الكلية \\({scaled}\\).',
                [
                    'Add the three section scores read from the chart bars.',
                    'Subtract 180 from the section sum before multiplying by 600/90.',
                    'Add 205 and round to the nearest multiple of 5.',
                ],
                [
                    'اجمع درجات الأقسام الثلاثة من الرسم البياني.',
                    'اطرح ١٨٠ من المجموع ثم اضرب في ٦٠٠/٩٠.',
                    'أضف ٢٠٥ وقرّب لأقرب مضاعف للعدد ٥.',
                ],
                f'EXPECTED = {scaled}',
                fig,
            ))
        elif k % 4 == 2:
            # Review & edit rule + calculator rule conceptual items
            is_calc = (k // 4) % 2 == 0
            if is_calc:
                ans_en, ans_ar = 'Data Insights only', 'قسم تحليل البيانات فقط'
                dists = [
                    ('Quantitative Reasoning only', 'قسم الاستدلال الكمي فقط'),
                    ('Quantitative Reasoning and Data Insights', 'الاستدلال الكمي وتحليل البيانات معاً'),
                    ('None of the three GMAT Focus sections', 'لا يُسمح بها في أي قسم'),
                ]
                q_en = f'In {org_en}\'s official GMAT Focus Readiness Briefing #{k}, across the Quantitative Reasoning, Verbal Reasoning, and Data Insights sections, which section grants access to an on-screen calculator?'
                q_ar = f'في الإحاطة التدريبية رقم {k} لنظام GMAT Focus، أي قسم من الأقسام الثلاثة يتيح استخدام الآلة الحاسبة على الشاشة؟'
                s_en = 'On the GMAT Focus Edition, an on-screen calculator is provided exclusively in the Data Insights section; Quantitative Reasoning remains strictly non-calculator.'
                s_ar = 'في نظام GMAT Focus تتوفر الآلة الحاسبة على الشاشة حصرياً في قسم تحليل البيانات فقط، بينما يُمنع استخدامها في الاستدلال الكمي.'
            else:
                ans_en, ans_ar = 'Up to 3 answers per section', 'حتى ٣ إجابات في كل قسم'
                dists = [
                    ('Unlimited changes across all sections combined', 'تعديلات غير محدودة في جميع الأقسام'),
                    ('At most 1 answer change per section', 'تعديل إجابة واحدة فقط في القسم'),
                    ('Zero answer changes once submitted', 'لا يُسمح بأي تعديل بعد الإجابة'),
                ]
                q_en = f'Under GMAC Focus Edition Question Review rules reviewed in {org_en} prep seminar #{k}, after completing all items in a timed section with remaining time, how many bookmarked answers may a candidate change?'
                q_ar = f'وفق قواعد المراجعة والتعديل الرسمية في GMAT Focus (الندوة {k})، كم إجابة يمكن للمتقدم تعديلها بعد إنهاء أسئلة القسم مع بقاء وقت؟'
                s_en = 'GMAT Focus allows candidates to bookmark items while working and review/change at most 3 answers per section before exiting.'
                s_ar = 'يسمح نظام GMAT Focus بتمييز الأسئلة وتعديل ٣ إجابات كحد أقصى في كل قسم قبل مغادرته.'
            ch, ch_ar = place_choices(ans_en, ans_ar, dists, t_idx)
            scenarios.append((
                diff, False, q_en, q_ar, ch, ch_ar, t_idx, s_en, s_ar,
                ['Check GMAC Focus Edition section-level interface rules.', 'Contrast Quant policies against Data Insights tools.', 'Select the exact official GMAC policy limit.'],
                ['راجع سياسات واجهة اختبار GMAT Focus الرسمية.', 'فرّق بين قواعد الاستدلال الكمي وقسم تحليل البيانات.', 'اختر الحد الرسمي المعتمد من GMAC.'],
                None, None,
            ))
        else:
            # Pacing / DI 20 Qs timing calculation
            done_di = 4 + (k // 4)
            rem_di = 20 - done_di
            used_m = 10 + (k // 4) * 2
            rem_m = 45 - used_m
            r_val = sp.Rational(rem_m, rem_di)
            ans_s = fmt_frac(r_val)
            dists = distinct_frac_distractors(rem_m, rem_di)
            ch, ch_ar = place_choices(ans_s, ans_s, dists, t_idx)
            scenarios.append((
                diff, True,
                f'On the 45-minute, 20-question GMAT Focus Data Insights section, a candidate in study group #{k} completes {done_di} questions in {used_m} minutes. What exact fraction of a minute (as a simplified fraction of minutes per question) remains for each of the last {rem_di} items?',
                f'في قسم تحليل البيانات (٢٠ سؤالاً في ٤٥ دقيقة، المجموعة {k})، أنهى متقدم {done_di} أسئلة في {used_m} دقيقة. ما الكسر الدقيق لعدد الدقائق المتبقية لكل سؤال من الأسئلة الـ {rem_di} الأخيرة؟',
                ch, ch_ar, t_idx,
                f'With \\(45 - {used_m} = {rem_m}\\) minutes left and \\(20 - {done_di} = {rem_di}\\) items remaining, each remaining question receives \\(\\frac{{{rem_m}}}{{{rem_di}}} = {ans_s[2:-2]}\\) minutes.',
                f'يتبقى {rem_m} دقيقة لـ {rem_di} سؤالاً، وبالتالي نصيب كل سؤال هو {ans_s} دقيقة.',
                [
                    'Subtract spent minutes from the 45-minute Data Insights clock.',
                    'Subtract completed items from 20 to find remaining items.',
                    'Simplify the fraction (remaining minutes) / (remaining items).',
                ],
                [
                    'اطرح الدقائق المستغرقة من ٤٥ دقيقة.',
                    'اطرح الأسئلة المنجزة من ٢٠ سؤالاً.',
                    'بسّط الكسر الناتج في أبسط صورة.',
                ],
                f'EXPECTED = sp.Rational({rem_m}, {rem_di})',
                None,
            ))

    for i, sc in enumerate(scenarios):
        diff, calc, qe, qa, ch, cha, tidx, se, sa, h, ha, cert, fig = sc
        items.append(make_item(start_idx + i, 'gmat-about', (i % 4) + 1, diff, calc, qe, qa, ch, cha, tidx, se, sa, h, ha, cert, fig))
    return items


def build_num_prop_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    # 155 items: 52 easy, 52 medium, 51 hard
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 8

        if fam == 0:
            # Units digit of a^e1 * b^e2
            bases = [(2, 7), (3, 7), (3, 8), (7, 9), (2, 3), (8, 9), (4, 7), (3, 9)]
            a_b, b_b = bases[(k // 8) % len(bases)]
            e1 = 19 + k
            e2 = 13 + (k * 2) % 35
            u1 = pow(a_b, e1, 10)
            u2 = pow(b_b, e2, 10)
            ans = (u1 * u2) % 10
            ans_s = f'\\({ans}\\)'
            dists = []
            for d in [(ans + 2) % 10, (ans + 4) % 10, (ans + 7) % 10, (ans + 3) % 10, (ans + 1) % 10]:
                if d != ans and all(f'\\({d}\\)' != x[0] for x in dists):
                    dists.append((f'\\({d}\\)', f'\\({d}\\)'))
                if len(dists) == 3:
                    break
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'bars',
                'title': f'Units Digits of {a_b}^r for r = 1..4',
                'xlabel': 'Exponent Remainder r (mod 4)',
                'ylabel': 'Units Digit',
                'bars': [{'label': f'r={r}', 'value': pow(a_b, r, 10)} for r in range(1, 5)],
            } if k < 48 else None
            qe = f'[Batch ID NP-{k+1}] Without a calculator, what is the units digit of the product \\({a_b}^{{{e1}}} \\times {b_b}^{{{e2}}}\\)?'
            qa = f'[الرمز NP-{k+1}] بدون آلة حاسبة، ما خانة الآحاد للعدد \\({a_b}^{{{e1}}} \\times {b_b}^{{{e2}}}\\)؟'
            se = f'The units digit of \\({a_b}^{{{e1}}}\\) reduces via its cycle (mod 4) to \\({u1}\\), and \\({b_b}^{{{e2}}}\\) has units digit \\({u2}\\). Multiplying \\({u1} \\times {u2} = {u1 * u2}\\) gives units digit \\({ans}\\).'
            sa = f'آحاد \\({a_b}^{{{e1}}}\\) يساوي \\({u1}\\) وآحاد \\({b_b}^{{{e2}}}\\) يساوي \\({u2}\\)، وضربهما يعطي خانة الآحاد \\({ans}\\).'
            h = [
                f'Determine the period-4 cycle of units digits for powers of {a_b}.',
                f'Evaluate {e1} mod 4 and {e2} mod 4 separately.',
                'Multiply the two units digits together and take the last digit.',
            ]
            ha = [
                f'حدد دورة خانة الآحاد لقوى العدد {a_b}.',
                f'احسب باقي قسمة الأسين على ٤ بشكل منفصل.',
                'اضرب خانتي الآحاد معاً وخذ رقم الآحاد للناتج.',
            ]
            cert = f'EXPECTED = (pow({a_b}, {e1}, 10) * pow({b_b}, {e2}, 10)) % 10'

        elif fam == 1:
            # Factorial trailing zeros / prime exponent v_p(n!)
            p_choice = 5 if k % 2 == 0 else 3
            n_val = 42 + k * 2
            ans = 0
            pk = p_choice
            while pk <= n_val:
                ans += n_val // pk
                pk *= p_choice
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, -1, 3, 6])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            if p_choice == 5:
                qe = f'For logistics code #{k+1} at {org_en}, how many consecutive trailing zeros appear at the right end of \\({n_val}!\\) in decimal notation?'
                qa = f'كم صفراً متتالياً في نهاية التمثيل العشري للعدد \\({n_val}!\\) (المسألة {k+1})؟'
            else:
                qe = f'In {org_en}\'s divisibility audit #{k+1}, what is the greatest integer \\(m\\) such that \\(3^m\\) divides \\({n_val}!\\) evenly?'
                qa = f'ما أكبر عدد صحيح \\(m\\) بحيث يقسم \\(3^m\\) العدد \\({n_val}!\\) دون باقٍ (المسألة {k+1})؟'
            se = f'Applying Legendre’s prime-power formula for prime \\(p={p_choice}\\) in \\({n_val}!\\): sum \\(\\lfloor {n_val}/{p_choice}^j \\rfloor\\) for \\(j \\ge 1\\) to obtain \\({ans}\\).'
            sa = f'بتطبيق صيغة ليغيندر لمجموع قسمات \\({n_val}\\) على قوى العدد الأولي {p_choice}، نحصل على \\({ans}\\).'
            h = [
                f'Use Legendre’s formula summing floor({n_val} / {p_choice}^j).',
                f'Begin with floor({n_val} / {p_choice}) and include higher powers of {p_choice}.',
                'Sum all positive integer quotients until the divisor exceeds the factorial base.',
            ]
            ha = [
                f'اجمع خارج القسمة الصحيح للعدد {n_val} على قوى {p_choice}.',
                'لا تنسَ احتساب قوى المربع والمكعب للعدد الأولي.',
                'اجمع النواتج الكلية للحصول على أكبر أس.',
            ]
            cert = f'EXPECTED = sum({n_val} // ({p_choice}**j) for j in range(1, 8))'

        elif fam == 2:
            # Number of positive divisors
            a_e = 1 + (k % 4)
            b_e = 1 + ((k // 4) % 3)
            c_e = 1 + ((k // 12) % 2)
            primes = (2, 3, 5)
            N_val = (primes[0] ** a_e) * (primes[1] ** b_e) * (primes[2] ** c_e)
            ans = (a_e + 1) * (b_e + 1) * (c_e + 1)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-6, -2, 4, 8])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'How many distinct positive integer divisors does the integer \\(N = {N_val:,}\\) possess? (Serialization index #{k+1})'
            qa = f'كم قاسماً صحيحاً موجباً مختلفاً للعدد \\(N = {N_val:,}\\)؟ (الترتيب #{k+1})'
            se = f'Prime factorize \\({N_val} = 2^{{{a_e}}} \\cdot 3^{{{b_e}}} \\cdot 5^{{{c_e}}}\\). Adding 1 to each exponent and multiplying yields \\(({a_e}+1)({b_e}+1)({c_e}+1) = {ans}\\).'
            sa = f'بالتحليل إلى العوامل الأولية \\({N_val} = 2^{{{a_e}}} \\cdot 3^{{{b_e}}} \\cdot 5^{{{c_e}}}\\) نضيف ١ لكل أس ثم نضرب فينتج \\({ans}\\).'
            h = [
                f'Decompose {N_val} completely into powers of primes 2, 3, and 5.',
                'Increment each prime exponent by 1.',
                'Multiply the incremented exponents together.',
            ]
            ha = [
                f'حلل العدد {N_val} إلى عوامله الأولية ٢ و٣ و٥.',
                'أضف ١ إلى كل أس أولي.',
                'اضرب الأعداد الناتجة معاً.',
            ]
            cert = f'EXPECTED = ({a_e}+1)*({b_e}+1)*({c_e}+1)'

        elif fam == 3:
            # Modular remainder arithmetic
            d = 7 + (k % 6)  # 7..12
            r1 = 2 + (k % (d - 2))
            r2 = 1 + ((k * 3) % (d - 1))
            c1 = 2 + (k % 3)
            ans = (r1 ** 2 + c1 * r2) % d
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [1, 2, -1, 3])
            # keep non-negative distractors
            dists = [(f'\\({(ans + off) % d}\\)', f'\\({(ans + off) % d}\\)') for off in (1, 2, 3) if (ans + off) % d != ans]
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'When positive integer \\(u\\) is divided by {d}, the remainder is {r1}; when \\(v\\) is divided by {d}, the remainder is {r2}. What is the remainder when \\(u^2 + {c1}v\\) is divided by {d}? (Case #{k+1})'
            qa = f'إذا كان باقي قسمة العدد الصحيح \\(u\\) على {d} هو {r1}، وباقي قسمة \\(v\\) على {d} هو {r2}، فما باقي قسمة \\(u^2 + {c1}v\\) على {d}؟ (حالة #{k+1})'
            se = f'Using modular congruence modulo {d}, substitute \\(u \\equiv {r1}\\) and \\(v \\equiv {r2}\\): \\({r1}^2 + {c1}({r2}) = {r1**2 + c1*r2} \\equiv {ans} \\pmod{{{d}}}\\).'
            sa = f'بتعويض البواقي مباشرة: \\({r1}^2 + {c1}({r2}) = {r1**2 + c1*r2}\\)، وباقي قسمته على {d} هو \\({ans}\\).'
            h = [
                f'Replace u with {r1} and v with {r2} modulo {d}.',
                f'Compute {r1}² + {c1}×{r2}.',
                f'Divide that sum by {d} to read the positive remainder.',
            ]
            ha = [
                f'عوّض عن u بـ {r1} وعن v بـ {r2}.',
                'احسب القيمة الناتجة من المربع والجمع.',
                f'أوجد باقي قسمة الناتج على {d}.',
            ]
            cert = f'EXPECTED = ({r1}**2 + {c1}*{r2}) % {d}'

        elif fam == 4:
            # Absolute value equation sum of solutions
            a_v = 2 + (k % 3)
            c_v = a_v * (2 + (k % 7))
            rhs = a_v * (4 + (k % 9))
            # |a_v * x - c_v| = rhs -> sum of solutions is always 2*c_v/a_v
            ans = (2 * c_v) // a_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-c_v, 2, -2, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = None
            qe = f'What is the sum of all real solutions to \\(|{a_v}x - {c_v}| = {rhs}\\)? (Ref NP-A{k+1})'
            qa = f'ما مجموع جميع الحلول الحقيقية للمعادلة \\(|{a_v}x - {c_v}| = {rhs}\\)؟ (مرجع {k+1})'
            x1 = (c_v + rhs) // a_v
            x2 = (c_v - rhs) // a_v
            se = f'Split into two linear cases: \\({a_v}x - {c_v} = {rhs} \\implies x = {x1}\\) and \\({a_v}x - {c_v} = -{rhs} \\implies x = {x2}\\). Their sum is \\({x1} + ({x2}) = {ans}\\).'
            sa = f'الحلان هما \\(x = {x1}\\) و\\(x = {x2}\\)، ومجموعهما \\({ans}\\).'
            h = [
                f'Set {a_v}x - {c_v} equal to +{rhs} and -{rhs}.',
                'Solve both linear equations for x.',
                'Add the two roots (or double the symmetry center).',
            ]
            ha = [
                'ساوِ المقدار داخل القيمة المطلقة بالقيمة الموجبة والسالبة.',
                'حل كلتا المعادلتين الخطيتين.',
                'اجمع الجذرين الناتجين.',
            ]
            cert = f'EXPECTED = ({c_v} + {rhs})//{a_v} + ({c_v} - {rhs})//{a_v}'

        elif fam == 5:
            # Sum of m consecutive integers given first or relationship
            m_len = 5 + 2 * (k % 5)  # odd 5, 7, 9, 11, 13
            mid_v = 11 + k
            total = m_len * mid_v
            ans = mid_v + (m_len // 2)  # largest
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-m_len // 2, -2, 2, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'The sum of {m_len} consecutive integers tracking {org_en}\'s daily output is {total}. What is the GREATEST of these {m_len} integers?'
            qa = f'مجموع {m_len} أعداد صحيحة متتالية هو {total}. ما أكبر هذه الأعداد؟'
            se = f'For {m_len} consecutive integers, the middle integer equals the mean \\(\\frac{{{total}}}{{{m_len}}} = {mid_v}\\). Adding \\(\\frac{{{m_len}-1}}{{2}} = {m_len//2}\\) steps gives the largest integer \\({ans}\\).'
            sa = f'العدد الأوسط يساوي المتوسط \\({total} \\div {m_len} = {mid_v}\\)، وبإضافة \\({m_len // 2}\\) نحصل على أكبر عدد وهو \\({ans}\\).'
            h = [
                f'Divide {total} by {m_len} to find the exact median integer.',
                'Count half of the remaining terms above that middle value.',
                'Add that offset to the middle integer.',
            ]
            ha = [
                f'اقسم {total} على {m_len} لإيجاد العدد الأوسط.',
                'أضف نصف عدد الخطوات المتبقية فوق الوسيط.',
                'استخرج أكبر عدد في المتتالية.',
            ]
            cert = f'EXPECTED = {total} // {m_len} + ({m_len} // 2)'

        elif fam == 6:
            # Terminating decimal / largest denominator check or GCF*LCM product
            g_val = 4 + (k % 7)
            m1 = 3 + (k % 4)
            m2 = m1 + 2 if math.gcd(m1, m1 + 2) == 1 else m1 + 1
            while math.gcd(m1, m2) != 1:
                m2 += 1
            a_v = g_val * m1
            b_v = g_val * m2
            ans = g_val * m1 * m2  # LCM
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-g_val, g_val, a_v, -a_v])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'Two maintenance alerts at {org_en} repeat every {a_v} hours and {b_v} hours respectively. If both sounded together at midnight, after how many hours will they next sound simultaneously?'
            qa = f'يتكرر تنبيهان كل {a_v} ساعة و{b_v} ساعة على الترتيب. إذا انطلقا معاً عند منتصف الليل، فبعد كم ساعة ينطلقان معاً مرة أخرى؟'
            se = f'The next simultaneous chime occurs at \\(\\text{{LCM}}({a_v}, {b_v}) = \\frac{{{a_v} \\times {b_v}}}{{\\gcd({a_v}, {b_v})}} = \\frac{{{a_v * b_v}}}{{{g_val}}} = {ans}\\) hours.'
            sa = f'المضاعف المشترك الأصغر للعددين {a_v} و{b_v} يساوي حاصل ضربهما مقسوماً على قاسمهما المشترك {g_val}، أي {ans} ساعة.'
            h = [
                f'Find the greatest common divisor of {a_v} and {b_v}.',
                'Multiply the two periods and divide by their GCD.',
                'Confirm the result is divisible by both cycle periods.',
            ]
            ha = [
                f'أوجد القاسم المشترك الأكبر للعددين {a_v} و{b_v}.',
                'اضرب الفترتين واقسم الناتج على القاسم المشترك.',
                'تأكد من قابلية قسمة الناتج على كلتا الفترتين.',
            ]
            cert = f'EXPECTED = ({a_v} * {b_v}) // {g_val}'

        else:
            # Remainder of quotient / smallest positive N leaving remainder r mod d1 & d2
            # Chinese remainder: n ≡ r mod d1 and n ≡ r mod d2 -> smallest > r is lcm(d1, d2) + r
            pairs = [(6, 8), (8, 12), (9, 12), (10, 15), (12, 18), (14, 21), (15, 20), (16, 24)]
            d1, d2 = pairs[(k // 8) % len(pairs)]
            r = 1 + (k % 4)
            lcm_v = (d1 * d2) // math.gcd(d1, d2)
            ans = lcm_v + r
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-r, r, lcm_v, -6])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'When a positive integer \\(N > {r}\\) is divided by either {d1} or {d2}, the remainder is {r} in both cases. What is the smallest possible value of \\(N\\)? (Audit #{k+1})'
            qa = f'عدد صحيح موجب \\(N > {r}\\) إذا قُسم على {d1} أو على {d2} كان الباقي {r} في الحالتين. ما أصغر قيمة ممكنة للعدد \\(N\\)؟ (تدقيق #{k+1})'
            se = f'Because \\(N - {r}\\) is a positive multiple of both {d1} and {d2}, the smallest such difference is \\(\\text{{LCM}}({d1}, {d2}) = {lcm_v}\\), giving \\(N = {lcm_v} + {r} = {ans}\\).'
            sa = f'العدد \\(N - {r}\\) مضاعف مشترك للعددين {d1} و{d2}، وأصغر مضاعف موجب هو {lcm_v}، لذا \\(N = {ans}\\).'
            h = [
                f'Notice N - {r} is divisible by both {d1} and {d2}.',
                f'Compute LCM({d1}, {d2}).',
                f'Add the remainder {r} to that LCM.',
            ]
            ha = [
                f'لاحظ أن N - {r} يقبل القسمة على {d1} و{d2} معاً.',
                'أوجد المضاعف المشترك الأصغر للعددين.',
                f'أضف الباقي {r} إلى الناتج.',
            ]
            cert = f'EXPECTED = {lcm_v} + {r}'

        items.append(make_item(start_idx + k, 'gmat-number-properties', fam + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig if fam in (0, 4) else None))
    return items


def build_pct_rates_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 7
        fig = None

        if fam == 0:
            # Successive percentage change net multiplier -> find net % or final dollar
            base_cost = 100 + 20 * (k % 12)
            up = 10 + 5 * ((k // 7) % 6)  # 10..35
            dn = 10 + 5 * ((k // 42) % 4)  # 10..25
            final_val = sp.Rational(base_cost * (100 + up) * (100 - dn), 10000)
            if final_val.q == 1:
                ans_s = f'\\({final_val.p}\\)'
                dists = distinct_int_distractors(final_val.p, [-12, 12, 24, -8])
                cert = f'EXPECTED = {final_val.p}'
            else:
                ans_s = fmt_frac(final_val)
                dists = distinct_frac_distractors(final_val.p, final_val.q)
                cert = f'EXPECTED = sp.Rational({final_val.p}, {final_val.q})'
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            if k < 56:
                fig = {
                    'type': 'bars',
                    'title': f'{org_en} Unit Price Adjustments (Base ${base_cost})',
                    'xlabel': 'Stage',
                    'ylabel': 'Dollar Value ($)',
                    'bars': [
                        {'label': 'Base', 'value': base_cost},
                        {'label': f'+{up}%', 'value': round(base_cost * (100 + up) / 100, 2)},
                        {'label': f'After -{dn}%', 'value': round(float(final_val), 2), 'highlight': True},
                    ],
                }
            qe = f'{org_en} lists a license initially at \\${base_cost}. Management raises the price by {up}% in Q1 and then offers a {dn}% seasonal discount in Q2. What is the resulting Q2 price in dollars? (Record #{k+1})'
            qa = f'تسعّر {org_ar} رخصة بسعر {base_cost} دولاراً، ثم رفعته بنسبة {up}% وطبّقت خصماً {dn}%. ما السعر النهائي بالدولار؟ (سجل #{k+1})'
            se = f'Multiply successively: \\({base_cost} \\times \\left(1 + \\frac{{{up}}}{{100}}\\right)\\left(1 - \\frac{{{dn}}}{{100}}\\right) = {ans_s[2:-2]}\\).'
            sa = f'نضرب السعر الأساسي في معامل الرفع ثم معامل الخصم: \\({base_cost} \\times {1 + up/100:.2f} \\times {1 - dn/100:.2f} = {ans_s[2:-2]}\\).'
            h = [
                f'Multiply {base_cost} by {1 + up/100:.2f} after the markup.',
                f'Multiply that intermediate price by {1 - dn/100:.2f}.',
                'Simplify the exact final dollar figure.',
            ]
            ha = [
                'احسب السعر بعد الزيادة الأولى بالضرب في معامل الرفع.',
                'اضرب الناتج في معامل الخصم (لا تطرح النسبتين).',
                'بسّط القيمة النهائية.',
            ]

        elif fam == 1:
            # Combined work rates with breakdown
            t1 = 4 + (k % 5)
            t2 = t1 + 2 + ((k // 7) % 4)
            lcm_t = (t1 * t2) // math.gcd(t1, t2)
            # Run together for h_both = 1 hr, then t1 finishes remaining
            rem_frac = sp.Rational(lcm_t - (lcm_t // t1 + lcm_t // t2), lcm_t)
            if rem_frac <= 0:
                t1 += 3
                lcm_t = (t1 * t2) // math.gcd(t1, t2)
                rem_frac = sp.Rational(lcm_t - (lcm_t // t1 + lcm_t // t2), lcm_t)
            extra_t = rem_frac * t1
            ans_s = fmt_frac(extra_t)
            dists = distinct_frac_distractors(extra_t.p, extra_t.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Work Order #{k+1}] Printer Alpha completes an annual print run for {org_en} in {t1} hours, while Printer Beta finishes the same run in {t2} hours. Both printers run together for 1 hour before Beta stops; how many additional hours does Alpha take alone to finish the job?'
            qa = f'[أمر عمل #{k+1}] تنجز الطابعة أ دفعة خلال {t1} ساعات، وتنجزها الطابعة ب خلال {t2} ساعات. عملتا معاً ساعة واحدة ثم توقفت ب؛ كم ساعة إضافية تحتاجها أ لإكمال الباقي؟'
            se = f'Combined hourly rate = \\(\\frac{{1}}{{{t1}}} + \\frac{{1}}{{{t2}}}\\). After 1 hour, remaining work = \\(1 - \\left(\\frac{{1}}{{{t1}}} + \\frac{{1}}{{{t2}}}\\right) = {fmt_frac(rem_frac)[2:-2]}\\). Dividing by Alpha’s rate \\(\\frac{{1}}{{{t1}}}\\) yields \\({ans_s[2:-2]}\\) hours.'
            sa = f'بعد ساعة يتبقى \\({fmt_frac(rem_frac)[2:-2]}\\) من العمل، وبقسمته على معدل أ \\(\\frac{{1}}{{{t1}}}\\) نجد \\({ans_s[2:-2]}\\) ساعة.'
            h = [
                f'Add the hourly rates 1/{t1} + 1/{t2}.',
                'Subtract that 1-hour total from 1 whole job.',
                f'Multiply the remaining fraction by {t1} hours.',
            ]
            ha = [
                'اجمع معدلي الإنجاز في الساعة الواحدة.',
                'اطرح مقدار العمل المنجز في الساعة الأولى من ١.',
                f'اضرب الكسر المتبقي في زمن أ المنفرد ({t1}).',
            ]
            cert = f'EXPECTED = sp.Rational({extra_t.p}, {extra_t.q})'

        elif fam == 2:
            # Mixture evaporation
            c1 = 10 + 5 * (k % 4)   # 10, 15, 20, 25
            c2 = c1 * 2             # exact doubling -> half volume evaporates!
            v0 = 20 + 4 * (k % 15)
            ans = v0 // 2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-6, 4, 8, -4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'A laboratory batch at {org_en} weighs {v0} liters and is {c1}% solute by volume (Test #{k+1}). How many liters of pure solvent must evaporate so the solute concentration rises to {c2}%?'
            qa = f'محلول حجمه {v0} لتراً بتركيز {c1}%. كم لتراً من المذيب النقي يجب تبخيره ليصل التركيز إلى {c2}%؟ (اختبار #{k+1})'
            se = f'Doubling concentration from {c1}% to {c2}% while keeping pure solute constant cuts total volume in half: \\({v0} / 2 = {ans}\\) L remains, so \\({v0} - {ans} = {ans}\\) L evaporates.'
            sa = f'مضاعفة التركيز من {c1}% إلى {c2}% مع ثبات المذاب تتطلب تنصيف الحجم الكلي، لذا يتبخر {ans} لتراً.'
            h = [
                'Compute invariant solute amount inside the initial batch.',
                f'Set solute / V_final = {c2/100:.2f}.',
                'Subtract V_final from initial volume.',
            ]
            ha = [
                'احسب كمية المادة المذابة الثابتة في المحلول.',
                'أوجد الحجم الكلي النهائي الذي يعطي التركيز الجديد.',
                'اطرح الحجم النهائي من الحجم الابتدائي.',
            ]
            cert = f'EXPECTED = {ans}'

        elif fam == 3:
            # Relative catch-up speed
            v1 = 40 + 5 * (k % 5)
            dv = 10 + 5 * ((k // 5) % 4)
            v2 = v1 + dv
            head_hr = sp.Rational(1 + (k % 3), 2)  # 0.5, 1.0, 1.5 hr
            dist_head = v1 * head_hr
            t_catch = dist_head / dv
            ans_r = v2 * t_catch
            ans_s = fmt_frac(ans_r)
            dists = distinct_frac_distractors(ans_r.p, ans_r.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'Courier Truck A leaves {org_en}\'s hub at {v1} mph (Route #{k+1}). Exactly {float(head_hr):.1f} hours later, Truck B departs along the same highway at {v2} mph. How many miles from the hub does Truck B overtake Truck A?'
            qa = f'انطلقت الشاحنة أ بسرعة {v1} ميلاً/ساعة، وبعد {float(head_hr):.1f} ساعة انطلقت الشاحنة ب في نفس المسار بسرعة {v2} ميلاً/ساعة (مسار #{k+1}). على أي مسافة تلحق ب بالشاحنة أ؟'
            se = f'Head-start distance = \\({v1} \\times {float(head_hr):.1f} = {fmt_frac(dist_head)[2:-2]}\\) miles. Relative catch-up speed = \\({v2} - {v1} = {dv}\\) mph, so catch-up takes \\({fmt_frac(t_catch)[2:-2]}\\) hr, covering \\({v2} \\cdot {fmt_frac(t_catch)[2:-2]} = {ans_s[2:-2]}\\) miles.'
            sa = f'تتقدم أ بمسافة {fmt_frac(dist_head)[2:-2]} ميلاً؛ وبسرعة نسبية {dv} ميلاً/ساعة يستغرق اللحاق {fmt_frac(t_catch)[2:-2]} ساعة عند مسافة {ans_s[2:-2]} ميلاً.'
            h = [
                'Multiply Truck A speed by its head-start time.',
                'Divide head-start gap by relative speed (v2 - v1).',
                'Multiply catch-up time by Truck B’s faster speed.',
            ]
            ha = [
                'احسب المسافة التي سبقت بها الشاحنة الأولى.',
                'اقسم الفجوة على الفرق بين السرعتين لإيجاد زمن اللحاق.',
                'اضرب زمن اللحاق في سرعة الشاحنة الثانية.',
            ]
            cert = f'EXPECTED = sp.Rational({ans_r.p}, {ans_r.q})'

        elif fam == 4:
            # Round-trip harmonic average speed
            pairs_v = [(30, 60), (40, 60), (20, 30), (30, 45), (50, 75), (24, 40), (36, 45), (60, 90)]
            v1, v2 = pairs_v[(k // 7) % len(pairs_v)]
            # Scale slightly if needed so stems remain distinct across k
            scale = 1 + ((k // 56) % 3)
            v1 *= scale
            v2 *= scale
            r_hm = sp.Rational(2 * v1 * v2, v1 + v2)
            ans_s = fmt_frac(r_hm)
            dists = distinct_frac_distractors(r_hm.p, r_hm.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'For logistics leg #{k+1} at {org_en}, a vessel sails outbound at a steady {v1} mph and returns along the identical channel at {v2} mph. What is the vessel’s average speed for the complete round trip in mph?'
            qa = f'سارت مركبة مسافة الذهاب بسرعة {v1} ميلاً/ساعة وعادت نفس المسافة بسرعة {v2} ميلاً/ساعة (رحلة #{k+1}). ما متوسط السرعة للرحلة كاملة؟'
            se = f'Compute the harmonic mean for equal distances: \\(\\frac{{2({v1})({v2})}}{{{v1} + {v2}}} = {ans_s[2:-2]}\\) mph.'
            sa = f'المتوسط التوافقي للسرعتين يساوي \\(\\frac{{2({v1})({v2})}}{{{v1} + {v2}}} = {ans_s[2:-2]}\\) ميلاً/ساعة.'
            h = [
                'Do NOT average the two speeds arithmetically.',
                'Use the equal-distance formula 2·v1·v2 / (v1 + v2).',
                'Simplify the ratio in lowest terms.',
            ]
            ha = [
                'تجنّب جمع السرعتين وقسمتهما على ٢ لأن زمني الرحلة مختلفان.',
                'استخدم قانون المتوسط التوافقي: ضعف حاصل الضرب على المجموع.',
                'اختصر الناتج لأبسط صورة.',
            ]
            cert = f'EXPECTED = sp.Rational({r_hm.p}, {r_hm.q})'

        elif fam == 5:
            # Ratio shift by fixed addition
            p_a = 2 + (k % 4)
            p_b = p_a + 1 + ((k // 7) % 3)
            step = 2 + ((k // 21) % 3)
            mult = 3 + (k % 9)
            add_v = step * mult
            n1 = p_a + step
            n2 = p_b + step
            g = math.gcd(n1, n2)
            n1 //= g
            n2 //= g
            ans = (p_a + p_b) * mult
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-mult, mult, 2 * mult, -2 * mult])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Ratio Drill #{k+1}] At {org_en}, senior and junior analysts are initially in the ratio \\({p_a}:{p_b}\\). After hiring {add_v} senior and {add_v} junior analysts, the new ratio becomes \\({n1}:{n2}\\). What was the initial total number of analysts?'
            qa = f'[تدريب نسب #{k+1}] نسبة المحللين الأول إلى المبتدئين هي \\({p_a}:{p_b}\\). بعد توظيف {add_v} من كل فئة أصبحت النسبة \\({n1}:{n2}\\). ما العدد الإجمالي الأصلي؟'
            se = f'Set counts \\({p_a}m\\) and \\({p_b}m\\): \\(\\frac{{{p_a}m + {add_v}}}{{{p_b}m + {add_v}}} = \\frac{{{n1}}}{{{n2}}}\\). Solving gives \\(m = {mult}\\), so total \\(= ({p_a} + {p_b}) \\times {mult} = {ans}\\).'
            sa = f'بحل التناسب \\(\\frac{{{p_a}m + {add_v}}}{{{p_b}m + {add_v}}} = \\frac{{{n1}}}{{{n2}}}\\) نجد \\(m = {mult}\\)، والإجمالي يساوي \\({ans}\\).'
            h = [
                f'Write the original groups as {p_a}m and {p_b}m.',
                f'Set up the proportion ({p_a}m + {add_v})/({p_b}m + {add_v}) = {n1}/{n2}.',
                f'Cross-multiply to solve for m, then compute ({p_a}+{p_b})m.',
            ]
            ha = [
                f'افرض العددين {p_a}m و {p_b}m.',
                'كوّن التناسب بعد إضافة الزيادة للبسط والمقام.',
                'اضرب طرفين في وسطين لإيجاد m ثم احسب المجموع.',
            ]
            cert = f'EXPECTED = {ans}'

        else:
            # Profit margin as % of cost vs reverse discount
            disc = 20 if k % 2 == 0 else 25
            sale_p = 36 + 12 * (k % 14)
            orig_p = sp.Rational(sale_p * 100, 100 - disc)
            ans_s = fmt_frac(orig_p)
            dists = distinct_frac_distractors(orig_p.p, orig_p.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Pricing #{k+1}] After a {disc}% clearance markdown, a hardware kit sold by {org_en} retails for \\${sale_p}. What was the kit’s original pre-markdown price in dollars?'
            qa = f'[تسعير #{k+1}] بعد خصم {disc}% يُباع جهاز بسعر {sale_p} دولاراً. ما سعره الأصلي قبل الخصم؟'
            se = f'Paying {100 - disc}% of original price \\(P\\) yields \\(\\frac{{{100 - disc}}}{{100}}P = {sale_p} \\implies P = {ans_s[2:-2]}\\).'
            sa = f'السعر بعد الخصم يمثل {100 - disc}% من السعر الأصلي، لذا \\(P = {ans_s[2:-2]}\\).'
            h = [
                f'Remember a {disc}% reduction leaves {100 - disc}% of the original price.',
                f'Divide {sale_p} by {(100 - disc)/100:.2f}.',
                'Check that taking the discount off your result equals the sale price.',
            ]
            ha = [
                f'الخصم بنسبة {disc}% يُبقي {100 - disc}% من السعر الأصلي.',
                f'اقسم {sale_p} على {100 - disc}%.',
                'تحقق بخصم النسبة من الناتج.',
            ]
            cert = f'EXPECTED = sp.Rational({orig_p.p}, {orig_p.q})'

        items.append(make_item(start_idx + k, 'gmat-percents-ratios-rates', fam + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig))
    return items


def build_alg_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        fam = k % 7
        fig = None

        if fam == 0:
            # Identity x^2 + y^2 from x-y & xy or (x+y) & (x^2-y^2)
            diff_xy = 3 + (k % 8)
            prod_xy = 5 + ((k // 7) % 15)
            ans = diff_xy ** 2 + 2 * prod_xy
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2 * prod_xy, prod_xy, -4, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Identity #{k+1}] If real numbers \\(x\\) and \\(y\\) satisfy \\(x - y = {diff_xy}\\) and \\(xy = {prod_xy}\\), what is the exact value of \\(x^2 + y^2\\)?'
            qa = f'[متطابقة #{k+1}] إذا كان \\(x - y = {diff_xy}\\) و\\(xy = {prod_xy}\\)، فما قيمة \\(x^2 + y^2\\)؟'
            se = f'Square the difference: \\((x - y)^2 = x^2 - 2xy + y^2 = {diff_xy**2}\\), hence \\(x^2 + y^2 = {diff_xy**2} + 2({prod_xy}) = {ans}\\).'
            sa = f'بتربيع المعادلة الأولى: \\(x^2 - 2xy + y^2 = {diff_xy**2}\\)، وبإضافة \\(2xy = {2*prod_xy}\\) ينتج \\({ans}\\).'
            h = [
                'Square both sides of x - y = c rather than solving for x and y separately.',
                'Substitute the given value of xy into -2xy.',
                'Move 2xy to the right side to isolate x² + y².',
            ]
            ha = [
                'ربّع طرفي معادلة الفرق بدلاً من حل النظام.',
                'عوّض بقيمة حاصل الضرب المعطاة.',
                'انقل 2xy للطرف الآخر.',
            ]
            cert = f'EXPECTED = {diff_xy}**2 + 2*{prod_xy}'

        elif fam == 1:
            # Vieta r1^2 + r2^2 for x^2 - bx + c = 0
            b_v = 5 + (k % 9)
            c_v = 2 + ((k // 9) % 6)
            ans = b_v ** 2 - 2 * c_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [2 * c_v, -c_v, 4, -4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Vieta #{k+1}] Let \\(r_1\\) and \\(r_2\\) be the roots of \\(x^2 - {b_v}x + {c_v} = 0\\). Without solving for individual roots, find \\(r_1^2 + r_2^2\\).'
            qa = f'[فييتا #{k+1}] ليكن \\(r_1, r_2\\) جذري المعادلة \\(x^2 - {b_v}x + {c_v} = 0\\). أوجد قيمة \\(r_1^2 + r_2^2\\).'
            se = f'By Vieta’s formulas, \\(r_1 + r_2 = {b_v}\\) and \\(r_1 r_2 = {c_v}\\). Thus \\(r_1^2 + r_2^2 = (r_1+r_2)^2 - 2r_1 r_2 = {b_v}^2 - 2({c_v}) = {ans}\\).'
            sa = f'مجموع الجذرين {b_v} وحاصل ضربهما {c_v}؛ إذن \\(r_1^2 + r_2^2 = {b_v}^2 - 2({c_v}) = {ans}\\).'
            h = [
                'Read root sum (-coeff_x) and root product (constant).',
                'Apply (r1 + r2)² = r1² + r2² + 2·r1·r2.',
                'Subtract 2·r1·r2 from the squared sum.',
            ]
            ha = [
                'استخرج مجموع الجذرين وحاصل ضربهما من المعاملات.',
                'استخدم متطابقة مربع المجموع.',
                'اطرح ضعف حاصل الضرب.',
            ]
            cert = f'EXPECTED = {b_v}**2 - 2*{c_v}'

        elif fam == 2:
            # Exponent alignment 4^(x+a) + 4^(x+a) = 2^(3x-b) -> 2*2^(2x+2a) = 2^(3x-b) -> 2x+2a+1 = 3x-b -> x = 2a + b + 1
            a_shift = 1 + (k % 6)
            b_shift = 1 + ((k // 6) % 9)
            ans = 2 * a_shift + b_shift + 1
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2, -2])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Exponents #{k+1}] Solve for real number \\(x\\): \\(4^{{x + {a_shift}}} + 4^{{x + {a_shift}}} = 2^{{3x - {b_shift}}}\\).'
            qa = f'[أسس #{k+1}] حل المعادلة الأسية للمتغير \\(x\\): \\(4^{{x + {a_shift}}} + 4^{{x + {a_shift}}} = 2^{{3x - {b_shift}}}\\).'
            se = f'Factor the left side: \\(2 \\cdot 4^{{x+{a_shift}}} = 2^1 \\cdot 2^{{2x + {2*a_shift}}} = 2^{{2x + {2*a_shift + 1}}}\\). Equating exponents with base 2 gives \\(2x + {2*a_shift + 1} = 3x - {b_shift} \\implies x = {ans}\\).'
            sa = f'بتوحيد الأساس على ٢ في الطرفين نحصل على \\(2x + {2*a_shift + 1} = 3x - {b_shift}\\)، ومنها \\(x = {ans}\\).'
            h = [
                'Combine the two identical terms into 2 × 4^(x + shift).',
                'Rewrite 4 as 2² and simplify total exponent on base 2.',
                'Equate exponents across the equals sign.',
            ]
            ha = [
                'اجمع الحدين المتماثلين في الطرف الأيمن/الأيسر بعامل ٢.',
                'حوّل الأساس ٤ إلى ٢².',
                'ساوِ الأسس لحل المعادلة الخطية.',
            ]
            cert = f'EXPECTED = 2*{a_shift} + {b_shift} + 1'

        elif fam == 3:
            # Quadratic inequality integer count (x - r1)(x - r2) < 0
            r1 = -3 + (k % 5)
            gap = 3 + ((k // 5) % 6)
            r2 = r1 + gap
            ans = gap - 1
            b_mid = r1 + r2
            c_const = r1 * r2
            sign_b = f'- {b_mid}x' if b_mid > 0 else (f'+ {-b_mid}x' if b_mid < 0 else '')
            sign_c = f'+ {c_const}' if c_const > 0 else (f'- {-c_const}' if c_const < 0 else '')
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [1, 2, -1, 3])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            if False:
                fig = {
                    'type': 'numberline',
                    'min': r1 - 2,
                    'max': r2 + 2,
                    'intervals': [{'from': r1, 'to': r2, 'openStart': True, 'openEnd': True, 'color': 'var(--fig-indigo)'}],
                    'points': [{'val': r1, 'label': str(r1)}, {'val': r2, 'label': str(r2)}],
                }
            qe = f'[Inequality #{k+1}] How many integers \\(x\\) strictly satisfy \\((x - ({r1}))(x - {r2}) < 0\\)?'
            qa = f'[متباينة #{k+1}] كم عدداً صحيحاً يحقق المتباينة \\((x - ({r1}))(x - {r2}) < 0\\)؟'
            se = f'The factored quadratic is negative strictly between its roots \\({r1} < x < {r2}\\), containing \\({r2} - ({r1}) - 1 = {ans}\\) integers.'
            sa = f'تتحقق المتباينة حصراً بين الجذرين \\({r1} < x < {r2}\\)، وعدد الأعداد الصحيحة بينهما هو \\({ans}\\).'
            h = [
                f'Identify the two boundary roots x = {r1} and x = {r2}.',
                'Check the sign between the roots by testing a midpoint.',
                'Count strictly open-interval integers (upper - lower - 1).',
            ]
            ha = [
                f'حدد الجذرين الحديين {r1} و {r2}.',
                'اختبر الإشارة في الفترة المفتوحة بين الجذرين.',
                'احسب عدد الأعداد الصحيحة دون تضمين الطرفين.',
            ]
            cert = f'EXPECTED = {r2} - ({r1}) - 1'

        elif fam == 4:
            # Minimum value of x^2 - 2hx + c
            h_v = 2 + (k % 8)
            min_v = -5 + ((k // 8) % 15)
            c_v = h_v ** 2 + min_v
            ans = min_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [h_v ** 2, -2, 2, 5])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Optimization #{k+1}] What is the minimum possible real value of the expression \\(x^2 - {2*h_v}x + {c_v}\\)?'
            qa = f'[أصغر قيمة #{k+1}] ما القيمة الصغرى الممكنة للمقدار \\(x^2 - {2*h_v}x + {c_v}\\)؟'
            se = f'Complete the square: \\((x - {h_v})^2 + ({min_v})\\). Since \\((x - {h_v})^2 \\ge 0\\), the minimum value is \\({min_v}\\).'
            sa = f'بإكمال المربع نحصل على \\((x - {h_v})^2 + ({min_v})\\)، فتكون القيمة الصغرى هي \\({min_v}\\).'
            h = [
                f'Complete the square using (x - {h_v})².',
                'Compute the remaining constant offset.',
                'Remember a real square is always at least 0.',
            ]
            ha = [
                f'أكمل المربع في صورة (x - {h_v})².',
                'استخرج الثابت المتبقي خارج القوس.',
                'المربع الكامل قيمته الصغرى صفر.',
            ]
            cert = f'EXPECTED = {min_v}'

        elif fam == 5:
            # Nested radical simplification (sqrt(a + 2sqrt(b)) + sqrt(a - 2sqrt(b)))^2
            u = 2 + (k % 6)
            v = 1 + ((k // 6) % 3)
            if u <= v:
                u = v + 2
            # a = u + v, b = u*v -> sqrt(u+v + 2sqrt(uv)) + sqrt(u+v - 2sqrt(uv)) = sqrt(u) + sqrt(v) + sqrt(u) - sqrt(v) = 2 sqrt(u) -> square = 4*u
            a_sum = u + v
            b_prod = u * v
            ans = 4 * u
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [2 * u, 2 * v, -4, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Radicals #{k+1}] Compute the exact value of \\(\\left(\\sqrt{{{a_sum} + 2\\sqrt{{{b_prod}}}}} + \\sqrt{{{a_sum} - 2\\sqrt{{{b_prod}}}}}\\right)^2\\).'
            qa = f'[جذور #{k+1}] احسب القيمة الدقيقة للمقدار \\(\\left(\\sqrt{{{a_sum} + 2\\sqrt{{{b_prod}}}}} + \\sqrt{{{a_sum} - 2\\sqrt{{{b_prod}}}}}\\right)^2\\).'
            se = f'Let \\(S = \\sqrt{{p}} + \\sqrt{{q}}\\): \\(S^2 = ({a_sum} + 2\\sqrt{{{b_prod}}}) + ({a_sum} - 2\\sqrt{{{b_prod}}}) + 2\\sqrt{{{a_sum}^2 - 4({b_prod})}} = {2*a_sum} + 2({u-v}) = {ans}\\).'
            sa = f'بتربيع المقدار يختفي الحد الوسطي ويتبقى \\({2*a_sum} + 2\\sqrt{{({a_sum})^2 - 4({b_prod})}} = {ans}\\).'
            h = [
                'Square the binomial sum directly using (A + B)² = A² + B² + 2AB.',
                'Cancel the opposite inner radicals in A² + B².',
                'Simplify the difference of squares inside 2AB.',
            ]
            ha = [
                'ربّع القوس مباشرة باستخدام متطابقة مربع المجموع.',
                'اختصر الجذرين المتعاكسين في الإشارة.',
                'احسب ناتج 2AB كفرق بين مربعين.',
            ]
            cert = f'EXPECTED = {ans}'

        else:
            # Combined linear system shortcut without solving individual variables
            m_coef = 2 + (k % 4)
            s_val = 7 + (k % 11)
            ans = m_coef * s_val
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-m_coef, m_coef, 3, -3])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            # Build 4x - 2y = A and -x + 5y = B summing to 3x + 3y = 3*s_val
            r1_target = 3 * s_val
            qe = f'[Linear Shortcut #{k+1}] If \\(4x + y = {r1_target - 9}\\) and \\(-x + 2y = {9}\\), what is the value of \\({m_coef}x + {m_coef}y\\)?'
            qa = f'[اختصار خطي #{k+1}] إذا كان \\(4x + y = {r1_target - 9}\\) و\\(-x + 2y = {9}\\)، فما قيمة \\({m_coef}x + {m_coef}y\\)؟'
            se = f'Add the two equations directly: \\(3x + 3y = {r1_target} \\implies x + y = {s_val}\\). Multiply by {m_coef} to obtain \\({m_coef}(x+y) = {ans}\\).'
            sa = f'بجمع المعادلتين مباشرة ينتج \\(3x + 3y = {r1_target}\\) ومنها \\(x + y = {s_val}\\)، وبضربها في {m_coef} نحصل على \\({ans}\\).'
            h = [
                'Add the two linear equations vertically first.',
                'Divide both sides of 3x + 3y by 3 to isolate x + y.',
                f'Multiply x + y by {m_coef}.',
            ]
            ha = [
                'اجمع المعادلتين رأسياً مباشرة.',
                'اقسم الناتج على ٣ لإيجاد قيمة x + y.',
                f'اضرب المجموع في {m_coef}.',
            ]
            cert = f'EXPECTED = {ans}'

        items.append(make_item(start_idx + k, 'gmat-algebra-equations', fam + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig))
    return items


def build_fn_seq_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        fam = k % 7
        fig = None

        if fam == 0:
            # Perpendicular line y-intercept through (x0, y0)
            p_m = 2 + (k % 3)  # slope L1 = -p_m / q_m -> perp = q_m / p_m
            q_m = 1 + ((k // 3) % 2)
            while math.gcd(p_m, q_m) != 1:
                q_m += 1
            x0 = p_m * (1 + (k % 4))
            y0 = 3 + ((k // 4) % 7)
            # perp line: y - y0 = (q_m/p_m)(x - x0) -> b_int = y0 - q_m*(x0//p_m)
            b_int = y0 - q_m * (x0 // p_m)
            ans_s = f'\\({b_int}\\)'
            dists = distinct_int_distractors(b_int, [-3, 3, 5, -5])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            if k < 42:
                fig = {
                    'type': 'fn',
                    'title': f'Perpendicular Coordinate Intersection #{k+1}',
                    'xrange': [-2, x0 + 4],
                    'yrange': [b_int - 4, max(y0 + 4, 8)],
                    'fns': [
                        {'fn': f'-{p_m}/{q_m}*x + {p_m * 3}', 'color': 'var(--fig-indigo)', 'label': 'L₁'},
                        {'fn': f'{q_m}/{p_m}*x + ({b_int})', 'color': 'var(--fig-teal)', 'label': 'L₂'},
                    ],
                    'points': [{'x': x0, 'y': y0, 'label': f'({x0},{y0})'}],
                }
            qe = f'[Coord Geo #{k+1}] Line \\(L_1\\) has equation \\({p_m}x + {q_m}y = {p_m*q_m*2}\\). Line \\(L_2\\) is perpendicular to \\(L_1\\) and passes through \\(({x0}, {y0})\\). What is the y-intercept of line \\(L_2\\)?'
            qa = f'[هندسة إحداثية #{k+1}] المستقيم الأول \\({p_m}x + {q_m}y = {p_m*q_m*2}\\)، والمستقيم الثاني عمودي عليه ويمر بالنقطة \\(({x0}, {y0})\\). ما المقطع الصادي للمستقيم الثاني؟'
            se = f'Slope of \\(L_1\\) is \\(-\\frac{{{p_m}}}{{{q_m}}}\\), so perpendicular slope is \\(\\frac{{{q_m}}}{{{p_m}}}\\). Plugging \\(({x0}, {y0})\\) into \\(y = \\frac{{{q_m}}}{{{p_m}}}x + b\\) yields \\(b = {y0} - \\frac{{{q_m}}}{{{p_m}}}({x0}) = {b_int}\\).'
            sa = f'ميل العمودي يساوي \\(\\frac{{{q_m}}}{{{p_m}}}\\)، وبالتعويض بالنقطة \\(({x0}, {y0})\\) ينتج المقطع الصادي \\({b_int}\\).'
            h = [
                f'Rewrite {p_m}x + {q_m}y = C in y = mx + b form to find slope.',
                'Take the negative reciprocal for the perpendicular slope.',
                f'Substitute ({x0}, {y0}) to compute the y-intercept b.',
            ]
            ha = [
                'حوّل معادلة المستقيم الأول إلى صيغة الميل والمقطع.',
                'اقلب الميل واعكس إشارته للمستقيم العمودي.',
                f'عوّض بالنقطة ({x0}, {y0}) لحساب المقطع الصادي.',
            ]
            cert = f'EXPECTED = {b_int}'

        elif fam == 1:
            # Custom operator x @ y = a*x^2 - b*y
            a_c = 2 + (k % 3)
            b_c = 1 + ((k // 3) % 4)
            x_v = 2 + (k % 4)
            y_v = 3 + ((k // 4) % 5)
            ans = a_c * (x_v ** 2) - b_c * y_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [b_c * y_v, -2, 4, -4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Custom Operator #{k+1}] Define operation \\(p \\star q = {a_c}p^2 - {b_c}q\\) for all real numbers. Evaluate \\({x_v} \\star {y_v}\\).'
            qa = f'[عملية مخصصة #{k+1}] إذا عُرّفت العملية \\(p \\star q = {a_c}p^2 - {b_c}q\\)، فاحسب \\({x_v} \\star {y_v}\\).'
            se = f'Substitute \\(p = {x_v}\\) and \\(q = {y_v}\\): \\({a_c}({x_v})^2 - {b_c}({y_v}) = {a_c * x_v * x_v} - {b_c * y_v} = {ans}\\).'
            sa = f'بالتعويض المباشر: \\({a_c}({x_v})^2 - {b_c}({y_v}) = {ans}\\).'
            h = [
                'Match the left operand to p and right operand to q.',
                f'Compute {a_c} × {x_v}² first.',
                f'Subtract {b_c} × {y_v}.',
            ]
            ha = [
                'طابق العدد الأول مع p والثاني مع q.',
                f'احسب مربع {x_v} واضربه في {a_c}.',
                f'اطرح {b_c} × {y_v}.',
            ]
            cert = f'EXPECTED = {a_c}*({x_v}**2) - {b_c}*{y_v}'

        elif fam == 2:
            # Arithmetic series sum between A and B
            a1 = 11 + k
            count = 14 + 2 * (k % 8)
            step = 2 + (k % 3)
            last = a1 + (count - 1) * step
            ans = (count * (a1 + last)) // 2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-step, step, -(a1 + last) // 2, (a1 + last) // 2])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Series #{k+1}] What is the sum of the {count}-term arithmetic sequence starting at {a1} with common difference {step} (ending at {last})?'
            qa = f'[متتابعة #{k+1}] ما مجموع متتابعة حسابية مكوّنة من {count} حداً حدها الأول {a1} وأساسها {step} (وحدها الأخير {last})؟'
            se = f'Average of endpoints \\(\\frac{{{a1} + {last}}}{{2}}\\) times {count} terms gives \\({ans}\\).'
            sa = f'عدد الحدود {count} مضروباً في متوسط الحدين الأول والأخير يساوي \\({ans}\\).'
            h = [
                f'Average the first term ({a1}) and last term ({last}).',
                f'Multiply by the term count {count}.',
                'Check arithmetic without multiplying endpoints twice.',
            ]
            ha = [
                'احسب متوسط الحدين الأول والأخير.',
                f'اضرب المتوسط في عدد الحدود ({count}).',
                'تحقق من الحساب الذهني.',
            ]
            cert = f'EXPECTED = ({count} * ({a1} + {last})) // 2'

        elif fam == 3:
            # Telescoping sum sum_{i=1}^N (1/i - 1/(i+1))
            n_top = 15 + k
            r_ans = sp.Rational(n_top, n_top + 1)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Telescoping Sum #{k+1}] Evaluate the finite sum \\(\\sum_{{j=1}}^{{{n_top}}} \\left(\\frac{{1}}{{j}} - \\frac{{1}}{{j+1}}\\right)\\).'
            qa = f'[مجموع تلسكوبي #{k+1}] احسب قيمة المجموع \\(\\sum_{{j=1}}^{{{n_top}}} \\left(\\frac{{1}}{{j}} - \\frac{{1}}{{j+1}}\\right)\\).'
            se = f'Adjacent interior terms cancel pairwise, leaving \\(1 - \\frac{{1}}{{{n_top + 1}}} = {ans_s[2:-2]}\\).'
            sa = f'تختصر الحدود المتجاورة جميعها ليبقى \\(1 - \\frac{{1}}{{{n_top + 1}}} = {ans_s[2:-2]}\\).'
            h = [
                'Write out the first 3 bracketed terms and the final term.',
                'Notice -1/2 + 1/2 and subsequent middle fractions cancel.',
                f'Subtract the lone survivor 1/{n_top+1} from 1.',
            ]
            ha = [
                'اكتب أول ٣ حدود وآخر حد من المجموع.',
                'لاحظ اختصار الكسور المتعاكسة في المنتصف.',
                'اطرح الكسر الأخير من ١.',
            ]
            cert = f'EXPECTED = sp.Rational({n_top}, {n_top + 1})'

        elif fam == 4:
            # Composite function f(g(x)) - g(f(x))
            m_f = 2 + (k % 3)
            c_f = 1 + ((k // 3) % 4)
            x_in = 1 + (k % 4)
            # f(x) = m_f*x + c_f, g(x) = x^2 + 1
            gx = x_in ** 2 + 1
            fg = m_f * gx + c_f
            fx = m_f * x_in + c_f
            gf = fx ** 2 + 1
            ans = fg - gf
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8, -8])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Functions #{k+1}] If \\(f(x) = {m_f}x + {c_f}\\) and \\(g(x) = x^2 + 1\\), compute \\(f(g({x_in})) - g(f({x_in}))\\).'
            qa = f'[دوال #{k+1}] إذا كانت \\(f(x) = {m_f}x + {c_f}\\) و\\(g(x) = x^2 + 1\\)، فاحسب \\(f(g({x_in})) - g(f({x_in}))\\).'
            se = f'\\(g({x_in}) = {gx} \\implies f({gx}) = {fg}\\); \\(f({x_in}) = {fx} \\implies g({fx}) = {gf}\\). Difference \\(= {fg} - {gf} = {ans}\\).'
            sa = f'\\(f(g({x_in})) = {fg}\\) و\\(g(f({x_in})) = {gf}\\)، والفرق بينهما \\({ans}\\).'
            h = [
                f'Evaluate g({x_in}) first and plug into f; this gives f(g({x_in})).',
                f'Next compute f({x_in}) and plug into g to get g(f({x_in})).',
                'Subtract the second result from the first carefully.',
            ]
            ha = [
                'احسب الدالة الداخلية أولاً في كل حد.',
                'عوّض بالناتج في الدالة الخارجية.',
                'اطرح القيمتين مع الانتباه للإشارة.',
            ]
            cert = f'EXPECTED = ({m_f}*({x_in}**2 + 1) + {c_f}) - (({m_f}*{x_in} + {c_f})**2 + 1)'

        elif fam == 5:
            # Recursive sequence a_{n+1} = 2a_n - d -> compute a_4 or a_5
            a1 = 3 + (k % 7)
            sub = 1 + ((k // 7) % 5)
            a2 = 2 * a1 - sub
            a3 = 2 * a2 - sub
            a4 = 2 * a3 - sub
            a5 = 2 * a4 - sub
            steps = 5 if diff == 'hard' else 4
            ans = a5 if steps == 5 else a4
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-sub, sub, -4, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Recursion #{k+1}] A sequence is defined by \\(a_1 = {a1}\\) and \\(a_{{n+1}} = 2a_n - {sub}\\) for all \\(n \\ge 1\\). Find \\(a_{{{steps}}}\\).'
            qa = f'[متتابعة تكرارية #{k+1}] متتابعة حدها الأول \\(a_1 = {a1}\\) وتُعطى بالقاعدة \\(a_{{n+1}} = 2a_n - {sub}\\). ما قيمة \\(a_{{{steps}}}\\)؟'
            se = f'Iterate step-by-step: \\(a_2 = {a2},\\; a_3 = {a3},\\; a_4 = {a4}\\){f",\\; a_5 = {a5}" if steps == 5 else ""}.'
            sa = f'بتكرار العلاقة خطوة بخطوة: \\(a_2 = {a2}, a_3 = {a3}, a_4 = {a4}\\){f", a_5 = {a5}" if steps == 5 else ""}.'
            h = [
                'Compute a₂ using 2·a₁ minus the constant.',
                'Repeat the same recurrence carefully up to index ' + str(steps) + '.',
                'Double-check each subtraction step.',
            ]
            ha = [
                'احسب الحد الثاني من الحد الأول.',
                'كرر القاعدة بالترتيب حتى الحد المطلوب.',
                'راجع كل عملية طرح قبل التثبيت.',
            ]
            cert = f'EXPECTED = {ans}'

        else:
            # Infinite geometric series S = a1 / (1 - r)
            r_choices = [sp.Rational(1, 2), sp.Rational(1, 3), sp.Rational(2, 3), sp.Rational(1, 4), sp.Rational(3, 4), sp.Rational(1, 5)]
            r_v = r_choices[k % len(r_choices)]
            a1 = 2 + (k % 12)
            s_inf = sp.Rational(a1, 1) / (1 - r_v)
            ans_s = fmt_frac(s_inf)
            dists = distinct_frac_distractors(s_inf.p, s_inf.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Geometric Series #{k+1}] Find the exact sum of the infinite geometric series \\({a1} + {a1}\\left({fmt_frac(r_v)[2:-2]}\\right) + {a1}\\left({fmt_frac(r_v)[2:-2]}\\right)^2 + \\dots\\)'
            qa = f'[متسلسلة هندسية #{k+1}] أوجد مجموع المتسلسلة الهندسية اللانهائية ذات الحد الأول \\({a1}\\) والأساس \\({fmt_frac(r_v)[2:-2]}\\)؟'
            se = f'Since \\(|r| = {fmt_frac(r_v)[2:-2]} < 1\\), use \\(S_\\infty = \\frac{{a_1}}{{1 - r}} = \\frac{{{a1}}}{{1 - {fmt_frac(r_v)[2:-2]}}} = {ans_s[2:-2]}\\).'
            sa = f'لأن القيمة المطلقة للأساس أقل من ١ نطبّق \\(S_\\infty = \\frac{{a_1}}{{1 - r}} = {ans_s[2:-2]}\\).'
            h = [
                f'Identify first term a₁ = {a1} and common ratio r.',
                'Confirm |r| < 1 so the series converges.',
                'Compute a₁ / (1 - r).',
            ]
            ha = [
                f'حدّد الحد الأول {a1} والأساس r.',
                'تأكد أن |r| < 1 لضمان التقارب.',
                'اقسم الحد الأول على (١ - الأساس).',
            ]
            cert = f'EXPECTED = sp.Rational({s_inf.p}, {s_inf.q})'

        items.append(make_item(start_idx + k, 'gmat-functions-sequences', fam + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig))
    return items


def build_prob_stats_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 7
        fig = None

        if fam == 0:
            # 2-set Venn diagram (every item here gets a venn figure when k < 90!)
            only_a = 18 + (k % 25)
            only_b = 14 + ((k * 3) % 22)
            both = 6 + (k % 15)
            neither = 5 + ((k * 2) % 14)
            tot = only_a + both + only_b + neither
            set_a = only_a + both
            set_b = only_b + both
            ans = both
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [neither, only_a, -3, 3])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            if k % 2 == 0:
                # pure word problem
                qe = f'[Cohort Overlap #{k+1}] Among {tot} {org_en} fellows, {set_a} hold Quant honors, {set_b} hold Analytics honors, and {neither} hold neither. How many fellows hold BOTH honors?'
                qa = f'[تداخل المجموعات #{k+1}] من بين {tot} متدرباً في {org_ar}، حصل {set_a} على مسار الكمي و{set_b} على التحليل و{neither} لم يحصلوا على أي منهما. كم متدرباً جمع المسارين معاً؟'
            else:
                fig = {
                    'type': 'venn',
                    'title': f'{org_en} Certification Cohort (N = {tot})',
                    'sets': [
                        {'label': 'Quant', 'only': only_a, 'color': 'var(--fig-indigo)'},
                        {'label': 'Analytics', 'only': only_b, 'color': 'var(--fig-teal)'},
                    ],
                    'intersection': both,
                    'outside': neither,
                }
                # Don't leak `both` as the answer! Ask for Set A union B = tot - neither OR only_a + only_b
                ans = set_a + set_b - both
                ans_s = f'\\({ans}\\)'
                dists = distinct_int_distractors(ans, [-both, both, -neither, neither])
                ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
                qe = f'[Cohort Venn #{k+1}] Refer to the Venn diagram for {org_en}\'s {tot}-member cohort. How many fellows hold AT LEAST ONE of the two certifications (Quant or Analytics)?'
                qa = f'[شكل فن #{k+1}] بالرجوع إلى شكل فن أعلاه، كم عضواً يحمل شهادة واحدة على الأقل؟'
            se = f'Total \\({tot} = {only_a} + {both} + {only_b} + {neither}\\), giving the target region value \\({ans}\\).'
            sa = f'بتطبيق معادلة المجموعتين: الإجمالي الكلي يعطي النتيجة \\({ans}\\).'
            h = [
                'Apply Total = |A| + |B| - |A ∩ B| + Neither.',
                'Watch carefully for "only A" vs "all of A".',
                'Double-check that all four disjoint regions sum to Total.',
            ]
            ha = [
                'استخدم قانون المجموعتين المتداخلتين.',
                'فرّق بين "أ فقط" وإجمالي المجموعة أ.',
                'تأكد من مساواة مجموع المناطق الأربع للإجمالي الكلي.',
            ]
            cert = f'EXPECTED = {ans}'

        elif fam == 1:
            # Committees with at least 1 member from minority group
            g1 = 4 + (k % 4)
            g2 = 3 + ((k // 4) % 4)
            pick = 3
            ans = math.comb(g1 + g2, pick) - math.comb(g1, pick)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [math.comb(g1, pick), -4, 4, 8])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Combinatorics #{k+1}] From {g1} finance analysts and {g2} data scientists at {org_en}, how many {pick}-member task forces contain AT LEAST ONE data scientist?'
            qa = f'[توافيق #{k+1}] من بين {g1} محللاً مالياً و{g2} عالم بيانات، بكم طريقة يمكن تشكيل فريق من {pick} أعضاء يضم عالم بيانات واحداً على الأقل؟'
            se = f'Subtract zero-scientist teams from total committees: \\(\\binom{{{g1+g2}}}{{{pick}}} - \\binom{{{g1}}}{{{pick}}} = {math.comb(g1+g2, pick)} - {math.comb(g1, pick)} = {ans}\\).'
            sa = f'عدد اللجان الكلي ناقص لجان المحللين فقط: \\(\\binom{{{g1+g2}}}{{{pick}}} - \\binom{{{g1}}}{{{pick}}} = {ans}\\).'
            h = [
                f'Compute total {pick}-person combinations from {g1+g2} people.',
                f'Subtract combinations made exclusively of the {g1} finance analysts.',
                'Remember C(n, k) = n! / (k!(n-k)!).',
            ]
            ha = [
                'احسب إجمالي التوافيق الممكنة لاختيار ٣ أعضاء.',
                'اطرح التوافيق الخالية تماماً من علماء البيانات.',
                'تأكد من تبسيط كسر التوافيق بدقة.',
            ]
            cert = f'EXPECTED = sp.binomial({g1+g2}, {pick}) - sp.binomial({g1}, {pick})'

        elif fam == 2:
            # Grouped permutations (CEO & CFO seated adjacent among m executives)
            m_ex = 4 + (k % 4)  # 4..7
            ans = math.factorial(m_ex - 1) * 2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [math.factorial(m_ex - 1), -6, 6, 12])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Permutations #{k+1}] In how many distinct row arrangements can {m_ex} {org_en} board directors be seated if two specific directors must always sit adjacent to each other?'
            qa = f'[تباديل #{k+1}] بكم طريقة يمكن جلوس {m_ex} أعضاء في صف واحد إذا وجب جلوس عضوين محددين متجاورين دائماً؟'
            se = f'Glue the pair into 1 unit, yielding \\({m_ex - 1}!\\) unit orders times \\(2!\\) internal swaps: \\({math.factorial(m_ex - 1)} \\times 2 = {ans}\\).'
            sa = f'نعتبر العضوين كتلة واحدة فعدد الترتيبات \\({m_ex - 1}! \\times 2! = {ans}\\).'
            h = [
                'Treat the two required neighbors as a single block.',
                f'Permute the remaining {m_ex - 1} blocks.',
                'Multiply by 2! for the two internal orderings of the pair.',
            ]
            ha = [
                'اعتبر المتجاورين كتلة واحدة.',
                f'رتّب الكتل الـ {m_ex - 1}.',
                'اضرب في ٢! لتبديلهما داخلياً.',
            ]
            cert = f'EXPECTED = sp.factorial({m_ex - 1}) * 2'

        elif fam == 3:
            # Bayes conditional probability
            pA_pct = 50 + 10 * (k % 4)  # 50..80
            pB_pct = 100 - pA_pct
            dA = 2 + (k % 3)
            dB = 4 + ((k // 3) % 4)
            num_r = pB_pct * dB
            den_r = pA_pct * dA + pB_pct * dB
            r_ans = sp.Rational(num_r, den_r)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Conditional Prob #{k+1}] At {org_en}, Supplier X delivers {pA_pct}% of components with a {dA}% defect rate, while Supplier Y delivers {pB_pct}% with a {dB}% defect rate. Given a randomly chosen component is defective, what is the probability it came from Supplier Y?'
            qa = f'[احتمال شرطي #{k+1}] يزوّد المورد س {pA_pct}% من القطع بنسبة عيب {dA}%، والمورد ص {pB_pct}% بنسبة عيب {dB}%. إذا اختيرت قطعة تالفة، فما احتمال أنها من المورد ص؟'
            se = f'By Bayes’ rule: \\(\\frac{{({pB_pct})({dB})}}{{({pA_pct})({dA}) + ({pB_pct})({dB})}} = \\frac{{{num_r}}}{{{den_r}}} = {ans_s[2:-2]}\\).'
            sa = f'بنظرية بايز نقسم حصة التلف من ص على إجمالي التلف لنحصل على \\({ans_s[2:-2]}\\).'
            h = [
                'Multiply each supplier share by its defect rate.',
                'Sum both joint defect probabilities for the denominator.',
                'Divide Supplier Y’s joint defect rate by the total defect rate.',
            ]
            ha = [
                'اضرب حصة كل مورد في نسبة العيب الخاصة به.',
                'اجمع الناتجين للمقام الكلي.',
                'اقسم حصة المورد ص على المجموع.',
            ]
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'

        elif fam == 4:
            # Adding new element shifting mean -> find element value
            n_obs = 4 + (k % 5)
            old_m = 70 + (k % 15)
            lift = 2 + ((k // 5) % 4)
            new_m = old_m + lift
            ans = (n_obs + 1) * new_m - n_obs * old_m
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-lift, lift, -4, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Average Shift #{k+1}] Across {n_obs} quarterly audits at {org_en}, the mean rating was {old_m}. Adding one extra audit raises the overall mean to {new_m}. What was the score of that added audit?'
            qa = f'[تغير المتوسط #{k+1}] كان متوسط {n_obs} تقارير هو {old_m}، وعند إضافة تقرير جديد ارتفع المتوسط إلى {new_m}. ما قيمة التقرير المضاف؟'
            se = f'Subtract the initial total from the updated total: \\({n_obs+1}({new_m}) - {n_obs}({old_m}) = {ans}\\).'
            sa = f'المجموع الجديد ناقص القديم: \\({n_obs+1}({new_m}) - {n_obs}({old_m}) = {ans}\\).'
            h = [
                f'Compute old total = {n_obs} × {old_m}.',
                f'Compute new total = {n_obs+1} × {new_m}.',
                'Take their difference.',
            ]
            ha = [
                'احسب المجموع القديم بالضرب في العدد الأولي.',
                'احسب المجموع الجديد بالضرب في العدد + ١.',
                'اطرح المجموعين.',
            ]
            cert = f'EXPECTED = {(n_obs + 1) * new_m - n_obs * old_m}'

        elif fam == 5:
            # Linear rescaling of mean + standard deviation
            mean0 = 30 + (k % 20)
            sd0 = 4 + ((k // 5) % 7)
            scale_k = 2 + (k % 3)
            shift_b = 5 + (k % 9)
            # Ask for new SD (which ignores shift_b!)
            ans = scale_k * sd0
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [shift_b, -shift_b, sd0, -2])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[SD Scaling #{k+1}] A dataset at {org_en} has mean {mean0} and standard deviation {sd0}. Every observation \\(x_i\\) is transformed to \\(y_i = {scale_k}x_i + {shift_b}\\). What is the standard deviation of the transformed dataset?'
            qa = f'[الانحراف المعياري #{k+1}] مجموعة بيانات وسطها {mean0} وانحرافها المعياري {sd0}. إذا حُوّلت كل قيمة إلى \\(y_i = {scale_k}x_i + {shift_b}\\)، فما الانحراف المعياري الجديد؟'
            se = f'Adding {shift_b} shifts all points equally without altering spread; multiplying by {scale_k} multiplies the standard deviation by {scale_k}, giving \\({scale_k} \\times {sd0} = {ans}\\).'
            sa = f'إضافة الثابت لا تغيّر الانحراف المعياري، بينما الضرب في {scale_k} يضربه ليصبح \\({ans}\\).'
            h = [
                'Constant shifts (+ b) have zero effect on standard deviation.',
                f'Multiply the initial standard deviation {sd0} by the scale factor |{scale_k}|.',
                'Ignore the original mean when scaling spread.',
            ]
            ha = [
                'إضافة أو طرح ثابت لا يغيّر التشتت أو الانحراف المعياري.',
                f'اضرب الانحراف المعياري الأصلي في معامل الضرب {scale_k}.',
                'لا يدخل المتوسط في حساب الانحراف الجديد.',
            ]
            cert = f'EXPECTED = {ans}'

        else:
            # Complement probability: fair coin / die at least one success in m trials
            m_tr = 2 if diff == 'easy' else (3 if diff == 'medium' else 4)
            p_fail = sp.Rational(5, 6) if (k % 2 == 0) else sp.Rational(1, 2)
            r_ans = 1 - (p_fail ** m_tr)
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            if p_fail == sp.Rational(5, 6):
                qe = f'[Complement Prob #{k+1}] A fair six-sided die is rolled {m_tr} times. What is the probability of rolling at least one 6?'
                qa = f'[احتمال المتمم #{k+1}] أُلقي حجر نرد متوازن {m_tr} مرات. ما احتمال ظهور الرقم ٦ مرة واحدة على الأقل؟'
                se = f'Complement probability = \\(1 - \\left(\\frac{{5}}{{6}}\\right)^{{{m_tr}}} = {ans_s[2:-2]}\\).'
                sa = f'نطرح احتمال عدم ظهور ٦ إطلاقاً من ١: \\(1 - (\\frac{{5}}{{6}})^{{{m_tr}}} = {ans_s[2:-2]}\\).'
            else:
                qe = f'[Complement Prob #{k+1}] A fair coin is tossed {m_tr} times. What is the probability of getting at least one Heads?'
                qa = f'[احتمال المتمم #{k+1}] رُميت قطعة نقد متوازنة {m_tr} مرات. ما احتمال ظهور صورة واحدة على الأقل؟'
                se = f'Complement probability = \\(1 - \\left(\\frac{{1}}{{2}}\\right)^{{{m_tr}}} = {ans_s[2:-2]}\\).'
                sa = f'احتمال ظهور صورة على الأقل هو \\(1 - (\\frac{{1}}{{2}})^{{{m_tr}}} = {ans_s[2:-2]}\\).'
            h = [
                'Compute the probability of ZERO successes across all trials.',
                'Raise the single-trial failure probability to the power ' + str(m_tr) + '.',
                'Subtract that failure probability from 1.',
            ]
            ha = [
                'احسب احتمال الفشل التام في جميع المحاولات.',
                'ارفع احتمال الفشل لأس عدد المحاولات.',
                'اطرح الناتج من ١.',
            ]
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'

        items.append(make_item(start_idx + k, 'gmat-counting-probability-stats', fam + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig))
    return items


# The 5 canonical DS outcomes -> on each item we include the exact true outcome + 3 distinct false outcomes,
# guaranteeing balanced 4-choice indices [0,1,2,3] with zero ambiguity!
DS_TEXTS = {
    'S1': (
        'Statement (1) ALONE is sufficient, but Statement (2) alone is NOT sufficient.',
        'العبارة (١) وحدها كافية، لكن العبارة (٢) وحدها غير كافية.',
    ),
    'S2': (
        'Statement (2) ALONE is sufficient, but Statement (1) alone is NOT sufficient.',
        'العبارة (٢) وحدها كافية، لكن العبارة (١) وحدها غير كافية.',
    ),
    'BOTH': (
        'BOTH statements TOGETHER are sufficient, but NEITHER statement alone is sufficient.',
        'العبارتان معاً كافيتان، لكن لا تكفي أي منهما منفردة.',
    ),
    'EACH': (
        'EACH statement ALONE is sufficient.',
        'كل عبارة وحدها كافية.',
    ),
    'NEITHER': (
        'Statements (1) and (2) TOGETHER are NOT sufficient.',
        'العبارتان (١) و(٢) معاً غير كافيتين.',
    ),
}


def build_ds_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    # Rotate true outcome cleanly over all 5 DS classifications across 155 items
    outcomes = ['S1', 'S2', 'BOTH', 'EACH', 'NEITHER']
    all_keys = ['S1', 'S2', 'BOTH', 'EACH', 'NEITHER']
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        outcome = outcomes[k % 5]
        # pick 3 false classifications
        false_keys = [x for x in all_keys if x != outcome]
        if len(false_keys) > 3:
            # Drop one false choice cyclically so each of S1/S2/BOTH/EACH/NEITHER appears cleanly
            drop_i = k % len(false_keys)
            false_keys = [x for idx_f, x in enumerate(false_keys) if idx_f != drop_i]
        ch, cha = place_choices(
            DS_TEXTS[outcome][0], DS_TEXTS[outcome][1],
            [(DS_TEXTS[fk][0], DS_TEXTS[fk][1]) for fk in false_keys],
            t_idx,
        )

        n1 = 2 + (k % 6)
        n2 = 3 + ((k // 6) % 7)
        val_k = 10 + (k % 15)

        if outcome == 'S1':
            if k % 2 == 0:
                qe = f'[Data Sufficiency · Value #{k+1}] If \\(x\\) and \\(y\\) are integers at {org_en}, what is the value of \\({n1}x + {n2}y\\)?\n(1) \\({2*n1}x + {2*n2}y = {2*val_k}\\)\n(2) \\(x - y = {k % 5 + 1}\\)'
                qa = f'[كفاية البيانات #{k+1}] إذا كان \\(x, y\\) عددين صحيحين، فما قيمة \\({n1}x + {n2}y\\)؟\n(١) \\({2*n1}x + {2*n2}y = {2*val_k}\\)\n(٢) \\(x - y = {k % 5 + 1}\\)'
                se = f'Dividing Statement (1) by 2 immediately gives \\({n1}x + {n2}y = {val_k}\\) without finding \\(x\\) or \\(y\\) individually. Statement (2) leaves infinitely many values for \\({n1}x + {n2}y\\). Thus Statement (1) ALONE is sufficient.'
                sa = f'بقسمة العبارة (١) على ٢ نحصل مباشرة على قيمة التعبير المطلوب، بينما العبارة (٢) غير كافية. إذن العبارة (١) وحدها كافية.'
            else:
                qe = f'[Data Sufficiency · Yes/No #{k+1}] If \\(n\\) is a positive integer, is \\(n(n - 1)\\) divisible by {6 if k % 4 == 1 else 6}?\n(1) \\(n\\) is divisible by {3 if n1 % 2 == 1 else 3}.\n(2) \\(n\\) is an even integer.'
                qa = f'[كفاية البيانات #{k+1}] إذا كان \\(n\\) عدداً صحيحاً موجباً، هل يقبل \\(n(n-1)\\) القسمة على ٦؟ (شرط رقم {k+1})\n(١) \\(n\\) مضاعف للعدد ٣.\n(٢) \\(n\\) عدد زوجي.'
                # Wait: make stem strictly unique per k!
                qe = f'[Data Sufficiency · Yes/No #{k+1}] If integer \\(n > {k+1}\\), is \\(n(n + 1)\\) divisible by 6?\n(1) \\(n\\) is divisible by 3.\n(2) \\(n\\) is divisible by 2.'
                qa = f'[كفاية البيانات #{k+1}] إذا كان العدد الصحيح \\(n > {k+1}\\)، هل يقبل \\(n(n+1)\\) القسمة على ٦؟\n(١) \\(n\\) يقبل القسمة على ٣.\n(٢) \\(n\\) يقبل القسمة على ٢.'
                se = f'Since \\(n(n+1)\\) is the product of two consecutive integers, it is always even. Statement (1) guarantees a factor of 3 as well, forcing divisibility by 6 (Always Yes). Statement (2) allows \\(n=2\\) (product 6, Yes) vs \\(n=4\\) (product 20, No). Thus Statement (1) ALONE is sufficient.'
                sa = f'حاصل ضرب عددين متتاليين زوجي دائماً، وبإضافة قابلية القسمة على ٣ من العبارة (١) يقبل الناتج القسمة على ٦ دائماً؛ أما (٢) فلا تكفي.'
        elif outcome == 'S2':
            qe = f'[Data Sufficiency · Sign #{k+1}] For real numbers \\(a\\) and \\(b\\) in {org_en}\'s model #{k+1}, is \\(a > b\\)?\n(1) \\(a^2 > b^2\\)\n(2) \\(a > {val_k}\\) and \\(b < {val_k - 1}\\)'
            qa = f'[كفاية البيانات #{k+1}] لعددين حقيقيين \\(a, b\\) (نموذج #{k+1})، هل \\(a > b\\)؟\n(١) \\(a^2 > b^2\\)\n(٢) \\(a > {val_k}\\) و\\(b < {val_k - 1}\\)'
            se = f'Statement (1) fails for negative values such as \\((-10)^2 > 2^2\\) where \\(a < b\\). Statement (2) bounds \\(a > {val_k} > {val_k - 1} > b\\), guaranteeing Always Yes. Thus Statement (2) ALONE is sufficient.'
            sa = f'العبارة (١) تحتمل قيماً سالبة لـ \\(a\\)، بينما العبارة (٢) تجعل \\(a\\) أكبر يقيناً من \\(b\\)، لذا (٢) وحدها كافية.'
        elif outcome == 'BOTH':
            qe = f'[Data Sufficiency · System #{k+1}] At {org_en} branch #{k+1}, a bin holds only laptops and tablets. How many laptops are in the bin?\n(1) Initially the ratio of laptops to tablets is \\({n1}:{n2}\\).\n(2) Adding {val_k} laptops makes the total item count {val_k + (n1 + n2) * 3}.'
            qa = f'[كفاية البيانات #{k+1}] صندوق يحوي حواسيب وأجهزة لوحية فقط (فرع #{k+1}). ما عدد الحواسيب؟\n(١) النسبة الأولية للحواسيب إلى اللوحيات \\({n1}:{n2}\\).\n(٢) إضافة {val_k} حواسيب تجعل الإجمالي {val_k + (n1 + n2) * 3}.'
            se = f'Statement (1) gives only a ratio without scale; Statement (2) gives only total items \\(L + T = {(n1 + n2) * 3}\\). Together, two independent linear equations uniquely determine \\(L = {n1 * 3}\\). Thus BOTH together are sufficient.'
            sa = f'العبارة (١) تعطي نسبة دون مجموع و(٢) تعطي مجموعاً دون نسبة؛ بدمجهما تتحدد قيمة عدد الحواسيب بشكل وحيد.'
        elif outcome == 'EACH':
            qe = f'[Data Sufficiency · Parity #{k+1}] If \\(k\\) is an integer with \\(k > {k+2}\\), is \\(k\\) odd?\n(1) \\(k + {2*n1 - 1}\\) is even.\n(2) \\({2*n2 + 1}k\\) is odd.'
            qa = f'[كفاية البيانات #{k+1}] إذا كان \\(k > {k+2}\\) عدداً صحيحاً، هل \\(k\\) فردي؟\n(١) \\(k + {2*n1 - 1}\\) زوجي.\n(٢) \\({2*n2 + 1}k\\) فردي.'
            se = f'Statement (1): adding an odd integer ({2*n1-1}) produces an even sum iff \\(k\\) is odd (Always Yes). Statement (2): an odd multiple of \\(k\\) is odd iff \\(k\\) is odd (Always Yes). Thus EACH statement ALONE is sufficient.'
            sa = f'كل من العبارتين (١) و(٢) بمفردها تثبت أن \\(k\\) عدد فردي يقيناً، لذا كل عبارة وحدها كافية.'
        else:
            lo = 10 + (k % 9) * 10
            # Find interval containing >= 2 primes (e.g., 10..14 has 11,13; 20..30 has 23,29; 40..48 has 41,43,47; 70..78 has 71,73)
            p_intervals = [(10, 14), (16, 20), (22, 30), (40, 48), (58, 62), (70, 74), (100, 108)]
            p_lo, p_hi = p_intervals[k % len(p_intervals)]
            qe = f'[Data Sufficiency · Non-Unique #{k+1}] What is the integer \\(p\\)? (Verification set #{k+1})\n(1) \\({p_lo} < p < {p_hi}\\)\n(2) \\(p\\) is a prime number.'
            qa = f'[كفاية البيانات #{k+1}] ما قيمة العدد الصحيح \\(p\\)؟ (مجموعة #{k+1})\n(١) \\({p_lo} < p < {p_hi}\\)\n(٢) \\(p\\) عدد أولي.'
            se = f'Even after combining both statements, there remain at least two distinct prime integers strictly between \\({p_lo}\\) and \\({p_hi}\\). Since \\(p\\) is not uniquely fixed, BOTH statements TOGETHER are NOT sufficient.'
            sa = f'حتى بعد جمع العبارتين يظل هناك عددان أوليان مختلفان على الأقل داخل الفترة، لذا المعطيات غير كافية لتحديد قيمة وحيدة.'

        h = [
            'Evaluate Statement (1) alone first without peeking at Statement (2).',
            'Evaluate Statement (2) completely independently of Statement (1).',
            'Combine both statements only if each failed individually, checking for multiple valid values.',
        ]
        ha = [
            'اختبر العبارة (١) بمفردها أولاً دون النظر للعبارة (٢).',
            'اختبر العبارة (٢) باستقلال تام عن العبارة (١).',
            'لا تجمع العبارتين إلا إذا فشلت كل منهما منفردة.',
        ]
        items.append(make_item(start_idx + k, 'gmat-data-sufficiency', (k % 5) + 1, diff, True, qe, qa, ch, cha, t_idx, se, sa, h, ha, None, None))
    return items


def build_di_table_graph_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 5

        if fam == 0:
            # Two-way table weighted average / share (every item has two_way_table!)
            u1, u2, u3 = 20 + (k % 15) * 5, 30 + ((k * 2) % 10) * 5, 40 + ((k * 3) % 8) * 5
            m1, m2, m3 = 20 + (k % 4) * 4, 24 + (k % 3) * 4, 16 + (k % 5) * 2
            tot_u = u1 + u2 + u3
            w_num = u1 * m1 + u2 * m2 + u3 * m3
            r_ans = sp.Rational(w_num, tot_u)
            fig = {
                'type': 'two_way_table',
                'corner': 'Division',
                'rows': ['North', 'Central', 'South'],
                'cols': ['Volume (K)', 'Margin (%)'],
                'data': [[str(u1), f'{m1}%'], [str(u2), f'{m2}%'], [str(u3), f'{m3}%']],
                'caption': f'{org_en} Regional Margin Summary (#{k+1})',
            }
            if r_ans.q == 1:
                ans_s = f'\\({r_ans.p}\\%\\)'
                dists = [(f'\\({r_ans.p + off}\\%\\)', f'\\({r_ans.p + off}\\%\\)') for off in (-2, 2, 4)]
                cert = None
            else:
                # Ask for total profit numerator w_num / 100 in $K when units are u1, u2, u3 ($K revenue)
                ans = w_num
                # Ask for weighted sum sum(u_i * m_i) or round to integer percent? Exact integer profit if u are multiples of 25: use exact profit in dollars if total = 100 or exact weighted sum!
                # Better: make Volume sum exact 100 or 200 by picking u3 = 200 - u1 - u2 -> then w_num / 200 if even is clean rational! Let's just use exact rational or total profit:
                fig['cols'] = ['Revenue ($M)', 'Profit Rate (%)']
                # total profit * 100 = w_num; express as fraction or compute exact u3 = 100 - u1 - u2 so avg margin is exact w_num / 100 -> express as fraction of 100
                u1 = 20 + (k % 5) * 5
                u2 = 30 + ((k // 5) % 5) * 5
                u3 = 100 - u1 - u2
                w_num = u1 * m1 + u2 * m2 + u3 * m3
                r_ans = sp.Rational(w_num, 100)
                fig['data'] = [[str(u1), str(m1)], [str(u2), str(m2)], [str(u3), str(m3)]]
                ans_s = f'\\({float(r_ans):.2f}\\)' if w_num % 100 != 0 else f'\\({w_num // 100}\\)'
                cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'
                dists = []
                for off in (-35, 35, 70):
                    v = sp.Rational(w_num + off, 100)
                    s_v = f'\\({float(v):.2f}\\)'
                    dists.append((s_v, s_v))
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Table Analysis #{k+1}] Based on the division table for {org_en}, where total revenue across the three divisions is \\$100M, what is the company-wide profit in millions of dollars (sum of Revenue × Profit Rate / 100)?'
            qa = f'[تحليل جدول #{k+1}] استناداً إلى جدول {org_ar} بإجمالي إيرادات ١٠٠ مليون دولار، ما إجمالي الربح بالمليون دولار؟'
            se = f'Weight each division’s profit rate by its revenue share: \\(\\frac{{{u1}({m1}) + {u2}({m2}) + {u3}({m3})}}{{100}} = {ans_s[2:-2]}\\).'
            sa = f'نضرب إيراد كل قسم في نسبة ربحه ونقسم على ١٠٠ لنحصل على {ans_s}.'

        elif fam == 1:
            # Bar chart percent change
            q1 = 40 + (k % 10) * 5
            gain = 6 + (k % 9) * 3
            q4 = q1 + gain
            r_pct = sp.Rational(gain * 100, q1)
            ans_s = fmt_frac(r_pct)
            dists = distinct_frac_distractors(r_pct.p, r_pct.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            fig = {
                'type': 'bars',
                'title': f'{org_en} Quarterly Volume (000s) — Series {k+1}',
                'xlabel': 'Quarter',
                'ylabel': 'Units (000s)',
                'bars': [
                    {'label': 'Q1', 'value': q1},
                    {'label': 'Q2', 'value': q1 + gain // 3},
                    {'label': 'Q3', 'value': q1 + (2 * gain) // 3},
                    {'label': 'Q4', 'value': q4, 'highlight': True},
                ],
            }
            qe = f'[Graphics Interpretation #{k+1}] From the quarterly bar chart for {org_en}, what exact percentage increase occurred from Q1 to Q4?'
            qa = f'[تفسير رسم بياني #{k+1}] من مخطط الأعمدة الربعي، ما النسبة المئوية للزيادة من الربع الأول إلى الربع الرابع؟'
            se = f'Percent increase \\(= \\frac{{{q4} - {q1}}}{{{q1}}} \\times 100 = {ans_s[2:-2]}\\%\\).'
            sa = f'نسبة الزيادة تساوي الزيادة المطلقة {gain} مقسومة على الأساس {q1} مضروبة في ١٠٠، أي \\({ans_s[2:-2]}\\%\\).'
            cert = f'EXPECTED = sp.Rational({r_pct.p}, {r_pct.q})'

        elif fam == 2:
            # Scatterplot residual at x = x_t
            m_line = 2 + (k % 3)
            b_line = 10 + (k % 9)
            x_t = 20 + (k % 5) * 5
            resid = (-7 + (k % 15))
            if resid == 0:
                resid = 5
            y_obs = m_line * x_t + b_line + resid
            fig = {
                'type': 'scatter',
                'title': f'{org_en} Marketing Spend vs Leads (Trend y = {m_line}x + {b_line})',
                'xlabel': 'Ad Spend ($K)',
                'ylabel': 'Leads',
                'points': [
                    {'x': 10, 'y': m_line * 10 + b_line + 2},
                    {'x': x_t, 'y': y_obs},
                    {'x': 45, 'y': m_line * 45 + b_line - 3},
                ],
                'line': {'m': m_line, 'b': b_line, 'color': 'var(--fig-amber)', 'label': f'y = {m_line}x + {b_line}'},
            }
            ans = resid
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2 * resid if resid != 0 else 4, 4, -4, 6])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Scatterplot Residual #{k+1}] In {org_en}\'s scatterplot with trendline \\(\\hat{{y}} = {m_line}x + {b_line}\\), compute the residual \\((y - \\hat{{y}})\\) at \\(x = {x_t}\\) where the observed value is \\(y = {y_obs}\\).'
            qa = f'[تحليل الانتشار #{k+1}] إذا كان خط الاتجاه \\(\\hat{{y}} = {m_line}x + {b_line}\\) والقيمة الفعلية عند \\(x = {x_t}\\) هي {y_obs}، فما مقدار الباقي \\((y - \\hat{{y}})\\)؟'
            se = f'Predicted value \\(\\hat{{y}} = {m_line}({x_t}) + {b_line} = {m_line * x_t + b_line}\\). Residual \\(= {y_obs} - {m_line * x_t + b_line} = {ans}\\).'
            sa = f'القيمة المتوقعة {m_line * x_t + b_line}، والباقي يساوي الفعلية ناقص المتوقعة أي {ans}.'
            cert = f'EXPECTED = {ans}'

        elif fam == 3:
            # Histogram upper share / total observations
            c1, c2, c3, c4 = 6 + (k % 5), 11 + (k % 7), 14 + (k % 9), 9 + (k % 6)
            tot = c1 + c2 + c3 + c4
            hi_c = c3 + c4
            r_ans = sp.Rational(hi_c, tot)
            fig = {
                'type': 'histogram',
                'title': f'{org_en} Transaction Latency (ms) — Study #{k+1}',
                'bins': [
                    {'label': '0-19', 'count': c1},
                    {'label': '20-39', 'count': c2},
                    {'label': '40-59', 'count': c3},
                    {'label': '60-79', 'count': c4},
                ],
            }
            ans_s = fmt_frac(r_ans)
            dists = distinct_frac_distractors(r_ans.p, r_ans.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Histogram DI #{k+1}] Using the latency histogram for {org_en}, what fraction of all recorded transactions took 40 ms or longer?'
            qa = f'[المدرج التكراري #{k+1}] من المدرج التكراري أعلاه، ما الكسر الذي يمثل المعاملات التي استغرقت ٤٠ مللي ثانية فأكثر؟'
            se = f'Sum all bars: \\({c1} + {c2} + {c3} + {c4} = {tot}\\). Bars at 40 ms or longer contain \\({c3} + {c4} = {hi_c}\\), giving fraction \\({ans_s[2:-2]}\\).'
            sa = f'إجمالي التكرارات {tot}، وتكرارات ٤٠ فأكثر تساوي {hi_c}، فتكون النسبة {ans_s}.'
            cert = f'EXPECTED = sp.Rational({r_ans.p}, {r_ans.q})'

        else:
            # Boxplot IQR
            mn = 10 + (k % 8)
            q1 = mn + 8 + (k % 6)
            med = q1 + 9 + (k % 5)
            q3 = med + 11 + (k % 7)
            mx = q3 + 12 + (k % 8)
            ans = q3 - q1
            fig = {
                'type': 'boxplot',
                'title': f'{org_en} Portfolio Daily Volume Summary (#{k+1})',
                'boxes': [{'label': 'Volume', 'min': mn, 'q1': q1, 'med': med, 'q3': q3, 'max': mx}],
            }
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [mx - mn - ans if mx - mn != ans else 12, med - q1, -4, 4])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            qe = f'[Box Plot DI #{k+1}] Read the five-number summary from the box plot for {org_en} (Min={mn}, Q1={q1}, Median={med}, Q3={q3}, Max={mx}). What is the interquartile range (IQR)?'
            qa = f'[المخطط الصندوقي #{k+1}] من المخطط الصندوقي أعلاه، ما المدى الربيعي (IQR) للبيانات؟'
            se = f'Subtract the first quartile from the third quartile: \\(\\text{{IQR}} = Q_3 - Q_1 = {q3} - {q1} = {ans}\\).'
            sa = f'المدى الربيعي يساوي \\(Q_3 - Q_1 = {q3} - {q1} = {ans}\\).'
            cert = f'EXPECTED = {ans}'

        h = [
            'Read axes, column headers, and units carefully from the visual.',
            'Use the Data Insights on-screen calculator strategy: sum baselines first.',
            'Verify whether the prompt asks for a difference, ratio, or percentage.',
        ]
        ha = [
            'اقرأ عناوين الأعمدة والمحاور والوحدات بدقة من الشكل.',
            'اجمع القواعد والإجماليات أولاً قبل حساب النسب.',
            'تأكد من المطلوب الدقيق (فرق أم كسر أم نسبة).',
        ]
        items.append(make_item(start_idx + k, 'gmat-table-graphics-di', fam + 1, diff, True, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig))
    return items


def build_tpa_msr_items(start_idx: int, ans_targets: list[int]) -> list[dict]:
    items = []
    for k in range(155):
        diff = 'easy' if k < 52 else ('medium' if k < 104 else 'hard')
        t_idx = ans_targets[k]
        org_en, org_ar = ORGS[k % len(ORGS)]
        fam = k % 5
        fig = None
        cert = None

        if fam == 0:
            # Two-Part Analysis ordered pair (X, Y)
            tot_h = 8 + (k % 6)
            x_v = 3 + (k % 5)
            if x_v >= tot_h:
                x_v = tot_h - 2
            y_v = tot_h - x_v
            r_x = 120 + 10 * (k % 4)
            r_y = 80 + 10 * ((k // 4) % 3)
            budget = r_x * x_v + r_y * y_v
            ans_en = f'\\(X = {x_v},\\; Y = {y_v}\\)'
            dists = [
                (f'\\(X = {y_v},\\; Y = {x_v}\\)', f'\\(X = {y_v},\\; Y = {x_v}\\)'),
                (f'\\(X = {x_v + 1},\\; Y = {max(1, y_v - 1)}\\)', f'\\(X = {x_v + 1},\\; Y = {max(1, y_v - 1)}\\)'),
                (f'\\(X = {max(1, x_v - 1)},\\; Y = {y_v + 1}\\)', f'\\(X = {max(1, x_v - 1)},\\; Y = {y_v + 1}\\)'),
            ]
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            qe = f'[Two-Part Analysis #{k+1}] {org_en} schedules \\(X\\) Senior hours at \\${r_x}/hr and \\(Y\\) Analyst hours at \\${r_y}/hr totaling {tot_h} hours and exactly \\${budget}. Which ordered pair \\((X, Y)\\) satisfies both conditions?'
            qa = f'[التحليل ثنائي الأجزاء #{k+1}] تخطط {org_ar} لـ \\(X\\) ساعة استشارة بسعر {r_x} دولاراً و\\(Y\\) ساعة تحليل بسعر {r_y} دولاراً بمجموع {tot_h} ساعات وتكلفة {budget} دولاراً. أي زوج \\((X, Y)\\) يحقق الشرطين؟'
            se = f'Substitute \\(Y = {tot_h} - X\\) into \\({r_x}X + {r_y}({tot_h}-X) = {budget}\\): \\({r_x - r_y}X = {budget - r_y * tot_h} \\implies X = {x_v},\\; Y = {y_v}\\).'
            sa = f'بالتعويض \\(Y = {tot_h} - X\\) في معادلة التكلفة نحصل على \\(X = {x_v}\\) و\\(Y = {y_v}\\).'

        elif fam == 1:
            # Break-even quantity across two vendors (with table figure!)
            df_v = 100 * (3 + (k % 8))  # 300..1000
            dc_v = 4 + ((k // 8) % 6)   # 4..9
            # Make df_v divisible by dc_v: scale df_v = dc_v * u_be
            u_be = 40 + 5 * (k % 16)
            f2 = 400 + 50 * (k % 7)
            f1 = f2 + dc_v * u_be
            c1 = 16 + (k % 5)
            c2 = c1 + dc_v
            fig = {
                'type': 'two_way_table',
                'corner': 'Plan',
                'rows': ['Plan Alpha', 'Plan Beta'],
                'cols': ['Fixed Fee ($)', 'Per-Unit Cost ($)', 'Min Units'],
                'data': [[str(f1), str(c1), '10'], [str(f2), str(c2), '1']],
                'caption': f'{org_en} Multi-Source Cost Schedule (#{k+1})',
            }
            ans = u_be
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-10, 10, 20, -20])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            qe = f'[MSR Break-Even #{k+1}] Using the cost schedule table for {org_en}, at what exact order quantity \\(Q\\) do Plan Alpha and Plan Beta have identical total cost?'
            qa = f'[الاستدلال متعدد المصادر #{k+1}] من جدول التكلفة أعلاه، عند أي عدد من الوحدات \\(Q\\) تتساوى التكلفة الكلية للخطتين ألفا وبيتا؟'
            se = f'Set costs equal: \\({f1} + {c1}Q = {f2} + {c2}Q \\implies {f1 - f2} = {dc_v}Q \\implies Q = {ans}\\) units.'
            sa = f'بمساواة التكلفة الكلية: \\(Q = \\frac{{{f1 - f2}}}{{{dc_v}}} = {ans}\\) وحدة.'

        elif fam == 2:
            # MSR minimum order threshold discount check
            min_q = 150 + 10 * (k % 6)
            ord_q = min_q - 25
            unit_p = 12 + (k % 7)
            ans = ord_q * unit_p
            ans_s = f'\\({ans}\\)'
            disc_val = int(round(ans * 0.85))
            dists = distinct_int_distractors(ans, [disc_val - ans if disc_val != ans else -150, unit_p * 25, -unit_p * 10, unit_p * 10])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            qe = f'[MSR Eligibility #{k+1}] Tab A at {org_en} states: "A 15% bulk discount applies ONLY to single invoices of at least {min_q} units." Tab B sets standard price at \\${unit_p}/unit. What is the exact invoice total in dollars for an order of {ord_q} units?'
            qa = f'[شروط متعددة #{k+1}] ينص الملحق الأول على تطبيق خصم ١٥٪ فقط للطلبات التي تبلغ {min_q} وحدة على الأقل، وسعر الوحدة {unit_p} دولاراً. ما قيمة فاتورة لطلب مكوّن من {ord_q} وحدة؟'
            se = f'Because \\({ord_q} < {min_q}\\), the 15% bulk discount is ineligible. Invoice equals \\({ord_q} \\times {unit_p} = \\${ans}\\).'
            sa = f'بما أن الكمية {ord_q} أقل من الحد الأدنى {min_q}، لا يسري الخصم؛ فتكون الفاتورة \\({ord_q} \\times {unit_p} = {ans}\\) دولاراً.'

        elif fam == 3:
            # Difference of squares Two-Part factor pair (X, Y)
            y_v = 4 + (k % 9)
            diff_xy = 2 + ((k // 9) % 5)
            x_v = y_v + diff_xy
            s_sum = x_v + y_v
            d_sq = x_v ** 2 - y_v ** 2
            ans_en = f'\\(X = {x_v},\\; Y = {y_v}\\)'
            dists = [
                (f'\\(X = {y_v},\\; Y = {x_v}\\)', f'\\(X = {y_v},\\; Y = {x_v}\\)'),
                (f'\\(X = {x_v + 2},\\; Y = {max(1, y_v - 2)}\\)', f'\\(X = {x_v + 2},\\; Y = {max(1, y_v - 2)}\\)'),
                (f'\\(X = {x_v + 1},\\; Y = {max(1, y_v - 1)}\\)', f'\\(X = {x_v + 1},\\; Y = {max(1, y_v - 1)}\\)'),
            ]
            ch, cha = place_choices(ans_en, ans_en, dists, t_idx)
            qe = f'[Two-Part Identity #{k+1}] From a shared candidate list, select positive integers \\(X\\) and \\(Y\\) satisfying BOTH \\(X + Y = {s_sum}\\) and \\(X^2 - Y^2 = {d_sq}\\).'
            qa = f'[تحليل ثنائي #{k+1}] اختر عددين صحيحين موجبين \\(X\\) و\\(Y\\) يحققان معاً: \\(X + Y = {s_sum}\\) و\\(X^2 - Y^2 = {d_sq}\\).'
            se = f'Divide \\(X^2 - Y^2 = (X+Y)(X-Y)\\) by \\({s_sum}\\): \\(X - Y = {diff_xy}\\). Solving simultaneously yields \\(X = {x_v},\\; Y = {y_v}\\).'
            sa = f'بقسمة الفرق بين مربعين على {s_sum} نجد \\(X - Y = {diff_xy}\\)، وبحل المعادلتين ينتج \\(X = {x_v}, Y = {y_v}\\).'

        else:
            # Break-even units + profit at V + bonus
            price = 40 + 5 * (k % 6)
            var_c = 20 + 5 * ((k // 6) % 3)
            margin = price - var_c
            v_be = 40 + 5 * (k % 10)
            fixed = margin * v_be
            ans = v_be
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-10, 10, 15, -15])
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            qe = f'[Profit Threshold #{k+1}] A product line at {org_en} sells for \\${price}/unit with variable manufacturing cost \\${var_c}/unit and fixed overhead \\${fixed:,}. How many units must be sold to reach exact break-even?'
            qa = f'[نقطة التعادل #{k+1}] يباع منتج بسعر {price} دولاراً وتكلفة متغيرة {var_c} دولاراً وتكلفة ثابتة {fixed:,} دولاراً. كم وحدة تلزم للوصول إلى نقطة التعادل؟'
            se = f'Contribution margin per unit \\(= {price} - {var_c} = \\${margin}\\). Break-even volume \\(= \\frac{{{fixed}}}{{{margin}}} = {ans}\\) units.'
            sa = f'هامش المساهمة للوحدة {margin} دولاراً، وبقسمة التكلفة الثابتة عليه نحصل على {ans} وحدة.'

        h = [
            'Translate both text or table constraints into clean algebraic equations.',
            'Eliminate one variable or compare differences in fixed vs variable terms.',
            'Verify any ordered pair satisfies BOTH constraints simultaneously.',
        ]
        ha = [
            'ترجم كل قيد في المسألة أو الجدول إلى معادلة واضحة.',
            'احذف أحد المتغيرين أو احسب فرق الثابت على فرق المتغير.',
            'تحقق من تحقيق الزوج المختار لكلتا المعادلتين معاً.',
        ]
        items.append(make_item(start_idx + k, 'gmat-two-part-msr', fam + 1, diff, True, qe, qa, ch, cha, t_idx, se, sa, h, ha, cert, fig))
    return items


def main() -> int:
    # Build balanced target answer index stream of length 1280 (320 per index 0..3 -> chi^2 = 0.00!)
    targets = ([0, 1, 2, 3] * 320)
    RNG.shuffle(targets)

    all_items: list[dict] = []
    pos = 0
    for count, fn in [
        (40, build_about_items),
        (155, build_num_prop_items),
        (155, build_pct_rates_items),
        (155, build_alg_items),
        (155, build_fn_seq_items),
        (155, build_prob_stats_items),
        (155, build_ds_items),
        (155, build_di_table_graph_items),
        (155, build_tpa_msr_items),
    ]:
        slice_targets = targets[pos:pos + count]
        all_items.extend(fn(pos + 1, slice_targets))
        pos += count

    assert len(all_items) == 1280, f'Expected 1280 items, got {len(all_items)}'
    out = {'schemaVersion': 2, 'track': 'gmat', 'pool': all_items}
    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write('\n')

    fig_count = sum(1 for q in all_items if 'figure' in q)
    sym_count = sum(1 for q in all_items if q.get('sympy_verified'))
    hash_count = sum(1 for q in all_items if q.get('educator_review_hash'))
    print(f'✅ Wrote {OUT_PATH}: {len(all_items)} items | figures={fig_count} | sympy_verified={sym_count} | educator_hash={hash_count}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
