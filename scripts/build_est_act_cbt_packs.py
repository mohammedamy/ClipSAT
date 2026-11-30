#!/usr/bin/env python3
"""
Optimizes all 12 EST & ACT PDFs into public/downloads/{track}/bank-packs/ (alongside the 12 DOCXs)
and generates virtualized CBT shard packs + rules atlases in public/downloads/{track}/bank-packs/cbt/.

Must be run with `/usr/bin/python3` (has PyMuPDF `fitz`).
"""

import base64
import html
import json
import os
import re
import shutil
import sys
import fitz

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRIVE_DIR = "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/EST & ACT Math ClipSAT"
GMAT_DRIVE_DIR = "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/GMAT Math ClipSAT"
TMP_DIR = "/tmp/clipsat_est_act_books"
SHARD_SIZE = 50

TRACK_META = {
    "est": {
        "prefix": "EST_1_Math",
        "prepTitle": "EST I Math — Complete Preparation Book (225 Qs)",
        "prepTitleAr": "اختبار EST I الرياضيات — كتاب التأسيس والشرح الكامل (225 سؤالًا)",
        "prepSub": "9 structured chapters with core rules, worked examples & 225 unique practice questions",
        "prepSubAr": "9 فصول منظمة بالقوانين والأمثلة المحلولة و225 سؤال تدريب فريد",
        "examsTitle": "EST I Math — 20 Timed Practice Exams (760 Qs)",
        "examsTitleAr": "اختبار EST I الرياضيات — 20 نموذج اختبار موقّت (760 سؤالًا)",
        "examsSub": "Model Tests 1–20 (Section 3 No-Calc + Section 4 Calc, 38 Qs each)",
        "examsSubAr": "النماذج 1–20 (القسم الثالث بدون حاسبة + القسم الرابع بالحاسبة، 38 سؤالًا لكل نموذج)",
    },
    "est2": {
        "prefix": "EST_2_Math_Level_1",
        "prepTitle": "EST II Math Level 1 — Complete Preparation Book (225 Qs)",
        "prepTitleAr": "اختبار EST II المستوى الأول — كتاب التأسيس والشرح الكامل (225 سؤالًا)",
        "prepSub": "9 structured chapters with core rules, formulas & 225 unique practice questions",
        "prepSubAr": "9 فصول منظمة بالقوانين والصيغ و225 سؤال تدريب فريد",
        "examsTitle": "EST II Math Level 1 — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "اختبار EST II المستوى الأول — 20 نموذج اختبار موقّت (800 سؤال)",
        "examsSub": "Model Tests 1–20 (40 questions · 60 minutes each)",
        "examsSubAr": "النماذج 1–20 (40 سؤالًا · 60 دقيقة لكل نموذج)",
    },
    "est2l2": {
        "prefix": "EST_2_Math_Level_2",
        "prepTitle": "EST II Math Level 2 — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار EST II المستوى الثاني — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 advanced chapters covering vectors, matrices, conics & intro calculus (200 Qs)",
        "prepSubAr": "8 فصول متقدمة تغطي المتجهات والمصفوفات والقطوع والتفاضل التمهيدي (200 سؤال)",
        "examsTitle": "EST II Math Level 2 — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "اختبار EST II المستوى الثاني — 20 نموذج اختبار موقّت (800 سؤال)",
        "examsSub": "Model Tests 1–20 (40 questions · 60 minutes each)",
        "examsSubAr": "النماذج 1–20 (40 سؤالًا · 60 دقيقة لكل نموذج)",
    },
    "act": {
        "prefix": "ACT_Math",
        "prepTitle": "ACT Mathematics — Complete Preparation Book (225 Qs)",
        "prepTitleAr": "اختبار ACT الرياضيات — كتاب التأسيس والشرح الكامل (225 سؤالًا)",
        "prepSub": "9 chapters from pre-algebra through trigonometry with 225 unique practice questions",
        "prepSubAr": "9 فصول من الجبر حتى حساب المثلثات مع 225 سؤال تدريب فريد",
        "examsTitle": "ACT Mathematics — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "اختبار ACT الرياضيات — 20 نموذج اختبار موقّت (800 سؤال)",
        "examsSub": "Enhanced ACT Model Tests 1–20 (40 questions · 50 minutes each)",
        "examsSubAr": "نماذج ACT المطوّرة 1–20 (40 سؤالًا · 50 دقيقة لكل نموذج)",
    },
    "act2": {
        "prefix": "ACT_2_Math_Level_1",
        "prepTitle": "ACT 2 Math Level 1 — Complete Preparation Book (225 Qs)",
        "prepTitleAr": "اختبار ACT II المستوى الأول — كتاب التأسيس والشرح الكامل (225 سؤالًا)",
        "prepSub": "9 international subject chapters with core laws & 225 unique practice questions",
        "prepSubAr": "9 فصول للمستوى الدولي الأول مع القوانين الأساسية و225 سؤال تدريب",
        "examsTitle": "ACT 2 Math Level 1 — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "اختبار ACT II المستوى الأول — 20 نموذج اختبار موقّت (800 سؤال)",
        "examsSub": "Model Tests 1–20 (40 questions · 60 minutes each)",
        "examsSubAr": "النماذج 1–20 (40 سؤالًا · 60 دقيقة لكل نموذج)",
    },
    "act2l2": {
        "prefix": "ACT_2_Math_Level_2",
        "prepTitle": "ACT 2 Math Level 2 — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "اختبار ACT II المستوى الثاني — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 advanced chapters (complex numbers, matrices, limits, conics) & 200 unique Qs",
        "prepSubAr": "8 فصول متقدمة (الأعداد المركبة والمصفوفات والنهايات والقطوع) و200 سؤال",
        "examsTitle": "ACT 2 Math Level 2 — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "اختبار ACT II المستوى الثاني — 20 نموذج اختبار موقّت (800 سؤال)",
        "examsSub": "Model Tests 1–20 (40 questions · 60 minutes each)",
        "examsSubAr": "النماذج 1–20 (40 سؤالًا · 60 دقيقة لكل نموذج)",
    },
    "gmat": {
        "prefix": "GMAT_Focus_Math",
        "prepTitle": "GMAT™ Focus Quant & DI — Complete Preparation Book (225 Qs)",
        "prepTitleAr": "اختبار GMAT™ Focus — كتاب التأسيس والشرح الكامل (225 سؤالًا)",
        "prepSub": "9 chapters covering QR & Data Insights with Data Sufficiency & 225 unique Qs",
        "prepSubAr": "9 فصول تغطي الاستدلال الكمي وتحليل البيانات وكفاية البيانات مع 225 سؤال تدريب",
        "examsTitle": "GMAT™ Focus Quant & DI — 20 Timed Practice Exams (820 Qs)",
        "examsTitleAr": "اختبار GMAT™ Focus — 20 نموذج اختبار موقّت (820 سؤالًا)",
        "examsSub": "Model Tests 1–20 (21 QR No-Calc + 20 DI Calc · 90 minutes each)",
        "examsSubAr": "النماذج 1–20 (21 سؤالاً كمياً بدون حاسبة + 20 تحليل بيانات بالحاسبة · 90 دقيقة)",
    },
}


