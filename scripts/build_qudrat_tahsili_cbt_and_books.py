#!/usr/bin/env python3
"""
scripts/build_qudrat_tahsili_cbt_and_books.py
Complete Extractor, OMML-to-LaTeX Converter, AST Arabic Translator,
Scale-Accurate Diagram Optimizer, and Virtualized CBT Shard Builder
for all 12 ClipSAT Qudrat, Tahsili & Digital SAT books.

Must be run with `/usr/bin/python3` (has PIL + numpy).
"""

from __future__ import annotations
import base64
import io
import json
import math
import os
import re
import shutil
import sys
import time
import zipfile
import xml.etree.ElementTree as ET
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_DIR = (
    "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/"
    "My Drive/Qudrat GAT ClipSAT"
)

sys.path.insert(0, os.path.join(ROOT_DIR, "scripts", "quality_engine"))
import qudrat_tahsili_ar_dict as qtar  # noqa: E402

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
M_NS = "http://schemas.openxmlformats.org/officeDocument/2006/math"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"

SHARD_SIZE = 50

QUDRAT_BOOKS = [
    {
        "packId": "q1",
        "track": "qudrat",
        "docx": "Qudrat_1_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_1_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_1_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_1_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 1 — Complete Foundations & Practice (20 Chapters)",
        "title_ar": "كتاب القدرات 1 — التأسيس الشامل والقوانين (20 فصلاً)",
        "subtitle": "Worked rules, worked examples, Try It Yourself, practice sets, and timed chapter tests",
        "subtitle_ar": "القوانين المشروحة والأمثلة المحلولة وتدريبات جرّب بنفسك والاختبارات الموقّتة",
        "kind": "course",
    },
    {
        "packId": "q2",
        "track": "qudrat",
        "docx": "Qudrat_2_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_2_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_2_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_2_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 2 — Ten Timed Model Tests (575 Questions)",
        "title_ar": "كتاب القدرات 2 — 10 نماذج اختبارات تجريبية موقّتة (575 سؤالاً)",
        "subtitle": "Full-length mixed quantitative model tests 1–10 with complete worked solutions",
        "subtitle_ar": "نماذج اختبارات كمية شاملة من 1 إلى 10 مع الحلول التفصيلية",
        "kind": "tests",
    },
    {
        "packId": "q3",
        "track": "qudrat",
        "docx": "Qudrat_3_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_3_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_3_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_3_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 3 — Charts, Graphs & Data Interpretation (155 Displays)",
        "title_ar": "كتاب القدرات 3 — الرسوم البيانية وتحليل البيانات (155 رسماً)",
        "subtitle": "Bar, grouped/stacked bar, line, pie charts, tables, pictographs & Venn diagrams",
        "subtitle_ar": "الأعمدة والخطوط والقطاعات الدائرية والجداول ومخططات فن مع الحلول",
        "kind": "charts",
    },
    {
        "packId": "q4",
        "track": "qudrat",
        "docx": "Qudrat_4_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_4_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_4_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_4_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 4 — Extended Complete Edition (22 Chapters)",
        "title_ar": "كتاب القدرات 4 — الموسوعة الشاملة وتأسيس ما قبل التأسيس (22 فصلاً)",
        "subtitle": "Pre-foundation skills, new-style computer bank questions, rules & timed tests",
        "subtitle_ar": "مهارات ما قبل التأسيس وأفكار المحوسب الجديدة والقوانين والاختبارات",
        "kind": "course",
    },
    {
        "packId": "q5",
        "track": "qudrat",
        "docx": "Qudrat_5_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_5_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_5_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_5_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 5 — Golden CBT Model Tests 1–10 (604 Questions)",
        "title_ar": "كتاب القدرات 5 — النماذج الذهبية لاختبارات المحوسب 1–10 (604 أسئلة)",
        "subtitle": "Model tests 1–10 modelled on newest computer-based Qiyas releases",
        "subtitle_ar": "نماذج محاكية لأحدث إصدارات قياس المحوسبة مع الحلول الكاملة",
        "kind": "tests",
    },
    {
        "packId": "q6",
        "track": "qudrat",
        "docx": "Qudrat_6_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_6_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_6_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_6_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 6 — Comprehensive Bank & Tajmeeat (21 Chapters)",
        "title_ar": "كتاب القدرات 6 — بنك التجميعات الشاملة والقوانين (21 فصلاً)",
        "subtitle": "2,572 questions across KG1 warm-ups, comprehensive collections & full rules",
        "subtitle_ar": "2,572 سؤالاً تغطي التأسيس والتجميعات الشاملة لجميع المحاور",
        "kind": "course",
    },
    {
        "packId": "q7",
        "track": "qudrat",
        "docx": "Qudrat_7_GAT_ClipSAT.docx",
        "docx_ar": "Qudrat_7_GAT_AR_ClipSAT.docx",
        "pdf": "Qudrat_7_GAT_ClipSAT.pdf",
        "pdf_ar": "Qudrat_7_GAT_AR_ClipSAT.pdf",
        "title": "Qudrat Book 7 — New Computer-Based Bank Model Tests 1–10",
        "title_ar": "كتاب القدرات 7 — بنك المحوسب الجديد: 10 نماذج اختبارات",
        "subtitle": "476 newest computer-based bank questions with step-by-step worked solutions",
        "subtitle_ar": "476 سؤالاً من أحدث بنوك المحوسب في 10 اختبارات موقّتة مع الحلول",
        "kind": "tests",
    },
]

