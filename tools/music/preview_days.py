"""Mix four game days of background music into one file, to hear how the tracks work together before the game
plays them.

A game day lasts 240 s (pkg/network/websocket.go, runWorldClock: dawn at 0, dusk at half), so four days are 16
minutes. The script below is what a player might live through; it is mixed the way the game would do it:
beds crossfade, layers (rain, water, a monster) come and go over them, being under water low-passes the whole
music, and a monster's layer grows with how near it is. Takes come from data/music/candidates/ (made by
generate.py); the result and its timeline go to data/music/preview/.

    ~/workspace/stable-audio-3/.venv/bin/python tools/music/preview_days.py
"""

import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import torchaudio.functional as AF

ROOT = Path(__file__).resolve().parents[2]
TAKES = ROOT / "data" / "music" / "candidates"
OUT = ROOT / "data" / "music" / "preview"
RATE = 44100
DAY = 240
TOTAL = 4 * DAY

# Levels (dB RMS) each kind of sound is brought to before mixing.
LEVEL = {"bed": -24.0, "motif": -24.0, "layer": -28.0}


def take(name):
    track = name.rsplit("_s", 1)[0]
    audio, rate = sf.read(TAKES / track / f"{name}.wav", dtype="float32", always_2d=True)
    assert rate == RATE, (name, rate)
    return audio


def at_level(audio, db):
    rms = np.sqrt(np.mean(audio ** 2)) + 1e-9
    return audio * (10 ** (db / 20) / rms)


def envelope(points, length):
    """A gain curve through (seconds, gain) points, as many samples long as the mix."""
    times = np.array([p[0] for p in points]) * RATE
    gains = np.array([p[1] for p in points])
    return np.interp(np.arange(length), times, gains).astype(np.float32)


