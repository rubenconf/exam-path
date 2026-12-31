#!/usr/bin/env python3
"""Validate course.json and its notes, and build the app as one HTML file that works offline."""
import hashlib, ast, json, math, operator, random, re, sys, time, wave
from datetime import date
from pathlib import Path

# Windows consoles are not UTF-8 by default: accents would be saved wrong
for stream, enc in ((sys.stdin, "utf-8-sig"), (sys.stdout, "utf-8"), (sys.stderr, "utf-8")):
    if hasattr(stream, "reconfigure"): stream.reconfigure(encoding=enc)

SKILL = Path(__file__).resolve().parent.parent
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
       ast.Gt: operator.gt, ast.GtE: operator.ge, ast.Lt: operator.lt, ast.LtE: operator.le,
       ast.Eq: operator.eq, ast.NotEq: operator.ne}
FUNCTIONS = {"max": max, "min": min, "cond": lambda c, a, b: a if c else b, "mod": lambda a, b: a % b,
             "floor": math.floor, "ceil": math.ceil, "pow": pow, "log2": math.log2,
             "sqrt": math.sqrt, "abs": abs, "exp": math.exp, "ln": math.log, "sin": math.sin, "cos": math.cos, "tan": math.tan, "atan2": math.atan2}
# Texts this script needs from the locale files, besides the ones in app.js
APP_NAME = "Open app"
HEADINGS = ("Simpler", "Related", "In the exam", "What to read")

def calc(expr, v):
    def f(n):
        if isinstance(n, ast.Expression): return f(n.body)
        if isinstance(n, ast.Constant) and type(n.value) in (int, float): return n.value
        if isinstance(n, ast.Name): return math.pi if n.id == "pi" else v[n.id]
        if isinstance(n, ast.BinOp) and type(n.op) in OPS: return OPS[type(n.op)](f(n.left), f(n.right))
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -f(n.operand)
        if isinstance(n, ast.Compare) and len(n.ops) == 1: return OPS[type(n.ops[0])](f(n.left), f(n.comparators[0]))
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in FUNCTIONS: return FUNCTIONS[n.func.id](*map(f, n.args))
        raise ValueError(f"not allowed in an expression: {expr!r}")
    return f(ast.parse(str(expr).strip(), mode="eval"))

# ---------- languages

def app_texts():
    """Every text the interface can show, in English."""
    found = re.findall(r'\btr\(\s*"((?:[^"\\]|\\.)*)"', (SKILL / "assets" / "app.js").read_text("utf-8"))
    return sorted({*found, APP_NAME, *HEADINGS})

def locale_errors(texts):
    bad = []
    for en, t in texts.items():
        if not isinstance(t, str) or not t.strip(): bad.append(f"{en!r}: empty")
        elif re.search(r'[<>&"\\]', t): bad.append(f"{en!r}: the translation cannot contain < > & \" or \\")
        elif sorted(re.findall(r"\{\d\}", en)) != sorted(re.findall(r"\{\d\}", t)): bad.append(f"{en!r}: the {{0}} marks do not match")
    return bad

def load_locale(lang, folder=None):
    """locale.json next to course.json wins over locales/<lang>.json. 'pt-BR' falls back to 'pt'. English needs no file."""
    if not re.fullmatch(r"[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*", lang): sys.exit(f"'lang' must be a language code such as en, es or pt-BR, not {lang!r}")
    places = [SKILL / "locales" / f"{l}.json" for l in dict.fromkeys((lang.split("-")[0], lang))] + ([folder / "locale.json"] if folder else [])
    texts = {}
    for p in places:
        if not p.is_file(): continue
        new = json.loads(p.read_text("utf-8"))
        bad = locale_errors(new)
        if bad: sys.exit(f"{p.name}:\n- " + "\n- ".join(bad))
        texts.update(new)
    return texts

# ---------- notes

