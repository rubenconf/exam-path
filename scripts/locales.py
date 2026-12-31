#!/usr/bin/env python3
"""Interface translations.

usage: locales.py            check every file in locales/
       locales.py fr         print the texts that still need translating, as JSON
       locales.py fr FILE    merge a translated JSON into FILE (locales/fr.json, or locale.json next to course.json)
"""
import json, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import SKILL, app_texts, load_locale, locale_errors

def main():
    texts = app_texts()
    if len(sys.argv) == 1:
        failed = False
        for p in sorted((SKILL / "locales").glob("*.json")):
            t = json.loads(p.read_text("utf-8"))
            bad = locale_errors(t) + [f"missing: {x!r}" for x in texts if x not in t] + [f"no longer used: {x!r}" for x in t if x not in texts]
            print(f"{p.stem}: {'OK' if not bad else ''}" + "".join(f"\n- {b}" for b in bad))
            failed |= bool(bad)
        sys.exit(failed)
    lang = sys.argv[1]
    have = load_locale(lang)
    if len(sys.argv) == 2:
        print(json.dumps({x: "" for x in texts if x not in have}, ensure_ascii=False, indent=1)); return
    target = Path(sys.argv[2])
    new = json.load(sys.stdin)
    bad = locale_errors(new) + [f"not an interface text: {x!r}" for x in new if x not in texts]
    if bad: sys.exit("Nothing was saved:\n- " + "\n- ".join(bad))
    old = json.loads(target.read_text("utf-8")) if target.is_file() else {}
    target.write_text(json.dumps(dict(sorted({**old, **new}.items())), ensure_ascii=False, indent=1) + "\n", "utf-8")
    left = len([x for x in texts if x not in {**have, **old, **new}])
    print(f"Saved {len(new)} texts in {target}. {left} left.")

main()
