#!/usr/bin/env python3
"""Record the voice of the videos, on this computer.

usage: voice.py <folder>/Study/course.json

It writes one sound file per line in Study/voice/ and rebuilds the app. Only new or changed lines
are recorded. The first time it downloads Piper (a free voice program) and one voice for the
language of the course, about 270 MB, to ~/.cache/study-voice. The texts are never sent anywhere.
Another voice: {"set": {"voice": "es_MX-ald-medium"}}. List: https://rhasspy.github.io/piper-samples
"""
import hashlib, json, os, subprocess, sys, urllib.request, venv
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from build_app import build, load, validate, voice_file

HOME = Path.home() / ".cache" / "study-voice"
PYTHON = HOME / "env" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
VOICES = "https://huggingface.co/rhasspy/piper-voices/resolve/main/"
FIRST = {"es": "es_ES-davefx-medium", "en": "en_US-ljspeech-medium", "ca": "ca_ES-upc_ona-medium"}

def get(url, digest=None, kind="sha256"):
    with urllib.request.urlopen(url, timeout=60) as r: data = r.read()
    if digest and hashlib.new(kind, data).hexdigest() != digest: sys.exit(f"The download is damaged: {url}")
    return data

def program():
    if PYTHON.is_file() and subprocess.run([str(PYTHON), "-m", "piper", "--help"], capture_output=True).returncode == 0: return
    print("Installing Piper in", HOME)
    venv.create(HOME / "env", with_pip=False, clear=True)
    pip = next(u for u in json.loads(get("https://pypi.org/pypi/pip/json"))["urls"] if u["packagetype"] == "bdist_wheel")
    wheel = HOME / pip["filename"]
    wheel.write_bytes(get(pip["url"], pip["digests"]["sha256"]))
    r = subprocess.run([str(PYTHON), str(wheel / "pip"), "install", "-q", "--only-binary=:all:", "--disable-pip-version-check", "piper-tts"])
    if r.returncode: sys.exit("Piper could not be installed. The videos still work, with subtitles")

def model(c):
    lang, name = c["lang"].replace("-", "_"), c.get("voice") or FIRST.get(c["lang"].split("-")[0])
    if name and (HOME / f"{name}.onnx").is_file() and (HOME / f"{name}.onnx.json").is_file(): return HOME / f"{name}.onnx"
    known = json.loads(get(VOICES + "voices.json"))
    if not name:
        fits = [k for k in known if k.startswith(lang)] or [k for k in known if k.split("_")[0] == lang.split("_")[0]]
        name = next((k for k in fits if k.endswith("medium")), fits[0] if fits else None)
    if name not in known: sys.exit(f"There is no voice {name or 'for ' + c['lang']}. The videos still work, with subtitles")
    print("Downloading the voice", name)
    for path, x in known[name]["files"].items():
        if path.endswith((".onnx", ".onnx.json")): (HOME / path.rsplit("/", 1)[1]).write_bytes(get(VOICES + path, x["md5_digest"], "md5"))
    return HOME / f"{name}.onnx"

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
        HOME.mkdir(parents=True, exist_ok=True); folder.mkdir(exist_ok=True)
        program(); m = model(c)
        def record(item):
            name, text = item
            part = folder / (name + ".part")
            r = subprocess.run([str(PYTHON), "-m", "piper", "-m", str(m), "-f", str(part), "--length-scale", "1.08", "--sentence-silence", "0.35"], input=text.encode("utf-8"), capture_output=True)
            if r.returncode or not part.is_file(): return r.stderr.decode("utf-8", "replace")[-300:]
            part.replace(folder / name)
        with ThreadPoolExecutor(4) as pool: failed = [x for x in pool.map(record, new.items()) if x]
        if failed: sys.exit("Some lines could not be recorded:\n" + failed[0])
    for old in folder.glob("*.wav"):
        if old.name not in lines: old.unlink()
    build(load(origin), origin)
    print(f"Voice: {len(new)} new lines, {len(lines)} in total")

if __name__ == "__main__": main()