def read_note(p):
    """A note: data between '---' lines, text, and '## ...' sections."""
    m = re.match(r"---\n(.*?)\n---\n(.*)", p.read_text("utf-8").replace("\r\n", "\n"), re.S)
    if not m: raise ValueError("the data between '---' lines is missing at the top")
    d = {}
    for line in m.group(1).splitlines():
        if not line.strip(): continue
        k, _, v = line.partition(":")
        v = v.strip()
        d[k.strip()] = json.loads(v) if v.startswith('"') else v.strip("'")
    parts = re.split(r"(?m)^## (.+)\n", m.group(2))
    return d, parts[0].strip(), {t.strip(): x.strip() for t, x in zip(parts[1::2], parts[2::2])}

def load(origin, c=None):
    """course.json plus notes/**/*.md, which hold all the theory, plus the interface texts."""
    c = json.loads(json.dumps(c)) if c else json.loads(origin.read_text("utf-8"))
    c["lang"] = c.get("lang") or "en"
    c.setdefault("theory", [])
    c["ui"] = load_locale(c["lang"], origin.parent)
    topics, ideas, seen = {t["id"]: t for t in c["topics"]}, {}, set()
    items = lambda t: [x[2:].strip() for x in t.splitlines() if x.startswith("- ")]
    for p in sorted((origin.parent / "notes").rglob("*.md")):
        try:
            d, text, sections = read_note(p)
            section = lambda h: sections.get(h) or sections.get(c["ui"].get(h, h)) or ""
            if d["id"] in seen: raise ValueError(f"repeated id {d['id']!r}")
            seen.add(d["id"])
            if d["topic"] not in topics: raise ValueError(f"unknown topic {d['topic']!r}")
            if d["type"] == "idea":
                n = {k: d[k] for k in ("id", "title", "short")} | {"text": text, "detail": d.get("detail"), "simpler": section("Simpler"),
                     "links": re.findall(r"\[\[([\w-]+)", section("Related"))}
                if d.get("page"): n["page"] = int(d["page"])
                ideas.setdefault(d["topic"], []).append((int(d["order"]), n))
            elif d["type"] == "card":
                f = next((x for x in c.setdefault("theory", []) if x["id"] == d["id"]), None)
                if f is None: c["theory"].append(f := {"id": d["id"], "topic": d["topic"]})
                f.update(title=d["title"], text=text, source=d.get("source", ""))
            elif d["type"] == "topic":
                pages = [[x.strip() for x in l.split("|", 2)] for l in items(section("What to read"))]
                if any(len(x) != 3 for x in pages): raise ValueError("'What to read' lines look like: - 3-9 | read | What is there")
                topics[d["topic"]]["summary"] = {"source": d["source"], "file": d["file"], "idea": text, "exam": items(section("In the exam")),
                                                 "pages": [{"range": a, "level": b, "what": w} for a, b, w in pages], "ideas": []}
            else: raise ValueError(f"unknown type {d['type']!r}")
        except KeyError as e: sys.exit(f"{p.name}: {e} is missing")
        except ValueError as e: sys.exit(f"{p.name}: {e}")
    for t, l in ideas.items():
        if "summary" not in topics[t]: sys.exit(f"Topic {t} has ideas but no note of type 'topic'")
        topics[t]["summary"]["ideas"] = [n for _, n in sorted(l, key=lambda x: x[0])]
    return c

# ---------- validation