TAHSILI_BOOKS = [
    {
        "packId": "p1",
        "track": "tahsili",
        "docx": "Tahsili_Math_Part1_ClipSAT.docx",
        "docx_ar": "Tahsili_Math_Part1_AR_ClipSAT.docx",
        "pdf": "Tahsili_Math_Part1_ClipSAT.pdf",
        "pdf_ar": "Tahsili_Math_Part1_AR_ClipSAT.pdf",
        "title": "Tahsili Part 1 — Geometry & Algebra (14 Chapters · 1,427 Qs)",
        "title_ar": "كتاب التحصيلي الجزء 1 — الهندسة والجبر (14 فصلاً · 1,427 سؤالاً)",
        "subtitle": "Reasoning & Proof, Parallel Lines, Triangles, Quadrilaterals, Circles, Matrices, Polynomials",
        "subtitle_ar": "المنطق والبرهان، التوازي، المثلثات، الرباعيات، الدوائر، المصفوفات، وكثيرات الحدود",
        "kind": "course",
    },
    {
        "packId": "p2",
        "track": "tahsili",
        "docx": "Tahsili_Math_Part2_ClipSAT.docx",
        "docx_ar": "Tahsili_Math_Part2_AR_ClipSAT.docx",
        "pdf": "Tahsili_Math_Part2_ClipSAT.pdf",
        "pdf_ar": "Tahsili_Math_Part2_AR_ClipSAT.pdf",
        "title": "Tahsili Part 2 — Advanced Algebra, Trig, Conics & Calculus (12 Chapters · 1,322 Qs)",
        "title_ar": "كتاب التحصيلي الجزء 2 — الجبر المتقدم والمثلثات والقطوع والتفاضل والتكامل (1,322 سؤالاً)",
        "subtitle": "Exp/Log, Rationals, Sequences, Probability, Normal Dist, Trig, Conics, Vectors, Polar, Calculus",
        "subtitle_ar": "الأسية واللوغاريتمية، النسبية، المتتابعات، الاحتمالات، المثلثات، القطوع، المتجهات، والتفاضل والتكامل",
        "kind": "course",
    },
    {
        "packId": "p3",
        "track": "tahsili",
        "docx": "Tahsili_Math_Part3_ClipSAT.docx",
        "docx_ar": "Tahsili_Math_Part3_AR_ClipSAT.docx",
        "pdf": "Tahsili_Math_Part3_ClipSAT.pdf",
        "pdf_ar": "Tahsili_Math_Part3_AR_ClipSAT.pdf",
        "title": "Tahsili Part 3 — 16 Full Timed Model Tests (400 Questions)",
        "title_ar": "كتاب التحصيلي الجزء 3 — 16 نموذج اختبار تجريبي موقّت (400 سؤال)",
        "subtitle": "Model tests 1–16 (25 Qs · 25 min each) matching the official SAAT Math blueprint",
        "subtitle_ar": "نماذج اختبارات 1–16 (25 سؤالاً في 25 دقيقة لكل نموذج) مع الحلول التفصيلية",
        "kind": "tests",
    },
    {
        "packId": "p4",
        "track": "tahsili",
        "docx": "Tahsili_Math_Part4_ClipSAT.docx",
        "docx_ar": "Tahsili_Math_Part4_AR_ClipSAT.docx",
        "pdf": "Tahsili_Math_Part4_ClipSAT.pdf",
        "pdf_ar": "Tahsili_Math_Part4_AR_ClipSAT.pdf",
        "title": "Tahsili Part 4 — 10 Additional Timed Model Tests (250 Questions)",
        "title_ar": "كتاب التحصيلي الجزء 4 — 10 نماذج اختبارات إضافية موقّتة (250 سؤالاً)",
        "subtitle": "Model tests 1–10 (25 Qs · 25 min each) with full worked solutions",
        "subtitle_ar": "نماذج اختبارات 1–10 (25 سؤالاً في 25 دقيقة لكل نموذج) مع الحلول التفصيلية",
        "kind": "tests",
    },
]

QC_CHOICES_EN = [
    "Quantity A is greater",
    "Quantity B is greater",
    "The two quantities are equal",
    "The relationship cannot be determined from the information given",
]
QC_CHOICES_AR = [
    "القيمة الأولى أكبر",
    "القيمة الثانية أكبر",
    "القيمتان متساويتان",
    "المعطيات غير كافية لتحديد العلاقة",
]

# ── OMML to KaTeX LaTeX Converter ────────────────────────────────────────────
UNICODE_MATH_MAP = {
    "−": "-",
    "×": r" \times ",
    "÷": r" \div ",
    "⋅": r" \cdot ",
    "•": r" \cdot ",
    "∘": r"^\circ ",
    "°": r"^\circ ",
    "π": r"\pi ",
    "θ": r"\theta ",
    "α": r"\alpha ",
    "β": r"\beta ",
    "γ": r"\gamma ",
    "δ": r"\delta ",
    "Δ": r"\Delta ",
    "σ": r"\sigma ",
    "μ": r"\mu ",
    "λ": r"\lambda ",
    "φ": r"\phi ",
    "ω": r"\omega ",
    "ℓ": r"\ell ",
    "≤": r" \le ",
    "≥": r" \ge ",
    "≠": r" \ne ",
    "≈": r" \approx ",
    "±": r" \pm ",
    "∞": r"\infty ",
    "⇒": r" \Rightarrow ",
    "⇔": r" \Leftrightarrow ",
    "→": r" \to ",
    "↔": r" \leftrightarrow ",
    "∠": r"\angle ",
    "△": r"\triangle ",
    "∥": r" \parallel ",
    "⊥": r" \perp ",
    "≅": r" \cong ",
    "∼": r" \sim ",
    "∣": r" \mid ",
    "∪": r" \cup ",
    "∩": r" \cap ",
    "∧": r" \land ",
    "∨": r" \lor ",
    "∼": r" \sim ",
    "⌊": r"\lfloor ",
    "⌋": r"\rfloor ",
    "⌈": r"\lceil ",
    "⌉": r"\rceil ",
    "⟨": r"\langle ",
    "⟩": r"\rangle ",
    "′": "'",
    "″": "''",
    "…": r"\ldots ",
    "⋯": r"\cdots ",
    "▫": r"\square ",
    "⋆": r"\star ",
    "\u2005": r"\,",
    "\u2009": r"\,",
    "\u2004": r"\,",
    "\u2001": r"\quad ",
    "\u200b": "",
    "\xa0": " ",
}


