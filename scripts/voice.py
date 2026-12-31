#!/usr/bin/env python3
"""Record the voice of the videos, on this computer.

usage: voice.py <folder>/Study/course.json

It writes one sound file per line in Study/voice/ and rebuilds the app. Only new or changed lines
are recorded. It needs Piper, a free voice program, and one of its voices: README.md, "Voice for
the videos", says how to install them. This script downloads nothing and sends nothing.
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import build, load, validate, voice_file

HOME = Path.home() / ".cache" / "study-voice"
PYTHON = HOME / "env" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
MISSING = 'See "Voice for the videos" in the README. Meanwhile the videos work with subtitles'

def model(c):
    """The voice named in the course, or the first one installed for its language."""
    name = c.get("voice")
    found = [HOME / f"{name}.onnx"] if name else sorted(HOME.glob(c["lang"].split("-")[0] + "_*.onnx"))
    found = [f for f in found if f.is_file() and Path(f"{f}.json").is_file()]
    if not found: sys.exit(f"There is no voice {name or 'for ' + c['lang']} in {HOME}. {MISSING}")
    return found[0]

def main():
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_file(): sys.exit(__doc__)
    origin = Path(sys.argv[1]).resolve()
    c = load(origin)
    bad = validate(c, origin.parent.parent)
    if bad: sys.exit("Fix this first:\n- " + "\n- ".join(bad))
    lines = {voice_file(c, s): s.get("voice", s["say"]) for x in c.get("videos", []) for s in x["shots"]}
    if not lines: sys.exit("This course has no videos")
    folder = origin.parent / "voice"
    new = {k: v for k, v in lines.items() if not (folder / k).is_file()}
    if new:
        if not PYTHON.is_file(): sys.exit(f"Piper is not installed. {MISSING}")
        voice = model(c)
        folder.mkdir(exist_ok=True)
        def record(item):
            name, text = item
            part = folder / (name + ".part")
            r = subprocess.run([str(PYTHON), "-m", "piper", "-m", str(voice), "-f", str(part), "--length-scale", "1.08", "--sentence-silence", "0.35"], input=text.encode("utf-8"), capture_output=True)
            if r.returncode or not part.is_file(): return r.stderr.decode("utf-8", "replace")[-300:] or "Piper failed"
            part.replace(folder / name)
        with ThreadPoolExecutor(4) as pool: failed = [x for x in pool.map(record, new.items()) if x]
        if failed: sys.exit("Some lines could not be recorded:\n" + failed[0])
    for old in folder.glob("*.wav"):
        if old.name not in lines: old.unlink()
    build(load(origin), origin)
    print(f"Voice: {len(new)} new lines, {len(lines)} in total")

if __name__ == "__main__": main()