def validate(c, root):
    bad = []
    def check(where, fn):
        try: return fn()
        except KeyError as e: bad.append(f"{where}: {e} is missing or does not exist")
        except Exception as e: bad.append(f"{where}: {e}")
    def file_exists(where, x):
        if x.get("file") and not (root / x["file"]).is_file(): bad.append(f"{where}: file not found {x['file']!r}")
    def repeated(what, l):
        for i in sorted({i for i in l if l.count(i) > 1}): bad.append(f"repeated {what} id: {i}")
    for k in ("course", "exam", "topics", "plan", "exercises"):
        if k not in c: bad.append(f"'{k}' is missing")
    if bad: return bad
    if c["exam"].get("date"): check("exam.date", lambda: date.fromisoformat(c["exam"]["date"]))
    topics = {t["id"] for t in c["topics"]}
    drills = c.get("drills", [])
    ids = [x["id"] for x in c["exercises"] + drills]
    repeated("exercise", ids)
    for x in c["exercises"] + drills + c.get("mistakes", []):
        if x.get("topic") not in topics: bad.append(f"{x.get('id', x.get('mistake'))}: unknown topic {x.get('topic')!r}")
    for x in c["exercises"]:
        file_exists(x["id"], x)
        if x.get("type") not in ("exam", "collection"): bad.append(f"{x['id']}: type must be 'exam' or 'collection'")
        if not x.get("parts") and not x.get("file"): bad.append(f"{x['id']}: needs parts or a file")
        for a in x.get("parts", []):
            if not a.get("solution"): bad.append(f"{x['id']}.{a.get('id')}: no solution")
            elif a.get("origin") not in ("official", "own"): bad.append(f"{x['id']}.{a.get('id')}: origin must be 'official' or 'own'")
    if c.get("mock"): file_exists("mock", c["mock"])
    g = c.get("grading")
    if g:
        def grades():
            v = {x["id"]: x["value"] if x.get("value") is not None else x.get("assumed", 5) for x in g["variables"]}
            v[g["target"]]
            for f in g["formulas"]: v[f["id"]] = calc(f["expr"], v)
            if not 0 <= v[g["final"]] <= g.get("max", 10) + .001: raise ValueError(f"the final grade comes out as {v[g['final']]}")
        check("grading", grades)
    for p in drills:
        def drill():
            for _ in range(300):
                v = {k: random.choice(l) for k, l in p["vars"].items()}
                for k, e in p.get("calc", {}).items(): v[k] = calc(e, v)
                for t in [p["statement"]] + [x.get("explain", "") for x in p["fields"]] + [x["text"] for x in p["fields"]]:
                    for k in re.findall(r"\{(\w+)\}", t): v[k]
                    if "}$" in t and t.count("$") % 2: raise ValueError(f"a formula has only one $: {t!r}")
                for x in p["fields"]:
                    if "options" in x: x["options"][x["correct"]]; continue
                    if not math.isfinite(calc(x["answer"], v)): raise ValueError("the answer is not finite")
                    for e in x.get("also", []): calc(e, v)
                    for e in x.get("mistakes", []): e["say"], calc(e["when"], v)
        check(f"drill {p['id']}", drill)
    ideas = {k["id"] for t in c["topics"] for k in t.get("summary", {}).get("ideas", [])}
    theory = {t["id"] for t in c.get("theory", [])}
    for t in c.get("theory", []):
        if not t.get("text"): bad.append(f"theory {t['id']}: its note is missing in notes/")
        if t.get("topic") not in topics: bad.append(f"theory {t['id']}: unknown topic")
        for k in ("lead", "widget"):
            if t.get(k): check(f"{k} {t['id']}", lambda: widget(t[k]))
    drawings = {(t["id"], k): t[k] for t in c.get("theory", []) for k in ("lead", "widget") if t.get(k)}
    for x in c.get("exercises", []):
        for a in x.get("parts", []):
            if not a.get("see"): continue
            def see():
                q = a["see"]; w = drawings.get((q["card"], "lead" if q.get("lead") else "widget"))
                if not w: raise ValueError(f"card {q['card']!r} has no such drawing")
                if "case" in q and not 0 <= q["case"] < len(w.get("cases", [])): raise ValueError(f"no case {q['case']}")
                if "set" in q: settings(w, [{"say": "", "set": q["set"]}])
            check(f"exercise {x['id']}, part {a['id']}, see", see)
    known = theory | ideas
    for t in c["topics"]:
        if not t.get("summary"): continue
        def summary():
            s = t["summary"]
            if not (root / s["file"]).is_file(): raise ValueError(f"file not found {s['file']!r}")
            for k in s["ideas"]:
                if k.get("detail") and k["detail"] not in theory: raise ValueError(f"{k['id']}: unknown card {k['detail']!r}")
                for x in k["links"]:
                    if x not in ideas | theory: raise ValueError(f"{k['id']}: links to a note that does not exist {x!r}")
            for p in s["pages"]:
                if not re.match(r"\d+", p["range"]): raise ValueError(f"bad page range {p['range']!r}")
                if p["level"] not in ("read", "skim", "skip"): raise ValueError(f"unknown level {p['level']!r}: use read, skim or skip")
        check(f"topic {t['id']}", summary)
        known.add("topic-" + t["id"])
    for x in c["exercises"] + drills:
        for t in x.get("theory", []):
            if t not in known: bad.append(f"{x['id']}: unknown theory {t!r}")
    for d in c["plan"]:
        check(f"plan {d.get('day')}", lambda: date.fromisoformat(d["day"]))
        for t in d["tasks"]:
            if t.get("exercise") and t["exercise"] not in ids: bad.append(f"plan {d['day']}: unknown exercise {t['exercise']}")
            for x in t.get("theory", []):
                if x not in known: bad.append(f"plan {d['day']}: unknown theory {x!r}")
    repeated("test", [q["id"] for q in c.get("tests", [])])
    for q in c.get("tests", []):
        def test():
            if q["topic"] not in topics: raise ValueError(f"unknown topic {q['topic']!r}")
            q["explain"]
            if "options" in q:
                q["question"]; q["options"][q["correct"]]
                if len(set(q["options"])) < len(q["options"]): raise ValueError("repeated options")
            elif not re.search(r"\[\[.+?\]\]", q["text"]): raise ValueError("no [[blanks]]")
        check(f"test {q.get('id')}", test)
    check("confusions", lambda: confusions(c, topics, ideas, ids))
    check("resources", lambda: resources(c))
    repeated("video", [x["id"] for x in c.get("videos", [])])
    for x in c.get("videos", []): check(f"video {x.get('id')}", lambda: video(x, c, topics, ideas))
    return bad

