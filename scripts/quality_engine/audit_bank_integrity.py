#!/usr/bin/env python3
"""
ClipSAT Permanent Bank-Integrity Auditor (CI Gate).

Scans all question banks under bank-data/*.json (Canonical Schema v2) and
fails closed (exit code 1) on any mathematical, pedagogical, LaTeX, Arabic
localization, template-placeholder, or metadata-drift regression across
all 24 audited failure classes.

Usage:
    python3 scripts/quality_engine/audit_bank_integrity.py
    python3 scripts/quality_engine/audit_bank_integrity.py --track algebra
"""
import argparse
import glob
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BANK_DIR = os.path.join(ROOT, "bank-data")

LANGUAGE_TRACKS = {"satrw", "acter", "estlw", "gmatvr", "step", "qudratv", "pgatv"}
BIO_TRACKS = {"apbio", "igcsebio", "asbio", "a2bio", "act2bio", "est2bio", "tahbio"}

RE_HINT_BAD_PH = re.compile(
    r"\{gap\}|\{[a-zA-Z_]+:[+0-9.dfgs]+\}|"
    r"\\\(\{a\}\\\)|\\\(\{d\}\\\)|\\\(\{a1\}\\\)|"
    r"\(\{b\}\)\^\{n-k\}|x\s*=\s*\{p\}|\$\{[A-Za-z_][A-Za-z0-9_.]*\}"
)
RE_JS_TEMPLATE_PH = re.compile(r"\$\{[A-Za-z_][A-Za-z0-9_.]*\}")
RE_SELF_VENN = re.compile(r"Venn comparison of ([^,]+?) and \1,", re.I)
RE_BIO_CAT_ERROR = re.compile(
    r"(?:RNA interference silences (?:Michaelis Constant|Pyrimidines|Character Displacement|Binary Fission Origin|Proton Lumen|Expressivity))|"
    r"(?:selective inhibitor blocks Down Syndrome)|"
    r"(?:conditional knockout of Insight Cognition)|"
    r"(?:Abyssal Chemosynthesis operating inside Coastal Estuary)",
    re.I,
)
RE_BRACKET_SPAN = re.compile(r"\[\[(.*?)\]\]")
RE_CAP_PROMPT = re.compile(r"\b(?:capitaliz\w*|punctuat\w*|title\s+case|quotation|apostrophe)\b", re.I)
RE_SOL_WRONG_LETTER = re.compile(
    r"\b(?:Choice|Option)\s+([A-D])\s+(?:is\s+(?:the\s+)?correct|captures|correctly|supplies|maintains)\b"
)
RE_FIXED_ORDER_CHOICE = re.compile(
    r"Quantity\s+[AB]\s+is\s+greater|القيمة\s+(?:الأولى|الثانية)\s+أكبر|Column\s+[AB]|العمود\s+[أب]|"
    r"All\s+of\s+the\s+above|None\s+of\s+the\s+above|جميع\s+ما\s+سبق|لا\s+شيء\s+مما\s+سبق",
    re.I,
)
RE_NON_PHOTO_ORG = re.compile(
    r"\b(?:Saccharomyces\s+cerevisiae|Mus\s+musculus|yeast|mouse|mice|rat|mammal|mammals|fungi|fungus|Drosophila\s+melanogaster|Escherichia\s+coli)\b",
    re.I,
)

RE_MATH_SPLIT = re.compile(r"(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])")
RE_MATH_FIND = re.compile(r"\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]")

RE_CHECKMARK = re.compile(r"[✓✔✅]")
RE_SELF_REF = re.compile(r"\bboth\s*\(?[a-d]\)?\s+and\s*\(?[a-d]\)?\b", re.I)

