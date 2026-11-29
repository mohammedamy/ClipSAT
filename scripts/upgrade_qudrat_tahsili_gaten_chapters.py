#!/usr/bin/env python3
"""
Upgrade All 27 Chapters & 3 Practice Sets (qudrat, tahsili, gaten):
  1. Inject an authentic Book Rule & Law Compendium table + 2–3 worked examples
     from Qudrat Books 1–7 & Tahsili Parts 1–4 (388 + 170 rules, 11,471 items)
     into every chapter in content/{qudrat,tahsili,gaten}/*.json (excluding
     _meta.json and _practice-set.json). Script is idempotent.
  2. Localize 100% of figures in all 27 chapters and all 3 _practice-set.json
     files (title_ar, caption_ar, headers_ar, categories_ar, labels_ar, rows_ar).
  3. Strip template-number artifacts like (bay #703), Item #700, #5700, نموذج 703
     without touching CSS hex colors like #6366f1.
"""

import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts", "quality_engine"))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from qudrat_tahsili_ar_dict import translate_ar  # noqa: E402
from upgrade_qudrat_tahsili_gaten_banks import (  # noqa: E402
    clean_fig_label,
    load_cbt_books,
    localize_figure_dict,
    sanitize_math_unicode,
    classify_qudrat_topic,
    classify_tahsili_topic,
    classify_gaten_topic,
)

CONTENT_DIR = os.path.join(ROOT, "content")
QUD_CBT_DIR = os.path.join(ROOT, "public", "downloads", "qudrat", "bank-packs", "cbt")
TAH_CBT_DIR = os.path.join(ROOT, "public", "downloads", "tahsili", "bank-packs", "cbt")

BOILERPLATE_AR = re.compile(
    r"(?:في مسألة رياضية ضمن|بتطبيق القوانين الرياضية المعتمدة|إرشاد منهجي|خطوة\s+\d+:)"
)

BAY_MODEL_RE = re.compile(
    r"\s*\(\s*(?:bay\s*#?\d+|model\s*#?\d+|نموذج\s*#?\d+|#\d{2,4})\s*\)"
    r"|\s*\b(?:bay|Item)\s*#\d+\b"
    r"|\s*\(Track\s+[a-z-]+\s*·\s*Item\s*#\d+\)\s*:?"
    r"|GAT/SAAT English Edition\s*\([^)]+\)\s*:\s*(?:Analytical exhibit|Item)\s*#?\d+\s*(?:[-:—]\s*)?",
    re.I,
)
AR_MODEL_RE = re.compile(r"\s*\(?\s*(?:نموذج|النموذج)\s*#?\d+\s*\)?")


def clean_template_artifacts(text: str, is_ar: bool = False) -> str:
    if not isinstance(text, str) or not text:
        return text
    out = BAY_MODEL_RE.sub("", text)
    if is_ar:
        out = AR_MODEL_RE.sub("", out)
    out = re.sub(r"\s{2,}", " ", out).strip()
    out = sanitize_math_unicode(out)
    return out


def walk_localize_and_clean(node, item_ctx=None):
    if isinstance(node, list):
        for el in node:
            walk_localize_and_clean(el, item_ctx)
        return
    if not isinstance(node, dict):
        return
    if "figure" in node and isinstance(node["figure"], dict):
        localize_figure_dict(node["figure"], item_ctx or {})
    if "fig" in node and isinstance(node["fig"], dict):
        localize_figure_dict(node["fig"], item_ctx or {})
    for k, v in list(node.items()):
        if isinstance(v, str) and k in ("en", "question", "solution", "problem", "title", "introText"):
            node[k] = clean_template_artifacts(v, is_ar=False)
        elif isinstance(v, str) and k in ("ar",):
            node[k] = clean_template_artifacts(v, is_ar=True)
        elif isinstance(v, (dict, list)):
            walk_localize_and_clean(v, node if ("question" in node or "problem" in node) else item_ctx)


def rule_slug_qudrat(chapter_title: str) -> str:
    s = (chapter_title or "").lower()
    if any(k in s for k in ("angle", "triangle", "polygon", "area", "perimeter", "circle", "solid", "similar", "shaded", "parallel", "quadrilateral")):
        return "qud-geometry"
    if any(k in s for k in ("ratio", "percent", "profit", "loss", "proportion")):
        return "qud-ratio"
    if any(k in s for k in ("bar chart", "line graph", "pie chart", "table", "pictograph", "average", "mean", "median", "mode", "statistics", "probability", "counting")):
        return "qud-data"
    if any(k in s for k in ("cycle", "sequence", "pattern")):
        return "qud-patterns"
    if any(k in s for k in ("speed", "distance", "time", "working backwards", "doubling", "bar model")):
        return "qud-word"
    if any(k in s for k in ("perfect square", "equation")):
        return "qud-algebra"
    if any(k in s for k in ("testing", "useful", "strategies", "pre-foundation")):
        return "qud-about"
    return "qud-arithmetic"


