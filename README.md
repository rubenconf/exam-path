# study

**Turn a folder of course files into an app that shows you how things work, and a tutor that gets you to the exam.**

A free [Claude Code](https://claude.com/claude-code) skill for any subject, in any language.

![Four interactive scenes: a charge spiralling in a magnetic field, the field of two charges, two waves adding up and the field of a magnet](docs/scenes.gif)

## Try it in 2 minutes

No Claude needed: this opens a made-up physics course in your browser. You need Git and Python 3.9 or later.

**macOS and Linux**

```bash
git clone https://github.com/rubenconf/study.git
cd study
python3 scripts/build_app.py example/Study/course.json
python3 scripts/open_app.py example/Study/course.json
```

**Windows (PowerShell)**

```powershell
git clone https://github.com/rubenconf/study.git
cd study
py scripts/build_app.py example/Study/course.json
py scripts/open_app.py example/Study/course.json
```

If `py` is not found, try `python`. If the browser does not open, open `example/Study/Open app.html` yourself.

## Use it with your course

**1. Install the skill** (you need Claude Code). With Node.js, on any system:

```bash
npx skills add rubenconf/study -g -a claude-code
```

Or with Git, in PowerShell, macOS or Linux:

```bash
git clone https://github.com/rubenconf/study.git "$HOME/.claude/skills/study"
```

**2. Open Claude Code in your course folder**, with your syllabus, slides, problem sets and past exams, and type:

```
/study
```

**3. Ask.** "Open the app", "more exercises like this one", "show me why this happens", or paste an answer to have it checked.

Optional: `pdftotext` makes reading PDFs faster. Install it with `brew install poppler` (macOS) or `sudo apt install poppler-utils` (Debian, Ubuntu). Without it, Claude reads the PDFs directly.

> **Privacy.** The app is an HTML file that works offline, and your progress stays in your browser. Claude does read your course files to prepare the material. Do not publish your teachers' slides or exams, or an app made from them.

## What you get

**A path to the exam.** It works out the grade you need and what comes up most in past exams, and puts the topics in order. Each one goes: understand, quiz, practise, exam level.

![The guided path, with the progress of each topic](docs/guide.png)

**Ideas you can move.** Something to look at first, then a short explanation and its formula.

![An idea about electric charges, with a 3D scene and its formula](docs/step.png)

**Short videos** for the hard ideas, with subtitles, and with voice if your browser has one.

![A video about friction: the slope rises while the narration explains it](docs/video.png)

**The whole course in 3D.** Every idea and exercise, and how they connect.

![3D map of the course](docs/map.png)

Also: drills with new numbers every time, a timed mock exam, a grade calculator and a list of your mistakes.

**In your language.** The interface comes in English, Spanish and Catalan. For others, Claude translates it the first time.

## Before you trust it

- It is a young project, used in depth with only one course so far.
- Explanations, exercises and solutions are written by an AI and can be wrong. Check them against your course material. Each idea says which page it comes from.
- What came up in past exams is a hint, not a promise.
- Tested on Linux. macOS and Windows still need someone to confirm them.

## Help make it better

If you use it with a real course and something is missing, that is the best place to contribute: a language, a scene, an install fix. [CONTRIBUTING.md](CONTRIBUTING.md) has recipes of about 20 minutes, and [good first issues](docs/good-first-issues.md) has tasks ready to pick.

[MIT license](LICENSE)