def _clean_math_text(s: str) -> str:
    out = []
    for ch in s:
        out.append(UNICODE_MATH_MAP.get(ch, ch))
    res = "".join(out)
    # Restore common math functions when written as plain text runs (keep trailing space so \tanx doesn't glue)
    res = re.sub(r"(?<!\\)\b(sin|cos|tan|csc|sec|cot|arcsin|arccos|arctan|log|ln|lim|det)\b", r"\\\1 ", res)
    return res


def omml_to_latex(elem: Optional[ET.Element]) -> str:
    if elem is None:
        return ""
    tag = elem.tag.split("}")[-1]
    if tag in ("oMath", "oMathPara", "e", "num", "den", "sub", "sup", "deg", "lim"):
        return "".join(omml_to_latex(c) for c in elem)
    if tag == "r":
        raw = "".join(c.text for c in elem if c.tag == f"{{{M_NS}}}t" and c.text)
        return _clean_math_text(raw)
    if tag == "f":
        fpr = elem.find(f"{{{M_NS}}}fPr")
        ftype = ""
        if fpr is not None:
            tel = fpr.find(f"{{{M_NS}}}type")
            if tel is not None:
                ftype = tel.attrib.get(f"{{{M_NS}}}val", "")
        n_s = omml_to_latex(elem.find(f"{{{M_NS}}}num")).strip()
        d_s = omml_to_latex(elem.find(f"{{{M_NS}}}den")).strip()
        if ftype == "noBar":
            return f"\\binom{{{n_s}}}{{{d_s}}}"
        return f"\\frac{{{n_s}}}{{{d_s}}}"
    if tag == "sSup":
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        p_s = omml_to_latex(elem.find(f"{{{M_NS}}}sup")).strip()
        if not e_s:
            return f"{{}}^{{{p_s}}}"
        return f"{{{e_s}}}^{{{p_s}}}"
    if tag == "sSub":
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        b_s = omml_to_latex(elem.find(f"{{{M_NS}}}sub")).strip()
        return f"{{{e_s}}}_{{{b_s}}}"
    if tag == "sSubSup":
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        b_s = omml_to_latex(elem.find(f"{{{M_NS}}}sub")).strip()
        p_s = omml_to_latex(elem.find(f"{{{M_NS}}}sup")).strip()
        return f"{{{e_s}}}_{{{b_s}}}^{{{p_s}}}"
    if tag == "rad":
        d_s = omml_to_latex(elem.find(f"{{{M_NS}}}deg")).strip()
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        return f"\\sqrt[{d_s}]{{{e_s}}}" if d_s else f"\\sqrt{{{e_s}}}"
    if tag == "d":
        dpr = elem.find(f"{{{M_NS}}}dPr")
        beg, end, sep = "(", ")", ","
        if dpr is not None:
            bel = dpr.find(f"{{{M_NS}}}begChr")
            eel = dpr.find(f"{{{M_NS}}}endChr")
            sel = dpr.find(f"{{{M_NS}}}sepChr")
            if bel is not None:
                beg = bel.attrib.get(f"{{{M_NS}}}val", "(")
            if eel is not None:
                end = eel.attrib.get(f"{{{M_NS}}}val", ")")
            if sel is not None:
                sep = sel.attrib.get(f"{{{M_NS}}}val", ",")
        es = [omml_to_latex(c).strip() for c in elem.findall(f"{{{M_NS}}}e")]
        inner = _clean_math_text(sep).join(es)
        # Check for piecewise cases: beg == '{' and end == '' with matrix inside
        if beg == "{" and end == "" and "\\begin{pmatrix}" in inner:
            inner_cases = inner.replace("\\begin{pmatrix}", "\\begin{cases}").replace("\\end{pmatrix}", "\\end{cases}")
            return inner_cases
        dmap_l = {"(": r"\left(", "[": r"\left[", "{": r"\left\{", "|": r"\left|", "⟨": r"\left\langle ", "": r"\left."}
        dmap_r = {")": r"\right)", "]": r"\right]", "}": r"\right\}", "|": r"\right|", "⟩": r"\right\rangle ", "": r"\right."}
        lb = dmap_l.get(beg, beg)
        rb = dmap_r.get(end, end)
        # If delimiter wraps a pmatrix with brackets/bars, render matrix directly
        if "\\begin{pmatrix}" in inner and beg in ("[", "|"):
            mtype = "bmatrix" if beg == "[" else "vmatrix"
            return inner.replace("\\begin{pmatrix}", f"\\begin{{{mtype}}}").replace("\\end{pmatrix}", f"\\end{{{mtype}}}")
        if "\\begin{pmatrix}" in inner and beg == "(" and end == ")":
            return inner
        if beg == "" and end == "":
            return inner
        return f"{lb}{inner}{rb}"
    if tag == "bar":
        return f"\\overline{{{omml_to_latex(elem.find(f'{{{M_NS}}}e')).strip()}}}"
    if tag == "acc":
        accpr = elem.find(f"{{{M_NS}}}accPr")
        chr_val = "⃗"
        if accpr is not None:
            cel = accpr.find(f"{{{M_NS}}}chr")
            if cel is not None:
                chr_val = cel.attrib.get(f"{{{M_NS}}}val", "⃗")
        inner = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        if chr_val == "⃡":
            return f"\\overleftrightarrow{{{inner}}}"
        if chr_val == "‾":
            return f"\\overline{{{inner}}}"
        if chr_val == "̂":
            return f"\\hat{{{inner}}}"
        return f"\\vec{{{inner}}}"
    if tag == "m":
        rows = []
        for mr in elem.findall(f"{{{M_NS}}}mr"):
            rows.append(" & ".join(omml_to_latex(e).strip() for e in mr.findall(f"{{{M_NS}}}e")))
        return "\\begin{pmatrix} " + " \\\\ ".join(rows) + " \\end{pmatrix}"
    if tag == "nary":
        npr = elem.find(f"{{{M_NS}}}naryPr")
        chr_val = r"\int"
        if npr is not None:
            cel = npr.find(f"{{{M_NS}}}chr")
            if cel is not None:
                raw_c = cel.attrib.get(f"{{{M_NS}}}val", "∫")
                chr_val = r"\sum" if raw_c == "∑" else r"\int"
        s_s = omml_to_latex(elem.find(f"{{{M_NS}}}sub")).strip()
        p_s = omml_to_latex(elem.find(f"{{{M_NS}}}sup")).strip()
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        res = chr_val
        if s_s:
            res += f"_{{{s_s}}}"
        if p_s:
            res += f"^{{{p_s}}}"
        return f"{res} {e_s}".strip()
    if tag == "limLow":
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        l_s = omml_to_latex(elem.find(f"{{{M_NS}}}lim")).strip()
        if e_s in ("lim", r"\lim"):
            return f"\\lim_{{{l_s}}}"
        return f"{{{e_s}}}_{{{l_s}}}"
    if tag == "limUpp":
        e_s = omml_to_latex(elem.find(f"{{{M_NS}}}e")).strip()
        l_s = omml_to_latex(elem.find(f"{{{M_NS}}}lim")).strip()
        if l_s == "⌢":
            return f"\\overset{{\\frown}}{{{e_s}}}"
        return f"\\overset{{{l_s}}}{{{e_s}}}"
    if tag == "scr":
        return "".join(omml_to_latex(c) for c in elem)
    return "".join(omml_to_latex(c) for c in elem)


