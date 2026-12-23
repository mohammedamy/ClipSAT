#!/usr/bin/env python3
"""
ClipSAT Digital SAT Reading & Writing Question Bank Converter (ALL EASY, ALL MEDIUM, ALL HARD).

Converts the three official-format SAT Reading & Writing question bank PDFs into:
  1. Virtualized Web CBT shard packs under `public/downloads/satrw/bank-packs/cbt/`:
     - `{tier}-index.json` (metadata + answers + domain/skill index)
     - `{tier}-{00..NN}.json` (25-item shards with 2x Retina 16-color PNG crops)
  2. Compact Offline Android CBT shard packs under `public/downloads/satrw/bank-packs/cbt-lite/`:
     - `{tier}-index.json` + `{tier}-{00..NN}.json` (50-item shards using structured HTML prose
       + 2x PNG crops automatically retained whenever a question contains a table/chart/graph)
  3. Six ClipSAT-branded vector PDFs under `public/downloads/satrw/bank-packs/`:
     - `clipsat-satrw-all-{easy|medium|hard}-practice.pdf` (spoiler-free student practice)
     - `clipsat-satrw-all-{easy|medium|hard}-answerkey.pdf` (quick grid + full vector rationales)

Important: Must be run with `/usr/bin/python3` (has PyMuPDF `fitz`, Pillow `PIL`, `numpy`).
"""

import base64
import html as html_mod
import io
import json
import os
import re
import sys
import time

import fitz  # PyMuPDF
import numpy as np
from PIL import Image


# ── Paths & Brand Palette (matches build_sat_bank_cbt_and_pdfs.py) ────────────
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_DIR = "/Users/mohammedamy/Downloads"
OUT_DIR = os.path.join(ROOT_DIR, "public", "downloads", "satrw", "bank-packs")
CBT_DIR = os.path.join(OUT_DIR, "cbt")
CBT_LITE_DIR = os.path.join(OUT_DIR, "cbt-lite")
LOGO_PATH = os.path.join(ROOT_DIR, "clipsat-mark.png")

TIERS = [
    {
        "tier": "easy",
        "filename": "SAT English Easy.pdf",
        "label": "All Easy",
        "cbtTitle": "Digital SAT® Reading & Writing Bank — ALL EASY",
        "pdfTitle": "Digital SAT Reading & Writing — Practice Question Bank (All Easy)",
    },
    {
        "tier": "medium",
        "filename": "SAT English Medium.pdf",
        "label": "All Medium",
        "cbtTitle": "Digital SAT® Reading & Writing Bank — ALL MEDIUM",
        "pdfTitle": "Digital SAT Reading & Writing — Practice Question Bank (All Medium)",
    },
    {
        "tier": "hard",
        "filename": "SAT English Hard.pdf",
        "label": "All Hard",
        "cbtTitle": "Digital SAT® Reading & Writing Bank — ALL HARD",
        "pdfTitle": "Digital SAT Reading & Writing — Practice Question Bank (All Hard)",
    },
]

DOMAINS = [
    "Information and Ideas",
    "Craft and Structure",
    "Expression of Ideas",
    "Standard English Conventions",
]

DOMAIN_SHORT = {
    "Information and Ideas": "Information & Ideas",
    "Craft and Structure": "Craft & Structure",
    "Expression of Ideas": "Expression of Ideas",
    "Standard English Conventions": "Standard English Conventions",
}

SHARD_SIZE = 25
LITE_SHARD_SIZE = 50

# Brand RGB tuples (0..1)
C_INK = (14 / 255.0, 23 / 255.0, 38 / 255.0)
C_INDIGO = (30 / 255.0, 58 / 255.0, 110 / 255.0)
C_INDIGO2 = (43 / 255.0, 91 / 255.0, 168 / 255.0)
C_AMBER = (200 / 255.0, 144 / 255.0, 42 / 255.0)
C_AMBER_TEXT = (138 / 255.0, 96 / 255.0, 23 / 255.0)
C_CURVE = (14 / 255.0, 159 / 255.0, 143 / 255.0)
C_GREEN = (47 / 255.0, 107 / 255.0, 79 / 255.0)
C_BORDER = (221 / 255.0, 228 / 255.0, 240 / 255.0)
C_BG_SOFT = (248 / 255.0, 250 / 255.0, 252 / 255.0)
C_BG_KEY = (240 / 255.0, 253 / 255.0, 244 / 255.0)
C_MUTED = (90 / 255.0, 101 / 255.0, 119 / 255.0)

PAGE_W = 612.0
PAGE_H = 792.0
MARGIN_L = 54.0
MARGIN_R = 54.0
BODY_W = PAGE_W - MARGIN_L - MARGIN_R  # 504pt
FOOTER_Y_RULE = 750.0
FOOTER_Y_TEXT = 762.0
FOOTER_TEXT = "© ClipSAT — clipsat.org | All Rights Reserved"

# Uniform vector embed scale so typography across all questions has consistent ~9.5-10pt size
VEC_X_CLIP_L = 16.0
VEC_X_CLIP_R = 596.0
VEC_W_CLIP = VEC_X_CLIP_R - VEC_X_CLIP_L  # 580pt
VEC_X_INDENT = 78.0
VEC_TARGET_W = PAGE_W - MARGIN_R - VEC_X_INDENT  # 480pt
VEC_SCALE = VEC_TARGET_W / VEC_W_CLIP  # ~0.8276


# ── Parsing Helpers ───────────────────────────────────────────────────────────
def normalize_domain(raw_dom):
    s = re.sub(r"\s+", " ", raw_dom or "").strip()
    low = s.lower()
    if "information" in low:
        return "Information and Ideas"
    if "craft" in low or "structure" in low:
        return "Craft and Structure"
    if "expression" in low:
        return "Expression of Ideas"
    if "convention" in low or "standard" in low:
        return "Standard English Conventions"
    return s


def parse_header_meta(page):
    words = page.get_text("words")
    dom_words = [
        w for w in words if 250.0 <= w[0] < 368.0 and 72.0 <= w[1] <= 116.0
    ]
    sk_words = [
        w for w in words if 368.0 <= w[0] < 482.0 and 72.0 <= w[1] <= 116.0
    ]
    dom_words.sort(key=lambda w: (round(w[1], 1), w[0]))
    sk_words.sort(key=lambda w: (round(w[1], 1), w[0]))
    domain = normalize_domain(" ".join(w[4] for w in dom_words))
    skill = re.sub(r"\s+", " ", " ".join(w[4] for w in sk_words)).strip()
    if domain not in DOMAINS:
        raise RuntimeError("Unexpected domain %r on page" % (domain,))
    if not skill:
        raise RuntimeError("Missing skill on page")
    return domain, skill