RE_TRIPLE_BRACE = re.compile(r"\{\{\{[^}]+\}\}\}")
RE_DOUBLE_BRACE_VAR = re.compile(r"\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\}\}")
RE_PLAIN_PLACEHOLDER = re.compile(
    r"(?<!\\)(?<![A-Za-z0-9_^}])"
    r"\{(a1|n1|n2|k1|k2|r1|r2|val|ans|num|den|expr|var|slope|intercept|root1|root2|v\+\d+|2\*\*v)\}"
    r"(?!\s*\})"
)
RE_BOLD_CHOICE = re.compile(r"\*\*[^*]+\*\*|<strong\b[^>]*>.*?</strong>|<b\b[^>]*>.*?</b>", re.I | re.S)
RE_MASSLESS_PULLEY = re.compile(r"solid-disk pulley of mass \\\(\s*M\s*=\s*0", re.I)
RE_PHYS_PENDULUM = re.compile(r"physical pendulum\s*\(\\\(\s*m\s*=\s*(\d+(?:\.\d+)?).*?I\s*=\s*(\d+(?:\.\d+)?).*?d\s*=\s*(\d+(?:\.\d+)?)", re.I)
RE_X2_GT_K = re.compile(r"x\^2\s*>\s*(\d+(?:\.\d+)?)", re.I)
RE_AUTHORING_DRAFT_LEAK = re.compile(r"Li2CO3\?\s*no|\bWait:\s+|لا،\s*انتظر:", re.I)
RE_CIRCLE_X_TWICE = re.compile(
    r"\(\s*x\s*[+-]\s*\d+\s*\)\s*\^2\s*\+\s*\(\s*x\s*[+-]\s*\d+\s*\)\s*\^2"
)
RE_COMPLEX_EQ_PARTS = re.compile(
    r"\(\s*x\s*([+-])\s*(\d+)\s*\)\s*\+\s*\(\s*y\s*([+-])\s*(\d+)\s*\)\s*i\s*=\s*(-?\d+)\s*([+-])\s*(\d+)\s*i"
)
RE_SIN_P6_WRONG = re.compile(r"\\sin\(\s*2\\pi\s*\\cdot\s*1\s*/\s*6\s*\)\s*=\s*1")
RE_LN_AB_PLACEHOLDER = re.compile(r"\\ln\{[ab]\}|\\dfrac\{\{[ab]\}\}\{\{[ab]\}\}")

RE_FRACD = re.compile(r"\\[dt]?fracd\{")
RE_TAB_EXT = re.compile(r"\text\{".replace("\\t", "\t"))  # literal ASCII tab + ext{
RE_BARE_PMATRIX = re.compile(r"\\begin\{pmatrix\}")
RE_UNESCAPED_PAREN_TEXT = re.compile(r"\(\\text\{[^()]*\}|\(E\^\\?circ_\{?\\text\{cell\}|\([KQ]_\{?\\text\{(?:sp|p|a|b|w)\}")

RE_LLM_LEAK = re.compile(
    r"(?:\bwait\s*[,:]\s*(?:test|let\b|x\s*=|check|no\b)|"
    r"\blet\s+me\s+(?:recompute|recalculate|use\s+different|verify\s+this|fix\s+this|re-?evaluate)|"
    r"\bactually\s+needs\s+careful|"
    r"\(same\s+as\s+first\)|"
    r"—\s*same\b|"
    r"\bthis\s+needs\s+correction|"
    r"\bnot\s+in\s+options\b|"
    r"\bnone\s+of\s+the\s+choices\s+match\b|"
    r"\?\s*Better:\s*|"
    r"\bScratch\s+that\b|"
    r"\bNever\s+mind\b)",
    re.I,
)

