#!/usr/bin/env python3
"""
Compresses R&W Book PDFs, builds editable Word (.docx) editions using the
local ClipSAT OOXML template (`EST_1_Math_Preparation_Book_ClipSAT.docx`),
and generates virtualized CBT Book-Pack JSON shards in
`public/downloads/{track}/bank-packs/cbt/` for `satrw`, `acter`, and `estlw`.

Run with `/usr/bin/python3` (has PyMuPDF `fitz`).
"""
import json
import os
import re
import shutil
import sys
import zipfile
import xml.etree.ElementTree as ET
import fitz

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

import build_est_act_docx as docx_mod
import build_est_act_cbt_packs as cbt_mod

TMP_DIR = "/tmp/clipsat_en_rw_books"
LOCAL_TPL_DOCX = os.path.join(ROOT, "public", "downloads", "est", "bank-packs", "EST_1_Math_Preparation_Book_ClipSAT.docx")

RW_TRACK_META = {
    "satrw": {
        "prefix": "SAT_RW",
        "prepTitle": "Digital SAT® Reading & Writing — Preparation Book (200 Qs)",
        "prepTitleAr": "SAT الرقمي القراءة والكتابة — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 chapters covering Vocabulary, Evidence, Grammar & Transitions + 200 unique Qs",
        "prepSubAr": "8 فصول تغطي المفردات والأدلة والقواعد والانتقالات مع 200 سؤال تدريبي",
        "examsTitle": "Digital SAT® Reading & Writing — 20 Timed Modules (540 Qs)",
        "examsTitleAr": "SAT الرقمي القراءة والكتابة — 20 اختباراً موقّتاً (540 سؤالاً)",
        "examsSub": "Model Tests 1–20 (27 Qs · 32 min per Bluebook adaptive module)",
        "examsSubAr": "النماذج 1–20 (27 سؤالاً · 32 دقيقة لكل وحدة محاكاة)",
    },
    "acter": {
        "prefix": "ACT_ER",
        "prepTitle": "ACT® English & Reading — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "ACT الإنجليزية والقراءة — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 chapters on Sentence Structure, Punctuation, Conciseness & Passages + 200 Qs",
        "prepSubAr": "8 فصول في البنية والترقيم والإيجاز والفهم مع 200 سؤال تدريبي",
        "examsTitle": "ACT® English & Reading — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "ACT الإنجليزية والقراءة — 20 اختباراً موقّتاً (800 سؤال)",
        "examsSub": "Model Tests 1–20 (20 English + 20 Reading Qs · 45 min each)",
        "examsSubAr": "النماذج 1–20 (20 سؤال إنجليزية + 20 سؤال قراءة · 45 دقيقة)",
    },
    "estlw": {
        "prefix": "EST_Literacy",
        "prepTitle": "EST I® Literacy (Reading & Writing) — Preparation Book (200 Qs)",
        "prepTitleAr": "EST I القراءة والكتابة — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 chapters on Literacy I Evidence/Rhetoric & Literacy II Grammar/Editing + 200 Qs",
        "prepSubAr": "8 فصول في قراءة EST I وكتابة Literacy II مع 200 سؤال تدريبي",
        "examsTitle": "EST I® Literacy (Reading & Writing) — 20 Timed Exams (800 Qs)",
        "examsTitleAr": "EST I القراءة والكتابة — 20 اختباراً موقّتاً (800 سؤال)",
        "examsSub": "Model Tests 1–20 (22 Reading + 18 Writing Qs · 45 min each)",
        "examsSubAr": "النماذج 1–20 (22 سؤال قراءة + 18 سؤال كتابة · 45 دقيقة)",
    },
    "step": {
        "prefix": "STEP",
        "prepTitle": "ETEC / Qiyas STEP — Complete Preparation Book (200 Qs)",
        "prepTitleAr": "كفايات اللغة الإنجليزية STEP (قياس) — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 chapters covering Reading (40%), Grammar (30%), Listening (20%), Comp Analysis (10%) + 200 Qs",
        "prepSubAr": "8 فصول تغطي القراءة والتراكيب والاستماع والتحليل الكتابي مع 200 سؤال تدريبي",
        "examsTitle": "ETEC / Qiyas STEP — 20 Timed Practice Exams (800 Qs)",
        "examsTitleAr": "كفايات اللغة الإنجليزية STEP (قياس) — 20 اختباراً موقّتاً (800 سؤال)",
        "examsSub": "Model Tests 1–20 (16 Reading · 12 Grammar · 8 Listening · 4 Comp · 65 min each)",
        "examsSubAr": "النماذج 1–20 بأوزان قياس الرسمية 40/30/20/10 (40 سؤالاً · 65 دقيقة لكل نموذج)",
    },
    "igcsebio": {
        "prefix": "Cambridge_IGCSE_Biology_0610",
        "prepTitle": "Cambridge IGCSE® Biology (0610) — Preparation Book (200 Qs)",
        "prepTitleAr": "أحياء كامبريدج IGCSE (0610) — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 Cambridge 0610 chapters covering Cells, Enzymes, Plant/Human Systems & Genetics + 200 Qs",
        "prepSubAr": "8 فصول لمنهج كامبريدج 0610 تغطي الخلية والإنزيمات والنبات والإنسان والوراثة + 200 سؤال",
        "examsTitle": "Cambridge IGCSE® Biology (0610) — 20 Paper 2 Exams (800 Qs)",
        "examsTitleAr": "أحياء كامبريدج IGCSE (0610) — 20 اختباراً موقّتاً للورقة الثانية (800 سؤال)",
        "examsSub": "Model Papers 1–20 (40 Extended MCQs · 45 min each · Cambridge 0610 ONLY)",
        "examsSubAr": "النماذج 1–20 للورقة الثانية الممتدة (40 سؤالاً · 45 دقيقة · كامبريدج 0610 فقط)",
    },
    "asbio": {
        "prefix": "Cambridge_AS_Biology_9700",
        "prepTitle": "Cambridge AS Level Biology (9700) — Preparation Book (200 Qs)",
        "prepTitleAr": "أحياء كامبريدج AS Level (9700) — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 Cambridge 9700 AS chapters (Topics 1–11: Microscopy, Membranes, Enzymes, DNA & Immunity) + 200 Qs",
        "prepSubAr": "8 فصول لمنهج كامبريدج 9700 AS (المجهر الإلكتروني، الأغشية، الإنزيمات، DNA والمناعة) + 200 سؤال",
        "examsTitle": "Cambridge AS Level Biology (9700) — 20 Paper 1 Exams (800 Qs)",
        "examsTitleAr": "أحياء كامبريدج AS Level (9700) — 20 اختباراً موقّتاً للورقة الأولى (800 سؤال)",
        "examsSub": "Model Papers 1–20 (40 AS MCQs · 75 min each · Cambridge 9700 AS ONLY)",
        "examsSubAr": "النماذج 1–20 للورقة الأولى AS (40 سؤالاً · 75 دقيقة · كامبريدج 9700 فقط)",
    },
    "a2bio": {
        "prefix": "Cambridge_A2_Biology_9700",
        "prepTitle": "Cambridge A2 Level Biology (9700) — Preparation Book (200 Qs)",
        "prepTitleAr": "أحياء كامبريدج A2 Level (9700) — كتاب التأسيس والشرح الكامل (200 سؤال)",
        "prepSub": "8 Cambridge 9700 A2 chapters (Topics 12–19: Respiration, Photosynthesis, Kidney, Synapse & CRISPR) + 200 Qs",
        "prepSubAr": "8 فصول لمنهج كامبريدج 9700 A2 (التنفس، البناء الضوئي، الكلية، الأعصاب، الوراثة و CRISPR) + 200 سؤال",
        "examsTitle": "Cambridge A2 Level Biology (9700) — 20 Paper 4 Exams (800 Qs)",
        "examsTitleAr": "أحياء كامبريدج A2 Level (9700) — 20 اختباراً موقّتاً للورقة الرابعة (800 سؤال)",
        "examsSub": "Model Papers 1–20 (40 A2 Theory Items · 120 min each · Cambridge 9700 A2 ONLY)",
        "examsSubAr": "النماذج 1–20 للورقة الرابعة A2 (40 سؤالاً · 120 دقيقة · كامبريدج 9700 فقط)",
    },
}