def parse_question_answer(full_text, qid):
    ca_m = re.search(r"(?:^|\n)Correct Answer:\s*([^\n]*)", full_text)
    ca_raw = ca_m.group(1).strip() if ca_m else ""
    letter = ca_raw[:1].upper() if ca_raw and ca_raw[:1].upper() in ("A", "B", "C", "D") else ""
    if not letter:
        m_ch = re.search(r"Choice\s+([ABCD])\s+is\s+the\s+best\s+answer|Choice\s+([ABCD])\s+is\s+correct", full_text)
        if m_ch:
            letter = m_ch.group(1) or m_ch.group(2)
    if letter not in ("A", "B", "C", "D"):
        raise RuntimeError("Unresolved MCQ answer for %s (ca_raw=%r)" % (qid, ca_raw))
    return "mcq", {"answer": ord(letter) - ord("A")}


def find_page_markers(page, is_first_page=True):
    """Locate left-aligned structural markers on a source PDF page.
    Left column markers sit at x0 ~ 18.0pt, whereas choice body text starts at x0 >= 28.0pt."""
    words = page.get_text("words")
    words.sort(key=lambda w: (round(w[1], 1), w[0]))
    min_y = 115.0 if is_first_page else 10.0
    out = {
        "question": None,
        "answer": None,
        "choices": {},
        "correct": None,
        "rationale": None,
    }
    n_words = len(words)
    for idx, w in enumerate(words):
        x0, y0, x1, y1, txt = w[0], w[1], w[2], w[3], w[4]
        if x0 >= 24.0 or y0 < min_y:
            continue
        if is_first_page and txt == "Question" and y0 > 105.0 and out["question"] is None:
            out["question"] = (x0, y0, x1, y1)
        elif txt == "Answer" and out["answer"] is None and out["rationale"] is None:
            out["answer"] = (x0, y0, x1, y1)
        elif txt in ("A.", "B.", "C.", "D.") and out["correct"] is None and out["rationale"] is None:
            if txt not in out["choices"]:
                out["choices"][txt] = (x0, y0, x1, y1)
        elif txt == "Correct" and out["correct"] is None:
            # Verify this is "Correct Answer:" heading, not a choice/passage line starting with "Correct"
            has_answer_next = False
            for j in range(idx + 1, min(n_words, idx + 4)):
                if abs(words[j][1] - y0) <= 4.0 and words[j][4].startswith("Answer"):
                    has_answer_next = True
                    break
            if has_answer_next:
                out["correct"] = (x0, y0, x1, y1)
        elif txt == "Rationale" and out["rationale"] is None:
            out["rationale"] = (x0, y0, x1, y1)

    # Synthesize missing "D." marker when source College Board PDF omitted it (e.g. e3bbf2bf bullet typo)
    if (
        "A." in out["choices"]
        and "B." in out["choices"]
        and "C." in out["choices"]
        and "D." not in out["choices"]
        and (out["correct"] is not None or out["rationale"] is not None)
    ):
        c_bot = out["choices"]["C."][3]
        stop_y = out["correct"][1] if out["correct"] is not None else out["rationale"][1]
        cand_blocks = [
            b for b in page.get_text("blocks")
            if b[6] == 0 and str(b[4]).strip() and b[1] >= c_bot + 1.5 and b[3] <= stop_y - 2.0
        ]
        cand_blocks.sort(key=lambda b: (b[1], b[0]))
        if cand_blocks:
            b = cand_blocks[0]
            dx_mask = max(26.0, float(b[0]) - 2.0)
            dy_bot = min(float(b[3]), float(b[1]) + 12.0)
            out["choices"]["D."] = (18.0, float(b[1]), dx_mask, dy_bot)
            out["synthesized_d"] = (18.0, float(b[1]), float(b[0]), dy_bot)
    return out