RE_COS_OPP_HYP = re.compile(
    r"\\cos[^=]*=\s*(?:\\frac\{(?:opp|opposite)\}\{(?:hyp|hypotenuse)\}|"
    r"(?:opp|opposite)\s*/\s*(?:hyp|hypotenuse))",
    re.I,
)
RE_SHIFT_PLUS_RIGHT = re.compile(
    r"f\s*\(\s*x\s*\+\s*\d+\s*\)[^.\n]{0,60}\b(?:shift(?:ed|s)?|mov(?:ed|es?)|translat(?:ed|es?))\b[^.\n]{0,30}\bright\b|"
    r"\bshift(?:ed|s)?\b[^.\n]{0,25}\bright\b[^.\n]{0,25}f\s*\(\s*x\s*\+\s*\d+\s*\)",
    re.I,
)
RE_SHIFT_MINUS_LEFT = re.compile(
    r"f\s*\(\s*x\s*-\s*\d+\s*\)[^.\n]{0,60}\b(?:shift(?:ed|s)?|mov(?:ed|es?)|translat(?:ed|es?))\b[^.\n]{0,30}\bleft\b|"
    r"\bshift(?:ed|s)?\b[^.\n]{0,25}\bleft\b[^.\n]{0,25}f\s*\(\s*x\s*-\s*\d+\s*\)",
    re.I,
)
RE_SIN_COS_SUM = re.compile(
    r"\\sin\s*\(?[a-zA-Z\\theta]+\)?\s*\+\s*\\cos\s*\(?[a-zA-Z\\theta]+\)?\s*=\s*"
    r"(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+(?:\.\d+)?))"
)
RE_DRAIN = re.compile(r"\b(?:drain(?:ing|s|ed)?|leak(?:ing|s|ed)?|empt(?:ying|ies))\b", re.I)

RE_QC_PLACEHOLDER = re.compile(r"القيمة المعطاة في العمود|Value given in Column", re.I)

RE_AR_RIGHT_QAIM = re.compile(r"قائم(?:ة|اً)?")
RE_SHIFT_RIGHT_EN = re.compile(
    r"\b(?:to\s+the\s+right|units?\s+right|shift(?:ed|s)?\s+right|moves?\s+right|"
    r"right\s+by\s+\d+|right\s+tail|right-skewed|skewed\s+right|from\s+the\s+right)\b",
    re.I,
)
RE_RIGHT_ANGLE_EN = re.compile(
    r"\b(?:right\s+triangle|right-triangle|right\s+angle|right-angled|"
    r"right\s+circular|right\s+prism|right\s+cylinder|right\s+cone|right\s+pyramid|"
    r"perpendicular|90\^?\{?\\circ\}?)\b",
    re.I,
)
RE_AR_WATCH = re.compile(r"انتبه")
RE_EN_WATCH = re.compile(r"\bwatch(?:es)?\b", re.I)

RE_TR = re.compile(r"<tr[^>]*>([\s\S]*?)</tr>", re.I)
RE_TD = re.compile(r"<t[dh][^>]*>([\s\S]*?)</t[dh]>", re.I)


def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s).strip()


def prose_outside_math(s):
    if not isinstance(s, str) or not s:
        return ""
    parts = RE_MATH_SPLIT.split(s)
    return " ".join(parts[i] for i in range(0, len(parts), 2))


def check_html_table_dup_x(html):
    if "<table" not in html.lower():
        return None
    rows = [[strip_tags(c) for c in RE_TD.findall(m.group(1))] for m in RE_TR.finditer(html)]
    rows = [r for r in rows if r]
    if len(rows) < 2:
        return None
    seen = {}
    for r in rows[1:]:
        if len(r) >= 2 and r[0] and r[0] != "—":
            if r[0] in seen and seen[r[0]] != r[1]:
                return f"vertical duplicate key {r[0]!r}: {seen[r[0]]!r} vs {r[1]!r}"
            seen[r[0]] = r[1]
    if len(rows[0]) >= 3 and len(rows[1]) >= 3:
        seen = {}
        for x, y in zip(rows[0][1:], rows[1][1:]):
            if x and x != "—":
                if x in seen and seen[x] != y:
                    return f"horizontal duplicate key {x!r}: {seen[x]!r} vs {y!r}"
                seen[x] = y
    return None


def norm_root_set(s):
    t = s.strip()
    t = re.sub(r"^\\\(|\\\)$", "", t).strip()
    t = re.sub(r"^\\\{|\\\}$", "", t).strip()
    if "," in t and "(" not in t and "[" not in t:
        parts = [p.strip().replace(" ", "") for p in t.split(",")]
        if len(parts) == 2 and parts[0] != parts[1] and all(len(p) <= 15 for p in parts):
            return tuple(sorted(parts))
    return None


def domain_matches_archetype(domain, ea):
    if not domain or not ea:
        return False
    d_low = domain.lower().replace("&amp;", "&")
    e_low = ea.lower().replace("&amp;", "&")
    if d_low in e_low:
        return True
    d_words = [
        w for w in re.findall(r"[a-z0-9]+", d_low)
        if len(w) >= 3 and w not in ("and", "the", "for", "with", "unit")
    ]
    if not d_words:
        return d_low[:6] in e_low
    return d_words[0] in e_low