def confusions(c, topics, ideas, exercises):
    """A confusion is what the student believes, and why it does not work. Answers point to it."""
    l = {x["id"]: x for x in c.get("confusions", [])}
    if len(l) < len(c.get("confusions", [])): raise ValueError("repeated id")
    for i, x in l.items():
        def bad(t): raise ValueError(f"{i}: {t}")
        for k in ("topic", "name", "why", "idea"):
            if not x.get(k): bad(f"{k!r} is missing")
        if x["topic"] not in topics: bad(f"unknown topic {x['topic']!r}")
        if x["idea"] not in ideas: bad(f"unknown idea {x['idea']!r}")
        if x.get("check") and x["check"] not in exercises: bad(f"unknown exercise {x['check']!r}")
        if x.get("first") and x["first"] not in l: bad(f"unknown confusion {x['first']!r}")
        if len(x["name"]) > 90: bad("'name' is longer than 90 characters")
        if len(x["why"]) > 260: bad("'why' is longer than 260 characters")
        seen, y = set(), i
        while y:
            if y in seen: bad("'first' goes round in a circle")
            seen.add(y); y = l[y].get("first") if y in l else None
    used = set()
    def tag(where, v):
        if v is None: return
        if v not in l: raise ValueError(f"{where}: unknown confusion {v!r}")
        used.add(v)
    def options(where, x):
        for k, v in x.get("wrong", {}).items():
            if not k.isdigit() or int(k) >= len(x["options"]) or int(k) == x["correct"]: raise ValueError(f"{where}: 'wrong' names option {k!r}, which is not a wrong one")
            tag(where, v)
    for q in c.get("tests", []): tag(q["id"], q.get("confusion")); options(q["id"], q)
    for m in c.get("mistakes", []): tag(m["mistake"], m.get("confusion"))
    for p in c.get("drills", []):
        for f in p["fields"]:
            options(p["id"], f)
            for m in f.get("mistakes", []): tag(p["id"], m.get("confusion"))
    for t in c.get("theory", []):
        for k in ("lead", "widget"): tag(t["id"], (t.get(k) or {}).get("confusion"))
    for i in l:
        if i not in used: raise ValueError(f"{i}: no answer points to it, so it can never be detected")

