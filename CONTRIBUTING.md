# Contributing

Thank you for helping. You do not need to code: trying the skill with your course and telling us what went wrong is already a great help.

## Good places to start

- **Your language.** Interface texts live in `locales/`, one file per language. Ask Claude to translate them, read the result as a native speaker, and send it.
- **Your subject.** Chemistry, law, medicine, history, languages... What is missing there?
- **Scenes.** The best ones make an idea obvious with a single control. `references/format.md` explains how to write them, without touching the code.
- **Accessibility**, phones and other browsers.

## Adding a language

```bash
python3 scripts/locales.py fr                                    # texts to translate
python3 scripts/locales.py fr locales/fr.json < translated.json  # save them
python3 scripts/locales.py                                       # check every language
```

## How it is built

| File | What it does |
| --- | --- |
| `SKILL.md` | What Claude has to do |
| `references/format.md` | Format of the data, the notes and the scenes |
| `scripts/` | Read the folder; validate, build, change and open the app |
| `assets/app.html` | The app template, in one file |
| `locales/` | Interface translations. English is in the template itself |
| `example/` | A made-up physics course |

## Rules

- **No dependencies**, no internet: standard Python and plain browser JavaScript.
- **Generic:** nothing from one particular course in the template or the scripts.
- Interface texts are written in English inside `tr("...")`. If you add one, add it to every file in `locales/`.
- If you change the format, update `references/format.md` and the checks in `build_app.py`.
- **Do not upload copyrighted material** (slides, exams), personal data or grades. Make up an example instead.

Before sending a change:

```bash
python3 scripts/locales.py
python3 scripts/build_app.py example/Study/course.json
python3 scripts/open_app.py example/Study/course.json
```