def rule_slug_tahsili(chapter_title: str) -> str:
    s = (chapter_title or "").lower()
    if any(k in s for k in ("reasoning", "proof")):
        return "tah-about"
    if any(k in s for k in ("matrices", "quadratic", "polynomial", "complex")):
        return "tah-algebra"
    if any(k in s for k in ("linear", "systems", "inverses", "radical", "rational", "analysis of functions")):
        return "tah-functions"
    if any(k in s for k in ("sequence", "series")):
        return "tah-sequences"
    if any(k in s for k in ("trigon",)):
        return "tah-trig"
    if any(k in s for k in ("parallel", "triangle", "quadrilateral", "similarity", "transformation", "circle", "conic", "vector", "polar")):
        return "tah-geometry"
    if any(k in s for k in ("exponential", "logarithm")):
        return "tah-explog"
    if any(k in s for k in ("counting", "probability", "statistics")):
        return "tah-stats"
    if any(k in s for k in ("limits", "derivative", "integral")):
        return "tah-calc1"
    return "tah-algebra"


def rule_slug_gaten(title_or_ch: str, is_qudrat: bool) -> str:
    if is_qudrat:
        q = rule_slug_qudrat(title_or_ch)
        if q in ("qud-compare", "qud-geometry"):
            return "ge-quant-comparisons"
        if q in ("qud-ratio", "qud-word"):
            return "ge-ratios-rates-word"
        if q == "qud-data":
            return "ge-data-stats-prob"
        return "ge-arithmetic-shortcuts"
    t = rule_slug_tahsili(title_or_ch)
    if t in ("tah-calc1", "tah-calc2"):
        return "ge-saat-calculus"
    if t in ("tah-trig", "tah-geometry"):
        return "ge-saat-trig-conics"
    if t in ("tah-functions", "tah-sequences", "tah-explog"):
        return "ge-saat-functions-logs"
    return "ge-saat-algebra-matrices"


def _safe_truncate_preserve_math(text: str, max_len: int) -> str:
    if len(text) <= max_len:
        return text
    # Split preserving math delimiters \(...\) and \[...\] as atomic tokens
    parts = re.split(r"(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])", text)
    out = ""
    for part in parts:
        if not part:
            continue
        is_math = part.startswith(r"\(") or part.startswith(r"\[")
        if is_math:
            if len(out) + len(part) <= max_len + 80 or not out.strip():
                out += part
            else:
                break
        else:
            rem = max_len - len(out)
            if rem <= 0:
                break
            if len(part) <= rem:
                out += part
            else:
                # Truncate plain prose cleanly at a word boundary
                slice_txt = part[:rem]
                if " " in slice_txt:
                    slice_txt = slice_txt.rsplit(" ", 1)[0]
                out += slice_txt
                break
    return out.rstrip(" .,،؛:—-") + "."


def clean_rule_box_summary(boxes: list, is_ar: bool = False) -> str:
    key = "ar" if is_ar else "en"
    chosen = []
    for b in (boxes or []):
        val = (b.get(key) or "").strip()
        if not val or BOILERPLATE_AR.search(val):
            continue
        val = val.replace("•", "").replace("\u2002", " ").strip()
        val = re.sub(r"\s{2,}", " ", val)
        val = sanitize_math_unicode(val)
        if val:
            if not chosen or len(" — ".join(chosen)) + len(val) <= 220:
                chosen.append(val)
            else:
                break
        if len(chosen) >= 2:
            break
    joined = " — ".join(chosen)
    if len(joined) > 220:
        joined = _safe_truncate_preserve_math(joined, 200)
    return joined


def extract_trap_line(boxes: list, is_ar: bool = False) -> str:
    key = "ar" if is_ar else "en"
    for b in (boxes or []):
        val = (b.get(key) or "").strip()
        if not val:
            continue
        if any(k in val.lower() for k in ("trap", "shortcut", "rule", "example", "مثال", "خطأ", "تذكر", "اختصار")):
            val = sanitize_math_unicode(re.sub(r"\s{2,}", " ", val.replace("•", "").replace("\u2002", " ")).strip())
            if len(val) > 150:
                val = _safe_truncate_preserve_math(val, 140)
            return val
    return "تجنّب التسرّع وتحقّق من الوحدات والإشارة قبل اختيار الإجابة." if is_ar else "Verify units, signs, and denominators mentally before choosing an option."