# ── Image Cropping & Quantization for CBT Shards ──────────────────────────────
def _pil_to_data_uri(im):
    pal = im.quantize(colors=16, method=Image.MEDIANCUT)
    buf = io.BytesIO()
    pal.save(buf, format="PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return "data:image/png;base64," + b64


def _trim_ink(arr, pad=6, keep_left=False):
    mask = arr < 248
    if not mask.any():
        return None
    ys, xs = np.where(mask)
    h, w = arr.shape
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(h, int(ys.max()) + 1 + pad)
    x0 = 0 if keep_left else max(0, int(xs.min()) - pad)
    x1 = min(w, int(xs.max()) + 1 + pad)
    return arr[y0:y1, x0:x1], (x0, y0, x1, y1)


def _find_split_y(arr, y_low, y_high):
    h = arr.shape[0]
    lo = max(0, min(h - 1, int(y_low)))
    hi = max(lo + 1, min(h, int(y_high)))
    band = arr[lo:hi, :]
    row_mins = band.min(axis=1)
    white_rows = np.where(row_mins >= 250)[0]
    if len(white_rows) > 0:
        return lo + int(white_rows[len(white_rows) // 2])
    return lo + int(np.argmax(band.mean(axis=1)))


def _detect_stem_visual(doc, q_meta, page_markers):
    """Return True if the question stem contains a table, bar/line chart, or embedded image."""
    for idx_in_q, pno in enumerate(q_meta["pages"]):
        page = doc[pno]
        mk = page_markers[idx_in_q]
        y_top = (mk["question"][3] + 2.0) if (idx_in_q == 0 and mk["question"]) else 18.0
        y_bot = 776.0
        stopped = False
        if mk["answer"] is not None:
            y_bot = mk["answer"][1] - 3.0
            stopped = True
        elif mk["correct"] is not None:
            y_bot = mk["correct"][1] - 3.0
            stopped = True
        elif mk["rationale"] is not None:
            y_bot = mk["rationale"][1] - 3.0
            stopped = True

        if y_bot > y_top + 10.0:
            if page.get_images():
                return True
            tall_or_box = 0
            wide_rules = 0
            for d in page.get_drawings():
                r = d.get("rect")
                if not r:
                    continue
                if r.y1 < y_top or r.y0 > y_bot:
                    continue
                if r.width > 580.0 and r.height > 740.0:
                    continue
                # Ignore outlined character glyphs (width <= 16pt, height <= 13pt) and short underlines
                if (r.width > 20.0 and r.height > 15.0) or (r.width <= 4.0 and r.height > 18.0):
                    tall_or_box += 1
                elif r.width > 120.0 and r.height <= 3.5:
                    wide_rules += 1
            if tall_or_box >= 2 or wide_rules >= 3:
                return True
        if stopped:
            break
    return False


def _render_region_spans_html(doc, q_meta, page_markers, region_kind):
    """Extract clean HTML for 'stem', 'choices', or 'rationale' from PyMuPDF text dict."""
    # Collect spans per logical line across pages within the requested region
    lines_out = []  # list of (y_abs, x0, html_str, is_blank_sep)
    y_acc = 0.0

    # First locate region boundaries in stitched PDF coordinates (72dpi)
    ans_abs = None
    corr_abs = None
    rat_abs = None
    choice_abs = {}  # 'A.' -> (y_abs, x1)

    page_y_bases = []
    for idx_in_q, pno in enumerate(q_meta["pages"]):
        mk = page_markers[idx_in_q]
        clip_top = (mk["question"][3] + 1.0) if (idx_in_q == 0 and mk["question"]) else 18.0
        clip_bot = 776.0
        page_y_bases.append((pno, clip_top, clip_bot, y_acc))
        if mk["answer"] and ans_abs is None:
            ans_abs = y_acc + (mk["answer"][1] - clip_top)
        for lbl, r in mk["choices"].items():
            if lbl not in choice_abs:
                choice_abs[lbl] = (y_acc + (r[1] - clip_top), r[2])
        if mk["correct"] and corr_abs is None:
            corr_abs = y_acc + (mk["correct"][1] - clip_top)
        if mk["rationale"] and rat_abs is None:
            rat_abs = y_acc + (mk["rationale"][3] - clip_top)
        y_acc += (clip_bot - clip_top)

    if region_kind == "stem":
        y_min = 0.0
        y_max = (ans_abs - 2.0) if ans_abs is not None else ((corr_abs - 2.0) if corr_abs is not None else y_acc)
    elif region_kind == "rationale":
        y_min = (rat_abs + 1.0) if rat_abs is not None else ((corr_abs + 14.0) if corr_abs is not None else y_acc)
        y_max = y_acc
    else:
        y_min = (ans_abs + 10.0) if ans_abs is not None else 0.0
        y_max = (corr_abs - 3.0) if corr_abs is not None else ((rat_abs - 18.0) if rat_abs is not None else y_acc)

    # Gather horizontal underline segments per page for stem underline detection
    def _get_underlines(page, clip_top, clip_bot):
        uls = []
        for d in page.get_drawings():
            r = d.get("rect")
            if not r:
                continue
            if r.y0 < clip_top or r.y1 > clip_bot:
                continue
            if r.height <= 2.2 and 8.0 <= r.width <= 320.0:
                uls.append((r.x0, r.y0, r.x1, r.y1))
        return uls

    raw_lines = []
    for pno, clip_top, clip_bot, y_base in page_y_bases:
        # Quick skip if this page doesn't overlap [y_min, y_max]
        if y_base + (clip_bot - clip_top) < y_min or y_base > y_max:
            continue
        page = doc[pno]
        uls = _get_underlines(page, clip_top, clip_bot) if region_kind == "stem" else []
        d = page.get_text("dict", clip=fitz.Rect(14.0, clip_top, 598.0, clip_bot))
        for blk in d.get("blocks", []):
            if blk.get("type") != 0:
                continue
            for ln in blk.get("lines", []):
                lb = ln.get("bbox", (0, 0, 0, 0))
                ly_mid = y_base + ((lb[1] + lb[3]) * 0.5 - clip_top)
                if ly_mid < y_min or ly_mid > y_max:
                    continue
                parts = []
                for sp in ln.get("spans", []):
                    t = sp.get("text", "")
                    if not t:
                        continue
                    sb = sp.get("bbox", (0, 0, 0, 0))
                    flags = sp.get("flags", 0)
                    font_l = (sp.get("font") or "").lower()
                    is_bold = bool(flags & 16) or ("bold" in font_l)
                    is_ital = bool(flags & 2) or ("italic" in font_l) or ("oblique" in font_l)
                    is_ul = False
                    if uls and t.strip():
                        sx0, sy0, sx1, sy1 = sb
                        for ux0, uy0, ux1, uy1 in uls:
                            if (sy1 - 2.0) <= uy0 <= (sy1 + 4.5) and min(sx1, ux1) - max(sx0, ux0) > min(8.0, (sx1 - sx0) * 0.45):
                                is_ul = True
                                break
                    esc = html_mod.escape(t)
                    if is_ul:
                        esc = "<u>" + esc + "</u>"
                    if is_bold:
                        esc = "<strong>" + esc + "</strong>"
                    if is_ital:
                        esc = "<em>" + esc + "</em>"
                    parts.append(esc)
                joined = "".join(parts).strip()
                if joined:
                    raw_lines.append((y_base + (lb[1] - clip_top), y_base + (lb[3] - clip_top), lb[0], joined))

    if region_kind == "choices":
        # Bucket lines into A, B, C, D by choice_abs y-thresholds
        labels = ["A.", "B.", "C.", "D."]
        if len(choice_abs) != 4:
            return None
        ys = [choice_abs[l][0] for l in labels]
        buckets = [[], [], [], []]
        for ly0, ly1, lx0, lhtml in raw_lines:
            # Skip standalone "Answer" heading
            if re.fullmatch(r"(?:<strong>)?Answer(?:</strong>)?", lhtml.strip()):
                continue
            ym = 0.5 * (ly0 + ly1)
            ci = 0
            if ym >= ys[3] - 4.0:
                ci = 3
            elif ym >= ys[2] - 4.0:
                ci = 2
            elif ym >= ys[1] - 4.0:
                ci = 1
            else:
                ci = 0
            # Strip leading A. / B. / C. / D. marker if at line start
            cleaned = re.sub(r"^(?:<(?:strong|b)>)?\s*[ABCD]\.\s*(?:</(?:strong|b)>)?\s*", "", lhtml)
            if cleaned.strip():
                buckets[ci].append(cleaned.strip())
        out_choices = [" ".join(b).strip() for b in buckets]
        if any(not c for c in out_choices):
            return None
        return out_choices

    # Merge lines into paragraphs (gap > 6.5pt or bullet/indent change -> new paragraph)
    if not raw_lines:
        return ""
    raw_lines.sort(key=lambda r: (round(r[0], 1), r[2]))
    paras = []
    cur_p = [raw_lines[0][3]]
    prev_y1 = raw_lines[0][1]
    prev_x0 = raw_lines[0][2]
    for ly0, ly1, lx0, lhtml in raw_lines[1:]:
        gap = ly0 - prev_y1
        is_bullet = bool(re.match(r"^(?:<(?:strong|em|u)>)*[•▪◦\-\u2022]", lhtml))
        is_indent_shift = abs(lx0 - prev_x0) > 14.0
        if gap > 6.8 or is_bullet or (is_indent_shift and gap > 2.5):
            paras.append(" ".join(cur_p))
            cur_p = [lhtml]
        else:
            cur_p.append(lhtml)
        prev_y1 = max(prev_y1, ly1)
        prev_x0 = lx0
    if cur_p:
        paras.append(" ".join(cur_p))

    html_paras = []
    for p in paras:
        # Clean accidental space before punctuation from split PDF spans
        p = re.sub(r"\s+([,.;:?!])", r"\1", p)
        p = re.sub(r"</u>\s*<u>", " ", p)
        p = re.sub(r"</em>\s*<em>", " ", p)
        p = re.sub(r"</strong>\s*<strong>", " ", p)
        if region_kind == "rationale":
            p = re.sub(r"\b(Choice\s+[ABCD]\s+is\s+(?:the\s+best\s+answer|correct|incorrect))", r"<strong>\1</strong>", p)
        html_paras.append("<p>" + p + "</p>")
    return "".join(html_paras)


def extract_cbt_images_and_lite(doc, q_meta):
    """Render stitched 2x Retina crops (Web) and compact structured HTML/figure asset (Android)."""
    pages = q_meta["pages"]
    scale = 2.0  # 144 DPI -> cssW = pxW / 2
    strips = []
    y_offset = 0.0
    page_markers = []
    stitched_markers = {
        "question_bot": 0.0,
        "answer_top": None,
        "choices": {},
        "correct_top": None,
        "rationale_bot": None,
    }

    for idx_in_q, pno in enumerate(pages):
        page = doc[pno]
        mk = find_page_markers(page, is_first_page=(idx_in_q == 0))
        page_markers.append(mk)
        if idx_in_q == 0:
            clip_top = (mk["question"][3] + 1.0) if mk["question"] else 135.0
        else:
            clip_top = 18.0
        clip_bot = 776.0
        clip = fitz.Rect(14.0, clip_top, 598.0, clip_bot)
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), clip=clip, alpha=False)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples).convert("L")
        arr = np.array(im)

        def to_stitched(rect_tuple):
            return (
                (rect_tuple[0] - 14.0) * scale,
                y_offset + (rect_tuple[1] - clip_top) * scale,
                (rect_tuple[2] - 14.0) * scale,
                y_offset + (rect_tuple[3] - clip_top) * scale,
            )

        if idx_in_q == 0 and mk["question"]:
            stitched_markers["question_bot"] = y_offset
        if mk["answer"] and stitched_markers["answer_top"] is None:
            stitched_markers["answer_top"] = to_stitched(mk["answer"])[1]
            stitched_markers["answer_bot"] = to_stitched(mk["answer"])[3]
        for lbl, r in mk["choices"].items():
            if lbl not in stitched_markers["choices"]:
                stitched_markers["choices"][lbl] = to_stitched(r)
        if mk["correct"] and stitched_markers["correct_top"] is None:
            stitched_markers["correct_top"] = to_stitched(mk["correct"])[1]
        if mk["rationale"] and stitched_markers["rationale_bot"] is None:
            stitched_markers["rationale_bot"] = to_stitched(mk["rationale"])[3]

        strips.append(arr)
        y_offset += arr.shape[0]

    max_w = max(s.shape[1] for s in strips)
    norm_strips = []
    for s in strips:
        if s.shape[1] < max_w:
            pad_arr = np.full((s.shape[0], max_w), 255, dtype=np.uint8)
            pad_arr[:, : s.shape[1]] = s
            norm_strips.append(pad_arr)
        else:
            norm_strips.append(s)
    canvas = np.vstack(norm_strips) if len(norm_strips) > 1 else norm_strips[0]
    total_h = canvas.shape[0]

    # 1. Stem crop
    if stitched_markers["answer_top"] is not None:
        stem_end = int(max(4, stitched_markers["answer_top"] - 4))
    elif stitched_markers["correct_top"] is not None:
        stem_end = int(max(4, stitched_markers["correct_top"] - 4))
    elif stitched_markers["rationale_bot"] is not None:
        stem_end = int(max(4, stitched_markers["rationale_bot"] - 22))
    else:
        stem_end = total_h

    stem_slice = canvas[0:stem_end, :]
    stem_trim = _trim_ink(stem_slice, pad=6, keep_left=False)
    if stem_trim is None:
        raise RuntimeError("Empty stem crop for %s" % (q_meta["id"],))
    stem_arr, stem_bb = stem_trim
    if stem_bb[0] > 50:
        left_x = max(0, stem_bb[0] - 24)
        stem_arr = stem_slice[stem_bb[1] : stem_bb[3], left_x : stem_bb[2]]
    stem_obj = {
        "src": _pil_to_data_uri(Image.fromarray(stem_arr)),
        "w": int(round(stem_arr.shape[1] / scale)),
        "h": int(round(stem_arr.shape[0] / scale)),
    }

    # 2. Choices crops (MCQ)
    ch_map = stitched_markers["choices"]
    if len(ch_map) != 4:
        raise RuntimeError("Missing 4 choice markers for %s (got %s)" % (q_meta["id"], list(ch_map.keys())))
    labels = ["A.", "B.", "C.", "D."]
    rects = [ch_map[l] for l in labels]
    end_choices = (
        int(stitched_markers["correct_top"] - 6)
        if stitched_markers["correct_top"] is not None
        else (
            int(stitched_markers["rationale_bot"] - 24)
            if stitched_markers["rationale_bot"] is not None
            else total_h
        )
    )
    y_top_a = max(0, int(rects[0][1] - 8))
    y_ab = _find_split_y(canvas, rects[0][3] - 2, rects[1][1] + 2)
    y_bc = _find_split_y(canvas, rects[1][3] - 2, rects[2][1] + 2)
    y_cd = _find_split_y(canvas, rects[2][3] - 2, rects[3][1] + 2)
    y_bot_d = min(total_h, max(int(rects[3][3] + 10), end_choices))
    bounds = [(y_top_a, y_ab), (y_ab, y_bc), (y_bc, y_cd), (y_cd, y_bot_d)]

    choices_out = []
    for idx_c, (cy0, cy1) in enumerate(bounds):
        lbl_rect = rects[idx_c]
        row_arr = canvas[cy0:cy1, :].copy()
        mask_x1 = min(row_arr.shape[1], int(lbl_rect[2] + 4))
        lbl_y_rel0 = max(0, int(lbl_rect[1] - cy0 - 6))
        lbl_y_rel1 = min(row_arr.shape[0], int(lbl_rect[3] - cy0 + 6))
        if lbl_y_rel1 > lbl_y_rel0:
            row_arr[lbl_y_rel0:lbl_y_rel1, :mask_x1] = 255
        c_trim = _trim_ink(row_arr, pad=4, keep_left=False)
        if c_trim is None:
            raise RuntimeError("Empty choice %s crop for %s" % (labels[idx_c], q_meta["id"]))
        c_arr, _ = c_trim
        choices_out.append(
            {
                "src": _pil_to_data_uri(Image.fromarray(c_arr)),
                "w": int(round(c_arr.shape[1] / scale)),
                "h": int(round(c_arr.shape[0] / scale)),
            }
        )

    # 3. Rationale crop
    if stitched_markers["rationale_bot"] is not None:
        rat_start = int(min(total_h - 4, stitched_markers["rationale_bot"] + 2))
    elif stitched_markers["correct_top"] is not None:
        rat_start = int(min(total_h - 4, stitched_markers["correct_top"] + 16))
    else:
        rat_start = stem_end
    rat_slice = canvas[rat_start:total_h, :]
    rat_trim = _trim_ink(rat_slice, pad=6, keep_left=False)
    if rat_trim is None:
        fallback_start = int(stitched_markers["correct_top"] or stem_end)
        rat_trim = _trim_ink(canvas[fallback_start:total_h, :], pad=6, keep_left=False)
    if rat_trim is None:
        raise RuntimeError("Empty rationale crop for %s" % (q_meta["id"],))
    rat_arr, _ = rat_trim
    sol_obj = {
        "src": _pil_to_data_uri(Image.fromarray(rat_arr)),
        "w": int(round(rat_arr.shape[1] / scale)),
        "h": int(round(rat_arr.shape[0] / scale)),
    }

    web_asset = {"stem": stem_obj, "choices": choices_out, "sol": sol_obj}

    # 4. Compact Offline Android asset (HTML prose + PNG crop ONLY for table/chart items)
    has_visual = _detect_stem_visual(doc, q_meta, page_markers)
    stem_html = "" if has_visual else _render_region_spans_html(doc, q_meta, page_markers, "stem")
    choices_text = _render_region_spans_html(doc, q_meta, page_markers, "choices")
    rat_html = _render_region_spans_html(doc, q_meta, page_markers, "rationale")

    lite_asset = {}
    if has_visual or not stem_html:
        # Downscale 1.35x for Android table/chart crops to stay super crisp & lightweight
        if stem_arr.shape[1] > 760:
            im_s = Image.fromarray(stem_arr)
            nw = int(round(stem_arr.shape[1] * 0.72))
            nh = int(round(stem_arr.shape[0] * 0.72))
            im_s = im_s.resize((nw, nh), Image.LANCZOS)
            lite_asset["stem"] = {
                "src": _pil_to_data_uri(im_s),
                "w": stem_obj["w"],
                "h": stem_obj["h"],
            }
        else:
            lite_asset["stem"] = stem_obj
    else:
        lite_asset["stemHtml"] = stem_html

    if choices_text and len(choices_text) == 4:
        lite_asset["choicesHtml"] = choices_text
    else:
        lite_asset["choices"] = choices_out

    if rat_html:
        lite_asset["ratHtml"] = rat_html
    else:
        lite_asset["sol"] = sol_obj

    return web_asset, lite_asset, has_visual