def md_to_html(s: str) -> str:
    """Convert inline markdown bold and newlines while preserving MathJax/KaTeX delimiters."""
    txt = str(s or "").strip()
    if not txt:
        return ""
    # Protect $62 literal currency amounts
    txt = re.sub(r"\$(\d+(?:,\d{3})*(?:\.\d+)?)(?=\s|[.,;:!?\)]|$)", "__USD__\\1", txt)
    # Only convert **bold** outside math tokens
    parts = re.split(r"(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)", txt)
    out = []
    for idx, part in enumerate(parts):
        if idx % 2 == 1:
            out.append(part.replace("__USD__", "$"))
        else:
            p = part.replace("__USD__", "$")
            p = re.sub(r"\*\*([^*\n]+)\*\*", r"<strong>\1</strong>", p)
            p = p.replace("\n", "<br>")
            out.append(p)
    return "".join(out)


def render_table_html(fig_obj: dict) -> str:
    cap = fig_obj.get("caption") or ""
    headers = fig_obj.get("headers") or []
    rows = fig_obj.get("rows") or []
    parts = ['<div class="cs-cbt-tbl-wrap">']
    if cap:
        parts.append(f'<div class="cs-cbt-tbl-cap">{html.escape(cap)}</div>')
    parts.append('<table class="cs-cbt-tbl">')
    if headers:
        parts.append("<thead><tr>")
        for h in headers:
            parts.append(f'<th>{md_to_html(h)}</th>')
        parts.append("</tr></thead>")
    parts.append("<tbody>")
    for row in rows:
        parts.append("<tr>")
        for cell in row:
            parts.append(f'<td>{md_to_html(cell)}</td>')
        parts.append("</tr>")
    parts.append("</tbody></table></div>")
    return "".join(parts)