def finalize_latex(tex: str) -> str:
    t = tex.strip()
    # Escape unescaped % so KaTeX doesn't treat it as a TeX comment
    t = re.sub(r"(?<!\\)%", r"\\%", t)
    # Fix function composition f^\circ g -> f \circ g
    t = re.sub(r"\b([fghFGH])\s*\^\s*\\circ\s*([fghFGH])\b", r"\1 \\circ \2", t)
    # Fix double degree superscripts like {30}^{^\circ} or ^\circ^\circ
    t = t.replace("^{^\\circ}", "^\\circ").replace("^{^\\circ }", "^\\circ ").replace("^\\circ^\\circ", "^\\circ")
    # Collapse repeated spaces and clean empty braces edge cases
    t = re.sub(r"\s{2,}", " ", t)
    t = t.replace(r"\\lim", r"\lim")
    t = t.replace(r"\^\circ", r"^\circ")
    t = re.sub(r"\\circ(?=[A-Za-z])", r"\\circ ", t)
    # Fix \sin^{-1} etc.
    t = re.sub(r"\\(sin|cos|tan|sec|csc|cot)\s*\^\s*\{-1\}", r"\\\1^{-1}", t)
    # Remove trailing stray \left. / \right. if unpaired or ensure balanced braces
    if t.count("{") > t.count("}"):
        t += "}" * (t.count("{") - t.count("}"))
    elif t.count("}") > t.count("{"):
        t = "{" * (t.count("}") - t.count("{")) + t
    return t


def para_to_rich_text(p: ET.Element) -> str:
    parts: List[str] = []
    for child in p:
        ctag = child.tag.split("}")[-1]
        if ctag == "r":
            t = "".join(x.text for x in child.findall(f".//{{{W_NS}}}t") if x.text)
            if t:
                parts.append(t.replace("\xa0", " "))
        elif ctag in ("oMath", "oMathPara"):
            m = finalize_latex(omml_to_latex(child))
            if m:
                parts.append(f"\\({m}\\)")
    txt = "".join(parts)
    # Merge adjacent math delimiters only if separated by nothing? No, keep separate for KaTeX cleanly.
    txt = re.sub(r"[ \t]{2,}", " ", txt).strip()
    return txt


def get_p_style(p: ET.Element) -> str:
    ppr = p.find(f"{{{W_NS}}}pPr")
    if ppr is not None:
        ps = ppr.find(f"{{{W_NS}}}pStyle")
        if ps is not None:
            return ps.attrib.get(f"{{{W_NS}}}val", "")
    return ""


def get_p_blips(p: ET.Element) -> List[str]:
    return [b.attrib.get(f"{{{R_NS}}}embed", "") for b in p.findall(f".//{{{A_NS}}}blip") if b.attrib.get(f"{{{R_NS}}}embed")]


def parse_rels(z: zipfile.ZipFile) -> Dict[str, str]:
    rels: Dict[str, str] = {}
    if "word/_rels/document.xml.rels" not in z.namelist():
        return rels
    root = ET.fromstring(z.read("word/_rels/document.xml.rels"))
    for rel in root:
        rid = rel.attrib.get("Id", "")
        target = rel.attrib.get("Target", "")
        if rid and target:
            if not target.startswith("word/"):
                target = "word/" + target.lstrip("/")
            rels[rid] = target
    return rels


# ── PNG Diagram Optimization (High-Res 24-Color Indexed Crop) ────────────────
def optimize_png_bytes(raw_bytes: bytes) -> Dict[str, Any]:
    im = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    arr = np.array(im)
    mask = np.any(arr < 248, axis=2)
    if np.any(mask):
        ys, xs = np.where(mask)
        pad = 12
        y0 = max(0, int(ys.min()) - pad)
        y1 = min(arr.shape[0], int(ys.max()) + pad + 1)
        x0 = max(0, int(xs.min()) - pad)
        x1 = min(arr.shape[1], int(xs.max()) + pad + 1)
        im = im.crop((x0, y0, x1, y1))
    w, h = im.size
    if w > 880:
        nh = max(1, int(round(h * (880.0 / w))))
        im = im.resize((880, nh), Image.Resampling.LANCZOS)
        w, h = im.size
    q = im.quantize(colors=24, method=Image.Quantize.MEDIANCUT)
    buf = io.BytesIO()
    q.save(buf, format="PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return {
        "src": f"data:image/png;base64,{b64}",
        "w": w,
        "h": h,
    }