def patch_header_xml(docx_path: str, header_title: str) -> None:
    tmp_out = docx_path + ".hdr.docx"
    with zipfile.ZipFile(docx_path, "r") as zin, zipfile.ZipFile(tmp_out, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename == "word/header1.xml":
                xml_txt = data.decode("utf-8")
                xml_txt = xml_txt.replace("EST I Mathematics: Complete Preparation Edition", docx_mod.xml_esc(header_title))
                xml_txt = xml_txt.replace("Qudrat 1 GAT: Quantitative", docx_mod.xml_esc(header_title))
                data = xml_txt.encode("utf-8")
            zout.writestr(item, data)
    shutil.move(tmp_out, docx_path)


def compress_pdf_inplace(pdf_path: str) -> float:
    doc = fitz.open(pdf_path)
    tmp_pdf = pdf_path + ".tmp.pdf"
    doc.save(tmp_pdf, garbage=4, deflate=True, use_objstms=1)
    doc.close()
    shutil.move(tmp_pdf, pdf_path)
    return os.path.getsize(pdf_path) / (1024 * 1024)


def main():
    with zipfile.ZipFile(LOCAL_TPL_DOCX, "r") as ztpl:
        tpl_files = {n: ztpl.read(n) for n in ztpl.namelist()}
    merged_styles = tpl_files["word/styles.xml"]
    media_bytes = {}
    png_cache = {}

    only_tracks = None
    for idx, arg in enumerate(sys.argv[1:]):
        if arg.startswith("--track="):
            only_tracks = set(arg.split("=", 1)[1].split(","))
        elif arg == "--track" and idx + 2 < len(sys.argv):
            only_tracks = set(sys.argv[idx + 2].split(","))

    for track, meta in RW_TRACK_META.items():
        if only_tracks and track not in only_tracks:
            continue
        data = json.load(open(os.path.join(TMP_DIR, f"{track}.json"), "r", encoding="utf-8"))
        fig_map = data["figMap"]
        for _fk, _fv in fig_map.items():
            raw_svg = _fv.get("svg") or ""
            if raw_svg and not _fv.get("isTable"):
                m = re.search(r"<svg\b[\s\S]*?</svg>", raw_svg, flags=re.IGNORECASE)
                if m:
                    raw_svg = m.group(0)
                _fv["svg"] = cbt_mod._resolve_svg_css_vars(raw_svg)
        prep_book = data["prepBook"]
        exams_book = data["examsBook"]
        out_dir = os.path.join(ROOT, "public", "downloads", track, "bank-packs")
        cbt_dir = os.path.join(out_dir, "cbt")
        os.makedirs(cbt_dir, exist_ok=True)

        file_names = {}
        for key, book_obj, suffix in (
            ("prep", prep_book, "Preparation_Book_ClipSAT"),
            ("exams", exams_book, "20_Practice_Exams_ClipSAT"),
        ):
            pdf_name = f"{meta['prefix']}_{suffix}.pdf"
            docx_name = f"{meta['prefix']}_{suffix}.docx"
            pdf_path = os.path.join(out_dir, pdf_name)
            docx_path = os.path.join(out_dir, docx_name)
            pdf_mb = compress_pdf_inplace(pdf_path)
            docx_mod.build_docx_file(book_obj, fig_map, docx_path, tpl_files, merged_styles, media_bytes)
            patch_header_xml(docx_path, book_obj["headerTitle"])
            docx_mb = os.path.getsize(docx_path) / (1024 * 1024)
            print(f"  ✓ [{track}] {pdf_name} ({pdf_mb:.2f} MB) + {docx_name} ({docx_mb:.2f} MB)")
            file_names[key] = (pdf_name, docx_name)

        # Virtualized CBT shards (matches build_est_act_cbt_packs.py exact schema)
        rules_atlas = []
        prep_chapters = []
        prep_items = []
        prep_idx = 0
        for ch in prep_book["chapters"]:
            ch_num = ch["chNum"]
            ch_title = ch["title"]
            ch_rules = ch.get("rules") or []
            first_rule_title = ch_rules[0]["label"] if ch_rules else f"Chapter {ch_num} Core Rules"
            first_rule_body = cbt_mod.md_to_html(ch_rules[0]["body"]) if ch_rules else ""
            for r_i, r in enumerate(ch_rules):
                rules_atlas.append({
                    "id": f"{track}-ch{ch_num}-r{r_i + 1}",
                    "chapter": ch_title,
                    "title": r["label"],
                    "body": cbt_mod.md_to_html(r["body"]),
                })
            prep_chapters.append({"idx": ch_num, "title": ch_title, "title_ar": ch_title})
            for qi, q in enumerate(ch["practiceQuestions"]):
                rendered = cbt_mod.rasterize_svg(q.get("figId"), fig_map, png_cache)
                stem_html = cbt_mod.md_to_html(q["text"])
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
                    "domain": q.get("domain") or "English R&W",
                    "difficulty": q.get("difficulty") or "medium",
                    "text": stem_html,
                    "choices": [cbt_mod.md_to_html(c) for c in q["choices"]],
                    "answer": int(q.get("answer", 0)),
                    "sol": cbt_mod.md_to_html(q.get("sol") or ""),
                    "isQC": False,
                    "rule_title": first_rule_title if ch_rules else "",
                    "rule_body": first_rule_body if ch_rules else "",
                    "fig": fig_obj,
                })
                prep_idx += 1

        exams_chapters = []
        exams_items = []
        ex_idx = 0
        for ex in exams_book["exams"]:
            ex_num = ex["examNum"]
            ex_title = ex["title"]
            exams_chapters.append({"idx": ex_num, "title": ex_title, "title_ar": f"النموذج {ex_num}"})
            for qi, q in enumerate(ex["questions"]):
                rendered = cbt_mod.rasterize_svg(q.get("figId"), fig_map, png_cache)
                stem_html = cbt_mod.md_to_html(q["text"])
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
                    "domain": q.get("domain") or "English R&W",
                    "difficulty": q.get("difficulty") or "medium",
                    "text": stem_html,
                    "choices": [cbt_mod.md_to_html(c) for c in q["choices"]],
                    "answer": int(q.get("answer", 0)),
                    "sol": cbt_mod.md_to_html(q.get("sol") or ""),
                    "isQC": False,
                    "rule_title": "",
                    "rule_body": "",
                    "fig": fig_obj,
                })
                ex_idx += 1

        with open(os.path.join(cbt_dir, f"{track}-rules-atlas.json"), "w", encoding="utf-8") as f:
            json.dump({"track": track, "rules": rules_atlas}, f, ensure_ascii=False, separators=(",", ":"))

        prep_summary = cbt_mod.build_pack_shards(
            track, "prep", meta["prepTitle"], meta["prepTitleAr"], meta["prepSub"], meta["prepSubAr"],
            "course", file_names["prep"][0], file_names["prep"][1], prep_chapters, prep_items, cbt_dir
        )
        exams_summary = cbt_mod.build_pack_shards(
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
        print(f"  ✓ [{track}] CBT shards built: {manifest['totalQuestions']} Qs, {manifest['totalFigures']} figures, {manifest['totalRules']} rules")


if __name__ == "__main__":
    main()