class Mix:
    def __init__(self):
        self.length = TOTAL * RATE
        self.music = np.zeros((self.length, 2), np.float32)   # everything the water filter applies to
        self.water = np.zeros((self.length, 2), np.float32)   # the underwater layer itself, never filtered
        self.cues = []

    def cue(self, seconds, text):
        self.cues.append((seconds, text))

    def place(self, name, kind, start, end, fade_in=8.0, fade_out=8.0, offset=0.0, gain=None, bus=None):
        """Plays a take from start to end (seconds of the mix), from offset seconds into it, looping if short."""
        audio = at_level(take(name), LEVEL[kind])
        need = int((end - start) * RATE)
        first = int(offset * RATE) % len(audio)
        piece = np.concatenate([audio[first:]] + [audio] * (need // len(audio) + 1))[:need]
        t = np.arange(need) / RATE
        curve = np.ones(need, np.float32)
        if fade_in:
            curve *= np.sin(np.clip(t / fade_in, 0, 1) * np.pi / 2)
        if fade_out:
            curve *= np.sin(np.clip((end - start - t) / fade_out, 0, 1) * np.pi / 2)
        if gain is not None:
            curve *= gain[int(start * RATE):int(start * RATE) + need]
        target = self.water if bus == "water" else self.music
        s = int(start * RATE)
        target[s:s + need] += piece * curve[:, None]


def main():
    mix = Mix()
    d = [i * DAY for i in range(4)]

    # Day 1: a meadow; it rains in the afternoon; a monster at night.
    mix.cue(d[0] + 0, "Día 1 · Pradera. Amanece: motivo de amanecer sobre el lecho de día")
    mix.place("dawn_1_s101", "motif", d[0] + 0, d[0] + 30, fade_in=1, fade_out=6)
    mix.place("day_1_s101", "bed", d[0] + 4, d[0] + 128, fade_in=10)
    mix.cue(d[0] + 50, "Empieza a llover: entra la capa de lluvia")
    mix.place("rain_1_s101", "layer", d[0] + 50, d[0] + 110, fade_in=8, fade_out=10)
    mix.cue(d[0] + 110, "Deja de llover")
    mix.cue(d[0] + 120, "Anochece: motivo de atardecer, el lecho pasa al de noche")
    mix.place("dusk_1_s101", "motif", d[0] + 118, d[0] + 148, fade_in=1, fade_out=6)
    mix.place("night_1_s101", "bed", d[0] + 124, d[0] + 246, fade_in=12)
    mix.cue(d[0] + 190, "Un monstruo se acerca (la capa crece con la cercanía)")
    near = envelope([(0, 0), (d[0] + 190, 0), (d[0] + 215, 1), (d[0] + 225, 1), (d[0] + 238, 0), (TOTAL, 0)], mix.length)
    mix.place("danger_1_s101", "layer", d[0] + 188, d[0] + 240, fade_in=0, fade_out=0, gain=near)
    mix.cue(d[0] + 228, "El monstruo se aleja")

    # Day 2: mountains and a forest, into a cave in the afternoon, a silence at night.
    mix.cue(d[1] + 0, "Día 2 · Montaña. Amanece sin motivo (no suena todos los días)")
    mix.place("rocky_1_s101", "bed", d[1] - 6, d[1] + 56, fade_in=12, offset=0)
    mix.cue(d[1] + 50, "Baja al bosque")
    mix.place("forest_1_s101", "bed", d[1] + 48, d[1] + 104, fade_in=10)
    mix.cue(d[1] + 100, "Entra en una cueva: lecho de cueva (bajo tierra no hay día ni noche)")
    mix.place("cave_1_s101", "bed", d[1] + 98, d[1] + 196, fade_in=10)
    mix.cue(d[1] + 190, "Sale de la cueva: ya es de noche")
    mix.place("night_1_s102", "bed", d[1] + 188, d[1] + 214, fade_in=10, fade_out=10)
    mix.cue(d[1] + 214, "Silencio: la música descansa un rato")

    # Day 3: a beach; dives at noon and at night.
    mix.cue(d[2] + 0, "Día 3 · Playa. Amanece: motivo de amanecer y lecho de mar")
    mix.place("dawn_1_s102", "motif", d[2] + 0, d[2] + 30, fade_in=1, fade_out=6)
    mix.place("sea_1_s101", "bed", d[2] + 4, d[2] + 128, fade_in=10)
    mix.cue(d[2] + 50, "Se mete bajo el agua: todo se filtra y entra la capa de agua")
    mix.cue(d[2] + 95, "Sale del agua")
    mix.cue(d[2] + 120, "Anochece: motivo de atardecer y lecho de noche")
    mix.place("dusk_1_s102", "motif", d[2] + 118, d[2] + 148, fade_in=1, fade_out=6)
    mix.place("night_1_s103", "bed", d[2] + 124, d[2] + 246, fade_in=12)
    mix.cue(d[2] + 170, "Bucea de noche")
    mix.cue(d[2] + 205, "Sale del agua")
    under = envelope([(0, 0), (d[2] + 50, 0), (d[2] + 52, 1), (d[2] + 95, 1), (d[2] + 97, 0),
                      (d[2] + 170, 0), (d[2] + 172, 1), (d[2] + 205, 1), (d[2] + 207, 0), (TOTAL, 0)], mix.length)
    mix.place("water_1_s101", "layer", d[2] + 50, d[2] + 99, fade_in=3, fade_out=4, bus="water")
    mix.place("water_1_s102", "layer", d[2] + 170, d[2] + 209, fade_in=3, fade_out=4, bus="water")

    # Day 4: a desert with a palace; a monster that comes close twice at night.
    mix.cue(d[3] + 0, "Día 4 · Desierto. Amanece: motivo de amanecer y lecho de desierto")
    mix.place("dawn_1_s103", "motif", d[3] + 0, d[3] + 30, fade_in=1, fade_out=6)
    mix.place("desert_1_s101", "bed", d[3] + 4, d[3] + 56, fade_in=10)
    mix.cue(d[3] + 50, "Entra en un palacio")
    mix.place("palace_1_s101", "bed", d[3] + 48, d[3] + 102, fade_in=8)
    mix.cue(d[3] + 98, "Sale del palacio")
    mix.place("desert_1_s102", "bed", d[3] + 96, d[3] + 128, fade_in=8)
    mix.cue(d[3] + 120, "Anochece: motivo de atardecer y lecho de noche")
    mix.place("dusk_1_s103", "motif", d[3] + 118, d[3] + 148, fade_in=1, fade_out=6)
    mix.place("night_1_s101", "bed", d[3] + 124, d[3] + 240, fade_in=12, fade_out=14, offset=60)
    mix.cue(d[3] + 160, "Un monstruo ronda: se acerca, se aleja y vuelve")
    near = envelope([(0, 0), (d[3] + 160, 0), (d[3] + 175, 0.5), (d[3] + 185, 0.2), (d[3] + 200, 1),
                     (d[3] + 212, 1), (d[3] + 226, 0), (TOTAL, 0)], mix.length)
    mix.place("danger_1_s102", "layer", d[3] + 158, d[3] + 228, fade_in=0, fade_out=0, gain=near)
    mix.cue(d[3] + 226, "Fin")

    # Under water the music is heard through a low-pass (two biquads at 650 Hz), as the game would do.
    music = torch.from_numpy(mix.music.T.copy())
    wet = AF.lowpass_biquad(AF.lowpass_biquad(music, RATE, 650.0), RATE, 650.0).numpy().T
    out = mix.music * (1 - under[:, None]) + wet * 0.9 * under[:, None] + mix.water

    OUT.mkdir(parents=True, exist_ok=True)
    raw = OUT / "four_days_raw.wav"
    sf.write(raw, out, RATE, subtype="FLOAT")
    final = OUT / "four_days.ogg"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af",
                    "loudnorm=I=-18:TP=-1.5:LRA=14", "-ar", "48000", "-c:a", "libopus", "-b:a", "128k", str(final)],
                   check=True)
    raw.unlink()
    lines = [f"{int(s // 60):02d}:{int(s % 60):02d}  {text}" for s, text in sorted(mix.cues)]
    (OUT / "four_days_timeline.txt").write_text("\n".join(lines) + "\n")
    print(final.relative_to(ROOT))
    print("\n".join(lines))


if __name__ == "__main__":
    main()