# ── Choice & Answer Splitting ─────────────────────────────────────────────────
CHOICE_SPLIT_RE = re.compile(r"(?:^|\s)([A-D])\)\s*")


def parse_choices(raw_choices: str, is_qc: bool) -> List[str]:
    if is_qc:
        return QC_CHOICES_EN[:]
    s = raw_choices.strip()
    parts = CHOICE_SPLIT_RE.split(s)
    # parts looks like ['', 'A', 'valA', 'B', 'valB', 'C', 'valC', 'D', 'valD']
    found: Dict[str, str] = {}
    i = 1
    while i + 1 < len(parts):
        lbl = parts[i].upper()
        val = parts[i + 1].strip()
        if lbl in ("A", "B", "C", "D") and lbl not in found:
            found[lbl] = val
        i += 2
    if len(found) == 4:
        return [found["A"], found["B"], found["C"], found["D"]]
    # Fallback split by A) B) C) D) even without whitespace
    m = re.match(r"^A\)\s*(.*?)\s*B\)\s*(.*?)\s*C\)\s*(.*?)\s*D\)\s*(.*)$", s, flags=re.S)
    if m:
        return [m.group(1).strip(), m.group(2).strip(), m.group(3).strip(), m.group(4).strip()]
    return [s, "—", "—", "—"]


def parse_qc_table(tbl: ET.Element) -> Optional[Tuple[str, str]]:
    rows = tbl.findall(f"{{{W_NS}}}tr")
    if len(rows) < 2:
        return None
    hdr = ["".join(el.text for el in tc.iter() if el.tag in (f"{{{W_NS}}}t", f"{{{M_NS}}}t") and el.text).strip() for tc in rows[0].findall(f"{{{W_NS}}}tc")]
    if len(hdr) >= 2 and "Quantity A" in hdr[0] and "Quantity B" in hdr[1]:
        tcs = rows[1].findall(f"{{{W_NS}}}tc")
        col_a = " ".join(para_to_rich_text(p) for p in tcs[0].findall(f"{{{W_NS}}}p")).strip()
        col_b = " ".join(para_to_rich_text(p) for p in tcs[1].findall(f"{{{W_NS}}}p")).strip()
        return col_a, col_b
    return None


def table_to_html_rows(tbl: ET.Element) -> List[List[str]]:
    out = []
    for tr in tbl.findall(f"{{{W_NS}}}tr"):
        row = []
        for tc in tr.findall(f"{{{W_NS}}}tc"):
            cell_txt = " ".join(para_to_rich_text(p) for p in tc.findall(f"{{{W_NS}}}p")).strip()
            row.append(cell_txt)
        if any(row):
            out.append(row)
    return out


# ── Domain Classifier ─────────────────────────────────────────────────────────
def infer_domain(chapter_title: str, text: str, track: str) -> str:
    low = f"{chapter_title} {text}".lower()
    if track == "qudrat":
        if any(k in low for k in ("compare", "quantity a")):
            return "Quantitative Comparison"
        if any(k in low for k in ("bar chart", "pie chart", "line graph", "table", "pictograph", "venn", "histogram", "mean", "median", "mode", "average", "probability")):
            return "Data Analysis & Probability"
        if any(k in low for k in ("triangle", "circle", "square", "rectangle", "polygon", "angle", "area", "perimeter", "volume", "shaded", "parallel", "solid")):
            return "Geometry & Spatial Reasoning"
        if any(k in low for k in ("ratio", "percent", "profit", "loss", "discount", "zakat", "proportion")):
            return "Ratios, Proportions & Percentages"
        if any(k in low for k in ("speed", "distance", "train", "car", "bus", "pipe", "tank", "worker", "age")):
            return "Motion, Speed & Work Rates"
        if any(k in low for k in ("equation", "linear", "quadratic", "x + y", "algebra", "difference of two squares", "identity")):
            return "Algebra & Equations"
        if any(k in low for k in ("pattern", "sequence", "cycle", "units digit", "handshake", "matchstick")):
            return "Sequences, Cycles & Patterns"
        return "Arithmetic & Number Sense"
    else:
        if any(k in low for k in ("limit", "derivative", "tangent line", "critical", "extrema", "rate of change")):
            return "Limits & Derivatives"
        if any(k in low for k in ("integral", "antiderivative", "riemann", "area under")):
            return "Integration & Applications"
        if any(k in low for k in ("exponential", "logarithm", "log_", "\\ln")):
            return "Exponentials & Logarithms"
        if any(k in low for k in ("sin", "cos", "tan", "radian", "trig", "polar", "de moivre")):
            return "Trigonometry & Polar Coordinates"
        if any(k in low for k in ("conic", "parabola", "ellipse", "hyperbola", "vector", "circle", "triangle", "parallel", "polygon", "quadrilateral", "reflection", "rotation", "dilation")):
            return "Geometry, Conics & Vectors"
        if any(k in low for k in ("sequence", "series", "sigma", "binomial", "induction")):
            return "Sequences & Series"
        if any(k in low for k in ("probability", "permutation", "combination", "normal", "standard deviation", "z-score", "binomial distribution")):
            return "Statistics & Probability"
        if any(k in low for k in ("matrix", "matrices", "determinant", "complex", "polynomial", "remainder", "quadratic", "system")):
            return "Algebra, Matrices & Complex Numbers"
        if any(k in low for k in ("function", "domain", "range", "asymptote", "inverse", "composition", "rational")):
            return "Functions & Analysis"
        return "Logic, Reasoning & Proof"


