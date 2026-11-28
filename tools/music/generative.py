"""Render generative ambient music from AI-made single notes, the way tape-loop ambient was composed.

Every voice is a "tape": one instrument playing one note of the scale once every P seconds, P a prime number
different for each voice (23, 29, 31, 37...). The voices drift against each other and the combination of all of
them does not come back for days, though each one alone is as simple as a clock. All notes come from the D major
pentatonic scale (D E F# A B), which is also B minor's, so any two that meet are consonant and day can melt into
night without a wrong note. Long sustained tones (cello, strings, organ, glass) make the floor; short ones (piano,
harp, celesta, vibraphone, marimba) fall on it now and then.

This file renders to a file what the game would play live in the browser with the same notes, so it can be
listened to before any of that is written. The notes come from data/music/sounds/ (generate.py --catalogue
tools/music/sounds.json); each instrument's cleanest take is chosen by measuring it (one note, steady pitch), and
is tuned to every note it has to play by resampling it, as a sampler does.

    ~/workspace/stable-audio-3/.venv/bin/python tools/music/generative.py
"""

import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
SOUNDS = ROOT / "data" / "music" / "sounds"
OUT = ROOT / "data" / "music" / "generative"
RATE = 44100
DAY = 240                       # seconds of a game day (pkg/network/websocket.go, runWorldClock)
PENTATONIC = {2, 4, 6, 9, 11}   # D E F# A B, as pitch classes (C = 0)


# ---- Measuring the takes ----

def yin_f0(frame, rate, fmin=50.0, fmax=1600.0, threshold=0.15):
    """The fundamental of one frame by YIN (de Cheveigné and Kawahara, 2002), or None if it has none."""
    n = len(frame)
    spectrum = np.fft.rfft(frame, 2 * n)
    acf = np.fft.irfft(spectrum * np.conj(spectrum))[:n]
    energy = np.concatenate([[0.0], np.cumsum(frame ** 2)])
    tau = np.arange(n)
    diff = energy[n - tau] + (energy[n] - energy[tau]) - 2 * acf
    diff[0] = 0
    cmnd = diff[1:] * np.arange(1, n) / np.maximum(np.cumsum(diff[1:]), 1e-12)
    cmnd = np.concatenate([[1.0], cmnd])
    lo, hi = int(rate / fmax), min(int(rate / fmin), n - 2)
    below = np.where(cmnd[lo:hi] < threshold)[0]
    if len(below) == 0:
        return None
    t = below[0] + lo
    while t + 1 < hi and cmnd[t + 1] < cmnd[t]:
        t += 1
    a, b, c = cmnd[t - 1], cmnd[t], cmnd[t + 1]
    shift = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) != 0 else 0
    return rate / (t + shift)


def measure(path):
    audio, rate = sf.read(path, dtype="float64", always_2d=True)
    mono = audio.mean(1)
    win, hop = 4096, 2048
    loud = np.array([np.sqrt(np.mean(mono[i:i + win] ** 2)) for i in range(0, len(mono) - win, hop)])
    if loud.max() <= 0:
        return None
    voiced = []
    for k, level in enumerate(loud):
        if level > loud.max() * 0.1:
            f0 = yin_f0(mono[k * hop:k * hop + win], rate)
            if f0:
                voiced.append(69 + 12 * np.log2(f0 / 440))
    if len(voiced) < 4:
        return None
    voiced = np.array(voiced)
    midi = float(np.median(voiced))
    steady = float(np.mean(np.abs(voiced - midi) < 0.3))     # share of the note within 30 cents of its pitch
    # One note: after the loudest moment the level should only fall (allowing small wobbles).
    peak = int(np.argmax(loud))
    rises = np.sum(np.diff(loud[peak:]) > loud.max() * 0.08)
    return {"midi": midi, "steady": steady, "rises": int(rises), "seconds": len(mono) / rate}


SUSTAINED = {"flute", "strings", "organ", "cello", "glass"}   # these swell and breathe: only a steady pitch counts


def palette():
    """Every clean take of each instrument and its pitch, as a sampler keeps several notes of one instrument;
    measured once and kept in sounds/analysis.json."""
    cache = SOUNDS / "analysis.json"
    known = json.loads(cache.read_text()) if cache.exists() else {}
    takes = {}
    for folder in sorted(p for p in SOUNDS.iterdir() if p.is_dir()):
        for wav in sorted(folder.glob("*.wav")):
            if wav.name not in known:
                known[wav.name] = measure(wav)
            m = known[wav.name]
            clean = m and (m["steady"] >= 0.9 if folder.name in SUSTAINED else m["steady"] > 0.6 and m["rises"] == 0)
            if clean:
                takes.setdefault(folder.name, []).append({"path": wav, "midi": m["midi"]})
        found = takes.get(folder.name, [])
        print(f"  {folder.name:10s} {len(found)} clean takes, MIDI " + " ".join(f"{t['midi']:.0f}" for t in found))
    cache.write_text(json.dumps(known, indent=1) + "\n")
    return takes


# ---- Playing ----

def load_note(entry):
    audio, rate = sf.read(entry["path"], dtype="float32", always_2d=True)
    audio = audio / (np.sqrt(np.mean(audio[: rate * 2] ** 2)) + 1e-9) * 0.1
    return audio


def tuned(audio, from_midi, to_midi):
    """The note resampled to another pitch, as a sampler plays it (it also gets shorter or longer)."""
    ratio = 2 ** ((to_midi - from_midi) / 12)
    n = int(len(audio) / ratio)
    src = np.arange(n) * ratio
    return np.stack([np.interp(src, np.arange(len(audio)), audio[:, c]) for c in range(2)], 1).astype(np.float32)