def resources(c):
    """One link per confusion, and only as a last resort: links must never become a list to work through."""
    known = {x["id"] for x in c.get("confusions", [])}
    l = c.get("resources", [])
    for r in l:
        def bad(t): raise ValueError(f"{r.get('id')}: {t}")
        for k in ("id", "confusion", "title", "url", "kind", "lang", "minutes", "author", "why", "checked"):
            if not r.get(k): bad(f"{k!r} is missing")
        if r["confusion"] not in known: bad(f"unknown confusion {r['confusion']!r}")
        if not re.fullmatch(r"https://[^\s\"'<>]+", r["url"]): bad("the address must start with https://")
        if r["kind"] not in ("video", "article", "interactive"): bad("kind must be video, article or interactive")
        if r["minutes"] > 15: bad("over 15 minutes: choose a 'part', and count only its minutes")
        if len(r["why"]) > 160: bad("'why' is longer than 160 characters")
        date.fromisoformat(r["checked"])
    for k in ("id", "confusion"):
        v = [r[k] for r in l]
        for x in sorted(set(v)):
            if v.count(x) > 1: raise ValueError(f"{v.count(x)} with the {k} {x!r}: keep the best")

def video(x, c, topics, ideas):
    x["title"]
    if x["topic"] not in topics: raise ValueError(f"unknown topic {x['topic']!r}")
    if x.get("idea") and x["idea"] not in ideas: raise ValueError(f"unknown idea {x['idea']!r}")
    widgets = {(t["id"], k == "lead"): t[k] for t in c.get("theory", []) for k in ("lead", "widget") if t.get(k)}
    if not x["shots"]: raise ValueError("no shots")
    seconds = sum(max(s.get("seconds", 0), 1.3 + len(s["say"]) / 14, 7 * len(s.get("press", []))) for s in x["shots"])
    if seconds > 120: raise ValueError(f"{seconds:.0f} s is too long: 120 at most, better under 60")
    for n, s in enumerate(x["shots"], 1):
        if len(s["say"]) > 200: raise ValueError(f"shot {n}: 'say' has {len(s['say'])} characters, 200 at most")
        if ("card" in s) == ("show" in s): raise ValueError(f"shot {n}: needs either 'card' or 'show'")
        moves = {k for k in ("set", "to", "step", "press", "t", "mark", "zoom") if k in s}
        if "show" in s:
            if moves: raise ValueError(f"shot {n}: {sorted(moves)} only work with a card")
            continue
        if (s["card"], bool(s.get("lead"))) not in widgets: raise ValueError(f"shot {n}: card {s['card']!r} has no {'lead' if s.get('lead') else 'widget'}")
        w = widgets[s["card"], bool(s.get("lead"))]
        if ("t" in s or "mark" in s) and w["type"] != "trace": raise ValueError(f"shot {n}: 't' and 'mark' are for trace widgets")
        if "t" in s and not (len(s["t"]) == 2 and 0 <= s["t"][0] <= s["t"][1]): raise ValueError(f"shot {n}: 't' is [from, to]")
        if "zoom" in s:
            if w["type"] not in ("trace", "coherence") or not 1 <= s["zoom"]["by"] <= 4: raise ValueError(f"shot {n}: bad zoom")
            places = r"P\d+|workers|(" + "|".join(re.escape(a["id"]) for a in w["arrays"]) + r")(:\d+:\d+)?" if w["type"] == "trace" else r"[cmd]\d+"
            if not re.fullmatch(places, s["zoom"]["on"]): raise ValueError(f"shot {n}: cannot zoom on {s['zoom']['on']!r}")
        for q in s.get("mark", []):
            if not re.fullmatch("(" + "|".join(re.escape(a["id"]) for a in w["arrays"]) + r"):\d+:\d+", q): raise ValueError(f"shot {n}: bad cell {q!r}")
        controls = {k["id"]: k for k in w.get("controls", [])}
        for m in ("set", "to"):
            for k, v in s.get(m, {}).items():
                if k not in controls: raise ValueError(f"shot {n}: unknown control {k!r}")
                if not any(abs(v - o) < 1e-9 for o in choices(controls[k])): raise ValueError(f"shot {n}: {k} cannot be {v}")
        if "step" in s and not (w["type"] == "steps" and 1 <= s["step"] <= len(w["steps"])): raise ValueError(f"shot {n}: no step {s['step']}")
        for q in s.get("press", []):
            if w["type"] != "coherence" or not re.fullmatch(r"\d+[rw]", q) or int(q[:-1]) >= w["cores"] * (w["nodes"] if w["mode"] == "numa" else 1):
                raise ValueError(f"shot {n}: bad press {q!r}")