# ── Main DOCX Book Extractor ──────────────────────────────────────────────────
def extract_book(cfg: Dict[str, Any]) -> Tuple[Dict[str, Any], List[Dict[str, Any]], List[Dict[str, Any]]]:
    docx_path = os.path.join(SOURCE_DIR, cfg["docx"])
    track = cfg["track"]
    pack_id = cfg["packId"]

    with zipfile.ZipFile(docx_path, "r") as z:
        rels = parse_rels(z)
        root = ET.fromstring(z.read("word/document.xml"))
        body = list(root.find(f"{{{W_NS}}}body"))

        media_cache: Dict[str, Dict[str, Any]] = {}

        def get_img(rid: str) -> Optional[Dict[str, Any]]:
            if not rid or rid == "rId20":
                return None
            if rid in media_cache:
                return media_cache[rid]
            target = rels.get(rid)
            if not target or target not in z.namelist():
                return None
            opt = optimize_png_bytes(z.read(target))
            media_cache[rid] = opt
            return opt

        chapters: List[Dict[str, Any]] = []
        rules: List[Dict[str, Any]] = []
        questions: List[Dict[str, Any]] = []

        # Key maps scoped by current Heading1 index
        ans_grid_by_h1: Dict[int, Dict[int, str]] = {}
        key_sol_by_h1: Dict[int, Dict[int, Tuple[str, str]]] = {}

        cur_part = ""
        cur_h1 = cfg["title"]
        cur_h1_idx = 0
        cur_h2 = ""
        cur_subhead = ""
        in_answer_key = False
        cur_problem_fig: Optional[Dict[str, Any]] = None
        cur_rule: Optional[Dict[str, Any]] = None
        cur_q: Optional[Dict[str, Any]] = None

        def flush_q():
            nonlocal cur_q
            if cur_q is not None:
                questions.append(cur_q)
                cur_q = None

        for elem in body:
            tag = elem.tag.split("}")[-1]
            if tag == "p":
                st = get_p_style(elem)
                blips = [b for b in get_p_blips(elem) if b != "rId20"]
                txt = para_to_rich_text(elem)

                if st == "PartTitle":
                    flush_q()
                    cur_part = txt
                    continue

                if st == "Heading1":
                    flush_q()
                    if txt and txt.lower() != "contents":
                        cur_h1_idx += 1
                        cur_h1 = txt
                        cur_h2 = ""
                        cur_subhead = ""
                        in_answer_key = False
                        cur_problem_fig = None
                        cur_rule = None
                        chapters.append({
                            "idx": cur_h1_idx,
                            "part": cur_part,
                            "title": cur_h1,
                            "title_ar": qtar.translate_ar(cur_h1),
                        })
                    continue

                if st == "Heading2":
                    flush_q()
                    cur_h2 = txt
                    cur_subhead = ""
                    cur_problem_fig = None
                    if txt.startswith("Answer Key"):
                        in_answer_key = True
                        cur_rule = None
                    elif txt.startswith("Rule ") or txt.startswith("How to read"):
                        in_answer_key = False
                        rule_id = f"{pack_id}-r{len(rules)+1}"
                        cur_rule = {
                            "ruleId": rule_id,
                            "packId": pack_id,
                            "chapter": cur_h1,
                            "chapter_ar": qtar.translate_ar(cur_h1),
                            "title": txt,
                            "title_ar": qtar.translate_ar(txt),
                            "boxes": [],
                            "tables": [],
                        }
                        rules.append(cur_rule)
                    else:
                        in_answer_key = False
                        if not txt.startswith("Problem "):
                            cur_rule = None
                    continue

                if st == "SubHead":
                    flush_q()
                    cur_subhead = txt
                    continue

                if st == "RuleBox":
                    if cur_rule is not None and txt:
                        cur_rule["boxes"].append({
                            "en": txt,
                            "ar": qtar.translate_ar(txt),
                        })
                    continue

                if st == "KeySol":
                    m_ks = re.match(r"^(\d+)\.\s*\(([A-D])\)\s*(.*)$", txt, flags=re.S)
                    if m_ks:
                        qn = int(m_ks.group(1))
                        let = m_ks.group(2)
                        sol_txt = m_ks.group(3).strip() or f"Correct answer: {let}."
                        key_sol_by_h1.setdefault(cur_h1_idx, {})[qn] = (let, sol_txt)
                    continue

                if st == "Question":
                    flush_q()
                    # Extract question number (supports 1. or 1.1.)
                    m_q = re.match(r"^(\d+(?:\.\d+)?)\.\s*(.*)$", txt, flags=re.S)
                    q_label = m_q.group(1) if m_q else str(len(questions) + 1)
                    q_num_int = int(q_label.split(".")[0]) if q_label.split(".")[0].isdigit() else (len(questions) + 1)
                    stem = m_q.group(2).strip() if m_q else txt
                    is_try_it = "(try it yourself)" in stem.lower()
                    stem = re.sub(r"^\(Try it yourself\)\s*", "", stem, flags=re.I).strip()

                    section_label = "Model Test" if cfg["kind"] == "tests" else (
                        "Charts & Data" if cfg["kind"] == "charts" else (
                            "Timed Test" if cur_h2.startswith("Test ") else (
                                "Practice Set" if cur_h2.startswith("Practice Set") else (
                                    "Try It Yourself" if is_try_it else "Worked Questions"
                                )
                            )
                        )
                    )

                    cur_q = {
                        "idx": len(questions),
                        "id": f"{pack_id}-q{len(questions)+1:04d}",
                        "packId": pack_id,
                        "h1Idx": cur_h1_idx,
                        "chapter": cur_h1,
                        "chapter_ar": qtar.translate_ar(cur_h1),
                        "h2": cur_h2,
                        "section": section_label,
                        "ruleId": cur_rule["ruleId"] if cur_rule else "",
                        "qLabel": q_label,
                        "qNum": q_num_int,
                        "text": stem,
                        "qc_col_a": "",
                        "qc_col_b": "",
                        "isQC": False,
                        "choices": [],
                        "answer": -1,
                        "sol": "",
                        "fig": None,
                        "domain": infer_domain(cur_h1, stem, track),
                    }
                    # Propagate shared Problem figure in Qudrat_3
                    if cfg["kind"] == "charts" and cur_h2.startswith("Problem ") and cur_problem_fig is not None:
                        cur_q["fig"] = cur_problem_fig
                    continue

                if st == "Figure" and blips:
                    img_obj = get_img(blips[0])
                    if img_obj is not None:
                        if cur_q is not None:
                            cur_q["fig"] = img_obj
                        if cfg["kind"] == "charts" and cur_h2.startswith("Problem ") and cur_problem_fig is None:
                            cur_problem_fig = img_obj
                    continue

                if st in ("Choices4", "Choices2") and cur_q is not None:
                    is_qc = (st == "Choices2") and ("Quantity A" in txt and "Quantity B" in txt)
                    if is_qc:
                        cur_q["isQC"] = True
                    cur_q["choices"] = parse_choices(txt, is_qc)
                    continue

                if st == "Solution" and cur_q is not None:
                    s_clean = re.sub(r"^Solution\.\s*", "", txt).strip()
                    cur_q["sol"] = s_clean
                    continue

                if st == "Answer" and cur_q is not None:
                    m_a = re.search(r"\b([A-D])\b", txt)
                    if m_a:
                        cur_q["answer"] = ord(m_a.group(1)) - ord("A")
                    continue

            elif tag == "tbl":
                rows = table_to_html_rows(elem)
                if not rows:
                    continue
                r0 = " | ".join(rows[0])
                # 1. Quantitative Comparison Table
                if len(rows) >= 2 and "Quantity A" in rows[0][0] and len(rows[0]) >= 2 and "Quantity B" in rows[0][1]:
                    if cur_q is not None:
                        qc_pair = parse_qc_table(elem)
                        if qc_pair:
                            cur_q["qc_col_a"], cur_q["qc_col_b"] = qc_pair
                            cur_q["isQC"] = True
                    continue
                # 2. Answer Key Grid Table
                if r0.startswith("Q | Ans") or (rows[0][0] == "Q" and len(rows[0]) >= 2 and rows[0][1] == "Ans"):
                    for row in rows[1:]:
                        for k in range(0, len(row) - 1, 2):
                            qn_s, ans_s = row[k].strip(), row[k + 1].strip()
                            if qn_s.isdigit() and ans_s in ("A", "B", "C", "D"):
                                ans_grid_by_h1.setdefault(cur_h1_idx, {})[int(qn_s)] = ans_s
                    continue
                # 3. RuleBox reference table
                if cur_rule is not None:
                    cur_rule["tables"].append(rows)

        flush_q()

    # Resolve answer keys & worked solutions from KeySol / ans_grid_by_h1
    unresolved = 0
    for q in questions:
        h1_idx = q["h1Idx"]
        qn = q["qNum"]
        ks = key_sol_by_h1.get(h1_idx, {}).get(qn)
        grid_let = ans_grid_by_h1.get(h1_idx, {}).get(qn)
        if q["answer"] == -1:
            let = (ks[0] if ks else None) or grid_let
            if let in ("A", "B", "C", "D"):
                q["answer"] = ord(let) - ord("A")
            else:
                q["answer"] = 0
                unresolved += 1
        if not q["sol"]:
            if ks and ks[1]:
                q["sol"] = ks[1]
            else:
                let_ch = chr(ord("A") + max(0, q["answer"]))
                q["sol"] = f"Correct option is {let_ch}."
        if not q["choices"]:
            q["choices"] = QC_CHOICES_EN[:] if q["isQC"] else ["A", "B", "C", "D"]

        # AST Arabic translations
        q["text_ar"] = qtar.translate_ar(q["text"])
        q["sol_ar"] = qtar.translate_ar(q["sol"])
        if q["isQC"]:
            q["choices_ar"] = QC_CHOICES_AR[:]
            q["qc_col_a_ar"] = qtar.translate_ar(q["qc_col_a"]) if q["qc_col_a"] else ""
            q["qc_col_b_ar"] = qtar.translate_ar(q["qc_col_b"]) if q["qc_col_b"] else ""
        else:
            q["choices_ar"] = [qtar.translate_ar(c) for c in q["choices"]]
            q["qc_col_a_ar"] = ""
            q["qc_col_b_ar"] = ""

        if q["fig"] is not None:
            fig_copy = dict(q["fig"])
            fig_copy["legend_ar"] = qtar.build_diagram_legend_ar(q["text_ar"], q["sol_ar"], q["chapter_ar"])
            q["fig"] = fig_copy

    if unresolved > 0:
        print(f"  ⚠ {cfg['docx']}: {unresolved} unresolved answers")

    # Build lightweight pack summary + index + shard items
    rule_lookup = {r["ruleId"]: r for r in rules}
    index_items = []
    shard_items = []
    for q in questions:
        r_obj = rule_lookup.get(q["ruleId"])
        index_items.append({
            "idx": q["idx"],
            "id": q["id"],
            "qLabel": q["qLabel"],
            "chapter": q["chapter"],
            "chapter_ar": q["chapter_ar"],
            "section": q["section"],
            "ruleId": q["ruleId"],
            "domain": q["domain"],
            "isQC": q["isQC"],
            "hasFig": bool(q["fig"]),
            "answer": q["answer"],
        })
        shard_items.append({
            "idx": q["idx"],
            "id": q["id"],
            "text": q["text"],
            "text_ar": q["text_ar"],
            "choices": q["choices"],
            "choices_ar": q["choices_ar"],
            "answer": q["answer"],
            "sol": q["sol"],
            "sol_ar": q["sol_ar"],
            "isQC": q["isQC"],
            "qc_col_a": q["qc_col_a"],
            "qc_col_b": q["qc_col_b"],
            "qc_col_a_ar": q["qc_col_a_ar"],
            "qc_col_b_ar": q["qc_col_b_ar"],
            "rule_title": r_obj["title"] if r_obj else "",
            "rule_title_ar": r_obj["title_ar"] if r_obj else "",
            "rule_body": "<br>".join(b["en"] for b in r_obj["boxes"]) if r_obj else "",
            "rule_body_ar": "<br>".join(b["ar"] for b in r_obj["boxes"]) if r_obj else "",
            "fig": q["fig"],
        })

    pack_meta = {
        "packId": pack_id,
        "track": track,
        "title": cfg["title"],
        "title_ar": cfg["title_ar"],
        "subtitle": cfg["subtitle"],
        "subtitle_ar": cfg["subtitle_ar"],
        "kind": cfg["kind"],
        "pdf": cfg["pdf"],
        "pdf_ar": cfg.get("pdf_ar"),
        "docx": cfg["docx"],
        "docx_ar": cfg.get("docx_ar"),
        "total": len(questions),
        "shardSize": SHARD_SIZE,
        "figCount": sum(1 for q in questions if q["fig"] is not None),
        "qcCount": sum(1 for q in questions if q["isQC"]),
        "ruleCount": len(rules),
        "chapters": chapters,
        "items": index_items,
    }
    return pack_meta, shard_items, rules


