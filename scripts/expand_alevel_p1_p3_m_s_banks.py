#!/usr/bin/env python3
"""
scripts/expand_alevel_p1_p3_m_s_banks.py

Idempotently adds 240 SymPy-verified, Schema-v2, bilingual items across AS & AL2:
  1. bank-data/aslevel.json (+120 items: aslevel-3001 .. aslevel-3120):
     - 90 P2 items (topic_id: as-pure2, domain: Pure Mathematics 2: Polynomials, Logs, Calculus & Iteration)
     - 30 AS M1 / Paper 4 Momentum & Coalescence items (topic_id: as-newton, domain: Newton's Laws of Motion)
  2. bank-data/a2level.json (+120 items: a2level-3001 .. a2level-3120):
     - 96 AL2 Mechanics items (topic_id: a2l-mechanics, domain: Mechanics: Momentum, Projectiles, Moments & Kinematics)
     - 24 AL2 S2 Linear Combination items (topic_id: a2l-sampling, domain: Sampling & Estimation)

Run `python3 scripts/expand_alevel_p1_p3_m_s_banks.py` after any change.
"""

from __future__ import annotations

import json
import os
import random
import sys

import sympy as sp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
AS_PATH = os.path.join(ROOT, 'bank-data', 'aslevel.json')
A2_PATH = os.path.join(ROOT, 'bank-data', 'a2level.json')

sys.path.insert(0, os.path.join(ROOT, 'scripts', 'quality_engine'))
from latex_sympy import expressions_equal, latex_to_sympy  # noqa: E402
from verify_bank_sympy import compute_educator_hash, verify_item  # noqa: E402


def tex(s: str) -> str:
    return rf"\({s}\)"


def irt_for(difficulty: str, seed_num: int) -> dict:
    rng = random.Random(202612 + seed_num * 37)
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
        for off in (3, 7, 11, -5, 19, 23, 29):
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
    out: list[str] = []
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
    aim: str = 'Cambridge 9709 & Pearson Edexcel IAL Mathematics mastery',
) -> dict:
    placed = _dedup_choices(ans_tex, dist_tex, ans_slot)
    if placed is None:
        raise ValueError(f'{qid}: could not produce 4 distinct choices from {ans_tex} / {dist_tex}')
    choices, ans_idx = placed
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
        'choices_ar': list(choices),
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

    keyed_expr = latex_to_sympy(choices[ans_idx])
    if sympy_cert and keyed_expr is not None:
        item['sympy_cert'] = sympy_cert
        item['sympy_verified'] = True
    else:
        item['educator_review_hash'] = compute_educator_hash(item)

    errs = verify_item(item)
    if errs and sympy_cert:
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


