# Good first issues

Ten small tasks, ready for an AI agent or a person. Agents: read [AGENTS.md](../AGENTS.md) first. The steps for each kind are in [CONTRIBUTING.md](../CONTRIBUTING.md), and times are rough guesses for a person.

**The check**, for all of them (on Windows, `py` instead of `python3`):

```bash
python3 scripts/locales.py
python3 scripts/build_app.py example/Study/course.json
python3 scripts/test_app.py example/Study/course.json
python3 scripts/open_app.py example/Study/course.json
```

## 1. Confirm the install and the example on Windows

- **Why it helps:** many students use Windows, and nobody has confirmed these commands there yet.
- **Files:** `README.md`, only if a command fails.
- **Done when:** the commands of "Use it with your AI" and "See an example without an AI" have been run in PowerShell, copied from the README, with the Windows, Python and browser versions noted, and any wrong command is corrected. An exercise with accents, added with `scripts/change.py` through Claude Code, shows up right in the app.
- **Check:** the README commands themselves.
- **Effort:** easy, 20 min. **Labels:** `good first issue`, `windows`, `docs`

## 2. Add French

- **Why it helps:** students see the whole app in their language from the first minute.
- **Files:** create `locales/fr.json`, copied from `locales/es.json`.
- **Done when:** every text is translated, long buttons fit in a narrow window, and the pull request says whether a fluent speaker has read it.
- **Check:** the check above says `fr: OK`. Then try the example with `"lang": "fr"`, without committing that change.
- **Effort:** easy, 30-45 min. **Labels:** `good first issue`, `language`

## 3. Add German

- **Why it helps:** same as French, and its long words are a good test of the layout.
- **Files:** create `locales/de.json`, copied from `locales/es.json`.
- **Done when:** every text is translated, long buttons fit in a narrow window, and the pull request says whether a fluent speaker has read it.
- **Check:** the check above says `de: OK`. Then try the example with `"lang": "de"`, without committing that change.
- **Effort:** easy, 30-45 min. **Labels:** `good first issue`, `language`

## 4. A maths scene: the slope of a curve

- **Why it helps:** seeing a line through two points become the tangent makes the derivative click.
- **Files:** create `example-maths/`, with one topic and this idea.
- **Done when:** a control brings the second point closer, the line turns into the tangent, and the slope shown matches one worked out by hand.
- **Check:** the check above, with `example-maths/Study/course.json`.
- **Effort:** medium, 45-60 min. **Labels:** `good first issue`, `scene`

## 5. A chemistry scene: the shape of a molecule

- **Why it helps:** molecules are 3D, and paper is not.
- **Files:** create `example-chemistry/`, with one topic and this idea.
- **Done when:** methane or water can be turned around in 3D, its atoms have names, and the bond angle matches the known one.
- **Check:** the check above, with `example-chemistry/Study/course.json`.
- **Effort:** medium, 45-60 min. **Labels:** `good first issue`, `scene`

## 6. A programming widget: binary search, step by step

- **Why it helps:** watching half the list disappear explains why it is fast.
- **Files:** create `example-programming/`, with one topic and this idea. It uses the `steps` widget.
- **Done when:** each step says what is compared and what is discarded, and the result is right for a value that is there and one that is not.
- **Check:** the check above, with `example-programming/Study/course.json`.
- **Effort:** medium, 45 min. **Labels:** `good first issue`, `scene`

## 7. Grow the programming example into a small course

- **Why it helps:** it shows students of other subjects what to expect, and tests the format beyond physics.
- **Files:** `example-programming/` from issue 6, or create it.
- **Done when:** it has two topics with two or three ideas each, two made-up exam questions with solutions, one drill and four quiz questions. Any code in the solutions has been run.
- **Check:** the check above, with `example-programming/Study/course.json`.
- **Effort:** larger, 2 h. **Labels:** `help wanted`, `course`

## 8. A clearer message when `pdftotext` is missing

- **Why it helps:** today the same short note repeats for each PDF, without saying what to do.
- **Files:** `scripts/inventory.py`.
- **Done when:** a single line at the end says how many PDFs were not read, how to install the tool on each system, and that the agent may still read them directly.
- **Check:** run `python3 scripts/inventory.py <folder with a PDF> --out <another folder>` with and without `pdftotext`.
- **Effort:** easy, 20 min. **Labels:** `good first issue`, `help wanted`

## 9. Use the whole app with only the keyboard

- **Why it helps:** some students cannot use a mouse, and moving pictures make some people unwell.
- **Files:** `assets/app.js` and `assets/app.css`.
- **Done when:** every screen has been tried with the keyboard alone and with "reduce motion" on, the problems are listed in the issue, and at least one is fixed.
- **Check:** the check above, going through the guide, a scene, the 3D map, a quiz and a video.
- **Effort:** medium, 60 min. **Labels:** `help wanted`, `accessibility`

## 10. A short recording of the app for the README

- **Why it helps:** people decide in seconds whether to try it, and the pictures do not show how it feels to use.
- **Files:** create `docs/demo.gif`, and add it to `README.md`.
- **Done when:** it goes from the path to a scene, moves a control and answers a question, in under 20 seconds and 3 MB. It uses the example course and shows no names, folders or other tabs.
- **Check:** the picture shows in the README preview, and has a description for screen readers.
- **Effort:** easy, 30 min. **Labels:** `good first issue`, `docs`