def emit_track_packs(track: str, book_configs: List[Dict[str, Any]]) -> None:
    out_dir = os.path.join(ROOT_DIR, "public", "downloads", track, "bank-packs")
    cbt_dir = os.path.join(out_dir, "cbt")
    os.makedirs(cbt_dir, exist_ok=True)

    manifest_packs = []
    all_rules = []
    grand_q = 0
    grand_fig = 0
    grand_qc = 0

    for cfg in book_configs:
        t0 = time.time()
        print(f"Processing {cfg['docx']} ...")
        # Copy PDF and DOCX to public/downloads/{track}/bank-packs/
        for ext_key in ("pdf", "docx"):
            src_f = os.path.join(SOURCE_DIR, cfg[ext_key])
            dst_f = os.path.join(out_dir, cfg[ext_key])
            if os.path.exists(src_f):
                shutil.copy2(src_f, dst_f)

        pack_meta, shard_items, rules = extract_book(cfg)
        all_rules.extend(rules)
        grand_q += pack_meta["total"]
        grand_fig += pack_meta["figCount"]
        grand_qc += pack_meta["qcCount"]

        # Write index JSON
        idx_path = os.path.join(cbt_dir, f"{cfg['packId']}-index.json")
        with open(idx_path, "w", encoding="utf-8") as f:
            json.dump(pack_meta, f, ensure_ascii=False)

        # Write 50-item virtualized shards
        num_shards = math.ceil(len(shard_items) / SHARD_SIZE)
        for s in range(num_shards):
            chunk = shard_items[s * SHARD_SIZE : (s + 1) * SHARD_SIZE]
            shard_map = {str(it["idx"]): it for it in chunk}
            pad = f"{s:02d}"
            sh_path = os.path.join(cbt_dir, f"{cfg['packId']}-{pad}.json")
            with open(sh_path, "w", encoding="utf-8") as f:
                json.dump({"packId": cfg["packId"], "shard": s, "items": shard_map}, f, ensure_ascii=False)

        manifest_packs.append({
            "packId": cfg["packId"],
            "title": cfg["title"],
            "title_ar": cfg["title_ar"],
            "subtitle": cfg["subtitle"],
            "subtitle_ar": cfg["subtitle_ar"],
            "kind": cfg["kind"],
            "pdf": cfg["pdf"],
            "pdf_ar": cfg.get("pdf_ar"),
            "docx": cfg["docx"],
            "docx_ar": cfg.get("docx_ar"),
            "total": pack_meta["total"],
            "figCount": pack_meta["figCount"],
            "qcCount": pack_meta["qcCount"],
            "ruleCount": pack_meta["ruleCount"],
            "chapterCount": len(pack_meta["chapters"]),
        })
        dt = time.time() - t0
        print(
            f"  ✓ {cfg['packId']}: {pack_meta['total']} Qs, {pack_meta['figCount']} figs, "
            f"{pack_meta['qcCount']} QC, {pack_meta['ruleCount']} rules, {num_shards} shards ({dt:.1f}s)"
        )

    # Write rules atlas & packs manifest
    atlas_path = os.path.join(cbt_dir, f"{track}-rules-atlas.json")
    with open(atlas_path, "w", encoding="utf-8") as f:
        json.dump({"track": track, "totalRules": len(all_rules), "rules": all_rules}, f, ensure_ascii=False)

    manifest_path = os.path.join(cbt_dir, "packs-manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "track": track,
                "totalQuestions": grand_q,
                "totalFigures": grand_fig,
                "totalQC": grand_qc,
                "totalRules": len(all_rules),
                "packs": manifest_packs,
            },
            f,
            ensure_ascii=False,
        )
    print(f"==> {track.upper()} COMPLETE: {grand_q} Qs, {grand_fig} figs, {grand_qc} QC, {len(all_rules)} rules\n")


def copy_sat_complete_course() -> None:
    out_dir = os.path.join(ROOT_DIR, "public", "downloads", "sat", "bank-packs")
    os.makedirs(out_dir, exist_ok=True)
    for fn in ("ClipSAT_Digital_SAT_Math_Complete_Course.pdf", "ClipSAT_Digital_SAT_Math_Complete_Course.docx"):
        src_f = os.path.join(SOURCE_DIR, fn)
        dst_f = os.path.join(out_dir, fn)
        if os.path.exists(src_f):
            shutil.copy2(src_f, dst_f)
            print(f"  ✓ Copied {fn} → public/downloads/sat/bank-packs/")


def main() -> int:
    qtar.init_dict()
    emit_track_packs("qudrat", QUDRAT_BOOKS)
    emit_track_packs("tahsili", TAHSILI_BOOKS)
    copy_sat_complete_course()
    return 0


if __name__ == "__main__":
    sys.exit(main())