def audit_bank(path):
    tr = os.path.basename(path).replace(".json", "")
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    pool = data.get("pool", [])
    errors = []

    for q in pool:
        qid = q.get("id", "?")
        en = q.get("text") or ""
        ar = q.get("text_ar") or ""
        sol = q.get("sol") or ""
        sol_ar = q.get("sol_ar") or ""
        choices = q.get("choices") or []
        choices_ar = q.get("choices_ar") or []
        answer = q.get("answer")

        all_strings = [en, ar, sol, sol_ar] + [str(c) for c in choices] + [str(c) for c in choices_ar]
        blob = "\n".join(all_strings)
        prose_blob = "\n".join(prose_outside_math(s) for s in all_strings)

        # 1. Checkmark giveaways in choices / choices_ar
        for c in list(choices) + list(choices_ar):
            if RE_CHECKMARK.search(str(c)):
                errors.append((tr, qid, "checkmark_giveaway", str(c)[:80]))
                break

        # 2. Self-referential "Both X and Y" choices
        for c in choices:
            if RE_SELF_REF.search(str(c)):
                errors.append((tr, qid, "self_ref_both", str(c)[:80]))
                break

        # 3. Unfilled template placeholders
        for pat_name, pat in (
            ("triple_brace", RE_TRIPLE_BRACE),
            ("double_brace_var", RE_DOUBLE_BRACE_VAR),
            ("plain_placeholder", RE_PLAIN_PLACEHOLDER),
            ("ln_ab_placeholder", RE_LN_AB_PLACEHOLDER),
        ):
            m = pat.search(blob)
            if m:
                errors.append((tr, qid, f"placeholder:{pat_name}", m.group(0)))
                break

        # 4. Broken LaTeX / unescaped raw LaTeX outside math delimiters
        if RE_FRACD.search(blob):
            errors.append((tr, qid, "broken_latex:fracd", "\\fracd{"))
        if RE_TAB_EXT.search(blob):
            errors.append((tr, qid, "broken_latex:tab_ext", "literal TAB+ext{"))
        if RE_BARE_PMATRIX.search(prose_blob):
            errors.append((tr, qid, "unescaped_latex:pmatrix", "\\begin{pmatrix} outside math"))
        m_pt = RE_UNESCAPED_PAREN_TEXT.search(prose_blob)
        if m_pt:
            errors.append((tr, qid, "unescaped_latex:paren_text", m_pt.group(0)))

        # 5. LLM monologue leaks
        if tr not in LANGUAGE_TRACKS:
            for fld_name, txt in (("text", en), ("sol", sol), ("text_ar", ar), ("sol_ar", sol_ar)):
                m = RE_LLM_LEAK.search(str(txt))
                if m:
                    errors.append((tr, qid, f"llm_leak:{fld_name}", m.group(0)))
                    break
            for c in choices:
                m = RE_LLM_LEAK.search(str(c))
                if m:
                    errors.append((tr, qid, "llm_leak:choice", m.group(0)))
                    break

        # 6. Core math formula & physical-sign regressions
        if RE_COS_OPP_HYP.search(blob):
            errors.append((tr, qid, "cos_opp_hyp", "cosine defined as opp/hyp"))
        if RE_SHIFT_PLUS_RIGHT.search(en + "\n" + sol) or RE_SHIFT_MINUS_LEFT.search(en + "\n" + sol):
            errors.append((tr, qid, "shift_wrong_dir", en[:90]))
        for m in RE_SIN_COS_SUM.finditer(en):
            val = int(m.group(1)) / int(m.group(2)) if m.group(1) and m.group(2) else float(m.group(3))
            if val > 1.4143:
                errors.append((tr, qid, "sin_cos_gt_sqrt2", m.group(0)))
        if RE_DRAIN.search(en) and re.search(
            r"(?:dh/dt|\\frac\{dh\}\{dt\}|\\dfrac\{dh\}\{dt\}|\brate\s+of\s+change\s+of\s+(?:the\s+)?(?:height|depth|water\s+level)\b)",
            en,
            re.I,
        ):
            if isinstance(answer, int) and 0 <= answer < len(choices):
                ch = str(choices[answer])
                if (
                    re.search(r"^\s*\\\(\s*(?!-)\d", ch)
                    and "decreas" not in en.lower()
                    and "falling" not in en.lower()
                    and "dropping" not in en.lower()
                    and "how fast is the" not in en.lower()
                    and "what is the constant" not in en.lower()
                    and "as \\( -c" not in en.lower()
                    and "as \\(-c" not in en.lower()
                ):
                    errors.append((tr, qid, "drain_positive_dhdt", ch))

        # 7. QC placeholder or numeric stem paired with QC verdict choices
        if q.get("qc_col_a") and RE_QC_PLACEHOLDER.search(str(q.get("qc_col_a"))):
            errors.append((tr, qid, "qc_placeholder", str(q.get("qc_col_a"))[:60]))
        if choices and any("Quantity A is greater" in str(c) for c in choices):
            if (
                not q.get("qc_col_a")
                and "Column A" not in en
                and "Quantity A" not in en
                and "Compare" not in en
                and "Col A" not in en
                and "العمود" not in en
                and "قارن" not in en
            ):
                errors.append((tr, qid, "qc_mismatch_stem", en[:90]))

        # 8. Duplicate unordered root-set choices in math tracks
        if tr not in LANGUAGE_TRACKS and len(choices) >= 2:
            seen_rs = {}
            for i, c in enumerate(choices):
                rs = norm_root_set(str(c))
                if rs:
                    if rs in seen_rs:
                        errors.append((tr, qid, "dup_root_set", f"{choices[seen_rs[rs]]} vs {c}"))
                        break
                    seen_rs[rs] = i

        # 9. Conflicting duplicate x-values in HTML tables
        dup_x = check_html_table_dup_x(en)
        if dup_x:
            errors.append((tr, qid, "dup_x_table", dup_x))

        # 10. Broken Arabic localizations
        if RE_SHIFT_RIGHT_EN.search(en) and not RE_RIGHT_ANGLE_EN.search(en) and RE_AR_RIGHT_QAIM.search(ar):
            errors.append((tr, qid, "ar_right_qaim", ar[:80]))
        if RE_EN_WATCH.search(en) and RE_AR_WATCH.search(ar):
            errors.append((tr, qid, "ar_watch_mistranslated", ar[:80]))
        if "بتطبيق خطوات الحل الجبري (" in sol_ar:
            errors.append((tr, qid, "ar_english_wrapper_sol", sol_ar[:80]))
        if (
            "احسب القيمة المطلوبة وفق العلاقة" in ar
            and len(RE_MATH_FIND.findall(en)) >= 1
            and len(RE_MATH_FIND.findall(ar)) == 0
        ):
            errors.append((tr, qid, "ar_stub_omits_math", ar[:80]))

        # 11. Metadata integrity (exam_archetype & educational_aim)
        dom = (q.get("domain") or "").strip()
        ea = q.get("exam_archetype") or ""
        aim = q.get("educational_aim") or ""
        if "&amp;" in ea or "&amp;" in aim:
            errors.append((tr, qid, "meta_double_escaped_amp", (ea or aim)[:80]))
        if "apply applying" in aim:
            errors.append((tr, qid, "meta_stutter_typo", aim[:80]))
        if dom and ea and not domain_matches_archetype(dom, ea):
            errors.append((tr, qid, "meta_archetype_domain_mismatch", f"domain={dom!r} vs ea={ea!r}"))

        # 12. Unfilled template placeholders in hints / hints_ar
        for h in list(q.get("hints") or []) + list(q.get("hints_ar") or []):
            if isinstance(h, str) and RE_HINT_BAD_PH.search(h):
                errors.append((tr, qid, "hint_placeholder", h[:80]))
                break

        # 13. Dot-plot figure.data subset truncation vs stem dataset
        fig = q.get("figure")
        if isinstance(fig, dict) and str(fig.get("type") or "").lower() in ("dot_plot", "dotplot"):
            m_ds = re.search(
                r"(?:data\s*set|data\s*values?|values?)\s*:\s*(?:\\\(([^\\]+)\\\)|(-?\d+(?:\.\d+)?(?:\s*,\s*-?\d+(?:\.\d+)?){3,}))",
                en,
                re.I,
            )
            if m_ds:
                raw_ds = m_ds.group(1) or m_ds.group(2)
                stem_nums = [
                    int(t.strip()) if "." not in t else float(t.strip())
                    for t in raw_ds.split(",")
                    if re.fullmatch(r"-?\d+(?:\.\d+)?", t.strip())
                ]
                fig_data = fig.get("data")
                if len(stem_nums) >= 4 and isinstance(fig_data, list) and sorted(stem_nums) != sorted(fig_data):
                    errors.append((tr, qid, "dotplot_data_mismatch", f"stem={len(stem_nums)} vs fig={len(fig_data)}"))

        # 14. AP BC logistic figure title leaking carrying capacity M= / L=
        if tr == "apbc" and isinstance(fig, dict):
            ftitle = str(fig.get("title") or "")
            if "logistic" in ftitle.lower() and re.search(r"\b[ML]\s*=\s*\d+", ftitle):
                errors.append((tr, qid, "apbc_logistic_title_leak", ftitle[:80]))

        # 15. Wrong choice-letter citation in sol contradicting keyed answer
        if q.get("type") == "mcq" and isinstance(answer, int) and 0 <= answer < 4:
            m_wl = RE_SOL_WRONG_LETTER.search(sol)
            if m_wl and m_wl.group(1).upper() != "ABCD"[answer]:
                errors.append((tr, qid, "sol_wrong_choice_letter", f"sol cites {m_wl.group(1)} != {'ABCD'[answer]}"))

        # 16. Biology non-photosynthetic organism assigned photosynthesis / chloroplasts
        if tr in BIO_TRACKS:
            low_en = en.lower()
            if ("photosynth" in low_en or "chloroplast" in low_en or "calvin cycle" in low_en) and RE_NON_PHOTO_ORG.search(en):
                errors.append((tr, qid, "bio_photosynth_wrong_organism", en[:90]))

        # 18. Bold-only-on-correct-choice visual giveaway
        if q.get("type") == "mcq" and isinstance(choices, list) and isinstance(answer, int) and 0 <= answer < len(choices):
            hb = [bool(RE_BOLD_CHOICE.search(str(c))) for c in choices]
            if hb[answer] and sum(hb) == 1:
                errors.append((tr, qid, "bold_only_on_key", str(choices[answer])[:80]))
            elif isinstance(choices_ar, list) and len(choices_ar) == len(choices):
                hbar = [bool(RE_BOLD_CHOICE.search(str(c))) for c in choices_ar]
                if hbar[answer] and sum(hbar) == 1:
                    errors.append((tr, qid, "bold_only_on_key_ar", str(choices_ar[answer])[:80]))

        # 19. Impossible physics parameters (M = 0 massive pulley or physical pendulum I < m d^2)
        if RE_MASSLESS_PULLEY.search(en):
            errors.append((tr, qid, "impossible_physics:massless_pulley", en[:90]))
        m_pp = RE_PHYS_PENDULUM.search(en)
        if m_pp:
            mv, iv, dv = float(m_pp.group(1)), float(m_pp.group(2)), float(m_pp.group(3))
            if iv <= mv * (dv ** 2):
                errors.append((tr, qid, "impossible_physics:pendulum_I_le_md2", f"m={mv}, I={iv}, d={dv}"))

        # 20. x^2 vs x under x^2 > k (k >= 1) erroneously keyed as "cannot be determined"
        if (
            isinstance(choices, list)
            and isinstance(answer, int)
            and 0 <= answer < len(choices)
            and "cannot be determined" in str(choices[answer]).lower()
        ):
            ca = str(q.get("qc_col_a") or "")
            cb = str(q.get("qc_col_b") or "")
            if "x^2" in ca and re.search(r"(?<![a-zA-Z0-9^])x(?![a-zA-Z0-9^])", cb):
                mk = RE_X2_GT_K.search(ca + " " + en)
                if mk and float(mk.group(1)) >= 1.0:
                    errors.append((tr, qid, "qc_x2_vs_x_always_gt", f"x^2 > {mk.group(1)} keyed cannot determine"))

        # 21. Authoring draft leaks (e.g. "Li2CO3? no", "Wait: ", "لا، انتظر:")
        for fld_name, txt in (
            ("text", en),
            ("text_ar", ar),
            ("sol", sol),
            ("sol_ar", sol_ar),
        ):
            m_dl = RE_AUTHORING_DRAFT_LEAK.search(str(txt))
            if m_dl:
                errors.append((tr, qid, f"authoring_draft_leak:{fld_name}", m_dl.group(0)))
                break
        else:
            for c in list(choices) + list(choices_ar):
                m_dl = RE_AUTHORING_DRAFT_LEAK.search(str(c))
                if m_dl:
                    errors.append((tr, qid, "authoring_draft_leak:choice", m_dl.group(0)))
                    break

        # 22. Circle equation writing x twice instead of y: (x ± h)^2 + (x ± k)^2
        m_cx = RE_CIRCLE_X_TWICE.search(en)
        if m_cx:
            errors.append((tr, qid, "circle_x_twice", m_cx.group(0)))

        # 23. Complex equate-parts sign verification: (x ± a) + (y ± b)i = c ± di -> x + y
        m_ce = RE_COMPLEX_EQ_PARTS.search(en)
        if m_ce and "x + y" in en and isinstance(choices, list) and isinstance(answer, int) and 0 <= answer < len(choices):
            sx, av, sy, bv, cv, si, dv = m_ce.groups()
            a_int = int(av) * (1 if sx == "+" else -1)
            b_int = int(bv) * (1 if sy == "+" else -1)
            c_int = int(cv)
            d_int = int(dv) * (1 if si == "+" else -1)
            true_sum = (c_int - a_int) + (d_int - b_int)
            m_num = re.search(r"-?\d+", str(choices[answer]))
            if m_num and int(m_num.group(0)) != true_sum:
                errors.append((tr, qid, "complex_equate_parts_sign", f"key={m_num.group(0)} != true={true_sum}"))

        # 24. Sinusoid P=6 claiming sin(2π·1/6) = 1
        if RE_SIN_P6_WRONG.search(sol):
            errors.append((tr, qid, "sinusoid_p6_sin_pi3_eq_1", "sol claims sin(2pi*1/6)=1"))

        # 25. Uninterpolated JS template placeholders ${var} anywhere in text/choices/hints/sol
        m_js = RE_JS_TEMPLATE_PH.search(blob + "\n" + "\n".join(str(h) for h in list(q.get("hints") or []) + list(q.get("hints_ar") or [])))
        if m_js:
            errors.append((tr, qid, "placeholder:js_template", m_js.group(0)))

        # 26. Case-insensitive duplicate choices (excluding explicit capitalization/punctuation test items)
        if len(choices) >= 2 and not (tr in LANGUAGE_TRACKS and RE_CAP_PROMPT.search(en)):
            norm_ch = [re.sub(r"\s+", " ", str(c).strip()).lower() for c in choices]
            if len(set(norm_ch)) < len(norm_ch):
                errors.append((tr, qid, "dup_choice_ci", str(choices)[:90]))

        # 27. Bracketed [[span]] identical to a non-'NO CHANGE' choice when 'NO CHANGE' is present
        if "NO CHANGE" in choices:
            m_bs = RE_BRACKET_SPAN.search(en)
            if m_bs:
                span_txt = m_bs.group(1).strip()
                if any(str(c).strip() == span_txt for c in choices if c != "NO CHANGE"):
                    errors.append((tr, qid, "no_change_dup_span", span_txt[:70]))

        # 28. Self-comparing Venn stems & biological category-error templates
        if RE_SELF_VENN.search(en):
            errors.append((tr, qid, "self_comparing_venn", en[:80]))
        if tr in BIO_TRACKS and RE_BIO_CAT_ERROR.search(en):
            errors.append((tr, qid, "bio_category_error_stem", en[:90]))

        # 29. Batch 45-47 physics/chemistry factual regression guards
        if qid == "est2phys-1270" and "1.3 MeV" in blob:
            errors.append((tr, qid, "neutron_mass_excess_wrong", "1.3 MeV instead of 0.78 MeV"))
        if qid == "est2chem-1210" and "2-methylhexane" in en.lower():
            errors.append((tr, qid, "achiral_2methylhexane", "2-methylhexane is achiral"))
        if qid == "est2chem-0831" and "butanoic acid" in en.lower() and "10^{-7}" in en:
            errors.append((tr, qid, "butanoic_false_ka", "butanoic acid Ka != 1e-7"))

    # 17. Bank-level deterministic non-QC MCQ answer-position cycle / long same-key block check
    elig_ans = [
        q["answer"]
        for q in pool
        if q.get("type") == "mcq"
        and isinstance(q.get("choices"), list)
        and len(q["choices"]) == 4
        and isinstance(q.get("answer"), int)
        and 0 <= q["answer"] < 4
        and not any(RE_FIXED_ORDER_CHOICE.search(str(c)) for c in q["choices"])
    ]
    if len(elig_ans) >= 20:
        max_same = cur_same = 1
        max_cyc = cur_cyc = 1
        for i in range(1, len(elig_ans)):
            if elig_ans[i] == elig_ans[i - 1]:
                cur_same += 1
                if cur_same > max_same:
                    max_same = cur_same
            else:
                cur_same = 1
            if elig_ans[i] == (elig_ans[i - 1] + 1) % 4:
                cur_cyc += 1
                if cur_cyc > max_cyc:
                    max_cyc = cur_cyc
            else:
                cur_cyc = 1
        if max_cyc >= 16:
            errors.append((tr, f"{tr}-bank", "mcq_answer_0123_cycle", f"max_0123_run={max_cyc}"))
        if max_same >= 12:
            errors.append((tr, f"{tr}-bank", "mcq_answer_same_block", f"max_same_run={max_same}"))

    return len(pool), errors


