#!/usr/bin/env python3
"""
Compiles all 12 ClipSAT-branded Word (.docx) books (6 Preparation Textbooks +
6 Twenty-Exam Books) into:
  /Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/EST & ACT Math ClipSAT/

Reads pre-assembled JSON payloads + deduplicated SVG figures from:
  /tmp/clipsat_est_act_books/{track}.json
Uses exact OpenXML styles, logo (media/rId20.png), header/footer templates from
Qudrat_1_GAT_ClipSAT.docx and Tahsili_Math_Part3_ClipSAT.docx, native Word
OMML equations (<m:oMath>), and high-DPI (180 DPI) rasterized SVG diagrams.
"""

import html as html_lib
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

import fitz  # PyMuPDF

TMP_DIR = "/tmp/clipsat_est_act_books"
OUT_DIR = "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/EST & ACT Math ClipSAT"
GMAT_OUT_DIR = "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/GMAT Math ClipSAT"
QUD_TEMPLATE = "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/Qudrat GAT ClipSAT/Qudrat_1_GAT_ClipSAT.docx"
TAH_TEMPLATE = "/Users/mohammedamy/Library/CloudStorage/GoogleDrive-mr.mohammed.abdallah@gmail.com/My Drive/Qudrat GAT ClipSAT/Tahsili_Math_Part3_ClipSAT.docx"

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
M_NS = "http://schemas.openxmlformats.org/officeDocument/2006/math"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
WP_NS = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
PIC_NS = "http://schemas.openxmlformats.org/drawingml/2006/picture"
REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"

for pfx, uri in [
    ("w", W_NS), ("m", M_NS), ("r", R_NS), ("wp", WP_NS), ("a", A_NS), ("pic", PIC_NS)
]:
    ET.register_namespace(pfx, uri)