_BARE_VAR_MAP = {
    "var(--fig-amber)": "#d97706",
    "var(--fig-indigo)": "#1e3a6e",
    "var(--fig-indigo-2)": "#2b5ba8",
    "var(--fig-teal)": "#0d9488",
    "var(--fig-rose)": "#be123c",
    "var(--fig-ink)": "#0f172a",
    "var(--fig-muted)": "#64748b",
    "var(--fig-bg)": "#fbfcfe",
    "var(--fig-grid)": "#e2e8f0",
    "var(--fig-grid-mid)": "#cbd5e1",
}


def _rgba_to_hex_attr(match: re.Match) -> str:
    attr = match.group(1)
    r = max(0, min(255, int(float(match.group(2)))))
    g = max(0, min(255, int(float(match.group(3)))))
    b = max(0, min(255, int(float(match.group(4)))))
    a = max(0.0, min(1.0, float(match.group(5))))
    op_attr = "fill-opacity" if attr == "fill" else "stroke-opacity"
    return f'{attr}="#{r:02x}{g:02x}{b:02x}" {op_attr}="{a:.3g}"'


def _strip_text_paint_halo(match: re.Match) -> str:
    tag = match.group(0)
    tag = re.sub(r'\s+paint-order="[^"]*"', "", tag)
    tag = re.sub(r'\s+stroke-width="[^"]*"', "", tag)
    tag = re.sub(r'\s+stroke="[^"]*"', "", tag)
    return tag


def _resolve_svg_css_vars(svg_str: str) -> str:
    """Resolve CSS var(), rgba(), and paint-order halos so MuPDF SVG rasterizer renders accurately."""
    s = svg_str
    for k, v in _BARE_VAR_MAP.items():
        s = s.replace(k, v)
    # Iteratively unwrap innermost var(name, fallback) allowing balanced parens like rgba(...)
    for _ in range(6):
        out = []
        i = 0
        changed = False
        while i < len(s):
            if s.startswith("var(", i):
                depth = 0
                j = i + 4
                comma_pos = -1
                while j < len(s):
                    ch = s[j]
                    if ch == "(":
                        depth += 1
                    elif ch == ")":
                        if depth == 0:
                            break
                        depth -= 1
                    elif ch == "," and depth == 0 and comma_pos == -1:
                        comma_pos = j
                    j += 1
                if j < len(s) and comma_pos != -1 and "var(" not in s[comma_pos + 1:j]:
                    out.append(s[comma_pos + 1:j].strip())
                    i = j + 1
                    changed = True
                    continue
            out.append(s[i])
            i += 1
        s = "".join(out)
        if not changed:
            break
    # MuPDF SVG 1.1 rasterizer treats fill="rgba(...)" as black and paints stroke halos on top of <text>.
    s = re.sub(
        r'\b(fill|stroke)="rgba\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\)"',
        _rgba_to_hex_attr,
        s,
    )
    s = re.sub(r'<text\b[^>]*paint-order\s*=\s*"stroke[^"]*"[^>]*>', _strip_text_paint_halo, s)
    return s


def rasterize_svg(fig_id: str, fig_map: dict, png_cache: dict):
    if not fig_id or fig_id not in fig_map:
        return None
    fg = fig_map[fig_id]
    if fg.get("isTable"):
        return {"isTable": True, "html": render_table_html(fg)}
    if fig_id in png_cache:
        return png_cache[fig_id]
    svg_str = fg.get("svg") or ""
    if "<svg" not in svg_str:
        return None
    svg_str = _resolve_svg_css_vars(svg_str)
    doc = fitz.open(stream=svg_str.encode("utf-8"), filetype="svg")
    pix = doc[0].get_pixmap(dpi=160)
    b64 = base64.b64encode(pix.tobytes("png")).decode("ascii")
    res = {"isTable": False, "src": f"data:image/png;base64,{b64}", "w": pix.width, "h": pix.height}
    png_cache[fig_id] = res
    return res


def optimize_and_copy_files(track: str, prefix: str, out_dir: str):
    os.makedirs(out_dir, exist_ok=True)
    results = {}
    for suffix, key in (("Preparation_Book_ClipSAT", "prep"), ("20_Practice_Exams_ClipSAT", "exams")):
        pdf_name = f"{prefix}_{suffix}.pdf"
        docx_name = f"{prefix}_{suffix}.docx"
        src_dir = GMAT_DRIVE_DIR if track == "gmat" else DRIVE_DIR
        src_pdf = os.path.join(src_dir, pdf_name)
        src_docx = os.path.join(src_dir, docx_name)
        dest_pdf = os.path.join(out_dir, pdf_name)
        dest_docx = os.path.join(out_dir, docx_name)

        doc = fitz.open(src_pdf)
        tmp_pdf = dest_pdf + ".tmp"
        doc.save(tmp_pdf, garbage=4, deflate=True, use_objstms=1)
        doc.close()
        shutil.move(tmp_pdf, dest_pdf)
        # Keep Drive PDF compressed too so both Drive & web match byte-for-byte
        shutil.copy2(dest_pdf, src_pdf)
        shutil.copy2(src_docx, dest_docx)

        pdf_mb = os.path.getsize(dest_pdf) / (1024 * 1024)
        docx_mb = os.path.getsize(dest_docx) / (1024 * 1024)
        print(f"  ✓ [{track}] {pdf_name} ({pdf_mb:.2f} MB) + {docx_name} ({docx_mb:.2f} MB)")
        results[key] = (pdf_name, docx_name)
    return results


