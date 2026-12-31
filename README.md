# study

**Turn a folder of course files into an app that shows you how things work, and a tutor that gets you to the exam.**

A [Claude Code](https://claude.com/claude-code) skill for any subject, in any language.

![Four interactive scenes: a charge spiralling in a magnetic field, the field of two charges, two waves adding up and the field of a magnet](docs/scenes.gif)

Give it your syllabus, slides, problem sets and past exams. It works out the grade you need and what comes up most, and builds an app with everything ready to practise.

## A path to the exam

Topics in the order that pays off most. Each one goes the same way: understand, quiz, practise, exam level.

![The guided path, with the progress of each topic](docs/guide.png)

## See it, then study it

Each idea is something to move and look at, followed by a short explanation and its formula.

![An idea about electric charges, with a 3D scene and its formula](docs/step.png)

## Short videos

The hard ideas get a video of under a minute, with voice and subtitles. They play inside the app, and Claude makes new ones when you ask.

![A video about friction: the slope rises while the narration explains it](docs/video.png)

## The whole course in 3D

Every idea and exercise, and how they connect. Drag it, zoom in and open any point.

![3D map of the course](docs/map.png)

It also has drills with new numbers every time, a timed mock exam, a grade calculator and a list of your mistakes. Paste any answer in the chat and Claude checks it.

## Install

You need Claude Code and Python 3.9 or later. `pdftotext` (from Poppler) is recommended, to read PDFs.

```bash
git clone https://github.com/rubenconf/study.git ~/.claude/skills/study
```

Then open Claude Code in your course folder and type:

```
/study
```

From there, just ask: "open the app", "more exercises like this one", "show me why this happens".

**Try the example first**, without Claude:

```bash
cd ~/.claude/skills/study
python3 scripts/build_app.py example/Study/course.json
python3 scripts/open_app.py example/Study/course.json
```

## Languages

Write in yours. Claude prepares the content in your language and translates the interface if it is not there yet. English, Spanish and Catalan are included, and right-to-left languages work too.

## Privacy

The app is one HTML file that works offline, and your progress stays in your browser. Claude does read your course files to prepare the material. Please do not publish your teachers' slides or exams.

## Contributing

This is a young project, used in depth with only one course so far. Trying it with yours and telling us what fails helps most. New scenes and languages are welcome too: see [CONTRIBUTING.md](CONTRIBUTING.md).

[MIT license](LICENSE)
