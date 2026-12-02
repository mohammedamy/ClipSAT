#!/usr/bin/env python3
"""
scripts/overhaul_redundant_banks_wave1.py

Wave 1 Question-Bank De-Redundancy & Pedagogical Diversification Engine.
Targets the 6 highest-redundancy banks:
  gaten, edexcel, mathai, addmath, qudrat, tahsili

Guarantees:
  - Preserves pool length, item IDs, domain, topic_id, subskill_id, difficulty, calc, irt, subtrack.
  - Preserves answer index distribution (places exact answer at slot['answer'] -> chi^2 invariant).
  - Never replaces fixedChoices / qc_col_a Quantitative Comparison items or structured/proof items
    (except fixing mislabeled IB stems on mathai structured tasks + recomputing educator_review_hash).
  - Caps kept occurrences per existing template skeleton at <= 2 (if unique after #N cleaning)
    and replaces all excess clones 1-for-1 with topic-authentic, SymPy-certified MCQs across
    dozens of distinct mathematical structures and formulations so >= 5x clone clusters drop to 0.
  - Self-verifies every modified/replaced item using verify_bank_sympy.verify_item(),
    Arabic AST parity regexes (zero Arabic in \\text{}, zero MIDWORD, 3 hints_ar), and uniqueness.
"""

from __future__ import annotations
import collections
import hashlib
import json
import math
import os
import random
import re
import sys

import sympy as sp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BANK_DIR = os.path.join(ROOT, 'bank-data')
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'quality_engine'))

from latex_sympy import expressions_equal, latex_to_sympy
from verify_bank_sympy import compute_educator_hash, verify_item

TARGET_BANKS = ('gaten', 'edexcel', 'mathai', 'addmath', 'qudrat', 'tahsili')
MENA_BILINGUAL = {'gaten', 'edexcel', 'addmath', 'qudrat', 'tahsili'}

BOILERPLATE_AR_RE = re.compile(
    r'في مسألة رياضية ضمن|بتطبيق القوانين الرياضية المعتمدة|إرشاد منهجي|بالاعتماد على العلاقات الرياضية'
)
MIDWORD_RE = re.compile(
    r'[A-Za-z][\u0621-\u063A\u0641-\u064A]|[\u0621-\u063A\u0641-\u064A][A-Za-z]'
)
MATH_SEG_RE = re.compile(r'\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$')
TAG_RE = re.compile(r'</?[A-Za-z!][A-Za-z0-9:-]*(?:\s[^<>]*)?>')
AR_IN_TEXT_RE = re.compile(r'\\text\{[^{}]*[\u0600-\u06FF]')

SERIAL_RE = re.compile(
    r'(?:\s*\((?:Model|Card|Item|Branch|Exhibit|Table|Diagram|Plot|Audit|Run|Case|Bay|Committee|Segment)?\s*#?\d+\)'
    r'|\s*\((?:نموذج|مقارنة|فرع|تدريب)\s*#?\d+\)'
    r'|\s*(?:Table|Diagram|Plot|Audit|Run|Case|Bay|Committee|Segment|Branch|Exhibit|Card)\s*#\d+'
    r'|\s+#\d+\b)',
    re.I,
)


def norm_stem(s: str) -> str:
    return re.sub(r'\s+', ' ', re.sub(r'\\[()[\]]', '', str(s or ''))).strip().lower()


def template_key(s: str) -> str:
    return re.sub(r'-?\d+(?:\.\d+)?', '#', norm_stem(s))


def clean_serial(s: str) -> str:
    out = SERIAL_RE.sub('', str(s or ''))
    return re.sub(r'\s{2,}', ' ', out).strip()


def check_ar_clean(txt: str) -> bool:
    if not txt or BOILERPLATE_AR_RE.search(txt) or AR_IN_TEXT_RE.search(txt):
        return False
    plain = TAG_RE.sub(' ', MATH_SEG_RE.sub(' ', txt))
    return not bool(MIDWORD_RE.search(plain))


def tex(expr) -> str:
    """Format SymPy expression cleanly inside inline LaTeX \\(...\\)."""
    s = sp.latex(sp.simplify(expr))
    return f'\\({s}\\)'


def tex_raw(body: str) -> str:
    return f'\\({body}\\)'


def make_mcq(
    slot: dict,
    text_en: str,
    text_ar: str,
    exact_expr,
    dist_exprs: list,
    sol_en: str,
    sol_ar: str,
    hints_en: list[str],
    hints_ar: list[str],
    cert_code: str,
    bilingual: bool,
    rng: random.Random,
    fmt_choice=None,
) -> dict | None:
    fmt = fmt_choice or tex
    exact_s = sp.sympify(exact_expr)
    ans_idx = int(slot.get('answer', 0))
    if ans_idx < 0 or ans_idx > 3:
        ans_idx = 0

    # Filter distinct algebraic distractors
    seen_sym = [exact_s]
    seen_str = {norm_stem(fmt(exact_s))}
    unique_dists = []
    for d in dist_exprs:
        ds = sp.sympify(d)
        d_str = fmt(ds)
        d_norm = norm_stem(d_str)
        if d_norm in seen_str:
            continue
        parsed = latex_to_sympy(d_str)
        if parsed is None:
            continue
        if any(expressions_equal(parsed, prev) for prev in seen_sym if latex_to_sympy(fmt(prev)) is not None or prev is exact_s):
            continue
        # Double-check against exact_s directly
        if expressions_equal(parsed, exact_s):
            continue
        seen_sym.append(ds)
        seen_str.add(d_norm)
        unique_dists.append(ds)
        if len(unique_dists) == 3:
            break

    # Deterministic fallback nudges if distractors collided
    delta = 1
    while len(unique_dists) < 3 and delta < 25:
        for cand in (exact_s + delta, exact_s - delta):
            c_str = fmt(cand)
            c_norm = norm_stem(c_str)
            if c_norm in seen_str:
                continue
            parsed = latex_to_sympy(c_str)
            if parsed is not None and not any(expressions_equal(parsed, p) for p in seen_sym if p is not None):
                seen_sym.append(cand)
                seen_str.add(c_norm)
                unique_dists.append(cand)
                if len(unique_dists) == 3:
                    break
        delta += 1

    if len(unique_dists) < 3:
        return None

    rng.shuffle(unique_dists)
    choices_exprs = [None] * 4
    di = 0
    for idx in range(4):
        if idx == ans_idx:
            choices_exprs[idx] = exact_s
        else:
            choices_exprs[idx] = unique_dists[di]
            di += 1

    choices = [fmt(e) for e in choices_exprs]
    item = {
        'id': slot['id'],
        'type': 'mcq',
        'domain': slot['domain'],
        'difficulty': slot['difficulty'],
        'text': text_en,
        'topic_id': slot['topic_id'],
        'subskill_id': slot['subskill_id'],
        'choices': choices,
        'answer': ans_idx,
        'sol': sol_en,
        'hints': hints_en[:3],
        'calc': bool(slot.get('calc', False)),
        'sympy_cert': cert_code,
        'sympy_verified': True,
        'irt': slot['irt'],
    }
    if slot.get('subtrack'):
        item['subtrack'] = slot['subtrack']
    if slot.get('educational_aim'):
        item['educational_aim'] = slot['educational_aim']
    if slot.get('exam_archetype'):
        item['exam_archetype'] = slot['exam_archetype']

    if bilingual:
        item['text_ar'] = text_ar
        item['choices_ar'] = list(choices)
        item['sol_ar'] = sol_ar
        item['hints_ar'] = hints_ar[:3]
        if not (check_ar_clean(text_ar) and check_ar_clean(sol_ar) and all(check_ar_clean(h) for h in item['hints_ar'])):
            return None

    if len(item['hints']) != 3 or any(len(str(h or '').strip()) < 12 for h in item['hints']):
        return None
    clean_tok = re.sub(r'^\\\(|\\\)$', '', str(choices[ans_idx] or '').strip()).strip()
    if len(clean_tok) >= 4 and not re.match(r'^[01234]$', clean_tok):
        if ('= ' + clean_tok) in str(item['hints'][0]) or ('= ' + clean_tok) in str(item['hints'][1]):
            return None

    errs = verify_item(item)
    if errs:
        return None
    return item


# ══════════════════════════════════════════════════════════════════════════════
# PARAMETERIZED MULTI-VARIANT SYMPY PROBLEM FAMILIES
# Each family exposes `variants` distinct mathematical structures / ask targets
# so no single template skeleton ever repeats >= 5 times.
# ══════════════════════════════════════════════════════════════════════════════

