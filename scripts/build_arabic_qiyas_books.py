#!/usr/bin/env python3
"""
scripts/build_arabic_qiyas_books.py
Generates native Arabic RTL PDF (ReportLab) and editable Word DOCX (python-docx)
editions for all 11 Complete Qiyas Books:
  - 7 Qudrat Books: Qudrat_{1..7}_GAT_AR_ClipSAT.{pdf,docx} (8,072 Qs, 388 rules, 1,636 diagrams)
  - 4 Tahsili Math Parts: Tahsili_Math_Part{1..4}_AR_ClipSAT.{pdf,docx} (3,399 Qs, 170 rules, 599 diagrams)

Sources the bilingual CBT shards & rule atlases already present in:
  public/downloads/{qudrat,tahsili}/bank-packs/cbt/
"""

from __future__ import annotations
import base64
import html
import io
import json
import os
import re
from collections import OrderedDict
from xml.sax.saxutils import escape as xml_escape

import arabic_reshaper
from bidi.algorithm import get_display

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Image as RLImage,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_PATH = os.path.join(ROOT, "clipsat-mark.png")
_BASE_AR_FONT = next(
    (
        p for p in [
            "/System/Library/Fonts/Supplemental/Tahoma.ttf",
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/Library/Fonts/Arial Unicode.ttf",
        ]
        if os.path.exists(p)
    ),
    None,
)
_SYSTEM_AR_BOLD = next(
    (
        p for p in [
            "/System/Library/Fonts/Supplemental/Tahoma Bold.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        ]
        if os.path.exists(p)
    ),
    _BASE_AR_FONT,
)
ARABIC_FONT_PATH = _BASE_AR_FONT or os.path.join(ROOT, "tools", "worksheet_gen", "fonts", "NotoNaskhArabic-Regular.ttf")

if not os.path.exists(ARABIC_FONT_PATH):
    raise FileNotFoundError(f"Missing Arabic font: {ARABIC_FONT_PATH}")

pdfmetrics.registerFont(TTFont("ClipSATArabic", ARABIC_FONT_PATH))
if _SYSTEM_AR_BOLD and os.path.exists(_SYSTEM_AR_BOLD):
    pdfmetrics.registerFont(TTFont("ClipSATArabicBold", _SYSTEM_AR_BOLD))
else:
    pdfmetrics.registerFont(TTFont("ClipSATArabicBold", ARABIC_FONT_PATH))

INK = "#132238"
INDIGO = "#1E3A6E"
AMBER = "#B45309"
MUTED = "#475569"
BORDER = "#CBD5E1"
BG_SOFT = "#F1F5F9"
RULE_BG = "#EEF2FF"
GREEN = "#166534"

AR_LETTERS = ["أ", "ب", "ج", "د", "هـ"]

# Clean literal word-order / phrase artifacts from extracted Arabic fields
AR_PHRASE_FIXES = [
    ("بإضافة و بطرح الكسور العشرية", "جمع وطرح الكسور العشرية"),
    ("المربع و مكعب جذور", "الجذور التربيعية والتكعيبية"),
    ("الاستدلال و برهان", "الاستدلال والبرهان"),
    ("الموازي و العمودي مستقيمات", "المستقيمات المتوازية والمتعامدة"),
    ("متطابق مثلثات", "المثلثات المتطابقة"),
    ("مستقيم أعلى عشري نقاط", "رتّب الفواصل العشرية رأسيًا فوق بعضها"),
    ("عشري نقاط", "الفواصل العشرية"),
    ("عشري منازل", "منازل عشرية"),
    ("عشري نقطة", "الفاصلة العشرية"),
    ("أوجد التالي الحد من نمط", "أوجد الحد التالي في النمط"),
    ("أوجد التالي الحد", "أوجد الحد التالي"),
    ("التالي الحد من نمط", "الحد التالي في النمط"),
    ("السابق الحد", "الحد السابق"),
    ("التالي الحد", "الحد التالي"),
    ("التالي الفرق", "الفرق التالي"),
    ("يجلس بالضبط تحت كل آخر", "تقع تحت بعضها تمامًا"),
    ("كلي أعداد", "الأعداد الصحيحة"),
    ("مع أصفار", "بأصفار"),
    ("جميع أعداد", "جميع الأعداد"),
    ("نفس عمود", "نفس العمود"),
    ("نفس عدد من", "نفس عدد"),
    ("فارغ منازل", "المنازل الفارغة"),
    ("مجموع من ", "مجموع "),
    ("القيمة من ", "قيمة "),
    ("متوسط من ", "متوسط "),
    ("أوجد ال قيمة", "أوجد قيمة"),
    ("looking", "النظر"),
    ("educated", "مدروس"),
    ("Continuing", "بمتابعة"),
    ("continue", "متابعة"),
    ("algebraically", "جبريًا"),
    ("Clear", "تخلّص من"),
    ("vs", "مقابل"),
    ("Shortcuts", "اختصارات"),
    ("Basic", "الأساسية"),
    ("Fast", "السريعة"),
    ("Learn", "تعلّم"),
    ("Graphing", "التمثيل البياني"),
    ("Careful", "انتبه"),
    ("Handshakes", "المصافحات"),
    ("Pictograph", "التمثيل بالصور"),
    ("Sharing", "التشارك"),
    ("Changing", "تغيير"),
    ("Writing", "كتابة"),
    ("Selections", "الاختيارات"),
    ("Composition", "تركيب"),
    ("Postulate", "مُسلّمة"),
    ("Undo", "عكس"),
    ("Plots", "الرسوم البيانية"),
    ("Reflections", "الانعكاسات"),
    ("Parallelograms", "متوازيات الأضلاع"),
    ("Estimation", "التقدير"),
    ("Word", "لفظية"),
    ("، أو ", "، أو "),
]

UNICODE_LATEX = {
    r"\times": "×",
    r"\cdot": "·",
    r"\div": "÷",
    r"\pm": "±",
    r"\mp": "∓",
    r"\leq": "≤",
    r"\le": "≤",
    r"\geq": "≥",
    r"\ge": "≥",
    r"\neq": "≠",
    r"\ne": "≠",
    r"\approx": "≈",
    r"\equiv": "≡",
    r"\infty": "∞",
    r"\pi": "π",
    r"\theta": "θ",
    r"\alpha": "α",
    r"\beta": "β",
    r"\gamma": "γ",
    r"\Delta": "Δ",
    r"\delta": "δ",
    r"\sigma": "σ",
    r"\mu": "μ",
    r"\lambda": "λ",
    r"\omega": "ω",
    r"\angle": "∠",
    r"\triangle": "△",
    r"\perp": "⊥",
    r"\parallel": "∥",
    r"\cong": "≅",
    r"\sim": "∼",
    r"\circ": "°",
    r"\degree": "°",
    r"\rightarrow": "→",
    r"\to": "→",
    r"\Rightarrow": "⇒",
    r"\implies": "⇒",
    r"\leftrightarrow": "↔",
    r"\in": "∈",
    r"\notin": "∉",
    r"\subset": "⊂",
    r"\cup": "∪",
    r"\cap": "∩",
    r"\emptyset": "∅",
    r"\sum": "∑",
    r"\prod": "∏",
    r"\int": "∫",
    r"\forall": "∀",
    r"\exists": "∃",
    r"\ldots": "...",
    r"\cdots": "...",
    r"\dots": "...",
    r"\sin": "sin",
    r"\cos": "cos",
    r"\tan": "tan",
    r"\csc": "csc",
    r"\sec": "sec",
    r"\cot": "cot",
    r"\log": "log",
    r"\ln": "ln",
    r"\lim": "lim",
    r"\det": "det",
    r"\\%": "%",
    r"\%": "%",
    r"\$": "$",
    r"\&": "&",
    r"\,": " ",
    r"\;": " ",
    r"\:": " ",
    r"\!": "",
    r"\ ": " ",
    r"\quad": "  ",
    r"\qquad": "   ",
}

SUP_MAP = str.maketrans("0123456789+-=()nijkx", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱʲᵏˣ")
SUB_MAP = str.maketrans("0123456789+-=()ijn", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ᵢⱼₙ")


def _extract_braced(s: str, idx: int) -> tuple[str, int]:
    """Read balanced {...} starting at idx; return (inner, next_idx)."""
    if idx >= len(s) or s[idx] != "{":
        return "", idx
    depth = 0
    start = idx + 1
    i = idx
    while i < len(s):
        if s[i] == "{":
            depth += 1
        elif s[i] == "}":
            depth -= 1
            if depth == 0:
                return s[start:i], i + 1
        i += 1
    return s[start:], len(s)


def latex_to_unicode(expr: str) -> str:
    """Convert inline/display LaTeX cleanly into readable Unicode math (no raw backslashes)."""
    s = str(expr or "")
    s = html.unescape(s)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    s = s.replace(r"\left", "").replace(r"\right", "")
    # Replace \begin{...}...\end{...} matrices/arrays
    def _env_repl(m):
        body = m.group(2).strip()
        rows = [", ".join(c.strip() for c in r.split("&")) for r in re.split(r"\\\\", body) if r.strip()]
        return "[" + " ; ".join(rows) + "]"
    s = re.sub(r"\\begin\{([^}]+)\}([\s\S]*?)\\end\{\1\}", _env_repl, s)
    s = s.replace(r"\\", "\n")

    # Recursive \frac, \dfrac, \tfrac, \sqrt, \text
    for _ in range(4):
        out = []
        i = 0
        while i < len(s):
            if s.startswith(r"\dfrac{", i) or s.startswith(r"\tfrac{", i) or s.startswith(r"\frac{", i):
                cmd_len = 7 if s[i + 1] in ("d", "t") else 6
                num, j = _extract_braced(s, i + cmd_len - 1)
                den, k = _extract_braced(s, j)
                num_u = latex_to_unicode(num) if "\\" in num else num
                den_u = latex_to_unicode(den) if "\\" in den else den
                if any(c in num_u for c in "+- ") and not (num_u.startswith("(") and num_u.endswith(")")):
                    num_u = f"({num_u})"
                if any(c in den_u for c in "+- ") and not (den_u.startswith("(") and den_u.endswith(")")):
                    den_u = f"({den_u})"
                out.append(f"{num_u}/{den_u}")
                i = k
                continue
            if s.startswith(r"\sqrt[", i):
                end_b = s.find("]", i + 6)
                if end_b != -1 and end_b + 1 < len(s) and s[end_b + 1] == "{":
                    deg = s[i + 6 : end_b].strip()
                    inner, k = _extract_braced(s, end_b + 1)
                    sup = "³" if deg == "3" else (deg.translate(SUP_MAP) if deg.isdigit() else deg)
                    out.append(f"{sup}√({inner})")
                    i = k
                    continue
            if s.startswith(r"\sqrt{", i):
                inner, k = _extract_braced(s, i + 5)
                out.append(f"√({inner})" if len(inner) > 2 else f"√{inner}")
                i = k
                continue
            m_txt = re.match(r"\\(?:text|textbf|textit|mathrm|mathbf|operatorname|overline|hat|vec)\{", s[i:])
            if m_txt:
                inner, k = _extract_braced(s, i + m_txt.end() - 1)
                out.append(inner)
                i = k
                continue
            out.append(s[i])
            i += 1
        ns = "".join(out)
        if ns == s:
            break
        s = ns

    for k_tex, u_char in sorted(UNICODE_LATEX.items(), key=lambda x: -len(x[0])):
        s = s.replace(k_tex, u_char)

    # Convert simple exponents/subscripts a^2, x^{10}, x_1
    def _sup(m):
        val = m.group(1).strip("{}")
        if val and all(ch in "0123456789+-=()nijkx" for ch in val):
            return val.translate(SUP_MAP)
        return "^(" + val + ")" if len(val) > 1 else "^" + val

    def _sub(m):
        val = m.group(1).strip("{}")
        if val and all(ch in "0123456789+-=()ijn" for ch in val):
            return val.translate(SUB_MAP)
        return "_" + val

    s = re.sub(r"\^(\{[^{}]+\}|[0-9a-zA-Z])", _sup, s)
    s = re.sub(r"_(\{[^{}]+\}|[0-9a-zA-Z])", _sub, s)
    s = s.replace("{", "").replace("}", "")
    s = re.sub(r"\\[a-zA-Z]+", "", s)
    s = re.sub(r"\s{2,}", " ", s).strip()
    return s


def clean_ar_text(raw: str) -> str:
    """Clean mechanical Arabic phrasing and render math delimiters cleanly as Unicode."""
    s = str(raw or "")
    s = html.unescape(s)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    for bad, good in AR_PHRASE_FIXES:
        s = s.replace(bad, good)
    # Replace \( ... \), \[ ... \], $$ ... $$, and $ ... $ math spans cleanly, keeping LTR math intact
    s = re.sub(r"\\\(([\s\S]*?)\\\)", lambda m: " " + latex_to_unicode(m.group(1)) + " ", s)
    s = re.sub(r"\\\[([\s\S]*?)\\\]", lambda m: " " + latex_to_unicode(m.group(1)) + " ", s)
    s = re.sub(r"\$\$([\s\S]*?)\$\$", lambda m: " " + latex_to_unicode(m.group(1)) + " ", s)
    s = re.sub(r"\$([^$\n]+?)\$", lambda m: " " + latex_to_unicode(m.group(1)) + " ", s)
    s = latex_to_unicode(s) if "\\" in s else s
    s = re.sub(r"[ \t]{2,}", " ", s)
    s = re.sub(r" ([،؛.!؟:])", r"\1", s)
    return s.strip()


def shape_ar(text: str) -> str:
    """Reshape Arabic letters for ReportLab visual RTL display."""
    s = clean_ar_text(text)
    if not s:
        return ""
    lines = []
    for ln in s.split("\n"):
        ln = ln.strip()
        if not ln:
            continue
        lines.append(get_display(arabic_reshaper.reshape(ln)))
    return "<br/>".join(xml_escape(ln) for ln in lines)


# Filter characters to those safely present in NotoNaskhArabic / DejaVu if needed
SAFE_CHAR_MAP = {
    "⁰": "^0", "¹": "^1", "²": "^2", "³": "^3", "⁴": "^4",
    "⁵": "^5", "⁶": "^6", "⁷": "^7", "⁸": "^8", "⁹": "^9",
    "⁺": "^+", "⁻": "^-", "⁼": "^=", "⁽": "^(", "⁾": "^)",
    "ⁿ": "^n", "ⁱ": "^i", "ʲ": "^j", "ᵏ": "^k", "ˣ": "^x",
    "₀": "_0", "₁": "_1", "₂": "_2", "₃": "_3", "₄": "_4",
    "₅": "_5", "₆": "_6", "₇": "_7", "₈": "_8", "₉": "_9",
    "₊": "_+", "₋": "_-", "₌": "_=", "₍": "_(", "₎": "_)",
    "ᵢ": "_i", "ⱼ": "_j", "ₙ": "_n",
    "≤": "<=", "≥": ">=", "≠": "!=", "≈": "~=", "≡": "=",
    "±": "+/-", "∓": "-/+", "∞": "inf", "°": " deg",
    "√": "sqrt", "π": "pi", "θ": "theta", "α": "alpha", "β": "beta",
    "γ": "gamma", "Δ": "delta", "δ": "delta", "σ": "sigma", "μ": "mu",
    "λ": "lambda", "ω": "omega", "∠": "angle ", "△": "tri ",
    "⊥": " perp ", "∥": " // ", "≅": "~=", "∼": "~", "→": " -> ",
    "⇒": " => ", "↔": " <-> ", "∈": " in ", "∉": " not in ",
    "⊂": " subset ", "∪": " U ", "∩": " ^ ", "∅": "{}", "∑": "sum ",
    "∏": "prod ", "∫": "int ", "∀": "for all ", "∃": "exists ",
    "·": "*", "×": "x", "÷": "/",
}


def rl_safe_text(text: str, for_pdf: bool = True) -> str:
    s = clean_ar_text(text)
    if for_pdf:
        for k, v in SAFE_CHAR_MAP.items():
            if k in s:
                # Only replace glyphs Noto Naskh Arabic lacks; keep common ones? Actually font lacks Latin math glyphs!
                pass
        # Check against NotoNaskhArabic cmap directly!
    return s


# Inspect NotoNaskhArabic supported codepoints once so zero black tofu can ever be emitted in PDF!
from fontTools.ttLib import TTFont as _FTFont
_noto_tt = _FTFont(ARABIC_FONT_PATH)
_FONT_CMAP = set()
for _t in _noto_tt["cmap"].tables:
    if _t.isUnicode():
        _FONT_CMAP.update(_t.cmap.keys())
_noto_tt.close()


def pdf_safe(text: str, max_w: float | None = None, font_name: str = "ClipSATArabic", font_size: float = 10.0) -> str:
    """Wrap logical text at max_w BEFORE applying BiDi visual reordering so multi-line RTL paragraphs read top-to-bottom correctly."""
    s = clean_ar_text(text)
    if not s:
        return ""
    buf = []
    for ch in s:
        if ch == "\n" or ord(ch) in _FONT_CMAP:
            buf.append(ch)
        elif ch in SAFE_CHAR_MAP:
            buf.append(SAFE_CHAR_MAP[ch])
        else:
            buf.append(" ")
    cleaned = re.sub(r"[ \t]{2,}", " ", "".join(buf))
    visual_lines = []
    for para_ln in cleaned.split("\n"):
        para_ln = para_ln.strip()
        if not para_ln:
            continue
        if max_w is None:
            visual_lines.append(xml_escape(get_display(arabic_reshaper.reshape(para_ln), base_dir="R")))
            continue
        words = para_ln.split(" ")
        cur: list[str] = []
        for w in words:
            cand = " ".join(cur + [w]) if cur else w
            cand_vis = get_display(arabic_reshaper.reshape(cand), base_dir="R")
            if pdfmetrics.stringWidth(cand_vis, font_name, font_size) <= max_w or not cur:
                cur.append(w)
            else:
                visual_lines.append(xml_escape(get_display(arabic_reshaper.reshape(" ".join(cur)), base_dir="R")))
                cur = [w]
        if cur:
            visual_lines.append(xml_escape(get_display(arabic_reshaper.reshape(" ".join(cur)), base_dir="R")))
    return "<br/>".join(visual_lines)


# ReportLab Styles (Tahoma/Arial covers Arabic + Latin + mathematical operators completely)
S_TITLE = ParagraphStyle("ar_title", fontName="ClipSATArabicBold", fontSize=18, leading=26, alignment=TA_CENTER, textColor=HexColor(INK))
S_SUB = ParagraphStyle("ar_sub", fontName="ClipSATArabic", fontSize=11, leading=17, alignment=TA_CENTER, textColor=HexColor(MUTED))
S_SEC = ParagraphStyle("ar_sec", fontName="ClipSATArabicBold", fontSize=13, leading=20, alignment=TA_RIGHT, textColor=HexColor(INDIGO), spaceBefore=8, spaceAfter=4)
S_RULE_T = ParagraphStyle("ar_rt", fontName="ClipSATArabicBold", fontSize=11, leading=16, alignment=TA_RIGHT, textColor=HexColor(INDIGO))
S_RULE_B = ParagraphStyle("ar_rb", fontName="ClipSATArabic", fontSize=9.8, leading=15, alignment=TA_RIGHT, textColor=HexColor(INK))
S_STEM = ParagraphStyle("ar_stem", fontName="ClipSATArabic", fontSize=10.2, leading=16, alignment=TA_RIGHT, textColor=HexColor(INK))
S_OPT = ParagraphStyle("ar_opt", fontName="ClipSATArabic", fontSize=9.8, leading=15, alignment=TA_RIGHT, textColor=HexColor(INK))
S_SOL = ParagraphStyle("ar_sol", fontName="ClipSATArabic", fontSize=9.5, leading=14.5, alignment=TA_RIGHT, textColor=HexColor(INK))
S_QC_HDR = ParagraphStyle("ar_qch", fontName="ClipSATArabicBold", fontSize=9.5, leading=14, alignment=TA_CENTER, textColor=HexColor(INDIGO))
S_QC_VAL = ParagraphStyle("ar_qcv", fontName="ClipSATArabic", fontSize=10, leading=15, alignment=TA_CENTER, textColor=HexColor(INK))


def decode_fig_png(it: dict) -> bytes | None:
    fig = it.get("fig")
    if not isinstance(fig, dict):
        return None
    src = fig.get("src") or ""
    if not src.startswith("data:image/png;base64,"):
        return None
    try:
        return base64.b64decode(src.split(",", 1)[1])
    except Exception:
        return None


def load_pack(track: str, pack_id: str) -> tuple[dict, list[dict], dict[str, dict]]:
    cbt_dir = os.path.join(ROOT, "public", "downloads", track, "bank-packs", "cbt")
    idx_data = json.load(open(os.path.join(cbt_dir, f"{pack_id}-index.json"), encoding="utf-8"))
    atlas = json.load(open(os.path.join(cbt_dir, f"{track}-rules-atlas.json"), encoding="utf-8"))
    rules_by_id = {r["ruleId"]: r for r in atlas.get("rules", []) if r.get("packId") == pack_id}

    sh_size = idx_data.get("shardSize", 50)
    n_shards = (idx_data["total"] + sh_size - 1) // sh_size
    all_items: list[dict] = []
    for s in range(n_shards):
        sh_path = os.path.join(cbt_dir, f"{pack_id}-{s:02d}.json")
        sh = json.load(open(sh_path, encoding="utf-8"))
        for _, v in sorted(sh.get("items", {}).items(), key=lambda kv: int(kv[0])):
            all_items.append(v)

    # Merge index metadata (chapter_ar, ruleId, section) onto each item
    meta_by_idx = {m["idx"]: m for m in idx_data.get("items", [])}
    for it in all_items:
        m = meta_by_idx.get(it.get("idx"), {})
        it["_chapter_ar"] = m.get("chapter_ar") or it.get("chapter_ar") or m.get("chapter") or "أسئلة متنوعة"
        it["_chapter_en"] = m.get("chapter") or ""
        it["_rule_id"] = m.get("ruleId") or it.get("ruleId")
    return idx_data, all_items, rules_by_id


def _draw_page_chrome(canvas, doc, header_label: str):
    canvas.saveState()
    w, h = letter
    canvas.setStrokeColor(HexColor(BORDER))
    canvas.setLineWidth(0.6)
    canvas.line(0.65 * inch, h - 0.55 * inch, w - 0.65 * inch, h - 0.55 * inch)
    canvas.line(0.65 * inch, 0.55 * inch, w - 0.65 * inch, 0.55 * inch)
    canvas.setFont("ClipSATArabic", 8.5)
    canvas.setFillColor(HexColor(MUTED))
    hdr_vis = get_display(arabic_reshaper.reshape(header_label))
    canvas.drawRightString(w - 0.65 * inch, h - 0.45 * inch, hdr_vis)
    canvas.drawString(0.65 * inch, h - 0.45 * inch, "ClipSAT · Mr. Mohamed Abdallah")
    pg_vis = get_display(arabic_reshaper.reshape(f"صفحة {doc.page}"))
    canvas.drawCentredString(w / 2.0, 0.35 * inch, pg_vis)
    canvas.restoreState()


def build_pdf_ar(out_path: str, idx_data: dict, items: list[dict], rules_by_id: dict[str, dict], track: str) -> None:
    title_ar = clean_ar_text(idx_data.get("title_ar") or idx_data.get("title") or track)
    sub_ar = clean_ar_text(idx_data.get("subtitle_ar") or idx_data.get("subtitle") or "")
    track_ar = "اختبار القدرات العامة (القسم الكمي) — قياس" if track == "qudrat" else "الاختبار التحصيلي العلمي (الرياضيات) — قياس"

    doc = SimpleDocTemplate(
        out_path,
        pagesize=letter,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.72 * inch,
        bottomMargin=0.7 * inch,
        title=title_ar,
        author="Mr. Mohamed Abdallah — ClipSAT",
    )

    story = []
    # Cover page
    story.append(Spacer(1, 0.5 * inch))
    if os.path.exists(LOGO_PATH):
        story.append(RLImage(LOGO_PATH, width=1.1 * inch, height=1.1 * inch, hAlign="CENTER"))
        story.append(Spacer(1, 0.2 * inch))
    story.append(Paragraph(pdf_safe(track_ar, doc.width * 0.92, "ClipSATArabic", 11), S_SUB))
    story.append(Spacer(1, 0.14 * inch))
    story.append(Paragraph(pdf_safe(title_ar, doc.width * 0.92, "ClipSATArabicBold", 18), S_TITLE))
    story.append(Spacer(1, 0.1 * inch))
    if sub_ar:
        story.append(Paragraph(pdf_safe(sub_ar, doc.width * 0.92, "ClipSATArabic", 11), S_SUB))
        story.append(Spacer(1, 0.16 * inch))

    meta_line = f"إجمالي الأسئلة: {len(items)}  |  الرسوم التوضيحية: {idx_data.get('figCount', 0)}  |  القواعد: {idx_data.get('ruleCount', 0)}"
    meta_box = Table([[Paragraph(pdf_safe(meta_line, doc.width * 0.9, "ClipSATArabic", 10), S_QC_VAL)]], colWidths=[doc.width])
    meta_box.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), HexColor(BG_SOFT)),
        ("BOX", (0, 0), (-1, -1), 0.8, HexColor(BORDER)),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))
    story.append(meta_box)
    story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph(pdf_safe("الأستاذ محمد عبدالله — منصة ClipSAT (clipsat.org)", doc.width * 0.92, "ClipSATArabic", 11), S_SUB))
    story.append(PageBreak())

    # Group items by chapter_ar preserving order
    by_ch: OrderedDict[str, list[dict]] = OrderedDict()
    for it in items:
        ch_ar = clean_ar_text(it["_chapter_ar"])
        by_ch.setdefault(ch_ar, []).append(it)

    seen_rules: set[str] = set()
    q_counter = 0

    for ch_ar, ch_items in by_ch.items():
        ch_hdr = Table([[Paragraph(pdf_safe(ch_ar, doc.width - 24, "ClipSATArabicBold", 13), S_SEC)]], colWidths=[doc.width])
        ch_hdr.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), HexColor(BG_SOFT)),
            ("LINEBELOW", (0, 0), (-1, -1), 1.2, HexColor(INDIGO)),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ]))
        story.append(ch_hdr)
        story.append(Spacer(1, 0.08 * inch))

        for it in ch_items:
            q_counter += 1
            # Emit rule callout once when encountered
            rid = it.get("_rule_id")
            if rid and rid not in seen_rules and it.get("rule_title_ar"):
                seen_rules.add(rid)
                r_title = it.get("rule_title_ar") or ""
                r_body = it.get("rule_body_ar") or ""
                if r_title or r_body:
                    r_cells = [[Paragraph(pdf_safe(r_title, doc.width - 24, "ClipSATArabicBold", 11), S_RULE_T)]]
                    if r_body:
                        r_cells.append([Paragraph(pdf_safe(r_body, doc.width - 24, "ClipSATArabic", 9.8), S_RULE_B)])
                    r_tbl = Table(r_cells, colWidths=[doc.width])
                    r_tbl.setStyle(TableStyle([
                        ("BACKGROUND", (0, 0), (-1, -1), HexColor(RULE_BG)),
                        ("BOX", (0, 0), (-1, -1), 0.7, HexColor(INDIGO)),
                        ("TOPPADDING", (0, 0), (-1, -1), 5),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                        ("LEFTPADDING", (0, 0), (-1, -1), 8),
                    ]))
                    story.append(KeepTogether([r_tbl, Spacer(1, 0.08 * inch)]))

            q_parts = []
            stem_txt = it.get("text_ar") or it.get("text") or ""
            q_parts.append(Paragraph(pdf_safe(f"س{q_counter}: {stem_txt}", doc.width - 12, "ClipSATArabic", 10.2), S_STEM))

            png_bytes = decode_fig_png(it)
            if png_bytes:
                try:
                    fig_meta = it.get("fig") or {}
                    w_px = float(fig_meta.get("w") or 240)
                    h_px = float(fig_meta.get("h") or 160)
                    max_w = min(2.8 * inch, doc.width * 0.75)
                    scale = min(max_w / max(w_px, 1), (1.9 * inch) / max(h_px, 1))
                    q_parts.append(Spacer(1, 0.04 * inch))
                    q_parts.append(RLImage(io.BytesIO(png_bytes), width=w_px * scale, height=h_px * scale, hAlign="CENTER"))
                except Exception:
                    pass

            if it.get("isQC") and (it.get("qc_col_a_ar") or it.get("qc_col_a")):
                col_a = it.get("qc_col_a_ar") or it.get("qc_col_a") or ""
                col_b = it.get("qc_col_b_ar") or it.get("qc_col_b") or ""
                qc_w = doc.width * 0.45 - 16
                qc_tbl = Table(
                    [
                        [Paragraph(pdf_safe("القيمة الثانية", qc_w, "ClipSATArabicBold", 9.5), S_QC_HDR), Paragraph(pdf_safe("القيمة الأولى", qc_w, "ClipSATArabicBold", 9.5), S_QC_HDR)],
                        [Paragraph(pdf_safe(col_b, qc_w, "ClipSATArabic", 10), S_QC_VAL), Paragraph(pdf_safe(col_a, qc_w, "ClipSATArabic", 10), S_QC_VAL)],
                    ],
                    colWidths=[doc.width * 0.45, doc.width * 0.45],
                )
                qc_tbl.setStyle(TableStyle([
                    ("GRID", (0, 0), (-1, -1), 0.7, HexColor(BORDER)),
                    ("BACKGROUND", (0, 0), (-1, 0), HexColor(BG_SOFT)),
                    ("TOPPADDING", (0, 0), (-1, -1), 4),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ]))
                q_parts.append(Spacer(1, 0.05 * inch))
                q_parts.append(qc_tbl)

            choices = it.get("choices_ar") or it.get("choices") or []
            if len(choices) >= 4:
                # 2x2 RTL table: right column = أ / ج, left column = ب / د
                opt_w = doc.width * 0.5 - 18
                c0 = pdf_safe(f"{AR_LETTERS[0]}) {choices[0]}", opt_w, "ClipSATArabic", 9.8)
                c1 = pdf_safe(f"{AR_LETTERS[1]}) {choices[1]}", opt_w, "ClipSATArabic", 9.8)
                c2 = pdf_safe(f"{AR_LETTERS[2]}) {choices[2]}", opt_w, "ClipSATArabic", 9.8)
                c3 = pdf_safe(f"{AR_LETTERS[3]}) {choices[3]}", opt_w, "ClipSATArabic", 9.8)
                opt_tbl = Table(
                    [
                        [Paragraph(c1, S_OPT), Paragraph(c0, S_OPT)],
                        [Paragraph(c3, S_OPT), Paragraph(c2, S_OPT)],
                    ],
                    colWidths=[doc.width * 0.5, doc.width * 0.5],
                )
                opt_tbl.setStyle(TableStyle([
                    ("TOPPADDING", (0, 0), (-1, -1), 2),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ]))
                q_parts.append(Spacer(1, 0.03 * inch))
                q_parts.append(opt_tbl)
            else:
                for ci, c in enumerate(choices):
                    lbl = AR_LETTERS[ci] if ci < len(AR_LETTERS) else str(ci + 1)
                    q_parts.append(Paragraph(pdf_safe(f"{lbl}) {c}", doc.width - 16, "ClipSATArabic", 9.8), S_OPT))

            q_parts.append(Spacer(1, 0.08 * inch))
            story.append(KeepTogether(q_parts))

    # Answer Key & Worked Solutions Section
    story.append(PageBreak())
    ak_hdr = Table([[Paragraph(pdf_safe("مفتاح الإجابات والحلول التفصيلية الكاملة", doc.width - 24, "ClipSATArabicBold", 13), S_SEC)]], colWidths=[doc.width])
    ak_hdr.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), HexColor(RULE_BG)),
        ("LINEBELOW", (0, 0), (-1, -1), 1.4, HexColor(INDIGO)),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(ak_hdr)
    story.append(Spacer(1, 0.1 * inch))

    for i, it in enumerate(items, start=1):
        ans_idx = it.get("answer", 0)
        ans_ltr = AR_LETTERS[ans_idx] if isinstance(ans_idx, int) and 0 <= ans_idx < len(AR_LETTERS) else "أ"
        sol_txt = it.get("sol_ar") or it.get("sol") or ""
        line = f"س{i} [{ans_ltr}]: {sol_txt}" if sol_txt else f"س{i}: الإجابة الصحيحة ({ans_ltr})"
        story.append(Paragraph(pdf_safe(line, doc.width - 12, "ClipSATArabic", 9.5), S_SOL))
        story.append(Spacer(1, 0.04 * inch))

    doc.build(
        story,
        onFirstPage=lambda c, d: _draw_page_chrome(c, d, title_ar),
        onLaterPages=lambda c, d: _draw_page_chrome(c, d, title_ar),
    )