def build_rules_compendium_block(rules: list, ch_slug: str, track: str) -> dict:
    # Deduplicate by title and keep up to 6 concise rules
    seen = set()
    picked = []
    for r in rules:
        t = (r.get("title") or "").strip()
        if not t or t in seen:
            continue
        en_sum = clean_rule_box_summary(r.get("boxes"), is_ar=False)
        ar_sum = clean_rule_box_summary(r.get("boxes"), is_ar=True)
        if not en_sum or not ar_sum:
            continue
        seen.add(t)
        picked.append((r, en_sum, ar_sum))
        if len(picked) >= 6:
            break
    if not picked:
        return None

    rows = []
    for r, en_sum, ar_sum in picked:
        title_en = sanitize_math_unicode(re.sub(r"^Rule\s+\d+(?:\.\d+)?:\s*", "", r["title"]).strip())
        title_ar = sanitize_math_unicode(re.sub(r"^القاعدة\s+\d+(?:\.\d+)?:\s*", "", r.get("title_ar") or translate_ar(title_en)).strip())
        trap_en = extract_trap_line(r.get("boxes"), is_ar=False)
        trap_ar = extract_trap_line(r.get("boxes"), is_ar=True)
        rows.append([
            {"en": f"<strong>{title_en}</strong>", "ar": f"<strong>{title_ar}</strong>"},
            {"en": en_sum, "ar": ar_sum},
            {"en": trap_en, "ar": trap_ar},
        ])

    return {
        "kind": "table",
        "id": f"{ch_slug}-book-compendium",
        "caption": {
            "en": f"Complete Book Rule Compendium — Authentic Laws & Exam Shortcuts ({track.upper()})",
            "ar": f"موسوعة القوانين والتكتيكات المعتمدة من الكتب الكاملة — ({'القدرات' if track == 'qudrat' else 'التحصيلي' if track == 'tahsili' else 'القدرات والتحصيلي بالانجليزية'})",
        },
        "columns": [
            {"en": "Core Rule / Law", "ar": "القاعدة / القانون"},
            {"en": "Mathematical Statement & Method", "ar": "الصيغة الرياضية وطريقة التطبيق"},
            {"en": "Example / Exam Watchout", "ar": "مثال أو تنبيه اختباري"},
        ],
        "rows": rows,
    }


def pick_worked_examples(cbt_items: list, slug: str, track: str, existing_stems: set) -> list:
    cards = []
    for it in cbt_items:
        if len(cards) >= 2:
            break
        if it.get("fig") or it.get("isQC"):
            continue
        sec = (it.get("section") or "").lower()
        if "worked" not in sec and "example" not in sec and "try" not in sec:
            continue
        if track == "qudrat":
            mapped, _ = classify_qudrat_topic(it)
        elif track == "tahsili":
            mapped, _ = classify_tahsili_topic(it)
        else:
            is_q = str(it.get("id", "")).startswith("q")
            mapped, _, _ = classify_gaten_topic(it, is_q)
        if mapped != slug:
            # Handle qud-compare mapped rules cleanly & tah-calc2 integrals
            if not (slug == "tah-calc2" and "integral" in ((it.get("chapter") or "") + " " + (it.get("text") or "")).lower()):
                continue

        txt_en = sanitize_math_unicode((it.get("text") or "").strip())
        txt_ar = sanitize_math_unicode((it.get("text_ar") or "").strip())
        sol_en = sanitize_math_unicode((it.get("sol") or "").strip())
        sol_ar = sanitize_math_unicode((it.get("sol_ar") or "").strip())
        if len(txt_en) < 25 or len(txt_ar) < 15 or len(sol_en) < 35 or len(sol_ar) < 25:
            continue
        if BOILERPLATE_AR.search(txt_ar) or BOILERPLATE_AR.search(sol_ar):
            continue
        if txt_en.lower()[:40] in existing_stems:
            continue
        existing_stems.add(txt_en.lower()[:40])

        rule_en = clean_fig_label(it.get("rule_title") or "Book Application")
        rule_ar = clean_fig_label(it.get("rule_title_ar") or translate_ar(rule_en))
        ans = int(it.get("answer", 0))
        choices = it.get("choices") or []
        choices_ar = it.get("choices_ar") or choices
        ans_en = choices[ans] if 0 <= ans < len(choices) else ""
        ans_ar = choices_ar[ans] if 0 <= ans < len(choices_ar) else ans_en

        cards.append({
            "kind": "workedExampleCard",
            "id": f"{slug}-book-ex-{len(cards) + 1}",
            "label": {
                "en": f"Authentic Book Worked Example — {rule_en[:55]}",
                "ar": f"مثال محلول من الكتب الكاملة — {rule_ar[:55]}",
            },
            "problem": {
                "en": txt_en,
                "ar": txt_ar,
            },
            "solution": {
                "en": f"<p><strong>Book Method:</strong> {sol_en}</p>" + (f"<p><strong>Final Answer:</strong> {sanitize_math_unicode(ans_en)}</p>" if ans_en else ""),
                "ar": f"<p><strong>الطريقة المعتمدة:</strong> {sol_ar}</p>" + (f"<p><strong>الإجابة النهائية:</strong> {sanitize_math_unicode(ans_ar)}</p>" if ans_ar else ""),
            },
        })
    return cards


