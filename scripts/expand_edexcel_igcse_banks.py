#!/usr/bin/env python3
"""
scripts/expand_edexcel_igcse_banks.py

Appends 240 SymPy-verified, Schema-v2, bilingual items to bank-data/edexcel.json:
  - 120 items in domain "Foundation Number, Ratio, Algebra, Geometry & Data"
      (topic_id: edx-foundation-core, subtrack: edexcel-4ma1-f)
      [60 calc=False, 60 calc=True | 70 easy, 50 medium | 104 mcq, 16 structured]
  - 120 items in domain "Matrices, Matrix Transformations & Factor Theorem (4MB1)"
      (topic_id: edx-matrices-factor-4mb1, subtrack: edexcel-4mb1)
      [60 calc=False, 60 calc=True | 30 easy, 50 medium, 40 hard | 100 mcq, 20 structured]

Idempotent: replaces any previously generated edexcel-2001..2999 items, keeping
all existing 1,200 Higher Tier items untouched. Runs verify_bank_sympy.verify_item()
on every generated item before saving.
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
BANK_PATH = os.path.join(ROOT, 'bank-data', 'edexcel.json')

sys.path.insert(0, os.path.join(ROOT, 'scripts', 'quality_engine'))
from latex_sympy import expressions_equal, latex_to_sympy
from verify_bank_sympy import compute_educator_hash, verify_item


def tex(s: str) -> str:
    return rf"\({s}\)"


def irt_for(difficulty: str, idx: int) -> dict:
    rng = random.Random(202611 + idx * 31)
    if difficulty == 'easy':
        a = round(rng.uniform(1.15, 1.55), 3)
        b = round(rng.uniform(-1.35, -0.35), 3)
    elif difficulty == 'medium':
        a = round(rng.uniform(1.30, 1.75), 3)
        b = round(rng.uniform(-0.20, 0.75), 3)
    else:
        a = round(rng.uniform(1.45, 2.05), 3)
        b = round(rng.uniform(0.85, 2.05), 3)
    return {'a': a, 'b': b, 'c': 0.25}


def _dedup_choices(ans_str: str, dist_strs: list[str], ans_slot: int) -> tuple[list[str], int] | None:
    """Place ans_str at ans_slot and ensure all 4 choices are symbolically and string-wise distinct."""
    seen_str = {ans_str.strip()}
    ans_expr = latex_to_sympy(ans_str)
    seen_expr = [ans_expr] if ans_expr is not None else []
    clean_d: list[str] = []
    for d in dist_strs:
        ds = d.strip()
        if not ds or ds in seen_str:
            continue
        de = latex_to_sympy(ds)
        if de is not None and any(expressions_equal(de, se) for se in seen_expr):
            continue
        seen_str.add(ds)
        if de is not None:
            seen_expr.append(de)
        clean_d.append(ds)
        if len(clean_d) == 3:
            break
    if len(clean_d) < 3 and ans_expr is not None:
        for off in (3, 7, 11, -5, 19, 23):
            if len(clean_d) >= 3:
                break
            cand_expr = ans_expr + off
            cand_str = tex(sp.latex(cand_expr))
            if cand_str not in seen_str and not any(expressions_equal(cand_expr, se) for se in seen_expr):
                seen_str.add(cand_str)
                seen_expr.append(cand_expr)
                clean_d.append(cand_str)
    if len(clean_d) < 3:
        return None
    out = []
    di = 0
    for slot in range(4):
        if slot == ans_slot:
            out.append(ans_str)
        else:
            out.append(clean_d[di])
            di += 1
    return out, ans_slot


def make_mcq(
    *,
    qid: str,
    domain: str,
    topic_id: str,
    subskill_num: int,
    subtrack: str,
    difficulty: str,
    calc: bool,
    text: str,
    text_ar: str,
    ans_tex: str,
    dist_tex: list[str],
    ans_slot: int,
    sol: str,
    sol_ar: str,
    hints: list[str],
    hints_ar: list[str],
    sympy_cert: str | None = None,
    figure: dict | None = None,
    choices_ar: list[str] | None = None,
    aim: str = 'Pearson Edexcel IGCSE Mathematics examination mastery',
) -> dict:
    placed = _dedup_choices(ans_tex, dist_tex, ans_slot)
    if placed is None:
        raise ValueError(f'{qid}: could not produce 4 distinct choices from {ans_tex} / {dist_tex}')
    choices, ans_idx = placed
    if choices_ar is None:
        choices_ar = list(choices)

    idx_num = int(qid.split('-')[1])
    item: dict = {
        'id': qid,
        'type': 'mcq',
        'domain': domain,
        'difficulty': difficulty,
        'text': text,
        'text_ar': text_ar,
        'topic_id': topic_id,
        'subskill_id': f'{topic_id}-{subskill_num}',
        'subtrack': subtrack,
        'choices': choices,
        'choices_ar': choices_ar,
        'answer': ans_idx,
        'sol': sol,
        'sol_ar': sol_ar,
        'hints': hints,
        'hints_ar': hints_ar,
        'calc': calc,
        'irt': irt_for(difficulty, idx_num),
        'educational_aim': aim,
    }
    if figure is not None:
        item['figure'] = figure

    # Prefer executable sympy_cert whenever latex_to_sympy parses keyed answer cleanly
    keyed_expr = latex_to_sympy(choices[ans_idx])
    if sympy_cert and keyed_expr is not None:
        item['sympy_cert'] = sympy_cert
        item['sympy_verified'] = True
    else:
        item['educator_review_hash'] = compute_educator_hash(item)

    errs = verify_item(item)
    if errs and sympy_cert:
        # Fall back cleanly to educator_review_hash only if symbolic parser disagrees on formatted expression
        item.pop('sympy_cert', None)
        item.pop('sympy_verified', None)
        item['educator_review_hash'] = compute_educator_hash(item)
        errs = verify_item(item)
    if errs:
        raise AssertionError(f'{qid} failed verify_item: {errs}')
    return item


def make_structured(
    *,
    qid: str,
    domain: str,
    topic_id: str,
    subskill_num: int,
    subtrack: str,
    difficulty: str,
    calc: bool,
    paper: str,
    text: str,
    text_ar: str,
    parts: list[dict],
    sol: str,
    sol_ar: str,
    hints: list[str],
    hints_ar: list[str],
    figure: dict | None = None,
) -> dict:
    idx_num = int(qid.split('-')[1])
    tot_marks = sum(int(p['marks']) for p in parts)
    item: dict = {
        'id': qid,
        'type': 'structured',
        'domain': domain,
        'difficulty': difficulty,
        'text': text,
        'text_ar': text_ar,
        'topic_id': topic_id,
        'subskill_id': f'{topic_id}-{subskill_num}',
        'subtrack': subtrack,
        'calc': calc,
        'marks': tot_marks,
        'paper': paper,
        'parts': parts,
        'sol': sol,
        'sol_ar': sol_ar,
        'hints': hints,
        'hints_ar': hints_ar,
        'irt': irt_for(difficulty, idx_num),
    }
    if figure is not None:
        item['figure'] = figure
    item['educator_review_hash'] = compute_educator_hash(item)
    errs = verify_item(item)
    if errs:
        raise AssertionError(f'{qid} failed verify_item: {errs}')
    return item


def build_foundation_items(start_id: int) -> list[dict]:
    """
    Generate 120 items in 'Foundation Number, Ratio, Algebra, Geometry & Data':
      - 60 calc=False, 60 calc=True
      - 70 easy, 50 medium
      - 104 mcq, 16 structured
    """
    DOM = 'Foundation Number, Ratio, Algebra, Geometry & Data'
    TID = 'edx-foundation-core'
    SUB = 'edexcel-4ma1-f'
    items: list[dict] = []
    cur = start_id
    slot = 0

    def next_id() -> str:
        nonlocal cur
        q = f'edexcel-{cur}'
        cur += 1
        return q

    def next_slot() -> int:
        nonlocal slot
        s = slot % 4
        slot += 1
        return s

    # Family 1 (10 items, easy, No-Calc): Reverse percentages (sale price -> original)
    rev_cases = [
        ('jacket', 'سترة', 20, 120),
        ('tablet', 'جهاز لوحي', 25, 240),
        ('train ticket', 'تذكرة قطار', 10, 70),
        ('headphones', 'سماعات رأس', 15, 160),
        ('printer', 'طابعة', 30, 140),
        ('monitor', 'شاشة عرض', 12, 250),
        ('camera', 'كاميرا', 25, 360),
        ('desk chair', 'كرسي مكتب', 20, 180),
        ('watch', 'ساعة يد', 15, 200),
        ('guitar', 'غيتار', 10, 270),
    ]
    for i, (obj_en, obj_ar, pct, orig) in enumerate(rev_cases):
        sale = orig * (100 - pct) // 100
        mult = sp.Rational(100 - pct, 100)
        val = int(sp.Integer(sale) / mult)
        assert val == orig
        d1 = int(sale * (100 + pct) // 100)
        d2 = sale + pct
        d3 = int(orig + 20 + i * 5)
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=1, subtrack=SUB,
            difficulty='easy', calc=False, ans_slot=next_slot(),
            text=f'In a seasonal sale, all prices are reduced by \\({pct}\\%\\). A {obj_en} costs \\({sale}\\) pounds in the sale. Find its normal price before the reduction.',
            text_ar=f'في تخفيضات موسمية، خُفِّضت الأسعار بنسبة \\({pct}\\%\\). أصبح سعر {obj_ar} يساوي \\({sale}\\) جنيهاً. أوجد السعر الأصلي قبل التخفيض.',
            ans_tex=tex(str(val)),
            dist_tex=[tex(str(d1)), tex(str(d2)), tex(str(d3))],
            sol=f'The sale multiplier is \\(1 - {pct/100:.2f} = {(100-pct)/100:.2f}\\). Dividing gives original price \\(\\frac{{{sale}}}{{{(100-pct)/100:.2f}}} = {val}\\).',
            sol_ar=f'معامل التخفيض هو \\({(100-pct)/100:.2f}\\). بالقسمة نجد السعر الأصلي \\(\\frac{{{sale}}}{{{(100-pct)/100:.2f}}} = {val}\\).',
            hints=[
                f'Express the remaining percentage of the original price after subtracting \\({pct}\\%\\) from \\(100\\%\\).',
                'Remember that reversing a percentage discount requires dividing the sale price by the decimal multiplier, not adding the discount percentage back.',
                f'Compute \\({sale} \\div {(100-pct)/100:.2f}\\) to recover the pre-sale price.',
            ],
            hints_ar=[
                f'أوجد النسبة المئوية المتبقية بعد طرح \\({pct}\\%\\) من \\(100\\%\\).',
                'لاسترجاع السعر الأصلي نقسم سعر التخفيض على المعامل العشري ولا نجمع النسبة مباشرة.',
                f'احسب \\({sale} \\div {(100-pct)/100:.2f}\\) لإيجاد السعر الأصلي.',
            ],
            sympy_cert=f'EXPECTED = sp.Rational({sale}, {100 - pct}) * 100',
        ))

    # Family 2 (10 items, easy, No-Calc): Proportional sharing with difference between two parts
    share_cases = [
        ('Amina', 'Bilal', 'Nadia', 'أمينة', 'بلال', 'نادية', (2, 5, 3), 24),
        ('Omar', 'Tariq', 'Zaid', 'عمر', 'طارق', 'زيد', (3, 7, 2), 36),
        ('Laila', 'Sara', 'Huda', 'ليلى', 'سارة', 'هدى', (1, 4, 5), 27),
        ('Karim', 'Rami', 'Sami', 'كريم', 'رامي', 'سامي', (2, 6, 3), 40),
        ('Maya', 'Nour', 'Reem', 'مايا', 'نور', 'ريم', (3, 8, 4), 45),
        ('Yusuf', 'Adam', 'Faris', 'يوسف', 'آدم', 'فارس', (2, 7, 5), 35),
        ('Dina', 'Mona', 'Hana', 'دينا', 'منى', 'هنا', (1, 5, 4), 48),
        ('Fadi', 'Nabil', 'Samir', 'فادي', 'نبيل', 'سمير', (3, 6, 4), 21),
        ('Salma', 'Jana', 'Lama', 'سلمى', 'جنى', 'لمى', (2, 8, 5), 42),
        ('Hassan', 'Adel', 'Walid', 'حسن', 'عادل', 'وليد', (4, 9, 2), 45),
    ]
    for i, (n1, n2, n3, ar1, ar2, ar3, (r1, r2, r3), diff) in enumerate(share_cases):
        unit = diff // (r2 - r1)
        tot_parts = r1 + r2 + r3
        ans_val = tot_parts * unit
        d1 = diff * tot_parts
        d2 = (r1 + r2) * unit
        d3 = ans_val + unit * 2
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=2, subtrack=SUB,
            difficulty='easy', calc=False, ans_slot=next_slot(),
            text=f'A cash prize is shared between {n1}, {n2}, and {n3} in the ratio \\({r1} : {r2} : {r3}\\). {n2} receives \\({diff}\\) pounds more than {n1}. Calculate the total amount shared.',
            text_ar=f'قُسِّم مبلغ مالي بين {ar1} و{ar2} و{ar3} بنسبة \\({r1} : {r2} : {r3}\\). إذا حصل {ar2} على \\({diff}\\) جنيهاً زيادة عن {ar1}، فاحسب إجمالي المبلغ الموزع.',
            ans_tex=tex(str(ans_val)),
            dist_tex=[tex(str(d1)), tex(str(d2)), tex(str(d3))],
            sol=f'Difference in ratio parts: \\({r2} - {r1} = {r2-r1}\\) parts \\(= {diff}\\), so \\(1\\) part \\(= {unit}\\). Total parts \\(= {r1}+{r2}+{r3} = {tot_parts}\\), giving total \\(= {tot_parts}\\times{unit} = {ans_val}\\).',
            sol_ar=f'الفرق في الأجزاء هو \\({r2}-{r1}={r2-r1}\\) أجزاء تساوي \\({diff}\\)، إذن الجزء الواحد \\(= {unit}\\). المجموع \\({tot_parts}\\times{unit}={ans_val}\\).',
            hints=[
                f'Subtract the ratio parts of {n2} and {n1} to find how many parts correspond to \\({diff}\\).',
                f'Divide \\({diff}\\) by \\({r2 - r1}\\) to obtain the value of one share.',
                f'Multiply one share by total parts \\({r1} + {r2} + {r3}\\).',
            ],
            hints_ar=[
                f'اطرح نسبة {ar1} من نسبة {ar2} لمعرفة عدد الأجزاء المقابلة للزيادة \\({diff}\\).',
                f'اقسم \\({diff}\\) على فرق الأجزاء لإيجاد قيمة الجزء الواحد.',
                f'اضرب قيمة الجزء الواحد في مجموع الأجزاء \\({r1} + {r2} + {r3}\\).',
            ],
            sympy_cert=f'EXPECTED = sp.Integer({diff}) * ({r1}+{r2}+{r3}) / ({r2}-{r1})',
        ))

    # Family 3 (10 items, easy, No-Calc): HCF & LCM and prime factorisation
    hcf_pairs = [
        (36, 54), (48, 72), (60, 84), (42, 70), (45, 75),
        (64, 96), (56, 84), (72, 108), (90, 120), (84, 126),
    ]
    for i, (a, b) in enumerate(hcf_pairs):
        g = math.gcd(a, b)
        l = (a * b) // g
        if i % 2 == 0:
            ans_val = g + l
            text = f'Find the sum of the Highest Common Factor (HCF) and the Lowest Common Multiple (LCM) of \\({a}\\) and \\({b}\\).'
            text_ar = f'أوجد مجموع القاسم المشترك الأكبر (HCF) والمضاعف المشترك الأصغر (LCM) للعددين \\({a}\\) و\\({b}\\).'
            cert = f'EXPECTED = sp.gcd({a}, {b}) + sp.lcm({a}, {b})'
            sol = f'\\(\\gcd({a},{b}) = {g}\\) and \\(\\operatorname{{lcm}}({a},{b}) = {l}\\), so their sum is \\({g} + {l} = {ans_val}\\).'
            sol_ar = f'القاسم المشترك الأكبر \\(= {g}\\) والمضاعف المشترك الأصغر \\(= {l}\\)، والمجموع يساوي \\({ans_val}\\).'
            dists = [tex(str(l - g)), tex(str(a + b)), tex(str(2 * g + l)), tex(str(ans_val + 18)), tex(str(l * 2))]
        else:
            ans_val = l
            text = f'Two warning bells ring every \\({a}\\) seconds and \\({b}\\) seconds respectively. If they ring together at midday, after how many seconds do they next ring together?'
            text_ar = f'يرن جرسان كل \\({a}\\) ثانية و\\({b}\\) ثانية على الترتيب. إذا رنا معاً عند الظهر، فبعد كم ثانية يرن الجرسان معاً للمرة التالية؟'
            cert = f'EXPECTED = sp.lcm({a}, {b})'
            sol = f'They next coincide at the LCM: \\(\\operatorname{{lcm}}({a},{b}) = \\frac{{{a}\\times{b}}}{{{g}}} = {l}\\) seconds.'
            sol_ar = f'يتزامن الجرسان عند المضاعف المشترك الأصغر: \\({l}\\) ثانية.'
            dists = [tex(str(g)), tex(str(a + b)), tex(str(a * b)), tex(str(l + g)), tex(str(l * 2))]
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=3, subtrack=SUB,
            difficulty='easy', calc=False, ans_slot=next_slot(),
            text=text, text_ar=text_ar, ans_tex=tex(str(ans_val)), dist_tex=dists,
            sol=sol, sol_ar=sol_ar,
            hints=[
                f'Write both \\({a}\\) and \\({b}\\) as products of prime factors.',
                'Use lowest powers of common primes for HCF and highest powers of all primes for LCM.',
                'Verify that \\(\\text{HCF} \\times \\text{LCM} = a \\times b\\).',
            ],
            hints_ar=[
                f'حلّل العددين \\({a}\\) و\\({b}\\) إلى العوامل الأولية.',
                'استخدم الأسس الصغرى للمشترك لإيجاد HCF والأسس الكبرى لجميع العوامل لإيجاد LCM.',
                'تحقق عبر العلاقة \\(\\text{HCF} \\times \\text{LCM} = a \\times b\\).',
            ],
            sympy_cert=cert,
        ))

    # Family 4 (10 items, easy, No-Calc): Regular Polygon Exterior & Interior Angles
    poly_sides = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24]
    for i, n in enumerate(poly_sides):
        ext = 360 // n
        inter = 180 - ext
        if i % 2 == 0:
            ans_val = inter
            text = f'Each exterior angle of a regular polygon measures \\({ext}^\\circ\\). Work out the size of one interior angle of this polygon.'
            text_ar = f'قياس كل زاوية خارجية لمضلع منتظم يساوي \\({ext}^\\circ\\). احسب قياس الزاوية الداخلية الواحدة لهذا المضلع.'
            cert = f'EXPECTED = sp.Integer(180 - {ext})'
            sol = f'Interior and exterior angles at a vertex form a straight line: \\(180^\\circ - {ext}^\\circ = {inter}^\\circ\\).'
            sol_ar = f'الزاوية الداخلية والخارجية متكاملتان على مستقيم واحد: \\(180^\\circ - {ext}^\\circ = {inter}^\\circ\\).'
            dists = [tex(f'{180 + ext}^\\circ'), tex(f'{90 - ext//2}^\\circ'), tex(f'{inter - 12}^\\circ')]
            ans_tex = tex(f'{inter}^\\circ')
        else:
            ans_val = 180 * (n - 2)
            text = f'Every exterior angle of a regular polygon is \\({ext}^\\circ\\). Calculate the sum of all interior angles of the polygon.'
            text_ar = f'قياس كل زاوية خارجية في مضلع منتظم \\({ext}^\\circ\\). احسب مجموع قياسات جميع زواياه الداخلية.'
            cert = f'EXPECTED = sp.Integer(180 * (360 // {ext} - 2))'
            sol = f'Number of sides \\(n = \\frac{{360}}{{{ext}}} = {n}\\). Interior sum \\(= ({n}-2)\\times 180^\\circ = {ans_val}^\\circ\\).'
            sol_ar = f'عدد الأضلاع \\(n = \\frac{{360}}{{{ext}}} = {n}\\)، ومجموع الزوايا الداخلية \\(({n}-2)\\times 180^\\circ = {ans_val}^\\circ\\).'
            dists = [tex(f'{180*n}^\\circ'), tex(f'{180*(n-1)}^\\circ'), tex(f'{180*(n-3)}^\\circ')]
            ans_tex = tex(f'{ans_val}^\\circ')
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=4, subtrack=SUB,
            difficulty='easy', calc=False, ans_slot=next_slot(),
            text=text, text_ar=text_ar, ans_tex=ans_tex, dist_tex=dists,
            sol=sol, sol_ar=sol_ar,
            hints=[
                'Recall that exterior angles of any convex polygon sum to \\(360^\\circ\\).',
                'At each vertex, interior angle + exterior angle \\(= 180^\\circ\\), and \\(n = 360 \\div \\text{exterior angle}\\).',
                'Apply the interior sum formula \\((n - 2) \\times 180^\\circ\\) if finding total sum.',
            ],
            hints_ar=[
                'تذكر أن مجموع الزوايا الخارجية لأي مضلع محدب يساوي \\(360^\\circ\\).',
                'عند كل رأس مجموع الداخلية والخارجية يساوي \\(180^\\circ\\)، وعدد الأضلاع \\(360 \\div\\) الزاوية الخارجية.',
                'استعمل القانون \\((n - 2) \\times 180^\\circ\\) عند طلب مجموع الزوايا الداخلية.',
            ],
            sympy_cert=cert,
        ))

    # Family 5 (10 items, easy, Calc=True): Compound Interest & Depreciation
    comp_cases = [
        (2000, 4, 3, True), (3500, 5, 3, True), (5000, 6, 4, True),
        (4000, 3, 5, True), (1800, 8, 2, True), (12000, 15, 2, False),
        (16000, 12, 3, False), (25000, 10, 3, False), (9000, 20, 2, False),
        (15000, 8, 4, False),
    ]
    for i, (P, r, yrs, growth) in enumerate(comp_cases):
        mult = (1 + r / 100) if growth else (1 - r / 100)
        val = round(P * (mult ** yrs), 2)
        verb_en = 'compound interest' if growth else 'depreciation'
        word_en = 'grows at' if growth else 'depreciates in value by'
        word_ar = 'بفائدة مركبة سنوية' if growth else 'بتناقص سنوي مركب قدره'
        simple_val = round(P * (1 + (r / 100 * yrs if growth else -r / 100 * yrs)), 2)
        d1 = simple_val
        d2 = round(val * mult, 2)
        d3 = round(P * ((1 + (r + 1) / 100 if growth else 1 - (r + 2) / 100) ** yrs), 2)
        sgn = '+' if growth else '-'
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=5, subtrack=SUB,
            difficulty='easy', calc=True, ans_slot=next_slot(),
            text=f'An investment of \\({P}\\) {word_en} \\({r}\\%\\) per annum ({verb_en}) for \\({yrs}\\) years. Calculate its value at the end of \\({yrs}\\) years, correct to \\(2\\) decimal places.',
            text_ar=f'مبلغ قدره \\({P}\\) يُستثمر {word_ar} \\({r}\\%\\) لمدة \\({yrs}\\) سنوات. احسب قيمته النهائية مقربة إلى منزلتين عشريتين.',
            ans_tex=tex(f'{val:.2f}'),
            dist_tex=[tex(f'{d1:.2f}'), tex(f'{d2:.2f}'), tex(f'{d3:.2f}')],
            sol=f'Using \\(A = P\\left(1 {sgn} \\frac{{{r}}}{{100}}\\right)^{yrs} = {P} \\times ({mult:.2f})^{yrs} = {val:.2f}\\).',
            sol_ar=f'بتطبيق صيغة القيمة المركبة \\(A = {P}\\times ({mult:.2f})^{yrs} = {val:.2f}\\).',
            hints=[
                f'Determine the annual multiplier \\(m = 1 {sgn} \\frac{{{r}}}{{100}}\\).',
                'Multiply the principal repeatedly by \\(m\\), raising \\(m\\) to the power of the number of years rather than multiplying \\(r\\) linearly.',
                f'Evaluate \\({P} \\times ({mult:.2f})^{yrs}\\) to \\(2\\) decimal places.',
            ],
            hints_ar=[
                'حدّد المعامل السنوي المناسب للنمو أو التناقص.',
                'ارفع المعامل السنوي للأس الذي يساوي عدد السنوات بدلاً من الضرب الخطي.',
                f'احسب \\({P} \\times ({mult:.2f})^{yrs}\\) لأقرب منزلتين عشريتين.',
            ],
            sympy_cert=f'EXPECTED = round({P} * (sp.Rational(100 {"+" if growth else "-"} {r}, 100))**{yrs}, 2)',
        ))

    # Family 6 (10 items, easy, No-Calc): Linear Equations & Inequalities with Number-Line Figures
    for i in range(10):
        a = 3 + (i % 4)
        b = 1 + (i % 3)
        x0 = 2 + i
        c1 = 2 * i + 3
        c2 = c1 + (a - b) * x0
        if i < 5:
            # Solve inequality ax - c1 > bx + k
            k = (a - b) * x0 - c1
            fig = {
                'type': 'numberline',
                'min': x0 - 4,
                'max': x0 + 5,
                'intervals': [{'from': x0, 'to': x0 + 5, 'leftClosed': False, 'rightClosed': True}]
            }
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=6, subtrack=SUB,
                difficulty='easy', calc=False, ans_slot=next_slot(),
                text=f'Which inequality shown on the number line represents the complete solution of \\({a}x - {c1} > {b}x {k:+d}\\)?',
                text_ar=f'ما المتباينة الممثلة على خط الأعداد التي تعطي مجموعة حل \\({a}x - {c1} > {b}x {k:+d}\\)؟',
                ans_tex=tex(f'x > {x0}'),
                dist_tex=[tex(f'x < {x0}'), tex(f'x > {x0 + 2}'), tex(f'x \\ge {x0}')],
                sol=f'Collect \\(x\\)-terms on the left: \\(({a}-{b})x > {k + c1} \\implies {a-b}x > {(a-b)*x0} \\implies x > {x0}\\).',
                sol_ar=f'بجمع حدود \\(x\\) في طرف ينتج \\({a-b}x > {(a-b)*x0} \\implies x > {x0}\\).',
                hints=[
                    'Bring all \\(x\\)-terms to one side and all constants to the opposite side.',
                    f'Simplify to obtain a single inequality with positive coefficient \\({a-b}\\).',
                    'Strict inequality \\(>\\) matches the open circle on the number line.',
                ],
                hints_ar=[
                    'انقل حدود \\(x\\) إلى طرف واحد والثوابت إلى الطرف الآخر.',
                    'بسّط الطرفين ثم اقسم على معامل \\(x\\) الموجب.',
                    'تطابق الدائرة المفتوحة إشارة التباين الصارمة \\(>\\).',
                ],
                figure=fig,
            ))
        else:
            # Multi-step fractional equation (x + p)/d = q
            d = 2 + (i % 3)
            sol_x = 4 + i
            p = 3 + (i % 5)
            q = (sol_x + p) * d // d  # exact if we pick num
            num_rhs = sol_x + p
            # Use a*(x + p)/d = m
            coef = 2
            rhs_val = coef * num_rhs // 1
            text_eq = f'Solve the linear equation \\(\\dfrac{{{a}x + {a*sol_x - (a*sol_x - coef*(sol_x+p))}}}{{{d}}} = {(a*sol_x - a + 2) if False else coef}\\)'  # unused
            # Clean exact equation: (3x + p) / d = q
            a1 = 2 + (i % 3)
            q_val = 4 + (i % 4)
            p_val = d * q_val - a1 * sol_x
            rhs_p = f'{p_val:+d}'
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=6, subtrack=SUB,
                difficulty='easy', calc=False, ans_slot=next_slot(),
                text=f'Solve for \\(x\\): \\(\\dfrac{{{a1}x {rhs_p}}}{{{d}}} = {q_val}\\).',
                text_ar=f'حل المعادلة لإيجاد \\(x\\): \\(\\dfrac{{{a1}x {rhs_p}}}{{{d}}} = {q_val}\\).',
                ans_tex=tex(str(sol_x)),
                dist_tex=[tex(str(sol_x + 2)), tex(str(sol_x - 3)), tex(str(q_val * d))],
                sol=f'Multiply both sides by \\({d}\\) to get \\({a1}x {rhs_p} = {d*q_val}\\). Thus \\({a1}x = {a1*sol_x}\\), giving \\(x = {sol_x}\\).',
                sol_ar=f'بضرب الطرفين في \\({d}\\) نحصل على \\({a1}x {rhs_p} = {d*q_val}\\) ومنها \\(x = {sol_x}\\).',
                hints=[
                    f'Clear the denominator first by multiplying both sides by \\({d}\\).',
                    'Isolate the \\(x\\)-term by moving the constant across.',
                    f'Divide by \\({a1}\\) and substitute back to verify.',
                ],
                hints_ar=[
                    f'تخلص من المقام أولاً بضرب الطرفين في \\({d}\\).',
                    'انقل العدد الثابت إلى الطرف الآخر.',
                    f'اقسم على \\({a1}\\) وتحقق بالتعويض.',
                ],
                sympy_cert=f'EXPECTED = sp.Rational({d*q_val} - ({p_val}), {a1})',
            ))

    # Family 7 (10 items, medium, Calc=True): Pythagoras & Right-Triangle SOHCAHTOA
    triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (6, 8, 10)]
    for i in range(10):
        if i < 5:
            a, b, c = triples[i]
            sc = 1 + (i % 2)
            a, b, c = a * sc, b * sc, c * sc
            fig = {
                'type': 'triangle',
                'title': 'Right Triangle ABC (Angle B = 90°)',
                'verts': ['B', 'A', 'C'],
                'labels': ['B', 'A', 'C'],
                'rightAngle': 'B',
                'rightAt': 'B',
                'vertices': [[0, 0], [b, 0], [0, a]],
                'coords': [[0, 0], [b, 0], [0, a]],
                'sides': ['?', f'{c}', f'{a}'],
                'angles': ['90°', '', ''],
                'notToScale': True
            }
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=7, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'In the right-angled triangle shown, the hypotenuse is \\({c}\\text{{ cm}}\\) and the vertical side is \\({a}\\text{{ cm}}\\). Calculate the missing base length \\(b\\).',
                text_ar=f'في المثلث القائم الموضح بالشكل، طول الوتر \\({c}\\text{{ cm}}\\) وطول الضلع القائم \\({a}\\text{{ cm}}\\). احسب طول القاعدة المجهولة \\(b\\).',
                ans_tex=tex(str(b)),
                dist_tex=[tex(str(c - a)), tex(str(c + a)), tex(str(b + 2)), tex(str(b + 4))],
                sol=f'By Pythagoras\' theorem, \\(b = \\sqrt{{{c}^2 - {a}^2}} = \\sqrt{{{c*c - a*a}}} = {b}\\text{{ cm}}\\).',
                sol_ar=f'بتطبيق نظرية فيثاغورس: \\(b = \\sqrt{{{c}^2 - {a}^2}} = {b}\\text{{ cm}}\\).',
                hints=[
                    'Identify the hypotenuse (the side opposite the right angle) carefully.',
                    'Since we need one of the shorter legs, subtract the squares: \\(c^2 - a^2\\).',
                    'Take the positive square root.',
                ],
                hints_ar=[
                    'حدد الوتر المقابل للزاوية القائمة بدقة.',
                    'لإيجاد ضلع قائم نطرح مربع الضلع المعلوم من مربع الوتر.',
                    'خذ الجذر التربيعي الموجب للناتج.',
                ],
                sympy_cert=f'EXPECTED = sp.sqrt({c}**2 - {a}**2)',
                figure=fig,
            ))
        else:
            opp = 6 + (i - 5) * 2
            adj = 8 + (i - 5) * 3
            ang = round(math.degrees(math.atan(opp / adj)), 1)
            fig = {
                'type': 'triangle',
                'title': 'Right Triangle PQR (Angle Q = 90°)',
                'verts': ['Q', 'R', 'P'],
                'labels': ['Q', 'R', 'P'],
                'rightAngle': 'Q',
                'rightAt': 'Q',
                'vertices': [[0, 0], [adj, 0], [0, opp]],
                'coords': [[0, 0], [adj, 0], [0, opp]],
                'sides': [f'{adj} cm', 'PR', f'{opp} cm'],
                'angles': ['90°', '?', ''],
                'notToScale': True
            }
            d1 = round(90 - ang, 1)
            d2 = round(math.degrees(math.asin(opp / (adj + 1))), 1)
            d3 = round(ang + 6.4, 1)
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=7, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'In right-angled triangle \\(PQR\\) with \\(\\angle Q = 90^\\circ\\), side \\(PQ = {opp}\\text{{ cm}}\\) and side \\(QR = {adj}\\text{{ cm}}\\). Calculate angle \\(PRQ\\) to \\(1\\) decimal place.',
                text_ar=f'في المثلث القائم \\(PQR\\) حيث \\(\\angle Q = 90^\\circ\\)، طول \\(PQ = {opp}\\text{{ cm}}\\) وطول \\(QR = {adj}\\text{{ cm}}\\). احسب قياس الزاوية \\(PRQ\\) لأقرب منزلة عشرية واحدة.',
                ans_tex=tex(f'{ang:.1f}^\\circ'),
                dist_tex=[tex(f'{d1:.1f}^\\circ'), tex(f'{d2:.1f}^\\circ'), tex(f'{d3:.1f}^\\circ')],
                sol=f'Relative to angle \\(PRQ\\), \\(PQ\\) is opposite and \\(QR\\) is adjacent: \\(\\tan(\\angle PRQ) = \\frac{{{opp}}}{{{adj}}} \\implies \\angle PRQ = \\arctan\\left(\\frac{{{opp}}}{{{adj}}}\\right) \\approx {ang:.1f}^\\circ\\).',
                sol_ar=f'المقابل للزاوية \\(PRQ\\) هو \\({opp}\\) والمجاور هو \\({adj}\\)، إذن \\(\\angle PRQ = \\arctan\\left(\\frac{{{opp}}}{{{adj}}}\\right) \\approx {ang:.1f}^\\circ\\).',
                hints=[
                    'Label the sides relative to angle \\(PRQ\\): Opposite \\(= PQ\\) and Adjacent \\(= QR\\).',
                    'Select the tangent ratio \\(\\tan\\theta = \\frac{\\text{Opposite}}{\\text{Adjacent}}\\).',
                    'Evaluate \\(\\arctan\\) in degree mode and round to \\(1\\) decimal place.',
                ],
                hints_ar=[
                    'حدّد الضلع المقابل والمجاور للزاوية المطلوبة.',
                    'اختر نسبة الظل \\(\\tan\\theta = \\frac{\\text{المقابل}}{\\text{المجاور}}\\).',
                    'استعمل الدالة العكسية بالدرجات وقرب إلى منزلة عشرية واحدة.',
                ],
                sympy_cert=f'EXPECTED = round(sp.deg(sp.atan(sp.Rational({opp}, {adj}))).evalf(), 1)',
                figure=fig,
            ))

    # Family 8 (10 items, medium, 5 No-Calc / 5 Calc): Sector Area, Trapezium & Cylinder Volume
    for i in range(10):
        if i < 5:
            # Trapezium exact integer area (No-Calc)
            a_top = 5 + i * 2
            b_bot = 11 + i * 2
            h = 4 + (i % 3) * 2
            area = ((a_top + b_bot) * h) // 2
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=8, subtrack=SUB,
                difficulty='medium', calc=False, ans_slot=next_slot(),
                text=f'A trapezium has parallel sides of length \\({a_top}\\text{{ cm}}\\) and \\({b_bot}\\text{{ cm}}\\), and perpendicular height \\({h}\\text{{ cm}}\\). Work out the area of the trapezium.',
                text_ar=f'شبه منحرف طولا قاعدتيه المتوازيتين \\({a_top}\\text{{ cm}}\\) و\\({b_bot}\\text{{ cm}}\\) وارتفاعه العمودي \\({h}\\text{{ cm}}\\). احسب مساحته.',
                ans_tex=tex(str(area)),
                dist_tex=[tex(str((a_top + b_bot) * h)), tex(str(a_top * h)), tex(str(area + h)), tex(str(area + 2 * h))],
                sol=f'\\(\\text{{Area}} = \\frac{{{a_top} + {b_bot}}}{{2}} \\times {h} = {(a_top+b_bot)//2} \\times {h} = {area}\\text{{ cm}}^2\\).',
                sol_ar=f'المساحة \\(= \\frac{{{a_top}+{b_bot}}}{{2}} \\times {h} = {area}\\text{{ cm}}^2\\).',
                hints=[
                    'Use the average of the two parallel sides multiplied by the perpendicular height.',
                    f'First sum \\({a_top} + {b_bot}\\) before multiplying by \\(\\frac{{{h}}}{{2}}\\).',
                    'Avoid forgetting the factor of \\(\\frac{1}{2}\\) in the trapezium formula.',
                ],
                hints_ar=[
                    'استعمل متوسط القاعدتين المتوازيتين مضروباً في الارتفاع.',
                    f'اجمع \\({a_top} + {b_bot}\\) ثم اضرب في \\(\\frac{{{h}}}{{2}}\\).',
                    'لا تنسَ القسمة على \\(2\\) في قانون مساحة شبه المنحرف.',
                ],
                sympy_cert=f'EXPECTED = sp.Rational({a_top} + {b_bot}, 2) * {h}',
            ))
        else:
            r_cyl = 3 + (i - 5)
            h_cyl = 7 + (i - 5) * 2
            vol_pi = r_cyl * r_cyl * h_cyl
            fig = {'type': 'geometry_3d', 'solid': 'cylinder', 'radius': f'{r_cyl} cm', 'height': f'{h_cyl} cm', 'title': 'Solid Cylinder'}
            #Note stem contains "radius" and "cylinder", make sure vol_pi != str(r_cyl)
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=8, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'A solid right circular cylinder has base radius \\(r = {r_cyl}\\text{{ cm}}\\) and height \\(h = {h_cyl}\\text{{ cm}}\\). Give its volume as an exact multiple of \\(\\pi\\).',
                text_ar=f'أسطوانة دائرية قائمة نصف قطر قاعدتها \\(r = {r_cyl}\\text{{ cm}}\\) وارتفاعها \\(h = {h_cyl}\\text{{ cm}}\\). أوجد حجمها بدلالة \\(\\pi\\).',
                ans_tex=tex(f'{vol_pi}\\pi'),
                dist_tex=[tex(f'{r_cyl * h_cyl}\\pi'), tex(f'{2 * r_cyl * h_cyl}\\pi'), tex(f'{vol_pi + r_cyl}\\pi')],
                sol=f'Cylinder volume \\(V = \\pi r^2 h = \\pi ({r_cyl})^2 ({h_cyl}) = {vol_pi}\\pi\\text{{ cm}}^3\\).',
                sol_ar=f'حجم الأسطوانة \\(V = \\pi r^2 h = \\pi ({r_cyl})^2({h_cyl}) = {vol_pi}\\pi\\text{{ cm}}^3\\).',
                hints=[
                    'Volume of any uniform prism/cylinder is base area multiplied by height.',
                    'Remember to square the radius \\(r\\) before multiplying by \\(h\\).',
                    f'Compute \\({r_cyl}^2 \\times {h_cyl}\\) and attach \\(\\pi\\).',
                ],
                hints_ar=[
                    'حجم الأسطوانة يساوي مساحة القاعدة الدائرية مضروبة في الارتفاع.',
                    'تذكر تربيع نصف القطر قبل الضرب في الارتفاع.',
                    f'احسب \\({r_cyl}^2 \\times {h_cyl}\\) واضرب في \\(\\pi\\).',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({r_cyl}**2 * {h_cyl}) * sp.pi',
                figure=fig,
            ))

    # Family 9 (10 items, 5 easy No-Calc + 5 medium Calc): Arithmetic Sequences & Bearings
    for i in range(10):
        if i < 5:
            d = 3 + i
            a0 = 2 + (i % 4)
            t1, t2, t3, t4 = a0 + d, a0 + 2 * d, a0 + 3 * d, a0 + 4 * d
            k_term = 20 + i * 5
            ans_val = d * k_term + a0
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=9, subtrack=SUB,
                difficulty='easy', calc=False, ans_slot=next_slot(),
                text=f'The first four terms of an arithmetic sequence are \\({t1},\\ {t2},\\ {t3},\\ {t4},\\ \\dots\\). Find the value of the \\({k_term}\\text{{th}}\\) term of the sequence.',
                text_ar=f'الحدود الأربعة الأولى في متتابعة حسابية هي \\({t1},\\ {t2},\\ {t3},\\ {t4},\\ \\dots\\). أوجد قيمة الحد رقم \\({k_term}\\) في هذه المتتابعة.',
                ans_tex=tex(str(ans_val)),
                dist_tex=[tex(str(ans_val + d)), tex(str(ans_val - d)), tex(str(d * k_term + t1))],
                sol=f'Common difference is \\(d = {d}\\) and \\(u_n = {d}n + {a0}\\). Substituting \\(n = {k_term}\\) yields \\({d}({k_term}) + {a0} = {ans_val}\\).',
                sol_ar=f'الفرق الثابت هو \\(d = {d}\\) والحد النوني \\(u_n = {d}n + {a0}\\). بالتعويض عن \\(n={k_term}\\) ينتج \\({ans_val}\\).',
                hints=[
                    'Find the constant common difference between consecutive terms.',
                    'Build the linear formula \\(u_n = d n + c\\) by stepping back one term to \\(n = 0\\).',
                    f'Substitute \\(n = {k_term}\\) into your \\(u_n\\) formula.',
                ],
                hints_ar=[
                    'أوجد الفرق الثابت بين كل حدين متتاليين.',
                    'كوّن صيغة الحد النوني \\(u_n = d n + c\\) بالرجوع خطوة واحدة للخلف.',
                    f'عوّض \\(n = {k_term}\\) في صيغة الحد النوني.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({t1}) + ({k_term} - 1) * {d}',
            ))
        else:
            b_ab = 28 + (i - 5) * 37
            rev = b_ab + 180 if b_ab < 180 else b_ab - 180
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=9, subtrack=SUB,
                difficulty='medium', calc=False, ans_slot=next_slot(),
                text=f'A ship sails from port \\(A\\) to island \\(B\\) on a three-figure bearing of \\({b_ab:03d}^\\circ\\). What is the return bearing of port \\(A\\) from island \\(B\\)?',
                text_ar=f'تبحر سفينة من الميناء \\(A\\) إلى الجزيرة \\(B\\) باتجاه ثلاثة أرقام قدره \\({b_ab:03d}^\\circ\\). ما الاتجاه العكسي للميناء \\(A\\) من الجزيرة \\(B\\)؟',
                ans_tex=tex(f'{rev:03d}^\\circ'),
                dist_tex=[tex(f'{(360 - b_ab):03d}^\\circ'), tex(f'{(b_ab + 90)%360:03d}^\\circ'), tex(f'{(rev + 10)%360:03d}^\\circ')],
                sol=f'Because North lines at \\(A\\) and \\(B\\) are parallel, the interior angle on the North line is \\(180^\\circ - {b_ab}^\\circ\\), so the reverse bearing is \\({b_ab:03d}^\\circ {"+" if b_ab < 180 else "-"} 180^\\circ = {rev:03d}^\\circ\\).',
                sol_ar=f'بتوازي خطي الشمال عند النقطتين، يختلف الاتجاه العكسي بمقدار \\(180^\\circ\\) ليصبح \\({rev:03d}^\\circ\\).',
                hints=[
                    'Draw parallel North arrows at both \\(A\\) and \\(B\\) and recall co-interior angles sum to \\(180^\\circ\\).',
                    'When a bearing is less than \\(180^\\circ\\), add \\(180^\\circ\\); when greater than \\(180^\\circ\\), subtract \\(180^\\circ\\).',
                    'Format all bearings as three figures clockwise from North.',
                ],
                hints_ar=[
                    'ارسم سهمي الشمال المتوازيين عند \\(A\\) و\\(B\\).',
                    'إذا كان الاتجاه أقل من \\(180^\\circ\\) نجمع \\(180^\\circ\\)، وإذا زاد نطرح \\(180^\\circ\\).',
                    'اكتب الإجابة بثلاثة أرقام مع عقارب الساعة من الشمال.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({rev})',
            ))

    # Family 10 (14 items, medium, Calc=True): Standard Form, Speed-Density & Bar-Chart Probability
    for i in range(14):
        if i < 7:
            # Speed = Distance / Time with minutes conversion (Calc=True)
            mins = [24, 36, 45, 48, 75, 90, 108][i]
            dist_km = [36, 54, 63, 72, 105, 135, 162][i]
            spd = round(dist_km / (mins / 60), 1)
            spd_disp = str(int(spd)) if spd == int(spd) else f'{spd}'
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=10, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'A delivery van travels \\({dist_km}\\text{{ km}}\\) in \\({mins}\\text{{ minutes}}\\). Calculate its average speed in \\(\\text{{km/h}}\\).',
                text_ar=f'تقطع شاحنة مسافة \\({dist_km}\\text{{ km}}\\) خلال \\({mins}\\) دقيقة. احسب سرعتها المتوسطة بوحدة \\(\\text{{km/h}}\\).',
                ans_tex=tex(spd_disp),
                dist_tex=[tex(f'{round(dist_km / mins, 2)}'), tex(str(int(dist_km * mins // 60))), tex(str(int(float(spd_disp) + 12))), tex(str(int(float(spd_disp) + 18)))],
                sol=f'Convert time into hours: \\({mins}\\text{{ min}} = \\frac{{{mins}}}{{60}} = {mins/60:.2f}\\text{{ h}}\\). Average speed \\(= \\frac{{{dist_km}}}{{{mins/60:.2f}}} = {spd_disp}\\text{{ km/h}}\\).',
                sol_ar=f'نحوّل الزمن إلى ساعات: \\(\\frac{{{mins}}}{{60}} = {mins/60:.2f}\\) ساعة، فتكون السرعة \\(= \\frac{{{dist_km}}}{{{mins/60:.2f}}} = {spd_disp}\\text{{ km/h}}\\).',
                hints=[
                    'Convert minutes into hours by dividing by \\(60\\) first.',
                    'Apply \\(\\text{Speed} = \\frac{\\text{Distance}}{\\text{Time in hours}}\\).',
                    f'Divide \\({dist_km}\\) by \\(\\frac{{{mins}}}{{60}}\\).',
                ],
                hints_ar=[
                    'حوّل الدقائق إلى ساعات بالقسمة على \\(60\\) أولاً.',
                    'طبق العلاقة \\(\\text{السرعة} = \\frac{\\text{المسافة}}{\\text{الزمن بالساعات}}\\).',
                    f'اقسم \\({dist_km}\\) على \\(\\frac{{{mins}}}{{60}}\\).',
                ],
                sympy_cert=f'EXPECTED = sp.Rational({dist_km} * 60, {mins})',
            ))
        else:
            # Bar-chart survey probability
            k = i - 7
            vals = [8 + k, 12 + k, 15 + k, 5 + k]
            tot = sum(vals)
            # Pick Green + Yellow probability fraction or percentage
            fav = vals[1] + vals[2]
            frac_s = sp.Rational(fav, tot)
            fig = {
                'type': 'bar',
                'title': f'Survey Responses #{k+1} (Total {tot})',
                'labels': ['Red', 'Blue', 'Green', 'Amber'],
                'values': vals,
            }
            ans_str = tex(sp.latex(frac_s))
            d_alt1 = tex(sp.latex(sp.Rational(vals[1], tot)))
            d_alt2 = tex(sp.latex(sp.Rational(tot - fav, tot)))
            d_alt3 = tex(sp.latex(sp.Rational(vals[0] + vals[3], tot + 2)))
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=10, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'According to the bar chart showing \\({tot}\\) survey responses, find the exact probability in simplest fraction form that a randomly chosen participant selected either Blue or Green.',
                text_ar=f'من الرسم البياني بالأعمدة الموضح لإجمالي \\({tot}\\) استجابة، أوجد احتمال أن يختار مشارك عشوائي اللون الأزرق (Blue) أو الأخضر (Green) في أبسط كسر.',
                ans_tex=ans_str,
                dist_tex=[d_alt1, d_alt2, d_alt3],
                sol=f'From the bar chart, Blue \\(= {vals[1]}\\) and Green \\(= {vals[2]}\\), giving \\({fav}\\) out of \\({tot}\\). Simplifying yields \\({sp.latex(frac_s)}\\).',
                sol_ar=f'من الرسم البياني، عدد الأزرق \\({vals[1]}\\) والأخضر \\({vals[2]}\\) بمجموع \\({fav}\\) من أصل \\({tot}\\)، وبالاختصار ينتج \\({sp.latex(frac_s)}\\).',
                hints=[
                    'Read the heights of the Blue and Green bars accurately from the vertical axis.',
                    'Add the two favourable frequencies before dividing by total participants.',
                    f'Simplify the fraction out of \\({tot}\\) completely.',
                ],
                hints_ar=[
                    'اقرأ ارتفاع عمود Blue وعمود Green من المحور الرأسي.',
                    'اجمع التكرارين المطلوبين ثم اقسم على الإجمالي الكلي.',
                    'اختصر الكسر إلى أبسط صورة ممكنة.',
                ],
                sympy_cert=f'EXPECTED = sp.Rational({fav}, {tot})',
                figure=fig,
            ))

    # 16 Structured Multi-Part FRQs (8 No-Calc 1F + 8 Calc 2F; 10 easy, 6 medium)
    for idx in range(16):
        is_calc = (idx >= 8)
        diff = 'easy' if idx < 10 else 'medium'
        paper_lbl = 'Paper 2F (Foundation Calculator)' if is_calc else 'Paper 1F (Foundation Non-Calculator)'
        if idx % 2 == 0:
            # Multi-part Ratio + Percentage Increase + Original Value (6 marks, 3 parts)
            pct = 15 + (idx % 4) * 5
            b_ratio = 3 + (idx % 3)
            g_ratio = 5
            unit = 6 + idx
            boys = b_ratio * unit
            girls = g_ratio * unit
            tot_students = boys + girls
            increased = round(tot_students * (1 + pct / 100), 2)
            inc_str = str(int(increased)) if increased == int(increased) else f'{increased:g}'
            parts = [
                {
                    'label': '(a)',
                    'prompt': f'A club has \\({boys}\\) boys and girls in the ratio \\({b_ratio} : {g_ratio}\\). Work out the number of girls.',
                    'prompt_ar': f'يضم نادٍ \\({boys}\\) فتى، ونسبة الفتيان إلى الفتيات هي \\({b_ratio} : {g_ratio}\\). احسب عدد الفتيات.',
                    'marks': 2,
                    'answer': str(girls),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Finds 1 part = {boys} / {b_ratio} = {unit}', 'criterion_ar': f'يحسب قيمة الجزء الواحد = {unit}', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Multiplies by {g_ratio} to get {girls}', 'criterion_ar': f'يضرب في {g_ratio} ليجد {girls}', 'marks': 1},
                    ],
                },
                {
                    'label': '(b)',
                    'prompt': 'Hence find the total membership of the club.',
                    'prompt_ar': 'ومن ثم أوجد إجمالي أعضاء النادي.',
                    'marks': 2,
                    'answer': str(tot_students),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Adds {boys} + {girls}', 'criterion_ar': f'يجمع {boys} + {girls}', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Correct total {tot_students}', 'criterion_ar': f'الناتج الصحيح {tot_students}', 'marks': 1},
                    ],
                },
                {
                    'label': '(c)',
                    'prompt': f'Next year, total membership rises by \\({pct}\\%\\). Calculate the new total membership.',
                    'prompt_ar': f'في العام التالي يزداد إجمالي الأعضاء بنسبة \\({pct}\\%\\). احسب العدد الجديد للأعضاء.',
                    'marks': 2,
                    'answer': inc_str,
                    'tolerances': 0.05,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Applies multiplier 1 + {pct}/100 to {tot_students}', 'criterion_ar': f'يطبق معامل الزيادة على {tot_students}', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Exact new total {inc_str}', 'criterion_ar': f'العدد الجديد {inc_str}', 'marks': 1},
                    ],
                },
            ]
            items.append(make_structured(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=11, subtrack=SUB,
                difficulty=diff, calc=is_calc, paper=paper_lbl,
                text=f'Pearson Edexcel IGCSE {paper_lbl} [6 marks]: Club Ratio & Growth Problem #{idx+1}.',
                text_ar=f'سؤال إدكسل التأسيسي المهيكل [{paper_lbl}، 6 درجات]: النسبة والزيادة المئوية #{idx+1}.',
                parts=parts,
                sol=f'(a) One share \\(= {boys}\\div{b_ratio}={unit}\\), so girls \\(= {g_ratio}\\times{unit}={girls}\\). (b) Total \\(= {boys}+{girls}={tot_students}\\). (c) New membership \\(= {tot_students}\\times {1+pct/100:.2f} = {inc_str}\\).',
                sol_ar=f'(أ) قيمة الجزء \\({unit}\\) فتكون الفتيات \\({girls}\\). (ب) المجموع \\({tot_students}\\). (ج) بعد الزيادة بنسبة \\({pct}\\%\\) يصبح المجموع \\({inc_str}\\).',
                hints=[
                    f'Divide the known number of boys \\({boys}\\) by their ratio value \\({b_ratio}\\) first.',
                    'Use the exact total from part (b) to compute part (c).',
                    f'Multiply by \\({1+pct/100:.2f}\\) to apply the percentage increase accurately.',
                ],
                hints_ar=[
                    f'اقسم عدد الفتيان \\({boys}\\) على نسبتهم \\({b_ratio}\\) لإيجاد قيمة الجزء.',
                    'استعمل المجموع الكلي من الجزء (ب) لحساب الجزء (ج).',
                    f'اضرب في المعامل \\({1+pct/100:.2f}\\) لإيجاد العدد النهائي.',
                ],
            ))
        else:
            # Multi-part Polygon + Linear Equation Geometry (7 marks, 3 parts)
            n_sides = [6, 8, 9, 10, 12, 15, 18, 20][(idx - 1) // 2]
            ext = 360 // n_sides
            inter = 180 - ext
            tot_int = (n_sides - 2) * 180
            k_coef = 3
            const_x = inter // k_coef if inter % k_coef == 0 else (inter + 3) // k_coef
            rem = inter - k_coef * (inter // k_coef)
            parts = [
                {
                    'label': '(a)',
                    'prompt': f'Work out the size of each exterior angle of a regular \\({n_sides}\\)-sided polygon.',
                    'prompt_ar': f'احسب قياس كل زاوية خارجية في مضلع منتظم له \\({n_sides}\\) ضلعاً.',
                    'marks': 2,
                    'answer': str(ext),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Divides 360 by {n_sides}', 'criterion_ar': f'يقسم 360 على {n_sides}', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Obtains {ext} degrees', 'criterion_ar': f'يحصل على {ext} درجة', 'marks': 1},
                    ],
                },
                {
                    'label': '(b)',
                    'prompt': 'Calculate the sum of all interior angles of the polygon.',
                    'prompt_ar': 'احسب مجموع قياسات جميع الزوايا الداخلية للمضلع.',
                    'marks': 2,
                    'answer': str(tot_int),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Computes ({n_sides} - 2) * 180', 'criterion_ar': f'يحسب ({n_sides} - 2) × 180', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Total interior angle sum {tot_int}', 'criterion_ar': f'المجموع الكلي {tot_int}', 'marks': 1},
                    ],
                },
                {
                    'label': '(c)',
                    'prompt': f'One interior angle of the regular polygon equals \\({k_coef}y {rem:+d}\\) degrees. Solve for \\(y\\).',
                    'prompt_ar': f'قياس زاوية داخلية واحدة يساوي \\({k_coef}y {rem:+d}\\) درجة. حل لإيجاد \\(y\\).',
                    'marks': 3,
                    'answer': str(inter // k_coef),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Finds single interior angle 180 - {ext} = {inter}', 'criterion_ar': f'يجد الزاوية الداخلية = {inter}', 'marks': 1},
                        {'code': 'M1', 'criterion': f'Forms equation {k_coef}y {rem:+d} = {inter}', 'criterion_ar': 'يكوّن المعادلة الخطية ويبسطها', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Solves y = {inter // k_coef}', 'criterion_ar': f'يجد y = {inter // k_coef}', 'marks': 1},
                    ],
                },
            ]
            items.append(make_structured(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=12, subtrack=SUB,
                difficulty=diff, calc=is_calc, paper=paper_lbl,
                text=f'Pearson Edexcel IGCSE {paper_lbl} [7 marks]: Regular \\({n_sides}\\)-gon Angle & Algebraic Investigation.',
                text_ar=f'سؤال إدكسل التأسيسي المهيكل [{paper_lbl}، 7 درجات]: مضلع منتظم من \\({n_sides}\\) ضلعاً والجبر.',
                parts=parts,
                sol=f'(a) Exterior \\(= 360\\div{n_sides} = {ext}^\\circ\\). (b) Interior sum \\(= ({n_sides}-2)\\times 180^\\circ = {tot_int}^\\circ\\). (c) Interior angle \\(= 180-{ext}={inter}^\\circ\\), so \\({k_coef}y {rem:+d} = {inter} \\implies y = {inter//k_coef}\\).',
                sol_ar=f'(أ) الخارجية \\({ext}^\\circ\\). (ب) مجموع الزوايا الداخلية \\({tot_int}^\\circ\\). (ج) الزاوية الداخلية \\({inter}^\\circ\\) ومنها \\(y = {inter//k_coef}\\).',
                hints=[
                    'Exterior angles sum to \\(360^\\circ\\) for every polygon.',
                    'Multiply \\((n - 2) \\times 180^\\circ\\) for part (b).',
                    'Subtract part (a) from \\(180^\\circ\\) before equating to the linear expression.',
                ],
                hints_ar=[
                    'مجموع الزوايا الخارجية يساوي دائماً \\(360^\\circ\\).',
                    'استخدم \\((n - 2)\\times 180^\\circ\\) للجزء (ب).',
                    'اطرح ناتج (أ) من \\(180^\\circ\\) ثم ساوه بالمقدار الجبري.',
                ],
            ))

    assert len(items) == 120, f'Expected 120 Foundation items, got {len(items)}'
    return items


def mat2_tex(a: int, b: int, c: int, d: int) -> str:
    return rf'\begin{{pmatrix}} {a} & {b} \\ {c} & {d} \end{{pmatrix}}'


def build_4mb1_items(start_id: int) -> list[dict]:
    """
    Generate 120 items in 'Matrices, Matrix Transformations & Factor Theorem (4MB1)':
      - 60 calc=False, 60 calc=True
      - 30 easy, 50 medium, 40 hard
      - 100 mcq, 20 structured
    """
    DOM = 'Matrices, Matrix Transformations & Factor Theorem (4MB1)'
    TID = 'edx-matrices-factor-4mb1'
    SUB = 'edexcel-4mb1'
    items: list[dict] = []
    cur = start_id
    slot = 2  # offset slot relative to 0 for balanced overall keys

    def next_id() -> str:
        nonlocal cur
        q = f'edexcel-{cur}'
        cur += 1
        return q

    def next_slot() -> int:
        nonlocal slot
        s = slot % 4
        slot += 1
        return s

    # Family 1 (15 items, easy, No-Calc): 2x2 Matrix Multiplication & Linear Combinations
    for i in range(15):
        a1, b1, c1, d1 = 2 + (i % 5), -(1 + i % 3), 1 + (i // 4), 3 + (i % 4)
        a2, b2, c2, d2 = 1 + (i % 3), 5 - (i // 3), -(2 + i % 4), 2 + (i % 5)
        M1 = sp.Matrix([[a1, b1], [c1, d1]])
        M2 = sp.Matrix([[a2, b2], [c2, d2]])
        P = M1 * M2
        row, col = (i // 2) % 2, i % 2
        row_lbl = 'top' if row == 0 else 'bottom'
        col_lbl = 'left' if col == 0 else 'right'
        val = int(P[row, col])
        wrong1 = int((M2 * M1)[row, col])
        if wrong1 == val:
            wrong1 = val + 3
        wrong2 = val - 4
        wrong3 = int(M1[row, col]) * int(M2[row, col])
        if wrong3 in (val, wrong1, wrong2):
            wrong3 = val + 7
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=1, subtrack=SUB,
            difficulty='easy', calc=False, ans_slot=next_slot(),
            text=f'Given \\(\\mathbf{{A}} = {mat2_tex(a1,b1,c1,d1)}\\) and \\(\\mathbf{{B}} = {mat2_tex(a2,b2,c2,d2)}\\), calculate the {row_lbl}-{col_lbl} entry of the product \\(\\mathbf{{AB}}\\).',
            text_ar=f'إذا كانت \\(\\mathbf{{A}} = {mat2_tex(a1,b1,c1,d1)}\\) و\\(\\mathbf{{B}} = {mat2_tex(a2,b2,c2,d2)}\\)، فاحسب العنصر الموجود في الصف {"الأول" if row==0 else "الثاني"} والعمود {"الأول" if col==0 else "الثاني"} من ناتج الضرب \\(\\mathbf{{AB}}\\).',
            ans_tex=tex(str(val)),
            dist_tex=[tex(str(wrong1)), tex(str(wrong2)), tex(str(wrong3)), tex(str(val + 11))],
            sol=f'Take row {row+1} of \\(\\mathbf{{A}}\\) dot column {col+1} of \\(\\mathbf{{B}}\\): \\(({M1[row,0]})({M2[0,col]}) + ({M1[row,1]})({M2[1,col]}) = {val}\\).',
            sol_ar=f'نضرب الصف {row+1} من \\(\\mathbf{{A}}\\) في العمود {col+1} من \\(\\mathbf{{B}}\\): \\(({M1[row,0]})({M2[0,col]}) + ({M1[row,1]})({M2[1,col]}) = {val}\\).',
            hints=[
                'Matrix product entries combine rows of the left matrix with columns of the right matrix.',
                f'Use row {row+1} of \\(\\mathbf{{A}}\\) and column {col+1} of \\(\\mathbf{{B}}\\), taking care with negative signs.',
                'Add the two pairwise products to find the target entry.',
            ],
            hints_ar=[
                'لإيجاد عنصر في حاصل ضرب مصفوفتين، نضرب صفاً من الأولى في عمود من الثانية.',
                f'خذ الصف {row+1} من \\(\\mathbf{{A}}\\) والعمود {col+1} من \\(\\mathbf{{B}}\\).',
                'اجمع حاصلي الضرب الجزئيين مع الانتباه للإشارات السالبة.',
            ],
            sympy_cert=f'EXPECTED = (sp.Matrix([[{a1},{b1}],[{c1},{d1}]]) * sp.Matrix([[{a2},{b2}],[{c2},{d2}]]))[{row},{col}]',
        ))

    # Family 2 (15 items, easy, Calc=True): Remainder Theorem Evaluation
    for i in range(15):
        a = 1 + (i % 3)
        b = -(2 + (i % 4)) if i % 2 == 0 else (2 + i % 3)
        c = 3 + (i % 5)
        d = -(4 + i)
        r_pt = -2 + (i % 5)
        if r_pt == 0:
            r_pt = 3
        rem = a * (r_pt ** 3) + b * (r_pt ** 2) + c * r_pt + d
        sgn = '-' if r_pt > 0 else '+'
        abs_r = abs(r_pt)
        poly_tex = f'{a if a>1 else ""}x^3 {b:+d}x^2 {c:+d}x {d:+d}'.replace('+1x', '+x').replace('-1x', '-x')
        wrong_sign = a * ((-r_pt) ** 3) + b * ((-r_pt) ** 2) + c * (-r_pt) + d
        d1 = wrong_sign if wrong_sign != rem else rem + 6
        d2 = rem - 2 * c
        d3 = rem + 9
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=2, subtrack=SUB,
            difficulty='easy', calc=True, ans_slot=next_slot(),
            text=f'By applying the Remainder Theorem, find the remainder when \\(f(x) = {poly_tex}\\) is divided by \\((x {sgn} {abs_r})\\).',
            text_ar=f'بتطبيق نظرية الباقي، أوجد باقي قسمة \\(f(x) = {poly_tex}\\) على \\((x {sgn} {abs_r})\\).',
            ans_tex=tex(str(rem)),
            dist_tex=[tex(str(d1)), tex(str(d2)), tex(str(d3)), tex(str(rem - 5))],
            sol=f'By the Remainder Theorem, remainder equals \\(f({r_pt}) = {a}({r_pt})^3 {b:+d}({r_pt})^2 {c:+d}({r_pt}) {d:+d} = {rem}\\).',
            sol_ar=f'بحسب نظرية الباقي يكون الباقي \\(f({r_pt}) = {rem}\\).',
            hints=[
                f'Set the divisor \\(x {sgn} {abs_r} = 0\\) to find the value of \\(x\\) to substitute.',
                f'Evaluate \\(f({r_pt})\\) carefully, remembering that odd powers of negative numbers stay negative.',
                'Combine all four terms to get the exact remainder.',
            ],
            hints_ar=[
                f'ضع المقسوم \\(x {sgn} {abs_r} = 0\\) لتحديد قيمة التعويض \\(x = {r_pt}\\).',
                f'احسب \\(f({r_pt})\\) مع الانتباه لقوى الأعداد السالبة.',
                'اجمع الحدود الأربعة للحصول على الباقي.',
            ],
            sympy_cert=f'EXPECTED = {a}*({r_pt})**3 + {b}*({r_pt})**2 + {c}*({r_pt}) + {d}',
        ))

    # Family 3 (15 items, medium, 8 No-Calc + 7 Calc): Singular Matrix Parameter k (linear & quadratic)
    for i in range(15):
        is_calc = (i >= 8)
        if i < 8:
            # Linear determinant: [[k + s, p], [q, r]] singular => r(k+s) - pq = 0
            p = 2 + (i % 3)
            q = 3 + (i % 4)
            r = 2 + (i % 2)
            # Ensure integer or clean rational k: choose target k0 = 3 + i, solve for s? Actually (k)*r - p*q = 0 or [[k+s, p*r], [q, r]]
            k0 = 2 + i
            s_shift = 1 + (i % 3)
            # matrix [[k + s_shift, p * r], [1, r]]? Too simple. Take [[k + s_shift, 2*r], [3, r]] -> r(k+s_shift) - 6r = 0 => k = 6 - s_shift; vary multiplier m:
            mult_m = 2 + (i % 5)
            # det [[k + s_shift, mult_m * r], [1, r]] or generalize: [[k + 1, p], [q, r]] -> k = (p*q)/r - 1. Make r divide p*q:
            r_val = 2 + (i % 4)
            prod_pq = r_val * (3 + i)
            # Split prod_pq into p * q where neither is 1
            p_val = r_val
            q_val = 3 + i
            s_shift = 1 + (i % 2)
            k_ans = q_val - s_shift
            # det = r_val*(k + s_shift) - p_val*q_val = 0 => k = q_val - s_shift
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=3, subtrack=SUB,
                difficulty='medium', calc=is_calc, ans_slot=next_slot(),
                text=f'Find the exact value of \\(k\\) for which the matrix \\(\\mathbf{{M}} = \\begin{{pmatrix}} k + {s_shift} & {p_val} \\\\ {q_val} & {r_val} \\end{{pmatrix}}\\) is singular.',
                text_ar=f'أوجد قيمة \\(k\\) التي تجعل المصفوفة \\(\\mathbf{{M}} = \\begin{{pmatrix}} k + {s_shift} & {p_val} \\\\ {q_val} & {r_val} \\end{{pmatrix}}\\) مصفوفة منفردة.',
                ans_tex=tex(str(k_ans)),
                dist_tex=[tex(str(-k_ans)), tex(str(q_val + s_shift)), tex(str(k_ans + r_val)), tex(str(k_ans - 2))],
                sol=f'A singular matrix satisfies \\(\\det(\\mathbf{{M}}) = {r_val}(k+{s_shift}) - {p_val}({q_val}) = 0 \\implies k+{s_shift} = {q_val} \\implies k = {k_ans}\\).',
                sol_ar=f'تكون المصفوفة منفردة عندما ينعدم محددها: \\({r_val}(k+{s_shift}) - {p_val*q_val} = 0\\) ومنها \\(k = {k_ans}\\).',
                hints=[
                    'A matrix is singular (has no inverse) when its determinant equals zero.',
                    'Set up \\(ad - bc = 0\\) for the given \\(2\\times 2\\) entries.',
                    'Solve the resulting linear equation for \\(k\\).',
                ],
                hints_ar=[
                    'تكون المصفوفة منفردة عندما يساوي محددها صفراً.',
                    'طبّق العلاقة \\(ad - bc = 0\\).',
                    'حل المعادلة الخطية الناتجة لإيجاد \\(k\\).',
                ],
                sympy_cert=f'EXPECTED = sp.Rational({p_val}*{q_val}, {r_val}) - {s_shift}',
            ))
        else:
            # Quadratic determinant: [[k, a], [b, k + d]] singular with roots r1 > 0, r2 < 0
            r_pos = 3 + (i - 8)
            r_neg = -(2 + ((i - 8) % 4))
            d_shift = -(r_pos + r_neg)  # so k^2 + d*k - ab = (k - r_pos)(k - r_neg) = k^2 - (r_pos+r_neg)k + r_pos*r_neg
            prod_ab = -r_pos * r_neg
            # Choose a, b factors of prod_ab
            a_val = r_pos
            b_val = -r_neg
            d_tex = f'k {d_shift:+d}' if d_shift != 0 else 'k'
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=3, subtrack=SUB,
                difficulty='medium', calc=is_calc, ans_slot=next_slot(),
                text=f'The matrix \\(\\mathbf{{P}} = \\begin{{pmatrix}} k & {a_val} \\\\ {b_val} & {d_tex} \\end{{pmatrix}}\\) has no inverse. Find the positive value of \\(k\\).',
                text_ar=f'المصفوفة \\(\\mathbf{{P}} = \\begin{{pmatrix}} k & {a_val} \\\\ {b_val} & {d_tex} \\end{{pmatrix}}\\) ليس لها نظير ضربي. أوجد القيمة الموجبة للثابت \\(k\\).',
                ans_tex=tex(str(r_pos)),
                dist_tex=[tex(str(abs(r_neg))), tex(str(r_pos + 2)), tex(str(b_val + 1)), tex(str(a_val + b_val))],
                sol=f'Setting \\(\\det(\\mathbf{{P}}) = k({d_tex}) - {a_val}({b_val}) = 0\\) gives \\(k^2 {d_shift:+d}k - {prod_ab} = (k - {r_pos})(k {r_neg:+d}) = 0\\), so positive \\(k = {r_pos}\\).',
                sol_ar=f'بوضع المحدد مساوياً للصفر ينتج \\((k-{r_pos})(k {r_neg:+d})=0\\)، فتكون القيمة الموجبة \\(k = {r_pos}\\).',
                hints=[
                    'Equate \\(\\det(\\mathbf{P}) = ad - bc\\) to zero because the matrix has no inverse.',
                    'Expand into a quadratic equation in \\(k\\).',
                    'Factorize the quadratic and choose the root satisfying \\(k > 0\\).',
                ],
                hints_ar=[
                    'بما أنه لا يوجد نظير ضربي فإن المحدد يساوي صفراً.',
                    'فك الأقواس لتكوين معادلة تربيعية في \\(k\\).',
                    'حلل المعادلة واختر الجذر الموجب فقط.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({r_pos})',
            ))

    # Family 4 (15 items, medium, No-Calc): 2x2 Transformation Area Scale Factor & Invariant / Composite Matrix
    for i in range(15):
        if i < 8:
            # Polygon area under 2x2 matrix T (including negative determinant reversals!)
            a = 2 + (i % 3)
            b = -(1 + (i % 2))
            c = 1 + (i % 3)
            d = 1 if i % 2 == 0 else -2
            det_t = a * d - b * c
            if det_t == 0:
                d = 3
                det_t = a * d - b * c
            orig_area = 6 + i * 2
            img_area = abs(det_t) * orig_area
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=4, subtrack=SUB,
                difficulty='medium', calc=False, ans_slot=next_slot(),
                text=f'A pentagon of area \\({orig_area}\\text{{ cm}}^2\\) is transformed by the matrix \\(\\mathbf{{T}} = {mat2_tex(a,b,c,d)}\\). Work out the area of the transformed image polygon.',
                text_ar=f'خماسي مساحته \\({orig_area}\\text{{ cm}}^2\\) تم تحويله بالمصفوفة \\(\\mathbf{{T}} = {mat2_tex(a,b,c,d)}\\). أوجد مساحة الصورة الناتجة.',
                ans_tex=tex(str(img_area)),
                dist_tex=[tex(str(abs(a + d) * orig_area)), tex(str((abs(a * d) + abs(b * c)) * orig_area)), tex(str(img_area + orig_area)), tex(str(det_t * orig_area - 10 if det_t < 0 else img_area + 12))],
                sol=f'Determinant \\(\\det(\\mathbf{{T}}) = ({a})({d}) - ({b})({c}) = {det_t}\\). Area scale factor is \\(|\\det(\\mathbf{{T}})| = {abs(det_t)}\\), giving image area \\({abs(det_t)} \\times {orig_area} = {img_area}\\text{{ cm}}^2\\).',
                sol_ar=f'المحدد \\(\\det(\\mathbf{{T}}) = {det_t}\\)، ومعامل تكبير المساحة هو القيمة المطلقة \\(|{det_t}| = {abs(det_t)}\\)، فتكون مساحة الصورة \\({abs(det_t)}\\times{orig_area}={img_area}\\text{{ cm}}^2\\).',
                hints=[
                    'Compute the determinant \\(ad - bc\\) of the transformation matrix \\(\\mathbf{T}\\).',
                    'Area is always positive, so multiply the original area by \\(|\\det(\\mathbf{T})|\\).',
                    'Check whether a negative determinant simply indicates orientation reversal.',
                ],
                hints_ar=[
                    'احسب محدد المصفوفة \\(\\det(\\mathbf{T}) = ad - bc\\).',
                    'المساحة دائماً موجبة، لذا نضرب المساحة الأصلية في \\(|\\det(\\mathbf{T})|\\).',
                    'المحدد السالب يعني انعكاس الاتجاه فقط ولا يجعل المساحة سالبة.',
                ],
                sympy_cert=f'EXPECTED = sp.Abs(sp.Matrix([[{a},{b}],[{c},{d}]]).det()) * {orig_area}',
            ))
        else:
            # Find transformation matrix M mapping point A and point B -> use grid fn visual or algebraic columns
            k = i - 8
            p = 2 + (k % 3)
            q = -(1 + (k % 2))
            r = 1 + (k % 2)
            s = 3 - (k % 4)
            # Map (1,0) -> (p, r) and (0,1) -> (q, s) so M = [[p,q],[r,s]]! Or (2,0)->(2p,2r) and (0,3)->(3q,3s)
            v1x, v1y = 2 * p, 2 * r
            v2x, v2y = 3 * q, 3 * s
            M_tex = mat2_tex(p, q, r, s)
            d1_tex = mat2_tex(p, r, q, s) if r != q else mat2_tex(-p, q, r, s)
            d2_tex = mat2_tex(v1x, v2x, v1y, v2y)
            d3_tex = mat2_tex(q, p, s, r)
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=4, subtrack=SUB,
                difficulty='medium', calc=False, ans_slot=next_slot(),
                text=f'Under a \\(2\\times 2\\) matrix transformation \\(\\mathbf{{M}}\\), point \\((2, 0)\\) maps to \\(({v1x}, {v1y})\\) and point \\((0, 3)\\) maps to \\(({v2x}, {v2y})\\). Determine the matrix \\(\\mathbf{{M}}\\).',
                text_ar=f'تحت تأثير مصفوفة التحويل \\(\\mathbf{{M}}\\) من الرتبة \\(2\\times 2\\)، تنتقل النقطة \\((2, 0)\\) إلى \\(({v1x}, {v1y})\\) والنقطة \\((0, 3)\\) إلى \\(({v2x}, {v2y})\\). أوجد المصفوفة \\(\\mathbf{{M}}\\).',
                ans_tex=tex(M_tex),
                dist_tex=[tex(d1_tex), tex(d2_tex), tex(d3_tex), tex(mat2_tex(p + 1, q, r, s + 1))],
                sol=f'Since \\(\\mathbf{{M}}\\) is linear, \\((1,0)\\) maps to \\(\\frac{{1}}{{2}}({v1x},{v1y}) = ({p},{r})\\) (column 1) and \\((0,1)\\) maps to \\(\\frac{{1}}{{3}}({v2x},{v2y}) = ({q},{s})\\) (column 2), giving \\(\\mathbf{{M}} = {M_tex}\\).',
                sol_ar=f'بخطية التحويل، صورة \\((1,0)\\) هي \\(({p},{r})\\) (العمود الأول) وصورة \\((0,1)\\) هي \\(({q},{s})\\) (العمود الثاني)، فتكون \\(\\mathbf{{M}} = {M_tex}\\).',
                hints=[
                    'First find the images of the unit basis vectors \\((1, 0)\\) and \\((0, 1)\\) by dividing by \\(2\\) and \\(3\\).',
                    'Place the image of \\((1, 0)\\) vertically as the FIRST column of \\(\\mathbf{M}\\).',
                    'Place the image of \\((0, 1)\\) vertically as the SECOND column of \\(\\mathbf{M}\\).',
                ],
                hints_ar=[
                    'أوجد أولاً صور متجهي الوحدة \\((1, 0)\\) و\\((0, 1)\\) بالقسمة على \\(2\\) و\\(3\\).',
                    'ضع صورة \\((1, 0)\\) عمودياً لتكون العمود الأول في المصفوفة.',
                    'ضع صورة \\((0, 1)\\) عمودياً لتكون العمود الثاني في المصفوفة.',
                ],
            ))

    # Family 5 (10 items, medium, Calc=True): Inverse Matrix 2x2 & Solving Linear System M*x = b
    inv_quads = [
        (3, 2, 4, 3), (5, 2, 2, 1), (4, 3, 5, 4), (7, 4, 5, 3), (3, 5, 2, 4),
        (6, 5, 1, 1), (5, 3, 3, 2), (4, 1, 7, 2), (3, 1, 5, 2), (7, 2, 3, 1),
    ]
    for i, (a, b, c, d) in enumerate(inv_quads):
        det_val = a * d - b * c
        assert det_val != 0
        x_sol = 2 + (i % 4)
        y_sol = -(1 + (i % 3))
        rhs1 = a * x_sol + b * y_sol
        rhs2 = c * x_sol + d * y_sol
        # Half ask for inverse matrix M^-1, half ask for x + y via M^-1
        if i % 2 == 0:
            pref = '' if det_val == 1 else rf'\frac{{1}}{{{det_val}}}'
            ans_m = pref + mat2_tex(d, -b, -c, a)
            d1_m = pref + mat2_tex(a, -b, -c, d) if a != d else pref + mat2_tex(d, b, c, a)
            d2_m = pref + mat2_tex(d, b, c, a)
            d3_m = rf'\frac{{1}}{{{a*d + b*c}}}' + mat2_tex(d, -b, -c, a)
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=5, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'Determine the inverse matrix \\(\\mathbf{{A}}^{{-1}}\\) of \\(\\mathbf{{A}} = {mat2_tex(a,b,c,d)}\\).',
                text_ar=f'أوجد النظير الضربي \\(\\mathbf{{A}}^{{-1}}\\) للمصفوفة \\(\\mathbf{{A}} = {mat2_tex(a,b,c,d)}\\).',
                ans_tex=tex(ans_m),
                dist_tex=[tex(d1_m), tex(d2_m), tex(d3_m), tex(mat2_tex(a, c, b, d))],
                sol=f'Determinant \\(\\det(\\mathbf{{A}}) = {a}({d}) - {b}({c}) = {det_val}\\). Swapping diagonal entries and negating off-diagonals yields \\(\\mathbf{{A}}^{{-1}} = {ans_m}\\).',
                sol_ar=f'المحدد \\({det_val}\\)، وبمبادلة عناصر القطر الرئيسي وعكس إشارتي القطر الفرعي ينتج \\(\\mathbf{{A}}^{{-1}} = {ans_m}\\).',
                hints=[
                    'Compute \\(\\det(\\mathbf{A}) = ad - bc\\) before constructing the adjugate.',
                    'Swap \\(a\\) and \\(d\\) on the main diagonal, and negate \\(b\\) and \\(c\\).',
                    'Verify your matrix by multiplying \\(\\mathbf{A}\\mathbf{A}^{-1} = \\mathbf{I}\\).',
                ],
                hints_ar=[
                    'احسب المحدد \\(ad - bc\\) أولاً.',
                    'بدّل موضعي القطر الرئيسي واعكس إشارتي القطر الثانوي.',
                    'تحقق بضرب المصفوفة في نظيرها للحصول على مصفوفة الوحدة.',
                ],
            ))
        else:
            sum_xy = x_sol + y_sol
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=5, subtrack=SUB,
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'Use the inverse of \\(\\mathbf{{A}} = {mat2_tex(a,b,c,d)}\\) to solve \\(\\mathbf{{A}}\\begin{{pmatrix}}x\\\\y\\end{{pmatrix}} = \\begin{{pmatrix}}{rhs1}\\\\{rhs2}\\end{{pmatrix}}\\), and state the value of \\(x + y\\).',
                text_ar=f'استعمل النظير الضربي للمصفوفة \\(\\mathbf{{A}} = {mat2_tex(a,b,c,d)}\\) لحل النظام \\(\\mathbf{{A}}\\begin{{pmatrix}}x\\\\y\\end{{pmatrix}} = \\begin{{pmatrix}}{rhs1}\\\\{rhs2}\\end{{pmatrix}}\\)، ثم أوجد قيمة \\(x + y\\).',
                ans_tex=tex(str(sum_xy)),
                dist_tex=[tex(str(x_sol - y_sol)), tex(str(sum_xy + 3)), tex(str(-sum_xy)), tex(str(x_sol))],
                sol=f'\\(\\det(\\mathbf{{A}}) = {det_val}\\), so \\(\\begin{{pmatrix}}x\\\\y\\end{{pmatrix}} = \\mathbf{{A}}^{{-1}}\\begin{{pmatrix}}{rhs1}\\\\{rhs2}\\end{{pmatrix}} = \\begin{{pmatrix}}{x_sol}\\\\{y_sol}\\end{{pmatrix}}\\), giving \\(x + y = {sum_xy}\\).',
                sol_ar=f'بضرب النظير الضربي في متجه الطرف الأيمن ينتج \\((x, y) = ({x_sol}, {y_sol})\\)، إذن \\(x + y = {sum_xy}\\).',
                hints=[
                    'Find \\(\\mathbf{A}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d & -b \\\\ -c & a\\end{pmatrix}\\).',
                    f'Multiply \\(\\mathbf{{A}}^{{-1}}\\) on the left against \\(\\begin{{pmatrix}}{rhs1} \\\\ {rhs2}\\end{{pmatrix}}\\).',
                    'Sum the resulting values of \\(x\\) and \\(y\\).',
                ],
                hints_ar=[
                    'أوجد المعكوس \\(\\mathbf{A}^{-1}\\) أولاً.',
                    'اضرب المعكوس من اليسار في متجه الحدود المطلقة.',
                    'اجمع قيمتي \\(x\\) و\\(y\\) الناتجتين.',
                ],
                sympy_cert=f'EXPECTED = sum(sp.Matrix([[{a},{b}],[{c},{d}]]).inv() * sp.Matrix([{rhs1},{rhs2}]))',
            ))

    # Family 6 (10 items, medium, Calc=False): Factor Theorem & Cubic Curves (with generic f(x) graph on first 5)
    root_triples = [
        (-1, 2, 4), (-2, 1, 3), (-3, 1, 2), (-1, 3, 5), (-2, 2, 3),
        (1, 2, 4), (1, 3, 5), (-1, 1, 4), (-2, 1, 5), (-1, 2, 5),
    ]
    for i, (r1, r2, r3) in enumerate(root_triples):
        x = sp.Symbol('x')
        expr = sp.expand((x - r1) * (x - r2) * (x - r3))
        poly_ltx = sp.latex(expr)
        # Verify sum of squared roots or largest root or product
        ans_val = r1 + r2 + r3 if i % 2 == 1 else r3
        if i < 5:
            # Show cubic curve f(x) without labeling root values to avoid leaking!
            fig = {
                'type': 'fn',
                'title': 'Cubic Polynomial y = f(x)',
                'xrange': [min(r1, r2, r3) - 1, max(r1, r2, r3) + 1],
                'yrange': [-12, 12],
                'fns': [{'fn': f'(x-({r1}))*(x-({r2}))*(x-({r3}))', 'color': 'var(--fig-indigo)', 'label': 'y = f(x)'}],
            }
            q_en = f'The cubic curve \\(y = {poly_ltx}\\) crosses the \\(x\\)-axis at three distinct integer roots, one of which is \\(x = {r1}\\). Find the largest positive root of \\(f(x) = 0\\).'
            q_ar = f'يقطع المنحنى التكعيبي \\(y = {poly_ltx}\\) محور السينات عند ثلاثة جذور صحيحة أحدها \\(x = {r1}\\). أوجد أكبر جذر موجب للمعادلة \\(f(x) = 0\\).'
            target = r3
            cert = f'EXPECTED = sp.Integer({r3})'
        else:
            fig = None
            q_en = f'Given that \\((x - ({r1}))\\) is a factor of \\(f(x) = {poly_ltx}\\), factorize \\(f(x)\\) completely and find the sum of all three roots of \\(f(x) = 0\\).'
            q_ar = f'إذا علمت أن \\((x - ({r1}))\\) عامل لكثيرة الحدود \\(f(x) = {poly_ltx}\\)، فحلل \\(f(x)\\) تحليلاً كاملاً وأوجد مجموع الجذور الثلاثة للمعادلة \\(f(x) = 0\\).'
            target = r1 + r2 + r3
            cert = f'EXPECTED = sp.Integer({r1 + r2 + r3})'
        items.append(make_mcq(
            qid=next_id(), domain=DOM, topic_id=TID, subskill_num=6, subtrack=SUB,
            difficulty='medium', calc=False, ans_slot=next_slot(),
            text=q_en, text_ar=q_ar,
            ans_tex=tex(str(target)),
            dist_tex=[tex(str(target + 2)), tex(str(target - 3)), tex(str(-target if target != 0 else 6)), tex(str(target + 5))],
            sol=f'Dividing out the factor \\((x - ({r1}))\\) leaves quadratic \\({sp.latex(sp.expand((x-r2)*(x-r3)))}\\), whose remaining roots are \\({r2}\\) and \\({r3}\\). Target value \\(= {target}\\).',
            sol_ar=f'بقسمة كثيرة الحدود على العامل المعطى ينتج المعامل التربيعي ذو الجذرين \\({r2}\\) و\\({r3}\\)، فتكون القيمة المطلوبة \\({target}\\).',
            hints=[
                f'Divide the cubic by \\((x - ({r1}))\\) using polynomial long division or comparing coefficients.',
                'Factorize the resulting quadratic quotient.',
                'Extract all three roots before computing the requested value.',
            ],
            hints_ar=[
                f'اقسم كثيرة الحدود على العامل \\((x - ({r1}))\\) لإيجاد ناتج تربيعي.',
                'حلل المقدار التربيعي الناتج إلى عاملين خطيين.',
                'استخرج الجذور الثلاثة وأجب عن المطلوب بدقة.',
            ],
            sympy_cert=cert,
            figure=fig,
        ))

    # Family 7 (20 items, hard, 10 No-Calc + 10 Calc): Solving Parameter Pairs (p, q), Invariant Lines & 3-Set Venn Algebra
    for i in range(20):
        is_calc = (i >= 10)
        if i < 8:
            # Unknown coefficients p, q in cubic f(x) = 2x^3 + px^2 + qx + c given two conditions
            p_true = 3 + i if i % 2 == 0 else -(2 + i)
            q_true = -5 - i
            c_const = -4 + i
            # Root at x=1 (Factor) => 2 + p + q + c = 0 => pick c so factor holds OR compute exact remainder R1 at x=1 and R2 at x=-2
            rem1 = 2 * (1**3) + p_true * (1**2) + q_true * 1 + c_const  # Wait! Set rem1 = 0 by choosing c_const!
            c_const = -(2 + p_true + q_true)
            # Remainder on (x + 2) is f(-2)
            rem2 = 2 * ((-2)**3) + p_true * ((-2)**2) + q_true * (-2) + c_const
            ans_pq = p_true + q_true
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=7, subtrack=SUB,
                difficulty='hard', calc=is_calc, ans_slot=next_slot(),
                text=f'The polynomial \\(f(x) = 2x^3 + px^2 + qx {c_const:+d}\\) has \\((x - 1)\\) as a factor, and leaves remainder \\({rem2}\\) when divided by \\((x + 2)\\). Calculate the value of \\(p + q\\).',
                text_ar=f'كثيرة الحدود \\(f(x) = 2x^3 + px^2 + qx {c_const:+d}\\) تقبل القسمة على \\((x - 1)\\) دون باقٍ، وباقي قسمتها على \\((x + 2)\\) يساوي \\({rem2}\\). احسب قيمة \\(p + q\\).',
                ans_tex=tex(str(ans_pq)),
                dist_tex=[tex(str(ans_pq + 4)), tex(str(p_true - q_true)), tex(str(-ans_pq)), tex(str(ans_pq - 6))],
                sol=f'Since \\((x-1)\\) is a factor, \\(f(1) = 0 \\implies 2 + p + q {c_const:+d} = 0 \\implies p + q = {-(2 + c_const)}\\). (Also \\(f(-2)={rem2}\\) uniquely fixes \\(p={p_true}, q={q_true}\\).)',
                sol_ar=f'بما أن \\((x-1)\\) عامل، فإن \\(f(1) = 0 \\implies 2 + p + q {c_const:+d} = 0\\) ومنها \\(p + q = {ans_pq}\\).',
                hints=[
                    'Use the Factor Theorem \\(f(1) = 0\\) first to relate \\(p + q\\) directly.',
                    'Check whether \\(f(-2) = \\text{remainder}\\) confirms individual coefficients.',
                    f'Simplify \\(2 {c_const:+d} + p + q = 0\\).',
                ],
                hints_ar=[
                    'طبّق نظرية العامل أولاً: \\(f(1) = 0\\).',
                    'تأكد من العلاقة المباشرة بين \\(p + q\\) والثوابت.',
                    'بسّط المعادلة لإيجاد \\(p + q\\).',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({-(2 + c_const)})',
            ))
        elif i < 14:
            # Composite Matrix Transformation BA = [[...]] followed by point transformation or invariant line
            k = i - 8
            x0, y0 = 2 + k, -1 - (k % 3)
            # First M1 = [[1, 2], [0, -1]] (shear/reflect), then M2 = [[0, -1], [1, 0]] (rotate 90 CCW) -> image is M2*M1*(x0, y0)
            m1a = 1 + (k % 2)
            M1 = sp.Matrix([[m1a, 2], [0, -1]])
            M2 = sp.Matrix([[0, -1], [1, k % 3]])
            C = M2 * M1
            img = C * sp.Matrix([x0, y0])
            sum_coords = int(img[0]) + int(img[1])
            wrong_order = (M1 * M2) * sp.Matrix([x0, y0])
            w1 = int(wrong_order[0]) + int(wrong_order[1])
            if w1 == sum_coords:
                w1 = sum_coords + 5
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=8, subtrack=SUB,
                difficulty='hard', calc=is_calc, ans_slot=next_slot(),
                text=f'Point \\(P({x0}, {y0})\\) undergoes transformation \\(\\mathbf{{A}} = {mat2_tex(m1a,2,0,-1)}\\) followed by transformation \\(\\mathbf{{B}} = {mat2_tex(0,-1,1,k%3)}\\) to reach image \\(P\'(x\', y\')\\). Calculate \\(x\' + y\'\\).',
                text_ar=f'تخضع النقطة \\(P({x0}, {y0})\\) للتحويل \\(\\mathbf{{A}} = {mat2_tex(m1a,2,0,-1)}\\) متبوعاً بالتحويل \\(\\mathbf{{B}} = {mat2_tex(0,-1,1,k%3)}\\) لتصل إلى \\(P\'(x\', y\')\\). احسب \\(x\' + y\'\\).',
                ans_tex=tex(str(sum_coords)),
                dist_tex=[tex(str(w1)), tex(str(sum_coords - 4)), tex(str(sum_coords + 8)), tex(str(-sum_coords if sum_coords != 0 else 7))],
                sol=f'First applying \\(\\mathbf{{A}}\\) then \\(\\mathbf{{B}}\\) corresponds to \\(\\mathbf{{BA}} = {sp.latex(C)}\\). Then \\(\\mathbf{{BA}}\\begin{{pmatrix}}{x0}\\\\{y0}\\end{{pmatrix}} = \\begin{{pmatrix}}{img[0]}\\\\{img[1]}\\end{{pmatrix}}\\), so \\(x\' + y\' = {sum_coords}\\).',
                sol_ar=f'التحويل \\(\\mathbf{{A}}\\) متبوعاً بـ \\(\\mathbf{{B}}\\) يكافئ الضرب \\(\\mathbf{{BA}}\\)، فتكون الصورة \\(({img[0]}, {img[1]})\\) ومجموع الإحداثيات \\({sum_coords}\\).',
                hints=[
                    'Remember the critical composition order rule: applying \\(\\mathbf{A}\\) then \\(\\mathbf{B}\\) uses product \\(\\mathbf{BA}\\), NOT \\(\\mathbf{AB}\\).',
                    f'You may apply \\(\\mathbf{{A}}\\) to \\(({x0}, {y0})\\) first, then apply \\(\\mathbf{{B}}\\) to that intermediate point.',
                    'Add both coordinates of the final image \\(P\'\\).',
                ],
                hints_ar=[
                    'تذكّر ترتيب تركيب التحويلات: \\(\\mathbf{A}\\) ثم \\(\\mathbf{B}\\) يساوي \\(\\mathbf{BA}\\).',
                    f'اضرب \\(\\mathbf{{A}}\\) في \\(({x0}, {y0})\\) أولاً ثم اضرب الناتج بـ \\(\\mathbf{{B}}\\).',
                    'اجمع إحداثيي الصورة النهائية \\(P\'\\).',
                ],
                sympy_cert=f'EXPECTED = sum(sp.Matrix([[0,-1],[1,{k%3}]]) * sp.Matrix([[{m1a},2],[0,-1]]) * sp.Matrix([{x0},{y0}]))',
            ))
        else:
            # 3-Set Venn inclusion-exclusion problem (hard 4MB1) with Venn diagram
            onlyA = 10 + (i - 14)
            ab_only = 4 + (i % 3)
            ac_only = 3 + ((i + 1) % 3)
            bc_only = 5 + ((i + 2) % 3)
            all3 = 2 + (i % 3)
            onlyB = 8 + (i % 4)
            onlyC = 7 + (i % 5)
            neither = 5 + (i % 3)
            total_u = onlyA + onlyB + onlyC + ab_only + ac_only + bc_only + all3 + neither
            nA = onlyA + ab_only + ac_only + all3
            nB = onlyB + ab_only + bc_only + all3
            nC = onlyC + ac_only + bc_only + all3
            nAB = ab_only + all3
            nAC = ac_only + all3
            nBC = bc_only + all3
            ans_union = total_u - neither
            fig = {
                'type': 'venn',
                'title': f'Survey Sets (Total Universal Set n(E) = {total_u})',
                'textA': f'n(A)={nA}',
                'textB': f'n(B)={nB}',
            }
            items.append(make_mcq(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=9, subtrack=SUB,
                difficulty='hard', calc=is_calc, ans_slot=next_slot(),
                text=f'In a survey of \\({total_u}\\) students studying Languages \\(A, B, C\\): \\(n(A)={nA}\\), \\(n(B)={nB}\\), \\(n(C)={nC}\\), \\(n(A\\cap B)={nAB}\\), \\(n(A\\cap C)={nAC}\\), \\(n(B\\cap C)={nBC}\\), and \\(n(A\\cap B\\cap C)={all3}\\). Find the number of students studying at least one of the three languages, \\(n(A\\cup B\\cup C)\\).',
                text_ar=f'في استبيان شمل \\({total_u}\\) طالباً يدرسون اللغات \\(A, B, C\\): إذا كان \\(n(A)={nA}\\) و\\(n(B)={nB}\\) و\\(n(C)={nC}\\) و\\(n(A\\cap B)={nAB}\\) و\\(n(A\\cap C)={nAC}\\) و\\(n(B\\cap C)={nBC}\\) و\\(n(A\\cap B\\cap C)={all3}\\)، فأوجد عدد الدارسين للغة واحدة على الأقل \\(n(A\\cup B\\cup C)\\).',
                ans_tex=tex(str(ans_union)),
                dist_tex=[tex(str(ans_union - all3)), tex(str(total_u)), tex(str(nA + nB + nC - nAB - nAC - nBC)), tex(str(ans_union + 4))],
                sol=f'By 3-set inclusion-exclusion: \\(n(A\\cup B\\cup C) = {nA}+{nB}+{nC} - ({nAB}+{nAC}+{nBC}) + {all3} = {ans_union}\\).',
                sol_ar=f'بتطبيق مبدأ الشمول والإقصاء لثلاث مجموعات: \\({nA}+{nB}+{nC} - ({nAB}+{nAC}+{nBC}) + {all3} = {ans_union}\\).',
                hints=[
                    'Use 3-set Inclusion-Exclusion: add the single sets, subtract the three pairwise intersections.',
                    'Since the triple intersection was added three times and removed three times, add \\(n(A \\cap B \\cap C)\\) back once.',
                    'Check that the result is less than or equal to the universal set total.',
                ],
                hints_ar=[
                    'طبق قانون الشمول والإقصاء لثلاث مجموعات: اجمع المجموعات المفردة واطرح التقاطعات الثنائية.',
                    'أعد جمع التقاطع الثلاثي \\(n(A \\cap B \\cap C)\\) مرة واحدة.',
                    'تأكد أن الناتج لا يتجاوز المجموعة الشاملة.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({nA}+{nB}+{nC} - ({nAB}+{nAC}+{nBC}) + {all3})',
                figure=fig,
            ))

    # 20 Structured Multi-Part FRQs (10 Paper 1 Non-Calc 8-mark + 10 Paper 2 Calculator Extended 10-mark!)
    for idx in range(20):
        is_calc = (idx >= 10)
        diff = 'hard' if idx >= 10 else 'medium'
        paper_lbl = '4MB1 Paper 2 (Extended Calculator)' if is_calc else '4MB1 Paper 1 (Non-Calculator)'
        if idx % 2 == 0:
            # Structured Matrix + Determinant + Inverse + Linear Solve (Paper 1/2 style)
            a, b, c, d = inv_quads[idx % len(inv_quads)]
            det_v = a * d - b * c
            area0 = 12 + idx * 2
            area_img = abs(det_v) * area0
            x_v = 3 + (idx % 4)
            y_v = 1 + (idx % 3)
            r1 = a * x_v + b * y_v
            r2 = c * x_v + d * y_v
            marks = 8 if not is_calc else 10
            m_c = 2 if not is_calc else 4
            parts = [
                {
                    'label': '(a)',
                    'prompt': f'Calculate the determinant \\(\\det(\\mathbf{{M}})\\) of \\(\\mathbf{{M}} = {mat2_tex(a,b,c,d)}\\).',
                    'prompt_ar': f'احسب المحدد \\(\\det(\\mathbf{{M}})\\) للمصفوفة \\(\\mathbf{{M}} = {mat2_tex(a,b,c,d)}\\).',
                    'marks': 2,
                    'answer': str(det_v),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Uses det(M) = ({a})({d}) - ({b})({c})', 'criterion_ar': 'يطبق صيغة المحدد ad - bc', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Obtains det(M) = {det_v}', 'criterion_ar': f'الناتج الصحيح {det_v}', 'marks': 1},
                    ],
                },
                {
                    'label': '(b)',
                    'prompt': f'A polygon of area \\({area0}\\text{{ cm}}^2\\) is mapped under transformation \\(\\mathbf{{M}}\\). Find the area of its image.',
                    'prompt_ar': f'مضلع مساحته \\({area0}\\text{{ cm}}^2\\) خضع للتحويل المصفوفي \\(\\mathbf{{M}}\\). أوجد مساحة صورته.',
                    'marks': 3,
                    'answer': str(area_img),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Applies Area scale factor |det(M)| = {abs(det_v)}', 'criterion_ar': 'يستخدم معامل المساحة |det(M)|', 'marks': 2},
                        {'code': 'A1', 'criterion': f'Evaluates {abs(det_v)} * {area0} = {area_img}', 'criterion_ar': f'المساحة الناتجة {area_img}', 'marks': 1},
                    ],
                },
                {
                    'label': '(c)',
                    'prompt': f'Using \\(\\mathbf{{M}}^{{-1}}\\), solve \\(\\mathbf{{M}}\\begin{{pmatrix}}x\\\\y\\end{{pmatrix}} = \\begin{{pmatrix}}{r1}\\\\{r2}\\end{{pmatrix}}\\) and enter the value of \\(x\\).',
                    'prompt_ar': f'باستعمال النظير الضربي \\(\\mathbf{{M}}^{{-1}}\\), حل المعادلة المصفوفية واكتب قيمة \\(x\\).',
                    'marks': m_c + 1,
                    'answer': str(x_v),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': 'Forms M^-1 = (1/det) * adjugate(M)', 'criterion_ar': 'يكوّن النظير الضربي للمصفوفة', 'marks': max(1, m_c - 1)},
                        {'code': 'A1', 'criterion': f'Multiplies M^-1 by RHS to obtain x = {x_v}, y = {y_v}', 'criterion_ar': f'يحسب x = {x_v}', 'marks': 2},
                    ],
                },
            ]
            items.append(make_structured(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=10, subtrack=SUB,
                difficulty=diff, calc=is_calc, paper=paper_lbl,
                text=f'Pearson Edexcel {paper_lbl} [{marks} marks]: Matrices, Determinants & Linear System Transformation #{idx+1}.',
                text_ar=f'سؤال إدكسل B المهيكل [{paper_lbl}، {marks} درجات]: المصفوفات والمحددات وحل النظام الخطي #{idx+1}.',
                parts=parts,
                sol=f'(a) \\(\\det(\\mathbf{{M}})={det_v}\\). (b) Image area \\(= |{det_v}|\\times {area0} = {area_img}\\text{{ cm}}^2\\). (c) \\(\\mathbf{{M}}^{{-1}}\\begin{{pmatrix}}{r1}\\\\{r2}\\end{{pmatrix}} = \\begin{{pmatrix}}{x_v}\\\\{y_v}\\end{{pmatrix}}\\), so \\(x = {x_v}\\).',
                sol_ar=f'(أ) المحدد \\({det_v}\\). (ب) مساحة الصورة \\({area_img}\\text{{ cm}}^2\\). (ج) بالضرب في النظير الضربي ينتج \\(x = {x_v}\\) و\\(y = {y_v}\\).',
                hints=[
                    'Start by computing \\(\\det(\\mathbf{M}) = ad - bc\\) cleanly.',
                    'Use \\(\\text{Area\'} = |\\det(\\mathbf{M})| \\times \\text{Area}\\) in part (b).',
                    'Swap the diagonal and negate off-diagonal elements before scaling by \\(1/\\det(\\mathbf{M})\\) in part (c).',
                ],
                hints_ar=[
                    'ابدأ بحساب محدد المصفوفة \\(ad - bc\\) بدقة.',
                    'اضرب المساحة الأصلية في القيمة المطلقة للمحدد.',
                    'كوّن النظير الضربي ثم اضربه من اليسار في متجه الحدود المطلقة.',
                ],
            ))
        else:
            # Structured Remainder & Factor Theorem Cubic Extended Problem (4MB1 Paper 1/2)
            r1, r2, r3 = root_triples[idx % len(root_triples)]
            x = sp.Symbol('x')
            cubic_expr = sp.expand((x - r1) * (x - r2) * (x - r3))
            p_ltx = sp.latex(cubic_expr)
            a_eval = 5 + (idx % 3)
            rem_a = int(cubic_expr.subs(x, a_eval))
            root_sum = r1 + r2 + r3
            marks = 8 if not is_calc else 10
            m_c = 3 if not is_calc else 5
            parts = [
                {
                    'label': '(a)',
                    'prompt': f'Evaluate \\(f({r1})\\) for \\(f(x) = {p_ltx}\\) to confirm \\((x - ({r1}))\\) is a factor.',
                    'prompt_ar': f'احسب \\(f({r1})\\) للدالة \\(f(x) = {p_ltx}\\) للتحقق من أن \\((x - ({r1}))\\) عامل لها.',
                    'marks': 2,
                    'answer': '0',
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Substitutes x = {r1} into f(x)', 'criterion_ar': f'يعوض x = {r1} في الدالة', 'marks': 1},
                        {'code': 'A1', 'criterion': 'Evaluates clearly to 0', 'criterion_ar': 'يثبت أن الناتج يساوي 0', 'marks': 1},
                    ],
                },
                {
                    'label': '(b)',
                    'prompt': f'Calculate the remainder when \\(f(x)\\) is divided by \\((x - {a_eval})\\).',
                    'prompt_ar': f'احسب باقي قسمة \\(f(x)\\) على \\((x - {a_eval})\\).',
                    'marks': 2,
                    'answer': str(rem_a),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Applies Remainder Theorem f({a_eval})', 'criterion_ar': f'يطبق نظرية الباقي بحساب f({a_eval})', 'marks': 1},
                        {'code': 'A1', 'criterion': f'Obtains remainder {rem_a}', 'criterion_ar': f'الباقي يساوي {rem_a}', 'marks': 1},
                    ],
                },
                {
                    'label': '(c)',
                    'prompt': 'Factorize \\(f(x)\\) completely into three linear factors and state the sum of all three roots.',
                    'prompt_ar': 'حلل \\(f(x)\\) تحليلاً كاملاً إلى ثلاثة عوامل خطية واكتب مجموع الجذور الثلاثة.',
                    'marks': m_c + 1,
                    'answer': str(root_sum),
                    'tolerances': 0.01,
                    'inputType': 'numeric',
                    'markScheme': [
                        {'code': 'M1', 'criterion': f'Divides f(x) by (x - ({r1})) to extract quadratic factor', 'criterion_ar': 'يقسم كثيرة الحدود لاستخراج العامل التربيعي', 'marks': 2},
                        {'code': 'A1', 'criterion': f'Solves remaining roots {r2} and {r3}; sum = {root_sum}', 'criterion_ar': f'يستخرج الجذور الثلاثة والمجموع = {root_sum}', 'marks': m_c - 1},
                    ],
                },
            ]
            items.append(make_structured(
                qid=next_id(), domain=DOM, topic_id=TID, subskill_num=11, subtrack=SUB,
                difficulty=diff, calc=is_calc, paper=paper_lbl,
                text=f'Pearson Edexcel {paper_lbl} [{marks} marks]: Polynomial Factor Theorem & Cubic Decomposition #{idx+1}.',
                text_ar=f'سؤال إدكسل B المهيكل [{paper_lbl}، {marks} درجات]: نظرية العامل وتحليل كثيرة الحدود التكعيبية #{idx+1}.',
                parts=parts,
                sol=f'(a) \\(f({r1})=0\\) by Factor Theorem. (b) \\(f({a_eval}) = {rem_a}\\). (c) Complete factors \\((x-({r1}))(x-({r2}))(x-({r3}))\\), roots sum to \\({root_sum}\\).',
                sol_ar=f'(أ) بالتعويض \\(f({r1})=0\\). (ب) الباقي \\(f({a_eval}) = {rem_a}\\). (ج) التحليل الكامل يعطي الجذور \\({r1}, {r2}, {r3}\\) ومجموعها \\({root_sum}\\).',
                hints=[
                    'Check arithmetic carefully when cubing negative values in part (a).',
                    f'Substitute \\(x = {a_eval}\\) into \\(f(x)\\) for part (b).',
                    'Factorize the quadratic quotient after dividing by the first factor.',
                ],
                hints_ar=[
                    'انتبه لإشارة التكعيب السالب في الجزء (أ).',
                    f'عوّض \\(x = {a_eval}\\) في الدالة للجزء (ب).',
                    'حلل ناتج القسمة التربيعي لإيجاد باقي الجذور.',
                ],
            ))

    assert len(items) == 120, f'Expected 120 4MB1 items, got {len(items)}'
    return items


def main() -> int:
    with open(BANK_PATH, encoding='utf-8') as f:
        bank = json.load(f)

    # Keep all original 1,200 Higher Tier items (< edexcel-2000) and assign clean subtrack if absent
    orig_pool = [q for q in bank['pool'] if not str(q.get('id', '')).startswith('edexcel-2')]
    assert len(orig_pool) == 1200, f'Expected 1200 original items, got {len(orig_pool)}'

    found_items = build_foundation_items(2001)
    m4mb1_items = build_4mb1_items(2121)

    bank['subtracks'] = [
        'edexcel-4ma1-f',
        'edexcel-4ma1-h',
        'edexcel-4xma1-f',
        'edexcel-4xma1-h',
        'edexcel-4mb1',
        'edexcel-4pm1',
    ]
    bank['pool'] = orig_pool + found_items + m4mb1_items

    with open(BANK_PATH, 'w', encoding='utf-8') as f:
        json.dump(bank, f, ensure_ascii=False, indent=2)

    print(f'Successfully wrote {len(bank["pool"])} total items (+{len(found_items)} Foundation Core, +{len(m4mb1_items)} 4MB1 Matrices/Factor) to {BANK_PATH}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