def choices(k):
    """The values a control can take."""
    if "options" in k: return range(len(k["options"]))
    step = k.get("step", 1)
    return [k["min"] + i * step for i in range(int((k["max"] - k["min"]) / step + 1.001))]

VECTORS = {"arrow": ("from",), "ball": ("at",), "box": ("at", "size"), "curve": ("at",), "text": ("at",), "field": ("vector", "seed"),
           "body": ("start",), "face": (), "surface": ()}

def scene(e):
    """Try every expression of a scene at random points."""
    ids = [m["id"] for m in e["items"] if m["kind"] == "body"]
    axes = ("x", "y", "z", "vx", "vy", "vz")
    for _ in range(40):
        v = {k["id"]: random.choice(choices(k)) for k in e.get("controls", [])}
        r = lambda: random.uniform(.3, 1.5) * random.choice((-1, 1))
        v |= {"t": random.uniform(0, 5)} | {i + a: r() for i in ids for a in axes}
        for k, x in e.get("calc", {}).items(): v[k] = calc(x, v)
        for x in e.get("values", []): x["text"], calc(x["expr"], v)
        for m in e["items"]:
            if m["kind"] not in VECTORS: raise ValueError(f"unknown kind {m['kind']!r}")
            w = {**v, "p": 0}
            if m["kind"] in ("field", "body"): w |= {a: r() for a in axes}
            if m["kind"] == "surface": w |= {"x": r(), "y": r()}; calc(m["z"], w)
            if m["kind"] == "curve": w["s"] = calc(m["range"][0], w)
            if m["kind"] == "field" and calc(m["repeat"], w) > 60: raise ValueError("too many field lines (60 at most)")
            if m["kind"] == "arrow" and "to" not in m: m["vector"]
            if "width" in m and not 1 <= m["width"] <= 12: raise ValueError(f"{m['kind']}: width {m['width']} cannot be seen well. It is in pixels, from 1 to 12")
            for k in VECTORS[m["kind"]] + tuple(k for k in ("to", "vector", "velocity", "acceleration") if k in m):
                if len(m[k]) != 3: raise ValueError(f"{m['kind']}.{k} needs three values")
                for x in m[k]: calc(x, w)
            for q in m.get("points", []):
                for x in q: calc(x, w)
            for k in ("color", "r", "tilt", "only", "until", "repeat"):
                if k in m: calc(m[k], w)

def settings(e, steps):
    """The steps of an explanation only use controls and values that exist."""
    controls = {k["id"]: k for k in e.get("controls", [])}
    for x in steps:
        x["say"]
        for k, v in x.get("set", {}).items():
            if k not in controls or not any(abs(v - o) < 1e-9 for o in choices(controls[k])): raise ValueError(f"tour: {k} cannot be {v}")