def main():
    qud_atlas = json.load(open(os.path.join(QUD_CBT_DIR, "qudrat-rules-atlas.json"), encoding="utf-8"))["rules"]
    tah_atlas = json.load(open(os.path.join(TAH_CBT_DIR, "tahsili-rules-atlas.json"), encoding="utf-8"))["rules"]
    qud_items = load_cbt_books(QUD_CBT_DIR, "q")
    tah_items = load_cbt_books(TAH_CBT_DIR, "p")

    # Bucket rules by slug
    qud_rules_by_slug = {}
    for r in qud_atlas:
        s = rule_slug_qudrat(r.get("chapter", ""))
        qud_rules_by_slug.setdefault(s, []).append(r)

    tah_rules_by_slug = {}
    for r in tah_atlas:
        s = rule_slug_tahsili(r.get("chapter", ""))
        # Also route integral rules specifically to tah-calc2
        if "integral" in ((r.get("title") or "") + " " + json.dumps(r.get("boxes", []))).lower():
            tah_rules_by_slug.setdefault("tah-calc2", []).append(r)
        else:
            tah_rules_by_slug.setdefault(s, []).append(r)

    gat_rules_by_slug = {}
    for r in qud_atlas:
        s = rule_slug_gaten(r.get("chapter", ""), is_qudrat=True)
        gat_rules_by_slug.setdefault(s, []).append(r)
    for r in tah_atlas:
        s = rule_slug_gaten(r.get("chapter", ""), is_qudrat=False)
        gat_rules_by_slug.setdefault(s, []).append(r)

    # Track stats
    chapters_updated = 0
    pset_figs_fixed = 0
    existing_stems = set()

    for track in ("qudrat", "tahsili", "gaten"):
        meta = json.load(open(os.path.join(CONTENT_DIR, track, "_meta.json"), encoding="utf-8"))
        cbt_src = qud_items if track == "qudrat" else (tah_items if track == "tahsili" else (qud_items[2000:] + tah_items[1000:]))
        rules_map = qud_rules_by_slug if track == "qudrat" else (tah_rules_by_slug if track == "tahsili" else gat_rules_by_slug)

        for slug in meta["chapterOrder"]:
            ch_path = os.path.join(CONTENT_DIR, track, f"{slug}.json")
            ch_data = json.load(open(ch_path, encoding="utf-8"))
            blocks = ch_data.get("content", {}).get("blocks", [])

            # Remove prior idempotent markers before re-inserting
            blocks = [
                b for b in blocks
                if not (
                    b.get("_bookCompendium")
                    or b.get("_bookWorkedExample")
                    or str(b.get("id", "")).startswith(f"{slug}-book-")
                )
            ]

            # Clean template artifacts & localize all figures across existing blocks
            walk_localize_and_clean(blocks)

            # Build compendium & worked example cards
            extra_blocks = []
            comp = build_rules_compendium_block(rules_map.get(slug, []), slug, track)
            if comp:
                extra_blocks.append(comp)
            ex_cards = pick_worked_examples(cbt_src, slug, track, existing_stems)
            extra_blocks.extend(ex_cards)

            # Insert before trailing seeAlso if present
            see_idx = next((i for i, b in enumerate(blocks) if b.get("kind") == "seeAlso"), len(blocks))
            blocks[see_idx:see_idx] = extra_blocks
            ch_data["content"]["blocks"] = blocks

            with open(ch_path, "w", encoding="utf-8") as f:
                json.dump(ch_data, f, ensure_ascii=False, indent=2)
                f.write("\n")
            chapters_updated += 1

        # Upgrade _practice-set.json
        ps_path = os.path.join(CONTENT_DIR, track, "_practice-set.json")
        ps_data = json.load(open(ps_path, encoding="utf-8"))
        walk_localize_and_clean(ps_data)
        for it in ps_data.get("items", []):
            if it.get("fig"):
                localize_figure_dict(it["fig"], it)
                pset_figs_fixed += 1
        with open(ps_path, "w", encoding="utf-8") as f:
            json.dump(ps_data, f, ensure_ascii=False, indent=2)
            f.write("\n")

    print(f"Upgraded {chapters_updated} chapters and {pset_figs_fixed} practice-set figures cleanly.")


if __name__ == "__main__":
    main()