# ── ClipSAT Branded PDF Builder (Vector Redaction + show_pdf_page) ────────────
def _draw_footer(page, page_num):
    page.draw_line(
        fitz.Point(MARGIN_L, FOOTER_Y_RULE),
        fitz.Point(PAGE_W - MARGIN_R, FOOTER_Y_RULE),
        color=C_BORDER,
        width=0.6,
    )
    page.insert_text(
        fitz.Point(MARGIN_L, FOOTER_Y_TEXT),
        FOOTER_TEXT,
        fontsize=7.5,
        fontname="helv",
        color=C_MUTED,
    )
    right_txt = "clipsat.org  •  Page %d" % page_num
    tw = fitz.get_text_length(right_txt, fontname="helv", fontsize=7.5)
    page.insert_text(
        fitz.Point(PAGE_W - MARGIN_R - tw, FOOTER_Y_TEXT),
        right_txt,
        fontsize=7.5,
        fontname="helv",
        color=C_MUTED,
    )


def _draw_running_header(page, tier_label, is_answer_key):
    lbl = "ClipSAT Digital SAT Reading & Writing Practice Bank — %s" % tier_label
    if is_answer_key:
        lbl += " (Answer Key & Solutions)"
    page.insert_text(
        fitz.Point(MARGIN_L, 30.0),
        lbl,
        fontsize=7.5,
        fontname="helv",
        color=C_MUTED,
    )
    right = "clipsat.org"
    rw = fitz.get_text_length(right, fontname="helv", fontsize=7.5)
    page.insert_text(
        fitz.Point(PAGE_W - MARGIN_R - rw, 30.0),
        right,
        fontsize=7.5,
        fontname="helv",
        color=C_MUTED,
    )
    page.draw_line(
        fitz.Point(MARGIN_L, 36.0),
        fitz.Point(PAGE_W - MARGIN_R, 36.0),
        color=C_BORDER,
        width=0.5,
    )