def reverb_ir(seconds=5.5, rate=RATE, seed=3):
    rng = np.random.default_rng(seed)
    n = int(seconds * rate)
    t = np.arange(n) / rate
    ir = rng.standard_normal((n, 2)) * np.exp(-t * 6.9 / seconds)[:, None]     # 60 dB down at the end
    # Darker as it decays: a moving average whose length grows with time would be costly; two bands do.
    smooth = np.cumsum(ir, 0)
    k = 24
    dark = (smooth[k:] - smooth[:-k]) / k
    ir[k:] = ir[k:] * np.exp(-t[k:, None] * 1.2) + dark * (1 - np.exp(-t[k:, None] * 1.2))
    ir[: int(0.012 * rate)] *= np.linspace(0, 1, int(0.012 * rate))[:, None]
    return ir / np.sqrt(np.sum(ir ** 2) / 2)


def convolve(x, ir):
    n = len(x) + len(ir) - 1
    size = 1 << (n - 1).bit_length()
    out = np.zeros((n, 2), np.float32)
    for c in range(2):
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir[:, c], size), size)[:n]
    return out[: len(x)]


# Each voice: instrument, note (MIDI), period in seconds (a prime), first entry, level in dB, pan (-1 left .. 1 right).
DAY_VOICES = [
    ("cello", 50, 31, 0, -7, -0.2),       # D3
    ("cello", 45, 37, 9, -8, 0.25),       # A2
    ("organ", 38, 41, 4, -9, 0.0),        # D2
    ("strings", 78, 71, 30, -15, -0.1),   # F#5
    ("glass", 78, 59, 21, -12, 0.4),      # F#5
    ("piano", 66, 23, 6, -10, -0.3),      # F#4
    ("piano", 69, 29, 14, -11, 0.3),      # A4
    ("piano", 74, 47, 27, -13, 0.1),      # D5
    ("harp", 47, 43, 18, -9, -0.5),       # B2
    ("harp", 54, 53, 33, -10, 0.5),       # F#3
    ("flute", 81, 67, 40, -14, 0.2),      # A5
    ("vibraphone", 71, 61, 25, -13, -0.4),  # B4
]
NIGHT_VOICES = [
    ("cello", 35, 37, 0, -6, -0.1),       # B1
    ("organ", 54, 41, 7, -9, 0.2),        # F#3
    ("glass", 83, 53, 15, -12, -0.3),     # B5
    ("glass", 78, 71, 44, -13, 0.35),     # F#5
    ("celesta", 83, 29, 10, -15, 0.4),    # B5
    ("celesta", 86, 43, 24, -16, -0.4),   # D6
    ("harp", 42, 47, 19, -10, -0.5),      # F#2
    ("vibraphone", 66, 59, 31, -13, 0.3),  # F#4
    ("marimba", 64, 67, 50, -14, 0.0),    # E4
]


def render_voices(voices, notes, start, end, length, rng, skip=0.2):
    """Adds every voice's notes between start and end seconds. A note is now and then left out (skip), so even
    one voice is not quite a clock."""
    out = np.zeros((length, 2), np.float32)
    cache = {}
    for name, midi, period, first, db, pan in voices:
        if name not in notes:
            continue
        key = (name, midi)
        if key not in cache:
            take = min(notes[name], key=lambda t: abs(midi - t["midi"]))
            if abs(midi - take["midi"]) > 7:
                print(f"  {name} {midi}: nearest take is {midi - take['midi']:+.1f} semitones away")
            cache[key] = tuned(take["audio"], take["midi"], midi)
        note = cache[key] * (10 ** (db / 20))
        left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        t = start + first
        while t < end:
            if rng.random() >= skip:
                s = int(t * RATE)
                piece = note[: max(0, min(len(note), length - s))] * (10 ** (rng.uniform(-2.5, 1) / 20))
                out[s:s + len(piece), 0] += piece[:, 0] * left * 1.41
                out[s:s + len(piece), 1] += piece[:, 1] * right * 1.41
            t += period
    return out


def main():
    print("palette:")
    notes = palette()
    for takes in notes.values():
        for take in takes:
            take["audio"] = load_note(take)

    # Three game days: day for the first half of each, night for the second, 25 s crossfades.
    total = 3 * DAY
    length = total * RATE
    rng = np.random.default_rng(7)
    day = render_voices(DAY_VOICES, notes, 0, total, length, rng)
    night = render_voices(NIGHT_VOICES, notes, 0, total, length, rng)
    t = np.arange(length) / RATE
    phase = (t % DAY) / DAY                                  # 0 dawn, 0.5 dusk (timeOfDay)
    fade = 25 / DAY
    is_day = np.clip(np.minimum((phase + fade / 2) / fade, (0.5 + fade / 2 - phase) / fade), 0, 1)
    is_day = np.where(phase > 0.75, np.clip((phase - 1 + fade / 2) / fade, 0, 1), is_day)
    mix = day * np.sqrt(is_day)[:, None] + night * np.sqrt(1 - is_day)[:, None]

    wet = convolve(mix, reverb_ir())
    out = mix * 0.55 + wet * 0.75
    OUT.mkdir(parents=True, exist_ok=True)
    raw = OUT / "three_days_raw.wav"
    sf.write(raw, out, RATE, subtype="FLOAT")
    final = OUT / "three_days.ogg"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-24:TP=-2:LRA=12",
                    "-ar", "48000", "-c:a", "libopus", "-b:a", "128k", str(final)], check=True)
    raw.unlink()
    print(final.relative_to(ROOT))


if __name__ == "__main__":
    main()
