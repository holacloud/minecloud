"""Make the game's music files from the chosen takes.

Reads tools/music/game_music.json (which takes of data/music/ each situation plays) and, for each take: cuts the
silence at its end, brings it to its role's loudness (beds louder than the layers that sound over them), fades it
in and out, keeps its peaks under -1.5 dBFS, and encodes it twice into pkg/web/static/music/: Opus in WebM for
the browsers that play it and AAC in M4A for those that do not (older Safari). A file's name carries a hash of
its sound, so a browser may keep it for ever (pkg/web/static_handler.go) and a new version is a new name.
Then it writes js/game/music_tracks.js, the list js/game/music.js plays from, and removes the files of
pkg/web/static/music/ that the list no longer names.

It needs only numpy, soundfile and ffmpeg; the Python of the Stable Audio checkout has them:

    ~/workspace/stable-audio-3/.venv/bin/python tools/music/build.py
"""

import hashlib
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
LIST = ROOT / "tools" / "music" / "game_music.json"
TAKES = ROOT / "data" / "music"
OUT = ROOT / "pkg" / "web" / "static" / "music"
TRACKS_JS = ROOT / "pkg" / "web" / "static" / "js" / "game" / "music_tracks.js"
RATE = 48000                    # what Opus works at; the takes (44.1 kHz) are resampled once, here
FADE_IN, FADE_OUT = 3.0, 8.0    # seconds
OPUS_KBPS, AAC_KBPS = 48, 64    # quiet, slow, smooth music needs little


def loudness(path):
    """Integrated loudness (LUFS) as EBU R128 measures it, by ffmpeg."""
    report = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
                            capture_output=True, text=True).stderr
    summary = report[report.rindex("Summary:"):]
    return float(summary.split("I:")[1].split("LUFS")[0])


def master(source, target_lufs, scratch):
    audio, rate = sf.read(source, dtype="float32", always_2d=True)
    level = np.sqrt(np.convolve(np.mean(audio ** 2, 1), np.ones(rate // 10) / (rate // 10), "same"))
    loud = np.where(level > 10 ** (-60 / 20))[0]
    audio = audio[: loud[-1] + rate // 2] if len(loud) else audio
    t = np.arange(len(audio)) / rate
    fade = np.minimum(np.clip(t / FADE_IN, 0, 1), np.clip((t[-1] - t) / FADE_OUT, 0, 1))
    audio = audio * np.sin(fade * np.pi / 2)[:, None]
    faded = scratch / "faded.wav"
    sf.write(faded, audio, rate, subtype="FLOAT")
    gain = target_lufs - loudness(faded)
    done = scratch / "mastered.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(faded), "-af",
                    f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false,aresample={RATE}:resampler=soxr",
                    "-c:a", "pcm_f32le", str(done)], check=True)
    return done, len(audio) / rate


def main():
    listing = json.loads(LIST.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    tracks, made = {}, set()
    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        for situation, spec in listing["situations"].items():
            target = listing["loudness"]["bed" if spec["role"] == "bed" else spec["role"]]
            tracks[situation] = []
            for take in spec["takes"]:
                wav, seconds = master(TAKES / f"{take}.wav", target, scratch)
                digest = hashlib.sha256(wav.read_bytes()).hexdigest()[:8]
                name = f"{Path(take).name}.{digest}"
                for extension, codec in (("webm", ["-c:a", "libopus", "-b:a", f"{OPUS_KBPS}k"]),
                                         ("m4a", ["-c:a", "aac", "-b:a", f"{AAC_KBPS}k", "-movflags", "+faststart"])):
                    out = OUT / f"{name}.{extension}"
                    if not out.exists():
                        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-map_metadata", "-1",
                                        *codec, str(out)], check=True)
                    made.add(out.name)
                tracks[situation].append({"file": name, "seconds": round(seconds, 1)})
                print(f"{situation:7s} {name}: {seconds:.0f} s at {target} LUFS")

    for old in OUT.iterdir():
        if old.suffix in (".webm", ".m4a") and old.name not in made:
            old.unlink()
            print(f"removed {old.name}")

    rows = []
    for situation, takes in tracks.items():
        rows.append(f"    {situation}: [")
        rows += [f"        {{ file: '{t['file']}', seconds: {t['seconds']} }}," for t in takes]
        rows.append("    ],")
    TRACKS_JS.write_text(
        "// The pieces of background music the game plays (js/game/music.js), by situation. Written by\n"
        "// tools/music/build.py from tools/music/game_music.json: change that list and run it, never this file.\n"
        "// Each piece is in pkg/web/static/music/ twice, <file>.webm (Opus) and <file>.m4a (AAC), and lasts\n"
        "// `seconds`. Beds are the music of a place and time; rain, danger and water sound over them.\n"
        "const MUSIC_TRACKS = {\n" + "\n".join(rows) + "\n};\n")
    size = sum(f.stat().st_size for f in OUT.iterdir()) / 1e6
    print(f"{TRACKS_JS.relative_to(ROOT)} written; pkg/web/static/music/ holds {size:.1f} MB")


if __name__ == "__main__":
    main()