def _set_rtl_para(p):
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    pPr = p._p.get_or_add_pPr()
    bidi = OxmlElement("w:bidi")
    pPr.append(bidi)


def _add_rtl_run(p, text: str, bold: bool = False, size: int = 11, color: RGBColor | None = None):
    r = p.add_run(clean_ar_text(text))
    r.font.name = "Arial"
    r.font.size = Pt(size)
    r.bold = bold
    if color:
        r.font.color.rgb = color
    rPr = r._r.get_or_add_rPr()
    rtl = OxmlElement("w:rtl")
    rPr.append(rtl)
    return r


def build_docx_ar(out_path: str, idx_data: dict, items: list[dict], track: str) -> None:
    doc = Document()
    sectPr = doc.sections[0]._sectPr
    bidi_sec = OxmlElement("w:bidi")
    sectPr.append(bidi_sec)

    title_ar = clean_ar_text(idx_data.get("title_ar") or idx_data.get("title") or track)
    sub_ar = clean_ar_text(idx_data.get("subtitle_ar") or idx_data.get("subtitle") or "")
    track_ar = "اختبار القدرات العامة (القسم الكمي) — قياس" if track == "qudrat" else "الاختبار التحصيلي العلمي (الرياضيات) — قياس"

    p_tr = doc.add_paragraph()
    p_tr.alignment = WD_ALIGN_PARAGRAPH.CENTER
    _add_rtl_run(p_tr, track_ar, bold=True, size=12, color=RGBColor(0x47, 0x55, 0x69))

    p_ti = doc.add_paragraph()
    p_ti.alignment = WD_ALIGN_PARAGRAPH.CENTER
    _add_rtl_run(p_ti, title_ar, bold=True, size=18, color=RGBColor(0x13, 0x22, 0x38))

    if sub_ar:
        p_sub = doc.add_paragraph()
        p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
        _add_rtl_run(p_sub, sub_ar, bold=False, size=11, color=RGBColor(0x47, 0x55, 0x69))

    p_meta = doc.add_paragraph()
    p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    _add_rtl_run(
        p_meta,
        f"منصة ClipSAT · الأستاذ محمد عبدالله · {len(items)} سؤالًا · {idx_data.get('figCount', 0)} رسمًا توضيحيًا",
        bold=False,
        size=10,
        color=RGBColor(0x1E, 0x3A, 0x6E),
    )

    last_ch = None
    seen_rules: set[str] = set()
    for q_num, it in enumerate(items, start=1):
        ch_ar = clean_ar_text(it["_chapter_ar"])
        if ch_ar != last_ch:
            last_ch = ch_ar
            ph = doc.add_paragraph()
            _set_rtl_para(ph)
            ph.paragraph_format.space_before = Pt(12)
            ph.paragraph_format.space_after = Pt(4)
            _add_rtl_run(ph, ch_ar, bold=True, size=14, color=RGBColor(0x1E, 0x3A, 0x6E))

        rid = it.get("_rule_id")
        if rid and rid not in seen_rules and it.get("rule_title_ar"):
            seen_rules.add(rid)
            pr = doc.add_paragraph()
            _set_rtl_para(pr)
            _add_rtl_run(pr, f"📘 {it.get('rule_title_ar')}", bold=True, size=11, color=RGBColor(0x1E, 0x3A, 0x6E))
            if it.get("rule_body_ar"):
                pb = doc.add_paragraph()
                _set_rtl_para(pb)
                _add_rtl_run(pb, it.get("rule_body_ar"), bold=False, size=10)

        pq = doc.add_paragraph()
        _set_rtl_para(pq)
        pq.paragraph_format.space_before = Pt(6)
        _add_rtl_run(pq, f"س{q_num}: ", bold=True, size=11, color=RGBColor(0x1E, 0x3A, 0x6E))
        _add_rtl_run(pq, it.get("text_ar") or it.get("text") or "", bold=False, size=11)

        png_bytes = decode_fig_png(it)
        if png_bytes:
            try:
                p_img = doc.add_paragraph()
                p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
                r_img = p_img.add_run()
                r_img.add_picture(io.BytesIO(png_bytes), width=Inches(2.6))
            except Exception:
                pass

        if it.get("isQC") and (it.get("qc_col_a_ar") or it.get("qc_col_a")):
            p_qc = doc.add_paragraph()
            _set_rtl_para(p_qc)
            _add_rtl_run(
                p_qc,
                f"القيمة الأولى: {it.get('qc_col_a_ar') or it.get('qc_col_a')}   |   القيمة الثانية: {it.get('qc_col_b_ar') or it.get('qc_col_b')}",
                bold=True,
                size=10.5,
                color=RGBColor(0x92, 0x40, 0x0E),
            )

        choices = it.get("choices_ar") or it.get("choices") or []
        if choices:
            p_ch = doc.add_paragraph()
            _set_rtl_para(p_ch)
            parts = [f"{AR_LETTERS[ci] if ci < len(AR_LETTERS) else ci + 1}) {clean_ar_text(c)}" for ci, c in enumerate(choices)]
            _add_rtl_run(p_ch, "     ".join(parts), bold=False, size=10.5)

    doc.add_page_break()
    pak = doc.add_paragraph()
    _set_rtl_para(pak)
    _add_rtl_run(pak, "مفتاح الإجابات والحلول التفصيلية", bold=True, size=15, color=RGBColor(0x1E, 0x3A, 0x6E))

    for i, it in enumerate(items, start=1):
        ans_idx = it.get("answer", 0)
        ans_ltr = AR_LETTERS[ans_idx] if isinstance(ans_idx, int) and 0 <= ans_idx < len(AR_LETTERS) else "أ"
        sol_txt = it.get("sol_ar") or it.get("sol") or ""
        ps = doc.add_paragraph()
        _set_rtl_para(ps)
        _add_rtl_run(ps, f"س{i} [{ans_ltr}]: ", bold=True, size=10.5, color=RGBColor(0x16, 0x65, 0x34))
        _add_rtl_run(ps, sol_txt or f"الإجابة الصحيحة {ans_ltr}", bold=False, size=10.5)

    doc.save(out_path)


