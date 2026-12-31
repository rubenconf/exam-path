# Exam Path

**Turn your course folder into an app that shows you why things work, and a step-by-step path to your exam.**

A free skill for the AI agent you already use. Any subject, any language.

![Four questions, each answered by a drawing that moves: why a block slips, why a satellite does not fall, why waves cancel and why a processor waits](docs/demo.gif)

## Use it with your AI

You need an AI agent that can read a folder and run programs on your computer, such as [Claude Code](https://claude.com/claude-code), [Codex](https://developers.openai.com/codex) or [OpenCode](https://opencode.ai). A chat in the browser is not enough. You do not write any code: you talk to it.

**1. Install it.** With [Node.js](https://nodejs.org), on any system. It asks which agent you use:

```bash
npx skills add rubenconf/exam-path -g
```

In Claude Code you can also type these two lines, without Node.js:

```
/plugin marketplace add rubenconf/exam-path
/plugin install exam-path@rubenconf
```

**2. Put your course in a folder**: syllabus, slides, problem sets and past exams. Open your agent there. For example:

```bash
cd path/to/your/course
claude          # or codex, or opencode
```

**3. Say "help me study".** It reads the folder, asks for what is missing (exam date, grades, hours a day) and builds the app.

**4. Then just ask**, in your language:

| You want to | Say something like |
| --- | --- |
| Start or continue | "What do I do today?" |
| Open the app | "Open the app" |
| See an idea | "I don't get this. Show me why it happens" |
| See your own case | "Draw this exam question step by step" |
| Practise | "More exercises like this one" |
| Have an answer checked | Paste it in the chat |
| Change the plan | "I only have 5 days left" |

Optional: `pdftotext` makes reading PDFs faster. Install it with `brew install poppler` (macOS) or `sudo apt install poppler-utils` (Debian, Ubuntu). Without it, an agent that can open PDFs reads them directly.

> **Privacy.** The app is an HTML file that works offline, and your progress stays in your browser. While you study, it also notes your answers in a file on your computer, so your AI can see where you got stuck without copying anything. Tell it to turn that off if you prefer. Your AI does read your course files to prepare the material. Do not publish your teachers' slides or exams, or an app made from them.

## What you get

**A path to the exam.** It works out the grade you need and what comes up most in past exams, and puts the topics in order. Each one goes: understand, quiz, practise, exam level.

![The guided path, with the progress of each topic](docs/guide.png)

**Ideas you can move.** Something to look at first, then a short explanation and its formula.

![An idea about electric charges, with a 3D scene and its formula](docs/step.png)

![Four interactive scenes: a charge spiralling in a magnetic field, the field of two charges, two waves adding up and the field of a magnet](docs/scenes.gif)

**Code you can watch.** For programming courses, a loop moves over its matrix and shows what each step needs, who has it and who waits. Cache lines travel between the nodes of a machine. Each drawing has a guided explanation, examples and exercises.

![A loop over a matrix shared by four workers: one computes with its copy of a row while the others wait](docs/code.png)

![A cache line travelling between the nodes of a NUMA machine](docs/caches.png)

**Short narrated videos** for the hard ideas. The drawing moves and the camera goes to what is being explained, with subtitles and [a voice](#voice-for-the-videos) if you install one.

![A video about a shared matrix: the camera goes to the cell that has to wait while the row it needs travels](docs/video.png)

**The whole course in 3D.** Every idea and exercise, and how they connect.

![3D map of the course](docs/map.png)

**Advice with a reason.** It looks for the misunderstanding behind your wrong answers, tells you why it does not work and which answers gave it away, and starts with the root. If its own explanation is not enough, it suggests one outside video, article or simulation.

Also: drills with new numbers every time, a timed mock exam, a grade calculator and a list of your mistakes.

**In your language.** The interface comes in English, Spanish and Catalan. For others, your AI translates it the first time.

### Voice for the videos

Optional. The videos have subtitles; to hear them too, install [Piper](https://github.com/OHF-Voice/piper1-gpl), a free voice program that works offline. It takes about 300 MB. On macOS or Linux:

```bash
python3 -m venv ~/.cache/study-voice/env
~/.cache/study-voice/env/bin/python -m pip install piper-tts==1.9.3
~/.cache/study-voice/env/bin/python -m piper.download_voices en_US-ljspeech-medium --data-dir ~/.cache/study-voice
```

On Debian or Ubuntu, the first line may ask for `sudo apt install python3-venv`. Pick a voice for your language, such as `es_ES-davefx-medium` or `ca_ES-upc_ona-medium`, [from the list](https://rhasspy.github.io/piper-samples). Then ask your AI to record the voice of the videos.

### What runs on your computer

- Python scripts that read your course folder, and write only in its `Study` folder. They need Python 3.9 or later and install nothing.
- A small recorder of your answers, reachable only from your computer. It writes `Study/activity.jsonl` and stops after 6 hours without use.
- Nothing is sent to any server of this project: there is none. The `npx skills` installer, made by Vercel, counts installs anonymously; `DISABLE_TELEMETRY=1` turns that off. Your agent sends what it reads to its own AI provider, the way it always does. Free models may keep it or train on it: check their terms.

## See an example without an AI

This opens a made-up physics course in your browser. You need Git and Python 3.9 or later.

**macOS and Linux**

```bash
git clone https://github.com/rubenconf/exam-path.git
cd exam-path
python3 scripts/build_app.py example/Study/course.json
python3 scripts/open_app.py example/Study/course.json
```

**Windows (PowerShell)**

```powershell
git clone https://github.com/rubenconf/exam-path.git
cd exam-path
py scripts/build_app.py example/Study/course.json
py scripts/open_app.py example/Study/course.json
```

If `py` is not found, try `python`. If the browser does not open, open `example/Study/Open app.html` yourself.

## Before you trust it

- It is a young project, used in depth with only one course so far.
- It was made with Claude Code. In a test with OpenCode and a short made-up course, two free models (DeepSeek V4.1 Flash and Big Pickle) prepared the whole app in under 15 minutes, with correct solutions; one of them needed two small fixes. Codex and the rest are untested: [tell us how it goes](https://github.com/rubenconf/exam-path/issues).
- Explanations, exercises and solutions are written by an AI and can be wrong. Check them against your course material. Each idea says which page it comes from.
- What came up in past exams is a hint, not a promise.
- Tested on Linux. macOS and Windows still need someone to confirm them.

## Let your agent improve it

This project is meant to be improved by AI agents. When the skill falls short with your course, your agent already knows what was missing, so ask it to fix that for everyone:

```
Read AGENTS.md in https://github.com/rubenconf/exam-path. Pick one small improvement,
from what went wrong with my course or from docs/good-first-issues.md.
Make it, run the checks and show me the result before opening a pull request.
Do not include anything from my course files.
```

[AGENTS.md](AGENTS.md) has the steps and rules. One command uses the whole app as a student would and says what broke, and GitHub repeats it on Linux, macOS and Windows for every pull request. Contributing by hand is welcome too: see [CONTRIBUTING.md](CONTRIBUTING.md).

[MIT license](LICENSE)