def _draw_page1_header(page, title_text, sub_text, is_answer_key):
    y = 48.0
    page.insert_text(
        fitz.Point(MARGIN_L, y),
        title_text,
        fontsize=13.5,
        fontname="hebo",
        color=C_INK,
    )
    y += 15.0
    page.insert_text(
        fitz.Point(MARGIN_L, y),
        sub_text,
        fontsize=8.5,
        fontname="helv",
        color=C_MUTED,
    )
    if is_answer_key:
        y += 13.0
        page.insert_text(
            fitz.Point(MARGIN_L, y),
            "ANSWER KEY — QUICK REFERENCE GRID & COMPLETE WORKED RATIONALES",
            fontsize=8.5,
            fontname="hebo",
            color=C_AMBER,
        )
    if os.path.exists(LOGO_PATH):
        logo_w = 28.0
        logo_h = logo_w * 240.0 / 212.0
        logo_rect = fitz.Rect(
            PAGE_W - MARGIN_R - logo_w, 34.0, PAGE_W - MARGIN_R, 34.0 + logo_h
        )
        page.insert_image(logo_rect, filename=LOGO_PATH)

    rule_y = y + 12.0
    page.draw_line(
        fitz.Point(MARGIN_L, rule_y),
        fitz.Point(PAGE_W - MARGIN_R, rule_y),
        color=C_INDIGO,
        width=1.1,
    )
    return rule_y + 16.0


def _compute_content_bbox(page):
    rects = []
    for b in page.get_text("blocks"):
        if b[6] == 0 and str(b[4]).strip():
            rects.append(fitz.Rect(b[0], b[1], b[2], b[3]))
    for d in page.get_drawings():
        r = d.get("rect")
        if r and r.width > 0.2 and r.height > 0.2:
            if r.width < 595.0 or r.height < 760.0:
                rects.append(r)
    if not rects:
        return None
    u = fitz.Rect(rects[0])
    for r in rects[1:]:
        u |= r
    return u


def _redact_practice_slice(sub_doc, sub_pno, idx_in_q, mk, stop_reached):
    if stop_reached:
        return False, True
    p = sub_doc[sub_pno]
    redacted_any = False

    if idx_in_q == 0:
        y_top = (mk["question"][3] + 1.0) if mk["question"] else 135.0
        p.add_redact_annot(fitz.Rect(0, 0, PAGE_W, y_top))
        redacted_any = True

    if mk["answer"]:
        ax0, ay0, ax1, ay1 = mk["answer"]
        p.add_redact_annot(fitz.Rect(14.0, ay0 - 1.5, 65.0, ay1 + 1.5))
        redacted_any = True

    y_stop = None
    if mk["correct"] is not None:
        y_stop = mk["correct"][1] - 2.0
    elif mk["rationale"] is not None:
        y_stop = mk["rationale"][1] - 2.0

    new_stop = stop_reached
    if y_stop is not None:
        p.add_redact_annot(fitz.Rect(0, y_stop, PAGE_W, PAGE_H))
        redacted_any = True
        new_stop = True

    if mk.get("synthesized_d"):
        _, dy0, dx_text, dy1 = mk["synthesized_d"]
        if dx_text > 44.0:
            p.add_redact_annot(fitz.Rect(42.0, dy0 - 1.0, dx_text - 1.5, dy1 + 1.0))
            redacted_any = True

    if redacted_any:
        p.apply_redactions(images=2, graphics=1)

    if mk.get("synthesized_d"):
        _, dy0, _, _ = mk["synthesized_d"]
        p.insert_text(fitz.Point(18.1, dy0 + 7.5), "D.", fontsize=9.5, fontname="hebo", color=(0, 0, 0))

    bbox = _compute_content_bbox(p)
    return (bbox is not None and bbox.height > 2.0), new_stop


