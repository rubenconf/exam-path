#!/usr/bin/env python3
"""Open the app in the browser, or move the open tab to another screen.

usage: open_app.py <folder>/Study/course.json [screen or id] [--go]
  screen: guide, map, plan, theory, quiz, practice, exam, video, mock, mistakes, grade,
          or the id of a topic, an idea, a card, an exercise, a drill or a video
  --go:   open nothing new; move the tab that is already open
"""
import json, re, sys, time, webbrowser
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import app_file, build, load, validate
from activity import start

SCREENS = ("guide", "map", "plan", "theory", "quiz", "practice", "exam", "video", "mock", "mistakes", "grade")

def main():
    args = [a for a in sys.argv[1:] if a != "--go"]
    if not 1 <= len(args) <= 2: sys.exit(__doc__)
    origin = Path(args[0]).resolve()
    if not origin.is_file(): sys.exit(f"Not found: {origin}")
    c = load(origin)
    app = app_file(origin, c)
    sources = [origin, *(origin.parent / "notes").rglob("*.md")]
    if not app.is_file() or any(p.stat().st_mtime > app.stat().st_mtime for p in sources):
        bad = validate(c, origin.parent.parent)
        if bad: sys.exit("Some changed files have errors:\n- " + "\n- ".join(bad))
        build(c, origin)
    start(origin)
    routes = {}
    for t in c["topics"]:
        routes[t["id"]] = f"step/{t['id']}/0"
        if t.get("summary"): routes["topic-" + t["id"]] = "theory/topic-" + t["id"]
        routes.update({k["id"]: "idea/" + k["id"] for k in t.get("summary", {}).get("ideas", [])})
    for name, s in (("theory", "theory"), ("exercises", "exam"), ("drills", "practice"), ("videos", "video")):
        routes.update({x["id"]: f"{s}/{x['id']}" for x in c.get(name, [])})
    routes.update({s: s for s in SCREENS})
    target = args[1] if len(args) == 2 else "guide"
    if target not in routes: sys.exit(f"{target!r} does not exist. Options: {', '.join(routes)}")
    f = origin.parent / ".version.js"
    version = re.search(r"window\.APP_VERSION=.*?;", f.read_text("utf-8")) if f.is_file() else None
    order = json.dumps({"t": int(time.time() * 1000), "a": routes[target]})
    f.write_text((version.group(0) if version else "") + f"window.APP_GOTO={order};", "utf-8")
    if "--go" in sys.argv: print(f"Open tab: going to {routes[target]}"); return
    url = f"{app.as_uri()}#{routes[target]}"
    print(f"Opened: {url}" if webbrowser.open(url) else f"Could not open the browser. Open it by hand: {app}")

main()