def trace(e):
    arrays = {a["id"]: a for a in e["arrays"]}
    if e.get("line") and e["line"] > len(e["code"].split("\n")): raise ValueError("'line' is past the end of the code")
    settings(e, e.get("tour", []))
    for _ in range(40):
        v = {k["id"]: random.choice(choices(k)) for k in e.get("controls", [])}
        for k, x in e.get("calc", {}).items(): v[k] = calc(x, v)
        P, n = calc(e["workers"], v), 0
        if not 1 <= P <= 8: raise ValueError(f"{P} workers: from 1 to 8")
        size = {i: (calc(a.get("rows", "1"), v), calc(a["cols"], v)) for i, a in arrays.items()}
        if sum(r * k for r, k in size.values()) > 400: raise ValueError("over 400 cells: use a smaller case")
        for i, (r, k) in size.items():
            for a in range(int(r)):
                for b in range(int(k)):
                    calc(arrays[i].get("init", "1"), {**v, "r": a, "c": b})
                    if not 0 <= calc(arrays[i]["owner"], {**v, "r": a, "c": b}) < P: raise ValueError(f"{i}[{a}][{b}]: its owner is not a worker")
        calc(e.get("time", "1"), v); calc(e.get("message", "0"), {**v, "r": 0, "c": 0}); calc(e.get("message_time", "1"), {**v, "m": 1})
        def nest(k, y):
            nonlocal n
            if k == len(e["loops"]):
                n += 1
                if e.get("value"): calc(e["value"], {**y, **{f"v{j}": 1 for j in range(len(e["reads"]))}})
                w = e["write"]; r, q = calc(w.get("row", "0"), y), calc(w["col"], y)
                if not (0 <= r < size[w["array"]][0] and 0 <= q < size[w["array"]][1]): raise ValueError(f"it writes outside {w['array']}: [{r}][{q}]")
                for x in e["reads"]: size[x["array"]], calc(x.get("row", "0"), y), calc(x["col"], y)
                return
            l = e["loops"][k]; i, end, step = calc(l["from"], y), calc(l["to"], y), calc(l.get("step", "1"), y)
            if step <= 0: raise ValueError("a loop never ends")
            while i < end: nest(k + 1, {**y, l["var"]: i}); i += step
        nest(0, v)
        if not n: raise ValueError("the loops do nothing")

def widget(e):
    if e["type"] == "steps":
        n = {x["id"] for x in e["nodes"]}
        for x in e["nodes"]: x["x"], x["y"], x["text"]
        used = {y for a in e.get("edges", []) for y in a[:2]}
        for q in e["steps"]: q["text"]; used |= set(q.get("active", [])) | set(q.get("values", {}))
        if used - n: raise ValueError(f"unknown nodes {sorted(used - n)}")
        return
    if e["type"] == "coherence":
        if e["mode"] not in ("bus", "numa") or not 1 <= e["cores"] <= 8: raise ValueError("bad mode or cores")
        if e["mode"] == "numa" and not (2 <= e["nodes"] <= 8 and 0 <= e.get("home", 0) < e["nodes"]): raise ValueError("bad nodes or home")
        n = e["cores"] * (e["nodes"] if e["mode"] == "numa" else 1)
        for x in e.get("cases", []): x["name"], x["ask"], x["run"]
        for x in e.get("tour", []): x["say"]
        for x in e.get("cases", []) + e.get("tour", []):
            label = repr(x.get("name", x.get("say")))
            if not 0 <= x.get("home", 0) < e.get("nodes", 1): raise ValueError(f"{label}: bad home")
            for q in x.get("before", []) + ([x["run"]] if "run" in x else []):
                if not re.fullmatch(r"\d+[rw]", q) or int(q[:-1]) >= n: raise ValueError(f"{label}: bad access {q!r}")
        return
    if e["type"] == "trace": return trace(e)
    if e["type"] == "scene": return scene(e)
    if e["type"] not in ("timeline", "grid"): raise ValueError(f"unknown type {e['type']!r}")
    for _ in range(60):
        v = {k["id"]: random.choice(choices(k)) for k in e.get("controls", [])}
        for k, x in e.get("calc", {}).items(): v[k] = calc(x, v)
        for x in e.get("values", []): calc(x["expr"], v)
        rows = calc(e["rows"], v)
        if not 1 <= rows <= 64: raise ValueError(f"{rows} rows")
        if e["type"] == "grid":
            for i in range(int(rows)):
                for j in range(int(calc(e["cols"], v))):
                    calc(e["color"], {**v, "i": i, "j": j}); calc(e.get("height", 0), {**v, "i": i, "j": j})
        else:
            for b in e["bars"]:
                for p in range(int(calc(b["repeat"], v))):
                    w = {**v, "p": p}
                    if b.get("only") and not calc(b["only"], w): continue
                    if min(calc(b["start"], w), calc(b["dur"], w)) < 0: raise ValueError("a bar has negative time")
                    if not 0 <= calc(b["row"], w) < rows: raise ValueError("a bar is outside the rows")

