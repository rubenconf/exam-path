#!/usr/bin/env python3
"""Build the online demo: the example course as a web page. GitHub publishes it after every change.

usage: build_demo.py <empty folder>
"""
import shutil, sys, tempfile
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import SKILL, build, load, validate

REPO = "https://github.com/rubenconf/exam-path"
SITE = "https://rubenconf.github.io/exam-path/"
TEXT = "Turn your course folder into an app that shows you why things work, and a step-by-step path to your exam."
HEAD = f"""<title>Exam Path: try the example course</title>
<meta name="description" content="{TEXT}">
<meta property="og:title" content="Exam Path">
<meta property="og:description" content="{TEXT}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon.png">
<style>.demo{{padding:9px 16px;text-align:center;font-size:.92rem;line-height:1.4;background:var(--acs)}}.demo a{{font-weight:650;white-space:nowrap}}</style>
"""
# The exam is always 11 days away, so the plan starts today
START = """<script>{
const e = document.getElementById("course"), c = JSON.parse(e.textContent), n = new Date(), day = 864e5,
  move = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) + 11 * day - Date.parse(c.exam.date),
  shift = (d) => new Date(Date.parse(d) + move).toISOString().slice(0, 10);
c.exam.date = shift(c.exam.date);
for (const d of c.plan) d.day = shift(d.day);
e.textContent = JSON.stringify(c);
}</script>"""
BAR = f'<div class="demo">This is a made-up example course. <a href="{REPO}">Make one from your own folder</a></div>\n'

def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    out = Path(sys.argv[1])
    if out.exists() and any(out.iterdir()): sys.exit(f"{out} is not empty")
    with tempfile.TemporaryDirectory() as t:
        shutil.copytree(SKILL / "example", Path(t) / "example", ignore=shutil.ignore_patterns("*.html", "voice", "activity.jsonl", ".*.js"))
        course = Path(t) / "example" / "Study" / "course.json"
        c = load(course)
        bad = validate(c, course.parent.parent)
        if bad: sys.exit("- " + "\n- ".join(bad))
        build(c, course)
        page = next(course.parent.glob("*.html")).read_text("utf-8")
    def change(old, new):
        nonlocal page
        if page.count(old) != 1: sys.exit(f"The app has changed: {old!r} appears {page.count(old)} times. Update build_demo.py")
        page = page.replace(old, new)
    change("<title>Exam Path</title>\n", HEAD)
    change("<body>\n", "<body>\n" + BAR)
    change('"../" + a.split', f'"{REPO}/blob/main/example/" + a.split')      # the lecture notes are in the repository
    change("</script>\n<script>\n", "</script>\n" + START + "\n<script>\n")
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page, "utf-8")
    shutil.copy(SKILL / ".claude-plugin" / "icon.png", out / "icon.png")
    shutil.copy(SKILL / "docs" / "share.png", out / "share.png")
    print(f"OK: {out / 'index.html'}")

if __name__ == "__main__": main()
