#!/usr/bin/env python3
"""Change parts of the app without rewriting course.json.

usage: change.py <folder>/Study/course.json < change.json

{"put":    {"tests": [{"id": "q9", ...}]},       add, or update only the given fields if the id exists
 "remove": {"tests": ["q1"]},                    delete by id
 "set":    {"exam": {"date": "2030-06-15"}}}     change data that is not a list

The key is 'id', except in plan ('day') and mistakes ('mistake').
Theory does not go here: edit notes/*.md and run build_app.py.
If the result is not valid, nothing is touched.
"""
import json, os, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import build, load, validate

KEY = {"plan": "day", "mistakes": "mistake"}
LISTS = {"topics", "theory", "tests", "exercises", "drills", "plan", "mistakes", "videos", "confusions", "resources"}

def merge(a, b):
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(a.get(k), dict): merge(a[k], v)
        else: a[k] = v

def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    origin = Path(sys.argv[1]).resolve()
    c = json.loads(origin.read_text("utf-8"))
    try: m = json.load(sys.stdin)
    except json.JSONDecodeError as e: sys.exit(f"Broken change, line {e.lineno}: {e.msg}")
    odd = (set(m) - {"put", "remove", "set"}) | ((set(m.get("put", {})) | set(m.get("remove", {}))) - LISTS)
    if odd: sys.exit(f"Unknown: {', '.join(sorted(odd))}")
    if set(m.get("set", {})) & LISTS: sys.exit("Lists change with 'put' and 'remove'")
    for name, ids in m.get("remove", {}).items():
        k = KEY.get(name, "id")
        missing = set(ids) - {x[k] for x in c.get(name, [])}
        if missing: sys.exit(f"Not in {name}: {', '.join(sorted(missing))}")
        c[name] = [x for x in c[name] if x[k] not in ids]
    for name, xs in m.get("put", {}).items():
        k = KEY.get(name, "id")
        l = c.setdefault(name, [])
        for x in xs:
            if k not in x: sys.exit(f"'{k}' is missing in an item of {name}")
            if (name == "theory" and {"title", "text"} & set(x)) or (name == "topics" and "summary" in x):
                sys.exit(f"{x[k]}: theory is written in notes/*.md, not here")
            old = next((y for y in l if y.get(k) == x[k]), None)
            if old is None: l.append(x)
            else: old.update(x)
    if "plan" in c: c["plan"].sort(key=lambda d: d["day"])
    merge(c, m.get("set", {}))
    full = load(origin, c)
    bad = validate(full, origin.parent.parent)
    if bad: sys.exit("Nothing was changed:\n- " + "\n- ".join(bad))
    tmp = origin.with_suffix(".tmp")
    tmp.write_text(json.dumps(c, ensure_ascii=False, indent=1), "utf-8")
    os.replace(tmp, origin)
    build(full, origin)

main()