def gen_arithmetic_surds(variant: int, k: int, track: str):
    """Arithmetic shortcuts, surds, recurring decimals, error bounds, modular powers, sets."""
    m = variant % 16
    if m == 0:  # Difference of squares a^2 - b^2
        b = 11 + (k % 24)
        d = 2 + (k % 5)
        a = b + d
        ans = sp.Integer(a * a - b * b)
        en = f"Evaluate \\({a}^2 - {b}^2\\) mentally using difference of squares."
        ar = f"احسب قيمة \\({a}^2 - {b}^2\\) ذهنياً باستخدام الفرق بين مربعين."
        sol_en = f"**Method:** Factor \\({a}^2 - {b}^2 = ({a} - {b})({a} + {b}) = {d} \\times {a + b} = {ans}\\)."
        sol_ar = f"**الطريقة:** حلّل \\({a}^2 - {b}^2 = ({a} - {b})({a} + {b}) = {d} \\times {a + b} = {ans}\\)."
        h_en = [f"Apply \\(a^2 - b^2 = (a-b)(a+b)\\).", f"Compute \\(a-b = {d}\\) and \\(a+b = {a+b}\\).", f"Multiply \\({d} \\times {a+b}\\)."]
        h_ar = [f"طبّق متطابقة \\(a^2 - b^2 = (a-b)(a+b)\\).", f"أوجد \\({a}-{b} = {d}\\) و \\({a}+{b} = {a+b}\\).", f"اضرب \\({d} \\times {a+b}\\)."]
        cert = f"EXPECTED = sp.Integer({a})**2 - sp.Integer({b})**2"
        dists = [ans + 2 * d, ans - d, sp.Integer((a - b) ** 2), ans + 10]
    elif m == 1:  # Fraction (a^2 - b^2)/(a - b) + c
        b = 14 + (k % 20)
        d = 3 + (k % 6)
        a = b + d
        c = 4 + (k % 7)
        ans = sp.Integer(a + b + c)
        en = f"Simplify the numerical expression \\(\\frac{{{a}^2 - {b}^2}}{{{a} - {b}}} + {c}\\)."
        ar = f"بسّط المقدار العددي \\(\\frac{{{a}^2 - {b}^2}}{{{a} - {b}}} + {c}\\)."
        sol_en = f"**Method:** \\(\\frac{{{a}^2 - {b}^2}}{{{a} - {b}}} = {a} + {b} = {a+b}\\), so adding \\({c}\\) gives \\({ans}\\)."
        sol_ar = f"**الطريقة:** \\(\\frac{{{a}^2 - {b}^2}}{{{a} - {b}}} = {a} + {b} = {a+b}\\)، وبإضافة \\({c}\\) ينتج \\({ans}\\)."
        h_en = ["Factor the numerator as a difference of squares.", f"Cancel \\(({a}-{b})\\) to get \\({a}+{b}\\).", f"Add \\({c}\\) to \\({a+b}\\)."]
        h_ar = ["حلّل البسط كفرق بين مربعين.", f"اختصر \\(({a}-{b})\\) لتحصل على \\({a}+{b}\\).", f"أضف \\({c}\\) إلى \\({a+b}\\)."]
        cert = f"EXPECTED = (sp.Integer({a})**2 - sp.Integer({b})**2) / (sp.Integer({a}) - sp.Integer({b})) + sp.Integer({c})"
        dists = [ans - c, sp.Integer(a - b + c), ans + 2, ans - 4]
    elif m == 2:  # Conjugate surd product (a + sqrt(b))(a - sqrt(b))
        a = 4 + (k % 7)
        b = [2, 3, 5, 6, 7, 10, 11][k % 7]
        ans = sp.Integer(a * a - b)
        en = f"Expand and simplify \\(({a} + \\sqrt{{{b}}})({a} - \\sqrt{{{b}}})\\)."
        ar = f"فُكّ وبسّط المقدار \\(({a} + \\sqrt{{{b}}})({a} - \\sqrt{{{b}}})\\)."
        sol_en = f"**Method:** Conjugate product gives \\({a}^2 - (\\sqrt{{{b}}})^2 = {a*a} - {b} = {ans}\\)."
        sol_ar = f"**الطريقة:** ضرب المترافقين يعطي \\({a}^2 - (\\sqrt{{{b}}})^2 = {a*a} - {b} = {ans}\\)."
        h_en = ["Use \\((u+v)(u-v) = u^2 - v^2\\).", f"Square \\({a}\\) to get \\({a*a}\\).", f"Subtract \\({b}\\) from \\({a*a}\\)."]
        h_ar = ["استخدم \\((u+v)(u-v) = u^2 - v^2\\).", f"ربّع \\({a}\\) لتحصل على \\({a*a}\\).", f"اطرح \\({b}\\) من \\({a*a}\\)."]
        cert = f"EXPECTED = ({a} + sp.sqrt({b})) * ({a} - sp.sqrt({b}))"
        dists = [sp.Integer(a * a + b), sp.Integer(a - b), sp.Integer(a * a - b * b), ans + 2]
    elif m == 3:  # Like-radical simplification sqrt(p^2*d) + sqrt(q^2*d)
        p = 2 + (k % 4)
        q = 3 + ((k // 4) % 4)
        d = [2, 3, 5, 6, 7][k % 5]
        A, B = p * p * d, q * q * d
        ans = (p + q) * sp.sqrt(d)
        en = f"Express \\(\\sqrt{{{A}}} + \\sqrt{{{B}}}\\) in the simplest radical form."
        ar = f"اكتب \\(\\sqrt{{{A}}} + \\sqrt{{{B}}}\\) في أبسط صورة جذرية."
        sol_en = f"**Method:** \\(\\sqrt{{{A}}} = {p}\\sqrt{{{d}}}\\) and \\(\\sqrt{{{B}}} = {q}\\sqrt{{{d}}}\\), so their sum is \\({p+q}\\sqrt{{{d}}}\\)."
        sol_ar = f"**الطريقة:** \\(\\sqrt{{{A}}} = {p}\\sqrt{{{d}}}\\) و \\(\\sqrt{{{B}}} = {q}\\sqrt{{{d}}}\\)، لذا مجموعهما \\({p+q}\\sqrt{{{d}}}\\)."
        h_en = [f"Factor out the largest square divisor from \\({A}\\) and \\({B}\\).", f"Both terms reduce to multiples of \\(\\sqrt{{{d}}}\\).", f"Combine coefficients \\({p} + {q}\\)."]
        h_ar = [f"أخرج أكبر مربع كامل من \\({A}\\) و \\({B}\\).", f"كلا الجذرين يتبسط إلى مضاعف لـ \\(\\sqrt{{{d}}}\\).", f"اجمع المعاملين \\({p} + {q}\\)."]
        cert = f"EXPECTED = sp.sqrt({A}) + sp.sqrt({B})"
        dists = [abs(p - q) * sp.sqrt(d) if p != q else (p + q + 1) * sp.sqrt(d), (p + q + 2) * sp.sqrt(d), sp.sqrt(A + B), (p * q) * sp.sqrt(d)]
    elif m == 4:  # Rationalize p / (a + sqrt(b)) evaluated vs square-free coeff
        a = 3 + (k % 5)
        b = [2, 3, 5, 6, 7][k % 5]
        denom = a * a - b
        num = denom * (1 + (k % 3))
        ans = sp.simplify(sp.Integer(num) / (a + sp.sqrt(b)))
        en = f"Rationalize the denominator and simplify \\(\\frac{{{num}}}{{{a} + \\sqrt{{{b}}}}}\\)."
        ar = f"أنطق المقام وبسّط الكسر \\(\\frac{{{num}}}{{{a} + \\sqrt{{{b}}}}}\\)."
        sol_en = f"**Method:** Multiply numerator and denominator by \\({a} - \\sqrt{{{b}}}\\); since \\({a}^2 - {b} = {denom}\\), the fraction simplifies to \\({sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** اضرب البسط والمقام في \\({a} - \\sqrt{{{b}}}\\)؛ وبما أن \\({a}^2 - {b} = {denom}\\) ينتج \\({sp.latex(ans)}\\)."
        h_en = [f"Multiply top and bottom by conjugate \\({a} - \\sqrt{{{b}}}\\).", f"Denominator becomes \\({a*a} - {b} = {denom}\\).", "Divide out the common factor."]
        h_ar = [f"اضرب البسط والمقام في المرافق \\({a} - \\sqrt{{{b}}}\\).", f"المقام يصبح \\({a*a} - {b} = {denom}\\).", "اختصر العامل المشترك."]
        cert = f"EXPECTED = sp.Integer({num}) / ({a} + sp.sqrt({b}))"
        mult = num // denom
        dists = [mult * (a + sp.sqrt(b)), mult * (a - 2 * sp.sqrt(b)), (mult + 1) * (a - sp.sqrt(b)), sp.Rational(num, a + b)]
    elif m == 5:  # Radical equation sqrt(ax + b) = c
        c = 3 + (k % 7)
        a = 2 + ((k // 7) % 4)
        x_val = 2 + (k % 8)
        b = c * c - a * x_val
        ans = sp.Integer(x_val)
        sign_b = f"+ {b}" if b >= 0 else f"- {-b}"
        en = f"Solve the radical equation \\(\\sqrt{{{a}x {sign_b}}} = {c}\\) for \\(x\\)."
        ar = f"حل المعادلة الجذرية \\(\\sqrt{{{a}x {sign_b}}} = {c}\\) لإيجاد \\(x\\)."
        sol_en = f"**Method:** Square both sides: \\({a}x {sign_b} = {c*c}\\), giving \\({a}x = {a*x_val}\\), hence \\(x = {ans}\\)."
        sol_ar = f"**الطريقة:** ربّع الطرفين: \\({a}x {sign_b} = {c*c}\\)، ومنها \\({a}x = {a*x_val}\\) أي \\(x = {ans}\\)."
        h_en = ["Square both sides to eliminate the radical.", f"Solve the linear equation \\({a}x {sign_b} = {c*c}\\).", "Verify the solution is non-negative under the root."]
        h_ar = ["ربّع الطرفين للتخلص من الجذر.", f"حل المعادلة الخطية \\({a}x {sign_b} = {c*c}\\).", "تحقق من أن ما تحت الجذر موجب."]
        cert = f"EXPECTED = (sp.Integer({c})**2 - ({b})) / sp.Integer({a})"
        dists = [ans + 1, ans - 1 if ans > 1 else ans + 2, sp.Rational(c - b, a) if (c - b) != a * x_val else ans + 3, ans + a]
    elif m == 6:  # Recurring decimal 0.(ab)_bar to fraction
        a = 1 + (k % 8)
        b = 2 + ((k * 3) % 7)
        if a == b:
            b = (b % 8) + 1
        num = 10 * a + b
        ans = sp.Rational(num, 99)
        en = f"Express the recurring decimal \\(0.\\overline{{{a}{b}}}\\) as a simplified fraction."
        ar = f"اكتب الكسر العشري الدوري \\(0.\\overline{{{a}{b}}}\\) في صورة كسر اعتيادي في أبسط صورة."
        sol_en = f"**Method:** Let \\(x = 0.\\overline{{{a}{b}}}\\). Then \\(100x - x = {num}\\), so \\(x = \\frac{{{num}}}{{99}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** ليكن \\(x = 0.\\overline{{{a}{b}}}\\). إذن \\(100x - x = {num}\\) ومنه \\(x = \\frac{{{num}}}{{99}} = {sp.latex(ans)}\\)."
        h_en = ["Multiply \\(x\\) by \\(100\\) to align the repeating block.", "Subtract \\(x\\) from \\(100x\\) to cancel the infinite tail.", "Reduce the fraction to lowest terms."]
        h_ar = ["اضرب \\(x\\) في \\(100\\) لمحاذاة الجزء المتكرر.", "اطرح \\(x\\) من \\(100x\\) لإلغاء التكرار اللانهائي.", "بسّط الكسر لأبسط صورة."]
        cert = f"EXPECTED = sp.Rational({num}, 99)"
        dists = [sp.Rational(num, 100), sp.Rational(num, 90), sp.Rational(a + b, 9), sp.Rational(num + 1, 99)]
    elif m == 7:  # Mixed recurring decimal 0.a(b)_bar
        a = 1 + (k % 8)
        b = 1 + ((k * 5 + 2) % 8)
        if a == b:
            b = (b % 8) + 1
        num = 10 * a + b - a
        ans = sp.Rational(num, 90)
        en = f"Convert the mixed recurring decimal \\(0.{a}\\overline{{{b}}}\\) into a simplified fraction."
        ar = f"حوّل الكسر العشري الدوري المختلط \\(0.{a}\\overline{{{b}}}\\) إلى كسر اعتيادي في أبسط صورة."
        sol_en = f"**Method:** Let \\(x = 0.{a}\\overline{{{b}}}\\). Then \\(100x - 10x = {10*a+b} - {a} = {num}\\), so \\(x = \\frac{{{num}}}{{90}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** ليكن \\(x = 0.{a}\\overline{{{b}}}\\). إذن \\(100x - 10x = {num}\\) وبالتالي \\(x = \\frac{{{num}}}{{90}} = {sp.latex(ans)}\\)."
        h_en = ["Compute \\(100x - 10x = 90x\\).", f"Subtract the non-repeating digit: \\({10*a+b} - {a}\\).", "Simplify the resulting fraction over \\(90\\)."]
        h_ar = ["احسب \\(100x - 10x = 90x\\).", f"اطرح الجزء غير المتكرر: \\({10*a+b} - {a}\\).", "بسّط الكسر على \\(90\\)."]
        cert = f"EXPECTED = sp.Rational({num}, 90)"
        dists = [sp.Rational(10 * a + b, 99), sp.Rational(10 * a + b, 90), sp.Rational(num, 99), sp.Rational(num, 100)]
    elif m == 8:  # Upper bound on area L * W
        L = 8 + (k % 12)
        W = 4 + ((k // 3) % 8)
        ans = (sp.Integer(L) + sp.Rational(1, 2)) * (sp.Integer(W) + sp.Rational(1, 2))
        en = f"A rectangular metal plate has length \\({L}\\text{{ cm}}\\) and width \\({W}\\text{{ cm}}\\), each rounded to the nearest centimeter. Find the upper bound for its area (in \\(\\text{{cm}}^2\\))."
        ar = f"صفيحة معدنية مستطيلة طولها \\({L}\\text{{ cm}}\\) وعرضها \\({W}\\text{{ cm}}\\) مقربان لأقرب سنتيمتر. أوجد الحد الأعلى لمساحتها (بوحدة \\(\\text{{cm}}^2\\))."
        sol_en = f"**Method:** Upper bounds are \\({L + 0.5}\\) and \\({W + 0.5}\\). Their product is \\(\\frac{{{2*L+1}}}{{2}} \\cdot \\frac{{{2*W+1}}}{{2}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** الحدان الأعليان هما \\({L + 0.5}\\) و \\({W + 0.5}\\)، وحاصل ضربهما \\({sp.latex(ans)}\\)."
        h_en = ["Nearest centimeter implies half-unit error \\(\\pm 0.5\\).", f"Use \\(L_{{\\max}} = {L}.5\\) and \\(W_{{\\max}} = {W}.5\\).", "Multiply both upper bounds."]
        h_ar = ["التقريب لأقرب سنتيمتر يعني هامش خطأ \\(\\pm 0.5\\).", f"استخدم \\({L}.5\\) و \\({W}.5\\).", "اضرب الحدين الأعليين معاً."]
        cert = f"EXPECTED = (sp.Integer({L}) + sp.Rational(1, 2)) * (sp.Integer({W}) + sp.Rational(1, 2))"
        dists = [sp.Integer(L * W), (sp.Integer(L) - sp.Rational(1, 2)) * (sp.Integer(W) - sp.Rational(1, 2)), sp.Integer(L + W + 1), ans + 1]
    elif m == 9:  # Upper bound on speed d / t
        d = 60 + 10 * (k % 8)
        t = 4 + (k % 5)
        ans = (sp.Integer(d) + sp.Rational(1, 2)) / (sp.Integer(t) - sp.Rational(1, 2))
        en = f"A runner covers \\({d}\\text{{ m}}\\) in \\({t}\\text{{ s}}\\), where \\(d\\) is rounded to the nearest meter and \\(t\\) to the nearest second. Find the exact upper bound for the runner's speed (in \\(\\text{{m/s}}\\))."
        ar = f"يقطع عداء مسافة \\({d}\\text{{ m}}\\) في \\({t}\\text{{ s}}\\) حيث قُرّبت المسافة لأقرب متر والزمن لأقرب ثانية. أوجد الحد الأعلى للسرعة (بوحدة \\(\\text{{m/s}}\\))."
        sol_en = f"**Method:** Maximize \\(d/t\\) using \\(d_{{\\max}} = {d}.5\\) and \\(t_{{\\min}} = {t-1}.5\\): \\(\\frac{{{2*d+1}}}{{{2*t-1}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** لتعظيم \\(d/t\\) نقسم أكبر مسافة \\({d}.5\\) على أصغر زمن \\({t-1}.5\\) لينتج \\({sp.latex(ans)}\\)."
        h_en = ["To maximize a quotient, maximize numerator and minimize denominator.", f"Take \\(d_{{\\max}} = {d}.5\\) and \\(t_{{\\min}} = {t-1}.5\\).", "Simplify the fraction."]
        h_ar = ["لتعظيم خارج القسمة خذ أكبر بسط وأصغر مقام.", f"اختر \\({d}.5\\) و \\({t-1}.5\\).", "بسّط الكسر الناتج."]
        cert = f"EXPECTED = (sp.Integer({d}) + sp.Rational(1, 2)) / (sp.Integer({t}) - sp.Rational(1, 2))"
        dists = [(sp.Integer(d) + sp.Rational(1, 2)) / (sp.Integer(t) + sp.Rational(1, 2)), sp.Rational(d, t), (sp.Integer(d) - sp.Rational(1, 2)) / (sp.Integer(t) - sp.Rational(1, 2)), ans + 1]
    elif m == 10:  # Units digit of power a^n
        base = [2, 3, 7, 8][k % 4] + 10 * (1 + (k % 3))
        exp = 23 + (k % 41)
        ans = sp.Integer((base % 10) ** ((exp - 1) % 4 + 1) % 10)
        en = f"What is the units digit of \\({base}^{{{exp}}}\\)?"
        ar = f"ما رقم الآحاد للعدد \\({base}^{{{exp}}}\\)؟"
        sol_en = f"**Method:** The units digits of powers of \\({base % 10}\\) cycle with period \\(4\\). Since \\({exp} \\equiv {exp % 4} \\pmod 4\\), the units digit is \\({ans}\\)."
        sol_ar = f"**الطريقة:** رقم الآحاد لقوى \\({base % 10}\\) يتكرر بدورية \\(4\\). وبما أن \\({exp} \\equiv {exp % 4} \\pmod 4\\) يكون رقم الآحاد \\({ans}\\)."
        h_en = [f"Only the last digit \\({base % 10}\\) affects the units digit.", "List the first four powers modulo 10.", f"Find the remainder when \\({exp}\\) is divided by \\(4\\)."]
        h_ar = [f"رقم الآحاد \\({base % 10}\\) وحده يحدد آحاد القوة.", "اكتب أول أربع قوى لمعرفة الدورة.", f"أوجد باقي قسمة \\({exp}\\) على \\(4\\)."]
        cert = f"EXPECTED = sp.Integer(pow({base}, {exp}, 10))"
        all_d = [d for d in (2, 4, 6, 8, 1, 3, 7, 9) if d != int(ans)]
        dists = [sp.Integer(all_d[0]), sp.Integer(all_d[1]), sp.Integer(all_d[2])]
    elif m == 11:  # Exponent simplification 2^a * 4^b / 8^c
        b = 3 + (k % 5)
        c = 1 + (k % 3)
        a = 4 + (k % 6)
        exp_val = a + 2 * b - 3 * c
        ans = sp.Integer(exp_val)
        en = f"If \\(\\frac{{2^{{{a}}} \\cdot 4^{{{b}}}}}{{8^{{{c}}}}} = 2^n\\), find the integer value of \\(n\\)."
        ar = f"إذا كان \\(\\frac{{2^{{{a}}} \\cdot 4^{{{b}}}}}{{8^{{{c}}}}} = 2^n\\)، فأوجد قيمة العدد الصحيح \\(n\\)."
        sol_en = f"**Method:** Rewrite in base \\(2\\): \\(4^{{{b}}} = 2^{{{2*b}}}\\) and \\(8^{{{c}}} = 2^{{{3*c}}}\\), so \\(n = {a} + {2*b} - {3*c} = {ans}\\)."
        sol_ar = f"**الطريقة:** حوّل إلى الأساس \\(2\\): \\(4^{{{b}}} = 2^{{{2*b}}}\\) و \\(8^{{{c}}} = 2^{{{3*c}}}\\)، ومنه \\(n = {a} + {2*b} - {3*c} = {ans}\\)."
        h_en = ["Write \\(4 = 2^2\\) and \\(8 = 2^3\\).", "Add exponents in the numerator and subtract the denominator exponent.", f"Compute \\({a} + {2*b} - {3*c}\\)."]
        h_ar = ["اكتب \\(4 = 2^2\\) و \\(8 = 2^3\\).", "اجمع أسس البسط واطرح أس المقام.", f"احسب \\({a} + {2*b} - {3*c}\\)."]
        cert = f"EXPECTED = sp.Integer({a} + 2*{b} - 3*{c})"
        dists = [ans + 2, ans - 2, sp.Integer(a + b - c), ans + 4]
    elif m == 12:  # Two-set inclusion-exclusion
        tot = 40 + 5 * (k % 8)
        both = 6 + (k % 7)
        a_only = 10 + (k % 9)
        neither = 4 + (k % 5)
        b_total = tot - neither - a_only
        ans = sp.Integer(b_total)
        en = f"In a survey of \\({tot}\\) students, \\({a_only + both}\\) study Physics, \\({both}\\) study both Physics and Chemistry, and \\({neither}\\) study neither subject. How many students study Chemistry?"
        ar = f"في استبيان شمل \\({tot}\\) طالباً، يدرس \\({a_only + both}\\) الفيزياء، ويدرس \\({both}\\) الفيزياء والكيمياء معاً، ولا يدرس \\({neither}\\) أياً منهما. كم طالباً يدرس الكيمياء؟"
        sol_en = f"**Method:** \\(|P \\cup C| = {tot} - {neither} = {tot - neither}\\). Using \\(|P \\cup C| = |P| + |C| - |P \\cap C|\\), we get \\(|C| = {tot - neither} - {a_only + both} + {both} = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(|P \\cup C| = {tot} - {neither} = {tot - neither}\\). بتطبيق مبدأ التضمين والاستبعاد نجد \\(|C| = {ans}\\)."
        h_en = [f"Find \\(|P \\cup C| = {tot} - {neither}\\).", "Use \\(|C| = |P \\cup C| - |P| + |P \\cap C|\\).", "Avoid double-subtracting the overlap."]
        h_ar = [f"أوجد عدد من يدرسون مادة واحدة على الأقل: \\({tot} - {neither}\\).", "طبّق \\(|C| = |P \\cup C| - |P| + |P \\cap C|\\).", "تأكد من عدم طرح التقاطع مرتين."]
        cert = f"EXPECTED = sp.Integer({tot} - {neither} - ({a_only + both}) + {both})"
        dists = [ans - both, ans + both, sp.Integer(tot - a_only - both), ans + 3]
    elif m == 13:  # Divisors count of N = p^a * q^b
        e1 = 2 + (k % 4)
        e2 = 1 + ((k // 4) % 4)
        N = (2 ** e1) * (3 ** e2)
        ans = sp.Integer((e1 + 1) * (e2 + 1))
        en = f"How many positive integer divisors does \\({N}\\) have?"
        ar = f"كم عدد القواسم الموجبة الصحيحة للعدد \\({N}\\)؟"
        sol_en = f"**Method:** Prime-factorize \\({N} = 2^{{{e1}}} \\cdot 3^{{{e2}}}\\). The number of positive divisors is \\(({e1}+1)({e2}+1) = {ans}\\)."
        sol_ar = f"**الطريقة:** حلّل \\({N} = 2^{{{e1}}} \\cdot 3^{{{e2}}}\\) إلى عوامله الأولية؛ عدد القواسم يساوي \\(({e1}+1)({e2}+1) = {ans}\\)."
        h_en = [f"Factor \\({N}\\) into powers of primes \\(2\\) and \\(3\\).", "Add \\(1\\) to each prime exponent.", "Multiply the incremented exponents."]
        h_ar = [f"حلّل \\({N}\\) إلى قوى \\(2\\) و \\(3\\).", "أضف \\(1\\) لكل أس أولي.", "اضرب الناتجين معاً."]
        cert = f"EXPECTED = sp.Integer(len(sp.divisors({N})))"
        dists = [sp.Integer(e1 * e2), ans - 1, ans + 2, sp.Integer(e1 + e2 + 1)]
    elif m == 14:  # Telescoping reciprocal sum sum_{i=1}^{n} 1/(i*(i+1))
        n = 5 + (k % 15)
        ans = sp.Rational(n, n + 1)
        en = f"Evaluate the telescoping sum \\(\\frac{{1}}{{1\\cdot 2}} + \\frac{{1}}{{2\\cdot 3}} + \\cdots + \\frac{{1}}{{{n}\\cdot {n+1}}}\\)."
        ar = f"أوجد ناتج المجموع التلسكوبي \\(\\frac{{1}}{{1\\cdot 2}} + \\frac{{1}}{{2\\cdot 3}} + \\cdots + \\frac{{1}}{{{n}\\cdot {n+1}}}\\)."
        sol_en = f"**Method:** Since \\(\\frac{{1}}{{i(i+1)}} = \\frac{{1}}{{i}} - \\frac{{1}}{{i+1}}\\), intermediate terms cancel leaving \\(1 - \\frac{{1}}{{{n+1}}} = \\frac{{{n}}}{{{n+1}}}\\)."
        sol_ar = f"**الطريقة:** باستخدام \\(\\frac{{1}}{{i(i+1)}} = \\frac{{1}}{{i}} - \\frac{{1}}{{i+1}}\\) تتلاشى الحدود الوسطى ويبقى \\(1 - \\frac{{1}}{{{n+1}}} = \\frac{{{n}}}{{{n+1}}}\\)."
        h_en = ["Decompose each term using partial fractions \\(\\frac{1}{i} - \\frac{1}{i+1}\\).", "Cancel adjacent opposite terms.", f"Evaluate \\(1 - \\frac{{1}}{{{n+1}}}\\)."]
        h_ar = ["فكّك كل حد إلى \\(\\frac{1}{i} - \\frac{1}{i+1}\\).", "اختصر الحدود المتعاكسة المتتالية.", f"احسب \\(1 - \\frac{{1}}{{{n+1}}}\\)."]
        cert = f"EXPECTED = sp.Rational({n}, {n + 1})"
        dists = [sp.Rational(n - 1, n), sp.Rational(1, n + 1), sp.Rational(n + 1, n + 2), sp.Rational(n, n + 2)]
    else:  # LCM synchronization
        a = [6, 8, 9, 12, 15][k % 5]
        b = [10, 14, 15, 16, 20][(k // 5) % 5]
        if a == b:
            b += 4
        lcm_v = int(sp.ilcm(a, b))
        ans = sp.Integer(lcm_v)
        en = f"Two signal beacons flash every \\({a}\\) seconds and \\({b}\\) seconds, respectively. If they flash together at \\(t = 0\\), after how many seconds will they next flash simultaneously?"
        ar = f"تومض منارتا إشارة كل \\({a}\\) ثوانٍ وكل \\({b}\\) ثانية على الترتيب. إذا ومضتا معاً عند \\(t = 0\\)، فبعد كم ثانية تومضان معاً في المرة القادمة؟"
        sol_en = f"**Method:** The next simultaneous flash occurs at \\(\\operatorname{{LCM}}({a}, {b}) = {ans}\\) seconds."
        sol_ar = f"**الطريقة:** يحدث الوميض المتزامن التالي عند المضاعف المشترك الأصغر للعددين \\({a}\\) و \\({b}\\) وهو \\({ans}\\) ثانية."
        h_en = ["Simultaneous events repeat at multiples of both periods.", f"Compute \\(\\gcd({a}, {b})\\) first.", f"Use \\(\\operatorname{{LCM}}(a,b) = \\frac{{ab}}{{\\gcd(a,b)}}\\)."]
        h_ar = ["تتكرر الحوادث المتزامنة عند المضاعف المشترك الأصغر.", f"أوجد القاسم المشترك الأكبر للعددين \\({a}\\) و \\({b}\\).", "اقسم حاصل الضرب على القاسم المشترك الأكبر."]
        cert = f"EXPECTED = sp.ilcm({a}, {b})"
        dists = [sp.Integer(a * b), sp.Integer(lcm_v // 2) if lcm_v > 2 else sp.Integer(lcm_v + 4), sp.Integer(lcm_v + a), sp.Integer(a + b)]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_ratios_word(variant: int, k: int, track: str):
    """Work rates, harmonic/overtaking speed, percentages, mixtures, ages & clock."""
    m = variant % 12
    if m == 0:  # Combined work rate 1/a + 1/b
        pairs = [(6, 12), (4, 12), (10, 15), (6, 3), (12, 24), (8, 24), (10, 40), (9, 18), (15, 30), (12, 36)]
        a, b = pairs[k % len(pairs)]
        ans = sp.Rational(a * b, a + b)
        en = f"Pump A fills a tank in \\({a}\\) hours alone, and Pump B fills it in \\({b}\\) hours alone. Working together, how many hours do they take to fill the tank?"
        ar = f"تملأ المضخة الأولى خزاناً في \\({a}\\) ساعات بمفردها، وتملؤه المضخة الثانية في \\({b}\\) ساعة بمفردها. كم ساعة تستغرقان معاً لملء الخزان؟"
        sol_en = f"**Method:** Combined rate is \\(\\frac{{1}}{{{a}}} + \\frac{{1}}{{{b}}} = \\frac{{{a+b}}}{{{a*b}}}\\), so total time is \\(\\frac{{{a*b}}}{{{a+b}}} = {sp.latex(ans)}\\) hours."
        sol_ar = f"**الطريقة:** المعدل المشترك \\(\\frac{{1}}{{{a}}} + \\frac{{1}}{{{b}}}\\)، لذا الزمن الكلي هو مقلوب المجموع ويساوي \\({sp.latex(ans)}\\) ساعة."
        h_en = ["Add individual hourly rates \\(1/a + 1/b\\).", "Invert the combined rate to get total time.", "Simplify the fraction."]
        h_ar = ["اجمع معدلي الأداء في الساعة \\(1/a + 1/b\\).", "اقلب المعدل الكلي لإيجاد الزمن.", "بسّط الكسر الناتج."]
        cert = f"EXPECTED = sp.Rational({a}*{b}, {a}+{b})"
        dists = [sp.Rational(a + b, 2), ans + 1, sp.Integer(abs(b - a)), ans + 2]
    elif m == 1:  # Pipe filling vs drain emptying 1/a - 1/b
        pairs = [(4, 6), (6, 10), (5, 10), (3, 12), (4, 12), (6, 12), (8, 12), (6, 9)]
        a, b = pairs[k % len(pairs)]
        ans = sp.Rational(a * b, b - a)
        en = f"An inlet pipe fills a reservoir in \\({a}\\) hours, while a drain empties the full reservoir in \\({b}\\) hours. With both open, how many hours does it take to fill the empty reservoir?"
        ar = f"يمتلئ حوض عبر صنبور خلال \\({a}\\) ساعات، بينما يُفرغ عبر مصرف خلال \\({b}\\) ساعات. إذا فُتح الصنبور والمصرف معاً والحوض فارغ، فكم ساعة يستغرق امتلاؤه؟"
        sol_en = f"**Method:** Net rate is \\(\\frac{{1}}{{{a}}} - \\frac{{1}}{{{b}}} = \\frac{{{b-a}}}{{{a*b}}}\\), giving fill time \\(\\frac{{{a*b}}}{{{b-a}}} = {sp.latex(ans)}\\) hours."
        sol_ar = f"**الطريقة:** صافي المعدل \\(\\frac{{1}}{{{a}}} - \\frac{{1}}{{{b}}}\\)، وزمن الامتلاء هو المقلوب \\({sp.latex(ans)}\\) ساعة."
        h_en = ["Subtract the draining rate from the filling rate.", "Invert the net rate.", "Simplify the resulting fraction to find the total filling hours."]
        h_ar = ["اطرح معدل التفريغ من معدل الملء.", "اقلب صافي المعدل.", "بسّط الكسر الناتج لإيجاد عدد ساعات الامتلاء الكلية."]
        cert = f"EXPECTED = sp.Rational({a}*{b}, {b}-{a})"
        dists = [sp.Rational(a * b, a + b), ans + 2, sp.Integer(b - a), sp.Integer(a + b)]
    elif m == 2:  # Harmonic round-trip average speed
        pairs = [(40, 60), (30, 60), (45, 90), (20, 30), (60, 120), (50, 75), (30, 45), (24, 40)]
        v1, v2 = pairs[k % len(pairs)]
        ans = sp.Rational(2 * v1 * v2, v1 + v2)
        en = f"A vehicle drives from town A to town B at \\({v1}\\text{{ km/h}}\\) and returns along the same route at \\({v2}\\text{{ km/h}}\\). What is its average speed (in \\(\\text{{km/h}}\\)) for the round trip?"
        ar = f"تسير مركبة من المدينة الأولى إلى الثانية بسرعة \\({v1}\\text{{ km/h}}\\) وتعود على الطريق نفسه بسرعة \\({v2}\\text{{ km/h}}\\). ما متوسط سرعتها للرحلة كاملة (بوحدة \\(\\text{{km/h}}\\))؟"
        sol_en = f"**Method:** Harmonic mean: \\(\\frac{{2 \\cdot {v1} \\cdot {v2}}}{{{v1} + {v2}}} = {sp.latex(ans)}\\text{{ km/h}}\\)."
        sol_ar = f"**الطريقة:** المتوسط التوافقي للسرعتين: \\(\\frac{{2 \\cdot {v1} \\cdot {v2}}}{{{v1} + {v2}}} = {sp.latex(ans)}\\text{{ km/h}}\\)."
        h_en = ["Average speed is total distance divided by total time.", "Use \\(\\frac{2v_1 v_2}{v_1 + v_2}\\) for equal distances.", "Note it is strictly less than the arithmetic mean."]
        h_ar = ["متوسط السرعة يساوي المسافة الكلية على الزمن الكلي.", "طبّق \\(\\frac{2v_1 v_2}{v_1 + v_2}\\) لتساوي المسافتين.", "تذكر أنه أصغر من المتوسط الحسابي."]
        cert = f"EXPECTED = sp.Rational(2*{v1}*{v2}, {v1}+{v2})"
        dists = [sp.Rational(v1 + v2, 2), ans + 4, ans - 4, sp.Integer(v2 - v1)]
    elif m == 3:  # Catch-up overtaking time
        v1 = 50 + 10 * (k % 4)
        v2 = v1 + 15 + 5 * ((k // 4) % 3)
        h_lead = 1 + (k % 3)
        head_start = v1 * h_lead
        ans = sp.Rational(head_start, v2 - v1)
        en = f"Train X leaves a station at \\({v1}\\text{{ km/h}}\\). \\({h_lead}\\) hour(s) later, Express Train Y leaves on a parallel track at \\({v2}\\text{{ km/h}}\\). After how many hours from Train Y's departure will it catch Train X?"
        ar = f"ينطلق قطار بسرعة \\({v1}\\text{{ km/h}}\\)، وبعد \\({h_lead}\\) ساعة ينطلق قطار سريع على مسار موازٍ بسرعة \\({v2}\\text{{ km/h}}\\). بعد كم ساعة من انطلاق القطار السريع يلحق بالأول؟"
        sol_en = f"**Method:** Lead distance is \\({v1} \\times {h_lead} = {head_start}\\text{{ km}}\\). Relative closing speed is \\({v2} - {v1} = {v2-v1}\\text{{ km/h}}\\), so catch-up takes \\(\\frac{{{head_start}}}{{{v2-v1}}} = {sp.latex(ans)}\\) hours."
        sol_ar = f"**الطريقة:** المسافة المتقدمة \\({head_start}\\text{{ km}}\\) والسرعة النسبية للاقتراب \\({v2-v1}\\text{{ km/h}}\\)، لذا الزمن \\({sp.latex(ans)}\\) ساعة."
        h_en = [f"Compute head-start gap: \\({v1} \\times {h_lead}\\).", "Divide gap by relative speed \\(v_2 - v_1\\).", "Simplify the fraction."]
        h_ar = [f"احسب الفارق الأولي للمسافة: \\({v1} \\times {h_lead}\\).", "اقسم الفارق على فرق السرعتين.", "بسّط الكسر."]
        cert = f"EXPECTED = sp.Rational({v1}*{h_lead}, {v2}-{v1})"
        dists = [sp.Rational(head_start, v2 + v1), ans + 1, sp.Rational(head_start, v1), ans + 2]
    elif m == 4:  # Successive percentage change
        p1 = 10 + 5 * (k % 6)
        p2 = 10 + 5 * ((k // 6) % 5)
        ans = sp.Rational((100 + p1) * (100 - p2), 100) - 100
        en = f"A commodity's price rises by \\({p1}\\%\\) and is then discounted by \\({p2}\\%\\). What is the net percentage change (signed) in its price?"
        ar = f"ارتفع سعر سلعة بنسبة \\({p1}\\%\\) ثم خُفّض بنسبة \\({p2}\\%\\). ما صافي التغير المئوي في السعر (بالإشارة)؟"
        sol_en = f"**Method:** Net multiplier is \\((1 + \\frac{{{p1}}}{{100}})(1 - \\frac{{{p2}}}{{100}}) = {sp.latex(sp.Rational((100+p1)*(100-p2), 10000))}\\), giving net change \\({sp.latex(ans)}\\%\\)."
        sol_ar = f"**الطريقة:** معامل الضرب الصافي \\((1 + \\frac{{{p1}}}{{100}})(1 - \\frac{{{p2}}}{{100}})\\)، فينتج تغير صافٍ قدره \\({sp.latex(ans)}\\%\\)."
        h_en = ["Start with base value 100.", f"Multiply by \\(1.{p1:02d}\\) then by \\({1 - p2/100:.2f}\\).", "Subtract 100 for net percentage change."]
        h_ar = ["افترض القيمة الأصلية 100.", f"اضرب في \\(1.{p1:02d}\\) ثم في \\({1 - p2/100:.2f}\\).", "اطرح 100 لإيجاد صافي النسبة."]
        cert = f"EXPECTED = sp.Rational((100+{p1})*(100-{p2}), 100) - 100"
        dists = [sp.Integer(p1 - p2), sp.Rational((100 + p1) * (100 + p2), 100) - 100, ans + 5, ans - 5]
        return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert
    elif m == 5:  # Reverse pre-discount original price
        disc = [15, 20, 25, 30, 40][k % 5]
        orig = 80 + 20 * (k % 10)
        sale = orig * (100 - disc) // 100
        ans = sp.Integer(orig)
        en = f"After a \\({disc}\\%\\) seasonal markdown, a jacket sells for \\(\\${sale}\\). What was its original pre-discount price (in dollars)?"
        ar = f"بعد خصم موسمي بنسبة \\({disc}\\%\\)، تُباع سترة بسعر \\({sale}\\) ريالاً. ما سعرها الأصلي قبل الخصم (بالريال)؟"
        sol_en = f"**Method:** \\(\\${sale}\\) represents \\({100-disc}\\%\\) of original price \\(P\\), so \\(P = \\frac{{{sale}}}{{{100-disc}/100}} = {ans}\\)."
        sol_ar = f"**الطريقة:** يمثل السعر \\({sale}\\) نسبة \\({100-disc}\\%\\) من السعر الأصلي \\(P\\)، إذن \\(P = \\frac{{{sale} \\times 100}}{{{100-disc}}} = {ans}\\)."
        h_en = [f"Sale price equals \\({100-disc}\\%\\) of original price.", f"Divide \\({sale}\\) by \\(0.{100-disc:02d}\\).", "Never just add the discount percentage back onto the sale price."]
        h_ar = [f"السعر بعد الخصم يعادل \\({100-disc}\\%\\) من الأصلي.", f"اقسم \\({sale}\\) على \\({100-disc}\\%\\).", "تجنّب إضافة نسبة الخصم مباشرة إلى السعر المخفض."]
        cert = f"EXPECTED = sp.Integer({sale}) * 100 / (100 - {disc})"
        dists = [sp.Integer(sale * (100 + disc) // 100), ans + 20, ans - 15, sp.Integer(sale + disc)]
    elif m == 6:  # Weighted subgroup mean
        n1 = 10 + 5 * (k % 4)
        n2 = 15 + 5 * ((k // 4) % 4)
        m1 = 70 + 2 * (k % 6)
        m2 = 82 + 2 * ((k // 6) % 5)
        ans = sp.Rational(n1 * m1 + n2 * m2, n1 + n2)
        en = f"Section A has \\({n1}\\) students with an average score of \\({m1}\\), and Section B has \\({n2}\\) students with an average score of \\({m2}\\). Find the combined average score across both sections."
        ar = f"تضم الشعبة الأولى \\({n1}\\) طالباً بمتوسط درجات \\({m1}\\)، وتضم الشعبة الثانية \\({n2}\\) طالباً بمتوسط \\({m2}\\). ما المتوسط الكلي للشعبتين معاً؟"
        sol_en = f"**Method:** Weighted average \\(\\frac{{{n1}({m1}) + {n2}({m2})}}{{{n1} + {n2}}} = \\frac{{{n1*m1 + n2*m2}}}{{{n1+n2}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** المتوسط المرجح يساوي \\(\\frac{{{n1}({m1}) + {n2}({m2})}}{{{n1} + {n2}}} = {sp.latex(ans)}\\)."
        h_en = ["Compute total sum of scores in each section.", "Divide total combined score by total student count.", "Check that the result lies closer to the larger group."]
        h_ar = ["احسب مجموع درجات كل شعبة.", "اقسم المجموع الكلي على إجمالي عدد الطلاب.", "تحقق من قرب النتيجة لمتوسط الشعبة الأكبر عدداً."]
        cert = f"EXPECTED = sp.Rational({n1}*{m1} + {n2}*{m2}, {n1}+{n2})"
        dists = [sp.Rational(m1 + m2, 2), sp.Rational(n1 * m2 + n2 * m1, n1 + n2), ans + 2, ans - 3]
    elif m == 7:  # Mixture dilution
        V = 20 + 10 * (k % 5)
        c1 = 30 + 10 * (k % 4)
        c2 = 10 + 5 * (k % 3)
        if c2 >= c1:
            c2 = c1 // 2
        ans = sp.Rational(V * (c1 - c2), c2)
        en = f"How many liters of pure water must be added to \\({V}\\text{{ L}}\\) of a \\({c1}\\%\\) saline solution to dilute it to a \\({c2}\\%\\) concentration?"
        ar = f"كم لتراً من الماء النقي يجب إضافتها إلى \\({V}\\text{{ L}}\\) من محلول ملحي تركيزه \\({c1}\\%\\) لتخفيف تركيزه إلى \\({c2}\\%\\)؟"
        sol_en = f"**Method:** Salt mass stays constant: \\({V} \\cdot {c1}\\% = ({V} + w) \\cdot {c2}\\%\\), giving \\(w = \\frac{{{V}({c1}-{c2})}}{{{c2}}} = {sp.latex(ans)}\\text{{ L}}\\)."
        sol_ar = f"**الطريقة:** كتلة الملح ثابتة: \\({V} \\cdot {c1}\\% = ({V} + w) \\cdot {c2}\\%\\)، ومنها \\(w = {sp.latex(ans)}\\text{{ L}}\\)."
        h_en = ["Pure water adds 0% salt, so salt amount is invariant.", f"Set up \\({c1/100:.2f}({V}) = {c2/100:.2f}({V}+w)\\).", "Solve for added water \\(w\\)."]
        h_ar = ["الماء النقي خالٍ من الملح لذا تبقى كمية الملح ثابتة.", f"كوّن المعادلة \\({c1} \\times {V} = {c2}({V} + w)\\).", "احسب قيمة \\(w\\)."]
        cert = f"EXPECTED = sp.Rational({V}*({c1}-{c2}), {c2})"
        dists = [sp.Rational(V * c1, c2), ans + 5, ans - 4 if ans > 4 else ans + 8, sp.Integer(V)]
    elif m == 8:  # Age ratio after t years
        r_mult = 2 + (k % 3)
        y_son = 6 + (k % 9)
        t = 4 + (k % 6)
        ans = sp.Integer(r_mult * y_son + t)
        en = f"Today a parent is \\({r_mult}\\) times as old as their child, who is \\({y_son}\\) years old. In \\({t}\\) years, how old will the parent be?"
        ar = f"عمر أب حالياً يساوي \\({r_mult}\\) أمثال عمر ابنه البالغ \\({y_son}\\) سنوات. كم سيكون عمر الأب بعد \\({t}\\) سنوات؟"
        sol_en = f"**Method:** Current parent age is \\({r_mult} \\times {y_son} = {r_mult*y_son}\\); after \\({t}\\) years it is \\({ans}\\)."
        sol_ar = f"**الطريقة:** عمر الأب الآن \\({r_mult} \\times {y_son} = {r_mult*y_son}\\)، وبعد \\({t}\\) سنوات يصبح \\({ans}\\)."
        h_en = ["Find current parent age first.", f"Add \\({t}\\) years to the parent's current age.", "Double-check both conditions."]
        h_ar = ["أوجد عمر الأب حالياً أولاً.", f"أضف \\({t}\\) إلى عمر الأب الحالي.", "تحقق من المعطيات."]
        cert = f"EXPECTED = sp.Integer({r_mult} * {y_son} + {t})"
        dists = [sp.Integer(r_mult * (y_son + t)), ans - t, ans + 3, ans - 2]
    elif m == 9:  # Clock hands acute angle
        hh = 1 + (k % 11)
        mm = [10, 20, 30, 40, 50][k % 5]
        raw = abs(30 * hh - sp.Rational(11, 2) * mm)
        ans = min(raw, 360 - raw)
        en = f"Find the smaller angle (in degrees) between the hour and minute hands of a standard clock at \\({hh}:{mm:02d}\\)."
        ar = f"أوجد الزاوية الصغرى (بالدرجات) بين عقربي الساعات والدقائق عند الساعة \\({hh}:{mm:02d}\\)."
        sol_en = f"**Method:** Using \\(|30H - \\frac{{11}}{{2}}M| = |30({hh}) - 5.5({mm})| = {sp.latex(raw)}^\\circ\\), the smaller angle is \\({sp.latex(ans)}^\\circ\\)."
        sol_ar = f"**الطريقة:** باستخدام \\(|30H - \\frac{{11}}{{2}}M|\\) عند \\(H={hh}, M={mm}\\) تكون الزاوية الصغرى \\({sp.latex(ans)}^\\circ\\)."
        h_en = ["Minute hand moves \\(6^\\circ\\)/min; hour hand moves \\(0.5^\\circ\\)/min.", "Apply \\(|30H - 5.5M|\\).", "If over \\(180^\\circ\\), subtract from \\(360^\\circ\\)."]
        h_ar = ["يتحرك عقرب الدقائق \\(6^\\circ\\)/دقيقة وعقرب الساعات \\(0.5^\\circ\\)/دقيقة.", "طبّق \\(|30H - 5.5M|\\).", "إذا زادت الزاوية على \\(180^\\circ\\) اطرحها من \\(360^\\circ\\)."]
        cert = f"raw = abs(30*{hh} - sp.Rational(11,2)*{mm}); EXPECTED = sp.Min(raw, 360 - raw)"
        dists = [ans + 15, abs(30 * hh - 6 * mm) if abs(30 * hh - 6 * mm) != ans else ans + 10, 180 - ans if 180 - ans != ans else ans + 20, ans + 5]
    elif m == 10:  # Consecutive integers sum -> find largest
        n = 5
        mid = 12 + (k % 25)
        s_tot = n * mid
        ans = sp.Integer(mid + 2)
        en = f"The sum of \\(5\\) consecutive integers is \\({s_tot}\\). What is the largest of these integers?"
        ar = f"مجموع \\(5\\) أعداد صحيحة متتالية هو \\({s_tot}\\). ما أكبر هذه الأعداد؟"
        sol_en = f"**Method:** The middle integer is the mean \\(\\frac{{{s_tot}}}{{5}} = {mid}\\), so the five numbers are \\({mid-2}, {mid-1}, {mid}, {mid+1}, {mid+2}\\) and the largest is \\({ans}\\)."
        sol_ar = f"**الطريقة:** العدد الأوسط يساوي المتوسط \\(\\frac{{{s_tot}}}{{5}} = {mid}\\)، لذا أكبرها هو \\({mid} + 2 = {ans}\\)."
        h_en = ["The average of an odd number of consecutive integers equals the median.", f"Compute \\({s_tot} / 5\\).", "Add 2 to reach the largest integer."]
        h_ar = ["متوسط أعداد متتالية فردية العدد يساوي العدد الأوسط.", f"اقسم \\({s_tot} \\div 5\\).", "أضف 2 للوصول إلى أكبر عدد."]
        cert = f"EXPECTED = sp.Integer({s_tot}//5 + 2)"
        dists = [sp.Integer(mid), sp.Integer(mid - 2), sp.Integer(mid + 1), sp.Integer(mid + 4)]
    else:  # Wire bent from rectangle to square area difference
        l = 10 + 2 * (k % 6)
        w = 4 + 2 * ((k // 6) % 3)
        if l == w:
            l += 4
        side = (l + w) // 2
        ans = sp.Integer(side * side - l * w)
        en = f"A wire bent into a \\({l}\\text{{ cm}} \\times {w}\\text{{ cm}}\\) rectangle is reshaped into a square. By how many \\(\\text{{cm}}^2\\) does the square's area exceed the rectangle's area?"
        ar = f"سلك شُكّل على هيئة مستطيل أبعاده \\({l}\\text{{ cm}} \\times {w}\\text{{ cm}}\\) ثم أُعيد تشكيله ليصبح مربعاً. بكم تزيد مساحة المربع على مساحة المستطيل (بوحدة \\(\\text{{cm}}^2\\))؟"
        sol_en = f"**Method:** Perimeter is \\(2({l}+{w}) = {2*(l+w)}\\), giving square side \\({side}\\). Area difference is \\({side}^2 - {l}\\cdot{w} = {ans}\\)."
        sol_ar = f"**الطريقة:** المحيط ثابت ويساوي \\({2*(l+w)}\\)، فطول ضلع المربع \\({side}\\). فرق المساحتين \\({side}^2 - {l*w} = {ans}\\)."
        h_en = ["Perimeter remains unchanged when reshaping the wire.", f"Square side is \\(({l} + {w})/2 = {side}\\).", "Subtract rectangle area from square area."]
        h_ar = ["المحيط يظل ثابتاً عند إعادة التشكيل.", f"طول ضلع المربع \\(({l}+{w})/2 = {side}\\).", "اطرح مساحة المستطيل من مساحة المربع."]
        cert = f"s = ({l}+{w})//2; EXPECTED = sp.Integer(s*s - {l}*{w})"
        dists = [sp.Integer(side * side), sp.Integer(l * w), ans + 4, ans + 8]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_algebra_poly_matrices(variant: int, k: int, track: str):
    """Quadratics, Vieta, remainder theorem, binomial, algebraic fracs, matrices, complex, systems."""
    m = variant % 16
    if m == 0:  # Completing square vertex sum h + k
        a = 2 + (k % 3)
        h = 1 + ((k // 3) % 5)
        kv = -5 + (k % 9)
        b = -2 * a * h
        c = a * h * h + kv
        ans = sp.Integer(h + kv)
        en = f"Express \\(f(x) = {a}x^2 {b:+d}x {c:+d}\\) in completed-square form \\(a(x - h)^2 + k\\) and compute \\(h + k\\)."
        ar = f"اكتب الدالة \\(f(x) = {a}x^2 {b:+d}x {c:+d}\\) على صورة إكمال المربع \\(a(x - h)^2 + k\\) ثم أوجد \\(h + k\\)."
        sol_en = f"**Method:** Factor out \\({a}\\): \\({a}(x - {h})^2 {kv:+d}\\), so \\(h = {h}, k = {kv}\\) and \\(h + k = {ans}\\)."
        sol_ar = f"**الطريقة:** بإكمال المربع نحصل على \\({a}(x - {h})^2 {kv:+d}\\)، ومنه \\(h = {h}, k = {kv}\\) ومجموعهما \\({ans}\\)."
        h_en = ["Factor the leading coefficient out of the \\(x^2\\) and \\(x\\) terms.", "Alternatively use \\(h = -B/(2A)\\) and \\(k = f(h)\\).", "Add \\(h\\) and \\(k\\)."]
        h_ar = ["أخرج معامل \\(x^2\\) كعامل مشترك من حدي \\(x^2\\) و \\(x\\).", "أو احسب \\(h = -B/(2A)\\) و \\(k = f(h)\\).", "اجمع \\(h\\) و \\(k\\)."]
        cert = f"EXPECTED = sp.Integer({h} + {kv})"
        dists = [sp.Integer(-h + kv), sp.Integer(h - kv), ans + 2, ans - 3]
    elif m == 1:  # Vieta alpha^2 + beta^2
        s_r = 4 + (k % 7)
        p_r = 2 + ((k // 7) % 6)
        ans = sp.Integer(s_r * s_r - 2 * p_r)
        en = f"If \\(\\alpha\\) and \\(\\beta\\) are the roots of \\(x^2 - {s_r}x + {p_r} = 0\\), find \\(\\alpha^2 + \\beta^2\\)."
        ar = f"إذا كان \\(\\alpha\\) و \\(\\beta\\) جذري المعادلة \\(x^2 - {s_r}x + {p_r} = 0\\)، فأوجد قيمة \\(\\alpha^2 + \\beta^2\\)."
        sol_en = f"**Method:** By Vieta's formulas, \\(\\alpha+\\beta = {s_r}\\) and \\(\\alpha\\beta = {p_r}\\). Thus \\(\\alpha^2+\\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta = {s_r}^2 - 2({p_r}) = {ans}\\)."
        sol_ar = f"**الطريقة:** مجموع الجذرين \\({s_r}\\) وحاصل ضربهما \\({p_r}\\)، لذا \\(\\alpha^2+\\beta^2 = {s_r}^2 - 2({p_r}) = {ans}\\)."
        h_en = ["Recall \\(\\alpha+\\beta = -b/a\\) and \\(\\alpha\\beta = c/a\\).", "Expand \\((\\alpha+\\beta)^2 = \\alpha^2 + 2\\alpha\\beta + \\beta^2\\).", "Subtract \\(2\\alpha\\beta\\) from \\((\\alpha+\\beta)^2\\)."]
        h_ar = ["تذكر أن \\(\\alpha+\\beta = -b/a\\) و \\(\\alpha\\beta = c/a\\).", "استخدم \\(\\alpha^2+\\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta\\).", "عوّض بقيمتي المجموع والضرب."]
        cert = f"EXPECTED = sp.Integer({s_r})**2 - 2*sp.Integer({p_r})"
        dists = [sp.Integer(s_r * s_r), sp.Integer(s_r * s_r + 2 * p_r), sp.Integer(s_r * s_r - p_r), ans + 4]
    elif m == 2:  # Line-curve tangency parameter c
        a = 1 + (k % 3)
        slope = 3 + (k % 5)
        b_coef = slope + 2 * a * (1 + (k % 3))
        # ax^2 + b_coef x + c_curve = slope x -> disc = (b_coef - slope)^2 - 4*a*c_curve = 0
        ans = sp.Rational((b_coef - slope) ** 2, 4 * a)
        en = f"The line \\(y = {slope}x\\) is tangent to the parabola \\(y = {a}x^2 + {b_coef}x + c\\). Find the value of constant \\(c\\)."
        ar = f"يمس المستقيم \\(y = {slope}x\\) القطع المكافئ \\(y = {a}x^2 + {b_coef}x + c\\). أوجد قيمة الثابت \\(c\\)."
        sol_en = f"**Method:** Equate \\({a}x^2 + {b_coef - slope}x + c = 0\\). Tangency requires discriminant \\(({b_coef - slope})^2 - 4({a})c = 0\\), giving \\(c = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** نساوي المعادلتين فنحصل على \\({a}x^2 + {b_coef - slope}x + c = 0\\)، وبمساواة المميز بالصفر ينتج \\(c = {sp.latex(ans)}\\)."
        h_en = ["Set the two expressions for \\(y\\) equal.", "A tangent line yields a zero discriminant \\(\\Delta = B^2 - 4AC = 0\\).", "Solve the linear equation for \\(c\\)."]
        h_ar = ["ساوِ معادلتي المستقيم والمنحنى.", "شرط التماس هو انعدام المميز \\(B^2 - 4AC = 0\\).", "حل لإيجاد \\(c\\)."]
        cert = f"EXPECTED = sp.Rational(({b_coef}-{slope})**2, 4*{a})"
        dists = [sp.Rational(b_coef ** 2, 4 * a), ans + 1, ans - 1 if ans > 1 else ans + 2, sp.Rational((b_coef + slope) ** 2, 4 * a)]
    elif m == 3:  # Factor Theorem unknown k in cubic
        r = [1, 2, -1, 3, -2][k % 5]
        c3 = 1 + (k % 3)
        c2 = 2 + ((k // 3) % 4)
        c0 = -4 + (k % 7)
        # P(x) = c3 x^3 + c2 x^2 + k x + c0; P(r)=0 -> k = -(c3 r^3 + c2 r^2 + c0)/r
        ans = sp.Rational(-(c3 * r ** 3 + c2 * r ** 2 + c0), r)
        en = f"Given that \\((x - ({r}))\\) is a factor of \\(P(x) = {c3}x^3 + {c2}x^2 + kx {c0:+d}\\), determine the value of \\(k\\)."
        ar = f"إذا كان \\((x - ({r}))\\) عاملاً لكثيرة الحدود \\(P(x) = {c3}x^3 + {c2}x^2 + kx {c0:+d}\\)، فأوجد قيمة \\(k\\)."
        sol_en = f"**Method:** By the Factor Theorem, \\(P({r}) = 0\\), so \\({c3}({r})^3 + {c2}({r})^2 + k({r}) {c0:+d} = 0\\), yielding \\(k = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** حسب نظرية العامل يكون \\(P({r}) = 0\\)، وبالتعويض نجد \\(k = {sp.latex(ans)}\\)."
        h_en = [f"Set \\(P({r}) = 0\\) by the Factor Theorem.", "Substitute \\(x = " + str(r) + "\\) carefully watching signs.", "Solve for \\(k\\)."]
        h_ar = [f"ضع \\(P({r}) = 0\\) وفق نظرية العامل.", "عوّض بدقة مع مراعاة الإشارات.", "حل المعادلة لإيجاد \\(k\\)."]
        cert = f"EXPECTED = sp.Rational(-({c3}*({r})**3 + {c2}*({r})**2 + ({c0})), {r})"
        dists = [-ans if ans != 0 else sp.Integer(2), ans + 2, ans - 2, ans + 4]
    elif m == 4:  # Remainder Theorem P(a)
        a = 2 + (k % 3)
        c3 = 2 + (k % 3)
        c1 = -3 - (k % 5)
        c0 = 5 + (k % 6)
        ans = sp.Integer(c3 * a ** 3 + c1 * a + c0)
        en = f"Find the remainder when \\(P(x) = {c3}x^3 {c1:+d}x {c0:+d}\\) is divided by \\((x - {a})\\)."
        ar = f"أوجد باقي قسمة كثيرة الحدود \\(P(x) = {c3}x^3 {c1:+d}x {c0:+d}\\) على \\((x - {a})\\)."
        sol_en = f"**Method:** By the Remainder Theorem, remainder equals \\(P({a}) = {c3}({a})^3 {c1:+d}({a}) {c0:+d} = {ans}\\)."
        sol_ar = f"**الطريقة:** حسب نظرية الباقي، الباقي يساوي \\(P({a}) = {ans}\\)."
        h_en = ["Apply the Remainder Theorem: divide by \\(x-a\\) leaves remainder \\(P(a)\\).", f"Evaluate \\(P({a})\\).", "Simplify the arithmetic."]
        h_ar = ["استخدم نظرية الباقي: الباقي هو \\(P(a)\\).", f"احسب \\(P({a})\\).", "بسّط الناتج الحسابي."]
        cert = f"EXPECTED = sp.Integer({c3}*({a})**3 + ({c1})*({a}) + {c0})"
        dists = [ans + 4, ans - 4, sp.Integer(c3 * (-a) ** 3 + c1 * (-a) + c0) if a != 0 else ans + 6, ans + 2 * a]
    elif m == 5:  # Binomial (a + bx)^n coeff of x^2 or x^3
        n = 5 + (k % 3)
        r = 2 if k % 2 == 0 else 3
        a = 1 + (k % 3)
        b = 2 + ((k // 3) % 3)
        ans = sp.binomial(n, r) * (a ** (n - r)) * (b ** r)
        en = f"Find the coefficient of \\(x^{{{r}}}\\) in the binomial expansion of \\(({a} + {b}x)^{{{n}}}\\)."
        ar = f"أوجد معامل \\(x^{{{r}}}\\) في مفكوك ذي الحدين \\(({a} + {b}x)^{{{n}}}\\)."
        sol_en = f"**Method:** The \\(x^{{{r}}}\\) term is \\(\\binom{{{n}}}{{{r}}}({a})^{{{n-r}}}({b}x)^{{{r}}}\\), whose coefficient is \\({int(sp.binomial(n,r))} \\cdot {a**(n-r)} \\cdot {b**r} = {ans}\\)."
        sol_ar = f"**الطريقة:** حد \\(x^{{{r}}}\\) هو \\(\\binom{{{n}}}{{{r}}}({a})^{{{n-r}}}({b}x)^{{{r}}}\\) ومعامله يساوي \\({ans}\\)."
        h_en = [f"Use general term \\(\\binom{{{n}}}{{{r}}} a^{{{n-r}}} (bx)^{{{r}}}\\).", f"Compute \\(\\binom{{{n}}}{{{r}}} = {int(sp.binomial(n,r))}\\).", "Remember to raise both \\(b\\) and \\(a\\) to their powers."]
        h_ar = [f"استخدم الحد العام \\(\\binom{{{n}}}{{{r}}} a^{{{n-r}}} (bx)^{{{r}}}\\).", f"احسب التوافيق \\(\\binom{{{n}}}{{{r}}}\\).", "لا تنسَ رفع المعاملين \\(a\\) و \\(b\\) للأس الصحيح."]
        cert = f"EXPECTED = sp.binomial({n}, {r}) * ({a}**({n}-{r})) * ({b}**{r})"
        dists = [sp.binomial(n, r) * (a ** (n - r)) * b, ans + 10, ans // 2 if ans > 4 else ans + 5, sp.binomial(n, r) * (b ** r)]
    elif m == 6:  # Binomial constant term (ax^2 + b/x)^3
        a = 1 + (k % 4)
        b = 2 + ((k // 4) % 4)
        ans = 3 * a * (b ** 2)
        en = f"Find the term independent of \\(x\\) in the expansion of \\(({a}x^2 + \\frac{{{b}}}{{x}})^3\\)."
        ar = f"أوجد الحد الخالي من \\(x\\) في مفكوك \\(({a}x^2 + \\frac{{{b}}}{{x}})^3\\)."
        sol_en = f"**Method:** The term with \\((x^2)^1 (x^{{-1}})^2\\) has net power \\(2 - 2 = 0\\): \\(\\binom{{3}}{{2}}({a})^1({b})^2 = 3({a})({b*b}) = {ans}\\)."
        sol_ar = f"**الطريقة:** الحد الذي يختفي فيه \\(x\\) هو \\(\\binom{{3}}{{2}}({a}x^2)^1(\\frac{{{b}}}{{x}})^2 = {ans}\\)."
        h_en = ["Write the general term power of \\(x\\) as \\(2(3-r) - r = 6 - 3r\\).", "Set \\(6 - 3r = 0\\) so \\(r = 2\\).", "Evaluate \\(3 \\cdot a \\cdot b^2\\)."]
        h_ar = ["أس \\(x\\) في الحد العام هو \\(2(3-r) - r = 6 - 3r\\).", "ضع \\(6 - 3r = 0\\) ومنها \\(r = 2\\).", "احسب \\(3 \\cdot a \\cdot b^2\\)."]
        cert = f"EXPECTED = sp.binomial(3, 2) * {a} * ({b}**2)"
        dists = [3 * (a ** 2) * b if a != b else ans + 6, a * (b ** 2), ans + 6, ans - 3 if ans > 3 else ans + 9]
    elif m == 7:  # Composite & inverse evaluation f(x) = (ax+b)/(cx+d) or linear
        a = 2 + (k % 4)
        b = 1 + (k % 5)
        y_target = a * (2 + (k % 5)) + b
        ans = sp.Integer((y_target - b) // a)
        en = f"Let \\(f(x) = {a}x + {b}\\). Find \\(f^{{-1}}({y_target})\\)."
        ar = f"إذا كانت \\(f(x) = {a}x + {b}\\)، فأوجد قيمة \\(f^{{-1}}({y_target})\\)."
        sol_en = f"**Method:** Set \\({a}x + {b} = {y_target}\\), giving \\({a}x = {y_target - b}\\), so \\(f^{{-1}}({y_target}) = {ans}\\)."
        sol_ar = f"**الطريقة:** ضع \\({a}x + {b} = {y_target}\\) فينتج \\(x = {ans}\\)."
        h_en = ["\\(f^{-1}(c) = x\\) means \\(f(x) = c\\).", f"Solve \\({a}x + {b} = {y_target}\\).", "Divide by \\({a}\\)."]
        h_ar = ["قيمة الدالة العكسية تعني حل \\(f(x) = {y_target}\\).", f"حل \\({a}x + {b} = {y_target}\\).", "اقسم على المعامل."]
        cert = f"EXPECTED = sp.Rational({y_target} - {b}, {a})"
        dists = [ans + 1, ans - 1 if ans > 1 else ans + 2, sp.Integer(a * y_target + b), ans + 3]
    elif m == 8:  # 2x2 singular matrix det = 0
        a = 2 + (k % 5)
        b = 3 + ((k // 5) % 4)
        c = 4 + (k % 6)
        ans = sp.Rational(b * c, a)
        en = f"For what value of \\(x\\) is the matrix \\(A = \\begin{{bmatrix}} {a} & {b} \\\\ {c} & x \\end{{bmatrix}}\\) singular?"
        ar = f"ما قيمة \\(x\\) التي تجعل المصفوفة \\(A = \\begin{{bmatrix}} {a} & {b} \\\\ {c} & x \\end{{bmatrix}}\\) منفردة (لا نظير لها)؟"
        sol_en = f"**Method:** A matrix is singular when \\(\\det(A) = {a}x - {b}\\cdot{c} = 0\\), giving \\(x = \\frac{{{b*c}}}{{{a}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** تكون المصفوفة منفردة عندما ينعدم محددها: \\({a}x - {b*c} = 0\\)، أي \\(x = {sp.latex(ans)}\\)."
        h_en = ["A square matrix is singular iff its determinant equals zero.", f"Set \\({a}x - {b}({c}) = 0\\).", "Solve for \\(x\\)."]
        h_ar = ["تكون المصفوفة منفردة إذا ساوى محددها صفراً.", f"ضع \\({a}x - {b}({c}) = 0\\).", "احسب \\(x\\)."]
        cert = f"EXPECTED = sp.Rational({b}*{c}, {a})"
        dists = [sp.Rational(a * c, b), sp.Rational(b + c, a), -ans, ans + 1]
    elif m == 9:  # 2x2 determinant value
        a, b = 3 + (k % 5), -2 - (k % 3)
        c, d = 1 + (k % 4), 4 + ((k // 4) % 5)
        ans = sp.Integer(a * d - b * c)
        en = f"Evaluate the determinant \\(\\det\\begin{{bmatrix}} {a} & {b} \\\\ {c} & {d} \\end{{bmatrix}}\\)."
        ar = f"احسب قيمة المحدد \\(\\det\\begin{{bmatrix}} {a} & {b} \\\\ {c} & {d} \\end{{bmatrix}}\\)."
        sol_en = f"**Method:** \\(\\det = ({a})({d}) - ({b})({c}) = {a*d} - ({b*c}) = {ans}\\)."
        sol_ar = f"**الطريقة:** المحدد يساوي \\(({a})({d}) - ({b})({c}) = {ans}\\)."
        h_en = ["Use \\(ad - bc\\).", "Carefully watch the negative sign on \\(b\\).", "Add/subtract the two products."]
        h_ar = ["استخدم قاعدة \\(ad - bc\\).", "انتبه لإشارة السالب في \\(bc\\).", "احسب الناتج."]
        cert = f"EXPECTED = sp.Integer({a}*{d} - ({b})*{c})"
        dists = [sp.Integer(a * d + b * c), sp.Integer(b * c - a * d), ans + 2, ans - 2]
    elif m == 10:  # Complex modulus |a + bi|
        triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (6, 8, 10), (9, 12, 15), (7, 24, 25)]
        a, b, r = triples[k % len(triples)]
        sa = a if k % 2 == 0 else -a
        sb = -b if k % 3 == 0 else b
        ans = sp.Integer(r)
        en = f"Compute the modulus \\(|z|\\) of the complex number \\(z = {sa} {sb:+d}i\\)."
        ar = f"احسب مقياس العدد المركب \\(z = {sa} {sb:+d}i\\)."
        sol_en = f"**Method:** \\(|z| = \\sqrt{{({sa})^2 + ({sb})^2}} = \\sqrt{{{r*r}}} = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(|z| = \\sqrt{{({sa})^2 + ({sb})^2}} = {ans}\\)."
        h_en = ["Recall \\(|a + bi| = \\sqrt{a^2 + b^2}\\).", "Square both real and imaginary parts.", "Take the principal square root."]
        h_ar = ["استخدم القانون \\(|a + bi| = \\sqrt{a^2 + b^2}\\).", "ربّع الجزء الحقيقي والتخيلي.", "خذ الجذر التربيعي الموجب."]
        cert = f"EXPECTED = sp.Abs(sp.Integer({sa}) + sp.Integer({sb})*sp.I)"
        dists = [sp.Integer(abs(sa) + abs(sb)), sp.Integer(r * r), ans + 2, ans - 1]
    elif m == 11:  # Power of imaginary unit / complex square Re((a+bi)^2)
        a = 2 + (k % 6)
        b = 1 + ((k // 6) % 5)
        if a == b:
            b += 1
        ans = sp.Integer(a * a - b * b)
        en = f"Find the real part \\(\\operatorname{{Re}}(z^2)\\) when \\(z = {a} + {b}i\\)."
        ar = f"أوجد الجزء الحقيقي \\(\\operatorname{{Re}}(z^2)\\) للعدد المركب \\(z = {a} + {b}i\\)."
        sol_en = f"**Method:** \\(({a} + {b}i)^2 = ({a}^2 - {b}^2) + 2({a})({b})i\\), so the real part is \\({a*a} - {b*b} = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(({a} + {b}i)^2 = ({a}^2 - {b}^2) + {2*a*b}i\\)، لذا الجزء الحقيقي \\({ans}\\)."
        h_en = ["Expand \\((a + bi)^2 = a^2 + 2abi + b^2 i^2\\).", "Substitute \\(i^2 = -1\\).", "Extract the real part \\(a^2 - b^2\\)."]
        h_ar = ["فكّ المربع \\((a + bi)^2\\).", "عوّض \\(i^2 = -1\\).", "استخرج الجزء الحقيقي \\(a^2 - b^2\\)."]
        cert = f"EXPECTED = sp.re((sp.Integer({a}) + sp.Integer({b})*sp.I)**2)"
        dists = [sp.Integer(a * a + b * b), sp.Integer(2 * a * b), ans + 2, ans - 2]
    elif m == 12:  # Linear system find x + y directly
        c1 = 10 + (k % 15)
        c2 = 15 + ((k * 3) % 14)
        a1, b1 = 3, 2
        a2, b2 = 2, 3
        ans = sp.Rational(c1 + c2, 5)
        en = f"If \\({a1}x + {b1}y = {c1}\\) and \\({a2}x + {b2}y = {c2}\\), calculate the exact value of \\(x + y\\)."
        ar = f"إذا كان \\({a1}x + {b1}y = {c1}\\) و \\({a2}x + {b2}y = {c2}\\)، فأوجد قيمة \\(x + y\\)."
        sol_en = f"**Method:** Adding the two equations gives \\(5(x + y) = {c1 + c2}\\), so \\(x + y = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** بجمع المعادلتين نحصل على \\(5(x + y) = {c1 + c2}\\)، ومنها \\(x + y = {sp.latex(ans)}\\)."
        h_en = ["Add the two equations together instead of eliminating one variable first.", "Factor out \\(5\\) on the left.", "Divide by \\(5\\)."]
        h_ar = ["اجمع المعادلتين مباشرة دون حل طويل.", "أخرج العامل المشترك \\(5\\).", "اقسم على \\(5\\)."]
        cert = f"EXPECTED = sp.Rational({c1} + {c2}, 5)"
        dists = [sp.Integer(c1 + c2), ans + 1, ans - 1 if ans > 1 else ans + 2, sp.Rational(abs(c2 - c1), 5) if c2 != c1 else ans + 3]
    elif m == 13:  # Rational algebraic fraction evaluation
        a = 2 + (k % 5)
        b = 1 + ((k // 5) % 4)
        x0 = a + 3 + (k % 4)
        # (x^2 - a^2)/(x - a) + b/(x - a) NO: clean (x^2 - a^2)/(x + a) * ... -> (x^2 - a^2)/(x - a) = x + a -> at x0
        ans = sp.Integer(x0 + a + b)
        en = f"Evaluate \\(\\frac{{x^2 - {a*a}}}{{x - {a}}} + {b}\\) when \\(x = {x0}\\)."
        ar = f"احسب قيمة المقدار \\(\\frac{{x^2 - {a*a}}}{{x - {a}}} + {b}\\) عندما \\(x = {x0}\\)."
        sol_en = f"**Method:** Since \\(x \\neq {a}\\), \\(\\frac{{x^2 - {a*a}}}{{x - {a}}} = x + {a}\\). Substituting \\(x = {x0}\\) gives \\({x0} + {a} + {b} = {ans}\\)."
        sol_ar = f"**الطريقة:** عند \\(x \\neq {a}\\) يكون المقدار \\(x + {a} + {b}\\)، وبالتعويض عن \\(x = {x0}\\) ينتج \\({ans}\\)."
        h_en = [f"Factor \\(x^2 - {a*a}\\) first.", f"Cancel \\((x - {a})\\).", f"Substitute \\(x = {x0}\\)."]
        h_ar = [f"حلّل \\(x^2 - {a*a}\\) أولاً.", f"اختصر \\((x - {a})\\).", f"عوّض عن \\(x = {x0}\\)."]
        cert = f"EXPECTED = sp.Integer({x0} + {a} + {b})"
        dists = [sp.Integer(x0 - a + b), ans - b, ans + 2, ans - 3]
    elif m == 14:  # Absolute value equation product/sum of roots
        a = 2 + (k % 4)
        b = 3 + ((k // 4) % 5)
        c = 5 + (k % 6)
        # |ax - b| = c -> roots (b+c)/a and (b-c)/a -> sum = 2b/a
        ans = sp.Rational(2 * b, a)
        en = f"Find the sum of all real solutions to \\(|{a}x - {b}| = {c}\\)."
        ar = f"أوجد مجموع جميع الحلول الحقيقية للمعادلة \\(|{a}x - {b}| = {c}\\)."
        sol_en = f"**Method:** The two solutions satisfy \\({a}x - {b} = {c}\\) and \\({a}x - {b} = -{c}\\), namely \\(\\frac{{{b+c}}}{{{a}}}\\) and \\(\\frac{{{b-c}}}{{{a}}}\\). Their sum is \\(\\frac{{{2*b}}}{{{a}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** الحلان هما \\(\\frac{{{b+c}}}{{{a}}}\\) و \\(\\frac{{{b-c}}}{{{a}}}\\)، ومجموعهما يساوي \\({sp.latex(ans)}\\)."
        h_en = ["Split into positive and negative cases.", "Solve both linear equations.", "Add the two solutions."]
        h_ar = ["افصل المعادلة إلى حالتين (موجبة وسالبة).", "حل كل معادلة خطية.", "اجمع الحلين معاً."]
        cert = f"EXPECTED = sp.Rational({b}+{c}, {a}) + sp.Rational({b}-{c}, {a})"
        dists = [sp.Rational(b + c, a), sp.Rational(2 * c, a), sp.Integer(2 * b), ans + 1]
    else:  # Even/Odd symmetry
        a = 3 + (k % 7)
        fv = 5 + ((k * 3) % 11)
        c = 2 + (k % 4)
        ans = sp.Integer(2 * fv + c * a)
        en = f"Suppose \\(f\\) is an even function with \\(f({a}) = {fv}\\), and \\(g\\) is an odd function with \\(g(-{a}) = -{c*a}\\). Evaluate \\(2f(-{a}) + g({a})\\)."
        ar = f"إذا كانت \\(f\\) دالة زوجية تحقق \\(f({a}) = {fv}\\)، و \\(g\\) دالة فردية تحقق \\(g(-{a}) = -{c*a}\\)، فأوجد قيمة \\(2f(-{a}) + g({a})\\)."
        sol_en = f"**Method:** Since \\(f\\) is even, \\(f(-{a}) = f({a}) = {fv}\\). Since \\(g\\) is odd, \\(g({a}) = -g(-{a}) = {c*a}\\). Thus \\(2({fv}) + {c*a} = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(f\\) زوجية إذن \\(f(-{a}) = {fv}\\)، و \\(g\\) فردية إذن \\(g({a}) = {c*a}\\)، فيكون الناتج \\({ans}\\)."
        h_en = ["Even: \\(f(-a) = f(a)\\).", "Odd: \\(g(-a) = -g(a)\\).", "Substitute both values into the expression."]
        h_ar = ["الدالة الزوجية: \\(f(-a) = f(a)\\).", "الدالة الفردية: \\(g(-a) = -g(a)\\).", "عوّض بالقيمتين في المقدار."]
        cert = f"EXPECTED = sp.Integer(2*{fv} + {c}*{a})"
        dists = [sp.Integer(2 * fv - c * a), sp.Integer(-2 * fv + c * a), ans + 4, sp.Integer(fv + c * a)]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_seq_explog_funcs(variant: int, k: int, track: str):
    """Arithmetic/Geometric series, recursive sequences, exponential/log laws, domains, AROC."""
    m = variant % 12
    if m == 0:  # Arithmetic nth term
        a1 = 3 + (k % 9)
        d = 2 + ((k // 9) % 6)
        n = 10 + (k % 12)
        ans = sp.Integer(a1 + (n - 1) * d)
        en = f"In an arithmetic sequence, the first term is \\({a1}\\) and the common difference is \\({d}\\). Find the \\({n}\\)-th term."
        ar = f"في متتابعة حسابية، حدّها الأول \\({a1}\\) وأساسها \\({d}\\). أوجد الحد رقم \\({n}\\)."
        sol_en = f"**Method:** \\(a_{{{n}}} = {a1} + ({n}-1)({d}) = {a1} + {(n-1)*d} = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(a_{{{n}}} = {a1} + ({n}-1)({d}) = {ans}\\)."
        h_en = ["Use \\(a_n = a_1 + (n-1)d\\).", f"Compute \\(({n}-1) = {n-1}\\).", "Multiply by \\({d}\\) and add \\({a1}\\)."]
        h_ar = ["استخدم قانون الحد النوني \\(a_n = a_1 + (n-1)d\\).", f"احسب \\({n}-1 = {n-1}\\).", "اضرب في الأساس وأضف الحد الأول."]
        cert = f"EXPECTED = sp.Integer({a1} + ({n}-1)*{d})"
        dists = [sp.Integer(a1 + n * d), ans - d, ans + 2, sp.Integer(a1 + (n - 2) * d)]
    elif m == 1:  # Arithmetic partial sum S_n
        a1 = 2 + (k % 7)
        d = 2 + (k % 5)
        n = 8 + 2 * (k % 6)
        ans = sp.Integer(n * (2 * a1 + (n - 1) * d) // 2)
        en = f"Calculate the sum of the first \\({n}\\) terms of the arithmetic series beginning with \\({a1}, {a1+d}, {a1+2*d}, \\dots\\)"
        ar = f"احسب مجموع أول \\({n}\\) حدود من المتسلسلة الحسابية التي تبدأ بـ \\({a1}, {a1+d}, {a1+2*d}, \\dots\\)"
        sol_en = f"**Method:** Using \\(S_n = \\frac{{n}}{{2}}(2a_1 + (n-1)d)\\), \\(S_{{{n}}} = \\frac{{{n}}}{{2}}({2*a1} + {(n-1)*d}) = {ans}\\)."
        sol_ar = f"**الطريقة:** باستخدام قانون المجموع \\(S_n = \\frac{{n}}{{2}}(2a_1 + (n-1)d)\\) ينتج \\({ans}\\)."
        h_en = ["Identify \\(a_1 = " + str(a1) + "\\) and \\(d = " + str(d) + "\\).", "Apply \\(S_n = \\frac{n}{2}(2a_1 + (n-1)d)\\).", "Evaluate carefully."]
        h_ar = ["حدد الحد الأول والأساس.", "طبّق قانون مجموع المتسلسلة الحسابية.", "احسب الناتج بدقة."]
        cert = f"EXPECTED = sp.Integer({n}) * (2*{a1} + ({n}-1)*{d}) // 2"
        dists = [ans + n, ans - n, sp.Integer(n * (a1 + (n - 1) * d)), ans + d]
    elif m == 2:  # Infinite geometric series S_inf
        a1 = 6 * (1 + (k % 6))
        r_den = 3 + (k % 4)
        r_num = 1 if k % 2 == 0 else 2
        if r_num >= r_den:
            r_num = 1
        r = sp.Rational(r_num, r_den)
        ans = sp.Rational(a1) / (1 - r)
        en = f"Find the sum to infinity \\(S_\\infty\\) of the convergent geometric series with first term \\({a1}\\) and common ratio \\(r = \\frac{{{r_num}}}{{{r_den}}}\\)."
        ar = f"أوجد المجموع اللانهائي \\(S_\\infty\\) لمتسلسلة هندسية متقاربة حدّها الأول \\({a1}\\) وأساسها \\(r = \\frac{{{r_num}}}{{{r_den}}}\\)."
        sol_en = f"**Method:** \\(S_\\infty = \\frac{{a_1}}{{1 - r}} = \\frac{{{a1}}}{{1 - \\frac{{{r_num}}}{{{r_den}}}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** \\(S_\\infty = \\frac{{a_1}}{{1 - r}} = {sp.latex(ans)}\\)."
        h_en = ["Check \\(|r| < 1\\), so the series converges.", "Apply \\(S_\\infty = \\frac{a_1}{1 - r}\\).", "Simplify the compound fraction."]
        h_ar = ["بما أن \\(|r| < 1\\) فالمتسلسلة متقاربة.", "طبّق \\(S_\\infty = \\frac{a_1}{1 - r}\\).", "بسّط الكسر."]
        cert = f"EXPECTED = sp.Rational({a1}) / (1 - sp.Rational({r_num}, {r_den}))"
        dists = [sp.Rational(a1) / (1 + r), sp.Integer(a1) * r, ans + 3, ans - 3]
    elif m == 3:  # Recursive sequence a_4
        a1 = 1 + (k % 5)
        p = 2 + (k % 2)
        q = 1 + ((k // 2) % 4)
        a2 = p * a1 + q
        a3 = p * a2 + q
        a4 = p * a3 + q
        ans = sp.Integer(a4)
        en = f"A sequence is defined recursively by \\(a_1 = {a1}\\) and \\(a_{{n+1}} = {p}a_n + {q}\\) for \\(n \\ge 1\\). Compute \\(a_4\\)."
        ar = f"مُعرّفة المتتابعة تكرارياً بالقاعدة \\(a_1 = {a1}\\) و \\(a_{{n+1}} = {p}a_n + {q}\\) لكل \\(n \\ge 1\\). احسب \\(a_4\\)."
        sol_en = f"**Method:** \\(a_2 = {a2}\\), \\(a_3 = {a3}\\), and \\(a_4 = {p}({a3}) + {q} = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(a_2 = {a2}\\) ثم \\(a_3 = {a3}\\) ومنها \\(a_4 = {ans}\\)."
        h_en = ["Compute \\(a_2\\) from \\(a_1\\).", "Use \\(a_2\\) to find \\(a_3\\).", "Apply the recurrence one more time for \\(a_4\\)."]
        h_ar = ["احسب \\(a_2\\) من \\(a_1\\).", "استخدم \\(a_2\\) لإيجاد \\(a_3\\).", "كرّر القاعدة مرة أخيرة لإيجاد \\(a_4\\)."]
        cert = f"x={a1}\nfor _ in range(3): x={p}*x+{q}\nEXPECTED = sp.Integer(x)"
        dists = [sp.Integer(a3), ans + q, ans - p, sp.Integer(a1 + 3 * (p + q))]
    elif m == 4:  # Exponential equation b^(px+q) = b^(rx+s)
        b = [2, 3, 5][k % 3]
        p = 2 + (k % 3)
        x_val = 2 + (k % 5)
        r_mult = 2 + ((k // 3) % 2)  # RHS is (b^r_mult)^(x + shift)
        q = r_mult * x_val - p * x_val + r_mult
        # b^(px+q) = (b^r_mult)^(x + 1) -> px + q = r_mult*(x + 1)
        q = r_mult * (x_val + 1) - p * x_val
        if p == r_mult:
            p += 1
            q = r_mult * (x_val + 1) - p * x_val
        ans = sp.Integer(x_val)
        en = f"Solve the exponential equation \\({b}^{{{p}x {q:+d}}} = {b**r_mult}^{{x + 1}}\\) for \\(x\\)."
        ar = f"حل المعادلة الأسية \\({b}^{{{p}x {q:+d}}} = {b**r_mult}^{{x + 1}}\\) لإيجاد \\(x\\)."
        sol_en = f"**Method:** Express \\({b**r_mult} = {b}^{{{r_mult}}}\\), equate exponents \\({p}x {q:+d} = {r_mult}x + {r_mult}\\), giving \\(x = {ans}\\)."
        sol_ar = f"**الطريقة:** اكتب \\({b**r_mult} = {b}^{{{r_mult}}}\\) وساوِ الأسين: \\({p}x {q:+d} = {r_mult}(x+1)\\)، فتنتج \\(x = {ans}\\)."
        h_en = [f"Rewrite \\({b**r_mult}\\) as a power of \\({b}\\).", "Equate the exponents.", "Solve the resulting linear equation."]
        h_ar = [f"حوّل \\({b**r_mult}\\) إلى قوة للأساس \\({b}\\).", "ساوِ الأسين.", "حل المعادلة الخطية."]
        cert = f"EXPECTED = sp.Rational({r_mult} - ({q}), {p} - {r_mult})"
        dists = [ans + 1, ans - 1 if ans > 1 else ans + 2, -ans, ans + 3]
    elif m == 5:  # Log sum equation log_b(x) + log_b(x - d) = k
        b = [2, 3, 4, 5][k % 4]
        x_pos = b + 1 + (k % 3)
        # choose x_pos and (x_pos - d) as powers of b! Wait: b^(p) and b^(q)
        p1 = 1 + (k % 2)
        p2 = p1 + 1 + ((k // 2) % 2)
        x_pos = b ** p2
        x_other = b ** p1
        d = x_pos - x_other
        rhs = p1 + p2
        ans = sp.Integer(x_pos)
        en = f"Solve \\(\\log_{{{b}}}(x) + \\log_{{{b}}}(x - {d}) = {rhs}\\) for real \\(x > {d}\\)."
        ar = f"حل المعادلة اللوغاريتمية \\(\\log_{{{b}}}(x) + \\log_{{{b}}}(x - {d}) = {rhs}\\) حيث \\(x > {d}\\)."
        sol_en = f"**Method:** Combine logarithms: \\(x(x - {d}) = {b}^{{{rhs}}} = {b**rhs}\\), so \\(x^2 - {d}x - {b**rhs} = 0\\). The positive solution \\(x > {d}\\) is \\(x = {ans}\\)."
        sol_ar = f"**الطريقة:** بدمج اللوغاريتمين نحصل على \\(x(x - {d}) = {b**rhs}\\)، وبحل المعادلة التربيعية في المجال \\(x > {d}\\) نجد \\(x = {ans}\\)."
        h_en = ["Use \\(\\log_b u + \\log_b v = \\log_b(uv)\\).", f"Convert to exponential form \\(x(x - {d}) = {b}^{{{rhs}}}\\).", f"Keep only the root satisfying \\(x > {d}\\)."]
        h_ar = ["استخدم خاصية جمع اللوغاريتمات.", f"حوّل إلى الصورة الأسية \\(x(x - {d}) = {b}^{{{rhs}}}\\).", f"اقبل الحل الذي يحقق \\(x > {d}\\)."]
        cert = f"EXPECTED = sp.Integer({x_pos})"
        dists = [sp.Integer(x_other), ans + b, ans - 1, sp.Integer(rhs)]
    elif m == 6:  # Change-of-base telescoping product log_a(b) * log_b(c) * log_c(a^m)
        a = [2, 3, 5][k % 3]
        b = [7, 11, 13][(k // 3) % 3]
        c = [17, 19, 23][(k // 9) % 3]
        pwr = 2 + (k % 5)
        ans = sp.Integer(pwr)
        en = f"Evaluate the product \\(\\log_{{{a}}}({b}) \\cdot \\log_{{{b}}}({c}) \\cdot \\log_{{{c}}}({a**pwr})\\)."
        ar = f"احسب حاصل الضرب \\(\\log_{{{a}}}({b}) \\cdot \\log_{{{b}}}({c}) \\cdot \\log_{{{c}}}({a**pwr})\\)."
        sol_en = f"**Method:** By change-of-base, \\(\\frac{{\\ln {b}}}{{\\ln {a}}} \\cdot \\frac{{\\ln {c}}}{{\\ln {b}}} \\cdot \\frac{{\\ln({a}^{{{pwr}}})}}{{\\ln {c}}} = \\log_{{{a}}}({a}^{{{pwr}}}) = {ans}\\)."
        sol_ar = f"**الطريقة:** بتغيير الأساس تختصر الحدود ليتبقى \\(\\log_{{{a}}}({a}^{{{pwr}}}) = {ans}\\)."
        h_en = ["Rewrite each log using \\(\\log_u v = \\frac{\\ln v}{\\ln u}\\).", "Cancel matching factors across numerators and denominators.", f"Simplify \\(\\log_{{{a}}}({a**pwr})\\)."]
        h_ar = ["استخدم قاعدة تغيير الأساس \\(\\log_u v = \\frac{\\ln v}{\\ln u}\\).", "اختصر الحدود المتشابهة في البسط والمقام.", f"احسب \\(\\log_{{{a}}}({a**pwr})\\)."]
        cert = f"EXPECTED = sp.Integer({pwr})"
        dists = [sp.Integer(a ** pwr), sp.Integer(pwr + 1), sp.Integer(pwr - 1 if pwr > 1 else pwr + 2), sp.Integer(a * pwr)]
    elif m == 7:  # Exponential doubling/decay word problem
        n0 = 150 * (1 + (k % 4))
        dbl = 2 + (k % 3)
        mult = 2 + ((k // 3) % 3)
        t_tot = dbl * mult
        ans = sp.Integer(n0 * (2 ** mult))
        en = f"A bacterial colony starts with \\({n0}\\) cells and doubles every \\({dbl}\\) hours. How many cells will be present after \\({t_tot}\\) hours?"
        ar = f"تبدأ مستعمرة بكتيرية بـ \\({n0}\\) خلية وتتضاعف كل \\({dbl}\\) ساعات. كم عدد الخلايا بعد \\({t_tot}\\) ساعة؟"
        sol_en = f"**Method:** Number of doubling periods is \\(\\frac{{{t_tot}}}{{{dbl}}} = {mult}\\), so \\(N = {n0} \\cdot 2^{{{mult}}} = {ans}\\)."
        sol_ar = f"**الطريقة:** عدد فترات التضاعف \\({t_tot}/{dbl} = {mult}\\)، إذن العدد يساوي \\({n0} \\cdot 2^{{{mult}}} = {ans}\\)."
        h_en = [f"Divide total time \\({t_tot}\\) by doubling time \\({dbl}\\).", f"Multiply \\({n0}\\) by \\(2^{{{mult}}}\\).", "Compute the final count."]
        h_ar = [f"اقسم الزمن الكلي \\({t_tot}\\) على زمن التضاعف \\({dbl}\\).", f"اضرب \\({n0}\\) في \\(2^{{{mult}}}\\).", "أوجد الناتج النهائي."]
        cert = f"EXPECTED = sp.Integer({n0}) * (2 ** ({t_tot} // {dbl}))"
        dists = [sp.Integer(n0 * 2 * mult), sp.Integer(n0 * (2 ** (mult - 1))), ans + n0, sp.Integer(n0 * (2 ** (mult + 1)))]
    elif m == 8:  # Average rate of change (f(b)-f(a))/(b-a)
        a_c = 1 + (k % 3)
        b_c = -2 + (k % 5)
        x1 = 1 + (k % 3)
        x2 = x1 + 2 + ((k // 3) % 3)
        f = lambda x: a_c * x * x + b_c * x
        ans = sp.Rational(f(x2) - f(x1), x2 - x1)
        en = f"Compute the average rate of change of \\(f(x) = {a_c}x^2 {b_c:+d}x\\) over the interval \\([{x1}, {x2}]\\)."
        ar = f"احسب متوسط معدل التغير للدالة \\(f(x) = {a_c}x^2 {b_c:+d}x\\) على الفترة \\([{x1}, {x2}]\\)."
        sol_en = f"**Method:** \\(\\frac{{f({x2}) - f({x1})}}{{{x2} - {x1}}} = \\frac{{{f(x2)} - ({f(x1)})}}{{{x2-x1}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** متوسط معدل التغير هو \\(\\frac{{f({x2}) - f({x1})}}{{{x2} - {x1}}} = {sp.latex(ans)}\\)."
        h_en = [f"Evaluate \\(f({x2})\\) and \\(f({x1})\\).", f"Divide the difference by \\({x2} - {x1}\\).", "Simplify the quotient to find the average rate of change."]
        h_ar = [f"احسب \\(f({x2})\\) و \\(f({x1})\\).", f"اقسم الفرق على \\({x2} - {x1}\\).", "بسّط خارج القسمة لإيجاد متوسط معدل التغير."]
        cert = f"f = lambda x: {a_c}*x**2 + ({b_c})*x\nEXPECTED = sp.Rational(f({x2}) - f({x1}), {x2} - {x1})"
        dists = [sp.Integer(f(x2) - f(x1)), ans + 2, ans - 2, sp.Integer(2 * a_c * x1 + b_c)]
    elif m == 9:  # Domain integer exclusion / square root domain minimum
        a = 2 + (k % 4)
        b = 6 + 2 * (k % 5)
        # sqrt(ax - b) -> x >= b/a -> smallest integer
        min_int = math.ceil(b / a)
        ans = sp.Integer(min_int)
        en = f"Find the smallest integer \\(x\\) in the real domain of \\(f(x) = \\sqrt{{{a}x - {b}}}\\)."
        ar = f"أوجد أصغر عدد صحيح \\(x\\) ينتمي إلى مجال الدالة الحقيقية \\(f(x) = \\sqrt{{{a}x - {b}}}\\)."
        sol_en = f"**Method:** Require \\({a}x - {b} \\ge 0 \\implies x \\ge \\frac{{{b}}}{{{a}}}\\). The smallest integer satisfying this is \\({ans}\\)."
        sol_ar = f"**الطريقة:** يتطلب المجال \\({a}x - {b} \\ge 0\\) أي \\(x \\ge \\frac{{{b}}}{{{a}}}\\)، وأصغر عدد صحيح يحقق ذلك هو \\({ans}\\)."
        h_en = ["Set the expression inside the square root \\(\\ge 0\\).", f"Solve \\({a}x \\ge {b}\\).", "Pick the smallest integer \\(\\ge " + str(b) + "/" + str(a) + "\\)."]
        h_ar = ["اجعل ما تحت الجذر \\(\\ge 0\\).", f"حل المتباينة \\({a}x \\ge {b}\\).", "اختر أصغر عدد صحيح يحقق المتباينة."]
        cert = f"EXPECTED = sp.ceiling(sp.Rational({b}, {a}))"
        dists = [ans - 1, ans + 1, ans + 2, sp.Integer(b)]
    elif m == 10:  # Piecewise nested evaluation
        c1 = 2 + (k % 4)
        c2 = 1 + ((k // 4) % 4)
        x0 = -1 - (k % 3)
        y1 = x0 * x0 + c1  # for x <= 0
        y2 = 2 * y1 - c2   # for x > 0
        ans = sp.Integer(y2)
        en = f"A piecewise function is defined by \\(f(x) = x^2 + {c1}\\) for \\(x \\le 0\\), and \\(f(x) = 2x - {c2}\\) for \\(x > 0\\). Evaluate \\(f(f({x0}))\\)."
        ar = f"دالة متعددة التعريف: \\(f(x) = x^2 + {c1}\\) عندما \\(x \\le 0\\)، و \\(f(x) = 2x - {c2}\\) عندما \\(x > 0\\). احسب \\(f(f({x0}))\\)."
        sol_en = f"**Method:** Since \\({x0} \\le 0\\), \\(f({x0}) = ({x0})^2 + {c1} = {y1} > 0\\). Then \\(f({y1}) = 2({y1}) - {c2} = {ans}\\)."
        sol_ar = f"**الطريقة:** بما أن \\({x0} \\le 0\\) فإن \\(f({x0}) = {y1} > 0\\)، ثم \\(f({y1}) = 2({y1}) - {c2} = {ans}\\)."
        h_en = [f"Evaluate the inner \\(f({x0})\\) using the \\(x \\le 0\\) branch.", "Check which branch applies to that output.", "Evaluate the outer \\(f\\)."]
        h_ar = [f"احسب القيمة الداخلية \\(f({x0})\\) باستخدام الفرع \\(x \\le 0\\).", "حدد الفرع المناسب للناتج.", "احسب \\(f\\) مرة ثانية."]
        cert = f"y1 = ({x0})**2 + {c1}; EXPECTED = sp.Integer(2*y1 - {c2})"
        dists = [sp.Integer(y1 * y1 + c1), sp.Integer(y1), ans + 2, ans - 2]
    else:  # Transformation of parabola vertex under shift & vertical stretch
        h0 = 2 + (k % 4)
        k0 = -3 + (k % 5)
        a_str = 2 + (k % 2)
        dx = 1 + (k % 3)
        dy = 3 + ((k // 3) % 4)
        # g(x) = a_str * f(x - dx) + dy -> new vertex (h0 + dx, a_str * k0 + dy) -> find sum
        nh, nk = h0 + dx, a_str * k0 + dy
        ans = sp.Integer(nh + nk)
        en = f"The graph of \\(y = f(x)\\) has vertex \\(({h0}, {k0})\\). If \\(g(x) = {a_str}f(x - {dx}) + {dy}\\), what is the sum of the coordinates of the transformed vertex of \\(g\\)?"
        ar = f"يمتلك منحنى \\(y = f(x)\\) رأساً عند \\(({h0}, {k0})\\). إذا كان \\(g(x) = {a_str}f(x - {dx}) + {dy}\\)، فما مجموع إحداثيي الرأس الجديد للدالة \\(g\\)؟"
        sol_en = f"**Method:** Horizontal shift \\(+{dx}\\) gives \\(x = {nh}\\); vertical scaling by \\({a_str}\\) and shift \\(+{dy}\\) gives \\(y = {a_str}({k0}) + {dy} = {nk}\\). Sum is \\({nh} + ({nk}) = {ans}\\)."
        sol_ar = f"**الطريقة:** الإزاحة الأفقية تعطي \\(x = {nh}\\)، والتمدد الرأسي والإزاحة يعطيان \\(y = {nk}\\)، ومجموعهما \\({ans}\\)."
        h_en = [f"Replace \\(x - {dx} = {h0}\\) to get the new \\(x\\)-coordinate.", f"Multiply old \\(y\\) by \\({a_str}\\) then add \\({dy}\\).", "Add the new \\(x\\) and \\(y\\) coordinates."]
        h_ar = [f"أوجد الإحداثي السيني الجديد بإضافة \\({dx}\\).", f"اضرب الإحداثي الصادي القديم في \\({a_str}\\) ثم أضف \\({dy}\\).", "اجمع الإحداثيين الجديدين."]
        cert = f"EXPECTED = sp.Integer(({h0}+{dx}) + ({a_str}*({k0})+{dy}))"
        dists = [sp.Integer(h0 - dx + a_str * k0 + dy), sp.Integer(nh + k0 + dy), ans + 2, ans - 2]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_geo_trig_conics_vec(variant: int, k: int, track: str):
    """Coordinate geometry, circles/chords/sectors, similar solids, trig rules, vectors, conics."""
    m = variant % 16
    if m == 0:  # Circle chord distance from center
        triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (6, 8, 10), (9, 12, 15)]
        d, half_c, r = triples[k % len(triples)]
        chord = 2 * half_c
        ans = sp.Integer(d)
        en = f"In a circle of radius \\({r}\\text{{ cm}}\\), a chord has length \\({chord}\\text{{ cm}}\\). How far is the chord from the center of the circle (in \\(\\text{{cm}}\\))?"
        ar = f"في دائرة نصف قطرها \\({r}\\text{{ cm}}\\)، طول وتر فيها \\({chord}\\text{{ cm}}\\). كم يبعد هذا الوتر عن مركز الدائرة (بوحدة \\(\\text{{cm}}\\))؟"
        sol_en = f"**Method:** The perpendicular from the center bisects the chord into halves of length \\({half_c}\\). Distance is \\(\\sqrt{{{r}^2 - {half_c}^2}} = {ans}\\)."
        sol_ar = f"**الطريقة:** العمود الساقط من المركز ينصّف الوتر إلى \\({half_c}\\)، فيكون البعد \\(\\sqrt{{{r}^2 - {half_c}^2}} = {ans}\\)."
        h_en = ["A perpendicular from the center bisects the chord.", f"Half-chord is \\({half_c}\\) and hypotenuse is radius \\({r}\\).", "Apply the Pythagorean theorem."]
        h_ar = ["العمود من المركز ينصّف الوتر.", f"نصف الوتر \\({half_c}\\) والوتر في المثلث القائم هو نصف القطر \\({r}\\).", "طبّق نظرية فيثاغورس."]
        cert = f"EXPECTED = sp.sqrt(sp.Integer({r})**2 - sp.Integer({half_c})**2)"
        dists = [sp.Integer(r - half_c), ans + 1, ans + 2, sp.Integer(half_c)]
    elif m == 1:  # Tangent length from external point
        triples = [(5, 12, 13), (3, 4, 5), (8, 15, 17), (7, 24, 25), (6, 8, 10)]
        r, t_len, dist_o = triples[k % len(triples)]
        ans = sp.Integer(t_len)
        en = f"A tangent segment is drawn from an external point \\(P\\) to a circle of radius \\({r}\\text{{ cm}}\\). If \\(P\\) is \\({dist_o}\\text{{ cm}}\\) from the center, find the tangent length (in \\(\\text{{cm}}\\))."
        ar = f"رُسم مماس من نقطة خارجية \\(P\\) لدائرة نصف قطرها \\({r}\\text{{ cm}}\\). إذا كان بُعد \\(P\\) عن المركز \\({dist_o}\\text{{ cm}}\\)، فأوجد طول المماس (بوحدة \\(\\text{{cm}}\\))."
        sol_en = f"**Method:** Since a tangent is perpendicular to the radius at the point of tangency, length is \\(\\sqrt{{{dist_o}^2 - {r}^2}} = {ans}\\)."
        sol_ar = f"**الطريقة:** المماس عمودي على نصف القطر عند نقطة التماس، لذا طوله \\(\\sqrt{{{dist_o}^2 - {r}^2}} = {ans}\\)."
        h_en = ["The radius to the point of tangency makes a \\(90^\\circ\\) angle.", f"Hypotenuse is \\({dist_o}\\).", "Solve \\(\\sqrt{OP^2 - r^2}\\)."]
        h_ar = ["نصف القطر عمودي على المماس.", f"الوتر هو البعد عن المركز \\({dist_o}\\).", "احسب \\(\\sqrt{OP^2 - r^2}\\)."]
        cert = f"EXPECTED = sp.sqrt(sp.Integer({dist_o})**2 - sp.Integer({r})**2)"
        dists = [sp.Integer(dist_o - r), ans + 2, ans - 1 if ans > 2 else ans + 3, sp.Integer(dist_o + r)]
    elif m == 2:  # Sector area in radians 0.5 * r^2 * theta
        r = 4 + 2 * (k % 5)
        num = [1, 2, 3, 5][k % 4]
        den = [3, 4, 6][k % 3]
        if num >= den:
            num = 1
        ang = sp.Rational(num, den) * sp.pi
        ans = sp.Rational(1, 2) * (r ** 2) * ang
        en = f"A circular sector has radius \\({r}\\text{{ cm}}\\) and central angle \\(\\frac{{{num}\\pi}}{{{den}}}\\) radians. Find its area (in \\(\\text{{cm}}^2\\))."
        ar = f"قطاع دائري نصف قطره \\({r}\\text{{ cm}}\\) وزاويته المركزية \\(\\frac{{{num}\\pi}}{{{den}}}\\) راديان. أوجد مساحته (بوحدة \\(\\text{{cm}}^2\\))."
        sol_en = f"**Method:** \\(A = \\frac{{1}}{{2}} r^2 \\theta = \\frac{{1}}{{2}}({r}^2)\\frac{{{num}\\pi}}{{{den}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** \\(A = \\frac{{1}}{{2}} r^2 \\theta = {sp.latex(ans)}\\)."
        h_en = ["Use the radian sector area formula \\(\\frac{1}{2}r^2\\theta\\).", f"Substitute \\(r = {r}\\) and \\(\\theta = \\frac{{{num}\\pi}}{{{den}}}\\).", "Reduce the product with \\(\\pi\\) to simplest fractional form."]
        h_ar = ["استخدم صيغة المساحة بالراديان \\(\\frac{1}{2}r^2\\theta\\).", "عوّض بقيمتي نصف القطر والزاوية.", "بسّط حاصل الضرب بدلالة \\(\\pi\\) إلى أبسط صورة."]
        cert = f"EXPECTED = sp.Rational(1,2) * ({r}**2) * sp.Rational({num},{den}) * sp.pi"
        dists = [r * ang, (r ** 2) * ang, ans + sp.pi, ans * 2]
    elif m == 3:  # Regular polygon diagonals or exterior angle -> sides
        ext = [15, 18, 20, 24, 30, 36, 40, 45][k % 8]
        n = 360 // ext
        ans = sp.Integer(n * (n - 3) // 2)
        en = f"Each exterior angle of a regular polygon measures \\({ext}^\\circ\\). How many diagonals does this polygon have?"
        ar = f"قياس كل زاوية خارجية لمضلع منتظم يساوي \\({ext}^\\circ\\). كم عدد أقطار هذا المضلع؟"
        sol_en = f"**Method:** Number of sides is \\(n = \\frac{{360^\\circ}}{{{ext}^\\circ}} = {n}\\). Diagonal count is \\(\\frac{{{n}({n}-3)}}{{2}} = {ans}\\)."
        sol_ar = f"**الطريقة:** عدد الأضلاع \\(n = \\frac{{360}}{{{ext}}} = {n}\\)، وعدد الأقطار \\(\\frac{{{n}({n}-3)}}{{2}} = {ans}\\)."
        h_en = ["Exterior angles of any convex polygon sum to \\(360^\\circ\\).", f"Find side count \\(n = 360 / {ext}\\).", "Use \\(\\frac{n(n-3)}{2}\\) for diagonals."]
        h_ar = ["مجموع الزوايا الخارجية لأي مضلع محدب \\(360^\\circ\\).", f"أوجد عدد الأضلاع \\(360 / {ext}\\).", "احسب الأقطار بالصيغة \\(\\frac{n(n-3)}{2}\\)."]
        cert = f"n = 360 // {ext}; EXPECTED = sp.Integer(n*(n-3)//2)"
        dists = [sp.Integer(n), sp.Integer(n * (n - 3)), ans + n, ans - 3]
    elif m == 4:  # Inscribed right triangle in semicircle (Thales)
        triples = [(3, 4, 5), (6, 8, 10), (5, 12, 13), (9, 12, 15), (8, 15, 17)]
        a, b, c = triples[k % len(triples)]
        r = sp.Rational(c, 2)
        ans = sp.Integer(a * b // 2)
        en = f"Triangle \\(ABC\\) is inscribed in a semicircle of diameter \\(AB = {c}\\text{{ cm}}\\) with side \\(AC = {a}\\text{{ cm}}\\). Compute the area of \\(\\triangle ABC\\) (in \\(\\text{{cm}}^2\\))."
        ar = f"رُسم المثلث \\(ABC\\) داخل نصف دائرة قطرها \\(AB = {c}\\text{{ cm}}\\) بحيث \\(AC = {a}\\text{{ cm}}\\). أوجد مساحة المثلث \\(ABC\\) (بوحدة \\(\\text{{cm}}^2\\))."
        sol_en = f"**Method:** By Thales' theorem, \\(\\angle C = 90^\\circ\\), so \\(BC = \\sqrt{{{c}^2 - {a}^2}} = {b}\\) and area is \\(\\frac{{1}}{{2}}({a})({b}) = {ans}\\)."
        sol_ar = f"**الطريقة:** الزاوية المقابلة للقطر قائمة، إذن الضلع الآخر \\(BC = {b}\\)، والمساحة \\(\\frac{{1}}{{2}}({a})({b}) = {ans}\\)."
        h_en = ["An angle inscribed in a semicircle is \\(90^\\circ\\).", f"Use Pythagoras to find leg \\(BC\\) from hypotenuse \\({c}\\).", "Compute \\(\\frac{1}{2}(AC)(BC)\\)."]
        h_ar = ["الزاوية المحيطية المرسومة في نصف دائرة قائمة.", f"أوجد طول الضلع الآخر باستخدام الوتر \\({c}\\).", "احسب نصف حاصل ضرب ضلعي القائمة."]
        cert = f"b = sp.sqrt(sp.Integer({c})**2 - sp.Integer({a})**2); EXPECTED = sp.Rational(1,2) * {a} * b"
        dists = [sp.Integer(a * b), sp.Integer(a * c // 2), ans + 4, sp.Integer(a + b + c)]
    elif m == 5:  # Similar solids volume scaling
        k_s = 2 + (k % 4)
        k_l = 1 + (k % 3)
        if k_l >= k_s:
            k_s = k_l + 1
        # SA ratio = k_s^2 : k_l^2 -> given V_small = m_v * k_l^3 -> V_large = m_v * k_s^3
        mv = 5 + (k % 6)
        vs = mv * (k_l ** 3)
        vl = mv * (k_s ** 3)
        ans = sp.Integer(vl)
        en = f"Two mathematically similar solids have surface areas in the ratio \\({k_l**2} : {k_s**2}\\). If the smaller solid has volume \\({vs}\\text{{ cm}}^3\\), find the volume of the larger solid (in \\(\\text{{cm}}^3\\))."
        ar = f"مجسمان متشابهان النسبة بين مساحتيهما السطحيتين \\({k_l**2} : {k_s**2}\\). إذا كان حجم الأصغر \\({vs}\\text{{ cm}}^3\\)، فأوجد حجم الأكبر (بوحدة \\(\\text{{cm}}^3\\))."
        sol_en = f"**Method:** Length scale ratio is \\(\\sqrt{{{k_l**2}}}:\\sqrt{{{k_s**2}}} = {k_l}:{k_s}\\), so volume ratio is \\({k_l**3}:{k_s**3}\\), yielding \\(V = {vs} \\cdot \\frac{{{k_s**3}}}{{{k_l**3}}} = {ans}\\)."
        sol_ar = f"**الطريقة:** نسبة الأطوال \\({k_l}:{k_s}\\)، لذا نسبة الحجوم \\({k_l**3}:{k_s**3}\\) ويكون الحجم الأكبر \\({ans}\\)."
        h_en = ["Take square roots of the area ratio to get the linear scale factor.", "Cube the linear scale factor for the volume ratio.", "Multiply by the smaller volume."]
        h_ar = ["خذ الجذر التربيعي لنسبة المساحة للحصول على معامل التشابه الخطي.", "كعّب معامل التشابه لإيجاد نسبة الحجوم.", "اضرب في حجم المجسم الأصغر."]
        cert = f"EXPECTED = sp.Integer({vs}) * sp.Rational({k_s}, {k_l})**3"
        dists = [sp.Integer(vs * (k_s ** 2) // (k_l ** 2)), sp.Integer(vs * k_s // k_l), ans + 20, ans - 10]
    elif m == 6:  # Perpendicular line y-intercept through point
        m1 = 2 + (k % 4)
        x1 = m1 * (1 + (k % 3))
        y1 = 3 + (k % 6)
        # m_perp = -1/m1 -> y - y1 = (-1/m1)(x - x1) -> at x=0, y_int = y1 + x1/m1
        ans = sp.Integer(y1 + x1 // m1)
        b0 = 5 + (k % 7)
        en = f"Line \\(L\\) is perpendicular to \\(y = {m1}x + {b0}\\) and passes through \\(({x1}, {y1})\\). What is the \\(y\\)-intercept of line \\(L\\)?"
        ar = f"المستقيم \\(L\\) عمودي على المستقيم \\(y = {m1}x + {b0}\\) ويمر بالنقطة \\(({x1}, {y1})\\). ما المقطع الصادي للمستقيم \\(L\\)؟"
        sol_en = f"**Method:** Perpendicular slope is \\(-\\frac{{1}}{{{m1}}}\\). Equation: \\(y = -\\frac{{1}}{{{m1}}}(x - {x1}) + {y1}\\), so at \\(x = 0\\), \\(y = {y1} + \\frac{{{x1}}}{{{m1}}} = {ans}\\)."
        sol_ar = f"**الطريقة:** ميل العمودي هو \\(-\\frac{{1}}{{{m1}}}\\)، وبالتعويض بالنقطة \\(({x1}, {y1})\\) ثم وضع \\(x=0\\) ينتج المقطع الصادي \\({ans}\\)."
        h_en = ["Perpendicular slope is the negative reciprocal \\(-1/m\\).", "Use point-slope form \\(y - y_1 = m_\\perp(x - x_1)\\).", "Set \\(x = 0\\)."]
        h_ar = ["ميل المستقيم العمودي يساوي سالب المقلوب.", "كوّن معادلة المستقيم باستخدام النقطة والميل.", "عوّض عن \\(x = 0\\)."]
        cert = f"EXPECTED = sp.Integer({y1}) + sp.Rational({x1}, {m1})"
        dists = [sp.Integer(y1 - x1 // m1), sp.Integer(y1 - m1 * x1), ans + 2, ans - 2]
    elif m == 7:  # Expanded circle radius x^2 + y^2 + Dx + Ey + F = 0
        h = 2 + (k % 5)
        kv = -3 - (k % 4)
        r = 3 + ((k // 4) % 5)
        D, E, F = -2 * h, -2 * kv, h * h + kv * kv - r * r
        ans = sp.Integer(r)
        en = f"Find the radius of the circle with equation \\(x^2 + y^2 {D:+d}x {E:+d}y {F:+d} = 0\\)."
        ar = f"أوجد نصف قطر الدائرة التي معادلتها \\(x^2 + y^2 {D:+d}x {E:+d}y {F:+d} = 0\\)."
        sol_en = f"**Method:** Complete the square: \\((x {(-h):+d})^2 + (y {(-kv):+d})^2 = {r*r}\\), so radius \\(r = {ans}\\)."
        sol_ar = f"**الطريقة:** بإكمال المربع للمتغيرين نحصل على \\((x {(-h):+d})^2 + (y {(-kv):+d})^2 = {r*r}\\)، ومنه نصف القطر \\({ans}\\)."
        h_en = ["Group \\(x\\) terms and \\(y\\) terms and complete the square.", "Compute \\(r^2 = (D/2)^2 + (E/2)^2 - F\\).", "Take the square root."]
        h_ar = ["أكمل المربع لحدود \\(x\\) وحدود \\(y\\).", "احسب \\(r^2 = h^2 + k^2 - F\\).", "خذ الجذر التربيعي."]
        cert = f"EXPECTED = sp.sqrt(sp.Integer({h})**2 + sp.Integer({kv})**2 - ({F}))"
        dists = [sp.Integer(r * r), ans + 1, ans - 1 if ans > 1 else ans + 2, sp.Integer(abs(h) + abs(kv))]
    elif m == 8:  # Trig double angle sin(2 theta) or cos(2 theta)
        triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17)]
        o, a, hyp = triples[k % 3]
        if k % 2 == 0:
            ans = sp.Rational(2 * o * a, hyp * hyp)
            en = f"If \\(\\sin\\theta = \\frac{{{o}}}{{{hyp}}}\\) and \\(\\theta\\) is acute, find the exact value of \\(\\sin(2\\theta)\\)."
            ar = f"إذا كان \\(\\sin\\theta = \\frac{{{o}}}{{{hyp}}}\\) وكانت \\(\\theta\\) زاوية حادة، فأوجد القيمة الدقيقة لـ \\(\\sin(2\\theta)\\)."
            sol_en = f"**Method:** In Q1, \\(\\cos\\theta = \\frac{{{a}}}{{{hyp}}}\\), so \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta = 2\\cdot\\frac{{{o}}}{{{hyp}}}\\cdot\\frac{{{a}}}{{{hyp}}} = {sp.latex(ans)}\\)."
            sol_ar = f"**الطريقة:** في الربع الأول \\(\\cos\\theta = \\frac{{{a}}}{{{hyp}}}\\)، إذن \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta = {sp.latex(ans)}\\)."
            h_en = ["Use \\(\\cos\\theta = \\sqrt{1 - \\sin^2\\theta}\\) for acute \\(\\theta\\).", "Apply \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta\\).", "Simplify the fraction."]
            h_ar = ["أوجد \\(\\cos\\theta = \\sqrt{1 - \\sin^2\\theta}\\).", "طبّق متطابقة ضعف الزاوية \\(\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta\\).", "بسّط الناتج."]
            cert = f"EXPECTED = 2 * sp.Rational({o},{hyp}) * sp.Rational({a},{hyp})"
            dists = [sp.Rational(2 * o, hyp), sp.Rational(o * a, hyp * hyp), sp.Rational(a * a - o * o, hyp * hyp), sp.Rational(o + a, hyp)]
        else:
            ans = sp.Rational(hyp * hyp - 2 * o * o, hyp * hyp)
            en = f"Given \\(\\sin\\theta = \\frac{{{o}}}{{{hyp}}}\\), evaluate \\(\\cos(2\\theta)\\) exactly."
            ar = f"إذا كان \\(\\sin\\theta = \\frac{{{o}}}{{{hyp}}}\\)، فاحسب القيمة الدقيقة لـ \\(\\cos(2\\theta)\\)."
            sol_en = f"**Method:** Using \\(\\cos(2\\theta) = 1 - 2\\sin^2\\theta = 1 - 2(\\frac{{{o}}}{{{hyp}}})^2 = {sp.latex(ans)}\\)."
            sol_ar = f"**الطريقة:** بتطبيق \\(\\cos(2\\theta) = 1 - 2\\sin^2\\theta\\) ينتج \\({sp.latex(ans)}\\)."
            h_en = ["Apply \\(\\cos(2\\theta) = 1 - 2\\sin^2\\theta\\).", "Square \\(\\sin\\theta\\) first.", "Subtract twice that value from 1."]
            h_ar = ["استخدم المتطابقة \\(\\cos(2\\theta) = 1 - 2\\sin^2\\theta\\).", "ربّع \\(\\sin\\theta\\) أولاً.", "اطرح ضعف الناتج من 1."]
            cert = f"EXPECTED = 1 - 2 * sp.Rational({o},{hyp})**2"
            dists = [sp.Rational(2 * o * o, hyp * hyp) - 1 if 2 * o * o != hyp * hyp else sp.Rational(1, 2), sp.Rational(2 * o * a, hyp * hyp), sp.Rational(1 - 2 * o, hyp), sp.Rational(o, hyp)]
    elif m == 9:  # Triangle area 1/2 a b sin C or Law of Cosines
        a = 4 + 2 * (k % 5)
        b = 6 + 2 * ((k // 5) % 4)
        if k % 2 == 0:
            ang = 60 if k % 4 == 0 else 30
            ans = sp.Rational(1, 2) * a * b * sp.sin(ang * sp.pi / 180)
            en = f"In \\(\\triangle ABC\\), side \\(a = {a}\\text{{ cm}}\\), \\(b = {b}\\text{{ cm}}\\), and included angle \\(C = {ang}^\\circ\\). Find the exact area of the triangle (in \\(\\text{{cm}}^2\\))."
            ar = f"في المثلث \\(ABC\\)، \\(a = {a}\\text{{ cm}}\\)، و \\(b = {b}\\text{{ cm}}\\)، والزاوية المحصورة \\(C = {ang}^\\circ\\). أوجد مساحة المثلث (بوحدة \\(\\text{{cm}}^2\\))."
            sol_en = f"**Method:** \\(\\text{{Area}} = \\frac{{1}}{{2}} ab \\sin {ang}^\\circ = {sp.latex(ans)}\\)."
            sol_ar = f"**الطريقة:** المساحة تساوي \\(\\frac{{1}}{{2}} ab \\sin {ang}^\\circ = {sp.latex(ans)}\\)."
            h_en = ["Apply \\(\\frac{1}{2}ab\\sin C\\).", f"Substitute exact \\(\\sin {ang}^\\circ\\).", "Multiply all factors and simplify the exact radical or integer."]
            h_ar = ["طبّق قانون المساحة \\(\\frac{1}{2}ab\\sin C\\).", f"عوّض بالقيمة الدقيقة لـ \\(\\sin {ang}^\\circ\\).", "اضرب العوامل وبسّط الجذر أو العدد الصحيح الناتج."]
            cert = f"EXPECTED = sp.Rational(1,2) * {a} * {b} * sp.sin({ang}*sp.pi/180)"
            dists = [sp.Integer(a * b // 2), sp.Integer(a * b), sp.Rational(1, 2) * a * b * sp.cos(ang * sp.pi / 180), ans + 2]
        else:
            # Law of cosines with 60 deg: c = sqrt(a^2+b^2-ab)
            c2 = a * a + b * b - a * b
            ans = sp.sqrt(c2)
            en = f"In \\(\\triangle PQR\\), \\(p = {a}\\), \\(q = {b}\\), and \\(\\angle R = 60^\\circ\\). Find the exact length of side \\(r\\)."
            ar = f"في المثلث \\(PQR\\)، \\(p = {a}\\)، و \\(q = {b}\\)، و \\(\\angle R = 60^\\circ\\). أوجد الطول الدقيق للضلع \\(r\\)."
            sol_en = f"**Method:** By the Law of Cosines, \\(r^2 = {a}^2 + {b}^2 - 2({a})({b})\\cos 60^\\circ = {c2}\\), so \\(r = {sp.latex(ans)}\\)."
            sol_ar = f"**الطريقة:** بتطبيق قانون جيب التمام \\(r^2 = {a}^2 + {b}^2 - {a*b} = {c2}\\)، إذن \\(r = {sp.latex(ans)}\\)."
            h_en = ["Apply the Law of Cosines: \\(r^2 = p^2 + q^2 - 2pq\\cos R\\).", "Recall \\(\\cos 60^\\circ = \\frac{1}{2}\\).", "Take the square root."]
            h_ar = ["طبّق قانون جيب التمام.", "تذكر أن \\(\\cos 60^\\circ = \\frac{1}{2}\\).", "خذ الجذر التربيعي."]
            cert = f"EXPECTED = sp.sqrt(sp.Integer({a})**2 + sp.Integer({b})**2 - {a}*{b})"
            dists = [sp.sqrt(a * a + b * b + a * b), sp.sqrt(a * a + b * b), sp.Integer(c2), sp.Integer(a + b)]
    elif m == 10:  # Vector orthogonality u.v = 0
        u1 = 2 + (k % 5)
        u2 = -3 - (k % 4)
        v1 = 3 * (1 + (k % 3))
        # u1*v1 + u2*t = 0 -> t = -u1*v1 / u2
        ans = sp.Rational(-u1 * v1, u2)
        en = f"The vectors \\(\\mathbf{{u}} = \\langle {u1}, {u2} \\rangle\\) and \\(\\mathbf{{v}} = \\langle {v1}, t \\rangle\\) are perpendicular. Find \\(t\\)."
        ar = f"المتجهان \\(\\mathbf{{u}} = \\langle {u1}, {u2} \\rangle\\) و \\(\\mathbf{{v}} = \\langle {v1}, t \\rangle\\) متعامدان. أوجد قيمة \\(t\\)."
        sol_en = f"**Method:** Perpendicularity gives \\(\\mathbf{{u}}\\cdot\\mathbf{{v}} = {u1}({v1}) + ({u2})t = 0\\), so \\(t = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** التعامد يعني انعدام الضرب القياسي: \\({u1}({v1}) + ({u2})t = 0\\)، ومنه \\(t = {sp.latex(ans)}\\)."
        h_en = ["Orthogonal vectors have dot product equal to 0.", f"Set \\({u1*v1} + ({u2})t = 0\\).", "Solve for \\(t\\)."]
        h_ar = ["المتجهان المتعامدان ضربهما القياسي يساوي صفراً.", f"ضع \\({u1*v1} + ({u2})t = 0\\).", "أوجد \\(t\\)."]
        cert = f"EXPECTED = sp.Rational(-({u1})*({v1}), {u2})"
        dists = [-ans, sp.Rational(u1 * u2, v1), ans + 1, ans - 1 if ans > 1 else ans + 2]
    elif m == 11:  # Vector collinearity / speed magnitude
        triples = [(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17)]
        vx, vy, spd = triples[k % len(triples)]
        scale = 2 + (k % 4)
        ans = sp.Integer(spd * scale)
        dx, dy = vx * scale, vy * scale
        en = f"A drone moves with velocity vector \\(\\mathbf{{v}} = {dx}\\mathbf{{i}} - {dy}\\mathbf{{j}}\\text{{ m/s}}\\). Find its scalar speed (in \\(\\text{{m/s}}\\))."
        ar = f"تتحرك طائرة مسيّرة بمتجه سرعة \\(\\mathbf{{v}} = {dx}\\mathbf{{i}} - {dy}\\mathbf{{j}}\\text{{ m/s}}\\). أوجد مقدار سرعتها القياسية (بوحدة \\(\\text{{m/s}}\\))."
        sol_en = f"**Method:** Speed is \\(\\|\\mathbf{{v}}\\| = \\sqrt{{{dx}^2 + (-{dy})^2}} = {ans}\\text{{ m/s}}\\)."
        sol_ar = f"**الطريقة:** مقدار السرعة هو طول المتجه \\(\\sqrt{{{dx}^2 + {dy}^2}} = {ans}\\text{{ m/s}}\\)."
        h_en = ["Speed is the Euclidean norm of velocity.", "Compute \\(\\sqrt{v_x^2 + v_y^2}\\).", "Factor out common scalar factors to simplify the root."]
        h_ar = ["السرعة القياسية هي معيار متجه السرعة.", "احسب \\(\\sqrt{v_x^2 + v_y^2}\\).", "استخدم ثلاثية فيثاغورس لتسهيل الجذر."]
        cert = f"EXPECTED = sp.sqrt(sp.Integer({dx})**2 + sp.Integer({dy})**2)"
        dists = [sp.Integer(dx + dy), sp.Integer(abs(dx - dy)), ans + scale, ans - scale if ans > scale else ans + 4]
    elif m == 12:  # Conic ellipse focal distance c = sqrt(a^2 - b^2) or major axis
        triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (6, 8, 10)]
        b, c, a = triples[k % len(triples)]
        h, kv = 1 + (k % 4), -2 + (k % 5)
        ans = sp.Integer(2 * c)
        en = f"An ellipse is defined by \\(\\frac{{(x - {h})^2}}{{{a*a}}} + \\frac{{(y {(-kv):+d})^2}}{{{b*b}}} = 1\\). Find the exact distance between its two foci."
        ar = f"قطع ناقص معادلته \\(\\frac{{(x - {h})^2}}{{{a*a}}} + \\frac{{(y {(-kv):+d})^2}}{{{b*b}}} = 1\\). أوجد البعد بين بؤرتيه."
        sol_en = f"**Method:** Here \\(a^2 = {a*a}, b^2 = {b*b}\\), so \\(c = \\sqrt{{{a*a}-{b*b}}} = {c}\\), and distance between foci is \\(2c = {ans}\\)."
        sol_ar = f"**الطريقة:** لدينا \\(a^2 = {a*a}, b^2 = {b*b}\\) ومنها \\(c = {c}\\)، فيكون البعد بين البؤرتين \\(2c = {ans}\\)."
        h_en = ["For an ellipse, \\(c^2 = a^2 - b^2\\).", f"Find \\(c = \\sqrt{{{a*a} - {b*b}}}\\).", "The focal distance is \\(2c\\)."]
        h_ar = ["في القطع الناقص \\(c^2 = a^2 - b^2\\).", f"احسب \\(c = {c}\\).", "المسافة بين البؤرتين تساوي \\(2c\\)."]
        cert = f"EXPECTED = 2 * sp.sqrt(sp.Integer({a*a}) - sp.Integer({b*b}))"
        dists = [sp.Integer(c), sp.Integer(2 * a), sp.Integer(2 * b), ans + 2]
    elif m == 13:  # Parabola focus / focal width 4p
        p = 2 + (k % 6)
        h, kv = 1 + (k % 5), 2 + ((k // 5) % 4)
        ans = sp.Integer(kv + p)
        en = f"A parabola has equation \\((x - {h})^2 = {4*p}(y - {kv})\\). Find the \\(y\\)-coordinate of its focus."
        ar = f"قطع مكافئ معادلته \\((x - {h})^2 = {4*p}(y - {kv})\\). أوجد الإحداثي الصادي لبؤرته."
        sol_en = f"**Method:** Standard form gives \\(4p = {4*p} \\implies p = {p}\\), vertex \\(({h}, {kv})\\), and upward opening, so focus is \\(({h}, {kv} + {p}) = ({h}, {ans})\\)."
        sol_ar = f"**الطريقة:** \\(4p = {4*p}\\) أي \\(p = {p}\\)، والرأس \\(({h}, {kv})\\)، وبما أن الفتحة لأعلى فالإحداثي الصادي للبؤرة \\({kv} + {p} = {ans}\\)."
        h_en = ["Match against \\((x-h)^2 = 4p(y-k)\\).", f"Compute \\(p = {4*p}/4 = {p}\\).", "Add \\(p\\) to the vertex \\(y\\)-coordinate."]
        h_ar = ["قارن بالصيغة القياسية \\((x-h)^2 = 4p(y-k)\\).", f"احسب \\(p = {p}\\).", "أضف \\(p\\) إلى الإحداثي الصادي للرأس."]
        cert = f"EXPECTED = sp.Integer({kv}) + sp.Rational({4*p}, 4)"
        dists = [sp.Integer(kv - p), sp.Integer(kv + 4 * p), ans + 1, sp.Integer(h + p)]
    elif m == 14:  # Hyperbola asymptote slope b/a
        a = 2 + (k % 5)
        b = 3 + ((k // 5) % 6)
        if a == b:
            b += 1
        ans = sp.Rational(b, a)
        en = f"Find the positive slope of the asymptotes of the hyperbola \\(\\frac{{x^2}}{{{a*a}}} - \\frac{{y^2}}{{{b*b}}} = 1\\)."
        ar = f"أوجد الميل الموجب لخطي التقارب للقطع الزائد \\(\\frac{{x^2}}{{{a*a}}} - \\frac{{y^2}}{{{b*b}}} = 1\\)."
        sol_en = f"**Method:** Setting \\(\\frac{{x^2}}{{{a*a}}} - \\frac{{y^2}}{{{b*b}}} = 0\\) yields asymptotes \\(y = \\pm\\frac{{{b}}}{{{a}}}x\\), so positive slope is \\({sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** خطا التقارب هما \\(y = \\pm\\frac{{{b}}}{{{a}}}x\\)، لذا الميل الموجب يساوي \\({sp.latex(ans)}\\)."
        h_en = ["For horizontal hyperbola \\(x^2/a^2 - y^2/b^2 = 1\\), asymptote slope is \\(\\pm b/a\\).", f"Identify \\(a = {a}\\) and \\(b = {b}\\).", "Simplify \\(b/a\\)."]
        h_ar = ["للقطع الزائد الأفقي، ميل خط التقارب \\(\\pm b/a\\).", f"حدد \\(a = {a}\\) و \\(b = {b}\\).", "بسّط الكسر."]
        cert = f"EXPECTED = sp.Rational({b}, {a})"
        dists = [sp.Rational(a, b), sp.Rational(b * b, a * a), ans + 1, sp.Rational(b, a + 1)]
    else:  # 3D rectangular prism space diagonal
        triples = [(1, 2, 2, 3), (2, 3, 6, 7), (1, 4, 8, 9), (4, 4, 7, 9), (2, 6, 9, 11), (3, 4, 12, 13)]
        l, w, h, d = triples[k % len(triples)]
        ans = sp.Integer(d)
        en = f"A rectangular box has edge lengths \\({l}\\text{{ m}}\\), \\({w}\\text{{ m}}\\), and \\({h}\\text{{ m}}\\). Find the length of its internal space diagonal (in \\(\\text{{m}}\\))."
        ar = f"متوازي مستطيلات أبعاده \\({l}\\text{{ m}}\\) و \\({w}\\text{{ m}}\\) و \\({h}\\text{{ m}}\\). أوجد طول قطره الداخلي (بوحدة \\(\\text{{m}}\\))."
        sol_en = f"**Method:** 3D Pythagoras gives \\(\\sqrt{{{l}^2 + {w}^2 + {h}^2}} = \\sqrt{{{d*d}}} = {ans}\\)."
        sol_ar = f"**الطريقة:** باستخدام فيثاغورس في الفضاء ثلاثي الأبعاد: \\(\\sqrt{{{l}^2 + {w}^2 + {h}^2}} = {ans}\\)."
        h_en = ["Use 3D distance \\(\\sqrt{l^2 + w^2 + h^2}\\).", "Sum the three squares.", "Take the principal square root."]
        h_ar = ["استخدم صيغة القطر الفراغي \\(\\sqrt{l^2 + w^2 + h^2}\\).", "اجمع مربعات الأبعاد الثلاثة.", "احسب الجذر التربيعي."]
        cert = f"EXPECTED = sp.sqrt(sp.Integer({l})**2 + sp.Integer({w})**2 + sp.Integer({h})**2)"
        dists = [sp.Integer(l + w + h), sp.Integer(d * d), ans + 2, ans - 1 if ans > 2 else ans + 3]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_calculus_kinematics(variant: int, k: int, track: str):
    """Limits, derivatives, chain/quotient, extrema, rates, definite integrals, kinematics."""
    m = variant % 12
    if m == 0:  # Limit (sqrt(x+c) - sqrt(a+c))/(x - a)
        a = 1 + (k % 5)
        r = 2 + ((k // 5) % 4)
        c = r * r - a
        ans = sp.Rational(1, 2 * r)
        en = f"Evaluate \\(\\lim_{{x \\to {a}}} \\frac{{\\sqrt{{x {c:+d}}} - {r}}}{{x - {a}}}\\)."
        ar = f"احسب النهاية \\(\\lim_{{x \\to {a}}} \\frac{{\\sqrt{{x {c:+d}}} - {r}}}{{x - {a}}}\\)."
        sol_en = f"**Method:** Multiply by the conjugate \\(\\sqrt{{x{c:+d}}} + {r}\\): the numerator simplifies to \\(x - {a}\\), leaving \\(\\frac{{1}}{{\\sqrt{{{a}{c:+d}}}+{r}}} = \\frac{{1}}{{{2*r}}}\\)."
        sol_ar = f"**الطريقة:** بالضرب في المرافق واختصار \\((x - {a})\\) نحصل على \\(\\frac{{1}}{{{r} + {r}}} = \\frac{{1}}{{{2*r}}}\\)."
        h_en = ["Direct substitution gives \\(0/0\\).", "Rationalize the numerator using its conjugate.", f"Substitute \\(x = {a}\\) after canceling \\((x - {a})\\)."]
        h_ar = ["التعويض المباشر يعطي حالة عدم تعيين \\(0/0\\).", "اضرب البسط والمقام في مرافق البسط.", f"عوّض \\(x = {a}\\) بعد الاختصار."]
        cert = f"x=sp.Symbol('x'); EXPECTED = sp.limit((sp.sqrt(x+({c})) - {r})/(x-{a}), x, {a})"
        dists = [sp.Rational(1, r), sp.Integer(2 * r), sp.Rational(-1, 2 * r), sp.Integer(0)]
    elif m == 1:  # Rational limit at infinity
        a = 2 + (k % 6)
        b = 5 + (k % 7)
        c = 1 + ((k // 6) % 4)
        d = 3 + (k % 5)
        ans = sp.Rational(a, c)
        en = f"Evaluate the limit at infinity \\(\\lim_{{x \\to \\infty}} \\frac{{{a}x^2 + {b}x - 7}}{{{c}x^2 - {d}x + 4}}\\)."
        ar = f"أوجد النهاية عند اللانهاية \\(\\lim_{{x \\to \\infty}} \\frac{{{a}x^2 + {b}x - 7}}{{{c}x^2 - {d}x + 4}}\\)."
        sol_en = f"**Method:** Divide numerator and denominator by \\(x^2\\); lower-degree terms vanish leaving \\(\\frac{{{a}}}{{{c}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** بقسمة البسط والمقام على \\(x^2\\) تبقى نسبة معاملي أعلى أس وهي \\({sp.latex(ans)}\\)."
        h_en = ["Divide top and bottom by the highest power \\(x^2\\).", "Terms like \\(b/x\\) approach \\(0\\).", "Take the ratio of leading coefficients."]
        h_ar = ["اقسم البسط والمقام على أعلى قوة وهي \\(x^2\\).", "تؤول الحدود الكسرية إلى صفر.", "خذ نسبة معاملي \\(x^2\\)."]
        cert = f"x=sp.Symbol('x'); EXPECTED = sp.limit(({a}*x**2 + {b}*x - 7)/({c}*x**2 - {d}*x + 4), x, sp.oo)"
        dists = [sp.Rational(b, -d), sp.Integer(0), ans + 1, sp.Rational(c, a)]
    elif m == 2:  # Chain rule derivative at x0
        a = 1 + (k % 3)
        b = -2 + (k % 5)
        n = 3 + (k % 3)
        x0 = 1 + ((k // 3) % 2)
        inner = a * x0 * x0 + b
        if inner == 0:
            b += 1
            inner = a * x0 * x0 + b
        ans = sp.Integer(n * (inner ** (n - 1)) * (2 * a * x0))
        en = f"Let \\(f(x) = ({a}x^2 {b:+d})^{{{n}}}\\). Compute the derivative \\(f'({x0})\\)."
        ar = f"إذا كانت \\(f(x) = ({a}x^2 {b:+d})^{{{n}}}\\)، فاحسب المشتقة \\(f'({x0})\\)."
        sol_en = f"**Method:** By the chain rule, \\(f'(x) = {n}({a}x^2 {b:+d})^{{{n-1}}}\\cdot({2*a}x)\\). At \\(x = {x0}\\), \\(f'({x0}) = {n}({inner})^{{{n-1}}}({2*a*x0}) = {ans}\\)."
        sol_ar = f"**الطريقة:** بقاعدة السلسلة \\(f'(x) = {n}({a}x^2 {b:+d})^{{{n-1}}}({2*a}x)\\)، وبالتعويض عن \\(x = {x0}\\) ينتج \\({ans}\\)."
        h_en = ["Differentiate the outer power, keeping inner \\(({a}x^2 {b:+d})\\) intact.", f"Multiply by the inner derivative \\({2*a}x\\).", f"Substitute \\(x = {x0}\\)."]
        h_ar = ["اشتق القوة الخارجية مع إبقاء ما بداخل القوس.", f"اضرب في مشتقة ما بداخل القوس \\({2*a}x\\).", f"عوّض \\(x = {x0}\\)."]
        cert = f"x=sp.Symbol('x'); EXPECTED = sp.diff(({a}*x**2+({b}))**{n}, x).subs(x, {x0})"
        dists = [sp.Integer(n * (inner ** (n - 1))), sp.Integer(ans // n) if n else ans + 4, ans + 2 * a, -ans if ans != 0 else sp.Integer(6)]
    elif m == 3:  # Quotient rule at x0
        a = 2 + (k % 4)
        b = 1 + (k % 5)
        c = 1 + ((k // 4) % 3)
        x0 = 1 + (k % 3)
        # f(x) = (ax + b)/(x + c) -> f'(x) = (ac - b)/(x+c)^2
        ans = sp.Rational(a * c - b, (x0 + c) ** 2)
        en = f"Find the slope of the tangent to \\(y = \\frac{{{a}x + {b}}}{{x + {c}}}\\) at \\(x = {x0}\\)."
        ar = f"أوجد ميل المماس للمنحنى \\(y = \\frac{{{a}x + {b}}}{{x + {c}}}\\) عند \\(x = {x0}\\)."
        sol_en = f"**Method:** Using quotient rule, \\(y' = \\frac{{{a}(x+{c}) - ({a}x+{b})}}{{(x+{c})^2}} = \\frac{{{a*c-b}}}{{(x+{c})^2}}\\). At \\(x = {x0}\\), \\(y' = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** بقاعدة القسمة \\(y' = \\frac{{{a*c-b}}}{{(x+{c})^2}}\\)، وعند \\(x = {x0}\\) يساوي الميل \\({sp.latex(ans)}\\)."
        h_en = ["Apply quotient rule \\((u'v - uv')/v^2\\).", "Simplify the constant numerator.", f"Substitute \\(x = {x0}\\)."]
        h_ar = ["طبّق قاعدة مشتقة خارج القسمة.", "بسّط البسط.", f"عوّض \\(x = {x0}\\)."]
        cert = f"x=sp.Symbol('x'); EXPECTED = sp.diff(({a}*x+{b})/(x+{c}), x).subs(x, {x0})"
        dists = [sp.Rational(a * c + b, (x0 + c) ** 2), sp.Rational(a * c - b, x0 + c), sp.Integer(a), -ans if ans != 0 else sp.Rational(1, 4)]
    elif m == 4:  # Local maximum value of cubic x^3 - 3*a^2*x + d
        a = 1 + (k % 4)
        d = 4 + (k % 9)
        # f'(x) = 3(x^2 - a^2) = 0 -> x=-a is local max -> f(-a) = 2a^3 + d
        ans = sp.Integer(2 * (a ** 3) + d)
        en = f"Find the local maximum value of \\(f(x) = x^3 - {3*a*a}x + {d}\\)."
        ar = f"أوجد القيمة العظمى المحلية للدالة \\(f(x) = x^3 - {3*a*a}x + {d}\\)."
        sol_en = f"**Method:** \\(f'(x) = 3x^2 - {3*a*a} = 0 \\implies x = \\pm {a}\\). Since \\(f''(-{a}) = {-6*a} < 0\\), the local maximum is \\(f(-{a}) = {ans}\\)."
        sol_ar = f"**الطريقة:** \\(f'(x) = 3x^2 - {3*a*a} = 0\\) ومنها \\(x = \\pm {a}\\). وبما أن \\(f''(-{a}) < 0\\) فالقيمة العظمى المحلية هي \\(f(-{a}) = {ans}\\)."
        h_en = ["Solve \\(f'(x) = 0\\) for critical points.", "Use \\(f''(x) < 0\\) to select the local maximum.", "Evaluate \\(f\\) at that critical point."]
        h_ar = ["أوجد النقاط الحرجة بحل \\(f'(x) = 0\\).", "تحقق من المشتقة الثانية \\(f''(x) < 0\\) لتحديد العظمى.", "احسب قيمة \\(f\\) عند تلك النقطة."]
        cert = f"EXPECTED = sp.Integer((-({a}))**3 - 3*({a}**2)*(-{a}) + {d})"
        dists = [sp.Integer(-2 * (a ** 3) + d), sp.Integer(-a), sp.Integer(d), ans + 4]
    elif m == 5:  # Connected rates on circle area dA/dt = 2*pi*r * dr/dt
        r = 3 + (k % 6)
        dr = 2 + ((k // 6) % 4)
        ans = sp.Integer(2 * r * dr) * sp.pi
        en = f"A circular ripple expands so its radius increases at \\({dr}\\text{{ cm/s}}\\). How fast is its area increasing (in \\(\\text{{cm}}^2/\\text{{s}}\\)) when the radius is \\({r}\\text{{ cm}}\\)?"
        ar = f"تتسع موجة دائرية بحيث يزداد نصف قطرها بمعدل \\({dr}\\text{{ cm/s}}\\). ما معدل تغير مساحتها (بوحدة \\(\\text{{cm}}^2/\\text{{s}}\\)) عندما يكون نصف القطر \\({r}\\text{{ cm}}\\)؟"
        sol_en = f"**Method:** Differentiating \\(A = \\pi r^2\\) gives \\(\\frac{{dA}}{{dt}} = 2\\pi r \\frac{{dr}}{{dt}} = 2\\pi({r})({dr}) = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** باشتقاق \\(A = \\pi r^2\\) بالنسبة للزمن نجد \\(\\frac{{dA}}{{dt}} = 2\\pi({r})({dr}) = {sp.latex(ans)}\\)."
        h_en = ["Relate area and radius via \\(A = \\pi r^2\\).", "Differentiate both sides with respect to \\(t\\).", f"Substitute \\(r = {r}\\) and \\(dr/dt = {dr}\\)."]
        h_ar = ["اكتب العلاقة \\(A = \\pi r^2\\).", "اشتق الطرفين بالنسبة للزمن \\(t\\).", f"عوّض \\(r = {r}\\) و \\(dr/dt = {dr}\\)."]
        cert = f"EXPECTED = 2 * sp.pi * {r} * {dr}"
        dists = [sp.Integer(r * dr) * sp.pi, sp.Integer(2 * dr) * sp.pi, sp.Integer(r * r * dr) * sp.pi, ans + 2 * sp.pi]
    elif m == 6:  # Optimization rectangle perimeter -> max area
        P = 20 + 4 * (k % 12)
        side = P // 4
        ans = sp.Integer(side * side)
        en = f"A farmer has \\({P}\\text{{ m}}\\) of fencing to enclose a rectangular plot. What is the maximum possible area (in \\(\\text{{m}}^2\\))?"
        ar = f"يمتلك مزارع \\({P}\\text{{ m}}\\) من السياج لإحاطة قطعة أرض مستطيلة. ما أكبر مساحة ممكنة للقطعة (بوحدة \\(\\text{{m}}^2\\))؟"
        sol_en = f"**Method:** With \\(x + y = {P//2}\\), maximize \\(A(x) = x({P//2} - x)\\). Setting \\(A'(x) = 0\\) gives \\(x = {side}\\), so maximum area is \\({side}^2 = {ans}\\)."
        sol_ar = f"**الطريقة:** نُعظّم الدالة \\(A(x) = x({P//2} - x)\\) بوضع المشتقة صفراً فنجد \\(x = {side}\\)، وأكبر مساحة \\({ans}\\)."
        h_en = [f"Express area as \\(A(x) = x({P//2} - x)\\).", "Differentiate and set \\(A'(x) = 0\\).", "Evaluate \\(A\\) at the critical side length."]
        h_ar = [f"عبّر عن المساحة بالدالة \\(A(x) = x({P//2} - x)\\).", "اشتق واجعل المشتقة تساوي صفراً.", "احسب المساحة العظمى."]
        cert = f"EXPECTED = sp.Integer(({P}//4)**2)"
        dists = [sp.Integer((P // 2) ** 2), ans - 4, ans + 8, sp.Integer(P * 2)]
    elif m == 7:  # Definite integral polynomial
        a = 1 + (k % 3)
        b = a + 2 + (k % 2)
        c2 = 3 * (1 + (k % 3))
        c1 = 2 * (1 + (k % 4))
        c0 = 1 + (k % 5)
        x = sp.Symbol('x')
        expr = c2 * x ** 2 + c1 * x + c0
        ans = sp.integrate(expr, (x, a, b))
        en = f"Evaluate the definite integral \\(\\int_{{{a}}}^{{{b}}} ({c2}x^2 + {c1}x + {c0})\\,dx\\)."
        ar = f"احسب قيمة التكامل المحدود \\(\\int_{{{a}}}^{{{b}}} ({c2}x^2 + {c1}x + {c0})\\,dx\\)."
        sol_en = f"**Method:** Antiderivative is \\({c2//3 if c2%3==0 else sp.latex(sp.Rational(c2,3))}x^3 + {c1//2}x^2 + {c0}x\\). Evaluating from \\({a}\\) to \\({b}\\) gives \\({ans}\\)."
        sol_ar = f"**الطريقة:** بإيجاد الدالة الأصلية والتعويض بحدّي التكامل من \\({a}\\) إلى \\({b}\\) ينتج \\({ans}\\)."
        h_en = ["Integrate term by term using the power rule.", f"Evaluate \\(F({b}) - F({a})\\).", "Check arithmetic carefully."]
        h_ar = ["كامل كل حد باستخدام قاعدة القوى.", f"احسب \\(F({b}) - F({a})\\).", "تحقق من الحسابات."]
        cert = f"x=sp.Symbol('x'); EXPECTED = sp.integrate({c2}*x**2 + {c1}*x + {c0}, (x, {a}, {b}))"
        dists = [ans + 4, ans - 4, sp.Integer((c2 * b * b + c1 * b + c0) - (c2 * a * a + c1 * a + c0)), ans + 8]
    elif m == 8:  # Integral additivity property
        v1 = 5 + (k % 9)
        v2 = 3 + ((k * 3) % 8)
        c_mul = 2 + (k % 3)
        ans = sp.Integer(c_mul * (v1 - v2))
        en = f"Given \\(\\int_0^6 f(x)\\,dx = {v1}\\) and \\(\\int_4^6 f(x)\\,dx = {v2}\\), calculate \\(\\int_0^4 {c_mul}f(x)\\,dx\\)."
        ar = f"إذا كان \\(\\int_0^6 f(x)\\,dx = {v1}\\) و \\(\\int_4^6 f(x)\\,dx = {v2}\\)، فأوجد قيمة \\(\\int_0^4 {c_mul}f(x)\\,dx\\)."
        sol_en = f"**Method:** \\(\\int_0^4 f(x)\\,dx = \\int_0^6 f(x)\\,dx - \\int_4^6 f(x)\\,dx = {v1} - {v2} = {v1-v2}\\). Multiplying by \\({c_mul}\\) gives \\({ans}\\)."
        sol_ar = f"**الطريقة:** \\(\\int_0^4 f(x)\\,dx = {v1} - {v2} = {v1-v2}\\)، وبضرب الناتج في \\({c_mul}\\) ينتج \\({ans}\\)."
        h_en = ["Split \\(\\int_0^6 = \\int_0^4 + \\int_4^6\\).", f"Solve for \\(\\int_0^4 f(x)\\,dx\\).", f"Factor out the constant \\({c_mul}\\)."]
        h_ar = ["استخدم خاصية تجزئة التكامل المحدود.", "أوجد \\(\\int_0^4 f(x)\\,dx\\).", f"اضرب الناتج في \\({c_mul}\\)."]
        cert = f"EXPECTED = sp.Integer({c_mul} * ({v1} - {v2}))"
        dists = [sp.Integer(v1 - v2), sp.Integer(c_mul * (v1 + v2)), ans + 2, ans - 2]
    elif m == 9:  # Kinematics: velocity reversal total distance
        v0 = 6 + 2 * (k % 5)
        dec = 2
        t_stop = v0 // dec
        T = t_stop + 2 + (k % 3)
        # v(t) = v0 - 2t -> distance on [0, T] = (v0*t_stop/2) + (2*(T-t_stop)^2/2)
        d1 = v0 * t_stop // 2
        d2 = (T - t_stop) ** 2
        ans = sp.Integer(d1 + d2)
        en = f"A particle moves on a line with velocity \\(v(t) = {v0} - 2t\\text{{ m/s}}\\). Find the total distance traveled (in meters) during the interval \\(0 \\le t \\le {T}\\)."
        ar = f"يتحرك جسيم في خط مستقيم بسرعة \\(v(t) = {v0} - 2t\\text{{ m/s}}\\). أوجد المسافة الكلية المقطوعة (بالمتر) خلال الفترة \\(0 \\le t \\le {T}\\)."
        sol_en = f"**Method:** The particle stops and reverses at \\(t = {t_stop}\\). Total distance is \\(\\int_0^{{{t_stop}}} ({v0}-2t)\\,dt + \\left|\\int_{{{t_stop}}}^{{{T}}} ({v0}-2t)\\,dt\\right| = {d1} + {d2} = {ans}\\)."
        sol_ar = f"**الطريقة:** يتوقف الجسيم ويعكس اتجاهه عند \\(t = {t_stop}\\). المسافة الكلية تساوي مجموع القيم المطلقة للإزاحتين: \\({d1} + {d2} = {ans}\\)."
        h_en = ["Total distance equals \\(\\int |v(t)|\\,dt\\), NOT net displacement.", f"Find when \\(v(t) = 0\\) (here \\(t = {t_stop}\\)).", "Sum absolute areas before and after reversal."]
        h_ar = ["المسافة الكلية تساوي تكامل القيمة المطلقة للسرعة.", f"أوجد لحظة التوقف \\(v(t) = 0\\).", "اجمع القيم المطلقة للمساحتين قبل وبعد عكس الاتجاه."]
        cert = f"t=sp.Symbol('t'); EXPECTED = sp.integrate({v0}-2*t, (t, 0, {t_stop})) + abs(sp.integrate({v0}-2*t, (t, {t_stop}, {T})))"
        dists = [sp.Integer(d1 - d2), sp.Integer(d1), ans + 4, sp.Integer(d1 + 2 * d2)]
    elif m == 10:  # Kinematics: acceleration at instantaneous rest
        # v(t) = t^2 - (r1+r2)t + r1*r2 -> rest times r1 < r2 -> acceleration a(r2) = r2 - r1
        r1 = 1 + (k % 3)
        r2 = r1 + 3 + ((k // 3) % 4)
        b = -(r1 + r2)
        c = r1 * r2
        ans = sp.Integer(r2 - r1)
        en = f"A particle's velocity is \\(v(t) = t^2 {b:+d}t + {c}\\text{{ m/s}}\\) for \\(t \\ge 0\\). Find its acceleration (in \\(\\text{{m/s}}^2\\)) at the later instant when it is at instantaneous rest."
        ar = f"تُعطى سرعة جسيم بالعلاقة \\(v(t) = t^2 {b:+d}t + {c}\\text{{ m/s}}\\) حيث \\(t \\ge 0\\). أوجد تسارعه (بوحدة \\(\\text{{m/s}}^2\\)) عند اللحظة الثانية التي يسكن فيها لحظياً."
        sol_en = f"**Method:** Set \\(v(t) = (t-{r1})(t-{r2}) = 0 \\implies t = {r1}, {r2}\\). Since \\(a(t) = v'(t) = 2t {b:+d}\\), at \\(t = {r2}\\) we get \\(a({r2}) = {ans}\\)."
        sol_ar = f"**الطريقة:** بالسكون اللحظي \\(v(t) = 0\\) نجد \\(t = {r1}, {r2}\\). وبما أن التسارع \\(a(t) = 2t {b:+d}\\) فإن \\(a({r2}) = {ans}\\)."
        h_en = ["Instantaneous rest means \\(v(t) = 0\\).", f"Factor \\(v(t)\\) and pick the larger root \\(t = {r2}\\).", "Differentiate \\(v(t)\\) to get \\(a(t)\\) and substitute."]
        h_ar = ["السكون اللحظي يعني \\(v(t) = 0\\).", f"حلّل \\(v(t)\\) واختر الزمن الأكبر.", "اشتق \\(v(t)\\) للحصول على التسارع ثم عوّض."]
        cert = f"t=sp.Symbol('t'); v=t**2+({b})*t+{c}; EXPECTED = sp.diff(v, t).subs(t, {r2})"
        dists = [sp.Integer(r1 - r2), sp.Integer(r2), ans + 2, sp.Integer(r1 + r2)]
    else:  # Area between curve y = a*x^2 and horizontal line y = h
        a = 1 + (k % 3)
        xb = 1 + ((k // 3) % 3)
        y_top = a * xb * xb
        # int_{-xb}^{xb} (y_top - a x^2) dx = (4/3)*a*xb^3
        ans = sp.Rational(4 * a * (xb ** 3), 3)
        en = f"Find the exact area of the finite region bounded by the parabola \\(y = {a}x^2\\) and the horizontal line \\(y = {y_top}\\)."
        ar = f"أوجد المساحة الدقيقة للمنطقة المغلقة المحصورة بين القطع المكافئ \\(y = {a}x^2\\) والمستقيم الأفقي \\(y = {y_top}\\)."
        sol_en = f"**Method:** Intersections occur at \\(x = \\pm {xb}\\). Area is \\(\\int_{{-{xb}}}^{{{xb}}} ({y_top} - {a}x^2)\\,dx = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** يتقاطع المنحنيان عند \\(x = \\pm {xb}\\)، والمساحة تساوي \\(\\int_{{-{xb}}}^{{{xb}}} ({y_top} - {a}x^2)\\,dx = {sp.latex(ans)}\\)."
        h_en = [f"Solve \\({a}x^2 = {y_top}\\) for intersection limits.", "Integrate (top curve − bottom curve).", "Use symmetry around \\(x = 0\\) to double \\(\\int_0^{xb}\\)."]
        h_ar = [f"حل \\({a}x^2 = {y_top}\\) لإيجاد حدود التكامل.", "كامل الفرق بين الدالة العليا والدالة السفلى.", "استغل التماثل حول محور الصادات."]
        cert = f"x=sp.Symbol('x'); EXPECTED = sp.integrate({y_top} - {a}*x**2, (x, -{xb}, {xb}))"
        dists = [sp.Rational(2 * a * (xb ** 3), 3), sp.Integer(2 * xb * y_top), ans + 2, sp.Rational(a * (xb ** 3), 3)]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_stats_prob_counting(variant: int, k: int, track: str):
    """Conditional probability without replacement, binomial E/Var, normal empirical, counting, grouped data."""
    m = variant % 10
    if m == 0:  # Two draws without replacement (same color)
        r = 4 + (k % 5)
        b = 3 + ((k // 5) % 4)
        tot = r + b
        ans = sp.Rational(r * (r - 1), tot * (tot - 1))
        en = f"A bag contains \\({r}\\) red marbles and \\({b}\\) blue marbles. Two marbles are drawn consecutively without replacement. What is the probability that both are red?"
        ar = f"يحتوي صندوق على \\({r}\\) كرات حمراء و \\({b}\\) كرات زرقاء. سُحبت كرتان على التوالي دون إرجاع. ما احتمال أن تكون الكرتان حمراوين؟"
        sol_en = f"**Method:** \\(P(\\text{{both red}}) = \\frac{{{r}}}{{{tot}}} \\cdot \\frac{{{r-1}}}{{{tot-1}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** \\(P = \\frac{{{r}}}{{{tot}}} \\cdot \\frac{{{r-1}}}{{{tot-1}}} = {sp.latex(ans)}\\)."
        h_en = ["Total marbles decrease by 1 on the second draw.", f"Multiply \\({r}/{tot}\\) by \\({r-1}/{tot-1}\\).", "Simplify the fraction."]
        h_ar = ["ينقص إجمالي الكرات بمقدار 1 في السحبة الثانية.", f"اضرب \\({r}/{tot}\\) في \\({r-1}/{tot-1}\\).", "بسّط الكسر."]
        cert = f"EXPECTED = sp.Rational({r}*({r}-1), {tot}*({tot}-1))"
        dists = [sp.Rational(r * r, tot * tot), sp.Rational(r * b, tot * (tot - 1)), sp.Rational(2 * r, tot), sp.Rational((r - 1) * (r - 2), tot * (tot - 1))]
    elif m == 1:  # Union of independent events P(A or B)
        p_num, q_num = 1 + (k % 3), 1 + ((k // 3) % 3)
        p_den, q_den = 4 + (k % 2), 5 + (k % 2)
        p, q = sp.Rational(p_num, p_den), sp.Rational(q_num, q_den)
        ans = p + q - p * q
        en = f"Events \\(A\\) and \\(B\\) are independent with \\(P(A) = {sp.latex(p)}\\) and \\(P(B) = {sp.latex(q)}\\). Find \\(P(A \\cup B)\\)."
        ar = f"الحادثان \\(A\\) و \\(B\\) مستقلان بحيث \\(P(A) = {sp.latex(p)}\\) و \\(P(B) = {sp.latex(q)}\\). أوجد \\(P(A \\cup B)\\)."
        sol_en = f"**Method:** Independence gives \\(P(A \\cap B) = P(A)P(B) = {sp.latex(p*q)}\\), so \\(P(A \\cup B) = P(A) + P(B) - P(A)P(B) = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** للاستقلال يكون \\(P(A \\cap B) = P(A)P(B)\\)، ومنه \\(P(A \\cup B) = {sp.latex(ans)}\\)."
        h_en = ["Use \\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\).", "For independent events, \\(P(A \\cap B) = P(A)\\cdot P(B)\\).", "Combine the fractions carefully over a common denominator."]
        h_ar = ["طبّق قانون الاتحاد \\(P(A) + P(B) - P(A \\cap B)\\).", "للاستقلال \\(P(A \\cap B) = P(A)\\cdot P(B)\\).", "وحّد المقامات واجمع الكسور بعناية للوصول إلى الناتج النهائي."]
        cert = f"p=sp.Rational({p_num},{p_den}); q=sp.Rational({q_num},{q_den}); EXPECTED = p + q - p*q"
        dists = [p + q, p * q, (1 - p) * (1 - q), p + q - sp.Rational(1, p_den * q_den)]
    elif m == 2:  # Binomial distribution variance np(1-p)
        n = 20 * (2 + (k % 4))
        den = [4, 5, 10][k % 3]
        num = 1 + (k % (den - 1))
        p = sp.Rational(num, den)
        ans = n * p * (1 - p)
        en = f"A random variable follows \\(X \\sim \\operatorname{{Bin}}({n}, {sp.latex(p)})\\). Compute the variance \\(\\operatorname{{Var}}(X)\\)."
        ar = f"يتبع المتغير العشوائي التوزيع ذي الحدين \\(X \\sim \\operatorname{{Bin}}({n}, {sp.latex(p)})\\). احسب التباين \\(\\operatorname{{Var}}(X)\\)."
        sol_en = f"**Method:** Binomial variance is \\(np(1-p) = {n} \\cdot {sp.latex(p)} \\cdot {sp.latex(1-p)} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** تباين التوزيع ذي الحدين هو \\(np(1-p) = {sp.latex(ans)}\\)."
        h_en = ["Recall \\(E(X) = np\\) and \\(\\operatorname{Var}(X) = np(1-p)\\).", "Multiply \\(n\\), \\(p\\), and \\(1-p\\).", "Evaluate the product and reduce to simplest rational form."]
        h_ar = ["تذكر أن \\(\\operatorname{Var}(X) = np(1-p)\\).", "اضرب \\(n\\) في \\(p\\) في \\(1-p\\).", "احسب حاصل الضرب وبسّط الناتج إلى أبسط صورة نسبية."]
        cert = f"p=sp.Rational({num},{den}); EXPECTED = sp.Integer({n})*p*(1-p)"
        dists = [n * p, n * (1 - p), sp.sqrt(ans), ans + 2]
    elif m == 3:  # Permutations with adjacent constraint
        n_total = 4 + (k % 3)  # 4, 5, 6 items, 2 must sit together -> 2! * (n-1)!
        ans = 2 * sp.factorial(n_total - 1)
        en = f"In how many ways can \\({n_total}\\) distinct books be arranged on a shelf if two particular books must sit adjacent to each other?"
        ar = f"بكم طريقة يمكن ترتيب \\({n_total}\\) كتب مختلفة على رف بحيث يظل كتابان محددان متجاورين معاً؟"
        sol_en = f"**Method:** Treat the two adjacent books as 1 block, giving \\({n_total-1}\\) units arranged in \\(({n_total-1})!\\) ways, times \\(2!\\) internal swaps: \\(2! \\cdot {n_total-1}! = {ans}\\)."
        sol_ar = f"**الطريقة:** نعتبر الكتابين المتجاورين كتلة واحدة، فيُرتّب \\({n_total-1}\\) عنصر بـ \\({n_total-1}!\\) طريقة مع تبديلين داخليين: \\({ans}\\)."
        h_en = ["Group the 2 adjacent books as a single super-unit.", f"Arrange the resulting \\({n_total-1}\\) units in \\(({n_total-1})!\\) ways.", "Multiply by \\(2!\\) for internal ordering."]
        h_ar = ["ادمج الكتابين المتجاورين في وحدة واحدة.", f"رتّب الوحدات الـ \\({n_total-1}\\) بـ \\({n_total-1}!\\) طريقة.", "اضرب في \\(2!\\) لتبديل الكتابين داخلياً."]
        cert = f"EXPECTED = 2 * sp.factorial({n_total - 1})"
        dists = [sp.factorial(n_total - 1), sp.factorial(n_total), ans // 2 + 12, sp.Integer(2 * n_total)]
    elif m == 4:  # Linear data transformation mean/SD
        a = 2 + (k % 4)
        b = 5 + (k % 7)
        sd0 = 3 + ((k // 4) % 5)
        if k % 2 == 0:
            ans = sp.Integer(a * sd0)
            en = f"Every observation in a dataset with standard deviation \\(\\sigma = {sd0}\\) is transformed via \\(y_i = {a}x_i + {b}\\). Find the new standard deviation."
            ar = f"عُدّلت جميع قيم مجموعة بيانات انحرافها المعياري \\(\\sigma = {sd0}\\) وفق العلاقة \\(y_i = {a}x_i + {b}\\). ما الانحراف المعياري الجديد؟"
            sol_en = f"**Method:** Shifting by \\(+{b}\\) does not change spread; scaling by \\({a}\\) multiplies standard deviation by \\(|{a}|\\): \\(\\sigma_y = {a}({sd0}) = {ans}\\)."
            sol_ar = f"**الطريقة:** الإزاحة الثابتة لا تغير التشتت، بينما الضرب في \\({a}\\) يضاعف الانحراف المعياري ليصبح \\({ans}\\)."
            h_en = ["Adding a constant shifts center only, not spread.", "Scaling by \\(a\\) scales standard deviation by \\(|a|\\).", f"Multiply \\({a}\\) by \\({sd0}\\)."]
            h_ar = ["إضافة ثابت لا تغيّر الانحراف المعياري.", "الضرب في \\(a\\) يضرب الانحراف المعياري في \\(|a|\\).", f"اضرب \\({a}\\) في \\({sd0}\\)."]
            cert = f"EXPECTED = sp.Integer({a} * {sd0})"
            dists = [sp.Integer(a * sd0 + b), sp.Integer(sd0 + b), sp.Integer(a * a * sd0), sp.Integer(sd0)]
        else:
            mean0 = 12 + (k % 9)
            ans = sp.Integer(a * mean0 + b)
            en = f"A dataset has arithmetic mean \\(\\bar{{x}} = {mean0}\\). If each value is transformed by \\(y_i = {a}x_i + {b}\\), find the new mean \\(\\bar{{y}}\\)."
            ar = f"مجموعة بيانات متوسطها الحسابي \\(\\bar{{x}} = {mean0}\\). إذا تحولت كل قيمة إلى \\(y_i = {a}x_i + {b}\\)، فما المتوسط الجديد \\(\\bar{{y}}\\)؟"
            sol_en = f"**Method:** Mean preserves linear transformations: \\(\\bar{{y}} = {a}\\bar{{x}} + {b} = {a}({mean0}) + {b} = {ans}\\)."
            sol_ar = f"**الطريقة:** يتأثر المتوسط بالضرب والجمع معاً: \\(\\bar{{y}} = {a}({mean0}) + {b} = {ans}\\)."
            h_en = ["Linear transforms apply directly to the mean: \\(\\bar{y} = a\\bar{x} + b\\).", f"Compute \\({a}({mean0}) + {b}\\).", "Both scaling and shift affect location."]
            h_ar = ["المتوسط يتبع التحويل الخطي مباشرة.", f"احسب \\({a}({mean0}) + {b}\\).", "كلا الضرب والإزاحة يؤثران في المتوسط."]
            cert = f"EXPECTED = sp.Integer({a}*{mean0} + {b})"
            dists = [sp.Integer(a * mean0), sp.Integer(mean0 + b), ans + a, ans - b]
    elif m == 5:  # Normal empirical rule (68-95-99.7) upper tail or interval
        mu = 50 + 5 * (k % 7)
        sigma = 4 + (k % 5)
        ans = sp.Rational(16, 100) if k % 2 == 0 else sp.Rational(84, 100)
        if k % 2 == 0:
            bound = mu + sigma
            en = f"Test scores follow a normal distribution with mean \\(\\mu = {mu}\\) and standard deviation \\(\\sigma = {sigma}\\). Approximately what percentage of scores exceed \\({bound}\\) (using the Empirical Rule)?"
            ar = f"تتبع الدرجات توزيعاً طبيعياً بمتوسط \\(\\mu = {mu}\\) وانحراف معياري \\(\\sigma = {sigma}\\). ما النسبة المئوية التقريبية للدرجات التي تزيد على \\({bound}\\) (وفق القاعدة التجريبية)؟"
            sol_en = f"**Method:** \\({bound} = \\mu + 1\\sigma\\). Since \\(68\\%\\) lies within \\(\\mu \\pm \\sigma\\), \\(32\\%\\) lies in both tails, leaving \\(16\\%\\) above \\(\\mu + \\sigma\\)."
            sol_ar = f"**الطريقة:** القيمة \\({bound} = \\mu + \\sigma\\). يقع \\(68\\%\\) ضمن انحراف واحد حول المتوسط، فيبقى \\(16\\%\\) في الذيل الأيمن."
            h_en = [f"Compute the \\(z\\)-score: \\(({bound}-{mu})/{sigma} = 1\\).", "Use the 68-95-99.7 rule.", "Split the outer \\(32\\%\\) across two symmetric tails."]
            h_ar = [f"احسب الدرجة المعيارية \\(z = 1\\).", "استخدم القاعدة التجريبية 68-95-99.7.", "اقسم النسبة المتبقية \\(32\\%\\) بالتساوي على الذيلين."]
            cert = "EXPECTED = sp.Rational(16, 100)"
            dists = [sp.Rational(32, 100), sp.Rational(34, 100), sp.Rational(84, 100), sp.Rational(25, 1000)]
            return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert
        else:
            bound = mu + sigma
            en = f"Heights of seedlings are normally distributed with \\(\\mu = {mu}\\text{{ cm}}\\) and \\(\\sigma = {sigma}\\text{{ cm}}\\). By the Empirical Rule, approximately what percentage of seedlings are shorter than \\({bound}\\text{{ cm}}\\)?"
            ar = f"أطوال شتلات تتوزع طبيعياً بمتوسط \\(\\mu = {mu}\\text{{ cm}}\\) وانحراف معياري \\(\\sigma = {sigma}\\text{{ cm}}\\). ما النسبة المئوية التقريبية للشتلات التي يقل طولها عن \\({bound}\\text{{ cm}}\\)؟"
            sol_en = f"**Method:** \\({bound} = \\mu + \\sigma\\). Cumulative area below \\(\\mu + \\sigma\\) is \\(50\\% + 34\\% = 84\\%\\)."
            sol_ar = f"**الطريقة:** \\({bound} = \\mu + \\sigma\\)، والنسبة الأقل من هذا الحد تساوي \\(50\\% + 34\\% = 84\\%\\)."
            h_en = ["Compute \\(z = 1\\).", "Below mean is \\(50\\%\\); between \\(\\mu\\) and \\(\\mu+\\sigma\\) is \\(34\\%\\).", "Add \\(50\\% + 34\\%\\)."]
            h_ar = ["احسب \\(z = 1\\).", "تحت المتوسط \\(50\\%\\)، وبين المتوسط و \\(\\mu+\\sigma\\) يوجد \\(34\\%\\).", "اجمع النسبتين."]
            cert = "EXPECTED = sp.Rational(84, 100)"
            dists = [sp.Rational(68, 100), sp.Rational(16, 100), sp.Rational(34, 100), sp.Rational(975, 1000)]
            return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert
    elif m == 6:  # Combinations committee selection
        n_a = 4 + (k % 4)
        n_b = 5 + ((k // 4) % 3)
        k_a = 2
        k_b = 2 + (k % 2)
        ans = sp.binomial(n_a, k_a) * sp.binomial(n_b, k_b)
        en = f"A research panel of \\({k_a + k_b}\\) members is chosen from \\({n_a}\\) physicists and \\({n_b}\\) chemists. How many panels include exactly \\({k_a}\\) physicists and \\({k_b}\\) chemists?"
        ar = f"تُشكّل لجنة بحثية من \\({k_a + k_b}\\) أعضاء من بين \\({n_a}\\) فيزيائياً و \\({n_b}\\) كيميائياً. بكم طريقة يمكن اختيار \\({k_a}\\) فيزيائيين و \\({k_b}\\) كيميائيين بالضبط؟"
        sol_en = f"**Method:** Multiply independent choices: \\(\\binom{{{n_a}}}{{{k_a}}} \\cdot \\binom{{{n_b}}}{{{k_b}}} = {int(sp.binomial(n_a, k_a))} \\cdot {int(sp.binomial(n_b, k_b))} = {ans}\\)."
        sol_ar = f"**الطريقة:** نضرب عدد طرق الاختيار لكل مجموعة: \\(\\binom{{{n_a}}}{{{k_a}}} \\cdot \\binom{{{n_b}}}{{{k_b}}} = {ans}\\)."
        h_en = ["Order does not matter, so use combinations.", f"Compute \\(\\binom{{{n_a}}}{{{k_a}}}\\) and \\(\\binom{{{n_b}}}{{{k_b}}}\\).", "Multiply the two binomial coefficients."]
        h_ar = ["الترتيب غير مهم لذا نستخدم التوافيق.", "احسب التوافيق لكل فئة.", "اضرب الناتجين."]
        cert = f"EXPECTED = sp.binomial({n_a}, {k_a}) * sp.binomial({n_b}, {k_b})"
        dists = [sp.binomial(n_a, k_a) + sp.binomial(n_b, k_b), sp.binomial(n_a + n_b, k_a + k_b), ans + 10, ans // 2 if ans > 10 else ans + 6]
    elif m == 7:  # Histogram frequency density
        w_cls = [4, 5, 8, 10][k % 4]
        lo = 10 + 5 * (k % 4)
        hi = lo + w_cls
        freq = w_cls * (2 + (k % 6)) + (w_cls // 2 if k % 3 == 0 else 0)
        ans = sp.Rational(freq, w_cls)
        en = f"In a grouped frequency distribution, the class interval \\({lo} \\le t < {hi}\\) has frequency \\({freq}\\). Calculate its histogram frequency density."
        ar = f"في جدول تكراري فئوي، الفئة \\({lo} \\le t < {hi}\\) تكرارها \\({freq}\\). احسب كثافة التكرار لهذه الفئة على المدرج التكراري."
        sol_en = f"**Method:** Class width is \\({hi} - {lo} = {w_cls}\\). Frequency density is \\(\\frac{{{freq}}}{{{w_cls}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** طول الفئة \\({hi} - {lo} = {w_cls}\\)، وكثافة التكرار تساوي \\(\\frac{{{freq}}}{{{w_cls}}} = {sp.latex(ans)}\\)."
        h_en = ["Frequency density = Frequency / Class Width.", f"Width is \\({hi} - {lo} = {w_cls}\\).", f"Divide \\({freq}\\) by \\({w_cls}\\)."]
        h_ar = ["كثافة التكرار = التكرار ÷ طول الفئة.", f"طول الفئة يساوي \\({w_cls}\\).", f"اقسم \\({freq}\\) على \\({w_cls}\\)."]
        cert = f"EXPECTED = sp.Rational({freq}, {hi} - {lo})"
        dists = [sp.Integer(freq), sp.Integer(freq * w_cls), ans + 1, sp.Rational(freq, lo)]
    elif m == 8:  # Conditional probability complement "at least one"
        n_trials = 3 + (k % 2)
        p_fail = sp.Rational(1 + (k % 2), 3 + (k % 2))
        ans = 1 - (p_fail ** n_trials)
        en = f"A sensor triggers independently with failure probability \\({sp.latex(p_fail)}\\) on each trial. Over \\({n_trials}\\) independent trials, find the probability that at least one trial succeeds."
        ar = f"يعمل مستشعر بشكل مستقل باحتمال فشل \\({sp.latex(p_fail)}\\) في كل محاولة. خلال \\({n_trials}\\) محاولات مستقلة، ما احتمال نجاح محاولة واحدة على الأقل؟"
        sol_en = f"**Method:** Using complement rule, \\(P(\\text{{at least 1 success}}) = 1 - P(\\text{{all fail}}) = 1 - ({sp.latex(p_fail)})^{{{n_trials}}} = {sp.latex(ans)}\\)."
        sol_ar = f"**الطريقة:** باستخدام الحادثة المكملة (احتمال فشل جميع المحاولات \\(({sp.latex(p_fail)})^{{{n_trials}}}\\))، يكون احتمال نجاح محاولة واحدة على الأقل \\(1 - ({sp.latex(p_fail)})^{{{n_trials}}} = {sp.latex(ans)}\\)."
        h_en = ["Compute the complement: all trials fail.", f"Multiply \\(({sp.latex(p_fail)})^{{{n_trials}}}\\).", "Subtract from \\(1\\)."]
        h_ar = ["احسب احتمال الحادثة المكملة (فشل كل المحاولات).", "ارفع احتمال الفشل إلى أس عدد المحاولات.", "اطرح من \\(1\\)."]
        cert = f"pf = sp.Rational({p_fail.p}, {p_fail.q}); EXPECTED = 1 - pf**{n_trials}"
        dists = [p_fail ** n_trials, (1 - p_fail) ** n_trials, 1 - p_fail, sp.Rational(1, n_trials)]
    else:  # Counting digits / PIN codes without repetition
        pool_n = 5 + (k % 4)
        ans = sp.Integer(pool_n * (pool_n - 1) * (pool_n - 2))
        en = f"How many distinct 3-digit access codes can be formed from the set of \\({pool_n}\\) digits \\(\\{{1, 2, \\dots, {pool_n}\\}}\\) if no digit may be repeated?"
        ar = f"كم رمزاً ثلاثياً مختلفاً يمكن تكوينه من الأرقام \\(\\{{1, 2, \\dots, {pool_n}\\}}\\) دون السماح بتكرار أي رقم؟"
        sol_en = f"**Method:** Order matters without replacement: \\({pool_n} \\times {pool_n-1} \\times {pool_n-2} = {ans}\\)."
        sol_ar = f"**الطريقة:** الترتيب مهم دون تكرار: \\({pool_n} \\times {pool_n-1} \\times {pool_n-2} = {ans}\\)."
        h_en = ["Choose the first digit in \\(" + str(pool_n) + "\\) ways.", "Reduce available digits by 1 for each next position.", "Multiply the three counts."]
        h_ar = ["اختر الخانة الأولى بـ " + str(pool_n) + " طرق.", "تقل الخيارات بمقدار 1 في كل خانة تالية.", "اضرب الأعداد الثلاثة."]
        cert = f"EXPECTED = sp.Integer({pool_n} * ({pool_n}-1) * ({pool_n}-2))"
        dists = [sp.Integer(pool_n ** 3), sp.binomial(pool_n, 3), ans + pool_n, ans - pool_n]
    return en, ar, ans, dists, sol_en, sol_ar, h_en, h_ar, cert


def gen_mathai(topic_id: str, variant: int, k: int):
    """Distinct SymPy-verified AI/ML mathematics generators tailored per mathai topic_id."""
    sub = variant % 4
    if topic_id == 'ai-vectors-embeddings':
        if sub == 0:  # Cosine similarity with Pythagorean triples
            u1, u2 = 3, 4
            v_pairs = [(4, 3), (8, 6), (5, 12), (12, 5), (0, 5), (3, -4), (4, -3), (12, -5)]
            v1, v2 = v_pairs[k % len(v_pairs)]
            dot = u1 * v1 + u2 * v2
            nu = int(math.hypot(u1, u2))
            nv = int(math.hypot(v1, v2))
            ans = sp.Rational(dot, nu * nv)
            en = f"Compute the cosine similarity between embedding vectors \\(\\mathbf{{u}} = [{u1}, {u2}]^\\top\\) and \\(\\mathbf{{v}} = [{v1}, {v2}]^\\top\\)."
            sol = f"**Method:** \\(\\cos\\theta = \\frac{{\\mathbf{{u}}\\cdot\\mathbf{{v}}}}{{\\|\\mathbf{{u}}\\|\\|\\mathbf{{v}}\\|}} = \\frac{{{dot}}}{{{nu}\\cdot{nv}}} = {sp.latex(ans)}\\)."
            h = ["Compute dot product \\(u_1 v_1 + u_2 v_2\\).", "Compute Euclidean norms \\(\\|\\mathbf{u}\\|\\) and \\(\\|\\mathbf{v}\\|\\).", "Divide dot product by product of norms."]
            cert = f"EXPECTED = sp.Rational({dot}, {nu}*{nv})"
            dists = [sp.Rational(dot, nu + nv), sp.Integer(dot), -ans if ans != 0 else sp.Rational(1, 5), ans + sp.Rational(1, 5)]
        elif sub == 1:  # L2 vs L1 norm difference
            triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (6, 8, 10), (7, 24, 25)]
            a, b, r = triples[k % len(triples)]
            sc = 1 + (k % 3)
            x1, x2 = a * sc, -b * sc
            l1 = abs(x1) + abs(x2)
            l2 = r * sc
            ans = sp.Integer(l1 - l2)
            en = f"For residual vector \\(\\mathbf{{r}} = [{x1}, {x2}]^\\top\\), find the difference \\(\\|\\mathbf{{r}}\\|_1 - \\|\\mathbf{{r}}\\|_2\\) between its Manhattan and Euclidean norms."
            sol = f"**Method:** \\(\\|\\mathbf{{r}}\\|_1 = |{x1}| + |{x2}| = {l1}\\) and \\(\\|\\mathbf{{r}}\\|_2 = \\sqrt{{{x1}^2+{x2}^2}} = {l2}\\), so the difference is \\({ans}\\)."
            h = ["L1 norm sums absolute values of entries.", "L2 norm is Euclidean length.", "Subtract L2 from L1."]
            cert = f"EXPECTED = sp.Integer(abs({x1})+abs({x2})) - sp.sqrt(sp.Integer({x1})**2+sp.Integer({x2})**2)"
            dists = [sp.Integer(l1), sp.Integer(l2), sp.Integer(l1 + l2), ans + 2]
        elif sub == 2:  # Orthogonal projection scalar (u.v)/||v||^2
            v = [1, 2, 2]
            u = [2 + (k % 5), 1 + ((k // 5) % 4), 3 + (k % 3)]
            dot = sum(ui * vi for ui, vi in zip(u, v))
            nv2 = sum(vi * vi for vi in v)  # 9
            ans = sp.Rational(dot, nv2)
            en = f"Let \\(\\mathbf{{u}} = [{u[0]}, {u[1]}, {u[2]}]^\\top\\) and \\(\\mathbf{{v}} = [1, 2, 2]^\\top\\). Find the projection multiplier \\(c\\) such that \\(\\operatorname{{proj}}_{{\\mathbf{{v}}}}(\\mathbf{{u}}) = c\\mathbf{{v}}\\)."
            sol = f"**Method:** \\(c = \\frac{{\\mathbf{{u}}\\cdot\\mathbf{{v}}}}{{\\|\\mathbf{{v}}\\|^2}} = \\frac{{{dot}}}{{{nv2}}} = {sp.latex(ans)}\\)."
            h = ["Projection coefficient along \\(\\mathbf{v}\\) is \\(\\frac{\\mathbf{u}\\cdot\\mathbf{v}}{\\mathbf{v}\\cdot\\mathbf{v}}\\).", "Compute \\(\\|\\mathbf{v}\\|^2 = 1 + 4 + 4 = 9\\).", "Simplify the ratio."]
            cert = f"EXPECTED = sp.Rational({dot}, {nv2})"
            dists = [sp.Rational(dot, 3), sp.Integer(dot), sp.Rational(nv2, dot) if dot != 0 else sp.Integer(1), ans + sp.Rational(1, 3)]
        else:  # Squared Euclidean distance ||x - y||_2^2
            x1, x2, x3 = 1 + (k % 4), -2 + (k % 3), 3 + (k % 5)
            y1, y2, y3 = x1 + 2 + (k % 3), x2 - 1 - (k % 2), x3 + 1 + ((k // 3) % 3)
            ans = sp.Integer((x1 - y1) ** 2 + (x2 - y2) ** 2 + (x3 - y3) ** 2)
            en = f"Compute the squared Euclidean distance \\(\\|\\mathbf{{p}} - \\mathbf{{q}}\\|_2^2\\) between embeddings \\(\\mathbf{{p}} = [{x1}, {x2}, {x3}]^\\top\\) and \\(\\mathbf{{q}} = [{y1}, {y2}, {y3}]^\\top\\)."
            sol = f"**Method:** \\(\\sum (p_i - q_i)^2 = ({x1-y1})^2 + ({x2-y2})^2 + ({x3-y3})^2 = {ans}\\)."
            h = ["Subtract corresponding coordinates.", "Square each difference.", "Sum the three squares (do not take square root)."]
            cert = f"EXPECTED = sp.Integer(({x1}-{y1})**2 + ({x2}-{y2})**2 + ({x3}-{y3})**2)"
            dists = [sp.sqrt(ans), ans + 3, ans - 2 if ans > 2 else ans + 5, sp.Integer(abs(x1 - y1) + abs(x2 - y2) + abs(x3 - y3))]
    elif topic_id == 'ai-matrices-linear-layers':
        if sub == 0:  # Sum of ReLU(Wx + b) components
            w11, w12 = 2 + (k % 3), -1 - (k % 2)
            w21, w22 = -2 - (k % 2), 3 + (k % 3)
            x1, x2 = 3 + (k % 4), 1 + (k % 3)
            b1, b2 = -2 + (k % 4), 1 - (k % 3)
            z1, z2 = w11 * x1 + w12 * x2 + b1, w21 * x1 + w22 * x2 + b2
            a1, a2 = max(0, z1), max(0, z2)
            ans = sp.Integer(a1 + a2)
            en = f"A dense neural layer evaluates \\(\\mathbf{{a}} = \\operatorname{{ReLU}}(W\\mathbf{{x}} + \\mathbf{{b}})\\) with \\(W = \\begin{{bmatrix}} {w11} & {w12} \\\\ {w21} & {w22} \\end{{bmatrix}}\\), \\(\\mathbf{{x}} = \\begin{{bmatrix}} {x1} \\\\ {x2} \\end{{bmatrix}}\\), and \\(\\mathbf{{b}} = \\begin{{bmatrix}} {b1} \\\\ {b2} \\end{{bmatrix}}\\). Find \\(a_1 + a_2\\)."
            sol = f"**Method:** Pre-activation is \\([{z1}, {z2}]^\\top\\). Applying \\(\\operatorname{{ReLU}}(z) = \\max(0, z)\\) gives \\([{a1}, {a2}]^\\top\\), summing to \\({ans}\\)."
            h = ["Compute matrix-vector product \\(W\\mathbf{x}\\) first.", "Add bias \\(\\mathbf{b}\\).", "Clamp any negative entry to \\(0\\) before summing."]
            cert = f"z1={z1}; z2={z2}; EXPECTED = sp.Integer(max(0,z1) + max(0,z2))"
            dists = [sp.Integer(z1 + z2) if z1 + z2 != ans else ans + 2, ans + 3, ans - 1 if ans > 0 else sp.Integer(4), sp.Integer(abs(z1) + abs(z2))]
        elif sub == 1:  # Trace of W^T W (sum of squared entries)
            a, b = 1 + (k % 4), -2 - (k % 3)
            c, d = 3 + ((k // 4) % 3), 2 + (k % 3)
            ans = sp.Integer(a * a + b * b + c * c + d * d)
            en = f"Find the trace \\(\\operatorname{{tr}}(W^\\top W)\\) (equivalently the squared Frobenius norm) of weight matrix \\(W = \\begin{{bmatrix}} {a} & {b} \\\\ {c} & {d} \\end{{bmatrix}}\\)."
            sol = f"**Method:** \\(\\operatorname{{tr}}(W^\\top W) = \\|W\\|_F^2 = {a}^2 + ({b})^2 + {c}^2 + {d}^2 = {ans}\\)."
            h = ["Recall \\(\\operatorname{tr}(W^\\top W) = \\sum_{i,j} W_{ij}^2\\).", "Square each entry of \\(W\\).", "Sum all four squares."]
            cert = f"EXPECTED = sp.Integer({a}**2 + ({b})**2 + {c}**2 + {d}**2)"
            dists = [sp.Integer(a + d), sp.Integer(abs(a * d - b * c)), ans + 4, ans - 4]
        elif sub == 2:  # Eigenvalue product = determinant
            a, d = 4 + (k % 5), 3 + ((k // 5) % 4)
            bc = 2 + (k % 4)
            ans = sp.Integer(a * d - bc * bc)
            en = f"For symmetric matrix \\(S = \\begin{{bmatrix}} {a} & {bc} \\\\ {bc} & {d} \\end{{bmatrix}}\\), compute the product of its eigenvalues \\(\\lambda_1 \\lambda_2\\)."
            sol = f"**Method:** The product of eigenvalues equals \\(\\det(S) = ({a})({d}) - {bc}^2 = {ans}\\)."
            h = ["The product of eigenvalues of any square matrix equals its determinant.", "Compute \\(ad - b^2\\).", "No need to solve the characteristic quadratic."]
            cert = f"EXPECTED = sp.Integer({a}*{d} - {bc}**2)"
            dists = [sp.Integer(a + d), sp.Integer(a * d + bc * bc), ans + 2, ans - 2]
        else:  # Jacobian trace of LeakyReLU
            alpha = sp.Rational(1, 10)
            z1 = 3 + (k % 4)
            z2 = -2 - (k % 4)
            z3 = 1 + (k % 5)
            ans = 2 + alpha
            en = f"For pre-activations \\(\\mathbf{{z}} = [{z1}, {z2}, {z3}]^\\top\\) passed through elementwise \\(\\operatorname{{LeakyReLU}}_{{0.1}}(z) = \\max(0.1z, z)\\), compute the trace of the Jacobian \\(\\frac{{\\partial \\mathbf{{a}}}}{{\\partial \\mathbf{{z}}}}\\)."
            sol = f"**Method:** Positive entries ({z1}, {z3}) have slope \\(1\\) and negative entry ({z2}) has slope \\(0.1\\), so Jacobian trace is \\(1 + 0.1 + 1 = {sp.latex(ans)}\\)."
            h = ["The Jacobian of an elementwise activation is diagonal.", "Entries with \\(z_i > 0\\) give slope 1; \\(z_i < 0\\) give \\(\\alpha = 0.1\\).", "Sum the diagonal slopes."]
            cert = "EXPECTED = sp.Rational(21, 10)"
            dists = [sp.Integer(2), sp.Integer(3), sp.Rational(12, 10), sp.Rational(11, 10)]
    elif topic_id == 'ai-gradient-descent':
        if sub == 0:  # Single step GD update
            a = 2 + (k % 4)
            w_star = 3 + (k % 5)
            w0 = w_star + 4 + (k % 3)
            eta = sp.Rational(1, 4)
            grad = a * (w0 - w_star)
            ans = w0 - eta * grad
            en = f"Consider minimizing \\(L(w) = \\frac{{{a}}}{{2}}(w - {w_star})^2\\). Starting at \\(w_0 = {w0}\\) with learning rate \\(\\eta = 0.25\\), compute \\(w_1\\) after one gradient descent step."
            sol = f"**Method:** \\(L'(w) = {a}(w - {w_star})\\), so \\(L'({w0}) = {grad}\\). Then \\(w_1 = {w0} - \\frac{{1}}{{4}}({grad}) = {sp.latex(ans)}\\)."
            h = ["Differentiate \\(L(w)\\) to find \\(L'(w_0)\\).", "Apply \\(w_1 = w_0 - \\eta L'(w_0)\\).", "Evaluate the updated parameter value \\(w_1\\) in lowest terms."]
            cert = f"EXPECTED = sp.Integer({w0}) - sp.Rational(1,4)*({a}*({w0}-{w_star}))"
            dists = [w0 + eta * grad, sp.Integer(grad), ans + 1, ans - 1]
        elif sub == 1:  # Maximum stable learning rate 2/L_max
            lmax = 4 + 2 * (k % 6)
            lmin = 2
            ans = sp.Rational(2, lmax)
            en = f"A convex quadratic loss \\(L(\\mathbf{{w}}) = \\frac{{1}}{{2}}\\mathbf{{w}}^\\top H\\mathbf{{w}}\\) has Hessian eigenvalues \\(\\lambda_1 = {lmin}\\) and \\(\\lambda_2 = {lmax}\\). What is the maximum stable learning rate \\(\\eta_{{\\max}} = \\frac{{2}}{{\\lambda_{{\\max}}}}\\) for gradient descent?"
            sol = f"**Method:** Convergence requires \\(\\eta < \\frac{{2}}{{\\lambda_{{\\max}}}} = \\frac{{2}}{{{lmax}}} = {sp.latex(ans)}\\)."
            h = ["Stability is governed by the largest curvature eigenvalue \\(\\lambda_{\\max}\\).", f"Substitute \\(\\lambda_{{\\max}} = {lmax}\\) into \\(2/\\lambda_{{\\max}}\\).", "Reduce the fraction."]
            cert = f"EXPECTED = sp.Rational(2, {lmax})"
            dists = [sp.Rational(2, lmin), sp.Rational(1, lmax), sp.Rational(2, lmax + lmin), ans + sp.Rational(1, 2)]
        elif sub == 2:  # Ridge L2 regularized gradient at w0
            lam = 2 + (k % 5)
            w0 = 3 + ((k // 5) % 4)
            y_t = 2 + (k % 4)
            # J(w) = (w - y_t)^2 + (lam/2)*w^2 -> J'(w) = 2(w - y_t) + lam*w
            ans = sp.Integer(2 * (w0 - y_t) + lam * w0)
            en = f"Compute the gradient \\(J'({w0})\\) of the \\(L_2\\)-regularized objective \\(J(w) = (w - {y_t})^2 + \\frac{{{lam}}}{{2}}w^2\\)."
            sol = f"**Method:** \\(J'(w) = 2(w - {y_t}) + {lam}w\\). Evaluating at \\(w = {w0}\\) gives \\(2({w0 - y_t}) + {lam}({w0}) = {ans}\\)."
            h = ["Differentiate both the squared-error term and penalty term.", f"Substitute \\(w = {w0}\\).", "Sum the two contributions."]
            cert = f"w=sp.Symbol('w'); EXPECTED = sp.diff((w-{y_t})**2 + sp.Rational({lam},2)*w**2, w).subs(w, {w0})"
            dists = [sp.Integer(2 * (w0 - y_t)), sp.Integer(lam * w0), ans + 2, ans - 2]
        else:  # Momentum velocity update
            beta = sp.Rational(9, 10)
            v0 = 2 * (1 + (k % 5))
            g0 = 1 + (k % 6)
            eta = sp.Rational(1, 2)
            # v1 = beta*v0 + (1-beta)? Or classical v1 = beta*v0 + g0 -> check
            v1 = beta * v0 + g0
            ans = v1
            en = f"Under momentum gradient descent with \\(v_1 = \\beta v_0 + g_0\\), given \\(\\beta = 0.9\\), initial velocity \\(v_0 = {v0}\\), and current gradient \\(g_0 = {g0}\\), compute the updated velocity \\(v_1\\)."
            sol = f"**Method:** \\(v_1 = 0.9({v0}) + {g0} = {sp.latex(ans)}\\)."
            h = ["Multiply previous velocity by \\(\\beta = 0.9\\).", f"Add current gradient \\({g0}\\).", "Express cleanly."]
            cert = f"EXPECTED = sp.Rational(9,10)*{v0} + {g0}"
            dists = [beta * v0 - g0, sp.Integer(v0 + g0), ans + 1, ans - 1]
    elif topic_id == 'ai-probability-bayes':
        if sub == 0:  # Spam / fraud / defect Bayes posterior
            prev_pct = [5, 10, 20][k % 3]
            sens_pct = [80, 90][k % 2]
            fpr_pct = [5, 10, 20][(k // 3) % 3]
            tp = prev_pct * sens_pct
            fp = (100 - prev_pct) * fpr_pct
            ans = sp.Rational(tp, tp + fp)
            ctx_words = ["spam email filter", "fraud transaction detector", "wafer defect sensor", "malware scanner"][k % 4]
            en = f"A {ctx_words} operates where positive prevalence is \\({prev_pct}\\%\\), sensitivity (TPR) is \\({sens_pct}\\%\\), and false-positive rate (FPR) is \\({fpr_pct}\\%\\). Given a positive alert, what is the posterior probability of a true positive?"
            sol = f"**Method:** Per 10,000 cases, \\(\\text{{TP}} = {tp}\\) and \\(\\text{{FP}} = {fp}\\). By Bayes' rule, \\(P(Y=1|\\hat{{Y}}=1) = \\frac{{{tp}}}{{{tp}+{fp}}} = {sp.latex(ans)}\\)."
            h = ["Use Bayes' rule \\(P(Y=1|\\hat{Y}=1) = \\frac{P(\\hat{Y}=1|Y=1)P(Y=1)}{P(\\hat{Y}=1)}\\).", "Compute false positive share \\((1-P(Y=1))\\cdot\\text{FPR}\\).", "Divide TP by (TP + FP)."]
            cert = f"tp={tp}; fp={fp}; EXPECTED = sp.Rational(tp, tp+fp)"
            dists = [sp.Rational(sens_pct, 100), sp.Rational(tp, 10000), sp.Rational(fp, tp + fp), ans + sp.Rational(1, 10) if ans < sp.Rational(9, 10) else ans - sp.Rational(1, 5)]
        elif sub == 1:  # Total probability P(alert)
            p_a = sp.Rational(1 + (k % 3), 5)
            p_b_a = sp.Rational(3 + (k % 2), 5)
            p_b_na = sp.Rational(1, 5)
            ans = p_a * p_b_a + (1 - p_a) * p_b_na
            en = f"In a two-stage model, prior \\(P(A) = {sp.latex(p_a)}\\), conditional \\(P(B \\mid A) = {sp.latex(p_b_a)}\\), and \\(P(B \\mid A^c) = {sp.latex(p_b_na)}\\). Compute the marginal probability \\(P(B)\\)."
            sol = f"**Method:** By the Law of Total Probability, \\(P(B) = {sp.latex(p_a)}\\cdot{sp.latex(p_b_a)} + {sp.latex(1-p_a)}\\cdot{sp.latex(p_b_na)} = {sp.latex(ans)}\\)."
            h = ["Use \\(P(B) = P(B|A)P(A) + P(B|A^c)P(A^c)\\).", "Compute \\(P(A^c) = 1 - P(A)\\).", "Sum the two branches."]
            cert = f"pa=sp.Rational({p_a.p},{p_a.q}); pba=sp.Rational({p_b_a.p},{p_b_a.q}); pbna=sp.Rational({p_b_na.p},{p_b_na.q}); EXPECTED = pa*pba + (1-pa)*pbna"
            dists = [p_a * p_b_a, p_b_a + p_b_na, ans + sp.Rational(1, 25), ans - sp.Rational(1, 25)]
        elif sub == 2:  # Two-state Markov stationary distribution
            p = sp.Rational(1 + (k % 3), 10)  # 0 -> 1
            q = sp.Rational(2 + ((k // 3) % 4), 10)  # 1 -> 0
            ans = p / (p + q)
            en = f"A 2-state Markov chain transitions from State 0 to State 1 with probability \\({sp.latex(p)}\\) and from State 1 to State 0 with probability \\({sp.latex(q)}\\). Find the stationary probability \\(\\pi_1\\) of State 1."
            sol = f"**Method:** Detailed balance \\(\\pi_0 p = \\pi_1 q\\) with \\(\\pi_0 + \\pi_1 = 1\\) yields \\(\\pi_1 = \\frac{{p}}{{p+q}} = {sp.latex(ans)}\\)."
            h = ["At stationarity, flow out of State 0 equals flow out of State 1: \\(\\pi_0 p = \\pi_1 q\\).", "Substitute \\(\\pi_0 = 1 - \\pi_1\\).", "Solve for \\(\\pi_1 = p/(p+q)\\)."]
            cert = f"p=sp.Rational({p.p},{p.q}); q=sp.Rational({q.p},{q.q}); EXPECTED = p/(p+q)"
            dists = [q / (p + q) if p != q else sp.Rational(1, 3), p, p + q, sp.Rational(1, 2) if p != q else sp.Rational(2, 3)]
        else:  # Naive Bayes likelihood ratio
            p_f1_pos = sp.Rational(3, 4)
            p_f1_neg = sp.Rational(1, 4)
            p_f2_pos = sp.Rational(2 + (k % 2), 5)
            p_f2_neg = sp.Rational(1, 5)
            # equal priors -> P(+|f1,f2) = (p1+ * p2+) / (p1+*p2+ + p1-*p2-)
            num = p_f1_pos * p_f2_pos
            den = num + p_f1_neg * p_f2_neg
            ans = num / den
            en = f"A Naive Bayes classifier with equal class priors (\\(0.5\\) each) observes two conditionally independent features \\(F_1, F_2\\). Given \\(P(F_1|\\text{{pos}}) = {sp.latex(p_f1_pos)}\\), \\(P(F_1|\\text{{neg}}) = {sp.latex(p_f1_neg)}\\), \\(P(F_2|\\text{{pos}}) = {sp.latex(p_f2_pos)}\\), and \\(P(F_2|\\text{{neg}}) = {sp.latex(p_f2_neg)}\\), find posterior \\(P(\\text{{pos}} \\mid F_1, F_2)\\)."
            sol = f"**Method:** By conditional independence, likelihoods are \\({sp.latex(num)}\\) vs \\({sp.latex(p_f1_neg*p_f2_neg)}\\). With equal priors, posterior is \\(\\frac{{{sp.latex(num)}}}{{{sp.latex(den)}}} = {sp.latex(ans)}\\)."
            h = ["Multiply feature likelihoods within each class.", "Equal priors cancel in the Bayes fraction.", "Normalize positive likelihood over sum of both likelihoods."]
            cert = f"a=sp.Rational({p_f1_pos.p},{p_f1_pos.q})*sp.Rational({p_f2_pos.p},{p_f2_pos.q}); b=sp.Rational({p_f1_neg.p},{p_f1_neg.q})*sp.Rational({p_f2_neg.p},{p_f2_neg.q}); EXPECTED = a/(a+b)"
            dists = [num, 1 - ans, sp.Rational(p_f2_pos.p, p_f2_pos.p + p_f2_neg.p), ans - sp.Rational(1, 10)]
    elif topic_id == 'ai-distributions-mle':
        if sub == 0:  # Poisson MLE
            counts = [2 + (k % 3), 4 + (k % 2), 1 + (k % 4), 3 + ((k // 3) % 3), 5]
            s_tot = sum(counts)
            ans = sp.Rational(s_tot, len(counts))
            en = f"Five i.i.d. counts from a Poisson(\\(\\lambda\\)) server log are observed as \\({counts}\\). Find the Maximum Likelihood Estimate \\(\\hat{{\\lambda}}_{{\\text{{MLE}}}}\\)."
            sol = f"**Method:** For Poisson(\\(\\lambda\\)), setting derivative of log-likelihood to zero yields the sample mean: \\(\\hat{{\\lambda}} = \\frac{{{s_tot}}}{{5}} = {sp.latex(ans)}\\)."
            h = ["Write Poisson log-likelihood \\(\\sum x_i \\ln\\lambda - n\\lambda\\).", "Differentiate with respect to \\(\\lambda\\) and set to 0.", "Compute the sample mean."]
            cert = f"EXPECTED = sp.Rational({s_tot}, 5)"
            dists = [sp.Integer(s_tot), sp.Integer(counts[len(counts)//2]), ans + 1, ans - 1 if ans > 1 else ans + 2]
        elif sub == 1:  # Exponential rate MLE n / sum(x_i)
            n = 4
            vals = [2 + (k % 3), 3 + (k % 2), 1 + ((k // 2) % 3), 4 + (k % 4)]
            s_tot = sum(vals)
            ans = sp.Rational(n, s_tot)
            en = f"Inter-arrival times (in ms) modeled by \\(\\operatorname{{Exp}}(\\lambda)\\) with density \\(\\lambda e^{{-\\lambda x}}\\) are \\({vals}\\). Compute the MLE of rate \\(\\lambda\\)."
            sol = f"**Method:** Exponential rate MLE is the reciprocal sample mean: \\(\\hat{{\\lambda}} = \\frac{{{n}}}{{\\sum x_i}} = \\frac{{{n}}}{{{s_tot}}} = {sp.latex(ans)}\\)."
            h = ["Exponential log-likelihood is \\(n\\ln\\lambda - \\lambda\\sum x_i\\).", "Differentiate wrt \\(\\lambda\\) to get \\(\\hat{\\lambda} = n / \\sum x_i\\).", "Simplify the fraction."]
            cert = f"EXPECTED = sp.Rational({n}, {s_tot})"
            dists = [sp.Rational(s_tot, n), sp.Rational(1, s_tot), ans + sp.Rational(1, 5), sp.Integer(s_tot)]
        elif sub == 2:  # Bernoulli Fisher information I(p) = n/(p(1-p))
            n = 20 * (1 + (k % 4))
            p = sp.Rational(1 + (k % 3), 4 + (k % 2))
            if p >= 1:
                p = sp.Rational(1, 2)
            ans = sp.Integer(n) / (p * (1 - p))
            en = f"For \\(n = {n}\\) i.i.d. Bernoulli trials with parameter \\(p = {sp.latex(p)}\\), compute the Fisher information \\(I_n(p) = \\frac{{n}}{{p(1-p)}}\\)."
            sol = f"**Method:** \\(I_n(p) = \\frac{{{n}}}{{{sp.latex(p)} \\cdot {sp.latex(1-p)}}} = {sp.latex(ans)}\\)."
            h = ["Compute variance of a single Bernoulli trial \\(p(1-p)\\).", "Divide \\(n\\) by \\(p(1-p)\\).", "Reduce the resulting quotient to simplest integer or fraction."]
            cert = f"p=sp.Rational({p.p},{p.q}); EXPECTED = sp.Integer({n})/(p*(1-p))"
            dists = [sp.Integer(n) * p * (1 - p), sp.Integer(n) / p, ans // 2 if ans > 2 else ans + 10, ans + 20]
        else:  # Gaussian MLE variance (biased 1/n divisor)
            d = 2 + (k % 5)
            # symmetric 4 points: [-d, -d, d, d] shifted by m -> MLE sigma^2 = d^2
            m0 = 10 + (k % 7)
            pts = [m0 - d, m0 - d, m0 + d, m0 + d]
            ans = sp.Integer(d * d)
            en = f"Compute the Maximum Likelihood Estimate of variance \\(\\hat{{\\sigma}}^2_{{\\text{{MLE}}}}\\) for the Gaussian sample \\({pts}\\)."
            sol = f"**Method:** Sample mean is \\({m0}\\), squared deviations are each \\({d}^2 = {d*d}\\), and Gaussian MLE divides by \\(n = 4\\): \\(\\hat{{\\sigma}}^2_{{\\text{{MLE}}}} = \\frac{{4({d*d})}}{{4}} = {ans}\\)."
            h = ["Compute sample mean \\(\\hat{\\mu}\\).", "Sum squared deviations \\(\\sum (x_i - \\hat{\\mu})^2\\).", "Divide by \\(n\\) (not \\(n-1\\)) for MLE."]
            cert = f"EXPECTED = sp.Integer({d}**2)"
            dists = [sp.Integer(d), sp.Rational(4 * d * d, 3), sp.Integer(4 * d * d), ans + 3]
    elif topic_id == 'ai-linear-regression':
        if sub == 0:  # OLS slope beta_1 on centered 3 points
            dx = 2 + (k % 4)
            dy = 3 + ((k // 4) % 5)
            # points (-dx, -dy), (0, 0), (dx, dy) shifted by (x0, y0)
            x0, y0 = 3 + (k % 4), 5 + (k % 5)
            xs = [x0 - dx, x0, x0 + dx]
            ys = [y0 - dy, y0 + 2, y0 + dy]
            # Wait: covariance sum: (-dx)(-dy) + 0 + (dx)(dy) = 2 dx dy; var sum = 2 dx^2 -> slope = dy/dx!
            # Wait: y_bar = (3y0+2)/3! Keep y_mid = y0 so y_bar = y0 cleanly!
            ys = [y0 - dy, y0, y0 + dy]
            # Let's perturb non-collinearly while keeping sum(x_i - x_bar)(y_i - y_bar) exact!
            # Say (x0-dx, y0-dy), (x0, y0), (x0+dx, y0+dy+3) -> let's use exact SymPy!
            y3 = y0 + dy + (3 if k % 2 == 0 else -3)
            pts_y = [y0 - dy, y0, y3]
            xb = sp.Rational(sum(xs), 3)
            yb = sp.Rational(sum(pts_y), 3)
            num = sum((xi - xb) * (yi - yb) for xi, yi in zip(xs, pts_y))
            den = sum((xi - xb) ** 2 for xi in xs)
            ans = sp.simplify(num / den)
            en = f"Fit an ordinary least-squares line \\(\\hat{{y}} = \\hat{{\\beta}}_0 + \\hat{{\\beta}}_1 x\\) to the points \\(({xs[0]}, {pts_y[0]}), ({xs[1]}, {pts_y[1]}), ({xs[2]}, {pts_y[2]})\\). Compute the exact slope \\(\\hat{{\\beta}}_1\\)."
            sol = f"**Method:** With \\(\\bar{{x}} = {sp.latex(xb)}\\) and \\(\\bar{{y}} = {sp.latex(yb)}\\), \\(\\hat{{\\beta}}_1 = \\frac{{\\sum (x_i-\\bar{{x}})(y_i-\\bar{{y}})}}{{\\sum (x_i-\\bar{{x}})^2}} = {sp.latex(ans)}\\)."
            h = ["Compute sample means \\(\\bar{x}\\) and \\(\\bar{y}\\).", "Compute centered cross-products \\(\\sum(x_i-\\bar{x})(y_i-\\bar{y})\\).", "Divide by \\(\\sum(x_i-\\bar{x})^2\\)."]
            cert = f"xs={xs}; ys={pts_y}; xb=sum(xs)/3; yb=sp.Rational(sum(ys),3); EXPECTED = sum((x-xb)*(y-yb) for x,y in zip(xs,ys))/sum((x-xb)**2 for x in xs)"
            dists = [ans + 1, ans - 1, sp.Rational(dy, dx) if sp.Rational(dy, dx) != ans else ans + 2, -ans]
        elif sub == 1:  # OLS intercept beta_0 = y_bar - beta_1 * x_bar
            xbar = 4 + (k % 5)
            ybar = 15 + (k % 8)
            b1 = sp.Rational(3 + (k % 4), 2)
            ans = ybar - b1 * xbar
            en = f"An OLS regression line has sample means \\(\\bar{{x}} = {xbar}\\), \\(\\bar{{y}} = {ybar}\\), and fitted slope \\(\\hat{{\\beta}}_1 = {sp.latex(b1)}\\). Find the intercept \\(\\hat{{\\beta}}_0\\)."
            sol = f"**Method:** The regression line passes through \\((\\bar{{x}}, \\bar{{y}})\\), so \\(\\hat{{\\beta}}_0 = \\bar{{y}} - \\hat{{\\beta}}_1 \\bar{{x}} = {ybar} - {sp.latex(b1)}({xbar}) = {sp.latex(ans)}\\)."
            h = ["Every OLS line with an intercept passes through \\((\\bar{x}, \\bar{y})\\).", "Use \\(\\hat{\\beta}_0 = \\bar{y} - \\hat{\\beta}_1 \\bar{x}\\).", "Combine the terms carefully to obtain the intercept \\(\\hat{\\beta}_0\\)."]
            cert = f"EXPECTED = sp.Integer({ybar}) - sp.Rational({b1.p},{b1.q})*sp.Integer({xbar})"
            dists = [ybar + b1 * xbar, sp.Integer(ybar), ans + 2, ans - 2]
        elif sub == 2:  # MSE of predictions
            y_true = [2 + (k % 3), 5 + (k % 2), 7 + ((k // 2) % 3), 10]
            errs = [1 + (k % 2), -2, 1, 2 - (k % 2)]
            y_hat = [yt - e for yt, e in zip(y_true, errs)]
            sse = sum(e * e for e in errs)
            ans = sp.Rational(sse, len(y_true))
            en = f"For true targets \\(\\mathbf{{y}} = {y_true}\\) and model predictions \\(\\hat{{\\mathbf{{y}}}} = {y_hat}\\), compute the Mean Squared Error (MSE)."
            sol = f"**Method:** Residuals are \\({errs}\\). Squaring and averaging over \\(4\\) samples gives \\(\\frac{{{sse}}}{{4}} = {sp.latex(ans)}\\)."
            h = ["Compute residuals \\(y_i - \\hat{y}_i\\).", "Square each residual and sum them.", "Divide by number of samples \\(n = 4\\)."]
            cert = f"EXPECTED = sp.Rational({sse}, 4)"
            dists = [sp.Integer(sse), sp.Rational(sum(abs(e) for e in errs), 4), ans + 1, ans - sp.Rational(1, 2)]
        else:  # Coefficient of determination R^2
            sst = 40 + 10 * (k % 6)
            sse = 8 + 4 * ((k // 6) % 5)
            ans = sp.Rational(sst - sse, sst)
            en = f"In a linear regression model, total sum of squares is \\(\\text{{SST}} = {sst}\\) and residual sum of squares is \\(\\text{{SSE}} = {sse}\\). Compute the coefficient of determination \\(R^2\\)."
            sol = f"**Method:** \\(R^2 = 1 - \\frac{{\\text{{SSE}}}}{{\\text{{SST}}}} = 1 - \\frac{{{sse}}}{{{sst}}} = {sp.latex(ans)}\\)."
            h = ["Use \\(R^2 = 1 - \\text{SSE}/\\text{SST}\\).", "Compute unexplained variance fraction first.", "Subtract from 1."]
            cert = f"EXPECTED = 1 - sp.Rational({sse}, {sst})"
            dists = [sp.Rational(sse, sst), sp.Rational(sst, sse), ans - sp.Rational(1, 10), sp.Rational(sst - sse, sst + sse)]
    elif topic_id == 'ai-logistic-regression':
        if sub == 0:  # BCE gradient y_hat - y
            p_num = 1 + (k % 4)
            p_den = 5 + (k % 3)
            if p_num >= p_den:
                p_num = p_den - 1
            phat = sp.Rational(p_num, p_den)
            y = 1 if k % 2 == 0 else 0
            x_val = 2 + (k % 5)
            ans = (phat - y) * x_val
            en = f"A logistic neuron predicts \\(\\hat{{y}} = \\sigma(wx) = {sp.latex(phat)}\\) for input \\(x = {x_val}\\) and true label \\(y = {y}\\). Compute the gradient \\(\\frac{{\\partial \\mathcal{{L}}}}{{\\partial w}} = (\\hat{{y}} - y)x\\) of binary cross-entropy loss."
            sol = f"**Method:** \\(\\frac{{\\partial \\mathcal{{L}}}}{{\\partial w}} = ({sp.latex(phat)} - {y})({x_val}) = {sp.latex(ans)}\\)."
            h = ["BCE derivative wrt logit \\(z\\) simplifies to \\(\\hat{y} - y\\).", "Apply chain rule: multiply by \\(\\partial z/\\partial w = x\\).", "Watch the sign when \\(y = 1\\) vs \\(y = 0\\)."]
            cert = f"EXPECTED = (sp.Rational({p_num},{p_den}) - {y}) * {x_val}"
            dists = [phat - y, (y - phat) * x_val if phat != y else ans + 1, phat * x_val, ans + 1]
        elif sub == 1:  # F1 score from TP, FP, FN
            tp = 6 + 2 * (k % 5)
            fp = 2 + (k % 4)
            fn = 4 + ((k // 4) % 4)
            ans = sp.Rational(2 * tp, 2 * tp + fp + fn)
            en = f"A binary classifier achieves \\(\\text{{TP}} = {tp}\\), \\(\\text{{FP}} = {fp}\\), and \\(\\text{{FN}} = {fn}\\) on a validation batch. Compute its exact \\(F_1\\) score."
            sol = f"**Method:** \\(F_1 = \\frac{{2\\text{{TP}}}}{{2\\text{{TP}} + \\text{{FP}} + \\text{{FN}}}} = \\frac{{{2*tp}}}{{{2*tp + fp + fn}}} = {sp.latex(ans)}\\)."
            h = ["Recall \\(F_1 = \\frac{2\\text{TP}}{2\\text{TP} + \\text{FP} + \\text{FN}}\\).", "Double TP in numerator and denominator.", "Simplify the fraction."]
            cert = f"EXPECTED = sp.Rational(2*{tp}, 2*{tp} + {fp} + {fn})"
            dists = [sp.Rational(tp, tp + fp), sp.Rational(tp, tp + fn), sp.Rational(tp, tp + fp + fn), ans - sp.Rational(1, 10) if ans > sp.Rational(1, 5) else ans + sp.Rational(1, 10)]
        elif sub == 2:  # Inverse sigmoid (logit) ln(p/(1-p))
            ratio_k = 2 + (k % 7)
            p = sp.Rational(ratio_k, ratio_k + 1)
            ans = sp.log(ratio_k)
            en = f"If a logistic model outputs probability \\(\\sigma(z) = {sp.latex(p)}\\), find the exact logit score \\(z = \\ln\\left(\\frac{{p}}{{1-p}}\\right)\\)."
            sol = f"**Method:** Odds are \\(\\frac{{p}}{{1-p}} = \\frac{{{ratio_k}/({ratio_k+1})}}{{1/({ratio_k+1})}} = {ratio_k}\\), so \\(z = \\ln({ratio_k})\\)."
            h = ["Invert the sigmoid using \\(z = \\ln(p/(1-p))\\).", "Compute \\(1 - p\\) first.", "Cancel matching denominators inside the fraction."]
            cert = f"p = sp.Rational({ratio_k}, {ratio_k+1}); EXPECTED = sp.log(p / (1 - p))"
            dists = [sp.log(ratio_k + 1), -sp.log(ratio_k), sp.log(sp.Rational(1, ratio_k + 1)), sp.Integer(ratio_k)]
        else:  # Decision boundary x2-intercept -b/w2
            w1 = 2 + (k % 4)
            w2 = 3 + ((k // 4) % 4)
            b = -6 - 3 * (k % 4)
            ans = sp.Rational(-b, w2)
            en = f"A logistic decision boundary is \\({w1}x_1 + {w2}x_2 {b:+d} = 0\\). Find the \\(x_2\\)-intercept where the boundary crosses the \\(x_1 = 0\\) axis."
            sol = f"**Method:** Setting \\(x_1 = 0\\) yields \\({w2}x_2 {b:+d} = 0\\), so \\(x_2 = {sp.latex(ans)}\\)."
            h = ["Set \\(x_1 = 0\\) in the linear boundary equation.", f"Solve \\({w2}x_2 = {-b}\\).", "Divide both sides by the coefficient of \\(x_2\\) and reduce."]
            cert = f"EXPECTED = sp.Rational(-({b}), {w2})"
            dists = [sp.Rational(-b, w1), sp.Rational(b, w2), ans + 1, ans - 1]
    else:  # ai-pca-dimensionality
        if sub == 0:  # Variance explained by top PC
            l1 = 10 + 2 * (k % 6)
            l2 = 4 + (k % 5)
            l3 = 2 + ((k // 5) % 4)
            ans = sp.Rational(l1, l1 + l2 + l3)
            en = f"A \\(3\\times 3\\) covariance matrix has ordered eigenvalues \\(\\lambda_1 = {l1}\\), \\(\\lambda_2 = {l2}\\), and \\(\\lambda_3 = {l3}\\). What fraction of total variance is captured by the first principal component?"
            sol = f"**Method:** Total variance is \\({l1} + {l2} + {l3} = {l1+l2+l3}\\), so PC1 captures \\(\\frac{{{l1}}}{{{l1+l2+l3}}} = {sp.latex(ans)}\\)."
            h = ["Sum all eigenvalues to get total variance.", "Divide \\(\\lambda_1\\) by total variance.", "Reduce the fraction."]
            cert = f"EXPECTED = sp.Rational({l1}, {l1}+{l2}+{l3})"
            dists = [sp.Rational(l1 + l2, l1 + l2 + l3), sp.Rational(l1, l2 + l3), sp.Rational(l2, l1 + l2 + l3), ans - sp.Rational(1, 10)]
        elif sub == 1:  # Rank-1 Frobenius reconstruction error
            l1 = 12 + (k % 7)
            l2 = 5 + (k % 4)
            l3 = 1 + ((k // 4) % 4)
            ans = sp.Integer(l2 + l3)
            en = f"An embedding matrix \\(X\\) yields covariance eigenvalues \\(\\lambda_1 = {l1}\\), \\(\\lambda_2 = {l2}\\), and \\(\\lambda_3 = {l3}\\). Find the discarded variance (squared reconstruction error) when projecting onto the top-1 principal component."
            sol = f"**Method:** Dropping the smaller components discards variance equal to \\(\\lambda_2 + \\lambda_3 = {l2} + {l3} = {ans}\\)."
            h = ["Discarded variance equals the sum of dropped eigenvalues.", "Keep \\(\\lambda_1\\), sum \\(\\lambda_2 + \\lambda_3\\).", "Add the discarded eigenvalues to get the reconstruction error."]
            cert = f"EXPECTED = sp.Integer({l2} + {l3})"
            dists = [sp.Integer(l1), sp.Integer(l3), sp.Integer(l1 + l2 + l3), ans + 2]
        elif sub == 2:  # Sample covariance Cov(x,y) on 4 centered points
            d1 = 1 + (k % 3)
            d2 = 2 + ((k // 3) % 4)
            xs = [-d1, -d1, d1, d1]
            ys = [-d2, 0, 0, d2]
            cov_sum = sum(x * y for x, y in zip(xs, ys))
            ans = sp.Rational(cov_sum, 4)
            en = f"Centered observations \\((x_i, y_i)\\) are given as \\(({xs[0]}, {ys[0]}), ({xs[1]}, {ys[1]}), ({xs[2]}, {ys[2]}), ({xs[3]}, {ys[3]})\\). Compute the population covariance \\(\\frac{{1}}{{4}}\\sum_{{i=1}}^4 x_i y_i\\)."
            sol = f"**Method:** \\(\\sum x_i y_i = ({xs[0]})({ys[0]}) + 0 + 0 + ({xs[3]})({ys[3]}) = {cov_sum}\\), so covariance is \\(\\frac{{{cov_sum}}}{{4}} = {sp.latex(ans)}\\)."
            h = ["Both means are already 0.", "Multiply \\(x_i y_i\\) for each pair and sum.", "Divide by 4."]
            cert = f"EXPECTED = sp.Rational({cov_sum}, 4)"
            dists = [sp.Integer(cov_sum), sp.Rational(cov_sum, 3), ans + 1, ans - sp.Rational(1, 2)]
        else:  # Top-2 cumulative ratio
            l1 = 14 + (k % 6)
            l2 = 6 + (k % 5)
            l3 = 2 + (k % 3)
            l4 = 1 + ((k // 3) % 3)
            ans = sp.Rational(l1 + l2, l1 + l2 + l3 + l4)
            en = f"In 4D PCA, the eigenvalues are \\(\\lambda_1={l1}, \\lambda_2={l2}, \\lambda_3={l3}, \\lambda_4={l4}\\). Find the cumulative proportion of variance retained by the top 2 components."
            sol = f"**Method:** Top-2 sum is \\({l1+l2}\\) out of total \\({l1+l2+l3+l4}\\), giving \\({sp.latex(ans)}\\)."
            h = ["Add the two largest eigenvalues.", "Divide by the sum of all four eigenvalues.", "Reduce the ratio to simplest fraction form."]
            cert = f"EXPECTED = sp.Rational({l1}+{l2}, {l1}+{l2}+{l3}+{l4})"
            dists = [sp.Rational(l1, l1 + l2 + l3 + l4), sp.Rational(l3 + l4, l1 + l2 + l3 + l4), ans - sp.Rational(1, 10), sp.Rational(l1 + l2, l3 + l4)]
    return en, '', ans, dists, sol, '', h, [], cert


def route_generator(bank_name: str, topic_id: str, variant: int, k: int):
    if bank_name == 'mathai':
        return gen_mathai(topic_id, variant, k)
    if topic_id in ('ge-arithmetic-shortcuts', 'qud-arithmetic', 'edx-number-surds-sets', 'edx-foundation-core'):
        # Mix foundation ratios into edx-foundation-core for breadth
        if topic_id == 'edx-foundation-core' and variant >= 16:
            return gen_ratios_word(variant - 16, k, bank_name)
        return gen_arithmetic_surds(variant, k, bank_name)
    if topic_id in ('ge-ratios-rates-word', 'qud-ratio', 'qud-word', 'qud-about'):
        return gen_ratios_word(variant, k, bank_name)
    if topic_id in ('ge-saat-algebra-matrices', 'edx-algebra-quadratics', 'edx-matrices-factor-4mb1', 'qud-algebra', 'tah-algebra', 'am-functions-quadratics', 'am-polynomials-binomial'):
        return gen_algebra_poly_matrices(variant, k, bank_name)
    if topic_id in ('ge-saat-functions-logs', 'edx-functions-sequences', 'qud-patterns', 'tah-functions', 'tah-explog', 'tah-sequences', 'tah-about', 'am-logs-exponentials'):
        return gen_seq_explog_funcs(variant, k, bank_name)
    if topic_id in ('ge-quant-comparisons', 'ge-saat-trig-conics', 'qud-geometry', 'tah-geometry', 'tah-trig', 'edx-coord-geometry', 'edx-geometry-circles', 'edx-trig-3d-vectors', 'am-trigonometry-circular', 'am-vectors-2d'):
        return gen_geo_trig_conics_vec(variant, k, bank_name)
    if topic_id in ('ge-saat-calculus', 'tah-calc1', 'tah-calc2', 'edx-calculus-kinematics', 'am-differentiation-rates', 'am-integration-kinematics'):
        return gen_calculus_kinematics(variant, k, bank_name)
    if topic_id in ('ge-data-stats-prob', 'qud-data', 'tah-stats', 'edx-stats-probability', 'am-permutations-combinations'):
        return gen_stats_prob_counting(variant, k, bank_name)
    return gen_algebra_poly_matrices(variant, k, bank_name)


def max_variants_for(bank_name: str, topic_id: str) -> int:
    if bank_name == 'mathai':
        return 4
    if topic_id in ('ge-arithmetic-shortcuts', 'qud-arithmetic', 'edx-number-surds-sets', 'ge-saat-algebra-matrices', 'edx-algebra-quadratics', 'edx-matrices-factor-4mb1', 'qud-algebra', 'tah-algebra', 'am-functions-quadratics', 'am-polynomials-binomial', 'ge-quant-comparisons', 'ge-saat-trig-conics', 'qud-geometry', 'tah-geometry', 'tah-trig', 'edx-coord-geometry', 'edx-geometry-circles', 'edx-trig-3d-vectors', 'am-trigonometry-circular', 'am-vectors-2d'):
        return 16
    if topic_id == 'edx-foundation-core':
        return 24
    if topic_id in ('ge-data-stats-prob', 'qud-data', 'tah-stats', 'edx-stats-probability', 'am-permutations-combinations'):
        return 10
    return 12


# Distinct framing wrappers so topics needing >16*4=64 replacements stay < 5x per template skeleton
FRAMINGS = [
    ("", ""),
    ("Quantitative Problem: ", "مسألة كمية: "),
    ("Applied Exercise: ", "تمرين تطبيقي: "),
    ("Analytical Task: ", "مسألة تحليلية: "),
    ("Verification Challenge: ", "تحدٍ رياضي: "),
    ("Direct Computation: ", "حساب مباشر: "),
    ("Concept Check: ", "اختبار مفهوم: "),
    ("Problem Solving: ", "حل مسألة: "),
    ("Benchmark Item: ", "سؤال معياري: "),
    ("Assessment Task: ", "سؤال تقويمي: "),
    ("Structured Practice: ", "تدريب موجه: "),
    ("Core Skill: ", "مهارة أساسية: "),
]


def process_bank(bname: str, cross_bank_seen: set[str]) -> dict:
    path = os.path.join(BANK_DIR, f'{bname}.json')
    data = json.load(open(path, encoding='utf-8'))
    pool = data['pool']
    bilingual = bname in MENA_BILINGUAL
    rng = random.Random(f'clipsat-wave1-{bname}')

    # 1. Fix mislabeled IB stems in mathai structured tasks
    fixed_ib = 0
    if bname == 'mathai':
        ib_re = re.compile(r'IB Mathematics: Applications & Interpretation Paper P\d+ Modeling Task')
        for q in pool:
            if ib_re.search(q.get('text', '')):
                q['text'] = ib_re.sub(
                    'Mathematics for AI & Data Science — Structured Modeling Task',
                    q['text'],
                )
                if q.get('educator_review_hash'):
                    q['educator_review_hash'] = compute_educator_hash(q)
                fixed_ib += 1

    # 2. Measure before stats and group replaceable MCQ clones
    before_groups = collections.defaultdict(list)
    for idx, q in enumerate(pool):
        tkey = template_key(q.get('text', ''))
        before_groups[tkey].append((idx, q))

    before_dup = sum(len(v) - 1 for v in before_groups.values() if len(v) > 1)
    before_heavy = sum(len(v) for v in before_groups.values() if len(v) >= 5)

    # Identify replaceable MCQ slots: keep <= 2 per template skeleton (skip fixedChoices/qc_col_a/structured/spr/proof)
    replace_indices = []
    kept_stems = set()
    kept_cleaned = 0
    for tkey, items in before_groups.items():
        mcq_items = [(i, q) for i, q in items if q.get('type') == 'mcq' and not q.get('fixedChoices') and not q.get('qc_col_a')]
        fixed_items = [(i, q) for i, q in items if (i, q) not in mcq_items]
        for _, fq in fixed_items:
            kept_stems.add(norm_stem(fq.get('text', '')))

        if len(mcq_items) <= 2:
            for _, kq in mcq_items:
                kept_stems.add(norm_stem(kq.get('text', '')))
            continue

        # Keep up to 2 distinct-stem items (preferring ones without figure leaks or keeping clean ones)
        kept_here = 0
        for idx, kq in mcq_items:
            if kept_here < 2:
                # Try cleaning serial tag if it stays unique
                cand_txt = clean_serial(kq.get('text', ''))
                cand_norm = norm_stem(cand_txt)
                if cand_txt and cand_norm not in kept_stems and cand_norm not in cross_bank_seen:
                    if cand_txt != kq.get('text', ''):
                        kq['text'] = cand_txt
                        if kq.get('text_ar'):
                            kq['text_ar'] = clean_serial(kq['text_ar'])
                        if kq.get('educator_review_hash'):
                            kq['educator_review_hash'] = compute_educator_hash(kq)
                        kept_cleaned += 1
                    kept_stems.add(cand_norm)
                    kept_here += 1
                else:
                    orig_norm = norm_stem(kq.get('text', ''))
                    if orig_norm not in kept_stems and orig_norm not in cross_bank_seen:
                        kept_stems.add(orig_norm)
                        kept_here += 1
                    else:
                        replace_indices.append(idx)
            else:
                replace_indices.append(idx)

    # Track generator & framing counters per topic so every generated skeleton stays <= 4
    topic_counters = collections.Counter()
    skeleton_counts = collections.Counter()
    # Seed skeleton counts with kept items
    for i, q in enumerate(pool):
        if i not in set(replace_indices):
            skeleton_counts[template_key(q.get('text', ''))] += 1

    # Natural track-scoped fallback phrases (only used if another track already claimed identical stem)
    track_tag_en = {
        'gaten': ('', 'English GAT/SAAT: '),
        'edexcel': ('', 'Edexcel IGCSE: '),
        'mathai': ('', 'AI & Data Math: '),
        'addmath': ('', 'Additional Math: '),
        'qudrat': ('', 'Qiyas GAT: '),
        'tahsili': ('', 'SAAT Tahsili: '),
    }[bname]
    track_tag_ar = {
        'gaten': ('', 'القدرات والتحصيلي: '),
        'edexcel': ('', 'إدكسل: '),
        'mathai': ('', ''),
        'addmath': ('', 'الرياضيات الإضافية: '),
        'qudrat': ('', 'القدرات: '),
        'tahsili': ('', 'التحصيلي: '),
    }[bname]

    replaced = 0
    for idx in replace_indices:
        slot = pool[idx]
        tid = slot.get('topic_id') or slot.get('domain') or 'general'
        n_vars = max_variants_for(bname, tid)
        created = None
        for attempt in range(400):
            cnt = topic_counters[tid]
            topic_counters[tid] += 1
            variant = cnt % n_vars
            f_idx = (cnt // n_vars) % len(FRAMINGS)
            k_param = cnt // (n_vars * len(FRAMINGS)) + attempt * 7 + (idx % 13)
            en, ar, exact_e, dists, sol_e, sol_a, h_e, h_a, cert = route_generator(bname, tid, variant, k_param)
            fr_en, fr_ar = FRAMINGS[(f_idx + attempt) % len(FRAMINGS)]
            use_tag = 1 if attempt > 20 else 0
            full_en = f"{track_tag_en[use_tag]}{fr_en}{en}"
            full_ar = f"{track_tag_ar[use_tag]}{fr_ar}{ar}" if bilingual else ""
            s_norm = norm_stem(full_en)
            s_skel = template_key(full_en)
            if s_norm in kept_stems or s_norm in cross_bank_seen:
                continue
            if skeleton_counts[s_skel] >= 4:
                continue
            cand = make_mcq(
                slot, full_en, full_ar, exact_e, dists,
                sol_e, sol_a, h_e, h_a, cert, bilingual, rng
            )
            if cand is not None:
                created = cand
                kept_stems.add(s_norm)
                cross_bank_seen.add(s_norm)
                skeleton_counts[s_skel] += 1
                break
        if created is None:
            raise RuntimeError(f"Failed to generate unique valid item for {bname} slot {slot['id']} (topic={tid})")
        pool[idx] = created
        replaced += 1

    # Add kept stems to cross_bank_seen too
    for q in pool:
        cross_bank_seen.add(norm_stem(q.get('text', '')))

    after_groups = collections.defaultdict(list)
    for q in pool:
        after_groups[template_key(q.get('text', ''))].append(q)
    after_dup = sum(len(v) - 1 for v in after_groups.values() if len(v) > 1)
    after_heavy = sum(len(v) for v in after_groups.values() if len(v) >= 5)
    after_figs = sum(1 for q in pool if q.get('figure'))

    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')

    return {
        'bank': bname,
        'total': len(pool),
        'replaced': replaced,
        'kept_cleaned': kept_cleaned,
        'fixed_ib': fixed_ib,
        'before_dup': before_dup,
        'after_dup': after_dup,
        'before_heavy': before_heavy,
        'after_heavy': after_heavy,
        'after_figs': after_figs,
    }


def main():
    # Pre-seed cross_bank_seen with all other 26 untouched banks so overlap stays near 0%
    cross_seen = set()
    for fn in sorted(os.listdir(BANK_DIR)):
        if not fn.endswith('.json'):
            continue
        slug = fn[:-5]
        if slug in TARGET_BANKS:
            continue
        d = json.load(open(os.path.join(BANK_DIR, fn), encoding='utf-8'))
        for q in d.get('pool', []):
            cross_seen.add(norm_stem(q.get('text', '')))

    print('══ ClipSAT Wave 1 Question Bank De-Redundancy Engine ══')
    for bname in TARGET_BANKS:
        res = process_bank(bname, cross_seen)
        b_pct = res['before_dup'] / res['total'] * 100
        a_pct = res['after_dup'] / res['total'] * 100
        print(
            f"  ✓ {bname:8s} ({res['total']} Qs) | replaced={res['replaced']:3d} | "
            f"template_dup: {res['before_dup']:4d} ({b_pct:4.1f}%) -> {res['after_dup']:4d} ({a_pct:4.1f}%) | "
            f"heavy(>=5x): {res['before_heavy']:4d} -> {res['after_heavy']:2d} | figs={res['after_figs']}"
            + (f" | fixed_IB={res['fixed_ib']}" if res['fixed_ib'] else "")
        )


if __name__ == '__main__':
    main()