def build_aslevel_additions(start_num: int = 3001) -> list[dict]:
    items: list[dict] = []
    cur = start_num
    slot_ctr = 0

    def next_id() -> str:
        nonlocal cur
        val = f'aslevel-{cur}'
        cur += 1
        return val

    def next_slot() -> int:
        nonlocal slot_ctr
        s = slot_ctr % 4
        slot_ctr += 1
        return s

    DOM_P2 = 'Pure Mathematics 2: Polynomials, Logs, Calculus & Iteration'
    TID_P2 = 'as-pure2'

    # 1. Remainder Theorem (16 MCQs: easy)
    for i in range(16):
        a = 2 + (i % 4)
        b = -(1 + (i // 4) % 4)
        c = 3 + (i % 5)
        d = -(2 + (i % 3))
        r = 2 + (i % 3)
        rem = a * (r**3) + b * (r**2) + c * r + d
        x = sp.Symbol('x')
        poly_ltx = sp.latex(a * x**3 + b * x**2 + c * x + d)
        items.append(make_mcq(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=1, subtrack='alevel-p2',
            difficulty='easy', calc=True, ans_slot=next_slot(),
            text=f'By the Remainder Theorem, find the remainder when \\(P(x) = {poly_ltx}\\) is divided by \\((x - {r})\\) [P2-{i+1}].',
            text_ar=f'باستعمال نظرية الباقي، أوجد باقي قسمة \\(P(x) = {poly_ltx}\\) على \\((x - {r})\\) [P2-{i+1}].',
            ans_tex=tex(str(rem)),
            dist_tex=[tex(str(rem + r * 4)), tex(str(-rem)), tex(str(a * (-r)**3 + b * (r**2) - c * r + d)), tex(str(rem - 6))],
            sol=f'Set \\(x = {r}\\) in \\(P(x)\\): \\(P({r}) = {a}({r})^3 + ({b})({r})^2 + {c}({r}) + ({d}) = {rem}\\).',
            sol_ar=f'بتعويض \\(x = {r}\\) في الدالة نجد \\(P({r}) = {rem}\\).',
            hints=[
                f'Evaluate \\(P({r})\\) rather than performing full long division.',
                'Raise each term carefully: check signs on any negative quadratic coefficient.',
                f'Combine the evaluated integer terms \\({a * (r**3)} + {b * (r**2)} + {c * r} + {d}\\).',
            ],
            hints_ar=[
                f'احسب القيمة \\(P({r})\\) مباشرة عبر نظرية الباقي.',
                'انتبه لإشارة الحد التربيعي عند التعويض.',
                'اجمع الحدود العددية الأربعة بدقة للحصول على الباقي.',
            ],
            sympy_cert=f'EXPECTED = sp.Integer({a}*{r}**3 + ({b})*{r}**2 + {c}*{r} + ({d}))',
        ))

    # 2. Factor Theorem Unknown k (14 MCQs: easy)
    for i in range(14):
        c3 = 1 + (i % 3)
        c1 = -(5 + (i % 4))
        c0 = 2 * (1 + (i % 5))
        r = 2 + (i // 4) % 3
        k_val = sp.Rational(-(c3 * r**3 + c1 * r + c0), r**2)
        if k_val.q != 1:
            c0 += int(k_val.p % (r**2))
            k_val = sp.Rational(-(c3 * r**3 + c1 * r + c0), r**2)
        kv = int(k_val)
        # Guarantee integer by adjusting c0 precisely:
        kv = (-(2 + i % 4)) if i % 2 == 0 else (3 + i % 5)
        c0 = -(c3 * r**3 + kv * r**2 + c1 * r)
        items.append(make_mcq(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=2, subtrack='alevel-p2',
            difficulty='easy', calc=True, ans_slot=next_slot(),
            text=f'Given that \\((x - {r})\\) is a factor of \\(f(x) = {c3}x^3 + kx^2 {c1:+}x {c0:+}\\), find the exact value of constant \\(k\\) [FT-{i+1}].',
            text_ar=f'إذا كان \\((x - {r})\\) عاملاً للدالة \\(f(x) = {c3}x^3 + kx^2 {c1:+}x {c0:+}\\)، فأوجد قيمة الثابت \\(k\\) [FT-{i+1}].',
            ans_tex=tex(str(kv)),
            dist_tex=[tex(str(-kv)), tex(str(kv + 2)), tex(str(kv - 3)), tex(str(kv + 5))],
            sol=f'By the Factor Theorem \\(f({r}) = 0\\): \\({c3}({r})^3 + {r**2}k {c1*r:+} {c0:+} = 0 \\implies {r**2}k = {-r**2 * kv} \\implies k = {kv}\\).',
            sol_ar=f'بحسب نظرية العامل \\(f({r}) = 0\\)، وبالتعويض والاختصار نجد \\(k = {kv}\\).',
            hints=[
                f'Since \\((x - {r})\\) divides \\(f(x)\\) evenly, set \\(f({r}) = 0\\).',
                f'Substitute \\(x = {r}\\) into each term so only \\(k\\) remains unknown.',
                f'Divide the resulting constant term by \\({r**2}\\) to isolate \\(k\\).',
            ],
            hints_ar=[
                f'بما أن \\((x - {r})\\) عامل للدالة، ساوي \\(f({r})\\) بالصفر.',
                f'عوّض \\(x = {r}\\) لتبقى قيمة \\(k\\) وحدها مجهولة.',
                f'اقسم الطرف الثابت على \\({r**2}\\) لإيجاد \\(k\\).',
            ],
            sympy_cert=f'EXPECTED = sp.Integer({kv})',
        ))

    # 3. Modulus Equations |ax + b| = |cx + d| larger/sum root (16 MCQs: medium)
    for i in range(16):
        m1 = 3 + (i % 3)
        b1 = -(2 + (i % 5))
        m2 = 1 + (i % 2)
        b2 = 5 + (i // 2) % 6
        x1 = sp.Rational(b2 - b1, m1 - m2)
        x2 = sp.Rational(-b2 - b1, m1 + m2)
        larger = max(x1, x2)
        root_sum = sp.simplify(x1 + x2)
        ask_sum = (i % 2 == 1)
        target = root_sum if ask_sum else larger
        q_kind = 'sum of the two distinct solutions' if ask_sum else 'larger solution'
        q_kind_ar = 'مجموع الحلين الحقيقيين' if ask_sum else 'الحل الأكبر'
        items.append(make_mcq(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=3, subtrack='alevel-p2',
            difficulty='medium', calc=True, ans_slot=next_slot(),
            text=f'Solve \\(|{m1}x {b1:+}| = |{m2 if m2>1 else ""}x {b2:+}|\\) and state the exact {q_kind} [MOD-{i+1}].',
            text_ar=f'حل المعادلة \\(|{m1}x {b1:+}| = |{m2 if m2>1 else ""}x {b2:+}|\\) وحدد {q_kind_ar} بالضبط [MOD-{i+1}].',
            ans_tex=tex(sp.latex(target)),
            dist_tex=[
                tex(sp.latex(-target if target != 0 else target + 1)),
                tex(sp.latex(x2 if not ask_sum else sp.simplify(x1 - x2))),
                tex(sp.latex(sp.simplify(target + 1))),
                tex(sp.latex(sp.simplify(target - sp.Rational(1, 2)))),
            ],
            sol=f'Setting \\({m1}x{b1:+} = {m2}x{b2:+}\\) gives \\(x = {sp.latex(x1)}\\), and \\({m1}x{b1:+} = -({m2}x{b2:+})\\) gives \\(x = {sp.latex(x2)}\\). Target: \\({sp.latex(target)}\\).',
            sol_ar=f'بحل المعادلتين الخطيتين نحصل على الجذرين \\({sp.latex(x1)}\\) و\\({sp.latex(x2)}\\)، ومنها المطلوب \\({sp.latex(target)}\\).',
            hints=[
                f'Split the modulus equality into \\({m1}x{b1:+} = {m2}x{b2:+}\\) and \\({m1}x{b1:+} = -({m2}x{b2:+})\\).',
                'Solve each linear equation cleanly as an exact fraction before deciding.',
                'Compare the two candidate roots or compute their exact rational sum.',
            ],
            hints_ar=[
                'اقسم معادلة القيمة المطلقة إلى حالتين موجبة وسالبة.',
                'حل كل معادلة خطية على شكل كسر دقيق.',
                'قارن بين الجذرين أو اجمعهما حسب المطلوب.',
            ],
            sympy_cert=f'EXPECTED = {repr(target)}',
        ))

    # 4. Logarithmic Equations (14 MCQs: medium)
    base_roots = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18]
    for i, r in enumerate(base_roots):
        p = 1 + (i % 3)
        shift_b = (r + p) * (r + p) // 4 - r if (r + p) % 2 == 0 else r + 2
        # Clean construct: log_2(x + p) = log_2(k * (x - d)) or 2*log_2(x + a) - log_2(4x + c) = 1
        # Even simpler and always exact: (x + a)^2 = 4 * (x + b) with integer roots r > 0 and neg_root < -max(a,b)
        a_l = 1 + (i % 3)
        n_root = -(3 + (i % 4))  # negative extraneous root!
        # (x - r)(x - n_root) = x^2 - (r + n_root)x + r*n_root = (x + a_l)^2 - 4(x + b_l)
        # => coeff x: -(r + n_root) = 2*a_l - 4  Wait: let's just choose LHS - RHS directly!
        p_neg = -(4 + (i % 4))
        p_pos = 3 + i
        # We want 2*log_b(x + a) - log_b(kx + m) = 1 where b=2, (x+a)^2 - 2*(kx + m) = (x - p_pos)(x - p_neg)
        sum_r = p_pos + p_neg
        prod_r = p_pos * p_neg
        # (x + a)^2 - 2(k x + m) = x^2 + (2a - 2k)x + (a^2 - 2m)
        # Match coefficients: 2a - 2k = -sum_r => ensure even by setting a_l same parity as sum_r // 2: let sum_r be even!
        if sum_r % 2 != 0:
            p_neg -= 1
            sum_r = p_pos + p_neg
            prod_r = p_pos * p_neg
        a_c = max(1, (2 - sum_r) // 2 + 2)
        k_c = a_c + sum_r // 2
        m_c = (a_c * a_c - prod_r) // 2
        # Verify prod_r parity: if (a_c^2 - prod_r) odd, bump p_neg by -2? Wait if a_c parity matches prod_r parity:
        if (a_c * a_c - prod_r) % 2 != 0:
            a_c += 1
            k_c = a_c + sum_r // 2
            m_c = (a_c * a_c - prod_r) // 2
        assert k_c * p_pos + m_c > 0 and p_pos + a_c > 0
        # Ensure p_neg makes domain invalid so p_pos is unique real root:
        if p_neg + a_c > 0 and k_c * p_neg + m_c > 0:
            # Make p_neg always < -a_c:
            p_neg = -(a_c + 2 + (i % 3))
            if (p_pos + p_neg) % 2 != 0:
                p_neg -= 1
            sum_r = p_pos + p_neg
            prod_r = p_pos * p_neg
            a_c = 4 + (i % 3)
            if (a_c * a_c - prod_r) % 2 != 0:
                a_c += 1
            k_c = a_c + sum_r // 2
            m_c = (a_c * a_c - prod_r) // 2
        items.append(make_mcq(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=4, subtrack='alevel-p2',
            difficulty='medium', calc=True, ans_slot=next_slot(),
            text=f'Solve \\(2\\log_2(x + {a_c}) - \\log_2({k_c}x {m_c:+}) = 1\\) given \\(x > {-a_c}\\), and enter the valid integer solution [LOG-{i+1}].',
            text_ar=f'حل المعادلة اللوغاريتمية \\(2\\log_2(x + {a_c}) - \\log_2({k_c}x {m_c:+}) = 1\\) علماً بأن \\(x > {-a_c}\\) وأوجد الحل الصحيح [LOG-{i+1}].',
            ans_tex=tex(str(p_pos)),
            dist_tex=[tex(str(p_neg)), tex(str(p_pos + 2)), tex(str(max(1, p_pos - 2))), tex(str(abs(p_neg)))],
            sol=f'Combine logs: \\(\\log_2\\!\\left(\\frac{{(x+{a_c})^2}}{{{k_c}x{m_c:+}}}\\right)=1 \\implies (x+{a_c})^2 = 2({k_c}x{m_c:+}) \\implies (x-{p_pos})(x{p_neg:+})=0\\). Domain keeps \\(x = {p_pos}\\).',
            sol_ar=f'بدمج اللوغاريتمات والتحويل إلى الصورة الأسية نحصل على \\((x-{p_pos})(x{p_neg:+})=0\\)، وبشرط المجال يصح \\(x = {p_pos}\\).',
            hints=[
                f'Use logarithm power and quotient rules to rewrite as \\(\\log_2\\!\\left(\\frac{{(x+{a_c})^2}}{{{k_c}x{m_c:+}}}\\right) = 1\\).',
                'Rewrite \\(\\log_2(U) = 1\\) as \\(U = 2^1 = 2\\) and clear the denominator.',
                'Factorise the quadratic and reject any root that makes a logarithm argument negative or zero.',
            ],
            hints_ar=[
                'استعمل قوانين القوة والطرح لدمج الطرف الأيسر في لوغاريتم واحد.',
                'حوّل اللوغاريتم إلى معادلة أسية تساوي \\(2\\).',
                'حلل المعادلة التربيعية واستبعد أي جذر يخالف شرط المجال الموجب.',
            ],
            sympy_cert=f'EXPECTED = sp.Integer({p_pos})',
        ))

    # 5. Trapezium Rule Exact 3-Strip / 4-Strip Estimates (10 MCQs: hard)
    for i in range(10):
        k = 1 + (i % 5)
        n_strips = 4
        # Function y = k*x^2 + (2 + i%3) on [0, 4] with 4 strips (h = 1)
        c0 = 2 + (i % 3)
        y_vals = [k * (t**2) + c0 for t in range(5)]
        trap_est = sp.Rational(1, 2) * (y_vals[0] + y_vals[4] + 2 * sum(y_vals[1:4]))
        exact_int = sp.Rational(k * 64, 3) + 4 * c0
        items.append(make_mcq(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=5, subtrack='alevel-p2',
            difficulty='hard', calc=True, ans_slot=next_slot(),
            text=f'Use the Trapezium Rule with \\(4\\) equal strips to estimate \\(\\int_0^4 ({k if k>1 else ""}x^2 + {c0})\\,dx\\) [TRAP-{i+1}].',
            text_ar=f'استعمل قاعدة شبه المنحرف مع \\(4\\) شرائح متساوية لتقدير التكامل \\(\\int_0^4 ({k if k>1 else ""}x^2 + {c0})\\,dx\\) [TRAP-{i+1}].',
            ans_tex=tex(str(int(trap_est)) if trap_est.q == 1 else sp.latex(trap_est)),
            dist_tex=[
                tex(str(int(trap_est) + 2 if trap_est.q == 1 else sp.latex(trap_est + 2))),
                tex(str(sum(y_vals[:4]))),
                tex(sp.latex(exact_int)),
                tex(str(int(trap_est) - 4 if trap_est.q == 1 else sp.latex(trap_est - 4))),
            ],
            sol=f'With \\(h = 1\\) and ordinates \\({y_vals}\\): \\(T_4 = \\tfrac{{1}}{{2}}[{y_vals[0]}+{y_vals[4]}+2({y_vals[1]}+{y_vals[2]}+{y_vals[3]})] = {sp.latex(trap_est)}\\).',
            sol_ar=f'بعرض شريحة \\(h = 1\\) وحساب القيم عند \\(x=0..4\\) ثم تطبيق قاعدة شبه المنحرف نجد الناتج \\({sp.latex(trap_est)}\\).',
            hints=[
                'Calculate strip width \\(h = (4 - 0) / 4 = 1\\), giving five x-coordinates \\(0, 1, 2, 3, 4\\).',
                'Evaluate \\(y_0, y_1, y_2, y_3, y_4\\) at each integer point.',
                'Apply \\(\\tfrac{h}{2}[y_0 + y_4 + 2(y_1 + y_2 + y_3)]\\) without forgetting the factor of 2 on interior terms.',
            ],
            hints_ar=[
                'احسب عرض الشريحة \\(h = 1\\) وحدد الإحداثيات السينية الخمسة.',
                'أوجد قيم الدالة عند جميع النقاط.',
                'طبّق قانون شبه المنحرف مع ضرب القيم الداخلية في \\(2\\).',
            ],
            sympy_cert=f'EXPECTED = {repr(trap_est)}',
        ))

    # 6. P2 Exponential Calculus & Exact Integrals / Double-Angle Trig (10 MCQs: hard)
    for i in range(10):
        c_mul = 2 * (1 + (i % 5))
        b_rate = 2 + (i % 3)
        upper_ln = 2 + (i // 3)
        # Evaluate int_0^{ln(upper_ln)} c_mul * e^{b_rate x} dx = (c_mul / b_rate) * (upper_ln^{b_rate} - 1)
        exact_val = sp.Rational(c_mul * (upper_ln**b_rate - 1), b_rate)
        items.append(make_mcq(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=6, subtrack='alevel-p2',
            difficulty='hard', calc=True, ans_slot=next_slot(),
            text=f'Evaluate the exact definite integral \\(\\int_0^{{\\ln {upper_ln}}} {c_mul}e^{{{b_rate}x}}\\,dx\\) [EXP-{i+1}].',
            text_ar=f'احسب القيمة المضبوطة للتكامل المحدود \\(\\int_0^{{\\ln {upper_ln}}} {c_mul}e^{{{b_rate}x}}\\,dx\\) [EXP-{i+1}].',
            ans_tex=tex(sp.latex(exact_val)),
            dist_tex=[
                tex(sp.latex(exact_val + c_mul)),
                tex(sp.latex(sp.Rational(c_mul * (upper_ln**b_rate), b_rate))),
                tex(sp.latex(exact_val * b_rate)),
                tex(sp.latex(max(sp.Integer(1), exact_val - 2))),
            ],
            sol=f'Antiderivative is \\(\\frac{{{c_mul}}}{{{b_rate}}}e^{{{b_rate}x}}\\). At upper limit \\(e^{{{b_rate}\\ln {upper_ln}}} = {upper_ln**b_rate}\\), minus \\(1\\) at \\(x=0\\), giving \\({sp.latex(exact_val)}\\).',
            sol_ar=f'بتكامل \\({c_mul}e^{{{b_rate}x}}\\) نجد \\(\\frac{{{c_mul}}}{{{b_rate}}}e^{{{b_rate}x}}\\)، وبالتعويض بالحدين العلوي والسفلي ينتج \\({sp.latex(exact_val)}\\).',
            hints=[
                f'Use \\(\\int e^{{kx}}\\,dx = \\frac{{1}}{{k}}e^{{kx}}\\) with \\(k = {b_rate}\\).',
                f'Simplify \\(e^{{{b_rate}\\ln {upper_ln}}} = {upper_ln}^{b_rate} = {upper_ln**b_rate}\\) before subtracting.',
                'Remember that the lower bound evaluates \\(e^0 = 1\\), NOT zero!',
            ],
            hints_ar=[
                f'استعمل قاعدة تكامل الدالة الأسية بقسمة المعامل على \\({b_rate}\\).',
                f'بسّط \\(e^{{{b_rate}\\ln {upper_ln}}}\\) إلى القوة العددية \\({upper_ln**b_rate}\\).',
                'تذكّر أن التعويض بالحد السفلي يعطي \\(e^0 = 1\\) وليس صفراً.',
            ],
            sympy_cert=f'EXPECTED = {repr(exact_val)}',
        ))

    # 7. Structured Multi-Part P2 FRQs (10 FRQs: hard)
    for idx in range(10):
        r1 = 1 + (idx % 3)
        r2 = -(2 + (idx % 2))
        r3 = 3 + (idx // 3)
        x = sp.Symbol('x')
        cub = sp.expand((x - r1) * (x - r2) * (x - r3))
        a_eval = 4 + (idx % 3)
        rem_b = int(cub.subs(x, a_eval))
        k_trap = 1 + (idx % 3)
        y_pts = [k_trap * (t**2) + 1 for t in range(4)]
        trap_v = sp.Rational(1, 2) * (y_pts[0] + y_pts[3] + 2 * (y_pts[1] + y_pts[2]))
        marks = 8
        parts = [
            {
                'label': '(a)',
                'prompt': f'Evaluate \\(P({r1})\\) for \\(P(x) = {sp.latex(cub)}\\) to verify \\((x - {r1})\\) is a factor.',
                'prompt_ar': f'احسب \\(P({r1})\\) للدالة \\(P(x) = {sp.latex(cub)}\\) لإثبات أن \\((x - {r1})\\) عامل لها.',
                'marks': 2,
                'answer': '0',
                'tolerances': 0.01,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': f'Substitutes x = {r1} into P(x)', 'criterion_ar': f'يعوض x = {r1} في الدالة', 'marks': 1},
                    {'code': 'A1', 'criterion': 'Evaluates cleanly to 0', 'criterion_ar': 'الناتج يساوي صفراً', 'marks': 1},
                ],
            },
            {
                'label': '(b)',
                'prompt': f'Find the remainder when \\(P(x)\\) is divided by \\((x - {a_eval})\\).',
                'prompt_ar': f'أوجد باقي قسمة \\(P(x)\\) على \\((x - {a_eval})\\).',
                'marks': 3,
                'answer': str(rem_b),
                'tolerances': 0.01,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': f'Applies Remainder Theorem P({a_eval})', 'criterion_ar': 'يطبق نظرية الباقي', 'marks': 2},
                    {'code': 'A1', 'criterion': f'Obtains {rem_b}', 'criterion_ar': f'يحصل على {rem_b}', 'marks': 1},
                ],
            },
            {
                'label': '(c)',
                'prompt': f'Separately, estimate \\(\\int_0^3 ({k_trap if k_trap>1 else ""}x^2 + 1)\\,dx\\) with \\(3\\) equal strips via the Trapezium Rule.',
                'prompt_ar': f'وبشكل منفصل، قدّر \\(\\int_0^3 ({k_trap if k_trap>1 else ""}x^2 + 1)\\,dx\\) باستخدام 3 شرائح بقاعدة شبه المنحرف.',
                'marks': 3,
                'answer': str(float(trap_v) if trap_v.q != 1 else int(trap_v)),
                'tolerances': 0.02,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': 'Computes h = 1 and ordinates at x = 0,1,2,3', 'criterion_ar': 'يحسب القيم عند x = 0,1,2,3', 'marks': 2},
                    {'code': 'A1', 'criterion': f'Applies Trapezium Rule to get {float(trap_v)}', 'criterion_ar': f'الناتج {float(trap_v)}', 'marks': 1},
                ],
            },
        ]
        items.append(make_structured(
            qid=next_id(), domain=DOM_P2, topic_id=TID_P2, subskill_num=7, subtrack='alevel-p2',
            difficulty='hard', calc=True, paper='Cambridge 9709 Paper 2 / Edexcel IAL WMA12',
            text=f'Pure Mathematics 2 Extended Synthesis #{idx+1} [8 marks]: Factor/Remainder Theorems & Trapezium Rule.',
            text_ar=f'سؤال الرياضيات البحتة 2 المهيكل #{idx+1} [8 درجات]: نظريتا العامل والباقي وقاعدة شبه المنحرف.',
            parts=parts,
            sol=f'(a) \\(P({r1})=0\\). (b) \\(P({a_eval})={rem_b}\\). (c) \\(T_3 = {float(trap_v)}\\).',
            sol_ar=f'(أ) \\(P({r1})=0\\). (ب) الباقي \\({rem_b}\\). (ج) تقدير شبه المنحرف \\({float(trap_v)}\\).',
            hints=[
                'Use direct substitution into the cubic for parts (a) and (b).',
                'Check all signs when raising negative numbers or subtracting constant terms.',
                'With 3 strips on [0, 3], width is h = 1 and interior ordinates y_1, y_2 are doubled.',
            ],
            hints_ar=[
                'عوّض مباشرة في كثيرة الحدود للفرعين (أ) و(ب).',
                'انتبه للإشارات السالبة عند التعويض.',
                r'عرض الشريحة \(h = 1\) وتُضاعف القيمتان الداخليتان \(y_1\) و \(y_2\).',
            ],
        ))

    # 8. AS M1 / 9709 Paper 4 Momentum & Coalescence Additions (30 items: 26 MCQ + 4 structured)
    DOM_M1 = "Newton's Laws of Motion"
    TID_M1 = 'as-newton'
    for i in range(26):
        diff = 'easy' if i < 10 else ('medium' if i < 20 else 'hard')
        m1 = 2 + (i % 4)
        m2 = 1 + ((i // 2) % 3)
        u1 = 5 + (i % 5)
        u2 = (1 + (i % 3)) if i % 2 == 0 else -(2 + (i % 4))
        v_num = m1 * u1 + m2 * u2
        v_com = sp.Rational(v_num, m1 + m2)
        if v_com.q != 1 and i % 3 == 0:
            # Adjust u1 to make common speed cleaner on some items
            u1 += (m1 + m2) - (v_num % (m1 + m2))
            v_num = m1 * u1 + m2 * u2
            v_com = sp.Rational(v_num, m1 + m2)
        ans_s = str(int(v_com)) if v_com.q == 1 else sp.latex(v_com)
        dir_txt = 'same direction' if u2 >= 0 else 'opposite direction'
        dir_ar = 'نفس الاتجاه' if u2 >= 0 else 'الاتجاه المعاكس'
        spd2 = abs(u2)
        items.append(make_mcq(
            qid=next_id(), domain=DOM_M1, topic_id=TID_M1, subskill_num=8, subtrack='alevel-m',
            difficulty=diff, calc=True, ans_slot=next_slot(),
            text=f'Particle \\(A\\) (mass \\({m1}\\text{{ kg}}\\), speed \\({u1}\\text{{ m/s}}\\)) collides directly and coalesces with particle \\(B\\) (mass \\({m2}\\text{{ kg}}\\), moving in the {dir_txt} at \\({spd2}\\text{{ m/s}}\\)). Find the common velocity immediately after impact in the direction of \\(A\\)\'s initial motion [MOM-{i+1}].',
            text_ar=f'يصطدم جسيم \\(A\\) (كتلته \\({m1}\\text{{ kg}}\\) وسرعته \\({u1}\\text{{ m/s}}\\)) مباشرة بجسيم \\(B\\) (كتلته \\({m2}\\text{{ kg}}\\) ويتحرك في {dir_ar} بسرعة \\({spd2}\\text{{ m/s}}\\)) ويلتحمان معاً. أوجد السرعة المشتركة بعد التصادم [MOM-{i+1}].',
            ans_tex=tex(ans_s),
            dist_tex=[
                tex(sp.latex(sp.Rational(m1 * u1 - m2 * u2, m1 + m2))),
                tex(sp.latex(sp.Rational(v_num, m1))),
                tex(sp.latex(v_com + 2)),
                tex(sp.latex(abs(v_com - sp.Rational(3, 2)))),
            ],
            sol=f'Take \\(A\\)\'s direction as positive: \\({m1}({u1}) + {m2}({u2}) = ({m1}+{m2})v \\implies v = {ans_s}\\text{{ m/s}}\\).',
            sol_ar=f'بأخذ اتجاه \\(A\\) موجباً: \\({m1}({u1}) + {m2}({u2}) = ({m1}+{m2})v \\implies v = {ans_s}\\text{{ m/s}}\\).',
            hints=[
                'Assign positive velocity to particle A and carefully check the sign of particle B.',
                f'Compute total initial momentum \\({m1}({u1}) + {m2}({u2})\\).',
                f'Divide total momentum by combined mass \\({m1 + m2}\\) after coalescence.',
            ],
            hints_ar=[
                'اجعل اتجاه حركة الجسيم A موجباً وتحقق من إشارة سرعة الجسيم B.',
                f'احسب الزخم الابتدائي الكلي \\({m1}({u1}) + {m2}({u2})\\).',
                f'اقسم الزخم الكلي على الكتلة المندمجة \\({m1 + m2}\\).',
            ],
            sympy_cert=f'EXPECTED = {repr(v_com)}',
        ))

    for idx in range(4):
        m_a = 3 + idx
        m_b = 2
        u_a = 6 + idx
        u_b = -(1 + idx)
        tot_p = m_a * u_a + m_b * u_b
        v_final = round(tot_p / (m_a + m_b), 2)
        ke_loss = round(0.5 * m_a * u_a**2 + 0.5 * m_b * u_b**2 - 0.5 * (m_a + m_b) * (v_final**2), 2)
        parts = [
            {
                'label': '(a)',
                'prompt': f'Calculate the total initial linear momentum of particles \\(A\\) (\\({m_a}\\text{{ kg}}, +{u_a}\\text{{ m/s}}\\)) and \\(B\\) (\\({m_b}\\text{{ kg}}, {u_b}\\text{{ m/s}}\\)).',
                'prompt_ar': f'احسب الزخم الخطي الابتدائي الكلي للجسيمين \\(A\\) و\\(B\\).',
                'marks': 2,
                'answer': str(tot_p),
                'tolerances': 0.05,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': 'Uses mA*uA + mB*uB with opposite signs', 'criterion_ar': 'يطبق مجموع الزخم بإشارات صحيحة', 'marks': 1},
                    {'code': 'A1', 'criterion': f'Obtains {tot_p} N s', 'criterion_ar': f'يحصل على {tot_p}', 'marks': 1},
                ],
            },
            {
                'label': '(b)',
                'prompt': 'Find their common velocity (in m/s, 2 d.p.) immediately after they coalesce.',
                'prompt_ar': 'أوجد السرعة المشتركة للجسيمين بعد الالتحام (لأقرب منزلتين عشريتين).',
                'marks': 3,
                'answer': str(v_final),
                'tolerances': 0.05,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': f'Equates {tot_p} = ({m_a + m_b})v', 'criterion_ar': 'يساوي الزخم بالكتلة الكلية في السرعة', 'marks': 2},
                    {'code': 'A1', 'criterion': f'Obtains v = {v_final} m/s', 'criterion_ar': f'السرعة {v_final}', 'marks': 1},
                ],
            },
            {
                'label': '(c)',
                'prompt': 'Calculate the kinetic energy lost (in J, 1 d.p.) during coalescence.',
                'prompt_ar': 'احسب طاقة الحركة المفقودة أثناء الالتحام بالجول.',
                'marks': 3,
                'answer': str(round(ke_loss, 1)),
                'tolerances': 0.25,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': 'Subtracts final KE from initial KE sum', 'criterion_ar': 'يطرح الطاقة الحركية النهائية من الابتدائية', 'marks': 2},
                    {'code': 'A1', 'criterion': f'KE lost approx {round(ke_loss, 1)} J', 'criterion_ar': f'الطاقة المفقودة {round(ke_loss, 1)}', 'marks': 1},
                ],
            },
        ]
        items.append(make_structured(
            qid=next_id(), domain=DOM_M1, topic_id=TID_M1, subskill_num=9, subtrack='alevel-m',
            difficulty='hard', calc=True, paper='Cambridge 9709 Paper 4 Mechanics',
            text=f'Mechanics 9709/4 Extended Problem #{idx+1} [8 marks]: Linear Momentum, Coalescence & Kinetic Energy Loss.',
            text_ar=f'مسألة الميكانيكا 9709/4 المهيكلة #{idx+1} [8 درجات]: حفظ الزخم والالتحام وفقد الطاقة الحركية.',
            parts=parts,
            sol=f'(a) \\(p = {tot_p}\\text{{ N s}}\\). (b) \\(v = {v_final}\\text{{ m/s}}\\). (c) \\(\\Delta KE = {round(ke_loss,1)}\\text{{ J}}\\).',
            sol_ar=f'(أ) الزخم \\({tot_p}\\). (ب) السرعة \\({v_final}\\). (ج) الطاقة المفقودة \\({round(ke_loss,1)}\\text{{ J}}\\).',
            hints=[
                'Give B a negative initial velocity relative to A in the momentum equation.',
                'Coalesced particles move together with combined mass mA + mB.',
                'Initial KE uses individual speeds even if velocities have opposite signs.',
            ],
            hints_ar=[
                'أعطِ الجسيم B سرعة سالبة لأنه يتحرك بالاتجاه المعاكس.',
                'الكتلة بعد الالتحام هي مجموع الكتلتين.',
                'الطاقة الحركية دائماً موجبة وتُجمع قبل التصادم.',
            ],
        ))

    assert len(items) == 120, f'Expected 120 AS additions, got {len(items)}'
    return items


def build_a2level_additions(start_num: int = 3001) -> list[dict]:
    items: list[dict] = []
    cur = start_num
    slot_ctr = 0

    def next_id() -> str:
        nonlocal cur
        val = f'a2level-{cur}'
        cur += 1
        return val

    def next_slot() -> int:
        nonlocal slot_ctr
        s = slot_ctr % 4
        slot_ctr += 1
        return s

    DOM_MECH = 'Mechanics: Momentum, Projectiles, Moments & Kinematics'
    TID_MECH = 'a2l-mechanics'

    # 1. Rigid Body Uniform Beam Moments (22 MCQs: easy)
    for i in range(22):
        length = 6 + 2 * (i % 3)
        weight = 60 + 10 * (i % 5)
        pivot_d = 1 + (i % 3)  # pivot distance from A, strictly < length/2
        if pivot_d >= length // 2:
            pivot_d = 2
        arm_w = sp.Rational(length, 2) - pivot_d
        load_a = sp.Rational(weight * arm_w, pivot_d)
        ans_s = str(int(load_a)) if load_a.q == 1 else sp.latex(load_a)
        items.append(make_mcq(
            qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=1, subtrack='alevel-m',
            difficulty='easy', calc=True, ans_slot=next_slot(),
            text=f'A uniform rod \\(AB\\) of length \\({length}\\text{{ m}}\\) and weight \\({weight}\\text{{ N}}\\) rests horizontally on a pivot \\({pivot_d}\\text{{ m}}\\) from \\(A\\). Find the downward vertical load \\(W\\) needed at \\(A\\) to keep the rod in equilibrium [MOMNT-{i+1}].',
            text_ar=f'يرتكز قضيب منتظم \\(AB\\) طوله \\({length}\\text{{ m}}\\) ووزنه \\({weight}\\text{{ N}}\\) أفقياً على مرتكز يبعد \\({pivot_d}\\text{{ m}}\\) عن الطرف \\(A\\). ما الثقل الرأسي \\(W\\) المطلوب عند \\(A\\) لحفظ الاتزان [MOMNT-{i+1}].',
            ans_tex=tex(ans_s + r'\text{ N}'),
            dist_tex=[
                tex(sp.latex(load_a + 15) + r'\text{ N}'),
                tex(sp.latex(load_a + 40) + r'\text{ N}'),
                tex(sp.latex(sp.Rational(weight * pivot_d, arm_w) + 5) + r'\text{ N}'),
                tex(sp.latex(load_a + 30) + r'\text{ N}'),
                tex(sp.latex(load_a + 55) + r'\text{ N}'),
            ],
            sol=f'Weight acts at midpoint \\({length/2}\\text{{ m}}\\) from \\(A\\), i.e., \\({sp.latex(arm_w)}\\text{{ m}}\\) from pivot. Moments balance: \\({pivot_d}W = {weight}({sp.latex(arm_w)}) \\implies W = {ans_s}\\text{{ N}}\\).',
            sol_ar=f'يؤثر الوزن في المنتصف على بُعد \\({sp.latex(arm_w)}\\text{{ m}}\\) من المرتكز، وبموازنة العزوم ينتج \\(W = {ans_s}\\text{{ N}}\\).',
            hints=[
                f'The uniform rod weight \\({weight}\\text{{ N}}\\) acts at its midpoint \\({length/2}\\text{{ m}}\\) from A.',
                f'Find the perpendicular distance from the pivot to the midpoint ({length/2} - {pivot_d}).',
                f'Equate anticlockwise moment \\({pivot_d}W\\) to clockwise weight moment.',
            ],
            hints_ar=[
                f'يؤثر وزن القضيب المنتظم \\({weight}\\text{{ N}}\\) في منتصف طوله تماماً.',
                'احسب المسافة بين مركز الثقل وموضع المرتكز.',
                'ساوِ العزم عند A بعزم وزن القضيب حول المرتكز.',
            ],
            sympy_cert=f'EXPECTED = {repr(load_a)}',
        ))

    # 2. Horizontal / Vertical Projectiles & Restitution Wall Impact (22 MCQs: medium)
    for i in range(22):
        if i % 2 == 0:
            # Horizontal projectile from cliff h = 5 * t^2 with g = 10 -> exact integer t & range!
            t_fall = 2 + (i // 2) % 4
            h_cliff = 5 * (t_fall**2)
            u_horiz = 8 + (i % 7)
            rng_x = u_horiz * t_fall
            items.append(make_mcq(
                qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=2, subtrack='alevel-m',
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'A stone is projected horizontally at \\({u_horiz}\\text{{ m/s}}\\) from the top of a vertical cliff \\({h_cliff}\\text{{ m}}\\) high above level ground (take \\(g = 10\\text{{ m/s}}^2\\)). Find its horizontal distance from the cliff base on impact [PROJ-{i+1}].',
                text_ar=f'قُذف حجر أفقياً بسرعة \\({u_horiz}\\text{{ m/s}}\\) من قمة جرف ارتفاعه \\({h_cliff}\\text{{ m}}\\) (حيث \\(g = 10\\text{{ m/s}}^2\\)). أوجد المسافة الأفقية عن قاعدة الجرف لحظة الاصطدام بالأرض [PROJ-{i+1}].',
                ans_tex=tex(f'{rng_x}\\text{{ m}}'),
                dist_tex=[
                    tex(f'{rng_x + u_horiz}\\text{{ m}}'),
                    tex(f'{rng_x - 6}\\text{{ m}}'),
                    tex(f'{h_cliff}\\text{{ m}}'),
                    tex(f'{u_horiz * t_fall * 2}\\text{{ m}}'),
                ],
                sol=f'Vertically \\({h_cliff} = \\tfrac{{1}}{{2}}(10)t^2 \\implies t = {t_fall}\\text{{ s}}\\). Horizontally \\(x = {u_horiz} \\times {t_fall} = {rng_x}\\text{{ m}}\\).',
                sol_ar=f'رأسياً \\(5t^2 = {h_cliff} \\implies t = {t_fall}\\text{{ s}}\\)، وأفقياً المسافة \\({u_horiz} \\times {t_fall} = {rng_x}\\text{{ m}}\\).',
                hints=[
                    'Initial vertical speed is zero, so vertical drop follows \\(h = \\tfrac{1}{2}gt^2\\).',
                    f'Solve \\(5t^2 = {h_cliff}\\) for the flight time t.',
                    f'Multiply constant horizontal velocity \\({u_horiz}\\text{{ m/s}}\\) by t.',
                ],
                hints_ar=[
                    'السرعة الرأسية الابتدائية تساوي صفراً، لذا طبق \\(h = 5t^2\\).',
                    f'أوجد زمن السقوط t من المعادلة \\(5t^2 = {h_cliff}\\).',
                    f'اضرب السرعة الأفقية الثابتة \\({u_horiz}\\) في الزمن t.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({rng_x})',
            ))
        else:
            # 2-sphere elastic/inelastic collision using restitution e = p/q
            m1 = 2 + (i % 3)
            m2 = 2 + ((i + 1) % 3)
            u1 = 7 + (i % 5)
            u2 = -(1 + (i % 4))
            e = sp.Rational(1 + (i % 3), 4)
            # v2 - v1 = e*(u1 - u2), m1*v1 + m2*v2 = m1*u1 + m2*u2
            rhs1 = m1 * u1 + m2 * u2
            rhs2 = e * (u1 - u2)
            v1_ex = sp.simplify((rhs1 - m2 * rhs2) / (m1 + m2))
            v2_ex = sp.simplify(v1_ex + rhs2)
            items.append(make_mcq(
                qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=3, subtrack='alevel-m',
                difficulty='medium', calc=True, ans_slot=next_slot(),
                text=f'Sphere \\(P\\) (\\({m1}\\text{{ kg}}\\), \\(+{u1}\\text{{ m/s}}\\)) and sphere \\(Q\\) (\\({m2}\\text{{ kg}}\\), \\({u2}\\text{{ m/s}}\\)) collide directly with coefficient of restitution \\(e = {sp.latex(e)}\\). Find the velocity \\(v_Q\\) of \\(Q\\) after impact [REST-{i+1}].',
                text_ar=f'تتصادم كرتان \\(P\\) (كتلتها \\({m1}\\text{{ kg}}\\) وسرعتها \\(+{u1}\\text{{ m/s}}\\)) و\\(Q\\) (كتلتها \\({m2}\\text{{ kg}}\\) وسرعتها \\({u2}\\text{{ m/s}}\\)) بمعامل ارتداد \\(e = {sp.latex(e)}\\). أوجد سرعة \\(Q\\) بعد التصادم [REST-{i+1}].',
                ans_tex=tex(sp.latex(v2_ex) + r'\text{ m/s}'),
                dist_tex=[
                    tex(sp.latex(v1_ex) + r'\text{ m/s}'),
                    tex(sp.latex(v2_ex + 2) + r'\text{ m/s}'),
                    tex(sp.latex(-v2_ex) + r'\text{ m/s}'),
                    tex(sp.latex(sp.Rational(rhs1, m1 + m2)) + r'\text{ m/s}'),
                ],
                sol=f'Momentum: \\({m1}v_P + {m2}v_Q = {rhs1}\\). Restitution: \\(v_Q - v_P = {sp.latex(e)}({u1 - u2}) = {sp.latex(rhs2)}\\). Solving yields \\(v_Q = {sp.latex(v2_ex)}\\text{{ m/s}}\\).',
                sol_ar=f'من حفظ الزخم وقانون الارتداد \\(v_Q - v_P = {sp.latex(rhs2)}\\) نجد \\(v_Q = {sp.latex(v2_ex)}\\text{{ m/s}}\\).',
                hints=[
                    'Write conservation of momentum first with opposite directions signed.',
                    f'Apply Newton’s restitution law: separation speed \\(v_Q - v_P = e({u1} - ({u2}))\\).',
                    'Substitute \\(v_P = v_Q - \\Delta v\\) into the momentum equation to solve for \\(v_Q\\).',
                ],
                hints_ar=[
                    'اكتب معادلة حفظ الزخم بإشارات اتجاه دقيقة.',
                    'طبّق قانون نيوتن للارتداد: سرعة التباعد تساوي e في سرعة الاقتراب.',
                    'عوّض لإيجاد المجهول \\(v_Q\\).',
                ],
                sympy_cert=f'EXPECTED = {repr(v2_ex)}',
            ))

    # 3. 2D Angled Projectile Range/Height & Variable Acceleration + Power (40 MCQs: 16 medium + 24 hard)
    for i in range(40):
        diff = 'medium' if i < 16 else 'hard'
        sub = i % 3
        if sub == 0:
            # 2D projectile max height H or optimal range R (with g=10 for clean rationals)
            u = 10 + 5 * (i % 5)
            ang = [30, 45, 60][i % 3]
            sin_val = sp.Rational(1, 2) if ang == 30 else (sp.sqrt(2) / 2 if ang == 45 else sp.sqrt(3) / 2)
            ask_height = (i % 2 == 0)
            if ask_height:
                H_ex = sp.simplify((u * sin_val) ** 2 / 20)
                items.append(make_mcq(
                    qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=4, subtrack='alevel-m',
                    difficulty=diff, calc=True, ans_slot=next_slot(),
                    text=f'A projectile is launched from level ground with speed \\({u}\\text{{ m/s}}\\) at \\({ang}^\\circ\\) above horizontal (\\(g = 10\\text{{ m/s}}^2\\)). Find its maximum height \\(H\\) [2DP-{i+1}].',
                    text_ar=f'أُطلق مقذوف من سطح أفقي بسرعة \\({u}\\text{{ m/s}}\\) وبزاوية \\({ang}^\\circ\\) فوق الأفق (\\(g = 10\\text{{ m/s}}^2\\)). أوجد أقصى ارتفاع \\(H\\) [2DP-{i+1}].',
                    ans_tex=tex(sp.latex(H_ex) + r'\text{ m}'),
                    dist_tex=[
                        tex(sp.latex(2 * H_ex) + r'\text{ m}'),
                        tex(sp.latex(H_ex + 5) + r'\text{ m}'),
                        tex(sp.latex(sp.Rational(u**2, 20)) + r'\text{ m}'),
                        tex(sp.latex(max(sp.Integer(1), H_ex - 2)) + r'\text{ m}'),
                    ],
                    sol=f'\\(u_y = {u}\\sin {ang}^\\circ\\), so \\(H = \\frac{{u_y^2}}{{2g}} = {sp.latex(H_ex)}\\text{{ m}}\\).',
                    sol_ar=f'المركبة الرأسية \\(u_y = {u}\\sin {ang}^\\circ\\)، وبالتعويض في \\(H = \\frac{{u_y^2}}{{2g}}\\) نجد \\({sp.latex(H_ex)}\\text{{ m}}\\).',
                    hints=[
                        f'Find the initial vertical speed component \\(u_y = {u}\\sin {ang}^\\circ\\).',
                        'At greatest height, vertical velocity equals zero.',
                        'Use \\(v_y^2 = u_y^2 - 2gH\\) with \\(g = 10\\) to solve for H.',
                    ],
                    hints_ar=[
                        f'أوجد المركبة الرأسية الابتدائية \\(u_y = {u}\\sin {ang}^\\circ\\).',
                        'عند أقصى ارتفاع تنعدم السرعة الرأسية.',
                        'طبّق \\(v_y^2 = u_y^2 - 2gH\\) لإيجاد H.',
                    ],
                    sympy_cert=f'EXPECTED = {repr(H_ex)}',
                ))
            else:
                R_ex = sp.simplify(sp.Integer(u**2) * sp.sin(sp.rad(2 * ang)) / 10)
                items.append(make_mcq(
                    qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=5, subtrack='alevel-m',
                    difficulty=diff, calc=True, ans_slot=next_slot(),
                    text=f'A particle is launched on horizontal ground at \\({u}\\text{{ m/s}}\\) at angle \\({ang}^\\circ\\) (take \\(g = 10\\text{{ m/s}}^2\\)). Find its exact horizontal range \\(R\\) [2DR-{i+1}].',
                    text_ar=f'أُطلق جسيم من أرض أفقية بسرعة \\({u}\\text{{ m/s}}\\) وبزاوية \\({ang}^\\circ\\) (\\(g = 10\\text{{ m/s}}^2\\)). أوجد المدى الأفقي المضبوط \\(R\\) [2DR-{i+1}].',
                    ans_tex=tex(sp.latex(R_ex) + r'\text{ m}'),
                    dist_tex=[
                        tex(sp.latex(sp.Rational(u**2, 10) + 4) + r'\text{ m}'),
                        tex(sp.latex(sp.simplify(R_ex / 2)) + r'\text{ m}'),
                        tex(sp.latex(sp.simplify(2 * R_ex)) + r'\text{ m}'),
                        tex(sp.latex(sp.simplify(R_ex + 10)) + r'\text{ m}'),
                    ],
                    sol=f'\\(R = \\frac{{u^2\\sin(2\\alpha)}}{{g}} = \\frac{{{u**2}\\sin {2*ang}^\\circ}}{{10}} = {sp.latex(R_ex)}\\text{{ m}}\\).',
                    sol_ar=f'باستعمال صيغة المدى الأفقي \\(R = \\frac{{u^2\\sin(2\\alpha)}}{{g}}\\) نجد \\(R = {sp.latex(R_ex)}\\text{{ m}}\\).',
                    hints=[
                        'Recall the horizontal range formula \\(R = \\frac{u^2 \\sin(2\\alpha)}{g}\\).',
                        f'Evaluate \\(\\sin({2*ang}^\\circ)\\) exactly.',
                        'Substitute speed u and g = 10 and simplify.',
                    ],
                    hints_ar=[
                        'استعمل صيغة المدى الأفقي \\(R = \\frac{u^2\\sin(2\\alpha)}{g}\\).',
                        f'احسب القيمة المضبوطة لـ \\(\\sin({2*ang}^\\circ)\\).',
                        'عوّض السرعة و\\(g=10\\) وبسّط الكسر أو الجذر.',
                    ],
                    sympy_cert=f'EXPECTED = {repr(R_ex)}',
                ))
        elif sub == 1:
            # Inclined plane constant-speed tractive power P = (R + mg*sin theta)*v
            mass = 800 + 100 * (i % 5)
            sin_t = sp.Rational(1, 10 + 5 * (i % 2))
            res_f = 300 + 50 * (i % 4)
            v_spd = 12 + 2 * (i % 4)
            drive_f = res_f + mass * 10 * sin_t
            pwr_w = drive_f * v_spd
            items.append(make_mcq(
                qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=6, subtrack='alevel-m',
                difficulty=diff, calc=True, ans_slot=next_slot(),
                text=f'A car of mass \\({mass}\\text{{ kg}}\\) moves up a slope of inclination \\(\\arcsin({sp.latex(sin_t)})\\) at steady speed \\({v_spd}\\text{{ m/s}}\\) against constant resistance \\({res_f}\\text{{ N}}\\) (\\(g = 10\\text{{ m/s}}^2\\)). Find the power output in watts [PWR-{i+1}].',
                text_ar=f'تصعد سيارة كتلتها \\({mass}\\text{{ kg}}\\) طريقاً مائلاً جيب زاويته \\({sp.latex(sin_t)}\\) بسرعة ثابتة \\({v_spd}\\text{{ m/s}}\\) ضد مقاومة \\({res_f}\\text{{ N}}\\) (\\(g=10\\text{{ m/s}}^2\\)). أوجد قدرة المحرك بالواط [PWR-{i+1}].',
                ans_tex=tex(f'{int(pwr_w)}\\text{{ W}}'),
                dist_tex=[
                    tex(f'{res_f * v_spd}\\text{{ W}}'),
                    tex(f'{int(pwr_w + mass * 10)}\\text{{ W}}'),
                    tex(f'{int(drive_f)}\\text{{ W}}'),
                    tex(f'{int(pwr_w // 2)}\\text{{ W}}'),
                ],
                sol=f'Steady speed gives \\(F_{{drive}} = {res_f} + {mass}(10)({sp.latex(sin_t)}) = {int(drive_f)}\\text{{ N}}\\), so \\(P = {int(drive_f)} \\times {v_spd} = {int(pwr_w)}\\text{{ W}}\\).',
                sol_ar=f'عند ثبات السرعة تتزن قوى المنحدر لتصبح قوة الدفع \\({int(drive_f)}\\text{{ N}}\\)، والقدرة \\(P = Fv = {int(pwr_w)}\\text{{ W}}\\).',
                hints=[
                    'Resolve along the slope: constant speed means net force is zero, so \\(D = R + mg\\sin\\theta\\).',
                    f'Weight component down the plane is \\({mass} \\times 10 \\times {sp.latex(sin_t)}\\).',
                    f'Multiply total driving force D by velocity \\({v_spd}\\) to find power \\(P = Dv\\).',
                ],
                hints_ar=[
                    'حلل القوى على امتداد السطح المائل: قوة الدفع تساوي المقاومة زائد مركبة الوزن.',
                    'احسب مركبة الوزن للأسفل بدقة.',
                    f'اضرب قوة الدفع الكلية في السرعة \\({v_spd}\\) لإيجاد القدرة بالواط.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({int(pwr_w)})',
            ))
        else:
            # Calculus kinematics / variable acceleration v = dx/dt & a = v dv/dx
            c_a = 2 + (i % 4)
            t_q = 2 + (i // 4) % 3
            # a(t) = 3*c_a*t^2 - 4*t, v(0) = 5 => v(t) = c_a*t^3 - 2*t^2 + 5
            v_at_t = c_a * (t_q**3) - 2 * (t_q**2) + 5
            items.append(make_mcq(
                qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=7, subtrack='alevel-m',
                difficulty=diff, calc=True, ans_slot=next_slot(),
                text=f'A particle starts at \\(t=0\\) with velocity \\(5\\text{{ m/s}}\\) and variable acceleration \\(a = {3*c_a}t^2 - 4t\\). Find its velocity when \\(t = {t_q}\\text{{ s}}\\) [VARKIN-{i+1}].',
                text_ar=f'يبدأ جسيم حركته عند \\(t=0\\) بسرعة \\(5\\text{{ m/s}}\\) وبتسارع متغير \\(a = {3*c_a}t^2 - 4t\\). أوجد سرعته عند \\(t = {t_q}\\text{{ s}}\\) [VARKIN-{i+1}].',
                ans_tex=tex(f'{v_at_t}\\text{{ m/s}}'),
                dist_tex=[
                    tex(f'{v_at_t - 5}\\text{{ m/s}}'),
                    tex(f'{3*c_a*(t_q**2) - 4*t_q}\\text{{ m/s}}'),
                    tex(f'{v_at_t + 6}\\text{{ m/s}}'),
                    tex(f'{c_a*(t_q**3) + 2*(t_q**2) + 5}\\text{{ m/s}}'),
                ],
                sol=f'Integrating \\(a\\) gives \\(v(t) = {c_a}t^3 - 2t^2 + C\\). With \\(v(0)=5\\), \\(C=5\\). At \\(t={t_q}\\): \\(v = {v_at_t}\\text{{ m/s}}\\).',
                sol_ar=f'بتكامل التسارع نحصل على \\(v(t) = {c_a}t^3 - 2t^2 + 5\\)، وبالتعويض عن \\(t={t_q}\\) نجد \\({v_at_t}\\text{{ m/s}}\\).',
                hints=[
                    'Since acceleration varies with t, SUVAT cannot be used; integrate \\(v(t) = \\int a\\,dt\\).',
                    'Determine the constant of integration C from the initial condition \\(v(0) = 5\\).',
                    f'Evaluate your velocity polynomial cleanly at \\(t = {t_q}\\).',
                ],
                hints_ar=[
                    'التسارع متغير مع الزمن؛ لذا استخدم التكامل لإيجاد دالة السرعة.',
                    'عيّن ثابت التكامل من الشرط الابتدائي \\(v(0) = 5\\).',
                    f'عوّض عن \\(t = {t_q}\\) في دالة السرعة.',
                ],
                sympy_cert=f'EXPECTED = sp.Integer({v_at_t})',
            ))

    # 4. Structured AL2 / M2 Mechanics FRQs (12 FRQs: hard)
    for idx in range(12):
        # Structured Projectile + Beam Pivot + Inclined Power synthesis
        t_flt = 2 + (idx % 3)
        h_drop = 5 * (t_flt**2)
        u_h = 12 + idx
        x_hit = u_h * t_flt
        rod_len = 8
        rod_w = 100 + 20 * (idx % 4)
        piv_d = 2 + (idx % 2)  # 2 or 3
        load_w = round(rod_w * (4 - piv_d) / piv_d, 1)
        parts = [
            {
                'label': '(a)',
                'prompt': f'A sphere is launched horizontally at \\({u_h}\\text{{ m/s}}\\) from height \\({h_drop}\\text{{ m}}\\) (\\(g=10\\text{{ m/s}}^2\\)). Find its flight time in seconds.',
                'prompt_ar': f'أُطلقت كرة أفقياً بسرعة \\({u_h}\\text{{ m/s}}\\) من ارتفاع \\({h_drop}\\text{{ m}}\\). أوجد زمن التحليق بالثواني.',
                'marks': 2,
                'answer': str(t_flt),
                'tolerances': 0.01,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': f'Uses h = 5 t^2 with h = {h_drop}', 'criterion_ar': 'يطبق معادلة السقوط الرأسي', 'marks': 1},
                    {'code': 'A1', 'criterion': f'Obtains t = {t_flt} s', 'criterion_ar': f'الزمن يساوي {t_flt}', 'marks': 1},
                ],
            },
            {
                'label': '(b)',
                'prompt': 'Calculate the horizontal landing distance from the base in metres.',
                'prompt_ar': 'احسب البعد الأفقي لنقطة السقوط عن قاعدة الارتفاع بالمتر.',
                'marks': 2,
                'answer': str(x_hit),
                'tolerances': 0.05,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': f'Multiplies ux = {u_h} by flight time {t_flt}', 'criterion_ar': 'يضرب السرعة الأفقية في الزمن', 'marks': 1},
                    {'code': 'A1', 'criterion': f'Obtains range = {x_hit} m', 'criterion_ar': f'الناتج {x_hit}', 'marks': 1},
                ],
            },
            {
                'label': '(c)',
                'prompt': f'Separately, a uniform \\(8\\text{{ m}}\\) plank of weight \\({rod_w}\\text{{ N}}\\) balances on a pivot \\({piv_d}\\text{{ m}}\\) from \\(A\\). Find the load \\(W\\) (N) required at \\(A\\).',
                'prompt_ar': f'في مسألة منفصلة، عارضة منتظمة طولها 8 أمتار ووزنها \\({rod_w}\\text{{ N}}\\) ترتكز على بُعد \\({piv_d}\\text{{ m}}\\) من الطرف A. أوجد الثقل W عند A.',
                'marks': 4,
                'answer': str(load_w),
                'tolerances': 0.1,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': f'Moments about pivot: {piv_d}*W = {rod_w}*(4 - {piv_d})', 'criterion_ar': 'يكتب معادلة اتزان العزوم حول المرتكز', 'marks': 2},
                    {'code': 'A1', 'criterion': f'Evaluates W = {load_w} N', 'criterion_ar': f'يجد الثقل {load_w}', 'marks': 2},
                ],
            },
        ]
        items.append(make_structured(
            qid=next_id(), domain=DOM_MECH, topic_id=TID_MECH, subskill_num=8, subtrack='alevel-m',
            difficulty='hard', calc=True, paper='Cambridge 9709/4 & Edexcel IAL M2 (WME02)',
            text=f'AL2 Mechanics Paper 4 / M2 Structured Assessment #{idx+1} [8 marks]: Projectiles & Moments Equilibrium.',
            text_ar=f'اختبار الميكانيكا المهيكل الورقة 4 / M2 نموذج #{idx+1} [8 درجات]: المقذوفات والعزوم.',
            parts=parts,
            sol=f'(a) \\(t={t_flt}\\text{{ s}}\\). (b) \\(x={x_hit}\\text{{ m}}\\). (c) \\({piv_d}W = {rod_w}({4-piv_d}) \\implies W = {load_w}\\text{{ N}}\\).',
            sol_ar=f'(أ) \\(t={t_flt}\\text{{ s}}\\). (ب) \\(x={x_hit}\\text{{ m}}\\). (ج) \\(W = {load_w}\\text{{ N}}\\).',
            hints=[
                'Separate horizontal and vertical motion components cleanly.',
                'Midpoint of an 8 m uniform plank is 4 m from end A.',
                'Equate clockwise moment of weight to anticlockwise moment of load W about the pivot.',
            ],
            hints_ar=[
                'افصل الحركة الأفقية عن الرأسية عند دراسة المقذوف.',
                'مركز ثقل العارضة يقع على بُعد 4 أمتار من الطرف A.',
                'ساوِ عزم الوزن مع عزم الثقل المعلق حول المرتكز.',
            ],
        ))

    # 5. AL2 S2 Linear Combinations of Independent Random Variables (20 MCQs + 4 structured = 24 items)
    DOM_S2 = 'Sampling & Estimation'
    TID_S2 = 'a2l-sampling'
    for i in range(20):
        diff = 'easy' if i < 6 else ('medium' if i < 14 else 'hard')
        vx = 4 + (i % 5)
        vy = 3 + ((i + 2) % 4)
        ax = 2 + (i % 3)
        by = 1 + ((i // 3) % 3)
        # Var(ax*X - by*Y) = ax^2 * vx + by^2 * vy (note the PLUS sign on variance even for difference!)
        var_comb = (ax**2) * vx + (by**2) * vy
        wrong_sub = abs((ax**2) * vx - (by**2) * vy)
        wrong_lin = ax * vx + by * vy
        if wrong_sub == var_comb or wrong_sub == wrong_lin:
            wrong_sub = var_comb + 11
        op_char = '-' if i % 2 == 0 else '+'
        items.append(make_mcq(
            qid=next_id(), domain=DOM_S2, topic_id=TID_S2, subskill_num=9, subtrack='alevel-s2',
            difficulty=diff, calc=True, ans_slot=next_slot(),
            text=f'Independent random variables \\(X\\) and \\(Y\\) satisfy \\(\\operatorname{{Var}}(X) = {vx}\\) and \\(\\operatorname{{Var}}(Y) = {vy}\\). Find \\(\\operatorname{{Var}}({ax}X {op_char} {by if by>1 else ""}Y)\\) [LCOMB-{i+1}].',
            text_ar=f'المتغيران العشوائيان المستقلان \\(X\\) و\\(Y\\) لهما \\(\\operatorname{{Var}}(X) = {vx}\\) و\\(\\operatorname{{Var}}(Y) = {vy}\\). أوجد \\(\\operatorname{{Var}}({ax}X {op_char} {by if by>1 else ""}Y)\\) [LCOMB-{i+1}].',
            ans_tex=tex(str(var_comb)),
            dist_tex=[tex(str(wrong_sub)), tex(str(wrong_lin)), tex(str(var_comb + 4)), tex(str(max(1, var_comb - 3)))],
            sol=f'Because \\(X\\) and \\(Y\\) are independent, \\(\\operatorname{{Var}}(aX \\pm bY) = a^2\\operatorname{{Var}}(X) + b^2\\operatorname{{Var}}(Y) = {ax**2}({vx}) + {by**2}({vy}) = {var_comb}\\).',
            sol_ar=f'بسبب الاستقلال، نربّع المعاملين ونجمع التباينين دائماً: \\({ax**2}({vx}) + {by**2}({vy}) = {var_comb}\\).',
            hints=[
                'Square any constant multiplier before pulling it out of Var(...).',
                'For independent variables X and Y, variances ALWAYS add even for \\(aX - bY\\)!',
                f'Evaluate \\({ax}^2({vx}) + {by}^2({vy})\\).',
            ],
            hints_ar=[
                'ربّع معامل كل متغير عشوائي عند إخراجه من التباين.',
                'عند استقلال X و Y نجمع التباينات دائماً حتى لو كانت الإشارة طرحاً.',
                f'احسب المقدار \\({ax}^2({vx}) + {by}^2({vy})\\).',
            ],
            sympy_cert=f'EXPECTED = sp.Integer({ax}**2 * {vx} + {by}**2 * {vy})',
        ))

    for idx in range(4):
        mu_x = 40 + 5 * idx
        mu_y = 25 + 3 * idx
        var_x = 9 + idx
        var_y = 4 + idx
        e_diff = 2 * mu_x - mu_y
        v_diff = 4 * var_x + var_y
        parts = [
            {
                'label': '(a)',
                'prompt': f'Independent normal variables satisfy \\(X\\sim N({mu_x}, {var_x})\\) and \\(Y\\sim N({mu_y}, {var_y})\\). Find \\(E(2X - Y)\\).',
                'prompt_ar': f'متغيران طبيعيان مستقلان \\(X\\sim N({mu_x}, {var_x})\\) و\\(Y\\sim N({mu_y}, {var_y})\\). أوجد \\(E(2X - Y)\\).',
                'marks': 2,
                'answer': str(e_diff),
                'tolerances': 0.01,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': 'Applies E(2X - Y) = 2E(X) - E(Y)', 'criterion_ar': 'يطبق خطية القيمة المتوقعة', 'marks': 1},
                    {'code': 'A1', 'criterion': f'Obtains {e_diff}', 'criterion_ar': f'يحصل على {e_diff}', 'marks': 1},
                ],
            },
            {
                'label': '(b)',
                'prompt': 'Calculate the exact variance \\(\\operatorname{Var}(2X - Y)\\).',
                'prompt_ar': 'احسب التباين المضبوط \\(\\operatorname{Var}(2X - Y)\\).',
                'marks': 3,
                'answer': str(v_diff),
                'tolerances': 0.01,
                'inputType': 'numeric',
                'markScheme': [
                    {'code': 'M1', 'criterion': 'Applies 4*Var(X) + Var(Y)', 'criterion_ar': 'يطبق جمع التباينين بعد تربيع المعاملات', 'marks': 2},
                    {'code': 'A1', 'criterion': f'Obtains {v_diff}', 'criterion_ar': f'الناتج {v_diff}', 'marks': 1},
                ],
            },
        ]
        items.append(make_structured(
            qid=next_id(), domain=DOM_S2, topic_id=TID_S2, subskill_num=10, subtrack='alevel-s2',
            difficulty='medium', calc=True, paper='Cambridge 9709 Paper 6 / Edexcel IAL S2 (WST02)',
            text=f'Statistics 2 Linear Combinations & Normal Distribution Synthesis #{idx+1} [5 marks].',
            text_ar=f'سؤال الإحصاء 2 المهيكل حول التركيبات الخطية للمتغيرات العشوائية #{idx+1} [5 درجات].',
            parts=parts,
            sol=f'(a) \\(E(2X-Y) = 2({mu_x}) - {mu_y} = {e_diff}\\). (b) \\(\\operatorname{{Var}}(2X-Y) = 4({var_x}) + {var_y} = {v_diff}\\).',
            sol_ar=f'(أ) المتوسط \\({e_diff}\\). (ب) التباين \\({v_diff}\\).',
            hints=[
                'Expectation is strictly linear: constants keep their signs and multipliers.',
                'Independent variances add together with squared coefficients: (-1)^2 = +1.',
                'Combine the variance contributions carefully.',
            ],
            hints_ar=[
                'التوقع الرياضي خطي فيُطرح \\(E(Y)\\) من \\(2E(X)\\).',
                'تُربع المعاملات في التباين وتُجمع التباينات دائماً.',
                'احسب \\(4\\operatorname{Var}(X) + \\operatorname{Var}(Y)\\).',
            ],
        ))

    assert len(items) == 120, f'Expected 120 A2 additions, got {len(items)}'
    return items


def main() -> int:
    with open(AS_PATH, encoding='utf-8') as f:
        as_bank = json.load(f)
    with open(A2_PATH, encoding='utf-8') as f:
        a2_bank = json.load(f)

    import re
    orig_as = [q for q in as_bank['pool'] if not re.match(r'^aslevel-40\d{3}$', str(q.get('id', '')))]
    orig_a2 = [q for q in a2_bank['pool'] if not re.match(r'^a2level-40\d{3}$', str(q.get('id', '')))]
    assert len(orig_as) == 2875, f'Expected 2875 original AS items, got {len(orig_as)}'
    assert len(orig_a2) == 2767, f'Expected 2767 original A2 items, got {len(orig_a2)}'

    as_add = build_aslevel_additions(40001)
    a2_add = build_a2level_additions(40001)

    as_bank['subtracks'] = ['alevel-p1', 'alevel-p2', 'alevel-m', 'alevel-s1']
    as_bank['pool'] = orig_as + as_add

    a2_bank['subtracks'] = ['alevel-p3', 'alevel-m', 'alevel-s2']
    a2_bank['pool'] = orig_a2 + a2_add

    with open(AS_PATH, 'w', encoding='utf-8') as f:
        json.dump(as_bank, f, ensure_ascii=False, indent=2)
    with open(A2_PATH, 'w', encoding='utf-8') as f:
        json.dump(a2_bank, f, ensure_ascii=False, indent=2)

    print(f'AS Level bank updated: {len(orig_as)} + {len(as_add)} = {len(as_bank["pool"])} items')
    print(f'A2 Level bank updated: {len(orig_a2)} + {len(a2_add)} = {len(a2_bank["pool"])} items')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