def _redact_rationale_slice(sub_doc, sub_pno, idx_in_q, mk, started):
    p = sub_doc[sub_pno]
    if not started:
        if mk["rationale"] is not None:
            y_cut = mk["rationale"][3] + 1.0
            p.add_redact_annot(fitz.Rect(0, 0, PAGE_W, y_cut))
            p.apply_redactions(images=2, graphics=1)
            bbox = _compute_content_bbox(p)
            return (bbox is not None and bbox.height > 2.0), True
        elif mk["correct"] is not None:
            y_cut = mk["correct"][3] + 1.0
            p.add_redact_annot(fitz.Rect(0, 0, PAGE_W, y_cut))
            p.apply_redactions(images=2, graphics=1)
            bbox = _compute_content_bbox(p)
            return (bbox is not None and bbox.height > 2.0), True
        return False, False
    else:
        bbox = _compute_content_bbox(p)
        return (bbox is not None and bbox.height > 2.0), True


def _format_answer_badge(q):
    return chr(ord("A") + q["answer"])


def _draw_question_badge_header(page, cy, qnum, q, tier_label, show_correct=False):
    page.insert_text(
        fitz.Point(MARGIN_L, cy + 10.0),
        str(qnum),
        fontsize=10.0,
        fontname="hebo",
        color=C_INDIGO,
    )
    x = VEC_X_INDENT
    t_col = C_CURVE if q["difficulty"] == "easy" else (C_AMBER_TEXT if q["difficulty"] == "hard" else C_INDIGO2)
    diff_tag = "[%s]" % tier_label
    page.insert_text(fitz.Point(x, cy + 9.0), diff_tag, fontsize=8.0, fontname="hebo", color=t_col)
    x += fitz.get_text_length(diff_tag, fontname="hebo", fontsize=8.0)

    sep = "  •  "
    page.insert_text(fitz.Point(x, cy + 9.0), sep, fontsize=8.0, fontname="helv", color=C_MUTED)
    x += fitz.get_text_length(sep, fontname="helv", fontsize=8.0)

    qtype_tag = "[MCQ]"
    page.insert_text(fitz.Point(x, cy + 9.0), qtype_tag, fontsize=8.0, fontname="hebo", color=C_INDIGO)
    x += fitz.get_text_length(qtype_tag, fontname="hebo", fontsize=8.0)

    dom_skill = "  •  %s — %s" % (DOMAIN_SHORT.get(q["domain"], q["domain"]), q["skill"])
    max_x = (PAGE_W - MARGIN_R - 115.0) if show_correct else (PAGE_W - MARGIN_R)
    while len(dom_skill) > 12 and x + fitz.get_text_length(dom_skill, fontname="helv", fontsize=8.0) > max_x:
        dom_skill = dom_skill[:-4] + "…"
    page.insert_text(fitz.Point(x, cy + 9.0), dom_skill, fontsize=8.0, fontname="helv", color=C_MUTED)

    if show_correct:
        ans_lbl = "Correct Answer: %s" % _format_answer_badge(q)
        aw = fitz.get_text_length(ans_lbl, fontname="hebo", fontsize=8.5)
        bx1 = PAGE_W - MARGIN_R
        bx0 = bx1 - aw - 12.0
        box_rect = fitz.Rect(bx0, cy - 1.0, bx1, cy + 13.0)
        page.draw_rect(box_rect, color=C_GREEN, fill=C_BG_KEY, width=0.7)
        page.insert_text(
            fitz.Point(bx0 + 6.0, cy + 9.0),
            ans_lbl,
            fontsize=8.5,
            fontname="hebo",
            color=C_GREEN,
        )


def _draw_section_banner(page, cy, part_num_roman, domain_name, q_count):
    page.draw_line(
        fitz.Point(MARGIN_L, cy),
        fitz.Point(PAGE_W - MARGIN_R, cy),
        color=C_BORDER,
        width=0.7,
    )
    cy += 16.0
    heading = "Part %s — %s (%d Questions)" % (
        part_num_roman,
        DOMAIN_SHORT.get(domain_name, domain_name),
        q_count,
    )
    page.insert_text(
        fitz.Point(MARGIN_L, cy),
        heading,
        fontsize=12.0,
        fontname="hebo",
        color=C_INK,
    )
    return cy + 16.0


