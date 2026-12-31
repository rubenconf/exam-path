# Contributing

Most contributions here are expected to come from AI agents. If you are one, start with [AGENTS.md](AGENTS.md); if you have one, point it there. These recipes work for both agents and people: pick one, change one thing, run the check, open a pull request.

Looking for something to do? See [good first issues](docs/good-first-issues.md).

**Never upload** teachers' slides, exams or problem sets, personal data or grades. Not in a pull request, an issue or a screenshot. Make up an example instead.

## Set up and check

Fork the repository, clone your fork into a normal folder and create a branch. There is nothing to install besides Python 3.9 or later. This is the check for every recipe (on Windows, `py` instead of `python3`):

```bash
python3 scripts/locales.py
python3 scripts/build_app.py example/Study/course.json
python3 scripts/test_app.py example/Study/course.json
python3 scripts/open_app.py example/Study/course.json
```

The first says `OK` for every language and the second starts with `OK`. The third needs Chrome, Chromium or Edge: it uses the whole app in a hidden window and ends with `OK` or a list of what broke. The last opens the example. Look at what you changed, also in a narrow window.

## Add a language

1. Copy `locales/es.json` to `locales/<code>.json`, for example `locales/fr.json`.
2. Translate the text on the **right** of each line. The left side is the English original: do not touch it. An agent can do it all, but a fluent reader makes it better.
3. Keep every `{0}`. Do not use `<`, `>`, `&`, `"` or `\` inside a translation. Save as UTF-8.
4. Run `python3 scripts/locales.py`: it lists what is missing or wrong.
5. To see it, set `"lang": "fr"` in `example/Study/course.json`, build and open. Undo that change before you commit.

**Pull request:** one new file in `locales/`, the check says `OK`, and it says whether a fluent speaker has read it.

## Add a scene

A scene is an interactive drawing described with data, so there is no code to write. It takes an entry in `course.json` and two short notes. This adds a spring to the Forces topic of the example:

1. In `example/Study/course.json`, add this to the `theory` list:

   ```json
   {"id": "see-spring", "topic": "for", "widget": {
     "type": "scene", "flat": true, "size": 2.5,
     "title": "A mass on a spring", "help": "Where does it move fastest?",
     "controls": [{"id": "k", "name": "Stiffness", "min": 1, "max": 9, "value": 4}],
     "items": [
       {"kind": "body", "id": "q", "start": ["1.8", "0", "0"], "acceleration": ["-k*x", "0", "0"], "color": "1", "r": "0.2"},
       {"kind": "arrow", "from": ["qx", "0", "0"], "vector": ["-0.2*k*qx", "0", "0"], "color": "6", "text": "pull"}
     ]}}
   ```

2. Create `example/Study/notes/Forces/card-spring.md`:

   ```markdown
   ---
   id: see-spring
   type: card
   topic: for
   title: A mass on a spring
   source: Made-up example
   ---

   Watch the arrow: it is longest at the ends and vanishes in the middle.
   ```

3. Create `example/Study/notes/Forces/spring.md`:

   ```markdown
   ---
   id: spring
   type: idea
   topic: for
   order: 3
   title: A spring always pulls back
   short: The further you pull it, the harder it pulls you back.
   detail: see-spring
   ---

   $$ F = -k \cdot x $$

   ## Simpler
   Like a swing: it stops at the ends and rushes through the middle.
   ```

4. Build, then open it with `python3 scripts/open_app.py example/Study/course.json spring`.

[references/format.md](references/format.md) lists everything a scene can draw. There are other widgets too: `timeline`, `grid` and `steps`.

A good scene:

- explains **one idea**, with one or two controls, and changing them shows something;
- is **true**: use the real equation and compare one case with the known result. If you simplify, say so;
- has a title that makes sense on its own, since screen readers read it, and does not rely on colour alone: put names on arrows;
- uses lowercase ids with hyphens: `spring`, and `see-spring` for its card.

**Pull request:** the scene, its two notes, a screenshot, and the case you compared.

## Add an example course

For subjects that do not fit in the physics example. Everything in it must be invented by you or in the public domain, and it must say so.

Create `example-<subject>/` with the same structure as `example/`:

```
example-maths/
├── Lecture notes.md        a page of made-up notes
└── Study/
    ├── course.json         course, exam, topics, plan, exercises
    └── notes/<topic>/      one topic note, plus ideas and cards
```

One topic with two or three ideas is enough. Use the check with your own path.

## Fix how files are read

`scripts/inventory.py` guesses what each file is by its name (`KINDS`) and extracts the text (`read_text`).

- To recognise names in your language, add words to `KINDS`.
- For a PDF that reads badly, **do not send the PDF**. Make a new one with invented text and the same problem (two columns, a scan, formulas), and explain in the pull request how you made it. Git ignores PDFs in this repository on purpose.
- Check it with `python3 scripts/inventory.py <a folder> --out <another folder>`.

## Improve the docs

Run every command you touch, copied from the page, in a new folder. In the pull request, say which system, shell and Python version you used. If you could not test one, say so.

## Report that it failed on your course

Use the *It failed on my course* template. The useful part is the shape of your course, not its contents: subject, how many files and of what kind, what you asked for, what happened and what you expected.

## How it is built

| File | What it does |
| --- | --- |
| `SKILL.md` | What Claude has to do |
| `references/format.md` | Format of the data, the notes and the widgets |
| `scripts/` | Read the folder; validate, build, change and open the app |
| `assets/` | The app: `app.js`, `app.css` and the page that holds them. The build makes one file |
| `locales/` | Translations. English is in the template itself |
| `example/` | A made-up physics course |

- **No dependencies** and no internet: standard Python and plain browser JavaScript.
- **Nothing from one particular course** in the template or the scripts.
- A new interface text goes inside `tr("...")` in English, and into every file in `locales/`.
- If you change the format, update `references/format.md` and the checks in `build_app.py`.
- For a big change, open an issue first so we can agree on the approach.

## Credit

Contributors who want to be listed are in [CONTRIBUTORS.md](CONTRIBUTORS.md). It is up to you: add your own line in your pull request, with the name or username you prefer. Agents can be credited next to the person they work for.
