#!/usr/bin/env python3
"""Build a course and use the whole app in a hidden browser, as a student would.

usage: test_app.py <folder>/Study/course.json

It needs Chrome, Chromium or Edge. Set BROWSER_PATH if it does not find yours. It works on a copy:
the course and the student's progress are not touched.
"""
import html, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import SKILL, build, load, validate

def browser():
    names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "msedge", "microsoft-edge"]
    places = [os.environ.get("BROWSER_PATH")] + [shutil.which(n) for n in names] + [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"]
    for root in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        places += [os.path.join(os.environ.get(root, ""), p) for p in (r"Google\Chrome\Application\chrome.exe", r"Microsoft\Edge\Application\msedge.exe")]
    found = next((p for p in places if p and Path(p).is_file()), None)
    if not found: sys.exit("Chrome, Chromium or Edge is needed for this test. Set BROWSER_PATH to the program")
    return found

def main():
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_file(): sys.exit(__doc__)
    origin = Path(sys.argv[1]).resolve()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) if sys.version_info >= (3, 10) else tempfile.TemporaryDirectory() as t:
        study = Path(t) / "Study"
        shutil.copytree(origin.parent, study, ignore=shutil.ignore_patterns("*.html", "voice", "activity.jsonl", ".live.js", ".version.js"))
        course = study / origin.name
        c = load(course)
        bad = validate(c, origin.parent.parent)
        if bad: sys.exit("- " + "\n- ".join(bad))
        build(c, course)
        page = next(study.glob("*.html"))
        test = (SKILL / "tests" / "app.js").read_text("utf-8")
        page.write_text(page.read_text("utf-8").replace("</body>", "<script>{\n" + test + "\n}</script></body>"), "utf-8")
        r = subprocess.run([browser(), "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", f"--user-data-dir={Path(t) / 'profile'}",
                            "--virtual-time-budget=20000", "--dump-dom", page.as_uri()], capture_output=True, timeout=180)
        found = re.search(r'<pre id="report">(.*?)</pre>', r.stdout.decode("utf-8", "replace"), re.S)
    if not found: sys.exit("The app did not finish loading:\n" + r.stderr.decode("utf-8", "replace")[-1500:])
    report = json.loads(html.unescape(found[1]))
    print(", ".join(f"{n} {what}" for what, n in report["counts"].items()))
    if report["problems"]: sys.exit("\n".join(["Problems:"] + ["- " + p for p in report["problems"]]))
    print("OK")

if __name__ == "__main__": main()