def build_pack_shards(track: str, pack_id: str, title: str, title_ar: str, subtitle: str, subtitle_ar: str,
                      kind: str, pdf_name: str, docx_name: str, chapters_list: list, items_list: list,
                      cbt_dir: str):
    index_items = []
    fig_count = 0
    for idx, it in enumerate(items_list):
        has_fig = bool(it.get("fig"))
        if has_fig:
            fig_count += 1
        index_items.append({
            "idx": idx,
            "id": it["id"],
            "qLabel": it["qLabel"],
            "chapter": it["chapter"],
            "chapter_ar": it["chapter_ar"],
            "section": it["section"],
            "ruleId": it.get("ruleId") or "",
            "domain": it.get("domain") or "Mathematics",
            "difficulty": it.get("difficulty") or "medium",
            "isQC": False,
            "hasFig": has_fig,
            "answer": it["answer"],
        })

    index_payload = {
        "packId": pack_id,
        "track": track,
        "title": title,
        "title_ar": title_ar,
        "subtitle": subtitle,
        "subtitle_ar": subtitle_ar,
        "kind": kind,
        "pdf": pdf_name,
        "docx": docx_name,
        "total": len(items_list),
        "shardSize": SHARD_SIZE,
        "figCount": fig_count,
        "qcCount": 0,
        "chapters": chapters_list,
        "items": index_items,
    }
    with open(os.path.join(cbt_dir, f"{pack_id}-index.json"), "w", encoding="utf-8") as f:
        json.dump(index_payload, f, ensure_ascii=False, separators=(",", ":"))

    n_shards = (len(items_list) + SHARD_SIZE - 1) // SHARD_SIZE
    for s in range(n_shards):
        pad = f"0{s}" if s < 10 else str(s)
        chunk = items_list[s * SHARD_SIZE: (s + 1) * SHARD_SIZE]
        shard_payload = {
            "packId": pack_id,
            "shard": s,
            "items": {str(it["idx"]): it for it in chunk},
        }
        with open(os.path.join(cbt_dir, f"{pack_id}-{pad}.json"), "w", encoding="utf-8") as f:
            json.dump(shard_payload, f, ensure_ascii=False, separators=(",", ":"))

    return {
        "packId": pack_id,
        "title": title,
        "title_ar": title_ar,
        "pdf": pdf_name,
        "docx": docx_name,
        "total": len(items_list),
        "figCount": fig_count,
        "shards": n_shards,
    }