def build_branded_pdfs_for_tier(src_doc, tier_cfg, ordered_questions):
    tier = tier_cfg["tier"]
    tier_label = tier_cfg["label"]
    total_q = len(ordered_questions)

    romans = ["I", "II", "III", "IV"]
    domain_counts = {d: sum(1 for q in ordered_questions if q["domain"] == d) for d in DOMAINS}

    BATCH_Q = 80
    prac_path = os.path.join(OUT_DIR, "clipsat-satrw-all-%s-practice.pdf" % tier)
    ak_path = os.path.join(OUT_DIR, "clipsat-satrw-all-%s-answerkey.pdf" % tier)

    prac_out = fitz.open()
    ak_out = fitz.open()

    # ── Page 1 Setup for Practice PDF ─────────────────────────────────────────
    p_page = prac_out.new_page(width=PAGE_W, height=PAGE_H)
    p_cy = _draw_page1_header(
        p_page,
        tier_cfg["pdfTitle"],
        "ClipSAT Printable Practice Suite (clipsat.org)  •  %d Questions (All MCQs)  •  Strictly No Calculator"
        % total_q,
        is_answer_key=False,
    )

    # ── Page 1 Setup + Quick Answer Reference Grid for Answer Key PDF ─────────
    a_page = ak_out.new_page(width=PAGE_W, height=PAGE_H)
    a_cy = _draw_page1_header(
        a_page,
        tier_cfg["pdfTitle"],
        "ClipSAT Printable Practice Suite (clipsat.org)  •  %d Questions (All MCQs)  •  4 Official R&W Domains"
        % total_q,
        is_answer_key=True,
    )

    a_page.insert_text(
        fitz.Point(MARGIN_L, a_cy),
        "Quick Reference Answer Key (Questions 1-%d)" % total_q,
        fontsize=11.0,
        fontname="hebo",
        color=C_INDIGO,
    )
    a_cy += 14.0

    cols = 5
    col_w = BODY_W / cols
    row_h = 13.5
    rows_needed = (total_q + cols - 1) // cols
    for r_idx in range(rows_needed):
        if a_cy + row_h > 736.0:
            _draw_footer(a_page, len(ak_out))
            a_page = ak_out.new_page(width=PAGE_W, height=PAGE_H)
            _draw_running_header(a_page, tier_label, True)
            a_cy = 52.0
        if r_idx % 2 == 0:
            a_page.draw_rect(
                fitz.Rect(MARGIN_L, a_cy - 9.5, PAGE_W - MARGIN_R, a_cy + 3.5),
                color=None,
                fill=C_BG_SOFT,
            )
        for c_idx in range(cols):
            q_idx = r_idx * cols + c_idx
            if q_idx >= total_q:
                break
            q_obj = ordered_questions[q_idx]
            ans_str = _format_answer_badge(q_obj)
            cx = MARGIN_L + c_idx * col_w + 4.0
            q_lbl = "%d." % (q_idx + 1)
            a_page.insert_text(fitz.Point(cx, a_cy), q_lbl, fontsize=8.0, fontname="hebo", color=C_INDIGO)
            a_page.insert_text(
                fitz.Point(cx + 24.0, a_cy),
                ans_str,
                fontsize=8.0,
                fontname="hebo",
                color=C_GREEN,
            )
        a_cy += row_h

    _draw_footer(a_page, len(ak_out))
    a_page = ak_out.new_page(width=PAGE_W, height=PAGE_H)
    _draw_running_header(a_page, tier_label, True)
    a_cy = 54.0

    p_cur_dom = None
    a_cur_dom = None

    for b_start in range(0, total_q, BATCH_Q):
        batch = ordered_questions[b_start : b_start + BATCH_Q]

        p_sub = fitz.open()
        a_sub = fitz.open()
        p_page_map = []
        a_page_map = []

        for q in batch:
            for idx_in_q, src_pno in enumerate(q["pages"]):
                mk = find_page_markers(src_doc[src_pno], is_first_page=(idx_in_q == 0))
                p_sub.insert_pdf(src_doc, from_page=src_pno, to_page=src_pno)
                p_page_map.append((len(p_sub) - 1, idx_in_q, mk))
                a_sub.insert_pdf(src_doc, from_page=src_pno, to_page=src_pno)
                a_page_map.append((len(a_sub) - 1, idx_in_q, mk))

        p_cursor = 0
        a_cursor = 0
        q_slice_specs = []
        for q in batch:
            n_pages = len(q["pages"])

            p_kept_pages = []
            stop_reached = False
            for _ in range(n_pages):
                sub_pno, idx_in_q, mk = p_page_map[p_cursor]
                p_cursor += 1
                keep, stop_reached = _redact_practice_slice(
                    p_sub, sub_pno, idx_in_q, mk, stop_reached
                )
                if keep:
                    bbox = _compute_content_bbox(p_sub[sub_pno])
                    if bbox is not None:
                        clip = fitz.Rect(
                            VEC_X_CLIP_L,
                            max(0.0, bbox.y0 - 2.0),
                            VEC_X_CLIP_R,
                            min(PAGE_H, bbox.y1 + 2.0),
                        )
                        p_kept_pages.append((sub_pno, clip))

            a_kept_pages = []
            started = False
            for _ in range(n_pages):
                sub_pno, idx_in_q, mk = a_page_map[a_cursor]
                a_cursor += 1
                keep, started = _redact_rationale_slice(
                    a_sub, sub_pno, idx_in_q, mk, started
                )
                if keep:
                    bbox = _compute_content_bbox(a_sub[sub_pno])
                    if bbox is not None:
                        clip = fitz.Rect(
                            VEC_X_CLIP_L,
                            max(0.0, bbox.y0 - 2.0),
                            VEC_X_CLIP_R,
                            min(PAGE_H, bbox.y1 + 2.0),
                        )
                        a_kept_pages.append((sub_pno, clip))

            q_slice_specs.append((q, p_kept_pages, a_kept_pages))

        p_sub_clean = fitz.open("pdf", p_sub.tobytes(garbage=3, deflate=True))
        a_sub_clean = fitz.open("pdf", a_sub.tobytes(garbage=3, deflate=True))
        p_sub.close()
        a_sub.close()

        for q, p_slices, a_slices in q_slice_specs:
            qnum = q["idx"] + 1

            # ── Emit into Practice PDF ────────────────────────────────────────
            if q["domain"] != p_cur_dom:
                p_cur_dom = q["domain"]
                if p_cy + 90.0 > 735.0:
                    _draw_footer(p_page, len(prac_out))
                    p_page = prac_out.new_page(width=PAGE_W, height=PAGE_H)
                    _draw_running_header(p_page, tier_label, False)
                    p_cy = 52.0
                dom_idx = DOMAINS.index(p_cur_dom)
                p_cy = _draw_section_banner(
                    p_page, p_cy, romans[dom_idx], p_cur_dom, domain_counts[p_cur_dom]
                )

            first_slice_h = p_slices[0][1].height * VEC_SCALE if p_slices else 20.0
            if p_cy + 16.0 + min(first_slice_h, 640.0) > 736.0:
                _draw_footer(p_page, len(prac_out))
                p_page = prac_out.new_page(width=PAGE_W, height=PAGE_H)
                _draw_running_header(p_page, tier_label, False)
                p_cy = 52.0

            _draw_question_badge_header(p_page, p_cy, qnum, q, tier_label, show_correct=False)
            p_cy += 15.0

            for spno, clip in p_slices:
                sc = VEC_SCALE
                h = clip.height * sc
                if h > 665.0:
                    sc = VEC_SCALE * (665.0 / h)
                    h = 665.0
                if p_cy + h > 736.0:
                    _draw_footer(p_page, len(prac_out))
                    p_page = prac_out.new_page(width=PAGE_W, height=PAGE_H)
                    _draw_running_header(p_page, tier_label, False)
                    p_cy = 52.0
                w_draw = clip.width * sc
                target = fitz.Rect(VEC_X_INDENT, p_cy, VEC_X_INDENT + w_draw, p_cy + h)
                p_page.show_pdf_page(target, p_sub_clean, spno, clip=clip)
                p_cy += h + 4.0

            p_cy += 11.0

            # ── Emit into Answer Key PDF ──────────────────────────────────────
            if q["domain"] != a_cur_dom:
                a_cur_dom = q["domain"]
                if a_cy + 90.0 > 735.0:
                    _draw_footer(a_page, len(ak_out))
                    a_page = ak_out.new_page(width=PAGE_W, height=PAGE_H)
                    _draw_running_header(a_page, tier_label, True)
                    a_cy = 52.0
                dom_idx = DOMAINS.index(a_cur_dom)
                a_cy = _draw_section_banner(
                    a_page, a_cy, romans[dom_idx], a_cur_dom, domain_counts[a_cur_dom]
                )

            a_first_h = a_slices[0][1].height * VEC_SCALE if a_slices else 14.0
            if a_cy + 16.0 + min(a_first_h, 640.0) > 736.0:
                _draw_footer(a_page, len(ak_out))
                a_page = ak_out.new_page(width=PAGE_W, height=PAGE_H)
                _draw_running_header(a_page, tier_label, True)
                a_cy = 52.0

            _draw_question_badge_header(a_page, a_cy, qnum, q, tier_label, show_correct=True)
            a_cy += 16.0

            for spno, clip in a_slices:
                sc = VEC_SCALE
                h = clip.height * sc
                if h > 665.0:
                    sc = VEC_SCALE * (665.0 / h)
                    h = 665.0
                if a_cy + h > 736.0:
                    _draw_footer(a_page, len(ak_out))
                    a_page = ak_out.new_page(width=PAGE_W, height=PAGE_H)
                    _draw_running_header(a_page, tier_label, True)
                    a_cy = 52.0
                w_draw = clip.width * sc
                target = fitz.Rect(VEC_X_INDENT, a_cy, VEC_X_INDENT + w_draw, a_cy + h)
                a_page.show_pdf_page(target, a_sub_clean, spno, clip=clip)
                a_cy += h + 4.0

            a_cy += 10.0

        p_sub_clean.close()
        a_sub_clean.close()

    _draw_footer(p_page, len(prac_out))
    _draw_footer(a_page, len(ak_out))

    prac_out.set_metadata(
        {
            "title": tier_cfg["pdfTitle"],
            "author": "ClipSAT (clipsat.org)",
            "subject": "ClipSAT Digital SAT Reading & Writing Practice Bank",
            "creator": "ClipSAT Practice Bank Generator (clipsat.org)",
        }
    )
    ak_out.set_metadata(
        {
            "title": tier_cfg["pdfTitle"] + " — Answer Key & Worked Rationales",
            "author": "ClipSAT (clipsat.org)",
            "subject": "ClipSAT Digital SAT Reading & Writing Answer Key & Worked Rationales",
            "creator": "ClipSAT Practice Bank Generator (clipsat.org)",
        }
    )

    prac_out.save(prac_path, garbage=4, deflate=True)
    ak_out.save(ak_path, garbage=4, deflate=True)
    p_pages = len(prac_out)
    a_pages = len(ak_out)
    prac_out.close()
    ak_out.close()

    return prac_path, p_pages, ak_path, a_pages


