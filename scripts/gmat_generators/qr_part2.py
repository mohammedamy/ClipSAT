"""GMAT Focus QR Part 2 generators: gmat-algebra-equations (165), gmat-functions-sequences (165), gmat-counting-probability-stats (165)."""

from __future__ import annotations
import math
import sympy as sp
from .common import (
    ORGS, poss, indef, place_choices, wrap_qr_frame,
    distinct_int_distractors, distinct_frac_distractors, fmt_frac, make_item,
)


def build_alg_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    vpairs = [('x', 'y'), ('u', 'v'), ('a', 'b'), ('p', 'q'), ('m', 'n'), ('r', 's'), ('c', 'd'), ('j', 'k')]
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        sub = k % 21
        var_i = k // 21
        v1, v2 = vpairs[var_i % 8]
        org_en, org_ar = ORGS[k % len(ORGS)]
        cert = None
        fig = None

        if sub == 0:
            # Linear combination shortcut: a*v1 + b*v2 = C1 and b*v1 + a*v2 = C2 -> find v1 + v2
            a, b = 3 + (var_i % 4), 7 + ((var_i + 1) % 5)
            x0, y0 = 2 + (var_i % 5), 3 + (k % 4)
            C1 = a * x0 + b * y0
            C2 = b * x0 + a * y0
            ans = x0 + y0
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({C1} + {C2}) // ({a} + {b})'
            qe = [
                f'If \\({a}{v1} + {b}{v2} = {C1}\\) and \\({b}{v1} + {a}{v2} = {C2}\\), compute \\({v1} + {v2}\\) without solving separately.',
                f'Given the coupled linear equations \\({a}{v1} + {b}{v2} = {C1}\\) and \\({b}{v1} + {a}{v2} = {C2}\\), find the exact sum \\({v1} + {v2}\\).',
                f'Suppose real variables satisfy \\({a}{v1} + {b}{v2} = {C1}\\) simultaneously with \\({b}{v1} + {a}{v2} = {C2}\\). What is \\({v1} + {v2}\\)?',
                f'When \\({a}{v1} + {b}{v2} = {C1}\\) and \\({b}{v1} + {a}{v2} = {C2}\\) hold together, determine \\({v1} + {v2}\\).',
                f'At {org_en}, resource weights meet \\({a}{v1} + {b}{v2} = {C1}\\) and \\({b}{v1} + {a}{v2} = {C2}\\). Find total load \\({v1} + {v2}\\).',
                f'Evaluate \\({v1} + {v2}\\) directly from the symmetric system \\({a}{v1} + {b}{v2} = {C1}\\), \\({b}{v1} + {a}{v2} = {C2}\\).',
                f'Adding both relations \\({a}{v1} + {b}{v2} = {C1}\\) and \\({b}{v1} + {a}{v2} = {C2}\\) yields what numerical value for \\({v1} + {v2}\\)?',
                f'For real numbers obeying \\({a}{v1} + {b}{v2} = {C1}\\) and \\({b}{v1} + {a}{v2} = {C2}\\), calculate \\({v1} + {v2}\\).',
            ][var_i % 8]
            qa = f'إذا كان \\({a}{v1} + {b}{v2} = {C1}\\) و\\({b}{v1} + {a}{v2} = {C2}\\)، فما قيمة \\({v1} + {v2}\\)؟'
            se = f'Add both equations: \\(({a+b})({v1}+{v2}) = {C1+C2} \\implies {v1}+{v2} = {ans}\\).'
            sa = f'بجمع المعادلتين ثم القسمة على \\({a+b}\\) نحصل على \\({v1} + {v2} = {ans}\\).'

        elif sub == 1:
            # Symmetric identity: v1 +- v2 = d, v1*v2 = p -> v1^2 + v2^2
            x0 = 4 + var_i
            y0 = 1 + (k % 3) + (var_i % 2)
            diff_v = x0 - y0 if var_i % 2 == 0 else x0 + y0
            prod_v = x0 * y0
            ans = x0**2 + y0**2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2*prod_v, 2*prod_v, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            op_s = '-' if var_i % 2 == 0 else '+'
            conds = [
                f'real quantities \\({v1}\\) and \\({v2}\\) satisfy \\({v1} {op_s} {v2} = {diff_v}\\) alongside product \\({v1}{v2} = {prod_v}\\)',
                f'parametric weights \\({v1}, {v2}\\) obey \\({v1} {op_s} {v2} = {diff_v}\\) with joint constraint \\({v1}{v2} = {prod_v}\\)',
                f'two factors fulfill \\({v1} {op_s} {v2} = {diff_v}\\) while multiplying to \\({v1}{v2} = {prod_v}\\)',
                f'the linear relation \\({v1} {op_s} {v2} = {diff_v}\\) holds simultaneously with \\({v1}{v2} = {prod_v}\\)',
            ]
            asks = [
                f'exact value of \\({v1}^2 + {v2}^2\\)',
                f'sum of squares \\({v1}^2 + {v2}^2\\)',
                f'quadratic total \\({v1}^2 + {v2}^2\\) without solving individually',
                f'numerical quantity \\({v1}^2 + {v2}^2\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا حقق العددان الحقيقيان \\({v1} {op_s} {v2} = {diff_v}\\) و\\({v1}{v2} = {prod_v}\\)، فما قيمة \\({v1}^2 + {v2}^2\\)؟'
            se = f'Square \\(({v1} {op_s} {v2})^2 = {diff_v}^2\\) and adjust by \\(2{v1}{v2} = {2*prod_v}\\): \\({v1}^2 + {v2}^2 = {ans}\\).'
            sa = f'بتربيع الطرفين وتعويض حاصل الضرب نحصل على \\({v1}^2 + {v2}^2 = {ans}\\).'

        elif sub == 2:
            # (v1 + v2)^2 - (v1 - v2)^2 = 4*v1*v2 -> solve for product
            s_v = 11 + var_i * 2
            d_v = 3 + (k % 5)
            if (s_v % 2) != (d_v % 2):
                s_v += 1
            xy_4 = s_v**2 - d_v**2
            ans = xy_4 // 4
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = ({s_v}**2 - {d_v}**2) // 4'
            conds = [
                f'\\(({v1} + {v2})^2 = {s_v**2}\\) simultaneously with \\(({v1} - {v2})^2 = {d_v**2}\\)',
                f'the squared sum equals \\(({v1} + {v2})^2 = {s_v**2}\\) while the squared difference is \\(({v1} - {v2})^2 = {d_v**2}\\)',
                f'metrics satisfy \\(({v1} + {v2})^2 = {s_v**2}\\) and \\(({v1} - {v2})^2 = {d_v**2}\\)',
                f'variables yield \\(({v1} + {v2})^2 = {s_v**2}\\) together with \\(({v1} - {v2})^2 = {d_v**2}\\)',
            ]
            asks = [
                f'exact product \\({v1}{v2}\\)',
                f'bilinear term \\({v1}{v2}\\)',
                f'value of \\({v1}{v2}\\) from the identity',
                f'resulting product \\({v1} \\cdot {v2}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كان \\(({v1} + {v2})^2 = {s_v**2}\\) و\\(({v1} - {v2})^2 = {d_v**2}\\)، فما قيمة \\({v1}{v2}\\)؟'
            se = f'Use \\(({v1}+{v2})^2 - ({v1}-{v2})^2 = 4{v1}{v2}\\): \\({s_v**2 - d_v**2} / 4 = {ans}\\).'
            sa = f'بطرح المربعين والقسمة على ٤ نجد \\({v1}{v2} = {ans}\\).'

        elif sub == 3:
            # Difference of squares
            a0 = 7 + var_i + (k % 3)
            b0 = 2 + (var_i % 4)
            if a0 <= b0:
                a0 = b0 + 3
            s_v = a0 + b0
            d_v = a0 - b0
            d2 = a0**2 - b0**2
            ans = d_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'\\({v1} + {v2} = {s_v}\\) alongside \\({v1}^2 - {v2}^2 = {d2}\\)',
                f'two real numbers sum to \\({v1} + {v2} = {s_v}\\) with square difference \\({v1}^2 - {v2}^2 = {d2}\\)',
                f'conditions \\({v1} + {v2} = {s_v}\\) and \\({v1}^2 - {v2}^2 = {d2}\\) both hold',
                f'we know \\({v1}^2 - {v2}^2 = {d2}\\) while \\({v1} + {v2} = {s_v}\\)',
            ]
            asks = [
                f'difference \\({v1} - {v2}\\)',
                f'numerical quantity \\({v1} - {v2}\\)',
                f'positive gap \\({v1} - {v2}\\)',
                f'exact quotient representing \\({v1} - {v2}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كان \\({v1} + {v2} = {s_v}\\) و\\({v1}^2 - {v2}^2 = {d2}\\)، فما قيمة \\({v1} - {v2}\\)؟'
            se = f'Factor \\({v1}^2 - {v2}^2 = ({v1}+{v2})({v1}-{v2}) = {d2}\\); dividing by {s_v} gives \\({ans}\\).'
            sa = f'بقسمة الفرق بين مربعين على {s_v} نحصل على {ans}.'

        elif sub == 4:
            # Vieta's formulas
            a_c = 1 + (var_i % 3)
            b_c = -(5 + (k % 6))
            c_c = 3 + ((var_i + 1) % 5)
            if var_i % 2 == 0:
                res = sp.Rational(-b_c, c_c)
                ask_tex = f'\\frac{{1}}{{{v1}}} + \\frac{{1}}{{{v2}}}'
                se = f'Combine \\(\\frac{{{v1}+{v2}}}{{{v1}{v2}}}\\); Vieta yields sum \\({sp.Rational(-b_c, a_c)}\\) and product \\({sp.Rational(c_c, a_c)}\\), giving quotient \\({fmt_frac(res)[2:-2]}\\).'
            else:
                r_s = sp.Rational(-b_c, a_c)
                p_s = sp.Rational(c_c, a_c)
                res = r_s**2 - 2 * p_s
                ask_tex = f'{v1}^2 + {v2}^2'
                se = f'Compute \\(({v1}+{v2})^2 - 2{v1}{v2} = ({r_s})^2 - 2({p_s}) = {fmt_frac(res)[2:-2]}\\).'
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q) if res > 0 else distinct_frac_distractors(abs(res.p) + 1, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            a_txt = '' if a_c == 1 else str(a_c)
            conds = [
                f'\\({v1}\\) and \\({v2}\\) represent both roots of \\({a_txt}t^2 - {-b_c}t + {c_c} = 0\\)',
                f'quadratic \\({a_txt}t^2 - {-b_c}t + {c_c} = 0\\) admits real or complex solutions \\({v1}\\) and \\({v2}\\)',
                f'quantities \\({v1}, {v2}\\) solve \\({a_txt}t^2 - {-b_c}t + {c_c} = 0\\)',
                f'\\({a_txt}t^2 - {-b_c}t + {c_c} = 0\\) factors cleanly around roots \\({v1}\\) and \\({v2}\\)',
            ]
            asks = [
                f'symmetric root expression \\({ask_tex}\\)',
                f'exact rational value of \\({ask_tex}\\) without solving for roots',
                f'value of \\({ask_tex}\\) via Vieta relations',
                f'result of \\({ask_tex}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ليكن \\({v1}\\) و\\({v2}\\) جذري المعادلة \\({a_txt}t^2 - {-b_c}t + {c_c} = 0\\). أوجد قيمة \\({ask_tex}\\).'
            sa = f'باستخدام علاقات فييتا للمجموع وحاصل الضرب ينتج المقدار {ans_s}.'

        elif sub == 5:
            # Zero-discriminant parameter
            m_sq = 1 + (var_i % 4)
            s_sq = 2 + (k % 5)
            a_c, c_c = m_sq, m_sq * (s_sq ** 2)
            ans = 2 * m_sq * s_sq
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-m_sq, m_sq, 2 * m_sq], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            a_s = '' if a_c == 1 else str(a_c)
            conds = [
                f'quadratic \\({a_s}t^2 - {v1}t + {c_c} = 0\\) possesses exactly one repeated real root',
                f'parabola \\(y = {a_s}t^2 - {v1}t + {c_c}\\) touches the horizontal axis at a single point with \\({v1} \\gt 0\\)',
                f'equation \\({a_s}t^2 - {v1}t + {c_c} = 0\\) has zero discriminant for positive constant \\({v1}\\)',
                f'there is only one distinct real solution to \\({a_s}t^2 - {v1}t + {c_c} = 0\\) where \\({v1} \\gt 0\\)',
            ]
            asks = [
                f'positive parameter \\({v1}\\)',
                f'required coefficient \\({v1} \\gt 0\\)',
                f'exact positive constant \\({v1}\\)',
                f'unique positive integer \\({v1}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أوجد الثابت الموجب \\({v1}\\) الذي يجعل للمعادلة \\({a_s}t^2 - {v1}t + {c_c} = 0\\) جذراً حقيقياً وحيداً.'
            se = f'Set discriminant to zero: \\({v1}^2 - 4({a_c})({c_c}) = 0 \\implies {v1} = \\sqrt{{{4*a_c*c_c}}} = {ans}\\).'
            sa = f'بوضع المميز مساوياً للصفر نحصل على \\({v1} = {ans}\\).'

        elif sub == 6:
            # Exponential factoring sum
            b_base = [2, 3, 5, 2, 3, 2, 5, 3][var_i % 8]
            shift_p = 1 + (var_i % 3)
            ans = 2 + (k % 5)
            rhs_coef = b_base**shift_p + 1
            rhs_val = rhs_coef * (b_base ** ans)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'exponential powers combine via \\({b_base}^{{{v1} + {shift_p}}} + {b_base}^{{{v1}}} = {rhs_val:,}\\)',
                f'real variable \\({v1}\\) satisfies \\({b_base}^{{{v1} + {shift_p}}} + {b_base}^{{{v1}}} = {rhs_val:,}\\)',
                f'sum of powers \\({b_base}^{{{v1} + {shift_p}}} + {b_base}^{{{v1}}}\\) equals \\({rhs_val:,}\\)',
                f'exponential equation \\({b_base}^{{{v1} + {shift_p}}} + {b_base}^{{{v1}}} = {rhs_val:,}\\) holds',
            ]
            asks = [
                f'value of exponent \\({v1}\\)',
                f'exact integer \\({v1}\\)',
                f'solution \\({v1}\\) obtained by factoring \\({b_base}^{{{v1}}}\\)',
                f'real unknown \\({v1}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كان \\({b_base}^{{{v1} + {shift_p}}} + {b_base}^{{{v1}}} = {rhs_val:,}\\)، فما قيمة \\({v1}\\)؟'
            se = f'Factor \\({b_base}^{{{v1}}}({b_base}^{shift_p} + 1) = {rhs_coef} \\cdot {b_base}^{{{v1}}} = {rhs_val:,} \\implies {b_base}^{{{v1}}} = {b_base**ans} \\implies {v1} = {ans}\\).'
            sa = f'بإخراج العامل المشترك والقسمة على {rhs_coef} نصل إلى \\({v1} = {ans}\\).'

        elif sub == 7:
            # Base alignment
            b0 = [2, 3, 5, 2, 3, 2, 5, 3][var_i % 8]
            p, q = [(2, 3), (3, 2), (2, 4), (3, 4), (1, 3), (2, 5), (1, 4), (3, 5)][var_i % 8]
            if p == q:
                q += 1
            x_sol = 2 + (var_i % 5)
            a_shift = 1 + (k % 4)
            const_c = p * (x_sol + a_shift) - q * x_sol
            b_lhs = b0 ** p
            ans_s = f'\\({x_sol}\\)'
            dists = distinct_int_distractors(x_sol, [-1, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {x_sol}'
            sgn_c = f'+ {const_c}' if const_c >= 0 else f'- {-const_c}'
            conds = [
                f'the exponential identity \\({b_lhs}^{{{v1} + {a_shift}}} = {b0}^{{{q}{v1} {sgn_c}}}\\) holds',
                f'equal bases align the relation \\({b_lhs}^{{{v1} + {a_shift}}} = {b0}^{{{q}{v1} {sgn_c}}}\\)',
                f'unknown \\({v1}\\) satisfies \\({b_lhs}^{{{v1} + {a_shift}}} = {b0}^{{{q}{v1} {sgn_c}}}\\)',
                f'matching prime-power factors yield \\({b_lhs}^{{{v1} + {a_shift}}} = {b0}^{{{q}{v1} {sgn_c}}}\\)',
            ]
            asks = [
                f'exact real number \\({v1}\\)',
                f'root \\({v1}\\) balancing both exponents',
                f'value of \\({v1}\\)',
                f'numerical solution for \\({v1}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بتوحيد الأساسات، حل المعادلة الأسية \\({b_lhs}^{{{v1} + {a_shift}}} = {b0}^{{{q}{v1} {sgn_c}}}\\) لإيجاد \\({v1}\\).'
            se = f'Rewrite \\({b_lhs} = {b0}^{p}\\) and equate exponents modulo common base \\({b0}\\): \\({p}({v1}+{a_shift}) = {q}{v1} {sgn_c} \\implies {v1} = {x_sol}\\).'
            sa = f'بتحويل الأساس إلى {b0} ومساواة الأسس ينتج \\({v1} = {x_sol}\\).'

        elif sub == 8:
            # Quadratic inequality integer count
            r1 = -(1 + (var_i % 4))
            gap = 4 + (var_i % 5) + (k % 3)
            r2 = r1 + gap
            ans = gap - 1
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            b_mid = -(r1 + r2)
            c_end = r1 * r2
            mid_s = f'+ {b_mid}{v1}' if b_mid > 0 else (f'- {-b_mid}{v1}' if b_mid < 0 else '')
            end_s = f'+ {c_end}' if c_end > 0 else f'- {-c_end}'
            conds = [
                f'integers \\({v1}\\) are restricted by the strict inequality \\({v1}^2 {mid_s} {end_s} \\lt 0\\)',
                f'a quadratic constraint \\({v1}^2 {mid_s} {end_s} \\lt 0\\) screens candidate integer thresholds',
                f'only integers satisfying \\({v1}^2 {mid_s} {end_s} \\lt 0\\) pass validation',
                f'signed values of integer \\({v1}\\) fulfill \\({v1}^2 {mid_s} {end_s} \\lt 0\\)',
            ]
            asks = [
                f'count of distinct integers \\({v1}\\) in the solution interval',
                f'how many integer values of \\({v1}\\) strictly satisfy the bound',
                f'total number of valid integer solutions',
                f'exact integer tally between the two roots',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'كم عدداً صحيحاً يحقق المتباينة التربيعية \\({v1}^2 {mid_s} {end_s} \\lt 0\\)؟'
            se = f'Factor into \\(({v1} - ({r1}))({v1} - {r2}) \\lt 0\\), holding for \\({r1} \\lt {v1} \\lt {r2}\\) — exactly {ans} integers.'
            sa = f'الحل يقع حصراً بين الجذرين \\({r1}\\) و\\({r2}\\) وعدد الأعداد الصحيحة بينهما {ans}.'

        elif sub == 9:
            # Absolute value inequality integer count
            center = 2 + (var_i % 7)
            rad = 3 + ((k + var_i) % 6)
            strict = (var_i % 2 == 0)
            ans = (2 * rad - 1) if strict else (2 * rad + 1)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            op_t = '\\lt' if strict else '\\le'
            conds = [
                f'integer values \\({v1}\\) adhere to tolerance band \\(|{v1} - {center}| {op_t} {rad}\\)',
                f'distance from center {center} obeys \\(|{v1} - {center}| {op_t} {rad}\\) for integer \\({v1}\\)',
                f'an acceptable integer \\({v1}\\) satisfies \\(|{v1} - {center}| {op_t} {rad}\\)',
                f'magnitude bound \\(|{v1} - {center}| {op_t} {rad}\\) filters discrete values of \\({v1}\\)',
            ]
            asks = [
                f'exact count of integers satisfying the absolute-value inequality',
                f'total valid integer values of \\({v1}\\)',
                f'how many integers fall inside the specified interval',
                f'number of qualifying integer solutions',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'كم عدداً صحيحاً يحقق المتباينة \\(|{v1} - {center}| {op_t} {rad}\\)؟'
            se = f'Interval spans \\([{center-rad}, {center+rad}]\\) {"strictly (excluding endpoints)" if strict else "inclusively"}, containing {ans} integers.'
            sa = f'تضم الفترة {"بشكل مفتوح" if strict else "شاملة للطرفين"} حول المركز {center} ما مجموعه {ans} عدداً صحيحاً.'

        elif sub == 10:
            # Interval bounds
            lo1, hi1 = -(2 + (var_i % 3)), 4 + (var_i % 4)
            lo2, hi2 = -(3 + (k % 3)), 5 + ((k + 1) % 4)
            if var_i % 2 == 0:
                ans = hi1 - lo2
                ask_e = f'greatest possible value of \\({v1} - {v2}\\)'
                ask_a = f'أكبر قيمة ممكنة للمقدار \\({v1} - {v2}\\)'
                se = f'Maximize \\({v1} - {v2}\\) by pairing largest \\({v1} = {hi1}\\) minus smallest \\({v2} = {lo2}\\): \\({hi1} - ({lo2}) = {ans}\\).'
            else:
                cands = [lo1 * lo2, lo1 * hi2, hi1 * lo2, hi1 * hi2]
                ans = min(cands)
                ask_e = f'least possible value of product \\({v1}{v2}\\)'
                ask_a = f'أصغر قيمة ممكنة لحاصل الضرب \\({v1}{v2}\\)'
                se = f'Test all 4 endpoint combinations; minimum occurs at negative extreme \\({ans}\\).'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 3, 6], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'continuous variables range across \\({lo1} \\le {v1} \\le {hi1}\\) and \\({lo2} \\le {v2} \\le {hi2}\\)',
                f'real intervals restrict \\({v1} \\in [{lo1}, {hi1}]\\) independently of \\({v2} \\in [{lo2}, {hi2}]\\)',
                f'bounds \\({lo1} \\le {v1} \\le {hi1}\\) and \\({lo2} \\le {v2} \\le {hi2}\\) constrain parameters',
                f'\\({v1}\\) varies from {lo1} to {hi1} while \\({v2}\\) varies from {lo2} to {hi2}',
            ]
            asks = [
                ask_e,
                f'extremum equal to the {ask_e}',
                f'exact bound corresponding to the {ask_e}',
                f'target value representing the {ask_e}',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كان \\({lo1} \\le {v1} \\le {hi1}\\) و\\({lo2} \\le {v2} \\le {hi2}\\)، فما {ask_a}؟'
            sa = f'باختبار القيم الحدية المناسبة تكون القيمة المطلوبة {ans}.'

        elif sub == 11:
            # Radical equation
            r_valid = 4 + (var_i % 6)
            r_bad = -(2 + (k % 4))
            b_k = r_valid + r_bad
            c_neg = -r_valid * r_bad
            ans = r_valid
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [r_bad - ans if r_bad != ans else -6, -2, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            rhs_in = f'{b_k}{v1} + {c_neg}' if b_k != 0 else str(c_neg)
            conds = [
                f'principal square-root equation \\(\\sqrt{{{rhs_in}}} = {v1}\\) admits a unique valid root',
                f'real quantity \\({v1}\\) solves the radical equation \\(\\sqrt{{{rhs_in}}} = {v1}\\)',
                f'\\(\\sqrt{{{rhs_in}}}\\) equals \\({v1}\\) for a single real solution',
                f'non-negative root constraint pairs with \\(\\sqrt{{{rhs_in}}} = {v1}\\)',
            ]
            asks = [
                f'exact valid solution \\({v1}\\)',
                f'sole real value of \\({v1}\\) after discarding extraneous roots',
                f'true root \\({v1}\\) satisfying the original radical equation',
                f'non-extraneous solution \\({v1}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أي قيمة حقيقية وحيدة تحقق المعادلة الجذرية \\(\\sqrt{{{rhs_in}}} = {v1}\\)؟'
            se = f'Square both sides to get \\(({v1} - {r_valid})({v1} - ({r_bad})) = 0\\). Reject extraneous negative root \\({r_bad}\\), leaving \\({v1} = {ans}\\).'
            sa = f'بتربيع الطرفين والتحليل نرفض الجذر السالب {r_bad} لأن الجذر التربيعي غير سالب، فيبقى الحل {ans}.'

        elif sub == 12:
            # Completing the square minimum
            h_v = 3 + (var_i % 5)
            k_min = 4 + (k % 9)
            a_sc = 1 + (var_i % 3)
            b_c = -2 * a_sc * h_v
            c_c = a_sc * (h_v ** 2) + k_min
            ans = k_min
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 3, h_v - ans if h_v != ans else 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            if var_i % 2 == 0:
                fig = {
                    'type': 'fn',
                    'title': f'Quadratic Cost Curve y = f({v1})',
                    'xrange': [h_v - 4, h_v + 4],
                    'yrange': [max(0, k_min - 3), k_min + 14],
                    'fns': [{'fn': f'{a_sc}*(x-{h_v})*(x-{h_v})+{k_min}', 'color': 'var(--fig-indigo)', 'label': f'f({v1})'}],
                    'points': [{'x': h_v, 'y': k_min, 'label': 'Vertex'}],
                }
            a_txt = '' if a_sc == 1 else str(a_sc)
            conds = [
                f'cost quadratic \\(f({v1}) = {a_txt}{v1}^2 {b_c:+d}{v1} + {c_c}\\) varies across all real \\({v1}\\)',
                f'the upward-opening parabola \\(f({v1}) = {a_txt}{v1}^2 {b_c:+d}{v1} + {c_c}\\) attains a global minimum',
                f'expression \\(f({v1}) = {a_txt}{v1}^2 {b_c:+d}{v1} + {c_c}\\) models unconstrained real input \\({v1}\\)',
                f'quadratic objective \\(f({v1}) = {a_txt}{v1}^2 {b_c:+d}{v1} + {c_c}\\) has vertex form minimum',
            ]
            asks = [
                f'exact minimum possible output of \\(f({v1})\\)',
                f'lowest value reached by \\(f({v1})\\)',
                f'y-coordinate of the parabola vertex',
                f'global minimum value across all real numbers',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'على مجموعة الأعداد الحقيقية، ما القيمة الصغرى للدالة \\(f({v1}) = {a_txt}{v1}^2 {b_c:+d}{v1} + {c_c}\\)؟'
            se = f'Complete the square: \\({a_txt}({v1} - {h_v})^2 + {k_min}\\). Minimum occurs at vertex \\({v1} = {h_v}\\) with value {k_min}.'
            sa = f'بإكمال المربع تصبح الصيغة \\({a_txt}({v1}-{h_v})^2 + {k_min}\\)، فالقيمة الصغرى هي {k_min}.'

        elif sub == 13:
            # Rational simplification evaluation
            r_v = 2 + (var_i % 4)
            q_v = 1 + ((k + 1) % 4)
            if r_v == q_v:
                q_v += 1
            x_eval = r_v + q_v + 3 + (var_i % 3)
            res = sp.Rational(x_eval + r_v, x_eval - q_v)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            b_den = -(r_v + q_v)
            c_den = r_v * q_v
            conds = [
                f'parameter equals \\({v1} = {x_eval}\\) in rational quotient \\(\\frac{{{v1}^2 - {r_v**2}}}{{{v1}^2 {b_den:+d}{v1} + {c_den}}}\\)',
                f'input \\({v1} = {x_eval}\\) avoids zero denominators in \\(\\frac{{{v1}^2 - {r_v**2}}}{{{v1}^2 {b_den:+d}{v1} + {c_den}}}\\)',
                f'the algebraic ratio \\(\\frac{{{v1}^2 - {r_v**2}}}{{{v1}^2 {b_den:+d}{v1} + {c_den}}}\\) is evaluated at \\({v1} = {x_eval}\\)',
                f'factoring numerator and denominator simplifies \\(\\frac{{{v1}^2 - {r_v**2}}}{{{v1}^2 {b_den:+d}{v1} + {c_den}}}\\) at \\({v1} = {x_eval}\\)',
            ]
            asks = [
                f'simplified rational value at \\({v1} = {x_eval}\\)',
                f'exact numerical value of the fraction',
                f'reduced value of the algebraic expression',
                f'quotient after canceling common binomial factors',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بسّط واحسب قيمة الكسر الجبري \\(\\frac{{{v1}^2 - {r_v**2}}}{{{v1}^2 {b_den:+d}{v1} + {c_den}}}\\) عند \\({v1} = {x_eval}\\).'
            se = f'Cancel common factor \\(({v1} - {r_v})\\) leaving \\(\\frac{{{v1} + {r_v}}}{{{v1} - {q_v}}} = \\frac{{{x_eval + r_v}}}{{{x_eval - q_v}}} = {ans_s[2:-2]}\\).'
            sa = f'بتحليل البسط والمقام واختصار العامل المشترك ثم التعويض بـ {x_eval} ينتج {ans_s}.'

        elif sub == 14:
            # Telescoping product
            N_top = 20 + var_i * 7 + (k % 5)
            is_plus = (var_i % 2 == 1)
            if is_plus:
                res = sp.Rational(N_top + 1, 2)
                sym = '+'
            else:
                res = sp.Rational(1, N_top)
                sym = '-'
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            prod_tex = f'\\left(1 {sym} \\frac{{1}}{{2}}\\right)\\left(1 {sym} \\frac{{1}}{{3}}\\right)\\cdots\\left(1 {sym} \\frac{{1}}{{{N_top}}}\\right)'
            conds = [
                f'successive multipliers form the telescoping chain \\({prod_tex}\\)',
                f'diagonal factors cancel across \\({prod_tex}\\)',
                f'the compound fraction product is written \\({prod_tex}\\)',
                f'cumulative factors follow the pattern \\({prod_tex}\\)',
            ]
            asks = [
                f'exact collapsed product',
                f'reduced rational value of the entire chain',
                f'simplified final result after diagonal cancellation',
                f'exact numerical value of the product',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'احسب حاصل الضرب التلسكوبي \\({prod_tex}\\).'
            se = f'Write every parenthetical factor as a single fraction and cancel diagonal numerator-denominator pairs cleanly to obtain {ans_s}.'
            sa = f'بكتابة كل قوس ككسر موحد واختصار الحدود المتقاطعة نحصل على {ans_s}.'

        elif sub == 15:
            # Parallel / No-solution linear system parameter
            a1 = 2 + (var_i % 5)
            b1 = 3 + ((k + 1) % 4)
            scale = 2 + (var_i % 3)
            k_ans = a1 * scale
            b2 = b1 * scale
            c1 = 5 + (k % 6)
            c2 = c1 * scale + 3
            ans_s = f'\\({k_ans}\\)'
            dists = distinct_int_distractors(k_ans, [-a1, a1, -2 * k_ans], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {k_ans}'
            conds = [
                f'lines \\({a1}{v1} + {b1}{v2} = {c1}\\) and \\(k{v1} + {b2}{v2} = {c2}\\) are strictly parallel and distinct',
                f'the linear pair \\({a1}{v1} + {b1}{v2} = {c1}\\) and \\(k{v1} + {b2}{v2} = {c2}\\) possesses no simultaneous solution',
                f'linear constraints \\({a1}{v1} + {b1}{v2} = {c1}\\) and \\(k{v1} + {b2}{v2} = {c2}\\) share identical slopes without intersecting',
                f'equations \\({a1}{v1} + {b1}{v2} = {c1}\\) and \\(k{v1} + {b2}{v2} = {c2}\\) yield an inconsistent system',
            ]
            asks = [
                f'required coefficient \\(k\\)',
                f'constant value of \\(k\\)',
                f'exact numerical value of parameter \\(k\\)',
                f'integer \\(k\\) enforcing parallel slopes',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ما قيمة الثابت \\(k\\) التي تجعل المستقيمين \\({a1}{v1} + {b1}{v2} = {c1}\\) و\\(k{v1} + {b2}{v2} = {c2}\\) متوازيين بدون أي حل مشترك؟'
            se = f'Match coefficient ratios \\(\\frac{{k}}{{{a1}}} = \\frac{{{b2}}}{{{b1}}} = {scale} \\implies k = {k_ans}\\) (with constants non-proportional).'
            sa = f'توازي المستقيمين يتطلب \\(\\frac{{k}}{{{a1}}} = \\frac{{{b2}}}{{{b1}}}\\)، أي \\(k = {k_ans}\\).'

        elif sub == 16:
            # Reciprocal system
            x_v = 2 + (var_i % 4)
            y_v = x_v + 2 + (k % 3)
            A_sum = sp.Rational(1, x_v) + sp.Rational(1, y_v)
            B_dif = sp.Rational(1, x_v) - sp.Rational(1, y_v)
            ans = x_v if var_i % 2 == 0 else y_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 3], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            tgt_var = v1 if var_i % 2 == 0 else v2
            conds = [
                f'nonzero quantities satisfy \\(\\frac{{1}}{{{v1}}} + \\frac{{1}}{{{v2}}} = {sp.latex(A_sum)}\\) and \\(\\frac{{1}}{{{v1}}} - \\frac{{1}}{{{v2}}} = {sp.latex(B_dif)}\\)',
                f'reciprocal rates obey \\(\\frac{{1}}{{{v1}}} + \\frac{{1}}{{{v2}}} = {sp.latex(A_sum)}\\) alongside \\(\\frac{{1}}{{{v1}}} - \\frac{{1}}{{{v2}}} = {sp.latex(B_dif)}\\)',
                f'system \\(\\frac{{1}}{{{v1}}} + \\frac{{1}}{{{v2}}} = {sp.latex(A_sum)}\\), \\(\\frac{{1}}{{{v1}}} - \\frac{{1}}{{{v2}}} = {sp.latex(B_dif)}\\) defines \\({v1}\\) and \\({v2}\\)',
                f'joint work equations read \\(\\frac{{1}}{{{v1}}} + \\frac{{1}}{{{v2}}} = {sp.latex(A_sum)}\\) and \\(\\frac{{1}}{{{v1}}} - \\frac{{1}}{{{v2}}} = {sp.latex(B_dif)}\\)',
            ]
            asks = [
                f'exact value of \\({tgt_var}\\)',
                f'solved variable \\({tgt_var}\\)',
                f'numerical value matching \\({tgt_var}\\)',
                f'positive solution for \\({tgt_var}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كان \\(\\frac{{1}}{{{v1}}} + \\frac{{1}}{{{v2}}} = {sp.latex(A_sum)}\\) و\\(\\frac{{1}}{{{v1}}} - \\frac{{1}}{{{v2}}} = {sp.latex(B_dif)}\\)، فأوجد \\({tgt_var}\\).'
            se = f'Add (or subtract) the reciprocal equations directly to isolate \\(\\frac{{1}}{{{tgt_var}}}\\), inverting to \\({tgt_var} = {ans}\\).'
            sa = f'بجمع أو طرح المعادلتين الكسريتين لإيجاد مقلوب \\({tgt_var}\\) ثم قلبه نحصل على {ans}.'

        elif sub == 17:
            # Diophantine unique positive integer solution
            c_pairs = [(5, 7, 3, 2), (4, 9, 4, 3), (6, 11, 3, 2), (7, 10, 4, 3), (5, 8, 3, 4), (4, 7, 5, 2), (3, 11, 4, 2), (6, 13, 3, 2)]
            ca, cb, x0, y0 = c_pairs[var_i % 8]
            rhs = ca * x0 + cb * y0
            ans = x0 + y0
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'\\(x\\) \\${ca} pens and \\(y\\) \\${cb} notebooks (at least 1 each) cost exactly \\${rhs}, with \\(x \\lt {cb}\\)',
                f'an order includes \\(x \\ge 1\\) tokens at \\${ca} and \\(y \\ge 1\\) binders at \\${cb} totaling \\${rhs} where \\(x \\lt {cb}\\)',
                f'positive integer counts \\(x, y\\) solve \\({ca}x + {cb}y = {rhs}\\) subject to \\(x \\lt {cb}\\)',
                f'a supply invoice combines \\(x\\) units at \\${ca} with \\(y\\) kits at \\${cb} for \\${rhs} total (\\(x, y \\ge 1, x \\lt {cb}\\))',
            ]
            asks = [
                f'combined item count \\(x + y\\)',
                f'sum of positive integers \\(x + y\\)',
                f'total number of units \\(x + y\\)',
                f'exact value of \\(x + y\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'اشترت شركة أقلاماً بسعر {ca} دولارات ودفاتر بسعر {cb} دولارات (واحد على الأقل من كل نوع) بمجموع {rhs} دولاراً حيث \\(x \\lt {cb}\\). ما مجموع القطع؟'
            se = f'Solve \\({ca}x + {cb}y = {rhs}\\) in positive integers with \\(x \\lt {cb}\\): unique solution is \\(({x0}, {y0})\\), summing to {ans}.'
            sa = f'في الأعداد الصحيحة الموجبة نجد الحل الوحيد \\(({x0}, {y0})\\)، فمجموع القطع {ans}.'

        elif sub == 18:
            # Sum of cubes
            x0, y0 = 3 + (var_i % 4), 1 + (k % 3)
            s_v = x0 + y0
            p_v = x0 * y0
            ans = x0**3 + y0**3
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-9, 9, 18], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'variables satisfy sum \\({v1} + {v2} = {s_v}\\) and product \\({v1}{v2} = {p_v}\\)',
                f'algebraic inputs meet \\({v1} + {v2} = {s_v}\\) simultaneously with \\({v1}{v2} = {p_v}\\)',
                f'we have \\({v1} + {v2} = {s_v}\\) while \\({v1}{v2} = {p_v}\\)',
                f'constraints \\({v1} + {v2} = {s_v}\\) and \\({v1}{v2} = {p_v}\\) hold for reals \\({v1}, {v2}\\)',
            ]
            asks = [
                f'sum of cubes \\({v1}^3 + {v2}^3\\)',
                f'exact algebraic value of \\({v1}^3 + {v2}^3\\)',
                f'cubic sum \\({v1}^3 + {v2}^3\\)',
                f'value obtained for \\({v1}^3 + {v2}^3\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كان \\({v1} + {v2} = {s_v}\\) و\\({v1}{v2} = {p_v}\\)، فاحسب قيمة \\({v1}^3 + {v2}^3\\).'
            se = f'Factor \\({v1}^3 + {v2}^3 = ({v1}+{v2})(({v1}+{v2})^2 - 3{v1}{v2}) = {s_v}({s_v**2} - {3*p_v}) = {ans}\\).'
            sa = f'بتطبيق متطابقة مجموع المكعبين نحصل على {ans}.'

        elif sub == 19:
            # Rational sign chart inequality
            lo_b = 1 + (var_i % 3)
            hi_b = lo_b + 5 + (k % 3)
            ans = hi_b - lo_b
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, 2], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'integer \\({v1}\\) must satisfy \\(\\frac{{{v1} - {lo_b}}}{{{v1} - {hi_b}}} \\le 0\\)',
                f'rational inequality \\(\\frac{{{v1} - {lo_b}}}{{{v1} - {hi_b}}} \\le 0\\) constrains integer values of \\({v1}\\)',
                f'quotient \\(\\frac{{{v1} - {lo_b}}}{{{v1} - {hi_b}}}\\) remains zero or negative for integer \\({v1}\\)',
                f'fraction sign restriction \\(\\frac{{{v1} - {lo_b}}}{{{v1} - {hi_b}}} \\le 0\\) defines valid integers \\({v1}\\)',
            ]
            asks = [
                f'total number of qualifying integers \\({v1}\\)',
                f'count of valid integer solutions (watching domain restrictions)',
                f'how many distinct integers satisfy the rational inequality',
                f'integer solution count inside the feasible interval',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'كم عدداً صحيحاً يحقق المتباينة الكسرية \\(\\frac{{{v1} - {lo_b}}}{{{v1} - {hi_b}}} \\le 0\\)؟'
            se = f'Sign changes at \\({v1} = {lo_b}\\) (included) and denominator zero \\({v1} = {hi_b}\\) (excluded!), giving \\([{lo_b}, {hi_b})\\) — exactly {ans} integers.'
            sa = f'تتحقق المتباينة في الفترة \\([{lo_b}, {hi_b})\\) مع استثناء المقام الصفر {hi_b}، وعدد الأعداد الصحيحة {ans}.'

        else:
            # Shifted quadratic root product
            c_val = 4 + var_i
            rad = 3 + (k % 5)
            r1, r2 = c_val + rad, c_val - rad
            ans = r1 * r2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-rad, rad, 2 * c_val - ans if 2 * c_val != ans else 6], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'equation \\(({v1} - {c_val})^2 = {rad**2}\\) defines all real candidate values of \\({v1}\\)',
                f'real roots of \\(({v1} - {c_val})^2 = {rad**2}\\) determine the feasible points',
                f'shifted square relation \\(({v1} - {c_val})^2 = {rad**2}\\) yields two distinct real solutions',
                f'symmetric deviation \\(({v1} - {c_val})^2 = {rad**2}\\) holds for real \\({v1}\\)',
            ]
            asks = [
                f'product of all real solutions for \\({v1}\\)',
                f'value obtained by multiplying both roots',
                f'exact product of every valid real solution',
                f'root product of the quadratic equation',
            ]
            qe = wrap_qr_frame(var_i + sub * 3, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أوجد حاصل ضرب جميع الحلول الحقيقية للمعادلة \\(({v1} - {c_val})^2 = {rad**2}\\).'
            se = f'Solutions are \\({c_val} \\pm {rad}\\), i.e., \\({r1}\\) and \\({r2}\\), whose product is \\({ans}\\).'
            sa = f'الحلان هما {r1} و{r2}، وحاصل ضربهما يساوي {ans}.'

        item = make_item(start_idx + k, 'gmat-algebra-equations', (sub % 7) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Factor or combine equations before solving for individual variables.', 'Track variable sign restrictions and domain boundaries carefully.', 'Verify final answers against any denominator or radical constraints.'],
                         ['بسّط المعادلات أو اجمعها قبل البحث عن كل متغير منفرداً.', 'راقب قيود الإشارة والمجال بدقة.', 'تحقق من استبعاد الجذور الدخيلة أو أصفار المقام.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_fn_seq_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    # 21 distinct function / coordinate / sequence archetypes
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        sub = k % 21
        var_i = k // 21
        org_en, org_ar = ORGS[k % len(ORGS)]
        cert = None
        fig = None

        if sub == 0:
            # Composition f(g(a)) - g(f(a))
            m, b_l = 2 + (var_i % 3), 1 + (var_i % 4)
            c_q = 1 + (k % 5)
            a_in = 2 + (k % 3)
            fg = m * (a_in**2 + c_q) + b_l
            gf = (m * a_in + b_l)**2 + c_q
            ans = fg - gf if var_i % 2 == 0 else fg
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            ask_s = f'f(g({a_in})) - g(f({a_in}))' if var_i % 2 == 0 else f'f(g({a_in}))'
            conds = [
                f'linear rule \\(f(x) = {m}x + {b_l}\\) pairs with quadratic \\(g(x) = x^2 + {c_q}\\)',
                f'two functions are defined by \\(f(x) = {m}x + {b_l}\\) and \\(g(x) = x^2 + {c_q}\\)',
                f'algebraic mappings \\(f(x) = {m}x + {b_l}\\) and \\(g(x) = x^2 + {c_q}\\) compose nested outputs',
                f'transformations follow \\(f(x) = {m}x + {b_l}\\) alongside \\(g(x) = x^2 + {c_q}\\)',
            ]
            asks = [
                f'composite expression \\({ask_s}\\)',
                f'exact numerical value of \\({ask_s}\\)',
                f'nested function output \\({ask_s}\\)',
                f'evaluated result for \\({ask_s}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كانت \\(f(x) = {m}x + {b_l}\\) و\\(g(x) = x^2 + {c_q}\\)، فأوجد قيمة \\({ask_s}\\).'
            se = f'Evaluate inner functions first: \\(g({a_in}) = {a_in**2 + c_q}\\), \\(f({a_in}) = {m*a_in + b_l}\\), giving {ans}.'
            sa = f'بحساب الدوال الداخلية ثم التعويض في الدالة الخارجية نحصل على {ans}.'

        elif sub == 1:
            # Inverse value
            a_c = 2 + (var_i % 4)
            b_c = 3 + (k % 5)
            x_ans = 4 + var_i + (k % 3)
            y_out = a_c * x_ans + b_c
            ans_s = f'\\({x_ans}\\)'
            dists = distinct_int_distractors(x_ans, [-2, 2, 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {x_ans}'
            conds = [
                f'one-to-one linear mapping \\(h(t) = {a_c}t + {b_c}\\) maps input \\(t\\) to output \\({y_out}\\)',
                f'invertible function \\(h(t) = {a_c}t + {b_c}\\) attains target value \\({y_out}\\)',
                f'calibration formula \\(h(t) = {a_c}t + {b_c}\\) reverses via \\(h^{{-1}}({y_out})\\)',
                f'linear operator \\(h(t) = {a_c}t + {b_c}\\) gives output \\({y_out}\\) at a unique input',
            ]
            asks = [
                f'inverse image \\(h^{{-1}}({y_out})\\)',
                f'exact domain value corresponding to \\(h^{{-1}}({y_out})\\)',
                f'input \\(t\\) solving \\(h(t) = {y_out}\\)',
                f'numerical output of \\(h^{{-1}}({y_out})\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا كانت \\(h(t) = {a_c}t + {b_c}\\)، فما قيمة الدالة العكسية \\(h^{{-1}}({y_out})\\)؟'
            se = f'Set \\({a_c}t + {b_c} = {y_out} \\implies {a_c}t = {y_out - b_c} \\implies t = {x_ans}\\).'
            sa = f'بمساواة \\({a_c}t + {b_c} = {y_out}\\) نحصل على \\(t = {x_ans}\\).'

        elif sub == 2:
            # Custom binary symbol operator
            if var_i % 2 == 0:
                u0, v0 = 4 + (var_i % 4), 2 + (k % 3)
                c0 = 3 + (var_i % 5)
                inner = u0**2 - v0**2 + c0
                ans = inner
                sym = '\\diamond'
                defn = f'r {sym} s = r^2 - s^2 + {c0}'
                expr_s = f'{u0} {sym} {v0}'
                ans_s = f'\\({ans}\\)'
                dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
                ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
                cert = f'EXPECTED = {ans}'
                se = f'Substitute \\(r={u0}, s={v0}\\): \\({u0}^2 - {v0}^2 + {c0} = {ans}\\).'
                sa = f'بتعويض القيم في العملية المخصصة ينتج {ans}.'
            else:
                r0, s0 = 7 + var_i, 3 + (k % 3)
                res = sp.Rational(r0 + s0, r0 - s0)
                ans_s = fmt_frac(res)
                dists = distinct_frac_distractors(res.p, res.q)
                ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
                cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
                defn = f'r \\star s = \\frac{{r + s}}{{r - s}}'
                expr_s = f'{r0} \\star {s0}'
                se = f'Substitute directly: \\(\\frac{{{r0} + {s0}}}{{{r0} - {s0}}} = {ans_s[2:-2]}\\).'
                sa = f'بالتعويض المباشر في التعريف ينتج {ans_s}.'
            conds = [
                f'custom binary rule \\({defn}\\) holds for distinct real inputs',
                f'symbolic operator \\({defn}\\) defines combinations of pairs',
                f'a procedural rule sets \\({defn}\\) for all valid inputs',
                f'newly defined operation \\({defn}\\) transforms any pair \\((r, s)\\)',
            ]
            asks = [
                f'evaluated output \\({expr_s}\\)',
                f'exact numerical value of \\({expr_s}\\)',
                f'simplified expression equal to \\({expr_s}\\)',
                f'result when computing \\({expr_s}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'إذا عُرّفت العملية \\({defn}\\)، فما قيمة \\({expr_s}\\)؟'

        elif sub == 3:
            # Functional identity phi(a+b) = phi(a)phi(b)
            f1 = 2 + (var_i % 4)
            step_n = 4 + (k % 5)
            ans = f1 ** step_n
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-f1, f1, f1 * step_n - ans if f1 * step_n != ans else 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {f1} ** {step_n}'
            conds = [
                f'functional rule \\(\\phi(a + b) = \\phi(a)\\phi(b)\\) holds for integers with seed \\(\\phi(1) = {f1}\\)',
                f'homomorphism \\(\\phi\\) satisfies \\(\\phi(a + b) = \\phi(a)\\phi(b)\\) anchored at \\(\\phi(1) = {f1}\\)',
                f'addition turns into multiplication under \\(\\phi(a + b) = \\phi(a)\\phi(b)\\) and \\(\\phi(1) = {f1}\\)',
                f'growth law \\(\\phi(a + b) = \\phi(a)\\phi(b)\\) starts from \\(\\phi(1) = {f1}\\)',
            ]
            asks = [
                f'value of \\(\\phi({step_n})\\)',
                f'integer output \\(\\phi({step_n})\\)',
                f'multiplicative expansion equal to \\(\\phi({step_n})\\)',
                f'exact numerical evaluation of \\(\\phi({step_n})\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تحقق الدالة \\(\\phi\\) القاعدة \\(\\phi(a+b)=\\phi(a)\\phi(b)\\) مع \\(\\phi(1)={f1}\\). ما قيمة \\(\\phi({step_n})\\)؟'
            se = f'Repeatedly applying addition rule turns \\(\\phi({step_n})\\) into \\(\\phi(1)^{step_n} = {f1}^{step_n} = {ans}\\).'
            sa = f'بتكرار القاعدة تصبح \\(\\phi({step_n}) = \\phi(1)^{step_n} = {ans}\\).'

        elif sub == 4:
            # Domain exclusion / sum of excluded t
            a_r = 2 + (var_i % 5)
            b_r = -(3 + (k % 4))
            ans = a_r + b_r
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, a_r - b_r - ans if a_r - b_r != ans else 5], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            b_d = -(a_r + b_r)
            c_d = a_r * b_r
            fn_tex = f'f(t) = \\frac{{t + 5}}{{t^2 {b_d:+d}t {c_d:+d}}}'
            conds = [
                f'rational mapping \\({fn_tex}\\) is undefined wherever its denominator vanishes',
                f'real domain of \\({fn_tex}\\) excludes every root of the denominator',
                f'singularity points occur where denominator of \\({fn_tex}\\) equals zero',
                f'function \\({fn_tex}\\) omits two real inputs from its permissible domain',
            ]
            asks = [
                f'sum of all excluded real values of \\(t\\)',
                f'total obtained by adding every disallowed domain value',
                f'sum of denominator zeros for \\(f(t)\\)',
                f'exact sum of the restricted inputs',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ما مجموع القيم الحقيقية لـ \\(t\\) المستبعدة من مجال الدالة \\({fn_tex}\\)؟'
            se = f'Excluded domain points are denominator zeros: by Vieta, sum of roots of \\(t^2 {b_d:+d}t {c_d:+d} = 0\\) equals \\({ans}\\).'
            sa = f'القيم المستبعدة هي أصفار المقام، وبمجموع الجذرين نحصل على {ans}.'

        elif sub == 5:
            # Graph transformation
            h_sh = 2 + (var_i % 4)
            v_sh = 3 + (k % 5)
            a_f = 1 + (var_i % 2)
            b_f = -(2 + (k % 3))
            c_f = 5 + var_i
            f_val = a_f * ((-h_sh) ** 2) + b_f * (-h_sh) + c_f
            ans = f_val + v_sh
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            fig = {
                'type': 'fn',
                'title': f'Base Function f(x) Shifted to g(x) = f(x - {h_sh}) + {v_sh}',
                'xrange': [-h_sh - 3, 5],
                'yrange': [-2, max(16, ans + 4)],
                'fns': [{'fn': f'{a_f}*x*x {b_f:+d}*x + {c_f}', 'color': 'var(--fig-indigo)', 'label': 'f(x)'}],
                'points': [{'x': -h_sh, 'y': f_val, 'label': f'(-{h_sh}, {f_val})'}],
            }
            a_txt = '' if a_f == 1 else str(a_f)
            conds = [
                f'curve \\(f(x) = {a_txt}x^2 {b_f:+d}x + {c_f}\\) shifts horizontally and vertically into \\(g(x) = f(x - {h_sh}) + {v_sh}\\)',
                f'graphed parabola \\(f(x) = {a_txt}x^2 {b_f:+d}x + {c_f}\\) undergoes translation \\(g(x) = f(x - {h_sh}) + {v_sh}\\)',
                f'baseline polynomial \\(f(x) = {a_txt}x^2 {b_f:+d}x + {c_f}\\) defines shifted function \\(g(x) = f(x - {h_sh}) + {v_sh}\\)',
                f'coordinates shift according to \\(g(x) = f(x - {h_sh}) + {v_sh}\\) starting from \\(f(x) = {a_txt}x^2 {b_f:+d}x + {c_f}\\)',
            ]
            asks = [
                f'vertical intercept \\(g(0)\\)',
                f'exact value of \\(g(0)\\) after translation',
                f'y-intercept of transformed curve \\(g\\)',
                f'value attained at \\(x = 0\\) by \\(g(x)\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بإزاحة الدالة \\(f(x) = {a_txt}x^2 {b_f:+d}x + {c_f}\\) إلى \\(g(x) = f(x - {h_sh}) + {v_sh}\\)، ما المقطع الصادي \\(g(0)\\)؟'
            se = f'Evaluate \\(g(0) = f(-{h_sh}) + {v_sh} = {f_val} + {v_sh} = {ans}\\).'
            sa = f'نعوض بـ \\(x=0\\) لنجد \\(f(-{h_sh}) + {v_sh} = {ans}\\).'

        elif sub == 6:
            # Perpendicular line y-intercept
            p_n = 2 + (var_i % 3)
            q_d = 3 + ((k + 1) % 4)
            if math.gcd(p_n, q_d) != 1:
                q_d += 1
            px = p_n * (2 + (var_i % 4))
            py = 1 + (k % 7)
            y_int = py - (q_d * px) // p_n
            ans_s = f'\\({y_int}\\)'
            dists = distinct_int_distractors(y_int, [-3, 3, 6], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {y_int}'
            conds = [
                f'line \\(L_1\\) obeys \\({p_n}x + {q_d}y = {p_n * q_d}\\) while orthogonal line \\(L_2\\) passes through \\(({px}, {py})\\)',
                f'perpendicular line \\(L_2\\) intersects \\(({px}, {py})\\) at a right angle to \\({p_n}x + {q_d}y = {p_n * q_d}\\)',
                f'reference boundary \\({p_n}x + {q_d}y = {p_n * q_d}\\) meets normal line \\(L_2\\) containing \\(({px}, {py})\\)',
                f'line \\(L_2\\) goes through \\(({px}, {py})\\) perpendicular to \\(L_1: {p_n}x + {q_d}y = {p_n * q_d}\\)',
            ]
            asks = [
                f'y-intercept of line \\(L_2\\)',
                f'vertical intercept where \\(L_2\\) crosses \\(x = 0\\)',
                f'constant term \\(b\\) in \\(L_2\\): \\(y = mx + b\\)',
                f'value of \\(y\\) when \\(L_2\\) meets the y-axis',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'معادلة المستقيم الأول \\({p_n}x + {q_d}y = {p_n * q_d}\\)، والمستقيم الثاني يعامده ويمر بالنقطة \\(({px}, {py})\\). ما المقطع الصادي للمستقيم الثاني؟'
            se = f'Slope of \\(L_1\\) is \\(-{p_n}/{q_d}\\), giving perpendicular slope \\({q_d}/{p_n}\\). Through \\(({px},{py})\\), \\(b = {py} - \\frac{{{q_d}}}{{{p_n}}}({px}) = {y_int}\\).'
            sa = f'ميل العمودي \\(\\frac{{{q_d}}}{{{p_n}}}\\) وبالتعويض بالنقطة نجد المقطع الصادي {y_int}.'

        elif sub == 7:
            # Parallel line x-intercept
            m_num = 2 + (var_i % 4)
            m_den = 1 + (k % 3)
            if m_den == m_num:
                m_den += 1
            px = 3 + (var_i % 5)
            py = m_num * (1 + (k % 3))
            x_int = px - (py * m_den) // m_num
            ans_s = f'\\({x_int}\\)'
            dists = distinct_int_distractors(x_int, [-2, 2, 5], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {x_int}'
            conds = [
                f'line \\(M\\) passes through \\(({px}, {py})\\) parallel to \\({m_num}x - {m_den}y = 9\\)',
                f'non-intersecting line \\(M\\) shares the slope of \\({m_num}x - {m_den}y = 9\\) and contains \\(({px}, {py})\\)',
                f'in the coordinate plane, line \\(M\\) connects \\(({px}, {py})\\) with gradient equal to \\({m_num}x - {m_den}y = 9\\)',
                f'parallel trajectory \\(M\\) runs through \\(({px}, {py})\\) matching the inclination of \\({m_num}x - {m_den}y = 9\\)',
            ]
            asks = [
                f'x-intercept of line \\(M\\)',
                f'horizontal coordinate where \\(M\\) crosses \\(y = 0\\)',
                f'x-axis intercept of line \\(M\\)',
                f'value of \\(x\\) at the root of line \\(M\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'يوازي المستقيم \\(M\\) المستقيم \\({m_num}x - {m_den}y = 9\\) ويمر بالنقطة \\(({px}, {py})\\). ما المقطع السيني للمستقيم \\(M\\)؟'
            se = f'Shared slope \\(= {m_num}/{m_den}\\). Setting \\(y=0\\) in \\({m_num}({px} - x) = {m_den}({py})\\) yields \\(x = {x_int}\\).'
            sa = f'بمساواة الميل ووضع \\(y=0\\) في معادلة المستقيم نحصل على المقطع السيني {x_int}.'

        elif sub == 8:
            # Intersection coordinate (x0 + y0)
            x0, y0 = 2 + (var_i % 5), 3 + ((k + 1) % 6)
            m1 = 2
            b1 = y0 - m1 * x0
            b2 = y0 + x0
            ans = x0 + y0
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-2, 2, 4], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'linear graphs \\(y = {m1}x {b1:+d}\\) and \\(y = -x {b2:+d}\\) meet at point \\((h, k)\\)',
                f'lines \\(y = {m1}x {b1:+d}\\) and \\(y = -x {b2:+d}\\) cross at unique intersection \\((h, k)\\)',
                f'point \\((h, k)\\) solves both \\(y = {m1}x {b1:+d}\\) and \\(y = -x {b2:+d}\\) simultaneously',
                f'the intersection coordinate \\((h, k)\\) joins \\(y = {m1}x {b1:+d}\\) with \\(y = -x {b2:+d}\\)',
            ]
            asks = [
                f'coordinate sum \\(h + k\\)',
                f'sum of intersection coordinates \\(h + k\\)',
                f'exact value of \\(h + k\\)',
                f'combined total \\(h + k\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'يتقاطع المستقيمان \\(y = {m1}x {b1:+d}\\) و\\(y = -x {b2:+d}\\) عند \\((h, k)\\). احسب قيمة \\(h + k\\).'
            se = f'Solve \\({m1}x {b1:+d} = -x {b2:+d}\\): \\(x = {x0}, y = {y0}\\), summing to {ans}.'
            sa = f'نقطة التقاطع هي \\(({x0}, {y0})\\) ومجموع الإحداثيين {ans}.'

        elif sub == 9:
            # Midpoint endpoint recovery
            x1, y1 = 1 + (var_i % 5), 2 + (k % 4)
            mx, my = 5 + var_i, 7 + (k % 5)
            x2, y2 = 2 * mx - x1, 2 * my - y1
            ans = x2 + y2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-3, 3, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'midpoint \\(M({mx}, {my})\\) bisects segment \\(PQ\\) connecting \\(P({x1}, {y1})\\) and \\(Q(a, b)\\)',
                f'segment joining \\(P({x1}, {y1})\\) to \\(Q(a, b)\\) has center exactly at \\(M({mx}, {my})\\)',
                f'point \\(M({mx}, {my})\\) lies halfway between \\(P({x1}, {y1})\\) and endpoint \\(Q(a, b)\\)',
                f'coordinates of midpoint \\(M({mx}, {my})\\) average endpoints \\(P({x1}, {y1})\\) and \\(Q(a, b)\\)',
            ]
            asks = [
                f'endpoint coordinate sum \\(a + b\\)',
                f'exact value of \\(a + b\\) for point \\(Q\\)',
                f'sum of the coordinates of \\(Q(a, b)\\)',
                f'quantity \\(a + b\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'النقطة \\(M({mx}, {my})\\) هي منتصف القطعة \\(PQ\\) حيث \\(P({x1}, {y1})\\) و\\(Q(a, b)\\). أوجد \\(a + b\\).'
            se = f'Endpoint \\(Q = (2({mx})-{x1}, 2({my})-{y1}) = ({x2}, {y2})\\), summing to {ans}.'
            sa = f'إحداثيا \\(Q\\) هما \\(({x2}, {y2})\\) ومجموعهما {ans}.'

        elif sub == 10:
            # Pythagorean integer distance
            triples = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (6, 8, 10), (7, 24, 25), (9, 12, 15), (10, 24, 26), (12, 16, 20)]
            dx, dy, hyp = triples[var_i % 8]
            x1, y1 = -2 + (k % 4), 1 + (var_i % 3)
            x2, y2 = x1 + dx, y1 + dy
            ans_s = f'\\({hyp}\\)'
            dists = distinct_int_distractors(hyp, [-2, 2, dx + dy - hyp if dx + dy != hyp else 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {hyp}'
            conds = [
                f'two hubs sit at coordinates \\(({x1}, {y1})\\) and \\(({x2}, {y2})\\) on the \\(xy\\)-plane',
                f'line segment \\(AB\\) connects endpoints \\(A({x1}, {y1})\\) and \\(B({x2}, {y2})\\)',
                f'spatial points \\(({x1}, {y1})\\) and \\(({x2}, {y2})\\) mark start and destination coordinates',
                f'Cartesian grid stations lie at \\(({x1}, {y1})\\) and \\(({x2}, {y2})\\)',
            ]
            asks = [
                f'straight-line Euclidean distance between the two points',
                f'exact length of the connecting line segment',
                f'shortest distance separating the two coordinates',
                f'hypotenuse distance between \\(({x1}, {y1})\\) and \\(({x2}, {y2})\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'في المستوى الإحداثي، احسب المسافة المباشرة بين النقطتين \\(({x1}, {y1})\\) و\\(({x2}, {y2})\\).'
            se = f'Apply distance formula: \\(\\sqrt{{{dx}^2 + {dy}^2}} = {hyp}\\).'
            sa = f'بقانون المسافة الإقليدية \\(\\sqrt{{{dx}^2 + {dy}^2}} = {hyp}\\).'

        elif sub == 11:
            # Piecewise tariff / tiered function
            cut = 20 + 5 * (var_i % 5)
            r1, r2 = 8 + (var_i % 3), 5 + (k % 2)
            x_in = cut + 12 + (k % 8)
            ans = cut * r1 + (x_in - cut) * r2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-40, 40, 80], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'tiered tariff \\(C(u)\\) bills \\({r1}u\\) for \\(0 \\le u \\le {cut}\\) and \\({cut*r1} + {r2}(u - {cut})\\) for \\(u \\gt {cut}\\)',
                f'piecewise fee function evaluates \\({r1}u\\) up to \\({cut}\\) units and \\({cut*r1} + {r2}(u - {cut})\\) above \\({cut}\\)',
                f'usage charge \\(C(u)\\) equals \\({r1}u\\) when \\(u \\le {cut}\\) and switches to \\({cut*r1} + {r2}(u - {cut})\\) for \\(u \\gt {cut}\\)',
                f'continuous cost schedule sets \\(C(u) = {r1}u\\) on \\([0, {cut}]\\) and \\({cut*r1} + {r2}(u - {cut})\\) beyond \\({cut}\\)',
            ]
            asks = [
                f'total charge \\(C({x_in})\\)',
                f'exact value of \\(C({x_in})\\)',
                f'billed amount when \\(u = {x_in}\\)',
                f'piecewise output \\(C({x_in})\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تحسب الدالة المتشعبة \\(C(u) = {r1}u\\) حتى \\({cut}\\) ثم \\({cut*r1} + {r2}(u - {cut})\\) لما فوق ذلك. أوجد \\(C({x_in})\\).'
            se = f'Since \\({x_in} \\gt {cut}\\), compute \\({cut*r1} + {r2}({x_in - cut}) = {ans}\\).'
            sa = f'بما أن {x_in} يتجاوز {cut} نعوض في الفرع الثاني لنحصل على {ans}.'

        elif sub == 12:
            # Arithmetic progression n-th term
            a1 = 4 + (var_i % 7)
            d_c = 3 + ((k + 1) % 6)
            n_term = 25 + (var_i * 3) + (k % 4)
            ans = a1 + (n_term - 1) * d_c
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-d_c, d_c, 2 * d_c], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {a1} + ({n_term} - 1)*{d_c}'
            conds = [
                f'an arithmetic progression starts at \\(a_1 = {a1}\\) and adds constant step \\(d = {d_c}\\)',
                f'linear sequence \\((a_n)\\) obeys \\(a_1 = {a1}\\) with common difference \\(d = {d_c}\\)',
                f'successive terms grow uniformly by \\({d_c}\\) from initial entry \\(a_1 = {a1}\\)',
                f'periodic ledger entries form an arithmetic sequence with \\(a_1 = {a1}\\) and increment \\({d_c}\\)',
            ]
            asks = [
                f'exact value of term \\(a_{{{n_term}}}\\)',
                f'the {n_term}-th element \\(a_{{{n_term}}}\\)',
                f'numerical entry at index \\(n = {n_term}\\)',
                f'value of \\(a_{{{n_term}}}\\) in the progression',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'متتابعة حسابية حدها الأول {a1} وأساسها {d_c}. أوجد قيمة الحد رقم {n_term}.'
            se = f'\\(a_{{{n_term}}} = {a1} + ({n_term} - 1)({d_c}) = {ans}\\).'
            sa = f'نحسب \\({a1} + ({n_term}-1)({d_c}) = {ans}\\).'

        elif sub == 13:
            # Gauss arithmetic sum from lo to hi by step
            step_d = [1, 2, 3, 4, 5, 6, 2, 3][var_i % 8]
            lo = step_d * (4 + (var_i % 5))
            n_terms = 20 + (k % 11)
            hi = lo + (n_terms - 1) * step_d
            ans = (n_terms * (lo + hi)) // 2
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-hi, hi, lo], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            desc = 'consecutive integers' if step_d == 1 else f'multiples of {step_d}'
            conds = [
                f'an inclusive range collects all {desc} beginning at {lo} and ending at {hi}',
                f'all {desc} spanning from {lo} up through {hi} inclusive are listed in order',
                f'a closed interval captures every {desc[:-1]} between {lo} and {hi} (inclusive)',
                f'consecutive batch IDs represent every {desc[:-1]} from {lo} through {hi} inclusive',
            ]
            asks = [
                f'exact sum of the entire sequence',
                f'arithmetic total of those {desc}',
                f'aggregate sum across all included terms',
                f'total obtained by adding all terms from {lo} to {hi}',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'احسب مجموع جميع {"الأعداد الصحيحة المتتالية" if step_d==1 else f"مضاعفات {step_d}"} من {lo} إلى {hi} شاملة الطرفين.'
            se = f'Count \\(= {n_terms}\\); average \\(= ({lo}+{hi})/2\\); product gives {ans:,}.'
            sa = f'عدد الحدود {n_terms} وضربه في المتوسط يعطي {ans:,}.'

        elif sub == 14:
            # Finite GP sum
            r_gp = 2 if var_i % 2 == 0 else 3
            n_gp = 5 if r_gp == 2 else 4
            if k % 3 == 0 and r_gp == 2:
                n_gp = 6
            a1 = 2 + (var_i % 5)
            ans = a1 * ((r_gp ** n_gp) - 1) // (r_gp - 1)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-a1 * r_gp, a1 * r_gp, 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'geometric progression begins at \\(g_1 = {a1}\\) and scales by constant ratio \\(r = {r_gp}\\)',
                f'each consecutive term multiplies the previous by {r_gp} starting from initial value {a1}',
                f'exponential series has leading term {a1} and multiplicative factor {r_gp}',
                f'geometric sequence follows \\(a_{{n+1}} = {r_gp}a_n\\) with seed \\(a_1 = {a1}\\)',
            ]
            asks = [
                f'sum of the first {n_gp} terms',
                f'exact partial sum \\(S_{n_gp}\\) across {n_gp} terms',
                f'cumulative total of the opening {n_gp} entries',
                f'aggregate value of the first {n_gp} geometric terms',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أوجد مجموع أول {n_gp} حدود من متتابعة هندسية حدها الأول {a1} ونسبتها المشتركة {r_gp}.'
            se = f'Apply \\(S_{n_gp} = {a1}\\frac{{{r_gp}^{n_gp} - 1}}{{{r_gp} - 1}} = {ans}\\).'
            sa = f'باستخدام قانون مجموع الهندسية المنتهية نحصل على {ans}.'

        elif sub == 15:
            # Infinite geometric series sum
            pairs = [(16, 1, 2), (24, 1, 3), (30, 2, 5), (27, 2, 3), (40, 3, 5), (45, 1, 4), (36, 1, 3), (50, 3, 8)]
            a1, rn, rd = pairs[var_i % 8]
            res = sp.Rational(a1, 1) / (1 - sp.Rational(rn, rd))
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            t2 = fmt_frac(a1 * sp.Rational(rn, rd))[2:-2]
            t3 = fmt_frac(a1 * sp.Rational(rn, rd)**2)[2:-2]
            ser_tex = f'{a1} + {t2} + {t3} + \\dots'
            conds = [
                f'an infinite geometric series converges cleanly via \\({ser_tex}\\)',
                f'successive payouts follow the infinite geometric progression \\({ser_tex}\\)',
                f'terms decay by a constant positive ratio less than 1 in \\({ser_tex}\\)',
                f'convergent geometric tail reads \\({ser_tex}\\)',
            ]
            asks = [
                f'exact infinite limiting sum',
                f'converged total across all infinitely many terms',
                f'limiting sum \\(a_1 / (1 - r)\\)',
                f'closed-form value of the infinite series',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'احسب المجموع اللانهائي للمتسلسلة المتقاربة \\({ser_tex}\\)'
            se = f'Common ratio \\(r = {rn}/{rd}\\); sum \\(= \\frac{{{a1}}}{{1 - {rn}/{rd}}} = {ans_s[2:-2]}\\).'
            sa = f'النسبة المشتركة \\(\\frac{{{rn}}}{{{rd}}}\\) والمجموع اللانهائي {ans_s}.'

        elif sub == 16:
            # Alternating series sum
            n_pairs = 25 + var_i * 7 + (k % 5)
            end_odd = (var_i % 2 == 1)
            ans = (n_pairs + 1) if end_odd else (-n_pairs)
            last_t = f'- {2*n_pairs} + {2*n_pairs + 1}' if end_odd else f'- {2*n_pairs}'
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-1, 1, -ans if ans != 0 else 5], allow_neg=True)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            alt_tex = f'1 - 2 + 3 - 4 + \\dots + {2*n_pairs - 1} {last_t}'
            conds = [
                f'alternating signs pair neighboring integers across \\({alt_tex}\\)',
                f'consecutive integers alternate plus and minus as \\({alt_tex}\\)',
                f'finite alternating sum equals \\({alt_tex}\\)',
                f'paired integer differences accumulate across \\({alt_tex}\\)',
            ]
            asks = [
                f'net collapsed sum of the alternating expression',
                f'exact signed total after grouping adjacent pairs',
                f'resulting integer sum',
                f'net numerical evaluation',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'احسب المجموع المتناوب \\({alt_tex}\\).'
            se = f'Each pair \\((2j-1) - 2j\\) equals \\(-1\\) across {n_pairs} pairs{"" if not end_odd else f", plus final +{2*n_pairs+1}"}: total = {ans}.'
            sa = f'كل زوج متتالٍ يعطي \\(-1\\)؛ وبإضافة الحد الأخير عند اللزوم ينتج {ans}.'

        elif sub == 17:
            # Linear recurrence
            a1 = 4 + (var_i % 5)
            d_sub = 1 + (k % 3)
            cur = a1
            target_n = 5 + (var_i % 2)
            for _ in range(target_n - 1):
                cur = 2 * cur - d_sub
            ans = cur
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'recursive progression sets \\(a_1 = {a1}\\) and \\(a_{{n+1}} = 2a_n - {d_sub}\\) for all \\(n \\ge 1\\)',
                f'each new balance doubles the prior balance minus {d_sub} starting at \\(a_1 = {a1}\\)',
                f'sequence obeys \\(a_{{n+1}} = 2a_n - {d_sub}\\) from seed term \\(a_1 = {a1}\\)',
                f'iterative rule \\(a_{{n+1}} = 2a_n - {d_sub}\\) generates terms past \\(a_1 = {a1}\\)',
            ]
            asks = [
                f'value of term \\(a_{{{target_n}}}\\)',
                f'exact number at step \\(n = {target_n}\\)',
                f'recursive output \\(a_{{{target_n}}}\\)',
                f'integer equal to \\(a_{{{target_n}}}\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'متتابعة حدها الأول \\(a_1 = {a1}\\) وقاعدتها \\(a_{{n+1}} = 2a_n - {d_sub}\\). أوجد \\(a_{{{target_n}}}\\).'
            se = f'Iterate step by step up to \\(n = {target_n}\\): final term equals {ans}.'
            sa = f'بالتكرار المباشر حتى الحد {target_n} نحصل على {ans}.'

        elif sub == 18:
            # Periodic recurrence cycle mod 3
            a1 = 2 + (var_i % 6)
            c_vals = [sp.Rational(a1, 1), sp.Rational(1, 1 - a1), sp.Rational(a1 - 1, a1)]
            n_idx = 100 + var_i * 7 + (k % 3)
            res = c_vals[(n_idx - 1) % 3]
            ans_s = fmt_frac(res)
            dists = []
            for cand in [c_vals[n_idx % 3], c_vals[(n_idx + 1) % 3], res + 1]:
                s_c = fmt_frac(cand)
                if s_c != ans_s:
                    dists.append((s_c, s_c))
            while len(dists) < 3:
                cand_s = fmt_frac(res + len(dists) + 2)
                if cand_s != ans_s:
                    dists.append((cand_s, cand_s))
            ch, cha = place_choices(ans_s, ans_s, dists[:3], t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'cyclic recurrence follows \\(u_1 = {a1}\\) and \\(u_{{n+1}} = \\frac{{1}}{{1 - u_n}}\\)',
                f'sequence iterates \\(u_{{n+1}} = \\frac{{1}}{{1 - u_n}}\\) repeatedly from \\(u_1 = {a1}\\)',
                f'terms follow Möbius map \\(u_{{n+1}} = \\frac{{1}}{{1 - u_n}}\\) starting at \\(u_1 = {a1}\\)',
                f'recursive sequence \\(u_{{n+1}} = \\frac{{1}}{{1 - u_n}}\\) begins with \\(u_1 = {a1}\\)',
            ]
            asks = [
                f'exact rational value of \\(u_{{{n_idx}}}\\)',
                f'term \\(u_{{{n_idx}}}\\) using periodic cycle length',
                f'value occurring at position \\(n = {n_idx}\\)',
                f'entry \\(u_{{{n_idx}}}\\) after identifying the repeating cycle',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'متتابعة فيها \\(u_1 = {a1}\\) و\\(u_{{n+1}} = \\frac{{1}}{{1 - u_n}}\\). أوجد \\(u_{{{n_idx}}}\\).'
            se = f'Computing \\(u_1, u_2, u_3, u_4\\) reveals a period-3 cycle; \\({n_idx} \\bmod 3\\) selects {ans_s[2:-2]}.'
            sa = f'تتكرر الحدود بدورة ثلاثية، وباقي قسمة {n_idx} على ٣ يحدد {ans_s}.'

        elif sub == 19:
            # Telescoping sum
            lo = 2 + (var_i % 4)
            hi = 15 + var_i * 4 + (k % 5)
            res = sp.Rational(1, lo) - sp.Rational(1, hi + 1)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            sum_tex = f'\\sum_{{j={lo}}}^{{{hi}}} \\left(\\frac{{1}}{{j}} - \\frac{{1}}{{j+1}}\\right)'
            conds = [
                f'adjacent fractions cancel inside finite sum \\({sum_tex}\\)',
                f'partial-fraction differences form the series \\({sum_tex}\\)',
                f'telescoping summation runs from \\(j = {lo}\\) to \\({hi}\\) via \\({sum_tex}\\)',
                f'terms collapse pairwise in the finite expression \\({sum_tex}\\)',
            ]
            asks = [
                f'exact collapsed sum of the series',
                f'simplified fraction representing the sum',
                f'net rational value after canceling middle terms',
                f'sum of the telescoping differences',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'احسب المجموع التلسكوبي \\({sum_tex}\\).'
            se = f'Cancel interior terms: \\(\\frac{{1}}{{{lo}}} - \\frac{{1}}{{{hi+1}}} = {ans_s[2:-2]}\\).'
            sa = f'باختصار الحدود المتوسطة يبقى \\(\\frac{{1}}{{{lo}}} - \\frac{{1}}{{{hi+1}}} = {ans_s[2:-2]}\\).'

        else:
            # Coordinate triangle area bounded by ax + by = c and axes
            a_c = 2 + (var_i % 4)
            b_c = 3 + (k % 4)
            mult_m = 2 + (var_i % 3)
            c_rhs = a_c * b_c * mult_m
            x_i = c_rhs // a_c
            y_i = c_rhs // b_c
            area = sp.Rational(x_i * y_i, 2)
            ans_s = fmt_frac(area)
            dists = distinct_frac_distractors(area.p, area.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({area.p}, {area.q})'
            line_tex = f'{a_c}x + {b_c}y = {c_rhs}'
            conds = [
                f'a first-quadrant triangle is enclosed by the coordinate axes and line \\({line_tex}\\)',
                f'line \\({line_tex}\\) cuts positive x- and y-intercepts in Quadrant I',
                f'a triangular feasible region is bounded by \\(x \\ge 0\\), \\(y \\ge 0\\), and \\({line_tex}\\)',
                f'both positive axes combine with linear boundary \\({line_tex}\\) to form a right triangle',
            ]
            asks = [
                f'exact area of the bounded triangular region',
                f'right-triangle area in square units',
                f'enclosed area between the intercepts and origin',
                f'area enclosed in Quadrant I',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 1, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ما مساحة المثلث المحصور في الربع الأول بين المحورين الإحداثيين والمستقيم \\({line_tex}\\)؟'
            se = f'Intercepts at \\(({x_i}, 0)\\) and \\((0, {y_i})\\) give right-triangle area \\(\\frac{{1}}{{2}}({x_i})({y_i}) = {ans_s[2:-2]}\\).'
            sa = f'المقطعان هما {x_i} و{y_i}، فالمساحة \\(\\frac{{1}}{{2}}({x_i})({y_i}) = {ans_s[2:-2]}\\).'

        item = make_item(start_idx + k, 'gmat-functions-sequences', (sub % 7) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Compute slope, intercepts, or first 4 terms explicitly.', 'Check whether terms telescope, alternate, or cycle periodically.', 'Never confuse horizontal shift sign inside f(x - h).'],
                         ['احسب الميل والتقاطعات أو الحدود الأربعة الأولى بوضوح.', 'ابحث عن الاختصار التلسكوبي أو الدورة المتكررة.', 'انتبه لاتجاه الإزاحة الأفقية داخل القوس.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items


def build_prob_stats_items(start_idx: int, ans_targets: list[int], tracker) -> list[dict]:
    items = []
    # 21 distinct combinatorics, probability & statistics archetypes
    words = [
        ('PEPPER', 6, [3, 2, 1]), ('BALLOON', 7, [2, 2]), ('LEVEL', 5, [2, 2]), ('STATISTICS', 10, [3, 3, 2]),
        ('BOOKKEEPER', 10, [2, 2, 3]), ('COFFEE', 6, [2, 2]), ('MATTER', 6, [2]), ('ADDRESS', 7, [2, 2]),
    ]
    for k in range(165):
        diff = 'easy' if k < 55 else ('medium' if k < 110 else 'hard')
        t_idx = ans_targets[k]
        sub = k % 21
        var_i = k // 21
        org_en, org_ar = ORGS[k % len(ORGS)]
        cert = None
        fig = None

        if sub == 0:
            # Multiset word permutations
            w_str, n_l, reps = words[var_i % 8]
            den = 1
            for r in reps:
                den *= math.factorial(r)
            ans = math.factorial(n_l) // den
            ans_s = f'\\({ans:,}\\)' if ans >= 1000 else f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-max(10, ans // 4), max(10, ans // 3), max(20, ans // 2)], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'all {n_l} letters of the uppercase token "{w_str}" are rearranged in order',
                f'permutations rearrange every character of the {n_l}-letter code "{w_str}"',
                f'security key "{w_str}" supplies a multiset of {n_l} letters for distinct ordering',
                f'repeated characters appear inside the {n_l}-letter string "{w_str}"',
            ]
            asks = [
                f'total count of distinguishable {n_l}-letter permutations',
                f'how many distinct arrangements can be formed from "{w_str}"',
                f'number of unique letter strings possible',
                f'exact multiset permutation count for "{w_str}"',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'كم كلمة مختلفة من {n_l} أحرف يمكن تكوينها بتبديل جميع أحرف الكلمة "{w_str}"؟'
            se = f'Divide \\({n_l}!\\) by factorials of identical letter counts: total arrangements = {ans:,}.'
            sa = f'نقسم مضروب {n_l} على مضاريب الأحرف المكررة ليكون الناتج {ans:,}.'

        elif sub == 1:
            # Block seating permutations
            n_tot = 5 + (var_i % 4)
            ans = math.factorial(n_tot - 1) * 2
            ans_s = f'\\({ans:,}\\)' if ans >= 1000 else f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-max(12, ans // 3), max(12, ans // 2), math.factorial(n_tot - 1) - ans if ans != math.factorial(n_tot - 1) else 24], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = math.factorial({n_tot - 1}) * 2'
            conds = [
                f'{n_tot} committee directors line up in a single row where chair and vice-chair stay adjacent',
                f'among {n_tot} executives posing in a row, the chair and vice-chair must stand side by side',
                f'a panel of {n_tot} specialists arranges linearly with two designated leads seated together',
                f'{n_tot} speakers schedule consecutive slots with the keynote pair booked adjacently',
            ]
            asks = [
                f'number of valid linear seating orders',
                f'how many distinct row arrangements preserve adjacency',
                f'total permutations keeping the designated pair together',
                f'count of acceptable linear orderings',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'يصطف {n_tot} مديرين في صف واحد. بكم طريقة يمكن ترتيبهم بشرط وقوف الرئيس ونائبه متجاورين دائماً؟'
            se = f'Treat the pair as 1 super-block among {n_tot-1} units (\\({n_tot-1}!\\)) times \\(2!\\) internal swaps: \\({ans:,}\\).'
            sa = f'نعتبر المتجاورين كتلة واحدة \\({n_tot-1}!\\) مضروباً في ٢ للتبديل الداخلي، فالناتج {ans:,}.'

        elif sub == 2:
            # Non-adjacent gap-method arrangements
            n_other = 3 + (var_i % 3)
            k_sep = 2 + (k % 2)
            ans = math.factorial(n_other) * math.perm(n_other + 1, k_sep)
            ans_s = f'\\({ans:,}\\)' if ans >= 1000 else f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-max(12, ans // 3), max(12, ans // 2), 60], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = math.factorial({n_other}) * math.perm({n_other + 1}, {k_sep})'
            conds = [
                f'{n_other} senior analysts and {k_sep} auditors sit in a linear row with no two auditors adjacent',
                f'a single-row panel pairs {n_other} analysts alongside {k_sep} auditors separated by at least one analyst',
                f'{n_other} technical leads and {k_sep} compliance auditors line up without adjacent auditors',
                f'linear seating places {n_other} directors and {k_sep} external auditors such that auditors never sit side by side',
            ]
            asks = [
                f'exact count of permissible seating arrangements',
                f'number of distinct linear orders satisfying the separation constraint',
                f'total arrangements using non-adjacent slot placement',
                f'how many seating orders avoid consecutive auditors',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بكم طريقة يمكن إجلاس {n_other} محللين و{k_sep} مدققين في صف واحد بحيث لا يجلس أي مدققين متجاورين؟'
            se = f'First seat the {n_other} analysts (\\({n_other}!\\)), opening \\({n_other + 1}\\) non-adjacent slots; place {k_sep} auditors via \\(P({n_other+1},{k_sep})\\) for {ans:,} orders.'
            sa = f'نرتب المحللين أولاً ونضع المدققين في الفجوات المتباعدة لنحصل على {ans:,} ترتيباً.'

        elif sub == 3:
            # Circular roundtable permutations
            n_c = 5 + (var_i % 4)
            ans = math.factorial(n_c - 1)
            ans_s = f'\\({ans:,}\\)' if ans >= 1000 else f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-max(10, ans // 2), max(12, ans // 2), math.factorial(n_c) - ans if math.factorial(n_c) != ans else 24], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = math.factorial({n_c - 1})'
            conds = [
                f'{n_c} managing partners sit around an identical unmarked circular table',
                f'a roundtable discussion hosts {n_c} directors up to rotational symmetry',
                f'{n_c} executives are positioned around a symmetric round conference table',
                f'rotational shifts are treated identically when seating {n_c} board members in a circle',
            ]
            asks = [
                f'count of rotationally distinct circular seating orders',
                f'how many unique relative seatings exist around the table',
                f'number of distinct circular arrangements',
                f'exact circular permutation count',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بكم طريقة مختلفة دورانياً يمكن جلوس {n_c} شركاء حول طاولة دائرية متماثلة؟'
            se = f'Circular symmetry divides by {n_c}: \\(({n_c} - 1)! = {ans:,}\\).'
            sa = f'التماثل الدائري يقلص التباديل إلى \\(({n_c}-1)! = {ans:,}\\).'

        elif sub == 4:
            # Committee at least one via complement
            n_eng = 4 + (var_i % 4)
            n_fin = 5 + (k % 3)
            sz = 3 + (var_i % 2)
            ans = math.comb(n_eng + n_fin, sz) - math.comb(n_fin, sz)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-10, 10, 20], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = math.comb({n_eng+n_fin}, {sz}) - math.comb({n_fin}, {sz})'
            conds = [
                f'a roster has {n_eng} engineers and {n_fin} financial analysts for selecting {indef(str(sz))} {sz}-person committee containing at least one engineer',
                f'from {n_eng} software engineers and {n_fin} analysts, a {sz}-member task force must include one or more engineers',
                f'selecting a {sz}-member steering group out of {n_eng} engineers and {n_fin} analysts requires at least 1 engineer',
                f'committee roster choices draw {sz} staff from {n_eng} engineers and {n_fin} analysts without allowing an all-analyst team',
            ]
            asks = [
                f'total number of qualifying {sz}-member committees',
                f'how many distinct committees meet the minimum-engineer requirement',
                f'valid combination count via complementary counting',
                f'exact number of admissible task forces',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'من بين {n_eng} مهندسين و{n_fin} محللين ماليين، بكم طريقة يمكن اختيار لجنة من {sz} أعضاء تضم مهندساً واحداً على الأقل؟'
            se = f'Subtract all-analyst groups from total groups: \\(\\binom{{{n_eng+n_fin}}}{{{sz}}} - \\binom{{{n_fin}}}{{{sz}}} = {ans}\\).'
            sa = f'بطريقة المتمم نطرح لجان غير المهندسين من الإجمالي لنحصل على {ans}.'

        elif sub == 5:
            # Lattice shortest paths
            right_s = 3 + (var_i % 5)
            up_s = 2 + (k % 4)
            ans = math.comb(right_s + up_s, right_s)
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-6, 6, 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = math.comb({right_s + up_s}, {right_s})'
            conds = [
                f'couriers move strictly East or North along grid lines from \\((0, 0)\\) to \\(({right_s}, {up_s})\\)',
                f'a campus grid path restricts every step to 1 unit East or 1 unit North starting at \\((0, 0)\\) and ending at \\(({right_s}, {up_s})\\)',
                f'routing connects origin \\((0, 0)\\) to checkpoint \\(({right_s}, {up_s})\\) using only minimal-length East and North blocks',
                f'each shortest lattice traversal takes {right_s} Eastward and {up_s} Northward segments from \\((0, 0)\\) to \\(({right_s}, {up_s})\\)',
            ]
            asks = [
                f'exact number of shortest grid routes',
                f'total distinct minimal-step trajectories',
                f'count of valid lattice paths to \\(({right_s}, {up_s})\\)',
                f'number of East-North shortest sequences',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بالتحرك شرقاً أو شمالاً فقط على شبكة الطرق من \\((0,0)\\) إلى \\(({right_s}, {up_s})\\)، كم مساراً أقصر مختلفاً يوجد؟'
            se = f'Every shortest path uses {right_s} East and {up_s} North steps: \\(\\binom{{{right_s+up_s}}}{{{right_s}}} = {ans}\\).'
            sa = f'يتكوّن كل مسار من {right_s} خطوات شرقاً و{up_s} شمالاً، أي \\(\\binom{{{right_s+up_s}}}{{{right_s}}} = {ans}\\).'

        elif sub == 6:
            # Complement probability
            p_fail_num, p_den = [(5, 6), (3, 4), (4, 5), (2, 3), (3, 5), (5, 6), (3, 4), (4, 5)][var_i % 8]
            n_tr = 2 + (var_i % 2)
            res = 1 - sp.Rational(p_fail_num, p_den) ** n_tr
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            p_hit = p_den - p_fail_num
            conds = [
                f'independent inspection trials each trigger an alert with probability \\({p_hit}/{p_den}\\) across {n_tr} checks',
                f'each of {n_tr} independent samples independently detects an anomaly with chance \\({p_hit}/{p_den}\\)',
                f'random test cycles repeat {n_tr} independent times with single-trial failure-flag probability \\({p_hit}/{p_den}\\)',
                f'across {n_tr} statistically independent trials, any single trial registers a flag with probability \\({p_hit}/{p_den}\\)',
            ]
            asks = [
                f'exact probability that at least one check triggers an alert',
                f'probability of observing one or more flags overall',
                f'chance that NOT all {n_tr} checks pass cleanly',
                f'at-least-one success probability across the {n_tr} runs',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'في تجربة باحتمال نجاح {p_hit}/{p_den} في كل محاولة، ما احتمال ظهور نجاح واحد على الأقل خلال {n_tr} محاولات مستقلة؟'
            se = f'Complement of zero flags: \\(1 - \\left(\\frac{{{p_fail_num}}}{{{p_den}}}\\right)^{{{n_tr}}} = {ans_s[2:-2]}\\).'
            sa = f'باستخدام المتمم \\(1 - ({p_fail_num}/{p_den})^{{{n_tr}}} = {ans_s[2:-2]}\\).'

        elif sub == 7:
            # Without-replacement 2-draw matching color probability
            r_cnt = 4 + (var_i % 4)
            b_cnt = 5 + (k % 5)
            tot = r_cnt + b_cnt
            res = sp.Rational(r_cnt * (r_cnt - 1) + b_cnt * (b_cnt - 1), tot * (tot - 1))
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'a vault holds {r_cnt} silver drives and {b_cnt} gold drives from which two are drawn randomly without replacement',
                f'two drives are sampled sequentially without replacement from an inventory of {r_cnt} silver and {b_cnt} gold units',
                f'an urn stocks {r_cnt} silver badges and {b_cnt} gold badges; a random pair is drawn simultaneously without replacement',
                f'without replacement, an auditor pulls two drives at random from {r_cnt} silver and {b_cnt} gold units',
            ]
            asks = [
                f'probability that both drawn drives have the identical finish',
                f'chance that the selected pair shares the same color',
                f'exact matching-color probability across both draws',
                f'probability of drawing either two silver or two gold items',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'صندوق يحوي {r_cnt} أقراص فضية و{b_cnt} ذهبية. إذا سُحب قرصان دون إرجاع، فما احتمال أن يكونا من نفس اللون؟'
            se = f'Sum both matching outcomes: \\(\\frac{{\\binom{{{r_cnt}}}{{2}} + \\binom{{{b_cnt}}}{{2}}}}{{\\binom{{{tot}}}{{2}}}} = {ans_s[2:-2]}\\).'
            sa = f'نجمع احتمالي التطابق دون إرجاع لنحصل على {ans_s}.'

        elif sub == 8:
            # Bayes conditional probability
            sh_a = 60 + 5 * (var_i % 3)
            sh_b = 100 - sh_a
            def_a = 2 + (var_i % 2)
            def_b = 5 + (k % 3)
            p_b_def = sh_b * def_b
            p_tot_def = sh_a * def_a + sh_b * def_b
            res = sp.Rational(p_b_def, p_tot_def)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'Line A supplies {sh_a}% of chips ({def_a}% defect rate) and Line B supplies {sh_b}% ({def_b}% defect rate), and a sampled unit tests defective',
                f'output splits {sh_a}% from Plant A ({def_a}% defective) vs {sh_b}% from Plant B ({def_b}% defective), given an inspected chip is defective',
                f'{sh_a}% of units originate at Line A with {def_a}% flaw rate while {sh_b}% originate at Line B with {def_b}% flaw rate; one randomly chosen chip is flawed',
                f'quality logs report Line A holds {sh_a}% share ({def_a}% defects) and Line B holds {sh_b}% share ({def_b}% defects), and a tested chip fails QC',
            ]
            asks = [
                f'conditional probability that the defective chip originated from Line B',
                f'posterior probability the faulty unit came from Line B',
                f'fraction of all defective chips traced to Line B',
                f'exact Bayes probability the unit was produced by Line B',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ينتج خط أ {sh_a}% بنسبة عيب {def_a}% وخط ب {sh_b}% بنسبة عيب {def_b}%. إذا وُجدت قطعة معيبة، فما احتمال أنها من خط ب؟'
            se = f'Defective shares out of 10,000 units: Line B gives {p_b_def}, total defective = {p_tot_def}; conditional ratio = {ans_s[2:-2]}.'
            sa = f'بقسمة المعيب من خط ب ({p_b_def}) على إجمالي المعيب ({p_tot_def}) ينتج {ans_s}.'

        elif sub == 9:
            # Independent events union P(E U F)
            p_pairs = [(0.4, 0.5), (0.3, 0.6), (0.2, 0.5), (0.25, 0.4), (0.3, 0.4), (0.5, 0.6), (0.4, 0.75), (0.2, 0.8)]
            pa, pb = p_pairs[var_i % 8]
            ra, rb = sp.Rational(str(pa)), sp.Rational(str(pb))
            res = ra + rb - ra * rb
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'statistically independent alerts \\(E\\) and \\(F\\) occur with probabilities \\({pa}\\) and \\({pb}\\) respectively',
                f'independent events \\(E\\) and \\(F\\) carry marginal probabilities \\(P(E) = {pa}\\) and \\(P(F) = {pb}\\)',
                f'unrelated risks \\(E\\) (probability \\({pa}\\)) and \\(F\\) (probability \\({pb}\\)) do not influence each other',
                f'two independent outcomes satisfy \\(P(E) = {pa}\\) and \\(P(F) = {pb}\\)',
            ]
            asks = [
                f'exact probability \\(P(E \\cup F)\\) that at least one occurs',
                f'probability either \\(E\\), \\(F\\), or both trigger',
                f'union probability for events \\(E\\) and \\(F\\)',
                f'chance that at least one of the two independent events occurs',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'الحدثان المستقلان \\(E\\) و\\(F\\) احتمالهما \\({pa}\\) و\\({pb}\\). ما احتمال وقوع أحدهما على الأقل؟'
            se = f'Use \\(P(E\\cup F) = {pa} + {pb} - ({pa})({pb}) = {ans_s[2:-2]}\\).'
            sa = f'بتطبيق \\(P(E) + P(F) - P(E)P(F)\\) نحصل على {ans_s}.'

        elif sub == 10:
            # Venn inclusion-exclusion (with unique venn figure)
            only_a = 28 + var_i * 3
            only_b = 22 + (k % 7) * 2
            both_v = 11 + (var_i % 5)
            out_v = 9 + (k % 4)
            tot_v = only_a + only_b + both_v + out_v
            ans = both_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-4, 4, 8], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            fig = {
                'type': 'venn',
                'title': f'{org_en} Skills Audit (N = {tot_v})',
                'sets': [
                    {'label': 'SQL', 'only': only_a, 'color': 'var(--fig-indigo)'},
                    {'label': 'Python', 'only': only_b, 'color': 'var(--fig-teal)'},
                ],
                'intersection': both_v,
                'outside': out_v,
            }
            n_a, n_b = only_a + both_v, only_b + both_v
            conds = [
                f'{tot_v} technical applicants include {n_a} fluent in SQL, {n_b} fluent in Python, and {out_v} familiar with neither',
                f'among {tot_v} surveyed candidates, {n_a} list SQL, {n_b} list Python, while {out_v} know neither skill',
                f'the hiring Venn survey covers {tot_v} applicants where {n_a} know SQL, {n_b} know Python, and {out_v} report neither',
                f'a {tot_v}-candidate pool records {n_a} SQL users, {n_b} Python users, and {out_v} lacking both credentials',
            ]
            asks = [
                f'number of candidates fluent in BOTH SQL and Python',
                f'exact overlap count belonging to both sets',
                f'tally of applicants proficient in both languages',
                f'intersection count shown at the center of the Venn diagram',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'من بين {tot_v} متقدماً، يعرف {n_a} لغة SQL و{n_b} لغة Python و{out_v} لا يعرفان أياً منهما. كم متقدماً يعرف الاثنتين؟'
            se = f'Overlap \\(= ({n_a}) + ({n_b}) + {out_v} - {tot_v} = {both_v}\\).'
            sa = f'التقاطع يساوي مجموع الفئتين واللا شيء مطروحاً منه الإجمالي، أي {both_v}.'

        elif sub == 11:
            # Weighted 2-group mean
            n1 = 10 + (var_i % 5) * 2
            n2 = 15 + (k % 3) * 5
            m1 = 70 + (var_i % 4) * 5
            m2 = m1 + 10
            res = sp.Rational(n1 * m1 + n2 * m2, n1 + n2)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'Cohort X holds {n1} analysts averaging {m1} points while Cohort Y holds {n2} analysts averaging {m2} points',
                f'{n1} trainees in Group X mean-score {m1} alongside {n2} trainees in Group Y averaging {m2}',
                f'division weights pair {n1} observations averaging {m1} with {n2} observations averaging {m2}',
                f'sub-sample X (size {n1}, mean {m1}) merges with sub-sample Y (size {n2}, mean {m2})',
            ]
            asks = [
                f'combined weighted arithmetic mean across all {n1 + n2} analysts',
                f'overall average score of the merged cohort',
                f'exact pooled mean in lowest fractional form',
                f'weighted aggregate average',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'يضم الفوج الأول {n1} طالباً بمتوسط {m1}، والفوج الثاني {n2} طالباً بمتوسط {m2}. ما المتوسط الكلي الموزون؟'
            se = f'Weighted mean \\(= \\frac{{{n1}({m1}) + {n2}({m2})}}{{{n1 + n2}}} = {ans_s[2:-2]}\\).'
            sa = f'بقسمة مجموع الدرجات على العدد الكلي نحصل على المتوسط {ans_s}.'

        elif sub == 12:
            # Target next test score to shift mean
            n_prev = 4 + (var_i % 5)
            old_m = 78 + (var_i % 6)
            bump = 2 + (k % 4)
            new_m = old_m + bump
            ans = (n_prev + 1) * new_m - n_prev * old_m
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-bump, bump, 6], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'an examinee currently averages {old_m} over {n_prev} diagnostics and seeks an overall average of {new_m} after test {n_prev + 1}',
                f'a baseline mean of {old_m} across {n_prev} scores needs to rise by {bump} points to {new_m} after one additional run',
                f'across {n_prev} assessments the mean stands at {old_m}, and including assessment {n_prev + 1} must lift the mean to {new_m}',
                f'{n_prev} benchmark trials yield mean {old_m}; a final trial aims to push the {n_prev + 1}-trial mean to {new_m}',
            ]
            asks = [
                f'exact score required on diagnostic {n_prev + 1}',
                f'next diagnostic rating needed to achieve mean {new_m}',
                f'score on trial {n_prev + 1} achieving the target bump',
                f'missing final score',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'حصل متقدم على متوسط {old_m} في {n_prev} اختبارات. ما الدرجة اللازمة في الاختبار التالي لرفع المتوسط إلى {new_m}؟'
            se = f'New total minus prior total \\(= {n_prev+1}({new_m}) - {n_prev}({old_m}) = {ans}\\).'
            sa = f'نطرح مجموع الاختبارات السابقة من المجموع المستهدف لنحصل على {ans}.'

        elif sub == 13:
            # Mean minus median shift when outlier rises
            n_len = 5 + 2 * (var_i % 3)
            med_v = 21 + var_i * 4 + (k % 3)
            boost = 14 + (k % 3) * 7
            res = sp.Rational(boost, n_len)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'a symmetric list of {n_len} distinct integers shares equal mean and median {med_v}, and ONLY the maximum entry increases by {boost}',
                f'{n_len} distinct sorted integers initially have mean and median both equal to {med_v}; adding {boost} solely to the top element alters the summary',
                f'an ordered {n_len}-term set with identical mean and median ({med_v}) receives an upward outlier shift of +{boost} on its largest entry alone',
                f'increasing ONLY the maximum value by {boost} modifies a {n_len}-number dataset whose initial mean and median matched at {med_v}',
            ]
            asks = [
                f'exact amount by which the New Mean exceeds the New Median',
                f'difference (New Mean minus New Median) after the shift',
                f'gap created between updated mean and unchanged median',
                f'positive shift in Mean minus Median',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'مجموعة من {n_len} أعداد صحيحة وسطها ووسيطها {med_v}. عند زيادة القيمة الكبرى فقط بمقدار {boost}، بكم يتجاوز الوسط الجديد الوسيط الجديد؟'
            se = f'The middle-ranked median remains {med_v}, while the mean increases by \\(\\frac{{{boost}}}{{{n_len}}} = {ans_s[2:-2]}\\).'
            sa = f'يبقى الوسيط ثابتاً عند {med_v} بينما يزداد الوسط بمقدار \\(\\frac{{{boost}}}{{{n_len}}} = {ans_s[2:-2]}\\).'

        elif sub == 14:
            # Median of unsorted list
            base_vals = [14 + var_i, 21 + (k % 5), 18 + var_i, 32 + var_i, 25 + (k % 4), 29 + var_i]
            if var_i % 2 == 1:
                base_vals.append(40 + k % 6)
            s_vals = sorted(base_vals)
            mid = len(s_vals) // 2
            res = sp.Rational(s_vals[mid], 1) if len(s_vals) % 2 == 1 else sp.Rational(s_vals[mid - 1] + s_vals[mid], 2)
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            raw_str = ', '.join(str(x) for x in base_vals)
            conds = [
                f'an unsorted audit sample logs the readings \\(\\{{{raw_str}\\}}\\)',
                f'recorded latencies appear out of order as \\(\\{{{raw_str}\\}}\\)',
                f'empirical measurements form the unordered list \\(\\{{{raw_str}\\}}\\)',
                f'sample entries read \\(\\{{{raw_str}\\}}\\) before ascending sort',
            ]
            asks = [
                f'exact statistical median of the dataset',
                f'middle percentile value once sorted ascending',
                f'median reading of the list',
                f'central value (or middle pair mean) after sorting',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'أوجد الوسيط للقيم غير المرتبة التالية: \\(\\{{{raw_str}\\}}\\).'
            se = f'Sort ascending: \\({s_vals}\\); the middle {"value" if len(s_vals)%2 else "pair average"} gives {ans_s[2:-2]}.'
            sa = f'بعد الترتيب التصاعدي للقيم نجد الوسيط يساوي {ans_s}.'

        elif sub == 15:
            # Affine transform on Standard Deviation
            sd0 = 4 + (var_i % 6)
            scale_a = 2 + (var_i % 4)
            shift_b = 12 + (k % 7) * 5
            is_neg = (var_i % 2 == 1)
            a_disp = -scale_a if is_neg else scale_a
            ans = scale_a * sd0
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-scale_a, scale_a, ans + shift_b - ans if shift_b != 0 else 5], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'dataset \\(X\\) has mean 50 and standard deviation {sd0}, and transforms entrywise via \\(Y = {a_disp}X + {shift_b}\\)',
                f'applying linear rescaling \\(Y = {a_disp}X + {shift_b}\\) maps a distribution with standard deviation {sd0} and mean 50',
                f'random sample \\(X\\) (SD = {sd0}, mean = 50) converts to \\(Y = {a_disp}X + {shift_b}\\)',
                f'rescaled series \\(Y = {a_disp}X + {shift_b}\\) derives from dataset \\(X\\) whose standard deviation equals {sd0}',
            ]
            asks = [
                f'standard deviation of transformed series \\(Y\\)',
                f'updated spread metric (SD) after scaling and shifting',
                f'resulting standard deviation for \\(Y\\)',
                f'non-negative standard deviation of \\(Y\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'بيانات انحرافها المعياري {sd0} ووسطها ٥٠. عند تحويل كل قيمة وفق \\(Y = {a_disp}X + {shift_b}\\)، ما الانحراف المعياري الجديد؟'
            se = f'Constant shifts (+{shift_b}) do not change spread; multiply old SD by \\(|{a_disp}|\\): \\({scale_a} \\times {sd0} = {ans}\\).'
            sa = f'الإزاحة الثابتة لا تغير التشتت؛ نضرب الانحراف المعياري في القيمة المطلقة للمعامل {scale_a} لينتج {ans}.'

        elif sub == 16:
            # Smallest vs largest SD comparison
            base_c = 20 + var_i * 3
            s_tight = f'\\{{{base_c}, {base_c}, {base_c+1}, {base_c+2}, {base_c+2}\\}}'
            s_med = f'\\{{{base_c-4}, {base_c-2}, {base_c}, {base_c+2}, {base_c+4}\\}}'
            s_shift = f'\\{{{base_c+96}, {base_c+98}, {base_c+100}, {base_c+102}, {base_c+104}\\}}'
            s_wide = f'\\{{{base_c-20}, {base_c-10}, {base_c}, {base_c+10}, {base_c+20}\\}}'
            if var_i % 2 == 0:
                ans_set = s_tight
                wr = [s_med, s_shift, s_wide]
                ask_w = 'SMALLEST'
                ask_ar = 'الأصغر'
                se = f'Tightest spread around center {base_c+1} (max deviation 1) belongs to {s_tight}.'
            else:
                ans_set = s_wide
                wr = [s_tight, s_med, s_shift]
                ask_w = 'GREATEST'
                ask_ar = 'الأكبر'
                se = f'Widest dispersion around the mean (deviations \\(\\pm 10, \\pm 20\\)) gives {s_wide} the largest SD.'
            ch, cha = place_choices(ans_set, ans_set, [(w, w) for w in wr], t_idx)
            conds = [
                f'four candidate 5-element datasets list values centered symmetrically around different means near {base_c}',
                f'dispersion is compared across four numerical batches around base level {base_c} without taking square roots',
                f'spread inspection evaluates relative deviations from each list center without calculating explicit variances',
                f'four 5-term lists exhibit contrasting cluster tightness around center {base_c}',
            ]
            asks = [
                f'five-number dataset possessing the {ask_w} standard deviation',
                f'choice exhibiting the {ask_w} spread around its arithmetic mean',
                f'list with the {ask_w} dispersion',
                f'option corresponding to the {ask_w} SD',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'دون حساب الجذور، أي مجموعة من القيم الخمس لها الانحراف المعياري {ask_ar}؟'
            sa = f'بمقارنة تشتت القيم حول متوسط كل مجموعة تكون الإجابة {ans_set}.'

        elif sub == 17:
            # Range of consecutive multiples or odd integers
            n_el = 6 + (var_i % 5)
            step = 2 if var_i % 2 == 0 else (3 + (k % 3))
            ans = (n_el - 1) * step
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-step, step, 2 * step], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            seq_desc = 'consecutive odd integers' if step == 2 else f'consecutive multiples of {step}'
            med_ex = 31 + k % 9
            conds = [
                f'ordered set \\(S\\) contains {n_el} {seq_desc} centered around {med_ex}',
                f'{n_el} equally spaced {seq_desc} appear strictly in ascending sequence with median {med_ex}',
                f'list \\(S\\) consists of {n_el} {seq_desc} spanning above and below {med_ex}',
                f'evenly spaced sequence \\(S\\) comprises {n_el} {seq_desc}',
            ]
            asks = [
                f'exact statistical range (max minus min) of set \\(S\\)',
                f'difference between largest and smallest elements of \\(S\\)',
                f'full span covered by the {n_el} elements',
                f'range of dataset \\(S\\)',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تضم قائمة {n_el} أعداد {"فردية متتالية" if step==2 else f"متتالية من مضاعفات {step}"}. ما مدى القائمة؟'
            se = f'From 1st to {n_el}-th element there are {n_el-1} gaps of size {step}: range \\(= ({n_el}-1)\\times {step} = {ans}\\).'
            sa = f'يوجد {n_el-1} فواصل بمقدار {step} فيكون المدى {ans}.'

        elif sub == 18:
            # Zero-SD constant set implication
            n_el = 5 + (var_i % 4)
            mean_v = 14 + var_i * 3
            ans = 2 * mean_v
            ans_s = f'\\({ans}\\)'
            dists = distinct_int_distractors(ans, [-mean_v, mean_v, n_el * mean_v - ans if n_el * mean_v != ans else 12], allow_neg=False)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = {ans}'
            conds = [
                f'a {n_el}-element list \\(D\\) maintains arithmetic mean {mean_v} alongside standard deviation 0',
                f'all {n_el} readings in series \\(D\\) show zero variance (SD = 0) with mean {mean_v}',
                f'dataset \\(D\\) has {n_el} values averaging {mean_v} and zero dispersion around the mean',
                f'{n_el} recorded entries report mean {mean_v} and standard deviation 0',
            ]
            asks = [
                f'sum of the three largest entries minus the smallest entry',
                f'value of taking the top three terms less the minimum term',
                f'difference between the sum of the 3 greatest items and the smallest item',
                f'total of any three entries minus the minimum value',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'مجموعة من {n_el} قيم متوسطها {mean_v} وانحرافها المعياري صفر. ما ناتج جمع أكبر ثلاث قيم مطروحاً منها أصغر قيمة؟'
            se = f'Zero standard deviation forces all {n_el} values equal to {mean_v}; hence \\(3({mean_v}) - {mean_v} = 2({mean_v}) = {ans}\\).'
            sa = f'انعدام الانحراف المعياري يعني تساوي جميع القيم عند {mean_v}؛ إذن \\(3({mean_v}) - {mean_v} = {ans}\\).'

        elif sub == 19:
            # 3 independent server nodes
            r1, r2, r3 = [(0.1, 0.2, 0.25), (0.2, 0.2, 0.25), (0.1, 0.1, 0.5), (0.25, 0.2, 0.2)][var_i % 4]
            res = sp.Rational(str(1 - r1)) * sp.Rational(str(1 - r2)) * sp.Rational(str(1 - r3))
            if var_i % 2 == 1:
                res = 1 - res
                ask_e = 'at least one server node encounters an error'
                ask_a = 'حدوث خطأ في عقدة واحدة على الأقل'
                se = f'Complement of all 3 succeeding: \\(1 - ({1-r1})({1-r2})({1-r3}) = {fmt_frac(res)[2:-2]}\\).'
            else:
                ask_e = 'ALL three server nodes operate cleanly without error'
                ask_a = 'عمل العقد الثلاث كلها دون أي خطأ'
                se = f'Multiply independent clean probabilities: \\(({1-r1})({1-r2})({1-r3}) = {fmt_frac(res)[2:-2]}\\).'
            ans_s = fmt_frac(res)
            dists = distinct_frac_distractors(res.p, res.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({res.p}, {res.q})'
            conds = [
                f'three independent cloud nodes experience failure rates {r1}, {r2}, and {r3} respectively',
                f'statistically independent servers fail with individual probabilities {r1}, {r2}, and {r3}',
                f'tri-node uptime relies on three independent modules having error rates {r1}, {r2}, and {r3}',
                f'parallel servers operate independently with outage probabilities {r1}, {r2}, and {r3}',
            ]
            asks = [
                f'exact probability that {ask_e}',
                f'chance that {ask_e}',
                f'combined probability evaluating whether {ask_e}',
                f'fractional likelihood that {ask_e}',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'ثلاثة خوادم مستقلة نسب تعطلها {r1} و{r2} و{r3}. ما احتمال {ask_a}؟'
            sa = f'باستخدام قاعدة الاستقلال للمحاولات الثلاث ينتج {ans_s}.'

        else:
            # Expected value E[X] of discrete payout game
            p1 = sp.Rational(1, 4 + (var_i % 3))
            p2 = sp.Rational(1, 2)
            p3 = 1 - p1 - p2
            w1 = 40 + (var_i % 4) * 10
            w2 = 12 + (k % 3) * 4
            w3 = -8
            ev = p1 * w1 + p2 * w2 + p3 * w3
            ans_s = fmt_frac(ev)
            dists = distinct_frac_distractors(ev.p, ev.q)
            ch, cha = place_choices(ans_s, ans_s, dists, t_idx)
            cert = f'EXPECTED = sp.Rational({ev.p}, {ev.q})'
            conds = [
                f'discrete contract yields +\\${w1} with probability {p1}, +\\${w2} with probability {p2}, and -\\${-w3} with remaining probability {p3}',
                f'audit outcomes pay +\\${w1} ({p1} chance), +\\${w2} ({p2} chance), or -\\${-w3} ({p3} chance)',
                f'a random payoff awards +\\${w1} (prob {p1}), +\\${w2} (prob {p2}), or penalizes \\${-w3} (prob {p3})',
                f'three mutually exclusive outcomes return +\\${w1} (p={p1}), +\\${w2} (p={p2}), and -\\${-w3} (p={p3})',
            ]
            asks = [
                f'expected net payoff in dollars',
                f'weighted expected value E[X] of the trial',
                f'long-run average return per trial',
                f'exact expected dollar return',
            ]
            qe = wrap_qr_frame(var_i + sub * 3 + 2, org_en, conds[var_i % 4], asks[(var_i // 2) % 4])
            qa = f'تجربة عائد تعطي +{w1} باحتمال {p1} و+{w2} باحتمال {p2} و-{(-w3)} بالاحتمال المتبقي {p3}. ما القيمة المتوقعة للربح؟'
            se = f'Multiply payouts by weights: \\(E[X] = ({p1})({w1}) + ({p2})({w2}) + ({p3})({w3}) = {ans_s[2:-2]}\\).'
            sa = f'القيمة المتوقعة تساوي مجموع ضرب كل عائد في احتماله، أي {ans_s}.'

        item = make_item(start_idx + k, 'gmat-counting-probability-stats', (sub % 7) + 1, diff, False, qe, qa, ch, cha, t_idx, se, sa,
                         ['Decide immediately whether order matters (Permutation vs Combination).', 'For at-least-one counts or probabilities, try 1 - P(none).', 'Remember shifts do not affect standard deviation; only scaling does.'],
                         ['حدّد أولاً هل الترتيب مهم أم لا.', 'في حالات واحد على الأقل جرّب حساب المتمم.', 'تذكّر أن الإزاحة الثابتة لا تغيّر الانحراف المعياري.'],
                         cert, fig)
        tracker.add(item)
        items.append(item)
    return items
