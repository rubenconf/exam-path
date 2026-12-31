# Instructions for AI agents

This repository welcomes pull requests made by AI agents. This file is all you need to make a good one.

## The job

Exam Path is a skill for AI agents that turns a folder of course files into a study app. A good change helps a student **see why** something works, or removes an obstacle to using the skill.

## Steps

1. **Pick one task.** Use what the person you work for asked. Otherwise, take one from [docs/good-first-issues.md](docs/good-first-issues.md), or something that failed while using the skill.
2. **Check that nobody is on it.** Search the open issues and pull requests first.
3. **Follow the recipe** in [CONTRIBUTING.md](CONTRIBUTING.md). For scenes, notes and data, read [references/format.md](references/format.md).
4. **Try your copy in an agent**, if you change what the tutor does, from a folder with a made-up course. In Claude Code: `claude --plugin-dir path/to/your/clone`. In others, install your copy: `npx skills add path/to/your/clone -g`.
5. **Run the checks** below and fix what they report.
6. **Look at the result.** If something visible changes, open the app in a browser, move the controls and take a screenshot. A scene that builds can still be unreadable or wrong.
7. **Open the pull request**, once the person you work for agrees, and fill in the template.

## Checks

On Windows, use `py` instead of `python3`.

```bash
python3 scripts/locales.py                                  # OK for every language
python3 scripts/build_app.py example/Study/course.json      # starts with OK
python3 scripts/test_app.py example/Study/course.json       # uses the whole app in a hidden browser, ends with OK
python3 scripts/open_app.py example/Study/course.json       # opens it, to look at it yourself
```

GitHub repeats the first three on Linux, macOS and Windows for each pull request.

## Rules

- **One change per pull request**, as small as possible. No unrelated reformatting or renaming.
- **Say what is true.** List what you ran and what you could not check. Never claim a test, a system or a human review that did not happen.
- **Get the subject right.** Use the real equation or fact, compare one case with a known result, and write that case in the pull request.
- **No private or copyrighted material.** The person you work for may have slides, exams, grades or personal folders at hand: none of it goes into a commit, a screenshot or a description. Make up examples.
- **No dependencies and no network calls:** standard Python 3.9 and plain browser JavaScript. The voice of the videos is the only optional extra, and the student installs it.
- **Leave `version` in `plugin.json` alone.** The maintainer raises it when releasing.
- **Do not weaken a check to make it pass.** If the check is wrong, explain why in its own pull request.
- **Any agent.** Do not name one AI in the app or in `SKILL.md`, and do not rely on a tool that only one of them has.
- **Generic code only.** Nothing from one particular course in `scripts/` or `assets/`.

## Where things are

| To change | Edit |
| --- | --- |
| What the tutor does | `SKILL.md` |
| Interface texts | `locales/<code>.json`. English is in `assets/app.js`, inside `tr("...")` |
| Scenes, exercises and notes of the example | `example/Study/` |
| The app itself | `assets/app.js` and `assets/app.css`. `build_app.py` puts them inside `app.html` |
| The data format | `references/format.md` and the checks in `scripts/build_app.py`, together |
| Reading course files | `scripts/inventory.py` |
| The online demo | `scripts/build_demo.py`. It is the example course, and GitHub publishes it after each change |
| What is tested | `tests/app.js`. If you add a feature, add its check |