def process_tier(tier_cfg):
    t0 = time.time()
    tier = tier_cfg["tier"]
    src_path = os.path.join(SOURCE_DIR, tier_cfg["filename"])
    if not os.path.exists(src_path):
        raise FileNotFoundError("Missing source PDF: %s" % src_path)

    print("\n=== Processing SAT R&W %s (%s) ===" % (tier_cfg["label"], tier_cfg["filename"]))
    src_doc = fitz.open(src_path)

    # 1. Group pages by Question ID
    raw_questions = []
    cur = None
    for pno in range(len(src_doc)):
        txt = src_doc[pno].get_text("text")
        m = re.search(r"Question ID:\s*([A-Za-z0-9]+)", txt)
        if m:
            if cur:
                raw_questions.append(cur)
            domain, skill = parse_header_meta(src_doc[pno])
            cur = {
                "id": m.group(1),
                "pages": [pno],
                "text": txt,
                "domain": domain,
                "skill": skill,
                "difficulty": tier,
            }
        else:
            if cur is None:
                raise RuntimeError("Orphan page %d in %s" % (pno, tier_cfg["filename"]))
            cur["pages"].append(pno)
            cur["text"] += "\n" + txt
    if cur:
        raw_questions.append(cur)

    for q in raw_questions:
        qtype, ans_data = parse_question_answer(q["text"], q["id"])
        q["type"] = qtype
        q.update(ans_data)

    # Order cleanly by canonical SAT R&W Domain while preserving source order within each domain
    ordered = []
    for d in DOMAINS:
        ordered.extend([q for q in raw_questions if q["domain"] == d])
    for idx, q in enumerate(ordered):
        q["idx"] = idx

    print("  Parsed %d MCQ questions across 4 SAT R&W domains." % len(ordered))

    # 2. Extract Web CBT PNG crops + Compact Android CBT shards
    index_items = []
    shard_map = {}
    lite_shard_map = {}
    visual_cnt = 0

    for q in ordered:
        web_asset, lite_asset, has_vis = extract_cbt_images_and_lite(src_doc, q)
        if has_vis:
            visual_cnt += 1
        item_meta = {
            "idx": q["idx"],
            "id": q["id"],
            "domain": q["domain"],
            "skill": q["skill"],
            "difficulty": q["difficulty"],
            "type": "mcq",
            "answer": q["answer"],
        }
        index_items.append(item_meta)

        sh_id = q["idx"] // SHARD_SIZE
        shard_map.setdefault(sh_id, {})[str(q["idx"])] = web_asset

        lsh_id = q["idx"] // LITE_SHARD_SIZE
        lite_shard_map.setdefault(lsh_id, {})[str(q["idx"])] = lite_asset

    web_index_payload = {
        "track": "satrw",
        "tier": tier,
        "title": tier_cfg["cbtTitle"],
        "total": len(ordered),
        "mcqCount": len(ordered),
        "sprCount": 0,
        "calc": False,
        "shardSize": SHARD_SIZE,
        "domains": DOMAINS,
        "items": index_items,
    }
    with open(os.path.join(CBT_DIR, "%s-index.json" % tier), "w", encoding="utf-8") as f:
        json.dump(web_index_payload, f, ensure_ascii=False, separators=(",", ":"))
    for sh_id, sh_items in sorted(shard_map.items()):
        with open(os.path.join(CBT_DIR, "%s-%02d.json" % (tier, sh_id)), "w", encoding="utf-8") as f:
            json.dump({"track": "satrw", "tier": tier, "shard": sh_id, "items": sh_items}, f, ensure_ascii=False, separators=(",", ":"))

    lite_index_payload = dict(web_index_payload, shardSize=LITE_SHARD_SIZE, lite=True)
    with open(os.path.join(CBT_LITE_DIR, "%s-index.json" % tier), "w", encoding="utf-8") as f:
        json.dump(lite_index_payload, f, ensure_ascii=False, separators=(",", ":"))
    for lsh_id, lsh_items in sorted(lite_shard_map.items()):
        with open(os.path.join(CBT_LITE_DIR, "%s-%02d.json" % (tier, lsh_id)), "w", encoding="utf-8") as f:
            json.dump({"track": "satrw", "tier": tier, "shard": lsh_id, "items": lsh_items}, f, ensure_ascii=False, separators=(",", ":"))

    print("  Wrote Web CBT (%d shards) + Offline Lite CBT (%d shards, %d visual chart/table crops)" % (
        len(shard_map), len(lite_shard_map), visual_cnt
    ))

    # 3. Generate ClipSAT-branded Practice + Answer Key PDFs
    prac_path, p_pages, ak_path, a_pages = build_branded_pdfs_for_tier(src_doc, tier_cfg, ordered)
    src_doc.close()

    p_mb = os.path.getsize(prac_path) / (1024.0 * 1024.0)
    a_mb = os.path.getsize(ak_path) / (1024.0 * 1024.0)
    print(
        "  Wrote %s (%d pages, %.2f MB) & %s (%d pages, %.2f MB) in %.1fs"
        % (
            os.path.basename(prac_path),
            p_pages,
            p_mb,
            os.path.basename(ak_path),
            a_pages,
            a_mb,
            time.time() - t0,
        )
    )


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(CBT_DIR, exist_ok=True)
    os.makedirs(CBT_LITE_DIR, exist_ok=True)
    selected = set(sys.argv[1:]) if len(sys.argv) > 1 else {"easy", "medium", "hard"}
    for cfg in TIERS:
        if cfg["tier"] in selected:
            process_tier(cfg)


if __name__ == "__main__":
    main()
