#!/usr/bin/env python3
"""Sort the files of a course and extract their text. It only reads the folder."""
import argparse, html, os, re, shutil, subprocess, sys, unicodedata, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# Windows consoles are not UTF-8 by default: accents would be saved wrong
for stream, enc in ((sys.stdin, "utf-8-sig"), (sys.stdout, "utf-8"), (sys.stderr, "utf-8")):
    if hasattr(stream, "reconfigure"): stream.reconfigure(encoding=enc)

KINDS = [   # by file name, in several languages; add yours
    ("syllabus", r"syllab|rubric|grading|course.?(outline|guide|info)|gu[ií]a.*(docent|doc)|plan.?docente|r[uú]brica|avaluaci|evaluaci|programme|modulhandbuch|programma|ementa|present.*(assig|asig)"),
    ("exam", r"exam|midterm|\bfinals?\b|past.?paper|parcial|convocat|klausur|pr[uü]fung|partiel|esame|\bprova"),
    ("solution", r"soluti|soluci|solu[cç]|l[oö]sung|corrig|answers|resuelt|resolt|soluzion"),
    ("exercises", r"problem|exerc|ejerci|col.?lecci|coleccion|homework|assignment|sheet|[uü]bung|aufgabe|eserciz"),
    ("quiz", r"quiz|test|cuestionari|q[uü]estionari"),
    ("lab", r"\blab|practical|practica|pr[aà]ctica|informe|report|praktik"),
    ("notes", r"notes|apunt|resum|summary|appunti|anota|mitschrift"),
    ("theory", r"theor|teor|unit|topic|tema|slides|lectur|lecci|chapter|chapitre|kapitel|vorlesung|cours|capit"),
]
IGNORE = {".git", "node_modules", "__pycache__", "Study", ".claude"}
READS = {".pdf", ".docx", ".pptx", ".md", ".txt", ".html", ".htm", ".tex"}

def plain(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c)).lower()

def kind_of(rel):
    for text in (rel.name, str(rel.parent)):   # the name wins over the folder
        for k, pattern in KINDS:
            if re.search(pattern, text.lower()) or re.search(pattern, plain(text)):
                return k
    return "other"

def read_text(p):
    e = p.suffix.lower()
    if e == ".pdf":
        if not shutil.which("pdftotext"):
            return None
        r = subprocess.run(["pdftotext", "-layout", str(p), "-"], capture_output=True, timeout=60)
        pages = r.stdout.decode("utf-8", "replace").split("\f")
        return "\n".join(f"[[page {i}]]\n{t}" for i, t in enumerate(pages, 1) if t.strip())
    if e in (".docx", ".pptx"):
        with zipfile.ZipFile(p) as z:
            parts = [n for n in z.namelist() if re.fullmatch(r"word/document\.xml|ppt/slides/slide\d+\.xml", n)]
            parts.sort(key=lambda n: int(re.search(r"(\d+)\.xml", n).group(1)) if re.search(r"\d+\.xml", n) else 0)
            xml = "\n".join(z.read(n).decode("utf-8", "replace") for n in parts)
        return html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"</(w|a):p>|<w:br/>", "\n", xml)))
    s = p.read_text("utf-8", "replace")
    if e in (".html", ".htm"):
        s = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"(?is)<(script|style).*?</\1>", "", s)))
    return s

def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("folder", type=Path)
    a.add_argument("--out", type=Path, required=True, help="temporary folder for the texts")
    a = a.parse_args()
    root = a.folder.resolve()
    if not root.is_dir():
        sys.exit(f"Folder not found: {root}")
    a.out.mkdir(parents=True, exist_ok=True)
    rels = []
    for d, subs, names in os.walk(root):
        subs[:] = sorted(s for s in subs if s not in IGNORE and not s.startswith("."))
        if "course.json" in names: subs[:] = []; continue      # the app itself
        rels += [(Path(d) / n).relative_to(root) for n in sorted(names) if not n.startswith(".")]

    def process(pair):
        i, rel = pair
        if rel.suffix.lower() not in READS:
            return rel, None, "-"
        try:
            t = read_text(root / rel)
        except Exception as ex:
            return rel, None, f"ERROR {type(ex).__name__}"
        if t is None:
            return rel, None, "pdftotext is missing"
        if len(re.sub(r"\[\[page \d+\]\]|\s", "", t)) < 40:
            return rel, None, "NO TEXT"
        f = a.out / f"{i:03d}-{re.sub(r'[^a-z0-9]+', '-', plain(rel.stem))[:60]}.txt"
        f.write_text(f"# {rel}\n{t}", "utf-8")
        return rel, f.name, f"{len(t.split())} words"

    with ThreadPoolExecutor(8) as ex:
        rows = list(ex.map(process, enumerate(rels)))
    groups = {}
    for rel, f, status in rows:
        groups.setdefault(kind_of(rel), []).append((rel, f, status))
    for t in [x[0] for x in KINDS] + ["other"]:
        g = groups.get(t, [])
        if not g:
            if t in ("syllabus", "exam", "exercises"):
                print(f"\n## {t}: NOT FOUND (by name; check by hand)")
            continue
        print(f"\n## {t} ({len(g)})")
        useful = [x for x in g if x[2] != "-"]
        for rel, f, status in useful:
            print(f"- {rel} | {status}" + (f" | {f}" if f else ""))
        if len(useful) < len(g):
            print(f"- and {len(g) - len(useful)} with no text to read (images, videos, code...)")
    print(f"\nTexts in: {a.out}")

main()
