# Data format

- [course.json](#coursejson)
- [Notes](#notes)
- [Cards and questions](#cards-and-questions)
- [Widgets](#widgets): `scene`, `timeline`, `grid`, `steps`, `trace`, `coherence`
- [Videos](#videos)
- [Confusions and advice](#confusions-and-advice)
- [Expressions](#expressions)

Keys and special values are always in English; the texts are in the student's language. `example/` is a complete course to copy from.

## course.json

Texts allow `**bold**`, `` `code` ``, `- ` lists, `$formulas$` and code blocks. No HTML. File paths are relative to the course folder, the one that contains `Study/`.

```json
{
  "lang": "en",
  "course": "Name",
  "exam": {"title": "Final exam", "date": "2030-06-14", "note": "what is still to be confirmed"},
  "advice": "What to do first and why, in 3-5 lines.",
  "grading": {
    "source": "Syllabus.pdf",
    "max": 10, "pass": 5,
    "variables": [
      {"id": "EX", "name": "Final exam", "value": null, "assumed": 5},
      {"id": "HW", "name": "Homework", "value": 7}
    ],
    "formulas": [{"id": "N", "name": "Final grade", "expr": "0.7*EX + 0.3*HW"}],
    "final": "N", "target": "EX",
    "warnings": ["Compulsory work, contradictions between documents..."]
  },
  "topics": [{"id": "t2", "name": "Topic 2", "priority": 1, "why": "4 of 4 exams, about 3 points"}],
  "plan": [
    {"day": "2030-06-03", "title": "Topic 2", "minutes": 150,
     "tasks": [{"text": "Do problem 1", "exercise": "ex26-1"}, {"text": "Read pages 3-9", "theory": ["topic-t2"]}]}
  ],
  "exercises": [
    {"id": "ex26-1", "topic": "t2", "type": "exam", "title": "Final 2026, problem 1",
     "file": "Exams/2026.pdf", "page": 1, "points": 3, "has_solution": true,
     "statement": "Faithful text.",
     "parts": [
       {"id": "a", "text": "Question", "points": 1, "code": false,
        "hints": ["small", "strong"], "solution": "Text", "origin": "official", "erratum": "optional"}
     ]},
    {"id": "col-16", "topic": "t2", "type": "collection", "title": "Exercise 16",
     "file": "Problems.pdf", "page": 14, "why": "Same kind as problem 1 of 2026"}
  ],
  "drills": [
    {"id": "d-fall", "topic": "t2", "title": "Falling", "based_on": "Final 2026, problem 1",
     "vars": {"g": [10], "t": [2, 3, 4]},
     "calc": {"v": "g*t"},
     "statement": "A stone falls for {t} s (g = {g}).",
     "fields": [
       {"text": "Speed (m/s)", "answer": "v", "also": [],
        "mistakes": [{"when": "g*t*t/2", "say": "That is the distance, not the speed."}],
        "explain": "{g} · {t}"},
       {"text": "In letters", "options": ["g·t", "g·t²"], "correct": 0, "explain": "Speed grows evenly."}
     ]}
  ],
  "mock": {"title": "Final 2024", "file": "Exams/2024.pdf", "minutes": 90, "sections": ["Problem 1", "Problem 2"]},
  "mistakes": [{"topic": "t2", "mistake": "What went wrong", "rule": "The right rule", "status": "pending"}]
}
```

- `lang`: language code of the interface. A `locale.json` next to this file adds or overrides texts.
- `max` and `pass`: the grading scale (10, 20, 100...). Scales of letters need a number behind them.
- `value: null` is an unknown grade, and `assumed` only the starting value of the calculator. Formulas run in order, so each can use the previous ones. Write conditions with `cond(...)`.
- `vars`: the app picks one value from each list. Choose values that give clean results by hand.
- `mistakes` of a field is the most valuable part: write the result each typical confusion would give, so the app can name it.
- `see` in a part (optional) opens a drawing with that situation, once the student has written something: `{"card": "numa-machine", "case": 1}`, or `{"card": "rows", "lead": true, "set": {"P": 4}}`.
- `type`: `exam` or `collection`. An exercise without `parts` opens the PDF and leaves a box for the answer.
- `has_solution`: warns that the PDF shows the solution next to the statement. `origin` of a solution: `official` or `own`.
- `status` of a mistake: `pending` or `solved`.
- Keep every `id` between versions: saved progress is tied to them.

## Notes

All theory lives in `Study/notes/<topic>/*.md`, never in `course.json`. Values that contain `: ` go in double quotes. There are three types.

**Idea**: one screen of the guide and one point of the map.

````markdown
---
id: orbit
type: idea
topic: gra
order: 1
title: An orbit is falling and missing
short: The planet always pulls straight at itself. With enough sideways speed, you keep missing it.
detail: see-orbit
page: 33
---

$$ F = \underbrace{G}_{\text{constant}} \cdot \frac{M m}{r^2} $$

## Simpler
Whirl a ball on a string: your hand only ever pulls inwards.

## Related
- [[inverse]]
````

`detail` (optional) is the `id` of a card: its widget shows at the top and its text under "I want more detail". `page` is the page of the topic PDF.

**Card** (`type: card`, with `id`, `topic`, `title`, `source`): a longer explanation. Its widget goes in `course.json`, under `theory`, with the same `id`.

**Topic** (`type: topic`, with `id: topic-<id>`, `topic`, `source`, `file`): the text is the big picture. It has `## In the exam` (a list) and `## What to read`, with lines like `- 28-34 | read | Cost of messages`. The level is `read`, `skim` or `skip`, and together they cover the whole PDF.

The headings `Simpler`, `Related`, `In the exam` and `What to read` also work as translated in the locale file.

**In the text:** paragraphs, `- ` lists, `**bold**`, code, `[[id]]`, formulas and diagrams.

- **Formulas:** `$...$` inline and `$$...$$` on its own line. Supported: `\frac`, `\sqrt`, `^`, `_`, `\underbrace{}_{}`, `\text`, `\vec`, Greek letters, `\cdot`, `\times`, `\infty`, `\propto`, `\approx`, `\le`, `\ge`, `\to`, `\sum`, `\int`, `\partial`, `\nabla`, `\sin`, `\log`, `\max` and similar. Anything unknown shows as code, so check it.
- **Diagrams:** a `diagram` code block whose first line is the kind:

```
flow
Core > asks > Bus > answers > Memory         (box > arrow > box)

cells
Cyclic | 0 1 2 0 1 2                         (one colour per number; other text is grey)

bars
P0 | compute 4 | send 2                      (name and length; "." is a gap)
P1 | . 6 | compute 4
```

## Cards and questions

```json
{
  "theory": [{"id": "see-orbit", "topic": "gra", "widget": {}}],
  "tests": [
    {"id": "q1", "topic": "gra", "question": "Which one is stronger?", "options": ["A", "B", "C"], "correct": 0, "explain": "Why."},
    {"id": "h1", "topic": "gra", "text": "At twice the distance, gravity is [[4|four]] times weaker.", "explain": "Why."}
  ]
}
```

- Link theory from exercises, drills and plan tasks with `"theory": ["see-orbit"]`. It can be a card, an idea or `topic-<id>`.
- In blanks, separate valid answers with `|`. Case, accents and spaces do not matter.
- Options are shuffled, so never write "all of the above". Make the wrong ones real confusions.

## Widgets

All of them take `title` and `help`. A card can show a second one above its `widget`, in `lead`. All but `steps` and `coherence` take these (`trace` has no `values`):

- `controls`: sliders `{"id": "a", "name": "Angle", "min": 0, "max": 90, "step": 5, "value": 45}` or choices `{"id": "m", "name": "Case", "options": ["One", "Two"], "value": 0}`, whose value is the position of the option.
- `calc`: names computed in order from the controls, to use in any expression.
- `values`: results shown below, `{"text": "Total", "expr": "T"}`.
- `color`: a number; each one is a colour that works in light and dark: 0 blue, 1 orange, 2 green, 6 red, 7 olive.

### `scene`

A small world in 3D (or flat) made of items. Use it for anything with shape, movement or forces.

```json
{"type": "scene", "title": "A charge in a magnetic field", "help": "Change the direction of launch.",
 "size": 2.7, "flat": false, "yaw": -0.6, "pitch": 0.3, "speed": 1,
 "controls": [{"id": "a", "name": "Angle", "min": 0, "max": 90, "step": 15, "value": 60}],
 "calc": {"th": "a*pi/180"},
 "items": [
   {"kind": "field", "vector": ["0", "0", "1"], "repeat": "9", "seed": ["1.5*(mod(p,3)-1)", "1.5*(floor(p/3)-1)", "0"], "color": "0"},
   {"kind": "body", "id": "q", "start": ["0", "0", "-2.2"], "velocity": ["1.6*sin(th)", "0", "1.6*cos(th)"],
    "acceleration": ["3*vy", "-3*vx", "0"], "until": "z>2.4", "trail": 900, "color": "1", "r": "0.15"},
   {"kind": "arrow", "from": ["qx", "qy", "qz"], "vector": ["0.5*qvy", "-0.5*qvx", "0"], "color": "6", "text": "push"}
 ],
 "values": [{"text": "Height", "expr": "qz"}]}
```

The world: `x` to the right, `y` away from you, `z` up. `size` is how far you see from the centre, usually 2.5 to 3. `flat: true` looks straight at the `x`-`z` plane without perspective, best for things that happen in a plane. `yaw` and `pitch` are the starting view. Every coordinate is an expression in a string, and vectors have three. All of them can use the controls, `calc` and the time `t` in seconds.

| kind | What it draws | Fields |
| --- | --- | --- |
| `field` | Lines that follow a vector field, with moving arrowheads | `vector` in terms of `x`,`y`,`z`; `repeat` lines (60 at most), each from `seed` in terms of `p`; `max`: stop where the field is stronger than this, as next to a charge |
| `body` | Something that moves by itself | `id`, `start`, `velocity`, `acceleration` in terms of `x`,`y`,`z`,`vx`,`vy`,`vz`; `until`: start again when true; `trail`: points of the path to keep; `r: "0"` hides the ball |
| `arrow` | A force, a speed, an axis | `from`, and `vector` or `to`; `text`, `width` in pixels (4 if you leave it out) |
| `ball` | A charge, a planet, an atom | `at`, `r`, `text` |
| `box` | A block, a magnet, a wire | `at`, `size`, `tilt` (radians, in the `x`-`z` plane) |
| `face` | A flat polygon: a slope, a frame, a plane | `points`, `alpha` from 0 to 1 |
| `curve` | A line: a wave, a wire, a function | `at` in terms of `s`, `range` `["from", "to"]`, `n` points, `width` in pixels (3 if you leave it out) |
| `surface` | A sheet: a pond, a function of two variables | `z` in terms of `x` and `y`, `range`, `n` cells per side (40 at most) |
| `text` | A label | `at`, `text` |

- Items can read a body with `id` `q` as `qx`, `qy`, `qz`, `qvx`, `qvy`, `qvz`. That is how you attach an arrow to it.
- `arrow`, `ball`, `box`, `face`, `curve` and `text` can repeat: `repeat` copies, numbered by `p` from 0. `only` hides those for which it is not true.
- Fields come from adding up sources. A charge at `(1, 0, 0)` gives `(x-1)/pow((x-1)*(x-1)+y*y+z*z, 1.5)` in `x`, and `y/pow(...)` and `z/pow(...)` in the others. A magnet outside its body is a positive source at one end and a negative one at the other.
- `example/Study/course.json` has eleven scenes to start from: slope, throw, orbit, inverse square, two charges, charged plates, wire, magnet, spiral, interference and standing wave.

### `timeline`

Bars in time. Each bar repeats for `p` from 0 to `repeat`-1. For processes, schedules, history or projects.

```json
{"type": "timeline", "title": "...", "row": "P", "rows": "P",
 "controls": [{"id": "P", "name": "Workers", "min": 2, "max": 6, "value": 4},
              {"id": "m", "name": "Case", "options": ["In a chain", "All at once"], "value": 0}],
 "calc": {"T": "cond(m==0, 10*P, 10)"},
 "bars": [{"repeat": "P", "row": "p", "start": "cond(m==0, p*10, 0)", "dur": "10", "text": "works", "color": 0, "only": "p<P"}],
 "values": [{"text": "Total", "expr": "T"}]}
```

The outer `row` is the letter in front of each row; `row_names` gives a list of names instead.

### `grid`

A matrix of cells `i`, `j` coloured by group. With `height` it can also be seen in 3D (`"start3d": true` to begin that way).

```json
{"type": "grid", "title": "...", "group": "P", "controls": [], "rows": "8", "cols": "8",
 "color": "floor(i/2)", "height": "i+j", "values": [], "legend": {"0": "free"}}
```

### `steps`

Boxes and lines that change step by step. `values` carry over from one step to the next.

```json
{"type": "steps", "title": "...", "width": 800, "height": 300,
 "nodes": [{"id": "a", "x": 100, "y": 80, "text": "Heart", "w": 130}, {"id": "b", "x": 500, "y": 80, "text": "Lungs"}],
 "edges": [["a", "b", "blood"]],
 "steps": [{"text": "What happens", "active": ["a", "b"], "values": {"a": "beats"}}]}
```

### `trace`

Square matrices with their numbers, visited by real code step by step, and next to them the workers and the messages between them. It works out by itself which values were computed earlier in the same loops, which belong to another worker, when they are sent and who waits. It has three parts: **Theory** (your `tour`), **Example** (free, with the controls) and **Exercise**, which asks which cells an iteration reads and explains each one.

```json
{"type": "trace", "title": "Row by row", "help": "When can P1 start?",
 "code": "for (int i = 1; i < n; i++)\n    for (int j = 0; j < n; j++)\n        A[i][j] = A[i][j] + A[i-1][j];", "line": 3,
 "controls": [{"id": "P", "name": "Workers", "min": 1, "max": 4, "value": 2}],
 "calc": {"n": "8"}, "workers": "P",
 "arrays": [{"id": "A", "name": "A", "rows": "n", "cols": "n", "owner": "min(P-1, floor(r/ceil(n/P)))"}],
 "loops": [{"var": "i", "from": "1", "to": "n"}, {"var": "j", "from": "0", "to": "n"}],
 "reads": [{"array": "A", "row": "i", "col": "j"}, {"array": "A", "row": "i-1", "col": "j"}],
 "write": {"array": "A", "row": "i", "col": "j"},
 "value": "v0+v1", "formula": "{0} + {1}",
 "time": "1", "message": "0", "message_time": "3+m",
 "tour": [{"t": 0, "say": "Each colour belongs to **one worker**."}, {"t": 5, "say": "P1 needs a row that P0 has."}, {"t": 60, "set": {"P": 4}, "say": "With four, the wait is longer."}]}
```

- `code` is what the student reads, with `line` highlighted. The app does not run it: `loops`, `reads` and `write` have to say the same. `to` is not included, and `step` is optional.
- `owner` gives the worker of each cell, in terms of `r` and `c`. Whoever owns the cell that is written computes it.
- `value` computes the new number from what it has read (`v0`, `v1`... in the order of `reads`) and `formula` shows that sum. A read outside the matrix counts as 0. `init` in an array gives its first numbers, from `r` and `c`.
- `tour` is the explanation: each step says one thing and plays until the time `t`, with the controls in `set`. 4 to 6 steps; look at each one and check it shows what it says.
- `message` groups the cells sent between two workers: `"0"` sends all of them together and `"floor(c/4)"` in blocks of 4 columns. `message_time` can use `m`, the cells it carries.
- A worker receives one message at a time, and does not compute while it sends. Data from before the loop is sent at the start.
- Leave `rows` out for a vector. 400 cells at most; 8 by 8 reads best. Check the final time against a formula you trust.

### `coherence`

A machine in 3D with one cache line in it: the messages, the line travelling, the states and the directory. Every copy carries its value, so it is clear when memory is left with an old one. `bus` is snooping with MSI (MESI optional); `numa` adds a directory with states U, S and M. Its parts are **Theory** (`tour`), **Examples** (`cases`), **Exercise** (who has the good value and how things end up) and **Try it yourself**.

```json
{"type": "coherence", "mode": "numa", "nodes": 4, "cores": 2, "home": 0, "title": "...",
 "tour": [{"say": "Core 2 reads. **Memory** gives it the value.", "run": "2r"}, {"before": ["2r"], "run": "5w", "say": "Core 5 writes: the other copy is **invalidated**."}],
 "cases": [{"name": "Exam, question 3b", "home": 1, "before": ["2w"], "run": "3r", "ask": "Cache 2 has it in M and core 3 wants to read. Who has the good value?"}]}
```

- `before` are the accesses already done (`2w`: core 2 writes; `2r`: reads) and `run` is the one that is played. `home` is the node where the line lives.
- In `cases` the student sees the question first and plays it after thinking. Use real exam questions.
- `confusion` (optional) is the one its questions point to.

## Videos

Short explanations of 30 to 60 seconds that play inside the app: a voice and subtitles over drawings that move by themselves, with a camera that goes to what is being said. They go in `course.json`, next to `theory`. If `idea` is set, its screen shows a button to watch the video.

```json
{"videos": [
  {"id": "v-spiral", "topic": "mag", "idea": "magforce", "title": "Why does it spiral?", "shots": [
    {"say": "A charge enters a magnetic field.", "card": "see-magforce", "set": {"a": 90}},
    {"say": "The push is always sideways, so it turns.", "card": "see-magforce", "seconds": 7},
    {"say": "Charge, speed and field: more of any means more push.", "voice": "Charge times speed times field.", "show": "$$ F = q \\cdot v \\cdot B $$"}
  ]}
]}
```

- Each shot has one line, `say`: 200 characters at most. It lasts as long as it takes to say it, or `seconds` if that is longer. `voice` replaces what is read aloud, for symbols that sound odd.
- It shows either `show` (text, formula or `diagram`) or `card`, the `id` of a card with a widget. Consecutive shots with the same card keep it running.
- `set` puts controls at a value when the shot starts. `to` moves them there little by little. On a scene with a `body`, changing a control starts the movement again, so use `set`.
- `step` goes to that step of a `steps` widget, counting from 1. `press` presses buttons of a `coherence` widget: `"2w"` is core 2 writes, `"0r"` is core 0 reads. Leave 7 seconds for each.
- `lead: true` uses the `lead` drawing of the card instead of its `widget`.
- `t: [from, to]` runs a `trace` from one moment to another while the line is spoken. Leave it out and the drawing stands still where it was.
- `mark: ["A:2:1"]` makes cells of a `trace` pulse (`array:row:column`, from 0): the ones being named.
- `zoom: {"on": "A:2:1", "by": 2.2}` moves the camera there, for `trace` (a cell, an array, `P0`, `workers`) and `coherence` (`c0` cache, `m0` memory, `d0` directory). Without it the whole drawing is seen.
- `note` puts a formula or a few words on top of the drawing.
- **Voice.** `python3 scripts/voice.py <folder>/Study/course.json` records every line on this computer with [Piper](https://github.com/OHF-Voice/piper1-gpl), if the student has installed it (see the README), and rebuilds the app. The picture follows the recording. Run it again after changing a line: only new ones are recorded. `"voice"` at the top of `course.json` picks another Piper voice.
- Without recordings, it uses a voice of the student's system or browser, or only subtitles. Voices that use the internet are marked, and never chosen by default.

## Confusions and advice

A confusion is something the student believes, with the reason it does not work. Wrong answers point to it, and "My path" shows the one that matters most.

```json
{"confusions": [
  {"id": "m-square", "topic": "gra", "idea": "inverse", "check": "d-square",
   "name": "You forget the square",
   "why": "The pull spreads over a whole sphere. Twice as far, the sphere is **four** times bigger, so each point gets a quarter."}
]}
```

- `name` (90 characters) says what they do or believe, talking to them. `why` (260) is the reason, not the rule.
- `idea` is what "See why" opens. `check` (optional) is the drill or exercise that proves it is solved.
- `first` (optional) is the confusion this one comes from. If both show up, that one goes first.

Where to point to it, using its `id`. Every confusion needs at least one:

| Place | How |
| --- | --- |
| Options of a test or a drill field | `"wrong": {"1": "m-square"}`: the number is the position of the wrong option, from 0 |
| Fill-in-the-blank test | `"confusion": "m-square"` |
| Typical mistake of a drill field | `{"when": "k", "say": "...", "confusion": "m-square"}` |
| `mistakes`, seen in the chat | `"confusion": "m-square"` |

Each wrong answer in the app counts one, and each pending mistake from the chat counts two. The advice appears from two on. Right answers to the same questions bring it down.

`resources` holds one outside link per confusion. It only shows up if the student opened "See why" and then missed it again.

```json
{"resources": [
  {"id": "r-charges", "confusion": "m-signs", "kind": "interactive", "lang": "en", "minutes": 5,
   "title": "Charges and Fields", "author": "PhET, University of Colorado Boulder",
   "url": "https://phet.colorado.edu/en/simulations/charges-and-fields",
   "why": "Place your own charges and see how the field changes at each point.",
   "checked": "2030-05-20"}
]}
```

- `kind` is `video`, `article` or `interactive`. `why` says what it makes clear, in 160 characters. `note` (optional) warns of another notation.
- `part` (optional) is the piece worth seeing, such as `"4:25-5:50"`. Make the address start there (`&t=265s` on YouTube), and count only those `minutes`: 15 at most.
- `checked` is the day someone last opened it and saw that it is right.

## Expressions

Used in `expr`, `calc`, `answer`, `when`, `also` and widgets: `+ - * /`, parentheses, comparisons, `pi`, and the functions `max`, `min`, `cond(test, a, b)`, `mod(a, b)`, `floor`, `ceil`, `abs`, `pow(a, b)`, `sqrt`, `exp`, `ln`, `log2`, `sin`, `cos`, `tan` and `atan2(y, x)`, with angles in radians. Nothing else, so the app never runs arbitrary code.