def main():
    parser = argparse.ArgumentParser(description="ClipSAT Bank-Integrity CI Auditor")
    parser.add_argument("--track", help="Optional single track slug to audit")
    parser.add_argument("--max-print", type=int, default=40, help="Max errors to display")
    args = parser.parse_args()

    if args.track:
        paths = [os.path.join(BANK_DIR, f"{args.track}.json")]
        if not os.path.exists(paths[0]):
            print(f"❌ Bank file not found: {paths[0]}", file=sys.stderr)
            return 1
    else:
        paths = sorted(glob.glob(os.path.join(BANK_DIR, "*.json")))

    total_items = 0
    all_errors = []
    by_kind = Counter()
    global_stems = {}

    for p in paths:
        n, errs = audit_bank(p)
        total_items += n
        for e in errs:
            all_errors.append(e)
            by_kind[e[2]] += 1
        if not args.track:
            tr = os.path.basename(p).replace(".json", "")
            with open(p, encoding="utf-8") as bf:
                bpool = json.load(bf).get("pool", [])
            for q in bpool:
                st = re.sub(r"\s+", " ", (q.get("text") or "").strip())
                if len(st) > 25:
                    if st in global_stems:
                        e = (tr, q.get("id", "?"), "cross_bank_exact_dup_stem", f"dup of {global_stems[st]}: {st[:60]}")
                        all_errors.append(e)
                        by_kind[e[2]] += 1
                    else:
                        global_stems[st] = f"{tr}:{q.get('id', '?')}"

    if all_errors:
        print(f"❌ Bank-Integrity Audit FAILED: {len(all_errors)} issue(s) across {len(paths)} bank(s) ({total_items:,} items):")
        for k, v in by_kind.most_common():
            print(f"   - {k}: {v}")
        print("\nSample findings:")
        for tr, qid, kind, detail in all_errors[: args.max_print]:
            print(f"  [{tr}] {qid} ({kind}): {detail}")
        return 1

    print(f"✅ Bank-Integrity Audit PASSED: 0 issues across {len(paths)} bank(s) ({total_items:,} items, 29 integrity classes checked).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