def process_track(track: str, png_cache: dict):
    meta = TRACK_META[track]
    out_dir = os.path.join(ROOT, "public", "downloads", track, "bank-packs")
    cbt_dir = os.path.join(out_dir, "cbt")
    os.makedirs(cbt_dir, exist_ok=True)

    file_names = optimize_and_copy_files(track, meta["prefix"], out_dir)
    payload = json.load(open(os.path.join(TMP_DIR, f"{track}.json"), "r", encoding="utf-8"))
    fig_map = payload["figMap"]
    prep_book = payload["prepBook"]
    exams_book = payload["examsBook"]

    # Build rules atlas + prep pack items
    rules_atlas = []
    prep_chapters = []
    prep_items = []
    prep_idx = 0
    for ch in prep_book["chapters"]:
        ch_num = ch["chNum"]
        ch_title = ch["title"]
        ch_rules = ch.get("rules") or []
        first_rule_title = ch_rules[0]["label"] if ch_rules else f"Chapter {ch_num} Core Rules"
        first_rule_body = md_to_html(ch_rules[0]["body"]) if ch_rules else ""
        for r_i, r in enumerate(ch_rules):
            rules_atlas.append({
                "id": f"{track}-ch{ch_num}-r{r_i + 1}",
                "chapter": ch_title,
                "title": r["label"],
                "body": md_to_html(r["body"]),
            })
        prep_chapters.append({"idx": ch_num, "title": ch_title, "title_ar": ch_title})

        for qi, q in enumerate(ch["practiceQuestions"]):
            rendered = rasterize_svg(q.get("figId"), fig_map, png_cache)
            stem_html = md_to_html(q["text"])
            fig_obj = None
            if rendered and rendered.get("isTable"):
                stem_html += rendered["html"]
            elif rendered:
                fig_obj = {"src": rendered["src"], "w": rendered["w"], "h": rendered["h"]}

            prep_items.append({
                "idx": prep_idx,
                "id": q["id"],
                "qLabel": f"Ch{ch_num}-Q{qi + 1}",
                "chapter": ch_title,
                "chapter_ar": ch_title,
                "section": q.get("difficulty", "medium").title(),
                "ruleId": f"{track}-ch{ch_num}-r1" if ch_rules else "",
                "domain": q.get("domain") or "Mathematics",
                "difficulty": q.get("difficulty") or "medium",
                "text": stem_html,
                "choices": [md_to_html(c) for c in q["choices"]],
                "answer": int(q.get("answer", 0)),
                "sol": md_to_html(q.get("sol") or ""),
                "isQC": False,
                "rule_title": first_rule_title if ch_rules else "",
                "rule_body": first_rule_body if ch_rules else "",
                "fig": fig_obj,
            })
            prep_idx += 1

    # Build exams pack items
    exams_chapters = []
    exams_items = []
    ex_idx = 0
    for ex in exams_book["exams"]:
        ex_num = ex["examNum"]
        ex_title = ex["title"]
        exams_chapters.append({"idx": ex_num, "title": ex_title, "title_ar": f"النموذج {ex_num}"})
        for qi, q in enumerate(ex["questions"]):
            rendered = rasterize_svg(q.get("figId"), fig_map, png_cache)
            stem_html = md_to_html(q["text"])
            fig_obj = None
            if rendered and rendered.get("isTable"):
                stem_html += rendered["html"]
            elif rendered:
                fig_obj = {"src": rendered["src"], "w": rendered["w"], "h": rendered["h"]}

            exams_items.append({
                "idx": ex_idx,
                "id": q["id"],
                "qLabel": f"T{ex_num}-Q{qi + 1}",
                "chapter": ex_title,
                "chapter_ar": f"النموذج {ex_num}",
                "section": q.get("sectionTag") or "Timed Model Test",
                "ruleId": "",
                "domain": q.get("domain") or "Mathematics",
                "difficulty": q.get("difficulty") or "medium",
                "text": stem_html,
                "choices": [md_to_html(c) for c in q["choices"]],
                "answer": int(q.get("answer", 0)),
                "sol": md_to_html(q.get("sol") or ""),
                "isQC": False,
                "rule_title": "",
                "rule_body": "",
                "fig": fig_obj,
            })
            ex_idx += 1

    with open(os.path.join(cbt_dir, f"{track}-rules-atlas.json"), "w", encoding="utf-8") as f:
        json.dump({"track": track, "rules": rules_atlas}, f, ensure_ascii=False, separators=(",", ":"))

    prep_summary = build_pack_shards(
        track, "prep", meta["prepTitle"], meta["prepTitleAr"], meta["prepSub"], meta["prepSubAr"],
        "course", file_names["prep"][0], file_names["prep"][1], prep_chapters, prep_items, cbt_dir
    )
    exams_summary = build_pack_shards(
        track, "exams", meta["examsTitle"], meta["examsTitleAr"], meta["examsSub"], meta["examsSubAr"],
        "tests", file_names["exams"][0], file_names["exams"][1], exams_chapters, exams_items, cbt_dir
    )

    manifest = {
        "track": track,
        "totalQuestions": prep_summary["total"] + exams_summary["total"],
        "totalFigures": prep_summary["figCount"] + exams_summary["figCount"],
        "totalRules": len(rules_atlas),
        "packs": [prep_summary, exams_summary],
    }
    with open(os.path.join(cbt_dir, "packs-manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"  ✓ [{track}] CBT shards built: {manifest['totalQuestions']} Qs, {manifest['totalFigures']} PNG diagrams, {manifest['totalRules']} rules")


def main():
    only_track = None
    for a in sys.argv[1:]:
        if a.startswith("--only="):
            only_track = a.split("=", 1)[1].strip()
    png_cache = {}
    for tr in ("est", "est2", "est2l2", "act", "act2", "act2l2", "gmat"):
        if only_track and tr != only_track:
            continue
        process_track(tr, png_cache)


if __name__ == "__main__":
    main()