# ---------- output

def app_file(origin, c):
    return origin.parent / f"{c['ui'].get(APP_NAME, APP_NAME)}.html"

def voice_file(c, shot):
    """The recorded line of a shot. Its name changes with the text and the voice."""
    return hashlib.sha256(f"{c.get('voice', c['lang'])}|{shot.get('voice', shot['say'])}".encode("utf-8")).hexdigest()[:16] + ".wav"

def add_voices(c, folder):
    """Tell the app which lines are recorded and how long they last."""
    for x in c.get("videos", []):
        for s in x["shots"]:
            f = folder / "voice" / voice_file(c, s)
            if f.is_file():
                with wave.open(str(f)) as w: s["audio"] = ["voice/" + f.name, round(w.getnframes() / w.getframerate(), 2)]

def build(c, origin):
    """Write the app and tell the tab that is already open."""
    v = str(time.time_ns())
    c = json.loads(json.dumps(c))     # the recordings are not part of course.json
    add_voices(c, origin.parent)
    data = json.dumps(c, ensure_ascii=False).replace("<", "\\u003c")
    page, style, script = ((SKILL / "assets" / f"app.{x}").read_text("utf-8") for x in ("html", "css", "js"))
    page = page.replace("__STYLE__", style).replace("__SCRIPT__", script)
    custom = origin.parent / "custom.js"      # optional: runs before the app starts
    if custom.is_file(): page = page.replace('<script type="application/json"', "<script>" + custom.read_text("utf-8").replace("</script", "<\\/script") + '</script>\n<script type="application/json"', 1)
    target = app_file(origin, c)
    target.write_text(page.replace("__VERSION__", v).replace("__COURSE__", data), "utf-8")
    signal = origin.parent / ".version.js"
    goto = re.search(r"window\.APP_GOTO=.*", signal.read_text("utf-8")) if signal.is_file() else None
    signal.write_text(f'window.APP_VERSION="{v}";' + (goto.group(0) if goto else ""), "utf-8")
    count = lambda k: len(c.get(k, []))
    print(f"OK: {target}\n{count('exercises')} exercises, {count('drills')} drills, {count('plan')} days, "
          f"{sum(len(t.get('summary', {}).get('ideas', [])) for t in c['topics'])} ideas, {count('theory')} cards, {count('tests')} questions, {count('videos')} videos, {count('confusions')} confusions, {count('resources')} links")
    missing = [] if c["lang"].split("-")[0] == "en" else [t for t in app_texts() if t not in c["ui"]]
    if missing: print(f"{len(missing)} interface texts have no '{c['lang']}' translation and show in English. List them with: locales.py {c['lang']}")

def main():
    if len(sys.argv) != 2: sys.exit("usage: build_app.py <folder>/Study/course.json")
    origin = Path(sys.argv[1]).resolve()
    try: c = load(origin)
    except json.JSONDecodeError as e: sys.exit(f"Broken JSON, line {e.lineno}: {e.msg}")
    bad = validate(c, origin.parent.parent)
    if bad: sys.exit("The app was not built:\n- " + "\n- ".join(bad))
    build(c, origin)

if __name__ == "__main__":
    main()