def xml_esc(s: str) -> str:
    return (
        str(s or "")
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


# ── Minimal Robust LaTeX -> OMML Converter ───────────────────────────────────
SYM_MAP = {
    "times": "×", "div": "÷", "cdot": "·", "pm": "±", "mp": "∓",
    "le": "≤", "leq": "≤", "ge": "≥", "geq": "≥", "ne": "≠", "neq": "≠",
    "approx": "≈", "equiv": "≡", "sim": "∼", "cong": "≅",
    "to": "→", "rightarrow": "→", "leftarrow": "←", "Rightarrow": "⇒", "Leftrightarrow": "⇔",
    "infty": "∞", "pi": "π", "theta": "θ", "alpha": "α", "beta": "β",
    "gamma": "γ", "delta": "δ", "Delta": "Δ", "sigma": "σ", "mu": "μ",
    "lambda": "λ", "phi": "φ", "omega": "ω", "angle": "∠", "triangle": "△",
    "parallel": "∥", "perp": "⊥", "circ": "∘", "degree": "°",
    "cup": "∪", "cap": "∩", "in": "∈", "notin": "∉", "subset": "⊂",
    "forall": "∀", "exists": "∃", "emptyset": "∅", "dots": "…", "ldots": "…",
    "cdots": "⋯", "quad": "  ", "qquad": "    ", "diamond": "⋄", "sum": "∑", "prod": "∏",
    "int": "∫", "partial": "∂", "nabla": "∇",
}


class TexParser:
    def __init__(self, tex: str):
        self.s = tex
        self.n = len(tex)
        self.i = 0

    def peek(self):
        return self.s[self.i] if self.i < self.n else ""

    def skip_ws(self):
        while self.i < self.n and self.s[self.i].isspace():
            self.i += 1

    def read_group_raw(self) -> str:
        self.skip_ws()
        if self.i >= self.n:
            return ""
        if self.s[self.i] == "{":
            self.i += 1
            depth = 1
            start = self.i
            while self.i < self.n and depth > 0:
                if self.s[self.i] == "{" and (self.i == 0 or self.s[self.i - 1] != "\\"):
                    depth += 1
                elif self.s[self.i] == "}" and (self.i == 0 or self.s[self.i - 1] != "\\"):
                    depth -= 1
                    if depth == 0:
                        res = self.s[start:self.i]
                        self.i += 1
                        return res
                self.i += 1
            return self.s[start:]
        if self.s[self.i] == "\\":
            start = self.i
            self.i += 1
            if self.i < self.n and self.s[self.i].isalpha():
                while self.i < self.n and self.s[self.i].isalpha():
                    self.i += 1
            elif self.i < self.n:
                self.i += 1
            return self.s[start:self.i]
        ch = self.s[self.i]
        self.i += 1
        return ch

    def parse_until(self, stop_tokens=()) -> str:
        out = []
        while self.i < self.n:
            self.skip_ws()
            if self.i >= self.n:
                break
            matched_stop = False
            for st in stop_tokens:
                if self.s.startswith(st, self.i):
                    matched_stop = True
                    break
            if matched_stop:
                break
            ch = self.s[self.i]
            if ch == "}":
                break
            atom = self.parse_atom()
            # Check ^ and _ scripts
            sup_raw = None
            sub_raw = None
            for _ in range(2):
                self.skip_ws()
                if self.i < self.n and self.s[self.i] == "^" and sup_raw is None:
                    self.i += 1
                    sup_raw = TexParser(self.read_group_raw()).parse_until()
                elif self.i < self.n and self.s[self.i] == "_" and sub_raw is None:
                    self.i += 1
                    sub_raw = TexParser(self.read_group_raw()).parse_until()
            if sup_raw is not None and sub_raw is not None:
                out.append(f"<m:sSubSup><m:e>{atom}</m:e><m:sub>{sub_raw}</m:sub><m:sup>{sup_raw}</m:sup></m:sSubSup>")
            elif sup_raw is not None:
                out.append(f"<m:sSup><m:e>{atom}</m:e><m:sup>{sup_raw}</m:sup></m:sSup>")
            elif sub_raw is not None:
                out.append(f"<m:sSub><m:e>{atom}</m:e><m:sub>{sub_raw}</m:sub></m:sSub>")
            else:
                out.append(atom)
        return "".join(out)

    def m_run(self, text: str) -> str:
        return f'<m:r><m:t xml:space="preserve">{xml_esc(text)}</m:t></m:r>'

    def parse_atom(self) -> str:
        ch = self.s[self.i]
        if ch == "{":
            grp = self.read_group_raw()
            return TexParser(grp).parse_until()
        if ch == "\\":
            self.i += 1
            if self.i < self.n and not self.s[self.i].isalpha():
                sym = self.s[self.i]
                self.i += 1
                if sym in (",", ";", ":", "!"):
                    return self.m_run(" ")
                if sym in ("{", "}", "%", "$", "#"):
                    return self.m_run(sym)
                if sym == "|":
                    return self.m_run("‖")
                return self.m_run(sym)
            cmd_start = self.i
            while self.i < self.n and self.s[self.i].isalpha():
                self.i += 1
            cmd = self.s[cmd_start:self.i]
            if cmd in ("frac", "dfrac", "tfrac", "cfrac"):
                num = TexParser(self.read_group_raw()).parse_until()
                den = TexParser(self.read_group_raw()).parse_until()
                return f"<m:f><m:num>{num}</m:num><m:den>{den}</m:den></m:f>"
            if cmd == "sqrt":
                self.skip_ws()
                deg = ""
                if self.i < self.n and self.s[self.i] == "[":
                    self.i += 1
                    end = self.s.find("]", self.i)
                    if end != -1:
                        deg = TexParser(self.s[self.i:end]).parse_until()
                        self.i = end + 1
                rad = TexParser(self.read_group_raw()).parse_until()
                if deg:
                    return f"<m:rad><m:radPr><m:degHide m:val=\"0\"/></m:radPr><m:deg>{deg}</m:deg><m:e>{rad}</m:e></m:rad>"
                return f"<m:rad><m:radPr><m:degHide m:val=\"1\"/></m:radPr><m:deg/><m:e>{rad}</m:e></m:rad>"
            if cmd == "left":
                self.skip_ws()
                beg = self.read_delim()
                inner = self.parse_until(stop_tokens=("\\right",))
                end = ")"
                if self.s.startswith("\\right", self.i):
                    self.i += 6
                    self.skip_ws()
                    end = self.read_delim()
                return f'<m:d><m:dPr><m:begChr m:val="{xml_esc(beg)}"/><m:endChr m:val="{xml_esc(end)}"/></m:dPr><m:e>{inner}</m:e></m:d>'
            if cmd in ("text", "mathrm", "mathbf", "boldsymbol", "operatorname"):
                inner_txt = self.read_group_raw()
                return self.m_run(re.sub(r"\\([%${}])", r"\1", inner_txt))
            if cmd == "begin":
                env = self.read_group_raw()
                end_tok = f"\\end{{{env}}}"
                end_idx = self.s.find(end_tok, self.i)
                body_str = self.s[self.i:end_idx] if end_idx != -1 else self.s[self.i:]
                self.i = (end_idx + len(end_tok)) if end_idx != -1 else self.n
                if "matrix" in env or env in ("cases", "array"):
                    rows = [r for r in body_str.split("\\\\") if r.strip()]
                    mr_xml = []
                    for r in rows:
                        cells = [TexParser(c.strip()).parse_until() for c in r.split("&")]
                        mr_xml.append("<m:mr>" + "".join(f"<m:e>{c}</m:e>" for c in cells) + "</m:mr>")
                    mat_xml = f"<m:m>{''.join(mr_xml)}</m:m>"
                    if env == "pmatrix":
                        return f'<m:d><m:dPr><m:begChr m:val="("/><m:endChr m:val=")"/></m:dPr><m:e>{mat_xml}</m:e></m:d>'
                    if env == "bmatrix":
                        return f'<m:d><m:dPr><m:begChr m:val="["/><m:endChr m:val="]"/></m:dPr><m:e>{mat_xml}</m:e></m:d>'
                    if env == "vmatrix":
                        return f'<m:d><m:dPr><m:begChr m:val="|"/><m:endChr m:val="|"/></m:dPr><m:e>{mat_xml}</m:e></m:d>'
                    return mat_xml
                return TexParser(body_str).parse_until()
            if cmd in ("sin", "cos", "tan", "sec", "csc", "cot", "ln", "log", "lim", "min", "max", "det"):
                return self.m_run(cmd)
            if cmd in ("bar", "overline", "vec", "hat"):
                arg = TexParser(self.read_group_raw()).parse_until()
                return arg
            if cmd in SYM_MAP:
                return self.m_run(SYM_MAP[cmd])
            return self.m_run(cmd)
        # Regular char chunk until control / script / brace
        start = self.i
        while self.i < self.n and self.s[self.i] not in "\\{}^_":
            self.i += 1
        return self.m_run(self.s[start:self.i])

    def read_delim(self) -> str:
        if self.i >= self.n:
            return ""
        if self.s[self.i] == "\\":
            self.i += 1
            if self.i < self.n:
                d = self.s[self.i]
                self.i += 1
                return "{" if d == "{" else ("}" if d == "}" else ("‖" if d == "|" else d))
        ch = self.s[self.i]
        self.i += 1
        return "" if ch == "." else ch


def latex_to_omml(tex: str) -> str:
    clean = (
        str(tex or "")
        .replace("⋄", "\\diamond ")
        .replace("–", "-")
        .replace("—", "-")
        .replace("−", "-")
        .strip()
    )
    try:
        inner = TexParser(clean).parse_until()
        if not inner:
            inner = f'<m:r><m:t xml:space="preserve">{xml_esc(clean)}</m:t></m:r>'
        xml_str = f'<m:oMath xmlns:m="{M_NS}">{inner}</m:oMath>'
        ET.fromstring(xml_str)
        return f"<m:oMath>{inner}</m:oMath>"
    except Exception:
        return f'<m:oMath><m:r><m:t xml:space="preserve">{xml_esc(clean)}</m:t></m:r></m:oMath>'


def clean_html_keep_math(s: str) -> str:
    if not s:
        return ""
    out = str(s)
    out = re.sub(r"\\n(?=[A-Z0-9\s\\(])", "\n", out)
    out = re.sub(r"<\s*br\s*/?>", "\n", out, flags=re.I)
    out = re.sub(r"</\s*(?:p|div|li|tr)\s*>", "\n", out, flags=re.I)
    out = re.sub(r"<\s*li[^>]*>", "• ", out, flags=re.I)
    out = re.sub(r"<\s*(?:strong|b)\b[^>]*>([\s\S]*?)<\s*/\s*(?:strong|b)\s*>", r"**\1**", out, flags=re.I)
    out = re.sub(r"<[^>]+>", " ", out)
    out = html_lib.unescape(out)
    out = re.sub(r"\n{3,}", "\n\n", out)
    return "\n".join(line.strip() for line in out.splitlines() if line.strip())


MATH_TOKEN_RE = re.compile(r"\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$")


def rich_runs_xml(text: str, default_bold=False, default_color=None, default_sz=None) -> str:
    cleaned = clean_html_keep_math(text)
    if not cleaned:
        return ""
    # Protect currency amounts ($62, $1,250.50) from being mistaken for LaTeX $...$
    cleaned = re.sub(r"\$(\d+(?:,\d{3})*(?:\.\d+)?)(?=\s|[.,;:!?\)]|$)", "__CUR_DOLLAR__\\1", cleaned)
    parts = []
    pos = 0
    for m in MATH_TOKEN_RE.finditer(cleaned):
        if m.start() > pos:
            prose = cleaned[pos:m.start()].replace("__CUR_DOLLAR__", "$")
            parts.extend(_prose_runs(prose, default_bold, default_color, default_sz))
        raw_tex = next(g for g in m.groups() if g is not None).replace("__CUR_DOLLAR__", "$")
        parts.append(latex_to_omml(raw_tex))
        pos = m.end()
    if pos < len(cleaned):
        prose = cleaned[pos:].replace("__CUR_DOLLAR__", "$")
        parts.extend(_prose_runs(prose, default_bold, default_color, default_sz))
    return "".join(parts)


def _prose_runs(chunk: str, default_bold=False, default_color=None, default_sz=None):
    out = []
    # Split **bold** segments while preserving \n as <w:br/>
    segments = re.split(r"(\*\*[^*\n]+\*\*)", chunk)
    for seg in segments:
        if not seg:
            continue
        is_b = default_bold
        txt = seg
        if txt.startswith("**") and txt.endswith("**") and len(txt) > 4:
            is_b = True
            txt = txt[2:-2]
        lines = txt.split("\n")
        for li, line in enumerate(lines):
            if li > 0:
                out.append("<w:r><w:br/></w:r>")
            if line:
                rpr = ""
                rpr_bits = []
                if is_b:
                    rpr_bits.append("<w:b/>")
                if default_color:
                    rpr_bits.append(f'<w:color w:val="{default_color}"/>')
                if default_sz:
                    rpr_bits.append(f'<w:sz w:val="{default_sz}"/>')
                if rpr_bits:
                    rpr = f"<w:rPr>{''.join(rpr_bits)}</w:rPr>"
                out.append(f'<w:r>{rpr}<w:t xml:space="preserve">{xml_esc(line)}</w:t></w:r>')
    return out


def wp_p(style: str, inner_xml: str, align: str = None, extra_ppr: str = "") -> str:
    jc = f'<w:jc w:val="{align}"/>' if align else ""
    return f'<w:p><w:pPr><w:pStyle w:val="{style}"/>{jc}{extra_ppr}</w:pPr>{inner_xml}</w:p>'


def wp_text_p(style: str, text: str, align: str = None, extra_ppr: str = "", bold=False, color=None, sz=None) -> str:
    return wp_p(style, rich_runs_xml(text, bold, color, sz), align=align, extra_ppr=extra_ppr)


def wp_inline_pic(rid: str, w_px: int, h_px: int, max_w_in: float = 4.6) -> str:
    # 914400 EMU per inch; treat PNG pixels ~150-180 DPI capped neatly at max_w_in
    w_in = min(max_w_in, max(1.2, w_px / 140.0))
    scale = w_in / max(1, w_px)
    h_in = max(0.4, h_px * scale)
    cx = int(w_in * 914400)
    cy = int(h_in * 914400)
    return (
        f'<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="80"/></w:pPr>'
        f'<w:r><w:drawing><wp:inline><wp:extent cx="{cx}" cy="{cy}"/>'
        f'<wp:docPr id="1" name="Diagram"/><a:graphic xmlns:a="{A_NS}">'
        f'<a:graphicData uri="{PIC_NS}"><pic:pic xmlns:pic="{PIC_NS}">'
        f'<pic:nvPicPr><pic:cNvPr id="0" name="fig.png"/><pic:cNvPicPr/></pic:nvPicPr>'
        f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
        f'<a:prstGeom prst="rect"/></pic:spPr></pic:pic></a:graphicData></a:graphic>'
        f'</wp:inline></w:drawing></w:r></w:p>'
    )


def wp_table(headers: list, rows: list, center_cells: bool = False) -> str:
    ncols = max(1, len(headers))
    col_w = int(9300 / ncols)
    grid = "".join(f'<w:gridCol w:w="{col_w}"/>' for _ in range(ncols))
    borders = (
        '<w:tblBorders>'
        '<w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '</w:tblBorders>'
    )
    jc = "center" if center_cells else "left"
    trs = []
    # Header row
    h_cells = []
    for h_txt in headers:
        runs = rich_runs_xml(h_txt, default_bold=True, default_color="FFFFFF", default_sz="19")
        h_cells.append(
            f'<w:tc><w:tcPr><w:shd w:val="clear" w:fill="1B2A4A"/></w:tcPr>'
            f'<w:p><w:pPr><w:pStyle w:val="Compact"/><w:jc w:val="{jc}"/></w:pPr>{runs}</w:p></w:tc>'
        )
    trs.append(f'<w:tr><w:trPr><w:tblHeader w:val="true"/></w:trPr>{"".join(h_cells)}</w:tr>')
    # Data rows
    for r_idx, row in enumerate(rows):
        fill_attr = '<w:shd w:val="clear" w:fill="F8FAFC"/>' if (r_idx % 2 == 1) else ""
        r_cells = []
        for c_i in range(ncols):
            val = row[c_i] if c_i < len(row) else ""
            runs = rich_runs_xml(val, default_sz="19")
            r_cells.append(
                f'<w:tc><w:tcPr>{fill_attr}</w:tcPr>'
                f'<w:p><w:pPr><w:pStyle w:val="Compact"/><w:jc w:val="{jc}"/></w:pPr>{runs}</w:p></w:tc>'
            )
        trs.append(f'<w:tr>{"".join(r_cells)}</w:tr>')

    return (
        f'<w:tbl><w:tblPr><w:tblStyle w:val="Table"/><w:tblW w:type="pct" w:w="5000"/>{borders}</w:tblPr>'
        f'<w:tblGrid>{grid}</w:tblGrid>{"".join(trs)}</w:tbl>'
    )


def render_fig_or_table_docx(fig_id: str, fig_map: dict, used_fig_rels: dict, media_bytes: dict) -> str:
    if not fig_id or fig_id not in fig_map:
        return ""
    fg = fig_map[fig_id]
    if fg.get("isTable"):
        parts = []
        if fg.get("caption"):
            parts.append(wp_text_p("SubHead", fg["caption"], sz="20"))
        parts.append(wp_table(fg.get("headers") or ["Item", "Value"], fg.get("rows") or []))
        return "".join(parts)

    # Rasterize SVG -> PNG bytes once globally
    if fig_id not in media_bytes:
        svg_bytes = fg["svg"].encode("utf-8")
        doc = fitz.open(stream=svg_bytes, filetype="svg")
        pix = doc[0].get_pixmap(dpi=180)
        media_bytes[fig_id] = (pix.tobytes("png"), pix.width, pix.height)

    png_bytes, pw, ph = media_bytes[fig_id]
    if fig_id not in used_fig_rels:
        rid = f"rId{100 + len(used_fig_rels)}"
        used_fig_rels[fig_id] = (rid, f"media/{fig_id}.png", png_bytes)
    rid = used_fig_rels[fig_id][0]
    out = wp_inline_pic(rid, pw, ph)
    if fg.get("caption") and not fg.get("hasEmbeddedTitle"):
        out += wp_text_p("Intro", fg["caption"], align="center", sz="18")
    return out


def render_questions_docx(questions: list, ak_heading: str, fig_map: dict, used_fig_rels: dict, media_bytes: dict, split_sections: bool) -> str:
    letters = ["A", "B", "C", "D"]
    blocks = []
    last_sec = ""
    for qi, q in enumerate(questions):
        if split_sections and q.get("sectionTag") and q["sectionTag"] != last_sec:
            last_sec = q["sectionTag"]
            blocks.append(wp_text_p("Heading2", last_sec))
        q_runs = rich_runs_xml(f"**{qi + 1}.** {q['text']}", default_sz="21")
        blocks.append(wp_p("Question", q_runs))
        if q.get("figId"):
            blocks.append(render_fig_or_table_docx(q["figId"], fig_map, used_fig_rels, media_bytes))

        ch_list = q.get("choices") or []
        short_choices = all(len(clean_html_keep_math(c)) <= 16 for c in ch_list)
        if short_choices and len(ch_list) == 4:
            ch_runs = "".join(
                f'{rich_runs_xml(f"**{letters[ci]})** {c}")}' + ('<w:r><w:tab/></w:r>' if ci < 3 else '')
                for ci, c in enumerate(ch_list)
            )
            blocks.append(wp_p("Choices4", ch_runs))
        else:
            for ci in range(0, len(ch_list), 2):
                left = rich_runs_xml(f"**{letters[ci]})** {ch_list[ci]}")
                right = rich_runs_xml(f"**{letters[ci + 1]})** {ch_list[ci + 1]}") if ci + 1 < len(ch_list) else ""
                blocks.append(wp_p("Choices2", f"{left}<w:r><w:tab/></w:r>{right}" if right else left))

    # Page break before Answer Key + Worked Solutions
    blocks.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
    blocks.append(wp_text_p("Heading2", ak_heading))

    # 12-column compact Answer Key table
    headers = ["Q", "Ans"] * 6
    nrows = (len(questions) + 5) // 6
    rows = []
    for r in range(nrows):
        row = []
        for c in range(6):
            idx = r + c * nrows
            if idx < len(questions):
                ans_idx = questions[idx].get("answer", 0)
                ans_let = letters[ans_idx] if isinstance(ans_idx, int) and 0 <= ans_idx < 4 else "A"
                row.extend([f"**{idx + 1}**", ans_let])
            else:
                row.extend(["", ""])
        rows.append(row)
    blocks.append(wp_table(headers, rows, center_cells=True))

    blocks.append(wp_text_p("SubHead", "Worked solutions"))
    for qi, q in enumerate(questions):
        ans_idx = q.get("answer", 0)
        ans_let = letters[ans_idx] if isinstance(ans_idx, int) and 0 <= ans_idx < 4 else "A"
        sol_runs = rich_runs_xml(f"**{qi + 1}. ({ans_let})** {q.get('sol', '')}", default_sz="20")
        blocks.append(wp_p("KeySol", sol_runs))

    return "".join(blocks)


def build_docx_file(book: dict, fig_map: dict, out_docx_path: str, tpl_files: dict, merged_styles_xml: bytes, media_bytes: dict):
    used_fig_rels = {}
    body_parts = []

    # Cover Page (ClipSAT logo + Brand + Title + Subtitles + Author + Note)
    body_parts.append(
        '<w:p><w:pPr><w:spacing w:before="600"/><w:jc w:val="center"/></w:pPr>'
        '<w:r><w:drawing><wp:inline><wp:extent cx="1913924" cy="2160000"/>'
        '<wp:docPr id="381" name="Picture 381"/><a:graphic xmlns:a="{A}">'
        '<a:graphicData uri="{P}"><pic:pic xmlns:pic="{P}">'
        '<pic:nvPicPr><pic:cNvPr id="0" name="image.png"/><pic:cNvPicPr/></pic:nvPicPr>'
        '<pic:blipFill><a:blip r:embed="rId20"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1913924" cy="2160000"/></a:xfrm>'
        '<a:prstGeom prst="rect"/></pic:spPr></pic:pic></a:graphicData></a:graphic>'
        '</wp:inline></w:drawing></w:r></w:p>'.format(A=A_NS, P=PIC_NS)
    )
    body_parts.append(wp_text_p("Brand", "ClipSAT"))
    body_parts.append(wp_text_p("TitleMain", book["title"]))
    body_parts.append(wp_text_p("TitleSub", book["subTitle"]))
    body_parts.append(wp_text_p("TitleSub2", book["subTitle2"]))
    body_parts.append(wp_text_p("Author", "Mr Mohamed Abdallah"))
    body_parts.append(wp_text_p("TitleNote", book["note"]))
    body_parts.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')

    # Contents
    body_parts.append(wp_text_p("Heading1", "Contents"))
    if book["kind"] == "prep":
        for ch in book["chapters"]:
            line = f"**{ch['title']}**  —  {len(ch['rules'])} rules & laws · {len(ch['worked'])} worked examples · {len(ch['practiceQuestions'])} practice Qs"
            body_parts.append(wp_text_p("TocList", line))
        total_prac = sum(len(ch["practiceQuestions"]) for ch in book["chapters"])
        per_ch = len(book["chapters"][0]["practiceQuestions"]) if book["chapters"] else 25
        body_parts.append(wp_text_p("SubHead", "How to use this preparation book"))
        body_parts.append(wp_text_p("Intro", f"Each chapter starts with highlighted definitions, laws, formulas, and trap warnings, followed by worked examples and a {per_ch}-question mastery practice set ({total_prac} unique questions across {len(book['chapters'])} chapters) with an answer key and worked solutions."))

        for ch in book["chapters"]:
            body_parts.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
            body_parts.append(wp_text_p("PartTitle", f"Chapter {ch['chNum']}"))
            body_parts.append(wp_text_p("Heading1", ch["title"]))
            for intr in ch["intros"]:
                if intr.get("heading"):
                    body_parts.append(wp_text_p("SubHead", intr["heading"]))
                if intr.get("body"):
                    body_parts.append(wp_text_p("Intro", intr["body"]))
            for r in ch["rules"]:
                body_parts.append(wp_text_p("Heading2", r["label"]))
                body_parts.append(wp_text_p("RuleBox", r["body"]))
            for tbl in ch["tables"]:
                if tbl.get("caption"):
                    body_parts.append(wp_text_p("SubHead", tbl["caption"]))
                body_parts.append(wp_table(tbl.get("headers") or [], tbl.get("rows") or []))
            for fg in ch["chFigs"]:
                body_parts.append(render_fig_or_table_docx(fg["figId"], fig_map, used_fig_rels, media_bytes))
                f_meta = fig_map.get(fg["figId"], {})
                if fg.get("caption") and not f_meta.get("hasEmbeddedTitle"):
                    body_parts.append(wp_text_p("Intro", fg["caption"], align="center", sz="18"))
            if ch["worked"]:
                body_parts.append(wp_text_p("SubHead", "Worked Questions"))
                for wi, w in enumerate(ch["worked"]):
                    body_parts.append(wp_text_p("Question", f"**{wi + 1}. [{w['label']}]** {w['problem']}"))
                    if w.get("figId"):
                        body_parts.append(render_fig_or_table_docx(w["figId"], fig_map, used_fig_rels, media_bytes))
                    body_parts.append(wp_text_p("Solution", f"**Solution.** {w['solution']}"))
            body_parts.append(wp_text_p("SubHead", f"Chapter {ch['chNum']} Practice Set ({len(ch['practiceQuestions'])} Questions)"))
            body_parts.append(
                render_questions_docx(ch["practiceQuestions"], f"Answer Key: Chapter {ch['chNum']}", fig_map, used_fig_rels, media_bytes, False)
            )
    else:
        for ex in book["exams"]:
            body_parts.append(wp_text_p("TocList", f"**{ex['title']}** · {ex['qCount']} questions · {ex['minutes']} minutes · {ex['figCount']} diagrams"))
        body_parts.append(wp_text_p("SubHead", "How to use these 20 model tests"))
        body_parts.append(wp_text_p("Intro", f"{book['calcNote']} Answer each timed paper cleanly, then mark against the 12-column Answer Key and Worked Solutions."))
        for ex in book["exams"]:
            body_parts.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
            body_parts.append(wp_text_p("Heading1", ex["title"]))
            body_parts.append(wp_text_p("Intro", ex["intro"]))
            split_secs = any(bool(q.get("sectionTag")) for q in ex["questions"])
            body_parts.append(
                render_questions_docx(ex["questions"], f"Answer Key: {ex['title']}", fig_map, used_fig_rels, media_bytes, split_secs)
            )

    # Extract sectPr from template document.xml so page margins & header1/footer1 stay identical
    orig_doc = tpl_files["word/document.xml"].decode("utf-8")
    sect_m = re.search(r"(<w:sectPr\b[\s\S]*?</w:sectPr>)", orig_doc)
    sect_xml = sect_m.group(1) if sect_m else '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1191" w:right="907" w:bottom="1077" w:left="907" w:header="708" w:footer="708"/></w:sectPr>'

    doc_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" '
        'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'
        f'<w:body>{"".join(body_parts)}{sect_xml}</w:body></w:document>'
    ).encode("utf-8")

    # Sanity parse document.xml before packaging
    ET.fromstring(doc_xml)

    # Update header1.xml text dynamically with current book headerTitle
    hdr_xml = tpl_files["word/header1.xml"].decode("utf-8").replace(
        "  |  Qudrat 1 GAT: Quantitative", f"  |  {xml_esc(book['headerTitle'])}"
    ).encode("utf-8")

    # Update document.xml.rels cleanly with new figure rIds
    rels_root = ET.fromstring(tpl_files["word/_rels/document.xml.rels"])
    for fig_id, (rid, target, _png) in used_fig_rels.items():
        ET.SubElement(
            rels_root,
            f"{{{REL_NS}}}Relationship",
            {"Id": rid, "Type": f"{R_NS}/image", "Target": target},
        )
    rels_xml = ET.tostring(rels_root, encoding="utf-8", xml_declaration=True)

    with zipfile.ZipFile(out_docx_path, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for name, data in tpl_files.items():
            if name.startswith("word/media/") and name != "word/media/rId20.png":
                continue
            if name == "word/document.xml":
                zout.writestr(name, doc_xml)
            elif name == "word/styles.xml":
                zout.writestr(name, merged_styles_xml)
            elif name == "word/header1.xml":
                zout.writestr(name, hdr_xml)
            elif name == "word/_rels/document.xml.rels":
                zout.writestr(name, rels_xml)
            else:
                zout.writestr(name, data)
        for _fid, (_rid, target, png_bytes) in used_fig_rels.items():
            zout.writestr(f"word/{target}", png_bytes)


def merge_styles(qud_styles_bytes: bytes, tah_styles_bytes: bytes) -> bytes:
    q_root = ET.fromstring(qud_styles_bytes)
    t_root = ET.fromstring(tah_styles_bytes)
    existing = {el.attrib.get(f"{{{W_NS}}}styleId") for el in q_root.findall(f"{{{W_NS}}}style")}
    for el in t_root.findall(f"{{{W_NS}}}style"):
        sid = el.attrib.get(f"{{{W_NS}}}styleId")
        if sid and sid not in existing:
            q_root.append(el)
            existing.add(sid)
    return ET.tostring(q_root, encoding="utf-8", xml_declaration=True)


def main():
    only_track = None
    for a in sys.argv[1:]:
        if a.startswith("--only="):
            only_track = a.split("=", 1)[1].strip()
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(GMAT_OUT_DIR, exist_ok=True)
    with zipfile.ZipFile(QUD_TEMPLATE, "r") as zq:
        tpl_files = {n: zq.read(n) for n in zq.namelist()}
    with zipfile.ZipFile(TAH_TEMPLATE, "r") as zt:
        tah_styles = zt.read("word/styles.xml")
    merged_styles = merge_styles(tpl_files["word/styles.xml"], tah_styles)

    media_bytes = {}
    tracks = ("est", "est2", "est2l2", "act", "act2", "act2l2", "gmat")
    for tr in tracks:
        if only_track and tr != only_track:
            continue
        p = os.path.join(TMP_DIR, f"{tr}.json")
        data = json.load(open(p, "r", encoding="utf-8"))
        cfg = data["cfg"]
        fig_map = data["figMap"]
        tr_out_dir = GMAT_OUT_DIR if tr == "gmat" else OUT_DIR
        for key, suffix in (("prepBook", "Preparation_Book_ClipSAT"), ("examsBook", "20_Practice_Exams_ClipSAT")):
            out_docx = os.path.join(tr_out_dir, f"{cfg['prefix']}_{suffix}.docx")
            build_docx_file(data[key], fig_map, out_docx, tpl_files, merged_styles, media_bytes)
            sz_mb = os.path.getsize(out_docx) / (1024 * 1024)
            print(f"✓ DOCX built: {os.path.basename(out_docx)} ({sz_mb:.2f} MB)")


if __name__ == "__main__":
    main()