BOOKS = [
    ("qudrat", "q1", "Qudrat_1_GAT_AR_ClipSAT"),
    ("qudrat", "q2", "Qudrat_2_GAT_AR_ClipSAT"),
    ("qudrat", "q3", "Qudrat_3_GAT_AR_ClipSAT"),
    ("qudrat", "q4", "Qudrat_4_GAT_AR_ClipSAT"),
    ("qudrat", "q5", "Qudrat_5_GAT_AR_ClipSAT"),
    ("qudrat", "q6", "Qudrat_6_GAT_AR_ClipSAT"),
    ("qudrat", "q7", "Qudrat_7_GAT_AR_ClipSAT"),
    ("tahsili", "p1", "Tahsili_Math_Part1_AR_ClipSAT"),
    ("tahsili", "p2", "Tahsili_Math_Part2_AR_ClipSAT"),
    ("tahsili", "p3", "Tahsili_Math_Part3_AR_ClipSAT"),
    ("tahsili", "p4", "Tahsili_Math_Part4_AR_ClipSAT"),
]


def main():
    for track, pack_id, base_name in BOOKS:
        out_dir = os.path.join(ROOT, "public", "downloads", track, "bank-packs")
        idx_data, items, rules_by_id = load_pack(track, pack_id)
        pdf_path = os.path.join(out_dir, f"{base_name}.pdf")
        docx_path = os.path.join(out_dir, f"{base_name}.docx")
        build_pdf_ar(pdf_path, idx_data, items, rules_by_id, track)
        build_docx_ar(docx_path, idx_data, items, track)
        print(f"✓ {track}/{base_name}: PDF={os.path.getsize(pdf_path)//1024} KB, DOCX={os.path.getsize(docx_path)//1024} KB ({len(items)} Qs)")


if __name__ == "__main__":
    main()
